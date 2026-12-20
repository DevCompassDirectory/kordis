-- The retention periods that the privacy statement promises (B2 4, ARCHITECTUUR 3.30): a question via
-- Contact and a pilot sign-up go after a year, a row of mail_log after ninety days, a count of attempts
-- after a day. One function does it; pg_cron runs it every night where it is there (the project), the
-- database test calls it itself. Only the service role may call it.

insert into app_settings (key, value, description) values
  ('retention_days_contact', '365', 'Een vraag via Contact en een aanmelding voor de pilot worden na zoveel dagen verwijderd'),
  ('retention_days_mail_log', '90', 'Een regel van mail_log wordt na zoveel dagen verwijderd');

create or replace function purge_expired()
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  contact_days integer := (select value::integer from app_settings where key = 'retention_days_contact');
  mail_days integer := (select value::integer from app_settings where key = 'retention_days_mail_log');
  questions integer;
  applications integer;
  mails integer;
  limits integer;
begin
  delete from contact_messages where created_at < now() - make_interval(days => contact_days);
  get diagnostics questions = row_count;
  delete from pilot_applications where created_at < now() - make_interval(days => contact_days);
  get diagnostics applications = row_count;
  delete from mail_log where created_at < now() - make_interval(days => mail_days);
  get diagnostics mails = row_count;
  delete from rate_limits where window_start < now() - interval '1 day';
  get diagnostics limits = row_count;
  return jsonb_build_object('contact_messages', questions, 'pilot_applications', applications, 'mail_log', mails, 'rate_limits', limits);
end;
$$;

revoke execute on function purge_expired() from public, anon, authenticated;
grant execute on function purge_expired() to service_role;

-- Every night at 03:15 UTC. Without pg_cron (the local database test) there is nothing to plan.
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.unschedule(jobid) from cron.job where jobname = 'purge-expired';
    perform cron.schedule('purge-expired', '15 3 * * *', 'select public.purge_expired()');
  end if;
end;
$$;
