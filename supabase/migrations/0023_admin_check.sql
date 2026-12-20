-- Whether an actor is the admin of Kordis, for an edge function that has already checked the session and
-- the code (step B.4, save-post, ARCHITECTUUR 3.49). Only for the service role: the browser asks
-- is_kordis_admin() with its own token.

create or replace function kordis_admin_check(p_actor uuid)
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from kordis_admins where profile_id = p_actor)
$$;

revoke execute on function kordis_admin_check(uuid) from public, anon, authenticated;
grant execute on function kordis_admin_check(uuid) to service_role;
