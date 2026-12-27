-- 0104 Het paneel Uitvragen in het project (U.4, J16, DATABASE 16.5).
-- What the step Uitvragen reads: the network per shift (ask_network), what came back per inquiry (project_asks), a
-- concept to throw away (discard_project_inquiry), and Herinneren per supplier.

-- J16 4.2: one shift for one person. busy (his calendar or another place), held (a yes to another company that still
-- holds), or what his availability says. Never why, never for whom.
create or replace function ask_shift_answer(p_shift uuid, p_profile uuid, p_org uuid)
returns text language plpgsql stable security definer set search_path = public as $$
declare
  s shifts;
begin
  select * into s from shifts where id = p_shift and removed_at is null;
  if s.id is null then return 'unknown'; end if;
  if calendar_busy(p_profile, s.starts_at, s.ends_at)
     or exists (select 1 from shift_assignments o
                 where o.shift_id <> s.id and assignment_profile(o) = p_profile and slot_holds(assignment_state(o))
                   and assignment_starts(o) < s.ends_at and assignment_ends(o) > s.starts_at) then
    return 'busy';
  end if;
  if exists (select 1 from connections c
               join inquiry_recipients rc on rc.connection_id = c.id
               join inquiries i on i.id = rc.inquiry_id and i.state = 'sent' and i.org_id <> p_org
               join inquiry_items it on it.inquiry_id = i.id
               join inquiry_responses r on r.inquiry_item_id = it.id and r.recipient_id = rc.id
               left join shifts os on os.id = it.shift_id
              where c.worker_profile_id = p_profile and r.outcome is null and r.valid_until >= current_date
                and r.answer in ('yes', 'partly')
                and case when it.shift_id is not null
                         then os.removed_at is null and coalesce(r.starts_at, os.starts_at) < s.ends_at
                              and coalesce(r.ends_at, os.ends_at) > s.starts_at
                         else s.day between it.starts_on and it.ends_on
                              and (r.answer <> 'partly' or s.day = any (r.available_days)) end) then
    return 'held';
  end if;
  return coalesce((select sa.answer from shift_availability(s.id, array[p_profile]) sa), 'unknown');
end $$;
revoke execute on function ask_shift_answer(uuid, uuid, uuid) from public, anon, authenticated;

-- J16 4.2: who you can ask, in one list. A zzp'er with per chosen shift whether he can and whether he is on the project
-- already; a supplier (owner and planner only). Per party the roles of this project he did for you before, or a
-- supplier has crew for: for the filter on role. The project lead sees the
-- zzp'ers he worked with on his projects, like team_candidates. Nothing is ranked: by name.
create or replace function ask_network(p_project uuid, p_shifts uuid[])
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  p projects;
  manager boolean;
  shift_ids uuid[];
begin
  select * into p from projects where id = p_project;
  if p.id is null or not can_manage_project(p_project) or cardinality(coalesce(p_shifts, '{}')) > 200 then
    return null;
  end if;
  manager := has_org_role(p.org_id, array['owner', 'planner']::org_role[]);
  select coalesce(array_agg(s.id order by s.starts_at, s.id), '{}') into shift_ids
    from shifts s where s.id = any (coalesce(p_shifts, '{}')) and s.project_id = p.id and s.removed_at is null;

  return jsonb_build_object(
    'workers', (select coalesce(jsonb_agg(x.item order by x.item ->> 'name', x.item ->> 'connectionId'), '[]') from (
      select jsonb_build_object(
        'connectionId', c.id, 'name', person_name(c.worker_profile_id), 'orgId', c.worker_org_id,
        'businessName', org_display_name(c.worker_org_id),
        'standing', exists (select 1 from standing_agreements sa where sa.connection_id = c.id and sa.state = 'signed'),
        'roleIds', (select coalesce(jsonb_agg(distinct me.id), '[]') from project_roles me
                     where me.project_id = p.id and me.work_role_id in (
                       select pr.work_role_id from bookings b join booking_roles br on br.booking_id = b.id
                         join project_roles pr on pr.id = br.project_role_id
                        where b.hiring_org_id = p.org_id and b.worker_profile_id = c.worker_profile_id)),
        'shifts', (select coalesce(jsonb_agg(jsonb_build_object(
                      'shiftId', sid,
                      'answer', ask_shift_answer(sid, c.worker_profile_id, p.org_id),
                      'onProject', exists (select 1 from shift_assignments a
                                            where a.shift_id = sid and assignment_profile(a) = c.worker_profile_id
                                              and slot_holds(assignment_state(a))))
                    order by ord), '[]')
                     from unnest(shift_ids) with ordinality u(sid, ord))) as item
        from connections c
        join profiles wp on wp.id = c.worker_profile_id and wp.deleted_at is null
       where c.hiring_org_id = p.org_id and c.state = 'active'
         and (manager or exists (select 1 from bookings b join project_leads pl on pl.project_id = b.project_id
                                  where b.hiring_org_id = p.org_id and b.worker_profile_id = c.worker_profile_id
                                    and pl.profile_id = auth.uid()))) x),
    'suppliers', case when not manager then '[]'::jsonb else (
      select coalesce(jsonb_agg(jsonb_build_object(
               'supplierConnectionId', sc.id, 'orgId', sc.supplier_org_id, 'name', org_display_name(sc.supplier_org_id),
               'visible', sc.crew_visible,
               'roleIds', (select coalesce(jsonb_agg(distinct me.id), '[]') from project_roles me
                            where me.project_id = p.id and me.work_role_id in (
                              select l.client_work_role_id from crew_role_links l where l.supplier_org_id = sc.supplier_org_id)))
             order by org_display_name(sc.supplier_org_id), sc.id), '[]')
        from supplier_connections sc
       where sc.hiring_org_id = p.org_id and sc.state = 'active' and crew_supply_open(sc.supplier_org_id)) end);
