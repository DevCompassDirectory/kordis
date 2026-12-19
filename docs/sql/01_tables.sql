-- KORDIS-DATABASE 2.1: enums, helpers en tabellen, in volgorde van afhankelijkheid

-- 2. Enums
create type org_kind as enum ('company', 'sole_trader');
create type org_role as enum ('owner', 'planner', 'project_lead', 'employee', 'crew');
create type dossier_outcome as enum ('independent', 'attention', 'doubt');
create type dossier_state    as enum ('draft', 'locked', 'withdrawn');
create type booking_state    as enum ('draft', 'sent', 'accepted', 'declined', 'cancelled');
create type agreement_state  as enum ('draft', 'awaiting_signature', 'signed', 'withdrawn');
create type document_state   as enum ('added', 'awaiting_signature', 'signed');
create type crew_request_state as enum ('new', 'viewed', 'assigned', 'declined', 'expired');
create type connection_state         as enum ('invited', 'active', 'ended');
create type standing_agreement_state as enum ('draft', 'proposed', 'awaiting_signature', 'signed', 'ended');
create type inquiry_state            as enum ('draft', 'sent', 'closed', 'cancelled');
create type foreign_item_state as enum ('not_required', 'to_submit', 'submitted', 'overdue', 'self_check');
create type chain_kind as enum ('direct', 'subcontract');

-- 1.3 en 1.5
create or replace function t(field jsonb, locale text default 'nl')
returns text language sql immutable as $$
  select coalesce(field ->> locale, field ->> 'nl')
$$;

create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- 3.2 Identiteit
create table sectors (
  key        text primary key,
  name       jsonb not null,
  sort_order smallint not null default 0,
  is_active  boolean not null default true
);

create table organizations (
  id              uuid primary key default gen_random_uuid(),
  kind            org_kind not null default 'company',
  name            text not null,
  legal_name      text,
  country_code    char(2) not null default 'NL',     -- het land van vestiging
  registration_kind text not null default 'kvk'
                  check (registration_kind in ('kvk', 'kbo', 'ust_id', 'tax_number', 'other')),
  registration_number      text,
  registration_verified_at timestamptz,
  trade_register_number    text,                     -- Handelsregister, niet verplicht
  vat_number      text,
  sector_key      text not null default 'events' references sectors(key),
  lending_status  text not null default 'none'
                  check (lending_status in ('none', 'registered', 'applied', 'admitted', 'exempt')),
  address_line    text,
  postal_code     text,
  city            text,
  can_host_projects boolean not null default false,
  can_supply_crew   boolean not null default false,
  free_dossiers_used smallint not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint organizations_registration_matches_country check (
    case country_code
      when 'NL' then registration_kind = 'kvk'
      when 'BE' then registration_kind = 'kbo'
      when 'DE' then registration_kind in ('ust_id', 'tax_number')
      else registration_kind = 'other'
    end
  )
);

create index on organizations (registration_kind, registration_number);

create table profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  first_name   text not null,
  last_name    text not null,
  email        text not null,
  phone        text,
  avatar_url   text,
  date_of_birth date,
  nationality  char(2),
  locale       text not null default 'nl' check (locale in ('nl', 'en', 'de')),
  is_available_for_work boolean not null default true,
  busy_from_hours numeric(4,2) not null default 0
                  check (busy_from_hours >= 0 and busy_from_hours <= 24),
  hold_days    smallint not null default 14 check (hold_days between 1 and 60),
  deletion_requested_at timestamptz,
  deletion_due_at       timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  check ((deletion_requested_at is null) = (deletion_due_at is null))
);

create table org_members (
  id         uuid primary key default gen_random_uuid(),
  org_id     uuid not null references organizations(id) on delete cascade,
  profile_id uuid not null references profiles(id) on delete cascade,
  role       org_role not null,
  is_active  boolean not null default true,
  invited_at timestamptz,
  joined_at  timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (org_id, profile_id)
);

create index on org_members (profile_id) where is_active;
create unique index org_members_one_owner on org_members (org_id) where role = 'owner' and is_active;

-- 3.4 Modules en abonnement
create table modules (
  key          text primary key,
  name           jsonb not null,
  description    jsonb,
  monthly_price_cents integer not null,
  is_available boolean not null default false,
  is_public    boolean not null default false,
  sort_order   smallint not null default 0
);

create table org_entitlements (
  id           uuid primary key default gen_random_uuid(),
  org_id       uuid not null references organizations(id) on delete cascade,
  module_key   text not null references modules(key),
  is_active    boolean not null default true,
  source       text not null default 'subscription'
               check (source in ('subscription', 'pilot', 'free')),
  valid_until  date,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (org_id, module_key)
);

