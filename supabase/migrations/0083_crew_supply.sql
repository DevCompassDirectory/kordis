-- 0083 Crew-leveranciers en afspraken (BOUWPLAN P.12, ARCHITECTUUR 3.107).
--
-- 1. Crew leveren aan en uit (H4 4): set_crew_supply, owner only, with the audit row. Zelf mensen inhuren uitzetten
--    kan pas als Crew leveren uit staat (disable_hiring gives crew_on).
-- 2. Herinner bij een uitnodiging die nog openstaat (J10 4): once a day, the supplier hears it again.
-- 3. What the bell says: the last day for supplier_ending, the first day for supplier_confirmed.
-- 4. Een maand voor een afspraak afloopt (J10 5): 30 days before the last day both sides hear it once.
-- 5. What a mail of a relation or an agreement needs (crew_mail_rows): never a price or a surcharge.
-- 6. The audit of the relation and the agreement (J10 8: wie bevestigde en wanneer).
-- 7. J10 reads: whether Herinner went today, and from which side the reader looks at an agreement.

-- ------------------------------------------------------------------ 1. Crew leveren aan en uit
-- p_on true: a company, or a zzp'er with Zelf mensen inhuren, while the subscription runs. No new acceptance: the
-- verwerkersovereenkomst is there already (H4 4). p_on false: not while a request is open or a crewlid of this
-- supplier stands on a shift still to come (H4 4). Codes: not_found, needs_hiring, closed, conflict, ok.
create or replace function crew_supply_busy(p_org uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from crew_requests r
                   join crew_request_slots s on s.crew_request_id = r.id
                   join shifts sh on sh.id = s.shift_id
                  where r.supplier_org_id = p_org and r.state in ('new', 'viewed', 'assigned')
                    and s.state in ('open', 'member', 'worker') and sh.starts_at > now() and sh.removed_at is null)
      or exists (select 1 from crew_request_slots s
                   join crew_requests r on r.id = s.crew_request_id
                   join shifts sh on sh.id = s.shift_id
                  where r.supplier_org_id = p_org and s.state in ('member', 'worker')
                    and sh.starts_at > now() and sh.removed_at is null)
$$;

create or replace function set_crew_supply(p_org uuid, p_on boolean)
returns text language plpgsql security definer set search_path = public as $$
declare
  o organizations;
begin
  select o2.* into o from organizations o2 join org_members m on m.org_id = o2.id
   where o2.id = p_org and m.profile_id = auth.uid() and m.role = 'owner' and m.is_active;
  if o.id is null or p_on is null then return 'not_found'; end if;
  if o.can_supply_crew = p_on then return 'ok'; end if;
  if p_on then
    if not o.can_host_projects then return 'needs_hiring'; end if;
    if not can_hire(o.id) then return 'closed'; end if;
  elsif crew_supply_busy(o.id) then
    return 'conflict';
  end if;
  perform set_config('kordis.actor_id', auth.uid()::text, true);
  update organizations set can_supply_crew = p_on, updated_at = now() where id = o.id;
  insert into audit_log (table_name, record_id, action, actor_id, org_id, before, after)
  values ('organizations', o.id, 'update', auth.uid(), o.id,
          jsonb_build_object('can_supply_crew', o.can_supply_crew), jsonb_build_object('can_supply_crew', p_on));
  return 'ok';
end $$;

-- Zelf mensen inhuren uitzetten (H4 5) kan pas als Crew leveren uit staat: crew_on, before everything else 0019 asks.
alter function disable_hiring(uuid) rename to disable_hiring_without_crew;
create function disable_hiring(p_org uuid)
returns text language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from org_members m join organizations o on o.id = m.org_id
              where m.org_id = p_org and m.profile_id = auth.uid() and m.role = 'owner' and m.is_active
                and o.kind = 'sole_trader' and o.can_supply_crew) then
    return 'crew_on';
  end if;
  return disable_hiring_without_crew(p_org);
end $$;

-- ------------------------------------------------------------------ 2. Herinner
alter table supplier_connections add column reminded_at timestamptz;

-- Today in the Netherlands: Herinner is once a day (status.step.remindLimit), as with a job (0046).
create or replace function supplier_reminded_today(sc supplier_connections)
returns boolean language sql stable set search_path = public as $$
  select sc.reminded_at is not null
     and (sc.reminded_at at time zone 'Europe/Amsterdam')::date = (now() at time zone 'Europe/Amsterdam')::date
$$;

