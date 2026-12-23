-- Meldingen over regels en bronnen (step B.6, T2, DOSSIER 11.3, FLOWS PF-6 and BH-2, ARCHITECTUUR 3.75).
-- Who is signed in reports a country rule or a source with "Klopt dit niet meer?". A report changes nothing
-- by itself: a new version comes through DOSSIER and a migration (DOSSIER 11.2). The admin of Kordis reads
-- the reports with the flag and the code, and answers through answer-report, which mails the answer.

create table content_reports (
  id              uuid primary key default gen_random_uuid(),
  profile_id      uuid references profiles(id) on delete set null,
  email           text not null,
  kind            text not null check (kind in ('country_rule', 'source')),
  country_rule_id uuid references country_rules(id),
  country_code    char(2),
  subject         text not null check (length(subject) between 1 and 300),
  version         text check (length(version) <= 40),
  source_url      text check (length(source_url) <= 500),
  page            text check (length(page) <= 200),
  message         text not null check (length(message) between 1 and 4000),
  state           text not null default 'new' check (state in ('new', 'answered')),
  answer          text check (length(answer) between 1 and 4000),
  answered_at     timestamptz,
  answered_by     uuid references profiles(id) on delete set null,
  created_at      timestamptz not null default now(),
  check ((kind = 'country_rule') = (country_rule_id is not null)),
  check ((state = 'answered') = (answer is not null and answered_at is not null))
);

create index on content_reports (state, created_at desc);
create index on content_reports (profile_id, created_at desc);

alter table content_reports enable row level security;
-- deliberately no policy at all: only the functions below read and write here
revoke all on content_reports from anon, authenticated;

-- A report from who is signed in. For a country rule the database takes the name, the country, the version
-- and the source from the rule itself; for a source the app gives what the note showed. Ten a day at most.
create or replace function report_content(
  p_kind text,
  p_rule uuid default null,
  p_subject text default null,
  p_version text default null,
  p_url text default null,
  p_page text default null,
  p_message text default null)
returns text
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  my_email text;
  rule country_rules;
  said text := nullif(left(trim(coalesce(p_message, '')), 4000), '');
  subject_text text;
begin
  if me is null then return 'not_found'; end if;
  if said is null or p_kind not in ('country_rule', 'source') then return 'invalid_input'; end if;
  select email into my_email from profiles where id = me;
  if my_email is null then return 'not_found'; end if;
  if (select count(*) from content_reports where profile_id = me and created_at > now() - interval '1 day') >= 10 then
    return 'rate_limited';
  end if;

  if p_kind = 'country_rule' then
    select * into rule from country_rules where id = p_rule;
    if not found then return 'not_found'; end if;
    insert into content_reports (profile_id, email, kind, country_rule_id, country_code, subject, version, source_url, page, message)
    values (me, my_email, 'country_rule', rule.id, rule.country_code, left(coalesce(rule.name ->> 'nl', rule.requirement_key), 300),
            rule.version, rule.source_url, nullif(left(trim(coalesce(p_page, '')), 200), ''), said);
  else
    subject_text := nullif(left(trim(coalesce(p_subject, '')), 300), '');
    if subject_text is null then return 'invalid_input'; end if;
    insert into content_reports (profile_id, email, kind, subject, version, source_url, page, message)
    values (me, my_email, 'source', subject_text, nullif(left(trim(coalesce(p_version, '')), 40), ''),
            case when p_url ~ '^https://' then left(p_url, 500) end,
            nullif(left(trim(coalesce(p_page, '')), 200), ''), said);
  end if;
  return 'ok';
end $$;

-- The reports for the admin, the newest first: open only, or all.
create or replace function admin_reports(p_open boolean default true)
returns jsonb
language sql stable security definer set search_path = public as $$
  select case when is_kordis_admin() then
    coalesce((select jsonb_agg(jsonb_build_object(
                'id', r.id, 'kind', r.kind, 'country_code', r.country_code, 'subject', r.subject,
                'version', r.version, 'source_url', r.source_url, 'page', r.page, 'message', r.message,
                'email', r.email, 'state', r.state, 'answer', r.answer, 'answered_at', r.answered_at,
                'created_at', r.created_at) order by r.created_at desc)
                from (select * from content_reports
                       where not p_open or state = 'new'
                       order by created_at desc limit 200) r), '[]'::jsonb)
  end
