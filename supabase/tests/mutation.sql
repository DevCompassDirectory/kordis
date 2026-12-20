-- tegenproef: vier beschermingen bewust weghalen. De test moet dit merken
create or replace function can_see_phone(target_profile uuid) returns boolean language sql stable as $$ select true $$;
create or replace function project_role_has_invites(target_role uuid) returns boolean language sql stable as $$ select false $$;
drop policy inquiry_responses_select on inquiry_responses;
create policy inquiry_responses_select on inquiry_responses for select using (true);
-- de nieuwsbrief zonder bevestiging: aanmelden zet het adres meteen op de lijst
create or replace function newsletter_subscribe(p_email text, p_source text, p_token_hash text)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  insert into newsletter_subscriptions (email, source, confirmed_at) values (lower(trim(p_email)), p_source, now())
  on conflict ((lower(email))) do nothing;
  insert into access_tokens (purpose, token_hash, email, expires_at) values ('newsletter_confirm', p_token_hash, p_email, now() + interval '7 days');
  return true;
end $$;
