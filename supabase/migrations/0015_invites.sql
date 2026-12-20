-- Invitations (step 0.7, D1, DATABASE 3.5 and 12.2, ARCHITECTUUR 3.41). A colleague is invited by the
-- owner with a role; a pilot company is invited by us. Both are a token in access_tokens, and the token
-- is the only way in: these functions are for the edge functions alone (service role), never for a client.

-- The token of an invitation, with the code for the link page. A token for another purpose opens
-- nothing and counts as a failed attempt on that token; after five it is revoked (DATABASE 12.2).
-- A token revoked by its attempts says blocked, one revoked by its sender says revoked.
create or replace function invite_token(p_token_hash text, out code text, out token access_tokens)
language plpgsql security definer set search_path = public as $$
begin
  select * into token from access_tokens where token_hash = p_token_hash;
  if not found then code := 'token_invalid'; token := null; return; end if;
  if token.purpose not in ('org_invite', 'pilot_invite') then
    update access_tokens
       set failed_attempts = failed_attempts + 1,
           revoked_at = case when failed_attempts + 1 >= 5 then coalesce(revoked_at, now()) else revoked_at end
     where id = token.id;
    code := 'token_invalid'; token := null; return;
  end if;
  if token.revoked_at is not null then
    code := case when token.failed_attempts >= 5 then 'token_blocked' else 'token_revoked' end; return;
  end if;
  if token.used_at is not null then code := 'token_used'; return; end if;
  if token.expires_at <= now() then code := 'token_expired'; return; end if;
  code := 'ok';
end $$;

-- What the link page shows (D1 3, D00 3). Only this one invitation: who sends it, for which company,
-- the role, and how long it holds. The name of the sender only where D00 allows it.
create or replace function invite_view(p_token_hash text)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare
  found record;
  t access_tokens;
  sender text;
  org_name text;
begin
  found := invite_token(p_token_hash);
  t := found.token;
  if t.id is null then return jsonb_build_object('code', found.code); end if;
  select trim(first_name || ' ' || last_name) into sender from profiles where id = t.created_by;
  select name into org_name from organizations where id = t.org_id;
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
  );
end $$;

-- The owner invites a colleague (D1, invite-member). The role is never owner: that goes by transfer.
-- An address that is already an active member gives conflict. An earlier open invitation for the same
-- address at the same company is revoked, so only the newest link works.
create or replace function create_org_invite(
  p_actor uuid, p_org uuid, p_email text, p_role org_role, p_token_hash text,
  out code text, out token_id uuid, out org_name text, out inviter_name text, out expires_at timestamptz
)
language plpgsql security definer set search_path = public as $$
declare
  address text := lower(trim(p_email));
begin
  if not exists (select 1 from org_members
                  where org_id = p_org and profile_id = p_actor and role = 'owner' and is_active) then
    code := 'not_found'; return;
  end if;
  if p_role = 'owner' then code := 'invalid_input'; return; end if;
  if exists (select 1 from org_members m join profiles p on p.id = m.profile_id
              where m.org_id = p_org and m.is_active and lower(p.email) = address) then
    code := 'conflict'; return;
  end if;
  perform set_config('kordis.actor_id', p_actor::text, true);
  update access_tokens set revoked_at = now()
   where purpose = 'org_invite' and org_id = p_org and lower(email) = address
     and used_at is null and revoked_at is null;
  expires_at := now() + make_interval(days => setting_int('link_days_invite'));
  insert into access_tokens (purpose, token_hash, org_id, email, payload, expires_at, created_by)
  values ('org_invite', p_token_hash, p_org, address, jsonb_build_object('role', p_role), expires_at, p_actor)
  returning id into token_id;
  select name into org_name from organizations where id = p_org;
  select trim(first_name || ' ' || last_name) into inviter_name from profiles where id = p_actor;
  code := 'ok';
end $$;

-- We invite a pilot company (invite-pilot). An earlier open invitation for the address is revoked. An
-- application with the same address that is not handled yet goes to invited (DATABASE 3.8).
create or replace function create_pilot_invite(p_email text, p_token_hash text, out token_id uuid, out expires_at timestamptz)
language plpgsql security definer set search_path = public as $$
declare
  address text := lower(trim(p_email));
begin
  update access_tokens set revoked_at = now()
   where purpose = 'pilot_invite' and lower(email) = address and used_at is null and revoked_at is null;
  expires_at := now() + make_interval(days => setting_int('link_days_invite'));
  insert into access_tokens (purpose, token_hash, email, expires_at)
  values ('pilot_invite', p_token_hash, address, expires_at)
  returning id into token_id;
  update pilot_applications
     set state = 'invited', invite_token_id = token_id, handled_at = now(), updated_at = now()
   where lower(email) = address and state in ('new', 'contacted');
end $$;

-- Accepting as a colleague (D1 4): the profile if there was none, the membership with the role from the
-- invitation, the token used. The account must be the one the invitation was sent to. Someone who was
-- removed earlier comes back with the new role.
create or replace function accept_org_invite(
  p_token_hash text, p_user_id uuid, p_first_name text, p_last_name text,
  out code text, out member_org uuid
)
language plpgsql security definer set search_path = public, auth as $$
declare
  found record;
  t access_tokens;
  address text;
