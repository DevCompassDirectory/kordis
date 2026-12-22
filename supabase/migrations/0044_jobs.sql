-- 2.7 De klus aan de kant van de zzp'er (D2, F3, F4; DATABASE 5.2, 5.9, 12; ARCHITECTUUR 3.68). Seeing a
-- job needs only the link; accepting and proposing other terms need an account, declining does not. The
-- company sees the passport only once the job is accepted (hires_profile). Everything goes through these
-- functions; the edge functions get-job-by-token, respond-to-booking, propose-terms and respond-to-terms
-- call the ones with an actor.

-- Why the zzp'er said no, when he gave a reason. What the company offered: a counter that the company
-- declines puts this back (ARCHITECTUUR 3.68).
alter table bookings
  add column decline_reason text check (length(decline_reason) <= 2000),
  add column offered_terms_set_id uuid references terms_sets(id),
  add column offered_agreement_id uuid references standing_agreements(id);

-- A token for a job, as intro_token is for a relation (DATABASE 12.2): a token for something else counts
-- as a wrong attempt, and five of those revoke it.
create or replace function job_token(p_token_hash text, out code text, out token access_tokens)
language plpgsql security definer set search_path = public as $$
begin
  select * into token from access_tokens where token_hash = p_token_hash;
  if not found then code := 'token_invalid'; token := null; return; end if;
  if token.purpose <> 'booking_invite' then
    update access_tokens
       set failed_attempts = failed_attempts + 1,
           revoked_at = case when failed_attempts + 1 >= 5 then coalesce(revoked_at, now()) else revoked_at end
     where id = token.id;
    code := 'token_invalid'; token := null; return;
  end if;
  if token.revoked_at is not null then
    code := case when token.failed_attempts >= 5 then 'token_blocked' else 'token_revoked' end; return;
  end if;
  if token.used_at is not null then code := 'token_used'; return; end if;
  if token.expires_at <= now() then code := 'token_expired'; return; end if;
  code := 'ok';
end $$;

-- The person a job is for: the profile on it, or before that the account of the address it went to. Never
-- null: a null here would let anyone through.
create or replace function is_job_worker(p_actor uuid, b bookings)
returns boolean language sql stable security definer set search_path = public, auth as $$
  select coalesce(p_actor is not null and b.state <> 'draft' and (
    b.worker_profile_id = p_actor
    or (b.worker_profile_id is null and b.invite_email is not null
        and lower(b.invite_email) = (select lower(u.email) from auth.users u where u.id = p_actor))), false)
$$;

-- Who hears from the company side of a job: its owners and planners, and the leads of the project.
create or replace function job_hiring_people(b bookings)
returns table (profile_id uuid, org_id uuid, email text)
language sql stable security definer set search_path = public as $$
  select m.profile_id, m.org_id, lower(p.email) from org_members m join profiles p on p.id = m.profile_id
   where m.org_id = b.hiring_org_id and m.is_active and m.role in ('owner', 'planner')
  union
  select l.profile_id, b.hiring_org_id, lower(p.email) from project_leads l join profiles p on p.id = l.profile_id
   where l.project_id = b.project_id
     and exists (select 1 from org_members m where m.org_id = b.hiring_org_id and m.profile_id = l.profile_id and m.is_active)
$$;

