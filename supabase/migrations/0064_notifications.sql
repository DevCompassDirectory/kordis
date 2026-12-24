-- 0064 Meldingen, voorkeuren en de dagelijkse herinneringen (step 3.3, G3, H5, DATABASE 9.3, ARCHITECTUUR 3.84).
--
-- A notification holds a kind and a reference, no content. notification_feed makes what a line needs from the
-- reference, with the rights of the reader: per subject it asks the same helpers the policies use. When he may
-- no longer see it, the line says so (I2) and carries no name, no project and no link. Never a price, never an
-- outcome.
--
-- Preferences go per group (H5 8), in notification_preferences.kind: booking, dossier, network, inquiry,
-- account. Deadlines and signature requests always go by mail. mail_wanted is what the functions ask.
--
-- run_reminders is the daily run of send-reminders: certificates a job asks for that expire before or during
-- it, the intake, the deadlines abroad, the end of what people hold for an inquiry, and answering a job. At
-- most one reminder a day per person, kind and subject: a fixed rule of the table.

alter table notifications add column detail_id uuid;
alter table notifications add column reminder_day date;
create unique index notifications_one_reminder_a_day
  on notifications (profile_id, kind, subject_id, reminder_day) where reminder_day is not null;

alter table notification_preferences
  add constraint notification_preferences_group
  check (kind in ('booking', 'dossier', 'network', 'inquiry', 'account'));

-- The group of a kind (G3 3, H5 3). Deadlines and signature requests are groups of their own, always by mail.
create or replace function notification_group(p_kind text)
returns text language sql immutable set search_path = public as $$
  select case
    when p_kind like 'deadline\_%' then 'deadline'
    when p_kind = 'signature_requested' then 'signing'
    when p_kind like 'job\_%' or p_kind in ('project_changed', 'role_requirement_added') then 'booking'
    when p_kind like 'dossier\_%' or p_kind in ('document_signed', 'signature_declined', 'document_withdrawn') then 'dossier'
    when p_kind like 'connection\_%' or p_kind like 'terms\_%' or p_kind = 'standing_ended' then 'network'
    when p_kind like 'inquiry\_%' then 'inquiry'
    else 'account'
  end
$$;

-- The other party of a job, as the reader names it: the company for the worker, the worker for the company.
create or replace function notification_other_of_booking(b bookings, me uuid)
returns text language sql stable security definer set search_path = public as $$
  select case
    when b.worker_profile_id = me or (b.worker_org_id is not null and is_org_member(b.worker_org_id))
      then org_display_name(b.hiring_org_id)
    else coalesce(person_name(b.worker_profile_id), b.invite_name, org_display_name(b.worker_org_id))
  end
$$;

create or replace function notification_other_of_connection(c connections)
returns text language sql stable security definer set search_path = public as $$
  select case
    when c.hiring_org_id is not null and is_org_member(c.hiring_org_id)
      then coalesce(person_name(c.worker_profile_id), c.invite_name, org_display_name(c.worker_org_id))
    else org_display_name(c.hiring_org_id)
  end
$$;

-- One line: whether the reader may still see it, the values of the sentence, and where it leads.
create or replace function notification_item(n notifications)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  b bookings;
  p projects;
  d documents;
  c connections;
  sa standing_agreements;
  r project_roles;
  ds dossiers;
  i inquiries;
  t access_tokens;
  pc profile_certificates;
  pi profile_intakes;
  ci booking_country_items;
  ok boolean := false;
  vars jsonb := '{}';
  target jsonb := '{}';
  side text;
  my_booking uuid;
