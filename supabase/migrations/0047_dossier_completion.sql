-- 2.9 Afronden per persoon (E9, DOSSIER 3.4 to 4.2, ARCHITECTUUR 3.70). The planner confirms every answer
-- for this one person, deviates with a note, answers question 12 and 13, and asks for the outcome. The
-- direction of an answer is never readable by a client: the questions are read through functions only.

-- The checklist with its directions is no longer readable from the browser. Every screen reads the
-- questions through a function that leaves the direction out (project_role_questions, dossier_completion).
drop policy if exists checklist_questions_read on checklist_questions;
revoke select, insert, update, delete on checklist_questions from anon, authenticated;

-- Prefilled is not confirmed (E9 8): an answer counts as confirmed once the planner gave or kept it here.
alter table dossier_answers add column confirmed_at timestamptz;
-- When the answers of the roles were taken into this dossier, to see that a role changed afterwards.
alter table dossiers add column role_answers_taken_at timestamptz;

-- An outcome holds for the answers it was counted from. A changed answer makes it go.
create or replace function clear_dossier_outcome(p_dossier uuid)
returns void language sql security definer set search_path = public as $$
  update dossiers
     set outcome = null, outcome_summary = null, answers_confirmed_by = null, answers_confirmed_at = null,
         updated_at = now()
   where id = p_dossier and state = 'draft'
     and (outcome is not null or answers_confirmed_at is not null)
$$;
revoke execute on function clear_dossier_outcome(uuid) from public, anon, authenticated;

-- set_dossier_answer as before (DATABASE 6.3), and now also the confirmation of that answer.
create or replace function set_dossier_answer(target_dossier uuid, target_question uuid,
                                              new_value text, new_note text default null)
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
                               role_answered_at, role_values, answered_by, answered_at, confirmed_at)
  values (d.id, q.id, new_value, clean_note, src, from_role, from_role_by, from_role_at,
          case when src in ('deviation', 'chosen') then roles end, auth.uid(), now(), now())
  on conflict (dossier_id, question_id) do update
     set value = excluded.value, note = excluded.note, source = excluded.source,
         project_role_id = excluded.project_role_id, role_answered_by = excluded.role_answered_by,
         role_answered_at = excluded.role_answered_at, role_values = excluded.role_values,
         answered_by = excluded.answered_by, answered_at = excluded.answered_at, confirmed_at = excluded.confirmed_at;

  perform clear_dossier_outcome(d.id);
  return src;
end $$;

-- From the tab Mensen to E9: the dossier of this job, started when there is none yet (E4.1, E9 2). When a
-- role still has open questions, which one, so the page can send to E11 (E9 5).
create or replace function open_dossier(p_booking uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  b bookings;
  d uuid;
  open_role record;
begin
  select * into b from bookings where id = p_booking;
  if b.id is null or b.state not in ('sent', 'accepted') or not manages_booking(b.id) then
    return jsonb_build_object('code', 'not_found');
  end if;

  select id into d from dossiers where booking_id = b.id and state <> 'withdrawn';
  if d is not null then
    return jsonb_build_object('code', 'ok', 'dossierId', d);
  end if;

  select pr.id, pr.name, pr.project_id,
         (select count(*) from checklist_questions q
           where q.checklist_version_id = pr.checklist_version_id and q.scope = 'role'
             and not exists (select 1 from project_role_answers a
                              where a.project_role_id = pr.id and a.question_id = q.id and not a.is_proposal)) as open
    into open_role
    from booking_roles br join project_roles pr on pr.id = br.project_role_id
   where br.booking_id = b.id
   order by 4 desc, pr.name
   limit 1;
  if open_role.id is null then
    return jsonb_build_object('code', 'conflict');
  end if;
  if open_role.open > 0 then
    return jsonb_build_object('code', 'role_open', 'roleId', open_role.id, 'roleName', open_role.name,
                              'projectId', open_role.project_id, 'count', open_role.open);
  end if;

  d := start_dossier(b.id);
  update dossiers set role_answers_taken_at = now() where id = d;
  return jsonb_build_object('code', 'ok', 'dossierId', d);
end $$;
revoke execute on function open_dossier(uuid) from public, anon;
grant execute on function open_dossier(uuid) to authenticated;

-- The four lines of the intake at question 12 and 13 (DOSSIER 5): the labels of the answers, from the version
-- the person filled in. Only for who may read the passport (DATABASE 10.3).
create or replace function intake_summary_for(p_profile uuid, p_day date)
returns jsonb language sql stable security definer set search_path = public as $$
  with i as (
    select pi.*, v.questions from profile_intakes pi join intake_versions v on v.id = pi.intake_version_id
     where pi.profile_id = p_profile and pi.valid_until >= p_day
     order by pi.filled_at desc limit 1
  ),
  lbl as (
    select q ->> 'key' as key,
           (select coalesce(jsonb_agg(t(o -> 'label') order by o ->> 'value'), '[]')
              from jsonb_array_elements(q -> 'options') o
             where o ->> 'value' = any (
                     case jsonb_typeof(i.answers -> (q ->> 'key'))
                       when 'array' then array(select jsonb_array_elements_text(i.answers -> (q ->> 'key')))
                       else array[i.answers ->> (q ->> 'key')] end)) as labels
      from i, jsonb_array_elements(i.questions) q
  )
  select jsonb_build_object(
    'filledAt', i.filled_at,
    'validUntil', i.valid_until,
    'clients', (select labels from lbl where key = 'client_count'),
    'share', (select labels from lbl where key = 'largest_client_share'),
    'acquisition', (select labels from lbl where key = 'acquisition'),
    'declines', (select labels from lbl where key = 'declines_work'))
    from i
$$;
revoke execute on function intake_summary_for(uuid, date) from public, anon, authenticated;

-- E9: everything the page shows, for owner, planner and the lead of the project. The options without their
-- direction, the answers of the roles, the answer in this dossier with where it came from, the facts at
-- question 7, 8, 9, 12 and 13. A locked dossier says only that it is locked (E9 5).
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
            select coalesce(jsonb_agg(jsonb_build_object('roleId', pr.id, 'roleName', pr.name, 'value', a.value, 'note', a.note)
                                      order by pr.name), '[]')
              from booking_roles br join project_roles pr on pr.id = br.project_role_id
              join project_role_answers a on a.project_role_id = pr.id and a.question_id = q.id and not a.is_proposal
             where br.booking_id = b.id) end,
        'answer', (select jsonb_build_object('value', da.value, 'note', da.note, 'source', da.source,
                                             'confirmed', da.confirmed_at is not null)
                     from dossier_answers da where da.dossier_id = d.id and da.question_id = q.id))
      order by q.sort_order), '[]')
      from checklist_questions q where q.checklist_version_id = d.checklist_version_id));
