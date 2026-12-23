-- 0059 Gegevens en privacy (step 2.18, H7, DATABASE 3.2, 3.6, 3.9, 11 and 12).
-- Deleting an account has a grace period. request-account-deletion asks request_account_deletion_as, which
-- refuses while something must happen first. After the grace period process-account-deletions, every night,
-- asks claim_account_deletions: that removes what is only his, ends what he had with others (also what his own
-- eenmanszaak, or a company that has nobody left without him, has with the people it hires, with its open
-- invitations) and keeps the profile with the name, because dossiers and signed documents of the other party
-- point to it. Of his eenmanszaak the name and the numbers stay, the address and the contact go. The auth user
-- is soft-deleted by the function, through GoTrue, never here.
-- It takes two nights. Night 1 (stage close): the data goes and the function closes the login, then calls
-- account_login_closed. An access token he already had still works for its lifetime (an hour), so he could
-- still write. Night 2 (stage finish): the data goes once more, which removes whatever he wrote in between, and
-- only then the function finishes and sends the last mail. delete_account_data can run any number of times.
-- What waits for his signature is withdrawn as Intrekken does, the introductions that ended lose their links,
-- and no link that was not used and no request that was not signed keeps his real address (a signature keeps it).
-- What is linked to his account goes; an invitation to an address that was never linked to his profile belongs
-- to whoever sent it, and stays. Matching by address stops at the first deletion: the address is free since then.
-- A standing agreement that ended is no longer made signed by the last signature (submit_signature_as).
-- A deleted person is no longer offered to hire (hire_connection_visible), reminded or told about an inquiry
-- (remind_inquiry_as, assign_inquiry_as, close_inquiry_as), nor asked to sign something new
-- (add_project_document_as, attach_confirmation_as). A notification that still reaches him after the deletion
-- is finished goes the next night.
-- A copy of his own data: my_data_as gives it to export-my-data, copy_ready_as tells him it is ready, and
-- expired_copies says which copies are older than seven days.
-- privacy_overview reads the page for the browser.
-- A recorded exception to DATABASE 1.4: after the deletion the audit rows of his certificates and intakes keep
-- the event but lose the content (before and after). No trigger stops an update of audit_log; if one comes, it
-- must let this function through.

alter table profiles add column deleted_at timestamptz;
-- After the database work the function still removes the files and closes the login. Until the deletion is
-- finished, the old address waits here for the last mail and the next night tries again; finishing clears it.
alter table profiles add column deletion_finished_at timestamptz, add column deletion_mail_to text;
-- When the function closed the login. Finishing waits an hour after it: the lifetime of an access token.
alter table profiles add column deletion_login_closed_at timestamptz;
alter table profiles add constraint profiles_deleted_after_request
  check (deleted_at is null or deletion_requested_at is not null);

-- ------------------------------------------------------------------ helpers
-- The day in the Netherlands, whatever the time zone of the session.
create or replace function dutch_today()
returns date language sql stable set search_path = public as $$
  select (now() at time zone 'Europe/Amsterdam')::date
$$;

-- What must happen first (DATABASE 3.2), per thing: a job that still runs or waits for his answer, a job a
-- company of his still hires for, and a company of which he is the owner that still has a right or colleagues.
create or replace function deletion_blockers_for(p_actor uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  with running as (
    select count(*)::int as n from bookings b
     where b.worker_profile_id = p_actor and b.state in ('sent', 'accepted') and b.ends_on >= dutch_today()),
  hiring as (
    select count(*)::int as n from bookings b
      join org_members m on m.org_id = b.hiring_org_id
     where m.profile_id = p_actor and m.is_active and m.role = 'owner'
       and b.state in ('sent', 'accepted') and b.ends_on >= dutch_today()),
  owned as (
    select o.id, org_display_name(o.id) as org_name from org_members m
      join organizations o on o.id = m.org_id
     where m.profile_id = p_actor and m.is_active and m.role = 'owner' and o.kind = 'company'
       and (has_entitlement(o.id, 'core')
            or exists (select 1 from org_members other
                        where other.org_id = o.id and other.is_active and other.profile_id <> p_actor)))
  select coalesce((select jsonb_agg(x.item order by x.n, x.org_name) from (
      select 1 as n, null::text as org_name, jsonb_build_object('code', 'running_job', 'count', r.n) as item
        from running r where r.n > 0
      union all
      select 2, null, jsonb_build_object('code', 'open_hiring', 'count', h.n) from hiring h where h.n > 0
      union all
      select 3, o.org_name, jsonb_build_object('code', 'company_owner', 'orgName', o.org_name) from owned o) x), '[]'::jsonb)
$$;

-- The old shape, for whoever is signed in: the codes, each once.
create or replace function deletion_blockers()
returns text[] language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(distinct b ->> 'code'), '{}')
    from jsonb_array_elements(deletion_blockers_for(auth.uid())) b
$$;

