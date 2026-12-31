-- Uitvragen: de stand per shift voor de planner. Veranderde de tijd van een shift, dan verviel een ja en is hij opnieuw
-- gevraagd (0124): voor de planner staat die shift dan weer als Gevraagd, nog geen antwoord, zoals een nee al deed.
-- Een ja die de planner liet vervallen (Niet akkoord, decided_by) of die over zijn datum is, blijft staan.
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
   where r.recipient_id = p_recipient and not (r.answer = 'no' and r.outcome is not distinct from 'lapsed')
     and not (r.outcome is not distinct from 'lapsed' and r.decided_by is null and r.valid_until >= current_date)
$$;
