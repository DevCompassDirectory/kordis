-- 0142 O.53b: Klaarzetten, Herinner via een partij, en de melding twee dagen voor de eerste shift
-- (ARCHITECTUUR 3.202, E4.1).
--
-- Klaarzetten: wie ja zei op een uitvraag van het project en nog nergens staat, krijgt alvast zijn klus in concept met
-- een dossier, met de antwoorden van zijn rol. Niemand krijgt bericht; het telt nog niet als dossier. Zet de planner
-- hem op een plek, dan neemt Inplannen die klus over; Vastleggen maakt hem geaccepteerd (3.197). Vervalt zijn ja,
-- wijst de planner zijn voorwaarden af, krijgt hij Dit keer niet of sluit de uitvraag, dan gaat het klaargezette
-- dossier weg.
--
-- Herinner: de partij met mensen krijgt een melding (en een mail, als hij mail voor Dossier en documenten wil) met de
-- namen van wie nog moet tekenen. Een keer per dag per partij.
--
-- Twee dagen voor de eerste shift: de planners (eigenaar en planner) krijgen een melding en een mail als er nog iets
-- open is: een dossier dat niet rond is, of een document dat nog niet getekend is.

-- ------------------------------------------------------------------ 1. klaargezet
-- A job in concept from an inquiry, with a dossier and without a place: klaargezet.
create or replace function booking_is_prepared(b bookings)
returns boolean language sql stable security definer set search_path = public as $$
  select b.state = 'draft' and b.origin = 'inquiry'
     and exists (select 1 from dossiers d where d.booking_id = b.id and d.state <> 'withdrawn')
     and not exists (select 1 from shift_assignments a where a.booking_id = b.id)
$$;
revoke execute on function booking_is_prepared(bookings) from public, anon, authenticated;

-- His yes that still stands on a sent inquiry of the project: not decided, not lapsed, terms not declined.
create or replace function response_open(r inquiry_responses)
returns boolean language sql stable set search_path = public as $$
  select r.outcome is null and r.answer in ('yes', 'partly')
     and (r.valid_until is null or r.valid_until >= current_date)
     and r.terms_decision is distinct from 'declined'
$$;
revoke execute on function response_open(inquiry_responses) from public, anon, authenticated;

-- His open yeses on the project: on a sent inquiry, as recipient who was not removed, with an active connection.
create or replace function open_responses(p_project uuid, p_connection uuid)
returns setof inquiry_responses language sql stable security definer set search_path = public as $$
  select r.* from inquiries i
    join inquiry_recipients rc on rc.inquiry_id = i.id and rc.removed_at is null and rc.connection_id = p_connection
    join inquiry_responses r on r.recipient_id = rc.id
    join inquiry_items it on it.id = r.inquiry_item_id and it.project_id = p_project
   where i.project_id = p_project and i.state = 'sent' and response_open(r)
$$;
revoke execute on function open_responses(uuid, uuid) from public, anon, authenticated;

-- Who can be klaargezet on the project: one row per person (his connection), with an open yes on any sent inquiry of
-- the project, no job sent or accepted there and no concept on a place. With the recipient of his first inquiry, his
-- roles, the first role that still has open questions, whether his roles have more than one checklist, and his concept.
create or replace function ready_recipients(p_project uuid)
returns table (recipient_id uuid, connection_id uuid, worker_profile_id uuid, roles uuid[], terms_pending boolean,
               open_role uuid, mixed boolean, prepared_booking uuid, prepared_at timestamptz)
