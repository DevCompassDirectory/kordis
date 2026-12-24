-- 0071 Planning: crew from a crew supplier (step P.4, J10 to J15, J2 Crew aanvragen, D1, H3, H4, E00,
-- ARCHITECTUUR 3.89 and 3.90).
--
-- A company works with a crew supplier through a relation of its own (supplier_connections): the working side of
-- connections is always a zzp'er. Per relation an agreement: per role of the company a price, for a period, with
-- the four surcharges, proposed by the company first and then countered by either side until one confirms. A
-- confirmed agreement never changes; a change is a new agreement with a day it starts.
--
-- From Team the company asks a number of people per shift and role (crew_requests with one crew_request_slots row
-- per slot). Every slot has a shift_assignments row of kind crew at the company. The supplier puts someone of his
-- crew on it: a person in his service stands on it at once; a zzp'er gets a job of his own with a dossier, under
-- the request (bookings.crew_request_id), and answers per shift. The company sees per slot only the name and
-- whether a required certificate is missing: never whether it is an employee or a zzp'er, never a price between
-- supplier and zzp'er, never a dossier or a passport (J12 7, ARCHITECTUUR 3.89).
--
-- Every write is a function with an actor, for the edge functions of P.6 that send the mails; it writes the
-- notifications and returns their ids. The browser reads through the functions at the end. A price reaches only
-- owner and planner, on both sides; a notification never names one.

-- ------------------------------------------------------------------ 1. enum, tokens
alter type crew_request_state add value if not exists 'cancelled';

-- A supplier who does not work with Kordis yet gets a mail with a link (after the pilot, J10 4).
alter table access_tokens drop constraint if exists access_tokens_purpose_check;
alter table access_tokens add constraint access_tokens_purpose_check
  check (purpose in ('org_invite', 'booking_invite', 'signature', 'ical_feed',
                     'intro_invite', 'inquiry', 'pilot_invite',
                     'newsletter_confirm', 'newsletter_unsubscribe', 'supplier_invite'));

-- ------------------------------------------------------------------ 2. the relation and the agreement (J10)
create table supplier_connections (
  id              uuid primary key default gen_random_uuid(),
  hiring_org_id   uuid not null references organizations(id) on delete cascade,
  supplier_org_id uuid references organizations(id) on delete cascade,
  invite_email    text,
  invite_name     text check (length(invite_name) <= 120),
  state           connection_state not null default 'invited',
  created_by      uuid references profiles(id) on delete set null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  accepted_at     timestamptz,
  accepted_by     uuid references profiles(id) on delete set null,
  ended_at        timestamptz,
  ended_by        uuid references profiles(id) on delete set null,
  ended_by_side   text check (ended_by_side in ('hiring_org', 'supplier')),
  check (supplier_org_id is not null or invite_email is not null),
  check (supplier_org_id is null or supplier_org_id <> hiring_org_id),
  check (state <> 'active' or (supplier_org_id is not null and accepted_at is not null)),
  check ((state = 'ended') = (ended_at is not null))
);
create unique index supplier_connections_one on supplier_connections (hiring_org_id, supplier_org_id)
  where supplier_org_id is not null and state <> 'ended';
create unique index supplier_connections_one_email on supplier_connections (hiring_org_id, lower(invite_email))
  where supplier_org_id is null and state = 'invited';
create index on supplier_connections (supplier_org_id);

-- The values of the agreement are the latest proposal while it is proposed, and fixed once confirmed. ended_from:
-- from this day it holds no more (ended, or replaced by a newer agreement).
create table crew_agreements (
  id                     uuid primary key default gen_random_uuid(),
  supplier_connection_id uuid not null references supplier_connections(id) on delete cascade,
  state                  text not null default 'proposed' check (state in ('proposed', 'confirmed', 'declined', 'withdrawn')),
  valid_from             date not null,
  valid_until            date not null,
  supersedes_id          uuid references crew_agreements(id) on delete set null,
  note                   text check (length(note) <= 2000),
  surcharge_evening_pct   smallint check (surcharge_evening_pct >= 100),
  surcharge_evening_cents integer  check (surcharge_evening_cents > 0),
  surcharge_evening_unit  text     check (surcharge_evening_unit in ('hour', 'day')),
  surcharge_night_pct     smallint check (surcharge_night_pct >= 100),
  surcharge_night_cents   integer  check (surcharge_night_cents > 0),
  surcharge_night_unit    text     check (surcharge_night_unit in ('hour', 'day')),
  surcharge_weekend_pct   smallint check (surcharge_weekend_pct >= 100),
  surcharge_weekend_cents integer  check (surcharge_weekend_cents > 0),
  surcharge_weekend_unit  text     check (surcharge_weekend_unit in ('hour', 'day')),
  surcharge_holiday_pct   smallint check (surcharge_holiday_pct >= 100),
  surcharge_holiday_cents integer  check (surcharge_holiday_cents > 0),
  surcharge_holiday_unit  text     check (surcharge_holiday_unit in ('hour', 'day')),
  proposed_at            timestamptz not null default now(),
  confirmed_at           timestamptz,
  confirmed_by           uuid references profiles(id) on delete set null,
  answered_at            timestamptz,
  answered_by            uuid references profiles(id) on delete set null,
  ended_from             date,
  ended_at               timestamptz,
  ended_by               uuid references profiles(id) on delete set null,
  created_by             uuid references profiles(id) on delete set null,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now(),
  check (valid_until > valid_from),
  check (num_nonnulls(surcharge_evening_pct, surcharge_evening_cents) <= 1),
  check ((surcharge_evening_cents is null) = (surcharge_evening_unit is null)),
  check (num_nonnulls(surcharge_night_pct, surcharge_night_cents) <= 1),
  check ((surcharge_night_cents is null) = (surcharge_night_unit is null)),
  check (num_nonnulls(surcharge_weekend_pct, surcharge_weekend_cents) <= 1),
  check ((surcharge_weekend_cents is null) = (surcharge_weekend_unit is null)),
  check (num_nonnulls(surcharge_holiday_pct, surcharge_holiday_cents) <= 1),
  check ((surcharge_holiday_cents is null) = (surcharge_holiday_unit is null)),
  check ((state = 'confirmed') = (confirmed_at is not null)),
  check (state not in ('declined', 'withdrawn') or answered_at is not null),
  check (ended_from is null or (state = 'confirmed' and ended_at is not null))
);
create unique index crew_agreements_one_open on crew_agreements (supplier_connection_id) where state = 'proposed';

-- Per role of the company (Onze rollen, H8) a price without VAT. A role without a row has no price.
create table crew_agreement_rates (
  agreement_id  uuid not null references crew_agreements(id) on delete cascade,
  work_role_id  uuid not null references work_roles(id) on delete cascade,
  rate_cents    integer not null check (rate_cents between 0 and 10000000),
  rate_unit     text not null check (rate_unit in ('hour', 'day')),
  hours_per_day numeric(4,2) check (hours_per_day > 0 and hours_per_day <= 24),
  primary key (agreement_id, work_role_id),
  check ((rate_unit = 'day') = (hours_per_day is not null))
);
create index on crew_agreement_rates (work_role_id);

-- Who proposed what and when. Never changed: what was proposed stays as it was (J10 3).
create table crew_agreement_proposals (
  id           uuid primary key default gen_random_uuid(),
  agreement_id uuid not null references crew_agreements(id) on delete cascade,
  side         text not null check (side in ('hiring_org', 'supplier')),
  proposed_by  uuid references profiles(id) on delete set null,
  proposal     jsonb not null,
  created_at   timestamptz not null default now()
);
create index on crew_agreement_proposals (agreement_id, created_at);

create or replace function crew_agreement_proposals_fixed()
returns trigger language plpgsql set search_path = public as $$
begin
  raise exception 'crew_agreement_proposals do not change' using errcode = 'P0001';
end $$;
create trigger crew_agreement_proposals_fixed before update on crew_agreement_proposals
  for each row execute function crew_agreement_proposals_fixed();

-- ------------------------------------------------------------------ 3. the crew of a supplier (J13)
-- Someone in his service (org_member_id) or a zzp'er of his network (connection_id). Someone with the role crew
-- is in it by himself. removed_at: out of the crew; what was, stays readable.
create table crew_members (
  id            uuid primary key default gen_random_uuid(),
  org_id        uuid not null references organizations(id) on delete cascade,
  org_member_id uuid references org_members(id) on delete cascade,
  connection_id uuid references connections(id) on delete cascade,
  added_by      uuid references profiles(id) on delete set null,
  added_at      timestamptz not null default now(),
  removed_at    timestamptz,
  removed_by    uuid references profiles(id) on delete set null,
  check (num_nonnulls(org_member_id, connection_id) = 1)
);
create unique index crew_members_one_member on crew_members (org_member_id) where org_member_id is not null;
create unique index crew_members_one_connection on crew_members (connection_id) where connection_id is not null;
create index on crew_members (org_id);

-- The roles of a zzp'er in the crew. Someone in service has his roles in member_work_roles (0068), as in J6.
create table crew_member_roles (
  crew_member_id uuid not null references crew_members(id) on delete cascade,
  work_role_id   uuid not null references work_roles(id) on delete cascade,
  primary key (crew_member_id, work_role_id)
);
create index on crew_member_roles (work_role_id);

-- Which role of the supplier goes with a role of a company. The choice stays for the next request (J12 4).
create table crew_role_links (
  supplier_org_id       uuid not null references organizations(id) on delete cascade,
  client_work_role_id   uuid not null references work_roles(id) on delete cascade,
  supplier_work_role_id uuid not null references work_roles(id) on delete cascade,
  set_by                uuid references profiles(id) on delete set null,
  updated_at            timestamptz not null default now(),
  primary key (supplier_org_id, client_work_role_id)
);

-- ------------------------------------------------------------------ 4. the request (J2, J11, J12)
create table crew_requests (
  id                     uuid primary key default gen_random_uuid(),
  supplier_connection_id uuid not null references supplier_connections(id) on delete cascade,
  hiring_org_id          uuid not null references organizations(id) on delete cascade,
  supplier_org_id        uuid not null references organizations(id) on delete cascade,
  project_id             uuid not null references projects(id) on delete cascade,
  state                  crew_request_state not null default 'new',
  message                text check (length(message) <= 4000),
  agreement_id           uuid references crew_agreements(id) on delete set null,
  surcharges             jsonb,
  sent_by                uuid references profiles(id) on delete set null,
  sent_at                timestamptz not null default now(),
  viewed_at              timestamptz,
  names_given_at         timestamptz,
  declined_at            timestamptz,
  declined_by            uuid references profiles(id) on delete set null,
  decline_message        text check (length(decline_message) <= 2000),
  cancelled_at           timestamptz,
  cancelled_by           uuid references profiles(id) on delete set null,
  updated_at             timestamptz not null default now()
);
create index on crew_requests (supplier_org_id, sent_at);
create index on crew_requests (project_id);

-- A slot: open, someone in service (member), a job of a zzp'er (worker, with his answer on this shift),
-- Niet te leveren (unavailable), or withdrawn by the company. The price is the one of the agreement when the
-- request was sent; a later agreement does not change it. last_booking_id: the zzp'er who said no, for J12.
create table crew_request_slots (
  id              uuid primary key default gen_random_uuid(),
  crew_request_id uuid not null references crew_requests(id) on delete cascade,
  shift_id        uuid not null references shifts(id) on delete cascade,
  project_role_id uuid not null references project_roles(id) on delete cascade,
  state           text not null default 'open' check (state in ('open', 'member', 'worker', 'unavailable', 'withdrawn')),
  crew_member_id  uuid references crew_members(id) on delete set null,
  org_member_id   uuid references org_members(id) on delete set null,
  booking_id      uuid references bookings(id) on delete set null,
  worker_state    text check (worker_state in ('pending', 'awaiting_times', 'accepted')),
  rate_cents      integer check (rate_cents >= 0),
  rate_unit       text check (rate_unit in ('hour', 'day')),
  hours_per_day   numeric(4,2),
  message         text check (length(message) <= 2000),
  withdrawn_at    timestamptz,
  withdrawn_by    uuid references profiles(id) on delete set null,
  last_booking_id uuid references bookings(id) on delete set null,
  updated_at      timestamptz not null default now(),
  check (org_member_id is null or state = 'member'),
  check (booking_id is null or state in ('worker', 'withdrawn')),
  check ((state = 'worker') = (worker_state is not null)),
  check (state <> 'worker' or booking_id is not null),
  check ((state = 'withdrawn') = (withdrawn_at is not null)),
  check ((rate_cents is null) = (rate_unit is null)),
  check (rate_unit is distinct from 'day' or hours_per_day is not null)
);
create index on crew_request_slots (crew_request_id);
create index on crew_request_slots (shift_id);
create index on crew_request_slots (booking_id) where booking_id is not null;
create index on crew_request_slots (org_member_id) where org_member_id is not null;
create index on crew_request_slots (crew_member_id) where crew_member_id is not null;

alter table shift_assignments
  add constraint shift_assignments_crew_slot foreign key (crew_request_slot_id)
  references crew_request_slots(id) on delete cascade;

-- The job of a zzp'er the supplier puts on a request hangs under the request, where in the core it hangs under
-- an own job (parent_booking_id). A link of a chain, with the answer on leiding en toezicht.
alter table bookings
  add column crew_request_id uuid references crew_requests(id) on delete restrict,
  add constraint bookings_crew_request check (crew_request_id is null or (chain_kind = 'subcontract' and parent_booking_id is null));
alter table bookings drop constraint bookings_supervision_chain;
alter table bookings add constraint bookings_supervision_chain
  check (supervision is null or parent_booking_id is not null or crew_request_id is not null);
create index on bookings (crew_request_id) where crew_request_id is not null;

-- ------------------------------------------------------------------ 5. helpers
-- Crew leveren aan (H4) and the subscription running: only then a supplier takes new requests and assigns.
create or replace function crew_supply_open(p_org uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from organizations o where o.id = p_org and o.can_supply_crew and can_hire(o.id))
$$;

create or replace function is_org_manager_as(p_actor uuid, p_org uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select p_actor is not null and exists (select 1 from org_members m where m.org_id = p_org and m.profile_id = p_actor
                                            and m.is_active and m.role in ('owner', 'planner'))
$$;

-- Owner and planners of a business: who hears from that side.
create or replace function org_managers(p_org uuid)
returns uuid[] language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(m.profile_id), '{}') from org_members m
   where m.org_id = p_org and m.is_active and m.role in ('owner', 'planner')
$$;

create or replace function supplier_side_of(p_actor uuid, sc supplier_connections)
returns text language sql stable security definer set search_path = public as $$
  select case when is_org_manager_as(p_actor, sc.hiring_org_id) then 'hiring_org'
              when sc.supplier_org_id is not null and is_org_manager_as(p_actor, sc.supplier_org_id) then 'supplier' end
$$;

-- For the policies: owner or planner on either side of the relation.
create or replace function manages_supplier_connection(p_connection uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from supplier_connections sc where sc.id = p_connection
                   and (has_org_role(sc.hiring_org_id, array['owner', 'planner']::org_role[])
                        or (sc.supplier_org_id is not null and has_org_role(sc.supplier_org_id, array['owner', 'planner']::org_role[]))))
$$;
create or replace function manages_crew_agreement(p_agreement uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from crew_agreements a where a.id = p_agreement and manages_supplier_connection(a.supplier_connection_id))
$$;
create or replace function supplies_crew_request(p_request uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from crew_requests r where r.id = p_request
                   and has_org_role(r.supplier_org_id, array['owner', 'planner']::org_role[]))
$$;
create or replace function manages_crew_member(p_member uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from crew_members c where c.id = p_member and has_org_role(c.org_id, array['owner', 'planner']::org_role[]))
$$;

-- The confirmed agreement that holds on a day, the newest first.
create or replace function crew_agreement_on(p_connection uuid, p_day date)
returns crew_agreements language sql stable security definer set search_path = public as $$
  select a.* from crew_agreements a
   where a.supplier_connection_id = p_connection and a.state = 'confirmed'
     and p_day between a.valid_from and a.valid_until and (a.ended_from is null or p_day < a.ended_from)
   order by a.valid_from desc limit 1
$$;

-- The last day an agreement holds.
create or replace function crew_agreement_last_day(a crew_agreements)
returns date language sql immutable set search_path = public as $$
  select case when a.ended_from is null then a.valid_until else least(a.valid_until, a.ended_from - 1) end
$$;

