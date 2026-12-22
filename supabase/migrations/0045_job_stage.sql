-- 2.7 The stand of a job: a counter of the company waits on the zzp'er (F3 8, D2 5, ARCHITECTUUR 3.68). And the legal
-- limit at the price comes with the job.
create or replace function job_stage(b bookings)
returns text language sql stable security definer set search_path = public as $$
  select case
    when b.state = 'declined' then 'declined'
    when b.state = 'cancelled' then 'cancelled'
    when b.state = 'sent' and exists (select 1 from terms_proposals tp
                                       where tp.booking_id = b.id and tp.state = 'open' and tp.side = 'worker') then 'waiting_company'
    when b.state = 'sent' and exists (select 1 from terms_proposals tp
                                       where tp.booking_id = b.id and tp.state = 'open' and tp.side = 'hiring_org')
                          and exists (select 1 from terms_proposals w where w.booking_id = b.id and w.side = 'worker') then 'proposal_back'
    when b.state = 'sent' then 'waiting_answer'
    when booking_missing_required(b.id) > 0 then 'certificate_missing'
    when not exists (select 1 from profile_intakes i where i.profile_id = b.worker_profile_id and i.valid_until >= b.starts_on)
      then 'intake_needed'
    else 'complete' end
$$;
revoke execute on function job_stage(bookings) from public, anon, authenticated;

-- The legal limit at the price, for the first day of the job (D2 3.6, 5.7). D2 is open without an account,
-- so the job brings it along; legal_thresholds itself stays for who is signed in.
create or replace function job_threshold(p_day date)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('cents', t.amount_cents, 'version', t.version, 'sourceUrl', t.source_url,
                            'sourceNote', t.source_note, 'lastCheckedAt', t.last_checked_at)
    from legal_thresholds t
   where t.key = 'employment_presumption' and t.valid_from <= p_day and (t.valid_until is null or t.valid_until >= p_day)
   order by t.valid_from desc limit 1
$$;
revoke execute on function job_threshold(date) from public, anon, authenticated;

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
                              'bookingId', case when is_job_worker(p_user, b) then b.id end,
                              'usedAt', t.used_at,
                              'inviterName', person_name(t.created_by));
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
    'job', job_view(b, worker) || jsonb_build_object('threshold', job_threshold(b.starts_on))
  );
end $$;
revoke execute on function get_job_by_token(text, uuid) from public, anon, authenticated;
grant execute on function get_job_by_token(text, uuid) to service_role;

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
    'stage', job_stage(b),
    'messages', (select coalesce(jsonb_agg(jsonb_build_object(
                   'id', m.id, 'body', m.body, 'createdAt', m.created_at, 'mine', m.sender_profile_id = me,
                   'senderName', person_name(m.sender_profile_id)) order by m.created_at), '[]')
                   from booking_messages m where m.booking_id = b.id));
end $$;
