-- Maakt een account beheerder van Kordis (ARCHITECTUUR 3.46). Draai dit in Supabase, bij SQL Editor,
-- met het e-mailadres van het account in plaats van ADRES. Het account moet al bestaan.
-- Weghalen: delete from kordis_admins where profile_id = (select id from profiles where email = 'ADRES');

insert into kordis_admins (profile_id)
select id from profiles where email = lower('ADRES')
on conflict do nothing
returning profile_id;