-- By owner or planner of the company, on an invitation to a business that works with Kordis. Its managers hear
-- supplier_added again. A mail invite has no reminder during the pilot (J10 5). Codes: not_allowed, wrong_state,
-- closed, rate_limited, ok.
create or replace function remind_supplier_invite(p_actor uuid, p_connection uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  sc supplier_connections;
  ids uuid[];
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into sc from supplier_connections where id = p_connection for update;
  if not found or not is_org_manager_as(p_actor, sc.hiring_org_id) then return jsonb_build_object('code', 'not_allowed'); end if;
  if sc.state <> 'invited' or sc.supplier_org_id is null then return jsonb_build_object('code', 'wrong_state'); end if;
  if not can_hire(sc.hiring_org_id) then return jsonb_build_object('code', 'closed'); end if;
  if supplier_reminded_today(sc) then return jsonb_build_object('code', 'rate_limited'); end if;
  update supplier_connections set reminded_at = now(), updated_at = now() where id = sc.id;
  ids := notify_many(org_managers(sc.supplier_org_id), sc.supplier_org_id, 'supplier_added', 'supplier_connections', sc.id, null);
  return jsonb_build_object('code', 'ok', 'email', sc.invite_email, 'notificationIds', to_jsonb(ids));
end $$;

-- ------------------------------------------------------------------ 3. what the bell says
-- notification.supplier.ending says "loopt af op {date}": the last day it holds, for an early end and for the
-- reminder alike. Never a day before it starts or before the day it was ended: ended from today it says today, ended
-- before it held it says its first day.
-- notification.supplier.confirmed has the first day. A line about an agreement leads to it: target.agreementId.
alter function notification_item(notifications) rename to notification_item_without_crew_dates;
create function notification_item(n notifications)
returns jsonb language sql stable security definer set search_path = public as $$
  select case when n.subject_table = 'crew_agreements' and (x ->> 'ok')::boolean
              then jsonb_set(case when n.kind in ('supplier_ending', 'supplier_confirmed')
                                  then jsonb_set(x, '{vars}', jsonb_strip_nulls((x -> 'vars') || jsonb_build_object('date',
                                         (select case when n.kind = 'supplier_ending' then greatest(crew_agreement_last_day(a), a.valid_from, a.ended_at::date) else a.valid_from end
                                            from crew_agreements a where a.id = n.subject_id))))
                                  else x end,
                             '{target}', coalesce(x -> 'target', '{}') || jsonb_build_object('agreementId', n.subject_id))
              else x end
    from (select notification_item_without_crew_dates(n) as x) s
$$;

-- ------------------------------------------------------------------ 4. een maand voor het einde
-- For send-reminders, once a day: an agreement whose last day is 30 days away or less (the days crew_agreement_word
-- says ending), while the relation is active. A window and not one day, so a run that fails, or an agreement confirmed
-- after the run or with less than a month left, still gets it the next run; the check on notifications keeps it to once. Not when a confirmed agreement takes over the day after, and not for one
-- that never held. Every manager on both sides hears it once per agreement: whoever heard of an early end already
-- does not hear it again. reminder_day marks the ones send-reminders mails itself (pending_crew_mails).
create or replace function crew_agreements_ending()
returns uuid[] language plpgsql security definer set search_path = public as $$
declare
  r record;
  made uuid[];
  ids uuid[] := '{}';
begin
  for r in select a.id, sc.hiring_org_id, sc.supplier_org_id
             from crew_agreements a join supplier_connections sc on sc.id = a.supplier_connection_id
            where a.state = 'confirmed' and sc.state = 'active' and sc.supplier_org_id is not null
              and (a.ended_from is null or a.ended_from > a.valid_from)
              and crew_agreement_last_day(a) between current_date and current_date + 30
              and not exists (select 1 from crew_agreements x
                               where x.supplier_connection_id = a.supplier_connection_id and x.id <> a.id
                                 and x.state = 'confirmed' and x.valid_from = crew_agreement_last_day(a) + 1
                                 and (x.ended_from is null or x.ended_from > x.valid_from)) loop
    with who as (
      select unnest(org_managers(r.hiring_org_id)) as profile_id, r.hiring_org_id as org_id
      union all
      select unnest(org_managers(r.supplier_org_id)), r.supplier_org_id
    ), ins as (
      insert into notifications (profile_id, org_id, kind, subject_table, subject_id, reminder_day)
      select w.profile_id, w.org_id, 'supplier_ending', 'crew_agreements', r.id, current_date
        from who w
       where not exists (select 1 from notifications n
                          where n.profile_id = w.profile_id and n.kind = 'supplier_ending' and n.subject_id = r.id)
      on conflict do nothing returning id
    )
    select coalesce(array_agg(id), '{}') into made from ins;
    ids := ids || made;
  end loop;
  return ids;
end $$;

-- ------------------------------------------------------------------ 5. the mails
-- The reminders crew_agreements_ending made and send-reminders did not mail yet, at most two days old. What an edge
-- function makes, it mails itself.
create or replace function pending_crew_mails()
returns uuid[] language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(n.id order by n.created_at), '{}')
    from notifications n
   where n.kind = 'supplier_ending' and n.reminder_day is not null and n.emailed_at is null
     and n.created_at > now() - interval '2 days'
