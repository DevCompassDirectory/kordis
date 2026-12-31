-- 0129 Project aanmaken en bewerken (O.45).
-- 1. project_budgets: the budget for hiring, in cents. Only owner and planner read it, never a projectleider, an
--    employee or someone on the project. Not on projects: projects_select uses can_read_project, and everyone who was
--    asked or is on the project reads that row.
-- 2. project_site_details: the address of the work site and the contact on location. Who manages the project reads
--    it, and who accepted a job on it. The contact moves here from projects (0074): there anyone who was asked could
--    read the phone number, while 0074 meant it only for whom accepted the job.
-- 3. create_project, update_project and project_detail know the budget and the address. project_contact keeps its
--    form and reads the new table, so project_places, job_view and the rest stay as they are.
-- 4. duplicate_project also takes the documents (p_documents) and puts the same people ready in Uitvragen
--    (p_people): a draft that sends nothing. The address and the budget go along.
-- 5. delete_project_as removes no file that a document of another project still uses: a duplicate shares the file.
--    project_duplicate_source goes: nothing asks for it any more.

-- 1.
create table project_budgets (
  project_id   uuid primary key references projects(id) on delete cascade,
  amount_cents bigint not null check (amount_cents between 0 and 10000000000),
  updated_by   uuid references profiles(id) on delete set null,
  updated_at   timestamptz not null default now()
);
alter table project_budgets enable row level security;
create policy project_budgets_select on project_budgets for select to authenticated using (
  exists (select 1 from projects p where p.id = project_id and has_org_role(p.org_id, array['owner', 'planner']::org_role[])));

