-- Persoon inhuren (step 2.6, E6, DATABASE 5.2 and 5.9, ARCHITECTUUR 3.67). A job is written only through
-- functions: a concept with save_booking_draft, sending with send_booking_invite for the edge function
-- send-booking-invite. The browser no longer writes bookings or booking_roles itself.

revoke insert, update, delete on bookings, booking_roles from authenticated;

-- What a concept keeps until it is sent: the message to the person and why this job differs from the
-- standing agreement. At sending the message becomes the first booking_message and the note goes with the
-- proposal.
alter table bookings add column invite_message text check (length(invite_message) <= 4000),
                     add column terms_note text check (length(terms_note) <= 2000);

-- A new set from values, for the units given. A standing agreement has a price per hour or per day, a job
-- may also have a fixed price (DATABASE 5.9). Null when the values do not make a set.
create or replace function insert_terms_set(p_org uuid, p_actor uuid, p_terms jsonb, p_units text[])
returns uuid language plpgsql security definer set search_path = public as $$
declare
  r terms_sets;
  ts uuid;
  allowed text[] := array['rate_cents', 'rate_unit', 'hours_per_day',
    'surcharge_night_pct', 'surcharge_night_cents', 'surcharge_night_unit',
    'surcharge_weekend_pct', 'surcharge_weekend_cents', 'surcharge_weekend_unit',
    'surcharge_holiday_pct', 'surcharge_holiday_cents', 'surcharge_holiday_unit',
    'travel_time_own_minutes', 'travel_time_paid_pct', 'travel_cost_kind', 'travel_cost_cents_per_km',
    'lodging', 'meal_breakfast', 'meal_lunch', 'meal_dinner', 'cancellation', 'payment_term_days', 'note'];
begin
  if p_terms is null or jsonb_typeof(p_terms) <> 'object'
     or exists (select 1 from jsonb_object_keys(p_terms) k where k <> all (allowed)) then
    return null;
  end if;
  begin
    r := jsonb_populate_record(null::terms_sets, p_terms);
    if r.rate_unit is null or r.rate_unit <> all (p_units) then return null; end if;
    insert into terms_sets (authored_by_org_id, authored_by, rate_cents, rate_unit, hours_per_day,
      surcharge_night_pct, surcharge_night_cents, surcharge_night_unit,
      surcharge_weekend_pct, surcharge_weekend_cents, surcharge_weekend_unit,
      surcharge_holiday_pct, surcharge_holiday_cents, surcharge_holiday_unit,
      travel_time_own_minutes, travel_time_paid_pct, travel_cost_kind, travel_cost_cents_per_km,
      lodging, meal_breakfast, meal_lunch, meal_dinner, cancellation, payment_term_days, note)
    values (p_org, p_actor, r.rate_cents, r.rate_unit, case when r.rate_unit = 'day' then r.hours_per_day end,
      r.surcharge_night_pct, r.surcharge_night_cents, r.surcharge_night_unit,
      r.surcharge_weekend_pct, r.surcharge_weekend_cents, r.surcharge_weekend_unit,
      r.surcharge_holiday_pct, r.surcharge_holiday_cents, r.surcharge_holiday_unit,
      r.travel_time_own_minutes, r.travel_time_paid_pct, coalesce(r.travel_cost_kind, 'none'), r.travel_cost_cents_per_km,
      coalesce(r.lodging, 'none'), coalesce(r.meal_breakfast, false), coalesce(r.meal_lunch, false), coalesce(r.meal_dinner, false),
      nullif(trim(coalesce(r.cancellation, '')), ''), r.payment_term_days, nullif(trim(coalesce(r.note, '')), ''))
    returning id into ts;
  exception when check_violation or not_null_violation or data_exception then
    return null;
  end;
  return ts;
end $$;

create or replace function insert_agreement_terms(p_org uuid, p_actor uuid, p_terms jsonb)
returns uuid language sql security definer set search_path = public as $$
  select insert_terms_set(p_org, p_actor, p_terms, array['hour', 'day'])
$$;

-- can_manage_bookings for an actor, for the edge function that runs with the service role (E00 1).
create or replace function can_manage_bookings_as(p_actor uuid, p_org uuid, p_project uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from org_members m
     where m.org_id = p_org and m.profile_id = p_actor and m.is_active
       and (m.role in ('owner', 'planner')
            or (m.role = 'project_lead'
                and exists (select 1 from project_leads pl where pl.project_id = p_project and pl.profile_id = p_actor)))
  )
$$;

