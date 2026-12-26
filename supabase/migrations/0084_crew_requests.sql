-- 0084 Crew aanvragen en leveren, met mensen in dienst (BOUWPLAN P.13a, ARCHITECTUUR 3.108).
--
-- 1. organizations.crew_supply_since: since when Crew leveren was first on. The menu group Crew leveren stays once
--    it was on (H4 4, J11 6); set_crew_supply sets it the first time.
-- 2. The old times of a crewlid: when the company changes a shift, the people the supplier put on it keep the old
--    times until the supplier says Akkoord (mail.crew.shiftChanged). A trigger on shifts writes them on the crew
--    assignment; Akkoord, someone else on the slot, or the slot open again clears them.
-- 3. Een crewlid staat op een shift maar een keer: assign_crew_member refuses a second slot on the same shift.
-- 4. What a mail of a crew request says (crew_request_mail_rows): to the supplier, to the company, and to a crewlid
--    in service with the supplier as the business. Never a price, a surcharge, a message, whether someone is in
--    service or a zzp'er, and no name of a crewlid to the company. Names within an hour are one mail (MAILS 0, 11).
-- 5. planning_mail_rows leaves the mails of a crewlid in service to crew_request_mail_rows: nothing goes twice.
-- 6. What the company reads per request (crew_request_names): the word, with Verlopen, and the slots that cannot be
--    delivered with the message of the supplier. Per slot still only the name and whether a certificate is missing.
-- 7. J12 Bekijk wijziging: per slot the old times next to the new ones (crew_request_detail).
-- 8. Mijn crew (J13): a planner takes back an invitation with the role crew, as he may send one.
-- 9. Niet te leveren also on a slot with someone in service on it: he goes off it first (J12 4).
-- 10. An invitation carries the name of Iemand nieuw; sending it again keeps its roles and name; a planner does not
--     replace an open invitation with another role.
-- 11. Mijn crew (J13): the name of an open invitation, and the types of certificate for the filter Certificaat.
-- The chain mode of a zzp'er from J12 (job_shifts, booking_shift_lines, the answers per shift and job_declined of a
-- crew job) comes with P.13b.

-- ------------------------------------------------------------------ 1. since when Crew leveren was on
alter table organizations add column crew_supply_since timestamptz;

-- Whoever has it on, or once had a request or a crewlid, had it on before.
update organizations o set crew_supply_since = now()
 where o.can_supply_crew
    or exists (select 1 from crew_requests r where r.supplier_org_id = o.id)
    or exists (select 1 from crew_members c where c.org_id = o.id);

do $$
declare
  src text;
