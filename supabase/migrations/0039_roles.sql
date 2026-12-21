-- 2.3 Rollen (E4.6, E11, H8, ARCHITECTUUR 3.63). A role on a project is read and changed through functions
-- only. Once someone is invited, the name, the period, the country and the requirements are fixed; a
-- requirement can still be added, and everyone in the role hears about it. The list of the company (Onze
-- rollen) changes only for owner and planner.

-- A new role on a project has a role of the company behind it, which is not in Onze rollen until it is kept.
alter table work_roles add column is_listed boolean not null default true;
drop index if exists work_roles_org_id_lower_idx;
create unique index work_roles_listed_name on work_roles (org_id, lower(name)) where archived_at is null and is_listed;

-- Answers that came from an earlier role are a proposal: they count as open until they are confirmed.
alter table project_role_answers add column is_proposal boolean not null default false;

-- The requirements as a list of {type_key, custom_name}: known and active types, Anders with a name.
create or replace function role_certificates_valid(p jsonb)
returns boolean language sql stable security definer set search_path = public as $$
  select jsonb_typeof(coalesce(p, '[]'::jsonb)) = 'array'
     and not exists (
       select 1 from jsonb_array_elements(coalesce(p, '[]'::jsonb)) c
        where not exists (select 1 from certificate_types t where t.key = c ->> 'type_key' and t.is_active)
           or ((c ->> 'type_key') = 'other') <> (coalesce(btrim(c ->> 'custom_name'), '') <> ''))
$$;
revoke execute on function role_certificates_valid(jsonb) from public, anon, authenticated;

-- The same list without doubles, as rows.
create or replace function role_certificate_rows(p jsonb)
returns table (type_key text, custom_name text)
language sql stable security definer set search_path = public as $$
  select distinct on (c ->> 'type_key', lower(coalesce(btrim(c ->> 'custom_name'), '')))
         c ->> 'type_key',
         case when (c ->> 'type_key') = 'other' then btrim(c ->> 'custom_name') end
    from jsonb_array_elements(coalesce(p, '[]'::jsonb)) c
$$;
revoke execute on function role_certificate_rows(jsonb) from public, anon, authenticated;

create or replace function project_role_certificates_json(p_role uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('type_key', c.type_key, 'custom_name', c.custom_name)
                            order by c.created_at, c.type_key), '[]'::jsonb)
    from project_role_certificates c where c.project_role_id = p_role
$$;
revoke execute on function project_role_certificates_json(uuid) from public, anon, authenticated;

create or replace function work_role_certificates_json(p_role uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('type_key', c.type_key, 'custom_name', c.custom_name)
                            order by c.type_key, c.custom_name), '[]'::jsonb)
    from work_role_certificates c where c.work_role_id = p_role
$$;
revoke execute on function work_role_certificates_json(uuid) from public, anon, authenticated;

-- The roles of an organisation on a project (E4.6): only for who manages them.
create or replace function project_roles_overview(p_project uuid, p_org uuid)
returns table (
  id uuid, name text, headcount smallint, hired integer, starts_on date, ends_on date, country_code text,
  certificates jsonb, answered integer, proposals integer, questions integer, has_invites boolean
)
language sql stable security definer set search_path = public as $$
  select pr.id, pr.name, pr.headcount,
         (select count(*)::int from booking_roles br join bookings b on b.id = br.booking_id
           where br.project_role_id = pr.id and b.state = 'accepted'),
         pr.starts_on, pr.ends_on, pr.work_country_code::text,
         project_role_certificates_json(pr.id),
         (select count(*)::int from project_role_answers a where a.project_role_id = pr.id and not a.is_proposal),
         (select count(*)::int from project_role_answers a where a.project_role_id = pr.id and a.is_proposal),
         (select count(*)::int from checklist_questions q
           where q.checklist_version_id = pr.checklist_version_id and q.scope = 'role'),
         project_role_has_invites(pr.id)
    from project_roles pr
   where pr.project_id = p_project and pr.hiring_org_id = p_org and pr.archived_at is null
     and can_manage_project_role(pr.id)
   order by pr.created_at
$$;

