-- O.58 Het Planbord zoals de proef (proef/bedrijf/planbord.html, ARCHITECTUUR 3.122 en 3.205).
--
-- planning_board gets four things, and keeps all it gave:
-- 1. At a place of crew the supplier: supplierId and supplierName, and supplierSelf when the supplier stands on it
--    himself (the owner of the supplier). So the board groups crew as Via {leverancier}, with the supplier on top as
--    met mensen. The company learns nothing more about crew than the name it already sees (J12).
--    A crew person is one row per supplier and name: 'c:' || supplier || ':' || name.
-- 2. At an own member his access (role): Projectleider or Medewerker under his name.
-- 3. At every place confirmedAt: vast is a place the planner made firm, as in Inplannen (3.197).
-- 4. At an own member the days of the week he is busy (busy): his own agenda (calendar_busy over the whole day in
--    Dutch time) or a day he blocked (availability_blocks). The board says kan only on a day without a shift that is
--    not busy; a busy day stays empty, without a reason (J5 8).
-- The whole function is written again, as 0108 patched it by text: no more patches on top.

create or replace function planning_board(p_org uuid, p_from date, p_to date)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  projects_out jsonb;
  shifts_out jsonb;
  members_out jsonb;
begin
  if auth.uid() is null or p_from is null or p_to is null or p_to < p_from or p_to - p_from > 30
     or not has_org_role(p_org, array['owner', 'planner']::org_role[]) then
    return null;
  end if;

  -- The projects of the week, without the archived ones. A project without shifts at all says Nog geen dagen.
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', p.id, 'name', p.name, 'city', p.city, 'startsOn', p.starts_on, 'endsOn', p.ends_on,
           'hasShifts', exists (select 1 from shifts s where s.project_id = p.id and s.removed_at is null),
           'roles', (select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'name', r.name) order by r.name), '[]'::jsonb)
                       from project_roles r where r.project_id = p.id and r.archived_at is null))
         order by p.starts_on, p.name), '[]'::jsonb) into projects_out
    from projects p
   where p.org_id = p_org and p.archived_at is null
     and p.starts_on <= p_to and p.ends_on >= p_from;

  -- The shifts of those projects in the week, with who stands on each place. The same fields as project_planning.
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', s.id, 'projectId', s.project_id, 'day', s.day, 'name', s.name,
           'startsAt', s.starts_at, 'endsAt', s.ends_at,
           'needs', (select coalesce(jsonb_agg(jsonb_build_object(
                        'roleId', sn.project_role_id, 'count', sn.headcount,
                        'asked', place_asked(s.id, sn.project_role_id), 'yes', place_yes(s.id, sn.project_role_id)
                      ) order by sn.project_role_id), '[]'::jsonb) from shift_needs sn where sn.shift_id = s.id),
           'people', (select coalesce(jsonb_agg(x.item order by x.item ->> 'name'), '[]'::jsonb) from (
                        select jsonb_build_object(
                          'id', a.id, 'kind', a.kind, 'roleId', a.project_role_id, 'state', assignment_state(a),
                          'confirmedAt', a.confirmed_at,
                          -- The own times of this place, which can differ from the shift: the board reads clashes
                          -- and cells from the person's own times, as assignment_clash does.
                          'startsAt', assignment_starts(a), 'endsAt', assignment_ends(a),
                          -- One row per person on the board: an own person by his membership, a zzp'er by his
                          -- account or his job, crew by its supplier and its name (the company never learns more
                          -- about crew, J12).
                          'personKey', case a.kind
                                         when 'employee' then 'm:' || a.org_member_id
                                         when 'booking' then 'b:' || coalesce(assignment_profile(a)::text, a.booking_id::text)
                                         else 'c:' || coalesce(q.supplier_org_id::text, '') || ':'
                                                   || coalesce(crew_assignment_name(a.crew_request_slot_id), a.id::text) end,
                          'name', case when a.kind = 'crew' then crew_assignment_name(a.crew_request_slot_id)
                                       else coalesce(person_name(assignment_profile(a)),
                                                     (select b.invite_name from bookings b where b.id = a.booking_id)) end,
                          'supplierId', q.supplier_org_id,
                          'supplierName', case when q.supplier_org_id is not null then org_display_name(q.supplier_org_id) end,
                          'supplierSelf', case when a.kind = 'crew' then coalesce(
                                            (select m.role = 'owner' from org_members m
                                              where cs.state = 'member' and m.id = cs.org_member_id), false) end,
                          'clash', case when a.kind <> 'crew' and slot_holds(assignment_state(a)) then assignment_clash(a) end) as item
                          from shift_assignments a
                          left join crew_request_slots cs on cs.id = a.crew_request_slot_id
                          left join crew_requests q on q.id = cs.crew_request_id
                         where a.shift_id = s.id and assignment_state(a) is not null and (a.kind <> 'crew' or a.chosen_at is not null)
                           and assignment_state(a) is distinct from 'removed') x)
         ) order by s.starts_at), '[]'::jsonb) into shifts_out
    from shifts s
    join projects p on p.id = s.project_id
   where p.org_id = p_org and p.archived_at is null and s.removed_at is null
     and s.day between p_from and p_to;

  -- The own people, also who stands nowhere this week, so the planner sees who can still (J5 3). With his access
  -- and the days he is busy, without why: in his own agenda, a day he blocked, or a place at another company.
  select coalesce(jsonb_agg(jsonb_build_object(
           'key', 'm:' || m.id, 'name', person_name(m.profile_id), 'role', m.role,
           'busy', (select coalesce(jsonb_agg(d.day order by d.day), '[]'::jsonb)
                      from (select g::date as day from generate_series(p_from, p_to, interval '1 day') g) d
                     where m.profile_id is not null
                       and (calendar_busy(m.profile_id, (d.day::timestamp) at time zone 'Europe/Amsterdam',
                                          ((d.day + 1)::timestamp) at time zone 'Europe/Amsterdam')
                            or exists (select 1 from availability_blocks ab
                                        where ab.profile_id = m.profile_id and d.day between ab.starts_on and ab.ends_on)
                            -- A place at another company that day counts as busy too, as assignment_clash reads it.
                            or exists (select 1 from shift_assignments o join shifts os on os.id = o.shift_id
                                        where os.org_id <> p_org and os.removed_at is null
                                          and os.day between d.day - 1 and d.day
                                          and assignment_profile(o) = m.profile_id
                                          and slot_holds(assignment_state(o))
                                          and assignment_starts(o) < ((d.day + 1)::timestamp) at time zone 'Europe/Amsterdam'
                                          and assignment_ends(o) > (d.day::timestamp) at time zone 'Europe/Amsterdam'))))
         order by person_name(m.profile_id)), '[]'::jsonb) into members_out
    from org_members m
   where m.org_id = p_org and m.is_active and m.role <> 'crew';

  return jsonb_build_object('from', p_from, 'to', p_to,
                            'projects', projects_out, 'shifts', shifts_out, 'members', members_out);
end $$;

revoke execute on function planning_board(uuid, date, date) from public, anon;
grant execute on function planning_board(uuid, date, date) to authenticated;
