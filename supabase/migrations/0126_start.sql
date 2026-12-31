-- 0126 The Startpunt on asking, planning and dossiers (OMBOUWPLAN O.43; E1; ARCHITECTUUR 3.188).
--
-- 1. start_places: every place of the running and coming projects someone may see, with who stands on it.
-- 2. start_names: who said yes, or came from a supplier, for a place that is still open and waits for a choice.
-- 3. start_tasks in five groups: plan, doc, sign, exp and other. Each row is something to do, and the page puts the
--    button to it. Gone: the week, the inquiries of before 0102 and an invitation without an answer.
-- 4. start_overview with the options, whose turn the dossiers are, thirteen weeks and what the band says.
-- Never a price and never an outcome.
--
-- start_tasks and start_overview are new names: start_items (0058) and start_figures (0087) stay as they are, because
-- the live app reads them until the new Startpunt goes live. This migration only adds. They go in the step after that.

-- ------------------------------------------------------------------ 1. the places
create function start_places(p_org uuid, p_actor uuid)
returns table (project_id uuid, shift_id uuid, role_id uuid, day date, needed integer, placed integer, firm integer)
language sql stable security definer set search_path = public as $$
  select p.id, s.id, sn.project_role_id, s.day, sn.headcount::integer,
         least(sn.headcount, a.filled)::integer, least(sn.headcount, a.firm)::integer
    from projects p
    join shifts s on s.project_id = p.id and s.removed_at is null
    join shift_needs sn on sn.shift_id = s.id
    cross join lateral (
      select count(*) as filled, count(*) filter (where x.confirmed_at is not null) as firm
        from shift_assignments x
       where x.shift_id = s.id and x.project_role_id = sn.project_role_id
         and assignment_state(x) in ('employee', 'accepted', 'awaiting_times', 'crew', 'crew_change')
         and (x.kind <> 'crew' or x.chosen_at is not null)) a
   where p.org_id = p_org and p.archived_at is null and p.ends_on >= (now() at time zone 'Europe/Amsterdam')::date
     and can_manage_bookings_as(p_actor, p_org, p.id)
$$;
revoke execute on function start_places(uuid, uuid) from public, anon, authenticated;

-- ------------------------------------------------------------------ 2. the names to choose from
-- One row per name and place. person is the same for one person on several shifts. A yes with other terms than the
-- standing agreement waits for an answer first (0120) and does not count.
create function start_names(p_org uuid, p_actor uuid)
returns table (project_id uuid, person uuid, recipient_id uuid, supplier_org_id uuid, day date, valid_until date)
language sql stable security definer set search_path = public as $$
  with open_place as (
    select * from start_places(p_org, p_actor) x
     where x.placed < x.needed and x.day >= (now() at time zone 'Europe/Amsterdam')::date)
  select o.project_id, c.worker_profile_id, rc.id, null::uuid, o.day, r.valid_until
    from open_place o
    join inquiry_items it on it.shift_id = o.shift_id and it.project_role_id = o.role_id
    join inquiries i on i.id = it.inquiry_id and i.state = 'sent'
    join inquiry_responses r on r.inquiry_item_id = it.id and r.answer = 'yes' and r.outcome is null
                            and r.valid_until >= current_date and r.terms_decision is distinct from 'pending'
    join inquiry_recipients rc on rc.id = r.recipient_id and rc.removed_at is null
    join connections c on c.id = rc.connection_id
  union all
  select o.project_id, crew_slot_profile(sl.id), null, q.supplier_org_id, o.day, null
    from open_place o
    join shift_assignments a on a.shift_id = o.shift_id and a.project_role_id = o.role_id and a.kind = 'crew' and a.chosen_at is null
    join crew_request_slots sl on sl.id = a.crew_request_slot_id
    join crew_requests q on q.id = sl.crew_request_id
   where assignment_state(a) in ('crew', 'crew_change')
$$;
revoke execute on function start_names(uuid, uuid) from public, anon, authenticated;

