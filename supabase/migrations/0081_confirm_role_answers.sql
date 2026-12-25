-- 0081 Afronden in een keer per persoon en per rol (BOUWPLAN P.11a; DOSSIER 3.4, E9, ARCHITECTUUR).
-- 1. How an answer was confirmed (confirmed_how) and, at question 7, 8 and 9, the facts of the agreement that
--    were on the screen (facts_seen). set_dossier_answer writes 'single'.
-- 2. The facts of the agreement of a job, one text to compare them by (terms_fingerprint), the same on every side.
-- 3. Ik heb alles gelezen (confirm_role_answers): every unconfirmed answer of the role that still equals the role,
--    for this one person, under the name of who confirms. Deviations, choices and 12 and 13 stay.
-- 4. Ook voor de andere van de rol (confirm_role_answers_for_role): the same for a list of names, with 7, 8 and 9
--    only where the agreement is the one on the screen. Refused when the role changed after the screen loaded.
-- 5. E9 reads how each answer was confirmed, the facts, and the other people of the role.
-- 6. Nobody is confirmed silently: a role answer saved unchanged is no change; a changed role answer (its value,
--    or the note a dossier carried) resets only that question in draft dossiers; an answer at 7, 8 or 9 saved
--    after the agreement changed on the screen is refused; changed facts reset 7, 8 and 9; taking over the role keeps what still holds.
-- 7. The dossier and its snapshot say how each answer was confirmed. The tab Mensen knows when only 12 and 13 are left.

-- ------------------------------------------------------------------ 1. the columns
alter table dossier_answers
  add column confirmed_how text not null default 'single'
    check (confirmed_how in ('single', 'all_person', 'all_role')),
  add column facts_seen jsonb;

-- ------------------------------------------------------------------ 2. the facts of the agreement
-- What booking_terms_facts gives, without the check on who reads: for the functions below, also when the service
-- role counts. booking_terms_facts stays the reader with the check.
create or replace function terms_facts_of(target_booking uuid)
returns table (
  first_side             text,
  proposals              bigint,
  both_sides_proposed    boolean,
  deviates_from_standing boolean,
  rate_unit              text
)
language sql stable security definer set search_path = public as $$
  with b as (
    select * from bookings where id = target_booking
  ),
  p as (
    select tp.side, tp.created_at, tp.booking_id
      from terms_proposals tp
      join b on tp.booking_id = b.id
             or (b.standing_agreement_id is not null
                 and tp.standing_agreement_id = b.standing_agreement_id)
  )
  select (select side from p order by created_at limit 1),
         (select count(*) from p),
         (select count(distinct side) > 1 from p),
         b.standing_agreement_id is not null
           and exists (select 1 from standing_agreements s
                        where s.id = b.standing_agreement_id
                          and s.terms_set_id is distinct from b.terms_set_id),
         (select ts.rate_unit from terms_sets ts where ts.id = b.terms_set_id)
    from b
$$;

create or replace function booking_terms_facts(target_booking uuid)
returns table (
  first_side             text,
  proposals              bigint,
  both_sides_proposed    boolean,
  deviates_from_standing boolean,
  rate_unit              text
)
language sql stable security definer set search_path = public as $$
  select f.* from terms_facts_of(target_booking) f where can_read_booking(target_booking)
$$;

-- The facts at question 7, 8 and 9 as one text: who brought in the terms, whether the other adjusted them,
-- whether the job differs from the standing agreement, the unit and the price in cents. Two jobs with the same
-- text have the same agreement as E9 shows it.
create or replace function terms_fingerprint(target_booking uuid)
returns text language sql stable security definer set search_path = public as $$
  select 'side:' || coalesce(f.first_side, 'none')
         || '|adjusted:' || coalesce(f.both_sides_proposed, false)::text
         || '|deviates:' || coalesce(f.deviates_from_standing, false)::text
         || '|unit:' || coalesce(f.rate_unit, 'none')
         || '|rate:' || coalesce(ts.rate_cents::text, 'none')
    from bookings b
    left join lateral terms_facts_of(b.id) f on true
    left join terms_sets ts on ts.id = b.terms_set_id
   where b.id = target_booking
$$;

-- The facts as E9 shows them at question 7, 8 and 9, with the fingerprint. Kept with an answer as facts_seen.
create or replace function booking_terms_seen(target_booking uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'termsBy', case f.first_side when 'worker' then booking_person_name(b) when 'hiring_org' then org_display_name(b.hiring_org_id) end,
    'adjustedBy', case when f.both_sides_proposed then
                    case f.first_side when 'worker' then org_display_name(b.hiring_org_id) else booking_person_name(b) end end,
    'deviates', coalesce(f.deviates_from_standing, false),
    'rateUnit', f.rate_unit,
    'rateCents', ts.rate_cents,
    'fingerprint', terms_fingerprint(b.id))
    from bookings b
    left join lateral terms_facts_of(b.id) f on true
    left join terms_sets ts on ts.id = b.terms_set_id
   where b.id = target_booking
