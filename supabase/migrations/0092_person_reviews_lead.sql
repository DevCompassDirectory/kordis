-- P.16: E12 8 says a project lead sees the terugblikken of jobs on his own projects, with no note and no favourite.
-- person_reviews now also answers him, with only those jobs; owner and planner keep all jobs of the company.
create or replace function person_reviews(p_connection uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select case when not exists (select 1 from connections c where c.id = p_connection
                                  and has_org_role(c.hiring_org_id, array['owner', 'planner', 'project_lead']::org_role[]))
              then null else (
    select coalesce(jsonb_agg(jsonb_build_object(
             'bookingId', b.id,
             'projectName', (select p.name from projects p where p.id = b.project_id),
             'startsOn', b.starts_on, 'endsOn', b.ends_on, 'until', review_until(b.id),
             'open', current_date < review_until(b.id),
             'ours', review_side_out(b.id, 'hiring_org'),
             'theirs', case when review_readable(b.id) then review_side_out(b.id, 'worker') end)
           order by review_last_day(b.id) desc), '[]'::jsonb)
      from connections c
      join bookings b on b.hiring_org_id = c.hiring_org_id and b.worker_profile_id = c.worker_profile_id
     where c.id = p_connection and b.state = 'accepted'
       and can_manage_bookings(c.hiring_org_id, b.project_id)
       and review_last_day(b.id) is not null and review_last_day(b.id) < current_date) end
$$;
