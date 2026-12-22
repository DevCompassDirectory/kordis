-- 2.5 De vaste afspraak (E12, F9, D5; DATABASE 5.9, ARCHITECTUUR 3.66). Both sides propose, counter,
-- accept or decline until they have the same standing; then the agreement waits for both signatures,
-- which come with step 2.12. A set of terms never changes: every proposal is a new row in terms_sets.
-- Everything goes through these functions, called by the edge functions with the actor; the browser only
-- reads, through connection_agreements and connection_agreement_states.

-- The side a person acts for in a relation: owner or planner of the company, or the zzp'er himself.
create or replace function connection_side_of(p_actor uuid, c connections)
returns text language sql stable security definer set search_path = public as $$
  select case
    when c.hiring_org_id is not null and exists (
           select 1 from org_members m where m.org_id = c.hiring_org_id and m.profile_id = p_actor
              and m.is_active and m.role in ('owner', 'planner')) then 'hiring_org'
    when c.worker_org_id is not null and exists (
           select 1 from org_members m where m.org_id = c.worker_org_id and m.profile_id = p_actor
              and m.is_active and m.role = 'owner') then 'worker'
  end
$$;

-- Who hears from a side: the owners and planners of the company, or the zzp'er.
create or replace function connection_side_people(c connections, p_side text)
returns table (profile_id uuid, org_id uuid, email text)
language sql stable security definer set search_path = public as $$
  select m.profile_id, m.org_id, p.email from org_members m join profiles p on p.id = m.profile_id
   where p_side = 'hiring_org' and m.org_id = c.hiring_org_id and m.is_active and m.role in ('owner', 'planner')
  union
  select m.profile_id, m.org_id, p.email from org_members m join profiles p on p.id = m.profile_id
   where p_side = 'worker' and m.org_id = c.worker_org_id and m.is_active and m.role = 'owner'
$$;

