-- De projectleider op locatie (ARCHITECTUUR 3.98): a name, a phone number and an e-mail address per project,
-- free text, so it can be a colleague or someone outside Kordis. Owner, planner and the leads of the project
-- set it in E3 and E5; it shows in the head of the project (E4), and to the person on a job once he accepted it
-- (F4, D2), so he knows whom to call on the day. Never before he accepted: an invitation does not hand out a
-- phone number.

alter table projects
  add column contact_name  text check (contact_name is null or length(contact_name) between 1 and 100),
  add column contact_phone text check (contact_phone is null or contact_phone ~ '^\+?[0-9 ()-]{6,20}$'),
  add column contact_email text check (contact_email is null or (length(contact_email) <= 254
                                       and contact_email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'));

-- {name, phone, email} from the browser to three clean values; invalid when one does not fit.
create or replace function project_contact_values(p_contact jsonb, out c_name text, out c_phone text, out c_email text,
                                                  out valid boolean)
language plpgsql immutable set search_path = public as $$
begin
  c_name := nullif(trim(p_contact ->> 'name'), '');
  c_phone := nullif(trim(p_contact ->> 'phone'), '');
  c_email := lower(nullif(trim(p_contact ->> 'email'), ''));
  valid := (c_name is null or length(c_name) <= 100)
       and (c_phone is null or c_phone ~ '^\+?[0-9 ()-]{6,20}$')
       and (c_email is null or (length(c_email) <= 254 and c_email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'));
end $$;
revoke execute on function project_contact_values(jsonb) from public, anon, authenticated;

-- How the project and a job show it: null when nothing is filled in.
create or replace function project_contact(p projects)
returns jsonb language sql stable security definer set search_path = public as $$
  select case when coalesce(p.contact_name, p.contact_phone, p.contact_email) is null then null
              else jsonb_build_object('name', p.contact_name, 'phone', p.contact_phone, 'email', p.contact_email) end
$$;
revoke execute on function project_contact(projects) from public, anon, authenticated;

-- project_detail: the same as 0038, with the contact.
drop function if exists project_detail(uuid);
create function project_detail(p_project uuid)
returns table (
  id uuid, org_id uuid, name text, reference text, starts_on date, ends_on date, location_name text, city text,
  country_code text, client_name text, is_auto_created boolean, archived_at timestamptz,
  leads jsonb, people jsonb, viewer text, contact jsonb
)
language sql stable security definer set search_path = public as $$
  select o.id, p.org_id, o.name, o.reference, o.starts_on, o.ends_on, o.location_name, o.city,
         o.country_code, o.client_name, o.is_auto_created, o.archived_at, o.leads, o.people, o.viewer,
         project_contact(p)
    from projects p, project_overview(p.org_id) o
   where p.id = p_project and o.id = p.id
$$;
revoke execute on function project_detail(uuid) from public, anon;
grant execute on function project_detail(uuid) to authenticated;

-- create_project: the same as 0038, with the contact at the end. Invalid contact: the same 'invalid' as a bad name.
drop function if exists create_project(uuid, text, date, date, text, text, char, text, text, boolean, uuid[]);
create function create_project(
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
  leads          uuid[] default null,
  contact        jsonb default null
)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  new_id uuid;
  c record;
begin
  if not has_org_role(target_org, array['owner','planner','project_lead']::org_role[]) then
    raise exception 'Not allowed to create a project for this organisation';
  end if;
  if not can_hire(target_org) then
    raise exception 'This organisation cannot create new projects';
  end if;
  c := project_contact_values(contact);
  if coalesce(trim(project_name), '') = '' or ends < starts or not c.valid then
    raise exception 'invalid' using errcode = 'check_violation';
  end if;

  insert into projects (org_id, name, starts_on, ends_on, location_name, city,
                        country_code, reference, client_name, is_auto_created,
                        contact_name, contact_phone, contact_email)
  values (target_org, trim(project_name), starts, ends, nullif(trim(location), ''), nullif(trim(project_city), ''),
          upper(country), nullif(trim(reference_code), ''), nullif(trim(client), ''), auto_created,
          c.c_name, c.c_phone, c.c_email)
  returning id into new_id;

  if has_org_role(target_org, array['project_lead']::org_role[]) then
    insert into project_leads (project_id, profile_id) values (new_id, auth.uid());
  elsif leads is not null then
    perform set_project_leads(new_id, leads);
  end if;

  return new_id;
end $$;
revoke execute on function create_project(uuid, text, date, date, text, text, char, text, text, boolean, uuid[], jsonb) from public, anon;
grant execute on function create_project(uuid, text, date, date, text, text, char, text, text, boolean, uuid[], jsonb) to authenticated;

-- update_project: the same as 0038 with the patch of 0072 (a job for a crew request does not count), and p_contact
-- at the end. Null keeps the contact as it is; an object sets
-- all three (an empty field clears it). The contact is no change the people on the project hear about.
drop function if exists update_project(uuid, text, date, date, text, text, text, text, text, uuid[]);
create function update_project(
  p_project  uuid,
  p_name     text,
  p_starts   date,
  p_ends     date,
  p_location text default null,
  p_city     text default null,
  p_country  text default 'NL',
  p_reference text default null,
  p_client   text default null,
  p_leads    uuid[] default null,
  p_contact  jsonb default null
)
returns table (outcome text, names text[])
language plpgsql security definer set search_path = public as $$
declare
  p projects;
  outside text[];
  changed boolean;
  c record;
begin
  select * into p from projects where id = p_project;
  if not found then return query select 'not_found', null::text[]; return; end if;
  if not can_manage_project(p_project) then return query select 'not_allowed', null::text[]; return; end if;
  if p.archived_at is not null then return query select 'archived', null::text[]; return; end if;
  c := project_contact_values(p_contact);
  if coalesce(trim(p_name), '') = '' or p_starts is null or p_ends is null or p_ends < p_starts
     or p_country !~ '^[A-Za-z]{2}$' or not c.valid then
    return query select 'invalid', null::text[]; return;
  end if;

  select array_agg(distinct coalesce(nullif(trim(pr.first_name || ' ' || pr.last_name), ''), b.invite_email, '?'))
    into outside
    from bookings b left join profiles pr on pr.id = b.worker_profile_id
   where b.project_id = p_project and b.crew_request_id is null and b.state not in ('declined', 'cancelled')
     and (b.starts_on < p_starts or b.ends_on > p_ends);
  if outside is not null then return query select 'outside_period', outside; return; end if;

  changed := trim(p_name) <> p.name or p_starts <> p.starts_on or p_ends <> p.ends_on
             or nullif(trim(p_location), '') is distinct from p.location_name
             or nullif(trim(p_city), '') is distinct from p.city;

  update projects
     set name = trim(p_name), starts_on = p_starts, ends_on = p_ends,
         location_name = nullif(trim(p_location), ''), city = nullif(trim(p_city), ''),
         country_code = upper(p_country), reference = nullif(trim(p_reference), ''),
         client_name = nullif(trim(p_client), ''),
         contact_name = case when p_contact is null then contact_name else c.c_name end,
         contact_phone = case when p_contact is null then contact_phone else c.c_phone end,
         contact_email = case when p_contact is null then contact_email else c.c_email end,
         updated_at = now()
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
revoke execute on function update_project(uuid, text, date, date, text, text, text, text, text, uuid[], jsonb) from public, anon;
grant execute on function update_project(uuid, text, date, date, text, text, text, text, text, uuid[], jsonb) to authenticated;

-- job_view: what 0044 gives, with the contact once the job is accepted. The body of 0044 stays as it is.
alter function job_view(bookings, uuid) rename to job_view_base;
create function job_view(b bookings, p_worker uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select job_view_base(b, p_worker) || jsonb_build_object('contact',
           case when b.state = 'accepted' then (select project_contact(p) from projects p where p.id = b.project_id) end)
$$;
revoke execute on function job_view_base(bookings, uuid), job_view(bookings, uuid) from public, anon, authenticated;