$$;

-- Per notification of a relation or an agreement what its mail says (TEKSTEN-MAILS 8): the address, which side
-- it is for and in which group (Crew leveren for the supplier, Planning for the company, MAILS 8), the name of the
-- other business, who did it, and the date: the first day of a confirmed agreement, the last day of one that
-- ends. Never a price, a surcharge or a note.
create or replace function crew_mail_rows(p_ids uuid[])
returns table (
  notification_id uuid, kind text, to_email text, audience text, "group" text, org_name text,
  actor_name text, date date, supplier_connection_id uuid, agreement_id uuid
)
language sql stable security definer set search_path = public as $$
  select n.id, n.kind, pr.email,
         case when notification_supplier_side(n) then 'supplier' else 'hiring' end,
         notification_group_of(n),
         case when notification_supplier_side(n) then org_display_name(sc.hiring_org_id)
              else coalesce(org_display_name(sc.supplier_org_id), sc.invite_name) end,
         case n.kind
           when 'supplier_added' then person_name(sc.created_by)
           when 'supplier_accepted' then person_name(sc.accepted_by)
           when 'supplier_proposed' then (select person_name(p.proposed_by) from crew_agreement_proposals p where p.id = n.detail_id)
           when 'supplier_countered' then (select person_name(p.proposed_by) from crew_agreement_proposals p where p.id = n.detail_id)
           when 'supplier_confirmed' then person_name(ca.confirmed_by)
           when 'supplier_ending' then case when n.reminder_day is null then person_name(ca.ended_by) end
         end,
         case n.kind when 'supplier_confirmed' then ca.valid_from
                     when 'supplier_ending' then greatest(crew_agreement_last_day(ca), ca.valid_from, ca.ended_at::date) end,
         sc.id, ca.id
    from notifications n
    join profiles pr on pr.id = n.profile_id and pr.deleted_at is null
    left join crew_agreements ca on n.subject_table = 'crew_agreements' and ca.id = n.subject_id
    join supplier_connections sc
      on sc.id = case when n.subject_table = 'crew_agreements' then ca.supplier_connection_id else n.subject_id end
   where n.id = any (coalesce(p_ids, '{}'))
     and n.kind like 'supplier\_%' and n.subject_table in ('supplier_connections', 'crew_agreements')
   order by pr.email, n.created_at, n.id
$$;
-- Marking a mail as sent: reminder_emailed (0064), as Planning does.

-- ------------------------------------------------------------------ 6. audit
-- The relation and the agreement are in the audit of the company that hires.
alter function audit_org_id(text, jsonb) rename to audit_org_id_before_crew;
create function audit_org_id(tbl text, rec jsonb)
returns uuid language sql stable security definer set search_path = public as $$
  select case
    when tbl = 'supplier_connections' then (rec ->> 'hiring_org_id')::uuid
    when tbl = 'crew_agreements' then
      (select sc.hiring_org_id from supplier_connections sc where sc.id = (rec ->> 'supplier_connection_id')::uuid)
    else audit_org_id_before_crew(tbl, rec)
  end
$$;

create trigger audit_supplier_connections after insert or update or delete on supplier_connections
  for each row execute function write_audit();
create trigger audit_crew_agreements after insert or update or delete on crew_agreements
  for each row execute function write_audit();

