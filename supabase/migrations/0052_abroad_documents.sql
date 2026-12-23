-- 2.13 Buitenland en documenten (E4.2, E4.3, F4, D2). ARCHITECTUUR 3.74.
--
-- Buitenland: the items per booking come from the country rules that hold for its work country, and from the
-- answers to the check questions. They are built when the invitation goes out, when a date or the country
-- changes, and when a question is answered (build-country-items, DATABASE 8). A term that has passed is read
-- as such; nothing turns it over at night. Submitting goes through a function, never a loose update.
--
-- Documenten: a document of a project that everyone on it signs. Whoever accepts the job later gets the
-- request by himself; whoever is cancelled no longer counts (E4.2 5). Signing itself is the one from 2.12.

-- ------------------------------------------------------------------ country rules
-- A rule to know is not an item to submit: the 90 working days in Switzerland (DOSSIER 9.7).
alter table country_rules add column creates_item boolean not null default true;

-- The items and answers only change through the functions below.
revoke update on booking_country_items from authenticated;
revoke insert, update on booking_country_answers from authenticated;

-- The state as it is read: a term that has passed is Termijn verstreken (TEKSTEN M2C 2).
create or replace function country_item_state(i booking_country_items)
returns text language sql stable as $$
  select case when i.state = 'to_submit' and i.due_on < current_date then 'overdue' else i.state::text end
$$;

-- The rules that hold for a booking now: its country, a zzp'er who does the work himself (DOSSIER 9.2), and
-- a rule behind a question only with the answer it asks for. An unanswered question applies nothing yet.
create or replace function applicable_country_rules(b bookings)
returns setof country_rules language sql stable security definer set search_path = public as $$
  select r.* from country_rules r
   where b.work_country_code <> 'NL' and r.country_code = b.work_country_code
     and r.worker_kind = 'self_employed' and r.creates_item and r.valid_until is null
     and (r.question_key is null or exists (
           select 1 from booking_country_answers a
            where a.booking_id = b.id and a.question_key = r.question_key and a.value = r.applies_when))
$$;
revoke execute on function applicable_country_rules(bookings) from public, anon, authenticated;

