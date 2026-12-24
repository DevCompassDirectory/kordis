-- 0070 Planning: the terugblik, favourites and notes, own calendars and the inquiry per shift (step P.4, J9, F1 10,
-- E10 10, E12 10, H6 10, F5 10, D4 10, ARCHITECTUUR 3.89 and 3.90).
--
-- Terugblik (J9; the table is called reviews, the visible word is Terugblik). After a job both sides say how the
-- work went, on four fixed parts each, with a word per part. Per job there is one review per side; sending is
-- final. What the other side wrote is readable once both sent, or from the end of the term (fourteen days after
-- the last day of the job): the row security works that out, so no state has to turn by itself. A review never
-- touches a dossier and a dossier never reads one. Another company reads what a zzp'er received only through
-- reviews_for_profile, without the company, the project or a date.
--
-- Favourites and notes (E10 10, E12 10) are rows of the company about a relation, written directly by owner and
-- planner under the policies. Not columns on connections: the zzp'er reads his own row there.
--
-- Own calendars (H6 10). Per person per calendar a row, the address apart in a table the browser cannot read, and
-- per calendar the busy times: start, end and whether it is a whole day, nothing else. The edge functions
-- save-calendar-source and fetch-calendars store and fetch them. The rest of Kordis knows only busy or not, through
-- calendar_busy and the availability functions; nobody else gets the times.
--
-- The inquiry per shift (D4 10). A line with a shift or of a single day is answered yes or no; partly needs a
-- period. The standing agreement and a proposal for other terms are the same for all lines of one project in one
-- answer. Both are triggers on inquiry_responses, so respond_to_inquiry_as stays as it is.

-- ------------------------------------------------------------------ 1. terugblik: tables
-- Shown on the passport (F1 10): a setting without a state, written directly to his own row like hold_days.
alter table profiles add column show_reviews boolean not null default false;
grant update (show_reviews) on profiles to authenticated;

-- side: who gave it. hiring_org is the company about the zzp'er, worker the zzp'er about the company.
create table reviews (
  id           uuid primary key default gen_random_uuid(),
  booking_id   uuid not null references bookings(id) on delete cascade,
  side         text not null check (side in ('hiring_org', 'worker')),
  submitted_by uuid references profiles(id) on delete set null,
  note         text check (length(note) between 1 and 1000),
  submitted_at timestamptz not null default now(),
  unique (booking_id, side),
  unique (id, side)
);

-- The parts of J9 3, per side, and a word per part. The side is repeated so the check can see which parts belong.
create table review_answers (
  review_id uuid not null,
  side      text not null,
  part      text not null,
  choice    text not null check (choice in ('good', 'could_be_better', 'not_good', 'unknown')),
  primary key (review_id, part),
  foreign key (review_id, side) references reviews(id, side) on delete cascade,
  check ((side = 'hiring_org' and part in ('result', 'times', 'contact', 'preparation'))
      or (side = 'worker' and part in ('assignment', 'agreements', 'contact', 'site')))
);

