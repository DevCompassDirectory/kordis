-- Instellingen (step B.10, T9, ARCHITECTUUR 3.55). The admin of Kordis with the code changes a setting
-- within its bounds; every change is a row in audit_log with the old and the new value. The bounds live
-- in the table itself. The seven retention periods are promised in the privacy statement: they show,
-- but stay locked (a new value comes with a new version of the statement, in a migration).
-- From the browser nobody changes app_settings directly (DATABASE 3.7, test D33).

alter table app_settings
  add column min_value integer,
  add column max_value integer,
  add column editable boolean not null default false,
  add check (min_value is null or max_value is null or min_value <= max_value);

update app_settings s set min_value = b.lo, max_value = b.hi, editable = true
  from (values
    ('booking_response_days', 1, 30),
    ('inquiry_feedback_days', 1, 30),
    ('fast_route_max_gap_months', 1, 24),
    ('account_deletion_grace_days', 7, 30),
    ('link_days_booking', 7, 90),
    ('link_days_signature', 7, 90),
    ('link_days_intro', 7, 90),
    ('link_days_invite', 3, 30),
    ('link_days_newsletter', 1, 30),
    ('reminder_after_days', 1, 14),
    ('reminder_before_expiry_days', 1, 7)
  ) as b(key, lo, hi)
 where s.key = b.key;

create or replace function admin_settings()
returns table (key text, value integer, min_value integer, max_value integer, editable boolean, updated_at timestamptz)
language sql stable security definer set search_path = public as $$
  select s.key, (s.value #>> '{}')::integer, s.min_value, s.max_value, s.editable, s.updated_at
    from app_settings s
   where is_kordis_admin()
   order by s.key
$$;

create or replace function admin_set_setting(p_key text, p_value integer)
returns text
language plpgsql security definer set search_path = public as $$
declare
  current app_settings;
begin
  if not is_kordis_admin() then return 'not_found'; end if;
  select * into current from app_settings where key = p_key for update;
  if not found then return 'not_found'; end if;
  if not current.editable then return 'locked'; end if;
  if p_value is null or p_value < current.min_value or p_value > current.max_value then return 'out_of_range'; end if;
  if (current.value #>> '{}')::integer = p_value then return 'ok'; end if;
  update app_settings set value = to_jsonb(p_value), updated_at = now() where key = p_key;
  -- audit_log keys a row by uuid; a setting has a text key, so the uuid is made from it and the key is kept.
  perform admin_log('app_settings', md5(p_key)::uuid, 'admin_set_setting',
                    jsonb_build_object('key', p_key, 'value', (current.value #>> '{}')::integer),
                    jsonb_build_object('key', p_key, 'value', p_value));
  return 'ok';
end;
$$;

revoke execute on function admin_settings() from public, anon;
grant execute on function admin_settings() to authenticated;
revoke execute on function admin_set_setting(text, integer) from public, anon;
grant execute on function admin_set_setting(text, integer) to authenticated;
