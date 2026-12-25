-- 0078 The places per project, for the row on Projecten (E2 3, P.9b, ARCHITECTUUR 3.101).
-- Per project the places the shifts need and how many of them are filled, counted as Inhuur counts them
-- (J2 3): employee, accepted, awaiting_times, crew and crew_change fill a place. Per shift and role never
-- more filled than needed, so 43 people on 42 places reads 42 of 42. A removed shift counts for nothing.
-- For whoever may manage the project: owner and planner all of the organisation, a project lead his own.
-- A read only; nothing changes here.

create or replace function project_places(p_org uuid)
returns table (project_id uuid, total integer, filled integer)
language sql stable security definer set search_path = public as $$
  select p.id,
         coalesce(sum(n.headcount), 0)::integer,
         coalesce(sum(least(n.headcount, (
           select count(*) from shift_assignments a
            where a.shift_id = n.shift_id and a.project_role_id = n.project_role_id
              and assignment_state(a) in ('employee', 'accepted', 'awaiting_times', 'crew', 'crew_change')
         ))), 0)::integer
    from projects p
    left join shifts s on s.project_id = p.id and s.removed_at is null
    left join shift_needs n on n.shift_id = s.id
   where p.org_id = p_org and can_manage_project(p.id)
   group by p.id
$$;
revoke execute on function project_places(uuid) from public, anon;
grant execute on function project_places(uuid) to authenticated;
