-- Uitvragen: Herinnering sturen en Opnieuw vragen vanuit Wie je vroeg (ARCHITECTUUR 3.194).
--
-- 1. Opnieuw vragen: a shift where he said Kan niet, or whose yes is Vervallen or Verlopen, is asked again. The old
--    answer lapses and he answers again, as after a changed time; for the planner it stands as Gevraagd, nog geen
--    antwoord. asked_again_at marks it, as long as nothing else decided on the answer after it.
-- 2. Herinnering sturen: whoever still has a shift without an answer, not only who said nothing at all.
-- 3. A date for the answer that has passed is set again for the whole inquiry when asking again.

alter table inquiry_responses add column asked_again_at timestamptz;

-- Asked again and not answered since: answering clears decided_at, a later lapse sets it anew.
create or replace function response_asked_again(r inquiry_responses)
returns boolean language sql immutable set search_path = public as $$
  select r.outcome is not distinct from 'lapsed' and r.asked_again_at is not null and r.asked_again_at = r.decided_at
$$;

-- What the planner reads as said on a shift; the rest stands as Gevraagd, nog geen antwoord (0131).
create or replace function ask_answer_shows(r inquiry_responses)
returns boolean language sql stable set search_path = public as $$
  select not (r.answer = 'no' and r.outcome is not distinct from 'lapsed')
     and not (r.outcome is not distinct from 'lapsed' and r.decided_by is null and r.valid_until >= current_date)
     and not response_asked_again(r)
$$;

create or replace function ask_answers(p_recipient uuid, p_manager boolean)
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
   where r.recipient_id = p_recipient and ask_answer_shows(r)
$$;

-- A shift he can be asked again for: what he said shows, and is Kan niet, Vervallen or Verlopen.
create or replace function ask_response_askable(r inquiry_responses)
returns boolean language sql stable set search_path = public as $$
  select ask_answer_shows(r) and r.outcome is distinct from 'assigned' and r.outcome is distinct from 'not_this_time'
     and (r.answer = 'no' or r.outcome = 'lapsed' or (r.answer = 'yes' and r.valid_until < current_date))
$$;

-- He still has a shift to come without an answer that shows: Herinnering sturen.
create or replace function ask_recipient_waits(p_recipient uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from inquiry_recipients rc
      join inquiry_items it on it.inquiry_id = rc.inquiry_id and it.id <> all (rc.skipped_items)
      join shifts s on s.id = it.shift_id and s.removed_at is null and s.starts_at > now()
     where rc.id = p_recipient and rc.removed_at is null
       and not exists (select 1 from inquiry_responses r where r.inquiry_item_id = it.id and r.recipient_id = rc.id
                         and ask_answer_shows(r)))
$$;
revoke execute on function ask_recipient_waits(uuid) from public, anon;