-- 2.
create table project_site_details (
  project_id    uuid primary key references projects(id) on delete cascade,
  address       text check (address is null or length(address) between 1 and 200),
  contact_name  text check (contact_name is null or length(contact_name) between 1 and 100),
  contact_phone text check (contact_phone is null or contact_phone ~ '^\+?[0-9 ()-]{6,20}$'),
  contact_email text check (contact_email is null or (length(contact_email) <= 254
                                                      and contact_email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$')),
  updated_at    timestamptz not null default now()
);
alter table project_site_details enable row level security;
create policy project_site_details_select on project_site_details for select to authenticated using (
  can_manage_project(project_id)
  or exists (select 1 from bookings b
              where b.project_id = project_site_details.project_id and b.state = 'accepted'
                and (b.worker_profile_id = auth.uid()
                     or (b.worker_org_id is not null and has_org_role(b.worker_org_id, array['owner', 'planner']::org_role[])))));

insert into project_site_details (project_id, contact_name, contact_phone, contact_email)
select id, contact_name, contact_phone, contact_email from projects
 where coalesce(contact_name, contact_phone, contact_email) is not null;

-- How the project and a job show the contact, as in 0074: null when nothing is filled in.
create or replace function project_contact(p projects)
returns jsonb language sql stable security definer set search_path = public as $$
  select case when coalesce(d.contact_name, d.contact_phone, d.contact_email) is null then null
              else jsonb_build_object('name', d.contact_name, 'phone', d.contact_phone, 'email', d.contact_email) end
    from (select 1) one left join project_site_details d on d.project_id = p.id
$$;
revoke execute on function project_contact(projects) from public, anon, authenticated;

-- Writes the address and the contact in one row; a row with nothing in it goes away.
create function set_project_site(p_project uuid, p_address text, p_name text, p_phone text, p_email text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if coalesce(nullif(trim(p_address), ''), p_name, p_phone, p_email) is null then
    delete from project_site_details where project_id = p_project;
    return;
  end if;
  insert into project_site_details (project_id, address, contact_name, contact_phone, contact_email)
  values (p_project, nullif(trim(p_address), ''), p_name, p_phone, p_email)
  on conflict (project_id) do update
     set address = excluded.address, contact_name = excluded.contact_name, contact_phone = excluded.contact_phone,
         contact_email = excluded.contact_email, updated_at = now();
end $$;
revoke execute on function set_project_site(uuid, text, text, text, text) from public, anon, authenticated;

-- The budget, only by owner and planner: someone else changes nothing, also not by sending nothing.
create function set_project_budget(p_project uuid, p_org uuid, p_cents bigint)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not has_org_role(p_org, array['owner', 'planner']::org_role[]) then return; end if;
  if p_cents is null then
    delete from project_budgets where project_id = p_project;
  else
    insert into project_budgets (project_id, amount_cents, updated_by) values (p_project, p_cents, auth.uid())
    on conflict (project_id) do update set amount_cents = excluded.amount_cents, updated_by = excluded.updated_by, updated_at = now();
  end if;
end $$;
revoke execute on function set_project_budget(uuid, uuid, bigint) from public, anon, authenticated;

-- 3. create_project as in 0119, with the address and the budget at the end.
drop function create_project(uuid, text, date, date, text, text, char, text, text, boolean, uuid[], jsonb, boolean);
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
  contact        jsonb default null,
  p_confirmed    boolean default false,
  p_address      text default null,
  p_budget       bigint default null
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
  if coalesce(trim(project_name), '') = '' or ends < starts or not c.valid
     or length(trim(coalesce(p_address, ''))) > 200 or p_budget not between 0 and 10000000000 then
    raise exception 'invalid' using errcode = 'check_violation';
  end if;

  insert into projects (org_id, name, starts_on, ends_on, location_name, city,
                        country_code, reference, client_name, is_auto_created)
  values (target_org, trim(project_name), starts, ends, nullif(trim(location), ''), nullif(trim(project_city), ''),
          upper(country), nullif(trim(reference_code), ''), nullif(trim(client), ''), auto_created)
  returning id into new_id;
  perform set_project_site(new_id, p_address, c.c_name, c.c_phone, c.c_email);
  if p_budget is not null then perform set_project_budget(new_id, target_org, p_budget); end if;

  if p_confirmed and has_org_role(target_org, array['owner', 'planner']::org_role[]) then
    update projects set client_confirmed_at = now(), client_confirmed_by = auth.uid() where id = new_id;
  end if;
  if has_org_role(target_org, array['project_lead']::org_role[]) then
    insert into project_leads (project_id, profile_id) values (new_id, auth.uid());
  elsif leads is not null then
    perform set_project_leads(new_id, leads);
  end if;

  return new_id;
end $$;
revoke execute on function create_project(uuid, text, date, date, text, text, char, text, text, boolean, uuid[], jsonb, boolean, text, bigint) from public, anon;
grant execute on function create_project(uuid, text, date, date, text, text, char, text, text, boolean, uuid[], jsonb, boolean, text, bigint) to authenticated;

-- update_project as in 0074. p_contact null keeps the address and the contact as they are; an object sets the
-- contact and p_address (an empty field clears it). p_budget_set says the budget was in the form: then p_budget
-- sets it, and null clears it. Only owner and planner have it in their form.
drop function update_project(uuid, text, date, date, text, text, text, text, text, uuid[], jsonb);
create function update_project(
  p_project    uuid,
  p_name       text,
  p_starts     date,
  p_ends       date,
  p_location   text default null,
  p_city       text default null,
  p_country    text default 'NL',
  p_reference  text default null,
  p_client     text default null,
  p_leads      uuid[] default null,
  p_contact    jsonb default null,
  p_address    text default null,
  p_budget     bigint default null,
  p_budget_set boolean default false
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
     or p_country !~ '^[A-Za-z]{2}$' or not c.valid
     or length(trim(coalesce(p_address, ''))) > 200 or p_budget not between 0 and 10000000000 then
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
         client_name = nullif(trim(p_client), ''), updated_at = now()
   where id = p_project;
  if p_contact is not null then perform set_project_site(p_project, p_address, c.c_name, c.c_phone, c.c_email); end if;
  if p_budget_set then perform set_project_budget(p_project, p.org_id, p_budget); end if;

  if p_leads is not null and is_project_admin(p_project) then
    begin
      perform set_project_leads(p_project, p_leads);
    exception when check_violation then
      raise exception 'invalid_lead' using errcode = 'check_violation';
    end;
  end if;

  -- The people on the project hear about a new name, place or period (E5). The address and the contact are no news.
  if changed then
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
    select distinct b.worker_profile_id, b.worker_org_id, 'project_changed', 'projects', p_project
      from bookings b
     where b.project_id = p_project and b.state in ('sent', 'accepted') and b.worker_profile_id is not null;
  end if;

  return query select 'ok', null::text[];
end $$;
revoke execute on function update_project(uuid, text, date, date, text, text, text, text, text, uuid[], jsonb, text, bigint, boolean) from public, anon;
grant execute on function update_project(uuid, text, date, date, text, text, text, text, text, uuid[], jsonb, text, bigint, boolean) to authenticated;

-- project_detail as in 0119, with the address and, for owner and planner, the budget.
drop function project_detail(uuid);
create function project_detail(p_project uuid)
returns table (
  id uuid, org_id uuid, name text, reference text, starts_on date, ends_on date, location_name text, city text,
  country_code text, client_name text, is_auto_created boolean, archived_at timestamptz,
  leads jsonb, people jsonb, viewer text, contact jsonb, client_confirmed_at timestamptz, planning_confirmed_at timestamptz,
  address text, budget_cents bigint
)
language sql stable security definer set search_path = public as $$
  select o.id, p.org_id, o.name, o.reference, o.starts_on, o.ends_on, o.location_name, o.city,
         o.country_code, o.client_name, o.is_auto_created, o.archived_at, o.leads, o.people, o.viewer,
         project_contact(p), o.client_confirmed_at, o.planning_confirmed_at,
         (select d.address from project_site_details d where d.project_id = p.id),
         case when has_org_role(p.org_id, array['owner', 'planner']::org_role[])
              then (select bu.amount_cents from project_budgets bu where bu.project_id = p.id) end
    from projects p, project_overview(p.org_id) o
   where p.id = p_project and o.id = p.id
$$;
revoke execute on function project_detail(uuid) from public, anon;
grant execute on function project_detail(uuid) to authenticated;

-- The contact lives in project_site_details now.
alter table projects drop column contact_name, drop column contact_phone, drop column contact_email;

-- 4. duplicate_project as in 0119, with the documents and the people ready in Uitvragen. A document comes along
--    as it was added: without signatures, for the role that went along, or for everyone when its role did not.
--    The people are those asked on the old project who are still in the network; they are asked for every place of
--    the new shifts, in a draft. Nothing is sent.
drop function duplicate_project(uuid, text, date, date, text, text, char, text, text, uuid[], jsonb, boolean, boolean, boolean);
create function duplicate_project(
  p_source       uuid,
  project_name   text,
  starts         date,
  ends           date,
  location       text default null,
  project_city   text default null,
  country        char(2) default 'NL',
  reference_code text default null,
  client         text default null,
  leads          uuid[] default null,
  contact        jsonb default null,
  p_roles        boolean default true,
  p_days         boolean default true,
  p_confirmed    boolean default false,
  p_address      text default null,
  p_budget       bigint default null,
  p_documents    boolean default false,
  p_people       boolean default false
)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  src projects;
  new_id uuid;
  shift_by integer;
  v uuid;
  r record;
  new_role uuid;
  role_map jsonb := '{}'::jsonb;
  s record;
  new_shift uuid;
  items jsonb;
  people jsonb;
begin
  select * into src from projects where id = p_source;
  if not found or not can_manage_project(p_source) then
    raise exception 'Not allowed to duplicate this project';
  end if;
  new_id := create_project(src.org_id, project_name, starts, ends, location, project_city, country,
                           reference_code, client, false, leads, contact, p_confirmed, p_address, p_budget);
  shift_by := starts - src.starts_on;
  select id into v from checklist_versions where is_current;

  if p_roles then
    for r in select * from project_roles
              where project_id = src.id and hiring_org_id = src.org_id and archived_at is null
              order by created_at loop
      insert into project_roles (project_id, hiring_org_id, work_role_id, name, headcount,
                                 starts_on, ends_on, work_country_code, checklist_version_id)
      values (new_id, src.org_id, r.work_role_id, r.name, r.headcount,
              case when r.starts_on + shift_by > ends or r.ends_on + shift_by < starts then starts
                   else greatest(r.starts_on + shift_by, starts) end,
              case when r.starts_on + shift_by > ends or r.ends_on + shift_by < starts then ends
                   else least(r.ends_on + shift_by, ends) end,
              r.work_country_code, coalesce(v, r.checklist_version_id))
      returning id into new_role;
      role_map := role_map || jsonb_build_object(r.id::text, new_role);
      insert into project_role_certificates (project_role_id, type_key, custom_name, added_by)
      select new_role, c.type_key, c.custom_name, auth.uid()
        from project_role_certificates c where c.project_role_id = r.id;
      insert into project_role_answers (project_role_id, question_id, value, note, answered_by, is_proposal)
      select new_role, a.question_id, a.value, a.note, auth.uid(), true
        from project_role_answers a
        join checklist_questions q on q.id = a.question_id
       where a.project_role_id = r.id and not a.is_proposal
         and q.checklist_version_id = coalesce(v, r.checklist_version_id);
    end loop;
  end if;

  if p_days then
    for s in select * from shifts
              where project_id = src.id and org_id = src.org_id and removed_at is null
                and day + shift_by between starts and ends
              order by starts_at loop
      insert into shifts (project_id, org_id, day, name, starts_at, ends_at, created_by)
      values (new_id, src.org_id, s.day + shift_by, s.name,
              ((s.starts_at at time zone 'Europe/Amsterdam') + make_interval(days => shift_by)) at time zone 'Europe/Amsterdam',
              ((s.ends_at at time zone 'Europe/Amsterdam') + make_interval(days => shift_by)) at time zone 'Europe/Amsterdam',
              auth.uid())
      returning id into new_shift;
      -- What is needed goes along only for the roles that went along.
      insert into shift_needs (shift_id, project_role_id, headcount)
      select new_shift, (role_map ->> n.project_role_id::text)::uuid, n.headcount
        from shift_needs n
       where n.shift_id = s.id and role_map ? n.project_role_id::text;
    end loop;
  end if;

  if p_documents then
    insert into documents (project_id, org_id, kind, title, file_path, file_hash, state, requires_all_signatures,
                           uploaded_by, project_role_id, body_md)
    select new_id, src.org_id, d.kind, d.title, d.file_path, d.file_hash, 'added', d.requires_all_signatures,
           auth.uid(), (role_map ->> d.project_role_id::text)::uuid, d.body_md
      from documents d
     where d.project_id = src.id and d.org_id = src.org_id and d.booking_id is null
       and d.kind in ('safety', 'nda', 'other') and d.withdrawn_at is null
     order by d.created_at;
  end if;

  if p_people then
    select coalesce(jsonb_agg(jsonb_build_object('shiftId', sn.shift_id, 'roleId', sn.project_role_id, 'slotCount', sn.headcount)
                              order by sh.starts_at, sn.project_role_id), '[]')
      into items
      from shift_needs sn join shifts sh on sh.id = sn.shift_id
     where sh.project_id = new_id and sh.removed_at is null and sn.headcount > 0;
    select coalesce(jsonb_agg(jsonb_build_object('connectionId', q.connection_id, 'skip', '[]'::jsonb)), '[]')
      into people
      from (select distinct rc.connection_id
              from inquiry_recipients rc join inquiries i on i.id = rc.inquiry_id
              join connections c on c.id = rc.connection_id
             where i.project_id = src.id and c.state = 'active' and c.hiring_org_id = src.org_id) q;
    if jsonb_array_length(items) > 0 and jsonb_array_length(people) > 0 then
      perform save_project_inquiry(new_id, null, null, null, items, people, '[]'::jsonb);
    end if;
  end if;

  return new_id;
end $$;
revoke execute on function duplicate_project(uuid, text, date, date, text, text, char, text, text, uuid[], jsonb, boolean, boolean, boolean, text, bigint, boolean, boolean) from public, anon;
grant execute on function duplicate_project(uuid, text, date, date, text, text, char, text, text, uuid[], jsonb, boolean, boolean, boolean, text, bigint, boolean, boolean) to authenticated;

-- The page that made a duplicate from ?van= is gone; the window on the project knows its period itself.
drop function project_duplicate_source(uuid);

-- 5. delete_project_as: the paths it hands to the storage are only those no document uses any more.
do $$
declare
  src text := pg_get_functiondef('delete_project_as(uuid, uuid, text)'::regprocedure);
  old text := 'return jsonb_build_object(''code'', ''ok'', ''paths'', to_jsonb(paths));';
begin
  if position(old in src) = 0 then raise exception '0129: delete_project_as does not end as expected'; end if;
  execute replace(src, old,
    'paths := array(select x from unnest(paths) x
                    where not exists (select 1 from documents d where d.file_path = x or d.signed_file_path = x));
  ' || old);
end $$;
revoke execute on function delete_project_as(uuid, uuid, text) from public, anon, authenticated;
grant execute on function delete_project_as(uuid, uuid, text) to service_role;
