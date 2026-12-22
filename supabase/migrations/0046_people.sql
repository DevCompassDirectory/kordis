-- 2.8 De tab Mensen (E4.1, ARCHITECTUUR 3.69). The step of a person comes from one place: the facts of
-- booking_step_inputs, turned into the step by personStep in the browser, for the planner, the project lead
-- and the zzp'er alike. job_stage of 2.7 goes. Reminding is once a day per job; cancelling is for both
-- sides, through cancel-booking. A message mails the other side at most once an hour per job.

alter table bookings
  add column reminded_at timestamptz,
  add column message_mailed_at timestamptz;

-- The side of the open proposal that waits for an answer. The company's own terms at sending are an open
-- proposal too; they only count as a proposal back once the zzp'er proposed something (ARCHITECTUUR 3.68).
create or replace function booking_proposal_side(p_booking uuid)
returns text language sql stable security definer set search_path = public as $$
  select case
    when exists (select 1 from terms_proposals tp where tp.booking_id = p_booking and tp.state = 'open' and tp.side = 'worker')
      then 'worker'
    when exists (select 1 from terms_proposals tp where tp.booking_id = p_booking and tp.state = 'open' and tp.side = 'hiring_org')
     and exists (select 1 from terms_proposals w where w.booking_id = p_booking and w.side = 'worker')
      then 'hiring_org'
  end
$$;
revoke execute on function booking_proposal_side(uuid) from public, anon, authenticated;

-- The facts for the step, now with the side of a proposal, and the intake on the first day of the job, as
-- the zzp'er sees it on F4. The same object goes to every reader.
create or replace function booking_step_inputs(p_booking uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'booking_id', b.id,
    'booking_state', b.state,
    'has_open_proposal', booking_proposal_side(b.id) is not null,
    'proposal_side', booking_proposal_side(b.id),
    'missing_required', booking_missing_required(b.id),
    'has_valid_intake', exists (select 1 from profile_intakes i
                                 where i.profile_id = b.worker_profile_id and i.valid_until >= b.starts_on),
    'dossier_state', d.state,
    'dossier_has_outcome', coalesce(d.outcome is not null, false),
    'agreement_state', (select doc.agreement_state from documents doc
                         where doc.booking_id = b.id and doc.kind = 'agreement' and doc.withdrawn_at is null
                         order by doc.created_at desc limit 1))
    from bookings b
    left join lateral (select dd.state, dd.outcome from dossiers dd
                        where dd.booking_id = b.id and dd.state <> 'withdrawn' limit 1) d on true
   where b.id = p_booking
$$;
revoke execute on function booking_step_inputs(uuid) from public, anon, authenticated;

-- The certificates a job asks that the person has not got valid on the first day.
create or replace function booking_missing_names(p_booking uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(distinct coalesce(ct.name ->> 'nl', prc.type_key)), '[]')
    from bookings b
    join booking_roles br on br.booking_id = b.id
    join project_role_certificates prc on prc.project_role_id = br.project_role_id
    left join certificate_types ct on ct.key = prc.type_key
   where b.id = p_booking and prc.type_key <> 'other'
     and not exists (select 1 from profile_certificates pc
                      where pc.profile_id = b.worker_profile_id and pc.type_key = prc.type_key and pc.archived_at is null
                        and (pc.valid_until is null or pc.valid_until >= b.starts_on))
$$;
revoke execute on function booking_missing_names(uuid) from public, anon, authenticated;

-- Today in the Netherlands: a reminder by hand is once per day (E4.1 4).
create or replace function booking_reminded_today(b bookings)
returns boolean language sql stable set search_path = public as $$
  select b.reminded_at is not null
     and (b.reminded_at at time zone 'Europe/Amsterdam')::date = (now() at time zone 'Europe/Amsterdam')::date
$$;
revoke execute on function booking_reminded_today(bookings) from public, anon, authenticated;