-- ------------------------------------------------------------------ 3. Wat op je wacht
-- One call per group, so a slow group does not hold up the page (E1 6). The nearest first shift first. Owner and
-- planner see the company; a project lead only his own projects, and nothing only a planner can do: choosing,
-- answering other terms and locking. An employee only what he signs. A sole trader starts on his passport: null.
create function start_tasks(p_org uuid, p_group text)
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
  if v_role is null or p_group is null or p_group not in ('plan', 'doc', 'sign', 'exp', 'other') then
    return null;
  end if;
  v_manager := v_role in ('owner', 'planner');
  v_viewer := case when v_manager then 'manager' else 'project_lead' end;
  if p_group <> 'sign' and v_role not in ('owner', 'planner', 'project_lead') then
    return jsonb_build_object('rows', '[]'::jsonb);
  end if;

  if p_group = 'plan' then
    with place as materialized (select * from start_places(p_org, me)),
    pj as (
      select p.id, p.name, p.client_confirmed_at, p.planning_confirmed_at, min(x.day) as first_day,
             sum(x.needed) as needed, sum(x.placed) as placed
        from place x join projects p on p.id = x.project_id
       -- A place that stayed empty on a day gone by asks for nothing any more.
       where x.day >= v_today group by p.id),
    names as (select n.project_id, count(distinct n.person) as total,
                     count(distinct n.person) filter (where n.supplier_org_id is not null) as crew,
                     count(distinct n.supplier_org_id) as suppliers, (array_agg(n.supplier_org_id) filter (where n.supplier_org_id is not null))[1] as supplier
                from start_names(p_org, me) n group by n.project_id)
    select coalesce(jsonb_agg(x.r order by x.s1 nulls last, x.s2, x.s3), '[]'::jsonb) into v_rows from (
      -- Names to choose from, for the places still open. Only owner and planner choose.
      select jsonb_build_object('kind', 'choose', 'projectId', pj.id, 'projectName', pj.name, 'startsOn', pj.first_day,
               'count', n.total, 'crew', n.crew, 'supplierName', case when n.suppliers = 1 then org_display_name(n.supplier) end) r,
             pj.first_day s1, 1 s2, pj.name s3
        from pj join names n on n.project_id = pj.id
       where v_manager and planning_open(pj.id)
      union all
      -- Every place is filled and the client said yes: the planning can be confirmed. Who waits on his dossier does
      -- not count: confirming would change nothing for him (0109).
      select jsonb_build_object('kind', 'confirmPlanning', 'projectId', pj.id, 'projectName', pj.name, 'startsOn', pj.first_day,
               'count', pj.needed),
             pj.first_day, 2, pj.name
        from pj
       where pj.placed = pj.needed and pj.client_confirmed_at is not null and planning_open(pj.id)
         and (pj.planning_confirmed_at is null
              or exists (select 1 from shift_assignments a join shifts s on s.id = a.shift_id and s.removed_at is null
                          where s.project_id = pj.id and s.day >= v_today and a.confirmed_at is null and assignment_occupies(a)
                            and not assignment_waits_dossier(a)))
      union all
      -- A yes with other terms than the standing agreement: Akkoord or Niet akkoord in Uitvragen (0120).
      select jsonb_build_object('kind', 'otherTerms', 'recipientId', rc.id, 'projectId', p.id, 'projectName', p.name,
               'name', person_name(c.worker_profile_id), 'startsOn', min(it.starts_on)),
             min(it.starts_on), 3, person_name(c.worker_profile_id)
        from inquiry_responses r
        join inquiry_items it on it.id = r.inquiry_item_id
        join inquiries i on i.id = it.inquiry_id and i.state = 'sent' and i.org_id = p_org
        join projects p on p.id = i.project_id and p.archived_at is null
        join inquiry_recipients rc on rc.id = r.recipient_id and rc.removed_at is null
        join connections c on c.id = rc.connection_id
       where v_manager and r.terms_decision = 'pending' and r.outcome is null and r.valid_until >= current_date
       group by rc.id, p.id, c.worker_profile_id
      union all
      -- Other terms the person proposed on a job of its own (E6): the company answers.
      select jsonb_build_object('kind', 'proposal', 'bookingId', b.id, 'projectId', p.id, 'projectName', p.name,
               'name', booking_person_name(b), 'startsOn', b.starts_on),
             b.starts_on, 4, booking_person_name(b)
        from bookings b join projects p on p.id = b.project_id
       where b.hiring_org_id = p_org and b.state in ('sent', 'accepted') and b.archived_at is null and p.archived_at is null
         and can_manage_bookings_as(me, p_org, b.project_id) and booking_proposal_side(b.id) = 'worker') x;

  elsif p_group = 'doc' then
    -- To complete, or for owner and planner to lock: everyone you work with directly. dossierId is null when there is
    -- no dossier yet.
    select coalesce(jsonb_agg(jsonb_build_object(
             'kind', case x.step when 'you_lock' then 'lock' else 'complete' end, 'bookingId', x.id,
             'dossierId', (select d.id from dossiers d where d.booking_id = x.id and d.state <> 'withdrawn' limit 1),
             'projectId', x.project_id, 'projectName', x.project_name, 'name', x.who, 'startsOn', x.starts_on,
             'roles', (select string_agg(pr.name, ', ' order by pr.name) from booking_roles br
                         join project_roles pr on pr.id = br.project_role_id where br.booking_id = x.id))
             order by x.starts_on, x.who), '[]'::jsonb) into v_rows
      from (select b.id, b.project_id, b.starts_on, p.name as project_name, booking_person_name(b) as who,
                   booking_person_step(b.id, v_viewer) as step
              from bookings b join projects p on p.id = b.project_id
             where b.hiring_org_id = p_org and b.state = 'accepted' and b.archived_at is null and p.archived_at is null
               and can_manage_bookings_as(me, p_org, b.project_id)) x
     where x.step in ('you_complete', 'you_lock');

  elsif p_group = 'sign' then
    -- What waits for my own signature in this company, as G2 Te tekenen has it (my_signing), and a standing agreement
    -- the other side changed: Akkoord en tekenen on his page.
    select coalesce(jsonb_agg(x.r order by x.s1 nulls last, x.s2, x.s3), '[]'::jsonb) into v_rows from (
      select jsonb_build_object('kind', 'sign', 'requestId', sr.id, 'documentKind', d.kind, 'document', d.title,
               'name', case d.kind
                 when 'agreement' then case when b.hiring_org_id = p_org then booking_person_name(b) else org_display_name(b.hiring_org_id) end
                 when 'standing_agreement' then (select coalesce(nullif(person_name(c.worker_profile_id), ''), c.invite_name, c.invite_email)
                    from standing_agreements s join connections c on c.id = s.connection_id where s.id = d.standing_agreement_id) end,
               'projectName', coalesce(bp.name, dp.name), 'startsOn', coalesce(b.starts_on, dp.starts_on)) r,
             coalesce(b.starts_on, dp.starts_on) s1, coalesce(sr.sent_at, sr.created_at) s2, sr.id::text s3
        from signature_requests sr
        join documents d on d.id = sr.document_id
        left join bookings b on b.id = d.booking_id
        left join projects bp on bp.id = b.project_id
        left join projects dp on dp.id = d.project_id
       where sr.signer_profile_id = me and signing_party_org(sr, d) = p_org
         and signing_status(sr, d) = 'awaiting_signature'
      union all
      select jsonb_build_object('kind', 'agreement', 'connectionId', c.id,
               'name', coalesce(nullif(person_name(c.worker_profile_id), ''), c.invite_name, c.invite_email)),
             null::date, max(tp.created_at), c.id::text
        from terms_proposals tp
        join standing_agreements s on s.id = tp.standing_agreement_id
        join connections c on c.id = s.connection_id
       where v_manager and c.hiring_org_id = p_org and c.state = 'active'
         and tp.state = 'open' and tp.side = 'worker' and s.state = 'proposed'
       group by c.id) x;

  elsif p_group = 'exp' then
    with base as (
      select b.id, b.project_id, b.starts_on, b.ends_on, b.state, b.worker_profile_id, pj.name as project_name,
             booking_person_name(b) as who
        from bookings b join projects pj on pj.id = b.project_id
       where b.hiring_org_id = p_org and b.state in ('sent', 'accepted') and b.archived_at is null
         and pj.archived_at is null and can_manage_bookings_as(me, p_org, b.project_id))
    select coalesce(jsonb_agg(x.r order by x.s0, x.s1 nulls last, x.s2 nulls last, x.s3), '[]'::jsonb) into v_rows from (
      -- A yes that holds for today and the next three days at most, while his place is still open.
      select jsonb_build_object('kind', 'holdExpiring', 'recipientId', n.recipient_id, 'projectId', p.id, 'projectName', p.name,
               'name', person_name(n.person), 'date', min(n.valid_until), 'startsOn', min(n.day),
               'days', to_jsonb(array_agg(distinct n.day))) r,
             1 s0, min(n.valid_until) s1, min(n.day)::timestamptz s2, person_name(n.person) s3
        from start_names(p_org, me) n join projects p on p.id = n.project_id
       where v_manager and n.recipient_id is not null and n.valid_until <= v_today + 3 and planning_open(p.id)
       group by n.recipient_id, n.person, p.id
      union all
      -- A certificate a role of the job asks for, of someone on a running or coming job: the best one he has of
      -- that kind ends within thirty days. Never the file.
      select jsonb_build_object('kind', 'certificate', 'bookingId', base.id, 'projectId', base.project_id,
               'projectName', base.project_name, 'name', base.who, 'certificate', t(ct.name),
               'date', c.valid_until, 'startsOn', base.starts_on) r,
             2 s0, base.starts_on s1, c.valid_until::timestamptz s2, base.who s3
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
             2, base.starts_on, i.valid_until::timestamptz, base.who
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
             2, base.starts_on, ci.due_on::timestamptz, base.who
        from base
        join booking_country_items ci on ci.booking_id = base.id
        join country_rules cr on cr.id = ci.country_rule_id
       where ci.state = 'to_submit' and ci.due_on >= v_today and ci.due_on < v_today + 30) x;

  else
    with place as materialized (select * from start_places(p_org, me))
    select coalesce(jsonb_agg(x.r order by x.s1 nulls last, x.s2 nulls last, x.s3), '[]'::jsonb) into v_rows from (
      -- The papers he still has to give: the certificates his roles ask for, and his intake.
      select jsonb_build_object('kind', 'waitDocs', 'bookingId', w.id, 'projectId', w.project_id, 'projectName', w.project_name,
               'name', w.who, 'startsOn', w.starts_on, 'missing', w.certificates + case when w.intake then 0 else 1 end,
               'total', 1 + (select count(distinct prc.type_key) from booking_roles br
                               join project_role_certificates prc on prc.project_role_id = br.project_role_id
                              where br.booking_id = w.id and prc.type_key <> 'other')) r,
             w.starts_on s1, null::timestamptz s2, w.who s3
        from (select b.id, b.project_id, b.starts_on, p.name as project_name, booking_person_name(b) as who,
                     (f.v ->> 'missing_required')::integer as certificates, (f.v ->> 'has_valid_intake')::boolean as intake
                from bookings b join projects p on p.id = b.project_id
                cross join lateral (select booking_step_inputs(b.id) as v) f
               where b.hiring_org_id = p_org and b.state = 'accepted' and b.archived_at is null and p.archived_at is null
                 and can_manage_bookings_as(me, p_org, b.project_id)
                 and booking_person_step(b.id, v_viewer) = 'waiting_worker') w
      union all
      -- Signatures that wait for someone else, asked by this company, as G2 Wacht op een ander has them (my_signing):
      -- whoever may not ask for it (a lead and a confirmation) does not see it. Reminding is on the page behind it.
      select jsonb_build_object('kind', 'noSignature', 'requestId', sr.id, 'document', d.title,
               'projectId', coalesce(bp.id, dp.id), 'projectName', coalesce(bp.name, dp.name), 'name', sr.signer_name,
               'since', coalesce(sr.sent_at, sr.created_at)),
             coalesce(b.starts_on, dp.starts_on), coalesce(sr.sent_at, sr.created_at), sr.signer_name
        from signature_requests sr
        join documents d on d.id = sr.document_id
        left join bookings b on b.id = d.booking_id
        left join projects bp on bp.id = b.project_id
        left join projects dp on dp.id = d.project_id
       where d.org_id = p_org and sr.signer_profile_id is distinct from me
         and (b.id is null or (b.hiring_org_id = p_org and b.archived_at is null))
         and coalesce(bp.archived_at, dp.archived_at) is null
         and manages_signing(me, d) and signing_status(sr, d) = 'awaiting_signature'
      union all
      -- Who was asked and has not answered, while places are open. The suppliers only for owner and planner.
      select jsonb_build_object('kind', 'askNoAnswer', 'projectId', p.id, 'projectName', p.name, 'startsOn', o.first_day,
               'people', q.people, 'suppliers', q.suppliers, 'waiting', q.waiting, 'open', o.open),
             o.first_day, null, p.name
        from (select l.project_id, sum(l.needed - l.placed) as open, min(l.day) as first_day from place l
               where l.day >= v_today and l.placed < l.needed group by l.project_id) o
        join projects p on p.id = o.project_id
        join lateral (
          select count(*) filter (where not z.supplier) as people, count(*) filter (where z.supplier) as suppliers,
                 count(*) filter (where z.waits) as waiting
            from (select false as supplier, rc.responded_at is null as waits
                    from inquiries i join inquiry_recipients rc on rc.inquiry_id = i.id and rc.removed_at is null and rc.sent_at is not null
                   where i.project_id = p.id and i.state = 'sent'
                  union all
                  select true, exists (select 1 from crew_request_slots sl where sl.crew_request_id = r.id and sl.state = 'open')
                    from crew_requests r where v_manager and r.project_id = p.id and r.state not in ('declined', 'cancelled')) z) q on q.waiting > 0) x;
  end if;

  return jsonb_build_object('rows', v_rows);
