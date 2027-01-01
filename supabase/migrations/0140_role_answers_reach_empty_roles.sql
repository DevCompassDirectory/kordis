-- 0140 Antwoorden die later bij Onze rollen komen, gaan ook naar de rollen op een project die nog leeg zijn
-- (O.62, ARCHITECTUUR 3.200). Een rol op een project nam de antwoorden van het bedrijf alleen over toen hij werd
-- toegevoegd (0130). Vul je ze daarna in bij Onze rollen, dan krijgt een rol van die soort op een project die in deze
-- versie nog geen enkel antwoord heeft, ze alsnog als Na te lopen (is_proposal). Wat al op een project staat, blijft.
do $$
declare
  src text := pg_get_functiondef('save_work_role(uuid, uuid, text, jsonb, jsonb)'::regprocedure);
  a text := '  return query select ''ok'', w_id;';
begin
  if (length(src) - length(replace(src, a, ''))) / length(a) <> 1 then
    raise exception '0140: save_work_role does not contain the return once';
  end if;
  execute replace(src, a,
'  -- Rollen op een project die nog leeg zijn, krijgen de antwoorden als Na te lopen (0140).
  insert into project_role_answers (project_role_id, question_id, value, note, answered_by, is_proposal)
  select pr.id, wa.question_id, wa.value, wa.note, auth.uid(), true
    from project_roles pr
    join work_role_answers wa on wa.work_role_id = pr.work_role_id
    join checklist_questions q on q.id = wa.question_id and q.checklist_version_id = pr.checklist_version_id
   where pr.work_role_id = w_id and pr.archived_at is null and pr.hiring_org_id = p_org
     and not exists (select 1 from project_role_answers x join checklist_questions xq on xq.id = x.question_id
                      where x.project_role_id = pr.id and xq.checklist_version_id = pr.checklist_version_id)
  -- Who saves the same empty role on the project at the same moment keeps what he gave.
  on conflict (project_role_id, question_id) do nothing;
' || a);
end $$;

-- Afronden (O.62) noemt in de kop de dagen van de klus, zoals de proef: vr 15 tot zo 17 jan 2027.
create or replace function dossier_completion(p_dossier uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select x || jsonb_build_object('parentBookingId', dossier_chain_parent(p_dossier))
           || coalesce((select jsonb_build_object('startsOn', b.starts_on, 'endsOn', b.ends_on)
                          from dossiers d join bookings b on b.id = d.booking_id
                         where d.id = p_dossier and x ->> 'state' = 'draft'), '{}'::jsonb)
    from dossier_completion_without_chain(p_dossier) x
$$;