-- The terms a proposal changes from: what the other side offered before it.
create or replace function job_previous_terms(p_proposal uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select terms_values(coalesce(
    (select x.terms_set_id from terms_proposals x
      where x.booking_id = p.booking_id and x.side <> p.side and x.created_at < p.created_at
      order by x.created_at desc limit 1),
    (select b.offered_terms_set_id from bookings b where b.id = p.booking_id and p.side = 'worker'),
    (select s.terms_set_id from bookings b join standing_agreements s on s.id = b.standing_agreement_id
      where b.id = p.booking_id)))
    from terms_proposals p where p.id = p_proposal
$$;

-- One job as D2 and F4 show it (D2 3, F4 3). With p_worker the statuses of what he has; without, only the
-- list. Never who else is on the project, never terms of someone else (D2 7).
create or replace function job_view(b bookings, p_worker uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'id', b.id,
    'state', b.state,
    'projectId', b.project_id,
    'projectName', p.name,
    'locationName', p.location_name,
    'city', p.city,
    'countryCode', b.work_country_code,
    'startsOn', b.starts_on,
    'endsOn', b.ends_on,
    'orgName', org_display_name(b.hiring_org_id),
    'contactName', (select person_name(t.created_by) from access_tokens t
                     where t.purpose = 'booking_invite' and t.subject_id = b.id order by t.created_at desc limit 1),
    'responseDeadline', b.response_deadline,
    'respondedAt', b.responded_at,
    'termsConfirmedAt', b.terms_confirmed_at,
    'cancelledAt', b.cancelled_at,
    'cancelledBySide', b.cancelled_by_side,
    'cancelReason', b.cancel_reason,
    'past', b.ends_on < current_date,
    'roles', (select coalesce(jsonb_agg(jsonb_build_object('name', pr.name, 'startsOn', pr.starts_on, 'endsOn', pr.ends_on)
                                        order by pr.starts_on, pr.name), '[]')
                from booking_roles br join project_roles pr on pr.id = br.project_role_id where br.booking_id = b.id),
    'terms', terms_values(b.terms_set_id),
    'agreement', (select jsonb_build_object('name', s.name, 'signedAt', s.updated_at,
                                            'deviates', s.terms_set_id is distinct from b.terms_set_id)
                    from standing_agreements s where s.id = b.standing_agreement_id),
    'required', (select coalesce(jsonb_agg(r order by r ->> 'name'), '[]') from (
                   select distinct on (prc.type_key, lower(coalesce(prc.custom_name, '')))
                          jsonb_build_object(
                            'typeKey', prc.type_key,
                            'name', case when prc.type_key = 'other' then prc.custom_name else t(ct.name) end,
                            'legalNote', t(ct.legal_note),
                            'status', case
                              when p_worker is null then null
                              when prc.type_key = 'other' then 'manual'
                              when exists (select 1 from profile_certificates pc
                                            where pc.profile_id = p_worker and pc.type_key = prc.type_key and pc.archived_at is null
                                              and (pc.valid_until is null or pc.valid_until >= b.starts_on)) then 'has'
                              when exists (select 1 from profile_certificates pc
                                            where pc.profile_id = p_worker and pc.type_key = prc.type_key and pc.archived_at is null)
                                then 'expires'
                              else 'missing' end) as r
                     from booking_roles br
                     join project_role_certificates prc on prc.project_role_id = br.project_role_id
                     join certificate_types ct on ct.key = prc.type_key
                    where br.booking_id = b.id) x),
    'intakeValid', case when p_worker is null then null else exists (
                     select 1 from profile_intakes i where i.profile_id = p_worker and i.valid_until >= b.starts_on) end,
    'proposal', (select jsonb_build_object('id', tp.id, 'side', tp.side, 'note', tp.note, 'createdAt', tp.created_at,
                                           'previous', job_previous_terms(tp.id))
                   from terms_proposals tp
                  where tp.booking_id = b.id and tp.state = 'open' and tp.side = 'worker' limit 1),
    'counter', (select jsonb_build_object('id', tp.id, 'note', tp.note, 'previous', job_previous_terms(tp.id))
                  from terms_proposals tp
                 where tp.booking_id = b.id and tp.state = 'open' and tp.side = 'hiring_org'
                   and exists (select 1 from terms_proposals w where w.booking_id = b.id and w.side = 'worker')
                 order by tp.created_at desc limit 1),
    'agreements', case when p_worker is null or b.connection_id is null then '[]'::jsonb else (
                    select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name) order by s.name), '[]')
                      from standing_agreements s
                     where s.connection_id = b.connection_id and s.state = 'signed'
                       and s.effective_from <= b.starts_on and s.id is distinct from b.standing_agreement_id) end
  )
  from projects p where p.id = b.project_id
$$;

-- What D2 shows (D2 3, 5). With a session: whether this account may act on it. A used link opens the job
-- in the app for the person it was for.
create or replace function get_job_by_token(p_token_hash text, p_user uuid default null)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare
  found record;
  t access_tokens;
  b bookings;
  status text := 'ok';
  worker uuid;
