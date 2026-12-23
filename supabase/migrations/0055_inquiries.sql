-- 0055 De uitvraag, aan beide kanten (stap 2.14; E13, E14, E15, F7, F8, D4; DATABASE 5.10; ARCHITECTUUR 3.76).
-- A company asks people in its own network per line (a role on a project, for some days) whether they can.
-- The zzp'er answers per line: yes, partly with his days, or no. A yes holds until the earliest of the date of
-- the company and his own term (inquiry_hold_until). Assigning within that term makes an accepted job; after
-- it an ordinary invitation; without terms a concept. Everyone gets an outcome. Every step goes through a
-- function here; a concept may still be edited through the policies of 0003, but the app saves it with
-- save_inquiry_draft, which checks the lines and the people in one go.

-- ------------------------------------------------------------------ columns
-- How many people a line needs; filled from the role, less who is already hired, and the planner may change it.
alter table inquiry_items add column places smallint not null default 1 check (places between 1 and 999);
-- The lines a person does not get because he already stands on that project (inquiry.new.who.already),
-- fixed on sending. And the last reminder, at most one a day.
alter table inquiry_recipients add column skipped_items uuid[] not null default '{}',
                               add column reminded_at timestamptz;
-- When he changed his answer (inquiry.answer.changed), and why he proposes other terms.
alter table inquiry_responses add column changed_at timestamptz,
                              add column terms_note text check (length(terms_note) <= 2000);
-- The mail about new answers goes at most once a day (mail.inquiry.answers).
alter table inquiries add column answers_mailed_at timestamptz;

-- ------------------------------------------------------------------ helpers
create or replace function manages_inquiry_as(p_actor uuid, p_org uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from org_members m
                  where m.org_id = p_org and m.profile_id = p_actor and m.is_active and m.role in ('owner', 'planner'))
$$;

-- The owners and planners of the company: they hear about answers.
create or replace function inquiry_managers(p_org uuid)
returns table (profile_id uuid, email text)
language sql stable security definer set search_path = public as $$
  select m.profile_id, lower(p.email) from org_members m join profiles p on p.id = m.profile_id
   where m.org_id = p_org and m.is_active and m.role in ('owner', 'planner')
$$;

-- The signed agreements of this relation that hold on a day (answer.line.terms, answer.line.chooseTerms).
create or replace function inquiry_agreements(p_connection uuid, p_day date)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name, 'from', s.effective_from)
                            order by s.effective_from desc), '[]'::jsonb)
    from standing_agreements s
   where s.connection_id = p_connection and s.state = 'signed' and s.effective_from <= p_day
$$;

-- A line as both sides see it: the project, the role, the days and where.
create or replace function inquiry_item_view(it inquiry_items)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'id', it.id, 'projectId', pj.id, 'projectName', pj.name, 'roleId', pr.id, 'roleName', pr.name,
    'startsOn', it.starts_on, 'endsOn', it.ends_on, 'places', it.places, 'countryCode', pr.work_country_code,
    'place', nullif(concat_ws(', ', nullif(pj.location_name, ''), nullif(pj.city, '')), ''),
    'projectStartsOn', pj.starts_on)
    from projects pj join project_roles pr on pr.id = it.project_role_id
   where pj.id = it.project_id
$$;

-- How many people are assigned on a line.
create or replace function inquiry_item_assigned(p_item uuid)
returns integer language sql stable security definer set search_path = public as $$
  select count(*)::int from inquiry_responses r where r.inquiry_item_id = p_item and r.outcome = 'assigned'
$$;

-- An answer as both sides see it.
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
    'bookingId', (select b.id from bookings b where b.inquiry_response_id = r.id order by b.starts_on limit 1),
    'bookingState', (select b.state from bookings b where b.inquiry_response_id = r.id order by b.starts_on limit 1))
$$;

-- The days of a partly yes in runs of days that follow each other: a job has one first and one last day.
create or replace function inquiry_day_runs(p_days date[])
returns table (starts_on date, ends_on date)
language sql immutable as $$
  select min(d), max(d)
    from (select d, d - (row_number() over (order by d))::int as grp from unnest(p_days) d) x
   group by grp
   order by 1
$$;

-- The recipient row of this person in this inquiry, while the relation is active.
create or replace function inquiry_recipient_for(p_actor uuid, p_inquiry uuid)
returns inquiry_recipients language sql stable security definer set search_path = public as $$
  select rc.* from inquiry_recipients rc join connections c on c.id = rc.connection_id
   where rc.inquiry_id = p_inquiry and c.worker_profile_id = p_actor and c.state = 'active' and rc.sent_at is not null
   limit 1
$$;

