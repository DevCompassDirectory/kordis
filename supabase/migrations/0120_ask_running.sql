-- O.49a Uitvragen, the view Lopend (OMBOUWPLAN C.17 and C.18, ARCHITECTUUR 3.181).
--
-- 1. inquiry_responses.terms_decision: a yes of a project inquiry with his own terms, while a standing agreement holds
--    for the role, waits for a decision (pending). A new answer asks again. Without such an agreement it stays empty:
--    then the akkoord in Inplannen is the consent, as it was.
-- 2. decide_ask_terms_as, only for owner and planner. Accepted: he can be planned with those terms, only in this
--    inquiry. Declined: his yes lapses and the shifts are free; he can answer again.
-- 3. Until it is decided he stands on no place: assign_inquiry_shifts_as refuses (reason terms), and he does not count
--    as someone who can.
-- 4. remove_ask_recipient_as and withdraw_crew_request (of an inquiry) refuse while he, or a name of the supplier,
--    stands on a place (placed).
-- 5. project_asks says per recipient what he answered per shift, whether an agreement holds and where he stands, and
--    per supplier the names. The terms only for owner and planner.
-- 6. The two notifications to the zzp'er: ask_terms_accepted and ask_terms_declined, without the terms.

-- ------------------------------------------------------------------ 1. the column
alter table inquiry_responses
  add column terms_decision text check (terms_decision in ('pending', 'accepted', 'declined')),
  add column terms_decided_by uuid references profiles(id) on delete set null,
  add column terms_decided_at timestamptz;

-- Whether a standing agreement of this connection holds for the role of a line, on the day of its shift.
create function ask_agreement_holds(p_connection uuid, p_item uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from inquiry_items it join standing_agreements s on s.connection_id = p_connection
                  where it.id = p_item and s.state = 'signed' and s.effective_from <= it.starts_on
                    and agreement_covers(s.id, array[it.project_role_id]))
$$;
revoke execute on function ask_agreement_holds(uuid, uuid) from public, anon, authenticated;

create function inquiry_answer_terms()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.terms_decision := case when new.answer = 'yes' and new.proposed_terms_set_id is not null
      and exists (select 1 from inquiry_recipients rc join inquiries i on i.id = rc.inquiry_id
                   where rc.id = new.recipient_id and i.project_id is not null
                     and ask_agreement_holds(rc.connection_id, new.inquiry_item_id))
    then 'pending' end;
  new.terms_decided_by := null;
  new.terms_decided_at := null;
  return new;
end $$;
revoke execute on function inquiry_answer_terms() from public, anon, authenticated;
create trigger inquiry_answer_terms before insert or update of proposed_terms_set_id, responded_at on inquiry_responses
  for each row execute function inquiry_answer_terms();

-- The answers that wait now go through the same rule.
update inquiry_responses set proposed_terms_set_id = proposed_terms_set_id
 where outcome is null and answer = 'yes' and proposed_terms_set_id is not null;