begin
  found := job_token(p_token_hash);
  t := found.token;
  if t.id is null then return jsonb_build_object('code', found.code); end if;
  select * into b from bookings where id = t.subject_id;
  if b.id is null then return jsonb_build_object('code', 'token_invalid'); end if;
  if found.code <> 'ok' then
    return jsonb_build_object('code', found.code,
                              'bookingId', case when is_job_worker(p_user, b) then b.id end);
  end if;
  if p_user is not null then
    if not is_job_worker(p_user, b) then status := 'wrong_account';
    elsif worker_org_of(p_user) is null then status := 'no_worker_account';
    else worker := p_user;
    end if;
  end if;
  return jsonb_build_object(
    'code', 'ok',
    'status', status,
    'email', t.email,
    'expiresAt', t.expires_at,
    'hasAccount', exists (select 1 from auth.users where lower(email) = lower(t.email)),
    'job', job_view(b, worker)
  );
end $$;

-- Accepteren and Afwijzen (D2 4, F4 4). Accepting needs the account the job went to and its business: the
-- job is accepted with the terms on it, the company's open proposal is accepted, and the relation in the
-- network is made or active again. Declining works with the link alone. Gives what the mail needs.
create or replace function respond_to_booking(
  p_actor uuid, p_token_hash text, p_booking uuid, p_action text, p_reason text default null,
  out code text, out booking_id uuid, out project_id uuid, out project_name text, out worker_name text,
  out recipients jsonb
)
language plpgsql security definer set search_path = public, auth as $$
declare
  found record;
  b bookings;
  c connections;
  org uuid;
  reason text := nullif(trim(coalesce(p_reason, '')), '');
begin
  if p_action not in ('accept', 'decline') then code := 'invalid_input'; return; end if;
  if p_token_hash is not null then
    found := job_token(p_token_hash);
    if found.code <> 'ok' then code := found.code; return; end if;
    select * into b from bookings where id = (found.token).subject_id for update;
  else
    select * into b from bookings where id = p_booking for update;
    if b.id is null or not is_job_worker(p_actor, b) then code := 'not_found'; return; end if;
  end if;
  if b.id is null then code := 'token_invalid'; return; end if;
  if b.state <> 'sent' then code := 'conflict'; return; end if;
  if length(coalesce(reason, '')) > 2000 then code := 'invalid_input'; return; end if;
  if p_actor is not null then perform set_config('kordis.actor_id', p_actor::text, true); end if;

  if p_action = 'accept' then
    if p_actor is null then code := 'not_found'; return; end if;
    if not is_job_worker(p_actor, b) then code := 'wrong_account'; return; end if;
    org := worker_org_of(p_actor);
    if org is null then code := 'no_worker_account'; return; end if;
    -- His own proposal lies with the company: the job waits for its answer (D2 5).
    if exists (select 1 from terms_proposals tp where tp.booking_id = b.id and tp.state = 'open' and tp.side = 'worker') then
      code := 'conflict'; return;
    end if;

    select * into c from connections x
     where x.hiring_org_id = b.hiring_org_id and x.worker_org_id = org and x.state <> 'ended' for update;
    if c.id is null then
      insert into connections (hiring_org_id, worker_org_id, worker_profile_id, initiated_by_side, origin, state,
                               accepted_at, created_by)
      values (b.hiring_org_id, org, p_actor, 'hiring_org', 'booking', 'active', now(), p_actor)
      returning * into c;
    elsif c.state <> 'active' then
      update connections set worker_profile_id = p_actor, state = 'active', accepted_at = now(), updated_at = now()
       where id = c.id returning * into c;
      update access_tokens set revoked_at = now()
       where purpose = 'intro_invite' and subject_id = c.id and used_at is null and revoked_at is null;
    end if;

    update terms_proposals set state = 'accepted', responded_by = p_actor, responded_at = now()
     where terms_proposals.booking_id = b.id and state = 'open';
    update bookings set state = 'accepted', responded_at = now(), terms_confirmed_at = now(),
                        worker_profile_id = p_actor, worker_org_id = org, connection_id = c.id, updated_at = now()
     where id = b.id;
    update access_tokens set used_at = now()
     where purpose = 'booking_invite' and subject_id = b.id and used_at is null and revoked_at is null;
    worker_name := person_name(p_actor);
  else
    if p_token_hash is null and not is_job_worker(p_actor, b) then code := 'not_found'; return; end if;
    update terms_proposals set state = 'withdrawn', responded_at = now()
     where terms_proposals.booking_id = b.id and state = 'open';
    update bookings set state = 'declined', responded_at = now(), decline_reason = reason, updated_at = now()
     where id = b.id;
    update access_tokens set revoked_at = now()
     where purpose = 'booking_invite' and subject_id = b.id and used_at is null and revoked_at is null;
    worker_name := coalesce(person_name(b.worker_profile_id), b.invite_name, b.invite_email);
  end if;

  insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
  select r.profile_id, r.org_id, case when p_action = 'accept' then 'job_accepted' else 'job_declined' end, 'bookings', b.id
    from job_hiring_people(b) r;
  select coalesce(jsonb_agg(distinct r.email), '[]') into recipients from job_hiring_people(b) r;
  select p.name into project_name from projects p where p.id = b.project_id;
  project_id := b.project_id;
  booking_id := b.id;
  code := 'ok';
