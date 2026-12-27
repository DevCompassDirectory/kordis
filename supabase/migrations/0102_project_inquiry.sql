-- 0102 Eén uitvraag voor het hele netwerk (BOUWPLAN U.2, ARCHITECTUUR 3.135, DATABASE 16).
--
-- The inquiry of P.11 grows into the new model instead of being replaced (Pascal, 27-12): an inquiry that belongs to a
-- project (inquiries.project_id) is a project inquiry. Only for those:
-- 1. a zzp'er answers per shift yes, no or other times (a yes with his starts_at and ends_at). A yes is his
--    consent on his own terms: without a signed standing agreement terms must go along. It holds from the day he said
--    yes plus his hold_days, not capped by the feedback date. A yes that stays a yes keeps its date.
-- 2. a yes lapses: by its date, or when the planner changes the shift before approving (outcome 'lapsed', trigger on
--    shifts). He can answer again. Approving a lapsed yes is refused.
-- 3. approving a place makes the job, accepted, with his times on that place. Who else said yes on a line that is
--    now full gets not this time; his other answers stay open.
-- 4. an inquiry can go to crew suppliers too, with a count per shift line and preferred names. On sending, each
--    supplier gets a crew request in that inquiry (crew_requests.inquiry_id), with the preference on its places.
-- 5. a supplier sets per client whether his crew is visible (supplier_connections.crew_visible); a zzp'er in a crew
--    consents himself (crew_members.share_with_clients). Without both a client sees only numbers.
-- 6. the client can send a name back (return_crew_name_as): the place is open again for the supplier.
-- Inquiries without a project keep working as before, until U.8.

-- ------------------------------------------------------------------ 1. columns
alter table inquiries add column project_id uuid references projects(id) on delete cascade;
create index on inquiries (project_id) where project_id is not null;

alter table inquiry_responses drop constraint inquiry_responses_outcome_check;
alter table inquiry_responses add constraint inquiry_responses_outcome_check
  check (outcome in ('assigned', 'not_this_time', 'lapsed'));
alter table inquiry_responses add column starts_at timestamptz, add column ends_at timestamptz;
-- Other times are a yes with his own start and end, so everything that reads a yes counts it.
alter table inquiry_responses add constraint inquiry_responses_times_check
  check ((starts_at is null) = (ends_at is null)
         and (starts_at is null or (answer = 'yes' and ends_at > starts_at and ends_at - starts_at <= interval '24 hours')));

alter table crew_requests add column inquiry_id uuid references inquiries(id) on delete set null;
create index on crew_requests (inquiry_id) where inquiry_id is not null;
alter table crew_request_slots add column preferred_crew_member_id uuid references crew_members(id) on delete set null;
-- A name the client sent back: last_reason 'returned', with the client's own words for the supplier.
alter table crew_request_slots drop constraint crew_request_slots_last_reason_check;
alter table crew_request_slots add constraint crew_request_slots_last_reason_check
  check (last_reason in ('declined', 'times', 'withdrew', 'returned'));
alter table crew_request_slots add column return_note text check (length(return_note) <= 500);

alter table supplier_connections add column crew_visible boolean not null default false;
alter table crew_members add column share_with_clients boolean not null default false;

-- The supplier part of a draft: per supplier and line how many, and whom the client prefers. On sending it becomes
-- a crew request. Written only by save_project_inquiry; read by who manages the inquiry.
create table inquiry_supplier_lines (
  id                     uuid primary key default gen_random_uuid(),
  inquiry_id             uuid not null references inquiries(id) on delete cascade,
  supplier_connection_id uuid not null references supplier_connections(id) on delete cascade,
  inquiry_item_id        uuid not null references inquiry_items(id) on delete cascade,
  count                  smallint not null check (count between 1 and 100),
  preferred              uuid[] not null default '{}',
  unique (inquiry_id, supplier_connection_id, inquiry_item_id),
  check (cardinality(preferred) <= count)
);
alter table inquiry_supplier_lines enable row level security;
create policy inquiry_supplier_lines_read on inquiry_supplier_lines for select to authenticated
  using (manages_inquiry(inquiry_id));
grant select on inquiry_supplier_lines to authenticated;

