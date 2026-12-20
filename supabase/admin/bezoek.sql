-- Bezoek aan de site, de eigen telling (ARCHITECTUUR 3.31). Tot het dashboard T4 er is.
-- Wat het doet: leest alleen, en verandert niets. Plak het in Supabase, bij SQL Editor, en draai het.
-- Elke vraag staat los: selecteer er een en draai alleen die. De periode staat bovenaan elke vraag:
-- verander '30 days' in '7 days' of '90 days'. Een bezoek is een schatting: een eerste pagina
-- die niet vanaf de eigen site is geopend. Zonder cookie weet de telling niet wie terugkomt.

-- 1. Per dag: bekeken pagina's en bezoeken
select viewed_at::date as dag,
       count(*) filter (where cta is null) as paginas,
       count(*) filter (where entry and cta is null) as bezoeken
from page_views
where viewed_at > now() - interval '30 days'
group by 1
order by 1;

-- 2. De meest bekeken pagina's
select path as pagina,
       count(*) as keer,
       round(100.0 * count(*) / sum(count(*)) over (), 1) as procent
from page_views
where viewed_at > now() - interval '30 days' and cta is null
group by 1
order by 2 desc
limit 10;

-- 3. Waar bezoekers vandaan komen
select coalesce(referrer_host, 'Direct') as herkomst,
       count(*) as bezoeken
from page_views
where viewed_at > now() - interval '30 days' and entry and cta is null
group by 1
order by 2 desc
limit 10;

-- 4. Telefoon of computer
select device as apparaat,
       count(*) as paginas,
       round(100.0 * count(*) / sum(count(*)) over (), 1) as procent
from page_views
where viewed_at > now() - interval '30 days' and cta is null
group by 1;

-- 5. Klikken op de knop van de pilot, per plek en per pagina
select cta as plek,
       path as pagina,
       count(*) as klikken
from page_views
where viewed_at > now() - interval '30 days' and cta is not null
group by 1, 2
order by 3 desc;

-- 6. De aanmeldingen in dezelfde periode, om naast de klikken te leggen
select (select count(*) from pilot_applications where created_at > now() - interval '30 days') as pilot,
       (select count(*) from newsletter_subscriptions where confirmed_at > now() - interval '30 days' and unsubscribed_at is null) as nieuwsbrief;
