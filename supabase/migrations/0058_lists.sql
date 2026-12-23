-- 0058 De lijsten (step 2.17, E1 Startpunt, E7 Dossiers, E4.4 Historie, E00 1 and 3, ARCHITECTUUR 3.16 and 3.69).
-- Three functions that read a list for the browser, each with its own checks from auth.uid(): null for whoever
-- may not read it. Only the hiring side: a row is only about jobs where the company hires (hiring_org_id). A
-- job lower in a chain belongs to the main contractor, never to the company at the top (0056).
-- The outcome of a dossier is only in dossier_overview (E7): start_items and project_history never give an
-- outcome, a summary of one or anything made from it (E00 3).
-- Archiving a project now archives its jobs with it, and the lists of a project keep showing the jobs of an
-- archived project. archive_booking says what happened.

-- ------------------------------------------------------------------ helpers
-- A filter from the URL that is not a valid value filters nothing, rather than failing the page.
create or replace function list_filter_uuid(p_value text)
returns uuid language plpgsql immutable set search_path = public as $$
begin
  return nullif(trim(p_value), '')::uuid;
exception when others then
  return null;
end $$;
revoke execute on function list_filter_uuid(text) from public, anon, authenticated;

create or replace function list_filter_date(p_value text)
returns date language plpgsql stable set search_path = public as $$
begin
  return case when p_value ~ '^\d{4}-\d{2}-\d{2}$' then p_value::date end;
exception when others then
  return null;
end $$;
revoke execute on function list_filter_date(text) from public, anon, authenticated;

-- The step of a person on a job, exactly as personStep (src/core/status/personStep.ts) makes it from the facts
-- of booking_step_inputs. Only for the functions below, so the Startpunt says what the tab Mensen says.
create or replace function booking_person_step(p_booking uuid, p_viewer text)
returns text language sql stable security definer set search_path = public as $$
  select case
    when f ->> 'booking_state' in ('draft', 'declined', 'cancelled') then f ->> 'booking_state'
    when f ->> 'booking_state' = 'sent' then
      case when f ->> 'proposal_side' = 'hiring_org' then 'proposal_back'
           when (f ->> 'has_open_proposal')::boolean then 'proposal'
           else 'invited' end
    when (f ->> 'has_open_proposal')::boolean then 'proposal'
    when coalesce((f ->> 'missing_required')::int, 0) > 0 or not (f ->> 'has_valid_intake')::boolean then 'waiting_worker'
    when f ->> 'dossier_state' = 'locked' then
      case when f ->> 'agreement_state' = 'signed' then 'complete' else 'awaiting_signature' end
    -- No dossier yet, a draft, or a withdrawn one: the next dossier is to be completed.
    when f ->> 'dossier_state' = 'draft' and (f ->> 'dossier_has_outcome')::boolean then
      case when p_viewer = 'project_lead' then 'waiting_planner' else 'you_lock' end
    else 'you_complete'
  end
    from booking_step_inputs(p_booking) f
$$;
revoke execute on function booking_person_step(uuid, text) from public, anon, authenticated;

-- The name of the person on a job: his card, or the name and address he was invited with.
create or replace function booking_person_name(b bookings)
returns text language sql stable security definer set search_path = public as $$
  select coalesce(nullif(person_name(b.worker_profile_id), ''), b.invite_name, b.invite_email)
$$;
revoke execute on function booking_person_name(bookings) from public, anon, authenticated;

