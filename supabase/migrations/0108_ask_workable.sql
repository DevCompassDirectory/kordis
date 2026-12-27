-- 0108 Een uitvraag waar je aan blijft werken, en Inplannen als kiezen uit wie kan (BOUWPLAN U.9b, J16, J2,
-- DATABASE 16.9, ontwerp 2026-12-27-uitvragen-werkbaar-design.md).
--
-- 1. A place is open until someone stands on it. Asked is information: a line of an inquiry no longer takes a place,
--    and a crew place of a supplier stands on the shift only once the planner chose its name (chosen_at). Crew named
--    before this migration stays where it is.
-- 2. A sent inquiry can be worked on: someone's shifts changed, someone removed, people and places added, the
--    message and the feedback day changed. Each gives the edge function what its mail needs.
-- 3. Akkoord no longer sends Dit keer niet to the rest of a full line: the planner does that with Laten weten.
-- 4. Inplannen reads under Kan the yes answers and the names a supplier gave that are not chosen yet.

alter table shift_assignments add column chosen_at timestamptz;
comment on column shift_assignments.chosen_at is
  'Crew: when the planner chose this name for the place (U.9). Without it the crew place does not take the place.';
update shift_assignments a set chosen_at = a.created_at
  from crew_request_slots s
 where a.kind = 'crew' and s.id = a.crew_request_slot_id and s.state in ('member', 'worker');

alter table inquiry_recipients add column removed_at timestamptz;
comment on column inquiry_recipients.removed_at is 'Taken out of the inquiry by the planner (U.9): he is no longer asked.';

-- A name the planner chose is that person: another name on the same crew place is a new choice.
create or replace function crew_slot_choice_reset() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.crew_member_id is distinct from old.crew_member_id then
    update shift_assignments set chosen_at = null, updated_at = now()
     where crew_request_slot_id = new.id and chosen_at is not null;
  end if;
  return new;
end $$;
revoke execute on function crew_slot_choice_reset() from public, anon, authenticated;
create trigger crew_slot_choice_reset after update of crew_member_id on crew_request_slots
  for each row execute function crew_slot_choice_reset();

-- Whether a row of a shift takes a place: what holds a place, and crew only once chosen.
create or replace function assignment_occupies(a shift_assignments) returns boolean
language sql stable security definer set search_path = public as $$
  select slot_holds(assignment_state(a)) and (a.kind <> 'crew' or a.chosen_at is not null)
$$;

-- To how many people and suppliers a place of a shift and role is asked in a running inquiry and not decided: who said
-- no or was decided does not count; a yes that lapsed can be given again, so he is still asked.
create or replace function place_asked(p_shift uuid, p_role uuid) returns integer
language sql stable security definer set search_path = public as $$
  select ((select count(distinct rc.id) from inquiry_items it
             join inquiries i on i.id = it.inquiry_id and i.state = 'sent'
             join inquiry_recipients rc on rc.inquiry_id = i.id and rc.removed_at is null and it.id <> all (rc.skipped_items)
            where it.shift_id = p_shift and it.project_role_id = p_role
              and not exists (select 1 from inquiry_responses r where r.inquiry_item_id = it.id and r.recipient_id = rc.id
                                and ((r.answer = 'no' and r.outcome is null) or r.outcome in ('assigned', 'not_this_time'))))
        + (select count(distinct q.id) from crew_request_slots sl join crew_requests q on q.id = sl.crew_request_id
            where sl.shift_id = p_shift and sl.project_role_id = p_role and sl.state = 'open'
              and q.state not in ('declined', 'cancelled')))::integer
$$;

-- How many can on a place: a yes still open, and a name of a supplier the planner did not choose yet.
create or replace function place_yes(p_shift uuid, p_role uuid) returns integer
language sql stable security definer set search_path = public as $$
  select ((select count(*) from inquiry_responses r
             join inquiry_items it on it.id = r.inquiry_item_id
             join inquiries i on i.id = it.inquiry_id and i.state = 'sent'
             join inquiry_recipients rc on rc.id = r.recipient_id and rc.removed_at is null
            where it.shift_id = p_shift and it.project_role_id = p_role and r.answer = 'yes' and r.outcome is null
              and r.valid_until >= current_date)
        + (select count(*) from shift_assignments a
            where a.shift_id = p_shift and a.project_role_id = p_role and a.kind = 'crew' and a.chosen_at is null
              and assignment_state(a) in ('crew', 'crew_change')))::integer
$$;
revoke execute on function assignment_occupies(shift_assignments) from public, anon;
revoke execute on function place_asked(uuid, uuid) from public, anon;
revoke execute on function place_yes(uuid, uuid) from public, anon;
grant execute on function assignment_occupies(shift_assignments) to authenticated, service_role;
grant execute on function place_asked(uuid, uuid) to authenticated, service_role;
grant execute on function place_yes(uuid, uuid) to authenticated, service_role;