$$;

-- ------------------------------------------------------------------ helpers of the role
-- The answers of the roles of a job that hold for the person: every role of the job answered the question, not as
-- a proposal, with the same value. The note only when the job has one role; the first role that answered is where
-- it came from (as set_dossier_answer).
create or replace function role_agreed_answers(p_booking uuid)
returns table (question_id uuid, value text, note text, project_role_id uuid, answered_by uuid, answered_at timestamptz)
language sql stable security definer set search_path = public as $$
  with roles as (select br.project_role_id from booking_roles br where br.booking_id = p_booking),
  a as (
    select pra.*
      from roles r
      join project_role_answers pra on pra.project_role_id = r.project_role_id and not pra.is_proposal
      join checklist_questions q on q.id = pra.question_id and q.scope = 'role'
  ),
  agreed as (
    select a.question_id from a group by a.question_id
    having count(*) = (select count(*) from roles) and min(a.value) = max(a.value)
  )
  select distinct on (a.question_id) a.question_id, a.value,
         case when (select count(*) from roles) = 1 then a.note end,
         a.project_role_id, a.answered_by, a.answered_at
    from a join agreed g on g.question_id = a.question_id
   order by a.question_id, a.answered_at
$$;

-- When the answers of a role last changed, and of all the roles of a job. The screen sends it back, so a change
-- in between is noticed (stale).
create or replace function role_answered_at(p_role uuid)
returns timestamptz language sql stable security definer set search_path = public as $$
  select max(pra.answered_at)
    from project_role_answers pra join checklist_questions q on q.id = pra.question_id and q.scope = 'role'
   where pra.project_role_id = p_role and not pra.is_proposal
$$;

create or replace function booking_role_answered_at(p_booking uuid)
returns timestamptz language sql stable security definer set search_path = public as $$
  select max(role_answered_at(br.project_role_id)) from booking_roles br where br.booking_id = p_booking
$$;

-- Two moments are the same at the millisecond: the screen keeps no more than that.
create or replace function same_moment(a timestamptz, b timestamptz)
returns boolean language sql immutable as $$
  select a is not null and b is not null and date_trunc('milliseconds', a) = date_trunc('milliseconds', b)
$$;

-- Confirm what the role answered, in one statement: every role answer that holds for the person and has no
-- confirmed answer and no answer of his own in this dossier. 7, 8 and 9 only with p_with_terms, then with the
-- facts that were on the screen. Internal: confirm_role_answers and confirm_role_answers_for_role check the rights.
create or replace function confirm_role_rows(p_dossier uuid, p_how text, p_with_terms boolean)
returns integer language plpgsql security definer set search_path = public as $$
declare
  d dossiers;
  facts jsonb;
  n integer;
begin
  select * into d from dossiers where id = p_dossier;
  if d.id is null or d.state <> 'draft' then return 0; end if;
  facts := booking_terms_seen(d.booking_id);

  insert into dossier_answers (dossier_id, question_id, value, note, source, project_role_id, role_answered_by,
                               role_answered_at, role_values, answered_by, answered_at, confirmed_at, confirmed_how,
                               facts_seen)
  select d.id, ra.question_id, ra.value, ra.note, 'role', ra.project_role_id, ra.answered_by, ra.answered_at, null,
         auth.uid(), now(), now(), p_how, case when q.review_at_completion then facts end
    from role_agreed_answers(d.booking_id) ra
    join checklist_questions q on q.id = ra.question_id and q.checklist_version_id = d.checklist_version_id
   where (p_with_terms or not q.review_at_completion)
     and not exists (select 1 from dossier_answers x
                      where x.dossier_id = d.id and x.question_id = ra.question_id
                        and (x.confirmed_at is not null or x.source <> 'role'))
  on conflict (dossier_id, question_id) do update
     set value = excluded.value, note = excluded.note, source = excluded.source,
         project_role_id = excluded.project_role_id, role_answered_by = excluded.role_answered_by,
         role_answered_at = excluded.role_answered_at, role_values = null,
         answered_by = excluded.answered_by, answered_at = excluded.answered_at, confirmed_at = excluded.confirmed_at,
         confirmed_how = excluded.confirmed_how, facts_seen = excluded.facts_seen
   -- Written in between by someone else (a confirmed answer or a deviation): it stays.
   where dossier_answers.confirmed_at is null and dossier_answers.source = 'role';
  get diagnostics n = row_count;

  if n > 0 then perform clear_dossier_outcome(d.id); end if;
  return n;
