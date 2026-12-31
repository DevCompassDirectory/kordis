-- O.47b Verplaatsen en laten vervallen, met opnieuw vragen (OMBOUWPLAN O.47b, ARCHITECTUUR 3.185).
--
-- 1. change_people: who a change touches, one row per person and shift. change_impact shows it before, change_schedule
--    mails from it after, so the window and the mails never differ.
-- 2. change_schedule: moves and drops shifts and sets the period, all or nothing, on top of save_shift, remove_shift and
--    cancel_booking. A job whose last shift drops is cancelled only when the planner saw it.
-- 3. The inquiry follows a shift: its day moves along, a yes lapses, a no is asked again, and who did not answer hears it.
-- 5. Until he answers, the old times stand on the old day.
-- 4. A shift that was removed stays when the period gets shorter: whoever stood on it still reads it as Vervallen.

-- ------------------------------------------------------------------ 3. the inquiry follows
create or replace function inquiry_answers_lapse_on_shift()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  gone boolean := new.removed_at is not null and old.removed_at is null;
begin
  if not gone and new.starts_at is not distinct from old.starts_at and new.ends_at is not distinct from old.ends_at then
    return new;
  end if;
  update inquiry_items set starts_on = new.day, ends_on = new.day where shift_id = new.id and starts_on <> new.day;
  with lapsed as (
    -- Until today at least, so an answer that lapsed by its date before can be given again too (inquiry_response_view).
    update inquiry_responses r set outcome = 'lapsed', decided_at = now(), decided_by = null,
           valid_until = greatest(r.valid_until, (now() at time zone 'Europe/Amsterdam')::date)
      from inquiry_items it join inquiries i on i.id = it.inquiry_id
     where it.id = r.inquiry_item_id and it.shift_id = new.id and i.project_id is not null and i.state = 'sent'
       and case when gone then r.outcome is null and r.answer = 'yes' else coalesce(r.outcome, 'lapsed') = 'lapsed' end
    returning r.recipient_id),
  waiting as (
    select rc.id as recipient_id
      from inquiry_items it join inquiries i on i.id = it.inquiry_id
      join inquiry_recipients rc on rc.inquiry_id = i.id and rc.removed_at is null and it.id <> all (rc.skipped_items)
     where it.shift_id = new.id and i.project_id is not null and i.state = 'sent'
       and not exists (select 1 from inquiry_responses r where r.inquiry_item_id = it.id and r.recipient_id = rc.id
                         and r.outcome is distinct from 'lapsed'))
  insert into notifications (profile_id, org_id, kind, subject_table, subject_id, detail_id)
  select distinct c.worker_profile_id, c.worker_org_id, case when gone then 'inquiry_shift_removed' else 'inquiry_shift_changed' end,
         'inquiries', x.inquiry_id, new.id
    from (select recipient_id from lapsed union select recipient_id from waiting) g
    join inquiry_recipients x on x.id = g.recipient_id join connections c on c.id = x.connection_id
    join profiles p on p.id = c.worker_profile_id and p.deleted_at is null;
  return new;
end $$;