create table subscriptions (
  id                     uuid primary key default gen_random_uuid(),
  org_id                 uuid not null references organizations(id) on delete cascade,
  stripe_customer_id     text,
  stripe_subscription_id text,
  status                 text not null,
  current_period_end     timestamptz,
  cancel_at_period_end   boolean not null default false,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now(),
  unique (org_id)
);

-- 3.5 Tokens
create table access_tokens (
  id              uuid primary key default gen_random_uuid(),
  purpose         text not null,
  token_hash      text not null unique,
  subject_id      uuid,
  org_id          uuid references organizations(id) on delete cascade,
  email           text,
  payload         jsonb,
  expires_at      timestamptz,
  used_at         timestamptz,
  revoked_at      timestamptz,
  failed_attempts smallint not null default 0,
  created_by      uuid references profiles(id),
  created_at      timestamptz not null default now(),
  check (purpose in ('org_invite', 'booking_invite', 'signature', 'ical_feed',
                     'intro_invite', 'inquiry', 'pilot_invite',
                     'newsletter_confirm', 'newsletter_unsubscribe')),
  check (expires_at is not null or purpose in ('ical_feed', 'newsletter_unsubscribe'))
);

create index on access_tokens (purpose, subject_id);

-- 3.6 Akkoord op voorwaarden
create table legal_acceptances (
  id           uuid primary key default gen_random_uuid(),
  profile_id   uuid not null references profiles(id) on delete cascade,
  org_id       uuid references organizations(id) on delete cascade,
  document_key text not null check (document_key in ('terms', 'privacy', 'dpa', 'pilot')),
  version      text not null,
  accepted_at  timestamptz not null default now(),
  ip_address   inet,
  unique (profile_id, org_id, document_key, version)
);

create index on legal_acceptances (org_id, document_key);

-- 3.7 Instellingen (nieuw in 2.1)
create table app_settings (
  key         text primary key,
  value       jsonb not null,
  description text not null,
  updated_at  timestamptz not null default now()
);

