-- Test van KORDIS-DATABASE 2.1 als zeven personen
-- O eigenaar, P planner, L projectleider, E medewerker (alle vier bij bedrijf A),
-- Z1 en Z2 zzp'ers, X buitenstaander (eigenaar van een ander bedrijf)
\set QUIET on
\pset format unaligned
\pset tuples_only on

create schema test;
create table test.ids (key text primary key, id uuid not null);
create table test.results (nr serial primary key, name text not null, ok boolean);

create function test.id(k text) returns uuid language sql stable security definer as
  $$ select id from test.ids where key = k $$;
create function test.put(k text, v uuid) returns uuid language sql security definer as
  $$ insert into test.ids values (k, v) on conflict (key) do update set id = excluded.id returning id $$;
create function test.as(k text) returns void language sql as
  $$ select set_config('request.jwt.claim.sub', coalesce(test.id(k)::text, ''), false) $$;
create function test.ok(n text, c boolean) returns void language sql security definer as
  $$ insert into test.results (name, ok) values (n, coalesce(c, false)) $$;
create function test.svc(q text) returns void language plpgsql security definer as
  $$ begin execute q; end $$;
create function test.throws(q text) returns boolean language plpgsql as
  $$ begin execute q; return false; exception when others then return true; end $$;
create function test.affected(q text) returns bigint language plpgsql as
  $$ declare n bigint; begin execute q; get diagnostics n = row_count; return n; end $$;
create function test.q(n int) returns uuid language sql stable security definer as
  $$ select id from public.checklist_questions where sort_order = n $$;
grant usage on schema test to anon, authenticated;

-- ------------------------------------------------------------------ opzet
insert into test.ids
select k, gen_random_uuid() from unnest(array['O','P','L','E','Z1','Z2','X','A','Z1org','Z2org','Xorg']) k;

insert into auth.users (id, email) select id, key || '@test.nl' from test.ids where key in ('O','P','L','E','Z1','Z2','X');
insert into profiles (id, first_name, last_name, email, phone)
select id, key, 'Test', key || '@test.nl', '06-' || key from test.ids where key in ('O','P','L','E','Z1','Z2','X');

-- The sector events comes from migration 0013.
-- The rows of modules come from migration 0007.

insert into organizations (id, kind, name, can_host_projects, country_code, registration_kind, registration_number) values
  (test.id('A'),     'company',     'Bedrijf A', true,  'NL', 'kvk',    '12345678'),
  (test.id('Z1org'), 'sole_trader', 'Z1 Rigging', false, 'NL', 'kvk',    '23456789'),
  (test.id('Z2org'), 'sole_trader', 'Z2 Technik', false, 'DE', 'ust_id', 'DE123456789'),
  (test.id('Xorg'),  'company',     'Bedrijf X', true,  'BE', 'kbo',    '0123456789');

insert into org_members (org_id, profile_id, role) values
  (test.id('A'), test.id('O'), 'owner'), (test.id('A'), test.id('P'), 'planner'),
  (test.id('A'), test.id('L'), 'project_lead'), (test.id('A'), test.id('E'), 'employee'),
  (test.id('Z1org'), test.id('Z1'), 'owner'), (test.id('Z2org'), test.id('Z2'), 'owner'),
  (test.id('Xorg'), test.id('X'), 'owner');

insert into org_entitlements (org_id, module_key, source, valid_until) values
  (test.id('A'), 'core', 'pilot', current_date + 200), (test.id('Xorg'), 'core', 'pilot', current_date + 200);

-- The kinds of certificate come from migration 0029.
-- The example roles and checklist 2027.1 come from migrations 0036 and 0037 (step 2.1). The answers are a, b
-- and c, in the order of DOSSIER: independent, neutral, employment.

-- Version 1.0 of the intake comes from migration 0030.
select test.put('iv', id) from intake_versions where is_current;

set role authenticated;

-- ------------------------------------------------------------------ A. identiteit
select test.as('O');
select test.ok('A01 eigenaar leest alleen zijn eigen onderneming', (select count(*) from organizations) = 1);
select test.ok('A02 eigenaar leest alleen zijn eigen profiel', (select count(*) from profiles) = 1);
select test.ok('A03 eigenaar leest alle vier de leden', (select count(*) from org_members) = 4);
select test.ok('A04 eigenaar wijzigt de naam', test.affected($$update organizations set name = 'Bedrijf A bv' where id = test.id('A')$$) = 1);
select test.ok('A05 eigenaar wijzigt het land van vestiging niet zelf', test.throws($$update organizations set country_code = 'DE' where id = test.id('A')$$));
select test.ok('A06 eigenaar wijzigt het registratienummer niet zelf', test.throws($$update organizations set registration_number = '1' where id = test.id('A')$$));
select test.ok('A07 eigenaar wijzigt de gratis teller niet', test.throws($$update organizations set free_dossiers_used = 0 where id = test.id('A')$$));
select test.ok('A08 eigenaar maakt een ander niet zomaar eigenaar', test.throws($$update org_members set role = 'owner' where profile_id = test.id('P')$$));
select test.as('P');
select test.ok('A09 planner leest alle leden', (select count(*) from org_members) = 4);
select test.ok('A10 planner wijzigt de onderneming niet', test.affected($$update organizations set name = 'x' where id = test.id('A')$$) = 0);
select test.ok('A11 planner draagt de onderneming niet over', test.throws($$select transfer_ownership(test.id('A'), test.id('L'))$$));
select test.as('E');
select test.ok('A12 medewerker leest alleen zijn eigen lidmaatschap', (select count(*) from org_members) = 1);
select test.as('X');
select test.ok('A13 buitenstaander ziet bedrijf A niet', (select count(*) from organizations where id = test.id('A')) = 0);
select test.ok('A14 buitenstaander ziet geen kaart van A', (select count(*) from org_cards where id = test.id('A')) = 0);
select test.as('Z1');
select test.ok('A15 zzp''er stelt zijn uren en termijn in', test.affected($$update profiles set busy_from_hours = 0, hold_days = 3 where id = test.id('Z1')$$) = 1);
select test.ok('A16 zzp''er zet zijn eigen verwijdering niet rechtstreeks', test.throws($$update profiles set deletion_requested_at = now() where id = test.id('Z1')$$));
select test.ok('A17 een termijn van nul dagen kan niet', test.throws($$update profiles set hold_days = 0 where id = test.id('Z1')$$));
select test.ok('A18 zzp''er wijzigt het profiel van een ander niet', test.affected($$update profiles set phone = 'x' where id = test.id('Z2')$$) = 0);
select test.ok('A19 Nederland met een Belgisch soort nummer kan niet', test.throws($$select test.svc('update organizations set registration_kind = ''kbo'' where id = test.id(''A'')')$$));
select test.ok('A20 Duitsland met een Steuernummer kan', not test.throws($$select test.svc('update organizations set registration_kind = ''tax_number'' where id = test.id(''Z2org'')')$$));
reset role; set role anon;
select test.ok('A21 zonder sessie alleen openbare modules', (select count(*) from modules) = 1);
select test.ok('A22 zonder sessie geen instellingen', (select count(*) from app_settings) = 0);
reset role; set role authenticated;

-- ------------------------------------------------------------------ B. projecten en rollen
select test.as('O');
select test.put('pr1', create_project(test.id('A'), 'Festival', current_date + 10, current_date + 12));
select test.as('L');
select test.put('pr2', create_project(test.id('A'), 'Beurs', current_date + 50, current_date + 52));
select test.ok('B01 projectleider wordt leider van zijn eigen project', (select count(*) from project_leads where project_id = test.id('pr2')) = 1);
select test.ok('B02 projectleider leest alleen zijn eigen project', (select count(*) from projects) = 1);
select test.as('E');
select test.ok('B03 medewerker maakt geen project', test.throws($$select create_project(test.id('A'), 'x', current_date, current_date)$$));
select test.ok('B04 medewerker leest geen projecten', (select count(*) from projects) = 0);
select test.as('X');
select test.ok('B05 buitenstaander maakt geen project bij A', test.throws($$select create_project(test.id('A'), 'x', current_date, current_date)$$));
select test.ok('B06 buitenstaander leest geen projecten van A', (select count(*) from projects) = 0);
select test.as('P');
select test.ok('B07 planner leest beide projecten', (select count(*) from projects) = 2);
select test.put('wr1', adopt_example_role(test.id('A'), 'rigger'));
select test.ok('B08 voorbeeldrol neemt de certificaten over', (select count(*) from work_role_certificates where work_role_id = test.id('wr1')) = 2);
-- The rigger from DOSSIER 6.3 also asks for work at height; this company drops that for its own role, so the
-- tests below run with one requirement.
select test.svc($$delete from work_role_certificates where work_role_id = test.id('wr1') and type_key = 'work_at_height'$$);
select test.put('wr2', id) from save_work_role(test.id('A'), null, 'Heftruckchauffeur', '[]');
select test.put('r1', add_project_role(test.id('pr1'), test.id('A'), test.id('wr1')));
select test.put('r2', add_project_role(test.id('pr1'), test.id('A'), test.id('wr2')));
select test.ok('B09 rol op het project kopieert de eis', (select count(*) from project_role_certificates where project_role_id = test.id('r1')) = 1);
select answer_role_question(test.id('r1'), test.q(n), 'a') from generate_series(1, 11) n;
select answer_role_question(test.id('r2'), test.q(n), case when n = 3 then 'b' else 'a' end) from generate_series(1, 11) n;
select test.ok('B10 planner voegt voor het uitnodigen een eis toe', (select save_project_role(id, name, headcount, starts_on, ends_on, work_country_code, '[{"type_key":"other","custom_name":"Eigen pas"}]') from project_roles where id = test.id('r2')) = 'ok');
select save_project_role(id, name, headcount, starts_on, ends_on, work_country_code, '[]') from project_roles where id = test.id('r2');
select test.ok('B11 planner haalt voor het uitnodigen een eis weg', (select count(*) from project_role_certificates where project_role_id = test.id('r2')) = 0);
select test.ok('B12 planner verschuift de rol voor het uitnodigen', not test.throws($$select reschedule_project_role(test.id('r1'), current_date + 10, current_date + 12)$$));
select test.as('L');
select test.ok('B13 leider van een ander project zet geen rol op dit project', test.throws($$select add_project_role(test.id('pr1'), test.id('A'), test.id('wr1'))$$));
select test.ok('B14 leider van een ander project leest de antwoorden van de rol niet', (select count(*) from project_role_answers) = 0);
select test.as('X');
select test.ok('B15 buitenstaander zet geen rol op een project van A', test.throws($$select add_project_role(test.id('pr1'), test.id('Xorg'), test.id('wr1'))$$));
select test.ok('B16 buitenstaander leest de rollen van A niet', (select count(*) from work_roles) = 0);

-- ------------------------------------------------------------------ C. netwerk, kaarten en afspraken
select test.as('P');
select test.svc($$insert into connections (id, hiring_org_id, worker_org_id, worker_profile_id, initiated_by_side, state, accepted_at, created_by)
                  values (test.put('cA1', gen_random_uuid()), test.id('A'), test.id('Z1org'), test.id('Z1'), 'hiring_org', 'active', now(), test.id('P'))$$);
select test.svc($$insert into connections (id, hiring_org_id, invite_email, invite_name, initiated_by_side, created_by)
                  values (test.put('cA2', gen_random_uuid()), test.id('A'), 'nieuw@test.nl', 'Nieuw', 'hiring_org', test.id('P'))$$);
select test.ok('C01 planner leest beide relaties', (select count(*) from connections) = 2);
select test.ok('C02 planner ziet het telefoonnummer van een zzp''er in zijn netwerk, zonder klus', (select phone from profile_cards where id = test.id('Z1')) is not null);
select test.ok('C03 planner schrijft niet in connections', test.throws($$insert into connections (hiring_org_id, invite_email, initiated_by_side) values (test.id('A'), 'a@b.nl', 'hiring_org')$$));
select test.as('L');
select test.ok('C04 projectleider leest de relaties niet', (select count(*) from connections) = 0);
select test.ok('C05 projectleider ziet de zzp''er nog niet', (select count(*) from profile_cards where id = test.id('Z1')) = 0);
select test.as('E');
select test.ok('C06 medewerker leest geen relaties', (select count(*) from connections) = 0);
select test.ok('C07 medewerker ziet de naam van een collega, zonder telefoonnummer', (select count(*) from profile_cards where id = test.id('P') and phone is null and email is null) = 1);
select test.as('Z1');
select test.ok('C08 zzp''er leest zijn eigen relatie', (select count(*) from connections) = 1);
select test.ok('C09 zzp''er ziet de naam en het e-mailadres van de planner', (select count(*) from profile_cards where id = test.id('P') and email is not null) = 1);
select test.ok('C10 zzp''er ziet het telefoonnummer van de planner niet', (select phone from profile_cards where id = test.id('P')) is null);
select test.ok('C11 zzp''er ziet de kaart van het bedrijf met het soort nummer', (select registration_kind from org_cards where id = test.id('A')) = 'kvk');
select test.ok('C12 zzp''er ziet de medewerker zonder rol niet', (select count(*) from profile_cards where id = test.id('E')) = 0);
select test.as('X');
select test.ok('C13 buitenstaander ziet geen kaarten van A of de zzp''er', (select count(*) from profile_cards where id in (test.id('P'), test.id('Z1'))) = 0);
select test.ok('C14 buitenstaander leest geen relaties van A', (select count(*) from connections) = 0);

select test.as('Z1');
with x as (insert into terms_sets (authored_by_org_id, authored_by, rate_cents, rate_unit)
  values (test.id('Z1org'), test.id('Z1'), 4500, 'hour') returning id) select test.put('tsZ', id) from x;
select test.ok('C15 zzp''er bewaart zijn eigen voorwaarden', (select outcome from save_own_terms(test.id('Z1org'), null, 'Bouwer', '{"rate_cents": 4500, "rate_unit": "hour"}')) = 'ok');
select test.ok('C16 een toeslag is een percentage of een bedrag, niet allebei', test.throws($$insert into terms_sets (authored_by_org_id, authored_by, rate_cents, rate_unit, surcharge_night_pct, surcharge_night_cents, surcharge_night_unit) values (test.id('Z1org'), test.id('Z1'), 4500, 'hour', 150, 1000, 'hour')$$));
select test.ok('C17 een toeslag als bedrag vraagt per uur of per dag', test.throws($$insert into terms_sets (authored_by_org_id, authored_by, rate_cents, rate_unit, surcharge_weekend_cents) values (test.id('Z1org'), test.id('Z1'), 4500, 'hour', 1000)$$));
select test.ok('C18 een toeslag als vast bedrag per dag kan', not test.throws($$insert into terms_sets (authored_by_org_id, authored_by, rate_cents, rate_unit, surcharge_holiday_cents, surcharge_holiday_unit, surcharge_night_pct) values (test.id('Z1org'), test.id('Z1'), 4500, 'hour', 7500, 'day', 150)$$));
select test.ok('C19 een dagprijs zonder uren kan niet', test.throws($$insert into terms_sets (authored_by_org_id, authored_by, rate_cents, rate_unit) values (test.id('Z1org'), test.id('Z1'), 36000, 'day')$$));
select test.ok('C20 een set is niet te wijzigen', test.throws($$update terms_sets set rate_cents = 1 where id = test.id('tsZ')$$));
select test.as('P');
select test.ok('C21 planner leest de eigen voorwaarden van de zzp''er niet', (select count(*) from own_terms) = 0 and (select count(*) from terms_sets where id = test.id('tsZ')) = 0);
with x as (insert into terms_sets (authored_by_org_id, authored_by, rate_cents, rate_unit, hours_per_day, surcharge_night_cents, surcharge_night_unit)
  values (test.id('A'), test.id('P'), 36000, 'day', 8, 2500, 'hour') returning id) select test.put('tsA', id) from x;
select test.svc($$insert into standing_agreements (id, connection_id, name, terms_set_id, state, effective_from, signed_at, created_by)
                  values (test.put('sa1', gen_random_uuid()), test.id('cA1'), 'Bouwer', test.id('tsA'), 'signed', current_date - 10, now(), test.id('P'))$$);
select test.svc($$insert into terms_proposals (standing_agreement_id, terms_set_id, side, proposed_by, state, responded_by, responded_at)
                  values (test.id('sa1'), test.id('tsA'), 'hiring_org', test.id('P'), 'accepted', test.id('Z1'), now())$$);
select test.ok('C22 planner leest de vaste afspraak', (select count(*) from standing_agreements) = 1);
select test.as('L');
select test.ok('C23 projectleider leest de vaste afspraken niet', (select count(*) from standing_agreements) = 0);
select test.ok('C24 projectleider krijgt wel de namen om er een te kiezen', (select count(*) from standing_agreement_names(test.id('cA1'))) = 1);
select test.as('Z1');
select test.ok('C25 zzp''er leest zijn vaste afspraak en de set', (select count(*) from standing_agreements) = 1 and (select count(*) from terms_sets where id = test.id('tsA')) = 1);
select test.as('X');
select test.ok('C26 buitenstaander leest geen afspraken', (select count(*) from standing_agreements) = 0 and (select count(*) from terms_sets) = 0 and (select count(*) from standing_agreement_names(test.id('cA1'))) = 0);

select test.as('Z1');
with x as (insert into profile_certificates (profile_id, type_key, valid_until, file_path)
  values (test.id('Z1'), 'vca_basic', current_date + 300, test.id('Z1')::text || '/cert.pdf') returning id) select test.put('cert1', id) from x;
select test.svc($$insert into profile_intakes (profile_id, intake_version_id, answers, valid_until) values (test.id('Z1'), test.id('iv'), '{}', current_date + 300)$$);
select test.svc($$insert into storage.objects (bucket_id, name) values ('certificates', test.id('Z1')::text || '/cert.pdf')$$);
select test.ok('C27 een intake is niet te wijzigen', test.affected($$update profile_intakes set answers = '{"x":1}'$$) = 0);
select test.as('P');
select test.ok('C28 paspoort dicht zolang de zzp''er niet deelt', (select count(*) from profile_certificates) = 0 and (select count(*) from storage.objects) = 0);
select test.ok('C29 planner zet het delen niet voor de zzp''er aan', test.throws($$select set_passport_sharing(test.id('cA1'), true)$$));
select test.as('Z1');
select set_passport_sharing(test.id('cA1'), true);
select test.as('P');
select test.ok('C30 na het delen leest de planner certificaat, intake en bestand', (select count(*) from profile_certificates) = 1 and (select count(*) from profile_intakes) = 1 and (select count(*) from storage.objects) = 1);
select test.as('L');
select test.ok('C31 projectleider leest het gedeelde paspoort niet', (select count(*) from profile_certificates) = 0);
select test.as('X');
select test.ok('C32 buitenstaander leest geen paspoort en geen bestand', (select count(*) from profile_certificates) = 0 and (select count(*) from storage.objects) = 0);

-- ------------------------------------------------------------------ D. de klus
select test.as('P');
select test.put('bk1', (select booking_id from save_booking_draft(test.id('pr1'), null, test.id('cA1'), null, null,
  array[test.id('r1'), test.id('r2')], current_date + 10, current_date + 12)));
select test.ok('D01 planner maakt een klus en krijgt hem terug', test.id('bk1') is not null and (select count(*) from booking_roles where booking_id = test.id('bk1')) = 2);
select test.ok('D02 de vaste afspraak komt via de functie op de klus', apply_standing_agreement(test.id('bk1')) = test.id('sa1'));
select test.ok('D03 planner boekt niemand buiten zijn netwerk op profiel',
  test.throws($$insert into bookings (project_id, hiring_org_id, worker_profile_id, starts_on, ends_on) values (test.id('pr1'), test.id('A'), test.id('X'), current_date + 10, current_date + 12)$$)
  and (select code = 'not_found' from save_booking_draft(test.id('pr1'), null, gen_random_uuid(), null, null, array[test.id('r1')], current_date + 10, current_date + 12)));
select test.ok('D04 planner zet de status niet zelf', test.throws($$update bookings set state = 'accepted' where id = test.id('bk1')$$));
select test.ok('D05 planner zet de vaste afspraak niet rechtstreeks', test.throws($$update bookings set standing_agreement_id = null where id = test.id('bk1')$$));
select test.ok('D06 de snelle route kan: geen belemmeringen', fast_route_blockers(test.id('bk1')) = '{}');
select test.as('E');
select test.ok('D07 medewerker maakt geen klus', (select code = 'not_found' from save_booking_draft(test.id('pr1'), null, null, 'a@b.nl', null, '{}', current_date + 10, current_date + 12)));
select test.as('L');
select test.ok('D08 leider van een ander project maakt hier geen klus', (select code = 'not_found' from save_booking_draft(test.id('pr1'), null, null, 'a@b.nl', null, '{}', current_date + 10, current_date + 12)));
select test.put('bk2', (select booking_id from save_booking_draft(test.id('pr2'), null, null, 'kees@test.nl', 'Kees', '{}', current_date + 50, current_date + 52)));
select test.ok('D09 projectleider maakt een klus op zijn eigen project', test.id('bk2') is not null);
select test.ok('D10 projectleider leest alleen de klussen van zijn project', (select count(*) from bookings) = 1);
select test.ok('D11 projectleider vraagt geen belemmeringen op van een andere klus', fast_route_blockers(test.id('bk1')) is null);
select test.as('Z1');
select test.ok('D12 zzp''er ziet een concept niet', (select count(*) from bookings) = 0);
select test.as('P');
select test.svc($$update bookings set state = 'sent', invited_at = now(), response_deadline = default_response_deadline(starts_on) where id = test.id('bk1')$$);
select test.as('Z1');
select test.ok('D13 zzp''er ziet de verstuurde klus, het project en zijn rollen', (select count(*) from bookings) = 1 and (select count(*) from projects) = 1 and (select count(*) from project_roles) = 2);
select test.ok('D14 zzp''er leest de antwoorden van de rol niet', (select count(*) from project_role_answers) = 0);
select test.ok('D15 zzp''er wijzigt de klus niet', test.throws($$update bookings set starts_on = current_date where id = test.id('bk1')$$));
select test.svc($$update bookings set state = 'accepted', responded_at = now(), terms_confirmed_at = now(), worker_org_id = test.id('Z1org') where id = test.id('bk1')$$);
select test.ok('D16 zzp''er stuurt een bericht bij zijn klus, via post_booking_message', post_booking_message(test.id('bk1'), 'Tot dan') = 'ok');
select test.as('P');
select test.ok('D17 na versturen wijzigt de planner de klus niet meer', test.throws($$update bookings set starts_on = current_date where id = test.id('bk1')$$)
  and (select code = 'not_found' from save_booking_draft(test.id('pr1'), test.id('bk1'), test.id('cA1'), null, null, array[test.id('r1')], current_date + 10, current_date + 12)));
select test.ok('D18 feiten bij vraag 7: het bedrijf bracht de voorwaarden in, niet afgeweken', (select first_side = 'hiring_org' and not deviates_from_standing and rate_unit = 'day' from booking_terms_facts(test.id('bk1'))));
select test.ok('D19 planner ziet het e-mailadres en het nummer van de zzp''er', (select count(*) from profile_cards where id = test.id('Z1') and email is not null and phone is not null) = 1);
select test.as('E');
select test.ok('D20 medewerker leest de klus, de berichten en de set niet', (select count(*) from bookings) = 0 and (select count(*) from booking_messages) = 0 and (select count(*) from terms_sets) = 0);
select test.as('X');
select test.ok('D21 buitenstaander leest de klus niet en stuurt geen bericht', (select count(*) from bookings) = 0 and test.throws($$insert into booking_messages (booking_id, sender_profile_id, body) values (test.id('bk1'), test.id('X'), 'hoi')$$));
select test.as('O');
select test.ok('D22 eigenaar leest beide klussen', (select count(*) from bookings) = 2);

-- een eis toevoegen na het uitnodigen
select test.as('P');
select test.ok('D23 na het uitnodigen voegt de planner niet rechtstreeks een eis toe', test.throws($$insert into project_role_certificates (project_role_id, type_key, added_by) values (test.id('r1'), 'forklift', test.id('P'))$$) and (select save_project_role(id, name, headcount, starts_on, ends_on, work_country_code, '[{"type_key":"vca_basic"},{"type_key":"forklift"}]') from project_roles where id = test.id('r1')) = 'locked');
select test.ok('D24 na het uitnodigen is een eis niet te verwijderen', test.throws($$delete from project_role_certificates where project_role_id = test.id('r1')$$) and (select save_project_role(id, name, headcount, starts_on, ends_on, work_country_code, '[]') from project_roles where id = test.id('r1')) = 'locked');
select test.ok('D25 een eis is nooit te wijzigen', test.throws($$update project_role_certificates set type_key = 'forklift' where project_role_id = test.id('r1')$$));
select test.ok('D26 na het uitnodigen is de periode van de rol niet te wijzigen', test.throws($$select reschedule_project_role(test.id('r1'), current_date + 9, current_date + 12)$$) and test.throws($$update project_roles set starts_on = current_date where id = test.id('r1')$$));
select test.ok('D27 het aantal bij de rol blijft te wijzigen', (select save_project_role(id, name, 3::smallint, starts_on, ends_on, work_country_code, null) from project_roles where id = test.id('r1')) = 'ok');
select test.svc($$insert into project_role_certificates (project_role_id, type_key, added_by) values (test.id('r1'), 'forklift', test.id('P'))$$);
select test.ok('D28 de toegevoegde eis telt als ontbrekend', fast_route_blockers(test.id('bk1')) = '{certificate_missing}');
select test.as('Z1');
select test.ok('D29 de zzp''er ziet de toegevoegde eis bij zijn rol', (select count(*) from project_role_certificates where project_role_id = test.id('r1')) = 2);
insert into profile_certificates (profile_id, type_key) values (test.id('Z1'), 'forklift');
select test.as('P');
select test.ok('D30 met het certificaat erbij ontbreekt er niets meer', fast_route_blockers(test.id('bk1')) = '{}');

-- instellingen
select test.svc($$update standing_agreements set signed_at = now() - interval '7 months' where id = test.id('sa1')$$);
select test.ok('D31 na zeven maanden zonder klus vervalt de snelle route', fast_route_blockers(test.id('bk1')) = '{last_contact_too_long_ago}');
select test.svc($$update app_settings set value = '12' where key = 'fast_route_max_gap_months'$$);
select test.ok('D32 de termijn van de snelle route komt uit de instellingen', fast_route_blockers(test.id('bk1')) = '{}');
select test.svc($$update app_settings set value = '6' where key = 'fast_route_max_gap_months'$$);
select test.as('E');
select test.ok('D33 iedereen leest de instellingen, niemand wijzigt ze', (select count(*) from app_settings) = 19 and test.affected($$update app_settings set value = '1'$$) = 0);
select test.ok('D34 de reactietermijn is nooit later dan de dag voor de klus', default_response_deadline(current_date + 2) = (current_date + 2)::timestamptz and default_response_deadline(current_date + 60) > now() + interval '4 days' and default_response_deadline(current_date + 60) < now() + interval '6 days');

-- ------------------------------------------------------------------ F. het dossier met twee rollen
select test.as('L');
select test.ok('F01 leider van een ander project begint geen dossier', test.throws($$select start_dossier(test.id('bk1'))$$));
select test.as('Z1');
select test.ok('F02 de zzp''er begint geen dossier', test.throws($$select start_dossier(test.id('bk1'))$$));
select test.as('P');
select test.put('d1', start_dossier(test.id('bk1')));
select test.ok('F03 tien antwoorden klaargezet, de vraag waar de rollen verschillen niet', (select count(*) from dossier_answers where dossier_id = test.id('d1')) = 10 and (select count(*) from dossier_answers where question_id = test.q(3)) = 0);
select test.ok('F04 waar de rollen verschillen kiest de planner, met een toelichting', test.throws($$select set_dossier_answer(test.id('d1'), test.q(3), 'a')$$) and set_dossier_answer(test.id('d1'), test.q(3), 'a', 'Hier zo') = 'chosen');
select test.ok('F05 afwijken zonder toelichting kan niet', test.throws($$select set_dossier_answer(test.id('d1'), test.q(1), 'b')$$));
select test.ok('F06 afwijken met toelichting heet afwijking', set_dossier_answer(test.id('d1'), test.q(1), 'b', 'Bij deze persoon anders') = 'deviation');
select test.ok('F07 terug naar het antwoord van de rol heet overgenomen', set_dossier_answer(test.id('d1'), test.q(1), 'a') = 'role');
select test.ok('F08 vraag 12 en 13 zijn per persoon', set_dossier_answer(test.id('d1'), test.q(12), 'a') = 'person' and set_dossier_answer(test.id('d1'), test.q(13), 'b') = 'person');
select test.ok('F09 een onbekend antwoord wordt geweigerd', test.throws($$select set_dossier_answer(test.id('d1'), test.q(2), 'z')$$));
select test.ok('F10 een antwoord rechtstreeks schrijven kan niet', test.throws($$insert into dossier_answers (dossier_id, question_id, value, source, answered_by) values (test.id('d1'), test.q(3), 'c', 'person', test.id('P'))$$));
select test.ok('F11 de uitkomst rechtstreeks zetten kan niet', test.affected($$update dossiers set outcome = 'independent' where id = test.id('d1')$$) = 0);
select test.svc($$update dossiers set outcome = 'attention', answers_confirmed_by = test.id('P'), answers_confirmed_at = now(), state = 'locked', locked_at = now(), locked_by = test.id('P'), snapshot = '{}', snapshot_hash = 'x' where id = test.id('d1')$$);
select test.ok('F12 na vastleggen wijzigt geen antwoord meer', test.throws($$select set_dossier_answer(test.id('d1'), test.q(2), 'b', 'x')$$) and test.throws($$select test.svc('update dossier_answers set value = ''c''')$$));
select test.ok('F13 een besluit rechtstreeks schrijven kan niet, en na vastleggen ook niet via de functie (2.11)', test.throws($$insert into dossier_decisions (dossier_id, decision, rationale, decided_by) values (test.id('d1'), 'proceed', 'Besproken', test.id('P'))$$) and record_dossier_decision(test.id('d1'), 'proceed', 'Besproken') = 'locked');
select test.ok('F14 een besluit op naam van een ander kan niet', test.throws($$insert into dossier_decisions (dossier_id, decision, rationale, decided_by) values (test.id('d1'), 'proceed', 'x', test.id('O'))$$));
select test.as('L');
select test.ok('F15 projectleider van een ander project leest het dossier niet en besluit niet', (select count(*) from dossiers) = 0 and test.throws($$insert into dossier_decisions (dossier_id, decision, rationale, decided_by) values (test.id('d1'), 'proceed', 'x', test.id('L'))$$));
select test.as('Z1');
select test.ok('F16 de zzp''er leest zijn vastgelegde dossier en de antwoorden', (select count(*) from dossiers) = 1 and (select count(*) from dossier_answers) = 13 and (select count(*) from dossier_decisions) = 0);
select test.as('E');
select test.ok('F17 medewerker leest geen dossier', (select count(*) from dossiers) = 0 and (select count(*) from dossier_answers) = 0);
select test.as('X');
select test.ok('F18 buitenstaander leest geen dossier', (select count(*) from dossiers) = 0 and (select count(*) from dossier_answers) = 0);
select test.as('P');
select test.svc($$update dossiers set state = 'withdrawn', withdrawn_at = now(), withdrawn_reason = 'Rol gewijzigd' where id = test.id('d1')$$);
select test.put('d1b', start_dossier(test.id('bk1')));
select test.ok('F19 na intrekken komt er een nieuw dossier naast het oude', test.id('d1b') <> test.id('d1') and (select count(*) from dossiers where booking_id = test.id('bk1')) = 2);

-- ------------------------------------------------------------------ G. de keten
select test.as('Z1');
select test.svc($$select hiring_enable(test.id('Z1'), test.id('Z1org'), 'pilot 0.1', null)$$);
select test.ok('G01 zzp''er maakt geen project bij het bedrijf', test.throws($$select create_project(test.id('A'), 'x', current_date, current_date)$$));
select test.put('wrZ', id) from save_work_role(test.id('Z1org'), null, 'Hulprigger', '[]');
select test.put('rZ', add_project_role(test.id('pr1'), test.id('Z1org'), test.id('wrZ')));
select answer_role_question(test.id('rZ'), test.q(n), 'a') from generate_series(1, 11) n;
with x as (insert into terms_sets (authored_by_org_id, authored_by, rate_cents, rate_unit)
  values (test.id('Z1org'), test.id('Z1'), 4000, 'hour') returning id) select test.put('tsSub', id) from x;
select test.svc($$insert into bookings (id, project_id, hiring_org_id, worker_profile_id, worker_org_id, parent_booking_id, chain_kind, starts_on, ends_on, terms_set_id, state, invited_at, responded_at)
                  values (test.put('bk3', gen_random_uuid()), test.id('pr1'), test.id('Z1org'), test.id('Z2'), test.id('Z2org'), test.id('bk1'), 'subcontract', current_date + 10, current_date + 12, test.id('tsSub'), 'accepted', now(), now())$$);
select test.svc($$insert into booking_roles values (test.id('bk3'), test.id('rZ'))$$);
select test.svc($$select use_free_dossier(test.id('Z1org'))$$);
select test.ok('G02 de gratis teller van de zzp''er telt af', (select free_dossiers_used from organizations where id = test.id('Z1org')) = 1);
select test.ok('G03 de zzp''er telt de gratis dossiers niet zelf af', test.throws($$select use_free_dossier(test.id('Z1org'))$$));
select test.ok('G04 de hoofdopdrachtnemer leest zijn sub-klus', (select count(*) from bookings where id = test.id('bk3')) = 1);
select test.as('O');
select test.ok('G05 het eindbedrijf leest de sub-klus niet rechtstreeks', (select count(*) from bookings where id = test.id('bk3')) = 0);
select test.ok('G06 het eindbedrijf leest de rol en de antwoorden van de hoofdopdrachtnemer niet', (select count(*) from project_roles where id = test.id('rZ')) = 0 and (select count(*) from project_role_answers where project_role_id = test.id('rZ')) = 0);
select test.ok('G07 de keten geeft rol en nog geen vastgelegd dossier, en geen prijs (3.161)', (select count(*) = 1 and bool_and(role_names = '{Hulprigger}' and missing_required_certificates = 0 and not has_locked_dossier) from chain_for_booking(test.id('bk1'))) and (select position('rate' in jsonb_agg(to_jsonb(c))::text) = 0 from chain_for_booking(test.id('bk1')) c));
select test.ok('G07b een boeking heeft geen bemiddeling meer (3.161)', (select count(*) from information_schema.columns where table_name = 'bookings' and column_name like 'referr%') = 0);
select test.ok('G08 het eindbedrijf leest de set van de schakel niet', (select count(*) from terms_sets where id = test.id('tsSub')) = 0);
select test.as('Z1');
select test.put('d3', start_dossier(test.id('bk3')));
select set_dossier_answer(test.id('d3'), test.q(12), 'a'), set_dossier_answer(test.id('d3'), test.q(13), 'a');
select test.svc($$update dossiers set outcome = 'doubt', answers_confirmed_by = test.id('Z1'), answers_confirmed_at = now(), state = 'locked', locked_at = now(), locked_by = test.id('Z1'), snapshot = '{}', snapshot_hash = 'x' where id = test.id('d3')$$);
select test.as('O');
select test.ok('G09 de keten zegt nu ja op vastgelegd dossier, zonder uitkomst', (select bool_and(has_locked_dossier) from chain_for_booking(test.id('bk1'))) and (select count(*) from dossiers where id = test.id('d3')) = 0);
select test.as('Z2');
select test.ok('G10 de onderste schakel leest zijn eigen klus en dossier', (select count(*) from bookings) = 1 and (select count(*) from dossiers) = 1);
select test.ok('G11 niemand ziet omhoog: geen keten, geen set van boven', (select count(*) from chain_for_booking(test.id('bk1'))) = 0 and (select count(*) from terms_sets where id = test.id('tsA')) = 0);
select test.as('L');
select test.ok('G12 leider van een ander project krijgt geen keten', (select count(*) from chain_for_booking(test.id('bk1'))) = 0);
select test.as('E');
select test.ok('G13 medewerker krijgt geen keten', (select count(*) from chain_for_booking(test.id('bk1'))) = 0);
select test.as('X');
select test.ok('G14 buitenstaander krijgt geen keten', (select count(*) from chain_for_booking(test.id('bk1'))) = 0);
select test.ok('G15 een klus kan niet zijn eigen voorouder worden', test.throws($$select test.svc('update bookings set parent_booking_id = test.id(''bk3''), chain_kind = ''subcontract'' where id = test.id(''bk1'')')$$));

-- ------------------------------------------------------------------ H. uitvraag en beschikbaarheid
select test.as('L');
select test.ok('H01 projectleider maakt geen uitvraag', test.throws($$insert into inquiries (org_id, created_by) values (test.id('A'), test.id('L'))$$));
select test.as('P');
with x as (insert into inquiries (org_id, title, feedback_by, created_by)
  values (test.id('A'), 'Voorjaar', current_date + 5, test.id('P')) returning id) select test.put('inq1', id) from x;
with x as (insert into inquiry_items (inquiry_id, project_id, project_role_id, starts_on, ends_on)
  values (test.id('inq1'), test.id('pr1'), test.id('r1'), current_date + 20, current_date + 21) returning id) select test.put('it1', id) from x;
with x as (insert into inquiry_recipients (inquiry_id, connection_id)
  values (test.id('inq1'), test.id('cA1')) returning id) select test.put('rc1', id) from x;
select test.ok('H02 een uitvraag gaat niet naar iemand die nog niet accepteerde', test.throws($$insert into inquiry_recipients (inquiry_id, connection_id) values (test.id('inq1'), test.id('cA2'))$$));
select test.as('Z1');
select test.ok('H03 de zzp''er ziet een concept niet', (select count(*) from inquiries) = 0);
select test.as('P');
select test.svc($$update inquiries set state = 'sent', sent_at = now() where id = test.id('inq1')$$);
select test.ok('H04 een verstuurde uitvraag wijzigt niet', test.affected($$update inquiries set title = 'x' where id = test.id('inq1')$$) = 0);
select test.as('Z1');
select test.ok('H05 de ontvanger leest zijn uitvraag en zijn regel', (select count(*) from inquiries) = 1 and (select count(*) from inquiry_items) = 1 and (select count(*) from inquiry_recipients) = 1);
select test.ok('H06 antwoorden gaat niet rechtstreeks', test.throws($$insert into inquiry_responses (inquiry_item_id, recipient_id, answer, valid_until) values (test.id('it1'), test.id('rc1'), 'yes', current_date + 5)$$));
select test.ok('H07 de zzp''er vraagt de termijn niet rechtstreeks op', test.throws($$select inquiry_hold_until(test.id('rc1'))$$));
select test.ok('H08 een antwoord zonder datum tot wanneer het geldt kan niet', test.throws($$select test.svc('insert into inquiry_responses (inquiry_item_id, recipient_id, answer) values (test.id(''it1''), test.id(''rc1''), ''yes'')')$$));
select test.svc($$insert into inquiry_responses (id, inquiry_item_id, recipient_id, answer, valid_until)
                  values (test.put('resp1', gen_random_uuid()), test.id('it1'), test.id('rc1'), 'yes', inquiry_hold_until(test.id('rc1')))$$);
select test.ok('H09 een ja geldt tot de vroegste: drie dagen van de zzp''er, niet vijf van het bedrijf', (select valid_until from inquiry_responses) = current_date + 3);
select test.as('P');
select test.ok('H10 de planner ziet het antwoord en tot wanneer het geldt', (select count(*) from inquiry_responses where valid_until = current_date + 3) = 1);
select test.ok('H11 de telling bij vraag 13', (select asked = 1 and said_yes = 1 and said_no = 0 from inquiry_history(test.id('cA1'))));
select test.as('X');
select test.ok('H12 buitenstaander leest uitvraag, antwoord en telling niet', (select count(*) from inquiries) = 0 and (select count(*) from inquiry_responses) = 0 and (select asked from inquiry_history(test.id('cA1'))) = 0);
select test.as('E');
select test.ok('H13 medewerker leest geen uitvragen', (select count(*) from inquiries) = 0 and (select count(*) from inquiry_responses) = 0);

-- beschikbaarheid: X krijgt Z1 ook in zijn netwerk
select test.svc($$insert into connections (id, hiring_org_id, worker_org_id, worker_profile_id, initiated_by_side, state, accepted_at)
                  values (test.put('cX1', gen_random_uuid()), test.id('Xorg'), test.id('Z1org'), test.id('Z1'), 'worker', 'active', now())$$);
select test.as('P');
select test.ok('H14 een rij per dag, alleen ja of nee', (select count(*) from network_availability(test.id('Z1'), current_date, current_date + 40)) = 41);
select test.ok('H15 een dag met een klus is bezet', (select not is_available from network_availability(test.id('Z1'), current_date, current_date + 40) where day = current_date + 10));
select test.ok('H16 een vrije dag is beschikbaar', (select is_available from network_availability(test.id('Z1'), current_date, current_date + 40) where day = current_date + 15));
select test.ok('H17 het bedrijf dat de uitvraag stuurde ziet de toegezegde dag niet als bezet', (select is_available from network_availability(test.id('Z1'), current_date, current_date + 40) where day = current_date + 20));
select test.as('X');
select test.ok('H18 een ander bedrijf ziet de toegezegde dag als bezet', (select not is_available from network_availability(test.id('Z1'), current_date, current_date + 40) where day = current_date + 20));
select test.ok('H19 een ander bedrijf ziet de dag van de klus als bezet, zonder te zien bij wie', (select not is_available from network_availability(test.id('Z1'), current_date, current_date + 40) where day = current_date + 10) and (select count(*) from bookings) = 0);
select test.as('Z1');
select test.ok('H20 de zzp''er ziet zijn toegezegde dag zelf als bezet', (select not is_available from network_availability(test.id('Z1'), current_date, current_date + 40) where day = current_date + 20));
update profiles set busy_from_hours = 9 where id = test.id('Z1');
select test.as('P');
select test.ok('H21 met de grens op negen uur blijft een dag met een klus van acht uur beschikbaar', (select is_available from network_availability(test.id('Z1'), current_date, current_date + 40) where day = current_date + 10));
select test.as('Z1');
insert into availability_blocks (profile_id, starts_on, ends_on, hours, reason) values (test.id('Z1'), current_date + 10, current_date + 10, 2, 'Tandarts');
insert into availability_blocks (profile_id, starts_on, ends_on, reason) values (test.id('Z1'), current_date + 35, current_date + 36, 'Klus voor een ander');
insert into availability_rules (profile_id, weekday, is_available) values (test.id('Z1'), extract(dow from current_date + 30)::smallint, false);
select test.as('P');
select test.ok('H22 acht uur klus plus twee uur blokkade haalt de grens', (select not is_available from network_availability(test.id('Z1'), current_date, current_date + 40) where day = current_date + 10) and (select is_available from network_availability(test.id('Z1'), current_date, current_date + 40) where day = current_date + 11));
select test.ok('H23 een blokkade zonder uren is de hele dag', (select bool_and(not is_available) from network_availability(test.id('Z1'), current_date + 35, current_date + 36)));
select test.ok('H24 een vaste regel maakt die dag van de week bezet', (select not is_available from network_availability(test.id('Z1'), current_date, current_date + 40) where day = current_date + 30) and (select not is_available from network_availability(test.id('Z1'), current_date, current_date + 40) where day = current_date + 23) and (select is_available from network_availability(test.id('Z1'), current_date, current_date + 40) where day = current_date + 31));
select test.ok('H25 de planner leest de blokkade, de regel en de reden niet', (select count(*) from availability_blocks) = 0 and (select count(*) from availability_rules) = 0);
select test.ok('H26 meer dan een jaar tegelijk geeft niets', (select count(*) from network_availability(test.id('Z1'), current_date, current_date + 400)) = 0);
select test.svc($$update inquiry_responses set valid_until = current_date - 1 where id = test.id('resp1')$$);
select test.as('X');
select test.ok('H27 na de termijn is de toegezegde dag weer vrij', (select is_available from network_availability(test.id('Z1'), current_date, current_date + 40) where day = current_date + 20));
select test.as('L');
select test.ok('H28 leider van een ander project krijgt geen beschikbaarheid', (select count(*) from network_availability(test.id('Z1'), current_date, current_date + 40)) = 0);
select test.as('E');
select test.ok('H29 medewerker krijgt geen beschikbaarheid', (select count(*) from network_availability(test.id('Z1'), current_date, current_date + 40)) = 0);
select test.as('Z2');
select test.ok('H30 een andere zzp''er krijgt geen beschikbaarheid', (select count(*) from network_availability(test.id('Z1'), current_date, current_date + 40)) = 0);

-- 3.1 de eigen maand (F5) en de lijst voor het netwerk (E10, E14). Z1 houdt dag 20 even vast voor P.
select test.svc($$update inquiry_responses set valid_until = current_date + 3 where id = test.id('resp1')$$);
select test.as('Z1');
create temp table n256 as select * from my_availability(current_date, current_date + 40);
select test.ok('N256 de zzp''er ziet zijn eigen maand: de klus met het bedrijf, zijn blokkade, de vaste regel en wat hij vasthoudt',
  (select count(*) from n256) = 41
  and (select cardinality(jobs) = 1 and blocked and not is_available from n256 where day = current_date + 10)
  and (select blocked and cardinality(jobs) = 0 from n256 where day = current_date + 35)
  and (select rule from n256 where day = current_date + 30)
  and (select jsonb_array_length(held) = 1 and (held -> 0 ->> 'until')::date = current_date + 3 and held -> 0 ? 'orgName' from n256 where day = current_date + 20)
  and (select not blocked and not rule and cardinality(jobs) = 0 and held = '[]' and is_available from n256 where day = current_date + 15));
select test.ok('N257 de eigen maand zegt per dag hetzelfde als het netwerk',
  not exists (select 1 from n256 m join network_availability(test.id('Z1'), current_date, current_date + 40) na using (day)
               where m.is_available is distinct from na.is_available));
select test.as('P');
select test.ok('N258 een ander leest met my_availability alleen zijn eigen lege maand, niets van de zzp''er',
  not exists (select 1 from my_availability(current_date, current_date + 40)
               where cardinality(jobs) > 0 or blocked or rule or held <> '[]'));
select test.as('X');
create temp table n259 as select * from connection_availability(array[test.id('cX1'), test.id('cA1')], current_date, current_date + 40);
select test.ok('N259 de lijst geeft voor een eigen relatie hetzelfde als de losse functie, en niets voor de relatie van een ander bedrijf',
  (select count(*) from n259 where connection_id = test.id('cX1')) = 41
  and not exists (select 1 from n259 where connection_id = test.id('cA1'))
  and not exists (select 1 from n259 m join network_availability(test.id('Z1'), current_date, current_date + 40) na using (day)
                   where m.connection_id = test.id('cX1') and m.is_available is distinct from na.is_available));
select test.ok('N260 de lijst geeft alleen de relatie, de dag en ja of nee: geen reden en geen uren',
  pg_get_function_result('connection_availability(uuid[],date,date)'::regprocedure) = 'TABLE(connection_id uuid, day date, is_available boolean)'
  and pg_get_function_result('my_availability(date,date)'::regprocedure) not like '%reason%');
select test.ok('N261 meer dan vijfhonderd relaties of meer dan een jaar geeft niets',
  (select count(*) from connection_availability(array_fill(test.id('cX1'), array[501]), current_date, current_date + 1)) = 0
  and (select count(*) from connection_availability(array[test.id('cX1')], current_date, current_date + 400)) = 0
  and (select count(*) from my_availability(current_date, current_date + 400)) = 0);
-- 3.2 de agenda (G1). Z1 houdt dag 20 en 21 nog vast voor A (hierboven), en heeft twee blokkades.
select test.as('Z1');
create temp table n263 as select agenda_items(test.id('Z1org'), current_date, current_date + 60) as a;
select test.ok('N263 de zzp''er ziet zijn klus met het bedrijf, wat hij vasthoudt tot wanneer, en zijn blokkades',
  (select a ->> 'viewer' from n263) = 'worker'
  and exists (select 1 from n263, jsonb_array_elements(a -> 'jobs') j
               where (j ->> 'id')::uuid = test.id('bk1') and j ->> 'orgName' = 'Bedrijf A bv' and j ->> 'projectName' = 'Festival'
                 and not (j ->> 'pending')::boolean)
  and exists (select 1 from n263, jsonb_array_elements(a -> 'held') h
               where h ->> 'orgName' = 'Bedrijf A bv' and (h ->> 'until')::date = current_date + 3
                 and h -> 'days' = jsonb_build_array(current_date + 20, current_date + 21))
  and (select jsonb_array_length(a -> 'blocks') from n263) = 2
  and (select jsonb_array_length(a -> 'projects') from n263) = 0);
select test.ok('N264 in de agenda staat geen prijs, geen notitie van een blokkade en geen uren',
  (select a::text not like '%rate%' and a::text not like '%cents%' and a::text not like '%Tandarts%' and a::text not like '%hours%' from n263));
select test.as('P');
create temp table n265 as select agenda_items(test.id('A'), current_date, current_date + 60) as a;
select test.ok('N265 de planner ziet de projecten van zijn bedrijf met wie erop staat, en geen klussen van een ander',
  (select a ->> 'viewer' from n265) = 'manager'
  and exists (select 1 from n265, jsonb_array_elements(a -> 'projects') x
               where (x ->> 'id')::uuid = test.id('pr1') and x -> 'people' ? 'Z1 Test')
  and exists (select 1 from n265, jsonb_array_elements(a -> 'projects') x where (x ->> 'id')::uuid = test.id('pr2'))
  and (select jsonb_array_length(a -> 'jobs') from n265) = 0
  and (select jsonb_array_length(a -> 'held') + jsonb_array_length(a -> 'blocks') from n265) = 0);
select test.as('L');
select test.ok('N266 de projectleider ziet alleen zijn eigen project',
  (select array_agg((x ->> 'id')::uuid) from jsonb_array_elements(agenda_items(test.id('A'), current_date, current_date + 60) -> 'projects') x)
    = array[test.id('pr2')]);
select test.as('E');
select test.ok('N267 een medewerker ziet geen projecten, alleen de dagen waarop hij zelf op een project staat',
  (select a ->> 'viewer' = 'member' and jsonb_array_length(a -> 'projects') = 0 and jsonb_array_length(a -> 'jobs') = 0
     from (select agenda_items(test.id('A'), current_date, current_date + 60) as a) s));
select test.as('X');
select test.ok('N268 wie geen lid is krijgt niets, en een ander bedrijf ziet het project niet',
  agenda_items(test.id('A'), current_date, current_date + 60) is null
  and not exists (select 1 from jsonb_array_elements(agenda_items(test.id('Xorg'), current_date, current_date + 60) -> 'projects') x
                   where (x ->> 'id')::uuid = test.id('pr1'))
  and agenda_items(test.id('Xorg'), current_date, current_date + 401) is null
  and agenda_items(test.id('Xorg'), current_date + 1, current_date) is null);
set role anon;
select test.ok('N269 zonder sessie geen agenda', test.throws($$select agenda_items(gen_random_uuid(), current_date, current_date + 1)$$));
set role authenticated;
set role anon;
select test.ok('N262 zonder sessie geen van beide',
  test.throws($$select count(*) from my_availability(current_date, current_date + 1)$$)
  and test.throws($$select count(*) from connection_availability(array[gen_random_uuid()], current_date, current_date + 1)$$));
set role authenticated;
select test.svc($$update inquiry_responses set valid_until = current_date - 1 where id = test.id('resp1')$$);

-- ------------------------------------------------------------------ I. de nieuwe tabellen
select test.as('O');
select test.svc($$insert into pilot_applications (name, email, party_kind, hires_per_year) values ('Jan', 'jan@test.nl', 'company', '6-20')$$);
select test.svc($$insert into newsletter_subscriptions (email) values ('Lezer@test.nl')$$);
select test.ok('I01 geen client leest aanmeldingen, de nieuwsbrief of tokens', (select count(*) from pilot_applications) = 0 and (select count(*) from newsletter_subscriptions) = 0 and (select count(*) from access_tokens) = 0);
select test.ok('I02 geen client schrijft een aanmelding of een inschrijving', test.throws($$insert into pilot_applications (name, email, party_kind) values ('x', 'x@x.nl', 'company')$$) and test.throws($$insert into newsletter_subscriptions (email) values ('x@x.nl')$$));
select test.ok('I03 een adres staat een keer op de lijst, hoofdletters maken niet uit', test.throws($$select test.svc('insert into newsletter_subscriptions (email) values (''lezer@TEST.nl'')')$$));
select test.ok('I04 afmelden voor zonder te bevestigen kan niet', test.throws($$select test.svc('update newsletter_subscriptions set unsubscribed_at = now()')$$));
select test.ok('I05 een zzp''er geeft geen aantal ingehuurde mensen op', test.throws($$select test.svc('insert into pilot_applications (name, email, party_kind, hires_per_year) values (''a'', ''a@a.nl'', ''sole_trader'', ''1-5'')')$$));
select test.ok('I06 de link om af te melden verloopt niet, een uitnodiging wel', not test.throws($$select test.svc('insert into access_tokens (purpose, token_hash) values (''newsletter_unsubscribe'', ''h1'')')$$) and test.throws($$select test.svc('insert into access_tokens (purpose, token_hash) values (''org_invite'', ''h2'')')$$));
reset role; set role anon;
select test.ok('I07 zonder sessie geen aanmeldingen lezen of schrijven', (select count(*) from pilot_applications) = 0 and test.throws($$insert into pilot_applications (name, email, party_kind) values ('x', 'x@x.nl', 'company')$$));
select test.ok('I07b geen client leest of schrijft een vraag via Contact', (select count(*) from contact_messages) = 0 and test.throws($$insert into contact_messages (name, email, message) values ('x', 'x@x.nl', 'vraag')$$));
reset role; set role authenticated;

-- meekijken
select test.as('Z1');
select test.put('g1', grant_support_access());
select test.ok('I08 langer dan een week toestemming geven kan niet', test.throws($$select grant_support_access(null, 8)$$));
select test.ok('I09 toestemming rechtstreeks schrijven kan niet', test.throws($$insert into support_access_grants (profile_id, valid_until) values (test.id('Z1'), now() + interval '1 day')$$));
select test.svc($$insert into support_access_log (grant_id, opened_by, subject_table, subject_id) values (test.id('g1'), 'Pascal', 'bookings', test.id('bk1'))$$);
select test.ok('I10 de persoon ziet zijn toestemming en wat wij openden', (select count(*) from support_access_grants) = 1 and (select count(*) from support_access_log) = 1);
select test.as('P');
select test.ok('I11 een planner geeft geen toestemming namens het bedrijf', test.throws($$select grant_support_access(test.id('A'))$$));
select test.as('O');
select test.put('g2', grant_support_access(test.id('A'), 3, 'Uitvraag werkt niet'));
select test.ok('I12 de eigenaar ziet alleen de toestemming van zijn bedrijf', (select count(*) from support_access_grants) = 1 and (select count(*) from support_access_log) = 0);
select test.as('X');
select test.ok('I13 een ander ziet geen toestemming en trekt hem niet in', (select count(*) from support_access_grants) = 0 and test.throws($$select revoke_support_access(test.id('g1'))$$));
select test.as('Z1');
select test.ok('I14 intrekken kan', not test.throws($$select revoke_support_access(test.id('g1'))$$));
select test.ok('I14b een tweede keer intrekken kan niet', test.throws($$select revoke_support_access(test.id('g1'))$$));

-- verwijderen en eigenaarschap
select test.ok('I15 een lopende klus houdt het verwijderen tegen', deletion_blockers() @> '{running_job}');
select test.as('O');
select test.ok('I16 de eigenaar moet eerst overdragen of opzeggen', deletion_blockers() @> '{company_owner,open_hiring}');
select test.as('E');
select test.ok('I17 een medewerker zonder klus kan weg', deletion_blockers() = '{}');
select test.ok('I18 een datum zonder verzoek kan niet', test.throws($$select test.svc('update profiles set deletion_due_at = now() where id = test.id(''E'')')$$));
select test.svc($$update profiles set deletion_requested_at = now(), deletion_due_at = now() + make_interval(days => setting_int('account_deletion_grace_days')) where id = test.id('E')$$);
select test.ok('I19 de bedenktijd is veertien dagen', (select deletion_due_at::date from profiles) = current_date + 14);
select test.ok('I20 Toch niet kan', not test.throws($$select cancel_account_deletion()$$));
select test.ok('I20a daarna staat er geen verzoek en geen datum meer', (select deletion_requested_at is null and deletion_due_at is null from profiles));
select test.ok('I20b zonder verzoek valt er niets terug te draaien', test.throws($$select cancel_account_deletion()$$));
select test.ok('I21 een tweede eigenaar kan niet', test.throws($$select test.svc('update org_members set role = ''owner'' where profile_id = test.id(''P'')')$$));
select test.as('O');
select transfer_ownership(test.id('A'), test.id('P'));
select test.ok('I22 na overdragen is de oude eigenaar planner', (select role from org_members where profile_id = test.id('O')) = 'planner' and (select role from org_members where profile_id = test.id('P')) = 'owner');
select test.as('P');
select transfer_ownership(test.id('A'), test.id('O'));

-- ------------------------------------------------------------------ J. opzeggen
select test.as('O');
select test.svc($$update org_entitlements set is_active = false where org_id = test.id('A')$$);
select test.ok('J01 na opzeggen blijft alles leesbaar', (select count(*) from projects) = 2 and (select count(*) from bookings) = 2 and (select count(*) from dossiers) = 2 and (select count(*) from standing_agreements) = 1);
select test.ok('J02 na opzeggen geen nieuw project', test.throws($$select create_project(test.id('A'), 'x', current_date, current_date)$$));
select test.as('P');
select test.ok('J03 na opzeggen geen nieuwe klus en geen uitvraag', (select code = 'cannot_hire' from save_booking_draft(test.id('pr1'), null, null, 'a@b.nl', null, '{}', current_date + 10, current_date + 12)) and test.throws($$insert into inquiries (org_id, created_by) values (test.id('A'), test.id('P'))$$));
select test.svc($$update org_entitlements set is_active = true, valid_until = current_date - 1 where org_id = test.id('A')$$);
select test.as('O');
select test.ok('J04 een verlopen pilot werkt als opzeggen', test.throws($$select create_project(test.id('A'), 'x', current_date, current_date)$$) and (select count(*) from projects) = 2);

-- ------------------------------------------------------------------ K. audit
select test.ok('K01 de eigenaar leest de audit van zijn bedrijf', (select count(*) from audit_log) > 20);
select test.ok('K02 elke regel heeft een mens als actor', (select count(*) from audit_log where actor_id is null) = 0);
select test.ok('K03 het delen van het paspoort staat erin', (select count(*) from audit_log where table_name = 'connections' and action = 'update' and (after ->> 'shares_passport')::boolean) = 1);
select test.ok('K04 de later toegevoegde eis staat erin', (select count(*) from audit_log where table_name = 'project_role_certificates' and action = 'insert' and after ->> 'type_key' = 'forklift') = 1);
select test.ok('K05 het antwoord van de zzp''er op de uitvraag staat in de audit van het bedrijf', (select count(*) from audit_log where table_name = 'inquiry_responses') >= 1);
select test.as('E');
select test.ok('K06 medewerker leest geen audit', (select count(*) from audit_log) = 0);
select test.as('Z2');
select test.ok('K07 de zzp''er zonder eigen inhuur leest geen audit', (select count(*) from audit_log) = 0);
select test.as('X');
select test.ok('K08 buitenstaander leest niets uit de audit van A', (select count(*) from audit_log where org_id = test.id('A')) = 0);
select test.ok('K09 de audit is niet te schrijven', test.throws($$insert into audit_log (table_name, record_id, action) values ('x', gen_random_uuid(), 'insert')$$) and test.affected($$delete from audit_log$$) = 0);

-- ------------------------------------------------------------------ L. de nieuwsbrief (0009)
-- Een functie en de controle van wat ze deed staan in twee aparte opdrachten: binnen een opdracht ziet
-- een controle de wijziging van de functie nog niet.
reset role;
create table test.answers (nr serial primary key, answer text);
create function test.say(a text) returns void language sql as $$ insert into test.answers (answer) values (a) $$;
create function test.last() returns text language sql stable as $$ select answer from test.answers order by nr desc limit 1 $$;
select test.ok('L01 aanmelden vraagt om de mail met de link', newsletter_subscribe('Lotte@Example.nl', 'blog', 'h-confirm-1'));
select test.ok('L02 zonder bevestiging staat het adres niet op de lijst', (select confirmed_at is null and unsubscribed_at is null and email = 'lotte@example.nl' from newsletter_subscriptions where lower(email) = 'lotte@example.nl'));
select test.ok('L03 de link geldt zeven dagen', (select expires_at::date from access_tokens where token_hash = 'h-confirm-1') = current_date + 7);
select test.ok('L04 opnieuw aanmelden vraagt om een nieuwe link', newsletter_subscribe('lotte@example.nl', 'post', 'h-confirm-2'));
select test.ok('L04a de oude link vervalt, en het adres staat er een keer', (select revoked_at is not null from access_tokens where token_hash = 'h-confirm-1') and (select count(*) from newsletter_subscriptions where lower(email) = 'lotte@example.nl') = 1);
select test.ok('L05 de oude link bevestigt niet', newsletter_confirm('h-confirm-1', '203.0.113.7') = 'token_revoked');
select test.ok('L06 een onbekende link bevestigt niet', newsletter_confirm('h-bestaat-niet', '203.0.113.7') = 'token_invalid');
select test.ok('L06a na twee mislukte links staat het adres nog niet op de lijst', (select confirmed_at is null from newsletter_subscriptions where email = 'lotte@example.nl'));
select test.ok('L07 de klik op de goede link lukt', newsletter_confirm('h-confirm-2', '203.0.113.7') = 'ok');
select test.ok('L07a pas daarna staat het adres op de lijst, met het moment en het adres', (select confirmed_at is not null and confirmed_ip = '203.0.113.7'::inet from newsletter_subscriptions where email = 'lotte@example.nl'));
select test.ok('L08 een tweede klik zegt weer dat het gelukt is', newsletter_confirm('h-confirm-2', '203.0.113.7') = 'ok');
select test.ok('L09 wie al op de lijst staat, krijgt geen nieuwe mail', not newsletter_subscribe('lotte@example.nl', 'blog', 'h-confirm-3'));
select test.ok('L09a en er komt geen nieuwe link', not exists (select 1 from access_tokens where token_hash = 'h-confirm-3'));
insert into access_tokens (purpose, token_hash, subject_id, email) select 'newsletter_unsubscribe', 'h-off-1', id, email from newsletter_subscriptions where email = 'lotte@example.nl';
select test.ok('L10 een link om af te melden bevestigt niet', newsletter_confirm('h-off-1', '203.0.113.7') = 'token_invalid');
select test.ok('L10a en dat telt als mislukte poging', (select failed_attempts from access_tokens where token_hash = 'h-off-1') = 1);
select test.ok('L11 afmelden kan met een klik', newsletter_unsubscribe('h-off-1') = 'ok');
select test.ok('L11a daarna staat het adres niet meer op de lijst', (select unsubscribed_at is not null from newsletter_subscriptions where email = 'lotte@example.nl'));
select test.ok('L12 een tweede klik op afmelden zegt hetzelfde', newsletter_unsubscribe('h-off-1') = 'ok');
select test.ok('L13 een link om te bevestigen meldt niet af', newsletter_unsubscribe('h-confirm-2') = 'token_invalid');
select test.ok('L14 na afmelden opnieuw aanmelden vraagt om een nieuwe link', newsletter_subscribe('lotte@example.nl', 'blog', 'h-confirm-4'));
select test.ok('L14a en het adres begint opnieuw, nog niet op de lijst', (select confirmed_at is null and unsubscribed_at is null from newsletter_subscriptions where email = 'lotte@example.nl'));
update access_tokens set expires_at = now() - interval '1 minute' where token_hash = 'h-confirm-4';
select test.ok('L15 een verlopen link bevestigt niet', newsletter_confirm('h-confirm-4', '203.0.113.7') = 'token_expired');
select test.ok('L15a en het adres staat nog niet op de lijst', (select confirmed_at is null from newsletter_subscriptions where email = 'lotte@example.nl'));
select test.ok('L15b een gebruikte link van een eerdere aanmelding bevestigt niet opnieuw', newsletter_confirm('h-confirm-2', '203.0.113.7') = 'token_used');
select newsletter_subscribe('sanne@example.nl', 'blog', 'h-confirm-5');
select test.say(newsletter_unsubscribe('h-confirm-5')) from generate_series(1, 5);
select test.ok('L16 na vijf mislukte pogingen is een link ingetrokken', (select revoked_at is not null and failed_attempts = 5 from access_tokens where token_hash = 'h-confirm-5'));
select test.ok('L16a daarna bevestigt hij ook niet meer', newsletter_confirm('h-confirm-5', '203.0.113.7') = 'token_revoked');
set role anon;
select test.ok('L17 een bezoeker roept de functies niet zelf aan', test.throws($$select newsletter_subscribe('a@b.nl', 'blog', 'x')$$) and test.throws($$select newsletter_confirm('h-confirm-2', null)$$) and test.throws($$select newsletter_unsubscribe('h-off-1')$$));
select test.ok('L18 een bezoeker leest de lijst niet', (select count(*) from newsletter_subscriptions) = 0);
reset role; set role authenticated;
select test.ok('L19 een ingelogde gebruiker ook niet', test.throws($$select newsletter_confirm('h-confirm-2', null)$$) and (select count(*) from newsletter_subscriptions) = 0);

-- ------------------------------------------------------------------ M. de bewaartermijnen
reset role;
insert into contact_messages (name, email, message, created_at) values ('Oud', 'oud@example.nl', 'Een oude vraag', now() - interval '366 days'), ('Nieuw', 'nieuw@example.nl', 'Een nieuwe vraag', now() - interval '364 days');
insert into mail_log (kind, to_email, status, created_at) values ('test.old', 'oud@example.nl', 'sent', now() - interval '91 days'), ('test.new', 'nieuw@example.nl', 'sent', now() - interval '89 days');
insert into rate_limits (key_hash, action, window_start) values ('h-oud', 'test', now() - interval '2 days'), ('h-nieuw', 'test', now());
insert into page_views (path, device, viewed_at) values ('/oud', 'desktop', now() - interval '396 days'), ('/nieuw', 'mobile', now() - interval '394 days');
insert into client_errors (reference, message, occurred_at) values ('OUD00001', 'oud', now() - interval '91 days'), ('NIEUW001', 'nieuw', now() - interval '89 days');
select test.say(purge_expired()::text);
select test.ok('M01 een vraag van meer dan een jaar geleden is weg, een jongere niet', not exists (select 1 from contact_messages where email = 'oud@example.nl') and exists (select 1 from contact_messages where email = 'nieuw@example.nl'));
select test.ok('M02 een regel van mail_log van meer dan negentig dagen is weg, een jongere niet', not exists (select 1 from mail_log where kind = 'test.old') and exists (select 1 from mail_log where kind = 'test.new'));
select test.ok('M03 een telling van eergisteren is weg, die van nu niet', not exists (select 1 from rate_limits where key_hash = 'h-oud') and exists (select 1 from rate_limits where key_hash = 'h-nieuw'));
select test.ok('M04 een aanmelding voor de pilot van meer dan een jaar is weg', not exists (select 1 from pilot_applications where created_at < now() - interval '365 days'));
select test.ok('M06 een telling van meer dan dertien maanden is weg, een jongere niet', not exists (select 1 from page_views where path = '/oud') and exists (select 1 from page_views where path = '/nieuw'));
select test.ok('M07 page_views weigert een pad met een hoofdletter of een vraagteken, en een onbekend apparaat', test.throws($$insert into page_views (path, device) values ('/Blog?x=1', 'desktop')$$) and test.throws($$insert into page_views (path, device) values ('/blog', 'tv')$$));
select test.ok('M10 een fout van meer dan negentig dagen is weg, een jongere niet', not exists (select 1 from client_errors where reference = 'OUD00001') and exists (select 1 from client_errors where reference = 'NIEUW001'));
select test.ok('M11 client_errors weigert een echt adres met een vraagteken, een lang bericht en een vreemd kenmerk', test.throws($$insert into client_errors (reference, message, route) values ('ABCD1234', 'x', '/link/x?token=abc')$$) and test.throws($$insert into client_errors (reference, message) values ('ABCD1234', repeat('x', 301))$$) and test.throws($$insert into client_errors (reference, message) values ('abc', 'x')$$));
set role authenticated;
select test.ok('M05 een ingelogde gebruiker ruimt niets op', test.throws($$select purge_expired()$$));
select test.ok('M08 een ingelogde gebruiker leest en schrijft page_views niet', (select count(*) from page_views) = 0 and test.throws($$insert into page_views (path, device) values ('/x', 'desktop')$$));
select test.ok('M12 een ingelogde gebruiker leest en schrijft client_errors niet', (select count(*) from client_errors) = 0 and test.throws($$insert into client_errors (reference, message) values ('ABCD1234', 'x')$$));
reset role; set role anon;
select test.ok('M09 een bezoeker leest en schrijft page_views niet', (select count(*) from page_views) = 0 and test.throws($$insert into page_views (path, device) values ('/x', 'desktop')$$));
select test.ok('M13 een bezoeker leest en schrijft client_errors niet', (select count(*) from client_errors) = 0 and test.throws($$insert into client_errors (reference, message) values ('ABCD1234', 'x')$$));

reset role;

-- ------------------------------------------------------------------ registreren (stap 0.5, migratie 0013)
insert into test.ids select k, gen_random_uuid() from unnest(array['R1','R2','R3','R4','R5']) k;
insert into auth.users (id, email) select id, lower(key) || '@registreer.nl' from test.ids where key in ('R1','R2','R3','R4','R5');
insert into access_tokens (purpose, token_hash, email, expires_at) values
  ('pilot_invite', 'hash-pilot-1', 'r1@registreer.nl', now() + interval '14 days'),
  ('pilot_invite', 'hash-pilot-oud', 'r3@registreer.nl', now() - interval '1 day'),
  ('newsletter_confirm', 'hash-nieuwsbrief', 'r3@registreer.nl', now() + interval '7 days');
create temp table reg_result (k text, code text, org uuid);
insert into reg_result select 'R1', r.code, r.org_id from register_account(test.id('R1'), 'R1@registreer.nl', 'Mark', 'de Wit', 'company', 'De Wit Producties', 'NL', 'kvk', '12345678', null, null, 'events', 'hash-pilot-1', '{"terms":"pilot 0.1","privacy":"pilot 0.4","dpa":"pilot 0.1","pilot":"pilot 0.1"}', '192.0.2.1') r;
select test.ok('N01 een uitgenodigd bedrijf: profiel, bedrijf, eigenaar, de kern voor de pilot en vier akkoorden met versie',
  (select code from reg_result where k = 'R1') = 'ok'
  and exists (select 1 from profiles where id = test.id('R1') and email = 'r1@registreer.nl')
  and exists (select 1 from organizations o join reg_result r on r.org = o.id where r.k = 'R1' and o.kind = 'company' and o.can_host_projects and o.sector_key = 'events')
  and exists (select 1 from org_members m join reg_result r on r.org = m.org_id where r.k = 'R1' and m.profile_id = test.id('R1') and m.role = 'owner')
  and exists (select 1 from org_entitlements e join reg_result r on r.org = e.org_id where r.k = 'R1' and e.module_key = 'core' and e.source = 'pilot' and e.valid_until = date '2027-09-30')
  and (select count(*) from legal_acceptances where profile_id = test.id('R1') and version like 'pilot %' and ip_address = '192.0.2.1') = 4
  and (select count(*) from legal_acceptances a join reg_result r on r.org = a.org_id where r.k = 'R1' and a.document_key in ('dpa', 'pilot')) = 2
  and (select used_at is not null from access_tokens where token_hash = 'hash-pilot-1'));
select test.ok('N02 dezelfde uitnodiging een tweede keer maakt niets',
  (select code from register_account(test.id('R2'), 'r1@registreer.nl', 'Ander', 'Iemand', 'company', 'Tweede', 'NL', 'kvk', '87654321', null, null, 'events', 'hash-pilot-1', '{"terms":"pilot 0.1","privacy":"pilot 0.4","dpa":"pilot 0.1","pilot":"pilot 0.1"}', null)) = 'token_used'
  and not exists (select 1 from profiles where id = test.id('R2')));
select test.ok('N03 een verlopen uitnodiging, en een token voor iets anders, openen niets',
  (select code from register_account(test.id('R3'), 'r3@registreer.nl', 'R', 'Drie', 'company', 'Drie', 'NL', 'kvk', '11112222', null, null, 'events', 'hash-pilot-oud', '{"terms":"pilot 0.1","privacy":"pilot 0.4","dpa":"pilot 0.1","pilot":"pilot 0.1"}', null)) = 'token_expired'
  and (select code from register_account(test.id('R3'), 'r3@registreer.nl', 'R', 'Drie', 'company', 'Drie', 'NL', 'kvk', '11112222', null, null, 'events', 'hash-nieuwsbrief', '{"terms":"pilot 0.1","privacy":"pilot 0.4","dpa":"pilot 0.1","pilot":"pilot 0.1"}', null)) = 'token_invalid'
  and not exists (select 1 from profiles where id = test.id('R3')));
insert into access_tokens (purpose, token_hash, email, expires_at) values ('pilot_invite', 'hash-pilot-4', 'r4@registreer.nl', now() + interval '14 days');
select test.ok('N04 een uitnodiging voor een ander adres opent niets',
  (select code from register_account(test.id('R2'), 'iemand@anders.nl', 'A', 'B', 'company', 'C', 'NL', 'kvk', '12121212', null, null, 'events', 'hash-pilot-4', '{"terms":"pilot 0.1","privacy":"pilot 0.4","dpa":"pilot 0.1","pilot":"pilot 0.1"}', null)) = 'invite_email');
select test.ok('N05 mislukt het halverwege, dan blijft er niets staan en blijft de uitnodiging geldig',
  test.throws($$select register_account(test.id('R4'), 'r4@registreer.nl', 'R', 'Vier', 'company', 'Vier', 'BE', 'kvk', '12345678', null, null, 'events', 'hash-pilot-4', '{"terms":"pilot 0.1","privacy":"pilot 0.4","dpa":"pilot 0.1","pilot":"pilot 0.1"}', null)$$)
  and not exists (select 1 from profiles where id = test.id('R4'))
  and not exists (select 1 from organizations where name = 'Vier')
  and (select used_at is null from access_tokens where token_hash = 'hash-pilot-4'));
insert into reg_result select 'R5', r.code, r.org_id from register_account(test.id('R5'), 'r5@registreer.nl', 'R', 'Vijf', 'sole_trader', 'Vijf Licht', 'DE', 'ust_id', 'DE123456789', null, null, 'events', null, '{"terms":"pilot 0.1","privacy":"pilot 0.4"}', null) r;
select test.ok('N06 een zzp-er zonder uitnodiging: geen recht nodig, twee akkoorden, geen verwerkersovereenkomst',
  (select code from reg_result where k = 'R5') = 'ok'
  and not exists (select 1 from org_entitlements e join org_members m on m.org_id = e.org_id where m.profile_id = test.id('R5'))
  and (select count(*) from legal_acceptances where profile_id = test.id('R5')) = 2
  and exists (select 1 from organizations o join org_members m on m.org_id = o.id where m.profile_id = test.id('R5') and o.kind = 'sole_trader' and not o.can_host_projects));
select test.ok('N09 account_email_taken kent een adres met een account, ook met hoofdletters, en niet een ander', account_email_taken(' R1@Registreer.nl ') and not account_email_taken('niemand@registreer.nl'));
set role authenticated;
select test.ok('N07 een ingelogde gebruiker roept register_account en pilot_invite_check niet aan',
  test.throws($$select register_account(gen_random_uuid(), 'x@x.nl', 'X', 'X', 'company', 'X', 'NL', 'kvk', '1', null, null, 'events', null, '{}', null)$$)
  and test.throws($$select pilot_invite_check('hash-pilot-4')$$) and test.throws($$select account_email_taken('r1@registreer.nl')$$));
reset role; set role anon;
select test.ok('N08 een bezoeker roept register_account en pilot_invite_check niet aan',
  test.throws($$select register_account(gen_random_uuid(), 'x@x.nl', 'X', 'X', 'company', 'X', 'NL', 'kvk', '1', null, null, 'events', null, '{}', null)$$)
  and test.throws($$select pilot_invite_check('hash-pilot-4')$$) and test.throws($$select account_email_taken('r1@registreer.nl')$$));
reset role;
-- 0014: the name of the owner, for I2.
select test.as('E');
select test.ok('N10 een medewerker leest de naam van de eigenaar van zijn eigen bedrijf, en die van een ander bedrijf niet',
  org_owner_name(test.id('A')) = (select first_name || ' ' || last_name from profiles where id = test.id('O'))
  and org_owner_name(test.id('Xorg')) is null);
reset role; set role anon;
select test.ok('N11 een bezoeker leest de naam van een eigenaar niet', test.throws($$select org_owner_name('00000000-0000-0000-0000-000000000000')$$));
reset role;
-- 0015: invitations (D1). The functions are for the edge functions alone. Each action is its own
-- statement, so the check after it sees what it changed.
insert into test.ids values ('NW', gen_random_uuid());
insert into auth.users (id, email) values (test.id('NW'), 'nieuw@test.nl');
create table test.r (k text primary key, v jsonb);
insert into test.r select 'n12a', to_jsonb(create_org_invite(test.id('O'), test.id('A'), ' Nieuw@Test.nl ', 'planner', 'hash-org-1'));
insert into test.r select 'n12b', to_jsonb(create_org_invite(test.id('P'), test.id('A'), 'ander@test.nl', 'employee', 'hash-org-x1'));
insert into test.r select 'n12c', to_jsonb(create_org_invite(test.id('O'), test.id('A'), 'ander@test.nl', 'owner', 'hash-org-x2'));
insert into test.r select 'n12d', to_jsonb(create_org_invite(test.id('O'), test.id('A'), 'e@test.nl', 'employee', 'hash-org-x3'));
select test.ok('N12 alleen de eigenaar nodigt uit, nooit als eigenaar, en niet wie al lid is',
  (select v ->> 'code' from test.r where k = 'n12a') = 'ok' and (select v ->> 'code' from test.r where k = 'n12b') = 'not_found'
  and (select v ->> 'code' from test.r where k = 'n12c') = 'invalid_input' and (select v ->> 'code' from test.r where k = 'n12d') = 'conflict'
  and (select expires_at::date = current_date + 14 and email = 'nieuw@test.nl' and payload ->> 'role' = 'planner' from access_tokens where token_hash = 'hash-org-1')
  and (select count(*) from access_tokens where token_hash like 'hash-org-x%') = 0);
select test.ok('N13 de pagina krijgt de uitnodiging: soort, rol, bedrijf, wie uitnodigt, en of er een account is',
  (select v ->> 'code' = 'ok' and v ->> 'purpose' = 'org_invite' and v ->> 'role' = 'planner' and v ->> 'email' = 'nieuw@test.nl'
          and v ->> 'orgName' is not null and v ->> 'inviterName' = (select first_name || ' ' || last_name from profiles where id = test.id('O'))
          and (v ->> 'hasAccount')::boolean
     from invite_view('hash-org-1') v));
insert into access_tokens (purpose, token_hash, email, expires_at) values ('newsletter_confirm', 'hash-nl-x', 'nieuw@test.nl', now() + interval '1 day');
insert into test.r select 'n14a', invite_view('hash-nl-x');
insert into test.r select 'n14b', to_jsonb(accept_org_invite('hash-nl-x', test.id('NW'), 'Nieuw', 'Lid'));
insert into test.r select 'n14c', decline_org_invite('hash-nl-x');
insert into test.r select 'n14d', to_jsonb(failed_attempts) from access_tokens where token_hash = 'hash-nl-x';
insert into test.r select 'n14e', invite_view('hash-nl-x');
insert into test.r select 'n14f', invite_view('hash-nl-x');
select test.ok('N14 een token voor een ander doel opent niets, telt als poging, en is na vijf pogingen ingetrokken',
  (select bool_and(v ->> 'code' = 'token_invalid') from test.r where k in ('n14a', 'n14b', 'n14c', 'n14e', 'n14f'))
  and (select v from test.r where k = 'n14d') = '3'
  and (select failed_attempts = 5 and revoked_at is not null from access_tokens where token_hash = 'hash-nl-x')
  and invite_view('onbekend') ->> 'code' = 'token_invalid');
insert into test.r select 'n15a', to_jsonb(accept_org_invite('hash-org-1', test.id('Z2'), null, null));
insert into test.r select 'n15b', to_jsonb(accept_org_invite('hash-org-1', test.id('NW'), ' ', null));
insert into test.r select 'n15c', to_jsonb(accept_org_invite('hash-org-1', test.id('NW'), 'Nieuw', 'Lid'));
insert into test.r select 'n15d', to_jsonb(accept_org_invite('hash-org-1', test.id('NW'), 'Nieuw', 'Lid'));
select test.ok('N15 accepteren: alleen het account van de uitnodiging, met een naam, dan lid met de rol en het token verbruikt',
  (select v ->> 'code' from test.r where k = 'n15a') = 'wrong_account' and (select v ->> 'code' from test.r where k = 'n15b') = 'invalid_input'
  and (select v ->> 'code' = 'ok' and (v ->> 'member_org')::uuid = test.id('A') from test.r where k = 'n15c')
  and exists (select 1 from org_members where org_id = test.id('A') and profile_id = test.id('NW') and role = 'planner' and is_active and joined_at is not null)
  and exists (select 1 from profiles where id = test.id('NW') and email = 'nieuw@test.nl')
  and (select v ->> 'code' from test.r where k = 'n15d') = 'token_used'
  and invite_view('hash-org-1') ->> 'usedAt' is not null);
insert into test.r select 'n16a', to_jsonb(create_org_invite(test.id('O'), test.id('A'), 'twee@test.nl', 'employee', 'hash-org-2a'));
insert into test.r select 'n16b', to_jsonb(create_org_invite(test.id('O'), test.id('A'), 'twee@test.nl', 'employee', 'hash-org-2b'));
select test.ok('N16 een nieuwe uitnodiging voor hetzelfde adres trekt de vorige in',
  invite_view('hash-org-2a') ->> 'code' = 'token_revoked' and invite_view('hash-org-2b') ->> 'code' = 'ok'
  and not (invite_view('hash-org-2b') ->> 'hasAccount')::boolean);
insert into test.r select 'n17', decline_org_invite('hash-org-2b');
select test.ok('N17 Dit is niet voor mij trekt de uitnodiging in en geeft de eigenaar een melding',
  (select v ->> 'ownerEmail' from test.r where k = 'n17') = 'O@test.nl'
  and invite_view('hash-org-2b') ->> 'code' = 'token_revoked'
  and exists (select 1 from notifications where profile_id = test.id('O') and kind = 'member_declined'));
insert into access_tokens (purpose, token_hash, org_id, email, payload, expires_at, created_by)
values ('org_invite', 'hash-org-3', test.id('A'), 'drie@test.nl', '{"role":"employee"}', now() - interval '1 day', test.id('O'));
insert into test.r select 'n18a', request_new_invite('hash-org-3');
insert into test.r select 'n18b', request_new_invite('hash-org-3');
insert into test.r select 'n18c', request_new_invite('hash-org-2b');
select test.ok('N18 een verlopen uitnodiging noemt wie hem stuurde, en een nieuwe link vragen geeft een melding, een keer',
  invite_view('hash-org-3') ->> 'code' = 'token_expired' and invite_view('hash-org-3') ->> 'inviterName' is not null
  and (select (v ->> 'sent')::boolean from test.r where k = 'n18a') and not (select (v ->> 'sent')::boolean from test.r where k = 'n18b')
  and (select v ->> 'code' from test.r where k = 'n18c') = 'token_revoked'
  and (select count(*) from notifications where kind = 'link_requested') = 1);
insert into pilot_applications (name, email, party_kind) values ('Pilot Zeven', 'pilot7@test.nl', 'company');
insert into test.r select 'n19a', to_jsonb(create_pilot_invite(' Pilot7@Test.nl', 'hash-pilot-7'));
insert into test.r select 'n19b', to_jsonb(accept_org_invite('hash-pilot-7', test.id('NW'), 'Nieuw', 'Lid'));
select test.ok('N19 een uitnodiging voor de pilot zet de aanmelding op uitgenodigd, en opent geen lidmaatschap',
  exists (select 1 from pilot_applications where email = 'pilot7@test.nl' and state = 'invited'
            and invite_token_id = (select (v ->> 'token_id')::uuid from test.r where k = 'n19a'))
  and invite_view('hash-pilot-7') ->> 'purpose' = 'pilot_invite' and (pilot_invite_check('hash-pilot-7')).code = 'ok'
  and (select v ->> 'code' from test.r where k = 'n19b') = 'token_invalid');
insert into access_tokens (purpose, token_hash, org_id, email, payload, expires_at, used_at, created_by)
values ('org_invite', 'hash-org-oud', test.id('A'), 'oud@test.nl', '{"role":"employee"}', now() - interval '120 days', now() - interval '91 days', test.id('O'));
select purge_expired();
select test.ok('N22 de nachtelijke opruiming haalt een uitnodiging negentig dagen na gebruik weg, een jongere niet',
  not exists (select 1 from access_tokens where token_hash = 'hash-org-oud') and exists (select 1 from access_tokens where token_hash = 'hash-org-1'));
set role authenticated;
select test.ok('N20 een ingelogde gebruiker roept de functies van de uitnodigingen niet aan',
  test.throws($$select invite_view('hash-org-1')$$) and test.throws($$select create_org_invite(gen_random_uuid(), gen_random_uuid(), 'x@x.nl', 'employee', 'h')$$)
  and test.throws($$select accept_org_invite('hash-org-1', gen_random_uuid(), 'X', 'X')$$) and test.throws($$select decline_org_invite('h')$$)
  and test.throws($$select request_new_invite('h')$$) and test.throws($$select create_pilot_invite('x@x.nl', 'h')$$));
reset role; set role anon;
select test.ok('N21 een bezoeker roept de functies van de uitnodigingen niet aan',
  test.throws($$select invite_view('hash-org-1')$$) and test.throws($$select accept_org_invite('hash-org-1', gen_random_uuid(), 'X', 'X')$$)
  and test.throws($$select decline_org_invite('h')$$) and test.throws($$select invite_token('h')$$));
reset role;
-- 0016: the account (H1).
update auth.users set email = 'Nieuw.Adres@Test.nl' where id = test.id('NW');
select test.ok('N23 een bevestigde wijziging van het adres komt in profiles, in kleine letters',
  (select email from profiles where id = test.id('NW')) = 'nieuw.adres@test.nl');
update auth.users set email_change = 'ander@test.nl', email_change_token_new = 'abc', email_change_sent_at = now() where id in (test.id('NW'), test.id('O'));
insert into auth.one_time_tokens (user_id, token_type, token_hash) values (test.id('NW'), 'email_change_token_new', 'abc'), (test.id('O'), 'email_change_token_new', 'def');
select test.as('NW');
select cancel_email_change();
reset role;
select test.ok('N24 Wijziging annuleren wist alleen de eigen wijziging die loopt',
  (select email_change = '' and email_change_token_new = '' and email_change_sent_at is null from auth.users where id = test.id('NW'))
  and (select email_change = 'ander@test.nl' from auth.users where id = test.id('O'))
  and not exists (select 1 from auth.one_time_tokens where user_id = test.id('NW'))
  and exists (select 1 from auth.one_time_tokens where user_id = test.id('O')));
set role anon;
select test.ok('N25 een bezoeker annuleert niets', test.throws($$select cancel_email_change()$$));
reset role;
reset role;
-- 0017: the organization (H2).
select test.as('O');
set role authenticated;
select test.ok('N26 de eigenaar wijzigt naam, handelsnaam, contact en wie tekent zelf',
  test.affected($$update organizations set trade_name = 'A Licht', business_email = 'info@a.nl', signer_name = 'Olga', signer_title = 'Directeur' where id = test.id('A')$$) = 1);
select test.ok('N27 de eigenaar wijzigt het land, het nummer en de controle niet zelf',
  test.throws($$update organizations set country_code = 'BE' where id = test.id('A')$$)
  and test.throws($$update organizations set registration_number = '87654321' where id = test.id('A')$$)
  and test.throws($$update organizations set registration_verified_at = now() where id = test.id('A')$$)
  and test.throws($$update organizations set registration_checked_at = null where id = test.id('A')$$));
select test.ok('N28 een ingelogde gebruiker roept de functies van het nummer niet aan',
  test.throws($$select registration_update(test.id('O'), test.id('A'), 'BE', 'kbo', '0123456789', null, null)$$)
  and test.throws($$select registration_verified(test.id('A'), '12345678')$$));
reset role;
select test.as('P');
set role authenticated;
select test.ok('N29 een planner wijzigt de gegevens van de onderneming niet',
  test.affected($$update organizations set trade_name = 'Planner' where id = test.id('A')$$) = 0);
reset role;
select test.ok('N30 een planner kan het land niet wijzigen via de functie',
  registration_update(test.id('P'), test.id('A'), 'BE', 'kbo', '0123456789', null, null) = 'not_found');
select test.ok('N31 het soort nummer moet bij het land passen',
  registration_update(test.id('O'), test.id('A'), 'BE', 'kvk', '0123456789', null, null) = 'invalid_input');
update organizations set registration_verified_at = now(), registration_checked_at = now() where id = test.id('A');
create temp table update_be as select registration_update(test.id('O'), test.id('A'), 'BE', 'kbo', '0123456789', null, null) as code;
select test.ok('N32 een nieuw land met zijn nummer, en de controle begint opnieuw',
  (select code from update_be) = 'ok'
  and (select country_code = 'BE' and registration_kind = 'kbo' and registration_verified_at is null and registration_checked_at is null
         from organizations where id = test.id('A')));
select test.ok('N33 een buitenlands nummer wordt niet gecontroleerd',
  (select code from registration_check_start(test.id('O'), test.id('A'))) = 'foreign');
select registration_update(test.id('O'), test.id('A'), 'NL', 'kvk', '12345678', null, null);
create temp table check_one as select * from registration_check_start(test.id('O'), test.id('A'));
create temp table check_two as select * from registration_check_start(test.id('O'), test.id('A'));
select test.ok('N34 controleren kan een keer per dag',
  (select code = 'ok' and number = '12345678' from check_one) and (select code from check_two) = 'daily');
create temp table verified_wrong as select registration_verified(test.id('A'), '99999999') as at;
create temp table verified_right as select registration_verified(test.id('A'), '12345678') as at;
select test.ok('N35 gecontroleerd geldt alleen voor het nummer dat werd nagekeken',
  (select at is null from verified_wrong) and (select at is not null from verified_right)
  and (select registration_verified_at is not null from organizations where id = test.id('A')));
reset role;
-- 0018: the team (H3). There is always exactly one owner.
update auth.users set last_sign_in_at = now() where id = test.id('P');
select test.as('O');
set role authenticated;
select test.ok('N36 de eigenaar leest zijn team met namen en laatst ingelogd',
  (select count(*) from team_members(test.id('A'))) >= 4
  and (select last_sign_in_at is not null from team_members(test.id('A')) where profile_id = test.id('P')));
select test.ok('N37 de eigenaar wijzigt een rol en toegang niet meer met een losse update',
  test.throws($$update org_members set role = 'employee' where profile_id = test.id('E')$$)
  and test.throws($$update org_members set is_active = false where profile_id = test.id('E')$$));
create temp table team_r1 as select set_member_role(test.id('A'), test.id('E'), 'planner') r;
create temp table team_r2 as select set_member_role(test.id('A'), test.id('P'), 'owner') r;
create temp table team_r3 as select set_member_role(test.id('A'), test.id('O'), 'planner') r;
create temp table team_r4 as select remove_member(test.id('A'), test.id('O')) r;
reset role;
select test.ok('N38 een rol wijzigen geldt meteen en de collega krijgt een melding',
  (select r from team_r1) = 'ok' and (select role from org_members where org_id = test.id('A') and profile_id = test.id('E')) = 'planner'
  and exists (select 1 from notifications where profile_id = test.id('E') and kind = 'member_role_changed'));
select test.ok('N39 niemand wordt eigenaar met een rolwijziging, en de eigenaar wijzigt of verwijdert zichzelf niet',
  (select r from team_r2) = 'invalid_input' and (select r from team_r3) = 'not_found' and (select r from team_r4) = 'not_found'
  and (select count(*) from org_members where org_id = test.id('A') and role = 'owner' and is_active) = 1);
select test.as('P');
set role authenticated;
select test.ok('N40 een planner leest het team niet via de functie en wijzigt niets',
  (select count(*) from team_members(test.id('A'))) = 0
  and set_member_role(test.id('A'), test.id('E'), 'employee') = 'not_found'
  and remove_member(test.id('A'), test.id('E')) = 'not_found');
reset role;
select test.as('O');
set role authenticated;
create temp table team_r5 as select remove_member(test.id('A'), test.id('E')) r;
reset role;
select test.ok('N41 toegang intrekken: de collega is geen actief lid meer',
  (select r from team_r5) = 'ok' and not (select is_active from org_members where org_id = test.id('A') and profile_id = test.id('E')));
update org_members set is_active = true, role = 'employee' where org_id = test.id('A') and profile_id = test.id('E');
select test.as('O');
set role authenticated;
select transfer_ownership(test.id('A'), test.id('P'));
reset role;
select test.ok('N42 na overdragen is er precies een eigenaar, en de oude eigenaar is planner',
  (select count(*) from org_members where org_id = test.id('A') and role = 'owner' and is_active) = 1
  and (select role from org_members where org_id = test.id('A') and profile_id = test.id('P')) = 'owner'
  and (select role from org_members where org_id = test.id('A') and profile_id = test.id('O')) = 'planner');
select test.as('P');
set role authenticated;
select transfer_ownership(test.id('A'), test.id('O'));
reset role;
set role anon;
select test.ok('N43 een bezoeker roept de functies van het team niet aan',
  test.throws($$select team_members(gen_random_uuid())$$) and test.throws($$select set_member_role(gen_random_uuid(), gen_random_uuid(), 'planner')$$)
  and test.throws($$select transfer_ownership(gen_random_uuid(), gen_random_uuid())$$));
reset role;
-- 0019: Zelf mensen inhuren (H4).
select test.as('Z2');
set role authenticated;
select test.ok('N44 de browser zet inhuren niet zelf aan, en legt geen akkoord vast',
  test.throws($$select enable_hiring(test.id('Z2org'))$$)
  and test.throws($$select hiring_enable(test.id('Z2'), test.id('Z2org'), 'pilot 0.1', null)$$));
reset role;
create temp table hire_r0 as select hiring_enable(test.id('Z2'), test.id('Z2org'), 'pilot 0.1', '192.0.2.1') r;
select test.ok('N45 aanzetten legt het akkoord met de verwerkersovereenkomst vast en zet inhuren aan, in een keer',
  (select r from hire_r0) = 'ok'
  and (select can_host_projects from organizations where id = test.id('Z2org'))
  and exists (select 1 from legal_acceptances where profile_id = test.id('Z2') and org_id = test.id('Z2org') and document_key = 'dpa' and version = 'pilot 0.1'));
select test.ok('N46 alleen de eigenaar van een eenmanszaak, en niet zonder versie',
  hiring_enable(test.id('O'), test.id('A'), 'pilot 0.1', null) = 'not_found'
  and hiring_enable(test.id('P'), test.id('Z2org'), 'pilot 0.1', null) = 'not_found'
  and hiring_enable(test.id('Z1'), test.id('Z1org'), ' ', null) = 'invalid_input');
select test.svc($$update bookings set hiring_org_id = test.id('Z2org'), ends_on = current_date + 5, starts_on = current_date where id = (select id from bookings where state in ('sent', 'accepted') and id <> test.id('bk1') order by id limit 1)$$);
select test.as('Z2');
set role authenticated;
create temp table hire_r1 as select disable_hiring(test.id('Z2org')) r;
reset role;
select test.svc($$update bookings set starts_on = current_date - 3, ends_on = current_date - 1 where hiring_org_id = test.id('Z2org')$$);
select test.as('Z2');
set role authenticated;
create temp table hire_r2 as select disable_hiring(test.id('Z2org')) r;
create temp table hire_r3 as select disable_hiring(test.id('A')) r;
reset role;
select test.ok('N47 uitzetten kan niet zolang er een klus loopt waar hij opdrachtgever is, daarna wel',
  (select r from hire_r1) = 'conflict' and (select r from hire_r2) = 'ok' and (select r from hire_r3) = 'not_found'
  and not (select can_host_projects from organizations where id = test.id('Z2org')));
select test.svc($$insert into kordis_admins (profile_id) values (test.id('O'))$$);
select test.as('O');
select set_config('request.jwt.claim.aal', 'aal2', false);
set role authenticated;
create temp table admin_r0 as select is_kordis_admin() r;
reset role;
select set_config('request.jwt.claim.aal', '', false);
select test.as('P');
set role authenticated;
create temp table admin_r1 as select is_kordis_admin() r;
select test.ok('N48 alleen een beheerder van Kordis is beheerder, en niemand leest de lijst vanuit de browser',
  (select r from admin_r0) and not (select r from admin_r1)
  and test.throws($$select * from kordis_admins$$)
  and test.throws($$insert into kordis_admins (profile_id) values (test.id('P'))$$));
reset role;
set role anon;
select test.ok('N49 een bezoeker vraagt het niet', test.throws($$select is_kordis_admin()$$));
reset role;
-- B.2: the admin with the code, and every action in the log.
select test.svc($$insert into contact_messages (name, email, message) values ('Mila', 'mila@test.nl', 'Een vraag')$$);
-- The ids before the role changes: no policy lets a client read these tables.
create temp table adm_ids as select (select id from pilot_applications where email = 'jan@test.nl') app, (select id from contact_messages where email = 'mila@test.nl') msg;
grant select on adm_ids to authenticated;
select test.as('O');
set role authenticated;
create temp table adm_s0 as select admin_step() r;
create temp table adm_i0 as select count(*) n from admin_inbox(false);
create temp table adm_c0 as select admin_set_message((select msg from adm_ids), 'answered') r;
reset role;
select test.svc($$insert into auth.mfa_factors (user_id, factor_type, status) values (test.id('O'), 'totp', 'verified')$$);
set role authenticated;
create temp table adm_s1 as select admin_step() r;
reset role;
select test.as('P');
set role authenticated;
create temp table adm_s2 as select admin_step() r;
reset role;
select test.ok('N50 de schil weet de stap: geen beheerder, koppelen, de code',
  (select r from adm_s2) = 'none' and (select r from adm_s0) = 'enroll' and (select r from adm_s1) = 'verify');
select test.ok('N51 zonder de code geeft het beheer niets en wijzigt het niets',
  (select n from adm_i0) = 0 and (select r from adm_c0) = 'not_found'
  and (select state from contact_messages where email = 'mila@test.nl') = 'new');
select test.as('O');
select set_config('request.jwt.claim.aal', 'aal2', false);
set role authenticated;
create temp table adm_s3 as select admin_step() r;
create temp table adm_i1 as select count(*) n from admin_inbox(true) where email in ('jan@test.nl', 'mila@test.nl');
create temp table adm_a1 as select admin_set_application((select app from adm_ids), 'contacted', 'Gebeld') r;
create temp table adm_a2 as select admin_set_application((select app from adm_ids), 'invited', null) r;
create temp table adm_m1 as select admin_set_message((select msg from adm_ids), 'answered') r;
create temp table adm_cu as select count(*) n from admin_customers('Bedrijf');
create temp table adm_cd as select admin_customer(test.id('A')) j;
reset role;
select test.ok('N52 met de code ziet de beheerder de aanmeldingen en de vragen bij elkaar',
  (select r from adm_s3) = 'ok' and (select n from adm_i1) = 2);
select test.ok('N53 afhandelen: benaderd met een notitie, beantwoord; uitgenodigd alleen via de uitnodiging',
  (select r from adm_a1) = 'ok' and (select r from adm_a2) = 'invalid_input' and (select r from adm_m1) = 'ok'
  and (select state || '/' || handled_note from pilot_applications where email = 'jan@test.nl') = 'contacted/Gebeld'
  and (select state from contact_messages where email = 'mila@test.nl') = 'answered');
select test.ok('N54 een klant: de modules en de gebruikers, geen inhoud van dossiers',
  (select n from adm_cu) >= 1 and (select j ? 'members' and j ? 'entitlements' and not j ? 'dossiers' from adm_cd));
create temp table adm_inv as select * from admin_pilot_invite(test.id('O'), 'jan@test.nl', 'hash-b2-invite');
create temp table adm_inv2 as select * from admin_pilot_invite(test.id('P'), 'x@test.nl', 'hash-b2-other');
select test.ok('N55 elke actie staat in het logboek, met de beheerder als wie het deed',
  (select count(*) from audit_log where actor_id = test.id('O') and org_id is null
     and action in ('admin_state', 'admin_view', 'admin_invite')) = 5
  and (select state from pilot_applications where email = 'jan@test.nl') = 'invited'
  and (select token_id from adm_inv2) is null
  and not exists (select 1 from access_tokens where token_hash = 'hash-b2-other'));
select test.as('P');
select set_config('request.jwt.claim.aal', '', false);
set role authenticated;
select test.ok('N56 een klant leest het logboek van het beheer niet',
  not exists (select 1 from audit_log where action like 'admin_%'));
reset role;
select set_config('request.jwt.claim.aal', '', false);
-- B.3: the counts of the dashboard match the database and name no person.
delete from page_views;
insert into page_views (viewed_at, path, referrer_host, entry, device, cta) values
  (now() - interval '1 hour', '/', 'google.com', true, 'mobile', null),
  (now() - interval '1 hour', '/prijzen', null, false, 'mobile', null),
  (now() - interval '2 days', '/', null, true, 'desktop', null),
  (now() - interval '2 days', '/blog/twijfel', 'linkedin.com', true, 'desktop', null),
  (now() - interval '2 days', '/', null, false, 'desktop', 'home-hero'),
  (now() - interval '40 days', '/', null, true, 'desktop', null),
  (now() - interval '100 days', '/', null, true, 'desktop', null);
select test.as('O');
select set_config('request.jwt.claim.aal', 'aal2', false);
set role authenticated;
create temp table vis_t as select admin_visits('totals', 30) j;
create temp table vis_d as select admin_visits('days', 7) j;
create temp table vis_p as select admin_visits('pages', 30) j;
create temp table vis_r as select admin_visits('referrers', 30) j;
create temp table vis_v as select admin_visits('devices', 30) j;
create temp table vis_c as select admin_visits('cta', 30) j;
create temp table vis_bad as select admin_visits('totals', 12) j;
reset role;
select set_config('request.jwt.claim.aal', '', false);
set role authenticated;
create temp table vis_no as select admin_visits('totals', 30) j;
reset role;
select test.ok('N57 de cijfers kloppen met de telling in de database',
  (select (j->>'views')::int = (select count(*) from page_views where viewed_at > now() - interval '30 days' and cta is null) from vis_t)
  and (select (j->>'views')::int = 4 and (j->>'visits')::int = 3 and (j->>'views_before')::int = 1 and (j->>'visits_before')::int = 1 from vis_t)
  and (select jsonb_array_length(j) = 7 and (select sum((d->>'views')::int) from jsonb_array_elements(j) d) = 4 from vis_d)
  and (select bool_and(d->>'day' ~ '^\d{4}-\d{2}-\d{2}$') from vis_d, jsonb_array_elements(vis_d.j) d)
  and (select j->0->>'path' = '/' and (j->0->>'views')::int = 2 and (j->0->>'share')::numeric = 50.0 from vis_p)
  and (select jsonb_array_length(j) = 3 from vis_r)
  and (select (j->>'mobile')::int = 2 and (j->>'desktop')::int = 2 from vis_v)
  and (select j->0->>'place' = 'home-hero' and (j->0->>'clicks')::int = 1 from vis_c));
select test.ok('N58 geen enkele rij noemt een persoon, en zonder de code of met een andere periode komt er niets',
  not exists (select 1 from vis_t, vis_d, vis_p, vis_r, vis_v, vis_c
               where (vis_t.j::text || vis_d.j::text || vis_p.j::text || vis_r.j::text || vis_v.j::text || vis_c.j::text) ~ '(@|"name"|"email"|"id")')
  and (select j from vis_bad) is null and (select j from vis_no) is null);
-- B.4: only the service role asks whether someone is the admin, and only the admin is.
select test.ok('N59 alleen de functie vraagt of iemand de beheerder is, en alleen de beheerder is het',
  kordis_admin_check(test.id('O')) and not kordis_admin_check(test.id('P')));
select test.as('O');
set role authenticated;
select test.ok('N60 vanuit de browser kan niemand kordis_admin_check aanroepen',
  test.throws($$select kordis_admin_check(auth.uid())$$));
reset role;
-- B.7: an error is found by its reference, and no row names a person.
delete from client_errors;
insert into client_errors (occurred_at, reference, message, stack, route, release, browser, device) values
  (now() - interval '1 hour', 'K7Q2M9XA', 'Not a day: [email]', 'at formatDay (LineChart.tsx:12)', '/beheer/bezoek', 'abc123', 'chrome', 'desktop'),
  (now() - interval '2 hours', 'H4R8T2WC', 'Not a day: [email]', null, '/beheer/bezoek', 'abc123', 'safari', 'mobile'),
  (now() - interval '3 days', 'P3V6N8LD', 'Failed to fetch', null, '/start', 'abc123', 'firefox', 'desktop'),
  (now() - interval '20 days', 'Z9X4C7BM', 'Failed to fetch', null, '/start', 'abc122', 'edge', 'desktop');
insert into client_errors (occurred_at, reference, message, route)
  select now() - interval '30 days' - make_interval(mins => g), 'AAAA' || lpad(g::text, 4, '0'), 'Oud', '/'
    from generate_series(1, 50) g;
select test.as('O');
select set_config('request.jwt.claim.aal', 'aal2', false);
set role authenticated;
create temp table err_find as select admin_errors('find', null, ' k7q2 m9xa ') j;
create temp table err_none as select admin_errors('find', null, 'QQQQQQQQ') j;
create temp table err_l1 as select admin_errors('latest') j;
create temp table err_l2 as select admin_errors('latest', (select (j->'rows'->49->>'occurred_at')::timestamptz from err_l1)) j;
create temp table err_f7 as select admin_errors('frequent', null, null, 7) j;
create temp table err_f30 as select admin_errors('frequent', null, null, 30) j;
create temp table err_bad as select admin_errors('frequent', null, null, 12) j;
reset role;
select set_config('request.jwt.claim.aal', '', false);
set role authenticated;
create temp table err_no as select admin_errors('latest') j;
reset role;
select test.as('P');
select set_config('request.jwt.claim.aal', 'aal2', false);
set role authenticated;
create temp table err_other as select admin_errors('find', null, 'K7Q2M9XA') j;
reset role;
select set_config('request.jwt.claim.aal', '', false);
select test.ok('N61 met het kenmerk uit I1 is de fout te vinden, ook met kleine letters en spaties',
  (select jsonb_array_length(j) = 1 and j->0->>'reference' = 'K7Q2M9XA' and j->0->>'stack' like 'at formatDay%' from err_find)
  and (select j = '[]'::jsonb from err_none)
  and (select jsonb_array_length(j->'rows') = 50 and (j->>'more')::boolean and j->'rows'->0->>'reference' = 'K7Q2M9XA' from err_l1)
  and (select jsonb_array_length(j->'rows') = 4 and not (j->>'more')::boolean from err_l2)
  and (select jsonb_array_length(j) = 2 and j->0->>'message' = 'Not a day: [email]' and (j->0->>'count')::int = 2 from err_f7)
  and (select (j->1->>'count')::int = 2 from err_f30));
select test.ok('N62 geen rij noemt een persoon, en zonder de code of als klant komt er niets',
  (select array_agg(k order by k) from err_find, jsonb_object_keys(err_find.j->0) k)
    = array['browser','device','message','occurred_at','reference','release','route','stack']
  and not exists (select 1 from err_l1, err_f7 where (err_l1.j::text || err_f7.j::text) ~ '("user|"email"|"name"|"org|@)')
  and (select j from err_bad) is null and (select j from err_no) is null and (select j from err_other) is null);
-- B.8: an unsubscribed address is not on the list, the admin subscribes nobody, and old rows go.
delete from access_tokens where purpose like 'newsletter%';
delete from newsletter_subscriptions;
select test.svc($$insert into newsletter_subscriptions (email, source, requested_at, confirmed_at, unsubscribed_at) values
  ('lid@test.nl', 'blog', now() - interval '5 days', now() - interval '5 days', null),
  ('ander.lid@test.nl', 'post', now() - interval '3 days', now() - interval '3 days', null),
  ('wacht@test.nl', 'blog', now() - interval '2 days', null, null),
  ('weg@test.nl', 'account', now() - interval '20 days', now() - interval '20 days', now() - interval '1 day'),
  ('lang.weg@test.nl', 'blog', now() - interval '90 days', now() - interval '90 days', now() - interval '31 days'),
  ('nooit@test.nl', 'blog', now() - interval '31 days', null, null)$$);
select test.svc($$insert into access_tokens (purpose, token_hash, subject_id, email, expires_at)
  select 'newsletter_confirm', 'hash-b8-' || email, id, email, now() - interval '1 day' from newsletter_subscriptions where email = 'nooit@test.nl'$$);
select test.as('O');
select set_config('request.jwt.claim.aal', 'aal2', false);
set role authenticated;
create temp table nl_sub as select admin_newsletter('subscribed') j;
create temp table nl_pen as select admin_newsletter('pending') j;
create temp table nl_off as select admin_newsletter('unsubscribed') j;
create temp table nl_find as select admin_newsletter('subscribed', null, ' ANDER ') j;
create temp table nl_count as select admin_newsletter_counts() j;
create temp table nl_write as select
  test.throws($$insert into newsletter_subscriptions (email) values ('nieuw@test.nl')$$)
  and test.affected($$update newsletter_subscriptions set confirmed_at = now()$$) = 0
  and test.affected($$delete from newsletter_subscriptions$$) = 0
  and test.throws($$select newsletter_subscribe('nieuw@test.nl', 'blog', 'hash-b8-x')$$) ok;
reset role;
select set_config('request.jwt.claim.aal', '', false);
set role authenticated;
create temp table nl_no as select admin_newsletter('subscribed') j, admin_newsletter_counts() c;
reset role;
select test.ok('N63 een afgemeld adres staat niet bij de ingeschrevenen, en elk tabblad klopt',
  (select array_agg(r->>'email' order by r->>'email') = array['ander.lid@test.nl', 'lid@test.nl'] from nl_sub, jsonb_array_elements(nl_sub.j->'rows') r)
  and (select jsonb_array_length(j->'rows') = 2 from nl_pen)
  and (select array_agg(r->>'email' order by r->>'email') = array['lang.weg@test.nl', 'weg@test.nl'] from nl_off, jsonb_array_elements(nl_off.j->'rows') r)
  and (select jsonb_array_length(j->'rows') = 1 and j->'rows'->0->>'email' = 'ander.lid@test.nl' from nl_find)
  and (select (j->>'subscribed')::int = 2 and (j->>'pending')::int = 2 and (j->>'unsubscribed')::int = 2 from nl_count));
select test.ok('N64 het beheer kan niemand inschrijven, en zonder de code komt er niets',
  (select ok from nl_write) and (select j is null and c is null from nl_no)
  and (select count(*) = 6 from newsletter_subscriptions));
select test.svc($$select purge_expired()$$);
select test.ok('N65 een afgemeld of nooit bevestigd adres gaat na dertig dagen weg, met zijn tokens',
  (select array_agg(email order by email) = array['ander.lid@test.nl', 'lid@test.nl', 'wacht@test.nl', 'weg@test.nl'] from newsletter_subscriptions)
  and not exists (select 1 from access_tokens where token_hash = 'hash-b8-nooit@test.nl'));
-- B.9: the last admin cannot go, nobody removes himself, and every change is in the log.
delete from kordis_admins where profile_id <> test.id('O');
select test.as('O');
select set_config('request.jwt.claim.aal', 'aal2', false);
set role authenticated;
create temp table adm_b9 as select
  admin_add_admin('nobody@test.nl') no_account,
  admin_add_admin(' P@TEST.nl ') added,
  admin_add_admin('p@test.nl') already,
  admin_remove_admin(test.id('O')) self;
create temp table adm_b9_list as select * from admin_admins();
create temp table adm_b9_rm as select admin_remove_admin(test.id('P')) removed;
reset role;
-- P alone left is not possible here; make P the only other admin to test the last one.
select test.svc($$insert into kordis_admins (profile_id) values (test.id('P'))$$);
select test.svc($$delete from kordis_admins where profile_id = test.id('O')$$);
select test.as('P');
set role authenticated;
create temp table adm_b9_last as select admin_remove_admin(test.id('O')) gone_already, admin_remove_admin(test.id('P')) self_last;
reset role;
select test.svc($$insert into kordis_admins (profile_id) values (test.id('O'))$$);
select test.svc($$delete from kordis_admins where profile_id = test.id('P')$$);
select test.as('O');
set role authenticated;
create temp table adm_b9_one as select admin_remove_admin(test.id('O')) only_self;
reset role;
select set_config('request.jwt.claim.aal', '', false);
set role authenticated;
create temp table adm_b9_nocode as select admin_add_admin('p@test.nl') add_nocode, (select count(*) from admin_admins()) list_nocode;
reset role;
select test.as('P');
select set_config('request.jwt.claim.aal', 'aal2', false);
set role authenticated;
create temp table adm_b9_client as select admin_add_admin('p@test.nl') add_client, admin_remove_admin(test.id('O')) rm_client, (select count(*) from admin_admins()) list_client;
reset role;
select set_config('request.jwt.claim.aal', '', false);
select test.ok('N66 toevoegen kan alleen een bestaand account, een keer, en jezelf weghalen kan niet',
  (select no_account = 'no_account' and added = 'ok' and already = 'already' and self = 'self' from adm_b9)
  and (select count(*) = 2 and bool_or(is_self and profile_id = test.id('O')) and bool_or(not is_self and profile_id = test.id('P')) from adm_b9_list)
  and (select removed = 'ok' from adm_b9_rm));
select test.ok('N67 de laatste beheerder kan niet weg',
  (select gone_already = 'not_found' and self_last = 'self' from adm_b9_last)
  and (select only_self = 'self' from adm_b9_one)
  and exists (select 1 from kordis_admins where profile_id = test.id('O')));
select test.ok('N68 elke wijziging staat in het logboek, met wie het deed, en zonder de code of als klant lukt niets',
  (select count(*) = 1 from audit_log where action = 'admin_add_admin' and record_id = test.id('P') and actor_id = test.id('O'))
  and (select count(*) = 1 from audit_log where action = 'admin_remove_admin' and record_id = test.id('P') and actor_id = test.id('O') and before ? 'added_at')
  and (select add_nocode = 'not_found' and list_nocode = 0 from adm_b9_nocode)
  and (select add_client = 'not_found' and rm_client = 'not_found' and list_client = 0 from adm_b9_client)
  and (select count(*) = 1 from kordis_admins));
-- B.10: a value outside its bounds is refused, a retention period is locked, and every change is in the log.
select test.as('O');
select set_config('request.jwt.claim.aal', 'aal2', false);
set role authenticated;
create temp table set_b10 as select
  admin_set_setting('booking_response_days', 0) low,
  admin_set_setting('booking_response_days', 31) high,
  admin_set_setting('retention_days_contact', 30) locked,
  admin_set_setting('nope', 3) unknown,
  admin_set_setting('booking_response_days', 7) changed,
  admin_set_setting('booking_response_days', 7) same,
  (select count(*) from admin_settings()) listed,
  (select count(*) filter (where editable) from admin_settings()) editable;
create temp table set_b10_direct as select test.affected($$update app_settings set value = '9' where key = 'booking_response_days'$$) n;
reset role;
select set_config('request.jwt.claim.aal', '', false);
set role authenticated;
create temp table set_b10_nocode as select admin_set_setting('booking_response_days', 9) r, (select count(*) from admin_settings()) n;
reset role;
select test.as('P');
select set_config('request.jwt.claim.aal', 'aal2', false);
set role authenticated;
create temp table set_b10_client as select admin_set_setting('booking_response_days', 9) r, (select count(*) from admin_settings()) n;
reset role;
select set_config('request.jwt.claim.aal', '', false);
select test.ok('N69 een waarde buiten de grenzen of een bewaartermijn wordt geweigerd',
  (select low = 'out_of_range' and high = 'out_of_range' and locked = 'locked' and unknown = 'not_found' from set_b10)
  and (select listed = 19 and editable = 12 from set_b10)
  and (select (value #>> '{}')::integer = 365 from app_settings where key = 'retention_days_contact'));
select test.ok('N70 elke wijziging staat in het logboek met de oude en de nieuwe waarde',
  (select changed = 'ok' and same = 'ok' from set_b10)
  and setting_int('booking_response_days') = 7
  and (select jsonb_typeof(value) = 'number' from app_settings where key = 'booking_response_days')
  and (select count(*) = 1 from audit_log where action = 'admin_set_setting' and actor_id = test.id('O')
         and before = '{"key": "booking_response_days", "value": 5}'::jsonb and after = '{"key": "booking_response_days", "value": 7}'::jsonb));
select test.ok('N71 vanuit de browser wijzigt niemand een instelling rechtstreeks, en zonder de code of als klant lukt niets',
  (select n = 0 from set_b10_direct)
  and (select r = 'not_found' and n = 0 from set_b10_nocode) and (select r = 'not_found' and n = 0 from set_b10_client)
  and setting_int('booking_response_days') = 7);
select test.svc($$update app_settings set value = '5' where key = 'booking_response_days'$$);
-- B.5: own names with Anders, linking them to a kind in all three tables, and adding a kind.
select test.svc($$insert into profile_certificates (profile_id, type_key, custom_name, file_path) values
  (test.id('Z1'), 'other', 'Hoogwerker IPAF', test.id('Z1')::text || '/ipaf'),
  (test.id('Z2'), 'other', ' hoogwerker ipaf ', test.id('Z2')::text || '/ipaf'),
  (test.id('Z1'), 'other', 'Duikbrevet', test.id('Z1')::text || '/duik')$$);
select test.svc($$insert into work_role_certificates (work_role_id, type_key, custom_name) values
  (test.id('wr2'), 'other', 'Hoogwerker IPAF'), (test.id('wr2'), 'forklift', null)$$);
select test.svc($$insert into work_role_certificates (work_role_id, type_key, custom_name) values (test.id('wr2'), 'other', 'Heftruck-pas')$$);
select test.svc($$insert into project_role_certificates (project_role_id, type_key, custom_name) values (test.id('r1'), 'other', 'HOOGWERKER IPAF')$$);
select test.as('O');
select set_config('request.jwt.claim.aal', 'aal2', false);
set role authenticated;
create temp table b5_names as select * from admin_custom_certificate_names();
create temp table b5_before as select (select count(*) from admin_certificate_types()) types;
create temp table b5 as select
  admin_link_custom_name('Heftruck-pas', 'forklift') link_dup,
  admin_link_custom_name('Duikbrevet', 'other') link_other,
  admin_add_certificate_type('Hoogwerker IPAF 3a/3b', 'height', 60::smallint, 'hoogwerker ipaf') added,
  admin_add_certificate_type('heftruck', 'equipment', null, null) dup_name,
  admin_add_certificate_type('', 'equipment', null, null) empty_name,
  admin_add_certificate_type('Zweefvliegen', 'sky', null, null) bad_group;
create temp table b5_after as select (select count(*) from admin_certificate_types()) types,
  (select count(*) from admin_custom_certificate_names()) names;
reset role;
select set_config('request.jwt.claim.aal', '', false);
select test.as('P');
select set_config('request.jwt.claim.aal', 'aal2', false);
set role authenticated;
create temp table b5_client as select admin_link_custom_name('Duikbrevet', 'bhv') link, admin_add_certificate_type('Iets', 'other', null, null) added,
  (select count(*) from admin_custom_certificate_names()) names, (select count(*) from admin_certificate_types()) types;
reset role;
select set_config('request.jwt.claim.aal', '', false);
select test.ok('N77 de eigen namen worden geteld, op hoofdletters en spaties na samen',
  (select chosen = 4 and people = 2 and name = 'Hoogwerker IPAF' from b5_names where lower(name) = 'hoogwerker ipaf')
  and (select chosen = 1 from b5_names where name = 'Duikbrevet') and (select count(*) = 3 from b5_names));
select test.ok('N78 een nieuw soort met een gekoppelde naam: alle drie de tabellen omgezet, het bestand blijft, een dubbele eis vervalt',
  (select added = 'hoogwerker_ipaf_3a_3b' and link_dup = 'ok' and link_other = 'not_found' and dup_name = 'exists' and empty_name = 'invalid' and bad_group = 'invalid' from b5)
  and (select types = (select types from b5_before) + 1 and names = 1 from b5_after)
  and (select count(*) = 2 from profile_certificates where type_key = 'hoogwerker_ipaf_3a_3b' and custom_name is null and file_path like '%/ipaf')
  and (select count(*) = 1 from project_role_certificates where type_key = 'hoogwerker_ipaf_3a_3b')
  and (select count(*) = 1 from work_role_certificates where work_role_id = test.id('wr2') and type_key = 'forklift')
  and (select count(*) = 0 from work_role_certificates where custom_name = 'Heftruck-pas')
  and (select group_key = 'height' and typical_validity_months = 60 and not shows_hiring_notice from certificate_types where key = 'hoogwerker_ipaf_3a_3b')
  and (select count(*) = 1 from audit_log where action = 'admin_add_certificate_type' and actor_id = test.id('O'))
  and (select count(*) = 2 from audit_log where action = 'admin_link_custom_name' and actor_id = test.id('O')));
select test.ok('N79 alleen de beheerder: een klant ziet niets en wijzigt niets',
  (select link = 'not_found' and added = 'not_found' and names = 0 and types = 0 from b5_client)
  and (select count(*) = 1 from profile_certificates where custom_name = 'Duikbrevet'));
select test.svc($$delete from profile_certificates where file_path like '%/ipaf' or file_path like '%/duik'$$);
select test.svc($$delete from work_role_certificates where work_role_id = test.id('wr2')$$);
select test.svc($$delete from project_role_certificates where type_key = 'hoogwerker_ipaf_3a_3b'$$);
select test.svc($$delete from certificate_types where key = 'hoogwerker_ipaf_3a_3b'$$);
-- 1.3: an intake goes in through submit_intake only, every answer checked; a new one leaves the old one.
create temp table good_1_3 as select jsonb_build_object(
  'kvk_since', 2019, 'client_count', '4_6', 'largest_client_share', 'under_third', 'acquisition', jsonb_build_array('own_network', 'quotes'),
  'declines_work', 'yes', 'own_equipment', 'partly', 'liability_insurance', 'yes', 'own_terms', 'sometimes',
  'tax_treatment', 'unknown', 'subcontracts', 'no') a;
grant select on good_1_3 to authenticated;
select test.as('Z2');
set role authenticated;
create temp table i13 as select
  test.throws($$insert into profile_intakes (profile_id, intake_version_id, answers, valid_until) values (test.id('Z2'), test.id('iv'), (select a from good_1_3), current_date + 3000)$$) direct,
  (select outcome from submit_intake((select a - 'subcontracts' from good_1_3))) missing,
  (select outcome from submit_intake((select a || '{"extra": "x"}' from good_1_3))) unknown_key,
  (select outcome from submit_intake((select a || '{"client_count": "12"}' from good_1_3))) bad_option,
  (select outcome from submit_intake((select a || '{"kvk_since": 2999}' from good_1_3))) bad_year,
  (select outcome from submit_intake((select a || '{"acquisition": []}' from good_1_3))) empty_multiple,
  (select outcome from submit_intake((select a || '{"acquisition": ["quotes", "quotes"]}' from good_1_3))) double_multiple;
create temp table i13_first as select * from submit_intake((select a from good_1_3));
create temp table i13_second as select * from submit_intake((select a || '{"client_count": "7_plus"}' from good_1_3));
create temp table i13_change as select
  test.affected($$update profile_intakes set answers = '{}' where profile_id = test.id('Z2')$$) upd,
  test.affected($$delete from profile_intakes where profile_id = test.id('Z2')$$) del,
  (select count(*) from profile_intakes where profile_id = test.id('Z2')) mine;
reset role;
select test.as('X');
set role authenticated;
create temp table i13_other as select (select count(*) from profile_intakes where profile_id = test.id('Z2')) seen,
  (select outcome from submit_intake((select a from good_1_3))) x_submit;
reset role;
select test.ok('N80 de browser zet zelf geen intake in de database, met geen enkele datum',
  (select direct from i13) and (select count(*) = 0 from profile_intakes where profile_id = test.id('Z2') and valid_until > current_date + 400));
select test.ok('N81 een ontbrekend, onbekend of fout antwoord wordt geweigerd',
  (select missing = 'missing' and unknown_key = 'invalid' and bad_option = 'invalid' and bad_year = 'invalid' and empty_multiple = 'invalid' and double_multiple = 'invalid' from i13));
select test.ok('N82 een intake is een jaar geldig en niet te wijzigen; een nieuwe vervangt de oude, die blijft staan',
  (select outcome = 'ok' and valid_until = ((now() at time zone 'Europe/Amsterdam')::date + interval '1 year')::date from i13_first)
  and (select outcome = 'ok' from i13_second)
  and (select upd = 0 and del = 0 and mine = 2 from i13_change)
  and (select answers ->> 'client_count' = '4_6' from profile_intakes where id = (select intake_id from i13_first))
  and (select seen = 0 and x_submit = 'ok' from i13_other));
select test.svc($$delete from profile_intakes where profile_id in (test.id('Z2'), test.id('X'))$$);
-- 1.4: own terms are saved and removed through two functions; saving makes a new version and leaves the
-- old one; a set that was offered goes to the archive.
select test.as('Z1');
set role authenticated;
create temp table t14 as select
  test.throws($$insert into own_terms (org_id, name, terms_set_id) values (test.id('Z1org'), 'Direct', test.id('tsZ'))$$) direct_insert,
  test.throws($$update own_terms set name = 'x' where org_id = test.id('Z1org')$$) direct_update,
  test.throws($$insert into terms_sets (authored_by_org_id, authored_by, own_terms_id, rate_cents, rate_unit) values (test.id('Z1org'), test.id('Z1'), (select id from own_terms limit 1), 1, 'hour')$$) tie_own,
  (select outcome from save_own_terms(test.id('Z1org'), null, 'Dag', '{"rate_cents": 36000, "rate_unit": "day"}')) day_no_hours,
  (select outcome from save_own_terms(test.id('Z1org'), null, 'Beide', '{"rate_cents": 4500, "rate_unit": "hour", "surcharge_night_pct": 150, "surcharge_night_cents": 1000, "surcharge_night_unit": "hour"}')) both_surcharge,
  (select outcome from save_own_terms(test.id('Z1org'), null, 'Vast', '{"rate_cents": 90000, "rate_unit": "fixed"}')) fixed,
  (select outcome from save_own_terms(test.id('Z1org'), null, '', '{"rate_cents": 4500, "rate_unit": "hour"}')) no_name,
  (select outcome from save_own_terms(test.id('Z1org'), null, 'Raar', '{"rate_cents": 4500, "rate_unit": "hour", "authored_by": "x"}')) odd_key,
  (select outcome from save_own_terms(test.id('Z1org'), null, 'Tekst', '{"rate_cents": "veel", "rate_unit": "hour"}')) bad_type;
create temp table t14_first as select * from save_own_terms(test.id('Z1org'), null, 'Leidinggevende',
  '{"rate_cents": 36000, "rate_unit": "day", "hours_per_day": 8, "surcharge_weekend_pct": 150, "meal_lunch": true}');
create temp table t14_second as select * from save_own_terms(test.id('Z1org'), (select own_terms_id from t14_first), 'Leidinggevende',
  '{"rate_cents": 38000, "rate_unit": "day", "hours_per_day": 8}');
create temp table t14_keep as select * from save_own_terms(test.id('Z1org'), null, 'Opbouw', '{"rate_cents": 4000, "rate_unit": "hour"}');
reset role;
-- The first version of Leidinggevende is offered in a proposal; Opbouw is never offered.
select test.svc($$insert into terms_proposals (standing_agreement_id, terms_set_id, side, proposed_by) values (test.id('sa1'), (select terms_set_id from t14_first), 'worker', test.id('Z1'))$$);
select test.as('P');
set role authenticated;
create temp table t14_planner as select
  own_terms_offered((select own_terms_id from t14_first)) offered_other,
  (select outcome from save_own_terms(test.id('Z1org'), null, 'Planner', '{"rate_cents": 1, "rate_unit": "hour"}')) save_other,
  (select remove_own_terms((select own_terms_id from t14_keep))) remove_other,
  (select count(*) from own_terms) seen;
reset role;
select test.as('O');
set role authenticated;
create temp table t14_company as select
  (select outcome from save_own_terms(test.id('A'), null, 'Bedrijf', '{"rate_cents": 4500, "rate_unit": "hour"}')) company;
reset role;
select test.as('Z1');
set role authenticated;
create temp table t14_ask as select
  own_terms_offered((select own_terms_id from t14_first)) first_offered,
  own_terms_offered((select own_terms_id from t14_keep)) keep_offered;
create temp table t14_remove as select
  remove_own_terms((select own_terms_id from t14_first)) offered,
  remove_own_terms((select own_terms_id from t14_keep)) never;
create temp table t14_after as select
  (select count(*) from own_terms where id = (select own_terms_id from t14_keep)) keep_rows,
  (select archived_at is not null from own_terms where id = (select own_terms_id from t14_first)) archived,
  (select count(*) from terms_sets where own_terms_id = (select own_terms_id from t14_first)) versions,
  (select outcome from save_own_terms(test.id('Z1org'), (select own_terms_id from t14_first), 'Leidinggevende', '{"rate_cents": 1, "rate_unit": "hour"}')) save_archived;
reset role;
select test.ok('N83 de browser schrijft zelf geen eigen voorwaarden, en koppelt geen set aan die van een ander',
  (select direct_insert and direct_update and tie_own from t14));
select test.ok('N84 een dagprijs zonder uren, een toeslag met allebei, een vaste prijs, geen naam of een fout veld wordt geweigerd',
  (select day_no_hours = 'invalid' and both_surcharge = 'invalid' and fixed = 'invalid' and no_name = 'invalid' and odd_key = 'invalid' and bad_type = 'invalid' from t14)
  and (select save_other = 'not_allowed' and remove_other = 'not_allowed' and seen = 0 and offered_other is null from t14_planner)
  and (select company = 'not_allowed' from t14_company));
select test.ok('N85 opslaan maakt een nieuwe versie; een aangeboden set gaat naar het archief, een andere verdwijnt',
  (select outcome = 'ok' from t14_first) and (select outcome = 'ok' and own_terms_id = (select own_terms_id from t14_first) and terms_set_id <> (select terms_set_id from t14_first) from t14_second)
  and (select rate_cents = 36000 and surcharge_weekend_pct = 150 and meal_lunch from terms_sets where id = (select terms_set_id from t14_first))
  and (select first_offered and not keep_offered from t14_ask)
  and (select offered = 'archived' and never = 'deleted' from t14_remove)
  and (select keep_rows = 0 and archived and versions = 2 and save_archived = 'not_allowed' from t14_after)
  and (select count(*) = 0 from terms_sets where id = (select terms_set_id from t14_keep)));
select test.svc($$delete from terms_proposals where terms_set_id = (select terms_set_id from t14_first)$$);
-- 2.1: checklist 2027.1 and the example roles, from DOSSIER; nobody changes them from the browser.
select test.as('P');
create temp table t21 as select
  (select count(*) from checklist_questions q join checklist_versions v on v.id = q.checklist_version_id where v.is_current) questions,
  (select count(distinct viewpoint_key) from checklist_questions) viewpoints,
  (select array_agg(sort_order order by sort_order) from checklist_questions where scope = 'person') per_person,
  (select array_agg(sort_order order by sort_order) from checklist_questions where review_at_completion) open_at_completion,
  (select count(*) from checklist_questions where shows_fact is not null) with_fact,
  (select bool_and(jsonb_array_length(options) = 3
                   and (select array_agg(o ->> 'direction' order by o ->> 'value') from jsonb_array_elements(options) o) = array['independent', 'neutral', 'employment']
                   and (select array_agg(o ->> 'value' order by o ->> 'value') from jsonb_array_elements(options) o) = array['a', 'b', 'c'])
     from checklist_questions) three_directions,
  (select count(*) from checklist_question_hints where sector_key = 'events') hints,
  (select published_at is null and source_note like 'Belastingdienst%' from checklist_versions where is_current) not_published,
  (select count(*) from example_roles where sector_key = 'events') roles,
  (select count(*) from example_role_certificates) role_certificates;
alter table t21 add column change_question boolean, add column add_role boolean;
set role authenticated;
create temp table t21w as select
  (test.throws($$update checklist_questions set question = '{"nl":"x"}'$$)
   or test.affected($$update checklist_questions set question = '{"nl":"x"}'$$) = 0) change_question,
  test.throws($$insert into example_roles (key, sector_key, name) values ('x', 'events', '{"nl":"x"}')$$) add_role;
reset role;
update t21 set change_question = (select change_question from t21w), add_role = (select add_role from t21w);
select test.ok('N86 dertien vragen over negen gezichtspunten; 12 en 13 per persoon, 7, 8 en 9 open bij het afronden, vijf met een feit',
  (select questions = 13 and viewpoints = 9 and per_person = array[12, 13]::smallint[] and open_at_completion = array[7, 8, 9]::smallint[] and with_fact = 5 from t21));
select test.ok('N87 elke vraag heeft drie antwoorden a, b en c met elk een andere richting; zeven voorbeelden; nog niet gepubliceerd',
  (select three_directions and hints = 7 and not_published from t21));
select test.ok('N88 twaalf voorbeeldrollen met tien certificaten, en niemand wijzigt de checklist of de rollen',
  (select roles = 12 and role_certificates = 10 and change_question and add_role from t21));
-- 2.2: projects are read and changed through functions; a project lead sees only his own.
select test.svc($$update org_entitlements set is_active = true, valid_until = current_date + 200 where org_id = test.id('A')$$);
select test.as('P');
set role authenticated;
select test.put('pr3', create_project(test.id('A'), ' Opbouw ', current_date + 20, current_date + 22, 'Hal 1', 'Utrecht', 'de', null, null, false, array[test.id('L')]));
create temp table t22_planner as select
  (select count(*) from project_overview(test.id('A'))) projects,
  (select viewer from project_overview(test.id('A')) where id = test.id('pr3')) viewer,
  (select name = 'Opbouw' and country_code = 'DE' and jsonb_array_length(leads) = 1 and leads -> 0 ->> 'profile_id' = test.id('L')::text
     from project_detail(test.id('pr3'))) created,
  (select count(*) from project_lead_candidates(test.id('A'))) candidates,
  test.throws($$update projects set name = 'x' where id = test.id('pr3')$$) direct_update,
  test.throws($$insert into project_leads (project_id, profile_id) values (test.id('pr1'), test.id('L'))$$) direct_lead,
  test.throws($$select create_project(test.id('A'), 'x', current_date, current_date, null, null, 'NL', null, null, false, array[test.id('E')])$$) bad_lead,
  test.throws($$select create_project(test.id('A'), 'x', current_date + 2, current_date)$$) bad_period;
select test.as('L');
create temp table t22_lead as select
  (select array_agg(id order by starts_on) from project_overview(test.id('A'))) projects,
  (select viewer from project_overview(test.id('A')) limit 1) viewer,
  (select count(*) from project_detail(test.id('pr1'))) other_detail,
  (select outcome from update_project(test.id('pr1'), 'x', current_date + 10, current_date + 12)) other_update,
  (select set_project_archived(test.id('pr1'), true)) other_archive,
  (select count(*) from project_lead_candidates(test.id('A'))) candidates;
select test.as('E');
create temp table t22_employee as select (select count(*) from project_overview(test.id('A'))) projects;
reset role;
select test.ok('N89 planner ziet alle projecten met de namen van de leiders; projectleider alleen zijn eigen, als projectleider',
  (select projects = 3 and viewer = 'manager' and created and candidates = 1 from t22_planner)
  and (select projects = array[test.id('pr3'), test.id('pr2')] and viewer = 'project_lead' and other_detail = 0
          and other_update = 'not_allowed' and other_archive = 'not_allowed' and candidates = 0 from t22_lead)
  and (select projects = 0 from t22_employee));
select test.ok('N90 een project of zijn leiders wijzig je niet rechtstreeks; een leider moet projectleider zijn; de periode moet kloppen',
  (select direct_update and direct_lead and bad_lead and bad_period from t22_planner));

select test.svc($$insert into bookings (project_id, hiring_org_id, worker_profile_id, starts_on, ends_on, state, terms_set_id, invited_at)
  values (test.id('pr3'), test.id('A'), test.id('Z1'), current_date + 20, current_date + 22, 'sent', test.id('tsA'), now())$$);
select test.as('P');
set role authenticated;
create temp table t22_change as select
  (select outcome from update_project(test.id('pr3'), 'Opbouw', current_date + 21, current_date + 22, 'Hal 1', 'Utrecht', 'DE')) shorten,
  (select names from update_project(test.id('pr3'), 'Opbouw', current_date + 21, current_date + 22, 'Hal 1', 'Utrecht', 'DE')) shorten_names,
  (select outcome from update_project(test.id('pr3'), 'Opbouw hal 2', current_date + 19, current_date + 23, 'Hal 2', 'Utrecht', 'DE', 'P-12', null, array[]::uuid[])) longer,
  (select set_project_archived(test.id('pr3'), true)) busy;
reset role;
create temp table t22_after as select
  (select array[first_name || ' ' || last_name] from profiles where id = test.id('Z1')) z1_name,
  (select count(*) from notifications where profile_id = test.id('Z1') and kind = 'project_changed' and subject_id = test.id('pr3')) notified,
  (select count(*) from project_leads where project_id = test.id('pr3')) leads,
  (select reference = 'P-12' and ends_on = current_date + 23 from projects where id = test.id('pr3')) saved,
  (select count(*) from audit_log where table_name = 'projects' and record_id = test.id('pr3') and action = 'update' and actor_id = test.id('P')) history,
  (select count(*) from audit_log where table_name = 'project_leads' and record_id = test.id('pr3') and action = 'delete') lead_history;
select test.ok('N91 korter dan een klus kan niet en noemt wie erbuiten valt; langer kan, de leiders worden de gegeven lijst',
  (select shorten = 'outside_period' and shorten_names = z1_name and longer = 'ok' and saved and leads = 0 from t22_change, t22_after));
select test.ok('N92 wie op het project staat krijgt een melding; de wijzigingen staan in de historie',
  (select notified = 1 and history = 1 and lead_history = 1 from t22_after));

select test.svc($$update bookings set state = 'cancelled', cancelled_at = now(), cancelled_by_side = 'hiring_org' where project_id = test.id('pr3')$$);
select test.as('P');
set role authenticated;
-- Each step its own statement: a statement reads the projects as they were when it began.
create temp table t22_archive as select (select set_project_archived(test.id('pr3'), true)) archived;
alter table t22_archive add column readable boolean, add column edit_archived text, add column unarchived text, add column back boolean;
update t22_archive set readable = (select archived_at is not null from project_detail(test.id('pr3')));
update t22_archive set edit_archived = (select outcome from update_project(test.id('pr3'), 'x', current_date + 19, current_date + 23));
update t22_archive set unarchived = (select set_project_archived(test.id('pr3'), false));
update t22_archive set back = (select archived_at is null from project_detail(test.id('pr3')));
reset role;
select test.ok('N93 archiveren wacht op lopende klussen; gearchiveerd blijft leesbaar en is niet te bewerken; terughalen kan',
  (select busy = 'busy' from t22_change) and (select archived = 'ok' and readable and edit_archived = 'archived' and unarchived = 'ok' and back from t22_archive));

-- 2.3: roles are read and changed through functions. Once someone is invited the role is fixed, but a
-- requirement can still be added; Onze rollen changes only for owner and planner.
select test.as('P');
set role authenticated;
create temp table t23_before as select (select count(*) from work_roles_overview(test.id('A'))) listed;
select test.put('r23new', create_project_role(test.id('pr3'), test.id('A'), 'new', null, ' Ploegleider ', 2::smallint,
  current_date + 20, current_date + 22, 'DE', '[{"type_key":"vca_basic"},{"type_key":"other","custom_name":"Eigen pas"}]'));
select test.put('r23own', create_project_role(test.id('pr3'), test.id('A'), 'own', test.id('wr1')::text));
select test.put('r23ex', create_project_role(test.id('pr3'), test.id('A'), 'example', 'forklift_driver'));
create temp table t23_create as select
  (select count(*) from project_roles_overview(test.id('pr3'), test.id('A'))) roles,
  (select name = 'Ploegleider' and headcount = 2 and country_code = 'DE' and jsonb_array_length(certificates) = 2 and questions = 11 and answered = 0
     from project_roles_overview(test.id('pr3'), test.id('A')) where id = test.id('r23new')) new_ok,
  (select answered = 0 and proposals = 11 and starts_on = current_date + 19 and jsonb_array_length(certificates) = 1
     from project_roles_overview(test.id('pr3'), test.id('A')) where id = test.id('r23own')) own_ok,
  (select jsonb_array_length(certificates) = 1 from project_roles_overview(test.id('pr3'), test.id('A')) where id = test.id('r23ex')) example_ok,
  (select count(*) from work_roles_overview(test.id('A'))) listed,
  test.throws($$select create_project_role(test.id('pr3'), test.id('A'), 'new', null, 'x', 1::smallint, current_date + 1, current_date + 22)$$) outside,
  test.throws($$select create_project_role(test.id('pr3'), test.id('A'), 'new', null, 'x', 1::smallint, null, null, null, '[{"type_key":"other"}]')$$) bad_certs,
  test.throws($$insert into work_roles (org_id, name) values (test.id('A'), 'Los')$$) direct_work_role,
  test.throws($$update project_role_answers set value = 'c' where project_role_id = test.id('r1')$$) direct_answer;
reset role;
select test.ok('N94 een rol komt nieuw, uit Onze rollen of uit een voorbeeld op het project; alleen een eerdere rol brengt antwoorden als voorstel mee',
  (select roles = 3 and new_ok and own_ok and example_ok from t23_create));
select test.ok('N95 een nieuwe rol en een voorbeeld staan niet vanzelf in Onze rollen; buiten het project of zonder naam bij Anders kan niet; rechtstreeks schrijven kan niet',
  (select c.listed = b.listed and outside and bad_certs and direct_work_role and direct_answer from t23_create c, t23_before b));

select test.as('P');
set role authenticated;
create temp table t23_questions as select
  (select count(*) from project_role_questions(test.id('r23own'))) questions,
  (select bool_and(not (options::text like '%direction%')) and bool_and(jsonb_array_length(options) = 3) from project_role_questions(test.id('r23own'))) no_direction,
  (select answer_role_question(test.id('r23own'), test.q(1), 'b', ' Per dag ')) answered,
  (select answer_role_question(test.id('r23own'), test.q(1), 'x')) bad_value,
  (select answer_role_question(test.id('r23own'), test.q(12), 'a')) person_question;
alter table t23_questions add column after_answer boolean, add column renamed text, add column outside text,
  add column kept text, add column kept_again text, add column listed bigint;
update t23_questions set after_answer = (select answered = 1 and proposals = 10 from project_roles_overview(test.id('pr3'), test.id('A')) where id = test.id('r23own'));
update t23_questions set renamed = (select save_project_role(test.id('r23new'), 'Ploegleider op', 3::smallint, current_date + 21, current_date + 22, 'NL', '[{"type_key":"vca_basic"}]'));
update t23_questions set outside = (select save_project_role(test.id('r23new'), 'Ploegleider op', 3::smallint, current_date + 21, current_date + 30, 'NL'));
update t23_questions set kept = (select keep_work_role(test.id('r23new')));
update t23_questions set listed = (select count(*) from work_roles_overview(test.id('A')));
update t23_questions set kept_again = (select keep_work_role(test.id('r23ex')));
reset role;
select test.ok('N96 de elf vragen van een rol zonder richting; een antwoord wordt meteen bewaard en is dan geen voorstel meer',
  (select questions = 11 and no_direction and answered = 'ok' and bad_value = 'invalid' and person_question = 'invalid' and after_answer from t23_questions)
  and (select value = 'b' and note = 'Per dag' and not is_proposal from project_role_answers where project_role_id = test.id('r23own') and question_id = test.q(1)));
select test.ok('N97 voor het uitnodigen is de rol te wijzigen binnen het project; bewaren zet hem in Onze rollen, niet onder een naam die er al staat',
  (select renamed = 'ok' and outside = 'outside_project' and kept = 'ok' and kept_again = 'name_taken' and listed = (select listed + 1 from t23_before) from t23_questions)
  and (select w.name = 'Ploegleider op' and w.is_listed from work_roles w join project_roles pr on pr.work_role_id = w.id where pr.id = test.id('r23new'))
  and (select count(*) = 1 from work_role_certificates c join project_roles pr on pr.work_role_id = c.work_role_id where pr.id = test.id('r23new')));

with x as (insert into bookings (project_id, hiring_org_id, worker_profile_id, starts_on, ends_on, state, terms_set_id, invited_at)
  values (test.id('pr3'), test.id('A'), test.id('Z1'), current_date + 21, current_date + 22, 'sent', test.id('tsA'), now()) returning id)
select test.put('bk23', id) from x;
insert into booking_roles (booking_id, project_role_id) values (test.id('bk23'), test.id('r23new'));
select test.as('P');
set role authenticated;
create temp table t23_invited as select
  (select save_project_role(test.id('r23new'), 'Andere naam', 3::smallint, current_date + 21, current_date + 22, 'NL')) renamed,
  (select save_project_role(test.id('r23new'), 'Ploegleider op', 3::smallint, current_date + 21, current_date + 22, 'NL', '[]')) dropped;
alter table t23_invited add column headcount text, add column added text, add column notified int, add column again text, add column removed text;
update t23_invited set headcount = (select save_project_role(test.id('r23new'), 'Ploegleider op', 4::smallint, current_date + 21, current_date + 22, 'NL'));
update t23_invited set (added, notified) = (select outcome, a.notified from add_role_requirement(test.id('r23new'), 'forklift') a);
update t23_invited set again = (select outcome from add_role_requirement(test.id('r23new'), 'forklift'));
update t23_invited set removed = (select remove_project_role(test.id('r23new')));
reset role;
select test.ok('N98 na het uitnodigen ligt de rol vast, het aantal niet; een eis toevoegen kan en wie in de rol staat krijgt een melding',
  (select renamed = 'locked' and dropped = 'locked' and headcount = 'ok' and added = 'ok' and notified = 1 and again = 'exists' and removed = 'invited' from t23_invited)
  and (select count(*) = 1 from notifications where profile_id = test.id('Z1') and kind = 'role_requirement_added' and subject_id = test.id('r23new'))
  and (select count(*) = 2 from project_role_certificates where project_role_id = test.id('r23new'))
  and (select count(*) >= 1 from audit_log where table_name = 'project_roles' and record_id = test.id('r23new') and action = 'update'));

update bookings set state = 'cancelled', cancelled_at = now(), cancelled_by_side = 'hiring_org' where id = test.id('bk23');
create temp table t23_example_role as select work_role_id from project_roles where id = test.id('r23own');
select test.as('L');
set role authenticated;
create temp table t23_lead as select
  (select count(*) from project_roles_overview(test.id('pr3'), test.id('A'))) other_roles,
  test.throws($$select create_project_role(test.id('pr3'), test.id('A'), 'example', 'rigger')$$) other_create,
  (select count(*) from work_roles_overview(test.id('A'))) reads_list,
  (select outcome from save_work_role(test.id('A'), null, 'Eigen rol', '[]')) save_list,
  test.throws($$select adopt_example_role(test.id('A'), 'stagehand')$$) adopt,
  (select save_project_role(test.id('r23own'), 'x', 1::smallint, current_date + 20, current_date + 22, 'NL')) other_save;
select test.put('r23lead', create_project_role(test.id('pr2'), test.id('A'), 'example', 'stagehand'));
alter table t23_lead add column own_roles bigint, add column kept text;
update t23_lead set own_roles = (select count(*) from project_roles_overview(test.id('pr2'), test.id('A')));
update t23_lead set kept = (select keep_work_role(test.id('r23lead')));
select test.as('P');
create temp table t23_remove as select (select remove_project_role(test.id('r23new'))) cancelled_only;
alter table t23_remove add column example text, add column archived text;
update t23_remove set example = (select remove_project_role(test.id('r23ex')));
update t23_remove set archived = (select archive_work_role(test.id('wr2')));
select test.as('E');
create temp table t23_employee as select (select count(*) from project_roles_overview(test.id('pr3'), test.id('A'))) roles,
  (select count(*) from work_roles_overview(test.id('A'))) list;
reset role;
select test.ok('N99 een projectleider zet rollen op zijn eigen project en leest Onze rollen, maar wijzigt die lijst niet; een medewerker ziet niets',
  (select other_roles = 0 and other_create and reads_list > 0 and save_list = 'not_allowed' and adopt and other_save = 'not_allowed'
          and own_roles = 1 and kept = 'not_allowed' from t23_lead)
  and (select roles = 0 and list = 0 from t23_employee));
select test.ok('N100 een rol met alleen geannuleerde klussen wordt gearchiveerd; een rol zonder klussen verdwijnt, met zijn niet bewaarde rol van het bedrijf',
  (select cancelled_only = 'ok' and example = 'ok' and archived = 'ok' from t23_remove)
  and (select archived_at is not null from project_roles where id = test.id('r23new'))
  and not exists (select 1 from project_roles where id = test.id('r23ex'))
  and (select count(*) = 0 from work_roles where org_id = test.id('A') and example_key = 'forklift_driver' and not is_listed)
  and (select archived_at is not null from work_roles where id = test.id('wr2')));
select test.svc($$update org_entitlements set valid_until = current_date - 1 where org_id = test.id('A')$$);

-- 1.1: the status of a certificate and an intake has the same bounds as the app (status-cases.json, which
-- vitest reads too). For a job a certificate counts when it has no end or ends on or after the first day,
-- as booking_missing_required() says; it does not count when the app says missing or expired.
\set cases `cat "$KORDIS_TESTS/status-cases.json"`
create temp table cases_1_1 as select :'cases'::jsonb j;
select test.ok('N72 certificate_status en de grens bij de klus hebben de grenzen van de app',
  not exists (
    select 1 from cases_1_1, jsonb_array_elements(j -> 'certificate') c,
      lateral (select case when c ->> 'validUntil' is null then null else current_date + (c ->> 'validUntil')::int end vu,
                      case when c ->> 'startsOn' is null then null else current_date + (c ->> 'startsOn')::int end so) d
     where case when d.so is null then certificate_status(d.vu) <> c ->> 'expected'
                else ((d.vu is null or d.vu >= d.so) <> (c ->> 'expected' not in ('missing', 'expired'))
                      or (c ->> 'expected' in ('expired', 'no_expiry') and certificate_status(d.vu) <> c ->> 'expected')) end)
  and not exists (
    select 1 from cases_1_1, jsonb_array_elements(j -> 'intake') c,
      lateral (select case when c ->> 'validUntil' is null then null else current_date + (c ->> 'validUntil')::int end vu) d
     where coalesce(d.vu >= current_date, false) <> (c ->> 'expected' in ('filled', 'renew'))));
select test.ok('N73 de 22 soorten certificaten en versie 1.0 van de intake met tien vragen',
  (select count(*) = 22 and count(*) filter (where shows_hiring_notice) = 2
          and bool_and(t(name) is not null) and count(*) filter (where key = 'other') = 1 from certificate_types)
  and (select count(*) filter (where shows_hiring_notice and key in ('security_pass', 'traffic_marshal')) = 2 from certificate_types)
  and (select version = '1.0' and jsonb_array_length(questions) = 10 from intake_versions where is_current)
  and (select bool_and(q -> 'question' ->> 'nl' is not null and q -> 'help' ->> 'nl' is not null
                       and (q ->> 'type' = 'year' or jsonb_array_length(q -> 'options') >= 2))
         from intake_versions, jsonb_array_elements(questions) q where is_current));
-- 1.2: a file of someone else cannot be opened. A row may only point into its own folder.
-- X has no ties to Z1: Z2 may read the passport of Z1 through a job earlier in this test.
select test.as('X');
set role authenticated;
select test.ok('N74 een certificaat of verzekering die naar de map van een ander wijst, wordt geweigerd, en het bestand blijft dicht',
  test.throws($$insert into profile_certificates (profile_id, type_key, file_path) values (test.id('X'), 'vca_basic', test.id('Z1')::text || '/cert.pdf')$$)
  and test.throws($$select add_certificate('vca_basic', null, null, null, null, null, test.id('Z1')::text || '/cert.pdf')$$)
  and test.throws($$select add_insurance(test.id('Xorg'), 'Aansprakelijkheid', null, null, null, null, test.id('Z1org')::text || '/polis.pdf')$$)
  and test.throws($$select add_insurance(test.id('Z1org'), 'Aansprakelijkheid', null, null, null, null, test.id('Z1org')::text || '/polis.pdf')$$)
  and (select count(*) from storage.objects where name like test.id('Z1')::text || '/%') = 0);
select test.as('Z2');
set role authenticated;
select test.put('z2cert', add_certificate('forklift', null, 'Heftruckschool', 'H-1', current_date - 10, current_date + 700, test.id('Z2')::text || '/' || gen_random_uuid()));
select test.put('z2cert2', add_certificate('forklift', null, 'Heftruckschool', 'H-2', current_date, current_date + 1400, test.id('Z2')::text || '/' || gen_random_uuid(), test.id('z2cert')));
select test.put('z2ins', add_insurance(test.id('Z2org'), 'Aansprakelijkheid', 'Verzekeraar', 'P-1', 250000000, current_date + 365, test.id('Z2org')::text || '/' || gen_random_uuid()));
select test.as('Z1');
set role authenticated;
create temp table n75 as select
  (select count(*) from delete_certificate(test.id('z2cert2'))) del_other,
  (select count(*) from delete_insurance(test.id('z2ins'))) del_other_ins,
  test.throws($$select add_certificate('forklift', null, null, null, null, null, null, test.id('z2cert2'))$$) renew_other;
select test.as('Z2');
set role authenticated;
select test.ok('N75 vernieuwen zet het oude in het archief, en alleen de eigenaar vernieuwt of verwijdert',
  (select del_other = 0 and del_other_ins = 0 and renew_other from n75)
  and (select archived_at is not null from profile_certificates where id = test.id('z2cert'))
  and (select archived_at is null and certificate_number = 'H-2' from profile_certificates where id = test.id('z2cert2'))
  and (select count(*) = 1 from org_insurances where id = test.id('z2ins'))
  and test.throws($$select add_certificate('other', null, null, null, null, null, null)$$));
create temp table n76 as select
  (select outcome = 'deleted' and file_path like test.id('Z2')::text || '/%' from delete_certificate(test.id('z2cert2'))) del_own,
  (select outcome = 'deleted' from delete_insurance(test.id('z2ins'))) del_own_ins;
select test.as('P');
set role authenticated;
select test.ok('N76 de eigenaar verwijdert en krijgt het bestand terug; een ander voegt geen verzekering toe voor zijn onderneming',
  (select del_own and del_own_ins from n76)
  and test.throws($$select add_insurance(test.id('Z2org'), 'Aansprakelijkheid', null, null, null, null, test.id('Z2org')::text || '/p.pdf')$$)
  and (select count(*) from profile_certificates where id = test.id('z2cert2')) = 0);
-- ------------------------------------------------------------------ 2.4 netwerk en kennismaken
reset role;
create temp table n101 as select
  (select jsonb_build_object('code', code, 'id', connection_id) from create_connection_invite(test.id('P'), test.id('A'), 'hiring_org', 'Z2@test.nl', 'Zwei', 'intro-h1')) first_call,
  (select code from create_connection_invite(test.id('P'), test.id('A'), 'hiring_org', 'Z1@test.nl', null, 'intro-x1')) known,
  (select code from create_connection_invite(test.id('E'), test.id('A'), 'hiring_org', 'q@test.nl', null, 'intro-x2')) employee,
  (select code from create_connection_invite(test.id('P'), test.id('A'), 'hiring_org', 'P@test.nl', null, 'intro-x3')) self,
  (select code from create_connection_invite(test.id('Z1'), test.id('Z1org'), 'worker', 'nieuw@test.nl', null, 'intro-x4')) no_company,
  (select code from create_connection_invite(test.id('Z1'), test.id('Z1org'), 'worker', 'X@test.nl', null, 'intro-x5')) already,
  (select code from create_connection_invite(test.id('Z1'), test.id('A'), 'worker', 'X@test.nl', null, 'intro-x6')) not_his;
create temp table n101b as select * from create_connection_invite(test.id('P'), test.id('A'), 'hiring_org', 'z2@test.nl', 'Zwei', 'intro-h2');
select test.put('cZ2', connection_id) from n101b;
select test.ok('N101 de planner nodigt uit; opnieuw uitnodigen vernieuwt de link, wie al in het netwerk staat of geen bedrijf is wordt geweigerd',
  (select first_call ->> 'code' = 'ok' and known = 'conflict' and employee = 'not_found' and self = 'invalid_input'
          and no_company = 'no_company' and already = 'conflict' and not_his = 'not_found' from n101)
  and (select code = 'ok' and connection_id = (select (first_call ->> 'id')::uuid from n101) from n101b)
  and (select revoked_at is not null from access_tokens where token_hash = 'intro-h1')
  and (select state = 'invited' and invite_name = 'Zwei' and worker_org_id is null from connections where id = test.id('cZ2')));

create temp table n102 as select
  intro_view('intro-h2') anon, intro_view('intro-h2', test.id('Z2')) z2, intro_view('intro-h2', test.id('Z1')) z1,
  intro_view('intro-h1') old, intro_view('nothing') none;
select test.ok('N102 D5 toont wie uitnodigt, zonder telefoonnummer; het verkeerde account en een oude link worden herkend',
  (select anon ->> 'code' = 'ok' and anon ->> 'side' = 'hiring_org' and anon ->> 'orgName' = org_display_name(test.id('A'))
          and anon ->> 'inviterName' = 'P Test' and anon::text not like '%06-P%'
          and z2 ->> 'status' = 'ok' and z1 ->> 'status' = 'wrong_account'
          and old ->> 'code' = 'token_revoked' and none ->> 'code' = 'token_invalid' from n102));

create temp table n103 as select
  (select code from accept_connection(test.id('Z1'), 'intro-h2')) wrong,
  (select jsonb_build_object('code', code, 'email', sender_email, 'name', accepter_name) from accept_connection(test.id('Z2'), 'intro-h2')) accepted;
create temp table n103b as select (select code from accept_connection(test.id('Z2'), 'intro-h2')) again;
select test.ok('N103 de zzp''er accepteert met zijn eigen account: de relatie is actief en de planner krijgt een melding',
  (select wrong = 'wrong_account' and accepted ->> 'code' = 'ok' and accepted ->> 'email' = 'p@test.nl' and accepted ->> 'name' = 'Z2 Test' from n103)
  and (select again = 'token_used' from n103b)
  and (select state = 'active' and worker_org_id = test.id('Z2org') and worker_profile_id = test.id('Z2')
              and accepted_by = test.id('Z2') and not shares_passport from connections where id = test.id('cZ2'))
  and (select count(*) = 1 from notifications where kind = 'connection_accepted' and profile_id = test.id('P') and subject_id = test.id('cZ2')));

select test.as('Z2');
set role authenticated;
create temp table n104 as select
  (select jsonb_build_object('email', email, 'phone', phone) from profile_cards where id = test.id('P')) planner_card,
  client_detail(test.id('cZ2')) detail,
  (select count(*) from client_overview(test.id('Z2org')) where id = test.id('cZ2')) listed;
select test.as('P');
set role authenticated;
create temp table n104b as select network_person(test.id('cZ2')) person;
select test.ok('N104 Klaar wanneer (BOUWPLAN 2.4): het telefoonnummer van de planner gaat nooit naar de zzp''er; andersom ziet de planner het nummer van de zzp''er',
  (select planner_card ->> 'phone' is null and planner_card ->> 'email' = 'P@test.nl' and detail ->> 'contact_name' = 'P Test' and detail ->> 'contact_email' = 'P@test.nl'
          and detail::text not like '%06-P%' and not (detail ? 'phone') and listed = 1 from n104)
  and (select person ->> 'phone' = '06-Z2' and person ->> 'person_name' = 'Z2 Test'
              and jsonb_array_length(person -> 'certificates') = 0 and person -> 'intake_valid' = 'null'::jsonb from n104b));

reset role;
create temp table n105 as select * from create_connection_invite(test.id('Z2'), test.id('Z2org'), 'worker', 'X@test.nl', null, 'intro-h3');
select test.put('cZ2X', connection_id) from n105;
create temp table n105b as select
  intro_view('intro-h3', test.id('X')) seen,
  (select code from accept_connection(test.id('X'), null, test.id('cZ2X'), test.id('A'))) other_org;
create temp table n105c as select (select jsonb_build_object('code', code, 'name', accepter_name) from accept_connection(test.id('X'), null, test.id('cZ2X'), test.id('Xorg'))) accepted;
select test.ok('N105 een zzp''er nodigt een bedrijf uit; het bedrijf kiest bij accepteren zijn eigen onderneming, ook in de app',
  (select code = 'ok' from n105)
  and (select seen ->> 'side' = 'worker' and seen ->> 'orgName' = 'Z2 Technik' and seen -> 'orgs' -> 0 ->> 'name' = 'Bedrijf X'
              and other_org = 'not_found' from n105b)
  and (select accepted ->> 'code' = 'ok' and accepted ->> 'name' = 'Bedrijf X' from n105c)
  and (select state = 'active' and hiring_org_id = test.id('Xorg') and accepted_by = test.id('X') from connections where id = test.id('cZ2X'))
  and (select used_at is not null from access_tokens where token_hash = 'intro-h3'));

create temp table n106 as select * from create_connection_invite(test.id('P'), test.id('A'), 'hiring_org', 'nieuw2@test.nl', 'Twee', 'intro-h4');
select test.put('cNew2', connection_id) from n106;
create temp table n106b as select decline_connection('intro-h4') declined;
select test.ok('N106 afwijzen met alleen de link: de uitnodiging vervalt en de afzender krijgt een melding',
  (select declined ->> 'code' = 'ok' and declined ->> 'senderEmail' = 'p@test.nl' and declined ->> 'name' = 'Twee' from n106b)
  and (select state = 'ended' and ended_by_side = 'worker' from connections where id = test.id('cNew2'))
  and (select count(*) = 1 from notifications where kind = 'connection_declined' and subject_id = test.id('cNew2'))
  and (select decline_connection('intro-h4') ->> 'code') = 'token_revoked');

create temp table n107 as select * from create_connection_invite(test.id('P'), test.id('A'), 'hiring_org', 'nieuw3@test.nl', null, 'intro-h5');
select test.put('cNew3', connection_id) from n107;
create temp table n107t as select * from connection_invite_target(test.id('O'), test.id('cNew3'));
create temp table n107u as select * from connection_invite_target(test.id('Z1'), test.id('cNew3'));
select test.as('Z1');
set role authenticated;
create temp table n107b as select revoke_connection_invite(test.id('cNew3')) other;
select test.as('P');
set role authenticated;
create temp table n107c as select revoke_connection_invite(test.id('cNew3')) own, revoke_connection_invite(test.id('cZ2')) active;
reset role;
select test.ok('N107 herinneren en intrekken doet alleen de kant die uitnodigde',
  (select count(*) = 1 and email = 'nieuw3@test.nl' from n107t group by email) and (select count(*) = 0 from n107u)
  and (select other = 'not_found' from n107b) and (select own = 'ok' and active = 'not_open' from n107c)
  and (select revoked_at is not null from access_tokens where token_hash = 'intro-h5'));

select test.as('P');
set role authenticated;
create temp table n108 as select
  (select count(*) from network_overview(test.id('A')) where state = 'active') active_rows,
  (select count(*) from network_overview(test.id('A')) where state = 'invited') invited_rows,
  (select count(*) from network_overview(test.id('A')) where id in (test.id('cNew2'), test.id('cNew3'))) gone,
  (select certificates from network_overview(test.id('A')) where id = test.id('cA1')) z1_certs;
select test.as('L');
set role authenticated;
create temp table n108b as select
  (select count(*) from network_overview(test.id('A')) where state = 'invited') invited_rows,
  (select count(*) from network_overview(test.id('A')) where cardinality(groups) > 0) with_groups,
  network_person(test.id('cZ2')) person;
select test.as('E');
set role authenticated;
create temp table n108c as select (select count(*) from network_overview(test.id('A'))) rows_e, network_person(test.id('cA1')) person_e;
select test.ok('N108 de planner ziet zijn netwerk en de open uitnodigingen; een projectleider geen uitnodigingen en geen groepen, een medewerker niets',
  (select active_rows = 2 and invited_rows = 1 and gone = 0 and jsonb_typeof(z1_certs) = 'array' from n108)
  and (select invited_rows = 0 and with_groups = 0 and person is null from n108b)
  and (select rows_e = 0 and person_e is null from n108c));

select test.as('Z2');
set role authenticated;
create temp table n109 as select
  (select count(*) from client_overview(test.id('Z2org')) where state = 'active') own_rows,
  (select count(*) from client_overview(test.id('Z1org'))) other_rows;
select test.as('Z1');
set role authenticated;
create temp table n109b as select client_detail(test.id('cZ2')) other, (select count(*) from client_overview(test.id('Z2org'))) other_rows;
select test.ok('N109 de zzp''er ziet zijn opdrachtgevers; een andere zzp''er niets daarvan',
  (select own_rows = 2 and other_rows = 0 from n109) and (select other is null and other_rows = 0 from n109b));

select test.as('Z2');
set role authenticated;
select end_connection(test.id('cZ2'));
reset role;
select test.as('P');
set role authenticated;
create temp table n110 as select (select state from network_overview(test.id('A')) where id = test.id('cZ2')) state_after;
reset role;
select test.ok('N110 de zzp''er beeindigt de relatie: eigenaar en planner krijgen een melding en hij staat onder Eerder',
  (select state_after = 'ended' from n110)
  and (select count(*) from notifications where kind = 'connection_ended' and subject_id = test.id('cZ2'))
      = (select count(*) from org_members where org_id = test.id('A') and is_active and role in ('owner', 'planner'))
  and (select count(*) from notifications where kind = 'connection_ended' and subject_id = test.id('cZ2') and profile_id = test.id('P')) = 1
  and (select ended_by_side = 'worker' and not shares_passport from connections where id = test.id('cZ2')));
reset role;

-- 2.4: registreren met een uitnodiging. De pilot neemt de soort mee; een zzp'er komt binnen via een bedrijf.
select test.put(k, gen_random_uuid()) from unnest(array['R6', 'R7', 'tR6']) k;
insert into auth.users (id, email) values (test.id('R6'), 'r6@registreer.nl'), (test.id('R7'), 'r7@registreer.nl') on conflict (id) do nothing;
insert into access_tokens (id, purpose, token_hash, email, expires_at) values
  (test.id('tR6'), 'pilot_invite', 'hash-pilot-zzp', 'r6@registreer.nl', now() + interval '14 days');
insert into pilot_applications (name, email, party_kind, state, invite_token_id)
values ('Zes', 'r6@registreer.nl', 'sole_trader', 'invited', test.id('tR6'));
create temp table n111 as select
  (select kind from registration_invite_check('hash-pilot-zzp')) kind,
  (select code from register_account(test.id('R6'), 'r6@registreer.nl', 'R', 'Zes', 'company', 'Zes BV', 'NL', 'kvk', '66667777', null, null, 'events', 'hash-pilot-zzp', '{"terms":"pilot 0.1","privacy":"pilot 0.1","pilot":"pilot 0.1"}', null)) as_company;
insert into reg_result select 'R6', r.code, r.org_id from register_account(test.id('R6'), 'r6@registreer.nl', 'R', 'Zes', 'sole_trader', 'Zes Licht', 'NL', 'kvk', '66667777', null, null, 'events', 'hash-pilot-zzp', '{"terms":"pilot 0.1","privacy":"pilot 0.1","pilot":"pilot 0.1"}', null) r;
select test.ok('N111 een zzp''er die zich voor de pilot aanmeldde, maakt een zzp-account: geen recht op de kern, wel het akkoord voor de pilot',
  (select kind = 'sole_trader' and as_company = 'invite_kind' from n111)
  and (select code from reg_result where k = 'R6') = 'ok'
  and exists (select 1 from organizations o join reg_result r on r.org = o.id where r.k = 'R6' and o.kind = 'sole_trader' and not o.can_host_projects)
  and not exists (select 1 from org_entitlements e join reg_result r on r.org = e.org_id where r.k = 'R6')
  and exists (select 1 from legal_acceptances a join reg_result r on r.org = a.org_id where r.k = 'R6' and a.document_key = 'pilot')
  and (select used_at is not null from access_tokens where token_hash = 'hash-pilot-zzp'));

select create_connection_invite(test.id('P'), test.id('A'), 'hiring_org', 'r7@registreer.nl', 'Zeven', 'intro-reg-1');
insert into access_tokens (purpose, token_hash, email, payload, expires_at) values
  ('intro_invite', 'intro-reg-w', 'r7@registreer.nl', '{"side":"worker"}', now() + interval '14 days');
create temp table n112 as select
  (select jsonb_build_object('code', code, 'kind', kind, 'purpose', purpose) from registration_invite_check('intro-reg-1')) checked,
  (select code from registration_invite_check('intro-reg-w')) from_worker,
  (select code from register_account(test.id('R7'), 'r7@registreer.nl', 'R', 'Zeven', 'company', 'Zeven BV', 'NL', 'kvk', '77778888', null, null, 'events', 'intro-reg-1', '{"terms":"pilot 0.1","privacy":"pilot 0.1"}', null)) as_company;
insert into reg_result select 'R7', r.code, r.org_id from register_account(test.id('R7'), 'r7@registreer.nl', 'R', 'Zeven', 'sole_trader', 'Zeven Licht', 'NL', 'kvk', '77778888', null, null, 'events', 'intro-reg-1', '{"terms":"pilot 0.1","privacy":"pilot 0.1"}', null) r;
create temp table n112b as select
  (select used_at is null from access_tokens where token_hash = 'intro-reg-1') token_kept,
  (select code from accept_connection(test.id('R7'), 'intro-reg-1')) accepted;
select test.ok('N112 een zzp''er die een bedrijf uitnodigde maakt zijn account met die link, en de kennismaking gaat daarna door',
  (select checked = '{"code":"ok","kind":"sole_trader","purpose":"intro_invite"}'::jsonb and from_worker = 'token_invalid' and as_company = 'invite_kind' from n112)
  and (select code from reg_result where k = 'R7') = 'ok'
  and not exists (select 1 from org_entitlements e join reg_result r on r.org = e.org_id where r.k = 'R7')
  and not exists (select 1 from legal_acceptances where profile_id = test.id('R7') and document_key = 'pilot')
  and (select token_kept and accepted = 'ok' from n112b)
  and exists (select 1 from connections c join reg_result r on r.org = c.worker_org_id where r.k = 'R7' and c.hiring_org_id = test.id('A') and c.state = 'active'));
select test.as('P');
set role authenticated;
select test.ok('N113 een ingelogde gebruiker roept registration_invite_check niet aan',
  test.throws($$select registration_invite_check('intro-reg-1')$$));
reset role;
-- ------------------------------------------------------------------ 2.5 de vaste afspraak
reset role;
-- Een eigen paar, zonder wat de tests hiervoor met de relaties deden: bedrijf Y en zzp'er Z3.
select test.put(k, gen_random_uuid()) from unnest(array['Y', 'Yorg', 'Z3', 'Z3org']) k;
insert into auth.users (id, email) values (test.id('Y'), 'y@test.nl'), (test.id('Z3'), 'z3@test.nl');
insert into profiles (id, first_name, last_name, email, phone) values
  (test.id('Y'), 'Y', 'Test', 'y@test.nl', '06-Y'), (test.id('Z3'), 'Z3', 'Test', 'z3@test.nl', '06-Z3');
insert into organizations (id, kind, name, can_host_projects, country_code, registration_kind, registration_number) values
  (test.id('Yorg'), 'company', 'Bedrijf Y', true, 'NL', 'kvk', '34567891'),
  (test.id('Z3org'), 'sole_trader', 'Z3 Geluid', false, 'NL', 'kvk', '45678912');
insert into org_members (org_id, profile_id, role) values (test.id('Yorg'), test.id('Y'), 'owner'), (test.id('Z3org'), test.id('Z3'), 'owner');
insert into connections (id, hiring_org_id, worker_org_id, worker_profile_id, initiated_by_side, state, accepted_at, created_by)
values (test.put('cX1', gen_random_uuid()), test.id('Yorg'), test.id('Z3org'), test.id('Z3'), 'hiring_org', 'active', now(), test.id('Y'));
create temp table n114 as select
  (select jsonb_build_object('code', code, 'agreement', agreement_id, 'proposal', proposal_id, 'side', side, 'to', recipients)
     from propose_standing_terms(test.id('Y'), test.id('cX1'), null, 'Bouwer', current_date + 7, '{"rate_cents":4500,"rate_unit":"hour"}')) first,
  (select code from propose_standing_terms(test.id('Y'), test.id('cX1'), null, 'Vast', current_date + 7, '{"rate_cents":4500,"rate_unit":"fixed"}')) fixed,
  (select code from propose_standing_terms(test.id('Y'), test.id('cX1'), null, 'Oud', current_date - 1, '{"rate_cents":4500,"rate_unit":"hour"}')) past,
  (select code from propose_standing_terms(test.id('P'), test.id('cX1'), null, 'Ander', current_date + 7, '{"rate_cents":4500,"rate_unit":"hour"}')) stranger;
select test.put('saX', (first ->> 'agreement')::uuid) from n114;
select test.put('spX1', (first ->> 'proposal')::uuid) from n114;
select test.ok('N114 het bedrijf stelt een vaste afspraak voor: een nieuwe set, een open voorstel en een melding voor de zzp''er',
  (select first ->> 'code' = 'ok' and first ->> 'side' = 'hiring_org' and first -> 'to' = '["z3@test.nl"]'::jsonb
          and fixed = 'invalid' and past = 'invalid' and stranger = 'not_found' from n114)
  and (select state = 'proposed' and name = 'Bouwer' from standing_agreements where id = test.id('saX'))
  and (select state = 'open' and side = 'hiring_org' from terms_proposals where id = test.id('spX1'))
  and exists (select 1 from notifications where kind = 'terms_proposed' and profile_id = test.id('Z3') and subject_id = test.id('saX')));

create temp table n115 as select
  (select code from respond_standing_terms(test.id('Y'), test.id('spX1'), 'accept')) own_side,
  (select jsonb_build_object('code', code, 'proposal', proposal_id)
     from propose_standing_terms(test.id('Z3'), null, test.id('saX'), '', null, '{"rate_cents":5000,"rate_unit":"hour"}', null, null, 'Iets hoger')) counter;
select test.put('spX2', (counter ->> 'proposal')::uuid) from n115;
create temp table n115b as select
  (select code from propose_standing_terms(test.id('Z3'), null, test.id('saX'), '', null, '{"rate_cents":5500,"rate_unit":"hour"}')) twice;
select test.ok('N115 een tegenvoorstel maakt een nieuwe set; de oude set blijft zoals hij was, en wie voorstelde antwoordt niet zelf',
  (select own_side = 'conflict' and counter ->> 'code' = 'ok' from n115)
  and (select twice = 'conflict' from n115b)
  and (select state = 'countered' and responded_by = test.id('Z3') from terms_proposals where id = test.id('spX1'))
  and (select t.rate_cents = 4500 from terms_proposals p join terms_sets t on t.id = p.terms_set_id where p.id = test.id('spX1'))
  and (select t.rate_cents = 5000 and t.authored_by_org_id = test.id('Z3org') from standing_agreements s join terms_sets t on t.id = s.terms_set_id where s.id = test.id('saX'))
  and (select count(distinct terms_set_id) = 2 from terms_proposals where standing_agreement_id = test.id('saX')));

create temp table n116 as select
  (select jsonb_build_object('code', code, 'to', recipients) from respond_standing_terms(test.id('Y'), test.id('spX2'), 'accept')) accepted;
create temp table n116b as select (select code from respond_standing_terms(test.id('Y'), test.id('spX2'), 'accept')) again;
select test.ok('N116 akkoord: de afspraak wacht op beide handtekeningen, met de set van het tegenvoorstel',
  (select accepted ->> 'code' = 'ok' and accepted -> 'to' = '["z3@test.nl"]'::jsonb from n116)
  and (select again = 'conflict' from n116b)
  and (select s.state = 'awaiting_signature' and s.terms_set_id = p.terms_set_id
         from standing_agreements s join terms_proposals p on p.id = test.id('spX2') where s.id = test.id('saX'))
  and exists (select 1 from notifications where kind = 'terms_agreed' and profile_id = test.id('Z3') and subject_id = test.id('saX')));

select test.as('Z3');
set role authenticated;
create temp table n117 as select
  connection_agreements(test.id('cX1')) seen,
  test.affected($$update standing_agreements set state = 'signed', signed_at = now() where id = test.id('saX')$$) changed,
  test.throws($$update terms_sets set rate_cents = 1 where id = (select terms_set_id from standing_agreements where id = test.id('saX'))$$) set_fixed,
  test.throws($$insert into terms_proposals (standing_agreement_id, terms_set_id, side, proposed_by) values (test.id('saX'), (select terms_set_id from standing_agreements where id = test.id('saX')), 'worker', test.id('Z3'))$$) no_insert,
  test.throws($$select propose_standing_terms(test.id('Z3'), test.id('cX1'), null, 'X', current_date, '{}')$$) no_call;
reset role;
select test.as('L');
set role authenticated;
create temp table n117b as select connection_agreements(test.id('cX1')) lead_sees, connection_agreements(test.id('cA1')) lead_own;
reset role;
select test.ok('N117 beide kanten lezen de afspraak; niemand schrijft er rechtstreeks in, en een set verandert nooit',
  (select jsonb_array_length(seen) = 1 and seen -> 0 ->> 'state' = 'awaiting_signature' and (seen -> 0 ->> 'proposals')::int = 2
          and (seen -> 0 -> 'terms' ->> 'rate_cents')::int = 5000 and seen -> 0 -> 'proposal' = 'null'::jsonb
          and changed = 0 and set_fixed and no_insert and no_call from n117)
  and (select lead_sees = '[]'::jsonb and lead_own = '[]'::jsonb from n117b)
  and (select state = 'awaiting_signature' from standing_agreements where id = test.id('saX')));

create temp table n118 as select
  (select jsonb_build_object('code', code, 'proposal', proposal_id, 'agreement', agreement_id)
     from propose_standing_terms(test.id('Z3'), test.id('cX1'), null, 'Leiding', current_date + 14, '{"rate_cents":6000,"rate_unit":"day","hours_per_day":10}')) second_one;
create temp table n118b as select
  (select code from respond_standing_terms(test.id('Y'), (select (second_one ->> 'proposal')::uuid from n118), 'decline')) declined,
  (select jsonb_build_object('code', code, 'to', recipients) from end_standing_agreement(test.id('Z3'), test.id('saX'))) ended;
create temp table n118c as select (select code from end_standing_agreement(test.id('Y'), test.id('saX'))) again;
select test.ok('N118 afwijzen stopt een voorstel; beeindigen geldt voor beide kanten en meldt het de ander',
  (select second_one ->> 'code' = 'ok' from n118)
  and (select declined = 'ok' and ended ->> 'code' = 'ok' and ended -> 'to' = '["y@test.nl"]'::jsonb from n118b)
  and (select again = 'conflict' from n118c)
  and (select state = 'ended' and ended_reason = 'declined' from standing_agreements where id = (select (second_one ->> 'agreement')::uuid from n118))
  and (select state = 'ended' and ended_reason = 'ended' from standing_agreements where id = test.id('saX'))
  and exists (select 1 from notifications where kind = 'terms_declined' and profile_id = test.id('Z3'))
  and exists (select 1 from notifications where kind = 'standing_ended' and profile_id = test.id('Y') and subject_id = test.id('saX'))
  and (select agreement_state = 'none' and agreements = 0 from connection_agreement_states(test.id('Yorg')) where connection_id = test.id('cX1')) is not false);

create temp table n119 as select * from create_connection_invite(test.id('Y'), test.id('Yorg'), 'hiring_org', 'nieuw-t1@test.nl', 'Nieuw', 'intro-t1');
create temp table n119b as select
  (select code from propose_standing_terms(test.id('Y'), (select connection_id from n119), null, 'Licht', current_date + 3, '{"rate_cents":4000,"rate_unit":"hour"}')) at_invite,
  (select code from propose_standing_terms(test.id('Y'), (select connection_id from n119), null, 'Nog een', current_date + 3, '{"rate_cents":4000,"rate_unit":"hour"}')) second_one;
select test.ok('N119 bij de uitnodiging gaat een afspraak mee, een keer, en D5 toont hem met het token',
  (select at_invite = 'ok' and second_one = 'not_allowed' from n119b)
  and (select (intro_terms('intro-t1') -> 'terms' ->> 'rate_cents')::int = 4000 and intro_terms('intro-t1') ->> 'name' = 'Licht')
  and intro_terms('intro-h2') is null);

-- ------------------------------------------------------------------ 2.6 persoon inhuren
select test.svc($$update org_entitlements set is_active = true, valid_until = current_date + 200 where org_id = test.id('A')$$);
select test.put('cXZ2', (select id from connections where hiring_org_id <> test.id('A') and state = 'active' and worker_profile_id is not null order by created_at limit 1));
select test.as('P');
set role authenticated;
select test.put('pr26', create_project(target_org => test.id('A'), project_name => 'Inhuren', starts => current_date + 30,
  ends => current_date + 33, leads => array[test.id('L')]));
select test.put('r26', create_project_role(test.id('pr26'), test.id('A'), 'new', null, 'Opbouw', 1::smallint, current_date + 30, current_date + 33, 'NL', '[]'));
select test.put('r26de', create_project_role(test.id('pr26'), test.id('A'), 'new', null, 'Afbouw', 1::smallint, current_date + 30, current_date + 33, 'DE', '[]'));
create temp table n120 as select hire_context(test.id('pr26')) ctx;
reset role;
select test.as('L');
set role authenticated;
create temp table n120b as select hire_context(test.id('pr26')) ctx, hire_context(test.id('pr1')) other;
reset role;
select test.ok('N120 inhuren: eigenaar en planner kiezen uit het hele netwerk met de vaste afspraak, een projectleider alleen uit de mensen op zijn projecten',
  (select (ctx -> 'manager')::boolean and jsonb_array_length(ctx -> 'candidates') >= 1
          and exists (select 1 from jsonb_array_elements(ctx -> 'candidates') e
                       where e ->> 'connection_id' = test.id('cA1')::text and e -> 'agreements' -> 0 ->> 'name' = 'Bouwer'
                         and e -> 'agreements' -> 0 -> 'terms' ->> 'rate_unit' is not null)
          and not exists (select 1 from jsonb_array_elements(ctx -> 'candidates') e where e ->> 'connection_id' = test.id('cXZ2')::text)
     from n120)
  and (select not (ctx -> 'manager')::boolean and ctx -> 'candidates' = '[]'::jsonb and other is null from n120b));

select test.as('P');
set role authenticated;
create temp table n121 as select
  (select code from save_booking_draft(test.id('pr26'), null, test.id('cXZ2'), null, null, array[test.id('r26')], current_date + 30, current_date + 31)) other_org,
  (select code from save_booking_draft(test.id('pr26'), null, gen_random_uuid(), null, null, array[test.id('r26')], current_date + 30, current_date + 31)) unknown,
  test.throws($$insert into bookings (project_id, hiring_org_id, worker_profile_id, connection_id, starts_on, ends_on) values (test.id('pr26'), test.id('A'), test.id('Z1'), test.id('cA1'), current_date + 30, current_date + 31)$$) direct;
reset role;
select test.as('L');
set role authenticated;
create temp table n121b as select
  (select code from save_booking_draft(test.id('pr26'), null, test.id('cA1'), null, null, array[test.id('r26')], current_date + 30, current_date + 31)) lead_unseen;
reset role;
select test.ok('N121 iemand buiten het netwerk uitnodigen wordt geweigerd: een relatie van een ander bedrijf, een onbekende, of rechtstreeks in de tabel',
  (select other_org = 'not_found' and unknown = 'not_found' and direct from n121)
  and (select lead_unseen = 'not_found' from n121b));

select test.as('P');
set role authenticated;
create temp table n122 as select
  (select jsonb_build_object('code', code, 'id', booking_id) from save_booking_draft(test.id('pr26'), null, test.id('cA1'), null, null,
     array[test.id('r26')], current_date + 30, current_date + 31, null, 'Tot dan', test.id('sa1'))) first_save,
  (select code || ':' || field from save_booking_draft(test.id('pr26'), null, test.id('cA1'), null, null,
     array[test.id('r26')], current_date + 29, current_date + 31)) outside,
  (select code || ':' || field from save_booking_draft(test.id('pr26'), null, test.id('cA1'), null, null,
     array[test.id('r26'), test.id('r26de')], current_date + 30, current_date + 31)) two_countries,
  (select code || ':' || field from save_booking_draft(test.id('pr26'), null, test.id('cA1'), null, null,
     array[test.id('r26')], current_date + 30, current_date + 31, (current_date + 32)::timestamptz)) late_deadline,
  (select booking_id from save_booking_draft(test.id('pr26'), null, null, 'Z1@test.nl', null, '{}', current_date + 30, current_date + 31)) by_address;
alter table n122 add column draft jsonb, add column no_note text, add column deviated text, add column after jsonb;
update n122 set draft = booking_draft((first_save ->> 'id')::uuid);
update n122 set no_note = (select code || ':' || field from save_booking_draft(test.id('pr26'), (first_save ->> 'id')::uuid, test.id('cA1'), null, null,
     array[test.id('r26')], current_date + 30, current_date + 31, null, 'Tot dan', test.id('sa1'), '{"rate_cents":30000,"rate_unit":"fixed"}'));
update n122 set deviated = (select code from save_booking_draft(test.id('pr26'), (first_save ->> 'id')::uuid, test.id('cA1'), null, null,
     array[test.id('r26')], current_date + 30, current_date + 31, null, 'Tot dan', test.id('sa1'), '{"rate_cents":30000,"rate_unit":"fixed"}', 'Een vaste prijs voor de opbouw'));
update n122 set after = booking_draft((first_save ->> 'id')::uuid);
reset role;
select test.put('bk26', (select (first_save ->> 'id')::uuid from n122));
select test.ok('N122 een concept: de vaste afspraak, of voor deze klus iets anders met een toelichting; dagen binnen het project, een werkland, reageren voor de klus begint',
  (select first_save ->> 'code' = 'ok' and draft ->> 'agreement_name' = 'Bouwer' and not (draft ->> 'deviates')::boolean
          and draft -> 'roles' = jsonb_build_array(test.id('r26')) and draft ->> 'invite_message' = 'Tot dan'
          and outside = 'invalid_input:dates' and two_countries = 'invalid_input:roles' and late_deadline = 'invalid_input:deadline'
          and no_note = 'invalid_input:note' and deviated = 'ok' and (after ->> 'deviates')::boolean
          and after -> 'terms' ->> 'rate_unit' = 'fixed' and after ->> 'terms_note' = 'Een vaste prijs voor de opbouw'
     from n122)
  and (select connection_id = test.id('cA1') and worker_profile_id = test.id('Z1') and invite_email is null
         from bookings where id = (select by_address from n122)));

create temp table n123 as select
  (select jsonb_build_object('code', code, 'email', email, 'profile', recipient_profile, 'project', project_name, 'deadline', response_deadline)
     from send_booking_invite(test.id('P'), test.id('bk26'), 'hash-bk26')) sent,
  (select code from send_booking_invite(test.id('E'), (select by_address from n122), 'hash-e')) employee;
create temp table n123b as select
  (select code from send_booking_invite(test.id('P'), test.id('bk26'), 'hash-bk26b')) again;
select test.as('P');
set role authenticated;
create temp table n123c as select
  (select code from save_booking_draft(test.id('pr26'), test.id('bk26'), test.id('cA1'), null, null, array[test.id('r26')], current_date + 30, current_date + 31)) change_after;
reset role;
select test.ok('N123 versturen: de klus op verstuurd met een link, het bericht, de afwijking als voorstel van het bedrijf met de toelichting, een melding voor de zzp''er',
  (select sent ->> 'code' = 'ok' and sent ->> 'email' = 'z1@test.nl' and sent ->> 'profile' = test.id('Z1')::text and sent ->> 'project' = 'Inhuren'
          and (sent ->> 'deadline')::timestamptz <= (current_date + 30)::timestamptz and employee = 'not_found' from n123)
  and (select again = 'not_found' from n123b) and (select change_after = 'not_found' from n123c)
  and (select state = 'sent' and invited_at is not null from bookings where id = test.id('bk26'))
  and exists (select 1 from access_tokens where purpose = 'booking_invite' and subject_id = test.id('bk26') and token_hash = 'hash-bk26'
                 and expires_at <= (current_date + 31)::timestamptz)
  and exists (select 1 from booking_messages where booking_id = test.id('bk26') and body = 'Tot dan')
  and exists (select 1 from terms_proposals where booking_id = test.id('bk26') and side = 'hiring_org' and note = 'Een vaste prijs voor de opbouw' and state = 'open')
  and exists (select 1 from notifications where profile_id = test.id('Z1') and kind = 'job_invited' and subject_id = test.id('bk26')));

select test.as('L');
set role authenticated;
create temp table n124 as select
  (select booking_id from save_booking_draft(test.id('pr26'), null, null, 'nieuw-26@test.nl', 'Sam', array[test.id('r26')],
     current_date + 32, current_date + 33, null, null, null, '{"rate_cents":2500,"rate_unit":"hour"}')) own_terms,
  (select booking_id from save_booking_draft(test.id('pr26'), null, null, 'nieuw-26b@test.nl', null, '{}', current_date + 32, current_date + 33)) no_roles,
  (select code || ':' || field from save_booking_draft(test.id('pr26'), null, null, 'x@test.nl', null, array[test.id('r26')],
     current_date + 32, current_date + 33, null, null, null, '{"rate_unit":"week"}')) bad_terms;
reset role;
create temp table n124b as select
  (select jsonb_build_object('code', code, 'email', email, 'profile', recipient_profile, 'name', recipient_name)
     from send_booking_invite(test.id('L'), (select own_terms from n124), 'hash-bk26c')) sent,
  (select code || ':' || field from send_booking_invite(test.id('L'), (select no_roles from n124), 'hash-bk26d')) no_roles;
select test.ok('N124 een projectleider nodigt op zijn eigen project iemand uit op e-mailadres, met afspraken die hij zelf invult; zonder rol of afspraken gaat er niets weg',
  (select bad_terms = 'invalid_input:terms' from n124)
  and (select sent ->> 'code' = 'ok' and sent ->> 'email' = 'nieuw-26@test.nl' and sent -> 'profile' = 'null'::jsonb and sent ->> 'name' = 'Sam'
          and no_roles = 'invalid_input:roles' from n124b)
  and exists (select 1 from terms_proposals tp join bookings b on b.id = tp.booking_id
               where b.id = (select own_terms from n124) and tp.side = 'hiring_org' and tp.proposed_by = test.id('L'))
  and (select state = 'draft' from bookings where id = (select no_roles from n124)));
select test.svc($$update org_entitlements set valid_until = current_date - 1 where org_id = test.id('A')$$);

-- ------------------------------------------------------------------ 2.7 de klus aan de kant van de zzp'er
select test.svc($$update org_entitlements set valid_until = current_date + 200 where org_id = test.id('A')$$);
insert into test.ids select k, gen_random_uuid() from unnest(array['S26','S26org']) k;
insert into auth.users (id, email) values (test.id('S26'), 'nieuw-26@test.nl');
insert into profiles (id, first_name, last_name, email) values (test.id('S26'), 'Sam', 'Nieuw', 'nieuw-26@test.nl');
insert into organizations (id, kind, name, can_host_projects, country_code, registration_kind, registration_number)
values (test.id('S26org'), 'sole_trader', 'Sam Licht', false, 'NL', 'kvk', '34567826');
insert into org_members (org_id, profile_id, role) values (test.id('S26org'), test.id('S26'), 'owner');
insert into profile_certificates (profile_id, type_key) values (test.id('S26'), 'forklift');
select test.put('bkS', (select own_terms from n124));
-- One more invitation by address, to decline with the link alone.
select test.as('P');
set role authenticated;
select test.put('bkW', (select booking_id from save_booking_draft(test.id('pr26'), null, null, 'weg-26@test.nl', null, array[test.id('r26')],
  current_date + 30, current_date + 31, null, null, null, '{"rate_cents":2000,"rate_unit":"hour"}')));
reset role;
select code from send_booking_invite(test.id('P'), test.id('bkW'), 'hash-bkW');

create temp table n125 as select
  get_job_by_token('hash-bk26') anon,
  get_job_by_token('hash-bk26', test.id('P')) other,
  get_job_by_token('hash-bk26', test.id('Z1')) worker,
  get_job_by_token('hash-onbekend') unknown;
select test.ok('N125 de klus met alleen de link: het project, de rol en de afspraken, zonder wat hij heeft; met het verkeerde account gebeurt niets',
  (select anon ->> 'code' = 'ok' and anon -> 'job' ->> 'projectName' = 'Inhuren' and anon -> 'job' -> 'terms' ->> 'rate_unit' = 'fixed'
          and anon -> 'job' -> 'roles' -> 0 ->> 'name' = 'Opbouw' and anon -> 'job' -> 'intakeValid' = 'null'::jsonb
          and anon -> 'job' -> 'agreements' = '[]'::jsonb and (anon ->> 'hasAccount')::boolean and anon -> 'job' -> 'messages' is null
          and other ->> 'status' = 'wrong_account' and worker ->> 'status' = 'ok' and worker -> 'job' -> 'intakeValid' <> 'null'::jsonb
          and unknown ->> 'code' = 'token_invalid' from n125));

select test.as('P');
set role authenticated;
create temp table n126 as select can_read_passport(test.id('S26')) before_accept;
reset role;
alter table n126 add column no_session text, add column wrong text, add column accepted jsonb, add column again text,
  add column declined jsonb, add column declined_again text;
update n126 set no_session = (select code from respond_to_booking(null, 'hash-bk26c', null, 'accept'));
update n126 set wrong = (select code from respond_to_booking(test.id('Z1'), 'hash-bk26c', null, 'accept'));
update n126 set accepted = (select jsonb_build_object('code', code, 'name', worker_name, 'to', recipients)
                              from respond_to_booking(test.id('S26'), 'hash-bk26c', null, 'accept'));
update n126 set again = (select code from respond_to_booking(test.id('S26'), 'hash-bk26c', null, 'accept'));
update n126 set declined = (select jsonb_build_object('code', code, 'name', worker_name)
                              from respond_to_booking(null, 'hash-bkW', null, 'decline', 'Andere klus'));
update n126 set declined_again = (select code from respond_to_booking(null, 'hash-bkW', null, 'decline'));
select test.as('P');
set role authenticated;
alter table n126 add column after_accept boolean;
update n126 set after_accept = can_read_passport(test.id('S26'));
reset role;
select test.ok('N126 accepteren vraagt een account, afwijzen niet; het paspoort is pas na het accepteren leesbaar',
  (select not before_accept and no_session = 'not_found' and wrong = 'wrong_account' and accepted ->> 'code' = 'ok'
          and accepted ->> 'name' = 'Sam Nieuw' and accepted -> 'to' ? 'l@test.nl' and again = 'token_used' and after_accept
          and declined ->> 'code' = 'ok' and declined_again = 'token_revoked' from n126)
  and (select state = 'accepted' and worker_profile_id = test.id('S26') and worker_org_id = test.id('S26org')
              and terms_confirmed_at is not null and connection_id is not null from bookings where id = test.id('bkS'))
  and exists (select 1 from connections where hiring_org_id = test.id('A') and worker_org_id = test.id('S26org') and state = 'active')
  and not exists (select 1 from terms_proposals where booking_id = test.id('bkS') and state = 'open')
  and (select state = 'declined' and decline_reason = 'Andere klus' from bookings where id = test.id('bkW'))
  and exists (select 1 from notifications where kind = 'job_accepted' and subject_id = test.id('bkS') and profile_id = test.id('L'))
  and exists (select 1 from notifications where kind = 'job_declined' and subject_id = test.id('bkW') and profile_id = test.id('P')));

create temp table n127 as select
  (select code from propose_job_terms(test.id('E'), test.id('bk26'), '{"rate_cents":3200,"rate_unit":"hour"}')) employee,
  (select code from propose_job_terms(test.id('P'), test.id('bk26'), '{"rate_cents":3200,"rate_unit":"hour"}')) company_first,
  (select jsonb_build_object('code', code, 'side', side, 'id', proposal_id)
     from propose_job_terms(test.id('Z1'), test.id('bk26'), '{"rate_cents":3200,"rate_unit":"hour"}', null, 'Mijn uurprijs')) proposed;
alter table n127 add column waits text, add column listed jsonb, add column declined text, add column restored text,
  add column second uuid, add column agreed text, add column accepted text;
update n127 set waits = (select code from respond_to_booking(test.id('Z1'), null, test.id('bk26'), 'accept'));
select test.as('P');
set role authenticated;
create temp table n127b as select job_proposals(test.id('pr26')) listed;
reset role;
update n127 set listed = (select listed from n127b);
update n127 set declined = (select code from respond_job_terms(test.id('P'), (proposed ->> 'id')::uuid, 'decline'));
update n127 set restored = (select ts.rate_unit from bookings b join terms_sets ts on ts.id = b.terms_set_id where b.id = test.id('bk26'));
update n127 set second = (select proposal_id from propose_job_terms(test.id('Z1'), test.id('bk26'), '{"rate_cents":3100,"rate_unit":"hour"}'));
update n127 set agreed = (select code from respond_job_terms(test.id('P'), second, 'accept'));
update n127 set accepted = (select code from respond_to_booking(test.id('Z1'), null, test.id('bk26'), 'accept'));
select test.ok('N127 andere afspraken bij een klus: de zzp''er stelt voor, het bedrijf wijst af en zijn aanbod geldt weer, of gaat akkoord; geaccepteerd pas als beide hetzelfde hebben',
  (select employee = 'not_found' and company_first = 'conflict' and proposed ->> 'code' = 'ok' and proposed ->> 'side' = 'worker'
          and waits = 'conflict' and listed -> 0 ->> 'note' = 'Mijn uurprijs' and listed -> 0 -> 'previous' ->> 'rate_unit' = 'fixed'
          and listed -> 0 -> 'terms' ->> 'rate_cents' = '3200'
          and declined = 'ok' and restored = 'fixed' and agreed = 'ok' and accepted = 'ok' from n127)
  and (select b.state = 'accepted' and ts.rate_cents = 3100 from bookings b join terms_sets ts on ts.id = b.terms_set_id
        where b.id = test.id('bk26'))
  and exists (select 1 from notifications where kind = 'terms_proposed' and subject_id = test.id('bk26') and profile_id = test.id('P')));

select test.as('Z1');
set role authenticated;
create temp table n128 as select my_jobs(test.id('Z1org')) mine, my_jobs(test.id('A')) not_mine, job_detail(test.id('bk26')) detail,
  post_booking_message(test.id('bk26'), 'Ik neem mijn eigen harnas mee') sent, post_booking_message(test.id('bk26'), '  ') empty,
  test.throws($$insert into booking_messages (booking_id, sender_profile_id, body) values (test.id('bk26'), test.id('Z1'), 'x')$$) direct;
reset role;
select test.as('P');
set role authenticated;
create temp table n128b as select job_detail(test.id('bk26')) detail, post_booking_message(test.id('bk26'), 'Prima') answer;
reset role;
select test.as('X');
set role authenticated;
create temp table n128c as select post_booking_message(test.id('bk26'), 'Hallo') stranger;
reset role;
select test.as('P');
set role authenticated;
select test.put('bkT', (select booking_id from save_booking_draft(test.id('pr26'), null, test.id('cA1'), null, null, array[test.id('r26')],
  current_date + 32, current_date + 33, null, null, null, '{"rate_cents":2400,"rate_unit":"hour"}')));
select test.put('bkU', (select booking_id from save_booking_draft(test.id('pr26'), null, test.id('cA1'), null, null, array[test.id('r26')],
  current_date + 32, current_date + 33, null, null, null, '{"rate_cents":2400,"rate_unit":"hour"}')));
reset role;
select code from send_booking_invite(test.id('P'), test.id('bkT'), 'hash-bkT');
select code from send_booking_invite(test.id('P'), test.id('bkU'), 'hash-bkU');
select code from propose_job_terms(test.id('Z1'), test.id('bkT'), '{"rate_cents":2600,"rate_unit":"hour"}');
select code from propose_job_terms(test.id('Z1'), test.id('bkU'), '{"rate_cents":2600,"rate_unit":"hour"}');
select code from propose_job_terms(test.id('P'), test.id('bkU'), '{"rate_cents":2500,"rate_unit":"hour"}');
select test.ok('N129 de stand van een klus: wacht op het bedrijf, of op de zzp''er na een tegenvoorstel van het bedrijf',
  (select booking_step_inputs(test.id('bkT')) ->> 'proposal_side' = 'worker')
  and (select booking_step_inputs(test.id('bkU')) ->> 'proposal_side' = 'hiring_org'));
select test.ok('N128 Mijn klussen en Klusdetail: alleen zijn eigen klussen, zonder bedragen; berichten tussen de twee partijen, met een melding',
  (select exists (select 1 from jsonb_array_elements(mine) e where e ->> 'id' = test.id('bk26')::text and e ? 'step' and not e ? 'terms')
          and not_mine = '[]'::jsonb and detail -> 'step' ->> 'booking_state' = 'accepted'
          and sent = 'ok' and empty = 'invalid_input' and direct from n128)
  and (select detail is null and answer = 'ok' from n128b) and (select stranger = 'not_found' from n128c)
  and exists (select 1 from notifications where kind = 'job_message' and subject_id = test.id('bk26') and profile_id = test.id('P'))
  and exists (select 1 from notifications where kind = 'job_message' and subject_id = test.id('bk26') and profile_id = test.id('Z1')));
-- 2.8 De tab Mensen (ARCHITECTUUR 3.69)
select test.as('P');
set role authenticated;
create temp table n130 as select project_people(test.id('pr26')) planner;
reset role;
select test.as('L');
set role authenticated;
alter table n130 add column lead jsonb;
create temp table n130b as select project_people(test.id('pr26')) lead;
reset role;
update n130 set lead = (select lead from n130b);
select test.as('Z1');
set role authenticated;
create temp table n130c as select my_jobs(test.id('Z1org')) mine, project_people(test.id('pr26')) worker_list;
reset role;
select test.as('X');
set role authenticated;
create temp table n130d as select project_people(test.id('pr26')) stranger;
reset role;
select test.ok('N130 de stand is voor planner, projectleider en zzp''er dezelfde gebeurtenis',
  (select bool_and(
      (select e -> 'step' from jsonb_array_elements(n130.planner -> 'people') e where e ->> 'id' = j ->> 'id')
        = j -> 'step'
      and (select e -> 'step' from jsonb_array_elements(n130.lead -> 'people') e where e ->> 'id' = j ->> 'id')
        = j -> 'step')
     from n130, n130c, jsonb_array_elements(n130c.mine) j
    where j ->> 'id' in (test.id('bk26')::text, test.id('bkT')::text, test.id('bkU')::text))
  and (select count(*) = 3 from n130c, jsonb_array_elements(n130c.mine) j
        where j ->> 'id' in (test.id('bk26')::text, test.id('bkT')::text, test.id('bkU')::text))
  and (select planner ->> 'viewer' = 'manager' and lead ->> 'viewer' = 'project_lead' from n130)
  and (select worker_list is null from n130c) and (select stranger is null from n130d));

create temp table n131 as select
  (select code from remind_booking(test.id('P'), test.id('bkT'), 'hash-bkT2')) proposal_waits,
  (select jsonb_build_object('code', code, 'kind', kind, 'email', email) from remind_booking(test.id('P'), test.id('bkU'), 'hash-bkU2')) reminded,
  (select code from remind_booking(test.id('P'), test.id('bkU'), 'hash-bkU3')) again,
  (select code from remind_booking(test.id('X'), test.id('bkU'), 'hash-bkU4')) stranger,
  (select code from remind_booking(test.id('Z1'), test.id('bkU'), 'hash-bkU5')) worker;
select test.ok('N131 herinneren: hooguit een per dag, alleen wie de klus beheert, met een nieuwe link',
  (select proposal_waits = 'conflict' and reminded ->> 'code' = 'ok' and reminded ->> 'kind' = 'reminder'
          and reminded ->> 'email' = (select lower(email) from profiles where id = test.id('Z1'))
          and again = 'rate_limited' and stranger = 'not_found' and worker = 'not_found' from n131)
  and exists (select 1 from access_tokens where token_hash = 'hash-bkU' and revoked_at is not null)
  and exists (select 1 from access_tokens where token_hash = 'hash-bkU2' and revoked_at is null)
  and not exists (select 1 from access_tokens where token_hash = 'hash-bkU3')
  and exists (select 1 from notifications where kind = 'job_reminder' and subject_id = test.id('bkU') and profile_id = test.id('Z1')));

select test.as('Z1');
set role authenticated;
create temp table n132z as select booking_messages_for(test.id('bk26')) mine;
reset role;
select test.as('P');
set role authenticated;
create temp table n132p as select booking_messages_for(test.id('bk26')) company;
reset role;
select test.as('X');
set role authenticated;
create temp table n132x as select booking_messages_for(test.id('bk26')) stranger;
reset role;
select test.svc($$update bookings set message_mailed_at = null where id = test.id('bk26')$$);
create temp table n132 as select
  (select mail_to from post_booking_message_as(test.id('Z1'), test.id('bk26'), 'Eerste')) first_mail,
  (select mail_to from post_booking_message_as(test.id('Z1'), test.id('bk26'), 'Tweede')) second_mail,
  (select code from post_booking_message_as(test.id('X'), test.id('bk26'), 'Hallo')) stranger;
select test.ok('N132 berichten: beide kanten lezen ze, een mail hooguit een keer per uur per klus',
  (select jsonb_array_length(mine) >= 2 and exists (select 1 from jsonb_array_elements(mine) e where (e ->> 'mine')::boolean) from n132z)
  and (select jsonb_array_length(company) >= 2 from n132p) and (select stranger is null from n132x)
  and (select first_mail ? (select lower(email) from profiles where id = test.id('P')) and second_mail = '[]'::jsonb
              and stranger = 'not_found' from n132));

create temp table n133 as select
  (select code from cancel_booking(test.id('Z1'), test.id('bkT'), 'Toch niet')) worker_before,
  (select code from cancel_booking(test.id('P'), test.id('bkT'), '  ')) no_reason,
  (select code from cancel_booking(test.id('X'), test.id('bkT'), 'Weg')) stranger,
  (select jsonb_build_object('code', code, 'side', side, 'to', recipients)
     from cancel_booking(test.id('P'), test.id('bkT'), 'Het podium gaat niet door')) cancelled,
  (select code from cancel_booking(test.id('P'), test.id('bkT'), 'Nog eens')) again,
  (select jsonb_build_object('code', code, 'side', side, 'to', recipients)
     from cancel_booking(test.id('Z1'), test.id('bk26'), 'Ik ben ziek')) withdrew;
select test.ok('N133 annuleren: het bedrijf met een reden, de zzp''er na het accepteren met een bericht; open voorstellen en de link vervallen',
  (select worker_before = 'conflict' and no_reason = 'invalid_input' and stranger = 'not_found'
          and cancelled ->> 'code' = 'ok' and cancelled ->> 'side' = 'hiring_org'
          and cancelled -> 'to' ? (select lower(email) from profiles where id = test.id('Z1')) and again = 'conflict'
          and withdrew ->> 'code' = 'ok' and withdrew ->> 'side' = 'worker'
          and withdrew -> 'to' ? (select lower(email) from profiles where id = test.id('P')) from n133)
  and (select state = 'cancelled' and cancelled_by_side = 'hiring_org' and cancel_reason = 'Het podium gaat niet door'
         from bookings where id = test.id('bkT'))
  and (select state = 'cancelled' and cancelled_by_side = 'worker' from bookings where id = test.id('bk26'))
  and not exists (select 1 from terms_proposals where booking_id = test.id('bkT') and state = 'open')
  and exists (select 1 from access_tokens where token_hash = 'hash-bkT' and revoked_at is not null)
  and exists (select 1 from notifications where kind = 'job_cancelled' and subject_id = test.id('bkT') and profile_id = test.id('Z1'))
  and exists (select 1 from notifications where kind = 'job_withdrew' and subject_id = test.id('bk26') and profile_id = test.id('P')));
-- 2.9: Afronden per persoon. Nowhere a direction; a deviation and a choice need a note; the outcome counts.
select test.as('P');
select test.put('pr29', create_project(target_org => test.id('A'), project_name => 'Afronden', starts => current_date + 40,
  ends => current_date + 42));
select test.put('r29', create_project_role(test.id('pr29'), test.id('A'), 'new', null, 'Rigger', 1::smallint, current_date + 40, current_date + 42, 'NL', '[]'));
select test.put('r29b', create_project_role(test.id('pr29'), test.id('A'), 'new', null, 'Sitecrew', 1::smallint, current_date + 40, current_date + 42, 'NL', '[]'));
select answer_role_question(test.id('r29'), test.q(n), 'a') from generate_series(1, 11) n;
select answer_role_question(test.id('r29b'), test.q(n), case when n = 2 then 'b' else 'a' end) from generate_series(1, 10) n;
select test.svc($$insert into bookings (id, project_id, hiring_org_id, worker_profile_id, worker_org_id, connection_id, starts_on, ends_on, terms_set_id, state, invited_at, responded_at)
                  values (test.put('bk29', gen_random_uuid()), test.id('pr29'), test.id('A'), test.id('Z1'), test.id('Z1org'), test.id('cA1'), current_date + 40, current_date + 42, test.id('tsA'), 'accepted', now(), now())$$);
select test.svc($$insert into booking_roles values (test.id('bk29'), test.id('r29')), (test.id('bk29'), test.id('r29b'))$$);

set role authenticated;
create temp table n134 as select
  test.throws($$select count(*) from checklist_questions$$) table_closed,
  (select bool_and(options::text not like '%direction%' and options::text not like '%employment%')
     from project_role_questions(test.id('r29'))) role_questions;
reset role;
create temp table n135 as select open_dossier(test.id('bk29')) role_open;
select answer_role_question(test.id('r29b'), test.q(11), 'a');
select test.as('X');
alter table n135 add column stranger jsonb, add column worker jsonb, add column opened jsonb, add column again jsonb;
update n135 set stranger = open_dossier(test.id('bk29'));
select test.as('Z1');
update n135 set worker = open_dossier(test.id('bk29'));
select test.as('P');
update n135 set opened = open_dossier(test.id('bk29'));
update n135 set again = open_dossier(test.id('bk29'));
select test.put('d29', (select (opened ->> 'dossierId')::uuid from n135));
select test.ok('N134 nergens een richting: de vragen zijn niet rechtstreeks te lezen, en geen functie geeft de richting',
  (select table_closed and role_questions from n134)
  and dossier_completion(test.id('d29'))::text not like '%direction%'
  and dossier_completion(test.id('d29'))::text not like '%"employment"%');
select test.ok('N135 afronden begint vanaf de klus: eerst de open vragen van een rol, dan een dossier, en alleen voor wie de klus beheert',
  (select role_open ->> 'code' = 'role_open' and role_open ->> 'roleId' = test.id('r29b')::text and (role_open ->> 'count')::int = 1
          and stranger ->> 'code' = 'not_found' and worker ->> 'code' = 'not_found'
          and opened ->> 'code' = 'ok' and again ->> 'dossierId' = opened ->> 'dossierId' from n135));

create temp table n136 as select
  dossier_completion(test.id('d29')) before,
  (select count(*) from dossier_answers where dossier_id = test.id('d29') and confirmed_at is null) prefilled;
alter table n136 add column deviation_without_note boolean, add column choice_without_note boolean, add column kept text, add column chosen text;
update n136 set deviation_without_note = test.throws($$select set_dossier_answer(test.id('d29'), test.q(1), 'b')$$),
  choice_without_note = test.throws($$select set_dossier_answer(test.id('d29'), test.q(2), 'a', '  ')$$);
update n136 set kept = set_dossier_answer(test.id('d29'), test.q(1), 'a');
update n136 set chosen = set_dossier_answer(test.id('d29'), test.q(2), 'b', 'Hij bouwt hier zelf');
select test.ok('N136 bevestigen per vraag: klaargezet is niet bevestigd, afwijken en kiezen vragen een toelichting',
  (select prefilled = 10 and deviation_without_note and choice_without_note and kept = 'role' and chosen = 'chosen'
          and before ->> 'personName' <> '' and jsonb_array_length(before -> 'questions') = 13
          and (select count(*) from jsonb_array_elements(before -> 'questions') q where q -> 'answer' is null or q -> 'answer' = 'null') = 3
          and (select jsonb_array_length(q -> 'roleAnswers') = 2 from jsonb_array_elements(before -> 'questions') q where (q ->> 'number')::int = 2)
          and (before -> 'intakeVisible')::boolean and before ->> 'state' = 'draft' from n136)
  and (select confirmed_at is not null from dossier_answers where dossier_id = test.id('d29') and question_id = test.q(1)));

create temp table n137 as select (select code || ':' || missing from evaluate_dossier_as(test.id('P'), test.id('d29'))) incomplete;
select set_dossier_answer(test.id('d29'), test.q(n), 'a') from generate_series(3, 11) n;
select set_dossier_answer(test.id('d29'), test.q(12), 'c'), set_dossier_answer(test.id('d29'), test.q(13), 'a');
alter table n137 add column stranger text, add column worker text, add column counted text;
update n137 set stranger = (select code from evaluate_dossier_as(test.id('X'), test.id('d29'))),
                worker = (select code from evaluate_dossier_as(test.id('Z1'), test.id('d29'))),
                counted = (select code from evaluate_dossier_as(test.id('P'), test.id('d29')));
create temp table n137b as select d.outcome, d.outcome_summary, d.answers_confirmed_by from dossiers d where d.id = test.id('d29');
select set_dossier_answer(test.id('d29'), test.q(12), 'c');
select test.ok('N137 de uitkomst: elke vraag bevestigd, een richting per gezichtspunt, geteld en nooit gescoord; een wijziging laat hem vervallen',
  (select incomplete = 'incomplete:11' and stranger = 'not_found' and worker = 'not_found' and counted = 'ok' from n137)
  and (select outcome = 'attention' and answers_confirmed_by = test.id('P') and jsonb_array_length(outcome_summary) = 9
          and (select count(*) from jsonb_array_elements(outcome_summary) v where v ->> 'direction' = 'employment') = 1
          and outcome_summary::text not like '%score%' from n137b)
  and (select outcome is null and answers_confirmed_at is null from dossiers where id = test.id('d29')));

select answer_role_question(test.id('r29'), test.q(4), 'b');
create temp table n138 as select (dossier_completion(test.id('d29')) -> 'roleChanged')::boolean changed;
alter table n138 add column adopted text, add column after boolean;
update n138 set adopted = adopt_role_answers(test.id('d29'));
update n138 set after = (dossier_completion(test.id('d29')) -> 'roleChanged')::boolean;
select test.ok('N138 een rol die daarna verandert: het dossier zegt het, en neemt de nieuwe antwoorden over als je dat wilt',
  (select changed and adopted = 'ok' and not after from n138)
  and (select source = 'chosen' and confirmed_at is not null from dossier_answers where dossier_id = test.id('d29') and question_id = test.q(2))
  and (select source = 'person' from dossier_answers where dossier_id = test.id('d29') and question_id = test.q(12))
  and not exists (select 1 from dossier_answers where dossier_id = test.id('d29') and question_id = test.q(4)));
-- 2.10: Het dossier. The zzp'er reads it only after locking; notes and clauses at Aandachtspunten, a decision
-- at Twijfel, and withdrawing with a reason.
select test.as('P');
select set_dossier_answer(test.id('d29'), test.q(n), 'a', 'Zo werkt het hier') from generate_series(1, 11) n;
select set_dossier_answer(test.id('d29'), test.q(12), 'c'), set_dossier_answer(test.id('d29'), test.q(13), 'a');
select code from evaluate_dossier_as(test.id('P'), test.id('d29'));
create temp table n139 as select dossier_view(test.id('d29')) planner;
select test.as('Z1');
alter table n139 add column worker jsonb, add column worker_rows bigint, add column worker_answers bigint;
update n139 set worker = dossier_view(test.id('d29'));
set role authenticated;
create temp table n139z as select
  (select count(*) from dossiers where id = test.id('d29')) dossiers,
  (select count(*) from dossier_answers where dossier_id = test.id('d29')) answers;
reset role;
update n139 set worker_rows = (select dossiers from n139z), worker_answers = (select answers from n139z);
select test.ok('N139 de zzp''er ziet een concept niet: geen dossier, geen antwoorden, geen pagina',
  (select worker is null and worker_rows = 0 and worker_answers = 0
          and planner ->> 'viewer' = 'manager' and planner ->> 'outcome' = 'attention'
          and jsonb_array_length(planner -> 'viewpoints') = 9
          and planner::text not like '%score%' from n139)
  and proposed_clause(test.id('d29'), 'nature_duration') ~ 'uiterlijk op \d\d-\d\d-\d{4}\. Verlenging'
  and proposed_clause(test.id('d29'), 'nature_duration') like '%[resultaat]%'
  and (proposed_clause(test.id('d29'), 'entrepreneurship') is null) = not intake_supports_entrepreneur(test.id('Z1'), current_date));

select test.as('P');
create temp table n140 as select
  set_viewpoint_note(test.id('d29'), 'entrepreneurship', 'Hij werkt nu vooral voor ons', true, 'De opdrachtnemer werkt voor [wie]') brackets,
  set_viewpoint_note(test.id('d29'), 'nature_duration', 'x', false, null) not_attention;
alter table n140 add column saved text, add column stranger text, add column viewed jsonb;
update n140 set saved = set_viewpoint_note(test.id('d29'), 'entrepreneurship', 'Hij werkt nu vooral voor ons', true, 'De opdrachtnemer werkt ook voor anderen.');
update n140 set viewed = (select v from jsonb_array_elements(dossier_view(test.id('d29')) -> 'viewpoints') v where v ->> 'key' = 'entrepreneurship');
select test.as('Z1');
update n140 set stranger = set_viewpoint_note(test.id('d29'), 'entrepreneurship', 'x', false, null);
alter table n140 add column direct boolean;
select test.as('P');
set role authenticated;
create temp table n140d as select test.throws($$insert into dossier_viewpoint_notes (dossier_id, viewpoint_key, updated_by) values (test.id('d29'), 'pay_level', test.id('P'))$$) direct;
reset role;
update n140 set direct = (select direct from n140d);
select test.ok('N140 bij Aandachtspunten: een toelichting en een afspraak, alleen opnemen zonder haken, alleen bij een gezichtspunt dat aandacht vraagt',
  (select brackets = 'clause_incomplete' and not_attention = 'conflict' and saved = 'ok' and stranger = 'not_found'
          and viewed ->> 'note' = 'Hij werkt nu vooral voor ons' and (viewed ->> 'includeClause')::boolean
          and viewed ->> 'direction' = 'employment' and direct from n140));

select test.as('P');
select set_dossier_answer(test.id('d29'), test.q(1), 'c', 'Hier anders'), set_dossier_answer(test.id('d29'), test.q(2), 'c', 'Hier anders');
select code from evaluate_dossier_as(test.id('P'), test.id('d29'));
create temp table n141 as select
  (select outcome::text from dossiers where id = test.id('d29')) outcome,
  record_dossier_decision(test.id('d29'), 'proceed', '  ') no_rationale,
  record_dossier_decision(test.id('d29'), 'contract_directly', 'Via de keten') not_chain,
  record_dossier_decision(test.id('d29'), 'nothing', 'x') unknown;
alter table n141 add column proceeded text, add column stranger text, add column view jsonb;
update n141 set proceeded = record_dossier_decision(test.id('d29'), 'proceed', 'Besproken met de projectleider: hij levert het resultaat zelf op');
update n141 set view = dossier_view(test.id('d29'));
select test.as('Z1');
update n141 set stranger = record_dossier_decision(test.id('d29'), 'proceed', 'x');
select test.ok('N141 bij Twijfel: een besluit van eigenaar of planner, altijd met een motivering; Kordis kiest niets',
  (select outcome = 'doubt' and no_rationale = 'rationale_required' and not_chain = 'invalid_input' and unknown = 'invalid_input'
          and proceeded = 'ok' and stranger = 'not_found' and (view ->> 'proceeded')::boolean
          and jsonb_array_length(view -> 'decisions') = 1 and view -> 'decisions' -> 0 ->> 'by' <> '' from n141));

select test.svc($$update dossiers set state = 'locked', locked_at = now(), locked_by = test.id('P'), snapshot = '{}', snapshot_hash = 'x' where id = test.id('d29')$$);
select test.as('Z1');
create temp table n142 as select dossier_view(test.id('d29')) worker;
set role authenticated;
create temp table n142z as select
  (select count(*) from dossiers where id = test.id('d29')) dossiers,
  (select count(*) from dossier_decisions where dossier_id = test.id('d29')) decisions,
  (select count(*) from dossier_viewpoint_notes where dossier_id = test.id('d29')) notes;
reset role;
select test.ok('N142 na het vastleggen leest de zzp''er hetzelfde dossier, met de besluiten',
  (select worker ->> 'viewer' = 'worker' and worker ->> 'outcome' = 'doubt' and jsonb_array_length(worker -> 'decisions') = 1 from n142)
  and (select dossiers = 1 and decisions = 1 and notes = 1 from n142z)
  and test.throws($$select set_viewpoint_note(test.id('d29'), 'entrepreneurship', 'x', false, null)$$) is not null);

create temp table n143 as select
  (select code from withdraw_dossier_as(test.id('X'), test.id('d29'), 'Weg')) stranger,
  (select code from withdraw_dossier_as(test.id('Z1'), test.id('d29'), 'Weg')) worker,
  (select code from withdraw_dossier_as(test.id('P'), test.id('d29'), '  ')) no_reason;
alter table n143 add column withdrawn text, add column again text, add column reopened jsonb, add column old jsonb;
update n143 set withdrawn = (select code from withdraw_dossier_as(test.id('P'), test.id('d29'), 'De werkwijze is aangepast'));
update n143 set again = (select code from withdraw_dossier_as(test.id('P'), test.id('d29'), 'Nog eens'));
select test.as('P');
update n143 set reopened = open_dossier(test.id('bk29'));
select test.as('Z1');
update n143 set old = dossier_view(test.id('d29'));
select test.ok('N143 intrekken: eigenaar of planner met een reden; het oude blijft leesbaar, de zzp''er hoort het, een nieuw kan beginnen',
  (select stranger = 'not_found' and worker = 'not_found' and no_reason = 'invalid_input' and withdrawn = 'ok' and again = 'conflict'
          and reopened ->> 'code' = 'ok' and reopened ->> 'dossierId' <> test.id('d29')::text
          and old ->> 'state' = 'withdrawn' and old ->> 'withdrawnReason' = 'De werkwijze is aangepast'
          and old -> 'newDossierId' = 'null'::jsonb from n143)
  and (select withdrawn_by = test.id('P') from dossiers where id = test.id('d29'))
  and exists (select 1 from notifications where kind = 'dossier_withdrawn' and subject_id = test.id('d29') and profile_id = test.id('Z1')));
-- 2.11: Vastleggen. Only when everything is there; then a snapshot with its hash, the confirmation with the
-- first signature and the request for the zzp'er. Afterwards nobody changes the dossier, not even we.
select test.put('d31', (select reopened ->> 'dossierId' from n143)::uuid);
create temp table n144 as select
  (lock_dossier_as(test.id('P'), test.id('d31')) ->> 'code') incomplete,
  (lock_dossier_as(test.id('Z1'), test.id('d31')) ->> 'code') worker,
  (lock_dossier_as(test.id('X'), test.id('d31')) ->> 'code') stranger;
select test.as('P');
select set_dossier_answer(test.id('d31'), test.q(n), 'a', 'Zo werkt het hier') from generate_series(1, 11) n;
select set_dossier_answer(test.id('d31'), test.q(12), 'c'), set_dossier_answer(test.id('d31'), test.q(13), 'a');
select code from evaluate_dossier_as(test.id('P'), test.id('d31'));
reset role;
alter table n144 add column no_note text, add column locked jsonb;
update n144 set no_note = lock_dossier_as(test.id('P'), test.id('d31')) ->> 'code';
select test.as('P');
select set_viewpoint_note(test.id('d31'), 'entrepreneurship', 'Hij werkt hier voor drie opdrachtgevers', false, null);
reset role;
update n144 set locked = lock_dossier_as(test.id('P'), test.id('d31'));
select test.ok('N144 vastleggen kan pas als alles er is, door eigenaar of planner; dan een momentopname met hash',
  (select incomplete = 'incomplete' and worker = 'not_found' and stranger = 'not_found' and no_note = 'note_required'
          and locked ->> 'code' = 'ok' and locked ->> 'body' like '# Opdrachtbevestiging%' from n144)
  and (select state = 'locked' and locked_by = test.id('P') and snapshot_hash = snapshot_hash_of(snapshot)
              and snapshot -> 'content' ->> 'outcome' = 'attention'
              and jsonb_typeof(snapshot -> 'certificates') = 'array' and snapshot -> 'intake' is not null
              and jsonb_array_length(snapshot -> 'parties') = 2
         from dossiers where id = test.id('d31')));

select test.ok('N145 na het vastleggen wijzigt niemand het dossier, ook de service role niet',
  test.throws($$select test.svc('update dossiers set outcome = ''independent'' where id = ''' || test.id('d31') || '''')$$)
  and test.throws($$select test.svc('update dossiers set snapshot = ''{}'' where id = ''' || test.id('d31') || '''')$$)
  and test.throws($$select test.svc('delete from dossiers where id = ''' || test.id('d31') || '''')$$)
  and test.throws($$select test.svc('update dossier_viewpoint_notes set note = ''x'' where dossier_id = ''' || test.id('d31') || '''')$$)
  and test.throws($$select test.svc('insert into dossier_decisions (dossier_id, decision, rationale, decided_by) values (''' || test.id('d31') || ''', ''proceed'', ''x'', ''' || test.id('P') || ''')')$$)
  and test.throws($$update dossiers set state = 'draft' where id = test.id('d31')$$));

create temp table n146 as select
  (lock_dossier_as(test.id('P'), test.id('d31')) ->> 'code') resume,
  (attach_confirmation_as(test.id('P'), test.id('d31'), 'a/b.pdf', 'geen-hash', 'tok', '10.0.0.1', 'proef', '# Opdrachtbevestiging') ->> 'code') bad_hash,
  (attach_confirmation_as(test.id('Z1'), test.id('d31'), 'a/b.pdf', repeat('a', 64), 'tok', '10.0.0.1', 'proef', '# Opdrachtbevestiging') ->> 'code') worker;
alter table n146 add column attached jsonb, add column again text, add column relock text;
update n146 set attached = attach_confirmation_as(test.id('P'), test.id('d31'), 'org/d31.pdf', repeat('b', 64), 'tokhash31', '10.0.0.1', 'proef', '# Opdrachtbevestiging');
update n146 set again = attach_confirmation_as(test.id('P'), test.id('d31'), 'org/d31b.pdf', repeat('c', 64), 'tokhash31b', '10.0.0.1', 'proef', '# Opdrachtbevestiging') ->> 'code';
update n146 set relock = lock_dossier_as(test.id('P'), test.id('d31')) ->> 'code';
select test.ok('N146 de opdrachtbevestiging: een keer, met de handtekening van wie vastlegt en het verzoek aan de zzp''er',
  (select resume = 'resume' and bad_hash = 'invalid_input' and worker = 'not_found' and attached ->> 'code' = 'ok'
          and again = 'locked' and relock = 'locked' from n146)
  and (select count(*) = 1 from documents where generated_from_dossier_id = test.id('d31') and agreement_state = 'awaiting_signature' and kind = 'agreement')
  and (select count(*) = 2 from signature_requests sr join documents x on x.id = sr.document_id where x.generated_from_dossier_id = test.id('d31'))
  and (select count(*) = 1 and bool_and(s.document_hash = repeat('b', 64) and s.evidence ->> 'snapshotHash' is not null and s.signer_email <> '')
         from signatures s join signature_requests sr on sr.id = s.signature_request_id join documents x on x.id = sr.document_id
        where x.generated_from_dossier_id = test.id('d31'))
  and exists (select 1 from access_tokens a where a.purpose = 'signature' and a.token_hash = 'tokhash31' and a.expires_at > now()));

select test.as('Z1');
create temp table n147 as select dossier_view(test.id('d31')) worker;
reset role;
select test.ok('N147 E8 na het vastleggen: de momentopname, de feiten van toen en wie nog moet tekenen',
  (select worker ->> 'viewer' = 'worker' and worker ->> 'state' = 'locked' and worker ->> 'outcome' = 'attention'
          and worker -> 'facts' is not null and worker ->> 'snapshotHash' is not null
          and jsonb_array_length(worker -> 'documents') = 1
          and jsonb_array_length(worker -> 'documents' -> 0 -> 'signers') = 2
          and (select count(*) from jsonb_array_elements(worker -> 'documents' -> 0 -> 'signers') x where x ->> 'signedAt' is null) = 1
     from n147)
  and (select (snapshot -> 'content') <@ (select worker from n147) from dossiers where id = test.id('d31')));

create temp table n148 as select (select code from withdraw_dossier_as(test.id('P'), test.id('d31'), 'Andere afspraken')) withdrawn;
select test.ok('N148 een vastgelegd dossier kan alleen nog worden ingetrokken; daarna verandert het nooit meer',
  (select withdrawn = 'ok' from n148)
  and (select state = 'withdrawn' and snapshot_hash = snapshot_hash_of(snapshot) from dossiers where id = test.id('d31'))
  and test.throws($$select test.svc('update dossiers set withdrawn_reason = ''x'' where id = ''' || test.id('d31') || '''')$$));
-- 2.12: Tekenen. A withdrawn dossier takes its confirmation along; a standing agreement is put up by the
-- company, signed by both through the link or the app, and only then signed. A signature never changes.
create temp table n149 as select get_signing_by_token('tokhash31') seen,
  (submit_signature_as(null, 'tokhash31', null, 'Z1 Test', repeat('b', 64), '10.0.0.2', 'proef') ->> 'code') signed;
select test.ok('N149 een ingetrokken dossier trekt de opdrachtbevestiging mee: er valt niets meer te tekenen',
  (select seen ->> 'code' = 'ok' and seen -> 'signing' ->> 'status' = 'withdrawn' and signed = 'token_revoked' from n149)
  and (select agreement_state = 'withdrawn' and withdrawn_at is not null from documents where generated_from_dossier_id = test.id('d31'))
  and not exists (select 1 from access_tokens where token_hash = 'tokhash31' and revoked_at is null));

select test.svc($$insert into standing_agreements (id, connection_id, name, terms_set_id, state, effective_from, created_by)
  values (test.put('saS', gen_random_uuid()), test.id('cX1'), 'Geluid', (select terms_set_id from standing_agreements where id = test.id('saX')),
          'awaiting_signature', current_date + 7, test.id('Y'))$$);
create temp table n150 as select
  (prepare_agreement_signature_as(test.id('Z3'), test.id('saS')) ->> 'code') worker,
  (prepare_agreement_signature_as(test.id('X'), test.id('saS')) ->> 'code') stranger,
  prepare_agreement_signature_as(test.id('Y'), test.id('saS')) prepared;
alter table n150 add column attached jsonb, add column again text, add column bad text;
update n150 set bad = attach_agreement_document_as(test.id('Y'), test.id('saS'), 'Yorg/s.pdf', 'geen-hash', '# Vaste afspraak', 'toksaS') ->> 'code';
update n150 set attached = attach_agreement_document_as(test.id('Y'), test.id('saS'), 'Yorg/s.pdf', repeat('d', 64), '# Vaste afspraak', 'toksaS');
update n150 set again = attach_agreement_document_as(test.id('Y'), test.id('saS'), 'Yorg/s2.pdf', repeat('e', 64), '# Vaste afspraak', 'toksaS2') ->> 'code';
select test.put('docS', (attached ->> 'documentId')::uuid) from n150;
select test.put('reqSY', (select id from signature_requests where document_id = test.id('docS') and signer_profile_id = test.id('Y')));
select test.put('reqSZ', (select id from signature_requests where document_id = test.id('docS') and signer_profile_id = test.id('Z3')));
select test.ok('N150 klaarzetten om te tekenen: alleen de kant van het bedrijf, een keer, met een verzoek voor beide',
  (select worker = 'not_found' and stranger = 'not_found' and prepared ->> 'code' = 'ok' and prepared ->> 'body' <> ''
          and jsonb_array_length(prepared -> 'parties') = 2 and bad = 'invalid_input'
          and attached ->> 'code' = 'ok' and attached ->> 'workerEmail' = 'z3@test.nl' and again = 'locked' from n150)
  and (select kind = 'standing_agreement' and agreement_state = 'awaiting_signature' and body_md = '# Vaste afspraak'
         from documents where id = test.id('docS'))
  and test.id('reqSY') is not null and test.id('reqSZ') is not null
  and exists (select 1 from access_tokens where token_hash = 'toksaS' and subject_id = test.id('reqSZ'))
  and exists (select 1 from notifications where kind = 'signature_requested' and profile_id = test.id('Z3') and subject_id = test.id('docS')));

select test.as('Z3');
create temp table n151 as select signing_waiting(test.id('Z3org')) waiting_z, my_signing(test.id('Z3org')) list_z,
  signing_document(test.id('reqSZ')) doc_z;
select test.as('Y');
alter table n151 add column list_y jsonb, add column doc_y jsonb;
update n151 set list_y = my_signing(test.id('Yorg')), doc_y = signing_document(test.id('reqSZ'));
select test.as('X');
alter table n151 add column doc_x jsonb, add column list_x jsonb;
update n151 set doc_x = signing_document(test.id('reqSZ')), list_x = my_signing(test.id('Z3org'));
reset role;
select test.ok('N151 G2: wat op jou wacht en op een ander, en een document alleen voor wie tekent of vroeg',
  (select waiting_z = 1 and jsonb_array_length(list_z -> 'mine') = 1 and jsonb_array_length(list_z -> 'others') = 0
          and (doc_z ->> 'mine')::boolean and doc_z ->> 'bodyMd' = '# Vaste afspraak'
          and jsonb_array_length(doc_z -> 'signers') = 2
          and jsonb_array_length(list_y -> 'mine') = 1 and jsonb_array_length(list_y -> 'others') = 1
          and not (doc_y ->> 'mine')::boolean and doc_x is null and list_x is null from n151));

create temp table n152 as select
  get_signing_by_token('toksaS') seen,
  (get_signing_by_token('bestaat-niet') ->> 'code') wrong,
  (submit_signature_as(null, 'toksaS', null, 'Z3 Test', repeat('f', 64), '10.0.0.2', 'proef') ->> 'reason') changed,
  (submit_signature_as(null, 'toksaS', null, 'Z', repeat('d', 64), '10.0.0.2', 'proef') ->> 'field') short_name,
  (submit_signature_as(test.id('X'), null, test.id('reqSZ'), 'X Test', repeat('d', 64), '10.0.0.2', 'proef') ->> 'code') stranger;
alter table n152 add column declined jsonb, add column declined_again text;
update n152 set declined = decline_signature_as(null, 'toksaS', null, 'Eerst bellen');
update n152 set declined_again = decline_signature_as(null, 'toksaS', null, 'Nog een keer') ->> 'code';
select test.ok('N152 de link toont het document en weigert een ander kenmerk; ik teken niet laat het verzoek open',
  (select seen ->> 'code' = 'ok' and seen -> 'signing' ->> 'status' = 'awaiting_signature' and seen -> 'signing' ->> 'fileHash' = repeat('d', 64)
          and wrong = 'token_invalid' and changed = 'changed' and short_name = 'name' and stranger = 'not_found'
          and declined ->> 'code' = 'ok' and declined ->> 'emails' like '%y@test.nl%' and declined_again = 'conflict' from n152)
  and (select viewed_at is not null and declined_at is not null and decline_reason = 'Eerst bellen' and withdrawn_at is null
         from signature_requests where id = test.id('reqSZ'))
  and exists (select 1 from notifications where kind = 'signature_declined' and profile_id = test.id('Y') and subject_id = test.id('docS')));

create temp table n153 as select submit_signature_as(null, 'toksaS', null, 'Z3 van Test', repeat('d', 64), '10.0.0.2', 'proef') first;
alter table n153 add column again text, add column last jsonb, add column copy text, add column copy_again text;
update n153 set again = submit_signature_as(null, 'toksaS', null, 'Z3 van Test', repeat('d', 64), '10.0.0.2', 'proef') ->> 'code';
select test.ok('N153 getekend is het pas als beide hebben getekend',
  (select first ->> 'code' = 'ok' and not (first ->> 'complete')::boolean and again = 'token_used' from n153)
  and (select agreement_state = 'awaiting_signature' from documents where id = test.id('docS'))
  and (select state = 'awaiting_signature' from standing_agreements where id = test.id('saS'))
  and (select s.signer_name = 'Z3 van Test' and s.document_hash = repeat('d', 64) and s.evidence ->> 'method' = 'email_link'
              and s.ip_address = '10.0.0.2'::inet and s.evidence ->> 'email' = 'z3@test.nl'
         from signatures s where s.signature_request_id = test.id('reqSZ')));

update n153 set last = submit_signature_as(test.id('Y'), null, test.id('reqSY'), 'Y Test', repeat('d', 64), '10.0.0.3', 'proef');
update n153 set copy = attach_signed_copy_as(test.id('docS'), 'Yorg/s-getekend.pdf');
update n153 set copy_again = attach_signed_copy_as(test.id('docS'), 'Yorg/s-getekend2.pdf');
select test.ok('N154 de laatste handtekening maakt document en afspraak getekend, met het bewijsblad van beide',
  (select last ->> 'code' = 'ok' and (last ->> 'complete')::boolean and jsonb_array_length(last -> 'evidence') = 2
          and last -> 'evidence' -> 1 ->> 'method' = 'session' and copy = 'ok' and copy_again = 'conflict' from n153)
  and (select agreement_state = 'signed' and signed_file_path = 'Yorg/s-getekend.pdf' from documents where id = test.id('docS'))
  and (select state = 'signed' and signed_at is not null from standing_agreements where id = test.id('saS'))
  and exists (select 1 from notifications where kind = 'document_signed' and profile_id = test.id('Z3') and subject_id = test.id('docS')));

select test.ok('N155 een handtekening wijzigt en verdwijnt nooit, ook niet met de service role',
  test.throws($$select test.svc('update signatures set signer_name = ''x'' where signature_request_id = ''' || test.id('reqSZ') || '''')$$)
  and test.throws($$select test.svc('delete from signatures where signature_request_id = ''' || test.id('reqSZ') || '''')$$)
  and (select (withdraw_agreement_as(test.id('Y'), test.id('docS')) ->> 'code') = 'conflict'));

select test.svc($$insert into standing_agreements (id, connection_id, name, terms_set_id, state, effective_from, created_by)
  values (test.put('saT', gen_random_uuid()), test.id('cX1'), 'Licht', (select terms_set_id from standing_agreements where id = test.id('saX')),
          'awaiting_signature', current_date + 7, test.id('Y'))$$);
create temp table n156 as select attach_agreement_document_as(test.id('Y'), test.id('saT'), 'Yorg/t.pdf', repeat('9', 64), '# Licht', 'toksaT') attached;
select test.put('docT', (attached ->> 'documentId')::uuid) from n156;
select test.put('reqTZ', (select id from signature_requests where document_id = test.id('docT') and signer_profile_id = test.id('Z3')));
alter table n156 add column recent text, add column reminded text, add column by_worker text, add column withdrawn jsonb, add column after text;
update n156 set recent = remind_signature_as(test.id('Y'), test.id('reqTZ'), 'toksaT2') ->> 'reason';
select test.svc($$update signature_requests set sent_at = now() - interval '2 days' where id = test.id('reqTZ')$$);
update n156 set reminded = remind_signature_as(test.id('Y'), test.id('reqTZ'), 'toksaT2') ->> 'code';
update n156 set by_worker = withdraw_agreement_as(test.id('Z3'), test.id('docT')) ->> 'code';
update n156 set withdrawn = withdraw_agreement_as(test.id('Y'), test.id('docT'));
update n156 set after = submit_signature_as(null, 'toksaT2', null, 'Z3 Test', repeat('9', 64), '10.0.0.2', 'proef') ->> 'code';
select test.ok('N156 herinneren een keer per dag met een nieuwe link; intrekken door wie vroeg laat elk verzoek vervallen',
  (select recent = 'recent' and reminded = 'ok' and by_worker = 'not_found' and withdrawn ->> 'code' = 'ok'
          and withdrawn ->> 'emails' like '%z3@test.nl%' and after = 'token_revoked' from n156)
  and exists (select 1 from access_tokens where token_hash = 'toksaT2' and subject_id = test.id('reqTZ'))
  and (select agreement_state = 'withdrawn' from documents where id = test.id('docT'))
  and (select count(*) = 0 from signature_requests where document_id = test.id('docT') and withdrawn_at is null)
  and (select count(*) = 0 from access_tokens where subject_id = test.id('reqTZ') and revoked_at is null)
  and (select state = 'awaiting_signature' from standing_agreements where id = test.id('saT'))
  and (select (prepare_agreement_signature_as(test.id('Y'), test.id('saT')) ->> 'code') = 'ok'));

set role authenticated;
select test.as('Z3');
create temp table n157 as select
  test.throws($$insert into signatures (signature_request_id, document_hash, signer_name, signer_email, email_verified_at, ip_address, evidence)
                values (test.id('reqTZ'), 'x', 'x', 'x', now(), '10.0.0.1', '{}')$$) no_insert,
  test.throws($$update signature_requests set declined_at = now() where id = test.id('reqTZ')$$) is not false no_update,
  test.throws($$select submit_signature_as(null, 'toksaS', null, 'x', 'x', '10.0.0.1', 'x')$$) no_call,
  test.throws($$select get_signing_by_token('toksaS')$$) no_get;
reset role;
select test.ok('N157 tekenen gaat alleen via de functies, niet rechtstreeks uit de browser',
  (select no_insert and no_call and no_get from n157)
  and (select declined_at is null from signature_requests where id = test.id('reqTZ')));
set role authenticated;
select test.as('Z3');
create temp table n158 as select connection_agreements(test.id('cX1')) seen, my_signing(test.id('Z3org')) list;
reset role;
select test.ok('N158 E12 en G2 tonen het getekende document, en geen ingetrokken document',
  (select (select a -> 'signing' ->> 'state' = 'signed' and a ->> 'side' = 'worker' and jsonb_array_length(a -> 'signing' -> 'signers') = 2
             from jsonb_array_elements(seen) a where a ->> 'id' = test.id('saS')::text)
      and (select a -> 'signing' is null or a -> 'signing' = 'null'::jsonb from jsonb_array_elements(seen) a where a ->> 'id' = test.id('saT')::text)
      and jsonb_array_length(list -> 'signed') = 1 and jsonb_array_length(list -> 'mine') = 0 from n158));

-- 2.13: Buitenland en documenten. Zelf nagaan is geen verplichting en geen vrijstelling.
select test.as('P');
select test.put('pr213', create_project(target_org => test.id('A'), project_name => 'Buitenland', starts => current_date + 30,
  ends => current_date + 32));
select test.put('rCH', create_project_role(test.id('pr213'), test.id('A'), 'new', null, 'Rigger', 2::smallint, current_date + 30, current_date + 32, 'CH', '[]'));
select test.put('rBE', create_project_role(test.id('pr213'), test.id('A'), 'new', null, 'Tentenbouwer', 1::smallint, current_date + 30, current_date + 32, 'BE', '[]'));
select test.put('rDE', create_project_role(test.id('pr213'), test.id('A'), 'new', null, 'Stroom', 1::smallint, current_date + 30, current_date + 32, 'DE', '[]'));
select test.svc($$insert into bookings (id, project_id, hiring_org_id, worker_profile_id, worker_org_id, connection_id, starts_on, ends_on, work_country_code, terms_set_id, state, invited_at, responded_at)
                  values (test.put('bkCH', gen_random_uuid()), test.id('pr213'), test.id('A'), test.id('Z1'), test.id('Z1org'), test.id('cA1'), current_date + 30, current_date + 32, 'CH', test.id('tsA'), 'accepted', now(), now())$$);
select test.svc($$insert into bookings (id, project_id, hiring_org_id, worker_profile_id, worker_org_id, starts_on, ends_on, work_country_code, terms_set_id, state, invited_at)
                  values (test.put('bkBE', gen_random_uuid()), test.id('pr213'), test.id('A'), test.id('Z2'), test.id('Z2org'), current_date + 30, current_date + 32, 'BE', test.id('tsA'), 'sent', now())$$);
select test.svc($$insert into bookings (id, project_id, hiring_org_id, invite_email, invite_name, starts_on, ends_on, work_country_code, terms_set_id, state, invited_at)
                  values (test.put('bkDE', gen_random_uuid()), test.id('pr213'), test.id('A'), 'stroom@test.nl', 'Stroom', current_date + 30, current_date + 32, 'DE', test.id('tsA'), 'sent', now())$$);
create temp table n159 as select
  (select jsonb_object_agg(r.requirement_key, jsonb_build_object('state', country_item_state(i), 'due', i.due_on))
     from booking_country_items i join country_rules r on r.id = i.country_rule_id where i.booking_id = test.id('bkCH')) ch,
  (select jsonb_object_agg(r.requirement_key, country_item_state(i))
     from booking_country_items i join country_rules r on r.id = i.country_rule_id where i.booking_id = test.id('bkDE')) de,
  (select count(*) from country_rules where not is_required) not_required_rules,
  (select count(*) from booking_country_items i join country_rules r on r.id = i.country_rule_id
    where r.certainty = 'self_check' and i.state <> 'self_check') self_check_other;
select test.ok('N159 Zelf nagaan is geen verplichting en geen vrijstelling: een regel die we niet bevestigden is Zelf nagaan, en Niet nodig staat er niet in zonder officiële bron',
  (select ch -> 'a1' ->> 'state' = 'to_submit' and (ch -> 'a1' ->> 'due')::date = current_date + 30
          and ch -> 'meldeverfahren' ->> 'state' = 'to_submit' and (ch -> 'meldeverfahren' ->> 'due')::date = current_date + 22
          and not ch ? 'ch_90_days'
          and de ->> 'a1' = 'to_submit' and de ->> 'zoll' = 'self_check' and de ->> 'handwerk' = 'self_check'
          and not_required_rules = 0 and self_check_other = 0 from n159)
  and test.throws($$insert into country_rules (country_code, worker_kind, version, requirement_key, name, description, certainty, is_required, responsible_party, source_url, source_note, last_checked_at, valid_from)
                    values ('BE', 'self_employed', '1', 'x', '{}', '{}', 'self_check', false, 'worker', 'https://x', 'x', current_date, current_date)$$));

select test.as('X');
create temp table n160 as select answer_country_question(test.id('bkBE'), 'be_builds_structure', true) stranger;
select test.as('P');
alter table n160 add column wrong jsonb, add column yes jsonb, add column after_yes text, add column no jsonb, add column after_no bigint;
update n160 set wrong = answer_country_question(test.id('bkBE'), 'be_short_assignment', true);
update n160 set yes = answer_country_question(test.id('bkBE'), 'be_builds_structure', true);
update n160 set after_yes = (select country_item_state(i) from booking_country_items i join country_rules r on r.id = i.country_rule_id
                              where i.booking_id = test.id('bkBE') and r.requirement_key = 'limosa');
update n160 set no = answer_country_question(test.id('bkBE'), 'be_builds_structure', false);
update n160 set after_no = (select count(*) from booking_country_items i join country_rules r on r.id = i.country_rule_id
                             where i.booking_id = test.id('bkBE') and r.requirement_key = 'limosa');
alter table n160 add column direct boolean;
grant update on n160 to authenticated;
set role authenticated;
select test.as('Z2');
update n160 set direct = test.throws($$insert into booking_country_answers (booking_id, question_key, value, answered_by) values (test.id('bkBE'), 'be_builds_structure', true, test.id('Z2'))$$)
  and test.throws($$update booking_country_items set state = 'submitted' where booking_id = test.id('bkBE')$$);
reset role;
select test.ok('N160 een controlevraag bepaalt de items opnieuw: bij ja Limosa op Zelf nagaan, bij nee niet; alleen via de functie en alleen voor wie de klus heeft of beheert',
  (select stranger ->> 'code' = 'not_found' and wrong ->> 'code' = 'invalid_input' and yes ->> 'code' = 'ok'
          and after_yes = 'self_check' and no ->> 'code' = 'ok' and after_no = 0 and direct from n160)
  and (select count(*) = 0 from booking_country_items where booking_id = test.id('bkBE') and state = 'submitted'));

select test.put('itA1', (select i.id from booking_country_items i join country_rules r on r.id = i.country_rule_id
                          where i.booking_id = test.id('bkCH') and r.requirement_key = 'a1'));
select test.put('itMV', (select i.id from booking_country_items i join country_rules r on r.id = i.country_rule_id
                          where i.booking_id = test.id('bkCH') and r.requirement_key = 'meldeverfahren'));
select test.svc($$update booking_country_items set due_on = current_date - 1 where id = test.id('itMV')$$);
select test.as('P');
create temp table n161 as select
  (select country_item_state(i) from booking_country_items i where i.id = test.id('itMV')) late,
  (select state::text from booking_country_items where id = test.id('itMV')) stored,
  submit_country_item(test.id('itA1'), test.id('bkCH') || '/a1.pdf') company;
select test.as('Z1');
alter table n161 add column no_file jsonb, add column wrong_path jsonb, add column ok jsonb, add column again jsonb;
update n161 set no_file = submit_country_item(test.id('itA1'));
update n161 set wrong_path = submit_country_item(test.id('itA1'), test.id('bkBE') || '/a1.pdf');
update n161 set ok = submit_country_item(test.id('itA1'), test.id('bkCH') || '/a1.pdf', 'SVB-123');
update n161 set again = submit_country_item(test.id('itA1'), test.id('bkCH') || '/a1.pdf');
select test.ok('N161 een verstreken termijn is een feit bij het lezen; indienen doet de zzp''er zelf met het bewijs onder zijn klus',
  (select late = 'overdue' and stored = 'to_submit' and company ->> 'code' = 'not_found'
          and no_file ->> 'field' = 'file' and wrong_path ->> 'field' = 'file' and ok ->> 'code' = 'ok'
          and again ->> 'code' = 'conflict' from n161)
  and (select state = 'submitted' and reference = 'SVB-123' and submitted_at is not null from booking_country_items where id = test.id('itA1')));

create temp table n162 as select
  remind_country_item_as(test.id('P'), test.id('itMV')) r1,
  remind_country_item_as(test.id('P'), test.id('itMV')) r2,
  remind_country_item_as(test.id('X'), test.id('itMV')) stranger,
  remind_country_item_as(test.id('P'), test.id('itA1')) submitted;
select test.ok('N162 herinneren aan een item kan een keer per dag, door wie de klus beheert, en niet bij wat al is ingediend',
  (select r1 ->> 'code' = 'ok' and r1 ->> 'email' = 'Z1@test.nl' and r1 ->> 'countryCode' = 'CH'
          and r2 ->> 'reason' = 'recent' and stranger ->> 'code' = 'not_found' and submitted ->> 'code' = 'conflict' from n162));

set role authenticated;
select test.as('P');
create temp table n163 as select project_abroad(test.id('pr213')) planner, project_abroad(test.id('pr29')) home;
select test.as('X');
alter table n163 add column stranger jsonb, add column worker jsonb, add column other_job jsonb;
update n163 set stranger = project_abroad(test.id('pr213'));
select test.as('Z1');
update n163 set worker = job_abroad(test.id('bkCH')), other_job = job_abroad(test.id('bkBE'));
reset role;
select test.ok('N163 Buitenland toont per land de regels met bron en per persoon de items, alleen voor wie het project beheert; de zzp''er ziet alleen zijn eigen klus',
  (select (planner ->> 'active')::boolean and not (home ->> 'active')::boolean and stranger is null
          and jsonb_array_length(planner -> 'countries') = 3 and jsonb_array_length(planner -> 'people') = 3
          and (select bool_and(r ->> 'sourceUrl' like 'https://%') from jsonb_array_elements(planner -> 'countries') c,
                 jsonb_array_elements(c -> 'rules') r)
          and (select c ->> 'checkedAt' = '2026-12-10' from jsonb_array_elements(planner -> 'countries') c where c ->> 'code' = 'CH')
          and worker ->> 'code' = 'CH' and jsonb_array_length(worker -> 'items') = 2 and other_job is null from n163));

-- Documenten (E4.2): everyone on the project signs; whoever comes later gets the request, whoever is cancelled no longer counts.
create temp table n164 as select
  add_project_document_as(test.id('X'), test.id('pr213'), 'Huisreglement', test.id('A') || '/huis.pdf', repeat('a', 64), true) stranger,
  add_project_document_as(test.id('P'), test.id('pr213'), 'Huisreglement', test.id('Xorg') || '/huis.pdf', repeat('a', 64), true) wrong_path,
  add_project_document_as(test.id('P'), test.id('pr213'), 'Ter info', test.id('A') || '/info.pdf', repeat('b', 64), false) info,
  add_project_document_as(test.id('P'), test.id('pr213'), 'Huisreglement', test.id('A') || '/huis.pdf', repeat('a', 64), true) signed;
select test.put('pd1', (select (signed ->> 'documentId')::uuid from n164));
select test.put('pdReqZ1', (select (signed -> 'requests' -> 0 ->> 'requestId')::uuid from n164));
select test.svc($$insert into bookings (id, project_id, hiring_org_id, worker_profile_id, worker_org_id, starts_on, ends_on, work_country_code, terms_set_id, state, invited_at)
                  values (test.put('bkLate', gen_random_uuid()), test.id('pr213'), test.id('A'), test.id('Z2'), test.id('Z2org'), current_date + 30, current_date + 32, 'NL', test.id('tsA'), 'sent', now())$$);
select test.svc($$update bookings set state = 'accepted', responded_at = now() where id = test.id('bkLate')$$);
alter table n164 add column pending jsonb, add column late_told boolean, add column token jsonb, add column token_again jsonb;
update n164 set pending = pending_signature_requests(test.id('bkLate')),
                late_told = exists (select 1 from notifications where profile_id = test.id('Z2') and kind = 'signature_requested' and subject_id = test.id('pd1'));
update n164 set token = issue_signature_token_as(test.id('P'), test.id('pdReqZ1'), 'tokpd1');
update n164 set token_again = issue_signature_token_as(test.id('P'), test.id('pdReqZ1'), 'tokpd1b');
select test.ok('N164 een document voor iedereen: een verzoek per persoon die de klus accepteerde, ook wie later komt; ter informatie zonder verzoek',
  (select stranger ->> 'code' = 'not_found' and wrong_path ->> 'field' = 'file'
          and info ->> 'code' = 'ok' and jsonb_array_length(info -> 'requests') = 0
          and jsonb_array_length(signed -> 'requests') = 1 and signed -> 'requests' -> 0 ->> 'email' = 'Z1@test.nl'
          and jsonb_array_length(pending) = 1 and late_told and token ->> 'code' = 'ok' and token_again ->> 'code' = 'conflict' from n164)
  and (select state = 'added' and not requires_all_signatures from documents where id = (select (info ->> 'documentId')::uuid from n164))
  and (select count(*) = 2 from signature_requests where document_id = test.id('pd1') and withdrawn_at is null));

select test.svc($$update bookings set state = 'cancelled', cancelled_at = now(), cancelled_by_side = 'hiring_org', cancel_reason = 'Test' where id = test.id('bkLate')$$);
create temp table n165 as select
  (select count(*) from signature_requests where document_id = test.id('pd1') and withdrawn_at is null) open_after_cancel,
  submit_signature_as(null, 'tokpd1', null, 'Z1 Test', repeat('a', 64), '10.0.0.1', 'test') signed;
alter table n165 add column doc_state text, add column withdraw jsonb, add column after jsonb, add column z1_status text;
update n165 set doc_state = (select state::text from documents where id = test.id('pd1'));
update n165 set withdraw = withdraw_agreement_as(test.id('P'), test.id('pd1'));
grant update on n165 to authenticated;
set role authenticated;
select test.as('P');
update n165 set after = project_documents(test.id('pr213'));
reset role;
update n165 set z1_status = (select signing_status(sr, d) from signature_requests sr join documents d on d.id = sr.document_id where sr.id = test.id('pdReqZ1'));
select test.ok('N165 wie geannuleerd is telt niet mee; getekend is het als de rest tekende; intrekken laat staan wat getekend is',
  (select open_after_cancel = 1 and signed ->> 'complete' = 'true' and doc_state = 'signed' and withdraw ->> 'code' = 'ok'
          and z1_status = 'signed'
          and (select (d ->> 'signed')::int = 1 and (d ->> 'total')::int = 1 and d ->> 'withdrawnAt' is not null
                 from jsonb_array_elements(after) d where d ->> 'id' = test.id('pd1')::text) from n165));

select test.svc($$insert into access_tokens (purpose, subject_id, email, token_hash, expires_at, created_by)
                  values ('booking_invite', test.id('bkBE'), 'Z2@test.nl', 'tokjob213', now() + interval '7 days', test.id('P'))$$);
select test.ok('N166 de link van de klus toont wat er in het buitenland gevraagd wordt, zonder in te loggen; in Nederland niets',
  (select get_job_by_token('tokjob213') -> 'job' -> 'abroad' ->> 'code' = 'BE')
  and (select jsonb_array_length(get_job_by_token('tokjob213') -> 'job' -> 'abroad' -> 'questions') = 1)
  and (select booking_abroad(test.id('bkLate')) is null));

-- B.6: a report changes nothing, only the admin reads it, and the answer goes back with the report.
create temp table n167_rule as select id, last_checked_at, version from country_rules
 where country_code = 'CH' and requirement_key = 'a1' and valid_until is null limit 1;
create temp table n167_count as select count(*) n from country_rules;
create temp table n167 (rule_report text, source_report text, empty text, no_subject text, direct_read boolean, direct_write boolean,
                        tenth text, eleventh text);
grant select on n167_rule to authenticated;
grant update, insert on n167 to authenticated;
select test.as('P');
set role authenticated;
insert into n167 (rule_report, source_report, empty, no_subject) values (
  report_content('country_rule', (select id from n167_rule), 'Iets anders', '9', 'https://elders.example', '/projecten/:id/buitenland',
                 'De termijn is nu 10 dagen.'),
  report_content('source', null, 'Belastingdienst, Toelichting', '2027.1', 'https://www.belastingdienst.nl/x', '/projecten/:id/afronden',
                 'Er is een nieuwe uitgave.'),
  report_content('source', null, 'Iets', '1', null, '/x', '   '),
  report_content('source', null, '  ', '1', null, '/x', 'Wel een bericht'));
update n167 set direct_read = test.throws($$select count(*) from content_reports$$),
                direct_write = test.throws($$insert into content_reports (email, kind, subject, message) values ('x@x.nl', 'source', 'x', 'x')$$);
update n167 set tenth = (select max(r) from (select report_content('source', null, 'Bron ' || g, '1', null, '/x', 'Bericht') r
                                              from generate_series(1, 8) g) s);
update n167 set eleventh = report_content('source', null, 'Bron 11', '1', null, '/x', 'Bericht');
reset role;
select test.ok('N167 een melding verandert niets aan de regel; de regel zelf geeft de naam, de versie en de bron; alleen via de functie',
  (select rule_report = 'ok' and source_report = 'ok' and empty = 'invalid_input' and no_subject = 'invalid_input'
          and direct_read and direct_write from n167)
  and (select count(*) = (select n from n167_count) from country_rules)
  and (select c.last_checked_at = r.last_checked_at and c.version = r.version from country_rules c join n167_rule r on r.id = c.id)
  and (select kind = 'country_rule' and country_code = 'CH' and subject <> 'Iets anders' and version = (select version from n167_rule)
          and source_url <> 'https://elders.example' and page = '/projecten/:id/buitenland' and state = 'new'
          and email = (select email from profiles where id = test.id('P'))
         from content_reports where country_rule_id = (select id from n167_rule)));
select test.ok('N168 hooguit tien meldingen per persoon per dag',
  (select tenth = 'ok' and eleventh = 'rate_limited' from n167)
  and (select count(*) = 10 from content_reports where profile_id = test.id('P')));

create temp table n169 (open_list jsonb, no_code jsonb, customer jsonb, dates jsonb, from_browser boolean);
grant update, insert on n169 to authenticated;
insert into n169 default values;
select test.as('O');
select set_config('request.jwt.claim.aal', 'aal2', false);
set role authenticated;
update n169 set open_list = admin_reports(true), dates = admin_check_dates(),
                from_browser = test.throws($$select admin_answer_report_as(auth.uid(), gen_random_uuid(), 'x')$$);
reset role;
select set_config('request.jwt.claim.aal', '', false);
set role authenticated;
update n169 set no_code = admin_reports(true);
reset role;
select test.as('P');
select set_config('request.jwt.claim.aal', 'aal2', false);
set role authenticated;
update n169 set customer = coalesce(admin_reports(false), admin_check_dates());
reset role;
select set_config('request.jwt.claim.aal', '', false);
select test.ok('N169 alleen de beheerder met de code leest de meldingen en de controledata',
  (select jsonb_array_length(open_list) = 10 and no_code is null and customer is null and from_browser
          and dates -> 'checklist' ->> 'version' is not null and dates ? 'threshold'
          and exists (select 1 from jsonb_array_elements(dates -> 'countries') c where c ->> 'country' = 'CH' and c ->> 'version' = '1')
     from n169));

create temp table n170 as select
  admin_answer_report_as(test.id('P'), (select id from content_reports where country_rule_id is not null), 'Klopt') by_customer,
  admin_answer_report_as(test.id('O'), (select id from content_reports where country_rule_id is not null), '  ') empty,
  admin_answer_report_as(test.id('O'), (select id from content_reports where country_rule_id is not null),
                         'We hebben het nagekeken. Er komt een nieuwe versie.') answered;
alter table n170 add column again jsonb;
update n170 set again = admin_answer_report_as(test.id('O'), (select id from content_reports where country_rule_id is not null), 'Nog eens');
select test.ok('N170 antwoorden zet de melding op Beantwoord met ons antwoord erbij, een keer, en staat in het logboek',
  (select by_customer ->> 'result' = 'not_found' and empty ->> 'result' = 'invalid_input' and answered ->> 'result' = 'ok'
          and answered ->> 'email' = (select email from profiles where id = test.id('P')) and answered ->> 'country_code' = 'CH'
          and again ->> 'result' = 'already_answered' from n170)
  and (select state = 'answered' and answer = 'We hebben het nagekeken. Er komt een nieuwe versie.' and answered_by = test.id('O')
         from content_reports where country_rule_id is not null)
  and (select count(*) = 1 from audit_log where table_name = 'content_reports' and action = 'admin_answer_report' and actor_id = test.id('O')));

-- ------------------------------------------------------------------ 2.14 de uitvraag
create function test.resp(item text, rc text) returns uuid language sql stable security definer as
  $$ select id from public.inquiry_responses where inquiry_item_id = test.id(item) and recipient_id = test.id(rc) $$;
create function test.inq_hash(rc text) returns text language sql stable security definer as
  $$ select md5(test.id(rc)::text) || md5(test.id(rc)::text || 'b') $$;
select test.svc($$insert into connections (id, hiring_org_id, worker_org_id, worker_profile_id, initiated_by_side, state, accepted_at)
                  values (test.put('c14z2', gen_random_uuid()), test.id('A'), test.id('Z2org'), test.id('Z2'), 'hiring_org', 'active', now())$$);
select test.put('sa14', (select id from standing_agreements where connection_id = test.id('cA1') and state = 'signed'
                           and effective_from <= current_date + 60 order by effective_from desc limit 1));
select test.as('P');
set role authenticated;
select test.put('pr14', create_project(target_org => test.id('A'), project_name => 'Zomerfeest', starts => current_date + 60, ends => current_date + 63));
select test.put('r14a', create_project_role(test.id('pr14'), test.id('A'), 'new', null, 'Licht', 1::smallint, current_date + 60, current_date + 63, 'NL', '[]'));
select test.put('r14b', create_project_role(test.id('pr14'), test.id('A'), 'new', null, 'Geluid', 2::smallint, current_date + 60, current_date + 63, 'NL', '[]'));
create temp table n171 as select
  (select to_jsonb(s) from save_inquiry_draft(test.id('A'), null, 'Zomer', 'Kun je?', current_date + 5,
     jsonb_build_array(jsonb_build_object('roleId', test.id('r14a'), 'startsOn', current_date + 60, 'endsOn', current_date + 63, 'places', 1),
                       jsonb_build_object('roleId', test.id('r14b'), 'startsOn', current_date + 60, 'endsOn', current_date + 63, 'places', 2)),
     array[test.id('cA1'), test.id('c14z2')]) s) saved,
  (select to_jsonb(s) from save_inquiry_draft(test.id('A'), null, null, null, null,
     jsonb_build_array(jsonb_build_object('roleId', test.id('r14a'), 'startsOn', current_date + 59, 'endsOn', current_date + 63)), '{}') s) outside,
  (select to_jsonb(s) from save_inquiry_draft(test.id('A'), null, null, null, null, '[]', array[test.id('cZ2')]) s) ended_person,
  inquiry_draft_context(test.id('A')) ctx;
reset role;
select test.put('inq14', (saved ->> 'inquiry_id')::uuid) from n171;
select test.as('L');
set role authenticated;
create temp table n171b as select (select code from save_inquiry_draft(test.id('A'))) lead, inquiry_draft(test.id('inq14')) lead_draft,
  inquiry_overview(test.id('A')) lead_list;
reset role;
select test.as('Z1');
set role authenticated;
create temp table n171c as select my_inquiries(test.id('Z1org')) list, my_inquiry(test.id('inq14')) one;
reset role;
select test.ok('N171 een concept bewaren: de regels binnen de dagen van de rol, alleen mensen uit het netwerk, alleen eigenaar of planner, en de zzp''er ziet het nog niet',
  (select saved ->> 'code' = 'ok' and outside ->> 'code' = 'invalid_input' and outside ->> 'field' = 'items'
          and ended_person ->> 'field' = 'who'
          and exists (select 1 from jsonb_array_elements(ctx -> 'projects') p, jsonb_array_elements(p -> 'roles') r
                       where r ->> 'id' = test.id('r14b')::text and (r ->> 'needed')::int = 2)
          and exists (select 1 from jsonb_array_elements(ctx -> 'people') x where x ->> 'connectionId' = test.id('c14z2')::text)
          and not exists (select 1 from jsonb_array_elements(ctx -> 'people') x where x ->> 'connectionId' = test.id('cZ2')::text)
     from n171)
  and (select lead = 'not_found' and lead_draft is null and lead_list is null from n171b)
  and (select list = '[]'::jsonb and one is null from n171c)
  and (select count(*) = 2 from inquiry_items where inquiry_id = test.id('inq14'))
  and (select count(*) = 2 from inquiry_recipients where inquiry_id = test.id('inq14')));

create temp table n172 as select send_inquiry_as(test.id('L'), test.id('inq14'), '{}'::jsonb) by_lead;
alter table n172 add column sent jsonb, add column again jsonb;
update n172 set sent = send_inquiry_as(test.id('P'), test.id('inq14'),
  (select jsonb_object_agg(x, md5(x) || md5(x || 'b')) from jsonb_array_elements_text(inquiry_recipient_ids_as(test.id('P'), test.id('inq14'))) x));
update n172 set again = send_inquiry_as(test.id('P'), test.id('inq14'), '{}');
select test.put('rc14z1', (select id from inquiry_recipients where inquiry_id = test.id('inq14') and connection_id = test.id('cA1')));
select test.put('rc14z2', (select id from inquiry_recipients where inquiry_id = test.id('inq14') and connection_id = test.id('c14z2')));
select test.put('it14a', (select id from inquiry_items where inquiry_id = test.id('inq14') and project_role_id = test.id('r14a')));
select test.put('it14b', (select id from inquiry_items where inquiry_id = test.id('inq14') and project_role_id = test.id('r14b')));
select test.ok('N172 versturen: alleen eigenaar of planner, een link en een melding per persoon, de termijn erbij, daarna wijzigt hij niet',
  (select by_lead ->> 'code' = 'not_found' and sent ->> 'code' = 'ok' and jsonb_array_length(sent -> 'recipients') = 2
          and (sent ->> 'feedbackBy')::date = current_date + 5 and again ->> 'code' = 'conflict' from n172)
  and (select state = 'sent' and sent_at is not null from inquiries where id = test.id('inq14'))
  and (select count(*) = 2 from access_tokens where purpose = 'inquiry'
         and token_hash in (test.inq_hash('rc14z1'), test.inq_hash('rc14z2')))
  and (select count(*) = 2 from notifications where kind = 'inquiry_received' and subject_id = test.id('inq14')));

select test.as('Z2');
set role authenticated;
create temp table n173 as select my_inquiry(test.id('inq14')) z2, my_inquiries(test.id('Z2org')) z2list;
reset role;
select test.as('X');
set role authenticated;
create temp table n173b as select my_inquiry(test.id('inq14')) x_one, inquiry_detail(test.id('inq14')) x_detail;
reset role;
create temp table n173c as select
  get_inquiry_by_token(test.inq_hash('rc14z1'), null) anon,
  get_inquiry_by_token(test.inq_hash('rc14z1'), test.id('Z2')) other,
  get_inquiry_by_token(test.inq_hash('rc14z1'), test.id('Z1')) mine,
  get_inquiry_by_token(md5('nope') || md5('niet'), null) wrong;
select test.ok('N173 iedereen ziet alleen zijn eigen lijst, ook met de link; een ander account en een buitenstaander zien niets',
  (select jsonb_array_length(z2 -> 'items') = 2 and not (z2 ? 'recipients') and position('Z1 Test' in z2::text) = 0
          and jsonb_array_length(z2list) = 1 from n173)
  and (select x_one is null and x_detail is null from n173b)
  and (select anon ->> 'code' = 'ok' and anon ->> 'status' = 'ok' and anon ->> 'inquiryId' is null
          and jsonb_array_length(anon -> 'inquiry' -> 'items') = 2
          and other ->> 'status' = 'wrong_account' and mine ->> 'status' = 'mine'
          and mine ->> 'inquiryId' = test.id('inq14')::text and wrong ->> 'code' = 'token_invalid' from n173c)
  and (select viewed_at is not null from inquiry_recipients where id = test.id('rc14z2')));

create temp table n174 as select
  respond_to_inquiry_as(test.id('X'), test.id('inq14'), jsonb_build_array(jsonb_build_object('itemId', test.id('it14a'), 'answer', 'yes'))) outsider,
  respond_to_inquiry_as(test.id('Z2'), test.id('inq14'), jsonb_build_array(jsonb_build_object('itemId', test.id('it14b'), 'answer', 'partly',
    'days', jsonb_build_array(current_date + 59)))) outside_days;
alter table n174 add column z1 jsonb, add column z2 jsonb, add column z1_again jsonb;
update n174 set z1 = respond_to_inquiry_as(test.id('Z1'), test.id('inq14'), jsonb_build_array(
  jsonb_build_object('itemId', test.id('it14a'), 'answer', 'yes', 'agreementId', test.id('sa14')),
  jsonb_build_object('itemId', test.id('it14b'), 'answer', 'yes', 'note', 'Graag',
                     'terms', jsonb_build_object('rate_cents', 40000, 'rate_unit', 'day', 'hours_per_day', 10), 'termsNote', 'Lange dagen')));
update n174 set z2 = respond_to_inquiry_as(test.id('Z2'), test.id('inq14'), jsonb_build_array(
  jsonb_build_object('itemId', test.id('it14a'), 'answer', 'yes'),
  jsonb_build_object('itemId', test.id('it14b'), 'answer', 'partly', 'days', jsonb_build_array(current_date + 62, current_date + 60))));
update n174 set z1_again = respond_to_inquiry_as(test.id('Z1'), test.id('inq14'), jsonb_build_array(
  jsonb_build_object('itemId', test.id('it14a'), 'answer', 'yes', 'agreementId', test.id('sa14'), 'note', 'Toch met een opmerking')));
select test.ok('N174 antwoorden per regel: ja, deels met de eigen dagen of andere voorwaarden; een ja geldt tot de vroegste datum; aanpassen kan; de mail hooguit een keer per dag',
  test.id('sa14') is not null
  and (select outsider ->> 'code' = 'not_found' and outside_days ->> 'field' = 'days'
          and z1 ->> 'code' = 'ok' and z2 ->> 'code' = 'ok' and z1_again ->> 'code' = 'ok'
          and (z1 ->> 'validUntil')::date = least(current_date + 5, current_date + (select hold_days from profiles where id = test.id('Z1')))
          and jsonb_array_length(z1 -> 'mailTo') >= 2 and z2 -> 'mailTo' = '[]'::jsonb from n174)
  and (select available_days = array[current_date + 60, current_date + 62] from inquiry_responses where id = test.resp('it14b', 'rc14z2'))
  and (select proposed_terms_set_id is not null and terms_note = 'Lange dagen' and note = 'Graag' from inquiry_responses where id = test.resp('it14b', 'rc14z1'))
  and (select changed_at is not null and note = 'Toch met een opmerking' from inquiry_responses where id = test.resp('it14a', 'rc14z1'))
  and (select count(*) >= 3 from notifications where kind = 'inquiry_answered' and subject_id = test.id('inq14')));

-- De controle van de stap: een dag die wordt vastgehouden is bezet voor een ander bedrijf, niet voor het bedrijf dat vraagt.
select test.as('P');
set role authenticated;
create temp table n175 as select
  (select is_available from network_availability(test.id('Z1'), current_date + 60, current_date + 63) where day = current_date + 61) own_z1,
  (select is_available from network_availability(test.id('Z2'), current_date + 60, current_date + 63) where day = current_date + 60) own_z2;
reset role;
select test.as('X');
set role authenticated;
create temp table n175b as select
  (select is_available from network_availability(test.id('Z1'), current_date + 60, current_date + 63) where day = current_date + 61) other_z1,
  (select is_available from network_availability(test.id('Z2'), current_date + 60, current_date + 63) where day = current_date + 61) other_z2;
reset role;
select test.ok('N175 een dag die wordt vastgehouden is bezet voor een ander bedrijf, niet voor het bedrijf dat vraagt',
  (select own_z1 and own_z2 from n175) and (select not other_z1 and not other_z2 from n175b));

create temp table n176 as select assign_inquiry_as(test.id('L'), test.resp('it14a', 'rc14z1'), 'assign') by_lead;
alter table n176 add column z1a jsonb, add column full_line jsonb, add column z2a_no jsonb, add column z2b jsonb,
                 add column z1b jsonb, add column twice jsonb;
update n176 set z1a = assign_inquiry_as(test.id('P'), test.resp('it14a', 'rc14z1'), 'assign');
update n176 set full_line = assign_inquiry_as(test.id('P'), test.resp('it14a', 'rc14z2'), 'assign');
update n176 set z2a_no = assign_inquiry_as(test.id('P'), test.resp('it14a', 'rc14z2'), 'not_this_time');
update n176 set z2b = assign_inquiry_as(test.id('P'), test.resp('it14b', 'rc14z2'), 'assign');
select test.svc($$update inquiry_responses set valid_until = current_date - 1 where id = test.resp('it14b', 'rc14z1')$$);
update n176 set z1b = assign_inquiry_as(test.id('P'), test.resp('it14b', 'rc14z1'), 'assign', array[md5('job14') || md5('b14')]);
update n176 set twice = assign_inquiry_as(test.id('P'), test.resp('it14a', 'rc14z1'), 'assign');
select test.ok('N176 toewijzen: binnen de termijn een geaccepteerde klus op de afspraak, daarna een uitnodiging met zijn voorwaarden, zonder afspraak een concept per reeks dagen; een volle regel en twee keer kan niet',
  (select by_lead ->> 'code' = 'not_found' and z1a ->> 'result' = 'accepted' and full_line ->> 'reason' = 'full'
          and z2a_no ->> 'result' = 'not_this_time' and z2b ->> 'result' = 'draft' and jsonb_array_length(z2b -> 'jobs') = 2
          and z1b ->> 'result' = 'invited' and twice ->> 'reason' = 'decided' from n176)
  and (select state = 'accepted' and origin = 'inquiry' and standing_agreement_id = test.id('sa14')
          and terms_set_id = (select terms_set_id from standing_agreements where id = test.id('sa14'))
          and terms_confirmed_at is not null and starts_on = current_date + 60 and ends_on = current_date + 63
          and exists (select 1 from booking_roles br where br.booking_id = bookings.id and br.project_role_id = test.id('r14a'))
         from bookings where inquiry_response_id = test.resp('it14a', 'rc14z1'))
  and (select array_agg(starts_on order by starts_on) = array[current_date + 60, current_date + 62] and bool_and(state = 'draft')
         from bookings where inquiry_response_id = test.resp('it14b', 'rc14z2'))
  and (select state = 'sent' and terms_set_id = (select proposed_terms_set_id from inquiry_responses where id = test.resp('it14b', 'rc14z1'))
          and exists (select 1 from access_tokens t where t.purpose = 'booking_invite' and t.subject_id = bookings.id
                        and t.token_hash = md5('job14') || md5('b14'))
          and exists (select 1 from terms_proposals tp where tp.booking_id = bookings.id and tp.side = 'hiring_org' and tp.state = 'open')
         from bookings where inquiry_response_id = test.resp('it14b', 'rc14z1'))
  and (select outcome = 'not_this_time' from inquiry_responses where id = test.resp('it14a', 'rc14z2'))
  and (select (booking_inquiry(id) ->> 'answer') = 'yes' and (booking_inquiry(id) ->> 'withinTerm')::boolean
         from bookings where inquiry_response_id = test.resp('it14a', 'rc14z1')));

select test.as('P');
set role authenticated;
create temp table n177 as select inquiry_overview(test.id('A')) list, inquiry_detail(test.id('inq14')) detail;
reset role;
alter table n177 add column closed jsonb, add column again jsonb, add column late jsonb;
update n177 set closed = close_inquiry_as(test.id('P'), test.id('inq14'), 'close');
update n177 set again = close_inquiry_as(test.id('P'), test.id('inq14'), 'cancel'),
                late = respond_to_inquiry_as(test.id('Z2'), test.id('inq14'), jsonb_build_array(jsonb_build_object('itemId', test.id('it14a'), 'answer', 'no')));
select test.ok('N177 E13 en E15 tellen de antwoorden en plekken; sluiten geeft iedereen een uitkomst en een bericht, daarna antwoorden kan niet',
  (select exists (select 1 from jsonb_array_elements(list) x where x ->> 'id' = test.id('inq14')::text
                    and (x ->> 'assigned')::int = 3 and (x ->> 'places')::int = 3 and (x ->> 'answered')::int = 2)
          and jsonb_array_length(detail -> 'responses') = 4 and jsonb_array_length(detail -> 'recipients') = 2
          and closed ->> 'code' = 'ok' and jsonb_array_length(closed -> 'recipients') = 2
          and again ->> 'reason' = 'closed' and late ->> 'reason' = 'closed' from n177)
  and (select state = 'closed' and closed_at is not null from inquiries where id = test.id('inq14'))
  and (select count(*) = 0 from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
        where it.inquiry_id = test.id('inq14') and r.outcome is null)
  and (select count(*) = 2 from notifications where kind = 'inquiry_closed' and subject_id = test.id('inq14')));

select test.as('P');
set role authenticated;
select test.put('inq14b', (select inquiry_id from save_inquiry_draft(test.id('A'), null, 'Najaar', null, null,
  jsonb_build_array(jsonb_build_object('roleId', test.id('r14b'), 'startsOn', current_date + 60, 'endsOn', current_date + 61)),
  array[test.id('cA1'), test.id('c14z2')])));
reset role;
create temp table n178 as select send_inquiry_as(test.id('P'), test.id('inq14b'),
  (select jsonb_object_agg(x, md5(x) || md5(x || 'c')) from jsonb_array_elements_text(inquiry_recipient_ids_as(test.id('P'), test.id('inq14b'))) x)) sent;
alter table n178 add column reminded jsonb, add column again jsonb, add column one jsonb, add column lapsed jsonb, add column cancelled jsonb;
update n178 set reminded = remind_inquiry_as(test.id('P'), test.id('inq14b'));
update n178 set again = remind_inquiry_as(test.id('P'), test.id('inq14b')),
                one = remind_inquiry_as(test.id('P'), test.id('inq14b'), (select id from inquiry_recipients where inquiry_id = test.id('inq14b') limit 1));
select test.svc($$update inquiries set feedback_by = current_date - 1 where id = test.id('inq14b')$$);
update n178 set lapsed = respond_to_inquiry_as(test.id('Z2'), test.id('inq14b'), jsonb_build_array(jsonb_build_object(
  'itemId', (select id from inquiry_items where inquiry_id = test.id('inq14b')), 'answer', 'yes')));
update n178 set cancelled = close_inquiry_as(test.id('P'), test.id('inq14b'), 'cancel');
select test.ok('N178 wie al op het project staat krijgt de regel niet; herinneren hooguit een keer per dag; na de datum antwoorden kan niet; intrekken laat de uitvraag vervallen en de links werken niet meer',
  (select sent ->> 'code' = 'ok' and jsonb_array_length(sent -> 'recipients') = 1 and jsonb_array_length(reminded -> 'recipients') = 1 and again -> 'recipients' = '[]'::jsonb
          and one ->> 'reason' = 'reminded' and lapsed ->> 'reason' = 'lapsed' and cancelled ->> 'state' = 'cancelled' from n178)
  and (select state = 'cancelled' from inquiries where id = test.id('inq14b'))
  and (select bool_and(revoked_at is not null) from access_tokens where purpose = 'inquiry'
        and subject_id in (select id from inquiry_recipients where inquiry_id = test.id('inq14b')))
  and not exists (select 1 from inquiry_recipients where inquiry_id = test.id('inq14b') and connection_id = test.id('cA1'))
  and (select count(*) = 1 from notifications where kind = 'inquiry_cancelled' and subject_id = test.id('inq14b')));

select test.svc($$update org_entitlements set valid_until = current_date - 1 where org_id = test.id('A')$$);

-- ------------------------------------------------------------------ 2.15 ketens
-- Z1 does a job for A and takes Z2 along. Z1 hires through his own business; A sees the chain only through
-- chain_for_booking and project_chain.
select test.svc($$update org_entitlements set valid_until = current_date + 200 where org_id = test.id('A')$$);
select test.svc($$update organizations set can_host_projects = true where id = test.id('Z1org')$$);
select test.svc($$insert into connections (id, hiring_org_id, worker_org_id, worker_profile_id, initiated_by_side, state, accepted_at)
                  values (test.put('c15z2', gen_random_uuid()), test.id('Z1org'), test.id('Z2org'), test.id('Z2'), 'hiring_org', 'active', now())$$);
select test.as('P');
set role authenticated;
select test.put('pr15', create_project(target_org => test.id('A'), project_name => 'Najaarsfeest', starts => current_date + 70, ends => current_date + 74));
select test.put('r15', create_project_role(test.id('pr15'), test.id('A'), 'new', null, 'Rigger', 1::smallint, current_date + 70, current_date + 74, 'NL', '[]'));
reset role;
select test.svc($$insert into bookings (id, project_id, hiring_org_id, worker_profile_id, worker_org_id, connection_id,
                    starts_on, ends_on, terms_set_id, state, invited_at, responded_at)
                  values (test.put('b15', gen_random_uuid()), test.id('pr15'), test.id('A'), test.id('Z1'), test.id('Z1org'), test.id('cA1'),
                          current_date + 70, current_date + 73,
                          (select terms_set_id from standing_agreements where id = test.id('sa14')), 'accepted', now(), now())$$);
select test.svc($$insert into booking_roles (booking_id, project_role_id) values (test.id('b15'), test.id('r15'))$$);

select test.as('Z1');
set role authenticated;
select test.put('r15z', create_project_role(test.id('pr15'), test.id('Z1org'), 'new', null, 'Stagehand', 1::smallint, current_date + 70, current_date + 73, 'NL', '[]'));
create temp table n179 as select
  crew_hire_context(test.id('b15')) ctx,
  (select to_jsonb(s) from save_booking_draft(test.id('pr15'), null, test.id('c15z2'), null, null, array[test.id('r15z')],
     current_date + 70, current_date + 72, null, null, null,
     jsonb_build_object('rate_cents', 2800, 'rate_unit', 'hour', 'payment_term_days', 30), null,
     test.id('b15'), 'own', null) s) saved,
  (select to_jsonb(s) from save_booking_draft(test.id('pr15'), null, test.id('c15z2'), null, null, array[test.id('r15z')],
     current_date + 70, current_date + 74, null, null, null, null, null, test.id('b15'), 'own', null) s) outside,
  (select to_jsonb(s) from save_booking_draft(test.id('pr15'), null, test.id('c15z2'), null, null, array[test.id('r15')],
     current_date + 70, current_date + 72, null, null, null, null, null, test.id('b15'), 'own', null) s) their_role,
  (select to_jsonb(s) from save_booking_draft(test.id('pr15'), null, null, (select email from profiles where id = test.id('Z1')), null,
     array[test.id('r15z')], current_date + 70, current_date + 72, null, null, null, null, null, test.id('b15'), 'own', null) s) himself,
  (select to_jsonb(s) from save_booking_draft(test.id('pr15'), null, test.id('c15z2'), null, null, array[test.id('r15z')],
     current_date + 70, current_date + 72) s) no_parent;
reset role;
select test.put('bk15', (saved ->> 'booking_id')::uuid) from n179;
select test.as('Z2');
set role authenticated;
create temp table n179b as select crew_hire_context(test.id('b15')) ctx,
  (select to_jsonb(s) from save_booking_draft(test.id('pr15'), null, test.id('c15z2'), null, null, '{}',
     current_date + 70, current_date + 72, null, null, null, null, null, test.id('b15'), 'own', null) s) other;
reset role;
select test.ok('N179 iemand meenemen kan alleen onder je eigen geaccepteerde klus, in hetzelfde project, binnen je eigen dagen, met je eigen rollen en je eigen netwerk',
  (select ctx -> 'project' ->> 'org_id' = test.id('Z1org')::text and (ctx -> 'project' ->> 'ends_on')::date = current_date + 73
          and ctx -> 'parent' ->> 'org_name' is not null
          and exists (select 1 from jsonb_array_elements(ctx -> 'candidates') c where c ->> 'connection_id' = test.id('c15z2')::text)
          and not exists (select 1 from jsonb_array_elements(ctx -> 'candidates') c where c ->> 'connection_id' = test.id('cA1')::text)
          and saved ->> 'code' = 'ok' and outside ->> 'field' = 'dates' and their_role ->> 'field' = 'roles'
          and himself ->> 'field' = 'who' and no_parent ->> 'code' = 'not_found' from n179)
  and (select ctx is null and other ->> 'code' = 'not_found' from n179b)
  and (select parent_booking_id = test.id('b15') and chain_kind = 'subcontract' and hiring_org_id = test.id('Z1org')
          and supervision = 'own' and state = 'draft' from bookings where id = test.id('bk15')));

create temp table n180 as select
  (select to_jsonb(s) from send_booking_invite(test.id('Z1'), test.id('bk15'), md5('n180') || md5('n180b')) s) direct,
  (select to_jsonb(s) from create_sub_booking(test.id('P'), test.id('bk15'), md5('n180') || md5('n180b')) s) by_company;
alter table n180 add column sent jsonb;
update n180 set sent = (select to_jsonb(s) from create_sub_booking(test.id('Z1'), test.id('bk15'), md5('n180') || md5('n180b')) s);
select test.ok('N180 versturen in een keten gaat alleen via create-sub-booking, door de hoofdopdrachtnemer, en telt een gratis dossier af',
  (select direct ->> 'code' = 'not_found' and by_company ->> 'code' = 'not_found' and sent ->> 'code' = 'ok' from n180)
  and (select state = 'sent' from bookings where id = test.id('bk15'))
  and (select free_dossiers_used >= 1 from organizations where id = test.id('Z1org'))
  and exists (select 1 from access_tokens where purpose = 'booking_invite' and subject_id = test.id('bk15')));

select test.as('P');
set role authenticated;
create temp table n181 as select project_chain(test.id('pr15')) before;
reset role;
select test.svc($$update bookings set state = 'accepted', responded_at = now(), worker_org_id = test.id('Z2org') where id = test.id('bk15')$$);
select test.svc($$insert into dossiers (id, booking_id, state, checklist_version_id)
                  values (test.put('d15', gen_random_uuid()), test.id('bk15'), 'draft',
                          (select id from checklist_versions where is_current))$$);
select test.as('P');
set role authenticated;
create temp table n181b as select project_chain(test.id('pr15')) chain,
  (select count(*) from bookings where id = test.id('bk15')) sub_rows,
  (select count(*) from dossiers where booking_id = test.id('bk15')) dossier_rows,
  (select count(*) from terms_sets ts join bookings b on b.terms_set_id = ts.id where b.id = test.id('bk15')) terms_rows,
  (select count(*) from project_roles where id = test.id('r15z')) role_rows;
reset role;
select test.ok('N181 het bedrijf erboven ziet een aantal en ja of nee, nooit een uitkomst: geen dossier, antwoorden, afspraken, prijs of rol van de schakel, wel de prijs van zijn eigen klus',
  (select before -> 'roots' = '[]'::jsonb from n181)
  and (select jsonb_array_length(chain -> 'roots') = 1
          and chain -> 'roots' -> 0 -> 'links' -> 0 ->> 'booking_id' = test.id('bk15')::text
          and not (chain -> 'roots' -> 0 -> 'links' -> 0) ? 'rate_cents'
          and chain -> 'roots' -> 0 ->> 'rate_cents' is not null and not chain ? 'referrals'
          and chain -> 'roots' -> 0 -> 'links' -> 0 ->> 'missing_required_certificates' = '0'
          and chain -> 'roots' -> 0 -> 'links' -> 0 ->> 'has_locked_dossier' = 'false'
          and chain -> 'roots' -> 0 -> 'links' -> 0 -> 'role_names' = '["Stagehand"]'::jsonb
          and position('supervision' in chain::text) = 0 and position('outcome' in chain::text) = 0
          and sub_rows = 0 and dossier_rows = 0 and terms_rows = 0 and role_rows = 0 from n181b));

select test.as('L');
set role authenticated;
create temp table n182 as select project_chain(test.id('pr15')) lead_other;
reset role;
select test.as('Z2');
set role authenticated;
create temp table n182b as select (select count(*) from chain_for_booking(test.id('b15'))) up_rows,
  project_chain(test.id('pr15')) z2_chain, crew_for_job(test.id('b15')) z2_crew;
reset role;
select test.as('Z1');
set role authenticated;
create temp table n182c as select crew_for_job(test.id('b15')) crew, (select count(*) from chain_for_booking(test.id('bk15'))) own_down,
  project_chain(test.id('pr15')) z1_chain;
reset role;
select test.ok('N182 elke schakel ziet omlaag en niemand ziet omhoog; een collega zonder die rol ziet niets',
  (select lead_other is null from n182)
  and (select up_rows = 0 and z2_chain is null and z2_crew = '[]'::jsonb from n182b)
  and (select jsonb_array_length(crew) = 1 and crew -> 0 ->> 'booking_id' = test.id('bk15')::text
          and own_down = 0 and z1_chain is null from n182c));

select test.svc($$update dossiers set state = 'locked', locked_at = now(), locked_by = test.id('Z1'), snapshot = '{}',
                    snapshot_hash = md5('d15'), answers_confirmed_by = test.id('Z1') where id = test.id('d15')$$);
select test.as('P');
set role authenticated;
create temp table n183 as select project_chain(test.id('pr15')) chain;
reset role;
select test.ok('N183 een vastgelegd dossier van een schakel staat als ja, zonder uitkomst',
  (select chain -> 'roots' -> 0 -> 'links' -> 0 ->> 'has_locked_dossier' = 'true'
          and position('outcome' in chain::text) = 0 from n183));

select test.as('Z1');
set role authenticated;
create temp table n184 as select
  (select to_jsonb(s) from save_booking_draft(test.id('pr15'), null, test.id('c15z2'), null, null, array[test.id('r15z')],
     current_date + 71, current_date + 71, null, null, null,
     jsonb_build_object('rate_cents', 2800, 'rate_unit', 'hour', 'payment_term_days', 30), null,
     test.id('b15'), 'varies', jsonb_build_object('morning', 'end_client', 'report', 'own')) s) varies,
  (select to_jsonb(s) from save_booking_draft(test.id('pr15'), null, test.id('c15z2'), null, null, array[test.id('r15z')],
     current_date + 71, current_date + 71, null, null, null, null, null, test.id('b15'), 'nobody', null) s) wrong,
  (select to_jsonb(s) from save_booking_draft(test.id('pr15'), null, test.id('c15z2'), null, null, array[test.id('r15z')],
     current_date + 71, current_date + 71, null, null, null,
     jsonb_build_object('rate_cents', 2800, 'rate_unit', 'hour', 'payment_term_days', 30), null, test.id('b15'), null, null) s) unanswered;
reset role;
select test.put('bk15b', (varies ->> 'booking_id')::uuid) from n184;
select test.put('bk15c', (unanswered ->> 'booking_id')::uuid) from n184;
create temp table n184b as select
  (select to_jsonb(s) from create_sub_booking(test.id('Z1'), test.id('bk15c'), md5('n184') || md5('n184b')) s) unanswered_send,
  supervision_points_at_client('varies', jsonb_build_object('morning', 'end_client', 'report', 'own')) points,
  supervision_points_at_client('own', null) own;
select test.ok('N184 leiding en toezicht: het antwoord staat bij de klus en gaat in zijn dossier; zonder antwoord gaat er niets weg; Kordis houdt niemand tegen',
  (select varies ->> 'code' = 'ok' and wrong ->> 'field' = 'supervision' from n184)
  and (select unanswered_send ->> 'field' = 'supervision' and points and not own from n184b)
  and (select supervision = 'varies' and supervision_checks ->> 'morning' = 'end_client' from bookings where id = test.id('bk15b'))
  and (select dossier_snapshot(test.id('d15')) -> 'chain' ->> 'supervision' = 'own'));
select test.svc($$update org_entitlements set valid_until = current_date - 1 where org_id = test.id('A')$$);

-- 2.16: De bundel als pdf. Only owner and planner, only a dossier that was locked, also after the
-- subscription has ended (the entitlement of A lapsed above). The timeline says what happened, never an
-- answer, a direction or an outcome.
select test.svc($$insert into dossiers (id, booking_id, state, checklist_version_id)
                  values (test.put('d57', gen_random_uuid()), test.id('bk29'), 'draft',
                          (select checklist_version_id from dossiers where id = test.id('d31')))$$);
create temp table n185a as select (dossier_bundle_as(test.id('P'), test.id('d57')) ->> 'code') never_locked;
select test.svc($$update dossiers set state = 'locked', outcome = 'independent', answers_confirmed_by = test.id('P'),
                    answers_confirmed_at = now(), locked_at = now(), locked_by = test.id('P'),
                    snapshot = '{"version": 1, "content": {"projectName": "Afronden"}}', snapshot_hash = md5('d57')
                  where id = test.id('d57')$$);
create temp table n185 as select
  dossier_bundle_as(test.id('P'), test.id('d31')) planner,
  dossier_bundle_as(test.id('O'), test.id('d57')) owner,
  (dossier_bundle_as(test.id('L'), test.id('d31')) ->> 'code') lead,
  (dossier_bundle_as(test.id('E'), test.id('d31')) ->> 'code') employee,
  (dossier_bundle_as(test.id('Z1'), test.id('d31')) ->> 'code') worker,
  (dossier_bundle_as(test.id('X'), test.id('d31')) ->> 'code') stranger,
  (dossier_bundle_as(test.id('P'), gen_random_uuid()) ->> 'code') missing,
  (select never_locked from n185a) never_locked;
select test.ok('N185 de bundel werkt ook na opzeggen: eigenaar en planner krijgen de momentopname met het kenmerk',
  (select not can_hire(test.id('A')))
  and (select planner ->> 'code' = 'ok' and owner ->> 'code' = 'ok'
              and planner -> 'snapshot' = (select snapshot from dossiers where id = test.id('d31'))
              and planner ->> 'snapshotHash' = (select snapshot_hash from dossiers where id = test.id('d31'))
              and planner ->> 'orgId' = test.id('A')::text and planner ->> 'bookingId' = test.id('bk29')::text
              and planner ->> 'actorName' <> '' and owner ->> 'state' = 'locked' from n185));
select test.ok('N186 projectleider, medewerker, de zzp''er en een buitenstaander krijgen niets, met een antwoord',
  (select lead = 'not_found' and employee = 'not_found' and worker = 'not_found' and stranger = 'not_found'
          and missing = 'not_found' from n185));
select test.ok('N187 een dossier dat nooit is vastgelegd gaat niet als bundel; een ingetrokken dossier gaat met de intrekking',
  (select never_locked = 'draft' and planner ->> 'state' = 'withdrawn' and planner ->> 'withdrawnReason' = 'Andere afspraken'
          and planner ->> 'withdrawnBy' <> '' from n185));
select test.ok('N188 de documenten van de klus met wie tekende, en de tijdlijn met wie wat deed en wanneer',
  (select exists (select 1 from jsonb_array_elements(planner -> 'documents') x
                   where x ->> 'kind' = 'agreement' and x ->> 'state' = 'withdrawn' and x ->> 'filePath' = 'org/d31.pdf'
                     and (select count(*) from jsonb_array_elements(x -> 'signers') s where s ->> 'signedAt' is not null) = 1)
          and exists (select 1 from jsonb_array_elements(planner -> 'timeline') e where e ->> 'kind' = 'dossier.locked' and e ->> 'actor' <> '')
          and exists (select 1 from jsonb_array_elements(planner -> 'timeline') e
                       where e ->> 'kind' = 'dossier.withdrawn' and e ->> 'reason' = 'Andere afspraken')
          and exists (select 1 from jsonb_array_elements(planner -> 'timeline') e where e ->> 'kind' = 'document.added')
          and exists (select 1 from jsonb_array_elements(planner -> 'timeline') e where e ->> 'kind' = 'document.signed' and e ->> 'name' <> '')
     from n185));
select test.ok('N189 in de tijdlijn staat nooit een antwoord, een richting of een uitkomst',
  (select position('Zo werkt het hier' in (planner -> 'timeline')::text) = 0
          and position('attention' in (planner -> 'timeline')::text) = 0
          and position('independent' in (planner -> 'timeline')::text) = 0
          and position('employment' in (planner -> 'timeline')::text) = 0
          and position('outcome' in (planner -> 'timeline')::text) = 0 from n185));
create temp table n190 as select
  project_bundle_dossiers_as(test.id('P'), test.id('pr29')) planner,
  (project_bundle_dossiers_as(test.id('L'), test.id('pr29')) ->> 'code') lead,
  (project_bundle_dossiers_as(test.id('X'), test.id('pr29')) ->> 'code') stranger;
set role authenticated;
select test.as('P');
create temp table n190b as select
  test.throws($$select dossier_bundle_as(test.id('P'), test.id('d31'))$$) no_bundle,
  test.throws($$select project_bundle_dossiers_as(test.id('P'), test.id('pr29'))$$) no_project,
  test.throws($$select booking_timeline(test.id('bk29'), test.id('d31'))$$) no_timeline;
reset role;
select test.ok('N190 alle dossiers van een project: alleen de vastgelegde, voor eigenaar en planner, alleen via export-dossier',
  (select planner ->> 'code' = 'ok' and planner -> 'dossierIds' = jsonb_build_array(test.id('d57'))
          and lead = 'not_found' and stranger = 'not_found' from n190)
  and (select no_bundle and no_project and no_timeline from n190b));

-- The bundle of one dossier holds that dossier only: not the confirmation or the events of another dossier of
-- the same job. Of a project document only the person's own signature, and never a document of another
-- company on the same project, such as the one above in a chain.
select test.svc($$insert into documents (id, project_id, org_id, kind, title, file_path, file_hash, state, uploaded_by) values
  (test.put('docA57', gen_random_uuid()), test.id('pr29'), test.id('A'), 'safety', 'Huisregels A', 'a/h.pdf', 'h', 'awaiting_signature', test.id('P')),
  (test.put('docX57', gen_random_uuid()), test.id('pr29'), test.id('Xorg'), 'other', 'Stuk van X', 'x/s.pdf', 'h', 'awaiting_signature', test.id('X'))$$);
select test.svc($$insert into signature_requests (id, document_id, signer_profile_id, signer_email, signer_name, expires_at) values
  (gen_random_uuid(), test.id('docA57'), test.id('Z1'), 'z1@test.nl', 'Zeta Een', now() + interval '7 days'),
  (test.put('srZ2', gen_random_uuid()), test.id('docA57'), test.id('Z2'), 'z2@test.nl', 'Zeta Twee', now() + interval '7 days'),
  (gen_random_uuid(), test.id('docX57'), test.id('Z1'), 'z1@test.nl', 'Zeta Een', now() + interval '7 days')$$);
select test.svc($$insert into signatures (signature_request_id, document_hash, signer_name, signer_email, email_verified_at, ip_address, evidence)
                  values (test.id('srZ2'), 'h', 'Zeta Twee', 'z2@test.nl', now(), '10.0.0.2', '{"method": "click"}')$$);
-- A proposal by the person that the company accepted at once, as from an inquiry (0055): proposed by him.
select test.svc($$insert into terms_proposals (booking_id, terms_set_id, side, proposed_by, state, responded_by, responded_at)
                  values (test.id('bk29'), test.id('tsA'), 'worker', test.id('Z1'), 'accepted', test.id('P'), now())$$);
create temp table n191 as select
  dossier_bundle_as(test.id('P'), test.id('d31')) d31,
  dossier_bundle_as(test.id('P'), test.id('d57')) d57,
  booking_timeline((select id from bookings where inquiry_response_id = test.resp('it14a', 'rc14z1')), null) born_accepted,
  booking_timeline((select id from bookings where inquiry_response_id = test.resp('it14b', 'rc14z1')), null) born_sent;
select test.ok('N191 een bundel is van een dossier: niet de opdrachtbevestiging of de tijdlijn van een ander dossier van dezelfde klus',
  (select not exists (select 1 from jsonb_array_elements(d57 -> 'documents') x where x ->> 'kind' = 'agreement')
          and exists (select 1 from jsonb_array_elements(d31 -> 'documents') x where x ->> 'filePath' = 'org/d31.pdf')
          and (select count(*) from jsonb_array_elements(d31 -> 'timeline') e where e ->> 'kind' = 'dossier.locked') = 1
          and not exists (select 1 from jsonb_array_elements(d57 -> 'timeline') e where e ->> 'kind' = 'dossier.withdrawn')
     from n191));
select test.ok('N192 van een document van het project alleen zijn eigen handtekening; een document van een ander bedrijf op hetzelfde project niet',
  (select exists (select 1 from jsonb_array_elements(d31 -> 'documents') x
                   where x ->> 'title' = 'Huisregels A' and jsonb_array_length(x -> 'signers') = 1
                     and x -> 'signers' -> 0 ->> 'name' = 'Zeta Een')
          and not exists (select 1 from jsonb_array_elements(d31 -> 'documents') x where x ->> 'title' = 'Stuk van X')
          and position('Zeta Twee' in d31::text) = 0 and position('Stuk van X' in d31::text) = 0
     from n191));
select test.ok('N193 een klus uit een uitvraag: de uitnodiging en het accepteren staan in de tijdlijn; een voorstel is van wie het deed',
  person_name(test.id('Z1')) <> '' and person_name(test.id('Z1')) <> person_name(test.id('P'))
  and (select exists (select 1 from jsonb_array_elements(born_accepted) e where e ->> 'kind' = 'booking.sent' and e ->> 'actor' <> '')
          and exists (select 1 from jsonb_array_elements(born_accepted) e where e ->> 'kind' = 'booking.accepted')
          and (select array_agg(e ->> 'kind' order by n) from jsonb_array_elements(born_accepted) with ordinality x(e, n)
                where e ->> 'kind' like 'booking.%') = array['booking.sent', 'booking.accepted']
          and exists (select 1 from jsonb_array_elements(born_sent) e where e ->> 'kind' = 'booking.sent')
          and not exists (select 1 from jsonb_array_elements(born_sent) e where e ->> 'kind' = 'booking.accepted')
          and exists (select 1 from jsonb_array_elements(d31 -> 'timeline') e
                       where e ->> 'kind' = 'terms.proposed' and e ->> 'actor' = person_name(test.id('Z1')))
          and exists (select 1 from jsonb_array_elements(d31 -> 'timeline') e
                       where e ->> 'kind' = 'terms.accepted' and e ->> 'actor' = person_name(test.id('P')))
     from n191));

-- ------------------------------------------------------------------ 2.17 de lijsten
-- Startpunt (E1), Dossiers (E7) and Historie (E4.4). A has its subscription again. Two projects start this
-- week: Startweek, led by L, and Andermans, which L does not lead. The dossier of Z2 on Startweek has the
-- outcome Twijfel: it may only show on E7.
select test.svc($$update org_entitlements set valid_until = current_date + 200 where org_id = test.id('A')$$);
select test.as('P');
set role authenticated;
select test.put('pr17', create_project(target_org => test.id('A'), project_name => 'Startweek', starts => current_date + 2,
                                       ends => current_date + 4, leads => array[test.id('L')]));
select test.put('pr17b', create_project(target_org => test.id('A'), project_name => 'Andermans', starts => current_date + 3,
                                        ends => current_date + 5));
select test.put('r17', create_project_role(test.id('pr17'), test.id('A'), 'new', null, 'Rigger', 1::smallint,
  current_date + 2, current_date + 4, 'NL', '[{"type_key":"vca_basic"},{"type_key":"first_aid"}]'));
select test.put('r17b', create_project_role(test.id('pr17'), test.id('A'), 'new', null, 'Stagehand', 3::smallint,
  current_date + 2, current_date + 4, 'NL', '[]'));
select test.put('r17c', create_project_role(test.id('pr17b'), test.id('A'), 'new', null, 'Stagehand', 2::smallint,
  current_date + 3, current_date + 5, 'NL', '[]'));
-- Only the reference: no row in the history. Then the name, the period and the place.
select update_project(test.id('pr17'), 'Startweek', current_date + 2, current_date + 4, null, null, 'NL', 'REF-17');
select update_project(test.id('pr17'), 'Startweek hal 1', current_date + 2, current_date + 5, 'Hal 1', 'Utrecht', 'NL', 'REF-17');
reset role;
select test.svc($$insert into profile_certificates (profile_id, type_key, valid_until) values (test.id('Z1'), 'first_aid', current_date + 10)$$);
select test.svc($$insert into profile_intakes (profile_id, intake_version_id, answers, valid_until)
                  values (test.id('Z2'), test.id('iv'), '{}', current_date + 10)$$);
select test.svc($$insert into bookings (id, project_id, hiring_org_id, worker_profile_id, worker_org_id, invite_email, invite_name,
                    connection_id, starts_on, ends_on, terms_set_id, state, invited_at, responded_at) values
  (test.put('b17c', gen_random_uuid()), test.id('pr17'), test.id('A'), test.id('Z1'), test.id('Z1org'), null, null, test.id('cA1'),
   current_date + 2, current_date + 3, test.id('tsA'), 'accepted', now(), now()),
  (test.put('b17l', gen_random_uuid()), test.id('pr17'), test.id('A'), test.id('Z2'), test.id('Z2org'), null, null, test.id('c14z2'),
   current_date + 2, current_date + 3, test.id('tsA'), 'accepted', now(), now()),
  (test.put('b17p', gen_random_uuid()), test.id('pr17'), test.id('A'), test.id('Z2'), test.id('Z2org'), null, null, test.id('c14z2'),
   current_date + 4, current_date + 4, test.id('tsA'), 'sent', now(), null),
  (test.put('b17n', gen_random_uuid()), test.id('pr17'), test.id('A'), null, null, 'nieuw17@test.nl', 'Noor Zeventien', null,
   current_date + 3, current_date + 4, test.id('tsA'), 'sent', now() - interval '3 days', null),
  (test.put('b17o', gen_random_uuid()), test.id('pr17b'), test.id('A'), test.id('Z1'), test.id('Z1org'), null, null, test.id('cA1'),
   current_date + 5, current_date + 5, test.id('tsA'), 'accepted', now(), now()),
  (test.put('b17k', gen_random_uuid()), test.id('pr17b'), test.id('A'), test.id('Z2'), test.id('Z2org'), null, null, test.id('c14z2'),
   current_date + 3, current_date + 4, test.id('tsA'), 'accepted', now(), now())$$);
select test.svc($$insert into booking_roles (booking_id, project_role_id) values
  (test.id('b17c'), test.id('r17')), (test.id('b17l'), test.id('r17b')), (test.id('b17p'), test.id('r17b')),
  (test.id('b17n'), test.id('r17b')), (test.id('b17o'), test.id('r17c')), (test.id('b17k'), test.id('r17c'))$$);
select test.svc($$insert into terms_proposals (booking_id, terms_set_id, side, proposed_by)
                  values (test.id('b17p'), test.id('tsA'), 'worker', test.id('Z2'))$$);
-- Z2's dossier on Startweek: a draft with the outcome Twijfel, and a changed answer with a note.
select test.svc($$insert into dossiers (id, booking_id, state, checklist_version_id)
                  values (test.put('d17l', gen_random_uuid()), test.id('b17l'), 'draft', (select id from checklist_versions where is_current))$$);
select test.svc($$insert into dossier_answers (id, dossier_id, question_id, value, note, source, answered_by)
                  values (test.put('da17', gen_random_uuid()), test.id('d17l'), test.q(1), 'a', 'Geheime notitie zeventien', 'person', test.id('P'))$$);
select test.svc($$update dossier_answers set value = 'c' where id = test.id('da17')$$);
select test.svc($$update dossiers set outcome = 'doubt' where id = test.id('d17l')$$);
-- Z2's dossier on Andermans: locked, the confirmation signed.
select test.svc($$insert into dossiers (id, booking_id, state, checklist_version_id)
                  values (test.put('d17k', gen_random_uuid()), test.id('b17k'), 'draft', (select id from checklist_versions where is_current))$$);
select test.svc($$update dossiers set state = 'locked', outcome = 'independent', answers_confirmed_by = test.id('P'),
                    answers_confirmed_at = now(), locked_at = now(), locked_by = test.id('P'), snapshot = '{}', snapshot_hash = md5('d17k')
                  where id = test.id('d17k')$$);
select test.svc($$insert into documents (id, booking_id, project_id, org_id, kind, title, file_path, file_hash, state, agreement_state,
                    generated_from_dossier_id, uploaded_by) values
  (gen_random_uuid(), test.id('b17k'), null, test.id('A'), 'agreement', 'Bevestiging Andermans', 'a/k.pdf', 'h', null, 'signed', test.id('d17k'), test.id('P')),
  (test.put('doc17c', gen_random_uuid()), test.id('b17c'), null, test.id('A'), 'agreement', 'Bevestiging Startweek', 'a/c.pdf', 'h', null, 'awaiting_signature', null, test.id('P')),
  (test.put('doc17s', gen_random_uuid()), null, test.id('pr17'), test.id('A'), 'safety', 'Veiligheidsinstructie hal 1', 'a/s.pdf', 'h', 'awaiting_signature', null, null, test.id('P'))$$);
select test.svc($$insert into signature_requests (id, document_id, signer_profile_id, signer_email, signer_name, expires_at, sent_at) values
  (test.put('sr17c', gen_random_uuid()), test.id('doc17c'), test.id('Z1'), 'z1@test.nl', 'Z1 Test', now() + interval '7 days', now() - interval '2 days'),
  (test.put('sr17z', gen_random_uuid()), test.id('doc17s'), test.id('Z2'), 'z2@test.nl', 'Z2 Test', now() + interval '7 days', now() - interval '2 hours'),
  (test.put('sr17p', gen_random_uuid()), test.id('doc17s'), test.id('P'), 'p@test.nl', 'P Test', now() + interval '7 days', now()),
  (test.put('sr17e', gen_random_uuid()), test.id('doc17s'), test.id('E'), 'e@test.nl', 'E Test', now() + interval '7 days', now())$$);
-- Other terms Z2 proposed for a standing agreement, an inquiry with an answer to assign whose term is nearly
-- over, and a term abroad for Z1.
select test.svc($$insert into standing_agreements (id, connection_id, name, state, created_by)
                  values (test.put('sa17', gen_random_uuid()), test.id('c14z2'), 'Vast zeventien', 'proposed', test.id('Z2'))$$);
select test.svc($$insert into terms_proposals (standing_agreement_id, terms_set_id, side, proposed_by)
                  values (test.id('sa17'), test.id('tsA'), 'worker', test.id('Z2'))$$);
select test.svc($$insert into inquiries (id, org_id, title, feedback_by, state, sent_at, created_by)
                  values (test.put('inq17', gen_random_uuid()), test.id('A'), 'Uitvraag zeventien', current_date + 2, 'sent', now(), test.id('P'))$$);
select test.svc($$insert into inquiry_items (id, inquiry_id, project_id, project_role_id, starts_on, ends_on)
                  values (test.put('it17', gen_random_uuid()), test.id('inq17'), test.id('pr17'), test.id('r17b'), current_date + 2, current_date + 4)$$);
select test.svc($$insert into inquiry_recipients (id, inquiry_id, connection_id, sent_at, responded_at)
                  values (test.put('rc17', gen_random_uuid()), test.id('inq17'), test.id('c14z2'), now(), now())$$);
select test.svc($$insert into inquiry_responses (inquiry_item_id, recipient_id, answer, valid_until)
                  values (test.id('it17'), test.id('rc17'), 'yes', current_date + 2)$$);
select test.svc($$insert into booking_country_items (booking_id, country_rule_id, state, due_on)
                  values (test.id('b17c'), (select id from country_rules where country_code = 'DE' and requirement_key = 'a1'
                                             and valid_until is null limit 1), 'to_submit', current_date + 5)$$);

set role authenticated;
create temp table n194 (who text, grp text, items jsonb);
select test.as('P');
insert into n194 select 'P', g, start_items(test.id('A'), g) from unnest(array['you', 'sign', 'expiring', 'others', 'week']) g;
select test.as('O');
insert into n194 select 'O', g, start_items(test.id('A'), g) from unnest(array['you', 'sign', 'expiring', 'others', 'week']) g;
select test.as('L');
insert into n194 select 'L', g, start_items(test.id('A'), g) from unnest(array['you', 'sign', 'expiring', 'others', 'week']) g;
select test.as('E');
insert into n194 select 'E', g, start_items(test.id('A'), g) from unnest(array['you', 'sign', 'expiring', 'others', 'week']) g;
select test.as('Z1');
insert into n194 select 'Z1', 'you', start_items(test.id('Z1org'), 'you');
select test.as('X');
insert into n194 select 'X', 'you', start_items(test.id('A'), 'you');
select test.as('P');
insert into n194 select 'P', 'nonsense', start_items(test.id('A'), 'nonsense');
reset role;
create function test.row17(p_who text, p_grp text, p_kind text, p_key text, p_id uuid) returns jsonb language sql stable as
  $$ select r from n194, jsonb_array_elements(items -> 'rows') r
      where who = p_who and grp = p_grp and r ->> 'kind' = p_kind and r ->> p_key = p_id::text limit 1 $$;
create function test.kinds17(p_who text, p_grp text) returns text[] language sql stable as
  $$ select coalesce(array_agg(distinct r ->> 'kind'), '{}') from n194, jsonb_array_elements(items -> 'rows') r
      where who = p_who and grp = p_grp $$;

select test.ok('N194 Wacht op jou: afronden, vastleggen, een voorstel op een klus, een vaste afspraak en een uitvraag om toe te wijzen, het dichtst bij de start bovenaan',
  test.row17('P', 'you', 'complete', 'bookingId', test.id('b17c')) ->> 'dossierId' is null
  and test.row17('P', 'you', 'complete', 'bookingId', test.id('b17c')) ->> 'projectName' = 'Startweek hal 1'
  and test.row17('P', 'you', 'complete', 'bookingId', test.id('b17c')) ->> 'name' = 'Z1 Test'
  and test.row17('P', 'you', 'lock', 'bookingId', test.id('b17l')) ->> 'dossierId' = test.id('d17l')::text
  and test.row17('P', 'you', 'proposal', 'bookingId', test.id('b17p')) ->> 'startsOn' = (current_date + 4)::text
  and test.row17('P', 'you', 'agreement', 'connectionId', test.id('c14z2')) ->> 'name' = 'Z2 Test'
  and (test.row17('P', 'you', 'assign', 'inquiryId', test.id('inq17')) ->> 'count')::int = 1
  and test.row17('P', 'you', 'complete', 'bookingId', test.id('b17o')) is not null
  and test.row17('P', 'you', 'complete', 'bookingId', test.id('b17k')) is null
  and test.row17('P', 'you', 'complete', 'bookingId', test.id('b17n')) is null
  and (select items from n194 where who = 'O' and grp = 'you') = (select items from n194 where who = 'P' and grp = 'you')
  and (select bool_and(y.ok) from (
         select (not (r ? 'startsOn') and coalesce(lead(r ? 'startsOn') over w, false)) is false
                and (not (r ? 'startsOn') or not coalesce(lead(r ? 'startsOn') over w, false)
                     or r ->> 'startsOn' <= lead(r ->> 'startsOn') over w) as ok
           from n194, jsonb_array_elements(items -> 'rows') with ordinality x(r, n)
          where who = 'P' and grp = 'you' window w as (order by n)) y));
select test.ok('N195 een projectleider ziet alleen zijn eigen project, zonder vastleggen, toewijzen of vaste afspraken: daar staat dat het bij een planner ligt',
  test.row17('L', 'you', 'lock_lead', 'bookingId', test.id('b17l')) ->> 'dossierId' = test.id('d17l')::text
  and test.row17('L', 'you', 'complete', 'bookingId', test.id('b17c')) is not null
  and test.row17('L', 'you', 'proposal', 'bookingId', test.id('b17p')) is not null
  and test.row17('L', 'you', 'complete', 'bookingId', test.id('b17o')) is null
  and not (test.kinds17('L', 'you') && array['lock', 'agreement', 'assign'])
  and not (test.kinds17('P', 'you') && array['lock_lead'])
  and not exists (select 1 from n194, jsonb_array_elements(items -> 'rows') r
                   where who = 'L' and r ->> 'projectId' is not null
                     and (r ->> 'projectId')::uuid not in (select project_id from project_leads where profile_id = test.id('L'))));
select test.ok('N196 Te tekenen: wat op je eigen handtekening wacht; een medewerker ziet alleen dat',
  test.row17('P', 'sign', 'sign', 'requestId', test.id('sr17p')) ->> 'documentId' = test.id('doc17s')::text
  and test.row17('P', 'sign', 'sign', 'requestId', test.id('sr17p')) ->> 'document' = 'Veiligheidsinstructie hal 1'
  and test.row17('P', 'sign', 'sign', 'requestId', test.id('sr17p')) ->> 'projectName' = 'Startweek hal 1'
  and test.row17('P', 'sign', 'sign', 'requestId', test.id('sr17e')) is null
  and test.row17('E', 'sign', 'sign', 'requestId', test.id('sr17e')) is not null
  and test.row17('L', 'sign', 'sign', 'requestId', test.id('sr17p')) is null
  and (select bool_and(items = '{"rows": []}'::jsonb) from n194 where who = 'E' and grp <> 'sign'));
select test.ok('N197 Loopt af: een certificaat dat de rol vraagt, een intake, een termijn in het buitenland en een uitvraag, binnen hun termijn',
  test.row17('P', 'expiring', 'certificate', 'bookingId', test.id('b17c')) ->> 'certificate' = (select t(name) from certificate_types where key = 'first_aid')
  and test.row17('P', 'expiring', 'certificate', 'bookingId', test.id('b17c')) ->> 'date' = (current_date + 10)::text
  and (select count(*) from n194, jsonb_array_elements(items -> 'rows') r
        where who = 'P' and grp = 'expiring' and r ->> 'kind' = 'certificate' and r ->> 'bookingId' = test.id('b17c')::text) = 1
  and test.row17('P', 'expiring', 'intake', 'bookingId', test.id('b17l')) ->> 'date' = (current_date + 10)::text
  and test.row17('P', 'expiring', 'abroad', 'bookingId', test.id('b17c')) ->> 'item' is not null
  and test.row17('P', 'expiring', 'inquiryDue', 'inquiryId', test.id('inq17')) ->> 'date' = (current_date + 2)::text
  and test.row17('L', 'expiring', 'certificate', 'bookingId', test.id('b17c')) is not null
  and test.row17('L', 'expiring', 'inquiryDue', 'inquiryId', test.id('inq17')) is null
  and position('file' in (select items::text from n194 where who = 'P' and grp = 'expiring')) = 0);
select test.ok('N198 Wacht op een ander: een uitnodiging zonder antwoord en handtekeningen die uitblijven, met Herinner waar het mag',
  test.row17('P', 'others', 'noAnswer', 'bookingId', test.id('b17n')) ->> 'name' = 'Noor Zeventien'
  and (test.row17('P', 'others', 'noAnswer', 'bookingId', test.id('b17n')) ->> 'canRemind')::boolean
  and not (test.row17('P', 'others', 'noAnswer', 'bookingId', test.id('b17n')) ->> 'remindedToday')::boolean
  and test.row17('P', 'others', 'noAnswer', 'bookingId', test.id('b17p')) is null
  and (test.row17('P', 'others', 'noSignature', 'requestId', test.id('sr17c')) ->> 'canRemind')::boolean
  and not (test.row17('P', 'others', 'noSignature', 'requestId', test.id('sr17z')) ->> 'canRemind')::boolean
  and test.row17('P', 'others', 'noSignature', 'requestId', test.id('sr17z')) ->> 'name' = 'Z2 Test'
  and test.row17('P', 'others', 'noSignature', 'requestId', test.id('sr17z')) ->> 'projectId' = test.id('pr17')::text
  and test.row17('P', 'others', 'noSignature', 'requestId', test.id('sr17p')) is null
  and test.row17('L', 'others', 'noAnswer', 'bookingId', test.id('b17n')) is not null
  and test.row17('L', 'others', 'noSignature', 'requestId', test.id('sr17z')) is not null
  and test.row17('L', 'others', 'noSignature', 'requestId', test.id('sr17c')) is null);
select test.ok('N199 Deze week: de projecten die beginnen, met hoeveel dossiers compleet zijn; een projectleider alleen de zijne',
  (select (r ->> 'total')::int = 2 and (r ->> 'complete')::int = 0 and r ->> 'projectName' = 'Startweek hal 1'
     from n194, jsonb_array_elements(items -> 'rows') r where who = 'P' and grp = 'week' and r ->> 'projectId' = test.id('pr17')::text)
  and (select (r ->> 'total')::int = 2 and (r ->> 'complete')::int = 1
     from n194, jsonb_array_elements(items -> 'rows') r where who = 'P' and grp = 'week' and r ->> 'projectId' = test.id('pr17b')::text)
  and (select jsonb_array_length(items -> 'rows') = 1 and items -> 'rows' -> 0 ->> 'projectId' = test.id('pr17')::text
         from n194 where who = 'L' and grp = 'week'));
select test.ok('N200 het Startpunt is er niet voor een zzp''er, een buitenstaander of een groep die niet bestaat',
  (select items is null from n194 where who = 'Z1') and (select items is null from n194 where who = 'X')
  and (select items is null from n194 where grp = 'nonsense'));
select test.ok('N201 op het Startpunt staat nooit een uitkomst, ook niet bij een dossier met Twijfel',
  (select outcome = 'doubt' from dossiers where id = test.id('d17l'))
  and (select bool_and(position(w in coalesce(items::text, '')) = 0)
         from n194, unnest(array['outcome', 'doubt', 'independent', 'attention', 'Twijfel', 'summary']) w));

-- E7: every dossier of the company, the only list with an outcome.
set role authenticated;
select test.as('P');
create temp table n202 as select
  dossier_overview(test.id('A'), '{}') plain,
  dossier_overview(test.id('A'), null) nothing,
  dossier_overview(test.id('A'), '{"outcome": "doubt", "withdrawn": true}') doubt,
  dossier_overview(test.id('A'), '{"state": "locked"}') locked_only,
  dossier_overview(test.id('A'), '{"withdrawn": true}') with_withdrawn,
  dossier_overview(test.id('A'), '{"state": "withdrawn"}') withdrawn_only,
  dossier_overview(test.id('A'), '{"search": "z2 te"}') by_name,
  dossier_overview(test.id('A'), '{"search": "TECHNIK"}') by_business,
  dossier_overview(test.id('A'), jsonb_build_object('projectId', test.id('pr17b'))) by_project,
  dossier_overview(test.id('A'), jsonb_build_object('from', current_date + 4, 'to', current_date + 5)) by_period,
  dossier_overview(test.id('A'), '{"projectId": "nonsense", "from": "2027-13-45", "outcome": "bad"}') bad_filters;
select test.as('O');
insert into n202 (plain) select dossier_overview(test.id('A'), '{}');
reset role;
create function test.dossier17(o jsonb, d text) returns jsonb language sql stable as
  $$ select r from jsonb_array_elements(o -> 'rows') r where r ->> 'dossierId' = test.id(d)::text $$;
select test.ok('N202 het overzicht van dossiers: persoon, onderneming, project, rollen, stand, uitkomst en bevestiging, met de telling',
  (select test.dossier17(plain, 'd17l') ->> 'outcome' = 'doubt' and test.dossier17(plain, 'd17l') ->> 'state' = 'draft'
          and test.dossier17(plain, 'd17l') ->> 'businessName' = 'Z2 Technik'
          and test.dossier17(plain, 'd17l') -> 'roles' = '["Stagehand"]'::jsonb
          and test.dossier17(plain, 'd17l') -> 'signature' = '{"state": "none", "waiting": []}'::jsonb
          and test.dossier17(plain, 'd17k') ->> 'state' = 'locked' and test.dossier17(plain, 'd17k') ->> 'lockedAt' is not null
          and test.dossier17(plain, 'd17k') -> 'signature' ->> 'state' = 'signed'
          and test.dossier17(plain, 'd17k') ->> 'projectName' = 'Andermans'
          and test.dossier17(plain, 'd17k') ->> 'startsOn' = (current_date + 3)::text
          and (plain ->> 'total')::int = jsonb_array_length(plain -> 'rows')
          and (plain ->> 'locked')::int = (select count(*) from jsonb_array_elements(plain -> 'rows') r where r ->> 'state' = 'locked')
          and exists (select 1 from jsonb_array_elements(plain -> 'projects') x where x ->> 'id' = test.id('pr17b')::text and x ->> 'name' = 'Andermans')
          and nothing = plain and bad_filters = plain
          and test.dossier17(plain, 'd31') is null
     from n202 where nothing is not null)
  and (select count(distinct plain) = 1 from n202));
select test.ok('N203 filteren op uitkomst kan bij dossiers, met zoeken, project, periode en stand; ingetrokken alleen met het filter, en ze wijzen naar elkaar',
  (select jsonb_array_length(doubt -> 'rows') >= 2
          and (select bool_and(r ->> 'outcome' = 'doubt') from jsonb_array_elements(doubt -> 'rows') r)
          and test.dossier17(doubt, 'd17l') is not null and test.dossier17(doubt, 'd17k') is null
          and (select bool_and(r ->> 'state' = 'locked') from jsonb_array_elements(locked_only -> 'rows') r)
          and (locked_only ->> 'total')::int = (plain ->> 'locked')::int
          and (select array_agg(r ->> 'dossierId' order by r ->> 'dossierId') from jsonb_array_elements(by_name -> 'rows') r)
              = (select array_agg(x order by x) from unnest(array[test.id('d17l')::text, test.id('d17k')::text]) x)
          and by_business -> 'rows' = by_name -> 'rows'
          and (select bool_and(r ->> 'projectId' = test.id('pr17b')::text) from jsonb_array_elements(by_project -> 'rows') r)
          and test.dossier17(by_project, 'd17k') is not null
          and test.dossier17(by_period, 'd17k') is not null and test.dossier17(by_period, 'd17l') is null
          and test.dossier17(with_withdrawn, 'd31') ->> 'replacedBy' = test.id('d57')::text
          and test.dossier17(with_withdrawn, 'd57') ->> 'replaces' is not null
          and test.dossier17(with_withdrawn, 'd57') ->> 'replacedBy' is null
          and (select bool_and(r ->> 'state' = 'withdrawn') from jsonb_array_elements(withdrawn_only -> 'rows') r)
          and test.dossier17(withdrawn_only, 'd31') is not null
     from n202 where nothing is not null));

set role authenticated;
select test.as('L');
create temp table n204 as select dossier_overview(test.id('A'), '{}') lead;
select test.as('E');
alter table n204 add column employee jsonb, add column stranger jsonb, add column top jsonb, add column contractor jsonb, add column sole jsonb;
update n204 set employee = dossier_overview(test.id('A'), '{}');
select test.as('X');
update n204 set stranger = dossier_overview(test.id('A'), '{}');
select test.as('P');
update n204 set top = dossier_overview(test.id('A'), '{"withdrawn": true}');
select test.as('Z1');
update n204 set contractor = dossier_overview(test.id('Z1org'), '{"withdrawn": true}');
select test.as('Z2');
update n204 set sole = dossier_overview(test.id('Z2org'), '{"withdrawn": true}');
reset role;
select test.ok('N204 een projectleider ziet de dossiers van zijn eigen projecten; een medewerker en een buitenstaander niets',
  (select test.dossier17(lead, 'd17l') is not null and test.dossier17(lead, 'd17k') is null
          and not exists (select 1 from jsonb_array_elements(lead -> 'rows') r
                           where r ->> 'projectId' not in (select pl.project_id::text from project_leads pl where pl.profile_id = test.id('L')))
          and employee is null and stranger is null from n204));
select test.ok('N205 in een keten is het dossier van de hoofdopdrachtnemer; een zzp''er die inhuurt ziet zijn eigen dossiers als opdrachtnemer niet',
  (select test.dossier17(top, 'd15') is null and test.dossier17(contractor, 'd15') is not null
          and test.dossier17(contractor, 'd31') is null and test.dossier17(contractor, 'd17l') is null
          and not exists (select 1 from jsonb_array_elements(contractor -> 'rows') r
                           where (select hiring_org_id from bookings where id = (r ->> 'bookingId')::uuid) <> test.id('Z1org'))
          and test.dossier17(sole, 'd17l') is null and test.dossier17(sole, 'd17k') is null
          and not exists (select 1 from jsonb_array_elements(sole -> 'rows') r
                           where (select hiring_org_id from bookings where id = (r ->> 'bookingId')::uuid) <> test.id('Z2org'))
     from n204));

-- E4.4: the history of a project.
select test.svc($$insert into documents (project_id, org_id, kind, title, file_path, file_hash, state, uploaded_by)
                  select test.id('pr17b'), test.id('A'), 'other', 'Draaiboek ' || n, 'a/d' || n || '.pdf', 'h', 'added', test.id('P')
                    from generate_series(1, 55) n$$);
set role authenticated;
select test.as('P');
create temp table n206 as select
  project_history(test.id('pr17'), null, null) h,
  project_history(test.id('pr17'), null, '{}') empty_filters,
  project_history(test.id('pr17'), null, '{"outcome": "doubt"}') outcome_filter,
  project_history(test.id('pr17'), null, jsonb_build_object('person', test.id('Z2'))) z2,
  project_history(test.id('pr17'), null, '{"group": "role"}') roles,
  project_history(test.id('pr17'), null, jsonb_build_object('from', current_date + 2)) future,
  project_history(test.id('pr29'), null, null) afronden,
  project_history(test.id('pr17b'), null, null) page1;
alter table n206 add column page2 jsonb;
update n206 set page2 = project_history(test.id('pr17b'), page1 -> 'next', null);
select test.as('O');
alter table n206 add column owner jsonb, add column lead jsonb, add column employee jsonb, add column stranger jsonb;
update n206 set owner = project_history(test.id('pr17'), null, null);
select test.as('L');
update n206 set lead = project_history(test.id('pr17'), null, null);
select test.as('E');
update n206 set employee = project_history(test.id('pr17'), null, null);
select test.as('X');
update n206 set stranger = project_history(test.id('pr17'), null, null);
reset role;
create function test.events17(h jsonb, k text) returns setof jsonb language sql stable as
  $$ select r from jsonb_array_elements(h -> 'rows') r where r ->> 'kind' = k $$;
select test.ok('N206 de historie: aangemaakt, rollen en eisen, klussen, voorstellen en dossiers, door wie, voor eigenaar en planner',
  (select (select count(*) from test.events17(h, 'project.created') e where e ->> 'actor' = 'P Test' and e ->> 'group' = 'project') = 1
          and (select count(*) from test.events17(h, 'role.added')) = 2
          and exists (select 1 from test.events17(h, 'role.requirement') e
                       where e ->> 'role' = 'Rigger' and e ->> 'certificate' = (select t(name) from certificate_types where key = 'first_aid'))
          and exists (select 1 from test.events17(h, 'booking.sent') e where e ->> 'name' = 'Noor Zeventien' and e ->> 'bookingId' = test.id('b17n')::text)
          and exists (select 1 from test.events17(h, 'booking.accepted') e where e ->> 'name' = 'Z1 Test' and e ->> 'actor' is null)
          and exists (select 1 from test.events17(h, 'terms.proposed') e where e ->> 'actor' = 'Z2 Test' and e ->> 'group' = 'terms')
          and exists (select 1 from test.events17(h, 'answer.changed') e
                       where e ->> 'group' = 'dossier' and e ->> 'dossierId' = test.id('d17l')::text and e ->> 'name' = 'Z2 Test')
          and exists (select 1 from test.events17(h, 'document.added') e where e ->> 'document' = 'Veiligheidsinstructie hal 1')
          and (select count(*) from jsonb_array_elements(h -> 'rows') r where (r ->> 'kind') not in (
                 'project.created', 'project.edited', 'project.archived', 'project.unarchived', 'role.added', 'role.requirement',
                 'booking.sent', 'booking.accepted', 'booking.declined', 'booking.cancelled', 'booking.withdrew',
                 'terms.proposed', 'terms.accepted', 'answer.changed', 'dossier.completed', 'dossier.decided',
                 'dossier.locked', 'dossier.withdrawn', 'document.added', 'document.signed', 'document.withdrawn')) = 0
          and exists (select 1 from jsonb_array_elements(h -> 'people') x where x ->> 'id' = test.id('Z2')::text and x ->> 'name' = 'Z2 Test')
          and owner = h and lead is null and employee is null and stranger is null from n206));
select test.ok('N207 project bewerkt alleen bij naam, periode, plaats of land, met wat het was en wat het is',
  (select (select count(*) from test.events17(h, 'project.edited')) = 1
          and (select e -> 'fields' = '["name", "period", "location"]'::jsonb
                  and e -> 'changes' -> 0 = '{"field": "name", "was": "Startweek", "becomes": "Startweek hal 1"}'::jsonb
                  and e -> 'changes' -> 1 -> 'was' = jsonb_build_object('from', current_date + 2, 'to', current_date + 4)
                  and e -> 'changes' -> 1 -> 'becomes' = jsonb_build_object('from', current_date + 2, 'to', current_date + 5)
                  and e -> 'changes' -> 2 = '{"field": "location", "was": null, "becomes": "Hal 1, Utrecht"}'::jsonb
                from test.events17(h, 'project.edited') e)
          and position('REF-17' in h::text) = 0
          and (select bool_and(jsonb_array_length(r -> 'changes') = 0) from jsonb_array_elements(h -> 'rows') r
                where r ->> 'kind' <> 'project.edited') from n206));
select test.ok('N208 in de historie staat nooit een antwoord, een notitie, een uitkomst, een prijs of wat er bewaard is',
  (select bool_and(position(w in h::text) = 0 and position(w in afronden::text) = 0)
     from n206, unnest(array['Geheime notitie', 'Zo werkt het hier', 'outcome', 'doubt', 'independent', 'attention',
                             'employment', '"value"', 'before', 'after', 'rate_cents', 'snapshot']) w)
  and (select jsonb_array_length(afronden -> 'rows') > 0 and exists (select 1 from test.events17(afronden, 'dossier.locked'))
          and exists (select 1 from test.events17(afronden, 'dossier.withdrawn') e where e ->> 'reason' = 'Andere afspraken')
          and exists (select 1 from test.events17(afronden, 'document.signed') e where e ->> 'id' like 'sig:%') from n206));
select test.ok('N209 de historie laadt in delen van vijftig, en filtert op persoon, soort en periode',
  (select jsonb_array_length(page1 -> 'rows') = 50 and page1 -> 'next' is not null and page1 -> 'next' <> 'null'::jsonb
          and jsonb_array_length(page2 -> 'rows') between 5 and 50
          and not exists (select 1 from jsonb_array_elements(page1 -> 'rows') a, jsonb_array_elements(page2 -> 'rows') b where a ->> 'id' = b ->> 'id')
          and (page2 -> 'rows' -> 0 ->> 'at')::timestamptz <= (page1 -> 'rows' -> 49 ->> 'at')::timestamptz
          and exists (select 1 from test.events17(page2, 'project.created'))
          and (h -> 'next') = 'null'::jsonb
          and jsonb_array_length(z2 -> 'rows') > 0
          and (select bool_and(r ->> 'name' = 'Z2 Test' or r ->> 'actor' = 'Z2 Test') from jsonb_array_elements(z2 -> 'rows') r)
          and (select bool_and(r ->> 'group' = 'role') from jsonb_array_elements(roles -> 'rows') r)
          and jsonb_array_length(roles -> 'rows') = 4
          and future -> 'rows' = '[]'::jsonb and future -> 'people' = h -> 'people' from n206));
select test.ok('N210 filteren op uitkomst kan alleen bij dossiers: het Startpunt en de historie kennen geen uitkomst',
  (select pg_get_function_arguments('start_items'::regproc) = 'p_org uuid, p_group text')
  and position('outcome' in pg_get_function_arguments('project_history'::regproc)) = 0
  and (select outcome_filter = empty_filters and empty_filters = h from n206)
  and (select doubt -> 'rows' <> with_withdrawn -> 'rows' from n202 where nothing is not null));

-- Archiving: a job with an answer, a project with its jobs, and Mijn klussen keeps the job.
set role authenticated;
select test.as('P');
select test.put('pr17a', create_project(target_org => test.id('A'), project_name => 'Voorbij', starts => current_date - 10,
                                        ends => current_date - 8));
reset role;
select test.svc($$insert into bookings (id, project_id, hiring_org_id, worker_profile_id, worker_org_id, connection_id,
                    starts_on, ends_on, terms_set_id, state, invited_at, responded_at, cancelled_at, cancelled_by_side, cancel_reason) values
  (test.put('b17a', gen_random_uuid()), test.id('pr17a'), test.id('A'), test.id('Z1'), test.id('Z1org'), test.id('cA1'),
   current_date - 10, current_date - 9, test.id('tsA'), 'accepted', now(), now(), null, null, null),
  (test.put('b17x', gen_random_uuid()), test.id('pr17a'), test.id('A'), test.id('Z2'), test.id('Z2org'), test.id('c14z2'),
   current_date - 10, current_date - 9, test.id('tsA'), 'cancelled', now(), null, now(), 'hiring_org', 'Te veel mensen')$$);
set role authenticated;
select test.as('X');
create temp table n211 as select archive_booking(test.id('b17x')) stranger, set_project_archived(test.id('pr17a'), true) stranger_project;
select test.as('P');
alter table n211 add column missing text, add column running text, add column ok text, add column before_people jsonb,
  add column archived text, add column archived_people jsonb, add column unarchived text, add column after_people jsonb,
  add column history jsonb;
update n211 set missing = archive_booking(gen_random_uuid()), running = archive_booking(test.id('b17c')),
                ok = archive_booking(test.id('b17x'));
update n211 set before_people = project_people(test.id('pr17a'));
update n211 set archived = set_project_archived(test.id('pr17a'), true);
update n211 set archived_people = project_people(test.id('pr17a'));
reset role;
create temp table n211b as select
  (select archived_at from projects where id = test.id('pr17a')) project_at,
  (select archived_at from bookings where id = test.id('b17a')) job_at,
  (select archived_at from bookings where id = test.id('b17x')) own_at;
select test.as('Z1');
set role authenticated;
create temp table n211c as select my_jobs(test.id('Z1org')) jobs;
select test.as('P');
update n211 set unarchived = set_project_archived(test.id('pr17a'), false);
update n211 set after_people = project_people(test.id('pr17a')), history = project_history(test.id('pr17a'), null, null);
reset role;
select test.ok('N211 archiveren geeft een antwoord, en een gearchiveerd project neemt zijn klussen mee en geeft ze terug',
  (select stranger = 'not_allowed' and stranger_project = 'not_allowed' and missing = 'not_found' and running = 'not_archivable'
          and ok = 'ok' and archived = 'ok' and unarchived = 'ok' from n211)
  and (select job_at = project_at and own_at < project_at from n211b)
  and (select archived_at is null from bookings where id = test.id('b17a'))
  and (select archived_at is not null from bookings where id = test.id('b17x'))
  and (select archived_at is null from projects where id = test.id('pr17a')));
select test.ok('N212 een gearchiveerd project toont nog zijn mensen, en Mijn klussen houdt de klus',
  (select jsonb_array_length(before_people -> 'people') = 1 and before_people -> 'people' -> 0 ->> 'id' = test.id('b17a')::text
          and jsonb_array_length(archived_people -> 'people') = 2
          and jsonb_array_length(after_people -> 'people') = 1
          and exists (select 1 from test.events17(history, 'project.archived'))
          and exists (select 1 from test.events17(history, 'project.unarchived')) from n211)
  and (select exists (select 1 from jsonb_array_elements(jobs) j where j ->> 'id' = test.id('b17a')::text) from n211c)
  and (select not has_function_privilege('anon', 'archive_booking(uuid)', 'execute')
              and has_function_privilege('authenticated', 'archive_booking(uuid)', 'execute')));

-- The export in the background: only for export-dossier, with the service role.
create temp table n213 as select
  export_allowed_as(test.id('P'), test.id('A')) planner, export_allowed_as(test.id('O'), test.id('A')) owner,
  export_allowed_as(test.id('L'), test.id('A')) lead, export_allowed_as(test.id('E'), test.id('A')) employee,
  export_allowed_as(test.id('X'), test.id('A')) stranger, export_allowed_as(test.id('Z1'), test.id('Z1org')) sole,
  export_ready_as(test.id('P'), test.id('A')) ready, export_ready_as(test.id('X'), test.id('A')) not_member;
set role authenticated;
select test.as('P');
create temp table n213b as select
  test.throws($$select export_ready_as(test.id('P'), test.id('A'))$$) no_ready,
  test.throws($$select export_allowed_as(test.id('P'), test.id('A'))$$) no_allowed;
reset role;
select test.ok('N213 een export op de achtergrond: een melding en het adres voor de mail, alleen voor eigenaar en planner, alleen via export-dossier',
  (select planner and owner and not lead and not employee and not stranger and sole
          and ready = '{"email": "p@test.nl", "name": "P Test"}'::jsonb and not_member is null from n213)
  and (select count(*) = 1 from notifications where profile_id = test.id('P') and org_id = test.id('A') and kind = 'export_ready')
  and not exists (select 1 from notifications where profile_id = test.id('X') and kind = 'export_ready')
  and (select no_ready and no_allowed from n213b)
  and (select bool_and(not has_function_privilege('anon', f, 'execute') and has_function_privilege('authenticated', f, 'execute'))
         from unnest(array['start_items(uuid,text)', 'dossier_overview(uuid,jsonb)', 'project_history(uuid,jsonb,jsonb)']) f)
  and (select bool_and(not has_function_privilege('authenticated', f, 'execute'))
         from unnest(array['booking_person_step(uuid,text)', 'dossier_signature_state(uuid)', 'list_filter_uuid(text)']) f));

-- After the review of 2.17: a chain stays with the main contractor, the invitation is not other terms, the
-- order within one moment, and the export takes the whole selection.
set role authenticated;
select test.as('O');
create temp table n214 as select project_people(test.id('pr15')) people;
reset role;
select test.ok('N214 de tab Mensen van het bedrijf bovenaan toont alleen zijn eigen klussen en rollen, niet die van de hoofdopdrachtnemer',
  (select jsonb_array_length(people -> 'people') >= 1
          and not exists (select 1 from jsonb_array_elements(people -> 'people') r
                           where (select hiring_org_id from bookings where id = (r ->> 'id')::uuid) <> test.id('A'))
          and not exists (select 1 from jsonb_array_elements(people -> 'roles') r
                           where (select hiring_org_id from project_roles where id = (r ->> 'id')::uuid) <> test.id('A'))
     from n214)
  and exists (select 1 from bookings where project_id = test.id('pr15') and hiring_org_id = test.id('Z1org')));

set role authenticated;
select test.as('P');
select test.put('pr17s', create_project(target_org => test.id('A'), project_name => 'Keten voorbij', starts => current_date - 12,
                                        ends => current_date - 11));
reset role;
select test.svc($$insert into bookings (id, project_id, hiring_org_id, worker_profile_id, worker_org_id, connection_id,
                    starts_on, ends_on, terms_set_id, state, invited_at, responded_at) values
  (test.put('b17s', gen_random_uuid()), test.id('pr17s'), test.id('A'), test.id('Z1'), test.id('Z1org'), test.id('cA1'),
   current_date - 12, current_date - 11, test.id('tsA'), 'accepted', now(), now())$$);
select test.svc($$insert into bookings (id, project_id, hiring_org_id, worker_profile_id, worker_org_id, parent_booking_id, chain_kind,
                    starts_on, ends_on, terms_set_id, state, invited_at, responded_at) values
  (test.put('b17t', gen_random_uuid()), test.id('pr17s'), test.id('Z1org'), test.id('Z2'), test.id('Z2org'), test.id('b17s'), 'subcontract',
   current_date - 12, current_date - 11, test.id('tsSub'), 'accepted', now(), now())$$);
set role authenticated;
select test.as('P');
create temp table n215 as select set_project_archived(test.id('pr17s'), true) archived;
reset role;
create temp table n215b as select
  (select archived_at from bookings where id = test.id('b17s')) own_at,
  (select archived_at from bookings where id = test.id('b17t')) sub_at;
set role authenticated;
select test.as('P');
update n215 set archived = archived || ':' || set_project_archived(test.id('pr17s'), false);
reset role;
select test.ok('N215 een project archiveren neemt alleen de eigen klussen mee, niet die van de hoofdopdrachtnemer, ook niet terug',
  (select archived = 'ok:ok' from n215)
  and (select own_at is not null and sub_at is null from n215b)
  and (select archived_at is null from bookings where id = test.id('b17t')));

set role authenticated;
select test.as('P');
create temp table n216 as select project_history(test.id('pr26'), null, null) h;
reset role;
alter table n216 add column timeline jsonb;
update n216 set timeline = booking_timeline(test.id('bk26'), null);
select test.ok('N216 de afspraken die met de uitnodiging meegaan zijn geen andere afspraken: niet in de historie en niet in de tijdlijn',
  (select exists (select 1 from test.events17(h, 'booking.sent') e where e ->> 'bookingId' = test.id('bk26')::text)
          and not exists (select 1 from test.events17(h, 'terms.proposed') e
                           where e ->> 'bookingId' = test.id('bk26')::text
                             and e ->> 'at' = (select x ->> 'at' from test.events17(h, 'booking.sent') x
                                                where x ->> 'bookingId' = test.id('bk26')::text limit 1))
          and not exists (select 1 from jsonb_array_elements(timeline) e
                           where e ->> 'kind' = 'terms.proposed'
                             and e ->> 'at' = (select x ->> 'at' from jsonb_array_elements(timeline) x where x ->> 'kind' = 'booking.sent' limit 1))
     from n216)
  and exists (select 1 from terms_proposals where booking_id = test.id('bk26') and side = 'hiring_org'));

create temp table n216c as select booking_timeline(b.id, null) timeline, b.id from bookings b
 where b.origin = 'inquiry' and b.state in ('sent', 'accepted')
   and exists (select 1 from terms_proposals tp where tp.booking_id = b.id and tp.side = 'hiring_org');
select test.ok('N216b ook bij een klus die verstuurd ontstaat uit een uitvraag zijn de afspraken van de uitnodiging geen andere afspraken',
  (select count(*) > 0 from n216c)
  and not exists (select 1 from n216c c, jsonb_array_elements(c.timeline) e
                   where e ->> 'kind' in ('terms.proposed', 'terms.accepted')
                     and e ->> 'at' = (select x ->> 'at' from jsonb_array_elements(c.timeline) x where x ->> 'kind' = 'booking.sent' limit 1))
  and exists (select 1 from n216c c, jsonb_array_elements(c.timeline) e where e ->> 'kind' = 'booking.sent'));

create temp table n217 as
  select r.n, r.e ->> 'at' as at, r.e ->> 'id' as id
    from n206, jsonb_array_elements(h -> 'rows') with ordinality r(e, n)
  union all
  select 1000 + r.n, r.e ->> 'at', r.e ->> 'id'
    from n206, jsonb_array_elements(page1 -> 'rows') with ordinality r(e, n);
select test.ok('N217 binnen een moment staat wat later gebeurde bovenaan, op het nummer van het logboek en niet als tekst',
  not exists (select 1 from n217 a join n217 b on b.n = a.n + 1 and b.at = a.at
               where a.id not like 'sig:%' and b.id not like 'sig:%' and a.id::numeric < b.id::numeric)
  and exists (select 1 from n217 a join n217 b on b.n = a.n + 1 and b.at = a.at));

select test.ok('N218 Exporteren neemt de vastgelegde dossiers van de hele selectie, uit de database, niet alleen de rijen in beeld',
  (select (select array_agg(x order by x) from jsonb_array_elements_text(plain -> 'lockedIds') x)
          = (select array_agg(r ->> 'dossierId' order by r ->> 'dossierId') from jsonb_array_elements(plain -> 'rows') r where r ->> 'state' = 'locked')
          and jsonb_array_length(plain -> 'lockedIds') = (plain ->> 'locked')::int
          and jsonb_array_length(withdrawn_only -> 'lockedIds') = 0 from n202 where nothing is not null));

-- ------------------------------------------------------------------ 2.18 gegevens en privacy
-- D18 (Daan Achttien) deletes his account: a zzp'er with a passport, a relation with A that shares it and has a
-- standing agreement in the making, a finished job with a locked dossier, a company answer and a signature.
-- D19 (Dirk Negentien) asks too, and gets a job during the grace period.
reset role;
insert into test.ids select k, gen_random_uuid() from unnest(array['D18', 'D18org', 'D19', 'D19org']) k;
insert into auth.users (id, email) values (test.id('D18'), 'd18@test.nl'), (test.id('D19'), 'd19@test.nl');
insert into profiles (id, first_name, last_name, email, phone, avatar_url, date_of_birth, nationality) values
  (test.id('D18'), 'Daan', 'Achttien', 'd18@test.nl', '06-D18', test.id('D18')::text || '/avatar.jpg', '1990-05-01', 'NL'),
  (test.id('D19'), 'Dirk', 'Negentien', 'd19@test.nl', '06-D19', null, null, null);
insert into organizations (id, kind, name, country_code, registration_kind, registration_number) values
  (test.id('D18org'), 'sole_trader', 'Daan Licht', 'NL', 'kvk', '34567890'),
  (test.id('D19org'), 'sole_trader', 'Dirk Geluid', 'NL', 'kvk', '45678901');
insert into org_members (org_id, profile_id, role) values
  (test.id('D18org'), test.id('D18'), 'owner'), (test.id('A'), test.id('D18'), 'employee'),
  (test.id('D19org'), test.id('D19'), 'owner');
insert into profile_certificates (id, profile_id, type_key, certificate_number, valid_until, file_path) values
  (test.put('pcD18', gen_random_uuid()), test.id('D18'), 'vca_basic', 'VCA-218', current_date + 100, test.id('D18')::text || '/vca.pdf');
update profile_certificates set valid_until = current_date + 200 where id = test.id('pcD18');
insert into profile_intakes (id, profile_id, intake_version_id, answers, valid_until) values
  (test.put('piD18', gen_random_uuid()), test.id('D18'), test.id('iv'), '{"client_count": "7_plus"}', current_date + 300);
insert into org_insurances (org_id, kind, insurer, valid_until, file_path) values
  (test.id('D18org'), 'liability', 'Verzekeraar Achttien', current_date + 300, test.id('D18org')::text || '/polis.pdf');
insert into terms_sets (id, authored_by_org_id, authored_by, rate_cents, rate_unit) values
  (test.put('tsD18', gen_random_uuid()), test.id('D18org'), test.id('D18'), 4500, 'hour');
insert into own_terms (org_id, name, terms_set_id) values (test.id('D18org'), 'Standaard Daan', test.id('tsD18'));
insert into notifications (profile_id, kind) values (test.id('D18'), 'export_ready');
insert into notification_preferences (profile_id, kind, by_email) values (test.id('D18'), 'booking', false);
insert into availability_rules (profile_id, weekday, is_available) values (test.id('D18'), 1, false);
insert into availability_blocks (profile_id, starts_on, ends_on, reason) values (test.id('D18'), current_date + 30, current_date + 31, 'Vakantie Daan');
insert into kordis_admins (profile_id) values (test.id('D18'));
insert into legal_acceptances (profile_id, document_key, version, accepted_at) values
  (test.id('D18'), 'terms', '2026.1', now() - interval '30 days'), (test.id('D18'), 'privacy', '2026.1', now() - interval '29 days');
insert into connections (id, hiring_org_id, worker_org_id, worker_profile_id, initiated_by_side, state, accepted_at, shares_passport, created_by) values
  (test.put('cD18', gen_random_uuid()), test.id('A'), test.id('D18org'), test.id('D18'), 'hiring_org', 'active', now() - interval '20 days', true, test.id('P')),
  (test.put('cD18x', gen_random_uuid()), test.id('Xorg'), test.id('D18org'), test.id('D18'), 'hiring_org', 'active', now() - interval '10 days', false, test.id('X'));
insert into standing_agreements (id, connection_id, name, state, created_by) values
  (test.put('saD18', gen_random_uuid()), test.id('cD18'), 'Vast Daan', 'proposed', test.id('P'));
insert into terms_proposals (id, standing_agreement_id, terms_set_id, side, proposed_by) values
  (test.put('tpD18', gen_random_uuid()), test.id('saD18'), test.id('tsA'), 'hiring_org', test.id('P'));
insert into bookings (id, project_id, hiring_org_id, worker_profile_id, worker_org_id, connection_id, starts_on, ends_on,
                      terms_set_id, state, invited_at, responded_at, intake_confirmed_id, intake_confirmed_at) values
  (test.put('bD18', gen_random_uuid()), test.id('pr17a'), test.id('A'), test.id('D18'), test.id('D18org'), test.id('cD18'),
   current_date - 10, current_date - 9, test.id('tsA'), 'accepted', now() - interval '15 days', now() - interval '14 days',
   test.id('piD18'), now() - interval '14 days');
insert into dossiers (id, booking_id, state, checklist_version_id)
  values (test.put('dD18', gen_random_uuid()), test.id('bD18'), 'draft', (select id from checklist_versions where is_current));
insert into dossier_answers (dossier_id, question_id, value, note, source, answered_by)
  values (test.id('dD18'), test.q(1), 'a', 'Geheim bedrijfsantwoord achttien', 'person', test.id('P'));
update dossiers set state = 'locked', outcome = 'independent', answers_confirmed_by = test.id('P'), answers_confirmed_at = now(),
                    locked_at = now(), locked_by = test.id('P'), snapshot = '{}', snapshot_hash = md5('dD18')
 where id = test.id('dD18');
insert into documents (id, booking_id, org_id, kind, title, file_path, file_hash, agreement_state, generated_from_dossier_id, uploaded_by)
  values (test.put('docD18', gen_random_uuid()), test.id('bD18'), test.id('A'), 'agreement', 'Bevestiging Daan', 'a/d18.pdf', 'h',
          'signed', test.id('dD18'), test.id('P'));
insert into signature_requests (id, document_id, signer_profile_id, signer_email, signer_name, expires_at, sent_at)
  values (test.put('srD18', gen_random_uuid()), test.id('docD18'), test.id('D18'), 'd18@test.nl', 'Daan Achttien', now() + interval '7 days', now());
insert into signatures (signature_request_id, document_hash, signer_name, signer_email, email_verified_at, ip_address, evidence)
  values (test.id('srD18'), 'h', 'Daan Achttien', 'd18@test.nl', now(), '10.0.0.18', '{"method": "click"}');
insert into storage.objects (bucket_id, name, created_at) values
  ('certificates', test.id('D18')::text || '/vca.pdf', now()),
  ('avatars', test.id('D18')::text || '/avatar.jpg', now()),
  ('insurances', test.id('D18org')::text || '/polis.pdf', now()),
  ('exports', test.id('D18')::text || '/copy/oud.pdf', now() - interval '8 days'),
  ('exports', test.id('D18')::text || '/copy/nieuw.pdf', now() - interval '1 day'),
  ('exports', test.id('A')::text || '/' || test.id('bD18')::text || '/oud.pdf', now() - interval '8 days');
set role authenticated;
select test.as('D18');
select test.put('gD18', grant_support_access(null, 3, 'Kopie lukt niet'));
reset role;
insert into support_access_log (grant_id, opened_by, subject_table, subject_id)
  values (test.id('gD18'), 'Pascal', 'profile_certificates', test.id('pcD18'));

-- Asking. The owner of A has a company with a right; Z1 has a job that still runs.
create temp table n219 as select
  request_account_deletion_as(test.id('D18')) first,
  (select deletion_due_at from profiles where id = test.id('D18')) due_at;
alter table n219 add column second jsonb, add column z1 jsonb, add column owner jsonb, add column d19 jsonb;
update n219 set second = request_account_deletion_as(test.id('D18')), z1 = request_account_deletion_as(test.id('Z1')),
  owner = request_account_deletion_as((select profile_id from org_members where org_id = test.id('A') and role = 'owner' and is_active)),
  d19 = request_account_deletion_as(test.id('D19'));
update n219 set due_at = (select deletion_due_at from profiles where id = test.id('D18'));
select test.ok('N219 verwijderen aanvragen geeft de Nederlandse dag over veertien dagen, om 00:00 in Amsterdam',
  (select first ->> 'code' = 'ok' and (first ->> 'dueOn')::date = dutch_today() + 14
          and (first ->> 'dueAt')::timestamptz = (dutch_today() + 14)::timestamp at time zone 'Europe/Amsterdam'
          and due_at = (dutch_today() + 14)::timestamp at time zone 'Europe/Amsterdam'
          and to_char(due_at at time zone 'Europe/Amsterdam', 'HH24:MI') = '00:00'
          and first ->> 'email' = 'd18@test.nl' and first ->> 'name' = 'Daan Achttien'
          and d19 ->> 'code' = 'ok' from n219)
  and (select deletion_requested_at is not null and deleted_at is null from profiles where id = test.id('D18')));
select test.ok('N220 een tweede verzoek is een conflict, en een lopende klus of een bedrijf houdt een verzoek tegen',
  (select second = '{"code": "conflict"}'::jsonb
          and z1 ->> 'code' = 'blocked'
          and exists (select 1 from jsonb_array_elements(z1 -> 'blockers') b
                       where b ->> 'code' = 'running_job' and (b ->> 'count')::int > 0 and b -> 'orgName' is null)
          and owner ->> 'code' = 'blocked'
          and exists (select 1 from jsonb_array_elements(owner -> 'blockers') b
                       where b ->> 'code' = 'company_owner' and b ->> 'orgName' = org_display_name(test.id('A')) and b -> 'count' is null)
     from n219)
  and (select deletion_requested_at is null from profiles where id = test.id('Z1'))
  and (select bool_and(deletion_requested_at is null) from profiles p
        where p.id = (select profile_id from org_members where org_id = test.id('A') and role = 'owner' and is_active)));

-- H7 for D18, for a stranger, and without a session.
set role authenticated;
select test.as('D18');
create temp table n221 as select privacy_overview(test.id('D18org')) own, privacy_overview(test.id('A')) at_a,
  privacy_overview(test.id('Xorg')) not_mine;
select test.as('X');
select test.put('gX18', grant_support_access(test.id('Xorg'), 1, 'Lijst klopt niet'));
create temp table n221x as select privacy_overview(test.id('D18org')) stranger, privacy_overview(test.id('Xorg')) own_company;
select test.as('nobody');
create temp table n221n as select privacy_overview(null) nobody;
reset role;
select test.ok('N221 Gegevens en privacy toont zijn eigen verzoek, akkoorden, delen, meekijken en kopie',
  (select (own -> 'deletion' ->> 'dueOn')::date = dutch_today() + 14 and own -> 'deletion' -> 'deletedAt' = 'null'::jsonb
          and own -> 'blockers' = '[]'::jsonb
          and jsonb_array_length(own -> 'accepted') = 2 and own -> 'accepted' -> 0 ->> 'document' = 'privacy'
          and own -> 'accepted' -> 0 ->> 'version' = '2026.1'
          and own -> 'sharing' = jsonb_build_array(jsonb_build_object('connectionId', test.id('cD18'), 'orgName', org_display_name(test.id('A')),
                                                                       'clientId', test.id('cD18')))
          and own -> 'support' ->> 'canGrantOrg' = 'false' and own -> 'support' ->> 'orgName' = 'Daan Licht'
          and jsonb_array_length(own -> 'support' -> 'active') = 1 and own -> 'support' -> 'active' -> 0 ->> 'id' = test.id('gD18')::text
          and own -> 'support' -> 'log' -> 0 ->> 'subject' = 'profile_certificates'
          and jsonb_typeof(own -> 'support' -> 'log' -> 0 -> 'id') = 'string'
          and own -> 'support' -> 'active' -> 0 ? 'orgName' and own -> 'support' -> 'active' -> 0 -> 'orgName' = 'null'::jsonb
          and (own -> 'copy' ->> 'until')::timestamptz = (own -> 'copy' ->> 'createdAt')::timestamptz + interval '7 days'
          and (own -> 'copy' ->> 'createdAt')::timestamptz > now() - interval '2 days'
          and at_a -> 'support' ->> 'canGrantOrg' = 'false' and at_a -> 'support' ->> 'orgName' = org_display_name(test.id('A'))
          and not_mine -> 'support' -> 'orgName' = 'null'::jsonb and not_mine -> 'sharing' = own -> 'sharing'
     from n221));
select test.ok('N222 een ander ziet niets van hem: alleen zijn eigen deel, en zonder sessie niets',
  (select stranger -> 'deletion' ->> 'requestedAt' is null and stranger -> 'sharing' = '[]'::jsonb
          and stranger -> 'support' ->> 'canGrantOrg' = 'false' and stranger -> 'support' -> 'orgName' = 'null'::jsonb
          and stranger -> 'copy' = 'null'::jsonb
          and position(test.id('D18')::text in stranger::text) = 0 and position('Daan' in stranger::text) = 0
          and own_company -> 'support' ->> 'canGrantOrg' = 'true'
          and exists (select 1 from jsonb_array_elements(own_company -> 'support' -> 'active') g
                       where g ->> 'id' = test.id('gX18')::text and g ->> 'orgName' = org_display_name(test.id('Xorg')))
          and not exists (select 1 from jsonb_array_elements(own_company -> 'support' -> 'active') g where g ->> 'id' = test.id('gD18')::text)
     from n221x)
  and (select nobody is null from n221n));

-- The copy: everything of his, nothing of anyone else.
create temp table n223 as select my_data_as(test.id('D18')) d, my_data_as(gen_random_uuid()) missing;
select test.ok('N223 de kopie heeft zijn profiel, paspoort, voorwaarden, relaties, klussen, akkoorden en meekijken',
  (select d -> 'profile' ->> 'firstName' = 'Daan' and d -> 'profile' ->> 'phone' = '06-D18' and d -> 'profile' ->> 'dateOfBirth' = '1990-05-01'
          and jsonb_array_length(d -> 'orgs') = 2
          and exists (select 1 from jsonb_array_elements(d -> 'orgs') o where o ->> 'name' = 'Daan Licht' and o ->> 'registrationNumber' = '34567890')
          and exists (select 1 from jsonb_array_elements(d -> 'orgs') o where o ->> 'role' = 'employee' and not o ? 'registrationNumber')
          and d -> 'certificates' -> 0 ->> 'number' = 'VCA-218' and (d -> 'certificates' -> 0 ->> 'validUntil')::date = current_date + 200
          and not (d -> 'certificates' -> 0) ? 'file_path' and position('/vca.pdf' in d::text) = 0
          and d -> 'insurances' -> 0 ->> 'insurer' = 'Verzekeraar Achttien'
          and exists (select 1 from jsonb_array_elements(d -> 'intake' -> 'answers') a
                       where a ->> 'question' like 'Voor hoeveel verschillende opdrachtgevers%' and a -> 'answer' = '["7 of meer"]'::jsonb)
          and position('7_plus' in (d -> 'intake')::text) = 0
          and d -> 'terms' -> 0 ->> 'name' = 'Standaard Daan' and (d -> 'terms' -> 0 -> 'terms' ->> 'rate_cents')::int = 4500
          and jsonb_array_length(d -> 'availability' -> 'rules') = 1 and d -> 'availability' -> 'blocks' -> 0 ->> 'reason' = 'Vakantie Daan'
          and jsonb_array_length(d -> 'connections') = 2
          and exists (select 1 from jsonb_array_elements(d -> 'jobs') j where j ->> 'projectName' = 'Voorbij' and j ->> 'state' = 'accepted')
          and jsonb_array_length(d -> 'legal') = 2
          and jsonb_array_length(d -> 'support' -> 'grants') = 1 and d -> 'support' -> 'log' -> 0 ->> 'subject' = 'profile_certificates'
          and missing is null from n223));
select test.ok('N224 de kopie heeft niets van een ander: geen antwoord van het bedrijf, geen naam, telefoon of adres, geen prijs van een klus',
  (select bool_and(position(w in d::text) = 0)
     from n223, unnest(array['Geheim bedrijfsantwoord', 'P Test', 'O Test', 'X Test', 'p@test.nl', 'o@test.nl', 'x@test.nl',
                             '06-P', '06-O', '06-X', 'Pascal', 'Bevestiging Daan', 'independent', 'outcome']) w)
  and (select bool_and(not j ? 'rate_cents' and not j ? 'terms') from n223, jsonb_array_elements(d -> 'jobs') j));

-- The day before: due tomorrow at 00:00. Nothing happens, and Toch niet still works.
update profiles set deletion_due_at = (dutch_today() + 1)::timestamp at time zone 'Europe/Amsterdam'
 where id = test.id('D18') and deletion_requested_at is not null;
create temp table n225 as select claim_account_deletions() claimed;
set role authenticated;
select test.as('D18');
create temp table n225b as select not test.throws($$select cancel_account_deletion()$$) cancelled;
reset role;
select test.ok('N225 de dag ervoor gebeurt er niets, en Toch niet kan nog',
  (select claimed = '[]'::jsonb from n225) and (select cancelled from n225b)
  and (select deletion_requested_at is null and deletion_due_at is null and deleted_at is null from profiles where id = test.id('D18'))
  and (select count(*) = 1 from profile_certificates where profile_id = test.id('D18')));

-- The day itself: due today at 00:00. D19 got a job in the grace period and is skipped.
select request_account_deletion_as(test.id('D18'));
insert into bookings (id, project_id, hiring_org_id, worker_profile_id, worker_org_id, starts_on, ends_on, terms_set_id, state, invited_at)
  values (test.put('bD19', gen_random_uuid()), test.id('pr17'), test.id('A'), test.id('D19'), test.id('D19org'),
          current_date + 2, current_date + 3, test.id('tsA'), 'sent', now());
update profiles set deletion_due_at = dutch_today()::timestamp at time zone 'Europe/Amsterdam'
 where id in (test.id('D18'), test.id('D19')) and deletion_requested_at is not null;
-- His eenmanszaak hires too: Z2 with a standing agreement in the making, an introduction to someone new and an
-- inquiry still out. It has an address and a contact. A and Xorg have an inquiry out to him.
update organizations set legal_name = 'Daan Licht', trade_name = 'Daan Licht en Geluid', vat_number = 'NL001234567B01',
                         signer_name = 'Daan Achttien', address_line = 'Lichtstraat 18', postal_code = '1018 AA', city = 'Amsterdam',
                         business_email = 'info@daanlicht.nl', business_phone = '020-1818181'
 where id = test.id('D18org');
insert into connections (id, hiring_org_id, worker_org_id, worker_profile_id, initiated_by_side, state, accepted_at, shares_passport, created_by) values
  (test.put('cD18h', gen_random_uuid()), test.id('D18org'), test.id('Z2org'), test.id('Z2'), 'hiring_org', 'active', now() - interval '5 days', true, test.id('D18'));
insert into connections (id, hiring_org_id, invite_email, invite_name, initiated_by_side, state, created_by) values
  (test.put('cD18i', gen_random_uuid()), test.id('D18org'), 'nieuw@test.nl', 'Nieuw', 'hiring_org', 'invited', test.id('D18'));
insert into standing_agreements (id, connection_id, name, state, created_by) values
  (test.put('saD18h', gen_random_uuid()), test.id('cD18h'), 'Vast Z2 bij Daan', 'proposed', test.id('D18'));
insert into terms_proposals (id, standing_agreement_id, terms_set_id, side, proposed_by) values
  (test.put('tpD18h', gen_random_uuid()), test.id('saD18h'), test.id('tsD18'), 'hiring_org', test.id('D18'));
insert into inquiries (id, org_id, title, feedback_by, state, sent_at, created_by) values
  (test.put('inqD18h', gen_random_uuid()), test.id('D18org'), 'Uitvraag van Daan', current_date + 5, 'sent', now(), test.id('D18')),
  (test.put('inqD18a', gen_random_uuid()), test.id('A'), 'Uitvraag aan Daan', current_date + 5, 'sent', now(), test.id('P')),
  (test.put('inqD18x', gen_random_uuid()), test.id('Xorg'), 'Herinnering aan Daan', current_date + 5, 'sent', now(), test.id('X'));
insert into inquiry_items (id, inquiry_id, project_id, project_role_id, starts_on, ends_on) values
  (test.put('itD18h', gen_random_uuid()), test.id('inqD18h'), test.id('pr17'), test.id('r17'), current_date + 6, current_date + 7),
  (test.put('itD18a', gen_random_uuid()), test.id('inqD18a'), test.id('pr17'), test.id('r17'), current_date + 6, current_date + 7);
insert into inquiry_recipients (id, inquiry_id, connection_id, sent_at, responded_at) values
  (test.put('rcD18h', gen_random_uuid()), test.id('inqD18h'), test.id('cD18h'), now(), now()),
  (test.put('rcD18a', gen_random_uuid()), test.id('inqD18a'), test.id('cD18'), now(), now()),
  (test.put('rcD18x', gen_random_uuid()), test.id('inqD18x'), test.id('cD18x'), now(), null);
insert into inquiry_responses (id, inquiry_item_id, recipient_id, answer, valid_until) values
  (test.put('rsD18h', gen_random_uuid()), test.id('itD18h'), test.id('rcD18h'), 'yes', current_date + 5),
  (test.put('rsD18a', gen_random_uuid()), test.id('itD18a'), test.id('rcD18a'), 'yes', current_date + 5);
select test.as('P');
create temp table n239pre as select hire_candidates(test.id('A'), test.id('pr17'), true) candidates;
select test.as('nobody');
create temp table n226pre as select
  (select count(*) from dossiers d join bookings b on b.id = d.booking_id where b.worker_profile_id = test.id('D18')) dossiers,
  (select count(*) from signatures s join signature_requests r on r.id = s.signature_request_id where r.signer_profile_id = test.id('D18')) signatures,
  (select jsonb_agg(to_jsonb(l) order by l.id) from legal_acceptances l where l.profile_id = test.id('D18')) legal,
  (select count(*) from audit_log where (table_name = 'profile_certificates' and record_id = test.id('pcD18'))
                                     or (table_name = 'profile_intakes' and record_id = test.id('piD18'))) audit_rows,
  jsonb_array_length(booking_timeline(test.id('bD18'), null)) timeline,
  copy_ready_as(test.id('D18')) ready;
create temp table n226 as select claim_account_deletions() claimed;
alter table n226 add column again jsonb;
update n226 set again = claim_account_deletions();
set role authenticated;
select test.as('D18');
create temp table n226b as select test.throws($$select cancel_account_deletion()$$) no_cancel;
reset role;
select test.ok('N226 op de dag zelf wordt hij verwijderd, een keer: Toch niet kan dan niet meer',
  (select jsonb_array_length(claimed) = 1 and claimed -> 0 ->> 'profileId' = test.id('D18')::text
          and claimed -> 0 ->> 'email' = 'd18@test.nl' and claimed -> 0 ->> 'name' = 'Daan Achttien'
          and claimed -> 0 -> 'soleTraderOrgIds' = jsonb_build_array(test.id('D18org'))
          and claimed -> 0 ->> 'stage' = 'close'
          and again = '[]'::jsonb from n226)
  and (select no_cancel from n226b)
  and (select deleted_at is not null from profiles where id = test.id('D18')));
select test.ok('N227 wie in de bedenktijd een klus kreeg, wordt overgeslagen zolang die loopt',
  (select not exists (select 1 from jsonb_array_elements(claimed) c where c ->> 'profileId' = test.id('D19')::text) from n226)
  and (select deleted_at is null and deletion_requested_at is not null from profiles where id = test.id('D19')));
select test.ok('N228 weg zijn certificaten, intake, verzekeringen, eigen voorwaarden, meldingen, beschikbaarheid en beheer',
  (select count(*) = 0 from profile_certificates where profile_id = test.id('D18'))
  and (select count(*) = 0 from profile_intakes where profile_id = test.id('D18'))
  and (select count(*) = 0 from org_insurances where org_id = test.id('D18org'))
  and (select count(*) = 0 from own_terms where org_id = test.id('D18org'))
  and (select count(*) = 1 from terms_sets where id = test.id('tsD18'))
  and (select count(*) = 0 from notifications where profile_id = test.id('D18'))
  and (select count(*) = 0 from notification_preferences where profile_id = test.id('D18'))
  and (select count(*) = 0 from availability_rules where profile_id = test.id('D18'))
  and (select count(*) = 0 from availability_blocks where profile_id = test.id('D18'))
  and (select count(*) = 0 from kordis_admins where profile_id = test.id('D18'))
  and (select intake_confirmed_id is null and intake_confirmed_at is not null from bookings where id = test.id('bD18'))
  and (select timeline = jsonb_array_length(booking_timeline(test.id('bD18'), null)) from n226pre));
select test.ok('N229 het profiel houdt alleen de naam, en de lidmaatschappen staan uit',
  (select first_name = 'Daan' and last_name = 'Achttien' and email = test.id('D18')::text || '@verwijderd.invalid'
          and phone is null and avatar_url is null and date_of_birth is null and nationality is null
     from profiles where id = test.id('D18'))
  and (select count(*) = 2 and bool_and(not is_active) from org_members where profile_id = test.id('D18')));
select test.ok('N230 zijn relaties en de vaste afspraak zijn beeindigd, delen staat uit, en het bedrijf hoort het',
  (select bool_and(state = 'ended' and ended_by_side = 'worker' and not shares_passport and ended_at is not null)
     from connections where worker_profile_id = test.id('D18'))
  and (select state = 'ended' and ended_reason = 'ended' from standing_agreements where id = test.id('saD18'))
  and (select state = 'withdrawn' from terms_proposals where id = test.id('tpD18'))
  and exists (select 1 from notifications where kind = 'connection_ended' and subject_id = test.id('cD18') and org_id = test.id('A'))
  and exists (select 1 from notifications where kind = 'standing_ended' and subject_id = test.id('saD18'))
  and (select count(*) = 1 and bool_and(revoked_at is not null) from support_access_grants where profile_id = test.id('D18')));
select test.ok('N231 wat blijft, blijft: akkoorden, dossiers en handtekeningen; de audit houdt de gebeurtenis zonder de inhoud',
  (select legal = (select jsonb_agg(to_jsonb(l) order by l.id) from legal_acceptances l where l.profile_id = test.id('D18'))
          and dossiers = (select count(*) from dossiers d join bookings b on b.id = d.booking_id where b.worker_profile_id = test.id('D18'))
          and signatures = (select count(*) from signatures s join signature_requests r on r.id = s.signature_request_id
                             where r.signer_profile_id = test.id('D18'))
          and dossiers = 1 and signatures = 1 and audit_rows = 3
          and audit_rows + 2 = (select count(*) from audit_log where (table_name = 'profile_certificates' and record_id = test.id('pcD18'))
                                                            or (table_name = 'profile_intakes' and record_id = test.id('piD18')))
     from n226pre)
  and not exists (select 1 from audit_log where ((table_name = 'profile_certificates' and record_id = test.id('pcD18'))
                                              or (table_name = 'profile_intakes' and record_id = test.id('piD18')))
                                            and (before is not null or after is not null)));
update auth.users set email = 'nieuw18@test.nl' where id = test.id('D18');
update auth.users set email = 'nieuw19@test.nl' where id = test.id('D19');
create temp table n232 as select copy_ready_as(test.id('D18')) after_ready, expired_copies() expired,
  request_account_deletion_as(test.id('D18')) again;
select test.ok('N232 een nieuw adres bij Supabase komt niet meer in een verwijderd profiel, en daarna geen kopie en geen nieuw verzoek',
  (select email = test.id('D18')::text || '@verwijderd.invalid' from profiles where id = test.id('D18'))
  and (select email = 'nieuw19@test.nl' from profiles where id = test.id('D19'))
  and (select ready = jsonb_build_object('email', 'd18@test.nl', 'name', 'Daan Achttien') from n226pre)
  and (select after_ready is null and again = '{"code": "conflict"}'::jsonb from n232)
  and not exists (select 1 from notifications where profile_id = test.id('D18')));
select test.ok('N233 alleen kopieen ouder dan zeven dagen gaan weg, geen export van een dossier',
  (select test.id('D18')::text || '/copy/oud.pdf' = any(expired)
          and not test.id('D18')::text || '/copy/nieuw.pdf' = any(expired)
          and not exists (select 1 from unnest(expired) e where e not like '%/copy/%') from n232));
set role authenticated;
select test.as('Z2');
create temp table n234 as select
  test.throws($$select deletion_blockers_for(test.id('Z2'))$$) blockers_for,
  test.throws($$select request_account_deletion_as(test.id('Z2'))$$) request_as,
  test.throws($$select claim_account_deletions()$$) claim,
  test.throws($$select delete_account_data(test.id('Z2'))$$) delete_data,
  test.throws($$select expired_copies()$$) expired,
  test.throws($$select my_data_as(test.id('Z2'))$$) my_data,
  test.throws($$select copy_ready_as(test.id('Z2'))$$) ready,
  test.throws($$select finish_account_deletion(test.id('Z2'))$$) finish,
  deletion_blockers() blockers;
reset role;
select test.ok('N234 verwijderen, de kopie en de nachtelijke run zijn alleen voor de functies met de service role',
  (select blockers_for and request_as and claim and delete_data and expired and my_data and ready and finish from n234)
  and (select deletion_requested_at is null and deleted_at is null from profiles where id = test.id('Z2'))
  and (select bool_and(has_function_privilege('service_role', f, 'execute'))
         from unnest(array['deletion_blockers_for(uuid)', 'request_account_deletion_as(uuid)', 'claim_account_deletions()',
                           'expired_copies()', 'my_data_as(uuid)', 'copy_ready_as(uuid)', 'finish_account_deletion(uuid)']) f)
  and not has_function_privilege('service_role', 'delete_account_data(uuid)', 'execute')
  and (select bool_and(has_function_privilege('authenticated', f, 'execute') and not has_function_privilege('anon', f, 'execute'))
         from unnest(array['privacy_overview(uuid)', 'deletion_blockers()', 'cancel_account_deletion()']) f));

-- The next nights. Within the hour of night 1 nothing, and finish cannot come before the login is closed. With
-- the access token he still has he writes something; the next night removes it again. Finish comes only an hour
-- after the login was closed, and every row has the old address for the last mail.
create temp table n235 as select
  (select deletion_mail_to from profiles where id = test.id('D18')) waiting_mail,
  claim_account_deletions() too_soon,
  finish_account_deletion(test.id('D18')) finish_early,
  account_login_closed(test.id('Z2')) not_deleted;
insert into profile_certificates (id, profile_id, type_key, certificate_number, valid_until, file_path) values
  (test.put('pcD18b', gen_random_uuid()), test.id('D18'), 'vca_basic', 'VCA-218B', current_date + 100, test.id('D18')::text || '/vca2.pdf');
update profiles set phone = '06-NA-D18' where id = test.id('D18');
update profiles set deleted_at = now() - interval '25 hours' where id = test.id('D18');
alter table n235 add column night2 jsonb, add column certs2 bigint, add column phone2 text, add column closed boolean,
  add column soon jsonb, add column night3 jsonb, add column certs3 bigint, add column phone3 text,
  add column closed_at timestamptz, add column closed_again boolean, add column finished boolean, add column after jsonb;
-- Night 2: the login could not be closed (the soft delete failed), so close again.
update n235 set night2 = claim_account_deletions();
update n235 set certs2 = (select count(*) from profile_certificates where profile_id = test.id('D18')),
                phone2 = (select phone from profiles where id = test.id('D18'));
update n235 set closed = account_login_closed(test.id('D18'));
update n235 set soon = claim_account_deletions();
-- Within the hour after the login closed he writes once more.
insert into profile_certificates (profile_id, type_key, certificate_number, valid_until, file_path) values
  (test.id('D18'), 'vca_basic', 'VCA-218C', current_date + 100, test.id('D18')::text || '/vca3.pdf');
update profiles set phone = '06-NA2-D18' where id = test.id('D18');
-- Night 3: the login has been closed for longer than an hour.
update profiles set deletion_login_closed_at = now() - interval '2 hours' where id = test.id('D18');
update n235 set night3 = claim_account_deletions();
update n235 set certs3 = (select count(*) from profile_certificates where profile_id = test.id('D18')),
                phone3 = (select phone from profiles where id = test.id('D18')),
                closed_at = (select deletion_login_closed_at from profiles where id = test.id('D18'));
update n235 set closed_again = account_login_closed(test.id('D18'));
update n235 set finished = finish_account_deletion(test.id('D18'));
update n235 set after = claim_account_deletions();
select test.ok('N235 de volgende nachten: close tot de login een uur dicht is, dan finish; elke rij heeft het oude adres',
  (select waiting_mail = 'd18@test.nl' and too_soon = '[]'::jsonb and not finish_early and not not_deleted
          and jsonb_array_length(night2) = 1 and night2 -> 0 ->> 'profileId' = test.id('D18')::text and night2 -> 0 ->> 'stage' = 'close'
          and night2 -> 0 -> 'soleTraderOrgIds' = jsonb_build_array(test.id('D18org'))
          and closed and jsonb_array_length(soon) = 1 and soon -> 0 ->> 'stage' = 'close'
          and jsonb_array_length(night3) = 1 and night3 -> 0 ->> 'stage' = 'finish'
          and night3 -> 0 -> 'soleTraderOrgIds' = jsonb_build_array(test.id('D18org'))
          and (select bool_and(x ->> 'email' = 'd18@test.nl' and x ->> 'name' = 'Daan Achttien')
                 from jsonb_array_elements(night2 || soon || night3) x)
          and closed_again and finished and after = '[]'::jsonb from n235)
  and (select claimed -> 0 ->> 'email' = 'd18@test.nl' from n226)
  and (select deletion_finished_at is not null and deletion_mail_to is null and email = test.id('D18')::text || '@verwijderd.invalid'
              and deletion_login_closed_at = (select closed_at from n235)
         from profiles where id = test.id('D18')));
select test.ok('N236 wat hij na het verwijderen nog schreef, gaat de volgende nacht weg, en het bedrijf hoort het maar een keer',
  (select certs2 = 0 and phone2 is null and certs3 = 0 and phone3 is null from n235)
  and not exists (select 1 from audit_log where table_name = 'profile_certificates'
                     and record_id = test.id('pcD18b') and (before is not null or after is not null))
  and (select count(*) = (select count(*) from org_members where org_id = test.id('A') and is_active and role in ('owner', 'planner'))
         from notifications where kind = 'connection_ended' and subject_id = test.id('cD18'))
  and (select count(*) = 1 from notifications where kind = 'standing_ended' and subject_id = test.id('saD18h'))
  and (select count(*) = 1 from notifications where kind = 'connection_ended' and subject_id = test.id('cD18h')));
select test.ok('N237 wat zijn eenmanszaak met anderen had, is beeindigd: relatie, vaste afspraak, voorstel en uitvraag',
  (select state = 'ended' and ended_by_side = 'hiring_org' and not shares_passport and ended_at is not null
     from connections where id = test.id('cD18h'))
  and (select state = 'ended' and ended_by_side = 'hiring_org' from connections where id = test.id('cD18i'))
  and exists (select 1 from notifications where kind = 'connection_ended' and subject_id = test.id('cD18h')
                 and profile_id = test.id('Z2') and org_id = test.id('Z2org'))
  and (select state = 'ended' and ended_reason = 'ended' from standing_agreements where id = test.id('saD18h'))
  and (select state = 'withdrawn' from terms_proposals where id = test.id('tpD18h'))
  and exists (select 1 from notifications where kind = 'standing_ended' and subject_id = test.id('saD18h') and profile_id = test.id('Z2'))
  and (select state = 'closed' and closed_at is not null from inquiries where id = test.id('inqD18h'))
  and (select outcome = 'not_this_time' and decided_by = test.id('D18') from inquiry_responses where id = test.id('rsD18h'))
  and exists (select 1 from notifications where kind = 'inquiry_closed' and subject_id = test.id('inqD18h') and profile_id = test.id('Z2'))
  and (select state = 'sent' from inquiries where id = test.id('inqD18a')));
select test.ok('N238 van zijn eenmanszaak gaan adres en contact weg; naam, nummers en ondertekenaar blijven',
  (select address_line is null and postal_code is null and city is null and business_email is null and business_phone is null
          and name = 'Daan Licht' and legal_name = 'Daan Licht' and trade_name = 'Daan Licht en Geluid'
          and registration_number = '34567890' and vat_number = 'NL001234567B01' and country_code = 'NL'
          and signer_name = 'Daan Achttien'
     from organizations where id = test.id('D18org')));
-- A company he worked for no longer finds him, reminds him or tells him Dit keer niet.
select test.as('P');
create temp table n239 as select hire_candidates(test.id('A'), test.id('pr17'), true) candidates,
  assign_inquiry_as(test.id('P'), test.id('rsD18a'), 'not_this_time') not_this_time,
  remind_inquiry_as(test.id('X'), test.id('inqD18x')) reminded;
alter table n239 add column closed jsonb, add column cancelled jsonb;
update n239 set closed = close_inquiry_as(test.id('P'), test.id('inqD18a'), 'close');
update n239 set cancelled = close_inquiry_as(test.id('X'), test.id('inqD18x'), 'cancel');
select test.as('nobody');
select test.ok('N239 een bedrijf vindt hem niet meer bij het inhuren, en een uitvraag mailt hem niet en geeft geen melding',
  (select exists (select 1 from jsonb_array_elements(candidates) c where c ->> 'connection_id' = test.id('cD18')::text) from n239pre)
  and (select not exists (select 1 from jsonb_array_elements(candidates) c where c ->> 'connection_id' = test.id('cD18')::text)
          and jsonb_array_length(candidates) > 0
          and not_this_time ->> 'code' = 'ok' and not_this_time -> 'email' = 'null'::jsonb
          and reminded ->> 'code' = 'ok' and reminded -> 'recipients' = '[]'::jsonb
          and position('verwijderd.invalid' in (not_this_time || reminded)::text) = 0
          and closed ->> 'code' = 'ok' and closed ->> 'state' = 'closed' and closed -> 'recipients' = '[]'::jsonb
          and cancelled ->> 'code' = 'ok' and cancelled ->> 'state' = 'cancelled' and cancelled -> 'recipients' = '[]'::jsonb
          and position('d18@' in (closed || cancelled)::text) = 0 and position('verwijderd.invalid' in (closed || cancelled)::text) = 0
     from n239)
  and not exists (select 1 from notifications where kind in ('inquiry_closed', 'inquiry_cancelled')
                     and subject_id in (test.id('inqD18a'), test.id('inqD18x')))
  and (select outcome = 'not_this_time' from inquiry_responses where id = test.id('rsD18a'))
  and (select reminded_at is null from inquiry_recipients where id = test.id('rcD18x'))
  and not exists (select 1 from notifications where profile_id = test.id('D18')));

-- D20 (Daan Twintig) is deleted while things wait for his signature: a standing agreement with A on Wacht op
-- handtekening (P and he sign), a second one that he signed and P not yet, the confirmation of a finished job,
-- and a document of the project. He sent an introduction as zzp'er and his eenmanszaak one; there is an
-- invitation to his address and a link of his that was used, and he reads the newsletter.
reset role;
insert into test.ids select k, gen_random_uuid() from unnest(array['D20', 'D20org']) k;
insert into auth.users (id, email) values (test.id('D20'), 'd20@test.nl');
insert into profiles (id, first_name, last_name, email) values (test.id('D20'), 'Daan', 'Twintig', 'd20@test.nl');
insert into organizations (id, kind, name, country_code, registration_kind, registration_number) values
  (test.id('D20org'), 'sole_trader', 'Daan Twintig Licht', 'NL', 'kvk', '56789012');
insert into org_members (org_id, profile_id, role) values (test.id('D20org'), test.id('D20'), 'owner');
insert into connections (id, hiring_org_id, worker_org_id, worker_profile_id, initiated_by_side, state, accepted_at, created_by) values
  (test.put('cD20', gen_random_uuid()), test.id('A'), test.id('D20org'), test.id('D20'), 'hiring_org', 'active', now() - interval '20 days', test.id('P'));
insert into connections (id, hiring_org_id, worker_org_id, worker_profile_id, invite_email, invite_name, initiated_by_side, state, created_by) values
  (test.put('cD20w', gen_random_uuid()), null, test.id('D20org'), test.id('D20'), 'bureau20@test.nl', 'Bureau', 'worker', 'invited', test.id('D20')),
  (test.put('cD20h', gen_random_uuid()), test.id('D20org'), null, null, 'nieuw20@test.nl', 'Nieuw', 'hiring_org', 'invited', test.id('D20'));
insert into standing_agreements (id, connection_id, name, terms_set_id, state, effective_from, created_by) values
  (test.put('saD20', gen_random_uuid()), test.id('cD20'), 'Vast Twintig', test.id('tsA'), 'awaiting_signature', current_date, test.id('P')),
  (test.put('saD20g', gen_random_uuid()), test.id('cD20'), 'Vast Twintig getekend', test.id('tsA'), 'awaiting_signature', current_date, test.id('P'));
insert into bookings (id, project_id, hiring_org_id, worker_profile_id, worker_org_id, connection_id, starts_on, ends_on,
                      terms_set_id, state, invited_at, responded_at) values
  (test.put('bD20', gen_random_uuid()), test.id('pr17a'), test.id('A'), test.id('D20'), test.id('D20org'), test.id('cD20'),
   current_date - 10, current_date - 9, test.id('tsA'), 'accepted', now() - interval '15 days', now() - interval '14 days');
insert into documents (id, standing_agreement_id, booking_id, org_id, kind, title, file_path, file_hash, agreement_state, uploaded_by) values
  (test.put('docD20', gen_random_uuid()), test.id('saD20'), null, test.id('A'), 'standing_agreement', 'Vast Twintig', 'a/d20.pdf', 'h20', 'awaiting_signature', test.id('P')),
  (test.put('docD20g', gen_random_uuid()), test.id('saD20g'), null, test.id('A'), 'standing_agreement', 'Vast Twintig getekend', 'a/d20g.pdf', 'h20g', 'awaiting_signature', test.id('P')),
  (test.put('docD20c', gen_random_uuid()), null, test.id('bD20'), test.id('A'), 'agreement', 'Bevestiging Twintig', 'a/d20c.pdf', 'h20c', 'awaiting_signature', test.id('P'));
insert into signature_requests (id, document_id, signer_profile_id, signer_email, signer_name, expires_at, sent_at) values
  (test.put('srD20p', gen_random_uuid()), test.id('docD20'), test.id('P'), 'P@test.nl', 'P Test', now() + interval '7 days', now() - interval '2 days'),
  (test.put('srD20', gen_random_uuid()), test.id('docD20'), test.id('D20'), 'd20@test.nl', 'Daan Twintig', now() + interval '7 days', now() - interval '2 days'),
  (test.put('srD20gp', gen_random_uuid()), test.id('docD20g'), test.id('P'), 'P@test.nl', 'P Test', now() + interval '7 days', now() - interval '2 days'),
  (test.put('srD20g', gen_random_uuid()), test.id('docD20g'), test.id('D20'), 'd20@test.nl', 'Daan Twintig', now() + interval '7 days', now() - interval '2 days'),
  (test.put('srD20c', gen_random_uuid()), test.id('docD20c'), test.id('D20'), 'D20@Test.nl', 'Daan Twintig', now() + interval '7 days', now() - interval '2 days');
-- A document of the project that everyone on it signs: Z1 signed, he not yet.
insert into documents (id, project_id, org_id, kind, title, file_path, file_hash, state, requires_all_signatures, uploaded_by) values
  (test.put('docD20p', gen_random_uuid()), test.id('pr17a'), test.id('A'), 'safety', 'Huisregels Voorbij', 'a/d20p.pdf', 'h20p',
   'awaiting_signature', true, test.id('P'));
insert into signature_requests (id, document_id, signer_profile_id, signer_email, signer_name, expires_at, sent_at) values
  (test.put('srD20pz', gen_random_uuid()), test.id('docD20p'), test.id('Z1'), 'Z1@test.nl', 'Z1 Test', now() + interval '7 days', now()),
  (test.put('srD20pd', gen_random_uuid()), test.id('docD20p'), test.id('D20'), 'd20@test.nl', 'Daan Twintig', now() + interval '7 days', now());
insert into signatures (signature_request_id, document_hash, signer_name, signer_email, email_verified_at, ip_address, evidence) values
  (test.id('srD20g'), 'h20g', 'Daan Twintig', 'd20@test.nl', now(), '10.0.0.20', '{"method": "email_link"}'),
  (test.id('srD20pz'), 'h20p', 'Z1 Test', 'Z1@test.nl', now(), '10.0.0.21', '{"method": "session"}');
insert into access_tokens (purpose, token_hash, subject_id, org_id, email, payload, expires_at, used_at, created_by) values
  ('signature', 'tokD20sig', test.id('srD20'), test.id('A'), 'd20@test.nl', null, now() + interval '7 days', null, test.id('P')),
  ('signature', 'tokD20conf', test.id('srD20c'), test.id('A'), 'd20@test.nl', null, now() + interval '7 days', null, test.id('P')),
  ('signature', 'tokD20used', test.id('srD20g'), test.id('A'), 'D20@test.nl', null, now() + interval '7 days', now(), test.id('P')),
  ('intro_invite', 'tokD20w', test.id('cD20w'), test.id('D20org'), 'bureau20@test.nl', '{"side": "worker"}', now() + interval '7 days', null, test.id('D20')),
  ('intro_invite', 'tokD20h', test.id('cD20h'), test.id('D20org'), 'nieuw20@test.nl', '{"side": "hiring_org"}', now() + interval '7 days', null, test.id('D20')),
  ('org_invite', 'tokD20org', null, test.id('A'), 'd20@test.nl', '{"role": "planner"}', now() + interval '7 days', null, test.id('P')),
  ('newsletter_unsubscribe', 'tokD20news', null, null, 'd20@test.nl', null, null, null, null);
create temp table n240pre as select
  (intro_view('tokD20w') ->> 'code') worker_intro, (intro_view('tokD20h') ->> 'code') org_intro,
  (select count(*) from access_tokens where lower(email) = 'd20@test.nl') tokens,
  (select count(*) from signatures s join signature_requests r on r.id = s.signature_request_id where r.document_id = test.id('docD20g')) signatures;
-- Linked to him: a link for his finished job, and the address A used for his relation and his job. Only to his
-- address, never linked to him: Xorg introduces itself to that address, and A has a job for that address that
-- nobody took (with the invitation to join A, tokD20org).
update connections set invite_email = 'd20@test.nl' where id = test.id('cD20');
update bookings set invite_email = 'D20@test.nl' where id = test.id('bD20');
insert into connections (id, hiring_org_id, invite_email, invite_name, initiated_by_side, state, created_by) values
  (test.put('cD20x', gen_random_uuid()), test.id('Xorg'), 'd20@test.nl', 'Daan', 'hiring_org', 'invited', test.id('X'));
insert into bookings (id, project_id, hiring_org_id, worker_profile_id, worker_org_id, invite_email, invite_name, starts_on, ends_on,
                      terms_set_id, state, invited_at) values
  (test.put('bD20n', gen_random_uuid()), test.id('pr17'), test.id('A'), null, null, 'd20@test.nl', 'Daan', current_date + 3, current_date + 4,
   test.id('tsA'), 'sent', now());
insert into access_tokens (purpose, token_hash, subject_id, org_id, email, payload, expires_at, used_at, created_by) values
  ('booking_invite', 'tokD20bk', test.id('bD20'), test.id('A'), 'd20@test.nl', null, now() + interval '7 days', null, test.id('P')),
  ('booking_invite', 'tokD20job', test.id('bD20n'), test.id('A'), 'd20@test.nl', null, now() + interval '7 days', null, test.id('P')),
  ('intro_invite', 'tokD20xi', test.id('cD20x'), test.id('Xorg'), 'd20@test.nl', '{"side": "hiring_org"}', now() + interval '7 days', null, test.id('X'));
select request_account_deletion_as(test.id('D20'));
update profiles set deletion_due_at = now() - interval '1 minute' where id = test.id('D20');
create temp table n240 as select claim_account_deletions() claimed;
select test.as('P');
alter table n240 add column remind jsonb, add column remind_conf jsonb, add column p_signs jsonb, add column p_signs_g jsonb,
  add column via_link jsonb;
update n240 set remind = remind_signature_as(test.id('P'), test.id('srD20'), 'tokD20remind'),
                remind_conf = remind_signature_as(test.id('P'), test.id('srD20c'), 'tokD20remind2');
update n240 set p_signs = submit_signature_as(test.id('P'), null, test.id('srD20p'), 'P Test', 'h20', '10.0.0.1', 'proef');
update n240 set p_signs_g = submit_signature_as(test.id('P'), null, test.id('srD20gp'), 'P Test', 'h20g', '10.0.0.1', 'proef');
update n240 set via_link = submit_signature_as(null, 'tokD20sig', null, 'Daan Twintig', 'h20', '10.0.0.20', 'proef');
select test.as('nobody');
select test.ok('N240 wat op zijn handtekening wacht, is ingetrokken, met elke link; van een document van het project vervalt alleen zijn verzoek',
  (select worker_intro = 'ok' and org_intro = 'ok' and tokens = 5 and signatures = 1 from n240pre)
  and (select exists (select 1 from jsonb_array_elements(claimed) c where c ->> 'profileId' = test.id('D20')::text and c ->> 'email' = 'd20@test.nl') from n240)
  and (select bool_and(agreement_state = 'withdrawn' and withdrawn_at is not null) from documents where id in (test.id('docD20'), test.id('docD20c')))
  and (select bool_and(withdrawn_at is not null) from signature_requests where id in (test.id('srD20'), test.id('srD20p'), test.id('srD20c')))
  and (select withdrawn_at is null from signature_requests where id = test.id('srD20g'))
  and (select withdrawn_at is not null from signature_requests where id = test.id('srD20pd'))
  and (select state = 'signed' and withdrawn_at is null from documents where id = test.id('docD20p'))
  and (select bool_and(revoked_at is not null) from access_tokens where token_hash in ('tokD20sig', 'tokD20conf'))
  and (select signing_status(sr, d) = 'withdrawn' from signature_requests sr join documents d on d.id = sr.document_id where sr.id = test.id('srD20'))
  and (select remind ->> 'code' = 'conflict' and remind_conf ->> 'code' = 'conflict' and not remind ? 'email' and not remind_conf ? 'email'
              and via_link ->> 'code' = 'token_revoked' from n240)
  and not exists (select 1 from access_tokens where token_hash in ('tokD20remind', 'tokD20remind2')));
select test.ok('N241 een beeindigde vaste afspraak blijft beeindigd, ook als de ander nog tekent',
  (select p_signs ->> 'code' = 'token_revoked' and p_signs_g ->> 'code' = 'ok' and (p_signs_g ->> 'complete')::boolean from n240)
  and (select state = 'ended' and ended_at is not null and signed_at is null from standing_agreements where id = test.id('saD20'))
  and (select state = 'ended' and signed_at is null from standing_agreements where id = test.id('saD20g'))
  and (select agreement_state = 'signed' from documents where id = test.id('docD20g'))
  and (select count(*) = 0 from signatures where signature_request_id = test.id('srD20p'))
  and not exists (select 1 from signatures where signature_request_id = test.id('srD20'))
  and (select not (p_signs_g -> 'emails') ? 'd20@test.nl' and p_signs_g -> 'emails' = '["P@test.nl"]'::jsonb from n240)
  and not exists (select 1 from notifications where profile_id = test.id('D20') and kind = 'document_signed'));
select test.ok('N242 de introducties die eindigden, gaan niet meer open: die van hem en die van zijn eenmanszaak',
  (select bool_and(state = 'ended') from connections where id in (test.id('cD20w'), test.id('cD20h')))
  and (intro_view('tokD20w') ->> 'code') is distinct from 'ok' and (intro_view('tokD20h') ->> 'code') is distinct from 'ok'
  and (select bool_and(revoked_at is not null) from access_tokens where token_hash in ('tokD20w', 'tokD20h')));
select test.ok('N243 geen link en geen open verzoek houdt zijn echte adres; een handtekening wel, en de nieuwsbrief blijft',
  (select count(*) = 0 from access_tokens where lower(email) = 'd20@test.nl' and purpose not like 'newsletter%'
                                              and token_hash not in ('tokD20org', 'tokD20job', 'tokD20xi'))
  and (select bool_and(email = test.id('D20')::text || '@verwijderd.invalid')
         from access_tokens where token_hash in ('tokD20sig', 'tokD20conf', 'tokD20used', 'tokD20bk'))
  and (select revoked_at is not null and used_at is null from access_tokens where token_hash = 'tokD20bk')
  and (select revoked_at is null and used_at is not null from access_tokens where token_hash = 'tokD20used')
  and (select email = 'd20@test.nl' and revoked_at is null from access_tokens where token_hash = 'tokD20news')
  and not exists (select 1 from signature_requests x where lower(x.signer_email) = 'd20@test.nl'
                     and not exists (select 1 from signatures y where y.signature_request_id = x.id))
  and (select bool_and(signer_email = test.id('D20')::text || '@verwijderd.invalid') from signature_requests where id in (test.id('srD20'), test.id('srD20c')))
  and (select signer_email = 'd20@test.nl' from signature_requests where id = test.id('srD20g'))
  and (select signer_email = 'd20@test.nl' from signatures where signature_request_id = test.id('srD20g'))
  and (select signer_email = 'P@test.nl' from signature_requests where id = test.id('srD20p')));

select test.ok('N244 een uitnodiging aan zijn adres die nooit aan hem hing, blijft werken; wat aan hem hing, verliest het adres',
  (intro_view('tokD20xi') ->> 'code') = 'ok'
  and (select state = 'invited' and invite_email = 'd20@test.nl' from connections where id = test.id('cD20x'))
  and (select email = 'd20@test.nl' and revoked_at is null and used_at is null from access_tokens where token_hash = 'tokD20xi')
  and (select email = 'd20@test.nl' and revoked_at is null from access_tokens where token_hash = 'tokD20job')
  and (select invite_email = 'd20@test.nl' and state = 'sent' from bookings where id = test.id('bD20n'))
  and (select email = 'd20@test.nl' and revoked_at is null from access_tokens where token_hash = 'tokD20org')
  and (select email = test.id('D20')::text || '@verwijderd.invalid' and revoked_at is not null
         from access_tokens where token_hash = 'tokD20bk')
  and (select invite_email = test.id('D20')::text || '@verwijderd.invalid' from connections where id = test.id('cD20'))
  and (select invite_email = test.id('D20')::text || '@verwijderd.invalid' from bookings where id = test.id('bD20'))
  and (select invite_email = 'bureau20@test.nl' from connections where id = test.id('cD20w')));

-- Night 2 for D20. Since night 1 his old address is someone else's: a company asks that person, who has no account
-- yet, to sign. That link and that request are not his and stay.
update profiles set deleted_at = now() - interval '25 hours' where id = test.id('D20');
insert into documents (id, project_id, org_id, kind, title, file_path, file_hash, state, uploaded_by) values
  (test.put('docD20new', gen_random_uuid()), test.id('pr17'), test.id('A'), 'other', 'Voor het nieuwe adres', 'a/d20new.pdf', 'h20new',
   'awaiting_signature', test.id('P'));
insert into signature_requests (id, document_id, signer_profile_id, signer_email, signer_name, expires_at, sent_at) values
  (test.put('srD20new', gen_random_uuid()), test.id('docD20new'), null, 'd20@test.nl', 'Nieuwe Daan', now() + interval '7 days', now());
insert into access_tokens (purpose, token_hash, subject_id, org_id, email, expires_at, created_by) values
  ('signature', 'tokD20new', test.id('srD20new'), test.id('A'), 'd20@test.nl', now() + interval '7 days', test.id('P'));
create temp table n245 as select claim_account_deletions() claimed;
select test.ok('N245 een link en een verzoek aan hetzelfde adres, van na de eerste nacht, blijven ook na de tweede nacht',
  (select exists (select 1 from jsonb_array_elements(claimed) c
                   where c ->> 'profileId' = test.id('D20')::text and c ->> 'stage' = 'close' and c ->> 'email' = 'd20@test.nl') from n245)
  and (select email = 'd20@test.nl' and revoked_at is null and used_at is null from access_tokens where token_hash = 'tokD20new')
  and (select signer_email = 'd20@test.nl' and withdrawn_at is null from signature_requests where id = test.id('srD20new'))
  and (select email = 'd20@test.nl' and revoked_at is null from access_tokens where token_hash = 'tokD20xi'));

-- D21 (Daan Eenentwintig) is the only one in his company D21co, without a right: it hires Z2, has an introduction
-- out and an invitation to join.
insert into test.ids select k, gen_random_uuid() from unnest(array['D21', 'D21co']) k;
insert into auth.users (id, email) values (test.id('D21'), 'd21@test.nl');
insert into profiles (id, first_name, last_name, email) values (test.id('D21'), 'Daan', 'Eenentwintig', 'd21@test.nl');
insert into organizations (id, kind, name, country_code, registration_kind, registration_number, business_email, city) values
  (test.id('D21co'), 'company', 'Daan Events BV', 'NL', 'kvk', '67890123', 'info@daanevents.nl', 'Utrecht');
insert into org_members (org_id, profile_id, role) values (test.id('D21co'), test.id('D21'), 'owner');
insert into connections (id, hiring_org_id, worker_org_id, worker_profile_id, initiated_by_side, state, accepted_at, shares_passport, created_by) values
  (test.put('cD21', gen_random_uuid()), test.id('D21co'), test.id('Z2org'), test.id('Z2'), 'hiring_org', 'active', now() - interval '5 days', true, test.id('D21'));
insert into connections (id, hiring_org_id, invite_email, invite_name, initiated_by_side, state, created_by) values
  (test.put('cD21i', gen_random_uuid()), test.id('D21co'), 'nieuw21@test.nl', 'Nieuw', 'hiring_org', 'invited', test.id('D21'));
insert into access_tokens (purpose, token_hash, subject_id, org_id, email, payload, expires_at, created_by) values
  ('intro_invite', 'tokD21i', test.id('cD21i'), test.id('D21co'), 'nieuw21@test.nl', '{"side": "hiring_org"}', now() + interval '7 days', test.id('D21')),
  ('org_invite', 'tokD21org', null, test.id('D21co'), 'collega21@test.nl', '{"role": "planner"}', now() + interval '7 days', test.id('D21'));
create temp table n246 as select request_account_deletion_as(test.id('D21')) asked,
  (intro_view('tokD21i') ->> 'code') intro_before;
update profiles set deletion_due_at = now() - interval '1 minute' where id = test.id('D21');
alter table n246 add column claimed jsonb;
update n246 set claimed = claim_account_deletions();
select test.ok('N246 een bedrijf dat zonder hem niemand meer heeft: uitnodigingen ingetrokken, relaties beeindigd, en de zzp''er hoort het',
  (select asked ->> 'code' = 'ok' and intro_before = 'ok'
          and exists (select 1 from jsonb_array_elements(claimed) c
                       where c ->> 'profileId' = test.id('D21')::text and c -> 'soleTraderOrgIds' = '[]'::jsonb) from n246)
  and (select revoked_at is not null and used_at is null and email = 'collega21@test.nl' from access_tokens where token_hash = 'tokD21org')
  and (select revoked_at is not null from access_tokens where token_hash = 'tokD21i')
  and (intro_view('tokD21i') ->> 'code') is distinct from 'ok'
  and (select state = 'ended' and ended_by_side = 'hiring_org' and not shares_passport from connections where id = test.id('cD21'))
  and (select state = 'ended' and ended_by_side = 'hiring_org' from connections where id = test.id('cD21i'))
  and (select count(*) = 1 from notifications where kind = 'connection_ended' and subject_id = test.id('cD21')
                                                and profile_id = test.id('Z2') and org_id = test.id('Z2org'))
  and (select business_email = 'info@daanevents.nl' and city = 'Utrecht' from organizations where id = test.id('D21co'))
  and (select bool_and(not is_active) from org_members where profile_id = test.id('D21')));

-- After the deletions A adds a document that everyone on Voorbij signs: Z1 is on it, D18 and D20 were.
create temp table n247 as select add_project_document_as(test.id('P'), test.id('pr17a'), 'Nieuwe huisregels',
  test.id('A')::text || '/nieuw.pdf', repeat('a', 64), true) added;
alter table n247 add column signed jsonb;
update n247 set signed = submit_signature_as(test.id('Z1'), null,
  (select (added -> 'requests' -> 0 ->> 'requestId')::uuid from n247), 'Z1 Test', repeat('a', 64), '10.0.0.1', 'proef');
select test.ok('N247 een document dat iedereen tekent, na het verwijderen toegevoegd, vraagt hem niets en wordt getekend',
  (select added ->> 'code' = 'ok' and jsonb_array_length(added -> 'requests') = 1
          and position('verwijderd.invalid' in added::text) = 0
          and signed ->> 'code' = 'ok' and (signed ->> 'complete')::boolean from n247)
  and (select count(*) = 1 and bool_and(signer_profile_id = test.id('Z1'))
         from signature_requests where document_id = (select (added ->> 'documentId')::uuid from n247))
  and (select state = 'signed' from documents where id = (select (added ->> 'documentId')::uuid from n247))
  and not exists (select 1 from notifications where profile_id in (test.id('D18'), test.id('D20')) and kind = 'signature_requested'));

-- After his deletion A locks the dossier of his finished job: the confirmation has only the signature of P.
insert into dossiers (id, booking_id, state, checklist_version_id)
  values (test.put('dD20', gen_random_uuid()), test.id('bD20'), 'draft', (select id from checklist_versions where is_current));
update dossiers set state = 'locked', outcome = 'independent', answers_confirmed_by = test.id('P'), answers_confirmed_at = now(),
                    locked_at = now(), locked_by = test.id('P'), snapshot = '{}', snapshot_hash = md5('dD20')
 where id = test.id('dD20');
create temp table n248 as select attach_confirmation_as(test.id('P'), test.id('dD20'), test.id('A')::text || '/bevestiging20.pdf',
  repeat('b', 64), 'tokD20lock', '10.0.0.1', 'proef', 'Bevestiging') attached;
select test.ok('N248 een bevestiging na het verwijderen is getekend met de handtekening van het bedrijf, zonder verzoek aan hem',
  (select attached ->> 'code' = 'ok' and attached -> 'requestId' = 'null'::jsonb and attached -> 'workerEmail' = 'null'::jsonb
     from n248)
  and (select agreement_state = 'signed' and withdrawn_at is null from documents
        where id = (select (attached ->> 'documentId')::uuid from n248))
  and (select count(*) = 1 and bool_and(sr.signer_profile_id = test.id('P'))
              and bool_and(exists (select 1 from signatures y where y.signature_request_id = sr.id))
         from signature_requests sr where sr.document_id = (select (attached ->> 'documentId')::uuid from n248))
  and not exists (select 1 from access_tokens where token_hash = 'tokD20lock'));

-- D18 is finished. A reminder of his past job still reaches him; the next night removes it, not that of Z2.
insert into notifications (profile_id, org_id, kind, subject_table, subject_id) values
  (test.id('D18'), test.id('D18org'), 'job_reminder', 'bookings', test.id('bD18')),
  (test.id('Z2'), test.id('Z2org'), 'job_reminder', 'bookings', test.id('b17l'));
create temp table n249 as select
  (select count(*) from notifications where profile_id = test.id('D18')) before_claim, claim_account_deletions() claimed;
select test.ok('N249 een melding die een afgeronde verwijderde nog bereikt, gaat de volgende nacht weg',
  (select before_claim = 1 and not exists (select 1 from jsonb_array_elements(claimed) c where c ->> 'profileId' = test.id('D18')::text)
     from n249)
  and not exists (select 1 from notifications where profile_id = test.id('D18'))
  and exists (select 1 from notifications where profile_id = test.id('Z2') and kind = 'job_reminder' and subject_id = test.id('b17l')));

-- The audit of his relation and his job keeps the event, not his real address.
select test.ok('N250 het logboek van zijn relatie en zijn klus houdt de gebeurtenis, niet zijn echte adres',
  (select count(*) > 0 from audit_log where table_name in ('connections', 'bookings') and record_id in (test.id('cD20'), test.id('bD20')))
  and not exists (select 1 from audit_log where table_name in ('connections', 'bookings')
                    and record_id in (test.id('cD20'), test.id('bD20'))
                    and position('d20@test.nl' in coalesce(before::text, '') || coalesce(after::text, '')) > 0));

-- ------------------------------------------------------------------ 2.19 de brievenbus van de test
reset role;
insert into test_mails (kind, to_email, subject, text, created_at) values
  ('job.invite', 'e2e-1-zzp@kordis-proef.invalid', 'Een klus', 'https://kordis.example/klus/abc', now()),
  ('job.invite', 'e2e-0-zzp@kordis-proef.invalid', 'Oud', 'https://kordis.example/klus/oud', now() - interval '2 days');
select test.ok('N251 een mail voor de test gaat alleen naar het testdomein',
  test.throws($$insert into test_mails (kind, to_email, subject, text) values ('job.invite', 'iemand@test.nl', 'x', 'x')$$));
set role authenticated;
select test.as('O');
select test.ok('N252 een ingelogde gebruiker leest of schrijft de mails van de test niet',
  test.throws($$select count(*) from test_mails$$)
  and test.throws($$insert into test_mails (kind, to_email, subject, text) values ('x', 'a@kordis-proef.invalid', 'x', 'x')$$)
  and test.throws($$select purge_test_mails()$$));
set role anon;
select test.ok('N253 zonder sessie ook niet', test.throws($$select count(*) from test_mails$$));
reset role;
select test.put('n254', case when purge_test_mails() = 1 then gen_random_uuid() end);
select test.ok('N254 een mail van de test blijft een dag',
  test.id('n254') is not null
  and exists (select 1 from test_mails where to_email = 'e2e-1-zzp@kordis-proef.invalid')
  and not exists (select 1 from test_mails where to_email = 'e2e-0-zzp@kordis-proef.invalid'));

-- ------------------------------------------------------------------ 2.19 registreren met de link van een klus
reset role;
select test.put(k, gen_random_uuid()) from unnest(array['R9', 'bR9', 'bR9d']) k;
insert into auth.users (id, email) values (test.id('R9'), 'r9@registreer.nl') on conflict (id) do nothing;
insert into bookings
select (jsonb_populate_record(null::bookings, to_jsonb(b) || jsonb_build_object(
          'id', test.id(k), 'worker_profile_id', null, 'worker_org_id', null, 'invite_email', 'r9@registreer.nl',
          'state', st, 'dossier_id', null))).*
  from (select * from bookings where state = 'sent' order by created_at limit 1) b,
       (values ('bR9', 'sent'), ('bR9d', 'draft')) v(k, st);
insert into access_tokens (purpose, token_hash, subject_id, email, expires_at) values
  ('booking_invite', 'job-reg-1', test.id('bR9'), 'r9@registreer.nl', now() + interval '14 days'),
  ('booking_invite', 'job-reg-draft', test.id('bR9d'), 'r9@registreer.nl', now() + interval '14 days'),
  ('booking_invite', 'job-reg-other', test.id('bR9'), 'iemand@registreer.nl', now() + interval '14 days');
create temp table n255 as select
  (select jsonb_build_object('code', code, 'kind', kind, 'purpose', purpose, 'email', email) from registration_invite_check('job-reg-1')) checked,
  (select code from registration_invite_check('job-reg-draft')) draft,
  (select code from registration_invite_check('job-reg-other')) other,
  (select code from register_account(test.id('R9'), 'r9@registreer.nl', 'R', 'Negen', 'company', 'Negen BV', 'NL', 'kvk', '99990000', null, null, 'events', 'job-reg-1', '{"terms":"pilot 0.1","privacy":"pilot 0.1"}', null)) as_company;
insert into reg_result select 'R9', r.code, r.org_id from register_account(test.id('R9'), 'r9@registreer.nl', 'R', 'Negen', 'sole_trader', 'Negen Licht', 'NL', 'kvk', '99990000', null, null, 'events', 'job-reg-1', '{"terms":"pilot 0.1","privacy":"pilot 0.1"}', null) r;
select test.ok('N255 een nieuwe zzp''er maakt zijn account met de link van zijn klus; de link blijft voor de klus zelf',
  (select checked = '{"code":"ok","kind":"sole_trader","purpose":"booking_invite","email":"r9@registreer.nl"}'::jsonb
          and draft = 'token_invalid' and other = 'token_invalid' and as_company = 'invite_kind' from n255)
  and (select code from reg_result where k = 'R9') = 'ok'
  and exists (select 1 from organizations o join reg_result r on r.org = o.id where r.k = 'R9' and o.kind = 'sole_trader')
  and not exists (select 1 from org_entitlements e join reg_result r on r.org = e.org_id where r.k = 'R9')
  and (select used_at is null from access_tokens where token_hash = 'job-reg-1'));


-- ------------------------------------------------------------------ 3.3 meldingen, voorkeuren en herinneringen
reset role;
select test.put('nOwn', (insert_id)) from (select gen_random_uuid() as insert_id) x;
insert into notifications (id, profile_id, org_id, kind, subject_table, subject_id, created_at) values
  (test.id('nOwn'), test.id('Z1'), test.id('Z1org'), 'job_message', 'bookings', test.id('bk1'), now() - interval '1 hour');
select test.put('nGone', gen_random_uuid());
insert into notifications (id, profile_id, org_id, kind, subject_table, subject_id, created_at) values
  (test.id('nGone'), test.id('Z1'), test.id('Z1org'), 'job_cancelled', 'bookings',
   (select id from bookings where worker_profile_id is distinct from test.id('Z1') and id <> test.id('bk1') limit 1),
   now() - interval '2 hours');
select test.put('nElse', gen_random_uuid());
insert into notifications (id, profile_id, org_id, kind, subject_table, subject_id) values
  (test.id('nElse'), test.id('Z1'), test.id('A'), 'job_message', 'bookings', test.id('bk1')),
  (gen_random_uuid(), test.id('Z2'), test.id('Z2org'), 'job_message', 'bookings', test.id('bk1'));

create temp table n270x as
  select p.name as project_name, org_display_name(b.hiring_org_id) as org_name
    from bookings b join projects p on p.id = b.project_id where b.id = test.id('bk1');
grant select on n270x to authenticated;
set role authenticated;
select test.as('Z1');
create temp table n270 as select notification_feed(test.id('Z1org'), null, false, 100) as f;
select test.ok('N270 een zzp''er ziet zijn eigen meldingen van deze onderneming, met de zin van de klus',
  (select f from n270) -> 'items' @> jsonb_build_array(jsonb_build_object('id', test.id('nOwn'), 'ok', true, 'group', 'booking',
     'vars', (select jsonb_build_object('projectName', project_name, 'name', org_name, 'orgName', org_name) from n270x),
     'target', jsonb_build_object('side', 'worker', 'bookingId', test.id('bk1'))))
  and not position(test.id('nElse')::text in (select f::text from n270)) > 0
  and (select count(*) from jsonb_array_elements((select f from n270) -> 'items') e
        where (e ->> 'id')::uuid not in (select id from notifications where profile_id = test.id('Z1'))) = 0);
select test.ok('N271 waar hij niet meer bij mag, zegt de melding dat, zonder naam, project of link',
  (select f from n270) -> 'items' @> jsonb_build_array(jsonb_build_object('id', test.id('nGone'), 'ok', false,
     'vars', '{}'::jsonb, 'target', '{}'::jsonb)));
select test.ok('N272 een melding bevat geen prijs en geen uitkomst',
  (select f::text from n270) !~* '(cents|rate|outcome|independent|employment|neutral)');
create temp table n273 (step int, n bigint);
insert into n273 values (1, mark_notifications_read(test.id('Z1org'), test.id('nOwn')));
insert into n273 values (2, (notification_count(test.id('Z1org')) ->> 'unread')::int);
insert into n273 values (3, mark_notifications_read(test.id('Z1org')));
select test.ok('N273 openen en Alles gelezen, alleen voor jezelf',
  (select n from n273 where step = 1) = 1
  and (select read_at is not null from notifications where id = test.id('nOwn'))
  and (select n from n273 where step = 2) > 0
  and (select n from n273 where step = 3) > 0
  and (select (notification_count(test.id('Z1org')) ->> 'unread')::int) = 0
  and (select read_at is null from notifications where id = test.id('nElse'))
  and (select (notification_feed(test.id('Z1org'), null, true) -> 'items') = '[]'::jsonb));
select test.as('Z2');
select test.ok('N274 een ander opent jouw melding niet en krijgt geen feed van jouw onderneming',
  mark_notifications_read(test.id('Z2org'), test.id('nElse')) = 0
  and notification_feed(test.id('Z1org')) is null and notification_count(test.id('Z1org')) is null);

reset role;
insert into org_members (org_id, profile_id, role) values (test.id('Xorg'), test.id('O'), 'planner');
insert into notifications (profile_id, org_id, kind, subject_table, subject_id) values
  (test.id('O'), test.id('Xorg'), 'export_ready', null, null);
set role authenticated;
select test.as('O');
select test.ok('N275 werk je voor twee ondernemingen, dan zegt de bel dat er in de andere ook iets is',
  (select notification_count(test.id('A')) -> 'otherOrgs') = jsonb_build_array(jsonb_build_object('orgId', test.id('Xorg'), 'orgName', 'Bedrijf X'))
  and (select count(*) from jsonb_array_elements(notification_feed(test.id('A'), null, false, 100) -> 'items') e
        where e ->> 'kind' = 'export_ready') = 0);
reset role;
delete from notifications where profile_id = test.id('O') and org_id = test.id('Xorg');
delete from org_members where org_id = test.id('Xorg') and profile_id = test.id('O');

set role authenticated;
select test.as('Z1');
create temp table n276 as select my_mail_preferences() as before,
  set_mail_preference('booking', false) as booking, set_mail_preference('deadline', false) as deadline,
  set_mail_preference('signing', false) as signing;
select test.ok('N276 voorkeuren per groep: alles aan, een groep uit, Termijnen en Tekenen kunnen niet uit',
  (select before from n276) = '{"booking":true,"dossier":true,"network":true,"inquiry":true,"account":true,"planning":true,"messages":true}'::jsonb
  and (select booking and not deadline and not signing from n276)
  and my_mail_preferences() ->> 'booking' = 'false'
  and test.throws($$select mail_wanted('Z1@test.nl', 'booking')$$));
reset role;
select test.ok('N277 de functies vragen of een mail mag: uit voor die groep, aan voor de rest en zonder account',
  not mail_wanted('z1@test.nl', 'booking') and mail_wanted('Z1@test.nl', 'dossier')
  and mail_wanted('niemand@test.nl', 'booking') and mail_wanted('Z1@test.nl', 'deadline'));
set role authenticated;
select test.as('Z1');
select test.ok('N278 een melding gelezen zetten gaat alleen via de functie',
  test.throws($$update notifications set read_at = now() where profile_id = auth.uid()$$));
set role anon;
select test.ok('N279 zonder sessie geen meldingen en geen voorkeuren',
  test.throws($$select notification_feed(gen_random_uuid())$$)
  and test.throws($$select my_mail_preferences()$$)
  and test.throws($$select run_reminders()$$));

-- Een certificaat dat de klus vraagt en tijdens de klus verloopt: een herinnering, ook voor wie de klus beheert.
reset role;
insert into project_role_certificates (project_role_id, type_key) values (test.id('r1'), 'bhv');
insert into profile_certificates (profile_id, type_key, valid_until)
  values (test.id('Z1'), 'bhv', (now() at time zone 'Europe/Amsterdam')::date + 7);
create temp table n280 as select run_reminders() as r;
create temp table n280b as select run_reminders() as r;
select test.ok('N280 een certificaat dat tijdens de klus verloopt: de zzp''er en wie de klus beheert krijgen een herinnering',
  exists (select 1 from jsonb_array_elements((select r from n280)) e
           where e ->> 'kind' = 'deadline_certificate' and e ->> 'email' = 'Z1@test.nl'
             and e -> 'vars' ->> 'certificate' is not null and e -> 'vars' ->> 'date' is not null)
  and (select count(*) from notifications where kind = 'deadline_certificate_other' and subject_id = test.id('bk1')
          and profile_id in (test.id('O'), test.id('P'))) = 2
  and not exists (select 1 from notifications where kind = 'deadline_certificate_other' and subject_id = test.id('bk1')
                    and profile_id = test.id('E'))
  and (select bool_and(is_deadline) from notifications where kind like 'deadline\_%'));
select test.ok('N281 hooguit een herinnering per dag per onderwerp: een tweede run die dag voegt niets toe',
  (select r from n280b) = '[]'::jsonb
  and (select count(*) from notifications where kind = 'deadline_certificate' and profile_id = test.id('Z1')) = 1
  and test.throws($$insert into notifications (profile_id, org_id, kind, subject_table, subject_id, is_deadline, reminder_day)
                    select profile_id, org_id, kind, subject_table, subject_id, true, reminder_day
                      from notifications where kind = 'deadline_certificate' and profile_id = test.id('Z1')$$));
select test.ok('N282 een herinnering bevat geen prijs en geen uitkomst',
  (select r::text from n280) !~* '(cents|rate|outcome|independent|employment|neutral)');


-- ------------------------------------------------------------------ 3.4 agenda koppelen
reset role;
create temp table n283x as
  select b.id as booking, b.project_id as project, p.name as project_name, org_display_name(b.hiring_org_id) as org_name
    from bookings b join projects p on p.id = b.project_id
   where b.state = 'accepted' and (b.worker_profile_id = test.id('Z1') or b.worker_org_id = test.id('Z1org'))
     and b.ends_on >= current_date - 90
   order by b.starts_on limit 1;
create temp table n287x as
  select b.project_id as project from bookings b
   where b.state = 'accepted' and b.hiring_org_id = test.id('A') order by b.starts_on limit 1;
grant select on n283x, n287x to authenticated;
set role authenticated;
select test.as('Z1');
create temp table n283 (step int, v jsonb);
insert into n283 values (1, calendar_feed_status());
reset role;
insert into n283 values (2, to_jsonb(create_calendar_feed(test.id('Z1'), null, 'cal-h1')));
set role authenticated;
select test.as('Z1');
insert into n283 values (3, calendar_feed_status());
select test.ok('N283 een zzp''er maakt een adres voor zijn agenda; daarna staat er dat er een adres is, nog niet opgehaald',
  (select v from n283 where step = 1) = '{"exists":false}'::jsonb
  and (select v ->> 'code' from n283 where step = 2) = 'ok'
  and (select v ->> 'exists' from n283 where step = 3) = 'true'
  and (select v -> 'lastFetched' from n283 where step = 3) = 'null'::jsonb);
reset role;
create temp table n284 as select calendar_feed('cal-h1') as f;
select test.ok('N284 de agenda bevat zijn geaccepteerde klussen: project, plaats, dagen en bedrijf, en niets meer',
  (select f ->> 'kind' from n284) = 'person'
  and (select f -> 'events' from n284) @> (select jsonb_build_array(jsonb_build_object(
        'id', booking, 'title', project_name, 'orgName', org_name)) from n283x)
  and (select bool_and((select array_agg(k order by k) from jsonb_object_keys(e) k)
                       = array['endsOn','id','location','orgName','ownJob','startsOn','title'])
         from jsonb_array_elements((select f -> 'events' from n284)) e)
  and not exists (select 1 from jsonb_array_elements((select f -> 'events' from n284)) e
                   join bookings b on b.id = (e ->> 'id')::uuid where b.state <> 'accepted')
  and (select array_agg(k order by k) from jsonb_object_keys((select f from n284)) k) = array['events','kind','shifts']
  and (select last_used_at is not null from access_tokens where token_hash = 'cal-h1'));
create temp table n285 as select (create_calendar_feed(test.id('Z1'), null, 'cal-h2')).code as c;
select test.ok('N285 een nieuw adres maken zet het oude dicht: het oude geeft niets meer',
  calendar_feed('cal-h1') is null and calendar_feed('cal-h2') is not null
  and (select count(*) from access_tokens where purpose = 'ical_feed' and created_by = test.id('Z1')
         and payload ->> 'kind' = 'person' and revoked_at is null) = 1
  and (select email from access_tokens where token_hash = 'cal-h2') = 'z1@test.nl');
set role authenticated;
select test.as('Z1');
create temp table n286 as select disable_calendar_feed() as off;
reset role;
select test.ok('N286 een ingetrokken adres geeft niets meer',
  (select off from n286) and calendar_feed('cal-h2') is null
  and (select revoked_at is not null from access_tokens where token_hash = 'cal-h2'));
set role authenticated;
select test.as('Z1');
select test.ok('N286b na uitzetten staat er weer dat er geen adres is',
  calendar_feed_status() = '{"exists":false}'::jsonb and not disable_calendar_feed());

reset role;
create temp table n287 as select
  (create_calendar_feed(test.id('E'), (select project from n287x), 'cal-e')).code as employee,
  (create_calendar_feed(test.id('P'), (select project from n287x), 'cal-p')).code as planner,
  (create_calendar_feed(test.id('Z2'), (select project from n287x), 'cal-z2')).code as outsider;
create temp table n287f as select calendar_feed('cal-p') as f;
select test.ok('N287 wie het project beheert, maakt een adres voor het project, met per persoon de rollen, de naam en de dagen',
  (select employee from n287) = 'not_found' and (select outsider from n287) = 'not_found'
  and (select planner from n287) = 'ok'
  and (select f ->> 'kind' from n287f) = 'project'
  and (select f ->> 'name' from n287f) = (select name from projects where id = (select project from n287x))
  and jsonb_array_length((select f -> 'events' from n287f))
      = (select count(*) from bookings where project_id = (select project from n287x)
           and hiring_org_id = test.id('A') and state = 'accepted')
  and (select bool_and((select array_agg(k order by k) from jsonb_object_keys(e) k)
                       = array['endsOn','id','location','name','projectId','roles','startsOn'])
         from jsonb_array_elements((select f -> 'events' from n287f)) e)
  and (select array_agg(k order by k) from jsonb_object_keys((select f from n287f)) k) = array['events','kind','name']
  and (select org_id from access_tokens where token_hash = 'cal-p') = test.id('A'));
set role authenticated;
select test.as('P');
select test.ok('N287b de planner ziet zijn adres voor het project, en niet als zijn eigen adres',
  (calendar_feed_status((select project from n287x)) ->> 'exists') = 'true'
  and calendar_feed_status() = '{"exists":false}'::jsonb);
select test.as('E');
select test.ok('N287c een medewerker krijgt geen stand voor een project dat hij niet beheert',
  calendar_feed_status((select project from n287x)) is null
  and calendar_feed_status() = '{"exists":false}'::jsonb);

reset role;
update org_members set is_active = false where org_id = test.id('A') and profile_id = test.id('P');
create temp table n288 as select calendar_feed('cal-p') as f;
update org_members set is_active = true where org_id = test.id('A') and profile_id = test.id('P');
select test.ok('N288 wie het project niet meer beheert, krijgt via zijn adres niets meer',
  (select f from n288) is null and calendar_feed('cal-p') is not null);

insert into access_tokens (purpose, token_hash, expires_at) values ('org_invite', 'cal-other', now() + interval '1 day');
create temp table n289 as select calendar_feed('cal-other') as other, calendar_feed('cal-onbekend') as unknown;
select test.ok('N289 een token voor iets anders opent geen agenda en telt als mislukte poging',
  (select other is null and unknown is null from n289)
  and (select failed_attempts from access_tokens where token_hash = 'cal-other') = 1);

select (create_calendar_feed(test.id('Z1'), null, 'cal-h5')).code;
update profiles set deletion_requested_at = now(), deletion_due_at = now() + interval '30 days' where id = test.id('Z1');
create temp table n290 as select calendar_feed('cal-h5') as f, (create_calendar_feed(test.id('Z1'), null, 'cal-h6')).code as c;
update profiles set deletion_requested_at = null, deletion_due_at = null where id = test.id('Z1');
select test.ok('N290 wie zijn account laat verwijderen, krijgt via zijn adres niets meer en maakt geen nieuw',
  (select f from n290) is null and (select c from n290) = 'not_found');

set role authenticated;
select test.as('Z1');
select test.ok('N291 een adres maken en de agenda lezen kan alleen de functie, niet de browser',
  test.throws($$select create_calendar_feed(auth.uid(), null, 'cal-x')$$)
  and test.throws($$select calendar_feed('cal-h5')$$));
set role anon;
select test.ok('N292 zonder sessie geen stand en niet uitzetten',
  test.throws($$select calendar_feed_status()$$) and test.throws($$select disable_calendar_feed()$$)
  and test.throws($$select calendar_feed('cal-h5')$$));
reset role;

-- ------------------------------------------------------------------ 3.5 signalen
reset role;
select test.ok('N293 geen enkel signaal in de hele test heeft inhoud: leeg, privé, en alleen op het kanaal van een persoon of een onderneming',
  (select count(*) from realtime.messages where event = 'notification') > 0
  and (select count(*) from realtime.messages where event = 'signature') > 0
  and not exists (select 1 from realtime.messages
                   where payload <> '{}'::jsonb or private is not true or extension <> 'broadcast'
                      or event not in ('notification', 'signature')
                      or topic !~ '^(profile|org):[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'));
delete from realtime.messages;
insert into notifications (profile_id, org_id, kind) values
  (test.id('O'), test.id('A'), 'n293'), (test.id('O'), test.id('A'), 'n293'), (test.id('P'), test.id('A'), 'n293');
select test.ok('N294 een nieuwe melding geeft een leeg signaal aan die persoon, een per persoon, ook bij twee meldingen tegelijk',
  (select array_agg(topic order by topic) from realtime.messages)
    = (select array_agg(t order by t) from unnest(array['profile:' || test.id('O'), 'profile:' || test.id('P')]) t)
  and (select bool_and(event = 'notification' and payload = '{}'::jsonb) from realtime.messages));
delete from notifications where kind = 'n293';
delete from realtime.messages;
create temp table n295x as
  select sr.id, sr.document_id, d.org_id from signature_requests sr join documents d on d.id = sr.document_id
   where d.org_id = test.id('A') and sr.signer_profile_id is not null order by sr.created_at limit 1;
update signature_requests set updated_at = now() where id = (select id from n295x);
select test.ok('N295 een verzoek om te tekenen dat verandert, geeft een leeg signaal aan de onderneming en aan wie moet tekenen',
  (select count(*) from n295x) = 1
  and exists (select 1 from realtime.messages where topic = 'org:' || test.id('A'))
  and (select count(*) from realtime.messages)
      = 1 + (select count(distinct signer_profile_id) from signature_requests
              where document_id = (select document_id from n295x) and signer_profile_id is not null)
  and (select bool_and(event = 'signature' and payload = '{}'::jsonb) from realtime.messages));
select send_signal('profile:' || test.id('O'), 'notification');
select send_signal('org:' || test.id('A'), 'signature');
select send_signal('org:' || test.id('Xorg'), 'signature');
set role authenticated;
select test.as('O');
select set_config('realtime.topic', 'profile:' || test.id('O'), false);
create temp table n296 (who text, n bigint, other bigint);
insert into n296 select 'own', count(*), count(*) filter (where topic <> 'profile:' || test.id('O')) from realtime.messages;
select test.as('P');
insert into n296 select 'other', count(*), 0 from realtime.messages;
select test.ok('N296 op het kanaal van een persoon luistert alleen die persoon, en hij ziet alleen dat kanaal',
  (select n from n296 where who = 'own') > 0 and (select other from n296 where who = 'own') = 0
  and (select n from n296 where who = 'other') = 0);
select set_config('realtime.topic', 'org:' || test.id('A'), false);
create temp table n297 (who text, n bigint);
select test.as('O');
insert into n297 select 'O', count(*) from realtime.messages;
select test.as('P');
insert into n297 select 'P', count(*) from realtime.messages;
select test.as('L');
insert into n297 select 'L', count(*) from realtime.messages;
select test.as('E');
insert into n297 select 'E', count(*) from realtime.messages;
select test.as('X');
insert into n297 select 'X', count(*) from realtime.messages;
select test.as('Z1');
insert into n297 select 'Z1', count(*) from realtime.messages;
select test.ok('N297 op het kanaal van een onderneming luisteren alleen de eigenaar en de planner',
  (select n from n297 where who = 'O') > 0 and (select n from n297 where who = 'P') > 0
  and (select coalesce(sum(n), 0) from n297 where who in ('L', 'E', 'X', 'Z1')) = 0);
select test.as('O');
select test.ok('N298 een kanaal dat niet bestaat of niet van jou is, mag niet',
  not signal_topic_allowed('profile:' || test.id('P')) and not signal_topic_allowed('org:' || test.id('Xorg'))
  and not signal_topic_allowed('profile:geen-id') and not signal_topic_allowed('room:1')
  and not signal_topic_allowed(null) and signal_topic_allowed('org:' || test.id('A')));
select test.ok('N299 een browser stuurt zelf geen signaal: niet in de tabel en niet met de functie',
  test.throws($$insert into realtime.messages (topic, extension, payload, event, private)
                values ('profile:' || auth.uid(), 'broadcast', '{}', 'notification', true)$$)
  and test.throws($$select send_signal('profile:' || auth.uid(), 'notification')$$)
  and test.throws($$select signal_documents(array[]::uuid[])$$));
select set_config('realtime.topic', '', false);
reset role;
select set_config('realtime.topic', 'profile:' || test.id('O'), false);
set role anon;
select test.ok('N300 zonder sessie luister je nergens',
  (select count(*) from realtime.messages) = 0 and test.throws($$select signal_topic_allowed('org:' || gen_random_uuid())$$));
reset role;
select set_config('realtime.topic', '', false);


-- P.1 de prijs van de kern
reset role;
select test.ok('N301 de kern kost 4950 en Planning is geen losse module meer',
  (select monthly_price_cents from modules where key = 'core') = 4950
  and not exists (select 1 from modules where key = 'planning')
  and (select count(*) from modules) = 7);

-- ------------------------------------------------------------------ P.4 shifts en plekken (0068)
reset role;
-- What a function returned, kept for the next statement: a check in the same statement does not see the rows the
-- function wrote.
create table test.out (key text primary key, v jsonb);
create function test.keep(k text, v jsonb) returns jsonb language sql security definer as
  $$ insert into test.out values (k, v) on conflict (key) do update set v = excluded.v returning v $$;
create function test.got(k text) returns jsonb language sql stable security definer as $$ select v from test.out where key = k $$;
-- A text without its ids: a check for a price must not trip over a uuid that happens to hold the same digits.
create function test.plain(v text) returns text language sql immutable as
  $$ select regexp_replace(coalesce(v, ''), '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}', '', 'g') $$;
select test.put('E2', gen_random_uuid());
insert into auth.users (id, email) values (test.id('E2'), 'E2@test.nl');
insert into profiles (id, first_name, last_name, email, phone) values (test.id('E2'), 'E2', 'Test', 'E2@test.nl', '06-E2');
insert into org_members (org_id, profile_id, role) values (test.id('A'), test.id('E2'), 'employee');
select test.put('mE2', id) from org_members where profile_id = test.id('E2');
select test.put('mE', id) from org_members where profile_id = test.id('E') and org_id = test.id('A');
select test.put('mX', id) from org_members where profile_id = test.id('X') and org_id = test.id('Xorg');
set role authenticated;
select test.as('O');
select test.put('prP4', create_project(test.id('A'), 'Planning', current_date + 30, current_date + 32));
select test.put('wrP4', id) from save_work_role(test.id('A'), null, 'Stagehand', '[]');
select test.put('wrP4b', id) from save_work_role(test.id('A'), null, 'Tweede rol op een shift', '[]');
select test.put('rP4', add_project_role(test.id('prP4'), test.id('A'), test.id('wrP4')));
select test.put('rP4b', add_project_role(test.id('prP4'), test.id('A'), test.id('wrP4b')));
reset role;

select test.put('shA', (save_shift(test.id('P'), test.id('prP4'), null, current_date + 30, 'Opbouw', '08:00', '17:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rP4'), 'count', 2))) ->> 'shiftId')::uuid);
select test.ok('N302 de planner maakt een shift met wat hij nodig heeft',
  (select count(*) from shift_needs where shift_id = test.id('shA') and project_role_id = test.id('rP4') and headcount = 2) = 1);
select test.put('shN', (save_shift(test.id('O'), test.id('prP4'), null, current_date + 30, 'Nacht', '18:00', '02:00', null) ->> 'shiftId')::uuid);
select test.ok('N303 een shift over middernacht hoort bij de dag waarop hij begint',
  (select day = current_date + 30 and ends_at - starts_at = interval '8 hours' from shifts where id = test.id('shN')));
select test.ok('N304 een medewerker en een buitenstaander maken geen shift',
  save_shift(test.id('E'), test.id('prP4'), null, current_date + 30, 'x', '08:00', '09:00', null) ->> 'code' = 'not_allowed'
  and save_shift(test.id('X'), test.id('prP4'), null, current_date + 30, 'x', '08:00', '09:00', null) ->> 'code' = 'not_allowed');
select test.ok('N305 een dag buiten de periode kan niet',
  save_shift(test.id('P'), test.id('prP4'), null, current_date + 40, 'x', '08:00', '09:00', null) ->> 'code' = 'outside_period');
select test.ok('N306 een rol van een ander project kan niet bij een shift',
  save_shift(test.id('P'), test.id('prP4'), null, current_date + 30, 'x', '08:00', '09:00',
             jsonb_build_array(jsonb_build_object('roleId', test.id('r1'), 'count', 1))) ->> 'code' = 'invalid');
select test.ok('N307 een projectleider van een ander project plant hier niet',
  save_shift(test.id('L'), test.id('prP4'), null, current_date + 30, 'x', '08:00', '09:00', null) ->> 'code' = 'not_allowed');
set role authenticated;
select test.as('O');
select test.ok('N308 de browser schrijft geen shift en roept de functie niet aan',
  test.throws($$insert into shifts (project_id, org_id, day, name, starts_at, ends_at)
                values (test.id('prP4'), test.id('A'), current_date + 30, 'x', now(), now() + interval '1 hour')$$)
  and test.throws($$select save_shift(auth.uid(), test.id('prP4'), null, current_date + 30, 'x', '08:00', '09:00', null)$$)
  and test.throws($$update shift_needs set headcount = 9$$));
reset role;

select test.keep('n309', copy_shifts(test.id('P'), array[test.id('shA')], array[current_date + 31, current_date + 32]));
select test.ok('N309 een shift kopieren naar de andere dagen, met wat hij nodig heeft',
  test.got('n309') ->> 'made' = '2'
  and (select count(*) from shifts s join shift_needs sn on sn.shift_id = s.id
        where s.project_id = test.id('prP4') and s.name = 'Opbouw' and sn.headcount = 2) = 3);
select test.put('shA31', id) from shifts where project_id = test.id('prP4') and name = 'Opbouw' and day = current_date + 31;
select test.put('shA32', id) from shifts where project_id = test.id('prP4') and name = 'Opbouw' and day = current_date + 32;

select test.keep('n310', plan_member(test.id('P'), test.id('mE2'), jsonb_build_array(jsonb_build_object('shiftId', test.id('shA'), 'roleId', test.id('rP4')))));
select test.ok('N310 een eigen medewerker staat meteen op de plek, met een melding',
  test.got('n310') ->> 'code' = 'ok'
  and (select state = 'planned' and assignment_state(a) = 'employee' from shift_assignments a
        where a.shift_id = test.id('shA') and a.org_member_id = test.id('mE2'))
  and (select count(*) from notifications where profile_id = test.id('E2') and kind = 'shift_planned') = 1);
select test.put('aE2', id) from shift_assignments where shift_id = test.id('shA') and org_member_id = test.id('mE2');
select test.ok('N311 iemand van een ander bedrijf is geen eigen medewerker',
  plan_member(test.id('P'), test.id('mX'), jsonb_build_array(jsonb_build_object('shiftId', test.id('shA'), 'roleId', test.id('rP4')))) ->> 'code' = 'not_member');

set role authenticated;
select test.as('E2');
select test.ok('N312 de medewerker leest zijn eigen plek en shift, niet wat er nodig is',
  (select count(*) from shift_assignments) = 1 and (select count(*) from shifts) = 1
  and (select count(*) from shift_needs) = 0 and jsonb_array_length(my_shifts(current_date, current_date + 60)) = 1
  and project_planning(test.id('prP4')) is null);
select test.as('X');
select test.ok('N313 een buitenstaander leest niets van de planning',
  (select count(*) from shifts) = 0 and (select count(*) from shift_assignments) = 0
  and project_planning(test.id('prP4')) is null
  and (select count(*) from shift_availability(test.id('shA'), array[test.id('E2')])) = 0);
select test.as('P');
select test.ok('N314 de planner leest de planning, zonder prijs',
  jsonb_array_length(project_planning(test.id('prP4')) -> 'shifts') = 4
  and project_planning(test.id('prP4'))::text not like '%rate%' and project_planning(test.id('prP4'))::text not like '%cents%');
reset role;

-- A job of Z1 on the project, from a concept.
with x as (insert into bookings (project_id, hiring_org_id, worker_profile_id, worker_org_id, starts_on, ends_on, state)
           values (test.id('prP4'), test.id('A'), test.id('Z1'), test.id('Z1org'), current_date + 30, current_date + 31, 'draft')
           returning id)
select test.put('bP4', id) from x;
insert into booking_roles (booking_id, project_role_id) values (test.id('bP4'), test.id('rP4'));
select test.keep('n315', set_booking_shifts(test.id('P'), test.id('bP4'), jsonb_build_array(
    jsonb_build_object('shiftId', test.id('shA'), 'roleId', test.id('rP4')),
    jsonb_build_object('shiftId', test.id('shA31'), 'roleId', test.id('rP4')))));
select test.ok('N315 een concept krijgt zijn shifts, maar houdt nog geen plek vast',
  test.got('n315') ->> 'added' = '2'
  and (select count(*) from shift_assignments a where a.booking_id = test.id('bP4') and assignment_state(a) is null) = 2);
select test.keep('n545', (select team_candidates(test.id('prP4'), array[test.id('shA')], array[test.id('rP4')]) from (select test.as('P')) x));
select test.ok('N545 Wie: de eigen mensen met rol en of ze kunnen, zonder uurtarief',
  jsonb_array_length(test.got('n545') -> 'staff') >= 1
  and exists (select 1 from jsonb_array_elements(test.got('n545') -> 'staff') s
               where s ->> 'availability' in ('can', 'busy', 'unknown') and s ? 'hasRole')
  and test.got('n545')::text not ilike '%rate%' and test.got('n545')::text not ilike '%cents%');
select test.ok('N740 Wie: ook de eigenaar zelf staat bij de eigen mensen, crew niet',
  exists (select 1 from jsonb_array_elements(test.got('n545') -> 'staff') s, org_members m
           where m.id = (s ->> 'memberId')::uuid and m.role = 'owner')
  and not exists (select 1 from jsonb_array_elements(test.got('n545') -> 'staff') s, org_members m
                   where m.id = (s ->> 'memberId')::uuid and m.role = 'crew'));
select test.ok('N546 Wie is niet voor wie het project niet plant',
  (select team_candidates(test.id('prP4'), array[test.id('shA')], array[test.id('rP4')]) from (select test.as('X')) x) is null);
select test.keep('n548', (select to_jsonb(r) from (select test.as('P')) x, project_places(test.id('A')) r where r.project_id = test.id('prP4')));
select test.ok('N548 de plekken van een project: wat de shifts nodig hebben, en een medewerker bezet er een; een concept niet',
  (test.got('n548') ->> 'total')::int = (select sum(n.headcount) from shift_needs n join shifts s on s.id = n.shift_id
                                            where s.project_id = test.id('prP4') and s.removed_at is null)
  and (test.got('n548') ->> 'filled')::int = 1);
select test.ok('N549 een ander bedrijf ziet geen plekken',
  not exists (select 1 from (select test.as('X')) x, project_places(test.id('A'))));
reset role;
select test.ok('N540 de uitnodiging toont de shifts van de klus', jsonb_array_length(booking_shift_lines(test.id('bP4'))) >= 1);
select test.ok('N316 een rol die niet bij de klus hoort kan niet',
  set_booking_shifts(test.id('P'), test.id('bP4'), jsonb_build_array(
    jsonb_build_object('shiftId', test.id('shA'), 'roleId', test.id('rP4b')))) ->> 'code' = 'role_not_in_job');
update bookings set state = 'sent', invited_at = now(),
       terms_set_id = insert_terms_set(test.id('A'), test.id('P'), '{"rate_cents": 3000, "rate_unit": "hour"}', array['hour'])
 where id = test.id('bP4');
select test.ok('N317 verstuurd staat de plek op uitgenodigd',
  (select count(*) from shift_assignments a where a.booking_id = test.id('bP4') and assignment_state(a) = 'invited') = 2);
select test.ok('N318 een ander beantwoordt de shifts van de zzp''er niet',
  answer_booking_shifts(test.id('X'), test.id('bP4'), array[test.id('shA')], null) ->> 'code' = 'not_allowed'
  and answer_booking_shifts(test.id('Z1'), test.id('bP4'), array[test.id('shA')], array[test.id('shA')]) ->> 'code' = 'invalid');
select test.ok('N319 de zzp''er zegt per shift ja of nee',
  answer_booking_shifts(test.id('Z1'), test.id('bP4'), array[test.id('shA')], array[test.id('shA31')]) ->> 'code' = 'ok');
update bookings set state = 'accepted', responded_at = now() where id = test.id('bP4');
select test.put('aZ1', id) from shift_assignments where booking_id = test.id('bP4') and shift_id = test.id('shA');
select test.ok('N320 wat hij nam is bezet, wat hij niet nam komt open',
  (select assignment_state(a) from shift_assignments a where a.id = test.id('aZ1')) = 'accepted'
  and (select assignment_state(a) from shift_assignments a where a.booking_id = test.id('bP4') and a.shift_id = test.id('shA31')) is null);
set role authenticated;
select test.as('P');
select test.ok('N547 een klus op het project zelf maakt hem voor dat project niet bezet',
  (select is_available from network_availability(test.id('Z1'), current_date + 31, current_date + 31)) is false
  and (select answer from shift_availability(test.id('shA31'), array[test.id('Z1')])) <> 'busy');
reset role;
set role authenticated;
select test.as('Z1');
select test.ok('N321 de zzp''er leest zijn eigen plekken, niet die van de medewerker',
  (select count(*) from shift_assignments) = 2 and (select count(*) from shift_assignments where org_member_id is not null) = 0);
reset role;

select test.keep('n322', save_shift(test.id('P'), test.id('prP4'), test.id('shA'), current_date + 30, 'Opbouw', '09:00', '17:00',
    jsonb_build_array(jsonb_build_object('roleId', test.id('rP4'), 'count', 2))));
select test.ok('N322 nieuwe tijden: de medewerker krijgt een melding, de zzp''er een voorstel',
  test.got('n322') ->> 'code' = 'ok'
  and (select count(*) from notifications where profile_id = test.id('E2') and kind = 'shift_changed') = 1
  and (select count(*) from notifications where profile_id = test.id('Z1') and kind = 'shift_change_proposed') = 1
  and (select a.state = 'awaiting_times' and a.starts_at = s.starts_at - interval '1 hour'
         from shift_assignments a join shifts s on s.id = a.shift_id where a.id = test.id('aZ1'))
  and (select count(*) from shift_proposals where booking_id = test.id('bP4') and side = 'hiring_org' and state = 'open') = 1);
select test.ok('N517 een gewijzigde shift: de medewerker de nieuwe tijden, de zzp''er ook de oude',
  (select count(*) from planning_mail_rows(array(select jsonb_array_elements_text(test.got('n322') -> 'notificationIds'))::uuid[])) = 2
  and exists (select 1 from planning_mail_rows(array(select jsonb_array_elements_text(test.got('n322') -> 'notificationIds'))::uuid[]) r
               where r.kind = 'shift_changed' and r.audience = 'staff' and r.shift_name = 'Opbouw'
                 and r.start_time = '09:00' and r.end_time = '17:00' and not r.next_day and r.was_start is null
                 and r.project_name is not null and r.org_name is not null)
  and exists (select 1 from planning_mail_rows(array(select jsonb_array_elements_text(test.got('n322') -> 'notificationIds'))::uuid[]) r
               where r.kind = 'shift_change_proposed' and r.audience = 'worker' and r.booking_id is not null
                 and r.start_time = '09:00' and r.was_start = '08:00' and r.was_end = '17:00'));
select test.ok('N539 Je bent ingepland: de mail kent de shifts van de medewerker op het project, zonder prijs',
  exists (select 1 from planning_mail_rows(array(select jsonb_array_elements_text(test.got('n310') -> 'notificationIds'))::uuid[]) r
           where r.kind = 'shift_planned' and r.audience = 'staff' and r.project_name is not null
             and jsonb_array_length(r.shifts) >= 1 and r.shifts -> 0 ->> 'start' = '09:00'
             and not (r.shifts::text ilike '%cents%' or r.shifts::text ilike '%rate%')));
update bookings set reminded_at = null where id = test.id('bP4');
select test.keep('n541', (select to_jsonb(r) from remind_booking(test.id('P'), test.id('bP4'), 'hash-bP4-times') r));
select test.ok('N541 Herinner bij nieuwe tijden: soort times, met was en wordt per shift',
  test.got('n541') ->> 'code' = 'ok' and test.got('n541') ->> 'kind' = 'times'
  and test.got('n541') -> 'shifts' -> 0 ->> 'wasStart' = '08:00' and test.got('n541') -> 'shifts' -> 0 ->> 'start' = '09:00');
update bookings set reminded_at = null where id = test.id('bP4');
select test.put('spP4', id) from shift_proposals where booking_id = test.id('bP4') and side = 'hiring_org' and state = 'open';
select test.ok('N323 alleen de zzp''er beantwoordt het voorstel van het bedrijf',
  respond_to_shift_proposal(test.id('P'), test.id('spP4'), true) ->> 'code' = 'not_allowed');
select test.keep('n324', respond_to_shift_proposal(test.id('Z1'), test.id('spP4'), true));
select test.ok('N324 akkoord: de nieuwe tijden gelden voor hem',
  test.got('n324') ->> 'code' = 'ok'
  and (select state = 'accepted' and starts_at is null from shift_assignments where id = test.id('aZ1')));
select test.keep('n325', propose_shift_times(test.id('Z1'), test.id('bP4'), jsonb_build_array(jsonb_build_object('shiftId', test.id('shA'), 'kind', 'times',
    'starts', ((current_date + 30) + time '10:00') at time zone 'Europe/Amsterdam',
    'ends', ((current_date + 30) + time '18:00') at time zone 'Europe/Amsterdam'))));
select test.ok('N325 een tegenvoorstel van de zzp''er gaat naar de planners',
  test.got('n325') ->> 'code' = 'ok'
  and (select count(*) from notifications where profile_id = test.id('P') and kind = 'shift_proposal' and subject_id = test.id('bP4')) = 1);
select test.put('spP4w', id) from shift_proposals where booking_id = test.id('bP4') and side = 'worker' and state = 'open';
select test.keep('n326', respond_to_shift_proposal(test.id('P'), test.id('spP4w'), false));
select test.ok('N326 afwijzen laat alles zoals het was',
  test.got('n326') ->> 'code' = 'ok'
  and (select state = 'accepted' and starts_at is null from shift_assignments where id = test.id('aZ1'))
  and (select count(*) from notifications where profile_id = test.id('Z1') and kind = 'shift_proposal_declined') = 1);
-- P.20: a counter-proposal of the company on times (0095).
select propose_shift_times(test.id('Z1'), test.id('bP4'), jsonb_build_array(jsonb_build_object('shiftId', test.id('shA'), 'kind', 'times',
    'starts', ((current_date + 30) + time '10:00') at time zone 'Europe/Amsterdam',
    'ends', ((current_date + 30) + time '18:00') at time zone 'Europe/Amsterdam')));
select test.put('spP4c', id) from shift_proposals where booking_id = test.id('bP4') and side = 'worker' and state = 'open';
select test.ok('N721 alleen wie de klus beheert doet een tegenvoorstel, de zzp''er zelf niet',
  counter_shift_proposal(test.id('X'), test.id('spP4c'), jsonb_build_array(jsonb_build_object('shiftId', test.id('shA'), 'kind', 'times',
    'starts', ((current_date + 30) + time '11:00') at time zone 'Europe/Amsterdam',
    'ends', ((current_date + 30) + time '19:00') at time zone 'Europe/Amsterdam'))) ->> 'code' = 'not_allowed'
  and counter_shift_proposal(test.id('Z1'), test.id('spP4c'), jsonb_build_array(jsonb_build_object('shiftId', test.id('shA'), 'kind', 'times',
    'starts', ((current_date + 30) + time '11:00') at time zone 'Europe/Amsterdam',
    'ends', ((current_date + 30) + time '19:00') at time zone 'Europe/Amsterdam'))) ->> 'code' = 'not_allowed'
  and counter_shift_proposal(test.id('P'), test.id('spP4c'), jsonb_build_array(jsonb_build_object('shiftId', test.id('shA'), 'kind', 'cannot'))) ->> 'code' = 'invalid'
  and (select state from shift_proposals where id = test.id('spP4c')) = 'open');
select test.keep('n722', counter_shift_proposal(test.id('P'), test.id('spP4c'), jsonb_build_array(jsonb_build_object('shiftId', test.id('shA'), 'kind', 'times',
    'starts', ((current_date + 30) + time '11:00') at time zone 'Europe/Amsterdam',
    'ends', ((current_date + 30) + time '19:00') at time zone 'Europe/Amsterdam'))));
select test.ok('N722 een tegenvoorstel: dat van de zzp''er is gesloten, er staat een open voorstel van het bedrijf, de shift is nog niet veranderd',
  test.got('n722') ->> 'code' = 'ok'
  and (select state from shift_proposals where id = test.id('spP4c')) = 'countered'
  and (select count(*) from shift_proposals where booking_id = test.id('bP4') and state = 'open') = 1
  and exists (select 1 from shift_proposals where booking_id = test.id('bP4') and state = 'open' and side = 'hiring_org')
  and (select state = 'awaiting_times' and assignment_starts(a) = ((current_date + 30) + time '09:00') at time zone 'Europe/Amsterdam'
         from shift_assignments a where a.id = test.id('aZ1'))
  and (select count(*) from notifications where profile_id = test.id('Z1') and kind = 'shift_proposal_to_worker'
         and id::text in (select jsonb_array_elements_text(test.got('n722') -> 'notificationIds'))) = 1);
select test.ok('N723 een gesloten voorstel krijgt geen tweede tegenvoorstel',
  counter_shift_proposal(test.id('P'), test.id('spP4c'), jsonb_build_array(jsonb_build_object('shiftId', test.id('shA'), 'kind', 'times',
    'starts', ((current_date + 30) + time '12:00') at time zone 'Europe/Amsterdam',
    'ends', ((current_date + 30) + time '20:00') at time zone 'Europe/Amsterdam'))) ->> 'code' = 'not_allowed');
select test.keep('n724', respond_to_shift_proposal(test.id('Z1'),
  (select id from shift_proposals where booking_id = test.id('bP4') and state = 'open' and side = 'hiring_org'), true));
select test.ok('N724 akkoord van de zzp''er: de tijden van het tegenvoorstel gelden',
  test.got('n724') ->> 'code' = 'ok'
  and (select state = 'accepted' and starts_at = ((current_date + 30) + time '11:00') at time zone 'Europe/Amsterdam'
         from shift_assignments where id = test.id('aZ1')));
update shift_assignments set starts_at = null, ends_at = null where id = test.id('aZ1');
-- P.21: a day he misses, in his proposal (0096).
select test.ok('N725 een dag erbij: alleen van de zzp''er, binnen zijn klus, met een eind na het begin',
  propose_shift_times(test.id('Z1'), test.id('bP4'), jsonb_build_array(jsonb_build_object('kind', 'day', 'day', (select ends_on + 1 from bookings where id = test.id('bP4')),
    'starts', ((select ends_on + 1 from bookings where id = test.id('bP4')) + time '20:00') at time zone 'Europe/Amsterdam', 'ends', ((select ends_on + 1 from bookings where id = test.id('bP4')) + time '23:00') at time zone 'Europe/Amsterdam'))) ->> 'code' = 'invalid'
  and propose_shift_times(test.id('P'), test.id('bP4'), jsonb_build_array(jsonb_build_object('kind', 'day', 'day', (select starts_on from bookings where id = test.id('bP4')),
    'starts', ((select starts_on from bookings where id = test.id('bP4')) + time '20:00') at time zone 'Europe/Amsterdam', 'ends', ((select starts_on from bookings where id = test.id('bP4')) + time '23:00') at time zone 'Europe/Amsterdam'))) ->> 'code' = 'invalid'
  and propose_shift_times(test.id('Z1'), test.id('bP4'), jsonb_build_array(jsonb_build_object('kind', 'day', 'day', (select starts_on from bookings where id = test.id('bP4')),
    'starts', ((select starts_on from bookings where id = test.id('bP4')) + time '20:00') at time zone 'Europe/Amsterdam', 'ends', ((select starts_on from bookings where id = test.id('bP4')) + time '19:00') at time zone 'Europe/Amsterdam'))) ->> 'code' = 'invalid'
  and not exists (select 1 from shift_proposals where booking_id = test.id('bP4') and state = 'open'));
select test.keep('n726', propose_shift_times(test.id('Z1'), test.id('bP4'), jsonb_build_array(jsonb_build_object('kind', 'day', 'day', (select starts_on from bookings where id = test.id('bP4')),
    'starts', ((select starts_on from bookings where id = test.id('bP4')) + time '20:00') at time zone 'Europe/Amsterdam', 'ends', ((select starts_on from bookings where id = test.id('bP4')) + time '23:00') at time zone 'Europe/Amsterdam'))));
select test.ok('N726 een voorgestelde dag is nog geen shift, en staat in het voorstel zonder shift',
  test.got('n726') ->> 'code' = 'ok'
  and not exists (select 1 from shifts where project_id = test.id('prP4') and day = (select starts_on from bookings where id = test.id('bP4'))
                    and starts_at = ((select starts_on from bookings where id = test.id('bP4')) + time '20:00') at time zone 'Europe/Amsterdam')
  and exists (select 1 from jsonb_array_elements(booking_shift_proposals(test.id('bP4'))) sp,
                            jsonb_array_elements(sp -> 'lines') x
               where x ->> 'kind' = 'day' and x ->> 'shiftId' is null and x ->> 'lineId' is not null
                 and (x ->> 'day')::date = (select starts_on from bookings where id = test.id('bP4'))));
select test.keep('n727', respond_to_shift_proposal(test.id('P'), (test.got('n726') ->> 'proposalId')::uuid, true));
select test.put('shDay', id) from shifts where project_id = test.id('prP4') and day = (select starts_on from bookings where id = test.id('bP4'))
   and starts_at = ((select starts_on from bookings where id = test.id('bP4')) + time '20:00') at time zone 'Europe/Amsterdam';
select test.ok('N727 akkoord: de dag wordt een shift met de naam van zijn rol, een plek, en hij staat erop',
  test.got('n727') ->> 'code' = 'ok'
  and (select s.name = (select name from project_roles where id = test.id('rP4'))
          and s.ends_at = ((select starts_on from bookings where id = test.id('bP4')) + time '23:00') at time zone 'Europe/Amsterdam'
         from shifts s where s.id = test.id('shDay'))
  and exists (select 1 from shift_needs where shift_id = test.id('shDay') and project_role_id = test.id('rP4') and headcount = 1)
  and exists (select 1 from shift_assignments where shift_id = test.id('shDay') and booking_id = test.id('bP4') and state = 'accepted'));
delete from shifts where id = test.id('shDay');
select test.keep('n728', propose_shift_times(test.id('Z1'), test.id('bP4'), jsonb_build_array(jsonb_build_object('kind', 'day', 'day', (select starts_on from bookings where id = test.id('bP4')),
    'starts', ((select starts_on from bookings where id = test.id('bP4')) + time '20:00') at time zone 'Europe/Amsterdam', 'ends', ((select starts_on from bookings where id = test.id('bP4')) + time '23:00') at time zone 'Europe/Amsterdam'))));
select respond_to_shift_proposal(test.id('P'), (test.got('n728') ->> 'proposalId')::uuid, false);
select test.ok('N728 afwijzen: er komt geen shift',
  not exists (select 1 from shifts where project_id = test.id('prP4') and day = (select starts_on from bookings where id = test.id('bP4'))
                and starts_at = ((select starts_on from bookings where id = test.id('bP4')) + time '20:00') at time zone 'Europe/Amsterdam'));
-- P.23: Z1 takes Z2 along on his shift shA (0097). A concept under his job bP4, with his role there.
select test.svc($$insert into bookings (id, project_id, hiring_org_id, worker_profile_id, worker_org_id, parent_booking_id, chain_kind,
                    starts_on, ends_on, terms_set_id, state, supervision) values
  (test.put('bCh', gen_random_uuid()), test.id('prP4'), test.id('Z1org'), test.id('Z2'), test.id('Z2org'), test.id('bP4'), 'subcontract',
   current_date + 30, current_date + 31, test.id('tsSub'), 'draft', 'own')$$);
-- His job has a role of Z1's own business (save_booking_draft), not the company's role of the shift (0098).
with x as (insert into project_roles (project_id, hiring_org_id, work_role_id, name, starts_on, ends_on, work_country_code, checklist_version_id)
           select test.id('prP4'), test.id('Z1org'), pr.work_role_id, 'Stagehand van Z1', current_date + 30, current_date + 31, 'NL', pr.checklist_version_id
             from project_roles pr where pr.id = test.id('rP4') returning id)
select test.put('rZ1', id) from x;
insert into booking_roles (booking_id, project_role_id) values (test.id('bCh'), test.id('rZ1'));
select test.put('shOther', id) from shifts where project_id = test.id('prP4') and removed_at is null
   and id not in (select shift_id from shift_assignments where booking_id = test.id('bP4')) limit 1;
select test.ok('N729 meenemen: alleen de kant van A zet de shifts, alleen op een shift waar A staat, in zijn rol',
  (select state from bookings where id = test.id('bP4')) = 'accepted'
  and (select assignment_state(a) from shift_assignments a where a.id = test.id('aZ1')) = 'accepted'
  and set_booking_shifts(test.id('P'), test.id('bCh'), jsonb_build_array(jsonb_build_object('shiftId', test.id('shA'), 'roleId', test.id('rP4')))) ->> 'code' = 'not_allowed'
  and set_booking_shifts(test.id('Z2'), test.id('bCh'), jsonb_build_array(jsonb_build_object('shiftId', test.id('shA'), 'roleId', test.id('rP4')))) ->> 'code' = 'not_allowed'
  and set_booking_shifts(test.id('Z1'), test.id('bCh'), jsonb_build_array(jsonb_build_object('shiftId', test.id('shOther'), 'roleId', test.id('rP4')))) ->> 'code' = 'not_on_shift'
  and not exists (select 1 from shift_assignments where booking_id = test.id('bCh')));
select test.keep('n730', set_booking_shifts(test.id('Z1'), test.id('bCh'), jsonb_build_array(jsonb_build_object('shiftId', test.id('shA'), 'roleId', test.id('rP4')))));
select test.ok('N730 het concept van B krijgt de shift van A, en houdt nog geen plek vast',
  test.got('n730') ->> 'code' = 'ok' and test.got('n730') ->> 'added' = '1'
  and (select assignment_state(a) is null from shift_assignments a where a.booking_id = test.id('bCh') and a.shift_id = test.id('shA')));
select test.put('aCh', id) from shift_assignments where booking_id = test.id('bCh') and shift_id = test.id('shA');
-- Sent and accepted, as create_sub_booking and respond_to_booking do (tested in N180 and on).
select test.svc($$update bookings set state = 'accepted', invited_at = now(), responded_at = now() where id = test.id('bCh')$$);
select answer_booking_shifts(test.id('Z2'), test.id('bCh'), array[test.id('shA')], null);
set role authenticated;
select test.as('P');
select test.keep('n731', (select x from jsonb_array_elements(project_planning(test.id('prP4')) -> 'shifts') s,
                                        jsonb_array_elements(s -> 'people') x where x ->> 'id' = test.id('aCh')::text));
select test.as('Z1');
select test.keep('n736', crew_hire_context(test.id('bP4')));
reset role;
select test.ok('N731 in Inhuur van het bedrijf staat B op de shift, geaccepteerd, met via A',
  test.got('n731') ->> 'state' = 'accepted' and test.got('n731') ->> 'kind' = 'booking'
  and test.got('n731') ->> 'via' = person_name(test.id('Z1'))
  and test.got('n731') ->> 'name' = person_name(test.id('Z2')));
-- P.24: bevestigen wacht op een afgerond dossier (0101).
update projects set client_confirmed_at = now() where id = test.id('prP4');
select test.keep('n741', confirm_planning(test.id('O'), test.id('prP4')));
set role authenticated;
select test.as('P');
select test.keep('n741p', (select x from jsonb_array_elements(project_planning(test.id('prP4')) -> 'shifts') s,
                                         jsonb_array_elements(s -> 'people') x where x ->> 'id' = test.id('aZ1')::text));
reset role;
select test.ok('N741 bevestigen: eigen mensen wel, een zzp''er en wie hij meenam niet zolang het dossier niet is afgerond',
  test.got('n741') ->> 'code' = 'ok' and (test.got('n741') ->> 'waitingDossier')::int = 2
  and (select confirmed_at is null from shift_assignments where id = test.id('aZ1'))
  and (select confirmed_at is null from shift_assignments where id = test.id('aCh'))
  and not exists (select 1 from notifications where profile_id in (test.id('Z1'), test.id('Z2')) and kind = 'planning_confirmed')
  and test.got('n741p') ->> 'waitingDossier' = 'true');
with x as (insert into dossiers (booking_id, checklist_version_id, outcome)
           select test.id('bP4'), checklist_version_id, 'independent' from project_roles where id = test.id('rP4') returning id)
select test.put('dP4', id) from x;
select test.keep('n742', confirm_planning(test.id('O'), test.id('prP4')));
select test.ok('N742 afgerond is niet meer genoeg: zolang het dossier niet is vastgelegd en getekend, wachten hij en wie hij meenam (0109)',
  test.got('n742') ->> 'code' = 'ok' and (test.got('n742') ->> 'waitingDossier')::int = 2
  and (select confirmed_at is null from shift_assignments where id = test.id('aZ1'))
  and (select confirmed_at is null from shift_assignments where id = test.id('aCh'))
  and (select assignment_wait(a) = 'dossier' from shift_assignments a where a.id = test.id('aZ1'))
  and not exists (select 1 from notifications where profile_id = test.id('Z1') and kind = 'planning_confirmed'));
delete from notifications where id::text in (select jsonb_array_elements_text(test.got('n741') -> 'notificationIds')
                                             union select jsonb_array_elements_text(test.got('n742') -> 'notificationIds'));
delete from dossiers where id = test.id('dP4');
update shift_assignments a set confirmed_at = null from shifts s where s.id = a.shift_id and s.project_id = test.id('prP4');
update projects set planning_confirmed_at = null, planning_confirmed_by = null where id = test.id('prP4');
select test.ok('N732 B stelt het bedrijf geen andere tijden voor',
  propose_shift_times(test.id('Z2'), test.id('bCh'), jsonb_build_array(jsonb_build_object('shiftId', test.id('shA'), 'kind', 'cannot'))) ->> 'code' = 'not_allowed'
  and not exists (select 1 from shift_proposals where booking_id = test.id('bCh')));
select test.keep('n733', sign_off(test.id('Z2'), array[test.id('aCh')]));
select test.ok('N733 B meldt zich af: het bedrijf krijgt de afmelding, A een melding bij zijn eigen klus',
  test.got('n733') ->> 'code' = 'ok'
  and exists (select 1 from notifications where kind = 'shift_signed_off' and org_id = test.id('A')
                and id::text in (select jsonb_array_elements_text(test.got('n733') -> 'notificationIds')))
  and exists (select 1 from notifications where kind = 'shift_chain_signed_off' and profile_id = test.id('Z1') and org_id = test.id('Z1org')
                and subject_id = test.id('bCh') and detail_id = test.id('shA')
                and id::text in (select jsonb_array_elements_text(test.got('n733') -> 'notificationIds'))));
select test.as('Z1');
select test.keep('n733i', (select notification_item(n) from notifications n
                            where n.profile_id = test.id('Z1') and n.kind = 'shift_chain_signed_off' limit 1));
reset role;
select test.ok('N734 wat A ziet: de naam van B, het project, de dag, en de weg naar zijn eigen klus',
  test.got('n733i') ->> 'ok' = 'true' and test.got('n733i') ->> 'group' = 'planning'
  and test.got('n733i') -> 'vars' ->> 'name' = person_name(test.id('Z2'))
  and test.got('n733i') -> 'vars' ->> 'date' is not null
  and test.got('n733i') -> 'target' ->> 'side' = 'worker'
  and test.got('n733i') -> 'target' ->> 'bookingId' = test.id('bP4')::text);
update shift_assignments set state = 'accepted', signed_off_at = null where id = test.id('aCh');
select test.keep('n735', clear_assignment(test.id('P'), test.id('aCh')));
select test.ok('N735 het bedrijf haalt B van zijn laatste shift: de shift vervalt van zijn klus, B en A krijgen een melding',
  test.got('n735') ->> 'code' = 'ok'
  and (select state from shift_assignments where id = test.id('aCh')) = 'removed'
  and (select state from bookings where id = test.id('bCh')) = 'accepted'
  and exists (select 1 from notifications where kind = 'shift_removed' and profile_id = test.id('Z2')
                and id::text in (select jsonb_array_elements_text(test.got('n735') -> 'notificationIds')))
  and exists (select 1 from notifications where kind = 'shift_chain_removed' and profile_id = test.id('Z1')
                and id::text in (select jsonb_array_elements_text(test.got('n735') -> 'notificationIds'))));
select test.ok('N736 Persoon inhuren in de keten kent de shifts van A met zijn rol',
  exists (select 1 from jsonb_array_elements(test.got('n736') -> 'shifts') x
           where x ->> 'shift_id' = test.id('shA')::text and x ->> 'role_id' = test.id('rP4')::text and x ->> 'role_name' is not null));
select test.ok('N737 nee op nieuwe tijden gaat naar het bedrijf onder zijn eigen onderneming',
  position('(select pj.org_id from projects pj where pj.id = b.project_id), ''shift_times_declined''' in
           pg_get_functiondef('answer_shift_change_without_crew'::regproc)) > 0
  and position('(select pj.org_id from projects pj where pj.id = b.project_id), ''shift_times_declined''' in
           pg_get_functiondef('answer_booking_shifts_without_crew'::regproc)) > 0);
with x as (insert into dossiers (booking_id, checklist_version_id)
           select test.id('bCh'), checklist_version_id from project_roles where id = test.id('rZ1') returning id)
select test.put('dCh', id) from x;
select test.as('Z1');
select test.keep('n739a', jsonb_build_object('c', dossier_completion(test.id('dCh')) ->> 'parentBookingId',
                                             'v', dossier_view(test.id('dCh')) ->> 'parentBookingId'));
select test.as('Z2');
select test.keep('n739b', jsonb_build_object('v', dossier_view(test.id('dCh')) ->> 'parentBookingId'));
reset role;
select test.ok('N739 het dossier in een keten leidt de opdrachtgever terug naar zijn eigen klus, en alleen hem',
  test.got('n739a') ->> 'c' = test.id('bP4')::text and test.got('n739a') ->> 'v' = test.id('bP4')::text
  and test.got('n739b') ->> 'v' is null
  and not has_function_privilege('authenticated', 'dossier_view_without_chain(uuid)', 'execute')
  and has_function_privilege('authenticated', 'dossier_view(uuid)', 'execute'));
delete from dossiers where id = test.id('dCh');
select test.ok('N738 de klus van wie is meegenomen weet dat hij geen andere tijden voorstelt',
  (select job_view(b, b.worker_profile_id) ->> 'takenAlong' from bookings b where b.id = test.id('bCh')) = 'true'
  and (select job_view(b, b.worker_profile_id) ->> 'takenAlong' from bookings b where b.id = test.id('bP4')) = 'false');
delete from notifications where subject_id = test.id('bCh') or detail_id = test.id('aCh') or subject_id = test.id('aCh');
delete from bookings where id = test.id('bCh');
select test.ok('N327 de laatste shift van een klus leeg maken is de klus annuleren',
  clear_assignment(test.id('P'), test.id('aZ1')) ->> 'code' = 'last_shift');

-- P.10: answering per shift (0079).
select test.keep('n550', job_view((select b from bookings b where b.id = test.id('bP4')), test.id('Z1')));
select test.ok('N550 de klus toont zijn shifts met de stand en de rol; een afgewezen shift niet',
  exists (select 1 from jsonb_array_elements(test.got('n550') -> 'shifts') x
           where x ->> 'shiftId' = test.id('shA')::text and x ->> 'state' = 'accepted' and x ->> 'roleName' is not null)
  and not exists (select 1 from jsonb_array_elements(test.got('n550') -> 'shifts') x where x ->> 'shiftId' = test.id('shA31')::text)
  and test.got('n550') -> 'shiftProposals' = '[]'::jsonb);
select test.keep('n551s', save_shift(test.id('P'), test.id('prP4'), test.id('shA'), current_date + 30, 'Opbouw', '10:00', '18:00', jsonb_build_array(jsonb_build_object('roleId', test.id('rP4'), 'count', 2))));
select test.keep('n551', job_view((select b from bookings b where b.id = test.id('bP4')), test.id('Z1')));
select test.ok('N551 een gewijzigde shift: de oude tijden gelden, de nieuwe staan erbij, met het voorstel van het bedrijf',
  exists (select 1 from jsonb_array_elements(test.got('n551') -> 'shifts') x
           where x ->> 'shiftId' = test.id('shA')::text and x ->> 'state' = 'awaiting_times'
             and (x ->> 'newStartsAt')::timestamptz = ((current_date + 30) + time '10:00') at time zone 'Europe/Amsterdam'
             and (x ->> 'startsAt')::timestamptz = ((current_date + 30) + time '09:00') at time zone 'Europe/Amsterdam')
  and test.got('n551') -> 'shiftProposals' -> 0 ->> 'side' = 'hiring_org');
select test.ok('N552 alleen hij antwoordt, en Kan ik niet op zijn laatste shift is de klus annuleren',
  answer_shift_change(test.id('P'), test.id('aZ1'), true) ->> 'code' = 'not_allowed'
  and answer_shift_change(test.id('Z1'), test.id('aZ1'), false) ->> 'code' = 'last_shift');
select test.keep('n553', answer_shift_change(test.id('Z1'), test.id('aZ1'), true));
select test.ok('N553 Akkoord op een shift: de nieuwe tijden gelden en het voorstel is rond',
  test.got('n553') ->> 'code' = 'ok'
  and (select state = 'accepted' and starts_at is null from shift_assignments where id = test.id('aZ1'))
  and not exists (select 1 from shift_proposals where booking_id = test.id('bP4') and side = 'hiring_org' and state = 'open'));
select create_calendar_feed(test.id('Z1'), null, 'cal-h79');
select test.keep('n561', calendar_feed('cal-h79'));
select test.ok('N561 het agendabestand heeft een afspraak per shift, met de stand en de rol, zonder prijs',
  exists (select 1 from jsonb_array_elements(test.got('n561') -> 'shifts') x
           where x ->> 'id' = test.id('aZ1')::text and x ->> 'state' = 'unconfirmed' and x ->> 'role' is not null
             and (x ->> 'startsAt')::timestamptz = ((current_date + 30) + time '10:00') at time zone 'Europe/Amsterdam')
  and not (test.got('n561')::text ilike '%cents%'));
select test.ok('N554 een voorstel van de zzp''er: de mail aan de planner noemt hem, zonder prijs',
  exists (select 1 from planning_mail_rows(array(select jsonb_array_elements_text(test.got('n325') -> 'notificationIds'))::uuid[]) r
           where r.kind = 'shift_proposal' and r.audience = 'company' and r.person_name is not null and r.project_name is not null
             and not (coalesce(r.shifts::text, '') ilike '%cents%')));
select test.keep('n555p', propose_shift_times(test.id('Z1'), test.id('bP4'), jsonb_build_array(jsonb_build_object('shiftId', test.id('shA'),
    'kind', 'times', 'starts', ((current_date + 30) + time '11:00') at time zone 'Europe/Amsterdam', 'ends', ((current_date + 30) + time '19:00') at time zone 'Europe/Amsterdam'))));
set role authenticated;
select test.as('P');
select test.ok('N555 de planner ziet het voorstel van de zzp''er, met wat gevraagd is ernaast',
  (select p -> 'proposal' -> 'lines' -> 0 ->> 'kind' = 'times' and p ->> 'name' is not null
          and (p -> 'proposal' -> 'lines' -> 0 ->> 'askedStartsAt')::timestamptz = ((current_date + 30) + time '10:00') at time zone 'Europe/Amsterdam'
     from jsonb_array_elements(worker_proposals(test.id('prP4'))) p where p ->> 'bookingId' = test.id('bP4')::text));
select test.as('X');
select test.ok('N556 een ander bedrijf ziet de voorstellen niet', worker_proposals(test.id('prP4')) = '[]'::jsonb);
reset role;
select respond_to_shift_proposal(test.id('P'), (test.got('n555p') ->> 'proposalId')::uuid, false);
select save_shift(test.id('P'), test.id('prP4'), test.id('shA'), current_date + 30, 'Opbouw', '09:00', '17:00', jsonb_build_array(jsonb_build_object('roleId', test.id('rP4'), 'count', 2)));
update shifts set day = ((now() - interval '1 hour') at time zone 'Europe/Amsterdam')::date,
       starts_at = now() - interval '1 hour', ends_at = now() + interval '7 hours' where id = test.id('shA');
select test.keep('n557', to_jsonb(shifts_without_answer()));
select test.ok('N557 een gewijzigde shift begon zonder antwoord: de planners horen het een keer',
  jsonb_array_length(test.got('n557')) >= 1 and cardinality(shifts_without_answer()) = 0
  and (select count(*) from notifications where profile_id = test.id('P') and kind = 'shift_no_answer' and detail_id = test.id('aZ1')) = 1);
select test.ok('N558 send-reminders mailt het, met de shift en de naam',
  exists (select 1 from planning_mail_rows(array(select jsonb_array_elements_text(test.got('n557')))::uuid[]) r
           where r.kind = 'shift_no_answer' and r.audience = 'company' and r.shift_name = 'Opbouw' and r.person_name is not null)
  and exists (select 1 from notifications n where n.id = any(pending_planning_mails()) and n.kind = 'shift_no_answer'));
select test.keep('n559z', keep_assignment(test.id('Z1'), test.id('aZ1')));
select test.keep('n559', keep_assignment(test.id('P'), test.id('aZ1')));
select test.ok('N559 Plek houden: alleen de planner, en hij blijft op de oude tijden',
  test.got('n559z') ->> 'code' = 'not_allowed' and test.got('n559') ->> 'code' = 'ok'
  and (select state = 'accepted' and starts_at is not null from shift_assignments where id = test.id('aZ1')));
update shifts set day = current_date + 30, starts_at = ((current_date + 30) + time '09:00') at time zone 'Europe/Amsterdam', ends_at = ((current_date + 30) + time '17:00') at time zone 'Europe/Amsterdam' where id = test.id('shA');
update shift_assignments set starts_at = null, ends_at = null where id = test.id('aZ1');

-- A second shift on the same day, for a clash and availability.
select test.put('shB', (save_shift(test.id('P'), test.id('prP4'), null, current_date + 30, 'Show', '12:00', '20:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rP4b'), 'count', 1))) ->> 'shiftId')::uuid);
select plan_member(test.id('P'), test.id('mE2'), jsonb_build_array(jsonb_build_object('shiftId', test.id('shB'), 'roleId', test.id('rP4b'))));
set role authenticated;
select test.as('P');
select test.ok('N328 een botsing binnen het eigen bedrijf noemt het project',
  (select p -> 'clash' ->> 'kind' = 'own_project' and p -> 'clash' ->> 'projectName' = 'Planning'
     from jsonb_array_elements(project_planning(test.id('prP4')) -> 'shifts') s, jsonb_array_elements(s -> 'people') p
    where s ->> 'id' = test.id('shB')::text));
select test.ok('N329 beschikbaarheid per shift: bezet voor wie al staat, onbekend buiten het netwerk',
  (select answer from shift_availability(test.id('shB'), array[test.id('E2')])) = 'busy'
  and (select answer from shift_availability(test.id('shB'), array[test.id('X')])) = 'unknown');
reset role;

select test.keep('n330x', sign_off(test.id('X'), array[test.id('aZ1')]));
select test.keep('n330', sign_off(test.id('Z1'), array[test.id('aZ1')]));
select test.ok('N330 afmelden zonder reden: de plek komt open en de planners horen het',
  test.got('n330x') ->> 'code' = 'not_allowed' and test.got('n330') ->> 'code' = 'ok'
  and (select assignment_state(a) = 'signed_off' and not slot_holds(assignment_state(a)) from shift_assignments a where a.id = test.id('aZ1'))
  and (select count(*) from notifications where profile_id = test.id('P') and kind = 'shift_signed_off'
         and id::text in (select jsonb_array_elements_text(test.got('n330') -> 'notificationIds'))) = 1);
select test.ok('N560 afgemeld: de mail aan de planner noemt hem en de shift, zonder reden',
  exists (select 1 from planning_mail_rows(array(select jsonb_array_elements_text(test.got('n330') -> 'notificationIds'))::uuid[]) r
           where r.kind = 'shift_signed_off' and r.audience = 'company' and r.person_name is not null
             and jsonb_array_length(r.shifts) = 1 and r.shift_name = 'Opbouw'));

select test.keep('n331l', confirm_planning(test.id('L'), test.id('prP4')));
select test.keep('n331', confirm_planning(test.id('O'), test.id('prP4')));
select test.ok('N331 bevestigen: wie erop staat hoort het, een projectleider van elders niet',
  test.got('n331l') ->> 'code' = 'not_allowed' and test.got('n331') ->> 'code' = 'ok'
  and (select count(*) from notifications where profile_id = test.id('E2') and kind = 'planning_confirmed') = 1
  and (select confirmed_at is not null from shift_assignments where id = test.id('aE2')));
select test.ok('N542 De planning is bevestigd: een mail per persoon, de medewerker naar zijn agenda',
  exists (select 1 from planning_mail_rows(array(select jsonb_array_elements_text(test.got('n331') -> 'notificationIds'))::uuid[]) r
           where r.kind = 'planning_confirmed' and r.audience = 'staff' and r.booking_id is null and r.project_name is not null));
select save_shift(test.id('P'), test.id('prP4'), test.id('shB'), current_date + 30, 'Show', '13:00', '20:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rP4b'), 'count', 1)));
select test.ok('N332 na een wijziging zegt de planning dat er iets veranderde',
  (select (project_planning(test.id('prP4')) ->> 'changedSinceConfirm')::boolean from (select test.as('P')) x));

select plan_member(test.id('P'), test.id('mE2'), jsonb_build_array(jsonb_build_object('shiftId', test.id('shA32'), 'roleId', test.id('rP4'))));
select test.ok('N333 een kortere periode kan niet als er iemand op een shift erbuiten staat',
  test.throws($$update projects set ends_on = current_date + 31 where id = test.id('prP4')$$));
select clear_assignment(test.id('P'), id) from shift_assignments where shift_id = test.id('shA32');
update projects set ends_on = current_date + 31 where id = test.id('prP4');
select test.ok('N334 zonder iemand erop gaan de shifts buiten de periode mee weg',
  not exists (select 1 from shifts where id = test.id('shA32'))
  and (select count(*) from notifications where profile_id = test.id('E2') and kind = 'shift_removed') = 1);

select test.keep('n335', remove_shift(test.id('P'), test.id('shB')));
select test.ok('N335 een shift weghalen: wie erop staat krijgt een melding',
  test.got('n335') ->> 'code' = 'ok'
  and (select count(*) from notifications where profile_id = test.id('E2') and kind = 'shift_removed') = 2);

update org_members set is_active = false where id = test.id('mE2');
select test.ok('N336 toegang ingetrokken: zijn komende shifts komen open en de planners horen het',
  (select count(*) from shift_assignments where org_member_id = test.id('mE2')) = 0
  and (select count(*) from notifications where profile_id = test.id('P') and kind = 'staff_slots_opened') = 1);
select test.ok('N543 de mail over open shifts gaat via send-reminders, met de naam en het project',
  (select n.id from notifications n where n.profile_id = test.id('P') and n.kind = 'staff_slots_opened') = any(pending_planning_mails())
  and exists (select 1 from planning_mail_rows(pending_planning_mails()) r
               where r.kind = 'staff_slots_opened' and r.person_name is not null and r.project_name is not null));
select test.ok('N544 de rijen van een mail en wat send-reminders leest, zijn niet voor de browser',
  not has_function_privilege('authenticated', 'planning_mail_rows(uuid[])', 'execute')
  and not has_function_privilege('authenticated', 'pending_planning_mails()', 'execute')
  and not has_function_privilege('authenticated', 'booking_shift_lines(uuid)', 'execute')
  and not has_function_privilege('anon', 'remind_booking(uuid, uuid, text)', 'execute'));

set role authenticated;
select test.as('O');
select test.ok('N337 de eigenaar zet het interne uurtarief en de rollen van een medewerker',
  test.affected($$insert into member_rates (org_id, org_member_id, rate_cents, valid_from)
                  values (test.id('A'), test.id('mE'), 2500, current_date)$$) = 1
  and test.affected($$insert into member_work_roles (org_id, org_member_id, work_role_id)
                      values (test.id('A'), test.id('mE'), test.id('wrP4'))$$) = 1);
select test.as('P');
select test.ok('N338 de planner leest het uurtarief niet, wel de rollen',
  (select count(*) from member_rates) = 0
  and test.throws($$insert into member_rates (org_id, org_member_id, rate_cents, valid_from)
                    values (test.id('A'), test.id('mE'), 1, current_date + 1)$$)
  and (select count(*) from member_work_roles where org_member_id = test.id('mE')) = 1);
select test.as('E');
select test.ok('N339 de medewerker leest zijn eigen rollen, niet zijn tarief',
  (select count(*) from member_work_roles) = 1 and (select count(*) from member_rates) = 0
  and test.throws($$insert into member_work_roles (org_id, org_member_id, work_role_id)
                    values (test.id('A'), test.id('mE'), test.id('wrP4b'))$$));
select test.as('X');
select test.ok('N340 een ander bedrijf geeft geen rol van A aan zijn eigen leden',
  test.throws($$insert into member_work_roles (org_id, org_member_id, work_role_id)
                values (test.id('Xorg'), test.id('mX'), test.id('wrP4'))$$)
  and (select count(*) from member_work_roles) = 0);
reset role;

select test.put('tsEve', insert_terms_set(test.id('A'), test.id('O'),
  '{"rate_cents": 3000, "rate_unit": "hour", "surcharge_evening_pct": 125}', array['hour']));
select test.ok('N341 de toeslag voor de avond wordt bewaard, en is een percentage of een bedrag',
  (select surcharge_evening_pct = 125 from terms_sets where id = test.id('tsEve'))
  and insert_terms_set(test.id('A'), test.id('O'),
        '{"rate_cents": 3000, "rate_unit": "hour", "surcharge_evening_pct": 125, "surcharge_evening_cents": 200, "surcharge_evening_unit": "hour"}',
        array['hour']) is null);

update org_entitlements set is_active = false where org_id = test.id('A');
select test.ok('N342 na opzeggen plant niemand meer, ook geen eigen mensen',
  save_shift(test.id('P'), test.id('prP4'), null, current_date + 31, 'x', '08:00', '09:00', null) ->> 'code' = 'closed'
  and plan_member(test.id('P'), test.id('mE'), jsonb_build_array(jsonb_build_object('shiftId', test.id('shA31'), 'roleId', test.id('rP4')))) ->> 'code' = 'closed');
update org_entitlements set is_active = true where org_id = test.id('A');

select test.ok('N343 een uitvraag vraagt per shift, met hoeveel plekken',
  test.affected($$insert into inquiry_items (inquiry_id, project_id, project_role_id, starts_on, ends_on, shift_id, slot_count) values
     (test.id('inq1'), test.id('prP4'), test.id('rP4'), current_date + 30, current_date + 30, test.id('shA'), 1),
     (test.id('inq1'), test.id('prP4'), test.id('rP4'), current_date + 30, current_date + 30, test.id('shN'), 2)$$) = 2
  and test.throws($$insert into inquiry_items (inquiry_id, project_id, project_role_id, starts_on, ends_on, shift_id)
     values (test.id('inq1'), test.id('prP4'), test.id('rP4'), current_date + 31, current_date + 31, test.id('shA31'))$$));
delete from inquiry_items where shift_id in (test.id('shA'), test.id('shN'));

-- ------------------------------------------------------------------ P.4 de chat en Berichten (0069)
\set QUIET on
\pset format unaligned
\pset tuples_only on
reset role;
insert into test.ids select k, gen_random_uuid()
  from unnest(array['CL','CE','CE2','CW1','CW2','CN','CN2','CW1org','CW2org','CNorg','CN2org']) k
on conflict (key) do nothing;
insert into auth.users (id, email) select id, key || '@test.nl' from test.ids where key in ('CL','CE','CE2','CW1','CW2','CN','CN2');
insert into profiles (id, first_name, last_name, email, phone)
select id, key, 'Test', key || '@test.nl', '06-' || key from test.ids where key in ('CL','CE','CE2','CW1','CW2','CN','CN2');
insert into organizations (id, kind, name, can_host_projects, country_code, registration_kind, registration_number) values
  (test.id('CW1org'), 'sole_trader', 'CW1 Licht', false, 'NL', 'kvk', '30000001'),
  (test.id('CW2org'), 'sole_trader', 'CW2 Geluid', false, 'NL', 'kvk', '30000002'),
  (test.id('CNorg'),  'sole_trader', 'CN Podium', false, 'NL', 'kvk', '30000003'),
  (test.id('CN2org'), 'sole_trader', 'CN2 Decor', false, 'NL', 'kvk', '30000004');
insert into org_members (org_id, profile_id, role) values
  (test.id('A'), test.id('CL'), 'project_lead'), (test.id('A'), test.id('CE'), 'employee'),
  (test.id('A'), test.id('CE2'), 'employee'),
  (test.id('CW1org'), test.id('CW1'), 'owner'), (test.id('CW2org'), test.id('CW2'), 'owner'),
  (test.id('CNorg'), test.id('CN'), 'owner'), (test.id('CN2org'), test.id('CN2'), 'owner');
select test.put('mCE', id) from org_members where profile_id = test.id('CE');
insert into connections (id, hiring_org_id, worker_org_id, worker_profile_id, initiated_by_side, state, accepted_at, ended_at, ended_by_side)
values (test.put('cCN', gen_random_uuid()), test.id('A'), test.id('CNorg'), test.id('CN'), 'hiring_org', 'active', now(), null, null),
       (test.put('cCN2', gen_random_uuid()), test.id('A'), test.id('CN2org'), test.id('CN2'), 'hiring_org', 'ended',
        now() - interval '9 days', now() - interval '1 day', 'hiring_org');
-- Make sure O and P are active owner and planner of A, and that A may hire.
update org_members set is_active = true where org_id = test.id('A') and profile_id in (test.id('O'), test.id('P'));
update org_entitlements set is_active = true where org_id = test.id('A');
select test.keep('nameA', to_jsonb(org_display_name(test.id('A'))));

set role authenticated;
select test.as('O');
select test.put('prC', create_project(test.id('A'), 'Chatproject', current_date + 60, current_date + 62));
select test.put('wrC', id) from save_work_role(test.id('A'), null, 'Podiumbouwer', '[]');
select test.put('rC', add_project_role(test.id('prC'), test.id('A'), test.id('wrC')));
reset role;
insert into project_leads (project_id, profile_id) values (test.id('prC'), test.id('CL'));
select test.put('convC', id) from conversations where kind = 'project' and project_id = test.id('prC');
select test.ok('N350 een project heeft vanaf het begin een chat, en bestaande projecten ook',
  test.id('convC') is not null
  and not exists (select 1 from projects p where not exists (select 1 from conversations c where c.project_id = p.id)));

select test.put('shC', (save_shift(test.id('P'), test.id('prC'), null, current_date + 60, 'Bouw', '08:00', '17:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rC'), 'count', 4))) ->> 'shiftId')::uuid);
select plan_member(test.id('P'), test.id('mCE'), jsonb_build_array(jsonb_build_object('shiftId', test.id('shC'), 'roleId', test.id('rC'))));
select test.put('aCE', id) from shift_assignments where shift_id = test.id('shC') and org_member_id = test.id('mCE');
-- A job of CW1 who accepted his shift, and one of CW2 who is only invited.
with x as (insert into bookings (project_id, hiring_org_id, worker_profile_id, worker_org_id, starts_on, ends_on, state)
           values (test.id('prC'), test.id('A'), test.id('CW1'), test.id('CW1org'), current_date + 60, current_date + 60, 'draft'),
                  (test.id('prC'), test.id('A'), test.id('CW2'), test.id('CW2org'), current_date + 60, current_date + 60, 'draft')
           returning id, worker_profile_id)
select test.put(case when worker_profile_id = test.id('CW1') then 'bW1' else 'bW2' end, id) from x;
insert into booking_roles (booking_id, project_role_id) values (test.id('bW1'), test.id('rC')), (test.id('bW2'), test.id('rC'));
select set_booking_shifts(test.id('P'), b, jsonb_build_array(jsonb_build_object('shiftId', test.id('shC'), 'roleId', test.id('rC'))))
  from unnest(array[test.id('bW1'), test.id('bW2')]) b;
update bookings set state = 'sent', invited_at = now(),
       terms_set_id = insert_terms_set(test.id('A'), test.id('P'), '{"rate_cents": 3000, "rate_unit": "hour"}', array['hour'])
 where id in (test.id('bW1'), test.id('bW2'));
select answer_booking_shifts(test.id('CW1'), test.id('bW1'), array[test.id('shC')], null);
update bookings set state = 'accepted', responded_at = now() where id = test.id('bW1');
select test.put('aW1', id) from shift_assignments where booking_id = test.id('bW1');

select test.ok('N351 wie meeleest: het bedrijf, de leider, de medewerker op een shift, de zzp''er met een geaccepteerde shift',
  array[test.id('O'), test.id('P'), test.id('CL'), test.id('CE'), test.id('CW1')] <@ array(select project_chat_readers(test.id('prC')))
  and not (array(select project_chat_readers(test.id('prC'))) && array[test.id('CW2'), test.id('CE2'), test.id('L'), test.id('X'), test.id('E')]));
set role authenticated;
select test.as('CW2');
select test.ok('N352 een zzp''er die alleen is uitgenodigd leest de chat nog niet',
  conversation_messages_for(test.id('convC')) is null
  and (select count(*) from conversations where id = test.id('convC')) = 0
  and not exists (select 1 from jsonb_array_elements(my_conversations(test.id('CW2org'))) i where i ->> 'kind' = 'project'));
select test.as('L');
select test.ok('N353 een projectleider van een ander project leest de chat niet',
  conversation_messages_for(test.id('convC')) is null and (select count(*) from conversations where id = test.id('convC')) = 0);
reset role;

select test.keep('n354', post_conversation_message(test.id('CW1'), test.id('convC'), '  Waar parkeren we?  '));
select test.ok('N354 de zzp''er schrijft in de chat; de anderen krijgen een melding zonder tekst, met het project',
  test.got('n354') ->> 'code' = 'ok'
  and (select body = 'Waar parkeren we?' and sender_profile_id = test.id('CW1') from conversation_messages
        where id = (test.got('n354') ->> 'messageId')::uuid)
  and (select count(*) from notifications where kind = 'chat_new' and subject_id = test.id('convC')
         and subject_table = 'conversations' and detail_id = test.id('prC')
         and profile_id in (test.id('O'), test.id('P'), test.id('CL'), test.id('CE'))) = 4
  and not exists (select 1 from notifications where kind = 'chat_new' and profile_id = test.id('CW1'))
  and (select org_id from notifications where kind = 'chat_new' and profile_id = test.id('CE')) = test.id('A')
  and test.got('n354') -> 'mailIds' = test.got('n354') -> 'notificationIds');
select test.keep('n355', post_conversation_message(test.id('P'), test.id('convC'), 'Op P3, de poort gaat om zeven uur open.'));
select test.ok('N355 hooguit een melding per uur per chat: wie er al een kreeg, krijgt er geen tweede',
  test.got('n355') ->> 'code' = 'ok'
  and (select count(*) from notifications where kind = 'chat_new' and profile_id = test.id('O')) = 1
  and (select count(*) from notifications where kind = 'chat_new' and profile_id = test.id('CW1')) = 1
  and (select org_id from notifications where kind = 'chat_new' and profile_id = test.id('CW1')) = test.id('CW1org')
  and jsonb_array_length(test.got('n355') -> 'notificationIds') = 1);

select test.keep('readersC', to_jsonb((select count(*) from project_chat_readers(test.id('prC')))));
set role authenticated;
select test.as('CE');
select test.ok('N356 in Berichten staat de chat met het laatste bericht en hoeveel ongelezen',
  (select (i ->> 'unread')::int = 2 and i ->> 'name' = 'Chatproject' and not (i ->> 'lastMine')::boolean
     from jsonb_array_elements(my_conversations(test.id('A'))) i where i ->> 'id' = test.id('convC')::text));
select test.ok('N357 een medewerker ziet het aantal dat meeleest, niet de namen en geen rollen (0086)',
  conversation_messages_for(test.id('convC')) -> 'readerCount' = test.got('readersC')
  and conversation_messages_for(test.id('convC')) -> 'readers' = 'null'::jsonb
  and (select m -> 'senderRole' from jsonb_array_elements(conversation_messages_for(test.id('convC')) -> 'messages') m
        where m ->> 'body' like 'Op P3%') = 'null'::jsonb
  and (select m -> 'senderRole' from jsonb_array_elements(conversation_messages_for(test.id('convC')) -> 'messages') m
        where m ->> 'body' like 'Waar%') = 'null'::jsonb);
select test.ok('N358 gelezen zetten: niets meer ongelezen',
  mark_conversation_read(test.id('convC'), null) = 'ok');
select test.ok('N359 na het lezen telt de chat niet meer bij ongelezen',
  (select (i ->> 'unread')::int from jsonb_array_elements(my_conversations(test.id('A'))) i where i ->> 'id' = test.id('convC')::text) = 0
  and conversation_messages_for(test.id('convC')) ->> 'readUntil' is not null);
select test.as('P');
select test.ok('N360 de planner opent de namen, gegroepeerd, en ziet de rol van de planner',
  (select m ->> 'senderRole' from jsonb_array_elements(conversation_messages_for(test.id('convC')) -> 'messages') m
        where m ->> 'body' like 'Op P3%') = 'planner'
  and (select g ->> 'group' from jsonb_array_elements(conversation_messages_for(test.id('convC')) -> 'readers') g
    where g ->> 'profileId' = test.id('CW1')::text) = 'workers'
  and (select g ->> 'group' from jsonb_array_elements(conversation_messages_for(test.id('convC')) -> 'readers') g
    where g ->> 'profileId' = test.id('CE')::text) = 'employees'
  and (select g ->> 'group' from jsonb_array_elements(conversation_messages_for(test.id('convC')) -> 'readers') g
    where g ->> 'profileId' = test.id('CL')::text) = 'org');
select test.ok('N361 de browser schrijft geen gesprek, bericht of gelezen-stand, en roept post en start niet aan',
  test.throws($$insert into conversation_messages (conversation_id, sender_profile_id, body) values (test.id('convC'), auth.uid(), 'x')$$)
  and test.throws($$insert into conversations (kind, org_id, profile_a, profile_b) values ('colleague', test.id('A'), test.id('CE'), test.id('CE2'))$$)
  and test.throws($$update conversation_reads set muted = true$$)
  and test.throws($$delete from conversation_messages$$)
  and test.throws($$select post_conversation_message(auth.uid(), test.id('convC'), 'x')$$)
  and test.throws($$select start_conversation(auth.uid(), test.id('A'), 'colleague', test.id('CE'))$$));
select test.as('X');
select test.ok('N362 een buitenstaander leest niets van de chat',
  conversation_messages_for(test.id('convC')) is null
  and (select count(*) from conversation_messages where conversation_id = test.id('convC')) = 0
  and (select count(*) from conversations where org_id = test.id('A')) = 0
  and mark_conversation_read(test.id('convC'), null) = 'not_found'
  and my_conversations(test.id('A')) is null);
reset role;

select test.ok('N363 een buitenstaander schrijft niet, een leeg of te lang bericht kan niet',
  post_conversation_message(test.id('X'), test.id('convC'), 'hallo') ->> 'code' = 'not_found'
  and post_conversation_message(test.id('CW2'), test.id('convC'), 'hallo') ->> 'code' = 'not_found'
  and post_conversation_message(test.id('P'), test.id('convC'), '   ') ->> 'code' = 'invalid'
  and post_conversation_message(test.id('P'), test.id('convC'), repeat('a', 4001)) ->> 'code' = 'invalid'
  and post_conversation_message(test.id('P'), test.id('convC'), repeat('a', 4000)) ->> 'code' = 'ok');

select test.keep('n364', post_conversation_message(test.id('CE'), test.id('convC'), 'Ik neem de sleutel mee.'));
select test.keep('n364b', clear_assignment(test.id('P'), test.id('aCE')));
set role authenticated;
select test.as('CE');
select test.ok('N364 wie van de planning gaat, leest en schrijft meteen niet meer, en de chat staat niet meer in zijn lijst',
  test.got('n364b') ->> 'code' = 'ok'
  and conversation_messages_for(test.id('convC')) is null
  and not exists (select 1 from jsonb_array_elements(my_conversations(test.id('A'))) i where i ->> 'id' = test.id('convC')::text));
select test.as('P');
select test.ok('N365 wat hij schreef, blijft staan met zijn naam',
  exists (select 1 from jsonb_array_elements(conversation_messages_for(test.id('convC')) -> 'messages') m
           where m ->> 'senderName' = 'CE Test' and m ->> 'body' = 'Ik neem de sleutel mee.'));
reset role;
select test.ok('N366 hij kan er niet meer in schrijven',
  post_conversation_message(test.id('CE'), test.id('convC'), 'nog iets') ->> 'code' = 'not_found');

select test.keep('n367', sign_off(test.id('CW1'), array[test.id('aW1')]));
select test.ok('N367 een zzp''er die zich afmeldt voor zijn shift, leest niet meer mee',
  test.got('n367') ->> 'code' = 'ok'
  and not exists (select 1 from project_chat_readers(test.id('prC')) r where r = test.id('CW1'))
  and post_conversation_message(test.id('CW1'), test.id('convC'), 'x') ->> 'code' = 'not_found');

update projects set archived_at = now() where id = test.id('prC');
select test.keep('n368', post_conversation_message(test.id('P'), test.id('convC'), 'na het archief'));
set role authenticated;
select test.as('P');
select test.ok('N368 gearchiveerd: de chat is te lezen, niet te schrijven',
  test.got('n368') ->> 'code' = 'closed' and test.got('n368') ->> 'reason' = 'archived'
  and conversation_messages_for(test.id('convC')) ->> 'closed' = 'archived'
  and not (conversation_messages_for(test.id('convC')) ->> 'canWrite')::boolean
  and exists (select 1 from jsonb_array_elements(my_conversations(test.id('A'))) i where i ->> 'id' = test.id('convC')::text));
reset role;
update projects set archived_at = null where id = test.id('prC');
update org_entitlements set is_active = false where org_id = test.id('A');
select test.ok('N369 na opzeggen kan schrijven in de chat gewoon, een bericht maakt niets nieuws',
  post_conversation_message(test.id('P'), test.id('convC'), 'na opzeggen') ->> 'code' = 'ok');
update org_entitlements set is_active = true where org_id = test.id('A');

-- ------------------------------------------------------------------ een gesprek met iemand uit het netwerk
select test.keep('n370', start_conversation(test.id('P'), test.id('A'), 'connection', test.id('CN')));
select test.keep('n370b', start_conversation(test.id('O'), test.id('A'), 'connection', test.id('CN')));
select test.ok('N370 de planner begint een gesprek met iemand uit het netwerk; daarna opent hetzelfde',
  test.got('n370') ->> 'code' = 'ok' and (test.got('n370') ->> 'created')::boolean
  and test.got('n370b') ->> 'conversationId' = test.got('n370') ->> 'conversationId'
  and not (test.got('n370b') ->> 'created')::boolean);
select test.put('convN', (test.got('n370') ->> 'conversationId')::uuid);
select test.ok('N371 de persoon begint hetzelfde gesprek vanaf zijn kant',
  start_conversation(test.id('CN'), test.id('CNorg'), 'connection', test.id('A')) ->> 'conversationId' = test.id('convN')::text);
select test.ok('N372 een projectleider en een medewerker beginnen geen gesprek met het netwerk',
  start_conversation(test.id('CL'), test.id('A'), 'connection', test.id('CN')) ->> 'code' = 'not_allowed'
  and start_conversation(test.id('CE'), test.id('A'), 'connection', test.id('CN')) ->> 'code' = 'not_allowed');
select test.ok('N373 zonder actieve relatie geen gesprek',
  start_conversation(test.id('P'), test.id('A'), 'connection', test.id('CN2')) ->> 'code' = 'no_relation'
  and start_conversation(test.id('P'), test.id('A'), 'connection', test.id('X')) ->> 'code' = 'no_relation'
  and start_conversation(test.id('CN2'), test.id('CN2org'), 'connection', test.id('A')) ->> 'code' = 'no_relation'
  and start_conversation(test.id('X'), test.id('A'), 'connection', test.id('CN')) ->> 'code' = 'not_allowed'
  and start_conversation(test.id('P'), test.id('A'), 'project', test.id('prC')) ->> 'code' = 'invalid');

select test.keep('n374', post_conversation_message(test.id('P'), test.id('convN'), 'Heb je in maart tijd?'));
select test.ok('N374 een bericht aan de persoon: alleen hij krijgt message_new, in zijn eigen onderneming; de eigen kant niet (0086)',
  test.got('n374') ->> 'code' = 'ok'
  and (select org_id from notifications where kind = 'message_new' and profile_id = test.id('CN') and subject_id = test.id('convN')) = test.id('CNorg')
  and not exists (select 1 from notifications where kind = 'message_new' and profile_id = test.id('O') and subject_id = test.id('convN'))
  and not exists (select 1 from notifications where kind = 'message_new' and profile_id = test.id('P'))
  and test.got('n374') -> 'mailIds' = test.got('n374') -> 'notificationIds');
-- The edge function mailed it (reminder_emailed): within the hour no second mail.
select reminder_emailed((x #>> '{}')::uuid) from jsonb_array_elements(test.got('n374') -> 'mailIds') x;
select test.keep('n375', post_conversation_message(test.id('P'), test.id('convN'), 'Het gaat om drie dagen.'));
select test.ok('N375 elk bericht een melding, hooguit een mail per uur per gesprek',
  (select count(*) from notifications where kind = 'message_new' and profile_id = test.id('CN')) = 2
  and jsonb_array_length(test.got('n375') -> 'notificationIds') = jsonb_array_length(test.got('n374') -> 'notificationIds')
  and jsonb_array_length(test.got('n375') -> 'mailIds') = 0);
set role authenticated;
select test.as('CN');
select test.ok('N376 stil zetten gaat voor jezelf',
  set_conversation_muted(test.id('convN'), null, true) = 'ok');
select test.ok('N377 de persoon ziet het gesprek bij zijn eigen onderneming, met het bedrijf als naam',
  (select i ->> 'name' = (test.got('nameA') #>> '{}') and (i ->> 'unread')::int = 2 and (i ->> 'muted')::boolean
     from jsonb_array_elements(my_conversations(test.id('CNorg'))) i where i ->> 'id' = test.id('convN')::text)
  and my_conversations(test.id('A')) is null
  and (select m ->> 'senderOrgName' from jsonb_array_elements(conversation_messages_for(test.id('convN')) -> 'messages') m limit 1)
      = (test.got('nameA') #>> '{}')
  and conversation_messages_for(test.id('convN')) ->> 'side' = 'person'
  and (select (x ->> 'count')::int from jsonb_array_elements(my_conversations_unread()) x where x ->> 'orgId' = test.id('CNorg')::text) = 0);
reset role;
select test.keep('n378', post_conversation_message(test.id('O'), test.id('convN'), 'Laat maar weten.'));
select test.ok('N378 wie stil zette, krijgt geen melding; de planner aan dezelfde kant ook niet (0086)',
  test.got('n378') ->> 'code' = 'ok'
  and (select count(*) from notifications where kind = 'message_new' and profile_id = test.id('CN')) = 2
  and (select count(*) from notifications where kind = 'message_new' and profile_id = test.id('P') and subject_id = test.id('convN')) = 0
  and jsonb_array_length(test.got('n378') -> 'notificationIds') = 0);
set role authenticated;
select test.as('CL');
select test.ok('N379 een projectleider en een medewerker lezen het gesprek met het netwerk niet',
  conversation_messages_for(test.id('convN')) is null and (select count(*) from conversations where id = test.id('convN')) = 0
  and (select count(*) from conversation_messages where conversation_id = test.id('convN')) = 0);
reset role;
update connections set state = 'ended', ended_at = now(), ended_by_side = 'worker' where id = test.id('cCN');
select test.ok('N380 de relatie is beeindigd: het gesprek blijft leesbaar, niet meer te schrijven',
  post_conversation_message(test.id('CN'), test.id('convN'), 'x') ->> 'code' = 'closed'
  and post_conversation_message(test.id('P'), test.id('convN'), 'x') ->> 'code' = 'closed'
  and (select conversation_messages_for(test.id('convN')) ->> 'closed' from (select test.as('CN')) x) = 'connection_ended');
select test.as('');

-- ------------------------------------------------------------------ een gesprek tussen collega's
select test.keep('n381', start_conversation(test.id('CE'), test.id('A'), 'colleague', test.id('CE2')));
select test.ok('N381 twee collega''s hebben een gesprek, wie het ook begint',
  test.got('n381') ->> 'code' = 'ok'
  and start_conversation(test.id('CE2'), test.id('A'), 'colleague', test.id('CE')) ->> 'conversationId' = test.got('n381') ->> 'conversationId');
select test.put('convK', (test.got('n381') ->> 'conversationId')::uuid);
select test.ok('N382 met iemand buiten het bedrijf geen gesprek tussen collega''s',
  start_conversation(test.id('CE'), test.id('A'), 'colleague', test.id('X')) ->> 'code' = 'no_relation'
  and start_conversation(test.id('X'), test.id('A'), 'colleague', test.id('CE')) ->> 'code' = 'not_allowed'
  and start_conversation(test.id('CE'), test.id('A'), 'colleague', test.id('CE')) ->> 'code' = 'invalid');
select test.keep('n383', post_conversation_message(test.id('CE'), test.id('convK'), 'Rij je morgen mee?'));
select test.keep('n383n', to_jsonb((select array_agg(profile_id) from notifications where kind = 'message_new' and subject_id = test.id('convK'))));
set role authenticated;
select test.as('O');
select test.ok('N383 de collega krijgt een melding; de eigenaar leest het gesprek niet',
  test.got('n383') ->> 'code' = 'ok'
  and conversation_messages_for(test.id('convK')) is null
  and (select count(*) from conversation_messages where conversation_id = test.id('convK')) = 0
  and not exists (select 1 from jsonb_array_elements(my_conversations(test.id('A'))) i where i ->> 'id' = test.id('convK')::text)
  and test.got('n383n') = jsonb_build_array(test.id('CE2')));
select test.as('CE2');
select test.ok('N384 de collega leest het, met het aantal ongelezen',
  (select (i ->> 'unread')::int = 1 and i ->> 'name' = 'CE Test' from jsonb_array_elements(my_conversations(test.id('A'))) i
    where i ->> 'id' = test.id('convK')::text)
  and (select (x ->> 'count')::int from jsonb_array_elements(my_conversations_unread()) x where x ->> 'orgId' = test.id('A')::text) >= 1);
reset role;
update org_members set is_active = false where profile_id = test.id('CE2') and org_id = test.id('A');
select test.ok('N385 een collega heeft geen toegang meer: hij leest niets, de ander leest en schrijft niet meer',
  post_conversation_message(test.id('CE'), test.id('convK'), 'x') ->> 'code' = 'closed'
  and post_conversation_message(test.id('CE2'), test.id('convK'), 'x') ->> 'code' = 'not_found'
  and (select conversation_messages_for(test.id('convK')) ->> 'closed' from (select test.as('CE')) x) = 'colleague_gone'
  and (select conversation_messages_for(test.id('convK')) from (select test.as('CE2')) x) is null);
select test.as('');

-- ------------------------------------------------------------------ de berichten bij een klus in Berichten
insert into booking_messages (booking_id, sender_profile_id, body) values (test.id('bW1'), test.id('CW1'), 'Ik kom met de bus.');
set role authenticated;
select test.as('P');
select test.ok('N386 de berichten bij een klus staan in Berichten, met hoeveel ongelezen, zonder prijs',
  (select (i ->> 'unread')::int = 1 and i ->> 'name' = 'CW1 Test' and i ->> 'projectName' = 'Chatproject'
     from jsonb_array_elements(my_conversations(test.id('A'))) i where i ->> 'kind' = 'job' and i ->> 'id' = test.id('bW1')::text)
  and my_conversations(test.id('A'))::text not like '%cents%' and my_conversations(test.id('A'))::text not like '%rate%');
select test.ok('N387 gelezen zetten van de berichten bij een klus',
  mark_conversation_read(null, test.id('bW1')) = 'ok'
  and mark_conversation_read(test.id('convC'), test.id('bW1')) = 'invalid');
select test.ok('N388 na het lezen niets meer ongelezen bij de klus, en alleen je eigen gelezen-stand',
  (select (i ->> 'unread')::int from jsonb_array_elements(my_conversations(test.id('A'))) i
    where i ->> 'kind' = 'job' and i ->> 'id' = test.id('bW1')::text) = 0
  and (select count(*) from conversation_reads where profile_id <> test.id('P')) = 0
  and (select count(*) from conversation_reads where booking_id = test.id('bW1')) = 1);
select test.as('CW1');
select test.ok('N389 de zzp''er ziet de klus bij zijn onderneming met het bedrijf als naam; een ander zet hem niet gelezen',
  (select i ->> 'name' from jsonb_array_elements(my_conversations(test.id('CW1org'))) i
    where i ->> 'kind' = 'job' and i ->> 'id' = test.id('bW1')::text) = (test.got('nameA') #>> '{}')
  and (select mark_conversation_read(null, test.id('bW1')) from (select test.as('X')) x) = 'not_found'
  and (select set_conversation_muted(null, test.id('bW2'), true) from (select test.as('CW1')) x) = 'not_found');
reset role;

-- ------------------------------------------------------------------ P.4 terugblik, notities, eigen agenda's en de uitvraag per shift (0070)
reset role;
select test.as('nobody');
-- A project in the past, with L as its lead, and one where he is not.
with x as (insert into projects (org_id, name, starts_on, ends_on) values (test.id('A'), 'Terugblik', current_date - 30, current_date - 1) returning id)
select test.put('prR', id) from x;
with x as (insert into projects (org_id, name, starts_on, ends_on) values (test.id('A'), 'Elders', current_date - 30, current_date - 1) returning id)
select test.put('prR2', id) from x;
insert into project_leads (project_id, profile_id) values (test.id('prR'), test.id('L'));
set role authenticated;
select test.as('O');
select test.put('rR', add_project_role(test.id('prR'), test.id('A'), test.id('wrP4')));
reset role;
select test.put('tsR', insert_terms_set(test.id('A'), test.id('P'), '{"rate_cents": 3000, "rate_unit": "hour"}', array['hour']));

create function test.job(k text, p_project text, p_worker text, p_starts int, p_ends int, p_state booking_state, p_sender text)
returns uuid language plpgsql security definer as $$
declare
  bid uuid;
begin
  perform test.as('nobody');
  insert into public.bookings (project_id, hiring_org_id, worker_profile_id, worker_org_id, starts_on, ends_on, state)
  values (test.id(p_project), test.id('A'), test.id(p_worker), test.id(p_worker || 'org'),
          current_date + p_starts, current_date + p_ends, 'draft') returning id into bid;
  perform test.as(coalesce(p_sender, 'nobody'));
  update public.bookings set state = 'sent', invited_at = now(), terms_set_id = test.id('tsR') where id = bid;
  perform test.as('nobody');
  if p_state = 'accepted' then
    update public.bookings set state = 'accepted', responded_at = now() where id = bid;
  elsif p_state = 'cancelled' then
    update public.bookings set state = 'cancelled', cancelled_at = now(), cancelled_by_side = 'hiring_org' where id = bid;
  end if;
  return test.put(k, bid);
end $$;

select test.job('bR1', 'prR', 'Z1', -10, -8, 'accepted', 'P');   -- open: the term runs to current_date + 6
select test.job('bR2', 'prR', 'Z2', -25, -20, 'accepted', 'P');  -- the term passed
select test.job('bR3', 'prR', 'Z2', -5, -4, 'accepted', 'P');    -- with a shift he signed off for
select test.job('bR4', 'prR', 'Z1', -2, 5, 'accepted', 'P');     -- not over yet
select test.job('bR5', 'prR', 'Z1', -12, -11, 'cancelled', 'P'); -- cancelled
select test.job('bR6', 'prR2', 'Z1', -12, -11, 'accepted', 'P'); -- a project where L is not the lead
select test.job('bR9', 'prR', 'Z2', -3, -1, 'accepted', 'P');    -- yesterday was the last day
select test.job('bR10', 'prR', 'Z2', -3, -2, 'accepted', null);  -- nobody known who sent it
with x as (insert into shifts (project_id, org_id, day, name, starts_at, ends_at)
           values (test.id('prR'), test.id('A'), current_date - 4, 'Afbouw',
                   (current_date - 4 + time '08:00') at time zone 'Europe/Amsterdam',
                   (current_date - 4 + time '16:00') at time zone 'Europe/Amsterdam') returning id)
select test.put('shR', id) from x;
insert into shift_assignments (shift_id, project_role_id, kind, booking_id, state, signed_off_at)
values (test.id('shR'), test.id('rR'), 'booking', test.id('bR3'), 'signed_off', now());

create function test.answers(p_side text) returns jsonb language sql immutable as $$
  select case p_side when 'worker' then '{"assignment": "good", "agreements": "could_be_better", "contact": "good", "site": "unknown"}'::jsonb
                     else '{"result": "good", "times": "not_good", "contact": "good", "preparation": "good"}'::jsonb end
$$;

select test.ok('N390 geen terugblik voor een klus die nog loopt, geannuleerd is of waarvan hij geen shift deed',
  submit_review(test.id('Z1'), test.id('bR4'), test.answers('worker'), null) ->> 'code' = 'not_yet'
  and submit_review(test.id('Z1'), test.id('bR5'), test.answers('worker'), null) ->> 'code' = 'no_review'
  and submit_review(test.id('Z2'), test.id('bR3'), test.answers('worker'), null) ->> 'code' = 'no_review'
  and review_last_day(test.id('bR3')) is null and review_last_day(test.id('bR1')) = current_date - 8);
select test.ok('N391 na veertien dagen kan versturen niet meer',
  submit_review(test.id('Z2'), test.id('bR2'), test.answers('worker'), null) ->> 'code' = 'closed'
  and review_until(test.id('bR1')) = current_date + 6);
select test.ok('N392 een medewerker, een buitenstaander en een projectleider van een ander project geven niets',
  submit_review(test.id('E'), test.id('bR1'), test.answers('hiring_org'), null) ->> 'code' = 'not_allowed'
  and submit_review(test.id('X'), test.id('bR1'), test.answers('hiring_org'), null) ->> 'code' = 'not_allowed'
  and submit_review(test.id('L'), test.id('bR6'), test.answers('hiring_org'), null) ->> 'code' = 'not_allowed');
select test.ok('N393 elk onderdeel van zijn kant een keuze uit de vaste lijst, de toelichting tot 1000 tekens',
  submit_review(test.id('Z1'), test.id('bR1'), test.answers('worker') - 'site', null) ->> 'code' = 'invalid'
  and submit_review(test.id('Z1'), test.id('bR1'), test.answers('hiring_org'), null) ->> 'code' = 'invalid'
  and submit_review(test.id('Z1'), test.id('bR1'), test.answers('worker') || '{"site": "great"}', null) ->> 'code' = 'invalid'
  and submit_review(test.id('Z1'), test.id('bR1'), test.answers('worker'), repeat('x', 1001)) ->> 'code' = 'invalid'
  and not exists (select 1 from reviews where booking_id = test.id('bR1')));

select test.keep('n394', submit_review(test.id('Z1'), test.id('bR1'), test.answers('worker'), 'Duidelijke opdracht'));
select test.ok('N394 de zzp''er verstuurt; de ander leest hem nog niet en krijgt geen melding',
  test.got('n394') ->> 'code' = 'ok' and (test.got('n394') ->> 'readable')::boolean = false
  and (select count(*) from review_answers ra join reviews r on r.id = ra.review_id where r.booking_id = test.id('bR1')) = 4
  and (select submitted_by = test.id('Z1') from reviews where booking_id = test.id('bR1'))
  and not exists (select 1 from notifications where kind = 'review_readable' and subject_id = test.id('bR1')));
select test.ok('N395 versturen is eenmalig',
  submit_review(test.id('Z1'), test.id('bR1'), test.answers('worker'), null) ->> 'code' = 'already');

set role authenticated;
select test.as('Z1');
select test.keep('n396z', to_jsonb((select count(*) from reviews where booking_id = test.id('bR1'))
  + (select count(*) from review_answers ra join reviews r on r.id = ra.review_id where r.booking_id = test.id('bR1'))));
select test.as('P');
select test.keep('n396p', to_jsonb((select count(*) from reviews where booking_id = test.id('bR1')) + (select count(*) from review_answers)));
select test.as('E');
select test.keep('n396e', to_jsonb((select count(*) from reviews)));
select test.ok('N396 de zzp''er leest wat hij gaf; het bedrijf en een medewerker nog niet',
  test.got('n396z') = '5' and test.got('n396p') = '0' and test.got('n396e') = '0');
select test.as('Z1');
select test.ok('N397 de browser schrijft geen terugblik en roept versturen niet aan',
  test.throws($$insert into reviews (booking_id, side) values (test.id('bR6'), 'worker')$$)
  and test.throws($$select submit_review(auth.uid(), test.id('bR6'), test.answers('worker'), null)$$)
  and test.throws($$update reviews set note = 'x'$$));
reset role;

select test.keep('n398', submit_review(test.id('L'), test.id('bR1'), test.answers('hiring_org'), 'Netjes op tijd'));
select test.ok('N398 de projectleider van het project geeft voor het bedrijf; nu leest de zzp''er het, met een melding',
  test.got('n398') ->> 'code' = 'ok' and (test.got('n398') ->> 'readable')::boolean
  and (select count(*) from notifications where kind = 'review_readable' and subject_id = test.id('bR1')
         and profile_id = test.id('Z1') and subject_table = 'bookings') = 1
  and (select count(*) from notifications where kind = 'review_readable' and subject_id = test.id('bR1')) = 1);
select test.ok('N399 per klus een terugblik per kant: een collega daarna niet meer',
  submit_review(test.id('P'), test.id('bR1'), test.answers('hiring_org'), null) ->> 'code' = 'already');

set role authenticated;
select test.as('Z1');
select test.keep('n400z', to_jsonb((select count(*) from reviews r where r.booking_id = test.id('bR1'))));
select test.as('P');
select test.keep('n400p', to_jsonb((select count(*) from reviews r where r.booking_id = test.id('bR1'))));
select test.as('L');
select test.keep('n400l', to_jsonb((select count(*) from review_answers ra join reviews r on r.id = ra.review_id where r.booking_id = test.id('bR1'))));
select test.as('X');
select test.keep('n400x', to_jsonb((select count(*) from reviews)));
select test.as('E');
select test.keep('n400e', to_jsonb((select count(*) from review_answers)));
reset role;
select test.ok('N400 beiden gaven: zzp''er, planner en projectleider lezen beide, een buitenstaander en een medewerker niets',
  test.got('n400z') = '2' and test.got('n400p') = '2' and test.got('n400l') = '8'
  and test.got('n400x') = '0' and test.got('n400e') = '0');
select test.ok('N401 een onderdeel van de andere kant of een eigen keuze kan niet',
  test.throws($$insert into review_answers (review_id, side, part, choice)
                select id, 'hiring_org', 'site', 'good' from reviews where booking_id = test.id('bR1') and side = 'hiring_org'$$)
  and test.throws($$insert into review_answers (review_id, side, part, choice)
                select id, 'worker', 'result', 'good' from reviews where booking_id = test.id('bR1') and side = 'hiring_org'$$)
  and test.throws($$update review_answers set choice = 'excellent'$$));

-- Z2 gave on bR2 while it could; the company never did. After the term it is readable.
insert into reviews (booking_id, side, submitted_by, submitted_at) values (test.id('bR2'), 'worker', test.id('Z2'), now() - interval '10 days');
set role authenticated;
select test.as('P');
select test.ok('N402 na de termijn is te lezen wat er is, ook als het bedrijf niets gaf',
  (select count(*) from reviews where booking_id = test.id('bR2')) = 1);
reset role;

select test.keep('n403', queue_review_asks());
select test.keep('n403b', queue_review_asks());
select test.ok('N403 de vraag Hoe ging het? een keer per kant, naar de zzp''er en wie de klus verstuurde, of anders de eigenaar',
  test.got('n403') ->> 'code' = 'ok'
  and (select count(*) from notifications where kind = 'review_ask' and subject_id = test.id('bR9')) = 2
  and (select count(*) from notifications where kind = 'review_ask' and subject_id = test.id('bR9') and profile_id = test.id('Z2')) = 1
  and (select count(*) from notifications where kind = 'review_ask' and subject_id = test.id('bR9') and profile_id = test.id('P')) = 1
  and (select count(*) from notifications where kind = 'review_ask' and subject_id = test.id('bR10') and profile_id = test.id('O')) = 1
  and jsonb_array_length(test.got('n403b') -> 'notificationIds') = 0);
select test.ok('N404 geen vraag voor wie al gaf, na de termijn, bij een klus die loopt of zonder gedane shift',
  not exists (select 1 from notifications where kind = 'review_ask'
               and subject_id in (test.id('bR1'), test.id('bR2'), test.id('bR3'), test.id('bR4'), test.id('bR5'))));

set role authenticated;
select test.as('Z1');
select test.ok('N405 de zzp''er zet zijn terugblik zelf op zijn paspoort, niet die van een ander',
  test.affected($$update profiles set show_reviews = true where id = test.id('Z1')$$) = 1
  and test.affected($$update profiles set show_reviews = true where id = test.id('Z2')$$) = 0);
select test.as('O');
select test.keep('n406a', reviews_for_profile(test.id('Z1')));
select test.as('X');
select test.keep('n406x', coalesce(reviews_for_profile(test.id('Z1')), 'null'));
reset role;
-- Z1 shares his passport with X too: X now reads what A gave him, A not its own (0091).
create temp table x406 as select id, state, shares_passport, ended_at from connections
 where hiring_org_id = test.id('Xorg') and worker_profile_id = test.id('Z1');
insert into connections (hiring_org_id, worker_org_id, worker_profile_id, initiated_by_side, state, accepted_at, shares_passport)
select test.id('Xorg'), test.id('Z1org'), test.id('Z1'), 'worker', 'active', now(), true
 where not exists (select 1 from x406);
update connections set shares_passport = true, state = 'active', ended_at = null
 where hiring_org_id = test.id('Xorg') and worker_profile_id = test.id('Z1');
set role authenticated;
select test.as('X');
select test.keep('n406o', reviews_for_profile(test.id('Z1')));
reset role;
delete from connections where hiring_org_id = test.id('Xorg') and worker_profile_id = test.id('Z1')
   and not exists (select 1 from x406);
update connections c set shares_passport = x.shares_passport, state = x.state, ended_at = x.ended_at from x406 x where c.id = x.id;
drop table x406;
set role authenticated;
select test.ok('N406 een ander bedrijf waarmee hij deelt leest wat hij kreeg, zonder bedrijf, project of datum; zonder delen niets, en het eigen bedrijf niet zijn eigen',
  jsonb_array_length(test.got('n406o')) = 1
  and test.got('n406o') -> 0 ->> 'note' = 'Netjes op tijd'
  and jsonb_array_length(test.got('n406o') -> 0 -> 'parts') = 4
  and (select array_agg(k order by k) from jsonb_object_keys(test.got('n406o') -> 0) k) = array['note', 'parts']
  and test.got('n406o')::text not like '%Bedrijf%' and test.got('n406o')::text not like '%Terugblik%'
  and test.got('n406x') = 'null'::jsonb
  and test.got('n406a') = '[]'::jsonb);
select test.as('Z1');
update profiles set show_reviews = false where id = test.id('Z1');
select test.as('O');
select test.ok('N407 uit is meteen uit',
  reviews_for_profile(test.id('Z1')) is null);
select test.as('E');
select test.ok('N408 een medewerker leest niets van een paspoort',
  reviews_for_profile(test.id('Z1')) is null);
reset role;

-- ------------------------------------------------------------------ favorieten en notities
select test.put('cnZ1', id) from connections
 where hiring_org_id = test.id('A') and worker_profile_id = test.id('Z1') and state = 'active' limit 1;
select test.put('cnXZ1', id) from connections
 where hiring_org_id = test.id('Xorg') and worker_profile_id = test.id('Z1') and state = 'active' limit 1;
set role authenticated;
select test.as('O');
select test.keep('n410', to_jsonb(test.affected($$insert into connection_notes (connection_id, org_id, is_favourite, note, updated_by, updated_at)
                  values (test.id('cnZ1'), test.id('A'), true, '  Goed met hoogtewerk  ', test.id('X'), now() - interval '1 year')$$)));
select test.ok('N410 de eigenaar markeert een favoriet en schrijft een notitie; wie en wanneer zet de database',
  test.got('n410') = '1'
  and (select updated_by = test.id('O') and updated_at > now() - interval '1 minute' and note = 'Goed met hoogtewerk'
         from connection_notes where connection_id = test.id('cnZ1')));
select test.as('P');
select test.keep('n411', to_jsonb(test.affected($$update connection_notes set note = 'Ook licht' where connection_id = test.id('cnZ1')$$)));
select test.ok('N411 de planner leest en wijzigt hem',
  test.got('n411') = '1'
  and (select updated_by = test.id('P') from connection_notes where connection_id = test.id('cnZ1')));
select test.as('L');
select test.ok('N412 een projectleider en een medewerker lezen en schrijven geen notitie',
  (select count(*) from connection_notes) = 0
  and test.affected($$update connection_notes set is_favourite = false$$) = 0
  and test.throws($$insert into connection_notes (connection_id, org_id, note) values (test.id('cnZ1'), test.id('A'), 'x')$$));
select test.as('E');
select test.ok('N412b een medewerker leest geen notitie', (select count(*) from connection_notes) = 0);
select test.as('X');
select test.ok('N413 een ander bedrijf leest hem niet en schrijft niet bij een relatie van A',
  (select count(*) from connection_notes) = 0
  and test.throws($$insert into connection_notes (connection_id, org_id, note) values (test.id('cnZ1'), test.id('Xorg'), 'x')$$)
  and test.throws($$insert into connection_notes (connection_id, org_id, note) values (test.id('cnZ1'), test.id('A'), 'x')$$)
  and test.affected($$insert into connection_notes (connection_id, org_id, is_favourite) values (test.id('cnXZ1'), test.id('Xorg'), true)$$) = 1);
select test.as('Z1');
select test.ok('N414 de persoon ziet niet dat hij favoriet is en leest geen notitie',
  (select count(*) from connection_notes) = 0);
select test.as('O');
select test.ok('N415 een notitie heeft een grens',
  test.throws($$update connection_notes set note = repeat('x', 2001) where connection_id = test.id('cnZ1')$$)
  and test.affected($$delete from connection_notes where connection_id = test.id('cnZ1')$$) = 1);
reset role;

-- ------------------------------------------------------------------ eigen agenda's
create function test.at(d int, t text) returns timestamptz language sql stable as
  $$ select ((current_date + d) + t::time) at time zone 'Europe/Amsterdam' $$;
select test.keep('n420', save_calendar_source(test.id('Z1'), null, ' Werk ', 'google', 'enc:abc123', jsonb_build_array(
  jsonb_build_object('startsAt', test.at(200, '10:00'), 'endsAt', test.at(200, '12:00')),
  jsonb_build_object('startsAt', test.at(203, '00:00'), 'endsAt', test.at(204, '00:00'), 'allDay', true),
  jsonb_build_object('startsAt', now() - interval '3 hours', 'endsAt', now() - interval '2 hours'))));
select test.put('csZ1', (test.got('n420') ->> 'sourceId')::uuid);
select test.ok('N420 een agenda toevoegen bewaart het adres apart en de tijden, zonder wat voorbij is',
  test.got('n420') ->> 'code' = 'ok'
  and (select name = 'Werk' and counts and provider = 'google' and last_fetched_at is not null from calendar_sources where id = test.id('csZ1'))
  and (select address_encrypted = 'enc:abc123' from calendar_source_addresses where source_id = test.id('csZ1'))
  and (select count(*) from calendar_busy_times where source_id = test.id('csZ1')) = 2);
select test.ok('N421 wat niet klopt, bewaart niets',
  save_calendar_source(test.id('Z1'), null, 'x', null, 'enc', jsonb_build_array(
      jsonb_build_object('startsAt', test.at(200, '12:00'), 'endsAt', test.at(200, '10:00')))) ->> 'code' = 'invalid'
  and save_calendar_source(test.id('Z1'), null, 'x', null, 'enc', jsonb_build_array(
      jsonb_build_object('startsAt', test.at(200, '10:00'), 'endsAt', test.at(201, '10:00'), 'allDay', true))) ->> 'code' = 'invalid'
  and save_calendar_source(test.id('Z1'), null, 'x', null, 'enc', '[{"startsAt": "geen tijd"}]') ->> 'code' = 'invalid'
  and save_calendar_source(test.id('Z1'), null, 'x', null, '', '[]') ->> 'code' = 'invalid'
  and save_calendar_source(test.id('Z1'), null, ' ', null, 'enc', '[]') ->> 'code' = 'invalid'
  and save_calendar_source(test.id('Z1'), null, 'x', 'yahoo', 'enc', '[]') ->> 'code' = 'invalid'
  and save_calendar_source(test.id('Z1'), test.id('csZ1'), null, null, 'enc', '{}') ->> 'code' = 'invalid'
  and save_calendar_source(test.id('Z2'), test.id('csZ1'), null, null, 'enc', '[]') ->> 'code' = 'not_found'
  and (select count(*) from calendar_sources where profile_id = test.id('Z1')) = 1);

set role authenticated;
select test.as('Z1');
select test.ok('N422 hij leest zijn agenda''s en tijden, nooit het adres, ook niet van zichzelf',
  (select count(*) from calendar_sources) = 1 and (select count(*) from calendar_busy_times) = 2
  and jsonb_array_length(my_calendar_sources()) = 1 and my_calendar_sources() -> 0 ->> 'name' = 'Werk'
  and not (my_calendar_sources() -> 0 ? 'address') and my_calendar_sources()::text not like '%enc:%'
  and test.throws($$select * from calendar_source_addresses$$));
select test.ok('N423 de browser schrijft geen agenda of tijden en roept de functies van de server niet aan',
  test.throws($$insert into calendar_busy_times (source_id, starts_at, ends_at) values (test.id('csZ1'), now(), now() + interval '1 hour')$$)
  and test.throws($$update calendar_sources set counts = false$$)
  and test.throws($$select save_calendar_source(auth.uid(), null, 'x', null, 'enc', '[]')$$)
  and test.throws($$select * from calendar_sources_to_fetch()$$)
  and test.throws($$select replace_calendar_busy(test.id('csZ1'), '[]')$$));
select test.as('P');
select test.ok('N424 een ander leest geen agenda en geen tijden van hem',
  (select count(*) from calendar_sources) = 0 and (select count(*) from calendar_busy_times) = 0
  and my_calendar_sources() = '[]'::jsonb and test.throws($$select calendar_busy(test.id('Z1'), now(), now() + interval '1 day')$$));
select test.ok('N425 per dag telt alleen een afspraak van een hele dag; per tijd telt elke afspraak',
  (select is_available from network_availability(test.id('Z1'), current_date + 203, current_date + 203)) = false
  and (select is_available from network_availability(test.id('Z1'), current_date + 200, current_date + 200))
  and (select is_available from network_availability(test.id('Z1'), current_date + 204, current_date + 204))
  and (select bool_and(is_available) is false from connection_availability(array[test.id('cnZ1')], current_date + 203, current_date + 203)));
reset role;
select test.ok('N426 bezet per tijd: overlap is bezet, ernaast niet, een hele dag de hele dag',
  calendar_busy(test.id('Z1'), test.at(200, '11:00'), test.at(200, '11:30'))
  and not calendar_busy(test.id('Z1'), test.at(200, '12:00'), test.at(200, '14:00'))
  and calendar_busy(test.id('Z1'), test.at(203, '22:00'), test.at(204, '02:00'))
  and not calendar_busy(test.id('Z2'), test.at(200, '11:00'), test.at(200, '11:30')));

set role authenticated;
select test.as('X');
select test.ok('N427 een ander zet zijn agenda niet uit en verwijdert hem niet',
  set_calendar_source(test.id('csZ1'), null, false) ->> 'code' = 'not_found'
  and remove_calendar_source(test.id('csZ1')) ->> 'code' = 'not_found');
select test.as('Z1');
select test.keep('n428', set_calendar_source(test.id('csZ1'), 'Werk 2', false));
select test.ok('N428 uitzetten gooit de tijden in dezelfde stap weg; dan telt hij nergens',
  test.got('n428') ->> 'code' = 'ok'
  and (select count(*) from calendar_busy_times) = 0
  and my_calendar_sources() -> 0 ->> 'name' = 'Werk 2' and (my_calendar_sources() -> 0 ->> 'counts')::boolean = false
  and (select is_available from network_availability(test.id('Z1'), current_date + 203, current_date + 203))
  and set_calendar_source(test.id('csZ1'), ' ', null) ->> 'code' = 'invalid');
reset role;
select test.ok('N429 een agenda die uit staat, haalt Kordis niet op en krijgt geen tijden',
  not exists (select 1 from calendar_sources_to_fetch() where source_id = test.id('csZ1'))
  and replace_calendar_busy(test.id('csZ1'), '[]') ->> 'code' = 'off'
  and not calendar_busy(test.id('Z1'), test.at(200, '11:00'), test.at(200, '11:30')));
set role authenticated;
select test.as('Z1');
select test.ok('N430 aanzetten zegt dat hij meteen opgehaald moet worden',
  (set_calendar_source(test.id('csZ1'), null, true) ->> 'fetch')::boolean);
reset role;
select test.keep('n431', replace_calendar_busy(test.id('csZ1'), jsonb_build_array(
  jsonb_build_object('startsAt', test.at(210, '09:00'), 'endsAt', test.at(210, '17:00')))));
select test.ok('N431 ophalen vervangt alle tijden van de agenda; de server krijgt het adres om op te halen',
  test.got('n431') ->> 'code' = 'ok'
  and (select count(*) from calendar_busy_times where source_id = test.id('csZ1')) = 1
  and (select address_encrypted = 'enc:abc123' from calendar_sources_to_fetch(test.id('csZ1'))));
select record_calendar_error(test.id('csZ1'), 'timeout');
select test.keep('n432', to_jsonb(error_since)) from calendar_sources where id = test.id('csZ1');
select record_calendar_error(test.id('csZ1'), 'not_found');
select test.ok('N432 een fout houdt de tijden en zegt sinds wanneer',
  (select error_code = 'not_found' and to_jsonb(error_since) = test.got('n432') from calendar_sources where id = test.id('csZ1'))
  and (select count(*) from calendar_busy_times where source_id = test.id('csZ1')) = 1
  and record_calendar_error(test.id('csZ1'), 'https://geheim') ->> 'code' = 'invalid');
select test.keep('n432b', replace_calendar_busy(test.id('csZ1'), '[]'));
select test.ok('N432b weer gelukt wist de fout',
  test.got('n432b') ->> 'code' = 'ok'
  and (select error_code is null and error_since is null from calendar_sources where id = test.id('csZ1')));
select test.keep('n433', save_calendar_source(test.id('Z1'), test.id('csZ1'), null, 'icloud', 'enc:new', jsonb_build_array(
  jsonb_build_object('startsAt', test.at(220, '09:00'), 'endsAt', test.at(220, '10:00')))));
select test.ok('N433 het adres vervangen houdt de naam en vervangt het adres en de tijden',
  test.got('n433') ->> 'code' = 'ok'
  and (select name = 'Werk 2' and provider = 'icloud' from calendar_sources where id = test.id('csZ1'))
  and (select address_encrypted = 'enc:new' from calendar_source_addresses where source_id = test.id('csZ1'))
  and calendar_busy(test.id('Z1'), test.at(220, '09:30'), test.at(220, '09:45'))
  and not calendar_busy(test.id('Z1'), test.at(210, '10:00'), test.at(210, '11:00')));
set role authenticated;
select test.as('Z1');
select test.keep('n434', remove_calendar_source(test.id('csZ1')));
reset role;
select test.ok('N434 verwijderen: de agenda, het adres en de tijden zijn meteen weg',
  test.got('n434') ->> 'code' = 'ok'
  and not exists (select 1 from calendar_sources where id = test.id('csZ1'))
  and not exists (select 1 from calendar_source_addresses where source_id = test.id('csZ1'))
  and not exists (select 1 from calendar_busy_times where source_id = test.id('csZ1')));

-- ------------------------------------------------------------------ de uitvraag per shift
with x as (insert into inquiries (org_id, title, feedback_by, state, sent_at, created_by)
           values (test.id('A'), 'Per shift', current_date + 5, 'sent', now(), test.id('P')) returning id)
select test.put('inqS', id) from x;
with x as (insert into projects (org_id, name, starts_on, ends_on) values (test.id('A'), 'Tweede', current_date + 80, current_date + 85) returning id)
select test.put('prS2', id) from x;
set role authenticated;
select test.as('O');
select test.put('rS2', add_project_role(test.id('prS2'), test.id('A'), test.id('wrP4')));
reset role;
insert into inquiry_items (id, inquiry_id, project_id, project_role_id, starts_on, ends_on, shift_id, slot_count) values
  (test.put('itS1', gen_random_uuid()), test.id('inqS'), test.id('prP4'), test.id('rP4'), current_date + 30, current_date + 30, test.id('shA'), 1),
  (test.put('itS2', gen_random_uuid()), test.id('inqS'), test.id('prP4'), test.id('rP4'), current_date + 30, current_date + 30, test.id('shN'), 1),
  (test.put('itS3', gen_random_uuid()), test.id('inqS'), test.id('prP4'), test.id('rP4'), current_date + 31, current_date + 31, null, null),
  (test.put('itS4', gen_random_uuid()), test.id('inqS'), test.id('prS2'), test.id('rS2'), current_date + 80, current_date + 85, null, null);
with x as (insert into inquiry_recipients (inquiry_id, connection_id, sent_at) values (test.id('inqS'), test.id('cnZ1'), now()) returning id)
select test.put('rcS', id) from x;
select test.put('tsS1', insert_terms_set(test.id('Z1org'), test.id('Z1'), '{"rate_cents": 3500, "rate_unit": "hour"}', array['hour']));
select test.put('tsS2', insert_terms_set(test.id('Z1org'), test.id('Z1'), '{"rate_cents": 3500, "rate_unit": "hour"}', array['hour']));
select test.put('tsS3', insert_terms_set(test.id('Z1org'), test.id('Z1'), '{"rate_cents": 4000, "rate_unit": "hour"}', array['hour']));
create function test.rejects(q text) returns boolean language plpgsql as
  $$ begin execute q; raise exception 'test_rollback'; exception when others then return sqlerrm <> 'test_rollback'; end $$;
create function test.resp(p_item text, p_answer text, p_terms text) returns text language sql stable as $$
  select format('insert into inquiry_responses (inquiry_item_id, recipient_id, answer, available_days, proposed_terms_set_id, valid_until) values (%L, %L, %L, %s, %s, current_date + 5)',
                test.id(p_item), test.id('rcS'), p_answer,
                case when p_answer = 'partly' then format('array[%L::date]', current_date + 81) else 'null' end,
                case when p_terms is null then 'null' else quote_literal(test.id(p_terms)) end)
$$;

select test.ok('N435 bij een shift of een enkele dag alleen ja of nee; deels alleen bij een periode',
  test.rejects(test.resp('itS1', 'partly', null))
  and test.rejects(test.resp('itS3', 'partly', null))
  and not test.rejects(test.resp('itS4', 'partly', null) || '; set constraints inquiry_response_same_terms immediate')
  and not test.rejects(test.resp('itS2', 'no', null) || '; set constraints inquiry_response_same_terms immediate'));
select test.ok('N436 een project, een voorstel: andere voorwaarden op een tweede shift kan niet',
  test.rejects(test.resp('itS1', 'yes', 'tsS1') || '; ' || test.resp('itS3', 'yes', 'tsS3')
              || '; set constraints inquiry_response_same_terms immediate')
  and test.rejects(test.resp('itS1', 'yes', 'tsS1') || '; ' || test.resp('itS3', 'yes', null)
              || '; set constraints inquiry_response_same_terms immediate'));
select test.ok('N437 dezelfde voorwaarden op elke regel kan, en een nee telt niet mee',
  not test.rejects(test.resp('itS1', 'yes', 'tsS1') || '; ' || test.resp('itS3', 'yes', 'tsS2')
                  || '; set constraints inquiry_response_same_terms immediate'));
select test.ok('N438 een ander project in dezelfde uitvraag heeft zijn eigen voorwaarden',
  (select count(*) from inquiry_responses where recipient_id = test.id('rcS')) = 0
  and not test.rejects(test.resp('itS1', 'yes', 'tsS1') || '; ' || test.resp('itS4', 'yes', 'tsS3')
                      || '; set constraints inquiry_response_same_terms immediate'));
select test.ok('N439 een regel later aanpassen naar andere voorwaarden kan ook niet',
  test.rejects(test.resp('itS1', 'yes', 'tsS1') || '; ' || test.resp('itS3', 'yes', 'tsS1')
              || format('; update inquiry_responses set proposed_terms_set_id = %L where inquiry_item_id = %L', test.id('tsS3'), test.id('itS3'))
              || '; set constraints inquiry_response_same_terms immediate'));

-- ------------------------------------------------------------------ P.4 crew van een leverancier (0071)
-- S is a crew supplier (owner SO, planner SP). SE is invited by the planner with the role crew, SM is an employee
-- of S, Z2 is a zzp'er in the network of S. Company A asks crew for project prC.
\set QUIET on
\pset format unaligned
\pset tuples_only on
reset role;
insert into test.ids select k, gen_random_uuid() from unnest(array['S','SO','SP','SE','SM']) k;
insert into auth.users (id, email) select id, key || '@test.nl' from test.ids where key in ('SO','SP','SE','SM');
insert into profiles (id, first_name, last_name, email) select id, key, 'Test', key || '@test.nl' from test.ids where key in ('SO','SP','SM');
insert into organizations (id, kind, name, can_host_projects, can_supply_crew, country_code, registration_kind, registration_number, city)
values (test.id('S'), 'company', 'Crew BV', true, true, 'NL', 'kvk', '34567890', 'Utrecht');
insert into org_members (org_id, profile_id, role) values
  (test.id('S'), test.id('SO'), 'owner'), (test.id('S'), test.id('SP'), 'planner'), (test.id('S'), test.id('SM'), 'employee');
insert into org_entitlements (org_id, module_key, source, valid_until) values (test.id('S'), 'core', 'pilot', current_date + 400);
select test.put('mSM', id) from org_members where profile_id = test.id('SM');
insert into work_roles (org_id, name) values (test.id('S'), 'Stagehand') returning test.put('wrS', id);
insert into connections (id, hiring_org_id, worker_org_id, worker_profile_id, initiated_by_side, state, accepted_at, created_by)
values (test.put('cSZ2', gen_random_uuid()), test.id('S'), test.id('Z2org'), test.id('Z2'), 'hiring_org', 'active', now(), test.id('SP'));
set role authenticated;
select test.as('O');
select test.put('prK', create_project(test.id('A'), 'Crew', current_date + 40, current_date + 42));
select test.put('rC', add_project_role(test.id('prK'), test.id('A'), test.id('wrP4')));
reset role;
select test.put('shC1', (save_shift(test.id('P'), test.id('prK'), null, current_date + 40, 'Opbouw', '08:00', '17:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rC'), 'count', 3))) ->> 'shiftId')::uuid);
select test.put('shC2', (save_shift(test.id('P'), test.id('prK'), null, current_date + 41, 'Show', '10:00', '18:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rC'), 'count', 2))) ->> 'shiftId')::uuid);

-- The relation
select test.keep('n440', create_supplier_invite(test.id('P'), test.id('A'), 'Crew BV', 'SO@test.nl', null));
select test.put('sc', (test.got('n440') ->> 'connectionId')::uuid);
select test.ok('N440 een leverancier toevoegen die met Kordis werkt: hij krijgt een melding',
  test.got('n440') ->> 'code' = 'ok' and (test.got('n440') ->> 'known')::boolean
  and (select count(*) from notifications where kind = 'supplier_added' and subject_id = test.id('sc')) = 2
  and (select state = 'invited' from supplier_connections where id = test.id('sc')));
select test.ok('N441 wie geen eigenaar of planner is, een onbekend adres zonder link, zichzelf, en twee keer',
  create_supplier_invite(test.id('L'), test.id('A'), 'x', 'SO@test.nl', null) ->> 'code' = 'not_allowed'
  and create_supplier_invite(test.id('P'), test.id('A'), 'x', 'niemand@test.nl', null) ->> 'code' = 'no_supplier'
  and create_supplier_invite(test.id('P'), test.id('A'), 'x', 'O@test.nl', null) ->> 'code' = 'self'
  and create_supplier_invite(test.id('P'), test.id('A'), 'x', 'SP@test.nl', null) ->> 'code' = 'exists');
select test.keep('n442', accept_supplier_connection(test.id('SP'), test.id('sc')));
select test.ok('N442 de leverancier accepteert, het bedrijf hoort het; een ander niet',
  accept_supplier_connection(test.id('X'), test.id('sc')) ->> 'code' = 'not_allowed'
  and test.got('n442') ->> 'code' = 'ok'
  and (select state = 'active' from supplier_connections where id = test.id('sc'))
  and (select count(*) from notifications where kind = 'supplier_accepted' and subject_id = test.id('sc')
         and profile_id in (test.id('O'), test.id('P'))) = 2);

-- The agreement
select test.ok('N443 de leverancier doet niet het eerste voorstel',
  propose_crew_agreement(test.id('SO'), test.id('sc'), null, null, current_date, current_date + 365,
    jsonb_build_array(jsonb_build_object('workRoleId', test.id('wrP4'), 'rateCents', 3500, 'rateUnit', 'hour')), null, null) ->> 'code' = 'not_allowed');
select test.ok('N444 een afspraak vraagt een geldige periode en rollen van het bedrijf',
  propose_crew_agreement(test.id('P'), test.id('sc'), null, null, current_date + 5, current_date + 5,
    jsonb_build_array(jsonb_build_object('workRoleId', test.id('wrP4'), 'rateCents', 3500, 'rateUnit', 'hour')), null, null) ->> 'code' = 'invalid'
  and propose_crew_agreement(test.id('P'), test.id('sc'), null, null, current_date, current_date + 365,
    jsonb_build_array(jsonb_build_object('workRoleId', test.id('wrS'), 'rateCents', 3500, 'rateUnit', 'hour')), null, null) ->> 'code' = 'invalid'
  and propose_crew_agreement(test.id('P'), test.id('sc'), null, null, current_date, current_date + 365,
    jsonb_build_array(jsonb_build_object('workRoleId', test.id('wrP4'), 'rateCents', 3500, 'rateUnit', 'day')), null, null) ->> 'code' = 'invalid'
  and propose_crew_agreement(test.id('P'), test.id('sc'), null, null, current_date, current_date + 365,
    jsonb_build_array(jsonb_build_object('workRoleId', test.id('wrP4'), 'rateCents', 3500, 'rateUnit', 'hour')),
    '{"surcharge_evening_pct": 125, "surcharge_evening_cents": 200, "surcharge_evening_unit": "hour"}', null) ->> 'code' = 'invalid'
  and not exists (select 1 from crew_agreements where supplier_connection_id = test.id('sc')));
select test.keep('n445', propose_crew_agreement(test.id('P'), test.id('sc'), null, null, current_date, current_date + 365,
    jsonb_build_array(jsonb_build_object('workRoleId', test.id('wrP4'), 'rateCents', 3500, 'rateUnit', 'hour'),
                      jsonb_build_object('workRoleId', test.id('wrP4b'), 'rateCents', 30000, 'rateUnit', 'day', 'hoursPerDay', 8)),
    '{"surcharge_evening_pct": 125, "surcharge_night_cents": 500, "surcharge_night_unit": "hour"}', 'Zoals besproken'));
select test.put('ag1', (test.got('n445') ->> 'agreementId')::uuid);
select test.ok('N445 het bedrijf vult de afspraak in: per rol een prijs, de toeslagen, en de leverancier hoort het zonder prijs',
  test.got('n445') ->> 'code' = 'ok'
  and (select count(*) from crew_agreement_rates where agreement_id = test.id('ag1')) = 2
  and (select surcharge_evening_pct = 125 and surcharge_night_cents = 500 from crew_agreements where id = test.id('ag1'))
  and (select count(*) from notifications where kind = 'supplier_proposed' and subject_id = test.id('ag1')) = 2
  and propose_crew_agreement(test.id('P'), test.id('sc'), test.id('ag1'), null, current_date, current_date + 365,
        jsonb_build_array(jsonb_build_object('workRoleId', test.id('wrP4'), 'rateCents', 1, 'rateUnit', 'hour')), null, null) ->> 'code' = 'not_your_turn'
  and respond_to_crew_agreement(test.id('P'), test.id('ag1'), true) ->> 'code' = 'not_your_turn');
select test.keep('n446', propose_crew_agreement(test.id('SO'), null, test.id('ag1'), null, current_date, current_date + 365,
    jsonb_build_array(jsonb_build_object('workRoleId', test.id('wrP4'), 'rateCents', 3800, 'rateUnit', 'hour')),
    '{"surcharge_evening_pct": 125}', null));
select test.ok('N446 een tegenvoorstel van de leverancier; het spoor blijft zoals het was',
  test.got('n446') ->> 'code' = 'ok'
  and (select count(*) from crew_agreement_proposals where agreement_id = test.id('ag1')) = 2
  and (select rate_cents from crew_agreement_rates where agreement_id = test.id('ag1')) = 3800
  and (select count(*) from notifications where kind = 'supplier_countered' and subject_id = test.id('ag1')
         and profile_id in (test.id('O'), test.id('P'))) = 2
  and test.throws($$update crew_agreement_proposals set proposal = '{}' where agreement_id = test.id('ag1')$$));
select test.keep('n447', respond_to_crew_agreement(test.id('P'), test.id('ag1'), true));
select test.ok('N447 het bedrijf bevestigt, beide kanten horen het',
  test.got('n447') ->> 'code' = 'ok'
  and (select state = 'confirmed' and confirmed_by = test.id('P') from crew_agreements where id = test.id('ag1'))
  and (select count(*) from notifications where kind = 'supplier_confirmed' and subject_id = test.id('ag1')
         and profile_id in (test.id('O'), test.id('P'), test.id('SO'), test.id('SP'))) = 4
  and respond_to_crew_agreement(test.id('SO'), test.id('ag1'), true) ->> 'code' = 'wrong_state');
set role authenticated;
select test.as('P');
select test.ok('N448 de planner ziet de prijs in Team, een projectleider niet',
  (crew_agreement_price(test.id('sc'), test.id('rC'), current_date + 40) ->> 'rateCents')::int = 3800
  and (select (supplier_overview(test.id('A')) -> 0 -> 'agreement' ->> 'word') = 'confirmed'));
select test.as('L');
select test.ok('N449 een projectleider leest geen prijs en geen afspraak',
  crew_agreement_price(test.id('sc'), test.id('rC'), current_date + 40) is null
  and (select count(*) from crew_agreements) = 0 and (select count(*) from crew_agreement_rates) = 0
  and supplier_overview(test.id('A')) is null);
select test.as('X');
select test.ok('N450 een buitenstaander leest geen relatie en geen afspraak',
  (select count(*) from supplier_connections) = 0 and (select count(*) from crew_agreements) = 0
  and crew_agreement_detail(test.id('ag1')) is null);
select test.as('SO');
select test.ok('N451 de leverancier leest de afspraak met de rollen van het bedrijf',
  jsonb_array_length(crew_agreement_detail(test.id('ag1')) -> 'rates') = 1
  and (select (supplier_overview(test.id('S')) -> 0 ->> 'side') = 'supplier'));
select test.ok('N452 de browser schrijft geen relatie of afspraak en roept de functies niet aan',
  test.throws($$insert into supplier_connections (hiring_org_id, supplier_org_id) values (test.id('A'), test.id('S'))$$)
  and test.throws($$select propose_crew_agreement(auth.uid(), test.id('sc'), null, null, current_date, current_date + 9, '[]', null, null)$$)
  and test.throws($$update crew_agreements set state = 'declined'$$));
reset role;

-- Two agreements never hold on the same day; a replacement ends the old one the day before.
select test.ok('N453 een tweede afspraak over dezelfde dagen kan niet, een vervanging wel',
  propose_crew_agreement(test.id('P'), test.id('sc'), null, null, current_date + 100, current_date + 200,
    jsonb_build_array(jsonb_build_object('workRoleId', test.id('wrP4'), 'rateCents', 4000, 'rateUnit', 'hour')), null, null) ->> 'code' = 'overlap');
select test.keep('n454', propose_crew_agreement(test.id('P'), test.id('sc'), null, test.id('ag1'), current_date + 100, current_date + 400,
    jsonb_build_array(jsonb_build_object('workRoleId', test.id('wrP4'), 'rateCents', 4000, 'rateUnit', 'hour')), null, null));
select test.put('ag2', (test.got('n454') ->> 'agreementId')::uuid);
select respond_to_crew_agreement(test.id('SO'), test.id('ag2'), true);
select test.ok('N454 bevestigd: de oude afspraak eindigt de dag voor de nieuwe ingaat',
  (select ended_from = current_date + 100 from crew_agreements where id = test.id('ag1'))
  and (crew_agreement_on(test.id('sc'), current_date + 99)).id = test.id('ag1')
  and (crew_agreement_on(test.id('sc'), current_date + 100)).id = test.id('ag2'));

-- Inviting a crewlid: the planner may, with the role crew only; the roles go along.
select test.keep('n455', to_jsonb(create_org_invite(test.id('SP'), test.id('S'), 'SE@test.nl', 'crew', 'hash-se', array[test.id('wrS')])));
select test.ok('N455 de planner nodigt een crewlid uit, een medewerker niet',
  test.got('n455') ->> 'code' = 'ok'
  and (create_org_invite(test.id('SP'), test.id('S'), 'nieuw2@test.nl', 'employee', 'hash-x', null)).code = 'not_found'
  and (create_org_invite(test.id('SP'), test.id('S'), 'nieuw3@test.nl', 'crew', 'hash-y', array[test.id('wrP4')])).code = 'invalid_input');
select test.keep('n456', to_jsonb(accept_org_invite('hash-se', test.id('SE'), 'SE', 'Test')));
select test.put('mSE', id) from org_members where profile_id = test.id('SE');
select test.put('cmSE', id) from crew_members where org_member_id = test.id('mSE');
select test.ok('N456 na het accepteren staat hij in de crew, met de rollen uit de uitnodiging',
  test.got('n456') ->> 'code' = 'ok'
  and (select role = 'crew' from org_members where id = test.id('mSE'))
  and test.id('cmSE') is not null
  and (select count(*) from member_work_roles where org_member_id = test.id('mSE') and work_role_id = test.id('wrS')) = 1);
select test.keep('n457', add_crew_member(test.id('SP'), test.id('S'), null, test.id('cSZ2'), array[test.id('wrS')]));
select test.put('cmZ2', (test.got('n457') ->> 'crewMemberId')::uuid);
select test.keep('n457b', add_crew_member(test.id('SP'), test.id('S'), test.id('mSM'), null, array[test.id('wrS')]));
select test.put('cmSM', (test.got('n457b') ->> 'crewMemberId')::uuid);
select test.ok('N457 een zzp''er uit het netwerk en een medewerker in de crew, zonder melding; niet twee keer, niet van een ander',
  test.got('n457') ->> 'code' = 'ok' and test.got('n457b') ->> 'code' = 'ok'
  and add_crew_member(test.id('SP'), test.id('S'), null, test.id('cSZ2'), null) ->> 'code' = 'exists'
  and add_crew_member(test.id('SP'), test.id('S'), test.id('mE'), null, null) ->> 'code' = 'not_member'
  and add_crew_member(test.id('P'), test.id('S'), test.id('mSM'), null, null) ->> 'code' = 'not_allowed'
  and (select count(*) from crew_member_roles where crew_member_id = test.id('cmZ2')) = 1
  and not exists (select 1 from notifications where profile_id in (test.id('Z2'), test.id('SM')) and created_at = now()));
set role authenticated;
select test.as('SP');
select test.ok('N458 de leverancier ziet zijn crew, het bedrijf niet',
  jsonb_array_length(crew_list(test.id('S')) -> 'members') = 3 and (select count(*) from crew_members) = 3);
select test.as('P');
select test.ok('N459 het bedrijf leest de crew van de leverancier niet',
  crew_list(test.id('S')) is null and (select count(*) from crew_members) = 0 and (select count(*) from crew_member_roles) = 0);
reset role;

-- The request
select test.ok('N460 een projectleider vraagt geen crew aan',
  request_crew(test.id('L'), test.id('sc'), jsonb_build_array(jsonb_build_object('shiftId', test.id('shC1'), 'roleId', test.id('rC'), 'count', 2)), null) ->> 'code' = 'not_allowed');
select test.keep('n461', request_crew(test.id('P'), test.id('sc'), jsonb_build_array(
    jsonb_build_object('shiftId', test.id('shC1'), 'roleId', test.id('rC'), 'count', 2),
    jsonb_build_object('shiftId', test.id('shC2'), 'roleId', test.id('rC'), 'count', 1)), 'Graag ervaren mensen'));
select test.put('cr1', (test.got('n461') ->> 'requestId')::uuid);
select test.put('sl1', id) from crew_request_slots where crew_request_id = test.id('cr1') and shift_id = test.id('shC1') order by id limit 1;
select test.put('sl2', id) from crew_request_slots where crew_request_id = test.id('cr1') and shift_id = test.id('shC1') and id <> test.id('sl1');
select test.put('sl3', id) from crew_request_slots where crew_request_id = test.id('cr1') and shift_id = test.id('shC2');
select test.put('as1', id) from shift_assignments where crew_request_slot_id = test.id('sl1');
select test.put('as2', id) from shift_assignments where crew_request_slot_id = test.id('sl2');
select test.put('as3', id) from shift_assignments where crew_request_slot_id = test.id('sl3');
select test.ok('N461 verstuurd: per plek de prijs van toen, de plekken op aangevraagd, de leverancier hoort het',
  test.got('n461') ->> 'code' = 'ok' and test.got('n461') ->> 'slots' = '3'
  and (select count(*) from crew_request_slots where crew_request_id = test.id('cr1') and rate_cents = 3800 and rate_unit = 'hour') = 3
  and (select count(*) from shift_assignments a where a.id in (test.id('as1'), test.id('as2'), test.id('as3'))
         and assignment_state(a) = 'requested') = 3
  and (select count(*) from notifications where kind = 'crew_request_received' and subject_id = test.id('cr1')
         and profile_id in (test.id('SO'), test.id('SP'))) = 2);
-- P.24: plekken bijvragen (0101).
update crew_requests set state = 'assigned' where id = test.id('cr1');
select test.keep('n743l', add_crew_slots(test.id('L'), test.id('cr1'), jsonb_build_array(
    jsonb_build_object('shiftId', test.id('shC2'), 'roleId', test.id('rC'), 'count', 1))));
select test.keep('n743', add_crew_slots(test.id('P'), test.id('cr1'), jsonb_build_array(
    jsonb_build_object('shiftId', test.id('shC2'), 'roleId', test.id('rC'), 'count', 2))));
select test.ok('N743 plekken bijvragen: in dezelfde aanvraag, met de prijs, weer te beantwoorden, de leverancier hoort wie',
  test.got('n743l') ->> 'code' = 'not_allowed'
  and test.got('n743') ->> 'code' = 'ok' and test.got('n743') ->> 'slots' = '2'
  and (select count(*) from crew_request_slots where crew_request_id = test.id('cr1') and rate_cents = 3800) = 5
  and (select state from crew_requests where id = test.id('cr1')) = 'viewed'
  and (select count(*) from notifications where kind = 'crew_request_more' and subject_id = test.id('cr1')
         and detail_id = test.id('P') and profile_id in (test.id('SO'), test.id('SP'))) = 2
  and exists (select 1 from crew_request_mail_rows(array(select jsonb_array_elements_text(test.got('n743') -> 'notificationIds'))::uuid[]) r
               where r.kind = 'crew_request_more' and r.audience = 'supplier' and r.actor_name = person_name(test.id('P'))));
select test.ok('N744 plekken bijvragen kan niet in een andere aanvraag dan een open, en niet op een ander project',
  add_crew_slots(test.id('P'), test.id('cr1'), jsonb_build_array(
    jsonb_build_object('shiftId', test.id('shB'), 'roleId', test.id('rP4'), 'count', 1))) ->> 'code' = 'not_allowed'
  and add_crew_slots(test.id('P'), test.id('cr1'), '[]'::jsonb) ->> 'code' in ('invalid', 'not_allowed')
  and not has_function_privilege('authenticated', 'add_crew_slots(uuid, uuid, jsonb)', 'execute'));
delete from notifications where id::text in (select jsonb_array_elements_text(test.got('n743') -> 'notificationIds'));
delete from shift_assignments where crew_request_slot_id in (select id from crew_request_slots where crew_request_id = test.id('cr1')
                                                              and id not in (test.id('sl1'), test.id('sl2'), test.id('sl3')));
delete from crew_request_slots where crew_request_id = test.id('cr1') and id not in (test.id('sl1'), test.id('sl2'), test.id('sl3'));
update crew_requests set state = 'new' where id = test.id('cr1');
set role authenticated;
select test.as('P');
select test.ok('N462 het bedrijf leest de aanvraag, niet wie er op een plek staat',
  (select count(*) from crew_requests where id = test.id('cr1')) = 1 and (select count(*) from crew_request_slots) = 0
  and jsonb_array_length(crew_request_names(test.id('prK')) -> 'slots') = 3
  and crew_request_detail(test.id('cr1')) is null and crew_requests_for_supplier(test.id('S')) is null);
select test.ok('N784 de lijst met crew van een project geeft per plek het nummer mee, voor Terugsturen (0107)',
  (select bool_and(s ->> 'slotId' in (test.id('sl1')::text, test.id('sl2')::text, test.id('sl3')::text))
     from jsonb_array_elements(crew_request_names(test.id('prK')) -> 'slots') s));
select test.as('SP');
select test.keep('n463', view_crew_request(test.id('cr1')));
select test.ok('N463 openen zet de aanvraag op bekeken; de inbox zegt het zonder prijs',
  test.got('n463') ->> 'clientName' = 'A Licht'
  and (select crew_requests_for_supplier(test.id('S')) -> 0 ->> 'word') = 'viewed'
  and crew_requests_for_supplier(test.id('S'))::text not like '%cents%'
  and jsonb_array_length(crew_candidates(test.id('cr1'), array[test.id('sl1')])) = 3
  and (select bool_and((c ->> 'hasRole')::boolean) from jsonb_array_elements(crew_candidates(test.id('cr1'), array[test.id('sl1')])) c));
reset role;

-- Someone in service on a slot
select test.keep('n464', assign_crew_member(test.id('SP'), array[test.id('sl1')], test.id('cmSE'), null));
select test.ok('N464 iemand in dienst staat er meteen op; het bedrijf ziet zijn naam en hoort het',
  test.got('n464') ->> 'code' = 'ok'
  and (select assignment_state(a) = 'crew' from shift_assignments a where a.id = test.id('as1'))
  and (select count(*) from notifications where profile_id = test.id('SE') and kind = 'shift_planned') = 1
  and (select count(*) from notifications where kind = 'crew_request_names' and subject_id = test.id('cr1') and profile_id = test.id('P')) = 1
  and assign_crew_member(test.id('P'), array[test.id('sl2')], test.id('cmSE'), null) ->> 'code' = 'not_allowed');
set role authenticated;
select test.as('P');
select test.keep('n465', jsonb_build_object('kan', project_provisional(test.id('prK')), 'plan', project_planning(test.id('prK'))));
reset role;
select test.keep('n465c', choose_crew_name_as(test.id('P'), test.id('as1')));
set role authenticated;
select test.as('P');
select test.ok('N465 het bedrijf ziet de naam en of een certificaat ontbreekt, niets meer; de naam staat onder Kan tot het bedrijf hem kiest (U.9)',
  (select k ->> 'name' = 'SE Test' and k ->> 'kind' = 'crew' and k ->> 'supplierName' is not null
     from jsonb_array_elements(test.got('n465') -> 'kan' -> 'answers') k where k ->> 'assignmentId' = test.id('as1')::text)
  and not exists (select 1 from jsonb_array_elements(test.got('n465') -> 'plan' -> 'shifts') s, jsonb_array_elements(s -> 'people') p
                   where p ->> 'id' = test.id('as1')::text)
  and test.got('n465c') ->> 'code' = 'ok' and
  (select s ->> 'name' = 'SE Test' and (s ->> 'missing')::boolean = false
     from jsonb_array_elements(crew_request_names(test.id('prK')) -> 'slots') s where s ->> 'assignmentId' = test.id('as1')::text)
  and crew_request_names(test.id('prK'))::text not like '%cents%'
  and crew_request_names(test.id('prK'))::text not like '%employee%'
  and crew_request_names(test.id('prK'))::text not like '%booking%'
  and (select p ->> 'name' = 'SE Test' and p -> 'clash' = 'null'::jsonb
         from jsonb_array_elements(project_planning(test.id('prK')) -> 'shifts') s, jsonb_array_elements(s -> 'people') p
        where p ->> 'id' = test.id('as1')::text));
select test.as('SE');
select test.ok('N466 het crewlid ziet zijn eigen shift in zijn agenda, niet de aanvraag',
  (select count(*) from jsonb_array_elements(my_shifts(current_date, current_date + 60)) x where x ->> 'id' = test.id('as1')::text) = 1
  and (select count(*) from crew_requests) = 0 and crew_list(test.id('S')) is null);
reset role;

-- A zzp'er gets a job of his own under the request
set role authenticated;
select test.as('SP');
select test.keep('n467', to_jsonb(save_booking_draft(test.id('prK'), null, test.id('cSZ2'), null, null, array[test.id('rC')],
  current_date + 40, current_date + 41, null, null, null, '{"rate_cents": 3000, "rate_unit": "hour"}', null,
  null, 'own', null, test.id('cr1'))));
reset role;
select test.put('bZ', (test.got('n467') ->> 'booking_id')::uuid);
select test.ok('N467 de leverancier maakt een klus onder de aanvraag, met zijn eigen rol op het project',
  test.got('n467') ->> 'code' = 'ok'
  and (select hiring_org_id = test.id('S') and chain_kind = 'subcontract' and crew_request_id = test.id('cr1') and supervision = 'own'
         from bookings where id = test.id('bZ'))
  and (select pr.hiring_org_id = test.id('S') and pr.work_role_id = test.id('wrS')
         from booking_roles br join project_roles pr on pr.id = br.project_role_id where br.booking_id = test.id('bZ')));
-- A draft holds no slots (0085): the slots go on the job in the same call that sends it.
select test.keep('n468', assign_crew_member(test.id('SP'), array[test.id('sl2'), test.id('sl3')], test.id('cmZ2'), test.id('bZ')));
select test.ok('N468 een klus in concept houdt geen plekken: de zzp''er staat er pas op als de klus verstuurd wordt',
  test.got('n468') ->> 'code' = 'booking_mismatch'
  and not exists (select 1 from crew_request_slots where booking_id = test.id('bZ'))
  and (select count(*) from shift_assignments where id in (test.id('as2'), test.id('as3')) and state = 'requested') = 2
  and assign_crew_member(test.id('SP'), array[test.id('sl1')], test.id('cmZ2'), null) ->> 'code' = 'booking_mismatch');
select test.keep('n469x', to_jsonb(send_booking_invite(test.id('SP'), test.id('bZ'), 'hash-bz0')));
select test.keep('n469', to_jsonb(create_sub_booking(test.id('SP'), test.id('bZ'), 'hash-bz', array[test.id('sl2'), test.id('sl3')], test.id('cmZ2'))));
select test.ok('N469 versturen alleen via create-sub-booking, met de plekken: bij het bedrijf nog aangevraagd, zonder naam',
  test.got('n469x') ->> 'code' = 'not_found' and test.got('n469') ->> 'code' = 'ok'
  and (select state = 'sent' from bookings where id = test.id('bZ'))
  and (select count(*) from crew_request_slots where booking_id = test.id('bZ') and worker_state = 'pending') = 2
  and (select count(*) from shift_assignments where id in (test.id('as2'), test.id('as3')) and state = 'requested') = 2
  and crew_assignment_name(test.id('sl2')) is null);
select test.keep('n470', answer_crew_job_shifts(test.id('Z2'), test.id('bZ'), array[test.id('shC1')], array[test.id('shC2')]));
select test.ok('N470 de zzp''er zegt per shift ja of nee; wat hij niet nam komt open bij de leverancier, zonder melding zolang de klus verstuurd is',
  answer_crew_job_shifts(test.id('Z1'), test.id('bZ'), array[test.id('shC1')], null) ->> 'code' = 'not_allowed'
  and test.got('n470') ->> 'code' = 'ok'
  and (select state = 'open' and last_booking_id = test.id('bZ') from crew_request_slots where id = test.id('sl3'))
  and (select state = 'requested' from shift_assignments where id = test.id('as3'))
  and (select count(*) from notifications where kind in ('shift_times_declined', 'crew_job_shifts_declined') and subject_id = test.id('bZ')) = 0);
update bookings set state = 'accepted', responded_at = now(), terms_confirmed_at = now() where id = test.id('bZ');
select test.ok('N471 na het accepteren ziet het bedrijf zijn naam, als crew van een leverancier',
  (select assignment_state(a) = 'crew' from shift_assignments a where a.id = test.id('as2'))
  and crew_assignment_name(test.id('sl2')) = 'Z2 Test'
  and (select count(*) from notifications where kind = 'crew_request_new_name' and subject_id = test.id('cr1') and profile_id = test.id('P')) = 1);
set role authenticated;
select test.as('P');
select test.ok('N472 het bedrijf leest de klus van de zzp''er niet',
  (select count(*) from bookings where id = test.id('bZ')) = 0
  and (select s ->> 'name' from jsonb_array_elements(crew_request_names(test.id('prK')) -> 'slots') s
        where s ->> 'assignmentId' = test.id('as2')::text) = 'Z2 Test');
select test.as('Z2');
select test.ok('N473 de zzp''er ziet zijn shifts bij zijn klus',
  jsonb_array_length(crew_job_shifts(test.id('bZ'))) = 1
  and (select count(*) from jsonb_array_elements(my_shifts(current_date, current_date + 60)) x where x ->> 'id' = test.id('as2')::text) = 1);
select test.as('SP');
select test.ok('N474 beschikbaarheid: ingezet bij jou, zonder reden of uren',
  (select count(*) from crew_availability(test.id('S'), current_date + 40, current_date + 40)
    where answer = 'deployed' and request_id = test.id('cr1')) = 2
  and (select answer from crew_availability(test.id('S'), current_date + 41, current_date + 41) where crew_member_id = test.id('cmZ2')) <> 'deployed'
  and (select answer from crew_availability(test.id('S'), current_date + 41, current_date + 41) where crew_member_id = test.id('cmSM')) = 'unknown'
  and jsonb_array_length(crew_member_detail(test.id('cmZ2')) -> 'deployments') = 1);
select test.as('P');
select test.ok('N475 het bedrijf leest geen beschikbaarheid en geen crewlid van de leverancier',
  (select count(*) from crew_availability(test.id('S'), current_date + 40, current_date + 41)) = 0
  and crew_member_detail(test.id('cmZ2')) is null and crew_candidates(test.id('cr1'), array[test.id('sl1')]) is null);
reset role;

-- A changed shift
select test.keep('n476', save_shift(test.id('P'), test.id('prK'), test.id('shC1'), current_date + 40, 'Opbouw', '09:00', '17:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rC'), 'count', 3))));
select test.ok('N476 een gewijzigde shift: wijziging bij de leverancier, die het een keer hoort',
  test.got('n476') ->> 'code' = 'ok'
  and (select count(*) from shift_assignments where id in (test.id('as1'), test.id('as2')) and state = 'crew_change') = 2
  and (select count(*) from notifications where kind = 'crew_request_shift_changed' and subject_id = test.id('cr1') and profile_id = test.id('SP')) = 1
  and (select crew_requests_for_supplier(test.id('S')) -> 0 ->> 'changed' from (select test.as('SP')) x)::boolean);
select test.keep('n477', respond_to_crew_shift_change(test.id('SP'), test.id('cr1'), test.id('shC1')));
select test.ok('N477 akkoord: iemand in dienst krijgt de tijden, de zzp''er een voorstel, het bedrijf weer crew',
  test.got('n477') ->> 'code' = 'ok'
  and (select count(*) from notifications where profile_id = test.id('SE') and kind = 'shift_changed') = 1
  and (select count(*) from notifications where profile_id = test.id('Z2') and kind = 'shift_change_proposed' and subject_id = test.id('bZ')) = 1
  and (select worker_state = 'awaiting_times' from crew_request_slots where id = test.id('sl2'))
  and (select count(*) from shift_assignments where id in (test.id('as1'), test.id('as2')) and state = 'crew') = 2
  and respond_to_crew_shift_change(test.id('SP'), test.id('cr1'), test.id('shC1')) ->> 'code' = 'wrong_state');
select test.keep('n478', answer_crew_job_shifts(test.id('Z2'), test.id('bZ'), array[test.id('shC1')], null));
select test.ok('N478 de zzp''er geeft akkoord op de nieuwe tijden',
  test.got('n478') ->> 'code' = 'ok'
  and (select worker_state = 'accepted' from crew_request_slots where id = test.id('sl2')));

-- Signing off and a replacement
select test.keep('n479', sign_off(test.id('SE'), array[test.id('as1')]));
select test.ok('N479 een crewlid meldt zich af: de leverancier hoort wie, het bedrijf zonder naam',
  test.got('n479') ->> 'code' = 'ok'
  and (select state = 'signed_off' from shift_assignments where id = test.id('as1'))
  and (select count(*) from notifications where kind = 'shift_signed_off' and subject_id = test.id('cr1') and detail_id = test.id('sl1')
         and profile_id = test.id('SP')) = 1
  and (select count(*) from notifications where kind = 'shift_signed_off_crew' and subject_id = test.id('prK') and profile_id = test.id('P')) = 1
  and (select count(*) from notifications where kind = 'shift_signed_off' and subject_id = test.id('prK')) = 0);
select test.keep('n480', assign_crew_member(test.id('SP'), array[test.id('sl1')], test.id('cmSM'), null));
select test.ok('N480 de leverancier kiest de vervanger: het bedrijf ziet de nieuwe naam',
  test.got('n480') ->> 'code' = 'ok'
  and (select state = 'crew' and signed_off_at is null from shift_assignments where id = test.id('as1'))
  and crew_assignment_name(test.id('sl1')) = 'SM Test'
  and (select count(*) from notifications where profile_id = test.id('SE') and kind = 'shift_removed') = 1);

-- Niet te leveren and afwijzen
select test.ok('N481 afwijzen kan niet als er iemand op staat',
  decline_crew_request(test.id('SP'), test.id('cr1'), null) ->> 'code' = 'not_empty');
select test.keep('n482', decline_crew_slots(test.id('SP'), test.id('cr1'), null, 'Geen mensen meer'));
select test.ok('N482 de rest niet leveren: de plek komt open bij het bedrijf, met een melding',
  test.got('n482') ->> 'code' = 'ok' and test.got('n482') ->> 'declined' = '1'
  and (select state = 'unavailable' from crew_request_slots where id = test.id('sl3'))
  and not exists (select 1 from shift_assignments where id = test.id('as3'))
  and (select count(*) from notifications where kind = 'crew_request_unfilled' and subject_id = test.id('cr1') and profile_id = test.id('P')) = 1
  and (select state = 'assigned' from crew_requests where id = test.id('cr1')));

-- Withdrawing at the company
select test.ok('N483 een projectleider trekt geen plek in',
  withdraw_crew_slot(test.id('L'), test.id('as1')) ->> 'code' = 'not_allowed');
select test.keep('n484', withdraw_crew_slot(test.id('P'), test.id('as1')));
select test.ok('N484 plek intrekken: iemand in dienst gaat er vanzelf af, de leverancier hoort het, de plek is open',
  test.got('n484') ->> 'code' = 'ok'
  and not exists (select 1 from shift_assignments where id = test.id('as1'))
  and (select state = 'withdrawn' and org_member_id is null from crew_request_slots where id = test.id('sl1'))
  and (select count(*) from notifications where profile_id = test.id('SM') and kind = 'shift_removed') = 1
  and (select count(*) from notifications where kind = 'crew_request_slot_cancelled' and subject_id = test.id('cr1') and profile_id = test.id('SP')) = 1);
select withdraw_crew_slot(test.id('P'), test.id('as2'));
select test.ok('N485 een ingetrokken plek met een zzp''er: zijn klus loopt door, de leverancier haalt de shift eraf',
  (select state = 'withdrawn' and booking_id = test.id('bZ') from crew_request_slots where id = test.id('sl2'))
  and (select state = 'accepted' from bookings where id = test.id('bZ'))
  and unassign_crew_slot(test.id('SP'), array[test.id('sl2')]) ->> 'code' = 'last_shift'
  and (select state = 'cancelled' from crew_requests where id = test.id('cr1')) is false);

-- A whole request withdrawn, and one declined
select test.keep('n486r', request_crew(test.id('O'), test.id('sc'), jsonb_build_array(
    jsonb_build_object('shiftId', test.id('shC2'), 'roleId', test.id('rC'), 'count', 2)), null));
select test.put('cr2', (test.got('n486r') ->> 'requestId')::uuid);
select test.keep('n486', withdraw_crew_request(test.id('P'), test.id('cr2')));
select test.ok('N486 aanvraag intrekken: alle plekken open, bij de leverancier ingetrokken',
  test.got('n486') ->> 'code' = 'ok'
  and (select state = 'cancelled' and cancelled_by = test.id('P') from crew_requests where id = test.id('cr2'))
  and not exists (select 1 from shift_assignments a join crew_request_slots s on s.id = a.crew_request_slot_id where s.crew_request_id = test.id('cr2'))
  and (select count(*) from notifications where kind = 'crew_request_cancelled' and subject_id = test.id('cr2') and profile_id = test.id('SO')) = 1
  and assign_crew_member(test.id('SP'), array(select id from crew_request_slots where crew_request_id = test.id('cr2') limit 1),
                         test.id('cmSM'), null) ->> 'code' = 'wrong_state');
select test.put('cr3', (request_crew(test.id('P'), test.id('sc'), jsonb_build_array(
    jsonb_build_object('shiftId', test.id('shC2'), 'roleId', test.id('rC'), 'count', 1)), null) ->> 'requestId')::uuid);
select test.keep('n487', decline_crew_request(test.id('SP'), test.id('cr3'), 'Volgeboekt'));
select test.ok('N487 de leverancier wijst een lege aanvraag af: de plekken komen open bij het bedrijf',
  test.got('n487') ->> 'code' = 'ok'
  and (select state = 'declined' from crew_requests where id = test.id('cr3'))
  and not exists (select 1 from shift_assignments a join crew_request_slots s on s.id = a.crew_request_slot_id where s.crew_request_id = test.id('cr3'))
  and (select count(*) from notifications where kind = 'crew_request_declined' and subject_id = test.id('cr3') and profile_id = test.id('P')) = 1);

-- Crew leveren uit, and after cancelling
update organizations set can_supply_crew = false where id = test.id('S');
select test.ok('N488 met Crew leveren uit: geen aanvraag, niet toevoegen, niet toewijzen',
  request_crew(test.id('P'), test.id('sc'), jsonb_build_array(jsonb_build_object('shiftId', test.id('shC2'), 'roleId', test.id('rC'), 'count', 1)), null) ->> 'code' = 'supplier_closed'
  and add_crew_member(test.id('SP'), test.id('S'), null, test.id('cSZ2'), null) ->> 'code' = 'closed'
  and set_crew_member_roles(test.id('SP'), test.id('cmSM'), array[test.id('wrS')], null) ->> 'code' = 'closed');
update organizations set can_supply_crew = true where id = test.id('S');
update org_entitlements set is_active = false where org_id = test.id('A');
select test.ok('N489 na opzeggen vraagt het bedrijf geen crew en maakt het geen afspraak',
  request_crew(test.id('P'), test.id('sc'), jsonb_build_array(jsonb_build_object('shiftId', test.id('shC2'), 'roleId', test.id('rC'), 'count', 1)), null) ->> 'code' = 'closed'
  and propose_crew_agreement(test.id('P'), test.id('sc'), null, test.id('ag2'), current_date + 200, current_date + 300,
        jsonb_build_array(jsonb_build_object('workRoleId', test.id('wrP4'), 'rateCents', 1, 'rateUnit', 'hour')), null, null) ->> 'code' = 'closed');
update org_entitlements set is_active = true where org_id = test.id('A');

-- A removed shift (remove_shift keeps the row)
select test.put('shC3', (save_shift(test.id('P'), test.id('prK'), null, current_date + 42, 'Afbouw', '08:00', '12:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rC'), 'count', 1))) ->> 'shiftId')::uuid);
select test.put('cr4', (request_crew(test.id('P'), test.id('sc'), jsonb_build_array(
    jsonb_build_object('shiftId', test.id('shC3'), 'roleId', test.id('rC'), 'count', 1)), null) ->> 'requestId')::uuid);
select test.put('sl4', id) from crew_request_slots where crew_request_id = test.id('cr4');
select assign_crew_member(test.id('SP'), array[test.id('sl4')], test.id('cmSM'), null);
select test.keep('n496', remove_shift(test.id('P'), test.id('shC3')));
select test.ok('N496 een verwijderde shift: de plek is ingetrokken, het crewlid en de leverancier horen het',
  test.got('n496') ->> 'code' = 'ok'
  and (select state = 'withdrawn' from crew_request_slots where id = test.id('sl4'))
  and (select state = 'cancelled' from crew_requests where id = test.id('cr4'))
  and (select assignment_state(a) = 'removed' from shift_assignments a where a.crew_request_slot_id = test.id('sl4'))
  and (select count(*) from notifications where kind = 'shift_removed' and subject_table = 'shifts' and subject_id = test.id('shC3')
         and profile_id = test.id('SM')) = 1
  and (select count(*) from notifications where kind = 'crew_request_slot_cancelled' and subject_id = test.id('cr4')
         and detail_id = test.id('shC3') and profile_id = test.id('SP')) = 1);
insert into project_leads (project_id, profile_id) values (test.id('prK'), test.id('L')) on conflict do nothing;
set role authenticated;
select test.as('L');
select test.ok('N497 een projectleider ziet de namen in Team, geen aanvraag, plek of prijs',
  crew_request_names(test.id('prK')) is not null
  and (select count(*) from crew_requests) = 0 and (select count(*) from crew_request_slots) = 0
  and crew_request_names(test.id('prK'))::text not like '%cents%');
reset role;

-- Roles, removing, ending
select test.keep('n490', set_crew_member_roles(test.id('SP'), test.id('cmZ2'), array[test.id('wrS')], array['Rigger']));
select test.ok('N490 rollen kiezen, ook een nieuwe rol met alleen een naam',
  test.got('n490') ->> 'code' = 'ok'
  and (select count(*) from crew_member_roles where crew_member_id = test.id('cmZ2')) = 2
  and exists (select 1 from work_roles where org_id = test.id('S') and name = 'Rigger'));
select test.ok('N491 een planner trekt geen toegang in, de eigenaar bij een crewlid wel',
  remove_crew_member(test.id('SP'), test.id('cmSE'), true) ->> 'code' = 'not_allowed'
  and remove_crew_member(test.id('SO'), test.id('cmSE'), true) ->> 'code' = 'ok');
select test.ok('N492 uit de crew en zonder toegang',
  (select removed_at is not null from crew_members where id = test.id('cmSE'))
  and (select not is_active from org_members where id = test.id('mSE')));
update connections set state = 'ended', ended_at = now(), ended_by_side = 'worker' where id = test.id('cSZ2');
select test.ok('N493 een beeindigde relatie met de zzp''er haalt hem uit de crew; zijn klus blijft',
  (select removed_at is not null from crew_members where id = test.id('cmZ2'))
  and (select state = 'accepted' from bookings where id = test.id('bZ')));
select test.keep('n494', end_crew_agreement(test.id('SO'), test.id('ag2'), current_date + 150));
select test.ok('N494 een afspraak beeindigen vanaf een datum: het bedrijf hoort het, de prijs geldt tot de dag ervoor',
  test.got('n494') ->> 'code' = 'ok'
  and (crew_agreement_on(test.id('sc'), current_date + 149)).id = test.id('ag2')
  and (crew_agreement_on(test.id('sc'), current_date + 150)).id is null
  and (select count(*) from notifications where kind = 'supplier_ending' and subject_id = test.id('ag2') and profile_id = test.id('P')) = 1);
select test.keep('n495', end_supplier_connection(test.id('SO'), test.id('sc')));
select test.ok('N495 de relatie beeindigen: daarna kan er niets nieuws, wat er was blijft',
  test.got('n495') ->> 'code' = 'ok'
  and request_crew(test.id('P'), test.id('sc'), jsonb_build_array(jsonb_build_object('shiftId', test.id('shC2'), 'roleId', test.id('rC'), 'count', 1)), null) ->> 'code' = 'not_active'
  and propose_crew_agreement(test.id('P'), test.id('sc'), null, null, current_date + 500, current_date + 600,
        jsonb_build_array(jsonb_build_object('workRoleId', test.id('wrP4'), 'rateCents', 1, 'rateUnit', 'hour')), null, null) ->> 'code' = 'not_active'
  and exists (select 1 from crew_requests where id = test.id('cr1')));

-- P.4 wat Planning aan de rest knoopt (0072)
reset role;
select test.ok('N500 de groepen: Planning en Berichten per soort; een leverancier hoort dezelfde soort in Crew leveren',
  notification_group('shift_planned') = 'planning' and notification_group('supplier_confirmed') = 'planning'
  and notification_group('crew_request_received') = 'planning' and notification_group('review_ask') = 'planning'
  and notification_group('chat_new') = 'messages' and notification_group('message_new') = 'messages'
  and notification_group('inquiry_answered') = 'inquiry' and notification_group('job_sent') = 'booking'
  and not exists (select 1 from notifications n where n.kind = 'crew_request_received' and notification_group_of(n) <> 'crew')
  and not exists (select 1 from notifications n where n.kind = 'crew_request_names' and notification_group_of(n) <> 'planning')
  and exists (select 1 from notifications n join supplier_connections sc on sc.id = n.subject_id
               where n.kind = 'supplier_accepted' and n.org_id = sc.hiring_org_id and notification_group_of(n) = 'planning')
  and exists (select 1 from notifications n join supplier_connections sc on sc.id = n.subject_id
               where n.kind = 'supplier_added' and n.org_id = sc.supplier_org_id and notification_group_of(n) = 'crew'));

-- Every notification of Planning, read by the person it is for.
create table test.n501 as select n.id, n.kind, n.subject_table, null::jsonb as item from notifications n
 where notification_group(n.kind) in ('planning', 'messages');
do $$
declare
  r notifications;
begin
  for r in select n.* from notifications n join test.n501 x on x.id = n.id loop
    perform set_config('request.jwt.claim.sub', r.profile_id::text, true);
    update test.n501 set item = notification_item(r) where id = r.id;
  end loop;
  perform set_config('request.jwt.claim.sub', '', true);
end $$;
-- A shift that went with a shorter period is gone, and so is what its notification could show (as in 0064).
delete from test.n501 x where x.subject_table = 'shifts' and not exists (select 1 from notifications n join shifts s on s.id = n.subject_id where n.id = x.id);
select test.ok('N501 elke melding van Planning is te lezen voor wie hij is, met de woorden die de zin vraagt en een plek om heen te gaan',
  (select count(*) from test.n501) > 60
  and not exists (select 1 from test.n501 where not (item ->> 'ok')::boolean or item -> 'target' = '{}'::jsonb)
  and not exists (select 1 from test.n501 where kind like 'shift\_%' and kind not in ('shift_proposal', 'shift_proposal_to_worker',
                    'shift_proposal_accepted', 'shift_proposal_declined', 'shift_added', 'shift_times_declined')
                    and not (item -> 'vars' ? 'projectName'))
  and not exists (select 1 from test.n501 where kind in ('shift_removed', 'shift_changed', 'shift_change_proposed', 'crew_request_shift_changed')
                    and not (item -> 'vars' ?& array['date', 'start', 'end']))
  and not exists (select 1 from test.n501 where kind in ('shift_signed_off', 'shift_signed_off_crew') and not (item -> 'vars' ? 'count'))
  and not exists (select 1 from test.n501 where kind like 'supplier\_%' and not (item -> 'vars' ? 'orgName'))
  and not exists (select 1 from test.n501 where kind = 'message_new' and not (item -> 'vars' ? 'name')));
select test.ok('N502 geen prijs, geen toeslag, geen uitkomst, geen keuze uit een terugblik en geen tekst van een bericht',
  not exists (select 1 from test.n501 x, jsonb_object_keys(x.item -> 'vars') k
               where k ~* 'price|rate|cents|surcharge|outcome|choice|note|body')
  and not exists (select 1 from test.n501 x join conversation_messages m on (x.item -> 'vars')::text like '%' || m.body || '%')
  and not exists (select 1 from test.n501 x join reviews rv on rv.note is not null and (x.item -> 'vars')::text like '%' || rv.note || '%'));
select test.ok('N503 een afmelding van crew noemt geen naam bij het bedrijf, wel bij de leverancier',
  not exists (select 1 from test.n501 where kind = 'shift_signed_off_crew' and item -> 'vars' ? 'name')
  and exists (select 1 from test.n501 where kind = 'shift_signed_off' and subject_table = 'crew_requests' and item -> 'vars' ? 'name'));
select test.ok('N504 de leverancier hoort een aanvraag op zijn eigen plek, het bedrijf namen op Team',
  exists (select 1 from test.n501 where kind = 'crew_request_received' and item -> 'target' ->> 'side' = 'supplier'
            and item -> 'target' ? 'crewRequestId' and item ->> 'group' = 'crew')
  and exists (select 1 from test.n501 where kind = 'crew_request_names' and item -> 'target' ->> 'tab' = 'team'));

set role authenticated;
select test.as('SP');
select test.keep('n505', my_mail_preferences());
select test.keep('n505b', to_jsonb(set_mail_preference('crew', false)));
select test.ok('N505 Crew leveren staat bij de voorkeuren van wie crew levert, en is uit te zetten',
  test.got('n505') ?& array['crew', 'planning', 'messages'] and test.got('n505') ->> 'crew' = 'true'
  and test.got('n505b') = 'true'::jsonb and my_mail_preferences() ->> 'crew' = 'false'
  and (select (i ->> 'group') from jsonb_array_elements(notification_feed(test.id('S'), null, false, 100) -> 'items') i
        where i ->> 'kind' = 'crew_request_received' limit 1) = 'crew');
reset role;
select test.ok('N506 en de mail van zo''n melding vraagt die groep',
  not mail_wanted('SP@test.nl', 'crew') and mail_wanted('SP@test.nl', 'planning'));

-- A supplier that gave names reads the chat of the project, as his own company.
select test.put('convK', id) from conversations where kind = 'project' and project_id = test.id('prK');
-- The request cr1 gave names; put a crewlid back on a slot so a name stands.
update crew_request_slots set state = 'member', org_member_id = test.id('mSE'), withdrawn_at = null
 where id = (select id from crew_request_slots where crew_request_id = test.id('cr1') order by id limit 1);
select test.keep('n507', post_conversation_message(test.id('P'), test.id('convK'), 'De poort gaat om zeven uur open'));
select test.ok('N507 een leverancier die namen gaf, leest de chat van het project mee en hoort een nieuw bericht in zijn eigen bedrijf',
  test.got('n507') ->> 'code' = 'ok'
  and test.id('SP') in (select project_chat_readers(test.id('prK')))
  and (select reader_group from project_chat_reader_groups(test.id('prK')) where profile_id = test.id('SP')) = 'suppliers'
  and exists (select 1 from notifications n where n.profile_id = test.id('SP') and n.kind = 'chat_new'
                and n.subject_id = test.id('convK') and n.org_id = test.id('S'))
  and test.id('SM') not in (select project_chat_readers(test.id('prK'))));
set role authenticated;
select test.as('SP');
select test.ok('N508 hij vindt de chat bij Berichten van zijn bedrijf; een buitenstaander niet',
  exists (select 1 from jsonb_array_elements(my_conversations(test.id('S'))) i where i ->> 'id' = test.id('convK')::text)
  and (select count(*) from conversation_messages where conversation_id = test.id('convK')) > 0);
select test.as('X');
select test.ok('N509 de buitenstaander leest de chat niet',
  not exists (select 1 from conversation_messages where conversation_id = test.id('convK'))
  and not exists (select 1 from jsonb_array_elements(coalesce(my_conversations(test.id('Xorg')), '[]')) i
                   where i ->> 'id' = test.id('convK')::text));
reset role;

-- Deleting an account takes the planning data of that person along.
insert into test.ids values ('DEL', gen_random_uuid());
insert into auth.users (id, email) values (test.id('DEL'), 'del@test.nl');
insert into profiles (id, first_name, last_name, email, show_reviews) values (test.id('DEL'), 'Del', 'Test', 'del@test.nl', true);
insert into org_members (org_id, profile_id, role) values (test.id('A'), test.id('DEL'), 'employee');
insert into member_rates (org_id, org_member_id, rate_cents, valid_from)
select test.id('A'), m.id, 2500, current_date from org_members m where m.profile_id = test.id('DEL');
insert into member_work_roles (org_id, org_member_id, work_role_id)
select test.id('A'), m.id, test.id('wrP4') from org_members m where m.profile_id = test.id('DEL');
insert into calendar_sources (profile_id, name, provider) values (test.id('DEL'), 'Prive', 'icloud');
update profiles set deletion_requested_at = now() - interval '31 days', deletion_due_at = current_date - 1 where id = test.id('DEL');
select test.keep('n510', delete_account_data(test.id('DEL')));
select test.ok('N510 een verwijderd account neemt zijn agenda''s, zijn tarief, zijn rollen en zijn gelezen tot mee, en deelt geen terugblik meer',
  not exists (select 1 from calendar_sources where profile_id = test.id('DEL'))
  and not exists (select 1 from member_rates r join org_members m on m.id = r.org_member_id where m.profile_id = test.id('DEL'))
  and not exists (select 1 from member_work_roles w join org_members m on m.id = w.org_member_id where m.profile_id = test.id('DEL'))
  and not exists (select 1 from conversation_reads where profile_id = test.id('DEL'))
  and not (select show_reviews from profiles where id = test.id('DEL')));

-- Signals: a change in the planning, on the channel of the company, empty.
delete from realtime.messages;
select test.keep('n511', save_shift(test.id('P'), test.id('prP4'), null, current_date + 31, 'Afbouw', '18:00', '22:00',
                                    jsonb_build_array(jsonb_build_object('roleId', test.id('rP4'), 'count', 1))));
select test.ok('N511 een nieuwe shift geeft een leeg signaal aan het kanaal van het bedrijf, een keer',
  test.got('n511') ->> 'code' = 'ok'
  and (select count(*) from realtime.messages where topic = 'org:' || test.id('A') and event = 'planning') = 1
  and not exists (select 1 from realtime.messages where payload <> '{}'::jsonb));
delete from realtime.messages;
update crew_requests set viewed_at = now() where id = test.id('cr1');
select test.ok('N512 een crewaanvraag die verandert, geeft een signaal aan beide bedrijven',
  exists (select 1 from realtime.messages where topic = 'org:' || test.id('A') and event = 'crew')
  and exists (select 1 from realtime.messages where topic = 'org:' || test.id('S') and event = 'crew'));

-- What the review of P.4 found: the job of a supplier with a zzp'er stays out of the functions of the company,
-- a slot can not be traced to a person by hand, and a concept shows nobody his shift yet.
set role authenticated;
select test.as('P');
select test.ok('N513 het bedrijf ziet de klus van de leverancier met zijn zzp''er niet in het project, bij buitenland of bij een uitvraag',
  not exists (select 1 from project_detail(test.id('prK')) d, jsonb_array_elements(d.people) x where x ->> 'booking_id' = test.id('bZ')::text)
  and coalesce(project_abroad(test.id('prK'))::text, '') not like '%' || test.id('bZ')::text || '%'
  and not exists (select 1 from jsonb_array_elements(inquiry_draft_context(test.id('A')) -> 'projects') pj,
                                jsonb_array_elements(pj -> 'roles') r
                   where (r ->> 'id')::uuid in (select id from project_roles where hiring_org_id = test.id('S'))));
select test.as('X');
select test.ok('N514 wie op een plek staat, is niet uit te rekenen met een zelfgemaakte rij',
  test.throws($$select assignment_profile(a) from (select (null::shift_assignments) a) x$$));
reset role;
select test.put('shAf', (test.got('n511') ->> 'shiftId')::uuid);
with x as (insert into bookings (project_id, hiring_org_id, worker_profile_id, worker_org_id, starts_on, ends_on, state)
           values (test.id('prP4'), test.id('A'), test.id('Z2'), test.id('Z2org'), current_date + 30, current_date + 30, 'draft')
           returning id)
select test.put('bDraft', id) from x;
insert into booking_roles (booking_id, project_role_id) values (test.id('bDraft'), test.id('rP4'));
select test.keep('n515', set_booking_shifts(test.id('P'), test.id('bDraft'), jsonb_build_array(
    jsonb_build_object('shiftId', test.id('shAf'), 'roleId', test.id('rP4')))));
set role authenticated;
select test.as('Z2');
select test.ok('N515 een concept laat de zzp''er zijn shift nog niet zien',
  test.got('n515') ->> 'code' = 'ok'
  and not exists (select 1 from shift_assignments where booking_id = test.id('bDraft'))
  and not exists (select 1 from shifts where id = test.id('shAf')));
reset role;
update bookings set state = 'sent', terms_set_id = (select terms_set_id from bookings where id = test.id('bP4')) where id = test.id('bDraft');
set role authenticated;
select test.as('Z2');
select test.ok('N516 is hij uitgenodigd, dan ziet hij zijn shift en zijn plek',
  exists (select 1 from shift_assignments where booking_id = test.id('bDraft'))
  and exists (select 1 from shifts where id = test.id('shAf')));
reset role;

-- 0073 (P.7): what a mail of Planning needs, read by the edge function with the service role.
select test.ok('N518 een weggehaalde shift: wie erop stond, met de naam en de dag',
  exists (select 1 from planning_mail_rows(array(select jsonb_array_elements_text(test.got('n335') -> 'notificationIds'))::uuid[]) r
           where r.kind = 'shift_removed' and r.shift_name = 'Show' and r.shift_day = current_date + 30));
select test.ok('N519 een melding buiten Planning geeft geen mail van Planning',
  not exists (select 1 from planning_mail_rows(array(select id from notifications where kind not like 'shift_%' limit 20))));
set role authenticated;
select test.as('O');
select test.ok('N520 de browser kan niet lezen wat een mail van Planning zegt',
  test.throws($$select * from planning_mail_rows(array[gen_random_uuid()])$$));
reset role;

-- 0074: de projectleider op locatie, per project.
set role authenticated;
select test.as('P');
select test.keep('n521', to_jsonb((select outcome from update_project(test.id('prP4'), 'Planning', current_date + 30, current_date + 32,
  p_contact => '{"name":"Mila de Groot","phone":"+31 6 1234 5678","email":"Mila@Podium.nl"}'))));
select test.ok('N521 de planner zet de projectleider op locatie, met telefoon en e-mail',
  test.got('n521') #>> '{}' = 'ok'
  and (select contact from project_detail(test.id('prP4'))) = '{"name":"Mila de Groot","phone":"+31 6 1234 5678","email":"mila@podium.nl"}');
select test.keep('n522', jsonb_build_array(
  (select outcome from update_project(test.id('prP4'), 'Planning', current_date + 30, current_date + 32, p_contact => '{"email":"geen adres"}')),
  (select outcome from update_project(test.id('prP4'), 'Planning', current_date + 30, current_date + 32, p_contact => '{"phone":"bel me"}'))));
select test.ok('N522 een e-mailadres of nummer dat niet klopt geeft invalid, en het contact blijft',
  test.got('n522') = '["invalid","invalid"]' and (select contact ->> 'name' from project_detail(test.id('prP4'))) = 'Mila de Groot');
select test.keep('n523', to_jsonb((select outcome from update_project(test.id('prP4'), 'Planning', current_date + 30, current_date + 32))));
select test.ok('N523 zonder contact blijft het contact zoals het is',
  test.got('n523') #>> '{}' = 'ok' and (select contact ->> 'phone' from project_detail(test.id('prP4'))) = '+31 6 1234 5678');
reset role;
select test.ok('N524 de zzp''er ziet het contact pas als hij de klus heeft geaccepteerd',
  (select job_view(b, null) -> 'contact' from bookings b where b.id = test.id('bDraft')) = 'null'::jsonb
  and (select job_view(jsonb_populate_record(b, '{"state":"accepted"}'), null) -> 'contact' ->> 'phone'
         from bookings b where b.id = test.id('bDraft')) = '+31 6 1234 5678');
set role authenticated;
select test.as('P');
select test.keep('n525', to_jsonb((select outcome from update_project(test.id('prP4'), 'Planning', current_date + 30, current_date + 32,
  p_contact => '{"name":"","phone":"","email":""}'))));
select test.ok('N525 lege velden halen het contact weg',
  test.got('n525') #>> '{}' = 'ok' and (select contact from project_detail(test.id('prP4'))) is null);

-- P.8 Eigen personeel (J6, migratie 0075)
reset role;
select test.put('wrS', gen_random_uuid());
insert into work_roles (id, org_id, name) values (test.id('wrS'), test.id('A'), 'Heftruckchauffeur');
insert into work_role_certificates (work_role_id, type_key) values (test.id('wrS'), 'forklift');
update org_members set role = 'employee', is_active = true where id = test.id('mE');
delete from profile_certificates where profile_id = test.id('E') and type_key = 'forklift';
delete from member_rates where org_member_id = test.id('mE');
set role authenticated;
select test.as('P');
insert into member_work_roles (org_id, org_member_id, work_role_id) values (test.id('A'), test.id('mE'), test.id('wrS'));
select test.ok('N526 de planner geeft een medewerker een rol; die staat in Eigen personeel',
  (select staff_overview(test.id('A')) -> 'members') @> jsonb_build_array(jsonb_build_object('id', test.id('mE'),
     'roles', jsonb_build_array(jsonb_build_object('id', test.id('wrS'), 'name', 'Heftruckchauffeur')))));
select test.ok('N527 de planner schrijft en leest geen uurtarief',
  test.throws($$insert into member_rates (org_id, org_member_id, rate_cents, valid_from) values (test.id('A'), test.id('mE'), 2500, current_date)$$));
select test.as('O');
insert into member_rates (org_id, org_member_id, rate_cents, valid_from) values (test.id('A'), test.id('mE'), 2500, current_date - 10);
insert into member_rates (org_id, org_member_id, rate_cents, valid_from) values (test.id('A'), test.id('mE'), 2800, current_date + 20);
select test.keep('n528', (select m from jsonb_array_elements(staff_overview(test.id('A')) -> 'members') m where m ->> 'id' = test.id('mE')::text));
select test.ok('N528 de eigenaar ziet het uurtarief van vandaag, en in het paneel ook het volgende',
  (test.got('n528') -> 'rate' ->> 'rateCents')::int = 2500 and test.got('n528') -> 'rate' ->> 'validFrom' = (current_date - 10)::text
  and (staff_member(test.id('mE')) -> 'rates') @> jsonb_build_array(jsonb_build_object('rateCents', 2800, 'validFrom', current_date + 20))
  and (staff_overview(test.id('A')) ->> 'isOwner')::boolean);
select test.as('P');
select test.keep('n529', (select m from jsonb_array_elements(staff_overview(test.id('A')) -> 'members') m where m ->> 'id' = test.id('mE')::text));
select test.ok('N529 de planner ziet nergens het uurtarief: niet in de lijst, niet in het paneel, niet in de tabel',
  test.got('n529') -> 'rate' = 'null'::jsonb and staff_member(test.id('mE')) -> 'rates' = 'null'::jsonb
  and (select count(*) from member_rates) = 0 and not (staff_overview(test.id('A')) ->> 'isOwner')::boolean);
select test.ok('N530 zonder delen ziet het bedrijf geen certificaten van de medewerker',
  test.got('n529') -> 'certificates' = '{"shared":false}' and staff_member(test.id('mE')) -> 'certificates' = 'null'::jsonb);
select test.ok('N531 alleen hij zelf zet het delen aan: de planner niet, en de kolom rechtstreeks ook niet',
  set_employer_passport_sharing(test.id('A'), true) = 'not_found'
  and test.throws($$update org_members set shares_passport = true where id = test.id('mE')$$));
select test.as('E');
select test.keep('n532', to_jsonb(set_employer_passport_sharing(test.id('A'), true)));
select test.ok('N532 de medewerker deelt zijn paspoort met zijn bedrijf',
  test.got('n532') #>> '{}' = 'ok' and my_employers() @> jsonb_build_array(jsonb_build_object('orgId', test.id('A'), 'shares', true)));
select test.as('P');
select test.keep('n533', (select m from jsonb_array_elements(staff_overview(test.id('A')) -> 'members') m where m ->> 'id' = test.id('mE')::text));
select test.ok('N533 daarna ziet de planner zijn certificaten, en dat er voor zijn rol een ontbreekt',
  test.got('n533') -> 'certificates' ->> 'shared' = 'true' and test.got('n533') -> 'certificates' ->> 'missing' = 'true'
  and staff_member(test.id('mE')) -> 'certificates' is not null and can_read_passport(test.id('E')));
select test.as('X');
select test.ok('N534 een ander bedrijf ziet niets, en leest zijn paspoort niet door het delen',
  staff_overview(test.id('A')) is null and staff_member(test.id('mE')) is null and not can_read_passport(test.id('E')));
select test.as('L');
select test.ok('N535 een projectleider ziet Eigen personeel niet', staff_overview(test.id('A')) is null and staff_member(test.id('mE')) is null);
reset role;
select test.keep('n536', to_jsonb(create_org_invite(test.id('O'), test.id('A'), 'nieuw.personeel@test.nl', 'employee', 'hash-staff-1', array[test.id('wrS')])));
set role authenticated;
select test.as('O');
select test.ok('N536 een uitnodiging met rollen staat onder Uitgenodigd, met de rol',
  test.got('n536') ->> 'code' = 'ok'
  and (staff_overview(test.id('A')) -> 'invitations') @> jsonb_build_array(jsonb_build_object('email', 'nieuw.personeel@test.nl',
        'roles', jsonb_build_array(jsonb_build_object('id', test.id('wrS'), 'name', 'Heftruckchauffeur')))));
reset role;
update org_members set role = 'planner' where id = test.id('mE');
select test.ok('N537 wie geen medewerker meer is, deelt niet meer: opnieuw medewerker begint weer uit',
  not (select shares_passport from org_members where id = test.id('mE')));
update org_members set role = 'employee' where id = test.id('mE');
set role authenticated;
select test.as('P');
select test.ok('N538 een planner of crewlid staat niet in Eigen personeel', not exists (
  select 1 from jsonb_array_elements(staff_overview(test.id('A')) -> 'members') m
   where m ->> 'profileId' in (test.id('P')::text, test.id('O')::text, test.id('L')::text)));
reset role;

-- ------------------------------------------------------------------ P.11 de uitvraag per shift (0080)
-- Project Vraag (prQ) of A with three shifts, and Eigen (prL) that project lead L made himself. Z1 (cA1, signed
-- agreement Bouwer) and Z2 (c14z2, no agreement) are asked. Everything goes through the functions.
reset role;
-- What a function made, kept by its key; when the function made nothing (the tegenproef), a key that matches
-- nothing, so the checks after it fail instead of stopping the test.
create function test.putq(k text, v uuid) returns uuid language sql security definer as
  $$ select test.put(k, coalesce(v, gen_random_uuid())) $$;
select test.as('P');
set role authenticated;
select test.put('prQ', create_project(test.id('A'), 'Vraag', current_date + 35, current_date + 37));
select test.put('rQ', add_project_role(test.id('prQ'), test.id('A'), test.id('wrP4')));
select test.put('prNoShift', create_project(test.id('A'), 'Zonder shifts', current_date + 35, current_date + 37));
select test.put('rNoShift', add_project_role(test.id('prNoShift'), test.id('A'), test.id('wrP4')));
select test.as('L');
select test.put('prL', create_project(test.id('A'), 'Eigen', current_date + 35, current_date + 36));
select test.put('rL', add_project_role(test.id('prL'), test.id('A'), test.id('wrP4')));
reset role;
select test.putq('shQ1', (save_shift(test.id('P'), test.id('prQ'), null, current_date + 35, 'Vroeg', '08:00', '17:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rQ'), 'count', 3))) ->> 'shiftId')::uuid);
select test.putq('shQ2', (save_shift(test.id('P'), test.id('prQ'), null, current_date + 36, 'Nacht', '18:00', '02:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rQ'), 'count', 1))) ->> 'shiftId')::uuid);
select test.putq('shQ3', (save_shift(test.id('P'), test.id('prQ'), null, current_date + 37, 'Afbouw', '08:00', '12:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rQ'), 'count', 1))) ->> 'shiftId')::uuid);
select test.putq('shQ9', (save_shift(test.id('P'), test.id('prQ'), null, current_date + 37, 'Weg', '13:00', '14:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rQ'), 'count', 1))) ->> 'shiftId')::uuid);
select test.keep('q9', remove_shift(test.id('P'), test.id('shQ9')));
select test.putq('shL1', (save_shift(test.id('L'), test.id('prL'), null, current_date + 35, 'Ochtend', '09:00', '12:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rL'), 'count', 1))) ->> 'shiftId')::uuid);

set role authenticated;
select test.as('P');
select test.keep('n562', inquiry_shift_context(test.id('prQ')));
select test.as('L');
select test.keep('n562l', jsonb_build_object('own', inquiry_shift_context(test.id('prL')), 'other', inquiry_shift_context(test.id('prQ'))));
reset role;
select test.ok('N562 wat te vragen is: per dag de shifts met per rol nodig, bezet en open, en de andere projecten met shifts',
  (select (d -> 'shifts' -> 0 -> 'needs' -> 0 ->> 'needed')::int = 3 and (d -> 'shifts' -> 0 -> 'needs' -> 0 ->> 'open')::int = 3
          and (d -> 'shifts' -> 0 -> 'needs' -> 0 ->> 'filled')::int = 0
     from jsonb_array_elements(test.got('n562') -> 'project' -> 'days') d where d ->> 'day' = (current_date + 35)::text)
  and jsonb_array_length(test.got('n562') -> 'project' -> 'days') = 3
  and not (test.got('n562')::text like '%' || test.id('shQ9')::text || '%')
  and exists (select 1 from jsonb_array_elements(test.got('n562') -> 'others') o where o ->> 'id' = test.id('prL')::text)
  and not exists (select 1 from jsonb_array_elements(test.got('n562') -> 'others') o
                   where o ->> 'id' in (test.id('prNoShift')::text, test.id('pr14')::text))
  and test.got('n562')::text not ilike '%rate%');
select test.ok('N563 de projectleider ziet zijn eigen project, met alleen zijn eigen projecten erbij, en niet dat van een ander',
  test.got('n562l') -> 'own' ->> 'project' is not null
  and not exists (select 1 from jsonb_array_elements(test.got('n562l') -> 'own' -> 'others') o where o ->> 'id' = test.id('prQ')::text)
  and test.got('n562l') -> 'other' = 'null'::jsonb
  and not exists (select 1 from jsonb_array_elements(test.got('n562l') -> 'own' -> 'people') x where x ->> 'hasAgreement' is not null));

create function test.qline(p_shift text, p_role text, p_count int) returns jsonb language sql stable as
  $$ select jsonb_build_object('shiftId', test.id(p_shift), 'roleId', test.id(p_role), 'slotCount', p_count) $$;
create function test.qday(p_day int, p_role text, p_count int) returns jsonb language sql stable as
  $$ select jsonb_build_object('roleId', test.id(p_role), 'day', current_date + p_day, 'slotCount', p_count) $$;
create function test.qsave(p_items jsonb) returns text language sql as
  $$ select code || coalesce(':' || field, '') from save_shift_inquiry_draft(test.id('A'), null, 'x', null, null, p_items, '{}') $$;
set role authenticated;
select test.as('P');
select test.putq('inqQ', (select inquiry_id from save_shift_inquiry_draft(test.id('A'), null, 'Vraag per shift', 'Kun je?', current_date + 5,
  jsonb_build_array(test.qline('shQ1', 'rQ', 2), test.qline('shQ2', 'rQ', 1), test.qline('shQ3', 'rQ', 1), test.qday(37, 'rQ', 1)),
  array[test.id('cA1'), test.id('c14z2')])));
select test.keep('n564', jsonb_build_object(
  'draft', inquiry_draft(test.id('inqQ')),
  'tooMany', test.qsave(jsonb_build_array(test.qline('shQ1', 'rQ', 4))),
  'roleNotNeeded', test.qsave(jsonb_build_array(test.qline('shQ1', 'rP4', 1))),
  'removed', test.qsave(jsonb_build_array(test.qline('shQ9', 'rQ', 1))),
  'otherProject', test.qsave(jsonb_build_array(jsonb_build_object('shiftId', test.id('shQ1'), 'roleId', test.id('rL'), 'slotCount', 1))),
  'dayOutside', test.qsave(jsonb_build_array(test.qday(38, 'rQ', 1))),
  'noShifts', test.qsave(jsonb_build_array(test.qday(35, 'rNoShift', 1))),
  'periodOnShifts', (select code || coalesce(':' || field, '') from save_inquiry_draft(test.id('A'), null, 'x', null, null,
                       jsonb_build_array(jsonb_build_object('roleId', test.id('rQ'), 'startsOn', current_date + 35, 'endsOn', current_date + 36)), '{}')),
  'periodOnShiftDraft', (select code from save_inquiry_draft(test.id('A'), test.id('inqQ'), 'x')),
  'periodContext', inquiry_draft_context(test.id('A'))));
reset role;
select test.ok('N564 een concept per shift: shift- en dagregels met hun aantal, en inquiry_draft geeft ze terug',
  (select per_shift and title = 'Vraag per shift' from inquiries where id = test.id('inqQ'))
  and (select count(*) from inquiry_items where inquiry_id = test.id('inqQ')) = 4
  and (select slot_count = 2 and places = 2 and starts_on = current_date + 35 and ends_on = starts_on
         from inquiry_items where inquiry_id = test.id('inqQ') and shift_id = test.id('shQ1'))
  and (select slot_count is null and places = 1 from inquiry_items where inquiry_id = test.id('inqQ') and shift_id is null)
  and (test.got('n564') -> 'draft' ->> 'perShift')::boolean
  and test.got('n564') -> 'draft' -> 'items' @> jsonb_build_array(jsonb_build_object('shiftId', test.id('shQ1'), 'slotCount', 2))
  and test.got('n564') -> 'draft' -> 'items' @> jsonb_build_array(jsonb_build_object('shiftId', null, 'slotCount', 1, 'day', current_date + 37))
  and jsonb_array_length(test.got('n564') -> 'draft' -> 'connections') = 2);
select test.ok('N565 meer dan open, een rol die de shift niet nodig heeft, een verwijderde shift, een dag buiten het project of een project zonder shifts kan niet',
  test.got('n564') ->> 'tooMany' = 'invalid_input:items' and test.got('n564') ->> 'roleNotNeeded' = 'invalid_input:items'
  and test.got('n564') ->> 'removed' = 'invalid_input:items' and test.got('n564') ->> 'otherProject' = 'invalid_input:items'
  and test.got('n564') ->> 'dayOutside' = 'invalid_input:items' and test.got('n564') ->> 'noShifts' = 'invalid_input:items');
select test.ok('N566 nooit gemengd: de uitvraag met periodes neemt geen project met shifts en geen concept per shift, en biedt ze niet aan',
  test.got('n564') ->> 'periodOnShifts' = 'invalid_input:items' and test.got('n564') ->> 'periodOnShiftDraft' = 'not_found'
  and not exists (select 1 from jsonb_array_elements(test.got('n564') -> 'periodContext' -> 'projects') p
                   where p ->> 'id' in (test.id('prQ')::text, test.id('prP4')::text, test.id('prL')::text))
  and exists (select 1 from jsonb_array_elements(test.got('n564') -> 'periodContext' -> 'projects') p
               where p ->> 'id' = test.id('prNoShift')::text));

set role authenticated;
select test.as('L');
select test.putq('inqL', (select inquiry_id from save_shift_inquiry_draft(test.id('A'), null, 'Eigen uitvraag', null, current_date + 5,
  jsonb_build_array(test.qline('shL1', 'rL', 1)), array[test.id('cA1'), test.id('c14z2')])));
select test.keep('n567', jsonb_build_object(
  'otherLine', test.qsave(jsonb_build_array(test.qline('shL1', 'rL', 1), test.qline('shQ1', 'rQ', 1))),
  'otherDraft', inquiry_draft(test.id('inqQ')),
  'ownDraft', inquiry_draft(test.id('inqL')),
  'editOther', (select code from save_shift_inquiry_draft(test.id('A'), test.id('inqQ'), 'x', null, null, jsonb_build_array(test.qline('shL1', 'rL', 1)))),
  'seesQ', (select count(*) from inquiries where id = test.id('inqQ')),
  'seesL', (select count(*) from inquiries where id = test.id('inqL'))));
reset role;
select test.ok('N567 de projectleider maakt een uitvraag vanuit zijn eigen project, maar zet er geen project van een ander bij en opent die van een ander niet',
  test.id('inqL') is not null and test.got('n567') ->> 'otherLine' = 'invalid_input:items'
  and test.got('n567') -> 'otherDraft' = 'null'::jsonb and test.got('n567') -> 'ownDraft' ->> 'id' = test.id('inqL')::text
  and test.got('n567') ->> 'editOther' = 'not_found'
  and (test.got('n567') ->> 'seesQ')::int = 0 and (test.got('n567') ->> 'seesL')::int = 1);

create function test.qtokens(p_actor text, p_inq text) returns jsonb language sql stable security definer as
  $$ select jsonb_object_agg(x, md5(x) || md5(x || 'q')) from jsonb_array_elements_text(inquiry_recipient_ids_as(test.id(p_actor), test.id(p_inq))) x $$;
select test.keep('n568', jsonb_build_object(
  'byLead', send_inquiry_as(test.id('L'), test.id('inqQ'), '{}'),
  'sent', send_inquiry_as(test.id('P'), test.id('inqQ'), test.qtokens('P', 'inqQ')),
  'lead', send_inquiry_as(test.id('L'), test.id('inqL'), test.qtokens('L', 'inqL'))));
select test.putq('rcQz1', (select id from inquiry_recipients where inquiry_id = test.id('inqQ') and connection_id = test.id('cA1')));
select test.putq('rcQz2', (select id from inquiry_recipients where inquiry_id = test.id('inqQ') and connection_id = test.id('c14z2')));
select test.putq('rcLz1', (select id from inquiry_recipients where inquiry_id = test.id('inqL') and connection_id = test.id('cA1')));
select test.putq('rcLz2', (select id from inquiry_recipients where inquiry_id = test.id('inqL') and connection_id = test.id('c14z2')));
select test.putq('itQ1', (select id from inquiry_items where inquiry_id = test.id('inqQ') and shift_id = test.id('shQ1')));
select test.putq('itQ2', (select id from inquiry_items where inquiry_id = test.id('inqQ') and shift_id = test.id('shQ2')));
select test.putq('itQ3', (select id from inquiry_items where inquiry_id = test.id('inqQ') and shift_id = test.id('shQ3')));
select test.putq('itQd', (select id from inquiry_items where inquiry_id = test.id('inqQ') and shift_id is null));
select test.putq('itL1', (select id from inquiry_items where inquiry_id = test.id('inqL')));
select test.ok('N568 versturen geeft per persoon de namen van zijn projecten en dat het per shift is; de projectleider verstuurt alleen zijn eigen',
  test.got('n568') -> 'byLead' ->> 'code' = 'not_found'
  and test.got('n568') -> 'sent' ->> 'code' = 'ok' and (test.got('n568') -> 'sent' ->> 'perShift')::boolean
  and jsonb_array_length(test.got('n568') -> 'sent' -> 'recipients') = 2
  and not exists (select 1 from jsonb_array_elements(test.got('n568') -> 'sent' -> 'recipients') x
                   where x -> 'projectNames' <> '["Vraag"]'::jsonb)
  and test.got('n568') -> 'lead' ->> 'code' = 'ok'
  and (select state = 'sent' from inquiries where id = test.id('inqL')));

set role authenticated;
select test.as('P');
select test.keep('n569', project_planning(test.id('prQ')));
reset role;
select test.ok('N569 een verstuurde regel is per plek gevraagd aan twee mensen, en de plek blijft open (U.9)',
  (select (n ->> 'asked')::int = 2 and (n ->> 'yes')::int = 0 and not n ? 'inquired' from jsonb_array_elements(test.got('n569') -> 'shifts') s, jsonb_array_elements(s -> 'needs') n
    where s ->> 'id' = test.id('shQ1')::text));

-- His own calendar is busy during the night shift.
insert into calendar_sources (id, profile_id, name) values (test.put('calZ1', gen_random_uuid()), test.id('Z1'), 'Prive agenda');
insert into calendar_busy_times (source_id, starts_at, ends_at)
values (test.id('calZ1'), ((current_date + 36) + time '20:00') at time zone 'Europe/Amsterdam',
        ((current_date + 36) + time '21:00') at time zone 'Europe/Amsterdam');
set role authenticated;
select test.as('Z1');
select test.keep('n570', my_inquiry(test.id('inqQ')));
reset role;
select test.keep('n570t', get_inquiry_by_token(md5(test.id('rcQz1')::text) || md5(test.id('rcQz1')::text || 'q'), test.id('Z1')));
select test.ok('N570 de zzp''er ziet de shift met zijn tijden, maar nooit hoeveel er nodig zijn, ook niet met de link',
  jsonb_array_length(test.got('n570') -> 'items') = 4 and (test.got('n570') ->> 'perShift')::boolean
  and not exists (select 1 from jsonb_array_elements(test.got('n570') -> 'items') x where x ? 'places' or x ? 'slotCount')
  and exists (select 1 from jsonb_array_elements(test.got('n570') -> 'items') x
               where x ->> 'shiftId' = test.id('shQ2')::text and x ->> 'shiftName' = 'Nacht' and x ? 'startsAt' and x ? 'endsAt')
  and test.got('n570t') ->> 'status' = 'mine'
  and not exists (select 1 from jsonb_array_elements(test.got('n570t') -> 'inquiry' -> 'items') x where x ? 'places' or x ? 'slotCount'));
select test.ok('N571 een botsing per shift: een blokkade op die dag, en zijn eigen agenda alleen op de tijd van de shift',
  (select (x -> 'agenda' ->> 'block')::boolean and x -> 'agenda' -> 'own' = 'null'::jsonb
     from jsonb_array_elements(test.got('n570') -> 'items') x where x ->> 'id' = test.id('itQ1')::text)
  and (select x -> 'agenda' ->> 'own' = 'Prive agenda'
         from jsonb_array_elements(test.got('n570') -> 'items') x where x ->> 'id' = test.id('itQ2')::text)
  and (select not (x -> 'agenda' ->> 'block')::boolean and x -> 'agenda' -> 'own' = 'null'::jsonb
         from jsonb_array_elements(test.got('n570') -> 'items') x where x ->> 'id' = test.id('itQd')::text));

create function test.qans(p_item text, p_answer text, p_extra jsonb default '{}') returns jsonb language sql stable as
  $$ select jsonb_build_object('itemId', test.id(p_item), 'answer', p_answer) || p_extra $$;
select test.keep('n572', jsonb_build_object(
  'twoTerms', respond_to_inquiry_as(test.id('Z1'), test.id('inqQ'), jsonb_build_array(
                test.qans('itQ1', 'yes', jsonb_build_object('agreementId', test.id('sa14'))),
                test.qans('itQd', 'yes', jsonb_build_object('terms', jsonb_build_object('rate_cents', 4123, 'rate_unit', 'hour'))))),
  'agreementAndNone', respond_to_inquiry_as(test.id('Z1'), test.id('inqQ'), jsonb_build_array(
                test.qans('itQ1', 'yes', jsonb_build_object('agreementId', test.id('sa14'))), test.qans('itQd', 'yes'))),
  'partly', respond_to_inquiry_as(test.id('Z1'), test.id('inqQ'), jsonb_build_array(
                test.qans('itQ1', 'partly', jsonb_build_object('days', jsonb_build_array(current_date + 35)))))));
select test.ok('N572 een project, een afspraak: twee afspraken of voorstellen in een antwoord kan niet, en er is niets bewaard',
  test.got('n572') -> 'twoTerms' ->> 'code' = 'invalid_input' and test.got('n572') -> 'twoTerms' ->> 'field' = 'terms'
  and test.got('n572') -> 'agreementAndNone' ->> 'field' = 'terms'
  and (select count(*) from inquiry_responses where recipient_id = test.id('rcQz1')) = 0
  and (select count(*) from terms_sets where rate_cents = 4123) = 0);
select test.ok('N573 Kan ik deels op een shift kan niet, ook niet via de functie',
  test.got('n572') -> 'partly' ->> 'code' = 'invalid_input' and test.got('n572') -> 'partly' ->> 'field' = 'answers'
  and (select count(*) from inquiry_responses where recipient_id = test.id('rcQz1')) = 0);

select test.keep('n574', jsonb_build_object(
  'z1', respond_to_inquiry_as(test.id('Z1'), test.id('inqQ'), jsonb_build_array(
          test.qans('itQ1', 'yes', jsonb_build_object('agreementId', test.id('sa14'), 'note', 'Graag')),
          test.qans('itQ3', 'yes', jsonb_build_object('agreementId', test.id('sa14'), 'note', 'Graag')),
          test.qans('itQd', 'yes', jsonb_build_object('agreementId', test.id('sa14'), 'note', 'Graag')),
          test.qans('itQ2', 'no'))),
  'z2', respond_to_inquiry_as(test.id('Z2'), test.id('inqQ'), jsonb_build_array(
          test.qans('itQ1', 'yes', jsonb_build_object('terms', jsonb_build_object('rate_cents', 3300, 'rate_unit', 'hour'))),
          test.qans('itQ2', 'yes', jsonb_build_object('terms', jsonb_build_object('rate_cents', 3300, 'rate_unit', 'hour'))))),
  'z1L', respond_to_inquiry_as(test.id('Z1'), test.id('inqL'), jsonb_build_array(
           test.qans('itL1', 'yes', jsonb_build_object('agreementId', test.id('sa14'))))),
  'z2L', respond_to_inquiry_as(test.id('Z2'), test.id('inqL'), jsonb_build_array(test.qans('itL1', 'yes')))));
select test.ok('N574 dezelfde afspraak op elke regel van een project gaat door; een nee telt niet mee',
  test.got('n574') -> 'z1' ->> 'code' = 'ok' and test.got('n574') -> 'z2' ->> 'code' = 'ok'
  and test.got('n574') -> 'z1L' ->> 'code' = 'ok' and test.got('n574') -> 'z2L' ->> 'code' = 'ok'
  and (select count(*) from inquiry_responses where recipient_id = test.id('rcQz1')) = 4
  and (select count(*) from inquiry_responses where recipient_id = test.id('rcQz2')) = 2);
select test.ok('N575 wie de uitvraag van de projectleider beheert hoort de antwoorden, en de projectleider niet die van een ander',
  (select count(*) from notifications where profile_id = test.id('L') and kind = 'inquiry_answered' and subject_id = test.id('inqL')) >= 1
  and (select count(*) from notifications where profile_id = test.id('L') and kind = 'inquiry_answered' and subject_id = test.id('inqQ')) = 0
  and (select count(*) from notifications where profile_id = test.id('P') and kind = 'inquiry_answered' and subject_id = test.id('inqL')) >= 1
  and test.got('n574') -> 'z1L' -> 'mailTo' ? 'l@test.nl');

-- A shift removed after sending: gone for him, and not to assign.
select test.keep('n576r', remove_shift(test.id('P'), test.id('shQ3')));
set role authenticated;
select test.as('Z1');
select test.keep('n576', my_inquiry(test.id('inqQ')));
reset role;
select test.keep('n576a', jsonb_build_object(
  'answer', respond_to_inquiry_as(test.id('Z1'), test.id('inqQ'), jsonb_build_array(
              test.qans('itQ3', 'yes', jsonb_build_object('agreementId', test.id('sa14'), 'note', 'Graag')))),
  'assign', assign_inquiry_shifts_as(test.id('P'), test.id('rcQz1'), test.id('prQ'), array[test.resp('itQ3', 'rcQz1')], 'assign')));
select test.ok('N576 een shift die na versturen vervalt, verdwijnt bij hem en is niet meer toe te wijzen',
  test.got('n576r') ->> 'code' = 'ok'
  and jsonb_array_length(test.got('n576') -> 'items') = 3
  and not exists (select 1 from jsonb_array_elements(test.got('n576') -> 'items') x where x ->> 'id' = test.id('itQ3')::text)
  and test.got('n576a') -> 'answer' ->> 'code' = 'invalid_input'
  and test.got('n576a') -> 'assign' ->> 'code' = 'conflict' and test.got('n576a') -> 'assign' ->> 'reason' = 'removed');

set role authenticated;
select test.as('P');
select test.keep('n577', jsonb_build_object('waiting', project_inquiries(test.id('prQ')),
                                            'answers', project_inquiry_answers(test.id('inqQ'), test.id('prQ')),
                                            'projects', inquiry_projects(test.id('inqQ'))));
select test.as('L');
select test.keep('n577l', jsonb_build_object('answers', project_inquiry_answers(test.id('inqQ'), test.id('prQ')),
                                             'detail', inquiry_detail(test.id('inqQ')), 'own', inquiry_detail(test.id('inqL')),
                                             'ownAnswers', project_inquiry_answers(test.id('inqL'), test.id('prL')),
                                             'projects', inquiry_projects(test.id('inqQ'))));
reset role;
select test.ok('N577 Wat op je wacht in Inhuur: de antwoorden die op een besluit wachten, zonder de vervallen shift',
  (select (x ->> 'waiting')::int = 4 and (x ->> 'lines')::int = 3
     from jsonb_array_elements(test.got('n577') -> 'waiting' -> 'sent') x where x ->> 'id' = test.id('inqQ')::text)
  and (test.got('n577') -> 'projects' -> 'projects' -> 0 ->> 'total')::int = 4
  and (test.got('n577') -> 'projects' -> 'projects' -> 0 ->> 'assigned')::int = 0);
select test.ok('N578 Bekijk antwoorden: per persoon zijn regels en zijn ene afspraak, en dat hij op dezelfde tijd ja zei op een ander project',
  jsonb_array_length(test.got('n577') -> 'answers' -> 'lines') = 3
  and (select p -> 'terms' ->> 'agreementName' = 'Bouwer' and p -> 'terms' ->> 'note' = 'Graag'
              and (select a ->> 'alsoProject' = 'Eigen' from jsonb_array_elements(p -> 'answers') a where a ->> 'itemId' = test.id('itQ1')::text)
              and (select a -> 'alsoProject' = 'null'::jsonb from jsonb_array_elements(p -> 'answers') a where a ->> 'itemId' = test.id('itQd')::text)
         from jsonb_array_elements(test.got('n577') -> 'answers' -> 'people') p where p ->> 'recipientId' = test.id('rcQz1')::text)
  and (select p -> 'terms' -> 'proposedTerms' ->> 'rate_cents' = '3300'
         from jsonb_array_elements(test.got('n577') -> 'answers' -> 'people') p where p ->> 'recipientId' = test.id('rcQz2')::text));
select test.ok('N579 de projectleider leest de antwoorden van zijn eigen uitvraag, niet die van een ander',
  test.got('n577l') -> 'answers' = 'null'::jsonb and test.got('n577l') -> 'detail' = 'null'::jsonb
  and test.got('n577l') -> 'projects' = 'null'::jsonb
  and test.got('n577l') -> 'own' ->> 'id' = test.id('inqL')::text
  and jsonb_array_length(test.got('n577l') -> 'ownAnswers' -> 'people') = 2);

-- Toewijzen within the term: an accepted job with his shift accepted, the rest of his yes on this project free.
select test.keep('n580', jsonb_build_object(
  'byLead', assign_inquiry_shifts_as(test.id('L'), test.id('rcQz1'), test.id('prQ'), array[test.resp('itQ1', 'rcQz1')], 'assign'),
  'otherProject', assign_inquiry_shifts_as(test.id('P'), test.id('rcQz1'), test.id('prL'), array[test.resp('itQ1', 'rcQz1')], 'assign'),
  'assign', assign_inquiry_shifts_as(test.id('P'), test.id('rcQz1'), test.id('prQ'), array[test.resp('itQ1', 'rcQz1')], 'assign')));
select test.putq('bQz1', (test.got('n580') -> 'assign' ->> 'bookingId')::uuid);
select test.ok('N580 toewijzen binnen de termijn: een geaccepteerde klus met zijn shift geaccepteerd, uit zijn vaste afspraak',
  test.got('n580') -> 'byLead' ->> 'code' = 'not_found' and test.got('n580') -> 'otherProject' ->> 'code' = 'not_found'
  and test.got('n580') -> 'assign' ->> 'result' = 'accepted'
  and (select state = 'accepted' and origin = 'inquiry' and starts_on = current_date + 35 and ends_on = current_date + 35
              and standing_agreement_id = test.id('sa14') and terms_set_id is not null
         from bookings where id = test.id('bQz1'))
  and (select assignment_state(a) = 'accepted' and a.state = 'accepted' from shift_assignments a
        where a.booking_id = test.id('bQz1') and a.shift_id = test.id('shQ1'))
  and (select count(*) from notifications where kind = 'inquiry_assigned' and subject_id = test.id('bQz1')) = 1
  and test.got('n580') -> 'assign' -> 'shifts' @> jsonb_build_array(jsonb_build_object('name', 'Vroeg', 'start', '08:00', 'end', '17:00', 'nextDay', false))
  and test.got('n580') -> 'assign' ->> 'email' = 'z1@test.nl' and test.got('n580') -> 'assign' ->> 'projectName' = 'Vraag');
select test.ok('N581 zijn andere ja op dit project krijgt meteen Dit keer niet, zonder eigen melding',
  (test.got('n580') -> 'assign' ->> 'notThisTime')::int = 2
  and (select outcome = 'not_this_time' from inquiry_responses where id = test.resp('itQd', 'rcQz1'))
  and (select outcome = 'not_this_time' from inquiry_responses where id = test.resp('itQ3', 'rcQz1'))
  and (select outcome is null from inquiry_responses where id = test.resp('itQ2', 'rcQz1'))
  and (select outcome is null from inquiry_responses where id = test.resp('itL1', 'rcLz1'))
  and (select count(*) from notifications where kind = 'inquiry_not_this_time' and subject_id = test.id('inqQ')) = 0);
set role authenticated;
select test.as('P');
select test.keep('n582', project_planning(test.id('prQ')));
reset role;
select test.ok('N582 na een akkoord staat hij op de plek; de ander is nog gevraagd en zei ja (U.9)',
  (select (n ->> 'asked')::int = 1 and (n ->> 'yes')::int = 1
          and jsonb_array_length(s -> 'people') = 1 from jsonb_array_elements(test.got('n582') -> 'shifts') s, jsonb_array_elements(s -> 'needs') n
    where s ->> 'id' = test.id('shQ1')::text));

-- A later yes on the same project goes onto the same job.
select test.keep('n583', jsonb_build_object(
  'answer', respond_to_inquiry_as(test.id('Z1'), test.id('inqQ'), jsonb_build_array(
              test.qans('itQ2', 'yes', jsonb_build_object('agreementId', test.id('sa14'), 'note', 'Graag')))),
  'assign', assign_inquiry_shifts_as(test.id('P'), test.id('rcQz1'), test.id('prQ'), array[test.resp('itQ2', 'rcQz1')], 'assign')));
select test.ok('N583 later toewijzen op hetzelfde project zet de shift bij dezelfde klus',
  test.got('n583') -> 'answer' ->> 'code' = 'ok' and test.got('n583') -> 'assign' ->> 'result' = 'accepted'
  and test.got('n583') -> 'assign' ->> 'bookingId' = test.id('bQz1')::text
  and not (test.got('n583') -> 'assign' ->> 'created')::boolean
  and (select count(*) from bookings b join inquiry_responses r on r.id = b.inquiry_response_id where r.recipient_id = test.id('rcQz1')) = 1
  and (select count(*) from shift_assignments a where a.booking_id = test.id('bQz1') and assignment_state(a) = 'accepted') = 2
  and (select ends_on = current_date + 36 from bookings where id = test.id('bQz1')));
select test.keep('n584', assign_inquiry_shifts_as(test.id('P'), test.id('rcQz2'), test.id('prQ'), array[test.resp('itQ2', 'rcQz2')], 'assign'));
select test.ok('N584 een volle regel is niet meer toe te wijzen', test.got('n584') ->> 'code' = 'conflict' and test.got('n584') ->> 'reason' = 'full');

-- After the term: an invitation, and he answers per shift.
update inquiry_responses set valid_until = current_date - 1 where recipient_id = test.id('rcQz2');
select test.ok('N585 na de termijn is er een link nodig voor de uitnodiging',
  test.throws($$select assign_inquiry_shifts_as(test.id('P'), test.id('rcQz2'), test.id('prQ'), array[test.resp('itQ1', 'rcQz2')], 'assign')$$));
select test.keep('n586', assign_inquiry_shifts_as(test.id('P'), test.id('rcQz2'), test.id('prQ'), array[test.resp('itQ1', 'rcQz2')], 'assign',
                                                  array[md5('z2q') || md5('z2q2')]));
select test.putq('bQz2', (test.got('n586') ->> 'bookingId')::uuid);
select test.ok('N586 toewijzen na de termijn: een uitnodiging op zijn voorstel, de shift wacht op zijn antwoord',
  test.got('n586') ->> 'result' = 'invited' and (test.got('n586') ->> 'token')::int = 1
  and (select state = 'sent' and response_deadline is not null from bookings where id = test.id('bQz2'))
  and (select a.state = 'pending' and assignment_state(a) = 'invited' from shift_assignments a where a.booking_id = test.id('bQz2'))
  and (select count(*) from terms_proposals where booking_id = test.id('bQz2') and side = 'hiring_org') = 1
  and (select count(*) from access_tokens where purpose = 'booking_invite' and subject_id = test.id('bQz2')) = 1
  and (select count(*) from notifications where kind = 'job_invited' and subject_id = test.id('bQz2') and is_deadline) = 1
  and (select outcome is null from inquiry_responses where id = test.resp('itQ2', 'rcQz2')));

-- Without terms: a concept for Persoon inhuren, holding nothing yet.
select test.keep('n587', jsonb_build_object(
  'assign', assign_inquiry_shifts_as(test.id('L'), test.id('rcLz2'), test.id('prL'), array[test.resp('itL1', 'rcLz2')], 'assign'),
  'notThisTime', assign_inquiry_shifts_as(test.id('L'), test.id('rcLz1'), test.id('prL'), array[test.resp('itL1', 'rcLz1')], 'not_this_time')));
select test.ok('N587 zonder afspraak een concept dat nog geen plek houdt; de projectleider wijst toe op zijn eigen project',
  test.got('n587') -> 'assign' ->> 'result' = 'draft'
  and (select state = 'draft' from bookings where id = (test.got('n587') -> 'assign' ->> 'bookingId')::uuid)
  and (select a.state = 'pending' and assignment_state(a) is null from shift_assignments a
        where a.booking_id = (test.got('n587') -> 'assign' ->> 'bookingId')::uuid));
select test.ok('N588 Dit keer niet op zijn regels van een project',
  test.got('n587') -> 'notThisTime' ->> 'result' = 'not_this_time'
  and (select outcome = 'not_this_time' from inquiry_responses where id = test.resp('itL1', 'rcLz1'))
  and (select count(*) from notifications where kind = 'inquiry_not_this_time' and subject_id = test.id('inqL')) = 1);

-- Someone with a job on a project does not get its lines.
set role authenticated;
select test.as('P');
select test.putq('inq3', (select inquiry_id from save_shift_inquiry_draft(test.id('A'), null, 'Nog een', null, current_date + 5,
  jsonb_build_array(test.qline('shQ1', 'rQ', 1), test.qline('shL1', 'rL', 1)), array[test.id('cA1'), test.id('c14z2')])));
reset role;
select test.keep('n589', send_inquiry_as(test.id('P'), test.id('inq3'), test.qtokens('P', 'inq3')));
select test.ok('N589 wie al een klus op het project heeft, krijgt die regels niet; de mail noemt alleen zijn andere project',
  test.got('n589') ->> 'code' = 'ok'
  and not exists (select 1 from jsonb_array_elements(test.got('n589') -> 'recipients') x where x -> 'projectNames' <> '["Eigen"]'::jsonb)
  and (select count(*) from inquiry_recipients rc join inquiry_items it on it.id = any (rc.skipped_items)
        where rc.inquiry_id = test.id('inq3') and it.project_id = test.id('prQ')) = 2);

select test.as('P');
select test.keep('n590', jsonb_build_object(
  'one', (select notification_item(n) -> 'target' from notifications n
           where n.profile_id = test.id('P') and n.kind = 'inquiry_answered' and n.subject_id = test.id('inqQ') limit 1)));
reset role;
insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
values (test.id('P'), test.id('A'), 'inquiry_answered', 'inquiries', test.id('inq3'));
select test.as('P');
select test.keep('n590b', (select notification_item(n) -> 'target' from notifications n
                            where n.profile_id = test.id('P') and n.kind = 'inquiry_answered' and n.subject_id = test.id('inq3') limit 1));
select test.ok('N590 een melding over een uitvraag van een project leidt naar Inhuur, een over meer projecten naar de lijst',
  test.got('n590') -> 'one' ->> 'projectId' = test.id('prQ')::text and test.got('n590') -> 'one' ->> 'tab' = 'team'
  and test.got('n590') -> 'one' ->> 'inquiryId' = test.id('inqQ')::text
  and test.got('n590b') ->> 'inquiryId' = test.id('inq3')::text and not test.got('n590b') ? 'projectId');
set role authenticated;
select test.keep('n591', jsonb_build_object('projects', inquiry_projects(test.id('inq3')),
  'draft', (select inquiry_id from save_shift_inquiry_draft(test.id('A'), null, 'Concept', null, null, jsonb_build_array(test.qline('shQ1', 'rQ', 1)), '{}'))));
select test.keep('n591b', project_inquiries(test.id('prQ')));
reset role;
select test.ok('N591 E13: een uitvraag over twee projecten toont per project de plekken; een concept staat in Inhuur',
  jsonb_array_length(test.got('n591') -> 'projects' -> 'projects') = 2
  and exists (select 1 from jsonb_array_elements(test.got('n591b') -> 'drafts') d where d ->> 'id' = test.got('n591') ->> 'draft')
  and not exists (select 1 from jsonb_array_elements(test.got('n591b') -> 'sent') d where d ->> 'id' = test.id('inq3')::text and (d ->> 'waiting')::int > 0));
set role authenticated;
select test.as('P');
select test.putq('inq4', (select inquiry_id from save_shift_inquiry_draft(test.id('A'), null, 'Twee projecten', null, null,
  jsonb_build_array(test.qday(35, 'rQ', 1), test.qday(35, 'rL', 1)), '{}')));
select test.as('L');
select test.keep('n593', jsonb_build_object('projects', inquiry_projects(test.id('inq3')),
  'answers', project_inquiry_answers(test.id('inq3'), test.id('prL')),
  'draft', inquiry_draft(test.id('inq4')),
  'sees', (select count(*) from inquiries where id in (test.id('inq3'), test.id('inq4')))));
select test.as('Z1');
select test.keep('n592', my_inquiry(test.id('inqL')) || jsonb_build_object('throws',
  test.throws($$select assign_inquiry_shifts_as(test.id('P'), test.id('rcQz2'), test.id('prQ'), array[test.resp('itQ1', 'rcQz2')], 'assign')$$)
  and test.throws($$select send_inquiry_as(test.id('P'), test.id('inq3'), '{}')$$)));
reset role;
select test.ok('N592 de browser roept de functies met een ander als actor niet aan, en de zzp''er ziet zijn klus als botsing op de andere shift',
  (test.got('n592') ->> 'throws')::boolean
  and (select x -> 'agenda' -> 'jobs' ? org_display_name(test.id('A'))
         from jsonb_array_elements(test.got('n592') -> 'items') x where x ->> 'id' = test.id('itL1')::text));
select test.ok('N593 een uitvraag die ook over een project van een ander gaat, beheert de projectleider niet',
  test.got('n593') -> 'projects' = 'null'::jsonb and test.got('n593') -> 'answers' = 'null'::jsonb
  and test.got('n593') -> 'draft' = 'null'::jsonb and (test.got('n593') ->> 'sees')::int = 0
  and (select count(*) from inquiry_items where inquiry_id = test.id('inq4')) = 2);

-- The inquiry of periods stays with owner and planner, also when all its lines are on a project the lead leads.
set role authenticated;
select test.as('L');
select test.put('prLp', create_project(test.id('A'), 'Eigen zonder shifts', current_date + 50, current_date + 51));
select test.put('rLp', add_project_role(test.id('prLp'), test.id('A'), test.id('wrP4')));
select test.as('P');
select test.putq('inqP', (select inquiry_id from save_inquiry_draft(test.id('A'), null, 'Periode', null, null,
  jsonb_build_array(jsonb_build_object('roleId', test.id('rLp'), 'startsOn', current_date + 50, 'endsOn', current_date + 51)), '{}')));
select test.as('L');
select test.keep('n594', jsonb_build_object('detail', inquiry_detail(test.id('inqP')),
  'sees', (select count(*) from inquiries where id = test.id('inqP')),
  'lines', (select count(*) from inquiry_items where inquiry_id = test.id('inqP'))));
update inquiry_items set places = 9 where inquiry_id = test.id('inqP');
reset role;
select test.ok('N594 een uitvraag met periodes beheert de projectleider niet, ook niet op zijn eigen project',
  test.got('n594') -> 'detail' = 'null'::jsonb and (test.got('n594') ->> 'sees')::int = 0
  and (test.got('n594') ->> 'lines')::int = 0 and not exists (select 1 from inquiry_items where inquiry_id = test.id('inqP') and places = 9)
  and exists (select 1 from inquiry_items where inquiry_id = test.id('inqP'))
  and not manages_inquiry_of_as(test.id('L'), test.id('inqP')) and manages_inquiry_of_as(test.id('P'), test.id('inqP'))
  and manages_inquiry_of_as(test.id('L'), test.id('inqL')));
select test.ok('N595 de projectleider leest geen vaste afspraak, ook niet de naam die een antwoord noemt',
  exists (select 1 from inquiry_responses where recipient_id = test.id('rcLz1') and standing_agreement_id = test.id('sa14'))
  and not exists (select 1 from jsonb_array_elements(test.got('n577l') -> 'ownAnswers' -> 'people') p
                   where p ->> 'hasAgreement' is not null or p -> 'terms' ->> 'agreementId' is not null
                      or p -> 'terms' ->> 'agreementName' is not null)
  and not (test.got('n577l') -> 'own')::text like '%Bouwer%');

-- The lines of an inquiry per shift: the zzp'er reads them only through his view, the table gives him nothing.
set role authenticated;
select test.as('Z1');
select test.keep('n596', jsonb_build_object('shift', (select count(*) from inquiry_items where inquiry_id = test.id('inqQ'))));
reset role;
select test.ok('N596 wie een uitvraag per shift kreeg, leest de regels niet uit de tabel: niet hoeveel er nodig zijn, geen vervallen shift',
  (test.got('n596') ->> 'shift')::int = 0 and (select count(*) from inquiry_items where inquiry_id = test.id('inqQ')) = 4);

-- Two roles on one shift, and a job he got on the project after the inquiry went out.
set role authenticated;
select test.as('P');
select test.put('prQ5', create_project(test.id('A'), 'Twee rollen', current_date + 40, current_date + 41));
select test.put('rQ5a', add_project_role(test.id('prQ5'), test.id('A'), test.id('wrP4')));
select test.put('rQ5b', add_project_role(test.id('prQ5'), test.id('A'), test.id('wrP4b')));
reset role;
select test.putq('shQ5', (save_shift(test.id('P'), test.id('prQ5'), null, current_date + 40, 'Opbouw', '08:00', '16:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rQ5a'), 'count', 1), jsonb_build_object('roleId', test.id('rQ5b'), 'count', 1))) ->> 'shiftId')::uuid);
select test.putq('shQ6', (save_shift(test.id('P'), test.id('prQ5'), null, current_date + 41, 'Show', '18:00', '23:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rQ5a'), 'count', 1))) ->> 'shiftId')::uuid);
set role authenticated;
select test.as('P');
select test.putq('inq5', (select inquiry_id from save_shift_inquiry_draft(test.id('A'), null, 'Twee rollen', null, current_date + 5,
  jsonb_build_array(test.qline('shQ5', 'rQ5a', 1), test.qline('shQ5', 'rQ5b', 1), test.qline('shQ6', 'rQ5a', 1)), array[test.id('cA1')])));
reset role;
select test.keep('n597s', send_inquiry_as(test.id('P'), test.id('inq5'), test.qtokens('P', 'inq5')));
select test.putq('rcQ5', (select id from inquiry_recipients where inquiry_id = test.id('inq5')));
select test.putq('itQ5a', (select id from inquiry_items where inquiry_id = test.id('inq5') and project_role_id = test.id('rQ5a') and shift_id = test.id('shQ5')));
select test.putq('itQ5b', (select id from inquiry_items where inquiry_id = test.id('inq5') and project_role_id = test.id('rQ5b')));
select test.putq('itQ6', (select id from inquiry_items where inquiry_id = test.id('inq5') and shift_id = test.id('shQ6')));
select test.keep('n597a', respond_to_inquiry_as(test.id('Z1'), test.id('inq5'), jsonb_build_array(
  test.qans('itQ5a', 'yes', jsonb_build_object('agreementId', test.id('sa14'))),
  test.qans('itQ5b', 'yes', jsonb_build_object('agreementId', test.id('sa14'))),
  test.qans('itQ6', 'yes', jsonb_build_object('agreementId', test.id('sa14'))))));
select test.keep('n597', assign_inquiry_shifts_as(test.id('P'), test.id('rcQ5'), test.id('prQ5'),
  array[test.resp('itQ5a', 'rcQ5'), test.resp('itQ5b', 'rcQ5')], 'assign'));
select test.ok('N597 twee rollen op een shift zijn niet allebei de zijne: niets toegewezen en geen klus',
  test.got('n597s') ->> 'code' = 'ok' and test.got('n597a') ->> 'code' = 'ok'
  and test.got('n597') ->> 'code' = 'invalid_input'
  and (select count(*) from inquiry_responses where recipient_id = test.id('rcQ5') and outcome is not null) = 0
  and not exists (select 1 from bookings where project_id = test.id('prQ5')));
-- Since the inquiry went out, he was invited for this project another way.
with x as (insert into bookings (project_id, hiring_org_id, worker_profile_id, worker_org_id, connection_id, starts_on, ends_on,
                                 terms_set_id, state, invited_at)
           values (test.id('prQ5'), test.id('A'), test.id('Z1'), test.id('Z1org'), test.id('cA1'), current_date + 41,
                   current_date + 41, (select terms_set_id from standing_agreements where id = test.id('sa14')), 'sent', now())
           returning id)
select test.put('bQ5', id) from x;
update inquiry_responses set valid_until = current_date - 1 where recipient_id = test.id('rcQ5');
select test.keep('n598', jsonb_build_object(
  'one', assign_inquiry_shifts_as(test.id('P'), test.id('rcQ5'), test.id('prQ5'), array[test.resp('itQ5a', 'rcQ5')], 'assign',
                                  array[md5('q5') || md5('q5b')])));
select test.keep('n598b', jsonb_build_object(
  'again', assign_inquiry_shifts_as(test.id('P'), test.id('rcQ5'), test.id('prQ5'), array[test.resp('itQ5b', 'rcQ5')], 'assign',
                                    array[md5('q6') || md5('q6b')])));
set role authenticated;
select test.as('P');
select test.keep('n598c', project_inquiry_answers(test.id('inq5'), test.id('prQ5')));
reset role;
select test.ok('N598 een klus die hij al op het project had, krijgt de shifts erbij: geen tweede klus',
  test.got('n598') -> 'one' ->> 'code' = 'ok' and test.got('n598') -> 'one' ->> 'result' = 'added'
  and test.got('n598') -> 'one' ->> 'bookingId' = test.id('bQ5')::text
  and (select count(*) from bookings where project_id = test.id('prQ5')) = 1
  and (select count(*) from shift_assignments where booking_id = test.id('bQ5') and shift_id = test.id('shQ5')) = 1
  and (select p ->> 'bookingId' = test.id('bQ5')::text from jsonb_array_elements(test.got('n598c') -> 'people') p
        where p ->> 'recipientId' = test.id('rcQ5')::text));
select test.ok('N599 een shift die hij op die klus al heeft, is niet nog eens de zijne in een andere rol',
  test.got('n598b') -> 'again' ->> 'code' = 'invalid_input'
  and (select outcome is null from inquiry_responses where id = test.resp('itQ5b', 'rcQ5')));
select test.ok('N600 een uitnodiging laat zijn andere ja open: alleen de mail van een geaccepteerde klus zegt dat ze vrij zijn',
  (test.got('n598') -> 'one' ->> 'notThisTime')::int = 0
  and (select outcome is null from inquiry_responses where id = test.resp('itQ6', 'rcQ5'))
  and (select outcome = 'assigned' from inquiry_responses where id = test.resp('itQ5a', 'rcQ5')));

-- E13 counts no line of a removed shift; the daily run warns the project lead about his own inquiry.
select test.keep('n601r', remove_shift(test.id('P'), test.id('shQ6')));
set role authenticated;
select test.as('P');
select test.keep('n601', (select o from jsonb_array_elements(inquiry_overview(test.id('A'))) o where o ->> 'id' = test.id('inq5')::text));
reset role;
select test.ok('N601 E13 telt een vervallen shift niet: niet als plek en niet als toe te wijzen',
  test.got('n601r') ->> 'code' = 'ok'
  and (test.got('n601') ->> 'places')::int = 2 and (test.got('n601') ->> 'toAssign')::int = 1);
set role authenticated;
select test.as('L');
select test.putq('inqL2', (select inquiry_id from save_shift_inquiry_draft(test.id('A'), null, 'Eigen dag', null, current_date + 5,
  jsonb_build_array(test.qday(36, 'rL', 1)), array[test.id('cA1')])));
reset role;
select test.keep('n602s', send_inquiry_as(test.id('L'), test.id('inqL2'), test.qtokens('L', 'inqL2')));
select test.keep('n602a', respond_to_inquiry_as(test.id('Z1'), test.id('inqL2'), jsonb_build_array(
  test.qans('itL1', 'yes') - 'itemId' || jsonb_build_object('itemId', (select id from inquiry_items where inquiry_id = test.id('inqL2'))))));
update inquiry_responses set valid_until = current_date + 7
 where inquiry_item_id = (select id from inquiry_items where inquiry_id = test.id('inqL2'));
select test.keep('n602', run_reminders());
select test.ok('N602 de termijn van een uitvraag van de projectleider komt bij hem',
  test.got('n602s') ->> 'code' = 'ok' and test.got('n602a') ->> 'code' = 'ok'
  and (select count(*) from notifications where profile_id = test.id('L') and kind = 'deadline_inquiry' and subject_id = test.id('inqL2')) = 1);

-- P.11a (0081): Afronden in een keer per persoon en per rol. Ik heb alles gelezen confirms what still equals the role,
-- with the facts of the agreement at 7, 8 and 9; Ook voor de andere does it for a list, 7 to 9 only for the same agreement.
select test.as('P');
select test.put('pr81', create_project(test.id('A'), 'In een keer', current_date + 60, current_date + 61));
select test.put('r81', create_project_role(test.id('pr81'), test.id('A'), 'new', null, 'Stagehand', 5::smallint, current_date + 60, current_date + 61, 'NL', '[]'));
select test.put('r81b', create_project_role(test.id('pr81'), test.id('A'), 'new', null, 'Lichtman', 1::smallint, current_date + 60, current_date + 61, 'NL', '[]'));
select answer_role_question(test.id('r81'), test.q(n), case when n = 6 then 'b' else 'a' end, case when n = 1 then 'Per dag' end) from generate_series(1, 11) n;
select answer_role_question(test.id('r81b'), test.q(n), case when n in (3, 6) then 'b' else 'a' end) from generate_series(1, 11) n;
reset role;
with x as (insert into terms_sets (authored_by_org_id, authored_by, rate_cents, rate_unit, hours_per_day)
  values (test.id('A'), test.id('P'), 30000, 'day', 8) returning id) select test.put('ts81', id) from x;
create function test.job81(k text, p_worker text, p_state booking_state, p_terms text, p_roles text[]) returns uuid
language plpgsql security definer as $$
declare bid uuid;
begin
  insert into public.bookings (project_id, hiring_org_id, worker_profile_id, worker_org_id, connection_id, starts_on, ends_on,
                               terms_set_id, state, invited_at, responded_at)
  values (test.id('pr81'), test.id('A'), test.id(p_worker), test.id(p_worker || 'org'),
          case when p_worker = 'Z1' then test.id('cA1') end, current_date + 60, current_date + 61, test.id(p_terms), p_state,
          now(), case when p_state = 'accepted' then now() end)
  returning id into bid;
  insert into public.booking_roles select bid, test.id(r) from unnest(p_roles) r;
  return test.put(k, bid);
end $$;
select test.job81('b81a', 'Z1', 'accepted', 'tsA', array['r81']);          -- the person on the screen
select test.job81('b81b', 'Z2', 'accepted', 'tsA', array['r81']);          -- the same agreement
select test.job81('b81c', 'Z1', 'accepted', 'ts81', array['r81']);         -- another price
select test.job81('b81d', 'Z2', 'sent', 'tsA', array['r81']);              -- not accepted yet
select test.job81('b81e', 'Z2', 'accepted', 'tsA', array['r81', 'r81b']);  -- two roles that answer 3 differently
select test.job81('b81f', 'Z1', 'accepted', 'tsA', array['r81']);          -- locked
select test.as('P');
select test.put('d81a', (open_dossier(test.id('b81a')) ->> 'dossierId')::uuid);
select test.put('d81e', (open_dossier(test.id('b81e')) ->> 'dossierId')::uuid);
select test.put('d81f', (open_dossier(test.id('b81f')) ->> 'dossierId')::uuid);
reset role;
update dossiers set state = 'locked', locked_at = now(), locked_by = test.id('P'), snapshot = '{}', snapshot_hash = 'x',
                   answers_confirmed_by = test.id('P'), answers_confirmed_at = now() where id = test.id('d81f');
select test.as('P');
select test.keep('n603c', dossier_completion(test.id('d81a')));
select test.keep('n603m', jsonb_build_object('role', role_answered_at(test.id('r81')), 'q1', (select answered_at from project_role_answers
  where project_role_id = test.id('r81') and question_id = test.q(1))));
create function test.other81(k text) returns jsonb language sql stable security definer as $$
  select p from jsonb_array_elements(test.got('n603c') -> 'others') g, jsonb_array_elements(g -> 'people') p
   where g ->> 'roleId' = test.id('r81')::text and p ->> 'bookingId' = test.id(k)::text $$;
select test.ok('N603 E9 geeft de andere mensen van de rol, met hun afspraak en waarom iemand niet mee kan',
  test.got('n603c') ->> 'termsFingerprint' = terms_fingerprint(test.id('b81a'))
  and same_moment((test.got('n603c') ->> 'roleAnsweredAt')::timestamptz, (test.got('n603m') ->> 'role')::timestamptz)
  and jsonb_array_length(test.got('n603c') -> 'others') = 1
  and jsonb_array_length(test.got('n603c') -> 'others' -> 0 -> 'people') = 5
  and test.other81('b81a') is null
  and test.other81('b81b') -> 'reason' = 'null'::jsonb and (test.other81('b81b') ->> 'sameFacts')::boolean
  and test.other81('b81c') -> 'reason' = 'null'::jsonb and not (test.other81('b81c') ->> 'sameFacts')::boolean
  and (test.other81('b81c') -> 'facts' ->> 'rateCents')::int = 30000
  and test.other81('b81d') ->> 'reason' = 'not_accepted' and test.other81('b81e') ->> 'reason' = 'multi_role'
  and test.other81('b81f') ->> 'reason' = 'locked'
  and terms_fingerprint(test.id('b81a')) = terms_fingerprint(test.id('b81b'))
  and terms_fingerprint(test.id('b81a')) <> terms_fingerprint(test.id('b81c'))
  and (select (q -> 'roleAnswers' -> 0 ->> 'answeredBy') <> '' from jsonb_array_elements(test.got('n603c') -> 'questions') q
        where (q ->> 'number')::int = 1));

-- Saved unchanged is no change: the moment stays, no dossier sees the role as changed.
select answer_role_question(test.id('r81'), test.q(1), 'a', ' Per dag ');
select answer_role_question(test.id('r81'), test.q(2), 'a');
select test.ok('N604 een rolantwoord dat ongewijzigd wordt bewaard, is geen wijziging',
  (select answered_at = (test.got('n603m') ->> 'q1')::timestamptz from project_role_answers
    where project_role_id = test.id('r81') and question_id = test.q(1))
  and same_moment(role_answered_at(test.id('r81')), (test.got('n603m') ->> 'role')::timestamptz)
  and not (dossier_completion(test.id('d81a')) ->> 'roleChanged')::boolean);

-- Ik heb alles gelezen: a deviation stays, the rest is confirmed under the name of who confirms, 7 to 9 with the facts.
select set_dossier_answer(test.id('d81a'), test.q(2), 'b', 'Hier werkt hij anders');
select test.keep('n605', jsonb_build_object(
  'staleRole', confirm_role_answers(test.id('d81a'), now() - interval '1 day', test.got('n603c') ->> 'termsFingerprint'),
  'staleFacts', confirm_role_answers(test.id('d81a'), (test.got('n603c') ->> 'roleAnsweredAt')::timestamptz, 'side:none'),
  'ok', confirm_role_answers(test.id('d81a'), (test.got('n603c') ->> 'roleAnsweredAt')::timestamptz, test.got('n603c') ->> 'termsFingerprint')));
select test.ok('N605 ik heb alles gelezen bevestigt in een keer wat gelijk is aan de rol, met de feiten bij 7, 8 en 9; een afwijking blijft',
  test.got('n605') -> 'staleRole' ->> 'code' = 'stale' and test.got('n605') -> 'staleFacts' ->> 'code' = 'stale'
  and test.got('n605') -> 'ok' ->> 'code' = 'ok' and (test.got('n605') -> 'ok' ->> 'count')::int = 10
  and (select count(*) from dossier_answers where dossier_id = test.id('d81a') and confirmed_at is not null
         and confirmed_how = 'all_person' and source = 'role' and answered_by = test.id('P')) = 10
  and (select source = 'deviation' and confirmed_how = 'single' and note = 'Hier werkt hij anders' from dossier_answers
        where dossier_id = test.id('d81a') and question_id = test.q(2))
  and (select count(*) from dossier_answers a join checklist_questions q on q.id = a.question_id
        where a.dossier_id = test.id('d81a') and q.review_at_completion
          and a.facts_seen ->> 'fingerprint' = terms_fingerprint(test.id('b81a'))
          and (a.facts_seen ->> 'rateCents')::int = 36000) = 3
  and (select count(*) from dossier_answers a join checklist_questions q on q.id = a.question_id
        where a.dossier_id = test.id('d81a') and not q.review_at_completion and a.facts_seen is not null) = 0
  and not exists (select 1 from dossier_answers where dossier_id = test.id('d81a') and question_id in (test.q(12), test.q(13)))
  and (select (q -> 'answer' ->> 'confirmedHow') = 'all_person' and (q -> 'answer' ->> 'confirmedBy') <> ''
         from jsonb_array_elements(dossier_completion(test.id('d81a')) -> 'questions') q where (q ->> 'number')::int = 1)
  and (booking_step_inputs(test.id('b81a')) ->> 'dossier_role_done')::boolean);

-- Two roles that answer differently: that question stays a choice per person, the button leaves it.
select test.keep('n606', confirm_role_answers(test.id('d81e')));
select set_dossier_answer(test.id('d81e'), test.q(3), 'b', 'Hij doet hier het licht');
select test.ok('N606 een keuze tussen rollen valt niet onder de knop',
  test.got('n606') ->> 'code' = 'ok' and (test.got('n606') ->> 'count')::int = 10
  and (select source = 'chosen' and confirmed_how = 'single' from dossier_answers where dossier_id = test.id('d81e') and question_id = test.q(3))
  and (select count(*) from dossier_answers where dossier_id = test.id('d81e') and confirmed_how = 'all_person') = 10);

-- Who may: only who manages the jobs.
select test.as('L');
select test.keep('n607', jsonb_build_object(
  'one', confirm_role_answers(test.id('d81a')),
  'role', (select jsonb_agg(result) from confirm_role_answers_for_role(test.id('r81'), array[test.id('b81b')],
             (test.got('n603c') ->> 'roleAnsweredAt')::timestamptz, test.got('n603c') ->> 'termsFingerprint')),
  'view', dossier_completion(test.id('d81a'))));
select test.as('Z1');
select test.keep('n607z', jsonb_build_object(
  'one', confirm_role_answers(test.id('d81a')),
  'role', (select jsonb_agg(result) from confirm_role_answers_for_role(test.id('r81'), array[test.id('b81c')],
             (test.got('n603c') ->> 'roleAnsweredAt')::timestamptz, test.got('n603c') ->> 'termsFingerprint'))));
select test.as('P');
select test.ok('N607 alleen wie de klussen beheert, bevestigt voor een persoon of voor de rol',
  test.got('n607') -> 'one' ->> 'code' = 'not_found' and test.got('n607') -> 'role' = '["not_found"]'::jsonb
  and test.got('n607') -> 'view' = 'null'::jsonb
  and test.got('n607z') -> 'one' ->> 'code' = 'not_found' and test.got('n607z') -> 'role' = '["not_found"]'::jsonb
  and not exists (select 1 from dossiers where booking_id in (test.id('b81b'), test.id('b81c'))));

-- Ook voor de andere: one call for the list. 7 to 9 only for the same agreement; who cannot, gets why.
select test.keep('n608', (select jsonb_object_agg(r.booking_id::text, jsonb_build_object('result', r.result, 'n', r.confirmed, 'd', r.dossier_id))
  from confirm_role_answers_for_role(test.id('r81'),
         array[test.id('b81b'), test.id('b81c'), test.id('b81d'), test.id('b81e'), test.id('b81f'), test.id('bk29'), test.id('b81b')],
         role_answered_at(test.id('r81')), test.got('n603c') ->> 'termsFingerprint') r));
select test.put('d81b', (test.got('n608') -> test.id('b81b')::text ->> 'd')::uuid);
select test.put('d81c', (test.got('n608') -> test.id('b81c')::text ->> 'd')::uuid);
select test.ok('N608 ook voor de andere van de rol: elk een eigen dossier, 7, 8 en 9 alleen bij dezelfde afspraak',
  (select count(*) from jsonb_object_keys(test.got('n608'))) = 6
  and test.got('n608') -> test.id('b81b')::text ->> 'result' = 'ok' and (test.got('n608') -> test.id('b81b')::text ->> 'n')::int = 11
  and test.got('n608') -> test.id('b81c')::text ->> 'result' = 'ok_without_terms' and (test.got('n608') -> test.id('b81c')::text ->> 'n')::int = 8
  and test.got('n608') -> test.id('b81d')::text ->> 'result' = 'not_accepted'
  and test.got('n608') -> test.id('b81e')::text ->> 'result' = 'multi_role'
  and test.got('n608') -> test.id('b81f')::text ->> 'result' = 'locked'
  and test.got('n608') -> test.id('bk29')::text ->> 'result' = 'not_found'
  and (select role_answers_taken_at is not null and state = 'draft' from dossiers where id = test.id('d81b'))
  and (select count(*) from dossier_answers where dossier_id = test.id('d81b') and confirmed_how = 'all_role' and confirmed_at is not null
         and answered_by = test.id('P')) = 11
  and (select count(*) from dossier_answers a join checklist_questions q on q.id = a.question_id
        where a.dossier_id = test.id('d81c') and q.review_at_completion and a.confirmed_at is null and a.facts_seen is null) = 3
  and not exists (select 1 from dossiers where booking_id = test.id('b81d'))
  and (select count(*) from dossier_answers where dossier_id = test.id('d81e') and confirmed_how = 'all_role') = 0
  and jsonb_array_length(dossier_completion(test.id('d81a')) -> 'others' -> 0 -> 'people') = 4);

-- The role changes after the screen loaded: refused as stale; the changed question is open again, the rest stays.
select test.job81('b81g', 'Z2', 'accepted', 'tsA', array['r81']);
select answer_role_question(test.id('r81'), test.q(5), 'b');
select test.keep('n609', (select jsonb_agg(r.result) from confirm_role_answers_for_role(test.id('r81'), array[test.id('b81g')],
         (test.got('n603c') ->> 'roleAnsweredAt')::timestamptz, test.got('n603c') ->> 'termsFingerprint') r));
select test.ok('N609 een rol die veranderde nadat het scherm laadde: geweigerd, en alleen die vraag is weer open',
  test.got('n609') = '["stale"]'::jsonb and not exists (select 1 from dossiers where booking_id = test.id('b81g'))
  and (select value = 'b' and confirmed_at is null and source = 'role' from dossier_answers where dossier_id = test.id('d81a') and question_id = test.q(5))
  and (select value = 'b' and confirmed_at is null from dossier_answers where dossier_id = test.id('d81b') and question_id = test.q(5))
  and (select count(*) from dossier_answers where dossier_id = test.id('d81a') and confirmed_at is not null) = 10
  and (select count(*) from dossier_answers where dossier_id = test.id('d81b') and confirmed_at is not null) = 10
  and not exists (select 1 from dossier_answers where dossier_id = test.id('d81e') and question_id = test.q(5) and confirmed_at is not null));

-- Taking over the role keeps what still equals the role.
select test.keep('n610', jsonb_build_object('adopt', adopt_role_answers(test.id('d81a'))));
select test.ok('N610 de nieuwe antwoorden overnemen laat staan wat nog gelijk is aan de rol',
  test.got('n610') ->> 'adopt' = 'ok'
  and (select count(*) from dossier_answers where dossier_id = test.id('d81a') and confirmed_at is not null and confirmed_how = 'all_person') = 9
  and (select confirmed_at is not null from dossier_answers where dossier_id = test.id('d81a') and question_id = test.q(2))
  and not (dossier_completion(test.id('d81a')) ->> 'roleChanged')::boolean);

-- Another agreement after confirming: 7, 8 and 9 are open again, nothing else.
update bookings set terms_set_id = test.id('ts81') where id = test.id('b81b');
select test.ok('N611 een andere afspraak na het bevestigen zet 7, 8 en 9 weer open',
  (select count(*) from dossier_answers a join checklist_questions q on q.id = a.question_id
    where a.dossier_id = test.id('d81b') and q.review_at_completion and a.confirmed_at is null) = 3
  and (select count(*) from dossier_answers where dossier_id = test.id('d81b') and confirmed_at is not null) = 7
  and (select count(*) from dossier_answers a join checklist_questions q on q.id = a.question_id
        where a.dossier_id = test.id('d81a') and q.review_at_completion and a.confirmed_at is not null) = 3);

-- After the button the outcome works as before, and the dossier says how each answer was confirmed.
select test.keep('n612a', confirm_role_answers(test.id('d81a')));
select set_dossier_answer(test.id('d81a'), test.q(12), 'a'), set_dossier_answer(test.id('d81a'), test.q(13), 'a');
select test.keep('n612', jsonb_build_object('code', (select code from evaluate_dossier_as(test.id('P'), test.id('d81a')))));
select test.keep('n612v', dossier_view(test.id('d81a')));
select test.keep('n612s', dossier_snapshot(test.id('d81a')));
create function test.q81(k text, n int) returns jsonb language sql stable security definer as $$
  select q from jsonb_array_elements(test.got(k) -> 'viewpoints') v, jsonb_array_elements(v -> 'questions') q
   where (q ->> 'number')::int = n $$;
select test.ok('N612 daarna gaat de uitkomst als altijd, en het dossier zegt per antwoord hoe het is bevestigd',
  (test.got('n612a') ->> 'count')::int = 1 and test.got('n612') ->> 'code' = 'ok'
  and (select outcome is not null from dossiers where id = test.id('d81a'))
  and test.q81('n612v', 1) ->> 'confirmedHow' = 'all_person' and test.q81('n612v', 1) ->> 'confirmedBy' <> ''
  and test.q81('n612v', 1) ->> 'roleName' = 'Stagehand' and test.q81('n612v', 1) ->> 'confirmedAt' is not null
  and test.q81('n612v', 2) ->> 'confirmedHow' = 'single' and test.q81('n612v', 12) ->> 'confirmedHow' = 'single'
  and test.q81('n612v', 7) -> 'factsSeen' ->> 'fingerprint' = terms_fingerprint(test.id('b81a'))
  and (select q -> 'factsSeen' ->> 'rateUnit' = 'day' from jsonb_array_elements(test.got('n612s') -> 'content' -> 'viewpoints') v,
         jsonb_array_elements(v -> 'questions') q where (q ->> 'number')::int = 8)
  and exists (select 1 from jsonb_array_elements(test.got('n612s') -> 'content' -> 'viewpoints') v, jsonb_array_elements(v -> 'questions') q
               where q ->> 'confirmedHow' = 'all_person'));
-- A tap per question records the facts as well; the role path still confirms the person who is left.
select set_dossier_answer(test.id('d81c'), test.q(7), 'a');
select test.ok('N613 ook een antwoord per vraag bij 7, 8 en 9 bewaart de feiten die er stonden',
  (select confirmed_how = 'single' and facts_seen ->> 'fingerprint' = terms_fingerprint(test.id('b81c'))
          and (facts_seen ->> 'rateCents')::int = 30000
     from dossier_answers where dossier_id = test.id('d81c') and question_id = test.q(7))
  and (select facts_seen is null from dossier_answers where dossier_id = test.id('d81c') and question_id = test.q(1)));

-- An answer at 7, 8 or 9 with the agreement of before on the screen is refused; with the one that holds it is saved.
select test.keep('n614', jsonb_build_object(
  'stale', test.throws(format('select set_dossier_answer(%L, %L, ''a'', null, %L)', test.id('d81c'), test.q(8), terms_fingerprint(test.id('b81a')))),
  'ok', set_dossier_answer(test.id('d81c'), test.q(8), 'a', null, terms_fingerprint(test.id('b81c')))));
select test.ok('N614 een antwoord bij 7, 8 of 9 met een afspraak die intussen veranderde, wordt niet bewaard',
  (test.got('n614') ->> 'stale')::boolean and test.got('n614') ->> 'ok' = 'role'
  and (select confirmed_at is not null and facts_seen ->> 'fingerprint' = terms_fingerprint(test.id('b81c'))
         from dossier_answers where dossier_id = test.id('d81c') and question_id = test.q(8))
  and (select confirmed_at is null from dossier_answers where dossier_id = test.id('d81c') and question_id = test.q(9)));

-- Only the note of the role changed: the answer that carried the old note is open again with the new one.
select answer_role_question(test.id('r81'), test.q(1), 'a', 'Per dag, met reiskosten');
select test.ok('N615 een andere toelichting op de rol zet het antwoord dat de oude toelichting had weer open',
  (select note = 'Per dag, met reiskosten' and confirmed_at is null and source = 'role' from dossier_answers
    where dossier_id = test.id('d81b') and question_id = test.q(1))
  and (select confirmed_at is not null from dossier_answers where dossier_id = test.id('d81b') and question_id = test.q(2))
  and (select confirmed_at is not null and note is null from dossier_answers where dossier_id = test.id('d81e') and question_id = test.q(1)));

-- ------------------------------------------------------------------ P.12 crew-leveranciers en afspraken (0083)
-- Q is a business that turns Crew leveren aan on (owner QO, planner QP, projectleider QL). QD has no subscription,
-- QZ is a zzp'er without Zelf mensen inhuren. Company A (O, P, L) and X hire crew from Q.
reset role;
select test.as('-');
insert into test.ids select k, gen_random_uuid() from unnest(array['Q','QO','QP','QL','QD','QDO','QZorg','QZ']) k;
insert into auth.users (id, email) select id, key || '@test.nl' from test.ids where key in ('QO','QP','QL','QDO','QZ');
insert into profiles (id, first_name, last_name, email) select id, key, 'Test', key || '@test.nl' from test.ids
 where key in ('QO','QP','QL','QDO','QZ');
insert into organizations (id, kind, name, can_host_projects, country_code, registration_kind, registration_number, city) values
  (test.id('Q'), 'company', 'Crew C', true, 'NL', 'kvk', '45678901', 'Zwolle'),
  (test.id('QD'), 'company', 'Bedrijf D', true, 'NL', 'kvk', '56789012', null),
  (test.id('QZorg'), 'sole_trader', 'ZC Licht', false, 'NL', 'kvk', '67890123', null);
insert into org_members (org_id, profile_id, role) values
  (test.id('Q'), test.id('QO'), 'owner'), (test.id('Q'), test.id('QP'), 'planner'), (test.id('Q'), test.id('QL'), 'project_lead'),
  (test.id('QD'), test.id('QDO'), 'owner'), (test.id('QZorg'), test.id('QZ'), 'owner');
insert into org_entitlements (org_id, module_key, source, valid_until) values (test.id('Q'), 'core', 'pilot', current_date + 400);
set role authenticated;
select test.as('O');
select test.put('prP12', create_project(test.id('A'), 'Crew P12', current_date + 40, current_date + 42));
select test.put('rP12', add_project_role(test.id('prP12'), test.id('A'), test.id('wrP4')));
select test.put('rP12b', add_project_role(test.id('prP12'), test.id('A'), test.id('wrP4b')));
select test.as('X');
select test.put('wrX', id) from save_work_role(test.id('Xorg'), null, 'Lichttechnicus', '[]');
reset role;
select test.as('-');
select test.put('shP12', (save_shift(test.id('P'), test.id('prP12'), null, current_date + 40, 'Opbouw', '08:00', '17:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rP12'), 'count', 2))) ->> 'shiftId')::uuid);
-- No amount, no rate, no surcharge and no note in what a mail gets.
create function test.no_price(p_ids uuid[]) returns boolean language sql stable security definer as $$
  select not exists (select 1 from public.crew_mail_rows(p_ids) r, jsonb_object_keys(to_jsonb(r)) k
                      where k ~ '(cent|rate|price|surcharge|note|amount)')
     and coalesce((select bool_and(position('3500' in test.plain(v)) = 0 and position('3800' in test.plain(v)) = 0 and position('4000' in test.plain(v)) = 0
                                   and position('4500' in test.plain(v)) = 0)
                     from public.crew_mail_rows(p_ids) r
                     cross join lateral (select (to_jsonb(r) - 'notification_id' - 'supplier_connection_id' - 'agreement_id')::text as v) t),
                  true) $$;
create function test.managers(k text) returns integer language sql stable security definer as $$
  select count(*)::int from public.org_members where org_id = test.id(k) and is_active and role in ('owner', 'planner') $$;
create function test.ids_of(k text) returns uuid[] language sql stable security definer as $$
  select array(select (x #>> '{}')::uuid from jsonb_array_elements(test.got(k) -> 'notificationIds') x) $$;

-- Crew leveren aan en uit (H4 4)
set role authenticated;
select test.as('QP');
select test.keep('n616p', to_jsonb(set_crew_supply(test.id('Q'), true)));
select test.as('QL');
select test.keep('n616l', to_jsonb(set_crew_supply(test.id('Q'), true)));
select test.ok('N616 alleen de eigenaar zet Crew leveren aan; een planner en een projectleider niet, ook niet met een losse update',
  test.got('n616p') #>> '{}' = 'not_found' and test.got('n616l') #>> '{}' = 'not_found'
  and test.throws($$update organizations set can_supply_crew = true where id = test.id('Q')$$)
  and not (select can_supply_crew from organizations where id = test.id('Q')));
select test.as('QO');
select test.keep('n617', jsonb_build_object('on', set_crew_supply(test.id('Q'), true), 'again', set_crew_supply(test.id('Q'), true),
  'null', set_crew_supply(test.id('Q'), null)));
reset role;
select test.as('-');
select test.ok('N617 de eigenaar zet Crew leveren aan zonder nieuwe acceptatie; het staat in de audit, een tweede keer verandert niets',
  test.got('n617') ->> 'on' = 'ok' and test.got('n617') ->> 'again' = 'ok' and test.got('n617') ->> 'null' = 'not_found'
  and (select can_supply_crew from organizations where id = test.id('Q'))
  and (select count(*) from audit_log where table_name = 'organizations' and record_id = test.id('Q') and actor_id = test.id('QO')
         and org_id = test.id('Q') and (after ->> 'can_supply_crew')::boolean and not (before ->> 'can_supply_crew')::boolean) = 1
  and not exists (select 1 from legal_acceptances where org_id = test.id('Q')));
set role authenticated;
select test.as('QZ');
select test.keep('n618z', to_jsonb(set_crew_supply(test.id('QZorg'), true)));
select test.as('QDO');
select test.keep('n618d', to_jsonb(set_crew_supply(test.id('QD'), true)));
select test.ok('N618 een zzp''er zonder Zelf mensen inhuren kan het niet aanzetten, een bedrijf zonder abonnement ook niet',
  test.got('n618z') #>> '{}' = 'needs_hiring' and test.got('n618d') #>> '{}' = 'closed');
reset role;
select test.as('-');
update organizations set can_host_projects = true where id = test.id('QZorg');
set role authenticated;
select test.as('QZ');
select test.keep('n619', jsonb_build_object('on', set_crew_supply(test.id('QZorg'), true), 'hire', disable_hiring(test.id('QZorg')),
  'off', set_crew_supply(test.id('QZorg'), false), 'hire2', disable_hiring(test.id('QZorg'))));
reset role;
select test.as('-');
select test.ok('N619 Zelf mensen inhuren uitzetten kan pas als Crew leveren uit staat',
  test.got('n619') ->> 'on' = 'ok' and test.got('n619') ->> 'hire' = 'crew_on'
  and test.got('n619') ->> 'off' = 'ok' and test.got('n619') ->> 'hire2' = 'ok'
  and (select not can_host_projects and not can_supply_crew from organizations where id = test.id('QZorg')));

-- Leverancier toevoegen and Herinner (J10 4)
select test.keep('n620a', create_supplier_invite(test.id('P'), test.id('A'), 'Crew C', 'QO@test.nl', null));
select test.put('scC', (test.got('n620a') ->> 'connectionId')::uuid);
select test.keep('n620', jsonb_build_object(
  'lead', remind_supplier_invite(test.id('L'), test.id('scC')), 'supplier', remind_supplier_invite(test.id('QO'), test.id('scC')),
  'ok', remind_supplier_invite(test.id('P'), test.id('scC')), 'again', remind_supplier_invite(test.id('O'), test.id('scC'))));
set role authenticated;
select test.as('P');
select test.keep('n620o', (select e from jsonb_array_elements(supplier_overview(test.id('A'))) e where e ->> 'id' = test.id('scC')::text));
select test.as('QO');
select test.keep('n620s', (select e from jsonb_array_elements(supplier_overview(test.id('Q'))) e where e ->> 'id' = test.id('scC')::text));
reset role;
select test.as('-');
select test.ok('N620 Herinner: de leverancier hoort het nog een keer, een keer per dag, alleen door eigenaar of planner van het bedrijf',
  test.got('n620a') ->> 'code' = 'ok' and (test.got('n620a') ->> 'known')::boolean
  and test.got('n620') -> 'lead' ->> 'code' = 'not_allowed' and test.got('n620') -> 'supplier' ->> 'code' = 'not_allowed'
  and test.got('n620') -> 'ok' ->> 'code' = 'ok' and lower(test.got('n620') -> 'ok' ->> 'email') = 'qo@test.nl'
  and jsonb_array_length(test.got('n620') -> 'ok' -> 'notificationIds') = 2
  and test.got('n620') -> 'again' ->> 'code' = 'rate_limited'
  and (select count(*) from notifications where kind = 'supplier_added' and subject_id = test.id('scC')) = 4
  and (test.got('n620o') ->> 'remindedToday')::boolean and test.got('n620o') ->> 'state' = 'invited'
  and not (test.got('n620s') ->> 'remindedToday')::boolean and test.got('n620s') ->> 'side' = 'supplier');
update supplier_connections set reminded_at = now() - interval '1 day' where id = test.id('scC');
select test.keep('n621', jsonb_build_object('next', remind_supplier_invite(test.id('P'), test.id('scC')),
  'accept', accept_supplier_connection(test.id('QO'), test.id('scC')),
  'after', remind_supplier_invite(test.id('P'), test.id('scC'))));
select test.ok('N621 de dag erna kan het weer; na accepteren is er niets meer te herinneren',
  test.got('n621') -> 'next' ->> 'code' = 'ok' and test.got('n621') -> 'accept' ->> 'code' = 'ok'
  and test.got('n621') -> 'after' ->> 'code' = 'wrong_state');
select test.keep('n622', jsonb_build_object(
  'added', (select jsonb_agg(to_jsonb(r)) from crew_mail_rows(test.ids_of('n620a')) r),
  'accepted', (select jsonb_agg(to_jsonb(r)) from crew_mail_rows((select array_agg((x #>> '{}')::uuid)
                 from jsonb_array_elements(test.got('n621') -> 'accept' -> 'notificationIds') x)) r)));
select test.ok('N622 de mail van toevoegen en accepteren: wie het deed, het andere bedrijf, en de groep van die kant',
  jsonb_array_length(test.got('n622') -> 'added') = 2
  and (select bool_and(e ->> 'kind' = 'supplier_added' and e ->> 'audience' = 'supplier' and e ->> 'group' = 'crew'
                       and e ->> 'actor_name' = person_name(test.id('P')) and e ->> 'org_name' = org_display_name(test.id('A'))
                       and e ->> 'supplier_connection_id' = test.id('scC')::text and e ->> 'date' is null)
         from jsonb_array_elements(test.got('n622') -> 'added') e)
  and (select array_agg(lower(e ->> 'to_email') order by e ->> 'to_email') from jsonb_array_elements(test.got('n622') -> 'added') e)
      = array['qo@test.nl', 'qp@test.nl']
  and jsonb_array_length(test.got('n622') -> 'accepted') = test.managers('A')
  and (select bool_and(e ->> 'audience' = 'hiring' and e ->> 'group' = 'planning' and e ->> 'actor_name' = person_name(test.id('QO'))
                       and e ->> 'org_name' = 'Crew C')
         from jsonb_array_elements(test.got('n622') -> 'accepted') e));

-- The P.12 control: a price only with a confirmed agreement for the day; a role without a price, none; a
-- projectleider none at all.
select test.keep('n623a', propose_crew_agreement(test.id('P'), test.id('scC'), null, null, current_date, current_date + 31,
  jsonb_build_array(jsonb_build_object('workRoleId', test.id('wrP4'), 'rateCents', 3500, 'rateUnit', 'hour')),
  '{"surcharge_evening_pct": 125}', 'Zoals besproken'));
select test.put('agC1', (test.got('n623a') ->> 'agreementId')::uuid);
set role authenticated;
select test.as('P');
select test.keep('n623p', jsonb_build_object('proposed', crew_agreement_price(test.id('scC'), test.id('rP12'), current_date + 10)));
reset role;
select test.as('-');
select test.keep('n623c', respond_to_crew_agreement(test.id('QO'), test.id('agC1'), true));
set role authenticated;
select test.as('P');
select test.keep('n623', jsonb_build_object(
  'day', crew_agreement_price(test.id('scC'), test.id('rP12'), current_date + 10),
  'noRate', crew_agreement_price(test.id('scC'), test.id('rP12b'), current_date + 10),
  'after', crew_agreement_price(test.id('scC'), test.id('rP12'), current_date + 40),
  'before', crew_agreement_price(test.id('scC'), test.id('rP12'), current_date - 1)));
select test.ok('N623 een prijs alleen met een bevestigde afspraak voor die dag; een rol zonder prijs heeft er geen',
  test.got('n623p') -> 'proposed' = 'null'::jsonb and test.got('n623c') ->> 'code' = 'ok'
  and (test.got('n623') -> 'day' ->> 'rateCents')::int = 3500 and test.got('n623') -> 'day' ->> 'rateUnit' = 'hour'
  and test.got('n623') -> 'day' ->> 'agreementId' = test.id('agC1')::text
  and (test.got('n623') -> 'day' -> 'surcharges' ->> 'surcharge_evening_pct')::int = 125
  and test.got('n623') -> 'noRate' = 'null'::jsonb and test.got('n623') -> 'after' = 'null'::jsonb
  and test.got('n623') -> 'before' = 'null'::jsonb);
select test.as('L');
select test.ok('N624 een projectleider ziet nergens een prijs: geen prijs, geen afspraak, geen relatie, geen lijst en geen paneel',
  crew_agreement_price(test.id('scC'), test.id('rP12'), current_date + 10) is null
  and (select count(*) from crew_agreements) = 0 and (select count(*) from crew_agreement_rates) = 0
  and (select count(*) from crew_agreement_proposals) = 0 and (select count(*) from supplier_connections) = 0
  and supplier_overview(test.id('A')) is null and crew_agreement_detail(test.id('agC1')) is null);
select test.as('QL');
select test.ok('N624b ook bij de leverancier ziet een projectleider de afspraak niet',
  (select count(*) from crew_agreements) = 0 and supplier_overview(test.id('Q')) is null
  and crew_agreement_detail(test.id('agC1')) is null);
reset role;
select test.as('-');
select test.keep('n625', jsonb_build_object(
  'proposed', (select jsonb_agg(to_jsonb(r)) from crew_mail_rows(test.ids_of('n623a')) r),
  'confirmed', (select jsonb_agg(to_jsonb(r)) from crew_mail_rows(test.ids_of('n623c')) r)));
select test.ok('N625 de mail van een voorstel en een bevestiging: wie, het andere bedrijf, de eerste dag, en de groep per kant',
  jsonb_array_length(test.got('n625') -> 'proposed') = 2
  and (select bool_and(e ->> 'kind' = 'supplier_proposed' and e ->> 'group' = 'crew' and e ->> 'actor_name' = person_name(test.id('P'))
                       and e ->> 'agreement_id' = test.id('agC1')::text)
         from jsonb_array_elements(test.got('n625') -> 'proposed') e)
  and jsonb_array_length(test.got('n625') -> 'confirmed') = test.managers('A') + 2
  and (select count(*) from jsonb_array_elements(test.got('n625') -> 'confirmed') e
        where e ->> 'audience' = 'hiring' and e ->> 'group' = 'planning' and e ->> 'org_name' = 'Crew C') = test.managers('A')
  and (select count(*) from jsonb_array_elements(test.got('n625') -> 'confirmed') e
        where e ->> 'audience' = 'supplier' and e ->> 'group' = 'crew' and e ->> 'org_name' = org_display_name(test.id('A'))) = 2
  and (select bool_and((e ->> 'date')::date = current_date and e ->> 'actor_name' = person_name(test.id('QO')))
         from jsonb_array_elements(test.got('n625') -> 'confirmed') e)
  and test.no_price(test.ids_of('n620a') || test.ids_of('n623a') || test.ids_of('n623c')));
select test.ok('N626 de melding van een bevestiging noemt de eerste dag, zonder prijs',
  (select bool_and(notification_item(n) -> 'vars' ->> 'date' = current_date::text
                   and notification_item(n) -> 'vars' ->> 'orgName' is not null
                   and position('3500' in test.plain((notification_item(n) -> 'vars')::text)) = 0)
     from notifications n where n.kind = 'supplier_confirmed' and n.subject_id = test.id('agC1')));
set role authenticated;
select test.as('QO');
select test.keep('n627s', crew_agreement_detail(test.id('agC1')));
select test.as('P');
select test.keep('n627h', crew_agreement_detail(test.id('agC1')));
select test.ok('N627 het paneel zegt van welke kant je kijkt, de stand van de relatie en de naam van de ander',
  test.got('n627s') ->> 'side' = 'supplier' and test.got('n627s') ->> 'otherName' = test.got('n622') -> 'added' -> 0 ->> 'org_name'
  and test.got('n627s') ->> 'connectionState' = 'active' and (test.got('n627s') -> 'rates' -> 0 ->> 'rateCents')::int = 3500
  and test.got('n627h') ->> 'side' = 'hiring_org' and test.got('n627h') ->> 'otherName' = 'Crew C'
  and test.got('n627h') ->> 'state' = 'confirmed');
reset role;
select test.as('-');

-- Een maand voor het einde (J10 5): 31 days away nothing; a confirmed agreement that takes over the next day, nothing.
select test.keep('n628', jsonb_build_object('far', to_jsonb(crew_agreements_ending())));
select test.keep('n628a', propose_crew_agreement(test.id('P'), test.id('scC'), null, null, current_date + 32, current_date + 120,
  jsonb_build_array(jsonb_build_object('workRoleId', test.id('wrP4'), 'rateCents', 4000, 'rateUnit', 'hour')), null, null));
select test.put('agC2', (test.got('n628a') ->> 'agreementId')::uuid);
select respond_to_crew_agreement(test.id('QO'), test.id('agC2'), true);
update crew_agreements set valid_until = current_date + 30 where id = test.id('agC1');
update crew_agreements set valid_from = current_date + 31 where id = test.id('agC2');
select test.keep('n628', test.got('n628') || jsonb_build_object('next', to_jsonb(crew_agreements_ending())));
select test.ok('N628 een maand voor het einde: op 31 dagen niets, en niets als de volgende afspraak de dag erna ingaat',
  (select state = 'confirmed' from crew_agreements where id = test.id('agC2'))
  and not exists (select 1 from notifications where kind = 'supplier_ending' and subject_id in (test.id('agC1'), test.id('agC2'))));
-- The next one ends from its first day, so it never holds: now both sides hear that the first one runs out.
select test.keep('n629e', end_crew_agreement(test.id('P'), test.id('agC2'), current_date + 31));
select test.keep('n629', to_jsonb(crew_agreements_ending()));
select test.ok('N629 dertig dagen voor de laatste dag horen eigenaar en planners van beide kanten het, een keer, met de laatste dag',
  test.got('n629e') ->> 'code' = 'ok'
  and (select count(*) from notifications where kind = 'supplier_ending' and subject_id = test.id('agC1') and reminder_day = current_date
         and profile_id in (test.id('O'), test.id('P'), test.id('QO'), test.id('QP'))) = 4
  and (select count(*) from notifications where kind = 'supplier_ending' and subject_id = test.id('agC1')) = test.managers('A') + 2
  and (select count(*) from notifications where kind = 'supplier_ending' and subject_id = test.id('agC2') and reminder_day is not null) = 0
  and (select bool_and(notification_item(n) -> 'vars' ->> 'date' = (current_date + 30)::text)
         from notifications n where n.kind = 'supplier_ending' and n.subject_id = test.id('agC1')));
select test.keep('n630', jsonb_build_object('again', to_jsonb(crew_agreements_ending()), 'pending', to_jsonb(pending_crew_mails())));
select test.ok('N630 de volgende dag niet nog een keer; send-reminders mailt alleen wat het zelf maakte',
  jsonb_array_length(test.got('n630') -> 'again') = 0
  and (select array_agg(x #>> '{}' order by x #>> '{}') from jsonb_array_elements(test.got('n630') -> 'pending') x)
      = (select array_agg(id::text order by id::text) from notifications where kind = 'supplier_ending' and subject_id = test.id('agC1')));
select test.keep('n631', jsonb_build_object(
  'reminder', (select jsonb_agg(to_jsonb(r)) from crew_mail_rows(array(select (x #>> '{}')::uuid
                 from jsonb_array_elements(test.got('n630') -> 'pending') x)) r),
  'early', (select jsonb_agg(to_jsonb(r)) from crew_mail_rows(test.ids_of('n629e')) r)));
select reminder_emailed(id) from notifications where kind = 'supplier_ending' and subject_id = test.id('agC1');
select test.ok('N631 de mail van het aflopen: de laatste dag, de groep per kant, geen prijs; daarna staat hij als gemaild',
  jsonb_array_length(test.got('n631') -> 'reminder') = test.managers('A') + 2
  and (select bool_and((e ->> 'date')::date = current_date + 30 and e ->> 'actor_name' is null
                       and e ->> 'group' = case e ->> 'audience' when 'hiring' then 'planning' else 'crew' end)
         from jsonb_array_elements(test.got('n631') -> 'reminder') e)
  and (select count(*) from jsonb_array_elements(test.got('n631') -> 'reminder') e where e ->> 'audience' = 'supplier') = 2
  and jsonb_array_length(test.got('n631') -> 'early') = 2
  and (select bool_and(e ->> 'actor_name' = person_name(test.id('P')) and (e ->> 'date')::date = current_date + 31
                       and e ->> 'audience' = 'supplier')
         from jsonb_array_elements(test.got('n631') -> 'early') e)
  and test.no_price(array(select id from notifications where kind like 'supplier\_%'))
  and cardinality(pending_crew_mails()) = 0);
-- Ended early with a last day 20 days away: the reminder comes within the month too, and who heard of the end
-- does not hear it again.
select test.keep('n632a', create_supplier_invite(test.id('X'), test.id('Xorg'), 'Crew C', 'QP@test.nl', null));
select test.put('scX', (test.got('n632a') ->> 'connectionId')::uuid);
select accept_supplier_connection(test.id('QP'), test.id('scX'));
select test.put('agX', (propose_crew_agreement(test.id('X'), test.id('scX'), null, null, current_date, current_date + 90,
  jsonb_build_array(jsonb_build_object('workRoleId', test.id('wrX'), 'rateCents', 4500, 'rateUnit', 'hour')), null, null) ->> 'agreementId')::uuid);
select respond_to_crew_agreement(test.id('QO'), test.id('agX'), true);
select test.keep('n632e', end_crew_agreement(test.id('X'), test.id('agX'), current_date + 21));
select crew_agreements_ending();
select test.ok('N632 eerder beeindigd op twintig dagen: binnen de maand komt het ook; wie dat al hoorde, hoort het niet nog een keer; de ander wel',
  jsonb_array_length(test.got('n632e') -> 'notificationIds') = 2
  and (select count(*) from notifications where kind = 'supplier_ending' and subject_id = test.id('agX')
         and profile_id in (test.id('QO'), test.id('QP'))) = 2
  and (select count(*) from notifications where kind = 'supplier_ending' and subject_id = test.id('agX')
         and reminder_day is not null and profile_id in (test.id('QO'), test.id('QP'))) = 0
  and (select count(*) from notifications where kind = 'supplier_ending' and subject_id = test.id('agX')
         and reminder_day is not null and profile_id = test.id('X')) = 1
  and (select bool_and(notification_item(n) -> 'vars' ->> 'date' = (current_date + 20)::text)
         from notifications n where n.kind = 'supplier_ending' and n.subject_id = test.id('agX')));
-- Ended before it held, or from today: the bell and the mail never name a day before it starts or a day that passed.
select test.put('agY', (propose_crew_agreement(test.id('X'), test.id('scX'), null, null, current_date + 40, current_date + 60,
  jsonb_build_array(jsonb_build_object('workRoleId', test.id('wrX'), 'rateCents', 4500, 'rateUnit', 'hour')), null, null) ->> 'agreementId')::uuid);
select respond_to_crew_agreement(test.id('QO'), test.id('agY'), true);
select test.keep('n637e', end_crew_agreement(test.id('X'), test.id('agY'), current_date + 1));
select test.keep('n637', jsonb_build_object(
  'before', (select jsonb_agg(notification_item(n) -> 'vars' ->> 'date') from notifications n
              where n.kind = 'supplier_ending' and n.subject_id = test.id('agY')),
  'mail', (select jsonb_agg(r.date) from crew_mail_rows(test.ids_of('n637e')) r)));
update crew_agreements set valid_from = current_date - 5, ended_from = current_date where id = test.id('agY');
select test.ok('N637 eerder beeindigd voor de eerste dag noemt de eerste dag, vanaf vandaag noemt vandaag; de melding opent de afspraak',
  test.got('n637e') ->> 'code' = 'ok'
  and (select bool_and(notification_item(n) -> 'target' ->> 'agreementId' = test.id('agY')::text
                       and notification_item(n) -> 'target' ->> 'supplierConnectionId' = test.id('scX')::text)
         from notifications n where n.subject_id = test.id('agY')) and jsonb_array_length(test.got('n637e') -> 'notificationIds') = 2
  and (select bool_and(x #>> '{}' = (current_date + 40)::text) from jsonb_array_elements(test.got('n637') -> 'before') x)
  and (select bool_and((x #>> '{}')::date = current_date + 40) from jsonb_array_elements(test.got('n637') -> 'mail') x)
  and jsonb_array_length(test.got('n637') -> 'mail') = 2
  and (select bool_and(notification_item(n) -> 'vars' ->> 'date' = current_date::text)
         from notifications n where n.kind = 'supplier_ending' and n.subject_id = test.id('agY'))
  and (select bool_and(r.date = current_date) from crew_mail_rows(test.ids_of('n637e')) r));

-- The row (J10 4): during a replacement proposal the roles of the agreement that holds today still count; ended early
-- and over, it is ended and not expired; the panel lists as earlier only what came before.
select test.put('agZ', (propose_crew_agreement(test.id('X'), test.id('scX'), null, test.id('agX'), current_date + 5, current_date + 80,
  jsonb_build_array(jsonb_build_object('workRoleId', test.id('wrX'), 'rateCents', 4600, 'rateUnit', 'hour')), null, null) ->> 'agreementId')::uuid);
select test.keep('n638', jsonb_build_object('proposed', crew_agreement_word(test.id('scX'), 'hiring_org')));
select respond_to_crew_agreement(test.id('QO'), test.id('agZ'), false);
update crew_agreements set valid_from = current_date - 20, ended_from = current_date - 6 where id = test.id('agX');
select test.keep('n638', test.got('n638') || jsonb_build_object('ended', crew_agreement_word(test.id('scX'), 'supplier')));
set role authenticated;
select test.as('X');
select test.keep('n638', test.got('n638') || jsonb_build_object(
  'earlierY', crew_agreement_detail(test.id('agY')) -> 'earlier', 'earlierX', crew_agreement_detail(test.id('agX')) -> 'earlier'));
reset role;
select test.as('-');
select test.ok('N638 de rij telt tijdens een voorstel de rollen die gelden, eerder beeindigd is beeindigd, en eerder is alleen wat ervoor lag',
  test.got('n638') -> 'proposed' ->> 'word' = 'proposed' and (test.got('n638') -> 'proposed' ->> 'roles')::int = 1
  and test.got('n638') -> 'ended' ->> 'word' = 'ended' and test.got('n638') -> 'ended' ->> 'endedFrom' = current_date::text
  and test.got('n638') -> 'ended' ->> 'id' = test.id('agY')::text
  and jsonb_array_length(test.got('n638') -> 'earlierY') = 1 and test.got('n638') -> 'earlierY' -> 0 ->> 'id' = test.id('agX')::text
  and jsonb_array_length(test.got('n638') -> 'earlierX') = 0);

-- The audit: who added, accepted and confirmed (J10 8).
select test.ok('N633 de relatie en de afspraak staan in de audit van het bedrijf, met wie het deed',
  (select count(*) from audit_log where table_name = 'supplier_connections' and record_id = test.id('scC') and action = 'insert'
         and actor_id = test.id('P') and org_id = test.id('A')) = 1
  and (select count(*) from audit_log where table_name = 'supplier_connections' and record_id = test.id('scC') and action = 'update'
         and actor_id = test.id('QO') and after ->> 'state' = 'active' and before ->> 'state' = 'invited') = 1
  and (select count(*) from audit_log where table_name = 'crew_agreements' and record_id = test.id('agC1') and action = 'update'
         and actor_id = test.id('QO') and org_id = test.id('A') and after ->> 'state' = 'confirmed' and before ->> 'state' = 'proposed') = 1
  and (select count(*) from audit_log where table_name = 'crew_agreements' and record_id = test.id('agX') and org_id = test.id('Xorg')) >= 2);

-- Uitzetten: not while a request is open; after withdrawing it, yes.
select test.keep('n634r', request_crew(test.id('P'), test.id('scC'),
  jsonb_build_array(jsonb_build_object('shiftId', test.id('shP12'), 'roleId', test.id('rP12'), 'count', 1)), null));
set role authenticated;
select test.as('QO');
select test.keep('n634', jsonb_build_object('busy', set_crew_supply(test.id('Q'), false)));
reset role;
select test.as('-');
select withdraw_crew_request(test.id('P'), (test.got('n634r') ->> 'requestId')::uuid);
set role authenticated;
select test.as('QO');
select test.keep('n634', test.got('n634') || jsonb_build_object('off', set_crew_supply(test.id('Q'), false)));
reset role;
select test.as('-');
select test.ok('N634 Crew leveren uitzetten kan niet zolang er een aanvraag openstaat, daarna wel, met de audit',
  test.got('n634r') ->> 'code' = 'ok' and test.got('n634') ->> 'busy' = 'conflict' and test.got('n634') ->> 'off' = 'ok'
  and not (select can_supply_crew from organizations where id = test.id('Q'))
  and (select count(*) from audit_log where table_name = 'organizations' and record_id = test.id('Q')) = 2
  and propose_crew_agreement(test.id('P'), test.id('scC'), null, null, current_date + 130, current_date + 200,
        jsonb_build_array(jsonb_build_object('workRoleId', test.id('wrP4'), 'rateCents', 1, 'rateUnit', 'hour')), null, null) ->> 'code' = 'closed');
set role authenticated;
select test.as('P');
select test.ok('N635 de browser roept de herinnering, het aflopen en de mails niet aan',
  test.throws($$select remind_supplier_invite(auth.uid(), test.id('scC'))$$)
  and test.throws($$select crew_agreements_ending()$$) and test.throws($$select pending_crew_mails()$$)
  and test.throws($$select * from crew_mail_rows(array[gen_random_uuid()])$$)
  and test.throws($$select disable_hiring_without_crew(test.id('A'))$$)
  and test.throws($$select notification_item_without_crew_dates(n) from notifications n limit 1$$));
reset role;
select test.as('-');
set role anon;
select test.ok('N636 zonder inloggen zet niemand Crew leveren aan',
  test.throws($$select set_crew_supply(gen_random_uuid(), true)$$));
reset role;
select test.as('-');

-- ------------------------------------------------------------------ P.13a crew aanvragen en leveren (0084)
-- Q supplies crew again. QE1 has the role crew, QE2 and QE3 are employees of Q; all three are in the crew. Company
-- A asks Q for 6 slots over 3 days on project prQ13, which L leads. The role asks for VCA Basis: QE1 has it.
reset role;
select test.as('-');
insert into test.ids select k, gen_random_uuid() from unnest(array['QE1','QE2','QE3']) k;
insert into auth.users (id, email) select id, key || '@test.nl' from test.ids where key in ('QE1','QE2','QE3');
insert into profiles (id, first_name, last_name, email) select id, key, 'Test', key || '@test.nl' from test.ids
 where key in ('QE1','QE2','QE3');
-- Never a price, a rate, a surcharge, a message or a note in what a mail of a request gets.
create function test.no_price_req(p_ids uuid[]) returns boolean language sql stable security definer as $$
  select not exists (select 1 from public.crew_request_mail_rows(p_ids) r, jsonb_object_keys(to_jsonb(r)) k
                      where k ~ '(cent|rate|price|surcharge|note|amount|message)')
     and coalesce((select bool_and(position('3500' in test.plain(v)) = 0 and position('Graag op tijd' in v) = 0
                                   and position('Geen mensen vrij' in v) = 0 and position('Toch niet' in v) = 0)
                     from public.crew_request_mail_rows(p_ids) r
                     cross join lateral (select (to_jsonb(r) - 'notification_id' - 'project_id' - 'crew_request_id')::text as v) t),
                  true) $$;
-- What the company reads of a crew slot: exactly the name and whether a certificate is missing (J12 7), and since U.7
-- the id of the place for Terugsturen (0107), which says nothing about who he is.
create function test.names_only(p_project uuid) returns boolean language sql stable as $$
  select coalesce(bool_and((select array_agg(k order by k) from jsonb_object_keys(s) k)
                           = array['assignmentId', 'chosen', 'missing', 'name', 'requestId', 'roleId', 'shiftId', 'slotId', 'state']::text[]), true)
    from jsonb_array_elements(public.crew_request_names(p_project) -> 'slots') s $$;
create function test.req_rows(k text) returns jsonb language sql stable security definer as $$
  select coalesce(jsonb_agg(to_jsonb(r)), '[]') from public.crew_request_mail_rows(test.ids_of(k)) r $$;
create function test.plan_rows(k text) returns integer language sql stable security definer as $$
  select count(*)::int from public.planning_mail_rows(test.ids_of(k)) $$;
create function test.recip() returns integer language sql stable security definer as $$
  select count(*)::int from public.planning_recipients(test.id('prQ13')) $$;
create function test.slot(k text) returns jsonb language sql stable security definer as $$
  select to_jsonb(a) from public.shift_assignments a where a.id = test.id(k) $$;

-- Crew leveren since (H4 4): set the first time it went on (N617), and on, off and on again keeps that moment.
select test.keep('n639', jsonb_build_object('before', (select crew_supply_since from organizations where id = test.id('Q'))));
set role authenticated;
select test.as('QO');
select test.keep('n639', test.got('n639') || jsonb_build_object('on', set_crew_supply(test.id('Q'), true),
  'direct', test.throws($$update organizations set crew_supply_since = null where id = test.id('Q')$$)));
select test.as('QP');
select test.keep('n639', test.got('n639') || jsonb_build_object(
  'read', (select crew_supply_since is not null from organizations where id = test.id('Q'))));
reset role;
select test.as('-');
select test.ok('N639 Crew leveren staat aan sinds de eerste keer; uit en weer aan verandert dat niet, nooit aan blijft leeg, de browser zet het niet',
  test.got('n639') ->> 'on' = 'ok' and (test.got('n639') ->> 'direct')::boolean and (test.got('n639') ->> 'read')::boolean
  and (test.got('n639') ->> 'before')::timestamptz
      = (select min(occurred_at) from audit_log where table_name = 'organizations' and record_id = test.id('Q'))
  and (select crew_supply_since = (test.got('n639') ->> 'before')::timestamptz and can_supply_crew
         from organizations where id = test.id('Q'))
  and (select crew_supply_since is not null and not can_supply_crew from organizations where id = test.id('QZorg'))
  and (select crew_supply_since is null from organizations where id = test.id('QD')));

-- The crew of Q and the project of A.
set role authenticated;
select test.as('QO');
select test.put('wrQ', id) from save_work_role(test.id('Q'), null, 'Stagehand', '[]');
select test.as('O');
select test.put('prQ13', create_project(test.id('A'), 'Crew P13', current_date + 10, current_date + 12));
select test.put('rQ13', add_project_role(test.id('prQ13'), test.id('A'), test.id('wrP4')));
reset role;
select test.as('-');
insert into project_role_certificates (project_role_id, type_key) values (test.id('rQ13'), 'vca_basic');
insert into project_leads (project_id, profile_id) values (test.id('prQ13'), test.id('L'));
insert into org_members (org_id, profile_id, role) values
  (test.id('Q'), test.id('QE1'), 'crew'), (test.id('Q'), test.id('QE2'), 'employee'), (test.id('Q'), test.id('QE3'), 'employee');
insert into profile_certificates (profile_id, type_key, valid_until) values (test.id('QE1'), 'vca_basic', current_date + 400);
select test.put('cmQE1', c.id) from crew_members c join org_members m on m.id = c.org_member_id where m.profile_id = test.id('QE1');
select set_crew_member_roles(test.id('QP'), test.id('cmQE1'), array[test.id('wrQ')], '{}');
select test.put('cmQE2', (add_crew_member(test.id('QP'), test.id('Q'),
  (select id from org_members where profile_id = test.id('QE2')), null, array[test.id('wrQ')]) ->> 'crewMemberId')::uuid);
select test.put('cmQE3', (add_crew_member(test.id('QP'), test.id('Q'),
  (select id from org_members where profile_id = test.id('QE3')), null, array[test.id('wrQ')]) ->> 'crewMemberId')::uuid);
select test.put('shQa', (save_shift(test.id('P'), test.id('prQ13'), null, current_date + 10, 'Opbouw', '08:00', '17:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rQ13'), 'count', 2))) ->> 'shiftId')::uuid);
select test.put('shQb', (save_shift(test.id('P'), test.id('prQ13'), null, current_date + 11, 'Show', '08:00', '17:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rQ13'), 'count', 2))) ->> 'shiftId')::uuid);
select test.put('shQc', (save_shift(test.id('P'), test.id('prQ13'), null, current_date + 12, 'Afbouw', '08:00', '17:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rQ13'), 'count', 2))) ->> 'shiftId')::uuid);
select test.put('shQd', (save_shift(test.id('P'), test.id('prQ13'), null, current_date + 12, 'Laden', '18:00', '22:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rQ13'), 'count', 3))) ->> 'shiftId')::uuid);
select test.put('shQe', (save_shift(test.id('P'), test.id('prQ13'), null, current_date + 11, 'Nacht', '22:00', '06:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rQ13'), 'count', 1))) ->> 'shiftId')::uuid);

-- The request: 6 slots over 3 days (J2 Crew aanvragen), and the inbox of the supplier (J11).
select test.keep('n640r', request_crew(test.id('P'), test.id('scC'), jsonb_build_array(
  jsonb_build_object('shiftId', test.id('shQa'), 'roleId', test.id('rQ13'), 'count', 2),
  jsonb_build_object('shiftId', test.id('shQb'), 'roleId', test.id('rQ13'), 'count', 2),
  jsonb_build_object('shiftId', test.id('shQc'), 'roleId', test.id('rQ13'), 'count', 2)), 'Graag op tijd'));
select test.put('crQ1', (test.got('n640r') ->> 'requestId')::uuid);
select test.put('sQ' || x.sh || x.n, x.id) from (
  select s.id, case s.shift_id when test.id('shQa') then 'a' when test.id('shQb') then 'b' else 'c' end as sh,
         row_number() over (partition by s.shift_id order by s.id) as n
    from crew_request_slots s where s.crew_request_id = test.id('crQ1')) x;
select test.put('aQ' || substr(k.key, 3), a.id) from test.ids k join shift_assignments a on a.crew_request_slot_id = k.id
 where k.key ~ '^sQ[abc][12]$';
set role authenticated;
select test.as('QP');
select test.keep('n640', (select e from jsonb_array_elements(crew_requests_for_supplier(test.id('Q'))) e
                           where e ->> 'id' = test.id('crQ1')::text));
reset role;
select test.as('-');
select test.keep('n640m', test.req_rows('n640r'));
select test.ok('N640 de aanvraag: 6 plekken over 3 dagen; de leverancier ziet hem in Aanvragen en krijgt een mail, nergens een prijs',
  test.got('n640r') ->> 'code' = 'ok' and (test.got('n640r') ->> 'slots')::int = 6
  and (select count(*) from crew_request_slots where crew_request_id = test.id('crQ1') and rate_cents = 3500) = 6
  and test.got('n640') ->> 'firstDay' = (current_date + 10)::text and test.got('n640') ->> 'lastDay' = (current_date + 12)::text
  and (test.got('n640') ->> 'shifts')::int = 3 and test.got('n640') -> 'asked' = '[{"role": "Stagehand", "count": 6}]'::jsonb
  and test.got('n640') ->> 'word' = 'new' and (test.got('n640') ->> 'total')::int = 6 and (test.got('n640') ->> 'filled')::int = 0
  and (test.got('n640') ->> 'hasAgreement')::boolean and test.plain(test.got('n640')::text) not like '%3500%'
  and jsonb_array_length(test.got('n640m')) = 2
  and (select bool_and(e ->> 'kind' = 'crew_request_received' and e ->> 'audience' = 'supplier' and e ->> 'group' = 'crew'
                       and e ->> 'org_name' = org_display_name(test.id('A')) and e ->> 'actor_name' = person_name(test.id('P'))
                       and e ->> 'project_name' = 'Crew P13' and e ->> 'first_day' = (current_date + 10)::text
                       and e ->> 'last_day' = (current_date + 12)::text and e ->> 'crew_request_id' = test.id('crQ1')::text)
         from jsonb_array_elements(test.got('n640m')) e)
  and (select array_agg(lower(e ->> 'to_email') order by e ->> 'to_email') from jsonb_array_elements(test.got('n640m')) e)
      = array['qo@test.nl', 'qp@test.nl']
  and test.no_price_req(test.ids_of('n640r')));

-- Two employees on the 6 slots: one call for the same slot on all days. A crewlid stands on a shift only once.
set role authenticated;
select test.as('QP');
select view_crew_request(test.id('crQ1'));
reset role;
select test.as('-');
select test.keep('n641', jsonb_build_object(
  'twice', assign_crew_member(test.id('QP'), array[test.id('sQa1'), test.id('sQa2')], test.id('cmQE1')) ->> 'code'));
select test.keep('n641a', assign_crew_member(test.id('QP'), array[test.id('sQa1'), test.id('sQb1'), test.id('sQc1')], test.id('cmQE1')));
select test.keep('n641', test.got('n641') || jsonb_build_object(
  'again', assign_crew_member(test.id('QP'), array[test.id('sQa2')], test.id('cmQE1')) ->> 'code'));
select test.keep('n641b', assign_crew_member(test.id('QP'), array[test.id('sQa2'), test.id('sQb2'), test.id('sQc2')], test.id('cmQE2')));
set role authenticated;
select test.as('QP');
select test.keep('n641', test.got('n641') || jsonb_build_object('row', (select e from jsonb_array_elements(crew_requests_for_supplier(test.id('Q'))) e
                                                                         where e ->> 'id' = test.id('crQ1')::text)));
reset role;
select test.as('-');
select test.ok('N641 6 plekken over 3 dagen met 2 mensen in dienst; een crewlid staat niet twee keer op een shift',
  test.got('n641') ->> 'twice' = 'invalid' and test.got('n641') ->> 'again' = 'invalid'
  and test.got('n641a') ->> 'code' = 'ok' and (test.got('n641a') ->> 'assigned')::int = 3
  and test.got('n641b') ->> 'code' = 'ok'
  and test.got('n641') -> 'row' ->> 'word' = 'answered' and (test.got('n641') -> 'row' ->> 'filled')::int = 6
  and (select count(*) from crew_request_slots where crew_request_id = test.id('crQ1') and state = 'member') = 6
  and (select count(*) from shift_assignments a join crew_request_slots s on s.id = a.crew_request_slot_id
        where s.crew_request_id = test.id('crQ1') and a.state = 'crew') = 6
  and (select count(*) from notifications n where n.id = any(test.ids_of('n641a')) and n.kind = 'shift_planned'
         and n.profile_id = test.id('QE1') and n.org_id = test.id('Q')) = 1
  and (select count(*) from notifications n where n.id = any(test.ids_of('n641a')) and n.kind = 'crew_request_names') = test.recip()
  and (select count(*) from notifications n where n.id = any(test.ids_of('n641b')) and n.kind = 'crew_request_new_name'
         and n.profile_id in (test.id('O'), test.id('P'), test.id('L'))) = 3);

-- Since U.9 the names stand on the places once the company chose them.
select test.keep('n641c', (select jsonb_agg(choose_crew_name_as(test.id('P'), a.id) ->> 'code' order by a.id)
  from shift_assignments a join crew_request_slots s on s.id = a.crew_request_slot_id
 where s.crew_request_id = test.id('crQ1') and a.state = 'crew'));
-- The control of P.13: per slot the company reads only the name and whether a certificate is missing.
set role authenticated;
select test.as('P');
select test.keep('n642', jsonb_build_object('names', crew_request_names(test.id('prQ13')), 'only', test.names_only(test.id('prQ13')),
  'people', (select coalesce(jsonb_agg(p), '[]') from jsonb_array_elements(project_planning(test.id('prQ13')) -> 'shifts') s,
                                    jsonb_array_elements(s -> 'people') p where p ->> 'kind' = 'crew'),
  'slots', (select count(*) from crew_request_slots), 'crew', (select count(*) from crew_members),
  'detail', crew_request_detail(test.id('crQ1')), 'inbox', crew_requests_for_supplier(test.id('Q')),
  'candidates', crew_candidates(test.id('crQ1'), array[test.id('sQa1')]), 'list', crew_list(test.id('Q')),
  'member', crew_member_detail(test.id('cmQE1'))));
reset role;
select test.as('-');
select test.ok('N642 het bedrijf leest per plek alleen de naam en of een vereist certificaat ontbreekt; niet in dienst of zzp''er, geen prijs, rol of klus',
  (test.got('n642') ->> 'only')::boolean and jsonb_array_length(test.got('n642') -> 'names' -> 'slots') = 6
  and (select count(*) from jsonb_array_elements(test.got('n642') -> 'names' -> 'slots') s
        where s ->> 'name' = 'QE1 Test' and not (s ->> 'missing')::boolean and s ->> 'state' = 'crew') = 3
  and (select count(*) from jsonb_array_elements(test.got('n642') -> 'names' -> 'slots') s
        where s ->> 'name' = 'QE2 Test' and (s ->> 'missing')::boolean) = 3
  and test.plain(test.got('n642') -> 'names' ->> 'requests') not like '%3500%' and test.got('n642') ->> 'names' not like '%employee%'
  and test.got('n642') ->> 'names' not like '%worker%' and test.got('n642') ->> 'names' not like '%booking%'
  and test.got('n642') ->> 'names' not like '%Stagehand%' and test.got('n642') ->> 'names' not like '%rate%'
  and jsonb_array_length(test.got('n642') -> 'people') = 6
  and (select bool_and(p -> 'bookingId' = 'null'::jsonb and p -> 'memberId' = 'null'::jsonb and p -> 'clash' = 'null'::jsonb)
         from jsonb_array_elements(test.got('n642') -> 'people') p)
  and (test.got('n642') ->> 'slots')::int = 0 and (test.got('n642') ->> 'crew')::int = 0
  and test.got('n642') -> 'detail' = 'null'::jsonb and test.got('n642') -> 'inbox' = 'null'::jsonb
  and test.got('n642') -> 'candidates' = 'null'::jsonb and test.got('n642') -> 'list' = 'null'::jsonb
  and test.got('n642') -> 'member' = 'null'::jsonb);

-- The projectleider sees the names and the request, never a price (J2 7, E00 1).
set role authenticated;
select test.as('L');
select test.keep('n643', jsonb_build_object('names', crew_request_names(test.id('prQ13')),
  'price', crew_agreement_price(test.id('scC'), test.id('rQ13'), current_date + 10),
  'requests', (select count(*) from crew_requests), 'detail', crew_request_detail(test.id('crQ1'))));
select test.as('P');
select test.keep('n643', test.got('n643') || jsonb_build_object(
  'planner', crew_agreement_price(test.id('scC'), test.id('rQ13'), current_date + 10) ->> 'rateCents'));
reset role;
select test.as('-');
select test.ok('N643 de projectleider ziet de aanvraag en de namen zonder prijs; de planner ziet de prijs bij Crew aanvragen',
  jsonb_array_length(test.got('n643') -> 'names' -> 'slots') = 6
  and jsonb_array_length(test.got('n643') -> 'names' -> 'requests') = 1
  and test.plain(test.got('n643') ->> 'names') not like '%3500%' and test.got('n643') -> 'price' = 'null'::jsonb
  and (test.got('n643') ->> 'requests')::int = 0 and test.got('n643') -> 'detail' = 'null'::jsonb
  and test.got('n643') ->> 'planner' = '3500');

-- The mails of a placement: the crewlid with the supplier as the business, the company with the supplier and no
-- name. Names within an hour are one mail. planning_mail_rows leaves them alone.
select test.keep('n644', jsonb_build_object('a', test.req_rows('n641a'), 'plan', test.plan_rows('n641a') + test.plan_rows('n641b')));
select reminder_emailed(n.id) from notifications n where n.id = any(test.ids_of('n641a')) and n.kind = 'crew_request_names';
select test.keep('n644', test.got('n644') || jsonb_build_object('bundled', test.req_rows('n641b')));
update notifications set emailed_at = now() - interval '2 hours' where id = any(test.ids_of('n641a')) and kind = 'crew_request_names';
select test.keep('n644', test.got('n644') || jsonb_build_object('later', test.req_rows('n641b')));
select test.ok('N644 de mail van een plaatsing: het crewlid hoort het van de leverancier, het bedrijf krijgt namen zonder naam, binnen een uur een mail',
  (test.got('n644') ->> 'plan')::int = 0
  and (select count(*) from jsonb_array_elements(test.got('n644') -> 'a') e
        where e ->> 'kind' = 'shift_planned' and e ->> 'audience' = 'staff' and e ->> 'group' = 'planning'
          and e ->> 'to_email' = 'QE1@test.nl' and e ->> 'org_name' = 'Crew C' and e ->> 'project_name' = 'Crew P13'
          and jsonb_array_length(e -> 'shifts') = 3 and e -> 'shifts' -> 0 ->> 'start' = '08:00'
          and e -> 'shifts' -> 0 ->> 'day' = (current_date + 10)::text) = 1
  and (select count(*) from jsonb_array_elements(test.got('n644') -> 'a') e
        where e ->> 'kind' = 'crew_request_names' and e ->> 'audience' = 'hiring' and e ->> 'group' = 'planning'
          and e ->> 'org_name' = 'Crew C' and e -> 'person_name' = 'null'::jsonb and e ->> 'project_name' = 'Crew P13') = test.recip()
  and test.got('n644') ->> 'a' not like '%QE2%'
  and (select count(*) from jsonb_array_elements(test.got('n644') -> 'bundled') e where e ->> 'kind' = 'crew_request_new_name') = 0
  and (select count(*) from jsonb_array_elements(test.got('n644') -> 'bundled') e
        where e ->> 'kind' = 'shift_planned' and e ->> 'to_email' = 'QE2@test.nl' and e ->> 'org_name' = 'Crew C') = 1
  and (select count(*) from jsonb_array_elements(test.got('n644') -> 'later') e where e ->> 'kind' = 'crew_request_new_name') = test.recip()
  and test.no_price_req(test.ids_of('n641a')) and test.no_price_req(test.ids_of('n641b')));

-- A changed shift: until the supplier says Akkoord the old times hold for his people (mail.crew.shiftChanged).
select test.keep('n645a', save_shift(test.id('P'), test.id('prQ13'), test.id('shQa'), current_date + 10, 'Opbouw', '10:00', '19:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rQ13'), 'count', 2))));
select test.keep('n645m', test.req_rows('n645a'));
select test.keep('n645b', save_shift(test.id('P'), test.id('prQ13'), test.id('shQa'), current_date + 10, 'Opbouw', '11:00', '20:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rQ13'), 'count', 2))));
set role authenticated;
select test.as('QE1');
select test.keep('n645', jsonb_build_object('agenda', (select x ->> 'startsAt' from jsonb_array_elements(my_shifts(current_date, current_date + 60)) x
                                                     where x ->> 'id' = test.id('aQa1')::text)));
select test.as('QP');
select test.keep('n645', test.got('n645') || jsonb_build_object('slot', (select sl from jsonb_array_elements(crew_request_detail(test.id('crQ1')) -> 'shifts') sh,
                                    jsonb_array_elements(sh -> 'slots') sl where sl ->> 'id' = test.id('sQa1')::text)));
select test.as('P');
select test.keep('n645', test.got('n645') || jsonb_build_object('company', (select s ->> 'state' from jsonb_array_elements(crew_request_names(test.id('prQ13')) -> 'slots') s
                                                 where s ->> 'assignmentId' = test.id('aQa1')::text)));
reset role;
select test.as('-');
select test.keep('n645', test.got('n645') || jsonb_build_object('mail2', test.req_rows('n645b'),
  'before', test.slot('aQa2')));
select test.keep('n645r', respond_to_crew_shift_change(test.id('QP'), test.id('crQ1'), test.id('shQa')));
set role authenticated;
select test.as('QE1');
select test.keep('n645', test.got('n645') || jsonb_build_object('after', (select x ->> 'startsAt' from jsonb_array_elements(my_shifts(current_date, current_date + 60)) x
                                                     where x ->> 'id' = test.id('aQa1')::text)));
reset role;
select test.as('-');
select test.ok('N645 een gewijzigde shift: tot Akkoord gelden voor de crewleden de oude tijden, de mail zegt Was en Wordt, daarna de nieuwe',
  (test.got('n645') ->> 'agenda')::timestamptz = test.at(10, '08:00') and test.got('n645') ->> 'company' = 'crew_change'
  and (test.got('n645') -> 'slot' ->> 'wasStartsAt')::timestamptz = test.at(10, '08:00')
  and (test.got('n645') -> 'slot' ->> 'wasEndsAt')::timestamptz = test.at(10, '17:00')
  and (test.got('n645') -> 'before' ->> 'starts_at')::timestamptz = test.at(10, '08:00')
  and test.got('n645') -> 'before' ->> 'state' = 'crew_change'
  and jsonb_array_length(test.got('n645m')) = 2
  and (select bool_and(e ->> 'kind' = 'crew_request_shift_changed' and e ->> 'audience' = 'supplier' and e ->> 'group' = 'crew'
                       and e ->> 'org_name' = org_display_name(test.id('A')) and e -> 'shifts' -> 0 ->> 'start' = '10:00'
                       and e -> 'shifts' -> 0 ->> 'end' = '19:00' and e -> 'shifts' -> 0 ->> 'wasStart' = '08:00'
                       and e -> 'shifts' -> 0 ->> 'wasEnd' = '17:00' and e -> 'shifts' -> 0 ->> 'name' = 'Opbouw')
         from jsonb_array_elements(test.got('n645m')) e)
  and (select bool_and(e -> 'shifts' -> 0 ->> 'start' = '11:00' and e -> 'shifts' -> 0 ->> 'wasStart' = '08:00')
         from jsonb_array_elements(test.got('n645') -> 'mail2') e) and jsonb_array_length(test.got('n645') -> 'mail2') = 2
  and test.got('n645r') ->> 'code' = 'ok' and (test.got('n645') ->> 'after')::timestamptz = test.at(10, '11:00')
  and (select bool_and(test.slot(k) ->> 'state' = 'crew' and test.slot(k) -> 'starts_at' = 'null'::jsonb) from unnest(array['aQa1', 'aQa2']) k)
  and (select count(*) from notifications n where n.id = any(test.ids_of('n645r')) and n.kind = 'shift_changed'
         and n.profile_id in (test.id('QE1'), test.id('QE2'))) = 2
  and (select count(*) from jsonb_array_elements(test.req_rows('n645r')) e
        where e ->> 'kind' = 'shift_changed' and e ->> 'audience' = 'staff' and e ->> 'org_name' = 'Crew C'
          and e -> 'shifts' -> 0 ->> 'start' = '11:00') = 2
  and test.plan_rows('n645r') = 0 and test.no_price_req(test.ids_of('n645a')));

-- Afgemeld and Vervanger kiezen: the supplier hears who, the company without a name; the replacement takes the
-- times of now, also when the slot was open in between.
select test.keep('n646s', sign_off(test.id('QE2'), array[test.id('aQb2')]));
select test.keep('n646', jsonb_build_object('mail', test.req_rows('n646s'), 'plan', test.plan_rows('n646s'),
  'self', assign_crew_member(test.id('QP'), array[test.id('sQb2')], test.id('cmQE1')) ->> 'code'));
select test.keep('n646r', assign_crew_member(test.id('QP'), array[test.id('sQb2')], test.id('cmQE3')));
set role authenticated;
select test.as('P');
select test.keep('n646', test.got('n646') || jsonb_build_object('only', test.names_only(test.id('prQ13')),
  'name', (select s ->> 'name' from jsonb_array_elements(crew_request_names(test.id('prQ13')) -> 'slots') s
            where s ->> 'assignmentId' = test.id('aQb2')::text)));
reset role;
select test.as('-');
select test.keep('n646c', save_shift(test.id('P'), test.id('prQ13'), test.id('shQc'), current_date + 12, 'Afbouw', '09:00', '18:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rQ13'), 'count', 2))));
select unassign_crew_slot(test.id('QP'), array[test.id('sQc2')]);
select test.keep('n646', test.got('n646') || jsonb_build_object('open', test.slot('aQc2')));
select assign_crew_member(test.id('QP'), array[test.id('sQc2')], test.id('cmQE3'));
select test.keep('n646x', assign_crew_member(test.id('QP'), array[test.id('sQc1')], test.id('cmQE2')));
select test.ok('N646 afgemeld: de leverancier hoort wie, het bedrijf zonder naam; de vervanger staat op de tijden van nu',
  test.got('n646s') ->> 'code' = 'ok' and (test.got('n646') ->> 'plan')::int = 0
  and (select count(*) from jsonb_array_elements(test.got('n646') -> 'mail') e
        where e ->> 'kind' = 'shift_signed_off' and e ->> 'audience' = 'supplier' and e ->> 'group' = 'crew'
          and e ->> 'person_name' = 'QE2 Test' and e ->> 'org_name' = org_display_name(test.id('A'))
          and e -> 'shifts' -> 0 ->> 'name' = 'Show' and e -> 'shifts' -> 0 ->> 'day' = (current_date + 11)::text) = 2
  and (select count(*) from jsonb_array_elements(test.got('n646') -> 'mail') e
        where e ->> 'kind' = 'shift_signed_off_crew' and e ->> 'audience' = 'hiring' and e ->> 'group' = 'planning'
          and e ->> 'org_name' = 'Crew C' and e -> 'person_name' = 'null'::jsonb and e ->> 'crew_request_id' = test.id('crQ1')::text) = test.recip()
  and (select count(*) from jsonb_array_elements(test.got('n646') -> 'mail') e where e::text like '%QE2%') = 2
  and test.got('n646') ->> 'self' = 'invalid' and test.got('n646r') ->> 'code' = 'ok'
  and (test.got('n646') ->> 'only')::boolean and test.got('n646') ->> 'name' = 'QE3 Test'
  and (select count(*) from notifications n where n.id = any(test.ids_of('n646r')) and n.kind = 'crew_request_new_name') = test.recip()
  and test.got('n646') -> 'open' ->> 'state' = 'requested' and test.got('n646') -> 'open' -> 'starts_at' = 'null'::jsonb
  and test.slot('aQc2') ->> 'state' = 'crew' and test.slot('aQc2') -> 'starts_at' = 'null'::jsonb
  and test.got('n646x') ->> 'code' = 'ok' and test.slot('aQc1') ->> 'state' = 'crew' and test.slot('aQc1') -> 'starts_at' = 'null'::jsonb
  and (select count(*) from jsonb_array_elements(test.req_rows('n646x')) e
        where e ->> 'kind' = 'shift_removed' and e ->> 'audience' = 'staff' and e ->> 'to_email' = 'QE1@test.nl'
          and e ->> 'org_name' = 'Crew C' and e -> 'shifts' -> 0 ->> 'name' = 'Afbouw' and e -> 'shifts' -> 0 ->> 'start' = '09:00') = 1
  and test.plan_rows('n646x') = 0);

-- Niet te leveren and Aanvraag afwijzen: the company sees which slots and the message on the page, not in the
-- mail. A request whose first shift began with nobody on it is Verlopen.
select test.keep('n647r', request_crew(test.id('P'), test.id('scC'),
  jsonb_build_array(jsonb_build_object('shiftId', test.id('shQd'), 'roleId', test.id('rQ13'), 'count', 2)), null));
select test.put('crQ2', (test.got('n647r') ->> 'requestId')::uuid);
select test.keep('n647u', decline_crew_slots(test.id('QP'), test.id('crQ2'),
  array[(select min(id::text)::uuid from crew_request_slots where crew_request_id = test.id('crQ2'))], 'Geen mensen vrij'));
set role authenticated;
select test.as('P');
select test.keep('n647', jsonb_build_object('one', (select e from jsonb_array_elements(crew_request_names(test.id('prQ13')) -> 'requests') e
                                                     where e ->> 'id' = test.id('crQ2')::text)));
reset role;
select test.as('-');
select test.keep('n647d', decline_crew_request(test.id('QP'), test.id('crQ2'), 'Toch niet'));
select test.keep('n647e', request_crew(test.id('P'), test.id('scC'),
  jsonb_build_array(jsonb_build_object('shiftId', test.id('shQe'), 'roleId', test.id('rQ13'), 'count', 1)), null));
update shifts set starts_at = now() - interval '1 hour', ends_at = now() + interval '3 hours',
       day = ((now() - interval '1 hour') at time zone 'Europe/Amsterdam')::date where id = test.id('shQe');
set role authenticated;
select test.as('P');
select test.keep('n647', test.got('n647') || jsonb_build_object('all', crew_request_names(test.id('prQ13')) -> 'requests'));
reset role;
select test.as('-');
select test.ok('N647 niet te leveren en afgewezen: het bedrijf ziet welke plekken en het bericht in Inhuur, niet in de mail; verlopen heet verlopen',
  test.got('n647u') ->> 'code' = 'ok' and test.got('n647d') ->> 'code' = 'ok'
  and test.got('n647') -> 'one' ->> 'word' = 'busy'
  and test.got('n647') -> 'one' -> 'unavailable'
      = jsonb_build_array(jsonb_build_object('shiftId', test.id('shQd'), 'roleId', test.id('rQ13'), 'message', 'Geen mensen vrij'))
  and (select e ->> 'word' = 'declined' and jsonb_array_length(e -> 'unavailable') = 2 and e ->> 'message' = 'Toch niet'
         from jsonb_array_elements(test.got('n647') -> 'all') e where e ->> 'id' = test.id('crQ2')::text)
  and (select e ->> 'word' = 'expired' from jsonb_array_elements(test.got('n647') -> 'all') e
        where e ->> 'id' = test.got('n647e') ->> 'requestId')
  and (select e ->> 'word' = 'answered' from jsonb_array_elements(test.got('n647') -> 'all') e where e ->> 'id' = test.id('crQ1')::text)
  and (select count(*) from jsonb_array_elements(test.req_rows('n647u')) e
        where e ->> 'kind' = 'crew_request_unfilled' and e ->> 'audience' = 'hiring' and e ->> 'org_name' = 'Crew C') = test.recip()
  and (select count(*) from jsonb_array_elements(test.req_rows('n647d')) e
        where e ->> 'kind' = 'crew_request_declined' and e ->> 'audience' = 'hiring' and e ->> 'org_name' = 'Crew C'
          and e ->> 'project_name' = 'Crew P13') = test.recip()
  and test.no_price_req(test.ids_of('n647u')) and test.no_price_req(test.ids_of('n647d')));

-- A slot with someone on it, on a request that is no longer open (ARCHITECTUUR 3.107): nobody goes on it.
select test.keep('n648r', request_crew(test.id('P'), test.id('scC'),
  jsonb_build_array(jsonb_build_object('shiftId', test.id('shQd'), 'roleId', test.id('rQ13'), 'count', 1)), null));
select test.put('sQd', id) from crew_request_slots where crew_request_id = (test.got('n648r') ->> 'requestId')::uuid;
select test.keep('n648a', assign_crew_member(test.id('QP'), array[test.id('sQd')], test.id('cmQE3')));
select test.keep('n648w', withdraw_crew_request(test.id('P'), (test.got('n648r') ->> 'requestId')::uuid));
select test.keep('n648', jsonb_build_object(
  'cancelled', assign_crew_member(test.id('QP'), array[test.id('sQd')], test.id('cmQE2')) ->> 'code',
  'declined', assign_crew_member(test.id('QP'), array[(select min(id::text)::uuid from crew_request_slots
                                                        where crew_request_id = test.id('crQ2'))], test.id('cmQE2')) ->> 'code'));
select test.ok('N648 een plek met iemand erop bij een aanvraag die niet meer openstaat: niemand gaat erop; wie erop stond hoort het van de leverancier',
  test.got('n648a') ->> 'code' = 'ok' and test.got('n648w') ->> 'code' = 'ok'
  and test.got('n648') ->> 'cancelled' = 'wrong_state' and test.got('n648') ->> 'declined' = 'wrong_state'
  and (select state = 'withdrawn' from crew_request_slots where id = test.id('sQd'))
  and (select count(*) from jsonb_array_elements(test.req_rows('n648w')) e
        where e ->> 'kind' = 'crew_request_cancelled' and e ->> 'audience' = 'supplier' and e ->> 'group' = 'crew'
          and e ->> 'org_name' = org_display_name(test.id('A'))) = 2
  and (select count(*) from jsonb_array_elements(test.req_rows('n648w')) e
        where e ->> 'kind' = 'shift_removed' and e ->> 'audience' = 'staff' and e ->> 'to_email' = 'QE3@test.nl'
          and e ->> 'org_name' = 'Crew C' and e -> 'shifts' -> 0 ->> 'name' = 'Laden') = 1
  and test.plan_rows('n648w') = 0);

-- Plek intrekken: the employee goes off it by himself, the supplier hears which shift.
select test.keep('n649', withdraw_crew_slot(test.id('P'), test.id('aQa1')));
set role authenticated;
select test.as('P');
select test.keep('n649n', crew_request_names(test.id('prQ13')));
reset role;
select test.as('-');
select test.ok('N649 plek intrekken: het crewlid in dienst gaat er vanzelf af en hoort het van de leverancier, die hoort welke shift',
  test.got('n649') ->> 'code' = 'ok'
  and (select count(*) from jsonb_array_elements(test.req_rows('n649')) e
        where e ->> 'kind' = 'crew_request_slot_cancelled' and e ->> 'audience' = 'supplier'
          and e -> 'shifts' -> 0 ->> 'name' = 'Opbouw' and e -> 'shifts' -> 0 ->> 'start' = '11:00') = 2
  and (select count(*) from jsonb_array_elements(test.req_rows('n649')) e
        where e ->> 'kind' = 'shift_removed' and e ->> 'to_email' = 'QE1@test.nl' and e ->> 'org_name' = 'Crew C') = 1
  and test.plan_rows('n649') = 0
  and not exists (select 1 from jsonb_array_elements(test.got('n649n') -> 'slots') s where s ->> 'assignmentId' = test.id('aQa1')::text)
  and test.no_price_req(test.ids_of('n649')));

-- Who may call what.
select test.ok('N650 de browser leest geen mail van een aanvraag; Inhuur leest de namen',
  not has_function_privilege('authenticated', 'crew_request_mail_rows(uuid[])', 'execute')
  and not has_function_privilege('anon', 'crew_request_mail_rows(uuid[])', 'execute')
  and has_function_privilege('service_role', 'crew_request_mail_rows(uuid[])', 'execute')
  and not has_function_privilege('authenticated', 'planning_mail_rows(uuid[])', 'execute')
  and has_function_privilege('service_role', 'planning_mail_rows(uuid[])', 'execute')
  and not has_function_privilege('authenticated', 'planning_mail_rows_without_crew(uuid[])', 'execute')
  and not has_function_privilege('authenticated', 'crew_request_names_without_word(uuid)', 'execute')
  and not has_function_privilege('authenticated', 'crew_staff_project(notifications)', 'execute')
  and has_function_privilege('authenticated', 'crew_request_names(uuid)', 'execute')
  and not has_function_privilege('anon', 'crew_request_names(uuid)', 'execute'));

-- Iemand nieuw in dienst (J13 4): owner and planner invite with the role crew and take it back; a planner takes back
-- no other invitation.
select test.keep('n651c', to_jsonb(create_org_invite(test.id('QP'), test.id('Q'), 'nieuwcrew@test.nl', 'crew', 'hash-q13c', array[test.id('wrQ')])));
select test.keep('n651e', to_jsonb(create_org_invite(test.id('QO'), test.id('Q'), 'nieuwmw@test.nl', 'employee', 'hash-q13e', null)));
set role authenticated;
select test.as('QP');
select test.keep('n651', jsonb_build_object(
  'listed', (select count(*) from jsonb_array_elements(crew_list(test.id('Q')) -> 'invitations') i
              where i ->> 'tokenId' = test.got('n651c') ->> 'token_id' and i -> 'roles' -> 0 ->> 'id' = test.id('wrQ')::text),
  'employee', revoke_org_invite(test.id('Q'), (test.got('n651e') ->> 'token_id')::uuid),
  'crew', revoke_org_invite(test.id('Q'), (test.got('n651c') ->> 'token_id')::uuid)));
select test.keep('n651', test.got('n651') || jsonb_build_object('after', jsonb_array_length(crew_list(test.id('Q')) -> 'invitations')));
select test.as('QL');
select test.keep('n651', test.got('n651') || jsonb_build_object('lead', revoke_org_invite(test.id('Q'), (test.got('n651e') ->> 'token_id')::uuid)));
reset role;
select test.as('-');
select test.ok('N651 een crewlid uitnodigen en intrekken kan de eigenaar en de planner; een andere uitnodiging trekt de planner niet in',
  test.got('n651c') ->> 'code' = 'ok' and test.got('n651e') ->> 'code' = 'ok'
  and (create_org_invite(test.id('QP'), test.id('Q'), 'nieuwmw2@test.nl', 'employee', 'hash-q13x', null)).code = 'not_found'
  and (test.got('n651') ->> 'listed')::int = 1 and test.got('n651') ->> 'employee' = 'not_found'
  and test.got('n651') ->> 'crew' = 'ok' and (test.got('n651') ->> 'after')::int = 0 and test.got('n651') ->> 'lead' = 'not_found'
  and (select revoked_at is not null from access_tokens where id = (test.got('n651c') ->> 'token_id')::uuid)
  and (select revoked_at is null from access_tokens where id = (test.got('n651e') ->> 'token_id')::uuid));

-- Niet te leveren on a slot with someone in service on it (J12 4): he goes off it first and hears it from the
-- supplier; the company hears that slots cannot be delivered. A zzp'er slot still says not_open.
select test.keep('n652r', request_crew(test.id('P'), test.id('scC'),
  jsonb_build_array(jsonb_build_object('shiftId', test.id('shQd'), 'roleId', test.id('rQ13'), 'count', 1)), null));
select test.put('sQf', id) from crew_request_slots where crew_request_id = (test.got('n652r') ->> 'requestId')::uuid;
select test.keep('n652a', assign_crew_member(test.id('QP'), array[test.id('sQf')], test.id('cmQE2')));
select test.keep('n652', decline_crew_slots(test.id('QP'), (test.got('n652r') ->> 'requestId')::uuid, array[test.id('sQf')], 'Kan toch niet'));
select test.ok('N652 niet te leveren op een plek met iemand in dienst: hij gaat er eerst af en hoort het van de leverancier, het bedrijf hoort dat het niet lukt',
  test.got('n652r') ->> 'code' = 'ok' and test.got('n652a') ->> 'code' = 'ok' and test.got('n652') ->> 'code' = 'ok'
  and (select state = 'unavailable' and org_member_id is null and crew_member_id is null and message = 'Kan toch niet'
         from crew_request_slots where id = test.id('sQf'))
  and not exists (select 1 from shift_assignments where crew_request_slot_id = test.id('sQf'))
  and (select count(*) from jsonb_array_elements(test.req_rows('n652')) e
        where e ->> 'kind' = 'shift_removed' and e ->> 'audience' = 'staff' and e ->> 'to_email' = 'QE2@test.nl'
          and e ->> 'org_name' = 'Crew C' and e -> 'shifts' -> 0 ->> 'name' = 'Laden') = 1
  and (select count(*) from jsonb_array_elements(test.req_rows('n652')) e
        where e ->> 'kind' = 'crew_request_unfilled' and e ->> 'audience' = 'hiring') = test.recip()
  and test.no_price_req(test.ids_of('n652')) and test.plan_rows('n652') = 0
  and decline_crew_slots(test.id('QP'), (test.got('n652r') ->> 'requestId')::uuid, array[test.id('sQf')], null) ->> 'code' = 'not_open');

-- An invitation again (H3, J13 4): the name goes along; Opnieuw sturen without roles or name keeps those of the open
-- invitation; a planner does not replace an open invitation with another role.
select test.keep('n653o', to_jsonb(create_org_invite(test.id('QO'), test.id('Q'), 'plan@test.nl', 'planner', 'hash-q13p', null)));
select test.keep('n653p', to_jsonb(create_org_invite(test.id('QP'), test.id('Q'), 'Plan@Test.nl', 'crew', 'hash-q13pc', array[test.id('wrQ')], 'Piet')));
select test.keep('n653c', to_jsonb(create_org_invite(test.id('QP'), test.id('Q'), 'nina@test.nl', 'crew', 'hash-q13n1', array[test.id('wrQ')], ' Nina Nieuw ')));
select test.keep('n653r', to_jsonb(create_org_invite(test.id('QO'), test.id('Q'), 'nina@test.nl', 'crew', 'hash-q13n2', null)));
set role authenticated;
select test.as('QP');
select test.keep('n653', jsonb_build_object('listed', (select i from jsonb_array_elements(crew_list(test.id('Q')) -> 'invitations') i
                                                        where i ->> 'email' = 'nina@test.nl')));
reset role;
select test.as('-');
select test.ok('N653 een uitnodiging opnieuw: de naam en de rollen blijven; een planner vervangt geen uitnodiging met een andere rol',
  test.got('n653o') ->> 'code' = 'ok' and test.got('n653p') ->> 'code' = 'conflict'
  and (select revoked_at is null from access_tokens where id = (test.got('n653o') ->> 'token_id')::uuid)
  and test.got('n653c') ->> 'code' = 'ok' and test.got('n653r') ->> 'code' = 'ok'
  and (select revoked_at is not null from access_tokens where id = (test.got('n653c') ->> 'token_id')::uuid)
  and (select payload = jsonb_build_object('role', 'crew', 'workRoles', jsonb_build_array(test.id('wrQ')), 'name', 'Nina Nieuw')
         from access_tokens where id = (test.got('n653r') ->> 'token_id')::uuid)
  and test.got('n653') -> 'listed' ->> 'name' = 'Nina Nieuw'
  and test.got('n653') -> 'listed' -> 'roles' -> 0 ->> 'id' = test.id('wrQ')::text
  and (create_org_invite(test.id('QO'), test.id('Q'), 'lang@test.nl', 'crew', 'hash-q13l', null, repeat('x', 201))).code = 'invalid_input'
  and not has_function_privilege('authenticated', 'create_org_invite(uuid, uuid, text, org_role, text, uuid[], text)', 'execute')
  and has_function_privilege('service_role', 'create_org_invite(uuid, uuid, text, org_role, text, uuid[], text)', 'execute'));

-- Mijn crew (J13 3): per crewlid who shares the types of certificate he holds now, for the filter Certificaat;
-- an expired one is not there, and who does not share has none.
insert into profile_certificates (profile_id, type_key, valid_until) values (test.id('QE1'), 'forklift', current_date - 1);
update org_members set shares_passport = true where org_id = test.id('Q') and profile_id = test.id('QE1');
set role authenticated;
select test.as('QP');
select test.keep('n654', (select m -> 'certificates' from jsonb_array_elements(crew_list(test.id('Q')) -> 'members') m
                           where m ->> 'id' = test.id('cmQE1')::text));
select test.keep('n654n', (select m -> 'certificates' from jsonb_array_elements(crew_list(test.id('Q')) -> 'members') m
                            where m ->> 'id' = test.id('cmQE2')::text));
reset role;
select test.as('-');
select test.ok('N654 Mijn crew geeft per crewlid dat deelt de soorten certificaat die nu gelden, voor het filter',
  (test.got('n654') ->> 'shared')::boolean and test.got('n654') -> 'types' = '["vca_basic"]'::jsonb
  and (test.got('n654') ->> 'expired')::boolean and test.got('n654n') = '{"shared": false}'::jsonb);

-- ------------------------------------------------------------------ P.13b een zzp'er als crewlid, en Beschikbaarheid (0085)
-- Q invites QW, a zzp'er, into its crew with invite-connection and crewRoles (J13 4). Company A asks Q for 9 slots
-- over 3 days on project prW. QE2 and QE3 (in service) and QW fill them: the control of P.13b.
reset role;
select test.as('-');
insert into test.ids select k, gen_random_uuid() from unnest(array['QW','QWorg','QV','QVorg']) k;
insert into auth.users (id, email) select id, key || '@test.nl' from test.ids where key in ('QW','QV');
insert into profiles (id, first_name, last_name, email) select id, key, 'Test', key || '@test.nl' from test.ids where key in ('QW','QV');
insert into organizations (id, kind, name, can_host_projects, country_code, registration_kind, registration_number) values
  (test.id('QWorg'), 'sole_trader', 'QW Rigging', false, 'NL', 'kvk', '78901234'),
  (test.id('QVorg'), 'sole_trader', 'QV Licht', false, 'NL', 'kvk', '89012345');
insert into org_members (org_id, profile_id, role) values (test.id('QWorg'), test.id('QW'), 'owner'), (test.id('QVorg'), test.id('QV'), 'owner');
create function test.nids(k text) returns uuid[] language sql stable security definer as $$
  select array(select (x #>> '{}')::uuid from jsonb_array_elements(coalesce(test.got(k) -> 'notification_ids', test.got(k) -> 'notificationIds')) x) $$;
create function test.plan_of(p_ids uuid[]) returns jsonb language sql stable security definer as $$
  select coalesce(jsonb_agg(to_jsonb(r)), '[]') from public.planning_mail_rows(p_ids) r $$;
create function test.req_of(p_ids uuid[]) returns jsonb language sql stable security definer as $$
  select coalesce(jsonb_agg(to_jsonb(r)), '[]') from public.crew_request_mail_rows(p_ids) r $$;
-- What the bell shows a person: notification_item as that person.
create function test.item(p_id uuid) returns jsonb language plpgsql security definer as $$
declare
  n public.notifications;
  v jsonb;
begin
  select * into n from public.notifications where id = p_id;
  perform set_config('request.jwt.claim.sub', n.profile_id::text, true);
  v := public.notification_item(n) || jsonb_build_object('groupOf', public.notification_group_of(n));
  perform set_config('request.jwt.claim.sub', '', true);
  return v;
end $$;

-- J13 Iemand nieuw als zzp'er: invite-connection makes the introduction, add_crew_member puts it in the crew with
-- the roles. Until he accepts he is under the invitations and Onbekend; after accepting he is in the crew.
select test.keep('n655i', to_jsonb(create_connection_invite(test.id('QP'), test.id('Q'), 'hiring_org', 'QW@test.nl', 'Wim Nieuw', 'hash-qw')));
select test.put('cQW', (test.got('n655i') ->> 'connection_id')::uuid);
select test.keep('n655a', add_crew_member(test.id('QP'), test.id('Q'), null, test.id('cQW'), array[test.id('wrQ')]));
select test.put('cmQW', (test.got('n655a') ->> 'crewMemberId')::uuid);
set role authenticated;
select test.as('QP');
select test.keep('n655', jsonb_build_object(
  'listed', (select m from jsonb_array_elements(crew_list(test.id('Q')) -> 'members') m where m ->> 'id' = test.id('cmQW')::text),
  'avail', (select answer from crew_availability(test.id('Q'), current_date + 20, current_date + 20) where crew_member_id = test.id('cmQW'))));
reset role;
select test.as('-');
select test.keep('n655c', to_jsonb(accept_connection(test.id('QW'), 'hash-qw')));
-- QV was invited too, and was in the network by another road when he accepted (conflict): he stays in the crew.
select test.keep('n655v', to_jsonb(create_connection_invite(test.id('QP'), test.id('Q'), 'hiring_org', 'QV@test.nl', null, 'hash-qv')));
select test.put('cmQV', (add_crew_member(test.id('QP'), test.id('Q'), null, (test.got('n655v') ->> 'connection_id')::uuid,
  array[test.id('wrQ')]) ->> 'crewMemberId')::uuid);
insert into connections (id, hiring_org_id, worker_org_id, worker_profile_id, initiated_by_side, state, accepted_at, created_by)
values (test.put('cQV', gen_random_uuid()), test.id('Q'), test.id('QVorg'), test.id('QV'), 'hiring_org', 'active', now(), test.id('QP'));
select test.keep('n655w', to_jsonb(accept_connection(test.id('QV'), 'hash-qv')));
select test.ok('N655 een nieuwe zzp''er in de crew: tot hij accepteert een uitnodiging en onbekend, daarna crewlid; was hij al in het netwerk, dan blijft hij crewlid',
  test.got('n655i') ->> 'code' = 'ok' and test.got('n655a') ->> 'code' = 'ok'
  and (test.got('n655') -> 'listed' ->> 'invited')::boolean and test.got('n655') -> 'listed' ->> 'name' = 'Wim Nieuw'
  and test.got('n655') -> 'listed' ->> 'email' = 'qw@test.nl' and test.got('n655') ->> 'avail' = 'unknown'
  and test.got('n655c') ->> 'code' = 'ok'
  and (select removed_at is null and connection_id = test.id('cQW') from crew_members where id = test.id('cmQW'))
  and (select state = 'active' and worker_profile_id = test.id('QW') from connections where id = test.id('cQW'))
  and test.got('n655w') ->> 'code' = 'conflict'
  and (select removed_at is null and connection_id = test.id('cQV') from crew_members where id = test.id('cmQV'))
  and (select count(*) from crew_member_roles where crew_member_id = test.id('cmQV') and work_role_id = test.id('wrQ')) = 1);

-- The project of A and the request: 3 shifts, 3 slots each. QE2 and QE3 on two slots of every day.
select test.as('-');
set role authenticated;
select test.as('O');
select test.put('prW', create_project(test.id('A'), 'Crew P13b', current_date + 20, current_date + 22));
select test.put('rW', add_project_role(test.id('prW'), test.id('A'), test.id('wrP4')));
reset role;
select test.as('-');
insert into project_role_certificates (project_role_id, type_key) values (test.id('rW'), 'vca_basic');
select test.put('shW' || x.k, (save_shift(test.id('P'), test.id('prW'), null, current_date + x.d, x.n, '08:00', '17:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rW'), 'count', 3))) ->> 'shiftId')::uuid)
  from (values ('a', 20, 'Opbouw'), ('b', 21, 'Show'), ('c', 22, 'Afbouw')) x(k, d, n);
select test.put('crW', (request_crew(test.id('P'), test.id('scC'), jsonb_build_array(
  jsonb_build_object('shiftId', test.id('shWa'), 'roleId', test.id('rW'), 'count', 3),
  jsonb_build_object('shiftId', test.id('shWb'), 'roleId', test.id('rW'), 'count', 3),
  jsonb_build_object('shiftId', test.id('shWc'), 'roleId', test.id('rW'), 'count', 3)), null) ->> 'requestId')::uuid);
select test.put('sW' || x.sh || x.n, x.id) from (
  select s.id, case s.shift_id when test.id('shWa') then 'a' when test.id('shWb') then 'b' else 'c' end as sh,
         row_number() over (partition by s.shift_id order by s.id) as n
    from crew_request_slots s where s.crew_request_id = test.id('crW')) x;
select test.put('aW' || substr(k.key, 3), a.id) from test.ids k join shift_assignments a on a.crew_request_slot_id = k.id
 where k.key ~ '^sW[abc][123]$';
select assign_crew_member(test.id('QP'), array[test.id('sWa1'), test.id('sWb1'), test.id('sWc1')], test.id('cmQE2'));
select assign_crew_member(test.id('QP'), array[test.id('sWa2'), test.id('sWb2'), test.id('sWc2')], test.id('cmQE3'));

-- E6 under the request (J12 4): what the supplier reads, and nobody else.
set role authenticated;
select test.as('QP');
select test.keep('n656', crew_request_hire_context(test.id('crW'), array[test.id('sWa3'), test.id('sWb3'), test.id('sWc3')]));
select test.as('P');
select test.keep('n656o', jsonb_build_object('company', crew_request_hire_context(test.id('crW'), null)));
select test.as('QL');
select test.keep('n656o', test.got('n656o') || jsonb_build_object('lead', crew_request_hire_context(test.id('crW'), null)));
select test.as('QP');
select test.keep('n656o', test.got('n656o') || jsonb_build_object('other', crew_request_hire_context(test.id('crW'), array[test.id('sQa1')])));
reset role;
select test.as('-');
-- A zzp'er who supplies crew sees how many free dossiers he has left.
insert into supplier_connections (id, hiring_org_id, supplier_org_id, state, accepted_at, created_by)
values (test.put('scZ', gen_random_uuid()), test.id('A'), test.id('QZorg'), 'active', now(), test.id('P'));
insert into crew_requests (id, supplier_connection_id, hiring_org_id, supplier_org_id, project_id, sent_by)
values (test.put('crZ', gen_random_uuid()), test.id('scZ'), test.id('A'), test.id('QZorg'), test.id('prW'), test.id('P'));
update organizations set free_dossiers_used = 3 where id = test.id('QZorg');
set role authenticated;
select test.as('QZ');
select test.keep('n656z', crew_request_hire_context(test.id('crZ'), null));
reset role;
select test.as('-');
select test.ok('N656 E6 onder een aanvraag: het project met de dagen, de rol van het bedrijf met de certificaten en de rol van de leverancier, de plekken, de zzp''ers met hun afspraak, de toelating en de gratis dossiers',
  test.got('n656') -> 'project' ->> 'name' = 'Crew P13b' and test.got('n656') -> 'project' ->> 'org_id' = test.id('Q')::text
  and test.got('n656') -> 'project' ->> 'starts_on' = (current_date + 20)::text
  and test.got('n656') -> 'project' ->> 'ends_on' = (current_date + 22)::text
  and jsonb_array_length(test.got('n656') -> 'request' -> 'days') = 3
  and test.got('n656') -> 'request' ->> 'org_name' = org_display_name(test.id('A'))
  and test.got('n656') -> 'roles' -> 0 ->> 'company_role_id' = test.id('rW')::text
  and test.got('n656') -> 'roles' -> 0 -> 'certificates' = '[{"type_key": "vca_basic", "custom_name": null}]'::jsonb
  and test.got('n656') -> 'roles' -> 0 -> 'supplier_role' ->> 'id' = test.id('wrQ')::text
  and jsonb_array_length(test.got('n656') -> 'slots') = 3
  and test.got('n656') -> 'slots' -> 0 ->> 'name' = 'Opbouw' and test.got('n656') -> 'slots' -> 0 ->> 'state' = 'open'
  and (select count(*) from jsonb_array_elements(test.got('n656') -> 'candidates') c
        where c ->> 'crew_member_id' = test.id('cmQW')::text and c ->> 'connection_id' = test.id('cQW')::text
          and c -> 'agreements' = '[]'::jsonb) = 1
  and (select count(*) from jsonb_array_elements(test.got('n656') -> 'candidates') c where c ->> 'person_name' like 'QE%') = 0
  and test.got('n656') ->> 'lending_status' = 'none' and test.got('n656') -> 'free_dossiers_left' = 'null'::jsonb
  and (test.got('n656') ->> 'deadline_days')::int > 0
  and test.got('n656o') -> 'company' = 'null'::jsonb and test.got('n656o') -> 'lead' = 'null'::jsonb
  and test.got('n656o') -> 'other' = 'null'::jsonb
  and (test.got('n656z') ->> 'free_dossiers_left')::int = 7
  and not has_function_privilege('anon', 'crew_request_hire_context(uuid, uuid[])', 'execute'));

-- The job of QW under the request, in concept. A draft holds no slots: assigning onto it is refused, and sending
-- that fails leaves nothing behind (choice 1).
set role authenticated;
select test.as('QP');
select test.keep('n657d', to_jsonb(save_booking_draft(test.id('prW'), null, test.id('cQW'), null, null, array[test.id('rW')],
  current_date + 20, current_date + 22, null, null, null, '{"rate_cents": 3000, "rate_unit": "hour"}', null,
  null, null, null, test.id('crW'))));
reset role;
select test.as('-');
select test.put('bW', (test.got('n657d') ->> 'booking_id')::uuid);
select test.keep('n657', jsonb_build_object(
  'draft', assign_crew_member(test.id('QP'), array[test.id('sWa3')], test.id('cmQW'), test.id('bW')) ->> 'code',
  'noSlots', (create_sub_booking(test.id('QP'), test.id('bW'), 'hash-bw0')).code,
  'wrong', (create_sub_booking(test.id('QP'), test.id('bW'), 'hash-bw0', array[test.id('sWa3')], test.id('cmQE2'))).code,
  'other', (create_sub_booking(test.id('QP'), test.id('bW'), 'hash-bw0', array[test.id('sQb1')], test.id('cmQW'))).code,
  'lead', (create_sub_booking(test.id('QL'), test.id('bW'), 'hash-bw0', array[test.id('sWa3')], test.id('cmQW'))).code));
select test.keep('n657f', to_jsonb(create_sub_booking(test.id('QP'), test.id('bW'), 'hash-bw1',
  array[test.id('sWa3'), test.id('sWb3'), test.id('sWc3')], test.id('cmQW'))));
select test.ok('N657 een concept houdt geen plekken: toewijzen kan alleen bij versturen, en een versturen dat mislukt laat niets achter',
  test.got('n657d') ->> 'code' = 'ok' and test.got('n657') ->> 'draft' = 'booking_mismatch'
  and test.got('n657') ->> 'noSlots' = 'invalid_input' and test.got('n657') ->> 'wrong' = 'invalid'
  and test.got('n657') ->> 'other' = 'booking_mismatch' and test.got('n657') ->> 'lead' = 'not_allowed'
  and test.got('n657f') ->> 'code' = 'invalid_input' and test.got('n657f') ->> 'field' = 'supervision'
  and not exists (select 1 from crew_request_slots where booking_id = test.id('bW'))
  and (select bool_and(state = 'open' and crew_member_id is null) from crew_request_slots
        where id in (test.id('sWa3'), test.id('sWb3'), test.id('sWc3')))
  and (select state = 'draft' from bookings where id = test.id('bW'))
  and not exists (select 1 from access_tokens where token_hash = 'hash-bw1'));

-- With the answer on leiding en toezicht it goes: the slots point at the job and the job is sent, in one call.
set role authenticated;
select test.as('QP');
select save_booking_draft(test.id('prW'), test.id('bW'), test.id('cQW'), null, null, array[test.id('rW')],
  current_date + 20, current_date + 22, null, null, null, '{"rate_cents": 3000, "rate_unit": "hour"}', null,
  null, 'end_client', null, test.id('crW'));
reset role;
select test.as('-');
select test.keep('n658', to_jsonb(create_sub_booking(test.id('QP'), test.id('bW'), 'hash-bw',
  array[test.id('sWa3'), test.id('sWb3'), test.id('sWc3')], test.id('cmQW'))));
select test.put('rWq', pr.id) from booking_roles br join project_roles pr on pr.id = br.project_role_id where br.booking_id = test.id('bW');
set role authenticated;
select test.as('QP');
select answer_role_question(test.id('rWq'), test.q(n), 'a') from generate_series(1, 11) n;
select test.keep('n658o', jsonb_build_object('dossier', open_dossier(test.id('bW'))));
select test.as('P');
select test.keep('n658o', test.got('n658o') || jsonb_build_object('company', open_dossier(test.id('bW')),
  'jobs', (select count(*) from bookings where id = test.id('bW')), 'dossiers', (select count(*) from dossiers where booking_id = test.id('bW'))));
reset role;
select test.as('-');
select test.ok('N658 de zzp''er krijgt een klus met een dossier, met de leverancier als opdrachtgever; het bedrijf leest hem niet',
  test.got('n658') ->> 'code' = 'ok' and test.got('n658') ->> 'org_name' = 'Crew C' and test.got('n658') ->> 'email' = 'qw@test.nl'
  and (select state = 'sent' and hiring_org_id = test.id('Q') and worker_profile_id = test.id('QW') and chain_kind = 'subcontract'
              and crew_request_id = test.id('crW') and supervision = 'end_client'
         from bookings where id = test.id('bW'))
  and (select count(*) from crew_request_slots where booking_id = test.id('bW') and state = 'worker' and worker_state = 'pending') = 3
  and (select count(*) from shift_assignments where id in (test.id('aWa3'), test.id('aWb3'), test.id('aWc3')) and state = 'requested') = 3
  and (select count(*) from notifications where kind = 'job_invited' and subject_id = test.id('bW') and profile_id = test.id('QW')) = 1
  and test.got('n658o') -> 'dossier' ->> 'code' = 'ok'
  and (select d.booking_id = test.id('bW') from dossiers d where d.id = (test.got('n658o') -> 'dossier' ->> 'dossierId')::uuid)
  and test.got('n658o') -> 'company' ->> 'code' = 'not_found'
  and (test.got('n658o') ->> 'jobs')::int = 0 and (test.got('n658o') ->> 'dossiers')::int = 0
  and has_function_privilege('service_role', 'create_sub_booking(uuid, uuid, text, uuid[], uuid)', 'execute')
  and not has_function_privilege('authenticated', 'create_sub_booking(uuid, uuid, text, uuid[], uuid)', 'execute')
  and not has_function_privilege('authenticated', 'create_sub_booking_one(uuid, uuid, text)', 'execute'));

-- D2 and the mail of the invitation show his shifts (job_shifts, booking_shift_lines), with the assignment of the
-- company as the id.
select test.keep('n659', jsonb_build_object('shifts', job_shifts((select b from bookings b where b.id = test.id('bW')), test.id('QW')),
  'lines', booking_shift_lines(test.id('bW'))));
select test.ok('N659 D2, F4 en de mail met de uitnodiging tonen de shifts van de crew-opdracht, met de rol van de leverancier',
  jsonb_array_length(test.got('n659') -> 'shifts') = 3
  and test.got('n659') -> 'shifts' -> 0 ->> 'id' = test.id('aWa3')::text
  and test.got('n659') -> 'shifts' -> 0 ->> 'shiftId' = test.id('shWa')::text
  and (select bool_and(s ->> 'state' = 'invited' and s ->> 'roleName' = 'Stagehand' and s -> 'newStartsAt' = 'null'::jsonb)
         from jsonb_array_elements(test.got('n659') -> 'shifts') s)
  and (test.got('n659') -> 'shifts' -> 0 ->> 'startsAt')::timestamptz = test.at(20, '08:00')
  and jsonb_array_length(test.got('n659') -> 'lines') = 3 and test.got('n659') -> 'lines' -> 2 ->> 'name' = 'Afbouw'
  and test.got('n659') -> 'lines' -> 0 ->> 'start' = '08:00');

-- He unticks Afbouw before accepting: that shift opens at the supplier, not at the company, without a notification
-- while the job is only sent. Accepting takes the rest; the company sees his name for those two shifts only.
select test.keep('n660a', answer_booking_shifts(test.id('QW'), test.id('bW'), array[test.id('shWa'), test.id('shWb')], array[test.id('shWc')]));
select test.keep('n660r', to_jsonb(respond_to_booking(test.id('QW'), null, test.id('bW'), 'accept')));
set role authenticated;
select test.as('P');
select test.keep('n660', jsonb_build_object('names', crew_request_names(test.id('prW')), 'only', test.names_only(test.id('prW'))));
reset role;
select test.as('-');
select test.keep('n660m', test.req_of(test.nids('n660r')));
select test.ok('N660 de controle van P.13b: twee mensen in dienst en een zzp''er, het bedrijf ziet drie namen en of een certificaat ontbreekt, de zzp''er alleen bij de shifts die hij accepteerde; wat hij afwees gaat open bij de leverancier',
  test.got('n660a') ->> 'code' = 'ok' and jsonb_array_length(test.got('n660a') -> 'notificationIds') = 0
  and (select state = 'open' and last_booking_id = test.id('bW') and booking_id is null from crew_request_slots where id = test.id('sWc3'))
  and test.got('n660r') ->> 'code' = 'ok' and test.got('n660r') ->> 'crew_request_id' = test.id('crW')::text
  and test.got('n660r') ->> 'client_name' = org_display_name(test.id('A'))
  and (select count(*) from notifications n where n.id = any(test.nids('n660r')) and n.kind = 'job_accepted' and n.org_id = test.id('Q')) = test.managers('Q')
  and (select count(*) from notifications n where n.id = any(test.nids('n660r')) and n.kind = 'crew_request_new_name')
      = (select count(*) from planning_recipients(test.id('prW')))
  and (select count(*) from jsonb_array_elements(test.got('n660m')) e
        where e ->> 'kind' = 'crew_request_new_name' and e ->> 'audience' = 'hiring' and e ->> 'org_name' = 'Crew C'
          and e -> 'person_name' = 'null'::jsonb) = (select count(*) from planning_recipients(test.id('prW')))
  and (test.got('n660') ->> 'only')::boolean and jsonb_array_length(test.got('n660') -> 'names' -> 'slots') = 9
  and (select array_agg(distinct s ->> 'name' order by s ->> 'name') from jsonb_array_elements(test.got('n660') -> 'names' -> 'slots') s
        where s ->> 'name' is not null) = array['QE2 Test', 'QE3 Test', 'QW Test']
  and (select array_agg(s ->> 'assignmentId' order by s ->> 'assignmentId') from jsonb_array_elements(test.got('n660') -> 'names' -> 'slots') s
        where s ->> 'name' = 'QW Test') = (select array_agg(x::text order by x::text) from unnest(array[test.id('aWa3'), test.id('aWb3')]) x)
  and (select s ->> 'state' = 'requested' and s -> 'name' = 'null'::jsonb and s -> 'missing' = 'null'::jsonb
         from jsonb_array_elements(test.got('n660') -> 'names' -> 'slots') s where s ->> 'assignmentId' = test.id('aWc3')::text)
  and (select (s ->> 'missing')::boolean from jsonb_array_elements(test.got('n660') -> 'names' -> 'slots') s
        where s ->> 'assignmentId' = test.id('aWa3')::text)
  and test.got('n660') ->> 'names' not like '%worker%' and test.plain(test.got('n660') ->> 'names') not like '%3000%'
  and (select e -> 'unavailable' = '[]'::jsonb from jsonb_array_elements(test.got('n660') -> 'names' -> 'requests') e
        where e ->> 'id' = test.id('crW')::text)
  and not exists (select 1 from notifications where kind = 'crew_request_unfilled' and subject_id = test.id('crW')));

-- The bell of the supplier: the zzp'er accepted, in Crew leveren, to the request (J12).
select test.keep('n661', test.item((select id from notifications where kind = 'job_accepted' and subject_id = test.id('bW')
                                      and profile_id = test.id('QP'))));
select test.ok('N661 de bel van de leverancier: de zzp''er accepteerde, in de groep Crew leveren, naar de aanvraag',
  (test.got('n661') ->> 'ok')::boolean and test.got('n661') ->> 'group' = 'crew' and test.got('n661') ->> 'groupOf' = 'crew'
  and test.got('n661') -> 'target' = jsonb_build_object('side', 'supplier', 'crewRequestId', test.id('crW'))
  and test.got('n661') -> 'vars' = jsonb_build_object('projectName', 'Crew P13b', 'name', 'QW Test'));

-- Two changed shifts, Akkoord: QE2 and QE3 get the new times, QW a proposal; he keeps the old times until his yes.
select save_shift(test.id('P'), test.id('prW'), test.id('shW' || k), current_date + d, n, '10:00', '19:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rW'), 'count', 3)))
  from (values ('a', 20, 'Opbouw'), ('b', 21, 'Show')) x(k, d, n);
select test.keep('n662a', respond_to_crew_shift_change(test.id('QP'), test.id('crW'), test.id('shWa')));
select test.keep('n662b', respond_to_crew_shift_change(test.id('QP'), test.id('crW'), test.id('shWb')));
select test.keep('n662', jsonb_build_object('shifts', job_shifts((select b from bookings b where b.id = test.id('bW')), test.id('QW')),
  'mail', test.plan_of(test.ids_of('n662a')), 'req', test.req_of(test.ids_of('n662a'))));
set role authenticated;
select test.as('QW');
select test.keep('n662', test.got('n662') || jsonb_build_object('agenda',
  (select x ->> 'startsAt' from jsonb_array_elements(my_shifts(current_date, current_date + 60)) x where x ->> 'id' = test.id('aWa3')::text)));
reset role;
select test.as('-');
select test.ok('N662 akkoord op een gewijzigde shift: iemand in dienst de nieuwe tijden, de zzp''er een voorstel met Was en Wordt, en tot zijn ja de oude tijden',
  test.got('n662a') ->> 'code' = 'ok' and test.got('n662b') ->> 'code' = 'ok'
  and test.slot('aWa1') -> 'starts_at' = 'null'::jsonb and test.slot('aWa2') -> 'starts_at' = 'null'::jsonb
  and (test.slot('aWa3') ->> 'starts_at')::timestamptz = test.at(20, '08:00')
  and (test.slot('aWa3') ->> 'ends_at')::timestamptz = test.at(20, '17:00')
  and (select worker_state = 'awaiting_times' from crew_request_slots where id = test.id('sWa3'))
  and (select s ->> 'state' = 'awaiting_times' and (s ->> 'startsAt')::timestamptz = test.at(20, '08:00')
              and (s ->> 'newStartsAt')::timestamptz = test.at(20, '10:00') and (s ->> 'newEndsAt')::timestamptz = test.at(20, '19:00')
         from jsonb_array_elements(test.got('n662') -> 'shifts') s where s ->> 'shiftId' = test.id('shWa')::text)
  and (test.got('n662') ->> 'agenda')::timestamptz = test.at(20, '08:00')
  and (select count(*) from jsonb_array_elements(test.got('n662') -> 'mail') e
        where e ->> 'kind' = 'shift_change_proposed' and e ->> 'audience' = 'worker' and e ->> 'to_email' = 'QW@test.nl'
          and e ->> 'org_name' = 'Crew C' and e ->> 'booking_id' = test.id('bW')::text and e ->> 'shift_name' = 'Opbouw'
          and e ->> 'start_time' = '10:00' and e ->> 'end_time' = '19:00' and e ->> 'was_start' = '08:00' and e ->> 'was_end' = '17:00'
          and e ->> 'project_name' = 'Crew P13b') = 1
  and (select count(*) from jsonb_array_elements(test.got('n662') -> 'mail') e where e ->> 'to_email' = 'QW@test.nl') = 1
  and (select count(*) from jsonb_array_elements(test.got('n662') -> 'req') e where e ->> 'to_email' = 'QW@test.nl') = 0
  and (select count(*) from jsonb_array_elements(test.got('n662') -> 'req') e
        where e ->> 'kind' = 'shift_changed' and e ->> 'audience' = 'staff') = 2);

-- His answers: declining every shift of an accepted job is last_shift (he withdraws instead). Akkoord takes the new
-- times; Kan ik niet opens the slot at the supplier, who hears it in Crew leveren.
select test.keep('n663', jsonb_build_object(
  'all', answer_booking_shifts(test.id('QW'), test.id('bW'), null, array[test.id('shWa'), test.id('shWb')]) ->> 'code',
  'other', answer_shift_change(test.id('QV'), test.id('aWa3'), true) ->> 'code',
  'staff', answer_shift_change(test.id('QE2'), test.id('aWa1'), true) ->> 'code'));
select test.keep('n663y', answer_shift_change(test.id('QW'), test.id('aWa3'), true));
select test.keep('n663n', answer_shift_change(test.id('QW'), test.id('aWb3'), false));
select test.keep('n663', test.got('n663') || jsonb_build_object('again', answer_shift_change(test.id('QW'), test.id('aWa3'), true) ->> 'code',
  'req', test.req_of(test.ids_of('n663n')), 'plan', test.plan_of(test.ids_of('n663n')),
  'item', test.item((select n.id from notifications n where n.id = any(test.ids_of('n663n')) and n.profile_id = test.id('QP')))));
select test.ok('N663 de zzp''er antwoordt: alles afwijzen bij een geaccepteerde klus is last_shift, akkoord neemt de nieuwe tijden, nee opent de plek bij de leverancier',
  test.got('n663') ->> 'all' = 'last_shift' and test.got('n663') ->> 'other' = 'not_allowed'
  and test.got('n663') ->> 'staff' = 'not_allowed'
  and test.got('n663y') ->> 'code' = 'ok' and test.slot('aWa3') -> 'starts_at' = 'null'::jsonb
  and (select worker_state = 'accepted' from crew_request_slots where id = test.id('sWa3'))
  and test.got('n663') ->> 'again' = 'wrong_state'
  and test.got('n663n') ->> 'code' = 'ok'
  and (select state = 'open' and last_booking_id = test.id('bW') and last_reason = 'times' from crew_request_slots where id = test.id('sWb3'))
  and test.slot('aWb3') ->> 'state' = 'requested' and test.slot('aWb3') -> 'starts_at' = 'null'::jsonb
  and (select count(*) from notifications n where n.id = any(test.ids_of('n663n')) and n.kind = 'shift_times_declined'
         and n.detail_id = test.id('shWb') and n.org_id = test.id('Q')) = test.managers('Q')
  and jsonb_array_length(test.got('n663') -> 'plan') = 0
  and (select count(*) from jsonb_array_elements(test.got('n663') -> 'req') e
        where e ->> 'kind' = 'shift_times_declined' and e ->> 'audience' = 'supplier' and e ->> 'group' = 'crew'
          and e ->> 'person_name' = 'QW Test' and e ->> 'org_name' = org_display_name(test.id('A'))
          and e ->> 'crew_request_id' = test.id('crW')::text and e -> 'shifts' -> 0 ->> 'name' = 'Show'
          and e -> 'shifts' -> 0 ->> 'start' = '10:00') = test.managers('Q')
  and test.got('n663') -> 'item' ->> 'group' = 'crew' and (test.got('n663') -> 'item' ->> 'ok')::boolean
  and test.got('n663') -> 'item' -> 'target' = jsonb_build_object('side', 'supplier', 'crewRequestId', test.id('crW'))
  and test.got('n663') -> 'item' -> 'vars' ->> 'name' = 'QW Test');

-- Shifts erbij on his accepted job, and a no on them: its own kind in the bell of the supplier (choice 3).
select test.keep('n664a', assign_crew_member(test.id('QP'), array[test.id('sWc3')], test.id('cmQW'), test.id('bW')));
select test.keep('n664m', test.plan_of(test.ids_of('n664a')));
select test.keep('n664', answer_booking_shifts(test.id('QW'), test.id('bW'), null, array[test.id('shWc')]));
select test.keep('n664i', test.item((select n.id from notifications n where n.id = any(test.ids_of('n664')) and n.profile_id = test.id('QP'))));
select test.ok('N664 shifts erbij: de zzp''er krijgt de mail met de leverancier en de shift; zegt hij nee, dan hoort de leverancier het in Crew leveren',
  test.got('n664a') ->> 'code' = 'ok'
  and (select count(*) from notifications n where n.id = any(test.ids_of('n664a')) and n.kind = 'shift_added' and n.profile_id = test.id('QW')) = 1
  and (select count(*) from jsonb_array_elements(test.got('n664m')) e
        where e ->> 'kind' = 'shift_added' and e ->> 'audience' = 'worker' and e ->> 'org_name' = 'Crew C'
          and e ->> 'booking_id' = test.id('bW')::text and jsonb_array_length(e -> 'shifts') = 1
          and e -> 'shifts' -> 0 ->> 'name' = 'Afbouw') = 1
  and test.got('n664') ->> 'code' = 'ok'
  and (select count(*) from notifications n where n.id = any(test.ids_of('n664')) and n.kind = 'crew_job_shifts_declined'
         and n.subject_id = test.id('bW') and n.org_id = test.id('Q')) = test.managers('Q')
  and (select state = 'open' and last_booking_id = test.id('bW') and last_reason = 'declined' from crew_request_slots where id = test.id('sWc3'))
  and (test.got('n664i') ->> 'ok')::boolean and test.got('n664i') ->> 'group' = 'crew'
  and test.got('n664i') -> 'target' = jsonb_build_object('side', 'supplier', 'crewRequestId', test.id('crW'))
  and test.got('n664i') -> 'vars' ->> 'name' = 'QW Test' and test.got('n664i') -> 'vars' ->> 'projectName' = 'Crew P13b'
  and notification_group('crew_job_shifts_declined') = 'planning'
  and jsonb_array_length(test.req_of(test.ids_of('n664'))) = 0 and jsonb_array_length(test.plan_of(test.ids_of('n664'))) = 0);

-- Niet te leveren on a slot of a zzp'er (J12 4): the shift goes off his job first, he hears it from the supplier.
select assign_crew_member(test.id('QP'), array[test.id('sWb3')], test.id('cmQW'), test.id('bW'));
select test.keep('n665', decline_crew_slots(test.id('QP'), test.id('crW'), array[test.id('sWb3')], 'Kan niet'));
select test.keep('n665m', test.plan_of(test.ids_of('n665')));
select test.ok('N665 niet te leveren op de plek van een zzp''er: de shift gaat eerst van zijn klus, met een mail van de leverancier; het bedrijf hoort dat het niet lukt',
  test.got('n665') ->> 'code' = 'ok'
  and (select state = 'unavailable' and booking_id is null and crew_member_id is null from crew_request_slots where id = test.id('sWb3'))
  and not exists (select 1 from shift_assignments where crew_request_slot_id = test.id('sWb3'))
  and (select count(*) from notifications n where n.id = any(test.ids_of('n665')) and n.kind = 'shift_removed'
         and n.profile_id = test.id('QW') and n.detail_id = test.id('bW')) = 1
  and (select count(*) from jsonb_array_elements(test.got('n665m')) e
        where e ->> 'kind' = 'shift_removed' and e ->> 'audience' = 'worker' and e ->> 'org_name' = 'Crew C'
          and e ->> 'booking_id' = test.id('bW')::text and e ->> 'shift_name' = 'Show' and e ->> 'start_time' = '10:00') = 1
  and (select count(*) from jsonb_array_elements(test.req_of(test.ids_of('n665'))) e
        where e ->> 'kind' = 'crew_request_unfilled' and e ->> 'audience' = 'hiring') = (select count(*) from planning_recipients(test.id('prW')))
  and (select count(*) from jsonb_array_elements(test.req_of(test.ids_of('n665'))) e where e ->> 'to_email' = 'QW@test.nl') = 0
  and jsonb_array_length(job_shifts((select b from bookings b where b.id = test.id('bW')), test.id('QW'))) = 1);

-- Replacing him on his last shift is cancelling his job: last_shift with the job, for each road. After cancelling,
-- his slot is open and someone in service goes on it.
select test.keep('n666', jsonb_build_object(
  'assign', assign_crew_member(test.id('QP'), array[test.id('sWa3')], test.id('cmQE1')),
  'unassign', unassign_crew_slot(test.id('QP'), array[test.id('sWa3')]),
  'decline', decline_crew_slots(test.id('QP'), test.id('crW'), array[test.id('sWa3')], null)));
select test.keep('n666c', to_jsonb(cancel_booking(test.id('QP'), test.id('bW'), 'Toch iemand in dienst')));
select test.keep('n666s', (select to_jsonb(s) from crew_request_slots s where s.id = test.id('sWa3')));
select test.keep('n666a', assign_crew_member(test.id('QP'), array[test.id('sWa3')], test.id('cmQE1')));
select test.ok('N666 vervangen op zijn laatste shift is de klus annuleren: eerst last_shift met de klus, na annuleren is de plek open',
  (select bool_and(test.got('n666') -> k ->> 'code' = 'last_shift' and test.got('n666') -> k -> 'bookingIds' = jsonb_build_array(test.id('bW')))
     from unnest(array['assign', 'unassign', 'decline']) k)
  and test.got('n666c') ->> 'code' = 'ok' and (select state = 'cancelled' from bookings where id = test.id('bW'))
  and test.got('n666s') ->> 'state' = 'open' and test.got('n666s') -> 'last_booking_id' = 'null'::jsonb
  and test.got('n666s') -> 'last_reason' = 'null'::jsonb
  and test.got('n666a') ->> 'code' = 'ok'
  and (select state = 'member' and last_booking_id is null and last_reason is null from crew_request_slots where id = test.id('sWa3'))
  and test.slot('aWa3') ->> 'state' = 'crew');

-- A zzp'er declines his whole job (D2, every shift unticked): the job is declined, the supplier hears it in Crew
-- leveren with mail.crew.jobDeclined, and the slot opens at the supplier.
set role authenticated;
select test.as('QP');
select test.put('bV', (save_booking_draft(test.id('prW'), null, test.id('cQV'), null, null, array[test.id('rW')],
  current_date + 22, current_date + 22, null, null, null, '{"rate_cents": 3000, "rate_unit": "hour"}', null,
  null, 'own', null, test.id('crW'))).booking_id);
reset role;
select test.as('-');
select test.keep('n667s', to_jsonb(create_sub_booking(test.id('QP'), test.id('bV'), 'hash-bv', array[test.id('sWc3')], test.id('cmQV'))));
select test.keep('n667', answer_booking_shifts(test.id('QV'), test.id('bV'), null, array[test.id('shWc')]));
select test.keep('n667m', test.req_of(test.ids_of('n667')));
select test.keep('n667i', test.item((select n.id from notifications n where n.id = any(test.ids_of('n667')) and n.profile_id = test.id('QP'))));
select test.ok('N667 een zzp''er wijst zijn hele klus af: de klus is afgewezen, de leverancier krijgt mail.crew.jobDeclined in Crew leveren, de plek is open bij hem',
  test.got('n667s') ->> 'code' = 'ok' and test.got('n667') ->> 'code' = 'ok' and (test.got('n667') ->> 'declined')::boolean
  and (select state = 'declined' from bookings where id = test.id('bV'))
  and (select state = 'open' and last_booking_id = test.id('bV') and last_reason = 'declined' from crew_request_slots where id = test.id('sWc3'))
  and test.slot('aWc3') ->> 'state' = 'requested'
  and (select count(*) from jsonb_array_elements(test.got('n667m')) e
        where e ->> 'kind' = 'job_declined' and e ->> 'audience' = 'supplier' and e ->> 'group' = 'crew'
          and e ->> 'person_name' = 'QV Test' and e ->> 'org_name' = org_display_name(test.id('A'))
          and e ->> 'project_name' = 'Crew P13b' and e ->> 'crew_request_id' = test.id('crW')::text) = test.managers('Q')
  and jsonb_array_length(test.plan_of(test.ids_of('n667'))) = 0
  and test.got('n667i') ->> 'group' = 'crew' and test.got('n667i') ->> 'groupOf' = 'crew' and (test.got('n667i') ->> 'ok')::boolean
  and test.got('n667i') -> 'target' = jsonb_build_object('side', 'supplier', 'crewRequestId', test.id('crW'))
  and test.got('n667i') -> 'vars' ->> 'name' = 'QV Test'
  and exists (select 1 from notifications n join bookings b on b.id = n.subject_id
               where n.kind = 'job_declined' and n.subject_table = 'bookings' and b.crew_request_id is null)
  and not exists (select 1 from notifications n join bookings b on b.id = n.subject_id
                   where n.kind = 'job_declined' and n.subject_table = 'bookings' and b.crew_request_id is null
                     and notification_group_of(n) <> 'booking'));

-- respond_to_booking declining with the link: the request and the company go along; a job without a request says
-- nothing more than before.
set role authenticated;
select test.as('QP');
select test.put('bV2', (save_booking_draft(test.id('prW'), null, test.id('cQV'), null, null, array[test.id('rW')],
  current_date + 22, current_date + 22, null, null, null, '{"rate_cents": 3000, "rate_unit": "hour"}', null,
  null, 'own', null, test.id('crW'))).booking_id);
reset role;
select test.as('-');
select create_sub_booking(test.id('QP'), test.id('bV2'), 'hash-bv2', array[test.id('sWc3')], test.id('cmQV'));
select test.keep('n668', to_jsonb(respond_to_booking(null, 'hash-bv2', null, 'decline', 'Geen tijd')));
select test.ok('N668 afwijzen met de link: respond_to_booking geeft de aanvraag, het bedrijf en de melding voor de leverancier',
  test.got('n668') ->> 'code' = 'ok' and test.got('n668') ->> 'crew_request_id' = test.id('crW')::text
  and test.got('n668') ->> 'client_name' = org_display_name(test.id('A'))
  and (select count(*) from jsonb_array_elements(test.req_of(test.nids('n668'))) e
        where e ->> 'kind' = 'job_declined' and e ->> 'person_name' = 'QV Test') = test.managers('Q')
  and (select state = 'open' and last_booking_id = test.id('bV2') from crew_request_slots where id = test.id('sWc3'))
  and has_function_privilege('service_role', 'respond_to_booking(uuid, text, uuid, text, text)', 'execute')
  and not has_function_privilege('authenticated', 'respond_to_booking(uuid, text, uuid, text, text)', 'execute')
  and not has_function_privilege('authenticated', 'respond_to_booking_without_crew(uuid, text, uuid, text, text)', 'execute'));

-- J15 Beschikbaarheid for forty people over a month: W has 39 people in service and a zzp'er in its crew.
insert into test.ids select 'W' || k, gen_random_uuid() from unnest(array['', 'O', 'Z', 'Zorg']) k;
insert into test.ids select 'WE' || g, gen_random_uuid() from generate_series(1, 39) g;
insert into auth.users (id, email) select id, key || '@test.nl' from test.ids where key ~ '^W(O|Z|E[0-9]+)$';
insert into profiles (id, first_name, last_name, email) select id, key, 'Test', key || '@test.nl' from test.ids where key ~ '^W(O|Z|E[0-9]+)$';
insert into organizations (id, kind, name, can_host_projects, can_supply_crew, country_code, registration_kind, registration_number) values
  (test.id('W'), 'company', 'Crew W', true, true, 'NL', 'kvk', '90123456'),
  (test.id('WZorg'), 'sole_trader', 'WZ Licht', false, false, 'NL', 'kvk', '91234567');
insert into org_entitlements (org_id, module_key, source, valid_until) values (test.id('W'), 'core', 'pilot', current_date + 400);
insert into org_members (org_id, profile_id, role) values (test.id('W'), test.id('WO'), 'owner'), (test.id('WZorg'), test.id('WZ'), 'owner');
insert into org_members (org_id, profile_id, role) select test.id('W'), id, 'employee' from test.ids where key ~ '^WE[0-9]+$';
insert into crew_members (org_id, org_member_id) select test.id('W'), m.id from org_members m join test.ids k on k.id = m.profile_id
 where m.org_id = test.id('W') and k.key ~ '^WE[0-9]+$';
insert into connections (id, hiring_org_id, worker_org_id, worker_profile_id, initiated_by_side, state, accepted_at, created_by)
values (test.put('cWZ', gen_random_uuid()), test.id('W'), test.id('WZorg'), test.id('WZ'), 'hiring_org', 'active', now(), test.id('WO'));
insert into crew_members (org_id, connection_id) values (test.id('W'), test.id('cWZ'));
-- WE1 has an own calendar that is free, WE2 one with a whole day and a few hours busy, WE3 works on a project of W.
-- The zzp'er blocked one day (F5).
insert into calendar_sources (id, profile_id, name) values (test.put('csWE1', gen_random_uuid()), test.id('WE1'), 'Werk'),
  (test.put('csWE2', gen_random_uuid()), test.id('WE2'), 'Werk');
insert into calendar_busy_times (source_id, starts_at, ends_at, all_day) values
  (test.id('csWE2'), test.at(31, '00:00'), test.at(32, '00:00'), true),
  (test.id('csWE2'), test.at(33, '10:00'), test.at(33, '12:00'), false);
insert into availability_blocks (profile_id, starts_on, ends_on) values (test.id('WZ'), current_date + 34, current_date + 34);
set role authenticated;
select test.as('WO');
select test.put('prWW', create_project(test.id('W'), 'Eigen klus', current_date + 35, current_date + 35));
select test.put('rWW', add_project_role(test.id('prWW'), test.id('W'), (select id from save_work_role(test.id('W'), null, 'Rigger', '[]'))));
reset role;
select test.as('-');
select test.put('shWW', (save_shift(test.id('WO'), test.id('prWW'), null, current_date + 35, 'Bouw', '08:00', '17:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rWW'), 'count', 1))) ->> 'shiftId')::uuid);
select test.keep('n669p', plan_member(test.id('WO'), (select id from org_members where profile_id = test.id('WE3')),
  jsonb_build_array(jsonb_build_object('shiftId', test.id('shWW'), 'roleId', test.id('rWW')))));
set role authenticated;
select test.as('WO');
create temp table n669 as select * from crew_availability(test.id('W'), current_date + 30, current_date + 60);
select test.as('P');
select test.keep('n669o', jsonb_build_object('company', (select count(*) from crew_availability(test.id('W'), current_date + 30, current_date + 60))));
select test.as('QP');
select test.keep('n669q', jsonb_build_object(
  'qe2', (select to_jsonb(x) from crew_availability(test.id('Q'), current_date + 20, current_date + 20) x where x.crew_member_id = test.id('cmQE2')),
  'long', (select count(*) from crew_availability(test.id('Q'), current_date, current_date + 63))));
reset role;
select test.as('-');
create function test.av(k text, d int) returns text language sql stable as $$
  select answer from pg_temp.n669 x join public.crew_members c on c.id = x.crew_member_id
    left join public.org_members m on m.id = c.org_member_id
   where coalesce(m.profile_id, (select cn.worker_profile_id from public.connections cn where cn.id = c.connection_id)) = test.id(k)
     and x.day = current_date + d $$;
select test.ok('N669 Beschikbaarheid: veertig mensen over een maand in een keer, per dag kan, bezet, onbekend of ingezet, zonder reden of uren',
  (select count(*) from n669) = 40 * 31
  and (select count(distinct crew_member_id) from n669) = 40 and (select count(distinct day) from n669) = 31
  and test.av('WE1', 31) = 'can' and test.av('WE4', 31) = 'unknown'
  and test.av('WE2', 31) = 'busy' and test.av('WE2', 33) = 'can' and test.av('WE2', 30) = 'can'
  and test.av('WZ', 30) = 'can' and test.av('WZ', 34) = 'busy'
  and test.got('n669p') ->> 'code' = 'ok' and test.av('WE3', 35) = 'deployed'
  and (select project_id = test.id('prWW') and request_id is null from n669 x
        join crew_members c on c.id = x.crew_member_id join org_members m on m.id = c.org_member_id
       where m.profile_id = test.id('WE3') and x.day = current_date + 35)
  and (select count(*) from n669 where request_id is not null or (project_id is not null and answer <> 'deployed')) = 0
  and (test.got('n669o') ->> 'company')::int = 0
  and test.got('n669q') -> 'qe2' ->> 'answer' = 'deployed' and test.got('n669q') -> 'qe2' ->> 'request_id' = test.id('crW')::text
  and (test.got('n669q') ->> 'long')::int = 0
  and (select prolang = (select oid from pg_language where lanname = 'sql') from pg_proc where oid = 'crew_availability(uuid, date, date)'::regprocedure));

-- J12 Kan hij: someone in service with an own calendar that is free can; without one he is unknown.
select test.ok('N670 kan hij op een shift: iemand in dienst met een vrije eigen agenda kan, zonder agenda onbekend, een zzp''er volgt F5',
  crew_shift_answer(test.id('WE1'), false, test.id('shWW'), test.id('W')) ->> 'answer' = 'can'
  and crew_shift_answer(test.id('WE4'), false, test.id('shWW'), test.id('W')) ->> 'answer' = 'unknown'
  and crew_shift_answer(test.id('WE3'), false, test.id('shWa'), test.id('W')) ->> 'answer' = 'unknown');

-- Who may call what.
select test.ok('N671 de browser roept de nieuwe functies niet aan, behalve E6 onder een aanvraag',
  has_function_privilege('authenticated', 'crew_request_hire_context(uuid, uuid[])', 'execute')
  and not has_function_privilege('authenticated', 'answer_booking_shifts(uuid, uuid, uuid[], uuid[])', 'execute')
  and has_function_privilege('service_role', 'answer_booking_shifts(uuid, uuid, uuid[], uuid[])', 'execute')
  and not has_function_privilege('authenticated', 'answer_booking_shifts_without_crew(uuid, uuid, uuid[], uuid[])', 'execute')
  and has_function_privilege('service_role', 'answer_shift_change(uuid, uuid, boolean)', 'execute')
  and not has_function_privilege('authenticated', 'answer_shift_change_without_crew(uuid, uuid, boolean)', 'execute')
  and not has_function_privilege('authenticated', 'planning_mail_rows_without_crew_jobs(uuid[])', 'execute')
  and not has_function_privilege('authenticated', 'crew_request_mail_rows_without_jobs(uuid[])', 'execute')
  and has_function_privilege('service_role', 'planning_mail_rows(uuid[])', 'execute')
  and has_function_privilege('service_role', 'crew_request_mail_rows(uuid[])', 'execute')
  and not has_function_privilege('authenticated', 'crew_job_of_notification(notifications)', 'execute')
  and not has_function_privilege('authenticated', 'notification_item(notifications)', 'execute')
  and has_function_privilege('authenticated', 'crew_availability(uuid, date, date)', 'execute')
  and not has_function_privilege('anon', 'crew_availability(uuid, date, date)', 'execute'));

-- F4 and the link page know a crew job: job_view gives the request; a normal job gives null.
select test.ok('N672 job_view geeft bij een crew-opdracht de aanvraag, bij een gewone klus niets',
  job_view((select b from bookings b where b.id = test.id('bW')), test.id('QW')) ->> 'crewRequestId' = test.id('crW')::text
  and (select bool_and(job_view(b, b.worker_profile_id) -> 'crewRequestId' = 'null'::jsonb)
         from bookings b where b.crew_request_id is null and b.worker_profile_id is not null)
  and not has_function_privilege('authenticated', 'job_view(bookings, uuid)', 'execute')
  and not has_function_privilege('authenticated', 'job_view_without_crew(bookings, uuid)', 'execute'));

-- After the review of P.13b. A second request of A to Q on prW: Laden (day 21) and Lossen (day 22), two slots each.
select test.put('shW' || x.k, (save_shift(test.id('P'), test.id('prW'), null, current_date + x.d, x.n, '08:00', '17:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rW'), 'count', 2))) ->> 'shiftId')::uuid)
  from (values ('d', 21, 'Laden'), ('e', 22, 'Lossen')) x(k, d, n);
select test.put('crX', (request_crew(test.id('P'), test.id('scC'), jsonb_build_array(
  jsonb_build_object('shiftId', test.id('shWd'), 'roleId', test.id('rW'), 'count', 2),
  jsonb_build_object('shiftId', test.id('shWe'), 'roleId', test.id('rW'), 'count', 2)), null) ->> 'requestId')::uuid);
select test.put('sX' || x.sh || x.n, x.id) from (
  select s.id, case s.shift_id when test.id('shWd') then 'd' else 'e' end as sh,
         row_number() over (partition by s.shift_id order by s.id) as n
    from crew_request_slots s where s.crew_request_id = test.id('crX')) x;
select test.put('aX' || substr(k.key, 3), a.id) from test.ids k join shift_assignments a on a.crew_request_slot_id = k.id
 where k.key ~ '^sX[de][12]$';
-- A hires QW on prW itself too: hire_candidates of the supplier would show that job, E6 under the request does not
-- (J12, J15).
insert into bookings (id, project_id, hiring_org_id, worker_profile_id, worker_org_id, starts_on, ends_on, state, invited_at, terms_set_id)
values (test.put('bA', gen_random_uuid()), test.id('prW'), test.id('A'), test.id('QW'), test.id('QWorg'),
        current_date + 20, current_date + 20, 'sent', now(), (select terms_set_id from bookings where id = test.id('bW')));
set role authenticated;
select test.as('QP');
select test.put('bX', (save_booking_draft(test.id('prW'), null, test.id('cQW'), null, null, array[test.id('rW')],
  current_date + 21, current_date + 22, null, null, null, '{"rate_cents": 3000, "rate_unit": "hour"}', null,
  null, 'own', null, test.id('crX'))).booking_id);
reset role;
select test.as('-');
select test.keep('n673s', to_jsonb(create_sub_booking(test.id('QP'), test.id('bX'), 'hash-bx', array[test.id('sXd1')], test.id('cmQW'))));
-- The same zzp'er again under this request: Uitnodigen adds the slot to his job (ARCHITECTUUR 3.109).
select test.keep('n673', assign_crew_member(test.id('QP'), array[test.id('sXe1')], test.id('cmQW'), test.id('bX')));
set role authenticated;
select test.as('QP');
select test.keep('n673c', crew_request_hire_context(test.id('crX'), array[test.id('sXd2')]));
select test.keep('n673d', (select s from jsonb_array_elements(crew_request_detail(test.id('crX')) -> 'shifts') sh,
                                          jsonb_array_elements(sh -> 'slots') s where s ->> 'id' = test.id('sXe1')::text));
reset role;
select test.keep('n673h', (select c -> 'on_project' from jsonb_array_elements(hire_candidates(test.id('Q'), test.id('prW'), true)) c
                            where c ->> 'connection_id' = test.id('cQW')::text));
select test.as('-');
select test.ok('N673 dezelfde zzp''er nog eens onder een aanvraag: de plek gaat op zijn klus, zonder tweede klus of dossier; E6 noemt alleen zijn klussen bij de leverancier',
  test.got('n673s') ->> 'code' = 'ok' and test.got('n673') ->> 'code' = 'ok'
  and jsonb_array_length(test.got('n673') -> 'notificationIds') = 0
  and (select count(*) from bookings where crew_request_id = test.id('crX')) = 1
  and (select state = 'worker' and worker_state = 'pending' and booking_id = test.id('bX') from crew_request_slots where id = test.id('sXe1'))
  and test.got('n673d') ->> 'bookingStartsOn' = (current_date + 21)::text and test.got('n673d') ->> 'bookingEndsOn' = (current_date + 22)::text
  and (select c -> 'on_project' from jsonb_array_elements(test.got('n673c') -> 'candidates') c
        where c ->> 'crew_member_id' = test.id('cmQW')::text)
      = jsonb_build_array(jsonb_build_object('starts_on', current_date + 21, 'ends_on', current_date + 22))
  and test.got('n673h') = jsonb_build_array(jsonb_build_object('starts_on', current_date + 20, 'ends_on', current_date + 20)));

-- The company withdraws Lossen while his job is sent: D2 shows it as removed and offers it no more; he accepts the
-- rest. Until his job is accepted J15 does not say Ingezet.
select test.keep('n674w', withdraw_crew_slot(test.id('P'), test.id('aXe1')));
select test.keep('n674', jsonb_build_object('shifts', job_shifts((select b from bookings b where b.id = test.id('bX')), test.id('QW'))));
select test.keep('n674a', answer_booking_shifts(test.id('QW'), test.id('bX'), array[test.id('shWd')], null));
set role authenticated;
select test.as('QP');
select test.keep('n674', test.got('n674') || jsonb_build_object('sent',
  (select answer from crew_availability(test.id('Q'), current_date + 21, current_date + 21) where crew_member_id = test.id('cmQW'))));
reset role;
select test.as('-');
select test.keep('n674r', to_jsonb(respond_to_booking(test.id('QW'), null, test.id('bX'), 'accept')));
set role authenticated;
select test.as('QP');
select test.keep('n674', test.got('n674') || jsonb_build_object('accepted',
  (select answer from crew_availability(test.id('Q'), current_date + 21, current_date + 21) where crew_member_id = test.id('cmQW'))));
reset role;
select test.as('-');
select test.ok('N674 een plek die het bedrijf introk staat in D2 als vervallen; accepteren van de rest lukt; Ingezet pas als de klus geaccepteerd is',
  test.got('n674w') ->> 'code' = 'ok'
  and (select s ->> 'state' = 'removed' and s ->> 'removedAt' is not null from jsonb_array_elements(test.got('n674') -> 'shifts') s
        where s ->> 'shiftId' = test.id('shWe')::text)
  and (select s ->> 'state' = 'invited' from jsonb_array_elements(test.got('n674') -> 'shifts') s where s ->> 'shiftId' = test.id('shWd')::text)
  and test.got('n674a') ->> 'code' = 'ok' and test.got('n674r') ->> 'code' = 'ok'
  and (select state = 'accepted' from bookings where id = test.id('bX'))
  and (select worker_state = 'accepted' from crew_request_slots where id = test.id('sXd1'))
  and test.got('n674') ->> 'sent' <> 'deployed' and test.got('n674') ->> 'accepted' = 'deployed');

-- Shifts erbij on his accepted job: shift_added goes to him. Then he signs off from Laden; replacing him there sends
-- him no shift_removed, he went himself.
select test.keep('n675a', assign_crew_member(test.id('QP'), array[test.id('sXe2')], test.id('cmQW'), test.id('bX')));
select answer_booking_shifts(test.id('QW'), test.id('bX'), array[test.id('shWe')], null);
select test.keep('n675o', sign_off(test.id('QW'), array[test.id('aXd1')]));
select test.keep('n675', assign_crew_member(test.id('QP'), array[test.id('sXd1')], test.id('cmQE1')));
select test.ok('N675 shifts erbij op zijn geaccepteerde klus gaan naar hem; wie zich afmeldde en vervangen wordt, krijgt geen melding dat de shift vervalt',
  test.got('n675a') ->> 'code' = 'ok'
  and (select count(*) from notifications n where n.id = any(test.ids_of('n675a')) and n.kind = 'shift_added' and n.profile_id = test.id('QW')) = 1
  and test.got('n675o') ->> 'code' = 'ok' and test.got('n675') ->> 'code' = 'ok'
  and (select state = 'member' from crew_request_slots where id = test.id('sXd1'))
  and not exists (select 1 from notifications n where n.id = any(test.ids_of('n675')) and n.profile_id = test.id('QW')));

-- Ik kan toch niet on his crew job: cancel_booking gives the request and the company, and the slot opens as withdrew,
-- not as declined. Putting someone on it forgets that; so does the supplier cancelling a job himself (N666).
select test.keep('n676', to_jsonb(cancel_booking(test.id('QW'), test.id('bX'), 'Ziek')));
set role authenticated;
select test.as('QP');
select test.keep('n676d', (select s from jsonb_array_elements(crew_request_detail(test.id('crX')) -> 'shifts') sh,
                                          jsonb_array_elements(sh -> 'slots') s where s ->> 'id' = test.id('sXe2')::text));
reset role;
select test.as('-');
select test.keep('n676a', assign_crew_member(test.id('QP'), array[test.id('sXe2')], test.id('cmQE2')));
select test.keep('n676u', unassign_crew_slot(test.id('QP'), array[test.id('sXe2')]));
select test.ok('N676 ik kan toch niet op een crewklus: de aanvraag en het bedrijf gaan mee, de plek is open als teruggetrokken; wie er daarna op komt, wist dat',
  test.got('n676') ->> 'code' = 'ok' and test.got('n676') ->> 'side' = 'worker'
  and test.got('n676') ->> 'crew_request_id' = test.id('crX')::text and test.got('n676') ->> 'client_name' = org_display_name(test.id('A'))
  and (select count(*) from notifications n where n.kind = 'job_withdrew' and n.subject_id = test.id('bX') and n.org_id = test.id('Q')) = test.managers('Q')
  and test.got('n676d') ->> 'state' = 'open' and test.got('n676d') ->> 'lastBookingId' = test.id('bX')::text
  and test.got('n676d') ->> 'lastReason' = 'withdrew'
  and test.got('n676a') ->> 'code' = 'ok' and test.got('n676u') ->> 'code' = 'ok'
  and (select state = 'open' and last_booking_id is null and last_reason is null from crew_request_slots where id = test.id('sXe2'))
  and (select booking_id is null from crew_request_slots where id = test.id('sXe1'))
  and (select to_jsonb(cancel_booking(test.id('QP'), test.id('bW'), 'x')) -> 'crew_request_id') = 'null'::jsonb
  and has_function_privilege('service_role', 'cancel_booking(uuid, uuid, text, text)', 'execute')
  and not has_function_privilege('authenticated', 'cancel_booking(uuid, uuid, text, text)', 'execute')
  and not has_function_privilege('authenticated', 'cancel_booking_without_crew(uuid, uuid, text, text)', 'execute'));

-- ------------------------------------------------------------------ P.14 Chat en Berichten (0086)
-- S1 hires crew from S2 (supplier_connections, active). S1O owner, S1P planner, S1L project lead, S1E employee;
-- S2O owner, S2P planner, S2C crew. ZS is a zzp'er in the network of S1. S3 has no relation with anyone.
reset role;
select test.as('-');
insert into test.ids select k, gen_random_uuid()
  from unnest(array['S1','S1O','S1P','S1L','S1E','S2','S2O','S2P','S2C','ZS','ZSorg','S3','S3O']) k;
insert into auth.users (id, email) select id, key || '@test.nl' from test.ids
 where key in ('S1O','S1P','S1L','S1E','S2O','S2P','S2C','ZS','S3O');
insert into profiles (id, first_name, last_name, email) select id, key, 'Test', key || '@test.nl' from test.ids
 where key in ('S1O','S1P','S1L','S1E','S2O','S2P','S2C','ZS','S3O');
insert into organizations (id, kind, name, can_host_projects, country_code, registration_kind, registration_number) values
  (test.id('S1'), 'company', 'Bedrijf S1', true, 'NL', 'kvk', '78901234'),
  (test.id('S2'), 'company', 'Crew S2', true, 'NL', 'kvk', '89012345'),
  (test.id('ZSorg'), 'sole_trader', 'ZS Geluid', false, 'NL', 'kvk', '90123456'),
  (test.id('S3'), 'company', 'Bedrijf S3', true, 'NL', 'kvk', '91234567');
insert into org_members (org_id, profile_id, role) values
  (test.id('S1'), test.id('S1O'), 'owner'), (test.id('S1'), test.id('S1P'), 'planner'),
  (test.id('S1'), test.id('S1L'), 'project_lead'), (test.id('S1'), test.id('S1E'), 'employee'),
  (test.id('S2'), test.id('S2O'), 'owner'), (test.id('S2'), test.id('S2P'), 'planner'), (test.id('S2'), test.id('S2C'), 'crew'),
  (test.id('ZSorg'), test.id('ZS'), 'owner'), (test.id('S3'), test.id('S3O'), 'owner');
insert into supplier_connections (id, hiring_org_id, supplier_org_id, state, accepted_at)
values (test.put('scS', gen_random_uuid()), test.id('S1'), test.id('S2'), 'active', now());
insert into connections (id, hiring_org_id, worker_org_id, worker_profile_id, initiated_by_side, state, accepted_at)
values (test.put('cZS', gen_random_uuid()), test.id('S1'), test.id('ZSorg'), test.id('ZS'), 'hiring_org', 'active', now());

-- Starting a conversation between two companies.
select test.keep('n677', jsonb_build_object(
  'p', start_conversation(test.id('S1P'), test.id('S1'), 'supplier', test.id('S2')),
  'o', start_conversation(test.id('S2O'), test.id('S2'), 'supplier', test.id('S1')),
  'lead', start_conversation(test.id('S1L'), test.id('S1'), 'supplier', test.id('S2')),
  'crew', start_conversation(test.id('S2C'), test.id('S2'), 'supplier', test.id('S1')),
  'none', start_conversation(test.id('S1P'), test.id('S1'), 'supplier', test.id('S3')),
  'self', start_conversation(test.id('S1P'), test.id('S1'), 'supplier', test.id('S1')),
  'outside', start_conversation(test.id('S3O'), test.id('S1'), 'supplier', test.id('S2'))));
select test.put('convS', (test.got('n677') -> 'p' ->> 'conversationId')::uuid);
select test.ok('N677 een planner begint een gesprek met zijn crew-leverancier; de leverancier opent hetzelfde; een projectleider, een crewlid of zonder relatie niet',
  test.got('n677') -> 'p' ->> 'code' = 'ok' and (test.got('n677') -> 'p' ->> 'created')::boolean
  and test.got('n677') -> 'o' ->> 'conversationId' = test.id('convS')::text and not (test.got('n677') -> 'o' ->> 'created')::boolean
  and test.got('n677') -> 'lead' ->> 'code' = 'not_allowed' and test.got('n677') -> 'crew' ->> 'code' = 'not_allowed'
  and test.got('n677') -> 'none' ->> 'code' = 'no_relation' and test.got('n677') -> 'self' ->> 'code' = 'invalid'
  and test.got('n677') -> 'outside' ->> 'code' = 'not_allowed'
  and (select org_id = test.id('S1') and supplier_org_id = test.id('S2') and kind = 'supplier' from conversations where id = test.id('convS'))
  and (select count(*) from conversations where kind = 'supplier' and test.id('S1') in (org_id, supplier_org_id)) = 1);

select test.keep('n678a', post_conversation_message(test.id('S1P'), test.id('convS'), 'Hebben jullie in mei zes man?'));
select test.keep('n678b', post_conversation_message(test.id('S2P'), test.id('convS'), 'Ja, laat het weten via de aanvraag.'));
select test.ok('N678 beide kanten lezen en schrijven: de eigenaar en de planners van het bedrijf en van de leverancier',
  test.got('n678a') ->> 'code' = 'ok' and test.got('n678b') ->> 'code' = 'ok'
  and (select array_agg(r order by r) from conversation_readers((select c from conversations c where c.id = test.id('convS'))) r)
      = (select array_agg(x order by x) from unnest(array[test.id('S1O'), test.id('S1P'), test.id('S2O'), test.id('S2P')]) x));

select test.ok('N679 een bericht tussen twee bedrijven gaat alleen naar de andere kant, elk in zijn eigen onderneming',
  (select array_agg(n.profile_id order by n.profile_id) from notifications n where n.id = any(test.ids_of('n678a')))
    = (select array_agg(x order by x) from unnest(array[test.id('S2O'), test.id('S2P')]) x)
  and (select bool_and(n.org_id = test.id('S2') and n.kind = 'message_new') from notifications n where n.id = any(test.ids_of('n678a')))
  and (select array_agg(n.profile_id order by n.profile_id) from notifications n where n.id = any(test.ids_of('n678b')))
    = (select array_agg(x order by x) from unnest(array[test.id('S1O'), test.id('S1P')]) x)
  and (select bool_and(n.org_id = test.id('S1')) from notifications n where n.id = any(test.ids_of('n678b')))
  and test.got('n678a') -> 'mailIds' = test.got('n678a') -> 'notificationIds');

set role authenticated;
select test.as('S1O');
select test.keep('n680h', jsonb_build_object(
  'item', (select i from jsonb_array_elements(my_conversations(test.id('S1'))) i where i ->> 'id' = test.id('convS')::text),
  'open', conversation_messages_for(test.id('convS')),
  'rows', (select count(*) from conversation_messages where conversation_id = test.id('convS'))));
select test.as('S2O');
select test.keep('n680s', jsonb_build_object(
  'item', (select i from jsonb_array_elements(my_conversations(test.id('S2'))) i where i ->> 'id' = test.id('convS')::text),
  'open', conversation_messages_for(test.id('convS'))));
reset role;
select test.ok('N680 aan beide kanten in Berichten met het andere bedrijf als naam; een bericht van de andere kant draagt de naam van dat bedrijf',
  test.got('n680h') -> 'item' ->> 'kind' = 'supplier' and test.got('n680h') -> 'item' ->> 'name' = 'Crew S2'
  and test.got('n680h') -> 'item' ->> 'otherOrgId' = test.id('S2')::text and (test.got('n680h') -> 'item' ->> 'unread')::int = 2
  and test.got('n680h') -> 'open' ->> 'side' = 'hiring' and (test.got('n680h') ->> 'rows')::int = 2
  and (select m ->> 'senderOrgName' from jsonb_array_elements(test.got('n680h') -> 'open' -> 'messages') m
        where m ->> 'body' like 'Ja, laat%') = 'Crew S2'
  and (select m -> 'senderOrgName' from jsonb_array_elements(test.got('n680h') -> 'open' -> 'messages') m
        where m ->> 'body' like 'Hebben%') = 'null'::jsonb
  and test.got('n680s') -> 'item' ->> 'name' = 'Bedrijf S1' and test.got('n680s') -> 'item' ->> 'otherOrgId' = test.id('S1')::text
  and test.got('n680s') -> 'open' ->> 'side' = 'supplier'
  and (select m ->> 'senderOrgName' from jsonb_array_elements(test.got('n680s') -> 'open' -> 'messages') m
        where m ->> 'body' like 'Hebben%') = 'Bedrijf S1');

set role authenticated;
select test.as('S1L');
select test.keep('n681', jsonb_build_object('lead', conversation_messages_for(test.id('convS')),
  'leadRows', (select count(*) from conversations where id = test.id('convS')),
  'leadList', (select count(*) from jsonb_array_elements(my_conversations(test.id('S1'))) i where i ->> 'id' = test.id('convS')::text)));
select test.as('S2C');
select test.keep('n681', test.got('n681') || jsonb_build_object('crew', conversation_messages_for(test.id('convS')),
  'crewRows', (select count(*) from conversation_messages where conversation_id = test.id('convS'))));
reset role;
select test.ok('N681 een projectleider, een medewerker of een crewlid leest en schrijft het gesprek tussen twee bedrijven niet',
  test.got('n681') -> 'lead' = 'null'::jsonb and (test.got('n681') ->> 'leadRows')::int = 0
  and (test.got('n681') ->> 'leadList')::int = 0
  and test.got('n681') -> 'crew' = 'null'::jsonb and (test.got('n681') ->> 'crewRows')::int = 0
  and post_conversation_message(test.id('S1L'), test.id('convS'), 'x') ->> 'code' = 'not_found'
  and post_conversation_message(test.id('S1E'), test.id('convS'), 'x') ->> 'code' = 'not_found'
  and post_conversation_message(test.id('S2C'), test.id('convS'), 'x') ->> 'code' = 'not_found');

select test.ok('N682 de mail tussen twee bedrijven is message.toOrg, met het andere bedrijf, naar bedrijf, nooit de tekst',
  (select count(*) = 2 and bool_and(r.template = 'message.toOrg' and r.name = 'Bedrijf S1' and r.org_name = 'Crew S2'
                                     and r.soort = 'bedrijf' and r.link_id = test.id('convS') and r.mail_group = 'messages'
                                     and r.project_name is null and r.to_email in ('S2O@test.nl', 'S2P@test.nl'))
     from conversation_mail_rows(test.ids_of('n678a')) r)
  and (select bool_and(position('mei' in to_jsonb(r)::text) = 0) from conversation_mail_rows(test.ids_of('n678a')) r));

-- A conversation with someone in the network.
select test.keep('n683s', start_conversation(test.id('S1P'), test.id('S1'), 'connection', test.id('ZS')));
select test.put('convZ', (test.got('n683s') ->> 'conversationId')::uuid);
select test.keep('n683', post_conversation_message(test.id('S1P'), test.id('convZ'), 'Kun je de zeventiende?'));
select test.keep('n683z', post_conversation_message(test.id('ZS'), test.id('convZ'), 'Dat kan, tot zes uur.'));
select test.ok('N683 met iemand uit het netwerk: hij krijgt message.new met het bedrijf; het bedrijf krijgt message.toOrg met zijn naam',
  (select array_agg(n.profile_id) from notifications n where n.id = any(test.ids_of('n683'))) = array[test.id('ZS')]
  and test.got('n683') -> 'mailIds' = test.got('n683') -> 'notificationIds'
  and (select r.template = 'message.new' and r.name = 'Bedrijf S1' and r.org_name = 'ZS Geluid' and r.soort = 'persoon'
              and r.link_id = test.id('convZ') and r.profile_id = test.id('ZS') and r.to_email = 'ZS@test.nl'
         from conversation_mail_rows(test.ids_of('n683')) r)
  and (select array_agg(n.profile_id order by n.profile_id) from notifications n where n.id = any(test.ids_of('n683z')))
    = (select array_agg(x order by x) from unnest(array[test.id('S1O'), test.id('S1P')]) x)
  and (select count(*) = 2 and bool_and(r.template = 'message.toOrg' and r.name = 'ZS Test' and r.org_name = 'Bedrijf S1')
         from conversation_mail_rows(test.ids_of('n683z')) r));

-- The mail goes; within the hour no second one, also when the notification itself is older (the 50 minutes).
select reminder_emailed((x #>> '{}')::uuid) from jsonb_array_elements(test.got('n683') -> 'mailIds') x;
select test.keep('n684a', post_conversation_message(test.id('S1P'), test.id('convZ'), 'En de achttiende?'));
update notifications set created_at = now() - interval '70 minutes', emailed_at = now() - interval '50 minutes'
 where id = any(test.ids_of('n683'));
update notifications set created_at = now() - interval '65 minutes' where id = any(test.ids_of('n684a'));
select test.keep('n684b', post_conversation_message(test.id('S1P'), test.id('convZ'), 'Laat maar weten.'));
update notifications set emailed_at = now() - interval '61 minutes' where id = any(test.ids_of('n683'));
select test.keep('n684c', post_conversation_message(test.id('S1P'), test.id('convZ'), 'Nog een vraag.'));
select test.ok('N684 elk bericht een melding; een mail pas als er in het laatste uur geen mail van dit gesprek ging, ook na 50 minuten niet',
  jsonb_array_length(test.got('n684a') -> 'notificationIds') = 1 and jsonb_array_length(test.got('n684a') -> 'mailIds') = 0
  and jsonb_array_length(test.got('n684b') -> 'notificationIds') = 1 and jsonb_array_length(test.got('n684b') -> 'mailIds') = 0
  and jsonb_array_length(test.got('n684c') -> 'mailIds') = 1
  and test.got('n684c') -> 'mailIds' = test.got('n684c') -> 'notificationIds');

-- Who muted it or turned the group Berichten off gets no mail row; a chat has chat.new to the project.
set role authenticated;
select test.as('ZS');
select set_conversation_muted(test.id('convZ'), null, true);
reset role;
insert into notification_preferences (profile_id, kind, by_email) values (test.id('S1O'), 'messages', false);
select test.ok('N685 geen mail voor wie stil zette of de groep Berichten uitzette; de chat geeft chat.new naar het project',
  not exists (select 1 from conversation_mail_rows(test.ids_of('n684c')))
  and (select array_agg(r.profile_id) from conversation_mail_rows(test.ids_of('n683z')) r) = array[test.id('S1P')]
  and (select r.template = 'chat.new' and r.soort = 'project' and r.link_id = test.id('prC') and r.project_name = 'Chatproject'
              and r.name = 'Chatproject' and r.org_name = (test.got('nameA') #>> '{}')
         from conversation_mail_rows(array(select n.id from notifications n where n.kind = 'chat_new'
                                             and n.subject_id = test.id('convC') and n.profile_id = test.id('O'))) r)
  and not exists (select 1 from conversation_mail_rows(array(select n.id from notifications n where n.kind <> 'chat_new'
                                                               and n.kind <> 'message_new' limit 20)))
  and (select bool_and(position(m.body in to_jsonb(r)::text) = 0)
         from conversation_mail_rows(array(select id from notifications where kind in ('chat_new', 'message_new'))) r,
              conversation_messages m where length(m.body) > 8 and m.body not like 'a%'));
delete from notification_preferences where profile_id = test.id('S1O') and kind = 'messages';

-- Nieuw bericht per rol.
set role authenticated;
select test.as('S1P');
select test.keep('n686', jsonb_build_object('planner', conversation_contacts(test.id('S1'))));
select test.as('S1L');
select test.keep('n686', test.got('n686') || jsonb_build_object('lead', conversation_contacts(test.id('S1'))));
select test.as('S1E');
select test.keep('n686', test.got('n686') || jsonb_build_object('employee', conversation_contacts(test.id('S1'))));
select test.as('S2O');
select test.keep('n686', test.got('n686') || jsonb_build_object('supplier', conversation_contacts(test.id('S2'))));
select test.as('S2C');
select test.keep('n686', test.got('n686') || jsonb_build_object('crew', conversation_contacts(test.id('S2'))));
select test.as('ZS');
select test.keep('n686', test.got('n686') || jsonb_build_object('zzp', conversation_contacts(test.id('ZSorg')),
                                                                 'outside', conversation_contacts(test.id('S1'))));
reset role;
select test.ok('N686 Nieuw bericht: eigenaar en planner kiezen uit netwerk, bedrijven en collega''s; projectleider en medewerker alleen collega''s; een crewlid zijn collega''s bij de leverancier; de zzp''er zijn opdrachtgevers',
  (select p -> 'people' = jsonb_build_array(jsonb_build_object('kind', 'connection', 'withId', test.id('ZS'), 'name', 'ZS Test',
                                                             'conversationId', test.id('convZ')))
          and p -> 'companies' = jsonb_build_array(jsonb_build_object('kind', 'supplier', 'withId', test.id('S2'), 'name', 'Crew S2',
                                                                     'relation', 'supplier', 'conversationId', test.id('convS')))
          and p -> 'clients' = '[]'::jsonb
          and (select array_agg(c ->> 'withId' order by c ->> 'withId') from jsonb_array_elements(p -> 'colleagues') c)
              = (select array_agg(x::text order by x::text) from unnest(array[test.id('S1O'), test.id('S1L'), test.id('S1E')]) x)
          and (select bool_and(c ->> 'kind' = 'colleague' and c -> 'conversationId' = 'null'::jsonb) from jsonb_array_elements(p -> 'colleagues') c)
     from (select test.got('n686') -> 'planner' p) x)
  and test.got('n686') -> 'lead' -> 'people' = '[]'::jsonb and test.got('n686') -> 'lead' -> 'companies' = '[]'::jsonb
  and jsonb_array_length(test.got('n686') -> 'lead' -> 'colleagues') = 3
  and test.got('n686') -> 'employee' -> 'people' = '[]'::jsonb and jsonb_array_length(test.got('n686') -> 'employee' -> 'colleagues') = 3
  and (select c ->> 'relation' = 'client' and c ->> 'withId' = test.id('S1')::text and c ->> 'name' = 'Bedrijf S1'
         from jsonb_array_elements(test.got('n686') -> 'supplier' -> 'companies') c)
  and test.got('n686') -> 'crew' -> 'companies' = '[]'::jsonb and test.got('n686') -> 'crew' -> 'people' = '[]'::jsonb
  and (select array_agg(c ->> 'withId' order by c ->> 'withId') from jsonb_array_elements(test.got('n686') -> 'crew' -> 'colleagues') c)
      = (select array_agg(x::text order by x::text) from unnest(array[test.id('S2O'), test.id('S2P')]) x)
  and test.got('n686') -> 'zzp' -> 'clients' = jsonb_build_array(jsonb_build_object('kind', 'connection', 'withId', test.id('S1'),
                                                                                  'name', 'Bedrijf S1', 'conversationId', test.id('convZ')))
  and test.got('n686') -> 'zzp' -> 'colleagues' = '[]'::jsonb and test.got('n686') -> 'zzp' -> 'people' = '[]'::jsonb
  and test.got('n686') -> 'outside' = 'null'::jsonb
  and start_conversation(test.id('ZS'), test.id('ZSorg'), 'connection', test.id('S1')) ->> 'conversationId' = test.id('convZ')::text);

-- The relation ends: readable on both sides, closed for writing, and no longer to pick.
update supplier_connections set state = 'ended', ended_at = now(), ended_by_side = 'supplier' where id = test.id('scS');
select test.keep('n687', post_conversation_message(test.id('S2P'), test.id('convS'), 'Nog iets?'));
set role authenticated;
select test.as('S2P');
select test.keep('n687o', conversation_messages_for(test.id('convS')));
select test.as('S1P');
select test.keep('n687i', (select i from jsonb_array_elements(my_conversations(test.id('S1'))) i where i ->> 'id' = test.id('convS')::text));
select test.keep('n687c', conversation_contacts(test.id('S1')) -> 'companies');
reset role;
select test.ok('N687 na het einde van de relatie blijft het gesprek tussen twee bedrijven leesbaar en dicht (supplier_ended)',
  test.got('n687') ->> 'code' = 'closed' and test.got('n687') ->> 'reason' = 'supplier_ended'
  and test.got('n687o') ->> 'closed' = 'supplier_ended' and not (test.got('n687o') ->> 'canWrite')::boolean
  and jsonb_array_length(test.got('n687o') -> 'messages') = 2
  and test.got('n687i') ->> 'closed' = 'supplier_ended'
  and test.got('n687c') = '[]'::jsonb
  and start_conversation(test.id('S1P'), test.id('S1'), 'supplier', test.id('S2')) ->> 'code' = 'no_relation');

-- A project chat with a supplier reading along: the first crew request of the tests that gave names.
select test.put('prS', coalesce((select r.project_id from crew_requests r
                         where exists (select 1 from crew_project_readers(r.project_id) x
                                        where x not in (select planning_recipients(r.project_id)))
                         order by r.sent_at limit 1), gen_random_uuid()));
select test.put('convPS', coalesce((select id from conversations where kind = 'project' and project_id = test.id('prS')), gen_random_uuid()));
select test.put('supR', coalesce((select x from crew_project_readers(test.id('prS')) x
                          where x not in (select planning_recipients(test.id('prS'))) limit 1), gen_random_uuid()));
select test.put('mgrS', coalesce((select m.profile_id from projects p join org_members m on m.org_id = p.org_id and m.is_active and m.role = 'planner'
                          where p.id = test.id('prS') limit 1), gen_random_uuid()));
select test.as('-');
update projects set archived_at = null where id = test.id('prS');
select test.keep('n688p', post_conversation_message(test.id('mgrS'), test.id('convPS'), 'Iedereen om zeven uur bij de poort.'));
set role authenticated;
select test.as('supR');
select test.keep('n688s', conversation_messages_for(test.id('convPS')));
select test.as('mgrS');
select test.keep('n688m', conversation_messages_for(test.id('convPS')));
reset role;
select test.ok('N688 een leverancier in de chat ziet alleen het aantal en geen rollen; wie het project beheert ziet zijn bedrijf bij de namen',
  test.got('n688p') ->> 'code' = 'ok'
  and test.got('n688s') -> 'readers' = 'null'::jsonb and (test.got('n688s') ->> 'readerCount')::int > 1
  and (select bool_and(m -> 'senderRole' = 'null'::jsonb) from jsonb_array_elements(test.got('n688s') -> 'messages') m)
  and (select m ->> 'senderRole' from jsonb_array_elements(test.got('n688m') -> 'messages') m
        where m ->> 'body' like 'Iedereen%') = 'planner'
  and (select g ->> 'group' = 'suppliers'
              and g ->> 'orgName' = org_display_name((select r.supplier_org_id from crew_requests r where r.project_id = test.id('prS')
                                                        and test.id('supR') = any (org_managers(r.supplier_org_id)) limit 1))
         from jsonb_array_elements(test.got('n688m') -> 'readers') g where g ->> 'profileId' = test.id('supR')::text)
  and (select bool_and(g -> 'orgName' = 'null'::jsonb) from jsonb_array_elements(test.got('n688m') -> 'readers') g
        where g ->> 'group' <> 'suppliers'));

-- An archived project: the chat stands in Berichten as closed.
select test.as('-');
update projects set archived_at = now() where id = test.id('prC');
set role authenticated;
select test.as('P');
select test.keep('n689', (select i from jsonb_array_elements(my_conversations(test.id('A'))) i where i ->> 'id' = test.id('convC')::text));
reset role;
update projects set archived_at = null where id = test.id('prC');
select test.ok('N689 een gearchiveerd project: de chat staat in Berichten als dicht',
  test.got('n689') ->> 'closed' = 'archived' and test.got('n689') ->> 'kind' = 'project');

-- The own copy: what he wrote himself, with when and where, and nothing of anyone else.
select test.keep('n690', jsonb_build_object('s1p', my_data_as(test.id('S1P')) -> 'messages', 'cw1', my_data_as(test.id('CW1')) -> 'messages'));
select test.ok('N690 de kopie heeft de berichten die hij zelf schreef, met wanneer en waar, en niet die van een ander',
  (select count(*) from jsonb_array_elements(test.got('n690') -> 's1p') m) = 5
  and exists (select 1 from jsonb_array_elements(test.got('n690') -> 's1p') m
               where m ->> 'kind' = 'supplier' and m ->> 'orgName' = 'Crew S2' and m ->> 'body' like 'Hebben%' and m ->> 'at' is not null)
  and exists (select 1 from jsonb_array_elements(test.got('n690') -> 's1p') m
               where m ->> 'kind' = 'connection' and m ->> 'orgName' = 'Bedrijf S1')
  and position('Ja, laat' in (test.got('n690') -> 's1p')::text) = 0 and position('Dat kan' in (test.got('n690') -> 's1p')::text) = 0
  and position('ZS Test' in (test.got('n690') -> 's1p')::text) = 0
  and exists (select 1 from jsonb_array_elements(test.got('n690') -> 'cw1') m
               where m ->> 'kind' = 'job' and m ->> 'projectName' = 'Chatproject' and m ->> 'orgName' = (test.got('nameA') #>> '{}')
                 and m ->> 'body' = 'Ik kom met de bus.')
  and exists (select 1 from jsonb_array_elements(test.got('n690') -> 'cw1') m
               where m ->> 'kind' = 'project' and m ->> 'projectName' = 'Chatproject' and m ->> 'body' = 'Waar parkeren we?')
  and position('Op P3' in (test.got('n690') -> 'cw1')::text) = 0
  and my_data_as(test.id('S1P')) ? 'profile');

set role authenticated;
select test.as('S1P');
select test.ok('N691 de browser schrijft geen gesprek tussen bedrijven en roept de mailrijen niet aan; Nieuw bericht wel',
  test.throws($$insert into conversations (kind, org_id, supplier_org_id) values ('supplier', test.id('S1'), test.id('S3'))$$)
  and test.throws($$select * from conversation_mail_rows(array[gen_random_uuid()])$$)
  and test.throws($$select start_conversation(auth.uid(), test.id('S1'), 'supplier', test.id('S2'))$$)
  and not test.throws($$select conversation_contacts(test.id('S1'))$$));
reset role;
select test.ok('N692 wie wat mag aanroepen: de mailrijen alleen de service role, de oude functies niemand',
  has_function_privilege('service_role', 'conversation_mail_rows(uuid[])', 'execute')
  and not has_function_privilege('authenticated', 'conversation_mail_rows(uuid[])', 'execute')
  and not has_function_privilege('anon', 'conversation_mail_rows(uuid[])', 'execute')
  and has_function_privilege('authenticated', 'conversation_contacts(uuid)', 'execute')
  and not has_function_privilege('anon', 'conversation_contacts(uuid)', 'execute')
  and has_function_privilege('service_role', 'start_conversation(uuid, uuid, text, uuid)', 'execute')
  and not has_function_privilege('authenticated', 'start_conversation(uuid, uuid, text, uuid)', 'execute')
  and not has_function_privilege('authenticated', 'start_conversation_without_supplier(uuid, uuid, text, uuid)', 'execute')
  and not has_function_privilege('service_role', 'start_conversation_without_supplier(uuid, uuid, text, uuid)', 'execute')
  and not has_function_privilege('authenticated', 'conversation_sender_org(conversations, uuid)', 'execute')
  and has_function_privilege('service_role', 'my_data_as(uuid)', 'execute')
  and not has_function_privilege('authenticated', 'my_data_as(uuid)', 'execute')
  and not has_function_privilege('service_role', 'my_data_as_without_messages(uuid)', 'execute')
  and not has_function_privilege('authenticated', 'my_data_as_without_messages(uuid)', 'execute'));

-- After the review: G3 goes to the chat by its project, the roles of colleagues only for a manager, and the side of
-- someone in both companies.
set role authenticated;
select test.as('O');
select test.keep('n693', (select e from jsonb_array_elements(notification_feed(test.id('A'), null, false, 100) -> 'items') e
                           where e ->> 'kind' = 'chat_new' and e -> 'target' ->> 'conversationId' = test.id('convC')::text));
select test.as('S1P');
select test.keep('n693m', (select e from jsonb_array_elements(notification_feed(test.id('S1'), null, false, 100) -> 'items') e
                            where e ->> 'kind' = 'message_new' limit 1));
reset role;
select test.ok('N693 een chat_new in G3 heeft het project in zijn doel, een message_new het gesprek',
  test.got('n693') -> 'target' ->> 'side' = 'messages' and test.got('n693') -> 'target' ->> 'kind' = 'project'
  and test.got('n693') -> 'target' ->> 'projectId' = test.id('prC')::text
  and test.got('n693m') -> 'target' ->> 'side' = 'messages' and test.got('n693m') -> 'target' ->> 'conversationId' is not null
  and not (test.got('n693m') -> 'target' ? 'projectId'));

select test.ok('N694 Nieuw bericht: de rol van een collega alleen voor de eigenaar en de planners',
  (select bool_and(c ? 'role') from jsonb_array_elements(test.got('n686') -> 'planner' -> 'colleagues') c)
  and (select c ->> 'role' from jsonb_array_elements(test.got('n686') -> 'planner' -> 'colleagues') c
        where c ->> 'withId' = test.id('S1E')::text) = 'employee'
  and (select bool_and(not (c ? 'role')) from jsonb_array_elements(test.got('n686') -> 'lead' -> 'colleagues') c)
  and (select bool_and(not (c ? 'role')) from jsonb_array_elements(test.got('n686') -> 'employee' -> 'colleagues') c)
  and (select bool_and(not (c ? 'role')) from jsonb_array_elements(test.got('n686') -> 'crew' -> 'colleagues') c));

-- S2P, planner at the supplier, is also an employee of the company: he writes and reads as the supplier.
insert into org_members (org_id, profile_id, role) values (test.id('S1'), test.id('S2P'), 'employee');
set role authenticated;
select test.as('S1O');
select test.keep('n695', conversation_messages_for(test.id('convS')));
reset role;
select test.ok('N695 wie in beide bedrijven zit, schrijft van de kant waar hij eigenaar of planner is, zoals hij leest',
  (select conversation_sender_org(c, test.id('S2P')) = test.id('S2') and conversation_reader_org(c, test.id('S2P')) = test.id('S2')
     from conversations c where c.id = test.id('convS'))
  and (select m ->> 'senderOrgName' from jsonb_array_elements(test.got('n695') -> 'messages') m
        where m ->> 'body' like 'Ja, laat%') = 'Crew S2');
delete from org_members where org_id = test.id('S1') and profile_id = test.id('S2P');

-- ------------------------------------------------------------------ D.7c het Startpunt met cijfers (0087)
set role authenticated;
select test.as('P');
select test.keep('n696a', start_figures(test.id('A')));
reset role;
select test.as('nobody');
with x as (insert into projects (org_id, name, starts_on, ends_on) values (test.id('A'), 'Cijfers', current_date + 2, current_date + 25) returning id)
select test.put('prSF', id) from x;
set role authenticated;
select test.as('O');
select test.put('rSF', add_project_role(test.id('prSF'), test.id('A'), test.id('wrP4')));
reset role;
with x as (insert into shifts (project_id, org_id, day, name, starts_at, ends_at)
           values (test.id('prSF'), test.id('A'), current_date + 3, 'Opbouw',
                   (current_date + 3 + time '08:00') at time zone 'Europe/Amsterdam',
                   (current_date + 3 + time '16:00') at time zone 'Europe/Amsterdam') returning id)
select test.put('shSF1', id) from x;
with x as (insert into shifts (project_id, org_id, day, name, starts_at, ends_at)
           values (test.id('prSF'), test.id('A'), current_date + 20, 'Show',
                   (current_date + 20 + time '08:00') at time zone 'Europe/Amsterdam',
                   (current_date + 20 + time '16:00') at time zone 'Europe/Amsterdam') returning id)
select test.put('shSF2', id) from x;
insert into shift_needs (shift_id, project_role_id, headcount) values (test.id('shSF1'), test.id('rSF'), 3), (test.id('shSF2'), test.id('rSF'), 2);
-- One own person on the first shift, and two more than needed would never count above the need.
insert into shift_assignments (shift_id, project_role_id, kind, org_member_id, state)
select test.id('shSF1'), test.id('rSF'), 'employee', m.id, 'planned'
  from org_members m where m.org_id = test.id('A') and m.is_active order by m.created_at limit 1;
set role authenticated;
select test.as('P');
select test.keep('n696b', start_figures(test.id('A')));
select test.as('X');
select test.keep('n697x', coalesce(start_figures(test.id('A')), 'null'::jsonb));
reset role;

create function test.weeksum(j jsonb, f text) returns int language sql immutable as $$
  select coalesce(sum((w ->> f)::int), 0)::int from jsonb_array_elements(j -> 'weeks') w
$$;

select test.ok('N696 Startpunt in cijfers: een nieuw project telt als lopend, met zijn open plekken in de komende 30 dagen en per week nodig tegenover bezet',
  (test.got('n696b') ->> 'running')::int = (test.got('n696a') ->> 'running')::int + 1
  and (test.got('n696b') ->> 'openPlaces')::int = (test.got('n696a') ->> 'openPlaces')::int + 4
  and (test.got('n696b') ->> 'openProjects')::int = (test.got('n696a') ->> 'openProjects')::int + 1
  and test.weeksum(test.got('n696b'), 'needed') = test.weeksum(test.got('n696a'), 'needed') + 5
  and test.weeksum(test.got('n696b'), 'filled') = test.weeksum(test.got('n696a'), 'filled') + 1
  and test.weeksum(test.got('n696b'), 'shifts') = test.weeksum(test.got('n696a'), 'shifts') + 2
  and jsonb_array_length(test.got('n696b') -> 'weeks') = 6
  and jsonb_array_length(test.got('n696b') -> 'upcoming') <= 5);

select test.ok('N697 wie geen eigenaar, planner of projectleider van het bedrijf is, krijgt geen cijfers, en er staat nergens een prijs',
  test.got('n697x') = 'null'::jsonb
  and test.got('n696b')::text !~ '(cents|rate|price|outcome)');

-- ------------------------------------------------------------------ P.15 het planbord (0088)
-- An archived project with a shift in the same week must not show.
select test.as('nobody');
with x as (insert into projects (org_id, name, starts_on, ends_on, archived_at)
           values (test.id('A'), 'Oud project', current_date, current_date + 6, now()) returning id)
select test.put('prPB', id) from x;
insert into shifts (project_id, org_id, day, name, starts_at, ends_at)
values (test.id('prPB'), test.id('A'), current_date + 3, 'Weg',
        (current_date + 3 + time '09:00') at time zone 'Europe/Amsterdam',
        (current_date + 3 + time '17:00') at time zone 'Europe/Amsterdam');
set role authenticated;
select test.as('P');
select test.keep('n698', planning_board(test.id('A'), current_date, current_date + 6));
select test.keep('n699w', coalesce(planning_board(test.id('A'), current_date, current_date + 31), 'null'::jsonb));
select test.as('O');
select test.keep('n699o', coalesce(planning_board(test.id('A'), current_date, current_date + 30), 'null'::jsonb));
select test.as('L');
select test.keep('n699l', coalesce(planning_board(test.id('A'), current_date, current_date + 6), 'null'::jsonb));
select test.as('E');
select test.keep('n699e', coalesce(planning_board(test.id('A'), current_date, current_date + 6), 'null'::jsonb));
select test.as('X');
select test.keep('n699x', coalesce(planning_board(test.id('A'), current_date, current_date + 6), 'null'::jsonb));
reset role;

select test.ok('N698 het planbord geeft de projecten en shifts van de week met wie erop staat, en de eigen mensen ook zonder shift',
  exists (select 1 from jsonb_array_elements(test.got('n698') -> 'projects') p where p ->> 'id' = test.id('prSF')::text)
  and exists (select 1 from jsonb_array_elements(test.got('n698') -> 'shifts') s
               where s ->> 'id' = test.id('shSF1')::text
                 and jsonb_array_length(s -> 'people') = 1
                 and (s -> 'people' -> 0 ->> 'personKey') like 'm:%')
  and not exists (select 1 from jsonb_array_elements(test.got('n698') -> 'shifts') s where s ->> 'id' = test.id('shSF2')::text)
  and jsonb_array_length(test.got('n698') -> 'members')
      = (select count(*) from org_members m where m.org_id = test.id('A') and m.is_active and m.role <> 'crew'));

select test.ok('N699 alleen eigenaar en planner lezen het bord, en hooguit 31 dagen',
  test.got('n699o') <> 'null'::jsonb
  and test.got('n699w') = 'null'::jsonb
  and test.got('n699l') = 'null'::jsonb
  and test.got('n699e') = 'null'::jsonb
  and test.got('n699x') = 'null'::jsonb);

select test.ok('N700 een gearchiveerd project staat niet op het bord',
  not exists (select 1 from jsonb_array_elements(test.got('n698') -> 'projects') p where p ->> 'id' = test.id('prPB')::text)
  and not exists (select 1 from jsonb_array_elements(test.got('n698') -> 'shifts') s where s ->> 'projectId' = test.id('prPB')::text));

select test.ok('N701 op het bord staat nooit een prijs, een tarief of de uitkomst of stand van een dossier',
  test.got('n698')::text !~ '(cents|rate|price|outcome|dossier)');

-- ------------------------------------------------------------------ P.16 de terugblik lezen (0089)
-- bR1: both gave. bR2: only Z2 gave, the term passed. bR9: yesterday the last day, nobody gave.
set role authenticated;
select test.as('Z1');
select test.keep('n702z', my_reviews(test.id('Z1org')));
select test.keep('n703z', review_for_booking(test.id('bR1')));
select test.keep('n705c', client_reviews(test.id('A')));
select test.as('Z2');
select test.keep('n702z2', my_reviews(test.id('Z2org')));
select test.as('P');
select test.keep('n702p', my_reviews(test.id('A')));
select test.keep('n703p9', review_for_booking(test.id('bR9')));
select test.keep('n704p', person_reviews(test.id('cA1')));
select test.as('E');
select test.keep('n706e', coalesce(review_for_booking(test.id('bR1')), 'null'::jsonb));
select test.keep('n706ee', coalesce(person_reviews(test.id('cA1')), 'null'::jsonb));
select test.as('L');
select test.keep('n706l', coalesce(person_reviews(test.id('cA1')), 'null'::jsonb));
select test.as('X');
select test.keep('n706x', coalesce(review_for_booking(test.id('bR1')), 'null'::jsonb));
reset role;

select test.ok('N702 de lijst geeft per afgelopen klus of jij gaf, of het te lezen is en tot wanneer',
  exists (select 1 from jsonb_array_elements(test.got('n702z')) r
           where r ->> 'bookingId' = test.id('bR1')::text and (r ->> 'given')::boolean and (r ->> 'received')::boolean
             and r ->> 'side' = 'worker')
  and not exists (select 1 from jsonb_array_elements(test.got('n702z')) r where r ->> 'bookingId' = test.id('bR4')::text)
  and not exists (select 1 from jsonb_array_elements(test.got('n702z')) r where r ->> 'bookingId' = test.id('bR5')::text)
  and exists (select 1 from jsonb_array_elements(test.got('n702p')) r
               where r ->> 'bookingId' = test.id('bR9')::text and not (r ->> 'given')::boolean and (r ->> 'open')::boolean
                 and r ->> 'side' = 'hiring_org')
  and exists (select 1 from jsonb_array_elements(test.got('n702z2')) r
               where r ->> 'bookingId' = test.id('bR2')::text and (r ->> 'given')::boolean and not (r ->> 'open')::boolean));

select test.ok('N703 een klus geeft beide kanten zodra beiden gaven, en zonder ander zijn kant nog niet',
  test.got('n703z') -> 'mine' -> 'parts' ->> 'site' = 'unknown'
  and test.got('n703z') -> 'theirs' -> 'parts' ->> 'times' = 'not_good'
  and test.got('n703z') ->> 'state' = 'open'
  and test.got('n703p9') ->> 'state' = 'open'
  and test.got('n703p9') -> 'mine' = 'null'::jsonb
  and test.got('n703p9') -> 'theirs' = 'null'::jsonb);

select test.ok('N704 bij een persoon in het netwerk wat het bedrijf gaf, en wat hij gaf zodra het te lezen is',
  exists (select 1 from jsonb_array_elements(test.got('n704p')) r
           where r ->> 'bookingId' = test.id('bR1')::text
             and r -> 'ours' -> 'parts' ->> 'result' = 'good' and r -> 'theirs' -> 'parts' ->> 'assignment' = 'good'));

select test.ok('N705 bij een opdrachtgever ziet de zzp''er wat hij gaf en wat het bedrijf gaf',
  exists (select 1 from jsonb_array_elements(test.got('n705c')) r
           where r ->> 'bookingId' = test.id('bR1')::text
             and r -> 'given' ->> 'note' = 'Duidelijke opdracht' and r -> 'received' ->> 'note' = 'Netjes op tijd'));

select test.ok('N706 een medewerker en een buitenstaander lezen geen terugblik van een ander; een projectleider alleen die op zijn eigen projecten',
  test.got('n706e') = 'null'::jsonb and test.got('n706ee') = 'null'::jsonb
  and exists (select 1 from jsonb_array_elements(test.got('n706l')) r where r ->> 'bookingId' = test.id('bR1')::text)
  and not exists (select 1 from jsonb_array_elements(test.got('n706l')) r where r ->> 'bookingId' = test.id('bR6')::text)
  and test.got('n706x') = 'null'::jsonb);

select test.ok('N707 nergens een dossier, een uitkomst, een prijs, een cijfer of een gemiddelde',
  (test.got('n702p')::text || test.got('n703z')::text || test.got('n704p')::text || test.got('n705c')::text)
    !~ '(dossier|outcome|cents|rate|price|score|average)');

-- ------------------------------------------------------------------ P.16 de mails van de terugblik (0090)
-- bR9: the asks to Z2 and P (N403). bR1: the readable to Z1 (N398).
select test.keep('n708', (select coalesce(jsonb_agg(to_jsonb(r)), '[]') from review_mail_rows(
  array(select id from notifications where kind = 'review_ask' and subject_id = test.id('bR9'))) r));
select test.ok('N708 de mail van de vraag krijgt de ander, het project en de dag tot wanneer, per kant',
  jsonb_array_length(test.got('n708')) = 2
  and exists (select 1 from jsonb_array_elements(test.got('n708')) r, bookings b
               where b.id = test.id('bR9') and r ->> 'profile_id' = test.id('Z2')::text and r ->> 'kind' = 'review_ask'
                 and r ->> 'name' = org_display_name(b.hiring_org_id)
                 and r ->> 'project_name' = (select p.name from projects p where p.id = b.project_id)
                 and (r ->> 'until')::date = review_until(b.id)
                 and r ->> 'to_email' = (select email from profiles where id = test.id('Z2')))
  and exists (select 1 from jsonb_array_elements(test.got('n708')) r
               where r ->> 'profile_id' = test.id('P')::text and r ->> 'name' = person_name(test.id('Z2'))
                 and r -> 'bundle_ids' = jsonb_build_array(r ->> 'notification_id')));

select test.keep('n709', to_jsonb((select id from notifications where kind = 'review_readable' and subject_id = test.id('bR1')
                                     and profile_id = test.id('Z1'))));
insert into notifications (profile_id, org_id, kind, subject_table, subject_id, created_at)
select profile_id, org_id, 'review_readable', 'bookings', subject_id, now() - interval '5 minutes'
  from notifications where id = (test.got('n709') #>> '{}')::uuid;
select test.keep('n709b', to_jsonb((select id from notifications where kind = 'review_readable' and profile_id = test.id('Z1')
                                      and id <> (test.got('n709') #>> '{}')::uuid order by created_at desc limit 1)));
update notifications set emailed_at = now() - interval '10 minutes' where id = (test.got('n709') #>> '{}')::uuid;
select test.keep('n709c', to_jsonb((select count(*) from review_mail_rows(array[(test.got('n709b') #>> '{}')::uuid]))));
update notifications set emailed_at = now() - interval '2 hours' where id = (test.got('n709') #>> '{}')::uuid;
insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
select profile_id, org_id, 'review_readable', 'bookings', subject_id
  from notifications where id = (test.got('n709') #>> '{}')::uuid;
select test.keep('n709d', (select to_jsonb(r) from review_mail_rows(array(
  select id from notifications where kind = 'review_readable' and profile_id = test.id('Z1') and emailed_at is null
   order by created_at desc limit 1)) r));
select test.ok('N709 te lezen: hooguit een mail per uur, en de volgende neemt wat bleef liggen mee',
  test.got('n709c') = '0'
  and jsonb_array_length(test.got('n709d') -> 'bundle_ids') = 2
  and test.got('n709d') -> 'bundle_ids' ? (test.got('n709b') #>> '{}')
  and not (test.got('n709d') -> 'bundle_ids' ? (test.got('n709') #>> '{}'))
  and test.got('n709d') ->> 'name' = (select org_display_name(hiring_org_id) from bookings where id = test.id('bR1')));
delete from notifications where kind = 'review_readable' and profile_id = test.id('Z1')
   and id <> (test.got('n709') #>> '{}')::uuid;
update notifications set emailed_at = null where id = (test.got('n709') #>> '{}')::uuid;

select test.ok('N710 in de rij van een mail staat nooit wat iemand koos of schreef, een dossier of een prijs',
  (test.got('n708')::text || test.got('n709d')::text)
    !~ '(Duidelijke opdracht|Netjes op tijd|not_good|could_be_better|unknown|dossier|outcome|cents|rate|price)'
  and not exists (select 1 from review_mail_rows(array(select id from notifications where kind <> 'review_ask'
                                                          and kind <> 'review_readable' limit 50))));

select test.ok('N711 alleen de server leest wat de mails van de terugblik nodig hebben',
  has_function_privilege('service_role', 'review_mail_rows(uuid[])', 'execute')
  and not has_function_privilege('authenticated', 'review_mail_rows(uuid[])', 'execute')
  and not has_function_privilege('anon', 'review_mail_rows(uuid[])', 'execute'));

select test.keep('n712', (select notification_item(n) from notifications n
                            where n.kind = 'review_ask' and n.subject_id = test.id('bR9') and n.profile_id = test.id('Z2')));
select test.ok('N712 de melding Hoe ging het? staat in Planning en opent de terugblik van die klus',
  test.got('n712') ->> 'group' = 'planning' and (test.got('n712') ->> 'ok')::boolean
  and (test.got('n712') -> 'target' ->> 'review')::boolean
  and test.got('n712') -> 'target' ->> 'bookingId' = test.id('bR9')::text
  and test.got('n712') -> 'vars' ->> 'projectName' is not null);

-- ------------------------------------------------------------------ P.17 eigen agenda's op F5 (0093)
select test.keep('n713s', save_calendar_source(test.id('Z1'), null, 'Prive', 'icloud', 'enc:p17', jsonb_build_array(
  jsonb_build_object('startsAt', (current_date + 2 + time '10:00') at time zone 'Europe/Amsterdam',
                     'endsAt', (current_date + 2 + time '12:00') at time zone 'Europe/Amsterdam'),
  jsonb_build_object('startsAt', (current_date + 5)::timestamp at time zone 'Europe/Amsterdam',
                     'endsAt', (current_date + 6)::timestamp at time zone 'Europe/Amsterdam', 'allDay', true))));
select test.put('csP17', (test.got('n713s') ->> 'sourceId')::uuid);
set role authenticated;
select test.as('Z1');
select test.keep('n713z', my_calendar_busy(current_date, current_date + 10));
select test.keep('n714w', coalesce(my_calendar_busy(current_date, current_date + 400), 'null'::jsonb));
select test.keep('n715a', to_jsonb(test.throws($$select count(*) from calendar_source_addresses$$)));
select test.as('Z2');
select test.keep('n713o', my_calendar_busy(current_date, current_date + 10));
select test.as('P');
select test.keep('n715p', to_jsonb((select count(*) from calendar_busy_times) + (select count(*) from calendar_sources)));
select test.keep('n715pa', to_jsonb(test.throws($$select count(*) from calendar_source_addresses$$)));
reset role;
select test.ok('N713 alleen hij ziet zijn bezette tijden met de naam van de agenda, een ander niets van hem',
  jsonb_array_length(test.got('n713z')) = 2
  and test.got('n713z') -> 0 ->> 'sourceName' = 'Prive'
  and (test.got('n713z') -> 1 ->> 'allDay')::boolean
  and not exists (select 1 from jsonb_array_elements(test.got('n713o')) x where x ->> 'sourceId' = test.id('csP17')::text));
select test.ok('N714 hooguit een jaar per keer',
  test.got('n714w') = 'null'::jsonb);
select test.ok('N715 het adres leest niemand uit de browser, ook hij niet, en een planner leest geen tijden of agenda''s',
  test.got('n715a') = 'true' and test.got('n715pa') = 'true' and test.got('n715p') = '0');
set role authenticated;
select test.as('Z1');
select test.keep('n716', set_calendar_source(test.id('csP17'), null, false));
select test.keep('n716z', my_calendar_busy(current_date, current_date + 10));
reset role;
select test.ok('N716 een agenda die niet meetelt staat niet in de kalender, en zijn tijden zijn weg',
  test.got('n716') ->> 'code' = 'ok' and jsonb_array_length(test.got('n716z')) = 0
  and not exists (select 1 from calendar_busy_times where source_id = test.id('csP17')));
delete from calendar_sources where id = test.id('csP17');

-- ------------------------------------------------------------------ P.18 een project hergebruiken (0094)
-- The source is prSF (D.7c): role rSF, shifts on day 3 (3 needed, one own person on it) and day 20 (2 needed).
insert into project_role_answers (project_role_id, question_id, value, note, answered_by, is_proposal)
select test.id('rSF'), q.id, 'yes', 'Toelichting', test.id('O'), false
  from checklist_questions q join checklist_versions v on v.id = q.checklist_version_id and v.is_current
 order by q.sort_order limit 2
on conflict (project_role_id, question_id) do nothing;
set role authenticated;
select test.as('P');
select test.keep('n717s', project_duplicate_source(test.id('prSF')));
-- New period starts 7 days later and is 10 days long: day 3 becomes day 10, day 20 becomes 27 and falls outside.
select test.put('prDup', duplicate_project(test.id('prSF'), 'Cijfers 2027', current_date + 9, current_date + 18,
  'Hal 1', 'Utrecht', 'NL', null, null, null, null, true, true));
select test.put('prDupR', duplicate_project(test.id('prSF'), 'Alleen rollen', current_date + 30, current_date + 40,
  null, null, 'NL', null, null, null, null, true, false));
select test.as('E');
select test.keep('n720e', to_jsonb(test.throws($$select duplicate_project(test.id('prSF'), 'x', current_date, current_date)$$)));
select test.keep('n720es', coalesce(project_duplicate_source(test.id('prSF')), 'null'::jsonb));
select test.as('L');
select test.keep('n720l', to_jsonb(test.throws($$select duplicate_project(test.id('prSF'), 'x', current_date, current_date)$$)));
select test.keep('n720l2', to_jsonb(test.throws($$select duplicate_project(test.id('pr2'), 'Beurs 2', current_date + 60, current_date + 62)$$)));
select test.as('X');
select test.keep('n720x', to_jsonb(test.throws($$select duplicate_project(test.id('prSF'), 'x', current_date, current_date)$$)));
reset role;
select test.ok('N717 de bron geeft de eerste dag, het aantal rollen en de dagen met shifts',
  (test.got('n717s') ->> 'startsOn')::date = current_date + 2
  and (test.got('n717s') ->> 'roles')::int = 1
  and test.got('n717s') -> 'shiftDays' = jsonb_build_array(current_date + 3, current_date + 20));
select test.ok('N718 rollen, certificaten, antwoorden als voorstel, shifts en wat nodig is gaan mee, verschoven; een dag buiten de periode niet',
  (select count(*) from project_roles where project_id = test.id('prDup')) = 1
  and (select starts_on = current_date + 9 and ends_on = current_date + 18 and name = (select name from project_roles where id = test.id('rSF'))
         from project_roles where project_id = test.id('prDup'))
  and (select count(*) from project_role_certificates c join project_roles r on r.id = c.project_role_id where r.project_id = test.id('prDup'))
      = (select count(*) from project_role_certificates where project_role_id = test.id('rSF'))
  and (select count(*) = 2 and bool_and(a.is_proposal) and bool_and(a.note = 'Toelichting')
         from project_role_answers a join project_roles r on r.id = a.project_role_id where r.project_id = test.id('prDup'))
  and (select count(*) from shifts where project_id = test.id('prDup')) = 1
  and (select day = current_date + 10 and name = 'Opbouw'
              and (starts_at at time zone 'Europe/Amsterdam')::time = '08:00'
              and (ends_at at time zone 'Europe/Amsterdam')::time = '16:00'
         from shifts where project_id = test.id('prDup'))
  and (select n.headcount = 3 from shift_needs n join shifts s on s.id = n.shift_id where s.project_id = test.id('prDup'))
  and (select location_name = 'Hal 1' and city = 'Utrecht' from projects where id = test.id('prDup')));
select test.ok('N719 namen, klussen en de bevestiging gaan nooit mee; zonder dagen alleen de rollen',
  not exists (select 1 from shift_assignments a join shifts s on s.id = a.shift_id where s.project_id in (test.id('prDup'), test.id('prDupR')))
  and not exists (select 1 from bookings where project_id in (test.id('prDup'), test.id('prDupR')))
  and (select planning_confirmed_at is null from projects where id = test.id('prDup'))
  and (select count(*) from project_roles where project_id = test.id('prDupR')) = 1
  and not exists (select 1 from shifts where project_id = test.id('prDupR')));
select test.ok('N720 een medewerker, een projectleider van een ander project en een ander bedrijf dupliceren niet; een leider wel zijn eigen project',
  test.got('n720e') = 'true' and test.got('n720es') = 'null'::jsonb
  and test.got('n720l') = 'true' and test.got('n720l2') = 'false'
  and test.got('n720x') = 'true');

-- U.2 Eén uitvraag voor het hele netwerk (migratie 0102, DATABASE 16)
-- UA hires (owner UO, planner UP, project lead UL) for project prU. US supplies crew (owner USO), with USE in
-- service and the zzp'er UZ2 in its crew. UZ1, UZ2 and UZ3 are zzp'ers in the network of UA.
reset role;
insert into test.ids select k, gen_random_uuid()
  from unnest(array['UA','UO','UP','UL','US','USO','USE','UZ1','UZ2','UZ3','UZ1org','UZ2org','UZ3org']) k;
insert into auth.users (id, email) select id, key || '@test.nl' from test.ids where key in ('UO','UP','UL','USO','USE','UZ1','UZ2','UZ3');
insert into profiles (id, first_name, last_name, email)
select id, key, 'Test', key || '@test.nl' from test.ids where key in ('UO','UP','UL','USO','USE','UZ1','UZ2','UZ3');
update profiles set hold_days = 3 where id = test.id('UZ2');
insert into organizations (id, kind, name, can_host_projects, can_supply_crew, country_code, registration_kind, registration_number) values
  (test.id('UA'), 'company', 'Bedrijf U', true, false, 'NL', 'kvk', '41000001'),
  (test.id('US'), 'company', 'Crew U', true, true, 'NL', 'kvk', '41000002'),
  (test.id('UZ1org'), 'sole_trader', 'UZ1 Bouw', false, false, 'NL', 'kvk', '41000003'),
  (test.id('UZ2org'), 'sole_trader', 'UZ2 Bouw', false, false, 'NL', 'kvk', '41000004'),
  (test.id('UZ3org'), 'sole_trader', 'UZ3 Bouw', false, false, 'NL', 'kvk', '41000005');
insert into org_members (org_id, profile_id, role) values
  (test.id('UA'), test.id('UO'), 'owner'), (test.id('UA'), test.id('UP'), 'planner'), (test.id('UA'), test.id('UL'), 'project_lead'),
  (test.id('US'), test.id('USO'), 'owner'), (test.id('US'), test.id('USE'), 'employee'),
  (test.id('UZ1org'), test.id('UZ1'), 'owner'), (test.id('UZ2org'), test.id('UZ2'), 'owner'), (test.id('UZ3org'), test.id('UZ3'), 'owner');
insert into org_entitlements (org_id, module_key, source, valid_until) values
  (test.id('UA'), 'core', 'pilot', current_date + 400), (test.id('US'), 'core', 'pilot', current_date + 400);
insert into connections (id, hiring_org_id, worker_org_id, worker_profile_id, initiated_by_side, state, accepted_at, created_by) values
  (test.put('cU1', gen_random_uuid()), test.id('UA'), test.id('UZ1org'), test.id('UZ1'), 'hiring_org', 'active', now(), test.id('UP')),
  (test.put('cU2', gen_random_uuid()), test.id('UA'), test.id('UZ2org'), test.id('UZ2'), 'hiring_org', 'active', now(), test.id('UP')),
  (test.put('cU3', gen_random_uuid()), test.id('UA'), test.id('UZ3org'), test.id('UZ3'), 'hiring_org', 'active', now(), test.id('UP')),
  (test.put('cSU2', gen_random_uuid()), test.id('US'), test.id('UZ2org'), test.id('UZ2'), 'hiring_org', 'active', now(), test.id('USO'));
insert into supplier_connections (id, hiring_org_id, supplier_org_id, state, accepted_at)
values (test.put('scU', gen_random_uuid()), test.id('UA'), test.id('US'), 'active', now());
insert into work_roles (org_id, name) values (test.id('UA'), 'Podiumbouwer') returning test.put('wrU', id);
insert into work_roles (org_id, name) values (test.id('US'), 'Podiumbouwer') returning test.put('wrUS', id);
insert into crew_role_links (supplier_org_id, client_work_role_id, supplier_work_role_id)
values (test.id('US'), test.id('wrU'), test.id('wrUS'));
insert into crew_agreements (id, supplier_connection_id, state, valid_from, valid_until, confirmed_at, created_by)
values (test.put('agU', gen_random_uuid()), test.id('scU'), 'confirmed', current_date, current_date + 400, now(), test.id('UP'));
insert into crew_agreement_rates (agreement_id, work_role_id, rate_cents, rate_unit) values (test.id('agU'), test.id('wrU'), 3500, 'hour');
insert into crew_members (id, org_id, org_member_id, added_by)
values (test.put('cmUE', gen_random_uuid()), test.id('US'),
        (select id from org_members where profile_id = test.id('USE')), test.id('USO'));
insert into crew_members (id, org_id, connection_id, added_by)
values (test.put('cmUZ2', gen_random_uuid()), test.id('US'), test.id('cSU2'), test.id('USO'));
insert into crew_member_roles (crew_member_id, work_role_id) values (test.id('cmUE'), test.id('wrUS')), (test.id('cmUZ2'), test.id('wrUS'));

set role authenticated;
select test.as('UO');
select test.put('prU', create_project(test.id('UA'), 'Uitvraag', current_date + 60, current_date + 62));
select test.put('rU', add_project_role(test.id('prU'), test.id('UA'), test.id('wrU')));
reset role;
insert into project_leads (project_id, profile_id) values (test.id('prU'), test.id('UL'));
select test.put('shU1', (save_shift(test.id('UP'), test.id('prU'), null, current_date + 60, 'Opbouw', '08:00', '16:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rU'), 'count', 3))) ->> 'shiftId')::uuid);
select test.put('shU2', (save_shift(test.id('UP'), test.id('prU'), null, current_date + 61, 'Show', '08:00', '16:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rU'), 'count', 1))) ->> 'shiftId')::uuid);

create function test.uitems() returns jsonb language sql stable as $$
  select jsonb_build_array(jsonb_build_object('shiftId', test.id('shU1'), 'roleId', test.id('rU'), 'slotCount', 3),
                           jsonb_build_object('shiftId', test.id('shU2'), 'roleId', test.id('rU'), 'slotCount', 1)) $$;
create function test.upeople() returns jsonb language sql stable as $$
  select jsonb_build_array(jsonb_build_object('connectionId', test.id('cU1')),
                           jsonb_build_object('connectionId', test.id('cU2'), 'skip', jsonb_build_array(1)),
                           jsonb_build_object('connectionId', test.id('cU3'))) $$;
create function test.usup(p_count int, p_pref uuid[]) returns jsonb language sql stable as $$
  select jsonb_build_array(jsonb_build_object('supplierConnectionId', test.id('scU'), 'lines',
           jsonb_build_array(jsonb_build_object('index', 0, 'count', p_count, 'preferred', to_jsonb(p_pref))))) $$;
create function test.uterms() returns jsonb language sql stable as $$
  select jsonb_build_object('rate_cents', 4000, 'rate_unit', 'hour') $$;
create function test.uitem(p_shift text) returns uuid language sql stable security definer as $$
  select id from inquiry_items where inquiry_id = test.id('inqU') and shift_id = test.id(p_shift) $$;
create function test.urc(p_conn text) returns uuid language sql stable security definer as $$
  select id from inquiry_recipients where inquiry_id = test.id('inqU') and connection_id = test.id(p_conn) $$;
create function test.uresp(p_shift text, p_conn text) returns uuid language sql stable security definer as $$
  select r.id from inquiry_responses r where r.inquiry_item_id = test.uitem(p_shift) and r.recipient_id = test.urc(p_conn) $$;

-- Saving: suppliers, preferences, the rights of the project lead, the limits.
set role authenticated;
select test.as('UP');
select test.keep('n745', jsonb_build_object(
  'hidden', save_project_inquiry(test.id('prU'), null, 'Kun je?', current_date + 3, test.uitems(), test.upeople(),
                                 test.usup(1, array[test.id('cmUE')])),
  'tooMany', save_project_inquiry(test.id('prU'), null, null, null, test.uitems(), '[]', test.usup(4, '{}')),
  'otherProject', save_project_inquiry(test.id('prU'), null, null, null,
                    jsonb_build_array(jsonb_build_object('shiftId', test.id('shQ1'), 'roleId', test.id('rQ'), 'slotCount', 1)), '[]', '[]')));
reset role;
select set_crew_visible(test.id('USO'), test.id('scU'), true);
set role authenticated;
select test.as('UP');
select test.keep('n745b', jsonb_build_object(
  'zzpHidden', save_project_inquiry(test.id('prU'), null, null, null, test.uitems(), test.upeople(), test.usup(1, array[test.id('cmUZ2')])),
  'saved', save_project_inquiry(test.id('prU'), null, 'Kun je?', current_date + 3, test.uitems(), test.upeople(),
                                test.usup(1, array[test.id('cmUE')]))));
select test.put('inqU', (test.got('n745b') -> 'saved' ->> 'inquiryId')::uuid);
select test.as('UL');
select test.keep('n746', jsonb_build_object(
  'leadSuppliers', save_project_inquiry(test.id('prU'), null, null, null, test.uitems(), test.upeople(), test.usup(1, '{}')),
  'leadPeople', save_project_inquiry(test.id('prU'), null, null, null, test.uitems(), test.upeople(), '[]'),
  'leadCrew', crew_for_client(test.id('scU'), test.id('prU'))));
reset role;
select test.ok('N745 een uitvraag van het project: de mensen met hun shifts, de leverancier met een aantal en een voorkeur',
  test.got('n745b') -> 'saved' ->> 'code' = 'ok'
  and (select project_id = test.id('prU') and per_shift and title = 'Uitvraag' from inquiries where id = test.id('inqU'))
  and (select skipped_items = array[test.uitem('shU2')] from inquiry_recipients where id = test.urc('cU2'))
  and (select skipped_items = '{}' from inquiry_recipients where id = test.urc('cU1'))
  and (select count = 1 and preferred = array[test.id('cmUE')] from inquiry_supplier_lines where inquiry_id = test.id('inqU'))
  and jsonb_array_length(test.got('n745b') -> 'saved' -> 'recipients') = 3);
select test.ok('N746 een voorkeur alleen van wie zichtbaar is; meer dan de plekken of een ander project kan niet',
  test.got('n745') -> 'hidden' ->> 'field' = 'suppliers' and test.got('n745b') -> 'zzpHidden' ->> 'field' = 'suppliers'
  and test.got('n745') -> 'tooMany' ->> 'field' = 'suppliers' and test.got('n745') -> 'otherProject' ->> 'field' = 'items');
select test.ok('N747 de projectleider vraagt zzp''ers, geen leveranciers, en ziet hun crew niet',
  test.got('n746') -> 'leadSuppliers' ->> 'code' = 'not_allowed' and test.got('n746') -> 'leadPeople' ->> 'code' = 'ok'
  and test.got('n746') -> 'leadCrew' = 'null'::jsonb);
delete from inquiries where id = (test.got('n746') -> 'leadPeople' ->> 'inquiryId')::uuid;

-- What a client sees of the crew.
set role authenticated;
select test.as('UP');
select test.keep('n748', crew_for_client(test.id('scU'), test.id('prU')));
reset role;
select test.keep('n748s', jsonb_build_object('byPlanner', set_crew_share(test.id('UP'), test.id('cmUZ2'), true),
                                             'self', set_crew_share(test.id('UZ2'), test.id('cmUZ2'), true)));
set role authenticated;
select test.as('UP');
select test.keep('n748b', crew_for_client(test.id('scU'), test.id('prU')));
select test.as('UZ1');
select test.keep('n748x', coalesce(crew_for_client(test.id('scU'), test.id('prU')), 'null'::jsonb));
reset role;
select test.ok('N748 het bedrijf ziet per shift hoeveel kunnen, en namen alleen van wie zichtbaar is en zelf instemde',
  (select (l ->> 'available')::int = 2 from jsonb_array_elements(test.got('n748') -> 'lines') l where l ->> 'shiftId' = test.id('shU1')::text)
  and jsonb_array_length(test.got('n748') -> 'people') = 1
  and test.got('n748') -> 'people' -> 0 ->> 'crewMemberId' = test.id('cmUE')::text
  and jsonb_array_length(test.got('n748b') -> 'people') = 2
  and test.got('n748')::text not like '%@%' and test.got('n748x') = 'null'::jsonb);
select test.ok('N749 alleen de zzp''er zelf zet delen aan; uit de crew gaan zet het weer uit',
  test.got('n748s') -> 'byPlanner' ->> 'code' = 'not_allowed' and test.got('n748s') -> 'self' ->> 'code' = 'ok'
  and set_crew_visible(test.id('UP'), test.id('scU'), false) ->> 'code' = 'not_allowed');

-- Sending: the zzp'ers get the inquiry, the supplier a crew request in it with the preference.
select test.keep('n750', send_project_inquiry_as(test.id('UP'), test.id('inqU'),
  (select jsonb_object_agg(id::text, md5(id::text)) from inquiry_recipients where inquiry_id = test.id('inqU'))));
select test.put('crU', (test.got('n750') -> 'crewRequests' -> 0 ->> 'requestId')::uuid);
select test.ok('N750 versturen: drie zzp''ers, een crewaanvraag in deze uitvraag, de voorkeur op de eerste plek',
  test.got('n750') ->> 'code' = 'ok' and jsonb_array_length(test.got('n750') -> 'recipients') = 3
  and (select state = 'sent' from inquiries where id = test.id('inqU'))
  and (select skipped_items = array[test.uitem('shU2')] from inquiry_recipients where id = test.urc('cU2'))
  and (select inquiry_id = test.id('inqU') and project_id = test.id('prU') from crew_requests where id = test.id('crU'))
  and (select count(*) = 1 and count(*) filter (where preferred_crew_member_id = test.id('cmUE')) = 1
         from crew_request_slots where crew_request_id = test.id('crU'))
  and exists (select 1 from notifications n where n.kind = 'crew_request_received' and n.subject_id = test.id('crU')));

-- Answering: a yes needs his terms, holds for his own days, other times, a yes that stays keeps its date.
select test.keep('n751', jsonb_build_object(
  'noTerms', respond_to_inquiry_as(test.id('UZ1'), test.id('inqU'),
               jsonb_build_array(jsonb_build_object('itemId', test.uitem('shU1'), 'answer', 'yes'))),
  'partly', respond_to_inquiry_as(test.id('UZ1'), test.id('inqU'),
               jsonb_build_array(jsonb_build_object('itemId', test.uitem('shU1'), 'answer', 'partly', 'days', jsonb_build_array(current_date + 60)))),
  'tooLong', respond_to_inquiry_as(test.id('UZ1'), test.id('inqU'),
               jsonb_build_array(jsonb_build_object('itemId', test.uitem('shU2'), 'answer', 'times', 'terms', test.uterms(),
                 'startsAt', ((current_date + 61) + time '07:00') at time zone 'Europe/Amsterdam',
                 'endsAt', ((current_date + 62) + time '09:00') at time zone 'Europe/Amsterdam'))),
  'z1', respond_to_inquiry_as(test.id('UZ1'), test.id('inqU'), jsonb_build_array(
          jsonb_build_object('itemId', test.uitem('shU1'), 'answer', 'yes', 'terms', test.uterms()),
          jsonb_build_object('itemId', test.uitem('shU2'), 'answer', 'times', 'terms', test.uterms(),
            'startsAt', ((current_date + 61) + time '09:00') at time zone 'Europe/Amsterdam',
            'endsAt', ((current_date + 61) + time '15:00') at time zone 'Europe/Amsterdam'))),
  'z2', respond_to_inquiry_as(test.id('UZ2'), test.id('inqU'),
          jsonb_build_array(jsonb_build_object('itemId', test.uitem('shU1'), 'answer', 'yes', 'terms', test.uterms()))),
  'z2Skipped', respond_to_inquiry_as(test.id('UZ2'), test.id('inqU'),
          jsonb_build_array(jsonb_build_object('itemId', test.uitem('shU2'), 'answer', 'yes', 'terms', test.uterms()))),
  'z3', respond_to_inquiry_as(test.id('UZ3'), test.id('inqU'), jsonb_build_array(
          jsonb_build_object('itemId', test.uitem('shU1'), 'answer', 'yes', 'terms', test.uterms()),
          jsonb_build_object('itemId', test.uitem('shU2'), 'answer', 'yes', 'terms', test.uterms())))));
update inquiry_responses set valid_until = current_date + 20 where id = test.uresp('shU1', 'cU1');
select test.keep('n752', respond_to_inquiry_as(test.id('UZ1'), test.id('inqU'),
  jsonb_build_array(jsonb_build_object('itemId', test.uitem('shU1'), 'answer', 'yes', 'terms', test.uterms()))));
select test.ok('N751 een ja vraagt zijn voorwaarden en houdt vast tot zijn eigen dagen; kan deels en een te lange tijd kunnen niet',
  test.got('n751') -> 'noTerms' ->> 'field' = 'terms' and test.got('n751') -> 'partly' ->> 'field' = 'answers'
  and test.got('n751') -> 'tooLong' ->> 'field' = 'times'
  and test.got('n751') -> 'z1' ->> 'code' = 'ok' and test.got('n751') -> 'z2' ->> 'code' = 'ok'
  and test.got('n751') -> 'z3' ->> 'code' = 'ok' and test.got('n751') -> 'z2Skipped' ->> 'field' = 'answers'
  and (select valid_until = current_date + 3 from inquiry_responses where id = test.uresp('shU1', 'cU2'))
  and (select valid_until = current_date + 14 and proposed_terms_set_id is not null from inquiry_responses where id = test.uresp('shU1', 'cU3'))
  and (select answer = 'yes' and (starts_at at time zone 'Europe/Amsterdam')::time = '09:00'
         from inquiry_responses where id = test.uresp('shU2', 'cU1')));
select test.ok('N752 een ja die een ja blijft, houdt zijn datum',
  test.got('n752') ->> 'code' = 'ok' and (select valid_until = current_date + 20 from inquiry_responses where id = test.uresp('shU1', 'cU1')));

-- A changed shift: the answers on it lapse, the zzp'er hears it and answers again.
select save_shift(test.id('UP'), test.id('prU'), test.id('shU2'), current_date + 61, 'Show', '10:00', '18:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rU'), 'count', 1)));
select test.keep('n753', jsonb_build_object(
  'lapsed', assign_inquiry_shifts_as(test.id('UP'), test.urc('cU1'), test.id('prU'), array[test.uresp('shU2', 'cU1')], 'assign'),
  'again', respond_to_inquiry_as(test.id('UZ1'), test.id('inqU'), jsonb_build_array(
             jsonb_build_object('itemId', test.uitem('shU1'), 'answer', 'yes', 'terms', test.uterms()),
             jsonb_build_object('itemId', test.uitem('shU2'), 'answer', 'times', 'terms', test.uterms(),
               'startsAt', ((current_date + 61) + time '11:00') at time zone 'Europe/Amsterdam',
               'endsAt', ((current_date + 61) + time '17:00') at time zone 'Europe/Amsterdam')))));
select test.ok('N753 een gewijzigde shift laat het antwoord vervallen; akkoord kan dan niet, opnieuw antwoorden wel',
  test.got('n753') -> 'lapsed' ->> 'reason' = 'lapsed'
  and exists (select 1 from notifications where profile_id = test.id('UZ1') and kind = 'inquiry_shift_changed' and subject_id = test.id('inqU'))
  and exists (select 1 from notifications where profile_id = test.id('UZ3') and kind = 'inquiry_shift_changed')
  and test.got('n753') -> 'again' ->> 'code' = 'ok'
  and (select outcome is null from inquiry_responses where id = test.uresp('shU2', 'cU1'))
  and (select outcome = 'lapsed' from inquiry_responses where id = test.uresp('shU2', 'cU3')));

-- Approving: the job is there and accepted, with his own times; a lapsed yes, a full line, the lead and no hiring.
update inquiry_responses set valid_until = current_date - 1 where id = test.uresp('shU1', 'cU2');
delete from org_entitlements where org_id = test.id('UA');
select test.keep('n754', jsonb_build_object(
  'noHire', assign_inquiry_shifts_as(test.id('UP'), test.urc('cU1'), test.id('prU'), array[test.uresp('shU1', 'cU1')], 'assign')));
insert into org_entitlements (org_id, module_key, source, valid_until) values (test.id('UA'), 'core', 'pilot', current_date + 400);
select test.keep('n754b', jsonb_build_object(
  'byDate', assign_inquiry_shifts_as(test.id('UP'), test.urc('cU2'), test.id('prU'), array[test.uresp('shU1', 'cU2')], 'assign',
                                     array[md5('byDate')]),
  'byLead', assign_inquiry_shifts_as(test.id('UL'), test.urc('cU1'), test.id('prU'), array[test.uresp('shU1', 'cU1')], 'assign'),
  'one', assign_inquiry_shifts_as(test.id('UP'), test.urc('cU1'), test.id('prU'),
                                  array[test.uresp('shU1', 'cU1'), test.uresp('shU2', 'cU1')], 'assign')));
update inquiry_items set slot_count = 2, places = 2 where id = test.uitem('shU1');
select test.keep('n755', jsonb_build_object(
  'two', assign_inquiry_shifts_as(test.id('UO'), test.urc('cU3'), test.id('prU'), array[test.uresp('shU1', 'cU3')], 'assign')));
select test.ok('N754 akkoord maakt de klus, geaccepteerd, met zijn eigen tijden op die plek; zijn andere ja blijft niet hangen',
  test.got('n754b') -> 'one' ->> 'result' = 'accepted'
  and (select state = 'accepted' and origin = 'inquiry' from bookings where id = (test.got('n754b') -> 'one' ->> 'bookingId')::uuid)
  and (select (starts_at at time zone 'Europe/Amsterdam')::time = '11:00' and state = 'accepted' from shift_assignments
        where booking_id = (test.got('n754b') -> 'one' ->> 'bookingId')::uuid and shift_id = test.id('shU2'))
  and (select starts_at is null from shift_assignments
        where booking_id = (test.got('n754b') -> 'one' ->> 'bookingId')::uuid and shift_id = test.id('shU1')));
select test.ok('N755 een vervallen ja, de projectleider of een bedrijf dat niet inhuurt: geen klus',
  test.got('n754b') -> 'byDate' ->> 'reason' = 'lapsed' and test.got('n754b') -> 'byLead' ->> 'code' = 'not_allowed'
  and test.got('n754') -> 'noHire' ->> 'code' = 'cannot_hire'
  and not exists (select 1 from bookings where project_id = test.id('prU') and worker_profile_id = test.id('UZ2')));
select test.ok('N756 na een akkoord krijgt wie nog ja zei niet vanzelf dit keer niet; een vervallen ja geeft geen klus (U.9)',
  test.got('n755') -> 'two' ->> 'result' = 'accepted' and test.got('n755') -> 'two' -> 'othersNotThisTime' = '[]'::jsonb
  and (select outcome is null from inquiry_responses where id = test.uresp('shU1', 'cU2'))
  and assign_inquiry_shifts_as(test.id('UP'), test.urc('cU2'), test.id('prU'), array[test.uresp('shU1', 'cU2')], 'assign') ->> 'code'
      = 'conflict'
  and (select count(*) from bookings where project_id = test.id('prU')) = 2);

-- A name sent back.
select test.put('slU', (select id from crew_request_slots where crew_request_id = test.id('crU')));
select assign_crew_member(test.id('USO'), array[test.id('slU')], test.id('cmUE'), null);
select test.keep('n757', jsonb_build_object(
  'byLead', return_crew_name_as(test.id('UL'), test.id('slU'), null),
  'bySupplier', return_crew_name_as(test.id('USO'), test.id('slU'), null),
  'back', return_crew_name_as(test.id('UP'), test.id('slU'), 'Liever iemand met ervaring')));
select test.ok('N757 het bedrijf stuurt een naam terug: de plek is weer open, de leverancier hoort het met de reden',
  test.got('n757') -> 'back' ->> 'code' = 'ok' and test.got('n757') -> 'byLead' ->> 'code' = 'not_allowed'
  and test.got('n757') -> 'bySupplier' ->> 'code' = 'not_allowed'
  and (select state = 'open' and crew_member_id is null and last_reason = 'returned' and return_note = 'Liever iemand met ervaring'
         from crew_request_slots where id = test.id('slU'))
  and exists (select 1 from notifications n where n.kind = 'crew_request_name_returned' and n.profile_id = test.id('USO')));

-- An inquiry to a supplier only, and the old inquiry without a project as before.
select test.put('shU3', (save_shift(test.id('UP'), test.id('prU'), null, current_date + 62, 'Afbouw', '08:00', '12:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rU'), 'count', 2))) ->> 'shiftId')::uuid);
set role authenticated;
select test.as('UP');
select test.keep('n758', save_project_inquiry(test.id('prU'), null, null, null,
  jsonb_build_array(jsonb_build_object('shiftId', test.id('shU3'), 'roleId', test.id('rU'), 'slotCount', 2)), '[]', test.usup(2, '{}')));
reset role;
select test.keep('n758b', send_project_inquiry_as(test.id('UP'), (test.got('n758') ->> 'inquiryId')::uuid, '{}'));
select test.ok('N758 een uitvraag alleen aan een leverancier gaat ook',
  test.got('n758b') ->> 'code' = 'ok' and jsonb_array_length(test.got('n758b') -> 'crewRequests') = 1
  and (select state = 'sent' from inquiries where id = (test.got('n758') ->> 'inquiryId')::uuid));
select test.ok('N759 een uitvraag zonder project houdt de oude regels: de ja geldt tot de vroegste datum',
  (select inquiry_hold_until(rc.id) = least(i.feedback_by, current_date + p.hold_days)
     from inquiry_recipients rc join inquiries i on i.id = rc.inquiry_id join connections c on c.id = rc.connection_id
     join profiles p on p.id = c.worker_profile_id where i.project_id is null limit 1));

-- U.3 De mails en meldingen van de uitvraag van het project (migratie 0103, DATABASE 16.4)
reset role;
insert into test.ids select k, gen_random_uuid() from unnest(array['UZ4', 'UZ4org']) k;
insert into auth.users (id, email) values (test.id('UZ4'), 'UZ4@test.nl');
insert into profiles (id, first_name, last_name, email) values (test.id('UZ4'), 'UZ4', 'Test', 'UZ4@test.nl');
insert into organizations (id, kind, name, can_host_projects, can_supply_crew, country_code, registration_kind, registration_number)
values (test.id('UZ4org'), 'sole_trader', 'UZ4 Bouw', false, false, 'NL', 'kvk', '41000006');
insert into org_members (org_id, profile_id, role) values (test.id('UZ4org'), test.id('UZ4'), 'owner');
insert into connections (id, hiring_org_id, worker_org_id, worker_profile_id, initiated_by_side, state, accepted_at, created_by)
values (test.put('cU4', gen_random_uuid()), test.id('UA'), test.id('UZ4org'), test.id('UZ4'), 'hiring_org', 'active', now(), test.id('UP'));
select test.put('shU4', (save_shift(test.id('UP'), test.id('prU'), null, current_date + 62, 'Laden', '13:00', '17:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rU'), 'count', 2))) ->> 'shiftId')::uuid);
set role authenticated;
select test.as('UP');
select test.put('inqU2', (save_project_inquiry(test.id('prU'), null, null, current_date + 3,
  jsonb_build_array(jsonb_build_object('shiftId', test.id('shU4'), 'roleId', test.id('rU'), 'slotCount', 2)),
  jsonb_build_array(jsonb_build_object('connectionId', test.id('cU2')), jsonb_build_object('connectionId', test.id('cU4'))),
  test.usup(1, '{}')) ->> 'inquiryId')::uuid);
reset role;
select test.keep('n760s', send_project_inquiry_as(test.id('UP'), test.id('inqU2'),
  (select jsonb_object_agg(id::text, md5(id::text || 'u2')) from inquiry_recipients where inquiry_id = test.id('inqU2'))));
create function test.u2item() returns uuid language sql stable security definer as $$
  select id from inquiry_items where inquiry_id = test.id('inqU2') $$;
create function test.u2resp(p_conn text) returns uuid language sql stable security definer as $$
  select r.id from inquiry_responses r join inquiry_recipients rc on rc.id = r.recipient_id
   where rc.inquiry_id = test.id('inqU2') and rc.connection_id = test.id(p_conn) $$;
select test.ok('N760 per persoon wat hij gevraagd is: de shifts, de eerste en de laatste dag, het project',
  (select count(*) = 2 and bool_and(project_name = 'Uitvraag' and first_day = current_date + 62
          and shifts -> 0 ->> 'start' = '13:00' and jsonb_array_length(shifts) = 1)
     from ask_recipient_lines(test.id('inqU2')))
  and (select jsonb_array_length(shifts) = 2 from ask_recipient_lines(test.id('inqU')) l
        join inquiry_recipients rc on rc.id = l.recipient_id where rc.connection_id = test.id('cU1'))
  and (select jsonb_array_length(shifts) = 1 from ask_recipient_lines(test.id('inqU')) l
        join inquiry_recipients rc on rc.id = l.recipient_id where rc.connection_id = test.id('cU2')));

-- The mails of the company: the answers once a day.
select respond_to_inquiry_as(test.id('UZ4'), test.id('inqU2'),
  jsonb_build_array(jsonb_build_object('itemId', test.u2item(), 'answer', 'times', 'terms', test.uterms(),
    'startsAt', ((current_date + 62) + time '14:00') at time zone 'Europe/Amsterdam',
    'endsAt', ((current_date + 62) + time '17:00') at time zone 'Europe/Amsterdam')));
select test.keep('n761', jsonb_build_object(
  'first', (select jsonb_agg(jsonb_build_object('inquiry', a.inquiry_id, 'emails', to_jsonb(a.emails))) from ask_answer_mails() a),
  'second', (select count(*) from ask_answer_mails())));
select test.ok('N761 over nieuwe antwoorden een mail per dag aan wie het hoort, niet bij elk antwoord',
  (select count(*) = 1 from jsonb_array_elements(test.got('n761') -> 'first') x where x ->> 'inquiry' = test.id('inqU2')::text
     and x -> 'emails' @> '["uo@test.nl", "up@test.nl"]'::jsonb and not (x -> 'emails' @> '["ul@test.nl"]'::jsonb))
  and (test.got('n761') ->> 'second')::int = 0);

-- Herinneren: who did not answer, and the supplier with an open place; at most once a day.
select test.put('slU2', (select s.id from crew_request_slots s join crew_requests r on r.id = s.crew_request_id
                           where r.inquiry_id = test.id('inqU2')));
select assign_crew_member(test.id('USO'), array[test.id('slU2')], test.id('cmUE'), null);
select test.keep('n762', jsonb_build_object(
  'lead', remind_inquiry_as(test.id('UL'), test.id('inqU2')),
  'full', remind_inquiry_as(test.id('UP'), test.id('inqU2'))));
select return_crew_name_as(test.id('UP'), test.id('slU2'), null);
select test.keep('n762', test.got('n762') || jsonb_build_object(
  'one', remind_inquiry_as(test.id('UP'), test.id('inqU2')),
  'again', remind_inquiry_as(test.id('UP'), test.id('inqU2'))));
select test.ok('N762 herinneren gaat naar wie niet antwoordde, en voor eigenaar en planner ook naar de leverancier met een open plek, een keer per dag; de projectleider alleen bij zijn eigen uitvraag (0104)',
  test.got('n762') -> 'lead' ->> 'code' = 'not_found'
  and test.got('n762') -> 'full' -> 'recipients' = '["uz2@test.nl"]'::jsonb and test.got('n762') -> 'full' -> 'suppliers' = '[]'::jsonb
  and test.got('n762') -> 'one' ->> 'code' = 'ok' and test.got('n762') -> 'one' -> 'recipients' = '[]'::jsonb
  and test.got('n762') -> 'one' -> 'suppliers' -> 0 ->> 'email' = 'uso@test.nl'
  and test.got('n762') -> 'one' -> 'suppliers' -> 0 ->> 'requestId' = (select id::text from crew_requests where inquiry_id = test.id('inqU2'))
  and jsonb_array_length(test.got('n762') -> 'one' -> 'suppliers') = 1 and test.got('n762') -> 'one' ->> 'projectName' = 'Uitvraag'
  and test.got('n762') -> 'again' ->> 'reason' = 'reminded');

-- The daily run: a yes that lapses soon, then a yes that lapsed.
update inquiry_responses set valid_until = current_date + 2 where id = test.u2resp('cU4');
select test.keep('n763', jsonb_build_object('first', to_jsonb(queue_ask_reminders()), 'second', to_jsonb(queue_ask_reminders())));
select test.keep('n763r', (select jsonb_agg(to_jsonb(m)) from ask_mail_rows(array(select jsonb_array_elements_text(test.got('n763') -> 'first')::uuid)) m));
update inquiry_responses set valid_until = current_date - 1 where id = test.u2resp('cU4');
select test.keep('n764', to_jsonb(queue_ask_reminders()));
select test.keep('n764r', (select jsonb_agg(to_jsonb(m)) from ask_mail_rows(array(select jsonb_array_elements_text(test.got('n764'))::uuid)) m));
select test.ok('N763 twee dagen voor de laatste dag van een ja hoort het bedrijf het, een keer; een ja die al voorbij is, vervalt (U.9)',
  jsonb_array_length(test.got('n763') -> 'first') = 3
  and (select count(*) = 1 from notifications n where n.id in (select jsonb_array_elements_text(test.got('n763') -> 'first')::uuid)
        and n.kind = 'inquiry_lapsed' and n.profile_id = test.id('UZ2'))
  and jsonb_array_length(test.got('n763') -> 'second') = 0
  and (select bool_and(x ->> 'person_name' = 'UZ4 Test' and x ->> 'day' = (current_date + 2)::text)
         from jsonb_array_elements(test.got('n763r')) x where x ->> 'mail_kind' = 'ask.lapsing')
  and (select array_agg(x ->> 'to_email' order by x ->> 'to_email') = array['uo@test.nl', 'up@test.nl']
         from jsonb_array_elements(test.got('n763r')) x where x ->> 'mail_kind' = 'ask.lapsing'));
select test.ok('N764 na de laatste dag vervalt de ja; de zzp''er hoort het met zijn shift en zijn eigen tijden',
  (select outcome = 'lapsed' from inquiry_responses where id = test.u2resp('cU4'))
  and jsonb_array_length(test.got('n764')) = 1 and test.got('n764r') -> 0 ->> 'mail_kind' = 'ask.lapsed'
  and test.got('n764r') -> 0 ->> 'to_email' = 'uz4@test.nl' and test.got('n764r') -> 0 -> 'shifts' -> 0 ->> 'start' = '14:00'
  and cardinality(queue_ask_reminders()) = 0);

-- A changed shift: save_shift gives the notifications, with the shift.
select respond_to_inquiry_as(test.id('UZ4'), test.id('inqU2'),
  jsonb_build_array(jsonb_build_object('itemId', test.u2item(), 'answer', 'yes', 'terms', test.uterms())));
select test.keep('n765', save_shift(test.id('UP'), test.id('prU'), test.id('shU4'), current_date + 62, 'Laden', '12:00', '17:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rU'), 'count', 2))));
select test.keep('n765r', (select jsonb_agg(to_jsonb(m)) from ask_mail_rows(array(select jsonb_array_elements_text(test.got('n765') -> 'notificationIds')::uuid)) m));
select test.ok('N765 een gewijzigde shift geeft de mail met de nieuwe tijden en de dag',
  (select count(*) = 1 from jsonb_array_elements(test.got('n765r')) x
    where x ->> 'mail_kind' = 'ask.shiftChanged' and x ->> 'to_email' = 'uz4@test.nl' and x ->> 'day' = (current_date + 62)::text
      and x -> 'shifts' -> 0 ->> 'start' = '12:00'));

-- Akkoord en dit keer niet: the shifts in the answer, and the mails for who had a yes on a full line.
select test.keep('n766', (select jsonb_agg(to_jsonb(m)) from ask_mail_rows(array(
  select n.id from notifications n where n.kind = 'inquiry_not_this_time' and n.subject_id = test.id('inqU'))) m));
select test.keep('n766c', (select jsonb_agg(to_jsonb(m)) from ask_mail_rows(array(
  select n.id from notifications n where n.subject_id = test.id('crU') and n.kind in ('crew_request_received', 'crew_request_name_returned'))) m));
select test.ok('N766 een akkoord stuurt niemand vanzelf dit keer niet; de leverancier: de aanvraag met voorkeur, de teruggestuurde naam (U.9)',
  test.got('n766') is null
  and (select count(*) = 1 from jsonb_array_elements(test.got('n766c')) x
        where x ->> 'mail_kind' = 'ask.supplierNew' and (x ->> 'preferred')::boolean and x ->> 'to_email' = 'uso@test.nl'
          and x ->> 'actor_name' = 'UP Test')
  and (select count(*) = 1 from jsonb_array_elements(test.got('n766c')) x
        where x ->> 'mail_kind' = 'ask.nameReturned' and jsonb_array_length(x -> 'shifts') = 1)
  and test.plain(coalesce(test.got('n766')::text, '')) not like '%4000%' and test.plain(test.got('n766c')::text) not like '%3500%');

-- The notifications in the app.
select test.as('UP');
select test.keep('n767', jsonb_build_object(
  'answered', (select notification_item(n) from notifications n
                where n.profile_id = test.id('UP') and n.kind = 'inquiry_answered' and n.subject_id = test.id('inqU2') limit 1),
  'lapsing', (select notification_item(n) from notifications n
               where n.profile_id = test.id('UP') and n.kind = 'inquiry_lapsing' and n.subject_id = test.id('inqU2') limit 1)));
select test.as('UZ4');
select test.keep('n767w', (select notification_item(n) from notifications n
                            where n.profile_id = test.id('UZ4') and n.kind = 'inquiry_shift_changed' and n.subject_id = test.id('inqU2') limit 1));
reset role;
select test.ok('N767 een melding over een uitvraag van het project heeft de woorden van Uitvragen en leidt naar het project',
  test.got('n767') -> 'answered' ->> 'kind' = 'ask_answered' and test.got('n767') -> 'answered' -> 'vars' ->> 'projectName' = 'Uitvraag'
  and test.got('n767') -> 'answered' -> 'target' ->> 'tab' = 'ask'
  and test.got('n767') -> 'answered' -> 'target' ->> 'projectId' = test.id('prU')::text
  and test.got('n767') -> 'lapsing' ->> 'kind' = 'ask_lapsing' and test.got('n767') -> 'lapsing' -> 'target' ->> 'tab' = 'team'
  and test.got('n767') -> 'lapsing' -> 'vars' ->> 'name' = 'UZ4 Test'
  and test.got('n767w') ->> 'kind' = 'ask_shift_changed' and test.got('n767w') -> 'vars' ->> 'date' = (current_date + 62)::text
  and test.got('n767w') -> 'target' ->> 'inquiryId' = test.id('inqU2')::text and test.got('n767w') ->> 'group' = 'inquiry');

-- Sluiten: every yes stays, who did not answer hears it, the open places of the supplier lapse.
select respond_to_inquiry_as(test.id('UZ4'), test.id('inqU2'),
  jsonb_build_array(jsonb_build_object('itemId', test.u2item(), 'answer', 'yes', 'terms', test.uterms())));
select test.keep('n768', jsonb_build_object(
  'cancel', close_inquiry_as(test.id('UP'), test.id('inqU2'), 'cancel'),
  'close', close_inquiry_as(test.id('UP'), test.id('inqU2'), 'close')));
select test.keep('n768r', (select jsonb_agg(to_jsonb(m)) from ask_mail_rows(array(select jsonb_array_elements_text(test.got('n768') -> 'close' -> 'notificationIds')::uuid)) m));
select test.ok('N768 sluiten laat elke ja staan, wie niet antwoordde en de leverancier horen het, open plekken vervallen',
  test.got('n768') -> 'cancel' ->> 'code' = 'invalid_input' and test.got('n768') -> 'close' ->> 'code' = 'ok'
  and test.got('n768') -> 'close' -> 'recipients' = '["uz2@test.nl"]'::jsonb
  and (select outcome is null and answer = 'yes' from inquiry_responses where id = test.u2resp('cU4'))
  and (select count(*) = 1 and bool_and(x ->> 'to_email' = 'uz2@test.nl') from jsonb_array_elements(test.got('n768r')) x where x ->> 'mail_kind' = 'ask.closed')
  and (select count(*) = 1 from jsonb_array_elements(test.got('n768r')) x where x ->> 'mail_kind' = 'ask.supplierClosed')
  and not exists (select 1 from crew_requests r join crew_request_slots s on s.crew_request_id = r.id
                   where r.inquiry_id = test.id('inqU2') and s.state = 'open')
  and (select state = 'cancelled' from crew_requests where inquiry_id = test.id('inqU2')));

-- U.4 Het paneel Uitvragen in het project (migratie 0104, DATABASE 16.5)
reset role;
-- UZ2 said yes with his own times to another company: that holds shift shU1 for others.
insert into connections (id, hiring_org_id, worker_org_id, worker_profile_id, initiated_by_side, state, accepted_at, created_by)
values (test.put('cAU2', gen_random_uuid()), test.id('A'), test.id('UZ2org'), test.id('UZ2'), 'hiring_org', 'active', now(), test.id('P'));
insert into inquiries (id, org_id, title, state, sent_at, feedback_by, per_shift, created_by)
values (test.put('inqHold', gen_random_uuid()), test.id('A'), 'Elders', 'sent', now(), current_date + 3, true, test.id('P'));
insert into inquiry_items (id, inquiry_id, project_id, project_role_id, starts_on, ends_on, sort_order)
values (test.put('itHold', gen_random_uuid()), test.id('inqHold'), test.id('prQ'), test.id('rQ'), current_date + 60, current_date + 60, 0);
insert into inquiry_recipients (id, inquiry_id, connection_id, sent_at, responded_at)
values (test.put('rcHold', gen_random_uuid()), test.id('inqHold'), test.id('cAU2'), now(), now());
insert into inquiry_responses (inquiry_item_id, recipient_id, answer, valid_until, responded_at, starts_at, ends_at)
values (test.id('itHold'), test.id('rcHold'), 'yes', current_date + 5, now(),
        (current_date + 60 + time '09:00') at time zone 'Europe/Amsterdam', (current_date + 60 + time '12:00') at time zone 'Europe/Amsterdam');

set role authenticated;
select test.as('UP');
select test.keep('n769', ask_network(test.id('prU'), array[test.id('shU1'), test.id('shU2'), test.id('shU4')]));
select test.keep('n770', jsonb_build_object(
  'uz2', (select x -> 'shifts' from jsonb_array_elements(test.got('n769') -> 'workers') x where x ->> 'connectionId' = test.id('cU2')::text),
  'day', (select is_available from network_availability(test.id('UZ2'), current_date + 60, current_date + 60))));
select test.as('UL');
select test.keep('n769l', ask_network(test.id('prU'), array[test.id('shU1')]));
select test.as('UZ1');
select test.keep('n769z', ask_network(test.id('prU'), array[test.id('shU1')]));
reset role;
select test.ok('N769 het netwerk voor Uitvragen: zzp''ers per shift en leveranciers in een lijst, op naam; de projectleider zonder leveranciers',
  (select count(*) >= 4 from jsonb_array_elements(test.got('n769') -> 'workers'))
  and (select bool_and(jsonb_array_length(x -> 'shifts') = 3 and x -> 'shifts' -> 0 ->> 'shiftId' = test.id('shU1')::text)
         from jsonb_array_elements(test.got('n769') -> 'workers') x)
  and (select bool_and((s ->> 'onProject')::boolean = exists (select 1 from shift_assignments a
                         where a.shift_id = (s ->> 'shiftId')::uuid and assignment_profile(a) = c.worker_profile_id
                           and slot_holds(assignment_state(a))))
         from jsonb_array_elements(test.got('n769') -> 'workers') x
         join connections c on c.id = (x ->> 'connectionId')::uuid
         cross join jsonb_array_elements(x -> 'shifts') s)
  and test.got('n769') -> 'suppliers' -> 0 ->> 'supplierConnectionId' = test.id('scU')::text
  and test.got('n769') -> 'suppliers' -> 0 -> 'roleIds' ? test.id('rU')::text
  and test.got('n769l') -> 'suppliers' = '[]'::jsonb
  and not exists (select 1 from jsonb_array_elements(test.got('n769l') -> 'workers') x
                   join connections c on c.id = (x ->> 'connectionId')::uuid
                  where not exists (select 1 from bookings b where b.project_id = test.id('prU') and b.worker_profile_id = c.worker_profile_id))
  and test.got('n769z') is null
  and test.plain(test.got('n769')::text) not like '%3500%' and test.plain(test.got('n769')::text) not like '%4000%');
select test.ok('N770 een ja aan een ander bedrijf houdt de shift vast; nooit bij wie of waarom',
  test.got('n770') -> 'uz2' -> 0 ->> 'answer' = 'held'
  and test.got('n770') -> 'uz2' -> 1 ->> 'answer' <> 'held'
  and test.got('n770') ->> 'day' = 'false'
  and test.got('n769')::text not like '%Elders%' and test.got('n769')::text not like '%' || test.id('inqHold')::text || '%');

-- What came back, a concept and Weggooien.
set role authenticated;
select test.as('UP');
select test.put('inqDraft', (save_project_inquiry(test.id('prU'), null, 'Concept', current_date + 3,
  jsonb_build_array(jsonb_build_object('shiftId', test.id('shU4'), 'roleId', test.id('rU'), 'slotCount', 2)),
  jsonb_build_array(jsonb_build_object('connectionId', test.id('cU4'))), test.usup(1, '{}')) ->> 'inquiryId')::uuid);
select test.keep('n771', project_asks(test.id('prU')));
select test.as('UL');
select test.keep('n771l', jsonb_build_object('asks', project_asks(test.id('prU')),
  'discard', discard_project_inquiry(test.id('inqDraft'))));
select test.as('UZ1');
select test.keep('n771z', project_asks(test.id('prU')));
select test.as('UP');
select test.keep('n772', jsonb_build_object('sent', discard_project_inquiry(test.id('inqU2')),
  'draft', discard_project_inquiry(test.id('inqDraft'))));
reset role;
create function test.uask(p_id text) returns jsonb language sql stable as $$
  select x from jsonb_array_elements(test.got('n771') -> 'inquiries') x where x ->> 'id' = test.id(p_id)::text $$;
select test.ok('N771 wat er binnenkwam: per uitvraag de ontvangers met hun stand en de leveranciers; een concept met wat je koos',
  test.uask('inqU2') ->> 'state' = 'closed'
  and (select x ->> 'state' = 'answered' and (x ->> 'yes')::int = 1 from jsonb_array_elements(test.uask('inqU2') -> 'recipients') x
        where x ->> 'connectionId' = test.id('cU4')::text)
  and (select x ->> 'state' in ('asked', 'seen') and not (x ->> 'remindable')::boolean
         from jsonb_array_elements(test.uask('inqU2') -> 'recipients') x where x ->> 'connectionId' = test.id('cU2')::text)
  and test.uask('inqU2') -> 'suppliers' -> 0 ->> 'state' = 'closed'
  and test.uask('inqDraft') ->> 'state' = 'draft' and (test.uask('inqDraft') ->> 'places')::int = 2
  and test.uask('inqDraft') -> 'items' -> 0 ->> 'shiftId' = test.id('shU4')::text
  and test.uask('inqDraft') -> 'recipients' -> 0 ->> 'connectionId' = test.id('cU4')::text
  and test.uask('inqDraft') -> 'suppliers' -> 0 -> 'lines' -> 0 ->> 'count' = '1'
  and test.uask('inqU') ->> 'state' = 'sent' and test.uask('inqU') -> 'suppliers' -> 0 ->> 'requestId' is not null
  and (select x ->> 'id' from jsonb_array_elements(test.got('n771') -> 'inquiries') x limit 1) = test.id('inqDraft')::text
  and not exists (select 1 from jsonb_array_elements(test.got('n771l') -> 'asks' -> 'inquiries') x
                   where x -> 'suppliers' <> '[]'::jsonb)
  and not exists (select 1 from jsonb_array_elements(test.got('n771l') -> 'asks' -> 'inquiries') x where (x ->> 'canAct')::boolean)
  and (test.uask('inqU') ->> 'canAct')::boolean
  and test.got('n771z') is null and test.plain(test.got('n771l')::text) not like '%4000%' and test.plain(test.got('n771l')::text) not like '%3500%');
select test.ok('N772 weggooien kan alleen bij een concept, door wie het mag beheren',
  test.got('n771l') -> 'discard' ->> 'code' = 'not_found'
  and test.got('n772') -> 'sent' ->> 'code' = 'conflict' and test.got('n772') -> 'draft' ->> 'code' = 'ok'
  and not exists (select 1 from inquiries where id = test.id('inqDraft'))
  and exists (select 1 from inquiries where id = test.id('inqU2')));

-- Herinneren per leverancier.
update crew_requests set reminded_at = null where inquiry_id = test.id('inqU');
update crew_request_slots set state = 'open', crew_member_id = null, org_member_id = null, booking_id = null, worker_state = null
 where id = (select sl.id from crew_request_slots sl join crew_requests q on q.id = sl.crew_request_id
              where q.inquiry_id = test.id('inqU') and sl.state = 'open' limit 1);
select test.keep('n773', jsonb_build_object(
  'lead', remind_inquiry_as(test.id('UL'), test.id('inqU'), null, (select id from crew_requests where inquiry_id = test.id('inqU'))),
  'leadAll', remind_inquiry_as(test.id('UL'), test.id('inqU')),
  'leadClose', close_inquiry_as(test.id('UL'), test.id('inqU'), 'close'),
  'other', remind_inquiry_as(test.id('UP'), test.id('inqU'), null, (select id from crew_requests where inquiry_id = test.id('inqU2'))),
  'one', remind_inquiry_as(test.id('UP'), test.id('inqU'), null, (select id from crew_requests where inquiry_id = test.id('inqU'))),
  'again', remind_inquiry_as(test.id('UP'), test.id('inqU'), null, (select id from crew_requests where inquiry_id = test.id('inqU')))));
select test.ok('N773 herinneren per leverancier: alleen die leverancier, een keer per dag; een projectleider herinnert en sluit alleen zijn eigen uitvraag',
  test.got('n773') -> 'lead' ->> 'code' = 'not_found' and test.got('n773') -> 'leadAll' ->> 'code' = 'not_found'
  and test.got('n773') -> 'leadClose' ->> 'code' = 'not_found' and test.got('n773') -> 'other' ->> 'code' = 'not_found'
  and test.got('n773') -> 'one' ->> 'code' = 'ok' and test.got('n773') -> 'one' -> 'recipients' = '[]'::jsonb
  and jsonb_array_length(test.got('n773') -> 'one' -> 'suppliers') = 1
  and test.got('n773') -> 'again' ->> 'reason' = 'reminded');


-- U.5 Het antwoord van de zzp'er (0105): his own times, a changed shift, and his list. An inquiry of its own.
select test.put('shU5', (save_shift(test.id('UP'), test.id('prU'), null, current_date + 62, 'Avond', '18:00', '22:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rU'), 'count', 1))) ->> 'shiftId')::uuid);
set role authenticated;
select test.as('UP');
select test.put('inqU5', (save_project_inquiry(test.id('prU'), null, null, current_date + 3,
  jsonb_build_array(jsonb_build_object('shiftId', test.id('shU5'), 'roleId', test.id('rU'), 'slotCount', 1)),
  jsonb_build_array(jsonb_build_object('connectionId', test.id('cU4'))), '[]'::jsonb) ->> 'inquiryId')::uuid);
reset role;
select send_project_inquiry_as(test.id('UP'), test.id('inqU5'),
  (select jsonb_object_agg(id::text, md5(id::text || 'u5')) from inquiry_recipients where inquiry_id = test.id('inqU5')));
create function test.u5item() returns uuid language sql stable security definer as $$
  select id from inquiry_items where inquiry_id = test.id('inqU5') $$;
create function test.u5resp() returns uuid language sql stable security definer as $$
  select r.id from inquiry_responses r join inquiry_recipients rc on rc.id = r.recipient_id
   where rc.inquiry_id = test.id('inqU5') $$;
select test.keep('n774a', respond_to_inquiry_as(test.id('UZ4'), test.id('inqU5'),
  jsonb_build_array(jsonb_build_object('itemId', test.u5item(), 'answer', 'times', 'terms', test.uterms(),
    'startsAt', ((current_date + 62) + time '19:00') at time zone 'Europe/Amsterdam',
    'endsAt', ((current_date + 62) + time '22:00') at time zone 'Europe/Amsterdam'))));
set role authenticated;
select test.as('UZ4');
select test.keep('n774', jsonb_build_object('one', my_inquiry(test.id('inqU5')), 'list', my_inquiries(test.id('UZ4org'))));
reset role;
select test.ok('N774 de zzp''er leest zijn eigen tijden bij een ja op andere tijden, en de uitvraag zegt bij welk project hij hoort (0105)',
  test.got('n774a') ->> 'code' = 'ok'
  and test.got('n774') -> 'one' ->> 'projectId' = test.id('prU')::text
  and test.got('n774') -> 'one' -> 'items' -> 0 -> 'response' ->> 'startsAt' is not null
  and test.got('n774') -> 'one' -> 'items' -> 0 -> 'response' ->> 'endsAt' is not null
  and (test.got('n774') -> 'one' -> 'items' -> 0 -> 'response' ->> 'shiftChanged')::boolean is false);
select test.ok('N775 in zijn lijst per uitvraag het project en hoeveel ja, nee, vervallen en gewijzigd (0105)',
  exists (select 1 from jsonb_array_elements(test.got('n774') -> 'list') x
           where x ->> 'id' = test.id('inqU5')::text and x ->> 'projectId' = test.id('prU')::text
             and x ->> 'projectName' = 'Uitvraag' and (x ->> 'yes')::int = 1 and (x ->> 'no')::int = 0
             and (x ->> 'lapsed')::int = 0 and (x ->> 'changed')::int = 0));
-- The company changes the shift: his yes lapses, and the page says the shift changed.
select save_shift(test.id('UP'), test.id('prU'), test.id('shU5'), current_date + 62, 'Avond', '17:00', '22:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rU'), 'count', 1)));
set role authenticated;
select test.as('UZ4');
select test.keep('n776', jsonb_build_object('one', my_inquiry(test.id('inqU5')), 'list', my_inquiries(test.id('UZ4org'))));
reset role;
select test.ok('N776 een gewijzigde shift: zijn ja is vervallen en de regel zegt dat de shift veranderde; een ja die op zijn datum verviel niet (0105)',
  test.got('n776') -> 'one' -> 'items' -> 0 -> 'response' ->> 'outcome' = 'lapsed'
  and (test.got('n776') -> 'one' -> 'items' -> 0 -> 'response' ->> 'shiftChanged')::boolean
  and exists (select 1 from jsonb_array_elements(test.got('n776') -> 'list') x
               where x ->> 'id' = test.id('inqU5')::text and (x ->> 'changed')::int = 1 and (x ->> 'yes')::int = 0)
  and (select (inquiry_response_view(jsonb_populate_record(r, jsonb_build_object(
                 'decided_at', ((r.valid_until + 1) + time '06:00')::text || '+01'))) ->> 'shiftChanged')::boolean is false
         from inquiry_responses r where r.id = test.u5resp()));


-- U.6 De leverancier (0106): the preference on a place, a returned name, visible and sharing. An inquiry of its own.
select test.put('shU6', (save_shift(test.id('UP'), test.id('prU'), null, current_date + 61, 'Afbouw', '18:00', '22:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rU'), 'count', 2))) ->> 'shiftId')::uuid);
set role authenticated;
select test.as('UP');
select test.put('inqU6', (save_project_inquiry(test.id('prU'), null, null, current_date + 3,
  jsonb_build_array(jsonb_build_object('shiftId', test.id('shU6'), 'roleId', test.id('rU'), 'slotCount', 2)), '[]'::jsonb,
  jsonb_build_array(jsonb_build_object('supplierConnectionId', test.id('scU'), 'lines',
    jsonb_build_array(jsonb_build_object('index', 0, 'count', 2, 'preferred', jsonb_build_array(test.id('cmUE'))))))) ->> 'inquiryId')::uuid);
reset role;
select send_project_inquiry_as(test.id('UP'), test.id('inqU6'), '{}'::jsonb);
select test.put('crU6', (select id from crew_requests where inquiry_id = test.id('inqU6')));
select test.put('slU6p', (select id from crew_request_slots where crew_request_id = test.id('crU6') and preferred_crew_member_id is not null));
select test.put('slU6o', (select id from crew_request_slots where crew_request_id = test.id('crU6') and preferred_crew_member_id is null));
set role authenticated;
select test.as('USO');
select test.keep('n777', jsonb_build_object(
  'detail', crew_request_detail(test.id('crU6')),
  'who', crew_candidates(test.id('crU6'), array[test.id('slU6p'), test.id('slU6o')]),
  'list', crew_requests_for_supplier(test.id('US'))));
reset role;
create function test.u6slot(p_key text, p_slot text) returns jsonb language sql stable as $$
  select sl from jsonb_array_elements(test.got(p_key) -> 'detail' -> 'shifts') sh, jsonb_array_elements(sh -> 'slots') sl
   where sl ->> 'id' = test.id(p_slot)::text $$;
create function test.u6who(p_key text, p_member text) returns jsonb language sql stable as $$
  select w from jsonb_array_elements(test.got(p_key) -> 'who') w where w ->> 'id' = test.id(p_member)::text $$;
select test.ok('N777 de leverancier ziet per rol op een shift hoeveel van zijn crew kan, de voorkeur op de plek, of hij kan en nog deelt, bij Wie wie de voorkeur is, en in J11 hoeveel voorkeuren (0106)',
  test.got('n777') -> 'detail' ->> 'inquiryId' = test.id('inqU6')::text
  and (test.got('n777') -> 'detail' ->> 'closed')::boolean is false
  and test.u6slot('n777', 'slU6p') -> 'preferred' ->> 'crewMemberId' = test.id('cmUE')::text
  and test.u6slot('n777', 'slU6p') -> 'preferred' ->> 'kind' = 'employee'
  and (test.u6slot('n777', 'slU6p') -> 'preferred' ->> 'inCrew')::boolean
  and (test.u6slot('n777', 'slU6p') -> 'preferred' ->> 'shared')::boolean
  and test.u6slot('n777', 'slU6p') -> 'preferred' ->> 'answer' in ('can', 'busy', 'unknown')
  and test.u6slot('n777', 'slU6o') -> 'preferred' = 'null'::jsonb
  and (test.u6who('n777', 'cmUE') ->> 'preferred')::boolean and not (test.u6who('n777', 'cmUZ2') ->> 'preferred')::boolean
  and (select (x ->> 'preferred')::int = 1 from jsonb_array_elements(test.got('n777') -> 'list') x where x ->> 'id' = test.id('crU6')::text)
  and (select (a ->> 'total')::int = 2 and (a ->> 'free')::int between 0 and 2
         from jsonb_array_elements(test.got('n777') -> 'detail' -> 'shifts') sh, jsonb_array_elements(sh -> 'available') a
        where sh ->> 'id' = test.id('shU6')::text and a ->> 'roleId' = test.id('rU')::text));

-- The supplier gives the preference, the company sends him back with its words.
select assign_crew_member(test.id('USO'), array[test.id('slU6p')], test.id('cmUE'), null);
select return_crew_name_as(test.id('UP'), test.id('slU6p'), 'Liever iemand met heftruck');
set role authenticated;
select test.as('USO');
select test.keep('n778', jsonb_build_object(
  'detail', crew_request_detail(test.id('crU6')),
  'who', crew_candidates(test.id('crU6'), array[test.id('slU6p')])));
reset role;
select test.ok('N778 een teruggestuurde naam: de plek is open met de woorden van het bedrijf, en Wie wijst aan wie terugging (0106)',
  test.u6slot('n778', 'slU6p') ->> 'state' = 'open'
  and test.u6slot('n778', 'slU6p') ->> 'returnNote' = 'Liever iemand met heftruck'
  and test.u6slot('n778', 'slU6p') ->> 'returnedName' = 'USE Test'
  and (test.u6who('n778', 'cmUE') ->> 'returned')::boolean
  and not (test.u6who('n778', 'cmUZ2') ->> 'returned')::boolean);

-- Mijn crew zichtbaar in J10, delen in J13 and F9.
select set_crew_share(test.id('UZ2'), test.id('cmUZ2'), true);
set role authenticated;
select test.as('USO');
select test.keep('n779', jsonb_build_object('overview', supplier_overview(test.id('US')), 'crew', crew_list(test.id('US')),
  'worker', crew_member_detail(test.id('cmUZ2')), 'employee', crew_member_detail(test.id('cmUE'))));
select test.as('UZ2');
select test.keep('n780', client_detail(test.id('cSU2')));
reset role;
select test.ok('N779 J10 per opdrachtgever of de crew zichtbaar is en hoeveel zzp''ers instemden; J13 of een crewlid instemde (0106)',
  (select (x ->> 'crewVisible')::boolean and (x -> 'crew' ->> 'size')::int = 2 and (x -> 'crew' ->> 'workers')::int = 1
          and (x -> 'crew' ->> 'shared')::int = 1
     from jsonb_array_elements(test.got('n779') -> 'overview') x where x ->> 'otherOrgId' = test.id('UA')::text)
  and (select (m ->> 'shared')::boolean from jsonb_array_elements(test.got('n779') -> 'crew' -> 'members') m
        where m ->> 'id' = test.id('cmUZ2')::text)
  and (select m -> 'shared' = 'null'::jsonb from jsonb_array_elements(test.got('n779') -> 'crew' -> 'members') m
        where m ->> 'id' = test.id('cmUE')::text)
  and (test.got('n779') -> 'worker' ->> 'shared')::boolean and test.got('n779') -> 'employee' -> 'shared' = 'null'::jsonb);
select test.ok('N780 F9: de zzp''er ziet zijn plek in de crew van die opdrachtgever en of hij deelt (0106)',
  test.got('n780') -> 'crew' ->> 'memberId' = test.id('cmUZ2')::text
  and (test.got('n780') -> 'crew' ->> 'shared')::boolean and not (test.got('n780') -> 'crew' ->> 'ended')::boolean);


-- U.7 Akkoord in Inplannen (0107): per shift and role who said yes, in order, the terms only for owner and planner.
-- A project of its own: the zzp'ers of the U.2 tests already have a job on prU, so a send skips them there.
set role authenticated;
select test.as('UP');
select test.put('prU7', create_project(test.id('UA'), 'Akkoord', current_date + 70, current_date + 71));
select test.put('rU7', add_project_role(test.id('prU7'), test.id('UA'), test.id('wrU')));
reset role;
insert into project_leads (project_id, profile_id) values (test.id('prU7'), test.id('UL'));
select test.put('shU7', (save_shift(test.id('UP'), test.id('prU7'), null, current_date + 70, 'Laat', '16:00', '20:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rU7'), 'count', 1))) ->> 'shiftId')::uuid);
set role authenticated;
select test.as('UP');
select test.keep('n781s', save_project_inquiry(test.id('prU7'), null, null, current_date + 3,
  jsonb_build_array(jsonb_build_object('shiftId', test.id('shU7'), 'roleId', test.id('rU7'), 'slotCount', 1)),
  jsonb_build_array(jsonb_build_object('connectionId', test.id('cU1')), jsonb_build_object('connectionId', test.id('cU3'))),
  '[]'::jsonb));
select test.put('inqU7', (test.got('n781s') ->> 'inquiryId')::uuid);
reset role;
select test.keep('n781t', send_project_inquiry_as(test.id('UP'), test.id('inqU7'),
  (select jsonb_object_agg(id::text, md5(id::text || 'u7')) from inquiry_recipients where inquiry_id = test.id('inqU7'))));
create function test.u7item() returns uuid language sql stable security definer as $$
  select id from inquiry_items where inquiry_id = test.id('inqU7') $$;
create function test.u7resp(p_user text) returns uuid language sql stable security definer as $$
  select r.id from inquiry_responses r join inquiry_recipients rc on rc.id = r.recipient_id join connections c on c.id = rc.connection_id
   where rc.inquiry_id = test.id('inqU7') and c.worker_profile_id = test.id(p_user) $$;
create function test.u7rc(p_user text) returns uuid language sql stable security definer as $$
  select rc.id from inquiry_recipients rc join connections c on c.id = rc.connection_id
   where rc.inquiry_id = test.id('inqU7') and c.worker_profile_id = test.id(p_user) $$;
select respond_to_inquiry_as(test.id('UZ1'), test.id('inqU7'),
  jsonb_build_array(jsonb_build_object('itemId', test.u7item(), 'answer', 'yes', 'terms', test.uterms())));
update inquiry_responses set responded_at = now() - interval '1 hour' where id = test.u7resp('UZ1');
select respond_to_inquiry_as(test.id('UZ3'), test.id('inqU7'),
  jsonb_build_array(jsonb_build_object('itemId', test.u7item(), 'answer', 'yes', 'terms', test.uterms())));
create function test.u7of(p_key text) returns jsonb language sql stable as $$
  select coalesce(jsonb_agg(a order by ord), '[]') from jsonb_array_elements(test.got(p_key) -> 'answers') with ordinality x(a, ord)
   where a ->> 'shiftId' = test.id('shU7')::text $$;
set role authenticated;
select test.as('UP');
select test.keep('n781', project_provisional(test.id('prU7')));
select test.as('UL');
select test.keep('n782', project_provisional(test.id('prU7')));
select test.as('UZ1');
select test.keep('n782b', jsonb_build_object('worker', project_provisional(test.id('prU7'))));
reset role;
select test.ok('N781 Inplannen leest per shift en rol wie ja zei, in de volgorde van binnenkomen, met tot wanneer en zijn voorwaarden (0107)',
  (test.got('n781') ->> 'manager')::boolean
  and jsonb_array_length(test.u7of('n781')) = 2
  and test.u7of('n781') -> 0 ->> 'responseId' = test.u7resp('UZ1')::text
  and test.u7of('n781') -> 1 ->> 'responseId' = test.u7resp('UZ3')::text
  and test.u7of('n781') -> 0 ->> 'roleId' = test.id('rU7')::text
  and test.u7of('n781') -> 0 ->> 'recipientId' = test.u7rc('UZ1')::text
  and test.u7of('n781') -> 0 ->> 'validUntil' is not null
  and (test.u7of('n781') -> 0 ->> 'lapsed')::boolean is false
  and test.u7of('n781') -> 0 -> 'terms' ->> 'source' = 'own'
  and (test.u7of('n781') -> 0 -> 'terms' -> 'values' ->> 'rate_cents')::int = 4000);
select test.ok('N782 de projectleider ziet wie ja zei zonder voorwaarden en zonder prijs; een zzp''er leest niets (0107)',
  not (test.got('n782') ->> 'manager')::boolean
  and jsonb_array_length(test.u7of('n782')) = 2
  and test.u7of('n782') -> 0 -> 'terms' = 'null'::jsonb
  and test.u7of('n782') -> 1 -> 'terms' = 'null'::jsonb
  and position('4000' in test.plain(test.got('n782')::text)) = 0
  and test.got('n782b') -> 'worker' = 'null'::jsonb);

-- A yes past its date is Vervallen; after the akkoord the place is gone from what waits.
update inquiry_responses set valid_until = current_date - 1 where id = test.u7resp('UZ3');
set role authenticated;
select test.as('UP');
select test.keep('n783', project_provisional(test.id('prU7')));
reset role;
select test.keep('n783b', assign_inquiry_shifts_as(test.id('UP'), test.u7rc('UZ1'), test.id('prU7'), array[test.u7resp('UZ1')], 'assign'));
set role authenticated;
select test.as('UP');
select test.keep('n783c', project_provisional(test.id('prU7')));
reset role;
select test.ok('N783 een ja na zijn datum staat als vervallen met de dag; na het akkoord wacht die ja niet meer (0107)',
  (test.u7of('n783') -> 1 ->> 'lapsed')::boolean
  and test.u7of('n783') -> 1 ->> 'lapsedOn' = current_date::text
  and test.got('n783b') ->> 'code' = 'ok'
  and not exists (select 1 from jsonb_array_elements(test.u7of('n783c')) a where a ->> 'responseId' = test.u7resp('UZ1')::text));

-- U.9 Een uitvraag waar je aan blijft werken, en Inplannen als kiezen uit wie kan (0108).
-- A project of its own: two shifts, UZ1 and UZ3 asked, one place of the first shift asked from the supplier.
set role authenticated;
select test.as('UP');
select test.put('prU9', create_project(test.id('UA'), 'Werkbaar', current_date + 80, current_date + 82));
select test.put('rU9', add_project_role(test.id('prU9'), test.id('UA'), test.id('wrU')));
reset role;
insert into project_leads (project_id, profile_id) values (test.id('prU9'), test.id('UL'));
select test.put('shU9a', (save_shift(test.id('UP'), test.id('prU9'), null, current_date + 80, 'Opbouw', '08:00', '16:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rU9'), 'count', 2))) ->> 'shiftId')::uuid);
select test.put('shU9b', (save_shift(test.id('UP'), test.id('prU9'), null, current_date + 81, 'Show', '08:00', '16:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rU9'), 'count', 1))) ->> 'shiftId')::uuid);
set role authenticated;
select test.as('UP');
select test.keep('n785s', save_project_inquiry(test.id('prU9'), null, null, current_date + 3,
  jsonb_build_array(jsonb_build_object('shiftId', test.id('shU9a'), 'roleId', test.id('rU9'), 'slotCount', 2),
                    jsonb_build_object('shiftId', test.id('shU9b'), 'roleId', test.id('rU9'), 'slotCount', 1)),
  jsonb_build_array(jsonb_build_object('connectionId', test.id('cU1')), jsonb_build_object('connectionId', test.id('cU3'))),
  test.usup(1, '{}')));
select test.put('inqU9', (test.got('n785s') ->> 'inquiryId')::uuid);
reset role;
select test.keep('n785t', send_project_inquiry_as(test.id('UP'), test.id('inqU9'),
  (select jsonb_object_agg(id::text, md5(id::text || 'u9')) from inquiry_recipients where inquiry_id = test.id('inqU9'))));
create function test.u9item(p_shift text) returns uuid language sql stable security definer as $$
  select id from inquiry_items where inquiry_id = test.id('inqU9') and shift_id = test.id(p_shift) $$;
create function test.u9rc(p_user text) returns uuid language sql stable security definer as $$
  select rc.id from inquiry_recipients rc join connections c on c.id = rc.connection_id
   where rc.inquiry_id = test.id('inqU9') and c.worker_profile_id = test.id(p_user) $$;
create function test.u9resp(p_shift text, p_user text) returns uuid language sql stable security definer as $$
  select r.id from inquiry_responses r where r.inquiry_item_id = test.u9item(p_shift) and r.recipient_id = test.u9rc(p_user) $$;
create function test.u9need(p_key text, p_shift text) returns jsonb language sql stable as $$
  select n from jsonb_array_elements(test.got(p_key) -> 'shifts') s, jsonb_array_elements(s -> 'needs') n
   where s ->> 'id' = test.id(p_shift)::text $$;
create function test.u9people(p_key text, p_shift text) returns integer language sql stable as $$
  select jsonb_array_length(s -> 'people')::int from jsonb_array_elements(test.got(p_key) -> 'shifts') s
   where s ->> 'id' = test.id(p_shift)::text $$;
select test.put('slU9', (select sl.id from crew_request_slots sl join crew_requests q on q.id = sl.crew_request_id
                          where q.inquiry_id = test.id('inqU9')));
select test.put('asU9', (select id from shift_assignments where crew_request_slot_id = test.id('slU9')));
set role authenticated;
select test.as('UP');
select test.keep('n785', project_planning(test.id('prU9')));
select test.keep('n785d', jsonb_build_object('again', to_jsonb(save_project_inquiry(test.id('prU9'), null, null, current_date + 3,
  jsonb_build_array(jsonb_build_object('shiftId', test.id('shU9a'), 'roleId', test.id('rU9'), 'slotCount', 2)),
  jsonb_build_array(jsonb_build_object('connectionId', test.id('cU2'))), '[]'::jsonb))));
reset role;
select test.ok('N785 een gevraagde plek blijft open: gevraagd aan twee zzp''ers en de leverancier, niemand erop, en hij kan opnieuw gevraagd worden (0108)',
  test.got('n785t') ->> 'code' = 'ok'
  and (test.u9need('n785', 'shU9a') ->> 'count')::int = 2 and (test.u9need('n785', 'shU9a') ->> 'asked')::int = 3
  and (test.u9need('n785', 'shU9a') ->> 'yes')::int = 0 and test.u9people('n785', 'shU9a') = 0
  and (test.u9need('n785', 'shU9b') ->> 'asked')::int = 2
  and test.got('n785d') -> 'again' ->> 'code' = 'ok'
  and (select chosen_at is null and state = 'requested' from shift_assignments where id = test.id('asU9')));

-- Both say yes on both shifts; the supplier names someone.
select respond_to_inquiry_as(test.id('UZ1'), test.id('inqU9'), jsonb_build_array(
  jsonb_build_object('itemId', test.u9item('shU9a'), 'answer', 'yes', 'terms', test.uterms()),
  jsonb_build_object('itemId', test.u9item('shU9b'), 'answer', 'yes', 'terms', test.uterms())));
select respond_to_inquiry_as(test.id('UZ3'), test.id('inqU9'), jsonb_build_array(
  jsonb_build_object('itemId', test.u9item('shU9a'), 'answer', 'yes', 'terms', test.uterms()),
  jsonb_build_object('itemId', test.u9item('shU9b'), 'answer', 'yes', 'terms', test.uterms())));
select assign_crew_member(test.id('USO'), array[test.id('slU9')], test.id('cmUE'), null);
set role authenticated;
select test.as('UP');
select test.keep('n786', jsonb_build_object('kan', project_provisional(test.id('prU9')), 'plan', project_planning(test.id('prU9')),
  'board', planning_board(test.id('UA'), current_date + 80, current_date + 81)));
reset role;
select test.ok('N786 onder Kan staan wie ja zei en de naam van de leverancier; de naam staat nog niet op de plek, ook niet op het Planbord (0108)',
  (select count(*) = 3 from jsonb_array_elements(test.got('n786') -> 'kan' -> 'answers') a where a ->> 'shiftId' = test.id('shU9a')::text)
  and (select a ->> 'kind' = 'crew' and a ->> 'supplierName' is not null and a ->> 'slotId' = test.id('slU9')::text
         from jsonb_array_elements(test.got('n786') -> 'kan' -> 'answers') a where a ->> 'assignmentId' = test.id('asU9')::text)
  and (select count(*) = 2 from jsonb_array_elements(test.got('n786') -> 'kan' -> 'answers') a where a ->> 'kind' = 'yes'
        and a ->> 'shiftId' = test.id('shU9a')::text)
  and (select (n ->> 'yes')::int = 3 and (n ->> 'asked')::int = 2 from jsonb_array_elements(test.got('n786') -> 'plan' -> 'shifts') s,
         jsonb_array_elements(s -> 'needs') n where s ->> 'id' = test.id('shU9a')::text)
  and (select jsonb_array_length(s -> 'people') = 0 from jsonb_array_elements(test.got('n786') -> 'plan' -> 'shifts') s
        where s ->> 'id' = test.id('shU9a')::text)
  and (select jsonb_array_length(s -> 'people') = 0 and not (s -> 'needs' -> 0) ? 'inquired' and (s -> 'needs' -> 0) ? 'asked'
         from jsonb_array_elements(test.got('n786') -> 'board' -> 'shifts') s where s ->> 'id' = test.id('shU9a')::text));

-- Akkoord for UZ1 and for the name: the place is full; UZ3 stays under Kan and cannot come on any more.
select test.keep('n787', jsonb_build_object(
  'one', assign_inquiry_shifts_as(test.id('UP'), test.u9rc('UZ1'), test.id('prU9'), array[test.u9resp('shU9a', 'UZ1')], 'assign'),
  'lead', choose_crew_name_as(test.id('UL'), test.id('asU9')),
  'name', choose_crew_name_as(test.id('UP'), test.id('asU9')),
  'twice', choose_crew_name_as(test.id('UP'), test.id('asU9')),
  'full', assign_inquiry_shifts_as(test.id('UP'), test.u9rc('UZ3'), test.id('prU9'), array[test.u9resp('shU9a', 'UZ3')], 'assign')));
set role authenticated;
select test.as('UP');
select test.keep('n787p', project_planning(test.id('prU9')));
reset role;
select test.ok('N787 akkoord en kiezen zetten iemand op een open plek; wie nog ja zei blijft staan; een volle plek neemt niemand meer aan (0108)',
  test.got('n787') -> 'one' ->> 'result' = 'accepted' and test.got('n787') -> 'one' -> 'othersNotThisTime' = '[]'::jsonb
  and (select outcome is null from inquiry_responses where id = test.u9resp('shU9a', 'UZ3'))
  and test.got('n787') -> 'lead' ->> 'code' = 'not_allowed'
  and test.got('n787') -> 'name' ->> 'code' = 'ok'
  and test.got('n787') -> 'twice' ->> 'reason' = 'decided'
  and test.got('n787') -> 'full' ->> 'reason' = 'full'
  and test.u9people('n787p', 'shU9a') = 2
  and (select count(*) = 1 from bookings where project_id = test.id('prU9')));

-- The supplier takes the name back: the choice is gone, the place is open again.
select test.keep('n788', jsonb_build_object('un', unassign_crew_slot(test.id('USO'), array[test.id('slU9')])));
set role authenticated;
select test.as('UP');
select test.keep('n788p', project_planning(test.id('prU9')));
reset role;
select test.ok('N788 een andere of geen naam op een gekozen crew-plek is geen keuze meer: de plek is weer open (0108)',
  test.got('n788') -> 'un' ->> 'code' = 'ok'
  and (select chosen_at is null from shift_assignments where id = test.id('asU9'))
  and test.u9people('n788p', 'shU9a') = 1);

-- Aanpassen: a shift out lapses that answer only; a shift with a job cannot go; a shift back in is asked again.
select test.keep('n789', jsonb_build_object(
  'out', update_ask_recipient_as(test.id('UP'), test.u9rc('UZ3'), array[test.u9item('shU9b')]),
  'job', update_ask_recipient_as(test.id('UP'), test.u9rc('UZ1'), array[test.u9item('shU9b')]),
  'none', update_ask_recipient_as(test.id('UP'), test.u9rc('UZ3'), '{}'),
  'other', update_ask_recipient_as(test.id('UP'), test.u9rc('UZ3'), array[test.uitem('shU1')])));
select test.keep('n789b', jsonb_build_object(
  'outcomeA', (select outcome from inquiry_responses where id = test.u9resp('shU9a', 'UZ3')),
  'outcomeB', (select coalesce(outcome, 'open') from inquiry_responses where id = test.u9resp('shU9b', 'UZ3')),
  'skipped', (select to_jsonb(skipped_items) from inquiry_recipients where id = test.u9rc('UZ3'))));
select test.keep('n789c', jsonb_build_object(
  'back', update_ask_recipient_as(test.id('UP'), test.u9rc('UZ3'), array[test.u9item('shU9a'), test.u9item('shU9b')]),
  'same', update_ask_recipient_as(test.id('UP'), test.u9rc('UZ3'), array[test.u9item('shU9a'), test.u9item('shU9b')])));
select test.ok('N789 aanpassen: een shift eruit laat alleen dat antwoord vervallen, een shift met een klus blijft, een shift erbij wordt gevraagd (0108)',
  test.got('n789') -> 'out' ->> 'code' = 'ok' and (test.got('n789') -> 'out' ->> 'removed')::int = 1
  and test.got('n789') -> 'out' ->> 'email' = 'uz3@test.nl'
  and test.got('n789b') ->> 'outcomeA' = 'lapsed' and test.got('n789b') ->> 'outcomeB' = 'open'
  and test.got('n789b') -> 'skipped' = jsonb_build_array(test.u9item('shU9a'))
  and test.got('n789') -> 'job' ->> 'reason' = 'job'
  and test.got('n789') -> 'none' ->> 'field' = 'items' and test.got('n789') -> 'other' ->> 'field' = 'items'
  and (test.got('n789c') -> 'back' ->> 'added')::int = 1 and jsonb_array_length(test.got('n789c') -> 'back' -> 'addedLines') = 1
  and (test.got('n789c') -> 'same' ->> 'changed')::boolean is false
  and (select count(*) >= 1 from notifications where profile_id = test.id('UZ3') and kind = 'inquiry_changed'
        and subject_id = test.id('inqU9')));

-- Verwijderen: his answers lapse, his link stops, he no longer reads it. Who stands on a place stays (0120).
select test.keep('n790', jsonb_build_object(
  'three', remove_ask_recipient_as(test.id('UP'), test.u9rc('UZ3')),
  'again', remove_ask_recipient_as(test.id('UP'), test.u9rc('UZ3')),
  'one', remove_ask_recipient_as(test.id('UP'), test.u9rc('UZ1'))));
set role authenticated;
select test.as('UZ3');
select test.keep('n790z', jsonb_build_object('list', my_inquiries(test.id('UZ3org')), 'one', my_inquiry(test.id('inqU9'))));
select test.as('UP');
select test.keep('n790p', jsonb_build_object('asks', project_asks(test.id('prU9')), 'plan', project_planning(test.id('prU9'))));
reset role;
select test.ok('N790 verwijderen: zijn antwoorden vervallen, zijn link werkt niet meer en hij leest de uitvraag niet meer; wie op een plek staat, blijft (0108, 0120)',
  test.got('n790') -> 'three' ->> 'code' = 'ok' and test.got('n790') -> 'again' ->> 'code' = 'not_found'
  and test.got('n790') -> 'one' ->> 'reason' = 'placed'
  and not exists (select 1 from inquiry_responses where recipient_id = test.u9rc('UZ3') and outcome is null)
  and (select outcome = 'assigned' from inquiry_responses where id = test.u9resp('shU9a', 'UZ1'))
  and (select count(*) = 1 from bookings where project_id = test.id('prU9') and state = 'accepted')
  and not exists (select 1 from access_tokens where purpose = 'inquiry' and subject_id = test.u9rc('UZ3') and revoked_at is null)
  and (select count(*) = 1 from notifications where profile_id = test.id('UZ3') and kind = 'inquiry_removed' and subject_id = test.id('inqU9'))
  and not exists (select 1 from jsonb_array_elements(test.got('n790z') -> 'list') x where x ->> 'id' = test.id('inqU9')::text)
  and test.got('n790z') -> 'one' = 'null'::jsonb
  and (select jsonb_array_length(x -> 'recipients') = 1 and (x ->> 'people')::int = 1
         from jsonb_array_elements(test.got('n790p') -> 'asks' -> 'inquiries') x where x ->> 'id' = test.id('inqU9')::text)
  and (select bool_and(it ->> 'id' is not null) from jsonb_array_elements(test.got('n790p') -> 'asks' -> 'inquiries') x,
         jsonb_array_elements(x -> 'items') it where x ->> 'id' = test.id('inqU9')::text)
  and (select (n ->> 'asked')::int = 1 from jsonb_array_elements(test.got('n790p') -> 'plan' -> 'shifts') s,
         jsonb_array_elements(s -> 'needs') n where s ->> 'id' = test.id('shU9a')::text));

-- Mensen erbij vragen: UZ2 new, UZ3 again; twice is not possible; who has a job on the project is passed.
select test.keep('n791', jsonb_build_object(
  'add', add_ask_recipients_as(test.id('UP'), test.id('inqU9'),
           jsonb_build_array(jsonb_build_object('connectionId', test.id('cU2'), 'items', jsonb_build_array(test.u9item('shU9a'), test.u9item('shU9b'))),
                             jsonb_build_object('connectionId', test.id('cU3'), 'items', jsonb_build_array(test.u9item('shU9b')))),
           jsonb_build_object(test.id('cU2')::text, md5('u9cU2'), test.id('cU3')::text, md5('u9cU3'))),
  'twice', add_ask_recipients_as(test.id('UP'), test.id('inqU9'),
           jsonb_build_array(jsonb_build_object('connectionId', test.id('cU2'), 'items', jsonb_build_array(test.u9item('shU9a')))),
           jsonb_build_object(test.id('cU2')::text, md5('u9cU2b'))),
  'job', add_ask_recipients_as(test.id('UP'), test.id('inqU9'),
           jsonb_build_array(jsonb_build_object('connectionId', test.id('cU1'), 'items', jsonb_build_array(test.u9item('shU9b')))),
           jsonb_build_object(test.id('cU1')::text, md5('u9cU1'))),
  'noItems', add_ask_recipients_as(test.id('UP'), test.id('inqU9'),
           jsonb_build_array(jsonb_build_object('connectionId', test.id('cU4'), 'items', '[]'::jsonb)), '{}'::jsonb)));
set role authenticated;
select test.as('UZ3');
select test.keep('n791z', my_inquiry(test.id('inqU9')));
reset role;
select test.ok('N791 mensen erbij vragen: ze krijgen de uitvraag met hun link en melding; wie al gevraagd is of er een klus heeft, niet (0108)',
  test.got('n791') -> 'add' ->> 'code' = 'ok' and jsonb_array_length(test.got('n791') -> 'add' -> 'recipients') = 2
  and test.got('n791') -> 'add' -> 'recipients' -> 0 -> 'projectNames' = '["Werkbaar"]'::jsonb
  and test.got('n791') -> 'twice' ->> 'reason' = 'already'
  and test.got('n791') -> 'job' ->> 'reason' = 'already'
  and test.got('n791') -> 'noItems' ->> 'field' = 'items'
  and (select removed_at is null and skipped_items = array[test.u9item('shU9a')] from inquiry_recipients where id = test.u9rc('UZ3'))
  and exists (select 1 from access_tokens where purpose = 'inquiry' and subject_id = test.u9rc('UZ2') and token_hash = md5('u9cU2'))
  and test.got('n791z') ->> 'id' = test.id('inqU9')::text
  and (select count(*) = 1 from notifications where profile_id = test.id('UZ2') and kind = 'inquiry_received' and subject_id = test.id('inqU9')));

-- Plekken erbij: a new shift, asked from UZ2 only; the same line twice is not possible.
select test.put('shU9c', (save_shift(test.id('UP'), test.id('prU9'), null, current_date + 82, 'Afbouw', '08:00', '16:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rU9'), 'count', 1))) ->> 'shiftId')::uuid);
select test.keep('n792', jsonb_build_object(
  'add', add_ask_places_as(test.id('UP'), test.id('inqU9'),
           jsonb_build_array(jsonb_build_object('shiftId', test.id('shU9c'), 'roleId', test.id('rU9'), 'slotCount', 1)),
           array[test.u9rc('UZ2')]),
  'twice', add_ask_places_as(test.id('UP'), test.id('inqU9'),
           jsonb_build_array(jsonb_build_object('shiftId', test.id('shU9c'), 'roleId', test.id('rU9'), 'slotCount', 1)), '{}'),
  'other', add_ask_places_as(test.id('UP'), test.id('inqU9'),
           jsonb_build_array(jsonb_build_object('shiftId', test.id('shU1'), 'roleId', test.id('rU'), 'slotCount', 1)), '{}')));
select test.ok('N792 plekken erbij: de nieuwe regel komt in de uitvraag en wordt alleen gevraagd aan wie je koos (0108)',
  test.got('n792') -> 'add' ->> 'code' = 'ok' and jsonb_array_length(test.got('n792') -> 'add' -> 'addedLines') = 1
  and test.got('n792') -> 'add' -> 'recipients' -> 0 ->> 'email' = 'uz2@test.nl'
  and (select test.u9item('shU9c') <> all (skipped_items) from inquiry_recipients where id = test.u9rc('UZ2'))
  and (select test.u9item('shU9c') = any (skipped_items) from inquiry_recipients where id = test.u9rc('UZ3'))
  and test.got('n792') -> 'twice' ->> 'field' = 'items' and test.got('n792') -> 'other' ->> 'field' = 'items'
  and (select count(*) = 1 from inquiry_items where inquiry_id = test.id('inqU9') and shift_id = test.id('shU9c')));

-- Bericht en terugkoppeldag: who has not answered hears it; a day in the past is not possible.
select test.keep('n793', jsonb_build_object(
  'msg', update_ask_message_as(test.id('UP'), test.id('inqU9'), 'Verzamelen bij de poort', current_date + 5),
  'same', update_ask_message_as(test.id('UP'), test.id('inqU9'), 'Verzamelen bij de poort', current_date + 5),
  'past', update_ask_message_as(test.id('UP'), test.id('inqU9'), 'x', current_date - 1),
  'long', update_ask_message_as(test.id('UP'), test.id('inqU9'), repeat('x', 4001), current_date + 5)));
select test.ok('N793 bericht en dag wijzigen: wie nog niet antwoordde krijgt een melding; geen dag in het verleden (0108)',
  test.got('n793') -> 'msg' ->> 'code' = 'ok' and jsonb_array_length(test.got('n793') -> 'msg' -> 'notificationIds') = 2
  and (select message = 'Verzamelen bij de poort' and feedback_by = current_date + 5 from inquiries where id = test.id('inqU9'))
  and (test.got('n793') -> 'same' ->> 'changed')::boolean is false
  and test.got('n793') -> 'past' ->> 'field' = 'deadline' and test.got('n793') -> 'long' ->> 'field' = 'message');

-- Who may: a zzp'er nothing, the browser none of the functions.
select test.keep('n794', jsonb_build_object(
  'worker', update_ask_message_as(test.id('UZ1'), test.id('inqU9'), null, current_date + 5),
  'workerRemove', remove_ask_recipient_as(test.id('UZ1'), test.u9rc('UZ2')),
  'workerChoose', choose_crew_name_as(test.id('UZ1'), test.id('asU9'))));
select test.ok('N794 een zzp''er kan een uitvraag niet aanpassen of een naam kiezen, en de browser roept de functies niet zelf aan (0108)',
  test.got('n794') -> 'worker' ->> 'code' = 'not_found' and test.got('n794') -> 'workerRemove' ->> 'code' = 'not_found'
  and test.got('n794') -> 'workerChoose' ->> 'code' = 'not_allowed'
  and not has_function_privilege('authenticated', 'choose_crew_name_as(uuid,uuid)', 'execute')
  and not has_function_privilege('authenticated', 'update_ask_recipient_as(uuid,uuid,uuid[])', 'execute')
  and not has_function_privilege('authenticated', 'remove_ask_recipient_as(uuid,uuid)', 'execute')
  and not has_function_privilege('authenticated', 'add_ask_recipients_as(uuid,uuid,jsonb,jsonb)', 'execute')
  and not has_function_privilege('authenticated', 'add_ask_places_as(uuid,uuid,jsonb,uuid[])', 'execute')
  and not has_function_privilege('authenticated', 'update_ask_message_as(uuid,uuid,text,date)', 'execute')
  and not has_function_privilege('anon', 'place_asked(uuid,uuid)', 'execute'));

-- Who was taken out before he answered no longer counts as asked.
select test.keep('n795', jsonb_build_object('before', place_asked(test.id('shU9b'), test.id('rU9'))));
select test.keep('n795', test.got('n795') || jsonb_build_object('out', remove_ask_recipient_as(test.id('UP'), test.u9rc('UZ2')) ->> 'code'));
select test.keep('n795', test.got('n795') || jsonb_build_object('after', place_asked(test.id('shU9b'), test.id('rU9'))));
select test.ok('N795 wie uit de uitvraag gaat voor hij antwoordde, telt niet meer als gevraagd (0108)',
  test.got('n795') ->> 'out' = 'ok' and (test.got('n795') ->> 'after')::int = (test.got('n795') ->> 'before')::int - 1);

-- The bell: the inquiry changed for who is still in it; who was taken out reads that line, without a link.
select test.as('UZ2');
select test.keep('n796', (select jsonb_agg(notification_item(n) order by n.created_at) from notifications n
  where n.profile_id = test.id('UZ2') and n.subject_id = test.id('inqU9') and n.kind in ('inquiry_changed', 'inquiry_removed')));
select test.as('UZ3');
select test.keep('n796b', (select jsonb_agg(notification_item(n) order by n.created_at) from notifications n
  where n.profile_id = test.id('UZ3') and n.subject_id = test.id('inqU9') and n.kind in ('inquiry_changed', 'inquiry_removed')));
reset role;
select test.ok('N796 in de bel staat dat de uitvraag is aangepast; wie eruit is gehaald, leest alleen dat, zonder link (0108)',
  not exists (select 1 from jsonb_array_elements(test.got('n796')) x where x ->> 'kind' = 'inquiry_changed' and (x ->> 'ok')::boolean)
  and exists (select 1 from jsonb_array_elements(test.got('n796')) x where x ->> 'kind' = 'ask_removed'
               and x -> 'vars' ->> 'projectName' = 'Werkbaar' and x -> 'vars' ->> 'orgName' is not null
               and x -> 'target' = '{"side": "worker"}'::jsonb)
  and exists (select 1 from jsonb_array_elements(test.got('n796b')) x where x ->> 'kind' = 'ask_changed' and (x ->> 'ok')::boolean
               and x -> 'target' ->> 'inquiryId' = test.id('inqU9')::text and x -> 'vars' ->> 'projectName' = 'Werkbaar'));

-- ------------------------------------------------------------------ R.1 Bevestigd na tekenen (0109)
-- A project of its own with two shifts; Z1 and Z2 each have a job on both, UZ1 is taken along by Z1 on the first.
reset role;
with x as (insert into projects (org_id, name, starts_on, ends_on) values (test.id('A'), 'Tekenen', current_date + 40, current_date + 41) returning id)
select test.put('prRT', id) from x;
set role authenticated;
select test.as('O');
select test.put('rRT', add_project_role(test.id('prRT'), test.id('A'), test.id('wrP4')));
reset role;
with x as (insert into shifts (project_id, org_id, day, name, starts_at, ends_at) values
  (test.id('prRT'), test.id('A'), current_date + 40, 'Opbouw',
   (current_date + 40 + time '08:00') at time zone 'Europe/Amsterdam', (current_date + 40 + time '16:00') at time zone 'Europe/Amsterdam')
  returning id) select test.put('shRT1', id) from x;
with x as (insert into shifts (project_id, org_id, day, name, starts_at, ends_at) values
  (test.id('prRT'), test.id('A'), current_date + 41, 'Show',
   (current_date + 41 + time '08:00') at time zone 'Europe/Amsterdam', (current_date + 41 + time '16:00') at time zone 'Europe/Amsterdam')
  returning id) select test.put('shRT2', id) from x;
select test.job('bRT1', 'prRT', 'Z1', 40, 41, 'accepted', 'P');
select test.job('bRT2', 'prRT', 'Z2', 40, 41, 'accepted', 'P');
reset role;
select test.svc($$insert into bookings (id, project_id, hiring_org_id, worker_profile_id, worker_org_id, parent_booking_id, chain_kind,
                    starts_on, ends_on, terms_set_id, state, supervision, invited_at, responded_at) values
  (test.put('bRT3', gen_random_uuid()), test.id('prRT'), test.id('Z1org'), test.id('UZ1'), test.id('UZ1org'), test.id('bRT1'), 'subcontract',
   current_date + 40, current_date + 40, test.id('tsSub'), 'accepted', 'own', now(), now())$$);
insert into shift_assignments (shift_id, project_role_id, kind, booking_id, state)
select s, test.id('rRT'), 'booking', b, 'accepted'
  from unnest(array[test.id('shRT1'), test.id('shRT2')]) s, unnest(array[test.id('bRT1'), test.id('bRT2')]) b;
insert into shift_assignments (shift_id, project_role_id, kind, booking_id, state)
values (test.id('shRT1'), test.id('rRT'), 'booking', test.id('bRT3'), 'accepted');
create function test.rta(p_booking text, p_shift text) returns uuid language sql stable security definer as $$
  select id from shift_assignments where booking_id = test.id(p_booking) and shift_id = test.id(p_shift) $$;
create function test.rtwait(p_booking text, p_shift text) returns text language sql stable security definer as $$
  select assignment_wait(a) from shift_assignments a where a.id = test.rta(p_booking, p_shift) $$;
create function test.rtdossier(k text, p_booking text) returns uuid language sql security definer as $$
  with x as (insert into public.dossiers (booking_id, checklist_version_id, state, outcome, answers_confirmed_by, answers_confirmed_at,
                                          locked_at, locked_by, snapshot, snapshot_hash)
             select test.id(p_booking), checklist_version_id, 'locked', 'independent', test.id('P'), now(), now(), test.id('P'),
                    '{"content": {}}'::jsonb, md5(p_booking) from public.project_roles where id = test.id('rRT') returning id)
  select test.put(k, id) from x $$;
create function test.rtdoc(p_dossier text) returns uuid language sql stable security definer as $$
  select id from documents where generated_from_dossier_id = test.id(p_dossier) and agreement_state <> 'withdrawn' $$;
create function test.rtconfirmed(p_profile text) returns bigint language sql stable security definer as $$
  select count(*) from notifications where profile_id = test.id(p_profile) and kind = 'planning_confirmed' and subject_id = test.id('prRT') $$;

select test.keep('n797', jsonb_build_object('none', test.rtwait('bRT1', 'shRT1')));
select test.rtdossier('dRT1', 'bRT1');
select test.rtdossier('dRT2', 'bRT2');
select test.keep('n797', test.got('n797') || jsonb_build_object('locked', test.rtwait('bRT1', 'shRT1'),
  'one', attach_confirmation_as(test.id('P'), test.id('dRT1'), 'A/rt1.pdf', repeat('1', 64), 'tokRT1', '10.0.0.1', 'proef', '# Opdrachtbevestiging'),
  'two', attach_confirmation_as(test.id('P'), test.id('dRT2'), 'A/rt2.pdf', repeat('2', 64), 'tokRT2', '10.0.0.1', 'proef', '# Opdrachtbevestiging')));
select test.keep('n797', test.got('n797') || jsonb_build_object('signature', test.rtwait('bRT1', 'shRT1'),
  'chain', test.rtwait('bRT3', 'shRT1')));
select test.ok('N797 zonder dossier en vastgelegd zonder bevestiging wacht de plek op het dossier; met de bevestiging op de handtekening (0109)',
  test.got('n797') ->> 'none' = 'dossier' and test.got('n797') ->> 'locked' = 'dossier'
  and test.got('n797') -> 'one' ->> 'code' = 'ok' and test.got('n797') -> 'two' ->> 'code' = 'ok'
  and test.got('n797') ->> 'signature' = 'signature' and test.got('n797') ->> 'chain' = 'signature'
  and not booking_dossier_done(test.id('bRT1')));

-- Z2 signs before the planning is confirmed: nothing more happens (extra 1).
select test.keep('n798', submit_signature_as(null, 'tokRT2', null, 'Z2 Test', repeat('2', 64), '10.0.0.2', 'proef'));
select test.ok('N798 de laatste handtekening voor Planning bevestigen: klaar, maar niets bevestigd en geen melding (0109)',
  test.got('n798') ->> 'code' = 'ok' and (test.got('n798') ->> 'complete')::boolean
  and test.got('n798') -> 'notificationIds' = '[]'::jsonb
  and booking_dossier_done(test.id('bRT2')) and test.rtwait('bRT2', 'shRT1') is null
  and (select bool_and(confirmed_at is null) from shift_assignments where booking_id = test.id('bRT2'))
  and test.rtconfirmed('Z2') = 0);

update projects set client_confirmed_at = now() where id = test.id('prRT');
select test.keep('n799', confirm_planning(test.id('O'), test.id('prRT')));
set role authenticated;
select test.as('P');
select test.keep('n799p', (select jsonb_object_agg(x ->> 'id', x -> 'waiting')
                             from jsonb_array_elements(project_planning(test.id('prRT')) -> 'shifts') s, jsonb_array_elements(s -> 'people') x));
reset role;
select test.ok('N799 Planning bevestigen bevestigt wie getekend heeft; Z1 en wie hij meenam wachten op de handtekening (0109)',
  test.got('n799') ->> 'code' = 'ok' and (test.got('n799') ->> 'waitingDossier')::int = 2
  and (select bool_and(confirmed_at is not null) from shift_assignments where booking_id = test.id('bRT2'))
  and (select bool_and(confirmed_at is null) from shift_assignments where booking_id in (test.id('bRT1'), test.id('bRT3')))
  and test.rtconfirmed('Z2') = 1 and test.rtconfirmed('Z1') = 0
  and test.got('n799p') ->> test.rta('bRT1', 'shRT1')::text = 'signature'
  and test.got('n799p') -> test.rta('bRT2', 'shRT1')::text = 'null'::jsonb);

-- The company withdraws the confirmation of Z1: he waits on the dossier, and it can be locked again.
select test.keep('n800', jsonb_build_object('withdrawn', withdraw_agreement_as(test.id('P'), test.rtdoc('dRT1'))));
select test.keep('n800', test.got('n800') || jsonb_build_object('wait', test.rtwait('bRT1', 'shRT1'),
  'relock', lock_dossier_as(test.id('P'), test.id('dRT1')) ->> 'code',
  'again', attach_confirmation_as(test.id('P'), test.id('dRT1'), 'A/rt1b.pdf', repeat('3', 64), 'tokRT1b', '10.0.0.1', 'proef', '# Opdrachtbevestiging')));
select test.ok('N800 een ingetrokken bevestiging: de plek wacht weer op het dossier, en vastleggen maakt een nieuwe (0109)',
  test.got('n800') -> 'withdrawn' ->> 'code' = 'ok' and test.got('n800') ->> 'wait' = 'dossier'
  and test.got('n800') ->> 'relock' = 'resume' and test.got('n800') -> 'again' ->> 'code' = 'ok'
  and test.rtwait('bRT1', 'shRT1') = 'signature'
  and (select count(*) = 2 from documents where generated_from_dossier_id = test.id('dRT1') and kind = 'agreement'));

-- His link expired: Herinneren gives it a new term.
select test.svc($$update signature_requests set expires_at = now() - interval '1 day', sent_at = now() - interval '2 days'
                   where document_id = test.rtdoc('dRT1') and signer_profile_id = test.id('Z1')$$);
select test.keep('n801', remind_signature_as(test.id('P'),
  (select id from signature_requests where document_id = test.rtdoc('dRT1') and signer_profile_id = test.id('Z1')), 'tokRT1c'));
select test.ok('N801 Herinneren bij een verlopen link geeft een nieuwe termijn en een nieuwe link (0109)',
  test.got('n801') ->> 'code' = 'ok'
  and (select expires_at > now() + interval '1 day' from signature_requests where document_id = test.rtdoc('dRT1') and signer_profile_id = test.id('Z1'))
  and exists (select 1 from access_tokens where token_hash = 'tokRT1c' and expires_at > now() + interval '1 day'));

set role authenticated;
select test.as('P');
select test.keep('n801p', (select x -> 'signatureRequestId' from jsonb_array_elements(project_people(test.id('prRT')) -> 'people') x
                            where (x ->> 'id')::uuid = test.id('bRT1')));
reset role;
-- Z1 signs after the planning was confirmed: he and whom he took along are confirmed, and hear it once.
select test.keep('n802', submit_signature_as(null, 'tokRT1c', null, 'Z1 Test', repeat('3', 64), '10.0.0.2', 'proef'));
select test.ok('N802 de laatste handtekening na Planning bevestigen: zijn plekken en die van wie hij meenam zijn bevestigd, met een melding (0109)',
  test.got('n802') ->> 'code' = 'ok' and (test.got('n802') ->> 'complete')::boolean
  and jsonb_array_length(test.got('n802') -> 'notificationIds') = 2
  and (select bool_and(confirmed_at is not null) from shift_assignments where booking_id in (test.id('bRT1'), test.id('bRT3')))
  and test.rtconfirmed('Z1') = 1 and test.rtconfirmed('UZ1') = 1);

-- Again: nothing new (extra 2).
select test.keep('n803', jsonb_build_object('again', to_jsonb(confirm_booking_places(test.id('bRT1'), test.id('P'))),
  'child', to_jsonb(confirm_booking_places(test.id('bRT3'), test.id('P')))));
select test.ok('N803 nog een keer bevestigen na tekenen geeft geen tweede melding (0109)',
  test.got('n803') -> 'again' = '[]'::jsonb and test.got('n803') -> 'child' = '[]'::jsonb
  and test.rtconfirmed('Z1') = 1 and test.rtconfirmed('UZ1') = 1);

-- Z1 signs off for his first shift after signing (extra 3).
select test.keep('n804', sign_off(test.id('Z1'), array[test.rta('bRT1', 'shRT1')]));
select test.ok('N804 afmelden na een getekende bevestiging: het dossier blijft vastgelegd en de bevestiging getekend (0109)',
  test.got('n804') ->> 'code' = 'ok' and test.got('n804') -> 'proposalId' = 'null'::jsonb
  and (select state = 'locked' from dossiers where id = test.id('dRT1'))
  and (select agreement_state = 'signed' and withdrawn_at is null from documents where id = test.rtdoc('dRT1'))
  and (select state = 'signed_off' from shift_assignments where id = test.rta('bRT1', 'shRT1')));

-- Z2 proposes someone when he signs off: not himself, not who is already on those shifts (extra 5), with a name.
select test.keep('n805', jsonb_build_object(
  'self', sign_off(test.id('Z2'), array[test.rta('bRT2', 'shRT1'), test.rta('bRT2', 'shRT2')], '{"name": "Zelf", "email": "z2@TEST.nl"}'),
  'taken', sign_off(test.id('Z2'), array[test.rta('bRT2', 'shRT1'), test.rta('bRT2', 'shRT2')], '{"name": "Z1", "email": "z1@test.nl"}'),
  'chain', sign_off(test.id('Z2'), array[test.rta('bRT2', 'shRT1')], '{"name": "Mee", "email": "uz1@test.nl"}'),
  'name', sign_off(test.id('Z2'), array[test.rta('bRT2', 'shRT1')], '{"name": " ", "email": "vera@test.nl"}'),
  'email', sign_off(test.id('Z2'), array[test.rta('bRT2', 'shRT1')], '{"name": "Vera", "email": "geen adres"}')));
select test.ok('N805 een voorstel voor zichzelf, voor wie er al staat, zonder naam of zonder adres wordt geweigerd, en niets is afgemeld (0109)',
  test.got('n805') -> 'self' ->> 'reason' = 'self' and test.got('n805') -> 'taken' ->> 'reason' = 'taken'
  and test.got('n805') -> 'chain' ->> 'reason' = 'taken'
  and test.got('n805') -> 'name' ->> 'field' = 'name' and test.got('n805') -> 'email' ->> 'field' = 'email'
  and (select bool_and(state = 'accepted') from shift_assignments where booking_id = test.id('bRT2'))
  and not exists (select 1 from replacement_proposals where booking_id = test.id('bRT2')));

select test.keep('n806', sign_off(test.id('Z2'), array[test.rta('bRT2', 'shRT1'), test.rta('bRT2', 'shRT2')],
  '{"name": "Vera Vervanger", "email": " Vera@Test.nl "}'));
select test.put('rpRT', (test.got('n806') ->> 'proposalId')::uuid);
select test.ok('N806 afmelden met een voorstel: een open voorstel voor die shifts, de planners horen het, geen losse afmelding (0109)',
  test.got('n806') ->> 'code' = 'ok'
  and (select state = 'open' and email = 'vera@test.nl' and name = 'Vera Vervanger' and parent_booking_id is null
         and proposed_by = test.id('Z2') from replacement_proposals where id = test.id('rpRT'))
  and (select count(*) = 2 from replacement_proposal_places where proposal_id = test.id('rpRT'))
  and (select count(*) = 2 from notifications where kind = 'replacement_proposed' and subject_id = test.id('prRT')
        and detail_id = test.id('rpRT') and profile_id in (test.id('O'), test.id('P')))
  and not exists (select 1 from notifications where kind = 'shift_signed_off'
                   and detail_id in (test.rta('bRT2', 'shRT1'), test.rta('bRT2', 'shRT2'))));

set role authenticated;
select test.as('Z2');
select test.keep('n807', jsonb_build_object('table', (select count(*) from replacement_proposals),
  'own', booking_replacement_proposals(test.id('bRT2'))));
select test.as('P');
select test.keep('n807', test.got('n807') || jsonb_build_object('planner', (select count(*) from replacement_proposals where id = test.id('rpRT')),
  'places', (select count(*) from replacement_proposal_places where proposal_id = test.id('rpRT'))));
select test.as('X');
select test.keep('n807', test.got('n807') || jsonb_build_object('stranger', (select count(*) from replacement_proposals),
  'strangerOwn', booking_replacement_proposals(test.id('bRT2'))));
reset role;
select test.as('P');
select test.keep('n807', test.got('n807') || jsonb_build_object('item', (select notification_item(n) from notifications n
  where n.profile_id = test.id('P') and n.kind = 'replacement_proposed' and n.detail_id = test.id('rpRT'))));
select test.ok('N807 wie het voorstel leest: de planner met de melding; de zzp''er alleen het zijne, zonder of het netwerk hem kent (0109)',
  (test.got('n807') ->> 'table')::int = 0
  and jsonb_array_length(test.got('n807') -> 'own') = 1 and not (test.got('n807') -> 'own' -> 0) ? 'connectionId'
  and test.got('n807') -> 'own' -> 0 ->> 'name' = 'Vera Vervanger'
  and (test.got('n807') ->> 'planner')::int = 1 and (test.got('n807') ->> 'places')::int = 2
  and test.got('n807') -> 'item' ->> 'ok' = 'true'
  and test.got('n807') -> 'item' -> 'vars' ->> 'name' = person_name(test.id('Z2'))
  and test.got('n807') -> 'item' -> 'vars' ->> 'replacement' = 'Vera Vervanger'
  and (test.got('n807') ->> 'stranger')::int = 0 and test.got('n807') -> 'strangerOwn' = '[]'::jsonb);

select test.keep('n808', jsonb_build_object('worker', decline_replacement(test.id('Z1'), test.id('rpRT')),
  'stranger', decline_replacement(test.id('X'), test.id('rpRT')),
  'ok', decline_replacement(test.id('P'), test.id('rpRT')),
  'again', decline_replacement(test.id('P'), test.id('rpRT'))));
select test.ok('N808 Dit keer niet: alleen eigenaar of planner, een keer; wie voorstelde hoort het (0109)',
  test.got('n808') -> 'worker' ->> 'code' = 'not_found' and test.got('n808') -> 'stranger' ->> 'code' = 'not_found'
  and test.got('n808') -> 'ok' ->> 'code' = 'ok' and test.got('n808') -> 'again' ->> 'reason' = 'decided'
  and (select state = 'declined' and decided_by = test.id('P') from replacement_proposals where id = test.id('rpRT'))
  and exists (select 1 from notifications where profile_id = test.id('Z2') and kind = 'replacement_declined'
               and subject_id = test.id('bRT2') and detail_id = test.id('rpRT')));

-- UZ1, taken along by Z1, proposes someone: that is for Z1 to decide, not the company.
select test.keep('n809', sign_off(test.id('UZ1'), array[test.rta('bRT3', 'shRT1')], '{"name": "Wim Werk", "email": "wim@test.nl"}'));
select test.put('rpRT2', (test.got('n809') ->> 'proposalId')::uuid);
select test.keep('n809', test.got('n809') || jsonb_build_object('planner', take_replacement(test.id('P'), test.id('rpRT2')),
  'parent', take_replacement(test.id('Z1'), test.id('rpRT2')), 'twice', take_replacement(test.id('Z1'), test.id('rpRT2'))));
select test.ok('N809 in een keten gaat het voorstel naar de zzp''er boven hem; Uitnodigen geeft de shifts die nog komen (0109)',
  test.got('n809') ->> 'code' = 'ok'
  and (select parent_booking_id = test.id('bRT1') from replacement_proposals where id = test.id('rpRT2'))
  and exists (select 1 from notifications where profile_id = test.id('Z1') and kind = 'replacement_proposed'
               and subject_id = test.id('bRT3') and detail_id = test.id('rpRT2'))
  and not exists (select 1 from notifications where kind = 'replacement_proposed' and detail_id = test.id('rpRT2')
                   and profile_id in (test.id('O'), test.id('P')))
  and test.got('n809') -> 'planner' ->> 'code' = 'not_found'
  and test.got('n809') -> 'parent' ->> 'code' = 'ok' and test.got('n809') -> 'parent' ->> 'email' = 'wim@test.nl'
  and test.got('n809') -> 'parent' -> 'shifts' = jsonb_build_array(jsonb_build_object('shiftId', test.id('shRT1'), 'roleId', test.id('rRT')))
  and test.got('n809') -> 'twice' ->> 'reason' = 'decided'
  and (select state = 'taken' from replacement_proposals where id = test.id('rpRT2')));

-- A proposal whose shifts have begun lapses (extra 4).
insert into replacement_proposals (id, project_id, booking_id, proposed_by, name, email)
values (test.put('rpRT3', gen_random_uuid()), test.id('prRT'), test.id('bRT1'), test.id('Z1'), 'Laat', 'laat@test.nl'),
       (test.put('rpRT4', gen_random_uuid()), test.id('prRT'), test.id('bRT1'), test.id('Z1'), 'Later', 'later@test.nl');
insert into replacement_proposal_places (proposal_id, assignment_id)
values (test.id('rpRT3'), test.rta('bRT1', 'shRT1')), (test.id('rpRT4'), test.rta('bRT1', 'shRT1'));
update shifts set day = current_date - 1, starts_at = (current_date - 1 + time '08:00') at time zone 'Europe/Amsterdam',
                  ends_at = (current_date - 1 + time '16:00') at time zone 'Europe/Amsterdam'
 where id = test.id('shRT1');
select test.keep('n810', jsonb_build_object('take', take_replacement(test.id('P'), test.id('rpRT3')), 'lapsed', lapse_replacements()));
select test.ok('N810 een voorstel waarvan de shifts al begonnen zijn, vervalt: bij Uitnodigen en vanzelf (0109)',
  test.got('n810') -> 'take' ->> 'reason' = 'lapsed' and (test.got('n810') ->> 'lapsed')::int >= 1
  and (select bool_and(state = 'lapsed' and decided_at is not null) from replacement_proposals where id in (test.id('rpRT3'), test.id('rpRT4'))));

-- R.2: the mails of a proposal, without the name or the address of the one proposed.
select test.keep('n811', (select jsonb_agg(to_jsonb(m)) from planning_mail_rows(array(
  select id from notifications where kind in ('replacement_proposed', 'replacement_declined') and detail_id in (test.id('rpRT'), test.id('rpRT2')))) m));
select test.ok('N811 de mails van een voorstel: aan de planners, aan de zzp''er boven hem en aan wie voorstelde, zonder wie hij voordroeg (0109)',
  (select count(*) = (select count(*) from planning_recipients(test.id('prRT'))) from jsonb_array_elements(test.got('n811')) x where x ->> 'kind' = 'replacement_proposed' and x ->> 'audience' = 'company'
     and x ->> 'person_name' = person_name(test.id('Z2')) and jsonb_array_length(x -> 'shifts') = 2)
  and (select count(*) = 1 from jsonb_array_elements(test.got('n811')) x where x ->> 'kind' = 'replacement_proposed' and x ->> 'audience' = 'worker'
     and (x ->> 'booking_id')::uuid = test.id('bRT1') and lower(x ->> 'to_email') = 'z1@test.nl')
  and (select count(*) = 1 from jsonb_array_elements(test.got('n811')) x where x ->> 'kind' = 'replacement_declined'
     and (x ->> 'booking_id')::uuid = test.id('bRT2') and lower(x ->> 'to_email') = 'z2@test.nl' and x ->> 'org_name' = org_display_name(test.id('A')))
  and position('vera' in lower(test.got('n811')::text)) = 0 and position('wim' in lower(test.got('n811')::text)) = 0);

-- R.4: what the screens read. A fresh open proposal by Z2 on his second shift... Z2 signed off both, so one by Z1's
-- shift 2 (still his) through the service, to read it as planner, as the zzp'er above and as a stranger.
insert into replacement_proposals (id, project_id, booking_id, proposed_by, name, email)
values (test.put('rpRT5', gen_random_uuid()), test.id('prRT'), test.id('bRT1'), test.id('Z1'), 'Rita', 'rita@test.nl');
insert into replacement_proposal_places (proposal_id, assignment_id) values (test.id('rpRT5'), test.rta('bRT1', 'shRT2'));
insert into replacement_proposals (id, project_id, booking_id, parent_booking_id, proposed_by, name, email)
values (test.put('rpRT6', gen_random_uuid()), test.id('prRT'), test.id('bRT3'), test.id('bRT1'), test.id('UZ1'), 'Kees', 'kees@test.nl');
set role authenticated;
select test.as('P');
select test.keep('n812', jsonb_build_object('planner', project_replacement_proposals(test.id('prRT')),
  'people', (select jsonb_agg(x) from jsonb_array_elements(project_people(test.id('prRT')) -> 'people') x)));
select test.as('Z1');
select test.keep('n812', test.got('n812') || jsonb_build_object('parent', booking_chain_replacement_proposals(test.id('bRT1')),
  'notPlanner', project_replacement_proposals(test.id('prRT'))));
select test.as('X');
select test.keep('n812', test.got('n812') || jsonb_build_object('stranger', project_replacement_proposals(test.id('prRT')),
  'strangerChain', booking_chain_replacement_proposals(test.id('bRT1'))));
reset role;
select test.ok('N812 de planner leest de open voorstellen van het project, niet die in de keten; de zzp''er erboven alleen die van hem (0109)',
  jsonb_array_length(test.got('n812') -> 'planner') = 1
  and test.got('n812') -> 'planner' -> 0 ->> 'name' = 'Rita'
  and test.got('n812') -> 'planner' -> 0 ->> 'proposerName' = person_name(test.id('Z1'))
  and test.got('n812') -> 'planner' -> 0 -> 'shifts' -> 0 ->> 'assignmentId' = test.rta('bRT1', 'shRT2')::text
  and jsonb_array_length(test.got('n812') -> 'parent') = 1 and test.got('n812') -> 'parent' -> 0 ->> 'name' = 'Kees'
  and test.got('n812') -> 'notPlanner' = '[]'::jsonb
  and test.got('n812') -> 'stranger' = '[]'::jsonb and test.got('n812') -> 'strangerChain' = '[]'::jsonb);

-- A new request waiting on a signature is what Herinneren reminds; a signed one is not.
select test.ok('N813 Rond maken kent het verzoek dat op een handtekening wacht, en niet een dat getekend is (0109)',
  test.got('n801p') #>> '{}' = (select id::text from signature_requests where document_id = test.rtdoc('dRT1') and signer_profile_id = test.id('Z1'))
  and (select bool_and(x ? 'signatureRequestId') from jsonb_array_elements(test.got('n812') -> 'people') x)
  and (select x -> 'signatureRequestId' = 'null'::jsonb from jsonb_array_elements(test.got('n812') -> 'people') x where (x ->> 'id')::uuid = test.id('bRT1')));

-- The bell, read as whom it is for: the zzp'er above him to his job with whom he proposes; Dit keer niet to the job of
-- whoever proposed.
reset role;
select test.as('Z1');
select test.keep('n814', jsonb_build_object('chain', (select notification_item(n) from notifications n
  where n.profile_id = test.id('Z1') and n.kind = 'replacement_proposed' and n.detail_id = test.id('rpRT2'))));
select test.as('Z2');
select test.keep('n814', test.got('n814') || jsonb_build_object('declined', (select notification_item(n) from notifications n
  where n.profile_id = test.id('Z2') and n.kind = 'replacement_declined' and n.detail_id = test.id('rpRT'))));
select test.ok('N814 in de bel: de zzp''er erboven naar zijn klus met wie werd voorgedragen, Dit keer niet naar de klus van wie voorstelde (0109)',
  test.got('n814') -> 'chain' -> 'target' = jsonb_build_object('side', 'worker', 'bookingId', test.id('bRT1'))
  and test.got('n814') -> 'chain' -> 'vars' ->> 'replacement' = 'Wim Werk'
  and test.got('n814') -> 'chain' -> 'vars' ->> 'name' = person_name(test.id('UZ1'))
  and test.got('n814') -> 'declined' -> 'target' = jsonb_build_object('side', 'worker', 'bookingId', test.id('bRT2')));

-- 0110: the database filters conversations on the company before the expensive check of who reads them.
reset role;
select test.ok('N815 de dure controle van wie een gesprek leest komt na het filter op het bedrijf (0110)',
  (select bool_and(procost >= 10000) from pg_proc where proname in ('conversation_reads_as', 'conversation_reader_org'))
  and (select count(*) from pg_proc where proname in ('conversation_reads_as', 'conversation_reader_org')) = 2);

-- 0111: Project verwijderen, voor de pilot. On the project of R (prRT): locked dossiers, signatures, a chain.
reset role;
select test.keep('n816before', jsonb_build_object(
  'projects', (select count(*) from projects),
  'connections', (select count(*) from connections),
  'bookings', (select count(*) from bookings where project_id = test.id('prRT')),
  'signatures', (select count(*) from signatures s join signature_requests q on q.id = s.signature_request_id
                   join documents d on d.id = q.document_id where d.project_id = test.id('prRT'))));
set role authenticated;
select test.as('X');
select test.keep('n816', jsonb_build_object('stranger', project_delete_preview(test.id('prRT'))));
select test.as('P');
select test.keep('n816', test.got('n816') || jsonb_build_object('planner', project_delete_preview(test.id('prRT'))));
reset role;
select test.ok('N816 alleen de eigenaar of planner ziet wat er weggaat, met vastgelegde dossiers en handtekeningen (0111)',
  test.got('n816') -> 'stranger' = 'null'::jsonb
  and (test.got('n816') -> 'planner' ->> 'enabled')::boolean
  and (test.got('n816') -> 'planner' -> 'counts' ->> 'bookings')::int = (test.got('n816before') ->> 'bookings')::int
  and (test.got('n816') -> 'planner' -> 'counts' ->> 'bookings')::int >= 2
  and (test.got('n816') -> 'planner' -> 'counts' ->> 'lockedDossiers')::int >= 1
  and (test.got('n816') -> 'planner' -> 'counts' ->> 'signatures')::int >= 1);

select test.ok('N817 met een andere naam, als vreemde, of zonder rechten gaat er niets weg (0111)',
  delete_project_as(test.id('P'), test.id('prRT'), 'Iets anders') ->> 'code' = 'name_mismatch'
  and delete_project_as(test.id('X'), test.id('prRT'), (select name from projects where id = test.id('prRT'))) ->> 'code' = 'not_found'
  and exists (select 1 from projects where id = test.id('prRT')));

update app_settings set value = '0'::jsonb where key = 'project_delete_enabled';
set role authenticated;
select test.as('P');
select test.keep('n818', jsonb_build_object('preview', project_delete_preview(test.id('prRT'))));
reset role;
select test.ok('N818 staat de instelling uit, dan kan het niet, en zegt de preview dat (0111)',
  test.got('n818') -> 'preview' = jsonb_build_object('enabled', false)
  and delete_project_as(test.id('P'), test.id('prRT'), (select name from projects where id = test.id('prRT'))) ->> 'code' = 'disabled'
  and exists (select 1 from projects where id = test.id('prRT')));
update app_settings set value = '1'::jsonb where key = 'project_delete_enabled';

-- The name first: a table can not change shape while the same query still reads it.
select test.keep('n819name', to_jsonb((select ' ' || name from projects where id = test.id('prRT'))));
select test.keep('n819', delete_project_as(test.id('P'), test.id('prRT'), test.got('n819name') #>> '{}'));
select test.ok('N819 het project gaat helemaal weg, ook vastgelegde dossiers, handtekeningen en de keten; de rest blijft, met een regel in het log (0111)',
  test.got('n819') ->> 'code' = 'ok' and jsonb_typeof(test.got('n819') -> 'paths') = 'array'
  and not exists (select 1 from projects where id = test.id('prRT'))
  and not exists (select 1 from bookings where project_id = test.id('prRT'))
  and not exists (select 1 from bookings where id in (test.id('bRT1'), test.id('bRT2'), test.id('bRT3')))
  and not exists (select 1 from dossiers where booking_id in (test.id('bRT1'), test.id('bRT2'), test.id('bRT3')))
  and not exists (select 1 from documents where project_id = test.id('prRT'))
  and not exists (select 1 from shifts where project_id = test.id('prRT'))
  and not exists (select 1 from replacement_proposals where project_id = test.id('prRT'))
  and not exists (select 1 from notifications where subject_id = test.id('bRT1') or detail_id = test.id('rpRT'))
  and not exists (select 1 from access_tokens where subject_id = test.id('bRT1'))
  and (select count(*) from projects) = (test.got('n816before') ->> 'projects')::int - 1
  and (select count(*) from connections) = (test.got('n816before') ->> 'connections')::int
  and exists (select 1 from audit_log where table_name = 'projects' and record_id = test.id('prRT') and action = 'delete_project' and actor_id = test.id('P'))
  and current_setting('session_replication_role') = 'origin'
  -- 0112: in the project postgres may not set session_replication_role; the delete works without it, and the
  -- seals are on again afterwards.
  and position('session_replication_role' in (select prosrc from pg_proc where proname = 'delete_project_as')) = 0
  and (select count(*) from pg_trigger where tgname in ('dossiers_sealed', 'signatures_sealed') and tgenabled = 'O') = 2);

-- Nothing is left pointing at a row that went: every foreign key holds again.
select test.ok('N820 na het verwijderen wijst geen enkele rij nog naar iets dat weg is (0111)',
  (select bool_and(ok) from (
    select (xpath('/row/n/text()', query_to_xml(format(
      'select count(*) as n from %s c where c.%I is not null and not exists (select 1 from %s p where p.id = c.%I)',
      k.conrelid::regclass, a.attname, k.confrelid::regclass, a.attname), false, true, '')))[1]::text = '0' as ok
      from pg_constraint k join pg_attribute a on a.attrelid = k.conrelid and a.attnum = k.conkey[1]
      join pg_class cl on cl.oid = k.conrelid join pg_namespace s on s.oid = cl.relnamespace
      join pg_attribute pa on pa.attrelid = k.confrelid and pa.attnum = k.confkey[1] and pa.attname = 'id'
     where k.contype = 'f' and cardinality(k.conkey) = 1 and s.nspname = 'public') x));

-- Eén uitvraag per project (0113, ARCHITECTUUR 3.142): Versturen with an open inquiry puts the concept in it.
set role authenticated;
select test.as('UO');
select test.put('prM', create_project(test.id('UA'), 'Een uitvraag', current_date + 90, current_date + 92));
select test.put('rM', add_project_role(test.id('prM'), test.id('UA'), test.id('wrU')));
reset role;
select test.put('shM1', (save_shift(test.id('UP'), test.id('prM'), null, current_date + 90, 'Opbouw', '08:00', '16:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rM'), 'count', 3))) ->> 'shiftId')::uuid);
select test.put('shM2', (save_shift(test.id('UP'), test.id('prM'), null, current_date + 91, 'Show', '08:00', '16:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rM'), 'count', 2))) ->> 'shiftId')::uuid);
create function test.mline(p_shift text, p_count int) returns jsonb language sql stable as $$
  select jsonb_build_object('shiftId', test.id(p_shift), 'roleId', test.id('rM'), 'slotCount', p_count) $$;
create function test.msend(p_draft uuid) returns jsonb language sql security definer as $$
  select send_or_merge_inquiry_as(test.id('UP'), p_draft,
    coalesce((select jsonb_object_agg(id::text, md5(id::text || 'm')) from inquiry_recipients where inquiry_id = p_draft), '{}')) $$;
create function test.mrc(p_inquiry uuid, p_conn text) returns inquiry_recipients language sql stable security definer as $$
  select * from inquiry_recipients where inquiry_id = p_inquiry and connection_id = test.id(p_conn) $$;
create function test.mitem(p_inquiry uuid, p_shift text) returns inquiry_items language sql stable security definer as $$
  select * from inquiry_items where inquiry_id = p_inquiry and shift_id = test.id(p_shift) $$;
set role authenticated;
select test.as('UP');
select test.put('inqM1', (save_project_inquiry(test.id('prM'), null, 'Eerst', current_date + 3,
  jsonb_build_array(test.mline('shM1', 1)),
  jsonb_build_array(jsonb_build_object('connectionId', test.id('cU1')), jsonb_build_object('connectionId', test.id('cU2'))),
  '[]'::jsonb) ->> 'inquiryId')::uuid);
reset role;
select test.keep('n821', test.msend(test.id('inqM1')));
select test.ok('N821 zonder open uitvraag gaat het concept zoals altijd: een eigen uitvraag',
  test.got('n821') ->> 'code' = 'ok' and test.got('n821') ->> 'merged' = 'false'
  and (select state = 'sent' from inquiries where id = test.id('inqM1')));

-- A second Versturen: shM1 with more places, shM2 new; cU1 again, cU3 new, and a supplier on shM1.
set role authenticated;
select test.as('UP');
select test.put('inqM2', (save_project_inquiry(test.id('prM'), null, 'Later', current_date + 5,
  jsonb_build_array(test.mline('shM1', 3), test.mline('shM2', 2)),
  jsonb_build_array(jsonb_build_object('connectionId', test.id('cU1')), jsonb_build_object('connectionId', test.id('cU3'))),
  test.usup(1, '{}')) ->> 'inquiryId')::uuid);
reset role;
select test.keep('n822', test.msend(test.id('inqM2')));
select test.ok('N822 met een open uitvraag komt het concept erin: een uitvraag, het concept is weg, bericht en dag blijven',
  test.got('n822') ->> 'code' = 'ok' and test.got('n822') ->> 'merged' = 'true'
  and test.got('n822') ->> 'inquiryId' = test.id('inqM1')::text
  and not exists (select 1 from inquiries where id = test.id('inqM2'))
  and (select count(*) from inquiries where project_id = test.id('prM')) = 1
  and (select message = 'Eerst' and feedback_by = current_date + 3 from inquiries where id = test.id('inqM1')));
select test.ok('N823 een regel die er al is krijgt het hogere aantal; een nieuwe regel komt erbij, en wie niet in het concept stond wordt hem niet gevraagd',
  (test.mitem(test.id('inqM1'), 'shM1')).slot_count = 3
  and (select count(*) from inquiry_items where inquiry_id = test.id('inqM1')) = 2
  and (test.mitem(test.id('inqM1'), 'shM2')).id = any ((test.mrc(test.id('inqM1'), 'cU2')).skipped_items));
select test.ok('N824 wie al gevraagd was krijgt alleen de nieuwe shift, zonder tweede link; wie nieuw is krijgt een link',
  coalesce(cardinality((test.mrc(test.id('inqM1'), 'cU1')).skipped_items), 0) = 0
  and jsonb_array_length(test.got('n822') -> 'changed') = 1
  and jsonb_array_length(test.got('n822') -> 'changed' -> 0 -> 'addedLines') = 1
  and (select count(*) from access_tokens where purpose = 'inquiry' and subject_id = (test.mrc(test.id('inqM1'), 'cU1')).id) = 1
  and jsonb_array_length(test.got('n822') -> 'recipients') = 1
  and test.got('n822') -> 'recipients' -> 0 ->> 'recipientId' = (test.mrc(test.id('inqM1'), 'cU3')).id::text
  and (select count(*) from access_tokens where purpose = 'inquiry' and subject_id = (test.mrc(test.id('inqM1'), 'cU3')).id) = 1
  and (select count(*) from crew_requests where inquiry_id = test.id('inqM1')) = 1);

-- A third: the supplier again, now on shM2: the places go in his request, no second request.
set role authenticated;
select test.as('UP');
select test.put('inqM3', (save_project_inquiry(test.id('prM'), null, null, current_date + 3,
  jsonb_build_array(test.mline('shM2', 2)), '[]'::jsonb, test.usup(1, '{}')) ->> 'inquiryId')::uuid);
reset role;
select test.keep('n825', test.msend(test.id('inqM3')));
select test.ok('N825 een leverancier met een aanvraag in de uitvraag krijgt de plekken in die aanvraag',
  test.got('n825') ->> 'code' = 'ok' and test.got('n825') -> 'crewRequests' -> 0 ->> 'added' = 'true'
  and (select count(*) from crew_requests where inquiry_id = test.id('inqM1')) = 1
  and (select count(*) from crew_request_slots s join crew_requests r on r.id = s.crew_request_id
        where r.inquiry_id = test.id('inqM1')) = 2);

-- After Sluiten the next Versturen is a new inquiry.
select close_inquiry_as(test.id('UP'), test.id('inqM1'), 'close');
set role authenticated;
select test.as('UP');
select test.put('inqM4', (save_project_inquiry(test.id('prM'), null, null, current_date + 3,
  jsonb_build_array(test.mline('shM2', 1)), jsonb_build_array(jsonb_build_object('connectionId', test.id('cU2'))),
  '[]'::jsonb) ->> 'inquiryId')::uuid);
reset role;
select test.keep('n826', test.msend(test.id('inqM4')));
select test.ok('N826 na Sluiten begint Versturen een nieuwe uitvraag; een ander dan eigenaar of planner kan niet',
  test.got('n826') ->> 'merged' = 'false' and (select state = 'sent' from inquiries where id = test.id('inqM4'))
  and send_or_merge_inquiry_as(test.id('UZ1'), test.id('inqM4'), '{}') ->> 'code' = 'not_found');

-- Een vaste afspraak per rol (0114, ARCHITECTUUR 3.143): it holds for the roles the company chose; the zzp'er may answer
-- with his own terms all the same.
insert into work_roles (org_id, name) values (test.id('UA'), 'Heftruckchauffeur') returning test.put('wrH', id);
insert into work_roles (org_id, name) values (test.id('US'), 'Elders') returning test.put('wrX', id);
set role authenticated;
select test.as('UO');
select test.put('prR', create_project(test.id('UA'), 'Per rol', current_date + 95, current_date + 95));
select test.put('rR1', add_project_role(test.id('prR'), test.id('UA'), test.id('wrU')));
select test.put('rR2', add_project_role(test.id('prR'), test.id('UA'), test.id('wrH')));
reset role;
select test.put('shR', (save_shift(test.id('UP'), test.id('prR'), null, current_date + 95, 'Opbouw', '08:00', '16:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rR1'), 'count', 1), jsonb_build_object('roleId', test.id('rR2'), 'count', 1)))
  ->> 'shiftId')::uuid);
insert into standing_agreements (connection_id, name, terms_set_id, state, effective_from, signed_at, created_by, work_role_ids)
values (test.id('cU1'), 'Podiumbouw', insert_terms_set(test.id('UA'), test.id('UP'), test.uterms(), array['hour', 'day', 'fixed']),
        'signed', current_date, now(), test.id('UP'), array[test.id('wrU')])
returning test.put('agR', id);
select test.ok('N827 een afspraak voor Podiumbouwer geldt voor die rol en niet voor Heftruck; zonder rollen geldt hij voor alle',
  agreement_covers(test.id('agR'), array[test.id('rR1')]) and not agreement_covers(test.id('agR'), array[test.id('rR2')])
  and not agreement_covers(test.id('agR'), array[test.id('rR1'), test.id('rR2')])
  and jsonb_array_length(inquiry_agreements(test.id('cU1'), current_date + 95, test.id('rR1'))) >= 1
  and not inquiry_agreements(test.id('cU1'), current_date + 95, test.id('rR2')) @> jsonb_build_array(jsonb_build_object('id', test.id('agR')))
  and (select bool_and(agreement_covers(s.id, array[test.id('rR2')])) from standing_agreements s
        where s.connection_id <> test.id('cU1') and cardinality(s.work_role_ids) = 0));

set role authenticated;
select test.as('UP');
select test.put('inqR', (save_project_inquiry(test.id('prR'), null, null, current_date + 3,
  jsonb_build_array(jsonb_build_object('shiftId', test.id('shR'), 'roleId', test.id('rR1'), 'slotCount', 1),
                    jsonb_build_object('shiftId', test.id('shR'), 'roleId', test.id('rR2'), 'slotCount', 1)),
  jsonb_build_array(jsonb_build_object('connectionId', test.id('cU1'))), '[]'::jsonb) ->> 'inquiryId')::uuid);
reset role;
select test.keep('n828s', test.msend(test.id('inqR')));
create function test.ritem(p_role text) returns uuid language sql stable security definer as $$
  select id from inquiry_items where inquiry_id = test.id('inqR') and project_role_id = test.id(p_role) $$;
select test.keep('n828', jsonb_build_object(
  'heftruck', respond_to_inquiry_as(test.id('UZ1'), test.id('inqR'), jsonb_build_array(
     jsonb_build_object('itemId', test.ritem('rR2'), 'answer', 'yes', 'agreementId', test.id('agR')))),
  'view', (select inquiry_for_recipient(rc) from inquiry_recipients rc where rc.inquiry_id = test.id('inqR'))));
select test.ok('N828 op de regel voor Heftruck geldt de afspraak niet: hij ziet hem niet en kan hem niet kiezen',
  test.got('n828s') ->> 'code' = 'ok'
  and test.got('n828') -> 'heftruck' ->> 'code' = 'invalid_input' and test.got('n828') -> 'heftruck' ->> 'field' = 'agreement'
  and (select count(*) from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id where it.inquiry_id = test.id('inqR')) = 0);

select test.keep('n829', respond_to_inquiry_as(test.id('UZ1'), test.id('inqR'), jsonb_build_array(
  jsonb_build_object('itemId', test.ritem('rR1'), 'answer', 'yes', 'terms', test.uterms()),
  jsonb_build_object('itemId', test.ritem('rR2'), 'answer', 'yes', 'terms', test.uterms()))));
set role authenticated;
select test.as('UP');
select test.keep('n829k', project_provisional(test.id('prR')));
reset role;
create function test.rkan(p_role text) returns jsonb language sql stable as $$
  select a from jsonb_array_elements(test.got('n829k') -> 'answers') a where a ->> 'roleId' = test.id(p_role)::text $$;
select test.ok('N829 met een afspraak voor de rol kan hij toch eigen voorwaarden geven; Inplannen zegt dat ze afwijken, voor Heftruck niet',
  test.got('n829') ->> 'code' = 'ok'
  and test.rkan('rR1') -> 'terms' ->> 'source' = 'own' and (test.rkan('rR1') -> 'terms' ->> 'differs')::boolean
  and test.rkan('rR2') -> 'terms' ->> 'source' = 'own' and not (test.rkan('rR2') -> 'terms' ->> 'differs')::boolean);

select test.keep('n830', jsonb_build_object(
  'worker', to_jsonb(propose_standing_terms(test.id('UZ1'), test.id('cU1'), null, 'Van hem', current_date + 1, test.uterms(),
                       p_work_roles => array[test.id('wrU')])),
  'other', to_jsonb(propose_standing_terms(test.id('UP'), test.id('cU1'), null, 'Elders', current_date + 1, test.uterms(),
                       p_work_roles => array[test.id('wrX')])),
  'ok', to_jsonb(propose_standing_terms(test.id('UP'), test.id('cU1'), null, 'Heftruck', current_date + 1, test.uterms(),
                       p_work_roles => array[test.id('wrH'), test.id('wrH')]))));
select test.keep('n830c', to_jsonb(propose_standing_terms(test.id('UZ1'), null, (test.got('n830') -> 'ok' ->> 'agreement_id')::uuid,
  null, null, jsonb_build_object('rate_cents', 4200, 'rate_unit', 'hour'))));
select test.ok('N830 alleen het bedrijf kiest de rollen, alleen eigen rollen; een tegenvoorstel zonder rollen houdt ze',
  test.got('n830') -> 'worker' ->> 'code' = 'invalid' and test.got('n830') -> 'other' ->> 'code' = 'invalid'
  and test.got('n830') -> 'ok' ->> 'code' = 'ok' and test.got('n830c') ->> 'code' = 'ok'
  and (select work_role_ids = array[test.id('wrH')] from standing_agreements
        where id = (test.got('n830') -> 'ok' ->> 'agreement_id')::uuid));

set role authenticated;
select test.as('UP');
select test.keep('n831', jsonb_build_object(
  'heftruck', (select to_jsonb(x) from save_booking_draft(test.id('prR'), null, test.id('cU1'), null, null, array[test.id('rR2')],
                 current_date + 95, current_date + 95, p_agreement => test.id('agR')) x),
  'podium', (select to_jsonb(x) from save_booking_draft(test.id('prR'), null, test.id('cU1'), null, null, array[test.id('rR1')],
                 current_date + 95, current_date + 95, p_agreement => test.id('agR')) x),
  'list', (select a from jsonb_array_elements(connection_agreements(test.id('cU1'))) a where a ->> 'id' = test.id('agR')::text),
  'hire', (select a from jsonb_array_elements(hire_context(test.id('prR')) -> 'candidates') c, jsonb_array_elements(c -> 'agreements') a
            where a ->> 'id' = test.id('agR')::text)));
reset role;
select test.ok('N831 Persoon inhuren: de afspraak alleen op een klus voor een rol die hij dekt; bij de afspraken staan de rollen',
  test.got('n831') -> 'heftruck' ->> 'code' = 'invalid_input' and test.got('n831') -> 'heftruck' ->> 'field' = 'agreement'
  and test.got('n831') -> 'podium' ->> 'code' = 'ok'
  and (select standing_agreement_id = test.id('agR') from bookings where id = (test.got('n831') -> 'podium' ->> 'booking_id')::uuid)
  and test.got('n831') -> 'list' -> 'work_roles' = jsonb_build_array(jsonb_build_object('id', test.id('wrU'), 'name', 'Podiumbouwer'))
  and test.got('n831') -> 'hire' -> 'covers' = jsonb_build_array(test.id('rR1')));

-- Een lege uitvraag telt niet (0115): everyone removed and no crew request running, Versturen starts a new one.
update inquiry_recipients set removed_at = now() where inquiry_id = test.id('inqR');
set role authenticated;
select test.as('UP');
select test.put('inqR2', (save_project_inquiry(test.id('prR'), null, null, current_date + 3,
  jsonb_build_array(jsonb_build_object('shiftId', test.id('shR'), 'roleId', test.id('rR1'), 'slotCount', 1)),
  jsonb_build_array(jsonb_build_object('connectionId', test.id('cU2'))), '[]'::jsonb) ->> 'inquiryId')::uuid);
reset role;
select test.keep('n832', test.msend(test.id('inqR2')));
set role authenticated;
select test.as('UP');
select test.keep('n832l', project_asks(test.id('prR')));
reset role;
create function test.u15empty(p_inquiry text) returns boolean language sql stable as $$
  select (a ->> 'empty')::boolean from jsonb_array_elements(test.got('n832l') -> 'inquiries') a where a ->> 'id' = test.id(p_inquiry)::text $$;
select test.ok('N832 een open uitvraag waaruit iedereen is gehaald telt niet: Versturen begint een nieuwe',
  test.got('n832') ->> 'code' = 'ok' and test.got('n832') ->> 'merged' = 'false'
  and (select state = 'sent' from inquiries where id = test.id('inqR2'))
  and (select count(*) from inquiry_recipients where inquiry_id = test.id('inqR2') and removed_at is null) = 1
  and test.u15empty('inqR') and not test.u15empty('inqR2'));

-- ------------------------------------------------------------------ de treden van de kern (0116)
reset role; set role anon;
select test.ok('N833 zonder sessie de drie treden, klein tot 10, midden tot 50, groot zonder grens',
  (select string_agg(key || ':' || coalesce(max_people::text, '-') || ':' || monthly_price_cents, ',' order by sort_order) from core_tiers)
  = 'small:10:2900,medium:50:7900,large:-:14900');
select test.ok('N834 zonder sessie geen trede wijzigen', test.throws($$update core_tiers set monthly_price_cents = 1 where key = 'small'$$)
  or test.affected($$update core_tiers set monthly_price_cents = 1 where key = 'small'$$) = 0);
reset role; set role authenticated;
select test.as('O');
select test.ok('N835 een eigenaar leest de treden maar wijzigt of maakt er geen',
  (select count(*) from core_tiers) = 3
  and (test.throws($$update core_tiers set monthly_price_cents = 1 where key = 'small'$$)
       or test.affected($$update core_tiers set monthly_price_cents = 1 where key = 'small'$$) = 0)
  and test.throws($$insert into core_tiers values ('small', 5, 100, 9)$$));
reset role;
select test.ok('N836 de prijs blijft ongewijzigd na de pogingen', (select monthly_price_cents from core_tiers where key = 'small') = 2900);

-- ------------------------------------------------------------------ de rollen op de uitnodiging (0118)
reset role;
insert into test.ids values ('u18r1', gen_random_uuid()), ('u18r2', gen_random_uuid()), ('u18r3', gen_random_uuid()), ('u18rx', gen_random_uuid());
insert into work_roles (id, org_id, name) values (test.id('u18r1'), test.id('A'), 'Lichttechnicus U18'), (test.id('u18r2'), test.id('A'), 'Decorbouwer U18');
insert into work_roles (id, org_id, name, archived_at) values (test.id('u18r3'), test.id('A'), 'Oude rol U18', now());
insert into work_roles (id, org_id, name) values (test.id('u18rx'), test.id('Q'), 'Rol van een ander U18');
insert into access_tokens (purpose, token_hash, org_id, email, payload, expires_at, created_by) values
  ('org_invite', 'hash-u18-emp', test.id('A'), 'u18emp@test.nl',
   jsonb_build_object('role', 'employee', 'workRoles', jsonb_build_array(test.id('u18r1'), test.id('u18r2'), test.id('u18r3'), test.id('u18rx'))),
   now() + interval '3 days', test.id('O')),
  ('org_invite', 'hash-u18-crew', test.id('A'), 'u18crew@test.nl', '{"role":"crew"}', now() + interval '3 days', test.id('O')),
  ('org_invite', 'hash-u18-plan', test.id('A'), 'u18plan@test.nl',
   jsonb_build_object('role', 'planner', 'workRoles', jsonb_build_array(test.id('u18r1'))), now() + interval '3 days', test.id('O')),
  ('org_invite', 'hash-u18-old', test.id('A'), 'u18old@test.nl',
   jsonb_build_object('role', 'employee', 'workRoles', jsonb_build_array(test.id('u18r1'))), now() - interval '1 day', test.id('O'));
select test.ok('N837 de uitnodiging noemt de rollen op het werk van een medewerker, op naam, alleen van dit bedrijf en niet gearchiveerd',
  invite_view('hash-u18-emp') -> 'workRoles' = '["Decorbouwer U18", "Lichttechnicus U18"]'::jsonb
  and invite_view('hash-u18-emp') ->> 'code' = 'ok' and invite_view('hash-u18-emp') ->> 'role' = 'employee');
select test.ok('N838 een crewlid zonder rollen krijgt een lege lijst, een planner en een verlopen uitnodiging geen',
  invite_view('hash-u18-crew') -> 'workRoles' = '[]'::jsonb
  and not (invite_view('hash-u18-plan') ? 'workRoles')
  and invite_view('hash-u18-old') ->> 'code' = 'token_expired' and not (invite_view('hash-u18-old') ? 'workRoles'));
set role authenticated;
select test.as('O');
select test.ok('N839 een ingelogde gebruiker roept invite_view niet zelf aan', test.throws($$select invite_view('hash-u18-emp')$$));
reset role;

-- ------------------------------------------------------------------ de stand van een project (0119)
reset role; set role authenticated;
select test.as('O');
select test.put('u42a', create_project(test.id('A'), 'Optie U42', current_date + 40, current_date + 41));
select test.put('u42b', create_project(test.id('A'), 'Bevestigd U42', current_date + 40, current_date + 41, p_confirmed => true));
select test.put('u42c', duplicate_project(test.id('u42b'), 'Kopie U42', current_date + 50, current_date + 51));
select test.keep('n840', (select jsonb_object_agg(d.name, d.client_confirmed_at is not null)
  from project_overview(test.id('A')) d where d.name like '% U42'));
select test.ok('N840 een nieuw en een gedupliceerd project begint als optie, tenzij de planner het bevestigd aanmaakt',
  test.got('n840') = '{"Optie U42": false, "Bevestigd U42": true, "Kopie U42": false}'::jsonb
  and (select client_confirmed_at is null from project_detail(test.id('u42a'))));
select test.as('L');
select test.put('u42l', create_project(test.id('A'), 'Van de leider', current_date + 40, current_date + 41, p_confirmed => true));
select test.ok('N841 een projectleider maakt altijd een optie en zet de stand niet, ook niet op zijn eigen project',
  (select client_confirmed_at is null from project_detail(test.id('u42l')))
  and set_project_client_confirmed(test.id('u42l'), true) = 'not_allowed'
  and (select client_confirmed_at is null from project_detail(test.id('u42l'))));
select test.as('X');
select test.ok('N842 een ander bedrijf zet de stand niet, wijzigt en leest de kolom niet',
  set_project_client_confirmed(test.id('u42a'), true) = 'not_found'
  and (select count(*) from projects where id = test.id('u42a')) = 0
  and test.throws(format('update projects set client_confirmed_at = now() where id = %L', test.id('u42a'))));
reset role; set role anon;
select test.ok('N843 zonder sessie bestaat de functie niet', test.throws($$select set_project_client_confirmed(gen_random_uuid(), true)$$));
reset role;
select test.keep('n844', confirm_planning(test.id('O'), test.id('u42a')));
select test.ok('N844 een optie bevestig je niet: niets verandert',
  test.got('n844') ->> 'code' = 'option' and (select planning_confirmed_at is null from projects where id = test.id('u42a')));
set role authenticated;
select test.as('P');
select test.ok('N845 een planner bevestigt voor de opdrachtgever, twee keer is een keer',
  set_project_client_confirmed(test.id('u42a'), true) = 'ok' and set_project_client_confirmed(test.id('u42a'), true) = 'ok');
select test.ok('N846 terug naar optie kan voor Planning bevestigen',
  set_project_client_confirmed(test.id('u42a'), false) = 'ok' and set_project_client_confirmed(test.id('u42a'), true) = 'ok');
reset role;
select test.keep('n847', confirm_planning(test.id('O'), test.id('u42a')));
set role authenticated;
select test.as('O');
select test.keep('n848', project_history(test.id('u42a'), null, '{}'::jsonb));
select test.ok('N847 na Planning bevestigen kan het niet meer terug',
  test.got('n847') ->> 'code' = 'ok' and set_project_client_confirmed(test.id('u42a'), false) = 'planned');
select test.ok('N848 de historie noemt elke stand een keer, met wie het deed',
  (select string_agg(r ->> 'kind', ',' order by r ->> 'kind') from jsonb_array_elements(test.got('n848') -> 'rows') r)
    = 'project.client_confirmed,project.client_confirmed,project.client_option,project.created'
  and (select bool_and(r ->> 'actor' is not null) from jsonb_array_elements(test.got('n848') -> 'rows') r));
reset role;
update shift_assignments a set confirmed_at = now() from shifts s join projects p on p.id = s.project_id
 where s.id = a.shift_id and p.name = 'Crew P13' and assignment_state(a) in ('employee', 'accepted', 'awaiting_times', 'crew', 'crew_change');
set role authenticated;
select test.as('O');
select test.ok('N849 vast is nooit meer dan gevuld, en telt wat bevestigd is',
  (select bool_and(firm <= filled) and sum(firm) > 0 from project_places(test.id('A')))
  and (select bool_and((w ->> 'firm')::int <= (w ->> 'filled')::int) from jsonb_array_elements(start_figures(test.id('A')) -> 'weeks') w)
  and (select sum((u ->> 'firm')::int) > 0 and bool_and(u ? 'clientConfirmedAt' and (u ->> 'firm')::int <= (u ->> 'filled')::int)
         from jsonb_array_elements(start_figures(test.id('A')) -> 'upcoming') u));
reset role;

-- ------------------------------------------------------------------ O.49a Uitvragen, Lopend (0120)
-- A project of its own with two shifts. UZ2 has a standing agreement for the role; UZ3 has none; the supplier one place.
set role authenticated;
select test.as('UP');
select test.put('prL', create_project(test.id('UA'), 'Lopend', current_date + 90, current_date + 91));
select test.put('rL', add_project_role(test.id('prL'), test.id('UA'), test.id('wrU')));
reset role;
insert into project_leads (project_id, profile_id) values (test.id('prL'), test.id('UL'));
insert into standing_agreements (connection_id, name, terms_set_id, state, effective_from, signed_at, created_by, work_role_ids)
values (test.id('cU2'), 'Lopend', insert_terms_set(test.id('UA'), test.id('UP'), test.uterms(), array['hour', 'day', 'fixed']),
        'signed', current_date - 1, now(), test.id('UP'), array[test.id('wrU')]);
select test.put('shLa', (save_shift(test.id('UP'), test.id('prL'), null, current_date + 90, 'Opbouw', '08:00', '16:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rL'), 'count', 3))) ->> 'shiftId')::uuid);
select test.put('shLb', (save_shift(test.id('UP'), test.id('prL'), null, current_date + 91, 'Show', '08:00', '16:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rL'), 'count', 2))) ->> 'shiftId')::uuid);
set role authenticated;
select test.as('UP');
select test.put('inqL', (save_project_inquiry(test.id('prL'), null, null, current_date + 3,
  jsonb_build_array(jsonb_build_object('shiftId', test.id('shLa'), 'roleId', test.id('rL'), 'slotCount', 3),
                    jsonb_build_object('shiftId', test.id('shLb'), 'roleId', test.id('rL'), 'slotCount', 2)),
  jsonb_build_array(jsonb_build_object('connectionId', test.id('cU2')), jsonb_build_object('connectionId', test.id('cU3'))),
  test.usup(1, '{}')) ->> 'inquiryId')::uuid);
reset role;
select test.keep('n850s', send_project_inquiry_as(test.id('UP'), test.id('inqL'),
  (select jsonb_object_agg(id::text, md5(id::text || 'lo')) from inquiry_recipients where inquiry_id = test.id('inqL'))));
create function test.lrc(p_conn text) returns uuid language sql stable security definer as $$
  select id from inquiry_recipients where inquiry_id = test.id('inqL') and connection_id = test.id(p_conn) $$;
create function test.lresp(p_shift text, p_conn text) returns uuid language sql stable security definer as $$
  select r.id from inquiry_responses r join inquiry_items it on it.id = r.inquiry_item_id
   where r.recipient_id = test.lrc(p_conn) and it.shift_id = test.id(p_shift) $$;
create function test.lyes(p_user text) returns jsonb language sql volatile security definer as $$
  select respond_to_inquiry_as(test.id(p_user), test.id('inqL'), (select jsonb_agg(jsonb_build_object('itemId', it.id, 'answer', 'yes',
    'terms', test.uterms())) from inquiry_items it where it.inquiry_id = test.id('inqL'))) $$;
create function test.lask(p_key text, p_conn text) returns jsonb language sql stable as $$
  select r from jsonb_array_elements(test.got(p_key) -> 'inquiries' -> 0 -> 'recipients') r where r ->> 'connectionId' = test.id(p_conn)::text $$;
select test.keep('n850y', jsonb_build_object('two', test.lyes('UZ2'), 'three', test.lyes('UZ3')));
select test.keep('n850a', assign_inquiry_shifts_as(test.id('UP'), test.lrc('cU2'), test.id('prL'), array[test.lresp('shLa', 'cU2')], 'assign'));
set role authenticated;
select test.as('UP');
select test.keep('n850', project_asks(test.id('prL')));
select test.keep('n850k', project_provisional(test.id('prL')));
select test.as('UL');
select test.keep('n850l', project_asks(test.id('prL')));
reset role;
select test.ok('N850 andere voorwaarden dan de vaste afspraak wachten op een besluit; zonder afspraak niet (0120)',
  test.got('n850y') -> 'two' ->> 'code' = 'ok' and test.got('n850y') -> 'three' ->> 'code' = 'ok'
  and (select count(*) = 2 from inquiry_responses where recipient_id = test.lrc('cU2') and terms_decision = 'pending')
  and (select count(*) = 2 from inquiry_responses where recipient_id = test.lrc('cU3') and terms_decision is null)
  and test.got('n850a') ->> 'reason' = 'terms'
  and place_yes(test.id('shLa'), test.id('rL')) = 1
  and (select count(*) = 2 and bool_and(a ->> 'recipientId' = test.lrc('cU2')::text) from jsonb_array_elements(test.got('n850k') -> 'answers') a
        where (a ->> 'asksTerms')::boolean));
select test.ok('N851 per persoon staat er wat hij per shift zei; de voorwaarden leest de projectleider niet (0120)',
  (test.lask('n850', 'cU2') ->> 'agreement')::boolean and not (test.lask('n850', 'cU3') ->> 'agreement')::boolean
  and jsonb_array_length(test.lask('n850', 'cU2') -> 'answers') = 2
  and test.lask('n850', 'cU2') -> 'answers' -> 0 ->> 'decision' = 'pending'
  and test.lask('n850', 'cU2') -> 'answers' -> 0 -> 'terms' ->> 'source' = 'own'
  and (select bool_and(a -> 'terms' = 'null'::jsonb) from jsonb_array_elements(test.lask('n850l', 'cU2') -> 'answers') a)
  and test.lask('n850', 'cU2') -> 'placedShift' = 'null'::jsonb);

select test.keep('n852', jsonb_build_object(
  'lead', decide_ask_terms_as(test.id('UL'), test.lrc('cU2'), true),
  'worker', decide_ask_terms_as(test.id('UZ2'), test.lrc('cU2'), true),
  'none', decide_ask_terms_as(test.id('UP'), test.lrc('cU3'), true),
  'empty', decide_ask_terms_as(test.id('UP'), test.lrc('cU2'), null),
  'no', decide_ask_terms_as(test.id('UP'), test.lrc('cU2'), false),
  'twice', decide_ask_terms_as(test.id('UP'), test.lrc('cU2'), true)));
select test.keep('n852k', jsonb_build_object(
  'state', (select jsonb_agg(jsonb_build_object('o', outcome, 't', terms_decision)) from inquiry_responses where recipient_id = test.lrc('cU2'))));
set role authenticated;
select test.as('UP');
select test.keep('n852p', project_provisional(test.id('prL')));
reset role;
select test.ok('N852 alleen eigenaar en planner beslissen; Niet akkoord laat de ja vervallen (0120)',
  test.got('n852') -> 'lead' ->> 'code' = 'not_found' and test.got('n852') -> 'worker' ->> 'code' = 'not_found'
  and test.got('n852') -> 'none' ->> 'reason' = 'decided' and test.got('n852') -> 'empty' ->> 'code' = 'invalid_input'
  and (test.got('n852') -> 'no' ->> 'count')::int = 2 and test.got('n852') -> 'twice' ->> 'reason' = 'decided'
  and test.got('n852k') -> 'state' = '[{"o": "lapsed", "t": "declined"}, {"o": "lapsed", "t": "declined"}]'::jsonb
  and not exists (select 1 from jsonb_array_elements(test.got('n852p') -> 'answers') a where a ->> 'recipientId' = test.lrc('cU2')::text)
  and not has_function_privilege('authenticated', 'decide_ask_terms_as(uuid,uuid,boolean)', 'execute'));

-- He answers again: it is asked again. Akkoord: he can be planned with those terms.
select test.keep('n853', jsonb_build_object('again', test.lyes('UZ2')));
select test.keep('n853', test.got('n853') || jsonb_build_object(
  'pending', (select count(*) from inquiry_responses where recipient_id = test.lrc('cU2') and terms_decision = 'pending' and outcome is null),
  'yes', decide_ask_terms_as(test.id('UP'), test.lrc('cU2'), true)));
select test.keep('n853', test.got('n853') || jsonb_build_object(
  'assign', assign_inquiry_shifts_as(test.id('UP'), test.lrc('cU2'), test.id('prL'), array[test.lresp('shLa', 'cU2')], 'assign')));
select test.as('UZ2');
select test.keep('n853n', (select jsonb_agg(notification_item(n) order by n.created_at) from notifications n
  where n.profile_id = test.id('UZ2') and n.subject_id = test.id('inqL') and n.kind like 'inquiry\_terms\_%'));
reset role;
select test.ok('N853 een nieuw antwoord vraagt opnieuw; na Akkoord kan hij op een plek, met zijn voorwaarden (0120)',
  test.got('n853') -> 'again' ->> 'code' = 'ok' and (test.got('n853') ->> 'pending')::int = 2
  and (test.got('n853') -> 'yes' ->> 'count')::int = 2
  and test.got('n853') -> 'assign' ->> 'result' = 'accepted'
  and (select t.rate_cents = 4000 from bookings b join terms_sets t on t.id = b.terms_set_id where b.project_id = test.id('prL')));
select test.ok('N854 de zzp''er leest het besluit in de bel, bij Uitvragen en zonder bedrag (0120)',
  (select array_agg(x ->> 'kind' order by x ->> 'kind') = array['ask_terms_accepted', 'ask_terms_declined']
      and bool_and(x ->> 'group' = 'inquiry' and (x ->> 'ok')::boolean and x -> 'target' ->> 'inquiryId' = test.id('inqL')::text
                   and x -> 'vars' ->> 'projectName' = 'Lopend' and x::text !~ '4000|40,00|rate')
     from jsonb_array_elements(test.got('n853n')) x));

-- Uit de uitvraag halen: not while he, or a name of the supplier, stands on a place.
select test.put('slL', (select sl.id from crew_request_slots sl join crew_requests q on q.id = sl.crew_request_id where q.inquiry_id = test.id('inqL')));
select test.put('asL', (select id from shift_assignments where crew_request_slot_id = test.id('slL')));
select test.put('crL', (select crew_request_id from crew_request_slots where id = test.id('slL')));
select assign_crew_member(test.id('USO'), array[test.id('slL')], test.id('cmUE'), null);
select test.keep('n855', jsonb_build_object('choose', choose_crew_name_as(test.id('UP'), test.id('asL'))));
set role authenticated;
select test.as('UP');
select test.keep('n855p', project_asks(test.id('prL')));
reset role;
select test.keep('n855', test.got('n855') || jsonb_build_object(
  'person', remove_ask_recipient_as(test.id('UP'), test.lrc('cU2')),
  'crew', withdraw_crew_request(test.id('UP'), test.id('crL')),
  'free', remove_ask_recipient_as(test.id('UP'), test.lrc('cU3'))));
select test.ok('N855 wie op een plek staat, gaat niet uit de uitvraag, en een leverancier met een gekozen naam ook niet (0120)',
  test.got('n855') -> 'choose' ->> 'code' = 'ok'
  and test.got('n855') -> 'person' ->> 'reason' = 'placed' and test.got('n855') -> 'crew' ->> 'code' = 'placed'
  and test.got('n855') -> 'free' ->> 'code' = 'ok'
  and test.lask('n855p', 'cU2') ->> 'placedShift' = test.id('shLa')::text
  and (select s ->> 'placedShift' = test.id('shLa')::text and jsonb_array_length(s -> 'names') = 1 and (s -> 'names' -> 0 ->> 'chosen')::boolean
         from jsonb_array_elements(test.got('n855p') -> 'inquiries' -> 0 -> 'suppliers') s));
update shift_assignments a set state = 'removed' from bookings b where b.id = a.booking_id and b.project_id = test.id('prL');
select unassign_crew_slot(test.id('USO'), array[test.id('slL')]);
select test.keep('n856', jsonb_build_object('person', remove_ask_recipient_as(test.id('UP'), test.lrc('cU2')),
  'crew', withdraw_crew_request(test.id('UP'), test.id('crL'))));
select test.ok('N856 staat hij nergens meer, dan gaat hij er wel uit (0120)',
  test.got('n856') -> 'person' ->> 'code' = 'ok' and test.got('n856') -> 'crew' ->> 'code' = 'ok');

-- O.49b (0121): what a row in Wie vraag je needs: the agreement with its price, whether he is booked, the size of a crew.
insert into terms_sets (id, authored_by_org_id, authored_by, rate_cents, rate_unit)
values (test.put('tsV', gen_random_uuid()), test.id('UA'), test.id('UP'), 4825, 'hour');
insert into work_roles (org_id, name) values (test.id('UA'), 'Rolwagen') returning test.put('wrV', id);
insert into standing_agreements (id, connection_id, name, terms_set_id, state, effective_from, signed_at, created_by, work_role_ids)
values (test.put('saV', gen_random_uuid()), test.id('cU2'), 'Vragen', test.id('tsV'), 'signed', current_date, now(), test.id('UP'), array[test.id('wrU')]);
select test.put('rV', add_project_role(test.id('prU'), test.id('UA'), test.id('wrV')));
set role authenticated;
select test.as('UP');
select test.keep('n857', ask_network(test.id('prU'), array[test.id('shU1')]));
select test.as('UL');
select test.keep('n857l', ask_network(test.id('prU'), array[test.id('shU1')]));
reset role;
create function test.vw(p_key text, p_con text) returns jsonb language sql stable as $$
  select x from jsonb_array_elements(test.got(p_key) -> 'workers') x where x ->> 'connectionId' = test.id(p_con)::text $$;
select test.ok('N857 de prijs uit de vaste afspraak staat per rol waarvoor hij geldt, voor eigenaar en planner (0121)',
  (select x ->> 'rateCents' = '4825' and x ->> 'rateUnit' = 'hour' from jsonb_array_elements(test.vw('n857', 'cU2') -> 'agreements') x
    where x ->> 'roleId' = test.id('rU')::text)
  and not exists (select 1 from jsonb_array_elements(test.vw('n857', 'cU2') -> 'agreements') x where x ->> 'roleId' = test.id('rV')::text));
select test.ok('N858 een projectleider leest geen prijs bij wie hij kan vragen (0121)',
  jsonb_array_length(test.got('n857l') -> 'workers') > 0
  and test.got('n857l')::text !~ '"rateCents": [0-9]'
  and ask_worker_agreements(test.id('cU2'), test.id('prU'), current_date, false) @> jsonb_build_array(jsonb_build_object('roleId', test.id('rU'), 'rateCents', null)));
select test.ok('N859 wie al op dit project staat, staat zo in de lijst, en een crew zegt hoeveel mensen hij heeft (0121)',
  (select bool_and((x ->> 'booked')::boolean = exists (select 1 from bookings b join connections c on c.id = (x ->> 'connectionId')::uuid
                     where b.project_id = test.id('prU') and b.worker_profile_id = c.worker_profile_id and b.state in ('sent', 'accepted')))
          and bool_or((x ->> 'booked')::boolean) and bool_or(not (x ->> 'booked')::boolean)
     from jsonb_array_elements(test.got('n857') -> 'workers') x)
  and (select (x ->> 'people')::int = (select count(*) from crew_members where org_id = test.id('US') and removed_at is null) and (x ->> 'people')::int > 0
         from jsonb_array_elements(test.got('n857') -> 'suppliers') x where x ->> 'supplierConnectionId' = test.id('scU')::text));

-- 0122: faster reads with the same answers. Compared with the slow way of asking it.
update conversation_reads r set muted = true
 where r.id = (select cr.id from conversation_reads cr join conversations c on c.id = cr.conversation_id
                where not cr.muted and exists (select 1 from conversation_messages m where m.conversation_id = c.id
                        and m.sender_profile_id <> cr.profile_id and m.created_at > coalesce(cr.read_until, '-infinity'))
                order by cr.id limit 1);
create table test.unread as select null::uuid as who, null::uuid as org, 0 as fast, 0 as slow, 0 as muted limit 0;
do $$
declare m record;
begin
  for m in select profile_id, org_id from org_members where is_active loop
    perform set_config('request.jwt.claim.sub', m.profile_id::text, true),
            set_config('request.jwt.claims', json_build_object('sub', m.profile_id, 'role', 'authenticated')::text, true);
    insert into test.unread
    select m.profile_id, m.org_id,
           (select (x ->> 'count')::int from jsonb_array_elements(my_conversations_unread()) x where x ->> 'orgId' = m.org_id::text),
           count(*) filter (where (i ->> 'unread')::int > 0 and not (i ->> 'muted')::boolean),
           count(*) filter (where (i ->> 'unread')::int > 0 and (i ->> 'muted')::boolean)
      from jsonb_array_elements(my_conversations(m.org_id)) i;
  end loop;
end $$;
select test.ok('N860 het getal bij Berichten telt wat de lijst als ongelezen toont, zonder wat gedempt is (0122)',
  (select bool_and(fast = slow) and sum(fast) > 0 and sum(muted) > 0 from test.unread));
select test.ok('N861 de shifts van een persoon zijn precies de shifts die van hem zijn, ook via een crew (0122)',
  not exists ((select assignment_profile(a), a.id from shift_assignments a where assignment_profile(a) is not null)
              except (select p.id, x.id from profiles p cross join lateral person_assignments(p.id) x))
  and not exists ((select p.id, x.id from profiles p cross join lateral person_assignments(p.id) x)
                  except (select assignment_profile(a), a.id from shift_assignments a))
  and (select count(distinct a.kind) from profiles p cross join lateral person_assignments(p.id) a) = 3);
select test.ok('N862 niemand vraagt van buiten de shifts van een ander of de gesprekken langs de voordeur (0122)',
  not has_function_privilege('authenticated', 'person_assignments(uuid)', 'execute')
  and not has_function_privilege('anon', 'person_assignments(uuid)', 'execute')
  and not has_function_privilege('authenticated', 'conversation_items(uuid, boolean)', 'execute')
  and not has_function_privilege('anon', 'conversation_items(uuid, boolean)', 'execute'));

-- 0123: a shift stands on a day once, on several days in one go.
select test.put('sh123', (save_shift(test.id('UP'), test.id('prU'), null, (select starts_on from projects where id = test.id('prU')), 'Proef eenmaal', '08:00', '17:00',
  jsonb_build_array(jsonb_build_object('roleId', test.id('rU'), 'count', 2))) ->> 'shiftId')::uuid);
create function test.d123(n integer) returns date language sql stable as $$ select starts_on + n from projects where id = test.id('prU') $$;
create function test.n123() returns bigint language sql stable as $$
  select count(*) from shifts where project_id = test.id('prU') and lower(name) like 'proef%' and removed_at is null $$;
create function test.needs123(n integer) returns jsonb language sql stable as $$
  select jsonb_build_array(jsonb_build_object('roleId', test.id('rU'), 'count', n)) $$;
select test.ok('N863 dezelfde shift komt niet twee keer op een dag, ook niet met andere hoofdletters en spaties (0123)',
  save_shift(test.id('UP'), test.id('prU'), null, test.d123(0), ' proef  EENMAAL ', '08:00', '17:00', test.needs123(1))
    = jsonb_build_object('code', 'exists', 'shiftId', test.id('sh123'))
  and test.n123() = 1);
select test.keep('n864', save_shift(test.id('UP'), test.id('prU'), test.id('sh123'), test.d123(0), 'Proef eenmaal', '08:00', '17:00', test.needs123(3)));
select test.ok('N864 een ander aantal op dezelfde shift gaat gewoon door (0123)', test.got('n864') ->> 'code' = 'ok'
  and (select headcount from shift_needs where shift_id = test.id('sh123')) = 3);
select test.keep('n865', add_shifts(test.id('UP'), test.id('prU'), array[test.d123(0), (select ends_on + 1 from projects where id = test.id('prU'))], 'Proef buiten', '08:00', '17:00', test.needs123(1)));
select test.ok('N865 een dag buiten het project: geen enkele dag komt erbij (0123)', test.got('n865') ->> 'code' = 'outside_period'
  and test.n123() = 1);
select test.keep('n866', jsonb_build_array(add_shifts(test.id('UP'), test.id('prU'), array[test.d123(0)], 'Proef leeg', '08:00', '17:00', '[]') ->> 'code',
  add_shifts(test.id('X'), test.id('prU'), array[test.d123(0)], 'Proef vreemd', '08:00', '17:00', test.needs123(1)) ->> 'code'));
select test.ok('N866 een shift zonder rol, of door wie dat niet mag, wordt niet toegevoegd (0123)', test.got('n866') = '["invalid", "not_allowed"]'
  and test.n123() = 1);
select test.put('sh123b', gen_random_uuid());
insert into shifts (id, project_id, org_id, day, name, starts_at, ends_at, created_by)
select test.id('sh123b'), project_id, org_id, day, name, starts_at, ends_at, created_by from shifts where id = test.id('sh123');
select test.ok('N867 een oude shift met een dubbele naast zich blijft te wijzigen, maar een andere shift wordt er geen dubbele van (0123)',
  test.id('sh123b') is not null
  and save_shift(test.id('UP'), test.id('prU'), test.id('sh123b'), test.d123(0), 'Proef eenmaal', '08:00', '17:00', test.needs123(1)) ->> 'code' = 'ok'
  and save_shift(test.id('UP'), test.id('prU'), test.id('sh123b'), test.d123(0), 'Proef anders', '08:00', '17:00', test.needs123(1)) ->> 'code' = 'ok'
  and save_shift(test.id('UP'), test.id('prU'), test.id('sh123b'), test.d123(0), 'Proef eenmaal', '08:00', '17:00', test.needs123(1)) ->> 'code' = 'exists');
select test.keep('n869a', copy_shifts(test.id('UP'), array[test.id('sh123')], array[test.d123(1), test.d123(2)]));
select test.keep('n869b', copy_shifts(test.id('UP'), array[test.id('sh123')], array[test.d123(1), test.d123(2)]));
select test.ok('N869 kopieren slaat over wat er al staat, en telt alleen wat erbij kwam (0123)',
  test.got('n869a') ->> 'made' = '2' and test.got('n869b') ->> 'made' = '0'
  and add_shifts(test.id('UP'), test.id('prU'), array[test.d123(1), test.d123(2)], 'Proef eenmaal', '08:00', '17:00', test.needs123(1)) ->> 'code' = 'exists'
  and test.n123() = 4);
select test.as('UP');
select test.keep('n868', recent_shift_names(test.id('UA')));
select test.as('X');
select test.keep('n868x', recent_shift_names(test.id('UA')));
reset role;
select test.ok('N868 eerdere namen van shifts: elke naam een keer, nieuwste eerst, en niets voor een ander bedrijf (0123)',
  test.got('n868') -> 0 ->> 'name' = 'Proef eenmaal' and test.got('n868') -> 0 ->> 'startsAt' = '08:00'
  and jsonb_array_length(test.got('n868')) between 2 and 6
  and (select count(distinct lower(x ->> 'name')) = count(*) from jsonb_array_elements(test.got('n868')) x)
  and test.got('n868x') = '[]'::jsonb);

\echo
select case when ok then 'ok   ' else 'FOUT ' end || name from test.results where not ok order by nr;
select count(*) || ' controles, ' || count(*) filter (where ok) || ' goed, ' || count(*) filter (where not ok) || ' fout' from test.results;
