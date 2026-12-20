-- Een pilotbedrijf uitnodigen (stap 0.5, ARCHITECTUUR 3.39), tot invite-pilot er is (stap 0.7) en het
-- beheer (B.2). Plak dit in Supabase, SQL Editor, vervang het e-mailadres en klik op Run.
-- Je krijgt de link terug. Stuur die zelf naar het bedrijf; hij geldt veertien dagen (link_days_invite).
-- In de database staat alleen de afdruk van het token, zoals bij elke link (DATABASE 3.5).
with nieuw as (
  select translate(encode(extensions.gen_random_bytes(32), 'base64'), '+/=', '-_') as token
), opgeslagen as (
  insert into access_tokens (purpose, token_hash, email, expires_at)
  select 'pilot_invite',
         encode(extensions.digest(token, 'sha256'), 'hex'),
         lower(trim('naam@bedrijf.nl')),                                  -- het e-mailadres
         now() + make_interval(days => setting_int('link_days_invite'))
  from nieuw
  returning email, expires_at
)
select 'https://kordis-iota.vercel.app/registreren/bedrijf?uitnodiging=' || nieuw.token as link,
       opgeslagen.email,
       opgeslagen.expires_at as geldig_tot
from nieuw, opgeslagen;