create or replace function crew_agreement_surcharges(a crew_agreements)
returns jsonb language sql immutable set search_path = public as $$
  select case when a.id is null then null else jsonb_strip_nulls(jsonb_build_object(
    'surcharge_evening_pct', a.surcharge_evening_pct, 'surcharge_evening_cents', a.surcharge_evening_cents,
    'surcharge_evening_unit', a.surcharge_evening_unit,
    'surcharge_night_pct', a.surcharge_night_pct, 'surcharge_night_cents', a.surcharge_night_cents,
    'surcharge_night_unit', a.surcharge_night_unit,
    'surcharge_weekend_pct', a.surcharge_weekend_pct, 'surcharge_weekend_cents', a.surcharge_weekend_cents,
    'surcharge_weekend_unit', a.surcharge_weekend_unit,
    'surcharge_holiday_pct', a.surcharge_holiday_pct, 'surcharge_holiday_cents', a.surcharge_holiday_cents,
    'surcharge_holiday_unit', a.surcharge_holiday_unit)) end
$$;

-- The side of the newest proposal: the other side is the one to answer.
create or replace function crew_agreement_turn(p_agreement uuid)
returns text language sql stable security definer set search_path = public as $$
  select side from crew_agreement_proposals where agreement_id = p_agreement order by created_at desc, id desc limit 1
$$;

