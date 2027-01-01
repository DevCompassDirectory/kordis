-- tegenproef: twaalf beschermingen bewust weghalen. De test moet dit merken
create or replace function can_see_phone(target_profile uuid) returns boolean language sql stable as $$ select true $$;
create or replace function project_role_has_invites(target_role uuid) returns boolean language sql stable as $$ select false $$;
drop policy inquiry_responses_select on inquiry_responses;
create policy inquiry_responses_select on inquiry_responses for select using (true);
-- de nieuwsbrief zonder bevestiging: aanmelden zet het adres meteen op de lijst
create or replace function newsletter_subscribe(p_email text, p_source text, p_token_hash text)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  insert into newsletter_subscriptions (email, source, confirmed_at) values (lower(trim(p_email)), p_source, now())
  on conflict ((lower(email))) do nothing;
  insert into access_tokens (purpose, token_hash, email, expires_at) values ('newsletter_confirm', p_token_hash, p_email, now() + interval '7 days');
  return true;
end $$;
-- verwijderen een dag te vroeg: de bedenktijd telt de laatste dag niet mee
create or replace function claim_account_deletions()
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  r record;
  result jsonb := '[]'::jsonb;
begin
  delete from notifications n using profiles dp where dp.id = n.profile_id and dp.deletion_finished_at is not null;
  for r in select id from profiles
            where deletion_due_at <= now() + interval '1 day' and deleted_at is null
            order by deletion_due_at
            for update skip locked loop
    if jsonb_array_length(deletion_blockers_for(r.id)) > 0 then continue; end if;
    result := result || jsonb_build_array(delete_account_data(r.id) || jsonb_build_object('stage', 'close'));
  end loop;
  for r in select pr.id, pr.deletion_login_closed_at from profiles pr
            where pr.deleted_at is not null and pr.deletion_finished_at is null and pr.deleted_at < now() - interval '1 hour'
            order by pr.deleted_at
            for update skip locked loop
    result := result || jsonb_build_array(delete_account_data(r.id) || jsonb_build_object('stage',
      case when r.deletion_login_closed_at < now() - interval '1 hour' then 'finish' else 'close' end));
  end loop;
  return result;
end $$;
-- afronden terwijl de login nog open is: wat hij met zijn token nog schrijft, blijft dan staan
create or replace function finish_account_deletion(p_profile uuid)
returns boolean language sql security definer set search_path = public as $$
  with done as (
    update profiles set deletion_finished_at = now(), deletion_mail_to = null
     where id = p_profile and deleted_at is not null and deletion_finished_at is null
    returning 1)
  select exists (select 1 from done)
