-- Fouten in de app, zelf opgevangen (ARCHITECTUUR 3.37). Tot het beheer er is.
-- Wat het doet: leest alleen, en verandert niets. Plak het in Supabase, bij SQL Editor, en draai het.
-- Elke vraag staat los: selecteer er een en draai alleen die. Een rij blijft negentig dagen.

-- 1. De laatste fouten, met het kenmerk dat iemand kan doorgeven
select occurred_at, reference, message, route, release, browser, device
from client_errors
order by occurred_at desc
limit 50;

-- 2. Een kenmerk opzoeken, met waar in de code het gebeurde
select occurred_at, message, stack, route, release, browser, device
from client_errors
where reference = 'K7Q2M9XA';

-- 3. Welke fouten het vaakst voorkomen, de laatste zeven dagen
select message, route, count(*) as keer, max(occurred_at) as laatst
from client_errors
where occurred_at > now() - interval '7 days'
group by message, route
order by keer desc
limit 20;
