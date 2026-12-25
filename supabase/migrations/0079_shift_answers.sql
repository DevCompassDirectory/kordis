-- 0079: what the zzp'er needs to answer per shift (BOUWPLAN P.10, ARCHITECTUUR 3.103).
-- 1. job_view gives the shifts of the job and the open proposals on days and times (D2, F4).
-- 2. Accepting the job takes the shifts still waiting; the ones he unticked he declined just before.
-- 3. answer_shift_change: Akkoord or Kan ik niet on one changed shift (D2 Een gewijzigde shift).
-- 4. A changed shift that began without an answer: once a melding to the planners, and Plek houden (J2).
-- 5. worker_proposals: the open proposals of the zzp'ers on a project, for Bekijk voorstel in Inhuur.
-- 6. The mails of these answers, through planning_mail_rows. Never a price, an outcome or a reason.

-- ------------------------------------------------------------------ 1. the shifts of a job
-- The new times the company asks, when a shift waits for his answer: the line of the open proposal, else the shift.
create or replace function assignment_offer_starts(a shift_assignments)
returns timestamptz language sql stable security definer set search_path = public as $$
  select coalesce((select l.starts_at from shift_proposal_lines l join shift_proposals sp on sp.id = l.proposal_id
                    where l.assignment_id = a.id and sp.side = 'hiring_org' and sp.state = 'open' and l.kind = 'times'
                    limit 1), (select s.starts_at from shifts s where s.id = a.shift_id))
$$;
create or replace function assignment_offer_ends(a shift_assignments)
returns timestamptz language sql stable security definer set search_path = public as $$
  select coalesce((select l.ends_at from shift_proposal_lines l join shift_proposals sp on sp.id = l.proposal_id
                    where l.assignment_id = a.id and sp.side = 'hiring_org' and sp.state = 'open' and l.kind = 'times'
                    limit 1), (select s.ends_at from shifts s where s.id = a.shift_id))
$$;

-- What only he sees (D2): his own other job at that time, a block in his agenda, or a busy own calendar.
create or replace function worker_shift_clash(a shift_assignments)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  who uuid := assignment_profile(a);
  t0 timestamptz := assignment_starts(a);
  t1 timestamptz := assignment_ends(a);
  other_org uuid;
begin
  if who is null then return null; end if;
  select s.org_id into other_org
    from shift_assignments o join shifts s on s.id = o.shift_id
   where o.id <> a.id and assignment_profile(o) = who and slot_holds(assignment_state(o))
     and assignment_starts(o) < t1 and assignment_ends(o) > t0
   limit 1;
  if other_org is not null then return jsonb_build_object('kind', 'job', 'orgName', org_display_name(other_org)); end if;
  if exists (select 1 from availability_blocks ab
              where ab.profile_id = who and (t0 at time zone 'Europe/Amsterdam')::date between ab.starts_on and ab.ends_on) then
    return jsonb_build_object('kind', 'block');
  end if;
  if calendar_busy(who, t0, t1) then return jsonb_build_object('kind', 'own'); end if;
  return null;
end $$;

-- The shifts of a job, for whoever reads the job: the state, the times that hold, and new times waiting.
create or replace function job_shifts(b bookings, p_worker uuid)
returns jsonb language sql stable security definer set search_path = public as $$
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
   where a.booking_id = b.id and a.state not in ('declined')
$$;

-- The open proposals on days and times, of either side, with what was asked next to what is proposed.
create or replace function booking_shift_proposals(p_booking uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', sp.id, 'side', sp.side, 'createdAt', sp.created_at,
           'lines', (select coalesce(jsonb_agg(jsonb_build_object(
                        'shiftId', s.id, 'name', s.name, 'day', s.day, 'kind', l.kind,
                        'askedStartsAt', coalesce(a.starts_at, s.starts_at), 'askedEndsAt', coalesce(a.ends_at, s.ends_at),
                        'startsAt', l.starts_at, 'endsAt', l.ends_at) order by s.starts_at), '[]')
                       from shift_proposal_lines l join shifts s on s.id = l.shift_id
                       left join shift_assignments a on a.id = l.assignment_id
                      where l.proposal_id = sp.id)) order by sp.created_at), '[]')
    from shift_proposals sp where sp.booking_id = p_booking and sp.state = 'open'
$$;

