-- Agenda koppelen (step 3.4, H6, DATABASE 3.5 and 12, ARCHITECTUUR 3.85). An address that someone's own calendar
-- fetches: his accepted jobs, or for whoever manages a project the people on it. The address is a token in
-- access_tokens with the purpose ical_feed and no end date; we keep only its hash, so it is shown once.
-- One per person, and one per person per project: a new one closes the old. The feed checks at every fetch
-- whether its maker may still have it, and never holds a price, a term, an agreement or the state of a dossier.

-- When the calendar last fetched it, for H6. Written at most every fifteen minutes.
alter table access_tokens add column last_used_at timestamptz;

create index access_tokens_calendar on access_tokens (created_by, subject_id)
  where purpose = 'ical_feed' and revoked_at is null;

-- Whether this person may have this address now: his own while his account is not being deleted, a project
-- while he manages it (owner, planner, or its project lead).
create or replace function calendar_feed_allowed(p_actor uuid, p_project uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles p
                  where p.id = p_actor and p.deleted_at is null and p.deletion_requested_at is null)
     and (p_project is null
          or exists (select 1 from projects pr
                      where pr.id = p_project and can_manage_bookings_as(p_actor, pr.org_id, pr.id)))
$$;

-- The open address of this person for himself (no project) or for a project.
create or replace function calendar_feed_token(p_actor uuid, p_project uuid)
returns access_tokens language sql stable security definer set search_path = public as $$
  select * from access_tokens
   where purpose = 'ical_feed' and created_by = p_actor and subject_id = coalesce(p_project, p_actor)
     and payload ->> 'kind' = case when p_project is null then 'person' else 'project' end
     and revoked_at is null
   order by created_at desc
   limit 1
$$;

