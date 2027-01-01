-- O.53a: Dossiers van het project per partij (ARCHITECTUUR 3.201). One read for the tab: per zzp'er with whom
-- the company itself has an accepted job on this project, his afspraken, his documents, the stand of his
-- dossier, when an earlier dossier with him was locked, and the people he brought along (the keten) with their
-- documents. Never an outcome, never a price: that stays in the dossier and at the job.

create or replace function party_documents(p_project uuid, p_profile uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  -- The documents of the project this person signs (Document toevoegen with tekenen): how many, how many he
  -- signed, and the titles still open. A read-only document has no request and does not count, and neither does
  -- a document of another company on the project (one further down a chain).
  select jsonb_build_object(
    'total', count(*),
    'signed', count(s.id),
    'open', coalesce(jsonb_agg(d.title order by d.created_at) filter (where s.id is null), '[]'::jsonb))
    from documents d
    join signature_requests sr on sr.document_id = d.id and sr.signer_profile_id = p_profile
    left join lateral (select x.id from signatures x where x.signature_request_id = sr.id limit 1) s on true
   where d.project_id = p_project and d.org_id = (select org_id from projects where id = p_project)
     and d.kind not in ('agreement', 'standing_agreement')
     and d.withdrawn_at is null and (sr.withdrawn_at is null or s.id is not null)
$$;
revoke execute on function party_documents(uuid, uuid) from public, anon, authenticated;

create or replace function project_parties(p_project uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  p projects;
begin
  select * into p from projects where id = p_project;
  if p.id is null or not can_manage_bookings_as(auth.uid(), p.org_id, p.id) then return null; end if;
  return jsonb_build_object(
    'viewer', project_viewer(p.org_id),
    'firstShiftOn', coalesce((select min(s.day) from shifts s
                              where s.project_id = p.id and s.org_id = p.org_id and s.removed_at is null),
                             p.starts_on),
    'parties', coalesce((
      select jsonb_agg(jsonb_build_object(
               'bookingId', b.id,
               'name', person_name(b.worker_profile_id),
               'shifts', (select count(*) from shift_assignments a
                           where a.booking_id = b.id and a.kind = 'booking'
                             and a.state in ('pending', 'accepted', 'awaiting_times')),
               'signedOff', (select count(*) from shift_assignments a
                              where a.booking_id = b.id and a.kind = 'booking' and a.state = 'signed_off'),
               'step', booking_step_inputs(b.id),
               'signatureRequestId', (select sr.id from signature_requests sr
                                       join documents d on d.id = sr.document_id
                                       join dossiers x on x.id = d.generated_from_dossier_id
                                      where x.booking_id = b.id and d.kind = 'agreement' and d.withdrawn_at is null
                                        and sr.signer_profile_id = b.worker_profile_id
                                        and signing_status(sr, d) in ('awaiting_signature', 'expired')
                                      order by sr.created_at desc limit 1),
               'standing', sa.id is not null,
               'deviates', sa.id is not null and b.terms_set_id is distinct from sa.terms_set_id,
               'lockedAt', (select x.locked_at from dossiers x where x.booking_id = b.id and x.state = 'locked'),
               'signedAt', (select max(sg.signed_at) from dossiers x
                              join documents d on d.generated_from_dossier_id = x.id and d.kind = 'agreement'
                                              and d.withdrawn_at is null
                              join signature_requests sr on sr.document_id = d.id
                                                        and sr.signer_profile_id = b.worker_profile_id
                              join signatures sg on sg.signature_request_id = sr.id
                             where x.booking_id = b.id and x.state = 'locked'),
               'previousAt', (select max(x.locked_at) from dossiers x
                                join bookings pb on pb.id = x.booking_id
                               where x.state = 'locked' and pb.hiring_org_id = b.hiring_org_id
                                 and pb.worker_profile_id = b.worker_profile_id and pb.project_id <> b.project_id),
               'documents', party_documents(p.id, b.worker_profile_id),
               'people', coalesce((
                 select jsonb_agg(jsonb_build_object(
                          'bookingId', l.booking_id,
                          'name', l.worker_name,
                          'documents', party_documents(p.id, lb.worker_profile_id))
                          order by l.depth, l.worker_name)
                   from chain_for_booking(b.id) l
                   join bookings lb on lb.id = l.booking_id
                  where l.booking_id <> b.id), '[]'::jsonb))
               order by b.starts_on, person_name(b.worker_profile_id))
        from bookings b
        left join standing_agreements sa on sa.id = b.standing_agreement_id and sa.state = 'signed'
       where b.project_id = p.id and b.hiring_org_id = p.org_id and b.state = 'accepted'
         and b.parent_booking_id is null and b.crew_request_id is null
         and b.worker_profile_id is not null
         and (b.archived_at is null or p.archived_at is not null)), '[]'::jsonb));
end $$;
revoke execute on function project_parties(uuid) from public, anon;
grant execute on function project_parties(uuid) to authenticated;
