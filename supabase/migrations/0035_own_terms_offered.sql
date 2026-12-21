-- 1.4 Before a set is removed, the page says whether it disappears or goes to the archive (F6 4,
-- TEKSTEN-APP-M1 6). Only the owner of the set may ask; anyone else gets null.
create or replace function own_terms_offered(p_own_terms uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select case when has_org_role(o.org_id, array['owner']::org_role[]) then
           exists (select 1 from terms_sets t where (t.own_terms_id = o.id or t.id = o.terms_set_id) and terms_set_in_use(t.id))
         end
    from own_terms o
   where o.id = p_own_terms
$$;
revoke execute on function own_terms_offered(uuid) from public, anon;
grant execute on function own_terms_offered(uuid) to authenticated;
