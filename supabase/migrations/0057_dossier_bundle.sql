-- 0057 De bundel als pdf (step 2.16, E8 7, E4 3, DATABASE 6.3 and 7.3, ARCHITECTUUR 3.78).
-- Three functions for export-dossier, for the service role only. The bundle of one dossier is the snapshot of
-- the moment it was locked, with what stays live around it: the state, the documents with their signatures,
-- what is asked abroad on the day of the export, and the timeline of the job from the audit log.
-- Only owner and planner, and only for a dossier that was locked. Reading never asks for an entitlement:
-- the bundle can be made after the subscription has ended too (BOUWPLAN 2.16).

-- ------------------------------------------------------------------ the documents of a job
-- What belongs to one dossier of a job: the documents of the job, but of the confirmations only the one made
-- from this dossier (another dossier of the same job has its own); the standing agreement the job falls under;
-- and a document of the company that hires, on this project, that asks this person for a signature. A
-- document of a company higher in a chain is not in it: that company is another one (0056).
create or replace function booking_document_ids(p_booking uuid, p_dossier uuid)
returns setof uuid language sql stable security definer set search_path = public as $$
  select x.id
    from documents x, bookings b
   where b.id = p_booking
     and ((x.booking_id = b.id and x.kind <> 'agreement')
          or (x.kind = 'agreement' and x.generated_from_dossier_id = p_dossier)
          or (x.kind = 'standing_agreement' and b.standing_agreement_id is not null
              and x.standing_agreement_id = b.standing_agreement_id)
          or (x.project_id = b.project_id and x.org_id = b.hiring_org_id and b.worker_profile_id is not null
              and exists (select 1 from signature_requests sr
                           where sr.document_id = x.id and sr.signer_profile_id = b.worker_profile_id)))
$$;
revoke execute on function booking_document_ids(uuid, uuid) from public, anon, authenticated;

-- Whose signatures on a document count for this job: on a document of the job itself, the confirmation and
-- the standing agreement, everyone who signed; on a document of the project only this person. Who else on
-- the project signed it is not in his bundle.
create or replace function booking_signer_counts(p_booking uuid, p_document uuid, p_signer uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from documents x
                  where x.id = p_document
                    and (x.booking_id = p_booking or x.kind in ('agreement', 'standing_agreement')))
      or p_signer = (select worker_profile_id from bookings where id = p_booking)
$$;
revoke execute on function booking_signer_counts(uuid, uuid, uuid) from public, anon, authenticated;

