-- Alleen voor een testaccount dat in het dashboard is gemaakt (Users, Add user), buiten het registreren
-- om. Zo'n account heeft geen profiel en geen onderneming, en de app toont dan I3 (ARCHITECTUUR 3.40).
-- Dit geeft het een profiel, een bedrijf met de kern van de pilot, en het lidmaatschap als eigenaar.
-- Er worden geen akkoorden vastgelegd: die heeft niemand gegeven.
-- Plak dit in Supabase, SQL Editor, zet het e-mailadres goed en klik op Run. Een tweede keer doet niets.
with gebruiker as (
  select id, email from auth.users where email = lower(trim('test-04@kordis-proef.invalid'))   -- het e-mailadres
), profiel as (
  insert into profiles (id, first_name, last_name, email)
  select id, 'Test', 'Account', email from gebruiker
  on conflict (id) do nothing
  returning id
), bedrijf as (
  insert into organizations (kind, name, country_code, registration_kind, registration_number, sector_key, can_host_projects)
  select 'company', 'Testbedrijf', 'NL', 'kvk', '00000000', 'events', true
    from profiel
  returning id
), lid as (
  insert into org_members (org_id, profile_id, role, joined_at)
  select bedrijf.id, profiel.id, 'owner', now() from bedrijf, profiel
  returning org_id
)
insert into org_entitlements (org_id, module_key, source, valid_until)
select org_id, 'core', 'pilot', date '2027-09-30' from lid
returning org_id as nieuwe_onderneming;