-- Inplannen and the overview: who stands is who takes a place; asked and yes per shift and role are information.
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
                        'asked', place_asked(s.id, sn.project_role_id), 'yes', place_yes(s.id, sn.project_role_id)
                      ) order by sn.project_role_id), '[]') from shift_needs sn where sn.shift_id = s.id),
           'people', (select coalesce(jsonb_agg(x.item order by x.item ->> 'name'), '[]') from (
                        select jsonb_build_object(
                          'id', a.id, 'kind', a.kind, 'roleId', a.project_role_id, 'state', assignment_state(a),
                          'bookingId', a.booking_id, 'memberId', a.org_member_id,
                          'via', case when a.kind = 'booking' then person_name((chain_parent_of(a.booking_id)).worker_profile_id) end,
                          'name', case when a.kind = 'crew' then crew_assignment_name(a.crew_request_slot_id)
                                       else coalesce(person_name(assignment_profile(a)),
                                                     (select b.invite_name from bookings b where b.id = a.booking_id)) end,
                          'startsAt', a.starts_at, 'endsAt', a.ends_at, 'confirmedAt', a.confirmed_at,
                          'changedAfterConfirm', p.planning_confirmed_at is not null and a.updated_at > p.planning_confirmed_at,
                          'missing', case when a.kind = 'crew' then crew_assignment_missing(a.crew_request_slot_id)
                                          when a.kind = 'booking' then case when can_read_passport(assignment_profile(a))
                                                                            then booking_missing_required(a.booking_id) > 0 end
                                          else member_missing_required(assignment_profile(a), a.project_role_id, s.day) end,
                          'waitingDossier', assignment_waits_dossier(a) and a.confirmed_at is null,
                          'clash', case when slot_holds(assignment_state(a)) then assignment_clash(a) end) as item
                          from shift_assignments a where a.shift_id = s.id and assignment_state(a) is distinct from 'removed'
                           and assignment_state(a) is not null and (a.kind <> 'crew' or a.chosen_at is not null)) x)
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

create or replace function shift_need_view(p_shift uuid, p_role uuid, p_needed integer)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'roleId', p_role, 'roleName', (select r.name from project_roles r where r.id = p_role), 'needed', p_needed,
    'filled', (select count(*) from shift_assignments a where a.shift_id = p_shift and a.project_role_id = p_role
                 and assignment_state(a) in ('employee', 'accepted', 'awaiting_times', 'crew', 'crew_change')
                 and (a.kind <> 'crew' or a.chosen_at is not null)),
    'open', greatest(p_needed - (select count(*) from shift_assignments a
                                  where a.shift_id = p_shift and a.project_role_id = p_role and assignment_occupies(a)), 0),
    'inquired', (select coalesce(sum(greatest(ii.slot_count - inquiry_item_assigned(ii.id), 0)), 0)
                   from inquiry_items ii join inquiries i on i.id = ii.inquiry_id
                  where ii.shift_id = p_shift and ii.project_role_id = p_role and i.state = 'sent'))
$$;

create or replace function project_places(p_org uuid)
returns table(project_id uuid, total integer, filled integer)
language sql stable security definer set search_path = public as $$
  select p.id,
         coalesce(sum(n.headcount), 0)::integer,
         coalesce(sum(least(n.headcount, (
           select count(*) from shift_assignments a
            where a.shift_id = n.shift_id and a.project_role_id = n.project_role_id
              and assignment_state(a) in ('employee', 'accepted', 'awaiting_times', 'crew', 'crew_change')
              and (a.kind <> 'crew' or a.chosen_at is not null)
         ))), 0)::integer
    from projects p
    left join shifts s on s.project_id = p.id and s.removed_at is null
    left join shift_needs n on n.shift_id = s.id
   where p.org_id = p_org and can_manage_project(p.id)
   group by p.id
$$;