-- ------------------------------------------------------------------ E14: the concept
-- What E14 offers: the open projects with their roles, how many are needed and hired, and the network with
-- its groups and whether there is a signed agreement.
create or replace function inquiry_draft_context(p_org uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not manages_inquiry_as(auth.uid(), p_org) then return null; end if;
  return jsonb_build_object(
    'feedbackDays', setting_int('inquiry_feedback_days'),
    'projects', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', pj.id, 'name', pj.name, 'startsOn', pj.starts_on, 'endsOn', pj.ends_on,
        'roles', (select coalesce(jsonb_agg(jsonb_build_object(
            'id', pr.id, 'name', pr.name, 'startsOn', pr.starts_on, 'endsOn', pr.ends_on, 'needed', pr.headcount,
            'countryCode', pr.work_country_code,
            'hired', (select count(distinct b.id) from booking_roles br join bookings b on b.id = br.booking_id
                       where br.project_role_id = pr.id and b.state in ('sent', 'accepted')))
            order by pr.starts_on, pr.name), '[]')
            from project_roles pr where pr.project_id = pj.id and pr.archived_at is null))
        order by pj.starts_on, pj.name), '[]')
        from projects pj
       where pj.org_id = p_org and pj.archived_at is null and pj.ends_on >= current_date
         and exists (select 1 from project_roles pr where pr.project_id = pj.id and pr.archived_at is null)),
    'people', (select coalesce(jsonb_agg(jsonb_build_object(
        'connectionId', c.id, 'profileId', c.worker_profile_id, 'name', person_name(c.worker_profile_id),
        'orgName', org_display_name(c.worker_org_id),
        'hasAgreement', exists (select 1 from standing_agreements s where s.connection_id = c.id and s.state = 'signed'),
        'groups', to_jsonb(array(select gm.group_id from connection_group_members gm where gm.connection_id = c.id)),
        'projects', to_jsonb(array(select distinct b.project_id from bookings b
                                    where b.hiring_org_id = p_org and b.state in ('sent', 'accepted')
                                      and (b.connection_id = c.id or b.worker_profile_id = c.worker_profile_id))))
        order by person_name(c.worker_profile_id)), '[]')
        from connections c where c.hiring_org_id = p_org and c.state = 'active'),
    'groups', (select coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'name', g.name) order by g.name), '[]')
                 from connection_groups g where g.org_id = p_org));
end $$;

-- Bewaren als concept (E14): the title, the message, the date, the lines and the people at once. A concept
-- may be incomplete; sending checks it again.
create or replace function save_inquiry_draft(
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
  pr project_roles;
  starts date;
  ends date;
  places int;
  people uuid[];
  lines jsonb := '[]'::jsonb;
begin
  if not manages_inquiry_as(me, p_org) then code := 'not_found'; return; end if;
  if p_inquiry is not null then
    select * into i from inquiries where id = p_inquiry and org_id = p_org for update;
    if i.id is null or i.state <> 'draft' then code := 'not_found'; return; end if;
  elsif not can_hire(p_org) then
    code := 'cannot_hire'; return;
  end if;
  if length(coalesce(p_title, '')) > 200 then code := 'invalid_input'; field := 'title'; return; end if;
  if length(coalesce(p_message, '')) > 4000 then code := 'invalid_input'; field := 'message'; return; end if;
  if p_feedback_by is not null and p_feedback_by < current_date then code := 'invalid_input'; field := 'deadline'; return; end if;
  if jsonb_typeof(coalesce(p_items, '[]'::jsonb)) <> 'array' or jsonb_array_length(coalesce(p_items, '[]'::jsonb)) > 100 then
    code := 'invalid_input'; field := 'items'; return;
  end if;

  for x in select * from jsonb_array_elements(coalesce(p_items, '[]'::jsonb)) loop
    begin
      select r.* into pr from project_roles r join projects pj on pj.id = r.project_id
       where r.id = (x ->> 'roleId')::uuid and r.hiring_org_id = p_org and r.archived_at is null and pj.archived_at is null;
      starts := (x ->> 'startsOn')::date;
      ends := (x ->> 'endsOn')::date;
      places := coalesce((x ->> 'places')::int, 1);
    exception when others then
      code := 'invalid_input'; field := 'items'; return;
    end;
    if pr.id is null or starts is null or ends is null or ends < starts or starts < pr.starts_on or ends > pr.ends_on
       or places < 1 or places > 999 then
      code := 'invalid_input'; field := 'items'; return;
    end if;
    lines := lines || jsonb_build_object('role', pr.id, 'project', pr.project_id, 'starts', starts, 'ends', ends, 'places', places);
  end loop;

  select array_agg(distinct id) into people from (
    select unnest(coalesce(p_connections, '{}')) as id
    union
    select gm.connection_id from connection_group_members gm join connection_groups g on g.id = gm.group_id
     where g.id = any (coalesce(p_groups, '{}')) and g.org_id = p_org) s;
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
    insert into inquiries (org_id, title, message, feedback_by, created_by)
    values (p_org, nullif(trim(coalesce(p_title, '')), ''), nullif(trim(coalesce(p_message, '')), ''), p_feedback_by, me)
    returning id into inquiry_id;
  else
    update inquiries set title = nullif(trim(coalesce(p_title, '')), ''), message = nullif(trim(coalesce(p_message, '')), ''),
                         feedback_by = p_feedback_by, updated_at = now()
     where id = i.id;
    inquiry_id := i.id;
    delete from inquiry_items where inquiry_items.inquiry_id = i.id;
    delete from inquiry_recipients where inquiry_recipients.inquiry_id = i.id;
  end if;
  insert into inquiry_items (inquiry_id, project_id, project_role_id, starts_on, ends_on, places, sort_order)
  select save_inquiry_draft.inquiry_id, (l ->> 'project')::uuid, (l ->> 'role')::uuid, (l ->> 'starts')::date,
         (l ->> 'ends')::date, (l ->> 'places')::smallint, (n - 1)::smallint
    from jsonb_array_elements(lines) with ordinality as t(l, n)
  on conflict do nothing;
  insert into inquiry_recipients (inquiry_id, connection_id)
  select save_inquiry_draft.inquiry_id, p from unnest(coalesce(people, '{}')) p;
  code := 'ok';
end $$;

-- A concept as E14 opens it again.
create or replace function inquiry_draft(p_inquiry uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'id', i.id, 'title', i.title, 'message', i.message, 'feedbackBy', i.feedback_by,
    'items', (select coalesce(jsonb_agg(jsonb_build_object('roleId', it.project_role_id, 'projectId', it.project_id,
                'startsOn', it.starts_on, 'endsOn', it.ends_on, 'places', it.places) order by it.sort_order), '[]')
                from inquiry_items it where it.inquiry_id = i.id),
    'connections', to_jsonb(array(select rc.connection_id from inquiry_recipients rc where rc.inquiry_id = i.id)))
    from inquiries i
   where i.id = p_inquiry and i.state = 'draft' and manages_inquiry_as(auth.uid(), i.org_id)
$$;

-- ------------------------------------------------------------------ send-inquiry
-- The recipients that get a link: send-inquiry makes one token for each, and then sends.
create or replace function inquiry_recipient_ids_as(p_actor uuid, p_inquiry uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(rc.id), '[]'::jsonb)
    from inquiries i join inquiry_recipients rc on rc.inquiry_id = i.id
   where i.id = p_inquiry and i.state = 'draft' and manages_inquiry_as(p_actor, i.org_id)
$$;

-- Versturen (E14 5): from concept to sent, one token per person. Lines on a project where someone already
-- stands do not go to him; who keeps no line is left out. After sending the inquiry no longer changes.
create or replace function send_inquiry_as(p_actor uuid, p_inquiry uuid, p_tokens jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  i inquiries;
  fb date;
  last_day date;
  rc record;
  hash text;
  sent jsonb := '[]'::jsonb;
begin
  select * into i from inquiries where id = p_inquiry for update;
  if i.id is null or not manages_inquiry_as(p_actor, i.org_id) then return jsonb_build_object('code', 'not_found'); end if;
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
     set skipped_items = coalesce((select array_agg(it.id) from inquiry_items it
                                    where it.inquiry_id = i.id
                                      and exists (select 1 from bookings b join connections c on c.id = x.connection_id
                                                   where b.project_id = it.project_id and b.hiring_org_id = i.org_id
                                                     and b.state in ('sent', 'accepted')
                                                     and (b.connection_id = c.id or b.worker_profile_id = c.worker_profile_id))), '{}')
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
end $$;

-- ------------------------------------------------------------------ E13, E15: the company reads
create or replace function inquiry_overview(p_org uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not manages_inquiry_as(auth.uid(), p_org) then return null; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object(
      'id', i.id, 'title', i.title, 'state', i.state, 'createdAt', i.created_at, 'sentAt', i.sent_at,
      'closedAt', i.closed_at, 'feedbackBy', i.feedback_by,
      'lines', (select count(*) from inquiry_items it where it.inquiry_id = i.id),
      'people', (select count(*) from inquiry_recipients rc where rc.inquiry_id = i.id),
      'answered', (select count(*) from inquiry_recipients rc where rc.inquiry_id = i.id and rc.responded_at is not null),
      'places', (select coalesce(sum(it.places), 0) from inquiry_items it where it.inquiry_id = i.id),
      'assigned', (select count(*) from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
                    where it.inquiry_id = i.id and r.outcome = 'assigned'),
      'toAssign', (select count(*) from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
                    where it.inquiry_id = i.id and r.outcome is null and r.answer in ('yes', 'partly')),
      'from', (select min(it.starts_on) from inquiry_items it where it.inquiry_id = i.id),
      'to', (select max(it.ends_on) from inquiry_items it where it.inquiry_id = i.id))
      order by coalesce(i.sent_at, i.created_at) desc), '[]')
    from inquiries i where i.org_id = p_org);