-- ------------------------------------------------------------------ 2. Akkoord and Niet akkoord
create function decide_ask_terms_as(p_actor uuid, p_recipient uuid, p_accept boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  o record;
  c connections;
  n int;
begin
  if p_accept is null then return jsonb_build_object('code', 'invalid_input', 'field', 'accept'); end if;
  select * into o from ask_recipient_open_as(p_actor, p_recipient);
  if o.code <> 'ok' then return jsonb_build_object('code', o.code, 'reason', case when o.code = 'conflict' then 'closed' end); end if;
  if not is_org_manager_as(p_actor, (o.i).org_id) then return jsonb_build_object('code', 'not_found'); end if;
  perform set_config('kordis.actor_id', p_actor::text, true);
  update inquiry_responses
     set terms_decision = case when p_accept then 'accepted' else 'declined' end, terms_decided_by = p_actor, terms_decided_at = now(),
         outcome = case when p_accept then outcome else 'lapsed' end,
         decided_by = case when p_accept then decided_by else p_actor end,
         decided_at = case when p_accept then decided_at else now() end
   where recipient_id = p_recipient and terms_decision = 'pending' and outcome is null and valid_until >= current_date;
  get diagnostics n = row_count;
  if n = 0 then return jsonb_build_object('code', 'conflict', 'reason', 'decided'); end if;
  select * into c from connections where id = (o.rc).connection_id;
  if exists (select 1 from profiles p where p.id = c.worker_profile_id and p.deleted_at is null) then
    perform notify_many(array[c.worker_profile_id], c.worker_org_id,
                        case when p_accept then 'inquiry_terms_accepted' else 'inquiry_terms_declined' end, 'inquiries', (o.i).id, null);
  end if;
  return jsonb_build_object('code', 'ok', 'count', n);
end $$;
revoke execute on function decide_ask_terms_as(uuid, uuid, boolean) from public, anon, authenticated;
grant execute on function decide_ask_terms_as(uuid, uuid, boolean) to service_role;

-- ------------------------------------------------------------------ 4. who stands on a place
-- The first shift of the project this recipient stands on, provisional or firm; null when he stands on none.
create function ask_placed_shift(p_recipient uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select a.shift_id
    from inquiry_recipients rc
    join inquiries i on i.id = rc.inquiry_id
    join connections c on c.id = rc.connection_id
    join bookings b on b.project_id = i.project_id and b.hiring_org_id = i.org_id
                   and (b.connection_id = c.id or b.worker_profile_id = c.worker_profile_id)
    join shift_assignments a on a.booking_id = b.id and a.kind = 'booking'
    join shifts s on s.id = a.shift_id and s.removed_at is null
   where rc.id = p_recipient and assignment_occupies(a)
   order by s.starts_at limit 1
$$;
-- The same for the names of a crew request: only a name that was chosen.
create function crew_placed_shift(p_request uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select a.shift_id
    from crew_request_slots sl
    join shift_assignments a on a.crew_request_slot_id = sl.id and a.kind = 'crew'
    join shifts s on s.id = a.shift_id and s.removed_at is null
   where sl.crew_request_id = p_request and a.chosen_at is not null and assignment_occupies(a)
   order by s.starts_at limit 1
$$;
revoke execute on function ask_placed_shift(uuid), crew_placed_shift(uuid) from public, anon, authenticated;

-- ------------------------------------------------------------------ 5. what one recipient answered, for project_asks
create function ask_answers(p_recipient uuid, p_manager boolean)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
      'index', it.sort_order, 'answer', r.answer, 'startsAt', r.starts_at, 'endsAt', r.ends_at,
      'state', case when r.outcome = 'assigned' then 'assigned' when r.outcome = 'not_this_time' then 'notThisTime'
                    when r.outcome = 'lapsed' or (r.answer = 'yes' and r.valid_until < current_date) then 'lapsed' else 'open' end,
      'decision', r.terms_decision,
      'terms', case when not p_manager then null
                    when r.standing_agreement_id is not null then (select jsonb_build_object('source', 'agreement', 'values', terms_values(s.terms_set_id))
                                                                     from standing_agreements s where s.id = r.standing_agreement_id)
                    when r.proposed_terms_set_id is not null then jsonb_build_object('source', 'own', 'values', terms_values(r.proposed_terms_set_id),
                                                                                     'note', r.terms_note) end)
      order by it.sort_order), '[]')
    from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
   where r.recipient_id = p_recipient
$$;
-- The names a supplier gave, and the ones you hoped for with whether they came.
create function ask_crew_names(p_request uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('shiftId', sl.shift_id, 'roleId', sl.project_role_id,
           'name', crew_assignment_name(sl.id), 'chosen', a.chosen_at is not null) order by s.starts_at, crew_assignment_name(sl.id)), '[]')
    from crew_request_slots sl join shifts s on s.id = sl.shift_id
    left join shift_assignments a on a.crew_request_slot_id = sl.id
   where sl.crew_request_id = p_request and sl.state in ('member', 'worker')
$$;
create function ask_crew_preferred(p_request uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('name', x.name, 'sent', x.sent) order by x.name), '[]') from (
    select person_name(coalesce(m.profile_id, c.worker_profile_id)) as name,
           exists (select 1 from crew_request_slots o where o.crew_request_id = p_request and o.state in ('member', 'worker')
                     and crew_slot_profile(o.id) = coalesce(m.profile_id, c.worker_profile_id)) as sent
      from (select distinct sl.preferred_crew_member_id as id from crew_request_slots sl
             where sl.crew_request_id = p_request and sl.preferred_crew_member_id is not null and sl.state <> 'withdrawn') w
      join crew_members cm on cm.id = w.id
      left join org_members m on m.id = cm.org_member_id
      left join connections c on c.id = cm.connection_id) x
   where x.name is not null