-- The person of a crew member.
create or replace function crew_member_profile(p_member uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select coalesce((select m.profile_id from org_members m where m.id = c.org_member_id),
                  (select x.worker_profile_id from connections x where x.id = c.connection_id))
    from crew_members c where c.id = p_member
$$;

-- The person a slot shows: someone in service, or a zzp'er who accepted this shift on his accepted job.
create or replace function crew_slot_profile(p_slot uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select case
    when s.state = 'member' then (select m.profile_id from org_members m where m.id = s.org_member_id)
    when s.state = 'worker' and s.worker_state in ('accepted', 'awaiting_times') then
      (select b.worker_profile_id from bookings b where b.id = s.booking_id and b.state = 'accepted')
  end from crew_request_slots s where s.id = p_slot
$$;

-- The state of the company's assignment follows the slot: Crew van een leverancier when someone shows, else
-- Aangevraagd. A replacement ends Afgemeld and Wijziging bij de leverancier.
create or replace function crew_sync(p_slot uuid)
returns void language sql security definer set search_path = public as $$
  update shift_assignments a
     set state = case when crew_slot_profile(p_slot) is not null then 'crew' else 'requested' end,
         signed_off_at = null, updated_at = now()
   where a.crew_request_slot_id = p_slot
     and (a.state is distinct from case when crew_slot_profile(p_slot) is not null then 'crew' else 'requested' end
          or a.signed_off_at is not null)
$$;

-- New, viewed or answered: answered when every slot has someone or is Niet te leveren, and no zzp'er still has to
-- say yes (J11 5). Expired is worked out when it is read.
create or replace function crew_request_settle(p_request uuid)
returns void language sql security definer set search_path = public as $$
  update crew_requests r
     set state = case when not exists (select 1 from crew_request_slots s where s.crew_request_id = r.id
                                          and (s.state = 'open' or (s.state = 'worker' and s.worker_state <> 'accepted')))
                         and exists (select 1 from crew_request_slots s where s.crew_request_id = r.id and s.state <> 'withdrawn')
                      then 'assigned'::crew_request_state
                      when r.state = 'assigned' then 'viewed'::crew_request_state else r.state end,
         updated_at = now()
   where r.id = p_request and r.state in ('new', 'viewed', 'assigned')
$$;

-- The company hears that names came: the first time names, after that a new name.
create or replace function crew_names_given(p_request uuid)
returns uuid[] language plpgsql security definer set search_path = public as $$
declare
  r crew_requests;
begin
  select * into r from crew_requests where id = p_request for update;
  update crew_requests set names_given_at = coalesce(names_given_at, now()) where id = r.id;
  return notify_many(array(select planning_recipients(r.project_id)), r.hiring_org_id,
                     case when r.names_given_at is null then 'crew_request_names' else 'crew_request_new_name' end,
                     'crew_requests', r.id, null);
end $$;

-- One notification per subject and detail within the same write (a shift with more slots of one request).
create or replace function notify_once(p_profiles uuid[], p_org uuid, p_kind text, p_table text, p_subject uuid, p_detail uuid)
returns uuid[] language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from notifications n where n.kind = p_kind and n.subject_id = p_subject
               and n.detail_id is not distinct from p_detail and n.created_at = now()) then
    return '{}';
  end if;
  return notify_many(p_profiles, p_org, p_kind, p_table, p_subject, p_detail);
end $$;

-- A slot the company no longer asks for: someone in service goes off it with a notification; a zzp'er keeps the
-- shift on his job until the supplier takes it off (J12 4).
create or replace function crew_slot_withdraw(p_slot uuid, p_actor uuid)
returns uuid[] language plpgsql security definer set search_path = public as $$
declare
  s crew_request_slots;
  r crew_requests;
  ids uuid[] := '{}';
begin
  select * into s from crew_request_slots where id = p_slot for update;
  if s.state = 'withdrawn' then return ids; end if;
  select * into r from crew_requests where id = s.crew_request_id;
  if s.state = 'member' then
    ids := notify_many(array[(select m.profile_id from org_members m where m.id = s.org_member_id)], r.supplier_org_id,
                       'shift_removed', 'shifts', s.shift_id, null);
  end if;
  update crew_request_slots
     set state = 'withdrawn', withdrawn_at = now(), withdrawn_by = p_actor, org_member_id = null,
         worker_state = null, booking_id = case when s.state = 'worker' then s.booking_id end, updated_at = now()
   where id = s.id;
  return ids;
end $$;

create or replace function crew_request_close_if_empty(p_request uuid, p_actor uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  update crew_requests set state = 'cancelled', cancelled_at = now(), cancelled_by = p_actor, updated_at = now()
   where id = p_request and state in ('new', 'viewed', 'assigned')
     and not exists (select 1 from crew_request_slots s where s.crew_request_id = p_request and s.state <> 'withdrawn');
end $$;

-- A required certificate of the company's role that a person lacks on the day (type other is checked by hand).
create or replace function crew_missing_required(p_profile uuid, p_role uuid, p_day date)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from project_role_certificates prc
                  where prc.project_role_id = p_role and prc.type_key <> 'other'
                    and not exists (select 1 from profile_certificates pc
                                     where pc.profile_id = p_profile and pc.type_key = prc.type_key and pc.archived_at is null
                                       and (pc.valid_until is null or pc.valid_until >= p_day)))
$$;

-- The role of the supplier on the company's project for a role of the company in a request: the linked role of
-- the supplier, or his role with the same name. Made on the project when it is not there yet, with the required
-- certificates of the company's role (J12 4, E6 10). Null when there is no role to link.
create or replace function crew_supplier_role(p_request uuid, p_company_role uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  r crew_requests;
  cr project_roles;
  w work_roles;
  low date;
  high date;
  v_id uuid;
begin
  select * into r from crew_requests where id = p_request;
  select * into cr from project_roles where id = p_company_role and project_id = r.project_id and hiring_org_id = r.hiring_org_id;
  if cr.id is null or not exists (select 1 from crew_request_slots s where s.crew_request_id = r.id and s.project_role_id = cr.id) then
    return null;
  end if;
  select x.* into w from crew_role_links l join work_roles x on x.id = l.supplier_work_role_id and x.archived_at is null
   where l.supplier_org_id = r.supplier_org_id and l.client_work_role_id = cr.work_role_id;
  if w.id is null then
    select x.* into w from work_roles x where x.org_id = r.supplier_org_id and x.is_listed and x.archived_at is null
                                          and lower(x.name) = lower(cr.name) limit 1;
  end if;
  if w.id is null then return null; end if;
  select min(sh.day), max(sh.day) into low, high
    from crew_request_slots s join shifts sh on sh.id = s.shift_id where s.crew_request_id = r.id;
  select id into v_id from project_roles
   where project_id = r.project_id and hiring_org_id = r.supplier_org_id and work_role_id = w.id and archived_at is null
   order by created_at limit 1;
  if v_id is null then
    insert into project_roles (project_id, hiring_org_id, work_role_id, name, headcount, starts_on, ends_on,
                               work_country_code, checklist_version_id)
    values (r.project_id, r.supplier_org_id, w.id, w.name, 1, low, high, cr.work_country_code, cr.checklist_version_id)
    returning id into v_id;
  else
    update project_roles set starts_on = least(starts_on, low), ends_on = greatest(ends_on, high), updated_at = now()
     where id = v_id and (starts_on > low or ends_on < high);
  end if;
  insert into project_role_certificates (project_role_id, type_key, custom_name)
  select v_id, c.type_key, c.custom_name from project_role_certificates c
   where c.project_role_id = cr.id
     and not exists (select 1 from project_role_certificates o where o.project_role_id = v_id and o.type_key = c.type_key
                       and o.custom_name is not distinct from c.custom_name);
  return v_id;
end $$;

-- Can this person on this shift, seen from the supplier: busy when he stands elsewhere at the same time, inside the
-- supplier with the project named. A zzp'er also by F5; someone in service only by his own calendars (H6),
-- unknown without one.
create or replace function crew_shift_answer(p_profile uuid, p_is_worker boolean, p_shift uuid, p_supplier uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  s shifts;
  o record;
  free boolean;
begin
  select * into s from shifts where id = p_shift;
  if p_profile is null or s.id is null then return jsonb_build_object('answer', 'unknown'); end if;
  for o in select os.project_id, os.org_id,
                  (select r.supplier_org_id from crew_request_slots cs join crew_requests r on r.id = cs.crew_request_id
                    where cs.id = x.crew_request_slot_id) as via
             from shift_assignments x join shifts os on os.id = x.shift_id
            where x.shift_id <> s.id and assignment_profile(x) = p_profile and slot_holds(assignment_state(x))
              and assignment_starts(x) < s.ends_at and assignment_ends(x) > s.starts_at
            limit 1 loop
    if o.via = p_supplier or o.org_id = p_supplier then
      return jsonb_build_object('answer', 'busy', 'clash', jsonb_build_object('kind', 'own_project', 'projectId', o.project_id,
                                'projectName', (select p.name from projects p where p.id = o.project_id)));
    end if;
    return jsonb_build_object('answer', 'busy', 'clash', jsonb_build_object('kind', 'busy'));
  end loop;
  if calendar_busy(p_profile, s.starts_at, s.ends_at) then return jsonb_build_object('answer', 'busy'); end if;
  if not p_is_worker then return jsonb_build_object('answer', 'unknown'); end if;
  select na.is_available into free from network_availability(p_profile, s.day, s.day) na;
  return jsonb_build_object('answer', case when free is false then 'busy' when free then 'can' else 'unknown' end);
end $$;

-- ------------------------------------------------------------------ 6. the 0068 stubs, now with the crew
-- Copied from 0068 and extended: a crew assignment is the person on its slot.
create or replace function assignment_profile(a shift_assignments)
returns uuid language sql stable security definer set search_path = public as $$
  select case a.kind
    when 'employee' then (select m.profile_id from org_members m where m.id = a.org_member_id)
    when 'booking'  then (select b.worker_profile_id from bookings b where b.id = a.booking_id)
    when 'crew'     then crew_slot_profile(a.crew_request_slot_id)
  end
$$;

-- What the company sees of a crew slot: the name from the card, and whether a required certificate is missing.
-- Nothing when nobody shows yet (J12 7).
create or replace function crew_assignment_name(p_slot uuid)
returns text language sql stable security definer set search_path = public as $$
  select person_name(crew_slot_profile(p_slot))
$$;

create or replace function crew_assignment_missing(p_slot uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select case when crew_slot_profile(p_slot) is null then null
              else crew_missing_required(crew_slot_profile(p_slot), s.project_role_id, sh.day) end
    from crew_request_slots s join shifts sh on sh.id = s.shift_id where s.id = p_slot
$$;

-- The company changed the times of a shift: a slot with someone on it waits for the supplier (Wijziging bij de
-- leverancier), and the supplier hears it once per shift.
create or replace function crew_assignment_changed(p_assignment uuid, p_actor uuid)
returns uuid[] language plpgsql security definer set search_path = public as $$
declare
  a shift_assignments;
  r crew_requests;
begin
  select * into a from shift_assignments where id = p_assignment and kind = 'crew';
  if not found then return '{}'; end if;
  select r2.* into r from crew_request_slots s join crew_requests r2 on r2.id = s.crew_request_id where s.id = a.crew_request_slot_id;
  if r.state in ('declined', 'cancelled') then return '{}'; end if;
  if a.state = 'crew' then
    update shift_assignments set state = 'crew_change', updated_at = now() where id = a.id;
  end if;
  return notify_once(org_managers(r.supplier_org_id), r.supplier_org_id, 'crew_request_shift_changed',
                     'crew_requests', r.id, a.shift_id);
end $$;

-- The company removed the shift (remove_shift keeps the row): as withdrawing the slot.
create or replace function crew_assignment_removed(p_assignment uuid, p_actor uuid)
returns uuid[] language plpgsql security definer set search_path = public as $$
declare
  a shift_assignments;
  s crew_request_slots;
  r crew_requests;
  ids uuid[];
begin
  select * into a from shift_assignments where id = p_assignment and kind = 'crew';
  if not found then return '{}'; end if;
  select * into s from crew_request_slots where id = a.crew_request_slot_id;
  select * into r from crew_requests where id = s.crew_request_id;
  ids := crew_slot_withdraw(s.id, p_actor);
  perform crew_request_close_if_empty(r.id, p_actor);
  return ids || notify_once(org_managers(r.supplier_org_id), r.supplier_org_id, 'crew_request_slot_cancelled',
                            'crew_requests', r.id, a.shift_id);
end $$;

-- A crewlid signed off: the supplier hears who and picks the replacement; the company hears it without a name.
create or replace function crew_assignment_signed_off(p_assignment uuid, p_actor uuid)
returns uuid[] language plpgsql security definer set search_path = public as $$
declare
  a shift_assignments;
  s crew_request_slots;
  r crew_requests;
begin
  select * into a from shift_assignments where id = p_assignment and kind = 'crew';
  if not found then return '{}'; end if;
  select * into s from crew_request_slots where id = a.crew_request_slot_id;
  select * into r from crew_requests where id = s.crew_request_id;
  return notify_many(org_managers(r.supplier_org_id), r.supplier_org_id, 'shift_signed_off', 'crew_requests', r.id, s.id)
      || notify_once(array(select planning_recipients(r.project_id)), r.hiring_org_id, 'shift_signed_off_crew',
                     'projects', r.project_id, r.id);
end $$;

-- ------------------------------------------------------------------ 7. the relation (J10)
-- Leverancier toevoegen (invite-crew-supplier). An address of the owner or a planner of a business with Crew
-- leveren aan: that business hears it and accepts at Mijn opdrachtgevers. Another address: a row with a token for
-- the mail, only when the edge function passes one (not during the pilot, J10 5); else no_supplier.
create or replace function create_supplier_invite(p_actor uuid, p_org uuid, p_name text, p_email text, p_token_hash text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  address text := lower(trim(coalesce(p_email, '')));
  v_name text := nullif(trim(coalesce(p_name, '')), '');
  supplier uuid;
  sc supplier_connections;
  tok uuid;
  expires timestamptz;
  ids uuid[] := '{}';
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  if not is_org_manager_as(p_actor, p_org) then return jsonb_build_object('code', 'not_allowed'); end if;
  if not can_hire(p_org) then return jsonb_build_object('code', 'closed'); end if;
  if address !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(coalesce(v_name, '')) > 120 then
    return jsonb_build_object('code', 'invalid');
  end if;
  if exists (select 1 from org_members m join profiles pr on pr.id = m.profile_id
              where m.org_id = p_org and m.is_active and lower(pr.email) = address) then
    return jsonb_build_object('code', 'self');
  end if;
  select m.org_id into supplier
    from org_members m join profiles pr on pr.id = m.profile_id join organizations o on o.id = m.org_id
   where lower(pr.email) = address and m.is_active and m.role in ('owner', 'planner') and o.can_supply_crew and o.id <> p_org
   order by m.role = 'owner' desc, o.created_at limit 1;
  if supplier is not null then
    if exists (select 1 from supplier_connections x where x.hiring_org_id = p_org and x.supplier_org_id = supplier
                 and x.state <> 'ended') then
      return jsonb_build_object('code', 'exists');
    end if;
    insert into supplier_connections (hiring_org_id, supplier_org_id, invite_email, invite_name, created_by)
    values (p_org, supplier, address, v_name, p_actor) returning * into sc;
    ids := notify_many(org_managers(supplier), supplier, 'supplier_added', 'supplier_connections', sc.id, null);
    return jsonb_build_object('code', 'ok', 'connectionId', sc.id, 'supplierOrgId', supplier, 'known', true,
                              'notificationIds', to_jsonb(ids));
  end if;
  if p_token_hash is null then return jsonb_build_object('code', 'no_supplier'); end if;
  select * into sc from supplier_connections x
   where x.hiring_org_id = p_org and x.supplier_org_id is null and x.state = 'invited' and lower(x.invite_email) = address;
  if sc.id is null then
    insert into supplier_connections (hiring_org_id, invite_email, invite_name, created_by)
    values (p_org, address, v_name, p_actor) returning * into sc;
  end if;
  update access_tokens set revoked_at = now()
   where purpose = 'supplier_invite' and subject_id = sc.id and used_at is null and revoked_at is null;
  expires := now() + make_interval(days => setting_int('link_days_invite'));
  insert into access_tokens (purpose, token_hash, subject_id, org_id, email, expires_at, created_by)
  values ('supplier_invite', p_token_hash, sc.id, p_org, address, expires, p_actor) returning id into tok;
  return jsonb_build_object('code', 'ok', 'connectionId', sc.id, 'known', false, 'tokenId', tok, 'expiresAt', expires,
                            'orgName', org_display_name(p_org), 'inviterName', person_name(p_actor),
                            'notificationIds', '[]'::jsonb);
end $$;

-- Een opdrachtgever accepteren (J10 4), by owner or planner of the supplier with Crew leveren aan. A relation made
-- by mail gets the business of the one who accepts; his address must be the one the mail went to.
create or replace function accept_supplier_connection(p_actor uuid, p_connection uuid, p_supplier_org uuid default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  sc supplier_connections;
  ids uuid[];
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into sc from supplier_connections where id = p_connection for update;
  if not found then return jsonb_build_object('code', 'not_allowed'); end if;
  if sc.supplier_org_id is null then
    if p_supplier_org is null or not is_org_manager_as(p_actor, p_supplier_org) or p_supplier_org = sc.hiring_org_id
       or (select lower(email) from profiles where id = p_actor) is distinct from lower(sc.invite_email) then
      return jsonb_build_object('code', 'not_allowed');
    end if;
    if exists (select 1 from supplier_connections x where x.hiring_org_id = sc.hiring_org_id
                 and x.supplier_org_id = p_supplier_org and x.state <> 'ended') then
      return jsonb_build_object('code', 'exists');
    end if;
    sc.supplier_org_id := p_supplier_org;
  elsif not is_org_manager_as(p_actor, sc.supplier_org_id) then
    return jsonb_build_object('code', 'not_allowed');
  end if;
  if sc.state <> 'invited' then return jsonb_build_object('code', 'wrong_state'); end if;
  if not crew_supply_open(sc.supplier_org_id) then return jsonb_build_object('code', 'closed'); end if;
  update supplier_connections set supplier_org_id = sc.supplier_org_id, state = 'active', accepted_at = now(),
         accepted_by = p_actor, updated_at = now() where id = sc.id;
  update access_tokens set used_at = now()
   where purpose = 'supplier_invite' and subject_id = sc.id and used_at is null and revoked_at is null;
  ids := notify_many(org_managers(sc.hiring_org_id), sc.hiring_org_id, 'supplier_accepted', 'supplier_connections', sc.id, null);
  return jsonb_build_object('code', 'ok', 'notificationIds', to_jsonb(ids));
end $$;

-- De relatie beeindigen, from either side; also withdrawing an invitation (Intrekken) or Dit is niet voor ons.
-- Requests that run, stay; a new one cannot. An open proposal is withdrawn.
create or replace function end_supplier_connection(p_actor uuid, p_connection uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  sc supplier_connections;
  v_side text;
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into sc from supplier_connections where id = p_connection for update;
  if not found then return jsonb_build_object('code', 'not_allowed'); end if;
  v_side := supplier_side_of(p_actor, sc);
  if v_side is null then return jsonb_build_object('code', 'not_allowed'); end if;
  if sc.state = 'ended' then return jsonb_build_object('code', 'wrong_state'); end if;
  update supplier_connections set state = 'ended', ended_at = now(), ended_by = p_actor, ended_by_side = v_side,
         updated_at = now() where id = sc.id;
  update crew_agreements set state = 'withdrawn', answered_at = now(), answered_by = p_actor, updated_at = now()
   where supplier_connection_id = sc.id and state = 'proposed';
  update access_tokens set revoked_at = now()
   where purpose = 'supplier_invite' and subject_id = sc.id and used_at is null and revoked_at is null;
  return jsonb_build_object('code', 'ok', 'notificationIds', '[]'::jsonb);
end $$;

-- ------------------------------------------------------------------ 8. the agreement (J10)
-- An agreement as discussed, or a counter on the open one. The company makes the first proposal, then both sides
-- counter. p_rates: [{"workRoleId": ..., "rateCents": 3500, "rateUnit": "hour"}, {..., "rateUnit": "day",
-- "hoursPerDay": 8}], roles of the company. p_surcharges: the surcharge_* fields of terms_sets. p_supersedes: the
-- confirmed agreement it replaces from its first day. Kordis suggests nothing.
create or replace function propose_crew_agreement(p_actor uuid, p_connection uuid, p_agreement uuid, p_supersedes uuid,
  p_valid_from date, p_valid_until date, p_rates jsonb, p_surcharges jsonb, p_note text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  sc supplier_connections;
  a crew_agreements;
  old crew_agreements;
  r crew_agreements;
  v_side text;
  v_id uuid;
  prop uuid;
  v_note text := nullif(trim(coalesce(p_note, '')), '');
  allowed text[] := array['surcharge_evening_pct', 'surcharge_evening_cents', 'surcharge_evening_unit',
    'surcharge_night_pct', 'surcharge_night_cents', 'surcharge_night_unit',
    'surcharge_weekend_pct', 'surcharge_weekend_cents', 'surcharge_weekend_unit',
    'surcharge_holiday_pct', 'surcharge_holiday_cents', 'surcharge_holiday_unit'];
  other_org uuid;
  ids uuid[];
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  if p_agreement is not null then
    select * into a from crew_agreements where id = p_agreement for update;
    if not found then return jsonb_build_object('code', 'not_allowed'); end if;
    select * into sc from supplier_connections where id = a.supplier_connection_id;
  else
    select * into sc from supplier_connections where id = p_connection;
  end if;
  if sc.id is null then return jsonb_build_object('code', 'not_allowed'); end if;
  v_side := supplier_side_of(p_actor, sc);
  if v_side is null then return jsonb_build_object('code', 'not_allowed'); end if;
  if sc.state <> 'active' then return jsonb_build_object('code', 'not_active'); end if;
  if not can_hire(sc.hiring_org_id) or not crew_supply_open(sc.supplier_org_id) then
    return jsonb_build_object('code', 'closed');
  end if;
  if a.id is null then
    if v_side <> 'hiring_org' then return jsonb_build_object('code', 'not_allowed'); end if;
    if exists (select 1 from crew_agreements x where x.supplier_connection_id = sc.id and x.state = 'proposed') then
      return jsonb_build_object('code', 'open_proposal');
    end if;
  else
    if a.state <> 'proposed' then return jsonb_build_object('code', 'wrong_state'); end if;
    if crew_agreement_turn(a.id) = v_side then return jsonb_build_object('code', 'not_your_turn'); end if;
    p_supersedes := a.supersedes_id;
  end if;

  if p_valid_from is null or p_valid_until is null or p_valid_from < current_date or p_valid_until <= p_valid_from
     or length(coalesce(v_note, '')) > 2000
     or p_rates is null or jsonb_typeof(p_rates) <> 'array' or jsonb_array_length(p_rates) not between 1 and 200
     or (p_surcharges is not null and (jsonb_typeof(p_surcharges) <> 'object'
         or exists (select 1 from jsonb_object_keys(p_surcharges) k where k <> all (allowed)))) then
    return jsonb_build_object('code', 'invalid');
  end if;
  if exists (select 1 from jsonb_array_elements(p_rates) x
              where jsonb_typeof(x) <> 'object'
                 or not exists (select 1 from work_roles w where w.id = (x ->> 'workRoleId')::uuid and w.org_id = sc.hiring_org_id)
                 or x ->> 'rateUnit' is null or x ->> 'rateCents' is null) then
    return jsonb_build_object('code', 'invalid');
  end if;
  if p_supersedes is not null then
    select * into old from crew_agreements where id = p_supersedes and supplier_connection_id = sc.id and state = 'confirmed';
    if old.id is null or p_valid_from <= old.valid_from then return jsonb_build_object('code', 'invalid'); end if;
  end if;
  -- Two agreements never hold on the same day; the one it replaces ends the day before.
  if exists (select 1 from crew_agreements x where x.supplier_connection_id = sc.id and x.state = 'confirmed'
               and x.id is distinct from p_supersedes
               and x.valid_from <= p_valid_until and crew_agreement_last_day(x) >= p_valid_from) then
    return jsonb_build_object('code', 'overlap');
  end if;

  begin
    r := jsonb_populate_record(null::crew_agreements, coalesce(p_surcharges, '{}'));
    if a.id is null then
      insert into crew_agreements (supplier_connection_id, valid_from, valid_until, supersedes_id, note, created_by,
        surcharge_evening_pct, surcharge_evening_cents, surcharge_evening_unit,
        surcharge_night_pct, surcharge_night_cents, surcharge_night_unit,
        surcharge_weekend_pct, surcharge_weekend_cents, surcharge_weekend_unit,
        surcharge_holiday_pct, surcharge_holiday_cents, surcharge_holiday_unit)
      values (sc.id, p_valid_from, p_valid_until, p_supersedes, v_note, p_actor,
        r.surcharge_evening_pct, r.surcharge_evening_cents, r.surcharge_evening_unit,
        r.surcharge_night_pct, r.surcharge_night_cents, r.surcharge_night_unit,
        r.surcharge_weekend_pct, r.surcharge_weekend_cents, r.surcharge_weekend_unit,
        r.surcharge_holiday_pct, r.surcharge_holiday_cents, r.surcharge_holiday_unit)
      returning id into v_id;
    else
      v_id := a.id;
      update crew_agreements set valid_from = p_valid_from, valid_until = p_valid_until, note = v_note,
        surcharge_evening_pct = r.surcharge_evening_pct, surcharge_evening_cents = r.surcharge_evening_cents,
        surcharge_evening_unit = r.surcharge_evening_unit,
        surcharge_night_pct = r.surcharge_night_pct, surcharge_night_cents = r.surcharge_night_cents,
        surcharge_night_unit = r.surcharge_night_unit,
        surcharge_weekend_pct = r.surcharge_weekend_pct, surcharge_weekend_cents = r.surcharge_weekend_cents,
        surcharge_weekend_unit = r.surcharge_weekend_unit,
        surcharge_holiday_pct = r.surcharge_holiday_pct, surcharge_holiday_cents = r.surcharge_holiday_cents,
        surcharge_holiday_unit = r.surcharge_holiday_unit,
        proposed_at = now(), updated_at = now()
       where id = v_id;
      delete from crew_agreement_rates where agreement_id = v_id;
    end if;
    insert into crew_agreement_rates (agreement_id, work_role_id, rate_cents, rate_unit, hours_per_day)
    select v_id, (x ->> 'workRoleId')::uuid, (x ->> 'rateCents')::int, x ->> 'rateUnit',
           case when x ->> 'rateUnit' = 'day' then (x ->> 'hoursPerDay')::numeric end
      from jsonb_array_elements(p_rates) x;
  exception when check_violation or not_null_violation or unique_violation or data_exception or invalid_text_representation then
    return jsonb_build_object('code', 'invalid');
  end;

  insert into crew_agreement_proposals (agreement_id, side, proposed_by, proposal)
  select v_id, v_side, p_actor, jsonb_build_object(
           'validFrom', ca.valid_from, 'validUntil', ca.valid_until, 'note', ca.note,
           'surcharges', crew_agreement_surcharges(ca),
           'rates', (select coalesce(jsonb_agg(jsonb_build_object('workRoleId', cr.work_role_id, 'rateCents', cr.rate_cents,
                                       'rateUnit', cr.rate_unit, 'hoursPerDay', cr.hours_per_day) order by cr.work_role_id), '[]')
                       from crew_agreement_rates cr where cr.agreement_id = ca.id))
    from crew_agreements ca where ca.id = v_id
  returning id into prop;
  other_org := case when v_side = 'hiring_org' then sc.supplier_org_id else sc.hiring_org_id end;
  ids := notify_many(org_managers(other_org), other_org,
                     case when a.id is null then 'supplier_proposed' else 'supplier_countered' end,
                     'crew_agreements', v_id, prop);
  return jsonb_build_object('code', 'ok', 'agreementId', v_id, 'proposalId', prop, 'notificationIds', to_jsonb(ids));
end $$;

-- Bevestigen or Afwijzen by the side that did not make the last proposal. Confirmed it holds from its first day,
-- and the agreement it replaces ends the day before. Both sides hear a confirmation; afwijzen keeps the relation.
create or replace function respond_to_crew_agreement(p_actor uuid, p_agreement uuid, p_accept boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  a crew_agreements;
  sc supplier_connections;
  v_side text;
  ids uuid[] := '{}';
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into a from crew_agreements where id = p_agreement for update;
  if not found or p_accept is null then return jsonb_build_object('code', 'not_allowed'); end if;
  select * into sc from supplier_connections where id = a.supplier_connection_id;
  v_side := supplier_side_of(p_actor, sc);
  if v_side is null then return jsonb_build_object('code', 'not_allowed'); end if;
  if a.state <> 'proposed' then return jsonb_build_object('code', 'wrong_state'); end if;
  if crew_agreement_turn(a.id) = v_side then return jsonb_build_object('code', 'not_your_turn'); end if;
  if not p_accept then
    update crew_agreements set state = 'declined', answered_at = now(), answered_by = p_actor, updated_at = now()
     where id = a.id;
    return jsonb_build_object('code', 'ok', 'notificationIds', '[]'::jsonb);
  end if;
  if sc.state <> 'active' then return jsonb_build_object('code', 'not_active'); end if;
  if not can_hire(sc.hiring_org_id) or not crew_supply_open(sc.supplier_org_id) then
    return jsonb_build_object('code', 'closed');
  end if;
  if exists (select 1 from crew_agreements x where x.supplier_connection_id = sc.id and x.state = 'confirmed'
               and x.id is distinct from a.supersedes_id
               and x.valid_from <= a.valid_until and crew_agreement_last_day(x) >= a.valid_from) then
    return jsonb_build_object('code', 'overlap');
  end if;
  update crew_agreements set state = 'confirmed', confirmed_at = now(), confirmed_by = p_actor, updated_at = now()
   where id = a.id;
  update crew_agreements set ended_from = a.valid_from, ended_at = now(), ended_by = p_actor, updated_at = now()
   where id = a.supersedes_id and state = 'confirmed' and crew_agreement_last_day(crew_agreements) >= a.valid_from;
  ids := notify_many(org_managers(sc.hiring_org_id), sc.hiring_org_id, 'supplier_confirmed', 'crew_agreements', a.id, null)
      || notify_many(org_managers(sc.supplier_org_id), sc.supplier_org_id, 'supplier_confirmed', 'crew_agreements', a.id, null);
  return jsonb_build_object('code', 'ok', 'notificationIds', to_jsonb(ids));
end $$;

-- Een afspraak beeindigen vanaf een datum: requests sent from that day have no price from it. Earlier requests keep
-- theirs. The other side hears from which day.
create or replace function end_crew_agreement(p_actor uuid, p_agreement uuid, p_from date)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  a crew_agreements;
  sc supplier_connections;
  v_side text;
  other_org uuid;
  ids uuid[];
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into a from crew_agreements where id = p_agreement for update;
  if not found then return jsonb_build_object('code', 'not_allowed'); end if;
  select * into sc from supplier_connections where id = a.supplier_connection_id;
  v_side := supplier_side_of(p_actor, sc);
  if v_side is null then return jsonb_build_object('code', 'not_allowed'); end if;
  if a.state <> 'confirmed' or a.ended_from is not null then return jsonb_build_object('code', 'wrong_state'); end if;
  if p_from is null or p_from < current_date or p_from > a.valid_until then return jsonb_build_object('code', 'invalid'); end if;
  update crew_agreements set ended_from = p_from, ended_at = now(), ended_by = p_actor, updated_at = now() where id = a.id;
  other_org := case when v_side = 'hiring_org' then sc.supplier_org_id else sc.hiring_org_id end;
  ids := notify_many(org_managers(other_org), other_org, 'supplier_ending', 'crew_agreements', a.id, null);
  return jsonb_build_object('code', 'ok', 'notificationIds', to_jsonb(ids));
end $$;

-- ------------------------------------------------------------------ 9. the request from Team (J2)
-- p_slots: [{"shiftId": ..., "roleId": ..., "count": 4}]. Owner and planner only, at a supplier whose relation is
-- active and who has Crew leveren aan. Every slot gets the price of the agreement that holds on its day, and a
-- crew assignment at the company that says Aangevraagd.
create or replace function request_crew(p_actor uuid, p_connection uuid, p_slots jsonb, p_message text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  sc supplier_connections;
  proj uuid;
  first_day date;
  a crew_agreements;
  req uuid;
  x jsonb;
  sh shifts;
  rate crew_agreement_rates;
  slot uuid;
  i int;
  made int := 0;
  ids uuid[];
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into sc from supplier_connections where id = p_connection;
  if not found or not is_org_manager_as(p_actor, sc.hiring_org_id) then return jsonb_build_object('code', 'not_allowed'); end if;
  proj := planning_slots_project(p_actor, p_slots);
  if proj is null or (select org_id from projects where id = proj) <> sc.hiring_org_id then
    return jsonb_build_object('code', 'not_allowed');
  end if;
  if not planning_open(proj) then return jsonb_build_object('code', 'closed'); end if;
  if sc.state <> 'active' then return jsonb_build_object('code', 'not_active'); end if;
  if not crew_supply_open(sc.supplier_org_id) then return jsonb_build_object('code', 'supplier_closed'); end if;
  if length(coalesce(p_message, '')) > 4000
     or exists (select 1 from jsonb_array_elements(p_slots) y
                 where coalesce((y ->> 'count')::int, 0) not between 1 and 100
                    or (select s.starts_at <= now() from shifts s where s.id = (y ->> 'shiftId')::uuid))
     or (select sum((y ->> 'count')::int) from jsonb_array_elements(p_slots) y) > 500 then
    return jsonb_build_object('code', 'invalid');
  end if;
  select min(s.day) into first_day from jsonb_array_elements(p_slots) y join shifts s on s.id = (y ->> 'shiftId')::uuid;
  a := crew_agreement_on(sc.id, first_day);
  insert into crew_requests (supplier_connection_id, hiring_org_id, supplier_org_id, project_id, message, agreement_id,
                             surcharges, sent_by)
  values (sc.id, sc.hiring_org_id, sc.supplier_org_id, proj, nullif(trim(coalesce(p_message, '')), ''), a.id,
          crew_agreement_surcharges(a), p_actor)
  returning id into req;
  for x in select * from jsonb_array_elements(p_slots) loop
    select * into sh from shifts where id = (x ->> 'shiftId')::uuid;
    select cr.* into rate from crew_agreement_rates cr join project_roles pr on pr.work_role_id = cr.work_role_id
     where pr.id = (x ->> 'roleId')::uuid and cr.agreement_id = (crew_agreement_on(sc.id, sh.day)).id;
    for i in 1 .. (x ->> 'count')::int loop
      insert into crew_request_slots (crew_request_id, shift_id, project_role_id, rate_cents, rate_unit, hours_per_day)
      values (req, sh.id, (x ->> 'roleId')::uuid, rate.rate_cents, rate.rate_unit, rate.hours_per_day)
      returning id into slot;
      insert into shift_assignments (shift_id, project_role_id, kind, crew_request_slot_id, state, created_by)
      values (sh.id, (x ->> 'roleId')::uuid, 'crew', slot, 'requested', p_actor);
      made := made + 1;
    end loop;
    rate := null;
  end loop;
  ids := notify_many(org_managers(sc.supplier_org_id), sc.supplier_org_id, 'crew_request_received', 'crew_requests', req, null);
  return jsonb_build_object('code', 'ok', 'requestId', req, 'slots', made, 'notificationIds', to_jsonb(ids));
end $$;

-- Plek intrekken (J2 4): the company's slot is open again; the supplier hears it. Someone in service goes off it.
create or replace function withdraw_crew_slot(p_actor uuid, p_assignment uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  a shift_assignments;
  s crew_request_slots;
  r crew_requests;
  ids uuid[] := '{}';
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into a from shift_assignments where id = p_assignment and kind = 'crew' for update;
  if not found then return jsonb_build_object('code', 'not_allowed'); end if;
  select * into s from crew_request_slots where id = a.crew_request_slot_id;
  select * into r from crew_requests where id = s.crew_request_id;
  if not is_org_manager_as(p_actor, r.hiring_org_id) then return jsonb_build_object('code', 'not_allowed'); end if;
  if not planning_open(r.project_id) then return jsonb_build_object('code', 'closed'); end if;
  if s.state = 'withdrawn' or assignment_state(a) = 'removed' then return jsonb_build_object('code', 'wrong_state'); end if;
  ids := crew_slot_withdraw(s.id, p_actor);
  delete from shift_assignments where id = a.id;
  perform crew_request_close_if_empty(r.id, p_actor);
  ids := ids || notify_many(org_managers(r.supplier_org_id), r.supplier_org_id, 'crew_request_slot_cancelled',
                            'crew_requests', r.id, s.shift_id);
  return jsonb_build_object('code', 'ok', 'notificationIds', to_jsonb(ids));
end $$;

-- Aanvraag intrekken: every slot at once. At the supplier the request says Ingetrokken.
create or replace function withdraw_crew_request(p_actor uuid, p_request uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  r crew_requests;
  s crew_request_slots;
  ids uuid[] := '{}';
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into r from crew_requests where id = p_request for update;
  if not found or not is_org_manager_as(p_actor, r.hiring_org_id) then return jsonb_build_object('code', 'not_allowed'); end if;
  if not planning_open(r.project_id) then return jsonb_build_object('code', 'closed'); end if;
  if r.state in ('declined', 'cancelled') then return jsonb_build_object('code', 'wrong_state'); end if;
  for s in select * from crew_request_slots where crew_request_id = r.id and state <> 'withdrawn' loop
    ids := ids || crew_slot_withdraw(s.id, p_actor);
  end loop;
  delete from shift_assignments a using crew_request_slots cs
   where cs.id = a.crew_request_slot_id and cs.crew_request_id = r.id
     and not exists (select 1 from shifts sh where sh.id = a.shift_id and sh.removed_at is not null);
  update crew_requests set state = 'cancelled', cancelled_at = now(), cancelled_by = p_actor, updated_at = now()
   where id = r.id;
  ids := ids || notify_many(org_managers(r.supplier_org_id), r.supplier_org_id, 'crew_request_cancelled', 'crew_requests', r.id, null);
  return jsonb_build_object('code', 'ok', 'notificationIds', to_jsonb(ids));
end $$;

-- ------------------------------------------------------------------ 10. answering at the supplier (J12)
-- Welke rol van jou hoort bij deze rol: the choice stays for the next request of this company.
create or replace function set_crew_role_link(p_actor uuid, p_supplier_org uuid, p_client_role uuid, p_own_role uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  if not is_org_manager_as(p_actor, p_supplier_org) then return jsonb_build_object('code', 'not_allowed'); end if;
  if not exists (select 1 from work_roles w join supplier_connections sc on sc.hiring_org_id = w.org_id
                  where w.id = p_client_role and sc.supplier_org_id = p_supplier_org)
     or not exists (select 1 from work_roles w where w.id = p_own_role and w.org_id = p_supplier_org and w.archived_at is null) then
    return jsonb_build_object('code', 'invalid');
  end if;
  insert into crew_role_links (supplier_org_id, client_work_role_id, supplier_work_role_id, set_by)
  values (p_supplier_org, p_client_role, p_own_role, p_actor)
  on conflict (supplier_org_id, client_work_role_id)
  do update set supplier_work_role_id = excluded.supplier_work_role_id, set_by = excluded.set_by, updated_at = now();
  return jsonb_build_object('code', 'ok');
end $$;

-- Een crewlid kiezen, or replacing who stands there. Someone in service stands on the slots at once, with a
-- notification, and the company sees his name. A zzp'er: p_booking is his job under this request (made in E6
-- with save_booking_draft and p_crew_request); the slots wait for his answer per shift. Replacing a zzp'er takes
-- the shift off his job; his last shift of the request is cancelling his job (last_shift).
create or replace function assign_crew_member(p_actor uuid, p_slots uuid[], p_crew_member uuid, p_booking uuid default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  r crew_requests;
  cm crew_members;
  m org_members;
  b bookings;
  s crew_request_slots;
  ids uuid[] := '{}';
  named boolean := false;
  v_last uuid[];
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  if p_slots is null or cardinality(p_slots) = 0 or cardinality(p_slots) > 500
     or (select count(distinct crew_request_id) from crew_request_slots where id = any(p_slots)) <> 1
     or (select count(*) from crew_request_slots where id = any(p_slots)) <> cardinality(p_slots) then
    return jsonb_build_object('code', 'invalid');
  end if;
  select r2.* into r from crew_requests r2 where r2.id = (select crew_request_id from crew_request_slots where id = p_slots[1]) for update;
  if not is_org_manager_as(p_actor, r.supplier_org_id) then return jsonb_build_object('code', 'not_allowed'); end if;
  if not crew_supply_open(r.supplier_org_id) then return jsonb_build_object('code', 'closed'); end if;
  if r.state in ('declined', 'cancelled') then return jsonb_build_object('code', 'wrong_state'); end if;
  if exists (select 1 from crew_request_slots s2 join shifts sh on sh.id = s2.shift_id
              where s2.id = any(p_slots) and (sh.starts_at <= now() or sh.removed_at is not null)) then
    return jsonb_build_object('code', 'started');
  end if;
  if exists (select 1 from crew_request_slots s2 where s2.id = any(p_slots)
               and (s2.state not in ('open', 'member', 'worker')
                    or not exists (select 1 from shift_assignments a where a.crew_request_slot_id = s2.id))) then
    return jsonb_build_object('code', 'not_open');
  end if;
  select * into cm from crew_members where id = p_crew_member and org_id = r.supplier_org_id and removed_at is null;
  if not found then return jsonb_build_object('code', 'not_crew'); end if;
  if cm.org_member_id is not null then
    select * into m from org_members where id = cm.org_member_id and is_active;
    if not found then return jsonb_build_object('code', 'not_crew'); end if;
    if p_booking is not null then return jsonb_build_object('code', 'invalid'); end if;
  else
    select * into b from bookings where id = p_booking;
    if b.id is null or b.crew_request_id is distinct from r.id or b.hiring_org_id <> r.supplier_org_id
       or b.state not in ('draft', 'sent', 'accepted')
       or (b.connection_id is distinct from cm.connection_id
           and b.worker_profile_id is distinct from (select c.worker_profile_id from connections c where c.id = cm.connection_id)) then
      return jsonb_build_object('code', 'booking_mismatch');
    end if;
    if exists (select 1 from crew_request_slots s2 join shifts sh on sh.id = s2.shift_id
                where s2.id = any(p_slots) and sh.day not between b.starts_on and b.ends_on) then
      return jsonb_build_object('code', 'invalid');
    end if;
  end if;
  -- A zzp'er who would lose his last shift of this request: that is cancelling his job (E4.1).
  select coalesce(array_agg(distinct s2.booking_id), '{}') into v_last
    from crew_request_slots s2 join bookings ob on ob.id = s2.booking_id
   where s2.id = any(p_slots) and s2.state = 'worker' and s2.booking_id is distinct from p_booking
     and ob.state in ('sent', 'accepted')
     and not exists (select 1 from crew_request_slots o where o.booking_id = s2.booking_id and o.state = 'worker'
                       and o.id <> all(p_slots));
  if cardinality(v_last) > 0 then return jsonb_build_object('code', 'last_shift', 'bookingIds', to_jsonb(v_last)); end if;

  for s in select * from crew_request_slots where id = any(p_slots) for update loop
    if s.state = 'member' and s.org_member_id is distinct from cm.org_member_id then
      ids := ids || notify_once(array[(select x.profile_id from org_members x where x.id = s.org_member_id)], r.supplier_org_id,
                                'shift_removed', 'shifts', s.shift_id, null);
    elsif s.state = 'worker' and s.booking_id is distinct from p_booking then
      ids := ids || notify_once(array[(select x.worker_profile_id from bookings x where x.id = s.booking_id)],
                                (select x.worker_org_id from bookings x where x.id = s.booking_id),
                                'shift_removed', 'shifts', s.shift_id, null);
    end if;
    if cm.org_member_id is not null then
      update crew_request_slots set state = 'member', org_member_id = cm.org_member_id, crew_member_id = cm.id,
             booking_id = null, worker_state = null, updated_at = now() where id = s.id;
    else
      update crew_request_slots set state = 'worker', org_member_id = null, crew_member_id = cm.id, booking_id = b.id,
             worker_state = case when s.state = 'worker' and s.booking_id = b.id then s.worker_state else 'pending' end,
             updated_at = now() where id = s.id;
    end if;
    perform crew_sync(s.id);
    if crew_slot_profile(s.id) is not null then named := true; end if;
  end loop;
  if cm.org_member_id is not null then
    ids := ids || notify_many(array[m.profile_id], r.supplier_org_id, 'shift_planned', 'projects', r.project_id, null);
  elsif b.state = 'accepted' then
    ids := ids || notify_many(array[b.worker_profile_id], b.worker_org_id, 'shift_added', 'bookings', b.id, null);
  end if;
  if named then ids := ids || crew_names_given(r.id); end if;
  update crew_requests set viewed_at = coalesce(viewed_at, now()),
         state = case when state = 'new' then 'viewed'::crew_request_state else state end where id = r.id;
  perform crew_request_settle(r.id);
  return jsonb_build_object('code', 'ok', 'assigned', cardinality(p_slots), 'notificationIds', to_jsonb(ids));
end $$;

-- Someone off a slot (J12 4): someone in service with a notification, or the shift off the job of a zzp'er (also on
-- a slot the company withdrew, Bekijk plek). The slot is open again; the company sees Aangevraagd.
create or replace function unassign_crew_slot(p_actor uuid, p_slots uuid[])
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  r crew_requests;
  s crew_request_slots;
  ids uuid[] := '{}';
  v_last uuid[];
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  if p_slots is null or cardinality(p_slots) = 0
     or (select count(distinct crew_request_id) from crew_request_slots where id = any(p_slots)) <> 1 then
    return jsonb_build_object('code', 'invalid');
  end if;
  select r2.* into r from crew_requests r2 where r2.id = (select crew_request_id from crew_request_slots where id = p_slots[1]) for update;
  if not is_org_manager_as(p_actor, r.supplier_org_id) then return jsonb_build_object('code', 'not_allowed'); end if;
  if exists (select 1 from crew_request_slots s2 where s2.id = any(p_slots)
               and not (s2.state in ('member', 'worker') or (s2.state = 'withdrawn' and s2.booking_id is not null))) then
    return jsonb_build_object('code', 'not_open');
  end if;
  select coalesce(array_agg(distinct s2.booking_id), '{}') into v_last
    from crew_request_slots s2 join bookings ob on ob.id = s2.booking_id
   where s2.id = any(p_slots) and ob.state in ('sent', 'accepted')
     and not exists (select 1 from crew_request_slots o where o.booking_id = s2.booking_id and o.id <> all(p_slots));
  if cardinality(v_last) > 0 then return jsonb_build_object('code', 'last_shift', 'bookingIds', to_jsonb(v_last)); end if;
  for s in select * from crew_request_slots where id = any(p_slots) for update loop
    if s.state = 'member' then
      ids := ids || notify_once(array[(select x.profile_id from org_members x where x.id = s.org_member_id)], r.supplier_org_id,
                                'shift_removed', 'shifts', s.shift_id, null);
    elsif s.booking_id is not null then
      ids := ids || notify_once(array[(select x.worker_profile_id from bookings x where x.id = s.booking_id)],
                                (select x.worker_org_id from bookings x where x.id = s.booking_id),
                                'shift_removed', 'shifts', s.shift_id, null);
    end if;
    if s.state = 'withdrawn' then
      update crew_request_slots set booking_id = null, updated_at = now() where id = s.id;
    else
      update crew_request_slots set state = 'open', org_member_id = null, crew_member_id = null, booking_id = null,
             worker_state = null, updated_at = now() where id = s.id;
      perform crew_sync(s.id);
    end if;
  end loop;
  perform crew_request_settle(r.id);
  return jsonb_build_object('code', 'ok', 'notificationIds', to_jsonb(ids));
end $$;

-- Niet te leveren: open slots, or with p_slots null De rest kan ik niet leveren. They come open in Team at the
-- company, with a notification. A message may go with it.
create or replace function decline_crew_slots(p_actor uuid, p_request uuid, p_slots uuid[], p_message text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  r crew_requests;
  v_slots uuid[];
  ids uuid[];
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into r from crew_requests where id = p_request for update;
  if not found or not is_org_manager_as(p_actor, r.supplier_org_id) then return jsonb_build_object('code', 'not_allowed'); end if;
  if r.state in ('declined', 'cancelled') then return jsonb_build_object('code', 'wrong_state'); end if;
  if length(coalesce(p_message, '')) > 2000 then return jsonb_build_object('code', 'invalid'); end if;
  if p_slots is null then
    select coalesce(array_agg(id), '{}') into v_slots from crew_request_slots where crew_request_id = r.id and state = 'open';
  else
    v_slots := p_slots;
    if exists (select 1 from unnest(v_slots) x where not exists (select 1 from crew_request_slots s
                 where s.id = x and s.crew_request_id = r.id and s.state = 'open')) then
      return jsonb_build_object('code', 'not_open');
    end if;
  end if;
  if cardinality(v_slots) = 0 then return jsonb_build_object('code', 'not_open'); end if;
  update crew_request_slots set state = 'unavailable', message = nullif(trim(coalesce(p_message, '')), ''), updated_at = now()
   where id = any(v_slots);
  delete from shift_assignments where crew_request_slot_id = any(v_slots)
     and not exists (select 1 from shifts sh where sh.id = shift_id and sh.removed_at is not null);
  update crew_requests set viewed_at = coalesce(viewed_at, now()),
         state = case when state = 'new' then 'viewed'::crew_request_state else state end where id = r.id;
  perform crew_request_settle(r.id);
  ids := notify_many(array(select planning_recipients(r.project_id)), r.hiring_org_id, 'crew_request_unfilled',
                     'crew_requests', r.id, null);
  return jsonb_build_object('code', 'ok', 'declined', cardinality(v_slots), 'notificationIds', to_jsonb(ids));
end $$;

-- Aanvraag afwijzen, only while nobody stands on it. Every slot comes open at the company.
create or replace function decline_crew_request(p_actor uuid, p_request uuid, p_message text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  r crew_requests;
  ids uuid[];
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into r from crew_requests where id = p_request for update;
  if not found or not is_org_manager_as(p_actor, r.supplier_org_id) then return jsonb_build_object('code', 'not_allowed'); end if;
  if r.state in ('declined', 'cancelled') then return jsonb_build_object('code', 'wrong_state'); end if;
  if length(coalesce(p_message, '')) > 2000 then return jsonb_build_object('code', 'invalid'); end if;
  if exists (select 1 from crew_request_slots s where s.crew_request_id = r.id and s.state in ('member', 'worker')) then
    return jsonb_build_object('code', 'not_empty');
  end if;
  update crew_request_slots set state = 'unavailable', updated_at = now() where crew_request_id = r.id and state = 'open';
  delete from shift_assignments a using crew_request_slots s
   where s.id = a.crew_request_slot_id and s.crew_request_id = r.id
     and not exists (select 1 from shifts sh where sh.id = a.shift_id and sh.removed_at is not null);
  update crew_requests set state = 'declined', declined_at = now(), declined_by = p_actor,
         decline_message = nullif(trim(coalesce(p_message, '')), ''), updated_at = now() where id = r.id;
  ids := notify_many(array(select planning_recipients(r.project_id)), r.hiring_org_id, 'crew_request_declined',
                     'crew_requests', r.id, null);
  return jsonb_build_object('code', 'ok', 'notificationIds', to_jsonb(ids));
end $$;

-- Bekijk wijziging, Akkoord: someone in service gets the new times with a notification; a zzp'er gets them as a
-- proposal and his slot waits (Wacht op akkoord over tijden). The company sees Crew van een leverancier again.
create or replace function respond_to_crew_shift_change(p_actor uuid, p_request uuid, p_shift uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  r crew_requests;
  a shift_assignments;
  s crew_request_slots;
  ids uuid[] := '{}';
  done int := 0;
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into r from crew_requests where id = p_request;
  if not found or not is_org_manager_as(p_actor, r.supplier_org_id) then return jsonb_build_object('code', 'not_allowed'); end if;
  if not crew_supply_open(r.supplier_org_id) then return jsonb_build_object('code', 'closed'); end if;
  if (select starts_at <= now() or removed_at is not null from shifts where id = p_shift) then
    return jsonb_build_object('code', 'started');
  end if;
  for a in select x.* from shift_assignments x join crew_request_slots cs on cs.id = x.crew_request_slot_id
            where cs.crew_request_id = r.id and x.shift_id = p_shift and x.state = 'crew_change' for update of x loop
    select * into s from crew_request_slots where id = a.crew_request_slot_id for update;
    if s.state = 'member' then
      ids := ids || notify_many(array[(select m.profile_id from org_members m where m.id = s.org_member_id)], r.supplier_org_id,
                                'shift_changed', 'shift_assignments', a.id, p_shift);
    elsif s.state = 'worker' then
      update crew_request_slots set worker_state = 'awaiting_times', updated_at = now()
       where id = s.id and worker_state = 'accepted';
      ids := ids || notify_many(array[(select b.worker_profile_id from bookings b where b.id = s.booking_id)],
                                (select b.worker_org_id from bookings b where b.id = s.booking_id),
                                'shift_change_proposed', 'bookings', s.booking_id, p_shift);
    end if;
    update shift_assignments set state = 'crew', updated_at = now() where id = a.id;
    perform crew_sync(s.id);
    done := done + 1;
  end loop;
  if done = 0 then return jsonb_build_object('code', 'wrong_state'); end if;
  perform crew_request_settle(r.id);
  return jsonb_build_object('code', 'ok', 'notificationIds', to_jsonb(ids));
end $$;

-- The zzp'er on a job of a supplier answers per shift (D2): the shifts he takes, the shifts he cannot. Before he
-- accepts the job, and for new times or shifts added after. What he does not take, opens at the supplier, not at
-- the company (J12 5). Accepting the job itself is respond_to_booking: his shifts still waiting are then taken.
create or replace function answer_crew_job_shifts(p_actor uuid, p_booking uuid, p_accept uuid[], p_decline uuid[])
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  b bookings;
  r crew_requests;
  s crew_request_slots;
  named boolean := false;
  ids uuid[] := '{}';
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into b from bookings where id = p_booking for update;
  if not found or b.crew_request_id is null or b.worker_profile_id is distinct from p_actor then
    return jsonb_build_object('code', 'not_allowed');
  end if;
  if b.state not in ('sent', 'accepted') then return jsonb_build_object('code', 'wrong_state'); end if;
  select * into r from crew_requests where id = b.crew_request_id;
  if exists (select 1 from unnest(coalesce(p_accept, '{}') || coalesce(p_decline, '{}')) x
              where not exists (select 1 from crew_request_slots cs where cs.booking_id = b.id and cs.shift_id = x
                                  and cs.state = 'worker' and cs.worker_state in ('pending', 'awaiting_times')))
     or exists (select 1 from unnest(coalesce(p_accept, '{}')) x where x = any(coalesce(p_decline, '{}')))
     or cardinality(coalesce(p_accept, '{}') || coalesce(p_decline, '{}')) = 0 then
    return jsonb_build_object('code', 'invalid');
  end if;
  for s in select * from crew_request_slots where booking_id = b.id and state = 'worker'
             and (shift_id = any(coalesce(p_accept, '{}')) or shift_id = any(coalesce(p_decline, '{}'))) for update loop
    if s.shift_id = any(coalesce(p_accept, '{}')) then
      update crew_request_slots set worker_state = 'accepted', updated_at = now() where id = s.id;
    else
      update crew_request_slots set state = 'open', booking_id = null, worker_state = null, crew_member_id = null,
             last_booking_id = b.id, updated_at = now() where id = s.id;
    end if;
    perform crew_sync(s.id);
    if crew_slot_profile(s.id) is not null then named := true; end if;
  end loop;
  if cardinality(coalesce(p_decline, '{}')) > 0 then
    ids := notify_many(org_managers(r.supplier_org_id), r.supplier_org_id, 'shift_times_declined', 'bookings', b.id, null);
  end if;
  if named then ids := ids || crew_names_given(r.id); end if;
  perform crew_request_settle(r.id);
  return jsonb_build_object('code', 'ok', 'notificationIds', to_jsonb(ids));
end $$;

-- His job follows the slots: accepted takes the shifts still waiting (and the company sees his name); declined or
-- cancelled opens them at the supplier. One trigger, so respond_to_booking and cancelling stay as they are.
create or replace function crew_job_follow()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  s crew_request_slots;
  named boolean := false;
begin
  if new.state = 'accepted' then
    for s in select * from crew_request_slots where booking_id = new.id and state = 'worker' loop
      update crew_request_slots set worker_state = 'accepted', updated_at = now() where id = s.id and worker_state = 'pending';
      perform crew_sync(s.id);
      if crew_slot_profile(s.id) is not null then named := true; end if;
    end loop;
    if named then perform crew_names_given(new.crew_request_id); end if;
  elsif new.state in ('declined', 'cancelled') then
    for s in select * from crew_request_slots where booking_id = new.id loop
      if s.state = 'worker' then
        update crew_request_slots set state = 'open', booking_id = null, worker_state = null, crew_member_id = null,
               last_booking_id = new.id, updated_at = now() where id = s.id;
        perform crew_sync(s.id);
      else
        update crew_request_slots set booking_id = null, updated_at = now() where id = s.id;
      end if;
    end loop;
  end if;
  perform crew_request_settle(new.crew_request_id);
  return new;
end $$;
create trigger crew_job_follow after update of state on bookings
  for each row when (new.crew_request_id is not null and old.state is distinct from new.state)
  execute function crew_job_follow();

-- ------------------------------------------------------------------ 11. the crew (J13)
-- Crewlid toevoegen from Eigen personeel (p_member) or the network (p_connection, also a kennismaking that still
-- waits: he is in the crew after accepting). No notification (J13 8).
create or replace function add_crew_member(p_actor uuid, p_org uuid, p_member uuid, p_connection uuid, p_roles uuid[])
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  cm crew_members;
  v_id uuid;
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  if not is_org_manager_as(p_actor, p_org) then return jsonb_build_object('code', 'not_allowed'); end if;
  if not crew_supply_open(p_org) then return jsonb_build_object('code', 'closed'); end if;
  if (p_member is null) = (p_connection is null)
     or exists (select 1 from unnest(coalesce(p_roles, '{}')) x
                 where not exists (select 1 from work_roles w where w.id = x and w.org_id = p_org and w.archived_at is null)) then
    return jsonb_build_object('code', 'invalid');
  end if;
  if p_member is not null and not exists (select 1 from org_members m where m.id = p_member and m.org_id = p_org and m.is_active) then
    return jsonb_build_object('code', 'not_member');
  end if;
  if p_connection is not null and not exists (select 1 from connections c where c.id = p_connection and c.hiring_org_id = p_org
                                                  and c.state in ('invited', 'active')) then
    return jsonb_build_object('code', 'not_member');
  end if;
  select * into cm from crew_members where (p_member is not null and org_member_id = p_member)
                                        or (p_connection is not null and connection_id = p_connection);
  if cm.id is not null and cm.removed_at is null then return jsonb_build_object('code', 'exists'); end if;
  if cm.id is not null then
    update crew_members set removed_at = null, removed_by = null, added_by = p_actor, added_at = now() where id = cm.id;
    v_id := cm.id;
  else
    insert into crew_members (org_id, org_member_id, connection_id, added_by) values (p_org, p_member, p_connection, p_actor)
    returning id into v_id;
  end if;
  if p_member is not null then
    insert into member_work_roles (org_id, org_member_id, work_role_id)
    select p_org, p_member, x from unnest(coalesce(p_roles, '{}')) x on conflict do nothing;
  else
    insert into crew_member_roles (crew_member_id, work_role_id)
    select v_id, x from unnest(coalesce(p_roles, '{}')) x on conflict do nothing;
  end if;
  return jsonb_build_object('code', 'ok', 'crewMemberId', v_id);
end $$;

-- Rollen kiezen: exactly these roles, and new ones with only a name (the rest later in H8). For someone in service
-- these are also his roles in Eigen personeel.
create or replace function set_crew_member_roles(p_actor uuid, p_crew_member uuid, p_roles uuid[], p_new_names text[] default '{}')
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  cm crew_members;
  v_roles uuid[] := coalesce(p_roles, '{}');
  n text;
  w uuid;
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into cm from crew_members where id = p_crew_member;
  if not found or not is_org_manager_as(p_actor, cm.org_id) then return jsonb_build_object('code', 'not_allowed'); end if;
  if not crew_supply_open(cm.org_id) then return jsonb_build_object('code', 'closed'); end if;
  if cm.removed_at is not null then return jsonb_build_object('code', 'not_crew'); end if;
  if exists (select 1 from unnest(v_roles) x
              where not exists (select 1 from work_roles r where r.id = x and r.org_id = cm.org_id and r.archived_at is null))
     or exists (select 1 from unnest(coalesce(p_new_names, '{}')) x where length(trim(x)) not between 1 and 80) then
    return jsonb_build_object('code', 'invalid');
  end if;
  foreach n in array coalesce(p_new_names, '{}') loop
    select id into w from work_roles where org_id = cm.org_id and is_listed and archived_at is null and lower(name) = lower(trim(n));
    if w is null then
      insert into work_roles (org_id, name, is_listed) values (cm.org_id, trim(n), true) returning id into w;
    end if;
    v_roles := v_roles || w;
    w := null;
  end loop;
  if cm.org_member_id is not null then
    delete from member_work_roles where org_member_id = cm.org_member_id and work_role_id <> all(v_roles);
    insert into member_work_roles (org_id, org_member_id, work_role_id)
    select cm.org_id, cm.org_member_id, x from unnest(v_roles) x on conflict do nothing;
  else
    delete from crew_member_roles where crew_member_id = cm.id and work_role_id <> all(v_roles);
    insert into crew_member_roles (crew_member_id, work_role_id) select cm.id, x from unnest(v_roles) x on conflict do nothing;
  end if;
  return jsonb_build_object('code', 'ok', 'roleIds', to_jsonb(array(select distinct x from unnest(v_roles) x)));
end $$;

-- Uit de crew halen. On a coming shift he stays until the supplier replaces him (the code names those slots).
-- p_revoke_access: the owner also takes away the access of someone with the role crew (H3).
create or replace function remove_crew_member(p_actor uuid, p_crew_member uuid, p_revoke_access boolean default false)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  cm crew_members;
  upcoming jsonb;
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into cm from crew_members where id = p_crew_member for update;
  if not found or not is_org_manager_as(p_actor, cm.org_id) then return jsonb_build_object('code', 'not_allowed'); end if;
  if cm.removed_at is not null then return jsonb_build_object('code', 'wrong_state'); end if;
  if coalesce(p_revoke_access, false)
     and not (exists (select 1 from org_members m where m.org_id = cm.org_id and m.profile_id = p_actor and m.is_active and m.role = 'owner')
              and exists (select 1 from org_members m where m.id = cm.org_member_id and m.role = 'crew' and m.is_active)) then
    return jsonb_build_object('code', 'not_allowed');
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('slotId', s.id, 'requestId', s.crew_request_id, 'shiftId', sh.id, 'day', sh.day,
                                               'startsAt', sh.starts_at, 'endsAt', sh.ends_at) order by sh.starts_at), '[]')
    into upcoming
    from crew_request_slots s join shifts sh on sh.id = s.shift_id
   where s.crew_member_id = cm.id and s.state in ('member', 'worker') and sh.starts_at > now() and sh.removed_at is null;
  update crew_members set removed_at = now(), removed_by = p_actor where id = cm.id;
  if coalesce(p_revoke_access, false) then
    update org_members set is_active = false, updated_at = now() where id = cm.org_member_id;
  end if;
  return jsonb_build_object('code', 'ok', 'upcoming', upcoming);
end $$;

-- Someone with the role crew is in the crew by himself; without access he goes out of it and his coming slots open
-- at the supplier.
create or replace function crew_member_follow_member()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  s crew_request_slots;
begin
  if new.is_active and new.role = 'crew' then
    insert into crew_members (org_id, org_member_id, added_by)
    values (new.org_id, new.id, nullif(current_setting('kordis.actor_id', true), '')::uuid)
    on conflict (org_member_id) where org_member_id is not null
    do update set removed_at = null, removed_by = null where crew_members.removed_at is not null;
  end if;
  if not new.is_active then
    update crew_members set removed_at = now() where org_member_id = new.id and removed_at is null;
    for s in select cs.* from crew_request_slots cs join shifts sh on sh.id = cs.shift_id
              where cs.org_member_id = new.id and cs.state = 'member' and sh.starts_at > now() loop
      update crew_request_slots set state = 'open', org_member_id = null, crew_member_id = null, updated_at = now() where id = s.id;
      perform crew_sync(s.id);
      perform crew_request_settle(s.crew_request_id);
    end loop;
  end if;
  return new;
end $$;
create trigger crew_member_follow_member after insert or update of role, is_active on org_members
  for each row execute function crew_member_follow_member();

-- A relation with a zzp'er that ends takes him out of the crew; his jobs stay as they are (J13 5).
create or replace function crew_member_follow_connection()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update crew_members set removed_at = now() where connection_id = new.id and removed_at is null;
  return new;
end $$;
create trigger crew_member_follow_connection after update of state on connections
  for each row when (new.state = 'ended' and old.state is distinct from new.state)
  execute function crew_member_follow_connection();

-- ------------------------------------------------------------------ 12. inviting a crewlid (J13, D1, H3)
-- Copied from 0015 and extended: the owner invites with any role but owner; a planner only with the role crew
-- (E00 1). The roles of the person (Onze rollen) go along in the token and hold after accepting.
drop function if exists create_org_invite(uuid, uuid, text, org_role, text);
create function create_org_invite(
  p_actor uuid, p_org uuid, p_email text, p_role org_role, p_token_hash text, p_work_roles uuid[] default null,
  out code text, out token_id uuid, out org_name text, out inviter_name text, out expires_at timestamptz
)
language plpgsql security definer set search_path = public as $$
declare
  address text := lower(trim(p_email));
begin
  if not exists (select 1 from org_members
                  where org_id = p_org and profile_id = p_actor and is_active
                    and (role = 'owner' or (role = 'planner' and p_role = 'crew'))) then
    code := 'not_found'; return;
  end if;
  if p_role = 'owner' then code := 'invalid_input'; return; end if;
  if exists (select 1 from unnest(coalesce(p_work_roles, '{}')) x
              where not exists (select 1 from work_roles w where w.id = x and w.org_id = p_org and w.archived_at is null)) then
    code := 'invalid_input'; return;
  end if;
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
  values ('org_invite', p_token_hash, p_org, address,
          jsonb_build_object('role', p_role)
            || case when cardinality(coalesce(p_work_roles, '{}')) > 0
                    then jsonb_build_object('workRoles', to_jsonb(p_work_roles)) else '{}'::jsonb end,
          expires_at, p_actor)
  returning id into token_id;
  select name into org_name from organizations where id = p_org;
  select trim(first_name || ' ' || last_name) into inviter_name from profiles where id = p_actor;
  code := 'ok';
end $$;

-- Copied from 0015 and extended: the roles of the invitation are his after accepting; with the role crew he is in
-- the crew (the trigger on org_members).
create or replace function accept_org_invite(
  p_token_hash text, p_user_id uuid, p_first_name text, p_last_name text,
  out code text, out member_org uuid
)
language plpgsql security definer set search_path = public, auth as $$
declare
  found record;
  t access_tokens;
  address text;
  v_member uuid;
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
                joined_at = excluded.joined_at, updated_at = now()
  returning id into v_member;
  insert into member_work_roles (org_id, org_member_id, work_role_id)
  select t.org_id, v_member, w.id
    from jsonb_array_elements_text(coalesce(t.payload -> 'workRoles', '[]')) x
    join work_roles w on w.id = x::uuid and w.org_id = t.org_id and w.archived_at is null
  on conflict do nothing;
  update access_tokens set used_at = now() where id = t.id;
  code := 'ok';
  member_org := t.org_id;
end $$;

-- ------------------------------------------------------------------ 13. the job of a zzp'er under a request
-- Copied from 0056 and extended with p_crew_request: the supplier makes the job of a zzp'er under a request of a
-- company (J12, E6 10). The hiring side is the supplier, the days lie in those of the request, p_roles are the
-- roles of the company in the request (each becomes the linked role of the supplier on the project, with the
-- required certificates of the company), and leiding en toezicht is asked as in a chain.
drop function if exists save_booking_draft(uuid, uuid, uuid, text, text, uuid[], date, date, timestamptz, text, uuid, jsonb, text, uuid, text, jsonb);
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
  p_crew_request uuid default null,
  out code text, out field text, out booking_id uuid
)
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  p projects;
  b bookings;
  parent bookings;
  req crew_requests;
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
  v_roles uuid[] := coalesce(p_roles, '{}');
  mapped uuid;
  v_role uuid;
begin
  select * into p from projects where id = p_project;
  if p.id is null or p.archived_at is not null then code := 'not_found'; return; end if;
  if p_crew_request is not null then
    -- Under a crew request: the supplier hires, within the days of the request.
    if p_parent is not null then code := 'invalid_input'; field := 'parent'; return; end if;
    select * into req from crew_requests where id = p_crew_request and project_id = p.id;
    if req.id is null or req.state in ('declined', 'cancelled')
       or not has_org_role(req.supplier_org_id, array['owner', 'planner']::org_role[]) then
      code := 'not_found'; return;
    end if;
    if not crew_supply_open(req.supplier_org_id) then code := 'cannot_hire'; return; end if;
    hiring := req.supplier_org_id;
    select min(sh.day), max(sh.day) into low, high
      from crew_request_slots cs join shifts sh on sh.id = cs.shift_id
     where cs.crew_request_id = req.id and cs.state <> 'withdrawn';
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
    v_roles := '{}';
    foreach v_role in array coalesce(p_roles, '{}') loop
      mapped := crew_supplier_role(req.id, v_role);
      if mapped is null then code := 'invalid_input'; field := 'roles'; return; end if;
      v_roles := v_roles || mapped;
    end loop;
  elsif p_parent is null then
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
       and x.parent_booking_id is not distinct from p_parent
       and x.crew_request_id is not distinct from p_crew_request;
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
  if exists (select 1 from unnest(v_roles) r
              where not exists (select 1 from project_roles pr where pr.id = r and pr.project_id = p.id
                                  and pr.hiring_org_id = hiring and pr.archived_at is null)) then
    code := 'invalid_input'; field := 'roles'; return;
  end if;
  select array_agg(distinct pr.work_country_code::text) into countries
    from project_roles pr where pr.id = any (v_roles);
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
                          parent_booking_id, chain_kind, supervision, supervision_checks, crew_request_id)
    values (p.id, hiring, worker, conn, inv_email, inv_name, p_starts, p_ends, country, set_id, agreement,
            p_deadline, nullif(trim(coalesce(p_message, '')), ''),
            case when agreement is not null and p_terms is not null then nullif(trim(p_terms_note), '') end,
            p_parent, case when p_parent is null and p_crew_request is null then 'direct' else 'subcontract' end::chain_kind,
            p_supervision, checks, p_crew_request)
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
    delete from booking_roles where booking_roles.booking_id = b.id and project_role_id <> all (v_roles);
  end if;
  insert into booking_roles (booking_id, project_role_id)
  select save_booking_draft.booking_id, r from unnest(v_roles) r
  on conflict do nothing;
  code := 'ok';
end $$;
revoke execute on function save_booking_draft(uuid, uuid, uuid, text, text, uuid[], date, date, timestamptz, text, uuid, jsonb, text, uuid, text, jsonb, uuid) from public, anon;
grant execute on function save_booking_draft(uuid, uuid, uuid, text, text, uuid[], date, date, timestamptz, text, uuid, jsonb, text, uuid, text, jsonb, uuid) to authenticated;

-- send_booking_invite also refuses a job under a crew request unless create_sub_booking asks.
do $$
declare
  src text;
  old text := '(b.parent_booking_id is not null
         and current_setting(''kordis.sub_booking'', true) is distinct from b.id::text)';
begin
  select pg_get_functiondef('send_booking_invite(uuid, uuid, text)'::regprocedure) into src;
  if position(old in src) = 0 then raise exception 'send_booking_invite changed'; end if;
  src := replace(src, old,
    '((b.parent_booking_id is not null or b.crew_request_id is not null)
         and current_setting(''kordis.sub_booking'', true) is distinct from b.id::text)');
  execute src;
end $$;

-- Copied from 0056 and extended: create-sub-booking also sends the job of a zzp'er under a crew request. The
-- request still runs, the supplier has Crew leveren aan, the days lie in the request, leiding en toezicht is
-- answered, and the job stands on at least one slot.
create or replace function create_sub_booking(p_actor uuid, p_booking uuid, p_token_hash text,
  out code text, out field text, out email text, out recipient_name text, out recipient_profile uuid,
  out org_name text, out inviter_name text, out project_name text,
  out starts_on date, out ends_on date, out response_deadline timestamptz)
language plpgsql security definer set search_path = public as $$
declare
  b bookings;
  parent bookings;
  req crew_requests;
  low date;
  high date;
  r record;
begin
  select * into b from bookings where id = p_booking;
  if b.id is null or (b.parent_booking_id is null and b.crew_request_id is null) or b.state <> 'draft' then
    code := 'not_found'; return;
  end if;
  if not exists (select 1 from org_members m where m.org_id = b.hiring_org_id and m.profile_id = p_actor
                   and m.is_active and m.role in ('owner', 'planner')) then
    code := 'not_found'; return;
  end if;
  if b.crew_request_id is not null then
    select * into req from crew_requests where id = b.crew_request_id;
    if req.state in ('declined', 'cancelled') or req.supplier_org_id <> b.hiring_org_id or req.project_id <> b.project_id then
      code := 'not_found'; return;
    end if;
    if not crew_supply_open(b.hiring_org_id) then code := 'cannot_hire'; return; end if;
    select min(sh.day), max(sh.day) into low, high
      from crew_request_slots cs join shifts sh on sh.id = cs.shift_id
     where cs.crew_request_id = req.id and cs.state <> 'withdrawn';
    if b.starts_on < low or b.ends_on > high then code := 'invalid_input'; field := 'dates'; return; end if;
    if not exists (select 1 from crew_request_slots cs where cs.booking_id = b.id and cs.state = 'worker') then
      code := 'invalid_input'; field := 'shifts'; return;
    end if;
  else
    select * into parent from bookings where id = b.parent_booking_id;
    if parent.state <> 'accepted' or parent.project_id <> b.project_id or parent.worker_org_id is distinct from b.hiring_org_id then
      code := 'not_found'; return;
    end if;
    if b.starts_on < parent.starts_on or b.ends_on > parent.ends_on then code := 'invalid_input'; field := 'dates'; return; end if;
  end if;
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

-- ------------------------------------------------------------------ 14. reading
-- Team (J2): the price per role for a slot at a supplier, for owner and planner only (a project lead sees no price).
create or replace function crew_agreement_price(p_connection uuid, p_role uuid, p_day date)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  sc supplier_connections;
  a crew_agreements;
  cr crew_agreement_rates;
begin
  select * into sc from supplier_connections where id = p_connection;
  if not found or not has_org_role(sc.hiring_org_id, array['owner', 'planner']::org_role[]) then return null; end if;
  a := crew_agreement_on(sc.id, p_day);
  if a.id is null then return null; end if;
  select x.* into cr from crew_agreement_rates x join project_roles pr on pr.work_role_id = x.work_role_id
   where x.agreement_id = a.id and pr.id = p_role and pr.hiring_org_id = sc.hiring_org_id;
  if cr.agreement_id is null then return null; end if;
  return jsonb_build_object('agreementId', a.id, 'rateCents', cr.rate_cents, 'rateUnit', cr.rate_unit,
                            'hoursPerDay', cr.hours_per_day, 'surcharges', crew_agreement_surcharges(a));
end $$;

-- Afspraken met crew-leveranciers (J10): the relations of the business on both tabs, with the word of the agreement.
-- The word of the agreement of a relation for a side (J10 3): in gesprek with whom the proposal lies, upcoming,
-- confirmed, ending in its last month, expired, or none.
create or replace function crew_agreement_word(p_connection uuid, p_side text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  a crew_agreements;
begin
  select * into a from crew_agreements where supplier_connection_id = p_connection and state = 'proposed';
  if a.id is not null then
    return jsonb_build_object('id', a.id, 'word', 'proposed', 'proposedAt', a.proposed_at,
                              'ball', case when crew_agreement_turn(a.id) = p_side then 'other' else 'you' end);
  end if;
  a := crew_agreement_on(p_connection, current_date);
  if a.id is not null then
    return jsonb_build_object('id', a.id, 'word', case when crew_agreement_last_day(a) - current_date <= 30 then 'ending' else 'confirmed' end,
                              'lastDay', crew_agreement_last_day(a),
                              'roles', (select count(*) from crew_agreement_rates cr where cr.agreement_id = a.id));
  end if;
  select * into a from crew_agreements where supplier_connection_id = p_connection and state = 'confirmed'
     and valid_from > current_date and (ended_from is null or ended_from > valid_from) order by valid_from limit 1;
  if a.id is not null then
    return jsonb_build_object('id', a.id, 'word', 'upcoming', 'validFrom', a.valid_from,
                              'roles', (select count(*) from crew_agreement_rates cr where cr.agreement_id = a.id));
  end if;
  select * into a from crew_agreements where supplier_connection_id = p_connection and state = 'confirmed'
   order by valid_from desc limit 1;
  if a.id is not null then
    return jsonb_build_object('id', a.id, 'word', 'expired', 'lastDay', crew_agreement_last_day(a));
  end if;
  return jsonb_build_object('word', 'none');
end $$;

-- Afspraken met crew-leveranciers (J10): the relations of the business on both tabs, with the word of the agreement.
create or replace function supplier_overview(p_org uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not has_org_role(p_org, array['owner', 'planner']::org_role[]) then return null; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object(
      'id', sc.id, 'side', x.side, 'state', sc.state, 'otherOrgId', x.other,
      'name', coalesce(org_display_name(x.other), sc.invite_name),
      'city', (select o.city from organizations o where o.id = x.other),
      'inviteEmail', case when x.side = 'hiring_org' and sc.state = 'invited' then sc.invite_email end,
      'createdAt', sc.created_at, 'acceptedAt', sc.accepted_at, 'endedAt', sc.ended_at,
      'endedByName', person_name(sc.ended_by),
      'agreement', crew_agreement_word(sc.id, x.side),
      'lastRequestAt', (select max(r.sent_at) from crew_requests r where r.supplier_connection_id = sc.id))
      order by coalesce(org_display_name(x.other), sc.invite_name)), '[]')
    from supplier_connections sc
    cross join lateral (select case when sc.hiring_org_id = p_org then 'hiring_org' else 'supplier' end as side,
                               case when sc.hiring_org_id = p_org then sc.supplier_org_id else sc.hiring_org_id end as other) x
   where sc.hiring_org_id = p_org or sc.supplier_org_id = p_org);
end $$;

-- An agreement (the panel of J10): the period, per role the name, the required certificates and the price, the
-- surcharges, the note, who proposed what and when, and the earlier agreements of the relation.
create or replace function crew_agreement_detail(p_agreement uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  a crew_agreements;
begin
  select * into a from crew_agreements where id = p_agreement;
  if not found or not manages_supplier_connection(a.supplier_connection_id) then return null; end if;
  return jsonb_build_object(
    'id', a.id, 'connectionId', a.supplier_connection_id, 'state', a.state, 'validFrom', a.valid_from,
    'validUntil', a.valid_until, 'lastDay', crew_agreement_last_day(a), 'supersedesId', a.supersedes_id, 'note', a.note,
    'surcharges', crew_agreement_surcharges(a), 'turn', crew_agreement_turn(a.id),
    'confirmedAt', a.confirmed_at, 'confirmedByName', person_name(a.confirmed_by),
    'answeredAt', a.answered_at, 'answeredByName', person_name(a.answered_by),
    'endedFrom', a.ended_from, 'endedAt', a.ended_at, 'endedByName', person_name(a.ended_by),
    'rates', (select coalesce(jsonb_agg(jsonb_build_object(
                'workRoleId', w.id, 'name', w.name, 'archived', w.archived_at is not null,
                'certificates', (select coalesce(jsonb_agg(jsonb_build_object('typeKey', c.type_key, 'customName', c.custom_name)), '[]')
                                   from work_role_certificates c where c.work_role_id = w.id),
                'rateCents', cr.rate_cents, 'rateUnit', cr.rate_unit, 'hoursPerDay', cr.hours_per_day) order by w.name), '[]')
                from crew_agreement_rates cr join work_roles w on w.id = cr.work_role_id where cr.agreement_id = a.id),
    'proposals', (select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'side', p.side, 'byName', person_name(p.proposed_by),
                    'at', p.created_at, 'proposal', p.proposal) order by p.created_at), '[]')
                    from crew_agreement_proposals p where p.agreement_id = a.id),
    'earlier', (select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'state', x.state, 'validFrom', x.valid_from,
                  'lastDay', crew_agreement_last_day(x)) order by x.valid_from desc), '[]')
                  from crew_agreements x where x.supplier_connection_id = a.supplier_connection_id and x.id <> a.id
                   and x.state = 'confirmed'));
end $$;

-- Team (J2): per crew slot of the project only what the company may see, the name and whether a required
-- certificate is missing, and the requests with their supplier. Never a price, the kind of crewlid or a dossier.
create or replace function crew_request_names(p_project uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not can_manage_project(p_project) then return null; end if;
  return jsonb_build_object(
    'requests', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', r.id, 'supplierConnectionId', r.supplier_connection_id, 'supplierName', org_display_name(r.supplier_org_id),
        'state', r.state, 'sentAt', r.sent_at, 'sentByName', person_name(r.sent_by),
        'declinedAt', r.declined_at, 'cancelledAt', r.cancelled_at, 'namesGivenAt', r.names_given_at,
        'message', r.decline_message) order by r.sent_at), '[]')
       from crew_requests r where r.project_id = p_project),
    'slots', (select coalesce(jsonb_agg(jsonb_build_object(
        'assignmentId', a.id, 'requestId', s.crew_request_id, 'shiftId', a.shift_id, 'roleId', a.project_role_id,
        'state', assignment_state(a), 'name', crew_assignment_name(s.id), 'missing', crew_assignment_missing(s.id))
        order by a.shift_id, a.created_at), '[]')
       from shift_assignments a join crew_request_slots s on s.id = a.crew_request_slot_id
       join shifts sh on sh.id = a.shift_id
      where sh.project_id = p_project and sh.removed_at is null));
end $$;

-- How far a request is, at the supplier (J11 3).
create or replace function crew_request_word(r crew_requests)
returns text language sql stable security definer set search_path = public as $$
  select case
    when r.state::text in ('declined', 'cancelled') then r.state::text
    when r.state = 'assigned' then 'answered'
    when (select min(sh.starts_at) from crew_request_slots s join shifts sh on sh.id = s.shift_id
           where s.crew_request_id = r.id) <= now()
         and not exists (select 1 from crew_request_slots s where s.crew_request_id = r.id and s.state in ('member', 'worker'))
      then 'expired'
    when exists (select 1 from crew_request_slots s where s.crew_request_id = r.id and s.state in ('member', 'worker', 'unavailable'))
      then 'busy'
    else r.state::text end
$$;

-- Aanvragen (J11): the inbox of the supplier, without a price.
create or replace function crew_requests_for_supplier(p_org uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not has_org_role(p_org, array['owner', 'planner']::org_role[]) then return null; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object(
      'id', r.id, 'clientOrgId', r.hiring_org_id, 'clientName', org_display_name(r.hiring_org_id),
      'projectName', p.name, 'projectCity', p.city,
      'firstDay', (select min(sh.day) from crew_request_slots s join shifts sh on sh.id = s.shift_id where s.crew_request_id = r.id),
      'lastDay', (select max(sh.day) from crew_request_slots s join shifts sh on sh.id = s.shift_id where s.crew_request_id = r.id),
      'shifts', (select count(distinct s.shift_id) from crew_request_slots s where s.crew_request_id = r.id),
      'asked', (select coalesce(jsonb_agg(jsonb_build_object('role', q.name, 'count', q.n) order by q.name), '[]')
                  from (select pr.name, count(*) n from crew_request_slots s join project_roles pr on pr.id = s.project_role_id
                         where s.crew_request_id = r.id and s.state <> 'withdrawn' group by pr.name) q),
      'word', crew_request_word(r),
      'filled', (select count(*) from crew_request_slots s where s.crew_request_id = r.id
                   and (s.state in ('member', 'unavailable') or (s.state = 'worker' and s.worker_state = 'accepted'))),
      'total', (select count(*) from crew_request_slots s where s.crew_request_id = r.id and s.state <> 'withdrawn'),
      'changed', exists (select 1 from crew_request_slots s join shift_assignments a on a.crew_request_slot_id = s.id
                          where s.crew_request_id = r.id and a.state = 'crew_change'),
      'waiting', jsonb_build_object(
         'new', r.state = 'new',
         'changed', exists (select 1 from crew_request_slots s join shift_assignments a on a.crew_request_slot_id = s.id
                             where s.crew_request_id = r.id and a.state = 'crew_change'),
         'signedOff', exists (select 1 from crew_request_slots s join shift_assignments a on a.crew_request_slot_id = s.id
                               where s.crew_request_id = r.id and a.state = 'signed_off'),
         'declined', exists (select 1 from crew_request_slots s where s.crew_request_id = r.id and s.state = 'open'
                               and s.last_booking_id is not null),
         'cancelled', exists (select 1 from crew_request_slots s where s.crew_request_id = r.id and s.state = 'withdrawn'
                                and s.booking_id is not null)),
      'hasAgreement', r.agreement_id is not null, 'receivedAt', r.sent_at)
      order by r.sent_at desc), '[]')
    from crew_requests r join projects p on p.id = r.project_id
   where r.supplier_org_id = p_org);