end $$;

-- Andere afspraken voorstellen at a job (D2 4, E4.1): the zzp'er with an account, or the company in answer
-- to him. New values, or for the zzp'er another signed agreement of his with this company. A set never
-- changes; the job points to the newest. The job is accepted only when both have the same (D2 4).
create or replace function propose_job_terms(
  p_actor uuid, p_booking uuid, p_terms jsonb, p_agreement uuid default null, p_note text default null,
  out code text, out booking_id uuid, out proposal_id uuid, out side text, out sender_name text,
  out project_id uuid, out project_name text, out recipients jsonb
)
language plpgsql security definer set search_path = public as $$
declare
  b bookings;
  open_w terms_proposals;
  s standing_agreements;
  org uuid;
  ts uuid;
  note_in text := nullif(trim(coalesce(p_note, '')), '');
begin
  select * into b from bookings where id = p_booking for update;
  if b.id is null then code := 'not_found'; return; end if;
  if is_job_worker(p_actor, b) then
    side := 'worker';
  elsif can_manage_bookings_as(p_actor, b.hiring_org_id, b.project_id) then
    side := 'hiring_org';
  else
    code := 'not_found'; return;
  end if;
  if b.state <> 'sent' then code := 'conflict'; return; end if;
  if length(coalesce(note_in, '')) > 2000 then code := 'invalid_input'; return; end if;
  if (p_terms is null) = (p_agreement is null) then code := 'invalid_input'; return; end if;

  select * into open_w from terms_proposals
   where terms_proposals.booking_id = b.id and state = 'open' and terms_proposals.side = 'worker' for update;

  if side = 'worker' then
    org := worker_org_of(p_actor);
    if org is null then code := 'no_worker_account'; return; end if;
    if open_w.id is not null then code := 'conflict'; return; end if;
    if p_agreement is not null then
      select * into s from standing_agreements x
       where x.id = p_agreement and x.connection_id = b.connection_id and x.state = 'signed' and x.effective_from <= b.starts_on;
      if s.id is null then code := 'not_found'; return; end if;
      ts := s.terms_set_id;
    else
      ts := insert_terms_set(org, p_actor, p_terms, array['hour', 'day', 'fixed']);
    end if;
  else
    -- The company answers a proposal of the zzp'er with one of its own: only while his lies open.
    if open_w.id is null or p_agreement is not null then code := 'conflict'; return; end if;
    ts := insert_terms_set(b.hiring_org_id, p_actor, p_terms, array['hour', 'day', 'fixed']);
  end if;
  if ts is null then code := 'invalid_input'; return; end if;

  perform set_config('kordis.actor_id', p_actor::text, true);
  if side = 'worker' then
    update bookings
       set offered_terms_set_id = coalesce(offered_terms_set_id, terms_set_id),
           offered_agreement_id = case when offered_terms_set_id is null then standing_agreement_id else offered_agreement_id end
     where id = b.id;
    update terms_proposals set state = 'countered', responded_by = p_actor, responded_at = now()
     where terms_proposals.booking_id = b.id and state = 'open';
    update bookings set terms_set_id = ts, worker_profile_id = coalesce(worker_profile_id, p_actor),
                        standing_agreement_id = coalesce(s.id, standing_agreement_id), updated_at = now()
     where id = b.id returning * into b;
  else
    update terms_proposals set state = 'countered', responded_by = p_actor, responded_at = now() where id = open_w.id;
    update bookings set terms_set_id = ts, offered_terms_set_id = ts, offered_agreement_id = null, updated_at = now()
     where id = b.id returning * into b;
  end if;
  insert into terms_proposals (booking_id, terms_set_id, side, proposed_by, note)
  values (b.id, ts, side, p_actor, note_in)
  returning id into proposal_id;

  if side = 'worker' then
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
    select r.profile_id, r.org_id, 'terms_proposed', 'bookings', b.id from job_hiring_people(b) r;
    select coalesce(jsonb_agg(distinct r.email), '[]') into recipients from job_hiring_people(b) r;
    sender_name := person_name(p_actor);
  else
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
    values (b.worker_profile_id, b.worker_org_id, 'terms_proposed', 'bookings', b.id);
    select jsonb_build_array(lower(p.email)) into recipients from profiles p where p.id = b.worker_profile_id;
    sender_name := org_display_name(b.hiring_org_id);
  end if;
  select p.name into project_name from projects p where p.id = b.project_id;
  project_id := b.project_id;
  booking_id := b.id;
  code := 'ok';