begin
  src := pg_get_functiondef('set_crew_supply(uuid, boolean)'::regprocedure);
  if position('update organizations set can_supply_crew = p_on, updated_at = now() where id = o.id;' in src) = 0 then
    raise exception '0084: set_crew_supply does not contain the text to patch';
  end if;
  execute replace(src, 'update organizations set can_supply_crew = p_on, updated_at = now() where id = o.id;',
    'update organizations set can_supply_crew = p_on,
         crew_supply_since = case when p_on then coalesce(crew_supply_since, now()) else crew_supply_since end,
         updated_at = now()
   where id = o.id;');
end $$;

-- ------------------------------------------------------------------ 2. the old times of a crewlid
-- Who stands on a crew slot (Crew van een leverancier, or already Wijziging bij de leverancier) keeps the times of
-- before the first change, on his assignment: assignment_starts and assignment_ends give them, in his agenda too.
create or replace function crew_keep_old_times()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update shift_assignments a
     set starts_at = old.starts_at, ends_at = old.ends_at
   where a.shift_id = new.id and a.kind = 'crew' and a.state in ('crew', 'crew_change') and a.starts_at is null
     and exists (select 1 from crew_request_slots s join crew_requests r on r.id = s.crew_request_id
                  where s.id = a.crew_request_slot_id and r.state not in ('declined', 'cancelled'));
  return new;
end $$;
create trigger crew_keep_old_times after update of starts_at, ends_at on shifts
  for each row when (old.starts_at is distinct from new.starts_at or old.ends_at is distinct from new.ends_at)
  execute function crew_keep_old_times();

-- As 0071: the company's assignment follows the slot. With nobody on the slot there are no old times either.
create or replace function crew_sync(p_slot uuid)
returns void language sql security definer set search_path = public as $$
  update shift_assignments a
     set state = case when crew_slot_profile(p_slot) is not null then 'crew' else 'requested' end,
         signed_off_at = null,
         starts_at = case when crew_slot_profile(p_slot) is not null then a.starts_at end,
         ends_at = case when crew_slot_profile(p_slot) is not null then a.ends_at end,
         updated_at = now()
   where a.crew_request_slot_id = p_slot
     and (a.state is distinct from case when crew_slot_profile(p_slot) is not null then 'crew' else 'requested' end
          or a.signed_off_at is not null
          or (crew_slot_profile(p_slot) is null and a.starts_at is not null))
$$;

do $$
declare
  src text;
begin
  -- Akkoord: the new times hold for whoever stands on the shift.
  src := pg_get_functiondef('respond_to_crew_shift_change(uuid, uuid, uuid)'::regprocedure);
  if position('update shift_assignments set state = ''crew'', updated_at = now() where id = a.id;' in src) = 0 then
    raise exception '0084: respond_to_crew_shift_change does not contain the text to patch';
  end if;
  execute replace(src, 'update shift_assignments set state = ''crew'', updated_at = now() where id = a.id;',
    'update shift_assignments set state = ''crew'', starts_at = null, ends_at = null, updated_at = now() where id = a.id;');

  -- Someone (else) on the slot takes the shift as it is now. And a crewlid stands on a shift once: not on two
  -- slots of it, in this request or in another one (3).
  src := pg_get_functiondef('assign_crew_member(uuid, uuid[], uuid, uuid)'::regprocedure);
  if position('perform crew_sync(s.id);' in src) = 0
     or position('-- A zzp''er who would lose his last shift of this request' in src) = 0 then
    raise exception '0084: assign_crew_member does not contain the text to patch';
  end if;
  src := replace(src, 'perform crew_sync(s.id);',
    'update shift_assignments set starts_at = null, ends_at = null where crew_request_slot_id = s.id and starts_at is not null;
    perform crew_sync(s.id);');
  src := replace(src, '-- A zzp''er who would lose his last shift of this request',
    'if (select count(distinct s2.shift_id) from crew_request_slots s2 where s2.id = any(p_slots)) <> cardinality(p_slots)
     or exists (select 1 from crew_request_slots o
                 where o.crew_member_id = cm.id and o.state in (''member'', ''worker'') and o.id <> all(p_slots)
                   and o.shift_id in (select s2.shift_id from crew_request_slots s2 where s2.id = any(p_slots))) then
    return jsonb_build_object(''code'', ''invalid'');
  end if;
  -- A zzp''er who would lose his last shift of this request');
  execute src;

  -- J12 Bekijk wijziging: the old times of the slot next to the new times of the shift.
  src := pg_get_functiondef('crew_request_detail(uuid)'::regprocedure);
  if position('''workerState'', s.worker_state, ''message'', s.message,' in src) = 0 then
    raise exception '0084: crew_request_detail does not contain the text to patch';
  end if;
  execute replace(src, '''workerState'', s.worker_state, ''message'', s.message,',
    '''workerState'', s.worker_state, ''message'', s.message,
            ''wasStartsAt'', a.starts_at, ''wasEndsAt'', a.ends_at,');
end $$;

-- ------------------------------------------------------------------ 4. the mails of a crew request
-- A notification to a crewlid in service about a shift of a company (Je bent ingepland, Nieuwe tijden, Een shift is
-- vervallen): the project, when the business of the notification is a crew supplier of that project and he works
-- there. Not for a zzp'er that business hired itself on the project.
create or replace function crew_staff_project(n notifications)
returns uuid language sql stable security definer set search_path = public as $$
  select x.pid
    from (select case when n.kind not in ('shift_planned', 'shift_changed', 'shift_removed') then null
                      when n.subject_table = 'projects' then n.subject_id
                      when n.subject_table = 'shifts' then (select s.project_id from shifts s where s.id = n.subject_id)
                      when n.subject_table = 'shift_assignments' then (select s.project_id from shifts s where s.id = n.detail_id)
                 end as pid) x
   where x.pid is not null
     and exists (select 1 from projects p where p.id = x.pid and p.org_id is distinct from n.org_id)
     and exists (select 1 from crew_requests r where r.project_id = x.pid and r.supplier_org_id = n.org_id)
     and exists (select 1 from org_members m where m.org_id = n.org_id and m.profile_id = n.profile_id)
     and not exists (select 1 from bookings b where b.project_id = x.pid and b.worker_profile_id = n.profile_id
                       and b.worker_org_id = n.org_id and b.crew_request_id is null)
$$;

-- A shift as a line of a mail with the times before the change (mail.shift.field.was), when there are any.
create or replace function shift_mail_line_was(s shifts, p_was_starts timestamptz, p_was_ends timestamptz)
returns jsonb language sql stable set search_path = public as $$
  select shift_mail_line(s) || case when p_was_starts is null then '{}'::jsonb else jsonb_build_object(
           'wasStart', to_char(p_was_starts at time zone 'Europe/Amsterdam', 'HH24:MI'),
           'wasEnd', to_char(p_was_ends at time zone 'Europe/Amsterdam', 'HH24:MI'),
           'wasNextDay', (p_was_ends at time zone 'Europe/Amsterdam')::date > s.day) end
$$;

-- Per notification what its mail says (TEKSTEN-MAILS 8, De aanvraag):
--   to the supplier (audience supplier, group crew): requestNew, shiftChanged, slotCancelled, requestCancelled and
--     signedOff; org_name is the company, actor_name who sent the request, person_name the crewlid who signed off;
--   to the company (audience hiring, group planning): names, notSupplied, requestDeclined and shift.signedOffCrew;
--     org_name is the supplier, never a name of a crewlid;
--   to a crewlid in service (audience staff, group planning): shift.planned, changedStaff and removedStaff, with
--     the supplier as org_name.
-- shifts: the lines under the text, for shiftChanged with the old times. No row for names or a new name when that
-- person had a names mail for the request in the last hour.
create or replace function crew_request_mail_rows(p_ids uuid[])
returns table (
  notification_id uuid, kind text, to_email text, audience text, "group" text, org_name text,
  actor_name text, person_name text, project_id uuid, project_name text, crew_request_id uuid,
  first_day date, last_day date, shifts jsonb
)
language sql stable security definer set search_path = public as $$
  with n as (
    select n.*, notification_supplier_side(n) as supplier, notification_group_of(n) as grp,
           crew_staff_project(n) as staff_project
      from notifications n
     where n.id = any (coalesce(p_ids, '{}'))
  ), x as (
    select n.*,
           case when n.subject_table = 'crew_requests' then n.subject_id
                when n.kind = 'shift_signed_off_crew' then n.detail_id end as rid
      from n
     where (n.subject_table = 'crew_requests'
            and n.kind in ('crew_request_received', 'crew_request_shift_changed', 'crew_request_slot_cancelled',
                           'crew_request_cancelled', 'crew_request_names', 'crew_request_new_name',
                           'crew_request_unfilled', 'crew_request_declined', 'shift_signed_off'))
        or (n.kind = 'shift_signed_off_crew' and n.subject_table = 'projects')
        or n.staff_project is not null
  )
  select x.id, x.kind, pr.email,
         case when x.staff_project is not null then 'staff' when x.supplier then 'supplier' else 'hiring' end,
         x.grp,
         case when x.staff_project is not null then org_display_name(x.org_id)
              when x.supplier then org_display_name(r.hiring_org_id)
              else org_display_name(r.supplier_org_id) end,
         case when x.kind = 'crew_request_received' then person_name(r.sent_by) end,
         case when x.kind = 'shift_signed_off' and x.supplier then
           (select coalesce(person_name(crew_slot_profile(sl.id)), person_name(crew_member_profile(sl.crew_member_id)))
              from crew_request_slots sl where sl.id = x.detail_id) end,
         p.id, p.name, r.id,
         (select min(sh.day) from crew_request_slots sl join shifts sh on sh.id = sl.shift_id where sl.crew_request_id = r.id),
         (select max(sh.day) from crew_request_slots sl join shifts sh on sh.id = sl.shift_id where sl.crew_request_id = r.id),
         coalesce(case
           when x.kind = 'crew_request_shift_changed' then (
             select jsonb_build_array(shift_mail_line_was(s,
                      (select min(a.starts_at) from shift_assignments a join crew_request_slots cs on cs.id = a.crew_request_slot_id
                        where cs.crew_request_id = r.id and a.shift_id = s.id and a.starts_at is not null),
                      (select min(a.ends_at) from shift_assignments a join crew_request_slots cs on cs.id = a.crew_request_slot_id
                        where cs.crew_request_id = r.id and a.shift_id = s.id and a.ends_at is not null)))
               from shifts s where s.id = x.detail_id)
           when x.kind = 'crew_request_slot_cancelled' then (
             select jsonb_build_array(shift_mail_line(s)) from shifts s where s.id = x.detail_id)
           when x.kind = 'shift_signed_off' then (
             select jsonb_build_array(shift_mail_line(s)) from crew_request_slots sl join shifts s on s.id = sl.shift_id
              where sl.id = x.detail_id)
           when x.staff_project is not null and x.kind = 'shift_planned' then (
             select jsonb_agg(shift_mail_line(s) order by s.starts_at)
               from crew_request_slots sl join crew_requests cr on cr.id = sl.crew_request_id
               join org_members m on m.id = sl.org_member_id
               join shifts s on s.id = sl.shift_id
              where cr.project_id = x.staff_project and cr.supplier_org_id = x.org_id and sl.state = 'member'
                and m.profile_id = x.profile_id and s.removed_at is null and s.ends_at > now())
           when x.staff_project is not null and x.kind = 'shift_changed' then (
             select jsonb_build_array(shift_mail_line(s)) from shifts s where s.id = x.detail_id)
           when x.staff_project is not null and x.kind = 'shift_removed' then (
             select jsonb_build_array(shift_mail_line(s)) from shifts s where s.id = x.subject_id)
         end, '[]'::jsonb)
    from x
    join profiles pr on pr.id = x.profile_id and pr.deleted_at is null
    left join crew_requests r on r.id = x.rid
    join projects p on p.id = coalesce(x.staff_project, r.project_id)
   where not (x.kind in ('crew_request_names', 'crew_request_new_name')
              and exists (select 1 from notifications o
                           where o.profile_id = x.profile_id and o.subject_id = x.subject_id and o.id <> x.id
                             and o.kind in ('crew_request_names', 'crew_request_new_name')
                             and o.emailed_at > now() - interval '1 hour'))
   order by pr.email, x.created_at, x.id
$$;
-- Marking a mail as sent: reminder_emailed (0064), as Planning does. Every crew notification of P.13a comes from an
-- edge function, which mails it itself: there is nothing for send-reminders.

-- ------------------------------------------------------------------ 5. planning_mail_rows without the crew
alter function planning_mail_rows(uuid[]) rename to planning_mail_rows_without_crew;
create function planning_mail_rows(p_ids uuid[])
returns table (
  notification_id uuid, kind text, to_email text, audience text,
  project_id uuid, project_name text, org_name text, booking_id uuid,
  shift_name text, shift_day date, start_time text, end_time text, next_day boolean,
  was_start text, was_end text, was_next_day boolean,
  person_name text, shifts jsonb
)
language sql stable security definer set search_path = public as $$
  select r.* from planning_mail_rows_without_crew(p_ids) r
   where not exists (select 1 from notifications n where n.id = r.notification_id and crew_staff_project(n) is not null)
   order by r.to_email
$$;

-- ------------------------------------------------------------------ 6. what the company reads per request
-- As 0071, and per request the word (with expired, Verlopen) and the slots that cannot be delivered (Niet te
-- leveren) with the message of the supplier. They have no assignment any more, so no person and no price.
alter function crew_request_names(uuid) rename to crew_request_names_without_word;
create function crew_request_names(p_project uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select case when x.v is null then null else jsonb_set(x.v, '{requests}', coalesce((
    select jsonb_agg(t.e || jsonb_build_object(
             'word', crew_request_word(r),
             'unavailable', (select coalesce(jsonb_agg(jsonb_build_object('shiftId', s.shift_id, 'roleId', s.project_role_id,
                                                                          'message', s.message) order by sh.starts_at, s.id), '[]')
                               from crew_request_slots s join shifts sh on sh.id = s.shift_id
                              where s.crew_request_id = r.id and s.state = 'unavailable' and sh.removed_at is null))
             order by t.i)
      from jsonb_array_elements(x.v -> 'requests') with ordinality t(e, i)
      join crew_requests r on r.id = (t.e ->> 'id')::uuid), '[]'::jsonb)) end
    from (select crew_request_names_without_word(p_project) as v) x
$$;

-- ------------------------------------------------------------------ 7. an invitation as crewlid (J13 4)
-- As 0018, and a planner too takes back an invitation with the role crew, as he may send one (E00 1, J13 4).
-- Herinner is invite-member again, which revokes the old link.
create or replace function revoke_org_invite(p_org uuid, p_token uuid)
returns text language plpgsql security definer set search_path = public as $$
begin
  if not (has_org_role(p_org, array['owner']::org_role[])
          or (has_org_role(p_org, array['planner']::org_role[])
              and exists (select 1 from access_tokens t where t.id = p_token and t.org_id = p_org
                            and t.purpose = 'org_invite' and t.payload ->> 'role' = 'crew'))) then
    return 'not_found';
  end if;
  perform set_config('kordis.actor_id', auth.uid()::text, true);
  update access_tokens set revoked_at = now()
   where id = p_token and org_id = p_org and purpose = 'org_invite' and used_at is null and revoked_at is null;
  return case when found then 'ok' else 'not_found' end;
end $$;

-- ------------------------------------------------------------------ 9. Niet te leveren on a filled slot
-- As 0071, and a slot with someone in service on it can be set to Niet te leveren too (J12 4: after Bekijk
-- wijziging, when he cannot come). He goes off it as with unassign_crew_slot, with Een shift is vervallen; a slot on a
-- shift that started stays as it is. A slot of a zzp'er comes with P.13b.
create or replace function decline_crew_slots(p_actor uuid, p_request uuid, p_slots uuid[], p_message text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  r crew_requests;
  s crew_request_slots;
  v_slots uuid[];
  ids uuid[] := '{}';
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into r from crew_requests where id = p_request for update;
  if not found or not is_org_manager_as(p_actor, r.supplier_org_id) then return jsonb_build_object('code', 'not_allowed'); end if;
  if r.state in ('declined', 'cancelled') then return jsonb_build_object('code', 'wrong_state'); end if;
  if length(coalesce(p_message, '')) > 2000 then return jsonb_build_object('code', 'invalid'); end if;
  if p_slots is null then
    select coalesce(array_agg(id), '{}') into v_slots from crew_request_slots where crew_request_id = r.id and state = 'open';
  else
    v_slots := p_slots;
    if exists (select 1 from unnest(v_slots) x where not exists (select 1 from crew_request_slots s2
                 where s2.id = x and s2.crew_request_id = r.id and s2.state in ('open', 'member'))) then
      return jsonb_build_object('code', 'not_open');
    end if;
    if exists (select 1 from crew_request_slots s2 join shifts sh on sh.id = s2.shift_id
                where s2.id = any(v_slots) and s2.state = 'member' and sh.starts_at <= now()) then
      return jsonb_build_object('code', 'started');
    end if;
  end if;
  if cardinality(v_slots) = 0 then return jsonb_build_object('code', 'not_open'); end if;
  for s in select * from crew_request_slots where id = any(v_slots) and state = 'member' for update loop
    ids := ids || notify_once(array[(select x.profile_id from org_members x where x.id = s.org_member_id)], r.supplier_org_id,
                              'shift_removed', 'shifts', s.shift_id, null);
    update crew_request_slots set state = 'open', org_member_id = null, crew_member_id = null, updated_at = now() where id = s.id;
    perform crew_sync(s.id);
  end loop;
  update crew_request_slots set state = 'unavailable', message = nullif(trim(coalesce(p_message, '')), ''), updated_at = now()
   where id = any(v_slots);
  delete from shift_assignments where crew_request_slot_id = any(v_slots)
     and not exists (select 1 from shifts sh where sh.id = shift_id and sh.removed_at is not null);
  update crew_requests set viewed_at = coalesce(viewed_at, now()),
         state = case when state = 'new' then 'viewed'::crew_request_state else state end where id = r.id;
  perform crew_request_settle(r.id);
  ids := ids || notify_many(array(select planning_recipients(r.project_id)), r.hiring_org_id, 'crew_request_unfilled',
                            'crew_requests', r.id, null);
  return jsonb_build_object('code', 'ok', 'declined', cardinality(v_slots), 'notificationIds', to_jsonb(ids));
end $$;

-- ------------------------------------------------------------------ 10. an invitation, again (H3, J13 4)
-- As 0071, with three changes:
-- - The name of Iemand nieuw goes along in the token (J13 4); Uitnodigingen die openstaan shows it (J13 5).
-- - Opnieuw sturen in H3 and Herinner in J13 keep the roles and the name of the open invitation with the same role
--   when they send none: the old link is revoked, what it carried is not lost.
-- - A planner sends only the role crew, so he does not replace an open invitation with another role either:
--   conflict, as for someone who is already in the business.
drop function create_org_invite(uuid, uuid, text, org_role, text, uuid[]);
create function create_org_invite(
  p_actor uuid, p_org uuid, p_email text, p_role org_role, p_token_hash text, p_work_roles uuid[] default null,
  p_name text default null,
  out code text, out token_id uuid, out org_name text, out inviter_name text, out expires_at timestamptz
)
language plpgsql security definer set search_path = public as $$
declare
  address text := lower(trim(p_email));
  v_owner boolean;
  v_roles uuid[] := p_work_roles;
  v_name text := nullif(trim(coalesce(p_name, '')), '');
  v_old jsonb;
begin
  select bool_or(role = 'owner') into v_owner from org_members
   where org_id = p_org and profile_id = p_actor and is_active and (role = 'owner' or (role = 'planner' and p_role = 'crew'));
  if v_owner is null then code := 'not_found'; return; end if;
  if p_role = 'owner' or length(coalesce(v_name, '')) > 200 then code := 'invalid_input'; return; end if;
  if exists (select 1 from unnest(coalesce(p_work_roles, '{}')) x
              where not exists (select 1 from work_roles w where w.id = x and w.org_id = p_org and w.archived_at is null)) then
    code := 'invalid_input'; return;
  end if;
  if exists (select 1 from org_members m join profiles p on p.id = m.profile_id
              where m.org_id = p_org and m.is_active and lower(p.email) = address) then
    code := 'conflict'; return;
  end if;
  if not v_owner and exists (select 1 from access_tokens t
                              where t.purpose = 'org_invite' and t.org_id = p_org and lower(t.email) = address
                                and t.used_at is null and t.revoked_at is null and t.payload ->> 'role' is distinct from 'crew') then
    code := 'conflict'; return;
  end if;
  select t.payload into v_old from access_tokens t
   where t.purpose = 'org_invite' and t.org_id = p_org and lower(t.email) = address
     and t.used_at is null and t.revoked_at is null and t.payload ->> 'role' = p_role::text
   order by t.created_at desc limit 1;
  if cardinality(coalesce(v_roles, '{}')) = 0 and v_old is not null then
    v_roles := array(select x::uuid from jsonb_array_elements_text(coalesce(v_old -> 'workRoles', '[]')) x
                      where exists (select 1 from work_roles w where w.id = x::uuid and w.org_id = p_org and w.archived_at is null));
  end if;
  v_name := coalesce(v_name, nullif(v_old ->> 'name', ''));
  perform set_config('kordis.actor_id', p_actor::text, true);
  update access_tokens set revoked_at = now()
   where purpose = 'org_invite' and org_id = p_org and lower(email) = address
     and used_at is null and revoked_at is null;
  expires_at := now() + make_interval(days => setting_int('link_days_invite'));
  insert into access_tokens (purpose, token_hash, org_id, email, payload, expires_at, created_by)
  values ('org_invite', p_token_hash, p_org, address,
          jsonb_build_object('role', p_role)
            || case when cardinality(coalesce(v_roles, '{}')) > 0
                    then jsonb_build_object('workRoles', to_jsonb(v_roles)) else '{}'::jsonb end
            || case when v_name is not null then jsonb_build_object('name', v_name) else '{}'::jsonb end,
          expires_at, p_actor)
  returning id into token_id;
  select name into org_name from organizations where id = p_org;
  select trim(first_name || ' ' || last_name) into inviter_name from profiles where id = p_actor;
  code := 'ok';
end $$;
revoke execute on function create_org_invite(uuid, uuid, text, org_role, text, uuid[], text) from public, anon, authenticated;
grant execute on function create_org_invite(uuid, uuid, text, org_role, text, uuid[], text) to service_role;

-- ------------------------------------------------------------------ 11. Mijn crew: the name and the certificates
-- crew_list as 0071, and per open invitation the name (10), and per crewlid who shares the types of certificate he
-- holds now, for the filter Certificaat (J13 3). Who does not share has no types and is counted under the filter.
do $$
declare
  src text;
begin
  src := pg_get_functiondef('crew_list(uuid)'::regprocedure);
  if position('''tokenId'', t.id, ''email'', t.email,' in src) = 0
     or position('''expired'', exists (select 1 from profile_certificates pc where pc.profile_id = crew_member_profile(cm.id)' in src) = 0 then
    raise exception '0084: crew_list does not contain the text to patch';
  end if;
  src := replace(src, '''tokenId'', t.id, ''email'', t.email,', '''tokenId'', t.id, ''email'', t.email, ''name'', t.payload ->> ''name'',');
  src := replace(src, '''expired'', exists (select 1 from profile_certificates pc where pc.profile_id = crew_member_profile(cm.id)',
    '''types'', (select coalesce(jsonb_agg(distinct pc.type_key), ''[]'') from profile_certificates pc
                       where pc.profile_id = crew_member_profile(cm.id) and pc.archived_at is null and pc.type_key <> ''other''
                         and (pc.valid_until is null or pc.valid_until >= current_date)),
            ''expired'', exists (select 1 from profile_certificates pc where pc.profile_id = crew_member_profile(cm.id)');
  execute src;
end $$;

-- ------------------------------------------------------------------ who may call what
do $$
declare
  f text;
begin
  foreach f in array array[
    'crew_keep_old_times()', 'crew_staff_project(notifications)', 'shift_mail_line_was(shifts, timestamptz, timestamptz)',
    'crew_request_mail_rows(uuid[])', 'planning_mail_rows(uuid[])', 'planning_mail_rows_without_crew(uuid[])',
    'crew_request_names_without_word(uuid)', 'crew_request_names(uuid)'] loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
  end loop;
  -- For the edge functions.
  foreach f in array array['crew_request_mail_rows(uuid[])', 'planning_mail_rows(uuid[])'] loop
    execute format('grant execute on function %s to service_role', f);
  end loop;
  -- For the browser, with auth.uid().
  grant execute on function crew_request_names(uuid) to authenticated;
end $$;
