-- 0085 Een zzp'er als crewlid, en Beschikbaarheid (BOUWPLAN P.13b, ARCHITECTUUR 3.109).
--
-- 1. Assign and send in one call (J12 4, E6): create_sub_booking under a request takes the slots and the crewlid,
--    points the slots at the job and sends it in one transaction. A draft never holds slots.
-- 2. The shifts of a crew job (D2, F4, mail.job.inviteShifts): job_shifts and booking_shift_lines read the slots of
--    the job; the id of a shift is the assignment of the company, which sign_off takes.
-- 3. A zzp'er keeps his old times until he says yes to the new ones: the Akkoord of the supplier no longer clears
--    them on his slot; his yes does.
-- 4. The answers of the zzp'er per shift (answer-shifts): answer_booking_shifts and answer_shift_change hand a crew
--    job to answer_crew_job_shifts. Declining every shift while the job is sent declines the job; while it is
--    accepted that is last_shift. No notification while the job is only sent, as answer_booking_shifts. A no on new
--    times is shift_times_declined; a no on shifts that were added is crew_job_shifts_declined, its own kind.
-- 5. The mails of a crew job: to the zzp'er through planning_mail_rows, with the supplier as orgName and the job;
--    to the supplier through crew_request_mail_rows (job_declined, mail.crew.jobDeclined, and shift_times_declined).
--    Never both for one notification.
-- 6. job_accepted, job_declined and job_withdrew of a crew job are in the group Crew leveren for the supplier and
--    lead to the request (J12). respond_to_booking says which request and which company, and gives the
--    notifications it made, the names to the company too.
-- 7. Niet te leveren and replacing on a slot of a zzp'er: the shift goes off his job first, with a notification;
--    his last shift is last_shift with the jobs, which the supplier cancels first.
-- 8. What E6 reads under a request (crew_request_hire_context).
-- 9. Beschikbaarheid (J15): crew_availability in one query, for forty people over a month. Someone in service with
--    an own calendar that counts is Kan when it is free; a zzp'er follows F5.
-- 10. A zzp'er invited into the crew (invite-connection with crewRoles, J13 4): he stays in the crew when he turns
--     out to be in the network already when he accepts.
-- 11. Why a slot opened again (last_reason), only while it is open; Ik kan toch niet on a crew job gives the request
--     (cancel_booking, mail.crew.jobWithdrew); no shift_removed to a zzp'er who signed off from that shift.

