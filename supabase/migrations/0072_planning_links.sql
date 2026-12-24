-- 0072 Planning: what ties 0068 to 0071 to the rest (stap P.4, DATABASE 15.11, ARCHITECTUUR 3.91).
--
-- 1. The groups of the new notifications (H5 10, G3 10): Planning, Berichten and Crew leveren. A supplier hears the
--    same kinds as the company that hires, in his own group, so the group of a notification is worked out from
--    the notification itself (notification_group_of), not only from its kind.
-- 2. What G3 shows for each new notification: the words and where it leads (notification_item).
-- 3. A crew supplier reads the chat of a project once he gave names (J4 6).
-- 4. Deleting an account (H7) takes the planning data of that person along.
-- 5. Signals: a change in the planning of a company, or in a crew request, says so on the channel of the company.
-- The daily question of the terugblik (queue_review_asks, 0070) is not in run_reminders yet: send-reminders has
-- no mail for it until P.6.

-- ------------------------------------------------------------------ 1. groups
create or replace function notification_group(p_kind text)
returns text language sql immutable set search_path = public as $$
  select case
    when p_kind like 'deadline\_%' then 'deadline'
    when p_kind = 'signature_requested' then 'signing'
    when p_kind like 'job\_%' or p_kind in ('project_changed', 'role_requirement_added') then 'booking'
    when p_kind like 'dossier\_%' or p_kind in ('document_signed', 'signature_declined', 'document_withdrawn') then 'dossier'
    when p_kind like 'connection\_%' or p_kind like 'terms\_%' or p_kind = 'standing_ended' then 'network'
    when p_kind like 'inquiry\_%' then 'inquiry'
    when p_kind like 'shift\_%' or p_kind like 'supplier\_%' or p_kind like 'crew\_request\_%' or p_kind like 'review\_%'
         or p_kind in ('planning_confirmed', 'staff_slots_opened') then 'planning'
    when p_kind in ('chat_new', 'message_new') then 'messages'
    else 'account'
  end
$$;

-- The side of the supplier: a relation, an agreement or a request seen from the supplier, or the job of a zzp'er
-- that the supplier hired for a request.
create or replace function notification_supplier_side(n notifications)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(case n.subject_table
    when 'supplier_connections' then (select sc.supplier_org_id = n.org_id from supplier_connections sc where sc.id = n.subject_id)
    when 'crew_agreements' then (select sc.supplier_org_id = n.org_id from crew_agreements a
                                   join supplier_connections sc on sc.id = a.supplier_connection_id where a.id = n.subject_id)
    when 'crew_requests' then (select r.supplier_org_id = n.org_id from crew_requests r where r.id = n.subject_id)
    when 'bookings' then (select b.crew_request_id is not null and b.hiring_org_id = n.org_id from bookings b where b.id = n.subject_id)
  end, false)
$$;

create or replace function notification_group_of(n notifications)
returns text language sql stable security definer set search_path = public as $$
  select case when notification_group(n.kind) = 'planning' and notification_supplier_side(n) then 'crew'
              else notification_group(n.kind) end
$$;

alter table notification_preferences drop constraint notification_preferences_group;
alter table notification_preferences
  add constraint notification_preferences_group
  check (kind in ('booking', 'dossier', 'network', 'inquiry', 'account', 'planning', 'messages', 'crew'));

-- Crew leveren only for someone in a company that supplies crew (H5 10).
create or replace function my_mail_preferences()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_object_agg(g, coalesce((select np.by_email from notification_preferences np
                                         where np.profile_id = auth.uid() and np.kind = g), true))
    from unnest(array['booking', 'dossier', 'network', 'inquiry', 'account', 'planning', 'messages', 'crew']) g
   where auth.uid() is not null
     and (g <> 'crew' or exists (select 1 from org_members m join organizations o on o.id = m.org_id
                                  where m.profile_id = auth.uid() and m.is_active and o.can_supply_crew))
$$;

