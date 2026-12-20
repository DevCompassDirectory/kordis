-- The newsletter (DATABASE 3.5 and 3.8, ARCHITECTUUR 3.29). Someone is on the list only after the click
-- in the mail. Three functions do every change, and only the edge functions may call them (service
-- role): subscribe-newsletter, confirm-newsletter and unsubscribe-newsletter. Only the sha-256 hash of
-- a token is stored, never the token itself.

insert into app_settings (key, value, description) values
  ('link_days_newsletter', '7', 'Een link om de aanmelding voor de nieuwsbrief te bevestigen geldt zoveel dagen');

-- Asked again for an address that is not yet on the list: a new link, the old one stops. Already on
-- the list: nothing, and no mail. Unsubscribed earlier: it starts again. Returns whether to send the
-- mail with the link, so the form always says the same and gives nothing away.
create or replace function newsletter_subscribe(p_email text, p_source text, p_token_hash text)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  sub newsletter_subscriptions;
begin
  select * into sub from newsletter_subscriptions where lower(email) = lower(trim(p_email));
  if found and sub.confirmed_at is not null and sub.unsubscribed_at is null then
    return false;
  end if;
  if found then
    update newsletter_subscriptions
       set source = p_source, requested_at = now(), confirmed_at = null, confirmed_ip = null,
           unsubscribed_at = null, updated_at = now()
     where id = sub.id;
    update access_tokens set revoked_at = now()
     where purpose = 'newsletter_confirm' and subject_id = sub.id and used_at is null and revoked_at is null;
  else
    insert into newsletter_subscriptions (email, source) values (lower(trim(p_email)), p_source)
    returning * into sub;
  end if;
  insert into access_tokens (purpose, token_hash, subject_id, email, expires_at)
  values ('newsletter_confirm', p_token_hash, sub.id, sub.email,
          now() + make_interval(days => setting_int('link_days_newsletter')));
  return true;
end $$;

-- The token of a link: right purpose, not revoked, not expired (DATABASE 12.2). A token used for the
-- wrong purpose counts as a failed attempt; after five it is revoked. Gives `ok` with the token, or the
-- code the page shows. It returns a code and does not raise, so the counted attempt stays.
create or replace function newsletter_token(p_token_hash text, p_purpose text, out code text, out token access_tokens)
language plpgsql security definer set search_path = public as $$
begin
  select * into token from access_tokens where token_hash = p_token_hash;
  if not found then code := 'token_invalid'; return; end if;
  if token.purpose <> p_purpose then
    update access_tokens
       set failed_attempts = failed_attempts + 1,
           revoked_at = case when failed_attempts + 1 >= 5 then coalesce(revoked_at, now()) else revoked_at end
     where id = token.id;
    code := 'token_invalid'; token := null; return;
  end if;
  if token.revoked_at is not null then code := 'token_revoked'; return; end if;
  if token.expires_at is not null and token.expires_at <= now() then code := 'token_expired'; return; end if;
  code := 'ok';
end $$;

-- The click on Bevestig je aanmelding: the address is on the list, with the moment and the address of
-- the sender, so the consent can be shown (DATABASE 3.8). A link that was used already says so.
create or replace function newsletter_confirm(p_token_hash text, p_ip inet)
returns text language plpgsql security definer set search_path = public as $$
declare
  found_token record;
begin
  found_token := newsletter_token(p_token_hash, 'newsletter_confirm');
  if found_token.code <> 'ok' then return found_token.code; end if;
  -- A second click on the same link says it worked, as long as the address is still on the list.
  if (found_token.token).used_at is not null then
    return case when exists (select 1 from newsletter_subscriptions
                              where id = (found_token.token).subject_id
                                and confirmed_at is not null and unsubscribed_at is null)
                then 'ok' else 'token_used' end;
  end if;
  update access_tokens set used_at = now() where id = (found_token.token).id;
  update newsletter_subscriptions
     set confirmed_at = now(), confirmed_ip = p_ip, unsubscribed_at = null, updated_at = now()
   where id = (found_token.token).subject_id;
  return 'ok';
end $$;

-- The click on Afmelden in a newsletter: off the list, without logging in. The link does not expire and
-- works more than once, so a second click says the same.
create or replace function newsletter_unsubscribe(p_token_hash text)
returns text language plpgsql security definer set search_path = public as $$
declare
  found_token record;
begin
  found_token := newsletter_token(p_token_hash, 'newsletter_unsubscribe');
  if found_token.code <> 'ok' then return found_token.code; end if;
  update access_tokens set used_at = coalesce(used_at, now()) where id = (found_token.token).id;
  update newsletter_subscriptions
     set unsubscribed_at = coalesce(unsubscribed_at, now()), updated_at = now()
   where id = (found_token.token).subject_id and confirmed_at is not null;
  return 'ok';
end $$;

revoke execute on function newsletter_subscribe(text, text, text) from public, anon, authenticated;
revoke execute on function newsletter_token(text, text) from public, anon, authenticated;
revoke execute on function newsletter_confirm(text, inet) from public, anon, authenticated;
revoke execute on function newsletter_unsubscribe(text) from public, anon, authenticated;
grant execute on function newsletter_subscribe(text, text, text) to service_role;
grant execute on function newsletter_confirm(text, inet) to service_role;
grant execute on function newsletter_unsubscribe(text) to service_role;