-- One role (E11), with what the page needs to know about who is invited and which dossiers are done.
create or replace function project_role_detail(p_role uuid)
returns table (
  id uuid, project_id uuid, hiring_org_id uuid, name text, headcount smallint, starts_on date, ends_on date,
  country_code text, certificates jsonb, answers jsonb, has_invites boolean, invited integer,
  locked_dossiers integer, work_role_listed boolean, from_example boolean
)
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
         w.is_listed, w.example_key is not null
    from project_roles pr join work_roles w on w.id = pr.work_role_id
   where pr.id = p_role and pr.archived_at is null and can_manage_project_role(pr.id)
$$;

-- The questions of a role, one per screen (E11 deel 2). Without the direction of an answer: that is never
-- on a screen. With the examples of the sector of the organisation that hires.
create or replace function project_role_questions(p_role uuid)
returns table (
  id uuid, sort_order smallint, viewpoint_name text, question text, help text, options jsonb,
  review_at_completion boolean, hints text[], version text, source_note text, source_url text,
  last_checked_at date
)
language sql stable security definer set search_path = public as $$
  select q.id, q.sort_order, t(q.viewpoint_name), t(q.question), t(q.help),
         (select jsonb_agg(jsonb_build_object('value', o ->> 'value', 'label', t(o -> 'label')) order by o ->> 'value')
            from jsonb_array_elements(q.options) o),
         q.review_at_completion,
         coalesce((select array_agg(t(h.help) order by h.sort_order) from checklist_question_hints h
                    where h.question_id = q.id and h.sector_key = o.sector_key), '{}'),
         v.version, v.source_note, v.source_url, v.last_checked_at
    from project_roles pr
    join checklist_versions v on v.id = pr.checklist_version_id
    join checklist_questions q on q.checklist_version_id = v.id and q.scope = 'role'
    join organizations o on o.id = pr.hiring_org_id
   where pr.id = p_role and can_manage_project_role(pr.id)
   order by q.sort_order
$$;

-- Put a role on a project (E4.6): a new one, one the organisation used before, or an example. A new role
-- and an example get a role of the company that is not in Onze rollen yet. A role used before brings its
-- answers from the last project it was on, with the same questions, as a proposal.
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
  p_certificates jsonb default null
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

  if p_source = 'new' then
    if coalesce(btrim(p_name), '') = '' or not role_certificates_valid(p_certificates) then
      raise exception 'invalid' using errcode = 'check_violation';
    end if;
    insert into work_roles (org_id, name, is_listed) values (p_org, btrim(p_name), false) returning * into w;
    insert into work_role_certificates (work_role_id, type_key, custom_name)
    select w.id, c.type_key, c.custom_name from role_certificate_rows(p_certificates) c;
  elsif p_source = 'own' then
    select * into w from work_roles
     where id = p_ref::uuid and org_id = p_org and is_listed and archived_at is null;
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

  return new_id;
end $$;

-- Change a role (E11 deel 1). Outcomes: ok, not_found, not_allowed, invalid, outside_project, and locked
-- when someone is invited and the name, the period, the country or the requirements would change. The
-- number of people can always change. Null certificates means: as they are.
create or replace function save_project_role(
  p_role         uuid,
  p_name         text,
  p_headcount    smallint,
  p_starts       date,
  p_ends         date,
  p_country      text,
  p_certificates jsonb default null
)
returns text language plpgsql security definer set search_path = public as $$
declare
  r project_roles;
  p projects;
  same_certs boolean;