end $$;
revoke execute on function ask_network(uuid, uuid[]) from public, anon;
grant execute on function ask_network(uuid, uuid[]) to authenticated;

-- J16 3 and 5: the inquiries of this project that you manage, newest first, with per recipient his state and per
-- supplier its request. A concept carries what you chose, so Verder opens it again. No terms, no price.
create or replace function project_asks(p_project uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  p projects;
  manager boolean;
begin
  select * into p from projects where id = p_project;
  if p.id is null or not can_manage_project(p_project) then return null; end if;
  manager := has_org_role(p.org_id, array['owner', 'planner']::org_role[]);
  return jsonb_build_object('inquiries', (select coalesce(jsonb_agg(x.item order by x.at desc, x.id), '[]') from (
    select i.id, coalesce(i.sent_at, i.updated_at) as at, jsonb_build_object(
      'id', i.id, 'state', i.state, 'message', i.message, 'feedbackBy', i.feedback_by, 'sentAt', i.sent_at,
      'updatedAt', i.updated_at, 'createdBy', person_name(i.created_by), 'mine', i.created_by = auth.uid(),
      'canAct', acts_on_inquiry_as(auth.uid(), i.id),
      'places', (select coalesce(sum(coalesce(it.slot_count, 1)), 0) from inquiry_items it where it.inquiry_id = i.id),
      'items', (select coalesce(jsonb_agg(jsonb_build_object('index', it.sort_order, 'shiftId', it.shift_id,
                  'roleId', it.project_role_id, 'day', it.starts_on, 'slotCount', coalesce(it.slot_count, 1))
                  order by it.sort_order), '[]') from inquiry_items it where it.inquiry_id = i.id),
      'provisional', (select count(*) from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
                       where it.inquiry_id = i.id and r.answer = 'yes' and r.outcome is null
                         and r.valid_until >= current_date)
                     + (select count(*) from crew_requests q join crew_request_slots sl on sl.crew_request_id = q.id
                         where q.inquiry_id = i.id and sl.state in ('member', 'worker')),
      'lapsing', (select count(*) from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
                   where it.inquiry_id = i.id and r.answer = 'yes' and r.outcome is null
                     and r.valid_until between current_date and current_date + 2),
      'recipients', (select coalesce(jsonb_agg(jsonb_build_object(
          'recipientId', rc.id, 'connectionId', rc.connection_id, 'name', person_name(c.worker_profile_id),
          'skip', (select coalesce(jsonb_agg(it.sort_order order by it.sort_order), '[]') from inquiry_items it
                    where it.id = any (rc.skipped_items)),
          'state', case when rc.responded_at is null then case when rc.viewed_at is null then 'asked' else 'seen' end
                        when exists (select 1 from inquiry_responses r where r.recipient_id = rc.id and r.answer = 'yes')
                         and not exists (select 1 from inquiry_responses r where r.recipient_id = rc.id
                                           and r.answer = 'yes'
                                           and (r.outcome = 'assigned' or (r.outcome is null and r.valid_until >= current_date)))
                        then 'lapsed' else 'answered' end,
          'lapsesOn', (select min(r.valid_until) from inquiry_responses r where r.recipient_id = rc.id and r.answer = 'yes'
                         and r.outcome is null and r.valid_until >= current_date),
          'yes', (select count(*) from inquiry_responses r where r.recipient_id = rc.id and r.answer = 'yes'
                    and (r.outcome = 'assigned' or (r.outcome is null and r.valid_until >= current_date))),
          'remindable', i.state = 'sent' and rc.responded_at is null
                        and (rc.reminded_at is null or rc.reminded_at < date_trunc('day', now())))
          order by person_name(c.worker_profile_id), rc.id), '[]')
          from inquiry_recipients rc join connections c on c.id = rc.connection_id where rc.inquiry_id = i.id),
      'suppliers', case when not manager then '[]'::jsonb when i.state = 'draft' then (
          select coalesce(jsonb_agg(jsonb_build_object('supplierConnectionId', s.supplier_connection_id,
                   'name', org_display_name(sc.supplier_org_id), 'lines', s.lines)
                 order by org_display_name(sc.supplier_org_id)), '[]')
            from (select l.supplier_connection_id,
                         jsonb_agg(jsonb_build_object('index', it.sort_order, 'count', l.count, 'preferred', to_jsonb(l.preferred))
                                   order by it.sort_order) as lines
                    from inquiry_supplier_lines l join inquiry_items it on it.id = l.inquiry_item_id
                   where l.inquiry_id = i.id group by l.supplier_connection_id) s
            join supplier_connections sc on sc.id = s.supplier_connection_id)
        else (select coalesce(jsonb_agg(jsonb_build_object(
                'requestId', q.id, 'supplierConnectionId', q.supplier_connection_id, 'name', org_display_name(q.supplier_org_id),
                'state', case when q.state = 'declined' then 'declined' when q.state = 'cancelled' then 'closed'
                              when q.names_given_at is not null then 'names'
                              when q.viewed_at is not null or q.state = 'viewed' then 'seen' else 'new' end,
                'filled', (select count(*) from crew_request_slots sl where sl.crew_request_id = q.id and sl.state in ('member', 'worker')),
                'total', (select count(*) from crew_request_slots sl where sl.crew_request_id = q.id and sl.state <> 'withdrawn'),
                'unavailable', (select count(*) from crew_request_slots sl where sl.crew_request_id = q.id and sl.state = 'unavailable'),
                'unavailablePlaces', (select coalesce(jsonb_agg(distinct jsonb_build_object('shiftId', sl.shift_id, 'roleId', sl.project_role_id)), '[]')
                                        from crew_request_slots sl where sl.crew_request_id = q.id and sl.state = 'unavailable'),
                'remindable', i.state = 'sent' and q.state in ('new', 'viewed', 'assigned')
                              and (q.reminded_at is null or q.reminded_at < date_trunc('day', now()))
                              and exists (select 1 from crew_request_slots sl where sl.crew_request_id = q.id and sl.state = 'open'))
              order by org_display_name(q.supplier_org_id), q.id), '[]')
              from crew_requests q where q.inquiry_id = i.id) end,
      'people', (select count(*) from inquiry_recipients rc where rc.inquiry_id = i.id),
      'answered', (select count(*) from inquiry_recipients rc where rc.inquiry_id = i.id and rc.responded_at is not null)
    ) as item
      from inquiries i
     where i.project_id = p.id and i.state in ('draft', 'sent', 'closed') and manages_inquiry_of_as(auth.uid(), i.id)) x));
end $$;
revoke execute on function project_asks(uuid) from public, anon;
grant execute on function project_asks(uuid) to authenticated;

-- J16 7: Herinneren, Sluiten and Weggooien. Owner and planner on every inquiry they manage; a project lead only on
-- one he made himself, though he sees all of his projects.
create or replace function acts_on_inquiry_as(p_actor uuid, p_inquiry uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select manages_inquiry_of_as(p_actor, p_inquiry)
     and exists (select 1 from inquiries i where i.id = p_inquiry
                    and (i.created_by = p_actor or is_org_manager_as(p_actor, i.org_id)))
$$;
revoke execute on function acts_on_inquiry_as(uuid, uuid) from public, anon, authenticated;

-- J16 5: Weggooien. Only a concept of this project, by who may manage it; nothing was sent, so nobody hears it.
create or replace function discard_project_inquiry(p_inquiry uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  i inquiries;
begin
  select * into i from inquiries where id = p_inquiry for update;
  if i.id is null or i.project_id is null or not acts_on_inquiry_as(auth.uid(), i.id) then
    return jsonb_build_object('code', 'not_found');
  end if;
  if i.state <> 'draft' then return jsonb_build_object('code', 'conflict', 'reason', 'sent'); end if;
  delete from inquiries where id = i.id;
  return jsonb_build_object('code', 'ok');
end $$;
revoke execute on function discard_project_inquiry(uuid) from public, anon;
grant execute on function discard_project_inquiry(uuid) to authenticated;

-- J16 5: Herinneren per ontvanger: a zzp'er (p_recipient) or a supplier (p_request), or everyone who still has to
-- answer when neither is given (0103).
drop function remind_inquiry_as(uuid, uuid, uuid);
create or replace function remind_inquiry_as(p_actor uuid, p_inquiry uuid, p_recipient uuid default null,
                                             p_request uuid default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  i inquiries;
  pj projects;
  people jsonb := '[]';
  suppliers jsonb := '[]';
begin
  select * into i from inquiries where id = p_inquiry;
  if i.id is not null and i.project_id is null then return remind_inquiry_as_without_project(p_actor, p_inquiry, p_recipient); end if;
  select * into i from inquiries where id = p_inquiry for update;
  if i.id is null or not acts_on_inquiry_as(p_actor, i.id) then return jsonb_build_object('code', 'not_found'); end if;
  select * into pj from projects where id = i.project_id;
  if i.state <> 'sent' or not exists (select 1 from inquiry_items it join shifts s on s.id = it.shift_id
                                       where it.inquiry_id = i.id and s.ends_at > now()
                                      union all
                                      select 1 from inquiry_items it where it.inquiry_id = i.id and it.shift_id is null
                                         and it.ends_on >= current_date) then
    return jsonb_build_object('code', 'conflict', 'reason', 'closed');
  end if;
  if p_recipient is not null and not exists (select 1 from inquiry_recipients rc where rc.id = p_recipient and rc.inquiry_id = i.id) then
    return jsonb_build_object('code', 'not_found');
  end if;
  if p_request is not null and (p_recipient is not null or not is_org_manager_as(p_actor, i.org_id)
     or not exists (select 1 from crew_requests r where r.id = p_request and r.inquiry_id = i.id)) then
    return jsonb_build_object('code', 'not_found');
  end if;
  if p_request is null then
  with due as (
    update inquiry_recipients rc set reminded_at = now()
     where rc.inquiry_id = i.id and rc.responded_at is null
       and (p_recipient is null or rc.id = p_recipient)
       and (rc.reminded_at is null or rc.reminded_at < date_trunc('day', now()))
       and not exists (select 1 from connections dc join profiles dp on dp.id = dc.worker_profile_id
                        where dc.id = rc.connection_id and dp.deleted_at is not null)
    returning rc.connection_id)
  select coalesce(jsonb_agg(lower(p.email)), '[]') into people
    from due join connections c on c.id = due.connection_id join profiles p on p.id = c.worker_profile_id;
  end if;
  if p_recipient is null and is_org_manager_as(p_actor, i.org_id) then
    with due as (
      update crew_requests r set reminded_at = now()
       where r.inquiry_id = i.id and r.state in ('new', 'viewed', 'assigned') and (p_request is null or r.id = p_request)
         and (r.reminded_at is null or r.reminded_at < date_trunc('day', now()))
         and exists (select 1 from crew_request_slots s where s.crew_request_id = r.id and s.state = 'open')
      returning r.id, r.supplier_org_id)
    select coalesce(jsonb_agg(jsonb_build_object('email', lower(p.email), 'requestId', d.id) order by lower(p.email)), '[]') into suppliers
      from due d cross join lateral unnest(org_managers(d.supplier_org_id)) w join profiles p on p.id = w and p.deleted_at is null;
  end if;
  if jsonb_array_length(people) = 0 and jsonb_array_length(suppliers) = 0 then
    return jsonb_build_object('code', 'conflict', 'reason', 'reminded');
  end if;
  return jsonb_build_object('code', 'ok', 'ask', true, 'recipients', people, 'suppliers', suppliers,
                            'orgName', org_display_name(i.org_id), 'feedbackBy', i.feedback_by, 'inquiryId', i.id,
                            'projectId', pj.id, 'projectName', pj.name);
end $$;
revoke execute on function remind_inquiry_as(uuid, uuid, uuid, uuid) from public, anon, authenticated;
grant execute on function remind_inquiry_as(uuid, uuid, uuid, uuid) to service_role;

-- 0103: closing an inquiry of a project, now with the rule of J16 7 for the project lead.
create or replace function close_inquiry_as(p_actor uuid, p_inquiry uuid, p_action text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  i inquiries;
  pj projects;
  r crew_requests;
  s crew_request_slots;
  ids uuid[] := '{}';
  people jsonb;
begin
  select * into i from inquiries where id = p_inquiry;
  if i.id is not null and i.project_id is null then return close_inquiry_as_without_project(p_actor, p_inquiry, p_action); end if;
  if p_action is distinct from 'close' then return jsonb_build_object('code', 'invalid_input'); end if;
  select * into i from inquiries where id = p_inquiry for update;
  if i.id is null or not acts_on_inquiry_as(p_actor, i.id) then return jsonb_build_object('code', 'not_found'); end if;
  if i.state <> 'sent' then return jsonb_build_object('code', 'conflict', 'reason', 'closed'); end if;
  if exists (select 1 from crew_requests x where x.inquiry_id = i.id and x.state in ('new', 'viewed', 'assigned'))
     and not is_org_manager_as(p_actor, i.org_id) then
    return jsonb_build_object('code', 'not_allowed');
  end if;
  select * into pj from projects where id = i.project_id;
  perform set_config('kordis.actor_id', p_actor::text, true);
  update inquiries set state = 'closed', closed_at = now(), updated_at = now() where id = i.id;

  select coalesce(array_agg(n), '{}') into ids
    from (select unnest(notify_many(array[c.worker_profile_id], c.worker_org_id, 'inquiry_closed', 'inquiries', i.id, null)) n
            from inquiry_recipients rc join connections c on c.id = rc.connection_id
            join profiles p on p.id = c.worker_profile_id and p.deleted_at is null
           where rc.inquiry_id = i.id and rc.responded_at is null) q;
  select coalesce(jsonb_agg(distinct lower(p.email)), '[]') into people
    from inquiry_recipients rc join connections c on c.id = rc.connection_id join profiles p on p.id = c.worker_profile_id
   where rc.inquiry_id = i.id and rc.responded_at is null and p.deleted_at is null;

  for r in select * from crew_requests x where x.inquiry_id = i.id and x.state in ('new', 'viewed', 'assigned') for update loop
    for s in select * from crew_request_slots x where x.crew_request_id = r.id and x.state = 'open' loop
      perform crew_slot_withdraw(s.id, p_actor);
      delete from shift_assignments a where a.crew_request_slot_id = s.id;
    end loop;
    perform crew_request_close_if_empty(r.id, p_actor);
    ids := ids || notify_many(org_managers(r.supplier_org_id), r.supplier_org_id, 'crew_request_closed', 'crew_requests', r.id, null);
  end loop;
  return jsonb_build_object('code', 'ok', 'ask', true, 'state', 'closed', 'orgName', org_display_name(i.org_id),
                            'inquiryId', i.id, 'projectId', pj.id, 'projectName', pj.name, 'recipients', people,
                            'notificationIds', to_jsonb(ids));
end $function$;

-- E13 leads to the project (J16): each inquiry of a project says which, so its row opens Uitvragen of that project,
-- and an inquiry without a title takes the name of its project. Patched on the live definition, as 0080 did, so its
-- rule on removed shifts stays.
do $$
declare
  fixes text[][] := array[
    ['inquiry_overview(uuid)',
     '''feedbackBy'', i.feedback_by,',
     '''feedbackBy'', i.feedback_by, ''projectId'', i.project_id,'],
    ['inquiry_overview(uuid)',
     '''title'', i.title,',
     '''title'', coalesce(i.title, (select pj.name from projects pj where pj.id = i.project_id)),']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then
      raise exception '0104: % does not contain the text to patch', fixes[i][1];
    end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;
