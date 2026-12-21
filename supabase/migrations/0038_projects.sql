-- 2.2 Projecten (E2 tot en met E5, ARCHITECTUUR 3.62). A project is read through functions that give the names
-- of its leads and the facts for the step of each person, and changed through functions only: the period
-- cannot shrink past a job, an archived project is not edited, and archiving waits for running jobs.

-- The facts for the step of one person on a job (ARCHITECTUUR 5). The browser turns them into the step
-- with personStep, so every list says the same. Only for other functions: it checks no rights itself.
create or replace function booking_step_inputs(p_booking uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'booking_id', b.id,
    'booking_state', b.state,
    'has_open_proposal', exists (select 1 from terms_proposals tp where tp.booking_id = b.id and tp.state = 'open'),
    'missing_required', booking_missing_required(b.id),
    'has_valid_intake', exists (select 1 from profile_intakes i
                                 where i.profile_id = b.worker_profile_id and i.valid_until >= current_date),
    'dossier_state', d.state,
    'dossier_has_outcome', coalesce(d.outcome is not null, false),
    'agreement_state', (select doc.agreement_state from documents doc
                         where doc.booking_id = b.id and doc.kind = 'agreement' and doc.withdrawn_at is null
                         order by doc.created_at desc limit 1))
    from bookings b
    left join lateral (select dd.state, dd.outcome from dossiers dd
                        where dd.booking_id = b.id and dd.state <> 'withdrawn' limit 1) d on true
   where b.id = p_booking
$$;
revoke execute on function booking_step_inputs(uuid) from public, anon, authenticated;

-- How the reader sees a step: a project lead waits for the planner where the planner locks.
create or replace function project_viewer(p_org uuid)
returns text language sql stable security definer set search_path = public as $$
  select case when has_org_role(p_org, array['owner', 'planner']::org_role[]) then 'manager' else 'project_lead' end
$$;
revoke execute on function project_viewer(uuid) from public, anon;

-- One row per project the reader may manage: owner and planner all of the organisation, a project lead
-- only his own. People are the jobs that were not declined or cancelled, with their step facts.
create or replace function project_overview(p_org uuid)
returns table (
  id uuid, name text, reference text, starts_on date, ends_on date, location_name text, city text,
  country_code text, client_name text, is_auto_created boolean, archived_at timestamptz,
  leads jsonb, people jsonb, viewer text
)
language sql stable security definer set search_path = public as $$
  select p.id, p.name, p.reference, p.starts_on, p.ends_on, p.location_name, p.city,
         p.country_code::text, p.client_name, p.is_auto_created, p.archived_at,
         coalesce((select jsonb_agg(jsonb_build_object('profile_id', pr.id, 'first_name', pr.first_name, 'last_name', pr.last_name)
                                    order by pr.first_name, pr.last_name)
                     from project_leads pl join profiles pr on pr.id = pl.profile_id
                    where pl.project_id = p.id), '[]'::jsonb),
         coalesce((select jsonb_agg(booking_step_inputs(b.id) order by b.created_at)
                     from bookings b
                    where b.project_id = p.id and b.state not in ('declined', 'cancelled')), '[]'::jsonb),
         project_viewer(p.org_id)
    from projects p
   where p.org_id = p_org and can_manage_project(p.id)
$$;

create or replace function project_detail(p_project uuid)
returns table (
  id uuid, org_id uuid, name text, reference text, starts_on date, ends_on date, location_name text, city text,
  country_code text, client_name text, is_auto_created boolean, archived_at timestamptz,
  leads jsonb, people jsonb, viewer text
)
language sql stable security definer set search_path = public as $$
  select o.id, p.org_id, o.name, o.reference, o.starts_on, o.ends_on, o.location_name, o.city,
         o.country_code, o.client_name, o.is_auto_created, o.archived_at, o.leads, o.people, o.viewer
    from projects p, project_overview(p.org_id) o
   where p.id = p_project and o.id = p.id
$$;

-- The colleagues who can lead a project: for owner and planner, who assign them.
create or replace function project_lead_candidates(p_org uuid)
returns table (profile_id uuid, first_name text, last_name text)
language sql stable security definer set search_path = public as $$
  select m.profile_id, pr.first_name, pr.last_name
    from org_members m join profiles pr on pr.id = m.profile_id
   where m.org_id = p_org and m.is_active and m.role = 'project_lead'
     and has_org_role(p_org, array['owner', 'planner']::org_role[])
   order by pr.first_name, pr.last_name