begin
  case n.subject_table
  when 'bookings' then
    select * into b from bookings where id = n.subject_id;
    if found and can_read_booking(b.id) then
      ok := true;
      select * into p from projects where id = b.project_id;
      side := case when b.worker_profile_id = me then 'worker' else 'hiring' end;
      vars := jsonb_build_object('projectName', p.name, 'orgName', org_display_name(b.hiring_org_id),
                                 'name', notification_other_of_booking(b, me));
      if n.kind = 'deadline_response' then vars := vars || jsonb_build_object('date', b.response_deadline);
      elsif n.kind in ('deadline_certificate_other') then
        select * into pc from profile_certificates where id = n.detail_id;
        vars := vars || jsonb_build_object('certificate',
                  coalesce(pc.custom_name, (select ct.name ->> 'nl' from certificate_types ct where ct.key = pc.type_key)),
                  'date', pc.valid_until);
      end if;
      target := jsonb_build_object('side', side, 'bookingId', b.id, 'projectId', b.project_id);
    end if;
  when 'projects' then
    select * into p from projects where id = n.subject_id;
    if found then
      select id into my_booking from bookings
       where project_id = p.id and worker_profile_id = me and state in ('sent', 'accepted') limit 1;
      if my_booking is not null or can_read_project(p.id) then
        ok := true;
        vars := jsonb_build_object('projectName', p.name, 'orgName', org_display_name(p.org_id));
        target := case when my_booking is not null
                       then jsonb_build_object('side', 'worker', 'bookingId', my_booking)
                       else jsonb_build_object('side', 'hiring', 'projectId', p.id) end;
      end if;
    end if;
  when 'project_roles' then
    select * into r from project_roles where id = n.subject_id;
    if found then
      select b2.id into my_booking from bookings b2 join booking_roles br on br.booking_id = b2.id
       where br.project_role_id = r.id and b2.worker_profile_id = me and b2.state in ('sent', 'accepted') limit 1;
      if my_booking is not null or can_read_project_role(r.id) then
        ok := true;
        vars := jsonb_build_object(
          'projectName', (select name from projects where id = r.project_id),
          'orgName', org_display_name(r.hiring_org_id),
          'certificate', (select coalesce(prc.custom_name, ct.name ->> 'nl')
                            from project_role_certificates prc
                            left join certificate_types ct on ct.key = prc.type_key
                           where prc.project_role_id = r.id and prc.created_at <= n.created_at + interval '1 minute'
                           order by prc.created_at desc limit 1));
        target := case when my_booking is not null
                       then jsonb_build_object('side', 'worker', 'bookingId', my_booking)
                       else jsonb_build_object('side', 'hiring', 'projectId', r.project_id) end;
      end if;
    end if;
  when 'documents' then
    select * into d from documents where id = n.subject_id;
    if found and can_read_document(d.id) then
      ok := true;
      vars := jsonb_build_object(
        'document', d.title,
        'orgName', org_display_name(d.org_id),
        'name', coalesce(
          (select s.signer_name from signatures s join signature_requests sr on sr.id = s.signature_request_id
            where sr.document_id = d.id and s.signed_at <= n.created_at + interval '1 minute'
            order by s.signed_at desc limit 1),
          (select sr.signer_name from signature_requests sr where sr.document_id = d.id
            order by abs(extract(epoch from sr.updated_at - n.created_at)) limit 1)));
      target := jsonb_build_object(
        'side', case when n.kind = 'signature_requested' then 'signer' else 'hiring' end,
        'documentId', d.id,
        'projectId', coalesce(d.project_id, (select project_id from bookings where id = d.booking_id)),
        'connectionId', (select connection_id from standing_agreements where id = d.standing_agreement_id));
    end if;
  when 'dossiers' then
    select * into ds from dossiers where id = n.subject_id;
    if found and can_read_booking(ds.booking_id) then
      select * into b from bookings where id = ds.booking_id;
      ok := true;
      side := case when b.worker_profile_id = me then 'worker' else 'hiring' end;
      vars := jsonb_build_object('orgName', org_display_name(b.hiring_org_id),
                                 'name', notification_other_of_booking(b, me),
                                 'projectName', (select name from projects where id = b.project_id));
      target := jsonb_build_object('side', side, 'bookingId', b.id, 'dossierId', ds.id);
    end if;
  when 'connections' then
    select * into c from connections where id = n.subject_id;
    if found and can_read_connection(c.id) then
      ok := true;
      vars := jsonb_build_object('name', notification_other_of_connection(c), 'orgName', org_display_name(c.hiring_org_id));
      target := jsonb_build_object('side', case when c.hiring_org_id is not null and is_org_member(c.hiring_org_id)
                                                then 'hiring' else 'worker' end, 'connectionId', c.id);
    end if;
  when 'standing_agreements' then
    select * into sa from standing_agreements where id = n.subject_id;
    if found and can_read_connection(sa.connection_id) then
      select * into c from connections where id = sa.connection_id;
      ok := true;
      vars := jsonb_build_object('name', notification_other_of_connection(c), 'orgName', org_display_name(c.hiring_org_id));
      target := jsonb_build_object('side', case when c.hiring_org_id is not null and is_org_member(c.hiring_org_id)
                                                then 'hiring' else 'worker' end, 'connectionId', c.id);
    end if;
  when 'inquiries' then
    select * into i from inquiries where id = n.subject_id;
    if found and (manages_inquiry(i.id) or is_inquiry_recipient(i.id)) then
      ok := true;
      side := case when manages_inquiry(i.id) then 'hiring' else 'worker' end;
      vars := jsonb_build_object(
        'inquiryName', i.title,
        'orgName', org_display_name(i.org_id),
        'name', (select notification_other_of_connection(c2) from inquiry_recipients rc
                   join connections c2 on c2.id = rc.connection_id
                  where rc.inquiry_id = i.id and rc.responded_at <= n.created_at + interval '1 minute'
                  order by rc.responded_at desc limit 1));
      if n.kind = 'deadline_inquiry' then
        vars := vars || jsonb_build_object('date',
          (select min(rs.valid_until) from inquiry_items it join inquiry_responses rs on rs.inquiry_item_id = it.id
            where it.inquiry_id = i.id and rs.outcome is null and rs.answer in ('yes', 'partly')
              and rs.valid_until >= coalesce(n.reminder_day, current_date)));
      end if;
      target := jsonb_build_object('side', side, 'inquiryId', i.id);
    end if;
  when 'organizations' then
    if is_org_member(n.subject_id) then
      ok := true;
      vars := jsonb_build_object('orgName', org_display_name(n.subject_id),
        'role', (select m.role from org_members m where m.org_id = n.subject_id and m.profile_id = me and m.is_active));
      target := jsonb_build_object('side', 'member');
    end if;
  when 'access_tokens' then
    select * into t from access_tokens where id = n.subject_id;
    if found and has_org_role(t.org_id, array['owner']::org_role[]) then
      ok := true;
      vars := jsonb_build_object('name', coalesce(t.payload ->> 'name', t.email));
      target := jsonb_build_object('side', 'owner');
    end if;
  when 'profile_certificates' then
    select * into pc from profile_certificates where id = n.subject_id;
    if found and pc.profile_id = me then
      ok := true;
      vars := jsonb_build_object('date', pc.valid_until, 'certificate',
        coalesce(pc.custom_name, (select ct.name ->> 'nl' from certificate_types ct where ct.key = pc.type_key)));
      target := jsonb_build_object('side', 'worker');
    end if;
  when 'profile_intakes' then
    select * into pi from profile_intakes where id = n.subject_id;
    if found and pi.profile_id = me then
      ok := true;
      vars := jsonb_build_object('date', pi.valid_until);
      target := jsonb_build_object('side', 'worker');
    end if;
  when 'booking_country_items' then
    select * into ci from booking_country_items where id = n.subject_id;
    if found and can_read_booking(ci.booking_id) then
      select * into b from bookings where id = ci.booking_id;
      ok := true;
      side := case when b.worker_profile_id = me then 'worker' else 'hiring' end;
      vars := jsonb_build_object(
        'item', (select cr.name ->> 'nl' from country_rules cr where cr.id = ci.country_rule_id),
        'countryCode', b.work_country_code,
        'date', ci.due_on,
        'name', notification_other_of_booking(b, me),
        'projectName', (select name from projects where id = b.project_id));
      target := jsonb_build_object('side', side, 'bookingId', b.id, 'projectId', b.project_id);
    end if;
  else
    -- No subject: an export or a copy of your own data, made for you alone.
    ok := n.subject_table is null;
  end case;

  return jsonb_build_object(
    'id', n.id, 'kind', n.kind, 'group', notification_group(n.kind), 'createdAt', n.created_at,
    'read', n.read_at is not null, 'deadline', n.is_deadline, 'ok', ok,
    'vars', case when ok then jsonb_strip_nulls(vars) else '{}'::jsonb end,
    'target', case when ok then jsonb_strip_nulls(target) else '{}'::jsonb end);
