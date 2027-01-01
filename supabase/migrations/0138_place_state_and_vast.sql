-- 0138 What 0137 left: only what the planner vastlegt is vast, and only whoever stands nowhere hears he is not needed
-- (Pascal 01-01, ARCHITECTUUR 3.197).
-- 1. An answer says the state of his place on that shift: firm, provisional, or none when no place holds any more (he
--    declined that shift, the planner afmeldde him, the job went). 0137 said only firm true or false, so a place that
--    was gone read as voorlopig.
-- 2. Another name on a crew slot, or no name, also clears vast: the new name is voorlopig until the planner vastlegt it.
-- 3. Iedereen vastleggen closes every open yes, but Dit keer niet goes only to whoever stands on no place of the project.
-- 4. The board says of a job whether it is a concept without terms: that one stays a concept after Vastleggen.

do $$
declare
  src text := pg_get_functiondef('ask_answers(uuid,boolean)'::regprocedure);
  old text := $a$'firm', r.outcome is not distinct from 'assigned' and exists (
        select 1 from inquiry_recipients rc2 join bookings b on b.connection_id = rc2.connection_id
          join shift_assignments a on a.booking_id = b.id
         where rc2.id = r.recipient_id and a.shift_id = it.shift_id and a.confirmed_at is not null
           and slot_holds(assignment_state(a))),$a$;
begin
  if (length(src) - length(replace(src, old, ''))) / length(old) <> 1 then
    raise exception '0138: ask_answers does not contain % exactly once', old;
  end if;
  execute replace(src, old, $a$'place', case when r.outcome is not distinct from 'assigned' then (
        select case when count(*) = 0 then null when bool_or(a.confirmed_at is not null) then 'firm' else 'provisional' end
          from inquiry_recipients rc2 join bookings b on b.connection_id = rc2.connection_id
          join shift_assignments a on a.booking_id = b.id
         where rc2.id = r.recipient_id and a.shift_id = it.shift_id and slot_holds(assignment_state(a))) end,$a$);
end $$;

create or replace function crew_slot_choice_reset() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.crew_member_id is distinct from old.crew_member_id then
    update shift_assignments set chosen_at = null, confirmed_at = null, updated_at = now()
     where crew_request_slot_id = new.id and (chosen_at is not null or confirmed_at is not null);
  end if;
  return new;
end $$;
revoke execute on function crew_slot_choice_reset() from public, anon, authenticated;

create or replace function crew_sync(p_slot uuid) returns void language sql security definer set search_path = public as $$
  update shift_assignments a
     set state = case when crew_slot_profile(p_slot) is not null then 'crew' else 'requested' end,
         signed_off_at = null,
         starts_at = case when crew_slot_profile(p_slot) is not null then a.starts_at end,
         ends_at = case when crew_slot_profile(p_slot) is not null then a.ends_at end,
         confirmed_at = case when crew_slot_profile(p_slot) is not null then a.confirmed_at end,
         updated_at = now()
   where a.crew_request_slot_id = p_slot
     and (a.state is distinct from case when crew_slot_profile(p_slot) is not null then 'crew' else 'requested' end
          or a.signed_off_at is not null
          or (crew_slot_profile(p_slot) is null and (a.starts_at is not null or a.confirmed_at is not null)))
$$;
revoke execute on function crew_sync(uuid) from public, anon, authenticated;

-- A vast crew place whose name is gone or changed before this migration.
update shift_assignments set confirmed_at = null, updated_at = now()
 where kind = 'crew' and chosen_at is null and confirmed_at is not null;

do $$
declare
  src text := pg_get_functiondef('confirm_planning(uuid,uuid,uuid[])'::regprocedure);
  old text := $a$               join profiles pr on pr.id = c.worker_profile_id and pr.deleted_at is null loop$a$;
begin
  if (length(src) - length(replace(src, old, ''))) / length(old) <> 1 then
    raise exception '0138: confirm_planning does not contain % exactly once', old;
  end if;
  execute replace(src, old, $a$               join profiles pr on pr.id = c.worker_profile_id and pr.deleted_at is null
              where not exists (select 1 from shift_assignments sa join shifts s on s.id = sa.shift_id
                                  join bookings bk on bk.id = sa.booking_id
                                 where s.project_id = p.id and s.removed_at is null
                                   and bk.connection_id = rc.connection_id and slot_holds(assignment_state(sa))) loop$a$);
end $$;

do $$
declare
  src text := pg_get_functiondef('project_planning(uuid)'::regprocedure);
  old text := $a$'bookingId', a.booking_id, 'memberId', a.org_member_id,$a$;
begin
  if (length(src) - length(replace(src, old, ''))) / length(old) <> 1 then
    raise exception '0138: project_planning does not contain % exactly once', old;
  end if;
  execute replace(src, old, $a$'bookingId', a.booking_id, 'noTerms', exists (select 1 from bookings nt
        where nt.id = a.booking_id and nt.state = 'draft' and nt.terms_set_id is null), 'memberId', a.org_member_id,$a$);
end $$;
