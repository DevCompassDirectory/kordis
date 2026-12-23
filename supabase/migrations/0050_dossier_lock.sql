-- 2.11 Vastleggen (E8 4, DATABASE 6.3, 6.4 and 7.1, DOSSIER 10.5, ARCHITECTUUR 3.72). lock-dossier freezes the
-- dossier in a snapshot with a hash, makes the assignment confirmation, signs it for who locks, and asks the
-- zzp'er to sign. After locking nobody changes the dossier, not even we: the row itself is sealed.

-- A locked dossier only goes on to withdrawn, with when, who and why; nothing else in the row changes. A
-- withdrawn dossier never changes again. Deleting either is refused. This holds for every role, the service
-- role included (DATABASE 6.4).
create or replace function assert_dossier_sealed()
returns trigger language plpgsql as $$
declare
  live text[] := array['state', 'withdrawn_at', 'withdrawn_by', 'withdrawn_reason', 'updated_at'];
begin
  if tg_op = 'DELETE' then
    if old.state <> 'draft' then raise exception 'Dossier is vastgelegd en kan niet meer worden gewijzigd'; end if;
    return old;
  end if;
  if old.state = 'draft' then return new; end if;
  if old.state = 'locked' and new.state = 'withdrawn' and (to_jsonb(new) - live) = (to_jsonb(old) - live) then
    return new;
  end if;
  raise exception 'Dossier is vastgelegd en kan niet meer worden gewijzigd';
end $$;
create trigger dossiers_sealed before update or delete on dossiers
  for each row execute function assert_dossier_sealed();

-- A decision belongs to a draft, and is only written through record_dossier_decision.
drop policy if exists decisions_insert on dossier_decisions;
create trigger dossier_decisions_immutable
  before insert or update or delete on dossier_decisions
  for each row execute function assert_dossier_unlocked();