end
$$;

-- The other companies of the reader with something unread: for the line on G3 and the dot on the bell.
create or replace function notification_other_orgs(p_org uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('orgId', m.org_id, 'orgName', org_display_name(m.org_id))
                            order by org_display_name(m.org_id)), '[]'::jsonb)
    from org_members m
   where m.profile_id = auth.uid() and m.is_active and m.org_id <> p_org
     and exists (select 1 from notifications n where n.profile_id = auth.uid() and n.org_id = m.org_id and n.read_at is null)
$$;

-- G3: the notifications of the company he works for now, and those without a company, newest first.
create or replace function notification_feed(p_org uuid, p_before timestamptz default null,
                                             p_unread boolean default false, p_limit integer default 50)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  lim integer := least(greatest(coalesce(p_limit, 50), 1), 100);
  rows jsonb;
  total integer;
begin
  if me is null or not is_org_member(p_org) then return null; end if;
  select coalesce(jsonb_agg(notification_item(x) order by x.created_at desc, x.id desc), '[]'::jsonb), count(*)
    into rows, total
    from (select * from notifications n
           where n.profile_id = me and (n.org_id = p_org or n.org_id is null)
             and (p_before is null or n.created_at < p_before)
             and (not coalesce(p_unread, false) or n.read_at is null)
           order by n.created_at desc, n.id desc
           limit lim + 1) x;
  if total > lim then rows := rows - lim; end if;
  return jsonb_build_object(
    'items', rows,
    'more', total > lim,
    'unread', (select count(*) from notifications n
                where n.profile_id = me and (n.org_id = p_org or n.org_id is null) and n.read_at is null),
    'otherOrgs', notification_other_orgs(p_org));
