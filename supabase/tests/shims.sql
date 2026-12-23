-- Alleen voor de test: bootst na wat Supabase zelf al heeft. Nooit naar Supabase sturen.
-- Vervangers voor Supabase, alleen voor de test
create extension if not exists pgcrypto;

do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role nologin bypassrls; end if;
end $$;

create schema auth;
create table auth.users (id uuid primary key default gen_random_uuid(), email text);
alter table auth.users add column email_confirmed_at timestamptz default now();
-- The columns of a change of address, as Supabase has them (for 0016).
alter table auth.users add column email_change varchar default '', add column email_change_token_new varchar default '',
  add column email_change_token_current varchar default '', add column email_change_confirm_status smallint default 0,
  add column email_change_sent_at timestamptz, add column last_sign_in_at timestamptz;
create table auth.one_time_tokens (id uuid primary key default gen_random_uuid(), user_id uuid, token_type text, token_hash text);
create or replace function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;
-- The claims of the session, as Supabase gives them: the sub and the assurance level (for 0021).
create or replace function auth.jwt() returns jsonb language sql stable as $$
  select jsonb_strip_nulls(jsonb_build_object(
    'sub', nullif(current_setting('request.jwt.claim.sub', true), ''),
    'aal', nullif(current_setting('request.jwt.claim.aal', true), '')))
$$;
-- The second step of signing in, as Supabase has it (for 0021).
create table auth.mfa_factors (id uuid primary key default gen_random_uuid(), user_id uuid, factor_type text, status text);
grant usage on schema auth to anon, authenticated, service_role;

create schema storage;
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
-- When a file was made, as Supabase has it (for the copies of 0059).
alter table storage.objects add column created_at timestamptz default now();
create or replace function storage.foldername(name text) returns text[] language sql immutable as $$
  select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1]
$$;
grant usage on schema storage to anon, authenticated, service_role;
grant all on storage.objects to anon, authenticated, service_role;
alter table storage.objects enable row level security;

grant usage on schema public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;

-- Voor 0006_storage_buckets: de tabel van de buckets, zoals Supabase hem heeft.
create table storage.buckets (
  id text primary key, name text not null, public boolean default false,
  file_size_limit bigint, allowed_mime_types text[]
);