$$;
-- een verwijderde zzp'er blijft te kiezen bij het inhuren (hire_connection_visible zoals in 0043)
create or replace function hire_connection_visible(c connections, p_viewer uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select c.worker_profile_id is not null
     and (c.state = 'active'
          or (c.state = 'ended' and c.accepted_at is not null
              and not exists (select 1 from connections n where n.hiring_org_id = c.hiring_org_id
                                and n.worker_profile_id = c.worker_profile_id and n.state = 'active')))
     and (exists (select 1 from org_members m where m.org_id = c.hiring_org_id and m.profile_id = p_viewer
                    and m.is_active and m.role in ('owner', 'planner'))
          or (c.state = 'active'
              and exists (select 1 from org_members m where m.org_id = c.hiring_org_id and m.profile_id = p_viewer
                            and m.is_active and m.role = 'project_lead')
              and exists (select 1 from bookings b join project_leads pl on pl.project_id = b.project_id
                           where b.hiring_org_id = c.hiring_org_id and b.worker_profile_id = c.worker_profile_id
                             and pl.profile_id = p_viewer)))
$$;
-- Toch niet ook na het verwijderen, zonder de check op het profiel die het ook tegenhoudt
alter table profiles drop constraint profiles_deleted_after_request;
create or replace function cancel_account_deletion()
returns void language plpgsql security definer set search_path = public as $$
begin
  update profiles
     set deletion_requested_at = null, deletion_due_at = null, updated_at = now()
   where id = auth.uid() and deletion_requested_at is not null;
  if not found then
    raise exception 'No deletion was requested';
  end if;
end $$;
-- Uitvraag sluiten meldt en mailt ook een verwijderde zzp'er (close_inquiry_as zoals in 0055, sinds 0103 close_inquiry_as_without_project)
create or replace function close_inquiry_as_without_project(p_actor uuid, p_inquiry uuid, p_action text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  i inquiries;
  people jsonb;
begin
  if p_action not in ('close', 'cancel') then return jsonb_build_object('code', 'invalid_input'); end if;
  select * into i from inquiries where id = p_inquiry for update;
  if i.id is null or not manages_inquiry_as(p_actor, i.org_id) then return jsonb_build_object('code', 'not_found'); end if;
  if i.state <> 'sent' then return jsonb_build_object('code', 'conflict', 'reason', 'closed'); end if;
  perform set_config('kordis.actor_id', p_actor::text, true);

  update inquiry_responses r set outcome = 'not_this_time', decided_by = p_actor, decided_at = now()
    from inquiry_items it
   where it.id = r.inquiry_item_id and it.inquiry_id = i.id and r.outcome is null;
  update inquiries set state = case when p_action = 'close' then 'closed'::inquiry_state else 'cancelled'::inquiry_state end,
                       closed_at = now(), updated_at = now()
   where id = i.id;
  if p_action = 'cancel' then
    update access_tokens set revoked_at = now()
     where purpose = 'inquiry' and revoked_at is null
       and subject_id in (select rc.id from inquiry_recipients rc where rc.inquiry_id = i.id);
  end if;
  insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
  select c.worker_profile_id, c.worker_org_id, case when p_action = 'close' then 'inquiry_closed' else 'inquiry_cancelled' end,
         'inquiries', i.id
    from inquiry_recipients rc join connections c on c.id = rc.connection_id where rc.inquiry_id = i.id;
  select coalesce(jsonb_agg(distinct lower(p.email)), '[]') into people
    from inquiry_recipients rc join connections c on c.id = rc.connection_id join profiles p on p.id = c.worker_profile_id
   where rc.inquiry_id = i.id;
  return jsonb_build_object('code', 'ok', 'state', case when p_action = 'close' then 'closed' else 'cancelled' end,
                            'orgName', org_display_name(i.org_id), 'inquiryId', i.id, 'recipients', people);
end $$;
-- de laatste handtekening maakt ook een beeindigde vaste afspraak weer getekend (submit_signature_as zoals in 0051)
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
-- een document dat iedereen tekent vraagt ook een verwijderde zzp'er (add_project_document_as zoals in 0052)
create or replace function add_project_document_as(p_actor uuid, p_project uuid, p_title text, p_file_path text,
  p_file_hash text, p_sign boolean, p_role uuid default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  p projects;
  title text := trim(coalesce(p_title, ''));
  doc_id uuid;
  expires timestamptz := now() + make_interval(days => setting_int('link_days_signature'));
  requests jsonb;
begin
  select * into p from projects where id = p_project;
  if p.id is null or not can_manage_bookings_as(p_actor, p.org_id, p.id) then return jsonb_build_object('code', 'not_found'); end if;
  if p.archived_at is not null then return jsonb_build_object('code', 'conflict'); end if;
  if title = '' or length(title) > 200 then return jsonb_build_object('code', 'invalid_input', 'field', 'name'); end if;
  if p_file_path is null or split_part(p_file_path, '/', 1) <> p.org_id::text or coalesce(p_file_hash, '') !~ '^[0-9a-f]{64}$' then
    return jsonb_build_object('code', 'invalid_input', 'field', 'file');
  end if;
  perform set_config('kordis.actor_id', p_actor::text, true);
  insert into documents (project_id, org_id, kind, title, file_path, file_hash, state, requires_all_signatures, uploaded_by, project_role_id)
  values (p.id, p.org_id, 'other', title, p_file_path, p_file_hash, 'added', coalesce(p_sign, false), p_actor, p_role)
  returning id into doc_id;
  if coalesce(p_sign, false) then
    with people as (
      select distinct on (b.worker_profile_id) b.worker_profile_id, b.worker_org_id
        from bookings b
       where b.project_id = p.id and b.state = 'accepted' and b.worker_profile_id is not null
         and b.worker_profile_id <> p_actor
       order by b.worker_profile_id, b.created_at),
    added as (
      insert into signature_requests (document_id, signer_profile_id, signer_email, signer_name, expires_at)
      select doc_id, x.worker_profile_id, pr.email, person_name(x.worker_profile_id), expires
        from people x join profiles pr on pr.id = x.worker_profile_id
      returning id, signer_profile_id, signer_email, signer_name),
    told as (
      insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
      select a.signer_profile_id, x.worker_org_id, 'signature_requested', 'documents', doc_id
        from added a join people x on x.worker_profile_id = a.signer_profile_id
      returning 1)
    select coalesce(jsonb_agg(jsonb_build_object('requestId', a.id, 'email', a.signer_email, 'name', a.signer_name)), '[]')
      into requests from added a;
    if jsonb_array_length(requests) > 0 then
      update documents set state = 'awaiting_signature', updated_at = now() where id = doc_id;
    end if;
  end if;
  return jsonb_build_object('code', 'ok', 'documentId', doc_id, 'requests', coalesce(requests, '[]'::jsonb), 'title', title,
                            'orgName', org_display_name(p.org_id), 'projectName', p.name);
end $$;
-- een bevestiging na het verwijderen wacht op een verwijderde zzp'er en wordt nooit getekend (attach_confirmation_as zoals in 0050)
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
-- P.4 (0068): iedereen mag plannen, het uurtarief is voor iedereen te lezen, een concept houdt een plek vast
create or replace function can_plan_as(p_actor uuid, p_project uuid) returns boolean language sql stable as $$ select true $$;
drop policy member_rates_owner on member_rates;
create policy member_rates_owner on member_rates for all using (true) with check (true);
create or replace function slot_holds(p_state text) returns boolean language sql immutable as $$ select true $$;

-- P.4 (0069): een uitgenodigde zzp'er leest de chat al, iedereen leest elk bericht, een gesprek gaat nooit dicht
drop function project_chat_reader_groups(uuid);
create function project_chat_reader_groups(p_project uuid)
returns table (profile_id uuid, reader_group text, org_id uuid, role text, lead boolean)
language sql stable security definer set search_path = public as $$
  select distinct on (x.profile_id) x.profile_id, x.reader_group, null::uuid, null::text, false
    from (select r as profile_id, 'org' as reader_group, 1 as rank from planning_recipients(p_project) r
          union all
          select assignment_profile(a), case a.kind when 'employee' then 'employees' else 'workers' end, 2
            from shift_assignments a join shifts s on s.id = a.shift_id
           where s.project_id = p_project and assignment_state(a) is not null) x
   where x.profile_id is not null order by x.profile_id, x.rank
$$;
drop policy conversation_messages_select on conversation_messages;
create policy conversation_messages_select on conversation_messages for select using (true);
create or replace function conversation_closed(c conversations) returns text language sql stable as $$ select null::text $$;

-- P.4 (0070): de ander leest een terugblik meteen, het adres van een agenda is te lezen, een projectleider leest en schrijft notities
create or replace function can_read_review(p_booking uuid, p_side text) returns boolean language sql stable security definer set search_path = public as $$
  select review_reader_side(p_booking) is not null $$;
grant select on calendar_source_addresses to authenticated;
create policy calendar_source_addresses_open on calendar_source_addresses for select using (true);
drop policy connection_notes_all on connection_notes;
create policy connection_notes_all on connection_notes for all
  using (has_org_role(org_id, array['owner', 'planner', 'project_lead']::org_role[]))
  with check (has_org_role(org_id, array['owner', 'planner', 'project_lead']::org_role[]) and connection_hiring_org(connection_id) = org_id);

-- Tegenproef 0071: drie beschermingen eruit. Elk moet een eigen controle laten vallen.
-- 1. Een projectleider ziet de prijs in Team (N449).
do $$
declare src text;
begin
  select pg_get_functiondef('crew_agreement_price(uuid, uuid, date)'::regprocedure) into src;
  execute replace(src, 'or not has_org_role(sc.hiring_org_id, array[''owner'', ''planner'']::org_role[])', '');
end $$;
-- 2. Het bedrijf leest de plekken van de leverancier, met wie erop staat (N462, N497).
drop policy crew_request_slots_select on crew_request_slots;
create policy crew_request_slots_select on crew_request_slots for select using (true);
-- 3. Een projectleider vraagt crew aan (N460).
do $$
declare src text;
begin
  select pg_get_functiondef('request_crew(uuid, uuid, jsonb, text)'::regprocedure) into src;
  execute replace(src, 'or not is_org_manager_as(p_actor, sc.hiring_org_id)', '');
end $$;

-- P.4 (0072): een leverancier hoort alles in Planning, en leest de chat niet mee
create or replace function notification_group_of(n notifications) returns text language sql stable as $$ select notification_group(n.kind) $$;
create or replace function crew_project_readers(p_project uuid) returns setof uuid language sql stable as $$ select null::uuid where false $$;
-- P.4 (review): een concept laat de zzp'er zijn shift al zien
create or replace function is_my_assignment(a shift_assignments) returns boolean language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and assignment_profile(a) = auth.uid() $$;
-- P.7: de browser leest wat een mail van Planning zegt
grant execute on function planning_mail_rows(uuid[]) to authenticated;
-- P.11 (0080): een projectleider beheert een uitvraag die ook over een project van een ander gaat, de zzp'er ziet hoeveel er nodig zijn, en een antwoord mag
-- per regel een andere afspraak hebben
create or replace function manages_inquiry_of_as(p_actor uuid, p_inquiry uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from inquiries i join org_members m on m.org_id = i.org_id and m.profile_id = p_actor and m.is_active
                  where i.id = p_inquiry
                    and (m.role in ('owner', 'planner')
                         or exists (select 1 from inquiry_items it join project_leads pl on pl.project_id = it.project_id
                                     where it.inquiry_id = i.id and pl.profile_id = p_actor))) $$;
do $$
declare src text;
begin
  select pg_get_functiondef('inquiry_for_recipient(inquiry_recipients)'::regprocedure) into src;
  execute replace(src, '- ''places'' - ''slotCount''', '');
end $$;
create or replace function inquiry_response_same_terms() returns trigger language plpgsql as $$ begin return null; end $$;
-- P.11a (0081): afronden in een keer bevestigt wat niet meer klopt. Een oud moment of een andere afspraak telt als gelijk,
-- een klus die nog niet is geaccepteerd en een andere afspraak gaan mee, een ongewijzigd rolantwoord telt als wijziging,
-- overnemen wist alles, een andere afspraak zet niets open, een gewijzigd rolantwoord zet niets open, iedereen mag bevestigen,
-- een afwijking wordt overschreven, hoe het is bevestigd wordt niet bewaard, een tik per vraag bewaart de feiten niet,
-- een tik bij een intussen andere afspraak wordt bewaard, en een andere toelichting op de rol zet niets open
create or replace function same_moment(a timestamptz, b timestamptz) returns boolean language sql immutable as $$ select true $$;
create or replace function reset_terms_answers(p_booking uuid) returns void language sql as $$ select $$;
create or replace function reset_role_question(p_role uuid, p_question uuid) returns void language sql as $$ select $$;
create or replace function reset_role_note(p_role uuid, p_question uuid, p_old_note text) returns void language sql as $$ select $$;
do $$
declare
  fixes text[][] := array[
    ['role_booking_reason(uuid, uuid)', 'if b.state <> ''accepted'' then return ''not_accepted''; end if;', ''],
    ['confirm_role_answers_for_role(uuid, uuid[], timestamptz, text)', 'with_terms := p_facts is not null and terms_fingerprint(bk) = p_facts;', 'with_terms := true;'],
    ['answer_role_question(uuid, uuid, text, text)', 'if before.id is not null and not before.is_proposal', 'if false and before.id is not null and not before.is_proposal'],
    ['adopt_role_answers(uuid)', 'where ra.question_id = a.question_id and ra.value = a.value)', 'where false)'],
    ['confirm_role_answers(uuid, timestamptz, text)', 'or not manages_booking(d.booking_id)', ''],
    ['confirm_role_rows(uuid, text, boolean)', 'and (x.confirmed_at is not null or x.source <> ''role''))', 'and false)'],
    ['confirm_role_rows(uuid, text, boolean)', 'p_how, case when q.review_at_completion', '''single'', case when q.review_at_completion'],
    ['set_dossier_answer(uuid, uuid, text, text, text)', 'case when q.review_at_completion then booking_terms_seen(d.booking_id) end)', 'null)'],
    ['set_dossier_answer(uuid, uuid, text, text, text)', 'shown_facts is distinct from terms_fingerprint(d.booking_id) then', 'false then']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then raise exception 'mutation: % does not contain %', fixes[i][1], fixes[i][2]; end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;
-- P.12 (0083): een planner zet Crew leveren aan, uitzetten kan altijd, Zelf mensen inhuren gaat uit terwijl Crew leveren
-- aan staat, Herinner kan vaker per dag, het aflopen komt ook op 31 dagen en niet op 20 dagen, en bij een opvolger
-- de dag erna, wie het eerder hoorde hoort het nog een keer, de melding noemt de eerste dag zonder afspraak,
-- de mail noemt een dag voor de eerste dag of een dag die voorbij is, de mail kent de groep van de kant niet, een
-- voorstel telt geen rollen, eerder beeindigd heet verlopen, eerder toont ook wat erna komt, en de melding opent de
-- afspraak niet
do $$
declare
  fixes text[][] := array[
    ['set_crew_supply(uuid, boolean)', 'and m.role = ''owner'' and m.is_active', 'and m.role in (''owner'', ''planner'') and m.is_active'],
    ['set_crew_supply(uuid, boolean)', 'elsif crew_supply_busy(o.id) then', 'elsif false then'],
    ['disable_hiring(uuid)', 'and o.kind = ''sole_trader'' and o.can_supply_crew', 'and false'],
    ['remind_supplier_invite(uuid, uuid)', 'if supplier_reminded_today(sc) then', 'if false then'],
    ['crew_agreements_ending()', 'crew_agreement_last_day(a) between current_date and current_date + 30', 'crew_agreement_last_day(a) - current_date between 30 and 31'],
    ['crew_agreements_ending()', 'and x.state = ''confirmed'' and x.valid_from = crew_agreement_last_day(a) + 1', 'and false'],
    ['crew_agreements_ending()', 'where n.profile_id = w.profile_id and n.kind = ''supplier_ending'' and n.subject_id = r.id', 'where false'],
    ['notification_item_without_crew_jobs(notifications)', 'then greatest(crew_agreement_last_day(a), a.valid_from, a.ended_at::date) else', 'then a.ended_from else'],
    ['crew_mail_rows(uuid[])', 'greatest(crew_agreement_last_day(ca), ca.valid_from, ca.ended_at::date)', 'crew_agreement_last_day(ca)'],
    ['crew_mail_rows(uuid[])', 'notification_group_of(n),', 'notification_group(n.kind),'],
    ['crew_agreement_word(uuid, text)', 'where cr.agreement_id = holds.id', 'where false'],
    ['crew_agreement_word(uuid, text)', 'and a.ended_from is not null and a.ended_from <= a.valid_until then', 'and false then'],
    ['crew_agreement_detail(uuid)', 'where (e ->> ''validFrom'')::date < a.valid_from', 'where true'],
    ['notification_item_without_crew_jobs(notifications)', 'jsonb_build_object(''agreementId'', n.subject_id)', '''{}''::jsonb']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then raise exception 'mutation: % does not contain %', fixes[i][1], fixes[i][2]; end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;

-- P.13a (0084): Crew leveren sinds wordt niet gezet, de oude tijden blijven niet staan, Akkoord laat de oude tijden staan,
-- een vervanger en een open plek houden de oude tijden, een crewlid staat twee keer op een shift, een plek komt op
-- een ingetrokken aanvraag, de mail aan een crewlid noemt het bedrijf, namen binnen een uur zijn meer mails, de mail
-- van een crewlid gaat ook via Planning, het bedrijf ziet geen Verlopen en geen plekken die niet te leveren zijn, J12
-- ziet de oude tijden niet, de browser leest de mails van een aanvraag, en een planner trekt elke uitnodiging in
drop trigger crew_keep_old_times on shifts;
create or replace function crew_sync(p_slot uuid)
returns void language sql security definer set search_path = public as $$
  update shift_assignments a
     set state = case when crew_slot_profile(p_slot) is not null then 'crew' else 'requested' end,
         signed_off_at = null, updated_at = now()
   where a.crew_request_slot_id = p_slot
     and (a.state is distinct from case when crew_slot_profile(p_slot) is not null then 'crew' else 'requested' end
          or a.signed_off_at is not null)
$$;
create or replace function planning_mail_rows_without_crew_jobs(p_ids uuid[])
returns table (
  notification_id uuid, kind text, to_email text, audience text,
  project_id uuid, project_name text, org_name text, booking_id uuid,
  shift_name text, shift_day date, start_time text, end_time text, next_day boolean,
  was_start text, was_end text, was_next_day boolean,
  person_name text, shifts jsonb
)
language sql stable security definer set search_path = public as $$
  select * from planning_mail_rows_without_crew(p_ids)
$$;
grant execute on function crew_request_mail_rows(uuid[]) to authenticated;
create or replace function revoke_org_invite(p_org uuid, p_token uuid)
returns text language plpgsql security definer set search_path = public as $$
begin
  if not has_org_role(p_org, array['owner', 'planner']::org_role[]) then return 'not_found'; end if;
  update access_tokens set revoked_at = now()
   where id = p_token and org_id = p_org and purpose = 'org_invite' and used_at is null and revoked_at is null;
  return case when found then 'ok' else 'not_found' end;
end $$;
do $$
declare
  fixes text[][] := array[
    ['set_crew_supply(uuid, boolean)', 'crew_supply_since = case when p_on then coalesce(crew_supply_since, now()) else crew_supply_since end,', ''],
    ['respond_to_crew_shift_change(uuid, uuid, uuid)', 'then starts_at end,', 'then starts_at else starts_at end,'],
    ['respond_to_crew_shift_change(uuid, uuid, uuid)', 'then ends_at end,', 'then ends_at else ends_at end,'],
    ['assign_crew_member(uuid, uuid[], uuid, uuid)', 'update shift_assignments set starts_at = null, ends_at = null where crew_request_slot_id = s.id and starts_at is not null and s.crew_member_id is distinct from cm.id;', ''],
    ['assign_crew_member(uuid, uuid[], uuid, uuid)', 'if (select count(distinct s2.shift_id) from crew_request_slots s2 where s2.id = any(p_slots)) <> cardinality(p_slots)', 'if false'],
    ['assign_crew_member(uuid, uuid[], uuid, uuid)', 'if r.state in (''declined'', ''cancelled'') then return jsonb_build_object(''code'', ''wrong_state''); end if;', ''],
    ['crew_request_mail_rows_without_jobs(uuid[])', 'when x.staff_project is not null then org_display_name(x.org_id)', 'when x.staff_project is not null then org_display_name(p.org_id)'],
    ['crew_request_mail_rows_without_jobs(uuid[])', 'and o.emailed_at > now() - interval ''1 hour''', 'and false'],
    ['crew_request_names(uuid)', '''word'', crew_request_word(r),', '''word'', r.state,'],
    ['crew_request_names(uuid)', 'and s.state = ''unavailable'' and sh.removed_at is null', 'and false'],
    ['crew_request_detail(uuid)', '''wasStartsAt'', a.starts_at, ''wasEndsAt'', a.ends_at,', ''],
    ['decline_crew_slots(uuid, uuid, uuid[], text)', 's2.state in (''open'', ''member'', ''worker'')', 's2.state = ''open'''],
    ['create_org_invite(uuid, uuid, text, org_role, text, uuid[], text)', 'if not v_owner and exists', 'if false and exists']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then raise exception 'mutation: % does not contain %', fixes[i][1], fixes[i][2]; end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;
-- P.13b (0085): een concept houdt plekken, een mislukt versturen laat de plekken staan, akkoord neemt de zzp'er zijn
-- oude tijden af, de shifts van een crew-opdracht ontbreken, E6 onder een aanvraag en Beschikbaarheid voor iedereen,
-- niet te leveren zonder last_shift, een melding terwijl de klus alleen verstuurd is, de mail van een crew-opdracht
-- twee keer, en wat de review vond
do $$
declare
  fixes text[][] := array[
    ['assign_crew_member(uuid, uuid[], uuid, uuid)', 'or (b.state = ''draft'' and current_setting(''kordis.crew_send'', true) is distinct from b.id::text)', ''],
    ['create_sub_booking(uuid, uuid, text, uuid[], uuid)', 'code := r.code; field := r.field;
        raise exception ''kordis_sub_booking_undo'';', 'code := r.code; field := r.field; return;'],
    ['respond_to_crew_shift_change(uuid, uuid, uuid)', 'when s.state = ''worker'' then', 'when false then'],
    ['job_shifts(bookings, uuid)', 'where sl.booking_id = b.id and sl.state in (''worker'', ''withdrawn'')', 'where false'],
    ['crew_request_hire_context(uuid, uuid[])', 'if not found or not has_org_role(r.supplier_org_id, array[''owner'', ''planner'']::org_role[])', 'if not found'],
    ['crew_availability(uuid, date, date)', 'select has_org_role(p_org, array[''owner'', ''planner'']::org_role[]) and p_from', 'select p_from'],
    ['decline_crew_slots(uuid, uuid, uuid[], text)', 'if cardinality(v_last) > 0 then return', 'if false then return'],
    ['answer_crew_job_shifts(uuid, uuid, uuid[], uuid[])', 'if b.state = ''accepted'' then
        if s.worker_state', 'if true then
        if s.worker_state'],
    ['planning_mail_rows_without_replacements(uuid[])', 'and crew_job_of_notification(n) is not null', 'and false'],
    -- After the review: E6 shows where else he works, a withdrawn slot can be answered, J15 Ingezet on a job only
    -- sent, a mail to a zzp'er who signed off, and J12 says afgewezen after the supplier cancelled the job himself.
    ['crew_request_hire_context(uuid, uuid[])', 'and b.hiring_org_id = r.supplier_org_id', ''],
    ['job_shifts(bookings, uuid)', 'when s.removed_at is not null or sl.state = ''withdrawn'' then ''removed''', 'when s.removed_at is not null then ''removed'''],
    ['crew_availability(uuid, date, date)', 'and exists (select 1 from bookings b where b.id = s.booking_id and b.state = ''accepted'')', ''],
    ['assign_crew_member(uuid, uuid[], uuid, uuid)', 'and not crew_slot_signed_off(s.id) then', 'then'],
    ['crew_job_follow()', 'last_booking_id = case when by_him then new.id end,', 'last_booking_id = new.id,']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then raise exception 'mutation: % does not contain %', fixes[i][1], fixes[i][2]; end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;
-- P.14 (0086): een projectleider en een crewlid lezen het gesprek tussen twee bedrijven, de browser leest de mailrijen,
-- de eigen kant hoort een bericht, de mailpoort kijkt naar de melding in plaats van de mail, iedereen ziet de rollen
-- in de chat, de mailrijen negeren stil en de groep Berichten, een bericht van het andere bedrijf zonder zijn naam,
-- een projectleider kiest uit het netwerk, de kopie heeft de berichten van een ander, een projectleider begint een
-- gesprek tussen bedrijven, de mail tussen bedrijven is message.new, een chat_new zonder project, de rollen van
-- collega's voor iedereen, en wie in beide bedrijven zit schrijft van de kant waar hij lid is
grant execute on function conversation_mail_rows(uuid[]) to authenticated;
do $$
declare
  fixes text[][] := array[
    ['conversation_readers(conversations)', 'and m.org_id in (c.org_id, c.supplier_org_id) and m.is_active and m.role in (''owner'', ''planner'')', 'and m.org_id in (c.org_id, c.supplier_org_id) and m.is_active'],
    ['post_conversation_message(uuid, uuid, text)', 'and (c.kind in (''project'', ''colleague'') or conversation_reader_org(c, r) is distinct from v_side)', ''],
    ['post_conversation_message(uuid, uuid, text)', 'and n.subject_id = c.id and n.emailed_at > now() - interval ''1 hour''', 'and n.subject_id = c.id and n.created_at > now() - interval ''1 hour'''],
    ['conversation_messages_for(uuid)', 'when c.kind = ''project'' and manager then', 'when c.kind = ''project'' then'],
    ['conversation_mail_rows(uuid[])', 'and mail_wanted(pr.email, ''messages'')', ''],
    ['conversation_mail_rows(uuid[])', 'cr.profile_id = n.profile_id and cr.muted', 'cr.profile_id = n.profile_id and false'],
    ['conversation_mail_rows(uuid[])', 'when c.kind = ''supplier'' then ''message.toOrg''', 'when c.kind = ''supplier'' then ''message.new'''],
    ['conversation_messages_for(uuid)', 'when c.kind = ''supplier'' and conversation_sender_org(c, m.sender_profile_id) <> my_org', 'when false'],
    ['conversation_contacts(uuid)', '''people'', case when not manager then', '''people'', case when false then'],
    ['my_data_as(uuid)', 'where m.sender_profile_id = p_actor', 'where true'],
    ['start_conversation(uuid, uuid, text, uuid)', 'if not is_org_manager_as(p_actor, p_org) then', 'if false then'],
    -- After the review: a chat_new without its project, the roles of colleagues for everyone, and the side of
    -- someone in both companies from where he is a member.
    ['notification_item_without_ask(notifications)', 'then jsonb_set(i.x, ''{target,projectId}'', to_jsonb(c.project_id)) else i.x end', 'then i.x else i.x end'],
    ['conversation_contacts(uuid)', '|| case when manager then jsonb_build_object(''role'', m.role)', '|| case when true then jsonb_build_object(''role'', m.role)'],
    ['conversation_sender_org(conversations, uuid)', 'when is_org_manager_as(p_profile, c.supplier_org_id) then c.supplier_org_id', 'when false then c.supplier_org_id']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then raise exception 'mutation: % does not contain %', fixes[i][1], fixes[i][2]; end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;
-- U.2 (0102): een ja zonder voorwaarden, de ja die tot de terugkoppeldag geldt, akkoord op een vervallen ja, akkoord
-- door de projectleider, de naam van een crewlid dat niet instemde, leveranciers door de projectleider, een
-- gewijzigde shift die niets laat vervallen, een naam terugsturen door een ander, delen aanzetten voor een ander, en
-- de shifts die iemand niet gevraagd is die bij versturen terugkomen.
do $$
declare
  fixes text[][] := array[
    ['respond_to_inquiry_as_unchecked(uuid, uuid, jsonb)', 'if newm and agreements = 0 then return', 'if false then return'],
    ['inquiry_hold_until(uuid, date)', 'then answered_on + p.hold_days', 'then least(i.feedback_by, answered_on + p.hold_days)'],
    ['assign_inquiry_shifts_as(uuid, uuid, uuid, uuid[], text, text[])', '(r.outcome = ''lapsed'' or (r.outcome is null and r.answer <> ''no'' and r.valid_until < current_date))', 'false'],
    ['assign_inquiry_shifts_as(uuid, uuid, uuid, uuid[], text, text[])', 'if newm and not is_org_manager_as(p_actor, i.org_id) then', 'if false then'],
    ['crew_visible_to(uuid, uuid)', 'and (cm.org_member_id is not null or cm.share_with_clients)', ''],
    ['save_project_inquiry(uuid, uuid, text, date, jsonb, jsonb, jsonb)', 'if jsonb_array_length(coalesce(p_suppliers, ''[]'')) > 0 and not is_org_manager_as(me, pj.org_id) then', 'if false then'],
    ['inquiry_answers_lapse_on_shift()', 'and case when gone then r.outcome is null and r.answer = ''yes'' else coalesce(r.outcome, ''lapsed'') = ''lapsed'' end', 'and false'],
    ['return_crew_name_as(uuid, uuid, text)', 'if s.id is null or not is_org_manager_as(p_actor, r.hiring_org_id) then', 'if s.id is null then'],
    ['set_crew_share(uuid, uuid, boolean)', 'or not exists (select 1 from connections c where c.id = cm.connection_id and c.worker_profile_id = p_actor)', ''],
    ['send_inquiry_as_without_names(uuid, uuid, jsonb)', 'unnest(x.skipped_items ||', 'unnest(''{}''::uuid[] ||']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then raise exception 'mutation: % does not contain %', fixes[i][1], fixes[i][2]; end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;
-- U.3 (0103): een tweede waarschuwing voor dezelfde ja, een ja die
-- niet vervalt, herinneren aan een leverancier zonder open plek, sluiten dat een ja op dit keer niet zet, een
-- gewijzigde shift zonder zijn mail, en een melding van een uitvraag van het project naar de oude plek.
do $$
declare
  fixes text[][] := array[
    ['queue_ask_reminders()', 'and not exists (select 1 from notifications n where n.kind = ''inquiry_lapsing'' and n.detail_id = r.id)', ''],
    ['queue_ask_reminders()', 'and r.outcome is null and r.answer = ''yes'' and r.valid_until < today', 'and false'],
    ['remind_inquiry_as(uuid, uuid, uuid, uuid)', 'and exists (select 1 from crew_request_slots s where s.crew_request_id = r.id and s.state = ''open'')', ''],
    ['close_inquiry_as(uuid, uuid, text)', 'where rc.inquiry_id = i.id and rc.responded_at is null) q;', 'where rc.inquiry_id = i.id) q;'],
    ['save_shift(uuid, uuid, uuid, date, text, time without time zone, time without time zone, jsonb)', 'where n.kind = ''inquiry_shift_changed'' and n.detail_id = v_shift and n.created_at = now()', 'where false'],
    ['notification_item_without_removed(notifications)', 'when n.subject_table = ''inquiries'' and (s.x ->> ''ok'')::boolean and i.project_id is not null then', 'when false then']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then raise exception 'mutation: % does not contain %', fixes[i][1], fixes[i][2]; end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;

-- U.4 (0104): een vastgehouden shift als bezet, leveranciers voor de projectleider, een projectleider die de uitvraag
-- van een ander beheert, een verstuurde uitvraag weggooien, en een concept dat niet in de lijst staat.
do $$
declare
  fixes text[][] := array[
    ['ask_shift_answer(uuid, uuid, uuid)', 'return ''held'';', 'return ''busy'';'],
    ['ask_network(uuid, uuid[])', '''suppliers'', case when not manager then', '''suppliers'', case when false then'],
    ['acts_on_inquiry_as(uuid, uuid)', 'and (i.created_by = p_actor or is_org_manager_as(p_actor, i.org_id))', ''],
    ['discard_project_inquiry(uuid)', 'if i.state <> ''draft'' then', 'if false then'],
    ['project_asks(uuid)', 'i.state in (''draft'', ''sent'', ''closed'')', 'i.state in (''sent'', ''closed'')']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then raise exception 'mutation: % does not contain %', fixes[i][1], fixes[i][2]; end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;

-- U.5 (0105): zijn eigen tijden weg, een gewijzigde shift die niet zo heet, en een vervallen ja die als ja telt.
do $$
declare
  fixes text[][] := array[
    ['inquiry_response_view(inquiry_responses)', '''startsAt'', r.starts_at,', '''startsAt'', null,'],
    ['inquiry_response_view(inquiry_responses)', '<= r.valid_until', '> r.valid_until'],
    ['my_inquiries(uuid)', 'and r.outcome is null and r.answer = ''yes'')', 'and r.answer = ''yes'')']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then raise exception 'mutation: % does not contain %', fixes[i][1], fixes[i][2]; end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;

-- U.6 (0106): de voorkeur weg, wie teruggestuurd werd niet onthouden, zichtbaar en delen kwijt in J10, J13 en F9.
do $$
declare
  fixes text[][] := array[
    ['crew_request_detail(uuid)', 'case when s.state = ''open'' and s.preferred_crew_member_id is not null then', 'case when false then'],
    ['return_crew_name_as(uuid, uuid, text)', 'returned_crew_member_id = s.crew_member_id,', ''],
    ['supplier_overview_without_reminder(uuid)', '''crewVisible'', case when x.side = ''supplier'' then sc.crew_visible end,', '''crewVisible'', false,'],
    ['client_detail(uuid)', 'from crew_members cm where cm.connection_id = c.id', 'from crew_members cm where false'],
    ['crew_role_available(uuid, uuid, uuid)', 'total := total + 1;', 'total := total + 0;']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then raise exception 'mutation: % does not contain %', fixes[i][1], fixes[i][2]; end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;

-- U.7 (0107): de voorwaarden ook voor de projectleider, de volgorde andersom, een ja na zijn datum niet als vervallen,
-- en het verkeerde nummer van een crew-plek.
do $$
declare
  fixes text[][] := array[
    ['project_provisional(uuid)', '''terms'', case when not manager then null', '''terms'', case when false then null'],
    ['project_provisional(uuid)', 'order by x.at, x.id', 'order by x.at desc, x.id'],
    ['project_provisional(uuid)', 'or (r.outcome is null and r.valid_until < current_date),', ','],
    ['crew_request_names_without_word(uuid)', '''slotId'', s.id,', '''slotId'', a.id,']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then raise exception 'mutation: % does not contain %', fixes[i][1], fixes[i][2]; end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;

-- U.9 (0108): crew telt al voor hij gekozen is, de plek neemt meer aan dan open is, aanpassen zonder de klus en met
-- alle antwoorden, wie verwijderd is leest nog, zijn link werkt nog, twee keer dezelfde, een andere naam blijft gekozen,
-- een plek met een naam telt nog als gevraagd, een naam van een leverancier niet onder Kan, en wie eruit is gehaald leest
-- dat niet.
do $$
declare
  fixes text[][] := array[
    ['assignment_occupies(shift_assignments)', 'and (a.kind <> ''crew'' or a.chosen_at is not null)', ''],
    ['project_planning(uuid)', 'and assignment_state(a) is not null and (a.kind <> ''crew'' or a.chosen_at is not null)) x)',
     'and assignment_state(a) is not null) x)'],
    ['assign_inquiry_shifts_as(uuid, uuid, uuid, uuid[], text, text[])', '<= (select count(*) from shift_assignments a',
     '< 0 * (select count(*) from shift_assignments a'],
    ['update_ask_recipient_as(uuid, uuid, uuid[], uuid[], date)', 'and r.outcome = ''assigned'') then', 'and false) then'],
    ['update_ask_recipient_as(uuid, uuid, uuid[], uuid[], date)', 'and inquiry_item_id = any (gone) and outcome is null', 'and outcome is null'],
    ['inquiry_recipient_for(uuid, uuid)', 'and rc.removed_at is null', ''],
    ['remove_ask_recipient_as(uuid, uuid)', 'update access_tokens set revoked_at = now()', 'update access_tokens set revoked_at = revoked_at'],
    ['add_ask_recipients_as(uuid, uuid, jsonb, jsonb)', 'and rc.connection_id = c.id and rc.removed_at is null) then',
     'and rc.connection_id = c.id and false) then'],
    ['crew_slot_choice_reset()', 'set chosen_at = null, confirmed_at = null, updated_at = now()', 'set chosen_at = chosen_at'],
    ['place_asked(uuid, uuid)', 'and sl.state = ''open''', 'and sl.state <> ''withdrawn'''],
    ['project_provisional(uuid)', '''kind'', ''crew'', ''assignmentId''', '''kind'', ''yes'', ''assignmentId'''],
    ['notification_item(notifications)', 'when n.kind = ''inquiry_removed''', 'when false and n.kind = ''inquiry_removed''']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then raise exception 'mutation: % does not contain %', fixes[i][1], fixes[i][2]; end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;

-- R.1 (0109): een voorstel voor
-- zichzelf, Dit keer niet door iedereen, een voorstel dat niet vervalt, een verlopen link blijft verlopen, een
-- ingetrokken bevestiging houdt een nieuwe tegen, en het voorstel leesbaar voor wie het niet aangaat.
do $$
declare
  fixes text[][] := array[
    ['sign_off(uuid, uuid[], jsonb)', 'return jsonb_build_object(''code'', ''invalid'', ''reason'', ''self'');', 'null;'],
    ['decline_replacement(uuid, uuid)', 'if r.id is null or not decides_replacement(p_actor, r) then', 'if r.id is null then'],
    ['take_replacement(uuid, uuid)', 'if jsonb_array_length(left_over) = 0 then', 'if false then'],
    ['remind_signature_as(uuid, uuid, text)', 'not in (''awaiting_signature'', ''expired'')', 'not in (''awaiting_signature'')'],
    ['lock_dossier_as(uuid, uuid)',
     'and x.agreement_state <> ''withdrawn'' and x.withdrawn_at is null) then', ') then'],
    ['reads_replacement(replacement_proposals)', 'else auth.uid() in (select planning_recipients(r.project_id)) end', 'else true end'],
    ['booking_replacement_proposals(uuid)', 'and r.proposed_by = auth.uid()', ''],
    ['planning_mail_rows(uuid[])', 'person_name(r.proposed_by)', 'r.name || '' '' || r.email'],
    ['project_replacement_proposals(uuid)', 'and r.parent_booking_id is null', ''],
    ['booking_chain_replacement_proposals(uuid)', 'and parent.worker_profile_id = auth.uid()', ''],
    ['notification_item_planning(notifications)', '''replacement'', r.name,', '''replacement'', null::text,']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then raise exception 'mutation: % does not contain %', fixes[i][1], fixes[i][2]; end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;

-- O.42 (0119): een projectleider zet de stand, een optie wordt bevestigd, terug naar optie na Planning bevestigen, en
-- vast telt wat niet bevestigd is.
do $$
declare
  fixes text[][] := array[
    ['set_project_client_confirmed(uuid, boolean)', 'if not is_project_admin(p_project) then', 'if false then'],
    ['set_project_client_confirmed(uuid, boolean)', 'and p.planning_confirmed_at is not null', 'and false'],
    ['confirm_planning(uuid, uuid, uuid[])', 'and (x.valid_until is null or x.valid_until >= current_date)', ''],
    ['project_places(uuid)', 'count(*) filter (where x.confirmed_at is not null) as firm', 'count(*) filter (where x.confirmed_at is null) as firm'],
    ['project_places(uuid)', 'where has_org_role(p_org, array[''owner'', ''planner'']::org_role[])', 'where false'],
    ['save_shift(uuid, uuid, uuid, date, text, time, time, jsonb)', 'if a.state = ''provisional'' then', 'if false then'],
    ['project_places(uuid)', 'coalesce(t.needed_ahead - t.placed_ahead, 0)', 'coalesce(t.total - t.filled, 0)'],
    ['planning_confirmable(uuid, bigint, bigint)', 'and a.confirmed_at is null', ''],
    ['clear_assignment(uuid, uuid, boolean)', 'if p_tell and exists (select 1 from profiles pr', 'if exists (select 1 from profiles pr'],
    ['clear_assignment(uuid, uuid, boolean)', 'and n.created_at = now()', 'and false'],
    ['clear_assignments(uuid, uuid[], boolean)', 'if last is not null then', 'if false then'],
    ['clear_assignments(uuid, uuid[], boolean)', 'raise exception ''clear_assignments_stop'';', 'null;']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then raise exception 'mutation: % does not contain %', fixes[i][1], fixes[i][2]; end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;

-- O.49a (0120): zijn voorwaarden wachten niet, een projectleider beslist, Niet akkoord laat de ja staan, plannen zonder
-- besluit, uit de uitvraag terwijl hij op een plek staat, en de voorwaarden leesbaar voor de projectleider.
do $$
declare
  fixes text[][] := array[
    ['inquiry_answer_terms()', 'then ''pending'' end', 'then null end'],
    ['decide_ask_terms_as(uuid, uuid, boolean)', 'if not is_org_manager_as(p_actor, (o.i).org_id) then', 'if false then'],
    ['decide_ask_terms_as(uuid, uuid, boolean)', 'then outcome else ''lapsed'' end', 'then outcome else outcome end'],
    ['remove_ask_recipient_as(uuid, uuid)', 'if ask_placed_shift(rc.id) is not null then', 'if false then'],
    ['withdraw_crew_request(uuid, uuid)', 'and crew_placed_shift(r.id) is not null', 'and false'],
    ['ask_answers(uuid, boolean)', 'when not p_manager then null', 'when false then null'],
    ['ask_answer_shows(inquiry_responses)', 'and r.decided_by is null and r.valid_until >= current_date)', 'and false)'],
    ['ask_answer_shows(inquiry_responses)', 'and not response_asked_again(r)', ''],
    ['ask_response_askable(inquiry_responses)', 'and r.outcome is distinct from ''not_this_time''', ''],
    ['ask_recipient_waits(uuid)', 'and ask_answer_shows(r)))', '))'],
    ['update_ask_recipient_as(uuid, uuid, uuid[], uuid[], date)', 'and ask_response_askable(r))) then', ')) then'],
    ['update_ask_recipient_as(uuid, uuid, uuid[], uuid[], date)', 'or (cardinality(again) > 0 and coalesce(p_feedback_by, i.feedback_by) < current_date) then', 'then']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then raise exception 'mutation: % does not contain %', fixes[i][1], fixes[i][2]; end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;

-- O.49b (0121): de prijs ook voor de projectleider, en een afspraak die niet voor de rol geldt.
do $$
declare
  fixes text[][] := array[
    ['ask_worker_agreements(uuid, uuid, date, boolean)', 'case when p_manager then t.rate_cents end', 't.rate_cents'],
    ['ask_worker_agreements(uuid, uuid, date, boolean)', 'and agreement_covers(s.id, array[pr.id])', ''],
    ['ask_network(uuid, uuid[])', 'and b.state in (''sent'', ''accepted'')', 'and false']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then raise exception 'mutation: % does not contain %', fixes[i][1], fixes[i][2]; end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;

-- 0122: gedempt telt mee, de shifts via een crew vallen weg, en person_assignments staat open.
do $$
declare
  fixes text[][] := array[
    ['conversation_items(uuid, boolean)', 'and cr.muted', 'and false'],
    ['person_assignments(uuid)', 'and assignment_profile(a) = p_profile', 'and false']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then raise exception 'mutation: % does not contain %', fixes[i][1], fixes[i][2]; end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;
grant execute on function person_assignments(uuid) to authenticated;

-- 0123: een dubbele shift mag, kopieren zet er dubbele bij, en eerdere namen staan open voor een ander bedrijf.
do $$
declare
  fixes text[][] := array[
    ['save_shift(uuid, uuid, uuid, date, text, time, time, jsonb)', 'where o.id = p_shift', 'where true or o.id = p_shift'],
    ['copy_shifts(uuid, uuid[], date[])', 'is not null then continue', 'is null and false then continue'],
    ['recent_shift_names(uuid)', 'and can_manage_project(s.project_id)', '']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then raise exception 'mutation: % does not contain %', fixes[i][1], fixes[i][2]; end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;

-- 0124: een klus vervalt zonder dat je het zag, een ander bedrijf ziet wie het raakt, en een begonnen shift schuift.
do $$
declare
  sig text := 'change_schedule(uuid, uuid, jsonb, uuid[], date, date, uuid[], text)';
  fixes text[][] := array[
    [sig, 'if not jobs <@ coalesce(p_cancel, ''{}'') then', 'if false then'],
    [sig, 'where s.starts_at <= now()) then', 'where false) then'],
    ['change_impact(uuid, uuid[], boolean)', 'can_plan_as(auth.uid(), p_project)', 'true']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then raise exception 'mutation: % does not contain %', fixes[i][1], fixes[i][2]; end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;

-- 0125: een document bereikt ook wie een andere rol heeft, wie tekent ziet de anderen, wie de rol kwijtraakt houdt zijn
-- verzoek, en een ander bedrijf ziet de eerdere rollen.
do $$
declare
  fixes text[][] := array[
    ['project_document_reaches(documents, uuid)', 'd.project_role_id is null', 'true'],
    ['can_read_signature_requests(uuid)', 'd.project_id is null', 'true'],
    ['booking_roles_documents()', 'else perform leave_project_documents(b);', 'else null;'],
    ['project_role_choices(uuid, uuid)', 'and can_manage_bookings(p_org, p_project)', '']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then raise exception 'mutation: % does not contain %', fixes[i][1], fixes[i][2]; end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;

-- 0133: vragen om namen te delen gaat mee met de aanvraag en verdwijnt zodra de crew zichtbaar is.
do $$
declare
  fixes text[][] := array[
    ['send_project_inquiry_as(uuid,uuid,jsonb)', 'set names_asked_at = now()', 'set names_asked_at = null'],
    ['send_or_merge_inquiry_as(uuid,uuid,jsonb)', 'set names_asked_at = now()', 'set names_asked_at = null'],
    ['project_asks(uuid)', 'and not (select sc2.crew_visible from supplier_connections sc2 where sc2.id = q.supplier_connection_id)', '']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then raise exception 'mutation: % does not contain %', fixes[i][1], fixes[i][2]; end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;

-- 0134: vast maken per plek, en geen plek zonder ja.
do $$
declare
  fixes text[][] := array[
    ['confirm_planning(uuid,uuid,uuid[])', 'and (p_assignments is null or sa.id = any (p_assignments));', ';'],
    ['confirm_planning(uuid,uuid,uuid[])', 'if p_assignments is null then
    update projects', 'if true then
    update projects'],
    ['set_assignment_role(uuid,uuid,uuid)', 'return jsonb_build_object(''code'', ''no_yes'');', 'null;']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then raise exception 'mutation: % does not contain %', fixes[i][1], fixes[i][2]; end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;

-- 0136: wie kan zegt bij een ja en bij een naam of hij op een plek staat.
do $$
declare
  fixes text[][] := array[
    ['project_provisional(uuid)', '''placed'', r.outcome is not distinct from ''assigned'',', '''placed'', false,'],
    ['project_provisional(uuid)', 'and slot_holds(assignment_state(a2))))', 'or true))']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then raise exception 'mutation: % does not contain %', fixes[i][1], fixes[i][2]; end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;

-- 0137: uitvragen zegt per shift of een plek vast is.
do $$
declare
  fixes text[][] := array[
    ['ask_answers(uuid,boolean)', 'a.confirmed_at is not null', 'true'],
    ['project_asks(uuid)', 'a.confirmed_at is not null', 'true']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then raise exception 'mutation: % does not contain %', fixes[i][1], fixes[i][2]; end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;

-- 0138: een plek die weg is, is niet voorlopig; Dit keer niet alleen voor wie nergens staat. Een andere naam die vast
-- laat staan valt al onder de tegenproef van 0108 hierboven.
do $$
declare
  fixes text[][] := array[
    ['ask_answers(uuid,boolean)', 'and slot_holds(assignment_state(a))) end,', ') end,'],
    ['confirm_planning(uuid,uuid,uuid[])', 'and bk.connection_id = rc.connection_id and slot_holds', 'and false and slot_holds']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then raise exception 'mutation: % does not contain %', fixes[i][1], fixes[i][2]; end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;

-- 0139: de laatste handtekening zet een voorlopige plek toch vast (N802 vangt het).
do $$
declare
  src text := pg_get_functiondef('submit_signature_as(uuid, text, uuid, text, text, inet, text)'::regprocedure);
  a text := '  return jsonb_build_object(' || chr(10) || '    ''code'', ''ok'', ''complete'', complete,';
begin
  if position(a in src) = 0 then raise exception 'mutation: submit_signature_as does not contain the return'; end if;
  execute replace(src, a, '  update shift_assignments set confirmed_at = now() where complete and kind = ''booking'' and confirmed_at is null' ||
    ' and state = ''accepted'';' || chr(10) || a);
end $$;

-- 0140: later ingevulde antwoorden gaan toch niet naar een lege rol op een project (N916 vangt het).
do $$
declare
  src text := pg_get_functiondef('save_work_role(uuid, uuid, text, jsonb, jsonb)'::regprocedure);
  a text := 'where pr.work_role_id = w_id and pr.archived_at is null';
begin
  if position(a in src) = 0 then raise exception 'mutation: save_work_role does not contain the 0140 insert'; end if;
  execute replace(src, a, 'where false and pr.work_role_id = w_id and pr.archived_at is null');
end $$;


-- 0140: Afronden krijgt de dagen van de klus niet mee (N917 vangt het).
do $$
declare
  src text := pg_get_functiondef('dossier_completion(uuid)'::regprocedure);
  a text := '''startsOn'', b.starts_on';
begin
  if position(a in src) = 0 then raise exception 'mutation: dossier_completion does not give startsOn'; end if;
  execute replace(src, a, '''startsOnX'', b.starts_on');
end $$;

-- 0141: per partij voor iedereen (N918 vangt het).
do $$
declare
  src text := pg_get_functiondef('project_parties(uuid)'::regprocedure);
  a text := 'not can_manage_bookings_as(auth.uid(), p.org_id, p.id)';
begin
  if position(a in src) = 0 then raise exception 'mutation: project_parties has no access check'; end if;
  execute replace(src, a, 'false');
end $$;

-- 0141: per partij met de uitkomst erbij (N919 vangt het).
do $$
declare
  src text := pg_get_functiondef('project_parties(uuid)'::regprocedure);
  a text := '''bookingId'', b.id,';
begin
  if position(a in src) = 0 then raise exception 'mutation: project_parties does not give bookingId'; end if;
  execute replace(src, a, a || ' ''outcome'', (select x.outcome from dossiers x where x.booking_id = b.id limit 1),');
end $$;

-- 0141: per partij telt ook de documenten van een ander bedrijf op het project (N920 vangt het).
do $$
declare
  src text := pg_get_functiondef('party_documents(uuid, uuid)'::regprocedure);
  a text := 'd.org_id = (select org_id from projects where id = p_project)';
begin
  if position(a in src) = 0 then raise exception 'mutation: party_documents has no filter on the company'; end if;
  execute replace(src, a, 'true');
end $$;

-- 0142: Per partij zegt niet welke rol nog open vragen heeft (N921 vangt het).
do $$
declare
  src text := pg_get_functiondef('project_parties(uuid)'::regprocedure);
  a text := '''openRole'', case when rr.open_role is not null then';
begin
  if position(a in src) = 0 then raise exception 'mutation: project_parties gives no openRole'; end if;
  execute replace(src, a, '''openRole'', case when false then');
end $$;

-- 0142: twee keer klaarzetten maakt twee concepten (N922 vangt het).
do $$
declare
  src text := pg_get_functiondef('prepare_dossier(uuid, uuid)'::regprocedure);
  a text := 'if x.prepared_booking is not null then';
begin
  if position(a in src) = 0 then raise exception 'mutation: prepare_dossier does not reuse its concept'; end if;
  execute replace(src, a, 'if false then');
end $$;

-- 0142: een klaargezet dossier blijft als zijn ja weg is (N923 vangt het).
do $$
declare
  src text := pg_get_functiondef('drop_unused_prepared(uuid, uuid)'::regprocedure);
  a text := 'delete from bookings b';
begin
  if position(a in src) = 0 then raise exception 'mutation: drop_unused_prepared deletes nothing'; end if;
  execute replace(src, a, 'select 1 from bookings b');
end $$;

-- 0142: van de laatste plek af gaat ook het klaargezette dossier (N924 vangt het).
do $$
declare
  src text := pg_get_functiondef('clear_assignment(uuid, uuid, boolean)'::regprocedure);
  a text := 'and not exists (select 1 from dossiers d where d.booking_id = bk.id and d.state <> ''withdrawn'') then';
begin
  if position(a in src) = 0 then raise exception 'mutation: clear_assignment does not keep a prepared dossier'; end if;
  execute replace(src, a, 'then');
end $$;

-- 0142: de melding voor de eerste shift elke dag opnieuw (N925 vangt het).
do $$
declare
  src text := pg_get_functiondef('queue_dossiers_open(date)'::regprocedure);
  a text := 'is_deadline, reminder_day)';
begin
  if position(a in src) = 0 then raise exception 'mutation: queue_dossiers_open has no reminder_day'; end if;
  execute replace(replace(src, a, 'is_deadline)'), 'true, p_today', 'true');
end $$;

-- 0142: Herinner zonder grens per dag (N926 vangt het).
do $$
declare
  src text := pg_get_functiondef('remind_party_documents_as(uuid, uuid)'::regprocedure);
  a text := '(now() at time zone ''Europe/Amsterdam'')::date)';
begin
  if position(a in src) = 0 then raise exception 'mutation: remind_party_documents_as has no day'; end if;
  execute replace(src, a, 'null)');
end $$;

-- 0142: Inplannen vanuit een andere uitvraag neemt het klaargezette dossier niet over (N928 vangt het).
do $$
declare
  src text := pg_get_functiondef('assign_inquiry_shifts_as(uuid,uuid,uuid,uuid[],text,text[])'::regprocedure);
  a text := '(inquiry_job_of(b2, rc.id) or booking_is_prepared(b2))';
begin
  if position(a in src) = 0 then raise exception 'mutation: assign_inquiry_shifts_as does not take a prepared job'; end if;
  execute replace(src, a, 'inquiry_job_of(b2, rc.id)');
end $$;

-- 0142: een regel per uitvraag in plaats van per persoon (N927 vangt het).
do $$
declare
  src text := pg_get_functiondef('ready_recipients(uuid)'::regprocedure);
  a text := 'group by o.connection_id, o.worker_profile_id';
begin
  if position(a in src) = 0 then raise exception 'mutation: ready_recipients is not per person'; end if;
  execute replace(replace(src, a, 'group by o.recipient_id, o.connection_id, o.worker_profile_id'),
    '(array_agg(o.recipient_id order by o.invited_at, o.recipient_id))[1]', 'o.recipient_id');
end $$;

-- 0142: nee zeggen haalt het klaargezette dossier pas de volgende ochtend weg (N929 vangt het).
drop trigger inquiry_responses_prepared on inquiry_responses;
create trigger inquiry_responses_prepared after update of outcome, terms_decision on inquiry_responses
  for each row when (old.outcome is distinct from new.outcome or old.terms_decision is distinct from new.terms_decision)
  execute function prepared_follow_response();

-- 0142: een beeindigde verbinding kan klaargezet worden (N930 vangt het).
do $$
declare
  src text := pg_get_functiondef('ready_recipients(uuid)'::regprocedure);
  a text := 'and c.state = ''active''';
begin
  if position(a in src) = 0 then raise exception 'mutation: ready_recipients does not check the connection'; end if;
  execute replace(src, a, '');
end $$;


-- 0143: een projectleider ziet Kosten (N932 vangt het).
do $$
declare
  src text := pg_get_functiondef('project_costs(uuid)'::regprocedure);
  a text := 'not is_project_admin(p_project)';
begin
  if position(a in src) = 0 then raise exception 'mutation: project_costs does not check the role'; end if;
  execute replace(src, a, 'not can_read_project(p_project)');
end $$;

-- 0143: de planner ziet het interne tarief (N932 vangt het).
do $$
declare
  src text := pg_get_functiondef('project_costs(uuid)'::regprocedure);
  a text := 'case when c.kind = ''employee'' and not owner then null else c.rate_cents end';
begin
  if position(a in src) = 0 then raise exception 'mutation: project_costs shows the internal rate'; end if;
  execute replace(src, a, 'c.rate_cents');
end $$;

-- 0143: toeslagen tellen op in plaats van dat de hoogste telt (N931 vangt het).
do $$
declare
  src text := pg_get_functiondef('cost_days(uuid)'::regprocedure);
  a text := 'select distinct on (pa.id, pa.a) pa.id, pa.amount, pa.k';
begin
  if position(a in src) = 0 then raise exception 'mutation: cost_days does not take the highest surcharge'; end if;
  execute replace(src, a, 'select pa.id, pa.amount, pa.k');
end $$;

-- 0143: de knippunten worden momenten in plaats van een tijd op de klok (N935 vangt het).
do $$
declare
  src text := pg_get_functiondef('cost_days(uuid)'::regprocedure);
  a text := '((pr.t0 at time zone ''Europe/Amsterdam'')::date + n.n) + make_interval(hours => h.h)';
begin
  if position(a in src) = 0 then raise exception 'mutation: cost_days does not cut in local time'; end if;
  execute replace(src, a, '(((pr.t0 at time zone ''Europe/Amsterdam'')::date + n.n) + make_interval(hours => h.h))::timestamptz');
end $$;

-- 0143: een dag zonder tarief geeft niets in plaats van nul (N936 vangt het).
do $$
declare
  src text := pg_get_functiondef('cost_days(uuid)'::regprocedure);
  a text := 'coalesce(sum(pc.hour_cost), 0)';
begin
  if position(a in src) = 0 then raise exception 'mutation: cost_days does not count a day without a rate as zero'; end if;
  execute replace(src, a, 'sum(pc.hour_cost)');
end $$;

-- 0143: een persoon houdt de dagprijs van zijn eerste dag (N937 vangt het).
do $$
declare
  src text := pg_get_functiondef('cost_days(uuid)'::regprocedure);
  a text := 'coalesce(pd.day_price, 0)';
begin
  if position(a in src) = 0 then raise exception 'mutation: cost_days does not price per day'; end if;
  execute replace(src, a, 'case when pe.ru = ''day'' then pe.rc else 0 end');
end $$;

-- 0143: een vaste prijs wordt afgerond per dag en verliest centen (N938 vangt het).
do $$
declare
  src text := pg_get_functiondef('cost_days(uuid)'::regprocedure);
  a text := 'case when f.rn = f.nd then f.price - (f.nd - 1) * floor(f.price / f.nd) else floor(f.price / f.nd) end';
begin
  if position(a in src) = 0 then raise exception 'mutation: cost_days does not give the rest to the last day'; end if;
  execute replace(src, a, 'round(f.price / f.nd)');
end $$;

-- 0144: de chat van een project staat niet in Berichten van wie geen lid van het bedrijf is (N944 vangt het).
do $$
declare
  src text := pg_get_functiondef('conversation_reader_org(conversations, uuid)'::regprocedure);
  a text := 'g.profile_id = p_profile';
begin
  if position(a in src) = 0 then raise exception 'mutation: conversation_reader_org does not read the groups'; end if;
  execute replace(src, a, 'false');
end $$;

-- 0144: de historie vergeet wie op een plek van crew stond (N947 vangt het).
drop trigger audit_shift_assignments_person on shift_assignments;

-- 0144: van een gewijzigd antwoord telt het eerste, en een shift telt per wijziging (N946 vangt het).
do $$
declare
  src text := pg_get_functiondef('project_history(uuid, jsonb, jsonb)'::regprocedure);
  a text := 'order by x.k, x.at desc, x.seq desc';
  b text := '''shift'', a.record_id::text, null, null';
begin
  if position(a in src) = 0 or position(b in src) = 0 then raise exception 'mutation: project_history does not count the last answer per shift'; end if;
  execute replace(replace(src, a, 'order by x.k, x.at, x.seq'), b, '''shift'', null, null, null');
end $$;

-- 0145: het planbord vergeet de leverancier bij crew (N949 vangt het).
do $$
declare
  src text := pg_get_functiondef('planning_board(uuid, date, date)'::regprocedure);
  a text := '''supplierId'', q.supplier_org_id,';
begin
  if position(a in src) = 0 then raise exception 'mutation: planning_board does not give the supplier'; end if;
  execute replace(src, a, '''supplierId'', null,');
end $$;

-- 0145: het planbord kent geen dag die iemand blokkeerde (N950 vangt het).
do $$
declare
  src text := pg_get_functiondef('planning_board(uuid, date, date)'::regprocedure);
  a text := 'where ab.profile_id = m.profile_id and d.day between ab.starts_on and ab.ends_on';
begin
  if position(a in src) = 0 then raise exception 'mutation: planning_board does not read the blocked days'; end if;
  execute replace(src, a, 'where false');
end $$;

-- 0145: het planbord geeft de tijden van de shift in plaats van die van de plek (N951 vangt het).
do $$
declare
  src text := pg_get_functiondef('planning_board(uuid, date, date)'::regprocedure);
  a text := '''startsAt'', assignment_starts(a), ''endsAt'', assignment_ends(a),';
begin
  if position(a in src) = 0 then raise exception 'mutation: planning_board does not give the own times of a place'; end if;
  execute replace(src, a, '''startsAt'', s.starts_at, ''endsAt'', s.ends_at,');
end $$;

-- 0145: het planbord kent geen klus bij een ander bedrijf (N952 vangt het).
do $$
declare
  src text := pg_get_functiondef('planning_board(uuid, date, date)'::regprocedure);
  a text := 'where os.org_id <> p_org and os.removed_at is null';
begin
  if position(a in src) = 0 then raise exception 'mutation: planning_board does not read places at another company'; end if;
  execute replace(src, a, 'where false');
end $$;

-- 0146: de agenda vergeet of de planning vast is (N953 vangt het).
do $$
declare
  src text := pg_get_functiondef('agenda_items(uuid, date, date)'::regprocedure);
  a text := '''planningConfirmedAt'', p.planning_confirmed_at,';
begin
  if position(a in src) = 0 then raise exception 'mutation: agenda_items does not give the stand'; end if;
  execute replace(src, a, '''planningConfirmedAt'', null,');
end $$;

-- 0146: de agenda telt niemand als bezet (N954 vangt het).
do $$
declare
  src text := pg_get_functiondef('agenda_items(uuid, date, date)'::regprocedure);
  a text := '''filled'', coalesce(pp.filled, 0),';
begin
  if position(a in src) = 0 then raise exception 'mutation: agenda_items does not count the filled places'; end if;
  execute replace(src, a, '''filled'', 0,');
end $$;

-- 0146: een voorlopige plek staat niet in de agenda (N955 vangt het).
do $$
declare
  src text := pg_get_functiondef('agenda_items(uuid, date, date)'::regprocedure);
  a text := '''crew'', ''crew_change'', ''provisional'')';
begin
  if position(a in src) = 0 then raise exception 'mutation: agenda_items does not read a voorlopig place'; end if;
  execute replace(src, a, '''crew'', ''crew_change'')');
end $$;

-- 0146: crew zonder gekozen naam staat in de agenda (N956 vangt het).
do $$
declare
  src text := pg_get_functiondef('agenda_items(uuid, date, date)'::regprocedure);
  a text := 'and (a.kind <> ''crew'' or a.chosen_at is not null)),';
begin
  if position(a in src) = 0 then raise exception 'mutation: agenda_items does not leave out crew that was not chosen'; end if;
  execute replace(src, a, '),');
end $$;

-- 0146: een projectleider ziet alle projecten in de agenda (N957 vangt het).
do $$
declare
  src text := pg_get_functiondef('agenda_items(uuid, date, date)'::regprocedure);
  a text := 'and can_manage_project(p.id)), ''[]''::jsonb) end';
begin
  if position(a in src) = 0 then raise exception 'mutation: agenda_items does not read can_manage_project'; end if;
  execute replace(src, a, 'and true), ''[]''::jsonb) end');
end $$;

-- 0146: de agenda kent geen projectleider op zijn project (N958 vangt het).
do $$
declare
  src text := pg_get_functiondef('agenda_items(uuid, date, date)'::regprocedure);
  a text := 'where pl.project_id = p.id and m.id = a.org_member_id';
begin
  if position(a in src) = 0 then raise exception 'mutation: agenda_items does not read the project lead'; end if;
  execute replace(src, a, 'where false');
end $$;

-- 0146: de agenda geeft het tarief mee (N959 vangt het).
do $$
declare
  src text := pg_get_functiondef('agenda_items(uuid, date, date)'::regprocedure);
  a text := '''peopleCount'', who.people_count,';
begin
  if position(a in src) = 0 then raise exception 'mutation: agenda_items does not give peopleCount'; end if;
  execute replace(src, a, '''peopleCount'', who.people_count, ''rateCents'', 0,');
end $$;

-- 0146: wie geen sessie heeft, mag de agenda lezen (N960 vangt het).
grant execute on function agenda_items(uuid, date, date) to anon;

-- 0146: de agenda laat altijd plannen, ook als het bedrijf niet meer mag inhuren (N961 vangt het).
do $$
declare
  src text := pg_get_functiondef('agenda_items(uuid, date, date)'::regprocedure);
  a text := '''canPlan'', planning_open(p.id),';
begin
  if position(a in src) = 0 then raise exception 'mutation: agenda_items does not read planning_open'; end if;
  execute replace(src, a, '''canPlan'', true,');
end $$;

-- 0146: de agenda ziet nooit dat de leverancier zelf op een plek staat (N962 vangt het).
do $$
declare
  src text := pg_get_functiondef('agenda_items(uuid, date, date)'::regprocedure);
  a text := 'select m.role = ''owner'' from org_members m';
begin
  if position(a in src) = 0 then raise exception 'mutation: agenda_items does not read the owner of the supplier'; end if;
  execute replace(src, a, 'select false from org_members m');
end $$;

-- 0146: de agenda telt crew op naam, zodat twee mensen met dezelfde naam een zijn (N963 vangt het).
do $$
declare
  src text := pg_get_functiondef('agenda_items(uuid, date, date)'::regprocedure);
  a text := 'coalesce(crew_slot_profile(a.crew_request_slot_id)::text, a.id::text)';
begin
  if position(a in src) = 0 then raise exception 'mutation: agenda_items does not count crew by the person'; end if;
  execute replace(src, a, 'coalesce(crew_assignment_name(a.crew_request_slot_id), a.id::text)');
end $$;
