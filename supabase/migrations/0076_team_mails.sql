-- 0076: what the mails of Inhuur need (BOUWPLAN P.9, ARCHITECTUUR 3.100).
-- 1. planning_mail_rows gives, besides the one shift of P.7, a list of shifts and a name: for Je bent ingepland
--    (shift_planned), Meer shifts (shift_added), De planning is bevestigd (planning_confirmed) and De komende
--    shifts van een medewerker zijn open (staff_slots_opened). Never a price, an outcome or a reason.
-- 2. booking_shift_lines: the shifts of a job, under the invitation (mail.job.inviteShifts).
-- 3. remind_booking: Herinner on new times without an answer (J2 4), with mail.shift.changedReminder.
-- 4. pending_planning_mails: the notifications that no edge function mails, for send-reminders. Now only
--    staff_slots_opened, which a trigger on org_members writes when the owner takes access away (H3).

-- ------------------------------------------------------------------ 1. the rows of a planning mail
drop function if exists planning_mail_rows(uuid[]);

-- A shift as a line in a mail: the name, the day and the times in Dutch time.
create or replace function shift_mail_line(s shifts)
returns jsonb language sql stable set search_path = public as $$
  select jsonb_build_object('name', s.name, 'day', s.day,
           'start', to_char(s.starts_at at time zone 'Europe/Amsterdam', 'HH24:MI'),
           'end', to_char(s.ends_at at time zone 'Europe/Amsterdam', 'HH24:MI'),
           'nextDay', (s.ends_at at time zone 'Europe/Amsterdam')::date > s.day)
$$;

