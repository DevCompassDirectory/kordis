-- KORDIS-DATABASE 2.2: drie aanvullingen uit de architectuurcontrole van 19-12-2026

-- 1. De dag van vandaag is die in Nederland, niet die in UTC.
do $$
begin
  execute format('alter database %I set timezone to %L', current_database(), 'Europe/Amsterdam');
end $$;

-- 2. Begrenzen per afzender, voor de functies zonder sessie.
create table rate_limits (
  key_hash     text not null,            -- sha256 van het adres van de afzender of het e-mailadres
  action       text not null,            -- 'submit_contact', 'subscribe_newsletter', 'token_attempt', ...
  window_start timestamptz not null,
  hits         integer not null default 1 check (hits > 0),
  primary key (key_hash, action, window_start)
);

alter table rate_limits enable row level security;
-- bewust geen enkele policy: alleen edge functions (service role) lezen en schrijven hier

-- Telt een poging en zegt of hij nog binnen de grens valt.
create or replace function rate_limit_hit(p_key_hash text, p_action text, p_max integer, p_window interval)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  bucket timestamptz := to_timestamp(floor(extract(epoch from now()) / extract(epoch from p_window))
                                     * extract(epoch from p_window));
  total  integer;
begin
  insert into rate_limits (key_hash, action, window_start)
       values (p_key_hash, p_action, bucket)
  on conflict (key_hash, action, window_start) do update set hits = rate_limits.hits + 1
  returning hits into total;
  return total <= p_max;
end $$;

revoke execute on function rate_limit_hit(text, text, integer, interval) from public, anon, authenticated;
grant  execute on function rate_limit_hit(text, text, integer, interval) to service_role;

-- 3. Welke mail is wanneer verstuurd. Nodig voor herinneringen, voor opnieuw proberen en voor vragen van gebruikers.
create table mail_log (
  id            uuid primary key default gen_random_uuid(),
  kind          text not null,                    -- de sleutel uit KORDIS-TEKSTEN-MAILS, bv. 'job.invite'
  to_email      text not null,
  profile_id    uuid references profiles(id) on delete set null,
  subject_table text,
  subject_id    uuid,
  is_reminder   boolean not null default false,
  status        text not null default 'sent' check (status in ('sent', 'failed')),
  provider_id   text,
  error         text,
  created_at    timestamptz not null default now()
);

create index on mail_log (kind, subject_id, created_at desc);
create index on mail_log (lower(to_email), created_at desc);

alter table mail_log enable row level security;
-- bewust geen enkele policy: alleen edge functions (service role) lezen en schrijven hier
