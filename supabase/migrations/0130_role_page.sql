-- 0130 Een rol (O.48). The role page saves everything in one go: the name, the number per shift, the certificates
-- and the answers. A role of the company (Onze rollen) keeps answers of its own, which a project takes over as a
-- proposal; changing them on a project leaves the role of the company as it is. A new role made on a project goes
-- into Onze rollen when an owner or planner makes it. keep_work_role is gone: that is what a new role does now.

-- 1. The answers of a role of the company. Written only through save_work_role and create_project_role.
create table work_role_answers (
  id           uuid primary key default gen_random_uuid(),
  work_role_id uuid not null references work_roles(id) on delete cascade,
  question_id  uuid not null references checklist_questions(id),
  value        text not null,
  note         text,
  answered_by  uuid not null references profiles(id),
  answered_at  timestamptz not null default now(),
  unique (work_role_id, question_id)
);

alter table work_role_answers enable row level security;
create policy work_role_answers_select on work_role_answers
  for select using (
    exists (select 1 from work_roles r
             where r.id = work_role_id
               and has_org_role(r.org_id, array['owner','planner','project_lead']::org_role[])));

-- 2. Answers as the page sends them: [{question_id, value, note}], each a question of the role in this version,
-- with one of its three values, and each question once.
create or replace function role_answers_valid(p_version uuid, p_answers jsonb)
returns boolean language sql stable security definer set search_path = public as $$
  select case
    when p_answers is null then true
    when jsonb_typeof(p_answers) <> 'array' then false
    else not exists (
           select 1 from jsonb_array_elements(p_answers) a
            where jsonb_typeof(a) <> 'object'
               or not exists (select 1 from checklist_questions q
                               where q.id::text = a ->> 'question_id' and q.checklist_version_id = p_version
                                 and q.scope = 'role'
                                 and exists (select 1 from jsonb_array_elements(q.options) o
                                              where o ->> 'value' = a ->> 'value')))
         and (select count(*) = count(distinct a ->> 'question_id') from jsonb_array_elements(p_answers) a)
  end
$$;
revoke execute on function role_answers_valid(uuid, jsonb) from public, anon, authenticated;

-- 3. The questions of a role that is not on a project yet: the current version, with the hints of the sector.
create or replace function role_questions(p_org uuid)
returns table (id uuid, sort_order smallint, viewpoint_name text, question text, help text, options jsonb,
               review_at_completion boolean, hints text[], version text, source_note text, source_url text,
               last_checked_at date)
language sql stable security definer set search_path = public as $$
  select q.id, q.sort_order, t(q.viewpoint_name), t(q.question), t(q.help),
         (select jsonb_agg(jsonb_build_object('value', o ->> 'value', 'label', t(o -> 'label')) order by o ->> 'value')
            from jsonb_array_elements(q.options) o),
         q.review_at_completion,
         coalesce((select array_agg(t(h.help) order by h.sort_order) from checklist_question_hints h
                    where h.question_id = q.id and h.sector_key = o.sector_key), '{}'),
         v.version, v.source_note, v.source_url, v.last_checked_at
    from checklist_versions v
    join checklist_questions q on q.checklist_version_id = v.id and q.scope = 'role'
    join organizations o on o.id = p_org
   where v.is_current and has_org_role(p_org, array['owner','planner','project_lead']::org_role[])
   order by q.sort_order
$$;

-- 4. Save a role on a project in one go. Once someone is invited the name stays and no certificate goes away;
-- one can still be added, and whoever is in the role hears of it (add_role_requirement). A changed answer
-- applies to dossiers that are not locked (answer_role_question). The period follows the project.
drop function save_project_role(uuid, text, smallint, date, date, text, jsonb);
create or replace function save_project_role(p_role uuid, p_name text, p_headcount smallint,
                                             p_certificates jsonb default null, p_answers jsonb default null)