-- Whom this viewer may pick on E6: owner and planner the whole network, a project lead the people on his
-- own projects (E00 1, Netwerk zien). An ended relation only when there is no newer active one.
create or replace function hire_connection_visible(c connections, p_viewer uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select c.worker_profile_id is not null
     and (c.state = 'active'
          or (c.state = 'ended' and c.accepted_at is not null
              and not exists (select 1 from connections n where n.hiring_org_id = c.hiring_org_id
                                and n.worker_profile_id = c.worker_profile_id and n.state = 'active')))
     and (exists (select 1 from org_members m where m.org_id = c.hiring_org_id and m.profile_id = p_viewer
                    and m.is_active and m.role in ('owner', 'planner'))
          or (c.state = 'active'
              and exists (select 1 from org_members m where m.org_id = c.hiring_org_id and m.profile_id = p_viewer
                            and m.is_active and m.role = 'project_lead')
              and exists (select 1 from bookings b join project_leads pl on pl.project_id = b.project_id
                           where b.hiring_org_id = c.hiring_org_id and b.worker_profile_id = c.worker_profile_id
                             and pl.profile_id = p_viewer)))
$$;

-- E6: what the page needs before anything is saved. The project, whom you can pick with what he shares,
-- and the signed standing agreements: with the terms for owner and planner, only the name for a project
-- lead (E00 1, Vaste afspraken lezen). Never a price from somewhere else.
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
    'candidates', (select coalesce(jsonb_agg(jsonb_build_object(
        'connection_id', c.id, 'state', c.state,
        'person_name', person_name(c.worker_profile_id), 'business_name', org_display_name(c.worker_org_id),
        'email', (select email from profiles where id = c.worker_profile_id),
        'shares_passport', c.state = 'active' and c.shares_passport,
        'intake_valid_until', case when c.state = 'active' and c.shares_passport then
          (select max(i.valid_until) from profile_intakes i where i.profile_id = c.worker_profile_id) end,
        'certificates', shared_certificates(c.id),
        'on_project', (select coalesce(jsonb_agg(jsonb_build_object('starts_on', b.starts_on, 'ends_on', b.ends_on)), '[]')
                         from bookings b where b.project_id = p.id and b.worker_profile_id = c.worker_profile_id
                          and b.state not in ('draft', 'declined', 'cancelled')),
        'agreements', case when c.state = 'active' then
          (select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name, 'effective_from', s.effective_from,
                                       'terms', case when manager then terms_values(s.terms_set_id) end)
                                     order by s.name), '[]')
             from standing_agreements s where s.connection_id = c.id and s.state = 'signed')
          else '[]'::jsonb end)
        order by person_name(c.worker_profile_id)), '[]')
       from connections c
      where c.hiring_org_id = p.org_id and hire_connection_visible(c, auth.uid()))
  );
end $$;

-- Als concept bewaren (E6 4). A new concept asks the right to hire, like a project (can_hire). Who is a
-- relation in the network or an e-mail address; nobody else (DATABASE 5.2). An ended relation becomes an
-- invitation to his address: accepting makes a new kennismaking (E6 5). Terms are a standing agreement,
-- that agreement with other terms for this job and a note, or a set of their own.
create or replace function save_booking_draft(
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
  out code text, out field text, out booking_id uuid
)
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  p projects;
  b bookings;
  c connections;
  s standing_agreements;
  address text := lower(trim(coalesce(p_email, '')));
  worker uuid;
  conn uuid;
  inv_email text;
  inv_name text := nullif(trim(coalesce(p_name, '')), '');
  countries text[];
  country text;
  set_id uuid;
  agreement uuid;