end $$;

-- A request at the supplier (J12): what is asked per shift and role, with the role of the supplier that goes with
-- it, the price of the request, and per slot who stands on it with what only the supplier sees.
create or replace function crew_request_detail(p_request uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  r crew_requests;
  p projects;
begin
  select * into r from crew_requests where id = p_request;
  if not found or not has_org_role(r.supplier_org_id, array['owner', 'planner']::org_role[]) then return null; end if;
  select * into p from projects where id = r.project_id;
  return jsonb_build_object(
    'id', r.id, 'clientOrgId', r.hiring_org_id, 'clientName', org_display_name(r.hiring_org_id),
    'project', jsonb_build_object('id', p.id, 'name', p.name, 'city', p.city, 'startsOn', p.starts_on, 'endsOn', p.ends_on),
    'sentByName', person_name(r.sent_by), 'sentAt', r.sent_at, 'state', r.state, 'word', crew_request_word(r),
    'message', r.message, 'open', crew_supply_open(r.supplier_org_id),
    'declinedAt', r.declined_at, 'declinedByName', person_name(r.declined_by), 'declineMessage', r.decline_message,
    'cancelledAt', r.cancelled_at, 'cancelledByName', person_name(r.cancelled_by),
    'agreement', case when r.agreement_id is not null then jsonb_build_object('id', r.agreement_id, 'surcharges', r.surcharges) end,
    'roles', (select coalesce(jsonb_agg(jsonb_build_object(
        'roleId', pr.id, 'name', pr.name, 'clientWorkRoleId', pr.work_role_id,
        'certificates', (select coalesce(jsonb_agg(jsonb_build_object('typeKey', c.type_key, 'customName', c.custom_name)), '[]')
                           from project_role_certificates c where c.project_role_id = pr.id),
        'yourRoleId', coalesce((select l.supplier_work_role_id from crew_role_links l
                                 where l.supplier_org_id = r.supplier_org_id and l.client_work_role_id = pr.work_role_id),
                               (select w.id from work_roles w where w.org_id = r.supplier_org_id and w.is_listed
                                  and w.archived_at is null and lower(w.name) = lower(pr.name) limit 1)),
        'linked', exists (select 1 from crew_role_links l where l.supplier_org_id = r.supplier_org_id
                            and l.client_work_role_id = pr.work_role_id)) order by pr.name), '[]')
       from project_roles pr where pr.id in (select s.project_role_id from crew_request_slots s where s.crew_request_id = r.id)),
    'shifts', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', sh.id, 'day', sh.day, 'name', sh.name, 'startsAt', sh.starts_at, 'endsAt', sh.ends_at,
        'started', sh.starts_at <= now(), 'removed', sh.removed_at is not null,
        'slots', (select coalesce(jsonb_agg(jsonb_build_object(
            'id', s.id, 'roleId', s.project_role_id, 'state', s.state, 'companyState', assignment_state(a),
            'kind', case when s.state = 'member' then 'employee' when s.booking_id is not null then 'worker' end,
            'crewMemberId', s.crew_member_id,
            'name', coalesce(person_name((select m.profile_id from org_members m where m.id = s.org_member_id)),
                             (select coalesce(person_name(b.worker_profile_id), b.invite_name) from bookings b where b.id = s.booking_id)),
            'bookingId', s.booking_id, 'bookingState', (select b.state from bookings b where b.id = s.booking_id),
            'workerState', s.worker_state, 'message', s.message,
            'lastBookingId', s.last_booking_id,
            'lastName', (select coalesce(person_name(b.worker_profile_id), b.invite_name) from bookings b where b.id = s.last_booking_id),
            'rateCents', s.rate_cents, 'rateUnit', s.rate_unit, 'hoursPerDay', s.hours_per_day,
            'missing', (select case when x.who is not null and can_read_passport(x.who)
                                    then crew_missing_required(x.who, s.project_role_id, sh.day) end
                          from (select coalesce((select m.profile_id from org_members m where m.id = s.org_member_id),
                                                (select b.worker_profile_id from bookings b where b.id = s.booking_id)) as who) x),
            'clash', case when s.state in ('member', 'worker') then
                       crew_shift_answer(coalesce((select m.profile_id from org_members m where m.id = s.org_member_id),
                                                  (select b.worker_profile_id from bookings b where b.id = s.booking_id)),
                                         s.state = 'worker', sh.id, r.supplier_org_id) -> 'clash' end)
            order by s.project_role_id, s.id), '[]')
            from crew_request_slots s left join shift_assignments a on a.crew_request_slot_id = s.id
           where s.crew_request_id = r.id and s.shift_id = sh.id)) order by sh.starts_at), '[]')
       from shifts sh where sh.id in (select s.shift_id from crew_request_slots s where s.crew_request_id = r.id)));