language sql stable security definer set search_path = public as $$
  with open_lines as (
    select rc.id as recipient_id, coalesce(rc.sent_at, i.created_at) as invited_at, rc.connection_id, c.worker_profile_id,
           it.project_role_id, r.terms_decision
      from inquiries i
      join inquiry_recipients rc on rc.inquiry_id = i.id and rc.removed_at is null
      join connections c on c.id = rc.connection_id and c.worker_profile_id is not null and c.state = 'active'
      join inquiry_responses r on r.recipient_id = rc.id
      join inquiry_items it on it.id = r.inquiry_item_id and it.project_id = p_project
      join projects p on p.id = p_project and p.org_id = i.org_id
     where i.project_id = p_project and i.state = 'sent' and response_open(r)
  ), per as (
    select (array_agg(o.recipient_id order by o.invited_at, o.recipient_id))[1] as recipient_id,
           o.connection_id, o.worker_profile_id,
           array_agg(distinct o.project_role_id) as roles,
           coalesce(bool_or(o.terms_decision = 'pending'), false) as terms_pending
      from open_lines o group by o.connection_id, o.worker_profile_id
  )
  select per.recipient_id, per.connection_id, per.worker_profile_id, per.roles, per.terms_pending,
         (select pr.id from project_roles pr
           where pr.id = any (per.roles)
             and exists (select 1 from checklist_questions q
                          where q.checklist_version_id = pr.checklist_version_id and q.scope = 'role'
                            and not exists (select 1 from project_role_answers a
                                             where a.project_role_id = pr.id and a.question_id = q.id))
           order by pr.name limit 1),
         (select count(distinct pr.checklist_version_id) from project_roles pr where pr.id = any (per.roles)) > 1,
         pb.id, (select d.created_at from dossiers d where d.booking_id = pb.id and d.state <> 'withdrawn')
    from per
    join projects p on p.id = p_project
    left join lateral (select b.id from bookings b
                        where b.project_id = p.id and b.hiring_org_id = p.org_id and b.connection_id = per.connection_id
                          and booking_is_prepared(b)
                        order by b.created_at limit 1) pb on true
   where not exists (select 1 from bookings b
                      where b.project_id = p.id and b.hiring_org_id = p.org_id
                        and (b.connection_id = per.connection_id or b.worker_profile_id = per.worker_profile_id)
                        and (b.state in ('sent', 'accepted')
                             or (b.state = 'draft' and exists (select 1 from shift_assignments a where a.booking_id = b.id))))
$$;
revoke execute on function ready_recipients(uuid) from public, anon, authenticated;

