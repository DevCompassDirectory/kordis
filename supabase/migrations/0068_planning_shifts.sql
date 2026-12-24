-- 0068 Planning: shifts, what they need and who stands on them (step P.4, J1, J2, D2, F4, J6, DATABASE 15.1 to
-- 15.4, ARCHITECTUUR 3.91).
--
-- The days of a project are its period: there is no table for them. A removed shift stays with removed_at: the
-- job of a zzp'er shows it as Vervallen, and the notification names its day and times (F4 10, G3). A shift belongs to the day it starts on,
-- also when it runs past midnight. What a shift needs is a number per role of the project. Who stands on a
-- slot is a row in shift_assignments: an employee of the company, a job of a zzp'er, or a slot of a crew request
-- (migration 0069). The word of a slot (status.slot.*) is worked out, never stored twice: a job that is cancelled
-- or declined frees its slots without another write.
--
-- Every write is a function with an actor, for the edge functions that send the mails (P.6). They write the
-- notifications and return their ids; the edge function mails them by the preferences (mail_wanted). The browser
-- writes none of these tables. Reading goes through project_planning, my_shifts and shift_availability, never with
-- a price, an hourly rate or the state of a dossier.

-- ------------------------------------------------------------------ 1. the evening surcharge (ARCHITECTUUR 3.89)
alter table terms_sets
  add column surcharge_evening_pct   smallint check (surcharge_evening_pct >= 100),
  add column surcharge_evening_cents integer  check (surcharge_evening_cents > 0),
  add column surcharge_evening_unit  text     check (surcharge_evening_unit in ('hour', 'day')),
  add constraint terms_sets_evening_one  check (num_nonnulls(surcharge_evening_pct, surcharge_evening_cents) <= 1),
  add constraint terms_sets_evening_unit check ((surcharge_evening_cents is null) = (surcharge_evening_unit is null));

create or replace function insert_terms_set(p_org uuid, p_actor uuid, p_terms jsonb, p_units text[])
returns uuid language plpgsql security definer set search_path = public as $$
declare
  r terms_sets;
  ts uuid;
  allowed text[] := array['rate_cents', 'rate_unit', 'hours_per_day',
    'surcharge_evening_pct', 'surcharge_evening_cents', 'surcharge_evening_unit',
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
      surcharge_evening_pct, surcharge_evening_cents, surcharge_evening_unit,
      surcharge_night_pct, surcharge_night_cents, surcharge_night_unit,
      surcharge_weekend_pct, surcharge_weekend_cents, surcharge_weekend_unit,
      surcharge_holiday_pct, surcharge_holiday_cents, surcharge_holiday_unit,
      travel_time_own_minutes, travel_time_paid_pct, travel_cost_kind, travel_cost_cents_per_km,
      lodging, meal_breakfast, meal_lunch, meal_dinner, cancellation, payment_term_days, note)
    values (p_org, p_actor, r.rate_cents, r.rate_unit, case when r.rate_unit = 'day' then r.hours_per_day end,
      r.surcharge_evening_pct, r.surcharge_evening_cents, r.surcharge_evening_unit,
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

create or replace function save_own_terms(p_org uuid, p_own_terms uuid, p_name text, p_terms jsonb)
returns table (outcome text, own_terms_id uuid, terms_set_id uuid)
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  set_name text := trim(coalesce(p_name, ''));
  r terms_sets;
  ot uuid := p_own_terms;
  ts uuid;
  allowed text[] := array['rate_cents', 'rate_unit', 'hours_per_day',
    'surcharge_evening_pct', 'surcharge_evening_cents', 'surcharge_evening_unit',
    'surcharge_night_pct', 'surcharge_night_cents', 'surcharge_night_unit',
    'surcharge_weekend_pct', 'surcharge_weekend_cents', 'surcharge_weekend_unit',
    'surcharge_holiday_pct', 'surcharge_holiday_cents', 'surcharge_holiday_unit',
    'travel_time_own_minutes', 'travel_time_paid_pct', 'travel_cost_kind', 'travel_cost_cents_per_km',
    'lodging', 'meal_breakfast', 'meal_lunch', 'meal_dinner', 'cancellation', 'payment_term_days', 'note'];
begin
  -- Only the owner of a sole trader has own terms (F6 7).
  if me is null or p_org is null or not has_org_role(p_org, array['owner']::org_role[])
     or not exists (select 1 from organizations o where o.id = p_org and o.kind = 'sole_trader') then
    return query select 'not_allowed'::text, null::uuid, null::uuid; return;
  end if;
  if ot is not null and not exists (select 1 from own_terms o where o.id = ot and o.org_id = p_org and o.archived_at is null) then
    return query select 'not_allowed'::text, null::uuid, null::uuid; return;
  end if;
  if set_name = '' or length(set_name) > 80 or p_terms is null or jsonb_typeof(p_terms) <> 'object'
     or exists (select 1 from jsonb_object_keys(p_terms) k where k <> all (allowed)) then
    return query select 'invalid'::text, null::uuid, null::uuid; return;
  end if;
  begin
    r := jsonb_populate_record(null::terms_sets, p_terms);
    -- Own terms are a price per hour or per day; a fixed amount belongs to a job (ARCHITECTUUR 3.60).
    if r.rate_unit is distinct from 'hour' and r.rate_unit is distinct from 'day' then
      return query select 'invalid'::text, null::uuid, null::uuid; return;
    end if;
    if ot is null then ot := gen_random_uuid(); end if;
    insert into terms_sets (authored_by_org_id, authored_by, own_terms_id, rate_cents, rate_unit, hours_per_day,
      surcharge_evening_pct, surcharge_evening_cents, surcharge_evening_unit,
      surcharge_night_pct, surcharge_night_cents, surcharge_night_unit,
      surcharge_weekend_pct, surcharge_weekend_cents, surcharge_weekend_unit,
      surcharge_holiday_pct, surcharge_holiday_cents, surcharge_holiday_unit,
      travel_time_own_minutes, travel_time_paid_pct, travel_cost_kind, travel_cost_cents_per_km,
      lodging, meal_breakfast, meal_lunch, meal_dinner, cancellation, payment_term_days, note)
    values (p_org, me, ot, r.rate_cents, r.rate_unit, case when r.rate_unit = 'day' then r.hours_per_day end,
      r.surcharge_evening_pct, r.surcharge_evening_cents, r.surcharge_evening_unit,
      r.surcharge_night_pct, r.surcharge_night_cents, r.surcharge_night_unit,
      r.surcharge_weekend_pct, r.surcharge_weekend_cents, r.surcharge_weekend_unit,
      r.surcharge_holiday_pct, r.surcharge_holiday_cents, r.surcharge_holiday_unit,
      r.travel_time_own_minutes, r.travel_time_paid_pct, coalesce(r.travel_cost_kind, 'none'), r.travel_cost_cents_per_km,
      coalesce(r.lodging, 'none'), coalesce(r.meal_breakfast, false), coalesce(r.meal_lunch, false), coalesce(r.meal_dinner, false),
      nullif(trim(coalesce(r.cancellation, '')), ''), r.payment_term_days, nullif(trim(coalesce(r.note, '')), ''))
    returning id into ts;
  exception when check_violation or not_null_violation or data_exception then
    return query select 'invalid'::text, null::uuid, null::uuid; return;
  end;
  if p_own_terms is null then
    insert into own_terms (id, org_id, name, terms_set_id) values (ot, p_org, set_name, ts);
  else
    update own_terms set name = set_name, terms_set_id = ts, updated_at = now() where id = ot;
  end if;
  return query select 'ok'::text, ot, ts;
end $$;

-- ------------------------------------------------------------------ 2. the tables
alter table projects
  add column planning_confirmed_at timestamptz,
  add column planning_confirmed_by uuid references profiles(id) on delete set null;

create table shifts (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  org_id     uuid not null references organizations(id) on delete cascade,
  day        date not null,
  name       text not null check (length(trim(name)) between 1 and 80),
  starts_at  timestamptz not null,
  ends_at    timestamptz not null,
  removed_at timestamptz,
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at),
  check (ends_at <= starts_at + interval '24 hours'),
  check ((starts_at at time zone 'Europe/Amsterdam')::date = day)
);
create index on shifts (project_id, day);
create index on shifts (org_id, day);