end $$;

-- ------------------------------------------------------------------ 4. the figures
-- Thirteen weeks, so the page shows six or three months without asking again.
create function start_overview(p_org uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  v_role org_role;
  v_viewer text;
  v_today date := (now() at time zone 'Europe/Amsterdam')::date;
  v_week date := date_trunc('week', (now() at time zone 'Europe/Amsterdam'))::date;
begin
  select m.role into v_role
    from org_members m join organizations o on o.id = m.org_id
   where m.org_id = p_org and m.profile_id = me and m.is_active and o.kind = 'company';
  if v_role is null or v_role not in ('owner', 'planner', 'project_lead') then
    return null;
  end if;
  v_viewer := case when v_role = 'project_lead' then 'project_lead' else 'manager' end;

  return (
    with pj as (
      select p.* from projects p
       where p.org_id = p_org and p.archived_at is null and p.ends_on >= v_today
         and can_manage_bookings_as(me, p_org, p.id)
    ),
    place as materialized (select * from start_places(p_org, me)),
    soon as (
      select x.project_id, sum(x.needed - x.placed) as open, min(x.day) as first_day
        from place x
       where x.day between v_today and v_today + 29 and x.placed < x.needed
       group by x.project_id
    ),
    -- Everyone you work with directly on such a project. Done is locked; the signature comes after it.
    dossier as materialized (
      select b.project_id, b.starts_on, booking_person_step(b.id, v_viewer) as step,
             exists (select 1 from dossiers d where d.booking_id = b.id and d.state = 'locked') as done
        from bookings b join pj on pj.id = b.project_id
       where b.hiring_org_id = p_org and b.state = 'accepted' and b.archived_at is null
    )
    select jsonb_build_object(
      'running', (select count(*) from pj),
      'runningOptions', (select count(*) from pj where pj.client_confirmed_at is null),
      'openPlaces', (select coalesce(sum(s.open), 0) from soon s),
      'openProjects', (select count(*) from soon),
      'dossiersOpen', (select count(*) from dossier d where not d.done),
      'dossiersMine', (select count(*) from dossier d where not d.done and d.step in ('you_complete', 'you_lock')),
      'dossiersFirstDay', (select min(d.starts_on) from dossier d where not d.done and d.starts_on >= v_today),
      'weeks', (select coalesce(jsonb_agg(jsonb_build_object('startsOn', w.starts_on, 'needed', w.needed, 'filled', w.placed, 'firm', w.firm)
                                          order by w.starts_on), '[]'::jsonb)
                  from (select g::date as starts_on, coalesce(sum(x.needed), 0) as needed, coalesce(sum(x.placed), 0) as placed,
                               coalesce(sum(x.firm), 0) as firm
                          from generate_series(v_week, v_week + 84, interval '7 days') g
                          left join place x on x.day between g::date and g::date + 6 group by g) w),
      'upcoming', (select coalesce(jsonb_agg(jsonb_build_object('projectId', p.id, 'name', p.name, 'startsOn', p.starts_on, 'endsOn', p.ends_on,
                             'city', p.city, 'clientConfirmedAt', p.client_confirmed_at, 'planningConfirmedAt', p.planning_confirmed_at,
                             'filled', p.placed, 'firm', p.firm, 'total', p.needed, 'dossiersDone', p.done, 'dossiersTotal', p.dossiers)
                             order by p.starts_on, p.name), '[]'::jsonb)
                     from (select pj.*, coalesce(x.placed, 0) as placed, coalesce(x.firm, 0) as firm, coalesce(x.needed, 0) as needed,
                                  (select count(*) from dossier d where d.project_id = pj.id) as dossiers,
                                  (select count(*) from dossier d where d.project_id = pj.id and d.done) as done
                             from pj left join (select l.project_id, sum(l.placed) as placed, sum(l.firm) as firm, sum(l.needed) as needed
                                                  from place l group by l.project_id) x on x.project_id = pj.id
                            order by pj.starts_on, pj.name limit 5) p),
      -- The band: the project whose open place comes first. names: who can be chosen there.
      'urgent', (select jsonb_build_object('projectId', p.id, 'name', p.name, 'open', s.open, 'firstDay', s.first_day,
                          'names', (select count(distinct n.person) from start_names(p_org, me) n where n.project_id = p.id))
                   from soon s join pj p on p.id = s.project_id
                  order by s.first_day, p.name limit 1)
    )
  );
end $$;

revoke execute on function start_tasks(uuid, text) from public, anon;
grant execute on function start_tasks(uuid, text) to authenticated;
revoke execute on function start_overview(uuid) from public, anon;
grant execute on function start_overview(uuid) to authenticated;