create or replace function set_mail_preference(p_group text, p_by_email boolean)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or p_by_email is null
     or p_group not in ('booking', 'dossier', 'network', 'inquiry', 'account', 'planning', 'messages', 'crew') then
    return false;
  end if;
  insert into notification_preferences (profile_id, kind, by_email)
  values (auth.uid(), p_group, p_by_email)
  on conflict (profile_id, kind) do update set by_email = excluded.by_email;
  return true;
end
$$;

-- ------------------------------------------------------------------ 2. what G3 shows
-- 0064's notification_item stays as it was, for the kinds before Planning; the new one asks it for those and
-- builds the Planning kinds itself. Every item gets the group of notification_group_of.
alter function notification_item(notifications) rename to notification_item_before_planning;

create or replace function notification_time(p_at timestamptz)
returns text language sql immutable set search_path = public as $$
  select to_char(p_at at time zone 'Europe/Amsterdam', 'HH24:MI')
$$;

-- Who gave someone his shift, for {orgName}: the company that hired him (his job, also a supplier that hired a
-- zzp'er), or the company in whose name the notification came (the company itself, or his supplier).
create or replace function notification_giver(n notifications, p projects, me uuid)
returns text language sql stable security definer set search_path = public as $$
  select org_display_name(coalesce(
    (select b.hiring_org_id from bookings b where b.project_id = p.id and b.worker_profile_id = me
        and b.state in ('sent', 'accepted') order by b.created_at limit 1),
    (select b.hiring_org_id from bookings b join crew_requests r on r.id = b.crew_request_id
      where r.project_id = p.id and b.worker_profile_id = me and b.state in ('sent', 'accepted') order by b.created_at limit 1),
    n.org_id, p.org_id))
$$;

-- Where a notification about a project leads: the job of a zzp'er, Team for whoever plans it, otherwise the agenda.
create or replace function notification_project_target(p projects, me uuid, p_day date)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(
    (select jsonb_build_object('side', 'worker', 'bookingId', b.id) from bookings b
      where b.worker_profile_id = me and b.state in ('sent', 'accepted')
        and (b.project_id = p.id or b.crew_request_id in (select r.id from crew_requests r where r.project_id = p.id))
      order by b.created_at limit 1),
    case when can_manage_project(p.id) then jsonb_build_object('side', 'hiring', 'projectId', p.id, 'tab', 'team') end,
    jsonb_strip_nulls(jsonb_build_object('side', 'member', 'date', p_day)))
$$;

-- The Planning kinds. Only the person a notification is for gets it (notification_feed), and what it says was
-- his to know when it was made: the day, the times and the name of the project of his own shift, the name of the
-- other side. So it stays readable while its subject exists, also after the shift went or the relation ended.
-- Never a price, a surcharge, an outcome, what someone chose in a terugblik or the text of a message.
create or replace function notification_item_planning(n notifications)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  s shifts;
  a shift_assignments;
  b bookings;
  p projects;
  c conversations;
  sc supplier_connections;
  ca crew_agreements;
  cr crew_requests;
  m org_members;
  ok boolean := false;
  vars jsonb := '{}';
  target jsonb := '{}';
  supplier boolean := notification_supplier_side(n);
  other_org uuid;
  who uuid;
begin
  case n.subject_table
  when 'shifts' then
    select * into s from shifts where id = n.subject_id;
    if found then
      select * into p from projects where id = s.project_id;
      ok := true;
      vars := jsonb_build_object('projectName', p.name, 'orgName', notification_giver(n, p, me),
                                 'date', s.day, 'start', notification_time(s.starts_at), 'end', notification_time(s.ends_at));
      target := notification_project_target(p, me, s.day);
    end if;
  when 'shift_assignments' then
    select * into a from shift_assignments where id = n.subject_id;
    select * into s from shifts where id = coalesce(n.detail_id, a.shift_id);
    if s.id is not null then
      select * into p from projects where id = s.project_id;
      ok := true;
      vars := jsonb_build_object('projectName', p.name, 'orgName', notification_giver(n, p, me),
                                 'date', s.day, 'start', notification_time(s.starts_at), 'end', notification_time(s.ends_at));
      target := notification_project_target(p, me, s.day);
    end if;
  when 'projects' then
    select * into p from projects where id = n.subject_id;
    if found then
      ok := true;
      vars := jsonb_build_object('projectName', p.name, 'orgName', notification_giver(n, p, me));
      if n.kind = 'shift_signed_off' then
        select * into a from shift_assignments where id = n.detail_id;
        who := assignment_profile(a);
        vars := vars || jsonb_build_object('name', person_name(who),
          'count', greatest(1, (select count(*) from shift_assignments x join shifts xs on xs.id = x.shift_id
                                 where xs.project_id = p.id and x.signed_off_at = n.created_at
                                   and assignment_profile(x) = who)));
      elsif n.kind = 'shift_signed_off_crew' then
        select * into cr from crew_requests where id = n.detail_id;
        vars := vars || jsonb_build_object('orgName', org_display_name(cr.supplier_org_id),
          'count', greatest(1, (select count(*) from crew_request_slots sl join shift_assignments x on x.crew_request_slot_id = sl.id
                                 where sl.crew_request_id = cr.id and x.signed_off_at = n.created_at)));
      end if;
      target := notification_project_target(p, me, null);
    end if;
  when 'bookings' then
    select * into b from bookings where id = n.subject_id;
    if found then
      select * into p from projects where id = b.project_id;
      ok := true;
      vars := jsonb_build_object('projectName', p.name, 'orgName', org_display_name(b.hiring_org_id),
                                 'name', notification_other_of_booking(b, me));
      select * into s from shifts where id = n.detail_id;
      if s.id is not null then
        vars := vars || jsonb_build_object('date', s.day, 'start', notification_time(s.starts_at), 'end', notification_time(s.ends_at));
      end if;
      if n.kind like 'review\_%' then
        target := jsonb_build_object('side', case when b.worker_profile_id = me then 'worker' else 'hiring' end,
                                     'bookingId', b.id, 'review', true);
      elsif b.worker_profile_id = me then
        target := jsonb_build_object('side', 'worker', 'bookingId', b.id);
      elsif supplier then
        target := jsonb_build_object('side', 'supplier', 'crewRequestId', b.crew_request_id);
      else
        target := jsonb_build_object('side', 'hiring', 'projectId', b.project_id, 'tab', 'team');
      end if;
    end if;
  when 'org_members' then
    select * into m from org_members where id = n.subject_id;
    if found then
      ok := true;
      vars := jsonb_build_object('name', person_name(m.profile_id),
                                 'projectName', (select name from projects where id = n.detail_id));
      target := jsonb_build_object('side', 'hiring', 'board', true);
    end if;
  when 'conversations' then
    select * into c from conversations where id = n.subject_id;
    if found then
      ok := true;
      vars := jsonb_build_object('projectName', (select name from projects where id = c.project_id),
                                 'name', conversation_other_name(c, me));
      target := jsonb_build_object('side', 'messages', 'conversationId', c.id, 'kind', c.kind);
    end if;
  when 'supplier_connections', 'crew_agreements' then
    if n.subject_table = 'crew_agreements' then
      select * into ca from crew_agreements where id = n.subject_id;
      select * into sc from supplier_connections where id = ca.supplier_connection_id;
    else
      select * into sc from supplier_connections where id = n.subject_id;
    end if;
    if sc.id is not null then
      ok := true;
      other_org := case when supplier then sc.hiring_org_id else sc.supplier_org_id end;
      vars := jsonb_build_object('orgName', coalesce(org_display_name(other_org), sc.invite_name));
      if n.kind = 'supplier_ending' then vars := vars || jsonb_build_object('date', ca.ended_from); end if;
      target := jsonb_build_object('side', case when supplier then 'supplier' else 'hiring' end, 'supplierConnectionId', sc.id);
    end if;
  when 'crew_requests' then
    select * into cr from crew_requests where id = n.subject_id;
    if found then
      select * into p from projects where id = cr.project_id;
      ok := true;
      vars := jsonb_build_object('projectName', p.name,
                                 'orgName', org_display_name(case when supplier then cr.hiring_org_id else cr.supplier_org_id end));
      -- The detail is a shift, or a slot of the request (an afmelding of a crewlid).
      select * into s from shifts where id = coalesce(n.detail_id, '00000000-0000-0000-0000-000000000000'::uuid);
      if s.id is null then
        select sh.* into s from crew_request_slots sl join shifts sh on sh.id = sl.shift_id where sl.id = n.detail_id;
        if s.id is not null then
          -- The crewlid, also when his slot opened after he signed off.
          vars := vars || jsonb_build_object('count', 1, 'name',
            (select coalesce(person_name(crew_slot_profile(sl.id)), person_name(crew_member_profile(sl.crew_member_id)),
                             person_name((select b2.worker_profile_id from bookings b2 where b2.id = coalesce(sl.booking_id, sl.last_booking_id))))
               from crew_request_slots sl where sl.id = n.detail_id));
        end if;
      end if;
      if s.id is not null then
        vars := vars || jsonb_build_object('date', s.day, 'start', notification_time(s.starts_at), 'end', notification_time(s.ends_at));
      end if;
      target := case when supplier then jsonb_build_object('side', 'supplier', 'crewRequestId', cr.id)
                     else jsonb_build_object('side', 'hiring', 'projectId', cr.project_id, 'tab', 'team') end;
    end if;
  else
    ok := false;
  end case;

  return jsonb_build_object(
    'id', n.id, 'kind', n.kind, 'group', notification_group_of(n), 'createdAt', n.created_at,
    'read', n.read_at is not null, 'deadline', n.is_deadline, 'ok', ok,
    'vars', case when ok then jsonb_strip_nulls(vars) else '{}'::jsonb end,
    'target', case when ok then jsonb_strip_nulls(target) else '{}'::jsonb end);
end
$$;

create or replace function notification_item(n notifications)
returns jsonb language sql stable security definer set search_path = public as $$
  select case when notification_group(n.kind) in ('planning', 'messages') then notification_item_planning(n)
              else notification_item_before_planning(n) end
$$;

-- ------------------------------------------------------------------ 3. a crew supplier in the chat
-- The owner and planners of a supplier that gave names for this project, while a name stands (J4 6). His crew
-- does not read along: the supplier passes on what they need to know.
create or replace function crew_project_readers(p_project uuid)
returns setof uuid language sql stable security definer set search_path = public as $$
  select distinct unnest(org_managers(r.supplier_org_id))
    from crew_requests r
   where r.project_id = p_project and r.names_given_at is not null
     and r.state::text not in ('cancelled', 'declined')
     and exists (select 1 from crew_request_slots sl where sl.crew_request_id = r.id and sl.state in ('member', 'worker'))
$$;

-- As 0069, with the supplier: he reads the chat of a project as his own company.
create or replace function conversation_reader_org(c conversations, p_profile uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select case c.kind
    when 'project' then coalesce(
      (select c.org_id where exists (select 1 from org_members m
                                      where m.org_id = c.org_id and m.profile_id = p_profile and m.is_active)),
      (select b.worker_org_id from shift_assignments a join shifts s on s.id = a.shift_id
         join bookings b on b.id = a.booking_id
        where s.project_id = c.project_id and b.worker_profile_id = p_profile
          and assignment_state(a) in ('accepted', 'awaiting_times')
        limit 1),
      (select r.supplier_org_id from crew_requests r
        where r.project_id = c.project_id and r.names_given_at is not null
          and r.state::text not in ('cancelled', 'declined')
          and p_profile = any (org_managers(r.supplier_org_id))
        order by r.sent_at limit 1))
    when 'connection' then case when p_profile = c.worker_profile_id then c.worker_org_id else c.org_id end
    when 'colleague' then c.org_id
  end
$$;

-- As 0069, with the project chats a supplier reads.
create or replace function my_conversations(p_org uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  me uuid := auth.uid();
begin
  if me is null or p_org is null or not is_org_member(p_org) then return null; end if;
  return (select coalesce(jsonb_agg(x.item order by x.sort_at desc nulls last), '[]') from (
    select conversation_item(c, me) as item, coalesce(c.last_message_at, c.created_at) as sort_at
      from conversations c
     where (c.org_id = p_org or c.worker_org_id = p_org
            or (c.kind = 'project' and exists (select 1 from bookings b where b.project_id = c.project_id
                                                  and b.worker_org_id = p_org and b.worker_profile_id = me))
            or (c.kind = 'project' and exists (select 1 from crew_requests r where r.project_id = c.project_id
                                                  and r.supplier_org_id = p_org)))
       and conversation_reads_as(me, c)
       and conversation_reader_org(c, me) = p_org
       and (c.kind <> 'project' or c.last_message_at is not null
            or exists (select 1 from projects p where p.id = c.project_id and p.archived_at is null))
    union all
    select job_messages_item(b, me),
           (select max(m.created_at) from booking_messages m where m.booking_id = b.id)
      from bookings b
     where b.state <> 'draft'
       and (b.hiring_org_id = p_org or b.worker_org_id = p_org)
       and exists (select 1 from booking_messages m where m.booking_id = b.id)
       and ((b.hiring_org_id = p_org and can_manage_bookings_as(me, b.hiring_org_id, b.project_id))
            or (b.worker_org_id = p_org and is_job_worker(me, b)))) x);
end $$;

-- ------------------------------------------------------------------ 4. deleting an account
-- delete_account_data (0059) sets deleted_at on every nightly run; this trigger then takes his planning data along,
-- also what he wrote after the first run. What stays, as with booking_messages: the messages he sent and the
-- terugblik of a job (the job and its dossier stay too). Ending his memberships and relations already empties his
-- coming shifts and his place in a crew (0068, 0071).
create or replace function delete_planning_data()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  delete from calendar_sources where profile_id = new.id;
  delete from conversation_reads where profile_id = new.id;
  delete from connection_notes cn using connections c where c.id = cn.connection_id and c.worker_profile_id = new.id;
  delete from member_rates r using org_members m where m.id = r.org_member_id and m.profile_id = new.id;
  delete from member_work_roles w using org_members m where m.id = w.org_member_id and m.profile_id = new.id;
  update profiles set show_reviews = false where id = new.id and show_reviews;
  return null;
end $$;

create trigger profiles_delete_planning_data after update of deleted_at on profiles
  for each row when (new.deleted_at is not null) execute function delete_planning_data();

-- ------------------------------------------------------------------ 5. signals
-- A change in the planning of a project or in a crew request: the channel of the company (owner and planner, 0066),
-- once per company per transaction. Whoever else stands on it hears it through his notification.
create or replace function signal_org_once(p_org uuid, p_event text)
returns void language plpgsql security definer set search_path = public as $$
declare
  k text := 'kordis.signal_' || replace(p_org::text, '-', '') || '_' || p_event;
begin
  if p_org is null or coalesce(current_setting(k, true), '') = '1' then return; end if;
  perform set_config(k, '1', true);
  perform send_signal('org:' || p_org, p_event);
end $$;

create or replace function signal_planning_change()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  r record := case when tg_op = 'DELETE' then old else new end;
begin
  if tg_table_name = 'shifts' then
    perform signal_org_once(r.org_id, 'planning');
  elsif tg_table_name = 'shift_assignments' then
    perform signal_org_once((select s.org_id from shifts s where s.id = r.shift_id), 'planning');
  elsif tg_table_name = 'crew_requests' then
    perform signal_org_once(r.hiring_org_id, 'crew');
    perform signal_org_once(r.supplier_org_id, 'crew');
  elsif tg_table_name = 'crew_request_slots' then
    perform signal_org_once(q.hiring_org_id, 'crew'), signal_org_once(q.supplier_org_id, 'crew')
       from crew_requests q where q.id = r.crew_request_id;
  end if;
  return null;
end $$;

create trigger signal_shifts after insert or update or delete on shifts
  for each row execute function signal_planning_change();
create trigger signal_shift_assignments after insert or update or delete on shift_assignments
  for each row execute function signal_planning_change();
create trigger signal_crew_requests after insert or update on crew_requests
  for each row execute function signal_planning_change();
create trigger signal_crew_request_slots after insert or update on crew_request_slots
  for each row execute function signal_planning_change();

-- ------------------------------------------------------------------ 6. the chain of a crew supplier
-- The job a supplier makes with a zzp'er for a crew request is on the project of the company (0071), with the
-- supplier as the one who hires. The company sees per slot only the name and whether a certificate is missing
-- (J12, ARCHITECTUUR 3.89): never that job, its state or dossier, nor that the crewlid is a zzp'er. These
-- functions of the company looked at every job of a project; they now leave a job for a crew request out, and
-- the roles the supplier made for it. Patched in place, as 0056 did, so the rest of each function stays as it is.
do $$
declare
  fixes constant text[][] := array[
    ['project_overview(uuid)',
     'where b.project_id = p.id and b.state not in (''declined'', ''cancelled'')',
     'where b.project_id = p.id and b.crew_request_id is null and b.state not in (''declined'', ''cancelled'')'],
    ['project_abroad(uuid)',
     'b.project_id = p.id and ',
     'b.project_id = p.id and b.crew_request_id is null and '],
    ['add_project_document_as(uuid, uuid, text, text, text, boolean)',
     'where b.project_id = p.id and b.state = ''accepted''',
     'where b.project_id = p.id and b.crew_request_id is null and b.state = ''accepted'''],
    ['inquiry_draft_context(uuid)',
     'pr.project_id = pj.id and pr.archived_at is null',
     'pr.project_id = pj.id and pr.hiring_org_id = pj.org_id and pr.archived_at is null'],
    ['update_project(uuid, text, date, date, text, text, text, text, text, uuid[])',
     'where b.project_id = p_project and b.state not in (''declined'', ''cancelled'')',
     'where b.project_id = p_project and b.crew_request_id is null and b.state not in (''declined'', ''cancelled'')'],
    ['hire_candidates(uuid, uuid, boolean)',
     'where b.project_id = p_project and b.worker_profile_id = c.worker_profile_id',
     'where b.project_id = p_project and b.crew_request_id is null and b.worker_profile_id = c.worker_profile_id']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then
      raise exception '0072: % does not contain the text to patch', fixes[i][1];
    end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;

-- ------------------------------------------------------------------ who may call what
revoke execute on function notification_supplier_side(notifications) from public, anon, authenticated;
revoke execute on function notification_group_of(notifications) from public, anon, authenticated;
revoke execute on function notification_item(notifications) from public, anon, authenticated;
revoke execute on function notification_item_before_planning(notifications) from public, anon, authenticated;
revoke execute on function notification_item_planning(notifications) from public, anon, authenticated;
revoke execute on function notification_time(timestamptz) from public, anon, authenticated;
revoke execute on function notification_giver(notifications, projects, uuid) from public, anon, authenticated;
revoke execute on function notification_project_target(projects, uuid, date) from public, anon, authenticated;
revoke execute on function crew_project_readers(uuid) from public, anon, authenticated;
revoke execute on function conversation_reader_org(conversations, uuid) from public, anon, authenticated;
revoke execute on function delete_planning_data() from public, anon, authenticated;
revoke execute on function signal_org_once(uuid, text) from public, anon, authenticated;
revoke execute on function signal_planning_change() from public, anon, authenticated;
revoke execute on function my_mail_preferences() from public, anon;
grant execute on function my_mail_preferences() to authenticated;
revoke execute on function set_mail_preference(text, boolean) from public, anon;
grant execute on function set_mail_preference(text, boolean) to authenticated;
revoke execute on function my_conversations(uuid) from public, anon;
grant execute on function my_conversations(uuid) to authenticated;
-- The edge functions of P.6 ask the group of a notification before mailing it (mail_wanted).
grant execute on function notification_group_of(notifications) to service_role;