create table shift_needs (
  shift_id        uuid not null references shifts(id) on delete cascade,
  project_role_id uuid not null references project_roles(id) on delete cascade,
  headcount       smallint not null check (headcount between 1 and 500),
  primary key (shift_id, project_role_id)
);
create index on shift_needs (project_role_id);

-- kind employee: org_member_id; kind booking: booking_id; kind crew: crew_request_slot_id (0069 adds the key).
-- starts_at and ends_at: the own times of a job when they differ from the shift (D2 10), else null.
create table shift_assignments (
  id                   uuid primary key default gen_random_uuid(),
  shift_id             uuid not null references shifts(id) on delete cascade,
  project_role_id      uuid not null references project_roles(id) on delete cascade,
  kind                 text not null check (kind in ('employee', 'booking', 'crew')),
  org_member_id        uuid references org_members(id) on delete cascade,
  booking_id           uuid references bookings(id) on delete cascade,
  crew_request_slot_id uuid,
  state                text not null,
  starts_at            timestamptz,
  ends_at              timestamptz,
  confirmed_at         timestamptz,
  signed_off_at        timestamptz,
  created_by           uuid references profiles(id) on delete set null,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  check (num_nonnulls(org_member_id, booking_id, crew_request_slot_id) = 1),
  check ((kind = 'employee') = (org_member_id is not null)),
  check ((kind = 'booking') = (booking_id is not null)),
  check ((kind = 'crew') = (crew_request_slot_id is not null)),
  check ((kind = 'employee' and state in ('planned', 'signed_off'))
      or (kind = 'booking' and state in ('pending', 'accepted', 'declined', 'awaiting_times', 'signed_off', 'removed'))
      or (kind = 'crew' and state in ('requested', 'crew', 'crew_change', 'signed_off'))),
  check ((starts_at is null) = (ends_at is null)),
  check (ends_at is null or ends_at > starts_at),
  check ((state = 'signed_off') = (signed_off_at is not null))
);
create unique index shift_assignments_one_member on shift_assignments (shift_id, org_member_id) where org_member_id is not null;
create unique index shift_assignments_one_booking on shift_assignments (shift_id, booking_id) where booking_id is not null;
create unique index shift_assignments_one_crew_slot on shift_assignments (crew_request_slot_id) where crew_request_slot_id is not null;
create index on shift_assignments (booking_id);
create index on shift_assignments (org_member_id);
create index on shift_assignments (project_role_id);

-- A proposal on days or times (PL-4). From the worker: other times, cannot, or an extra shift. From the company:
-- new times for a changed shift. Answered as a whole. An open proposal per job and side at a time.
create table shift_proposals (
  id          uuid primary key default gen_random_uuid(),
  booking_id  uuid not null references bookings(id) on delete cascade,
  side        text not null check (side in ('hiring_org', 'worker')),
  proposed_by uuid references profiles(id) on delete set null,
  state       text not null default 'open' check (state in ('open', 'accepted', 'declined', 'withdrawn')),
  answered_by uuid references profiles(id) on delete set null,
  answered_at timestamptz,
  created_at  timestamptz not null default now(),
  check ((state = 'open') = (answered_at is null))
);
create unique index shift_proposals_one_open on shift_proposals (booking_id, side) where state = 'open';

create table shift_proposal_lines (
  id            uuid primary key default gen_random_uuid(),
  proposal_id   uuid not null references shift_proposals(id) on delete cascade,
  shift_id      uuid not null references shifts(id) on delete cascade,
  assignment_id uuid references shift_assignments(id) on delete cascade,
  kind          text not null check (kind in ('times', 'cannot', 'extra')),
  starts_at     timestamptz,
  ends_at       timestamptz,
  check ((kind = 'times') = (starts_at is not null and ends_at is not null)),
  check (kind = 'times' or (starts_at is null and ends_at is null)),
  check (ends_at is null or (ends_at > starts_at and ends_at <= starts_at + interval '24 hours')),
  check ((kind = 'extra') = (assignment_id is null))
);
create index on shift_proposal_lines (proposal_id);

-- Own staff (J6). Rows without a state: owner and planner write them directly, under the policies. The hourly
-- rate is a table of its own that only the owner reads: a column on org_members would be read by everyone who
-- sees the members.
create table member_work_roles (
  org_id        uuid not null references organizations(id) on delete cascade,
  org_member_id uuid not null references org_members(id) on delete cascade,
  work_role_id  uuid not null references work_roles(id) on delete cascade,
  created_at    timestamptz not null default now(),
  primary key (org_member_id, work_role_id)
);
create index on member_work_roles (org_id);

create table member_rates (
  id            uuid primary key default gen_random_uuid(),
  org_id        uuid not null references organizations(id) on delete cascade,
  org_member_id uuid not null references org_members(id) on delete cascade,
  rate_cents    integer not null check (rate_cents between 0 and 1000000),
  valid_from    date not null,
  created_by    uuid references profiles(id) on delete set null,
  created_at    timestamptz not null default now(),
  unique (org_member_id, valid_from)
);
create index on member_rates (org_id);

-- An inquiry from a project asks per shift (D4 10). slot_count: how many open slots of the shift and role it is for.
alter table inquiry_items
  add column shift_id   uuid references shifts(id) on delete cascade,
  add column slot_count smallint check (slot_count between 1 and 500),
  add constraint inquiry_items_shift_count check ((shift_id is null) = (slot_count is null));
alter table inquiry_items drop constraint if exists inquiry_items_inquiry_id_project_role_id_starts_on_ends_on_key;
create unique index inquiry_items_one_line on inquiry_items (inquiry_id, project_role_id, starts_on, ends_on, shift_id) nulls not distinct;
create index on inquiry_items (shift_id);

-- ------------------------------------------------------------------ 3. helpers
-- Planning can on a project that is not archived, of a company that may hire (not after cancelling, J2 5).
create or replace function planning_open(p_project uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from projects p where p.id = p_project and p.archived_at is null and can_hire(p.org_id))
$$;

create or replace function can_plan_as(p_actor uuid, p_project uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from projects p where p.id = p_project and can_manage_bookings_as(p_actor, p.org_id, p.id))
$$;

-- Owner, planner and the leads of the project: who gets the company side of a planning notification.
create or replace function planning_recipients(p_project uuid)
returns setof uuid language sql stable security definer set search_path = public as $$
  select distinct m.profile_id
    from projects p join org_members m on m.org_id = p.org_id and m.is_active
   where p.id = p_project
     and (m.role in ('owner', 'planner')
          or (m.role = 'project_lead'
              and exists (select 1 from project_leads pl where pl.project_id = p.id and pl.profile_id = m.profile_id)))
$$;

create or replace function notify_many(p_profiles uuid[], p_org uuid, p_kind text, p_table text, p_subject uuid, p_detail uuid)
returns uuid[] language sql security definer set search_path = public as $$
  with ins as (
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id, detail_id)
    select distinct x, p_org, p_kind, p_table, p_subject, p_detail from unnest(p_profiles) x where x is not null
    returning id)
  select coalesce(array_agg(id), '{}') from ins
$$;

-- A day and two clock times as moments. An end at or before the start is the next day (J1 4).
create or replace function shift_moments(p_day date, p_starts time, p_ends time, out starts_at timestamptz, out ends_at timestamptz)
language sql immutable set search_path = public as $$
  select (p_day + p_starts) at time zone 'Europe/Amsterdam',
         (case when p_ends <= p_starts then p_day + 1 else p_day end + p_ends) at time zone 'Europe/Amsterdam'
$$;

-- The person on an assignment. A crewlid is known from the crew request (0069 replaces this).
create or replace function assignment_profile(a shift_assignments)
returns uuid language sql stable security definer set search_path = public as $$
  select case a.kind
    when 'employee' then (select m.profile_id from org_members m where m.id = a.org_member_id)
    when 'booking'  then (select b.worker_profile_id from bookings b where b.id = a.booking_id)
  end
