-- 0080 The inquiry per shift (BOUWPLAN P.11; D4 10, E13 10, E14 11, E15 10, J2; ARCHITECTUUR 3.104).
-- Two kinds of inquiry, never mixed. A project with shifts asks from Inhuur (J2) per shift line (a shift, a role and
-- how many) or day line (a day of the project and a role, no shift): inquiries.per_shift. A project without shifts
-- keeps the inquiry of periods of 0055 as it was.
-- 1. Who manages an inquiry: owner and planner every one, a project lead the ones that only touch his own projects.
-- 2. The concept per shift (save_shift_inquiry_draft) and what can be asked (inquiry_shift_context).
-- 3. What the zzp'er sees: the shift and its times, never how many are needed; a removed shift is gone. His clash
--    per shift (a job, a block, a hold, his own calendar).
-- 4. Answering: one agreement, one proposal and one remark per project, refused as invalid_input.
-- 5. Versturen names the projects per person, for mail.inquiry.receivedShifts.
-- 6. Toewijzen per person and project (assign_inquiry_shifts_as): one job holding his shifts.
-- 7. Uitgevraagd counts per place. The readers of Inhuur and E13. A notification of an inquiry from one project
--    leads to Inhuur of that project.
-- A yes still holds the whole day (agenda, availability); holding per time comes later.

-- ------------------------------------------------------------------ 0. the kind of inquiry
alter table inquiries add column per_shift boolean not null default false;

-- ------------------------------------------------------------------ 1. who manages an inquiry
-- Owner and planner: every inquiry of the company. A project lead (E00, ARCHITECTUUR 3.89): an inquiry per shift
-- whose lines are all on projects he leads; a concept without lines only when he made it. The inquiry of periods
-- stays with owner and planner.
create or replace function manages_inquiry_of_as(p_actor uuid, p_inquiry uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from inquiries i join org_members m on m.org_id = i.org_id and m.profile_id = p_actor and m.is_active
     where i.id = p_inquiry
       and (m.role in ('owner', 'planner')
            or (m.role = 'project_lead' and i.per_shift
                and (i.created_by = p_actor or exists (select 1 from inquiry_items it where it.inquiry_id = i.id))
                and not exists (select 1 from inquiry_items it
                                 where it.inquiry_id = i.id
                                   and not exists (select 1 from project_leads pl
                                                    where pl.project_id = it.project_id and pl.profile_id = p_actor)))))
$$;

