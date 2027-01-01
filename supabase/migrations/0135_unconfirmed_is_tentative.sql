-- Vast is what the planner makes firm (ARCHITECTUUR 3.197, 01-01, Pascal). A yes or an accepted job is not vast: the
-- planner has the last word, and only Vastleggen tells the person. So a place on an accepted job that the planner
-- did not make firm yet (hired before 0134, or hired from Inhuren) comes off without a message, like a voorlopig one.

do $$
declare
  src text := pg_get_functiondef('clear_assignment(uuid,uuid,boolean)'::regprocedure);
  old text := '  if a.state = ''provisional'' then';
  new text := '  if a.state = ''provisional''
     or (not p_tell and a.kind = ''booking'' and a.confirmed_at is null and a.state in (''accepted'', ''awaiting_times'')) then';
begin
  if position(old in src) = 0 then raise exception '0135: clear_assignment changed'; end if;
  execute replace(src, old, new);
end $$;