begin
  select * into r from project_roles where id = p_role and archived_at is null;
  if r.id is null then return 'not_found'; end if;
  if not can_manage_project_role(p_role) then return 'not_allowed'; end if;
  select * into p from projects where id = r.project_id;
  if coalesce(btrim(p_name), '') = '' or coalesce(p_headcount, 0) < 1 or p_starts is null or p_ends is null
     or p_ends < p_starts or coalesce(p_country, '') !~ '^[A-Za-z]{2}$'
     or (p_certificates is not null and not role_certificates_valid(p_certificates)) then
    return 'invalid';
  end if;
  if p_starts < p.starts_on or p_ends > p.ends_on then return 'outside_project'; end if;

  same_certs := p_certificates is null or (
    select coalesce(array_agg(c.type_key || '|' || lower(coalesce(c.custom_name, '')) order by 1), '{}')
      from role_certificate_rows(p_certificates) c
  ) = (
    select coalesce(array_agg(c.type_key || '|' || lower(coalesce(c.custom_name, '')) order by 1), '{}')
      from project_role_certificates c where c.project_role_id = p_role
  );

  if project_role_has_invites(p_role)
     and (btrim(p_name) <> r.name or p_starts <> r.starts_on or p_ends <> r.ends_on
          or upper(p_country) <> r.work_country_code or not same_certs) then
    return 'locked';
  end if;

  update project_roles
     set name = btrim(p_name), headcount = p_headcount, starts_on = p_starts, ends_on = p_ends,
         work_country_code = upper(p_country), updated_at = now()
   where id = p_role;

  if not same_certs then
    delete from project_role_certificates c
     where c.project_role_id = p_role
       and not exists (select 1 from role_certificate_rows(p_certificates) n
                        where n.type_key = c.type_key
                          and lower(coalesce(n.custom_name, '')) = lower(coalesce(c.custom_name, '')));
    insert into project_role_certificates (project_role_id, type_key, custom_name, added_by)
    select p_role, n.type_key, n.custom_name, auth.uid() from role_certificate_rows(p_certificates) n
    on conflict do nothing;
  end if;
  return 'ok';
end $$;

-- Take a role off a project (E4.6). Not when someone is invited. With only declined or cancelled jobs it
-- is archived, so the jobs keep it; otherwise it goes, and with it a role of the company that was never
-- kept. Outcomes: ok, not_found, not_allowed, invited.
create or replace function remove_project_role(p_role uuid)
returns text language plpgsql security definer set search_path = public as $$
declare
  r project_roles;
begin
  select * into r from project_roles where id = p_role and archived_at is null;
  if r.id is null then return 'not_found'; end if;
  if not can_manage_project_role(p_role) then return 'not_allowed'; end if;
  if project_role_has_invites(p_role) then return 'invited'; end if;
  if exists (select 1 from booking_roles where project_role_id = p_role) then
    update project_roles set archived_at = now(), updated_at = now() where id = p_role;
  else
    delete from project_roles where id = p_role;
    delete from work_roles w
     where w.id = r.work_role_id and not w.is_listed
       and not exists (select 1 from project_roles pr where pr.work_role_id = w.id);
  end if;
  return 'ok';
end $$;

-- Add a requirement to a role, also after inviting (E11 9.1). Everyone with a sent or accepted job in the
-- role gets a notification; until they have it, it counts as missing. A locked dossier keeps the
-- requirements of then. Outcomes: ok, not_found, not_allowed, invalid, exists; notified is the count.
create or replace function add_role_requirement(p_role uuid, p_type text, p_custom_name text default null)
returns table (outcome text, notified integer)
language plpgsql security definer set search_path = public as $$
declare
  n integer;
begin
  if not exists (select 1 from project_roles where id = p_role and archived_at is null) then
    return query select 'not_found', 0; return;
  end if;
  if not can_manage_project_role(p_role) then return query select 'not_allowed', 0; return; end if;
  if not role_certificates_valid(jsonb_build_array(jsonb_build_object('type_key', p_type, 'custom_name', p_custom_name))) then
    return query select 'invalid', 0; return;
  end if;
  insert into project_role_certificates (project_role_id, type_key, custom_name, added_by)
  values (p_role, p_type, case when p_type = 'other' then btrim(p_custom_name) end, auth.uid())
  on conflict do nothing;
  if not found then return query select 'exists', 0; return; end if;

  insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
  select distinct b.worker_profile_id, b.worker_org_id, 'role_requirement_added', 'project_roles', p_role
    from booking_roles br join bookings b on b.id = br.booking_id
   where br.project_role_id = p_role and b.state in ('sent', 'accepted') and b.worker_profile_id is not null;
  get diagnostics n = row_count;
  return query select 'ok', n;
end $$;

-- Answer one question of a role (E11 deel 2): kept at once, and no longer a proposal.
-- Outcomes: ok, not_found, not_allowed, invalid.
create or replace function answer_role_question(p_role uuid, p_question uuid, p_value text, p_note text default null)
returns text language plpgsql security definer set search_path = public as $$
declare
  r project_roles;
