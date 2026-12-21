-- 1.4 Mijn voorwaarden (F6, ARCHITECTUUR 3.60). A sole trader keeps his own price and terms in sets,
-- each with a name. A set of terms is never changed: saving makes a new version, and own_terms points
-- to the newest. Every version knows which set it belongs to, so that removing a set can see whether any
-- version was ever offered or agreed. Saving and removing go through a function; the browser reads
-- own_terms but no longer writes it.

alter table terms_sets
  add column own_terms_id uuid references own_terms(id) on delete set null deferrable initially deferred;
create index on terms_sets (own_terms_id) where own_terms_id is not null;

drop policy if exists own_terms_own on own_terms;
create policy own_terms_select on own_terms
  for select using (has_org_role(org_id, array['owner']::org_role[]));
revoke insert, update, delete on own_terms from authenticated;

-- A version of an own set is made only by save_own_terms: the browser cannot tie a set of its own to
-- someone else's own terms.
drop policy if exists terms_sets_insert on terms_sets;
create policy terms_sets_insert on terms_sets
  for insert with check (
    authored_by = auth.uid()
    and own_terms_id is null
    and has_org_role(authored_by_org_id, array['owner','planner','project_lead']::org_role[])
  );

-- Whether a set of terms is used anywhere outside the own terms: in a job, a standing agreement, a
-- proposal or an answer to an inquiry.
create or replace function terms_set_in_use(target uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from bookings b where b.terms_set_id = target)
      or exists (select 1 from standing_agreements s where s.terms_set_id = target)
      or exists (select 1 from terms_proposals p where p.terms_set_id = target)
      or exists (select 1 from inquiry_responses r where r.proposed_terms_set_id = target)
$$;
revoke execute on function terms_set_in_use(uuid) from public, anon, authenticated;

create or replace function save_own_terms(p_org uuid, p_own_terms uuid, p_name text, p_terms jsonb)
returns table (outcome text, own_terms_id uuid, terms_set_id uuid)
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  set_name text := trim(coalesce(p_name, ''));
  r terms_sets;
  ot uuid := p_own_terms;
  ts uuid;
  allowed text[] := array['rate_cents', 'rate_unit', 'hours_per_day',
    'surcharge_night_pct', 'surcharge_night_cents', 'surcharge_night_unit',
    'surcharge_weekend_pct', 'surcharge_weekend_cents', 'surcharge_weekend_unit',
    'surcharge_holiday_pct', 'surcharge_holiday_cents', 'surcharge_holiday_unit',
    'travel_time_own_minutes', 'travel_time_paid_pct', 'travel_cost_kind', 'travel_cost_cents_per_km',
    'lodging', 'meal_breakfast', 'meal_lunch', 'meal_dinner', 'cancellation', 'payment_term_days', 'note'];
begin
  -- Only the owner of a sole trader has own terms (F6 7).
  if me is null or p_org is null or not has_org_role(p_org, array['owner']::org_role[])
     or not exists (select 1 from organizations o where o.id = p_org and o.kind = 'sole_trader') then
    return query select 'not_allowed'::text, null::uuid, null::uuid; return;
  end if;
  if ot is not null and not exists (select 1 from own_terms o where o.id = ot and o.org_id = p_org and o.archived_at is null) then
    return query select 'not_allowed'::text, null::uuid, null::uuid; return;
  end if;
  if set_name = '' or length(set_name) > 80 or p_terms is null or jsonb_typeof(p_terms) <> 'object'
     or exists (select 1 from jsonb_object_keys(p_terms) k where k <> all (allowed)) then
    return query select 'invalid'::text, null::uuid, null::uuid; return;
  end if;
  begin
    r := jsonb_populate_record(null::terms_sets, p_terms);
    -- Own terms are a price per hour or per day; a fixed amount belongs to a job (ARCHITECTUUR 3.60).
    if r.rate_unit is distinct from 'hour' and r.rate_unit is distinct from 'day' then
      return query select 'invalid'::text, null::uuid, null::uuid; return;
    end if;
    if ot is null then ot := gen_random_uuid(); end if;
    insert into terms_sets (authored_by_org_id, authored_by, own_terms_id, rate_cents, rate_unit, hours_per_day,
      surcharge_night_pct, surcharge_night_cents, surcharge_night_unit,
      surcharge_weekend_pct, surcharge_weekend_cents, surcharge_weekend_unit,
      surcharge_holiday_pct, surcharge_holiday_cents, surcharge_holiday_unit,
      travel_time_own_minutes, travel_time_paid_pct, travel_cost_kind, travel_cost_cents_per_km,
      lodging, meal_breakfast, meal_lunch, meal_dinner, cancellation, payment_term_days, note)
    values (p_org, me, ot, r.rate_cents, r.rate_unit, case when r.rate_unit = 'day' then r.hours_per_day end,
      r.surcharge_night_pct, r.surcharge_night_cents, r.surcharge_night_unit,
      r.surcharge_weekend_pct, r.surcharge_weekend_cents, r.surcharge_weekend_unit,
      r.surcharge_holiday_pct, r.surcharge_holiday_cents, r.surcharge_holiday_unit,
      r.travel_time_own_minutes, r.travel_time_paid_pct, coalesce(r.travel_cost_kind, 'none'), r.travel_cost_cents_per_km,
      coalesce(r.lodging, 'none'), coalesce(r.meal_breakfast, false), coalesce(r.meal_lunch, false), coalesce(r.meal_dinner, false),
      nullif(trim(coalesce(r.cancellation, '')), ''), r.payment_term_days, nullif(trim(coalesce(r.note, '')), ''))
    returning id into ts;
  exception when check_violation or not_null_violation or data_exception then
    return query select 'invalid'::text, null::uuid, null::uuid; return;
  end;
  if p_own_terms is null then
    insert into own_terms (id, org_id, name, terms_set_id) values (ot, p_org, set_name, ts);
  else
    update own_terms set name = set_name, terms_set_id = ts, updated_at = now() where id = ot;
  end if;
  return query select 'ok'::text, ot, ts;
end $$;

-- A set that was never offered disappears with all its versions. One that was goes to the archive and
-- stays, because what was offered or agreed points to it (F6 4).
create or replace function remove_own_terms(p_own_terms uuid)
returns text language plpgsql security definer set search_path = public as $$
declare
  o own_terms;
  versions uuid[];
begin
  select * into o from own_terms where id = p_own_terms;
  if not found or o.archived_at is not null or auth.uid() is null
     or not has_org_role(o.org_id, array['owner']::org_role[]) then
    return 'not_allowed';
  end if;
  select array_agg(t.id) into versions from terms_sets t where t.own_terms_id = o.id or t.id = o.terms_set_id;
  if exists (select 1 from unnest(versions) v where terms_set_in_use(v)) then
    update own_terms set archived_at = now(), updated_at = now() where id = o.id;
    return 'archived';
  end if;
  delete from own_terms where id = o.id;
  delete from terms_sets where id = any (versions);
  return 'deleted';
end $$;

revoke execute on function save_own_terms(uuid, uuid, text, jsonb) from public, anon;
revoke execute on function remove_own_terms(uuid) from public, anon;
grant execute on function save_own_terms(uuid, uuid, text, jsonb) to authenticated;
grant execute on function remove_own_terms(uuid) to authenticated;
