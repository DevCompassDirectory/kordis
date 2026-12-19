-- KORDIS-DATABASE 2.1: RLS, kolomrechten, triggers en storage

-- 3.5
alter table access_tokens enable row level security;

-- 3.7, 3.8, 3.9 (nieuw in 2.1)
alter table app_settings             enable row level security;
alter table pilot_applications       enable row level security;
alter table newsletter_subscriptions enable row level security;
alter table support_access_grants    enable row level security;
alter table support_access_log       enable row level security;

create policy app_settings_read on app_settings
  for select to authenticated using (true);
-- pilot_applications en newsletter_subscriptions: bewust geen enkele policy

create policy support_access_grants_select on support_access_grants
  for select using (
    profile_id = auth.uid()
    or (org_id is not null and has_org_role(org_id, array['owner']::org_role[]))
  );
create policy support_access_log_select on support_access_log
  for select using (exists (select 1 from support_access_grants g where g.id = grant_id));
-- toestemming geven en intrekken via grant_support_access en revoke_support_access

-- 5.7
alter table legal_thresholds enable row level security;
create policy legal_thresholds_read on legal_thresholds
  for select to authenticated using (true);

-- 10.2
alter table bookings enable row level security;

create policy bookings_select on bookings
  for select using (
    can_manage_bookings(hiring_org_id, project_id)
    or (state <> 'draft' and (
          worker_profile_id = auth.uid()
          or (worker_org_id is not null
              and has_org_role(worker_org_id, array['owner','planner']::org_role[]))
        ))
  );

create policy bookings_insert on bookings
  for insert with check (
    state = 'draft'
    and parent_booking_id is null
    and origin = 'invite'
    and route = 'regular'
    and standing_agreement_id is null
    and can_manage_bookings(hiring_org_id, project_id)
    and can_hire(hiring_org_id)
    and exists (select 1 from projects p
                 where p.id = project_id and p.org_id = hiring_org_id)
    and (worker_profile_id is null or in_network(worker_profile_id))
    and (connection_id is null
         or exists (select 1 from connections c
                     where c.id = connection_id
                       and c.hiring_org_id = bookings.hiring_org_id
                       and c.worker_profile_id = bookings.worker_profile_id
                       and c.state = 'active'))
    and (terms_set_id is null or can_read_terms(terms_set_id))
  );

create policy bookings_update on bookings
  for update using (state = 'draft' and can_manage_bookings(hiring_org_id, project_id))
  with check (state = 'draft' and can_manage_bookings(hiring_org_id, project_id)
              and (terms_set_id is null or can_read_terms(terms_set_id)));

create policy bookings_delete on bookings
  for delete using (state = 'draft' and can_manage_bookings(hiring_org_id, project_id));

revoke update on bookings from authenticated;
grant update (starts_on, ends_on, work_country_code, terms_set_id,
              referred_by_org_id, referral_fee_cents, referral_fee_unit, referral_fee_payer,
              response_deadline, invite_email, invite_name)
  on bookings to authenticated;

alter table booking_roles enable row level security;

create policy booking_roles_select on booking_roles
  for select using (can_read_booking(booking_id));

create policy booking_roles_insert on booking_roles
  for insert with check (
    exists (select 1 from bookings b
              join project_roles pr on pr.project_id = b.project_id
                                   and pr.hiring_org_id = b.hiring_org_id
             where b.id = booking_id
               and pr.id = project_role_id
               and pr.archived_at is null
               and b.state = 'draft'
               and can_manage_bookings(b.hiring_org_id, b.project_id))
  );

create policy booking_roles_delete on booking_roles
  for delete using (
    exists (select 1 from bookings b
             where b.id = booking_id
               and b.state = 'draft'
               and can_manage_bookings(b.hiring_org_id, b.project_id))
  );

-- 10.3
alter table profile_certificates enable row level security;

create policy certificates_own on profile_certificates
  for all using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

create policy certificates_via_booking on profile_certificates
  for select using (archived_at is null and can_read_passport(profile_id));

alter table profile_intakes enable row level security;

create policy intakes_own_select on profile_intakes
  for select using (profile_id = auth.uid());

create policy intakes_own_insert on profile_intakes
  for insert with check (profile_id = auth.uid());

