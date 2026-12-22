-- The network (step 2.4, E10, E12, F9, D5, DATABASE 5.8 and 12, ARCHITECTUUR 3.64). Two sides meet by a
-- link before there is a job: a company invites a zzp'er, or a zzp'er invites a company that already
-- works with Kordis. The invitation is a row in connections with state invited and a token intro_invite.
-- Everything goes through functions: a client never writes connections itself.

-- Who accepted, so the zzp'er knows his contact at a company that he invited himself (F9 3).
alter table connections add column accepted_by uuid references profiles(id);

-- A company that hires: kind company, or a sole trader who hosts projects himself.
create or replace function hires_people(p_org uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from organizations o where o.id = p_org and (o.kind = 'company' or o.can_host_projects))
$$;

-- The name of a person, for the screens and the mails. Never his phone.
create or replace function person_name(p_profile uuid)
returns text language sql stable security definer set search_path = public as $$
  select trim(first_name || ' ' || last_name) from profiles where id = p_profile
$$;

-- The name a company shows: the trade name if there is one.
create or replace function org_display_name(p_org uuid)
returns text language sql stable security definer set search_path = public as $$
  select coalesce(nullif(trim(trade_name), ''), name) from organizations where id = p_org
$$;

-- The token of a kennismaking, like invite_token (0015): another purpose counts as a failed attempt.
create or replace function intro_token(p_token_hash text, out code text, out token access_tokens)
language plpgsql security definer set search_path = public as $$
begin
  select * into token from access_tokens where token_hash = p_token_hash;
  if not found then code := 'token_invalid'; token := null; return; end if;
  if token.purpose <> 'intro_invite' then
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

-- The companies an address can accept for: where that person is an active owner or planner.
create or replace function hiring_orgs_of(p_profile uuid)
returns setof uuid language sql stable security definer set search_path = public as $$
  select m.org_id from org_members m
   where m.profile_id = p_profile and m.is_active and m.role in ('owner', 'planner') and hires_people(m.org_id)
$$;