-- The same rule for the policies of 0003 and the notifications of 0064.
create or replace function manages_inquiry(target_inquiry uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select manages_inquiry_of_as(auth.uid(), target_inquiry)
$$;

-- Who hears about answers (mail.inquiry.answers): whoever manages this inquiry.
create or replace function inquiry_managers_of(p_inquiry uuid)
returns table (profile_id uuid, email text)
language sql stable security definer set search_path = public as $$
  select m.profile_id, lower(p.email)
    from inquiries i join org_members m on m.org_id = i.org_id and m.is_active
    join profiles p on p.id = m.profile_id
   where i.id = p_inquiry and manages_inquiry_of_as(m.profile_id, i.id)
$$;

-- A line on a shift that was removed after sending: no longer his to answer or anyone's to assign (P.11).
create or replace function inquiry_item_gone(p_item uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from inquiry_items it join shifts s on s.id = it.shift_id
                  where it.id = p_item and s.removed_at is not null)
$$;

-- The functions of 0055 and 0059 asked for owner or planner of the company; they now ask whether he manages this
-- inquiry. respond_to_inquiry_as tells whoever manages it, and takes no answer on a removed shift; F7 counts no such
-- line. assign_inquiry_as stays for an inquiry of periods: per shift it is assign_inquiry_shifts_as. The inquiry of
-- periods takes no project with shifts, and E14 offers none (decision 1 of P.11). Patched in place, as 0072 did.
do $$
declare
  fixes constant text[][] := array[
    ['send_inquiry_as(uuid, uuid, jsonb)', 'manages_inquiry_as(p_actor, i.org_id)', 'manages_inquiry_of_as(p_actor, i.id)'],
    ['inquiry_recipient_ids_as(uuid, uuid)', 'manages_inquiry_as(p_actor, i.org_id)', 'manages_inquiry_of_as(p_actor, i.id)'],
    ['assign_inquiry_as(uuid, uuid, text, text[])', 'manages_inquiry_as(p_actor, i.org_id)', 'manages_inquiry_of_as(p_actor, i.id)'],
    ['assign_inquiry_as(uuid, uuid, text, text[])',
     'if r.answer = ''no'' then return jsonb_build_object(''code'', ''invalid_input''); end if;',
     'if r.answer = ''no'' or i.per_shift then return jsonb_build_object(''code'', ''invalid_input''); end if;'],
    ['close_inquiry_as(uuid, uuid, text)', 'manages_inquiry_as(p_actor, i.org_id)', 'manages_inquiry_of_as(p_actor, i.id)'],
    ['remind_inquiry_as(uuid, uuid, uuid)', 'manages_inquiry_as(p_actor, i.org_id)', 'manages_inquiry_of_as(p_actor, i.id)'],
    ['inquiry_detail(uuid)', 'manages_inquiry_as(auth.uid(), i.org_id)', 'manages_inquiry_of_as(auth.uid(), i.id)'],
    -- A project lead reads no standing agreements (E00): not whether there is one, not the one an answer names.
    ['inquiry_detail(uuid)',
     '''hasAgreement'', exists (select 1 from standing_agreements s where s.connection_id = c.id and s.state = ''signed''))',
     '''hasAgreement'', case when manages_inquiry_as(auth.uid(), i.org_id) then
                          exists (select 1 from standing_agreements s where s.connection_id = c.id and s.state = ''signed'') end)'],
    ['inquiry_detail(uuid)',
     'jsonb_agg(inquiry_response_view(r) order by r.responded_at)',
     'jsonb_agg(case when manages_inquiry_as(auth.uid(), i.org_id) then inquiry_response_view(r)
                     else inquiry_response_view(r) - ''agreementId'' - ''agreementName'' end order by r.responded_at)'],
    -- E13 counts no line of a removed shift (decisions 7 and 9 of P.11).
    ['inquiry_overview(uuid)',
     'select coalesce(sum(it.places), 0) from inquiry_items it where it.inquiry_id = i.id)',
     'select coalesce(sum(it.places), 0) from inquiry_items it where it.inquiry_id = i.id and not inquiry_item_gone(it.id))'],
    ['inquiry_overview(uuid)',
     'where it.inquiry_id = i.id and r.outcome = ''assigned'')',
     'where it.inquiry_id = i.id and r.outcome = ''assigned'' and not inquiry_item_gone(it.id))'],
    ['inquiry_overview(uuid)',
     'where it.inquiry_id = i.id and r.outcome is null and r.answer in (''yes'', ''partly''))',
     'where it.inquiry_id = i.id and r.outcome is null and r.answer in (''yes'', ''partly'') and not inquiry_item_gone(it.id))'],
    -- deadline_inquiry goes to whoever made the inquiry while he manages it, a project lead too.
    ['run_reminders()', 'manages_inquiry_as(created_by, org_id)', 'manages_inquiry_of_as(created_by, id)'],
    ['respond_to_inquiry_as(uuid, uuid, jsonb)', 'inquiry_managers(i.org_id)', 'inquiry_managers_of(i.id)'],
    -- An inquiry per shift has up to 500 lines, and Kan ik alles answers them in one go.
    ['respond_to_inquiry_as(uuid, uuid, jsonb)', 'jsonb_array_length(p_answers) > 100', 'jsonb_array_length(p_answers) > 500'],
    ['respond_to_inquiry_as(uuid, uuid, jsonb)',
     'and id <> all (rc.skipped_items);',
     'and id <> all (rc.skipped_items)
         and not exists (select 1 from shifts s where s.id = inquiry_items.shift_id and s.removed_at is not null);'],
    ['save_inquiry_draft(uuid, uuid, text, text, date, jsonb, uuid[], uuid[])',
     'if i.id is null or i.state <> ''draft'' then',
     'if i.id is null or i.state <> ''draft'' or i.per_shift then'],
    ['save_inquiry_draft(uuid, uuid, text, text, date, jsonb, uuid[], uuid[])',
     'and r.archived_at is null and pj.archived_at is null;',
     'and r.archived_at is null and pj.archived_at is null
         and not exists (select 1 from shifts s where s.project_id = pj.id and s.removed_at is null);'],
    ['my_inquiries(uuid)', 'it.id <> all (rc.skipped_items)', 'it.id <> all (rc.skipped_items) and not inquiry_item_gone(it.id)'],
    ['inquiry_draft_context(uuid)',
     'where pj.org_id = p_org and pj.archived_at is null and pj.ends_on >= current_date',
     'where pj.org_id = p_org and pj.archived_at is null and pj.ends_on >= current_date
         and not exists (select 1 from shifts s where s.project_id = pj.id and s.removed_at is null)'],
    -- Uitgevraagd per place: what a line asks, less who is assigned on it (decision 7 of P.11).
    ['project_planning(uuid)', 'coalesce(sum(ii.slot_count), 0)',
     'coalesce(sum(greatest(ii.slot_count - inquiry_item_assigned(ii.id), 0)), 0)']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then
      raise exception '0080: % does not contain the text to patch', fixes[i][1];
    end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
  -- The old rule dropped a whole line from Uitgevraagd once anyone on it was assigned.
  src := pg_get_functiondef('project_planning(uuid)'::regprocedure);
  if src !~ 'and not exists \(select 1 from inquiry_responses ir where ir\.inquiry_item_id = ii\.id\s+and ir\.outcome = ''assigned''\)' then
    raise exception '0080: project_planning does not contain the text to patch';
  end if;
  execute regexp_replace(src, '\s+and not exists \(select 1 from inquiry_responses ir where ir\.inquiry_item_id = ii\.id\s+and ir\.outcome = ''assigned''\)', '');
end $$;

-- ------------------------------------------------------------------ 1b. security per row
-- As 0003, with the project lead on the inquiries he manages. Writing happens through the functions; the policies
-- keep a concept to who manages it, and a line to a project he may hire for. A new inquiry by hand stays for owner
-- and planner: the project lead makes his concept with save_shift_inquiry_draft. The row itself is checked first,
-- because a new row is not yet there for manages_inquiry.
drop policy inquiries_select on inquiries;
drop policy inquiries_update on inquiries;
drop policy inquiries_delete on inquiries;
create policy inquiries_select on inquiries
  for select using (
    has_org_role(org_id, array['owner','planner']::org_role[])
    or manages_inquiry(id)
    or is_inquiry_recipient(id)
  );
create policy inquiries_update on inquiries
  for update using (state = 'draft' and (has_org_role(org_id, array['owner','planner']::org_role[]) or manages_inquiry(id)))
  with check (state = 'draft' and (has_org_role(org_id, array['owner','planner']::org_role[]) or manages_inquiry(id)));
create policy inquiries_delete on inquiries
  for delete using (state = 'draft' and (has_org_role(org_id, array['owner','planner']::org_role[]) or manages_inquiry(id)));

-- Who got an inquiry per shift reads its lines only through my_inquiry and get_inquiry_by_token: never how many
-- are asked, a removed shift or a project he was skipped for (decisions 5, 8 and 9 of P.11).
create or replace function inquiry_is_per_shift(target_inquiry uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from inquiries i where i.id = target_inquiry and i.per_shift)
$$;
drop policy inquiry_items_select on inquiry_items;
create policy inquiry_items_select on inquiry_items
  for select using (manages_inquiry(inquiry_id) or (is_inquiry_recipient(inquiry_id) and not inquiry_is_per_shift(inquiry_id)));

drop policy inquiry_items_write on inquiry_items;
create policy inquiry_items_write on inquiry_items
  for all using (
    exists (select 1 from inquiries i
             where i.id = inquiry_id and i.state = 'draft' and manages_inquiry(i.id))
  )
  with check (
    exists (select 1 from inquiries i
              join project_roles pr on pr.hiring_org_id = i.org_id
             where i.id = inquiry_id
               and i.state = 'draft'
               and pr.id = project_role_id
               and pr.project_id = inquiry_items.project_id
               and pr.archived_at is null
               and manages_inquiry(i.id)
               and can_manage_bookings(i.org_id, inquiry_items.project_id))
  );

-- ------------------------------------------------------------------ 2. the concept per shift (E14 as a panel)
-- What a shift and role need, and how many of those places are filled, held or asked. Filled as Inhuur counts it
-- (0078); open is what nobody holds yet (invited counts as held).
create or replace function shift_need_view(p_shift uuid, p_role uuid, p_needed integer)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'roleId', p_role, 'roleName', (select r.name from project_roles r where r.id = p_role), 'needed', p_needed,
    'filled', (select count(*) from shift_assignments a where a.shift_id = p_shift and a.project_role_id = p_role
                 and assignment_state(a) in ('employee', 'accepted', 'awaiting_times', 'crew', 'crew_change')),
    'open', greatest(p_needed - (select count(*) from shift_assignments a
                                  where a.shift_id = p_shift and a.project_role_id = p_role
                                    and slot_holds(assignment_state(a))), 0),
    'inquired', (select coalesce(sum(greatest(ii.slot_count - inquiry_item_assigned(ii.id), 0)), 0)
                   from inquiry_items ii join inquiries i on i.id = ii.inquiry_id
                  where ii.shift_id = p_shift and ii.project_role_id = p_role and i.state = 'sent'))
$$;

-- One project as the panel shows it: its roles, and per day its shifts with what each role needs.
create or replace function inquiry_shift_project(p projects)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'id', p.id, 'name', p.name, 'startsOn', p.starts_on, 'endsOn', p.ends_on,
    'roles', (select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'name', r.name) order by r.name), '[]')
                from project_roles r where r.project_id = p.id and r.hiring_org_id = p.org_id and r.archived_at is null),
    'days', (select coalesce(jsonb_agg(jsonb_build_object('day', d.day,
                'shifts', (select coalesce(jsonb_agg(jsonb_build_object(
                              'id', s.id, 'name', s.name, 'startsAt', s.starts_at, 'endsAt', s.ends_at,
                              'needs', (select coalesce(jsonb_agg(shift_need_view(s.id, sn.project_role_id, sn.headcount)
                                                                  order by sn.project_role_id), '[]')
                                          from shift_needs sn where sn.shift_id = s.id))
                            order by s.starts_at), '[]')
                             from shifts s where s.project_id = p.id and s.day = d.day and s.removed_at is null))
              order by d.day), '[]')
               from (select generate_series(p.starts_on, p.ends_on, interval '1 day')::date as day) d))
$$;

