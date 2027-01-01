-- O.54 Kosten, without the travel (ARCHITECTUUR 3.203).
-- 1. public_holidays: the Dutch holidays from 2026 to 2032, for the surcharge Feestdag.
-- 2. app_settings: when the evening and the night start and end, in hours.
-- 3. terms_surcharges: the surcharges of a set of terms in the shape crew_requests.surcharges has.
-- 4. cost_days: a row per person and day on a project, with the hours and the surcharges in cents. Only the
--    functions below read it.
-- 5. project_costs: what the tab Kosten shows, only for owner and planner. project_cost_totals: the raming and
--    the budget per project, for Projecten.
-- A place counts as soon as someone stands on it, voorlopig too. A price comes only from an agreement: the job's
-- terms, the price of the crew request, the internal rate of an employee. No price: the place does not count.

-- 1. The holidays.
create table public_holidays (
  day          date not null,
  country_code text not null default 'NL' check (country_code ~ '^[A-Z]{2}$'),
  name         text not null check (length(name) between 1 and 80),
  primary key (country_code, day)
);
alter table public_holidays enable row level security;
create policy public_holidays_read on public_holidays for select to authenticated using (true);

insert into public_holidays (day, name)
select x.day, x.name
  from (values (date '2026-04-05'), (date '2027-03-28'), (date '2028-04-16'), (date '2029-04-01'),
               (date '2030-04-21'), (date '2031-04-13'), (date '2032-03-28')) e(easter)
 cross join lateral (values
   (make_date(extract(year from e.easter)::int, 1, 1), 'Nieuwjaarsdag'),
   (e.easter, 'Eerste Paasdag'),
   (e.easter + 1, 'Tweede Paasdag'),
   (case when extract(isodow from make_date(extract(year from e.easter)::int, 4, 27)) = 7
         then make_date(extract(year from e.easter)::int, 4, 26)
         else make_date(extract(year from e.easter)::int, 4, 27) end, 'Koningsdag'),
   (make_date(extract(year from e.easter)::int, 5, 5), 'Bevrijdingsdag'),
   (e.easter + 39, 'Hemelvaartsdag'),
   (e.easter + 49, 'Eerste Pinksterdag'),
   (e.easter + 50, 'Tweede Pinksterdag'),
   (make_date(extract(year from e.easter)::int, 12, 25), 'Eerste Kerstdag'),
   (make_date(extract(year from e.easter)::int, 12, 26), 'Tweede Kerstdag')) x(day, name);

-- 2. Evening from 18:00, night from 00:00 to 06:00 (OMBOUWPLAN, open point 2).
insert into app_settings (key, value, description, min_value, max_value, editable) values
  ('surcharge_evening_from', '18', 'De toeslag Avond geldt vanaf dit uur tot middernacht', 12, 23, true),
  ('surcharge_night_from',   '0',  'De toeslag Nacht geldt vanaf dit uur', 0, 23, true),
  ('surcharge_night_until',  '6',  'De toeslag Nacht geldt tot dit uur', 1, 12, true);

-- 3. The surcharges of a set of terms, with the keys of crew_agreement_surcharges.
create function terms_surcharges(t terms_sets)
returns jsonb language sql immutable set search_path = public as $$
  select case when t.id is null then null else jsonb_strip_nulls(jsonb_build_object(
    'surcharge_evening_pct', t.surcharge_evening_pct, 'surcharge_evening_cents', t.surcharge_evening_cents,
    'surcharge_evening_unit', t.surcharge_evening_unit,
    'surcharge_night_pct', t.surcharge_night_pct, 'surcharge_night_cents', t.surcharge_night_cents,
    'surcharge_night_unit', t.surcharge_night_unit,
    'surcharge_weekend_pct', t.surcharge_weekend_pct, 'surcharge_weekend_cents', t.surcharge_weekend_cents,
    'surcharge_weekend_unit', t.surcharge_weekend_unit,
    'surcharge_holiday_pct', t.surcharge_holiday_pct, 'surcharge_holiday_cents', t.surcharge_holiday_cents,
    'surcharge_holiday_unit', t.surcharge_holiday_unit)) end
