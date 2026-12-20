-- Beheerders (step B.9, T8, ARCHITECTUUR 3.54). The admin of Kordis with the code sees who may enter the
-- admin, adds an existing account by its address, or removes one. The last admin cannot go, and nobody
-- removes himself. Every change is a row in audit_log. supabase/admin/beheerder.sql stays for the first.

create or replace function admin_admins()
returns table (profile_id uuid, name text, email text, added_at timestamptz, has_code boolean, is_self boolean)
language sql stable security definer set search_path = public, auth as $$
  select a.profile_id, trim(p.first_name || ' ' || p.last_name), p.email, a.added_at,
         exists (select 1 from auth.mfa_factors f where f.user_id = a.profile_id and f.status::text = 'verified'),
         a.profile_id = auth.uid()
    from kordis_admins a join profiles p on p.id = a.profile_id
   where is_kordis_admin()
   order by a.added_at, p.email
$$;

create or replace function admin_add_admin(p_email text)
returns text
language plpgsql security definer set search_path = public as $$
declare
  found_id uuid;
begin
  if not is_kordis_admin() then return 'not_found'; end if;
  select id into found_id from profiles where lower(email) = lower(trim(coalesce(p_email, '')));
  if found_id is null then return 'no_account'; end if;
  if exists (select 1 from kordis_admins where profile_id = found_id) then return 'already'; end if;
  insert into kordis_admins (profile_id) values (found_id);
  perform admin_log('kordis_admins', found_id, 'admin_add_admin', null, jsonb_build_object('profile_id', found_id));
  return 'ok';
end;
$$;

create or replace function admin_remove_admin(p_profile uuid)
returns text
language plpgsql security definer set search_path = public as $$
declare
  removed kordis_admins;
begin
  if not is_kordis_admin() then return 'not_found'; end if;
  if p_profile = auth.uid() then return 'self'; end if;
  -- Locked, so two admins removing each other at once cannot leave nobody.
  perform 1 from kordis_admins for update;
  if not exists (select 1 from kordis_admins where profile_id = p_profile) then return 'not_found'; end if;
  if (select count(*) from kordis_admins) <= 1 then return 'last'; end if;
  delete from kordis_admins where profile_id = p_profile returning * into removed;
  perform admin_log('kordis_admins', p_profile, 'admin_remove_admin', to_jsonb(removed), null);
  return 'ok';
end;
$$;

revoke execute on function admin_admins() from public, anon;
grant execute on function admin_admins() to authenticated;
revoke execute on function admin_add_admin(text) from public, anon;
grant execute on function admin_add_admin(text) to authenticated;
revoke execute on function admin_remove_admin(uuid) from public, anon;
grant execute on function admin_remove_admin(uuid) to authenticated;
