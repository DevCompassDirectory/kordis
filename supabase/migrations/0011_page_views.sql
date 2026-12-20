-- The own count of visits to the site (ARCHITECTUUR 3.31). One row per page that is looked at, and
-- per click on the primary action. Nothing that points to a person: no address of the connection,
-- no browser, no number that recognises a visitor. Only the edge function track-visit writes here,
-- with the service role; nobody reads it from a browser. A row goes after thirteen months.

create table page_views (
  id            bigint generated always as identity primary key,
  viewed_at     timestamptz not null default now(),
  path          text not null check (path ~ '^/[a-z0-9/-]*$' and length(path) <= 200),
  referrer_host text check (referrer_host ~ '^[a-z0-9.-]+$' and length(referrer_host) <= 253),
  entry         boolean not null default false,
  device        text not null check (device in ('mobile', 'desktop')),
  cta           text check (cta ~ '^[a-z0-9-]+$' and length(cta) <= 60)
);

create index on page_views (viewed_at);

alter table page_views enable row level security;
-- deliberately no policy: only the edge function (service role) writes, and later the dashboard reads via a function

insert into app_settings (key, value, description) values
  ('retention_days_page_views', '395', 'Een rij van page_views wordt na zoveel dagen verwijderd');

create or replace function purge_expired()
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  contact_days integer := (select value::integer from app_settings where key = 'retention_days_contact');
  mail_days integer := (select value::integer from app_settings where key = 'retention_days_mail_log');
  view_days integer := (select value::integer from app_settings where key = 'retention_days_page_views');
  questions integer;
  applications integer;
  mails integer;
  limits integer;
  views integer;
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
  return jsonb_build_object('contact_messages', questions, 'pilot_applications', applications, 'mail_log', mails, 'rate_limits', limits, 'page_views', views);
end;
$$;

revoke execute on function purge_expired() from public, anon, authenticated;
grant execute on function purge_expired() to service_role;
