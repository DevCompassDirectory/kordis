-- 0099 Het dossier in een keten: terug naar de eigen klus (BOUWPLAN P.23, ARCHITECTUUR 3.130).
--
-- A zzp'er who took someone along completes and locks that dossier (E9, E8), but the project is the company's: he
-- does not see its Dossiers. Afronden and the dossier lead him back to his own job instead, where Mijn mensen is.
-- dossier_completion and dossier_view also give parentBookingId: the job above, for a dossier in a chain, and only
-- to whoever is on the hiring side of it.
create or replace function dossier_chain_parent(p_dossier uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select b.parent_booking_id from dossiers d join bookings b on b.id = d.booking_id
   where d.id = p_dossier and b.crew_request_id is null and is_org_member(b.hiring_org_id)
$$;
revoke execute on function dossier_chain_parent(uuid) from public, anon, authenticated;

alter function dossier_completion(uuid) rename to dossier_completion_without_chain;
create function dossier_completion(p_dossier uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select x || jsonb_build_object('parentBookingId', dossier_chain_parent(p_dossier))
    from dossier_completion_without_chain(p_dossier) x
$$;

alter function dossier_view(uuid) rename to dossier_view_without_chain;
create function dossier_view(p_dossier uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select x || jsonb_build_object('parentBookingId', dossier_chain_parent(p_dossier))
    from dossier_view_without_chain(p_dossier) x
$$;

revoke execute on function dossier_completion_without_chain(uuid) from public, anon, authenticated;
revoke execute on function dossier_view_without_chain(uuid) from public, anon, authenticated;
revoke execute on function dossier_completion(uuid) from public, anon;
revoke execute on function dossier_view(uuid) from public, anon;
grant execute on function dossier_completion(uuid) to authenticated;
grant execute on function dossier_view(uuid) to authenticated;
