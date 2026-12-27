-- U.3 De mails en meldingen van de uitvraag van het project (J16, TEKSTEN-MAILS 8c, DATABASE 16.4).
--
-- What the edge functions need to mail an inquiry of a project, and what the daily run sends for it:
-- 1. ask_line and ask_recipient_lines: the shifts of a person in a mail, with his own times where he gave them.
-- 2. ask_mail_rows: per notification what its mail needs (TEKSTEN-MAILS 8c), only for an inquiry of a project and a
--    crew request in one. The other notifications go on as they went.
-- 3. queue_ask_reminders and ask_answer_mails: the daily run. A yes two days before its last day (to the company),
--    a yes past its last day lapses (to the zzp'er), and at most one mail a day about new answers.
-- 4. remind_inquiry_as and close_inquiry_as for an inquiry of a project: until the last shift is over, with the
--    suppliers; closing leaves every yes standing and closes what a supplier did not fill.
-- 5. The notifications: an inquiry of a project shows the ask texts, with its project, in Uitvragen.
-- Never a price, a surcharge, an outcome other than the one the mail is about, or a message.

alter table crew_requests add column reminded_at timestamptz;

-- ------------------------------------------------------------------ 1. the shifts of a person
-- A line under a mail, as shift_mail_line, with his own start and end when he said yes on other times. A day line
-- has no times: the name is the role, start and end are empty.
create or replace function ask_line(p_response uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select case when s.id is null then
           jsonb_build_object('name', pr.name, 'day', it.starts_on, 'start', '', 'end', '', 'nextDay', false)
         else shift_mail_line(s) || case when r.starts_at is null then '{}'::jsonb else jsonb_build_object(
           'start', to_char(r.starts_at at time zone 'Europe/Amsterdam', 'HH24:MI'),
           'end', to_char(r.ends_at at time zone 'Europe/Amsterdam', 'HH24:MI'),
           'nextDay', (r.ends_at at time zone 'Europe/Amsterdam')::date > s.day) end end
    from inquiry_responses r
    join inquiry_items it on it.id = r.inquiry_item_id
    join project_roles pr on pr.id = it.project_role_id
    left join shifts s on s.id = it.shift_id
   where r.id = p_response
$$;
revoke execute on function ask_line(uuid) from public, anon, authenticated;
grant execute on function ask_line(uuid) to service_role;

-- The lines of an item: the shift, or the day with the role.
create or replace function ask_item_line(p_item uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select case when s.id is null then
           jsonb_build_object('name', pr.name, 'day', it.starts_on, 'start', '', 'end', '', 'nextDay', false)
         else shift_mail_line(s) end
    from inquiry_items it join project_roles pr on pr.id = it.project_role_id left join shifts s on s.id = it.shift_id
   where it.id = p_item
$$;
revoke execute on function ask_item_line(uuid) from public, anon, authenticated;
grant execute on function ask_item_line(uuid) to service_role;

-- For mail.ask.new, once the inquiry is sent: per person what he is asked for, the first and the last day, and
-- the project. Never who else got it.
create or replace function ask_recipient_lines(p_inquiry uuid)
returns table (recipient_id uuid, project_name text, first_day date, last_day date, shifts jsonb)
language sql stable security definer set search_path = public as $$
  select rc.id, p.name,
         min(coalesce(s.day, it.starts_on)), max(coalesce(s.day, it.ends_on)),
         jsonb_agg(ask_item_line(it.id) order by coalesce(s.starts_at, it.starts_on::timestamptz), it.sort_order)
    from inquiry_recipients rc
    join inquiries i on i.id = rc.inquiry_id
    join projects p on p.id = i.project_id
    join inquiry_items it on it.inquiry_id = i.id and not (it.id = any (rc.skipped_items))
    left join shifts s on s.id = it.shift_id
   where rc.inquiry_id = p_inquiry
   group by rc.id, p.name
$$;
revoke execute on function ask_recipient_lines(uuid) from public, anon, authenticated;
grant execute on function ask_recipient_lines(uuid) to service_role;

-- ------------------------------------------------------------------ 2. what each mail needs
-- Per notification of an inquiry of a project, or of a crew request in one: the kind of mail, the address, the
-- names and the shifts under it. mail_kind is the key in TEKSTEN-MAILS 8c without mail.
create or replace function ask_mail_rows(p_ids uuid[])
returns table (notification_id uuid, mail_kind text, to_email text, org_name text, actor_name text, person_name text,
               project_id uuid, project_name text, inquiry_id uuid, crew_request_id uuid, first_day date, last_day date,
               feedback_by date, day date, preferred boolean, shifts jsonb)
language sql stable security definer set search_path = public as $$
  -- To the zzp'er: a changed shift, Dit keer niet, closed, lapsed.
  select n.id,
         case n.kind when 'inquiry_shift_changed' then 'ask.shiftChanged' when 'inquiry_not_this_time' then 'ask.notThisTime'
                     when 'inquiry_closed' then 'ask.closed' else 'ask.lapsed' end,
         lower(pr.email), org_display_name(i.org_id), null::text, null::text, p.id, p.name, i.id, null::uuid,
         null::date, null::date, i.feedback_by,
         (select s.day from shifts s where s.id = n.detail_id),
         null::boolean,
         case n.kind
           when 'inquiry_shift_changed' then
             coalesce((select jsonb_build_array(shift_mail_line(s)) from shifts s where s.id = n.detail_id), '[]'::jsonb)
           when 'inquiry_closed' then '[]'::jsonb
           else coalesce((select jsonb_agg(ask_line(r.id) order by r.id)
                            from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
                            join inquiry_recipients rc on rc.id = r.recipient_id join connections c on c.id = rc.connection_id
                           where it.inquiry_id = i.id and c.worker_profile_id = n.profile_id
                             and r.outcome = case n.kind when 'inquiry_not_this_time' then 'not_this_time' else 'lapsed' end
                             and r.decided_at = n.created_at), '[]'::jsonb) end
    from notifications n
    join inquiries i on n.subject_table = 'inquiries' and i.id = n.subject_id and i.project_id is not null
    join projects p on p.id = i.project_id
    join profiles pr on pr.id = n.profile_id and pr.deleted_at is null
   where n.id = any (coalesce(p_ids, '{}'))
     and n.kind in ('inquiry_shift_changed', 'inquiry_not_this_time', 'inquiry_closed', 'inquiry_lapsed')
  union all
  -- To the company: a yes that lapses soon. The detail is the answer.
  select n.id, 'ask.lapsing', lower(pr.email), org_display_name(i.org_id), null, person_name(c.worker_profile_id),
         p.id, p.name, i.id, null, null, null, i.feedback_by, r.valid_until, null, '[]'::jsonb
    from notifications n
    join inquiries i on n.subject_table = 'inquiries' and i.id = n.subject_id and i.project_id is not null
    join projects p on p.id = i.project_id
    join inquiry_responses r on r.id = n.detail_id
    join inquiry_recipients rc on rc.id = r.recipient_id
    join connections c on c.id = rc.connection_id
    join profiles pr on pr.id = n.profile_id and pr.deleted_at is null
   where n.id = any (coalesce(p_ids, '{}')) and n.kind = 'inquiry_lapsing'
  union all
  -- To the supplier: a new request in an inquiry, a name sent back, a request closed.
  select n.id,
         case n.kind when 'crew_request_received' then 'ask.supplierNew' when 'crew_request_name_returned' then 'ask.nameReturned'
                     else 'ask.supplierClosed' end,
         lower(pr.email), org_display_name(r.hiring_org_id), person_name(r.sent_by), null, p.id, p.name, i.id, r.id,
         (select min(sh.day) from crew_request_slots sl join shifts sh on sh.id = sl.shift_id where sl.crew_request_id = r.id),
         (select max(sh.day) from crew_request_slots sl join shifts sh on sh.id = sl.shift_id where sl.crew_request_id = r.id),
         i.feedback_by,
         (select sh.day from crew_request_slots sl join shifts sh on sh.id = sl.shift_id where sl.id = n.detail_id),
         exists (select 1 from crew_request_slots sl where sl.crew_request_id = r.id and sl.preferred_crew_member_id is not null),
         case when n.kind = 'crew_request_name_returned' then
           coalesce((select jsonb_build_array(shift_mail_line(sh)) from crew_request_slots sl join shifts sh on sh.id = sl.shift_id
                      where sl.id = n.detail_id), '[]'::jsonb)
         else '[]'::jsonb end
    from notifications n
    join crew_requests r on n.subject_table = 'crew_requests' and r.id = n.subject_id and r.inquiry_id is not null
    join inquiries i on i.id = r.inquiry_id
    join projects p on p.id = r.project_id
    join profiles pr on pr.id = n.profile_id and pr.deleted_at is null
   where n.id = any (coalesce(p_ids, '{}'))
     and n.kind in ('crew_request_received', 'crew_request_name_returned', 'crew_request_closed')
   order by 3, 1
$$;
revoke execute on function ask_mail_rows(uuid[]) from public, anon, authenticated;
grant execute on function ask_mail_rows(uuid[]) to service_role;

-- ------------------------------------------------------------------ 3. the daily run
-- Who at the company hears about an inquiry of a project: owner and planner, and the project lead who made it.
create or replace function ask_company_people(p_inquiry uuid)
returns uuid[] language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(distinct x), '{}')
    from (select unnest(org_managers(i.org_id)) x from inquiries i where i.id = p_inquiry
          union select i.created_by from inquiries i where i.id = p_inquiry and manages_inquiry_of_as(i.created_by, i.id)) q
   where x is not null
$$;
revoke execute on function ask_company_people(uuid) from public, anon, authenticated;
grant execute on function ask_company_people(uuid) to service_role;

-- A yes without approval, two days before its last day: to the company, once per answer. After its last day the yes
-- lapses: the zzp'er hears it, once per inquiry and day. An inquiry that was closed keeps its yes answers until then.
-- Gives the new notifications, for ask_mail_rows. A second run on the same day gives nothing.
create or replace function queue_ask_reminders()
returns uuid[] language plpgsql security definer set search_path = public as $$
declare
  today date := (now() at time zone 'Europe/Amsterdam')::date;
  ids uuid[] := '{}';
  x record;
begin
  for x in select r.id as response_id, i.id as inquiry_id, i.org_id
             from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
             join inquiries i on i.id = it.inquiry_id
            where i.project_id is not null and i.state in ('sent', 'closed')
              and r.outcome is null and r.answer = 'yes' and r.valid_until = today + 2
              and not exists (select 1 from notifications n where n.kind = 'inquiry_lapsing' and n.detail_id = r.id) loop
    ids := ids || notify_many(ask_company_people(x.inquiry_id), x.org_id, 'inquiry_lapsing', 'inquiries', x.inquiry_id, x.response_id);
  end loop;

  with gone as (
    update inquiry_responses r set outcome = 'lapsed', decided_at = now(), decided_by = null
      from inquiry_items it join inquiries i on i.id = it.inquiry_id
     where it.id = r.inquiry_item_id and i.project_id is not null and i.state in ('sent', 'closed')
       and r.outcome is null and r.answer = 'yes' and r.valid_until < today
    returning r.recipient_id, i.id as inquiry_id)
  select ids || coalesce(array_agg(n), '{}') into ids
    from (select unnest(notify_many(array[c.worker_profile_id], c.worker_org_id, 'inquiry_lapsed', 'inquiries', g.inquiry_id, null)) n
            from (select distinct recipient_id, inquiry_id from gone) g
            join inquiry_recipients rc on rc.id = g.recipient_id
            join connections c on c.id = rc.connection_id
            join profiles p on p.id = c.worker_profile_id and p.deleted_at is null) q;
  return ids;
end $$;
revoke execute on function queue_ask_reminders() from public, anon, authenticated;
grant execute on function queue_ask_reminders() to service_role;

-- mail.ask.answers: at most once a day per inquiry of a project, when answers came in since the last mail. To whom
-- hears about it, with the project; never what the answers are. The notification per answer is already there.
create or replace function ask_answer_mails()
returns table (inquiry_id uuid, project_id uuid, project_name text, emails text[])
language plpgsql security definer set search_path = public as $$
begin
  return query
  with due as (
    update inquiries i set answers_mailed_at = now()
     where i.project_id is not null and i.state in ('sent', 'closed')
       and (i.answers_mailed_at is null or i.answers_mailed_at < date_trunc('day', now()))
       and exists (select 1 from inquiry_recipients rc where rc.inquiry_id = i.id
                    and rc.responded_at > coalesce(i.answers_mailed_at, i.sent_at))
    returning i.id, i.project_id)
  select d.id, d.project_id, p.name,
         (select coalesce(array_agg(distinct lower(pr.email)), '{}') from unnest(ask_company_people(d.id)) w
            join profiles pr on pr.id = w and pr.deleted_at is null)
    from due d join projects p on p.id = d.project_id;
end $$;
revoke execute on function ask_answer_mails() from public, anon, authenticated;
grant execute on function ask_answer_mails() to service_role;

-- ------------------------------------------------------------------ 4. remind and close
-- Herinneren in an inquiry of a project: everyone who did not answer yet, and each supplier with a place he did not
-- fill, at most once a day each, until the last shift is over. One person: only him. An inquiry without a project
-- goes on as it went (remind_inquiry_as_without_project).
alter function remind_inquiry_as(uuid, uuid, uuid) rename to remind_inquiry_as_without_project;
revoke execute on function remind_inquiry_as_without_project(uuid, uuid, uuid) from public, anon, authenticated;
grant execute on function remind_inquiry_as_without_project(uuid, uuid, uuid) to service_role;

create or replace function remind_inquiry_as(p_actor uuid, p_inquiry uuid, p_recipient uuid default null)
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
  if i.id is null or not manages_inquiry_of_as(p_actor, i.id) then return jsonb_build_object('code', 'not_found'); end if;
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
  if p_recipient is null and is_org_manager_as(p_actor, i.org_id) then
    with due as (
      update crew_requests r set reminded_at = now()
       where r.inquiry_id = i.id and r.state in ('new', 'viewed', 'assigned')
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
revoke execute on function remind_inquiry_as(uuid, uuid, uuid) from public, anon, authenticated;
grant execute on function remind_inquiry_as(uuid, uuid, uuid) to service_role;

-- Sluiten in an inquiry of a project: no new answers. Every yes stays until the approval, Dit keer niet or its last
-- day; who did not answer hears it is closed. Each crew request in it: the places the supplier did not fill lapse,
-- the names he gave stay, and he hears it. Intrekken is not there for an inquiry of a project (J16).
alter function close_inquiry_as(uuid, uuid, text) rename to close_inquiry_as_without_project;
revoke execute on function close_inquiry_as_without_project(uuid, uuid, text) from public, anon, authenticated;
grant execute on function close_inquiry_as_without_project(uuid, uuid, text) to service_role;

create or replace function close_inquiry_as(p_actor uuid, p_inquiry uuid, p_action text)
returns jsonb language plpgsql security definer set search_path = public as $$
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
  if i.id is null or not manages_inquiry_of_as(p_actor, i.id) then return jsonb_build_object('code', 'not_found'); end if;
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
end $$;
revoke execute on function close_inquiry_as(uuid, uuid, text) from public, anon, authenticated;
grant execute on function close_inquiry_as(uuid, uuid, text) to service_role;

-- ------------------------------------------------------------------ 5. the notifications
-- An inquiry of a project shows the ask texts (TEKSTEN-MAILS 8c): the kind of the line is ask_..., with the project,
-- the day and the name. The company goes to Uitvragen of the project, or to Inplannen for a yes that lapses soon; the
-- zzp'er goes to his inquiry, as before. A crew request in an inquiry keeps its own line and link.
alter function notification_item(notifications) rename to notification_item_without_ask;

create or replace function ask_kind(p_kind text)
returns text language sql immutable set search_path = public as $$
  select case p_kind
    when 'inquiry_received' then 'ask_received'
    when 'inquiry_answered' then 'ask_answered'
    when 'inquiry_not_this_time' then 'ask_not_this_time'
    when 'inquiry_closed' then 'ask_closed'
    when 'inquiry_shift_changed' then 'ask_shift_changed'
    when 'inquiry_lapsed' then 'ask_lapsed'
    when 'inquiry_lapsing' then 'ask_lapsing'
    else p_kind end
$$;

create or replace function notification_item(n notifications)
returns jsonb language sql stable security definer set search_path = public as $$
  select case
    when n.subject_table = 'inquiries' and (s.x ->> 'ok')::boolean and i.project_id is not null then
      s.x || jsonb_build_object(
        'kind', ask_kind(n.kind),
        'vars', (s.x -> 'vars') || jsonb_strip_nulls(jsonb_build_object(
                  'projectName', p.name,
                  'date', case n.kind when 'inquiry_shift_changed' then (select sh.day::text from shifts sh where sh.id = n.detail_id)
                                      when 'inquiry_lapsing' then (select r.valid_until::text from inquiry_responses r where r.id = n.detail_id) end,
                  'name', case when n.kind = 'inquiry_lapsing' then
                            (select person_name(c.worker_profile_id) from inquiry_responses r join inquiry_recipients rc on rc.id = r.recipient_id
                               join connections c on c.id = rc.connection_id where r.id = n.detail_id) end)),
        'target', case when s.x -> 'target' ->> 'side' = 'hiring'
                       then jsonb_build_object('side', 'hiring', 'projectId', p.id, 'tab', case when n.kind = 'inquiry_lapsing' then 'team' else 'ask' end)
                       else s.x -> 'target' end)
    else s.x end
    from (select notification_item_without_ask(n) as x) s
    left join inquiries i on n.subject_table = 'inquiries' and i.id = n.subject_id
    left join projects p on p.id = i.project_id
$$;

-- Akkoord (assign_inquiry_shifts_as, 0102): says whether it is an inquiry of a project, with his own times in the
-- shifts, and the shifts of Dit keer niet for its mail.
CREATE OR REPLACE FUNCTION public.assign_inquiry_shifts_as(p_actor uuid, p_recipient uuid, p_project uuid, p_responses uuid[], p_action text, p_token_hashes text[] DEFAULT '{}'::text[])
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
  newm boolean;
  others jsonb := '[]'::jsonb;
  oids uuid[] := '{}';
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
  newm := i.project_id is not null;
  -- In a project inquiry only owner and planner approve: they see the terms (J2 7). The project lead asks, not approves.
  if newm and not is_org_manager_as(p_actor, i.org_id) then return jsonb_build_object('code', 'not_allowed'); end if;
  -- A yes that lapsed gives no job any more (ARCHITECTUUR 3.135): not by its date, not by a changed shift.
  if newm and p_action = 'assign'
     and exists (select 1 from inquiry_responses r where r.id = any (chosen)
                  and (r.outcome = 'lapsed' or (r.outcome is null and r.answer <> 'no' and r.valid_until < current_date))) then
    return jsonb_build_object('code', 'conflict', 'reason', 'lapsed');
  end if;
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
                              'projectName', pj.name, 'projectId', pj.id, 'inquiryId', i.id, 'ask', newm,
                              'shifts', (select coalesce(jsonb_agg(ask_line(r.id) order by r.id), '[]') from inquiry_responses r
                                          where r.id = any (chosen)));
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
    insert into shift_assignments (shift_id, project_role_id, kind, booking_id, state, created_by, starts_at, ends_at)
    select it.shift_id, it.project_role_id, 'booking', bk, slot_state, p_actor, r0.starts_at, r0.ends_at
      from inquiry_items it where it.id = r0.inquiry_item_id
    on conflict (shift_id, booking_id) where booking_id is not null
    do update set state = excluded.state, project_role_id = excluded.project_role_id, starts_at = excluded.starts_at,
                  ends_at = excluded.ends_at, updated_at = now()
     where shift_assignments.state in ('removed', 'declined');
    if found then added := added + 1; end if;
  end loop;

  update inquiry_responses set outcome = 'assigned', decided_by = p_actor, decided_at = now() where id = any (chosen);
  -- Only mail.inquiry.assignedShifts tells him the rest is free; an invitation or a concept leaves the rest open.
  if result = 'accepted' and not newm then
    with rest as (
      update inquiry_responses r set outcome = 'not_this_time', decided_by = p_actor, decided_at = now()
        from inquiry_items it
       where it.id = r.inquiry_item_id and it.inquiry_id = i.id and it.project_id = pj.id
         and r.recipient_id = rc.id and r.outcome is null and r.answer <> 'no'
      returning r.id)
    select count(*) into left_over from rest;
  end if;
  -- In a project inquiry a place is approved on its own. Who else said yes on a line that is now full, hears it is
  -- not this time; his other answers stay open.
  if newm then
    with full_items as (
      select it.id from inquiry_items it
       where it.id in (select r.inquiry_item_id from inquiry_responses r where r.id = any (chosen))
         and inquiry_item_assigned(it.id) >= coalesce(it.slot_count, it.places)
    ), gone as (
      update inquiry_responses r set outcome = 'not_this_time', decided_by = p_actor, decided_at = now()
       where r.inquiry_item_id in (select id from full_items) and r.outcome is null and r.answer <> 'no'
         and r.recipient_id <> rc.id
      returning r.recipient_id)
    select coalesce(jsonb_agg(distinct jsonb_build_object('recipientId', g.recipient_id)), '[]') into others from gone g;
    select coalesce(array_agg(n), '{}') into oids from (
      select unnest(notify_many(array[cx.worker_profile_id], cx.worker_org_id, 'inquiry_not_this_time', 'inquiries', i.id, null)) n
        from jsonb_array_elements(others) o
        join inquiry_recipients x on x.id = (o ->> 'recipientId')::uuid
        join connections cx on cx.id = x.connection_id
        join profiles px on px.id = cx.worker_profile_id and px.deleted_at is null) q;
    select coalesce(jsonb_agg(o || jsonb_build_object('email', lower(px.email), 'name', person_name(px.id))), '[]') into others
      from jsonb_array_elements(others) o
      join inquiry_recipients x on x.id = (o ->> 'recipientId')::uuid
      join connections cx on cx.id = x.connection_id
      join profiles px on px.id = cx.worker_profile_id and px.deleted_at is null;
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
    'shifts', (select coalesce(jsonb_agg(ask_line(r.id) || jsonb_build_object('shiftId', s.id, 'roleName', pr.name)
                                         order by s.starts_at), '[]')
                 from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
                 join shifts s on s.id = it.shift_id join project_roles pr on pr.id = it.project_role_id
                where r.id = any (chosen)),
    'days', (select coalesce(jsonb_agg(it.starts_on order by it.starts_on), '[]')
               from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
              where r.id = any (chosen) and it.shift_id is null),
    'assigned', cardinality(chosen), 'notThisTime', left_over, 'notificationIds', to_jsonb(ids || oids),
    'othersNotThisTime', others,
    'email', email, 'name', person_name(c.worker_profile_id), 'orgName', org_display_name(i.org_id),
    'inviterName', person_name(p_actor), 'projectName', pj.name, 'projectId', pj.id, 'inquiryId', i.id, 'ask', newm);
end $function$;

-- Antwoorden (0102): an inquiry of a project mails the company once a day with the daily run (ask_answer_mails).
CREATE OR REPLACE FUNCTION public.respond_to_inquiry_as_unchecked(p_actor uuid, p_inquiry uuid, p_answers jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  i inquiries;
  rc inquiry_recipients;
  c connections;
  it inquiry_items;
  x jsonb;
  ans text;
  days date[];
  agreement uuid;
  agreements int;
  set_id uuid;
  note_in text;
  terms_note_in text;
  holds date;
  prior inquiry_responses;
  fresh int;
  newm boolean;
  t0 timestamptz;
  t1 timestamptz;
  sh shifts;
  keep_until date;
  mail_to jsonb := '[]'::jsonb;
begin
  select * into i from inquiries where id = p_inquiry for update;
  if i.id is null then return jsonb_build_object('code', 'not_found'); end if;
  rc := inquiry_recipient_for(p_actor, i.id);
  if rc.id is null then return jsonb_build_object('code', 'not_found'); end if;
  select * into c from connections where id = rc.connection_id;
  if i.state <> 'sent' then return jsonb_build_object('code', 'conflict', 'reason', 'closed'); end if;
  newm := i.project_id is not null;
  -- A project inquiry stays open to answer until its last shift is over (ARCHITECTUUR 3.135); the others until the date.
  if (not newm and i.feedback_by < current_date)
     or (newm and not exists (select 1 from inquiry_items it2 left join shifts s2 on s2.id = it2.shift_id
                               where it2.inquiry_id = i.id and coalesce(s2.ends_at, (it2.ends_on + 1)::timestamptz) > now())) then
    return jsonb_build_object('code', 'conflict', 'reason', 'lapsed');
  end if;
  if jsonb_typeof(coalesce(p_answers, 'null'::jsonb)) <> 'array' or jsonb_array_length(p_answers) = 0
     or jsonb_array_length(p_answers) > 500 then
    return jsonb_build_object('code', 'invalid_input', 'field', 'answers');
  end if;
  holds := inquiry_hold_until(rc.id);
  perform set_config('kordis.actor_id', p_actor::text, true);

  for x in select * from jsonb_array_elements(p_answers) loop
    begin
      select * into it from inquiry_items where id = (x ->> 'itemId')::uuid and inquiry_id = i.id and id <> all (rc.skipped_items)
         and not exists (select 1 from shifts s where s.id = inquiry_items.shift_id and s.removed_at is not null);
      ans := x ->> 'answer';
      days := case when x ? 'days' and jsonb_typeof(x -> 'days') = 'array'
                   then array(select distinct d::date from jsonb_array_elements_text(x -> 'days') d order by 1) end;
      agreement := nullif(x ->> 'agreementId', '')::uuid;
    exception when others then
      return jsonb_build_object('code', 'invalid_input', 'field', 'answers');
    end;
    if it.id is null or ans is null or ans not in ('yes', 'partly', 'no', 'times')
       or (newm and ans = 'partly') or (ans = 'times' and (not newm or it.shift_id is null)) then
      return jsonb_build_object('code', 'invalid_input', 'field', 'answers');
    end if;
    t0 := null;
    t1 := null;
    if ans = 'times' then
      -- Other times: his own start and end for this shift, at most a day long (ARCHITECTUUR 3.127, 3.135).
      select * into sh from shifts where id = it.shift_id;
      begin
        t0 := (x ->> 'startsAt')::timestamptz;
        t1 := (x ->> 'endsAt')::timestamptz;
      exception when others then
        return jsonb_build_object('code', 'invalid_input', 'field', 'times', 'itemId', it.id);
      end;
      if t0 is null or t1 is null or t1 <= t0 or t1 - t0 > interval '24 hours'
         or abs(extract(epoch from t0 - sh.starts_at)) > 12 * 3600 then
        return jsonb_build_object('code', 'invalid_input', 'field', 'times', 'itemId', it.id);
      end if;
    end if;
    note_in := nullif(trim(coalesce(x ->> 'note', '')), '');
    terms_note_in := nullif(trim(coalesce(x ->> 'termsNote', '')), '');
    if length(coalesce(note_in, '')) > 2000 or length(coalesce(terms_note_in, '')) > 2000 then
      return jsonb_build_object('code', 'invalid_input', 'field', 'note', 'itemId', it.id);
    end if;
    if ans = 'partly' then
      if coalesce(array_length(days, 1), 0) = 0
         or exists (select 1 from unnest(days) d where d < it.starts_on or d > it.ends_on) then
        return jsonb_build_object('code', 'invalid_input', 'field', 'days', 'itemId', it.id);
      end if;
    else
      days := null;
    end if;

    select * into prior from inquiry_responses where inquiry_item_id = it.id and recipient_id = rc.id for update;
    if prior.id is not null and prior.outcome is not null and prior.outcome <> 'lapsed' then
      return jsonb_build_object('code', 'conflict', 'reason', 'decided', 'itemId', it.id);
    end if;

    set_id := null;
    if ans = 'no' then
      agreement := null;
      terms_note_in := null;
    else
      if agreement is not null and not exists (select 1 from standing_agreements s
                                                where s.id = agreement and s.connection_id = c.id and s.state = 'signed'
                                                  and s.effective_from <= it.starts_on) then
        return jsonb_build_object('code', 'invalid_input', 'field', 'agreement', 'itemId', it.id);
      end if;
      if x ? 'terms' and jsonb_typeof(x -> 'terms') = 'object' then
        set_id := insert_terms_set(c.worker_org_id, p_actor, x -> 'terms', array['hour', 'day', 'fixed']);
        if set_id is null then return jsonb_build_object('code', 'invalid_input', 'field', 'terms', 'itemId', it.id); end if;
      elsif agreement is null then
        select count(*) into agreements from standing_agreements s
         where s.connection_id = c.id and s.state = 'signed' and s.effective_from <= it.starts_on;
        if agreements > 1 then return jsonb_build_object('code', 'invalid_input', 'field', 'agreement', 'itemId', it.id); end if;
        -- In a project inquiry a yes is his consent: his own terms go along, or the standing agreement applies.
        if newm and agreements = 0 then return jsonb_build_object('code', 'invalid_input', 'field', 'terms', 'itemId', it.id); end if;
      end if;
    end if;
    -- A yes that stays a yes keeps its date: he holds from when he said yes.
    keep_until := case when newm and prior.id is not null and prior.outcome is null and prior.answer = 'yes'
                            and ans in ('yes', 'times') then prior.valid_until end;

    if prior.id is null then
      insert into inquiry_responses (inquiry_item_id, recipient_id, answer, available_days, note, standing_agreement_id,
                                     proposed_terms_set_id, terms_note, valid_until, starts_at, ends_at)
      values (it.id, rc.id, case when ans = 'times' then 'yes' else ans end, days, note_in, agreement, set_id,
              case when set_id is not null then terms_note_in end, holds, t0, t1);
    else
      update inquiry_responses
         set answer = case when ans = 'times' then 'yes' else ans end, available_days = days, note = note_in, standing_agreement_id = agreement,
             proposed_terms_set_id = set_id, terms_note = case when set_id is not null then terms_note_in end,
             valid_until = coalesce(keep_until, holds), responded_at = now(), changed_at = now(),
             starts_at = t0, ends_at = t1, outcome = null, decided_by = null, decided_at = null
       where id = prior.id;
    end if;
  end loop;

  update inquiry_recipients set responded_at = coalesce(responded_at, now()) where id = rc.id;
  insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
  select m.profile_id, i.org_id, 'inquiry_answered', 'inquiries', i.id from inquiry_managers_of(i.id) m;

  if not newm and (i.answers_mailed_at is null or i.answers_mailed_at < date_trunc('day', now())) then
    select count(*) into fresh from inquiry_responses r join inquiry_items x2 on x2.id = r.inquiry_item_id
     where x2.inquiry_id = i.id and r.responded_at > coalesce(i.answers_mailed_at, i.sent_at);
    update inquiries set answers_mailed_at = now() where id = i.id;
    select coalesce(jsonb_agg(distinct m.email), '[]') into mail_to from inquiry_managers_of(i.id) m;
  end if;
  return jsonb_build_object('code', 'ok', 'validUntil', holds, 'mailTo', mail_to, 'fresh', coalesce(fresh, 0),
                            'title', coalesce(i.title, ''));
end $function$;

-- A name sent back (0102): a crew request notification, in the group Crew leveren of the supplier.
CREATE OR REPLACE FUNCTION public.return_crew_name_as(p_actor uuid, p_slot uuid, p_reason text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  s crew_request_slots;
  r crew_requests;
  ids uuid[] := '{}';
begin
  select * into s from crew_request_slots where id = p_slot for update;
  select * into r from crew_requests where id = s.crew_request_id for update;
  if s.id is null or not is_org_manager_as(p_actor, r.hiring_org_id) then return jsonb_build_object('code', 'not_allowed'); end if;
  if length(coalesce(p_reason, '')) > 500 then return jsonb_build_object('code', 'invalid'); end if;
  if s.state not in ('member', 'worker') then return jsonb_build_object('code', 'not_open'); end if;
  if s.booking_id is not null and exists (select 1 from bookings b where b.id = s.booking_id and b.state in ('sent', 'accepted'))
     and not exists (select 1 from crew_request_slots o where o.booking_id = s.booking_id and o.id <> s.id) then
    return jsonb_build_object('code', 'last_shift');
  end if;
  perform set_config('kordis.actor_id', p_actor::text, true);
  if s.state = 'member' then
    ids := ids || notify_once(array[(select x.profile_id from org_members x where x.id = s.org_member_id)], r.supplier_org_id,
                              'shift_removed', 'shifts', s.shift_id, null);
  elsif s.booking_id is not null and not crew_slot_signed_off(s.id) then
    ids := ids || notify_once(array[(select x.worker_profile_id from bookings x where x.id = s.booking_id)],
                              (select x.worker_org_id from bookings x where x.id = s.booking_id),
                              'shift_removed', 'shifts', s.shift_id, s.booking_id);
  end if;
  update crew_request_slots set state = 'open', org_member_id = null, crew_member_id = null, booking_id = null,
         worker_state = null, last_reason = 'returned', return_note = nullif(trim(coalesce(p_reason, '')), ''), updated_at = now()
   where id = s.id;
  perform crew_sync(s.id);
  perform crew_request_settle(r.id);
  ids := ids || notify_many(org_managers(r.supplier_org_id), r.supplier_org_id, 'crew_request_name_returned', 'crew_requests', r.id, s.id);
  return jsonb_build_object('code', 'ok', 'requestId', r.id, 'notificationIds', to_jsonb(ids));
end $function$;

-- A changed shift (0102): the notification names the shift, for its day and its mail.
CREATE OR REPLACE FUNCTION public.inquiry_answers_lapse_on_shift()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if new.starts_at is distinct from old.starts_at or new.ends_at is distinct from old.ends_at
     or (new.removed_at is not null and old.removed_at is null) then
    with gone as (
      update inquiry_responses r set outcome = 'lapsed', decided_at = now(), decided_by = null
        from inquiry_items it join inquiries i on i.id = it.inquiry_id
       where it.id = r.inquiry_item_id and it.shift_id = new.id and i.project_id is not null and i.state = 'sent'
         and r.outcome is null and r.answer = 'yes'
      returning r.recipient_id, i.id as inquiry_id)
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id, detail_id)
    select distinct c.worker_profile_id, c.worker_org_id, 'inquiry_shift_changed', 'inquiries', g.inquiry_id, new.id
      from gone g join inquiry_recipients x on x.id = g.recipient_id join connections c on c.id = x.connection_id
      join profiles p on p.id = c.worker_profile_id and p.deleted_at is null;
  end if;
  return new;
end $function$;

-- save_shift (0073): gives the notifications of answers that lapsed, for mail.ask.shiftChanged.
CREATE OR REPLACE FUNCTION public.save_shift(p_actor uuid, p_project uuid, p_shift uuid, p_day date, p_name text, p_starts time without time zone, p_ends time without time zone, p_needs jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  p projects;
  s shifts;
  t0 timestamptz;
  t1 timestamptz;
  v_shift uuid := p_shift;
  moved boolean := false;
  a shift_assignments;
  prop uuid;
  ids uuid[] := '{}';
  n jsonb;
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into p from projects where id = p_project;
  if not found or not can_plan_as(p_actor, p_project) then return jsonb_build_object('code', 'not_allowed'); end if;
  if not planning_open(p_project) then return jsonb_build_object('code', 'closed'); end if;
  if p_day is null or p_starts is null or p_ends is null or p_starts = p_ends
     or length(trim(coalesce(p_name, ''))) not between 1 and 80
     or (p_needs is not null and jsonb_typeof(p_needs) <> 'array') then
    return jsonb_build_object('code', 'invalid');
  end if;
  if p_day not between p.starts_on and p.ends_on then return jsonb_build_object('code', 'outside_period'); end if;
  if exists (select 1 from jsonb_array_elements(coalesce(p_needs, '[]')) x
              where not exists (select 1 from project_roles r where r.id = (x ->> 'roleId')::uuid
                                  and r.project_id = p_project and r.archived_at is null)
                 or coalesce((x ->> 'count')::int, 0) not between 1 and 500) then
    return jsonb_build_object('code', 'invalid');
  end if;
  select m.starts_at, m.ends_at into t0, t1 from shift_moments(p_day, p_starts, p_ends) m;

  if v_shift is null then
    insert into shifts (project_id, org_id, day, name, starts_at, ends_at, created_by)
    values (p_project, p.org_id, p_day, trim(p_name), t0, t1, p_actor) returning id into v_shift;
  else
    select * into s from shifts where id = v_shift and project_id = p_project and removed_at is null for update;
    if not found then return jsonb_build_object('code', 'not_allowed'); end if;
    moved := s.starts_at <> t0 or s.ends_at <> t1;
    update shifts set day = p_day, name = trim(p_name), starts_at = t0, ends_at = t1, updated_at = now()
     where id = v_shift;
  end if;

  delete from shift_needs sn where sn.shift_id = v_shift
     and project_role_id not in (select (x ->> 'roleId')::uuid from jsonb_array_elements(coalesce(p_needs, '[]')) x);
  insert into shift_needs (shift_id, project_role_id, headcount)
  select v_shift, (x ->> 'roleId')::uuid, (x ->> 'count')::int from jsonb_array_elements(coalesce(p_needs, '[]')) x
  on conflict on constraint shift_needs_pkey do update set headcount = excluded.headcount;

  if moved then
    for a in select * from shift_assignments sa where sa.shift_id = v_shift for update loop
      if not slot_holds(assignment_state(a)) then continue; end if;
      if a.kind = 'employee' then
        ids := ids || notify_many(array[assignment_profile(a)], p.org_id, 'shift_changed', 'shift_assignments', a.id, v_shift);
      elsif a.kind = 'booking' and assignment_state(a) in ('accepted', 'awaiting_times') then
        -- The proposal from the company: the old times stay his own until he answers.
        update shift_proposal_lines l set starts_at = t0, ends_at = t1
          from shift_proposals sp
         where sp.id = l.proposal_id and sp.state = 'open' and sp.side = 'hiring_org' and l.assignment_id = a.id;
        if not found then
          select id into prop from shift_proposals where booking_id = a.booking_id and side = 'hiring_org' and state = 'open';
          if prop is null then
            insert into shift_proposals (booking_id, side, proposed_by) values (a.booking_id, 'hiring_org', p_actor) returning id into prop;
          end if;
          insert into shift_proposal_lines (proposal_id, shift_id, assignment_id, kind, starts_at, ends_at)
          values (prop, v_shift, a.id, 'times', t0, t1);
        end if;
        update shift_assignments
           set state = 'awaiting_times', starts_at = coalesce(a.starts_at, s.starts_at),
               ends_at = coalesce(a.ends_at, s.ends_at), updated_at = now()
         where id = a.id;
        ids := ids || notify_many(array[assignment_profile(a)],
                                  (select b.worker_org_id from bookings b where b.id = a.booking_id),
                                  'shift_change_proposed', 'shift_assignments', a.id, v_shift);
        prop := null;
      elsif a.kind = 'booking' then
        -- Not answered yet: the invite simply holds the new times.
        null;
      elsif a.kind = 'crew' then
        ids := ids || crew_assignment_changed(a.id, p_actor);
      end if;
    end loop;
  end if;
  -- Answers that lapsed on this shift (inquiry_answers_lapse_on_shift): their mails go with the others.
  ids := ids || coalesce((select array_agg(n.id) from notifications n
                           where n.kind = 'inquiry_shift_changed' and n.detail_id = v_shift and n.created_at = now()), '{}');
  return jsonb_build_object('code', 'ok', 'shiftId', v_shift, 'notificationIds', to_jsonb(ids));
end $function$;

-- The daily run (0064): the end of what people hold goes for an inquiry without a project; one of a project has
-- mail.ask.lapsing (queue_ask_reminders).
CREATE OR REPLACE FUNCTION public.run_reminders()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'auth'
AS $function$
declare
  today date := (now() at time zone 'Europe/Amsterdam')::date;
  last_days integer := coalesce((select (value #>> '{}')::integer from app_settings where key = 'reminder_before_expiry_days'), 2);
  far integer[] := array[30, 7, last_days];
  near integer[] := array[7, last_days];
  made uuid[] := '{}';
  ids uuid[];
begin
  -- A certificate a job asks for, that expires before or during that job, while no newer one covers it.
  with due as (
    select distinct on (pc.id) pc.id as cert_id, pc.profile_id, b.id as booking_id, b.worker_org_id,
           b.hiring_org_id, b.project_id
      from profile_certificates pc
      join bookings b on b.worker_profile_id = pc.profile_id and b.state = 'accepted' and b.ends_on >= today
      join booking_roles br on br.booking_id = b.id
      join project_role_certificates prc on prc.project_role_id = br.project_role_id and prc.type_key = pc.type_key
                                        and (pc.type_key <> 'other' or lower(prc.custom_name) = lower(pc.custom_name))
     where pc.archived_at is null and pc.valid_until is not null and pc.valid_until <= b.ends_on
       and (pc.valid_until - today) = any (far)
       and not exists (select 1 from profile_certificates pc2
                        where pc2.profile_id = pc.profile_id and pc2.type_key = pc.type_key and pc2.archived_at is null
                          and pc2.id <> pc.id
                          and (pc.type_key <> 'other' or lower(pc2.custom_name) = lower(pc.custom_name))
                          and (pc2.valid_until is null or pc2.valid_until > b.ends_on))
     order by pc.id, b.starts_on
  ), mine as (
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id, detail_id, is_deadline, reminder_day)
    select profile_id, worker_org_id, 'deadline_certificate', 'profile_certificates', cert_id, booking_id, true, today from due
    on conflict do nothing returning id
  ), theirs as (
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id, detail_id, is_deadline, reminder_day)
    select rm.profile_id, due.hiring_org_id, 'deadline_certificate_other', 'bookings', due.booking_id, due.cert_id, true, today
      from due cross join lateral reminder_managers(due.hiring_org_id, due.project_id) rm
    on conflict do nothing returning id
  )
  select array(select id from mine union all select id from theirs) into ids;
  made := made || ids;

  -- The intake, the latest of each sole trader who works.
  with due as (
    select distinct on (pi.profile_id) pi.id, pi.profile_id, pi.valid_until
      from profile_intakes pi
     order by pi.profile_id, pi.filled_at desc
  ), ins as (
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id, is_deadline, reminder_day)
    select due.profile_id, m.org_id, 'deadline_intake', 'profile_intakes', due.id, true, today
      from due
      join org_members m on m.profile_id = due.profile_id and m.is_active and m.role = 'owner'
      join organizations o on o.id = m.org_id and o.kind = 'sole_trader'
     where (due.valid_until - today) = any (far)
    on conflict do nothing returning id
  )
  select array(select id from ins) into ids;
  made := made || ids;

  -- A deadline abroad that is not handed in yet: the worker and those who manage his job.
  with due as (
    select ci.id, b.worker_profile_id, b.worker_org_id, b.hiring_org_id, b.project_id
      from booking_country_items ci
      join bookings b on b.id = ci.booking_id and b.state = 'accepted'
     where ci.state in ('to_submit', 'overdue') and ci.due_on is not null and (ci.due_on - today) = any (near)
  ), mine as (
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id, is_deadline, reminder_day)
    select worker_profile_id, worker_org_id, 'deadline_abroad', 'booking_country_items', id, true, today
      from due where worker_profile_id is not null
    on conflict do nothing returning id
  ), theirs as (
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id, is_deadline, reminder_day)
    select rm.profile_id, due.hiring_org_id, 'deadline_abroad_other', 'booking_country_items', due.id, true, today
      from due cross join lateral reminder_managers(due.hiring_org_id, due.project_id) rm
    on conflict do nothing returning id
  )
  select array(select id from mine union all select id from theirs) into ids;
  made := made || ids;

  -- The end of what people hold for an inquiry: to who sent it, while he still manages inquiries.
  with due as (
    select i.id, i.org_id, i.created_by, min(rs.valid_until) as until
      from inquiries i
      join inquiry_items it on it.inquiry_id = i.id
      join inquiry_responses rs on rs.inquiry_item_id = it.id
     where i.state = 'sent' and i.project_id is null and rs.outcome is null and rs.answer in ('yes', 'partly') and rs.valid_until >= today
     group by i.id, i.org_id, i.created_by
  ), ins as (
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id, is_deadline, reminder_day)
    select created_by, org_id, 'deadline_inquiry', 'inquiries', id, true, today
      from due
     where (until - today) = any (near) and manages_inquiry_of_as(created_by, id)
    on conflict do nothing returning id
  )
  select array(select id from ins) into ids;
  made := made || ids;

  -- Answering a job: the last days before the deadline.
  with ins as (
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id, is_deadline, reminder_day)
    select b.worker_profile_id, b.worker_org_id, 'deadline_response', 'bookings', b.id, true, today
      from bookings b
     where b.state = 'sent' and b.worker_profile_id is not null and b.response_deadline is not null
       and ((b.response_deadline at time zone 'Europe/Amsterdam')::date - today) = last_days
    on conflict do nothing returning id
  )
  select array(select id from ins) into ids;
  made := made || ids;

  return reminder_mails(made);
end
$function$;

revoke execute on function notification_item(notifications) from public, anon, authenticated;
revoke execute on function notification_item_without_ask(notifications) from public, anon, authenticated;
revoke execute on function ask_kind(text) from public, anon, authenticated;
