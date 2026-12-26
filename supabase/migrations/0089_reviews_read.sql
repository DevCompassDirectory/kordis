-- P.16 Terugblik, favorieten en notities: what the app reads. The tables, submit_review, queue_review_asks and
-- reviews_for_profile are in 0070. These functions only read, so the app never works out the term itself. What the
-- other side gave comes only when it is readable (review_readable): before that not even whether he gave. Never a
-- dossier, an outcome, a price, a grade or an average.

-- The parts and note of one side, for a reader who may read that side. Null when he may not.
create or replace function review_side_out(p_booking uuid, p_side text)
returns jsonb language sql stable security definer set search_path = public as $$
  select case when not can_read_review(p_booking, p_side) then null else (
    select jsonb_build_object(
             'parts', (select coalesce(jsonb_object_agg(ra.part, ra.choice), '{}'::jsonb)
                         from review_answers ra where ra.review_id = r.id),
             'note', r.note, 'submittedAt', r.submitted_at, 'submittedBy', person_name(r.submitted_by))
      from reviews r where r.booking_id = p_booking and r.side = p_side) end
$$;

-- One job for the reader (J9 3): the job, his side, the other side once readable, and the state.
-- state: none (no terugblik: cancelled, declined or nothing worked), not_yet (before the day after the last day),
-- open (the term runs), closed (the term passed).
create or replace function review_for_booking(p_booking uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  b bookings;
  my_side text := review_reader_side(p_booking);
  other_side text;
  last_day date;
  until date;
begin
  select * into b from bookings where id = p_booking;
  if not found or my_side is null then return null; end if;
  other_side := case my_side when 'worker' then 'hiring_org' else 'worker' end;
  last_day := review_last_day(b.id);
  until := case when last_day is not null then last_day + review_term_days() end;
  return jsonb_build_object(
    'bookingId', b.id, 'side', my_side,
    'projectId', b.project_id, 'projectName', (select p.name from projects p where p.id = b.project_id),
    'otherName', case my_side when 'worker' then org_display_name(b.hiring_org_id)
                              else coalesce(person_name(b.worker_profile_id), b.invite_name) end,
    'orgName', case my_side when 'worker' then null else org_display_name(b.hiring_org_id) end,
    'roles', (select coalesce(jsonb_agg(r.name order by r.name), '[]'::jsonb)
                from booking_roles br join project_roles r on r.id = br.project_role_id where br.booking_id = b.id),
    'startsOn', b.starts_on, 'endsOn', b.ends_on, 'lastDay', last_day, 'until', until,
    'state', case when last_day is null then 'none'
                  when last_day >= current_date then 'not_yet'
                  when current_date >= until then 'closed'
                  else 'open' end,
    'readable', review_readable(b.id),
    'mine', review_side_out(b.id, my_side),
    'theirs', case when review_readable(b.id) then review_side_out(b.id, other_side) end);
end $$;

-- The list of J9 for the reader in one company or as a zzp'er: every job that is over and has a terugblik, with
-- what each tab needs. For the company side owner, planner and the leads of the project; for the worker side the
-- zzp'er himself. Newest first. Null without a reader.
create or replace function my_reviews(p_org uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select case when auth.uid() is null or p_org is null then null else (
    select coalesce(jsonb_agg(x.item order by x.last_day desc, x.item ->> 'projectName'), '[]'::jsonb) from (
      select review_last_day(b.id) as last_day,
             jsonb_build_object(
               'bookingId', b.id, 'side', review_reader_side(b.id),
               'projectName', (select p.name from projects p where p.id = b.project_id),
               'otherName', case review_reader_side(b.id) when 'worker' then org_display_name(b.hiring_org_id)
                                 else coalesce(person_name(b.worker_profile_id), b.invite_name) end,
               'startsOn', b.starts_on, 'endsOn', b.ends_on,
               'lastDay', review_last_day(b.id), 'until', review_until(b.id),
               'open', current_date < review_until(b.id),
               'given', exists (select 1 from reviews r where r.booking_id = b.id and r.side = review_reader_side(b.id)),
               'readable', review_readable(b.id),
               'received', review_readable(b.id) and exists (select 1 from reviews r where r.booking_id = b.id
                                                               and r.side <> review_reader_side(b.id))) as item
        from bookings b
       where b.state = 'accepted'
         and ((b.hiring_org_id = p_org and review_reader_side(b.id) = 'hiring_org')
              or (b.worker_org_id = p_org and b.worker_profile_id = auth.uid()))
         and review_last_day(b.id) is not null and review_last_day(b.id) < current_date) x) end
$$;

-- The terugblik with one person in the network (E12 10), for owner and planner of the company of the relation:
-- per job that is over what the company gave, and what he gave once readable.
create or replace function person_reviews(p_connection uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select case when connection_hiring_org(p_connection) is null then null else (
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
       and review_last_day(b.id) is not null and review_last_day(b.id) < current_date) end
$$;

-- The terugblik with one client (F9 10), for the zzp'er: per job that is over what he gave, and what the company
-- gave once readable.
create or replace function client_reviews(p_org uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select case when auth.uid() is null or p_org is null then null else (
    select coalesce(jsonb_agg(jsonb_build_object(
             'bookingId', b.id,
             'projectName', (select p.name from projects p where p.id = b.project_id),
             'startsOn', b.starts_on, 'endsOn', b.ends_on, 'until', review_until(b.id),
             'open', current_date < review_until(b.id),
             'given', review_side_out(b.id, 'worker'),
             'received', case when review_readable(b.id) then review_side_out(b.id, 'hiring_org') end)
           order by review_last_day(b.id) desc), '[]'::jsonb)
      from bookings b
     where b.hiring_org_id = p_org and b.worker_profile_id = auth.uid() and b.state = 'accepted'
       and review_last_day(b.id) is not null and review_last_day(b.id) < current_date) end
$$;

revoke execute on function review_side_out(uuid, text) from public, anon, authenticated;
revoke execute on function review_for_booking(uuid) from public, anon;
revoke execute on function my_reviews(uuid) from public, anon;
revoke execute on function person_reviews(uuid) from public, anon;
revoke execute on function client_reviews(uuid) from public, anon;
grant execute on function review_for_booking(uuid) to authenticated;
grant execute on function my_reviews(uuid) to authenticated;
grant execute on function person_reviews(uuid) to authenticated;
grant execute on function client_reviews(uuid) to authenticated;