begin
  select * into r from project_roles where id = p_role and archived_at is null;
  if r.id is null then return 'not_found'; end if;
  if not can_manage_project_role(p_role) then return 'not_allowed'; end if;
  if not exists (select 1 from checklist_questions q
                  where q.id = p_question and q.checklist_version_id = r.checklist_version_id and q.scope = 'role'
                    and exists (select 1 from jsonb_array_elements(q.options) o where o ->> 'value' = p_value)) then
    return 'invalid';
  end if;
  insert into project_role_answers (project_role_id, question_id, value, note, answered_by, answered_at, is_proposal)
  values (p_role, p_question, p_value, nullif(btrim(p_note), ''), auth.uid(), now(), false)
  on conflict (project_role_id, question_id) do update
     set value = excluded.value, note = excluded.note, answered_by = excluded.answered_by,
         answered_at = excluded.answered_at, is_proposal = false;
  return 'ok';
end $$;

-- Keep a role of a project as a role of the company (E11), with its name and requirements. For owner and
-- planner. A role that is already in Onze rollen takes the name and requirements of this role.
-- Outcomes: ok, not_found, not_allowed, name_taken.
create or replace function keep_work_role(p_role uuid)
returns text language plpgsql security definer set search_path = public as $$
declare
  r project_roles;
begin
  select * into r from project_roles where id = p_role and archived_at is null;
  if r.id is null or not can_manage_project_role(p_role) then return 'not_found'; end if;
  if not has_org_role(r.hiring_org_id, array['owner', 'planner']::org_role[]) then return 'not_allowed'; end if;
  if exists (select 1 from work_roles w where w.org_id = r.hiring_org_id and w.id <> r.work_role_id
                                         and w.is_listed and w.archived_at is null and lower(w.name) = lower(r.name)) then
    return 'name_taken';
  end if;
  update work_roles set name = r.name, is_listed = true, archived_at = null, updated_at = now() where id = r.work_role_id;
  delete from work_role_certificates where work_role_id = r.work_role_id;
  insert into work_role_certificates (work_role_id, type_key, custom_name)
  select r.work_role_id, c.type_key, c.custom_name from project_role_certificates c where c.project_role_id = p_role;
  return 'ok';
end $$;

-- Onze rollen (H8): the roles of the company in the list, how often each was used, and whether it has
-- answers to offer as a proposal.
create or replace function work_roles_overview(p_org uuid)
returns table (id uuid, name text, example_key text, certificates jsonb, used_on integer, has_answers boolean)
language sql stable security definer set search_path = public as $$
  select w.id, w.name, w.example_key, work_role_certificates_json(w.id),
         (select count(distinct pr.project_id)::int from project_roles pr where pr.work_role_id = w.id),
         exists (select 1 from project_roles pr join project_role_answers a on a.project_role_id = pr.id
                  where pr.work_role_id = w.id and not a.is_proposal
                    and pr.checklist_version_id = (select id from checklist_versions where is_current))
    from work_roles w
   where w.org_id = p_org and w.is_listed and w.archived_at is null
     and has_org_role(p_org, array['owner', 'planner', 'project_lead']::org_role[])
   order by lower(w.name)
$$;

-- Add or change a role of the company (H8). For owner and planner. A change holds for projects the role
-- comes on later. Outcomes: ok, not_found, not_allowed, invalid, name_taken; id is the role.
create or replace function save_work_role(p_org uuid, p_role uuid, p_name text, p_certificates jsonb)
returns table (outcome text, id uuid)
language plpgsql security definer set search_path = public as $$
declare
  w_id uuid := p_role;
begin
  if not has_org_role(p_org, array['owner', 'planner']::org_role[]) then
    return query select 'not_allowed', null::uuid; return;
  end if;
  if coalesce(btrim(p_name), '') = '' or not role_certificates_valid(p_certificates) then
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
  return query select 'ok', w_id;
end $$;

-- Archive a role of the company (H8): it can no longer be chosen; projects keep theirs.
create or replace function archive_work_role(p_role uuid)
returns text language plpgsql security definer set search_path = public as $$
declare
  w work_roles;
begin
  select * into w from work_roles where id = p_role and is_listed and archived_at is null;
  if w.id is null then return 'not_found'; end if;
  if not has_org_role(w.org_id, array['owner', 'planner']::org_role[]) then return 'not_allowed'; end if;
  update work_roles set archived_at = now(), updated_at = now() where id = p_role;
  return 'ok';
end $$;