-- build-country-items (DATABASE 8): Zelf nagaan for a rule we did not confirm, Niet nodig only with a
-- confirmed source, otherwise to submit, with the term counted back from the start. What is submitted stays.
create or replace function build_country_items(p_booking uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  b bookings;
begin
  select * into b from bookings where id = p_booking;
  if b.id is null then return; end if;
  delete from booking_country_items i
   where i.booking_id = b.id and i.state <> 'submitted'
     and not exists (select 1 from applicable_country_rules(b) r where r.id = i.country_rule_id);
  insert into booking_country_items (booking_id, country_rule_id, state, due_on)
  select b.id, r.id,
         (case when r.certainty = 'self_check' then 'self_check'
               when not r.is_required then 'not_required'
               else 'to_submit' end)::foreign_item_state,
         b.starts_on - coalesce(r.days_before_start, 0)
    from applicable_country_rules(b) r
  on conflict (booking_id, country_rule_id) do update
     set due_on = excluded.due_on, updated_at = now()
   where booking_country_items.state <> 'submitted';
end $$;
revoke execute on function build_country_items(uuid) from public, anon, authenticated;

-- ------------------------------------------------------------------ documents of a project
-- Whoever accepts a job on a project gets a request for every document everyone on it signs (KE-6 5).
create or replace function join_project_documents(b bookings)
returns void language plpgsql security definer set search_path = public as $$
begin
  with added as (
    insert into signature_requests (document_id, signer_profile_id, signer_email, signer_name, expires_at)
    select d.id, b.worker_profile_id, pr.email, person_name(b.worker_profile_id),
           now() + make_interval(days => setting_int('link_days_signature'))
      from documents d join profiles pr on pr.id = b.worker_profile_id
     where d.project_id = b.project_id and d.requires_all_signatures and d.withdrawn_at is null
       and not exists (select 1 from signature_requests x
                        where x.document_id = d.id and x.signer_profile_id = b.worker_profile_id and x.withdrawn_at is null)
    returning id, document_id)
  insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
  select b.worker_profile_id, b.worker_org_id, 'signature_requested', 'documents', a.document_id from added a;
  update documents d set state = 'awaiting_signature', updated_at = now()
   where d.project_id = b.project_id and d.requires_all_signatures and d.withdrawn_at is null
     and d.state <> 'awaiting_signature'
     and exists (select 1 from signature_requests x
                  where x.document_id = d.id and x.withdrawn_at is null
                    and not exists (select 1 from signatures s where s.signature_request_id = x.id));
end $$;
revoke execute on function join_project_documents(bookings) from public, anon, authenticated;

-- Whoever is cancelled no longer counts: his open requests lapse, unless he is on the project another way.
create or replace function leave_project_documents(b bookings)
returns void language plpgsql security definer set search_path = public as $$
begin
  if b.worker_profile_id is null or exists (
       select 1 from bookings x where x.project_id = b.project_id and x.worker_profile_id = b.worker_profile_id
                                   and x.state = 'accepted' and x.id <> b.id) then
    return;
  end if;
  update access_tokens set revoked_at = now()
   where purpose = 'signature' and revoked_at is null
     and subject_id in (select sr.id from signature_requests sr join documents d on d.id = sr.document_id
                         where d.project_id = b.project_id and sr.signer_profile_id = b.worker_profile_id
                           and sr.withdrawn_at is null
                           and not exists (select 1 from signatures s where s.signature_request_id = sr.id));
  update signature_requests sr set withdrawn_at = now(), updated_at = now()
   where sr.signer_profile_id = b.worker_profile_id and sr.withdrawn_at is null
     and sr.document_id in (select d.id from documents d where d.project_id = b.project_id)
     and not exists (select 1 from signatures s where s.signature_request_id = sr.id);
  update documents d set state = 'signed', updated_at = now()
   where d.project_id = b.project_id and d.state = 'awaiting_signature' and d.withdrawn_at is null
     and exists (select 1 from signature_requests x where x.document_id = d.id and x.withdrawn_at is null)
     and not exists (select 1 from signature_requests x
                      where x.document_id = d.id and x.withdrawn_at is null
                        and not exists (select 1 from signatures s where s.signature_request_id = x.id));
end $$;
revoke execute on function leave_project_documents(bookings) from public, anon, authenticated;

-- One trigger on bookings, so the functions of earlier steps stay as they are.
create or replace function bookings_abroad_and_documents()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.state in ('sent', 'accepted')
     and (tg_op = 'INSERT' or old.state is distinct from new.state or old.starts_on is distinct from new.starts_on
          or old.work_country_code is distinct from new.work_country_code) then
    perform build_country_items(new.id);
  end if;
  if new.state = 'accepted' and new.worker_profile_id is not null
     and (tg_op = 'INSERT' or old.state is distinct from new.state) then
    perform join_project_documents(new);
  end if;
  if tg_op = 'UPDATE' and new.state in ('cancelled', 'declined') and old.state is distinct from new.state then
    perform leave_project_documents(new);
  end if;
  return null;
end $$;
create trigger bookings_abroad_and_documents
  after insert or update of state, starts_on, work_country_code on bookings
  for each row execute function bookings_abroad_and_documents();

-- Existing jobs abroad get their items now.
select build_country_items(id) from bookings where state in ('sent', 'accepted') and work_country_code <> 'NL';

-- ------------------------------------------------------------------ reading abroad
create or replace function country_rule_view(r country_rules)
returns jsonb language sql stable as $$
  select jsonb_build_object(
    'id', r.id, 'key', r.requirement_key, 'name', t(r.name), 'description', t(r.description),
    'certainty', r.certainty, 'isRequired', r.is_required, 'responsible', r.responsible_party,
    'daysBefore', r.days_before_start, 'portalUrl', r.portal_url, 'sourceUrl', r.source_url,
    'sourceNote', r.source_note, 'lastCheckedAt', r.last_checked_at, 'questionKey', r.question_key,
    'appliesWhen', r.applies_when, 'createsItem', r.creates_item, 'version', r.version)
$$;

-- Wat er voor een land geldt (E4.3 3, D2 5): the rules of now, when they were last checked, and what
-- changed since a job was made.
create or replace function country_overview(p_country char(2), p_bookings uuid[])
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'code', p_country,
    'known', exists (select 1 from country_rules r where r.country_code = p_country and r.valid_until is null),
    'checkedAt', (select max(r.last_checked_at) from country_rules r where r.country_code = p_country and r.valid_until is null),
    'rules', coalesce((select jsonb_agg(country_rule_view(r) order by r.creates_item desc, r.requirement_key, r.question_key nulls first)
                         from country_rules r
                        where r.country_code = p_country and r.valid_until is null and r.worker_kind = 'self_employed'), '[]'::jsonb),
    'questions', coalesce((select jsonb_agg(jsonb_build_object('key', q.key, 'question', t(q.question), 'help', t(q.help))
                                            order by q.sort_order)
                             from country_questions q where q.country_code = p_country and q.is_active), '[]'::jsonb),
    'changed', coalesce((select jsonb_agg(distinct t(r.name))
                           from booking_country_items i join country_rules r on r.id = i.country_rule_id
                          where i.booking_id = any(p_bookings) and r.valid_until is not null), '[]'::jsonb))
