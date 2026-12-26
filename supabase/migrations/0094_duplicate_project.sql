-- P.18 Een project hergebruiken (PL-12, E3 10). A new project from an old one: the fields come from the form, and
-- what the planner ticks goes along. Names, jobs, inquiries, crew, dossiers, chat, documents and the confirmation
-- of the planning never go along (ARCHITECTUUR 3.125).

-- What the form needs besides the fields of the project (which project_detail already gives): the first day, how
-- many roles and on which days there are shifts, so the page can count the days that fall outside the new period.
create or replace function project_duplicate_source(p_project uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select case when not can_manage_project(p_project) then null else
    jsonb_build_object(
      'startsOn', p.starts_on,
      'roles', (select count(*) from project_roles r
                 where r.project_id = p.id and r.hiring_org_id = p.org_id and r.archived_at is null),
      'shiftDays', (select coalesce(jsonb_agg(distinct s.day order by s.day), '[]'::jsonb) from shifts s
                     where s.project_id = p.id and s.org_id = p.org_id and s.removed_at is null))
  end
  from projects p where p.id = p_project
$$;
revoke execute on function project_duplicate_source(uuid) from public, anon;
grant execute on function project_duplicate_source(uuid) to authenticated;

-- The new project, in one step. create_project checks the right to make a project for this organisation and to
-- hire; here also that he may manage the old one. Everything shifts by the days between the old and the new first
-- day, at the same clock time in Amsterdam. A role's period is cut to the new period, and gets the whole new period
-- when it falls outside it. A day outside the new period does not go along. A role gets the current checklist
-- version; the answers come along as a proposal, the same as a role taken over from earlier (0039), so the planner
-- confirms them per role in one go. Raises like create_project; returns the new id.
create or replace function duplicate_project(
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
  p_days         boolean default true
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
begin
  select * into src from projects where id = p_source;
  if not found or not can_manage_project(p_source) then
    raise exception 'Not allowed to duplicate this project';
  end if;
  new_id := create_project(src.org_id, project_name, starts, ends, location, project_city, country,
                           reference_code, client, false, leads, contact);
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

  return new_id;
end $$;
revoke execute on function duplicate_project(uuid, text, date, date, text, text, char, text, text, uuid[], jsonb, boolean, boolean) from public, anon;
grant execute on function duplicate_project(uuid, text, date, date, text, text, char, text, text, uuid[], jsonb, boolean, boolean) to authenticated;