create policy intakes_via_booking on profile_intakes
  for select using (can_read_passport(profile_id));

alter table org_insurances enable row level security;

create policy insurances_own on org_insurances
  for all using (has_org_role(org_id, array['owner']::org_role[]))
  with check (has_org_role(org_id, array['owner']::org_role[]));

create policy insurances_via_booking on org_insurances
  for select using (archived_at is null
                    and (hires_org(org_id) or org_passport_shared_with_me(org_id)));

alter table own_terms enable row level security;

create policy own_terms_own on own_terms
  for all using (has_org_role(org_id, array['owner']::org_role[]))
  with check (has_org_role(org_id, array['owner']::org_role[])
              and can_read_terms(terms_set_id));

-- 10.6
alter table signatures enable row level security;

create policy signatures_select on signatures
  for select using (
    exists (select 1 from signature_requests sr
             where sr.id = signatures.signature_request_id)
  );

alter table audit_log enable row level security;

create policy audit_select on audit_log
  for select using (has_org_role(org_id, array['owner','planner']::org_role[]));

-- 10.7 Identiteit
alter table organizations enable row level security;
alter table profiles      enable row level security;
alter table org_members   enable row level security;

create policy organizations_select on organizations
  for select using (is_org_member(id));
create policy organizations_update on organizations
  for update using (has_org_role(id, array['owner']::org_role[]))
  with check (has_org_role(id, array['owner']::org_role[]));
revoke update on organizations from authenticated;
grant update (name, legal_name, vat_number, trade_register_number, lending_status,
              address_line, postal_code, city)
  on organizations to authenticated;

create policy profiles_select on profiles
  for select using (id = auth.uid());
create policy profiles_update on profiles
  for update using (id = auth.uid()) with check (id = auth.uid());
revoke update on profiles from authenticated;
grant update (first_name, last_name, phone, avatar_url, date_of_birth, nationality,
              locale, is_available_for_work, busy_from_hours, hold_days)
  on profiles to authenticated;

create policy org_members_select on org_members
  for select using (
    profile_id = auth.uid()
    or has_org_role(org_id, array['owner','planner']::org_role[])
  );
create policy org_members_update on org_members
  for update using (has_org_role(org_id, array['owner']::org_role[]) and profile_id <> auth.uid())
  with check (has_org_role(org_id, array['owner']::org_role[]) and profile_id <> auth.uid()
              and role <> 'owner');
revoke update on org_members from authenticated;
grant update (role, is_active) on org_members to authenticated;

-- Modules, abonnement en akkoord
alter table modules           enable row level security;
alter table org_entitlements  enable row level security;
alter table subscriptions     enable row level security;
alter table legal_acceptances enable row level security;

create policy modules_select_public on modules
  for select to anon using (is_public);
create policy modules_select on modules
  for select to authenticated using (true);
create policy entitlements_select on org_entitlements
  for select using (is_org_member(org_id));
create policy subscriptions_select on subscriptions
  for select using (has_org_role(org_id, array['owner']::org_role[]));
create policy legal_acceptances_select on legal_acceptances
  for select using (
    profile_id = auth.uid()
    or (org_id is not null and has_org_role(org_id, array['owner']::org_role[]))
  );

-- Referentiedata
alter table sectors                   enable row level security;
alter table certificate_types         enable row level security;
alter table intake_versions           enable row level security;
alter table example_roles             enable row level security;
alter table example_role_certificates enable row level security;
alter table checklist_versions        enable row level security;
alter table checklist_questions       enable row level security;
alter table checklist_question_hints  enable row level security;
alter table agreement_templates       enable row level security;
alter table country_rules             enable row level security;
alter table country_questions         enable row level security;

create policy sectors_read                   on sectors                   for select to authenticated using (true);
create policy certificate_types_read         on certificate_types         for select to authenticated using (true);
create policy intake_versions_read           on intake_versions           for select to authenticated using (true);
create policy example_roles_read             on example_roles             for select to authenticated using (true);
create policy example_role_certificates_read on example_role_certificates for select to authenticated using (true);
create policy checklist_versions_read        on checklist_versions        for select to authenticated using (true);
create policy checklist_questions_read       on checklist_questions       for select to authenticated using (true);
create policy checklist_question_hints_read  on checklist_question_hints  for select to authenticated using (true);
create policy agreement_templates_read       on agreement_templates       for select to authenticated using (true);
create policy country_rules_read             on country_rules             for select to authenticated using (true);
create policy country_questions_read         on country_questions         for select to authenticated using (true);