-- E4.1 Mensen: the roles of the project and every job on it, for owner, planner and the lead of the project.
-- Which certificate is missing shows only once he accepted, or when he shares his passport (E4.1 8).
create or replace function project_people(p_project uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  p projects;
  me uuid := auth.uid();
begin
  select * into p from projects where id = p_project;
  if p.id is null or not can_manage_bookings_as(me, p.org_id, p.id) then return null; end if;
  return jsonb_build_object(
    'viewer', project_viewer(p.org_id),
    'roles', (select coalesce(jsonb_agg(jsonb_build_object(
                'id', r.id, 'name', r.name, 'headcount', r.headcount, 'startsOn', r.starts_on, 'endsOn', r.ends_on,
                'hired', (select count(*) from booking_roles br join bookings b on b.id = br.booking_id
                           where br.project_role_id = r.id and b.state in ('sent', 'accepted')))
              order by r.starts_on, r.name), '[]')
                from project_roles r where r.project_id = p.id and r.archived_at is null),
    'people', (select coalesce(jsonb_agg(jsonb_build_object(
                 'id', b.id,
                 'personName', coalesce(nullif(person_name(b.worker_profile_id), ''), b.invite_name, b.invite_email),
                 'businessName', case when b.worker_org_id is not null then org_display_name(b.worker_org_id) end,
                 'roleIds', (select coalesce(jsonb_agg(br.project_role_id order by r.starts_on, r.name), '[]')
                               from booking_roles br join project_roles r on r.id = br.project_role_id
                              where br.booking_id = b.id),
                 'startsOn', b.starts_on,
                 'endsOn', b.ends_on,
                 'invitedAt', b.invited_at,
                 'remindedToday', booking_reminded_today(b),
                 'step', booking_step_inputs(b.id),
                 'missing', case when b.state = 'accepted'
                                   or exists (select 1 from connections c where c.id = b.connection_id and c.shares_passport)
                                 then booking_missing_names(b.id) end,
                 'cancelledAt', b.cancelled_at,
                 'cancelledBySide', b.cancelled_by_side,
                 'cancelReason', b.cancel_reason,
                 'declineReason', b.decline_reason,
                 'messages', (select count(*) from booking_messages m where m.booking_id = b.id))
               order by b.created_at), '[]')
                 from bookings b where b.project_id = p.id and b.archived_at is null));
end $$;
revoke execute on function project_people(uuid) from public, anon;
grant execute on function project_people(uuid) to authenticated;

-- The messages of one job, for either side of it.
create or replace function booking_messages_for(p_booking uuid)
returns jsonb language plpgsql stable security definer set search_path = public, auth as $$
declare
  b bookings;
  me uuid := auth.uid();
begin
  select * into b from bookings where id = p_booking;
  if b.id is null or b.state = 'draft'
     or not (is_job_worker(me, b) or can_manage_bookings_as(me, b.hiring_org_id, b.project_id)) then
    return null;
  end if;
  return (select coalesce(jsonb_agg(jsonb_build_object(
            'id', m.id, 'body', m.body, 'createdAt', m.created_at, 'mine', m.sender_profile_id = me,
            'senderName', person_name(m.sender_profile_id)) order by m.created_at), '[]')
            from booking_messages m where m.booking_id = b.id);
end $$;
revoke execute on function booking_messages_for(uuid) from public, anon;
grant execute on function booking_messages_for(uuid) to authenticated;

-- A message at a job, by whoever sends it. The other side gets a notification; a mail at most once an hour
-- per job (mail_to is empty otherwise), so a conversation does not fill an inbox. Never the text in a mail.
create or replace function post_booking_message_as(p_actor uuid, p_booking uuid, p_body text,
  out code text, out to_worker boolean, out mail_to jsonb, out booking_id uuid, out project_id uuid,
  out project_name text, out sender_name text)
language plpgsql security definer set search_path = public, auth as $$
declare
  b bookings;
  body_in text := trim(coalesce(p_body, ''));
  worker boolean;
begin
  mail_to := '[]';
  select * into b from bookings where id = p_booking for update;
  if b.id is null or b.state = 'draft' then code := 'not_found'; return; end if;
  worker := is_job_worker(p_actor, b);
  if not worker and not can_manage_bookings_as(p_actor, b.hiring_org_id, b.project_id) then code := 'not_found'; return; end if;
  if body_in = '' or length(body_in) > 4000 then code := 'invalid_input'; return; end if;
  perform set_config('kordis.actor_id', p_actor::text, true);
  insert into booking_messages (booking_id, sender_profile_id, body) values (b.id, p_actor, body_in);
  if worker then
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
    select r.profile_id, r.org_id, 'job_message', 'bookings', b.id from job_hiring_people(b) r;
  elsif b.worker_profile_id is not null then
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
    values (b.worker_profile_id, b.worker_org_id, 'job_message', 'bookings', b.id);
  end if;
  if b.message_mailed_at is null or b.message_mailed_at < now() - interval '1 hour' then
    if worker then
      select coalesce(jsonb_agg(distinct r.email), '[]') into mail_to from job_hiring_people(b) r;
    elsif b.worker_profile_id is not null then
      select coalesce(jsonb_agg(lower(pr.email)), '[]') into mail_to from profiles pr where pr.id = b.worker_profile_id;
    end if;
    if jsonb_array_length(mail_to) > 0 then
      update bookings set message_mailed_at = now() where id = b.id;
    end if;
  end if;
  code := 'ok';
  to_worker := not worker;
  booking_id := b.id;
  project_id := b.project_id;
  select pj.name into project_name from projects pj where pj.id = b.project_id;
  sender_name := person_name(p_actor);
end $$;
revoke execute on function post_booking_message_as(uuid, uuid, text) from public, anon, authenticated;
grant execute on function post_booking_message_as(uuid, uuid, text) to service_role;

-- What the browser may still call: the same, without the mail. The app sends messages through
-- post-booking-message.
create or replace function post_booking_message(p_booking uuid, p_body text)
returns text language sql security definer set search_path = public as $$
  select (post_booking_message_as(auth.uid(), p_booking, p_body)).code
$$;

-- Herinner (E4.1 4): to whom a job waits for. Invited, or a proposal of the company back: the mail with a
-- new link to D2. Accepted with a certificate or the intake missing: the mail what is needed, to F4.
-- Once a day per job; a manager of the job only. The new link replaces the old one, as on sending.
create or replace function remind_booking(p_actor uuid, p_booking uuid, p_token_hash text,
  out code text, out kind text, out email text, out booking_id uuid, out org_name text, out project_name text,
  out response_deadline timestamptz)
language plpgsql security definer set search_path = public, auth as $$
declare
  b bookings;
  side text;
begin
  select * into b from bookings where id = p_booking for update;
  if b.id is null or not can_manage_bookings_as(p_actor, b.hiring_org_id, b.project_id) then code := 'not_found'; return; end if;
  side := booking_proposal_side(b.id);
  if b.state = 'sent' and side is distinct from 'worker' then
    kind := 'reminder';
  elsif b.state = 'accepted' and side is null and b.worker_profile_id is not null
        and (booking_missing_required(b.id) > 0
             or not exists (select 1 from profile_intakes i where i.profile_id = b.worker_profile_id and i.valid_until >= b.starts_on)) then
    kind := 'todo';
  else
    code := 'conflict'; return;
  end if;
  if booking_reminded_today(b) then code := 'rate_limited'; return; end if;
  perform set_config('kordis.actor_id', p_actor::text, true);

  if kind = 'reminder' then
    if b.response_deadline is not null and b.response_deadline < now() then code := 'conflict'; return; end if;
    email := lower(coalesce((select pr.email from profiles pr where pr.id = b.worker_profile_id), b.invite_email));
    update access_tokens set revoked_at = now()
     where purpose = 'booking_invite' and subject_id = b.id and used_at is null and revoked_at is null;
    insert into access_tokens (purpose, token_hash, subject_id, org_id, email, expires_at, created_by)
    values ('booking_invite', p_token_hash, b.id, b.hiring_org_id, email,
            least((b.starts_on + 1)::timestamptz, now() + make_interval(days => setting_int('link_days_booking'))), p_actor);
  else
    select lower(pr.email) into email from profiles pr where pr.id = b.worker_profile_id;
  end if;
  if b.worker_profile_id is not null then
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id, is_deadline)
    values (b.worker_profile_id, b.worker_org_id, 'job_reminder', 'bookings', b.id, kind = 'reminder');
  end if;
  update bookings set reminded_at = now() where id = b.id;
  code := 'ok';
  booking_id := b.id;
  org_name := org_display_name(b.hiring_org_id);
  select pj.name into project_name from projects pj where pj.id = b.project_id;
  response_deadline := b.response_deadline;