$$;

-- Set the leads of a project to exactly this list. Only for the functions below.
create or replace function set_project_leads(p_project uuid, p_leads uuid[])
returns void language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from unnest(p_leads) l where not is_lead_candidate(p_project, l)) then
    raise exception 'invalid_lead' using errcode = 'check_violation';
  end if;
  delete from project_leads where project_id = p_project and profile_id <> all(p_leads);
  insert into project_leads (project_id, profile_id)
  select p_project, l from unnest(p_leads) l on conflict do nothing;
end $$;
revoke execute on function set_project_leads(uuid, uuid[]) from public, anon, authenticated;

drop function if exists create_project(uuid, text, date, date, text, text, char, text, text, boolean);
create or replace function create_project(
  target_org     uuid,
  project_name   text,
  starts         date,
  ends           date,
  location       text default null,
  project_city   text default null,
  country        char(2) default 'NL',
  reference_code text default null,
  client         text default null,
  auto_created   boolean default false,
  leads          uuid[] default null
)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  new_id uuid;
begin
  if not has_org_role(target_org, array['owner','planner','project_lead']::org_role[]) then
    raise exception 'Not allowed to create a project for this organisation';
  end if;
  if not can_hire(target_org) then
    raise exception 'This organisation cannot create new projects';
  end if;
  if coalesce(trim(project_name), '') = '' or ends < starts then
    raise exception 'invalid' using errcode = 'check_violation';
  end if;

  insert into projects (org_id, name, starts_on, ends_on, location_name, city,
                        country_code, reference, client_name, is_auto_created)
  values (target_org, trim(project_name), starts, ends, nullif(trim(location), ''), nullif(trim(project_city), ''),
          upper(country), nullif(trim(reference_code), ''), nullif(trim(client), ''), auto_created)
  returning id into new_id;

  if has_org_role(target_org, array['project_lead']::org_role[]) then
    insert into project_leads (project_id, profile_id) values (new_id, auth.uid());
  elsif leads is not null then
    perform set_project_leads(new_id, leads);
  end if;

  return new_id;
end $$;

-- Change a project (E5). The leads only change for owner and planner, and only when given. Outcomes:
-- ok, not_allowed, not_found, archived, invalid, outside_period (with the names of the jobs that fall out).
create or replace function update_project(
  p_project  uuid,
  p_name     text,
  p_starts   date,
  p_ends     date,
  p_location text default null,
  p_city     text default null,
  p_country  text default 'NL',
  p_reference text default null,
  p_client   text default null,
  p_leads    uuid[] default null
)
returns table (outcome text, names text[])
language plpgsql security definer set search_path = public as $$
declare
  p projects;
  outside text[];
  changed boolean;
begin
  select * into p from projects where id = p_project;
  if not found then return query select 'not_found', null::text[]; return; end if;
  if not can_manage_project(p_project) then return query select 'not_allowed', null::text[]; return; end if;
  if p.archived_at is not null then return query select 'archived', null::text[]; return; end if;
  if coalesce(trim(p_name), '') = '' or p_starts is null or p_ends is null or p_ends < p_starts
     or p_country !~ '^[A-Za-z]{2}$' then
    return query select 'invalid', null::text[]; return;
  end if;

  select array_agg(distinct coalesce(nullif(trim(pr.first_name || ' ' || pr.last_name), ''), b.invite_email, '?'))
    into outside
    from bookings b left join profiles pr on pr.id = b.worker_profile_id
   where b.project_id = p_project and b.state not in ('declined', 'cancelled')
     and (b.starts_on < p_starts or b.ends_on > p_ends);
  if outside is not null then return query select 'outside_period', outside; return; end if;

  changed := trim(p_name) <> p.name or p_starts <> p.starts_on or p_ends <> p.ends_on
             or nullif(trim(p_location), '') is distinct from p.location_name
             or nullif(trim(p_city), '') is distinct from p.city;

  update projects
     set name = trim(p_name), starts_on = p_starts, ends_on = p_ends,
         location_name = nullif(trim(p_location), ''), city = nullif(trim(p_city), ''),
         country_code = upper(p_country), reference = nullif(trim(p_reference), ''),
         client_name = nullif(trim(p_client), ''), updated_at = now()
   where id = p_project;

  if p_leads is not null and is_project_admin(p_project) then
    begin
      perform set_project_leads(p_project, p_leads);
    exception when check_violation then
      raise exception 'invalid_lead' using errcode = 'check_violation';
    end;
  end if;

  -- The people on the project hear about a new name, place or period (E5).
  if changed then
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
    select distinct b.worker_profile_id, b.worker_org_id, 'project_changed', 'projects', p_project
      from bookings b
     where b.project_id = p_project and b.state in ('sent', 'accepted') and b.worker_profile_id is not null;
  end if;

  return query select 'ok', null::text[];