-- Answering (respond_to_inquiry_as_unchecked, from 0080): other times, his terms, a yes that keeps its date, again after lapsing.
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

  if i.answers_mailed_at is null or i.answers_mailed_at < date_trunc('day', now()) then
    select count(*) into fresh from inquiry_responses r join inquiry_items x2 on x2.id = r.inquiry_item_id
     where x2.inquiry_id = i.id and r.responded_at > coalesce(i.answers_mailed_at, i.sent_at);
    update inquiries set answers_mailed_at = now() where id = i.id;
    select coalesce(jsonb_agg(distinct m.email), '[]') into mail_to from inquiry_managers_of(i.id) m;
  end if;
  return jsonb_build_object('code', 'ok', 'validUntil', holds, 'mailTo', mail_to, 'fresh', coalesce(fresh, 0),
                            'title', coalesce(i.title, ''));
end $function$;

CREATE OR REPLACE FUNCTION public.inquiry_hold_until(target_recipient uuid, answered_on date DEFAULT CURRENT_DATE)
 RETURNS date
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select case when i.project_id is not null then answered_on + p.hold_days
              else least(i.feedback_by, answered_on + p.hold_days) end
    from inquiry_recipients rc
    join inquiries i   on i.id = rc.inquiry_id
    join connections c on c.id = rc.connection_id
    join profiles p    on p.id = c.worker_profile_id
   where rc.id = target_recipient
$function$;

-- Sending (send_inquiry_as_without_names, from 0055): the lines a person is not asked for stay skipped.
CREATE OR REPLACE FUNCTION public.send_inquiry_as_without_names(p_actor uuid, p_inquiry uuid, p_tokens jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  i inquiries;
  fb date;
  last_day date;
  rc record;
  hash text;
  sent jsonb := '[]'::jsonb;
begin
  select * into i from inquiries where id = p_inquiry for update;
  if i.id is null or not manages_inquiry_of_as(p_actor, i.id) then return jsonb_build_object('code', 'not_found'); end if;
  if i.state <> 'draft' then return jsonb_build_object('code', 'conflict'); end if;
  if not can_hire(i.org_id) then return jsonb_build_object('code', 'cannot_hire'); end if;
  if not exists (select 1 from inquiry_items it where it.inquiry_id = i.id)
     or exists (select 1 from inquiry_items it join project_roles pr on pr.id = it.project_role_id
                  join projects pj on pj.id = it.project_id
                 where it.inquiry_id = i.id and (pr.archived_at is not null or pj.archived_at is not null)) then
    return jsonb_build_object('code', 'invalid_input', 'field', 'items');
  end if;
  if not exists (select 1 from inquiry_recipients x where x.inquiry_id = i.id)
     or exists (select 1 from inquiry_recipients x join connections c on c.id = x.connection_id
                 where x.inquiry_id = i.id and c.state <> 'active') then
    return jsonb_build_object('code', 'invalid_input', 'field', 'who');
  end if;
  if i.title is null then return jsonb_build_object('code', 'invalid_input', 'field', 'title'); end if;
  fb := coalesce(i.feedback_by, current_date + setting_int('inquiry_feedback_days'));
  if fb < current_date then return jsonb_build_object('code', 'invalid_input', 'field', 'deadline'); end if;

  perform set_config('kordis.actor_id', p_actor::text, true);
  update inquiry_recipients x
     set skipped_items = array(select distinct z from unnest(x.skipped_items || coalesce((select array_agg(it.id) from inquiry_items it
                                    where it.inquiry_id = i.id
                                      and exists (select 1 from bookings b join connections c on c.id = x.connection_id
                                                   where b.project_id = it.project_id and b.hiring_org_id = i.org_id
                                                     and b.state in ('sent', 'accepted')
                                                     and (b.connection_id = c.id or b.worker_profile_id = c.worker_profile_id))), '{}')) z)
   where x.inquiry_id = i.id;
  delete from inquiry_recipients x
   where x.inquiry_id = i.id
     and not exists (select 1 from inquiry_items it where it.inquiry_id = i.id and it.id <> all (x.skipped_items));
  if not exists (select 1 from inquiry_recipients x where x.inquiry_id = i.id) then
    return jsonb_build_object('code', 'invalid_input', 'field', 'who');
  end if;
  select max(ends_on) into last_day from inquiry_items it where it.inquiry_id = i.id;

  for rc in
    select x.id, c.worker_profile_id, c.worker_org_id, lower(p.email) as email,
           (select count(distinct it.project_id) from inquiry_items it
             where it.inquiry_id = i.id and it.id <> all (x.skipped_items)) as projects
      from inquiry_recipients x join connections c on c.id = x.connection_id join profiles p on p.id = c.worker_profile_id
     where x.inquiry_id = i.id
  loop
    hash := p_tokens ->> rc.id::text;
    if hash is null or length(hash) < 32 then raise exception 'A token is missing for recipient %', rc.id; end if;
    insert into access_tokens (purpose, token_hash, subject_id, org_id, email, expires_at, created_by)
    values ('inquiry', hash, rc.id, i.org_id, rc.email, (greatest(last_day, fb) + 1)::timestamptz, p_actor);
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id, is_deadline)
    values (rc.worker_profile_id, rc.worker_org_id, 'inquiry_received', 'inquiries', i.id, true);
    sent := sent || jsonb_build_object('recipientId', rc.id, 'email', rc.email, 'projects', rc.projects);
  end loop;
  update inquiry_recipients set sent_at = now() where inquiry_recipients.inquiry_id = i.id;
  update inquiries set state = 'sent', sent_at = now(), feedback_by = fb, updated_at = now() where id = i.id;

  return jsonb_build_object('code', 'ok', 'inquiryId', i.id, 'orgName', org_display_name(i.org_id),
                            'senderName', person_name(p_actor), 'feedbackBy', fb, 'recipients', sent);
