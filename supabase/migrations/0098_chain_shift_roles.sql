-- 0098 Iemand meenemen met shifts: de rol op de shift en de rol op de klus (BOUWPLAN P.23, ARCHITECTUUR 3.130).
--
-- In a chain the job of B has a role of A's own business (save_booking_draft), with A's answers to its questions:
-- A is the opdrachtgever. On a shift B stands in the role A has there, a role of the company. So for a chain job
-- set_booking_shifts does not ask that the role of the shift is one of the job; 0097 already asks that A holds a
-- place on that shift in that role.
do $patch$
declare
  src text;
begin
  src := pg_get_functiondef('set_booking_shifts(uuid, uuid, jsonb)'::regprocedure);
  if position('  if exists (select 1 from jsonb_array_elements(p_slots) y
              where not exists (select 1 from booking_roles br where br.booking_id = b.id' in src) = 0 then
    raise exception '0098: set_booking_shifts does not contain the text to patch';
  end if;
  execute replace(src, '  if exists (select 1 from jsonb_array_elements(p_slots) y
              where not exists (select 1 from booking_roles br where br.booking_id = b.id',
    '  if parent.id is null and exists (select 1 from jsonb_array_elements(p_slots) y
              where not exists (select 1 from booking_roles br where br.booking_id = b.id');
end $patch$;