begin
  select * into p from projects where id = p_project;
  if p.id is null or p.archived_at is not null or not can_manage_bookings(p.org_id, p.id) then
    code := 'not_found'; return;
  end if;
  if p_booking is not null then
    select * into b from bookings where id = p_booking and project_id = p.id and hiring_org_id = p.org_id;
    if b.id is null or b.state <> 'draft' then code := 'not_found'; return; end if;
  elsif not can_hire(p.org_id) then
    code := 'cannot_hire'; return;
  end if;

  -- Who
  if (p_connection is null) = (address = '') then code := 'invalid_input'; field := 'who'; return; end if;
  if p_connection is null then
    if address !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or address = (select lower(email) from profiles where id = me) then
      code := 'invalid_input'; field := 'who'; return;
    end if;
    select x.* into c from connections x join profiles pr on pr.id = x.worker_profile_id
     where x.hiring_org_id = p.org_id and x.state = 'active' and lower(pr.email) = address limit 1;
    if c.id is not null then p_connection := c.id; end if;
  end if;
  if p_connection is not null then
    if c.id is null then select * into c from connections where id = p_connection and hiring_org_id = p.org_id; end if;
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

  -- When and where
  if p_starts is null or p_ends is null or p_ends < p_starts or p_starts < p.starts_on or p_ends > p.ends_on then
    code := 'invalid_input'; field := 'dates'; return;
  end if;
  if exists (select 1 from unnest(coalesce(p_roles, '{}')) r
              where not exists (select 1 from project_roles pr where pr.id = r and pr.project_id = p.id
                                  and pr.hiring_org_id = p.org_id and pr.archived_at is null)) then
    code := 'invalid_input'; field := 'roles'; return;
  end if;
  select array_agg(distinct pr.work_country_code::text) into countries
    from project_roles pr where pr.id = any (coalesce(p_roles, '{}'));
  if coalesce(array_length(countries, 1), 0) > 1 then code := 'invalid_input'; field := 'roles'; return; end if;
  country := coalesce(countries[1], p.country_code);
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
    set_id := insert_terms_set(p.org_id, me, p_terms, array['hour', 'day', 'fixed']);
    if set_id is null then code := 'invalid_input'; field := 'terms'; return; end if;
  end if;

  perform set_config('kordis.actor_id', me::text, true);
  if b.id is null then
    insert into bookings (project_id, hiring_org_id, worker_profile_id, connection_id, invite_email, invite_name,
                          starts_on, ends_on, work_country_code, terms_set_id, standing_agreement_id,
                          response_deadline, invite_message, terms_note)
    values (p.id, p.org_id, worker, conn, inv_email, inv_name, p_starts, p_ends, country, set_id, agreement,
            p_deadline, nullif(trim(coalesce(p_message, '')), ''),
            case when agreement is not null and p_terms is not null then nullif(trim(p_terms_note), '') end)
    returning id into booking_id;
  else
    update bookings set worker_profile_id = worker, connection_id = conn, invite_email = inv_email,
                        invite_name = inv_name, starts_on = p_starts, ends_on = p_ends, work_country_code = country,
                        terms_set_id = set_id, standing_agreement_id = agreement, response_deadline = p_deadline,
                        invite_message = nullif(trim(coalesce(p_message, '')), ''),
                        terms_note = case when agreement is not null and p_terms is not null then nullif(trim(p_terms_note), '') end,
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