-- H6 and the block on E4: whether there is an address, since when, and when it was last fetched. Null when
-- this person may not have one for this project.
create or replace function calendar_feed_status(p_project uuid default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  t access_tokens;
begin
  if me is null or not calendar_feed_allowed(me, p_project) then return null; end if;
  t := calendar_feed_token(me, p_project);
  if t.id is null then return jsonb_build_object('exists', false); end if;
  return jsonb_build_object('exists', true, 'since', t.created_at, 'lastFetched', t.last_used_at);
end $$;

-- Uitzetten: his own address stops working. Also when he no longer manages the project.
create or replace function disable_calendar_feed(p_project uuid default null)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  n integer;
begin
  if me is null then return false; end if;
  update access_tokens set revoked_at = now()
   where purpose = 'ical_feed' and created_by = me and subject_id = coalesce(p_project, me)
     and payload ->> 'kind' = case when p_project is null then 'person' else 'project' end
     and revoked_at is null;
  get diagnostics n = row_count;
  return n > 0;
end $$;

-- Maak een adres and Nieuw adres maken, for create-calendar-feed alone. The old address closes. The address
-- carries the e-mail of its maker, so deleting the account closes it too (0059).
create or replace function create_calendar_feed(p_actor uuid, p_project uuid, p_token_hash text,
                                                out code text, out since timestamptz)
language plpgsql security definer set search_path = public as $$
begin
  if p_actor is null or p_token_hash is null or not calendar_feed_allowed(p_actor, p_project) then
    code := 'not_found'; return;
  end if;
  update access_tokens set revoked_at = now()
   where purpose = 'ical_feed' and created_by = p_actor and subject_id = coalesce(p_project, p_actor)
     and payload ->> 'kind' = case when p_project is null then 'person' else 'project' end
     and revoked_at is null;
  insert into access_tokens (purpose, token_hash, subject_id, org_id, email, payload, created_by)
  values ('ical_feed', p_token_hash, coalesce(p_project, p_actor),
          (select org_id from projects where id = p_project),
          (select lower(email) from profiles where id = p_actor),
          jsonb_build_object('kind', case when p_project is null then 'person' else 'project' end),
          p_actor)
  returning created_at into since;
  code := 'ok';
end $$;

-- What ical-feed puts in the calendar, or null: an unknown, closed or no longer allowed address gives nothing,
-- and the same nothing. A token for another purpose counts as a failed attempt on that token (DATABASE 12.2).
-- Own: the accepted jobs as a worker, from ninety days back. A project: per accepted person his roles, his name
-- and his days. Never a price, a term, an agreement or the state of a dossier.
create or replace function calendar_feed(p_token_hash text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  t access_tokens;
  project projects;
  place text;
begin
  select * into t from access_tokens where token_hash = p_token_hash;
  if t.id is null then return null; end if;
  if t.purpose <> 'ical_feed' then
    update access_tokens
       set failed_attempts = failed_attempts + 1,
           revoked_at = case when failed_attempts + 1 >= 5 then coalesce(revoked_at, now()) else revoked_at end
     where id = t.id;
    return null;
  end if;
  if t.revoked_at is not null
     or not calendar_feed_allowed(t.created_by, case when t.payload ->> 'kind' = 'project' then t.subject_id end) then
    return null;
  end if;
  if t.last_used_at is null or t.last_used_at < now() - interval '15 minutes' then
    update access_tokens set last_used_at = now() where id = t.id;
  end if;

  if t.payload ->> 'kind' = 'project' then
    select * into project from projects where id = t.subject_id;
    place := concat_ws(', ', nullif(trim(project.location_name), ''), nullif(trim(project.city), ''));
    return jsonb_build_object(
      'kind', 'project',
      'name', project.name,
      'events', coalesce((
        select jsonb_agg(jsonb_build_object(
                 'id', b.id,
                 'name', coalesce(person_name(b.worker_profile_id), b.invite_name, org_display_name(b.worker_org_id)),
                 'roles', (select string_agg(pr.name, ', ' order by pr.name)
                             from booking_roles br join project_roles pr on pr.id = br.project_role_id
                            where br.booking_id = b.id),
                 'location', nullif(place, ''),
                 'startsOn', b.starts_on, 'endsOn', b.ends_on, 'projectId', project.id)
               order by b.starts_on, b.created_at)
          from bookings b
         where b.project_id = project.id and b.hiring_org_id = project.org_id and b.state = 'accepted'), '[]'::jsonb));
  end if;

  return jsonb_build_object(
    'kind', 'person',
    'events', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', b.id,
               'title', p.name,
               'location', nullif(concat_ws(', ', nullif(trim(p.location_name), ''), nullif(trim(p.city), '')), ''),
               'orgName', org_display_name(b.hiring_org_id),
               'startsOn', b.starts_on, 'endsOn', b.ends_on,
               -- A job of his own business has a page in Kordis (F4); a job as an employee has none.
               'ownJob', b.worker_org_id is not null and b.worker_org_id = any (own.orgs))
             order by b.starts_on, p.name)
        from bookings b
        join projects p on p.id = b.project_id
        cross join (select array(select m.org_id from org_members m join organizations o on o.id = m.org_id
                                  where m.profile_id = t.created_by and m.is_active and m.role = 'owner'
                                    and o.kind = 'sole_trader') as orgs) own
       where b.state = 'accepted'
         and b.ends_on >= current_date - 90
         and (b.worker_profile_id = t.created_by or b.worker_org_id = any (own.orgs))), '[]'::jsonb));
end $$;

revoke execute on function calendar_feed_allowed(uuid, uuid) from public, anon, authenticated;
revoke execute on function calendar_feed_token(uuid, uuid) from public, anon, authenticated;
revoke execute on function calendar_feed_status(uuid) from public, anon;
grant execute on function calendar_feed_status(uuid) to authenticated;
revoke execute on function disable_calendar_feed(uuid) from public, anon;
grant execute on function disable_calendar_feed(uuid) to authenticated;
revoke execute on function create_calendar_feed(uuid, uuid, text) from public, anon, authenticated;
grant execute on function create_calendar_feed(uuid, uuid, text) to service_role;
revoke execute on function calendar_feed(text) from public, anon, authenticated;
grant execute on function calendar_feed(text) to service_role;
