-- P.20 Een tegenvoorstel op tijden (PL-4, J2 Bekijk voorstel). The planner answers a proposal of a zzp'er on days and
-- times with other times of his own. One step: the proposal of the company is made (propose_shift_times, so the
-- melding and the mail go as for any proposal of the company, never with a price) and the proposal of the zzp'er
-- closes as countered. Per booking and side there is still at most one open proposal (ARCHITECTUUR 3.127).

alter table shift_proposals drop constraint if exists shift_proposals_state_check;
alter table shift_proposals add constraint shift_proposals_state_check
  check (state in ('open', 'accepted', 'declined', 'withdrawn', 'countered'));

-- Only on an open proposal of the zzp'er, only by whoever may manage the bookings of the project. The lines are the
-- times the company asks, per shift of his job: {shiftId, kind: 'times', starts, ends}.
create or replace function counter_shift_proposal(p_actor uuid, p_proposal uuid, p_lines jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  sp shift_proposals;
  b bookings;
  result jsonb;
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  select * into sp from shift_proposals where id = p_proposal for update;
  if not found or sp.state <> 'open' or sp.side <> 'worker' then return jsonb_build_object('code', 'not_allowed'); end if;
  select * into b from bookings where id = sp.booking_id;
  if not can_manage_bookings_as(p_actor, b.hiring_org_id, b.project_id) then
    return jsonb_build_object('code', 'not_allowed');
  end if;
  if p_lines is null or jsonb_typeof(p_lines) <> 'array'
     or exists (select 1 from jsonb_array_elements(p_lines) x where x ->> 'kind' is distinct from 'times') then
    return jsonb_build_object('code', 'invalid');
  end if;
  result := propose_shift_times(p_actor, b.id, p_lines);
  if result ->> 'code' <> 'ok' then return result; end if;
  update shift_proposals set state = 'countered', answered_by = p_actor, answered_at = now() where id = sp.id;
  return result;
end $$;
revoke execute on function counter_shift_proposal(uuid, uuid, jsonb) from public, anon, authenticated;
grant execute on function counter_shift_proposal(uuid, uuid, jsonb) to service_role;