-- Klaarzetten (E4.1): owner and planner. Sends nothing and counts no dossier; Vastleggen does that (3.197).
create or replace function prepare_dossier(p_project uuid, p_recipient uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  p projects;
  x record;
  rc inquiry_recipients;
  c connections;
  r0 inquiry_responses;
  sa standing_agreements;
  first_day date;
  last_day date;
  bk uuid;
begin
  select * into p from projects where id = p_project;
  if p.id is null or me is null or not is_org_manager_as(me, p.org_id) then return jsonb_build_object('code', 'not_found'); end if;
  if p.archived_at is not null then return jsonb_build_object('code', 'not_found'); end if;
  select * into rc from inquiry_recipients where id = p_recipient for update;
  if rc.id is null or not exists (select 1 from inquiries i where i.id = rc.inquiry_id and i.project_id = p.id and i.org_id = p.org_id) then
    return jsonb_build_object('code', 'not_found');
  end if;
  select * into c from connections where id = rc.connection_id;
  select * into x from ready_recipients(p.id) rr where rr.connection_id = rc.connection_id;
  if x.recipient_id is null then return jsonb_build_object('code', 'conflict', 'reason', 'gone'); end if;
  if x.prepared_booking is not null then
    return jsonb_build_object('code', 'ok', 'bookingId', x.prepared_booking);
  end if;
  if x.open_role is not null then
    return jsonb_build_object('code', 'conflict', 'reason', 'role', 'roleId', x.open_role);
  end if;
  -- One dossier has one checklist: roles with another one are klaargezet by planning him on one of them.
  if x.mixed then return jsonb_build_object('code', 'conflict', 'reason', 'mixed'); end if;

  select min(it.starts_on), max(it.ends_on) into first_day, last_day
    from open_responses(p.id, c.id) r join inquiry_items it on it.id = r.inquiry_item_id;
  select r.* into r0 from open_responses(p.id, c.id) r join inquiry_items it on it.id = r.inquiry_item_id
   order by it.starts_on, r.responded_at limit 1;
  if r0.standing_agreement_id is not null then
    select * into sa from standing_agreements s
     where s.id = r0.standing_agreement_id and s.state = 'signed' and s.effective_from <= first_day;
  end if;
  if sa.id is null then
    select * into sa from standing_agreements s
     where s.connection_id = c.id and s.state = 'signed' and s.effective_from <= first_day
     order by s.effective_from desc limit 1;
  end if;

  perform set_config('kordis.actor_id', me::text, true);
  -- The terms are taken again when Inplannen takes the job over (assign_inquiry_shifts_as, below).
  insert into bookings (project_id, hiring_org_id, worker_profile_id, worker_org_id, connection_id, starts_on, ends_on,
                        work_country_code, terms_set_id, standing_agreement_id, origin, inquiry_response_id, state)
  values (p.id, p.org_id, c.worker_profile_id, c.worker_org_id, c.id, first_day, last_day,
          (select pr.work_country_code from project_roles pr join inquiry_items it on it.project_role_id = pr.id
            where it.id = r0.inquiry_item_id),
          coalesce(r0.proposed_terms_set_id, sa.terms_set_id), sa.id, 'inquiry', r0.id, 'draft')
  returning id into bk;
  insert into booking_roles (booking_id, project_role_id) select bk, unnest(x.roles);
  perform start_dossier(bk);
  return jsonb_build_object('code', 'ok', 'bookingId', bk);
end $$;
revoke execute on function prepare_dossier(uuid, uuid) from public, anon;
grant execute on function prepare_dossier(uuid, uuid) to authenticated;

-- A klaargezet dossier whose yes no longer stands goes, with its concept (the dossier goes with the job).
create or replace function drop_unused_prepared(p_connection uuid, p_project uuid)
returns void language sql security definer set search_path = public as $$
  delete from bookings b
   where b.project_id = p_project and b.connection_id = p_connection and booking_is_prepared(b)
     and not exists (select 1 from ready_recipients(p_project) rr where rr.connection_id = p_connection)
$$;
revoke execute on function drop_unused_prepared(uuid, uuid) from public, anon, authenticated;

create or replace function prepared_follow_response() returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform drop_unused_prepared(rc.connection_id, it.project_id)
     from inquiry_recipients rc, inquiry_items it
    where rc.id = new.recipient_id and it.id = new.inquiry_item_id and it.project_id is not null;
  return null;
end $$;
revoke execute on function prepared_follow_response() from public, anon, authenticated;
create trigger inquiry_responses_prepared after update of outcome, terms_decision, answer, valid_until on inquiry_responses
  for each row when (old.outcome is distinct from new.outcome or old.terms_decision is distinct from new.terms_decision
                     or old.answer is distinct from new.answer or old.valid_until is distinct from new.valid_until)
  execute function prepared_follow_response();

create or replace function prepared_follow_inquiry() returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform drop_unused_prepared(rc.connection_id, new.project_id)
     from inquiry_recipients rc where rc.inquiry_id = new.id and new.project_id is not null;
  return null;
end $$;
revoke execute on function prepared_follow_inquiry() from public, anon, authenticated;
create trigger inquiries_prepared after update of state on inquiries
  for each row when (old.state is distinct from new.state) execute function prepared_follow_inquiry();

create or replace function prepared_follow_recipient() returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform drop_unused_prepared(new.connection_id, i.project_id) from inquiries i where i.id = new.inquiry_id and i.project_id is not null;
  return null;
end $$;
revoke execute on function prepared_follow_recipient() from public, anon, authenticated;
create trigger inquiry_recipients_prepared after update of removed_at on inquiry_recipients
  for each row when (old.removed_at is distinct from new.removed_at) execute function prepared_follow_recipient();

-- ------------------------------------------------------------------ 2. what changes elsewhere
do $$
declare
  f record;
  src text;
  n int;
begin
  for f in select * from (values
    -- Inplannen takes a klaargezet job over: with the terms as they stand now, and his other terms as agreed.
    -- His klaargezet concept counts too, also when it came from another inquiry of the project.
    ('assign_inquiry_shifts_as(uuid,uuid,uuid,uuid[],text,text[])',
     '(b2.state = ''draft'' and inquiry_job_of(b2, rc.id)))
   order by inquiry_job_of(b2, rc.id) desc,',
     '(b2.state = ''draft'' and (inquiry_job_of(b2, rc.id) or booking_is_prepared(b2))))
   order by inquiry_job_of(b2, rc.id) desc, booking_is_prepared(b2) desc,'),
    ('assign_inquiry_shifts_as(uuid,uuid,uuid,uuid[],text,text[])', '    bk := b.id;
',
'    bk := b.id;
    if newm and b.state = ''draft'' and not exists (select 1 from shift_assignments x where x.booking_id = b.id) then
      update bookings set terms_set_id = set_id, standing_agreement_id = sa.id, updated_at = now() where id = bk;
      if r0.proposed_terms_set_id is not null and not exists (select 1 from terms_proposals tp where tp.booking_id = bk) then
        insert into terms_proposals (booking_id, terms_set_id, side, proposed_by, note, state, responded_by, responded_at)
        values (bk, r0.proposed_terms_set_id, ''worker'', c.worker_profile_id, r0.terms_note, ''accepted'', p_actor, now());
      end if;
      -- Klaargezet with all roles he said yes to: on his first place the job keeps the roles he is placed in. The
      -- answers of the other roles stay on those roles of the project.
      if booking_is_prepared(b) then
        delete from booking_roles br where br.booking_id = bk
           and br.project_role_id not in (select it.project_role_id from inquiry_responses r
                                           join inquiry_items it on it.id = r.inquiry_item_id where r.id = any (chosen));
        -- With fewer roles the answers come again from the roles that stay (the planner filled in nothing yet).
        if found then
          delete from dossier_answers da using dossiers x
           where x.booking_id = bk and x.state = ''draft'' and da.dossier_id = x.id and da.source = ''role'';
          perform set_config(''kordis.prefill_booking'', bk::text, true);
          perform prefill_dossier_answers(x.id) from dossiers x where x.booking_id = bk and x.state = ''draft'';
        end if;
      end if;
    end if;
'),
    -- Inplannen runs for the planner on the server: it may fill the answers again of the one job it took over.
    ('prefill_dossier_answers(uuid)', 'or not manages_booking(d.booking_id)',
     'or not (manages_booking(d.booking_id) or current_setting(''kordis.prefill_booking'', true) = d.booking_id::text)'),
    -- The overview of the dossiers of the company: a klaargezet dossier is not yet one (3.202).
    ('dossier_overview(uuid,jsonb)', '       where b.hiring_org_id = p_org
         and (v_role',
     '       where b.hiring_org_id = p_org and not booking_is_prepared(b)
         and (v_role'),
    -- Off his last place without a message: a klaargezet dossier stays, his yes still stands.
    ('clear_assignment(uuid,uuid,boolean)',
     'if bk.state = ''draft'' and not exists (select 1 from shift_assignments o where o.booking_id = bk.id) then',
     'if bk.state = ''draft'' and not exists (select 1 from shift_assignments o where o.booking_id = bk.id)
       and not exists (select 1 from dossiers d where d.booking_id = bk.id and d.state <> ''withdrawn'') then'),
    ('save_shift(uuid,uuid,uuid,date,text,time without time zone,time without time zone,jsonb)',
     'and not exists (select 1 from shift_assignments x where x.booking_id = b.id);',
     'and not exists (select 1 from shift_assignments x where x.booking_id = b.id)
           and not exists (select 1 from dossiers d where d.booking_id = b.id and d.state <> ''withdrawn'');'),
    -- A klaargezet job is no concept in Team: it stands in Dossiers until he is on a place.
    ('project_people(uuid)', 'from bookings b where b.project_id = p.id and b.hiring_org_id = p.org_id',
     'from bookings b where b.project_id = p.id and b.hiring_org_id = p.org_id and not booking_is_prepared(b)'),
    ('team_candidates(uuid,uuid[],uuid[])', 'and b.state in (''draft'', ''sent'', ''accepted'')',
     'and b.state in (''draft'', ''sent'', ''accepted'') and not booking_is_prepared(b)'),
    -- The daily run: two days before the first shift, and a klaargezet dossier whose yes lapsed by its date.
    ('run_reminders()', '  return reminder_mails(made);',
     '  made := made || queue_dossiers_open(today);
  perform drop_unused_prepared(b.connection_id, b.project_id) from bookings b
   where b.state = ''draft'' and b.origin = ''inquiry'' and booking_is_prepared(b);
  return reminder_mails(made);')
  ) v(fn, old, new) loop
    src := pg_get_functiondef(f.fn::regprocedure);
    n := (length(src) - length(replace(src, f.old, ''))) / length(f.old);
    if n <> 1 then raise exception '0142: % does not contain the text once (%)', f.fn, n; end if;
    execute replace(src, f.old, f.new);
  end loop;
end $$;

-- ------------------------------------------------------------------ 3. Herinner via een partij
-- The people a party brought along, all the way down: as chain_for_booking, without the check on who is logged in,
-- for the functions below that run on behalf of a checked actor or in the daily run.
create or replace function party_people(root_booking uuid)
returns table (booking_id uuid, worker_profile_id uuid, depth int, name text)
language sql stable security definer set search_path = public as $$
  with recursive chain as (
    select b.id, b.worker_profile_id, 1 as depth from bookings b
     where b.parent_booking_id = root_booking and b.chain_kind = 'subcontract' and b.state = 'accepted'
    union all
    select b.id, b.worker_profile_id, c.depth + 1 from bookings b join chain c on b.parent_booking_id = c.id
     where b.chain_kind = 'subcontract' and b.state = 'accepted'
  )
  select c.id, c.worker_profile_id, c.depth, person_name(c.worker_profile_id) from chain c
$$;
revoke execute on function party_people(uuid) from public, anon, authenticated;

-- Of the people a party brought along: the names of those with a document of the project still to sign.
create or replace function party_people_open(p_project uuid, root_booking uuid)
returns text[] language sql stable security definer set search_path = public as $$
  select array_agg(l.name order by l.depth, l.name) from party_people(root_booking) l
   where jsonb_array_length(party_documents(p_project, l.worker_profile_id) -> 'open') > 0
$$;
revoke execute on function party_people_open(uuid, uuid) from public, anon, authenticated;
-- To the party, about the people he brought along who still have to sign. Owner and planner; once a day per party
-- (the day in Amsterdam, as the other reminders). Gives what the mail needs, the address only when he wants mail
-- about Dossier en documenten.
create or replace function remind_party_documents_as(p_actor uuid, p_booking uuid)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare
  b bookings;
  p projects;
  names text[];
  made uuid;
  email text;
begin
  select * into b from bookings where id = p_booking for update;
  if b.id is null or b.state <> 'accepted' or b.parent_booking_id is not null or b.crew_request_id is not null
     or b.worker_profile_id is null then
    return jsonb_build_object('code', 'not_found');
  end if;
  select * into p from projects where id = b.project_id;
  if p.org_id <> b.hiring_org_id or not is_org_manager_as(p_actor, p.org_id) then return jsonb_build_object('code', 'not_found'); end if;
  names := party_people_open(p.id, b.id);
  if coalesce(cardinality(names), 0) = 0 then return jsonb_build_object('code', 'conflict', 'reason', 'nothing'); end if;
  if not exists (select 1 from profiles pr where pr.id = b.worker_profile_id and pr.deleted_at is null) then
    return jsonb_build_object('code', 'not_found');
  end if;
  insert into notifications (profile_id, org_id, kind, subject_table, subject_id, reminder_day)
  values (b.worker_profile_id, b.worker_org_id, 'dossier_documents_reminder', 'bookings', b.id,
          (now() at time zone 'Europe/Amsterdam')::date)
  on conflict do nothing returning id into made;
  if made is null then return jsonb_build_object('code', 'conflict', 'reason', 'recent'); end if;
  email := (select lower(u.email) from auth.users u where u.id = b.worker_profile_id);
  return jsonb_build_object('code', 'ok', 'notificationId', made,
    'email', case when mail_wanted(email, 'dossier') then email end,
    'name', person_name(b.worker_profile_id), 'orgName', org_display_name(p.org_id), 'projectName', p.name,
    'bookingId', b.id, 'names', to_jsonb(names));
end $$;
revoke execute on function remind_party_documents_as(uuid, uuid) from public, anon, authenticated;
grant execute on function remind_party_documents_as(uuid, uuid) to service_role;

-- ------------------------------------------------------------------ 4. twee dagen voor de eerste shift
-- Is there something open at the dossiers of the project: a party whose dossier is not rond (locked and signed by
-- him), while he still has a place, or a document of the company one of the parties or their people has not signed.
create or replace function dossiers_open(p_project uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from projects p join bookings b on b.project_id = p.id and b.hiring_org_id = p.org_id
     where p.id = p_project and b.state = 'accepted' and b.parent_booking_id is null and b.crew_request_id is null
       and b.worker_profile_id is not null
       and ((exists (select 1 from shift_assignments a where a.booking_id = b.id and a.state in ('pending', 'accepted', 'awaiting_times'))
             and not exists (select 1 from dossiers x
                               join documents d on d.generated_from_dossier_id = x.id and d.kind = 'agreement' and d.withdrawn_at is null
                               join signature_requests sr on sr.document_id = d.id and sr.signer_profile_id = b.worker_profile_id
                               join signatures sg on sg.signature_request_id = sr.id
                              where x.booking_id = b.id and x.state = 'locked'))
            or jsonb_array_length(party_documents(p.id, b.worker_profile_id) -> 'open') > 0
            or party_people_open(p.id, b.id) is not null))
$$;
revoke execute on function dossiers_open(uuid) from public, anon, authenticated;

-- To the owners and planners of the company, once: the first shift of the company itself is in two days.
create or replace function queue_dossiers_open(p_today date)
returns uuid[] language sql security definer set search_path = public as $$
  with due as (
    select p.id, p.org_id from projects p
     where p.archived_at is null
       and (select min(s.day) from shifts s where s.project_id = p.id and s.org_id = p.org_id and s.removed_at is null) = p_today + 2
       and dossiers_open(p.id)
  ), ins as (
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id, is_deadline, reminder_day)
    select m, due.org_id, 'deadline_dossier_open', 'projects', due.id, true, p_today
      from due cross join lateral unnest(org_managers(due.org_id)) m
      join profiles pr on pr.id = m and pr.deleted_at is null
    on conflict do nothing returning id
  )
  select coalesce(array_agg(id), '{}') from ins
$$;
revoke execute on function queue_dossiers_open(date) from public, anon, authenticated;

-- ------------------------------------------------------------------ 5. Per partij
-- As 0141, with who can be klaargezet (ready): with an open yes and on no place yet.
create or replace function project_parties(p_project uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  p projects;
begin
  select * into p from projects where id = p_project;
  if p.id is null or not can_manage_bookings_as(auth.uid(), p.org_id, p.id) then return null; end if;
  return jsonb_build_object(
    'viewer', project_viewer(p.org_id),
    'firstShiftOn', coalesce((select min(s.day) from shifts s
                              where s.project_id = p.id and s.org_id = p.org_id and s.removed_at is null),
                             p.starts_on),
    'parties', coalesce((
      select jsonb_agg(jsonb_build_object(
               'bookingId', b.id,
               'name', person_name(b.worker_profile_id),
               'shifts', (select count(*) from shift_assignments a
                           where a.booking_id = b.id and a.kind = 'booking'
                             and a.state in ('pending', 'accepted', 'awaiting_times')),
               'signedOff', (select count(*) from shift_assignments a
                              where a.booking_id = b.id and a.kind = 'booking' and a.state = 'signed_off'),
               'step', booking_step_inputs(b.id),
               'signatureRequestId', (select sr.id from signature_requests sr
                                       join documents d on d.id = sr.document_id
                                       join dossiers x on x.id = d.generated_from_dossier_id
                                      where x.booking_id = b.id and d.kind = 'agreement' and d.withdrawn_at is null
                                        and sr.signer_profile_id = b.worker_profile_id
                                        and signing_status(sr, d) in ('awaiting_signature', 'expired')
                                      order by sr.created_at desc limit 1),
               'standing', sa.id is not null,
               'deviates', sa.id is not null and b.terms_set_id is distinct from sa.terms_set_id,
               'lockedAt', (select x.locked_at from dossiers x where x.booking_id = b.id and x.state = 'locked'),
               'signedAt', (select max(sg.signed_at) from dossiers x
                              join documents d on d.generated_from_dossier_id = x.id and d.kind = 'agreement'
                                              and d.withdrawn_at is null
                              join signature_requests sr on sr.document_id = d.id
                                                        and sr.signer_profile_id = b.worker_profile_id
                              join signatures sg on sg.signature_request_id = sr.id
                             where x.booking_id = b.id and x.state = 'locked'),
               'previousAt', (select max(x.locked_at) from dossiers x
                                join bookings pb on pb.id = x.booking_id
                               where x.state = 'locked' and pb.hiring_org_id = b.hiring_org_id
                                 and pb.worker_profile_id = b.worker_profile_id and pb.project_id <> b.project_id),
               'documents', party_documents(p.id, b.worker_profile_id),
               'people', coalesce((
                 select jsonb_agg(jsonb_build_object(
                          'bookingId', l.booking_id,
                          'name', l.worker_name,
                          'documents', party_documents(p.id, lb.worker_profile_id))
                          order by l.depth, l.worker_name)
                   from chain_for_booking(b.id) l
                   join bookings lb on lb.id = l.booking_id
                  where l.booking_id <> b.id), '[]'::jsonb))
               order by b.starts_on, person_name(b.worker_profile_id))
        from bookings b
        left join standing_agreements sa on sa.id = b.standing_agreement_id and sa.state = 'signed'
       where b.project_id = p.id and b.hiring_org_id = p.org_id and b.state = 'accepted'
         and b.parent_booking_id is null and b.crew_request_id is null
         and b.worker_profile_id is not null
         and (b.archived_at is null or p.archived_at is not null)), '[]'::jsonb),
    -- Klaarzetten is for owner and planner only: a project lead sees no one here (he approves no terms, J2 7).
    'ready', case when is_org_manager_as(auth.uid(), p.org_id) and p.archived_at is null then coalesce((
      select jsonb_agg(jsonb_build_object(
               'recipientId', rr.recipient_id,
               'name', person_name(rr.worker_profile_id),
               'termsPending', rr.terms_pending,
               'mixed', rr.mixed,
               'openRole', case when rr.open_role is not null then
                             jsonb_build_object('id', rr.open_role, 'name', (select name from project_roles where id = rr.open_role)) end,
               'preparedAt', rr.prepared_at)
               order by person_name(rr.worker_profile_id))
        from ready_recipients(p.id) rr), '[]'::jsonb) else '[]'::jsonb end);
end $$;
revoke execute on function project_parties(uuid) from public, anon;
grant execute on function project_parties(uuid) to authenticated;
