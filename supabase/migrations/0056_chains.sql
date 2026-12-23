-- Step 2.15: ketens (FLOWS KE-5, E4.5, F4 9, E6 in een keten, DOSSIER 7, DATABASE 5.4 and 10.4,
-- ARCHITECTUUR 3.77). A main contractor A takes someone along on his own accepted job: a sub-booking in the
-- same project, with A as the hiring side (chain_kind subcontract). Every link has its own terms, dossier and
-- signature. The company at the top reads the chain only through chain_for_booking: the name, the roles,
-- the days, the price, a number of missing certificates and yes or no for a locked dossier. Never an outcome.

-- ------------------------------------------------------------------ the answer on leiding en toezicht
-- DOSSIER 7.3. Asked of the main contractor when he takes someone along; it goes into his dossier through
-- the snapshot. 'varies' brings the two control questions, each answered with own or end_client.
alter table bookings
  add column supervision text check (supervision in ('own', 'end_client', 'varies')),
  add column supervision_checks jsonb,
  add constraint bookings_supervision_chain check (supervision is null or parent_booking_id is not null),
  add constraint bookings_supervision_checks check (
    supervision_checks is null
    or (supervision = 'varies'
        and jsonb_typeof(supervision_checks) = 'object'
        and supervision_checks ->> 'morning' in ('own', 'end_client')
        and supervision_checks ->> 'report' in ('own', 'end_client')));

-- Kordis shows the notice of DOSSIER 7.4 when an answer points at the end client. It blocks nothing.
create or replace function supervision_points_at_client(p_supervision text, p_checks jsonb)
returns boolean language sql immutable set search_path = public as $$
  select p_supervision = 'end_client'
      or (p_supervision = 'varies'
          and (p_checks ->> 'morning' = 'end_client' or p_checks ->> 'report' = 'end_client'))
$$;

-- ------------------------------------------------------------------ the chain (10.4)
-- As in 0002, with the name and the business of every link: E4.5 shows who works there. Nothing else.
drop function if exists chain_for_booking(uuid);
create function chain_for_booking(root_booking uuid)
returns table (
  booking_id uuid,
  parent_booking_id uuid,
  depth integer,
  worker_name text,
  worker_org_name text,
  starts_on date,
  ends_on date,
  rate_cents integer,
  rate_unit text,
  hours_per_day numeric,
  role_names text[],
  missing_required_certificates bigint,
  has_locked_dossier boolean
)
language sql stable security definer set search_path = public as $$
  with recursive chain as (
    select b.id, 1 as depth
      from bookings b
     where b.parent_booking_id = root_booking
       and b.chain_kind = 'subcontract'
       and b.state = 'accepted'
       and manages_booking(root_booking)
    union all
    select b.id, c.depth + 1
      from bookings b
      join chain c on b.parent_booking_id = c.id
     where b.chain_kind = 'subcontract'
       and b.state = 'accepted'
  )
  select child.id,
         child.parent_booking_id,
         c.depth,
         coalesce(person_name(child.worker_profile_id), child.invite_name),
         org_display_name(child.worker_org_id),
         child.starts_on,
         child.ends_on,
         ts.rate_cents,
         ts.rate_unit,
         ts.hours_per_day,
         (select array_agg(pr.name order by pr.name)
            from booking_roles br
            join project_roles pr on pr.id = br.project_role_id
           where br.booking_id = child.id),
         booking_missing_required(child.id),
         exists (select 1 from dossiers d
                  where d.booking_id = child.id and d.state = 'locked')
    from chain c
    join bookings child on child.id = c.id
    left join terms_sets ts on ts.id = child.terms_set_id
$$;
revoke execute on function chain_for_booking(uuid) from public, anon;
grant execute on function chain_for_booking(uuid) to authenticated;

