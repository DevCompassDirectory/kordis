-- The chain without its price, and no referral (ARCHITECTUUR 3.161, Pascal 30-12). The company at the top of a
-- chain no longer sees what a link below pays its own people: the link that hires makes the dossier and carries
-- that agreement. It still sees the name, the roles, the days, a missing required certificate and whether there
-- is a locked dossier, and the price of its own job. The referral (bemiddeling) goes: no screen filled it in,
-- the one who brought someone in could not read the booking, and Kordis keeps no worked hours, so nothing could
-- be checked. Who arranges people and charges for it uses Crew leveren.

-- 1. The referral columns. Their checks go with them; the column grant on update goes too.
alter table bookings
  drop column referred_by_org_id,
  drop column referral_fee_cents,
  drop column referral_fee_unit,
  drop column referral_fee_payer;

-- 2. The chain under a booking: the same rows as in 0056, without rate_cents, rate_unit and hours_per_day.
drop function if exists project_chain(uuid);
drop function if exists chain_for_booking(uuid);
create function chain_for_booking(root_booking uuid)
returns table (
  booking_id uuid,
  parent_booking_id uuid,
  depth integer,
  worker_name text,
  worker_org_name text,
  starts_on date,
  ends_on date,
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
         coalesce(person_name(child.worker_profile_id), child.invite_name),
         org_display_name(child.worker_org_id),
         child.starts_on,
         child.ends_on,
         (select array_agg(pr.name order by pr.name)
            from booking_roles br
            join project_roles pr on pr.id = br.project_role_id
           where br.booking_id = child.id),
         booking_missing_required(child.id),
         exists (select 1 from dossiers d
                  where d.booking_id = child.id and d.state = 'locked')
    from chain c
    join bookings child on child.id = c.id
$$;
revoke execute on function chain_for_booking(uuid) from public, anon;
grant execute on function chain_for_booking(uuid) to authenticated;

-- 3. The tab Keten (E4.5): per own accepted job that has a chain under it, that job with its own price and the
-- chain without prices. Null when the reader does not manage the project; an empty list means there is no tab.
create function project_chain(p_project uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  p projects;
begin
  select * into p from projects where id = p_project;
  if p.id is null or not can_manage_project(p.id) then return null; end if;
  return jsonb_build_object(
    'roots', (select coalesce(jsonb_agg(jsonb_build_object(
        'booking_id', b.id,
        'worker_name', coalesce(person_name(b.worker_profile_id), b.invite_name),
        'worker_org_name', org_display_name(b.worker_org_id),
        'starts_on', b.starts_on, 'ends_on', b.ends_on,
        'rate_cents', ts.rate_cents, 'rate_unit', ts.rate_unit, 'hours_per_day', ts.hours_per_day,
        'role_names', to_jsonb((select array_agg(pr.name order by pr.name) from booking_roles br
                                  join project_roles pr on pr.id = br.project_role_id where br.booking_id = b.id)),
        'links', (select coalesce(jsonb_agg(to_jsonb(ch) order by ch.depth, ch.worker_name), '[]')
                    from chain_for_booking(b.id) ch))
        order by coalesce(person_name(b.worker_profile_id), b.invite_name)), '[]')
       from bookings b
       left join terms_sets ts on ts.id = b.terms_set_id
      where b.project_id = p.id and b.hiring_org_id = p.org_id and b.parent_booking_id is null
        and b.state = 'accepted' and manages_booking(b.id)
        and exists (select 1 from bookings s where s.parent_booking_id = b.id
                       and s.chain_kind = 'subcontract' and s.state = 'accepted')));
end $$;
revoke execute on function project_chain(uuid) from public, anon;
grant execute on function project_chain(uuid) to authenticated;
