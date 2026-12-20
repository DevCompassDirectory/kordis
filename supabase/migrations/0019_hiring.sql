-- Zelf mensen inhuren (step 0.11, H4, ARCHITECTUUR 3.45). Turning it on records the acceptance of the
-- processing agreement in the same go, with the version from the server: so only enable-hiring does it.

revoke execute on function enable_hiring(uuid) from public, anon, authenticated;

-- The owner of a sole trader turns hiring on: the acceptance of the processing agreement and
-- can_host_projects together, or neither. A company can always hire and gets not_found.
create or replace function hiring_enable(p_actor uuid, p_org uuid, p_dpa_version text, p_ip inet)
returns text language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from org_members m join organizations o on o.id = m.org_id
                  where m.org_id = p_org and m.profile_id = p_actor and m.role = 'owner' and m.is_active
                    and o.kind = 'sole_trader') then
    return 'not_found';
  end if;
  if coalesce(trim(p_dpa_version), '') = '' then return 'invalid_input'; end if;
  perform set_config('kordis.actor_id', p_actor::text, true);
  insert into legal_acceptances (profile_id, org_id, document_key, version, ip_address)
  values (p_actor, p_org, 'dpa', p_dpa_version, p_ip)
  on conflict (profile_id, org_id, document_key, version) do nothing;
  update organizations set can_host_projects = true where id = p_org;
  return 'ok';
end $$;

revoke execute on function hiring_enable(uuid, uuid, text, inet) from public, anon, authenticated;
grant execute on function hiring_enable(uuid, uuid, text, inet) to service_role;

-- Uitzetten (H4 5): not while a job runs where this sole trader is the hiring party. Projects and
-- dossiers stay readable.
create or replace function disable_hiring(p_org uuid)
returns text language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from org_members m join organizations o on o.id = m.org_id
                  where m.org_id = p_org and m.profile_id = auth.uid() and m.role = 'owner' and m.is_active
                    and o.kind = 'sole_trader') then
    return 'not_found';
  end if;
  if exists (select 1 from bookings
              where hiring_org_id = p_org and state in ('sent', 'accepted') and ends_on >= current_date) then
    return 'conflict';
  end if;
  perform set_config('kordis.actor_id', auth.uid()::text, true);
  update organizations set can_host_projects = false where id = p_org;
  return 'ok';
end $$;

revoke execute on function disable_hiring(uuid) from public, anon;
grant execute on function disable_hiring(uuid) to authenticated;