returns text language plpgsql security definer set search_path = public as $$
declare
  r project_roles;
  invited boolean;
  removes boolean;
  cert record;
  ans jsonb;
begin
  select * into r from project_roles where id = p_role and archived_at is null;
  if r.id is null then return 'not_found'; end if;
  if not can_manage_project_role(p_role) then return 'not_allowed'; end if;
  if coalesce(btrim(p_name), '') = '' or coalesce(p_headcount, 0) < 1
     or (p_certificates is not null and not role_certificates_valid(p_certificates))
     or not role_answers_valid(r.checklist_version_id, p_answers) then
    return 'invalid';
  end if;

  invited := project_role_has_invites(p_role);
  removes := p_certificates is not null and exists (
    select 1 from project_role_certificates c
     where c.project_role_id = p_role
       and not exists (select 1 from role_certificate_rows(p_certificates) n
                        where n.type_key = c.type_key
                          and lower(coalesce(n.custom_name, '')) = lower(coalesce(c.custom_name, ''))));
  if invited and (btrim(p_name) <> r.name or removes) then return 'locked'; end if;

  update project_roles set name = btrim(p_name), headcount = p_headcount, updated_at = now()
   where id = p_role and (name <> btrim(p_name) or headcount <> p_headcount);

  if p_certificates is not null then
    delete from project_role_certificates c
     where c.project_role_id = p_role
       and not exists (select 1 from role_certificate_rows(p_certificates) n
                        where n.type_key = c.type_key
                          and lower(coalesce(n.custom_name, '')) = lower(coalesce(c.custom_name, '')));
    for cert in select n.type_key, n.custom_name from role_certificate_rows(p_certificates) n
              where not exists (select 1 from project_role_certificates x
                                 where x.project_role_id = p_role and x.type_key = n.type_key
                                   and lower(coalesce(x.custom_name, '')) = lower(coalesce(n.custom_name, ''))) loop
      if invited then
        perform add_role_requirement(p_role, cert.type_key, cert.custom_name);
      else
        insert into project_role_certificates (project_role_id, type_key, custom_name, added_by)
        values (p_role, cert.type_key, cert.custom_name, auth.uid());
      end if;
    end loop;
  end if;

  for ans in select * from jsonb_array_elements(coalesce(p_answers, '[]'::jsonb)) loop
    perform answer_role_question(p_role, (ans ->> 'question_id')::uuid, ans ->> 'value', ans ->> 'note');
  end loop;
  return 'ok';
end $$;

-- 5. Put a role on a project. New: p_listed puts a new role into Onze rollen as well, when an owner or a planner
-- makes it (a name that stands there already is name_taken), with its answers. A role from Onze rollen brings its
-- own answers as a proposal, or else those of the last project it was on.
drop function create_project_role(uuid, uuid, text, text, text, smallint, date, date, text, jsonb);
create or replace function create_project_role(
  p_project      uuid,
  p_org          uuid,
  p_source       text,
  p_ref          text default null,
  p_name         text default null,
  p_headcount    smallint default 1,
  p_starts       date default null,
  p_ends         date default null,
  p_country      text default null,
  p_certificates jsonb default null,
  p_listed       boolean default false,
  p_answers      jsonb default null
)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  p projects;
  w work_roles;
  v uuid;
  starts date;
  ends date;
  new_id uuid;
  earlier uuid;
  listed boolean := false;
  ans jsonb;