-- Netwerk
alter table connections              enable row level security;
alter table connection_groups        enable row level security;
alter table connection_group_members enable row level security;

create policy connections_select on connections
  for select using (can_read_connection(id));

create policy connection_groups_all on connection_groups
  for all using (has_org_role(org_id, array['owner','planner']::org_role[]))
  with check (has_org_role(org_id, array['owner','planner']::org_role[]));

create policy connection_group_members_all on connection_group_members
  for all using (
    exists (select 1 from connection_groups g
             where g.id = group_id
               and has_org_role(g.org_id, array['owner','planner']::org_role[]))
  )
  with check (
    exists (select 1 from connection_groups g
              join connections c on c.hiring_org_id = g.org_id
             where g.id = group_id
               and c.id = connection_id
               and c.state = 'active'
               and has_org_role(g.org_id, array['owner','planner']::org_role[]))
  );

-- Afspraken
alter table terms_sets          enable row level security;
alter table standing_agreements enable row level security;
alter table terms_proposals     enable row level security;

create policy terms_sets_select on terms_sets
  for select using (authored_by = auth.uid() or can_read_terms(id));
create policy terms_sets_insert on terms_sets
  for insert with check (
    authored_by = auth.uid()
    and has_org_role(authored_by_org_id, array['owner','planner','project_lead']::org_role[])
  );
revoke update, delete on terms_sets from authenticated;

create policy standing_agreements_select on standing_agreements
  for select using (can_read_connection(connection_id));

create policy terms_proposals_select on terms_proposals
  for select using (
    (booking_id is not null and can_read_booking(booking_id))
    or (standing_agreement_id is not null and can_read_agreement(standing_agreement_id))
  );

-- Rollen
alter table work_roles                enable row level security;
alter table work_role_certificates    enable row level security;
alter table project_roles             enable row level security;
alter table project_role_certificates enable row level security;
alter table project_role_answers      enable row level security;

create policy work_roles_select on work_roles
  for select using (has_org_role(org_id, array['owner','planner','project_lead']::org_role[]));
create policy work_roles_insert on work_roles
  for insert with check (has_org_role(org_id, array['owner','planner','project_lead']::org_role[]));
create policy work_roles_update on work_roles
  for update using (has_org_role(org_id, array['owner','planner','project_lead']::org_role[]))
  with check (has_org_role(org_id, array['owner','planner','project_lead']::org_role[]));
revoke update on work_roles from authenticated;
grant update (name, description, archived_at) on work_roles to authenticated;

create policy work_role_certificates_all on work_role_certificates
  for all using (
    exists (select 1 from work_roles r
             where r.id = work_role_id
               and has_org_role(r.org_id, array['owner','planner','project_lead']::org_role[]))
  )
  with check (
    exists (select 1 from work_roles r
             where r.id = work_role_id
               and has_org_role(r.org_id, array['owner','planner','project_lead']::org_role[]))
  );

create policy project_roles_select on project_roles
  for select using (can_read_project_role(id));
create policy project_roles_update on project_roles
  for update using (can_manage_bookings(hiring_org_id, project_id))
  with check (can_manage_bookings(hiring_org_id, project_id));
revoke update on project_roles from authenticated;
grant update (headcount, archived_at) on project_roles to authenticated;
-- de periode en het werkland: via reschedule_project_role (6.1)

create policy project_role_certificates_select on project_role_certificates
  for select using (can_read_project_role(project_role_id));
create policy project_role_certificates_insert on project_role_certificates
  for insert with check (
    added_by = auth.uid()
    and can_manage_project_role(project_role_id)
    and not project_role_has_invites(project_role_id)
  );
create policy project_role_certificates_delete on project_role_certificates
  for delete using (
    can_manage_project_role(project_role_id)
    and not project_role_has_invites(project_role_id)
  );
revoke update on project_role_certificates from authenticated;
-- na het uitnodigen: alleen toevoegen, via add-role-requirement (hoofdstuk 12)

