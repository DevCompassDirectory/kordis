-- P.21 Een dag toevoegen in een voorstel (PL-4, D2, F4, J2). The zzp'er proposes a day he misses, with times. It is
-- a line without a shift: the day becomes a shift only when the company says Akkoord, with the name of his role, one
-- place for his role, and him on it. Only inside the period of his job (ARCHITECTUUR 3.128).

alter table shift_proposal_lines alter column shift_id drop not null;
alter table shift_proposal_lines add column if not exists day date;
do $$
declare c record;
begin
  for c in select conname from pg_constraint
            where conrelid = 'public.shift_proposal_lines'::regclass and contype = 'c' loop
    execute format('alter table shift_proposal_lines drop constraint %I', c.conname);
  end loop;
end $$;
alter table shift_proposal_lines
  add constraint shift_proposal_lines_kind check (kind in ('times', 'cannot', 'extra', 'day')),
  add constraint shift_proposal_lines_times check ((kind in ('times', 'day')) = (starts_at is not null and ends_at is not null)),
  add constraint shift_proposal_lines_span check (ends_at is null or (ends_at > starts_at and ends_at <= starts_at + interval '24 hours')),
  add constraint shift_proposal_lines_assignment check ((kind in ('extra', 'day')) = (assignment_id is null)),
  add constraint shift_proposal_lines_shift check ((kind = 'day') = (shift_id is null)),
  add constraint shift_proposal_lines_day check ((kind = 'day') = (day is not null)
                                                 and (day is null or (starts_at at time zone 'Europe/Amsterdam')::date = day));

