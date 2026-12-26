-- P.16: Terugblik van andere opdrachtgevers (E12 10, F1 10) leaves out what the reading company itself wrote. That
-- one it reads in its own Terugblik with the person; here it would be counted twice and look like someone else's.
create or replace function reviews_for_profile(p_profile uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select case when auth.uid() is null or p_profile is null or not passport_shared_with_me(p_profile)
                   or not coalesce((select p.show_reviews from profiles p where p.id = p_profile), false) then null
    else (select coalesce(jsonb_agg(jsonb_build_object(
                   'parts', (select jsonb_agg(jsonb_build_object('part', ra.part, 'choice', ra.choice) order by ra.part)
                               from review_answers ra where ra.review_id = r.id),
                   'note', r.note) order by r.submitted_at desc), '[]')
            from reviews r join bookings b on b.id = r.booking_id
           where r.side = 'hiring_org' and b.worker_profile_id = p_profile and review_readable(b.id)
             and not has_org_role(b.hiring_org_id, array['owner', 'planner', 'project_lead']::org_role[])) end
$$;
