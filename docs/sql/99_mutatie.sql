-- tegenproef: drie beschermingen bewust weghalen. De test moet dit merken
create or replace function can_see_phone(target_profile uuid) returns boolean language sql stable as $$ select true $$;
create or replace function project_role_has_invites(target_role uuid) returns boolean language sql stable as $$ select false $$;
drop policy inquiry_responses_select on inquiry_responses;
create policy inquiry_responses_select on inquiry_responses for select using (true);