begin
  select * into p from projects where id = p_project;
  if p.id is null or p.archived_at is not null or not can_manage_bookings(p_org, p.id)
     or not (p.org_id = p_org
             or exists (select 1 from bookings b where b.project_id = p.id and b.worker_org_id = p_org
                                                   and b.state = 'accepted')) then
    raise exception 'not_allowed' using errcode = 'insufficient_privilege';
  end if;

  starts := coalesce(p_starts, p.starts_on);
  ends := coalesce(p_ends, p.ends_on);
  if coalesce(p_headcount, 0) < 1 or ends < starts or starts < p.starts_on or ends > p.ends_on
     or coalesce(p_country, p.country_code) !~ '^[A-Za-z]{2}$' then
    raise exception 'invalid' using errcode = 'check_violation';
  end if;

  select id into v from checklist_versions where is_current;
  if v is null then raise exception 'No current checklist version'; end if;
  if not role_answers_valid(v, p_answers) then raise exception 'invalid' using errcode = 'check_violation'; end if;

  if p_source = 'new' then
    if coalesce(btrim(p_name), '') = '' or not role_certificates_valid(p_certificates) then
      raise exception 'invalid' using errcode = 'check_violation';
    end if;
    listed := coalesce(p_listed, false) and has_org_role(p_org, array['owner', 'planner']::org_role[]);
    if listed and exists (select 1 from work_roles x where x.org_id = p_org and x.is_listed and x.archived_at is null
                                                       and lower(x.name) = lower(btrim(p_name))) then
      raise exception 'name_taken' using errcode = 'unique_violation';
    end if;
    insert into work_roles (org_id, name, is_listed) values (p_org, btrim(p_name), listed) returning * into w;
    insert into work_role_certificates (work_role_id, type_key, custom_name)
    select w.id, c.type_key, c.custom_name from role_certificate_rows(p_certificates) c;
  elsif p_source = 'own' then
    select * into w from work_roles
     where id = p_ref::uuid and org_id = p_org and archived_at is null;
    if w.id is null then raise exception 'invalid' using errcode = 'check_violation'; end if;
  elsif p_source = 'example' then
    insert into work_roles (org_id, name, example_key, is_listed)
    select p_org, t(e.name), e.key, false from example_roles e where e.key = p_ref and e.is_active
    returning * into w;
    if w.id is null then raise exception 'invalid' using errcode = 'check_violation'; end if;
    insert into work_role_certificates (work_role_id, type_key)
    select w.id, c.type_key from example_role_certificates c where c.example_key = p_ref;
  else
    raise exception 'invalid' using errcode = 'check_violation';
  end if;

  insert into project_roles (project_id, hiring_org_id, work_role_id, name, headcount,
                             starts_on, ends_on, work_country_code, checklist_version_id)
  values (p.id, p_org, w.id, w.name, p_headcount, starts, ends, upper(coalesce(p_country, p.country_code)), v)
  returning id into new_id;

  insert into project_role_certificates (project_role_id, type_key, custom_name, added_by)
  select new_id, c.type_key, c.custom_name, auth.uid() from work_role_certificates c where c.work_role_id = w.id;

  if p_source = 'own' then
    if exists (select 1 from work_role_answers a join checklist_questions q on q.id = a.question_id
                where a.work_role_id = w.id and q.checklist_version_id = v) then
      insert into project_role_answers (project_role_id, question_id, value, note, answered_by, is_proposal)
      select new_id, a.question_id, a.value, a.note, auth.uid(), true
        from work_role_answers a join checklist_questions q on q.id = a.question_id
       where a.work_role_id = w.id and q.checklist_version_id = v;
    else
      select pr.id into earlier from project_roles pr
       where pr.work_role_id = w.id and pr.id <> new_id and pr.checklist_version_id = v
         and exists (select 1 from project_role_answers a where a.project_role_id = pr.id and not a.is_proposal)
       order by pr.created_at desc limit 1;
      if earlier is not null then
        insert into project_role_answers (project_role_id, question_id, value, note, answered_by, is_proposal)
        select new_id, a.question_id, a.value, a.note, auth.uid(), true
          from project_role_answers a where a.project_role_id = earlier and not a.is_proposal;
      end if;
    end if;
  end if;

  for ans in select * from jsonb_array_elements(coalesce(p_answers, '[]'::jsonb)) loop
    perform answer_role_question(new_id, (ans ->> 'question_id')::uuid, ans ->> 'value', ans ->> 'note');
  end loop;
  if listed then
    insert into work_role_answers (work_role_id, question_id, value, note, answered_by)
    select w.id, (a ->> 'question_id')::uuid, a ->> 'value', nullif(btrim(a ->> 'note'), ''), auth.uid()
      from jsonb_array_elements(coalesce(p_answers, '[]'::jsonb)) a;
  end if;

  return new_id;
