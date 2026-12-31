-- O.47a Opzet (OMBOUWPLAN C.12 and C.14, ARCHITECTUUR 3.184).
--
-- 1. A shift with the same name and times stands on a day once. save_shift refuses a second one with exists and its id.
--    A change that leaves the day, the name and the times alone always goes through: older projects can hold doubles.
-- 2. add_shifts: one shift on several days in one go, all or nothing.
-- 3. copy_shifts skips what stands there already.
-- 4. recent_shift_names: what you called your shifts before, with the last times.

create function shift_like(p_project uuid, p_day date, p_name text, p_starts time, p_ends time) returns uuid
language plpgsql stable security definer set search_path = public as $$
begin
  return (select s.id from shifts s
           where s.project_id = p_project and s.day = p_day and s.removed_at is null
             and lower(regexp_replace(trim(s.name), '\s+', ' ', 'g')) = lower(regexp_replace(trim(p_name), '\s+', ' ', 'g'))
             and (s.starts_at at time zone 'Europe/Amsterdam')::time = p_starts
             and (s.ends_at at time zone 'Europe/Amsterdam')::time = p_ends
           order by s.created_at, s.id limit 1);
end $$;

do $$
declare
  parts text[][] := array[
    ['save_shift', '  select m.starts_at, m.ends_at into t0, t1 from shift_moments(p_day, p_starts, p_ends) m;',
     '  select m.starts_at, m.ends_at into t0, t1 from shift_moments(p_day, p_starts, p_ends) m;
  -- Two planners who add the same shift at once: the second waits here and then finds it.
  perform 1 from projects where id = p_project for no key update;
  if shift_like(p_project, p_day, p_name, p_starts, p_ends) <> coalesce(p_shift, gen_random_uuid())
     and not exists (select 1 from shifts o where o.id = p_shift and o.day = p_day and o.starts_at = t0 and o.ends_at = t1
                       and lower(trim(o.name)) = lower(trim(p_name))) then
    return jsonb_build_object(''code'', ''exists'', ''shiftId'', shift_like(p_project, p_day, p_name, p_starts, p_ends));
  end if;'],
    ['copy_shifts', '  select * into p from projects where id = proj;', '  select * into p from projects where id = proj for no key update;'],
    ['copy_shifts', '      if d = s.day then continue; end if;',
     '      if d = s.day or shift_like(s.project_id, d, s.name, (s.starts_at at time zone ''Europe/Amsterdam'')::time,
                                 (s.ends_at at time zone ''Europe/Amsterdam'')::time) is not null then continue; end if;']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(parts, 1) loop
    select pg_get_functiondef(p.oid) into strict src from pg_proc p
     where p.pronamespace = 'public'::regnamespace and p.proname = parts[i][1];
    if position(parts[i][2] in src) = 0 then raise exception '% does not contain %', parts[i][1], parts[i][2]; end if;
    execute replace(src, parts[i][2], parts[i][3]);
  end loop;
end $$;

create function add_shifts(p_actor uuid, p_project uuid, p_days date[], p_name text, p_starts time, p_ends time, p_needs jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  d date;
  answer jsonb;
  ids jsonb := '[]';
begin
  if coalesce(cardinality(p_days), 0) not between 1 and 366 or coalesce(jsonb_array_length(p_needs), 0) = 0 then
    return jsonb_build_object('code', 'invalid');
  end if;
  begin
    for d in select distinct x from unnest(p_days) x order by x loop
      answer := save_shift(p_actor, p_project, null, d, p_name, p_starts, p_ends, p_needs);
      -- A day that has it already is passed over: the window said so before.
      if answer ->> 'code' = 'exists' then continue; end if;
      if answer ->> 'code' <> 'ok' then raise exception using errcode = 'KD001'; end if;
      ids := ids || jsonb_build_array(answer ->> 'shiftId');
    end loop;
  exception when sqlstate 'KD001' then
    return answer;
  end;
  if jsonb_array_length(ids) = 0 then return answer; end if;
  return jsonb_build_object('code', 'ok', 'shiftIds', ids, 'notificationIds', '[]'::jsonb);
end $$;

create function recent_shift_names(p_org uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  return (select coalesce(jsonb_agg(jsonb_build_object('name', x.name, 'startsAt', to_char(x.starts_at at time zone 'Europe/Amsterdam', 'HH24:MI'),
                                                       'endsAt', to_char(x.ends_at at time zone 'Europe/Amsterdam', 'HH24:MI')) order by x.created_at desc), '[]')
            from (select * from (select distinct on (lower(trim(s.name))) trim(s.name) as name, s.starts_at, s.ends_at, s.created_at
                                   from shifts s
                                  where s.org_id = p_org and s.removed_at is null and can_manage_project(s.project_id)
                                  order by lower(trim(s.name)), s.created_at desc) l
                   order by l.created_at desc limit 6) x);
end $$;

revoke execute on function shift_like(uuid, date, text, time, time) from public, anon, authenticated;
revoke execute on function add_shifts(uuid, uuid, date[], text, time, time, jsonb) from public, anon, authenticated;
grant execute on function add_shifts(uuid, uuid, date[], text, time, time, jsonb) to service_role;
revoke execute on function recent_shift_names(uuid) from public, anon;
grant execute on function recent_shift_names(uuid) to authenticated;