end
$$;

-- The bell: how many are unread here, and which other company has something too.
create or replace function notification_count(p_org uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null or not is_org_member(p_org) then return null; end if;
  return jsonb_build_object(
    'unread', (select count(*) from notifications n
                where n.profile_id = auth.uid() and (n.org_id = p_org or n.org_id is null) and n.read_at is null),
    'otherOrgs', notification_other_orgs(p_org));
end
$$;

-- Opening one (p_id), or Alles gelezen (no p_id): only his own, only in this company and those without one.
create or replace function mark_notifications_read(p_org uuid, p_id uuid default null)
returns integer language plpgsql security definer set search_path = public as $$
declare
  changed integer;
begin
  if auth.uid() is null then return 0; end if;
  update notifications n set read_at = now()
   where n.profile_id = auth.uid() and n.read_at is null
     and (p_id is not null and n.id = p_id
          or p_id is null and (n.org_id = p_org or n.org_id is null) and is_org_member(p_org));
  get diagnostics changed = row_count;
  return changed;
end
$$;

-- H5: per group whether it also comes by mail. No row: on.
create or replace function my_mail_preferences()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_object_agg(g, coalesce((select np.by_email from notification_preferences np
                                         where np.profile_id = auth.uid() and np.kind = g), true))
    from unnest(array['booking', 'dossier', 'network', 'inquiry', 'account']) g
   where auth.uid() is not null
$$;

create or replace function set_mail_preference(p_group text, p_by_email boolean)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or p_by_email is null
     or p_group not in ('booking', 'dossier', 'network', 'inquiry', 'account') then
    return false;
  end if;
  insert into notification_preferences (profile_id, kind, by_email)
  values (auth.uid(), p_group, p_by_email)
  on conflict (profile_id, kind) do update set by_email = excluded.by_email;
  return true;
end
$$;

-- For the functions: does the person with this address want mail of this group? Without an account, or for a
-- group that cannot be turned off, the answer is yes.
create or replace function mail_wanted(p_email text, p_group text)
returns boolean language sql stable security definer set search_path = public, auth as $$
  select coalesce((
    select np.by_email
      from auth.users u
      join notification_preferences np on np.profile_id = u.id and np.kind = p_group
     where lower(u.email) = lower(trim(p_email))
     limit 1), true)
$$;

-- ------------------------------------------------------------------ the daily reminders

-- Who manages the jobs of a project: owner and planner of the company, and the project leads of the project.
create or replace function reminder_managers(p_org uuid, p_project uuid)
returns table (profile_id uuid) language sql stable security definer set search_path = public as $$
  select m.profile_id from org_members m
   where m.org_id = p_org and m.is_active and m.role in ('owner', 'planner')
  union
  select pl.profile_id from project_leads pl
    join org_members m on m.profile_id = pl.profile_id and m.org_id = p_org and m.is_active
   where pl.project_id = p_project
$$;

-- Writes today's reminders and gives what the mails need. A second run on the same day adds nothing.
create or replace function run_reminders()
returns jsonb language plpgsql security definer set search_path = public, auth as $$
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
     where i.state = 'sent' and rs.outcome is null and rs.answer in ('yes', 'partly') and rs.valid_until >= today
     group by i.id, i.org_id, i.created_by
  ), ins as (
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id, is_deadline, reminder_day)
    select created_by, org_id, 'deadline_inquiry', 'inquiries', id, true, today
      from due
     where (until - today) = any (near) and manages_inquiry_as(created_by, org_id)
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
$$;

