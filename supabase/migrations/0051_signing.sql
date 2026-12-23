-- 2.12 Tekenen (D3, G2, DATABASE 7.1 and 7.2, ARCHITECTUUR 3.73). The zzp'er signs the assignment
-- confirmation of 2.11 through his link or in the app; a standing agreement that waits for signatures is
-- put up for signing by the company; who asked may withdraw it or send a reminder. A document is signed
-- only when every open request has a signature. A signature never changes. Everything goes through these
-- functions, called by the edge functions with the actor or the token; the browser only reads, through
-- signing_document and my_signing.

-- Ik teken niet: the request stays open until whoever asked withdraws it (D3 4).
alter table signature_requests add column declined_at timestamptz, add column decline_reason text;

-- The signed copy (documents.signed_file_path, 0050) may be read by whoever may read the original.
drop policy documents_read on storage.objects;
create policy documents_read on storage.objects
  for select using (
    bucket_id = 'documents'
    and exists (select 1 from documents d where d.file_path = objects.name or d.signed_file_path = objects.name)
  );

-- A signature is never changed or removed, not even by us (DATABASE 7.2).
create or replace function assert_signature_sealed()
returns trigger language plpgsql as $$
begin
  raise exception 'Een handtekening kan niet worden gewijzigd of verwijderd';
end $$;
create trigger signatures_sealed before update or delete on signatures
  for each row execute function assert_signature_sealed();

-- Who asked for the signatures of a document: for a confirmation the owners and planners who decide on the
-- job, for a standing agreement the company side of the relation.
create or replace function manages_signing(p_actor uuid, d documents)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(case
    when d.kind = 'agreement' then decides_booking_as(p_actor, d.booking_id)
    when d.kind = 'standing_agreement' then exists (
      select 1 from standing_agreements s join connections c on c.id = s.connection_id
       where s.id = d.standing_agreement_id and connection_side_of(p_actor, c) = 'hiring_org')
    -- A document of a project (E4.2): whoever manages the people on that project.
    when d.project_id is not null then can_manage_bookings_as(p_actor, d.org_id, d.project_id)
    else false
  end, false)
$$;

-- The company a request belongs to for the one who signs: the company that asks when he works there,
-- otherwise his own company (G2 5, werken voor twee ondernemingen).
create or replace function signing_party_org(sr signature_requests, d documents)
returns uuid language sql stable security definer set search_path = public as $$
  select case
    when exists (select 1 from org_members m where m.org_id = d.org_id and m.profile_id = sr.signer_profile_id and m.is_active)
      then d.org_id
    when d.kind = 'agreement' then (select b.worker_org_id from bookings b where b.id = d.booking_id)
    when d.kind = 'standing_agreement' then (select c.worker_org_id from standing_agreements s join connections c on c.id = s.connection_id
                                              where s.id = d.standing_agreement_id)
    when d.project_id is not null then (select b.worker_org_id from bookings b
                                         where b.project_id = d.project_id and b.worker_profile_id = sr.signer_profile_id
                                         order by b.state = 'accepted' desc, b.created_at desc limit 1)
  end
$$;

create or replace function signing_status(sr signature_requests, d documents)
returns text language sql stable security definer set search_path = public as $$
  select case
    when exists (select 1 from signatures s where s.signature_request_id = sr.id) then 'signed'
    when sr.withdrawn_at is not null or d.agreement_state = 'withdrawn' or d.withdrawn_at is not null then 'withdrawn'
    when sr.expires_at < now() then 'expired'
    else 'awaiting_signature'
  end
$$;

-- Who signs a document and who already did, in the order they were asked.
create or replace function document_signers(p_document uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'requestId', sr.id, 'name', coalesce(s.signer_name, sr.signer_name), 'signedAt', s.signed_at,
           'declinedAt', sr.declined_at) order by sr.created_at), '[]'::jsonb)
    from signature_requests sr left join signatures s on s.signature_request_id = sr.id
   where sr.document_id = p_document and (sr.withdrawn_at is null or s.id is not null)
$$;

-- One request as D3 shows it: who asks, what it is, the text, the summary, who signs (D3 3).
create or replace function signing_view(sr signature_requests)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  d documents;
  b bookings;
  s standing_agreements;
  dz dossiers;
  own signatures;