create function planning_mail_rows(p_ids uuid[])
returns table (
  notification_id uuid, kind text, to_email text, audience text,
  project_id uuid, project_name text, org_name text, booking_id uuid,
  shift_name text, shift_day date, start_time text, end_time text, next_day boolean,
  was_start text, was_end text, was_next_day boolean,
  person_name text, shifts jsonb
)
language sql stable security definer set search_path = public as $$
  -- The kinds about one shift (P.7).
  with n as (
    select n.*,
           case when n.subject_table = 'shift_assignments' then n.subject_id end as assignment_id,
           case when n.subject_table = 'shifts' then n.subject_id else n.detail_id end as shift_id
      from notifications n
     where n.id = any(p_ids)
       and n.kind in ('shift_changed', 'shift_change_proposed', 'shift_removed')
  ), x as (
    select n.id as nid, n.kind as nkind, n.profile_id as pid, s.id as sid, s.project_id, s.name, s.day,
           s.starts_at, s.ends_at,
           coalesce(a.id, (select a2.id from shift_assignments a2
                            where a2.shift_id = s.id and assignment_profile(a2) = n.profile_id
                            order by a2.updated_at desc limit 1)) as a_id
      from n join shifts s on s.id = n.shift_id
      left join shift_assignments a on a.id = n.assignment_id
  ), one as (
    select x.nid, x.nkind, pr.email,
           case when a.kind = 'booking' then 'worker' else 'staff' end as audience,
           p.id as pid, p.name as pname, org_display_name(p.org_id) as oname, a.booking_id as bid,
           x.name as sname, x.day as sday,
           to_char(x.starts_at at time zone 'Europe/Amsterdam', 'HH24:MI') as st,
           to_char(x.ends_at at time zone 'Europe/Amsterdam', 'HH24:MI') as et,
           (x.ends_at at time zone 'Europe/Amsterdam')::date > x.day as nd,
           case when x.nkind = 'shift_change_proposed' then to_char(a.starts_at at time zone 'Europe/Amsterdam', 'HH24:MI') end as ws,
           case when x.nkind = 'shift_change_proposed' then to_char(a.ends_at at time zone 'Europe/Amsterdam', 'HH24:MI') end as we,
           case when x.nkind = 'shift_change_proposed' then (a.ends_at at time zone 'Europe/Amsterdam')::date > x.day end as wnd,
           x.starts_at as sort_at
      from x
      join profiles pr on pr.id = x.pid and pr.deleted_at is null
      join projects p on p.id = x.project_id
      left join shift_assignments a on a.id = x.a_id
  ),
  -- The kinds about a project or a job, with the shifts as a list.
  many as (
    select n.id as nid, n.kind as nkind, pr.email,
           case when n.kind = 'shift_added' then 'worker'
                when n.kind = 'planning_confirmed' and b.id is not null then 'worker'
                else 'staff' end as audience,
           p.id as pid, p.name as pname,
           org_display_name(p.org_id) as oname,
           b.id as bid,
           case when n.kind = 'staff_slots_opened' then person_name(m.profile_id) end as person,
           case n.kind
             when 'shift_planned' then (
               select coalesce(jsonb_agg(shift_mail_line(s) order by s.starts_at), '[]')
                 from shift_assignments sa join shifts s on s.id = sa.shift_id
                 join org_members om on om.id = sa.org_member_id
                where s.project_id = p.id and om.profile_id = n.profile_id and sa.state = 'planned'
                  and s.removed_at is null and s.ends_at > now())
             when 'shift_added' then (
               select coalesce(jsonb_agg(shift_mail_line(s) order by s.starts_at), '[]')
                 from shift_assignments sa join shifts s on s.id = sa.shift_id
                where sa.booking_id = b.id and sa.state = 'pending' and s.removed_at is null)
             else '[]'::jsonb
           end as list,
           n.created_at as sort_at
      from notifications n
      join profiles pr on pr.id = n.profile_id and pr.deleted_at is null
      left join bookings b on (n.subject_table = 'bookings' and b.id = n.subject_id)
      left join org_members m on (n.subject_table = 'org_members' and m.id = n.subject_id)
      join projects p on p.id = case when n.subject_table = 'projects' then n.subject_id
                                     when n.subject_table = 'bookings' then b.project_id
                                     else n.detail_id end
     where n.id = any(p_ids)
       and n.kind in ('shift_planned', 'shift_added', 'planning_confirmed', 'staff_slots_opened')
  ), many_job as (
    -- De planning is bevestigd: a zzp'er goes to his job, an employee to his agenda.
    select m.nid, m.nkind, m.email,
           case when m.nkind = 'planning_confirmed' and j.id is not null then 'worker' else m.audience end as audience,
           m.pid, m.pname, m.oname, coalesce(m.bid, j.id) as bid, m.person, m.list, m.sort_at
      from many m
      left join lateral (select b2.id from bookings b2 join notifications n2 on n2.id = m.nid
                          where m.nkind = 'planning_confirmed' and b2.project_id = m.pid
                            and b2.worker_profile_id = n2.profile_id and b2.state = 'accepted'
                          order by b2.created_at limit 1) j on true
  )
  select nid, nkind, email, audience, pid, pname, oname, bid, sname, sday, st, et, nd, ws, we, wnd,
         null::text, null::jsonb
    from one
  union all
  select nid, nkind, email, audience, pid, pname, oname, bid, null, null, null, null, null, null, null, null,
         person, list
    from many_job
  order by 3
$$;

revoke execute on function planning_mail_rows(uuid[]) from public, anon, authenticated;
grant execute on function planning_mail_rows(uuid[]) to service_role;
revoke execute on function shift_mail_line(shifts) from public, anon, authenticated;

-- ------------------------------------------------------------------ 2. the shifts under an invitation
create or replace function booking_shift_lines(p_booking uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(shift_mail_line(s) order by s.starts_at), '[]')
    from shift_assignments sa join shifts s on s.id = sa.shift_id
   where sa.booking_id = p_booking and sa.state in ('pending', 'accepted') and s.removed_at is null
$$;
revoke execute on function booking_shift_lines(uuid) from public, anon, authenticated;
grant execute on function booking_shift_lines(uuid) to service_role;

-- ------------------------------------------------------------------ 3. Herinner on new times
-- As 0046, with one kind before todo: an accepted job with a shift on new times that has not begun and that he
-- has not answered (awaiting_times). The mail shows was and becomes per shift.
drop function if exists remind_booking(uuid, uuid, text);
create function remind_booking(p_actor uuid, p_booking uuid, p_token_hash text,
  out code text, out kind text, out email text, out booking_id uuid, out org_name text, out project_name text,
  out response_deadline timestamptz, out shifts jsonb)
language plpgsql security definer set search_path = public, auth as $$
declare
  b bookings;
  side text;