-- The content of E8 that is frozen at locking (DATABASE 6.3): everything but the state, who locked or
-- withdrew, and the documents. Internal: dossier_view and lock_dossier_as call it.
create or replace function dossier_content(p_dossier uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  d dossiers;
  b bookings;
  p projects;
  v checklist_versions;
  person text;
  sa standing_agreements;
begin
  select * into d from dossiers where id = p_dossier;
  select * into b from bookings where id = d.booking_id;
  select * into p from projects where id = b.project_id;
  select * into v from checklist_versions where id = d.checklist_version_id;
  select * into sa from standing_agreements where id = b.standing_agreement_id;
  person := coalesce(nullif(person_name(b.worker_profile_id), ''), b.invite_name, b.invite_email);

  return jsonb_build_object(
    'id', d.id,
    'bookingId', b.id,
    'bookingState', b.state,
    'projectId', p.id,
    'projectName', p.name,
    'personName', person,
    'orgName', org_display_name(b.hiring_org_id),
    'startsOn', b.starts_on,
    'endsOn', b.ends_on,
    'isChain', b.parent_booking_id is not null,
    'roles', (select coalesce(jsonb_agg(pr.name order by pr.name), '[]')
                from booking_roles br join project_roles pr on pr.id = br.project_role_id where br.booking_id = b.id),
    'outcome', d.outcome,
    'confirmedBy', person_name(d.answers_confirmed_by),
    'confirmedAt', d.answers_confirmed_at,
    'proceeded', exists (select 1 from dossier_decisions x where x.dossier_id = d.id and x.decision = 'proceed'),
    'source', jsonb_build_object('version', v.version, 'note', v.source_note, 'url', v.source_url,
                                 'lastCheckedAt', v.last_checked_at),
    'terms', jsonb_build_object(
        'values', terms_values(b.terms_set_id),
        'agreementName', sa.name,
        'agreementFrom', sa.effective_from,
        'agreementSignedAt', sa.signed_at),
    'decisions', (select coalesce(jsonb_agg(jsonb_build_object('decision', x.decision, 'rationale', x.rationale,
                                                               'by', person_name(x.decided_by), 'at', x.decided_at)
                                            order by x.decided_at), '[]')
                    from dossier_decisions x where x.dossier_id = d.id),
    'viewpoints', case when d.outcome is null then '[]'::jsonb else (
      select coalesce(jsonb_agg(jsonb_build_object(
          'key', s ->> 'key',
          'name', (select t(q.viewpoint_name) from checklist_questions q
                    where q.checklist_version_id = d.checklist_version_id and q.viewpoint_key = s ->> 'key' limit 1),
          'direction', s ->> 'direction',
          'note', (select n.note from dossier_viewpoint_notes n where n.dossier_id = d.id and n.viewpoint_key = s ->> 'key'),
          'includeClause', coalesce((select n.include_clause from dossier_viewpoint_notes n
                                      where n.dossier_id = d.id and n.viewpoint_key = s ->> 'key'), false),
          'clause', case when s ->> 'direction' = 'employment' then coalesce(
              (select n.clause_text from dossier_viewpoint_notes n where n.dossier_id = d.id and n.viewpoint_key = s ->> 'key'),
              proposed_clause(d.id, s ->> 'key')) end,
          'questions', (
            select coalesce(jsonb_agg(jsonb_build_object(
                'number', q.sort_order,
                'question', t(q.question),
                'answer', (select t(o -> 'label') from jsonb_array_elements(q.options) o where o ->> 'value' = a.value),
                'note', a.note,
                'source', a.source,
                'roleName', (select pr.name from project_roles pr where pr.id = a.project_role_id),
                'roleValues', (select coalesce(jsonb_agg(jsonb_build_object(
                                   'roleName', rv ->> 'role_name',
                                   'label', (select t(o -> 'label') from jsonb_array_elements(q.options) o where o ->> 'value' = rv ->> 'value'))), '[]')
                                 from jsonb_array_elements(coalesce(a.role_values, '[]')) rv))
              order by q.sort_order), '[]')
              from checklist_questions q
              join dossier_answers a on a.question_id = q.id and a.dossier_id = d.id
             where q.checklist_version_id = d.checklist_version_id and q.viewpoint_key = s ->> 'key'))
        order by ord), '[]')
        from jsonb_array_elements(d.outcome_summary) with ordinality as x(s, ord)) end);
end $$;
revoke execute on function dossier_content(uuid) from public, anon, authenticated;

-- What is frozen besides the content (DATABASE 6.3): the certificates and the intake of the zzp'er at that
-- moment, the trail of proposals, the fast route, the parties with their country. The inquiry comes with 2.14.
create or replace function dossier_snapshot(p_dossier uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  d dossiers;
  b bookings;
  sa standing_agreements;
  parties jsonb;
begin
  select * into d from dossiers where id = p_dossier;
  select * into b from bookings where id = d.booking_id;
  select * into sa from standing_agreements where id = b.standing_agreement_id;
  select jsonb_agg(jsonb_build_object(
           'side', s.side, 'name', org_display_name(o.id), 'legalName', o.legal_name, 'countryCode', o.country_code,
           'registrationKind', o.registration_kind, 'registrationNumber', o.registration_number, 'vatNumber', o.vat_number)
         order by s.ord)
    into parties
    from (values (b.hiring_org_id, 'hiring_org', 1), (b.worker_org_id, 'worker', 2)) as s(org_id, side, ord)
    join organizations o on o.id = s.org_id;
  return jsonb_build_object(
    'version', 1,
    'content', dossier_content(d.id),
    'requirements', (select coalesce(jsonb_agg(jsonb_build_object('roleName', pr.name,
                        'certificates', (select coalesce(jsonb_agg(coalesce(prc.custom_name, t(ct.name)) order by 1), '[]')
                                           from project_role_certificates prc join certificate_types ct on ct.key = prc.type_key
                                          where prc.project_role_id = pr.id)) order by pr.name), '[]')
                       from booking_roles br join project_roles pr on pr.id = br.project_role_id where br.booking_id = b.id),
    'certificates', (select coalesce(jsonb_agg(jsonb_build_object(
                        'name', coalesce(pc.custom_name, t(ct.name)), 'issuer', pc.issuer_name, 'issuedOn', pc.issued_on,
                        'validUntil', pc.valid_until,
                        'validThroughJob', pc.valid_until is null or pc.valid_until >= b.ends_on) order by 1), '[]')
                       from profile_certificates pc join certificate_types ct on ct.key = pc.type_key
                      where pc.profile_id = b.worker_profile_id and pc.archived_at is null),
    'intake', intake_summary_for(b.worker_profile_id, b.starts_on),
    'fastRoute', case when b.intake_confirmed_at is not null then
                   jsonb_build_object('intakeId', b.intake_confirmed_id, 'confirmedAt', b.intake_confirmed_at) end,
    'terms', jsonb_build_object(
        'agreementName', sa.name, 'agreementFrom', sa.effective_from, 'agreementSignedAt', sa.signed_at,
        'proposals', (select coalesce(jsonb_agg(jsonb_build_object('side', tp.side, 'by', person_name(tp.proposed_by),
                                                                   'state', tp.state, 'at', tp.created_at,
                                                                   'values', terms_values(tp.terms_set_id))
                                                order by tp.created_at), '[]')
                        from terms_proposals tp where tp.booking_id = b.id)),
    'inquiry', null,
    'place', (select nullif(concat_ws(', ', nullif(pj.location_name, ''), nullif(pj.city, '')), '') from projects pj where pj.id = b.project_id),
    'deviates', sa.id is not null and b.terms_set_id is distinct from sa.terms_set_id,
    'parties', coalesce(parties, '[]'),
    'foreign', exists (select 1 from jsonb_array_elements(coalesce(parties, '[]')) x where x ->> 'countryCode' <> 'NL'));
end $$;
revoke execute on function dossier_snapshot(uuid) from public, anon, authenticated;

-- The sha256 of a snapshot, always the same for the same snapshot: jsonb keeps its keys in one order.
create or replace function snapshot_hash_of(p_snapshot jsonb)
returns text language sql immutable as $$
  select encode(sha256(convert_to(p_snapshot::text, 'UTF8')), 'hex')
$$;

-- Vastleggen, part one (lock-dossier). Owner or planner, on a draft with an outcome; at Twijfel only after
-- Toch doorgaan; at Aandachtspunten only with a note at every viewpoint that asks for attention; and the
-- template has to be there. All or nothing: snapshot, hash and the state. A locked dossier without its
-- confirmation answers resume, so lock-dossier goes on with the confirmation and never locks twice.
create or replace function lock_dossier_as(p_actor uuid, p_dossier uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  d dossiers;
  b bookings;
  tpl agreement_templates;
  snap jsonb;
  missing int;
begin
  select * into d from dossiers where id = p_dossier for update;
  if d.id is null then return jsonb_build_object('code', 'not_found'); end if;
  select * into b from bookings where id = d.booking_id;
  if not can_manage_bookings_as(p_actor, b.hiring_org_id, b.project_id) then return jsonb_build_object('code', 'not_found'); end if;
  if not decides_booking_as(p_actor, b.id) then return jsonb_build_object('code', 'forbidden'); end if;
  if d.state = 'withdrawn' then return jsonb_build_object('code', 'conflict'); end if;
  select * into tpl from agreement_templates where key = 'assignment_confirmation' and is_current;

  if d.state = 'locked' then
    if exists (select 1 from documents x where x.generated_from_dossier_id = d.id and x.kind = 'agreement') then
      return jsonb_build_object('code', 'locked');
    end if;
  else
    if d.outcome is null or d.answers_confirmed_at is null then return jsonb_build_object('code', 'incomplete'); end if;
    if d.outcome = 'doubt' and not exists (select 1 from dossier_decisions x where x.dossier_id = d.id and x.decision = 'proceed') then
      return jsonb_build_object('code', 'decision_required');
    end if;
    select count(*) into missing
      from jsonb_array_elements(d.outcome_summary) s
     where s ->> 'direction' = 'employment'
       and not exists (select 1 from dossier_viewpoint_notes n
                        where n.dossier_id = d.id and n.viewpoint_key = s ->> 'key' and n.note is not null);
    if missing > 0 then return jsonb_build_object('code', 'note_required', 'missing', missing); end if;
    if tpl.id is null then return jsonb_build_object('code', 'unavailable'); end if;

    perform set_config('kordis.actor_id', p_actor::text, true);
    snap := dossier_snapshot(d.id);
    update dossiers set state = 'locked', locked_at = now(), locked_by = p_actor, snapshot = snap,
                        snapshot_hash = snapshot_hash_of(snap), updated_at = now()
     where id = d.id
     returning * into d;
  end if;
  if tpl.id is null then return jsonb_build_object('code', 'unavailable'); end if;

  return jsonb_build_object(
    'code', case when d.locked_at < now() then 'resume' else 'ok' end,
    'dossierId', d.id, 'bookingId', b.id, 'projectId', b.project_id,
    'orgId', b.hiring_org_id,
    'snapshot', d.snapshot, 'snapshotHash', d.snapshot_hash,
    'lockedBy', person_name(d.locked_by), 'lockedAt', d.locked_at,
    'templateId', tpl.id, 'templateVersion', tpl.version, 'body', tpl.body_md,
    'workerName', coalesce(nullif(person_name(b.worker_profile_id), ''), b.invite_name),
    'workerEmail', coalesce((select email from profiles where id = b.worker_profile_id), b.invite_email),
    'orgName', org_display_name(b.hiring_org_id),
    'projectName', (select name from projects where id = b.project_id));
end $$;
revoke execute on function lock_dossier_as(uuid, uuid) from public, anon, authenticated;
grant execute on function lock_dossier_as(uuid, uuid) to service_role;

-- Vastleggen, part two (lock-dossier, DATABASE 7.1): the confirmation as a document waiting for signatures,
-- the signature of who locked under it with its evidence, and the request for the zzp'er with its link.
-- Only once per dossier.
-- The text of a document Kordis makes, as it was filled in: D3 shows it on the page, not only as a file.
alter table documents add column body_md text;
-- The signed copy with the evidence sheet behind it (2.12). The original stays as it was signed.
alter table documents add column signed_file_path text;

create or replace function attach_confirmation_as(p_actor uuid, p_dossier uuid, p_file_path text, p_file_hash text,
  p_token_hash text, p_ip inet, p_user_agent text, p_body text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  d dossiers;
  b bookings;
  actor profiles;
  worker_email text;
  worker_name text;
  verified timestamptz;
  doc_id uuid;
  own_request uuid;
  worker_request uuid;
  expires timestamptz := now() + make_interval(days => setting_int('link_days_signature'));
begin
  select * into d from dossiers where id = p_dossier;
  if d.id is null or d.state <> 'locked' then return jsonb_build_object('code', 'conflict'); end if;
  select * into b from bookings where id = d.booking_id;
  if not decides_booking_as(p_actor, b.id) then return jsonb_build_object('code', 'not_found'); end if;
  if p_file_path is null or p_file_hash !~ '^[0-9a-f]{64}$' or p_token_hash is null or p_ip is null then
    return jsonb_build_object('code', 'invalid_input');
  end if;
  perform pg_advisory_xact_lock(hashtextextended(d.id::text, 0));
  if exists (select 1 from documents x where x.generated_from_dossier_id = d.id and x.kind = 'agreement') then
    return jsonb_build_object('code', 'locked');
  end if;
  select * into actor from profiles where id = p_actor;
  select email_confirmed_at into verified from auth.users where id = p_actor;
  if verified is null then return jsonb_build_object('code', 'unavailable'); end if;
  worker_email := coalesce((select email from profiles where id = b.worker_profile_id), b.invite_email);
  worker_name := coalesce(nullif(person_name(b.worker_profile_id), ''), b.invite_name, worker_email);

  perform set_config('kordis.actor_id', p_actor::text, true);
  insert into documents (booking_id, org_id, kind, title, file_path, file_hash, agreement_state, template_id,
                         generated_from_dossier_id, uploaded_by, body_md)
  values (b.id, b.hiring_org_id, 'agreement',
          (select t(tp.name) from agreement_templates tp where tp.key = 'assignment_confirmation' and tp.is_current)
            || ' ' || (select name from projects where id = b.project_id),
          p_file_path, p_file_hash, 'awaiting_signature',
          (select id from agreement_templates where key = 'assignment_confirmation' and is_current),
          d.id, p_actor, p_body)
  returning id into doc_id;

  insert into signature_requests (document_id, signer_profile_id, signer_email, signer_name, expires_at, sent_at, viewed_at)
  values (doc_id, p_actor, actor.email, person_name(p_actor), expires, now(), now())
  returning id into own_request;
  insert into signatures (signature_request_id, document_hash, signer_name, signer_email, email_verified_at,
                          ip_address, user_agent, evidence)
  values (own_request, p_file_hash, person_name(p_actor), actor.email, verified, p_ip, left(p_user_agent, 500),
          jsonb_build_object('method', 'click', 'at', now(), 'name', person_name(p_actor), 'email', actor.email,
                             'emailVerifiedAt', verified, 'ip', p_ip::text, 'userAgent', left(p_user_agent, 500),
                             'documentHash', p_file_hash, 'snapshotHash', d.snapshot_hash, 'dossierId', d.id,
                             'role', 'locked_dossier'));

  insert into signature_requests (document_id, signer_profile_id, signer_email, signer_name, expires_at, sent_at)
  values (doc_id, b.worker_profile_id, worker_email, worker_name, expires, now())
  returning id into worker_request;
  insert into access_tokens (purpose, token_hash, subject_id, org_id, email, expires_at, created_by)
  values ('signature', p_token_hash, worker_request, b.hiring_org_id, worker_email, expires, p_actor);

  return jsonb_build_object('code', 'ok', 'documentId', doc_id, 'requestId', worker_request,
                            'workerEmail', worker_email, 'workerName', worker_name);
end $$;
revoke execute on function attach_confirmation_as(uuid, uuid, text, text, text, inet, text, text) from public, anon, authenticated;
grant execute on function attach_confirmation_as(uuid, uuid, text, text, text, inet, text, text) to service_role;

-- E8 after locking reads the snapshot, not the loose tables (E8 6): what it shows is what was frozen. Live
-- are only the state, who locked or withdrew, and the documents with their signatures.
create or replace function dossier_view(p_dossier uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  d dossiers;
  b bookings;
  viewer text;
begin
  select * into d from dossiers where id = p_dossier;
  if d.id is null then return null; end if;
  select * into b from bookings where id = d.booking_id;
  if decides_booking_as(auth.uid(), b.id) then viewer := 'manager';
  elsif manages_booking(b.id) then viewer := 'project_lead';
  elsif d.locked_at is not null and can_read_booking(b.id) then viewer := 'worker';
  else return null;
  end if;

  return coalesce(d.snapshot -> 'content', dossier_content(d.id)) || jsonb_build_object(
    'state', d.state,
    'viewer', viewer,
    'viewerName', person_name(auth.uid()),
    'lockedBy', person_name(d.locked_by),
    'lockedAt', d.locked_at,
    'withdrawnBy', person_name(d.withdrawn_by),
    'withdrawnAt', d.withdrawn_at,
    'withdrawnReason', d.withdrawn_reason,
    'newDossierId', case when d.state = 'withdrawn' then
        (select n.id from dossiers n where n.booking_id = b.id and n.state <> 'withdrawn'
           and (viewer <> 'worker' or n.locked_at is not null)) end,
    'facts', case when d.snapshot is not null then jsonb_build_object(
        'requirements', d.snapshot -> 'requirements', 'certificates', d.snapshot -> 'certificates',
        'intake', d.snapshot -> 'intake', 'foreign', coalesce((d.snapshot ->> 'foreign')::boolean, false)) end,
    'snapshotHash', d.snapshot_hash,
    'documents', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', x.id, 'title', x.title, 'state', x.agreement_state, 'filePath', coalesce(x.signed_file_path, x.file_path),
        'signers', (select coalesce(jsonb_agg(jsonb_build_object(
                       'name', sr.signer_name,
                       'signedAt', (select s.signed_at from signatures s where s.signature_request_id = sr.id))
                     order by sr.created_at), '[]')
                      from signature_requests sr where sr.document_id = x.id and sr.withdrawn_at is null))
      order by x.created_at), '[]')
      from documents x where x.generated_from_dossier_id = d.id));
end $$;
revoke execute on function dossier_view(uuid) from public, anon;
grant execute on function dossier_view(uuid) to authenticated;