end $$;

-- E15: the lines, the people and every answer, in the order they came in. Kordis proposes no one.
create or replace function inquiry_detail(p_inquiry uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  i inquiries;
begin
  select * into i from inquiries where id = p_inquiry;
  if i.id is null or not manages_inquiry_as(auth.uid(), i.org_id) then return null; end if;
  return jsonb_build_object(
    'id', i.id, 'title', i.title, 'message', i.message, 'state', i.state, 'sentAt', i.sent_at,
    'closedAt', i.closed_at, 'feedbackBy', i.feedback_by, 'createdBy', person_name(i.created_by),
    'items', (select coalesce(jsonb_agg(inquiry_item_view(it) || jsonb_build_object('assigned', inquiry_item_assigned(it.id))
                order by it.sort_order, it.starts_on), '[]') from inquiry_items it where it.inquiry_id = i.id),
    'recipients', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', rc.id, 'connectionId', rc.connection_id, 'name', person_name(c.worker_profile_id),
        'orgName', org_display_name(c.worker_org_id), 'viewedAt', rc.viewed_at, 'respondedAt', rc.responded_at,
        'remindedAt', rc.reminded_at, 'skipped', to_jsonb(rc.skipped_items),
        'hasAgreement', exists (select 1 from standing_agreements s where s.connection_id = c.id and s.state = 'signed'))
        order by person_name(c.worker_profile_id)), '[]')
        from inquiry_recipients rc join connections c on c.id = rc.connection_id where rc.inquiry_id = i.id),
    'responses', (select coalesce(jsonb_agg(inquiry_response_view(r) order by r.responded_at), '[]')
                    from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
                   where it.inquiry_id = i.id));
end $$;