-- A proposal: a day line too, inside his job.
create or replace function propose_shift_times(p_actor uuid, p_booking uuid, p_lines jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  b bookings;
  v_side text;
  prop uuid;
  x jsonb;
  a shift_assignments;
  ids uuid[] := '{}';
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into b from bookings where id = p_booking for update;
  if not found or b.state not in ('sent', 'accepted') then return jsonb_build_object('code', 'not_allowed'); end if;
  if b.worker_profile_id = p_actor then v_side := 'worker';
  elsif can_manage_bookings_as(p_actor, b.hiring_org_id, b.project_id) then v_side := 'hiring_org';
  else return jsonb_build_object('code', 'not_allowed'); end if;
  if not planning_open(b.project_id) then return jsonb_build_object('code', 'closed'); end if;
  if p_lines is null or jsonb_typeof(p_lines) <> 'array' or jsonb_array_length(p_lines) not between 1 and 200 then
    return jsonb_build_object('code', 'invalid');
  end if;
  if exists (select 1 from shift_proposals where booking_id = b.id and shift_proposals.side = v_side and state = 'open') then
    return jsonb_build_object('code', 'open_proposal');
  end if;
  insert into shift_proposals (booking_id, side, proposed_by) values (b.id, v_side, p_actor) returning id into prop;
  for x in select * from jsonb_array_elements(p_lines) loop
    select * into a from shift_assignments where booking_id = b.id and shift_id = (x ->> 'shiftId')::uuid;
    begin
      if x ->> 'kind' = 'day' then
        -- A day he misses (P.21): only from him, inside the period of his job, on that day.
        if v_side <> 'worker' or (x ->> 'day')::date not between b.starts_on and b.ends_on
           or ((x ->> 'starts')::timestamptz at time zone 'Europe/Amsterdam')::date <> (x ->> 'day')::date then
          raise exception 'invalid';
        end if;
        insert into shift_proposal_lines (proposal_id, kind, day, starts_at, ends_at)
        values (prop, 'day', (x ->> 'day')::date, (x ->> 'starts')::timestamptz, (x ->> 'ends')::timestamptz);
      elsif x ->> 'kind' = 'extra' then
        if v_side <> 'worker' or a.id is not null
           or not exists (select 1 from shifts s join shift_needs sn on sn.shift_id = s.id
                            join booking_roles br on br.project_role_id = sn.project_role_id and br.booking_id = b.id
                           where s.id = (x ->> 'shiftId')::uuid and s.project_id = b.project_id) then
          raise exception 'invalid';
        end if;
        insert into shift_proposal_lines (proposal_id, shift_id, kind) values (prop, (x ->> 'shiftId')::uuid, 'extra');
      elsif x ->> 'kind' in ('times', 'cannot') then
        if a.id is null or a.state in ('declined', 'signed_off') or (x ->> 'kind' = 'cannot' and v_side <> 'worker') then
          raise exception 'invalid';
        end if;
        insert into shift_proposal_lines (proposal_id, shift_id, assignment_id, kind, starts_at, ends_at)
        values (prop, a.shift_id, a.id, x ->> 'kind',
                case when x ->> 'kind' = 'times' then (x ->> 'starts')::timestamptz end,
                case when x ->> 'kind' = 'times' then (x ->> 'ends')::timestamptz end);
      else
        raise exception 'invalid';
      end if;
    exception when others then
      delete from shift_proposals where id = prop;
      return jsonb_build_object('code', 'invalid');
    end;
    a := null;
  end loop;
  if v_side = 'worker' then
    ids := notify_many(array(select planning_recipients(b.project_id)), b.hiring_org_id, 'shift_proposal', 'bookings', b.id, prop);
  else
    update shift_assignments sa set state = 'awaiting_times',
           starts_at = coalesce(sa.starts_at, (select s.starts_at from shifts s where s.id = sa.shift_id)),
           ends_at = coalesce(sa.ends_at, (select s.ends_at from shifts s where s.id = sa.shift_id)), updated_at = now()
     where sa.id in (select assignment_id from shift_proposal_lines where proposal_id = prop) and sa.state = 'accepted';
    ids := notify_many(array[b.worker_profile_id], b.worker_org_id, 'shift_proposal_to_worker', 'bookings', b.id, prop);
  end if;
  return jsonb_build_object('code', 'ok', 'proposalId', prop, 'notificationIds', to_jsonb(ids));
end $$;

-- The answer: Akkoord on a day makes the shift.
create or replace function respond_to_shift_proposal(p_actor uuid, p_proposal uuid, p_accept boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  sp shift_proposals;
  b bookings;
  l shift_proposal_lines;
  ids uuid[] := '{}';
  v_role uuid;
  v_shift uuid;
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into sp from shift_proposals where id = p_proposal for update;
  if not found or sp.state <> 'open' or p_accept is null then return jsonb_build_object('code', 'not_allowed'); end if;
  select * into b from bookings where id = sp.booking_id for update;
  if (sp.side = 'worker' and not can_manage_bookings_as(p_actor, b.hiring_org_id, b.project_id))
     or (sp.side = 'hiring_org' and b.worker_profile_id is distinct from p_actor) then
    return jsonb_build_object('code', 'not_allowed');
  end if;
  update shift_proposals set state = case when p_accept then 'accepted' else 'declined' end,
         answered_by = p_actor, answered_at = now() where id = sp.id;
  for l in select * from shift_proposal_lines where proposal_id = sp.id loop
    if p_accept and l.kind = 'times' then
      update shift_assignments sa
         set state = case when sa.state = 'pending' then 'pending' else 'accepted' end,
             starts_at = case when l.starts_at = s.starts_at and l.ends_at = s.ends_at then null else l.starts_at end,
             ends_at = case when l.starts_at = s.starts_at and l.ends_at = s.ends_at then null else l.ends_at end,
             updated_at = now()
        from shifts s where s.id = sa.shift_id and sa.id = l.assignment_id;
    elsif p_accept and l.kind = 'cannot' then
      update shift_assignments set state = 'declined', updated_at = now() where id = l.assignment_id;
    elsif p_accept and l.kind = 'extra' then
      insert into shift_assignments (shift_id, project_role_id, kind, booking_id, state, created_by)
      select l.shift_id, (select sn.project_role_id from shift_needs sn join booking_roles br
                            on br.project_role_id = sn.project_role_id and br.booking_id = b.id
                           where sn.shift_id = l.shift_id order by sn.project_role_id limit 1),
             'booking', b.id, case when b.state = 'accepted' then 'accepted' else 'pending' end, p_actor
      on conflict (shift_id, booking_id) where booking_id is not null do nothing;
    elsif p_accept and l.kind = 'day' then
      -- The day becomes a shift only now: his role's name, one place for his role, and he is on it.
      select br.project_role_id into v_role from booking_roles br join project_roles r on r.id = br.project_role_id
       where br.booking_id = b.id order by r.name, r.id limit 1;
      insert into shifts (project_id, org_id, day, name, starts_at, ends_at, created_by)
      select b.project_id, b.hiring_org_id, l.day, left(r.name, 80), l.starts_at, l.ends_at, p_actor
        from project_roles r where r.id = v_role
      returning id into v_shift;
      insert into shift_needs (shift_id, project_role_id, headcount) values (v_shift, v_role, 1);
      insert into shift_assignments (shift_id, project_role_id, kind, booking_id, state, created_by)
      values (v_shift, v_role, 'booking', b.id, case when b.state = 'accepted' then 'accepted' else 'pending' end, p_actor);
    elsif not p_accept and sp.side = 'hiring_org' then
      update shift_assignments set state = 'declined', updated_at = now()
       where id = l.assignment_id and state = 'awaiting_times';
    end if;
  end loop;
  if sp.side = 'worker' then
    ids := notify_many(array[b.worker_profile_id], b.worker_org_id,
                       case when p_accept then 'shift_proposal_accepted' else 'shift_proposal_declined' end, 'bookings', b.id, sp.id);
  else
    ids := notify_many(array(select planning_recipients(b.project_id)), b.hiring_org_id,
                       case when p_accept then 'shift_proposal_accepted' else 'shift_times_declined' end, 'bookings', b.id, sp.id);
  end if;
  return jsonb_build_object('code', 'ok', 'notificationIds', to_jsonb(ids));
end $$;

-- The open proposals, a day without a shift included, each line with its own id.
create or replace function booking_shift_proposals(p_booking uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', sp.id, 'side', sp.side, 'createdAt', sp.created_at,
           'lines', (select coalesce(jsonb_agg(jsonb_build_object(
                        'lineId', l.id, 'shiftId', s.id, 'name', s.name, 'day', coalesce(s.day, l.day), 'kind', l.kind,
                        'askedStartsAt', coalesce(a.starts_at, s.starts_at), 'askedEndsAt', coalesce(a.ends_at, s.ends_at),
                        'startsAt', l.starts_at, 'endsAt', l.ends_at) order by coalesce(s.starts_at, l.starts_at)), '[]')
                       from shift_proposal_lines l left join shifts s on s.id = l.shift_id
                       left join shift_assignments a on a.id = l.assignment_id
                      where l.proposal_id = sp.id)) order by sp.created_at), '[]')
    from shift_proposals sp where sp.booking_id = p_booking and sp.state = 'open'
$$;
revoke execute on function booking_shift_proposals(uuid) from public, anon, authenticated;
