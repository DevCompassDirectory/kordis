-- A new zzp'er makes his account with the link to his job (KE-3 step 8, ARCHITECTUUR 3.65 and 3.68). D2
-- sends him to C3 with the token of the job, but registration_invite_check (0041) only knew the invitation
-- for the pilot and the one to meet. The test of the main flow (step 2.19) found it. Now also a job that a
-- company sent to an address, while it waits for an answer. It opens a zzp account and is not used up:
-- he accepts the job itself after registering, on F4.

create or replace function registration_invite_check(
  p_token_hash text, out code text, out email text, out purpose text, out kind text
)
language plpgsql security definer set search_path = public as $$
declare
  t access_tokens;
  applied text;
begin
  select * into t from access_tokens where token_hash = p_token_hash;
  if not found or t.purpose not in ('pilot_invite', 'intro_invite', 'booking_invite') then code := 'token_invalid'; return; end if;
  if t.revoked_at is not null then code := 'token_revoked'; return; end if;
  if t.expires_at is not null and t.expires_at <= now() then code := 'token_expired'; return; end if;
  if t.used_at is not null then code := 'token_used'; return; end if;
  if t.purpose = 'pilot_invite' then
    select a.party_kind into applied from pilot_applications a where a.invite_token_id = t.id
     order by a.created_at desc limit 1;
    kind := case when applied = 'sole_trader' then 'sole_trader' else 'company' end;
  elsif t.purpose = 'booking_invite' then
    if not exists (select 1 from bookings b
                    where b.id = t.subject_id and b.state = 'sent' and b.worker_profile_id is null
                      and lower(b.invite_email) = lower(t.email)) then
      code := 'token_invalid'; return;
    end if;
    kind := 'sole_trader';
  else
    if coalesce(t.payload ->> 'side', '') <> 'hiring_org'
       or not exists (select 1 from connections c where c.id = t.subject_id and c.state = 'invited') then
      code := 'token_invalid'; return;
    end if;
    kind := 'sole_trader';
  end if;
  code := 'ok';
  email := t.email;
  purpose := t.purpose;
end $$;
revoke execute on function registration_invite_check(text) from public, anon, authenticated;
grant execute on function registration_invite_check(text) to service_role;