end $$;

-- Openen in J12 marks a new request as Bekeken (J11 4), and gives what the page shows.
create or replace function view_crew_request(p_request uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  update crew_requests set state = 'viewed', viewed_at = now(), updated_at = now()
   where id = p_request and state = 'new' and has_org_role(supplier_org_id, array['owner', 'planner']::org_role[]);
  return crew_request_detail(p_request);
end $$;

-- The panel Wie (J12 4): per crewlid his roles, whether he has the role that goes with the slots, his
-- certificates against the required ones of the company (Niet gedeeld when he does not share), and per chosen
-- shift whether he can. On name; Kordis puts nobody first.
create or replace function crew_candidates(p_request uuid, p_slots uuid[])
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  r crew_requests;
begin
  select * into r from crew_requests where id = p_request;
  if not found or not has_org_role(r.supplier_org_id, array['owner', 'planner']::org_role[])
     or exists (select 1 from unnest(coalesce(p_slots, '{}')) x
                 where not exists (select 1 from crew_request_slots s where s.id = x and s.crew_request_id = r.id))
     or cardinality(coalesce(p_slots, '{}')) > 500 then
    return null;
  end if;
  return (select coalesce(jsonb_agg(jsonb_build_object(
      'id', cm.id, 'kind', case when cm.org_member_id is not null then 'employee' else 'worker' end,
      'name', person_name(x.who), 'businessName', case when cm.connection_id is not null then org_display_name(c.worker_org_id) end,
      'invited', cm.connection_id is not null and c.state = 'invited',
      'connectionId', cm.connection_id,
      'roles', (select coalesce(jsonb_agg(jsonb_build_object('id', w.id, 'name', w.name) order by w.name), '[]')
                  from work_roles w where w.id = any(x.roles)),
      'hasRole', exists (select 1 from crew_request_slots s join project_roles pr on pr.id = s.project_role_id
                          where s.id = any(p_slots)
                            and coalesce((select l.supplier_work_role_id from crew_role_links l
                                           where l.supplier_org_id = r.supplier_org_id and l.client_work_role_id = pr.work_role_id),
                                         (select w.id from work_roles w where w.org_id = r.supplier_org_id and w.is_listed
                                            and w.archived_at is null and lower(w.name) = lower(pr.name) limit 1))
                                = any(x.roles)),
      'certificates', case when x.who is null or not can_read_passport(x.who) then jsonb_build_object('shared', false)
        else jsonb_build_object('shared', true,
          'missing', (select coalesce(jsonb_agg(distinct prc.type_key), '[]')
                        from crew_request_slots s join shifts sh on sh.id = s.shift_id
                        join project_role_certificates prc on prc.project_role_id = s.project_role_id and prc.type_key <> 'other'
                       where s.id = any(p_slots)
                         and not exists (select 1 from profile_certificates pc where pc.profile_id = x.who and pc.type_key = prc.type_key
                                           and pc.archived_at is null and (pc.valid_until is null or pc.valid_until >= sh.day))),
          'expiring', (select coalesce(jsonb_agg(distinct prc.type_key), '[]')
                        from crew_request_slots s join shifts sh on sh.id = s.shift_id
                        join project_role_certificates prc on prc.project_role_id = s.project_role_id and prc.type_key <> 'other'
                        join profile_certificates pc on pc.profile_id = x.who and pc.type_key = prc.type_key and pc.archived_at is null
                       where s.id = any(p_slots) and pc.valid_until is not null
                         and pc.valid_until between sh.day and sh.day + 30)) end,
      'availability', (select coalesce(jsonb_agg(jsonb_build_object('shiftId', q.shift_id)
                                                 || crew_shift_answer(x.who, cm.connection_id is not null, q.shift_id, r.supplier_org_id)), '[]')
                         from (select distinct s.shift_id from crew_request_slots s where s.id = any(p_slots)) q))
      order by person_name(x.who)), '[]')
    from crew_members cm
    left join connections c on c.id = cm.connection_id
    cross join lateral (select crew_member_profile(cm.id) as who,
                               array(select mw.work_role_id from member_work_roles mw where mw.org_member_id = cm.org_member_id
                                     union select cr.work_role_id from crew_member_roles cr where cr.crew_member_id = cm.id) as roles) x
   where cm.org_id = r.supplier_org_id and cm.removed_at is null);
end $$;

-- Mijn crew (J13): the crewleden on name, with roles, a sign for their certificates when they share, the next day
-- they stand on a request, and the invitations with the role crew that are open.
create or replace function crew_list(p_org uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not has_org_role(p_org, array['owner', 'planner']::org_role[]) then return null; end if;
  return jsonb_build_object(
    'open', crew_supply_open(p_org),
    'members', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', cm.id, 'kind', case when cm.org_member_id is not null then 'employee' else 'worker' end,
        'memberRole', (select m.role from org_members m where m.id = cm.org_member_id),
        'name', coalesce(person_name(crew_member_profile(cm.id)), c.invite_name),
        'email', case when c.state = 'invited' then coalesce(c.invite_email, (select pr.email from profiles pr where pr.id = c.worker_profile_id)) end,
        'businessName', case when cm.connection_id is not null then org_display_name(c.worker_org_id) end,
        'invited', cm.connection_id is not null and c.state = 'invited', 'invitedAt', case when c.state = 'invited' then c.created_at end,
        'roles', (select coalesce(jsonb_agg(jsonb_build_object('id', w.id, 'name', w.name) order by w.name), '[]')
                    from work_roles w where w.id in (select mw.work_role_id from member_work_roles mw where mw.org_member_id = cm.org_member_id
                                                     union select cr.work_role_id from crew_member_roles cr where cr.crew_member_id = cm.id)),
        'certificates', case when crew_member_profile(cm.id) is null or not can_read_passport(crew_member_profile(cm.id))
          then jsonb_build_object('shared', false)
          else jsonb_build_object('shared', true,
            'expired', exists (select 1 from profile_certificates pc where pc.profile_id = crew_member_profile(cm.id)
                                 and pc.archived_at is null and pc.valid_until < current_date),
            'expiring', exists (select 1 from profile_certificates pc where pc.profile_id = crew_member_profile(cm.id)
                                  and pc.archived_at is null and pc.valid_until between current_date and current_date + 30),
            'missing', exists (select 1 from work_role_certificates wc
                                where wc.type_key <> 'other'
                                  and wc.work_role_id in (select mw.work_role_id from member_work_roles mw where mw.org_member_id = cm.org_member_id
                                                          union select cr.work_role_id from crew_member_roles cr where cr.crew_member_id = cm.id)
                                  and not exists (select 1 from profile_certificates pc where pc.profile_id = crew_member_profile(cm.id)
                                                    and pc.type_key = wc.type_key and pc.archived_at is null
                                                    and (pc.valid_until is null or pc.valid_until >= current_date)))) end,
        'nextDay', (select min(sh.day) from crew_request_slots s join shifts sh on sh.id = s.shift_id
                     where s.crew_member_id = cm.id and s.state in ('member', 'worker') and sh.day >= current_date
                       and sh.removed_at is null),
        'addedAt', cm.added_at)
        order by coalesce(person_name(crew_member_profile(cm.id)), c.invite_name)), '[]')
       from crew_members cm left join connections c on c.id = cm.connection_id
      where cm.org_id = p_org and cm.removed_at is null),
    'invitations', (select coalesce(jsonb_agg(jsonb_build_object(
        'tokenId', t.id, 'email', t.email, 'sentAt', t.created_at, 'expiresAt', t.expires_at,
        'roles', (select coalesce(jsonb_agg(jsonb_build_object('id', w.id, 'name', w.name) order by w.name), '[]')
                    from work_roles w where w.id::text in (select jsonb_array_elements_text(coalesce(t.payload -> 'workRoles', '[]')))))
        order by t.created_at desc), '[]')
       from access_tokens t
      where t.purpose = 'org_invite' and t.org_id = p_org and t.payload ->> 'role' = 'crew'
        and t.used_at is null and t.revoked_at is null and t.expires_at > now()));