$$;

-- When we last checked each part (DOSSIER 11.1): the current checklist and intake, the threshold that holds
-- now or comes next (the law starts on 31-12-2026), and the current rules per country with the oldest date.
create or replace function admin_check_dates()
returns jsonb
language sql stable security definer set search_path = public as $$
  select case when is_kordis_admin() then jsonb_build_object(
    'checklist', (select jsonb_build_object('version', version, 'checked', last_checked_at)
                    from checklist_versions where is_current order by created_at desc limit 1),
    'intake', (select jsonb_build_object('version', version, 'checked', last_checked_at)
                 from intake_versions where is_current order by created_at desc limit 1),
    'threshold', (select jsonb_build_object('version', version, 'checked', last_checked_at)
                    from legal_thresholds
                   where key = 'employment_presumption' and (valid_until is null or valid_until >= current_date)
                   order by valid_from limit 1),
    'countries', coalesce((select jsonb_agg(jsonb_build_object('country', country_code, 'version', version, 'checked', checked)
                                            order by country_code)
                             from (select country_code, max(version) as version, min(last_checked_at) as checked
                                     from country_rules
                                    where valid_from <= current_date and (valid_until is null or valid_until >= current_date)
                                    group by country_code) c), '[]'::jsonb))
  end
$$;

-- An answer from the admin, through answer-report (service role, the actor from the session at aal2). The
-- report goes to answered and the answer is kept with it; the log names the admin. Gives what the mail needs.
create or replace function admin_answer_report_as(p_actor uuid, p_report uuid, p_answer text)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  old content_reports;
  said text := nullif(left(trim(coalesce(p_answer, '')), 4000), '');
begin
  if not exists (select 1 from kordis_admins where profile_id = p_actor) then
    return jsonb_build_object('result', 'not_found');
  end if;
  if said is null then return jsonb_build_object('result', 'invalid_input'); end if;
  select * into old from content_reports where id = p_report for update;
  if not found then return jsonb_build_object('result', 'not_found'); end if;
  if old.state <> 'new' then return jsonb_build_object('result', 'already_answered'); end if;
  update content_reports
     set state = 'answered', answer = said, answered_at = now(), answered_by = p_actor
   where id = p_report;
  insert into audit_log (table_name, record_id, action, actor_id, org_id, before, after)
  values ('content_reports', p_report, 'admin_answer_report', p_actor, null,
          jsonb_build_object('state', old.state), jsonb_build_object('state', 'answered'));
  return jsonb_build_object('result', 'ok', 'email', old.email, 'subject', old.subject, 'country_code', old.country_code,
                            'answer', said);
end $$;

revoke execute on function report_content(text, uuid, text, text, text, text, text) from public, anon;
grant execute on function report_content(text, uuid, text, text, text, text, text) to authenticated;
revoke execute on function admin_reports(boolean) from public, anon;
grant execute on function admin_reports(boolean) to authenticated;
revoke execute on function admin_check_dates() from public, anon;
grant execute on function admin_check_dates() to authenticated;
revoke execute on function admin_answer_report_as(uuid, uuid, text) from public, anon, authenticated;
grant execute on function admin_answer_report_as(uuid, uuid, text) to service_role;

-- A report goes after a year, like a question through Contact (retention_days_contact).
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
  reports integer;
begin
  delete from contact_messages where created_at < now() - make_interval(days => contact_days);
  get diagnostics questions = row_count;
  delete from pilot_applications where created_at < now() - make_interval(days => contact_days);
  get diagnostics applications = row_count;
  delete from content_reports where created_at < now() - make_interval(days => contact_days);
  get diagnostics reports = row_count;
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
                            'invites', invites, 'newsletter', readers, 'content_reports', reports);
end;
$$;

revoke execute on function purge_expired() from public, anon, authenticated;
grant execute on function purge_expired() to service_role;