-- update_ask_recipient_as with Opnieuw vragen (p_again) and a new date for the answer (p_feedback_by).
drop function update_ask_recipient_as(uuid, uuid, uuid[]);
create function update_ask_recipient_as(p_actor uuid, p_recipient uuid, p_items uuid[], p_again uuid[] default '{}',
                                        p_feedback_by date default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  o record;
  rc inquiry_recipients;
  i inquiries;
  c connections;
  wanted uuid[];
  asked uuid[];
  gone uuid[];
  came uuid[];
  again uuid[];
  dated boolean;
  email text;
  ids uuid[] := '{}';
begin
  select * into o from ask_recipient_open_as(p_actor, p_recipient);
  if o.code <> 'ok' then return jsonb_build_object('code', o.code, 'reason', case when o.code = 'conflict' then 'closed' end); end if;
  rc := o.rc; i := o.i;
  select array_agg(distinct x) into wanted from unnest(coalesce(p_items, '{}')) x where x is not null;
  if coalesce(cardinality(wanted), 0) = 0 or cardinality(wanted) > 500
     or (select count(*) from inquiry_items it where it.inquiry_id = i.id and it.id = any (wanted)) <> cardinality(wanted) then
    return jsonb_build_object('code', 'invalid_input', 'field', 'items');
  end if;
  select coalesce(array_agg(it.id), '{}') into asked from inquiry_items it where it.inquiry_id = i.id and it.id <> all (rc.skipped_items);
  select coalesce(array_agg(x), '{}') into gone from unnest(asked) x where x <> all (wanted);
  select coalesce(array_agg(x), '{}') into came from unnest(wanted) x where x <> all (asked);
  select coalesce(array_agg(distinct x), '{}') into again from unnest(coalesce(p_again, '{}')) x where x is not null;
  if exists (select 1 from inquiry_responses r where r.recipient_id = rc.id and r.inquiry_item_id = any (gone)
               and r.outcome = 'assigned') then
    return jsonb_build_object('code', 'conflict', 'reason', 'job');
  end if;
  if exists (select 1 from inquiry_items it join shifts s on s.id = it.shift_id
              where it.id = any (came) and (s.removed_at is not null or s.starts_at <= now())) then
    return jsonb_build_object('code', 'invalid_input', 'field', 'items');
  end if;
  -- Opnieuw vragen: only a shift he stays asked for, still to come, where he said Kan niet or his yes went.
  if exists (select 1 from unnest(again) x
              where x <> all (asked) or x <> all (wanted)
                 or not exists (select 1 from inquiry_items it join shifts s on s.id = it.shift_id
                                 where it.id = x and s.removed_at is null and s.starts_at > now())
                 or not exists (select 1 from inquiry_responses r where r.inquiry_item_id = x and r.recipient_id = rc.id
                                  and ask_response_askable(r))) then
    return jsonb_build_object('code', 'invalid_input', 'field', 'again');
  end if;
  if (p_feedback_by is not null and p_feedback_by < current_date)
     or (cardinality(again) > 0 and coalesce(p_feedback_by, i.feedback_by) < current_date) then
    return jsonb_build_object('code', 'invalid_input', 'field', 'deadline');
  end if;
  dated := p_feedback_by is not null and p_feedback_by is distinct from i.feedback_by;
  if cardinality(gone) = 0 and cardinality(came) = 0 and cardinality(again) = 0 and not dated then
    return jsonb_build_object('code', 'ok', 'changed', false);
  end if;
  perform set_config('kordis.actor_id', p_actor::text, true);
  update inquiry_responses set outcome = 'lapsed', decided_by = p_actor, decided_at = now()
   where recipient_id = rc.id and inquiry_item_id = any (gone) and outcome is null;
  update inquiry_responses set outcome = 'lapsed', decided_by = null, decided_at = now(), asked_again_at = now()
   where recipient_id = rc.id and inquiry_item_id = any (again);
  update inquiry_recipients x set skipped_items = coalesce((select array_agg(it.id) from inquiry_items it
                                                              where it.inquiry_id = i.id and it.id <> all (wanted)), '{}')
   where x.id = rc.id;
  if dated then
    update inquiries set feedback_by = p_feedback_by, updated_at = now() where id = i.id;
    i.feedback_by := p_feedback_by;
    -- The links hold until the new date too.
    update access_tokens t set expires_at = greatest(t.expires_at, (p_feedback_by + 1)::timestamptz)
      from inquiry_recipients x2
     where t.purpose = 'inquiry' and t.subject_id = x2.id and x2.inquiry_id = i.id and t.revoked_at is null;
  end if;
  select * into c from connections where id = rc.connection_id;
  email := (select lower(p.email) from profiles p where p.id = c.worker_profile_id and p.deleted_at is null);
  if email is not null then
    ids := notify_many(array[c.worker_profile_id], c.worker_org_id, 'inquiry_changed', 'inquiries', i.id, null);
  end if;
  return jsonb_build_object('code', 'ok', 'changed', true, 'recipientId', rc.id, 'inquiryId', i.id,
                            'removed', cardinality(gone), 'added', cardinality(came), 'again', cardinality(again),
                            'addedLines', (select coalesce(jsonb_agg(ask_item_line(x) order by x), '[]') from unnest(came) x),
                            'againLines', (select coalesce(jsonb_agg(ask_item_line(x) order by x), '[]') from unnest(again) x),
                            'email', email, 'name', person_name(c.worker_profile_id), 'orgName', org_display_name(i.org_id),
                            'senderName', person_name(p_actor), 'feedbackBy', i.feedback_by,
                            'projectName', (select pj.name from projects pj where pj.id = i.project_id),
                            'projectId', i.project_id, 'notificationIds', to_jsonb(ids));
end $$;
revoke execute on function update_ask_recipient_as(uuid, uuid, uuid[], uuid[], date) from public, anon, authenticated;
grant execute on function update_ask_recipient_as(uuid, uuid, uuid[], uuid[], date) to service_role;

do $$
declare
  -- [function, old text, new text]
  fixes text[][] := array[
    -- He reads a shift asked again as one to answer again, not as a changed time.
    ['inquiry_response_view(inquiry_responses)',
     'and (r.decided_at at time zone ''Europe/Amsterdam'')::date <= r.valid_until,',
     'and (r.decided_at at time zone ''Europe/Amsterdam'')::date <= r.valid_until and not response_asked_again(r),
    ''askedAgain'', response_asked_again(r),'],
    ['my_inquiries(uuid)',
     '(inquiry_response_view(r) ->> ''shiftChanged'')::boolean)',
     '((inquiry_response_view(r) ->> ''shiftChanged'')::boolean or response_asked_again(r)))'],
    -- Herinneren: whoever still has a shift without an answer.
    ['remind_inquiry_as(uuid,uuid,uuid,uuid)',
     'where rc.inquiry_id = i.id and rc.responded_at is null',
     'where rc.inquiry_id = i.id and ask_recipient_waits(rc.id)'],
    ['project_asks(uuid)',
     '''remindable'', i.state = ''sent'' and rc.responded_at is null',
     '''remindable'', i.state = ''sent'' and ask_recipient_waits(rc.id)']];
  k integer;
  src text;
begin
  for k in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[k][1]::regprocedure);
    if position(fixes[k][2] in src) = 0 then raise exception '0132: % does not contain %', fixes[k][1], fixes[k][2]; end if;
    execute replace(src, fixes[k][2], fixes[k][3]);
  end loop;
end $$;