-- The values of a set, without who made it: what a form shows and what TermsChanges compares.
create or replace function terms_values(target uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select to_jsonb(t) - 'id' - 'authored_by_org_id' - 'authored_by' - 'own_terms_id' - 'created_at'
    from terms_sets t where t.id = target
$$;

-- A new set from values. Null when the values do not make a set (DATABASE 5.9). A standing agreement is a
-- price per hour or per day: a fixed amount belongs to a job.
create or replace function insert_agreement_terms(p_org uuid, p_actor uuid, p_terms jsonb)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  r terms_sets;
  ts uuid;
  allowed text[] := array['rate_cents', 'rate_unit', 'hours_per_day',
    'surcharge_night_pct', 'surcharge_night_cents', 'surcharge_night_unit',
    'surcharge_weekend_pct', 'surcharge_weekend_cents', 'surcharge_weekend_unit',
    'surcharge_holiday_pct', 'surcharge_holiday_cents', 'surcharge_holiday_unit',
    'travel_time_own_minutes', 'travel_time_paid_pct', 'travel_cost_kind', 'travel_cost_cents_per_km',
    'lodging', 'meal_breakfast', 'meal_lunch', 'meal_dinner', 'cancellation', 'payment_term_days', 'note'];
begin
  if p_terms is null or jsonb_typeof(p_terms) <> 'object'
     or exists (select 1 from jsonb_object_keys(p_terms) k where k <> all (allowed)) then
    return null;
  end if;
  begin
    r := jsonb_populate_record(null::terms_sets, p_terms);
    if r.rate_unit is distinct from 'hour' and r.rate_unit is distinct from 'day' then return null; end if;
    insert into terms_sets (authored_by_org_id, authored_by, rate_cents, rate_unit, hours_per_day,
      surcharge_night_pct, surcharge_night_cents, surcharge_night_unit,
      surcharge_weekend_pct, surcharge_weekend_cents, surcharge_weekend_unit,
      surcharge_holiday_pct, surcharge_holiday_cents, surcharge_holiday_unit,
      travel_time_own_minutes, travel_time_paid_pct, travel_cost_kind, travel_cost_cents_per_km,
      lodging, meal_breakfast, meal_lunch, meal_dinner, cancellation, payment_term_days, note)
    values (p_org, p_actor, r.rate_cents, r.rate_unit, case when r.rate_unit = 'day' then r.hours_per_day end,
      r.surcharge_night_pct, r.surcharge_night_cents, r.surcharge_night_unit,
      r.surcharge_weekend_pct, r.surcharge_weekend_cents, r.surcharge_weekend_unit,
      r.surcharge_holiday_pct, r.surcharge_holiday_cents, r.surcharge_holiday_unit,
      r.travel_time_own_minutes, r.travel_time_paid_pct, coalesce(r.travel_cost_kind, 'none'), r.travel_cost_cents_per_km,
      coalesce(r.lodging, 'none'), coalesce(r.meal_breakfast, false), coalesce(r.meal_lunch, false), coalesce(r.meal_dinner, false),
      nullif(trim(coalesce(r.cancellation, '')), ''), r.payment_term_days, nullif(trim(coalesce(r.note, '')), ''))
    returning id into ts;
  exception when check_violation or not_null_violation or data_exception then
    return null;
  end;
  return ts;
end $$;

-- Voorstellen (E12 4, F9 4). Three ways:
--   a new agreement on a relation (p_agreement null), also a replacement of a signed one (p_supersedes);
--   a counter to the open proposal of the other side (p_agreement);
--   at the invitation (the relation is still invited): only the side that invites, only the first.
-- The values come from p_terms, or for the zzp'er from one of his own sets (p_own_terms), copied, so that
-- changing his own set later changes nothing here. Gives who must hear of it.
create or replace function propose_standing_terms(
  p_actor uuid, p_connection uuid, p_agreement uuid, p_name text, p_effective_from date,
  p_terms jsonb, p_own_terms uuid default null, p_supersedes uuid default null, p_note text default null,
  out code text, out agreement_id uuid, out proposal_id uuid, out side text, out sender_name text,
  out sender_org text, out recipients jsonb, out connection_id uuid, out recipient_side text
)
language plpgsql security definer set search_path = public as $$
declare
  c connections;
  s standing_agreements;
  open_p terms_proposals;
  values_in jsonb := p_terms;
  set_name text := trim(coalesce(p_name, ''));
  author_org uuid;
  ts uuid;
begin
  if p_agreement is not null then
    select * into s from standing_agreements where id = p_agreement for update;
    if s.id is null then code := 'not_found'; return; end if;
    select * into c from connections where id = s.connection_id;
  else
    select * into c from connections where id = p_connection;
  end if;
  if c.id is null then code := 'not_found'; return; end if;
  side := connection_side_of(p_actor, c);
  if side is null then code := 'not_found'; return; end if;

  if c.state = 'invited' then
    if side <> c.initiated_by_side or p_agreement is not null or p_supersedes is not null
       or exists (select 1 from standing_agreements x where x.connection_id = c.id) then
      code := 'not_allowed'; return;
    end if;
  elsif c.state <> 'active' then
    code := 'not_allowed'; return;
  end if;

  if p_own_terms is not null then
    if side <> 'worker' or p_terms is not null then code := 'invalid'; return; end if;
    select terms_values(o.terms_set_id) into values_in from own_terms o
     where o.id = p_own_terms and o.org_id = c.worker_org_id and o.archived_at is null;
    if values_in is null then code := 'not_found'; return; end if;
  end if;

  if p_agreement is not null then
    -- A counter: only to an open proposal of the other side. Name and date may change with it.
    select * into open_p from terms_proposals
     where standing_agreement_id = s.id and state = 'open' order by created_at desc limit 1 for update;
    if s.state <> 'proposed' or open_p.id is null or open_p.side = side or p_supersedes is not null then
      code := 'conflict'; return;
    end if;
  else
    if p_supersedes is not null and not exists (
         select 1 from standing_agreements x where x.id = p_supersedes and x.connection_id = c.id and x.state = 'signed') then
      code := 'not_found'; return;
    end if;
  end if;

  if p_agreement is null and (set_name = '' or length(set_name) > 80) then code := 'invalid'; return; end if;
  if set_name <> '' and length(set_name) > 80 then code := 'invalid'; return; end if;
  if p_effective_from is null and p_agreement is null then code := 'invalid'; return; end if;
  if p_effective_from is not null and p_effective_from < current_date
     and (p_agreement is null or p_effective_from is distinct from s.effective_from) then
    code := 'invalid'; return;
  end if;
  if length(coalesce(p_note, '')) > 2000 then code := 'invalid'; return; end if;

  author_org := case when side = 'hiring_org' then c.hiring_org_id else c.worker_org_id end;
  ts := insert_agreement_terms(author_org, p_actor, values_in);
  if ts is null then code := 'invalid'; return; end if;

  perform set_config('kordis.actor_id', p_actor::text, true);
  if p_agreement is null then
    insert into standing_agreements (connection_id, name, terms_set_id, state, effective_from, supersedes_id, created_by)
    values (c.id, set_name, ts, 'proposed', p_effective_from, p_supersedes, p_actor)
    returning * into s;
  else
    update terms_proposals set state = 'countered', responded_by = p_actor, responded_at = now() where id = open_p.id;
    update standing_agreements
       set terms_set_id = ts,
           name = case when set_name = '' then name else set_name end,
           effective_from = coalesce(p_effective_from, effective_from),
           updated_at = now()
     where id = s.id
    returning * into s;
  end if;
  insert into terms_proposals (standing_agreement_id, terms_set_id, side, proposed_by, note)
  values (s.id, ts, side, p_actor, nullif(trim(coalesce(p_note, '')), ''))
  returning id into proposal_id;

  insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
  select r.profile_id, r.org_id, 'terms_proposed', 'standing_agreements', s.id
    from connection_side_people(c, case when side = 'hiring_org' then 'worker' else 'hiring_org' end) r;
  select coalesce(jsonb_agg(r.email), '[]') into recipients
    from connection_side_people(c, case when side = 'hiring_org' then 'worker' else 'hiring_org' end) r;

  code := 'ok';
  agreement_id := s.id;
  connection_id := c.id;
  recipient_side := case when side = 'hiring_org' then 'worker' else 'hiring_org' end;
  sender_name := person_name(p_actor);
  sender_org := org_display_name(author_org);
end $$;

-- Antwoorden (E12 4, F9 4): akkoord or afwijzen, by the other side than the one who proposed. Akkoord
-- means both have the same: the agreement waits for both signatures, with this set and this date
-- (ARCHITECTUUR 3.66). Afwijzen stops it: a new try is a new agreement.
create or replace function respond_standing_terms(
  p_actor uuid, p_proposal uuid, p_action text,
  out code text, out agreement_id uuid, out side text, out responder_name text, out recipients jsonb,
  out connection_id uuid, out recipient_side text
)
language plpgsql security definer set search_path = public as $$
declare
  p terms_proposals;
  s standing_agreements;
  c connections;
begin
  if p_action not in ('accept', 'decline') then code := 'invalid'; return; end if;
  select * into p from terms_proposals where id = p_proposal for update;
  if p.id is null or p.standing_agreement_id is null then code := 'not_found'; return; end if;
  select * into s from standing_agreements where id = p.standing_agreement_id for update;
  select * into c from connections where id = s.connection_id;
  side := connection_side_of(p_actor, c);
  if side is null then code := 'not_found'; return; end if;
  if p.state <> 'open' or s.state <> 'proposed' or side = p.side or c.state <> 'active' then
    code := 'conflict'; return;
  end if;

  perform set_config('kordis.actor_id', p_actor::text, true);
  if p_action = 'accept' then
    update terms_proposals set state = 'accepted', responded_by = p_actor, responded_at = now() where id = p.id;
    update standing_agreements set state = 'awaiting_signature', terms_set_id = p.terms_set_id, updated_at = now()
     where id = s.id;
  else
    update terms_proposals set state = 'declined', responded_by = p_actor, responded_at = now() where id = p.id;
    update standing_agreements set state = 'ended', ended_at = now(), ended_reason = 'declined', updated_at = now()
     where id = s.id;
  end if;

  insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
  select r.profile_id, r.org_id, case when p_action = 'accept' then 'terms_agreed' else 'terms_declined' end,
         'standing_agreements', s.id
    from connection_side_people(c, p.side) r;
  -- Only akkoord sends a mail (TEKSTEN-MAILS); afwijzen is a notification.
  select coalesce(jsonb_agg(r.email), '[]') into recipients from connection_side_people(c, p.side) r;
  code := 'ok';
  agreement_id := s.id;
  connection_id := c.id;
  recipient_side := p.side;
  responder_name := person_name(p_actor);
end $$;

-- Beeindigen (E12 4, F9 4): by either side, for new jobs. Jobs that ran under it keep it: they point to
-- the set, which stays. Open proposals are withdrawn.
create or replace function end_standing_agreement(
  p_actor uuid, p_agreement uuid,
  out code text, out side text, out actor_name text, out actor_org text, out recipients jsonb,
  out connection_id uuid, out recipient_side text
)
language plpgsql security definer set search_path = public as $$
declare
  s standing_agreements;
  c connections;
begin
  select * into s from standing_agreements where id = p_agreement for update;
  if s.id is null then code := 'not_found'; return; end if;
  select * into c from connections where id = s.connection_id;
  side := connection_side_of(p_actor, c);
  if side is null then code := 'not_found'; return; end if;
  if s.state = 'ended' then code := 'conflict'; return; end if;

  perform set_config('kordis.actor_id', p_actor::text, true);
  update terms_proposals set state = 'withdrawn', responded_by = p_actor, responded_at = now()
   where standing_agreement_id = s.id and state = 'open';
  update standing_agreements set state = 'ended', ended_at = now(), ended_reason = 'ended', updated_at = now()
   where id = s.id;
  insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
  select r.profile_id, r.org_id, 'standing_ended', 'standing_agreements', s.id
    from connection_side_people(c, case when side = 'hiring_org' then 'worker' else 'hiring_org' end) r;
  select coalesce(jsonb_agg(r.email), '[]') into recipients
    from connection_side_people(c, case when side = 'hiring_org' then 'worker' else 'hiring_org' end) r;
  code := 'ok';
  connection_id := c.id;
  recipient_side := case when side = 'hiring_org' then 'worker' else 'hiring_org' end;
  actor_name := person_name(p_actor);
  actor_org := org_display_name(case when side = 'hiring_org' then c.hiring_org_id else c.worker_org_id end);
end $$;

-- The agreements of a relation, for both sides (E12 2 and 3, F9 2 and 3). A project lead gets none: the
-- prices of the network are not his (E12 7). Per agreement what is on the table, and the open proposal
-- with the set before it, so that TermsChanges shows what changed. `mine` says whether you may answer.
create or replace function connection_agreements(p_connection uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  c connections;
  me text;
begin
  select * into c from connections where id = p_connection;
  if c.id is null or not can_read_connection(c.id) then return '[]'::jsonb; end if;
  me := connection_side_of(auth.uid(), c);
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', s.id, 'name', s.name, 'state', s.state, 'effective_from', s.effective_from,
      'signed_at', s.signed_at, 'ended_at', s.ended_at, 'ended_reason', s.ended_reason,
      'supersedes_name', (select x.name from standing_agreements x where x.id = s.supersedes_id),
      'created_at', s.created_at,
      'terms', terms_values(s.terms_set_id),
      'proposal', (
        select jsonb_build_object(
          'id', p.id, 'side', p.side, 'proposed_by', person_name(p.proposed_by), 'proposed_at', p.created_at,
          'note', p.note, 'mine', me is not null and me <> p.side,
          'terms', terms_values(p.terms_set_id),
          'before', (select terms_values(q.terms_set_id) from terms_proposals q
                      where q.standing_agreement_id = s.id and q.created_at < p.created_at
                      order by q.created_at desc limit 1))
          from terms_proposals p
         where p.standing_agreement_id = s.id and p.state = 'open'
         order by p.created_at desc limit 1),
      'proposals', (select count(*) from terms_proposals p where p.standing_agreement_id = s.id))
      order by case s.state when 'ended' then 1 else 0 end, s.name, s.created_at)
      from standing_agreements s where s.connection_id = c.id), '[]'::jsonb);