-- The tab Keten (E4.5): per own accepted job that has a chain under it, that job with its price and the
-- chain. And the bookings brought in by someone (bemiddeling, 5.4). Null when the reader does not manage
-- the project; empty lists mean there is no tab.
create or replace function project_chain(p_project uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  p projects;
begin
  select * into p from projects where id = p_project;
  if p.id is null or not can_manage_project(p.id) then return null; end if;
  return jsonb_build_object(
    'roots', (select coalesce(jsonb_agg(jsonb_build_object(
        'booking_id', b.id,
        'worker_name', coalesce(person_name(b.worker_profile_id), b.invite_name),
        'worker_org_name', org_display_name(b.worker_org_id),
        'starts_on', b.starts_on, 'ends_on', b.ends_on,
        'rate_cents', ts.rate_cents, 'rate_unit', ts.rate_unit, 'hours_per_day', ts.hours_per_day,
        'role_names', to_jsonb((select array_agg(pr.name order by pr.name) from booking_roles br
                                  join project_roles pr on pr.id = br.project_role_id where br.booking_id = b.id)),
        'links', (select coalesce(jsonb_agg(to_jsonb(ch) order by ch.depth, ch.worker_name), '[]')
                    from chain_for_booking(b.id) ch))
        order by coalesce(person_name(b.worker_profile_id), b.invite_name)), '[]')
       from bookings b
       left join terms_sets ts on ts.id = b.terms_set_id
      where b.project_id = p.id and b.hiring_org_id = p.org_id and b.parent_booking_id is null
        and b.state = 'accepted' and manages_booking(b.id)
        and exists (select 1 from bookings s where s.parent_booking_id = b.id
                       and s.chain_kind = 'subcontract' and s.state = 'accepted')),
    'referrals', (select coalesce(jsonb_agg(jsonb_build_object(
        'booking_id', b.id,
        'worker_name', coalesce(person_name(b.worker_profile_id), b.invite_name),
        'referrer_name', org_display_name(b.referred_by_org_id),
        'fee_cents', b.referral_fee_cents, 'fee_unit', b.referral_fee_unit, 'fee_payer', b.referral_fee_payer)
        order by b.created_at), '[]')
       from bookings b
      where b.project_id = p.id and b.hiring_org_id = p.org_id and b.referred_by_org_id is not null
        and b.state = 'accepted' and manages_booking(b.id)));
end $$;

-- ------------------------------------------------------------------ who can be taken along
-- The candidates of E6, shared by the company (hire_context) and the main contractor (crew_hire_context).
create or replace function hire_candidates(p_org uuid, p_project uuid, p_manager boolean)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
      'connection_id', c.id, 'state', c.state,
      'person_name', person_name(c.worker_profile_id), 'business_name', org_display_name(c.worker_org_id),
      'email', (select email from profiles where id = c.worker_profile_id),
      'shares_passport', c.state = 'active' and c.shares_passport,
      'intake_valid_until', case when c.state = 'active' and c.shares_passport then
        (select max(i.valid_until) from profile_intakes i where i.profile_id = c.worker_profile_id) end,
      'certificates', shared_certificates(c.id),
      'on_project', (select coalesce(jsonb_agg(jsonb_build_object('starts_on', b.starts_on, 'ends_on', b.ends_on)), '[]')
                       from bookings b where b.project_id = p_project and b.worker_profile_id = c.worker_profile_id
                        and b.state not in ('draft', 'declined', 'cancelled')),
      'agreements', case when c.state = 'active' then
        (select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name, 'effective_from', s.effective_from,
                                     'terms', case when p_manager then terms_values(s.terms_set_id) end)
                                   order by s.name), '[]')
           from standing_agreements s where s.connection_id = c.id and s.state = 'signed')
        else '[]'::jsonb end)
      order by person_name(c.worker_profile_id)), '[]')
    from connections c
   where c.hiring_org_id = p_org and hire_connection_visible(c, auth.uid())
$$;