-- ------------------------------------------------------------------ 2. terugblik: helpers
-- The term in days (J9 1). No row in app_settings: fourteen, unless a row review_term_days is added later.
create or replace function review_term_days()
returns integer language sql stable security definer set search_path = public as $$
  select coalesce((select (value #>> '{}')::integer from app_settings where key = 'review_term_days'), 14)
$$;

-- The last day that counts for a job (J9 5): null when there is no terugblik. Only an accepted job. With shifts
-- the last shift he did (accepted, also with new times waiting); none done, for example after signing off for all,
-- is no terugblik. Without shifts the last day of the job.
create or replace function review_last_day(p_booking uuid)
returns date language sql stable security definer set search_path = public as $$
  select case
    when b.state <> 'accepted' then null
    when exists (select 1 from shift_assignments a where a.booking_id = b.id) then
      (select max(s.day) from shift_assignments a join shifts s on s.id = a.shift_id
        where a.booking_id = b.id and a.state in ('accepted', 'awaiting_times'))
    else b.ends_on end
    from bookings b where b.id = p_booking
$$;

-- The day the term ends: from then on nobody sends, and what is there is readable.
create or replace function review_until(p_booking uuid)
returns date language sql stable security definer set search_path = public as $$
  select review_last_day(p_booking) + review_term_days()
$$;

create or replace function review_readable(p_booking uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select (select count(*) from reviews r where r.booking_id = p_booking) = 2
      or coalesce(current_date >= review_until(p_booking), false)
$$;

-- The side of the reader on a job: the zzp'er, or owner, planner and the leads of the project for the company.
create or replace function review_reader_side(p_booking uuid)
returns text language sql stable security definer set search_path = public as $$
  select case
    when auth.uid() is null then null
    when b.state <> 'draft' and b.worker_profile_id = auth.uid() then 'worker'
    when can_manage_bookings(b.hiring_org_id, b.project_id) then 'hiring_org' end
    from bookings b where b.id = p_booking
$$;

-- His own side always, the other side once it is readable. A helper, so the policies do not read each other.
create or replace function can_read_review(p_booking uuid, p_side text)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(review_reader_side(p_booking) = p_side
                  or (review_reader_side(p_booking) is not null and review_readable(p_booking)), false)
$$;

create or replace function can_read_review_answers(p_review uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from reviews r where r.id = p_review and can_read_review(r.booking_id, r.side))
$$;

-- Who hears it at the company (J9 7): who sent the job, if he still manages it, else the owner.
create or replace function review_company_recipient(b bookings)
returns uuid language sql stable security definer set search_path = public as $$
  select coalesce(
    (select x.actor_id from (
       select a.actor_id from audit_log a
        where a.table_name = 'bookings' and a.record_id = b.id and a.after ->> 'state' in ('sent', 'accepted')
          and a.actor_id is not null
        order by a.id limit 1) x
      where can_manage_bookings_as(x.actor_id, b.hiring_org_id, b.project_id)),
    (select m.profile_id from org_members m where m.org_id = b.hiring_org_id and m.role = 'owner' and m.is_active))
$$;

-- ------------------------------------------------------------------ 3. terugblik: writing
-- Send a terugblik (J9 4), for submit-review. p_answers is an object of part and choice, all four parts of the
-- side. Codes: ok (with readable), not_allowed, no_review (no job worked), not_yet (before the day after the last
-- day), closed (the term passed), already (his side gave one), invalid.
create or replace function submit_review(p_actor uuid, p_booking uuid, p_answers jsonb, p_note text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  b bookings;
  my_side text;
  parts text[];
  last_day date;
  note_in text := nullif(trim(coalesce(p_note, '')), '');
  rid uuid;
  ids uuid[] := '{}';
  both_sent boolean;
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into b from bookings where id = p_booking for update;
  if not found or p_actor is null then return jsonb_build_object('code', 'not_allowed'); end if;
  if b.state <> 'draft' and b.worker_profile_id = p_actor then my_side := 'worker';
  elsif can_manage_bookings_as(p_actor, b.hiring_org_id, b.project_id) then my_side := 'hiring_org';
  else return jsonb_build_object('code', 'not_allowed');
  end if;
  last_day := review_last_day(b.id);
  if last_day is null then return jsonb_build_object('code', 'no_review'); end if;
  if last_day >= current_date then return jsonb_build_object('code', 'not_yet'); end if;
  if current_date >= review_until(b.id) then return jsonb_build_object('code', 'closed'); end if;
  if exists (select 1 from reviews r where r.booking_id = b.id and r.side = my_side) then
    return jsonb_build_object('code', 'already');
  end if;
  parts := case my_side when 'hiring_org' then array['result', 'times', 'contact', 'preparation']
                        else array['assignment', 'agreements', 'contact', 'site'] end;
  if p_answers is null or jsonb_typeof(p_answers) <> 'object'
     or (select count(*) from jsonb_object_keys(p_answers)) <> 4
     or exists (select 1 from jsonb_each(p_answers) e
                 where e.key <> all (parts) or jsonb_typeof(e.value) <> 'string'
                    or e.value #>> '{}' not in ('good', 'could_be_better', 'not_good', 'unknown'))
     or length(coalesce(note_in, '')) > 1000 then
    return jsonb_build_object('code', 'invalid');
  end if;
  insert into reviews (booking_id, side, submitted_by, note) values (b.id, my_side, p_actor, note_in) returning id into rid;
  insert into review_answers (review_id, side, part, choice)
  select rid, my_side, e.key, e.value #>> '{}' from jsonb_each(p_answers) e;
  both_sent := exists (select 1 from reviews r where r.booking_id = b.id and r.side <> my_side);
  if both_sent then
    if my_side = 'worker' then
      ids := notify_many(array[review_company_recipient(b)], b.hiring_org_id, 'review_readable', 'bookings', b.id, null);
    else
      ids := notify_many(array[b.worker_profile_id], b.worker_org_id, 'review_readable', 'bookings', b.id, null);
    end if;
  end if;
  return jsonb_build_object('code', 'ok', 'reviewId', rid, 'readable', both_sent, 'notificationIds', to_jsonb(ids));
end $$;

-- The daily question Hoe ging het? (J9 2), for the daily run. For each job whose last day has passed and whose
-- term still runs, each side that gave nothing and was not asked yet gets one notification.
create or replace function queue_review_asks()
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  b bookings;
  last_day date;
  who uuid;
  ids uuid[] := '{}';
begin
  for b in select * from bookings where state = 'accepted' and starts_on < current_date loop
    last_day := review_last_day(b.id);
    continue when last_day is null or last_day >= current_date or current_date >= last_day + review_term_days();
    if b.worker_profile_id is not null
       and not exists (select 1 from reviews r where r.booking_id = b.id and r.side = 'worker')
       and not exists (select 1 from notifications n where n.kind = 'review_ask' and n.subject_id = b.id
                         and n.profile_id = b.worker_profile_id)
       and not exists (select 1 from profiles p where p.id = b.worker_profile_id and p.deleted_at is not null) then
      ids := ids || notify_many(array[b.worker_profile_id], b.worker_org_id, 'review_ask', 'bookings', b.id, null);
    end if;
    who := review_company_recipient(b);
    if who is not null
       and not exists (select 1 from reviews r where r.booking_id = b.id and r.side = 'hiring_org')
       and not exists (select 1 from notifications n where n.kind = 'review_ask' and n.subject_id = b.id
                         and n.org_id = b.hiring_org_id) then
      ids := ids || notify_many(array[who], b.hiring_org_id, 'review_ask', 'bookings', b.id, null);
    end if;
  end loop;
  return jsonb_build_object('code', 'ok', 'notificationIds', to_jsonb(ids));
end $$;

-- ------------------------------------------------------------------ 4. terugblik: reading for another company
-- What a zzp'er received, for a company he shares his passport with, only when he shows it (F1 10). Per review
-- the parts and the note; no company, no project, no date. Newest first. Null when the reader may not see it.
create or replace function reviews_for_profile(p_profile uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select case when auth.uid() is null or p_profile is null or not passport_shared_with_me(p_profile)
                   or not coalesce((select p.show_reviews from profiles p where p.id = p_profile), false) then null
    else (select coalesce(jsonb_agg(jsonb_build_object(
                   'parts', (select jsonb_agg(jsonb_build_object('part', ra.part, 'choice', ra.choice) order by ra.part)
                               from review_answers ra where ra.review_id = r.id),
                   'note', r.note) order by r.submitted_at desc), '[]')
            from reviews r join bookings b on b.id = r.booking_id
           where r.side = 'hiring_org' and b.worker_profile_id = p_profile and review_readable(b.id)) end
$$;

-- ------------------------------------------------------------------ 5. favourites and notes
create table connection_notes (
  connection_id uuid primary key references connections(id) on delete cascade,
  org_id        uuid not null references organizations(id) on delete cascade,
  is_favourite  boolean not null default false,
  note          text check (length(note) <= 2000),
  updated_by    uuid references profiles(id) on delete set null,
  updated_at    timestamptz not null default now()
);
create index on connection_notes (org_id);

-- The company side of a relation, for the policy: only to its owner and planner.
create or replace function connection_hiring_org(p_connection uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select c.hiring_org_id from connections c
   where c.id = p_connection and has_org_role(c.hiring_org_id, array['owner', 'planner']::org_role[])
$$;

-- Who changed it last and when are set here, never by the browser.
create or replace function connection_notes_stamp()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.updated_by := auth.uid();
  new.updated_at := now();
  new.note := nullif(trim(coalesce(new.note, '')), '');
  return new;
end $$;
create trigger connection_notes_stamp before insert or update on connection_notes
  for each row execute function connection_notes_stamp();

-- ------------------------------------------------------------------ 6. own calendars: tables
create table calendar_sources (
  id              uuid primary key default gen_random_uuid(),
  profile_id      uuid not null references profiles(id) on delete cascade,
  name            text not null check (length(trim(name)) between 1 and 80),
  provider        text not null default 'other' check (provider in ('icloud', 'google', 'outlook', 'other')),
  counts          boolean not null default true,
  last_fetched_at timestamptz,
  error_code      text check (error_code in ('invalid', 'not_found', 'address', 'too_large', 'timeout')),
  error_since     timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  check ((error_code is null) = (error_since is null))
);
create index on calendar_sources (profile_id);

-- The address, apart: row security without any policy and no rights for the browser, so nobody reads it from
-- there, also not for his own calendar. Encrypted by the edge function (save-calendar-source) with a key of its
-- own before it comes here; fetch-calendars decrypts it. The database never sees the address itself.
create table calendar_source_addresses (
  source_id         uuid primary key references calendar_sources(id) on delete cascade,
  address_encrypted text not null check (length(address_encrypted) between 1 and 8192),
  updated_at        timestamptz not null default now()
);

-- A whole day runs from midnight to midnight in Amsterdam, and over more days every day.
create table calendar_busy_times (
  id        bigint generated always as identity primary key,
  source_id uuid not null references calendar_sources(id) on delete cascade,
  starts_at timestamptz not null,
  ends_at   timestamptz not null,
  all_day   boolean not null default false,
  check (ends_at > starts_at),
  check (ends_at <= starts_at + interval '366 days'),
  check (not all_day or ((starts_at at time zone 'Europe/Amsterdam')::time = '00:00'
                         and (ends_at at time zone 'Europe/Amsterdam')::time = '00:00'))
);
create index on calendar_busy_times (source_id);
create index on calendar_busy_times (starts_at, ends_at);

-- ------------------------------------------------------------------ 7. own calendars: helpers
create or replace function owns_calendar_source(p_source uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select auth.uid() is not null
     and exists (select 1 from calendar_sources s where s.id = p_source and s.profile_id = auth.uid())
$$;

-- Busy times as the edge function gives them: [{startsAt, endsAt, allDay}]. True when every item is a valid time
-- and there are at most 5000.
create or replace function calendar_busy_valid(p_busy jsonb)
returns boolean language plpgsql stable set search_path = public as $$
begin
  if p_busy is null or jsonb_typeof(p_busy) <> 'array' or jsonb_array_length(p_busy) > 5000 then return false; end if;
  return not exists (
    select 1 from (
      select (x ->> 'startsAt')::timestamptz as s, (x ->> 'endsAt')::timestamptz as e,
             coalesce((x ->> 'allDay')::boolean, false) as d
        from jsonb_array_elements(p_busy) x) t
     where t.s is null or t.e is null or t.e <= t.s or t.e > t.s + interval '366 days'
        or t.s > now() + interval '400 days'
        or (t.d and ((t.s at time zone 'Europe/Amsterdam')::time <> '00:00'
                     or (t.e at time zone 'Europe/Amsterdam')::time <> '00:00')));
exception when others then
  return false;
end $$;

-- All times of a calendar replaced at once. What is over is left out (H6 10).
create or replace function calendar_busy_put(p_source uuid, p_busy jsonb)
returns void language sql security definer set search_path = public as $$
  delete from calendar_busy_times where source_id = p_source;
  insert into calendar_busy_times (source_id, starts_at, ends_at, all_day)
  select distinct p_source, (x ->> 'startsAt')::timestamptz, (x ->> 'endsAt')::timestamptz,
         coalesce((x ->> 'allDay')::boolean, false)
    from jsonb_array_elements(p_busy) x
   where (x ->> 'endsAt')::timestamptz > now();
$$;

-- Busy in an own calendar that counts (replaces the stub of 0068). Only yes or no.
create or replace function calendar_busy(p_profile uuid, p_starts timestamptz, p_ends timestamptz)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from calendar_busy_times t join calendar_sources s on s.id = t.source_id
                  where s.profile_id = p_profile and s.counts
                    and t.starts_at < p_ends and t.ends_at > p_starts)
$$;

-- ------------------------------------------------------------------ 8. own calendars: for the browser
-- The list on H6 and F5, for himself, without the address.
create or replace function my_calendar_sources()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', s.id, 'name', s.name, 'provider', s.provider, 'counts', s.counts,
           'lastFetchedAt', s.last_fetched_at, 'errorCode', s.error_code, 'errorSince', s.error_since)
           order by lower(s.name), s.created_at), '[]')
    from calendar_sources s where auth.uid() is not null and s.profile_id = auth.uid()
$$;

-- Rename or switch on and off (H6 10). Off: Kordis does not fetch it and its busy times go in the same step. On:
-- fetch says the edge function should fetch it now. A null keeps what is there. Codes: ok, not_found, invalid.
create or replace function set_calendar_source(p_source uuid, p_name text, p_counts boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  s calendar_sources;
  name_in text := trim(coalesce(p_name, ''));
begin
  select * into s from calendar_sources where id = p_source and profile_id = auth.uid() for update;
  if not found or auth.uid() is null then return jsonb_build_object('code', 'not_found'); end if;
  if p_name is not null and (name_in = '' or length(name_in) > 80) then return jsonb_build_object('code', 'invalid'); end if;
  update calendar_sources
     set name = case when p_name is null then name else name_in end,
         counts = coalesce(p_counts, counts),
         error_code = case when p_counts is false then null else error_code end,
         error_since = case when p_counts is false then null else error_since end,
         updated_at = now()
   where id = s.id;
  if p_counts is false then delete from calendar_busy_times where source_id = s.id; end if;
  return jsonb_build_object('code', 'ok', 'fetch', p_counts is true and not s.counts);
end $$;

-- Remove a calendar: the address and the busy times go with it. Codes: ok, not_found.
create or replace function remove_calendar_source(p_source uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return jsonb_build_object('code', 'not_found'); end if;
  delete from calendar_sources where id = p_source and profile_id = auth.uid();
  if not found then return jsonb_build_object('code', 'not_found'); end if;
  return jsonb_build_object('code', 'ok');
end $$;

-- ------------------------------------------------------------------ 9. own calendars: for the edge functions
-- Add (p_source null) or replace the address (H6 10), after the edge function fetched it once: the source, its
-- address and its busy times in one step, so nothing is kept when it did not work. It counts at once. On replacing,
-- a null name or provider keeps the old one. Codes: ok (sourceId), not_found, invalid, too_many (twenty a person).
create or replace function save_calendar_source(p_actor uuid, p_source uuid, p_name text, p_provider text,
                                                p_address_encrypted text, p_busy jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  s calendar_sources;
  name_in text := trim(coalesce(p_name, ''));
  sid uuid := p_source;
begin
  if p_actor is null or not exists (select 1 from profiles p where p.id = p_actor and p.deleted_at is null) then
    return jsonb_build_object('code', 'not_found');
  end if;
  if p_source is not null then
    select * into s from calendar_sources where id = p_source and profile_id = p_actor for update;
    if not found then return jsonb_build_object('code', 'not_found'); end if;
  end if;
  if (p_source is null and name_in = '') or length(name_in) > 80
     or (p_name is not null and name_in = '')
     or (p_provider is not null and p_provider not in ('icloud', 'google', 'outlook', 'other'))
     or coalesce(length(p_address_encrypted), 0) not between 1 and 8192
     or not calendar_busy_valid(p_busy) then
    return jsonb_build_object('code', 'invalid');
  end if;
  if p_source is null then
    if (select count(*) from calendar_sources where profile_id = p_actor) >= 20 then
      return jsonb_build_object('code', 'too_many');
    end if;
    insert into calendar_sources (profile_id, name, provider, last_fetched_at)
    values (p_actor, name_in, coalesce(p_provider, 'other'), now()) returning id into sid;
  else
    update calendar_sources
       set name = case when p_name is null then name else name_in end, provider = coalesce(p_provider, provider),
           counts = true, last_fetched_at = now(), error_code = null, error_since = null, updated_at = now()
     where id = sid;
  end if;
  insert into calendar_source_addresses (source_id, address_encrypted) values (sid, p_address_encrypted)
  on conflict (source_id) do update set address_encrypted = excluded.address_encrypted, updated_at = now();
  perform calendar_busy_put(sid, p_busy);
  return jsonb_build_object('code', 'ok', 'sourceId', sid);
end $$;

-- What fetch-calendars fetched: all busy times of the calendar replaced. A calendar that was switched off in the
-- meantime keeps none. Codes: ok, not_found, off, invalid.
create or replace function replace_calendar_busy(p_source uuid, p_busy jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  s calendar_sources;
begin
  select * into s from calendar_sources where id = p_source for update;
  if not found then return jsonb_build_object('code', 'not_found'); end if;
  if not s.counts then return jsonb_build_object('code', 'off'); end if;
  if not calendar_busy_valid(p_busy) then return jsonb_build_object('code', 'invalid'); end if;
  perform calendar_busy_put(s.id, p_busy);
  update calendar_sources set last_fetched_at = now(), error_code = null, error_since = null, updated_at = now()
   where id = s.id;
  return jsonb_build_object('code', 'ok');
end $$;

-- Fetching did not work: the last times keep counting, and the list says since when (H6 10). Never the address.
-- Codes: ok, not_found, invalid.
create or replace function record_calendar_error(p_source uuid, p_error text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if p_error is null or p_error not in ('invalid', 'not_found', 'address', 'too_large', 'timeout') then
    return jsonb_build_object('code', 'invalid');
  end if;
  update calendar_sources set error_code = p_error, error_since = coalesce(error_since, now()), updated_at = now()
   where id = p_source;
  if not found then return jsonb_build_object('code', 'not_found'); end if;
  return jsonb_build_object('code', 'ok');
end $$;

-- The calendars to fetch: all that count, of accounts that are not deleted, or the one asked for.
create or replace function calendar_sources_to_fetch(p_source uuid default null)
returns table (source_id uuid, profile_id uuid, address_encrypted text, last_fetched_at timestamptz)
language sql stable security definer set search_path = public as $$
  select s.id, s.profile_id, a.address_encrypted, s.last_fetched_at
    from calendar_sources s
    join calendar_source_addresses a on a.source_id = s.id
    join profiles p on p.id = s.profile_id
   where s.counts and p.deleted_at is null and (p_source is null or s.id = p_source)
   order by s.last_fetched_at nulls first
$$;

-- ------------------------------------------------------------------ 10. availability per day (F5 10)
-- network_availability of 0002, whole, with one more kind of busy: a whole day in an own calendar that counts.
-- An item with times does not count here: an hour does not make a day he cannot. connection_availability and
-- my_availability read this function and follow.
create or replace function network_availability(target_profile uuid, from_day date, to_day date)
returns table (day date, is_available boolean)
language sql stable security definer set search_path = public as $$
  with days as (
    select d::date as day
      from generate_series(from_day::timestamp, to_day::timestamp, interval '1 day') d
     where to_day >= from_day
       and to_day - from_day <= 366
       and (target_profile = auth.uid() or in_network(target_profile))
  ),
  busy as (
    -- eigen blokkades: de hele dag, of de uren die hij erbij zette
    select d.day, coalesce(ab.hours, 24) as hours
      from days d
      join availability_blocks ab
        on ab.profile_id = target_profile
       and d.day between ab.starts_on and ab.ends_on
    union all
    -- vaste regels: een dag van de week waarop hij niet kan
    select d.day,
           case when ar.starts_at is null then 24
                else extract(epoch from (ar.ends_at - ar.starts_at)) / 3600 end
      from days d
      join availability_rules ar
        on ar.profile_id = target_profile
       and not ar.is_available
       and ar.weekday = extract(dow from d.day)
       and d.day >= ar.valid_from
       and (ar.valid_until is null or d.day <= ar.valid_until)
    union all
    -- geaccepteerde klussen: bij een dagprijs de uren van een dag, anders de hele dag
    select d.day,
           case when ts.rate_unit = 'day' then coalesce(ts.hours_per_day, 24) else 24 end
      from days d
      join bookings bk
        on bk.worker_profile_id = target_profile
       and bk.state = 'accepted'
       and d.day between bk.starts_on and bk.ends_on
      left join terms_sets ts on ts.id = bk.terms_set_id
    union all
    -- dagen die hij in een uitvraag heeft toegezegd, zolang die toezegging geldt.
    -- het bedrijf dat de uitvraag stuurde ziet hem daar zelf niet door bezet
    select d.day, 24
      from days d
      join connections c         on c.worker_profile_id = target_profile
      join inquiry_recipients rc on rc.connection_id = c.id
      join inquiries i           on i.id = rc.inquiry_id and i.state = 'sent'
      join inquiry_items it      on it.inquiry_id = i.id
      join inquiry_responses r   on r.inquiry_item_id = it.id and r.recipient_id = rc.id
     where r.outcome is null
       and r.valid_until >= current_date
       and ((r.answer = 'yes' and d.day between it.starts_on and it.ends_on)
         or (r.answer = 'partly' and d.day = any(r.available_days)))
       and (target_profile = auth.uid()
            or not has_org_role(i.org_id, array['owner','planner','project_lead']::org_role[]))
    union all
    -- een afspraak van een hele dag in een eigen agenda die meetelt (H6, F5 10)
    select d.day, 24
      from days d
     where exists (select 1 from calendar_busy_times t join calendar_sources s on s.id = t.source_id
                    where s.profile_id = target_profile and s.counts and t.all_day
                      and t.starts_at < ((d.day + 1)::timestamp at time zone 'Europe/Amsterdam')
                      and t.ends_at > (d.day::timestamp at time zone 'Europe/Amsterdam'))
  )
  select d.day,
         coalesce(sum(b.hours), 0) = 0
           or coalesce(sum(b.hours), 0) < (select p.busy_from_hours from profiles p
                                            where p.id = target_profile)
    from days d
    left join busy b on b.day = d.day
   group by d.day
   order by d.day
$$;

-- ------------------------------------------------------------------ 11. the inquiry per shift (D4 10)
-- Partly only on a line with a period: a shift or a single day is yes or no.
create or replace function inquiry_response_answer_kind()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.answer = 'partly' and exists (select 1 from inquiry_items it where it.id = new.inquiry_item_id
                                          and (it.shift_id is not null or it.ends_on = it.starts_on)) then
    raise exception 'partly needs a line with a period' using errcode = 'check_violation';
  end if;
  return new;
end $$;
create trigger inquiry_response_answer_kind before insert or update of answer on inquiry_responses
  for each row execute function inquiry_response_answer_kind();

-- One answer, one project: the lines he can do carry the same standing agreement and the same proposal for
-- other terms (the values of the set and its note; every line may have its own set with the same values). For an
-- inquiry from Team, one with a line per shift; an inquiry of periods without shifts keeps its terms per line, as
-- before Planning. Checked at the end of the transaction, after all lines are written.
create or replace function inquiry_response_same_terms()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  proj uuid;
  inq uuid;
begin
  select it.project_id, it.inquiry_id into proj, inq from inquiry_items it where it.id = new.inquiry_item_id;
  if not exists (select 1 from inquiry_items x where x.inquiry_id = inq and x.shift_id is not null) then
    return null;
  end if;
  if (select count(distinct jsonb_build_object('agreement', r.standing_agreement_id,
                                               'terms', terms_values(r.proposed_terms_set_id),
                                               'note', r.terms_note))
        from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
       where r.recipient_id = new.recipient_id and it.project_id = proj and r.answer <> 'no') > 1 then
    raise exception 'one project, one agreement and one proposal' using errcode = 'check_violation';
  end if;
  return null;
end $$;
create constraint trigger inquiry_response_same_terms after insert or update on inquiry_responses
  deferrable initially deferred for each row execute function inquiry_response_same_terms();

-- ------------------------------------------------------------------ 12. security per row
alter table reviews enable row level security;
alter table review_answers enable row level security;
alter table connection_notes enable row level security;
alter table calendar_sources enable row level security;
alter table calendar_source_addresses enable row level security;
alter table calendar_busy_times enable row level security;

revoke insert, update, delete on reviews, review_answers, calendar_sources, calendar_busy_times from authenticated;
revoke all on calendar_source_addresses from authenticated;
revoke all on reviews, review_answers, connection_notes, calendar_sources, calendar_source_addresses,
              calendar_busy_times from anon;

-- His own side always, the other side once readable (J9 7). A medewerker reads none.
create policy reviews_select on reviews for select using (can_read_review(booking_id, side));
create policy review_answers_select on review_answers for select using (can_read_review_answers(review_id));

-- Owner and planner of the company of the relation read and write it (E10 10). Not a project lead.
create policy connection_notes_all on connection_notes for all
  using (has_org_role(org_id, array['owner', 'planner']::org_role[]))
  with check (has_org_role(org_id, array['owner', 'planner']::org_role[])
              and connection_hiring_org(connection_id) = org_id);
grant select, insert, update, delete on connection_notes to authenticated;

-- His own calendars and their times; nobody else. The addresses: no policy at all.
create policy calendar_sources_select on calendar_sources for select using (profile_id = auth.uid());
create policy calendar_busy_times_select on calendar_busy_times for select using (owns_calendar_source(source_id));

-- ------------------------------------------------------------------ 13. who may call what
do $$
declare
  f text;
begin
  foreach f in array array[
    'review_term_days()', 'review_last_day(uuid)', 'review_until(uuid)', 'review_readable(uuid)',
    'review_reader_side(uuid)', 'can_read_review(uuid, text)', 'can_read_review_answers(uuid)',
    'review_company_recipient(bookings)', 'submit_review(uuid, uuid, jsonb, text)', 'queue_review_asks()',
    'reviews_for_profile(uuid)', 'connection_hiring_org(uuid)', 'connection_notes_stamp()',
    'owns_calendar_source(uuid)', 'calendar_busy_valid(jsonb)', 'calendar_busy_put(uuid, jsonb)',
    'calendar_busy(uuid, timestamptz, timestamptz)', 'my_calendar_sources()', 'set_calendar_source(uuid, text, boolean)',
    'remove_calendar_source(uuid)', 'save_calendar_source(uuid, uuid, text, text, text, jsonb)',
    'replace_calendar_busy(uuid, jsonb)', 'record_calendar_error(uuid, text)', 'calendar_sources_to_fetch(uuid)',
    'inquiry_response_answer_kind()', 'inquiry_response_same_terms()'] loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
  end loop;
  -- The writes are for the edge functions and the daily run.
  foreach f in array array[
    'submit_review(uuid, uuid, jsonb, text)', 'queue_review_asks()',
    'save_calendar_source(uuid, uuid, text, text, text, jsonb)', 'replace_calendar_busy(uuid, jsonb)',
    'record_calendar_error(uuid, text)', 'calendar_sources_to_fetch(uuid)'] loop
    execute format('grant execute on function %s to service_role', f);
  end loop;
  -- The policies call these as the reader; the rest is for the browser.
  foreach f in array array[
    'can_read_review(uuid, text)', 'can_read_review_answers(uuid)', 'connection_hiring_org(uuid)',
    'owns_calendar_source(uuid)', 'reviews_for_profile(uuid)', 'my_calendar_sources()',
    'set_calendar_source(uuid, text, boolean)', 'remove_calendar_source(uuid)'] loop
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;
