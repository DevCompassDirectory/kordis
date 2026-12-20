-- Team en rollen (step 0.10, H3, ARCHITECTUUR 3.44). The owner reads his team and changes it through
-- functions only: a role and access are not changed with a loose update from the browser any more.
-- There is always exactly one owner: the index org_members_one_owner, transfer_ownership, and these
-- functions never touch the owner.

revoke update on org_members from authenticated;
drop policy if exists org_members_update on org_members;

-- The team as the owner sees it: profiles only show your own row, so names, addresses and the last
-- sign-in come from here. Anyone else gets nothing.
create or replace function team_members(p_org uuid)
returns table (
  profile_id uuid, first_name text, last_name text, email text, role org_role,
  joined_at timestamptz, last_sign_in_at timestamptz, lead_projects integer
)
language sql stable security definer set search_path = public, auth as $$
  select m.profile_id, p.first_name, p.last_name, p.email, m.role,
         coalesce(m.joined_at, m.created_at), u.last_sign_in_at,
         (select count(*)::integer from project_leads pl join projects pr on pr.id = pl.project_id
           where pr.org_id = m.org_id and pl.profile_id = m.profile_id)
    from org_members m
    join profiles p on p.id = m.profile_id
    left join auth.users u on u.id = m.profile_id
   where m.org_id = p_org and m.is_active
     and has_org_role(p_org, array['owner']::org_role[])
   order by (m.role = 'owner') desc, p.first_name, p.last_name
$$;

-- The open invitations: to whom, which role, sent on, valid until.
create or replace function team_invites(p_org uuid)
returns table (id uuid, email text, role org_role, created_at timestamptz, expires_at timestamptz)
language sql stable security definer set search_path = public as $$
  select t.id, t.email, (t.payload ->> 'role')::org_role, t.created_at, t.expires_at
    from access_tokens t
   where t.purpose = 'org_invite' and t.org_id = p_org
     and t.used_at is null and t.revoked_at is null and t.expires_at > now()
     and has_org_role(p_org, array['owner']::org_role[])
   order by t.created_at desc
$$;

-- A role changes at once and the colleague gets a notification. Not your own, not the owner's, and
-- never to owner: that is transfer_ownership.
create or replace function set_member_role(p_org uuid, p_profile uuid, p_role org_role)
returns text language plpgsql security definer set search_path = public as $$
begin
  if not has_org_role(p_org, array['owner']::org_role[]) or p_profile = auth.uid()
     or not exists (select 1 from org_members where org_id = p_org and profile_id = p_profile
                     and is_active and role <> 'owner') then
    return 'not_found';
  end if;
  if p_role not in ('planner', 'project_lead', 'employee') then return 'invalid_input'; end if;
  perform set_config('kordis.actor_id', auth.uid()::text, true);
  update org_members set role = p_role, updated_at = now()
   where org_id = p_org and profile_id = p_profile and role <> p_role;
  if found then
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
    values (p_profile, p_org, 'member_role_changed', 'organizations', p_org);
  end if;
  return 'ok';
end $$;

-- Toegang intrekken: the colleague cannot reach the company any more. What he did stays, with his name.
create or replace function remove_member(p_org uuid, p_profile uuid)
returns text language plpgsql security definer set search_path = public as $$
begin
  if not has_org_role(p_org, array['owner']::org_role[]) or p_profile = auth.uid()
     or not exists (select 1 from org_members where org_id = p_org and profile_id = p_profile
                     and is_active and role <> 'owner') then
    return 'not_found';
  end if;
  perform set_config('kordis.actor_id', auth.uid()::text, true);
  update org_members set is_active = false, updated_at = now()
   where org_id = p_org and profile_id = p_profile;
  return 'ok';
end $$;

-- Intrekken of an open invitation. Opnieuw sturen is invite-member again, which revokes the old link.
create or replace function revoke_org_invite(p_org uuid, p_token uuid)
returns text language plpgsql security definer set search_path = public as $$
begin
  if not has_org_role(p_org, array['owner']::org_role[]) then return 'not_found'; end if;
  perform set_config('kordis.actor_id', auth.uid()::text, true);
  update access_tokens set revoked_at = now()
   where id = p_token and org_id = p_org and purpose = 'org_invite' and used_at is null and revoked_at is null;
  return case when found then 'ok' else 'not_found' end;
end $$;

revoke execute on function team_members(uuid), team_invites(uuid), set_member_role(uuid, uuid, org_role),
  remove_member(uuid, uuid), revoke_org_invite(uuid, uuid), transfer_ownership(uuid, uuid) from public, anon;
grant execute on function team_members(uuid), team_invites(uuid), set_member_role(uuid, uuid, org_role),
  remove_member(uuid, uuid), revoke_org_invite(uuid, uuid), transfer_ownership(uuid, uuid) to authenticated;