end $$;

-- Where a job stands for Ook voor de andere van de rol: not_found (not a job of this role that is sent or
-- accepted), locked, not_accepted, role_open (a role of the job has a question open or a proposal),
-- multi_role (the roles of the job answer differently), done (nothing of the role left to confirm) or ready.
create or replace function role_booking_reason(p_role uuid, p_booking uuid)
returns text language plpgsql stable security definer set search_path = public as $$
declare
  b bookings;
  d dossiers;
  r project_roles;
begin
  select * into b from bookings where id = p_booking;
  select * into r from project_roles where id = p_role;
  if b.id is null or r.id is null or b.archived_at is not null or b.state not in ('sent', 'accepted')
     or not exists (select 1 from booking_roles br where br.booking_id = b.id and br.project_role_id = p_role) then
    return 'not_found';
  end if;
  select * into d from dossiers where booking_id = b.id and state <> 'withdrawn';
  if d.state = 'locked' then return 'locked'; end if;
  if b.state <> 'accepted' then return 'not_accepted'; end if;
  if exists (
    select 1 from booking_roles br
      join project_roles pr on pr.id = br.project_role_id
      join checklist_questions q on q.checklist_version_id = pr.checklist_version_id and q.scope = 'role'
     where br.booking_id = b.id
       and not exists (select 1 from project_role_answers a
                        where a.project_role_id = pr.id and a.question_id = q.id and not a.is_proposal)) then
    return 'role_open';
  end if;
  if (select count(distinct pr.checklist_version_id) from booking_roles br join project_roles pr on pr.id = br.project_role_id
       where br.booking_id = b.id) > 1
     or (select count(*) from role_agreed_answers(b.id))
        < (select count(*) from checklist_questions q where q.checklist_version_id = r.checklist_version_id and q.scope = 'role') then
    return 'multi_role';
  end if;
  if d.id is not null and not exists (
    select 1 from role_agreed_answers(b.id) ra
     where not exists (select 1 from dossier_answers x
                        where x.dossier_id = d.id and x.question_id = ra.question_id
                          and (x.confirmed_at is not null or x.source <> 'role'))) then
    return 'done';
  end if;
  return 'ready';
end $$;

