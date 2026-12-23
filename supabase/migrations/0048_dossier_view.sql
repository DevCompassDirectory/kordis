-- 2.10 Het dossier (E8, DOSSIER 4.3 to 4.6 and 10.7, ARCHITECTUUR 3.71). The page shows the outcome with its
-- grounds, the notes and clauses at Aandachtspunten, the ways out at Twijfel and the decisions, and lets
-- owner or planner withdraw. The zzp'er reads his dossier only after it is locked.

-- The zzp'er reads a dossier once it has been locked: a draft is the work of the company (E8 5). Who manages
-- the job reads it always. Answers and decisions follow the dossier.
drop policy if exists dossiers_select on dossiers;
create policy dossiers_select on dossiers
  for select using (manages_booking(booking_id) or (locked_at is not null and can_read_booking(booking_id)));

-- Who withdrew, next to when and why (E8 5: door wie en wanneer).
alter table dossiers add column withdrawn_by uuid references profiles(id);

-- Per viewpoint that points towards employment: the note of the planner and the proposed clause for the
-- assignment confirmation, with the choice to include it (DOSSIER 4.5 and 10.7).
create table dossier_viewpoint_notes (
  dossier_id     uuid not null references dossiers(id) on delete cascade,
  viewpoint_key  text not null,
  note           text check (length(note) <= 2000),
  include_clause boolean not null default false,
  clause_text    text check (length(clause_text) <= 2000),
  updated_by     uuid not null references profiles(id),
  updated_at     timestamptz not null default now(),
  primary key (dossier_id, viewpoint_key),
  check (not include_clause or (clause_text is not null and position('[' in clause_text) = 0))
);
alter table dossier_viewpoint_notes enable row level security;
create policy viewpoint_notes_select on dossier_viewpoint_notes
  for select using (exists (select 1 from dossiers d where d.id = dossier_id));
-- writing only through set_viewpoint_note
create trigger dossier_viewpoint_notes_immutable
  before insert or update or delete on dossier_viewpoint_notes
  for each row execute function assert_dossier_unlocked();

-- Who may decide, lock and withdraw: owner or planner of the company that hires (E00 1). Not the lead.
create or replace function decides_booking_as(p_actor uuid, p_booking uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from bookings b join org_members m on m.org_id = b.hiring_org_id
     where b.id = p_booking and m.profile_id = p_actor and m.is_active and m.role in ('owner', 'planner'))
$$;
revoke execute on function decides_booking_as(uuid, uuid) from public, anon, authenticated;

-- The entrepreneur clause only when the intake carries it (DOSSIER 10.7): more than one client, the largest
-- under two thirds, and free to decline.
create or replace function intake_supports_entrepreneur(p_profile uuid, p_day date)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((
    select pi.answers ->> 'client_count' <> '1'
       and pi.answers ->> 'largest_client_share' <> 'over_two_thirds'
       and pi.answers ->> 'declines_work' = 'yes'
      from profile_intakes pi
     where pi.profile_id = p_profile and pi.valid_until >= p_day
     order by pi.filled_at desc limit 1), false)
$$;
revoke execute on function intake_supports_entrepreneur(uuid, date) from public, anon, authenticated;

-- The clause of one viewpoint, with what Kordis knows filled in (DOSSIER 10.7). What it does not know stays
-- between brackets; including a clause needs them all filled in.
create or replace function proposed_clause(p_dossier uuid, p_viewpoint text)
returns text language plpgsql stable security definer set search_path = public as $$
declare
  d dossiers;
  b bookings;
  clause text;
  certificates text;
  facts record;
