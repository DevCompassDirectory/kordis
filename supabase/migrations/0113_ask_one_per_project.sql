-- One inquiry per project (ARCHITECTUUR 3.142, J16). Versturen in Uitvragen goes through send_or_merge_inquiry_as:
-- without an open inquiry on the project it sends the concept as before (send_project_inquiry_as); with one, the
-- concept goes into it and is gone. New places come in, a line already in it gets the higher number; someone already
-- asked is only asked the shifts that are new for him (mail.ask.changed); someone new gets his own link (mail.ask.new);
-- a supplier with a request in it gets the places in that request, another a new request in it. The message and the
-- feedback day stay those of the open inquiry.

create or replace function send_or_merge_inquiry_as(p_actor uuid, p_inquiry uuid, p_tokens jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  d inquiries;
  o inquiries;
  di inquiry_items;
  oi inquiry_items;
  new_ids uuid[] := '{}';
  nid uuid;
  ord int;
  dr record;
  orc inquiry_recipients;
  c connections;
  wanted uuid[];
  asked uuid[];
  came uuid[];
  skip uuid[];
  rid uuid;
  hash text;
  email text;
  last_day date;
  sent jsonb := '[]'::jsonb;
  changed jsonb := '[]'::jsonb;
  sup record;
  er crew_requests;
  cr jsonb;
  crews jsonb := '[]'::jsonb;
  l record;
  req uuid;
begin
  select * into d from inquiries where id = p_inquiry for update;
  if d.id is null or d.project_id is null or not manages_inquiry_of_as(p_actor, d.id) then
    return jsonb_build_object('code', 'not_found');
  end if;
  if d.state <> 'draft' then return jsonb_build_object('code', 'conflict'); end if;
  select * into o from inquiries
   where project_id = d.project_id and state = 'sent' and per_shift and id <> d.id
   order by sent_at, id limit 1 for update;
  if o.id is null then
    return send_project_inquiry_as(p_actor, p_inquiry, p_tokens) || jsonb_build_object('merged', false);
  end if;

  -- The same checks as sending.
  if not can_hire(d.org_id) then return jsonb_build_object('code', 'cannot_hire'); end if;
  if not exists (select 1 from inquiry_recipients x where x.inquiry_id = d.id)
     and not exists (select 1 from inquiry_supplier_lines s where s.inquiry_id = d.id) then
    return jsonb_build_object('code', 'invalid_input', 'field', 'who');
  end if;
  if exists (select 1 from inquiry_supplier_lines s where s.inquiry_id = d.id) then
    if not is_org_manager_as(p_actor, d.org_id) then return jsonb_build_object('code', 'not_allowed', 'field', 'suppliers'); end if;
    if exists (select 1 from inquiry_supplier_lines s join supplier_connections sc on sc.id = s.supplier_connection_id
                 join inquiry_items x on x.id = s.inquiry_item_id join shifts sh on sh.id = x.shift_id
                where s.inquiry_id = d.id
                  and (sc.state <> 'active' or not crew_supply_open(sc.supplier_org_id) or sh.removed_at is not null
                       or sh.starts_at <= now())) then
      return jsonb_build_object('code', 'invalid_input', 'field', 'suppliers');
    end if;
  end if;
  if not exists (select 1 from inquiry_items it where it.inquiry_id = d.id)
     or exists (select 1 from inquiry_items it left join shifts s on s.id = it.shift_id
                  join project_roles pr on pr.id = it.project_role_id
                 where it.inquiry_id = d.id
                   and (s.id is null or s.removed_at is not null or s.starts_at <= now() or pr.archived_at is not null)) then
    return jsonb_build_object('code', 'invalid_input', 'field', 'items');
  end if;
  if exists (select 1 from inquiry_recipients x join connections cc on cc.id = x.connection_id
              where x.inquiry_id = d.id and cc.state <> 'active') then
    return jsonb_build_object('code', 'invalid_input', 'field', 'who');
  end if;

  perform set_config('kordis.actor_id', p_actor::text, true);

  -- The lines: the line of the open inquiry for the same shift and role, or a new one in it.
  create temp table if not exists merge_items (draft_item uuid primary key, open_item uuid not null) on commit drop;
  truncate merge_items;
  select coalesce(max(sort_order), -1) + 1 into ord from inquiry_items where inquiry_id = o.id;
  for di in select * from inquiry_items where inquiry_id = d.id order by sort_order, id loop
    select * into oi from inquiry_items
     where inquiry_id = o.id and shift_id = di.shift_id and project_role_id = di.project_role_id;
    if oi.id is not null then
      if coalesce(di.slot_count, 1) > coalesce(oi.slot_count, 1) then
        update inquiry_items set slot_count = di.slot_count, places = di.slot_count where id = oi.id;
      end if;
      insert into merge_items values (di.id, oi.id);
    else
      insert into inquiry_items (inquiry_id, project_id, project_role_id, starts_on, ends_on, places, shift_id, slot_count, sort_order)
      values (o.id, o.project_id, di.project_role_id, di.starts_on, di.ends_on, coalesce(di.slot_count, 1), di.shift_id,
              coalesce(di.slot_count, 1), ord)
      returning id into nid;
      new_ids := new_ids || nid;
      insert into merge_items values (di.id, nid);
      ord := ord + 1;
    end if;
    oi := null;
  end loop;
  -- Who was asked before is not asked the new lines, unless he is in the concept.
  update inquiry_recipients set skipped_items = skipped_items || new_ids where inquiry_id = o.id;
  select max(ends_on) into last_day from inquiry_items where inquiry_id = o.id;

  -- The people of the concept.
  for dr in select x.id, x.connection_id, x.skipped_items from inquiry_recipients x where x.inquiry_id = d.id loop
    select * into c from connections where id = dr.connection_id;
    -- What he is asked in the concept, as lines of the open inquiry; not a line of a project he has a job on.
    select coalesce(array_agg(distinct m.open_item), '{}') into wanted
      from merge_items m join inquiry_items it on it.id = m.open_item
     where m.draft_item <> all (dr.skipped_items)
       and not exists (select 1 from bookings b where b.project_id = it.project_id and b.hiring_org_id = o.org_id
                         and b.state in ('sent', 'accepted')
                         and (b.connection_id = c.id or b.worker_profile_id = c.worker_profile_id));
    if cardinality(wanted) = 0 then continue; end if;
    email := (select lower(p.email) from profiles p where p.id = c.worker_profile_id and p.deleted_at is null);
    select * into orc from inquiry_recipients where inquiry_id = o.id and connection_id = c.id for update;
    if orc.id is not null and orc.removed_at is null then
      -- Already asked: only the shifts that are new for him; his answers stay.
      select coalesce(array_agg(it.id), '{}') into asked from inquiry_items it
       where it.inquiry_id = o.id and it.id <> all (orc.skipped_items);
      select coalesce(array_agg(x), '{}') into came from unnest(wanted) x where x <> all (asked);
      if cardinality(came) > 0 then
        update inquiry_recipients set skipped_items = coalesce((select array_agg(s) from unnest(skipped_items) s
                                                                 where s <> all (came)), '{}')
         where id = orc.id;
        if email is not null then
          perform notify_many(array[c.worker_profile_id], c.worker_org_id, 'inquiry_changed', 'inquiries', o.id, null);
        end if;
        changed := changed || jsonb_build_object('recipientId', orc.id, 'email', email, 'name', person_name(c.worker_profile_id),
                                                 'addedLines', (select coalesce(jsonb_agg(ask_item_line(z) order by z), '[]')
                                                                  from unnest(came) z));
      end if;
    else
      -- New, or removed earlier: the inquiry as everyone got it, for the shifts of the concept, with his own link.
      hash := p_tokens ->> dr.id::text;
      if hash is null or length(hash) < 32 then raise exception 'A token is missing for recipient %', dr.id; end if;
      select coalesce(array_agg(it.id), '{}') into skip from inquiry_items it
       where it.inquiry_id = o.id and it.id <> all (wanted);
      if orc.id is not null then
        update inquiry_recipients set skipped_items = skip, sent_at = now(), removed_at = null, viewed_at = null,
               responded_at = null, reminded_at = null
         where id = orc.id;
        rid := orc.id;
      else
        insert into inquiry_recipients (inquiry_id, connection_id, skipped_items, sent_at)
        values (o.id, c.id, skip, now()) returning id into rid;
      end if;
      insert into access_tokens (purpose, token_hash, subject_id, org_id, email, expires_at, created_by)
      values ('inquiry', hash, rid, o.org_id, email, (greatest(last_day, o.feedback_by) + 1)::timestamptz, p_actor);
      if email is not null then
        insert into notifications (profile_id, org_id, kind, subject_table, subject_id, is_deadline)
        values (c.worker_profile_id, c.worker_org_id, 'inquiry_received', 'inquiries', o.id, true);
      end if;
      sent := sent || jsonb_build_object('recipientId', rid, 'linkKey', dr.id, 'email', email, 'projects', 1);
    end if;
    orc := null;
  end loop;

  -- The suppliers of the concept: more places in his request in the open inquiry, or a new request in it.
  for sup in select s.supplier_connection_id as id,
                    jsonb_agg(jsonb_build_object('shiftId', x.shift_id, 'roleId', x.project_role_id, 'count', s.count)) as slots
               from inquiry_supplier_lines s join inquiry_items x on x.id = s.inquiry_item_id
              where s.inquiry_id = d.id group by s.supplier_connection_id loop
    select * into er from crew_requests
     where inquiry_id = o.id and supplier_connection_id = sup.id and state in ('new', 'viewed', 'assigned')
     order by sent_at, id limit 1;
    if er.id is not null then
      cr := add_crew_slots(p_actor, er.id, sup.slots);
      req := er.id;
    else
      cr := request_crew(p_actor, sup.id, sup.slots, o.message);
      req := (cr ->> 'requestId')::uuid;
      if req is not null then update crew_requests set inquiry_id = o.id where id = req; end if;
    end if;
    if cr ->> 'code' is distinct from 'ok' then
      raise exception 'The crew request for % did not go: %', sup.id, cr ->> 'code';
    end if;
    -- The names asked for go on open places of that shift and role without a name asked for yet.
    for l in select x.shift_id, x.project_role_id, s.preferred from inquiry_supplier_lines s join inquiry_items x on x.id = s.inquiry_item_id
              where s.inquiry_id = d.id and s.supplier_connection_id = sup.id and cardinality(s.preferred) > 0 loop
      update crew_request_slots cs set preferred_crew_member_id = q.member
        from (select z.id, p.member
                from (select s2.id, row_number() over (order by s2.id) as n from crew_request_slots s2
                       where s2.crew_request_id = req and s2.shift_id = l.shift_id and s2.project_role_id = l.project_role_id
                         and s2.state = 'open' and s2.preferred_crew_member_id is null) z
                join (select m as member, row_number() over () as n from unnest(l.preferred) m) p on p.n = z.n) q
       where cs.id = q.id;
    end loop;
    crews := crews || jsonb_build_object('requestId', req, 'supplierConnectionId', sup.id, 'added', er.id is not null,
                                         'notificationIds', cr -> 'notificationIds');
    er := null;
  end loop;

  -- The concept is in the open inquiry now.
  delete from inquiry_supplier_lines where inquiry_id = d.id;
  delete from inquiry_recipients where inquiry_id = d.id;
  delete from inquiry_items where inquiry_id = d.id;
  delete from inquiries where id = d.id;
  update inquiries set updated_at = now() where id = o.id;

  return jsonb_build_object('code', 'ok', 'merged', true, 'inquiryId', o.id, 'orgName', org_display_name(o.org_id),
                            'senderName', person_name(p_actor), 'feedbackBy', o.feedback_by,
                            'projectName', (select pj.name from projects pj where pj.id = o.project_id),
                            'recipients', sent, 'changed', changed, 'crewRequests', crews);
end $$;
revoke execute on function send_or_merge_inquiry_as(uuid, uuid, jsonb) from public, anon, authenticated;
grant execute on function send_or_merge_inquiry_as(uuid, uuid, jsonb) to service_role;
