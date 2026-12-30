-- O.42 De stand van een project (OMBOUWPLAN C.2, ARCHITECTUUR 3.179). A project is an option until the client of
-- the company confirmed it. An option can be asked and planned; Planning bevestigen waits. Derived in the app:
-- option without client_confirmed_at, provisional without planning_confirmed_at, otherwise firm.
--
-- 1. client_confirmed_at and client_confirmed_by. Every project that exists is confirmed, so nobody is stopped
--    halfway; without a name behind it, so the history of those projects says nothing.
-- 2. set_project_client_confirmed for owner and planner. Back to an option only before Planning bevestigen.
-- 3. create_project and duplicate_project take p_confirmed. A project lead always starts with an option.
-- 4. confirm_planning refuses an option.
-- 5. project_overview and project_detail give both moments; project_places and start_figures count firm per place.
-- 6. project_history: the client confirmed, and back to an option.

-- ------------------------------------------------------------------ 1. the columns
alter table projects
  add column client_confirmed_at timestamptz,
  add column client_confirmed_by uuid references profiles(id) on delete set null;

update projects set client_confirmed_at = coalesce(planning_confirmed_at, now());

-- ------------------------------------------------------------------ 2. set_project_client_confirmed
create function set_project_client_confirmed(p_project uuid, p_confirmed boolean)
returns text language plpgsql security definer set search_path = public as $$
declare
  p projects;
begin
  select * into p from projects where id = p_project for update;
  if not found or not can_manage_project(p_project) then return 'not_found'; end if;
  if not is_project_admin(p_project) then return 'not_allowed'; end if;
  if p.archived_at is not null then return 'archived'; end if;
  if p_confirmed is null then return 'invalid'; end if;
  if p_confirmed = (p.client_confirmed_at is not null) then return 'ok'; end if;
  if not p_confirmed and p.planning_confirmed_at is not null then return 'planned'; end if;
  update projects
     set client_confirmed_at = case when p_confirmed then now() end,
         client_confirmed_by = case when p_confirmed then auth.uid() end,
         updated_at = now()
   where id = p_project;
  return 'ok';
end $$;
revoke execute on function set_project_client_confirmed(uuid, boolean) from public, anon;
grant execute on function set_project_client_confirmed(uuid, boolean) to authenticated;

