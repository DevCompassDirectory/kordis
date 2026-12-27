-- 0105 Het antwoord van de zzp'er (BOUWPLAN U.5, D4, F7, F8, DATABASE 16.6).
--
-- What the zzp'er reads of a project inquiry, for the new pages:
-- 1. an answer gives his own times (a yes on other times) and whether it lapsed because the company changed the
--    shift: lapsed before its own date. A yes that lapsed by its date lapses the day after it.
-- 2. an agreement that holds carries its terms, to show on the card Je voorwaarden.
-- 3. his list (F7) says per inquiry its project, and how many of his answers are a yes that waits, a no, lapsed or
--    changed, for the tabs Open, Beantwoord and Afgerond.
-- Nothing new is written; answering stays respond_to_inquiry_as.

create or replace function inquiry_response_view(r inquiry_responses)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'id', r.id, 'itemId', r.inquiry_item_id, 'recipientId', r.recipient_id, 'answer', r.answer,
    'days', to_jsonb(r.available_days), 'note', r.note, 'respondedAt', r.responded_at, 'changedAt', r.changed_at,
    'validUntil', r.valid_until, 'outcome', r.outcome, 'decidedAt', r.decided_at,
    'agreementId', r.standing_agreement_id,
    'agreementName', (select s.name from standing_agreements s where s.id = r.standing_agreement_id),
    'proposedTerms', case when r.proposed_terms_set_id is not null then terms_values(r.proposed_terms_set_id) end,
    'termsNote', r.terms_note,
    'startsAt', r.starts_at, 'endsAt', r.ends_at,
    'shiftChanged', r.outcome = 'lapsed' and r.decided_by is null and r.decided_at is not null
                    and (r.decided_at at time zone 'Europe/Amsterdam')::date <= r.valid_until,
    'bookingId', (inquiry_response_job(r)).id,
    'bookingState', (inquiry_response_job(r)).state)
$$;

-- An agreement that holds on an inquiry carries its terms, so the card Je voorwaarden shows them (D4 4.3).
create or replace function inquiry_agreements(p_connection uuid, p_day date)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name, 'from', s.effective_from,
                                               'terms', terms_values(s.terms_set_id))
                            order by s.effective_from desc), '[]'::jsonb)
    from standing_agreements s
   where s.connection_id = p_connection and s.state = 'signed' and s.effective_from <= p_day
$$;

-- The project of an inquiry stands on the inquiry too, so D4 and F8 know it is a project inquiry (J16).
do $$
declare
  fixes text[][] := array[
    ['inquiry_for_recipient(inquiry_recipients)',
     '''perShift'', i.per_shift,',
     '''perShift'', i.per_shift, ''projectId'', i.project_id,'],
    ['my_inquiries(uuid)',
     '''feedbackBy'', i.feedback_by,',
     '''feedbackBy'', i.feedback_by, ''projectId'', i.project_id,
    ''projectName'', (select pj.name from projects pj where pj.id = i.project_id),
    ''place'', (select nullif(concat_ws('', '', nullif(pj.location_name, ''''), nullif(pj.city, '''')), '''') from projects pj where pj.id = i.project_id),
    ''yes'', (select count(*) from inquiry_responses r where r.recipient_id = rc.id and r.outcome is null and r.answer = ''yes''),
    ''no'', (select count(*) from inquiry_responses r where r.recipient_id = rc.id and r.answer = ''no''),
    ''lapsed'', (select count(*) from inquiry_responses r where r.recipient_id = rc.id and r.outcome = ''lapsed''),
    ''changed'', (select count(*) from inquiry_responses r where r.recipient_id = rc.id and (inquiry_response_view(r) ->> ''shiftChanged'')::boolean),']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then
      raise exception '0105: % does not contain the text to patch', fixes[i][1];
    end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;