begin
  select * into d from documents where id = sr.document_id;
  select * into own from signatures where signature_request_id = sr.id;
  if d.kind = 'agreement' then
    select * into b from bookings where id = d.booking_id;
    select * into dz from dossiers where id = d.generated_from_dossier_id;
  elsif d.kind = 'standing_agreement' then
    select * into s from standing_agreements where id = d.standing_agreement_id;
  end if;
  return jsonb_build_object(
    'requestId', sr.id,
    'documentId', d.id,
    'kind', d.kind,
    'title', d.title,
    'orgName', org_display_name(d.org_id),
    'projectName', (select p.name from projects p where p.id = coalesce(b.project_id, d.project_id)),
    'agreementName', s.name,
    'bodyMd', d.body_md,
    'fileHash', d.file_hash,
    'documentState', d.agreement_state,
    'status', signing_status(sr, d),
    'signerName', sr.signer_name,
    'signerEmail', sr.signer_email,
    'expiresAt', sr.expires_at,
    'askedAt', coalesce(sr.sent_at, sr.created_at),
    'signedAt', own.signed_at,
    'declinedAt', sr.declined_at,
    'declineReason', sr.decline_reason,
    'withdrawnAt', coalesce(sr.withdrawn_at, d.withdrawn_at),
    'hasSignedCopy', d.signed_file_path is not null,
    'summary', case
      when dz.id is not null then jsonb_build_object(
        'roles', dz.snapshot -> 'content' -> 'roles',
        'startsOn', dz.snapshot -> 'content' ->> 'startsOn',
        'endsOn', dz.snapshot -> 'content' ->> 'endsOn',
        'terms', dz.snapshot -> 'content' -> 'terms' -> 'values')
      when s.id is not null then jsonb_build_object(
        'effectiveFrom', s.effective_from,
        'terms', terms_values(s.terms_set_id))
    end,
    'signers', document_signers(d.id)
  );
end $$;
revoke execute on function signing_view(signature_requests) from public, anon, authenticated;

-- The token of a signature link. A wrong token counts on the token itself, as with every link (D00).
create or replace function signature_token(p_token_hash text, out code text, out token access_tokens)
language plpgsql security definer set search_path = public as $$
begin
  select * into token from access_tokens where token_hash = p_token_hash;
  if not found then code := 'token_invalid'; token := null; return; end if;
  if token.purpose <> 'signature' then
    update access_tokens
       set failed_attempts = failed_attempts + 1,
           revoked_at = case when failed_attempts + 1 >= 5 then coalesce(revoked_at, now()) else revoked_at end
     where id = token.id;
    code := 'token_invalid'; token := null; return;
  end if;
  if token.failed_attempts >= 5 then code := 'token_blocked'; return; end if;
  code := 'ok';
end $$;
revoke execute on function signature_token(text) from public, anon, authenticated;