alter function job_view(bookings, uuid) rename to job_view_without_shifts;
create function job_view(b bookings, p_worker uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select job_view_without_shifts(b, p_worker)
         || jsonb_build_object('shifts', job_shifts(b, p_worker), 'shiftProposals', booking_shift_proposals(b.id))
$$;
revoke execute on function job_view_without_shifts(bookings, uuid), job_view(bookings, uuid),
  job_shifts(bookings, uuid), booking_shift_proposals(uuid), worker_shift_clash(shift_assignments),
  assignment_offer_starts(shift_assignments), assignment_offer_ends(shift_assignments)
  from public, anon, authenticated;

-- ------------------------------------------------------------------ 2. accepting takes the waiting shifts
-- Accepteer 2 van de 3: the shifts he unticked he declined with answer_booking_shifts first; accepting the job takes
-- the rest. Shifts added later (Shifts erbij) come after accepting, so they still wait for his answer.
create or replace function booking_takes_shifts()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.state = 'accepted' and old.state is distinct from 'accepted' and new.crew_request_id is null then
    update shift_assignments set state = 'accepted', updated_at = now()
     where booking_id = new.id and state = 'pending';
  end if;
  return new;
end $$;
create trigger booking_takes_shifts after update of state on bookings
  for each row execute function booking_takes_shifts();
revoke execute on function booking_takes_shifts() from public, anon, authenticated;

-- ------------------------------------------------------------------ 3. one changed shift
-- Close a proposal of the company once no line is left on it.
create or replace function shift_proposal_settle(p_proposal uuid, p_actor uuid)
returns void language sql security definer set search_path = public as $$
  update shift_proposals set state = 'accepted', answered_by = p_actor, answered_at = now()
   where id = p_proposal and state = 'open'
     and not exists (select 1 from shift_proposal_lines l where l.proposal_id = p_proposal)
$$;

-- Akkoord: the new times hold. Kan ik niet: the shift goes off his job and the slot opens; the last shift is
-- Ik kan toch niet (job.change.cannot.last). Answering is possible until the shift begins.
create or replace function answer_shift_change(p_actor uuid, p_assignment uuid, p_accept boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  a shift_assignments;
  b bookings;
  s shifts;
  l shift_proposal_lines;
  ids uuid[] := '{}';
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into a from shift_assignments where id = p_assignment for update;
  if not found or a.kind <> 'booking' or p_accept is null then return jsonb_build_object('code', 'not_allowed'); end if;
  select * into b from bookings where id = a.booking_id for update;
  if b.worker_profile_id is distinct from p_actor then return jsonb_build_object('code', 'not_allowed'); end if;
  if assignment_state(a) <> 'awaiting_times' then return jsonb_build_object('code', 'wrong_state'); end if;
  select * into s from shifts where id = a.shift_id;
  if s.starts_at <= now() then return jsonb_build_object('code', 'started'); end if;
  select l2.* into l from shift_proposal_lines l2 join shift_proposals sp on sp.id = l2.proposal_id
   where l2.assignment_id = a.id and sp.side = 'hiring_org' and sp.state = 'open' and l2.kind = 'times' limit 1;
  if p_accept then
    update shift_assignments
       set state = 'accepted',
           starts_at = case when l.proposal_id is null or (l.starts_at = s.starts_at and l.ends_at = s.ends_at) then null else l.starts_at end,
           ends_at = case when l.proposal_id is null or (l.starts_at = s.starts_at and l.ends_at = s.ends_at) then null else l.ends_at end,
           updated_at = now()
     where id = a.id;
  else
    if not exists (select 1 from shift_assignments o where o.booking_id = a.booking_id and o.id <> a.id
                     and slot_holds(assignment_state(o))) then
      return jsonb_build_object('code', 'last_shift');
    end if;
    update shift_assignments set state = 'declined', updated_at = now() where id = a.id;
    ids := notify_many(array(select planning_recipients(b.project_id)), b.hiring_org_id, 'shift_times_declined',
                       'bookings', b.id, s.id);
  end if;
  if l.proposal_id is not null then
    delete from shift_proposal_lines where proposal_id = l.proposal_id and assignment_id = a.id;
    perform shift_proposal_settle(l.proposal_id, p_actor);
  end if;
  return jsonb_build_object('code', 'ok', 'notificationIds', to_jsonb(ids));
end $$;
revoke execute on function answer_shift_change(uuid, uuid, boolean), shift_proposal_settle(uuid, uuid)
  from public, anon, authenticated;
grant execute on function answer_shift_change(uuid, uuid, boolean) to service_role;

-- ------------------------------------------------------------------ 4. begun without an answer
-- For send-reminders: a changed shift that began while he did not answer. The old times hold; the planners hear it
-- once (team.waiting.noAnswer) and choose Plek houden or Plek leegmaken.
create or replace function shifts_without_answer()
returns uuid[] language plpgsql security definer set search_path = public as $$
declare
  r record;
  ids uuid[] := '{}';
begin
  for r in select a.id, b.project_id, b.hiring_org_id, b.id as booking_id
             from shift_assignments a join shifts s on s.id = a.shift_id join bookings b on b.id = a.booking_id
            where a.kind = 'booking' and a.state = 'awaiting_times' and b.state = 'accepted'
              and s.starts_at <= now() and s.starts_at > now() - interval '2 days' and s.removed_at is null
              and not exists (select 1 from notifications n where n.kind = 'shift_no_answer' and n.detail_id = a.id) loop
    ids := ids || notify_many(array(select planning_recipients(r.project_id)), r.hiring_org_id, 'shift_no_answer',
                              'bookings', r.booking_id, r.id);
  end loop;
  return ids;
end $$;
revoke execute on function shifts_without_answer() from public, anon, authenticated;
grant execute on function shifts_without_answer() to service_role;

-- Plek houden: he keeps the slot on the old times, and the change of the company lapses for him.
create or replace function keep_assignment(p_actor uuid, p_assignment uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  a shift_assignments;
  s shifts;
  prop uuid;
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into a from shift_assignments where id = p_assignment for update;
  if not found then return jsonb_build_object('code', 'not_allowed'); end if;
  select * into s from shifts where id = a.shift_id;
  if not can_plan_as(p_actor, s.project_id) or a.kind <> 'booking' then return jsonb_build_object('code', 'not_allowed'); end if;
  if assignment_state(a) <> 'awaiting_times' or s.starts_at > now() then return jsonb_build_object('code', 'wrong_state'); end if;
  update shift_assignments set state = 'accepted', updated_at = now() where id = a.id;
  for prop in select l.proposal_id from shift_proposal_lines l join shift_proposals sp on sp.id = l.proposal_id
               where l.assignment_id = a.id and sp.side = 'hiring_org' and sp.state = 'open' loop
    delete from shift_proposal_lines where proposal_id = prop and assignment_id = a.id;
    update shift_proposals set state = 'withdrawn', answered_by = p_actor, answered_at = now()
     where id = prop and state = 'open' and not exists (select 1 from shift_proposal_lines l where l.proposal_id = prop);
  end loop;
  return jsonb_build_object('code', 'ok');
end $$;
revoke execute on function keep_assignment(uuid, uuid) from public, anon, authenticated;
grant execute on function keep_assignment(uuid, uuid) to service_role;

-- ------------------------------------------------------------------ 5. the proposals of the zzp'ers on a project
create or replace function worker_proposals(p_project uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('bookingId', b.id, 'name', person_name(b.worker_profile_id),
                    'proposal', p) order by p ->> 'createdAt'), '[]')
    from bookings b
    cross join lateral jsonb_array_elements(booking_shift_proposals(b.id)) p
   where b.project_id = p_project and can_manage_project(p_project) and p ->> 'side' = 'worker'
$$;
revoke execute on function worker_proposals(uuid) from public, anon;
grant execute on function worker_proposals(uuid) to authenticated;

-- ------------------------------------------------------------------ 6. the mails
-- shift_no_answer is made by send-reminders, so send-reminders mails it too.
create or replace function pending_planning_mails()
returns uuid[] language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(n.id order by n.created_at), '{}')
    from notifications n
   where n.kind in ('staff_slots_opened', 'shift_no_answer') and n.emailed_at is null and n.created_at > now() - interval '2 days'
$$;

alter function planning_mail_rows(uuid[]) rename to planning_mail_rows_without_answers;
create function planning_mail_rows(p_ids uuid[])
returns table (
  notification_id uuid, kind text, to_email text, audience text,
  project_id uuid, project_name text, org_name text, booking_id uuid,
  shift_name text, shift_day date, start_time text, end_time text, next_day boolean,
  was_start text, was_end text, was_next_day boolean,
  person_name text, shifts jsonb
)
language sql stable security definer set search_path = public as $$
  select * from planning_mail_rows_without_answers(p_ids)
  union all
  select n.id, n.kind, pr.email,
         case when n.kind in ('shift_proposal_to_worker', 'shift_proposal_declined')
                   or (n.kind = 'shift_proposal_accepted' and n.profile_id = b.worker_profile_id) then 'worker'
              else 'company' end,
         p.id, p.name,
         case when n.profile_id = b.worker_profile_id then org_display_name(b.hiring_org_id) else org_display_name(p.org_id) end,
         b.id,
         one.name, one.day, one.st, one.et, one.nd, null, null, null,
         case when n.profile_id = b.worker_profile_id then null else person_name(coalesce(sa.who, b.worker_profile_id)) end,
         coalesce(many.list, '[]'::jsonb)
    from notifications n
    join profiles pr on pr.id = n.profile_id and pr.deleted_at is null
    left join shift_assignments a0 on n.kind in ('shift_signed_off', 'shift_no_answer') and a0.id = n.detail_id
    left join lateral (select assignment_profile(a0) as who) sa on true
    left join bookings b on b.id = case when n.subject_table = 'bookings' then n.subject_id else a0.booking_id end
    join projects p on p.id = case when n.subject_table = 'projects' then n.subject_id else b.project_id end
    left join lateral (
      select s.name, s.day,
             to_char(s.starts_at at time zone 'Europe/Amsterdam', 'HH24:MI') as st,
             to_char(s.ends_at at time zone 'Europe/Amsterdam', 'HH24:MI') as et,
             (s.ends_at at time zone 'Europe/Amsterdam')::date > s.day as nd
        from shifts s
       where s.id = case when n.kind = 'shift_times_declined' then n.detail_id else a0.shift_id end
    ) one on true
    left join lateral (
      -- Afgemeld voor 3 shifts: the shifts he signed off in the same moment.
      select jsonb_agg(shift_mail_line(s) order by s.starts_at) as list
        from shift_assignments o join shifts s on s.id = o.shift_id
       where n.kind = 'shift_signed_off' and s.project_id = p.id and assignment_profile(o) = sa.who
         and o.signed_off_at = a0.signed_off_at
    ) many on true
   where n.id = any(p_ids)
     and n.kind in ('shift_proposal', 'shift_proposal_to_worker', 'shift_proposal_accepted', 'shift_proposal_declined',
                    'shift_times_declined', 'shift_signed_off', 'shift_no_answer')
   order by 3
$$;
revoke execute on function planning_mail_rows(uuid[]), planning_mail_rows_without_answers(uuid[]) from public, anon, authenticated;
grant execute on function planning_mail_rows(uuid[]) to service_role;

-- ------------------------------------------------------------------ 7. the shifts in the calendar file (H6)
-- One event per shift, with the times that hold and the state. Signed-off, removed and declined shifts drop out;
-- a shift he was only invited for is not his yet. A job with shifts is no longer one event over whole days.
alter function calendar_feed(text) rename to calendar_feed_without_shifts;
create function calendar_feed(p_token_hash text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  feed jsonb := calendar_feed_without_shifts(p_token_hash);
  who uuid;
begin
  if feed is null or feed ->> 'kind' <> 'person' then return feed; end if;
  select created_by into who from access_tokens where token_hash = p_token_hash and purpose = 'ical_feed';
  return feed || jsonb_build_object('shifts', coalesce((
    select jsonb_agg(jsonb_build_object(
             'id', a.id, 'bookingId', a.booking_id, 'shift', s.name, 'projectName', p.name, 'role', r.name,
             'orgName', org_display_name(p.org_id), 'employee', a.kind <> 'booking',
             'location', nullif(concat_ws(', ', nullif(trim(p.location_name), ''), nullif(trim(p.city), '')), ''),
             'startsAt', assignment_starts(a), 'endsAt', assignment_ends(a),
             'state', case when assignment_state(a) = 'awaiting_times' then 'awaiting_times'
                           when a.confirmed_at is not null then 'confirmed' else 'unconfirmed' end)
           order by s.starts_at)
      from shift_assignments a
      join shifts s on s.id = a.shift_id
      join projects p on p.id = s.project_id
      join project_roles r on r.id = a.project_role_id
     where assignment_profile(a) = who
       and assignment_state(a) in ('accepted', 'awaiting_times', 'employee', 'crew', 'crew_change')
       and s.day >= current_date - 90), '[]'::jsonb));
end $$;
revoke execute on function calendar_feed(text), calendar_feed_without_shifts(text) from public, anon, authenticated;
grant execute on function calendar_feed(text) to service_role;
