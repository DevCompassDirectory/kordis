-- O.57 De agenda van het bedrijf zoals de proef (proef/bedrijf/agenda.html, G01).
--
-- agenda_items gives every project of the company more, so a bar shows its stand and who is on it:
-- 1. clientConfirmedAt and planningConfirmedAt: Vast, or Optie of voorlopig, as project_overview gives them (0119).
-- 2. needed, filled and open over the whole project: per shift and role at most the need, a voorlopig place counts,
--    crew only with a chosen name. The same count as project_places (0128, 0134), but only for the projects in the
--    period: project_places counts every project of the company on each call. N954 keeps the two equal.
-- 3. people: who stands on a place of the project that is not removed or signed off, in the same states as filled.
--    An own person and a zzp'er one row each, the project lead with lead; crew one row per supplier with count, the
--    chosen crew members (the supplier himself too when he stands on a place, then supplierSelf). Order: leads,
--    the other own people, zzp'ers, crew; by name within each. The company learns nothing more about crew (J12).
--    peopleCount is the number of different persons: a crew member by the person on his slot, not by his name, so
--    two people with the same name count as two. The key never leaves the function.
-- 4. canPlan: Inplannen is open for this project (planning_open). Who may plan it is already the filter of the list
--    (can_manage_project, the same rule as can_plan_as).
-- Never a price, a rate, hours or anything from an own calendar (G01 7). jobs, held and blocks stay as 0063 made them.
-- The whole function is written again: no patches by text.

create or replace function agenda_items(p_org uuid, from_day date, to_day date)
returns jsonb language plpgsql stable security definer set search_path = public, auth as $$
declare
  me uuid := auth.uid();
  member org_members;
  org organizations;
  worker boolean;
  manages boolean;
