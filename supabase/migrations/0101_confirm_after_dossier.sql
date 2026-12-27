-- 0101 De planning in vier stappen (BOUWPLAN P.24, ARCHITECTUUR 3.134).
--
-- 1. booking_dossier_done: the dossier of a job is afgerond, the planner saw the outcome (a draft with an outcome, or
--    locked). For someone a zzp'er took along (KE-5), the dossier of that zzp'er counts.
-- 2. confirm_planning confirms only who is ready: own staff, crew via a supplier, and a job whose dossier is afgerond.
--    It answers how many wait on their dossier. Planning bevestigen again confirms them once their dossier is afgerond.
-- 3. project_planning: per person waitingDossier.
-- 4. add_crew_slots: Plekken bijvragen in an open crew request. The supplier sees the new places in the same request,
--    which goes back to Te beantwoorden, and gets crew_request_more (detail_id: who asked) with a mail.

-- ------------------------------------------------------------------ 1. booking_dossier_done
create or replace function booking_dossier_done(p_booking uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from dossiers d
     where d.booking_id = coalesce((chain_parent_of(p_booking)).id, p_booking)
       and d.state <> 'withdrawn' and d.outcome is not null)
$$;
revoke execute on function booking_dossier_done(uuid) from public, anon, authenticated;

-- Whether a place waits on its dossier before it can be confirmed.
create or replace function assignment_waits_dossier(a shift_assignments)
returns boolean language sql stable security definer set search_path = public as $$
  select a.kind = 'booking' and slot_holds(assignment_state(a))
     and assignment_state(a) not in ('invited', 'requested')
     and not booking_dossier_done(a.booking_id)
$$;
revoke execute on function assignment_waits_dossier(shift_assignments) from public, anon, authenticated;