-- ------------------------------------------------------------------ 3. Ik heb alles gelezen
-- One person, one call. With the moment of the role and the fingerprint the screen showed, a change in between is
-- refused as stale; without them the answers as they are now. Outcomes: ok with the count, stale, not_found.
create or replace function confirm_role_answers(p_dossier uuid, p_role_answered_at timestamptz default null,
                                                p_facts text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  d dossiers;
  n integer;
begin
  select * into d from dossiers where id = p_dossier for update;
  if d.id is null or d.state <> 'draft' or not manages_booking(d.booking_id) then
    return jsonb_build_object('code', 'not_found');
  end if;
  if (p_role_answered_at is not null and not same_moment(p_role_answered_at, booking_role_answered_at(d.booking_id)))
     or (p_facts is not null and p_facts is distinct from terms_fingerprint(d.booking_id)) then
    return jsonb_build_object('code', 'stale');
  end if;
  n := confirm_role_rows(d.id, 'all_person', true);
  return jsonb_build_object('code', 'ok', 'count', n);
end $$;

-- ------------------------------------------------------------------ 4. Ook voor de andere van de rol
-- For a list of jobs of one role, at most 500. Per job a dossier as open_dossier starts it, then the same as
-- Ik heb alles gelezen, under the name of who confirms, as all_role. 7, 8 and 9 only for a job whose fingerprint is
-- p_facts, the one on the screen; for the others they stay open (ok_without_terms). Refused per job: stale when
-- the role changed after p_role_answered_at, and not_found, locked, not_accepted, role_open, multi_role.
create or replace function confirm_role_answers_for_role(p_role uuid, p_bookings uuid[], p_role_answered_at timestamptz,
                                                         p_facts text)
returns table (booking_id uuid, dossier_id uuid, result text, confirmed integer)
language plpgsql security definer set search_path = public as $$
declare
  allowed boolean;
  current_at timestamptz;
  bk uuid;
  reason text;
  did uuid;
  with_terms boolean;
begin
  if coalesce(array_length(p_bookings, 1), 0) > 500 then
    raise exception 'At most 500 jobs at once';
  end if;
  allowed := exists (select 1 from project_roles pr where pr.id = p_role and pr.archived_at is null)
             and can_manage_project_role(p_role);
  current_at := role_answered_at(p_role);

  for bk in select distinct x from unnest(coalesce(p_bookings, '{}')) x where x is not null order by 1 loop
    booking_id := bk; dossier_id := null; confirmed := 0;
    reason := case when allowed and manages_booking(bk) then role_booking_reason(p_role, bk) else 'not_found' end;
    if reason in ('ready', 'done') and not same_moment(p_role_answered_at, current_at) then
      reason := 'stale';
    end if;
    if reason in ('ready', 'done') then
      select d.id into did from dossiers d where d.booking_id = bk and d.state <> 'withdrawn';
      if did is null then
        did := start_dossier(bk);
        update dossiers set role_answers_taken_at = now() where id = did;
      end if;
      with_terms := p_facts is not null and terms_fingerprint(bk) = p_facts;
      confirmed := confirm_role_rows(did, 'all_role', with_terms);
      dossier_id := did;
      result := case when not with_terms and exists (
                       select 1 from dossiers d join checklist_questions q on q.checklist_version_id = d.checklist_version_id
                        where d.id = did and q.review_at_completion
                          and not exists (select 1 from dossier_answers a
                                           where a.dossier_id = d.id and a.question_id = q.id and a.confirmed_at is not null))
                     then 'ok_without_terms' else 'ok' end;
    else
      result := reason;
    end if;
    return next;
  end loop;
end $$;

-- The other people of a role for E9, without the one on the screen: who can be included (reason null) and who not,
-- with why. Who is done with the role or is not a job of the role is left out.
create or replace function role_others(p_role uuid, p_except uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'bookingId', ob.id,
           'dossierId', od.id,
           'personName', booking_person_name(ob),
           'facts', booking_terms_seen(ob.id) - 'fingerprint',
           'fingerprint', terms_fingerprint(ob.id),
           'sameFacts', terms_fingerprint(ob.id) = terms_fingerprint(p_except),
           'reason', nullif(x.reason, 'ready'))
         order by booking_person_name(ob), ob.id), '[]')
    from booking_roles br
    join bookings ob on ob.id = br.booking_id
    cross join lateral (select role_booking_reason(p_role, ob.id) as reason) x
    left join dossiers od on od.booking_id = ob.id and od.state <> 'withdrawn'
   where br.project_role_id = p_role and ob.id <> p_except and x.reason not in ('not_found', 'done')
     and manages_booking(ob.id)
$$;

-- ------------------------------------------------------------------ 1. set_dossier_answer writes how
-- As 0047, and now 'single', with the facts on the screen at question 7, 8 and 9. The screen sends the
-- fingerprint it showed (shown_facts); another agreement since then is refused, so facts_seen is what was seen.
drop function set_dossier_answer(uuid, uuid, text, text);
create function set_dossier_answer(target_dossier uuid, target_question uuid,
                                   new_value text, new_note text default null, shown_facts text default null)
returns text language plpgsql security definer set search_path = public as $$
declare
  d dossiers;
  q checklist_questions;
  roles jsonb;
  n_values integer;
  role_value text;
  src text;
  from_role uuid;
  from_role_by uuid;
  from_role_at timestamptz;
  clean_note text := nullif(trim(coalesce(new_note, '')), '');