-- ------------------------------------------------------------------ 4. a removed shift stays; 2. remove_shift for a whole change
do $$
declare
  src text;
  parts text[][] := array[
    ['shifts_follow_period()', 'delete from shifts where project_id = new.id and day', 'delete from shifts where project_id = new.id and removed_at is null and day'],
    ['shifts_follow_period()', 'where s.project_id = new.id and s.day', 'where s.project_id = new.id and s.removed_at is null and s.day'],
    ['remove_shift(uuid, uuid)', 'p_shift uuid)', 'p_shift uuid, p_any boolean DEFAULT false)'],
    ['remove_shift(uuid, uuid, boolean)', 'if cardinality(v_last) > 0 then', 'if cardinality(v_last) > 0 and not p_any then'],
    -- Someone taken along: whoever took them hears it too, as in clear_assignment (0097).
    ['remove_shift(uuid, uuid, boolean)', '                                ''shift_removed'', ''shifts'', s.id, null);',
     '                                ''shift_removed'', ''shifts'', s.id, null);
      if a.kind = ''booking'' and (chain_parent_of(a.booking_id)).id is not null then
        ids := ids || notify_many(array[(chain_parent_of(a.booking_id)).worker_profile_id],
                                  (select b.hiring_org_id from bookings b where b.id = a.booking_id),
                                  ''shift_chain_removed'', ''bookings'', a.booking_id, s.id);
      end if;'],
    -- A no on a shift that changed is no answer any more: the planner reads it as asked, he as still to answer.
    ['ask_answers(uuid, boolean)', 'where r.recipient_id = p_recipient', 'where r.recipient_id = p_recipient and not (r.answer = ''no'' and r.outcome is not distinct from ''lapsed'')'],
    ['ask_kind(text)', 'when ''inquiry_lapsed'' then', 'when ''inquiry_shift_removed'' then ''ask_shift_removed''
    when ''inquiry_lapsed'' then'],
    ['notification_item_without_removed(notifications)', 'case n.kind when ''inquiry_shift_changed'' then (select sh.day::text from shifts sh where sh.id = n.detail_id)',
     'case when n.kind in (''inquiry_shift_changed'', ''inquiry_shift_removed'') then (select sh.day::text from shifts sh where sh.id = n.detail_id)'],
    ['notification_item_without_removed(notifications)', 'when ''inquiry_lapsing'' then (select r.valid_until', 'when n.kind = ''inquiry_lapsing'' then (select r.valid_until']];
  i integer;
begin
  for i in 1 .. array_length(parts, 1) loop
    src := pg_get_functiondef(parts[i][1]::regprocedure);
    if position(parts[i][2] in src) = 0 then raise exception '0124: % does not contain %', parts[i][1], parts[i][2]; end if;
    execute replace(src, parts[i][2], parts[i][3]);
  end loop;
end $$;
drop function remove_shift(uuid, uuid);
revoke execute on function remove_shift(uuid, uuid, boolean) from public, anon, authenticated;
grant execute on function remove_shift(uuid, uuid, boolean) to service_role;

-- ------------------------------------------------------------------ 5. until he answers, the old day holds too
-- The old times stood on the new day: job, agenda and reminder now take the day from the times that hold.
create function shift_day(p_at timestamptz) returns date language sql immutable set search_path = public as $$
  select (p_at at time zone 'Europe/Amsterdam')::date $$;
revoke execute on function shift_day(timestamptz) from public, anon;
grant execute on function shift_day(timestamptz) to authenticated, service_role;
do $$
declare
  src text;
  parts text[][] := array[
    ['job_shifts(bookings, uuid)', '''id'', a.id, ''shiftId'', s.id, ''name'', s.name, ''day'', s.day,', '''id'', a.id, ''shiftId'', s.id, ''name'', s.name, ''day'', shift_day(assignment_starts(a)),'],
    ['job_shifts(bookings, uuid)', '''id'', coalesce(a.id, sl.id), ''shiftId'', s.id, ''name'', s.name, ''day'', s.day,', '''id'', coalesce(a.id, sl.id), ''shiftId'', s.id, ''name'', s.name, ''day'', shift_day(coalesce(a.starts_at, s.starts_at)),'],
    ['my_shifts(date, date)', '''day'', s.day,', '''day'', shift_day(assignment_starts(a)),'],
    ['my_shifts(date, date)', 's.day between p_from and p_to', 'shift_day(assignment_starts(a)) between p_from and p_to'],
    ['remind_booking(uuid, uuid, text)', '''wasStart'',', '''wasDay'', shift_day(a.starts_at), ''wasStart'','],
    ['remind_booking(uuid, uuid, text)', '(a.ends_at at time zone ''Europe/Amsterdam'')::date > s.day', 'shift_day(a.ends_at) > shift_day(a.starts_at)'],
    ['shift_mail_line_was(shifts, timestamptz, timestamptz)', '''wasStart'',', '''wasDay'', shift_day(p_was_starts), ''wasStart'','],
    ['shift_mail_line_was(shifts, timestamptz, timestamptz)', '(p_was_ends at time zone ''Europe/Amsterdam'')::date > s.day', 'shift_day(p_was_ends) > shift_day(p_was_starts)']];
  i integer;
begin
  for i in 1 .. array_length(parts, 1) loop
    src := pg_get_functiondef(parts[i][1]::regprocedure);
    if position(parts[i][2] in src) = 0 then raise exception '0124: % does not contain %', parts[i][1], parts[i][2]; end if;
    execute replace(src, parts[i][2], parts[i][3]);
  end loop;
end $$;

-- ------------------------------------------------------------------ 1. who it touches
-- grp: worker (stands on it), invited (has not answered his job), staff, crew (the supplier), yes, no and open (asked).
-- last: with these shifts gone nothing of his job is left. signed: a locked dossier names the old days.
create function change_people(p_project uuid, p_shifts uuid[], p_drop boolean)
returns table (grp text, who uuid, name text, emails text[], booking_id uuid, inquiry_id uuid, crew_request_id uuid,
               has_account boolean, last boolean, signed boolean, shift_id uuid)
language sql stable security definer set search_path = public as $$
  select case when a.kind = 'employee' then 'staff' when assignment_state(a) = 'invited' then 'invited' else 'worker' end,
         coalesce(pr.id, a.booking_id), coalesce(nullif(person_name(pr.id), ''), b.invite_name, b.invite_email),
         array_remove(array[lower(coalesce(pr.email, b.invite_email))], null), a.booking_id, null::uuid, null::uuid, pr.id is not null,
         p_drop and a.kind = 'booking' and (chain_parent_of(a.booking_id)).id is null
           and not exists (select 1 from shift_assignments o where o.booking_id = a.booking_id and o.shift_id <> all (p_shifts)
                             and slot_holds(assignment_state(o))),
         exists (select 1 from dossiers d where d.booking_id = a.booking_id and d.state = 'locked'), s.id
    from shift_assignments a
    join shifts s on s.id = a.shift_id and s.project_id = p_project and s.removed_at is null
    left join bookings b on b.id = a.booking_id
    left join profiles pr on pr.id = assignment_profile(a) and pr.deleted_at is null
   where s.id = any (p_shifts) and a.kind in ('employee', 'booking') and slot_holds(assignment_state(a))
  union all
  select distinct 'crew', q.supplier_org_id, org_display_name(q.supplier_org_id),
         array(select lower(pr.email) from profiles pr where pr.id = any (org_managers(q.supplier_org_id)) and pr.deleted_at is null order by 1),
         null::uuid, null::uuid, q.id, true, false, false, s.id
    from shift_assignments a
    join shifts s on s.id = a.shift_id and s.project_id = p_project and s.removed_at is null
    join crew_request_slots sl on sl.id = a.crew_request_slot_id
    join crew_requests q on q.id = sl.crew_request_id and q.state not in ('declined', 'cancelled')
   where s.id = any (p_shifts) and a.kind = 'crew' and slot_holds(assignment_state(a))
  union all
  -- Asked: whoever was decided on, or stands on the shift already, is not asked any more.
  select x.grp, x.profile, person_name(x.profile), array[lower(pr.email)], null::uuid, x.inquiry, null::uuid, true, false, false, x.shift
    from (select c.worker_profile_id as profile, i.id as inquiry, s.id as shift,
                 case when bool_or(r.answer = 'yes' and r.outcome is null and r.valid_until >= current_date) then 'yes'
                      when bool_or(r.id is null or r.outcome = 'lapsed' or r.answer = 'yes') then 'open' else 'no' end as grp
            from inquiry_items it
            join inquiries i on i.id = it.inquiry_id and i.project_id = p_project and i.state = 'sent'
            join shifts s on s.id = it.shift_id and s.removed_at is null
            join inquiry_recipients rc on rc.inquiry_id = i.id and rc.removed_at is null and it.id <> all (rc.skipped_items)
            join connections c on c.id = rc.connection_id
            left join inquiry_responses r on r.inquiry_item_id = it.id and r.recipient_id = rc.id
           where s.id = any (p_shifts) and coalesce(r.outcome, 'lapsed') = 'lapsed'
             and not exists (select 1 from shift_assignments a where a.shift_id = s.id and assignment_profile(a) = c.worker_profile_id
                               and slot_holds(assignment_state(a)))
           group by 1, 2, 3) x
    join profiles pr on pr.id = x.profile and pr.deleted_at is null
   where not (p_drop and x.grp = 'no')
$$;
revoke execute on function change_people(uuid, uuid[], boolean) from public, anon, authenticated;

-- The window Wat verandert er voor wie. No address, no price.
create function change_impact(p_project uuid, p_shifts uuid[], p_drop boolean)
returns jsonb language sql stable security definer set search_path = public as $$
  select case when can_plan_as(auth.uid(), p_project) then (
    select coalesce(jsonb_agg(jsonb_build_object('group', x.grp, 'id', x.who, 'name', x.name, 'last', x.last, 'signed', x.signed,
                                                 'bookingId', x.booking_id) order by x.name, x.grp), '[]')
      from (select distinct c.grp, c.who, c.name, c.last, c.signed, c.booking_id
              from change_people(p_project, coalesce(p_shifts, '{}'), coalesce(p_drop, false)) c) x) end
$$;
revoke execute on function change_impact(uuid, uuid[], boolean) from public, anon;
grant execute on function change_impact(uuid, uuid[], boolean) to authenticated;

-- ------------------------------------------------------------------ 2. the change
-- p_moves: [{"shiftId", "day", "name"?, "startsAt"?, "endsAt"?}], what is left out stays. p_cancel: the jobs the planner
-- saw under Hele klus vervalt. people: who gets which mail, with what each shift was and becomes (null: it drops).
create function change_schedule(p_actor uuid, p_project uuid, p_moves jsonb, p_drops uuid[], p_from date, p_to date,
                                p_cancel uuid[], p_reason text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  p projects;
  moves uuid[];
  drops uuid[] := coalesce(p_drops, '{}');
  people jsonb;
  spans jsonb;
  jobs uuid[];
  job uuid;
  one uuid;
  m record;
  answer jsonb;
  ids uuid[] := '{}';
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into p from projects where id = p_project for no key update;
  if not found or not can_plan_as(p_actor, p_project) then return jsonb_build_object('code', 'not_allowed'); end if;
  if not planning_open(p_project) then return jsonb_build_object('code', 'closed'); end if;
  if jsonb_typeof(coalesce(p_moves, '[]')) <> 'array' or p_from is null or p_to is null or p_to < p_from then
    return jsonb_build_object('code', 'invalid');
  end if;
  moves := array(select (x ->> 'shiftId')::uuid from jsonb_array_elements(coalesce(p_moves, '[]')) x);
  if (select count(distinct s.id) from shifts s where s.id = any (moves || drops) and s.project_id = p_project and s.removed_at is null)
     <> cardinality(moves || drops) then
    return jsonb_build_object('code', 'invalid');
  end if;

  select coalesce(jsonb_agg(to_jsonb(c) || jsonb_build_object('was', shift_mail_line(s))), '[]') into people
    from (select x.* from change_people(p_project, moves, false) x union all
          select x.* from change_people(p_project, drops, true) x) c
    join shifts s on s.id = c.shift_id;
  if exists (select 1 from jsonb_array_elements(people) x join shifts s on s.id = (x ->> 'shift_id')::uuid where s.starts_at <= now()) then
    return jsonb_build_object('code', 'started');
  end if;
  jobs := array(select distinct (x ->> 'booking_id')::uuid from jsonb_array_elements(people) x where (x ->> 'last')::boolean);
  -- Moved in the same change, he still has that shift.
  jobs := array(select j from unnest(jobs) j where not exists (
    select 1 from jsonb_array_elements(people) x where (x ->> 'booking_id')::uuid = j and (x ->> 'shift_id')::uuid = any (moves)));
  if not jobs <@ coalesce(p_cancel, '{}') then
    return jsonb_build_object('code', 'last_shift', 'bookingIds', to_jsonb(jobs));
  end if;

  -- The first and last day of the shifts of each job, to let its period follow.
  select coalesce(jsonb_object_agg(x.id, jsonb_build_array(x.first_day, x.last_day)), '{}') into spans
    from (select b.id, min(s.day) as first_day, max(s.day) as last_day
            from bookings b join shift_assignments a on a.booking_id = b.id and a.state not in ('removed', 'declined')
            join shifts s on s.id = a.shift_id and s.removed_at is null
           where b.project_id = p_project and b.state in ('draft', 'sent', 'accepted') group by b.id) x;

  begin
    -- First the old and the new period together, so nothing falls outside on the way.
    update projects set starts_on = least(starts_on, p_from), ends_on = greatest(ends_on, p_to)
     where id = p_project and (p_from < starts_on or p_to > ends_on);
    -- Later days first when moving on, earlier days first when moving back: a shift never meets its own copy.
    for m in select s.id, x, coalesce((x ->> 'day')::date, s.day) as to_day, s.day, s.name, s.starts_at, s.ends_at
               from jsonb_array_elements(coalesce(p_moves, '[]')) x join shifts s on s.id = (x ->> 'shiftId')::uuid
              order by case when coalesce((x ->> 'day')::date, s.day) >= s.day then current_date - s.day else s.day - current_date end, s.id loop
      answer := save_shift(p_actor, p_project, m.id, m.to_day, coalesce(m.x ->> 'name', m.name),
        coalesce((m.x ->> 'startsAt')::time, (m.starts_at at time zone 'Europe/Amsterdam')::time),
        coalesce((m.x ->> 'endsAt')::time, (m.ends_at at time zone 'Europe/Amsterdam')::time),
        (select coalesce(jsonb_agg(jsonb_build_object('roleId', n.project_role_id, 'count', n.headcount)), '[]') from shift_needs n where n.shift_id = m.id));
      if answer ->> 'code' <> 'ok' then raise exception using errcode = 'KD001'; end if;
      ids := ids || array(select jsonb_array_elements_text(answer -> 'notificationIds')::uuid);
    end loop;
    foreach job in array jobs loop
      select jsonb_build_object('code', case when c.code = 'ok' then 'ok' else 'conflict' end) into answer
        from cancel_booking(p_actor, job, p_reason, null) c;
      if answer ->> 'code' <> 'ok' then raise exception using errcode = 'KD001'; end if;
    end loop;
    foreach one in array drops loop
      answer := remove_shift(p_actor, one, true);
      if answer ->> 'code' <> 'ok' then raise exception using errcode = 'KD001'; end if;
      ids := ids || array(select jsonb_array_elements_text(answer -> 'notificationIds')::uuid);
    end loop;

    -- A job runs from its first to its last shift, or keeps the wider period it was agreed for.
    for m in select b.id, min(s.day) as first_day, max(s.day) as last_day
               from bookings b join shift_assignments a on a.booking_id = b.id and a.state not in ('removed', 'declined')
               join shifts s on s.id = a.shift_id and s.removed_at is null
              where b.project_id = p_project and b.state in ('draft', 'sent', 'accepted') group by b.id loop
      update bookings b
         set starts_on = greatest(p_from, case when b.starts_on = (spans -> m.id::text ->> 0)::date then m.first_day else least(b.starts_on, m.first_day) end),
             ends_on = least(p_to, case when b.ends_on = (spans -> m.id::text ->> 1)::date then m.last_day else greatest(b.ends_on, m.last_day) end),
             updated_at = now()
       where b.id = m.id and spans -> m.id::text <> jsonb_build_array(m.first_day, m.last_day);
      if found then perform build_country_items(m.id); end if;
    end loop;

    -- Nothing is lost in silence: a shift or a job without shifts outside the new period stops the change.
    if exists (select 1 from shifts s where s.project_id = p_project and s.removed_at is null and s.day not between p_from and p_to)
       or exists (select 1 from bookings b where b.project_id = p_project and b.crew_request_id is null
                    and b.state not in ('declined', 'cancelled') and (b.starts_on < p_from or b.ends_on > p_to)) then
      answer := jsonb_build_object('code', 'outside_period');
      raise exception using errcode = 'KD001';
    end if;
    if people <> '[]' and exists (select 1 from shifts s where s.id = any (moves) and s.starts_at <= now()) then
      answer := jsonb_build_object('code', 'started');
      raise exception using errcode = 'KD001';
    end if;
    update projects set starts_on = p_from, ends_on = p_to, updated_at = now()
     where id = p_project and (starts_on <> p_from or ends_on <> p_to);
  exception when sqlstate 'KD001' then
    return answer;
  end;

  -- Someone who has not answered his invitation yet: the bell says the project changed.
  perform notify_many(array[b.worker_profile_id], b.worker_org_id, 'project_changed', 'projects', p_project, null)
     from bookings b where b.worker_profile_id is not null and b.state = 'sent' and b.id in (
       select (x ->> 'booking_id')::uuid from jsonb_array_elements(people) x where x ->> 'grp' = 'invited' and (x ->> 'shift_id')::uuid = any (moves));

  return jsonb_build_object('code', 'ok', 'projectId', p_project, 'projectName', p.name, 'orgName', org_display_name(p.org_id),
    'people', (select coalesce(jsonb_agg(jsonb_build_object(
        'group', x ->> 'grp', 'emails', x -> 'emails', 'bookingId', x -> 'booking_id', 'inquiryId', x -> 'inquiry_id',
        'requestId', x -> 'crew_request_id', 'hasAccount', x -> 'has_account', 'last', to_jsonb((x ->> 'booking_id')::uuid = any (jobs)),
        'was', x -> 'was', 'becomes', case when s.removed_at is null then shift_mail_line(s) end) order by s.starts_at, x ->> 'who'), '[]')
      from jsonb_array_elements(people) x join shifts s on s.id = (x ->> 'shift_id')::uuid),
    -- The people of a supplier hear from the supplier's side that a shift dropped, as they did (crew_request_mail_rows).
    'notificationIds', to_jsonb(array(select n.id from notifications n
       where n.id = any (ids) and n.kind = 'shift_removed' and n.detail_id is null
         and n.profile_id in (select om.profile_id from crew_requests q join org_members om on om.org_id = q.supplier_org_id
                               where q.project_id = p_project and om.org_id = n.org_id))));
end $$;
revoke execute on function change_schedule(uuid, uuid, jsonb, uuid[], date, date, uuid[], text) from public, anon, authenticated;
grant execute on function change_schedule(uuid, uuid, jsonb, uuid[], date, date, uuid[], text) to service_role;