-- A concept to go on with (E6 2), with what the person misses and what holds back the fast route.
create or replace function booking_draft(p_booking uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  b bookings;
begin
  select * into b from bookings where id = p_booking;
  if b.id is null or b.state <> 'draft' or not manages_booking(b.id) then return null; end if;
  return jsonb_build_object(
    'id', b.id, 'project_id', b.project_id, 'connection_id', b.connection_id,
    'invite_email', b.invite_email, 'invite_name', b.invite_name,
    'roles', to_jsonb(array(select br.project_role_id from booking_roles br where br.booking_id = b.id)),
    'starts_on', b.starts_on, 'ends_on', b.ends_on, 'work_country_code', b.work_country_code,
    'response_deadline', b.response_deadline, 'invite_message', b.invite_message,
    'standing_agreement_id', b.standing_agreement_id,
    'agreement_name', (select name from standing_agreements where id = b.standing_agreement_id),
    'deviates', b.standing_agreement_id is not null
                and b.terms_set_id is distinct from (select terms_set_id from standing_agreements where id = b.standing_agreement_id),
    'terms', terms_values(b.terms_set_id), 'terms_note', b.terms_note,
    'missing', case when b.worker_profile_id is not null then booking_missing_required(b.id) end,
    'fast_route_blockers', to_jsonb(fast_route_blockers(b.id))
  );
end $$;

-- Uitnodiging versturen (E6 4), for send-booking-invite. The rules of DATABASE 5.2, the terms as a proposal
-- of the hiring side when there is no standing agreement or this job differs from it (5.9), the job on
-- sent, the link, the message, a free dossier counted down (2.1). The fast route comes with 2.11.
create or replace function send_booking_invite(p_actor uuid, p_booking uuid, p_token_hash text,
  out code text, out field text, out email text, out recipient_name text, out recipient_profile uuid,
  out org_name text, out inviter_name text, out project_name text,
  out starts_on date, out ends_on date, out response_deadline timestamptz)
language plpgsql security definer set search_path = public as $$
declare
  b bookings;
  p projects;
  deadline timestamptz;
  standing_set uuid;
begin
  select * into b from bookings where id = p_booking for update;
  if b.id is null or b.state <> 'draft' or not can_manage_bookings_as(p_actor, b.hiring_org_id, b.project_id) then
    code := 'not_found'; return;
  end if;
  select * into p from projects where id = b.project_id;
  if not can_hire(b.hiring_org_id) then code := 'cannot_hire'; return; end if;
  if not exists (select 1 from booking_roles br where br.booking_id = b.id) then
    code := 'invalid_input'; field := 'roles'; return;
  end if;
  if exists (select 1 from booking_roles br join project_roles pr on pr.id = br.project_role_id
              where br.booking_id = b.id and (pr.work_country_code <> b.work_country_code or pr.archived_at is not null
                                              or pr.project_id <> b.project_id or pr.hiring_org_id <> b.hiring_org_id)) then
    code := 'invalid_input'; field := 'roles'; return;
  end if;
  if b.starts_on < p.starts_on or b.ends_on > p.ends_on then code := 'invalid_input'; field := 'dates'; return; end if;
  if b.terms_set_id is null then code := 'invalid_input'; field := 'terms'; return; end if;
  if b.connection_id is not null and not exists (select 1 from connections c where c.id = b.connection_id and c.state = 'active') then
    code := 'invalid_input'; field := 'who'; return;
  end if;
  if b.standing_agreement_id is not null then
    select s.terms_set_id into standing_set from standing_agreements s
     where s.id = b.standing_agreement_id and s.state = 'signed';
    if standing_set is null then code := 'invalid_input'; field := 'agreement'; return; end if;
  end if;
  deadline := coalesce(b.response_deadline, default_response_deadline(b.starts_on));
  if deadline <= now() or deadline > b.starts_on::timestamptz then code := 'invalid_input'; field := 'deadline'; return; end if;

  email := coalesce((select lower(pr.email) from profiles pr where pr.id = b.worker_profile_id), b.invite_email);
  recipient_profile := b.worker_profile_id;
  recipient_name := coalesce(person_name(b.worker_profile_id), b.invite_name);

  perform set_config('kordis.actor_id', p_actor::text, true);
  if b.standing_agreement_id is null or b.terms_set_id is distinct from standing_set then
    insert into terms_proposals (booking_id, terms_set_id, side, proposed_by, note)
    values (b.id, b.terms_set_id, 'hiring_org', p_actor, b.terms_note);
  end if;
  update bookings set state = 'sent', invited_at = now(), response_deadline = deadline, updated_at = now()
   where id = b.id;
  if b.invite_message is not null then
    insert into booking_messages (booking_id, sender_profile_id, body) values (b.id, p_actor, b.invite_message);
  end if;
  update access_tokens set revoked_at = now()
   where purpose = 'booking_invite' and subject_id = b.id and used_at is null and revoked_at is null;
  insert into access_tokens (purpose, token_hash, subject_id, org_id, email, expires_at, created_by)
  values ('booking_invite', p_token_hash, b.id, b.hiring_org_id, email,
          least((b.starts_on + 1)::timestamptz, now() + make_interval(days => setting_int('link_days_booking'))), p_actor);
  perform use_free_dossier(b.hiring_org_id);
  if b.worker_profile_id is not null then
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id, is_deadline)
    values (b.worker_profile_id, b.worker_org_id, 'job_invited', 'bookings', b.id, true);
  end if;

  org_name := org_display_name(b.hiring_org_id);
  inviter_name := person_name(p_actor);
  project_name := p.name;
  starts_on := b.starts_on;
  ends_on := b.ends_on;
  response_deadline := deadline;
  code := 'ok';
end $$;

revoke execute on function insert_terms_set(uuid, uuid, jsonb, text[]), can_manage_bookings_as(uuid, uuid, uuid),
  hire_connection_visible(connections, uuid) from public, anon, authenticated;
revoke execute on function send_booking_invite(uuid, uuid, text) from public, anon, authenticated;
grant execute on function send_booking_invite(uuid, uuid, text) to service_role;
revoke execute on function hire_context(uuid), booking_draft(uuid),
  save_booking_draft(uuid, uuid, uuid, text, text, uuid[], date, date, timestamptz, text, uuid, jsonb, text) from public, anon;
grant execute on function hire_context(uuid), booking_draft(uuid),
  save_booking_draft(uuid, uuid, uuid, text, text, uuid[], date, date, timestamptz, text, uuid, jsonb, text) to authenticated;