end $$;

-- Beschikbaarheid (J15) per crewlid per day: deployed when he stands on a request of this supplier or on an own
-- project of it, busy when something else is in the way (never why, never hours), can or unknown. A zzp'er who
-- filled in nothing can (you may ask him); someone in service without an own calendar is unknown.
create or replace function crew_availability(p_org uuid, p_from date, p_to date)
returns table (crew_member_id uuid, day date, answer text, request_id uuid, project_id uuid)
language plpgsql stable security definer set search_path = public as $$
declare
  cm record;
  d date;
  dep record;
  free boolean;
  busy boolean;
begin
  if not has_org_role(p_org, array['owner', 'planner']::org_role[]) or p_from is null or p_to is null
     or p_to < p_from or p_to - p_from > 62 then
    return;
  end if;
  for cm in select c.id, crew_member_profile(c.id) as who, c.connection_id is not null as is_worker,
                   (select x.state from connections x where x.id = c.connection_id) as conn_state
              from crew_members c where c.org_id = p_org and c.removed_at is null loop
    for d in select g::date from generate_series(p_from::timestamp, p_to::timestamp, interval '1 day') g loop
      crew_member_id := cm.id; day := d; request_id := null; project_id := null;
      if cm.who is null or cm.conn_state = 'invited' then answer := 'unknown'; return next; continue; end if;
      select s.crew_request_id as req, null::uuid as proj into dep
        from crew_request_slots s join shifts sh on sh.id = s.shift_id join crew_requests r on r.id = s.crew_request_id
       where r.supplier_org_id = p_org and s.crew_member_id = cm.id
         and (s.state = 'member' or (s.state = 'worker' and s.worker_state <> 'pending'))
         and sh.day = d and sh.removed_at is null limit 1;
      if dep.req is null then
        select null::uuid as req, sh.project_id as proj into dep
          from shift_assignments a join shifts sh on sh.id = a.shift_id
         where sh.org_id = p_org and sh.day = d and a.kind = 'employee' and a.state = 'planned'
           and assignment_profile(a) = cm.who limit 1;
      end if;
      if dep.req is not null or dep.proj is not null then
        answer := 'deployed'; request_id := dep.req; project_id := dep.proj; return next; dep := null; continue;
      end if;
      busy := exists (select 1 from shift_assignments a join shifts sh on sh.id = a.shift_id
                       where sh.day = d and assignment_profile(a) = cm.who and slot_holds(assignment_state(a)))
           or calendar_busy(cm.who, (d + time '00:00') at time zone 'Europe/Amsterdam', (d + 1 + time '00:00') at time zone 'Europe/Amsterdam');
      if busy then answer := 'busy'; return next; continue; end if;
      if cm.is_worker then
        select na.is_available into free from network_availability(cm.who, d, d) na;
        answer := case when free is false then 'busy' else 'can' end;
        free := null;
      else
        answer := 'unknown';
      end if;
      return next;
    end loop;
  end loop;