-- The sole trader of a person: the one-person business he owns.
create or replace function worker_org_of(p_profile uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select m.org_id from org_members m join organizations o on o.id = m.org_id
   where m.profile_id = p_profile and m.is_active and m.role = 'owner' and o.kind = 'sole_trader'
   order by m.joined_at limit 1
$$;

-- Iemand uitnodigen (E10 4) or Opdrachtgever uitnodigen (F9 4), for invite-connection. The side is the
-- side of the sender. An open invitation to the same address from the same sender is renewed: its token
-- is revoked and the row gets a new one, so only the newest link works. During the pilot a zzp'er can
-- only invite an address of an owner or planner of a company (DATABASE 5.8).
create or replace function create_connection_invite(
  p_actor uuid, p_org uuid, p_side text, p_email text, p_name text, p_token_hash text,
  out code text, out connection_id uuid, out org_name text, out inviter_name text, out expires_at timestamptz
)
language plpgsql security definer set search_path = public as $$
declare
  address text := lower(trim(p_email));
  recipient uuid;
begin
  if p_side = 'hiring_org' then
    if not exists (select 1 from org_members where org_id = p_org and profile_id = p_actor and is_active
                    and role in ('owner', 'planner')) or not hires_people(p_org) then
      code := 'not_found'; return;
    end if;
  elsif p_side = 'worker' then
    if worker_org_of(p_actor) is distinct from p_org then code := 'not_found'; return; end if;
  else
    code := 'invalid_input'; return;
  end if;
  if address = '' or address = (select lower(email) from profiles where id = p_actor) then
    code := 'invalid_input'; return;
  end if;
  select id into recipient from profiles where lower(email) = address;

  if p_side = 'hiring_org' then
    if recipient is not null and exists (
         select 1 from connections c where c.hiring_org_id = p_org and c.worker_profile_id = recipient
            and c.state = 'active') then
      code := 'conflict'; return;
    end if;
    select c.id into connection_id from connections c
     where c.hiring_org_id = p_org and c.worker_org_id is null and c.state = 'invited'
       and lower(c.invite_email) = address;
  else
    if recipient is null or not exists (select 1 from hiring_orgs_of(recipient)) then
      code := 'no_company'; return;
    end if;
    if exists (select 1 from connections c where c.worker_org_id = p_org and c.state = 'active'
                  and c.hiring_org_id in (select hiring_orgs_of(recipient))) then
      code := 'conflict'; return;
    end if;
    select c.id into connection_id from connections c
     where c.worker_org_id = p_org and c.hiring_org_id is null and c.state = 'invited'
       and lower(c.invite_email) = address;
  end if;

  perform set_config('kordis.actor_id', p_actor::text, true);
  if connection_id is null then
    insert into connections (hiring_org_id, worker_org_id, worker_profile_id, invite_email, invite_name,
                             initiated_by_side, origin, state, created_by)
    values (case when p_side = 'hiring_org' then p_org end,
            case when p_side = 'worker' then p_org end,
            case when p_side = 'worker' then p_actor end,
            address, nullif(trim(coalesce(p_name, '')), ''), p_side, 'introduction', 'invited', p_actor)
    returning id into connection_id;
  else
    update connections set invite_name = coalesce(nullif(trim(coalesce(p_name, '')), ''), invite_name),
                           created_by = p_actor
     where id = connection_id;
  end if;
  update access_tokens set revoked_at = now()
   where purpose = 'intro_invite' and subject_id = connection_id and used_at is null and revoked_at is null;
  expires_at := now() + make_interval(days => setting_int('link_days_invite'));
  insert into access_tokens (purpose, token_hash, subject_id, org_id, email, payload, expires_at, created_by)
  values ('intro_invite', p_token_hash, connection_id, p_org, address,
          jsonb_build_object('side', p_side), expires_at, p_actor);
  org_name := org_display_name(p_org);
  inviter_name := person_name(p_actor);
  code := 'ok';
end $$;

-- Herinner (E12 5): the open invitation of this sender, for invite-connection to send again.
create or replace function connection_invite_target(p_actor uuid, p_connection uuid)
returns table (org_id uuid, side text, email text, name text)
language sql stable security definer set search_path = public as $$
  select coalesce(c.hiring_org_id, c.worker_org_id), c.initiated_by_side, c.invite_email, c.invite_name
    from connections c
   where c.id = p_connection and c.state = 'invited'
     and ((c.initiated_by_side = 'hiring_org'
           and exists (select 1 from org_members m where m.org_id = c.hiring_org_id and m.profile_id = p_actor
                          and m.is_active and m.role in ('owner', 'planner')))
       or (c.initiated_by_side = 'worker' and c.worker_profile_id = p_actor))
$$;

-- What D5 shows (D5 3): who invites, for which side, and with a session what this account can do with
-- it. Only names: never a phone number, never what the sender agreed with others.
create or replace function intro_view(p_token_hash text, p_user uuid default null)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare
  found record;
  t access_tokens;
  c connections;
  side text;
  user_email text;
  options jsonb := '[]'::jsonb;
  status text := 'ok';
  existing uuid;
  sender_org uuid;
begin
  found := intro_token(p_token_hash);
  t := found.token;
  if t.id is null then return jsonb_build_object('code', found.code); end if;
  select * into c from connections where id = t.subject_id;
  side := t.payload ->> 'side';
  sender_org := t.org_id;
  if found.code = 'ok' and p_user is not null then
    select lower(email) into user_email from auth.users where id = p_user;
    if user_email is distinct from lower(t.email) then
      status := 'wrong_account';
    elsif side = 'hiring_org' then
      if worker_org_of(p_user) is null then
        status := 'no_worker_account';
      else
        select x.id into existing from connections x
         where x.hiring_org_id = sender_org and x.worker_org_id = worker_org_of(p_user) and x.state = 'active';
        if existing is not null then status := 'connected'; end if;
      end if;
    else
      select coalesce(jsonb_agg(jsonb_build_object('id', o, 'name', org_display_name(o)) order by org_display_name(o)), '[]')
        into options from hiring_orgs_of(p_user) o
       where not exists (select 1 from connections x where x.hiring_org_id = o and x.worker_org_id = sender_org
                            and x.state = 'active');
      if jsonb_array_length(options) = 0 then
        select x.id into existing from connections x
         where x.worker_org_id = sender_org and x.state = 'active'
           and x.hiring_org_id in (select hiring_orgs_of(p_user)) limit 1;
        status := case when existing is not null then 'connected' else 'no_company' end;
      end if;
    end if;
  end if;
  return jsonb_build_object(
    'code', found.code,
    'side', side,
    'email', t.email,
    'orgName', org_display_name(sender_org),
    'inviterName', person_name(t.created_by),
    'expiresAt', t.expires_at,
    'usedAt', t.used_at,
    'hasAccount', exists (select 1 from auth.users where lower(email) = lower(t.email)),
    'status', status,
    'orgs', options,
    'connectionId', existing
  );
end $$;

-- Accepteren (D5 4, E10 4): the missing side is filled in and the relation is active. By the token, or
-- in the app by a received invitation (p_connection), always with the account it was sent to. For a
-- company the accepter chooses which (p_org). Gives what the mail to the sender needs.
create or replace function accept_connection(
  p_user uuid, p_token_hash text default null, p_connection uuid default null, p_org uuid default null,
  out code text, out connection_id uuid, out side text, out sender_email text, out accepter_name text
)
language plpgsql security definer set search_path = public, auth as $$
declare
  found record;
  t access_tokens;
  c connections;
  user_email text;
  org uuid;
  existing uuid;
begin
  if p_token_hash is not null then
    found := intro_token(p_token_hash);
    if found.code <> 'ok' then code := found.code; return; end if;
    t := found.token;
    select * into c from connections where id = t.subject_id for update;
  else
    select * into c from connections where id = p_connection for update;
    select * into t from access_tokens
     where purpose = 'intro_invite' and subject_id = p_connection and used_at is null and revoked_at is null
     order by created_at desc limit 1;
  end if;
  if c.id is null or c.state <> 'invited' then code := 'token_invalid'; return; end if;
  select lower(email) into user_email from auth.users where id = p_user;
  if user_email is null or user_email <> lower(c.invite_email) then code := 'wrong_account'; return; end if;
  perform set_config('kordis.actor_id', p_user::text, true);
  side := c.initiated_by_side;

  if side = 'hiring_org' then
    org := worker_org_of(p_user);
    if org is null then code := 'no_worker_account'; return; end if;
    select x.id into existing from connections x
     where x.hiring_org_id = c.hiring_org_id and x.worker_org_id = org and x.state = 'active';
  else
    org := p_org;
    if org is null or org not in (select hiring_orgs_of(p_user)) then code := 'not_found'; return; end if;
    select x.id into existing from connections x
     where x.hiring_org_id = org and x.worker_org_id = c.worker_org_id and x.state = 'active';
  end if;

  if existing is not null then
    update connections set state = 'ended', ended_at = now(),
                           ended_by_side = case when side = 'hiring_org' then 'worker' else 'hiring_org' end
     where id = c.id;
    update access_tokens set used_at = now() where purpose = 'intro_invite' and subject_id = c.id and used_at is null;
    code := 'conflict'; connection_id := existing; return;
  end if;

  if side = 'hiring_org' then
    update connections set worker_org_id = org, worker_profile_id = p_user, state = 'active',
                           accepted_at = now(), accepted_by = p_user, updated_at = now()
     where id = c.id;
  else
    update connections set hiring_org_id = org, state = 'active',
                           accepted_at = now(), accepted_by = p_user, updated_at = now()
     where id = c.id;
  end if;
  update access_tokens set used_at = now() where purpose = 'intro_invite' and subject_id = c.id and used_at is null;
  insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
  values (c.created_by, coalesce(c.hiring_org_id, c.worker_org_id), 'connection_accepted', 'connections', c.id);
  select lower(email) into sender_email from profiles where id = c.created_by;
  accepter_name := case when side = 'hiring_org' then person_name(p_user) else org_display_name(org) end;
  connection_id := c.id;
  code := 'ok';
end $$;

-- Dit is niet voor mij (D5 4): the invitation lapses and the sender gets a notification. With only the
-- token, or in the app with the account it was sent to.
create or replace function decline_connection(p_token_hash text default null, p_connection uuid default null,
                                              p_user uuid default null)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare
  found record;
  c connections;
begin
  if p_token_hash is not null then
    found := intro_token(p_token_hash);
    if found.code <> 'ok' then return jsonb_build_object('code', found.code); end if;
    select * into c from connections where id = (found.token).subject_id for update;
  else
    select * into c from connections where id = p_connection for update;
    if c.id is null or (select lower(email) from auth.users where id = p_user) is distinct from lower(c.invite_email) then
      return jsonb_build_object('code', 'not_found');
    end if;
  end if;
  if c.id is null or c.state <> 'invited' then return jsonb_build_object('code', 'token_invalid'); end if;
  update connections set state = 'ended', ended_at = now(),
                         ended_by_side = case when c.initiated_by_side = 'hiring_org' then 'worker' else 'hiring_org' end
   where id = c.id;
  update access_tokens set revoked_at = now()
   where purpose = 'intro_invite' and subject_id = c.id and used_at is null and revoked_at is null;
  insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
  values (c.created_by, coalesce(c.hiring_org_id, c.worker_org_id), 'connection_declined', 'connections', c.id);
  return jsonb_build_object('code', 'ok', 'senderEmail', (select lower(email) from profiles where id = c.created_by),
                            'name', coalesce(c.invite_name, c.invite_email));
end $$;

-- Uitnodiging intrekken (E12 5, F9 3): only the sending side, only while it is open.
create or replace function revoke_connection_invite(p_connection uuid)
returns text language plpgsql security definer set search_path = public as $$
declare
  c connections;
begin
  select * into c from connections where id = p_connection;
  if c.id is null or not ((c.initiated_by_side = 'hiring_org' and manages_connection(c.id))
                          or (c.initiated_by_side = 'worker' and c.worker_profile_id = auth.uid())) then
    return 'not_found';
  end if;
  if c.state <> 'invited' then return 'not_open'; end if;
  perform set_config('kordis.actor_id', auth.uid()::text, true);
  update connections set state = 'ended', ended_at = now(), ended_by_side = c.initiated_by_side where id = c.id;
  update access_tokens set revoked_at = now()
   where purpose = 'intro_invite' and subject_id = c.id and used_at is null and revoked_at is null;
  return 'ok';
end $$;

-- Ending a relation (E12 4, F9 4) now also tells the other side. The mail goes with the notifications.
create or replace function end_connection(target_connection uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  c connections;
  side text;
begin
  select * into c from connections where id = target_connection and state = 'active';
  if c.id is null then
    raise exception 'Not allowed to end this connection';
  end if;
  if c.worker_profile_id = auth.uid() then
    side := 'worker';
  elsif has_org_role(c.hiring_org_id, array['owner','planner']::org_role[]) then
    side := 'hiring_org';
  else
    raise exception 'Not allowed to end this connection';
  end if;
  perform set_config('kordis.actor_id', auth.uid()::text, true);
  update connections
     set state = 'ended', ended_at = now(), ended_by_side = side,
         shares_passport = false, shares_passport_changed_at = now()
   where id = c.id;
  if side = 'worker' then
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
    select m.profile_id, c.hiring_org_id, 'connection_ended', 'connections', c.id
      from org_members m where m.org_id = c.hiring_org_id and m.is_active and m.role in ('owner', 'planner');
  else
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
    values (c.worker_profile_id, c.worker_org_id, 'connection_ended', 'connections', c.id);
  end if;
end $$;

-- The certificates a person shares, for the list and E12. Empty when he does not share.
create or replace function shared_certificates(p_connection uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'type_key', pc.type_key, 'custom_name', pc.custom_name, 'name', t(ct.name),
           'valid_until', pc.valid_until, 'status', certificate_status(pc.valid_until))
           order by ct.sort_order, pc.custom_name), '[]')
    from connections c
    join profile_certificates pc on pc.profile_id = c.worker_profile_id and pc.archived_at is null
    join certificate_types ct on ct.key = pc.type_key
   where c.id = p_connection and c.state = 'active' and c.shares_passport
