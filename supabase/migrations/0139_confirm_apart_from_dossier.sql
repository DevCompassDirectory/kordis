-- O.51 Bevestigen los van het dossier (besluit 9, ARCHITECTUUR 3.199). Vast is only what the planner vastlegt
-- (confirm_planning, 3.197), and that never waited on the dossier since 0134. What was left of the wait goes:
--
--   1. submit_signature_as and attach_confirmation_as no longer confirm places: a signature makes no one vast and
--      sends no planning message (the 0109 patch is taken out again)
--   2. project_planning no longer returns waitingDossier and waiting per person
--   3. confirm_booking_places, assignment_waits_dossier, assignment_wait and booking_dossier_done go: nothing calls them
--
-- What stays of 0109: a withdrawn confirmation does not block a new one, Herinneren renews an expired link, and the
-- replacement proposal at signing off.

-- ------------------------------------------------------------------ 1. signing confirms nothing
do $patch$
declare
  src text;
  a1 text := '  sig_id uuid;' || chr(10) || '  confirmed uuid[] := ''{}'';' || chr(10) || 'begin';
  a2 text := '  -- The last signature of a confirmation from a dossier confirms his places when the planning was (0109).' || chr(10) ||
             '  if complete and d.kind = ''agreement'' and d.generated_from_dossier_id is not null then' || chr(10) ||
             '    confirmed := confirm_booking_places((select booking_id from dossiers where id = d.generated_from_dossier_id), sr.signer_profile_id);' || chr(10) ||
             '  end if;' || chr(10);
  a3 text := '''complete'', complete, ''notificationIds'', to_jsonb(confirmed),';
  b1 text := ' ''notificationIds'', to_jsonb(confirm_booking_places(b.id, p_actor)),';
begin
  src := pg_get_functiondef('submit_signature_as(uuid, text, uuid, text, text, inet, text)'::regprocedure);
  if (length(src) - length(replace(src, a1, ''))) / length(a1) <> 1
     or (length(src) - length(replace(src, a2, ''))) / length(a2) <> 1
     or (length(src) - length(replace(src, a3, ''))) / length(a3) <> 1 then
    raise exception '0139: submit_signature_as does not contain the 0109 text once';
  end if;
  src := replace(src, a1, '  sig_id uuid;' || chr(10) || 'begin');
  src := replace(src, a2, '');
  src := replace(src, a3, '''complete'', complete,');
  execute src;

  src := pg_get_functiondef('attach_confirmation_as(uuid, uuid, text, text, text, inet, text, text)'::regprocedure);
  if (length(src) - length(replace(src, b1, ''))) / length(b1) <> 1 then
    raise exception '0139: attach_confirmation_as does not contain the 0109 text once';
  end if;
  execute replace(src, b1, '');
end $patch$;

-- ------------------------------------------------------------------ 2. project_planning
do $patch$
declare
  src text;
  a1 text := chr(10) || '                          ''waitingDossier'', assignment_waits_dossier(a) and a.confirmed_at is null,' ||
             chr(10) || '                          ''waiting'', case when a.confirmed_at is null then assignment_wait(a) end,';
begin
  src := pg_get_functiondef('project_planning(uuid)'::regprocedure);
  if (length(src) - length(replace(src, a1, ''))) / length(a1) <> 1 then
    raise exception '0139: project_planning does not contain the wait once';
  end if;
  execute replace(src, a1, '');
end $patch$;

-- ------------------------------------------------------------------ 3. the wait itself
drop function confirm_booking_places(uuid, uuid);
drop function assignment_waits_dossier(shift_assignments);
drop function assignment_wait(shift_assignments);
drop function booking_dossier_done(uuid);
