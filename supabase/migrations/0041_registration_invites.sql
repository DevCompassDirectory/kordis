-- Registering with an invitation (DATABASE 3.3, ARCHITECTUUR 3.65). Two changes, Pascal 21-12:
-- 1. A pilot invitation carries the kind of the application: who signed up as zzp'er makes a zzp account,
--    without the right to the core (a zzp'er never pays). Company or both: a company, as before.
-- 2. During the pilot a zzp'er can also register with an invitation to meet from a company (intro_invite):
--    zzp'ers come in through the companies that hire them, not through the pilot form.

-- Whether a token may open an account, for which address and which kind. Pilot: the kind comes from the
-- application the invitation was sent for; an invitation without one (the script) is a company. Meet: only
-- an invitation a company sent to a person, for a zzp account, while the connection still waits.
create or replace function registration_invite_check(
  p_token_hash text, out code text, out email text, out purpose text, out kind text
)
language plpgsql security definer set search_path = public as $$
declare
  t access_tokens;
  applied text;
begin
  select * into t from access_tokens where token_hash = p_token_hash;
  if not found or t.purpose not in ('pilot_invite', 'intro_invite') then code := 'token_invalid'; return; end if;
  if t.revoked_at is not null then code := 'token_revoked'; return; end if;
  if t.expires_at is not null and t.expires_at <= now() then code := 'token_expired'; return; end if;
  if t.used_at is not null then code := 'token_used'; return; end if;
  if t.purpose = 'pilot_invite' then
    select a.party_kind into applied from pilot_applications a where a.invite_token_id = t.id
     order by a.created_at desc limit 1;
    kind := case when applied = 'sole_trader' then 'sole_trader' else 'company' end;
  else
    if coalesce(t.payload ->> 'side', '') <> 'hiring_org'
       or not exists (select 1 from connections c where c.id = t.subject_id and c.state = 'invited') then
      code := 'token_invalid'; return;
    end if;
    kind := 'sole_trader';
  end if;
  code := 'ok';
  email := t.email;
  purpose := t.purpose;
end $$;
revoke execute on function registration_invite_check(text) from public, anon, authenticated;
grant execute on function registration_invite_check(text) to service_role;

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
  pilot boolean := false;
  new_org uuid;
  doc text;
begin
  if p_invite_hash is not null then
    invite := registration_invite_check(p_invite_hash);
    if invite.code <> 'ok' then code := invite.code; return; end if;
    if lower(invite.email) <> lower(trim(p_email)) then code := 'invite_email'; return; end if;
    if p_kind::text <> invite.kind then code := 'invite_kind'; return; end if;
    pilot := invite.purpose = 'pilot_invite';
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
  if pilot and p_kind = 'company' then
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
  -- Only a pilot invitation is used up here. An invitation to meet stays, so the connection is accepted
  -- with it right after (accept_connection).
  if pilot then
    insert into legal_acceptances (profile_id, org_id, document_key, version, ip_address)
    values (p_user_id, new_org, 'pilot', p_versions ->> 'pilot', p_ip);
    update access_tokens set used_at = now() where token_hash = p_invite_hash;
  end if;

  code := 'ok';
  org_id := new_org;
end $$;
revoke execute on function register_account(uuid, text, text, text, org_kind, text, char, text, text, text, text, text, text, jsonb, inet) from public, anon, authenticated;
grant execute on function register_account(uuid, text, text, text, org_kind, text, char, text, text, text, text, text, text, jsonb, inet) to service_role;