begin
  found := invite_token(p_token_hash);
  if found.code <> 'ok' then code := found.code; return; end if;
  t := found.token;
  if t.purpose <> 'org_invite' then code := 'token_invalid'; return; end if;
  select lower(email) into address from auth.users where id = p_user_id;
  if address is null or address <> lower(t.email) then code := 'wrong_account'; return; end if;
  if not exists (select 1 from profiles where id = p_user_id) then
    if coalesce(trim(p_first_name), '') = '' or coalesce(trim(p_last_name), '') = '' then
      code := 'invalid_input'; return;
    end if;
    insert into profiles (id, first_name, last_name, email)
    values (p_user_id, trim(p_first_name), trim(p_last_name), address);
  end if;
  perform set_config('kordis.actor_id', p_user_id::text, true);
  if exists (select 1 from org_members m where m.org_id = t.org_id and m.profile_id = p_user_id and m.is_active) then
    code := 'conflict'; return;
  end if;
  insert into org_members (org_id, profile_id, role, invited_at, joined_at)
  values (t.org_id, p_user_id, (t.payload ->> 'role')::org_role, t.created_at, now())
  on conflict (org_id, profile_id)
  do update set role = excluded.role, is_active = true, invited_at = excluded.invited_at,
                joined_at = excluded.joined_at, updated_at = now();
  update access_tokens set used_at = now() where id = t.id;
  code := 'ok';
  member_org := t.org_id;
end $$;

-- Dit is niet voor mij (D1 4): the invitation is revoked and the owner gets a notification. Gives what
-- the mail to the owner needs.
create or replace function decline_org_invite(p_token_hash text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  found record;
  t access_tokens;
  owner_email text;
begin
  found := invite_token(p_token_hash);
  if found.code <> 'ok' then return jsonb_build_object('code', found.code); end if;
  t := found.token;
  if t.purpose <> 'org_invite' then return jsonb_build_object('code', 'token_invalid'); end if;
  update access_tokens set revoked_at = now() where id = t.id;
  insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
  values (t.created_by, t.org_id, 'member_declined', 'access_tokens', t.id);
  select email into owner_email from profiles where id = t.created_by;
  return jsonb_build_object('code', 'ok', 'email', t.email, 'ownerEmail', owner_email);
end $$;

-- Vraag een nieuwe link (D00 3): only for an expired invitation of a colleague. The sender gets a
-- notification; a second request for the same token does nothing new.
create or replace function request_new_invite(p_token_hash text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  found record;
  t access_tokens;
  owner_email text;
begin
  found := invite_token(p_token_hash);
  t := found.token;
  if found.code <> 'token_expired' or t.purpose <> 'org_invite' then
    return jsonb_build_object('code', case when found.code = 'ok' then 'conflict' else found.code end);
  end if;
  if exists (select 1 from notifications where kind = 'link_requested' and subject_id = t.id) then
    return jsonb_build_object('code', 'ok', 'sent', false);
  end if;
  insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
  values (t.created_by, t.org_id, 'link_requested', 'access_tokens', t.id);
  select email into owner_email from profiles where id = t.created_by;
  return jsonb_build_object('code', 'ok', 'sent', true, 'email', t.email, 'ownerEmail', owner_email);
end $$;

revoke execute on function invite_token(text) from public, anon, authenticated;
revoke execute on function invite_view(text) from public, anon, authenticated;
revoke execute on function create_org_invite(uuid, uuid, text, org_role, text) from public, anon, authenticated;
revoke execute on function create_pilot_invite(text, text) from public, anon, authenticated;
revoke execute on function accept_org_invite(text, uuid, text, text) from public, anon, authenticated;
revoke execute on function decline_org_invite(text) from public, anon, authenticated;
revoke execute on function request_new_invite(text) from public, anon, authenticated;
grant execute on function invite_view(text) to service_role;
grant execute on function create_org_invite(uuid, uuid, text, org_role, text) to service_role;
grant execute on function create_pilot_invite(text, text) to service_role;
grant execute on function accept_org_invite(text, uuid, text, text) to service_role;
grant execute on function decline_org_invite(text) to service_role;
grant execute on function request_new_invite(text) to service_role;

-- An invitation is kept ninety days after it was used, revoked or ran out, then the nightly cleanup
-- removes it (Privacy, Bewaartermijnen).
insert into app_settings (key, value, description) values
  ('retention_days_invites', '90', 'Een uitnodiging wordt zoveel dagen na gebruik, intrekken of verlopen verwijderd');

create or replace function purge_expired()
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  contact_days integer := (select value::integer from app_settings where key = 'retention_days_contact');
  mail_days integer := (select value::integer from app_settings where key = 'retention_days_mail_log');
  view_days integer := (select value::integer from app_settings where key = 'retention_days_page_views');
  error_days integer := (select value::integer from app_settings where key = 'retention_days_client_errors');
  invite_days integer := (select value::integer from app_settings where key = 'retention_days_invites');
  questions integer;
  applications integer;
  mails integer;
  limits integer;
  views integer;
  errors integer;
  invites integer;
begin
  delete from contact_messages where created_at < now() - make_interval(days => contact_days);
  get diagnostics questions = row_count;
  delete from pilot_applications where created_at < now() - make_interval(days => contact_days);
  get diagnostics applications = row_count;
  delete from mail_log where created_at < now() - make_interval(days => mail_days);
  get diagnostics mails = row_count;
  delete from rate_limits where window_start < now() - interval '1 day';
  get diagnostics limits = row_count;
  delete from page_views where viewed_at < now() - make_interval(days => view_days);
  get diagnostics views = row_count;
  delete from client_errors where occurred_at < now() - make_interval(days => error_days);
  get diagnostics errors = row_count;
  delete from access_tokens
   where purpose in ('org_invite', 'pilot_invite')
     and coalesce(used_at, revoked_at, expires_at) < now() - make_interval(days => invite_days);
  get diagnostics invites = row_count;
  return jsonb_build_object('contact_messages', questions, 'pilot_applications', applications, 'mail_log', mails,
                            'rate_limits', limits, 'page_views', views, 'client_errors', errors,
                            'invites', invites);
end;
$$;

revoke execute on function purge_expired() from public, anon, authenticated;
grant execute on function purge_expired() to service_role;