create policy project_role_answers_select on project_role_answers
  for select using (can_manage_project_role(project_role_id));
create policy project_role_answers_insert on project_role_answers
  for insert with check (answered_by = auth.uid() and can_manage_project_role(project_role_id));
create policy project_role_answers_update on project_role_answers
  for update using (can_manage_project_role(project_role_id))
  with check (answered_by = auth.uid() and can_manage_project_role(project_role_id));
revoke update on project_role_answers from authenticated;
grant update (value, note, answered_by, answered_at) on project_role_answers to authenticated;

-- Projecten en projectleiders
alter table projects      enable row level security;
alter table project_leads enable row level security;

create policy projects_select on projects
  for select using (can_read_project(id));
create policy projects_update on projects
  for update using (can_manage_project(id))
  with check (can_manage_bookings(org_id, id));
revoke update on projects from authenticated;
grant update (name, reference, starts_on, ends_on, location_name, city,
              country_code, client_name, archived_at)
  on projects to authenticated;

create policy project_leads_select on project_leads
  for select using (profile_id = auth.uid() or is_project_admin(project_id));
create policy project_leads_insert on project_leads
  for insert with check (is_project_admin(project_id) and is_lead_candidate(project_id, profile_id));
create policy project_leads_delete on project_leads
  for delete using (is_project_admin(project_id));

-- Uitvraag
alter table inquiries          enable row level security;
alter table inquiry_items      enable row level security;
alter table inquiry_recipients enable row level security;
alter table inquiry_responses  enable row level security;

create policy inquiries_select on inquiries
  for select using (
    has_org_role(org_id, array['owner','planner']::org_role[])
    or is_inquiry_recipient(id)
  );
create policy inquiries_insert on inquiries
  for insert with check (
    state = 'draft'
    and created_by = auth.uid()
    and has_org_role(org_id, array['owner','planner']::org_role[])
    and can_hire(org_id)
  );
create policy inquiries_update on inquiries
  for update using (state = 'draft' and has_org_role(org_id, array['owner','planner']::org_role[]))
  with check (state = 'draft' and has_org_role(org_id, array['owner','planner']::org_role[]));
create policy inquiries_delete on inquiries
  for delete using (state = 'draft' and has_org_role(org_id, array['owner','planner']::org_role[]));
revoke update on inquiries from authenticated;
grant update (title, message, feedback_by) on inquiries to authenticated;

create policy inquiry_items_select on inquiry_items
  for select using (manages_inquiry(inquiry_id) or is_inquiry_recipient(inquiry_id));
create policy inquiry_items_write on inquiry_items
  for all using (
    exists (select 1 from inquiries i
             where i.id = inquiry_id and i.state = 'draft' and manages_inquiry(i.id))
  )
  with check (
    exists (select 1 from inquiries i
              join project_roles pr on pr.hiring_org_id = i.org_id
             where i.id = inquiry_id
               and i.state = 'draft'
               and pr.id = project_role_id
               and pr.project_id = inquiry_items.project_id
               and pr.archived_at is null
               and manages_inquiry(i.id))
  );

create policy inquiry_recipients_select on inquiry_recipients
  for select using (manages_inquiry(inquiry_id) or is_connection_worker(connection_id));
create policy inquiry_recipients_write on inquiry_recipients
  for all using (
    exists (select 1 from inquiries i
             where i.id = inquiry_id and i.state = 'draft' and manages_inquiry(i.id))
  )
  with check (
    exists (select 1 from inquiries i
              join connections c on c.hiring_org_id = i.org_id
             where i.id = inquiry_id
               and i.state = 'draft'
               and c.id = connection_id
               and c.state = 'active'
               and manages_inquiry(i.id))
  );

create policy inquiry_responses_select on inquiry_responses
  for select using (
    exists (select 1 from inquiry_recipients rc
             where rc.id = recipient_id
               and (manages_inquiry(rc.inquiry_id) or is_connection_worker(rc.connection_id)))
  );

-- Dossier
alter table dossiers          enable row level security;
alter table dossier_answers   enable row level security;
alter table dossier_decisions enable row level security;

create policy dossiers_select on dossiers
  for select using (can_read_booking(booking_id));