-- ------------------------------------------------------------------ 7. what J10 reads
-- The list: whether Herinner already went today, on the side of the company.
alter function supplier_overview(uuid) rename to supplier_overview_without_reminder;
create function supplier_overview(p_org uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select case when o is null then null else (
    select coalesce(jsonb_agg(e || jsonb_build_object('remindedToday',
             e ->> 'side' = 'hiring_org'
             and coalesce((select supplier_reminded_today(sc) from supplier_connections sc where sc.id = (e ->> 'id')::uuid), false))
             order by i), '[]'::jsonb)
      from jsonb_array_elements(o) with ordinality t(e, i)) end
    from (select supplier_overview_without_reminder(p_org) as o) x
$$;

-- The word of the agreement in a row (J10 4), as 0071 with two changes. During a proposal the row still counts the
-- roles of the agreement that holds today. An agreement ended early, once it no longer holds, is ended on the day
-- it was ended from (crewAgreements.state.ended) and not expired.
create or replace function crew_agreement_word(p_connection uuid, p_side text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  a crew_agreements;
  holds crew_agreements;
begin
  holds := crew_agreement_on(p_connection, current_date);
  select * into a from crew_agreements where supplier_connection_id = p_connection and state = 'proposed';
  if a.id is not null then
    return jsonb_build_object('id', a.id, 'word', 'proposed', 'proposedAt', a.proposed_at,
                              'ball', case when crew_agreement_turn(a.id) = p_side then 'other' else 'you' end,
                              'roles', (select count(*) from crew_agreement_rates cr where cr.agreement_id = holds.id));
  end if;
  a := holds;
  if a.id is not null then
    return jsonb_build_object('id', a.id, 'word', case when crew_agreement_last_day(a) - current_date <= 30 then 'ending' else 'confirmed' end,
                              'lastDay', crew_agreement_last_day(a),
                              'roles', (select count(*) from crew_agreement_rates cr where cr.agreement_id = a.id));
  end if;
  select * into a from crew_agreements where supplier_connection_id = p_connection and state = 'confirmed'
     and valid_from > current_date and (ended_from is null or ended_from > valid_from) order by valid_from limit 1;
  if a.id is not null then
    return jsonb_build_object('id', a.id, 'word', 'upcoming', 'validFrom', a.valid_from,
                              'roles', (select count(*) from crew_agreement_rates cr where cr.agreement_id = a.id));
  end if;
  select * into a from crew_agreements where supplier_connection_id = p_connection and state = 'confirmed'
   order by valid_from desc limit 1;
  if a.id is not null and a.ended_from is not null and a.ended_from <= a.valid_until then
    return jsonb_build_object('id', a.id, 'word', 'ended', 'endedFrom', a.ended_from, 'lastDay', crew_agreement_last_day(a));
  end if;
  if a.id is not null then
    return jsonb_build_object('id', a.id, 'word', 'expired', 'lastDay', crew_agreement_last_day(a));
  end if;
  return jsonb_build_object('word', 'none');
end $$;

-- The panel: from which side the reader looks (the buttons follow from it and from turn), the state of the
-- relation, and the name of the other business. Eerdere afspraken (J10 5) are only the ones that started before
-- this one: not one that comes after it, such as the one that holds now seen from an expired one.
alter function crew_agreement_detail(uuid) rename to crew_agreement_detail_without_side;
create function crew_agreement_detail(p_agreement uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select d || jsonb_build_object('side', v.side, 'connectionState', sc.state,
                                 'otherName', case when v.side = 'supplier' then org_display_name(sc.hiring_org_id)
                                                   else coalesce(org_display_name(sc.supplier_org_id), sc.invite_name) end,
                                 'earlier', (select coalesce(jsonb_agg(e order by e ->> 'validFrom' desc), '[]')
                                               from jsonb_array_elements(d -> 'earlier') e
                                              where (e ->> 'validFrom')::date < a.valid_from))
    from (select crew_agreement_detail_without_side(p_agreement) as d) x
    join crew_agreements a on a.id = p_agreement
    join supplier_connections sc on sc.id = a.supplier_connection_id
    cross join lateral (select supplier_side_of(auth.uid(), sc) as side) v
   where d is not null
$$;

-- ------------------------------------------------------------------ who may call what
do $$
declare
  f text;
begin
  foreach f in array array[
    'crew_supply_busy(uuid)', 'disable_hiring_without_crew(uuid)', 'supplier_reminded_today(supplier_connections)',
    'remind_supplier_invite(uuid, uuid)', 'notification_item(notifications)',
    'notification_item_without_crew_dates(notifications)', 'crew_agreements_ending()', 'pending_crew_mails()',
    'crew_mail_rows(uuid[])', 'audit_org_id(text, jsonb)', 'audit_org_id_before_crew(text, jsonb)',
    'supplier_overview_without_reminder(uuid)', 'crew_agreement_detail_without_side(uuid)'] loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
  end loop;
  -- For the edge functions and send-reminders.
  foreach f in array array[
    'remind_supplier_invite(uuid, uuid)', 'crew_agreements_ending()', 'pending_crew_mails()', 'crew_mail_rows(uuid[])'] loop
    execute format('grant execute on function %s to service_role', f);
  end loop;
  -- For the browser, with auth.uid().
  foreach f in array array['set_crew_supply(uuid, boolean)', 'disable_hiring(uuid)', 'supplier_overview(uuid)',
                           'crew_agreement_detail(uuid)'] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;
