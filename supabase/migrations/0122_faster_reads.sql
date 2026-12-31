-- Faster reads with the same answers (ARCHITECTUUR 3.183). No page changes.
--
-- 1. person_assignments: the shifts of one person through indexes. The clash checks read every assignment of every company
--    and asked of each whose it was.
-- 2. my_conversations_unread built every conversation in full to count the unread ones. conversation_items now does the
--    work for both, and for the count it looks at who reads along only where something is unread.
-- 3. The small helpers go from sql to plpgsql with the same body. PostgreSQL plans a helper in sql again in every query
--    that calls it, and keeps the plan of one in plpgsql for the whole connection.

-- The people on a shift had no index at all: who reads along in a project chat read every assignment for it.
create index shift_assignments_shift_id_idx on shift_assignments (shift_id);
create index bookings_worker_profile_all_idx on bookings (worker_profile_id) where worker_profile_id is not null;
create index org_members_profile_all_idx on org_members (profile_id);

-- 1. The shifts of one person.
create function person_assignments(p_profile uuid) returns setof shift_assignments
language plpgsql stable security definer set search_path = public as $$
begin
  return query
    select a.* from shift_assignments a
     where a.kind = 'employee' and a.org_member_id in (select m.id from org_members m where m.profile_id = p_profile)
    union all
    select a.* from shift_assignments a
     where a.kind = 'booking' and a.booking_id in (select b.id from bookings b where b.worker_profile_id = p_profile)
    union all
    select a.* from shift_assignments a
     where a.kind = 'crew' and assignment_profile(a) = p_profile
       and a.crew_request_slot_id in (
         select cs.id from crew_request_slots cs where cs.org_member_id in (select m.id from org_members m where m.profile_id = p_profile)
         union all
         select cs.id from crew_request_slots cs where cs.booking_id in (select b.id from bookings b where b.worker_profile_id = p_profile));
end $$;
revoke execute on function person_assignments(uuid) from public, anon, authenticated;

