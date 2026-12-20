-- Aanmeldingen, vragen en klanten (step B.2, T1, ARCHITECTUUR 3.47). Our own admin, with the code from an
-- app as the second step of signing in: every function of the admin needs the flag and a session at aal2.
-- Every change and every look at a customer writes a row in audit_log, with the admin as actor and no
-- company, so no client reads it.

-- From now on the flag alone is not enough: the session must have passed the code (aal2).
create or replace function is_kordis_admin()
returns boolean
language sql stable security definer set search_path = public, auth as $$
  select exists (select 1 from kordis_admins where profile_id = auth.uid())
     and coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
$$;

-- Where the admin stands, for the shell only: none (not an admin, the page of an unknown address),
-- enroll (no app linked yet), verify (ask the code), ok. Only an admin learns more than none.
create or replace function admin_step()
returns text
language sql stable security definer set search_path = public, auth as $$
  select case
    when not exists (select 1 from kordis_admins where profile_id = auth.uid()) then 'none'
    when coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2' then 'ok'
    when exists (select 1 from auth.mfa_factors f where f.user_id = auth.uid() and f.status::text = 'verified') then 'verify'
    else 'enroll'
  end
$$;

-- Applications for the pilot and questions through Contact, together, the newest first.
create or replace function admin_inbox(p_open boolean default true)
returns table (
  kind text, id uuid, name text, email text, company_name text, party_kind text, hires_per_year text,
  message text, state text, handled_note text, created_at timestamptz, handled_at timestamptz
)
language sql stable security definer set search_path = public as $$
  select * from (
    select 'application'::text, a.id, a.name, a.email, a.company_name, a.party_kind, a.hires_per_year,
           a.message, a.state, a.handled_note, a.created_at, a.handled_at
      from pilot_applications a
     where not p_open or a.state in ('new', 'contacted')
    union all
    select 'message'::text, m.id, m.name, m.email, m.company_name, null, null,
           m.message, m.state, null, m.created_at, m.handled_at
      from contact_messages m
     where not p_open or m.state = 'new'
  ) rows
  where is_kordis_admin()
  order by 11 desc
$$;

create or replace function admin_log(p_table text, p_record uuid, p_action text, p_before jsonb, p_after jsonb)
returns void
language sql security definer set search_path = public as $$
  insert into audit_log (table_name, record_id, action, actor_id, org_id, before, after)
  values (p_table, p_record, p_action, auth.uid(), null, p_before, p_after)
$$;

-- An application: contacted or declined, with a note. Invited only through invite-pilot.
create or replace function admin_set_application(p_id uuid, p_state text, p_note text default null)
returns text
language plpgsql security definer set search_path = public as $$
declare
  old pilot_applications;
  note text := nullif(left(trim(coalesce(p_note, '')), 2000), '');
begin
  if not is_kordis_admin() then return 'not_found'; end if;
  if p_state not in ('contacted', 'declined') then return 'invalid_input'; end if;
  select * into old from pilot_applications where id = p_id for update;
  if not found then return 'not_found'; end if;
  update pilot_applications
     set state = p_state, handled_note = coalesce(note, handled_note), handled_at = now(), updated_at = now()
   where id = p_id;
  perform admin_log('pilot_applications', p_id, 'admin_state',
    jsonb_build_object('state', old.state, 'handled_note', old.handled_note),
    jsonb_build_object('state', p_state, 'handled_note', coalesce(note, old.handled_note)));
  return 'ok';
end $$;

-- A question: answered, or open again.
create or replace function admin_set_message(p_id uuid, p_state text)
returns text
language plpgsql security definer set search_path = public as $$
declare
  old_state text;
begin
  if not is_kordis_admin() then return 'not_found'; end if;
  if p_state not in ('answered', 'new') then return 'invalid_input'; end if;
  select state into old_state from contact_messages where id = p_id for update;
  if not found then return 'not_found'; end if;
  update contact_messages
     set state = p_state, handled_at = case when p_state = 'answered' then now() end, updated_at = now()
   where id = p_id;
  perform admin_log('contact_messages', p_id, 'admin_state', jsonb_build_object('state', old_state), jsonb_build_object('state', p_state));
  return 'ok';