-- What the panel offers for a project (E14 11): this project, the other projects with shifts he may hire for
-- (inquiry.new.other; a project lead only his own), and the network with its groups. Whether there is a signed
-- agreement only for owner and planner: a project lead reads no standing agreements (E00).
create or replace function inquiry_shift_context(p_project uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  p projects;
  sees_agreements boolean;
begin
  select * into p from projects where id = p_project;
  if not found or p.archived_at is not null or not can_manage_project(p.id) then return null; end if;
  sees_agreements := manages_inquiry_as(me, p.org_id);
  return jsonb_build_object(
    'orgId', p.org_id, 'feedbackDays', setting_int('inquiry_feedback_days'), 'canHire', can_hire(p.org_id),
    'project', inquiry_shift_project(p),
    'others', (select coalesce(jsonb_agg(inquiry_shift_project(o) order by o.starts_on, o.name), '[]')
                 from projects o
                where o.org_id = p.org_id and o.id <> p.id and o.archived_at is null and o.ends_on >= current_date
                  and can_manage_project(o.id)
                  and exists (select 1 from shifts s where s.project_id = o.id and s.removed_at is null)),
    'people', (select coalesce(jsonb_agg(jsonb_build_object(
        'connectionId', c.id, 'profileId', c.worker_profile_id, 'name', person_name(c.worker_profile_id),
        'orgName', org_display_name(c.worker_org_id),
        'hasAgreement', case when sees_agreements then
                          exists (select 1 from standing_agreements s where s.connection_id = c.id and s.state = 'signed') end,
        'groups', to_jsonb(array(select gm.group_id from connection_group_members gm where gm.connection_id = c.id)),
        'projects', to_jsonb(array(select distinct b.project_id from bookings b
                                    where b.hiring_org_id = p.org_id and b.state in ('sent', 'accepted')
                                      and (b.connection_id = c.id or b.worker_profile_id = c.worker_profile_id))))
        order by person_name(c.worker_profile_id)), '[]')
        from connections c where c.hiring_org_id = p.org_id and c.state = 'active'),
    'groups', (select coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'name', g.name) order by g.name), '[]')
                 from connection_groups g where g.org_id = p.org_id));
end $$;

-- Bewaren als concept, per shift (E14 11). A line is a shift line {shiftId, roleId, slotCount} or a day line
-- {roleId, day, slotCount}. A shift line: a shift of a project of the company that is not removed, a role it needs,
-- and at most as many as are open. A day line: a day of the project. Every project has shifts and is one he may
-- hire for. Title, message, date and people as save_inquiry_draft.
create or replace function save_shift_inquiry_draft(
  p_org uuid, p_inquiry uuid default null, p_title text default null, p_message text default null,
  p_feedback_by date default null, p_items jsonb default '[]', p_connections uuid[] default '{}',
  p_groups uuid[] default '{}',
  out code text, out field text, out inquiry_id uuid
)
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  i inquiries;
  x jsonb;
  s shifts;
  pr project_roles;
  pj projects;
  line_day date;
  cnt int;
  open_n int;
  people uuid[];
  lines jsonb := '[]'::jsonb;
begin
  if not exists (select 1 from org_members m where m.org_id = p_org and m.profile_id = me and m.is_active
                   and m.role in ('owner', 'planner', 'project_lead')) then
    code := 'not_found'; return;
  end if;
  if p_inquiry is not null then
    select * into i from inquiries where id = p_inquiry and org_id = p_org for update;
    if i.id is null or i.state <> 'draft' or not i.per_shift or not manages_inquiry_of_as(me, i.id) then
      code := 'not_found'; return;
    end if;
  elsif not can_hire(p_org) then
    code := 'cannot_hire'; return;
  end if;
  if length(coalesce(p_title, '')) > 200 then code := 'invalid_input'; field := 'title'; return; end if;
  if length(coalesce(p_message, '')) > 4000 then code := 'invalid_input'; field := 'message'; return; end if;
  if p_feedback_by is not null and p_feedback_by < current_date then code := 'invalid_input'; field := 'deadline'; return; end if;
  if jsonb_typeof(coalesce(p_items, '[]'::jsonb)) <> 'array' or jsonb_array_length(coalesce(p_items, '[]'::jsonb)) > 500 then
    code := 'invalid_input'; field := 'items'; return;
  end if;

  for x in select * from jsonb_array_elements(coalesce(p_items, '[]'::jsonb)) loop
    s := null;
    pr := null;
    pj := null;
    begin
      if nullif(x ->> 'shiftId', '') is not null then
        select * into s from shifts where id = (x ->> 'shiftId')::uuid and org_id = p_org and removed_at is null;
        if s.id is null then code := 'invalid_input'; field := 'items'; return; end if;
      end if;
      select * into pr from project_roles where id = (x ->> 'roleId')::uuid and hiring_org_id = p_org and archived_at is null;
      line_day := coalesce(s.day, (x ->> 'day')::date);
      cnt := coalesce((x ->> 'slotCount')::int, 1);
    exception when others then
      code := 'invalid_input'; field := 'items'; return;
    end;
    if pr.id is null or line_day is null then code := 'invalid_input'; field := 'items'; return; end if;
    select * into pj from projects where id = pr.project_id;
    if pj.archived_at is not null or pj.org_id <> p_org or not can_plan_as(me, pj.id)
       or not exists (select 1 from shifts s2 where s2.project_id = pj.id and s2.removed_at is null) then
      code := 'invalid_input'; field := 'items'; return;
    end if;
    if s.id is not null then
      select greatest(sn.headcount - (select count(*) from shift_assignments a
                                       where a.shift_id = s.id and a.project_role_id = pr.id
                                         and slot_holds(assignment_state(a))), 0)
        into open_n from shift_needs sn where sn.shift_id = s.id and sn.project_role_id = pr.id;
      if s.project_id <> pj.id or open_n is null or cnt < 1 or cnt > open_n then
        code := 'invalid_input'; field := 'items'; return;
      end if;
    elsif line_day < pj.starts_on or line_day > pj.ends_on or cnt < 1 or cnt > 999 then
      code := 'invalid_input'; field := 'items'; return;
    end if;
    lines := lines || jsonb_build_object('role', pr.id, 'project', pj.id, 'shift', s.id, 'day', line_day, 'count', cnt);
  end loop;

  select array_agg(distinct id) into people from (
    select unnest(coalesce(p_connections, '{}')) as id
    union
    select gm.connection_id from connection_group_members gm join connection_groups g on g.id = gm.group_id
     where g.id = any (coalesce(p_groups, '{}')) and g.org_id = p_org) q;
  if exists (select 1 from unnest(coalesce(people, '{}')) p
              where not exists (select 1 from connections c where c.id = p and c.hiring_org_id = p_org and c.state = 'active')) then
    -- A group may hold someone who left: only a person picked by hand counts as an error.
    if exists (select 1 from unnest(coalesce(p_connections, '{}')) p
                where not exists (select 1 from connections c where c.id = p and c.hiring_org_id = p_org and c.state = 'active')) then
      code := 'invalid_input'; field := 'who'; return;
    end if;
    select array_agg(p) into people from unnest(people) p
     where exists (select 1 from connections c where c.id = p and c.hiring_org_id = p_org and c.state = 'active');
  end if;

  perform set_config('kordis.actor_id', me::text, true);
  if i.id is null then
    insert into inquiries (org_id, title, message, feedback_by, created_by, per_shift)
    values (p_org, nullif(trim(coalesce(p_title, '')), ''), nullif(trim(coalesce(p_message, '')), ''), p_feedback_by, me, true)
    returning id into inquiry_id;
  else
    update inquiries set title = nullif(trim(coalesce(p_title, '')), ''), message = nullif(trim(coalesce(p_message, '')), ''),
                         feedback_by = p_feedback_by, updated_at = now()
     where id = i.id;
    inquiry_id := i.id;
    delete from inquiry_items where inquiry_items.inquiry_id = i.id;
    delete from inquiry_recipients where inquiry_recipients.inquiry_id = i.id;
  end if;
  insert into inquiry_items (inquiry_id, project_id, project_role_id, starts_on, ends_on, places, shift_id, slot_count, sort_order)
  select save_shift_inquiry_draft.inquiry_id, (l ->> 'project')::uuid, (l ->> 'role')::uuid, (l ->> 'day')::date,
         (l ->> 'day')::date, (l ->> 'count')::smallint, (l ->> 'shift')::uuid,
         case when l ->> 'shift' is not null then (l ->> 'count')::smallint end, (n - 1)::smallint
    from jsonb_array_elements(lines) with ordinality as t(l, n)
  on conflict do nothing;
  insert into inquiry_recipients (inquiry_id, connection_id)
  select save_shift_inquiry_draft.inquiry_id, p from unnest(coalesce(people, '{}')) p;
  code := 'ok';
end $$;