begin
  select * into d from dossiers where id = target_dossier;
  if d.id is null or d.state <> 'draft' or not manages_booking(d.booking_id) then
    raise exception 'Not allowed to answer in this dossier';
  end if;

  select * into q from checklist_questions
   where id = target_question and checklist_version_id = d.checklist_version_id;
  if q.id is null then
    raise exception 'Question does not belong to this dossier';
  end if;
  if not exists (select 1 from jsonb_array_elements(q.options) o where o ->> 'value' = new_value) then
    raise exception 'Unknown answer for this question';
  end if;
  if clean_note is not null and length(clean_note) > 2000 then
    raise exception 'A note is at most 2000 characters';
  end if;
  if q.review_at_completion and shown_facts is not null
     and shown_facts is distinct from terms_fingerprint(d.booking_id) then
    raise exception 'The agreement changed since the screen loaded';
  end if;

  if q.scope = 'person' then
    src := 'person';
  else
    select jsonb_agg(jsonb_build_object('project_role_id', pr.id, 'role_name', pr.name, 'value', pra.value) order by pr.name),
           count(distinct pra.value), min(pra.value)
      into roles, n_values, role_value
      from booking_roles br
      join project_roles pr on pr.id = br.project_role_id
      join project_role_answers pra on pra.project_role_id = pr.id and pra.question_id = q.id and not pra.is_proposal
     where br.booking_id = d.booking_id;

    if n_values > 1 then
      src := 'chosen';
    elsif role_value = new_value then
      src := 'role';
    else
      src := 'deviation';
    end if;
  end if;

  if src in ('deviation', 'chosen') and clean_note is null then
    raise exception 'A deviation from the role needs a note';
  end if;

  if src = 'role' then
    select pra.project_role_id, pra.answered_by, pra.answered_at
      into from_role, from_role_by, from_role_at
      from booking_roles br
      join project_role_answers pra on pra.project_role_id = br.project_role_id and pra.question_id = q.id
                                   and not pra.is_proposal
     where br.booking_id = d.booking_id
     order by pra.answered_at
     limit 1;
  end if;

  insert into dossier_answers (dossier_id, question_id, value, note, source, project_role_id, role_answered_by,
                               role_answered_at, role_values, answered_by, answered_at, confirmed_at, confirmed_how,
                               facts_seen)
  values (d.id, q.id, new_value, clean_note, src, from_role, from_role_by, from_role_at,
          case when src in ('deviation', 'chosen') then roles end, auth.uid(), now(), now(), 'single',
          case when q.review_at_completion then booking_terms_seen(d.booking_id) end)
  on conflict (dossier_id, question_id) do update
     set value = excluded.value, note = excluded.note, source = excluded.source,
         project_role_id = excluded.project_role_id, role_answered_by = excluded.role_answered_by,
         role_answered_at = excluded.role_answered_at, role_values = excluded.role_values,
         answered_by = excluded.answered_by, answered_at = excluded.answered_at, confirmed_at = excluded.confirmed_at,
         confirmed_how = excluded.confirmed_how, facts_seen = excluded.facts_seen;

  perform clear_dossier_outcome(d.id);
  return src;
end $$;

