-- KORDIS-DATABASE 2.1: functies en views

-- 10.1 Helpers
create or replace function current_profile_id()
returns uuid language sql stable as $$
  select auth.uid()
$$;

create or replace function is_org_member(target_org uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from org_members
     where org_id = target_org
       and profile_id = auth.uid()
       and is_active
  )
$$;

create or replace function has_org_role(target_org uuid, roles org_role[])
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from org_members
     where org_id = target_org
       and profile_id = auth.uid()
       and is_active
       and role = any(roles)
  )
$$;

-- 3.7 Instellingen
create or replace function setting_int(setting_key text)
returns integer language sql stable security definer set search_path = public as $$
  select (value #>> '{}')::integer from app_settings where key = setting_key
$$;

-- 3.4 Rechten
create or replace function has_entitlement(target_org uuid, module text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from org_entitlements e
     where e.org_id = target_org
       and e.module_key = module
       and e.is_active
       and (e.valid_until is null or e.valid_until >= current_date)
  )
$$;

create or replace function can_hire(target_org uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from organizations o
     where o.id = target_org
       and o.can_host_projects
       and (has_entitlement(o.id, 'core')
            or (o.kind = 'sole_trader' and o.free_dossiers_used < 10))
  )
$$;

create or replace function enable_hiring(target_org uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not has_org_role(target_org, array['owner']::org_role[]) then
    raise exception 'Not allowed to change this organisation';
  end if;
  update organizations set can_host_projects = true where id = target_org;
end $$;

create or replace function use_free_dossier(target_org uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if has_entitlement(target_org, 'core') then
    return;
  end if;
  update organizations
     set free_dossiers_used = free_dossiers_used + 1
   where id = target_org and kind = 'sole_trader' and free_dossiers_used < 10;
  if not found then
    raise exception 'No free dossiers left';
  end if;
end $$;

revoke execute on function use_free_dossier(uuid) from public, anon, authenticated;

-- 3.2 Een bedrijf heeft een eigenaar: overdragen in een handeling
create or replace function transfer_ownership(target_org uuid, new_owner uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not has_org_role(target_org, array['owner']::org_role[]) or new_owner = auth.uid() then
    raise exception 'Not allowed to transfer this organisation';
  end if;
  if not exists (select 1 from org_members
                  where org_id = target_org and profile_id = new_owner and is_active) then
    raise exception 'The new owner must be an active member';
  end if;
  update org_members set role = 'planner'
   where org_id = target_org and profile_id = auth.uid();
  update org_members set role = 'owner'
   where org_id = target_org and profile_id = new_owner;
end $$;

-- 4.1
create or replace function certificate_status(valid_until date)
returns text language sql stable as $$
  select case
    when valid_until is null then 'no_expiry'
    when valid_until < current_date then 'expired'
    when valid_until < current_date + interval '30 days' then 'expiring'
    else 'valid'
  end
$$;

-- 10.1 Project en boeking
create or replace function is_project_lead(target_project uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from project_leads
     where project_id = target_project and profile_id = auth.uid()
  )
$$;

create or replace function can_manage_bookings(target_org uuid, target_project uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select has_org_role(target_org, array['owner','planner']::org_role[])
      or (has_org_role(target_org, array['project_lead']::org_role[])
          and is_project_lead(target_project))
$$;

create or replace function manages_booking(target_booking uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from bookings b
     where b.id = target_booking
       and can_manage_bookings(b.hiring_org_id, b.project_id)
  )
$$;

create or replace function can_read_booking(target_booking uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from bookings b
     where b.id = target_booking
       and (
         can_manage_bookings(b.hiring_org_id, b.project_id)
         or (b.state <> 'draft' and (
               b.worker_profile_id = auth.uid()
               or (b.worker_org_id is not null
                   and has_org_role(b.worker_org_id, array['owner','planner']::org_role[]))
             ))
       )
  )
$$;

create or replace function can_manage_project(target_project uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from projects p
     where p.id = target_project
       and can_manage_bookings(p.org_id, p.id)
  )
$$;

create or replace function is_project_admin(target_project uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from projects p
     where p.id = target_project
       and has_org_role(p.org_id, array['owner','planner']::org_role[])
  )
$$;

create or replace function can_read_project(target_project uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select can_manage_project(target_project)
      or exists (
        select 1 from bookings b
         where b.project_id = target_project
           and b.state <> 'draft'
           and (b.worker_profile_id = auth.uid()
                or (b.worker_org_id is not null
                    and has_org_role(b.worker_org_id, array['owner','planner']::org_role[])))
      )
      or exists (
        select 1 from inquiry_items it
          join inquiries i on i.id = it.inquiry_id
          join inquiry_recipients rc on rc.inquiry_id = i.id
          join connections c on c.id = rc.connection_id
         where it.project_id = target_project
           and i.state in ('sent', 'closed')
           and c.worker_profile_id = auth.uid()
      )
$$;

-- 10.1 De relatie tussen twee partijen
create or replace function hires_profile(target_profile uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from bookings b
     where b.worker_profile_id = target_profile
       and b.state = 'accepted'
       and b.archived_at is null
       and b.ends_on >= current_date - 30
       and can_manage_bookings(b.hiring_org_id, b.project_id)
  )
$$;

create or replace function hires_org(target_org uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from bookings b
     where b.worker_org_id = target_org
       and b.state = 'accepted'
       and b.archived_at is null
       and b.ends_on >= current_date - 30
       and can_manage_bookings(b.hiring_org_id, b.project_id)
  )
$$;

create or replace function in_network(target_profile uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
           select 1 from connections c
            where c.worker_profile_id = target_profile
              and c.state = 'active'
              and has_org_role(c.hiring_org_id, array['owner','planner']::org_role[]))
      or exists (
           select 1 from bookings b
            where b.worker_profile_id = target_profile
              and b.state = 'accepted'
              and can_manage_bookings(b.hiring_org_id, b.project_id))
$$;

create or replace function works_for_org(target_org uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
           select 1 from bookings b
            where b.hiring_org_id = target_org
              and b.state <> 'draft'
              and (b.worker_profile_id = auth.uid()
                   or (b.worker_org_id is not null
                       and has_org_role(b.worker_org_id, array['owner','planner']::org_role[]))))
      or exists (
           select 1 from connections c
            where c.hiring_org_id = target_org
              and c.state in ('invited', 'active')
              and (c.worker_profile_id = auth.uid()
                   or (c.worker_org_id is not null
                       and has_org_role(c.worker_org_id, array['owner']::org_role[]))))
$$;

create or replace function manages_connection(target_connection uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from connections c
     where c.id = target_connection
       and c.hiring_org_id is not null
       and has_org_role(c.hiring_org_id, array['owner','planner']::org_role[])
  )
$$;

create or replace function is_connection_worker(target_connection uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from connections c
     where c.id = target_connection
       and (c.worker_profile_id = auth.uid()
            or (c.worker_org_id is not null
                and has_org_role(c.worker_org_id, array['owner']::org_role[])))
  )
$$;

create or replace function can_read_connection(target_connection uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select manages_connection(target_connection) or is_connection_worker(target_connection)
$$;

create or replace function connected_worker(target_profile uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from connections c
     where c.worker_profile_id = target_profile
       and c.state in ('invited', 'active')
       and c.hiring_org_id is not null
       and has_org_role(c.hiring_org_id, array['owner','planner']::org_role[])
  )
$$;

create or replace function connected_worker_org(target_org uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from connections c
     where c.worker_org_id = target_org
       and c.state in ('invited', 'active')
       and c.hiring_org_id is not null
       and has_org_role(c.hiring_org_id, array['owner','planner']::org_role[])
  )
$$;

create or replace function passport_shared_with_me(target_profile uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from connections c
     where c.worker_profile_id = target_profile
       and c.state = 'active'
       and c.shares_passport
       and has_org_role(c.hiring_org_id, array['owner','planner']::org_role[])
  )
$$;

create or replace function org_passport_shared_with_me(target_org uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from connections c
     where c.worker_org_id = target_org
       and c.state = 'active'
       and c.shares_passport
       and has_org_role(c.hiring_org_id, array['owner','planner']::org_role[])
  )
$$;

create or replace function can_read_passport(target_profile uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select hires_profile(target_profile) or passport_shared_with_me(target_profile)
$$;

-- 10.1 Rollen, afspraken en uitvragen
create or replace function can_manage_project_role(target_role uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from project_roles pr
     where pr.id = target_role
       and can_manage_bookings(pr.hiring_org_id, pr.project_id)
  )
$$;

create or replace function manages_inquiry(target_inquiry uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from inquiries i
     where i.id = target_inquiry
       and has_org_role(i.org_id, array['owner','planner']::org_role[])
  )
$$;

create or replace function is_inquiry_recipient(target_inquiry uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from inquiries i
      join inquiry_recipients rc on rc.inquiry_id = i.id
      join connections c on c.id = rc.connection_id
     where i.id = target_inquiry
       and i.state in ('sent', 'closed')
       and c.worker_profile_id = auth.uid()
  )
$$;

create or replace function can_read_project_role(target_role uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select can_manage_project_role(target_role)
      or exists (
           select 1 from booking_roles br
            where br.project_role_id = target_role
              and can_read_booking(br.booking_id))
      or exists (
           select 1 from inquiry_items it
            where it.project_role_id = target_role
              and is_inquiry_recipient(it.inquiry_id))
$$;

create or replace function can_read_agreement(target_agreement uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from standing_agreements s
     where s.id = target_agreement
       and can_read_connection(s.connection_id)
  )
$$;

create or replace function can_read_terms(target_terms uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
           select 1 from terms_sets t
            where t.id = target_terms
              and (t.authored_by = auth.uid()
                   or has_org_role(t.authored_by_org_id, array['owner']::org_role[])))
      or exists (
           select 1 from bookings b
            where b.terms_set_id = target_terms and can_read_booking(b.id))
      or exists (
           select 1 from standing_agreements s
            where s.terms_set_id = target_terms and can_read_connection(s.connection_id))
      or exists (
           select 1 from terms_proposals p
            where p.terms_set_id = target_terms
              and ((p.booking_id is not null and can_read_booking(p.booking_id))
                or (p.standing_agreement_id is not null
                    and can_read_agreement(p.standing_agreement_id))))
      or exists (
           select 1 from inquiry_responses r
             join inquiry_recipients rc on rc.id = r.recipient_id
            where r.proposed_terms_set_id = target_terms
              and can_read_connection(rc.connection_id))
$$;

-- 5.6
create or replace function create_project(
  target_org     uuid,
  project_name   text,
  starts         date,
  ends           date,
  location       text default null,
  project_city   text default null,
  country        char(2) default 'NL',
  reference_code text default null,
  client         text default null,
  auto_created   boolean default false
)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  new_id uuid;
begin
  if not has_org_role(target_org, array['owner','planner','project_lead']::org_role[]) then
    raise exception 'Not allowed to create a project for this organisation';
  end if;
  if not can_hire(target_org) then
    raise exception 'This organisation cannot create new projects';
  end if;

  insert into projects (org_id, name, starts_on, ends_on, location_name, city,
                        country_code, reference, client_name, is_auto_created)
  values (target_org, project_name, starts, ends, location, project_city,
          country, reference_code, client, auto_created)
  returning id into new_id;

  if has_org_role(target_org, array['project_lead']::org_role[]) then
    insert into project_leads (project_id, profile_id) values (new_id, auth.uid());
  end if;

  return new_id;
end $$;

-- 5.8
create or replace function set_passport_sharing(target_connection uuid, share boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  update connections
     set shares_passport = share,
         shares_passport_changed_at = now()
   where id = target_connection
     and state = 'active'
     and worker_profile_id = auth.uid();
  if not found then
    raise exception 'Not allowed to change sharing for this connection';
  end if;
end $$;

create or replace function end_connection(target_connection uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  c connections;
  side text;
begin
  select * into c from connections where id = target_connection and state <> 'ended';
  if c.id is null then
    raise exception 'Not allowed to end this connection';
  end if;
  if c.worker_profile_id = auth.uid() then
    side := 'worker';
  elsif c.hiring_org_id is not null
        and has_org_role(c.hiring_org_id, array['owner','planner']::org_role[]) then
    side := 'hiring_org';
  else
    raise exception 'Not allowed to end this connection';
  end if;
  update connections
     set state = 'ended', ended_at = now(), ended_by_side = side,
         shares_passport = false, shares_passport_changed_at = now()
   where id = c.id;
end $$;

-- 5.7
create or replace function legal_threshold_on(threshold_key text, day date)
returns legal_thresholds language sql stable as $$
  select * from legal_thresholds
   where key = threshold_key
     and valid_from <= day
     and (valid_until is null or valid_until >= day)
   order by valid_from desc
   limit 1
$$;

create or replace function terms_hourly_equivalent(target_terms terms_sets)
returns numeric language sql immutable as $$
  select case
    when target_terms.rate_unit = 'hour' then target_terms.rate_cents::numeric
    when target_terms.rate_unit = 'day' and target_terms.hours_per_day is not null
      then round(target_terms.rate_cents / target_terms.hours_per_day, 2)
    else null
  end
$$;

create or replace function presumption_applies(target_terms terms_sets, day date)
returns boolean language sql stable as $$
  select terms_hourly_equivalent(target_terms)
           <= (select lt.amount_cents
                 from legal_thresholds lt
                where lt.key = 'employment_presumption'
                  and lt.valid_from <= day
                  and (lt.valid_until is null or lt.valid_until >= day)
                order by lt.valid_from desc
                limit 1)
$$;

-- 5.9
create or replace function standing_agreement_names(target_connection uuid)
returns table (id uuid, name text, effective_from date)
language sql stable security definer set search_path = public as $$
  select s.id, s.name, s.effective_from
    from standing_agreements s
    join connections c on c.id = s.connection_id
   where s.connection_id = target_connection
     and s.state = 'signed'
     and has_org_role(c.hiring_org_id, array['owner','planner','project_lead']::org_role[])
   order by s.name
$$;

create or replace function apply_standing_agreement(target_booking uuid,
                                                    target_agreement uuid default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  b bookings;
  s standing_agreements;
  n integer;
begin
  select * into b from bookings where id = target_booking;
  if b.id is null or b.state <> 'draft' or b.connection_id is null
     or not manages_booking(b.id) then
    raise exception 'Not allowed to set terms on this booking';
  end if;

  select count(*) into n
    from standing_agreements
   where connection_id = b.connection_id and state = 'signed'
     and effective_from <= b.starts_on;

  if target_agreement is null and n <> 1 then
    return null;
  end if;

  select * into s
    from standing_agreements
   where connection_id = b.connection_id and state = 'signed'
     and effective_from <= b.starts_on
     and (target_agreement is null or id = target_agreement);
  if s.id is null then
    raise exception 'Unknown agreement for this booking';
  end if;

  update bookings
     set standing_agreement_id = s.id, terms_set_id = s.terms_set_id
   where id = b.id;
  return s.id;
end $$;

create or replace function booking_terms_facts(target_booking uuid)
returns table (
  first_side             text,
  proposals              bigint,
  both_sides_proposed    boolean,
  deviates_from_standing boolean,
  rate_unit              text
)
language sql stable security definer set search_path = public as $$
  with b as (
    select * from bookings where id = target_booking and can_read_booking(id)
  ),
  p as (
    select tp.side, tp.created_at, tp.booking_id
      from terms_proposals tp
      join b on tp.booking_id = b.id
             or (b.standing_agreement_id is not null
                 and tp.standing_agreement_id = b.standing_agreement_id)
  )
  select (select side from p order by created_at limit 1),
         (select count(*) from p),
         (select count(distinct side) > 1 from p),
         b.standing_agreement_id is not null
           and exists (select 1 from standing_agreements s
                        where s.id = b.standing_agreement_id
                          and s.terms_set_id is distinct from b.terms_set_id),
         (select ts.rate_unit from terms_sets ts where ts.id = b.terms_set_id)
    from b
$$;

-- 6.1 Vereiste certificaten van een boeking
create or replace function booking_missing_required(target_booking uuid)
returns bigint language sql stable security definer set search_path = public as $$
  select count(distinct prc.type_key)
    from bookings b
    join booking_roles br on br.booking_id = b.id
    join project_role_certificates prc on prc.project_role_id = br.project_role_id
   where b.id = target_booking
     and prc.type_key <> 'other'
     and not exists (
       select 1 from profile_certificates pc
        where pc.profile_id = b.worker_profile_id
          and pc.type_key = prc.type_key
          and pc.archived_at is null
          and (pc.valid_until is null or pc.valid_until >= b.starts_on)
     )
$$;

create or replace function booking_has_custom_requirements(target_booking uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1
      from booking_roles br
      join project_role_certificates prc on prc.project_role_id = br.project_role_id
     where br.booking_id = target_booking
       and prc.type_key = 'other'
  )
$$;

revoke execute on function booking_missing_required(uuid) from public, anon, authenticated;
revoke execute on function booking_has_custom_requirements(uuid) from public, anon, authenticated;

-- 5.9 De snelle route: de termijn komt uit de instellingen
create or replace function fast_route_blockers(target_booking uuid)
returns text[] language sql stable security definer set search_path = public as $$
  with gap as (
    select make_interval(months => setting_int('fast_route_max_gap_months')) as max_gap
  )
  select array_remove(array[
    case when not exists (
           select 1 from bookings b
             join standing_agreements s on s.id = b.standing_agreement_id
            where b.id = target_booking and s.state = 'signed')
         then 'no_standing_agreement' end,
    case when not exists (
           select 1 from bookings b
             join connections c on c.id = b.connection_id
            where b.id = target_booking and c.state = 'active' and c.shares_passport)
         then 'passport_not_shared' end,
    case when not exists (
           select 1 from bookings b
             join profile_intakes pi on pi.profile_id = b.worker_profile_id
            where b.id = target_booking and pi.valid_until >= current_date)
         then 'no_valid_intake' end,
    case when booking_missing_required(target_booking) > 0
         then 'certificate_missing' end,
    case when booking_has_custom_requirements(target_booking)
         then 'certificate_needs_manual_check' end,
    case when not exists (
           select 1 from bookings b
             join bookings prev on prev.hiring_org_id = b.hiring_org_id
                               and prev.worker_profile_id = b.worker_profile_id
            where b.id = target_booking and prev.id <> b.id
              and prev.state = 'accepted'
              and prev.ends_on >= (current_date - gap.max_gap)::date)
          and not exists (
           select 1 from bookings b
             join standing_agreements s on s.id = b.standing_agreement_id
            where b.id = target_booking
              and s.signed_at >= now() - gap.max_gap)
         then 'last_contact_too_long_ago' end
  ], null)
    from gap
   where manages_booking(target_booking)
$$;

-- 5.2 De reactietermijn: het aantal dagen uit de instellingen, nooit later dan de dag voor de klus
create or replace function default_response_deadline(job_starts date)
returns timestamptz language sql stable security definer set search_path = public as $$
  select least(now() + make_interval(days => setting_int('booking_response_days')),
               job_starts::timestamptz)
$$;

-- 5.10
create or replace function inquiry_history(target_connection uuid)
returns table (asked bigint, said_yes bigint, said_no bigint)
language sql stable security definer set search_path = public as $$
  select count(*),
         count(*) filter (where r.answer in ('yes', 'partly')),
         count(*) filter (where r.answer = 'no')
    from inquiry_recipients rc
    join inquiries i       on i.id = rc.inquiry_id
    join inquiry_items it  on it.inquiry_id = i.id
    left join inquiry_responses r
           on r.inquiry_item_id = it.id and r.recipient_id = rc.id
   where rc.connection_id = target_connection
     and i.state in ('sent', 'closed')
     and exists (select 1 from connections c
                  where c.id = target_connection
                    and has_org_role(c.hiring_org_id,
                                     array['owner','planner','project_lead']::org_role[]))
$$;

-- tot wanneer een ja geldt: de vroegste van de datum van het bedrijf en de termijn van de zzp'er
create or replace function inquiry_hold_until(target_recipient uuid, answered_on date default current_date)
returns date language sql stable security definer set search_path = public as $$
  select least(i.feedback_by, answered_on + p.hold_days)
    from inquiry_recipients rc
    join inquiries i   on i.id = rc.inquiry_id
    join connections c on c.id = rc.connection_id
    join profiles p    on p.id = c.worker_profile_id
   where rc.id = target_recipient
$$;

revoke execute on function inquiry_hold_until(uuid, date) from public, anon, authenticated;

-- 6.1
create or replace function adopt_example_role(target_org uuid, example text,
                                              role_name text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  new_id uuid;
begin
  if not has_org_role(target_org, array['owner','planner','project_lead']::org_role[]) then
    raise exception 'Not allowed to add a role for this organisation';
  end if;

  insert into work_roles (org_id, name, example_key)
  select target_org, coalesce(role_name, t(e.name)), e.key
    from example_roles e
   where e.key = example and e.is_active
  returning id into new_id;

  if new_id is null then
    raise exception 'Unknown example role';
  end if;

  insert into work_role_certificates (work_role_id, type_key)
  select new_id, c.type_key
    from example_role_certificates c
   where c.example_key = example;

  return new_id;
end $$;

create or replace function add_project_role(
  target_project uuid,
  target_org     uuid,
  target_role    uuid,
  role_headcount smallint default 1,
  starts         date default null,
  ends           date default null,
  country        char(2) default null
)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  p projects;
  r work_roles;
  v uuid;
  new_id uuid;
begin
  select * into p from projects where id = target_project;
  select * into r from work_roles where id = target_role;

  if p.id is null or r.id is null or r.archived_at is not null
     or r.org_id <> target_org
     or not can_manage_bookings(target_org, p.id)
     or not (p.org_id = target_org
             or exists (select 1 from bookings b
                         where b.project_id = p.id
                           and b.worker_org_id = target_org
                           and b.state = 'accepted')) then
    raise exception 'Not allowed to add this role to this project';
  end if;

  select id into v from checklist_versions where is_current;
  if v is null then
    raise exception 'No current checklist version';
  end if;

  insert into project_roles (project_id, hiring_org_id, work_role_id, name, headcount,
                             starts_on, ends_on, work_country_code, checklist_version_id)
  values (p.id, target_org, r.id, r.name, role_headcount,
          coalesce(starts, p.starts_on), coalesce(ends, p.ends_on),
          coalesce(country, p.country_code), v)
  returning id into new_id;

  insert into project_role_certificates (project_role_id, type_key, custom_name, added_by)
  select new_id, c.type_key, c.custom_name, auth.uid()
    from work_role_certificates c
   where c.work_role_id = r.id;

  return new_id;
end $$;

-- is er op deze rol al iemand uitgenodigd
create or replace function project_role_has_invites(target_role uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from booking_roles br
      join bookings b on b.id = br.booking_id
     where br.project_role_id = target_role
       and b.state in ('sent', 'accepted')
  )
$$;

-- de periode en het werkland van een rol wijzigen kan tot er iemand is uitgenodigd
create or replace function reschedule_project_role(target_role uuid, starts date, ends date,
                                                   country char(2) default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not can_manage_project_role(target_role) or project_role_has_invites(target_role) then
    raise exception 'Not allowed to change the period of this role';
  end if;
  update project_roles
     set starts_on = starts, ends_on = ends,
         work_country_code = coalesce(country, work_country_code)
   where id = target_role;
end $$;

-- 6.3
create or replace function prefill_dossier_answers(target_dossier uuid)
returns integer language plpgsql security definer set search_path = public as $$
declare
  d dossiers;
  role_count integer;
  inserted integer;
begin
  select * into d from dossiers where id = target_dossier;
  if d.id is null or d.state <> 'draft' or not manages_booking(d.booking_id) then
    raise exception 'Not allowed to prefill this dossier';
  end if;

  select count(*) into role_count from booking_roles where booking_id = d.booking_id;

  insert into dossier_answers (dossier_id, question_id, value, note, source,
                               project_role_id, role_answered_by, role_answered_at, answered_by)
  select distinct on (ra.question_id)
         d.id, ra.question_id, ra.value,
         case when role_count = 1 then ra.note end,
         'role', ra.project_role_id, ra.answered_by, ra.answered_at, auth.uid()
    from (
      select pra.*,
             count(*)       over (partition by pra.question_id) as answered_roles,
             min(pra.value) over (partition by pra.question_id) as min_value,
             max(pra.value) over (partition by pra.question_id) as max_value
        from booking_roles br
        join project_role_answers pra on pra.project_role_id = br.project_role_id
        join checklist_questions q    on q.id = pra.question_id
       where br.booking_id = d.booking_id
         and q.checklist_version_id = d.checklist_version_id
         and q.scope = 'role'
    ) ra
   where ra.answered_roles = role_count
     and ra.min_value = ra.max_value
   order by ra.question_id, ra.answered_at
  on conflict (dossier_id, question_id) do nothing;

  get diagnostics inserted = row_count;
  return inserted;
end $$;

create or replace function start_dossier(target_booking uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  versions uuid[];
  new_id uuid;
begin
  if not manages_booking(target_booking) then
    raise exception 'Not allowed to start a dossier for this booking';
  end if;

  select id into new_id from dossiers
   where booking_id = target_booking and state <> 'withdrawn';
  if new_id is not null then
    return new_id;
  end if;

  select array_agg(distinct pr.checklist_version_id) into versions
    from booking_roles br
    join project_roles pr on pr.id = br.project_role_id
   where br.booking_id = target_booking;
  if versions is null or array_length(versions, 1) <> 1 then
    raise exception 'A booking needs roles that share one checklist version';
  end if;

  if exists (
    select 1
      from booking_roles br
      join project_roles pr on pr.id = br.project_role_id
      join checklist_questions q on q.checklist_version_id = pr.checklist_version_id
                                and q.scope = 'role'
     where br.booking_id = target_booking
       and not exists (select 1 from project_role_answers a
                        where a.project_role_id = pr.id and a.question_id = q.id)
  ) then
    raise exception 'Every role needs its answers before a dossier can start';
  end if;

  insert into dossiers (booking_id, checklist_version_id)
  values (target_booking, versions[1])
  returning id into new_id;

  perform prefill_dossier_answers(new_id);
  return new_id;
end $$;

create or replace function set_dossier_answer(target_dossier uuid, target_question uuid,
                                              new_value text, new_note text default null)
returns text language plpgsql security definer set search_path = public as $$
declare
  d dossiers;
  q checklist_questions;
  roles jsonb;
  n_values integer;
  role_value text;
  src text;
  from_role uuid;
  from_role_by uuid;
  from_role_at timestamptz;
begin
  select * into d from dossiers where id = target_dossier;
  if d.id is null or d.state <> 'draft' or not manages_booking(d.booking_id) then
    raise exception 'Not allowed to answer in this dossier';
  end if;

  select * into q from checklist_questions
   where id = target_question and checklist_version_id = d.checklist_version_id;
  if q.id is null then
    raise exception 'Question does not belong to this dossier';
  end if;
  if not exists (select 1 from jsonb_array_elements(q.options) o
                  where o ->> 'value' = new_value) then
    raise exception 'Unknown answer for this question';
  end if;

  if q.scope = 'person' then
    src := 'person';
  else
    select jsonb_agg(jsonb_build_object('project_role_id', pr.id, 'role_name', pr.name,
                                        'value', pra.value) order by pr.name),
           count(distinct pra.value),
           min(pra.value)
      into roles, n_values, role_value
      from booking_roles br
      join project_roles pr on pr.id = br.project_role_id
      join project_role_answers pra on pra.project_role_id = pr.id
                                   and pra.question_id = q.id
     where br.booking_id = d.booking_id;

    if n_values > 1 then
      src := 'chosen';
    elsif role_value = new_value then
      src := 'role';
    else
      src := 'deviation';
    end if;
  end if;

  if src = 'deviation' and (new_note is null or length(trim(new_note)) = 0) then
    raise exception 'A deviation from the role needs a note';
  end if;

  if src = 'role' then
    select pra.project_role_id, pra.answered_by, pra.answered_at
      into from_role, from_role_by, from_role_at
      from booking_roles br
      join project_role_answers pra on pra.project_role_id = br.project_role_id
                                   and pra.question_id = q.id
     where br.booking_id = d.booking_id
     order by pra.answered_at
     limit 1;
  end if;

  insert into dossier_answers (dossier_id, question_id, value, note, source,
                               project_role_id, role_answered_by, role_answered_at,
                               role_values, answered_by, answered_at)
  values (d.id, q.id, new_value, new_note, src,
          from_role, from_role_by, from_role_at,
          case when src in ('deviation', 'chosen') then roles end,
          auth.uid(), now())
  on conflict (dossier_id, question_id) do update
     set value = excluded.value,
         note = excluded.note,
         source = excluded.source,
         project_role_id = excluded.project_role_id,
         role_answered_by = excluded.role_answered_by,
         role_answered_at = excluded.role_answered_at,
         role_values = excluded.role_values,
         answered_by = excluded.answered_by,
         answered_at = excluded.answered_at;

  return src;
end $$;

-- 6.4
create or replace function assert_dossier_unlocked()
returns trigger language plpgsql as $$
declare s dossier_state;
begin
  select state into s from dossiers
   where id = coalesce(new.dossier_id, old.dossier_id);
  if s <> 'draft' then
    raise exception 'Dossier is vastgelegd en kan niet meer worden gewijzigd';
  end if;
  return coalesce(new, old);
end $$;

-- 7.2
create or replace function signature_request_status(sr signature_requests)
returns text language sql stable as $$
  select case
    when exists (select 1 from signatures s where s.signature_request_id = sr.id) then 'signed'
    when sr.withdrawn_at is not null then 'withdrawn'
    when sr.expires_at < now() then 'expired'
    else 'awaiting_signature'
  end
$$;

-- 7.3
create or replace function audit_org_id(tbl text, rec jsonb)
returns uuid language sql stable security definer set search_path = public as $$
  select case
    when tbl in ('bookings', 'connections') then (rec ->> 'hiring_org_id')::uuid
    when tbl = 'documents' then (rec ->> 'org_id')::uuid
    when tbl in ('dossiers', 'booking_roles', 'booking_country_answers') then
      (select b.hiring_org_id from bookings b where b.id = (rec ->> 'booking_id')::uuid)
    when tbl in ('dossier_answers', 'dossier_decisions') then
      (select b.hiring_org_id from dossiers d join bookings b on b.id = d.booking_id
        where d.id = (rec ->> 'dossier_id')::uuid)
    when tbl = 'signature_requests' then
      (select d.org_id from documents d where d.id = (rec ->> 'document_id')::uuid)
    when tbl = 'project_leads' then
      (select p.org_id from projects p where p.id = (rec ->> 'project_id')::uuid)
    when tbl in ('project_role_answers', 'project_role_certificates') then
      (select pr.hiring_org_id from project_roles pr
        where pr.id = (rec ->> 'project_role_id')::uuid)
    when tbl = 'standing_agreements' then
      (select c.hiring_org_id from connections c
        where c.id = (rec ->> 'connection_id')::uuid)
    when tbl = 'terms_proposals' then
      coalesce(
        (select b.hiring_org_id from bookings b where b.id = (rec ->> 'booking_id')::uuid),
        (select c.hiring_org_id from standing_agreements s
           join connections c on c.id = s.connection_id
          where s.id = (rec ->> 'standing_agreement_id')::uuid))
    when tbl = 'inquiry_responses' then
      (select i.org_id from inquiry_items it join inquiries i on i.id = it.inquiry_id
        where it.id = (rec ->> 'inquiry_item_id')::uuid)
    else null
  end
$$;

create or replace function write_audit()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  rec jsonb := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
begin
  insert into audit_log (table_name, record_id, action, actor_id, org_id, before, after)
  values (
    tg_table_name,
    coalesce((rec ->> 'id')::uuid, (rec ->> 'project_id')::uuid, (rec ->> 'booking_id')::uuid),
    lower(tg_op),
    coalesce(auth.uid(), nullif(current_setting('kordis.actor_id', true), '')::uuid),
    audit_org_id(tg_table_name, rec),
    case when tg_op = 'INSERT' then null else to_jsonb(old) end,
    case when tg_op = 'DELETE' then null else to_jsonb(new) end
  );
  return null;
end $$;

-- 5.3
create or replace function assert_no_booking_cycle()
returns trigger language plpgsql as $$
declare
  cursor_id uuid := new.parent_booking_id;
  depth int := 0;
begin
  while cursor_id is not null loop
    if cursor_id = new.id then
      raise exception 'Booking chain would create a cycle';
    end if;
    depth := depth + 1;
    if depth > 10 then
      raise exception 'Booking chain deeper than 10 links';
    end if;
    select parent_booking_id into cursor_id from bookings where id = cursor_id;
  end loop;
  return new;
end $$;

-- 9.1 Beschikbaarheid per dag: alleen ja of nee
create or replace function network_availability(target_profile uuid, from_day date, to_day date)
returns table (day date, is_available boolean)
language sql stable security definer set search_path = public as $$
  with days as (
    select d::date as day
      from generate_series(from_day::timestamp, to_day::timestamp, interval '1 day') d
     where to_day >= from_day
       and to_day - from_day <= 366
       and (target_profile = auth.uid() or in_network(target_profile))
  ),
  busy as (
    -- eigen blokkades: de hele dag, of de uren die hij erbij zette
    select d.day, coalesce(ab.hours, 24) as hours
      from days d
      join availability_blocks ab
        on ab.profile_id = target_profile
       and d.day between ab.starts_on and ab.ends_on
    union all
    -- vaste regels: een dag van de week waarop hij niet kan
    select d.day,
           case when ar.starts_at is null then 24
                else extract(epoch from (ar.ends_at - ar.starts_at)) / 3600 end
      from days d
      join availability_rules ar
        on ar.profile_id = target_profile
       and not ar.is_available
       and ar.weekday = extract(dow from d.day)
       and d.day >= ar.valid_from
       and (ar.valid_until is null or d.day <= ar.valid_until)
    union all
    -- geaccepteerde klussen: bij een dagprijs de uren van een dag, anders de hele dag
    select d.day,
           case when ts.rate_unit = 'day' then coalesce(ts.hours_per_day, 24) else 24 end
      from days d
      join bookings bk
        on bk.worker_profile_id = target_profile
       and bk.state = 'accepted'
       and d.day between bk.starts_on and bk.ends_on
      left join terms_sets ts on ts.id = bk.terms_set_id
    union all
    -- dagen die hij in een uitvraag heeft toegezegd, zolang die toezegging geldt.
    -- het bedrijf dat de uitvraag stuurde ziet hem daar zelf niet door bezet
    select d.day, 24
      from days d
      join connections c         on c.worker_profile_id = target_profile
      join inquiry_recipients rc on rc.connection_id = c.id
      join inquiries i           on i.id = rc.inquiry_id and i.state = 'sent'
      join inquiry_items it      on it.inquiry_id = i.id
      join inquiry_responses r   on r.inquiry_item_id = it.id and r.recipient_id = rc.id
     where r.outcome is null
       and r.valid_until >= current_date
       and ((r.answer = 'yes' and d.day between it.starts_on and it.ends_on)
         or (r.answer = 'partly' and d.day = any(r.available_days)))
       and (target_profile = auth.uid()
            or not has_org_role(i.org_id, array['owner','planner','project_lead']::org_role[]))
  )
  select d.day,
         coalesce(sum(b.hours), 0) = 0
           or coalesce(sum(b.hours), 0) < (select p.busy_from_hours from profiles p
                                            where p.id = target_profile)
    from days d
    left join busy b on b.day = d.day
   group by d.day
   order by d.day
$$;

-- 10.4 De keten
create or replace function chain_for_booking(root_booking uuid)
returns table (
  booking_id uuid,
  parent_booking_id uuid,
  depth integer,
  starts_on date,
  ends_on date,
  rate_cents integer,
  rate_unit text,
  hours_per_day numeric,
  role_names text[],
  missing_required_certificates bigint,
  has_locked_dossier boolean
)
language sql stable security definer set search_path = public as $$
  with recursive chain as (
    select b.id, 1 as depth
      from bookings b
     where b.parent_booking_id = root_booking
       and b.chain_kind = 'subcontract'
       and b.state = 'accepted'
       and manages_booking(root_booking)
    union all
    select b.id, c.depth + 1
      from bookings b
      join chain c on b.parent_booking_id = c.id
     where b.chain_kind = 'subcontract'
       and b.state = 'accepted'
  )
  select child.id,
         child.parent_booking_id,
         c.depth,
         child.starts_on,
         child.ends_on,
         ts.rate_cents,
         ts.rate_unit,
         ts.hours_per_day,
         (select array_agg(pr.name order by pr.name)
            from booking_roles br
            join project_roles pr on pr.id = br.project_role_id
           where br.booking_id = child.id),
         booking_missing_required(child.id),
         exists (select 1 from dossiers d
                  where d.booking_id = child.id and d.state = 'locked')
    from chain c
    join bookings child on child.id = c.id
    left join terms_sets ts on ts.id = child.terms_set_id
$$;

-- 10.2
create or replace function archive_booking(target_booking uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not manages_booking(target_booking) then
    raise exception 'Not allowed to archive this booking';
  end if;
  update bookings
     set archived_at = now()
   where id = target_booking
     and archived_at is null
     and (state in ('declined', 'cancelled') or ends_on < current_date);
end $$;

-- 10.7
create or replace function is_lead_candidate(target_project uuid, target_profile uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from projects p
      join org_members m on m.org_id = p.org_id
     where p.id = target_project
       and m.profile_id = target_profile
       and m.is_active
       and m.role = 'project_lead'
  )
$$;

create or replace function can_manage_document(target_org uuid, target_project uuid, target_booking uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select case
    when target_booking is not null then
      exists (select 1 from bookings b
               where b.id = target_booking and b.hiring_org_id = target_org
                 and can_manage_bookings(b.hiring_org_id, b.project_id))
    when target_project is not null then
      exists (select 1 from projects p
               where p.id = target_project and p.org_id = target_org
                 and can_manage_bookings(p.org_id, p.id))
    else has_org_role(target_org, array['owner','planner']::org_role[])
  end
$$;

create or replace function can_read_document(target_document uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from documents d
     where d.id = target_document
       and (
         (d.booking_id is not null and can_read_booking(d.booking_id))
         or (d.standing_agreement_id is not null and can_read_agreement(d.standing_agreement_id))
         or (d.booking_id is null and d.standing_agreement_id is null
             and can_manage_document(d.org_id, d.project_id, null))
         or exists (select 1 from signature_requests sr
                     where sr.document_id = d.id and sr.signer_profile_id = auth.uid())
       )
  )
$$;

-- 10.8 Kaarten
create or replace function can_see_profile(target_profile uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select target_profile = auth.uid()
      or exists (
           select 1 from org_members me
             join org_members them on them.org_id = me.org_id
            where me.profile_id = auth.uid() and me.is_active
              and them.profile_id = target_profile and them.is_active)
      or in_network(target_profile)
      or connected_worker(target_profile)
      or exists (
           select 1 from org_members them
            where them.profile_id = target_profile and them.is_active
              and them.role in ('owner','planner','project_lead')
              and works_for_org(them.org_id))
$$;

-- het e-mailadres: tijdens een klus, in het netwerk, en van wie jou inhuurt
create or replace function can_see_contact(target_profile uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select target_profile = auth.uid()
      or hires_profile(target_profile)
      or exists (
           select 1 from connections c
            where c.worker_profile_id = target_profile
              and c.state = 'active'
              and has_org_role(c.hiring_org_id, array['owner','planner']::org_role[]))
      or exists (
           select 1 from org_members them
            where them.profile_id = target_profile and them.is_active
              and (has_org_role(them.org_id, array['owner','planner']::org_role[])
                   or (them.role in ('owner','planner','project_lead')
                       and works_for_org(them.org_id))))
$$;

-- het telefoonnummer: van een zzp'er tijdens een klus of in het netwerk, en van een collega
-- voor eigenaar en planner. Nooit van de planner naar de zzp'er
create or replace function can_see_phone(target_profile uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select target_profile = auth.uid()
      or hires_profile(target_profile)
      or exists (
           select 1 from connections c
            where c.worker_profile_id = target_profile
              and c.state = 'active'
              and has_org_role(c.hiring_org_id, array['owner','planner']::org_role[]))
      or exists (
           select 1 from org_members them
            where them.profile_id = target_profile and them.is_active
              and has_org_role(them.org_id, array['owner','planner']::org_role[]))
$$;

create or replace view profile_cards
with (security_invoker = false) as
select p.id,
       p.first_name,
       p.last_name,
       p.avatar_url,
       case when can_see_contact(p.id) then p.email end as email,
       case when can_see_phone(p.id) then p.phone end as phone
  from profiles p
 where can_see_profile(p.id);

create or replace view org_cards
with (security_invoker = false) as
select o.id, o.kind, o.name, o.legal_name,
       o.country_code, o.registration_kind, o.registration_number, o.registration_verified_at,
       o.trade_register_number, o.vat_number, o.lending_status,
       o.address_line, o.postal_code, o.city
  from organizations o
 where is_org_member(o.id) or hires_org(o.id) or works_for_org(o.id)
    or connected_worker_org(o.id);

revoke all on profile_cards, org_cards from anon, authenticated;
grant select on profile_cards, org_cards to authenticated;

-- 3.9 Meekijken door Kordis
create or replace function grant_support_access(target_org uuid default null,
                                                days integer default 7,
                                                grant_reason text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  new_id uuid;
begin
  if auth.uid() is null or days < 1 or days > 7 then
    raise exception 'Not allowed to grant access';
  end if;
  if target_org is not null and not has_org_role(target_org, array['owner']::org_role[]) then
    raise exception 'Not allowed to grant access';
  end if;
  insert into support_access_grants (profile_id, org_id, reason, valid_until)
  values (auth.uid(), target_org, grant_reason, now() + make_interval(days => days))
  returning id into new_id;
  return new_id;
end $$;

create or replace function revoke_support_access(target_grant uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  update support_access_grants
     set revoked_at = now()
   where id = target_grant
     and revoked_at is null
     and (profile_id = auth.uid()
          or (org_id is not null and has_org_role(org_id, array['owner']::org_role[])));
  if not found then
    raise exception 'Not allowed to revoke this access';
  end if;
end $$;

-- 3.2 Account verwijderen: wat er eerst moet, en Toch niet
create or replace function deletion_blockers()
returns text[] language sql stable security definer set search_path = public as $$
  select array_remove(array[
    case when exists (
           select 1 from bookings b
            where b.worker_profile_id = auth.uid()
              and b.state in ('sent', 'accepted')
              and b.ends_on >= current_date)
         then 'running_job' end,
    case when exists (
           select 1 from bookings b
             join org_members m on m.org_id = b.hiring_org_id
            where m.profile_id = auth.uid() and m.is_active and m.role = 'owner'
              and b.state in ('sent', 'accepted')
              and b.ends_on >= current_date)
         then 'open_hiring' end,
    case when exists (
           select 1 from org_members m
             join organizations o on o.id = m.org_id
            where m.profile_id = auth.uid() and m.is_active and m.role = 'owner'
              and o.kind = 'company'
              and (has_entitlement(o.id, 'core')
                   or exists (select 1 from org_members other
                               where other.org_id = o.id and other.is_active
                                 and other.profile_id <> auth.uid())))
         then 'company_owner' end
  ], null)
$$;

create or replace function cancel_account_deletion()
returns void language plpgsql security definer set search_path = public as $$
begin
  update profiles
     set deletion_requested_at = null, deletion_due_at = null
   where id = auth.uid() and deletion_requested_at is not null;
  if not found then
    raise exception 'No deletion was requested';
  end if;
end $$;
