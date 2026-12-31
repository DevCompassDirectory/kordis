-- Uitvragen: vragen om namen te delen (ARCHITECTUUR 3.195).
--
-- A supplier who does not share the names of his crew with this company: the planner can ask him to, with the
-- inquiry. The concept keeps the choice per supplier (inquiry_supplier_lines.ask_names, on each of his lines); sending
-- marks the request (crew_requests.names_asked_at) as long as the crew is not visible. Uitvragen shows Je vroeg om
-- namen te delen, the supplier sees the question on his request, and the mail of the new request says it. Once he
-- makes his crew visible, the question is gone for both.

alter table inquiry_supplier_lines add column ask_names boolean not null default false;
alter table crew_requests add column names_asked_at timestamptz;

do $$
declare
  -- [function, old text, new text]; the old text is in the function exactly once.
  fixes text[][] := array[
    -- The concept keeps the choice per supplier.
    ['save_project_inquiry(uuid,uuid,text,date,jsonb,jsonb,jsonb)',
     'insert into inquiry_supplier_lines (inquiry_id, supplier_connection_id, inquiry_item_id, count, preferred)',
     'insert into inquiry_supplier_lines (inquiry_id, supplier_connection_id, inquiry_item_id, count, preferred, ask_names)'],
    ['save_project_inquiry(uuid,uuid,text,date,jsonb,jsonb,jsonb)',
     'array(select distinct p::uuid from jsonb_array_elements_text(coalesce(l -> ''preferred'', ''[]'')) p)',
     'array(select distinct p::uuid from jsonb_array_elements_text(coalesce(l -> ''preferred'', ''[]'')) p),
         coalesce((s ->> ''askNames'')::boolean, false)'],
    -- Sending a new inquiry marks the request.
    ['send_project_inquiry_as(uuid,uuid,jsonb)',
     'update crew_requests set inquiry_id = i.id where id = (cr ->> ''requestId'')::uuid;',
     'update crew_requests set inquiry_id = i.id where id = (cr ->> ''requestId'')::uuid;
    update crew_requests r set names_asked_at = now() from supplier_connections sc
     where r.id = (cr ->> ''requestId'')::uuid and sc.id = sup.id and not sc.crew_visible
       and exists (select 1 from inquiry_supplier_lines s where s.inquiry_id = i.id and s.supplier_connection_id = sup.id and s.ask_names);'],
    ['send_project_inquiry_as(uuid,uuid,jsonb)',
     '''slots'', cr -> ''slots'', ''notificationIds'', cr -> ''notificationIds'',',
     '''slots'', cr -> ''slots'', ''notificationIds'', cr -> ''notificationIds'',
                                         ''askNames'', exists (select 1 from crew_requests r where r.id = (cr ->> ''requestId'')::uuid
                                                                and r.names_asked_at is not null),'],
    -- And sending into the open inquiry.
    ['send_or_merge_inquiry_as(uuid,uuid,jsonb)',
     '-- The names asked for go on open places of that shift and role without a name asked for yet.',
     'update crew_requests r set names_asked_at = now() from supplier_connections sc
     where r.id = req and sc.id = sup.id and not sc.crew_visible
       and exists (select 1 from inquiry_supplier_lines s where s.inquiry_id = d.id and s.supplier_connection_id = sup.id and s.ask_names);
    -- The names asked for go on open places of that shift and role without a name asked for yet.'],
    ['send_or_merge_inquiry_as(uuid,uuid,jsonb)',
     '''added'', er.id is not null,',
     '''added'', er.id is not null,
                                         ''askNames'', exists (select 1 from crew_requests r where r.id = req and r.names_asked_at is not null),'],
    -- Uitvragen: the concept, and Je vroeg om namen te delen.
    ['project_asks(uuid)',
     '''name'', org_display_name(sc.supplier_org_id), ''lines'', s.lines)',
     '''name'', org_display_name(sc.supplier_org_id), ''lines'', s.lines, ''askNames'', s.ask_names)'],
    ['project_asks(uuid)',
     'order by it.sort_order) as lines
                    from inquiry_supplier_lines l',
     'order by it.sort_order) as lines, bool_or(l.ask_names) as ask_names
                    from inquiry_supplier_lines l'],
    ['project_asks(uuid)',
     '''placedShift'', crew_placed_shift(q.id), ''remindedAt'', q.reminded_at,',
     '''placedShift'', crew_placed_shift(q.id), ''remindedAt'', q.reminded_at,
                ''namesAsked'', q.names_asked_at is not null
                  and not (select sc2.crew_visible from supplier_connections sc2 where sc2.id = q.supplier_connection_id),'],
    -- The supplier sees the question on his request.
    ['crew_request_detail(uuid)',
     '''message'', r.message, ''open'', crew_supply_open(r.supplier_org_id),',
     '''message'', r.message, ''open'', crew_supply_open(r.supplier_org_id),
    ''namesAsked'', r.names_asked_at is not null
      and not (select sc2.crew_visible from supplier_connections sc2 where sc2.id = r.supplier_connection_id),']];
  k integer;
  src text;
begin
  for k in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[k][1]::regprocedure);
    if (length(src) - length(replace(src, fixes[k][2], ''))) / length(fixes[k][2]) <> 1 then
      raise exception '0133: % does not contain % exactly once', fixes[k][1], fixes[k][2];
    end if;
    execute replace(src, fixes[k][2], fixes[k][3]);
  end loop;
end $$;