-- ------------------------------------------------------------------ F7, F8, D4: the zzp'er reads
-- His own list only (inquiry.new.private): the lines meant for him, never who else got it.
create or replace function inquiry_for_recipient(rc inquiry_recipients)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'id', i.id, 'title', i.title, 'message', i.message, 'state', i.state, 'sentAt', i.sent_at,
    'closedAt', i.closed_at, 'feedbackBy', i.feedback_by, 'orgName', org_display_name(i.org_id),
    'senderName', person_name(i.created_by), 'holdDays', p.hold_days,
    'holdUntil', inquiry_hold_until(rc.id),
    'items', (select coalesce(jsonb_agg(inquiry_item_view(it) || jsonb_build_object(
                'agreements', inquiry_agreements(c.id, it.starts_on),
                'response', (select inquiry_response_view(r) from inquiry_responses r
                              where r.inquiry_item_id = it.id and r.recipient_id = rc.id))
                order by it.sort_order, it.starts_on), '[]')
                from inquiry_items it where it.inquiry_id = i.id and it.id <> all (rc.skipped_items)))
    from inquiries i join connections c on c.id = rc.connection_id join profiles p on p.id = c.worker_profile_id
   where i.id = rc.inquiry_id
$$;

-- F7: every inquiry to me from this sole trader, with how far it is.
create or replace function my_inquiries(p_org uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', i.id, 'title', i.title, 'state', i.state, 'orgName', org_display_name(i.org_id), 'sentAt', i.sent_at,
    'feedbackBy', i.feedback_by,
    'lines', (select count(*) from inquiry_items it where it.inquiry_id = i.id and it.id <> all (rc.skipped_items)),
    'projects', (select count(distinct it.project_id) from inquiry_items it where it.inquiry_id = i.id and it.id <> all (rc.skipped_items)),
    'from', (select min(it.starts_on) from inquiry_items it where it.inquiry_id = i.id and it.id <> all (rc.skipped_items)),
    'to', (select max(it.ends_on) from inquiry_items it where it.inquiry_id = i.id and it.id <> all (rc.skipped_items)),
    'answered', (select count(*) from inquiry_responses r where r.recipient_id = rc.id),
    'assigned', (select count(*) from inquiry_responses r where r.recipient_id = rc.id and r.outcome = 'assigned'),
    'notThisTime', (select count(*) from inquiry_responses r where r.recipient_id = rc.id and r.outcome = 'not_this_time'),
    'open', (select count(*) from inquiry_responses r where r.recipient_id = rc.id and r.outcome is null),
    'holdUntil', (select max(r.valid_until) from inquiry_responses r
                   where r.recipient_id = rc.id and r.outcome is null and r.answer in ('yes', 'partly')))
    order by i.sent_at desc), '[]')
    from inquiry_recipients rc
    join connections c on c.id = rc.connection_id
    join inquiries i on i.id = rc.inquiry_id
   where c.worker_profile_id = auth.uid() and c.worker_org_id = p_org and rc.sent_at is not null
     and i.state in ('sent', 'closed', 'cancelled')
$$;

-- F8: one inquiry with, per line, what clashes in his own diary. Only he sees that (answer.agenda.note).
-- Opening it is seen by the company (inquiry.answer.opened).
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
    select coalesce(jsonb_agg(item || jsonb_build_object('agenda', jsonb_build_object(
      'jobs', (select coalesce(jsonb_agg(distinct org_display_name(b.hiring_org_id)), '[]') from bookings b
                where b.worker_profile_id = me and b.state = 'accepted'
                  and b.starts_on <= (item ->> 'endsOn')::date and b.ends_on >= (item ->> 'startsOn')::date),
      'block', exists (select 1 from availability_blocks ab
                        where ab.profile_id = me
                          and ab.starts_on <= (item ->> 'endsOn')::date and ab.ends_on >= (item ->> 'startsOn')::date),
      'holds', (select coalesce(jsonb_agg(distinct org_display_name(i2.org_id)), '[]')
                  from inquiry_responses r2
                  join inquiry_recipients rc2 on rc2.id = r2.recipient_id
                  join connections c2 on c2.id = rc2.connection_id
                  join inquiries i2 on i2.id = rc2.inquiry_id and i2.state = 'sent'
                  join inquiry_items it2 on it2.id = r2.inquiry_item_id
                 where c2.worker_profile_id = me and i2.id <> p_inquiry and r2.outcome is null
                   and r2.valid_until >= current_date and r2.answer in ('yes', 'partly')
                   and it2.starts_on <= (item ->> 'endsOn')::date and it2.ends_on >= (item ->> 'startsOn')::date)))
      order by ord), '[]')
      from jsonb_array_elements(view -> 'items') with ordinality as t(item, ord)));
end $$;

create or replace function inquiry_token(p_token_hash text, out code text, out token access_tokens)
language plpgsql security definer set search_path = public as $$
begin
  select * into token from access_tokens where token_hash = p_token_hash;
  if not found then code := 'token_invalid'; token := null; return; end if;
  if token.purpose <> 'inquiry' then
    update access_tokens
       set failed_attempts = failed_attempts + 1,
           revoked_at = case when failed_attempts + 1 >= 5 then coalesce(revoked_at, now()) else revoked_at end
     where id = token.id;
    code := 'token_invalid'; token := null; return;
  end if;
  if token.revoked_at is not null then
    code := case when token.failed_attempts >= 5 then 'token_blocked' else 'token_revoked' end; return;
  end if;
  if token.expires_at <= now() then code := 'token_expired'; return; end if;
  code := 'ok';
end $$;

-- D4: this one inquiry by its link, also without an account. Answering asks for the account it went to.
create or replace function get_inquiry_by_token(p_token_hash text, p_user uuid default null)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare
  found record;
  t access_tokens;
  rc inquiry_recipients;
  c connections;
  status text := 'ok';
