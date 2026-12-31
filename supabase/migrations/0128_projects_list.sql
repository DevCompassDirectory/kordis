-- 0128 Projecten (O.44, E2 3).
-- 1. start_items (0058) and start_figures (0087) are gone: the Startpunt reads start_tasks and start_overview (0126).
-- 2. planning_confirmable holds the rule of Planning bevestigen; start_tasks and project_places both call it.
-- 3. project_places gives per project, besides the places, what a row of the list shows: the shifts and the days,
--    how many names wait for a choice, whether the planning can be confirmed, and the contact on location. The names
--    and the planning to confirm count as on the Startpunt (start_names, start_tasks 'plan'), so both pages say the same.
-- Never a price and never an outcome.

drop function start_items(uuid, text);
drop function start_figures(uuid);

-- 2. Planning bevestigen, one rule for the Startpunt and Projecten: every place ahead is filled, the client said yes,
--    and there is something to confirm. Who waits on his dossier does not count: confirming changes nothing for him (0109).
create function planning_confirmable(p_project uuid, p_needed bigint, p_placed bigint)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(p_needed > 0 and p_placed = p_needed and p.client_confirmed_at is not null and planning_open(p.id)
                  and (p.planning_confirmed_at is null
                       or exists (select 1 from shift_assignments a join shifts s on s.id = a.shift_id and s.removed_at is null
                                   where s.project_id = p.id and s.day >= (now() at time zone 'Europe/Amsterdam')::date
                                     and a.confirmed_at is null and assignment_occupies(a) and not assignment_waits_dossier(a))),
                  false)
    from projects p where p.id = p_project
$$;
revoke execute on function planning_confirmable(uuid, bigint, bigint) from public, anon, authenticated;

-- 3. start_tasks as in 0127, with the rule of Planning bevestigen from planning_confirmable.
create or replace function start_tasks(p_org uuid, p_group text)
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
       where planning_confirmable(pj.id, pj.needed, pj.placed)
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
            from (select false as supplier,
                         exists (select 1 from inquiry_items it join shifts s on s.id = it.shift_id
                                  where it.inquiry_id = i.id and it.id <> all (rc.skipped_items)
                                    and s.removed_at is null and s.day >= v_today
                                    and not exists (select 1 from inquiry_responses r where r.inquiry_item_id = it.id
                                                      and r.recipient_id = rc.id and r.outcome is distinct from 'lapsed')) as waits
                    from inquiries i join inquiry_recipients rc on rc.inquiry_id = i.id and rc.removed_at is null and rc.sent_at is not null
                   where i.project_id = p.id and i.state = 'sent'
                  union all
                  select true, exists (select 1 from crew_request_slots sl where sl.crew_request_id = r.id and sl.state = 'open')
                    from crew_requests r where v_manager and r.project_id = p.id and r.state not in ('declined', 'cancelled')) z) q on q.waiting > 0) x;
  end if;

  return jsonb_build_object('rows', v_rows);
end $$;

-- 4. project_places, with open_ahead: the open places from today, as the Startpunt counts them (0127).
drop function project_places(uuid);
create function project_places(p_org uuid)
returns table (project_id uuid, total integer, filled integer, firm integer, shifts integer, days integer,
               to_choose integer, can_confirm boolean, open_ahead integer, contact jsonb)
language sql stable security definer set search_path = public as $$
  with place as materialized (
    select p.id as project_id, s.day, sn.headcount::integer as needed,
           least(sn.headcount, a.filled)::integer as placed, least(sn.headcount, a.firm)::integer as firm
      from projects p
      join shifts s on s.project_id = p.id and s.removed_at is null
      join shift_needs sn on sn.shift_id = s.id
      cross join lateral (
        select count(*) as filled, count(*) filter (where x.confirmed_at is not null) as firm
          from shift_assignments x
         where x.shift_id = s.id and x.project_role_id = sn.project_role_id
           and assignment_state(x) in ('employee', 'accepted', 'awaiting_times', 'crew', 'crew_change')
           and (x.kind <> 'crew' or x.chosen_at is not null)) a
     where p.org_id = p_org and can_manage_project(p.id)),
  sums as (
    select x.project_id, sum(x.needed) as total, sum(x.placed) as filled, sum(x.firm) as firm,
           sum(x.needed) filter (where x.day >= (now() at time zone 'Europe/Amsterdam')::date) as needed_ahead,
           sum(x.placed) filter (where x.day >= (now() at time zone 'Europe/Amsterdam')::date) as placed_ahead
      from place x group by x.project_id),
  -- Only owner and planner choose (start_tasks 'plan').
  names as (
    select n.project_id, count(distinct n.person) as total
      from start_names(p_org, auth.uid()) n
     where has_org_role(p_org, array['owner', 'planner']::org_role[])
     group by n.project_id)
  select p.id,
         coalesce(t.total, 0)::integer, coalesce(t.filled, 0)::integer, coalesce(t.firm, 0)::integer,
         (select count(*) from shifts s where s.project_id = p.id and s.removed_at is null)::integer,
         (select count(distinct s.day) from shifts s where s.project_id = p.id and s.removed_at is null)::integer,
         coalesce(nm.total, 0)::integer,
         planning_confirmable(p.id, t.needed_ahead, t.placed_ahead),
         coalesce(t.needed_ahead - t.placed_ahead, 0)::integer,
         project_contact(p)
    from projects p
    left join sums t on t.project_id = p.id
    left join names nm on nm.project_id = p.id
   where p.org_id = p_org and can_manage_project(p.id)
$$;
revoke execute on function project_places(uuid) from public, anon;
grant execute on function project_places(uuid) to authenticated;
