-- 0107 Akkoord in Inplannen (BOUWPLAN U.7, J2, DATABASE 16.8).
--
-- What Inplannen reads of the yes answers of the inquiries of a project: per shift and role who said yes and waits for
-- the akkoord, in the order the answers came in. Approving, Dit keer niet and Terugsturen stay assign-inquiry and
-- return-crew-name (U.2). Only who may plan the project reads it; the terms, and so a price, only owner and planner:
-- a project lead sees who stands and Wacht op akkoord van de planner (J2 3).

create or replace function project_provisional(p_project uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  p projects;
  manager boolean;
begin
  select * into p from projects where id = p_project;
  if p.id is null or not can_manage_project(p_project) then return null; end if;
  manager := has_org_role(p.org_id, array['owner', 'planner']::org_role[]);
  return jsonb_build_object('manager', manager, 'answers', (select coalesce(jsonb_agg(x.item order by x.at, x.id), '[]') from (
    select r.id, r.responded_at as at, jsonb_build_object(
      'responseId', r.id, 'recipientId', rc.id, 'inquiryId', i.id, 'connectionId', c.id,
      'shiftId', it.shift_id, 'roleId', it.project_role_id,
      'name', person_name(c.worker_profile_id), 'businessName', org_display_name(c.worker_org_id),
      'answeredAt', r.responded_at, 'validUntil', r.valid_until,
      'startsAt', r.starts_at, 'endsAt', r.ends_at,
      'lapsed', r.outcome is not distinct from 'lapsed' or (r.outcome is null and r.valid_until < current_date),
      'lapsedOn', case when r.outcome = 'lapsed' then (r.decided_at at time zone 'Europe/Amsterdam')::date
                       when r.valid_until < current_date then r.valid_until + 1 end,
      'terms', case when not manager then null
                    when r.standing_agreement_id is not null then jsonb_build_object('source', 'agreement',
                      'values', (select terms_values(s.terms_set_id) from standing_agreements s where s.id = r.standing_agreement_id))
                    when r.proposed_terms_set_id is not null then jsonb_build_object('source', 'own',
                      'values', terms_values(r.proposed_terms_set_id), 'note', r.terms_note) end) as item
      from inquiry_responses r
      join inquiry_items it on it.id = r.inquiry_item_id
      join inquiry_recipients rc on rc.id = r.recipient_id
      join inquiries i on i.id = rc.inquiry_id
      join connections c on c.id = rc.connection_id
      join shifts sh on sh.id = it.shift_id
     where i.project_id = p.id and it.project_id = p.id and i.state = 'sent' and r.answer = 'yes'
       and (r.outcome is null or r.outcome = 'lapsed') and sh.removed_at is null
       -- A lapsed yes stays readable for a week (Vervallen op {date}); after that it is gone from Inplannen.
       and (r.outcome is null and r.valid_until >= current_date - 7
            or r.outcome = 'lapsed' and r.decided_at > now() - interval '7 days')) x));
end $$;
revoke execute on function project_provisional(uuid) from public, anon;
grant execute on function project_provisional(uuid) to authenticated;

-- Terugsturen in Inplannen needs the crew place itself: the list of crew of a project gives its id along. Only who may
-- plan the project reads the list, as before.
do $$
declare
  fixes text[][] := array[
    ['crew_request_names_without_word(uuid)',
     '''assignmentId'', a.id, ''requestId'', s.crew_request_id,',
     '''assignmentId'', a.id, ''slotId'', s.id, ''requestId'', s.crew_request_id,']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then raise exception '0107: % does not contain %', fixes[i][1], fixes[i][2]; end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;
