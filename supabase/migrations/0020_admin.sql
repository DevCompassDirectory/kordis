-- Wie het beheer in mag (step B.1, ARCHITECTUUR 3.46). A flag for Kordis itself, apart from the roles
-- of a company. Every function of the admin asks is_kordis_admin() first. Removing a row counts at once.

create table kordis_admins (
  profile_id uuid primary key references profiles (id) on delete cascade,
  added_at timestamptz not null default now()
);

-- Row level security on and no policy: nobody reads or changes this table from the browser.
alter table kordis_admins enable row level security;
revoke all on kordis_admins from public, anon, authenticated;

create or replace function is_kordis_admin()
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from kordis_admins where profile_id = auth.uid())
$$;

revoke execute on function is_kordis_admin() from public, anon;
grant execute on function is_kordis_admin() to authenticated;
