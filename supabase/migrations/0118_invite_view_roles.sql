-- The work roles on the invitation page (O.32, D1, ARCHITECTUUR 3.168). A medewerker and a crewlid get their
-- roles on the work along with the invitation (0071, 0075: payload -> 'workRoles'). The page shows them, so the
-- view of an open invitation now names them. Only for those two kinds, only roles of the inviting organisation
-- that are not archived, by name. Every other state gives what it gave (0015).

create or replace function invite_view(p_token_hash text)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare
  found record;
  t access_tokens;
  sender text;
  org_name text;
  roles jsonb := null;
begin
  found := invite_token(p_token_hash);
  t := found.token;
  if t.id is null then return jsonb_build_object('code', found.code); end if;
  select trim(first_name || ' ' || last_name) into sender from profiles where id = t.created_by;
  select name into org_name from organizations where id = t.org_id;
  if found.code = 'ok' and t.purpose = 'org_invite' and t.payload ->> 'role' in ('employee', 'crew') then
    select coalesce(jsonb_agg(w.name order by w.name), '[]'::jsonb) into roles
      from work_roles w
     where w.org_id = t.org_id and w.archived_at is null
       and w.id::text in (select jsonb_array_elements_text(coalesce(t.payload -> 'workRoles', '[]')));
  end if;
  return jsonb_build_object(
    'code', found.code,
    'purpose', t.purpose,
    'email', t.email,
    'role', t.payload ->> 'role',
    'orgName', org_name,
    'inviterName', sender,
    'expiresAt', t.expires_at,
    'usedAt', t.used_at,
    'hasAccount', exists (select 1 from auth.users where lower(email) = lower(t.email))
  ) || case when roles is null then '{}'::jsonb else jsonb_build_object('workRoles', roles) end;
end $$;
