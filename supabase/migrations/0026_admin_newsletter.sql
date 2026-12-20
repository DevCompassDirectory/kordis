-- Nieuwsbrief (step B.8, T7, ARCHITECTUUR 3.53). The admin of Kordis with the code reads who is on the
-- list, who has not confirmed and who unsubscribed. Read only: nobody is subscribed from here. And the
-- privacy statement (pilot 0.6) says an address goes thirty days after unsubscribing, or thirty days
-- after the request when it was never confirmed. purge_expired() does both, and removes their tokens.

insert into app_settings (key, value, description) values
  ('retention_days_newsletter_unsubscribed', '30', 'Een afgemeld adres voor de nieuwsbrief wordt na zoveel dagen verwijderd'),
  ('retention_days_newsletter_unconfirmed', '30', 'Een niet bevestigde aanmelding voor de nieuwsbrief wordt na zoveel dagen verwijderd');

-- The state of an address, as T7 shows it.
create or replace function newsletter_state(s newsletter_subscriptions)
returns text language sql immutable as $$
  select case when s.unsubscribed_at is not null then 'unsubscribed'
              when s.confirmed_at is not null then 'subscribed'
              else 'pending' end
$$;

create or replace function admin_newsletter(p_state text, p_before timestamptz default null, p_search text default null)
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  wanted text := nullif(lower(trim(coalesce(p_search, ''))), '');
  result jsonb;
begin
  if not is_kordis_admin() or p_state not in ('subscribed', 'pending', 'unsubscribed') then return null; end if;
  with matching as (
    select s.email, s.source, s.requested_at, s.confirmed_at, s.unsubscribed_at,
           case p_state when 'subscribed' then s.confirmed_at
                        when 'unsubscribed' then s.unsubscribed_at
                        else s.requested_at end as at
      from newsletter_subscriptions s
     where newsletter_state(s) = p_state
       and (wanted is null or position(wanted in s.email) > 0)),
  page as (
    select * from matching
     where at < coalesce(p_before, 'infinity'::timestamptz)
     order by at desc, email
     limit 51)
  select jsonb_build_object(
    'rows', coalesce((select jsonb_agg(jsonb_build_object(
                        'email', p.email, 'source', p.source, 'requested_at', p.requested_at,
                        'confirmed_at', p.confirmed_at, 'unsubscribed_at', p.unsubscribed_at, 'at', p.at)
                        order by p.at desc, p.email)
                        from (select * from page order by at desc, email limit 50) p), '[]'::jsonb),
    'more', (select count(*) > 50 from page))
    into result;
  return result;
end;
$$;

create or replace function admin_newsletter_counts()
returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not is_kordis_admin() then return null; end if;
  return (select jsonb_build_object(
            'subscribed', count(*) filter (where newsletter_state(s) = 'subscribed'),
            'pending', count(*) filter (where newsletter_state(s) = 'pending'),
            'unsubscribed', count(*) filter (where newsletter_state(s) = 'unsubscribed'))
            from newsletter_subscriptions s);
end;
$$;

revoke execute on function admin_newsletter(text, timestamptz, text) from public, anon;
grant execute on function admin_newsletter(text, timestamptz, text) to authenticated;
revoke execute on function admin_newsletter_counts() from public, anon;
grant execute on function admin_newsletter_counts() to authenticated;

create or replace function purge_expired()
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  contact_days integer := (select value::integer from app_settings where key = 'retention_days_contact');
  mail_days integer := (select value::integer from app_settings where key = 'retention_days_mail_log');
  view_days integer := (select value::integer from app_settings where key = 'retention_days_page_views');
  error_days integer := (select value::integer from app_settings where key = 'retention_days_client_errors');
  invite_days integer := (select value::integer from app_settings where key = 'retention_days_invites');
  gone_days integer := (select value::integer from app_settings where key = 'retention_days_newsletter_unsubscribed');
  open_days integer := (select value::integer from app_settings where key = 'retention_days_newsletter_unconfirmed');
  questions integer;
  applications integer;
  mails integer;
  limits integer;
  views integer;
  errors integer;
  invites integer;
  readers integer;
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
  delete from access_tokens
   where purpose in ('org_invite', 'pilot_invite')
     and coalesce(used_at, revoked_at, expires_at) < now() - make_interval(days => invite_days);
  get diagnostics invites = row_count;
  with gone as (
    delete from newsletter_subscriptions
     where (unsubscribed_at is not null and unsubscribed_at < now() - make_interval(days => gone_days))
        or (confirmed_at is null and requested_at < now() - make_interval(days => open_days))
    returning id),
  tokens as (
    delete from access_tokens
     where purpose in ('newsletter_confirm', 'newsletter_unsubscribe') and subject_id in (select id from gone))
  select count(*) into readers from gone;
  return jsonb_build_object('contact_messages', questions, 'pilot_applications', applications, 'mail_log', mails,
                            'rate_limits', limits, 'page_views', views, 'client_errors', errors,
                            'invites', invites, 'newsletter', readers);
end;
$$;

revoke execute on function purge_expired() from public, anon, authenticated;
grant execute on function purge_expired() to service_role;