-- ------------------------------------------------------------------ the timeline
-- The terms the company sent with the invitation are stored as a proposal too (send_booking_invite, 0043, and
-- assign_inquiry_as, 0055, for a job born sent), inserted in the same transaction that sends the job. That is the invitation, not other terms: it is left
-- out of the timeline, and so is its acceptance, which comes with the job's acceptance.
create or replace function booking_opening_proposal(p_booking uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select tp.record_id
    from audit_log tp
    join audit_log bk on bk.table_name = 'bookings' and bk.record_id = p_booking and bk.after ->> 'state' = 'sent'
                     and (bk.action = 'insert'
                          or (bk.action = 'update' and bk.before ->> 'state' is distinct from 'sent'))
                     and bk.occurred_at = tp.occurred_at
   where tp.table_name = 'terms_proposals' and tp.action = 'insert'
     and tp.after ->> 'booking_id' = p_booking::text and tp.after ->> 'side' = 'hiring_org'
   order by tp.id limit 1
$$;
revoke execute on function booking_opening_proposal(uuid) from public, anon, authenticated;

-- Wie wat deed en wanneer (DATABASE 7.3): events from the audit log of one job, each with a kind that
-- matches a sentence history.event.*. Never an answer, a direction or an outcome: only that something
-- happened, by whom, and the reason when the company or the zzp'er gave one. E4.4 can use it later.
-- One dossier of the job: its own events, never those of an earlier or later dossier of the same job.
-- A job made from an inquiry is born sent or accepted (0055): its insert counts as the invitation, and as the
-- acceptance by the person when it was born accepted. A proposal is by who proposed it, not by who saved it.
create or replace function booking_timeline(p_booking uuid, p_dossier uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  with b as (select * from bookings where id = p_booking),
  person as (select coalesce(nullif(person_name(b.worker_profile_id), ''), b.invite_name, b.invite_email) as name from b),
  dossier_ids as (select d.id from dossiers d where d.booking_id = p_booking and d.id = p_dossier),
  doc_ids as (select booking_document_ids(p_booking, p_dossier) as id),
  events as (
    select a.occurred_at as at, a.actor_id as actor,
           case a.after ->> 'state'
             when 'sent' then 'booking.sent'
             when 'accepted' then 'booking.accepted'
             when 'declined' then 'booking.declined'
             when 'cancelled' then case when a.after ->> 'cancelled_by_side' = 'worker' then 'booking.withdrew'
                                        else 'booking.cancelled' end
           end as kind,
           null::text as document, null::text as signer,
           case when a.after ->> 'state' = 'cancelled' then a.after ->> 'cancel_reason' end as reason
      from audit_log a
     where a.table_name = 'bookings' and a.record_id = p_booking and a.action = 'update'
       and a.before ->> 'state' is distinct from a.after ->> 'state'
    union all
    select a.occurred_at, a.actor_id, 'booking.sent', null, null, null
      from audit_log a
     where a.table_name = 'bookings' and a.record_id = p_booking and a.action = 'insert'
       and a.after ->> 'state' in ('sent', 'accepted')
    union all
    select a.occurred_at, null, 'booking.accepted', null, null, null
      from audit_log a
     where a.table_name = 'bookings' and a.record_id = p_booking and a.action = 'insert'
       and a.after ->> 'state' = 'accepted'
    union all
    select a.occurred_at, (a.after ->> 'proposed_by')::uuid, 'terms.proposed', null, null, null
      from audit_log a
     where a.table_name = 'terms_proposals' and a.after ->> 'booking_id' = p_booking::text and a.action = 'insert'
       and a.record_id is distinct from booking_opening_proposal(p_booking)
    union all
    select coalesce((a.after ->> 'responded_at')::timestamptz, a.occurred_at),
           coalesce((a.after ->> 'responded_by')::uuid, a.actor_id), 'terms.accepted', null, null, null
      from audit_log a
     where a.table_name = 'terms_proposals' and a.after ->> 'booking_id' = p_booking::text
       and a.after ->> 'state' = 'accepted'
       and (a.action = 'insert' or (a.action = 'update' and a.before ->> 'state' is distinct from 'accepted'))
       and a.record_id is distinct from booking_opening_proposal(p_booking)
    union all
    select a.occurred_at, a.actor_id,
           case when a.after ->> 'state' = 'locked' and a.before ->> 'state' <> 'locked' then 'dossier.locked'
                when a.after ->> 'state' = 'withdrawn' and a.before ->> 'state' <> 'withdrawn' then 'dossier.withdrawn'
                when a.after ->> 'answers_confirmed_at' is not null and a.before ->> 'answers_confirmed_at' is null
                  then 'dossier.completed' end,
           null, null,
           case when a.after ->> 'state' = 'withdrawn' and a.before ->> 'state' <> 'withdrawn' then a.after ->> 'withdrawn_reason' end
      from audit_log a
     where a.table_name = 'dossiers' and a.action = 'update' and a.record_id in (select id from dossier_ids)
    union all
    select a.occurred_at, a.actor_id, 'dossier.decided', null, null, null
      from audit_log a
     where a.table_name = 'dossier_decisions' and a.action = 'insert'
       and (a.after ->> 'dossier_id')::uuid in (select id from dossier_ids)
    union all
    select a.occurred_at, a.actor_id, 'answer.changed', null, null, null
      from audit_log a
     where a.table_name = 'dossier_answers' and a.action = 'update'
       and (a.after ->> 'dossier_id')::uuid in (select id from dossier_ids)
       and a.before ->> 'value' is distinct from a.after ->> 'value'
    union all
    select a.occurred_at, a.actor_id, 'document.added', a.after ->> 'title', null, null
      from audit_log a
     where a.table_name = 'documents' and a.action = 'insert' and a.record_id in (select id from doc_ids)
    union all
    select a.occurred_at, a.actor_id, 'document.withdrawn', a.after ->> 'title', null, null
      from audit_log a
     where a.table_name = 'documents' and a.action = 'update' and a.record_id in (select id from doc_ids)
       and a.after ->> 'withdrawn_at' is not null and a.before ->> 'withdrawn_at' is null
    union all
    -- A signature is not in the audit log: it is its own record, which never changes (DATABASE 7.2).
    select s.signed_at, null, 'document.signed', x.title, s.signer_name, null
      from signatures s
      join signature_requests sr on sr.id = s.signature_request_id
      join documents x on x.id = sr.document_id
     where x.id in (select id from doc_ids) and booking_signer_counts(p_booking, x.id, sr.signer_profile_id)
  )
  select coalesce(jsonb_agg(jsonb_build_object(
           'at', e.at, 'kind', e.kind, 'actor', coalesce(person_name(e.actor), ''),
           'name', coalesce(e.signer, (select name from person), ''),
           'document', e.document, 'reason', e.reason)
         -- Events of one moment, such as a job from an inquiry that is born accepted, in the order they happen.
         order by e.at, case e.kind when 'booking.sent' then 0 when 'terms.proposed' then 1
                                   when 'booking.accepted' then 2 when 'terms.accepted' then 3 else 4 end, e.kind), '[]'::jsonb)
    from events e
   where e.kind is not null
$$;
revoke execute on function booking_timeline(uuid, uuid) from public, anon, authenticated;

-- ------------------------------------------------------------------ the bundle of one dossier
-- not_found for whoever is not owner or planner of the company that hires, and for a dossier that does not
-- exist: one answer, so nobody learns which dossiers there are. draft for a dossier that was never locked.
create or replace function dossier_bundle_as(p_actor uuid, p_dossier uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  d dossiers;
  b bookings;
begin
  select * into d from dossiers where id = p_dossier;
  if d.id is null or not decides_booking_as(p_actor, d.booking_id) then
    return jsonb_build_object('code', 'not_found');
  end if;
  if d.snapshot is null or d.locked_at is null then return jsonb_build_object('code', 'draft'); end if;
  select * into b from bookings where id = d.booking_id;

  return jsonb_build_object(
    'code', 'ok',
    'dossierId', d.id,
    'bookingId', b.id,
    'projectId', b.project_id,
    'orgId', b.hiring_org_id,
    -- In a chain the company that hires is the main contractor; the company of the project is the one at
    -- the top. The bundle names it where leiding en toezicht points at it (DOSSIER 7.3).
    'projectOrgName', (select org_display_name(p.org_id) from projects p where p.id = b.project_id),
    'state', d.state,
    'snapshot', d.snapshot,
    'snapshotHash', d.snapshot_hash,
    'lockedBy', person_name(d.locked_by),
    'lockedAt', d.locked_at,
    'withdrawnBy', person_name(d.withdrawn_by),
    'withdrawnAt', d.withdrawn_at,
    'withdrawnReason', d.withdrawn_reason,
    'actorName', person_name(p_actor),
    'documents', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', x.id, 'title', x.title, 'kind', x.kind,
        'state', coalesce(x.agreement_state::text, x.state::text),
        'withdrawnAt', x.withdrawn_at,
        'filePath', x.file_path,
        'signedFilePath', x.signed_file_path,
        'signers', (select coalesce(jsonb_agg(jsonb_build_object(
                       'name', sr.signer_name,
                       'signedAt', s.signed_at,
                       'method', s.evidence ->> 'method')
                     order by sr.created_at), '[]')
                      from signature_requests sr left join signatures s on s.signature_request_id = sr.id
                     where sr.document_id = x.id and (sr.withdrawn_at is null or s.id is not null)
                       and booking_signer_counts(b.id, x.id, sr.signer_profile_id)))
      order by x.created_at), '[]')
      from documents x where x.id in (select booking_document_ids(b.id, d.id))),
    'abroad', booking_abroad(b.id),
    'timeline', booking_timeline(b.id, d.id));