$$;

create or replace function assignment_starts(a shift_assignments)
returns timestamptz language sql stable security definer set search_path = public as $$
  select coalesce(a.starts_at, (select s.starts_at from shifts s where s.id = a.shift_id))
$$;

create or replace function assignment_ends(a shift_assignments)
returns timestamptz language sql stable security definer set search_path = public as $$
  select coalesce(a.ends_at, (select s.ends_at from shifts s where s.id = a.shift_id))
$$;

-- The word of the slot (status.slot.*), or null when the assignment holds no slot: a concept, a cancelled or
-- declined job, or a shift he said no to. signed_off is shown and counts as open (J2 3). removed: the shift or this
-- shift of his job is gone (status.shift.removed); it holds no slot either.
create or replace function assignment_state(a shift_assignments)
returns text language sql stable security definer set search_path = public as $$
  select case when a.state = 'removed' or (select s.removed_at from shifts s where s.id = a.shift_id) is not null
              then 'removed' else case a.kind
    when 'employee' then case a.state when 'planned' then 'employee' when 'signed_off' then 'signed_off' end
    when 'booking' then (
      select case
        when b.state not in ('sent', 'accepted') then null
        when a.state = 'pending' then 'invited'
        when a.state = 'accepted' and b.state = 'accepted' then 'accepted'
        when a.state = 'awaiting_times' and b.state = 'accepted' then 'awaiting_times'
        when a.state = 'signed_off' then 'signed_off'
      end from bookings b where b.id = a.booking_id)
    when 'crew' then a.state
  end end
$$;

create or replace function slot_holds(p_state text)
returns boolean language sql immutable set search_path = public as $$
  select coalesce(p_state in ('invited', 'accepted', 'awaiting_times', 'employee', 'requested', 'crew', 'crew_change'), false)
$$;

-- Busy in an own calendar (H6). 0071 replaces this when the calendars are there.
create or replace function calendar_busy(p_profile uuid, p_starts timestamptz, p_ends timestamptz)
returns boolean language sql stable security definer set search_path = public as $$
  select false
$$;

-- What a crew slot shows to the company: 0069 replaces these.
create or replace function crew_assignment_name(p_slot uuid)
returns text language sql stable security definer set search_path = public as $$ select null::text $$;
create or replace function crew_assignment_missing(p_slot uuid)
returns boolean language sql stable security definer set search_path = public as $$ select null::boolean $$;
-- What happens at the supplier when the company changes, removes or a crewlid signs off: 0069 replaces these.
create or replace function crew_assignment_changed(p_assignment uuid, p_actor uuid)
returns uuid[] language plpgsql security definer set search_path = public as $$
begin
  update shift_assignments set state = 'crew_change', updated_at = now() where id = p_assignment and kind = 'crew';
  return '{}';
end $$;
create or replace function crew_assignment_removed(p_assignment uuid, p_actor uuid)
returns uuid[] language sql security definer set search_path = public as $$ select '{}'::uuid[] $$;
create or replace function crew_assignment_signed_off(p_assignment uuid, p_actor uuid)
returns uuid[] language sql security definer set search_path = public as $$ select '{}'::uuid[] $$;

-- A clash (J2 3, 8): the same person on the same time elsewhere, a day he blocked, or his own calendar. Inside
-- the company it names the project; from outside only busy, never why. Crew gets no clash (PL-2).
create or replace function assignment_clash(a shift_assignments)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  who uuid := assignment_profile(a);
  t0 timestamptz := assignment_starts(a);
  t1 timestamptz := assignment_ends(a);
  mine uuid;
  other record;
begin
  if who is null or a.kind = 'crew' then return null; end if;
  select s.org_id into mine from shifts s where s.id = a.shift_id;
  for other in
    select o.*, s.project_id, s.org_id as other_org
      from shift_assignments o join shifts s on s.id = o.shift_id
     where o.id <> a.id
       and assignment_profile(o) = who
       and slot_holds(assignment_state(o))
       and assignment_starts(o) < t1 and assignment_ends(o) > t0
     order by s.org_id = mine desc
     limit 1 loop
    if other.other_org = mine then
      return jsonb_build_object('kind', 'own_project', 'projectId', other.project_id,
                                'projectName', (select p.name from projects p where p.id = other.project_id));
    end if;
    return jsonb_build_object('kind', 'busy');
  end loop;
  if calendar_busy(who, t0, t1)
     or exists (select 1 from availability_blocks ab
                 where ab.profile_id = who and (t0 at time zone 'Europe/Amsterdam')::date between ab.starts_on and ab.ends_on) then
    return jsonb_build_object('kind', 'busy');
  end if;
  return null;
end $$;

-- A required certificate of the role that an own person lacks, if the company may read his passport. Null when it
-- may not: then the slot says Niet gedeeld (J12).
create or replace function member_missing_required(p_profile uuid, p_role uuid, p_day date)
returns boolean language sql stable security definer set search_path = public as $$
  select case when not can_read_passport(p_profile) then null else exists (
    select 1 from project_role_certificates prc
     where prc.project_role_id = p_role and prc.type_key <> 'other'
       and not exists (select 1 from profile_certificates pc
                        where pc.profile_id = p_profile and pc.type_key = prc.type_key and pc.archived_at is null
                          and (pc.valid_until is null or pc.valid_until >= p_day))) end
$$;

