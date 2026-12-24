-- Step 2.19, the main flow as a test in Playwright (ARCHITECTUUR 3.81). A test account has an address on
-- the test domain @kordis-proef.invalid (ARCHITECTUUR 3.8). A mail to such an address can never arrive:
-- .invalid is no real domain. The functions therefore put it here instead of sending it to Brevo, so the
-- test can read the link in it. Only the server reads and writes this table; the browser never.
-- A mail stays a day.

create table test_mails (
  id          uuid primary key default gen_random_uuid(),
  kind        text not null,
  to_email    text not null check (lower(to_email) like '%@kordis-proef.invalid'),
  subject     text not null,
  text        text not null,
  created_at  timestamptz not null default now()
);

create index on test_mails (lower(to_email), created_at desc);

alter table test_mails enable row level security;
revoke all on test_mails from public, anon, authenticated;
grant select, insert, delete on test_mails to service_role;

create or replace function purge_test_mails()
returns integer language plpgsql security definer set search_path = public as $$
declare
  gone integer;
begin
  delete from test_mails where created_at < now() - interval '1 day';
  get diagnostics gone = row_count;
  return gone;
end;
$$;

revoke execute on function purge_test_mails() from public, anon, authenticated;
grant execute on function purge_test_mails() to service_role;

-- Every night at 03:20 UTC. Without pg_cron (the local database test) there is nothing to plan.
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.unschedule(jobid) from cron.job where jobname = 'purge-test-mails';
    perform cron.schedule('purge-test-mails', '20 3 * * *', 'select public.purge_test_mails()');
  end if;
end;
$$;