end $$;

-- The company answers a proposal of the zzp'er (E4.1): akkoord, and the zzp'er then accepts the job with
-- these terms; or afwijzen, and what the company offered stands again.
create or replace function respond_job_terms(
  p_actor uuid, p_proposal uuid, p_action text,
  out code text, out booking_id uuid, out project_id uuid, out project_name text, out responder_name text,
  out recipients jsonb
)
language plpgsql security definer set search_path = public as $$
declare
  p terms_proposals;
  b bookings;
begin
  if p_action not in ('accept', 'decline') then code := 'invalid_input'; return; end if;
  select * into p from terms_proposals where id = p_proposal for update;
  if p.id is null or p.booking_id is null then code := 'not_found'; return; end if;
  select * into b from bookings where id = p.booking_id for update;
  if not can_manage_bookings_as(p_actor, b.hiring_org_id, b.project_id) then code := 'not_found'; return; end if;
  if p.state <> 'open' or p.side <> 'worker' or b.state <> 'sent' then code := 'conflict'; return; end if;

  perform set_config('kordis.actor_id', p_actor::text, true);
  if p_action = 'accept' then
    update terms_proposals set state = 'accepted', responded_by = p_actor, responded_at = now() where id = p.id;
    update bookings set offered_terms_set_id = p.terms_set_id, offered_agreement_id = null, updated_at = now() where id = b.id;
  else
    update terms_proposals set state = 'declined', responded_by = p_actor, responded_at = now() where id = p.id;
    update bookings
       set terms_set_id = coalesce(offered_terms_set_id, terms_set_id),
           standing_agreement_id = case when offered_terms_set_id is null then standing_agreement_id else offered_agreement_id end,
           updated_at = now()
     where id = b.id;
  end if;
  insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
  values (b.worker_profile_id, b.worker_org_id, case when p_action = 'accept' then 'terms_agreed' else 'terms_declined' end,
          'bookings', b.id);
  select case when p_action = 'accept' then jsonb_build_array(lower(x.email)) else '[]'::jsonb end
    into recipients from profiles x where x.id = b.worker_profile_id;
  select pr.name into project_name from projects pr where pr.id = b.project_id;
  responder_name := org_display_name(b.hiring_org_id);
  project_id := b.project_id;
  booking_id := b.id;
  code := 'ok';
end $$;

-- The stand of a job for the zzp'er, the most urgent one (F3 8).
create or replace function job_stage(b bookings)
returns text language sql stable security definer set search_path = public as $$
  select case
    when b.state = 'declined' then 'declined'
    when b.state = 'cancelled' then 'cancelled'
    when b.state = 'sent' and exists (select 1 from terms_proposals tp
                                       where tp.booking_id = b.id and tp.state = 'open' and tp.side = 'worker') then 'waiting_company'
    when b.state = 'sent' then 'waiting_answer'
    when booking_missing_required(b.id) > 0 then 'certificate_missing'
    when not exists (select 1 from profile_intakes i where i.profile_id = b.worker_profile_id and i.valid_until >= b.starts_on)
      then 'intake_needed'
    else 'complete' end
