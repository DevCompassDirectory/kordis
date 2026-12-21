-- The work passport (step 1.2, F1, ARCHITECTUUR 3.57).
--
-- A file is read when a row points at it (11. Storage in 0003). The row chose its own file_path, so a
-- freelancer could point a certificate at the file of someone else and open it. Now the database
-- refuses a path outside the own folder: {profile_id}/... for a certificate, {org_id}/... for an
-- insurance. There were no certificates or insurances in the project when this was found.
--
-- Writing goes through four functions. They run as the caller: the row security decides who may.

alter table profile_certificates
  add constraint profile_certificates_file_in_own_folder
  check (file_path is null or file_path like profile_id::text || '/%');

alter table org_insurances
  add constraint org_insurances_file_in_own_folder
  check (file_path is null or file_path like org_id::text || '/%');

-- Adds a certificate. With p_replaces it renews one: the new one comes in, the old one goes to the
-- archive, in one go. Nothing is overwritten (F1 4).
create or replace function add_certificate(
  p_type text, p_custom_name text, p_issuer text, p_number text,
  p_issued_on date, p_valid_until date, p_file_path text, p_replaces uuid default null)
returns uuid
language plpgsql security invoker set search_path = public as $$
declare
  new_id uuid;
begin
  if p_replaces is not null then
    update profile_certificates set archived_at = now(), updated_at = now()
     where id = p_replaces and profile_id = auth.uid() and archived_at is null;
    if not found then raise exception 'Not allowed to renew this certificate'; end if;
  end if;
  insert into profile_certificates (profile_id, type_key, custom_name, issuer_name, certificate_number,
                                    issued_on, valid_until, file_path)
  values (auth.uid(), p_type, nullif(trim(p_custom_name), ''), nullif(trim(p_issuer), ''),
          nullif(trim(p_number), ''), p_issued_on, p_valid_until, p_file_path)
  returning id into new_id;
  return new_id;
end;
$$;

-- Deletes a certificate and hands back its file, which the app then removes from storage. A certificate
-- that belongs to a locked dossier goes to the archive instead: no dossier refers to one yet (M2).
create or replace function delete_certificate(p_id uuid)
returns table (outcome text, file_path text)
language plpgsql security invoker set search_path = public as $$
begin
  return query
    delete from profile_certificates c
     where c.id = p_id and c.profile_id = auth.uid()
    returning 'deleted'::text, c.file_path;
end;
$$;

create or replace function add_insurance(
  p_org uuid, p_kind text, p_insurer text, p_policy text,
  p_amount_cents bigint, p_valid_until date, p_file_path text)
returns uuid
language plpgsql security invoker set search_path = public as $$
declare
  new_id uuid;
begin
  insert into org_insurances (org_id, kind, insurer, policy_number, insured_amount_cents, valid_until, file_path)
  values (p_org, trim(p_kind), nullif(trim(p_insurer), ''), nullif(trim(p_policy), ''),
          p_amount_cents, p_valid_until, p_file_path)
  returning id into new_id;
  return new_id;
end;
$$;

create or replace function delete_insurance(p_id uuid)
returns table (outcome text, file_path text)
language plpgsql security invoker set search_path = public as $$
begin
  return query
    delete from org_insurances i
     where i.id = p_id and has_org_role(i.org_id, array['owner']::org_role[])
    returning 'deleted'::text, i.file_path;
end;
$$;

revoke execute on function add_certificate(text, text, text, text, date, date, text, uuid) from public, anon;
grant execute on function add_certificate(text, text, text, text, date, date, text, uuid) to authenticated;
revoke execute on function delete_certificate(uuid) from public, anon;
grant execute on function delete_certificate(uuid) to authenticated;
revoke execute on function add_insurance(uuid, text, text, text, bigint, date, text) from public, anon;
grant execute on function add_insurance(uuid, text, text, text, bigint, date, text) to authenticated;
revoke execute on function delete_insurance(uuid) from public, anon;
grant execute on function delete_insurance(uuid) to authenticated;