begin
  select * into d from dossiers where id = p_dossier;
  select * into b from bookings where id = d.booking_id;
  select t(c -> 'text') into clause
    from agreement_templates tpl, jsonb_array_elements(tpl.clauses) c
   where tpl.key = 'assignment_confirmation' and tpl.is_current and c ->> 'viewpoint_key' = p_viewpoint;
  if clause is null then return null; end if;
  if p_viewpoint = 'entrepreneurship' and not intake_supports_entrepreneur(b.worker_profile_id, b.starts_on) then
    return null;
  end if;

  clause := replace(clause, '[einddatum]', to_char(b.ends_on, 'DD-MM-YYYY'));
  select string_agg(distinct coalesce(prc.custom_name, t(ct.name)), ', ') into certificates
    from booking_roles br
    join project_role_certificates prc on prc.project_role_id = br.project_role_id
    join certificate_types ct on ct.key = prc.type_key
   where br.booking_id = b.id;
  if certificates is not null then
    clause := replace(clause, '[de vereiste certificaten van de rollen]', certificates);
  end if;
  select * into facts from booking_terms_facts(b.id);
  if facts.first_side = 'worker' then
    clause := replace(clause, '[inbreng]', 'de prijs en de voorwaarden van deze klus');
  end if;
  return clause;
end $$;
revoke execute on function proposed_clause(uuid, text) from public, anon, authenticated;

