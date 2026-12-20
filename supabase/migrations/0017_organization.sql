-- Onderneming (step 0.9, H2, ARCHITECTUUR 3.43). What H2 shows that had no column, the check of the
-- number once a day, and the two changes only a function may make: the country with its number, and
-- that a number checked out at the source.

alter table organizations
  add column trade_name     text,
  add column business_email text,
  add column business_phone text,
  add column signer_name    text,
  add column signer_title   text,
  add column registration_checked_at timestamptz;   -- the last check at the source: once a day (H2 8)

-- The owner changes these himself; the country, the number and the checks stay with the functions.
grant update (trade_name, business_email, business_phone, signer_name, signer_title)
  on organizations to authenticated;

-- What others see of a company (DATABASE 10.8), now with the trade name, the contact and the signer.
create or replace view org_cards
with (security_invoker = false) as
select o.id, o.kind, o.name, o.legal_name,
       o.country_code, o.registration_kind, o.registration_number, o.registration_verified_at,
       o.trade_register_number, o.vat_number, o.lending_status,
       o.address_line, o.postal_code, o.city,
       o.trade_name, o.business_email, o.business_phone, o.signer_name, o.signer_title
  from organizations o
 where is_org_member(o.id) or hires_org(o.id) or works_for_org(o.id)
    or connected_worker_org(o.id);
revoke all on org_cards from anon, authenticated;
grant select on org_cards to authenticated;

create or replace function is_active_owner(p_actor uuid, p_org uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from org_members
                  where org_id = p_org and profile_id = p_actor and is_active and role = 'owner')
$$;

-- update-registration (H2 4): the kind follows the country, and the check starts again.
create or replace function registration_update(
  p_actor uuid, p_org uuid, p_country char(2), p_kind text, p_number text,
  p_trade_register text, p_vat text)
returns text language plpgsql security definer set search_path = public as $$
begin
  if not is_active_owner(p_actor, p_org) then return 'not_found'; end if;
  if coalesce(p_number, '') = '' then return 'invalid_input'; end if;
  perform set_config('kordis.actor_id', p_actor::text, true);
  begin
    update organizations
       set country_code = p_country, registration_kind = p_kind, registration_number = p_number,
           trade_register_number = nullif(p_trade_register, ''),
           vat_number = coalesce(nullif(p_vat, ''), vat_number),
           registration_verified_at = null, registration_checked_at = null, updated_at = now()
     where id = p_org;
  exception when check_violation then
    return 'invalid_input';
  end;
  return 'ok';
end $$;

-- verify-registration, the start (H2 4 and 8): only the owner, only a Dutch number, once a day.
create or replace function registration_check_start(p_actor uuid, p_org uuid, out code text, out number text)
language plpgsql security definer set search_path = public as $$
declare
  o organizations;
begin
  if not is_active_owner(p_actor, p_org) then code := 'not_found'; return; end if;
  select * into o from organizations where id = p_org for update;
  if o.registration_kind <> 'kvk' or coalesce(o.registration_number, '') = '' then code := 'foreign'; return; end if;
  if o.registration_checked_at is not null and o.registration_checked_at > now() - interval '1 day' then
    code := 'daily'; return;
  end if;
  update organizations set registration_checked_at = now() where id = p_org;
  code := 'ok';
  number := o.registration_number;
end $$;

-- verify-registration, the end: the number checked out. Only if it is still the number that was checked.
create or replace function registration_verified(p_org uuid, p_number text)
returns timestamptz language plpgsql security definer set search_path = public as $$
declare
  at timestamptz := now();
begin
  update organizations set registration_verified_at = at, updated_at = now()
   where id = p_org and registration_kind = 'kvk' and registration_number = p_number;
  return case when found then at end;
end $$;

-- The source could not be reached: that does not count as the check of today (H2 5).
create or replace function registration_check_cancel(p_org uuid)
returns void language sql security definer set search_path = public as $$
  update organizations set registration_checked_at = null where id = p_org
$$;

revoke execute on function is_active_owner(uuid, uuid) from public, anon, authenticated;
revoke execute on function registration_update(uuid, uuid, char, text, text, text, text) from public, anon, authenticated;
revoke execute on function registration_check_start(uuid, uuid) from public, anon, authenticated;
revoke execute on function registration_verified(uuid, text) from public, anon, authenticated;
grant execute on function is_active_owner(uuid, uuid) to service_role;
grant execute on function registration_update(uuid, uuid, char, text, text, text, text) to service_role;
grant execute on function registration_check_start(uuid, uuid) to service_role;
grant execute on function registration_verified(uuid, text) to service_role;
revoke execute on function registration_check_cancel(uuid) from public, anon, authenticated;
grant execute on function registration_check_cancel(uuid) to service_role;