$$;

-- E10: the people of a company. Owner and planner see everyone with their groups; a project lead sees
-- only who works on his own projects, without groups or invitations (E10 5). Never a price, never an
-- outcome of a dossier.
create or replace function network_overview(p_org uuid)
returns table (
  id uuid, state connection_state, initiated_by_side text, person_name text, business_name text, city text,
  invite_email text, invite_name text, shares_passport boolean, certificates jsonb, last_job date,
  groups uuid[], created_at timestamptz, accepted_at timestamptz, ended_at timestamptz
)
language plpgsql stable security definer set search_path = public, auth as $$
declare
  manager boolean := has_org_role(p_org, array['owner','planner']::org_role[]);
  me text := (select lower(u.email) from auth.users u where u.id = auth.uid());
begin
  if not manager and not has_org_role(p_org, array['project_lead']::org_role[]) then return; end if;
  return query
  select c.id, c.state, c.initiated_by_side,
         person_name(c.worker_profile_id), org_display_name(c.worker_org_id), o.city,
         c.invite_email, c.invite_name,
         c.shares_passport, shared_certificates(c.id),
         (select max(b.ends_on) from bookings b
           where b.hiring_org_id = p_org and b.worker_profile_id = c.worker_profile_id and b.state = 'accepted'),
         case when manager then array(select gm.group_id from connection_group_members gm where gm.connection_id = c.id)
              else '{}'::uuid[] end,
         c.created_at, c.accepted_at, c.ended_at
    from connections c
    left join organizations o on o.id = c.worker_org_id
   where (manager and c.hiring_org_id = p_org and (c.state <> 'ended' or c.accepted_at is not null))
      or (manager and c.hiring_org_id is null and c.state = 'invited' and lower(c.invite_email) = me)
      or (not manager and c.hiring_org_id = p_org and c.state = 'active'
          and exists (select 1 from bookings b join project_leads pl on pl.project_id = b.project_id
                       where b.hiring_org_id = p_org and b.worker_profile_id = c.worker_profile_id
                         and pl.profile_id = auth.uid()))
   order by c.state, person_name(c.worker_profile_id), c.invite_email;