-- ------------------------------------------------------------------ 6. nobody is confirmed silently
-- A role answer that changed value: in every draft dossier of a job with this role, what came from the role at
-- this question goes, and what the roles now share is set out again, not confirmed. Other questions stay.
create or replace function reset_role_question(p_role uuid, p_question uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  d dossiers;
  gone integer;
  added integer;
begin
  for d in select x.* from dossiers x join booking_roles br on br.booking_id = x.booking_id
            where br.project_role_id = p_role and x.state = 'draft' loop
    delete from dossier_answers a where a.dossier_id = d.id and a.question_id = p_question and a.source = 'role';
    get diagnostics gone = row_count;
    insert into dossier_answers (dossier_id, question_id, value, note, source, project_role_id, role_answered_by,
                                 role_answered_at, answered_by)
    select d.id, ra.question_id, ra.value, ra.note, 'role', ra.project_role_id, ra.answered_by, ra.answered_at,
           coalesce(auth.uid(), ra.answered_by)
      from role_agreed_answers(d.booking_id) ra
     where ra.question_id = p_question
    on conflict (dossier_id, question_id) do nothing;
    get diagnostics added = row_count;
    if gone + added > 0 then perform clear_dossier_outcome(d.id); end if;
  end loop;
end $$;

-- Only the note of a role answer changed: in a draft dossier of a job with only this role, the answer that carried
-- the old note is set out again with the new one, not confirmed. With more roles the dossier has no note of the role.
create or replace function reset_role_note(p_role uuid, p_question uuid, p_old_note text)
returns void language plpgsql security definer set search_path = public as $$
declare
  d dossiers;
  gone integer;
begin
  for d in select x.* from dossiers x join booking_roles br on br.booking_id = x.booking_id
            where br.project_role_id = p_role and x.state = 'draft'
              and (select count(*) from booking_roles o where o.booking_id = x.booking_id) = 1 loop
    delete from dossier_answers a
     where a.dossier_id = d.id and a.question_id = p_question and a.source = 'role'
       and a.note is not distinct from p_old_note;
    get diagnostics gone = row_count;
    if gone > 0 then
      insert into dossier_answers (dossier_id, question_id, value, note, source, project_role_id, role_answered_by,
                                   role_answered_at, answered_by)
      select d.id, ra.question_id, ra.value, ra.note, 'role', ra.project_role_id, ra.answered_by, ra.answered_at,
             coalesce(auth.uid(), ra.answered_by)
        from role_agreed_answers(d.booking_id) ra
       where ra.question_id = p_question
      on conflict (dossier_id, question_id) do nothing;
      perform clear_dossier_outcome(d.id);
    end if;
  end loop;
end $$;

-- Answer one question of a role (E11 deel 2), as 0039. Saved unchanged is no change: the moment stays, and no
-- dossier sees the role as changed. A new value resets that question in the draft dossiers of the role; a new note
-- the answers that carried the old one.
create or replace function answer_role_question(p_role uuid, p_question uuid, p_value text, p_note text default null)
returns text language plpgsql security definer set search_path = public as $$
declare
  r project_roles;
  before project_role_answers;
  clean_note text := nullif(btrim(p_note), '');
begin
  select * into r from project_roles where id = p_role and archived_at is null;
  if r.id is null then return 'not_found'; end if;
  if not can_manage_project_role(p_role) then return 'not_allowed'; end if;
  if not exists (select 1 from checklist_questions q
                  where q.id = p_question and q.checklist_version_id = r.checklist_version_id and q.scope = 'role'
                    and exists (select 1 from jsonb_array_elements(q.options) o where o ->> 'value' = p_value)) then
    return 'invalid';
  end if;
  select * into before from project_role_answers where project_role_id = p_role and question_id = p_question;
  if before.id is not null and not before.is_proposal and before.value = p_value
     and before.note is not distinct from clean_note then
    return 'ok';
  end if;
  insert into project_role_answers (project_role_id, question_id, value, note, answered_by, answered_at, is_proposal)
  values (p_role, p_question, p_value, clean_note, auth.uid(), now(), false)
  on conflict (project_role_id, question_id) do update
     set value = excluded.value, note = excluded.note, answered_by = excluded.answered_by,
         answered_at = excluded.answered_at, is_proposal = false;
  if before.id is not null and before.value is distinct from p_value then
    perform reset_role_question(p_role, p_question);
  elsif before.id is not null and before.note is distinct from clean_note then
    perform reset_role_note(p_role, p_question, before.note);
  end if;
  return 'ok';
end $$;

-- Neem de nieuwe antwoorden over (E9 5), as 0047: only what came from the role and no longer holds goes, and is
-- set out again. What still equals the role keeps its confirmation.
create or replace function adopt_role_answers(p_dossier uuid)
returns text language plpgsql security definer set search_path = public as $$
declare
  d dossiers;
  gone integer;
  added integer;
begin
  select * into d from dossiers where id = p_dossier;
  if d.id is null or d.state <> 'draft' or not manages_booking(d.booking_id) then return 'not_found'; end if;
  delete from dossier_answers a
   where a.dossier_id = d.id and a.source = 'role'
     and not exists (select 1 from role_agreed_answers(d.booking_id) ra
                      where ra.question_id = a.question_id and ra.value = a.value);
  get diagnostics gone = row_count;
  added := prefill_dossier_answers(d.id);
  update dossiers set role_answers_taken_at = now() where id = d.id;
  if gone + added > 0 then perform clear_dossier_outcome(d.id); end if;
  return 'ok';
end $$;

-- Changed facts of the agreement: 7, 8 and 9 confirmed with other facts on the screen are open again in the draft
-- dossier of the job. An answer from before 0081 has no facts_seen and is open again as well.
create or replace function reset_terms_answers(p_booking uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  d dossiers;
  fp text := terms_fingerprint(p_booking);
  n integer;
begin
  for d in select * from dossiers where booking_id = p_booking and state = 'draft' loop
    update dossier_answers a
       set confirmed_at = null, confirmed_how = 'single', facts_seen = null
      from checklist_questions q
     where a.dossier_id = d.id and q.id = a.question_id and q.review_at_completion and a.confirmed_at is not null
       and (a.facts_seen ->> 'fingerprint') is distinct from fp;
    get diagnostics n = row_count;
    if n > 0 then perform clear_dossier_outcome(d.id); end if;
  end loop;
end $$;

create or replace function terms_changed_on_booking()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform reset_terms_answers(new.id);
  return null;
end $$;
create trigger bookings_terms_changed
  after update of terms_set_id, standing_agreement_id on bookings
  for each row when (old.terms_set_id is distinct from new.terms_set_id
                     or old.standing_agreement_id is distinct from new.standing_agreement_id)
  execute function terms_changed_on_booking();

create or replace function terms_changed_by_proposal()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  bk uuid;
begin
  for bk in select b.id from bookings b
             where b.id = new.booking_id
                or (new.standing_agreement_id is not null and b.standing_agreement_id = new.standing_agreement_id) loop
    perform reset_terms_answers(bk);
  end loop;
  return null;
end $$;
create trigger terms_proposals_change_facts
  after insert on terms_proposals
  for each row execute function terms_changed_by_proposal();

create or replace function terms_changed_on_agreement()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  bk uuid;
begin
  for bk in select b.id from bookings b where b.standing_agreement_id = new.id loop
    perform reset_terms_answers(bk);
  end loop;
  return null;
end $$;
create trigger standing_agreements_terms_changed
  after update of terms_set_id on standing_agreements
  for each row when (old.terms_set_id is distinct from new.terms_set_id)
  execute function terms_changed_on_agreement();

-- ------------------------------------------------------------------ 5. what E9 reads
-- As 0047, and now: per answer how and by whom it was confirmed and the facts on the screen; per role answer who
-- answered and when; when the roles last changed and the fingerprint of the agreement, to send back; and per role
-- of the job the other people of that role (role_others).
create or replace function dossier_completion(p_dossier uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  d dossiers;
  b bookings;
  p projects;
  v checklist_versions;
  visible boolean;
  facts record;
  inquiries record;
  person text;
begin
  select * into d from dossiers where id = p_dossier;
  if d.id is null or d.state = 'withdrawn' or not manages_booking(d.booking_id) then return null; end if;
  select * into b from bookings where id = d.booking_id;
  if d.state = 'locked' then
    return jsonb_build_object('state', 'locked', 'id', d.id, 'bookingId', b.id);
  end if;
  select * into p from projects where id = b.project_id;
  select * into v from checklist_versions where id = d.checklist_version_id;
  visible := b.state = 'accepted'
             or exists (select 1 from connections c where c.id = b.connection_id and c.shares_passport);
  select * into facts from booking_terms_facts(b.id);
  person := coalesce(nullif(person_name(b.worker_profile_id), ''), b.invite_name, b.invite_email);
  select * into inquiries from inquiry_history(b.connection_id);

  return jsonb_build_object(
    'state', 'draft',
    'id', d.id,
    'bookingId', b.id,
    'bookingState', b.state,
    'projectId', p.id,
    'projectName', p.name,
    'personName', person,
    'orgName', org_display_name(b.hiring_org_id),
    'roles', (select coalesce(jsonb_agg(jsonb_build_object('id', pr.id, 'name', pr.name) order by pr.name), '[]')
                from booking_roles br join project_roles pr on pr.id = br.project_role_id where br.booking_id = b.id),
    'hasOutcome', d.outcome is not null,
    'remindedToday', booking_reminded_today(b),
    'roleChanged', exists (
        select 1 from booking_roles br join project_role_answers a on a.project_role_id = br.project_role_id
         where br.booking_id = b.id and not a.is_proposal
           and a.answered_at > coalesce(d.role_answers_taken_at, d.created_at)),
    'roleAnsweredAt', booking_role_answered_at(b.id),
    'termsFingerprint', terms_fingerprint(b.id),
    'intakeVisible', visible,
    'intake', case when visible then intake_summary_for(b.worker_profile_id, b.starts_on) end,
    'source', jsonb_build_object('version', v.version, 'note', v.source_note, 'url', v.source_url,
                                 'lastCheckedAt', v.last_checked_at),
    'facts', jsonb_build_object(
        'termsBy', case facts.first_side when 'worker' then person when 'hiring_org' then org_display_name(b.hiring_org_id) end,
        'adjustedBy', case when facts.both_sides_proposed then
                        case facts.first_side when 'worker' then org_display_name(b.hiring_org_id) else person end end,
        'deviates', coalesce(facts.deviates_from_standing, false),
        'rateUnit', facts.rate_unit,
        'terms', terms_values(b.terms_set_id),
        'threshold', job_threshold(b.starts_on),
        'inquiries', case when coalesce(inquiries.asked, 0) > 0
                       then jsonb_build_object('asked', inquiries.asked, 'declined', inquiries.said_no) end),
    'others', (select coalesce(jsonb_agg(jsonb_build_object(
                  'roleId', pr.id, 'roleName', pr.name, 'roleAnsweredAt', role_answered_at(pr.id),
                  'people', role_others(pr.id, b.id)) order by pr.name), '[]')
                 from booking_roles br join project_roles pr on pr.id = br.project_role_id where br.booking_id = b.id),
    'questions', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', q.id,
        'number', q.sort_order,
        'viewpointName', t(q.viewpoint_name),
        'question', t(q.question),
        'help', t(q.help),
        'scope', q.scope,
        'open', q.review_at_completion,
        'fact', q.shows_fact,
        'allowsNote', q.allows_note,
        'options', (select jsonb_agg(jsonb_build_object('value', o ->> 'value', 'label', t(o -> 'label')) order by o ->> 'value')
                      from jsonb_array_elements(q.options) o),
        'hints', coalesce((select jsonb_agg(t(h.help) order by h.sort_order) from checklist_question_hints h
                            join organizations o on o.id = b.hiring_org_id
                           where h.question_id = q.id and h.sector_key = o.sector_key), '[]'),
        'roleAnswers', case when q.scope = 'role' then (
            select coalesce(jsonb_agg(jsonb_build_object('roleId', pr.id, 'roleName', pr.name, 'value', a.value, 'note', a.note,
                                                         'answeredBy', person_name(a.answered_by), 'answeredAt', a.answered_at)
                                      order by pr.name), '[]')
              from booking_roles br join project_roles pr on pr.id = br.project_role_id
              join project_role_answers a on a.project_role_id = pr.id and a.question_id = q.id and not a.is_proposal
             where br.booking_id = b.id) end,
        'answer', (select jsonb_build_object('value', da.value, 'note', da.note, 'source', da.source,
                                             'confirmed', da.confirmed_at is not null,
                                             'confirmedHow', case when da.confirmed_at is not null then da.confirmed_how end,
                                             'confirmedBy', case when da.confirmed_at is not null then person_name(da.answered_by) end,
                                             'confirmedAt', da.confirmed_at,
                                             'factsSeen', da.facts_seen)
                     from dossier_answers da where da.dossier_id = d.id and da.question_id = q.id))
      order by q.sort_order), '[]')
      from checklist_questions q where q.checklist_version_id = d.checklist_version_id));
