-- 0144 Chat en Historie van een project (O.55, ARCHITECTUUR 3.204).
-- 1. Parkeren: a free field next to the address of the work site, in project_site_details. It comes along in the
--    contact of the project (project_contact), so the form, the chat and the job of whom accepted it read it there.
-- 2. Who reads the chat of a project, as the proef: also who stands voorlopig on a place, and the crew of a supplier
--    who stand on a place. project_chat_reader_groups says per reader the company he reads for and his role, so the
--    chat shows the suppliers as Via [leverancier] with their people. Invited, asked or declined is not reading.
-- 3. The history keeps what happens in Opzet, Uitvragen and Inplannen: the shifts, the places, the inquiry with who was
--    asked, the requests of crew and the budget. From this migration on: what came before was not kept.
-- 4. project_history with the groups of the proef (Project gewijzigd, Uitvragen en antwoorden, Inplannen, Dossiers en
--    tekenen, Ingetrokken en geannuleerd), a way per row, and what one person did in a few minutes as one row.
--    Never an answer of a dossier, a note, an outcome or a price of a job: the budget is the company's own.

-- ------------------------------------------------------------------ 1. parking
alter table project_site_details
  add column parking text check (parking is null or length(parking) between 1 and 200);

drop function set_project_site(uuid, text, text, text, text);
create function set_project_site(p_project uuid, p_address text, p_name text, p_phone text, p_email text,
                                 p_parking text default null)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_parking text := left(nullif(trim(p_parking), ''), 200);
begin
  if coalesce(nullif(trim(p_address), ''), p_name, p_phone, p_email, v_parking) is null then
    delete from project_site_details where project_id = p_project;
    return;
  end if;
  insert into project_site_details (project_id, address, contact_name, contact_phone, contact_email, parking)
  values (p_project, nullif(trim(p_address), ''), p_name, p_phone, p_email, v_parking)
  on conflict (project_id) do update
     set address = excluded.address, contact_name = excluded.contact_name, contact_phone = excluded.contact_phone,
         contact_email = excluded.contact_email, parking = excluded.parking, updated_at = now();
end $$;
revoke execute on function set_project_site(uuid, text, text, text, text, text) from public, anon, authenticated;

create or replace function project_contact(p projects)
returns jsonb language sql stable security definer set search_path = public as $$
  select case when coalesce(d.contact_name, d.contact_phone, d.contact_email, d.parking) is null then null
              else jsonb_build_object('name', d.contact_name, 'phone', d.contact_phone, 'email', d.contact_email)
                   || case when d.parking is null then '{}'::jsonb else jsonb_build_object('parking', d.parking) end end
    from (select 1) one left join project_site_details d on d.project_id = p.id
$$;
revoke execute on function project_contact(projects) from public, anon, authenticated;