end $$;

-- Archive a project or take it out again (E4). Not while a job runs or waits for an answer.
-- Outcomes: ok, not_allowed, not_found, busy.
create or replace function set_project_archived(p_project uuid, p_archived boolean)
returns text language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from projects where id = p_project) then return 'not_found'; end if;
  if not can_manage_project(p_project) then return 'not_allowed'; end if;
  if p_archived and exists (
       select 1 from bookings b
        where b.project_id = p_project
          and (b.state = 'sent' or (b.state = 'accepted' and b.ends_on >= current_date))) then
    return 'busy';
  end if;
  update projects
     set archived_at = case when p_archived then coalesce(archived_at, now()) end, updated_at = now()
   where id = p_project;
  return 'ok';
end $$;

grant execute on function project_overview(uuid), project_detail(uuid), project_lead_candidates(uuid),
  create_project(uuid, text, date, date, text, text, char, text, text, boolean, uuid[]),
  update_project(uuid, text, date, date, text, text, text, text, text, uuid[]),
  set_project_archived(uuid, boolean) to authenticated;

-- Nothing about a project changes with a loose update from the browser any more.
drop policy if exists projects_update on projects;
revoke update on projects from authenticated;
drop policy if exists project_leads_insert on project_leads;
drop policy if exists project_leads_delete on project_leads;
revoke insert, delete on project_leads from authenticated;

-- Every change to a project is in its history (E5, E4.4).
create or replace function audit_org_id(tbl text, rec jsonb)
returns uuid language sql stable security definer set search_path = public as $$
  select case
    when tbl in ('bookings', 'connections') then (rec ->> 'hiring_org_id')::uuid
    when tbl in ('documents', 'projects') then (rec ->> 'org_id')::uuid
    when tbl in ('dossiers', 'booking_roles', 'booking_country_answers') then
      (select b.hiring_org_id from bookings b where b.id = (rec ->> 'booking_id')::uuid)
    when tbl in ('dossier_answers', 'dossier_decisions') then
      (select b.hiring_org_id from dossiers d join bookings b on b.id = d.booking_id
        where d.id = (rec ->> 'dossier_id')::uuid)
    when tbl = 'signature_requests' then
      (select d.org_id from documents d where d.id = (rec ->> 'document_id')::uuid)
    when tbl = 'project_leads' then
      (select p.org_id from projects p where p.id = (rec ->> 'project_id')::uuid)
    when tbl in ('project_role_answers', 'project_role_certificates') then
      (select pr.hiring_org_id from project_roles pr
        where pr.id = (rec ->> 'project_role_id')::uuid)
    when tbl = 'standing_agreements' then
      (select c.hiring_org_id from connections c
        where c.id = (rec ->> 'connection_id')::uuid)
    when tbl = 'terms_proposals' then
      coalesce(
        (select b.hiring_org_id from bookings b where b.id = (rec ->> 'booking_id')::uuid),
        (select c.hiring_org_id from standing_agreements s
           join connections c on c.id = s.connection_id
          where s.id = (rec ->> 'standing_agreement_id')::uuid))
    when tbl = 'inquiry_responses' then
      (select i.org_id from inquiry_items it join inquiries i on i.id = it.inquiry_id
        where it.id = (rec ->> 'inquiry_item_id')::uuid)
    else null
  end
$$;

create trigger audit_projects after insert or update or delete on projects
  for each row execute function write_audit();