end $$;
revoke execute on function remind_booking(uuid, uuid, text) from public, anon, authenticated;
grant execute on function remind_booking(uuid, uuid, text) to service_role;

-- Annuleren (E4.1 4) and Ik kan toch niet (F4): the job on cancelled with the side and the reason, open
-- proposals and requests to sign withdrawn, a locked dossier withdrawn, and the other side told. The
-- company with a reason; the zzp'er with a message, once he accepted (before that he declines). Someone
-- without an account gets a new link to D2 in the mail, where the job shows as cancelled.
create or replace function cancel_booking(p_actor uuid, p_booking uuid, p_reason text, p_token_hash text default null,
  out code text, out side text, out booking_id uuid, out project_id uuid, out project_name text,
  out org_name text, out worker_name text, out worker_has_account boolean, out link_made boolean, out recipients jsonb)
language plpgsql security definer set search_path = public, auth as $$
declare
  b bookings;
  reason text := trim(coalesce(p_reason, ''));
begin
  recipients := '[]';
  select * into b from bookings where id = p_booking for update;
  if b.id is null then code := 'not_found'; return; end if;
  if can_manage_bookings_as(p_actor, b.hiring_org_id, b.project_id) then side := 'hiring_org';
  elsif is_job_worker(p_actor, b) then side := 'worker';
  else code := 'not_found'; return;
  end if;
  if not (b.state = 'accepted' or (b.state = 'sent' and side = 'hiring_org')) then code := 'conflict'; return; end if;
  if reason = '' or length(reason) > 2000 then code := 'invalid_input'; return; end if;
  perform set_config('kordis.actor_id', p_actor::text, true);

  update bookings set state = 'cancelled', cancelled_at = now(), cancelled_by_side = side, cancel_reason = reason,
                      updated_at = now()
   where id = b.id;
  update terms_proposals set state = 'withdrawn', responded_at = now()
   where terms_proposals.booking_id = b.id and state = 'open';
  update access_tokens set revoked_at = now()
   where purpose = 'booking_invite' and subject_id = b.id and used_at is null and revoked_at is null;
  link_made := false;
  if side = 'hiring_org' and b.worker_profile_id is null and b.invite_email is not null and p_token_hash is not null then
    insert into access_tokens (purpose, token_hash, subject_id, org_id, email, expires_at, created_by)
    values ('booking_invite', p_token_hash, b.id, b.hiring_org_id, lower(b.invite_email),
            greatest(now() + interval '1 day', least((b.starts_on + 1)::timestamptz,
                     now() + make_interval(days => setting_int('link_days_booking')))), p_actor);
    link_made := true;
  end if;
  update signature_requests sr set withdrawn_at = now(), updated_at = now()
   where sr.withdrawn_at is null
     and sr.document_id in (select d.id from documents d where d.booking_id = b.id)
     and not exists (select 1 from signatures s where s.signature_request_id = sr.id);
  update dossiers set state = 'withdrawn', withdrawn_at = now(), withdrawn_reason = reason
   where dossiers.booking_id = b.id and state = 'locked';

  if side = 'hiring_org' then
    if b.worker_profile_id is not null then
      insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
      values (b.worker_profile_id, b.worker_org_id, 'job_cancelled', 'bookings', b.id);
    end if;
    select coalesce(jsonb_agg(lower(coalesce(pr.email, b.invite_email))), '[]') into recipients
      from (select 1) x left join profiles pr on pr.id = b.worker_profile_id
     where coalesce(pr.email, b.invite_email) is not null;
  else
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
    select r.profile_id, r.org_id, 'job_withdrew', 'bookings', b.id from job_hiring_people(b) r;
    select coalesce(jsonb_agg(distinct r.email), '[]') into recipients from job_hiring_people(b) r;
  end if;
  code := 'ok';
  booking_id := b.id;
  project_id := b.project_id;
  select pj.name into project_name from projects pj where pj.id = b.project_id;
  org_name := org_display_name(b.hiring_org_id);
  worker_name := coalesce(nullif(person_name(b.worker_profile_id), ''), b.invite_name, b.invite_email);
  worker_has_account := b.worker_profile_id is not null;