-- A concept as E14 opens it again, with its shift lines.
create or replace function inquiry_draft(p_inquiry uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'id', i.id, 'title', i.title, 'message', i.message, 'feedbackBy', i.feedback_by, 'perShift', i.per_shift,
    'items', (select coalesce(jsonb_agg(jsonb_build_object('roleId', it.project_role_id, 'projectId', it.project_id,
                'startsOn', it.starts_on, 'endsOn', it.ends_on, 'places', it.places,
                'shiftId', it.shift_id, 'slotCount', coalesce(it.slot_count, case when i.per_shift then it.places end),
                'day', case when i.per_shift then it.starts_on end) order by it.sort_order), '[]')
                from inquiry_items it where it.inquiry_id = i.id),
    'connections', to_jsonb(array(select rc.connection_id from inquiry_recipients rc where rc.inquiry_id = i.id)))
    from inquiries i
   where i.id = p_inquiry and i.state = 'draft' and manages_inquiry_of_as(auth.uid(), i.id)
$$;

-- ------------------------------------------------------------------ 3. how a line reads
-- A line as the company sees it: as 0055, with the shift, its times and how many it asks.
create or replace function inquiry_item_view(it inquiry_items)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'id', it.id, 'projectId', pj.id, 'projectName', pj.name, 'roleId', pr.id, 'roleName', pr.name,
    'startsOn', it.starts_on, 'endsOn', it.ends_on, 'places', it.places, 'countryCode', pr.work_country_code,
    'place', nullif(concat_ws(', ', nullif(pj.location_name, ''), nullif(pj.city, '')), ''),
    'projectStartsOn', pj.starts_on,
    'shiftId', it.shift_id, 'shiftName', s.name, 'startsAt', s.starts_at, 'endsAt', s.ends_at,
    'slotCount', it.slot_count, 'removedAt', s.removed_at)
    from projects pj join project_roles pr on pr.id = it.project_role_id
    left join shifts s on s.id = it.shift_id
   where pj.id = it.project_id
$$;

-- The start and the end of a line in time: the shift, else its days in Amsterdam.
create or replace function inquiry_item_span(it inquiry_items, out starts_at timestamptz, out ends_at timestamptz)
language sql stable security definer set search_path = public as $$
  select coalesce(s.starts_at, it.starts_on::timestamp at time zone 'Europe/Amsterdam'),
         coalesce(s.ends_at, (it.ends_on + 1)::timestamp at time zone 'Europe/Amsterdam')
    from (select it.shift_id) x left join shifts s on s.id = x.shift_id
$$;

-- Whether a job came from the lines of this recipient of an inquiry.
create or replace function inquiry_job_of(b bookings, p_recipient uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from inquiry_responses r2 where r2.id = b.inquiry_response_id and r2.recipient_id = p_recipient)
$$;

-- The job of an answer: as 0055, and per shift the one job of this person and project: from this inquiry, or the
-- job he already had there that Toewijzen added his shifts to.
create or replace function inquiry_response_job(r inquiry_responses)
returns bookings language sql stable security definer set search_path = public as $$
  select b.* from bookings b
   where b.inquiry_response_id = r.id
      or (r.outcome = 'assigned' and exists (
            select 1 from inquiry_items i1 join inquiries q on q.id = i1.inquiry_id and q.per_shift
              join inquiry_recipients rc on rc.id = r.recipient_id join connections c on c.id = rc.connection_id
             where i1.id = r.inquiry_item_id and b.project_id = i1.project_id and b.hiring_org_id = q.org_id
               and (inquiry_job_of(b, rc.id)
                    or (b.state in ('sent', 'accepted')
                        and (b.connection_id = c.id or b.worker_profile_id = c.worker_profile_id)))))
   order by b.inquiry_response_id = r.id desc, inquiry_job_of(b, r.recipient_id) desc, b.starts_on
   limit 1
$$;

create or replace function inquiry_response_view(r inquiry_responses)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'id', r.id, 'itemId', r.inquiry_item_id, 'recipientId', r.recipient_id, 'answer', r.answer,
    'days', to_jsonb(r.available_days), 'note', r.note, 'respondedAt', r.responded_at, 'changedAt', r.changed_at,
    'validUntil', r.valid_until, 'outcome', r.outcome, 'decidedAt', r.decided_at,
    'agreementId', r.standing_agreement_id,
    'agreementName', (select s.name from standing_agreements s where s.id = r.standing_agreement_id),
    'proposedTerms', case when r.proposed_terms_set_id is not null then terms_values(r.proposed_terms_set_id) end,
    'termsNote', r.terms_note,
    'bookingId', (inquiry_response_job(r)).id,
    'bookingState', (inquiry_response_job(r)).state)
$$;

-- His own list (inquiry.new.private), as 0055: never who else got it, and never how many are needed (D4 10). A
-- shift removed after sending is no longer his to answer.
create or replace function inquiry_for_recipient(rc inquiry_recipients)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'id', i.id, 'title', i.title, 'message', i.message, 'state', i.state, 'sentAt', i.sent_at,
    'closedAt', i.closed_at, 'feedbackBy', i.feedback_by, 'orgName', org_display_name(i.org_id),
    'senderName', person_name(i.created_by), 'holdDays', p.hold_days, 'perShift', i.per_shift,
    'holdUntil', inquiry_hold_until(rc.id),
    'items', (select coalesce(jsonb_agg((inquiry_item_view(it) - 'places' - 'slotCount' - 'removedAt') || jsonb_build_object(
                'agreements', inquiry_agreements(c.id, it.starts_on),
                'response', (select inquiry_response_view(r) from inquiry_responses r
                              where r.inquiry_item_id = it.id and r.recipient_id = rc.id))
                order by it.sort_order, it.starts_on), '[]')
                from inquiry_items it left join shifts s on s.id = it.shift_id
               where it.inquiry_id = i.id and it.id <> all (rc.skipped_items) and s.removed_at is null))
    from inquiries i join connections c on c.id = rc.connection_id join profiles p on p.id = c.worker_profile_id
   where i.id = rc.inquiry_id
$$;

-- What clashes with one line in his own diary (answer.agenda.*). A shift line by its times: a job of his on a
-- shift at that time or a job of whole days, a block on that day, a hold of another inquiry on that day (a yes holds
-- the whole day), and a busy time in an own calendar that counts (answer.agenda.own, with its name).
create or replace function inquiry_line_agenda(p_me uuid, p_inquiry uuid, item jsonb)
returns jsonb language sql stable security definer set search_path = public as $$
  with span as (
    select (item ->> 'startsOn')::date as d0, (item ->> 'endsOn')::date as d1, item ->> 'shiftId' is not null as per_shift,
           coalesce((item ->> 'startsAt')::timestamptz, (item ->> 'startsOn')::date::timestamp at time zone 'Europe/Amsterdam') as t0,
           coalesce((item ->> 'endsAt')::timestamptz, ((item ->> 'endsOn')::date + 1)::timestamp at time zone 'Europe/Amsterdam') as t1
  )
  select jsonb_build_object(
    'jobs', (select coalesce(jsonb_agg(distinct j.org_name), '[]') from (
               select org_display_name(b.hiring_org_id) as org_name from bookings b, span
                where b.worker_profile_id = p_me and b.state = 'accepted'
                  and b.starts_on <= span.d1 and b.ends_on >= span.d0
                  and (not span.per_shift or not exists (select 1 from shift_assignments a where a.booking_id = b.id))
               union all
               select org_display_name(s.org_id) from shift_assignments a join shifts s on s.id = a.shift_id, span
                where span.per_shift and s.day between span.d0 - 1 and span.d1 + 1 and s.id::text <> item ->> 'shiftId'
                  and assignment_profile(a) = p_me and slot_holds(assignment_state(a))
                  and assignment_starts(a) < span.t1 and assignment_ends(a) > span.t0) j),
    'block', exists (select 1 from availability_blocks ab, span
                      where ab.profile_id = p_me and ab.starts_on <= span.d1 and ab.ends_on >= span.d0),
    'holds', (select coalesce(jsonb_agg(distinct org_display_name(i2.org_id)), '[]')
                from span, inquiry_responses r2
                join inquiry_recipients rc2 on rc2.id = r2.recipient_id
                join connections c2 on c2.id = rc2.connection_id
                join inquiries i2 on i2.id = rc2.inquiry_id and i2.state = 'sent'
                join inquiry_items it2 on it2.id = r2.inquiry_item_id
               where c2.worker_profile_id = p_me and i2.id <> p_inquiry and r2.outcome is null
                 and r2.valid_until >= current_date and r2.answer in ('yes', 'partly')
                 and it2.starts_on <= span.d1 and it2.ends_on >= span.d0),
    'own', (select cs.name from calendar_busy_times t join calendar_sources cs on cs.id = t.source_id, span
             where cs.profile_id = p_me and cs.counts and t.starts_at < span.t1 and t.ends_at > span.t0
             order by cs.name limit 1))
    from span