end $$;
revoke execute on function dossier_completion(uuid) from public, anon;
grant execute on function dossier_completion(uuid) to authenticated;

-- The role changed after this dossier began: take its answers again (E9 5). Deviations, choices and the
-- answers per person stay; what came from the role is set out again, not confirmed.
create or replace function adopt_role_answers(p_dossier uuid)
returns text language plpgsql security definer set search_path = public as $$
declare
  d dossiers;
begin
  select * into d from dossiers where id = p_dossier;
  if d.id is null or d.state <> 'draft' or not manages_booking(d.booking_id) then return 'not_found'; end if;
  delete from dossier_answers where dossier_id = d.id and source = 'role';
  perform prefill_dossier_answers(d.id);
  update dossiers set role_answers_taken_at = now() where id = d.id;
  perform clear_dossier_outcome(d.id);
  return 'ok';
end $$;
revoke execute on function adopt_role_answers(uuid) from public, anon;
grant execute on function adopt_role_answers(uuid) to authenticated;

-- Bekijk de uitkomst (evaluate-dossier, DOSSIER 4). Every question confirmed, then the name and the moment
-- under the answers, and the count per viewpoint: one answer towards employment makes the viewpoint go that
-- way, the outcome counts those viewpoints. Never a score. Only the service role calls this.
create or replace function evaluate_dossier_as(p_actor uuid, p_dossier uuid,
  out code text, out dossier_id uuid, out booking_id uuid, out project_id uuid, out missing integer)
language plpgsql security definer set search_path = public as $$
declare
  d dossiers;
  b bookings;
  summary jsonb;
  towards_employment integer;
begin
  select * into d from dossiers where id = p_dossier for update;
  if d.id is null then code := 'not_found'; return; end if;
  select * into b from bookings where id = d.booking_id;
  if not can_manage_bookings_as(p_actor, b.hiring_org_id, b.project_id) then code := 'not_found'; return; end if;
  if d.state <> 'draft' then code := 'locked'; return; end if;

  select count(*) into missing
    from checklist_questions q
   where q.checklist_version_id = d.checklist_version_id
     and not exists (select 1 from dossier_answers a
                      where a.dossier_id = d.id and a.question_id = q.id and a.confirmed_at is not null);
  if missing > 0 then code := 'incomplete'; return; end if;

  with per_question as (
    select q.viewpoint_key, q.sort_order,
           (select o ->> 'direction' from jsonb_array_elements(q.options) o where o ->> 'value' = a.value) as direction
      from checklist_questions q
      join dossier_answers a on a.question_id = q.id and a.dossier_id = d.id
     where q.checklist_version_id = d.checklist_version_id
  ),
  per_viewpoint as (
    select viewpoint_key, min(sort_order) as first,
           case when bool_or(direction = 'employment') then 'employment'
                when bool_or(direction = 'independent') then 'independent'
                else 'neutral' end as direction,
           jsonb_agg(sort_order order by sort_order) as questions
      from per_question group by viewpoint_key
  )
  select jsonb_agg(jsonb_build_object('key', viewpoint_key, 'direction', direction, 'questions', questions) order by first),
         count(*) filter (where direction = 'employment')
    into summary, towards_employment
    from per_viewpoint;

  perform set_config('kordis.actor_id', p_actor::text, true);
  update dossiers
     set outcome = case when towards_employment = 0 then 'independent'::dossier_outcome
                        when towards_employment <= 2 then 'attention'::dossier_outcome
                        else 'doubt'::dossier_outcome end,
         outcome_summary = summary,
         answers_confirmed_by = p_actor,
         answers_confirmed_at = now(),
         updated_at = now()
   where id = d.id;

  code := 'ok'; dossier_id := d.id; booking_id := b.id; project_id := b.project_id;
end $$;
revoke execute on function evaluate_dossier_as(uuid, uuid) from public, anon, authenticated;
grant execute on function evaluate_dossier_as(uuid, uuid) to service_role;