end $function$;

-- Approving (assign_inquiry_shifts_as, from 0080): never a lapsed yes, his own times, the rest of a full line not this time.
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
    'shifts', (select coalesce(jsonb_agg(shift_mail_line(s) || jsonb_build_object('shiftId', s.id, 'roleName', pr.name)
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
    'inviterName', person_name(p_actor), 'projectName', pj.name, 'projectId', pj.id, 'inquiryId', i.id);
end $function$;


-- ------------------------------------------------------------------ 5. crew visible to a client
-- A crew member a client may see by name: the supplier made his crew visible to that client, the member is active,
-- and a zzp'er in the crew consented himself. Someone in service follows the supplier.
create or replace function crew_visible_to(p_connection uuid, p_member uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from supplier_connections sc join crew_members cm on cm.org_id = sc.supplier_org_id
     where sc.id = p_connection and sc.crew_visible and sc.state = 'active'
       and cm.id = p_member and cm.removed_at is null
       and (cm.org_member_id is not null or cm.share_with_clients))
$$;
revoke execute on function crew_visible_to(uuid, uuid) from public, anon, authenticated;

-- The supplier role behind a client role, as crew_candidates finds it: a link, or a listed role with the same name.
create or replace function crew_role_for(p_supplier uuid, p_project_role uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select coalesce(
    (select l.supplier_work_role_id from crew_role_links l join project_roles pr on pr.work_role_id = l.client_work_role_id
      where l.supplier_org_id = p_supplier and pr.id = p_project_role),
    (select w.id from work_roles w join project_roles pr on lower(w.name) = lower(pr.name)
      where w.org_id = p_supplier and w.is_listed and w.archived_at is null and pr.id = p_project_role limit 1))
$$;
revoke execute on function crew_role_for(uuid, uuid) from public, anon, authenticated;

-- What a client sees of a supplier's crew for the shifts of a project (J16 4.2): per shift and role how many could
-- come, and the names with their answer per shift only for who is visible (crew_visible_to). Never contact details,
-- never where someone is busy. For owner and planner of the client.
create or replace function crew_for_client(p_connection uuid, p_project uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  sc supplier_connections;
  pj projects;
begin
  select * into sc from supplier_connections where id = p_connection;
  select * into pj from projects where id = p_project;
  if sc.id is null or pj.id is null or pj.org_id <> sc.hiring_org_id or sc.state <> 'active'
     or not is_org_manager_as(auth.uid(), sc.hiring_org_id) then
    return null;
  end if;
  return (
    with lines as (
      select sh.id as shift_id, n.project_role_id as role_id, crew_role_for(sc.supplier_org_id, n.project_role_id) as supplier_role
        from shifts sh join shift_needs n on n.shift_id = sh.id
       where sh.project_id = pj.id and sh.removed_at is null and sh.starts_at > now()
    ), members as (
      select cm.id, crew_member_profile(cm.id) as who, cm.connection_id is not null as is_worker,
             crew_visible_to(sc.id, cm.id) as visible,
             array(select mw.work_role_id from member_work_roles mw where mw.org_member_id = cm.org_member_id
                   union select cr.work_role_id from crew_member_roles cr where cr.crew_member_id = cm.id) as roles
        from crew_members cm
       where cm.org_id = sc.supplier_org_id and cm.removed_at is null
    ), answers as (
      select m.id as member_id, m.visible, m.who, l.shift_id, l.role_id,
             crew_shift_answer(m.who, m.is_worker, l.shift_id, sc.supplier_org_id) ->> 'answer' as answer
        from members m join lines l on l.supplier_role = any (m.roles)
    )
    select jsonb_build_object(
      'visible', sc.crew_visible,
      'lines', (select coalesce(jsonb_agg(jsonb_build_object('shiftId', l.shift_id, 'roleId', l.role_id,
                  'available', (select count(*) from answers x where x.shift_id = l.shift_id and x.role_id = l.role_id
                                  and x.answer <> 'busy'))
                  order by l.shift_id, l.role_id), '[]') from lines l),
      'people', (select coalesce(jsonb_agg(jsonb_build_object('crewMemberId', q.member_id, 'name', person_name(q.who),
                   'shifts', q.shifts) order by person_name(q.who)), '[]')
                   from (select x.member_id, x.who,
                                jsonb_agg(jsonb_build_object('shiftId', x.shift_id, 'roleId', x.role_id, 'answer', x.answer)
                                          order by x.shift_id) as shifts
                           from answers x where x.visible group by x.member_id, x.who) q))
  );
end $$;
revoke execute on function crew_for_client(uuid, uuid) from public, anon;
grant execute on function crew_for_client(uuid, uuid) to authenticated;

-- J10: the supplier makes his crew visible to one client, or not.
create or replace function set_crew_visible(p_actor uuid, p_connection uuid, p_on boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  sc supplier_connections;
begin
  select * into sc from supplier_connections where id = p_connection for update;
  if sc.id is null or p_on is null or not is_org_manager_as(p_actor, sc.supplier_org_id) then
    return jsonb_build_object('code', 'not_allowed');
  end if;
  if sc.state <> 'active' then return jsonb_build_object('code', 'not_active'); end if;
  perform set_config('kordis.actor_id', p_actor::text, true);
  update supplier_connections set crew_visible = p_on, updated_at = now() where id = sc.id;
  return jsonb_build_object('code', 'ok', 'visible', p_on);
end $$;
revoke execute on function set_crew_visible(uuid, uuid, boolean) from public, anon, authenticated;
grant execute on function set_crew_visible(uuid, uuid, boolean) to service_role;

-- J13 and F9: a zzp'er in a crew consents himself to his name and availability being shared with the clients of
-- that supplier. Only he can, and only for an active place in a crew.
create or replace function set_crew_share(p_actor uuid, p_member uuid, p_on boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  cm crew_members;
begin
  select * into cm from crew_members where id = p_member for update;
  if cm.id is null or p_on is null or cm.connection_id is null or cm.removed_at is not null
     or not exists (select 1 from connections c where c.id = cm.connection_id and c.worker_profile_id = p_actor) then
    return jsonb_build_object('code', 'not_allowed');
  end if;
  perform set_config('kordis.actor_id', p_actor::text, true);
  update crew_members set share_with_clients = p_on where id = cm.id;
  return jsonb_build_object('code', 'ok', 'shared', p_on);
end $$;
revoke execute on function set_crew_share(uuid, uuid, boolean) from public, anon, authenticated;
grant execute on function set_crew_share(uuid, uuid, boolean) to service_role;

-- Leaving the crew turns the consent off again (ARCHITECTUUR 3.135).
create or replace function crew_member_share_off()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.removed_at is not null and old.removed_at is null then new.share_with_clients := false; end if;
  return new;
end $$;
create trigger crew_members_share_off before update of removed_at on crew_members
  for each row execute function crew_member_share_off();

-- ------------------------------------------------------------------ 4. saving and sending a project inquiry
-- J16 4: the draft of a project inquiry. p_items as save_shift_inquiry_draft (all of this project), p_people
-- [{connectionId, skip: [line index]}] the zzp'ers with the lines he is not asked for, p_suppliers
-- [{supplierConnectionId, lines: [{index, count, preferred: [crewMemberId]}]}]. Suppliers only for owner and planner.
-- At most 500 places in all. For the edge function save-ask.
create or replace function save_project_inquiry(p_project uuid, p_inquiry uuid, p_message text, p_feedback_by date,
                                                p_items jsonb, p_people jsonb, p_suppliers jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  pj projects;
  i inquiries;
  res record;
  x jsonb;
  y jsonb;
  sc supplier_connections;
  people uuid[] := '{}';
  idx int;
  line jsonb;
  supplier_total int := 0;
begin
  select * into pj from projects where id = p_project;
  if pj.id is null or not can_plan_as(me, pj.id) then return jsonb_build_object('code', 'not_found'); end if;
  if p_inquiry is not null then
    select * into i from inquiries where id = p_inquiry;
    if i.id is null or i.project_id is distinct from pj.id then return jsonb_build_object('code', 'not_found'); end if;
  end if;
  if jsonb_typeof(coalesce(p_items, 'null')) <> 'array' or jsonb_typeof(coalesce(p_people, '[]')) <> 'array'
     or jsonb_typeof(coalesce(p_suppliers, '[]')) <> 'array' then
    return jsonb_build_object('code', 'invalid_input', 'field', 'items');
  end if;
  if exists (select 1 from jsonb_array_elements(p_items) l
              where (select pr.project_id from project_roles pr where pr.id = (l ->> 'roleId')::uuid) is distinct from pj.id)
     or (select coalesce(sum(coalesce((l ->> 'slotCount')::int, 1)), 0) from jsonb_array_elements(p_items) l) > 500 then
    return jsonb_build_object('code', 'invalid_input', 'field', 'items');
  end if;
  if jsonb_array_length(coalesce(p_suppliers, '[]')) > 0 and not is_org_manager_as(me, pj.org_id) then
    return jsonb_build_object('code', 'not_allowed', 'field', 'suppliers');
  end if;
  for x in select * from jsonb_array_elements(coalesce(p_people, '[]')) loop
    people := people || (x ->> 'connectionId')::uuid;
  end loop;
  -- The suppliers: active, supplying, the lines are shift lines, a count up to the places, a preference only of who
  -- the client may see.
  for x in select * from jsonb_array_elements(coalesce(p_suppliers, '[]')) loop
    select * into sc from supplier_connections where id = (x ->> 'supplierConnectionId')::uuid;
    if sc.id is null or sc.hiring_org_id <> pj.org_id or sc.state <> 'active' or not crew_supply_open(sc.supplier_org_id)
       or jsonb_typeof(x -> 'lines') <> 'array' or jsonb_array_length(x -> 'lines') = 0 then
      return jsonb_build_object('code', 'invalid_input', 'field', 'suppliers');
    end if;
    for y in select * from jsonb_array_elements(x -> 'lines') loop
      idx := (y ->> 'index')::int;
      line := p_items -> idx;
      if line is null or nullif(line ->> 'shiftId', '') is null or (y ->> 'count')::int not between 1
         and least(100, coalesce((line ->> 'slotCount')::int, 1))
         or jsonb_array_length(coalesce(y -> 'preferred', '[]')) > (y ->> 'count')::int
         or exists (select 1 from jsonb_array_elements_text(coalesce(y -> 'preferred', '[]')) p
                     where not crew_visible_to(sc.id, p::uuid)) then
        return jsonb_build_object('code', 'invalid_input', 'field', 'suppliers');
      end if;
      supplier_total := supplier_total + (y ->> 'count')::int;
    end loop;
  end loop;
  if supplier_total > 500 then return jsonb_build_object('code', 'invalid_input', 'field', 'suppliers'); end if;

  select * into res from save_shift_inquiry_draft(pj.org_id, p_inquiry, pj.name, p_message, p_feedback_by, p_items,
                                                  people, '{}');
  if res.code <> 'ok' then return jsonb_build_object('code', res.code, 'field', res.field); end if;
  update inquiries set project_id = pj.id where id = res.inquiry_id;
  -- Per person the lines he is not asked for.
  update inquiry_recipients rc
     set skipped_items = coalesce((select array_agg(it.id) from inquiry_items it
                                    join jsonb_array_elements(coalesce(p_people, '[]')) p on (p ->> 'connectionId')::uuid = rc.connection_id
                                    join jsonb_array_elements_text(coalesce(p -> 'skip', '[]')) s on s::int = it.sort_order
                                   where it.inquiry_id = res.inquiry_id), '{}')
   where rc.inquiry_id = res.inquiry_id;
  delete from inquiry_supplier_lines where inquiry_id = res.inquiry_id;
  insert into inquiry_supplier_lines (inquiry_id, supplier_connection_id, inquiry_item_id, count, preferred)
  select res.inquiry_id, (s ->> 'supplierConnectionId')::uuid, it.id, (l ->> 'count')::smallint,
         array(select distinct p::uuid from jsonb_array_elements_text(coalesce(l -> 'preferred', '[]')) p)
    from jsonb_array_elements(coalesce(p_suppliers, '[]')) s
    cross join jsonb_array_elements(s -> 'lines') l
    join inquiry_items it on it.inquiry_id = res.inquiry_id and it.sort_order = (l ->> 'index')::int;
  return jsonb_build_object('code', 'ok', 'inquiryId', res.inquiry_id,
    'recipients', (select coalesce(jsonb_agg(jsonb_build_object('recipientId', rc.id, 'connectionId', rc.connection_id)), '[]')
                     from inquiry_recipients rc where rc.inquiry_id = res.inquiry_id));
end $$;
revoke execute on function save_project_inquiry(uuid, uuid, text, date, jsonb, jsonb, jsonb) from public, anon;
grant execute on function save_project_inquiry(uuid, uuid, text, date, jsonb, jsonb, jsonb) to authenticated;

-- J16 4.3: sending. The zzp'ers get the inquiry as now (send_inquiry_as), every supplier a crew request in this
-- inquiry, with the preferred names on its first places. Suppliers only by owner and planner. For send-ask.
create or replace function send_project_inquiry_as(p_actor uuid, p_inquiry uuid, p_tokens jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  i inquiries;
  res jsonb := jsonb_build_object('code', 'ok', 'recipients', '[]'::jsonb);
  sup record;
  cr jsonb;
  crews jsonb := '[]'::jsonb;
  l inquiry_supplier_lines;
  it inquiry_items;
  fb date;
begin
  select * into i from inquiries where id = p_inquiry for update;
  if i.id is null or i.project_id is null or not manages_inquiry_of_as(p_actor, i.id) then
    return jsonb_build_object('code', 'not_found');
  end if;
  if i.state <> 'draft' then return jsonb_build_object('code', 'conflict'); end if;
  if exists (select 1 from inquiry_supplier_lines s where s.inquiry_id = i.id) then
    if not is_org_manager_as(p_actor, i.org_id) then return jsonb_build_object('code', 'not_allowed', 'field', 'suppliers'); end if;
    if exists (select 1 from inquiry_supplier_lines s join supplier_connections sc on sc.id = s.supplier_connection_id
                 join inquiry_items x on x.id = s.inquiry_item_id join shifts sh on sh.id = x.shift_id
                where s.inquiry_id = i.id
                  and (sc.state <> 'active' or not crew_supply_open(sc.supplier_org_id) or sh.removed_at is not null
                       or sh.starts_at <= now())) then
      return jsonb_build_object('code', 'invalid_input', 'field', 'suppliers');
    end if;
  elsif not exists (select 1 from inquiry_recipients x where x.inquiry_id = i.id) then
    return jsonb_build_object('code', 'invalid_input', 'field', 'who');
  end if;

  if exists (select 1 from inquiry_recipients x where x.inquiry_id = i.id) then
    res := send_inquiry_as(p_actor, i.id, p_tokens);
    if res ->> 'code' is distinct from 'ok' then return res; end if;
  else
    if not can_hire(i.org_id) then return jsonb_build_object('code', 'cannot_hire'); end if;
    fb := coalesce(i.feedback_by, current_date + setting_int('inquiry_feedback_days'));
    if fb < current_date then return jsonb_build_object('code', 'invalid_input', 'field', 'deadline'); end if;
    perform set_config('kordis.actor_id', p_actor::text, true);
    update inquiries set state = 'sent', sent_at = now(), feedback_by = fb, updated_at = now() where id = i.id;
    res := res || jsonb_build_object('inquiryId', i.id, 'orgName', org_display_name(i.org_id),
                                     'senderName', person_name(p_actor), 'feedbackBy', fb);
  end if;

  for sup in select s.supplier_connection_id as id,
                    jsonb_agg(jsonb_build_object('shiftId', x.shift_id, 'roleId', x.project_role_id, 'count', s.count)) as slots
               from inquiry_supplier_lines s join inquiry_items x on x.id = s.inquiry_item_id
              where s.inquiry_id = i.id group by s.supplier_connection_id loop
    cr := request_crew(p_actor, sup.id, sup.slots, i.message);
    if cr ->> 'code' is distinct from 'ok' then
      raise exception 'The crew request for % did not go: %', sup.id, cr ->> 'code';
    end if;
    update crew_requests set inquiry_id = i.id where id = (cr ->> 'requestId')::uuid;
    for l in select * from inquiry_supplier_lines s where s.inquiry_id = i.id and s.supplier_connection_id = sup.id
                and cardinality(s.preferred) > 0 loop
      select * into it from inquiry_items where id = l.inquiry_item_id;
      update crew_request_slots cs set preferred_crew_member_id = q.member
        from (select z.id, p.member
                from (select s2.id, row_number() over (order by s2.id) as n from crew_request_slots s2
                       where s2.crew_request_id = (cr ->> 'requestId')::uuid and s2.shift_id = it.shift_id
                         and s2.project_role_id = it.project_role_id) z
                join (select m as member, row_number() over () as n from unnest(l.preferred) m) p on p.n = z.n) q
       where cs.id = q.id;
    end loop;
    crews := crews || jsonb_build_object('requestId', cr -> 'requestId', 'supplierConnectionId', sup.id,
                                         'slots', cr -> 'slots', 'notificationIds', cr -> 'notificationIds',
                                         'preferred', (select count(*) from crew_request_slots cs
                                                        where cs.crew_request_id = (cr ->> 'requestId')::uuid
                                                          and cs.preferred_crew_member_id is not null));
  end loop;
  return res || jsonb_build_object('crewRequests', crews);
end $$;
revoke execute on function send_project_inquiry_as(uuid, uuid, jsonb) from public, anon, authenticated;
grant execute on function send_project_inquiry_as(uuid, uuid, jsonb) to service_role;

-- ------------------------------------------------------------------ 6. a name sent back
-- J2: the client sends a name of a supplier back. The place is open again for the supplier, who hears it with the
-- reason. As unassign_crew_slot, but by owner or planner of the client; the last shift of a zzp'er's job stays with
-- the supplier, who takes it off himself.
create or replace function return_crew_name_as(p_actor uuid, p_slot uuid, p_reason text)
returns jsonb language plpgsql security definer set search_path = public as $$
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
  ids := ids || notify_many(org_managers(r.supplier_org_id), r.supplier_org_id, 'crew_name_returned', 'crew_requests', r.id, s.id);
  return jsonb_build_object('code', 'ok', 'requestId', r.id, 'notificationIds', to_jsonb(ids));
end $$;
revoke execute on function return_crew_name_as(uuid, uuid, text) from public, anon, authenticated;
grant execute on function return_crew_name_as(uuid, uuid, text) to service_role;

-- ------------------------------------------------------------------ 2. a changed shift
-- When the planner changes the times of a shift, or removes it, a yes on it in a project inquiry that was not yet
-- approved lapses. The zzp'er hears it and can answer again.
create or replace function inquiry_answers_lapse_on_shift()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.starts_at is distinct from old.starts_at or new.ends_at is distinct from old.ends_at
     or (new.removed_at is not null and old.removed_at is null) then
    with gone as (
      update inquiry_responses r set outcome = 'lapsed', decided_at = now(), decided_by = null
        from inquiry_items it join inquiries i on i.id = it.inquiry_id
       where it.id = r.inquiry_item_id and it.shift_id = new.id and i.project_id is not null and i.state = 'sent'
         and r.outcome is null and r.answer = 'yes'
      returning r.recipient_id, i.id as inquiry_id)
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
    select distinct c.worker_profile_id, c.worker_org_id, 'inquiry_shift_changed', 'inquiries', g.inquiry_id
      from gone g join inquiry_recipients x on x.id = g.recipient_id join connections c on c.id = x.connection_id
      join profiles p on p.id = c.worker_profile_id and p.deleted_at is null;
  end if;
  return new;
end $$;
create trigger shifts_inquiry_answers_lapse after update of starts_at, ends_at, removed_at on shifts
  for each row execute function inquiry_answers_lapse_on_shift();
