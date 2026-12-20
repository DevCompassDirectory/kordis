-- Errors in the app, caught by ourselves (ARCHITECTUUR 3.37, I01-I03 open punt 1). One row per unexpected
-- error. Nothing that points to a person: no address of the connection, no real address of the page
-- (only its pattern, such as /projecten/:id), no token of a link, no content of a dossier. Only the
-- edge function report-error writes here, with the service role; nobody reads it from a browser.
-- A row goes after ninety days.

create table client_errors (
  id           bigint generated always as identity primary key,
  occurred_at  timestamptz not null default now(),
  reference    text not null check (reference ~ '^[A-Z0-9]{8}$'),
  message      text not null check (length(message) between 1 and 300),
  stack        text check (length(stack) <= 2000),
  route        text check (route ~ '^/[A-Za-z0-9/:_.*-]*$' and length(route) <= 200),
  release      text check (release ~ '^[a-z0-9.-]+$' and length(release) <= 40),
  browser      text check (browser in ('chrome', 'safari', 'firefox', 'edge', 'other')),
  device       text check (device in ('mobile', 'desktop'))
);

create index on client_errors (occurred_at);

alter table client_errors enable row level security;
-- deliberately no policy: only the edge function (service role) writes, and later the beheer reads via a function

insert into app_settings (key, value, description) values
  ('retention_days_client_errors', '90', 'Een rij van client_errors wordt na zoveel dagen verwijderd');

create or replace function purge_expired()
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  contact_days integer := (select value::integer from app_settings where key = 'retention_days_contact');
  mail_days integer := (select value::integer from app_settings where key = 'retention_days_mail_log');
  view_days integer := (select value::integer from app_settings where key = 'retention_days_page_views');
  error_days integer := (select value::integer from app_settings where key = 'retention_days_client_errors');
  questions integer;
  applications integer;
  mails integer;
  limits integer;
  views integer;
  errors integer;
begin
  delete from contact_messages where created_at < now() - make_interval(days => contact_days);
  get diagnostics questions = row_count;
  delete from pilot_applications where created_at < now() - make_interval(days => contact_days);
  get diagnostics applications = row_count;
  delete from mail_log where created_at < now() - make_interval(days => mail_days);
  get diagnostics mails = row_count;
  delete from rate_limits where window_start < now() - interval '1 day';
  get diagnostics limits = row_count;
  delete from page_views where viewed_at < now() - make_interval(days => view_days);
  get diagnostics views = row_count;
  delete from client_errors where occurred_at < now() - make_interval(days => error_days);
  get diagnostics errors = row_count;
  return jsonb_build_object('contact_messages', questions, 'pilot_applications', applications, 'mail_log', mails,
                            'rate_limits', limits, 'page_views', views, 'client_errors', errors);
end;
$$;

revoke execute on function purge_expired() from public, anon, authenticated;
grant execute on function purge_expired() to service_role;