end $$;

-- Crewlid (J14): roles, certificates when he shares, the coming weeks, and where he stood at this supplier. Never
-- where he works elsewhere.
create or replace function crew_member_detail(p_crew_member uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  cm crew_members;
  who uuid;
  c connections;
begin
  select * into cm from crew_members where id = p_crew_member;
  if not found or not has_org_role(cm.org_id, array['owner', 'planner']::org_role[]) then return null; end if;
  who := crew_member_profile(cm.id);
  select * into c from connections where id = cm.connection_id;
  return jsonb_build_object(
    'id', cm.id, 'kind', case when cm.org_member_id is not null then 'employee' else 'worker' end,
    'name', coalesce(person_name(who), c.invite_name),
    'businessName', case when c.id is not null then org_display_name(c.worker_org_id) end,
    'phone', (select pr.phone from profiles pr where pr.id = who), 'email', coalesce((select pr.email from profiles pr where pr.id = who), c.invite_email),
    'invited', c.id is not null and c.state = 'invited',
    'addedAt', cm.added_at, 'removedAt', cm.removed_at,
    'roles', (select coalesce(jsonb_agg(jsonb_build_object('id', w.id, 'name', w.name,
                'certificates', (select coalesce(jsonb_agg(jsonb_build_object('typeKey', wc.type_key, 'customName', wc.custom_name)), '[]')
                                   from work_role_certificates wc where wc.work_role_id = w.id)) order by w.name), '[]')
                from work_roles w where w.id in (select mw.work_role_id from member_work_roles mw where mw.org_member_id = cm.org_member_id
                                                 union select cr.work_role_id from crew_member_roles cr where cr.crew_member_id = cm.id)),
    'certificates', case when who is null or not can_read_passport(who) then null else
      (select coalesce(jsonb_agg(jsonb_build_object('typeKey', pc.type_key, 'customName', pc.custom_name,
                 'validUntil', pc.valid_until, 'status', certificate_status(pc.valid_until))), '[]')
         from profile_certificates pc where pc.profile_id = who and pc.archived_at is null) end,
    'deployments', (select coalesce(jsonb_agg(jsonb_build_object(
        'slotId', s.id, 'requestId', r.id, 'clientName', org_display_name(r.hiring_org_id), 'projectName', p.name,
        'shiftId', sh.id, 'day', sh.day, 'startsAt', sh.starts_at, 'endsAt', sh.ends_at, 'roleName', pr.name,
        'slotState', s.state, 'companyState', (select assignment_state(a) from shift_assignments a where a.crew_request_slot_id = s.id),
        'bookingId', s.booking_id, 'bookingState', (select b.state from bookings b where b.id = s.booking_id))
        order by sh.starts_at desc), '[]')
       from crew_request_slots s join crew_requests r on r.id = s.crew_request_id join shifts sh on sh.id = s.shift_id
       join projects p on p.id = r.project_id join project_roles pr on pr.id = s.project_role_id
      where s.crew_member_id = cm.id),
    'hasAgreement', c.id is not null and exists (select 1 from standing_agreements sa where sa.connection_id = c.id and sa.state = 'signed'),
    'connectionId', cm.connection_id);
end $$;

-- The shifts of a job under a request, for the zzp'er (D2, F4) and the supplier: per shift his answer.
create or replace function crew_job_shifts(p_booking uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'slotId', s.id, 'shiftId', sh.id, 'day', sh.day, 'name', sh.name, 'startsAt', sh.starts_at, 'endsAt', sh.ends_at,
           'state', case when sh.removed_at is not null then 'removed' when s.state = 'withdrawn' then 'withdrawn' else s.worker_state end,
           'signedOff', (select a.state = 'signed_off' from shift_assignments a where a.crew_request_slot_id = s.id))
           order by sh.starts_at), '[]')
    from bookings b join crew_request_slots s on s.booking_id = b.id join shifts sh on sh.id = s.shift_id
   where b.id = p_booking and b.crew_request_id is not null
     and (b.worker_profile_id = auth.uid() or has_org_role(b.hiring_org_id, array['owner', 'planner']::org_role[]))