end $$;
revoke execute on function cancel_booking(uuid, uuid, text, text) from public, anon, authenticated;
grant execute on function cancel_booking(uuid, uuid, text, text) to service_role;

-- F3 and F4 read the same facts as the tab Mensen. job_stage goes (ARCHITECTUUR 3.69).
create or replace function my_jobs(p_org uuid)
returns jsonb language sql stable security definer set search_path = public, auth as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', b.id,
           'projectName', p.name,
           'orgName', org_display_name(b.hiring_org_id),
           'city', p.city,
           'countryCode', b.work_country_code,
           'startsOn', b.starts_on,
           'endsOn', b.ends_on,
           'roles', (select coalesce(jsonb_agg(pr.name order by pr.name), '[]')
                       from booking_roles br join project_roles pr on pr.id = br.project_role_id where br.booking_id = b.id),
           'step', booking_step_inputs(b.id),
           'responseDeadline', b.response_deadline,
           'past', b.ends_on < current_date)
         order by b.starts_on), '[]')
    from bookings b join projects p on p.id = b.project_id
   where b.state <> 'draft' and b.archived_at is null
     and exists (select 1 from org_members m join organizations o on o.id = m.org_id
                  where m.org_id = p_org and m.profile_id = auth.uid() and m.is_active and m.role = 'owner'
                    and o.kind = 'sole_trader')
     and (b.worker_org_id = p_org
          or (b.worker_org_id is null and (b.worker_profile_id = auth.uid()
               or (b.worker_profile_id is null
                   and lower(b.invite_email) = (select lower(u.email) from auth.users u where u.id = auth.uid())))))
