-- D.7c Het Startpunt met cijfers (E1, ARCHITECTUUR 3.118). Pascal besloot op 26-12 dat het Startpunt naast de
-- lijst ook cijfers toont, zoals docs/ontwerp/proef-startpunt.html. Een aanroep geeft alles wat geen regel van
-- start_items is: de vier cijfers, de bezetting per week, de komende projecten en de plek die het eerst aandacht
-- vraagt. Dezelfde telling als Inhuur (J2 3): bezet zonder te veel, gevraagd zonder meer dan wat nog open is.
-- Owner en planner zien het hele bedrijf, een projectleider zijn eigen projecten, een medewerker niets (null).
-- Nooit een prijs en nooit een uitkomst.

create or replace function start_figures(p_org uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  v_role org_role;
  v_today date := (now() at time zone 'Europe/Amsterdam')::date;
  v_week date := date_trunc('week', (now() at time zone 'Europe/Amsterdam'))::date;
begin
  select m.role into v_role
    from org_members m join organizations o on o.id = m.org_id
   where m.org_id = p_org and m.profile_id = me and m.is_active and o.kind = 'company';
  if v_role is null or v_role not in ('owner', 'planner', 'project_lead') then
    return null;
  end if;

  return (
    with pj as (
      select p.* from projects p
       where p.org_id = p_org and p.archived_at is null and p.ends_on >= v_today
         and can_manage_bookings_as(me, p_org, p.id)
    ),
    need as (
      select s.id as shift_id, s.project_id, s.day, sn.headcount,
             (select count(*) from shift_assignments a where a.shift_id = s.id and a.project_role_id = sn.project_role_id
                and assignment_state(a) in ('employee', 'accepted', 'awaiting_times', 'crew', 'crew_change')) as filled,
             (select count(*) from shift_assignments a where a.shift_id = s.id and a.project_role_id = sn.project_role_id
                and assignment_state(a) in ('crew', 'crew_change')) as crew,
             (select count(*) from shift_assignments a where a.shift_id = s.id and a.project_role_id = sn.project_role_id
                and assignment_state(a) in ('invited', 'requested'))
             + (select coalesce(sum(ii.slot_count), 0) from inquiry_items ii join inquiries i on i.id = ii.inquiry_id
                 where ii.shift_id = s.id and ii.project_role_id = sn.project_role_id and i.state = 'sent'
                   and not exists (select 1 from inquiry_responses ir where ir.inquiry_item_id = ii.id
                                     and ir.outcome = 'assigned')) as asked
        from shifts s
        join shift_needs sn on sn.shift_id = s.id
        join pj on pj.id = s.project_id
       where s.removed_at is null
    ),
    place as (
      select n.*, least(n.filled, n.headcount) as placed,
             least(n.crew, least(n.filled, n.headcount)) as crew_placed,
             least(n.asked, n.headcount - least(n.filled, n.headcount)) as asked_placed
        from need n
    ),
    counted as (
      select p.*, p.headcount - p.placed - p.asked_placed as open from place p
    ),
    weeks as (
      select g::date as starts_on from generate_series(v_week, v_week + 35, interval '7 days') g
    ),
    soon as (
      select c.project_id, sum(c.open) as open, min(c.day) as first_day
        from counted c
       where c.day between v_today and v_today + 29 and c.open > 0
       group by c.project_id
    )
    select jsonb_build_object(
      'running', (select count(*) from pj),
      'thisWeek', (select count(*) from pj where pj.starts_on between v_today and v_today + 6),
      'openPlaces', (select coalesce(sum(s.open), 0) from soon s),
      'openProjects', (select count(*) from soon),
      'dossiersOpen', (select count(*) from bookings b join pj on pj.id = b.project_id
                        where b.hiring_org_id = p_org and b.state = 'accepted' and b.archived_at is null
                          and booking_person_step(b.id, case when v_role = 'project_lead' then 'project_lead' else 'manager' end) <> 'complete'),
      'dossiersTotal', (select count(*) from bookings b join pj on pj.id = b.project_id
                         where b.hiring_org_id = p_org and b.state = 'accepted' and b.archived_at is null),
      'weeks', (select coalesce(jsonb_agg(jsonb_build_object(
                  'startsOn', w.starts_on,
                  'week', extract(week from w.starts_on)::int,
                  'shifts', (select count(distinct c.shift_id) from counted c where c.day between w.starts_on and w.starts_on + 6),
                  'needed', (select coalesce(sum(c.headcount), 0) from counted c where c.day between w.starts_on and w.starts_on + 6),
                  'filled', (select coalesce(sum(c.placed), 0) from counted c where c.day between w.starts_on and w.starts_on + 6),
                  'crew', (select coalesce(sum(c.crew_placed), 0) from counted c where c.day between w.starts_on and w.starts_on + 6),
                  'open', (select coalesce(sum(c.open), 0) from counted c where c.day between w.starts_on and w.starts_on + 6))
                order by w.starts_on), '[]'::jsonb) from weeks w),
      'upcoming', (select coalesce(jsonb_agg(x.r order by x.starts_on, x.name), '[]'::jsonb) from (
                    select jsonb_build_object('projectId', p.id, 'name', p.name, 'startsOn', p.starts_on, 'endsOn', p.ends_on,
                             'city', p.city,
                             'filled', (select coalesce(sum(c.placed), 0) from counted c where c.project_id = p.id),
                             'total', (select coalesce(sum(c.headcount), 0) from counted c where c.project_id = p.id)) as r,
                           p.starts_on, p.name
                      from pj p order by p.starts_on, p.name limit 5) x),
      'urgent', (select jsonb_build_object('projectId', p.id, 'name', p.name, 'open', s.open)
                   from soon s join pj p on p.id = s.project_id
                  order by s.first_day, p.name limit 1)
    )
  );
end $$;
revoke execute on function start_figures(uuid) from public, anon;
grant execute on function start_figures(uuid) to authenticated;