-- What the mail of each new reminder needs, with the values made as the recipient himself would see them.
create or replace function reminder_mails(p_ids uuid[])
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare
  n notifications;
  item jsonb;
  out jsonb := '[]';
begin
  for n in select * from notifications where id = any (coalesce(p_ids, '{}')) order by created_at, id loop
    perform set_config('request.jwt.claim.sub', n.profile_id::text, true);
    item := notification_item(n);
    out := out || jsonb_build_array(jsonb_build_object(
      'id', n.id, 'kind', n.kind,
      'email', (select u.email from auth.users u where u.id = n.profile_id),
      'name', person_name(n.profile_id),
      'vars', item -> 'vars', 'target', item -> 'target', 'ok', item -> 'ok'));
  end loop;
  perform set_config('request.jwt.claim.sub', '', true);
  return out;
end
$$;

-- The mail of a reminder went: noted on the notification.
create or replace function reminder_emailed(p_id uuid)
returns void language sql security definer set search_path = public as $$
  update notifications set emailed_at = now() where id = p_id and emailed_at is null
$$;

revoke execute on function notification_group(text) from public, anon;
grant execute on function notification_group(text) to authenticated;
revoke execute on function notification_other_of_booking(bookings, uuid) from public, anon, authenticated;
revoke execute on function notification_other_of_connection(connections) from public, anon, authenticated;
revoke execute on function notification_item(notifications) from public, anon, authenticated;
revoke execute on function notification_other_orgs(uuid) from public, anon, authenticated;
revoke execute on function notification_feed(uuid, timestamptz, boolean, integer) from public, anon;
grant execute on function notification_feed(uuid, timestamptz, boolean, integer) to authenticated;
revoke execute on function notification_count(uuid) from public, anon;
grant execute on function notification_count(uuid) to authenticated;
revoke execute on function mark_notifications_read(uuid, uuid) from public, anon;
grant execute on function mark_notifications_read(uuid, uuid) to authenticated;
revoke execute on function my_mail_preferences() from public, anon;
grant execute on function my_mail_preferences() to authenticated;
revoke execute on function set_mail_preference(text, boolean) from public, anon;
grant execute on function set_mail_preference(text, boolean) to authenticated;
revoke execute on function mail_wanted(text, text) from public, anon, authenticated;
revoke execute on function reminder_managers(uuid, uuid) from public, anon, authenticated;
revoke execute on function run_reminders() from public, anon, authenticated;
revoke execute on function reminder_mails(uuid[]) from public, anon, authenticated;
revoke execute on function reminder_emailed(uuid) from public, anon, authenticated;
grant execute on function mail_wanted(text, text) to service_role;
grant execute on function run_reminders() to service_role;
grant execute on function reminder_emailed(uuid) to service_role;

-- The direct write on read_at goes: opening and Alles gelezen go through mark_notifications_read.
revoke update (read_at) on notifications from authenticated;

-- send-reminders every morning, with the secret of the nightly run (ARCHITECTUUR 3.84). Without pg_cron,
-- pg_net or the vault, as on the laptop, it is not scheduled.
do $$
begin
  if not exists (select 1 from pg_available_extensions where name = 'pg_cron')
     or not exists (select 1 from pg_available_extensions where name = 'pg_net')
     or not exists (select 1 from pg_namespace where nspname = 'vault') then
    raise notice 'send-reminders is not scheduled: pg_cron, pg_net or the vault is missing';
    return;
  end if;
  create extension if not exists pg_cron;
  create extension if not exists pg_net;
  perform cron.unschedule(jobid) from cron.job where jobname = 'send-reminders';
  perform cron.schedule('send-reminders', '0 6 * * *', $cron$
    select net.http_post(
      url := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url')
             || '/functions/v1/send-reminders',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')),
      body := '{}'::jsonb)
  $cron$);
end $$;
