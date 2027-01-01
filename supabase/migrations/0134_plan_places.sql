-- O.50 Inplannen (OMBOUWPLAN, ARCHITECTUUR 3.196).
--
-- 1. confirm_planning takes an optional list of places: Vast maken op deze shift, or on all his shifts. Only those
--    places become firm; the project keeps its stand until the whole planning is confirmed. Without a list it works
--    as before. A zzp'er still waits on his dossier (until O.51).
-- 2. Geen plek zonder ja: set_assignment_role moves a zzp'er only to a role he said yes to on that shift (no_yes).
--    His own staff is planned without a yes (3.99); a name of a supplier counts as a yes (O.83).

do $$
declare
  -- [old text, new text]; the old text is in the function exactly once.
  fixes text[][] := array[
    ['p_project uuid)', 'p_project uuid, p_assignments uuid[] DEFAULT NULL::uuid[])'],
    ['  waiting int;', '  waiting int;' || chr(10) || '  confirmed int;'],
    ['if p.client_confirmed_at is null then return jsonb_build_object(''code'', ''option''); end if;',
     'if p.client_confirmed_at is null then return jsonb_build_object(''code'', ''option''); end if;
  if p_assignments is not null and (cardinality(p_assignments) not between 1 and 500
     or exists (select 1 from unnest(p_assignments) x
                 where not exists (select 1 from shift_assignments sa join shifts s on s.id = sa.shift_id
                                    where sa.id = x and s.project_id = p.id and s.removed_at is null))) then
    return jsonb_build_object(''code'', ''invalid'');
  end if;'],
    ['update projects set planning_confirmed_at = now(), planning_confirmed_by = p_actor where id = p.id;',
     'if p_assignments is null then
    update projects set planning_confirmed_at = now(), planning_confirmed_by = p_actor where id = p.id;
  end if;'],
    ['and not assignment_waits_dossier(sa);',
     'and not assignment_waits_dossier(sa)
     and (p_assignments is null or sa.id = any (p_assignments));
  get diagnostics confirmed = row_count;'],
    ['where s.project_id = p.id and s.removed_at is null and assignment_waits_dossier(sa);',
     'where s.project_id = p.id and s.removed_at is null and assignment_waits_dossier(sa)
     and (p_assignments is null or sa.id = any (p_assignments));'],
    ['and not assignment_waits_dossier(sa) loop',
     'and not assignment_waits_dossier(sa) and (p_assignments is null or sa.id = any (p_assignments)) loop'],
    ['''code'', ''ok'', ''waitingDossier'', waiting,', '''code'', ''ok'', ''waitingDossier'', waiting, ''confirmed'', confirmed,']];
  i integer;
  src text;
begin
  src := pg_get_functiondef('confirm_planning(uuid,uuid)'::regprocedure);
  for i in 1 .. array_length(fixes, 1) loop
    if (length(src) - length(replace(src, fixes[i][1], ''))) / length(fixes[i][1]) <> 1 then
      raise exception '0134: confirm_planning does not contain % exactly once', fixes[i][1];
    end if;
    src := replace(src, fixes[i][1], fixes[i][2]);
  end loop;
  drop function confirm_planning(uuid, uuid);
  execute src;

  src := pg_get_functiondef('set_assignment_role(uuid,uuid,uuid)'::regprocedure);
  if (length(src) - length(replace(src, '  update shift_assignments set project_role_id = p_role', ''))) / 55 <> 1 then
    raise exception '0134: set_assignment_role does not contain the update exactly once';
  end if;
  execute replace(src, '  update shift_assignments set project_role_id = p_role',
'  -- Geen plek zonder ja: a zzp''er only on a role he said yes to on this shift.
  if a.kind = ''booking'' and a.project_role_id <> p_role and not exists (
       select 1 from inquiry_responses r
         join inquiry_items it on it.id = r.inquiry_item_id
         join inquiry_recipients rc on rc.id = r.recipient_id
         join bookings b on b.id = a.booking_id and b.connection_id = rc.connection_id
        where it.shift_id = a.shift_id and it.project_role_id = p_role
          and (r.answer = ''yes'' or (r.answer = ''partly'' and s.day = any (r.available_days)))
          and r.outcome is distinct from ''not_this_time'' and r.outcome is distinct from ''lapsed'') then
    return jsonb_build_object(''code'', ''no_yes'');
  end if;
  update shift_assignments set project_role_id = p_role');
end $$;

revoke execute on function confirm_planning(uuid, uuid, uuid[]) from public, anon, authenticated;
grant execute on function confirm_planning(uuid, uuid, uuid[]) to service_role;

-- No notification to the planner about himself: a planner who plans himself as his own employee, takes himself off
-- or makes himself vast gets no message about what he just did (31-12, Pascal). Only these three, because only here
-- the one acting can be the one on the place.
do $$
declare
  f record;
  src text;
  edits text[] := array[
    'plan_member', 'notify_many(array[m.profile_id], m.org_id,', 'notify_many(array[nullif(m.profile_id, p_actor)], m.org_id,',
    'clear_assignment', 'notify_many(array[assignment_profile(a)],', 'notify_many(array[nullif(assignment_profile(a), p_actor)],',
    'confirm_planning', 'notify_many(array[r.who], r.org,', 'notify_many(array[nullif(r.who, p_actor)], r.org,'];
  i int;
begin
  for i in 0..2 loop
    for f in select p.oid from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = edits[i * 3 + 1] loop
      src := pg_get_functiondef(f.oid);
      if position(edits[i * 3 + 2] in src) = 0 then raise exception '0134: % changed', edits[i * 3 + 1]; end if;
      execute replace(src, edits[i * 3 + 2], edits[i * 3 + 3]);
    end loop;
  end loop;
end $$;

-- Inplannen is a puzzle, Vastleggen sends (ARCHITECTUUR 3.197, 31-12, Pascal).
-- A place in Inplannen is voorlopig: the planner moves people freely, and nobody gets a mail or a notification. A
-- zzp'er on a place has a concept of his job with the shift as provisional; he sees "voorlopig ingepland" at his
-- answer, not in his agenda. Vastleggen (one person, this day or all days) makes the places firm and tells only
-- that person; his job is accepted then. Iedereen vastleggen does it for everyone still voorlopig, and tells whoever
-- said yes and stands nowhere that he is not needed this time. Off a place without a message while voorlopig;
-- Afmelden always with a message. Also on an Optie.

alter table shift_assignments drop constraint shift_assignments_check4;
alter table shift_assignments add constraint shift_assignments_check4 check (
  (kind = 'employee' and state in ('planned', 'signed_off'))
  or (kind = 'booking' and state in ('provisional', 'pending', 'accepted', 'declined', 'awaiting_times', 'signed_off', 'removed'))
  or (kind = 'crew' and state in ('requested', 'crew', 'crew_change', 'signed_off')));

create or replace function slot_holds(p_state text) returns boolean
language sql immutable set search_path = public as $$
  select coalesce(p_state in ('provisional', 'invited', 'accepted', 'awaiting_times', 'employee', 'requested', 'crew', 'crew_change'), false)
$$;

-- A provisional place is the company's: the zzp'er does not see it in his agenda, his job or his feed.
do $$
declare
  edits text[] := array[
    'assignment_state', 'when ''booking'' then (
      select case
        when b.state not in', 'when ''booking'' then (
      select case
        when a.state = ''provisional'' then ''provisional''
        when b.state not in',
    'my_shifts', 'assignment_state(a) <> ''requested''', 'assignment_state(a) not in (''requested'', ''provisional'')',
    'job_shifts', 'a.state not in (''declined''))', 'a.state not in (''declined'', ''provisional''))',
    'assignment_wait', 'assignment_state(a) not in (''invited'', ''requested'')', 'assignment_state(a) not in (''invited'', ''requested'', ''provisional'')',
    'confirm_booking_places', 'assignment_state(sa) not in (''invited'', ''requested'')', 'assignment_state(sa) not in (''invited'', ''requested'', ''provisional'')',
    'sign_off', 'assignment_state(sa) not in (''invited'', ''requested'')', 'assignment_state(sa) not in (''invited'', ''requested'', ''provisional'')',
    -- His own staff on a place: voorlopig too, no message until Vastleggen.
    'plan_member', '  ids := notify_many(array[nullif(m.profile_id, p_actor)], m.org_id, ''shift_planned'', ''projects'', proj, null);
', '',
    'plan_member', 'state = ''planned'', signed_off_at = null,', 'state = ''planned'', signed_off_at = null,
                  confirmed_at = case when shift_assignments.state = ''signed_off'' then null else shift_assignments.confirmed_at end,',
    -- Who stands voorlopig on a place fills it, in Projecten, on the Startpunt and per shift.
    'project_places', 'in (''employee'', ''accepted'', ''awaiting_times'', ''crew'', ''crew_change'')', 'in (''employee'', ''accepted'', ''awaiting_times'', ''crew'', ''crew_change'', ''provisional'')',
    'start_places', 'in (''employee'', ''accepted'', ''awaiting_times'', ''crew'', ''crew_change'')', 'in (''employee'', ''accepted'', ''awaiting_times'', ''crew'', ''crew_change'', ''provisional'')',
    'shift_need_view', 'in (''employee'', ''accepted'', ''awaiting_times'', ''crew'', ''crew_change'')', 'in (''employee'', ''accepted'', ''awaiting_times'', ''crew'', ''crew_change'', ''provisional'')',
    -- A moved shift: his yes lapses and he is asked again, so a voorlopig place goes, without a message.
    'save_shift', '      if not slot_holds(assignment_state(a)) then continue; end if;
', '      if not slot_holds(assignment_state(a)) then continue; end if;
      if a.state = ''provisional'' then
        delete from shift_assignments where id = a.id;
        delete from bookings b where b.id = a.booking_id and b.state = ''draft''
           and not exists (select 1 from shift_assignments x where x.booking_id = b.id);
        continue;
      end if;
'];
  i int;
  f record;
  src text;
begin
  for i in 0 .. array_length(edits, 1) / 3 - 1 loop
    for f in select p.oid from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = edits[i * 3 + 1] loop
      src := pg_get_functiondef(f.oid);
      if (length(src) - length(replace(src, edits[i * 3 + 2], ''))) / length(edits[i * 3 + 2]) <> 1 then
        raise exception '0134: % does not contain % exactly once', edits[i * 3 + 1], edits[i * 3 + 2];
      end if;
      execute replace(src, edits[i * 3 + 2], edits[i * 3 + 3]);
    end loop;
  end loop;
end $$;

-- His yes stands on a place that is still voorlopig (shows "voorlopig ingepland" to him).
create or replace function response_placed(r inquiry_responses) returns boolean
language sql stable security definer set search_path = public as $$
  select r.outcome = 'assigned' and exists (
    select 1 from inquiry_items it
      join inquiry_recipients rc on rc.id = r.recipient_id
      join bookings b on b.connection_id = rc.connection_id
      join shift_assignments a on a.booking_id = b.id and a.shift_id = it.shift_id
     where it.id = r.inquiry_item_id and a.state = 'provisional')
$$;
revoke execute on function response_placed(inquiry_responses) from public, anon, authenticated;

do $$
declare
  src text;
begin
  src := pg_get_functiondef('inquiry_response_view(inquiry_responses)'::regprocedure);
  if position('''askedAgain'', response_asked_again(r),' in src) = 0 then raise exception '0134: inquiry_response_view changed'; end if;
  execute replace(src, '''askedAgain'', response_asked_again(r),', '''askedAgain'', response_asked_again(r), ''placed'', response_placed(r),');
  src := pg_get_functiondef('my_inquiries'::regproc);
  if position('r.recipient_id = rc.id and r.outcome = ''assigned''),' in src) = 0 then raise exception '0134: my_inquiries changed'; end if;
  execute replace(src, 'r.recipient_id = rc.id and r.outcome = ''assigned''),',
    'r.recipient_id = rc.id and r.outcome = ''assigned'' and not response_placed(r)),
    ''placed'', (select count(*) from inquiry_responses r where r.recipient_id = rc.id and response_placed(r)),');
end $$;

-- Iedereen vastleggen can as long as someone stands voorlopig, also on an Optie (3.197).
create or replace function planning_confirmable(p_project uuid, p_needed bigint, p_placed bigint) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(planning_open(p.id) and exists (
           select 1 from shift_assignments a join shifts s on s.id = a.shift_id and s.removed_at is null
            where s.project_id = p.id and s.day >= (now() at time zone 'Europe/Amsterdam')::date
              and a.confirmed_at is null and assignment_occupies(a)
              and assignment_state(a) not in ('invited', 'requested')), false)
    from projects p where p.id = p_project
$$;
CREATE OR REPLACE FUNCTION public.assign_inquiry_shifts_as(p_actor uuid, p_recipient uuid, p_project uuid, p_responses uuid[], p_action text, p_token_hashes text[] DEFAULT '{}'::text[])
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  rc inquiry_recipients;
  i inquiries;
  c connections;
  pj projects;
  r0 inquiry_responses;
  sa standing_agreements;
  b bookings;
  set_id uuid;
  result text;
  chosen uuid[];
  first_day date;
  last_day date;
  low date;
  term date;
  bk uuid;
  made boolean := false;
  deadline timestamptz;
  email text;
  slot_state text;
  left_over int := 0;
  ids uuid[] := '{}';
  added int := 0;
  newm boolean;
  others jsonb := '[]'::jsonb;
  oids uuid[] := '{}';
begin
  if p_action is null or p_action not in ('assign', 'not_this_time') then return jsonb_build_object('code', 'invalid_input'); end if;
  select * into rc from inquiry_recipients where id = p_recipient;
  select * into i from inquiries where id = rc.inquiry_id for update;
  if rc.id is null or i.id is null or not manages_inquiry_of_as(p_actor, i.id) then
    return jsonb_build_object('code', 'not_found');
  end if;
  select * into pj from projects where id = p_project;
  if pj.id is null or not exists (select 1 from inquiry_items it where it.inquiry_id = i.id and it.project_id = pj.id) then
    return jsonb_build_object('code', 'not_found');
  end if;
  if not i.per_shift then return jsonb_build_object('code', 'invalid_input'); end if;
  select array_agg(distinct x) into chosen from unnest(coalesce(p_responses, '{}')) x where x is not null;
  if coalesce(cardinality(chosen), 0) = 0 or cardinality(chosen) > 500
     or (select count(*) from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
          where r.id = any (chosen) and r.recipient_id = rc.id and it.project_id = pj.id) <> cardinality(chosen) then
    return jsonb_build_object('code', 'invalid_input');
  end if;
  perform 1 from inquiry_responses where id = any (chosen) for update;
  select * into c from connections where id = rc.connection_id;
  -- A deleted person gets no mail (the function sends none without an address) and no notification.
  email := (select lower(p.email) from profiles p where p.id = c.worker_profile_id and p.deleted_at is null);
  if i.state <> 'sent' then return jsonb_build_object('code', 'conflict', 'reason', 'closed'); end if;
  newm := i.project_id is not null;
  -- In a project inquiry only owner and planner approve: they see the terms (J2 7). The project lead asks, not approves.
  if newm and not is_org_manager_as(p_actor, i.org_id) then return jsonb_build_object('code', 'not_allowed'); end if;
  -- A yes that lapsed gives no job any more (ARCHITECTUUR 3.135): not by its date, not by a changed shift.
  if newm and p_action = 'assign'
     and exists (select 1 from inquiry_responses r where r.id = any (chosen)
                  and (r.outcome = 'lapsed' or (r.outcome is null and r.answer <> 'no' and r.valid_until < current_date))) then
    return jsonb_build_object('code', 'conflict', 'reason', 'lapsed');
  end if;
  -- Other terms than the standing agreement wait for Akkoord in Uitvragen (0120).
  if newm and p_action = 'assign'
     and exists (select 1 from inquiry_responses r where r.id = any (chosen) and r.terms_decision = 'pending') then
    return jsonb_build_object('code', 'conflict', 'reason', 'terms');
  end if;
  if exists (select 1 from inquiry_responses r where r.id = any (chosen) and r.outcome is not null) then
    return jsonb_build_object('code', 'conflict', 'reason', 'decided');
  end if;
  perform set_config('kordis.actor_id', p_actor::text, true);

  if p_action = 'not_this_time' then
    update inquiry_responses set outcome = 'not_this_time', decided_by = p_actor, decided_at = now() where id = any (chosen);
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
    select c.worker_profile_id, c.worker_org_id, 'inquiry_not_this_time', 'inquiries', i.id where email is not null;
    return jsonb_build_object('code', 'ok', 'result', 'not_this_time', 'count', cardinality(chosen), 'email', email,
                              'name', person_name(c.worker_profile_id), 'orgName', org_display_name(i.org_id),
                              'projectName', pj.name, 'projectId', pj.id, 'inquiryId', i.id, 'ask', newm,
                              'shifts', (select coalesce(jsonb_agg(ask_line(r.id) order by r.id), '[]') from inquiry_responses r
                                          where r.id = any (chosen)));
  end if;

  if exists (select 1 from inquiry_responses r where r.id = any (chosen) and r.answer = 'no') then
    return jsonb_build_object('code', 'invalid_input');
  end if;
  -- One place per shift: two lines of one shift in other roles cannot both be his.
  if exists (select 1 from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
              where r.id = any (chosen) and it.shift_id is not null
              group by it.shift_id having count(*) > 1) then
    return jsonb_build_object('code', 'invalid_input');
  end if;
  if exists (select 1 from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
               join shifts s on s.id = it.shift_id
              where r.id = any (chosen) and s.removed_at is not null) then
    return jsonb_build_object('code', 'conflict', 'reason', 'removed');
  end if;
  if newm then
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
                         else inquiry_item_assigned(it.id) >= coalesce(it.slot_count, it.places) end) then
    return jsonb_build_object('code', 'conflict', 'reason', 'full');
  end if;
  if c.state <> 'active' then return jsonb_build_object('code', 'conflict', 'reason', 'connection'); end if;
  if pj.archived_at is not null
     or exists (select 1 from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
                  join project_roles pr on pr.id = it.project_role_id
                 where r.id = any (chosen) and pr.archived_at is not null) then
    return jsonb_build_object('code', 'not_found');
  end if;
  if not can_hire(i.org_id) then return jsonb_build_object('code', 'cannot_hire'); end if;

  select min(it.starts_on), max(it.ends_on) into first_day, last_day
    from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id where r.id = any (chosen);
  select min(r.valid_until) into term from inquiry_responses r where r.id = any (chosen);
  select r.* into r0 from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
   where r.id = any (chosen) order by it.starts_on, r.responded_at limit 1;
  if r0.standing_agreement_id is not null then
    select * into sa from standing_agreements s
     where s.id = r0.standing_agreement_id and s.state = 'signed' and s.effective_from <= first_day;
  end if;
  if sa.id is null then
    select * into sa from standing_agreements s
     where s.connection_id = c.id and s.state = 'signed' and s.effective_from <= first_day
     order by s.effective_from desc limit 1;
  end if;
  set_id := coalesce(r0.proposed_terms_set_id, sa.terms_set_id);

  -- The job this person already has on this project: from this inquiry, or one sent or accepted since it was sent
  -- (one job per person and project).
  select b2.* into b from bookings b2
   where b2.project_id = pj.id and b2.hiring_org_id = i.org_id
     and (b2.connection_id = c.id or b2.worker_profile_id = c.worker_profile_id)
     and (b2.state in ('sent', 'accepted') or (b2.state = 'draft' and inquiry_job_of(b2, rc.id)))
   order by inquiry_job_of(b2, rc.id) desc, b2.created_at limit 1
   for update of b2;

  if b.id is not null then
    -- A shift he already holds on that job is not his twice.
    if exists (select 1 from shift_assignments a join inquiry_items it on it.shift_id = a.shift_id
                 join inquiry_responses r on r.inquiry_item_id = it.id
                where a.booking_id = b.id and r.id = any (chosen) and a.state not in ('removed', 'declined')) then
      return jsonb_build_object('code', 'invalid_input');
    end if;
    bk := b.id;
    -- In Inplannen a place is voorlopig: nothing is sent until Vastleggen (ARCHITECTUUR 3.197).
    if newm then
      result := 'placed';
      slot_state := 'provisional';
    else
      result := case b.state when 'accepted' then case when term >= current_date then 'accepted' else 'added' end
                             when 'sent' then 'added' else 'draft' end;
      slot_state := case when result = 'accepted' then 'accepted' else 'pending' end;
    end if;
    update bookings set starts_on = least(starts_on, first_day), ends_on = greatest(ends_on, last_day), updated_at = now()
     where id = bk and (starts_on > first_day or ends_on < last_day);
  else
    -- Voorlopig: a concept of the job, without a link, a dossier or a message; Vastleggen accepts it (3.197).
    result := case when newm then 'placed' when set_id is null then 'draft' when term >= current_date then 'accepted' else 'invited' end;
    slot_state := case result when 'accepted' then 'accepted' when 'placed' then 'provisional' else 'pending' end;
    if result = 'invited' and (coalesce(array_length(p_token_hashes, 1), 0) < 1 or length(p_token_hashes[1]) < 32) then
      raise exception 'A token is missing for the job';
    end if;
    deadline := case when result = 'invited' then default_response_deadline(first_day) end;
    insert into bookings (project_id, hiring_org_id, worker_profile_id, worker_org_id, connection_id, starts_on, ends_on,
                          work_country_code, terms_set_id, standing_agreement_id, terms_confirmed_at, origin,
                          inquiry_response_id, state, invited_at, responded_at, response_deadline)
    values (pj.id, i.org_id, c.worker_profile_id, c.worker_org_id, c.id, first_day, last_day,
            (select pr.work_country_code from project_roles pr where pr.id = (select it.project_role_id from inquiry_items it
                                                                              where it.id = r0.inquiry_item_id)),
            set_id, sa.id, case when result = 'accepted' then now() end, 'inquiry', r0.id,
            case result when 'accepted' then 'accepted'::booking_state when 'invited' then 'sent'::booking_state
                        else 'draft'::booking_state end,
            case when result not in ('draft', 'placed') then now() end, case when result = 'accepted' then now() end, deadline)
    returning id into bk;
    made := true;
    if result in ('accepted', 'placed') and r0.proposed_terms_set_id is not null then
      insert into terms_proposals (booking_id, terms_set_id, side, proposed_by, note, state, responded_by, responded_at)
      values (bk, r0.proposed_terms_set_id, 'worker', c.worker_profile_id, r0.terms_note, 'accepted', p_actor, now());
    elsif result = 'invited' and (sa.id is null or set_id is distinct from sa.terms_set_id) then
      insert into terms_proposals (booking_id, terms_set_id, side, proposed_by, note)
      values (bk, set_id, 'hiring_org', p_actor, r0.terms_note);
    end if;
    if result = 'invited' then
      insert into access_tokens (purpose, token_hash, subject_id, org_id, email, expires_at, created_by)
      values ('booking_invite', p_token_hashes[1], bk, i.org_id, email,
              least((first_day + 1)::timestamptz, now() + make_interval(days => setting_int('link_days_booking'))), p_actor);
    end if;
    if result not in ('draft', 'placed') then perform use_free_dossier(i.org_id); end if;
  end if;

  insert into booking_roles (booking_id, project_role_id)
  select distinct bk, it.project_role_id from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
   where r.id = any (chosen)
     and not exists (select 1 from booking_roles br where br.booking_id = bk and br.project_role_id = it.project_role_id);
  for r0 in select r.* from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
             where r.id = any (chosen) and it.shift_id is not null loop
    insert into shift_assignments (shift_id, project_role_id, kind, booking_id, state, created_by, starts_at, ends_at)
    select it.shift_id, it.project_role_id, 'booking', bk, slot_state, p_actor, r0.starts_at, r0.ends_at
      from inquiry_items it where it.id = r0.inquiry_item_id
    on conflict (shift_id, booking_id) where booking_id is not null
    do update set state = excluded.state, project_role_id = excluded.project_role_id, starts_at = excluded.starts_at,
                  ends_at = excluded.ends_at, confirmed_at = null, updated_at = now()
     where shift_assignments.state in ('removed', 'declined');
    if found then added := added + 1; end if;
  end loop;

  update inquiry_responses set outcome = 'assigned', decided_by = p_actor, decided_at = now() where id = any (chosen);
  -- Only mail.inquiry.assignedShifts tells him the rest is free; an invitation or a concept leaves the rest open.
  if result = 'accepted' and not newm then
    with rest as (
      update inquiry_responses r set outcome = 'not_this_time', decided_by = p_actor, decided_at = now()
        from inquiry_items it
       where it.id = r.inquiry_item_id and it.inquiry_id = i.id and it.project_id = pj.id
         and r.recipient_id = rc.id and r.outcome is null and r.answer <> 'no'
      returning r.id)
    select count(*) into left_over from rest;
  end if;
  -- Who else said yes stays under Kan: the planner tells them with Laten weten (U.9).

  if email is not null then
    if result = 'invited' then
      ids := notify_many(array[c.worker_profile_id], c.worker_org_id, 'job_invited', 'bookings', bk, null);
      update notifications set is_deadline = true where id = any (ids);
    elsif result = 'accepted' then
      ids := notify_many(array[c.worker_profile_id], c.worker_org_id, 'inquiry_assigned', 'bookings', bk, null);
    elsif result = 'added' and b.state = 'accepted' and added > 0 then
      ids := notify_many(array[c.worker_profile_id], c.worker_org_id, 'shift_added', 'bookings', bk, null);
    end if;
  end if;

  select * into b from bookings where id = bk;
  return jsonb_build_object(
    'code', 'ok', 'result', result, 'bookingId', bk, 'bookingState', b.state, 'created', made,
    'token', case when made and result = 'invited' then 1 end, 'deadline', b.response_deadline,
    'startsOn', b.starts_on, 'endsOn', b.ends_on,
    'shifts', (select coalesce(jsonb_agg(ask_line(r.id) || jsonb_build_object('shiftId', s.id, 'roleName', pr.name)
                                         order by s.starts_at), '[]')
                 from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
                 join shifts s on s.id = it.shift_id join project_roles pr on pr.id = it.project_role_id
                where r.id = any (chosen)),
    'days', (select coalesce(jsonb_agg(it.starts_on order by it.starts_on), '[]')
               from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
              where r.id = any (chosen) and it.shift_id is null),
    'assigned', cardinality(chosen), 'notThisTime', left_over, 'notificationIds', to_jsonb(ids || oids),
    'othersNotThisTime', others,
    'email', email, 'name', person_name(c.worker_profile_id), 'orgName', org_display_name(i.org_id),
    'inviterName', person_name(p_actor), 'projectName', pj.name, 'projectId', pj.id, 'inquiryId', i.id, 'ask', newm);
end $function$;

-- Vastleggen: the chosen places (or every place still voorlopig) become firm, and only those people hear it. A job
-- made on a place is accepted now: the zzp'er gets a mail to his job (the edge function sends it with the documents
-- to sign). Whoever was already firm gets nothing again. Without a list (Iedereen vastleggen) whoever said yes and
-- stands nowhere hears Dit keer niet, and a name of a supplier that was not chosen goes back to the supplier.
create or replace function confirm_planning(p_actor uuid, p_project uuid, p_assignments uuid[] default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  p projects;
  fresh uuid[];
  plain uuid[];
  b bookings;
  r record;
  ids uuid[] := '{}';
  jobs jsonb := '[]'::jsonb;
  confirmed int := 0;
  no_terms int := 0;
  told int := 0;
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into p from projects where id = p_project for update;
  if not found or not can_plan_as(p_actor, p_project) then return jsonb_build_object('code', 'not_allowed'); end if;
  if not planning_open(p_project) then return jsonb_build_object('code', 'closed'); end if;
  if p_assignments is not null and (cardinality(p_assignments) not between 1 and 500
     or exists (select 1 from unnest(p_assignments) x
                 where not exists (select 1 from shift_assignments sa join shifts s on s.id = sa.shift_id
                                    where sa.id = x and s.project_id = p.id and s.removed_at is null))) then
    return jsonb_build_object('code', 'invalid');
  end if;

  select coalesce(array_agg(sa.id), '{}') into fresh
    from shift_assignments sa join shifts s on s.id = sa.shift_id
   where s.project_id = p.id and s.removed_at is null and sa.confirmed_at is null
     and assignment_occupies(sa) and assignment_state(sa) not in ('invited', 'requested')
     and (p_assignments is null or sa.id = any (p_assignments));

  select coalesce(array_agg(sa.id), '{}') into plain from shift_assignments sa where sa.id = any (fresh) and sa.state <> 'provisional';

  -- A job without terms stays a concept: it waits on E6, its places stay voorlopig.
  select count(distinct sa.booking_id) into no_terms
    from shift_assignments sa join bookings bk on bk.id = sa.booking_id
   where sa.id = any (fresh) and sa.state = 'provisional' and bk.state = 'draft' and bk.terms_set_id is null;
  if exists (select 1 from shift_assignments sa join bookings bk on bk.id = sa.booking_id
              where sa.id = any (fresh) and sa.state = 'provisional' and bk.state = 'draft' and bk.terms_set_id is not null)
     and not can_hire(p.org_id) then
    return jsonb_build_object('code', 'cannot_hire');
  end if;

  -- The zzp'ers: his job is accepted with these shifts, or the shifts join the job he has.
  for b in select distinct bk.* from bookings bk join shift_assignments sa on sa.booking_id = bk.id
            where sa.id = any (fresh) and sa.state = 'provisional'
              and (bk.state = 'accepted' or (bk.state = 'draft' and bk.terms_set_id is not null)) loop
    if b.state = 'draft' then
      update bookings set state = 'accepted', terms_confirmed_at = now(), invited_at = now(), responded_at = now(),
                          updated_at = now()
       where id = b.id;
      perform use_free_dossier(b.hiring_org_id);
    end if;
    update shift_assignments set state = 'accepted', confirmed_at = now(), updated_at = now()
     where booking_id = b.id and id = any (fresh);
    if exists (select 1 from profiles pr where pr.id = b.worker_profile_id and pr.deleted_at is null) then
      ids := ids || notify_many(array[nullif(b.worker_profile_id, p_actor)], b.worker_org_id, 'inquiry_assigned', 'bookings', b.id, null);
      jobs := jobs || jsonb_build_object(
        'bookingId', b.id, 'created', b.state = 'draft',
        'email', (select lower(pr.email) from profiles pr where pr.id = b.worker_profile_id),
        'orgName', org_display_name(p.org_id), 'projectName', p.name,
        'shifts', (select coalesce(jsonb_agg(shift_mail_line(s) || jsonb_build_object('roleName', pr.name) order by s.starts_at), '[]')
                     from shift_assignments sa join shifts s on s.id = sa.shift_id join project_roles pr on pr.id = sa.project_role_id
                    where sa.booking_id = b.id and sa.id = any (fresh)));
    end if;
  end loop;
  -- A job he was invited to and did not answer yet: the shift joins the invitation.
  update shift_assignments sa set state = 'pending', updated_at = now()
    from bookings bk where bk.id = sa.booking_id and sa.id = any (fresh) and sa.state = 'provisional' and bk.state = 'sent';

  -- His own staff, a job he already accepted and a name of a supplier: firm, with a message to that person or to
  -- the supplier.
  update shift_assignments sa set confirmed_at = now() where sa.id = any (plain);
  -- His own staff hears Je bent ingepland with his shifts; a job he already accepted, that his shifts stand.
  for r in select distinct assignment_profile(sa) as who,
                  case when sa.kind = 'employee' then 'shift_planned' else 'planning_confirmed' end as kind,
                  case when sa.kind = 'booking' then (select bb.worker_org_id from bookings bb where bb.id = sa.booking_id) else p.org_id end as org
             from shift_assignments sa where sa.id = any (plain) and sa.kind <> 'crew' loop
    ids := ids || notify_many(array[nullif(r.who, p_actor)], r.org, r.kind, 'projects', p.id, null);
  end loop;
  for r in select distinct cr.supplier_org_id as org
             from shift_assignments sa join crew_request_slots sl on sl.id = sa.crew_request_slot_id
             join crew_requests cr on cr.id = sl.crew_request_id
            where sa.id = any (plain) and sa.kind = 'crew' loop
    ids := ids || notify_many(org_managers(r.org), r.org, 'planning_confirmed', 'projects', p.id, null);
  end loop;
  select count(*) into confirmed from shift_assignments where id = any (fresh) and confirmed_at is not null;

  if p_assignments is null then
    update projects set planning_confirmed_at = now(), planning_confirmed_by = p_actor where id = p.id;
    -- Whoever said yes and stands nowhere: Dit keer niet, one message per person and inquiry.
    for r in with lines as (
               update inquiry_responses x set outcome = 'not_this_time', decided_by = p_actor, decided_at = now()
                 from inquiry_items it join inquiries i on i.id = it.inquiry_id
                 join shifts s on s.id = it.shift_id
                where it.id = x.inquiry_item_id and i.project_id = p.id and i.state = 'sent' and s.removed_at is null
                  and x.outcome is null and x.answer in ('yes', 'partly')
                  and (x.valid_until is null or x.valid_until >= current_date)
               returning x.recipient_id, i.id as inquiry_id, i.org_id)
             select distinct c.worker_profile_id as who, c.worker_org_id as org, l.inquiry_id
               from lines l join inquiry_recipients rc on rc.id = l.recipient_id
               join connections c on c.id = rc.connection_id
               join profiles pr on pr.id = c.worker_profile_id and pr.deleted_at is null loop
      ids := ids || notify_many(array[r.who], r.org, 'inquiry_not_this_time', 'inquiries', r.inquiry_id, null);
      told := told + 1;
    end loop;
    -- A name of a supplier on no place: the slot goes back to the supplier.
    for r in select sa.id from shift_assignments sa join shifts s on s.id = sa.shift_id
              where s.project_id = p.id and s.removed_at is null and sa.kind = 'crew' and sa.state = 'crew'
                and sa.chosen_at is null loop
      ids := ids || coalesce((select array_agg(x::uuid) from jsonb_array_elements_text(
               withdraw_crew_slot(p_actor, r.id) -> 'notificationIds') x), '{}');
      told := told + 1;
    end loop;
  end if;

  return jsonb_build_object('code', 'ok', 'confirmed', confirmed, 'noTerms', no_terms, 'notNeeded', told,
                            'jobs', jobs, 'notificationIds', to_jsonb(ids));
end $$;

revoke execute on function confirm_planning(uuid, uuid, uuid[]) from public, anon, authenticated;
grant execute on function confirm_planning(uuid, uuid, uuid[]) to service_role;

-- Off a place. Without a message (p_tell false) only while it is voorlopig: back to Wie kan, his yes counts again.
-- Afmelden (p_tell true) always tells: a voorlopig zzp'er hears Dit keer niet for that shift, whoever was firm hears
-- that the shift is off, a name of a supplier goes back to the supplier.
drop function clear_assignment(uuid, uuid);
create function clear_assignment(p_actor uuid, p_assignment uuid, p_tell boolean default true)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  a shift_assignments;
  s shifts;
  bk bookings;
  r record;
  ids uuid[] := '{}';
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into a from shift_assignments where id = p_assignment for update;
  if not found then return jsonb_build_object('code', 'not_allowed'); end if;
  select * into s from shifts where id = a.shift_id;
  if not can_plan_as(p_actor, s.project_id) then return jsonb_build_object('code', 'not_allowed'); end if;
  if not planning_open(s.project_id) then return jsonb_build_object('code', 'closed'); end if;

  if a.kind = 'crew' then
    if p_tell then return withdraw_crew_slot(p_actor, a.id); end if;
    if a.confirmed_at is not null or a.chosen_at is null then return jsonb_build_object('code', 'firm'); end if;
    update shift_assignments set chosen_at = null, updated_at = now() where id = a.id;
    return jsonb_build_object('code', 'ok', 'notificationIds', '[]'::jsonb);
  end if;

  if a.state = 'provisional' then
    select * into bk from bookings where id = a.booking_id for update;
    delete from shift_assignments where id = a.id;
    for r in update inquiry_responses x
                set outcome = case when p_tell then 'not_this_time' end,
                    decided_by = case when p_tell then p_actor end, decided_at = case when p_tell then now() end
               from inquiry_items it, inquiry_recipients rc
              where it.id = x.inquiry_item_id and rc.id = x.recipient_id and rc.connection_id = bk.connection_id
                and it.shift_id = a.shift_id and x.outcome = 'assigned'
             returning it.inquiry_id loop
      -- Afmelden over more shifts of one inquiry: one Dit keer niet (now() is the same in one transaction).
      if p_tell and exists (select 1 from profiles pr where pr.id = bk.worker_profile_id and pr.deleted_at is null)
         and not exists (select 1 from notifications n where n.profile_id = bk.worker_profile_id
                           and n.kind = 'inquiry_not_this_time' and n.subject_id = r.inquiry_id and n.created_at = now()) then
        ids := ids || notify_many(array[bk.worker_profile_id], bk.worker_org_id, 'inquiry_not_this_time', 'inquiries', r.inquiry_id, null);
      end if;
    end loop;
    if bk.state = 'draft' and not exists (select 1 from shift_assignments o where o.booking_id = bk.id) then
      delete from bookings where id = bk.id;
    end if;
    return jsonb_build_object('code', 'ok', 'notificationIds', to_jsonb(ids));
  end if;

  if not p_tell then
    if a.kind = 'employee' and a.confirmed_at is null then
      delete from shift_assignments where id = a.id;
      return jsonb_build_object('code', 'ok', 'notificationIds', '[]'::jsonb);
    end if;
    return jsonb_build_object('code', 'firm');
  end if;

  -- Someone taken along: his last shift too; cancelling his job stays with A (P.23).
  if a.kind = 'booking' and (chain_parent_of(a.booking_id)).id is null and slot_holds(assignment_state(a))
     and not exists (select 1 from shift_assignments o where o.booking_id = a.booking_id and o.id <> a.id
                       and slot_holds(assignment_state(o))) then
    return jsonb_build_object('code', 'last_shift', 'bookingIds', jsonb_build_array(a.booking_id));
  end if;
  if slot_holds(assignment_state(a)) then
    ids := notify_many(array[nullif(assignment_profile(a), p_actor)],
                       case when a.kind = 'booking' then (select b.worker_org_id from bookings b where b.id = a.booking_id) else s.org_id end,
                       'shift_removed', 'shifts', s.id, null);
    if a.kind = 'booking' and (chain_parent_of(a.booking_id)).id is not null then
      ids := ids || notify_many(array[(chain_parent_of(a.booking_id)).worker_profile_id],
                                (select b.hiring_org_id from bookings b where b.id = a.booking_id),
                                'shift_chain_removed', 'bookings', a.booking_id, s.id);
    end if;
  end if;
  -- His job keeps the shift as Vervallen; an employee simply goes off it.
  if a.kind = 'booking' then
    update shift_assignments set state = 'removed', updated_at = now() where id = a.id;
  else
    delete from shift_assignments where id = a.id;
  end if;
  return jsonb_build_object('code', 'ok', 'notificationIds', to_jsonb(ids));
end $$;

revoke execute on function clear_assignment(uuid, uuid, boolean) from public, anon, authenticated;
grant execute on function clear_assignment(uuid, uuid, boolean) to service_role;

-- Afmelden or Van de plek halen for several places of one person at once (3.197): all or nothing. When the places
-- are all that is left of an accepted job, that is cancelling the job (last_shift), before anything changes.
create function clear_assignments(p_actor uuid, p_assignments uuid[], p_tell boolean default true)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  last uuid[];
  res jsonb;
  fail jsonb;
  ids jsonb := '[]'::jsonb;
  x uuid;
begin
  if p_assignments is null or cardinality(p_assignments) not between 1 and 200 then
    return jsonb_build_object('code', 'invalid');
  end if;
  if p_tell then
    select array_agg(distinct a.booking_id) into last
      from shift_assignments a
     where a.id = any (p_assignments) and a.kind = 'booking' and a.state <> 'provisional'
       and (chain_parent_of(a.booking_id)).id is null and slot_holds(assignment_state(a))
       and not exists (select 1 from shift_assignments o where o.booking_id = a.booking_id
                         and not (o.id = any (p_assignments)) and slot_holds(assignment_state(o)));
    if last is not null then return jsonb_build_object('code', 'last_shift', 'bookingIds', to_jsonb(last)); end if;
  end if;
  begin
    foreach x in array p_assignments loop
      res := clear_assignment(p_actor, x, p_tell);
      if res ->> 'code' <> 'ok' then
        fail := res;
        raise exception 'clear_assignments_stop';
      end if;
      ids := ids || coalesce(res -> 'notificationIds', '[]'::jsonb);
    end loop;
  exception when raise_exception then
    if sqlerrm = 'clear_assignments_stop' then return fail; end if;
    raise;
  end;
  return jsonb_build_object('code', 'ok', 'cleared', cardinality(p_assignments), 'notificationIds', ids);
end $$;

revoke execute on function clear_assignments(uuid, uuid[], boolean) from public, anon, authenticated;
grant execute on function clear_assignments(uuid, uuid[], boolean) to service_role;