$$;

-- F8: one inquiry with, per line, what clashes in his own diary. Only he sees that (answer.agenda.note).
create or replace function my_inquiry(p_inquiry uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  rc inquiry_recipients;
  view jsonb;
begin
  rc := inquiry_recipient_for(me, p_inquiry);
  if rc.id is null then return null; end if;
  if rc.viewed_at is null then update inquiry_recipients set viewed_at = now() where id = rc.id; end if;
  view := inquiry_for_recipient(rc);
  return view || jsonb_build_object('items', (
    select coalesce(jsonb_agg(item || jsonb_build_object('agenda', inquiry_line_agenda(me, p_inquiry, item)) order by ord), '[]')
      from jsonb_array_elements(view -> 'items') with ordinality as t(item, ord)));
end $$;

-- ------------------------------------------------------------------ 4. answering
-- One answer, one project (DATABASE 15.9): also for an inquiry per shift with only day lines.
create or replace function inquiry_response_same_terms()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  proj uuid;
  inq uuid;
begin
  select it.project_id, it.inquiry_id into proj, inq from inquiry_items it where it.id = new.inquiry_item_id;
  if not exists (select 1 from inquiry_items x where x.inquiry_id = inq and x.shift_id is not null)
     and not exists (select 1 from inquiries q where q.id = inq and q.per_shift) then
    return null;
  end if;
  if (select count(distinct jsonb_build_object('agreement', r.standing_agreement_id,
                                               'terms', terms_values(r.proposed_terms_set_id),
                                               'note', r.terms_note))
        from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
       where r.recipient_id = new.recipient_id and it.project_id = proj and r.answer <> 'no') > 1 then
    raise exception 'one project, one agreement and one proposal' using errcode = 'check_violation';
  end if;
  return null;
end $$;

-- As 0055, and the rules on the answer are checked before it is done: a second agreement or proposal on one
-- project, or Kan ik deels on a shift or a day, is invalid_input with nothing written, not an error at the end.
-- An answer that is refused on a later line leaves the earlier lines as they were too.
alter function respond_to_inquiry_as(uuid, uuid, jsonb) rename to respond_to_inquiry_as_unchecked;
create function respond_to_inquiry_as(p_actor uuid, p_inquiry uuid, p_answers jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  res jsonb;
begin
  begin
    res := respond_to_inquiry_as_unchecked(p_actor, p_inquiry, p_answers);
    if res ->> 'code' = 'ok' then
      set constraints inquiry_response_same_terms immediate;
    else
      raise exception 'refused' using errcode = 'KR001';
    end if;
  exception when sqlstate 'KR001' then
    null;
  when check_violation then
    if sqlerrm = 'one project, one agreement and one proposal' then
      res := jsonb_build_object('code', 'invalid_input', 'field', 'terms');
    else
      res := jsonb_build_object('code', 'invalid_input', 'field', 'answers');
    end if;
  end;
  set constraints inquiry_response_same_terms deferred;
  return res;
end $$;

-- ------------------------------------------------------------------ 5. versturen
-- As 0055, and per person the names of his projects in order of their first line (mail.inquiry.receivedShifts,
-- {projects}), and whether it asks per shift. A concept with a shift removed since is saved again first.
alter function send_inquiry_as(uuid, uuid, jsonb) rename to send_inquiry_as_without_names;
create function send_inquiry_as(p_actor uuid, p_inquiry uuid, p_tokens jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  res jsonb;
  per boolean;
begin
  if exists (select 1 from inquiries i where i.id = p_inquiry and i.state = 'draft' and manages_inquiry_of_as(p_actor, i.id))
     and exists (select 1 from inquiry_items it join shifts s on s.id = it.shift_id
                  where it.inquiry_id = p_inquiry and s.removed_at is not null) then
    return jsonb_build_object('code', 'invalid_input', 'field', 'items');
  end if;
  res := send_inquiry_as_without_names(p_actor, p_inquiry, p_tokens);
  if res ->> 'code' is distinct from 'ok' then return res; end if;
  select i.per_shift or exists (select 1 from inquiry_items it where it.inquiry_id = i.id and it.shift_id is not null)
    into per from inquiries i where i.id = p_inquiry;
  return res || jsonb_build_object('perShift', per, 'recipients', (
    select coalesce(jsonb_agg(x || jsonb_build_object('projectNames', (
             select coalesce(jsonb_agg(q.name order by q.first_day, q.name), '[]')
               from (select pj.name, min(it.starts_on) as first_day
                       from inquiry_items it join projects pj on pj.id = it.project_id
                      where it.inquiry_id = p_inquiry and it.id <> all (rc.skipped_items)
                      group by pj.id, pj.name) q)) order by ord), '[]')
      from jsonb_array_elements(res -> 'recipients') with ordinality as t(x, ord)
      join inquiry_recipients rc on rc.id = (x ->> 'recipientId')::uuid));
end $$;

-- ------------------------------------------------------------------ 6. toewijzen per person and project
-- Toewijzen (E15 10, J2): the chosen yes lines of one person on one project become one job. Within the date of his
-- answer his yes is his consent: the job is accepted and so are his shifts. After it, an ordinary invitation: the
-- job is sent and he answers per shift (P.10). Without any terms a concept for Persoon inhuren (E6, ?concept=). A
-- later Toewijzen on the same project adds to that job, also to a job he got there since the inquiry was sent. When
-- the job is accepted his other yes lines on this project get Dit keer niet at once; mail.inquiry.assignedShifts
-- says they are free again. An invitation or a concept leaves them open. Dit keer niet: only the chosen lines.
-- A full line (by slot_count), a removed shift or a second line on one shift cannot be assigned. The terms as assign_inquiry_as: what he
-- proposed, else the agreement he named, else the newest that holds; one per project (DATABASE 15.9).
create or replace function assign_inquiry_shifts_as(p_actor uuid, p_recipient uuid, p_project uuid, p_responses uuid[],
                                                    p_action text, p_token_hashes text[] default '{}')
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  rc inquiry_recipients;
  i inquiries;
  c connections;
  pj projects;
  r0 inquiry_responses;
  sa standing_agreements;
  b bookings;
  set_id uuid;
  result text;
  chosen uuid[];
  first_day date;
  last_day date;
  low date;
  term date;
  bk uuid;
  made boolean := false;
  deadline timestamptz;
  email text;
  slot_state text;
  left_over int := 0;
  ids uuid[] := '{}';
  added int := 0;
begin
  if p_action is null or p_action not in ('assign', 'not_this_time') then return jsonb_build_object('code', 'invalid_input'); end if;
  select * into rc from inquiry_recipients where id = p_recipient;
  select * into i from inquiries where id = rc.inquiry_id for update;
  if rc.id is null or i.id is null or not manages_inquiry_of_as(p_actor, i.id) then
    return jsonb_build_object('code', 'not_found');
  end if;
  select * into pj from projects where id = p_project;
  if pj.id is null or not exists (select 1 from inquiry_items it where it.inquiry_id = i.id and it.project_id = pj.id) then
    return jsonb_build_object('code', 'not_found');
  end if;
  if not i.per_shift then return jsonb_build_object('code', 'invalid_input'); end if;
  select array_agg(distinct x) into chosen from unnest(coalesce(p_responses, '{}')) x where x is not null;
  if coalesce(cardinality(chosen), 0) = 0 or cardinality(chosen) > 500
     or (select count(*) from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
          where r.id = any (chosen) and r.recipient_id = rc.id and it.project_id = pj.id) <> cardinality(chosen) then
    return jsonb_build_object('code', 'invalid_input');
  end if;
  perform 1 from inquiry_responses where id = any (chosen) for update;
  select * into c from connections where id = rc.connection_id;
  -- A deleted person gets no mail (the function sends none without an address) and no notification.
  email := (select lower(p.email) from profiles p where p.id = c.worker_profile_id and p.deleted_at is null);
  if i.state <> 'sent' then return jsonb_build_object('code', 'conflict', 'reason', 'closed'); end if;
  if exists (select 1 from inquiry_responses r where r.id = any (chosen) and r.outcome is not null) then
    return jsonb_build_object('code', 'conflict', 'reason', 'decided');
  end if;
  perform set_config('kordis.actor_id', p_actor::text, true);

  if p_action = 'not_this_time' then
    update inquiry_responses set outcome = 'not_this_time', decided_by = p_actor, decided_at = now() where id = any (chosen);
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
    select c.worker_profile_id, c.worker_org_id, 'inquiry_not_this_time', 'inquiries', i.id where email is not null;
    return jsonb_build_object('code', 'ok', 'result', 'not_this_time', 'count', cardinality(chosen), 'email', email,
                              'name', person_name(c.worker_profile_id), 'orgName', org_display_name(i.org_id),
                              'projectName', pj.name, 'projectId', pj.id, 'inquiryId', i.id);
  end if;

  if exists (select 1 from inquiry_responses r where r.id = any (chosen) and r.answer = 'no') then
    return jsonb_build_object('code', 'invalid_input');
  end if;
  -- One place per shift: two lines of one shift in other roles cannot both be his.
  if exists (select 1 from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
              where r.id = any (chosen) and it.shift_id is not null
              group by it.shift_id having count(*) > 1) then
    return jsonb_build_object('code', 'invalid_input');
  end if;
  if exists (select 1 from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
               join shifts s on s.id = it.shift_id
              where r.id = any (chosen) and s.removed_at is not null) then
    return jsonb_build_object('code', 'conflict', 'reason', 'removed');
  end if;
  if exists (select 1 from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
              where r.id = any (chosen) and inquiry_item_assigned(it.id) >= coalesce(it.slot_count, it.places)) then
    return jsonb_build_object('code', 'conflict', 'reason', 'full');
  end if;
  if c.state <> 'active' then return jsonb_build_object('code', 'conflict', 'reason', 'connection'); end if;
  if pj.archived_at is not null
     or exists (select 1 from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
                  join project_roles pr on pr.id = it.project_role_id
                 where r.id = any (chosen) and pr.archived_at is not null) then
    return jsonb_build_object('code', 'not_found');
  end if;
  if not can_hire(i.org_id) then return jsonb_build_object('code', 'cannot_hire'); end if;

  select min(it.starts_on), max(it.ends_on) into first_day, last_day
    from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id where r.id = any (chosen);
  select min(r.valid_until) into term from inquiry_responses r where r.id = any (chosen);
  select r.* into r0 from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
   where r.id = any (chosen) order by it.starts_on, r.responded_at limit 1;
  if r0.standing_agreement_id is not null then
    select * into sa from standing_agreements s
     where s.id = r0.standing_agreement_id and s.state = 'signed' and s.effective_from <= first_day;
  end if;
  if sa.id is null then
    select * into sa from standing_agreements s
     where s.connection_id = c.id and s.state = 'signed' and s.effective_from <= first_day
     order by s.effective_from desc limit 1;
  end if;
  set_id := coalesce(r0.proposed_terms_set_id, sa.terms_set_id);

  -- The job this person already has on this project: from this inquiry, or one sent or accepted since it was sent
  -- (one job per person and project).
  select b2.* into b from bookings b2
   where b2.project_id = pj.id and b2.hiring_org_id = i.org_id
     and (b2.connection_id = c.id or b2.worker_profile_id = c.worker_profile_id)
     and (b2.state in ('sent', 'accepted') or (b2.state = 'draft' and inquiry_job_of(b2, rc.id)))
   order by inquiry_job_of(b2, rc.id) desc, b2.created_at limit 1
   for update of b2;

  if b.id is not null then
    -- A shift he already holds on that job is not his twice.
    if exists (select 1 from shift_assignments a join inquiry_items it on it.shift_id = a.shift_id
                 join inquiry_responses r on r.inquiry_item_id = it.id
                where a.booking_id = b.id and r.id = any (chosen) and a.state not in ('removed', 'declined')) then
      return jsonb_build_object('code', 'invalid_input');
    end if;
    bk := b.id;
    result := case b.state when 'accepted' then case when term >= current_date then 'accepted' else 'added' end
                           when 'sent' then 'added' else 'draft' end;
    slot_state := case when result = 'accepted' then 'accepted' else 'pending' end;
    update bookings set starts_on = least(starts_on, first_day), ends_on = greatest(ends_on, last_day), updated_at = now()
     where id = bk and (starts_on > first_day or ends_on < last_day);
  else
    result := case when set_id is null then 'draft' when term >= current_date then 'accepted' else 'invited' end;
    slot_state := case when result = 'accepted' then 'accepted' else 'pending' end;
    if result = 'invited' and (coalesce(array_length(p_token_hashes, 1), 0) < 1 or length(p_token_hashes[1]) < 32) then
      raise exception 'A token is missing for the job';
    end if;
    deadline := case when result = 'invited' then default_response_deadline(first_day) end;
    insert into bookings (project_id, hiring_org_id, worker_profile_id, worker_org_id, connection_id, starts_on, ends_on,
                          work_country_code, terms_set_id, standing_agreement_id, terms_confirmed_at, origin,
                          inquiry_response_id, state, invited_at, responded_at, response_deadline)
    values (pj.id, i.org_id, c.worker_profile_id, c.worker_org_id, c.id, first_day, last_day,
            (select pr.work_country_code from project_roles pr where pr.id = (select it.project_role_id from inquiry_items it
                                                                              where it.id = r0.inquiry_item_id)),
            set_id, sa.id, case when result = 'accepted' then now() end, 'inquiry', r0.id,
            case result when 'accepted' then 'accepted'::booking_state when 'invited' then 'sent'::booking_state
                        else 'draft'::booking_state end,
            case when result <> 'draft' then now() end, case when result = 'accepted' then now() end, deadline)
    returning id into bk;
    made := true;
    if result = 'accepted' and r0.proposed_terms_set_id is not null then
      insert into terms_proposals (booking_id, terms_set_id, side, proposed_by, note, state, responded_by, responded_at)
      values (bk, r0.proposed_terms_set_id, 'worker', c.worker_profile_id, r0.terms_note, 'accepted', p_actor, now());
    elsif result = 'invited' and (sa.id is null or set_id is distinct from sa.terms_set_id) then
      insert into terms_proposals (booking_id, terms_set_id, side, proposed_by, note)
      values (bk, set_id, 'hiring_org', p_actor, r0.terms_note);
    end if;
    if result = 'invited' then
      insert into access_tokens (purpose, token_hash, subject_id, org_id, email, expires_at, created_by)
      values ('booking_invite', p_token_hashes[1], bk, i.org_id, email,
              least((first_day + 1)::timestamptz, now() + make_interval(days => setting_int('link_days_booking'))), p_actor);
    end if;
    if result <> 'draft' then perform use_free_dossier(i.org_id); end if;
  end if;

  insert into booking_roles (booking_id, project_role_id)
  select distinct bk, it.project_role_id from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
   where r.id = any (chosen)
     and not exists (select 1 from booking_roles br where br.booking_id = bk and br.project_role_id = it.project_role_id);
  for r0 in select r.* from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
             where r.id = any (chosen) and it.shift_id is not null loop
    insert into shift_assignments (shift_id, project_role_id, kind, booking_id, state, created_by)
    select it.shift_id, it.project_role_id, 'booking', bk, slot_state, p_actor from inquiry_items it where it.id = r0.inquiry_item_id
    on conflict (shift_id, booking_id) where booking_id is not null
    do update set state = excluded.state, project_role_id = excluded.project_role_id, updated_at = now()
     where shift_assignments.state in ('removed', 'declined');
    if found then added := added + 1; end if;
  end loop;

  update inquiry_responses set outcome = 'assigned', decided_by = p_actor, decided_at = now() where id = any (chosen);
  -- Only mail.inquiry.assignedShifts tells him the rest is free; an invitation or a concept leaves the rest open.
  if result = 'accepted' then
    with rest as (
      update inquiry_responses r set outcome = 'not_this_time', decided_by = p_actor, decided_at = now()
        from inquiry_items it
       where it.id = r.inquiry_item_id and it.inquiry_id = i.id and it.project_id = pj.id
         and r.recipient_id = rc.id and r.outcome is null and r.answer <> 'no'
      returning r.id)
    select count(*) into left_over from rest;
  end if;

  if email is not null then
    if result = 'invited' then
      ids := notify_many(array[c.worker_profile_id], c.worker_org_id, 'job_invited', 'bookings', bk, null);
      update notifications set is_deadline = true where id = any (ids);
    elsif result = 'accepted' then
      ids := notify_many(array[c.worker_profile_id], c.worker_org_id, 'inquiry_assigned', 'bookings', bk, null);
    elsif result = 'added' and b.state = 'accepted' and added > 0 then
      ids := notify_many(array[c.worker_profile_id], c.worker_org_id, 'shift_added', 'bookings', bk, null);
    end if;
  end if;

  select * into b from bookings where id = bk;
  return jsonb_build_object(
    'code', 'ok', 'result', result, 'bookingId', bk, 'bookingState', b.state, 'created', made,
    'token', case when made and result = 'invited' then 1 end, 'deadline', b.response_deadline,
    'startsOn', b.starts_on, 'endsOn', b.ends_on,
    'shifts', (select coalesce(jsonb_agg(shift_mail_line(s) || jsonb_build_object('shiftId', s.id, 'roleName', pr.name)
                                         order by s.starts_at), '[]')
                 from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
                 join shifts s on s.id = it.shift_id join project_roles pr on pr.id = it.project_role_id
                where r.id = any (chosen)),
    'days', (select coalesce(jsonb_agg(it.starts_on order by it.starts_on), '[]')
               from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
              where r.id = any (chosen) and it.shift_id is null),
    'assigned', cardinality(chosen), 'notThisTime', left_over, 'notificationIds', to_jsonb(ids),
    'email', email, 'name', person_name(c.worker_profile_id), 'orgName', org_display_name(i.org_id),
    'inviterName', person_name(p_actor), 'projectName', pj.name, 'projectId', pj.id, 'inquiryId', i.id);
end $$;

-- ------------------------------------------------------------------ 7. the readers of Inhuur and E13
-- Per project of an inquiry: its places and how many are assigned (inquiries.row.places). A removed shift counts
-- for nothing; a line never counts more assigned than it asks.
create or replace function inquiry_project_rows(p_inquiry uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', q.id, 'name', q.name, 'startsOn', q.first_day,
                                               'total', q.total, 'assigned', q.assigned)
                            order by q.first_day, q.name), '[]')
    from (select pj.id, pj.name, min(it.starts_on) as first_day,
                 coalesce(sum(coalesce(it.slot_count, it.places)) filter (where s.removed_at is null), 0) as total,
                 coalesce(sum(least(inquiry_item_assigned(it.id), coalesce(it.slot_count, it.places)))
                            filter (where s.removed_at is null), 0) as assigned
            from inquiry_items it join projects pj on pj.id = it.project_id
            left join shifts s on s.id = it.shift_id
           where it.inquiry_id = p_inquiry
           group by pj.id, pj.name) q
$$;

-- E13 10: an inquiry over more projects opens as a short list, each to its Inhuur.
create or replace function inquiry_projects(p_inquiry uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', i.id, 'title', i.title, 'state', i.state, 'perShift', i.per_shift,
                            'projects', inquiry_project_rows(i.id))
    from inquiries i where i.id = p_inquiry and manages_inquiry_of_as(auth.uid(), i.id)
$$;

-- Wat op je wacht in Inhuur (J2): the concepts per shift that include this project, and the sent ones with the
-- answers that wait for a decision on this project (team.waiting.answers: a yes without an outcome).
create or replace function project_inquiries(p_project uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select case when can_manage_project(p_project) then jsonb_build_object(
    'drafts', (select coalesce(jsonb_agg(jsonb_build_object(
                  'id', i.id, 'title', i.title, 'updatedAt', i.updated_at, 'createdBy', person_name(i.created_by),
                  'lines', (select count(*) from inquiry_items it where it.inquiry_id = i.id and it.project_id = p_project),
                  'projects', (select count(distinct it.project_id) from inquiry_items it where it.inquiry_id = i.id))
                order by i.updated_at desc), '[]')
                 from inquiries i
                where i.per_shift and i.state = 'draft' and manages_inquiry_of_as(auth.uid(), i.id)
                  and exists (select 1 from inquiry_items it where it.inquiry_id = i.id and it.project_id = p_project)),
    'sent', (select coalesce(jsonb_agg(jsonb_build_object(
                'id', i.id, 'title', i.title, 'state', i.state, 'sentAt', i.sent_at, 'feedbackBy', i.feedback_by,
                'lines', (select count(*) from inquiry_items it left join shifts s on s.id = it.shift_id
                           where it.inquiry_id = i.id and it.project_id = p_project and s.removed_at is null),
                'waiting', (select count(*) from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
                              left join shifts s on s.id = it.shift_id
                             where it.inquiry_id = i.id and it.project_id = p_project and s.removed_at is null
                               and r.answer = 'yes' and r.outcome is null),
                'people', (select count(*) from inquiry_recipients rc where rc.inquiry_id = i.id),
                'answered', (select count(*) from inquiry_recipients rc where rc.inquiry_id = i.id and rc.responded_at is not null),
                'projects', (select count(distinct it.project_id) from inquiry_items it where it.inquiry_id = i.id))
              order by i.sent_at desc), '[]')
               from inquiries i
              where i.per_shift and i.state = 'sent' and manages_inquiry_of_as(auth.uid(), i.id)
                and exists (select 1 from inquiry_items it where it.inquiry_id = i.id and it.project_id = p_project)))
  end
$$;

-- The other project this person said yes on at the same time, while that yes holds or is assigned
-- (inquiry.answer.alsoProject). Any sent inquiry of the same company.
create or replace function inquiry_also_project(r inquiry_responses)
returns text language sql stable security definer set search_path = public as $$
  select pj2.name
    from inquiry_items it join inquiries i on i.id = it.inquiry_id
    join inquiry_recipients rc on rc.id = r.recipient_id join connections c on c.id = rc.connection_id
    cross join lateral inquiry_item_span(it) sp
    join connections c2 on c2.worker_profile_id = c.worker_profile_id and c2.hiring_org_id = i.org_id
    join inquiry_recipients rc2 on rc2.connection_id = c2.id
    join inquiries i2 on i2.id = rc2.inquiry_id and i2.state = 'sent'
    join inquiry_responses r2 on r2.recipient_id = rc2.id and r2.answer = 'yes'
                              and (r2.outcome is null or r2.outcome = 'assigned')
    join inquiry_items it2 on it2.id = r2.inquiry_item_id and it2.project_id <> it.project_id
    join projects pj2 on pj2.id = it2.project_id
    cross join lateral inquiry_item_span(it2) sp2
   where it.id = r.inquiry_item_id and r.answer = 'yes'
     and it2.starts_on <= it.ends_on + 1 and it2.ends_on >= it.starts_on - 1
     and sp2.starts_at < sp.ends_at and sp2.ends_at > sp.starts_at
   order by pj2.starts_on, pj2.name
   limit 1
$$;

-- Bekijk antwoorden in Inhuur (E15 10): the answers of this inquiry for this project only, per person in the order
-- they came in, with the one agreement or proposal of his answer (the agreement only for owner and planner), and
-- the job he has on this project. Kordis proposes no one.
create or replace function project_inquiry_answers(p_inquiry uuid, p_project uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  i inquiries;
  sees_agreements boolean;
begin
  select * into i from inquiries where id = p_inquiry;
  if i.id is null or not manages_inquiry_of_as(auth.uid(), i.id)
     or not exists (select 1 from inquiry_items it where it.inquiry_id = i.id and it.project_id = p_project) then
    return null;
  end if;
  sees_agreements := manages_inquiry_as(auth.uid(), i.org_id);
  return jsonb_build_object(
    'id', i.id, 'title', i.title, 'message', i.message, 'state', i.state, 'sentAt', i.sent_at,
    'closedAt', i.closed_at, 'feedbackBy', i.feedback_by, 'perShift', i.per_shift, 'projectId', p_project,
    'createdBy', person_name(i.created_by),
    'projects', inquiry_project_rows(i.id),
    'lines', (select coalesce(jsonb_agg(inquiry_item_view(it) || jsonb_build_object(
                'assigned', inquiry_item_assigned(it.id),
                'open', greatest(coalesce(it.slot_count, it.places) - inquiry_item_assigned(it.id), 0))
                order by it.starts_on, s.starts_at nulls first, it.sort_order), '[]')
                from inquiry_items it left join shifts s on s.id = it.shift_id
               where it.inquiry_id = i.id and it.project_id = p_project and s.removed_at is null),
    'people', (select coalesce(jsonb_agg(jsonb_build_object(
        'recipientId', rc.id, 'connectionId', rc.connection_id, 'name', person_name(c.worker_profile_id),
        'orgName', org_display_name(c.worker_org_id), 'viewedAt', rc.viewed_at, 'respondedAt', rc.responded_at,
        'remindedAt', rc.reminded_at,
        'hasAgreement', case when sees_agreements then
                          exists (select 1 from standing_agreements s where s.connection_id = c.id and s.state = 'signed') end,
        'skipped', not exists (select 1 from inquiry_items it where it.inquiry_id = i.id and it.project_id = p_project
                                 and it.id <> all (rc.skipped_items)),
        'bookingId', job.id, 'bookingState', job.state,
        'terms', (select jsonb_build_object(
                    'agreementId', case when sees_agreements then r.standing_agreement_id end,
                    'agreementName', case when sees_agreements then
                                       (select s.name from standing_agreements s where s.id = r.standing_agreement_id) end,
                    'proposedTerms', case when r.proposed_terms_set_id is not null then terms_values(r.proposed_terms_set_id) end,
                    'termsNote', r.terms_note, 'note', r.note)
                    from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
                   where r.recipient_id = rc.id and it.project_id = p_project and r.answer <> 'no'
                   order by r.responded_at limit 1),
        'answers', (select coalesce(jsonb_agg(jsonb_build_object(
                       'id', r.id, 'itemId', r.inquiry_item_id, 'answer', r.answer, 'note', r.note,
                       'respondedAt', r.responded_at, 'changedAt', r.changed_at, 'validUntil', r.valid_until,
                       'outcome', r.outcome, 'decidedAt', r.decided_at, 'alsoProject', inquiry_also_project(r))
                     order by it.starts_on, s.starts_at nulls first), '[]')
                      from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
                      left join shifts s on s.id = it.shift_id
                     where r.recipient_id = rc.id and it.project_id = p_project and s.removed_at is null))
        order by rc.responded_at nulls last, person_name(c.worker_profile_id)), '[]')
        from inquiry_recipients rc join connections c on c.id = rc.connection_id
        left join lateral (select b.id, b.state from bookings b
                            where b.project_id = p_project and b.hiring_org_id = i.org_id
                              and (inquiry_job_of(b, rc.id)
                                   or (b.state in ('sent', 'accepted')
                                       and (b.connection_id = c.id or b.worker_profile_id = c.worker_profile_id)))
                            order by inquiry_job_of(b, rc.id) desc, b.created_at limit 1) job on true
       where rc.inquiry_id = i.id));
end $$;

-- ------------------------------------------------------------------ 7b. where a notification leads
-- An inquiry per shift about one project leads the company to Inhuur of that project; one over more projects to
-- the list of E13 (/uitvragen/:id). The rest stays as 0064 and 0072 made it.
create or replace function inquiry_team_project(p_inquiry uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select min(it.project_id::text)::uuid
    from inquiry_items it join inquiries i on i.id = it.inquiry_id
   where it.inquiry_id = p_inquiry
  having count(distinct it.project_id) = 1 and (bool_or(i.per_shift) or bool_or(it.shift_id is not null))
$$;

alter function notification_item(notifications) rename to notification_item_without_inquiry_team;
create function notification_item(n notifications)
returns jsonb language sql stable security definer set search_path = public as $$
  select case when n.subject_table = 'inquiries' and x -> 'target' ->> 'side' = 'hiring'
                   and inquiry_team_project(n.subject_id) is not null
              then jsonb_set(x, '{target}', (x -> 'target')
                             || jsonb_build_object('projectId', inquiry_team_project(n.subject_id), 'tab', 'team'))
              else x end
    from (select notification_item_without_inquiry_team(n) as x) s
$$;

-- ------------------------------------------------------------------ who may call what
revoke execute on function manages_inquiry_of_as(uuid, uuid), inquiry_managers_of(uuid), inquiry_item_gone(uuid),
  inquiry_job_of(bookings, uuid),
  shift_need_view(uuid, uuid, integer), inquiry_shift_project(projects), inquiry_item_span(inquiry_items),
  inquiry_response_job(inquiry_responses), inquiry_line_agenda(uuid, uuid, jsonb), inquiry_project_rows(uuid),
  inquiry_also_project(inquiry_responses), inquiry_team_project(uuid),
  notification_item(notifications), notification_item_without_inquiry_team(notifications)
  from public, anon, authenticated;
revoke execute on function respond_to_inquiry_as(uuid, uuid, jsonb), respond_to_inquiry_as_unchecked(uuid, uuid, jsonb),
  send_inquiry_as(uuid, uuid, jsonb), send_inquiry_as_without_names(uuid, uuid, jsonb),
  assign_inquiry_shifts_as(uuid, uuid, uuid, uuid[], text, text[]) from public, anon, authenticated;
revoke execute on function respond_to_inquiry_as_unchecked(uuid, uuid, jsonb), send_inquiry_as_without_names(uuid, uuid, jsonb)
  from service_role;
grant execute on function respond_to_inquiry_as(uuid, uuid, jsonb), send_inquiry_as(uuid, uuid, jsonb),
  assign_inquiry_shifts_as(uuid, uuid, uuid, uuid[], text, text[]) to service_role;
revoke execute on function inquiry_shift_context(uuid), project_inquiries(uuid), project_inquiry_answers(uuid, uuid),
  inquiry_projects(uuid), save_shift_inquiry_draft(uuid, uuid, text, text, date, jsonb, uuid[], uuid[]) from public, anon;
grant execute on function inquiry_shift_context(uuid), project_inquiries(uuid), project_inquiry_answers(uuid, uuid),
  inquiry_projects(uuid), save_shift_inquiry_draft(uuid, uuid, text, text, date, jsonb, uuid[], uuid[]) to authenticated;