$$;
revoke execute on function country_overview(char, uuid[]) from public, anon, authenticated;

create or replace function country_items_of(b bookings)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(country_rule_view(r) || jsonb_build_object(
           'itemId', i.id, 'state', country_item_state(i), 'dueOn', i.due_on, 'submittedAt', i.submitted_at,
           'filePath', i.file_path, 'reference', i.reference,
           'remindedToday', i.reminder_sent_at > now() - interval '1 day')
           order by r.responsible_party desc, i.due_on nulls last, r.requirement_key), '[]'::jsonb)
    from booking_country_items i join country_rules r on r.id = i.country_rule_id
   where i.booking_id = b.id
$$;
revoke execute on function country_items_of(bookings) from public, anon, authenticated;

-- One job abroad, for F4, and through get-job-by-token for D2. Nothing when it is in the Netherlands.
create or replace function booking_abroad(p_booking uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  b bookings;
begin
  select * into b from bookings where id = p_booking;
  if b.id is null or b.work_country_code = 'NL' then return null; end if;
  return country_overview(b.work_country_code, array[b.id])
      || jsonb_build_object('items', country_items_of(b),
                            'answers', coalesce((select jsonb_object_agg(a.question_key, a.value)
                                                   from booking_country_answers a where a.booking_id = b.id), '{}'::jsonb));
end $$;
revoke execute on function booking_abroad(uuid) from public, anon, authenticated;
grant execute on function booking_abroad(uuid) to service_role;

create or replace function job_abroad(p_booking uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  b bookings;
begin
  select * into b from bookings where id = p_booking;
  if b.id is null or not (is_job_worker(auth.uid(), b) or manages_booking(b.id)) then return null; end if;
  return booking_abroad(b.id);
end $$;
revoke execute on function job_abroad(uuid) from public, anon;
grant execute on function job_abroad(uuid) to authenticated;

-- E4.3: for whoever manages the people on the project. Active as soon as a role works outside the Netherlands.
create or replace function project_abroad(p_project uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  p projects;
  codes text[];
begin
  select * into p from projects where id = p_project;
  if p.id is null or not can_manage_bookings(p.org_id, p.id) then return null; end if;
  select coalesce(array_agg(distinct c), '{}') into codes from (
    select pr.work_country_code::text c from project_roles pr
     where pr.project_id = p.id and pr.archived_at is null and pr.work_country_code <> 'NL'
    union
    select b.work_country_code::text from bookings b
     where b.project_id = p.id and b.state in ('sent', 'accepted') and b.work_country_code <> 'NL') x;
  return jsonb_build_object(
    'active', cardinality(codes) > 0,
    'countries', coalesce((select jsonb_agg(country_overview(c::char(2),
                                  array(select b.id from bookings b where b.project_id = p.id and b.work_country_code = c::char(2)))
                                  order by c)
                             from unnest(codes) c), '[]'::jsonb),
    'people', coalesce((select jsonb_agg(jsonb_build_object(
                  'bookingId', b.id, 'name', coalesce(nullif(person_name(b.worker_profile_id), ''), b.invite_name, b.invite_email),
                  'state', b.state, 'countryCode', b.work_country_code, 'startsOn', b.starts_on,
                  'items', country_items_of(b),
                  'answers', coalesce((select jsonb_object_agg(a.question_key, a.value)
                                         from booking_country_answers a where a.booking_id = b.id), '{}'::jsonb))
                  order by b.starts_on, b.created_at)
                from bookings b
               where b.project_id = p.id and b.state in ('sent', 'accepted') and b.work_country_code <> 'NL'), '[]'::jsonb));
end $$;
revoke execute on function project_abroad(uuid) from public, anon;
grant execute on function project_abroad(uuid) to authenticated;

-- ------------------------------------------------------------------ acting abroad
-- Een controlevraag beantwoorden (E4.3 4): the zzp'er or whoever manages the booking. The items follow.
create or replace function answer_country_question(p_booking uuid, p_question text, p_value boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  b bookings;
  me uuid := auth.uid();
begin
  select * into b from bookings where id = p_booking for update;
  if b.id is null or me is null or not (manages_booking(b.id) or is_job_worker(me, b)) then
    return jsonb_build_object('code', 'not_found');
  end if;
  if b.state not in ('sent', 'accepted') then return jsonb_build_object('code', 'conflict'); end if;
  if p_value is null or not exists (select 1 from country_questions q
                                     where q.key = p_question and q.country_code = b.work_country_code and q.is_active) then
    return jsonb_build_object('code', 'invalid_input');
  end if;
  perform set_config('kordis.actor_id', me::text, true);
  insert into booking_country_answers (booking_id, question_key, value, answered_by)
  values (b.id, p_question, p_value, me)
  on conflict (booking_id, question_key) do update set value = excluded.value, answered_by = me, answered_at = now();
  perform build_country_items(b.id);
  return jsonb_build_object('code', 'ok');
end $$;
revoke execute on function answer_country_question(uuid, text, boolean) from public, anon;
grant execute on function answer_country_question(uuid, text, boolean) to authenticated;

-- Indienen (F4 4) or Is geregeld (E4.3 4): an item of the zzp'er by him once he accepted, with the proof;
-- an item of the company by whoever manages the booking, with a file if he wants. The file lies in the
-- bucket foreign under the booking.
create or replace function submit_country_item(p_item uuid, p_file_path text default null, p_reference text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  i booking_country_items;
  r country_rules;
  b bookings;
  me uuid := auth.uid();
  path text := nullif(trim(coalesce(p_file_path, '')), '');
  ref text := nullif(trim(coalesce(p_reference, '')), '');
begin
  select * into i from booking_country_items where id = p_item for update;
  if i.id is null or me is null then return jsonb_build_object('code', 'not_found'); end if;
  select * into r from country_rules where id = i.country_rule_id;
  select * into b from bookings where id = i.booking_id;
  if r.responsible_party = 'worker' then
    if not is_job_worker(me, b) then return jsonb_build_object('code', 'not_found'); end if;
    if b.state <> 'accepted' then return jsonb_build_object('code', 'conflict'); end if;
    if path is null then return jsonb_build_object('code', 'invalid_input', 'field', 'file'); end if;
  else
    if not manages_booking(b.id) then return jsonb_build_object('code', 'not_found'); end if;
    if b.state not in ('sent', 'accepted') then return jsonb_build_object('code', 'conflict'); end if;
  end if;
  if i.state not in ('to_submit', 'self_check') then return jsonb_build_object('code', 'conflict'); end if;
  if path is not null and split_part(path, '/', 1) <> b.id::text then
    return jsonb_build_object('code', 'invalid_input', 'field', 'file');
  end if;
  if length(coalesce(ref, '')) > 200 then return jsonb_build_object('code', 'invalid_input', 'field', 'reference'); end if;
  perform set_config('kordis.actor_id', me::text, true);
  update booking_country_items set state = 'submitted', submitted_at = now(), file_path = path, reference = ref,
                                   updated_at = now()
   where id = i.id;
  return jsonb_build_object('code', 'ok');
end $$;
revoke execute on function submit_country_item(uuid, text, text) from public, anon;
grant execute on function submit_country_item(uuid, text, text) to authenticated;

-- Herinner (E4.3 4): an item of the zzp'er that still has to be submitted, at most once a day.
create or replace function remind_country_item_as(p_actor uuid, p_item uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  i booking_country_items;
  r country_rules;
  b bookings;
begin
  select * into i from booking_country_items where id = p_item for update;
  if i.id is null then return jsonb_build_object('code', 'not_found'); end if;
  select * into r from country_rules where id = i.country_rule_id;
  select * into b from bookings where id = i.booking_id;
  if not can_manage_bookings_as(p_actor, b.hiring_org_id, b.project_id) then return jsonb_build_object('code', 'not_found'); end if;
  if r.responsible_party <> 'worker' or b.state <> 'accepted' or i.state not in ('to_submit', 'self_check') then
    return jsonb_build_object('code', 'conflict');
  end if;
  if i.reminder_sent_at > now() - interval '1 day' then return jsonb_build_object('code', 'conflict', 'reason', 'recent'); end if;
  perform set_config('kordis.actor_id', p_actor::text, true);
  update booking_country_items set reminder_sent_at = now(), updated_at = now() where id = i.id;
  return jsonb_build_object('code', 'ok', 'email', (select pr.email from profiles pr where pr.id = b.worker_profile_id),
    'item', t(r.name), 'countryCode', b.work_country_code, 'dueOn', i.due_on, 'bookingId', b.id,
    'projectName', (select p.name from projects p where p.id = b.project_id));
end $$;
revoke execute on function remind_country_item_as(uuid, uuid) from public, anon, authenticated;
grant execute on function remind_country_item_as(uuid, uuid) to service_role;

-- ------------------------------------------------------------------ documents of a project, reading
create or replace function project_documents(p_project uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  p projects;
begin
  select * into p from projects where id = p_project;
  if p.id is null or not can_manage_bookings(p.org_id, p.id) then return null; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', d.id, 'title', d.title, 'createdAt', d.created_at, 'requiresAll', d.requires_all_signatures,
      'state', d.state, 'withdrawnAt', d.withdrawn_at, 'filePath', coalesce(d.signed_file_path, d.file_path),
      'signed', (select count(*) from signature_requests sr join signatures s on s.signature_request_id = sr.id
                  where sr.document_id = d.id),
      'total', (select count(*) from signature_requests sr where sr.document_id = d.id
                   and (sr.withdrawn_at is null or exists (select 1 from signatures s where s.signature_request_id = sr.id))),
      'signers', coalesce((
        select jsonb_agg(jsonb_build_object(
                 'requestId', sr.id, 'name', coalesce(s.signer_name, sr.signer_name),
                 'state', case when s.id is not null then 'signed' when sr.declined_at is not null then 'declined'
                               when sr.expires_at < now() then 'expired' else 'waiting' end,
                 'signedAt', s.signed_at, 'declinedAt', sr.declined_at, 'declineReason', sr.decline_reason,
                 'canRemind', s.id is null and d.withdrawn_at is null and sr.expires_at >= now()
                              and (sr.sent_at is null or sr.sent_at <= now() - interval '1 day'))
                 order by sr.created_at)
          from signature_requests sr left join signatures s on s.signature_request_id = sr.id
         where sr.document_id = d.id and (sr.withdrawn_at is null or s.id is not null)), '[]'::jsonb))
      order by d.created_at desc)
      from documents d
     where d.project_id = p.id and d.kind not in ('agreement', 'standing_agreement')), '[]'::jsonb);
end $$;
revoke execute on function project_documents(uuid) from public, anon;
grant execute on function project_documents(uuid) to authenticated;

-- ------------------------------------------------------------------ documents of a project, acting
-- Document toevoegen (E4.2 4): the pdf already lies in the bucket documents under the company; the function
-- request-signature computed the hash itself. Ter informatie, or everyone on the project signs: then a
-- request per person who accepted the job. Whoever comes later gets his own (join_project_documents).
create or replace function add_project_document_as(p_actor uuid, p_project uuid, p_title text, p_file_path text,
  p_file_hash text, p_sign boolean)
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
  insert into documents (project_id, org_id, kind, title, file_path, file_hash, state, requires_all_signatures, uploaded_by)
  values (p.id, p.org_id, 'other', title, p_file_path, p_file_hash, 'added', coalesce(p_sign, false), p_actor)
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
revoke execute on function add_project_document_as(uuid, uuid, text, text, text, boolean) from public, anon, authenticated;
grant execute on function add_project_document_as(uuid, uuid, text, text, text, boolean) to service_role;

-- A link for a request that has none yet: right after the document was added, or for whoever just accepted
-- the job (respond-to-booking passes no actor: that request came from the trigger).
create or replace function issue_signature_token_as(p_actor uuid, p_request uuid, p_token_hash text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  sr signature_requests;
  d documents;
begin
  select * into sr from signature_requests where id = p_request for update;
  if sr.id is null then return jsonb_build_object('code', 'not_found'); end if;
  select * into d from documents where id = sr.document_id;
  if p_actor is not null and not manages_signing(p_actor, d) then return jsonb_build_object('code', 'not_found'); end if;
  if signing_status(sr, d) <> 'awaiting_signature' or sr.sent_at is not null then return jsonb_build_object('code', 'conflict'); end if;
  if p_token_hash is null then return jsonb_build_object('code', 'invalid_input'); end if;
  update signature_requests set sent_at = now(), updated_at = now() where id = sr.id;
  insert into access_tokens (purpose, token_hash, subject_id, org_id, email, expires_at, created_by)
  values ('signature', p_token_hash, sr.id, d.org_id, sr.signer_email, sr.expires_at, coalesce(p_actor, sr.signer_profile_id));
  return jsonb_build_object('code', 'ok', 'email', sr.signer_email, 'name', sr.signer_name, 'title', d.title,
                            'orgName', org_display_name(d.org_id),
                            'projectName', (select p.name from projects p where p.id = d.project_id));
end $$;
revoke execute on function issue_signature_token_as(uuid, uuid, text) from public, anon, authenticated;
grant execute on function issue_signature_token_as(uuid, uuid, text) to service_role;

-- The requests that still need a link after a job was accepted (respond-to-booking).
create or replace function pending_signature_requests(p_booking uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(sr.id), '[]'::jsonb)
    from bookings b
    join documents d on d.project_id = b.project_id and d.withdrawn_at is null
    join signature_requests sr on sr.document_id = d.id
   where b.id = p_booking and b.state = 'accepted' and sr.signer_profile_id = b.worker_profile_id
     and sr.withdrawn_at is null and sr.sent_at is null
     and not exists (select 1 from signatures s where s.signature_request_id = sr.id)
$$;
revoke execute on function pending_signature_requests(uuid) from public, anon, authenticated;
grant execute on function pending_signature_requests(uuid) to service_role;

-- D2 shows what is asked abroad, read only (D2 3, E4.3). The same as 0045, with abroad in the job.
create or replace function get_job_by_token(p_token_hash text, p_user uuid default null)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare
  found record;
  t access_tokens;
  b bookings;
  status text := 'ok';
  worker uuid;
begin
  found := job_token(p_token_hash);
  t := found.token;
  if t.id is null then return jsonb_build_object('code', found.code); end if;
  select * into b from bookings where id = t.subject_id;
  if b.id is null then return jsonb_build_object('code', 'token_invalid'); end if;
  if found.code <> 'ok' then
    return jsonb_build_object('code', found.code,
                              'bookingId', case when is_job_worker(p_user, b) then b.id end,
                              'usedAt', t.used_at,
                              'inviterName', person_name(t.created_by));
  end if;
  if p_user is not null then
    if not is_job_worker(p_user, b) then status := 'wrong_account';
    elsif worker_org_of(p_user) is null then status := 'no_worker_account';
    else worker := p_user;
    end if;
  end if;
  return jsonb_build_object(
    'code', 'ok',
    'status', status,
    'email', t.email,
    'expiresAt', t.expires_at,
    'hasAccount', exists (select 1 from auth.users where lower(email) = lower(t.email)),
    'job', job_view(b, worker) || jsonb_build_object('threshold', job_threshold(b.starts_on), 'abroad', booking_abroad(b.id))
  );
end $$;
revoke execute on function get_job_by_token(text, uuid) from public, anon, authenticated;
grant execute on function get_job_by_token(text, uuid) to service_role;
