-- Registering (step 0.5, DATABASE 3.3, ARCHITECTUUR 3.39). register-account creates the user in Supabase
-- Auth, then calls register_account: the profile, the organisation, the owner, the right on the core for a
-- pilot company and the acceptances, in one transaction. Fails it, then nothing stays and the function
-- removes the user again. Only the function calls it, with the service role.

-- The one sector there is (DATABASE 3.2). Without it no organisation can be stored.
insert into sectors (key, name, sort_order)
values ('events', '{"nl": "Evenementen", "en": "Events", "de": "Veranstaltungen"}', 1)
on conflict (key) do nothing;

-- An invitation of a pilot company: the right purpose, not revoked, not expired, not used. Gives the
-- address it was sent to, which the form shows and does not let change (C3 3).
create or replace function pilot_invite_check(p_token_hash text, out code text, out email text)
language plpgsql security definer set search_path = public as $$
declare
  found_token record;
begin
  found_token := newsletter_token(p_token_hash, 'pilot_invite');
  if found_token.code <> 'ok' then code := found_token.code; return; end if;
  if (found_token.token).used_at is not null then code := 'token_used'; return; end if;
  code := 'ok';
  email := (found_token.token).email;
end $$;

-- Whether an address already has an account. register-account then sends the mail that says so, and
-- never touches that account (C3 5).
create or replace function account_email_taken(p_email text)
returns boolean language sql stable security definer set search_path = public, auth as $$
  select exists (select 1 from auth.users where lower(email) = lower(trim(p_email)))
$$;

create or replace function register_account(
  p_user_id uuid,
  p_email text,
  p_first_name text,
  p_last_name text,
  p_kind org_kind,
  p_org_name text,
  p_country char(2),
  p_registration_kind text,
  p_registration_number text,
  p_trade_register_number text,
  p_vat_number text,
  p_sector text,
  p_invite_hash text,
  p_versions jsonb,
  p_ip inet,
  out code text,
  out org_id uuid
)
language plpgsql security definer set search_path = public as $$
declare
  invite record;
  new_org uuid;
  doc text;
begin
  if p_invite_hash is not null then
    invite := pilot_invite_check(p_invite_hash);
    if invite.code <> 'ok' then code := invite.code; return; end if;
    if lower(invite.email) <> lower(trim(p_email)) then code := 'invite_email'; return; end if;
    if p_kind <> 'company' then code := 'invite_kind'; return; end if;
  end if;

  insert into profiles (id, first_name, last_name, email)
  values (p_user_id, trim(p_first_name), trim(p_last_name), lower(trim(p_email)));

  insert into organizations (kind, name, country_code, registration_kind, registration_number,
                             trade_register_number, vat_number, sector_key, can_host_projects)
  values (p_kind, trim(p_org_name), p_country, p_registration_kind, nullif(p_registration_number, ''),
          nullif(p_trade_register_number, ''), nullif(p_vat_number, ''), p_sector, p_kind = 'company')
  returning id into new_org;

  insert into org_members (org_id, profile_id, role, joined_at)
  values (new_org, p_user_id, 'owner', now());

  -- A pilot company gets the core until the pilot ends, with no silent move to paying (DATABASE 3.3).
  if p_invite_hash is not null then
    insert into org_entitlements (org_id, module_key, source, valid_until)
    values (new_org, 'core', 'pilot', date '2027-09-30');
  end if;

  -- Terms and privacy for the person; the processing agreement and the pilot agreement on behalf of the
  -- organisation (DATABASE 3.6). The versions come from the server, never from the form.
  foreach doc in array array['terms', 'privacy'] loop
    insert into legal_acceptances (profile_id, document_key, version, ip_address)
    values (p_user_id, doc, p_versions ->> doc, p_ip);
  end loop;
  if p_kind = 'company' then
    insert into legal_acceptances (profile_id, org_id, document_key, version, ip_address)
    values (p_user_id, new_org, 'dpa', p_versions ->> 'dpa', p_ip);
  end if;
  if p_invite_hash is not null then
    insert into legal_acceptances (profile_id, org_id, document_key, version, ip_address)
    values (p_user_id, new_org, 'pilot', p_versions ->> 'pilot', p_ip);
    update access_tokens set used_at = now() where token_hash = p_invite_hash;
  end if;

  code := 'ok';
  org_id := new_org;
end $$;

revoke execute on function account_email_taken(text) from public, anon, authenticated;
revoke execute on function pilot_invite_check(text) from public, anon, authenticated;
revoke execute on function register_account(uuid, text, text, text, org_kind, text, char, text, text, text, text, text, text, jsonb, inet) from public, anon, authenticated;
grant execute on function account_email_taken(text) to service_role;
grant execute on function pilot_invite_check(text) to service_role;
grant execute on function register_account(uuid, text, text, text, org_kind, text, char, text, text, text, text, text, text, jsonb, inet) to service_role;