create policy answers_select on dossier_answers
  for select using (exists (select 1 from dossiers d where d.id = dossier_id));

create policy decisions_select on dossier_decisions
  for select using (exists (select 1 from dossiers d where d.id = dossier_id));
create policy decisions_insert on dossier_decisions
  for insert with check (
    decided_by = auth.uid()
    and exists (select 1 from dossiers d
                  join bookings b on b.id = d.booking_id
                 where d.id = dossier_id
                   and has_org_role(b.hiring_org_id, array['owner','planner']::org_role[]))
  );

-- Documenten en ondertekenen
alter table documents          enable row level security;
alter table signature_requests enable row level security;

create policy documents_select on documents
  for select using (
    (booking_id is not null and can_read_booking(booking_id))
    or (standing_agreement_id is not null and can_read_agreement(standing_agreement_id))
    or (booking_id is null and standing_agreement_id is null
        and can_manage_document(org_id, project_id, null))
    or exists (select 1 from signature_requests sr
                where sr.document_id = documents.id and sr.signer_profile_id = auth.uid())
  );
create policy documents_insert on documents
  for insert with check (
    uploaded_by = auth.uid()
    and kind not in ('agreement', 'standing_agreement')
    and state = 'added'
    and can_manage_document(org_id, project_id, booking_id)
  );
create policy documents_delete on documents
  for delete using (state = 'added' and can_manage_document(org_id, project_id, booking_id));

create policy signature_requests_select on signature_requests
  for select using (signer_profile_id = auth.uid() or can_read_document(document_id));

-- Buitenland
alter table booking_country_items   enable row level security;
alter table booking_country_answers enable row level security;

create policy country_items_select on booking_country_items
  for select using (can_read_booking(booking_id));
create policy country_items_update on booking_country_items
  for update using (can_read_booking(booking_id))
  with check (can_read_booking(booking_id));
revoke update on booking_country_items from authenticated;
grant update (state, submitted_at, file_path, reference)
  on booking_country_items to authenticated;

create policy country_answers_select on booking_country_answers
  for select using (can_read_booking(booking_id));
create policy country_answers_insert on booking_country_answers
  for insert with check (answered_by = auth.uid() and can_read_booking(booking_id));
create policy country_answers_update on booking_country_answers
  for update using (can_read_booking(booking_id))
  with check (answered_by = auth.uid() and can_read_booking(booking_id));

-- Beschikbaarheid
alter table availability_rules  enable row level security;
alter table availability_blocks enable row level security;

create policy availability_rules_own on availability_rules
  for all using (profile_id = auth.uid()) with check (profile_id = auth.uid());
create policy availability_blocks_own on availability_blocks
  for all using (profile_id = auth.uid()) with check (profile_id = auth.uid());

-- Berichten en meldingen
alter table booking_messages         enable row level security;
alter table notifications            enable row level security;
alter table notification_preferences enable row level security;

create policy booking_messages_select on booking_messages
  for select using (can_read_booking(booking_id));
create policy booking_messages_insert on booking_messages
  for insert with check (
    sender_profile_id = auth.uid()
    and exists (select 1 from bookings b
                 where b.id = booking_id and b.state in ('sent', 'accepted'))
  );

create policy notifications_select on notifications
  for select using (profile_id = auth.uid());
create policy notifications_update on notifications
  for update using (profile_id = auth.uid()) with check (profile_id = auth.uid());
revoke update on notifications from authenticated;
grant update (read_at) on notifications to authenticated;

create policy notification_preferences_own on notification_preferences
  for all using (profile_id = auth.uid()) with check (profile_id = auth.uid());

-- Triggers: de keten, onwijzigbaarheid, audit en updated_at
create trigger bookings_no_cycle
  before insert or update of parent_booking_id on bookings
  for each row when (new.parent_booking_id is not null)
  execute function assert_no_booking_cycle();

create trigger dossier_answers_immutable
  before insert or update or delete on dossier_answers
  for each row execute function assert_dossier_unlocked();

do $$
declare
  t text;
