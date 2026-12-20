-- Account (step 0.8, H1, ARCHITECTUUR 3.42). Two things the browser cannot do itself.

-- The address in profiles follows the address at Supabase, once a change is confirmed. Links, mails and
-- invitations read profiles; without this they would keep the old address.
create or replace function sync_profile_email()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.email is distinct from old.email and new.email is not null then
    update profiles set email = lower(new.email), updated_at = now() where id = new.id;
  end if;
  return new;
end $$;

drop trigger if exists sync_profile_email on auth.users;
create trigger sync_profile_email after update of email on auth.users
  for each row execute function sync_profile_email();

-- Wijziging annuleren (H1 5): Supabase has no call for it. This clears the change that is still open, and
-- only that of whoever calls it; the link in the mail then no longer works.
create or replace function cancel_email_change()
returns boolean language plpgsql security definer set search_path = public, auth as $$
declare
  me uuid := auth.uid();
begin
  if me is null then return false; end if;
  update auth.users
     set email_change = '', email_change_token_new = '', email_change_token_current = '',
         email_change_confirm_status = 0, email_change_sent_at = null
   where id = me;
  delete from auth.one_time_tokens
   where user_id = me and token_type::text in ('email_change_token_new', 'email_change_token_current');
  return true;
end $$;

revoke execute on function sync_profile_email() from public, anon, authenticated;
revoke execute on function cancel_email_change() from public, anon;
grant execute on function cancel_email_change() to authenticated;