-- E8: everything the page shows, for owner, planner, the lead of the project, and the zzp'er once it is locked.
-- Without an outcome no viewpoints: the page says what is still needed and sends to E9.
create or replace function dossier_view(p_dossier uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  d dossiers;
  b bookings;
  p projects;
  v checklist_versions;
  viewer text;
  person text;
  sa standing_agreements;
begin
  select * into d from dossiers where id = p_dossier;
  if d.id is null then return null; end if;
  select * into b from bookings where id = d.booking_id;
  if decides_booking_as(auth.uid(), b.id) then viewer := 'manager';
  elsif manages_booking(b.id) then viewer := 'project_lead';
  elsif d.locked_at is not null and can_read_booking(b.id) then viewer := 'worker';
  else return null;
  end if;
  select * into p from projects where id = b.project_id;
  select * into v from checklist_versions where id = d.checklist_version_id;
  select * into sa from standing_agreements where id = b.standing_agreement_id;
  person := coalesce(nullif(person_name(b.worker_profile_id), ''), b.invite_name, b.invite_email);

  return jsonb_build_object(
    'id', d.id,
    'state', d.state,
    'viewer', viewer,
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
    'lockedBy', person_name(d.locked_by),
    'lockedAt', d.locked_at,
    'withdrawnBy', person_name(d.withdrawn_by),
    'withdrawnAt', d.withdrawn_at,
    'withdrawnReason', d.withdrawn_reason,
    'newDossierId', case when d.state = 'withdrawn' then
        (select n.id from dossiers n where n.booking_id = b.id and n.state <> 'withdrawn'
           and (viewer <> 'worker' or n.locked_at is not null)) end,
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
revoke execute on function dossier_view(uuid) from public, anon;
grant execute on function dossier_view(uuid) to authenticated;

-- Toelichting en clausule bij Aandachtspunten (E8 4). Who may complete, on a draft with an outcome, for a
-- viewpoint that points towards employment. Including a clause needs a text without brackets.
create or replace function set_viewpoint_note(p_dossier uuid, p_viewpoint text, p_note text,
                                              p_include boolean, p_clause text)
returns text language plpgsql security definer set search_path = public as $$
declare
  d dossiers;
  clean_note text := nullif(trim(coalesce(p_note, '')), '');
  clean_clause text := nullif(trim(coalesce(p_clause, '')), '');
begin
  select * into d from dossiers where id = p_dossier;
  if d.id is null or not manages_booking(d.booking_id) then return 'not_found'; end if;
  if d.state <> 'draft' then return 'locked'; end if;
  if d.outcome is null or not exists (
       select 1 from jsonb_array_elements(d.outcome_summary) s
        where s ->> 'key' = p_viewpoint and s ->> 'direction' = 'employment') then
    return 'conflict';
  end if;
  if p_include and (clean_clause is null or position('[' in clean_clause) > 0) then return 'clause_incomplete'; end if;
  if length(coalesce(clean_note, '')) > 2000 or length(coalesce(clean_clause, '')) > 2000 then return 'invalid_input'; end if;

  insert into dossier_viewpoint_notes (dossier_id, viewpoint_key, note, include_clause, clause_text, updated_by, updated_at)
  values (d.id, p_viewpoint, clean_note, coalesce(p_include, false), clean_clause, auth.uid(), now())
  on conflict (dossier_id, viewpoint_key) do update
     set note = excluded.note, include_clause = excluded.include_clause, clause_text = excluded.clause_text,
         updated_by = excluded.updated_by, updated_at = excluded.updated_at;
  return 'ok';
end $$;
revoke execute on function set_viewpoint_note(uuid, text, text, boolean, text) from public, anon;
grant execute on function set_viewpoint_note(uuid, text, text, boolean, text) to authenticated;

-- Een besluit bij Twijfel (E8 4, DOSSIER 4.6). Owner or planner, on a draft with the outcome Twijfel, always
-- with a rationale. Rechtstreeks contracteren only in a chain. Kordis chooses nothing.
create or replace function record_dossier_decision(p_dossier uuid, p_decision text, p_rationale text)
returns text language plpgsql security definer set search_path = public as $$
declare
  d dossiers;
  b bookings;
  clean text := nullif(trim(coalesce(p_rationale, '')), '');
begin
  select * into d from dossiers where id = p_dossier;
  if d.id is null or not manages_booking(d.booking_id) then return 'not_found'; end if;
  select * into b from bookings where id = d.booking_id;
  if not decides_booking_as(auth.uid(), b.id) then return 'forbidden'; end if;
  if d.state <> 'draft' then return 'locked'; end if;
  if d.outcome is distinct from 'doubt' then return 'conflict'; end if;
  if p_decision not in ('proceed', 'adjust', 'switch_to_payroll', 'switch_to_agency', 'employ', 'contract_directly', 'cancelled')
     or (p_decision = 'contract_directly' and b.parent_booking_id is null) then
    return 'invalid_input';
  end if;
  if clean is null or length(clean) > 4000 then return 'rationale_required'; end if;
  insert into dossier_decisions (dossier_id, decision, rationale, decided_by) values (d.id, p_decision, clean, auth.uid());
  return 'ok';
end $$;
revoke execute on function record_dossier_decision(uuid, text, text) from public, anon;
grant execute on function record_dossier_decision(uuid, text, text) to authenticated;

-- Intrekken (withdraw-dossier, E8 4). Owner or planner, with a reason. A locked dossier tells the zzp'er,
-- without the outcome. Afterwards Afronden begins a new dossier; the old one stays readable.
create or replace function withdraw_dossier_as(p_actor uuid, p_dossier uuid, p_reason text,
  out code text, out booking_id uuid, out project_id uuid)
language plpgsql security definer set search_path = public as $$
declare
  d dossiers;
  b bookings;
  clean text := nullif(trim(coalesce(p_reason, '')), '');
begin
  select * into d from dossiers where id = p_dossier for update;
  if d.id is null then code := 'not_found'; return; end if;
  select * into b from bookings where id = d.booking_id;
  if not can_manage_bookings_as(p_actor, b.hiring_org_id, b.project_id) then code := 'not_found'; return; end if;
  if not decides_booking_as(p_actor, b.id) then code := 'forbidden'; return; end if;
  if d.state = 'withdrawn' then code := 'conflict'; return; end if;
  if clean is null or length(clean) > 2000 then code := 'invalid_input'; return; end if;

  perform set_config('kordis.actor_id', p_actor::text, true);
  update dossiers set state = 'withdrawn', withdrawn_at = now(), withdrawn_by = p_actor, withdrawn_reason = clean,
                      updated_at = now()
   where id = d.id;
  if d.locked_at is not null and b.worker_profile_id is not null then
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
    values (b.worker_profile_id, b.worker_org_id, 'dossier_withdrawn', 'dossiers', d.id);
  end if;
  code := 'ok'; booking_id := b.id; project_id := b.project_id;
end $$;
revoke execute on function withdraw_dossier_as(uuid, uuid, text) from public, anon, authenticated;
grant execute on function withdraw_dossier_as(uuid, uuid, text) to service_role;