-- An example taken over in Onze rollen (H8) is in the list and belongs to the company. For owner and planner;
-- a project lead takes an example on his project through create_project_role.
create or replace function adopt_example_role(target_org uuid, example text, role_name text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  new_id uuid;
begin
  if not has_org_role(target_org, array['owner','planner']::org_role[]) then
    raise exception 'Not allowed to add a role for this organisation';
  end if;

  insert into work_roles (org_id, name, example_key, is_listed)
  select target_org, coalesce(role_name, t(e.name)), e.key, true
    from example_roles e
   where e.key = example and e.is_active
  returning id into new_id;

  if new_id is null then
    raise exception 'Unknown example role';
  end if;

  insert into work_role_certificates (work_role_id, type_key)
  select new_id, c.type_key from example_role_certificates c where c.example_key = example;

  return new_id;
end $$;

-- add_project_role takes a role from Onze rollen; it stays for that, but a project lead cannot use it to
-- change the list, and a role of the company that was not kept is not offered.
create or replace function add_project_role(
  target_project uuid,
  target_org     uuid,
  target_role    uuid,
  role_headcount smallint default 1,
  starts         date default null,
  ends           date default null,
  country        char(2) default null
)
returns uuid language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from work_roles where id = target_role and is_listed and archived_at is null
                                             and org_id = target_org) then
    raise exception 'Not allowed to add this role to this project';
  end if;
  return create_project_role(target_project, target_org, 'own', target_role::text, null, role_headcount,
                             starts, ends, country::text, null);
exception when insufficient_privilege or check_violation then
  raise exception 'Not allowed to add this role to this project';
end $$;

grant execute on function project_roles_overview(uuid, uuid), project_role_detail(uuid),
  project_role_questions(uuid),
  create_project_role(uuid, uuid, text, text, text, smallint, date, date, text, jsonb),
  save_project_role(uuid, text, smallint, date, date, text, jsonb), remove_project_role(uuid),
  add_role_requirement(uuid, text, text), answer_role_question(uuid, uuid, text, text),
  keep_work_role(uuid), work_roles_overview(uuid), save_work_role(uuid, uuid, text, jsonb),
  archive_work_role(uuid), adopt_example_role(uuid, text, text),
  add_project_role(uuid, uuid, uuid, smallint, date, date, char) to authenticated;

-- A proposal is not an answer: it does not go into a dossier (DOSSIER 3.5).
do $$
declare
  src text;
begin
  select pg_get_functiondef('prefill_dossier_answers(uuid)'::regprocedure) into src;
  src := replace(src, 'and q.scope = ''role''', 'and q.scope = ''role''
         and not pra.is_proposal');
  execute src;
end $$;

-- Nothing about a role changes with a loose write from the browser any more.
drop policy if exists work_roles_insert on work_roles;
drop policy if exists work_roles_update on work_roles;
revoke insert, update, delete on work_roles from authenticated;
drop policy if exists work_role_certificates_all on work_role_certificates;
create policy work_role_certificates_select on work_role_certificates
  for select using (
    exists (select 1 from work_roles r
             where r.id = work_role_id
               and has_org_role(r.org_id, array['owner','planner','project_lead']::org_role[])));
revoke insert, update, delete on work_role_certificates from authenticated;
drop policy if exists project_roles_update on project_roles;
revoke insert, update, delete on project_roles from authenticated;
drop policy if exists project_role_certificates_insert on project_role_certificates;
drop policy if exists project_role_certificates_delete on project_role_certificates;
revoke insert, update, delete on project_role_certificates from authenticated;
drop policy if exists project_role_answers_insert on project_role_answers;
drop policy if exists project_role_answers_update on project_role_answers;
revoke insert, update, delete on project_role_answers from authenticated;

-- A role on a project is in the history of the project (E4.4).
create or replace function audit_org_id(tbl text, rec jsonb)
returns uuid language sql stable security definer set search_path = public as $$
  select case
    when tbl in ('bookings', 'connections') then (rec ->> 'hiring_org_id')::uuid
    when tbl in ('documents', 'projects') then (rec ->> 'org_id')::uuid
    when tbl = 'project_roles' then (rec ->> 'hiring_org_id')::uuid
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

create trigger audit_project_roles after insert or update or delete on project_roles
  for each row execute function write_audit();
