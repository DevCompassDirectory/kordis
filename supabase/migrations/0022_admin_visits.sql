-- Bezoek, het dashboard (step B.3, T4, ARCHITECTUUR 3.48). One function, one block at a time, so every
-- block loads and fails on its own. Only counts: never a row of page_views, never a person. Only for the
-- admin of Kordis with the code (is_kordis_admin). A day is a day in Dutch time.

create or replace function admin_visits(p_block text, p_days integer)
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  since timestamptz;
  before timestamptz;
  first_day date;
  result jsonb;
begin
  if not is_kordis_admin() or p_days not in (7, 30, 90) then return null; end if;
  first_day := (now() at time zone 'Europe/Amsterdam')::date - (p_days - 1);
  since := first_day::timestamp at time zone 'Europe/Amsterdam';
  before := (first_day - p_days)::timestamp at time zone 'Europe/Amsterdam';

  if p_block = 'totals' then
    select jsonb_build_object(
      'views', count(*) filter (where v.viewed_at >= since and v.cta is null),
      'views_before', count(*) filter (where v.viewed_at < since and v.cta is null),
      'visits', count(*) filter (where v.viewed_at >= since and v.entry and v.cta is null),
      'visits_before', count(*) filter (where v.viewed_at < since and v.entry and v.cta is null),
      'pilot', (select count(*) from pilot_applications where created_at >= since),
      'pilot_before', (select count(*) from pilot_applications where created_at >= before and created_at < since),
      'newsletter', (select count(*) from newsletter_subscriptions where confirmed_at >= since and unsubscribed_at is null),
      'newsletter_before', (select count(*) from newsletter_subscriptions where confirmed_at >= before and confirmed_at < since and unsubscribed_at is null))
      into result
      from page_views v where v.viewed_at >= before;
  elsif p_block = 'days' then
    select coalesce(jsonb_agg(jsonb_build_object('day', d.day, 'views', coalesce(c.views, 0)) order by d.day), '[]'::jsonb)
      into result
      from generate_series(first_day, (now() at time zone 'Europe/Amsterdam')::date, interval '1 day') as d(day)
      left join (
        select (viewed_at at time zone 'Europe/Amsterdam')::date as day, count(*) as views
          from page_views where viewed_at >= since and cta is null group by 1
      ) c on c.day = d.day::date;
  elsif p_block = 'pages' then
    select coalesce(jsonb_agg(jsonb_build_object('path', path, 'views', views, 'share', share) order by views desc, path), '[]'::jsonb)
      into result
      from (
        select path, count(*) as views, round(100.0 * count(*) / sum(count(*)) over (), 1) as share
          from page_views where viewed_at >= since and cta is null group by path order by 2 desc, 1 limit 10
      ) t;
  elsif p_block = 'referrers' then
    select coalesce(jsonb_agg(jsonb_build_object('host', host, 'visits', visits) order by visits desc, host), '[]'::jsonb)
      into result
      from (
        select referrer_host as host, count(*) as visits
          from page_views where viewed_at >= since and entry and cta is null group by 1 order by 2 desc, 1 limit 10
      ) t;
  elsif p_block = 'devices' then
    select jsonb_build_object(
      'mobile', count(*) filter (where device = 'mobile'),
      'desktop', count(*) filter (where device = 'desktop'))
      into result
      from page_views where viewed_at >= since and cta is null;
  elsif p_block = 'cta' then
    select coalesce(jsonb_agg(jsonb_build_object('path', path, 'place', cta, 'clicks', clicks) order by clicks desc, path, cta), '[]'::jsonb)
      into result
      from (
        select path, cta, count(*) as clicks
          from page_views where viewed_at >= since and cta is not null group by 1, 2 order by 3 desc, 1, 2 limit 20
      ) t;
  end if;
  return result;
end $$;

revoke execute on function admin_visits(text, integer) from public, anon;
grant execute on function admin_visits(text, integer) to authenticated;