-- 3.8 Aanmeldingen van de site (nieuw in 2.1)
create table pilot_applications (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  email         text not null,
  company_name  text,
  party_kind    text not null check (party_kind in ('company', 'sole_trader', 'both')),
  hires_per_year text check (hires_per_year in ('1-5', '6-20', '20+')),
  message       text check (length(message) <= 4000),
  locale        text not null default 'nl',
  state         text not null default 'new'
                check (state in ('new', 'contacted', 'invited', 'declined')),
  handled_note  text,
  handled_at    timestamptz,
  invite_token_id uuid references access_tokens(id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  check (party_kind <> 'sole_trader' or hires_per_year is null)
);

create index on pilot_applications (state, created_at desc);

create table newsletter_subscriptions (
  id              uuid primary key default gen_random_uuid(),
  email           text not null,
  locale          text not null default 'nl',
  source          text not null default 'blog' check (source in ('blog', 'post', 'account')),
  requested_at    timestamptz not null default now(),
  confirmed_at    timestamptz,
  confirmed_ip    inet,
  unsubscribed_at timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  check (unsubscribed_at is null or confirmed_at is not null)
);

create unique index on newsletter_subscriptions (lower(email));

-- 3.9 Meekijken door Kordis (nieuw in 2.1)
create table support_access_grants (
  id          uuid primary key default gen_random_uuid(),
  profile_id  uuid not null references profiles(id) on delete cascade,
  org_id      uuid references organizations(id) on delete cascade,
  reason      text,
  granted_at  timestamptz not null default now(),
  valid_until timestamptz not null,
  revoked_at  timestamptz,
  created_at  timestamptz not null default now(),
  check (valid_until > granted_at and valid_until <= granted_at + interval '7 days')
);

create index on support_access_grants (profile_id, granted_at desc);
create index on support_access_grants (org_id, granted_at desc) where org_id is not null;

create table support_access_log (
  id            bigserial primary key,
  grant_id      uuid not null references support_access_grants(id) on delete restrict,
  opened_by     text not null,
  subject_table text not null,
  subject_id    uuid,
  occurred_at   timestamptz not null default now()
);

create index on support_access_log (grant_id, occurred_at desc);

-- 4.1 Certificaten
create table certificate_types (
  key           text primary key,
  name           jsonb not null,
  description    jsonb,
  group_key     text not null default 'other'
                check (group_key in ('safety', 'height', 'equipment', 'transport',
                                     'power', 'show', 'public', 'hospitality', 'other')),
  typical_validity_months smallint,
  legal_note    jsonb,
  legal_source_url text,
  shows_hiring_notice boolean not null default false,
  sort_order    smallint not null default 0,
  is_active     boolean not null default true
);

create table profile_certificates (
  id             uuid primary key default gen_random_uuid(),
  profile_id     uuid not null references profiles(id) on delete cascade,
  type_key       text not null references certificate_types(key),
  custom_name    text,
  issuer_name    text,
  certificate_number text,
  issued_on      date,
  valid_until    date,
  file_path      text,
  reminder_sent_at timestamptz,
  archived_at    timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  check ((type_key = 'other') = (custom_name is not null))
);

create index on profile_certificates (profile_id) where archived_at is null;
create index on profile_certificates (valid_until) where archived_at is null;
create index on profile_certificates (lower(custom_name)) where type_key = 'other';

-- 4.2 Verzekeringen
create table org_insurances (
  id           uuid primary key default gen_random_uuid(),
  org_id       uuid not null references organizations(id) on delete cascade,
  kind         text not null,
  insurer      text,
  policy_number text,
  insured_amount_cents bigint,
  valid_until  date,
  file_path    text,
  archived_at  timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- 4.3 Intake
create table intake_versions (
  id              uuid primary key default gen_random_uuid(),
  version         text not null unique,
  questions       jsonb not null,
  is_current      boolean not null default false,
  source_url      text,
  source_note     text,
  last_checked_at date not null,
  published_at    timestamptz,
  created_at      timestamptz not null default now()
);

create unique index on intake_versions (is_current) where is_current;

create table profile_intakes (
  id                uuid primary key default gen_random_uuid(),
  profile_id        uuid not null references profiles(id) on delete cascade,
  intake_version_id uuid not null references intake_versions(id),
  answers           jsonb not null,
  filled_at         timestamptz not null default now(),
  valid_until       date not null,
  created_at        timestamptz not null default now()
);

create index on profile_intakes (profile_id, filled_at desc);

-- 5.9 Afspraken: de set
create table terms_sets (
  id                  uuid primary key default gen_random_uuid(),
  authored_by_org_id  uuid not null references organizations(id),
  authored_by         uuid not null references profiles(id),
  rate_cents          integer not null check (rate_cents >= 0),
  rate_unit           text not null check (rate_unit in ('hour', 'day', 'fixed')),
  hours_per_day       numeric(4,2) check (hours_per_day > 0 and hours_per_day <= 24),

  -- een toeslag is een percentage van de prijs, of een vast bedrag per uur of per dag
  surcharge_night_pct     smallint check (surcharge_night_pct >= 100),
  surcharge_night_cents   integer  check (surcharge_night_cents > 0),
  surcharge_night_unit    text     check (surcharge_night_unit in ('hour', 'day')),
  surcharge_weekend_pct   smallint check (surcharge_weekend_pct >= 100),
  surcharge_weekend_cents integer  check (surcharge_weekend_cents > 0),
  surcharge_weekend_unit  text     check (surcharge_weekend_unit in ('hour', 'day')),
  surcharge_holiday_pct   smallint check (surcharge_holiday_pct >= 100),
  surcharge_holiday_cents integer  check (surcharge_holiday_cents > 0),
  surcharge_holiday_unit  text     check (surcharge_holiday_unit in ('hour', 'day')),

  travel_time_own_minutes smallint check (travel_time_own_minutes >= 0),
  travel_time_paid_pct    smallint check (travel_time_paid_pct between 0 and 100),
  travel_cost_kind    text not null default 'none'
                      check (travel_cost_kind in ('none', 'per_km', 'actual')),
  travel_cost_cents_per_km integer,
  lodging             text not null default 'none'
                      check (lodging in ('none', 'hotel', 'holiday_home', 'other')),
  meal_breakfast      boolean not null default false,
  meal_lunch          boolean not null default false,
  meal_dinner         boolean not null default false,
  cancellation        text,
  payment_term_days   smallint check (payment_term_days > 0),
  note                text,
  created_at          timestamptz not null default now(),
  check ((travel_cost_kind = 'per_km') = (travel_cost_cents_per_km is not null)),
  check (rate_unit <> 'day' or hours_per_day is not null),
  check (num_nonnulls(surcharge_night_pct, surcharge_night_cents) <= 1),
  check ((surcharge_night_cents is null) = (surcharge_night_unit is null)),
  check (num_nonnulls(surcharge_weekend_pct, surcharge_weekend_cents) <= 1),
  check ((surcharge_weekend_cents is null) = (surcharge_weekend_unit is null)),
  check (num_nonnulls(surcharge_holiday_pct, surcharge_holiday_cents) <= 1),
  check ((surcharge_holiday_cents is null) = (surcharge_holiday_unit is null))
);

create index on terms_sets (authored_by_org_id);

create table own_terms (
  id           uuid primary key default gen_random_uuid(),
  org_id       uuid not null references organizations(id) on delete cascade,
  name         text not null,
  terms_set_id uuid not null references terms_sets(id),
  archived_at  timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index on own_terms (org_id) where archived_at is null;

-- 5.8 Netwerk
create table connections (
  id                uuid primary key default gen_random_uuid(),
  hiring_org_id     uuid references organizations(id) on delete cascade,
  worker_org_id     uuid references organizations(id) on delete cascade,
  worker_profile_id uuid references profiles(id) on delete cascade,
  invite_email      text,
  invite_name       text,
  initiated_by_side text not null check (initiated_by_side in ('hiring_org', 'worker')),
  origin            text not null default 'introduction'
                    check (origin in ('introduction', 'booking')),
  state             connection_state not null default 'invited',
  shares_passport   boolean not null default false,
  shares_passport_changed_at timestamptz,
  accepted_at       timestamptz,
  ended_at          timestamptz,
  ended_by_side     text check (ended_by_side in ('hiring_org', 'worker')),
  created_by        uuid references profiles(id),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  check (hiring_org_id is not null or worker_org_id is not null),
  check (state <> 'active' or (hiring_org_id is not null and worker_org_id is not null
                               and worker_profile_id is not null)),
  check (hiring_org_id is null or worker_org_id is null or hiring_org_id <> worker_org_id),
  check (state <> 'ended' or ended_at is not null),
  check (not shares_passport or state = 'active')
);

create unique index on connections (hiring_org_id, worker_org_id)
  where hiring_org_id is not null and worker_org_id is not null and state <> 'ended';
create index on connections (worker_profile_id) where state = 'active';

create table connection_groups (
  id         uuid primary key default gen_random_uuid(),
  org_id     uuid not null references organizations(id) on delete cascade,
  name       text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (org_id, name)
);

create table connection_group_members (
  group_id      uuid not null references connection_groups(id) on delete cascade,
  connection_id uuid not null references connections(id) on delete cascade,
  primary key (group_id, connection_id)
);

-- 5.9 De vaste afspraak
create table standing_agreements (
  id             uuid primary key default gen_random_uuid(),
  connection_id  uuid not null references connections(id) on delete restrict,
  name           text not null,
  terms_set_id   uuid references terms_sets(id),
  state          standing_agreement_state not null default 'draft',
  effective_from date,
  supersedes_id  uuid references standing_agreements(id),
  signed_at      timestamptz,
  ended_at       timestamptz,
  ended_reason   text,
  created_by     uuid not null references profiles(id),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  check (state not in ('awaiting_signature', 'signed')
         or (terms_set_id is not null and effective_from is not null)),
  check (state <> 'signed' or signed_at is not null),
  check (state <> 'ended' or ended_at is not null)
);

create index on standing_agreements (connection_id) where state = 'signed';

-- 6.2 Checklist
create table checklist_versions (
  id              uuid primary key default gen_random_uuid(),
  version         text not null unique,
  name            jsonb not null,
  is_current      boolean not null default false,
  source_url      text,
  source_note     text not null,
  last_checked_at date not null,
  published_at    timestamptz,
  created_at      timestamptz not null default now()
);

create unique index on checklist_versions (is_current) where is_current;

create table checklist_questions (
  id                   uuid primary key default gen_random_uuid(),
  checklist_version_id uuid not null references checklist_versions(id) on delete cascade,
  sort_order           smallint not null,
  viewpoint_key        text not null,
  viewpoint_name       jsonb not null,
  question             jsonb not null,
  help                 jsonb,
  options              jsonb not null,
  scope                text not null check (scope in ('role', 'person')),
  review_at_completion boolean not null default false,
  shows_fact           text check (shows_fact in ('terms_origin', 'rate_unit', 'rate',
                                                  'intake', 'intake_and_inquiries')),
  allows_note          boolean not null default true,
  created_at           timestamptz not null default now(),
  unique (checklist_version_id, sort_order)
);

create table checklist_question_hints (
  id          uuid primary key default gen_random_uuid(),
  question_id uuid not null references checklist_questions(id) on delete cascade,
  sector_key  text not null references sectors(key),
  sort_order  smallint not null default 0,
  help        jsonb not null
);

create index on checklist_question_hints (question_id, sector_key);

-- 6.1 Rollen
create table example_roles (
  key        text primary key,
  sector_key text not null references sectors(key),
  name       jsonb not null,
  sort_order smallint not null default 0,
  is_active  boolean not null default true
);

create table example_role_certificates (
  example_key text not null references example_roles(key) on delete cascade,
  type_key    text not null references certificate_types(key),
  primary key (example_key, type_key)
);

create table work_roles (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references organizations(id) on delete cascade,
  name        text not null,
  description text,
  example_key text references example_roles(key),
  archived_at timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create unique index on work_roles (org_id, lower(name)) where archived_at is null;

create table work_role_certificates (
  id           uuid primary key default gen_random_uuid(),
  work_role_id uuid not null references work_roles(id) on delete cascade,
  type_key     text not null references certificate_types(key),
  custom_name  text,
  check ((type_key = 'other') = (custom_name is not null))
);

create unique index on work_role_certificates
  (work_role_id, type_key, coalesce(lower(custom_name), ''));

-- 5.1 Project
create table projects (
  id            uuid primary key default gen_random_uuid(),
  org_id        uuid not null references organizations(id) on delete cascade,
  name          text not null,
  reference     text,
  starts_on     date not null,
  ends_on       date not null,
  location_name text,
  city          text,
  country_code  char(2) not null default 'NL',
  client_name   text,
  is_auto_created boolean not null default false,
  archived_at   timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  check (ends_on >= starts_on)
);

create index on projects (org_id, starts_on desc) where archived_at is null;

-- 5.6 Projectleiders
create table project_leads (
  project_id uuid not null references projects(id) on delete cascade,
  profile_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (project_id, profile_id)
);

create index on project_leads (profile_id);

-- 6.1 De rol op een project
create table project_roles (
  id                   uuid primary key default gen_random_uuid(),
  project_id           uuid not null references projects(id) on delete cascade,
  hiring_org_id        uuid not null references organizations(id),
  work_role_id         uuid not null references work_roles(id),
  name                 text not null,
  headcount            smallint not null default 1 check (headcount > 0),
  starts_on            date not null,
  ends_on              date not null,
  work_country_code    char(2) not null default 'NL',
  checklist_version_id uuid not null references checklist_versions(id),
  archived_at          timestamptz,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  check (ends_on >= starts_on)
);

create index on project_roles (project_id) where archived_at is null;

create table project_role_certificates (
  id              uuid primary key default gen_random_uuid(),
  project_role_id uuid not null references project_roles(id) on delete cascade,
  type_key        text not null references certificate_types(key),
  custom_name     text,
  added_by        uuid references profiles(id),
  created_at      timestamptz not null default now(),
  check ((type_key = 'other') = (custom_name is not null))
);

create unique index on project_role_certificates
  (project_role_id, type_key, coalesce(lower(custom_name), ''));

create table project_role_answers (
  id              uuid primary key default gen_random_uuid(),
  project_role_id uuid not null references project_roles(id) on delete cascade,
  question_id     uuid not null references checklist_questions(id),
  value           text not null,
  note            text,
  answered_by     uuid not null references profiles(id),
  answered_at     timestamptz not null default now(),
  unique (project_role_id, question_id)
);

-- 5.10 De uitvraag
create table inquiries (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references organizations(id) on delete cascade,
  title       text,
  message     text,
  feedback_by date,
  state       inquiry_state not null default 'draft',
  sent_at     timestamptz,
  closed_at   timestamptz,
  created_by  uuid not null references profiles(id),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  check (state = 'draft' or (feedback_by is not null and sent_at is not null))
);

create index on inquiries (org_id, created_at desc);

create table inquiry_items (
  id              uuid primary key default gen_random_uuid(),
  inquiry_id      uuid not null references inquiries(id) on delete cascade,
  project_id      uuid not null references projects(id),
  project_role_id uuid not null references project_roles(id),
  starts_on       date not null,
  ends_on         date not null,
  sort_order      smallint not null default 0,
  check (ends_on >= starts_on),
  unique (inquiry_id, project_role_id, starts_on, ends_on)
);

create index on inquiry_items (project_id);

create table inquiry_recipients (
  id            uuid primary key default gen_random_uuid(),
  inquiry_id    uuid not null references inquiries(id) on delete cascade,
  connection_id uuid not null references connections(id),
  sent_at       timestamptz,
  viewed_at     timestamptz,
  responded_at  timestamptz,
  unique (inquiry_id, connection_id)
);

create index on inquiry_recipients (connection_id);

create table inquiry_responses (
  id              uuid primary key default gen_random_uuid(),
  inquiry_item_id uuid not null references inquiry_items(id) on delete cascade,
  recipient_id    uuid not null references inquiry_recipients(id) on delete cascade,
  answer          text not null check (answer in ('yes', 'no', 'partly')),
  available_days  date[],
  note            text,
  standing_agreement_id uuid references standing_agreements(id),
  proposed_terms_set_id uuid references terms_sets(id),
  responded_at    timestamptz not null default now(),
  valid_until     date not null,         -- tot en met deze dag geldt een ja
  outcome         text check (outcome in ('assigned', 'not_this_time')),
  decided_by      uuid references profiles(id),
  decided_at      timestamptz,
  unique (inquiry_item_id, recipient_id),
  check (answer <> 'partly' or available_days is not null),
  check ((outcome is null) = (decided_at is null))
);

create index on inquiry_responses (recipient_id);

-- 5.2 De boeking
create table bookings (
  id                uuid primary key default gen_random_uuid(),
  project_id        uuid not null references projects(id) on delete cascade,
  hiring_org_id     uuid not null references organizations(id),
  worker_profile_id uuid references profiles(id),
  worker_org_id     uuid references organizations(id),
  invite_email      text,
  invite_name       text,
  connection_id     uuid references connections(id),
  parent_booking_id uuid references bookings(id) on delete restrict,
  chain_kind        chain_kind not null default 'direct',
  starts_on         date not null,
  ends_on           date not null,
  work_country_code char(2) not null default 'NL',
  terms_set_id          uuid references terms_sets(id),
  standing_agreement_id uuid references standing_agreements(id),
  terms_confirmed_at    timestamptz,
  origin            text not null default 'invite' check (origin in ('invite', 'inquiry')),
  inquiry_response_id uuid references inquiry_responses(id),
  route             text not null default 'regular' check (route in ('regular', 'fast')),
  intake_confirmed_id uuid references profile_intakes(id),
  intake_confirmed_at timestamptz,
  referred_by_org_id uuid references organizations(id),
  referral_fee_cents integer,
  referral_fee_unit  text check (referral_fee_unit in ('hour', 'day', 'fixed', 'percent')),
  referral_fee_payer text check (referral_fee_payer in ('hiring_org', 'worker')),
  state             booking_state not null default 'draft',
  invited_at        timestamptz,
  responded_at      timestamptz,
  response_deadline timestamptz,
  cancelled_at      timestamptz,
  cancelled_by_side text check (cancelled_by_side in ('hiring_org', 'worker')),
  cancel_reason     text,
  archived_at       timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  check (ends_on >= starts_on),
  check (worker_profile_id is not null or worker_org_id is not null or invite_email is not null),
  check (parent_booking_id is null or parent_booking_id <> id),
  check (referred_by_org_id is null or chain_kind = 'direct'),
  check (referred_by_org_id is not null or referral_fee_cents is null),
  check (state = 'draft' or terms_set_id is not null),
  check (standing_agreement_id is null or terms_set_id is not null),
  check ((origin = 'inquiry') = (inquiry_response_id is not null)),
  check ((state = 'cancelled') = (cancelled_at is not null))
);

create index on bookings (hiring_org_id, starts_on desc) where archived_at is null;
create index on bookings (worker_profile_id, starts_on desc) where archived_at is null;
create index on bookings (parent_booking_id) where parent_booking_id is not null;
create index on bookings (project_id);
create index on bookings (connection_id) where connection_id is not null;

create table booking_roles (
  booking_id      uuid not null references bookings(id) on delete cascade,
  project_role_id uuid not null references project_roles(id) on delete restrict,
  created_at      timestamptz not null default now(),
  primary key (booking_id, project_role_id)
);

create index on booking_roles (project_role_id);

-- 5.9 Het spoor van voorstellen
create table terms_proposals (
  id                    uuid primary key default gen_random_uuid(),
  standing_agreement_id uuid references standing_agreements(id) on delete cascade,
  booking_id            uuid references bookings(id) on delete cascade,
  terms_set_id          uuid not null references terms_sets(id),
  side                  text not null check (side in ('hiring_org', 'worker')),
  proposed_by           uuid not null references profiles(id),
  note                  text,
  state                 text not null default 'open'
                        check (state in ('open', 'accepted', 'countered', 'declined', 'withdrawn')),
  responded_by          uuid references profiles(id),
  responded_at          timestamptz,
  created_at            timestamptz not null default now(),
  check ((standing_agreement_id is null) <> (booking_id is null)),
  check (state = 'open' or responded_at is not null)
);

create index on terms_proposals (standing_agreement_id) where standing_agreement_id is not null;
create index on terms_proposals (booking_id) where booking_id is not null;

-- 5.7 Wettelijke grenzen
create table legal_thresholds (
  id              uuid primary key default gen_random_uuid(),
  key             text not null,
  amount_cents    integer not null,
  unit            text not null default 'hour',
  version         text not null,
  source_url      text,
  source_note     text not null,
  last_checked_at date not null,
  valid_from      date not null,
  valid_until     date,
  created_at      timestamptz not null default now(),
  unique (key, valid_from)
);

-- 6.3 Het dossier
create table dossiers (
  id                   uuid primary key default gen_random_uuid(),
  booking_id           uuid not null references bookings(id) on delete cascade,
  checklist_version_id uuid not null references checklist_versions(id),
  state                dossier_state not null default 'draft',
  outcome              dossier_outcome,
  outcome_summary      jsonb,
  answers_confirmed_by uuid references profiles(id),
  answers_confirmed_at timestamptz,
  locked_at            timestamptz,
  locked_by            uuid references profiles(id),
  snapshot             jsonb,
  snapshot_hash        text,
  withdrawn_at         timestamptz,
  withdrawn_reason     text,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  check (state <> 'locked' or (locked_at is not null and locked_by is not null
         and snapshot is not null and snapshot_hash is not null
         and answers_confirmed_by is not null)),
  check (state <> 'withdrawn' or (withdrawn_at is not null and withdrawn_reason is not null))
);

create unique index on dossiers (booking_id) where state <> 'withdrawn';
create index on dossiers (booking_id);

create table dossier_answers (
  id          uuid primary key default gen_random_uuid(),
  dossier_id  uuid not null references dossiers(id) on delete cascade,
  question_id uuid not null references checklist_questions(id),
  value       text not null,
  note        text,
  source      text not null check (source in ('role', 'deviation', 'chosen', 'person')),
  project_role_id  uuid references project_roles(id),
  role_answered_by uuid references profiles(id),
  role_answered_at timestamptz,
  role_values      jsonb,
  answered_by uuid not null references profiles(id),
  answered_at timestamptz not null default now(),
  unique (dossier_id, question_id),
  check (source <> 'role' or project_role_id is not null),
  check (source not in ('deviation', 'chosen') or role_values is not null),
  check (source <> 'deviation' or note is not null)
);

create table dossier_decisions (
  id          uuid primary key default gen_random_uuid(),
  dossier_id  uuid not null references dossiers(id) on delete cascade,
  decision    text not null
              check (decision in ('proceed', 'adjust', 'switch_to_payroll', 'switch_to_agency',
                                  'employ', 'contract_directly', 'cancelled')),
  rationale   text not null,
  decided_by  uuid not null references profiles(id),
  decided_at  timestamptz not null default now()
);

-- 7.1 Documenten
create table agreement_templates (
  id           uuid primary key default gen_random_uuid(),
  key          text not null,
  version      text not null,
  name         jsonb not null,
  body_md      text not null,
  clauses      jsonb not null,
  is_current   boolean not null default false,
  source_note  text,
  created_at   timestamptz not null default now(),
  unique (key, version)
);

create unique index on agreement_templates (key) where is_current;

create table documents (
  id          uuid primary key default gen_random_uuid(),
  booking_id  uuid references bookings(id) on delete cascade,
  project_id  uuid references projects(id) on delete cascade,
  standing_agreement_id uuid references standing_agreements(id) on delete restrict,
  org_id      uuid not null references organizations(id) on delete cascade,
  kind        text not null
              check (kind in ('agreement', 'standing_agreement', 'safety', 'nda', 'other')),
  title       text not null,
  file_path   text not null,
  file_hash   text not null,
  state           document_state,
  agreement_state agreement_state,
  withdrawn_at    timestamptz,
  requires_all_signatures boolean not null default false,
  template_id uuid references agreement_templates(id),
  generated_from_dossier_id uuid references dossiers(id),
  uploaded_by uuid not null references profiles(id),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint documents_one_state check (
    (kind in ('agreement', 'standing_agreement')
       and agreement_state is not null and state is null) or
    (kind not in ('agreement', 'standing_agreement')
       and agreement_state is null and state is not null)
  ),
  check (num_nonnulls(booking_id, project_id, standing_agreement_id) <= 1),
  check ((kind = 'standing_agreement') = (standing_agreement_id is not null)),
  check (kind <> 'agreement' or booking_id is not null),
  check (not requires_all_signatures or project_id is not null)
);

create index on documents (booking_id);
create index on documents (project_id) where project_id is not null;
create index on documents (standing_agreement_id) where standing_agreement_id is not null;
create index on documents (org_id, created_at desc);

-- 7.2 Handtekening
create table signature_requests (
  id            uuid primary key default gen_random_uuid(),
  document_id   uuid not null references documents(id) on delete cascade,
  signer_profile_id uuid references profiles(id),
  signer_email  text not null,
  signer_name   text not null,
  expires_at    timestamptz not null,
  sent_at       timestamptz,
  viewed_at     timestamptz,
  withdrawn_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table signatures (
  id                   uuid primary key default gen_random_uuid(),
  signature_request_id uuid not null references signature_requests(id) on delete restrict,
  document_hash        text not null,
  signer_name          text not null,
  signer_email         text not null,
  email_verified_at    timestamptz not null,
  signed_at            timestamptz not null default now(),
  ip_address           inet not null,
  user_agent           text,
  evidence             jsonb not null,
  created_at           timestamptz not null default now()
);

-- 7.3 Audit
create table audit_log (
  id          bigserial primary key,
  table_name  text not null,
  record_id   uuid not null,
  action      text not null,
  actor_id    uuid references profiles(id),
  org_id      uuid,
  before      jsonb,
  after       jsonb,
  occurred_at timestamptz not null default now()
);

create index on audit_log (table_name, record_id, occurred_at desc);
create index on audit_log (org_id, occurred_at desc);

-- 8. Buitenland
create table country_questions (
  key          text primary key,
  country_code char(2) not null,
  question     jsonb not null,
  help         jsonb,
  sort_order   smallint not null default 0,
  is_active    boolean not null default true
);

create table country_rules (
  id                uuid primary key default gen_random_uuid(),
  country_code      char(2) not null,
  worker_kind       text not null check (worker_kind in ('self_employed', 'employee', 'posted')),
  activity          text,
  version           text not null,
  requirement_key   text not null,
  name              jsonb not null,
  description       jsonb not null,
  certainty         text not null default 'confirmed'
                    check (certainty in ('confirmed', 'self_check')),
  is_required       boolean not null default true,
  question_key      text references country_questions(key),
  applies_when      boolean,
  responsible_party text not null check (responsible_party in ('worker', 'hiring_org')),
  days_before_start smallint,
  portal_url        text,
  source_url        text not null,
  source_note       text not null,
  last_checked_at   date not null,
  valid_from        date not null,
  valid_until       date,
  created_at        timestamptz not null default now(),
  check (is_required or certainty = 'confirmed'),
  check ((question_key is null) = (applies_when is null))
);

create index on country_rules (country_code, worker_kind) where valid_until is null;

create table booking_country_answers (
  booking_id   uuid not null references bookings(id) on delete cascade,
  question_key text not null references country_questions(key),
  value        boolean not null,
  answered_by  uuid not null references profiles(id),
  answered_at  timestamptz not null default now(),
  primary key (booking_id, question_key)
);

create table booking_country_items (
  id              uuid primary key default gen_random_uuid(),
  booking_id      uuid not null references bookings(id) on delete cascade,
  country_rule_id uuid not null references country_rules(id),
  state           foreign_item_state not null default 'to_submit',
  due_on          date,
  submitted_at    timestamptz,
  file_path       text,
  reference       text,
  reminder_sent_at timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (booking_id, country_rule_id)
);

create index on booking_country_items (due_on) where state = 'to_submit';

-- 9.1 Beschikbaarheid
create table availability_rules (
  id          uuid primary key default gen_random_uuid(),
  profile_id  uuid not null references profiles(id) on delete cascade,
  weekday     smallint not null check (weekday between 0 and 6),   -- 0 is zondag
  is_available boolean not null default true,
  starts_at   time,
  ends_at     time,
  valid_from  date not null default current_date,
  valid_until date,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  check ((starts_at is null) = (ends_at is null)),
  check (starts_at is null or ends_at > starts_at)
);

create index on availability_rules (profile_id);

create table availability_blocks (
  id          uuid primary key default gen_random_uuid(),
  profile_id  uuid not null references profiles(id) on delete cascade,
  starts_on   date not null,
  ends_on     date not null,
  hours       numeric(4,2) check (hours > 0 and hours <= 24),   -- leeg is de hele dag
  reason      text,
  is_private  boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  check (ends_on >= starts_on)
);

create index on availability_blocks (profile_id, starts_on);

-- 9.2 Berichten
create table booking_messages (
  id                uuid primary key default gen_random_uuid(),
  booking_id        uuid not null references bookings(id) on delete cascade,
  sender_profile_id uuid not null references profiles(id),
  body              text not null check (length(body) between 1 and 4000),
  created_at        timestamptz not null default now()
);

create index on booking_messages (booking_id, created_at);

-- 9.3 Meldingen
create table notifications (
  id            uuid primary key default gen_random_uuid(),
  profile_id    uuid not null references profiles(id) on delete cascade,
  org_id        uuid references organizations(id) on delete cascade,
  kind          text not null,
  subject_table text,
  subject_id    uuid,
  is_deadline   boolean not null default false,
  read_at       timestamptz,
  emailed_at    timestamptz,
  created_at    timestamptz not null default now()
);

create index on notifications (profile_id, created_at desc);
create index on notifications (profile_id) where read_at is null;

create table notification_preferences (
  profile_id uuid not null references profiles(id) on delete cascade,
  kind       text not null,
  by_email   boolean not null default true,
  primary key (profile_id, kind)
);