-- ------------------------------------------------------------------ 2. confirm_planning
create or replace function confirm_planning(p_actor uuid, p_project uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  p projects;
  ids uuid[] := '{}';
  r record;
  waiting int;
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into p from projects where id = p_project for update;
  if not found or not can_plan_as(p_actor, p_project) then return jsonb_build_object('code', 'not_allowed'); end if;
  if not planning_open(p_project) then return jsonb_build_object('code', 'closed'); end if;
  update projects set planning_confirmed_at = now(), planning_confirmed_by = p_actor where id = p.id;
  update shift_assignments sa set confirmed_at = now()
    from shifts s where s.id = sa.shift_id and s.project_id = p.id
     and slot_holds(assignment_state(sa)) and assignment_state(sa) not in ('invited', 'requested')
     and not assignment_waits_dossier(sa);
  select count(distinct sa.booking_id) into waiting
    from shift_assignments sa join shifts s on s.id = sa.shift_id
   where s.project_id = p.id and s.removed_at is null and assignment_waits_dossier(sa);
  for r in select distinct assignment_profile(sa) as who,
                  case when sa.kind = 'booking' then (select b.worker_org_id from bookings b where b.id = sa.booking_id) else p.org_id end as org
             from shift_assignments sa join shifts s on s.id = sa.shift_id
            where s.project_id = p.id and sa.confirmed_at is not null and sa.kind <> 'crew'
              and slot_holds(assignment_state(sa)) and not assignment_waits_dossier(sa) loop
    ids := ids || notify_many(array[r.who], r.org, 'planning_confirmed', 'projects', p.id, null);
  end loop;
  return jsonb_build_object('code', 'ok', 'waitingDossier', waiting, 'notificationIds', to_jsonb(ids));
end $$;

-- ------------------------------------------------------------------ 3. project_planning
do $patch$
declare
  src text;
  anchor text := '''clash'', case when slot_holds(assignment_state(a)) then assignment_clash(a) end) as item';
begin
  src := pg_get_functiondef('project_planning(uuid)'::regprocedure);
  if position(anchor in src) = 0 then
    raise exception '0101: project_planning does not contain the text to patch';
  end if;
  src := replace(src, anchor,
    '''waitingDossier'', assignment_waits_dossier(a) and a.confirmed_at is null,' || chr(10) || '                          ' || anchor);
  execute src;
end $patch$;

-- ------------------------------------------------------------------ 4. add_crew_slots
create or replace function add_crew_slots(p_actor uuid, p_request uuid, p_slots jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  r crew_requests;
  sc supplier_connections;
  x jsonb;
  sh shifts;
  rate crew_agreement_rates;
  slot uuid;
  i int;
  made int := 0;
  ids uuid[];
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into r from crew_requests where id = p_request for update;
  if not found or not is_org_manager_as(p_actor, r.hiring_org_id) then return jsonb_build_object('code', 'not_allowed'); end if;
  if r.state not in ('new', 'viewed', 'assigned') then return jsonb_build_object('code', 'closed'); end if;
  if planning_slots_project(p_actor, p_slots) is distinct from r.project_id then return jsonb_build_object('code', 'not_allowed'); end if;
  if not planning_open(r.project_id) then return jsonb_build_object('code', 'closed'); end if;
  select * into sc from supplier_connections where id = r.supplier_connection_id;
  if sc.state <> 'active' then return jsonb_build_object('code', 'not_active'); end if;
  if not crew_supply_open(sc.supplier_org_id) then return jsonb_build_object('code', 'supplier_closed'); end if;
  if jsonb_array_length(coalesce(p_slots, '[]')) = 0
     or exists (select 1 from jsonb_array_elements(p_slots) y
                 where coalesce((y ->> 'count')::int, 0) not between 1 and 100
                    or (select s.starts_at <= now() from shifts s where s.id = (y ->> 'shiftId')::uuid))
     or (select sum((y ->> 'count')::int) from jsonb_array_elements(p_slots) y)
        + (select count(*) from crew_request_slots s where s.crew_request_id = r.id) > 500 then
    return jsonb_build_object('code', 'invalid');
  end if;
  for x in select * from jsonb_array_elements(p_slots) loop
    select * into sh from shifts where id = (x ->> 'shiftId')::uuid;
    select cr.* into rate from crew_agreement_rates cr join project_roles pr on pr.work_role_id = cr.work_role_id
     where pr.id = (x ->> 'roleId')::uuid and cr.agreement_id = (crew_agreement_on(sc.id, sh.day)).id;
    for i in 1 .. (x ->> 'count')::int loop
      insert into crew_request_slots (crew_request_id, shift_id, project_role_id, rate_cents, rate_unit, hours_per_day)
      values (r.id, sh.id, (x ->> 'roleId')::uuid, rate.rate_cents, rate.rate_unit, rate.hours_per_day)
      returning id into slot;
      insert into shift_assignments (shift_id, project_role_id, kind, crew_request_slot_id, state, created_by)
      values (sh.id, (x ->> 'roleId')::uuid, 'crew', slot, 'requested', p_actor);
      made := made + 1;
    end loop;
    rate := null;
  end loop;
  -- Back to Te beantwoorden: there are open places again.
  update crew_requests set state = case when state = 'assigned' then 'viewed'::crew_request_state else state end,
         updated_at = now()
   where id = r.id;
  ids := notify_many(org_managers(sc.supplier_org_id), sc.supplier_org_id, 'crew_request_more', 'crew_requests', r.id, p_actor);
  return jsonb_build_object('code', 'ok', 'requestId', r.id, 'slots', made, 'notificationIds', to_jsonb(ids));
end $$;
revoke execute on function add_crew_slots(uuid, uuid, jsonb) from public, anon, authenticated;
grant execute on function add_crew_slots(uuid, uuid, jsonb) to service_role;

-- The mail of crew_request_more: who asked is the detail.
do $patch$
declare
  src text;
  a1 text := 'and n.kind in (''crew_request_received'', ';
  a2 text := 'case when x.kind = ''crew_request_received'' then person_name(r.sent_by) end';
begin
  src := pg_get_functiondef('crew_request_mail_rows_without_jobs(uuid[])'::regprocedure);
  if position(a1 in src) = 0 or position(a2 in src) = 0 then
    raise exception '0101: crew_request_mail_rows does not contain the text to patch';
  end if;
  src := replace(src, a1, 'and n.kind in (''crew_request_received'', ''crew_request_more'', ');
  src := replace(src, a2, 'case when x.kind = ''crew_request_received'' then person_name(r.sent_by)'
                          || ' when x.kind = ''crew_request_more'' then person_name(x.detail_id) end');
  execute src;
end $patch$;