-- ------------------------------------------------------------------ E1 Startpunt
-- What asks attention today, in five groups, one call per group so a slow group does not hold up the page
-- (E1 6). The most urgent first: the first day of the job, then the date of the row. Owner and planner see the
-- company, a project lead only his own projects and nothing to lock, assign or agree (E00 1): where the planner
-- locks, he gets lock_lead. An employee only has his own documents to sign. A sole trader starts on his
-- passport: null. Today is the Dutch day; "within thirty days" has the bounds of certificateStatus and
-- intakeStatus in the app: from today up to but not including today + 30.
create or replace function start_items(p_org uuid, p_group text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  v_role org_role;
  v_manager boolean;
  v_viewer text;
  v_today date := (now() at time zone 'Europe/Amsterdam')::date;
  v_rows jsonb;
begin
  select m.role into v_role
    from org_members m join organizations o on o.id = m.org_id
   where m.org_id = p_org and m.profile_id = me and m.is_active and o.kind = 'company';
  if v_role is null or p_group is null or p_group not in ('you', 'sign', 'expiring', 'others', 'week') then
    return null;
  end if;
  v_manager := v_role in ('owner', 'planner');
  v_viewer := case when v_manager then 'manager' else 'project_lead' end;
  if p_group <> 'sign' and v_role not in ('owner', 'planner', 'project_lead') then
    return jsonb_build_object('rows', '[]'::jsonb);
  end if;

  if p_group = 'you' then
    with base as (
      select b.id, b.project_id, b.starts_on, b.state, pj.name as project_name, booking_person_name(b) as who,
             booking_person_step(b.id, v_viewer) as step, booking_proposal_side(b.id) as side
        from bookings b join projects pj on pj.id = b.project_id
       where b.hiring_org_id = p_org and b.state in ('sent', 'accepted') and b.archived_at is null
         and pj.archived_at is null and can_manage_bookings_as(me, p_org, b.project_id))
    select coalesce(jsonb_agg(x.r order by x.s1 nulls last, x.s2 nulls last, x.s3), '[]'::jsonb) into v_rows from (
      -- Jij: afronden and Jij: vastleggen, as on the tab Mensen. dossierId is null when there is no dossier yet.
      select jsonb_build_object(
               'kind', case base.step when 'you_complete' then 'complete' when 'you_lock' then 'lock' else 'lock_lead' end,
               'bookingId', base.id,
               'dossierId', (select d.id from dossiers d where d.booking_id = base.id and d.state <> 'withdrawn' limit 1),
               'projectId', base.project_id, 'projectName', base.project_name, 'name', base.who,
               'startsOn', base.starts_on) r,
             base.starts_on s1, null::timestamptz s2, base.who s3
        from base
       where base.state = 'accepted' and base.step in ('you_complete', 'you_lock', 'waiting_planner')
      union all
      -- Other terms the person proposed on a job: the company answers.
      select jsonb_build_object('kind', 'proposal', 'bookingId', base.id, 'projectId', base.project_id,
               'projectName', base.project_name, 'name', base.who, 'startsOn', base.starts_on),
             base.starts_on,
             (select max(tp.created_at) from terms_proposals tp
               where tp.booking_id = base.id and tp.state = 'open' and tp.side = 'worker'),
             base.who
        from base
       where base.side = 'worker'
      union all
      -- Other terms the person proposed for a standing agreement (0042), answered on E12.
      select jsonb_build_object('kind', 'agreement', 'connectionId', c.id,
               'name', coalesce(nullif(person_name(c.worker_profile_id), ''), c.invite_name, c.invite_email)),
             null::date, max(tp.created_at), min(coalesce(nullif(person_name(c.worker_profile_id), ''), c.invite_name, c.invite_email))
        from terms_proposals tp
        join standing_agreements s on s.id = tp.standing_agreement_id
        join connections c on c.id = s.connection_id
       where v_manager and c.hiring_org_id = p_org and c.state = 'active'
         and tp.state = 'open' and tp.side = 'worker' and s.state = 'proposed'
       group by c.id
      union all
      -- Answers on an inquiry to assign, as toAssign on E13 (0055).
      select jsonb_build_object('kind', 'assign', 'inquiryId', i.id, 'inquiryName', i.title, 'count', count(*)),
             null::date, min(r.responded_at), i.title
        from inquiries i
        join inquiry_items it on it.inquiry_id = i.id
        join inquiry_responses r on r.inquiry_item_id = it.id
       where v_manager and i.org_id = p_org and i.state = 'sent'
         and r.outcome is null and r.answer in ('yes', 'partly')
       group by i.id) x;

  elsif p_group = 'sign' then
    -- The documents that wait for my own signature in this company, as G2 Te tekenen has them (my_signing).
    select coalesce(jsonb_agg(x.r order by x.s1 nulls last, x.s2, x.s3), '[]'::jsonb) into v_rows from (
      select jsonb_build_object('kind', 'sign', 'requestId', sr.id, 'documentId', d.id, 'document', d.title,
               'projectName', coalesce(bp.name, dp.name), 'askedAt', coalesce(sr.sent_at, sr.created_at)) r,
             coalesce(b.starts_on, dp.starts_on) s1, coalesce(sr.sent_at, sr.created_at) s2, sr.id s3
        from signature_requests sr
        join documents d on d.id = sr.document_id
        left join bookings b on b.id = d.booking_id
        left join projects bp on bp.id = b.project_id
        left join projects dp on dp.id = d.project_id
       where sr.signer_profile_id = me and signing_party_org(sr, d) = p_org
         and signing_status(sr, d) = 'awaiting_signature') x;

  elsif p_group = 'expiring' then
    with base as (
      select b.id, b.project_id, b.starts_on, b.ends_on, b.state, b.worker_profile_id, pj.name as project_name,
             booking_person_name(b) as who
        from bookings b join projects pj on pj.id = b.project_id
       where b.hiring_org_id = p_org and b.state in ('sent', 'accepted') and b.archived_at is null
         and pj.archived_at is null and can_manage_bookings_as(me, p_org, b.project_id))
    select coalesce(jsonb_agg(x.r order by x.s1 nulls last, x.s2 nulls last, x.s3), '[]'::jsonb) into v_rows from (
      -- A certificate a role of the job asks for, of someone on a running or coming job: the best one he has of
      -- that kind ends within thirty days. Never the file.
      select jsonb_build_object('kind', 'certificate', 'bookingId', base.id, 'projectId', base.project_id,
               'projectName', base.project_name, 'name', base.who, 'certificate', t(ct.name),
               'date', c.valid_until, 'startsOn', base.starts_on) r,
             base.starts_on s1, c.valid_until::timestamptz s2, base.who s3
        from base
        join lateral (select distinct prc.type_key
                        from booking_roles br join project_role_certificates prc on prc.project_role_id = br.project_role_id
                       where br.booking_id = base.id and prc.type_key <> 'other') req on true
        join certificate_types ct on ct.key = req.type_key
        join lateral (select max(coalesce(pc.valid_until, 'infinity'::date)) as valid_until
                        from profile_certificates pc
                       where pc.profile_id = base.worker_profile_id and pc.type_key = req.type_key
                         and pc.archived_at is null) c on true
       where base.state = 'accepted' and base.ends_on >= v_today and base.worker_profile_id is not null
         and c.valid_until >= v_today and c.valid_until < v_today + 30
      union all
      -- The intake of someone on a running or coming job ends within thirty days.
      select jsonb_build_object('kind', 'intake', 'bookingId', base.id, 'projectId', base.project_id,
               'projectName', base.project_name, 'name', base.who, 'date', i.valid_until, 'startsOn', base.starts_on),
             base.starts_on, i.valid_until::timestamptz, base.who
        from base
        join lateral (select max(pi.valid_until) as valid_until from profile_intakes pi
                       where pi.profile_id = base.worker_profile_id) i on true
       where base.state = 'accepted' and base.ends_on >= v_today and base.worker_profile_id is not null
         and i.valid_until >= v_today and i.valid_until < v_today + 30
      union all
      -- A term abroad that comes near: still to submit (0052).
      select jsonb_build_object('kind', 'abroad', 'bookingId', base.id, 'projectId', base.project_id,
               'projectName', base.project_name, 'name', base.who, 'item', t(cr.name), 'date', ci.due_on,
               'startsOn', base.starts_on),
             base.starts_on, ci.due_on::timestamptz, base.who
        from base
        join booking_country_items ci on ci.booking_id = base.id
        join country_rules cr on cr.id = ci.country_rule_id
       where ci.state = 'to_submit' and ci.due_on >= v_today and ci.due_on < v_today + 30
      union all
      -- An inquiry whose term for answers is nearly over: today and the next three days.
      select jsonb_build_object('kind', 'inquiryDue', 'inquiryId', i.id, 'inquiryName', i.title, 'date', i.feedback_by),
             null::date, i.feedback_by::timestamptz, i.title
        from inquiries i
       where v_manager and i.org_id = p_org and i.state = 'sent'
         and i.feedback_by >= v_today and i.feedback_by <= v_today + 3) x;

  elsif p_group = 'others' then
    select coalesce(jsonb_agg(x.r order by x.s1 nulls last, x.s2 nulls last, x.s3), '[]'::jsonb) into v_rows from (
      -- Invited, or a proposal of the company back: he has not answered. Herinner as on the tab Mensen
      -- (remind_booking): once a day, and not after the term to answer.
      select jsonb_build_object('kind', 'noAnswer', 'bookingId', b.id, 'projectId', b.project_id,
               'projectName', pj.name, 'name', booking_person_name(b), 'since', b.invited_at, 'startsOn', b.starts_on,
               'remindedToday', booking_reminded_today(b),
               'canRemind', b.response_deadline is null or b.response_deadline >= now()) r,
             b.starts_on s1, b.invited_at s2, booking_person_name(b) s3
        from bookings b join projects pj on pj.id = b.project_id
       where b.hiring_org_id = p_org and b.state = 'sent' and b.archived_at is null and pj.archived_at is null
         and can_manage_bookings_as(me, p_org, b.project_id)
         and booking_person_step(b.id, v_viewer) in ('invited', 'proposal_back')
      union all
      -- Signatures that wait for someone else, asked by this company, as G2 Wacht op een ander has them
      -- (my_signing): whoever may not ask for it (a lead and a confirmation) does not see it. Herinner as
      -- remind_signature_as allows it: at most once a day. projectId, when there is a project, for the link to E4.1;
      -- a standing agreement has none.
      select jsonb_build_object('kind', 'noSignature', 'requestId', sr.id, 'documentId', d.id, 'document', d.title,
               'projectId', coalesce(bp.id, dp.id), 'projectName', coalesce(bp.name, dp.name), 'name', sr.signer_name,
               'since', coalesce(sr.sent_at, sr.created_at),
               'canRemind', coalesce(sr.sent_at <= now() - interval '1 day', true)),
             coalesce(b.starts_on, dp.starts_on), coalesce(sr.sent_at, sr.created_at), sr.signer_name
        from signature_requests sr
        join documents d on d.id = sr.document_id
        left join bookings b on b.id = d.booking_id
        left join projects bp on bp.id = b.project_id
        left join projects dp on dp.id = d.project_id
       where d.org_id = p_org and sr.signer_profile_id is distinct from me
         and (b.id is null or (b.hiring_org_id = p_org and b.archived_at is null))
         and coalesce(bp.archived_at, dp.archived_at) is null
         and manages_signing(me, d) and signing_status(sr, d) = 'awaiting_signature') x;

  else
    -- Deze week: the projects that start in the coming seven days. total is the accepted jobs of this company
    -- on it; complete counts the step complete of personStep (a locked dossier with a signed confirmation,
    -- nothing missing, no open proposal), the same count as the header of E4 (projectCount).
    select coalesce(jsonb_agg(jsonb_build_object(
             'kind', 'project', 'projectId', pj.id, 'projectName', pj.name, 'startsOn', pj.starts_on,
             'complete', (select count(*) from bookings b
                           where b.project_id = pj.id and b.hiring_org_id = p_org and b.state = 'accepted'
                             and booking_person_step(b.id, 'manager') = 'complete'),
             'total', (select count(*) from bookings b
                        where b.project_id = pj.id and b.hiring_org_id = p_org and b.state = 'accepted'))
           order by pj.starts_on, pj.name), '[]'::jsonb) into v_rows
      from projects pj
     where pj.org_id = p_org and pj.archived_at is null
       and pj.starts_on >= v_today and pj.starts_on <= v_today + 6
       and can_manage_bookings_as(me, p_org, pj.id);
  end if;

  return jsonb_build_object('rows', v_rows);
end $$;
revoke execute on function start_items(uuid, text) from public, anon;
grant execute on function start_items(uuid, text) to authenticated;

-- ------------------------------------------------------------------ E7 Dossiers
-- De bevestiging (E7 3): the confirmation made from this dossier, signed by both, or whom it waits for.
-- none while there is no confirmation that holds.
create or replace function dossier_signature_state(p_dossier uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce((
    select case
      when x.agreement_state = 'signed' then jsonb_build_object('state', 'signed', 'waiting', '[]'::jsonb)
      when x.agreement_state = 'awaiting_signature' then jsonb_build_object('state', 'waiting', 'waiting',
        (select coalesce(jsonb_agg(sr.signer_name order by sr.created_at), '[]'::jsonb)
           from signature_requests sr
          where sr.document_id = x.id and sr.withdrawn_at is null
            and not exists (select 1 from signatures s where s.signature_request_id = sr.id)))
    end
      from documents x
     where x.kind = 'agreement' and x.generated_from_dossier_id = p_dossier and x.withdrawn_at is null
     order by x.created_at desc limit 1),
    jsonb_build_object('state', 'none', 'waiting', '[]'::jsonb))
$$;
revoke execute on function dossier_signature_state(uuid) from public, anon, authenticated;

-- Every dossier of the company, over all projects, with the filters of E7 (all optional): search on the
-- person and his business, projectId, from and to (the days of the job overlap them), state, outcome and
-- withdrawn. A withdrawn dossier only with withdrawn = true or state = 'withdrawn'. The only list with an
-- outcome (E00 3). Owner and planner see all, a project lead his own projects, a sole trader who hires the
-- dossiers he made as the company that hires; never his own as the one who works. At most 1000 rows: the
-- totals count all of the selection, the rows stop there.
create or replace function dossier_overview(p_org uuid, p_filters jsonb)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  v_role org_role;
  f jsonb := case when jsonb_typeof(p_filters) = 'object' then p_filters else '{}'::jsonb end;
  v_search text := nullif(trim(coalesce(f ->> 'search', '')), '');
  v_project uuid := list_filter_uuid(f ->> 'projectId');
  v_from date := list_filter_date(f ->> 'from');
  v_to date := list_filter_date(f ->> 'to');
  v_state text := case when f ->> 'state' in ('draft', 'locked', 'withdrawn') then f ->> 'state' end;
  v_outcome text := case when f ->> 'outcome' in ('independent', 'attention', 'doubt') then f ->> 'outcome' end;
  v_withdrawn boolean := coalesce(f ->> 'withdrawn' = 'true' or f ->> 'state' = 'withdrawn', false);
  v_pattern text;
begin
  select m.role into v_role from org_members m
   where m.org_id = p_org and m.profile_id = me and m.is_active and m.role in ('owner', 'planner', 'project_lead');
  if v_role is null then return null; end if;
  v_pattern := '%' || replace(replace(replace(v_search, '\', '\\'), '%', '\%'), '_', '\_') || '%';

  return (
    with visible as (
      select d.id, d.booking_id, d.state, d.outcome, d.locked_at, b.project_id, pj.name as project_name,
             b.starts_on, b.ends_on, booking_person_name(b) as who,
             case when b.worker_org_id is not null then org_display_name(b.worker_org_id) end as business
        from dossiers d
        join bookings b on b.id = d.booking_id
        join projects pj on pj.id = b.project_id
       where b.hiring_org_id = p_org
         and (v_role in ('owner', 'planner') or can_manage_bookings_as(me, p_org, b.project_id))),
    selected as (
      select v.* from visible v
       where (v_project is null or v.project_id = v_project)
         and (v_search is null or v.who ilike v_pattern or coalesce(v.business, '') ilike v_pattern)
         and (v_from is null or v.ends_on >= v_from)
         and (v_to is null or v.starts_on <= v_to)
         and (v_state is null or v.state::text = v_state)
         and (v_outcome is null or v.outcome::text = v_outcome)
         and (v_withdrawn or v.state <> 'withdrawn')),
    shown as (
      select s.* from selected s order by s.starts_on desc, s.who, s.id limit 1000)
    select jsonb_build_object(
      'total', (select count(*) from selected),
      'locked', (select count(*) from selected where state = 'locked'),
      -- What Exporteren sends: the locked dossiers of the whole selection, not only the rows shown. One more
      -- than the most export-dossier takes (200), so the page can tell the selection is too large.
      'lockedIds', (select coalesce(jsonb_agg(x.id), '[]'::jsonb) from (
                      select s.id from selected s where s.state = 'locked' order by s.starts_on desc, s.who, s.id limit 201) x),
      'projects', (select coalesce(jsonb_agg(jsonb_build_object('id', x.project_id, 'name', x.project_name)
                                             order by x.project_name, x.project_id), '[]'::jsonb)
                     from (select distinct v.project_id, v.project_name from visible v) x),
      'rows', (select coalesce(jsonb_agg(jsonb_build_object(
                 'dossierId', s.id, 'bookingId', s.booking_id, 'projectId', s.project_id, 'projectName', s.project_name,
                 'startsOn', s.starts_on, 'endsOn', s.ends_on, 'personName', s.who, 'businessName', s.business,
                 'roles', (select coalesce(jsonb_agg(pr.name order by pr.starts_on, pr.name), '[]'::jsonb)
                             from booking_roles br join project_roles pr on pr.id = br.project_role_id
                            where br.booking_id = s.booking_id),
                 'state', s.state, 'lockedAt', s.locked_at, 'outcome', s.outcome,
                 'signature', dossier_signature_state(s.id),
                 'replacedBy', case when s.state = 'withdrawn' then
                                 (select n.id from dossiers n where n.booking_id = s.booking_id and n.state <> 'withdrawn' limit 1) end,
                 'replaces', case when s.state <> 'withdrawn' then
                               (select o.id from dossiers o where o.booking_id = s.booking_id and o.state = 'withdrawn'
                                 order by o.withdrawn_at desc limit 1) end)
               order by s.starts_on desc, s.who, s.id), '[]'::jsonb) from shown s)));
end $$;
revoke execute on function dossier_overview(uuid, jsonb) from public, anon;
grant execute on function dossier_overview(uuid, jsonb) to authenticated;

-- ------------------------------------------------------------------ E4.4 Historie
-- The place of a project as one string, for project.edited.
create or replace function history_place(rec jsonb)
returns text language sql immutable set search_path = public as $$
  select nullif(concat_ws(', ', nullif(trim(rec ->> 'location_name'), ''), nullif(trim(rec ->> 'city'), '')), '')
$$;
revoke execute on function history_place(jsonb) from public, anon, authenticated;

-- What happened on a project, by whom and when (E4.4), for owner and planner only. From the audit log of the
-- project, its roles, its jobs of this company (never a job lower in a chain), their proposals, dossiers,
-- answers and decisions, and its documents; the signatures from their own table, as booking_timeline (0057).
-- Each row has a kind of history.event.*. Never a before or after as it is stored, an outcome, an answer, a
-- price or terms: that an answer changed, not what it was (history.note). project.edited only for the name,
-- the period, the place and the country, with what was and what is. Not in it, for there is no sentence for
-- it: a removed requirement, a changed headcount, a role taken off, a request to sign, a changed proposal
-- that was not accepted, and changes of a job other than its state.
-- The newest first, 50 at a time; p_before is the cursor {at, id} of the last row. Filters: person (who did
-- it or whom it is about), group, from and to (Dutch days). people is everyone who appears, for the filter.
create or replace function project_history(p_project uuid, p_before jsonb, p_filters jsonb)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  p projects;
  f jsonb := case when jsonb_typeof(p_filters) = 'object' then p_filters else '{}'::jsonb end;
  v_person uuid := list_filter_uuid(f ->> 'person');
  v_group text := case when f ->> 'group' in ('project', 'role', 'booking', 'terms', 'dossier', 'document') then f ->> 'group' end;
  v_from date := list_filter_date(f ->> 'from');
  v_to date := list_filter_date(f ->> 'to');
  v_before_at timestamptz;
  v_before_id text;
  v_before_seq numeric;
begin
  select * into p from projects where id = p_project;
  if p.id is null or me is null or not exists (
       select 1 from org_members m
        where m.org_id = p.org_id and m.profile_id = me and m.is_active and m.role in ('owner', 'planner')) then
    return null;
  end if;
  if jsonb_typeof(p_before) = 'object' then
    begin
      v_before_at := (p_before ->> 'at')::timestamptz;
      v_before_id := p_before ->> 'id';
      v_before_seq := case when v_before_id like 'sig:%' then -1 else v_before_id::numeric end;
    exception when others then
      v_before_at := null;
    end;
  end if;

  return (
    with bk as (
      select b.id, b.worker_profile_id as about, booking_person_name(b) as who
        from bookings b where b.project_id = p.id and b.hiring_org_id = p.org_id),
    dos as (select d.id, d.booking_id from dossiers d where d.booking_id in (select id from bk)),
    docs as (
      select x.id, x.booking_id from documents x
       where x.org_id = p.org_id and (x.project_id = p.id or x.booking_id in (select id from bk))),
    rl as (select r.id, r.name from project_roles r where r.project_id = p.id and r.hiring_org_id = p.org_id),
    lg as (
      select a.* from audit_log a
       where a.org_id = p.org_id
         and a.table_name in ('projects', 'project_roles', 'project_role_certificates', 'bookings', 'terms_proposals',
                              'dossiers', 'dossier_decisions', 'dossier_answers', 'documents')),
    ev as (
      -- The project: made, changed, archived and back.
      select a.id::text as id, a.occurred_at as at,
             case when a.action = 'insert' then 'project.created'
                  when a.before ->> 'archived_at' is null and a.after ->> 'archived_at' is not null then 'project.archived'
                  when a.before ->> 'archived_at' is not null and a.after ->> 'archived_at' is null then 'project.unarchived'
                  when jsonb_array_length(ch.changes) > 0 then 'project.edited' end as kind,
             a.actor_id as actor, null::uuid as about, null::text as who, null::text as role, null::text as certificate,
             null::text as document, null::text as reason,
             case when a.action = 'update' and (a.before ->> 'archived_at' is null) = (a.after ->> 'archived_at' is null)
                  then ch.changes end as changes,
             null::uuid as booking_id, null::uuid as dossier_id
        from lg a
        left join lateral (
          select coalesce(jsonb_agg(x.c order by x.n), '[]'::jsonb) as changes from (
            select 1 as n, jsonb_build_object('field', 'name', 'was', a.before -> 'name', 'becomes', a.after -> 'name') as c
             where a.before ->> 'name' is distinct from a.after ->> 'name'
            union all
            select 2, jsonb_build_object('field', 'period',
                        'was', jsonb_build_object('from', a.before -> 'starts_on', 'to', a.before -> 'ends_on'),
                        'becomes', jsonb_build_object('from', a.after -> 'starts_on', 'to', a.after -> 'ends_on'))
             where a.before ->> 'starts_on' is distinct from a.after ->> 'starts_on'
                or a.before ->> 'ends_on' is distinct from a.after ->> 'ends_on'
            union all
            select 3, jsonb_build_object('field', 'location', 'was', to_jsonb(history_place(a.before)),
                                         'becomes', to_jsonb(history_place(a.after)))
             where history_place(a.before) is distinct from history_place(a.after)
            union all
            select 4, jsonb_build_object('field', 'country', 'was', a.before -> 'country_code', 'becomes', a.after -> 'country_code')
             where a.before ->> 'country_code' is distinct from a.after ->> 'country_code') x) ch on a.action = 'update'
       where a.table_name = 'projects' and a.record_id = p.id and a.action in ('insert', 'update')
      union all
      -- A role, and a requirement on a role.
      select a.id::text, a.occurred_at, 'role.added', a.actor_id, null, null, a.after ->> 'name', null, null, null, null, null, null
        from lg a join rl on rl.id = a.record_id
       where a.table_name = 'project_roles' and a.action = 'insert'
      union all
      select a.id::text, a.occurred_at, 'role.requirement', a.actor_id, null, null, rl.name,
             case when a.after ->> 'type_key' = 'other' then a.after ->> 'custom_name'
                  else (select t(ct.name) from certificate_types ct where ct.key = a.after ->> 'type_key') end,
             null, null, null, null, null
        from lg a join rl on rl.id = (a.after ->> 'project_role_id')::uuid
       where a.table_name = 'project_role_certificates' and a.action = 'insert'
      union all
      -- The jobs, as booking_timeline (0057): a change of state, and a job born sent or accepted from an inquiry.
      select a.id::text, a.occurred_at,
             case a.after ->> 'state'
               when 'sent' then 'booking.sent'
               when 'accepted' then 'booking.accepted'
               when 'declined' then 'booking.declined'
               when 'cancelled' then case when a.after ->> 'cancelled_by_side' = 'worker' then 'booking.withdrew'
                                          else 'booking.cancelled' end
             end,
             a.actor_id, bk.about, bk.who, null, null, null,
             case when a.after ->> 'state' = 'cancelled' then a.after ->> 'cancel_reason' end, null, bk.id, null
        from lg a join bk on bk.id = a.record_id
       where a.table_name = 'bookings' and a.action = 'update'
         and a.before ->> 'state' is distinct from a.after ->> 'state'
      union all
      select a.id::text, a.occurred_at, 'booking.sent', a.actor_id, bk.about, bk.who, null, null, null, null, null, bk.id, null
        from lg a join bk on bk.id = a.record_id
       where a.table_name = 'bookings' and a.action = 'insert' and a.after ->> 'state' in ('sent', 'accepted')
      union all
      select a.id::text || '.1', a.occurred_at, 'booking.accepted', null, bk.about, bk.who, null, null, null, null, null, bk.id, null
        from lg a join bk on bk.id = a.record_id
       where a.table_name = 'bookings' and a.action = 'insert' and a.after ->> 'state' = 'accepted'
      union all
      -- Other terms on a job: by who proposed them, and accepted. Never the terms.
      select a.id::text, a.occurred_at, 'terms.proposed', (a.after ->> 'proposed_by')::uuid, bk.about, bk.who,
             null, null, null, null, null, bk.id, null
        from lg a join bk on bk.id = (a.after ->> 'booking_id')::uuid
       where a.table_name = 'terms_proposals' and a.action = 'insert'
         and a.record_id is distinct from booking_opening_proposal(bk.id)
      union all
      select case when a.action = 'insert' then a.id::text || '.1' else a.id::text end,
             coalesce((a.after ->> 'responded_at')::timestamptz, a.occurred_at), 'terms.accepted',
             coalesce((a.after ->> 'responded_by')::uuid, a.actor_id), bk.about, bk.who, null, null, null, null, null, bk.id, null
        from lg a join bk on bk.id = (a.after ->> 'booking_id')::uuid
       where a.table_name = 'terms_proposals' and a.after ->> 'state' = 'accepted'
         and (a.action = 'insert' or (a.action = 'update' and a.before ->> 'state' is distinct from 'accepted'))
         and a.record_id is distinct from booking_opening_proposal(bk.id)
      union all
      -- The dossiers: completed, locked, withdrawn with the reason, a decision, a changed answer. Never what.
      select a.id::text, a.occurred_at,
             case when a.after ->> 'state' = 'locked' and a.before ->> 'state' <> 'locked' then 'dossier.locked'
                  when a.after ->> 'state' = 'withdrawn' and a.before ->> 'state' <> 'withdrawn' then 'dossier.withdrawn'
                  when a.after ->> 'answers_confirmed_at' is not null and a.before ->> 'answers_confirmed_at' is null
                    then 'dossier.completed' end,
             a.actor_id, bk.about, bk.who, null, null, null,
             case when a.after ->> 'state' = 'withdrawn' and a.before ->> 'state' <> 'withdrawn' then a.after ->> 'withdrawn_reason' end,
             null, bk.id, dos.id
        from lg a join dos on dos.id = a.record_id join bk on bk.id = dos.booking_id
       where a.table_name = 'dossiers' and a.action = 'update'
      union all
      select a.id::text, a.occurred_at, 'dossier.decided', a.actor_id, bk.about, bk.who, null, null, null, null, null, bk.id, dos.id
        from lg a join dos on dos.id = (a.after ->> 'dossier_id')::uuid join bk on bk.id = dos.booking_id
       where a.table_name = 'dossier_decisions' and a.action = 'insert'
      union all
      select a.id::text, a.occurred_at, 'answer.changed', a.actor_id, bk.about, bk.who, null, null, null, null, null, bk.id, dos.id
        from lg a join dos on dos.id = (a.after ->> 'dossier_id')::uuid join bk on bk.id = dos.booking_id
       where a.table_name = 'dossier_answers' and a.action = 'update'
         and a.before ->> 'value' is distinct from a.after ->> 'value'
      union all
      -- The documents of the project and of its jobs: added, withdrawn, signed.
      select a.id::text, a.occurred_at,
             case when a.action = 'insert' then 'document.added'
                  when a.after ->> 'withdrawn_at' is not null and a.before ->> 'withdrawn_at' is null then 'document.withdrawn' end,
             a.actor_id, bk.about, bk.who, null, null, a.after ->> 'title', null, null, docs.booking_id,
             (a.after ->> 'generated_from_dossier_id')::uuid
        from lg a join docs on docs.id = a.record_id left join bk on bk.id = docs.booking_id
       where a.table_name = 'documents' and a.action in ('insert', 'update')
      union all
      -- A signature is not in the audit log: it is its own record, which never changes (DATABASE 7.2).
      select 'sig:' || s.id::text, s.signed_at, 'document.signed', null, sr.signer_profile_id, s.signer_name,
             null, null, x.title, null, null, x.booking_id, x.generated_from_dossier_id
        from signatures s
        join signature_requests sr on sr.id = s.signature_request_id
        join documents x on x.id = sr.document_id
       where x.id in (select id from docs)),
    events as (
      -- One transaction gives its audit rows the same moment: within it the audit id says what came first,
      -- as a number (999 before 1000), with .1 for the second event of one row. A signature sorts below.
      select e.*, case split_part(e.kind, '.', 1) when 'answer' then 'dossier' else split_part(e.kind, '.', 1) end as grp,
             case when e.id like 'sig:%' then -1 else e.id::numeric end as seq
        from ev e where e.kind is not null),
    selected as (
      select e.* from events e
       where (v_person is null or e.actor = v_person or e.about = v_person)
         and (v_group is null or e.grp = v_group)
         and (v_from is null or (e.at at time zone 'Europe/Amsterdam')::date >= v_from)
         and (v_to is null or (e.at at time zone 'Europe/Amsterdam')::date <= v_to)
         and (v_before_at is null or e.at < v_before_at
              or (e.at = v_before_at and (e.seq < v_before_seq
                  or (e.seq = v_before_seq and e.id collate "C" < coalesce(v_before_id, '') collate "C"))))),
    page as (
      select s.*, row_number() over (order by s.at desc, s.seq desc, s.id collate "C" desc) as n
        from selected s order by s.at desc, s.seq desc, s.id collate "C" desc limit 51)
    select jsonb_build_object(
      'rows', (select coalesce(jsonb_agg(jsonb_build_object(
                 'id', g.id, 'at', g.at, 'kind', g.kind, 'group', g.grp,
                 'actor', nullif(person_name(g.actor), ''), 'name', g.who,
                 'role', g.role, 'certificate', g.certificate, 'document', g.document, 'reason', g.reason,
                 'fields', coalesce((select jsonb_agg(c ->> 'field') from jsonb_array_elements(g.changes) c), '[]'::jsonb),
                 'changes', coalesce(g.changes, '[]'::jsonb),
                 'bookingId', g.booking_id, 'dossierId', g.dossier_id) order by g.n), '[]'::jsonb)
                 from page g where g.n <= 50),
      'next', (select jsonb_build_object('at', g.at, 'id', g.id) from page g
                where g.n = 50 and exists (select 1 from page x where x.n = 51)),
      'people', (select coalesce(jsonb_agg(jsonb_build_object('id', x.pid, 'name', x.pname) order by x.pname, x.pid), '[]'::jsonb)
                   from (select distinct y.pid, nullif(person_name(y.pid), '') as pname
                           from (select actor as pid from events union select about from events) y
                          where y.pid is not null) x
                  where x.pname is not null)));
end $$;
revoke execute on function project_history(uuid, jsonb, jsonb) from public, anon;
grant execute on function project_history(uuid, jsonb, jsonb) to authenticated;

-- ------------------------------------------------------------------ archiving
-- Archiveren of one job, with an answer: ok, not_allowed, not_found or not_archivable. The rules are those of
-- 0002: whoever manages the job, and only a job that was declined, cancelled or is over.
drop function if exists archive_booking(uuid);
create function archive_booking(target_booking uuid)
returns text language plpgsql security definer set search_path = public as $$
declare
  b bookings;
begin
  select * into b from bookings where id = target_booking for update;
  if b.id is null then return 'not_found'; end if;
  if not manages_booking(b.id) then return 'not_allowed'; end if;
  if not (b.state in ('declined', 'cancelled') or b.ends_on < current_date) then return 'not_archivable'; end if;
  update bookings set archived_at = now() where id = b.id and archived_at is null;
  return 'ok';
end $$;
revoke execute on function archive_booking(uuid) from public, anon;
grant execute on function archive_booking(uuid) to authenticated;

-- Archive a project or take it out again (E4), as in 0038, now with its jobs: archiving gives every job that
-- is not archived yet the same moment; taking it out clears exactly those again, so a job archived on its own
-- before stays archived. Every job qualifies: archiving waits for running jobs.
create or replace function set_project_archived(p_project uuid, p_archived boolean)
returns text language plpgsql security definer set search_path = public as $$
declare
  v_was timestamptz;
  v_now timestamptz := now();
begin
  if not exists (select 1 from projects where id = p_project) then return 'not_found'; end if;
  if not can_manage_project(p_project) then return 'not_allowed'; end if;
  if p_archived and exists (
       select 1 from bookings b
        where b.project_id = p_project
          and (b.state = 'sent' or (b.state = 'accepted' and b.ends_on >= current_date))) then
    return 'busy';
  end if;
  select archived_at into v_was from projects where id = p_project for update;
  update projects
     set archived_at = case when p_archived then coalesce(archived_at, v_now) end, updated_at = now()
   where id = p_project;
  if p_archived and v_was is null then
    -- Only the project's own jobs: a sub-booking in a chain belongs to the main contractor (0056).
    update bookings b set archived_at = v_now from projects p
     where p.id = p_project and b.project_id = p.id and b.hiring_org_id = p.org_id and b.archived_at is null;
  elsif not p_archived and v_was is not null then
    update bookings b set archived_at = null from projects p
     where p.id = p_project and b.project_id = p.id and b.hiring_org_id = p.org_id and b.archived_at = v_was;
  end if;
  return 'ok';
end $$;

-- E4.1 Mensen, as in 0046. An archived project still shows its people: a job is only hidden when it was
-- archived on its own and the project was not. Only the project's own roles and jobs: the company at the
-- top reads a chain only through chain_for_booking (0056), never the main contractor's people.
create or replace function project_people(p_project uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  p projects;
  me uuid := auth.uid();
begin
  select * into p from projects where id = p_project;
  if p.id is null or not can_manage_bookings_as(me, p.org_id, p.id) then return null; end if;
  return jsonb_build_object(
    'viewer', project_viewer(p.org_id),
    'roles', (select coalesce(jsonb_agg(jsonb_build_object(
                'id', r.id, 'name', r.name, 'headcount', r.headcount, 'startsOn', r.starts_on, 'endsOn', r.ends_on,
                'hired', (select count(*) from booking_roles br join bookings b on b.id = br.booking_id
                           where br.project_role_id = r.id and b.state in ('sent', 'accepted') and b.hiring_org_id = p.org_id))
              order by r.starts_on, r.name), '[]')
                from project_roles r where r.project_id = p.id and r.hiring_org_id = p.org_id and r.archived_at is null),
    'people', (select coalesce(jsonb_agg(jsonb_build_object(
                 'id', b.id,
                 'personName', coalesce(nullif(person_name(b.worker_profile_id), ''), b.invite_name, b.invite_email),
                 'businessName', case when b.worker_org_id is not null then org_display_name(b.worker_org_id) end,
                 'roleIds', (select coalesce(jsonb_agg(br.project_role_id order by r.starts_on, r.name), '[]')
                               from booking_roles br join project_roles r on r.id = br.project_role_id
                              where br.booking_id = b.id),
                 'startsOn', b.starts_on,
                 'endsOn', b.ends_on,
                 'invitedAt', b.invited_at,
                 'remindedToday', booking_reminded_today(b),
                 'step', booking_step_inputs(b.id),
                 'missing', case when b.state = 'accepted'
                                   or exists (select 1 from connections c where c.id = b.connection_id and c.shares_passport)
                                 then booking_missing_names(b.id) end,
                 'cancelledAt', b.cancelled_at,
                 'cancelledBySide', b.cancelled_by_side,
                 'cancelReason', b.cancel_reason,
                 'declineReason', b.decline_reason,
                 'messages', (select count(*) from booking_messages m where m.booking_id = b.id))
               order by b.created_at), '[]')
                 from bookings b where b.project_id = p.id and b.hiring_org_id = p.org_id
                                   and (b.archived_at is null or p.archived_at is not null)));
end $$;
revoke execute on function project_people(uuid) from public, anon;
grant execute on function project_people(uuid) to authenticated;

-- F3 and F4, as in 0046. A job the company archived stays in Mijn klussen: it is still his job.
create or replace function my_jobs(p_org uuid)
returns jsonb language sql stable security definer set search_path = public, auth as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', b.id,
           'projectName', p.name,
           'orgName', org_display_name(b.hiring_org_id),
           'city', p.city,
           'countryCode', b.work_country_code,
           'startsOn', b.starts_on,
           'endsOn', b.ends_on,
           'roles', (select coalesce(jsonb_agg(pr.name order by pr.name), '[]')
                       from booking_roles br join project_roles pr on pr.id = br.project_role_id where br.booking_id = b.id),
           'step', booking_step_inputs(b.id),
           'responseDeadline', b.response_deadline,
           'past', b.ends_on < current_date)
         order by b.starts_on), '[]')
    from bookings b join projects p on p.id = b.project_id
   where b.state <> 'draft'
     and exists (select 1 from org_members m join organizations o on o.id = m.org_id
                  where m.org_id = p_org and m.profile_id = auth.uid() and m.is_active and m.role = 'owner'
                    and o.kind = 'sole_trader')
     and (b.worker_org_id = p_org
          or (b.worker_org_id is null and (b.worker_profile_id = auth.uid()
               or (b.worker_profile_id is null
                   and lower(b.invite_email) = (select lower(u.email) from auth.users u where u.id = auth.uid())))))
$$;

-- ------------------------------------------------------------------ the export in the background
-- Who may fetch the last export of the dossiers (E7 4, dossier.export): owner or planner of the company, which
-- includes the sole trader who hires in his own company. For export-dossier only.
create or replace function export_allowed_as(p_actor uuid, p_org uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from org_members m
                  where m.org_id = p_org and m.profile_id = p_actor and m.is_active and m.role in ('owner', 'planner'))
$$;
revoke execute on function export_allowed_as(uuid, uuid) from public, anon, authenticated;
grant execute on function export_allowed_as(uuid, uuid) to service_role;

-- A large export is ready (E7 5): a notification, and the address and name for the mail export.ready. Null,
-- and nothing written, for whoever is no longer a member of the company.
create or replace function export_ready_as(p_actor uuid, p_org uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from org_members m where m.org_id = p_org and m.profile_id = p_actor and m.is_active) then
    return null;
  end if;
  insert into notifications (profile_id, org_id, kind) values (p_actor, p_org, 'export_ready');
  return jsonb_build_object('email', (select lower(pr.email) from profiles pr where pr.id = p_actor),
                            'name', person_name(p_actor));
end $$;
revoke execute on function export_ready_as(uuid, uuid) from public, anon, authenticated;
grant execute on function export_ready_as(uuid, uuid) to service_role;