end $$;

-- 6. A role of the company, now with its answers (H08). Answers are only added or changed, never emptied.
drop function save_work_role(uuid, uuid, text, jsonb);
create or replace function save_work_role(p_org uuid, p_role uuid, p_name text, p_certificates jsonb,
                                          p_answers jsonb default null)
returns table (outcome text, id uuid) language plpgsql security definer set search_path = public as $$
declare
  w_id uuid := p_role;
begin
  if not has_org_role(p_org, array['owner', 'planner']::org_role[]) then
    return query select 'not_allowed', null::uuid; return;
  end if;
  if coalesce(btrim(p_name), '') = '' or not role_certificates_valid(p_certificates)
     or not role_answers_valid((select v.id from checklist_versions v where v.is_current), p_answers) then
    return query select 'invalid', null::uuid; return;
  end if;
  if p_role is not null and not exists (select 1 from work_roles w where w.id = p_role and w.org_id = p_org
                                                                    and w.is_listed and w.archived_at is null) then
    return query select 'not_found', null::uuid; return;
  end if;
  if exists (select 1 from work_roles w where w.org_id = p_org and w.is_listed and w.archived_at is null
                                         and lower(w.name) = lower(btrim(p_name)) and w.id is distinct from p_role) then
    return query select 'name_taken', null::uuid; return;
  end if;
  if p_role is null then
    insert into work_roles (org_id, name, is_listed) values (p_org, btrim(p_name), true) returning work_roles.id into w_id;
  else
    update work_roles set name = btrim(p_name), updated_at = now() where work_roles.id = p_role;
    delete from work_role_certificates where work_role_id = p_role;
  end if;
  insert into work_role_certificates (work_role_id, type_key, custom_name)
  select w_id, c.type_key, c.custom_name from role_certificate_rows(p_certificates) c;
  insert into work_role_answers (work_role_id, question_id, value, note, answered_by)
  select w_id, (a ->> 'question_id')::uuid, a ->> 'value', nullif(btrim(a ->> 'note'), ''), auth.uid()
    from jsonb_array_elements(coalesce(p_answers, '[]'::jsonb)) a
  on conflict (work_role_id, question_id) do update
     set value = excluded.value, note = excluded.note, answered_by = excluded.answered_by, answered_at = now();
  return query select 'ok', w_id;
end $$;

-- 7. Onze rollen with the answers of each role, in the current version.
drop function work_roles_overview(uuid);
create or replace function work_roles_overview(p_org uuid)
returns table (id uuid, name text, example_key text, certificates jsonb, used_on integer, has_answers boolean,
               answers jsonb)
language sql stable security definer set search_path = public as $$
  select w.id, w.name, w.example_key, work_role_certificates_json(w.id),
         (select count(distinct pr.project_id)::int from project_roles pr where pr.work_role_id = w.id),
         x.answers <> '[]'::jsonb
           or exists (select 1 from project_roles pr join project_role_answers a on a.project_role_id = pr.id
                       where pr.work_role_id = w.id and not a.is_proposal
                         and pr.checklist_version_id = (select id from checklist_versions where is_current)),
         x.answers
    from work_roles w
    cross join lateral (
      select coalesce(jsonb_agg(jsonb_build_object('question_id', a.question_id, 'value', a.value, 'note', a.note)),
                      '[]'::jsonb) answers
        from work_role_answers a
        join checklist_questions q on q.id = a.question_id
        join checklist_versions v on v.id = q.checklist_version_id and v.is_current
       where a.work_role_id = w.id) x
   where w.org_id = p_org and w.is_listed and w.archived_at is null
     and has_org_role(p_org, array['owner', 'planner', 'project_lead']::org_role[])
   order by lower(w.name)