end $$;
revoke execute on function dossier_bundle_as(uuid, uuid) from public, anon, authenticated;
grant execute on function dossier_bundle_as(uuid, uuid) to service_role;

-- ------------------------------------------------------------------ the dossiers of a project
-- Exporteer alle dossiers (E4 3): een bundel per vastgelegd dossier. A withdrawn dossier is not in it: it
-- is no longer the dossier of the job, and E8 exports it on its own with its withdrawal.
create or replace function project_bundle_dossiers_as(p_actor uuid, p_project uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  p projects;
begin
  select * into p from projects where id = p_project;
  if p.id is null or not exists (select 1 from org_members m
                                  where m.org_id = p.org_id and m.profile_id = p_actor and m.is_active
                                    and m.role in ('owner', 'planner')) then
    return jsonb_build_object('code', 'not_found');
  end if;
  return jsonb_build_object(
    'code', 'ok',
    'orgId', p.org_id,
    'projectId', p.id,
    'projectName', p.name,
    'dossierIds', (select coalesce(jsonb_agg(d.id order by b.starts_on, d.locked_at), '[]')
                     from dossiers d join bookings b on b.id = d.booking_id
                    where b.project_id = p.id and b.hiring_org_id = p.org_id and d.state = 'locked'));
end $$;
revoke execute on function project_bundle_dossiers_as(uuid, uuid) from public, anon, authenticated;
grant execute on function project_bundle_dossiers_as(uuid, uuid) to service_role;