begin
  select * into b from bookings where id = p_booking for update;
  if b.id is null or not can_manage_bookings_as(p_actor, b.hiring_org_id, b.project_id) then code := 'not_found'; return; end if;
  side := booking_proposal_side(b.id);
  if b.state = 'sent' and side is distinct from 'worker' then
    kind := 'reminder';
  elsif b.state = 'accepted' and b.worker_profile_id is not null
        and exists (select 1 from shift_assignments a join shifts s on s.id = a.shift_id
                     where a.booking_id = b.id and a.state = 'awaiting_times' and s.removed_at is null
                       and s.starts_at > now()) then
    kind := 'times';
  elsif b.state = 'accepted' and side is null and b.worker_profile_id is not null
        and (booking_missing_required(b.id) > 0
             or not exists (select 1 from profile_intakes i where i.profile_id = b.worker_profile_id and i.valid_until >= b.starts_on)) then
    kind := 'todo';
  else
    code := 'conflict'; return;
  end if;
  if booking_reminded_today(b) then code := 'rate_limited'; return; end if;
  perform set_config('kordis.actor_id', p_actor::text, true);

  if kind = 'reminder' then
    if b.response_deadline is not null and b.response_deadline < now() then code := 'conflict'; return; end if;
    email := lower(coalesce((select pr.email from profiles pr where pr.id = b.worker_profile_id), b.invite_email));
    update access_tokens set revoked_at = now()
     where purpose = 'booking_invite' and subject_id = b.id and used_at is null and revoked_at is null;
    insert into access_tokens (purpose, token_hash, subject_id, org_id, email, expires_at, created_by)
    values ('booking_invite', p_token_hash, b.id, b.hiring_org_id, email,
            least((b.starts_on + 1)::timestamptz, now() + make_interval(days => setting_int('link_days_booking'))), p_actor);
  else
    select lower(pr.email) into email from profiles pr where pr.id = b.worker_profile_id;
  end if;
  if kind = 'times' then
    select coalesce(jsonb_agg(shift_mail_line(s) || jsonb_build_object(
             'wasStart', to_char(a.starts_at at time zone 'Europe/Amsterdam', 'HH24:MI'),
             'wasEnd', to_char(a.ends_at at time zone 'Europe/Amsterdam', 'HH24:MI'),
             'wasNextDay', (a.ends_at at time zone 'Europe/Amsterdam')::date > s.day) order by s.starts_at), '[]')
      into shifts
      from shift_assignments a join shifts s on s.id = a.shift_id
     where a.booking_id = b.id and a.state = 'awaiting_times' and s.removed_at is null and s.starts_at > now();
  end if;
  if b.worker_profile_id is not null then
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id, is_deadline)
    values (b.worker_profile_id, b.worker_org_id, 'job_reminder', 'bookings', b.id, kind = 'reminder');
  end if;
  update bookings set reminded_at = now() where id = b.id;
  code := 'ok';
  booking_id := b.id;
  org_name := org_display_name(b.hiring_org_id);
  select pj.name into project_name from projects pj where pj.id = b.project_id;
  response_deadline := b.response_deadline;
end $$;
revoke execute on function remind_booking(uuid, uuid, text) from public, anon, authenticated;
grant execute on function remind_booking(uuid, uuid, text) to service_role;

-- ------------------------------------------------------------------ 4. what send-reminders mails
-- The notifications of Planning that no edge function mails, not mailed yet and at most two days old. The
-- preferences are those of loggedSender, as with every mail of Planning.
create or replace function pending_planning_mails()
returns uuid[] language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(n.id order by n.created_at), '{}')
    from notifications n
   where n.kind = 'staff_slots_opened' and n.emailed_at is null and n.created_at > now() - interval '2 days'
$$;
revoke execute on function pending_planning_mails() from public, anon, authenticated;
grant execute on function pending_planning_mails() to service_role;

-- ------------------------------------------------------------------ 5. who can go on the chosen places (J2 4)
-- The panel Wie: the own people and the network, for whoever plans this project (a project lead too, J2 7). Per
-- person what the planner needs to choose: the roles, the certificates for the chosen roles (only when he may
-- read the passport), whether he can on the chosen shifts (can, busy, unknown; never why), and a job he already
-- has on this project. Never a rate: the internal rate is for the owner on Eigen personeel (J6). The order is
-- the name; Kordis puts nobody on top (J2 8).
create or replace function team_candidates(p_project uuid, p_shifts uuid[], p_roles uuid[])
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  p projects;
  manager boolean;
  first_day date;
  shift_ids uuid[];