end $$;

-- The standing of the agreements per relation, for the lists of E10 and F9: none, talking (a proposal
-- lies open), awaiting signatures, signed. Most advanced wins.
create or replace function connection_agreement_states(p_org uuid)
returns table (connection_id uuid, agreement_state text, agreements integer)
language sql stable security definer set search_path = public as $$
  select c.id,
         case when bool_or(s.state = 'signed') then 'signed'
              when bool_or(s.state = 'awaiting_signature') then 'awaiting_signature'
              when bool_or(s.state = 'proposed') then 'proposed'
              else 'none' end,
         count(s.id) filter (where s.state <> 'ended')::int
    from connections c
    left join standing_agreements s on s.connection_id = c.id
   where (c.hiring_org_id = p_org and has_org_role(p_org, array['owner','planner']::org_role[]))
      or (c.worker_org_id = p_org and has_org_role(p_org, array['owner']::org_role[]))
   group by c.id
$$;

-- The first proposal at an invitation, for D5: what the sender offers. By the token of the invitation;
-- get-intro-by-token shows it only while the link is good.
create or replace function intro_terms(p_token_hash text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('agreementId', s.id, 'proposalId', p.id, 'name', s.name,
                            'effectiveFrom', s.effective_from, 'terms', terms_values(p.terms_set_id))
    from access_tokens t
    join standing_agreements s on s.connection_id = t.subject_id and s.state = 'proposed'
    join terms_proposals p on p.standing_agreement_id = s.id and p.state = 'open'
   where t.token_hash = p_token_hash and t.purpose = 'intro_invite'
   order by s.created_at limit 1
$$;

revoke execute on function connection_side_of(uuid, connections) from public, anon, authenticated;
revoke execute on function connection_side_people(connections, text) from public, anon, authenticated;
revoke execute on function terms_values(uuid) from public, anon, authenticated;
revoke execute on function insert_agreement_terms(uuid, uuid, jsonb) from public, anon, authenticated;
revoke execute on function propose_standing_terms(uuid, uuid, uuid, text, date, jsonb, uuid, uuid, text) from public, anon, authenticated;
revoke execute on function respond_standing_terms(uuid, uuid, text) from public, anon, authenticated;
revoke execute on function end_standing_agreement(uuid, uuid) from public, anon, authenticated;
revoke execute on function intro_terms(text) from public, anon, authenticated;
revoke execute on function connection_agreements(uuid) from public, anon;
revoke execute on function connection_agreement_states(uuid) from public, anon;
grant execute on function propose_standing_terms(uuid, uuid, uuid, text, date, jsonb, uuid, uuid, text) to service_role;
grant execute on function respond_standing_terms(uuid, uuid, text) to service_role;
grant execute on function end_standing_agreement(uuid, uuid) to service_role;
grant execute on function intro_terms(text) to service_role;
grant execute on function connection_agreements(uuid) to authenticated;
grant execute on function connection_agreement_states(uuid) to authenticated;