begin
  if me is null or from_day is null or to_day is null or to_day < from_day or to_day - from_day > 400 then
    return null;
  end if;
  select * into member from org_members where org_id = p_org and profile_id = me and is_active;
  if member.profile_id is null then return null; end if;
  select * into org from organizations where id = p_org;
  worker := org.kind = 'sole_trader' and member.role = 'owner';
  manages := member.role in ('owner', 'planner', 'project_lead');

  return jsonb_build_object(
    'viewer', case when worker then 'worker' when member.role in ('owner', 'planner') then 'manager'
                   when member.role = 'project_lead' then 'project_lead' else 'member' end,
    'jobs', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', b.id, 'projectName', p.name, 'orgName', org_display_name(b.hiring_org_id),
               'startsOn', b.starts_on, 'endsOn', b.ends_on, 'pending', b.state = 'sent')
             order by b.starts_on, p.name)
        from bookings b join projects p on p.id = b.project_id
       where b.starts_on <= to_day and b.ends_on >= from_day
         and case
               when worker then b.state in ('accepted', 'sent')
                 and (b.worker_org_id = p_org
                      or (b.worker_org_id is null and (b.worker_profile_id = me
                          or (b.worker_profile_id is null
                              and lower(b.invite_email) = (select lower(u.email) from auth.users u where u.id = me)))))
               else not manages and b.state = 'accepted' and b.worker_profile_id = me and b.hiring_org_id = p_org
             end), '[]'::jsonb),
    'held', case when not worker then '[]'::jsonb else coalesce((
      select jsonb_agg(jsonb_build_object('orgName', h.org_name, 'until', h.valid_until, 'days', h.days)
             order by h.days[1])
        from (
          select org_display_name(i.org_id) as org_name, r.valid_until,
                 array(select d::date
                         from generate_series(greatest(it.starts_on, from_day)::timestamp,
                                              least(it.ends_on, to_day)::timestamp, interval '1 day') d
                        where r.answer = 'yes' or d::date = any (r.available_days)
                        order by 1) as days
            from connections c
            join inquiry_recipients rc on rc.connection_id = c.id
            join inquiries i           on i.id = rc.inquiry_id and i.state = 'sent'
            join inquiry_items it      on it.inquiry_id = i.id
            join inquiry_responses r   on r.inquiry_item_id = it.id and r.recipient_id = rc.id
           where c.worker_profile_id = me
             and r.outcome is null
             and r.valid_until >= current_date
             and r.answer in ('yes', 'partly')
             and it.starts_on <= to_day and it.ends_on >= from_day) h
       where cardinality(h.days) > 0), '[]'::jsonb) end,
    'blocks', case when not worker then '[]'::jsonb else coalesce((
      select jsonb_agg(jsonb_build_object('startsOn', ab.starts_on, 'endsOn', ab.ends_on) order by ab.starts_on)
        from availability_blocks ab
       where ab.profile_id = me and ab.starts_on <= to_day and ab.ends_on >= from_day), '[]'::jsonb) end,
    'projects', case when not manages then '[]'::jsonb else coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', p.id, 'name', p.name, 'startsOn', p.starts_on, 'endsOn', p.ends_on,
               'clientConfirmedAt', p.client_confirmed_at, 'planningConfirmedAt', p.planning_confirmed_at,
               'needed', coalesce(pp.total, 0), 'filled', coalesce(pp.filled, 0),
               'open', coalesce(pp.total, 0) - coalesce(pp.filled, 0),
               'peopleCount', who.people_count,
               'canPlan', planning_open(p.id),
               'people', who.people)
             order by p.starts_on, p.name)
        from projects p
        cross join lateral (
          -- As project_places counts them (0128, 0134).
          select sum(sn.headcount)::integer as total, sum(least(sn.headcount, c.filled))::integer as filled
            from shifts s join shift_needs sn on sn.shift_id = s.id
            cross join lateral (
              select count(*) as filled from shift_assignments x
               where x.shift_id = s.id and x.project_role_id = sn.project_role_id
                 and assignment_state(x) in ('employee', 'accepted', 'awaiting_times', 'crew', 'crew_change', 'provisional')
                 and (x.kind <> 'crew' or x.chosen_at is not null)) c
           where s.project_id = p.id and s.removed_at is null) pp
        cross join lateral (
          -- Who stands on a place, in the states project_places counts as filled.
          with placed as (
            select case a.kind
                     when 'employee' then 'm:' || a.org_member_id
                     when 'booking' then 'b:' || coalesce(assignment_profile(a)::text, a.booking_id::text)
                     else 'c:' || coalesce(q.supplier_org_id::text, '') || ':'
                               || coalesce(crew_slot_profile(a.crew_request_slot_id)::text, a.id::text) end as key,
                   a.kind,
                   case when a.kind = 'crew' then crew_assignment_name(a.crew_request_slot_id)
                        else coalesce(person_name(assignment_profile(a)),
                                      (select b.invite_name from bookings b where b.id = a.booking_id)) end as name,
                   a.kind = 'employee' and exists (
                     select 1 from project_leads pl join org_members m on m.profile_id = pl.profile_id
                      where pl.project_id = p.id and m.id = a.org_member_id) as lead,
                   q.supplier_org_id as supplier,
                   coalesce((select m.role = 'owner' from org_members m
                              where a.kind = 'crew' and cs.state = 'member' and m.id = cs.org_member_id), false) as self
              from shift_assignments a
              join shifts s on s.id = a.shift_id and s.removed_at is null
              left join crew_request_slots cs on cs.id = a.crew_request_slot_id
              left join crew_requests q on q.id = cs.crew_request_id
             where s.project_id = p.id
               and assignment_state(a) in ('employee', 'accepted', 'awaiting_times', 'crew', 'crew_change', 'provisional')
               and (a.kind <> 'crew' or a.chosen_at is not null)),
          rows as (
            select case when bool_or(x.lead) then 0 when x.kind = 'employee' then 1 else 2 end as rank,
                   min(x.name) as name, x.key,
                   jsonb_build_object('key', x.key, 'kind', x.kind, 'name', min(x.name), 'lead', bool_or(x.lead)) as item
              from placed x where x.kind <> 'crew'
             group by x.key, x.kind
            union all
            select 3, org_display_name(x.supplier), 's:' || coalesce(x.supplier::text, ''),
                   jsonb_build_object('key', 's:' || coalesce(x.supplier::text, ''), 'kind', 'crew',
                                      'name', org_display_name(x.supplier), 'lead', false,
                                      'supplierId', x.supplier, 'supplierName', org_display_name(x.supplier),
                                      'supplierSelf', bool_or(x.self), 'count', count(distinct x.key))
              from placed x where x.kind = 'crew'
             group by x.supplier)
          select coalesce((select jsonb_agg(r.item order by r.rank, r.name, r.key) from rows r), '[]'::jsonb) as people,
                 (select count(distinct x.key) from placed x)::integer as people_count) who
       where p.org_id = p_org and p.archived_at is null
         and p.starts_on <= to_day and p.ends_on >= from_day
         and can_manage_project(p.id)), '[]'::jsonb) end
  );
end $$;

revoke execute on function agenda_items(uuid, date, date) from public, anon;
grant execute on function agenda_items(uuid, date, date) to authenticated;