$$;

-- Mijn klussen (F3): the jobs of this business, and the ones on their way to its owner. No amounts (F3 8).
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
           'stage', job_stage(b),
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

-- Klusdetail (F4): the same job as D2, with what is still needed and the messages. Only for the person it
-- is for; for anyone else it does not exist (F4 5).
create or replace function job_detail(p_booking uuid)
returns jsonb language plpgsql stable security definer set search_path = public, auth as $$
declare
  b bookings;
  me uuid := auth.uid();
begin
  select * into b from bookings where id = p_booking;
  if b.id is null or not is_job_worker(me, b) then return null; end if;
  return job_view(b, me) || jsonb_build_object(
    'stage', job_stage(b),
    'messages', (select coalesce(jsonb_agg(jsonb_build_object(
                   'id', m.id, 'body', m.body, 'createdAt', m.created_at, 'mine', m.sender_profile_id = me,
                   'senderName', person_name(m.sender_profile_id)) order by m.created_at), '[]')
                   from booking_messages m where m.booking_id = b.id));
end $$;

-- Een bericht bij een klus (F4, FLOWS KE-20): from one party to the other, for the job only. A message
-- never changes and never enters a dossier. The other side gets a notification.
create or replace function post_booking_message(p_booking uuid, p_body text)
returns text language plpgsql security definer set search_path = public, auth as $$
declare
  b bookings;
  me uuid := auth.uid();
  body_in text := trim(coalesce(p_body, ''));
  worker boolean;
begin
  select * into b from bookings where id = p_booking;
  if b.id is null or b.state = 'draft' then return 'not_found'; end if;
  worker := is_job_worker(me, b);
  if not worker and not can_manage_bookings_as(me, b.hiring_org_id, b.project_id) then return 'not_found'; end if;
  if body_in = '' or length(body_in) > 4000 then return 'invalid_input'; end if;
  insert into booking_messages (booking_id, sender_profile_id, body) values (b.id, me, body_in);
  if worker then
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
    select r.profile_id, r.org_id, 'job_message', 'bookings', b.id from job_hiring_people(b) r;
  elsif b.worker_profile_id is not null then
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
    values (b.worker_profile_id, b.worker_org_id, 'job_message', 'bookings', b.id);
  end if;
  return 'ok';
end $$;

-- Voorstellen bij klussen (E4.1): the proposals of zzp'ers on this project that wait for the company.
create or replace function job_proposals(p_project uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'proposalId', tp.id,
           'bookingId', b.id,
           'personName', coalesce(person_name(b.worker_profile_id), b.invite_name, b.invite_email),
           'note', tp.note,
           'createdAt', tp.created_at,
           'terms', terms_values(tp.terms_set_id),
           'previous', job_previous_terms(tp.id))
         order by tp.created_at), '[]')
    from terms_proposals tp join bookings b on b.id = tp.booking_id
   where b.project_id = p_project and b.state = 'sent' and tp.state = 'open' and tp.side = 'worker'
     and can_manage_bookings_as(auth.uid(), b.hiring_org_id, b.project_id)
$$;

revoke execute on function job_token(text), is_job_worker(uuid, bookings), job_hiring_people(bookings),
  job_previous_terms(uuid), job_view(bookings, uuid), job_stage(bookings) from public, anon, authenticated;
revoke execute on function get_job_by_token(text, uuid), respond_to_booking(uuid, text, uuid, text, text),
  propose_job_terms(uuid, uuid, jsonb, uuid, text), respond_job_terms(uuid, uuid, text) from public, anon, authenticated;
grant execute on function get_job_by_token(text, uuid), respond_to_booking(uuid, text, uuid, text, text),
  propose_job_terms(uuid, uuid, jsonb, uuid, text), respond_job_terms(uuid, uuid, text) to service_role;
revoke execute on function my_jobs(uuid), job_detail(uuid), post_booking_message(uuid, text), job_proposals(uuid)
  from public, anon;
grant execute on function my_jobs(uuid), job_detail(uuid), post_booking_message(uuid, text), job_proposals(uuid)
  to authenticated;

-- Messages go only through post_booking_message, so the other side always hears of it.
revoke insert, update, delete on booking_messages from authenticated;