$$;

-- ------------------------------------------------------------------ 15. security per row
alter table supplier_connections enable row level security;
alter table crew_agreements enable row level security;
alter table crew_agreement_rates enable row level security;
alter table crew_agreement_proposals enable row level security;
alter table crew_members enable row level security;
alter table crew_member_roles enable row level security;
alter table crew_role_links enable row level security;
alter table crew_requests enable row level security;
alter table crew_request_slots enable row level security;

revoke insert, update, delete on supplier_connections, crew_agreements, crew_agreement_rates, crew_agreement_proposals,
  crew_members, crew_member_roles, crew_role_links, crew_requests, crew_request_slots from authenticated;
revoke all on supplier_connections, crew_agreements, crew_agreement_rates, crew_agreement_proposals,
  crew_members, crew_member_roles, crew_role_links, crew_requests, crew_request_slots from anon;

-- The relation and its agreements: owner and planner on both sides. Never the agreements of the supplier with others.
create policy supplier_connections_select on supplier_connections for select using (manages_supplier_connection(id));
create policy crew_agreements_select on crew_agreements for select using (manages_supplier_connection(supplier_connection_id));
create policy crew_agreement_rates_select on crew_agreement_rates for select using (manages_crew_agreement(agreement_id));
create policy crew_agreement_proposals_select on crew_agreement_proposals for select using (manages_crew_agreement(agreement_id));
-- A request: owner and planner of both businesses read the request; the slots (who stands on them, a member or a
-- job) only the supplier. The company reads its slots through crew_request_names.
create policy crew_requests_select on crew_requests for select using (
  has_org_role(hiring_org_id, array['owner', 'planner']::org_role[]) or has_org_role(supplier_org_id, array['owner', 'planner']::org_role[]));
create policy crew_request_slots_select on crew_request_slots for select using (supplies_crew_request(crew_request_id));
-- The crew and its roles: owner and planner of the supplier only.
create policy crew_members_select on crew_members for select using (has_org_role(org_id, array['owner', 'planner']::org_role[]));
create policy crew_member_roles_select on crew_member_roles for select using (manages_crew_member(crew_member_id));
create policy crew_role_links_select on crew_role_links for select using (has_org_role(supplier_org_id, array['owner', 'planner']::org_role[]));

-- ------------------------------------------------------------------ 16. who may call what
do $$
declare
  f text;
begin
  foreach f in array array[
    'crew_agreement_proposals_fixed()', 'crew_supply_open(uuid)', 'is_org_manager_as(uuid, uuid)', 'org_managers(uuid)',
    'supplier_side_of(uuid, supplier_connections)', 'manages_supplier_connection(uuid)', 'manages_crew_agreement(uuid)',
    'supplies_crew_request(uuid)', 'manages_crew_member(uuid)', 'crew_agreement_on(uuid, date)',
    'crew_agreement_last_day(crew_agreements)', 'crew_agreement_surcharges(crew_agreements)', 'crew_agreement_turn(uuid)',
    'crew_member_profile(uuid)', 'crew_slot_profile(uuid)', 'crew_sync(uuid)', 'crew_request_settle(uuid)',
    'crew_names_given(uuid)', 'notify_once(uuid[], uuid, text, text, uuid, uuid)', 'crew_slot_withdraw(uuid, uuid)',
    'crew_request_close_if_empty(uuid, uuid)', 'crew_missing_required(uuid, uuid, date)', 'crew_supplier_role(uuid, uuid)',
    'crew_shift_answer(uuid, boolean, uuid, uuid)',
    'create_supplier_invite(uuid, uuid, text, text, text)', 'accept_supplier_connection(uuid, uuid, uuid)',
    'end_supplier_connection(uuid, uuid)',
    'propose_crew_agreement(uuid, uuid, uuid, uuid, date, date, jsonb, jsonb, text)',
    'respond_to_crew_agreement(uuid, uuid, boolean)', 'end_crew_agreement(uuid, uuid, date)',
    'request_crew(uuid, uuid, jsonb, text)', 'withdraw_crew_slot(uuid, uuid)', 'withdraw_crew_request(uuid, uuid)',
    'set_crew_role_link(uuid, uuid, uuid, uuid)', 'assign_crew_member(uuid, uuid[], uuid, uuid)',
    'unassign_crew_slot(uuid, uuid[])', 'decline_crew_slots(uuid, uuid, uuid[], text)', 'decline_crew_request(uuid, uuid, text)',
    'respond_to_crew_shift_change(uuid, uuid, uuid)', 'answer_crew_job_shifts(uuid, uuid, uuid[], uuid[])',
    'crew_job_follow()', 'add_crew_member(uuid, uuid, uuid, uuid, uuid[])',
    'set_crew_member_roles(uuid, uuid, uuid[], text[])', 'remove_crew_member(uuid, uuid, boolean)',
    'crew_member_follow_member()', 'crew_member_follow_connection()',
    'create_org_invite(uuid, uuid, text, org_role, text, uuid[])', 'accept_org_invite(text, uuid, text, text)',
    'create_sub_booking(uuid, uuid, text)', 'send_booking_invite(uuid, uuid, text)',
    'assignment_profile(shift_assignments)', 'crew_assignment_name(uuid)', 'crew_assignment_missing(uuid)',
    'crew_assignment_changed(uuid, uuid)', 'crew_assignment_removed(uuid, uuid)', 'crew_assignment_signed_off(uuid, uuid)',
    'crew_agreement_price(uuid, uuid, date)', 'supplier_overview(uuid)', 'crew_agreement_detail(uuid)',
    'crew_agreement_word(uuid, text)', 'crew_request_names(uuid)', 'crew_request_word(crew_requests)', 'crew_requests_for_supplier(uuid)',
    'crew_request_detail(uuid)', 'view_crew_request(uuid)', 'crew_candidates(uuid, uuid[])', 'crew_list(uuid)',
    'crew_availability(uuid, date, date)', 'crew_member_detail(uuid)', 'crew_job_shifts(uuid)'] loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
  end loop;
  -- The writes are for the edge functions, which pass the actor.
  foreach f in array array[
    'create_supplier_invite(uuid, uuid, text, text, text)', 'accept_supplier_connection(uuid, uuid, uuid)',
    'end_supplier_connection(uuid, uuid)',
    'propose_crew_agreement(uuid, uuid, uuid, uuid, date, date, jsonb, jsonb, text)',
    'respond_to_crew_agreement(uuid, uuid, boolean)', 'end_crew_agreement(uuid, uuid, date)',
    'request_crew(uuid, uuid, jsonb, text)', 'withdraw_crew_slot(uuid, uuid)', 'withdraw_crew_request(uuid, uuid)',
    'set_crew_role_link(uuid, uuid, uuid, uuid)', 'assign_crew_member(uuid, uuid[], uuid, uuid)',
    'unassign_crew_slot(uuid, uuid[])', 'decline_crew_slots(uuid, uuid, uuid[], text)', 'decline_crew_request(uuid, uuid, text)',
    'respond_to_crew_shift_change(uuid, uuid, uuid)', 'answer_crew_job_shifts(uuid, uuid, uuid[], uuid[])',
    'add_crew_member(uuid, uuid, uuid, uuid, uuid[])', 'set_crew_member_roles(uuid, uuid, uuid[], text[])',
    'remove_crew_member(uuid, uuid, boolean)',
    'create_org_invite(uuid, uuid, text, org_role, text, uuid[])', 'accept_org_invite(text, uuid, text, text)',
    'create_sub_booking(uuid, uuid, text)', 'send_booking_invite(uuid, uuid, text)'] loop
    execute format('grant execute on function %s to service_role', f);
  end loop;
  -- The policies call these as the reader; the reads are for the browser.
  foreach f in array array[
    'manages_supplier_connection(uuid)', 'manages_crew_agreement(uuid)',
    'supplies_crew_request(uuid)', 'manages_crew_member(uuid)',
    'crew_agreement_price(uuid, uuid, date)', 'supplier_overview(uuid)', 'crew_agreement_detail(uuid)',
    'crew_request_names(uuid)', 'crew_requests_for_supplier(uuid)', 'crew_request_detail(uuid)', 'view_crew_request(uuid)',
    'crew_candidates(uuid, uuid[])', 'crew_list(uuid)', 'crew_availability(uuid, date, date)', 'crew_member_detail(uuid)',
    'crew_job_shifts(uuid)'] loop
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;
