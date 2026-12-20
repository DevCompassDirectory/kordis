-- Fouten in de app (step B.7, T6, ARCHITECTUUR 3.52). Reads client_errors for the admin of Kordis with
-- the code (is_kordis_admin), one block at a time. Only the columns of client_errors: a row never names a
-- person, and report-error scrubbed the message before it was written (ARCHITECTUUR 3.37). Read only.

create or replace function admin_errors(
  p_block text,
  p_before timestamptz default null,
  p_reference text default null,
  p_days integer default 7)
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  wanted text;
  result jsonb;
begin
  if not is_kordis_admin() then return null; end if;

  if p_block = 'latest' then
    with page as (
      select occurred_at, reference, message, stack, route, release, browser, device
        from client_errors
       where occurred_at < coalesce(p_before, 'infinity'::timestamptz)
       order by occurred_at desc, id desc
       limit 51)
    select jsonb_build_object(
      'rows', coalesce((select jsonb_agg(to_jsonb(p) order by p.occurred_at desc)
                          from (select * from page order by occurred_at desc limit 50) p), '[]'::jsonb),
      'more', (select count(*) > 50 from page))
      into result;
  elsif p_block = 'find' then
    wanted := upper(regexp_replace(coalesce(p_reference, ''), '\s', '', 'g'));
    if wanted !~ '^[A-Z0-9]{8}$' then return '[]'::jsonb; end if;
    select coalesce(jsonb_agg(jsonb_build_object(
             'occurred_at', occurred_at, 'reference', reference, 'message', message, 'stack', stack,
             'route', route, 'release', release, 'browser', browser, 'device', device) order by occurred_at desc), '[]'::jsonb)
      into result
      from client_errors where reference = wanted;
  elsif p_block = 'frequent' then
    if p_days not in (7, 30, 90) then return null; end if;
    select coalesce(jsonb_agg(jsonb_build_object('message', message, 'route', route, 'count', n, 'last', last)
                              order by n desc, last desc), '[]'::jsonb)
      into result
      from (select message, route, count(*) as n, max(occurred_at) as last
              from client_errors
             where occurred_at >= now() - make_interval(days => p_days)
             group by message, route
             order by n desc, last desc
             limit 20) f;
  else
    return null;
  end if;
  return result;
end;
$$;

revoke execute on function admin_errors(text, timestamptz, text, integer) from public, anon;
grant execute on function admin_errors(text, timestamptz, text, integer) to authenticated;