-- ------------------------------------------------------------------ helpers
-- The role of the supplier for a role of the company: the linked role, or his role with the same name. Reads only;
-- crew_supplier_role (0071) makes the role on the project.
create or replace function crew_supplier_work_role(p_supplier uuid, p_company_role uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select coalesce(
    (select w.id from crew_role_links l join work_roles w on w.id = l.supplier_work_role_id and w.archived_at is null
       join project_roles pr on pr.work_role_id = l.client_work_role_id
      where l.supplier_org_id = p_supplier and pr.id = p_company_role),
    (select w.id from work_roles w join project_roles pr on pr.id = p_company_role
      where w.org_id = p_supplier and w.is_listed and w.archived_at is null and lower(w.name) = lower(pr.name)
      order by w.created_at limit 1))
$$;

-- The crew job a notification is about: the job itself, or a shift that went off it (shift_removed with the job
-- as detail, from 0085 on).
create or replace function crew_job_of_notification(n notifications)
returns uuid language sql stable security definer set search_path = public as $$
  select b.id from bookings b
   where b.crew_request_id is not null
     and b.id = case when n.subject_table = 'bookings' then n.subject_id
                     when n.subject_table = 'shifts' and n.kind = 'shift_removed' then n.detail_id end
$$;

-- Why a slot opened again at the supplier (J12 2): the zzp'er declined his job or a shift of it (declined), said no
-- to new times (times), or withdrew from his accepted job (withdrew, Ik kan toch niet). last_booking_id and
-- last_reason only hold while the slot is open: when the supplier cancels the job himself, or puts someone on the
-- slot, they are gone, so J12 never says that someone declined who did not.
alter table crew_request_slots add column last_reason text check (last_reason in ('declined', 'times', 'withdrew'));
update crew_request_slots s set last_reason = 'declined' where s.last_booking_id is not null and s.state = 'open';
update crew_request_slots s set last_booking_id = null where s.last_booking_id is not null and s.state <> 'open';

create or replace function crew_slot_forget_last()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.state <> 'open' then
    new.last_booking_id := null;
    new.last_reason := null;
  end if;
  return new;
end $$;
create trigger crew_slot_forget_last before update of state on crew_request_slots
  for each row when (new.state <> 'open') execute function crew_slot_forget_last();

-- As 0071: his job follows the slots. A slot opens with his job and why: declined, or withdrew when he cancelled his
-- accepted job (Ik kan toch niet). When the supplier cancels the job, the slot opens without either.
create or replace function crew_job_follow()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  s crew_request_slots;
  named boolean := false;
  by_him boolean := new.state = 'declined' or new.cancelled_by_side = 'worker';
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
               last_booking_id = case when by_him then new.id end,
               last_reason = case when not by_him then null when new.state = 'declined' then 'declined' else 'withdrew' end,
               updated_at = now() where id = s.id;
        perform crew_sync(s.id);
      else
        update crew_request_slots set booking_id = null, updated_at = now() where id = s.id;
      end if;
    end loop;
  end if;
  perform crew_request_settle(new.crew_request_id);
  return new;
end $$;

-- Whoever stands on the slot signed off from it (F4): the company's assignment says so.
create or replace function crew_slot_signed_off(p_slot uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from shift_assignments a where a.crew_request_slot_id = p_slot and a.state = 'signed_off')
$$;

-- ------------------------------------------------------------------ 1. a draft never holds slots
-- Slots that pointed at a draft go back to open (there should be none: no caller did this).
do $$
declare
  s crew_request_slots;
begin
  for s in select sl.* from crew_request_slots sl join bookings b on b.id = sl.booking_id
            where b.state = 'draft' and sl.state = 'worker' loop
    update crew_request_slots set state = 'open', booking_id = null, worker_state = null, crew_member_id = null,
           updated_at = now() where id = s.id;
    perform crew_sync(s.id);
  end loop;
end $$;

do $$
declare
  src text;
begin
  -- assign_crew_member: a draft only from create_sub_booking, in the same transaction as sending it. The shift that
  -- goes off the job of a zzp'er names the job (5). Whoever already stands on the slot keeps his old times.
  src := pg_get_functiondef('assign_crew_member(uuid, uuid[], uuid, uuid)'::regprocedure);
  if position('or b.state not in (''draft'', ''sent'', ''accepted'')' in src) = 0
     or src !~ 'x\.worker_org_id from bookings x where x\.id = s\.booking_id\),\s*''shift_removed'', ''shifts'', s\.shift_id, null\)'
     or position('where crew_request_slot_id = s.id and starts_at is not null;' in src) = 0 then
    raise exception '0085: assign_crew_member does not contain the text to patch';
  end if;
  src := replace(src, 'or b.state not in (''draft'', ''sent'', ''accepted'')',
    'or b.state not in (''draft'', ''sent'', ''accepted'')
       or (b.state = ''draft'' and current_setting(''kordis.crew_send'', true) is distinct from b.id::text)');
  src := regexp_replace(src,
    '(x\.worker_org_id from bookings x where x\.id = s\.booking_id\),\s*''shift_removed'', ''shifts'', s\.shift_id, )null\)',
    '\1s.booking_id)');
  src := replace(src, 'where crew_request_slot_id = s.id and starts_at is not null;',
    'where crew_request_slot_id = s.id and starts_at is not null and s.crew_member_id is distinct from cm.id;');
  -- A zzp'er who signed off from that shift went himself: no shift_removed when he is replaced (14).
  if position('elsif s.state = ''worker'' and s.booking_id is distinct from p_booking then' in src) = 0 then
    raise exception '0085: assign_crew_member does not contain the text to patch';
  end if;
  src := replace(src, 'elsif s.state = ''worker'' and s.booking_id is distinct from p_booking then',
    'elsif s.state = ''worker'' and s.booking_id is distinct from p_booking and not crew_slot_signed_off(s.id) then');
  execute src;

  -- unassign_crew_slot: the same for the shift that goes off his job, and none when he signed off from it.
  src := pg_get_functiondef('unassign_crew_slot(uuid, uuid[])'::regprocedure);
  if src !~ 'x\.worker_org_id from bookings x where x\.id = s\.booking_id\),\s*''shift_removed'', ''shifts'', s\.shift_id, null\)'
     or position('elsif s.booking_id is not null then' in src) = 0 then
    raise exception '0085: unassign_crew_slot does not contain the text to patch';
  end if;
  src := regexp_replace(src,
    '(x\.worker_org_id from bookings x where x\.id = s\.booking_id\),\s*''shift_removed'', ''shifts'', s\.shift_id, )null\)',
    '\1s.booking_id)');
  execute replace(src, 'elsif s.booking_id is not null then', 'elsif s.booking_id is not null and not crew_slot_signed_off(s.id) then');

  -- 3. Akkoord on a changed shift: someone in service gets the new times, a zzp'er keeps his old ones until his yes.
  src := pg_get_functiondef('respond_to_crew_shift_change(uuid, uuid, uuid)'::regprocedure);
  if position('update shift_assignments set state = ''crew'', starts_at = null, ends_at = null, updated_at = now() where id = a.id;' in src) = 0 then
    raise exception '0085: respond_to_crew_shift_change does not contain the text to patch';
  end if;
  execute replace(src,
    'update shift_assignments set state = ''crew'', starts_at = null, ends_at = null, updated_at = now() where id = a.id;',
    'update shift_assignments
       set state = ''crew'',
           starts_at = case when s.state = ''worker'' then starts_at end,
           ends_at = case when s.state = ''worker'' then ends_at end,
           updated_at = now()
     where id = a.id;');

  -- J12: why a slot opened again (lastReason), and the days of the job of a zzp'er on it, so Uitnodigen can add
  -- shifts to that job (ARCHITECTUUR 3.109).
  src := pg_get_functiondef('crew_request_detail(uuid)'::regprocedure);
  if position('''lastBookingId'', s.last_booking_id,' in src) = 0
     or position('''bookingState'', (select b.state from bookings b where b.id = s.booking_id),' in src) = 0 then
    raise exception '0085: crew_request_detail does not contain the text to patch';
  end if;
  src := replace(src, '''lastBookingId'', s.last_booking_id,', '''lastBookingId'', s.last_booking_id, ''lastReason'', s.last_reason,');
  execute replace(src, '''bookingState'', (select b.state from bookings b where b.id = s.booking_id),',
    '''bookingState'', (select b.state from bookings b where b.id = s.booking_id),
            ''bookingStartsOn'', (select b.starts_on from bookings b where b.id = s.booking_id),
            ''bookingEndsOn'', (select b.ends_on from bookings b where b.id = s.booking_id),');
end $$;

-- Sending the job of a zzp'er under a request (J12 4, E6): the slots and the crewlid go along, and the slots point at
-- the job in the same transaction as sending it. When sending fails, nothing of it stays. A job in a chain
-- (p_parent) is sent as 0071 has it.
alter function create_sub_booking(uuid, uuid, text) rename to create_sub_booking_one;
create function create_sub_booking(p_actor uuid, p_booking uuid, p_token_hash text,
  p_slots uuid[] default null, p_crew_member uuid default null,
  out code text, out field text, out email text, out recipient_name text, out recipient_profile uuid,
  out org_name text, out inviter_name text, out project_name text, out starts_on date, out ends_on date,
  out response_deadline timestamptz, out notification_ids uuid[], out booking_ids uuid[])
language plpgsql security definer set search_path = public as $$
declare
  b bookings;
  r record;
  v jsonb;
begin
  notification_ids := '{}';
  select * into b from bookings where id = p_booking;
  if b.id is null then code := 'not_found'; return; end if;
  if b.crew_request_id is null then
    if p_slots is not null or p_crew_member is not null then code := 'invalid_input'; field := 'shifts'; return; end if;
    select * into r from create_sub_booking_one(p_actor, p_booking, p_token_hash);
  else
    if cardinality(coalesce(p_slots, '{}')) = 0 or p_crew_member is null then
      code := 'invalid_input'; field := 'shifts'; return;
    end if;
    begin
      perform set_config('kordis.crew_send', b.id::text, true);
      v := assign_crew_member(p_actor, p_slots, p_crew_member, p_booking);
      perform set_config('kordis.crew_send', '', true);
      if v ->> 'code' <> 'ok' then
        code := v ->> 'code';
        booking_ids := array(select x::uuid from jsonb_array_elements_text(coalesce(v -> 'bookingIds', '[]')) x);
        raise exception 'kordis_sub_booking_undo';
      end if;
      select * into r from create_sub_booking_one(p_actor, p_booking, p_token_hash);
      if r.code <> 'ok' then
        code := r.code; field := r.field;
        raise exception 'kordis_sub_booking_undo';
      end if;
      notification_ids := array(select x::uuid from jsonb_array_elements_text(coalesce(v -> 'notificationIds', '[]')) x);
    exception when raise_exception then
      if sqlerrm <> 'kordis_sub_booking_undo' then raise; end if;
      return;
    end;
  end if;
  code := r.code; field := r.field; email := r.email; recipient_name := r.recipient_name;
  recipient_profile := r.recipient_profile; org_name := r.org_name; inviter_name := r.inviter_name;
  project_name := r.project_name; starts_on := r.starts_on; ends_on := r.ends_on;
  response_deadline := r.response_deadline;
end $$;

-- ------------------------------------------------------------------ 2. the shifts of a crew job
-- The name of the role on a slot of a crew job: the role of the supplier on the job.
create or replace function crew_slot_role_name(p_slot uuid, p_booking uuid)
returns text language sql stable security definer set search_path = public as $$
  select coalesce(
    (select pr.name from booking_roles br join project_roles pr on pr.id = br.project_role_id
      where br.booking_id = p_booking
        and pr.work_role_id = crew_supplier_work_role(r.supplier_org_id, s.project_role_id) limit 1),
    (select pr.name from booking_roles br join project_roles pr on pr.id = br.project_role_id
      where br.booking_id = p_booking order by pr.name limit 1),
    (select pr.name from project_roles pr where pr.id = s.project_role_id))
    from crew_request_slots s join crew_requests r on r.id = s.crew_request_id where s.id = p_slot
$$;

-- As 0079, and for a crew job the slots of the job: the id is the assignment of the company (afmelden takes it), or
-- the slot when the company withdrew it. The state in the words of D2: invited, accepted, awaiting_times with the new
-- times next to the old ones, signed_off, removed. A slot the company withdrew is removed: it stays on his job until
-- the supplier takes it off (J12 4), but he cannot answer it or sign off from it.
create or replace function job_shifts(b bookings, p_worker uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select case when b.crew_request_id is null then (
    select coalesce(jsonb_agg(jsonb_build_object(
             'id', a.id, 'shiftId', s.id, 'name', s.name, 'day', s.day,
             'startsAt', assignment_starts(a), 'endsAt', assignment_ends(a),
             'newStartsAt', case when assignment_state(a) = 'awaiting_times' then assignment_offer_starts(a) end,
             'newEndsAt', case when assignment_state(a) = 'awaiting_times' then assignment_offer_ends(a) end,
             'state', case when a.state = 'pending' then 'invited' else assignment_state(a) end,
             'confirmed', a.confirmed_at is not null, 'confirmedAt', a.confirmed_at,
             'roleName', r.name, 'removedAt', coalesce(s.removed_at, case when a.state = 'removed' then a.updated_at end),
             'started', s.starts_at <= now(),
             'clash', case when p_worker is not null and slot_holds(assignment_state(a)) then worker_shift_clash(a) end)
           order by s.starts_at), '[]')
      from shift_assignments a
      join shifts s on s.id = a.shift_id
      join project_roles r on r.id = a.project_role_id
     where a.booking_id = b.id and a.state not in ('declined'))
  else (
    select coalesce(jsonb_agg(jsonb_build_object(
             'id', coalesce(a.id, sl.id), 'shiftId', s.id, 'name', s.name, 'day', s.day,
             'startsAt', coalesce(a.starts_at, s.starts_at), 'endsAt', coalesce(a.ends_at, s.ends_at),
             'newStartsAt', case when x.st = 'awaiting_times' then s.starts_at end,
             'newEndsAt', case when x.st = 'awaiting_times' then s.ends_at end,
             'state', x.st,
             'confirmed', a.confirmed_at is not null, 'confirmedAt', a.confirmed_at,
             'roleName', crew_slot_role_name(sl.id, b.id),
             'removedAt', coalesce(s.removed_at, case when sl.state = 'withdrawn' then sl.updated_at end),
             'started', s.starts_at <= now(),
             'clash', case when p_worker is not null and a.id is not null and slot_holds(x.st) then worker_shift_clash(a) end)
           order by s.starts_at), '[]')
      from crew_request_slots sl
      join shifts s on s.id = sl.shift_id
      left join shift_assignments a on a.crew_request_slot_id = sl.id
      cross join lateral (select case
        when s.removed_at is not null or sl.state = 'withdrawn' then 'removed'
        when a.state = 'signed_off' then 'signed_off'
        when sl.worker_state = 'pending' then 'invited'
        else sl.worker_state end as st) x
     where sl.booking_id = b.id and sl.state in ('worker', 'withdrawn'))
  end
$$;

-- As 0076, and the shifts of a crew job.
create or replace function booking_shift_lines(p_booking uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(shift_mail_line(s) order by s.starts_at), '[]')
    from shifts s
   where s.removed_at is null
     and (s.id in (select sa.shift_id from shift_assignments sa where sa.booking_id = p_booking and sa.state in ('pending', 'accepted'))
          or s.id in (select sl.shift_id from crew_request_slots sl where sl.booking_id = p_booking and sl.state = 'worker'))
$$;

-- ------------------------------------------------------------------ 4. the answers of the zzp'er
-- As 0071, with four changes:
-- - a yes on new times takes them: his old times go off the slot (3);
-- - declining every shift that is left: while the job is sent that is declining the job (respond_to_booking);
--   while it is accepted it is last_shift, and he withdraws as in the core (Ik kan toch niet);
-- - a shift that began is started;
-- - no notification while the job is only sent, as answer_booking_shifts. Accepted: a no on new times is
--   shift_times_declined per shift, a no on shifts added later is crew_job_shifts_declined.
create or replace function answer_crew_job_shifts(p_actor uuid, p_booking uuid, p_accept uuid[], p_decline uuid[])
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  b bookings;
  r crew_requests;
  s crew_request_slots;
  d record;
  named boolean := false;
  added_declined boolean := false;
  ids uuid[] := '{}';
  v_accept uuid[] := coalesce(p_accept, '{}');
  v_decline uuid[] := coalesce(p_decline, '{}');
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into b from bookings where id = p_booking for update;
  if not found or b.crew_request_id is null or b.worker_profile_id is distinct from p_actor then
    return jsonb_build_object('code', 'not_allowed');
  end if;
  if b.state not in ('sent', 'accepted') then return jsonb_build_object('code', 'wrong_state'); end if;
  select * into r from crew_requests where id = b.crew_request_id;
  if exists (select 1 from unnest(v_accept || v_decline) x
              where not exists (select 1 from crew_request_slots cs where cs.booking_id = b.id and cs.shift_id = x
                                  and cs.state = 'worker' and cs.worker_state in ('pending', 'awaiting_times')))
     or exists (select 1 from unnest(v_accept) x where x = any(v_decline))
     or cardinality(v_accept || v_decline) = 0 then
    return jsonb_build_object('code', 'invalid');
  end if;
  if exists (select 1 from shifts sh where sh.id = any(v_accept || v_decline) and sh.starts_at <= now()) then
    return jsonb_build_object('code', 'started');
  end if;
  -- Nothing left on his job: a slot the company withdrew does not count.
  if cardinality(v_decline) > 0
     and not exists (select 1 from crew_request_slots cs where cs.booking_id = b.id and cs.state = 'worker'
                       and cs.shift_id <> all(v_decline)) then
    if b.state = 'sent' then
      select * into d from respond_to_booking(p_actor, null, b.id, 'decline', null);
      if d.code <> 'ok' then return jsonb_build_object('code', d.code); end if;
      return jsonb_build_object('code', 'ok', 'declined', true, 'notificationIds', to_jsonb(d.notification_ids));
    end if;
    return jsonb_build_object('code', 'last_shift');
  end if;
  for s in select * from crew_request_slots where booking_id = b.id and state = 'worker'
             and (shift_id = any(v_accept) or shift_id = any(v_decline)) for update loop
    if s.shift_id = any(v_accept) then
      update crew_request_slots set worker_state = 'accepted', updated_at = now() where id = s.id;
      if s.worker_state = 'awaiting_times' then
        update shift_assignments set starts_at = null, ends_at = null, updated_at = now() where crew_request_slot_id = s.id;
      end if;
    else
      update crew_request_slots set state = 'open', booking_id = null, worker_state = null, crew_member_id = null,
             last_booking_id = b.id,
             last_reason = case when s.worker_state = 'awaiting_times' then 'times' else 'declined' end,
             updated_at = now() where id = s.id;
      if b.state = 'accepted' then
        if s.worker_state = 'awaiting_times' then
          ids := ids || notify_many(org_managers(r.supplier_org_id), r.supplier_org_id, 'shift_times_declined',
                                    'bookings', b.id, s.shift_id);
        else
          added_declined := true;
        end if;
      end if;
    end if;
    perform crew_sync(s.id);
    if crew_slot_profile(s.id) is not null and s.worker_state = 'pending' then named := true; end if;
  end loop;
  if added_declined then
    ids := ids || notify_many(org_managers(r.supplier_org_id), r.supplier_org_id, 'crew_job_shifts_declined',
                              'bookings', b.id, null);
  end if;
  if named then ids := ids || crew_names_given(r.id); end if;
  perform crew_request_settle(r.id);
  return jsonb_build_object('code', 'ok', 'notificationIds', to_jsonb(ids));
end $$;

-- answer-shifts keeps one call for every job: a crew job goes to answer_crew_job_shifts.
alter function answer_booking_shifts(uuid, uuid, uuid[], uuid[]) rename to answer_booking_shifts_without_crew;
create function answer_booking_shifts(p_actor uuid, p_booking uuid, p_accept uuid[], p_decline uuid[])
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from bookings b where b.id = p_booking and b.crew_request_id is not null) then
    return answer_crew_job_shifts(p_actor, p_booking, p_accept, p_decline);
  end if;
  return answer_booking_shifts_without_crew(p_actor, p_booking, p_accept, p_decline);
end $$;

-- Akkoord or Kan ik niet on one changed shift of a crew job (D2), with the assignment of the company as job_shifts
-- gives it.
alter function answer_shift_change(uuid, uuid, boolean) rename to answer_shift_change_without_crew;
create function answer_shift_change(p_actor uuid, p_assignment uuid, p_accept boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  s crew_request_slots;
begin
  select sl.* into s from shift_assignments a join crew_request_slots sl on sl.id = a.crew_request_slot_id
   where a.id = p_assignment and a.kind = 'crew';
  if s.id is null then return answer_shift_change_without_crew(p_actor, p_assignment, p_accept); end if;
  if p_accept is null or s.booking_id is null
     or (select b.worker_profile_id from bookings b where b.id = s.booking_id) is distinct from p_actor then
    return jsonb_build_object('code', 'not_allowed');
  end if;
  if s.state <> 'worker' or s.worker_state <> 'awaiting_times' then return jsonb_build_object('code', 'wrong_state'); end if;
  return answer_crew_job_shifts(p_actor, s.booking_id,
                                case when p_accept then array[s.shift_id] end, case when p_accept then null else array[s.shift_id] end);
end $$;

-- ------------------------------------------------------------------ 5. the mails of a crew job
-- To the zzp'er: Shifts erbij (shift_added), nieuwe tijden (shift_change_proposed, with Was and Wordt) and een shift
-- van je klus is vervallen (shift_removed), with the supplier as orgName and his job. The rows of planning_mail_rows
-- before 0085 for a crew job are dropped, also those to the supplier (crew_request_mail_rows has them).
alter function planning_mail_rows(uuid[]) rename to planning_mail_rows_without_crew_jobs;
create function planning_mail_rows(p_ids uuid[])
returns table (
  notification_id uuid, kind text, to_email text, audience text,
  project_id uuid, project_name text, org_name text, booking_id uuid,
  shift_name text, shift_day date, start_time text, end_time text, next_day boolean,
  was_start text, was_end text, was_next_day boolean,
  person_name text, shifts jsonb
)
language sql stable security definer set search_path = public as $$
  select r.* from planning_mail_rows_without_crew_jobs(p_ids) r
   where not exists (select 1 from notifications n where n.id = r.notification_id and crew_job_of_notification(n) is not null)
  union all
  select n.id, n.kind, pr.email, 'worker', p.id, p.name, org_display_name(b.hiring_org_id), b.id,
         one.name, one.day,
         to_char(one.starts_at at time zone 'Europe/Amsterdam', 'HH24:MI'),
         to_char(one.ends_at at time zone 'Europe/Amsterdam', 'HH24:MI'),
         (one.ends_at at time zone 'Europe/Amsterdam')::date > one.day,
         to_char(was.starts_at at time zone 'Europe/Amsterdam', 'HH24:MI'),
         to_char(was.ends_at at time zone 'Europe/Amsterdam', 'HH24:MI'),
         case when was.ends_at is not null then (was.ends_at at time zone 'Europe/Amsterdam')::date > one.day end,
         null::text,
         case when n.kind = 'shift_added' then (
           select coalesce(jsonb_agg(shift_mail_line(s) order by s.starts_at), '[]')
             from crew_request_slots sl join shifts s on s.id = sl.shift_id
            where sl.booking_id = b.id and sl.state = 'worker' and sl.worker_state = 'pending' and s.removed_at is null)
         else '[]'::jsonb end
    from notifications n
    join bookings b on b.id = crew_job_of_notification(n)
    join profiles pr on pr.id = n.profile_id and pr.deleted_at is null
    join projects p on p.id = b.project_id
    left join shifts one on n.kind <> 'shift_added'
                        and one.id = case when n.subject_table = 'shifts' then n.subject_id else n.detail_id end
    left join lateral (select a.starts_at, a.ends_at from shift_assignments a join crew_request_slots sl on sl.id = a.crew_request_slot_id
                        where n.kind = 'shift_change_proposed' and sl.booking_id = b.id and sl.shift_id = one.id
                          and a.starts_at is not null limit 1) was on true
   where n.id = any(p_ids) and n.profile_id = b.worker_profile_id
     and n.kind in ('shift_added', 'shift_change_proposed', 'shift_removed')
   order by 3
$$;

-- To the supplier, in the group Crew leveren with the button to the request: the zzp'er declined his job
-- (mail.crew.jobDeclined) or the new times of a shift (mail.shift.timesDeclined), with his name and the company.
alter function crew_request_mail_rows(uuid[]) rename to crew_request_mail_rows_without_jobs;
create function crew_request_mail_rows(p_ids uuid[])
returns table (
  notification_id uuid, kind text, to_email text, audience text, "group" text, org_name text,
  actor_name text, person_name text, project_id uuid, project_name text, crew_request_id uuid,
  first_day date, last_day date, shifts jsonb
)
language sql stable security definer set search_path = public as $$
  select * from crew_request_mail_rows_without_jobs(p_ids)
  union all
  select n.id, n.kind, pr.email, 'supplier', 'crew', org_display_name(r.hiring_org_id), null::text,
         coalesce(person_name(b.worker_profile_id), b.invite_name), p.id, p.name, r.id,
         (select min(sh.day) from crew_request_slots sl join shifts sh on sh.id = sl.shift_id where sl.crew_request_id = r.id),
         (select max(sh.day) from crew_request_slots sl join shifts sh on sh.id = sl.shift_id where sl.crew_request_id = r.id),
         case when n.kind = 'shift_times_declined' then
           coalesce((select jsonb_build_array(shift_mail_line(s)) from shifts s where s.id = n.detail_id), '[]'::jsonb)
         else '[]'::jsonb end
    from notifications n
    join bookings b on n.subject_table = 'bookings' and b.id = n.subject_id and b.crew_request_id is not null
    join crew_requests r on r.id = b.crew_request_id
    join projects p on p.id = r.project_id
    join profiles pr on pr.id = n.profile_id and pr.deleted_at is null
   where n.id = any (coalesce(p_ids, '{}'))
     and n.kind in ('job_declined', 'shift_times_declined') and n.org_id = b.hiring_org_id
   order by 3
$$;

-- ------------------------------------------------------------------ 6. the bell of a crew job
-- As 0072, with crew_job_shifts_declined in Planning: at the supplier that is the group Crew leveren.
create or replace function notification_group(p_kind text)
returns text language sql immutable set search_path = public as $$
  select case
    when p_kind like 'deadline\_%' then 'deadline'
    when p_kind = 'signature_requested' then 'signing'
    when p_kind like 'job\_%' or p_kind in ('project_changed', 'role_requirement_added') then 'booking'
    when p_kind like 'dossier\_%' or p_kind in ('document_signed', 'signature_declined', 'document_withdrawn') then 'dossier'
    when p_kind like 'connection\_%' or p_kind like 'terms\_%' or p_kind = 'standing_ended' then 'network'
    when p_kind like 'inquiry\_%' then 'inquiry'
    when p_kind like 'shift\_%' or p_kind like 'supplier\_%' or p_kind like 'crew\_request\_%' or p_kind like 'review\_%'
         or p_kind in ('planning_confirmed', 'staff_slots_opened', 'crew_job_shifts_declined') then 'planning'
    when p_kind in ('chat_new', 'message_new') then 'messages'
    else 'account'
  end
$$;

-- A zzp'er answered his job of a supplier: at the supplier in Crew leveren.
create or replace function notification_group_of(n notifications)
returns text language sql stable security definer set search_path = public as $$
  select case when notification_supplier_side(n)
                   and (notification_group(n.kind) = 'planning' or n.kind in ('job_accepted', 'job_declined', 'job_withdrew'))
              then 'crew'
              else notification_group(n.kind) end
$$;

-- What G3 shows the supplier when the zzp'er accepted, declined or withdrew: his name and the project, to the
-- request (J12). The supplier does not manage the project of the company, so the item of 0064 could not be read.
alter function notification_item(notifications) rename to notification_item_without_crew_jobs;
create function notification_item(n notifications)
returns jsonb language sql stable security definer set search_path = public as $$
  select case when n.subject_table = 'bookings' and n.kind in ('job_accepted', 'job_declined', 'job_withdrew')
                   and notification_supplier_side(n) then (
    select jsonb_build_object(
             'id', n.id, 'kind', n.kind, 'group', 'crew', 'createdAt', n.created_at,
             'read', n.read_at is not null, 'deadline', n.is_deadline, 'ok', b.id is not null,
             'vars', case when b.id is null then '{}'::jsonb else jsonb_strip_nulls(jsonb_build_object(
                       'projectName', (select p.name from projects p where p.id = b.project_id),
                       'name', coalesce(person_name(b.worker_profile_id), b.invite_name))) end,
             'target', case when b.id is null then '{}'::jsonb
                            else jsonb_build_object('side', 'supplier', 'crewRequestId', b.crew_request_id) end)
      from (select 1) one left join bookings b on b.id = n.subject_id)
  else notification_item_without_crew_jobs(n) end
$$;

-- Accepting or declining a job (D2, F4): as 0044, and for a crew job the request and the company it is for, and the
-- notifications it made, with the names the company hears when he accepted (mail.crew.names).
alter function respond_to_booking(uuid, text, uuid, text, text) rename to respond_to_booking_without_crew;
create function respond_to_booking(p_actor uuid, p_token_hash text, p_booking uuid, p_action text, p_reason text default null,
  out code text, out booking_id uuid, out project_id uuid, out project_name text, out worker_name text, out recipients jsonb,
  out crew_request_id uuid, out client_name text, out notification_ids uuid[])
language plpgsql security definer set search_path = public, auth as $$
declare
  r record;
  v_req uuid;
begin
  select * into r from respond_to_booking_without_crew(p_actor, p_token_hash, p_booking, p_action, p_reason);
  code := r.code; booking_id := r.booking_id; project_id := r.project_id; project_name := r.project_name;
  worker_name := r.worker_name; recipients := r.recipients;
  if r.code <> 'ok' then return; end if;
  select b.crew_request_id into v_req from bookings b where b.id = r.booking_id;
  crew_request_id := v_req;
  client_name := (select org_display_name(cr.hiring_org_id) from crew_requests cr where cr.id = v_req);
  notification_ids := array(
    select n.id from notifications n
     where n.created_at = now()
       and ((n.subject_table = 'bookings' and n.subject_id = r.booking_id and n.kind in ('job_accepted', 'job_declined'))
            or (v_req is not null and n.subject_table = 'crew_requests' and n.subject_id = v_req
                and n.kind in ('crew_request_names', 'crew_request_new_name')))
     order by n.kind, n.id);
end $$;

-- ------------------------------------------------------------------ 7. Niet te leveren on a slot of a zzp'er
-- As 0084, and a slot of a zzp'er too: the shift goes off his job first (shift_removed, with his job), as with
-- unassign_crew_slot. When it is the last shift of his job, last_shift with the jobs: the supplier cancels the job
-- first (cancel-booking), which opens his slots.
create or replace function decline_crew_slots(p_actor uuid, p_request uuid, p_slots uuid[], p_message text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  r crew_requests;
  s crew_request_slots;
  v_slots uuid[];
  v_last uuid[];
  ids uuid[] := '{}';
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
    if exists (select 1 from unnest(v_slots) x where not exists (select 1 from crew_request_slots s2
                 where s2.id = x and s2.crew_request_id = r.id and s2.state in ('open', 'member', 'worker'))) then
      return jsonb_build_object('code', 'not_open');
    end if;
    if exists (select 1 from crew_request_slots s2 join shifts sh on sh.id = s2.shift_id
                where s2.id = any(v_slots) and s2.state in ('member', 'worker') and sh.starts_at <= now()) then
      return jsonb_build_object('code', 'started');
    end if;
    select coalesce(array_agg(distinct s2.booking_id), '{}') into v_last
      from crew_request_slots s2 join bookings ob on ob.id = s2.booking_id
     where s2.id = any(v_slots) and s2.state = 'worker' and ob.state in ('sent', 'accepted')
       and not exists (select 1 from crew_request_slots o where o.booking_id = s2.booking_id and o.id <> all(v_slots));
    if cardinality(v_last) > 0 then return jsonb_build_object('code', 'last_shift', 'bookingIds', to_jsonb(v_last)); end if;
  end if;
  if cardinality(v_slots) = 0 then return jsonb_build_object('code', 'not_open'); end if;
  for s in select * from crew_request_slots where id = any(v_slots) and state in ('member', 'worker') for update loop
    if s.state = 'member' then
      ids := ids || notify_once(array[(select x.profile_id from org_members x where x.id = s.org_member_id)], r.supplier_org_id,
                                'shift_removed', 'shifts', s.shift_id, null);
    elsif not crew_slot_signed_off(s.id) then
      ids := ids || notify_once(array[(select x.worker_profile_id from bookings x where x.id = s.booking_id)],
                                (select x.worker_org_id from bookings x where x.id = s.booking_id),
                                'shift_removed', 'shifts', s.shift_id, s.booking_id);
    end if;
    update crew_request_slots set state = 'open', org_member_id = null, crew_member_id = null, booking_id = null,
           worker_state = null, updated_at = now() where id = s.id;
    perform crew_sync(s.id);
  end loop;
  update crew_request_slots set state = 'unavailable', message = nullif(trim(coalesce(p_message, '')), ''), updated_at = now()
   where id = any(v_slots);
  delete from shift_assignments where crew_request_slot_id = any(v_slots)
     and not exists (select 1 from shifts sh where sh.id = shift_id and sh.removed_at is not null);
  update crew_requests set viewed_at = coalesce(viewed_at, now()),
         state = case when state = 'new' then 'viewed'::crew_request_state else state end where id = r.id;
  perform crew_request_settle(r.id);
  ids := ids || notify_many(array(select planning_recipients(r.project_id)), r.hiring_org_id, 'crew_request_unfilled',
                            'crew_requests', r.id, null);
  return jsonb_build_object('code', 'ok', 'declined', cardinality(v_slots), 'notificationIds', to_jsonb(ids));
end $$;

-- ------------------------------------------------------------------ 8. what E6 reads under a request
-- Een zzp'er kiezen (J12 4, E6 in the mode of a chain): the project with the days of the request, the roles of the
-- company with their required certificates and the role of the supplier that goes with each, the chosen slots, the
-- zzp'ers of the crew with their standing agreement with the supplier, the lending status of the supplier (DOSSIER
-- 7.4), and the free dossiers a zzp'er who supplies crew has left (E00 2; null with a subscription).
create or replace function crew_request_hire_context(p_request uuid, p_slots uuid[])
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  r crew_requests;
  p projects;
  o organizations;
  low date;
  high date;
begin
  select * into r from crew_requests where id = p_request;
  if not found or not has_org_role(r.supplier_org_id, array['owner', 'planner']::org_role[])
     or cardinality(coalesce(p_slots, '{}')) > 500
     or exists (select 1 from unnest(coalesce(p_slots, '{}')) x
                 where not exists (select 1 from crew_request_slots s where s.id = x and s.crew_request_id = r.id)) then
    return null;
  end if;
  select * into p from projects where id = r.project_id;
  select * into o from organizations where id = r.supplier_org_id;
  select min(sh.day), max(sh.day) into low, high
    from crew_request_slots s join shifts sh on sh.id = s.shift_id where s.crew_request_id = r.id and s.state <> 'withdrawn';
  return jsonb_build_object(
    'project', jsonb_build_object('id', p.id, 'org_id', r.supplier_org_id, 'name', p.name, 'starts_on', low, 'ends_on', high,
                                  'country_code', p.country_code, 'location_name', p.location_name, 'city', p.city),
    'manager', true,
    'deadline_days', setting_int('booking_response_days'),
    'request', jsonb_build_object('id', r.id, 'org_name', org_display_name(r.hiring_org_id), 'first_day', low, 'last_day', high,
      'days', (select coalesce(jsonb_agg(distinct sh.day order by sh.day), '[]')
                 from crew_request_slots s join shifts sh on sh.id = s.shift_id
                where s.crew_request_id = r.id and s.state <> 'withdrawn' and sh.removed_at is null)),
    'roles', (select coalesce(jsonb_agg(jsonb_build_object(
                'company_role_id', pr.id, 'name', pr.name,
                'certificates', (select coalesce(jsonb_agg(jsonb_build_object('type_key', c.type_key, 'custom_name', c.custom_name)
                                                           order by c.type_key), '[]')
                                   from project_role_certificates c where c.project_role_id = pr.id),
                'supplier_role', (select jsonb_build_object('id', w.id, 'name', w.name) from work_roles w
                                   where w.id = crew_supplier_work_role(r.supplier_org_id, pr.id)))
                order by pr.name), '[]')
                from project_roles pr
               where pr.id in (select s.project_role_id from crew_request_slots s where s.crew_request_id = r.id and s.state <> 'withdrawn')),
    'slots', (select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'shift_id', sh.id, 'name', sh.name, 'day', sh.day,
                                                           'starts_at', sh.starts_at, 'ends_at', sh.ends_at,
                                                           'role_id', s.project_role_id, 'state', s.state)
                                        order by sh.starts_at, s.id), '[]')
                from crew_request_slots s join shifts sh on sh.id = s.shift_id where s.id = any(coalesce(p_slots, '{}'))),
    -- On the project: only his jobs of this supplier. Where else he works there stays out of sight (J12, J15).
    'candidates', (select coalesce(jsonb_agg(e || jsonb_build_object('crew_member_id', cm.id,
                     'on_project', (select coalesce(jsonb_agg(jsonb_build_object('starts_on', b.starts_on, 'ends_on', b.ends_on)), '[]')
                                      from bookings b join connections c on c.id = cm.connection_id
                                     where b.project_id = p.id and b.worker_profile_id = c.worker_profile_id
                                       and b.hiring_org_id = r.supplier_org_id
                                       and b.state not in ('draft', 'declined', 'cancelled'))) order by i), '[]')
                     from jsonb_array_elements(hire_candidates(r.supplier_org_id, p.id, true)) with ordinality t(e, i)
                     join crew_members cm on cm.connection_id = (e ->> 'connection_id')::uuid
                                         and cm.org_id = r.supplier_org_id and cm.removed_at is null),
    'lending_status', o.lending_status,
    'free_dossiers_left', case when o.kind = 'sole_trader' and not has_entitlement(o.id, 'core')
                               then greatest(10 - o.free_dossiers_used, 0) end);
end $$;

-- ------------------------------------------------------------------ 9. Beschikbaarheid (J15)
-- Can this person on this shift (J12), as 0071, and someone in service with an own calendar that counts is Kan when
-- it is free; without one he stays Onbekend.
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
  if not p_is_worker then
    return jsonb_build_object('answer', case when exists (select 1 from calendar_sources cs where cs.profile_id = p_profile and cs.counts)
                                             then 'can' else 'unknown' end);
  end if;
  select na.is_available into free from network_availability(p_profile, s.day, s.day) na;
  return jsonb_build_object('answer', case when free is false then 'busy' when free then 'can' else 'unknown' end);
end $$;

-- Per crewlid per day: kan, bezet, onbekend of ingezet, without a reason or hours (J15 6). In one query, so forty
-- people over a month stay one read.
-- - Onbekend: he did not accept his invitation yet, or he is in service without an own calendar that counts.
-- - Ingezet: on a slot of a request to this supplier (with the request; a zzp'er once his job is accepted), or on an
--   own project of the supplier as an employee or with an accepted job (with the project). Only deployment with this
--   supplier.
-- - Bezet: a shift elsewhere that holds him that day; in service: his own calendar is busy the whole day; a zzp'er:
--   F5 (network_availability, which counts the hours from his setting, his blocks, his jobs and his all-day calendar).
-- - Kan: in service with an own calendar and not busy; a zzp'er whom F5 lets through, also with nothing filled in.
create or replace function crew_availability(p_org uuid, p_from date, p_to date)
returns table (crew_member_id uuid, day date, answer text, request_id uuid, project_id uuid)
language sql stable security definer set search_path = public as $$
  with allowed as (
    select has_org_role(p_org, array['owner', 'planner']::org_role[]) and p_from is not null and p_to is not null
           and p_to >= p_from and p_to - p_from <= 62 as yes
  ), days as (
    select g::date as d,
           (g::date::timestamp at time zone 'Europe/Amsterdam') as d0,
           ((g::date + 1)::timestamp at time zone 'Europe/Amsterdam') as d1
      from allowed, generate_series(p_from::timestamp, p_to::timestamp, interval '1 day') g
     where allowed.yes
  ), cm as (
    select c.id, c.connection_id is not null as is_worker,
           coalesce(m.profile_id, x.worker_profile_id) as who, x.state as conn_state
      from crew_members c
      join allowed on allowed.yes
      left join org_members m on m.id = c.org_member_id
      left join connections x on x.id = c.connection_id
     where c.org_id = p_org and c.removed_at is null
  ), dep_req as (
    select distinct on (s.crew_member_id, sh.day) s.crew_member_id as cid, sh.day, r.id as rid
      from crew_request_slots s
      join shifts sh on sh.id = s.shift_id
      join crew_requests r on r.id = s.crew_request_id
     where r.supplier_org_id = p_org and s.crew_member_id in (select id from cm)
       and (s.state = 'member'
            or (s.state = 'worker' and s.worker_state in ('accepted', 'awaiting_times')
                and exists (select 1 from bookings b where b.id = s.booking_id and b.state = 'accepted')))
       and sh.day between p_from and p_to and sh.removed_at is null
     order by s.crew_member_id, sh.day, sh.starts_at
  ), dep_own as (
    select distinct on (z.who, z.day) z.who, z.day, z.pid
      from (select m.profile_id as who, sh.day, sh.project_id as pid, sh.starts_at as t
              from shift_assignments a join shifts sh on sh.id = a.shift_id join org_members m on m.id = a.org_member_id
             where sh.org_id = p_org and a.kind = 'employee' and a.state = 'planned' and sh.removed_at is null
               and sh.day between p_from and p_to
            union all
            select b.worker_profile_id, sh.day, sh.project_id, sh.starts_at
              from shift_assignments a join shifts sh on sh.id = a.shift_id join bookings b on b.id = a.booking_id
             where sh.org_id = p_org and a.kind = 'booking' and b.hiring_org_id = p_org and b.state = 'accepted'
               and a.state in ('accepted', 'awaiting_times') and sh.removed_at is null and sh.day between p_from and p_to
            union all
            -- A job of the supplier on his own project without shifts holds its days.
            select b.worker_profile_id, d.d, b.project_id, null::timestamptz
              from bookings b join projects pj on pj.id = b.project_id join days d on d.d between b.starts_on and b.ends_on
             where b.hiring_org_id = p_org and pj.org_id = p_org and b.state = 'accepted' and b.crew_request_id is null
               and not exists (select 1 from shift_assignments a where a.booking_id = b.id)) z
     where z.who in (select who from cm)
     order by z.who, z.day, z.t nulls last
  ), work as (
    select distinct w.who, w.day
      from (select m.profile_id as who, sh.day
              from shift_assignments a join shifts sh on sh.id = a.shift_id join org_members m on m.id = a.org_member_id
             where a.kind = 'employee' and a.state = 'planned' and sh.removed_at is null
            union all
            select b.worker_profile_id, sh.day
              from shift_assignments a join shifts sh on sh.id = a.shift_id join bookings b on b.id = a.booking_id
             where a.kind = 'booking' and sh.removed_at is null
               and ((a.state = 'pending' and b.state in ('sent', 'accepted'))
                    or (a.state in ('accepted', 'awaiting_times') and b.state = 'accepted'))
            union all
            select coalesce(m.profile_id, b.worker_profile_id), sh.day
              from shift_assignments a join shifts sh on sh.id = a.shift_id
              join crew_request_slots s on s.id = a.crew_request_slot_id
              left join org_members m on s.state = 'member' and m.id = s.org_member_id
              left join bookings b on s.state = 'worker' and s.worker_state in ('accepted', 'awaiting_times')
                                  and b.id = s.booking_id and b.state = 'accepted'
             where a.kind = 'crew' and a.state in ('crew', 'crew_change') and sh.removed_at is null) w
     where w.who in (select who from cm) and w.day between p_from and p_to
  ), calendar as (
    select distinct s.profile_id as who from calendar_sources s where s.counts and s.profile_id in (select who from cm)
  ), calendar_day as (
    select distinct s.profile_id as who, d.d as day
      from days d
      join calendar_busy_times t on t.starts_at < d.d1 and t.ends_at > d.d0
      join calendar_sources s on s.id = t.source_id
     where s.counts and s.profile_id in (select who from cm where not is_worker)
       and (t.all_day or (t.starts_at <= d.d0 and t.ends_at >= d.d1))
  ), f5 as (
    select c.who, na.day, na.is_available
      from cm c cross join lateral network_availability(c.who, p_from, p_to) na
     where c.is_worker and c.who is not null and c.conn_state = 'active'
  )
  select c.id, d.d,
         case when c.who is null or c.conn_state = 'invited' then 'unknown'
              when dr.rid is not null or dw.pid is not null then 'deployed'
              when w.who is not null then 'busy'
              when c.is_worker then case when f.is_available is false then 'busy' when f.is_available then 'can' else 'unknown' end
              when cd.who is not null then 'busy'
              when cal.who is not null then 'can'
              else 'unknown' end,
         case when c.who is not null and c.conn_state is distinct from 'invited' then dr.rid end,
         case when c.who is not null and c.conn_state is distinct from 'invited' and dr.rid is null then dw.pid end
    from cm c
    cross join days d
    left join dep_req dr on dr.cid = c.id and dr.day = d.d
    left join dep_own dw on dw.who = c.who and dw.day = d.d
    left join work w on w.who = c.who and w.day = d.d
    left join f5 f on f.who = c.who and f.day = d.d
    left join calendar_day cd on cd.who = c.who and cd.day = d.d
    left join calendar cal on cal.who = c.who
   order by c.id, d.d
$$;

-- ------------------------------------------------------------------ 10. a zzp'er invited into the crew
-- As 0071, and when the invitation ends because he accepted while he was already in the network of the supplier
-- (accept_connection, conflict), the crewlid moves to that relation with his roles. Otherwise he leaves the crew.
create or replace function crew_member_follow_connection()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  cm crew_members;
  other crew_members;
  x connections;
begin
  select * into cm from crew_members where connection_id = new.id and removed_at is null;
  if cm.id is null then return new; end if;
  if old.state = 'invited' and new.hiring_org_id is not null then
    select c.* into x from connections c join profiles pr on pr.id = c.worker_profile_id
     where c.hiring_org_id = new.hiring_org_id and c.state = 'active' and c.id <> new.id
       and lower(pr.email) = lower(new.invite_email)
     limit 1;
  end if;
  if x.id is null then
    update crew_members set removed_at = now() where id = cm.id;
    return new;
  end if;
  select * into other from crew_members where connection_id = x.id;
  if other.id is null then
    update crew_members set connection_id = x.id where id = cm.id;
  else
    update crew_members set removed_at = null, removed_by = null where id = other.id and removed_at is not null;
    insert into crew_member_roles (crew_member_id, work_role_id)
    select other.id, r.work_role_id from crew_member_roles r where r.crew_member_id = cm.id on conflict do nothing;
    update crew_members set removed_at = now() where id = cm.id;
  end if;
  return new;
end $$;

-- ------------------------------------------------------------------ Ik kan toch niet on a crew job
-- As 0046, and for a job under a crew request the request and the company it is for: the supplier gets
-- mail.crew.jobWithdrew with the button to the request (J12), not to the project of the company.
alter function cancel_booking(uuid, uuid, text, text) rename to cancel_booking_without_crew;
create function cancel_booking(p_actor uuid, p_booking uuid, p_reason text, p_token_hash text default null,
  out code text, out side text, out booking_id uuid, out project_id uuid, out project_name text,
  out org_name text, out worker_name text, out worker_has_account boolean, out link_made boolean, out recipients jsonb,
  out crew_request_id uuid, out client_name text)
language plpgsql security definer set search_path = public, auth as $$
declare
  r record;
begin
  select * into r from cancel_booking_without_crew(p_actor, p_booking, p_reason, p_token_hash);
  code := r.code; side := r.side; booking_id := r.booking_id; project_id := r.project_id; project_name := r.project_name;
  org_name := r.org_name; worker_name := r.worker_name; worker_has_account := r.worker_has_account;
  link_made := r.link_made; recipients := r.recipients;
  if r.code <> 'ok' then return; end if;
  select b.crew_request_id into crew_request_id from bookings b where b.id = r.booking_id;
  client_name := (select org_display_name(cr.hiring_org_id) from crew_requests cr where cr.id = crew_request_id);
end $$;

-- ------------------------------------------------------------------ job_view knows a crew job
-- F4 and D2 hide the proposal and the chat of the project for a job under a crew request (ARCHITECTUUR 3.109).
alter function job_view(bookings, uuid) rename to job_view_without_crew;
create function job_view(b bookings, p_worker uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select job_view_without_crew(b, p_worker) || jsonb_build_object('crewRequestId', b.crew_request_id)
$$;

-- ------------------------------------------------------------------ who may call what
do $$
declare
  f text;
begin
  foreach f in array array[
    'crew_supplier_work_role(uuid, uuid)', 'crew_job_of_notification(notifications)', 'crew_slot_role_name(uuid, uuid)',
    'create_sub_booking(uuid, uuid, text, uuid[], uuid)', 'create_sub_booking_one(uuid, uuid, text)',
    'answer_booking_shifts(uuid, uuid, uuid[], uuid[])', 'answer_booking_shifts_without_crew(uuid, uuid, uuid[], uuid[])',
    'answer_shift_change(uuid, uuid, boolean)', 'answer_shift_change_without_crew(uuid, uuid, boolean)',
    'planning_mail_rows(uuid[])', 'planning_mail_rows_without_crew_jobs(uuid[])',
    'crew_request_mail_rows(uuid[])', 'crew_request_mail_rows_without_jobs(uuid[])',
    'notification_item(notifications)', 'notification_item_without_crew_jobs(notifications)',
    'respond_to_booking(uuid, text, uuid, text, text)', 'respond_to_booking_without_crew(uuid, text, uuid, text, text)',
    'crew_request_hire_context(uuid, uuid[])', 'crew_member_follow_connection()',
    'job_view(bookings, uuid)', 'job_view_without_crew(bookings, uuid)',
    'cancel_booking(uuid, uuid, text, text)', 'cancel_booking_without_crew(uuid, uuid, text, text)',
    'crew_slot_signed_off(uuid)', 'crew_slot_forget_last()'] loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
  end loop;
  -- For the edge functions.
  foreach f in array array[
    'create_sub_booking(uuid, uuid, text, uuid[], uuid)', 'answer_booking_shifts(uuid, uuid, uuid[], uuid[])',
    'answer_shift_change(uuid, uuid, boolean)', 'planning_mail_rows(uuid[])', 'crew_request_mail_rows(uuid[])',
    'respond_to_booking(uuid, text, uuid, text, text)', 'cancel_booking(uuid, uuid, text, text)'] loop
    execute format('grant execute on function %s to service_role', f);
  end loop;
  -- For the browser, with auth.uid().
  grant execute on function crew_request_hire_context(uuid, uuid[]) to authenticated;
end $$;
