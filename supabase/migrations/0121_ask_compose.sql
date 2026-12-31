-- O.49b Uitvragen, the view Vragen (OMBOUWPLAN C.17, ARCHITECTUUR 3.182).
--
-- ask_network says what a row in Wie vraag je needs, so the page asks nothing per person:
-- 1. agreements: per role of this project the signed standing agreement that holds on the first of the asked shifts. The
--    price only for owner and planner; a project lead reads that there is one.
-- 2. booked: he has a running booking on this project. Asking him again does nothing (send_or_merge_inquiry_as leaves
--    his lines out): more shifts go through Inplannen.
-- 3. people: how many people a supplier has in his crew. A number, never who.

create function ask_worker_agreements(p_connection uuid, p_project uuid, p_day date, p_manager boolean)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('roleId', pr.id,
           'rateCents', case when p_manager then t.rate_cents end,
           'rateUnit', case when p_manager then t.rate_unit end) order by pr.id), '[]')
    from project_roles pr
    join lateral (select s.terms_set_id from standing_agreements s
                   where s.connection_id = p_connection and s.state = 'signed' and s.effective_from <= p_day
                     and agreement_covers(s.id, array[pr.id])
                   order by s.effective_from desc, s.id limit 1) a on true
    left join terms_sets t on t.id = a.terms_set_id
   where pr.project_id = p_project and pr.archived_at is null
$$;
revoke execute on function ask_worker_agreements(uuid, uuid, date, boolean) from public, anon, authenticated;

do $$
declare
  src text := pg_get_functiondef('ask_network(uuid, uuid[])'::regprocedure);
  parts text[][] := array[
    ['''businessName'', org_display_name(c.worker_org_id),',
     '''businessName'', org_display_name(c.worker_org_id),
        ''agreements'', ask_worker_agreements(c.id, p.id,
          coalesce((select min(s.day) from shifts s where s.id = any (shift_ids)), current_date), manager),
        ''booked'', exists (select 1 from bookings b where b.project_id = p.id and b.hiring_org_id = p.org_id
                            and b.state in (''sent'', ''accepted'')
                            and (b.connection_id = c.id or b.worker_profile_id = c.worker_profile_id)),'],
    ['''visible'', sc.crew_visible,',
     '''visible'', sc.crew_visible,
               ''people'', (select count(*) from crew_members cm where cm.org_id = sc.supplier_org_id and cm.removed_at is null),']];
  i integer;
begin
  for i in 1 .. array_length(parts, 1) loop
    if position(parts[i][1] in src) = 0 then raise exception 'ask_network does not contain %', parts[i][1]; end if;
    src := replace(src, parts[i][1], parts[i][2]);
  end loop;
  execute src;
end $$;
