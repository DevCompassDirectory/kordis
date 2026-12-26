-- P.17 Eigen agenda's, twee kanten op (H6 10, F5 10). The tables and the functions for saving and fetching are in
-- 0070. Here: what F5 shows of the own calendars, only to the person himself, and the run every half hour.

-- The busy times of his own calendars that count, for the calendar on F5: begin, end, a whole day, and the name he
-- gave the calendar. Never to anyone else; a planner only gets can or busy (shift_availability, F5 10).
create or replace function my_calendar_busy(from_day date, to_day date)
returns jsonb language sql stable security definer set search_path = public as $$
  select case when auth.uid() is null or from_day is null or to_day is null or to_day < from_day
                   or to_day - from_day > 366 then null
    else (select coalesce(jsonb_agg(jsonb_build_object(
                   'sourceId', s.id, 'sourceName', s.name,
                   'startsAt', t.starts_at, 'endsAt', t.ends_at, 'allDay', t.all_day)
                 order by t.starts_at, s.name), '[]'::jsonb)
            from calendar_busy_times t join calendar_sources s on s.id = t.source_id
           where s.profile_id = auth.uid() and s.counts
             and t.starts_at < ((to_day + 1)::timestamp at time zone 'Europe/Amsterdam')
             and t.ends_at > (from_day::timestamp at time zone 'Europe/Amsterdam')) end
$$;
revoke execute on function my_calendar_busy(date, date) from public, anon;
grant execute on function my_calendar_busy(date, date) to authenticated;

-- Every half hour fetch-calendars, like send-reminders (0064): with the cron secret from the vault. Without
-- pg_cron, pg_net or the vault (the local test database) nothing is scheduled.
do $$
begin
  if not exists (select 1 from pg_available_extensions where name = 'pg_cron')
     or not exists (select 1 from pg_available_extensions where name = 'pg_net')
     or not exists (select 1 from pg_namespace where nspname = 'vault') then
    raise notice 'fetch-calendars is not scheduled: pg_cron, pg_net or the vault is missing';
    return;
  end if;
  create extension if not exists pg_cron;
  create extension if not exists pg_net;
  perform cron.unschedule(jobid) from cron.job where jobname = 'fetch-calendars';
  perform cron.schedule('fetch-calendars', '*/30 * * * *', $cron$
    select net.http_post(
      url := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url')
             || '/functions/v1/fetch-calendars',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')),
      body := '{}'::jsonb)
  $cron$);
end $$;