-- D3 with the link. A link that was used, or whose document was withdrawn, still shows what happened:
-- that he signed, with the time and the file, or that there is nothing left to sign (D3 5). An expired
-- link that was not used says only that.
create or replace function get_signing_by_token(p_token_hash text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  found record;
  sr signature_requests;
  d documents;
  status text;
begin
  found := signature_token(p_token_hash);
  if found.code <> 'ok' then return jsonb_build_object('code', found.code); end if;
  select * into sr from signature_requests where id = (found.token).subject_id;
  if sr.id is null then return jsonb_build_object('code', 'token_invalid'); end if;
  select * into d from documents where id = sr.document_id;
  status := signing_status(sr, d);
  if status = 'expired' then return jsonb_build_object('code', 'token_expired', 'orgName', org_display_name(d.org_id)); end if;
  if status = 'awaiting_signature' and sr.viewed_at is null then
    update signature_requests set viewed_at = now(), updated_at = now() where id = sr.id;
  end if;
  return jsonb_build_object('code', 'ok', 'signing', signing_view(sr),
                            'filePath', coalesce(d.signed_file_path, d.file_path));
end $$;
revoke execute on function get_signing_by_token(text) from public, anon, authenticated;
grant execute on function get_signing_by_token(text) to service_role;

-- The same in the app, with the session (G2 4): the one who signs, or who asked.
create or replace function signing_document(p_request uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  sr signature_requests;
  d documents;
  mine boolean;
begin
  select * into sr from signature_requests where id = p_request;
  if sr.id is null then return null; end if;
  select * into d from documents where id = sr.document_id;
  mine := sr.signer_profile_id = auth.uid();
  if not mine and not manages_signing(auth.uid(), d) then return null; end if;
  if mine and sr.viewed_at is null and signing_status(sr, d) = 'awaiting_signature' then
    update signature_requests set viewed_at = now(), updated_at = now() where id = sr.id;
  end if;
  return signing_view(sr) || jsonb_build_object('mine', mine,
    'filePath', coalesce(d.signed_file_path, d.file_path),
    'canRemind', not mine and signing_status(sr, d) = 'awaiting_signature');
end $$;
revoke execute on function signing_document(uuid) from public, anon;
grant execute on function signing_document(uuid) to authenticated;

-- Ondertekenen (D3 4). With the token of the link, or as the signed-in signer. The hash must be the one of
-- the document now: a document a request runs on cannot change, and the function refuses when it did.
-- The last signature makes the document signed, and a standing agreement with it; the agreement it
-- replaces ends then (ARCHITECTUUR 3.66).
create or replace function submit_signature_as(p_actor uuid, p_token_hash text, p_request uuid, p_name text,
  p_document_hash text, p_ip inet, p_user_agent text)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare
  found record;
  sr signature_requests;
  d documents;
  s standing_agreements;
  verified timestamptz;
  method text;
  name_in text := trim(coalesce(p_name, ''));
  complete boolean;
  sig_id uuid;
begin
  if p_token_hash is not null then
    found := signature_token(p_token_hash);
    if found.code <> 'ok' then return jsonb_build_object('code', found.code); end if;
    select * into sr from signature_requests where id = (found.token).subject_id for update;
    method := 'email_link';
  else
    select * into sr from signature_requests where id = p_request for update;
    if sr.id is null or sr.signer_profile_id is distinct from p_actor or p_actor is null then
      return jsonb_build_object('code', 'not_found');
    end if;
    method := 'session';
  end if;
  if sr.id is null then return jsonb_build_object('code', 'token_invalid'); end if;
  select * into d from documents where id = sr.document_id for update;
  case signing_status(sr, d)
    when 'signed' then return jsonb_build_object('code', 'token_used');
    when 'withdrawn' then return jsonb_build_object('code', 'token_revoked');
    when 'expired' then return jsonb_build_object('code', 'token_expired');
    else null;
  end case;
  if length(name_in) < 2 or length(name_in) > 200 then return jsonb_build_object('code', 'invalid_input', 'field', 'name'); end if;
  if p_ip is null then return jsonb_build_object('code', 'invalid_input'); end if;
  if p_document_hash is distinct from d.file_hash then return jsonb_build_object('code', 'conflict', 'reason', 'changed'); end if;

  -- The link went to his address: opening it is what ties the signature to him (D3 8). In the app it is
  -- the confirmed address of his account.
  if method = 'email_link' then verified := now();
  else select email_confirmed_at into verified from auth.users where id = p_actor;
  end if;
  if verified is null then return jsonb_build_object('code', 'unavailable'); end if;

  perform set_config('kordis.actor_id', coalesce(p_actor, sr.signer_profile_id)::text, true);
  insert into signatures (signature_request_id, document_hash, signer_name, signer_email, email_verified_at,
                          ip_address, user_agent, evidence)
  values (sr.id, d.file_hash, name_in, sr.signer_email, verified, p_ip, left(p_user_agent, 500),
          jsonb_build_object('method', method, 'at', now(), 'name', name_in, 'email', sr.signer_email,
                             'emailVerifiedAt', verified, 'ip', p_ip::text, 'userAgent', left(p_user_agent, 500),
                             'documentHash', d.file_hash, 'documentId', d.id, 'requestId', sr.id))
  returning id into sig_id;
  update access_tokens set used_at = now() where purpose = 'signature' and subject_id = sr.id and used_at is null;

  complete := not exists (
    select 1 from signature_requests x
     where x.document_id = d.id and x.withdrawn_at is null
       and not exists (select 1 from signatures y where y.signature_request_id = x.id));
  if complete then
    update documents set agreement_state = 'signed', updated_at = now() where id = d.id and agreement_state is not null;
    update documents set state = 'signed', updated_at = now() where id = d.id and state is not null;
    if d.kind = 'standing_agreement' then
      select * into s from standing_agreements where id = d.standing_agreement_id for update;
      update standing_agreements set state = 'signed', signed_at = now(), updated_at = now() where id = s.id;
      if s.supersedes_id is not null then
        update standing_agreements set state = 'ended', ended_at = now(), ended_reason = 'superseded', updated_at = now()
         where id = s.supersedes_id and state = 'signed';
      end if;
    end if;
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
    select distinct x.signer_profile_id, signing_party_org(x, d), 'document_signed', 'documents', d.id
      from signature_requests x where x.document_id = d.id and x.withdrawn_at is null and x.signer_profile_id is not null;
  end if;

  return jsonb_build_object(
    'code', 'ok', 'complete', complete, 'documentId', d.id, 'title', d.title, 'filePath', d.file_path,
    'orgId', d.org_id, 'orgName', org_display_name(d.org_id), 'signedAt', now(), 'signerName', name_in,
    'emails', (select coalesce(jsonb_agg(distinct x.signer_email), '[]') from signature_requests x
                where x.document_id = d.id and x.withdrawn_at is null),
    'evidence', (select coalesce(jsonb_agg(y.evidence order by y.signed_at), '[]')
                   from signatures y join signature_requests x on x.id = y.signature_request_id
                  where x.document_id = d.id));
end $$;
revoke execute on function submit_signature_as(uuid, text, uuid, text, text, inet, text) from public, anon, authenticated;
grant execute on function submit_signature_as(uuid, text, uuid, text, text, inet, text) to service_role;

-- The signed copy, once the function made it (D3 4, Het document bewaren).
create or replace function attach_signed_copy_as(p_document uuid, p_path text)
returns text language plpgsql security definer set search_path = public as $$
begin
  update documents set signed_file_path = p_path, updated_at = now()
   where id = p_document and coalesce(agreement_state::text, state::text) = 'signed' and signed_file_path is null;
  return case when found then 'ok' else 'conflict' end;
end $$;
revoke execute on function attach_signed_copy_as(uuid, text) from public, anon, authenticated;
grant execute on function attach_signed_copy_as(uuid, text) to service_role;

-- Ik teken niet (D3 4): with a reason, which may be empty. Whoever asked hears it; the request stays open.
create or replace function decline_signature_as(p_actor uuid, p_token_hash text, p_request uuid, p_reason text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  found record;
  sr signature_requests;
  d documents;
begin
  if p_token_hash is not null then
    found := signature_token(p_token_hash);
    if found.code <> 'ok' then return jsonb_build_object('code', found.code); end if;
    select * into sr from signature_requests where id = (found.token).subject_id for update;
  else
    select * into sr from signature_requests where id = p_request for update;
    if sr.id is null or p_actor is null or sr.signer_profile_id is distinct from p_actor then
      return jsonb_build_object('code', 'not_found');
    end if;
  end if;
  if sr.id is null then return jsonb_build_object('code', 'token_invalid'); end if;
  select * into d from documents where id = sr.document_id;
  if signing_status(sr, d) <> 'awaiting_signature' then return jsonb_build_object('code', 'conflict'); end if;
  if sr.declined_at is not null then return jsonb_build_object('code', 'conflict', 'reason', 'declined'); end if;
  if length(coalesce(p_reason, '')) > 2000 then return jsonb_build_object('code', 'invalid_input', 'field', 'reason'); end if;

  perform set_config('kordis.actor_id', coalesce(p_actor, sr.signer_profile_id)::text, true);
  update signature_requests set declined_at = now(), decline_reason = nullif(trim(coalesce(p_reason, '')), ''), updated_at = now()
   where id = sr.id;
  insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
  select m.profile_id, d.org_id, 'signature_declined', 'documents', d.id
    from org_members m
   where m.org_id = d.org_id and m.is_active and m.role in ('owner', 'planner')
     and m.profile_id is distinct from sr.signer_profile_id;
  return jsonb_build_object('code', 'ok', 'documentId', d.id, 'title', d.title, 'signerName', sr.signer_name,
    'orgName', org_display_name(d.org_id), 'bookingId', d.booking_id, 'standingAgreementId', d.standing_agreement_id,
    'emails', (select coalesce(jsonb_agg(distinct p.email), '[]') from org_members m join profiles p on p.id = m.profile_id
                where m.org_id = d.org_id and m.is_active and m.role in ('owner', 'planner')
                  and m.profile_id is distinct from sr.signer_profile_id));
end $$;
revoke execute on function decline_signature_as(uuid, text, uuid, text) from public, anon, authenticated;
grant execute on function decline_signature_as(uuid, text, uuid, text) to service_role;

-- Klaarzetten om te tekenen (E12 4): only the company side, on an agreement that waits for signatures and
-- has no document yet. In two parts, as with locking: this gives what the pdf needs, attach makes the rest.
create or replace function prepare_agreement_signature_as(p_actor uuid, p_agreement uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  s standing_agreements;
  c connections;
  worker_owner uuid;
  tp agreement_templates;
begin
  select * into s from standing_agreements where id = p_agreement;
  if s.id is null then return jsonb_build_object('code', 'not_found'); end if;
  select * into c from connections where id = s.connection_id;
  if connection_side_of(p_actor, c) is distinct from 'hiring_org' then return jsonb_build_object('code', 'not_found'); end if;
  if s.state <> 'awaiting_signature' then return jsonb_build_object('code', 'conflict'); end if;
  if exists (select 1 from documents x where x.standing_agreement_id = s.id and x.agreement_state <> 'withdrawn') then
    return jsonb_build_object('code', 'locked');
  end if;
  select * into tp from agreement_templates where key = 'standing_agreement' and is_current;
  if tp.id is null then return jsonb_build_object('code', 'unavailable'); end if;
  select m.profile_id into worker_owner from org_members m
   where m.org_id = c.worker_org_id and m.is_active and m.role = 'owner' order by m.created_at limit 1;
  if worker_owner is null then return jsonb_build_object('code', 'conflict'); end if;
  return jsonb_build_object(
    'code', 'ok',
    'agreementId', s.id,
    'orgId', c.hiring_org_id,
    'name', s.name,
    'effectiveFrom', s.effective_from,
    'terms', (select to_jsonb(ts) from terms_sets ts where ts.id = s.terms_set_id),
    'body', tp.body_md,
    'templateTitle', t(tp.name),
    'actorName', person_name(p_actor),
    'workerName', person_name(worker_owner),
    'parties', jsonb_build_array(
      (select jsonb_build_object('side', 'hiring_org', 'name', o.name, 'legalName', o.legal_name, 'countryCode', o.country_code,
              'registrationKind', o.registration_kind, 'registrationNumber', o.registration_number, 'vatNumber', o.vat_number)
         from organizations o where o.id = c.hiring_org_id),
      (select jsonb_build_object('side', 'worker', 'name', o.name, 'legalName', o.legal_name, 'countryCode', o.country_code,
              'registrationKind', o.registration_kind, 'registrationNumber', o.registration_number, 'vatNumber', o.vat_number)
         from organizations o where o.id = c.worker_org_id)),
    'insurance', (select jsonb_build_object('insurer', i.insurer, 'policyNumber', i.policy_number, 'validUntil', i.valid_until)
                    from org_insurances i
                   where i.org_id = c.worker_org_id and i.archived_at is null and (i.valid_until is null or i.valid_until >= current_date)
                   order by i.valid_until desc nulls first limit 1)
  );
end $$;
revoke execute on function prepare_agreement_signature_as(uuid, uuid) from public, anon, authenticated;
grant execute on function prepare_agreement_signature_as(uuid, uuid) to service_role;

create or replace function attach_agreement_document_as(p_actor uuid, p_agreement uuid, p_file_path text,
  p_file_hash text, p_body text, p_token_hash text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  s standing_agreements;
  c connections;
  actor profiles;
  worker_owner uuid;
  worker_email text;
  doc_id uuid;
  worker_request uuid;
  expires timestamptz := now() + make_interval(days => setting_int('link_days_signature'));
begin
  select * into s from standing_agreements where id = p_agreement for update;
  if s.id is null then return jsonb_build_object('code', 'not_found'); end if;
  select * into c from connections where id = s.connection_id;
  if connection_side_of(p_actor, c) is distinct from 'hiring_org' then return jsonb_build_object('code', 'not_found'); end if;
  if s.state <> 'awaiting_signature' then return jsonb_build_object('code', 'conflict'); end if;
  if p_file_path is null or p_file_hash !~ '^[0-9a-f]{64}$' or p_token_hash is null then
    return jsonb_build_object('code', 'invalid_input');
  end if;
  if exists (select 1 from documents x where x.standing_agreement_id = s.id and x.agreement_state <> 'withdrawn') then
    return jsonb_build_object('code', 'locked');
  end if;
  select * into actor from profiles where id = p_actor;
  select m.profile_id into worker_owner from org_members m
   where m.org_id = c.worker_org_id and m.is_active and m.role = 'owner' order by m.created_at limit 1;
  if worker_owner is null then return jsonb_build_object('code', 'conflict'); end if;
  select email into worker_email from profiles where id = worker_owner;

  perform set_config('kordis.actor_id', p_actor::text, true);
  insert into documents (standing_agreement_id, org_id, kind, title, file_path, file_hash, agreement_state,
                         template_id, uploaded_by, body_md)
  values (s.id, c.hiring_org_id, 'standing_agreement',
          (select t(tp.name) from agreement_templates tp where tp.key = 'standing_agreement' and tp.is_current) || ' ' || s.name,
          p_file_path, p_file_hash, 'awaiting_signature',
          (select id from agreement_templates where key = 'standing_agreement' and is_current), p_actor, p_body)
  returning id into doc_id;
  -- Both sign: who put it up through G2 in the app, the zzp'er through his link or in the app.
  insert into signature_requests (document_id, signer_profile_id, signer_email, signer_name, expires_at, sent_at)
  values (doc_id, p_actor, actor.email, person_name(p_actor), expires, now());
  insert into signature_requests (document_id, signer_profile_id, signer_email, signer_name, expires_at, sent_at)
  values (doc_id, worker_owner, worker_email, person_name(worker_owner), expires, now())
  returning id into worker_request;
  insert into access_tokens (purpose, token_hash, subject_id, org_id, email, expires_at, created_by)
  values ('signature', p_token_hash, worker_request, c.hiring_org_id, worker_email, expires, p_actor);
  insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
  values (worker_owner, c.worker_org_id, 'signature_requested', 'documents', doc_id);
  return jsonb_build_object('code', 'ok', 'documentId', doc_id, 'workerEmail', worker_email,
                            'workerName', person_name(worker_owner), 'orgName', org_display_name(c.hiring_org_id),
                            'title', (select title from documents where id = doc_id));
end $$;
revoke execute on function attach_agreement_document_as(uuid, uuid, text, text, text, text) from public, anon, authenticated;
grant execute on function attach_agreement_document_as(uuid, uuid, text, text, text, text) to service_role;

-- Intrekken (E8 4, E12 4): only while it waits for signatures. The open requests and their links lapse;
-- whoever had not signed hears it. A standing agreement stays on Wacht op handtekening and can be put up
-- again.
create or replace function withdraw_agreement_as(p_actor uuid, p_document uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  d documents;
  emails jsonb;
begin
  select * into d from documents where id = p_document for update;
  if d.id is null or not manages_signing(p_actor, d) then
    return jsonb_build_object('code', 'not_found');
  end if;
  -- An agreement only while it waits; a document of a project as long as it is not withdrawn (E4.2 4).
  if d.kind in ('agreement', 'standing_agreement') and d.agreement_state <> 'awaiting_signature' then
    return jsonb_build_object('code', 'conflict');
  end if;
  if d.withdrawn_at is not null then return jsonb_build_object('code', 'conflict'); end if;
  select coalesce(jsonb_agg(distinct sr.signer_email), '[]') into emails
    from signature_requests sr
   where sr.document_id = d.id and sr.withdrawn_at is null and sr.signer_profile_id is distinct from p_actor
     and not exists (select 1 from signatures s where s.signature_request_id = sr.id);

  perform set_config('kordis.actor_id', p_actor::text, true);
  update documents set agreement_state = case when agreement_state is null then null else 'withdrawn'::agreement_state end,
                       withdrawn_at = now(), updated_at = now() where id = d.id;
  update signature_requests sr set withdrawn_at = now(), updated_at = now()
   where sr.document_id = d.id and sr.withdrawn_at is null
     and not exists (select 1 from signatures s where s.signature_request_id = sr.id);
  update access_tokens set revoked_at = now()
   where purpose = 'signature' and revoked_at is null
     and subject_id in (select id from signature_requests where document_id = d.id);
  return jsonb_build_object('code', 'ok', 'documentId', d.id, 'title', d.title, 'orgName', org_display_name(d.org_id),
                            'emails', emails, 'bookingId', d.booking_id, 'standingAgreementId', d.standing_agreement_id,
                            'projectId', d.project_id);
end $$;
revoke execute on function withdraw_agreement_as(uuid, uuid) from public, anon, authenticated;
grant execute on function withdraw_agreement_as(uuid, uuid) to service_role;

-- Herinner (G2 4): by whoever asked, at most once a day per request, with a fresh link. The old link keeps
-- working until it expires.
create or replace function remind_signature_as(p_actor uuid, p_request uuid, p_token_hash text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  sr signature_requests;
  d documents;
begin
  select * into sr from signature_requests where id = p_request for update;
  if sr.id is null then return jsonb_build_object('code', 'not_found'); end if;
  select * into d from documents where id = sr.document_id;
  if not manages_signing(p_actor, d) or sr.signer_profile_id = p_actor then return jsonb_build_object('code', 'not_found'); end if;
  if signing_status(sr, d) <> 'awaiting_signature' then return jsonb_build_object('code', 'conflict'); end if;
  if sr.sent_at > now() - interval '1 day' then return jsonb_build_object('code', 'conflict', 'reason', 'recent'); end if;
  if p_token_hash is null then return jsonb_build_object('code', 'invalid_input'); end if;
  perform set_config('kordis.actor_id', p_actor::text, true);
  update signature_requests set sent_at = now(), updated_at = now() where id = sr.id;
  insert into access_tokens (purpose, token_hash, subject_id, org_id, email, expires_at, created_by)
  values ('signature', p_token_hash, sr.id, d.org_id, sr.signer_email, sr.expires_at, p_actor);
  return jsonb_build_object('code', 'ok', 'email', sr.signer_email, 'orgName', org_display_name(d.org_id), 'title', d.title);
end $$;
revoke execute on function remind_signature_as(uuid, uuid, text) from public, anon, authenticated;
grant execute on function remind_signature_as(uuid, uuid, text) to service_role;

-- G2: the three tabs for the company one works for now, and whether something waits in another one.
create or replace function my_signing(p_org uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  me uuid := auth.uid();
begin
  if me is null or not exists (select 1 from org_members m where m.org_id = p_org and m.profile_id = me and m.is_active) then
    return null;
  end if;
  return jsonb_build_object(
    'mine', coalesce((
      select jsonb_agg(row order by row ->> 'askedAt' desc) from (
        select jsonb_build_object('requestId', sr.id, 'kind', d.kind, 'title', d.title, 'from', org_display_name(d.org_id),
               'projectName', coalesce((select p.name from bookings b join projects p on p.id = b.project_id where b.id = d.booking_id),
                                       (select p.name from projects p where p.id = d.project_id)),
               'agreementName', (select s.name from standing_agreements s where s.id = d.standing_agreement_id),
               'askedAt', coalesce(sr.sent_at, sr.created_at), 'expiresAt', sr.expires_at,
               'status', signing_status(sr, d)) row
          from signature_requests sr join documents d on d.id = sr.document_id
         where sr.signer_profile_id = me and signing_party_org(sr, d) = p_org
           and signing_status(sr, d) in ('awaiting_signature', 'expired')) x), '[]'::jsonb),
    'others', coalesce((
      select jsonb_agg(row order by row ->> 'askedAt' desc) from (
        select jsonb_build_object('requestId', sr.id, 'kind', d.kind, 'title', d.title, 'from', sr.signer_name,
               'projectName', coalesce((select p.name from bookings b join projects p on p.id = b.project_id where b.id = d.booking_id),
                                       (select p.name from projects p where p.id = d.project_id)),
               'agreementName', (select s.name from standing_agreements s where s.id = d.standing_agreement_id),
               'askedAt', coalesce(sr.sent_at, sr.created_at), 'expiresAt', sr.expires_at,
               'status', signing_status(sr, d), 'declinedAt', sr.declined_at,
               'canRemind', sr.sent_at <= now() - interval '1 day') row
          from signature_requests sr join documents d on d.id = sr.document_id
         where d.org_id = p_org and sr.signer_profile_id is distinct from me and manages_signing(me, d)
           and signing_status(sr, d) in ('awaiting_signature', 'expired')) x), '[]'::jsonb),
    'signed', coalesce((
      select jsonb_agg(row order by row ->> 'signedAt' desc) from (
        select jsonb_build_object('requestId', sr.id, 'kind', d.kind, 'title', d.title, 'from', org_display_name(d.org_id),
               'projectName', coalesce((select p.name from bookings b join projects p on p.id = b.project_id where b.id = d.booking_id),
                                       (select p.name from projects p where p.id = d.project_id)),
               'agreementName', (select s.name from standing_agreements s where s.id = d.standing_agreement_id),
               'askedAt', coalesce(sr.sent_at, sr.created_at), 'expiresAt', sr.expires_at,
               'signedAt', s.signed_at, 'status', 'signed',
               'withdrawn', d.agreement_state = 'withdrawn' or d.withdrawn_at is not null) row
          from signature_requests sr join documents d on d.id = sr.document_id
          join signatures s on s.signature_request_id = sr.id
         where sr.signer_profile_id = me and signing_party_org(sr, d) = p_org) x), '[]'::jsonb),
    'otherOrg', (
      select org_display_name(signing_party_org(sr, d))
        from signature_requests sr join documents d on d.id = sr.document_id
       where sr.signer_profile_id = me and signing_party_org(sr, d) is distinct from p_org
         and signing_status(sr, d) = 'awaiting_signature'
       limit 1)
  );
end $$;
revoke execute on function my_signing(uuid) from public, anon;
grant execute on function my_signing(uuid) to authenticated;

-- The number in the menu: what waits on you in this company (G2 8).
create or replace function signing_waiting(p_org uuid)
returns integer language sql stable security definer set search_path = public as $$
  select count(*)::integer
    from signature_requests sr join documents d on d.id = sr.document_id
   where sr.signer_profile_id = auth.uid() and signing_party_org(sr, d) = p_org
     and signing_status(sr, d) = 'awaiting_signature'
$$;
revoke execute on function signing_waiting(uuid) from public, anon;
grant execute on function signing_waiting(uuid) to authenticated;

-- A dossier that is withdrawn takes its confirmation along: nobody signs what no longer holds (E8 4).
create or replace function withdraw_confirmation_with_dossier()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.state = 'withdrawn' and old.state = 'locked' then
    update signature_requests sr set withdrawn_at = now(), updated_at = now()
      from documents d
     where d.generated_from_dossier_id = new.id and d.agreement_state = 'awaiting_signature'
       and sr.document_id = d.id and sr.withdrawn_at is null
       and not exists (select 1 from signatures s where s.signature_request_id = sr.id);
    update access_tokens set revoked_at = now()
     where purpose = 'signature' and revoked_at is null
       and subject_id in (select sr.id from signature_requests sr join documents d on d.id = sr.document_id
                           where d.generated_from_dossier_id = new.id);
    update documents set agreement_state = 'withdrawn', withdrawn_at = now(), updated_at = now()
     where generated_from_dossier_id = new.id and agreement_state = 'awaiting_signature';
  end if;
  return new;
end $$;
create trigger dossiers_withdraw_confirmation after update of state on dossiers
  for each row execute function withdraw_confirmation_with_dossier();

-- E12 and F9: per standing agreement also which side you are and its document to sign, if there is one:
-- your own request, so Tekenen opens it, and who signed (E12 4).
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
      'side', me,
      'signing', (
        select jsonb_build_object(
          'document_id', d.id, 'state', d.agreement_state,
          'my_request_id', (select sr.id from signature_requests sr
                             where sr.document_id = d.id and sr.signer_profile_id = auth.uid() and sr.withdrawn_at is null limit 1),
          'signers', document_signers(d.id))
          from documents d
         where d.standing_agreement_id = s.id and d.agreement_state <> 'withdrawn'
         order by d.created_at desc limit 1),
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