$$;
revoke execute on function ask_answers(uuid, boolean), ask_crew_names(uuid), ask_crew_preferred(uuid) from public, anon, authenticated;

-- ------------------------------------------------------------------ 3 to 5. patched in place, as 0119 did
do $patch$
declare
  fixes constant text[][] := array[
    ['assign_inquiry_shifts_as(uuid,uuid,uuid,uuid[],text,text[])',
     '  if exists (select 1 from inquiry_responses r where r.id = any (chosen) and r.outcome is not null) then',
     '  -- Other terms than the standing agreement wait for Akkoord in Uitvragen (0120).' || chr(10) ||
     '  if newm and p_action = ''assign''' || chr(10) ||
     '     and exists (select 1 from inquiry_responses r where r.id = any (chosen) and r.terms_decision = ''pending'') then' || chr(10) ||
     '    return jsonb_build_object(''code'', ''conflict'', ''reason'', ''terms'');' || chr(10) ||
     '  end if;' || chr(10) ||
     '  if exists (select 1 from inquiry_responses r where r.id = any (chosen) and r.outcome is not null) then'],
    ['place_yes(uuid,uuid)', 'and r.valid_until >= current_date)',
     'and r.valid_until >= current_date and r.terms_decision is distinct from ''pending'')'],
    ['project_provisional(uuid)', '''lapsed'', r.outcome is not distinct from ''lapsed''',
     '''asksTerms'', r.terms_decision is not distinct from ''pending'', ''lapsed'', r.outcome is not distinct from ''lapsed'''],
    ['project_provisional(uuid)', 'and (r.outcome is null or r.outcome = ''lapsed'') and sh.removed_at is null',
     'and (r.outcome is null or r.outcome = ''lapsed'') and sh.removed_at is null and r.terms_decision is distinct from ''declined'''],
    ['remove_ask_recipient_as(uuid,uuid)', '  rc := o.rc; i := o.i;',
     '  rc := o.rc; i := o.i;' || chr(10) ||
     '  if ask_placed_shift(rc.id) is not null then return jsonb_build_object(''code'', ''conflict'', ''reason'', ''placed''); end if;'],
    ['withdraw_crew_request(uuid,uuid)',
     '  if r.state in (''declined'', ''cancelled'') then return jsonb_build_object(''code'', ''wrong_state''); end if;',
     '  if r.state in (''declined'', ''cancelled'') then return jsonb_build_object(''code'', ''wrong_state''); end if;' || chr(10) ||
     '  if r.inquiry_id is not null and crew_placed_shift(r.id) is not null then return jsonb_build_object(''code'', ''placed''); end if;'],
    ['project_asks(uuid)', '''lapsesOn'', (select min(r.valid_until)',
     '''businessName'', org_display_name(c.worker_org_id), ''answers'', ask_answers(rc.id, manager), ''placedShift'', ask_placed_shift(rc.id),' || chr(10) ||
     '          ''remindedAt'', rc.reminded_at,' || chr(10) ||
     '          ''agreement'', exists (select 1 from inquiry_items it where it.inquiry_id = i.id and it.id <> all (rc.skipped_items)' || chr(10) ||
     '                                 and ask_agreement_holds(c.id, it.id)),' || chr(10) ||
     '          ''lapsesOn'', (select min(r.valid_until)'],
    ['project_asks(uuid)', '''remindable'', i.state = ''sent'' and q.state in',
     '''names'', ask_crew_names(q.id), ''preferred'', ask_crew_preferred(q.id), ''placedShift'', crew_placed_shift(q.id), ''remindedAt'', q.reminded_at,' || chr(10) ||
     '                ''remindable'', i.state = ''sent'' and q.state in'],
    ['ask_kind(text)', 'when ''inquiry_removed'' then ''ask_removed''',
     'when ''inquiry_removed'' then ''ask_removed''' || chr(10) ||
     '    when ''inquiry_terms_accepted'' then ''ask_terms_accepted''' || chr(10) ||
     '    when ''inquiry_terms_declined'' then ''ask_terms_declined''']];
  k integer;
  src text;
begin
  for k in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[k][1]::regprocedure);
    if position(fixes[k][2] in src) = 0 then raise exception '0120: % does not contain %', fixes[k][1], fixes[k][2]; end if;
    execute replace(src, fixes[k][2], fixes[k][3]);
  end loop;
end $patch$;