end $$;

-- ------------------------------------------------------------------ 7. the dossier and the tab Mensen
-- The questions in the dossier, and so in its snapshot and the bundle, say how and by whom each was confirmed, and
-- at 7, 8 and 9 the facts that were on the screen.
do $$
declare
  src text;
begin
  src := pg_get_functiondef('dossier_content(uuid)'::regprocedure);
  if position('''source'', a.source,' in src) = 0 then
    raise exception '0081: dossier_content does not contain the text to patch';
  end if;
  execute replace(src, '''source'', a.source,',
    '''source'', a.source,
                ''confirmedHow'', a.confirmed_how,
                ''confirmedBy'', person_name(a.answered_by),
                ''confirmedAt'', a.confirmed_at,
                ''factsSeen'', a.facts_seen,
                ''fact'', q.shows_fact,');

  -- Only 12 and 13 left: every question of the role is confirmed in the draft (dossiers.filter.personLeft).
  src := pg_get_functiondef('booking_step_inputs(uuid)'::regprocedure);
  if position('select dd.state, dd.outcome from dossiers dd' in src) = 0
     or position('''dossier_has_outcome'', coalesce(d.outcome is not null, false),' in src) = 0 then
    raise exception '0081: booking_step_inputs does not contain the text to patch';
  end if;
  src := replace(src, 'select dd.state, dd.outcome from dossiers dd', 'select dd.id, dd.state, dd.outcome, dd.checklist_version_id from dossiers dd');
  src := replace(src, '''dossier_has_outcome'', coalesce(d.outcome is not null, false),',
    '''dossier_has_outcome'', coalesce(d.outcome is not null, false),
    ''dossier_role_done'', coalesce(d.state = ''draft'' and not exists (
        select 1 from checklist_questions q
         where q.checklist_version_id = d.checklist_version_id and q.scope = ''role''
           and not exists (select 1 from dossier_answers a
                            where a.dossier_id = d.id and a.question_id = q.id and a.confirmed_at is not null)), false),');
  execute src;
end $$;

-- ------------------------------------------------------------------ rights
revoke execute on function terms_facts_of(uuid), terms_fingerprint(uuid), booking_terms_seen(uuid),
  role_agreed_answers(uuid), role_answered_at(uuid), booking_role_answered_at(uuid),
  same_moment(timestamptz, timestamptz), confirm_role_rows(uuid, text, boolean), role_booking_reason(uuid, uuid),
  role_others(uuid, uuid), reset_role_question(uuid, uuid), reset_role_note(uuid, uuid, text), reset_terms_answers(uuid),
  terms_changed_on_booking(), terms_changed_by_proposal(), terms_changed_on_agreement()
  from public, anon, authenticated;
revoke execute on function confirm_role_answers(uuid, timestamptz, text),
  confirm_role_answers_for_role(uuid, uuid[], timestamptz, text),
  set_dossier_answer(uuid, uuid, text, text, text) from public, anon;
grant execute on function confirm_role_answers(uuid, timestamptz, text),
  confirm_role_answers_for_role(uuid, uuid[], timestamptz, text),
  set_dossier_answer(uuid, uuid, text, text, text) to authenticated;
