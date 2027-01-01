-- 0137 Uitvragen shows per shift whether someone stands on it voorlopig or vast (Pascal 01-01, ARCHITECTUUR 3.197).
-- An answer of a zzp'er said only Ingepland (outcome assigned), also while his place is still voorlopig. Now each
-- answer says firm: his place on that shift is vastgelegd (confirmed_at) and still holds. The counts of a supplier say
-- per shift how many of his names the planner put on a place (chosen) and how many of those are vast.

do $$
declare
  src text := pg_get_functiondef('ask_answers(uuid,boolean)'::regprocedure);
  old text := $a$'decision', r.terms_decision,$a$;
begin
  if (length(src) - length(replace(src, old, ''))) / length(old) <> 1 then
    raise exception '0137: ask_answers does not contain % exactly once', old;
  end if;
  execute replace(src, old, $a$'firm', r.outcome is not distinct from 'assigned' and exists (
        select 1 from inquiry_recipients rc2 join bookings b on b.connection_id = rc2.connection_id
          join shift_assignments a on a.booking_id = b.id
         where rc2.id = r.recipient_id and a.shift_id = it.shift_id and a.confirmed_at is not null
           and slot_holds(assignment_state(a))),
      'decision', r.terms_decision,$a$);
end $$;

do $$
declare
  src text;
  edits text[] := array[
    $a$'filled', g.filled, 'unavailable', g.unavailable,$a$,
    $a$'filled', g.filled, 'placed', g.placed, 'firm', g.firm, 'unavailable', g.unavailable,$a$,
    $a$count(*) filter (where sl.state = 'unavailable') as unavailable,$a$,
    $a$count(*) filter (where sl.state = 'unavailable') as unavailable,
                                          count(*) filter (where a.chosen_at is not null and slot_holds(assignment_state(a))) as placed,
                                          count(*) filter (where a.chosen_at is not null and a.confirmed_at is not null
                                                             and slot_holds(assignment_state(a))) as firm,$a$];
begin
  src := pg_get_functiondef('project_asks(uuid)'::regprocedure);
  for i in 0 .. array_length(edits, 1) / 2 - 1 loop
    if (length(src) - length(replace(src, edits[i * 2 + 1], ''))) / length(edits[i * 2 + 1]) <> 1 then
      raise exception '0137: project_asks does not contain % exactly once', edits[i * 2 + 1];
    end if;
    src := replace(src, edits[i * 2 + 1], edits[i * 2 + 2]);
  end loop;
  execute src;
end $$;