end $$;

-- Customers by name or number: no content of a dossier, ever (BH-1).
create or replace function admin_customers(p_query text)
returns table (org_id uuid, name text, kind text, country_code text, registration_number text, members integer, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select o.id, o.name, o.kind::text, o.country_code::text, o.registration_number,
         (select count(*)::integer from org_members m where m.org_id = o.id and m.is_active), o.created_at
    from organizations o
   where is_kordis_admin()
     and length(trim(coalesce(p_query, ''))) >= 2
     and (o.name ilike '%' || trim(p_query) || '%' or o.registration_number = regexp_replace(trim(p_query), '\s', '', 'g'))
   order by o.name
   limit 50
$$;

-- One customer: the modules and the users with their role. Looking is written in the log as well.
create or replace function admin_customer(p_org uuid)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  result jsonb;
begin
  if not is_kordis_admin() then return null; end if;
  select jsonb_build_object(
    'org_id', o.id, 'name', o.name, 'kind', o.kind, 'country_code', o.country_code,
    'registration_number', o.registration_number, 'created_at', o.created_at,
    'can_host_projects', o.can_host_projects,
    'entitlements', coalesce((select jsonb_agg(jsonb_build_object('module_key', e.module_key, 'source', e.source,
        'valid_until', e.valid_until, 'is_active', e.is_active) order by e.module_key)
      from org_entitlements e where e.org_id = o.id), '[]'::jsonb),
    'members', coalesce((select jsonb_agg(jsonb_build_object('first_name', p.first_name, 'last_name', p.last_name,
        'email', p.email, 'role', m.role, 'joined_at', coalesce(m.joined_at, m.created_at)) order by (m.role = 'owner') desc, p.first_name)
      from org_members m join profiles p on p.id = m.profile_id where m.org_id = o.id and m.is_active), '[]'::jsonb))
    into result
    from organizations o where o.id = p_org;
  if result is null then return null; end if;
  perform admin_log('organizations', p_org, 'admin_view', null, null);
  return result;
end $$;

-- Inviting from the admin (invite-pilot with the session of an admin who passed the code). The function
-- has checked the session; this checks the flag again and writes the log.
create or replace function admin_pilot_invite(p_actor uuid, p_email text, p_token_hash text, out token_id uuid, out expires_at timestamptz)
language plpgsql security definer set search_path = public as $$
declare
  app uuid;
begin
  if not exists (select 1 from kordis_admins where profile_id = p_actor) then return; end if;
  select i.token_id, i.expires_at into token_id, expires_at from create_pilot_invite(p_email, p_token_hash) i;
  for app in select id from pilot_applications where invite_token_id = token_id loop
    insert into audit_log (table_name, record_id, action, actor_id, org_id, before, after)
    values ('pilot_applications', app, 'admin_invite', p_actor, null, null, jsonb_build_object('state', 'invited'));
  end loop;
  insert into audit_log (table_name, record_id, action, actor_id, org_id, before, after)
  values ('access_tokens', token_id, 'admin_invite', p_actor, null, null, jsonb_build_object('email', lower(trim(p_email))));
end $$;

revoke execute on function admin_step() from public, anon;
grant execute on function admin_step() to authenticated;
revoke execute on function admin_log(text, uuid, text, jsonb, jsonb) from public, anon, authenticated;
revoke execute on function admin_pilot_invite(uuid, text, text) from public, anon, authenticated;
grant execute on function admin_pilot_invite(uuid, text, text) to service_role;
do $$ declare f text; begin
  foreach f in array array['admin_inbox(boolean)', 'admin_set_application(uuid, text, text)', 'admin_set_message(uuid, text)',
                           'admin_customers(text)', 'admin_customer(uuid)'] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;