-- Kan in Inplannen: the yes answers (kind yes) and the names a supplier gave that are not chosen (kind crew).
create or replace function project_provisional(p_project uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  p projects;
  manager boolean;
begin
  select * into p from projects where id = p_project;
  if p.id is null or not can_manage_project(p_project) then return null; end if;
  manager := has_org_role(p.org_id, array['owner', 'planner']::org_role[]);
  return jsonb_build_object('manager', manager, 'answers', (select coalesce(jsonb_agg(x.item order by x.at, x.id), '[]') from (
    select r.id, r.responded_at as at, jsonb_build_object(
      'kind', 'yes', 'responseId', r.id, 'recipientId', rc.id, 'inquiryId', i.id, 'connectionId', c.id,
      'shiftId', it.shift_id, 'roleId', it.project_role_id,
      'name', person_name(c.worker_profile_id), 'businessName', org_display_name(c.worker_org_id),
      'answeredAt', r.responded_at, 'validUntil', r.valid_until,
      'startsAt', r.starts_at, 'endsAt', r.ends_at,
      'lapsed', r.outcome is not distinct from 'lapsed' or (r.outcome is null and r.valid_until < current_date),
      'lapsedOn', case when r.outcome = 'lapsed' then (r.decided_at at time zone 'Europe/Amsterdam')::date
                       when r.valid_until < current_date then r.valid_until + 1 end,
      'terms', case when not manager then null
                    when r.standing_agreement_id is not null then jsonb_build_object('source', 'agreement',
                      'values', (select terms_values(s.terms_set_id) from standing_agreements s where s.id = r.standing_agreement_id))
                    when r.proposed_terms_set_id is not null then jsonb_build_object('source', 'own',
                      'values', terms_values(r.proposed_terms_set_id), 'note', r.terms_note) end) as item
      from inquiry_responses r
      join inquiry_items it on it.id = r.inquiry_item_id
      join inquiry_recipients rc on rc.id = r.recipient_id
      join inquiries i on i.id = rc.inquiry_id
      join connections c on c.id = rc.connection_id
      join shifts sh on sh.id = it.shift_id
     where i.project_id = p.id and it.project_id = p.id and i.state = 'sent' and r.answer = 'yes'
       and (r.outcome is null or r.outcome = 'lapsed') and sh.removed_at is null
       -- A lapsed yes stays readable for a week (Vervallen op {date}); after that it is gone from Inplannen.
       and (r.outcome is null and r.valid_until >= current_date - 7
            or r.outcome = 'lapsed' and r.decided_at > now() - interval '7 days')
    union all
    select a.id, a.updated_at as at, jsonb_build_object(
      'kind', 'crew', 'assignmentId', a.id, 'slotId', s.id, 'requestId', q.id,
      'shiftId', a.shift_id, 'roleId', a.project_role_id,
      'name', crew_assignment_name(s.id), 'supplierName', org_display_name(q.supplier_org_id),
      'answeredAt', s.updated_at, 'lapsed', false, 'missing', crew_assignment_missing(s.id)) as item
      from shift_assignments a
      join crew_request_slots s on s.id = a.crew_request_slot_id
      join crew_requests q on q.id = s.crew_request_id
      join shifts sh on sh.id = a.shift_id
     where sh.project_id = p.id and sh.removed_at is null and a.kind = 'crew' and a.chosen_at is null
       and assignment_state(a) in ('crew', 'crew_change')) x));
end $$;
revoke execute on function project_provisional(uuid) from public, anon;
grant execute on function project_provisional(uuid) to authenticated;

-- Choosing a name of a supplier for a place (Akkoord geven in Inplannen): only owner and planner, only on an open place.
create or replace function choose_crew_name_as(p_actor uuid, p_assignment uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  a shift_assignments;
  s crew_request_slots;
  r crew_requests;
  need int;
  taken int;
begin
  select * into a from shift_assignments where id = p_assignment and kind = 'crew' for update;
  if a.id is null then return jsonb_build_object('code', 'not_found'); end if;
  select * into s from crew_request_slots where id = a.crew_request_slot_id;
  select * into r from crew_requests where id = s.crew_request_id;
  if not is_org_manager_as(p_actor, r.hiring_org_id) then return jsonb_build_object('code', 'not_allowed'); end if;
  if not planning_open(r.project_id) then return jsonb_build_object('code', 'closed'); end if;
  if assignment_state(a) = 'removed' then return jsonb_build_object('code', 'conflict', 'reason', 'removed'); end if;
  if a.chosen_at is not null then return jsonb_build_object('code', 'conflict', 'reason', 'decided'); end if;
  if s.state not in ('member', 'worker') or assignment_state(a) not in ('crew', 'crew_change') then
    return jsonb_build_object('code', 'conflict', 'reason', 'no_name');
  end if;
  -- One choice at a time per place: whoever approves on this shift and role waits for the other.
  select sn.headcount into need from shift_needs sn
   where sn.shift_id = a.shift_id and sn.project_role_id = a.project_role_id for update;
  select count(*) into taken from shift_assignments o
   where o.shift_id = a.shift_id and o.project_role_id = a.project_role_id and assignment_occupies(o);
  if need is null or taken >= need then return jsonb_build_object('code', 'conflict', 'reason', 'full'); end if;
  perform set_config('kordis.actor_id', p_actor::text, true);
  update shift_assignments set chosen_at = now(), updated_at = now() where id = a.id;
  return jsonb_build_object('code', 'ok', 'assignmentId', a.id, 'shiftId', a.shift_id, 'requestId', r.id,
                            'name', crew_assignment_name(s.id));
end $$;
revoke execute on function choose_crew_name_as(uuid, uuid) from public, anon, authenticated;
grant execute on function choose_crew_name_as(uuid, uuid) to service_role;

-- Whether the actor may work on this recipient of a sent project inquiry: as for the inquiry (a project lead only his own).
create or replace function ask_recipient_open_as(p_actor uuid, p_recipient uuid, out rc inquiry_recipients, out i inquiries, out code text)
language plpgsql security definer set search_path = public as $$
begin
  select * into rc from inquiry_recipients where id = p_recipient;
  select * into i from inquiries where id = rc.inquiry_id for update;
  if rc.id is null or i.id is null or i.project_id is null or not i.per_shift or not manages_inquiry_of_as(p_actor, i.id)
     or rc.removed_at is not null then
    code := 'not_found'; return;
  end if;
  if i.state <> 'sent' then code := 'conflict'; return; end if;
  select * into rc from inquiry_recipients where id = p_recipient for update;
  code := 'ok';
end $$;
revoke execute on function ask_recipient_open_as(uuid, uuid) from public, anon, authenticated;

-- Aanpassen: which shifts of the inquiry he is asked. An answer on a shift that goes lapses; a shift that comes is asked;
-- his other answers stay. A shift he has a job on stays (that goes through the job).
create or replace function update_ask_recipient_as(p_actor uuid, p_recipient uuid, p_items uuid[])
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  o record;
  rc inquiry_recipients;
  i inquiries;
  c connections;
  wanted uuid[];
  asked uuid[];
  gone uuid[];
  came uuid[];
  email text;
  ids uuid[] := '{}';
begin
  select * into o from ask_recipient_open_as(p_actor, p_recipient);
  if o.code <> 'ok' then return jsonb_build_object('code', o.code, 'reason', case when o.code = 'conflict' then 'closed' end); end if;
  rc := o.rc; i := o.i;
  select array_agg(distinct x) into wanted from unnest(coalesce(p_items, '{}')) x where x is not null;
  if coalesce(cardinality(wanted), 0) = 0 or cardinality(wanted) > 500
     or (select count(*) from inquiry_items it where it.inquiry_id = i.id and it.id = any (wanted)) <> cardinality(wanted) then
    return jsonb_build_object('code', 'invalid_input', 'field', 'items');
  end if;
  select coalesce(array_agg(it.id), '{}') into asked from inquiry_items it where it.inquiry_id = i.id and it.id <> all (rc.skipped_items);
  select coalesce(array_agg(x), '{}') into gone from unnest(asked) x where x <> all (wanted);
  select coalesce(array_agg(x), '{}') into came from unnest(wanted) x where x <> all (asked);
  if exists (select 1 from inquiry_responses r where r.recipient_id = rc.id and r.inquiry_item_id = any (gone)
               and r.outcome = 'assigned') then
    return jsonb_build_object('code', 'conflict', 'reason', 'job');
  end if;
  if exists (select 1 from inquiry_items it join shifts s on s.id = it.shift_id
              where it.id = any (came) and (s.removed_at is not null or s.starts_at <= now())) then
    return jsonb_build_object('code', 'invalid_input', 'field', 'items');
  end if;
  if cardinality(gone) = 0 and cardinality(came) = 0 then return jsonb_build_object('code', 'ok', 'changed', false); end if;
  perform set_config('kordis.actor_id', p_actor::text, true);
  update inquiry_responses set outcome = 'lapsed', decided_by = p_actor, decided_at = now()
   where recipient_id = rc.id and inquiry_item_id = any (gone) and outcome is null;
  update inquiry_recipients x set skipped_items = coalesce((select array_agg(it.id) from inquiry_items it
                                                              where it.inquiry_id = i.id and it.id <> all (wanted)), '{}')
   where x.id = rc.id;
  select * into c from connections where id = rc.connection_id;
  email := (select lower(p.email) from profiles p where p.id = c.worker_profile_id and p.deleted_at is null);
  if email is not null then
    ids := notify_many(array[c.worker_profile_id], c.worker_org_id, 'inquiry_changed', 'inquiries', i.id, null);
  end if;
  return jsonb_build_object('code', 'ok', 'changed', true, 'recipientId', rc.id, 'inquiryId', i.id,
                            'removed', cardinality(gone), 'added', cardinality(came),
                            'addedLines', (select coalesce(jsonb_agg(ask_item_line(x) order by x), '[]') from unnest(came) x),
                            'email', email, 'name', person_name(c.worker_profile_id), 'orgName', org_display_name(i.org_id),
                            'senderName', person_name(p_actor), 'feedbackBy', i.feedback_by,
                            'projectName', (select pj.name from projects pj where pj.id = i.project_id),
                            'projectId', i.project_id, 'notificationIds', to_jsonb(ids));
end $$;
revoke execute on function update_ask_recipient_as(uuid, uuid, uuid[]) from public, anon, authenticated;
grant execute on function update_ask_recipient_as(uuid, uuid, uuid[]) to service_role;

-- Verwijderen uit de uitvraag: his answers lapse and his held shifts are free; a job he has stays. His link stops.
create or replace function remove_ask_recipient_as(p_actor uuid, p_recipient uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  o record;
  rc inquiry_recipients;
  i inquiries;
  c connections;
  email text;
  jobs int;
  ids uuid[] := '{}';
begin
  select * into o from ask_recipient_open_as(p_actor, p_recipient);
  if o.code <> 'ok' then return jsonb_build_object('code', o.code, 'reason', case when o.code = 'conflict' then 'closed' end); end if;
  rc := o.rc; i := o.i;
  perform set_config('kordis.actor_id', p_actor::text, true);
  update inquiry_responses set outcome = 'lapsed', decided_by = p_actor, decided_at = now()
   where recipient_id = rc.id and outcome is null;
  select count(*) into jobs from inquiry_responses r where r.recipient_id = rc.id and r.outcome = 'assigned';
  update inquiry_recipients x
     set removed_at = now(),
         skipped_items = coalesce((select array_agg(it.id) from inquiry_items it
                                    where it.inquiry_id = i.id
                                      and not exists (select 1 from inquiry_responses r where r.inquiry_item_id = it.id
                                                        and r.recipient_id = rc.id and r.outcome = 'assigned')), '{}')
   where x.id = rc.id;
  update access_tokens set revoked_at = now() where purpose = 'inquiry' and subject_id = rc.id and revoked_at is null;
  update notifications n set read_at = coalesce(n.read_at, now())
    from connections c2
   where c2.id = rc.connection_id and n.profile_id = c2.worker_profile_id and n.subject_table = 'inquiries'
     and n.subject_id = i.id and n.kind = 'inquiry_received';
  select * into c from connections where id = rc.connection_id;
  email := (select lower(p.email) from profiles p where p.id = c.worker_profile_id and p.deleted_at is null);
  if email is not null then
    ids := notify_many(array[c.worker_profile_id], c.worker_org_id, 'inquiry_removed', 'inquiries', i.id, null);
  end if;
  return jsonb_build_object('code', 'ok', 'recipientId', rc.id, 'inquiryId', i.id, 'jobs', jobs,
                            'email', email, 'name', person_name(c.worker_profile_id), 'orgName', org_display_name(i.org_id),
                            'projectName', (select pj.name from projects pj where pj.id = i.project_id),
                            'projectId', i.project_id, 'notificationIds', to_jsonb(ids));
end $$;
revoke execute on function remove_ask_recipient_as(uuid, uuid) from public, anon, authenticated;
grant execute on function remove_ask_recipient_as(uuid, uuid) to service_role;

-- Mensen erbij vragen: people get the inquiry as everyone did, for the shifts given (p_people: [{connectionId, items}]),
-- each with his own link (p_tokens by connection id). Someone removed earlier is asked again.
create or replace function add_ask_recipients_as(p_actor uuid, p_inquiry uuid, p_people jsonb, p_tokens jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  i inquiries;
  x jsonb;
  c connections;
  items uuid[];
  skip uuid[];
  rid uuid;
  hash text;
  email text;
  last_day date;
  sent jsonb := '[]'::jsonb;
  passed jsonb := '[]'::jsonb;
begin
  select * into i from inquiries where id = p_inquiry for update;
  if i.id is null or i.project_id is null or not i.per_shift or not manages_inquiry_of_as(p_actor, i.id) then
    return jsonb_build_object('code', 'not_found');
  end if;
  if i.state <> 'sent' then return jsonb_build_object('code', 'conflict', 'reason', 'closed'); end if;
  if not can_hire(i.org_id) then return jsonb_build_object('code', 'cannot_hire'); end if;
  if jsonb_typeof(coalesce(p_people, 'null')) <> 'array' or jsonb_array_length(p_people) = 0 or jsonb_array_length(p_people) > 100 then
    return jsonb_build_object('code', 'invalid_input', 'field', 'who');
  end if;
  -- Check everything first: one wrong person or line sends nobody.
  for x in select * from jsonb_array_elements(p_people) loop
    begin
      select * into c from connections where id = (x ->> 'connectionId')::uuid;
      select array_agg(distinct (y #>> '{}')::uuid) into items from jsonb_array_elements(coalesce(x -> 'items', '[]')) y;
    exception when others then
      return jsonb_build_object('code', 'invalid_input', 'field', 'who');
    end;
    if c.id is null or c.hiring_org_id <> i.org_id or c.state <> 'active' then
      return jsonb_build_object('code', 'invalid_input', 'field', 'who');
    end if;
    if exists (select 1 from inquiry_recipients rc where rc.inquiry_id = i.id and rc.connection_id = c.id and rc.removed_at is null) then
      return jsonb_build_object('code', 'conflict', 'reason', 'already', 'connectionId', c.id);
    end if;
    if coalesce(cardinality(items), 0) = 0
       or (select count(*) from inquiry_items it join shifts s on s.id = it.shift_id
            where it.inquiry_id = i.id and it.id = any (items) and s.removed_at is null and s.starts_at > now()) <> cardinality(items) then
      return jsonb_build_object('code', 'invalid_input', 'field', 'items');
    end if;
    hash := p_tokens ->> c.id::text;
    if hash is null or length(hash) < 32 then raise exception 'A token is missing for connection %', c.id; end if;
  end loop;

  perform set_config('kordis.actor_id', p_actor::text, true);
  select max(ends_on) into last_day from inquiry_items it where it.inquiry_id = i.id;
  for x in select * from jsonb_array_elements(p_people) loop
    select * into c from connections where id = (x ->> 'connectionId')::uuid;
    select array_agg(distinct (y #>> '{}')::uuid) into items from jsonb_array_elements(x -> 'items') y;
    -- As when sending: a line of a project he already has a job on is not asked again.
    select coalesce(array_agg(it.id), '{}') into skip from inquiry_items it
     where it.inquiry_id = i.id
       and (it.id <> all (items)
            or exists (select 1 from bookings b where b.project_id = it.project_id and b.hiring_org_id = i.org_id
                         and b.state in ('sent', 'accepted')
                         and (b.connection_id = c.id or b.worker_profile_id = c.worker_profile_id)));
    if not exists (select 1 from inquiry_items it where it.inquiry_id = i.id and it.id <> all (skip)) then
      passed := passed || jsonb_build_object('connectionId', c.id, 'reason', 'job');
      continue;
    end if;
    insert into inquiry_recipients (inquiry_id, connection_id, skipped_items, sent_at)
    values (i.id, c.id, skip, now())
    on conflict (inquiry_id, connection_id) do update
      set skipped_items = excluded.skipped_items, sent_at = now(), removed_at = null, viewed_at = null,
          responded_at = null, reminded_at = null
    returning id into rid;
    email := (select lower(p.email) from profiles p where p.id = c.worker_profile_id and p.deleted_at is null);
    insert into access_tokens (purpose, token_hash, subject_id, org_id, email, expires_at, created_by)
    values ('inquiry', p_tokens ->> c.id::text, rid, i.org_id, email,
            (greatest(last_day, i.feedback_by) + 1)::timestamptz, p_actor);
    if email is not null then
      insert into notifications (profile_id, org_id, kind, subject_table, subject_id, is_deadline)
      values (c.worker_profile_id, c.worker_org_id, 'inquiry_received', 'inquiries', i.id, true);
    end if;
    sent := sent || jsonb_build_object('recipientId', rid, 'connectionId', c.id, 'email', email, 'projects', 1);
  end loop;
  return jsonb_build_object('code', 'ok', 'inquiryId', i.id, 'orgName', org_display_name(i.org_id),
                            'senderName', person_name(p_actor), 'feedbackBy', i.feedback_by, 'perShift', true,
                            'recipients', (select coalesce(jsonb_agg(s || jsonb_build_object('projectNames',
                                             jsonb_build_array((select pj.name from projects pj where pj.id = i.project_id)))), '[]')
                                             from jsonb_array_elements(sent) s),
                            'passed', passed);
end $$;
revoke execute on function add_ask_recipients_as(uuid, uuid, jsonb, jsonb) from public, anon, authenticated;
grant execute on function add_ask_recipients_as(uuid, uuid, jsonb, jsonb) to service_role;

-- Plekken erbij: lines added to a sent inquiry ([{shiftId, roleId, slotCount}]); the recipients given are asked them too.
-- For a supplier more places stay add-crew-slots.
create or replace function add_ask_places_as(p_actor uuid, p_inquiry uuid, p_items jsonb, p_recipients uuid[])
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  i inquiries;
  x jsonb;
  s shifts;
  pr project_roles;
  cnt int;
  new_ids uuid[] := '{}';
  nid uuid;
  ord int;
  who uuid[];
  rc record;
  out_rc jsonb := '[]'::jsonb;
begin
  select * into i from inquiries where id = p_inquiry for update;
  if i.id is null or i.project_id is null or not i.per_shift or not manages_inquiry_of_as(p_actor, i.id) then
    return jsonb_build_object('code', 'not_found');
  end if;
  if i.state <> 'sent' then return jsonb_build_object('code', 'conflict', 'reason', 'closed'); end if;
  if jsonb_typeof(coalesce(p_items, 'null')) <> 'array' or jsonb_array_length(p_items) = 0 then
    return jsonb_build_object('code', 'invalid_input', 'field', 'items');
  end if;
  select array_agg(distinct w) into who from unnest(coalesce(p_recipients, '{}')) w where w is not null;
  if exists (select 1 from unnest(coalesce(who, '{}')) w
              where not exists (select 1 from inquiry_recipients x2 where x2.id = w and x2.inquiry_id = i.id and x2.removed_at is null)) then
    return jsonb_build_object('code', 'invalid_input', 'field', 'who');
  end if;
  if (select coalesce(sum(coalesce(it.slot_count, 1)), 0) from inquiry_items it where it.inquiry_id = i.id)
     + (select coalesce(sum(coalesce((l ->> 'slotCount')::int, 1)), 0) from jsonb_array_elements(p_items) l) > 500 then
    return jsonb_build_object('code', 'invalid_input', 'field', 'items');
  end if;
  perform set_config('kordis.actor_id', p_actor::text, true);
  select coalesce(max(sort_order), -1) + 1 into ord from inquiry_items where inquiry_id = i.id;
  for x in select * from jsonb_array_elements(p_items) loop
    begin
      select * into s from shifts where id = (x ->> 'shiftId')::uuid and project_id = i.project_id and removed_at is null;
      select * into pr from project_roles where id = (x ->> 'roleId')::uuid and project_id = i.project_id and archived_at is null;
      cnt := coalesce((x ->> 'slotCount')::int, 1);
    exception when others then
      return jsonb_build_object('code', 'invalid_input', 'field', 'items');
    end;
    if s.id is null or pr.id is null or s.starts_at <= now() or cnt < 1 or cnt > 100
       or not exists (select 1 from shift_needs sn where sn.shift_id = s.id and sn.project_role_id = pr.id)
       or exists (select 1 from inquiry_items it where it.inquiry_id = i.id and it.shift_id = s.id and it.project_role_id = pr.id) then
      raise exception using errcode = 'P0001', message = 'invalid_items';
    end if;
    insert into inquiry_items (inquiry_id, project_id, project_role_id, starts_on, ends_on, places, shift_id, slot_count, sort_order)
    values (i.id, i.project_id, pr.id, s.day, s.day, cnt, s.id, cnt, ord)
    returning id into nid;
    new_ids := new_ids || nid;
    ord := ord + 1;
  end loop;
  -- Who is not given does not get the new lines.
  update inquiry_recipients x set skipped_items = x.skipped_items || new_ids
   where x.inquiry_id = i.id and x.id <> all (coalesce(who, '{}'));
  for rc in select x2.id, c.worker_profile_id, c.worker_org_id, lower(p.email) as email
              from inquiry_recipients x2 join connections c on c.id = x2.connection_id
              left join profiles p on p.id = c.worker_profile_id and p.deleted_at is null
             where x2.id = any (coalesce(who, '{}')) loop
    if rc.email is not null then
      perform notify_many(array[rc.worker_profile_id], rc.worker_org_id, 'inquiry_changed', 'inquiries', i.id, null);
    end if;
    out_rc := out_rc || jsonb_build_object('recipientId', rc.id, 'email', rc.email, 'name', person_name(rc.worker_profile_id));
  end loop;
  return jsonb_build_object('code', 'ok', 'inquiryId', i.id, 'items', to_jsonb(new_ids),
                            'addedLines', (select coalesce(jsonb_agg(ask_item_line(z) order by z), '[]') from unnest(new_ids) z),
                            'recipients', out_rc, 'orgName', org_display_name(i.org_id), 'senderName', person_name(p_actor),
                            'feedbackBy', i.feedback_by, 'projectId', i.project_id,
                            'projectName', (select pj.name from projects pj where pj.id = i.project_id));
exception when raise_exception then
  if sqlerrm = 'invalid_items' then return jsonb_build_object('code', 'invalid_input', 'field', 'items'); end if;
  raise;
end $$;
revoke execute on function add_ask_places_as(uuid, uuid, jsonb, uuid[]) from public, anon, authenticated;
grant execute on function add_ask_places_as(uuid, uuid, jsonb, uuid[]) to service_role;

-- Bericht en terugkoppeldag wijzigen: who has not answered yet gets a notification, no new mail.
create or replace function update_ask_message_as(p_actor uuid, p_inquiry uuid, p_message text, p_feedback_by date)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  i inquiries;
  ids uuid[] := '{}';
begin
  select * into i from inquiries where id = p_inquiry for update;
  if i.id is null or i.project_id is null or not i.per_shift or not manages_inquiry_of_as(p_actor, i.id) then
    return jsonb_build_object('code', 'not_found');
  end if;
  if i.state <> 'sent' then return jsonb_build_object('code', 'conflict', 'reason', 'closed'); end if;
  if length(coalesce(p_message, '')) > 4000 then return jsonb_build_object('code', 'invalid_input', 'field', 'message'); end if;
  if p_feedback_by is null or p_feedback_by < current_date then
    return jsonb_build_object('code', 'invalid_input', 'field', 'deadline');
  end if;
  if i.message is not distinct from nullif(trim(coalesce(p_message, '')), '') and i.feedback_by = p_feedback_by then
    return jsonb_build_object('code', 'ok', 'changed', false);
  end if;
  perform set_config('kordis.actor_id', p_actor::text, true);
  update inquiries set message = nullif(trim(coalesce(p_message, '')), ''), feedback_by = p_feedback_by, updated_at = now()
   where id = i.id;
  select coalesce(array_agg(n), '{}') into ids from (
    select unnest(notify_many(array[c.worker_profile_id], c.worker_org_id, 'inquiry_changed', 'inquiries', i.id, null)) n
      from inquiry_recipients rc join connections c on c.id = rc.connection_id
      join profiles p on p.id = c.worker_profile_id and p.deleted_at is null
     where rc.inquiry_id = i.id and rc.removed_at is null and rc.responded_at is null) q;
  return jsonb_build_object('code', 'ok', 'changed', true, 'inquiryId', i.id, 'notificationIds', to_jsonb(ids));
end $$;
revoke execute on function update_ask_message_as(uuid, uuid, text, date) from public, anon, authenticated;
grant execute on function update_ask_message_as(uuid, uuid, text, date) to service_role;

-- The places of a line count as open until someone stands on them; who was taken out reads nothing any more;
-- akkoord no longer says Dit keer niet to the rest; Planbord and Startpunt count crew only once chosen.
do $$
declare
  -- [function, old text, new text, 'text' or 'regex']
  fixes text[][] := array[
    ['save_shift_inquiry_draft(uuid,uuid,text,text,date,jsonb,uuid[],uuid[])',
     'and slot_holds(assignment_state(a))), 0)',
     'and assignment_occupies(a)), 0)', 'text'],
    ['confirm_planning(uuid,uuid)',
     'slot_holds(assignment_state(sa))',
     'assignment_occupies(sa)', 'text'],
    ['planning_board(uuid,date,date)',
     '''inquired'', \(select coalesce\(sum\(ii\.slot_count\), 0\) from inquiry_items ii.*?ir\.outcome = ''assigned''\)\)',
     '''asked'', place_asked(s.id, sn.project_role_id), ''yes'', place_yes(s.id, sn.project_role_id)', 'regex'],
    ['planning_board(uuid,date,date)',
     'where a.shift_id = s.id and assignment_state(a) is not null',
     'where a.shift_id = s.id and assignment_state(a) is not null and (a.kind <> ''crew'' or a.chosen_at is not null)', 'text'],
    ['start_figures(uuid)',
     'and assignment_state(a) in (''employee'', ''accepted'', ''awaiting_times'', ''crew'', ''crew_change'')) as filled',
     'and assignment_state(a) in (''employee'', ''accepted'', ''awaiting_times'', ''crew'', ''crew_change'')
                and (a.kind <> ''crew'' or a.chosen_at is not null)) as filled', 'text'],
    ['start_figures(uuid)',
     'and assignment_state(a) in (''crew'', ''crew_change'')) as crew',
     'and assignment_state(a) in (''crew'', ''crew_change'') and a.chosen_at is not null) as crew', 'text'],
    ['start_figures(uuid)',
     'and assignment_state(a) in (''invited'', ''requested''))',
     'and assignment_state(a) = ''invited'')', 'text'],
    ['start_figures(uuid)',
     '\+ \(select coalesce\(sum\(ii\.slot_count\), 0\) from inquiry_items ii.*?as asked',
     'as asked', 'regex'],
    ['assign_inquiry_shifts_as(uuid,uuid,uuid,uuid[],text,text[])',
     'if exists (select 1 from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
              where r.id = any (chosen) and inquiry_item_assigned(it.id) >= coalesce(it.slot_count, it.places)) then',
     -- A project inquiry fills the places of the shift; a line of an inquiry gives no limit (U.9). One approval at a
     -- time per place: whoever approves on the same shift and role waits for the other.
     'if newm then
    perform 1 from shift_needs sn join inquiry_items it on it.shift_id = sn.shift_id and it.project_role_id = sn.project_role_id
      join inquiry_responses r on r.inquiry_item_id = it.id where r.id = any (chosen) for update of sn;
  end if;
  if exists (select 1 from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
              where r.id = any (chosen)
                and case when newm then coalesce((select sn.headcount from shift_needs sn
                                                   where sn.shift_id = it.shift_id and sn.project_role_id = it.project_role_id), 0)
                                        <= (select count(*) from shift_assignments a
                                             where a.shift_id = it.shift_id and a.project_role_id = it.project_role_id
                                               and assignment_occupies(a))
                         else inquiry_item_assigned(it.id) >= coalesce(it.slot_count, it.places) end) then', 'text'],
    ['assign_inquiry_shifts_as(uuid,uuid,uuid,uuid[],text,text[])',
     '  -- In a project inquiry a place is approved on its own\..*?px\.deleted_at is null;\n  end if;\n',
     '  -- Who else said yes stays under Kan: the planner tells them with Laten weten (U.9).
', 'regex'],
    ['crew_request_names_without_word(uuid)',
     '''state'', assignment_state(a), ''name'', crew_assignment_name(s.id)',
     '''state'', assignment_state(a), ''chosen'', a.chosen_at is not null, ''name'', crew_assignment_name(s.id)', 'text'],
    ['inquiry_recipient_for(uuid,uuid)',
     'and rc.sent_at is not null',
     'and rc.sent_at is not null and rc.removed_at is null', 'text'],
    ['is_inquiry_recipient(uuid)',
     'and c.worker_profile_id = auth.uid()',
     'and c.worker_profile_id = auth.uid() and rc.removed_at is null', 'text'],
    ['my_inquiries(uuid)',
     'and i.state in (''sent'', ''closed'', ''cancelled'')',
     'and i.state in (''sent'', ''closed'', ''cancelled'') and rc.removed_at is null', 'text'],
    ['project_asks(uuid)',
     'from inquiry_recipients rc join connections c on c.id = rc.connection_id where rc.inquiry_id = i.id),',
     'from inquiry_recipients rc join connections c on c.id = rc.connection_id
          where rc.inquiry_id = i.id and rc.removed_at is null),', 'text'],
    ['project_asks(uuid)',
     '''people'', (select count(*) from inquiry_recipients rc where rc.inquiry_id = i.id),',
     '''people'', (select count(*) from inquiry_recipients rc where rc.inquiry_id = i.id and rc.removed_at is null),', 'text'],
    ['project_asks(uuid)',
     'where rc.inquiry_id = i.id and rc.responded_at is not null)',
     'where rc.inquiry_id = i.id and rc.removed_at is null and rc.responded_at is not null)', 'text'],
    ['project_asks(uuid)',
     '''skip'', (select coalesce(jsonb_agg(it.sort_order order by it.sort_order), ''[]'') from inquiry_items it
                    where it.id = any (rc.skipped_items)),',
     '''skip'', (select coalesce(jsonb_agg(it.sort_order order by it.sort_order), ''[]'') from inquiry_items it
                    where it.id = any (rc.skipped_items)),
          -- Aanpassen: a line he has a job on cannot go, a line he said yes on he answered.
          ''jobs'', (select coalesce(jsonb_agg(it.sort_order order by it.sort_order), ''[]'') from inquiry_items it
                    join inquiry_responses r on r.inquiry_item_id = it.id and r.recipient_id = rc.id and r.outcome = ''assigned''),
          ''yesLines'', (select coalesce(jsonb_agg(it.sort_order order by it.sort_order), ''[]'') from inquiry_items it
                    join inquiry_responses r on r.inquiry_item_id = it.id and r.recipient_id = rc.id and r.answer = ''yes''
                     and (r.outcome is null or r.outcome = ''assigned'')),', 'text'],
    ['project_asks(uuid)',
     '''unavailable'', (select count(*) from crew_request_slots sl where sl.crew_request_id = q.id and sl.state = ''unavailable''),',
     '''unavailable'', (select count(*) from crew_request_slots sl where sl.crew_request_id = q.id and sl.state = ''unavailable''),
                -- Aantal aanpassen: per shift and role how many he was asked and filled, and the open ones that can go.
                ''counts'', (select coalesce(jsonb_agg(jsonb_build_object(''shiftId'', g.shift_id, ''roleId'', g.project_role_id,
                              ''total'', g.total, ''filled'', g.filled, ''unavailable'', g.unavailable, ''openAssignments'', g.open_ids)), ''[]'')
                             from (select sl.shift_id, sl.project_role_id,
                                          count(*) filter (where sl.state not in (''withdrawn'', ''unavailable'')) as total,
                                          count(*) filter (where sl.state in (''member'', ''worker'')) as filled,
                                          count(*) filter (where sl.state = ''unavailable'') as unavailable,
                                          coalesce(jsonb_agg(a.id) filter (where sl.state = ''open'' and a.id is not null), ''[]'') as open_ids
                                     from crew_request_slots sl left join shift_assignments a on a.crew_request_slot_id = sl.id
                                    where sl.crew_request_id = q.id group by sl.shift_id, sl.project_role_id) g),', 'text'],
    ['remind_inquiry_as(uuid,uuid,uuid,uuid)',
     'where rc.id = p_recipient and rc.inquiry_id = i.id)',
     'where rc.id = p_recipient and rc.inquiry_id = i.id and rc.removed_at is null)', 'text']];
  k integer;
  src text;
  out_src text;
begin
  for k in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[k][1]::regprocedure);
    if fixes[k][4] = 'regex' then
      out_src := regexp_replace(src, fixes[k][2], fixes[k][3]);
    else
      if position(fixes[k][2] in src) = 0 then raise exception '0108: % does not contain %', fixes[k][1], fixes[k][2]; end if;
      out_src := replace(src, fixes[k][2], fixes[k][3]);
    end if;
    if out_src = src and fixes[k][2] <> fixes[k][3] then raise exception '0108: % unchanged by %', fixes[k][1], fixes[k][2]; end if;
    execute out_src;
  end loop;
end $$;

-- The two new lines in the bell (TEKSTEN-MAILS 8c): an inquiry changed for him, and taken out of it. Who was taken
-- out may no longer read the inquiry, but reads the line that says so, without a link.
create or replace function ask_kind(p_kind text)
returns text language sql immutable set search_path = public as $$
  select case p_kind
    when 'inquiry_received' then 'ask_received'
    when 'inquiry_answered' then 'ask_answered'
    when 'inquiry_not_this_time' then 'ask_not_this_time'
    when 'inquiry_closed' then 'ask_closed'
    when 'inquiry_shift_changed' then 'ask_shift_changed'
    when 'inquiry_lapsed' then 'ask_lapsed'
    when 'inquiry_lapsing' then 'ask_lapsing'
    when 'inquiry_changed' then 'ask_changed'
    when 'inquiry_removed' then 'ask_removed'
    else p_kind end
$$;

alter function notification_item(notifications) rename to notification_item_without_removed;

create or replace function notification_item(n notifications)
returns jsonb language sql stable security definer set search_path = public as $$
  select case
    when n.kind = 'inquiry_removed' and n.subject_table = 'inquiries' and n.profile_id = auth.uid() and i.project_id is not null then
      jsonb_build_object('id', n.id, 'ok', true, 'kind', 'ask_removed', 'read', n.read_at is not null, 'group', 'inquiry',
                         'deadline', false, 'createdAt', n.created_at, 'target', jsonb_build_object('side', 'worker'),
                         'vars', jsonb_build_object('orgName', org_display_name(i.org_id), 'projectName', p.name))
    else notification_item_without_removed(n) end
    from (select 1) one
    left join inquiries i on n.subject_table = 'inquiries' and i.id = n.subject_id
    left join projects p on p.id = i.project_id
$$;
revoke execute on function notification_item(notifications) from public, anon, authenticated;
revoke execute on function notification_item_without_removed(notifications) from public, anon, authenticated;
revoke execute on function ask_kind(text) from public, anon, authenticated;

-- Aanpassen in Uitvragen names the lines of the inquiry by their id: project_asks gives it with each line.
do $$
declare
  src text := pg_get_functiondef('project_asks(uuid)'::regprocedure);
  a text := 'jsonb_build_object(''index'', it.sort_order, ''shiftId'', it.shift_id,';
begin
  if position(a in src) = 0 then raise exception '0108: project_asks does not contain the lines'; end if;
  execute replace(src, a, 'jsonb_build_object(''id'', it.id, ''index'', it.sort_order, ''shiftId'', it.shift_id,');
end $$;