end $$;

-- E12: one person. Contact details as profile_cards allows them; the passport only when he shares it.
create or replace function network_person(p_connection uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  c connections;
  manager boolean;
begin
  select * into c from connections where id = p_connection;
  if c.id is null or c.hiring_org_id is null then return null; end if;
  manager := has_org_role(c.hiring_org_id, array['owner','planner']::org_role[]);
  if not manager and not (has_org_role(c.hiring_org_id, array['project_lead']::org_role[]) and c.state = 'active'
          and exists (select 1 from bookings b join project_leads pl on pl.project_id = b.project_id
                       where b.hiring_org_id = c.hiring_org_id and b.worker_profile_id = c.worker_profile_id
                         and pl.profile_id = auth.uid())) then
    return null;
  end if;
  return jsonb_build_object(
    'id', c.id, 'hiring_org_id', c.hiring_org_id, 'state', c.state, 'initiated_by_side', c.initiated_by_side,
    'person_name', person_name(c.worker_profile_id), 'business_name', org_display_name(c.worker_org_id),
    'city', (select city from organizations where id = c.worker_org_id),
    'email', (select email from profile_cards where profile_cards.id = c.worker_profile_id),
    'phone', (select phone from profile_cards where profile_cards.id = c.worker_profile_id),
    'invite_email', c.invite_email, 'invite_name', c.invite_name,
    'created_at', c.created_at, 'accepted_at', c.accepted_at, 'ended_at', c.ended_at,
    'ended_by', case c.ended_by_side when 'worker' then person_name(c.worker_profile_id)
                                     when 'hiring_org' then org_display_name(c.hiring_org_id) end,
    'shares_passport', c.shares_passport,
    'certificates', shared_certificates(c.id),
    'insurances', case when c.state = 'active' and c.shares_passport then
      (select coalesce(jsonb_agg(jsonb_build_object('kind', i.kind, 'valid_until', i.valid_until,
                                                    'status', certificate_status(i.valid_until)) order by i.kind), '[]')
         from org_insurances i where i.org_id = c.worker_org_id and i.archived_at is null) else '[]'::jsonb end,
    'intake_valid', case when c.state = 'active' and c.shares_passport then
      exists (select 1 from profile_intakes i where i.profile_id = c.worker_profile_id and i.valid_until >= current_date) end,
    'groups', case when manager then
      to_jsonb(array(select gm.group_id from connection_group_members gm where gm.connection_id = c.id)) else '[]'::jsonb end,
    'jobs', (select coalesce(jsonb_agg(jsonb_build_object(
               'booking_id', b.id, 'project_id', b.project_id, 'project_name', p.name,
               'role_name', (select string_agg(pr.name, ', ' order by pr.name) from booking_roles br
                              join project_roles pr on pr.id = br.project_role_id where br.booking_id = b.id),
               'starts_on', b.starts_on, 'ends_on', b.ends_on, 'state', b.state,
               'dossier_id', (select d.id from dossiers d where d.booking_id = b.id order by d.created_at desc limit 1))
               order by b.starts_on desc), '[]')
               from bookings b join projects p on p.id = b.project_id
              where b.hiring_org_id = c.hiring_org_id and b.worker_profile_id = c.worker_profile_id
                and b.state <> 'draft'
                and (manager or exists (select 1 from project_leads pl where pl.project_id = b.project_id
                                          and pl.profile_id = auth.uid())))
  );
end $$;

-- F9: the companies of a zzp'er, and the invitations he sent or got.
create or replace function client_overview(p_org uuid)
returns table (
  id uuid, state connection_state, initiated_by_side text, org_name text, city text, invite_email text,
  shares_passport boolean, jobs integer, created_at timestamptz, accepted_at timestamptz, ended_at timestamptz
)
language plpgsql stable security definer set search_path = public, auth as $$
declare
  me text := (select lower(u.email) from auth.users u where u.id = auth.uid());
begin
  if worker_org_of(auth.uid()) is distinct from p_org then return; end if;
  return query
  select c.id, c.state, c.initiated_by_side, org_display_name(c.hiring_org_id), o.city, c.invite_email,
         c.shares_passport,
         (select count(*)::int from bookings b where b.hiring_org_id = c.hiring_org_id
             and b.worker_profile_id = auth.uid() and b.state = 'accepted'),
         c.created_at, c.accepted_at, c.ended_at
    from connections c
    left join organizations o on o.id = c.hiring_org_id
   where (c.worker_org_id = p_org and (c.state <> 'ended' or c.accepted_at is not null))
      or (c.worker_org_id is null and c.state = 'invited' and lower(c.invite_email) = me)
   order by c.state, org_display_name(c.hiring_org_id), c.invite_email;
end $$;

-- F9, one company. The contact is the person who invited or accepted there: a name and an e-mail
-- address, never a phone number (BOUWPLAN 2.4).
create or replace function client_detail(p_connection uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  c connections;
  contact uuid;
begin
  select * into c from connections where id = p_connection;
  if c.id is null or c.worker_profile_id is distinct from auth.uid() or c.hiring_org_id is null then return null; end if;
  contact := case when c.initiated_by_side = 'hiring_org' then c.created_by else c.accepted_by end;
  return jsonb_build_object(
    'id', c.id, 'state', c.state, 'initiated_by_side', c.initiated_by_side,
    'org_name', org_display_name(c.hiring_org_id),
    'city', (select city from organizations where id = c.hiring_org_id),
    'contact_name', person_name(contact),
    'contact_email', (select email from profile_cards where profile_cards.id = contact),
    'created_at', c.created_at, 'accepted_at', c.accepted_at, 'ended_at', c.ended_at,
    'ended_by', case c.ended_by_side when 'worker' then person_name(c.worker_profile_id)
                                     when 'hiring_org' then org_display_name(c.hiring_org_id) end,
    'shares_passport', c.shares_passport,
    'jobs_count', (select count(*) from bookings b where b.hiring_org_id = c.hiring_org_id
                      and b.worker_profile_id = auth.uid() and b.state <> 'draft'),
    'jobs', (select coalesce(jsonb_agg(j order by j ->> 'starts_on' desc), '[]') from (
               select jsonb_build_object('booking_id', b.id, 'project_name', p.name,
                                         'starts_on', b.starts_on, 'ends_on', b.ends_on, 'state', b.state) j
                 from bookings b join projects p on p.id = b.project_id
                where b.hiring_org_id = c.hiring_org_id and b.worker_profile_id = auth.uid() and b.state <> 'draft'
                order by b.starts_on desc limit 5) x)
  );
end $$;

-- Groups (E10 4) stay table writes under their policies; the members only of this company's relations.
revoke execute on function intro_token(text) from public, anon, authenticated;
revoke execute on function intro_view(text, uuid) from public, anon, authenticated;
revoke execute on function create_connection_invite(uuid, uuid, text, text, text, text) from public, anon, authenticated;
revoke execute on function connection_invite_target(uuid, uuid) from public, anon, authenticated;
revoke execute on function accept_connection(uuid, text, uuid, uuid) from public, anon, authenticated;
revoke execute on function decline_connection(text, uuid, uuid) from public, anon, authenticated;
grant execute on function intro_view(text, uuid) to service_role;
grant execute on function create_connection_invite(uuid, uuid, text, text, text, text) to service_role;
grant execute on function connection_invite_target(uuid, uuid) to service_role;
grant execute on function accept_connection(uuid, text, uuid, uuid) to service_role;
grant execute on function decline_connection(text, uuid, uuid) to service_role;

revoke execute on function hires_people(uuid), person_name(uuid), org_display_name(uuid), hiring_orgs_of(uuid),
  worker_org_of(uuid), shared_certificates(uuid) from public, anon, authenticated;
revoke execute on function revoke_connection_invite(uuid), network_overview(uuid), network_person(uuid),
  client_overview(uuid), client_detail(uuid) from public, anon;
grant execute on function revoke_connection_invite(uuid), network_overview(uuid), network_person(uuid),
  client_overview(uuid), client_detail(uuid), end_connection(uuid), set_passport_sharing(uuid, boolean)
  to authenticated;
revoke execute on function end_connection(uuid), set_passport_sharing(uuid, boolean) from public, anon;