$$;
revoke execute on function terms_surcharges(terms_sets) from public, anon, authenticated;

-- 4. A row per person and day. The hours of a place are its own times, or those of the shift. A shift is cut at
-- the start of the evening and of the night and at midnight (local time); each piece is weekend, holiday, evening or
-- night. Per piece the highest surcharge per hour counts; surcharges do not add up. A surcharge per day counts once
-- per shift, instead of those per hour when it is higher (ARCHITECTUUR 3.203). An hourly price: hours times the
-- price. A day price: once per day. A fixed price: once, spread evenly over his days.
create function cost_days(p_project uuid)
returns table (
  person_key text, kind text, name text, group_key text, group_name text, via text,
  priced boolean, rate_cents integer, rate_unit text, hours_per_day numeric, surcharges jsonb,
  day date, shifts integer, minutes integer, hours_cents bigint, surcharge_cents bigint, kinds text[]
)
language sql stable security definer set search_path = public as $$
  with
  cfg as (
    select coalesce(setting_int('surcharge_evening_from'), 18) as ev,
           coalesce(setting_int('surcharge_night_from'), 0) as nf,
           coalesce(setting_int('surcharge_night_until'), 6) as nu),
  pj as (select p.id, coalesce(p.country_code, 'NL') as country from projects p where p.id = p_project),
  place as (
    select a.id, a.kind, s.day,
           coalesce(a.starts_at, s.starts_at) as t0, coalesce(a.ends_at, s.ends_at) as t1,
           b.id as booking_id, b.terms_set_id, pb.id as parent_id, pb.worker_profile_id as parent_profile,
           cs.id as slot_id, cs.rate_cents as slot_rate, cs.rate_unit as slot_unit, cs.hours_per_day as slot_hpd,
           cr.surcharges as slot_surcharges, cr.supplier_org_id,
           coalesce(cs.crew_member_id::text, cs.org_member_id::text, cs.booking_id::text, cs.id::text) as crew_person,
           a.org_member_id
      from shift_assignments a
      join shifts s on s.id = a.shift_id and s.removed_at is null and s.project_id = p_project
      left join bookings b on b.id = a.booking_id
      left join bookings pb on pb.id = b.parent_booking_id and b.crew_request_id is null
      left join crew_request_slots cs on cs.id = a.crew_request_slot_id
      left join crew_requests cr on cr.id = cs.crew_request_id
     where (assignment_occupies(a) or assignment_state(a) = 'signed_off')
       and (a.kind <> 'booking' or b.crew_request_id is null)),
  who as (
    select x.*,
           case x.kind when 'booking' then 'b:' || coalesce(x.booking_id::text, x.id::text)
                       when 'crew' then 'c:' || x.crew_person
                       else 'e:' || x.org_member_id::text end as person_key,
           case x.kind when 'booking' then case when x.parent_id is not null then 'b:' || x.parent_id::text end
                       when 'crew' then 's:' || x.supplier_org_id::text end as group_key,
           case x.kind when 'crew' then org_display_name(x.supplier_org_id)
                       when 'booking' then case when x.parent_id is not null then person_name(x.parent_profile) end end
             as group_name,
           case when x.kind = 'booking' and x.parent_id is not null then person_name(x.parent_profile) end as via,
           case x.kind when 'crew' then crew_assignment_name(x.slot_id)
                       else coalesce(person_name(assignment_profile(a)),
                                     (select b.invite_name from bookings b where b.id = x.booking_id)) end as name,
           t.rate_cents as t_rate, t.rate_unit as t_unit, t.hours_per_day as t_hpd, terms_surcharges(t) as t_surcharges,
           (select mr.rate_cents from member_rates mr
             where mr.org_member_id = x.org_member_id and mr.valid_from <= x.day
             order by mr.valid_from desc limit 1) as m_rate
      from place x
      join shift_assignments a on a.id = x.id
      left join terms_sets t on t.id = x.terms_set_id and x.kind = 'booking' and x.parent_id is null),
  priced as (
    select w.*,
           case w.kind when 'booking' then w.t_rate when 'crew' then w.slot_rate else w.m_rate end as rc,
           case w.kind when 'booking' then w.t_unit when 'crew' then w.slot_unit else 'hour' end as ru,
           case w.kind when 'booking' then w.t_hpd when 'crew' then w.slot_hpd end as hpd,
           case w.kind when 'booking' then w.t_surcharges when 'crew' then w.slot_surcharges end as sj
      from who w),
  -- The pieces of a place: cut points in local time (a timestamp without time zone, also on the nights the clock
  -- changes), back to moments for the length.
  cuts as (
    select pr.id, (pr.t0 at time zone 'Europe/Amsterdam') as lt from priced pr
    union
    select pr.id, (pr.t1 at time zone 'Europe/Amsterdam') from priced pr
    union
    select pr.id, c.lt
      from priced pr, cfg,
           generate_series(0, (pr.t1 at time zone 'Europe/Amsterdam')::date
                              - (pr.t0 at time zone 'Europe/Amsterdam')::date) n(n),
           unnest(array[0, cfg.ev, cfg.nf, cfg.nu, 24]) h(h),
           lateral (select ((pr.t0 at time zone 'Europe/Amsterdam')::date + n.n) + make_interval(hours => h.h) as lt) c
     where c.lt > (pr.t0 at time zone 'Europe/Amsterdam')
       and c.lt < (pr.t1 at time zone 'Europe/Amsterdam')),
  pieces as (
    select c.id, c.lt as a, lead(c.lt) over (partition by c.id order by c.lt) as b from cuts c),
  piece as (
    select pc.id, pc.a,
           extract(epoch from ((pc.b at time zone 'Europe/Amsterdam') - (pc.a at time zone 'Europe/Amsterdam'))) / 60.0
             as mins,
           (pc.a + (pc.b - pc.a) / 2) as mid
      from pieces pc where pc.b is not null and pc.b > pc.a),
  piece_kind as (
    select pe.id, pe.a, pe.mins, k.k
      from piece pe, cfg, pj,
           lateral (select extract(hour from pe.mid) * 60 + extract(minute from pe.mid) as tod) m,
           lateral unnest(array[
             case when extract(isodow from pe.mid) in (6, 7) then 'weekend' end,
             case when exists (select 1 from public_holidays ph where ph.country_code = pj.country and ph.day = pe.mid::date)
                  then 'holiday' end,
             case when (cfg.nf < cfg.nu and m.tod >= cfg.nf * 60 and m.tod < cfg.nu * 60)
                    or (cfg.nf >= cfg.nu and (m.tod >= cfg.nf * 60 or m.tod < cfg.nu * 60)) then 'night' end,
             case when m.tod >= cfg.ev * 60
                   and not ((cfg.nf < cfg.nu and m.tod >= cfg.nf * 60 and m.tod < cfg.nu * 60)
                            or (cfg.nf >= cfg.nu and (m.tod >= cfg.nf * 60 or m.tod < cfg.nu * 60))) then 'evening' end
           ]) k(k)
     where k.k is not null),
  -- What a surcharge gives on a piece, per hour: a percentage of the price per hour, or an amount per hour.
  piece_amount as (
    select pk.id, pk.a, pk.mins, pk.k,
           case when (pr.sj ->> ('surcharge_' || pk.k || '_pct')) is not null and pr.ru in ('hour', 'day') then
                  pk.mins / 60.0 * (case when pr.ru = 'day' then pr.rc / pr.hpd else pr.rc end)
                  * ((pr.sj ->> ('surcharge_' || pk.k || '_pct'))::numeric - 100) / 100
                when pr.sj ->> ('surcharge_' || pk.k || '_unit') = 'hour' then
                  pk.mins / 60.0 * (pr.sj ->> ('surcharge_' || pk.k || '_cents'))::numeric
           end as amount,
           case when pr.sj ->> ('surcharge_' || pk.k || '_unit') = 'day'
                then (pr.sj ->> ('surcharge_' || pk.k || '_cents'))::numeric end as day_amount
      from piece_kind pk join priced pr on pr.id = pk.id
     where pr.rc is not null and pr.sj is not null),
  hourly as (
    select x.id, sum(x.amount) as amount, array_agg(distinct x.k) as kinds
      from (select distinct on (pa.id, pa.a) pa.id, pa.amount, pa.k
              from piece_amount pa where pa.amount > 0
             order by pa.id, pa.a, pa.amount desc, pa.k) x
     group by x.id),
  daily as (
    select distinct on (pa.id) pa.id, pa.day_amount, pa.k
      from piece_amount pa where pa.day_amount > 0
     order by pa.id, pa.day_amount desc, pa.k),
  place_cost as (
    select pr.*,
           (extract(epoch from (pr.t1 - pr.t0)) / 60)::integer as mins,
           case when pr.rc is not null and pr.ru = 'hour' then extract(epoch from (pr.t1 - pr.t0)) / 3600.0 * pr.rc end
             as hour_cost,
           case when pr.rc is null then 0
                when coalesce(dl.day_amount, 0) > coalesce(hr.amount, 0) then dl.day_amount
                else coalesce(hr.amount, 0) end as sur,
           case when pr.rc is null then '{}'::text[]
                when coalesce(dl.day_amount, 0) > coalesce(hr.amount, 0) then array[dl.k]
                else coalesce(hr.kinds, '{}') end as sur_kinds
      from priced pr
      left join hourly hr on hr.id = pr.id
      left join daily dl on dl.id = pr.id),
  -- Per person and day, from the price of each place: a crew member can have another role, and so another price,
  -- on another day. An hourly price per place; a day price once per day (the highest of that day); a fixed price
  -- spread over the days with a fixed price, the rest of the cents on the last day.
  person_days as (
    select pc.person_key, pc.day, count(*) as n, sum(pc.mins) as mins, sum(pc.sur) as sur,
           coalesce(sum(pc.hour_cost), 0) as hour_cost,
           max(pc.rc) filter (where pc.ru = 'day') as day_price,
           max(pc.rc) filter (where pc.ru = 'fixed') as fixed_price,
           array(select distinct k.k from place_cost p2, unnest(p2.sur_kinds) k(k)
                  where p2.person_key = pc.person_key and p2.day = pc.day order by 1) as kinds
      from place_cost pc
     group by pc.person_key, pc.day),
  fixed_days as (
    select f.person_key, f.day,
           case when f.rn = f.nd then f.price - (f.nd - 1) * floor(f.price / f.nd) else floor(f.price / f.nd) end
             as amount
      from (select pd.person_key, pd.day, max(pd.fixed_price) over (partition by pd.person_key)::numeric as price,
                   row_number() over (partition by pd.person_key order by pd.day) as rn,
                   count(*) over (partition by pd.person_key) as nd
              from person_days pd where pd.fixed_price is not null) f),
  person as (
    select distinct on (pc.person_key) pc.person_key, pc.kind, pc.name, pc.group_key, pc.group_name, pc.via,
           pc.rc, pc.ru, pc.hpd, pc.sj
      from place_cost pc
     order by pc.person_key, pc.rc is null, pc.day)
  select pe.person_key, pe.kind, pe.name, pe.group_key, pe.group_name, pe.via,
         pe.rc is not null, pe.rc, pe.ru, pe.hpd, pe.sj,
         pd.day, pd.n::integer, pd.mins::integer,
         (round(pd.hour_cost) + coalesce(pd.day_price, 0) + coalesce(fd.amount, 0))::bigint,
         round(pd.sur)::bigint,
         pd.kinds
    from person pe join person_days pd on pd.person_key = pe.person_key
    left join fixed_days fd on fd.person_key = pd.person_key and fd.day = pd.day