-- create_project and update_project give the parking of the contact along. duplicate_project passes the contact
-- to create_project, so a copy takes the parking too.
do $patch$
declare
  fixes text[][] := array[
    ['create_project', 'perform set_project_site(new_id, p_address, c.c_name, c.c_phone, c.c_email);',
     'perform set_project_site(new_id, p_address, c.c_name, c.c_phone, c.c_email, contact ->> ''parking'');'],
    ['update_project', 'perform set_project_site(p_project, p_address, c.c_name, c.c_phone, c.c_email);',
     'perform set_project_site(p_project, p_address, c.c_name, c.c_phone, c.c_email, p_contact ->> ''parking'');'],
    ['conversation_messages_for', '''orgName'', case when g.reader_group = ''suppliers''
                                                                    then org_display_name(conversation_reader_org(c, g.profile_id)) end)',
     '''orgName'', case when g.reader_group in (''org'', ''suppliers'') then org_display_name(g.org_id) end,
                                                    ''orgId'', g.org_id, ''role'', g.role, ''lead'', g.lead)']];
  name text;
  src text;
  i integer;
begin
  foreach name in array array['create_project', 'update_project', 'conversation_messages_for'] loop
    src := pg_get_functiondef(('public.' || name)::regproc);
    for i in 1 .. array_length(fixes, 1) loop
      if fixes[i][1] = name then
        if position(fixes[i][2] in src) = 0 then
          raise exception '0144: % does not contain the text to patch: %', name, fixes[i][2];
        end if;
        src := replace(src, fixes[i][2], fixes[i][3]);
      end if;
    end loop;
    if name = 'conversation_messages_for' then
      -- Its new form reads the columns of project_chat_reader_groups below: made after that function.
      perform set_config('kordis.patch_messages', src, true);
    else
      execute src;
    end if;
  end loop;
end $patch$;

-- ------------------------------------------------------------------ 2. who reads the chat
-- Per reader: the group, the company he reads for (his own, or the supplier through whom he stands on the project),
-- his role and whether he leads that company. The company: owner, planner and the leads of this project. Their own
-- staff on a place. A zzp'er on a place, also voorlopig. A supplier: who leads it, once he gave names, and his crew
-- on a place.
drop function project_chat_reader_groups(uuid);
-- In plpgsql, as 0122 made it: its plan is kept for the connection. A zzp'er reads for his own company, the one his
-- job is with; a voorlopige place only while that job is still open or accepted (a cancelled job keeps its places).
create function project_chat_reader_groups(p_project uuid)
returns table (profile_id uuid, reader_group text, org_id uuid, role text, lead boolean)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
begin
  return query
  select distinct on (x.profile_id) x.profile_id, x.reader_group, x.org_id, x.role, x.lead
    from (select r as profile_id, 'org'::text as reader_group, p.org_id,
                 (select m.role::text from org_members m
                   where m.org_id = p.org_id and m.profile_id = r and m.is_active order by m.role limit 1) as role,
                 true as lead, 1 as rank
            from projects p, planning_recipients(p.id) r
           where p.id = p_project
          union all
          select assignment_profile(a), case a.kind when 'employee' then 'employees' else 'workers' end,
                 case a.kind when 'employee' then s.org_id
                      else (select b.worker_org_id from bookings b where b.id = a.booking_id) end,
                 (select pr.name from project_roles pr where pr.id = a.project_role_id), false,
                 case a.kind when 'employee' then 2 else 3 end
            from shift_assignments a join shifts s on s.id = a.shift_id
           where s.project_id = p_project and s.removed_at is null
             and a.kind in ('employee', 'booking')
             and assignment_state(a) in ('employee', 'provisional', 'accepted', 'awaiting_times')
             and (a.kind <> 'employee'
                  or exists (select 1 from org_members m where m.id = a.org_member_id and m.is_active))
             and (a.kind <> 'booking' or assignment_state(a) <> 'provisional'
                  or exists (select 1 from bookings b where b.id = a.booking_id
                                and b.state in ('draft', 'sent', 'accepted')))
          union all
          select m, 'suppliers', r.supplier_org_id, null, true, 4
            from crew_requests r, unnest(org_managers(r.supplier_org_id)) m
           where r.project_id = p_project and m in (select crew_project_readers(p_project))
          union all
          select assignment_profile(a), 'suppliers', r.supplier_org_id,
                 (select pr.name from project_roles pr where pr.id = a.project_role_id), false, 5
            from shift_assignments a
            join shifts s on s.id = a.shift_id
            join crew_request_slots sl on sl.id = a.crew_request_slot_id
            join crew_requests r on r.id = sl.crew_request_id
           where s.project_id = p_project and s.removed_at is null and a.kind = 'crew'
             and assignment_state(a) in ('crew', 'crew_change')
             and r.state::text not in ('cancelled', 'declined')) x
   where x.profile_id is not null
   order by x.profile_id, x.rank;
end $$;
revoke execute on function project_chat_reader_groups(uuid) from public, anon, authenticated;

do $$
begin
  execute current_setting('kordis.patch_messages');
end $$;

-- The company someone reads a project chat for, so it stands in his Berichten and counts as unread there, and his
-- notification of a new message has that company: someone of the project's company first, as before, else the
-- company of project_chat_reader_groups (his own as a zzp'er, the supplier for its people and who leads it).
do $$
declare
  src text := pg_get_functiondef('public.conversation_reader_org(conversations, uuid)'::regprocedure);
  s integer := position('when ''project'' then coalesce(' in src);
  e integer := position('when ''connection'' then' in src);
begin
  if s = 0 or e = 0 then raise exception '0144: conversation_reader_org has no project branch to replace'; end if;
  execute substr(src, 1, s - 1)
       || E'when ''project'' then coalesce(\n'
       || E'      (select c.org_id where exists (select 1 from org_members m\n'
       || E'                                      where m.org_id = c.org_id and m.profile_id = p_profile and m.is_active)),\n'
       || E'      (select g.org_id from project_chat_reader_groups(c.project_id) g where g.profile_id = p_profile))\n    '
       || substr(src, e);
end $$;

-- ------------------------------------------------------------------ 3. what the history keeps
create or replace function audit_org_id(tbl text, rec jsonb)
returns uuid language sql stable security definer set search_path = public as $$
  select case
    when tbl = 'supplier_connections' then (rec ->> 'hiring_org_id')::uuid
    when tbl = 'crew_agreements' then
      (select sc.hiring_org_id from supplier_connections sc where sc.id = (rec ->> 'supplier_connection_id')::uuid)
    when tbl in ('shifts', 'inquiries') then (rec ->> 'org_id')::uuid
    when tbl = 'shift_assignments' then (select s.org_id from shifts s where s.id = (rec ->> 'shift_id')::uuid)
    when tbl = 'inquiry_recipients' then (select i.org_id from inquiries i where i.id = (rec ->> 'inquiry_id')::uuid)
    when tbl = 'crew_requests' then (rec ->> 'hiring_org_id')::uuid
    when tbl = 'project_budgets' then (select p.org_id from projects p where p.id = (rec ->> 'project_id')::uuid)
    else audit_org_id_before_crew(tbl, rec)
  end
$$;
revoke execute on function audit_org_id(text, jsonb) from public, anon, authenticated;

create trigger audit_shifts after insert or update or delete on shifts
  for each row execute function write_audit();
create trigger audit_shift_assignments after insert or update or delete on shift_assignments
  for each row execute function write_audit();
create trigger audit_inquiries after insert or update or delete on inquiries
  for each row execute function write_audit();
create trigger audit_inquiry_recipients after insert or update or delete on inquiry_recipients
  for each row execute function write_audit();
create trigger audit_crew_requests after insert or update or delete on crew_requests
  for each row execute function write_audit();
create trigger audit_project_budgets after insert or update or delete on project_budgets
  for each row execute function write_audit();

-- Who stood on a place of crew is in its slot, not in the place. So the history keeps the name it had then, the row
-- in the log gets crew_profile: who stands on it now (after), and who stood on it before (the after of the row
-- before it). It fires after audit_shift_assignments, by name. A change of person that leaves the place as it is
-- (the supplier puts another name straight on the slot, without taking the first one off) writes no row.
create function audit_crew_person() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  place_id uuid := case when tg_op = 'DELETE' then old.id else new.id end;
  last_id bigint;
  was uuid;
begin
  if (case when tg_op = 'DELETE' then old.kind else new.kind end) <> 'crew' then return null; end if;
  select max(l.id) into last_id from audit_log l where l.table_name = 'shift_assignments' and l.record_id = place_id;
  if last_id is null then return null; end if;
  select (l.after ->> 'crew_profile')::uuid into was from audit_log l
   where l.table_name = 'shift_assignments' and l.record_id = place_id and l.id < last_id
   order by l.id desc limit 1;
  update audit_log l
     set after = case when l.after is null then null
                      else l.after || jsonb_build_object('crew_profile', crew_slot_profile(new.crew_request_slot_id)) end,
         before = case when l.before is null then null else l.before || jsonb_build_object('crew_profile', was) end
   where l.id = last_id and coalesce(l.after, l.before) is not null;
  return null;
end $$;
revoke execute on function audit_crew_person() from public, anon, authenticated;
create trigger audit_shift_assignments_person after insert or update or delete on shift_assignments
  for each row execute function audit_crew_person();

-- The name of whom a place is for, from its row in the audit log: it also works once the place is gone. A place of
-- crew without a name yet is its supplier.
create function history_place_name(rec jsonb)
returns text language sql stable security definer set search_path = public as $$
  select case rec ->> 'kind'
    when 'employee' then (select nullif(person_name(m.profile_id), '') from org_members m
                           where m.id = (rec ->> 'org_member_id')::uuid)
    when 'booking' then (select booking_person_name(b) from bookings b where b.id = (rec ->> 'booking_id')::uuid)
    when 'crew' then coalesce(nullif(person_name((rec ->> 'crew_profile')::uuid), ''),
                              (select org_display_name(r.supplier_org_id) from crew_request_slots sl
                                 join crew_requests r on r.id = sl.crew_request_id
                                where sl.id = (rec ->> 'crew_request_slot_id')::uuid))
  end
$$;
revoke execute on function history_place_name(jsonb) from public, anon, authenticated;

create function history_place_profile(rec jsonb)
returns uuid language sql stable security definer set search_path = public as $$
  select case rec ->> 'kind'
    when 'employee' then (select m.profile_id from org_members m where m.id = (rec ->> 'org_member_id')::uuid)
    when 'booking' then (select b.worker_profile_id from bookings b where b.id = (rec ->> 'booking_id')::uuid)
    when 'crew' then (rec ->> 'crew_profile')::uuid
  end
$$;
revoke execute on function history_place_profile(jsonb) from public, anon, authenticated;

-- Who was asked: the person or company of the connection.
create function history_recipient(p_recipient uuid, out name text, out profile uuid)
language sql stable security definer set search_path = public as $$
  select coalesce(nullif(person_name(c.worker_profile_id), ''), org_display_name(c.worker_org_id), c.invite_name),
         c.worker_profile_id
    from inquiry_recipients r join connections c on c.id = r.connection_id
   where r.id = p_recipient
$$;
revoke execute on function history_recipient(uuid) from public, anon, authenticated;

-- ------------------------------------------------------------------ 4. project_history
-- As 0058 with 0119, with the new rows. Every row has a group, a way (opzet, uitvragen, inplannen or dossier) and,
-- when one person did the same thing to more people or shifts within ten minutes, the names, the shifts and the
-- count of that one row. The filter Soort: project, asks, planning, dossier or cancelled.
create or replace function project_history(p_project uuid, p_before jsonb, p_filters jsonb)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  p projects;
  f jsonb := case when jsonb_typeof(p_filters) = 'object' then p_filters else '{}'::jsonb end;
  v_person uuid := list_filter_uuid(f ->> 'person');
  v_group text := case when f ->> 'group' in ('project', 'asks', 'planning', 'dossier', 'cancelled') then f ->> 'group' end;
  v_from date := list_filter_date(f ->> 'from');
  v_to date := list_filter_date(f ->> 'to');
  v_before_at timestamptz;
  v_before_id text;
  v_before_seq numeric;
begin
  select * into p from projects where id = p_project;
  if p.id is null or me is null or not exists (
       select 1 from org_members m
        where m.org_id = p.org_id and m.profile_id = me and m.is_active and m.role in ('owner', 'planner')) then
    return null;
  end if;
  if jsonb_typeof(p_before) = 'object' then
    begin
      v_before_at := (p_before ->> 'at')::timestamptz;
      v_before_id := p_before ->> 'id';
      v_before_seq := case when v_before_id like 'sig:%' then -1 else v_before_id::numeric end;
    exception when others then
      v_before_at := null;
    end;
  end if;

  return (
    with bk as (
      select b.id, b.worker_profile_id as about, booking_person_name(b) as who
        from bookings b where b.project_id = p.id and b.hiring_org_id = p.org_id),
    dos as (select d.id, d.booking_id from dossiers d where d.booking_id in (select id from bk)),
    docs as (
      select x.id, x.booking_id from documents x
       where x.org_id = p.org_id and (x.project_id = p.id or x.booking_id in (select id from bk))),
    rl as (select r.id, r.name from project_roles r where r.project_id = p.id and r.hiring_org_id = p.org_id),
    sh as (select s.id from shifts s where s.project_id = p.id),
    iq as (select i.id, i.sent_at from inquiries i where i.project_id = p.id and i.org_id = p.org_id),
    lg as (
      select a.* from audit_log a
       where a.org_id = p.org_id
         and a.table_name in ('projects', 'project_roles', 'project_role_certificates', 'bookings', 'terms_proposals',
                              'dossiers', 'dossier_decisions', 'dossier_answers', 'documents', 'project_leads',
                              'project_budgets', 'shifts', 'shift_assignments', 'inquiries', 'inquiry_recipients',
                              'inquiry_responses', 'crew_requests')),
    ev (id, at, kind, actor, about, who, role, certificate, document, reason, changes, booking_id, dossier_id,
        item, mkey, k, yes, n) as (
      -- The project: made, changed, confirmed by the client, archived and back.
      select a.id::text, a.occurred_at,
             case when a.action = 'insert' then 'project.created'
                  when a.before ->> 'archived_at' is null and a.after ->> 'archived_at' is not null then 'project.archived'
                  when a.before ->> 'archived_at' is not null and a.after ->> 'archived_at' is null then 'project.unarchived'
                  when a.before ->> 'client_confirmed_at' is null and a.after ->> 'client_confirmed_by' is not null then 'project.client_confirmed'
                  when a.before ->> 'client_confirmed_at' is not null and a.after ->> 'client_confirmed_at' is null then 'project.client_option'
                  when jsonb_array_length(ch.changes) > 0 then 'project.edited' end,
             a.actor_id, null::uuid, null::text, null::text, null::text, null::text, null::text,
             case when a.action = 'update' and (a.before ->> 'archived_at' is null) = (a.after ->> 'archived_at' is null)
                  then ch.changes end,
             null::uuid, null::uuid, null::jsonb, 'edit', null::text, null::boolean, null::integer
        from lg a
        left join lateral (
          select coalesce(jsonb_agg(x.c order by x.n), '[]'::jsonb) as changes from (
            select 1 as n, jsonb_build_object('field', 'name', 'was', a.before -> 'name', 'becomes', a.after -> 'name') as c
             where a.before ->> 'name' is distinct from a.after ->> 'name'
            union all
            select 2, jsonb_build_object('field', 'period',
                        'was', jsonb_build_object('from', a.before -> 'starts_on', 'to', a.before -> 'ends_on'),
                        'becomes', jsonb_build_object('from', a.after -> 'starts_on', 'to', a.after -> 'ends_on'))
             where a.before ->> 'starts_on' is distinct from a.after ->> 'starts_on'
                or a.before ->> 'ends_on' is distinct from a.after ->> 'ends_on'
            union all
            select 3, jsonb_build_object('field', 'location', 'was', to_jsonb(history_place(a.before)),
                                         'becomes', to_jsonb(history_place(a.after)))
             where history_place(a.before) is distinct from history_place(a.after)
            union all
            select 4, jsonb_build_object('field', 'country', 'was', a.before -> 'country_code', 'becomes', a.after -> 'country_code')
             where a.before ->> 'country_code' is distinct from a.after ->> 'country_code') x) ch on a.action = 'update'
       where a.table_name = 'projects' and a.record_id = p.id and a.action in ('insert', 'update')
      union all
      -- The budget and the projectleider are a change of the project too, not when it was made.
      select a.id::text, a.occurred_at, 'project.edited', a.actor_id, null, null, null, null, null, null,
             jsonb_build_array(jsonb_build_object('field', 'budget', 'was', a.before -> 'amount_cents',
                                                  'becomes', a.after -> 'amount_cents')),
             null, null, null, 'edit', null, null, null
        from lg a
       where a.table_name = 'project_budgets' and a.record_id = p.id and a.occurred_at <> p.created_at
         and a.before ->> 'amount_cents' is distinct from a.after ->> 'amount_cents'
      union all
      -- Was and Nu are all the leads before and after it, from the log of project_leads up to that row.
      select a.id::text, a.occurred_at, 'project.edited', a.actor_id, null, null, null, null, null, null,
             jsonb_build_array(jsonb_build_object('field', 'lead',
               'was', (select to_jsonb(array_agg(z.name order by z.name)) from (
                         select distinct on (coalesce(l.after, l.before) ->> 'profile_id') l.action,
                                nullif(person_name((coalesce(l.after, l.before) ->> 'profile_id')::uuid), '') as name
                           from lg l
                          where l.table_name = 'project_leads' and l.record_id = p.id and l.id < a.id
                            and l.action in ('insert', 'delete')
                          order by coalesce(l.after, l.before) ->> 'profile_id', l.id desc) z
                        where z.action = 'insert' and z.name is not null),
               'becomes', (select to_jsonb(array_agg(z.name order by z.name)) from (
                         select distinct on (coalesce(l.after, l.before) ->> 'profile_id') l.action,
                                nullif(person_name((coalesce(l.after, l.before) ->> 'profile_id')::uuid), '') as name
                           from lg l
                          where l.table_name = 'project_leads' and l.record_id = p.id and l.id <= a.id
                            and l.action in ('insert', 'delete')
                          order by coalesce(l.after, l.before) ->> 'profile_id', l.id desc) z
                        where z.action = 'insert' and z.name is not null))),
             null, null, null, 'edit', null, null, null
        from lg a
       where a.table_name = 'project_leads' and a.record_id = p.id and a.action in ('insert', 'delete')
         and a.occurred_at <> p.created_at
      union all
      -- A role, and a requirement on a role.
      select a.id::text, a.occurred_at, 'role.added', a.actor_id, null, null, a.after ->> 'name', null, null, null, null,
             null, null, null, null, null, null, null
        from lg a join rl on rl.id = a.record_id
       where a.table_name = 'project_roles' and a.action = 'insert'
      union all
      select a.id::text, a.occurred_at, 'role.requirement', a.actor_id, null, null, rl.name,
             case when a.after ->> 'type_key' = 'other' then a.after ->> 'custom_name'
                  else (select t(ct.name) from certificate_types ct where ct.key = a.after ->> 'type_key') end,
             null, null, null, null, null, null, null, null, null, null
        from lg a join rl on rl.id = (a.after ->> 'project_role_id')::uuid
       where a.table_name = 'project_role_certificates' and a.action = 'insert'
      union all
      -- The shifts in Opzet: added, changed in name or time, removed.
      select a.id::text, a.occurred_at,
             case when a.action = 'insert' then 'shift.added'
                  when a.before ->> 'removed_at' is null and a.after ->> 'removed_at' is not null then 'shift.removed'
                  when a.after ->> 'removed_at' is null
                   and (a.before ->> 'name' is distinct from a.after ->> 'name'
                        or a.before ->> 'starts_at' is distinct from a.after ->> 'starts_at'
                        or a.before ->> 'ends_at' is distinct from a.after ->> 'ends_at') then 'shift.changed' end,
             a.actor_id, null, null, null, null, null, null,
             case when a.action = 'update' and a.after ->> 'removed_at' is null then
               jsonb_build_array(jsonb_build_object('field', 'shift',
                 'was', jsonb_build_object('name', a.before -> 'name', 'day', a.before -> 'day',
                                           'from', a.before -> 'starts_at', 'to', a.before -> 'ends_at'),
                 'becomes', jsonb_build_object('name', a.after -> 'name', 'day', a.after -> 'day',
                                               'from', a.after -> 'starts_at', 'to', a.after -> 'ends_at'))) end,
             null, null,
             jsonb_build_object('name', coalesce(a.after, a.before) -> 'name', 'day', coalesce(a.after, a.before) -> 'day'),
             -- k is the shift: one shift changed twice in a few minutes is one shift.
             'shift', a.record_id::text, null, null
        from lg a join sh on sh.id = a.record_id
       where a.table_name = 'shifts' and a.action in ('insert', 'update') and a.occurred_at <> p.created_at
      union all
      -- The inquiry: sent to so many, closed. Who came later, who was taken out, who got a reminder.
      select a.id::text, a.occurred_at,
             case when a.before ->> 'sent_at' is null and a.after ->> 'sent_at' is not null then 'ask.sent'
                  when a.before ->> 'closed_at' is null and a.after ->> 'closed_at' is not null then 'ask.closed' end,
             a.actor_id, null, null, null, null, null, null, null, null, null, null, null, null, null,
             case when a.before ->> 'sent_at' is null and a.after ->> 'sent_at' is not null then
               (select count(*)::integer from inquiry_recipients r
                 where r.inquiry_id = a.record_id and r.sent_at <= a.occurred_at
                   and (r.removed_at is null or r.removed_at > a.occurred_at))
               + (select count(*)::integer from crew_requests c
                   where c.inquiry_id = a.record_id and c.sent_at <= a.occurred_at) end
        from lg a join iq on iq.id = a.record_id
       where a.table_name = 'inquiries' and a.action = 'update'
      union all
      select a.id::text, a.occurred_at,
             case when a.after ->> 'sent_at' is not null and (a.before ->> 'sent_at') is null
                       and iq.sent_at < (a.after ->> 'sent_at')::timestamptz then 'ask.added'
                  when a.before ->> 'removed_at' is null and a.after ->> 'removed_at' is not null then 'ask.removed'
                  when a.after ->> 'reminded_at' is not null
                       and a.before ->> 'reminded_at' is distinct from a.after ->> 'reminded_at' then 'ask.reminded' end,
             a.actor_id, hr.profile, hr.name, null, null, null, null, null, null, null, null, 'ask', null, null, null
        from lg a join iq on iq.id = (coalesce(a.after, a.before) ->> 'inquiry_id')::uuid
        cross join lateral history_recipient(a.record_id) hr
       where a.table_name = 'inquiry_recipients' and a.action in ('insert', 'update')
      union all
      -- An answer: per place yes or not, as one row per person. Other terms asked. Never what they are.
      select a.id::text, a.occurred_at,
             case when a.action = 'insert'
                    or a.before ->> 'answer' is distinct from a.after ->> 'answer'
                    or a.before ->> 'available_days' is distinct from a.after ->> 'available_days'
                    or a.before ->> 'changed_at' is distinct from a.after ->> 'changed_at' then 'ask.answered' end,
             a.actor_id, hr.profile, hr.name, null, null, null, null, null, null, null, null,
             a.after ->> 'recipient_id', a.after ->> 'inquiry_item_id', a.after ->> 'answer' in ('yes', 'partly'), null
        from lg a cross join lateral history_recipient((a.after ->> 'recipient_id')::uuid) hr
       where a.table_name = 'inquiry_responses' and a.action in ('insert', 'update')
         and exists (select 1 from inquiry_items it join iq on iq.id = it.inquiry_id
                      where it.id = (a.after ->> 'inquiry_item_id')::uuid)
      union all
      select a.id::text || '.1', a.occurred_at, 'ask.terms', a.actor_id, hr.profile, hr.name,
             null, null, null, null, null, null, null, null, a.after ->> 'recipient_id', null, null, null
        from lg a cross join lateral history_recipient((a.after ->> 'recipient_id')::uuid) hr
       where a.table_name = 'inquiry_responses' and a.after ->> 'terms_decision' = 'pending'
         and a.before ->> 'terms_decision' is distinct from 'pending'
         and exists (select 1 from inquiry_items it join iq on iq.id = it.inquiry_id
                      where it.id = (a.after ->> 'inquiry_item_id')::uuid)
      union all
      -- A supplier of crew: gave names, could not, the request was taken back.
      select a.id::text, a.occurred_at,
             case when a.before ->> 'names_given_at' is null and a.after ->> 'names_given_at' is not null then 'crew.names'
                  when a.before ->> 'declined_at' is null and a.after ->> 'declined_at' is not null then 'crew.declined'
                  when a.before ->> 'cancelled_at' is null and a.after ->> 'cancelled_at' is not null then 'crew.cancelled' end,
             a.actor_id, null, org_display_name((a.after ->> 'supplier_org_id')::uuid), null, null, null,
             case when a.before ->> 'declined_at' is null and a.after ->> 'declined_at' is not null
                  then a.after ->> 'decline_message' end,
             null, null, null, null, null, null, null, null
        from lg a
       where a.table_name = 'crew_requests' and a.action = 'update' and (a.after ->> 'project_id')::uuid = p.id
      union all
      -- Inplannen: someone on a place, vastgelegd, off a place. Asking a supplier is not yet someone.
      select a.id::text, a.occurred_at,
             case when a.action = 'insert' and a.after ->> 'state' in ('provisional', 'planned', 'pending', 'accepted', 'crew') then 'place.set'
                  when a.action = 'update' and a.before ->> 'state' = 'requested' and a.after ->> 'state' = 'crew' then 'place.set'
                  -- The supplier took his person off: the place waits for a name again.
                  when a.action = 'update' and a.before ->> 'state' in ('crew', 'crew_change')
                       and a.after ->> 'state' = 'requested' then 'place.removed'
                  when a.action = 'update' and a.before ->> 'confirmed_at' is null and a.after ->> 'confirmed_at' is not null
                       and a.after ->> 'state' <> 'removed' then 'place.firm'
                  when a.action = 'delete' and a.before ->> 'state' not in ('requested', 'removed', 'declined') then 'place.removed'
                  when a.action = 'update' and a.after ->> 'state' = 'removed'
                       and a.before ->> 'state' not in ('requested', 'removed', 'declined') then 'place.removed' end,
             a.actor_id, history_place_profile(pl.rec), history_place_name(pl.rec),
             null, null, null, null, null, (coalesce(a.after, a.before) ->> 'booking_id')::uuid, null, null, 'place',
             null, null, null
        from lg a join sh on sh.id = (coalesce(a.after, a.before) ->> 'shift_id')::uuid
        -- Whom it is about: who stands on it, or who stood on it when he came off (crew).
        cross join lateral (select coalesce(a.after, a.before)
                                   || jsonb_build_object('crew_profile', coalesce(a.after ->> 'crew_profile',
                                                                                  a.before ->> 'crew_profile')) as rec) pl
       where a.table_name = 'shift_assignments'
      union all
      -- The jobs, as booking_timeline (0057): a change of state, and a job born sent or accepted from an inquiry.
      select a.id::text, a.occurred_at,
             case a.after ->> 'state'
               when 'sent' then 'booking.sent'
               when 'accepted' then 'booking.accepted'
               when 'declined' then 'booking.declined'
               when 'cancelled' then case when a.after ->> 'cancelled_by_side' = 'worker' then 'booking.withdrew'
                                          else 'booking.cancelled' end
             end,
             a.actor_id, bk.about, bk.who, null, null, null,
             case when a.after ->> 'state' = 'cancelled' then a.after ->> 'cancel_reason' end, null, bk.id, null,
             null, null, null, null, null
        from lg a join bk on bk.id = a.record_id
       where a.table_name = 'bookings' and a.action = 'update'
         and a.before ->> 'state' is distinct from a.after ->> 'state'
      union all
      select a.id::text, a.occurred_at, 'booking.sent', a.actor_id, bk.about, bk.who, null, null, null, null, null, bk.id, null,
             null, null, null, null, null
        from lg a join bk on bk.id = a.record_id
       where a.table_name = 'bookings' and a.action = 'insert' and a.after ->> 'state' in ('sent', 'accepted')
      union all
      select a.id::text || '.1', a.occurred_at, 'booking.accepted', null, bk.about, bk.who, null, null, null, null, null, bk.id, null,
             null, null, null, null, null
        from lg a join bk on bk.id = a.record_id
       where a.table_name = 'bookings' and a.action = 'insert' and a.after ->> 'state' = 'accepted'
      union all
      -- Other terms on a job: by who proposed them, and accepted. Never the terms.
      select a.id::text, a.occurred_at, 'terms.proposed', (a.after ->> 'proposed_by')::uuid, bk.about, bk.who,
             null, null, null, null, null, bk.id, null, null, null, null, null, null
        from lg a join bk on bk.id = (a.after ->> 'booking_id')::uuid
       where a.table_name = 'terms_proposals' and a.action = 'insert'
         and a.record_id is distinct from booking_opening_proposal(bk.id)
      union all
      select case when a.action = 'insert' then a.id::text || '.1' else a.id::text end,
             coalesce((a.after ->> 'responded_at')::timestamptz, a.occurred_at), 'terms.accepted',
             coalesce((a.after ->> 'responded_by')::uuid, a.actor_id), bk.about, bk.who, null, null, null, null, null, bk.id, null,
             null, null, null, null, null
        from lg a join bk on bk.id = (a.after ->> 'booking_id')::uuid
       where a.table_name = 'terms_proposals' and a.after ->> 'state' = 'accepted'
         and (a.action = 'insert' or (a.action = 'update' and a.before ->> 'state' is distinct from 'accepted'))
         and a.record_id is distinct from booking_opening_proposal(bk.id)
      union all
      -- The dossiers: completed, locked, withdrawn with the reason, a decision, a changed answer. Never what.
      select a.id::text, a.occurred_at,
             case when a.after ->> 'state' = 'locked' and a.before ->> 'state' <> 'locked' then 'dossier.locked'
                  when a.after ->> 'state' = 'withdrawn' and a.before ->> 'state' <> 'withdrawn' then 'dossier.withdrawn'
                  when a.after ->> 'answers_confirmed_at' is not null and a.before ->> 'answers_confirmed_at' is null
                    then 'dossier.completed' end,
             a.actor_id, bk.about, bk.who, null, null, null,
             case when a.after ->> 'state' = 'withdrawn' and a.before ->> 'state' <> 'withdrawn' then a.after ->> 'withdrawn_reason' end,
             null, bk.id, dos.id, null, null, null, null, null
        from lg a join dos on dos.id = a.record_id join bk on bk.id = dos.booking_id
       where a.table_name = 'dossiers' and a.action = 'update'
      union all
      select a.id::text, a.occurred_at, 'dossier.decided', a.actor_id, bk.about, bk.who, null, null, null, null, null, bk.id, dos.id,
             null, null, null, null, null
        from lg a join dos on dos.id = (a.after ->> 'dossier_id')::uuid join bk on bk.id = dos.booking_id
       where a.table_name = 'dossier_decisions' and a.action = 'insert'
      union all
      select a.id::text, a.occurred_at, 'answer.changed', a.actor_id, bk.about, bk.who, null, null, null, null, null, bk.id, dos.id,
             null, null, null, null, null
        from lg a join dos on dos.id = (a.after ->> 'dossier_id')::uuid join bk on bk.id = dos.booking_id
       where a.table_name = 'dossier_answers' and a.action = 'update'
         and a.before ->> 'value' is distinct from a.after ->> 'value'
      union all
      -- The documents of the project and of its jobs: added, withdrawn, signed.
      select a.id::text, a.occurred_at,
             case when a.action = 'insert' then 'document.added'
                  when a.after ->> 'withdrawn_at' is not null and a.before ->> 'withdrawn_at' is null then 'document.withdrawn' end,
             a.actor_id, bk.about, bk.who, null, null, a.after ->> 'title', null, null, docs.booking_id,
             (a.after ->> 'generated_from_dossier_id')::uuid, null, null, null, null, null
        from lg a join docs on docs.id = a.record_id left join bk on bk.id = docs.booking_id
       where a.table_name = 'documents' and a.action in ('insert', 'update')
      union all
      -- A signature is not in the audit log: it is its own record, which never changes (DATABASE 7.2).
      select 'sig:' || s.id::text, s.signed_at, 'document.signed', null, sr.signer_profile_id, s.signer_name,
             null, null, x.title, null, null, x.booking_id, x.generated_from_dossier_id, null, null, null, null, null
        from signatures s
        join signature_requests sr on sr.id = s.signature_request_id
        join documents x on x.id = sr.document_id
       where x.id in (select id from docs)),
    events as (
      -- One transaction gives its audit rows the same moment: within it the audit id says what came first,
      -- as a number (999 before 1000), with .1 for the second event of one row. A signature sorts below.
      select e.*,
             case when e.kind in ('booking.cancelled', 'booking.withdrew', 'dossier.withdrawn', 'document.withdrawn',
                                  'crew.cancelled', 'ask.removed') then 'cancelled'
                  when split_part(e.kind, '.', 1) in ('project', 'role', 'shift') then 'project'
                  when split_part(e.kind, '.', 1) in ('ask', 'crew', 'booking', 'terms') then 'asks'
                  when split_part(e.kind, '.', 1) = 'place' then 'planning'
                  else 'dossier' end as grp,
             case when e.id like 'sig:%' then -1 else e.id::numeric end as seq
        from ev e where e.kind is not null),
    selected as (
      select e.* from events e
       where (v_person is null or e.actor = v_person or e.about = v_person)
         and (v_group is null or e.grp = v_group)
         and (v_from is null or (e.at at time zone 'Europe/Amsterdam')::date >= v_from)
         and (v_to is null or (e.at at time zone 'Europe/Amsterdam')::date <= v_to)),
    -- What one person did of one kind, each within ten minutes of the one before, is one row. An answer is one
    -- row per person who answered, a change of the project one row per form.
    ordered as (
      select s.*,
             case when s.mkey is null or (s.kind like 'project.%' and s.kind <> 'project.edited') then s.id
                  else s.kind || '|' || coalesce(s.actor::text, '') || '|' || s.mkey end as part
        from selected s),
    islands as (
      select o.*, sum(case when o.prev is null or o.at - o.prev > interval '10 minutes' then 1 else 0 end)
                    over (partition by o.part order by o.at, o.seq, o.id collate "C") as isle
        from (select o.*, lag(o.at) over (partition by o.part order by o.at, o.seq, o.id collate "C") as prev
                from ordered o) o),
    merged as (
      select (array_agg(i.id order by i.at desc, i.seq desc, i.id collate "C" desc))[1] as id,
             max(i.at) as at, min(i.kind) as kind, min(i.grp) as grp,
             (array_agg(i.seq order by i.at desc, i.seq desc))[1] as seq,
             (array_agg(i.actor order by i.at desc, i.seq desc))[1] as actor,
             (array_agg(i.who order by i.at desc, i.seq desc) filter (where i.who is not null))[1] as who,
             (array_agg(i.role order by i.at desc, i.seq desc))[1] as role,
             (array_agg(i.certificate order by i.at desc, i.seq desc))[1] as certificate,
             (array_agg(i.document order by i.at desc, i.seq desc))[1] as document,
             (array_agg(i.reason order by i.at desc, i.seq desc))[1] as reason,
             (array_agg(i.booking_id order by i.at desc, i.seq desc))[1] as booking_id,
             (array_agg(i.dossier_id order by i.at desc, i.seq desc))[1] as dossier_id,
             (select coalesce(jsonb_agg(e.v order by x.at, x.seq, e.o), '[]'::jsonb)
                from islands x, jsonb_array_elements(coalesce(x.changes, '[]'::jsonb)) with ordinality e(v, o)
               where x.part = i.part and x.isle = i.isle) as changes,
             coalesce(jsonb_agg(distinct to_jsonb(i.who)) filter (where i.who is not null), '[]'::jsonb) as names,
             -- Per shift the last name and day it had.
             (select coalesce(jsonb_agg(l.item order by l.at, l.seq), '[]'::jsonb)
                from (select distinct on (coalesce(x.k, x.id)) x.item, x.at, x.seq from islands x
                       where x.part = i.part and x.isle = i.isle and x.item is not null
                       order by coalesce(x.k, x.id), x.at desc, x.seq desc) l) as items,
             case when max(i.n) is not null then sum(i.n)::integer
                  else count(distinct coalesce(i.k, i.id))::integer end as n,
             -- Of an answer changed within the ten minutes, the last one counts.
             case when bool_or(i.yes is not null)
                  then (select count(*) filter (where l.yes)::integer
                          from (select distinct on (x.k) x.k, x.yes from islands x
                                 where x.part = i.part and x.isle = i.isle and x.k is not null
                                 order by x.k, x.at desc, x.seq desc) l) end as yes
        from islands i
       group by i.part, i.isle),
    paged as (
      select m.* from merged m
       where v_before_at is null or m.at < v_before_at
          or (m.at = v_before_at and (m.seq < v_before_seq
              or (m.seq = v_before_seq and m.id collate "C" < coalesce(v_before_id, '') collate "C")))),
    page as (
      select s.*, row_number() over (order by s.at desc, s.seq desc, s.id collate "C" desc) as rn
        from paged s order by s.at desc, s.seq desc, s.id collate "C" desc limit 51)
    select jsonb_build_object(
      'rows', (select coalesce(jsonb_agg(jsonb_build_object(
                 'id', g.id, 'at', g.at, 'kind', g.kind, 'group', g.grp,
                 'actor', nullif(person_name(g.actor), ''), 'name', g.who,
                 'names', case when jsonb_array_length(g.names) > 1 then g.names end,
                 'count', g.n, 'yes', g.yes, 'items', g.items,
                 'role', g.role, 'certificate', g.certificate, 'document', g.document, 'reason', g.reason,
                 'fields', coalesce((select jsonb_agg(z.field order by z.o)
                                       from (select e.v ->> 'field' as field, min(e.o) as o
                                               from jsonb_array_elements(g.changes) with ordinality e(v, o) group by 1) z),
                                    '[]'::jsonb),
                 'changes', g.changes,
                 'way', case when g.kind like 'shift.%' or g.kind like 'role.%' then 'opzet'
                             when g.kind like 'ask.%' or g.kind like 'crew.%' then 'uitvragen'
                             when g.kind like 'place.%' or g.kind like 'booking.%' or g.kind like 'terms.%' then 'inplannen'
                             when g.dossier_id is not null then 'dossier' end,
                 'bookingId', g.booking_id, 'dossierId', g.dossier_id) order by g.rn), '[]'::jsonb)
                 from page g where g.rn <= 50),
      'next', (select jsonb_build_object('at', g.at, 'id', g.id) from page g
                where g.rn = 50 and exists (select 1 from page x where x.rn = 51)),
      'people', (select coalesce(jsonb_agg(jsonb_build_object('id', x.pid, 'name', x.pname) order by x.pname, x.pid), '[]'::jsonb)
                   from (select distinct y.pid, nullif(person_name(y.pid), '') as pname
                           from (select actor as pid from events union select about from events) y
                          where y.pid is not null) x
                  where x.pname is not null)));
end $$;
revoke execute on function project_history(uuid, jsonb, jsonb) from public, anon;
grant execute on function project_history(uuid, jsonb, jsonb) to authenticated;
