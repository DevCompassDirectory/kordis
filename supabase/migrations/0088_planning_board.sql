-- P.15 Het planbord (J5): wie waar staat in een week, over alle projecten van een bedrijf. Alleen lezen: het bord
-- verandert niets (J5 4). Voor eigenaar en planner, hooguit 31 dagen. Per plek wie erop staat met de stand en de
-- botsing, zoals project_planning het voor een project geeft; nooit een prijs, een tarief of de stand van een dossier.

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
                        'inquired', (select coalesce(sum(ii.slot_count), 0) from inquiry_items ii join inquiries i on i.id = ii.inquiry_id
                                      where ii.shift_id = s.id and ii.project_role_id = sn.project_role_id and i.state = 'sent'
                                        and not exists (select 1 from inquiry_responses ir where ir.inquiry_item_id = ii.id
                                                          and ir.outcome = 'assigned'))
                      ) order by sn.project_role_id), '[]'::jsonb) from shift_needs sn where sn.shift_id = s.id),
           'people', (select coalesce(jsonb_agg(x.item order by x.item ->> 'name'), '[]'::jsonb) from (
                        select jsonb_build_object(
                          'id', a.id, 'kind', a.kind, 'roleId', a.project_role_id, 'state', assignment_state(a),
                          -- One row per person on the board: an own person by his membership, a zzp'er by his
                          -- account or his job, crew by its name (the company never learns more about crew, J12).
                          'personKey', case a.kind
                                         when 'employee' then 'm:' || a.org_member_id
                                         when 'booking' then 'b:' || coalesce(assignment_profile(a)::text, a.booking_id::text)
                                         else 'c:' || coalesce(crew_assignment_name(a.crew_request_slot_id), a.id::text) end,
                          'name', case when a.kind = 'crew' then crew_assignment_name(a.crew_request_slot_id)
                                       else coalesce(person_name(assignment_profile(a)),
                                                     (select b.invite_name from bookings b where b.id = a.booking_id)) end,
                          'clash', case when a.kind <> 'crew' and slot_holds(assignment_state(a)) then assignment_clash(a) end) as item
                          from shift_assignments a
                         where a.shift_id = s.id and assignment_state(a) is not null
                           and assignment_state(a) is distinct from 'removed') x)
         ) order by s.starts_at), '[]'::jsonb) into shifts_out
    from shifts s
    join projects p on p.id = s.project_id
   where p.org_id = p_org and p.archived_at is null and s.removed_at is null
     and s.day between p_from and p_to;

  -- The own people, also who stands nowhere this week, so the planner sees who can still (J5 3).
  select coalesce(jsonb_agg(jsonb_build_object('key', 'm:' || m.id, 'name', person_name(m.profile_id))
                            order by person_name(m.profile_id)), '[]'::jsonb) into members_out
    from org_members m
   where m.org_id = p_org and m.is_active and m.role <> 'crew';

  return jsonb_build_object('from', p_from, 'to', p_to,
                            'projects', projects_out, 'shifts', shifts_out, 'members', members_out);
end $$;
revoke execute on function planning_board(uuid, date, date) from public, anon;
grant execute on function planning_board(uuid, date, date) to authenticated;