$$;
revoke execute on function cost_days(uuid) from public, anon, authenticated;

-- The places of a project: how many are needed, how many are taken.
create function cost_places(p_project uuid, out total integer, out open integer)
language sql stable security definer set search_path = public as $$
  select coalesce(sum(sn.headcount), 0)::integer,
         coalesce(sum(greatest(sn.headcount - (select count(*) from shift_assignments a
                                                where a.shift_id = s.id and a.project_role_id = sn.project_role_id
                                                  and (assignment_occupies(a) or assignment_state(a) = 'signed_off')), 0)), 0)::integer
    from shifts s join shift_needs sn on sn.shift_id = s.id
   where s.project_id = p_project and s.removed_at is null
$$;
revoke execute on function cost_places(uuid) from public, anon, authenticated;

-- 5. The tab Kosten. Only owner and planner; a project lead or an employee gets null. The internal rate of an
-- employee only the owner sees; for the planner it counts, without the amount.
create function project_costs(p_project uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  p projects;
  owner boolean;
  pl record;
begin
  select * into p from projects where id = p_project;
  if not found or not is_project_admin(p_project) then return null; end if;
  owner := has_org_role(p.org_id, array['owner']::org_role[]);
  select * into pl from cost_places(p_project);
  return (
    with c as (select * from cost_days(p_project)),
    t as (select coalesce(sum(c.hours_cents + c.surcharge_cents), 0) as total, coalesce(sum(c.shifts), 0) as places
            from c where c.priced),
    m as (select t.total, case when t.places > 0 then t.total / t.places end as mean from t)
    select jsonb_build_object(
      'budgetCents', (select bu.amount_cents from project_budgets bu where bu.project_id = p.id),
      'times', jsonb_build_object('eveningFrom', coalesce(setting_int('surcharge_evening_from'), 18),
                                  'nightFrom', coalesce(setting_int('surcharge_night_from'), 0),
                                  'nightUntil', coalesce(setting_int('surcharge_night_until'), 6)),
      'places', jsonb_build_object('total', pl.total, 'filled', pl.total - pl.open, 'open', pl.open),
      'averageCents', round(m.mean)::bigint,
      'fullCents', case when m.mean is not null then round(m.total + pl.open * m.mean)::bigint end,
      'days', (select coalesce(jsonb_agg(d.day order by d.day), '[]') from (
                 select distinct s.day from shifts s where s.project_id = p.id and s.removed_at is null) d),
      'people', (select coalesce(jsonb_agg(x.item order by x.grp nulls first, x.gname, x.sort, x.name), '[]') from (
        select c.group_key as grp, c.group_name as gname, c.name,
               case when c.group_key is not null and c.person_key = c.group_key then 0 else 1 end as sort,
               jsonb_build_object(
                 'key', c.person_key, 'kind', c.kind, 'name', c.name, 'groupKey', c.group_key, 'groupName', c.group_name,
                 'via', c.via, 'priced', c.priced,
                 'rateCents', case when c.kind = 'employee' and not owner then null else c.rate_cents end,
                 'rateHidden', c.kind = 'employee' and not owner and c.priced,
                 'rateUnit', c.rate_unit, 'hoursPerDay', c.hours_per_day, 'surcharges', c.surcharges,
                 'days', jsonb_agg(jsonb_build_object('day', c.day, 'shifts', c.shifts, 'minutes', c.minutes,
                                                      'hoursCents', c.hours_cents, 'surchargeCents', c.surcharge_cents,
                                                      'kinds', to_jsonb(c.kinds)) order by c.day)) as item
          from c
         group by c.person_key, c.kind, c.name, c.group_key, c.group_name, c.via, c.priced, c.rate_cents, c.rate_unit,
                  c.hours_per_day, c.surcharges) x))
    from m);
end $$;
revoke execute on function project_costs(uuid) from public, anon;
grant execute on function project_costs(uuid) to authenticated;

-- The raming per project of an organization, for Projecten. Only owner and planner.
create function project_cost_totals(p_org uuid)
returns table (project_id uuid, estimate_cents bigint, full_cents bigint)
language sql stable security definer set search_path = public as $$
  select p.id, t.total::bigint,
         case when t.places > 0 then round(t.total + pl.open * (t.total / t.places))::bigint end
    from projects p
    cross join lateral (select coalesce(sum(c.hours_cents + c.surcharge_cents), 0) as total,
                               coalesce(sum(c.shifts), 0) as places
                          from cost_days(p.id) c where c.priced) t
    cross join lateral cost_places(p.id) pl
   where p.org_id = p_org
     and has_org_role(p_org, array['owner', 'planner']::org_role[])
$$;
revoke execute on function project_cost_totals(uuid) from public, anon;
grant execute on function project_cost_totals(uuid) to authenticated;