-- ------------------------------------------------------------------ 3 to 6. patched in place, as 0072 did
-- A function whose arguments or columns change is dropped first; its rights are given again below.
do $patch$
declare
  drops constant text[] := array['create_project', 'duplicate_project', 'project_overview', 'project_detail', 'project_places'];
  fixes constant text[][] := array[
    ['create_project', 'contact jsonb DEFAULT NULL::jsonb)', 'contact jsonb DEFAULT NULL::jsonb, p_confirmed boolean DEFAULT false)'],
    ['create_project', '  if has_org_role(target_org, array[''project_lead'']::org_role[]) then',
     '  if p_confirmed and has_org_role(target_org, array[''owner'', ''planner'']::org_role[]) then' || chr(10) ||
     '    update projects set client_confirmed_at = now(), client_confirmed_by = auth.uid() where id = new_id;' || chr(10) ||
     '  end if;' || chr(10) ||
     '  if has_org_role(target_org, array[''project_lead'']::org_role[]) then'],
    ['duplicate_project', 'p_days boolean DEFAULT true)', 'p_days boolean DEFAULT true, p_confirmed boolean DEFAULT false)'],
    ['duplicate_project', 'reference_code, client, false, leads, contact)', 'reference_code, client, false, leads, contact, p_confirmed)'],
    ['confirm_planning', 'if not planning_open(p_project) then return jsonb_build_object(''code'', ''closed''); end if;',
     'if not planning_open(p_project) then return jsonb_build_object(''code'', ''closed''); end if;' || chr(10) ||
     '  if p.client_confirmed_at is null then return jsonb_build_object(''code'', ''option''); end if;'],
    ['project_overview', 'viewer text)', 'viewer text, client_confirmed_at timestamp with time zone, planning_confirmed_at timestamp with time zone)'],
    ['project_overview', 'project_viewer(p.org_id)', 'project_viewer(p.org_id), p.client_confirmed_at, p.planning_confirmed_at'],
    ['project_detail', 'contact jsonb)', 'contact jsonb, client_confirmed_at timestamp with time zone, planning_confirmed_at timestamp with time zone)'],
    ['project_detail', 'project_contact(p)', 'project_contact(p), o.client_confirmed_at, o.planning_confirmed_at'],
    ['project_places', 'filled integer)', 'filled integer, firm integer)'],
    ['project_places', '    from projects p' || chr(10) || '    left join shifts s',
     '         , coalesce(sum(least(n.headcount, (' || chr(10) ||
     '           select count(*) from shift_assignments a' || chr(10) ||
     '            where a.shift_id = n.shift_id and a.project_role_id = n.project_role_id and a.confirmed_at is not null' || chr(10) ||
     '              and assignment_state(a) in (''employee'', ''accepted'', ''awaiting_times'', ''crew'', ''crew_change'')' || chr(10) ||
     '              and (a.kind <> ''crew'' or a.chosen_at is not null)' || chr(10) ||
     '         ))), 0)::integer' || chr(10) ||
     '    from projects p' || chr(10) || '    left join shifts s'],
    ['start_figures', ' as filled,',
     ' as filled,' || chr(10) ||
     '             (select count(*) from shift_assignments a where a.shift_id = s.id and a.project_role_id = sn.project_role_id' || chr(10) ||
     '                and a.confirmed_at is not null' || chr(10) ||
     '                and assignment_state(a) in (''employee'', ''accepted'', ''awaiting_times'', ''crew'', ''crew_change'')' || chr(10) ||
     '                and (a.kind <> ''crew'' or a.chosen_at is not null)) as firm,'],
    ['start_figures', 'least(n.filled, n.headcount) as placed,',
     'least(n.filled, n.headcount) as placed, least(n.firm, n.headcount) as firm_placed,'],
    ['start_figures', '                  ''crew'', (select',
     '                  ''firm'', (select coalesce(sum(c.firm_placed), 0) from counted c where c.day between w.starts_on and w.starts_on + 6),' || chr(10) ||
     '                  ''crew'', (select'],
    ['start_figures', '''city'', p.city,',
     '''city'', p.city, ''clientConfirmedAt'', p.client_confirmed_at, ''planningConfirmedAt'', p.planning_confirmed_at,' || chr(10) ||
     '                             ''firm'', (select coalesce(sum(c.firm_placed), 0) from counted c where c.project_id = p.id),'],
    ['project_history', 'when jsonb_array_length(ch.changes) > 0 then ''project.edited''',
     'when a.before ->> ''client_confirmed_at'' is null and a.after ->> ''client_confirmed_by'' is not null then ''project.client_confirmed''' || chr(10) ||
     '                  when a.before ->> ''client_confirmed_at'' is not null and a.after ->> ''client_confirmed_at'' is null then ''project.client_option''' || chr(10) ||
     '                  when jsonb_array_length(ch.changes) > 0 then ''project.edited''']];
  name text;
  src text;
  i integer;
begin
  foreach name in array array['create_project', 'duplicate_project', 'confirm_planning', 'project_overview', 'project_detail',
                              'project_places', 'start_figures', 'project_history'] loop
    src := pg_get_functiondef(('public.' || name)::regproc);
    for i in 1 .. array_length(fixes, 1) loop
      if fixes[i][1] = name then
        if position(fixes[i][2] in src) = 0 then
          raise exception '0119: % does not contain the text to patch: %', name, fixes[i][2];
        end if;
        src := replace(src, fixes[i][2], fixes[i][3]);
      end if;
    end loop;
    if name = any(drops) then execute 'drop function ' || ('public.' || name)::regproc::oid::regprocedure; end if;
    execute src;
  end loop;
end $patch$;

do $rights$
declare
  name text;
begin
  foreach name in array array['create_project', 'duplicate_project', 'project_overview', 'project_detail', 'project_places'] loop
    execute format('revoke execute on function %s from public, anon', ('public.' || name)::regproc::oid::regprocedure);
    execute format('grant execute on function %s to authenticated', ('public.' || name)::regproc::oid::regprocedure);
  end loop;
end $rights$;