create or replace function hire_context(p_project uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  p projects;
  manager boolean;
begin
  select * into p from projects where id = p_project;
  if p.id is null or p.archived_at is not null or not can_manage_bookings(p.org_id, p.id) then return null; end if;
  manager := has_org_role(p.org_id, array['owner','planner']::org_role[]);
  return jsonb_build_object(
    'project', jsonb_build_object('id', p.id, 'org_id', p.org_id, 'name', p.name, 'starts_on', p.starts_on,
                                  'ends_on', p.ends_on, 'country_code', p.country_code),
    'manager', manager,
    'deadline_days', setting_int('booking_response_days'),
    'candidates', hire_candidates(p.org_id, p.id, manager));
end $$;

-- The own accepted job under which someone is taken along: his own business hires, the parent's days are the
-- bounds. Owner or planner of the business that does the job (DATABASE 12, create-sub-booking).
create or replace function crew_parent(p_parent uuid)
returns bookings language sql stable security definer set search_path = public as $$
  select b.* from bookings b
    join projects p on p.id = b.project_id
   where b.id = p_parent and b.state = 'accepted' and b.worker_org_id is not null and p.archived_at is null
     and b.worker_org_id <> b.hiring_org_id
     and has_org_role(b.worker_org_id, array['owner','planner']::org_role[])
$$;

create or replace function crew_hire_context(p_parent uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  b bookings;
  p projects;
begin
  b := crew_parent(p_parent);
  if b.id is null then return null; end if;
  select * into p from projects where id = b.project_id;
  return jsonb_build_object(
    'project', jsonb_build_object('id', p.id, 'org_id', b.worker_org_id, 'name', p.name, 'starts_on', b.starts_on,
                                  'ends_on', b.ends_on, 'country_code', b.work_country_code),
    'manager', true,
    'deadline_days', setting_int('booking_response_days'),
    'candidates', hire_candidates(b.worker_org_id, p.id, true),
    'parent', jsonb_build_object('id', b.id, 'org_name', org_display_name(b.hiring_org_id),
                                 'starts_on', b.starts_on, 'ends_on', b.ends_on),
    'lending_status', (select lending_status from organizations where id = b.worker_org_id));
end $$;

-- His own people on this job (F4 9): the links he made himself, with their stand.
create or replace function crew_for_job(p_parent uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  b bookings;
begin
  select * into b from bookings where id = p_parent;
  if b.id is null or b.worker_org_id is null or not has_org_role(b.worker_org_id, array['owner','planner']::org_role[]) then
    return '[]'::jsonb;
  end if;
  return (select coalesce(jsonb_agg(jsonb_build_object(
      'booking_id', s.id, 'state', s.state,
      'name', coalesce(person_name(s.worker_profile_id), s.invite_name, s.invite_email),
      'starts_on', s.starts_on, 'ends_on', s.ends_on,
      'role_names', to_jsonb((select array_agg(pr.name order by pr.name) from booking_roles br
                                join project_roles pr on pr.id = br.project_role_id where br.booking_id = s.id)))
      order by s.created_at), '[]')
    from bookings s
   where s.parent_booking_id = b.id and s.hiring_org_id = b.worker_org_id and s.state not in ('cancelled')
     and manages_booking(s.id));
end $$;

-- ------------------------------------------------------------------ a concept, also in a chain
drop function if exists save_booking_draft(uuid, uuid, uuid, text, text, uuid[], date, date, timestamptz, text, uuid, jsonb, text);
create function save_booking_draft(
  p_project    uuid,
  p_booking    uuid default null,
  p_connection uuid default null,
  p_email      text default null,
  p_name       text default null,
  p_roles      uuid[] default '{}',
  p_starts     date default null,
  p_ends       date default null,
  p_deadline   timestamptz default null,
  p_message    text default null,
  p_agreement  uuid default null,
  p_terms      jsonb default null,
  p_terms_note text default null,
  p_parent     uuid default null,
  p_supervision text default null,
  p_supervision_checks jsonb default null,
  out code text, out field text, out booking_id uuid
)
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  p projects;
  b bookings;
  parent bookings;
  c connections;
  s standing_agreements;
  hiring uuid;
  low date;
  high date;
  address text := lower(trim(coalesce(p_email, '')));
  worker uuid;
  conn uuid;
  inv_email text;
  inv_name text := nullif(trim(coalesce(p_name, '')), '');
  countries text[];
  country text;
  set_id uuid;
  agreement uuid;
  checks jsonb;
begin
  select * into p from projects where id = p_project;
  if p.id is null or p.archived_at is not null then code := 'not_found'; return; end if;
  if p_parent is null then
    if not can_manage_bookings(p.org_id, p.id) then code := 'not_found'; return; end if;
    hiring := p.org_id; low := p.starts_on; high := p.ends_on;
    if p_supervision is not null or p_supervision_checks is not null then
      code := 'invalid_input'; field := 'supervision'; return;
    end if;
  else
    -- In a chain: under his own accepted job, in the same project, with his own business as the hiring side.
    parent := crew_parent(p_parent);
    if parent.id is null or parent.project_id <> p.id then code := 'not_found'; return; end if;
    hiring := parent.worker_org_id; low := parent.starts_on; high := parent.ends_on;
    if p_supervision is not null and p_supervision not in ('own', 'end_client', 'varies') then
      code := 'invalid_input'; field := 'supervision'; return;
    end if;
    if p_supervision = 'varies' and p_supervision_checks is not null then
      if p_supervision_checks ->> 'morning' not in ('own', 'end_client')
         or p_supervision_checks ->> 'report' not in ('own', 'end_client') then
        code := 'invalid_input'; field := 'supervision'; return;
      end if;
      checks := jsonb_build_object('morning', p_supervision_checks ->> 'morning', 'report', p_supervision_checks ->> 'report');
    end if;
  end if;
  if p_booking is not null then
    select * into b from bookings x
     where x.id = p_booking and x.project_id = p.id and x.hiring_org_id = hiring
       and x.parent_booking_id is not distinct from p_parent;
    if b.id is null or b.state <> 'draft' then code := 'not_found'; return; end if;
  elsif not can_hire(hiring) then
    code := 'cannot_hire'; return;
  end if;

  -- Who
  if (p_connection is null) = (address = '') then code := 'invalid_input'; field := 'who'; return; end if;
  if p_connection is null then
    if address !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or address = (select lower(email) from profiles where id = me) then
      code := 'invalid_input'; field := 'who'; return;
    end if;
    select x.* into c from connections x join profiles pr on pr.id = x.worker_profile_id
     where x.hiring_org_id = hiring and x.state = 'active' and lower(pr.email) = address limit 1;
    if c.id is not null then p_connection := c.id; end if;
  end if;
  if p_connection is not null then
    if c.id is null then select * into c from connections where id = p_connection and hiring_org_id = hiring; end if;
    if c.id is null or not hire_connection_visible(c, me) then code := 'not_found'; field := 'who'; return; end if;
    if c.state = 'active' then
      worker := c.worker_profile_id; conn := c.id; inv_email := null; inv_name := null;
    else
      inv_email := (select lower(email) from profiles where id = c.worker_profile_id);
      inv_name := person_name(c.worker_profile_id);
    end if;
  else
    inv_email := address;
  end if;
  -- Nobody takes himself along.
  if p_parent is not null and (worker = parent.worker_profile_id
                               or inv_email = (select lower(email) from profiles where id = parent.worker_profile_id)) then
    code := 'invalid_input'; field := 'who'; return;
  end if;

  -- When and where
  if p_starts is null or p_ends is null or p_ends < p_starts or p_starts < low or p_ends > high then
    code := 'invalid_input'; field := 'dates'; return;
  end if;
  if exists (select 1 from unnest(coalesce(p_roles, '{}')) r
              where not exists (select 1 from project_roles pr where pr.id = r and pr.project_id = p.id
                                  and pr.hiring_org_id = hiring and pr.archived_at is null)) then
    code := 'invalid_input'; field := 'roles'; return;
  end if;
  select array_agg(distinct pr.work_country_code::text) into countries
    from project_roles pr where pr.id = any (coalesce(p_roles, '{}'));
  if coalesce(array_length(countries, 1), 0) > 1 then code := 'invalid_input'; field := 'roles'; return; end if;
  country := coalesce(countries[1], case when p_parent is not null then parent.work_country_code end, p.country_code);
  if p_deadline is not null and (p_deadline <= now() or p_deadline > p_starts::timestamptz) then
    code := 'invalid_input'; field := 'deadline'; return;
  end if;
  if length(coalesce(p_message, '')) > 4000 or length(coalesce(p_terms_note, '')) > 2000 then
    code := 'invalid_input'; field := 'message'; return;
  end if;

  -- The terms
  if p_agreement is not null then
    select * into s from standing_agreements
     where id = p_agreement and connection_id = conn and state = 'signed' and effective_from <= p_starts;
    if s.id is null then code := 'invalid_input'; field := 'agreement'; return; end if;
    agreement := s.id;
    set_id := s.terms_set_id;
  end if;
  if p_terms is not null then
    if agreement is not null and nullif(trim(coalesce(p_terms_note, '')), '') is null then
      code := 'invalid_input'; field := 'note'; return;
    end if;
    set_id := insert_terms_set(hiring, me, p_terms, array['hour', 'day', 'fixed']);
    if set_id is null then code := 'invalid_input'; field := 'terms'; return; end if;
  end if;

  perform set_config('kordis.actor_id', me::text, true);
  if b.id is null then
    insert into bookings (project_id, hiring_org_id, worker_profile_id, connection_id, invite_email, invite_name,
                          starts_on, ends_on, work_country_code, terms_set_id, standing_agreement_id,
                          response_deadline, invite_message, terms_note,
                          parent_booking_id, chain_kind, supervision, supervision_checks)
    values (p.id, hiring, worker, conn, inv_email, inv_name, p_starts, p_ends, country, set_id, agreement,
            p_deadline, nullif(trim(coalesce(p_message, '')), ''),
            case when agreement is not null and p_terms is not null then nullif(trim(p_terms_note), '') end,
            p_parent, case when p_parent is null then 'direct' else 'subcontract' end::chain_kind,
            p_supervision, checks)
    returning id into booking_id;
  else
    update bookings set worker_profile_id = worker, connection_id = conn, invite_email = inv_email,
                        invite_name = inv_name, starts_on = p_starts, ends_on = p_ends, work_country_code = country,
                        terms_set_id = set_id, standing_agreement_id = agreement, response_deadline = p_deadline,
                        invite_message = nullif(trim(coalesce(p_message, '')), ''),
                        terms_note = case when agreement is not null and p_terms is not null then nullif(trim(p_terms_note), '') end,
                        supervision = p_supervision, supervision_checks = checks,
                        updated_at = now()
     where id = b.id;
    booking_id := b.id;
    delete from booking_roles where booking_roles.booking_id = b.id and project_role_id <> all (coalesce(p_roles, '{}'));
  end if;
  insert into booking_roles (booking_id, project_role_id)
  select save_booking_draft.booking_id, r from unnest(coalesce(p_roles, '{}')) r
  on conflict do nothing;
  code := 'ok';
end $$;
revoke execute on function save_booking_draft(uuid, uuid, uuid, text, text, uuid[], date, date, timestamptz, text, uuid, jsonb, text, uuid, text, jsonb) from public, anon;
grant execute on function save_booking_draft(uuid, uuid, uuid, text, text, uuid[], date, date, timestamptz, text, uuid, jsonb, text, uuid, text, jsonb) to authenticated;

-- A concept knows its chain: the parent and the answer on leiding en toezicht.
do $$
declare
  src text;
begin
  select pg_get_functiondef('booking_draft(uuid)'::regprocedure) into src;
  if position('''fast_route_blockers'', to_jsonb(fast_route_blockers(b.id))' in src) = 0 then
    raise exception 'booking_draft changed';
  end if;
  src := replace(src, '''fast_route_blockers'', to_jsonb(fast_route_blockers(b.id))',
    '''fast_route_blockers'', to_jsonb(fast_route_blockers(b.id)),
    ''parent_booking_id'', b.parent_booking_id, ''supervision'', b.supervision,
    ''supervision_checks'', b.supervision_checks');
  execute src;
end $$;

-- ------------------------------------------------------------------ sending in a chain
-- A sub-booking goes out only through create-sub-booking: send_booking_invite refuses it unless that function
-- is the one asking (a setting for this transaction only).
do $$
declare
  src text;
  old text := 'if b.id is null or b.state <> ''draft'' or not can_manage_bookings_as(p_actor, b.hiring_org_id, b.project_id) then';
begin
  select pg_get_functiondef('send_booking_invite(uuid, uuid, text)'::regprocedure) into src;
  if position(old in src) = 0 then raise exception 'send_booking_invite changed'; end if;
  src := replace(src, old,
    'if b.id is null or b.state <> ''draft'' or not can_manage_bookings_as(p_actor, b.hiring_org_id, b.project_id)
     or (b.parent_booking_id is not null
         and current_setting(''kordis.sub_booking'', true) is distinct from b.id::text) then');
  execute src;
end $$;

-- create-sub-booking (DATABASE 12): the chain checked, then the same as send_booking_invite. The parent is
-- still his own accepted job, the days lie in it, and leiding en toezicht is answered.
create or replace function create_sub_booking(p_actor uuid, p_booking uuid, p_token_hash text,
  out code text, out field text, out email text, out recipient_name text, out recipient_profile uuid,
  out org_name text, out inviter_name text, out project_name text,
  out starts_on date, out ends_on date, out response_deadline timestamptz)
language plpgsql security definer set search_path = public as $$
declare
  b bookings;
  parent bookings;
  r record;
begin
  select * into b from bookings where id = p_booking;
  if b.id is null or b.parent_booking_id is null or b.state <> 'draft' then code := 'not_found'; return; end if;
  select * into parent from bookings where id = b.parent_booking_id;
  if parent.state <> 'accepted' or parent.project_id <> b.project_id or parent.worker_org_id is distinct from b.hiring_org_id
     or not exists (select 1 from org_members m where m.org_id = b.hiring_org_id and m.profile_id = p_actor
                      and m.is_active and m.role in ('owner', 'planner')) then
    code := 'not_found'; return;
  end if;
  if b.starts_on < parent.starts_on or b.ends_on > parent.ends_on then code := 'invalid_input'; field := 'dates'; return; end if;
  if b.supervision is null or (b.supervision = 'varies' and b.supervision_checks is null) then
    code := 'invalid_input'; field := 'supervision'; return;
  end if;
  perform set_config('kordis.sub_booking', b.id::text, true);
  select * into r from send_booking_invite(p_actor, p_booking, p_token_hash);
  perform set_config('kordis.sub_booking', '', true);
  code := r.code; field := r.field; email := r.email; recipient_name := r.recipient_name;
  recipient_profile := r.recipient_profile; org_name := r.org_name; inviter_name := r.inviter_name;
  project_name := r.project_name; starts_on := r.starts_on; ends_on := r.ends_on;
  response_deadline := r.response_deadline;
end $$;

-- ------------------------------------------------------------------ the dossier
-- His answer on leiding en toezicht goes into the dossier of the link (DOSSIER 7.3, E6 8).
do $$
declare
  src text;
begin
  select pg_get_functiondef('dossier_snapshot(uuid)'::regprocedure) into src;
  if position('''inquiry'', booking_inquiry(b.id),' in src) = 0 then raise exception 'dossier_snapshot changed'; end if;
  src := replace(src, '''inquiry'', booking_inquiry(b.id),',
    '''inquiry'', booking_inquiry(b.id),
    ''chain'', case when b.parent_booking_id is not null then
               jsonb_build_object(''supervision'', b.supervision, ''checks'', b.supervision_checks,
                                  ''pointsAtClient'', supervision_points_at_client(b.supervision, b.supervision_checks)) end,');
  execute src;
end $$;

-- ------------------------------------------------------------------ rights
revoke execute on function supervision_points_at_client(text, jsonb), hire_candidates(uuid, uuid, boolean),
  crew_parent(uuid), dossier_snapshot(uuid) from public, anon, authenticated;
revoke execute on function create_sub_booking(uuid, uuid, text), send_booking_invite(uuid, uuid, text)
  from public, anon, authenticated;
grant execute on function create_sub_booking(uuid, uuid, text), send_booking_invite(uuid, uuid, text) to service_role;
revoke execute on function project_chain(uuid), crew_hire_context(uuid), crew_for_job(uuid), hire_context(uuid)
  from public, anon;
grant execute on function project_chain(uuid), crew_hire_context(uuid), crew_for_job(uuid), hire_context(uuid)
  to authenticated;
