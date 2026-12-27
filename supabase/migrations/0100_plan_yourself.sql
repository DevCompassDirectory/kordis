-- 0100 Jezelf inplannen (ARCHITECTUUR 3.99, 3.132).
--
-- Eigen personeel is everyone who is an active member of the company, except crew (ARCHITECTUUR 3.99). plan_member
-- and planning_board already go by that; team_candidates took only employees, so an owner, planner or project lead
-- could not choose himself, or a colleague, under Eigen mensen in Inhuur.
do $$
declare
  def text := pg_get_functiondef('team_candidates(uuid, uuid[], uuid[])'::regprocedure);
  anchor text := 'where m.org_id = p.org_id and m.is_active and m.role = ''employee'') x),';
begin
  if position(anchor in def) = 0 then
    raise exception '0100: team_candidates has changed, the anchor is missing';
  end if;
  execute replace(def, anchor, 'where m.org_id = p.org_id and m.is_active and m.role <> ''crew'') x),');
end $$;