begin
  select * into p from projects where id = p_project;
  if not found or not can_manage_project(p_project) or cardinality(p_shifts) > 200 or cardinality(p_roles) > 50 then
    return null;
  end if;
  manager := has_org_role(p.org_id, array['owner', 'planner']::org_role[]);
  select array_agg(s.id), min(s.day) into shift_ids, first_day
    from shifts s where s.id = any(p_shifts) and s.project_id = p.id and s.removed_at is null;
  shift_ids := coalesce(shift_ids, '{}');
  first_day := coalesce(first_day, p.starts_on);

  return jsonb_build_object(
    'staff', (select coalesce(jsonb_agg(x.item order by x.item ->> 'name'), '[]') from (
      select jsonb_build_object(
        'memberId', m.id, 'profileId', m.profile_id, 'name', person_name(m.profile_id),
        'roles', (select coalesce(jsonb_agg(w.name order by w.name), '[]')
                    from member_work_roles mw join work_roles w on w.id = mw.work_role_id
                   where mw.org_member_id = m.id and w.archived_at is null),
        'hasRole', exists (select 1 from member_work_roles mw join project_roles r on r.work_role_id = mw.work_role_id
                            where mw.org_member_id = m.id and r.id = any(p_roles)),
        'certificates', team_certificates(m.profile_id, p_roles, first_day),
        'availability', team_availability(shift_ids, m.profile_id)) as item
        from org_members m
       where m.org_id = p.org_id and m.is_active and m.role = 'employee') x),
    'network', (select coalesce(jsonb_agg(x.item order by x.item ->> 'name'), '[]') from (
      select jsonb_build_object(
        'connectionId', c.id, 'profileId', c.worker_profile_id, 'name', person_name(c.worker_profile_id),
        'businessName', org_display_name(c.worker_org_id),
        'certificates', team_certificates(c.worker_profile_id, p_roles, first_day),
        'availability', team_availability(shift_ids, c.worker_profile_id),
        'job', (select jsonb_build_object('id', b.id, 'state', b.state) from bookings b
                 where b.project_id = p.id and b.worker_profile_id = c.worker_profile_id
                   and b.state in ('draft', 'sent', 'accepted')
                 order by (b.state = 'accepted') desc, b.created_at desc limit 1)) as item
        from connections c
       where c.hiring_org_id = p.org_id and c.state = 'active' and c.worker_profile_id is not null
         and (manager or exists (select 1 from bookings b join project_leads pl on pl.project_id = b.project_id
                                  where b.hiring_org_id = p.org_id and b.worker_profile_id = c.worker_profile_id
                                    and pl.profile_id = auth.uid()))) x));
end $$;

-- ok, missing, or not_shared when the company may not read his passport.
create or replace function team_certificates(p_profile uuid, p_roles uuid[], p_day date)
returns text language sql stable security definer set search_path = public as $$
  select case when not can_read_passport(p_profile) then 'not_shared'
              when exists (select 1 from unnest(p_roles) r where member_missing_required(p_profile, r, p_day)) then 'missing'
              else 'ok' end
$$;

-- Over all chosen shifts: busy when one is busy, can when all can, else unknown (J2 4).
create or replace function team_availability(p_shifts uuid[], p_profile uuid)
returns text language sql stable security definer set search_path = public as $$
  with a as (
    select sa.answer from unnest(p_shifts) s, lateral shift_availability(s, array[p_profile]) sa
  )
  select case when cardinality(p_shifts) = 0 then 'unknown'
              when exists (select 1 from a where answer = 'busy') then 'busy'
              when (select count(*) from a where answer = 'can') = cardinality(p_shifts) then 'can'
              else 'unknown' end
$$;

revoke execute on function team_candidates(uuid, uuid[], uuid[]) from public, anon;
grant execute on function team_candidates(uuid, uuid[], uuid[]) to authenticated;
revoke execute on function team_certificates(uuid, uuid[], date), team_availability(uuid[], uuid) from public, anon, authenticated;