-- ------------------------------------------------------------------ 4. the shifts (J1)
-- Make or change a shift and what it needs. p_needs: [{"roleId": ..., "count": 4}]. A role of the project only.
-- Changed times reach who stands on it: an employee by a notification, a zzp'er who accepted as a proposal he
-- answers (his old times hold until then, D2), a crew slot at the supplier (J12).
create or replace function save_shift(p_actor uuid, p_project uuid, p_shift uuid, p_day date, p_name text,
                                      p_starts time, p_ends time, p_needs jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  p projects;
  s shifts;
  t0 timestamptz;
  t1 timestamptz;
  v_shift uuid := p_shift;
  moved boolean := false;
  a shift_assignments;
  prop uuid;
  ids uuid[] := '{}';
  n jsonb;
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into p from projects where id = p_project;
  if not found or not can_plan_as(p_actor, p_project) then return jsonb_build_object('code', 'not_allowed'); end if;
  if not planning_open(p_project) then return jsonb_build_object('code', 'closed'); end if;
  if p_day is null or p_starts is null or p_ends is null or p_starts = p_ends
     or length(trim(coalesce(p_name, ''))) not between 1 and 80
     or (p_needs is not null and jsonb_typeof(p_needs) <> 'array') then
    return jsonb_build_object('code', 'invalid');
  end if;
  if p_day not between p.starts_on and p.ends_on then return jsonb_build_object('code', 'outside_period'); end if;
  if exists (select 1 from jsonb_array_elements(coalesce(p_needs, '[]')) x
              where not exists (select 1 from project_roles r where r.id = (x ->> 'roleId')::uuid
                                  and r.project_id = p_project and r.archived_at is null)
                 or coalesce((x ->> 'count')::int, 0) not between 1 and 500) then
    return jsonb_build_object('code', 'invalid');
  end if;
  select m.starts_at, m.ends_at into t0, t1 from shift_moments(p_day, p_starts, p_ends) m;

  if v_shift is null then
    insert into shifts (project_id, org_id, day, name, starts_at, ends_at, created_by)
    values (p_project, p.org_id, p_day, trim(p_name), t0, t1, p_actor) returning id into v_shift;
  else
    select * into s from shifts where id = v_shift and project_id = p_project and removed_at is null for update;
    if not found then return jsonb_build_object('code', 'not_allowed'); end if;
    moved := s.starts_at <> t0 or s.ends_at <> t1;
    update shifts set day = p_day, name = trim(p_name), starts_at = t0, ends_at = t1, updated_at = now()
     where id = v_shift;
  end if;

  delete from shift_needs sn where sn.shift_id = v_shift
     and project_role_id not in (select (x ->> 'roleId')::uuid from jsonb_array_elements(coalesce(p_needs, '[]')) x);
  insert into shift_needs (shift_id, project_role_id, headcount)
  select v_shift, (x ->> 'roleId')::uuid, (x ->> 'count')::int from jsonb_array_elements(coalesce(p_needs, '[]')) x
  on conflict on constraint shift_needs_pkey do update set headcount = excluded.headcount;

  if moved then
    for a in select * from shift_assignments sa where sa.shift_id = v_shift for update loop
      if not slot_holds(assignment_state(a)) then continue; end if;
      if a.kind = 'employee' then
        ids := ids || notify_many(array[assignment_profile(a)], p.org_id, 'shift_changed', 'shift_assignments', a.id, v_shift);
      elsif a.kind = 'booking' and assignment_state(a) in ('accepted', 'awaiting_times') then
        -- The proposal from the company: the old times stay his own until he answers.
        update shift_proposal_lines l set starts_at = t0, ends_at = t1
          from shift_proposals sp
         where sp.id = l.proposal_id and sp.state = 'open' and sp.side = 'hiring_org' and l.assignment_id = a.id;
        if not found then
          select id into prop from shift_proposals where booking_id = a.booking_id and side = 'hiring_org' and state = 'open';
          if prop is null then
            insert into shift_proposals (booking_id, side, proposed_by) values (a.booking_id, 'hiring_org', p_actor) returning id into prop;
          end if;
          insert into shift_proposal_lines (proposal_id, shift_id, assignment_id, kind, starts_at, ends_at)
          values (prop, v_shift, a.id, 'times', t0, t1);
        end if;
        update shift_assignments
           set state = 'awaiting_times', starts_at = coalesce(a.starts_at, s.starts_at),
               ends_at = coalesce(a.ends_at, s.ends_at), updated_at = now()
         where id = a.id;
        ids := ids || notify_many(array[assignment_profile(a)],
                                  (select b.worker_org_id from bookings b where b.id = a.booking_id),
                                  'shift_change_proposed', 'shift_assignments', a.id, v_shift);
        prop := null;
      elsif a.kind = 'booking' then
        -- Not answered yet: the invite simply holds the new times.
        null;
      elsif a.kind = 'crew' then
        ids := ids || crew_assignment_changed(a.id, p_actor);
      end if;
    end loop;
  end if;
  return jsonb_build_object('code', 'ok', 'shiftId', v_shift, 'notificationIds', to_jsonb(ids));
end $$;

-- Copy shifts with what they need to other days of the period (a day to other days, or one shift to every day).
-- What stands there already stays; the copy comes on top. No people are copied.
create or replace function copy_shifts(p_actor uuid, p_shifts uuid[], p_days date[])
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  proj uuid;
  p projects;
  s shifts;
  d date;
  new_id uuid;
  made int := 0;
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select distinct project_id into proj from shifts where id = any(p_shifts);
  if proj is null or (select count(distinct project_id) from shifts where id = any(p_shifts)) <> 1
     or not can_plan_as(p_actor, proj) then
    return jsonb_build_object('code', 'not_allowed');
  end if;
  if not planning_open(proj) then return jsonb_build_object('code', 'closed'); end if;
  select * into p from projects where id = proj;
  if p_days is null or cardinality(p_days) = 0 or cardinality(p_days) > 366
     or exists (select 1 from unnest(p_days) x where x not between p.starts_on and p.ends_on) then
    return jsonb_build_object('code', 'outside_period');
  end if;
  for s in select * from shifts where id = any(p_shifts) and removed_at is null order by starts_at loop
    foreach d in array (select array_agg(distinct x) from unnest(p_days) x) loop
      if d = s.day then continue; end if;
      insert into shifts (project_id, org_id, day, name, starts_at, ends_at, created_by)
      select s.project_id, s.org_id, d, s.name, m.starts_at, m.ends_at, p_actor
        from shift_moments(d, (s.starts_at at time zone 'Europe/Amsterdam')::time,
                              (s.ends_at at time zone 'Europe/Amsterdam')::time) m
      returning id into new_id;
      insert into shift_needs (shift_id, project_role_id, headcount)
      select new_id, project_role_id, headcount from shift_needs where shift_id = s.id;
      made := made + 1;
    end loop;
  end loop;
  return jsonb_build_object('code', 'ok', 'made', made);
end $$;

-- Remove a shift. Who stands on it gets a notification. The row stays with removed_at (see the top). A job whose last shift it is, is not changed here:
-- that is cancelling the job (E4.1), so the code names those jobs.
create or replace function remove_shift(p_actor uuid, p_shift uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  s shifts;
  a shift_assignments;
  v_last uuid[];
  ids uuid[] := '{}';
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into s from shifts where id = p_shift and removed_at is null for update;
  if not found or not can_plan_as(p_actor, s.project_id) then return jsonb_build_object('code', 'not_allowed'); end if;
  if not planning_open(s.project_id) then return jsonb_build_object('code', 'closed'); end if;
  select coalesce(array_agg(distinct a2.booking_id), '{}') into v_last
    from shift_assignments a2
   where a2.shift_id = s.id and a2.kind = 'booking' and slot_holds(assignment_state(a2))
     and not exists (select 1 from shift_assignments o where o.booking_id = a2.booking_id and o.shift_id <> s.id
                       and slot_holds(assignment_state(o)));
  if cardinality(v_last) > 0 then
    return jsonb_build_object('code', 'last_shift', 'bookingIds', to_jsonb(v_last));
  end if;
  for a in select * from shift_assignments where shift_id = s.id loop
    if not slot_holds(assignment_state(a)) then continue; end if;
    if a.kind = 'crew' then
      ids := ids || crew_assignment_removed(a.id, p_actor);
    else
      ids := ids || notify_many(array[assignment_profile(a)],
                                case when a.kind = 'booking' then (select b.worker_org_id from bookings b where b.id = a.booking_id) else s.org_id end,
                                'shift_removed', 'shifts', s.id, null);
    end if;
  end loop;
  update shifts set removed_at = now(), updated_at = now() where id = s.id;
  delete from shift_needs where shift_id = s.id;
  delete from shift_assignments where shift_id = s.id and kind = 'employee';
  update shift_assignments set state = 'removed', updated_at = now()
   where shift_id = s.id and kind = 'booking' and state in ('pending', 'accepted', 'awaiting_times');
  return jsonb_build_object('code', 'ok', 'notificationIds', to_jsonb(ids));
end $$;

-- A shorter period (E5) takes the shifts outside it away, unless someone stands on one (J1 5).
create or replace function shifts_follow_period()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from shifts s join shift_assignments a on a.shift_id = s.id
              where s.project_id = new.id and s.day not between new.starts_on and new.ends_on
                and slot_holds(assignment_state(a))) then
    raise exception 'shifts_outside_period' using errcode = 'P0001';
  end if;
  delete from shifts where project_id = new.id and day not between new.starts_on and new.ends_on;
  return new;
end $$;
create trigger shifts_follow_period before update of starts_on, ends_on on projects
  for each row when (old.starts_on is distinct from new.starts_on or old.ends_on is distinct from new.ends_on)
  execute function shifts_follow_period();

-- ------------------------------------------------------------------ 5. who stands on a slot (J2)
-- Check a list of slots [{"shiftId": ..., "roleId": ...}] of one project the actor plans. Returns the project or null.
create or replace function planning_slots_project(p_actor uuid, p_slots jsonb)
returns uuid language plpgsql stable security definer set search_path = public as $$
declare
  proj uuid;
begin
  if p_slots is null or jsonb_typeof(p_slots) <> 'array' or jsonb_array_length(p_slots) = 0
     or jsonb_array_length(p_slots) > 500 then
    return null;
  end if;
  select min(s.project_id::text)::uuid into proj
    from jsonb_array_elements(p_slots) x join shifts s on s.id = (x ->> 'shiftId')::uuid;
  if proj is null
     or exists (select 1 from jsonb_array_elements(p_slots) x
                 where not exists (select 1 from shifts s join project_roles r on r.project_id = s.project_id
                                    where s.id = (x ->> 'shiftId')::uuid and r.id = (x ->> 'roleId')::uuid
                                      and s.project_id = proj and r.archived_at is null and s.removed_at is null))
     or not can_plan_as(p_actor, proj) then
    return null;
  end if;
  return proj;
end $$;

-- Put an own person on slots: no invitation, no dossier (PL-5). Anyone active in the company except crew, who
-- belongs to a supplier. A clash is allowed: the planner decides.
create or replace function plan_member(p_actor uuid, p_member uuid, p_slots jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  proj uuid := planning_slots_project(p_actor, p_slots);
  m org_members;
  x jsonb;
  made int := 0;
  ids uuid[] := '{}';
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  if proj is null then return jsonb_build_object('code', 'not_allowed'); end if;
  if not planning_open(proj) then return jsonb_build_object('code', 'closed'); end if;
  select * into m from org_members where id = p_member;
  if not found or not m.is_active or m.role = 'crew'
     or m.org_id <> (select org_id from projects where id = proj) then
    return jsonb_build_object('code', 'not_member');
  end if;
  for x in select * from jsonb_array_elements(p_slots) loop
    insert into shift_assignments (shift_id, project_role_id, kind, org_member_id, state, created_by)
    values ((x ->> 'shiftId')::uuid, (x ->> 'roleId')::uuid, 'employee', m.id, 'planned', p_actor)
    on conflict (shift_id, org_member_id) where org_member_id is not null
    do update set project_role_id = excluded.project_role_id, state = 'planned', signed_off_at = null, updated_at = now();
    made := made + 1;
  end loop;
  ids := notify_many(array[m.profile_id], m.org_id, 'shift_planned', 'projects', proj, null);
  return jsonb_build_object('code', 'ok', 'planned', made, 'notificationIds', to_jsonb(ids));
end $$;

-- The shifts of a job. A concept gets exactly these (E6 from Team); an accepted job gets them on top, and the zzp'er
-- answers them per shift (shifts erbij, ARCHITECTUUR 3.90). A role of the job only.
create or replace function set_booking_shifts(p_actor uuid, p_booking uuid, p_slots jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  b bookings;
  proj uuid := planning_slots_project(p_actor, p_slots);
  x jsonb;
  added int := 0;
  ids uuid[] := '{}';
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into b from bookings where id = p_booking for update;
  if not found or proj is null or b.project_id <> proj then return jsonb_build_object('code', 'not_allowed'); end if;
  if not planning_open(proj) then return jsonb_build_object('code', 'closed'); end if;
  if b.state not in ('draft', 'accepted') then return jsonb_build_object('code', 'wrong_state'); end if;
  if exists (select 1 from jsonb_array_elements(p_slots) y
              where not exists (select 1 from booking_roles br where br.booking_id = b.id
                                  and br.project_role_id = (y ->> 'roleId')::uuid)) then
    return jsonb_build_object('code', 'role_not_in_job');
  end if;
  if b.state = 'draft' then
    delete from shift_assignments where booking_id = b.id
       and shift_id not in (select (y ->> 'shiftId')::uuid from jsonb_array_elements(p_slots) y);
  end if;
  for x in select * from jsonb_array_elements(p_slots) loop
    insert into shift_assignments (shift_id, project_role_id, kind, booking_id, state, created_by)
    values ((x ->> 'shiftId')::uuid, (x ->> 'roleId')::uuid, 'booking', b.id, 'pending', p_actor)
    on conflict (shift_id, booking_id) where booking_id is not null
    do update set state = 'pending', project_role_id = excluded.project_role_id, updated_at = now()
     where shift_assignments.state in ('removed', 'declined');
    if found then added := added + 1; end if;
  end loop;
  if b.state = 'accepted' and added > 0 then
    ids := notify_many(array[b.worker_profile_id], b.worker_org_id, 'shift_added', 'bookings', b.id, null);
  end if;
  return jsonb_build_object('code', 'ok', 'added', added, 'notificationIds', to_jsonb(ids));
end $$;

-- The zzp'er answers the shifts that wait for him, per shift (D2). Accepting the job itself stays
-- respond_to_booking; this follows it, and serves shifts erbij on an accepted job.
create or replace function answer_booking_shifts(p_actor uuid, p_booking uuid, p_accept uuid[], p_decline uuid[])
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  b bookings;
  ids uuid[] := '{}';
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into b from bookings where id = p_booking for update;
  if not found or b.worker_profile_id is distinct from p_actor then return jsonb_build_object('code', 'not_allowed'); end if;
  if b.state not in ('sent', 'accepted') then return jsonb_build_object('code', 'wrong_state'); end if;
  if exists (select 1 from unnest(coalesce(p_accept, '{}') || coalesce(p_decline, '{}')) x
              where not exists (select 1 from shift_assignments a where a.booking_id = b.id and a.shift_id = x and a.state = 'pending'))
     or exists (select 1 from unnest(coalesce(p_accept, '{}')) x where x = any(coalesce(p_decline, '{}'))) then
    return jsonb_build_object('code', 'invalid');
  end if;
  update shift_assignments set state = 'accepted', updated_at = now()
   where booking_id = b.id and shift_id = any(coalesce(p_accept, '{}'));
  update shift_assignments set state = 'declined', updated_at = now()
   where booking_id = b.id and shift_id = any(coalesce(p_decline, '{}'));
  if b.state = 'accepted' and cardinality(coalesce(p_decline, '{}')) > 0 then
    ids := notify_many(array(select planning_recipients(b.project_id)), b.hiring_org_id, 'shift_times_declined', 'bookings', b.id, null);
  end if;
  return jsonb_build_object('code', 'ok', 'notificationIds', to_jsonb(ids));
end $$;

-- Make a slot empty (J2 4). An employee goes off it, a job loses the shift. The last shift of a job is cancelling
-- the job (E4.1). A crew slot is withdrawn at the supplier (withdraw_crew_slot, 0069).
create or replace function clear_assignment(p_actor uuid, p_assignment uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  a shift_assignments;
  s shifts;
  ids uuid[] := '{}';
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into a from shift_assignments where id = p_assignment for update;
  if not found then return jsonb_build_object('code', 'not_allowed'); end if;
  select * into s from shifts where id = a.shift_id;
  if not can_plan_as(p_actor, s.project_id) then return jsonb_build_object('code', 'not_allowed'); end if;
  if not planning_open(s.project_id) then return jsonb_build_object('code', 'closed'); end if;
  if a.kind = 'crew' then return jsonb_build_object('code', 'crew_slot'); end if;
  if a.kind = 'booking' and slot_holds(assignment_state(a))
     and not exists (select 1 from shift_assignments o where o.booking_id = a.booking_id and o.id <> a.id
                       and slot_holds(assignment_state(o))) then
    return jsonb_build_object('code', 'last_shift', 'bookingIds', jsonb_build_array(a.booking_id));
  end if;
  if slot_holds(assignment_state(a)) then
    ids := notify_many(array[assignment_profile(a)],
                       case when a.kind = 'booking' then (select b.worker_org_id from bookings b where b.id = a.booking_id) else s.org_id end,
                       'shift_removed', 'shifts', s.id, null);
  end if;
  -- His job keeps the shift as Vervallen; an employee simply goes off it.
  if a.kind = 'booking' then
    update shift_assignments set state = 'removed', updated_at = now() where id = a.id;
  else
    delete from shift_assignments where id = a.id;
  end if;
  return jsonb_build_object('code', 'ok', 'notificationIds', to_jsonb(ids));
end $$;

-- A person with more roles on the project: which role it is on this shift (J2 4). The price stays the job's.
create or replace function set_assignment_role(p_actor uuid, p_assignment uuid, p_role uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  a shift_assignments;
  s shifts;
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into a from shift_assignments where id = p_assignment for update;
  if not found then return jsonb_build_object('code', 'not_allowed'); end if;
  select * into s from shifts where id = a.shift_id;
  if not can_plan_as(p_actor, s.project_id) or a.kind = 'crew' then return jsonb_build_object('code', 'not_allowed'); end if;
  if not planning_open(s.project_id) then return jsonb_build_object('code', 'closed'); end if;
  if not exists (select 1 from project_roles r where r.id = p_role and r.project_id = s.project_id and r.archived_at is null)
     or (a.kind = 'booking' and not exists (select 1 from booking_roles br where br.booking_id = a.booking_id and br.project_role_id = p_role)) then
    return jsonb_build_object('code', 'invalid');
  end if;
  update shift_assignments set project_role_id = p_role, updated_at = now() where id = a.id;
  return jsonb_build_object('code', 'ok');
end $$;

-- ------------------------------------------------------------------ 6. proposals on days and times (PL-4, D2)
-- p_lines: [{"shiftId": ..., "kind": "times", "starts": "...", "ends": "..."}, {"shiftId": ..., "kind": "cannot"},
-- {"shiftId": ..., "kind": "extra"}]. An extra shift is one of the project with a role of the job. The worker
-- proposes on his own shifts; the company only times on his shifts.
create or replace function propose_shift_times(p_actor uuid, p_booking uuid, p_lines jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  b bookings;
  v_side text;
  prop uuid;
  x jsonb;
  a shift_assignments;
  ids uuid[] := '{}';
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into b from bookings where id = p_booking for update;
  if not found or b.state not in ('sent', 'accepted') then return jsonb_build_object('code', 'not_allowed'); end if;
  if b.worker_profile_id = p_actor then v_side := 'worker';
  elsif can_manage_bookings_as(p_actor, b.hiring_org_id, b.project_id) then v_side := 'hiring_org';
  else return jsonb_build_object('code', 'not_allowed'); end if;
  if not planning_open(b.project_id) then return jsonb_build_object('code', 'closed'); end if;
  if p_lines is null or jsonb_typeof(p_lines) <> 'array' or jsonb_array_length(p_lines) not between 1 and 200 then
    return jsonb_build_object('code', 'invalid');
  end if;
  if exists (select 1 from shift_proposals where booking_id = b.id and shift_proposals.side = v_side and state = 'open') then
    return jsonb_build_object('code', 'open_proposal');
  end if;
  insert into shift_proposals (booking_id, side, proposed_by) values (b.id, v_side, p_actor) returning id into prop;
  for x in select * from jsonb_array_elements(p_lines) loop
    select * into a from shift_assignments where booking_id = b.id and shift_id = (x ->> 'shiftId')::uuid;
    begin
      if x ->> 'kind' = 'extra' then
        if v_side <> 'worker' or a.id is not null
           or not exists (select 1 from shifts s join shift_needs sn on sn.shift_id = s.id
                            join booking_roles br on br.project_role_id = sn.project_role_id and br.booking_id = b.id
                           where s.id = (x ->> 'shiftId')::uuid and s.project_id = b.project_id) then
          raise exception 'invalid';
        end if;
        insert into shift_proposal_lines (proposal_id, shift_id, kind) values (prop, (x ->> 'shiftId')::uuid, 'extra');
      elsif x ->> 'kind' in ('times', 'cannot') then
        if a.id is null or a.state in ('declined', 'signed_off') or (x ->> 'kind' = 'cannot' and v_side <> 'worker') then
          raise exception 'invalid';
        end if;
        insert into shift_proposal_lines (proposal_id, shift_id, assignment_id, kind, starts_at, ends_at)
        values (prop, a.shift_id, a.id, x ->> 'kind',
                case when x ->> 'kind' = 'times' then (x ->> 'starts')::timestamptz end,
                case when x ->> 'kind' = 'times' then (x ->> 'ends')::timestamptz end);
      else
        raise exception 'invalid';
      end if;
    exception when others then
      delete from shift_proposals where id = prop;
      return jsonb_build_object('code', 'invalid');
    end;
    a := null;
  end loop;
  if v_side = 'worker' then
    ids := notify_many(array(select planning_recipients(b.project_id)), b.hiring_org_id, 'shift_proposal', 'bookings', b.id, prop);
  else
    update shift_assignments sa set state = 'awaiting_times',
           starts_at = coalesce(sa.starts_at, (select s.starts_at from shifts s where s.id = sa.shift_id)),
           ends_at = coalesce(sa.ends_at, (select s.ends_at from shifts s where s.id = sa.shift_id)), updated_at = now()
     where sa.id in (select assignment_id from shift_proposal_lines where proposal_id = prop) and sa.state = 'accepted';
    ids := notify_many(array[b.worker_profile_id], b.worker_org_id, 'shift_proposal_to_worker', 'bookings', b.id, prop);
  end if;
  return jsonb_build_object('code', 'ok', 'proposalId', prop, 'notificationIds', to_jsonb(ids));
end $$;

-- The other side answers. Akkoord: the shifts of his job become what was proposed. Afwijzen: the worker's proposal
-- leaves everything as it was; the worker saying no to new times of the company frees those slots (J1 5).
create or replace function respond_to_shift_proposal(p_actor uuid, p_proposal uuid, p_accept boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  sp shift_proposals;
  b bookings;
  l shift_proposal_lines;
  ids uuid[] := '{}';
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into sp from shift_proposals where id = p_proposal for update;
  if not found or sp.state <> 'open' or p_accept is null then return jsonb_build_object('code', 'not_allowed'); end if;
  select * into b from bookings where id = sp.booking_id for update;
  if (sp.side = 'worker' and not can_manage_bookings_as(p_actor, b.hiring_org_id, b.project_id))
     or (sp.side = 'hiring_org' and b.worker_profile_id is distinct from p_actor) then
    return jsonb_build_object('code', 'not_allowed');
  end if;
  update shift_proposals set state = case when p_accept then 'accepted' else 'declined' end,
         answered_by = p_actor, answered_at = now() where id = sp.id;
  for l in select * from shift_proposal_lines where proposal_id = sp.id loop
    if p_accept and l.kind = 'times' then
      update shift_assignments sa
         set state = case when sa.state = 'pending' then 'pending' else 'accepted' end,
             starts_at = case when l.starts_at = s.starts_at and l.ends_at = s.ends_at then null else l.starts_at end,
             ends_at = case when l.starts_at = s.starts_at and l.ends_at = s.ends_at then null else l.ends_at end,
             updated_at = now()
        from shifts s where s.id = sa.shift_id and sa.id = l.assignment_id;
    elsif p_accept and l.kind = 'cannot' then
      update shift_assignments set state = 'declined', updated_at = now() where id = l.assignment_id;
    elsif p_accept and l.kind = 'extra' then
      insert into shift_assignments (shift_id, project_role_id, kind, booking_id, state, created_by)
      select l.shift_id, (select sn.project_role_id from shift_needs sn join booking_roles br
                            on br.project_role_id = sn.project_role_id and br.booking_id = b.id
                           where sn.shift_id = l.shift_id order by sn.project_role_id limit 1),
             'booking', b.id, case when b.state = 'accepted' then 'accepted' else 'pending' end, p_actor
      on conflict (shift_id, booking_id) where booking_id is not null do nothing;
    elsif not p_accept and sp.side = 'hiring_org' then
      update shift_assignments set state = 'declined', updated_at = now()
       where id = l.assignment_id and state = 'awaiting_times';
    end if;
  end loop;
  if sp.side = 'worker' then
    ids := notify_many(array[b.worker_profile_id], b.worker_org_id,
                       case when p_accept then 'shift_proposal_accepted' else 'shift_proposal_declined' end, 'bookings', b.id, sp.id);
  else
    ids := notify_many(array(select planning_recipients(b.project_id)), b.hiring_org_id,
                       case when p_accept then 'shift_proposal_accepted' else 'shift_times_declined' end, 'bookings', b.id, sp.id);
  end if;
  return jsonb_build_object('code', 'ok', 'notificationIds', to_jsonb(ids));
end $$;

-- ------------------------------------------------------------------ 7. signing off and confirming
-- Sign off for own shifts that have not begun, without a reason (ARCHITECTUUR 3.90). The slot opens; the planner
-- picks a replacement, at a supplier the supplier does (J12).
create or replace function sign_off(p_actor uuid, p_assignments uuid[])
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  a shift_assignments;
  s shifts;
  ids uuid[] := '{}';
  proj uuid;
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  if p_assignments is null or cardinality(p_assignments) = 0 then return jsonb_build_object('code', 'invalid'); end if;
  if exists (select 1 from unnest(p_assignments) x
              where not exists (select 1 from shift_assignments sa join shifts sh on sh.id = sa.shift_id
                                 where sa.id = x and assignment_profile(sa) = p_actor
                                   and slot_holds(assignment_state(sa)) and assignment_state(sa) not in ('invited', 'requested')
                                   and sh.starts_at > now())) then
    return jsonb_build_object('code', 'not_allowed');
  end if;
  for a in select * from shift_assignments where id = any(p_assignments) for update loop
    update shift_assignments set state = 'signed_off', signed_off_at = now(), updated_at = now() where id = a.id;
    if a.kind = 'crew' then
      ids := ids || crew_assignment_signed_off(a.id, p_actor);
    else
      select * into s from shifts where id = a.shift_id;
      if proj is distinct from s.project_id then
        ids := ids || notify_many(array(select planning_recipients(s.project_id)), s.org_id, 'shift_signed_off',
                                  'projects', s.project_id, a.id);
        proj := s.project_id;
      end if;
    end if;
  end loop;
  return jsonb_build_object('code', 'ok', 'notificationIds', to_jsonb(ids));
end $$;

-- Confirm the planning (J2 4): everyone who stands on a shift hears that his shifts are fixed. Again after a change.
create or replace function confirm_planning(p_actor uuid, p_project uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  p projects;
  ids uuid[] := '{}';
  r record;
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into p from projects where id = p_project for update;
  if not found or not can_plan_as(p_actor, p_project) then return jsonb_build_object('code', 'not_allowed'); end if;
  if not planning_open(p_project) then return jsonb_build_object('code', 'closed'); end if;
  update projects set planning_confirmed_at = now(), planning_confirmed_by = p_actor where id = p.id;
  update shift_assignments sa set confirmed_at = now()
    from shifts s where s.id = sa.shift_id and s.project_id = p.id
     and slot_holds(assignment_state(sa)) and assignment_state(sa) not in ('invited', 'requested');
  for r in select distinct assignment_profile(sa) as who,
                  case when sa.kind = 'booking' then (select b.worker_org_id from bookings b where b.id = sa.booking_id) else p.org_id end as org
             from shift_assignments sa join shifts s on s.id = sa.shift_id
            where s.project_id = p.id and sa.confirmed_at is not null and sa.kind <> 'crew'
              and slot_holds(assignment_state(sa)) loop
    ids := ids || notify_many(array[r.who], r.org, 'planning_confirmed', 'projects', p.id, null);
  end loop;
  return jsonb_build_object('code', 'ok', 'notificationIds', to_jsonb(ids));
end $$;

-- Access taken away (H3): the coming shifts of that person open, and the planners hear it (staff.slotsOpened).
create or replace function member_slots_open()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  r record;
begin
  if new.is_active and new.role <> 'crew' then return new; end if;
  for r in select distinct s.project_id, s.org_id from shift_assignments a join shifts s on s.id = a.shift_id
            where a.org_member_id = new.id and a.state = 'planned' and s.starts_at > now() loop
    perform notify_many(array(select planning_recipients(r.project_id)), r.org_id, 'staff_slots_opened',
                        'org_members', new.id, r.project_id);
  end loop;
  delete from shift_assignments a using shifts s
   where s.id = a.shift_id and a.org_member_id = new.id and s.starts_at > now();
  return new;
end $$;
create trigger member_slots_open after update of is_active, role on org_members
  for each row when (old.is_active and (not new.is_active or new.role = 'crew')) execute function member_slots_open();

-- ------------------------------------------------------------------ 8. reading
-- Dagen and Team (J1, J2): the shifts with what they need, who stands on each slot with the word of the slot, a
-- missing certificate and a clash, and how many slots an inquiry asks. Never a price or a dossier.
create or replace function project_planning(p_project uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  p projects;
  shifts_out jsonb;
begin
  select * into p from projects where id = p_project;
  if not found or not can_manage_project(p_project) then return null; end if;
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', s.id, 'day', s.day, 'name', s.name, 'startsAt', s.starts_at, 'endsAt', s.ends_at,
           'updatedAt', s.updated_at,
           'needs', (select coalesce(jsonb_agg(jsonb_build_object(
                        'roleId', sn.project_role_id, 'count', sn.headcount,
                        'inquired', (select coalesce(sum(ii.slot_count), 0) from inquiry_items ii join inquiries i on i.id = ii.inquiry_id
                                      where ii.shift_id = s.id and ii.project_role_id = sn.project_role_id and i.state = 'sent'
                                        and not exists (select 1 from inquiry_responses ir where ir.inquiry_item_id = ii.id
                                                          and ir.outcome = 'assigned'))
                      ) order by sn.project_role_id), '[]') from shift_needs sn where sn.shift_id = s.id),
           'people', (select coalesce(jsonb_agg(x.item order by x.item ->> 'name'), '[]') from (
                        select jsonb_build_object(
                          'id', a.id, 'kind', a.kind, 'roleId', a.project_role_id, 'state', assignment_state(a),
                          'bookingId', a.booking_id, 'memberId', a.org_member_id,
                          'name', case when a.kind = 'crew' then crew_assignment_name(a.crew_request_slot_id)
                                       else coalesce(person_name(assignment_profile(a)),
                                                     (select b.invite_name from bookings b where b.id = a.booking_id)) end,
                          'startsAt', a.starts_at, 'endsAt', a.ends_at, 'confirmedAt', a.confirmed_at,
                          'changedAfterConfirm', p.planning_confirmed_at is not null and a.updated_at > p.planning_confirmed_at,
                          'missing', case when a.kind = 'crew' then crew_assignment_missing(a.crew_request_slot_id)
                                          when a.kind = 'booking' then case when can_read_passport(assignment_profile(a))
                                                                            then booking_missing_required(a.booking_id) > 0 end
                                          else member_missing_required(assignment_profile(a), a.project_role_id, s.day) end,
                          'clash', case when slot_holds(assignment_state(a)) then assignment_clash(a) end) as item
                          from shift_assignments a where a.shift_id = s.id and assignment_state(a) is distinct from 'removed'
                           and assignment_state(a) is not null) x)
         ) order by s.starts_at), '[]') into shifts_out
    from shifts s where s.project_id = p.id and s.removed_at is null;
  return jsonb_build_object('projectId', p.id, 'startsOn', p.starts_on, 'endsOn', p.ends_on,
                            'confirmedAt', p.planning_confirmed_at, 'open', planning_open(p.id),
                            'changedSinceConfirm', p.planning_confirmed_at is not null
                               and (exists (select 1 from shifts s where s.project_id = p.id and s.updated_at > p.planning_confirmed_at)
                                    or exists (select 1 from shift_assignments a join shifts s on s.id = a.shift_id
                                                where s.project_id = p.id and a.updated_at > p.planning_confirmed_at)),
                            'shifts', shifts_out);
end $$;

-- The own shifts of the reader, for the agenda and F4: an employee, a zzp'er, and (0069) a crewlid.
create or replace function my_shifts(p_from date, p_to date)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', a.id, 'kind', a.kind, 'shiftId', s.id, 'shiftName', s.name, 'day', s.day,
           'startsAt', assignment_starts(a), 'endsAt', assignment_ends(a),
           'proposedStartsAt', case when a.state = 'awaiting_times' then s.starts_at end,
           'proposedEndsAt', case when a.state = 'awaiting_times' then s.ends_at end,
           'state', assignment_state(a), 'confirmed', a.confirmed_at is not null,
           'projectId', s.project_id, 'projectName', p.name, 'orgName', org_display_name(p.org_id),
           'bookingId', a.booking_id, 'roleName', r.name) order by s.starts_at), '[]')
    from shift_assignments a
    join shifts s on s.id = a.shift_id
    join projects p on p.id = s.project_id
    join project_roles r on r.id = a.project_role_id
   where auth.uid() is not null and assignment_profile(a) = auth.uid()
     and assignment_state(a) is not null and assignment_state(a) <> 'requested'
     and s.day between p_from and p_to and p_to - p_from <= 366
$$;

-- Can this person on this shift (F5 10, J2, E6): can, busy or unknown. The rights of network_availability: the
-- planner of the shift, about someone in his network or his company. Only the answer, never the times of a calendar.
create or replace function shift_availability(p_shift uuid, p_profiles uuid[])
returns table (profile_id uuid, answer text)
language plpgsql stable security definer set search_path = public as $$
declare
  s shifts;
  who uuid;
  day_free boolean;
begin
  select * into s from shifts where id = p_shift and removed_at is null;
  if not found or not can_manage_project(s.project_id) or cardinality(p_profiles) > 500 then return; end if;
  foreach who in array p_profiles loop
    if not (in_network(who) or exists (select 1 from org_members m where m.org_id = s.org_id and m.profile_id = who
                                          and m.is_active and m.role <> 'crew')) then
      profile_id := who; answer := 'unknown'; return next; continue;
    end if;
    if calendar_busy(who, s.starts_at, s.ends_at)
       or exists (select 1 from shift_assignments o join shifts os on os.id = o.shift_id
                   where o.shift_id <> s.id and assignment_profile(o) = who and slot_holds(assignment_state(o))
                     and assignment_starts(o) < s.ends_at and assignment_ends(o) > s.starts_at) then
      profile_id := who; answer := 'busy'; return next; continue;
    end if;
    select na.is_available into day_free from network_availability(who, s.day, s.day) na;
    profile_id := who;
    answer := case when day_free is false then 'busy' when day_free then 'can' else 'unknown' end;
    return next;
    day_free := null;
  end loop;
end $$;

-- ------------------------------------------------------------------ 9. security per row
alter table shifts enable row level security;
alter table shift_needs enable row level security;
alter table shift_assignments enable row level security;
alter table shift_proposals enable row level security;
alter table shift_proposal_lines enable row level security;
alter table member_work_roles enable row level security;
alter table member_rates enable row level security;

revoke insert, update, delete on shifts, shift_needs, shift_assignments, shift_proposals, shift_proposal_lines from authenticated;
revoke all on shifts, shift_needs, shift_assignments, shift_proposals, shift_proposal_lines, member_work_roles, member_rates from anon;

-- Who plans the project reads its shifts; who stands on one reads that shift.
-- Helpers, so the policies of shifts and shift_assignments do not read each other.
create or replace function can_plan_shift(p_shift uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from shifts s where s.id = p_shift and can_manage_project(s.project_id))
$$;
-- Whose own slot this is. A slot of a job that is still a concept is not his yet: he learns of it when it is sent.
create or replace function is_my_assignment(a shift_assignments)
returns boolean language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and assignment_profile(a) = auth.uid()
     and (a.kind <> 'booking' or exists (select 1 from bookings b where b.id = a.booking_id and b.state <> 'draft'))
$$;
create or replace function is_my_assignment_id(p_assignment uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from shift_assignments a where a.id = p_assignment and is_my_assignment(a))
$$;
create or replace function stands_on_shift(p_shift uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from shift_assignments a where a.shift_id = p_shift and is_my_assignment(a))
$$;

create policy shifts_select on shifts for select using (can_manage_project(project_id) or stands_on_shift(id));
create policy shift_needs_select on shift_needs for select using (can_plan_shift(shift_id));
create policy shift_assignments_select on shift_assignments for select using (
  can_plan_shift(shift_id) or is_my_assignment_id(id));
create policy shift_proposals_select on shift_proposals for select using (
  manages_booking(booking_id)
  or exists (select 1 from bookings b where b.id = booking_id and b.worker_profile_id = auth.uid()));
create policy shift_proposal_lines_select on shift_proposal_lines for select using (
  exists (select 1 from shift_proposals sp where sp.id = proposal_id
           and (manages_booking(sp.booking_id)
                or exists (select 1 from bookings b where b.id = sp.booking_id and b.worker_profile_id = auth.uid()))));

-- Roles of own staff: owner and planner, and the member himself reads his own.
create policy member_work_roles_select on member_work_roles for select using (
  has_org_role(org_id, array['owner', 'planner']::org_role[])
  or exists (select 1 from org_members m where m.id = org_member_id and m.profile_id = auth.uid()));
create policy member_work_roles_write on member_work_roles for all
  using (has_org_role(org_id, array['owner', 'planner']::org_role[]))
  with check (has_org_role(org_id, array['owner', 'planner']::org_role[])
              and exists (select 1 from org_members m where m.id = org_member_id and m.org_id = member_work_roles.org_id
                            and m.is_active and m.role <> 'crew')
              and exists (select 1 from work_roles w where w.id = work_role_id and w.org_id = member_work_roles.org_id));
-- The internal hourly rate: the owner only (E00 1).
create policy member_rates_owner on member_rates for all
  using (has_org_role(org_id, array['owner']::org_role[]))
  with check (has_org_role(org_id, array['owner']::org_role[])
              and exists (select 1 from org_members m where m.id = org_member_id and m.org_id = member_rates.org_id));
grant select, insert, update, delete on member_work_roles, member_rates to authenticated;

-- ------------------------------------------------------------------ 10. who may call what
do $$
declare
  f text;
begin
  foreach f in array array[
    'planning_open(uuid)', 'can_plan_as(uuid, uuid)', 'planning_recipients(uuid)',
    'notify_many(uuid[], uuid, text, text, uuid, uuid)', 'assignment_profile(shift_assignments)',
    'assignment_starts(shift_assignments)', 'assignment_ends(shift_assignments)', 'assignment_state(shift_assignments)',
    'calendar_busy(uuid, timestamptz, timestamptz)', 'crew_assignment_name(uuid)', 'crew_assignment_missing(uuid)',
    'crew_assignment_changed(uuid, uuid)', 'crew_assignment_removed(uuid, uuid)', 'crew_assignment_signed_off(uuid, uuid)',
    'assignment_clash(shift_assignments)', 'member_missing_required(uuid, uuid, date)', 'planning_slots_project(uuid, jsonb)',
    'save_shift(uuid, uuid, uuid, date, text, time, time, jsonb)', 'copy_shifts(uuid, uuid[], date[])',
    'remove_shift(uuid, uuid)', 'plan_member(uuid, uuid, jsonb)', 'set_booking_shifts(uuid, uuid, jsonb)',
    'answer_booking_shifts(uuid, uuid, uuid[], uuid[])', 'clear_assignment(uuid, uuid)',
    'set_assignment_role(uuid, uuid, uuid)', 'propose_shift_times(uuid, uuid, jsonb)',
    'respond_to_shift_proposal(uuid, uuid, boolean)', 'sign_off(uuid, uuid[])', 'confirm_planning(uuid, uuid)',
    'shifts_follow_period()', 'member_slots_open()', 'can_plan_shift(uuid)', 'stands_on_shift(uuid)',
    'project_planning(uuid)', 'my_shifts(date, date)', 'shift_availability(uuid, uuid[])'] loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
  end loop;
  -- The writes are for the edge functions, which pass the actor.
  foreach f in array array[
    'save_shift(uuid, uuid, uuid, date, text, time, time, jsonb)', 'copy_shifts(uuid, uuid[], date[])',
    'remove_shift(uuid, uuid)', 'plan_member(uuid, uuid, jsonb)', 'set_booking_shifts(uuid, uuid, jsonb)',
    'answer_booking_shifts(uuid, uuid, uuid[], uuid[])', 'clear_assignment(uuid, uuid)',
    'set_assignment_role(uuid, uuid, uuid)', 'propose_shift_times(uuid, uuid, jsonb)',
    'respond_to_shift_proposal(uuid, uuid, boolean)', 'sign_off(uuid, uuid[])', 'confirm_planning(uuid, uuid)'] loop
    execute format('grant execute on function %s to service_role', f);
  end loop;
  -- The policies call these as the reader; the reads are for the browser.
  foreach f in array array[
    'is_my_assignment_id(uuid)', 'can_plan_shift(uuid)', 'stands_on_shift(uuid)',
    'project_planning(uuid)', 'my_shifts(date, date)',
    'shift_availability(uuid, uuid[])'] loop
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;