begin
  found := inquiry_token(p_token_hash);
  t := found.token;
  if t.id is null then return jsonb_build_object('code', found.code); end if;
  select * into rc from inquiry_recipients where id = t.subject_id;
  if rc.id is null then return jsonb_build_object('code', 'token_invalid'); end if;
  select * into c from connections where id = rc.connection_id;
  if found.code <> 'ok' then
    return jsonb_build_object('code', found.code,
                              'inquiryId', case when p_user is not null and p_user = c.worker_profile_id then rc.inquiry_id end,
                              'orgName', org_display_name(c.hiring_org_id));
  end if;
  if p_user is not null then
    status := case when p_user = c.worker_profile_id and c.state = 'active' then 'mine' else 'wrong_account' end;
  end if;
  if rc.viewed_at is null then update inquiry_recipients set viewed_at = now() where id = rc.id; end if;
  return jsonb_build_object(
    'code', 'ok', 'status', status, 'email', t.email,
    'inquiryId', case when status = 'mine' then rc.inquiry_id end,
    'inquiry', inquiry_for_recipient(rc));
end $$;

-- ------------------------------------------------------------------ respond-to-inquiry
-- Antwoord versturen (F8, D4): per line yes, partly with days, or no, with a remark, the agreement that holds
-- or other terms for this project. Changing is possible until there is an outcome. Each answer gets its own
-- date until which a yes holds. The company hears it; the mail at most once a day.
create or replace function respond_to_inquiry_as(p_actor uuid, p_inquiry uuid, p_answers jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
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
  mail_to jsonb := '[]'::jsonb;
begin
  select * into i from inquiries where id = p_inquiry for update;
  if i.id is null then return jsonb_build_object('code', 'not_found'); end if;
  rc := inquiry_recipient_for(p_actor, i.id);
  if rc.id is null then return jsonb_build_object('code', 'not_found'); end if;
  select * into c from connections where id = rc.connection_id;
  if i.state <> 'sent' then return jsonb_build_object('code', 'conflict', 'reason', 'closed'); end if;
  if i.feedback_by < current_date then return jsonb_build_object('code', 'conflict', 'reason', 'lapsed'); end if;
  if jsonb_typeof(coalesce(p_answers, 'null'::jsonb)) <> 'array' or jsonb_array_length(p_answers) = 0
     or jsonb_array_length(p_answers) > 100 then
    return jsonb_build_object('code', 'invalid_input', 'field', 'answers');
  end if;
  holds := inquiry_hold_until(rc.id);
  perform set_config('kordis.actor_id', p_actor::text, true);

  for x in select * from jsonb_array_elements(p_answers) loop
    begin
      select * into it from inquiry_items where id = (x ->> 'itemId')::uuid and inquiry_id = i.id and id <> all (rc.skipped_items);
      ans := x ->> 'answer';
      days := case when x ? 'days' and jsonb_typeof(x -> 'days') = 'array'
                   then array(select distinct d::date from jsonb_array_elements_text(x -> 'days') d order by 1) end;
      agreement := nullif(x ->> 'agreementId', '')::uuid;
    exception when others then
      return jsonb_build_object('code', 'invalid_input', 'field', 'answers');
    end;
    if it.id is null or ans is null or ans not in ('yes', 'partly', 'no') then
      return jsonb_build_object('code', 'invalid_input', 'field', 'answers');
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
    if prior.id is not null and prior.outcome is not null then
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
      end if;
    end if;

    if prior.id is null then
      insert into inquiry_responses (inquiry_item_id, recipient_id, answer, available_days, note, standing_agreement_id,
                                     proposed_terms_set_id, terms_note, valid_until)
      values (it.id, rc.id, ans, days, note_in, agreement, set_id, case when set_id is not null then terms_note_in end, holds);
    else
      update inquiry_responses
         set answer = ans, available_days = days, note = note_in, standing_agreement_id = agreement,
             proposed_terms_set_id = set_id, terms_note = case when set_id is not null then terms_note_in end,
             valid_until = holds, responded_at = now(), changed_at = now()
       where id = prior.id;
    end if;
  end loop;

  update inquiry_recipients set responded_at = coalesce(responded_at, now()) where id = rc.id;
  insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
  select m.profile_id, i.org_id, 'inquiry_answered', 'inquiries', i.id from inquiry_managers(i.org_id) m;

  if i.answers_mailed_at is null or i.answers_mailed_at < date_trunc('day', now()) then
    select count(*) into fresh from inquiry_responses r join inquiry_items x2 on x2.id = r.inquiry_item_id
     where x2.inquiry_id = i.id and r.responded_at > coalesce(i.answers_mailed_at, i.sent_at);
    update inquiries set answers_mailed_at = now() where id = i.id;
    select coalesce(jsonb_agg(distinct m.email), '[]') into mail_to from inquiry_managers(i.org_id) m;
  end if;
  return jsonb_build_object('code', 'ok', 'validUntil', holds, 'mailTo', mail_to, 'fresh', coalesce(fresh, 0),
                            'title', coalesce(i.title, ''));
end $$;

-- ------------------------------------------------------------------ assign-inquiry
-- Toewijzen of Dit keer niet (E15). Within the date of the answer a yes is his consent: the job is accepted at
-- once, on the terms of the agreement or, when he proposed other terms, on those. After that date it is an
-- ordinary invitation. Without any terms it is a concept on E6. Partly becomes one job per run of his days.
create or replace function assign_inquiry_as(p_actor uuid, p_response uuid, p_action text, p_token_hashes text[] default '{}')
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  r inquiry_responses;
  it inquiry_items;
  i inquiries;
  rc inquiry_recipients;
  c connections;
  pr project_roles;
  pj projects;
  sa standing_agreements;
  set_id uuid;
  result text;
  run record;
  n int := 0;
  bk uuid;
  deadline timestamptz;
  email text;
  jobs jsonb := '[]'::jsonb;
begin
  if p_action not in ('assign', 'not_this_time') then return jsonb_build_object('code', 'invalid_input'); end if;
  select * into r from inquiry_responses where id = p_response for update;
  select * into it from inquiry_items where id = r.inquiry_item_id;
  select * into i from inquiries where id = it.inquiry_id for update;
  if r.id is null or i.id is null or not manages_inquiry_as(p_actor, i.org_id) then
    return jsonb_build_object('code', 'not_found');
  end if;
  select * into rc from inquiry_recipients where id = r.recipient_id;
  select * into c from connections where id = rc.connection_id;
  select * into pr from project_roles where id = it.project_role_id;
  select * into pj from projects where id = it.project_id;
  email := (select lower(p.email) from profiles p where p.id = c.worker_profile_id);
  if i.state <> 'sent' then return jsonb_build_object('code', 'conflict', 'reason', 'closed'); end if;
  if r.outcome is not null then return jsonb_build_object('code', 'conflict', 'reason', 'decided'); end if;
  perform set_config('kordis.actor_id', p_actor::text, true);

  if p_action = 'not_this_time' then
    update inquiry_responses set outcome = 'not_this_time', decided_by = p_actor, decided_at = now() where id = r.id;
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
    values (c.worker_profile_id, c.worker_org_id, 'inquiry_not_this_time', 'inquiries', i.id);
    return jsonb_build_object('code', 'ok', 'result', 'not_this_time', 'email', email, 'name', person_name(c.worker_profile_id),
                              'orgName', org_display_name(i.org_id), 'projectName', pj.name, 'inquiryId', i.id);
  end if;

  if r.answer = 'no' then return jsonb_build_object('code', 'invalid_input'); end if;
  if inquiry_item_assigned(it.id) >= it.places then return jsonb_build_object('code', 'conflict', 'reason', 'full'); end if;
  if c.state <> 'active' then return jsonb_build_object('code', 'conflict', 'reason', 'connection'); end if;
  if pr.archived_at is not null or pj.archived_at is not null then return jsonb_build_object('code', 'not_found'); end if;
  if not can_hire(i.org_id) then return jsonb_build_object('code', 'cannot_hire'); end if;

  -- The terms: what he proposed, else the agreement he named, else the one that holds (the newest).
  if r.standing_agreement_id is not null then
    select * into sa from standing_agreements s
     where s.id = r.standing_agreement_id and s.state = 'signed' and s.effective_from <= it.starts_on;
  end if;
  if sa.id is null then
    select * into sa from standing_agreements s
     where s.connection_id = c.id and s.state = 'signed' and s.effective_from <= it.starts_on
     order by s.effective_from desc limit 1;
  end if;
  set_id := coalesce(r.proposed_terms_set_id, sa.terms_set_id);
  result := case when set_id is null then 'draft' when r.valid_until >= current_date then 'accepted' else 'invited' end;

  for run in
    select * from inquiry_day_runs(case when r.answer = 'partly' then r.available_days
                                        else array(select generate_series(it.starts_on, it.ends_on, interval '1 day')::date) end)
  loop
    n := n + 1;
    if result = 'invited' and (coalesce(array_length(p_token_hashes, 1), 0) < n or length(p_token_hashes[n]) < 32) then
      raise exception 'A token is missing for job %', n;
    end if;
    deadline := case when result = 'invited' then default_response_deadline(run.starts_on) end;
    insert into bookings (project_id, hiring_org_id, worker_profile_id, worker_org_id, connection_id, starts_on, ends_on,
                          work_country_code, terms_set_id, standing_agreement_id, terms_confirmed_at, origin,
                          inquiry_response_id, state, invited_at, responded_at, response_deadline)
    values (pj.id, i.org_id, c.worker_profile_id, c.worker_org_id, c.id, run.starts_on, run.ends_on,
            pr.work_country_code, set_id, sa.id,
            case when result = 'accepted' then now() end, 'inquiry', r.id,
            case result when 'accepted' then 'accepted'::booking_state when 'invited' then 'sent'::booking_state
                        else 'draft'::booking_state end,
            case when result <> 'draft' then now() end, case when result = 'accepted' then now() end, deadline)
    returning id into bk;
    insert into booking_roles (booking_id, project_role_id) values (bk, pr.id);
    if result = 'accepted' and r.proposed_terms_set_id is not null then
      insert into terms_proposals (booking_id, terms_set_id, side, proposed_by, note, state, responded_by, responded_at)
      values (bk, r.proposed_terms_set_id, 'worker', c.worker_profile_id, r.terms_note, 'accepted', p_actor, now());
    elsif result = 'invited' and (sa.id is null or set_id is distinct from sa.terms_set_id) then
      insert into terms_proposals (booking_id, terms_set_id, side, proposed_by, note)
      values (bk, set_id, 'hiring_org', p_actor, r.terms_note);
    end if;
    if result = 'invited' then
      insert into access_tokens (purpose, token_hash, subject_id, org_id, email, expires_at, created_by)
      values ('booking_invite', p_token_hashes[n], bk, i.org_id, email,
              least((run.starts_on + 1)::timestamptz, now() + make_interval(days => setting_int('link_days_booking'))), p_actor);
      insert into notifications (profile_id, org_id, kind, subject_table, subject_id, is_deadline)
      values (c.worker_profile_id, c.worker_org_id, 'job_invited', 'bookings', bk, true);
    elsif result = 'accepted' then
      insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
      values (c.worker_profile_id, c.worker_org_id, 'inquiry_assigned', 'bookings', bk);
    end if;
    if result <> 'draft' then perform use_free_dossier(i.org_id); end if;
    jobs := jobs || jsonb_build_object('bookingId', bk, 'startsOn', run.starts_on, 'endsOn', run.ends_on,
                                       'token', case when result = 'invited' then n end, 'deadline', deadline);
  end loop;

  update inquiry_responses set outcome = 'assigned', decided_by = p_actor, decided_at = now() where id = r.id;
  return jsonb_build_object('code', 'ok', 'result', result, 'jobs', jobs, 'email', email,
                            'name', person_name(c.worker_profile_id), 'orgName', org_display_name(i.org_id),
                            'inviterName', person_name(p_actor), 'projectName', pj.name, 'projectId', pj.id,
                            'inquiryId', i.id);
end $$;

-- ------------------------------------------------------------------ close-inquiry
-- Uitvraag sluiten: who has no outcome yet gets Dit keer niet, and everyone a message. Intrekken: the whole
-- inquiry lapses; jobs already assigned stay. Either way the held days are free again.
create or replace function close_inquiry_as(p_actor uuid, p_inquiry uuid, p_action text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  i inquiries;
  people jsonb;
begin
  if p_action not in ('close', 'cancel') then return jsonb_build_object('code', 'invalid_input'); end if;
  select * into i from inquiries where id = p_inquiry for update;
  if i.id is null or not manages_inquiry_as(p_actor, i.org_id) then return jsonb_build_object('code', 'not_found'); end if;
  if i.state <> 'sent' then return jsonb_build_object('code', 'conflict', 'reason', 'closed'); end if;
  perform set_config('kordis.actor_id', p_actor::text, true);

  update inquiry_responses r set outcome = 'not_this_time', decided_by = p_actor, decided_at = now()
    from inquiry_items it
   where it.id = r.inquiry_item_id and it.inquiry_id = i.id and r.outcome is null;
  update inquiries set state = case when p_action = 'close' then 'closed'::inquiry_state else 'cancelled'::inquiry_state end,
                       closed_at = now(), updated_at = now()
   where id = i.id;
  if p_action = 'cancel' then
    update access_tokens set revoked_at = now()
     where purpose = 'inquiry' and revoked_at is null
       and subject_id in (select rc.id from inquiry_recipients rc where rc.inquiry_id = i.id);
  end if;
  insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
  select c.worker_profile_id, c.worker_org_id, case when p_action = 'close' then 'inquiry_closed' else 'inquiry_cancelled' end,
         'inquiries', i.id
    from inquiry_recipients rc join connections c on c.id = rc.connection_id where rc.inquiry_id = i.id;
  select coalesce(jsonb_agg(distinct lower(p.email)), '[]') into people
    from inquiry_recipients rc join connections c on c.id = rc.connection_id join profiles p on p.id = c.worker_profile_id
   where rc.inquiry_id = i.id;
  return jsonb_build_object('code', 'ok', 'state', case when p_action = 'close' then 'closed' else 'cancelled' end,
                            'orgName', org_display_name(i.org_id), 'inquiryId', i.id, 'recipients', people);
end $$;

-- ------------------------------------------------------------------ remind-inquiry
-- Herinner wie nog niet antwoordde (E15): everyone without an answer, or one person; at most once a day each,
-- and only while the date has not passed.
create or replace function remind_inquiry_as(p_actor uuid, p_inquiry uuid, p_recipient uuid default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  i inquiries;
  people jsonb;
begin
  select * into i from inquiries where id = p_inquiry for update;
  if i.id is null or not manages_inquiry_as(p_actor, i.org_id) then return jsonb_build_object('code', 'not_found'); end if;
  if i.state <> 'sent' or i.feedback_by < current_date then return jsonb_build_object('code', 'conflict', 'reason', 'closed'); end if;
  if p_recipient is not null and not exists (select 1 from inquiry_recipients rc where rc.id = p_recipient and rc.inquiry_id = i.id) then
    return jsonb_build_object('code', 'not_found');
  end if;
  with due as (
    update inquiry_recipients rc set reminded_at = now()
     where rc.inquiry_id = i.id and rc.responded_at is null
       and (p_recipient is null or rc.id = p_recipient)
       and (rc.reminded_at is null or rc.reminded_at < date_trunc('day', now()))
    returning rc.connection_id
  )
  select coalesce(jsonb_agg(lower(p.email)), '[]') into people
    from due join connections c on c.id = due.connection_id join profiles p on p.id = c.worker_profile_id;
  if jsonb_array_length(people) = 0 and p_recipient is not null then
    return jsonb_build_object('code', 'conflict', 'reason', 'reminded');
  end if;
  return jsonb_build_object('code', 'ok', 'recipients', people, 'orgName', org_display_name(i.org_id),
                            'feedbackBy', i.feedback_by, 'inquiryId', i.id);
end $$;

-- ------------------------------------------------------------------ the dossier
-- The inquiry a job came from goes into the snapshot (DATABASE 5.10, 6.3): the line, the answer and the dates.
create or replace function booking_inquiry(p_booking uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'title', i.title, 'sentAt', i.sent_at, 'feedbackBy', i.feedback_by,
    'lineStartsOn', it.starts_on, 'lineEndsOn', it.ends_on, 'answer', r.answer, 'days', to_jsonb(r.available_days),
    'respondedAt', r.responded_at, 'validUntil', r.valid_until, 'assignedAt', r.decided_at,
    'withinTerm', r.decided_at::date <= r.valid_until, 'proposedTerms', r.proposed_terms_set_id is not null)
    from bookings b
    join inquiry_responses r on r.id = b.inquiry_response_id
    join inquiry_items it on it.id = r.inquiry_item_id
    join inquiries i on i.id = it.inquiry_id
   where b.id = p_booking
$$;

-- The same as 0050, with the inquiry in it.
create or replace function dossier_snapshot(p_dossier uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  d dossiers;
  b bookings;
  sa standing_agreements;
  parties jsonb;
begin
  select * into d from dossiers where id = p_dossier;
  select * into b from bookings where id = d.booking_id;
  select * into sa from standing_agreements where id = b.standing_agreement_id;
  select jsonb_agg(jsonb_build_object(
           'side', s.side, 'name', org_display_name(o.id), 'legalName', o.legal_name, 'countryCode', o.country_code,
           'registrationKind', o.registration_kind, 'registrationNumber', o.registration_number, 'vatNumber', o.vat_number)
         order by s.ord)
    into parties
    from (values (b.hiring_org_id, 'hiring_org', 1), (b.worker_org_id, 'worker', 2)) as s(org_id, side, ord)
    join organizations o on o.id = s.org_id;
  return jsonb_build_object(
    'version', 1,
    'content', dossier_content(d.id),
    'requirements', (select coalesce(jsonb_agg(jsonb_build_object('roleName', pr.name,
                        'certificates', (select coalesce(jsonb_agg(coalesce(prc.custom_name, t(ct.name)) order by 1), '[]')
                                           from project_role_certificates prc join certificate_types ct on ct.key = prc.type_key
                                          where prc.project_role_id = pr.id)) order by pr.name), '[]')
                       from booking_roles br join project_roles pr on pr.id = br.project_role_id where br.booking_id = b.id),
    'certificates', (select coalesce(jsonb_agg(jsonb_build_object(
                        'name', coalesce(pc.custom_name, t(ct.name)), 'issuer', pc.issuer_name, 'issuedOn', pc.issued_on,
                        'validUntil', pc.valid_until,
                        'validThroughJob', pc.valid_until is null or pc.valid_until >= b.ends_on) order by 1), '[]')
                       from profile_certificates pc join certificate_types ct on ct.key = pc.type_key
                      where pc.profile_id = b.worker_profile_id and pc.archived_at is null),
    'intake', intake_summary_for(b.worker_profile_id, b.starts_on),
    'fastRoute', case when b.intake_confirmed_at is not null then
                   jsonb_build_object('intakeId', b.intake_confirmed_id, 'confirmedAt', b.intake_confirmed_at) end,
    'terms', jsonb_build_object(
        'agreementName', sa.name, 'agreementFrom', sa.effective_from, 'agreementSignedAt', sa.signed_at,
        'proposals', (select coalesce(jsonb_agg(jsonb_build_object('side', tp.side, 'by', person_name(tp.proposed_by),
                                                                   'state', tp.state, 'at', tp.created_at,
                                                                   'values', terms_values(tp.terms_set_id))
                                                order by tp.created_at), '[]')
                        from terms_proposals tp where tp.booking_id = b.id)),
    'inquiry', booking_inquiry(b.id),
    'place', (select nullif(concat_ws(', ', nullif(pj.location_name, ''), nullif(pj.city, '')), '') from projects pj where pj.id = b.project_id),
    'deviates', sa.id is not null and b.terms_set_id is distinct from sa.terms_set_id,
    'parties', coalesce(parties, '[]'),
    'foreign', exists (select 1 from jsonb_array_elements(coalesce(parties, '[]')) x where x ->> 'countryCode' <> 'NL'));
end $$;

-- ------------------------------------------------------------------ rights
revoke execute on function manages_inquiry_as(uuid, uuid), inquiry_managers(uuid), inquiry_agreements(uuid, date),
  inquiry_item_view(inquiry_items), inquiry_item_assigned(uuid), inquiry_response_view(inquiry_responses),
  inquiry_recipient_for(uuid, uuid), inquiry_for_recipient(inquiry_recipients), inquiry_token(text),
  booking_inquiry(uuid), dossier_snapshot(uuid) from public, anon, authenticated;
revoke execute on function inquiry_recipient_ids_as(uuid, uuid), send_inquiry_as(uuid, uuid, jsonb),
  get_inquiry_by_token(text, uuid), respond_to_inquiry_as(uuid, uuid, jsonb),
  assign_inquiry_as(uuid, uuid, text, text[]), close_inquiry_as(uuid, uuid, text),
  remind_inquiry_as(uuid, uuid, uuid) from public, anon, authenticated;
grant execute on function inquiry_recipient_ids_as(uuid, uuid), send_inquiry_as(uuid, uuid, jsonb),
  get_inquiry_by_token(text, uuid), respond_to_inquiry_as(uuid, uuid, jsonb),
  assign_inquiry_as(uuid, uuid, text, text[]), close_inquiry_as(uuid, uuid, text),
  remind_inquiry_as(uuid, uuid, uuid) to service_role;
revoke execute on function inquiry_draft_context(uuid), inquiry_draft(uuid), inquiry_overview(uuid),
  inquiry_detail(uuid), my_inquiries(uuid), my_inquiry(uuid),
  save_inquiry_draft(uuid, uuid, text, text, date, jsonb, uuid[], uuid[]) from public, anon;
grant execute on function inquiry_draft_context(uuid), inquiry_draft(uuid), inquiry_overview(uuid),
  inquiry_detail(uuid), my_inquiries(uuid), my_inquiry(uuid),
  save_inquiry_draft(uuid, uuid, text, text, date, jsonb, uuid[], uuid[]) to authenticated;