begin
  foreach t in array array['dossiers', 'dossier_answers', 'dossier_decisions', 'documents',
                           'signature_requests', 'bookings', 'project_leads',
                           'profile_certificates', 'profile_intakes',
                           'booking_roles', 'project_role_answers', 'connections',
                           'standing_agreements', 'terms_proposals', 'inquiry_responses',
                           'booking_country_answers', 'project_role_certificates']
  loop
    execute format(
      'create trigger %I after insert or update or delete on %I
         for each row execute function write_audit()', 'audit_' || t, t);
  end loop;
end $$;

do $$
declare
  t text;
begin
  for t in select table_name from information_schema.columns
            where table_schema = 'public' and column_name = 'updated_at'
              and table_name in (select tablename from pg_tables where schemaname = 'public')
  loop
    execute format(
      'create trigger set_updated_at before update on %I
         for each row execute function set_updated_at()', t);
  end loop;
end $$;

-- 11. Storage
create policy certificates_read on storage.objects
  for select using (
    bucket_id = 'certificates'
    and exists (select 1 from profile_certificates c where c.file_path = objects.name)
  );

create policy insurances_read on storage.objects
  for select using (
    bucket_id = 'insurances'
    and exists (select 1 from org_insurances i where i.file_path = objects.name)
  );

create policy documents_read on storage.objects
  for select using (
    bucket_id = 'documents'
    and exists (select 1 from documents d where d.file_path = objects.name)
  );

create policy foreign_read on storage.objects
  for select using (
    bucket_id = 'foreign'
    and exists (select 1 from booking_country_items i where i.file_path = objects.name)
  );

create policy exports_read on storage.objects
  for select using (
    bucket_id = 'exports'
    and has_org_role(((storage.foldername(name))[1])::uuid, array['owner','planner']::org_role[])
  );

create policy avatars_read on storage.objects
  for select using (
    bucket_id = 'avatars'
    and can_see_profile(((storage.foldername(name))[1])::uuid)
  );

create policy own_folder_insert on storage.objects
  for insert with check (
    bucket_id in ('certificates', 'avatars')
    and (storage.foldername(name))[1] = auth.uid()::text
  );
create policy own_folder_delete on storage.objects
  for delete using (
    bucket_id in ('certificates', 'avatars')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy insurances_insert on storage.objects
  for insert with check (
    bucket_id = 'insurances'
    and has_org_role(((storage.foldername(name))[1])::uuid, array['owner']::org_role[])
  );
create policy insurances_delete on storage.objects
  for delete using (
    bucket_id = 'insurances'
    and has_org_role(((storage.foldername(name))[1])::uuid, array['owner']::org_role[])
  );

create policy documents_insert on storage.objects
  for insert with check (
    bucket_id = 'documents'
    and has_org_role(((storage.foldername(name))[1])::uuid,
                     array['owner','planner','project_lead']::org_role[])
  );

create policy foreign_insert on storage.objects
  for insert with check (
    bucket_id = 'foreign'
    and can_read_booking(((storage.foldername(name))[1])::uuid)
  );
create policy foreign_delete on storage.objects
  for delete using (
    bucket_id = 'foreign'
    and can_read_booking(((storage.foldername(name))[1])::uuid)
  );

-- Seed van de instellingen (migratie 008)
insert into app_settings (key, value, description) values
  ('fast_route_max_gap_months',   '6',  'De snelle route vervalt na zoveel maanden zonder klus bij dat bedrijf'),
  ('booking_response_days',       '5',  'Standaard reactietermijn op een uitnodiging, in dagen'),
  ('inquiry_feedback_days',       '5',  'Standaard termijn waarin een bedrijf terugkoppelt op een uitvraag, in dagen'),
  ('account_deletion_grace_days', '14', 'Bedenktijd bij het verwijderen van een account, in dagen'),
  ('link_days_booking',           '30', 'Een link naar een klus geldt tot de startdatum en hooguit zoveel dagen'),
  ('link_days_signature',         '30', 'Een link om te tekenen geldt zoveel dagen'),
  ('link_days_intro',             '30', 'Een link om kennis te maken geldt zoveel dagen'),
  ('link_days_invite',            '14', 'Een uitnodiging voor een collega of een pilotbedrijf geldt zoveel dagen'),
  ('reminder_after_days',         '3',  'Eerste herinnering na zoveel dagen'),
  ('reminder_before_expiry_days', '2',  'Laatste herinnering zoveel dagen voor het verlopen');