-- ------------------------------------------------------------------ asking and Toch niet
-- The grace period ends at 00:00 in the Netherlands, grace days after the Dutch today. Only for
-- request-account-deletion, after it checked the password and the session.
create or replace function request_account_deletion_as(p_actor uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  p profiles;
  blockers jsonb;
  due_on date;
  due_at timestamptz;
begin
  select * into p from profiles where id = p_actor for update;
  if p.id is null or p.deleted_at is not null or p.deletion_requested_at is not null then
    return jsonb_build_object('code', 'conflict');
  end if;
  blockers := deletion_blockers_for(p_actor);
  if jsonb_array_length(blockers) > 0 then
    return jsonb_build_object('code', 'blocked', 'blockers', blockers);
  end if;
  due_on := dutch_today() + coalesce(setting_int('account_deletion_grace_days'), 14);
  due_at := due_on::timestamp at time zone 'Europe/Amsterdam';
  update profiles set deletion_requested_at = now(), deletion_due_at = due_at, updated_at = now() where id = p_actor;
  return jsonb_build_object('code', 'ok', 'dueOn', due_on, 'dueAt', due_at,
                            'email', lower(p.email), 'name', person_name(p_actor));
end $$;

-- Toch niet works until the deletion has been carried out, then no longer.
create or replace function cancel_account_deletion()
returns void language plpgsql security definer set search_path = public as $$
begin
  update profiles
     set deletion_requested_at = null, deletion_due_at = null, updated_at = now()
   where id = auth.uid() and deletion_requested_at is not null and deleted_at is null;
  if not found then
    raise exception 'No deletion was requested';
  end if;
end $$;

-- ------------------------------------------------------------------ carrying it out
-- What goes, what ends and what stays for one person (H7 4). Called only by claim_account_deletions, on night 1
-- and again on every night after it until the deletion is finished. Each run removes what is there by then and
-- ends only what is still open, so the other party hears it once. The mail goes to the old address, kept in
-- deletion_mail_to, never to the scrubbed one.
create or replace function delete_account_data(p_profile uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  p profiles;
  mail_to text;
  sole_orgs uuid[];
  closed_orgs uuid[];
  since timestamptz;
  tok_ids uuid[];
  cert_ids uuid[];
  intake_ids uuid[];
  inquiry_ids uuid[];
  doc_ids uuid[];
  c connections;
  s standing_agreements;
  gone text := p_profile::text || '@verwijderd.invalid';
begin
  select * into p from profiles where id = p_profile;
  mail_to := coalesce(p.deletion_mail_to, lower(p.email));
  -- The first deletion. p was read before this run sets deleted_at, so on night 1 it is now. Since then his old
  -- address is free: someone else (a new account, or a company that invites that address) may use it.
  since := coalesce(p.deleted_at, now());
  perform set_config('kordis.actor_id', p_profile::text, true);

  -- His eenmanszaak. After the first run his memberships are off, so then the inactive ones count too.
  sole_orgs := array(select m.org_id from org_members m join organizations o on o.id = m.org_id
                      where m.profile_id = p_profile and (m.is_active or p.deleted_at is not null)
                        and m.role = 'owner' and o.kind = 'sole_trader');
  -- What closes with him: his eenmanszaak, and a company of which he was an owner and that keeps no other
  -- active member once his membership is off. Counted the same way on a later run.
  closed_orgs := array(select m.org_id from org_members m join organizations o on o.id = m.org_id
                        where m.profile_id = p_profile and (m.is_active or p.deleted_at is not null) and m.role = 'owner'
                          and (o.kind = 'sole_trader'
                               or not exists (select 1 from org_members other
                                               where other.org_id = o.id and other.is_active and other.profile_id <> p_profile)));
  cert_ids := array(select id from profile_certificates where profile_id = p_profile);
  intake_ids := array(select id from profile_intakes where profile_id = p_profile);

  -- What goes. A job keeps that the fast route was confirmed, not which intake.
  update bookings set intake_confirmed_id = null where intake_confirmed_id = any(intake_ids);
  delete from profile_certificates where profile_id = p_profile;
  delete from profile_intakes where profile_id = p_profile;
  delete from org_insurances where org_id = any(sole_orgs);
  delete from own_terms where org_id = any(sole_orgs);
  delete from notifications where profile_id = p_profile;
  delete from notification_preferences where profile_id = p_profile;
  delete from availability_rules where profile_id = p_profile;
  delete from availability_blocks where profile_id = p_profile;
  delete from kordis_admins where profile_id = p_profile;
  -- Of his eenmanszaak the name, the numbers and the signer stay: dossiers and documents name the business.
  -- The address and the contact go.
  update organizations
     set address_line = null, postal_code = null, city = null, business_email = null, business_phone = null,
         updated_at = now()
   where id = any(sole_orgs)
     and (address_line is not null or postal_code is not null or city is not null
          or business_email is not null or business_phone is not null);

  -- What ends, as end_standing_agreement (0042) and end_connection (0040) do from his side.
  for c in select * from connections where worker_profile_id = p_profile and state = 'active' for update loop
    for s in select * from standing_agreements where connection_id = c.id and state <> 'ended' for update loop
      update terms_proposals set state = 'withdrawn', responded_by = p_profile, responded_at = now()
       where standing_agreement_id = s.id and state = 'open';
      update standing_agreements set state = 'ended', ended_at = now(), ended_reason = 'ended', updated_at = now()
       where id = s.id;
      insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
      select r.profile_id, r.org_id, 'standing_ended', 'standing_agreements', s.id
        from connection_side_people(c, 'hiring_org') r;
    end loop;
    update connections
       set state = 'ended', ended_at = now(), ended_by_side = 'worker',
           shares_passport = false, shares_passport_changed_at = now()
     where id = c.id;
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
    select m.profile_id, c.hiring_org_id, 'connection_ended', 'connections', c.id
      from org_members m where m.org_id = c.hiring_org_id and m.is_active and m.role in ('owner', 'planner');
  end loop;
  -- An introduction he sent that nobody accepted yet can no longer be accepted.
  update connections set state = 'ended', ended_at = now(), ended_by_side = 'worker', shares_passport = false
   where worker_profile_id = p_profile and state = 'invited';

  -- What his eenmanszaak, or a company that closes with him, has with the people it hires ends too, as
  -- end_connection does from the hiring side: the relation, its standing agreements with the open proposals,
  -- the inquiries still out, and its invitations to join or to connect.
  for c in select * from connections where hiring_org_id = any(closed_orgs) and state in ('active', 'invited') for update loop
    for s in select * from standing_agreements where connection_id = c.id and state <> 'ended' for update loop
      update terms_proposals set state = 'withdrawn', responded_by = p_profile, responded_at = now()
       where standing_agreement_id = s.id and state = 'open';
      update standing_agreements set state = 'ended', ended_at = now(), ended_reason = 'ended', updated_at = now()
       where id = s.id;
      insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
      select r.profile_id, r.org_id, 'standing_ended', 'standing_agreements', s.id
        from connection_side_people(c, 'worker') r;
    end loop;
    update connections
       set state = 'ended', ended_at = now(), ended_by_side = 'hiring_org', shares_passport = false,
           shares_passport_changed_at = case when c.state = 'active' then now() else shares_passport_changed_at end
     where id = c.id;
    if c.worker_profile_id is not null then
      insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
      values (c.worker_profile_id, c.worker_org_id, 'connection_ended', 'connections', c.id);
    end if;
  end loop;
  -- Its inquiries still out are closed as Uitvraag sluiten does (close_inquiry_as, 0055), without the mail.
  inquiry_ids := array(select id from inquiries where org_id = any(closed_orgs) and state = 'sent');
  update inquiry_responses r set outcome = 'not_this_time', decided_by = p_profile, decided_at = now()
    from inquiry_items it
   where it.id = r.inquiry_item_id and it.inquiry_id = any(inquiry_ids) and r.outcome is null;
  update inquiries set state = 'closed', closed_at = now(), updated_at = now() where id = any(inquiry_ids);
  insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
  select c2.worker_profile_id, c2.worker_org_id, 'inquiry_closed', 'inquiries', rc.inquiry_id
    from inquiry_recipients rc join connections c2 on c2.id = rc.connection_id
   where rc.inquiry_id = any(inquiry_ids);
  -- The introductions that ended here can no longer be opened, as with Uitnodiging intrekken (0040): his own as
  -- zzp'er and those of an org that closes with him. Nor can an invitation to join such an org.
  update access_tokens set revoked_at = now()
   where purpose = 'intro_invite' and used_at is null and revoked_at is null
     and subject_id in (select x.id from connections x
                         where (x.worker_profile_id = p_profile or x.hiring_org_id = any(closed_orgs)) and x.state = 'ended');
  update access_tokens set revoked_at = now()
   where purpose in ('org_invite', 'intro_invite') and org_id = any(closed_orgs) and used_at is null and revoked_at is null;

  -- What still waits for his signature is withdrawn, as Intrekken does (withdraw_agreement_as, 0051): a
  -- confirmation or a standing agreement as a whole, with every open request and every link of it. The other
  -- party sees it as withdrawn; Intrekken sends a mail only to who had not signed, other than who withdraws, so
  -- here nobody. Of a document of a project only his request lapses, as when he leaves the project
  -- (leave_project_documents, 0052), and the document is signed when everyone else signed.
  doc_ids := array(select distinct d.id from signature_requests sr join documents d on d.id = sr.document_id
                    where sr.signer_profile_id = p_profile and sr.withdrawn_at is null
                      and d.kind in ('agreement', 'standing_agreement') and d.agreement_state = 'awaiting_signature'
                      and not exists (select 1 from signatures y where y.signature_request_id = sr.id));
  update documents set agreement_state = 'withdrawn', withdrawn_at = now(), updated_at = now() where id = any(doc_ids);
  update access_tokens set revoked_at = now()
   where purpose = 'signature' and revoked_at is null
     and subject_id in (select x.id from signature_requests x
                         where x.document_id = any(doc_ids)
                            or (x.signer_profile_id = p_profile and x.withdrawn_at is null
                                and not exists (select 1 from signatures y where y.signature_request_id = x.id)));
  update signature_requests x set withdrawn_at = now(), updated_at = now()
   where x.withdrawn_at is null and (x.document_id = any(doc_ids) or x.signer_profile_id = p_profile)
     and not exists (select 1 from signatures y where y.signature_request_id = x.id);
  update documents d set state = 'signed', updated_at = now()
   where d.state = 'awaiting_signature' and d.withdrawn_at is null
     and exists (select 1 from signature_requests x where x.document_id = d.id and x.signer_profile_id = p_profile)
     and exists (select 1 from signature_requests x where x.document_id = d.id and x.withdrawn_at is null)
     and not exists (select 1 from signature_requests x
                      where x.document_id = d.id and x.withdrawn_at is null
                        and not exists (select 1 from signatures y where y.signature_request_id = x.id));

  -- His real address. What is linked to his account goes: no link of his that was not used stays open, and no
  -- link and no request that was not signed keeps the address; a signature keeps it, as evidence (DATABASE
  -- 7.2). An invitation to an address that was never linked to his profile belongs to whoever sent it, and
  -- stays as it is: to join a company (org_invite) or the pilot (pilot_invite), a job for that address that
  -- nobody took (booking_invite, the job has no worker_profile_id) and an introduction to that address that
  -- nobody accepted and that did not end here (intro_invite). A link or a request for another profile is not
  -- his either. Matching by address only looks at what was there before the first deletion (since). The
  -- newsletter is not part of the account (DATABASE 3.8): its links stay, so he can still unsubscribe.
  -- subject_id is the job for booking_invite (0043), the relation for intro_invite (0040), the request for
  -- signature (0051), the recipient for inquiry (0055); org_invite and pilot_invite have none (0015).
  tok_ids := array(
    select t.id from access_tokens t
     where lower(t.email) = mail_to and t.created_at <= since
       and t.purpose not in ('newsletter_confirm', 'newsletter_unsubscribe', 'org_invite', 'pilot_invite')
       and (t.purpose <> 'booking_invite'
            or exists (select 1 from bookings b where b.id = t.subject_id and b.worker_profile_id = p_profile))
       and (t.purpose <> 'intro_invite'
            or exists (select 1 from connections x where x.id = t.subject_id
                          and (x.worker_profile_id = p_profile or (x.hiring_org_id = any(closed_orgs) and x.state = 'ended'))))
       and (t.purpose <> 'signature'
            or exists (select 1 from signature_requests x where x.id = t.subject_id
                          and (x.signer_profile_id is null or x.signer_profile_id = p_profile)))
       and (t.purpose <> 'inquiry'
            or exists (select 1 from inquiry_recipients rc join connections x on x.id = rc.connection_id
                        where rc.id = t.subject_id and x.worker_profile_id = p_profile)));
  update access_tokens set revoked_at = now() where id = any(tok_ids) and used_at is null and revoked_at is null;
  update access_tokens set email = gone where id = any(tok_ids);
  update signature_requests x set signer_email = gone, updated_at = now()
   where (x.signer_profile_id = p_profile
          or (x.signer_profile_id is null and lower(x.signer_email) = mail_to and x.created_at <= since))
     and x.signer_email <> gone
     and not exists (select 1 from signatures y where y.signature_request_id = x.id);
  -- The address a company used to invite him, on what became his: the relation it started and his jobs.
  -- An introduction he sent himself keeps the address of the company he invited.
  update connections set invite_email = gone
   where worker_profile_id = p_profile and initiated_by_side = 'hiring_org'
     and invite_email is not null and invite_email <> gone;
  update bookings set invite_email = gone, updated_at = now()
   where worker_profile_id = p_profile and invite_email is not null and invite_email <> gone;

  update org_members set is_active = false, updated_at = now() where profile_id = p_profile and is_active;
  update support_access_grants set revoked_at = now()
   where profile_id = p_profile and revoked_at is null and valid_until > now();

  -- The event stays in the audit, the content of his certificates and intakes goes (the exception to 1.4).
  update audit_log set before = null, after = null
   where ((table_name = 'profile_certificates' and record_id = any(cert_ids))
          or (table_name = 'profile_intakes' and record_id = any(intake_ids)))
     and (before is not null or after is not null);
  -- The audit of what got the gone address above keeps the event and the rest, but not his real address.
  update audit_log a
     set before = case when a.before ? k.col and a.before ->> k.col <> gone then jsonb_set(a.before, array[k.col], to_jsonb(gone)) else a.before end,
         after  = case when a.after  ? k.col and a.after  ->> k.col <> gone then jsonb_set(a.after,  array[k.col], to_jsonb(gone)) else a.after end
    from (select 'connections'::text t, 'invite_email'::text col, ac.id from connections ac where ac.invite_email = gone
          union all select 'bookings', 'invite_email', ab.id from bookings ab where ab.invite_email = gone
          union all select 'signature_requests', 'signer_email', ax.id from signature_requests ax where ax.signer_email = gone) k
   where a.table_name = k.t and a.record_id = k.id
     and ((a.before ->> k.col) is distinct from gone and a.before ? k.col
          or (a.after ->> k.col) is distinct from gone and a.after ? k.col);

  -- The profile stays with the name; the rest of it goes.
  update profiles
     set email = gone, phone = null, avatar_url = null,
         date_of_birth = null, nationality = null, is_available_for_work = false,
         deleted_at = coalesce(deleted_at, now()), deletion_mail_to = mail_to, updated_at = now()
   where id = p_profile;

  return jsonb_build_object('profileId', p_profile, 'email', mail_to, 'name', trim(p.first_name || ' ' || p.last_name),
                            'soleTraderOrgIds', to_jsonb(sole_orgs));
end $$;

-- The people whose grace period is over, each once: a second run finds nobody. Whoever has something that
-- must happen first again (a new job in the grace period) is skipped until it is done. Each row says what the
-- function does next: close (remove the files and close the login) or finish (once more, then the last mail).
create or replace function claim_account_deletions()
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  r record;
  result jsonb := '[]'::jsonb;
begin
  -- Whatever still reached someone whose deletion is finished (a reminder or a cancellation of a past job of his).
  delete from notifications n using profiles dp where dp.id = n.profile_id and dp.deletion_finished_at is not null;
  -- Night 1.
  for r in select id from profiles
            where deletion_due_at <= now() and deleted_at is null
            order by deletion_due_at
            for update skip locked loop
    if jsonb_array_length(deletion_blockers_for(r.id)) > 0 then continue; end if;
    result := result || jsonb_build_array(delete_account_data(r.id) || jsonb_build_object('stage', 'close'));
  end loop;
  -- Every night after it, until finished. An access token stays valid for an hour (jwt_expiry) after the login
  -- closed, so he could still write with it: the data goes once more, and finish comes only when the login has
  -- been closed for longer than that hour. Not within the hour of the deletion either, so a run that is still
  -- busy is not done twice.
  for r in select pr.id, pr.deletion_login_closed_at from profiles pr
            where pr.deleted_at is not null and pr.deletion_finished_at is null and pr.deleted_at < now() - interval '1 hour'
            order by pr.deleted_at
            for update skip locked loop
    result := result || jsonb_build_array(delete_account_data(r.id) || jsonb_build_object('stage',
      case when r.deletion_login_closed_at < now() - interval '1 hour' then 'finish' else 'close' end));
  end loop;
  return result;
end $$;

-- The function closed the login (the auth user is soft-deleted). The first moment counts.
create or replace function account_login_closed(p_profile uuid)
returns boolean language sql security definer set search_path = public as $$
  with done as (
    update profiles set deletion_login_closed_at = coalesce(deletion_login_closed_at, now())
     where id = p_profile and deleted_at is not null
    returning 1)
  select exists (select 1 from done)
$$;

-- The files are gone and the login is closed: the deletion is done, and the old address goes too. Never before
-- the login was closed.
create or replace function finish_account_deletion(p_profile uuid)
returns boolean language sql security definer set search_path = public as $$
  with done as (
    update profiles set deletion_finished_at = now(), deletion_mail_to = null
     where id = p_profile and deleted_at is not null and deletion_finished_at is null
       and deletion_login_closed_at is not null
    returning 1)
  select exists (select 1 from done)
$$;

-- ------------------------------------------------------------------ a deleted person is not reachable
-- The same as 0043, without a deleted person: a company can no longer pick him on E6.
create or replace function hire_connection_visible(c connections, p_viewer uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select c.worker_profile_id is not null
     and not exists (select 1 from profiles dp where dp.id = c.worker_profile_id and dp.deleted_at is not null)
     and (c.state = 'active'
          or (c.state = 'ended' and c.accepted_at is not null
              and not exists (select 1 from connections n where n.hiring_org_id = c.hiring_org_id
                                and n.worker_profile_id = c.worker_profile_id and n.state = 'active')))
     and (exists (select 1 from org_members m where m.org_id = c.hiring_org_id and m.profile_id = p_viewer
                    and m.is_active and m.role in ('owner', 'planner'))
          or (c.state = 'active'
              and exists (select 1 from org_members m where m.org_id = c.hiring_org_id and m.profile_id = p_viewer
                            and m.is_active and m.role = 'project_lead')
              and exists (select 1 from bookings b join project_leads pl on pl.project_id = b.project_id
                           where b.hiring_org_id = c.hiring_org_id and b.worker_profile_id = c.worker_profile_id
                             and pl.profile_id = p_viewer)))
$$;

-- The same as 0055: Dit keer niet to a deleted person gives no address and no notification.
create or replace function assign_inquiry_as(p_actor uuid, p_response uuid, p_action text, p_token_hashes text[] default '{}')
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  r inquiry_responses;
  it inquiry_items;
  i inquiries;
  rc inquiry_recipients;
  c connections;
  pr project_roles;
  pj projects;
  sa standing_agreements;
  set_id uuid;
  result text;
  run record;
  n int := 0;
  bk uuid;
  deadline timestamptz;
  email text;
  jobs jsonb := '[]'::jsonb;
begin
  if p_action not in ('assign', 'not_this_time') then return jsonb_build_object('code', 'invalid_input'); end if;
  select * into r from inquiry_responses where id = p_response for update;
  select * into it from inquiry_items where id = r.inquiry_item_id;
  select * into i from inquiries where id = it.inquiry_id for update;
  if r.id is null or i.id is null or not manages_inquiry_as(p_actor, i.org_id) then
    return jsonb_build_object('code', 'not_found');
  end if;
  select * into rc from inquiry_recipients where id = r.recipient_id;
  select * into c from connections where id = rc.connection_id;
  select * into pr from project_roles where id = it.project_role_id;
  select * into pj from projects where id = it.project_id;
  -- A deleted person gets no mail (the function sends none without an address) and no notification.
  email := (select lower(p.email) from profiles p where p.id = c.worker_profile_id and p.deleted_at is null);
  if i.state <> 'sent' then return jsonb_build_object('code', 'conflict', 'reason', 'closed'); end if;
  if r.outcome is not null then return jsonb_build_object('code', 'conflict', 'reason', 'decided'); end if;
  perform set_config('kordis.actor_id', p_actor::text, true);

  if p_action = 'not_this_time' then
    update inquiry_responses set outcome = 'not_this_time', decided_by = p_actor, decided_at = now() where id = r.id;
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
    select c.worker_profile_id, c.worker_org_id, 'inquiry_not_this_time', 'inquiries', i.id where email is not null;
    return jsonb_build_object('code', 'ok', 'result', 'not_this_time', 'email', email, 'name', person_name(c.worker_profile_id),
                              'orgName', org_display_name(i.org_id), 'projectName', pj.name, 'inquiryId', i.id);
  end if;

  if r.answer = 'no' then return jsonb_build_object('code', 'invalid_input'); end if;
  if inquiry_item_assigned(it.id) >= it.places then return jsonb_build_object('code', 'conflict', 'reason', 'full'); end if;
  if c.state <> 'active' then return jsonb_build_object('code', 'conflict', 'reason', 'connection'); end if;
  if pr.archived_at is not null or pj.archived_at is not null then return jsonb_build_object('code', 'not_found'); end if;
  if not can_hire(i.org_id) then return jsonb_build_object('code', 'cannot_hire'); end if;

  -- The terms: what he proposed, else the agreement he named, else the one that holds (the newest).
  if r.standing_agreement_id is not null then
    select * into sa from standing_agreements s
     where s.id = r.standing_agreement_id and s.state = 'signed' and s.effective_from <= it.starts_on;
  end if;
  if sa.id is null then
    select * into sa from standing_agreements s
     where s.connection_id = c.id and s.state = 'signed' and s.effective_from <= it.starts_on
     order by s.effective_from desc limit 1;
  end if;
  set_id := coalesce(r.proposed_terms_set_id, sa.terms_set_id);
  result := case when set_id is null then 'draft' when r.valid_until >= current_date then 'accepted' else 'invited' end;

  for run in
    select * from inquiry_day_runs(case when r.answer = 'partly' then r.available_days
                                        else array(select generate_series(it.starts_on, it.ends_on, interval '1 day')::date) end)
  loop
    n := n + 1;
    if result = 'invited' and (coalesce(array_length(p_token_hashes, 1), 0) < n or length(p_token_hashes[n]) < 32) then
      raise exception 'A token is missing for job %', n;
    end if;
    deadline := case when result = 'invited' then default_response_deadline(run.starts_on) end;
    insert into bookings (project_id, hiring_org_id, worker_profile_id, worker_org_id, connection_id, starts_on, ends_on,
                          work_country_code, terms_set_id, standing_agreement_id, terms_confirmed_at, origin,
                          inquiry_response_id, state, invited_at, responded_at, response_deadline)
    values (pj.id, i.org_id, c.worker_profile_id, c.worker_org_id, c.id, run.starts_on, run.ends_on,
            pr.work_country_code, set_id, sa.id,
            case when result = 'accepted' then now() end, 'inquiry', r.id,
            case result when 'accepted' then 'accepted'::booking_state when 'invited' then 'sent'::booking_state
                        else 'draft'::booking_state end,
            case when result <> 'draft' then now() end, case when result = 'accepted' then now() end, deadline)
    returning id into bk;
    insert into booking_roles (booking_id, project_role_id) values (bk, pr.id);
    if result = 'accepted' and r.proposed_terms_set_id is not null then
      insert into terms_proposals (booking_id, terms_set_id, side, proposed_by, note, state, responded_by, responded_at)
      values (bk, r.proposed_terms_set_id, 'worker', c.worker_profile_id, r.terms_note, 'accepted', p_actor, now());
    elsif result = 'invited' and (sa.id is null or set_id is distinct from sa.terms_set_id) then
      insert into terms_proposals (booking_id, terms_set_id, side, proposed_by, note)
      values (bk, set_id, 'hiring_org', p_actor, r.terms_note);
    end if;
    if result = 'invited' then
      insert into access_tokens (purpose, token_hash, subject_id, org_id, email, expires_at, created_by)
      values ('booking_invite', p_token_hashes[n], bk, i.org_id, email,
              least((run.starts_on + 1)::timestamptz, now() + make_interval(days => setting_int('link_days_booking'))), p_actor);
      insert into notifications (profile_id, org_id, kind, subject_table, subject_id, is_deadline)
      values (c.worker_profile_id, c.worker_org_id, 'job_invited', 'bookings', bk, true);
    elsif result = 'accepted' then
      insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
      values (c.worker_profile_id, c.worker_org_id, 'inquiry_assigned', 'bookings', bk);
    end if;
    if result <> 'draft' then perform use_free_dossier(i.org_id); end if;
    jobs := jobs || jsonb_build_object('bookingId', bk, 'startsOn', run.starts_on, 'endsOn', run.ends_on,
                                       'token', case when result = 'invited' then n end, 'deadline', deadline);
  end loop;

  update inquiry_responses set outcome = 'assigned', decided_by = p_actor, decided_at = now() where id = r.id;
  return jsonb_build_object('code', 'ok', 'result', result, 'jobs', jobs, 'email', email,
                            'name', person_name(c.worker_profile_id), 'orgName', org_display_name(i.org_id),
                            'inviterName', person_name(p_actor), 'projectName', pj.name, 'projectId', pj.id,
                            'inquiryId', i.id);
end $$;

-- The same as 0055: a deleted person is not reminded.
create or replace function remind_inquiry_as(p_actor uuid, p_inquiry uuid, p_recipient uuid default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  i inquiries;
  people jsonb;
begin
  select * into i from inquiries where id = p_inquiry for update;
  if i.id is null or not manages_inquiry_as(p_actor, i.org_id) then return jsonb_build_object('code', 'not_found'); end if;
  if i.state <> 'sent' or i.feedback_by < current_date then return jsonb_build_object('code', 'conflict', 'reason', 'closed'); end if;
  if p_recipient is not null and not exists (select 1 from inquiry_recipients rc where rc.id = p_recipient and rc.inquiry_id = i.id) then
    return jsonb_build_object('code', 'not_found');
  end if;
  with due as (
    update inquiry_recipients rc set reminded_at = now()
     where rc.inquiry_id = i.id and rc.responded_at is null
       and (p_recipient is null or rc.id = p_recipient)
       and (rc.reminded_at is null or rc.reminded_at < date_trunc('day', now()))
       and not exists (select 1 from connections dc join profiles dp on dp.id = dc.worker_profile_id
                        where dc.id = rc.connection_id and dp.deleted_at is not null)
    returning rc.connection_id
  )
  select coalesce(jsonb_agg(lower(p.email)), '[]') into people
    from due join connections c on c.id = due.connection_id join profiles p on p.id = c.worker_profile_id;
  if jsonb_array_length(people) = 0 and p_recipient is not null then
    return jsonb_build_object('code', 'conflict', 'reason', 'reminded');
  end if;
  return jsonb_build_object('code', 'ok', 'recipients', people, 'orgName', org_display_name(i.org_id),
                            'feedbackBy', i.feedback_by, 'inquiryId', i.id);
end $$;

-- The same as 0055: Uitvraag sluiten and Intrekken tell a deleted person nothing and give no address of his.
create or replace function close_inquiry_as(p_actor uuid, p_inquiry uuid, p_action text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  i inquiries;
  people jsonb;
begin
  if p_action not in ('close', 'cancel') then return jsonb_build_object('code', 'invalid_input'); end if;
  select * into i from inquiries where id = p_inquiry for update;
  if i.id is null or not manages_inquiry_as(p_actor, i.org_id) then return jsonb_build_object('code', 'not_found'); end if;
  if i.state <> 'sent' then return jsonb_build_object('code', 'conflict', 'reason', 'closed'); end if;
  perform set_config('kordis.actor_id', p_actor::text, true);

  update inquiry_responses r set outcome = 'not_this_time', decided_by = p_actor, decided_at = now()
    from inquiry_items it
   where it.id = r.inquiry_item_id and it.inquiry_id = i.id and r.outcome is null;
  update inquiries set state = case when p_action = 'close' then 'closed'::inquiry_state else 'cancelled'::inquiry_state end,
                       closed_at = now(), updated_at = now()
   where id = i.id;
  if p_action = 'cancel' then
    update access_tokens set revoked_at = now()
     where purpose = 'inquiry' and revoked_at is null
       and subject_id in (select rc.id from inquiry_recipients rc where rc.inquiry_id = i.id);
  end if;
  insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
  select c.worker_profile_id, c.worker_org_id, case when p_action = 'close' then 'inquiry_closed' else 'inquiry_cancelled' end,
         'inquiries', i.id
    from inquiry_recipients rc join connections c on c.id = rc.connection_id
   where rc.inquiry_id = i.id
     and not exists (select 1 from profiles dp where dp.id = c.worker_profile_id and dp.deleted_at is not null);
  select coalesce(jsonb_agg(distinct lower(p.email)), '[]') into people
    from inquiry_recipients rc join connections c on c.id = rc.connection_id join profiles p on p.id = c.worker_profile_id
   where rc.inquiry_id = i.id and p.deleted_at is null;
  return jsonb_build_object('code', 'ok', 'state', case when p_action = 'close' then 'closed' else 'cancelled' end,
                            'orgName', org_display_name(i.org_id), 'inquiryId', i.id, 'recipients', people);
end $$;

-- The same as 0051, with one guard: the last signature makes a standing agreement signed only from Wacht op
-- handtekening. One that ended in the meantime (he was deleted, or someone ended it) stays ended, and then it
-- replaces nothing either. A deleted signer who signed before gets no notification and no mail: his signature
-- keeps his address as evidence, but nothing is sent to it.
create or replace function submit_signature_as(p_actor uuid, p_token_hash text, p_request uuid, p_name text,
  p_document_hash text, p_ip inet, p_user_agent text)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare
  found record;
  sr signature_requests;
  d documents;
  s standing_agreements;
  verified timestamptz;
  method text;
  name_in text := trim(coalesce(p_name, ''));
  complete boolean;
  sig_id uuid;
begin
  if p_token_hash is not null then
    found := signature_token(p_token_hash);
    if found.code <> 'ok' then return jsonb_build_object('code', found.code); end if;
    select * into sr from signature_requests where id = (found.token).subject_id for update;
    method := 'email_link';
  else
    select * into sr from signature_requests where id = p_request for update;
    if sr.id is null or sr.signer_profile_id is distinct from p_actor or p_actor is null then
      return jsonb_build_object('code', 'not_found');
    end if;
    method := 'session';
  end if;
  if sr.id is null then return jsonb_build_object('code', 'token_invalid'); end if;
  select * into d from documents where id = sr.document_id for update;
  case signing_status(sr, d)
    when 'signed' then return jsonb_build_object('code', 'token_used');
    when 'withdrawn' then return jsonb_build_object('code', 'token_revoked');
    when 'expired' then return jsonb_build_object('code', 'token_expired');
    else null;
  end case;
  if length(name_in) < 2 or length(name_in) > 200 then return jsonb_build_object('code', 'invalid_input', 'field', 'name'); end if;
  if p_ip is null then return jsonb_build_object('code', 'invalid_input'); end if;
  if p_document_hash is distinct from d.file_hash then return jsonb_build_object('code', 'conflict', 'reason', 'changed'); end if;

  -- The link went to his address: opening it is what ties the signature to him (D3 8). In the app it is
  -- the confirmed address of his account.
  if method = 'email_link' then verified := now();
  else select email_confirmed_at into verified from auth.users where id = p_actor;
  end if;
  if verified is null then return jsonb_build_object('code', 'unavailable'); end if;

  perform set_config('kordis.actor_id', coalesce(p_actor, sr.signer_profile_id)::text, true);
  insert into signatures (signature_request_id, document_hash, signer_name, signer_email, email_verified_at,
                          ip_address, user_agent, evidence)
  values (sr.id, d.file_hash, name_in, sr.signer_email, verified, p_ip, left(p_user_agent, 500),
          jsonb_build_object('method', method, 'at', now(), 'name', name_in, 'email', sr.signer_email,
                             'emailVerifiedAt', verified, 'ip', p_ip::text, 'userAgent', left(p_user_agent, 500),
                             'documentHash', d.file_hash, 'documentId', d.id, 'requestId', sr.id))
  returning id into sig_id;
  update access_tokens set used_at = now() where purpose = 'signature' and subject_id = sr.id and used_at is null;

  complete := not exists (
    select 1 from signature_requests x
     where x.document_id = d.id and x.withdrawn_at is null
       and not exists (select 1 from signatures y where y.signature_request_id = x.id));
  if complete then
    update documents set agreement_state = 'signed', updated_at = now() where id = d.id and agreement_state is not null;
    update documents set state = 'signed', updated_at = now() where id = d.id and state is not null;
    if d.kind = 'standing_agreement' then
      select * into s from standing_agreements where id = d.standing_agreement_id for update;
      update standing_agreements set state = 'signed', signed_at = now(), updated_at = now()
       where id = s.id and state = 'awaiting_signature';
      if s.state = 'awaiting_signature' and s.supersedes_id is not null then
        update standing_agreements set state = 'ended', ended_at = now(), ended_reason = 'superseded', updated_at = now()
         where id = s.supersedes_id and state = 'signed';
      end if;
    end if;
    insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
    select distinct x.signer_profile_id, signing_party_org(x, d), 'document_signed', 'documents', d.id
      from signature_requests x where x.document_id = d.id and x.withdrawn_at is null and x.signer_profile_id is not null
       and not exists (select 1 from profiles dp where dp.id = x.signer_profile_id and dp.deleted_at is not null);
  end if;

  return jsonb_build_object(
    'code', 'ok', 'complete', complete, 'documentId', d.id, 'title', d.title, 'filePath', d.file_path,
    'orgId', d.org_id, 'orgName', org_display_name(d.org_id), 'signedAt', now(), 'signerName', name_in,
    'emails', (select coalesce(jsonb_agg(distinct x.signer_email), '[]') from signature_requests x
                where x.document_id = d.id and x.withdrawn_at is null
                  and not exists (select 1 from profiles dp where dp.id = x.signer_profile_id and dp.deleted_at is not null)),
    'evidence', (select coalesce(jsonb_agg(y.evidence order by y.signed_at), '[]')
                   from signatures y join signature_requests x on x.id = y.signature_request_id
                  where x.document_id = d.id));
end $$;

-- The same as 0052: everyone on the project signs, but not a deleted person; he gets no request.
create or replace function add_project_document_as(p_actor uuid, p_project uuid, p_title text, p_file_path text,
  p_file_hash text, p_sign boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  p projects;
  title text := trim(coalesce(p_title, ''));
  doc_id uuid;
  expires timestamptz := now() + make_interval(days => setting_int('link_days_signature'));
  requests jsonb;
begin
  select * into p from projects where id = p_project;
  if p.id is null or not can_manage_bookings_as(p_actor, p.org_id, p.id) then return jsonb_build_object('code', 'not_found'); end if;
  if p.archived_at is not null then return jsonb_build_object('code', 'conflict'); end if;
  if title = '' or length(title) > 200 then return jsonb_build_object('code', 'invalid_input', 'field', 'name'); end if;
  if p_file_path is null or split_part(p_file_path, '/', 1) <> p.org_id::text or coalesce(p_file_hash, '') !~ '^[0-9a-f]{64}$' then
    return jsonb_build_object('code', 'invalid_input', 'field', 'file');
  end if;
  perform set_config('kordis.actor_id', p_actor::text, true);
  insert into documents (project_id, org_id, kind, title, file_path, file_hash, state, requires_all_signatures, uploaded_by)
  values (p.id, p.org_id, 'other', title, p_file_path, p_file_hash, 'added', coalesce(p_sign, false), p_actor)
  returning id into doc_id;
  if coalesce(p_sign, false) then
    with people as (
      select distinct on (b.worker_profile_id) b.worker_profile_id, b.worker_org_id
        from bookings b
       where b.project_id = p.id and b.state = 'accepted' and b.worker_profile_id is not null
         and b.worker_profile_id <> p_actor
         and not exists (select 1 from profiles dp where dp.id = b.worker_profile_id and dp.deleted_at is not null)
       order by b.worker_profile_id, b.created_at),
    added as (
      insert into signature_requests (document_id, signer_profile_id, signer_email, signer_name, expires_at)
      select doc_id, x.worker_profile_id, pr.email, person_name(x.worker_profile_id), expires
        from people x join profiles pr on pr.id = x.worker_profile_id
      returning id, signer_profile_id, signer_email, signer_name),
    told as (
      insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
      select a.signer_profile_id, x.worker_org_id, 'signature_requested', 'documents', doc_id
        from added a join people x on x.worker_profile_id = a.signer_profile_id
      returning 1)
    select coalesce(jsonb_agg(jsonb_build_object('requestId', a.id, 'email', a.signer_email, 'name', a.signer_name)), '[]')
      into requests from added a;
    if jsonb_array_length(requests) > 0 then
      update documents set state = 'awaiting_signature', updated_at = now() where id = doc_id;
    end if;
  end if;
  return jsonb_build_object('code', 'ok', 'documentId', doc_id, 'requests', coalesce(requests, '[]'::jsonb), 'title', title,
                            'orgName', org_display_name(p.org_id), 'projectName', p.name);
end $$;

-- The same as 0050, for a job of someone who was deleted since: no request and no link for him. The signature
-- of who locks is then the only one, and the confirmation is signed at once, as submit_signature_as (0051) does
-- when no open request is left. requestId and workerEmail are then null.
create or replace function attach_confirmation_as(p_actor uuid, p_dossier uuid, p_file_path text, p_file_hash text,
  p_token_hash text, p_ip inet, p_user_agent text, p_body text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  d dossiers;
  b bookings;
  actor profiles;
  worker_email text;
  worker_name text;
  verified timestamptz;
  doc_id uuid;
  own_request uuid;
  worker_request uuid;
  worker_gone boolean;
  expires timestamptz := now() + make_interval(days => setting_int('link_days_signature'));
begin
  select * into d from dossiers where id = p_dossier;
  if d.id is null or d.state <> 'locked' then return jsonb_build_object('code', 'conflict'); end if;
  select * into b from bookings where id = d.booking_id;
  if not decides_booking_as(p_actor, b.id) then return jsonb_build_object('code', 'not_found'); end if;
  if p_file_path is null or p_file_hash !~ '^[0-9a-f]{64}$' or p_token_hash is null or p_ip is null then
    return jsonb_build_object('code', 'invalid_input');
  end if;
  perform pg_advisory_xact_lock(hashtextextended(d.id::text, 0));
  if exists (select 1 from documents x where x.generated_from_dossier_id = d.id and x.kind = 'agreement') then
    return jsonb_build_object('code', 'locked');
  end if;
  select * into actor from profiles where id = p_actor;
  select email_confirmed_at into verified from auth.users where id = p_actor;
  if verified is null then return jsonb_build_object('code', 'unavailable'); end if;
  worker_gone := exists (select 1 from profiles dp where dp.id = b.worker_profile_id and dp.deleted_at is not null);
  worker_email := coalesce((select email from profiles where id = b.worker_profile_id), b.invite_email);
  worker_name := coalesce(nullif(person_name(b.worker_profile_id), ''), b.invite_name, worker_email);

  perform set_config('kordis.actor_id', p_actor::text, true);
  insert into documents (booking_id, org_id, kind, title, file_path, file_hash, agreement_state, template_id,
                         generated_from_dossier_id, uploaded_by, body_md)
  values (b.id, b.hiring_org_id, 'agreement',
          (select t(tp.name) from agreement_templates tp where tp.key = 'assignment_confirmation' and tp.is_current)
            || ' ' || (select name from projects where id = b.project_id),
          p_file_path, p_file_hash, 'awaiting_signature',
          (select id from agreement_templates where key = 'assignment_confirmation' and is_current),
          d.id, p_actor, p_body)
  returning id into doc_id;

  insert into signature_requests (document_id, signer_profile_id, signer_email, signer_name, expires_at, sent_at, viewed_at)
  values (doc_id, p_actor, actor.email, person_name(p_actor), expires, now(), now())
  returning id into own_request;
  insert into signatures (signature_request_id, document_hash, signer_name, signer_email, email_verified_at,
                          ip_address, user_agent, evidence)
  values (own_request, p_file_hash, person_name(p_actor), actor.email, verified, p_ip, left(p_user_agent, 500),
          jsonb_build_object('method', 'click', 'at', now(), 'name', person_name(p_actor), 'email', actor.email,
                             'emailVerifiedAt', verified, 'ip', p_ip::text, 'userAgent', left(p_user_agent, 500),
                             'documentHash', p_file_hash, 'snapshotHash', d.snapshot_hash, 'dossierId', d.id,
                             'role', 'locked_dossier'));

  if worker_gone then
    update documents set agreement_state = 'signed', updated_at = now() where id = doc_id;
    return jsonb_build_object('code', 'ok', 'documentId', doc_id, 'requestId', null,
                              'workerEmail', null, 'workerName', worker_name);
  end if;

  insert into signature_requests (document_id, signer_profile_id, signer_email, signer_name, expires_at, sent_at)
  values (doc_id, b.worker_profile_id, worker_email, worker_name, expires, now())
  returning id into worker_request;
  insert into access_tokens (purpose, token_hash, subject_id, org_id, email, expires_at, created_by)
  values ('signature', p_token_hash, worker_request, b.hiring_org_id, worker_email, expires, p_actor);

  return jsonb_build_object('code', 'ok', 'documentId', doc_id, 'requestId', worker_request,
                            'workerEmail', worker_email, 'workerName', worker_name);
end $$;

-- A copy is kept seven days; the nightly run removes the older ones through the Storage API.
create or replace function expired_copies()
returns text[] language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(o.name order by o.name), '{}')
    from storage.objects o
   where o.bucket_id = 'exports' and o.name like '%/copy/%' and o.created_at < now() - interval '7 days'
$$;

-- An address change at Supabase no longer reaches a deleted profile.
create or replace function sync_profile_email()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.email is distinct from old.email and new.email is not null then
    update profiles set email = lower(new.email), updated_at = now() where id = new.id and deleted_at is null;
  end if;
  return new;
end $$;

-- ------------------------------------------------------------------ the copy
-- Everything Kordis has of him, and nothing of anyone else: no other person's name, phone or e-mail, no answer
-- of a company, no price of a job. Of others only the names of the companies he worked or works for.
create or replace function my_data_as(p_actor uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  p profiles;
  sole_orgs uuid[];
begin
  select * into p from profiles where id = p_actor;
  if p.id is null then return null; end if;
  sole_orgs := array(select m.org_id from org_members m join organizations o on o.id = m.org_id
                      where m.profile_id = p_actor and m.is_active and m.role = 'owner' and o.kind = 'sole_trader');
  return jsonb_build_object(
    'profile', jsonb_build_object(
      'firstName', p.first_name, 'lastName', p.last_name, 'email', p.email, 'phone', p.phone,
      'dateOfBirth', p.date_of_birth, 'nationality', p.nationality, 'createdAt', p.created_at),
    'orgs', (select coalesce(jsonb_agg(
        jsonb_build_object('name', org_display_name(o.id), 'kind', o.kind, 'role', m.role)
        || case when m.role = 'owner' then jsonb_build_object(
             'legalName', o.legal_name, 'tradeName', o.trade_name, 'countryCode', o.country_code,
             'registrationKind', o.registration_kind, 'registrationNumber', o.registration_number,
             'tradeRegisterNumber', o.trade_register_number, 'vatNumber', o.vat_number,
             'addressLine', o.address_line, 'postalCode', o.postal_code, 'city', o.city,
             'businessEmail', o.business_email, 'businessPhone', o.business_phone)
           else '{}'::jsonb end
        order by o.kind desc, org_display_name(o.id)), '[]')
        from org_members m join organizations o on o.id = m.org_id
       where m.profile_id = p_actor and m.is_active),
    'certificates', (select coalesce(jsonb_agg(jsonb_build_object(
        'type', coalesce(pc.custom_name, t(ct.name)), 'typeKey', pc.type_key, 'issuer', pc.issuer_name,
        'number', pc.certificate_number, 'issuedOn', pc.issued_on, 'validUntil', pc.valid_until,
        'archived', pc.archived_at is not null)
        order by ct.sort_order, pc.custom_name, pc.valid_until), '[]')
        from profile_certificates pc join certificate_types ct on ct.key = pc.type_key
       where pc.profile_id = p_actor),
    'insurances', (select coalesce(jsonb_agg(jsonb_build_object(
        'kind', i.kind, 'insurer', i.insurer, 'validUntil', i.valid_until) order by i.kind, i.valid_until), '[]')
        from org_insurances i where i.org_id = any(sole_orgs) and i.archived_at is null),
    -- The answers as he read them: the question, and the label of what he chose (or what he typed).
    'intake', (select jsonb_build_object('version', v.version, 'filledAt', pi.filled_at, 'validUntil', pi.valid_until,
                 'answers', (select coalesce(jsonb_agg(jsonb_build_object(
                                'question', t(q -> 'question'),
                                'answer', case when q ? 'options' then
                                  (select coalesce(jsonb_agg(t(o -> 'label') order by o.n), '[]'::jsonb)
                                     from jsonb_array_elements(q -> 'options') with ordinality o(o, n)
                                    where o ->> 'value' = any (
                                            case jsonb_typeof(pi.answers -> (q ->> 'key'))
                                              when 'array' then array(select jsonb_array_elements_text(pi.answers -> (q ->> 'key')))
                                              else array[pi.answers ->> (q ->> 'key')] end))
                                  else to_jsonb(pi.answers ->> (q ->> 'key')) end) order by qn), '[]'::jsonb)
                               from jsonb_array_elements(v.questions) with ordinality x(q, qn)
                              where pi.answers ? (q ->> 'key')))
                 from profile_intakes pi join intake_versions v on v.id = pi.intake_version_id
                where pi.profile_id = p_actor order by pi.filled_at desc limit 1),
    'terms', (select coalesce(jsonb_agg(jsonb_build_object('name', ot.name, 'terms', terms_values(ot.terms_set_id))
                                        order by ot.name), '[]')
                from own_terms ot where ot.org_id = any(sole_orgs) and ot.archived_at is null),
    'availability', jsonb_build_object(
      'rules', (select coalesce(jsonb_agg(jsonb_build_object(
          'weekday', ar.weekday, 'isAvailable', ar.is_available, 'startsAt', ar.starts_at, 'endsAt', ar.ends_at,
          'validFrom', ar.valid_from, 'validUntil', ar.valid_until) order by ar.weekday, ar.starts_at), '[]')
          from availability_rules ar where ar.profile_id = p_actor),
      'blocks', (select coalesce(jsonb_agg(jsonb_build_object(
          'startsOn', ab.starts_on, 'endsOn', ab.ends_on, 'hours', ab.hours, 'reason', ab.reason,
          'isPrivate', ab.is_private) order by ab.starts_on), '[]')
          from availability_blocks ab where ab.profile_id = p_actor)),
    'connections', (select coalesce(jsonb_agg(jsonb_build_object(
        'orgName', org_display_name(c.hiring_org_id), 'state', c.state, 'sharesPassport', c.shares_passport,
        'since', coalesce(c.accepted_at, c.created_at)) order by org_display_name(c.hiring_org_id), c.created_at), '[]')
        from connections c where c.worker_profile_id = p_actor and c.hiring_org_id is not null),
    'jobs', (select coalesce(jsonb_agg(jsonb_build_object(
        'orgName', org_display_name(b.hiring_org_id), 'projectName', pr.name,
        'startsOn', b.starts_on, 'endsOn', b.ends_on, 'state', b.state) order by b.starts_on desc), '[]')
        from bookings b join projects pr on pr.id = b.project_id
       where b.worker_profile_id = p_actor and b.state <> 'draft'),
    'legal', (select coalesce(jsonb_agg(jsonb_build_object(
        'document', la.document_key, 'version', la.version, 'acceptedAt', la.accepted_at) order by la.accepted_at desc), '[]')
        from legal_acceptances la where la.profile_id = p_actor),
    'support', jsonb_build_object(
      'grants', (select coalesce(jsonb_agg(jsonb_build_object(
          'orgName', case when g.org_id is not null then org_display_name(g.org_id) end,
          'grantedAt', g.granted_at, 'validUntil', g.valid_until, 'revokedAt', g.revoked_at)
          order by g.granted_at desc), '[]')
          from support_access_grants g where g.profile_id = p_actor),
      'log', (select coalesce(jsonb_agg(jsonb_build_object('occurredAt', l.occurred_at, 'subject', l.subject_table)
                                        order by l.occurred_at desc), '[]')
                from support_access_log l join support_access_grants g on g.id = l.grant_id
               where g.profile_id = p_actor))
  );
end $$;

-- The copy is ready: a notification for him, and the address for the mail. Null once he is deleted.
create or replace function copy_ready_as(p_actor uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from profiles where id = p_actor and deleted_at is null) then
    return null;
  end if;
  insert into notifications (profile_id, org_id, kind) values (p_actor, null, 'copy_ready');
  return jsonb_build_object('email', (select lower(pr.email) from profiles pr where pr.id = p_actor),
                            'name', person_name(p_actor));
end $$;

-- ------------------------------------------------------------------ the page
-- H7 for whoever is signed in. p_org is the party he works as; for an org he is not in, only his own parts.
create or replace function privacy_overview(p_org uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  p profiles;
  member boolean;
  can_grant boolean;
  copy_at timestamptz;
begin
  if me is null then return null; end if;
  select * into p from profiles where id = me;
  if p.id is null then return null; end if;
  member := p_org is not null and exists (
    select 1 from org_members m where m.org_id = p_org and m.profile_id = me and m.is_active);
  can_grant := p_org is not null and exists (
    select 1 from org_members m join organizations o on o.id = m.org_id
     where m.org_id = p_org and m.profile_id = me and m.is_active and m.role = 'owner' and o.kind = 'company');
  select max(o.created_at) into copy_at from storage.objects o
   where o.bucket_id = 'exports' and o.name like me::text || '/copy/%' and o.created_at > now() - interval '7 days';

  return jsonb_build_object(
    'deletion', jsonb_build_object(
      'requestedAt', p.deletion_requested_at, 'dueAt', p.deletion_due_at,
      'dueOn', (p.deletion_due_at at time zone 'Europe/Amsterdam')::date, 'deletedAt', p.deleted_at),
    'blockers', deletion_blockers_for(me),
    'accepted', (select coalesce(jsonb_agg(jsonb_build_object(
        'document', la.document_key, 'version', la.version, 'acceptedAt', la.accepted_at)
        order by la.accepted_at desc, la.document_key), '[]')
        from legal_acceptances la where la.profile_id = me),
    'sharing', (select coalesce(jsonb_agg(jsonb_build_object(
        'connectionId', c.id, 'orgName', org_display_name(c.hiring_org_id), 'clientId', c.id)
        order by org_display_name(c.hiring_org_id)), '[]')
        from connections c where c.worker_profile_id = me and c.state = 'active' and c.shares_passport),
    'support', jsonb_build_object(
      'canGrantOrg', can_grant,
      'orgName', case when member then org_display_name(p_org) end,
      'active', (select coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'orgId', g.org_id,
                                                              'orgName', case when g.org_id is not null then org_display_name(g.org_id) end,
                                                              'validUntil', g.valid_until)
                                           order by g.valid_until desc), '[]')
                   from support_access_grants g
                  where g.revoked_at is null and g.valid_until > now()
                    and (g.profile_id = me or (can_grant and g.org_id = p_org))),
      'log', (select coalesce(jsonb_agg(jsonb_build_object('id', x.id::text, 'occurredAt', x.occurred_at, 'subject', x.subject_table)
                                        order by x.occurred_at desc, x.id desc), '[]')
                from (select l.id, l.occurred_at, l.subject_table from support_access_log l
                        join support_access_grants g on g.id = l.grant_id
                       where g.profile_id = me or (can_grant and g.org_id = p_org)
                       order by l.occurred_at desc, l.id desc limit 50) x)),
    'copy', case when copy_at is not null
                 then jsonb_build_object('createdAt', copy_at, 'until', copy_at + interval '7 days') end
  );
end $$;

-- ------------------------------------------------------------------ rights
revoke execute on function dutch_today() from public, anon;
revoke execute on function deletion_blockers_for(uuid) from public, anon, authenticated;
revoke execute on function request_account_deletion_as(uuid) from public, anon, authenticated;
revoke execute on function delete_account_data(uuid) from public, anon, authenticated, service_role;
revoke execute on function claim_account_deletions() from public, anon, authenticated;
revoke execute on function finish_account_deletion(uuid) from public, anon, authenticated;
revoke execute on function account_login_closed(uuid) from public, anon, authenticated;
revoke execute on function expired_copies() from public, anon, authenticated;
revoke execute on function my_data_as(uuid) from public, anon, authenticated;
revoke execute on function copy_ready_as(uuid) from public, anon, authenticated;
revoke execute on function deletion_blockers() from public, anon;
revoke execute on function cancel_account_deletion() from public, anon;
revoke execute on function privacy_overview(uuid) from public, anon;
grant execute on function dutch_today() to authenticated, service_role;
grant execute on function deletion_blockers_for(uuid) to service_role;
grant execute on function request_account_deletion_as(uuid) to service_role;
grant execute on function claim_account_deletions() to service_role;
grant execute on function finish_account_deletion(uuid) to service_role;
grant execute on function account_login_closed(uuid) to service_role;
grant execute on function expired_copies() to service_role;
grant execute on function my_data_as(uuid) to service_role;
grant execute on function copy_ready_as(uuid) to service_role;
grant execute on function deletion_blockers() to authenticated;
grant execute on function cancel_account_deletion() to authenticated;
grant execute on function privacy_overview(uuid) to authenticated;

-- ------------------------------------------------------------------ every night
-- At 03:30 UTC pg_cron calls process-account-deletions, with the address of the project and the secret of the
-- run from the vault. Where pg_cron, pg_net or the vault is missing (the local database test), nothing is planned.
do $$
begin
  if not exists (select 1 from pg_available_extensions where name = 'pg_cron')
     or not exists (select 1 from pg_available_extensions where name = 'pg_net')
     or not exists (select 1 from pg_namespace where nspname = 'vault') then
    raise notice 'process-account-deletions is not scheduled: pg_cron, pg_net or the vault is missing';
    return;
  end if;
  create extension if not exists pg_cron;
  create extension if not exists pg_net;
  perform cron.unschedule(jobid) from cron.job where jobname = 'process-account-deletions';
  perform cron.schedule('process-account-deletions', '30 3 * * *', $cron$
    select net.http_post(
      url := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url')
             || '/functions/v1/process-account-deletions',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')),
      body := '{}'::jsonb)
  $cron$);
end $$;