$$;

create or replace function job_detail(p_booking uuid)
returns jsonb language plpgsql stable security definer set search_path = public, auth as $$
declare
  b bookings;
  me uuid := auth.uid();
begin
  select * into b from bookings where id = p_booking;
  if b.id is null or not is_job_worker(me, b) then return null; end if;
  return job_view(b, me) || jsonb_build_object(
    'threshold', job_threshold(b.starts_on),
    'step', booking_step_inputs(b.id),
    'messages', booking_messages_for(b.id));
end $$;

drop function if exists job_stage(bookings);

-- The tab Mensen refreshes itself: a change of a job is a signal, the page reads the list again (E4.1 8).
-- Row level security holds for Realtime as it does for a read.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'bookings') then
    execute 'alter publication supabase_realtime add table bookings';
  end if;
end $$;

-- Annuleren, then a new invitation with the same facts (E4.1 8): E6 opens with ?opnieuw=<id> and reads the
-- cancelled or declined job as a starting point. Nothing of it is changed; saving makes a new concept.
create or replace function booking_copy(p_booking uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  b bookings;
begin
  select * into b from bookings where id = p_booking;
  if b.id is null or b.state not in ('cancelled', 'declined') or not manages_booking(b.id) then return null; end if;
  return jsonb_build_object(
    'id', null, 'project_id', b.project_id,
    'connection_id', (select c.id from connections c where c.id = b.connection_id and c.state = 'active'),
    'invite_email', case when b.connection_id is null or not exists (select 1 from connections c where c.id = b.connection_id and c.state = 'active')
                         then coalesce(b.invite_email, (select lower(pr.email) from profiles pr where pr.id = b.worker_profile_id)) end,
    'invite_name', case when b.connection_id is null or not exists (select 1 from connections c where c.id = b.connection_id and c.state = 'active')
                        then coalesce(b.invite_name, nullif(person_name(b.worker_profile_id), '')) end,
    'roles', to_jsonb(array(select br.project_role_id from booking_roles br join project_roles r on r.id = br.project_role_id
                             where br.booking_id = b.id and r.archived_at is null)),
    'starts_on', b.starts_on, 'ends_on', b.ends_on, 'work_country_code', b.work_country_code,
    'response_deadline', null, 'invite_message', b.invite_message,
    'standing_agreement_id', b.standing_agreement_id,
    'agreement_name', (select name from standing_agreements where id = b.standing_agreement_id),
    'deviates', b.standing_agreement_id is not null
                and b.terms_set_id is distinct from (select terms_set_id from standing_agreements where id = b.standing_agreement_id),
    'terms', terms_values(b.terms_set_id), 'terms_note', b.terms_note,
    'missing', null,
    'fast_route_blockers', null
  );
end $$;
revoke execute on function booking_copy(uuid) from public, anon;
grant execute on function booking_copy(uuid) to authenticated;