do $$
declare
  parts text[][] := array[
    ['assignment_clash', 'from shift_assignments o join', 'from person_assignments(who) o join'],
    ['assignment_clash', 'and assignment_profile(o) = who', ''],
    ['worker_shift_clash', 'from shift_assignments o join', 'from person_assignments(who) o join'],
    ['worker_shift_clash', 'and assignment_profile(o) = who', ''],
    ['shift_availability', 'from shift_assignments o join', 'from person_assignments(who) o join'],
    ['shift_availability', 'and assignment_profile(o) = who', ''],
    ['ask_shift_answer', 'from shift_assignments o', 'from person_assignments(p_profile) o'],
    ['ask_shift_answer', 'and assignment_profile(o) = p_profile', ''],
    ['crew_shift_answer', 'from shift_assignments x join', 'from person_assignments(p_profile) x join'],
    ['crew_shift_answer', 'and assignment_profile(x) = p_profile', ''],
    ['inquiry_line_agenda', 'from shift_assignments a join', 'from person_assignments(p_me) a join'],
    ['inquiry_line_agenda', 'and assignment_profile(a) = p_me', ''],
    ['calendar_feed', 'from shift_assignments a', 'from person_assignments(who) a'],
    ['calendar_feed', 'assignment_profile(a) = who', 'true'],
    ['my_shifts', 'from shift_assignments a', 'from person_assignments(auth.uid()) a'],
    ['my_shifts', 'and assignment_profile(a) = auth.uid()', '']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(parts, 1) loop
    select pg_get_functiondef(p.oid) into strict src from pg_proc p
     where p.pronamespace = 'public'::regnamespace and p.proname = parts[i][1];
    if (length(src) - length(replace(src, parts[i][2], ''))) / length(parts[i][2]) <> 1 then
      raise exception '% does not contain % exactly once', parts[i][1], parts[i][2];
    end if;
    execute replace(src, parts[i][2], parts[i][3]);
  end loop;
end $$;

-- 2. The conversations of one company, or only those with something unread that is not muted.
create function conversation_items(p_org uuid, p_only_unread boolean) returns setof jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  me uuid := auth.uid();
begin
  if me is null or p_org is null or not is_org_member(p_org) then return; end if;
  return query select x.item from (
    select conversation_item(c, me) as item, coalesce(c.last_message_at, c.created_at) as sort_at
      from conversations c
     where (not p_only_unread
            or exists (select 1 from conversation_messages m
                        where m.conversation_id = c.id and m.sender_profile_id <> me
                          and m.created_at > coalesce((select cr.read_until from conversation_reads cr
                                                        where cr.conversation_id = c.id and cr.profile_id = me), '-infinity'))
               and not exists (select 1 from conversation_reads cr
                                where cr.conversation_id = c.id and cr.profile_id = me and cr.muted))
       and (c.org_id = p_org or c.worker_org_id = p_org or c.supplier_org_id = p_org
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
       and (not p_only_unread
            or exists (select 1 from booking_messages m
                        where m.booking_id = b.id and m.sender_profile_id <> me
                          and m.created_at > coalesce((select cr.read_until from conversation_reads cr
                                                        where cr.booking_id = b.id and cr.profile_id = me), '-infinity'))
               and not exists (select 1 from conversation_reads cr
                                where cr.booking_id = b.id and cr.profile_id = me and cr.muted))
       and ((b.hiring_org_id = p_org and can_manage_bookings_as(me, b.hiring_org_id, b.project_id))
            or (b.worker_org_id = p_org and is_job_worker(me, b)))) x
   order by x.sort_at desc nulls last;
end $$;
revoke execute on function conversation_items(uuid, boolean) from public, anon, authenticated;

create or replace function my_conversations(p_org uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null or p_org is null or not is_org_member(p_org) then return null; end if;
  return (select coalesce(jsonb_agg(i), '[]') from conversation_items(p_org, false) i);
end $$;

create or replace function my_conversations_unread() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('orgId', m.org_id, 'orgName', org_display_name(m.org_id),
           'count', (select count(*) from conversation_items(m.org_id, true))) order by m.created_at), '[]')
    from org_members m where m.profile_id = auth.uid() and m.is_active
$$;

-- 3. The helpers behind the heavy reads. The body stays as it is; limit 1 because a function in sql gives its first row.
do $$
declare
  names text[] := array[
    'agreement_covers', 'ask_worker_agreements', 'assignment_ends', 'assignment_offer_ends',
    'assignment_offer_starts', 'assignment_profile', 'assignment_starts', 'assignment_state', 'assignment_wait',
    'assignment_waits_dossier', 'booking_dossier_done', 'booking_missing_names', 'booking_missing_required',
    'booking_person_name', 'booking_person_step', 'booking_proposal_side', 'booking_reminded_today',
    'booking_shift_proposals', 'booking_step_inputs', 'calendar_busy', 'can_hire', 'can_manage_bookings',
    'can_manage_bookings_as', 'can_manage_document', 'can_manage_project', 'can_manage_project_role',
    'can_read_agreement', 'can_read_booking', 'can_read_connection', 'can_read_document', 'can_read_passport',
    'can_read_project', 'can_read_project_role', 'connection_side_of', 'conversation_closed', 'conversation_item',
    'conversation_other_name', 'conversation_reader_org', 'conversation_readers', 'conversation_reads_as',
    'conversation_sender_org', 'crew_assignment_missing', 'crew_assignment_name', 'crew_member_profile',
    'crew_missing_required', 'crew_project_readers', 'crew_request_names', 'crew_request_word', 'crew_slot_profile',
    'crew_slot_role_name', 'crew_supplier_work_role', 'crew_supply_open', 'decides_booking_as', 'has_entitlement',
    'has_org_role', 'hires_profile', 'in_network', 'inquiry_team_project', 'is_connection_worker',
    'is_inquiry_recipient', 'is_job_worker', 'is_org_manager_as', 'is_org_member', 'is_project_lead',
    'job_messages_item', 'job_previous_terms', 'job_shifts', 'job_threshold', 'job_view', 'job_view_base',
    'job_view_without_crew', 'job_view_without_shifts', 'manages_connection', 'manages_inquiry',
    'manages_inquiry_of_as', 'manages_signing', 'member_missing_required', 'my_shifts', 'notification_giver',
    'notification_group_of', 'notification_item', 'notification_item_without_ask',
    'notification_item_without_crew_dates', 'notification_item_without_crew_jobs',
    'notification_item_without_inquiry_team', 'notification_item_without_removed', 'notification_other_of_booking',
    'notification_other_of_connection', 'notification_other_orgs', 'notification_project_target',
    'notification_supplier_side', 'org_display_name', 'org_managers', 'passport_shared_with_me', 'person_name',
    'place_asked', 'place_yes', 'planning_open', 'planning_recipients', 'project_chat_reader_groups',
    'project_chat_readers', 'project_contact', 'project_role_certificates_json', 'project_role_has_invites',
    'project_viewer', 'signing_party_org', 'signing_status', 'signing_waiting', 'team_availability',
    'team_certificates', 'terms_values'];
  n text;
  f record;
  body text;
begin
  foreach n in array names loop
    select p.oid, p.prosrc, p.proretset, l.lanname into strict f
      from pg_proc p join pg_language l on l.oid = p.prolang
     where p.pronamespace = 'public'::regnamespace and p.proname = n;
    if f.lanname <> 'sql' then raise exception '% is not in sql', n; end if;
    body := case when f.proretset then E'\n#variable_conflict use_column\nbegin\n  return query' || f.prosrc || E';\nend '
                 else E'\n#variable_conflict use_column\nbegin\n  return (select x.v from (' || f.prosrc || E') x(v) limit 1);\nend ' end;
    execute replace(replace(pg_get_functiondef(f.oid), 'LANGUAGE sql', 'LANGUAGE plpgsql'), f.prosrc, body);
  end loop;
end $$;

-- This one gives a whole booking, so it needs a variable.
create or replace function chain_parent_of(p_booking uuid) returns bookings
language plpgsql stable security definer set search_path = public as $$
declare
  parent bookings;
begin
  select pb.* into parent from bookings b join bookings pb on pb.id = b.parent_booking_id
   where b.id = p_booking and b.crew_request_id is null;
  return parent;
end $$;