$$;

-- 8. A role on a project, with the role of the company it belongs to and how many projects that is on.
drop function project_role_detail(uuid);
create or replace function project_role_detail(p_role uuid)
returns table (id uuid, project_id uuid, hiring_org_id uuid, name text, headcount smallint, starts_on date,
               ends_on date, country_code text, certificates jsonb, answers jsonb, has_invites boolean,
               invited integer, locked_dossiers integer, work_role_listed boolean, from_example boolean,
               work_role_id uuid, used_on integer)
language sql stable security definer set search_path = public as $$
  select pr.id, pr.project_id, pr.hiring_org_id, pr.name, pr.headcount, pr.starts_on, pr.ends_on,
         pr.work_country_code::text, project_role_certificates_json(pr.id),
         coalesce((select jsonb_agg(jsonb_build_object('question_id', a.question_id, 'value', a.value,
                                                       'note', a.note, 'is_proposal', a.is_proposal))
                     from project_role_answers a where a.project_role_id = pr.id), '[]'::jsonb),
         project_role_has_invites(pr.id),
         (select count(distinct b.id)::int from booking_roles br join bookings b on b.id = br.booking_id
           where br.project_role_id = pr.id and b.state in ('sent', 'accepted')),
         (select count(distinct d.id)::int from booking_roles br join dossiers d on d.booking_id = br.booking_id
           where br.project_role_id = pr.id and d.state = 'locked'),
         w.is_listed, w.example_key is not null, w.id,
         (select count(distinct x.project_id)::int from project_roles x where x.work_role_id = w.id)
    from project_roles pr join work_roles w on w.id = pr.work_role_id
   where pr.id = p_role and pr.archived_at is null and can_manage_project_role(pr.id)
$$;

-- 9. Komende projecten of a role of the company: the projects that have not ended, with the places and shifts
-- of the role there. Only the projects the reader manages.
create or replace function work_role_projects(p_work_role uuid)
returns table (project_id uuid, name text, starts_on date, ends_on date, location_name text, city text,
               client_confirmed_at timestamptz, planning_confirmed_at timestamptz, places integer, shifts integer)
language sql stable security definer set search_path = public as $$
  select p.id, p.name, p.starts_on, p.ends_on, p.location_name, p.city, p.client_confirmed_at,
         p.planning_confirmed_at, sum(x.places)::int, sum(x.shifts)::int
    from project_roles pr
    join projects p on p.id = pr.project_id
    cross join lateral (
      select coalesce(sum(n.headcount), 0) places, count(*) shifts
        from shift_needs n join shifts s on s.id = n.shift_id and s.removed_at is null
       where n.project_role_id = pr.id) x
   where pr.work_role_id = p_work_role and pr.archived_at is null and p.archived_at is null
     and p.ends_on >= current_date and can_manage_project(p.id)
   group by p.id
   order by p.starts_on, p.name
$$;

-- 10. Bewaren als rol van het bedrijf is gone: a new role goes there itself.
drop function keep_work_role(uuid);

revoke execute on function role_questions(uuid), work_role_projects(uuid), project_role_detail(uuid),
  work_roles_overview(uuid), save_work_role(uuid, uuid, text, jsonb, jsonb),
  save_project_role(uuid, text, smallint, jsonb, jsonb),
  create_project_role(uuid, uuid, text, text, text, smallint, date, date, text, jsonb, boolean, jsonb)
  from public, anon;
grant execute on function role_questions(uuid), work_role_projects(uuid), project_role_detail(uuid),
  work_roles_overview(uuid), save_work_role(uuid, uuid, text, jsonb, jsonb),
  save_project_role(uuid, text, smallint, jsonb, jsonb),
  create_project_role(uuid, uuid, text, text, text, smallint, date, date, text, jsonb, boolean, jsonb)
  to authenticated;
