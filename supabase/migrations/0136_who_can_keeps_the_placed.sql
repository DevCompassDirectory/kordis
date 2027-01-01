-- 0136 Wie kan keeps everyone who said yes, also who stands on a place (ARCHITECTUUR 3.197: "Wie kan toont
-- iedereen met een ja, ook wie al ergens staat (Op 1, Op 2)"). project_provisional gave only the yes answers not yet
-- placed and the names of a supplier not yet chosen, so a person on all his shifts was gone from Wie kan.
--
-- Now it also gives a yes that was placed (outcome assigned) while his place on that shift still holds (slot_holds, as
-- project_places counts it: a cancelled or declined job, or a shift he declined, is no place), and a chosen name of a
-- supplier. Each answer says so in placed. The page counts Op N from the places, and leaves the placed answers out of
-- Laten weten and of Vervalt binnenkort.
--
-- project_planning gives each place the profile behind it, so Wie kan knows one of your own people on a place as
-- zzp'er or crew by who he is, not by his name.

do $$
declare
  src text;
  edits text[] := array[
    -- A yes says whether it stands on a place.
    $a$'asksTerms', r.terms_decision$a$,
    $a$'placed', r.outcome is not distinct from 'assigned', 'asksTerms', r.terms_decision$a$,
    -- A placed yes stays, as long as his place on that shift holds.
    $a$and (r.outcome is null or r.outcome = 'lapsed') and sh.removed_at is null$a$,
    $a$and (r.outcome is null or r.outcome = 'lapsed'
            or r.outcome = 'assigned' and exists (
              select 1 from bookings b join shift_assignments a2 on a2.booking_id = b.id
               where b.connection_id = c.id and b.project_id = p.id and a2.shift_id = it.shift_id
                 and slot_holds(assignment_state(a2))))
       and sh.removed_at is null$a$,
    $a$and (r.outcome is null and r.valid_until >= current_date - 7$a$,
    $a$and (r.outcome = 'assigned' or r.outcome is null and r.valid_until >= current_date - 7$a$,
    -- A name of a supplier says whether it was chosen, and stays once chosen.
    $a$'lapsed', false, 'missing'$a$,
    $a$'lapsed', false, 'placed', a.chosen_at is not null, 'missing'$a$,
    $a$and a.kind = 'crew' and a.chosen_at is null$a$,
    $a$and a.kind = 'crew'$a$];
begin
  src := pg_get_functiondef('project_provisional(uuid)'::regprocedure);
  for i in 0 .. array_length(edits, 1) / 2 - 1 loop
    if (length(src) - length(replace(src, edits[i * 2 + 1], ''))) / length(edits[i * 2 + 1]) <> 1 then
      raise exception '0136: project_provisional does not contain % exactly once', edits[i * 2 + 1];
    end if;
    src := replace(src, edits[i * 2 + 1], edits[i * 2 + 2]);
  end loop;
  execute src;
end $$;

do $$
declare
  src text := pg_get_functiondef('project_planning(uuid)'::regprocedure);
  old text := $a$'bookingId', a.booking_id, 'memberId', a.org_member_id,$a$;
begin
  if (length(src) - length(replace(src, old, ''))) / length(old) <> 1 then
    raise exception '0136: project_planning does not contain % exactly once', old;
  end if;
  execute replace(src, old, $a$'bookingId', a.booking_id, 'memberId', a.org_member_id, 'profileId', assignment_profile(a),$a$);
end $$;
