-- 0097 Iemand meenemen met shifts (BOUWPLAN P.23, ARCHITECTUUR 3.130).
--
-- A zzp'er A who takes someone along on his job (KE-5, F4 9) now chooses which of his own shifts B comes to. B
-- stands on those shifts of the project in the role A has there, as a job like any other (kind booking): he fills an
-- open place, counts in begroot tegenover gepland and in Planning bevestigen, and his shifts are in his agenda.
--
-- 1. set_booking_shifts: a sub-booking of a chain is set by its own hiring side (owner or planner of A's business),
--    only on shifts where A himself holds a place, in A's role there. The company does not set them.
-- 2. crew_hire_context: the shifts of A on the project, for Persoon inhuren in the chain.
-- 3. project_planning: via, the name of A, on a place of someone A took along.
-- 4. propose_shift_times: B proposes no other days or times; his opdrachtgever is A, not the company (as a zzp'er of
--    a crew supplier, P.13b).
-- 5. clear_assignment: the company may take B off a shift, also his last one: the shift goes off his job (Vervallen),
--    B gets shift_removed and A gets shift_chain_removed. Cancelling the job stays with A.
-- 6. sign_off: when B signs off, the company gets shift_signed_off as now and A gets shift_chain_signed_off.
-- 7. When B says no to new times, shift_times_declined goes to the company under the company's own business (the
--    project's), not under A's.
-- 8. What G3 shows A: the name of B, the project and the shift, and the way to his own job (Mijn mensen).
-- Both new kinds start with shift_, so they are in the group Planning (notification_group). No mail: in the app only.

-- ------------------------------------------------------------------ helpers
-- The job of A above a sub-booking of a chain, or null.
create or replace function chain_parent_of(p_booking uuid)
returns bookings language sql stable security definer set search_path = public as $$
  select pb.* from bookings b join bookings pb on pb.id = b.parent_booking_id
   where b.id = p_booking and b.crew_request_id is null
$$;
revoke execute on function chain_parent_of(uuid) from public, anon, authenticated;

-- ------------------------------------------------------------------ 1. set_booking_shifts
do $patch$
declare
  src text;
begin
  src := pg_get_functiondef('set_booking_shifts(uuid, uuid, jsonb)'::regprocedure);
  if position('  if not found or proj is null or b.project_id <> proj then return jsonb_build_object(''code'', ''not_allowed''); end if;' in src) = 0
     or position('  proj uuid := planning_slots_project(p_actor, p_slots);' in src) = 0 then
    raise exception '0097: set_booking_shifts does not contain the text to patch';
  end if;
  src := replace(src, '  proj uuid := planning_slots_project(p_actor, p_slots);', '  proj uuid;
  parent bookings;');
  src := replace(src,
    '  if not found or proj is null or b.project_id <> proj then return jsonb_build_object(''code'', ''not_allowed''); end if;',
    '  if not found then return jsonb_build_object(''code'', ''not_allowed''); end if;
  parent := chain_parent_of(b.id);
  if parent.id is null then
    proj := planning_slots_project(p_actor, p_slots);
  else
    -- A chain (P.23): owner or planner of the business of A, on shifts where A holds a place, in his role there.
    if not exists (select 1 from org_members m where m.org_id = b.hiring_org_id and m.profile_id = p_actor
                     and m.is_active and m.role in (''owner'', ''planner''))
       or parent.state <> ''accepted'' or parent.project_id <> b.project_id then
      return jsonb_build_object(''code'', ''not_allowed'');
    end if;
    if p_slots is null or jsonb_typeof(p_slots) <> ''array'' or jsonb_array_length(p_slots) not between 1 and 500 then
      return jsonb_build_object(''code'', ''not_allowed'');
    end if;
    if exists (select 1 from jsonb_array_elements(p_slots) y
                where not exists (select 1 from shift_assignments pa join shifts sh on sh.id = pa.shift_id
                                   where pa.booking_id = parent.id and pa.shift_id = (y ->> ''shiftId'')::uuid
                                     and pa.project_role_id = (y ->> ''roleId'')::uuid
                                     and assignment_state(pa) in (''accepted'', ''awaiting_times'')
                                     and sh.removed_at is null)) then
      return jsonb_build_object(''code'', ''not_on_shift'');
    end if;
    proj := b.project_id;
  end if;
  if proj is null or b.project_id <> proj then return jsonb_build_object(''code'', ''not_allowed''); end if;');
  execute src;
end $patch$;

-- ------------------------------------------------------------------ 2. crew_hire_context
do $patch$
declare
  src text;
begin
  src := pg_get_functiondef('crew_hire_context(uuid)'::regprocedure);
  if position('''lending_status'', (select lending_status from organizations where id = b.worker_org_id));' in src) = 0 then
    raise exception '0097: crew_hire_context does not contain the text to patch';
  end if;
  execute replace(src,
    '''lending_status'', (select lending_status from organizations where id = b.worker_org_id));',
    '''lending_status'', (select lending_status from organizations where id = b.worker_org_id),
    -- His own shifts on the project that are still to come, with his role there (P.23).
    ''shifts'', (select coalesce(jsonb_agg(jsonb_build_object(
                   ''shift_id'', s.id, ''role_id'', a.project_role_id, ''day'', s.day, ''name'', s.name,
                   ''starts_at'', assignment_starts(a), ''ends_at'', assignment_ends(a),
                   ''role_name'', (select pr.name from project_roles pr where pr.id = a.project_role_id))
                 order by s.starts_at), ''[]'')
                   from shift_assignments a join shifts s on s.id = a.shift_id
                  where a.booking_id = b.id and assignment_state(a) in (''accepted'', ''awaiting_times'')
                    and s.removed_at is null and s.ends_at > now()));');
end $patch$;

-- ------------------------------------------------------------------ 3. project_planning
do $patch$
declare
  src text;
begin
  src := pg_get_functiondef('project_planning(uuid)'::regprocedure);
  if position('''bookingId'', a.booking_id, ''memberId'', a.org_member_id,' in src) = 0 then
    raise exception '0097: project_planning does not contain the text to patch';
  end if;
  execute replace(src, '''bookingId'', a.booking_id, ''memberId'', a.org_member_id,',
    '''bookingId'', a.booking_id, ''memberId'', a.org_member_id,
                          ''via'', case when a.kind = ''booking'' then person_name((chain_parent_of(a.booking_id)).worker_profile_id) end,');
end $patch$;

-- ------------------------------------------------------------------ 4. propose_shift_times
do $patch$
declare
  src text;
begin
  src := pg_get_functiondef('propose_shift_times(uuid, uuid, jsonb)'::regprocedure);
  if position('  if b.worker_profile_id = p_actor then v_side := ''worker'';' in src) = 0 then
    raise exception '0097: propose_shift_times does not contain the text to patch';
  end if;
  execute replace(src, '  if b.worker_profile_id = p_actor then v_side := ''worker'';',
    '  -- Someone taken along proposes nothing to the company (P.23).
  if b.worker_profile_id = p_actor and (chain_parent_of(b.id)).id is not null then
    return jsonb_build_object(''code'', ''not_allowed'');
  end if;
  if b.worker_profile_id = p_actor then v_side := ''worker'';');
end $patch$;

-- ------------------------------------------------------------------ 5. clear_assignment
do $patch$
declare
  src text;
begin
  src := pg_get_functiondef('clear_assignment(uuid, uuid)'::regprocedure);
  if position('  if a.kind = ''booking'' and slot_holds(assignment_state(a))' in src) = 0
     or position('                       ''shift_removed'', ''shifts'', s.id, null);' in src) = 0 then
    raise exception '0097: clear_assignment does not contain the text to patch';
  end if;
  src := replace(src, '  if a.kind = ''booking'' and slot_holds(assignment_state(a))',
    '  -- Someone taken along: his last shift too; cancelling his job stays with A (P.23).
  if a.kind = ''booking'' and (chain_parent_of(a.booking_id)).id is null and slot_holds(assignment_state(a))');
  src := replace(src, '                       ''shift_removed'', ''shifts'', s.id, null);',
    '                       ''shift_removed'', ''shifts'', s.id, null);
    if a.kind = ''booking'' and (chain_parent_of(a.booking_id)).id is not null then
      ids := ids || notify_many(array[(chain_parent_of(a.booking_id)).worker_profile_id],
                                (select b.hiring_org_id from bookings b where b.id = a.booking_id),
                                ''shift_chain_removed'', ''bookings'', a.booking_id, s.id);
    end if;');
  execute src;
end $patch$;

-- ------------------------------------------------------------------ 6. sign_off
do $patch$
declare
  src text;
begin
  src := pg_get_functiondef('sign_off(uuid, uuid[])'::regprocedure);
  if position('      select * into s from shifts where id = a.shift_id;' in src) = 0 then
    raise exception '0097: sign_off does not contain the text to patch';
  end if;
  execute replace(src, '      select * into s from shifts where id = a.shift_id;',
    '      select * into s from shifts where id = a.shift_id;
      if a.kind = ''booking'' and (chain_parent_of(a.booking_id)).id is not null then
        ids := ids || notify_many(array[(chain_parent_of(a.booking_id)).worker_profile_id],
                                  (select b.hiring_org_id from bookings b where b.id = a.booking_id),
                                  ''shift_chain_signed_off'', ''bookings'', a.booking_id, s.id);
      end if;');
end $patch$;

-- ------------------------------------------------------------------ 7. shift_times_declined under the project's business
do $patch$
declare
  src text;
  fn text;
begin
  foreach fn in array array['answer_booking_shifts_without_crew', 'answer_shift_change_without_crew'] loop
    select pg_get_functiondef(p.oid) into src from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.proname = fn;
    if src is null or position('planning_recipients(b.project_id)), b.hiring_org_id, ''shift_times_declined''' in src) = 0 then
      raise exception '0097: % does not contain the text to patch', fn;
    end if;
    execute replace(src, 'planning_recipients(b.project_id)), b.hiring_org_id, ''shift_times_declined''',
      'planning_recipients(b.project_id)), (select pj.org_id from projects pj where pj.id = b.project_id), ''shift_times_declined''');
  end loop;
end $patch$;

-- ------------------------------------------------------------------ 8. what G3 shows A
do $patch$
declare
  src text;
begin
  src := pg_get_functiondef('notification_item_planning(notifications)'::regprocedure);
  if position('      elsif supplier then
        target := jsonb_build_object(''side'', ''supplier'', ''crewRequestId'', b.crew_request_id);' in src) = 0 then
    raise exception '0097: notification_item_planning does not contain the text to patch';
  end if;
  execute replace(src, '      elsif supplier then
        target := jsonb_build_object(''side'', ''supplier'', ''crewRequestId'', b.crew_request_id);',
    '      elsif n.kind like ''shift\_chain\_%'' then
        -- To A, about someone he took along: to his own job, where Mijn mensen is (P.23).
        target := jsonb_build_object(''side'', ''worker'', ''bookingId'', b.parent_booking_id);
      elsif supplier then
        target := jsonb_build_object(''side'', ''supplier'', ''crewRequestId'', b.crew_request_id);');
end $patch$;

-- ------------------------------------------------------------------ 9. F4 knows a job of someone taken along
-- No other days or times to propose (4): job_view says so, as crewRequestId does for a crew job.
create or replace function job_view(b bookings, p_worker uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select job_view_without_crew(b, p_worker)
         || jsonb_build_object('crewRequestId', b.crew_request_id,
                               'takenAlong', b.parent_booking_id is not null and b.crew_request_id is null)
$$;
