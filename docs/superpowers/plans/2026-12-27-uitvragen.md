# Eén uitvraag voor het hele netwerk: bouwplan

> **Voor wie dit uitvoert:** werk stap voor stap volgens CLAUDE.md. Elke stap U.n begint met lezen en een bestandenlijst voor het akkoord van Pascal, dan bouwen met eerst de test, dan de controle van de stap. Pas na zijn akkoord naar de volgende stap. De vakjes (`- [ ]`) houden de voortgang bij.

**Doel:** één uitvraag aan zzp'ers en crew-leveranciers tegelijk, waarna Inplannen alleen nog akkoord geven is, voor alle drie de partijen in de nieuwe vormgeving.

**Opbouw:** een nieuw model (uitvraag, regels, ontvangers, antwoorden en crewplekken) vervangt de tabellen `inquiry_*` en `crew_requests`/`crew_request_slots`. Elke overgang van een stand loopt via een functie in de database, aangeroepen vanuit een edge function. Bovenop het model komen het paneel in het project (bedrijf), het antwoord (zzp'er) en de aanvraag (leverancier).

**Techniek:** PostgreSQL in Supabase met beveiliging per rij en de controles van `npm run db:test`, edge functions in Deno met `crewHandler` en de gedeelde code in `supabase/functions/_shared`, React met TanStack Query, en tests met vitest en Playwright.

**Ontwerp:** `docs/superpowers/specs/2026-12-27-uitvragen-design.md`. Lees het naast dit plan.

## Wat overal geldt

- Teksten alleen als sleutel uit de TEKSTEN-documenten; daarna `node scripts/texts.mjs pull <sleutels>`, en `npm run texts` moet kloppen.
- Geen gedachtestreepjes, je en jij, en geen van de woorden uit CLAUDE.md "Woorden die we niet gebruiken".
- In een melding of een mail nooit een prijs of een uitkomst.
- Elke nieuwe tabel krijgt `enable row level security` met policies in dezelfde migratie.
- Routes die blijven: `/uitvraag/:token` (D4), `/mijn-uitvragen/:id` (F8), `/aanvragen/:id` (J12), `/projecten/:id/uitvragen`. Geen route van een linkpagina verandert.
- Grenzen: ten hoogste 500 plekken per uitvraag, ten hoogste 100 per regel bij een leverancier, en ten hoogste één herinnering per dag per ontvanger.
- Een ja geldt tot en met de dag van het antwoord plus `profiles.hold_days` van de zzp'er.
- Vormgeving: DESIGN versie 2, accordeons voor lange lijsten, geen pill die breekt, geen overlap en geen verspringen. Startpunt is de maat.
- Na elke migratie in het project: `npm run db:types`. Een migratie die alleen toevoegt mag naar het project zonder te vragen (zeg het erbij). De migratie die oude tabellen weghaalt (U.8) gaat pas met akkoord van Pascal.
- Elke stap eindigt met `npm run check` op exit 0, en `npm run db:test` waar de database is veranderd; met `-- --mutation` moet het 176 fout geven, plus het aantal nieuwe tegenproeven dat de stap toevoegt.

## Waar je extra op let

Dit test geen enkele taak vanzelf. Elke regel krijgt zijn test in de genoemde stap.

1. **Een ja die vervalt terwijl de planner kijkt.** Akkoord na de laatste dag geeft een nette melding ("Deze ja is vervallen") en geen klus. Test in U.2 (database) en U.7 (scherm).
2. **Twee planners geven tegelijk akkoord op dezelfde plek.** De tweede krijgt "Deze plek is al bezet", en er komt geen dubbele klus. Test in U.2.
3. **Een shift die wijzigt na een ja.** Het antwoord op die regel vervalt, de zzp'er wordt opnieuw gevraagd, en akkoord op het oude antwoord kan niet. Test in U.2.
4. **Een crewlid dat niet heeft ingestemd.** Ook met de zichtbaarheid van de leverancier aan geeft de functie van zo iemand geen naam, alleen een aantal. Test in U.2 en U.6.
5. **De gratis dossiers zijn op op het moment van akkoord.** Akkoord geeft de bestaande melding, en er ontstaat geen klus. Test in U.2.

---

### Stap U.1: Paginadocumenten en teksten

**Bestanden:**
- Wijzigen: `docs/paginas/` J02 (sectie 10 Uitvragen en Inplannen met akkoord), D04, F07, F08, J10, J11, J12, J13, E13 (alleen de lijst die naar het project leidt), E14 en E15 (vervallen, met een verwijzing naar J02 10).
- Wijzigen: `docs/claude/KORDIS-TEKSTEN-APP-MPA.md`, `-MPB.md`, `-M2C.md`, `-MAILS.md`; `KORDIS-PAGINALIJST.md`, `KORDIS-FLOWS.md` (PL-1, PL-2, KE-23 vervalt), `KORDIS-COMPONENTS.md`, `KORDIS-DATABASE.md` (nieuw hoofdstuk), `KORDIS-ARCHITECTUUR.md` (3.135 met de keuzes uit het ontwerp), `KORDIS-BOUWPLAN.md` (U.1 tot en met U.8), `KORDIS-STAND.md`.

**Levert:** de sleutels die U.4 tot en met U.7 gebruiken, onder `ask.*` (bedrijf), `askAnswer.*` (zzp'er), `crewAsk.*` (leverancier), en `mail.ask.*`.

- [ ] Schrijf de documenten. Controle: `grep` op de verboden woorden en op gedachtestreepjes in de diff geeft niets.
- [ ] Laat Pascal de documenten nakijken voordat U.2 begint.

### Stap U.2: Het model in de database

**Bestanden:**
- Maken: `supabase/migrations/0102_asks.sql`.
- Maken: de controles in de map van de databasetests (zoals bij 0101), nummers vanaf de eerste vrije N.
- Wijzigen: `src/core/data/database.types.ts` via `npm run db:types`.

**Levert:**
- Tabellen:
  - `asks` (project, bericht, `feedback_by`, stand `draft | sent | closed`);
  - `ask_lines` (`shift_id`, `project_role_id`, `places`);
  - `ask_recipients` (precies een van `connection_id` en `supplier_connection_id`, `sent_at`, `viewed_at`, `responded_at`, `reminded_at`);
  - `ask_recipient_lines` (welke regels, en bij een leverancier `count`, met `check (count between 1 and 100)`);
  - `ask_answers` (zzp'er per regel: `yes | no | times`, eigen `starts_at`/`ends_at` bij `times`, `terms_set_id`, `answered_on`, `valid_until`, `outcome assigned | not_this_time | lapsed`);
  - `ask_crew_places` (wat nu `crew_request_slots` is, met `preferred_crew_member_id`).
- Kolommen: `supplier_connections.crew_visible boolean not null default false` en `crew_members.share_with_clients boolean not null default false`.
- Een hele dag zonder tijden: `create_day_shift(project, day, role)` maakt een shift van 00:00 tot 23:59 voor die dag.
- Functies, alle `security definer` met de rechtencheck van 3.89 en 3.104:
  - `ask_save_draft`;
  - `ask_send` (telt geen dossiers);
  - `ask_answer` (zet `valid_until = answered_on + hold_days`, en de voorwaarden uit `terms_sets`);
  - `ask_give_names`;
  - `ask_approve(places uuid[])`. Deze maakt de klus in de stand geaccepteerd, telt het gratis dossier, en weigert bij een vervallen ja, een bezette plek of een lege stapel dossiers;
  - `ask_return_name`, `ask_add_places`, `ask_remind`, `ask_close`;
  - `crew_available(supplier_connection, from date, to date)`, die per rol en dag een aantal geeft, en namen alleen als `crew_visible` en, bij een zzp'er, `share_with_clients`.
- Een trigger op `shifts`: verandert een shift met antwoorden, dan worden die antwoorden `lapsed` en gaat de ontvanger opnieuw op gevraagd.
- Een taak in `send-reminders`: een ja na `valid_until` wordt `lapsed`.
- De functies die nu `inquiry_responses.valid_until` lezen voor vastgehouden dagen (de beschikbaarheid in F5, de netwerkbeschikbaarheid en de botsingen in Inplannen) lezen ook `ask_answers`, zodat een ja zijn shifts vasthoudt.

- [ ] Schrijf eerst de controles voor de vijf regels uit "Waar je extra op let", voor de rechten (projectleider: wel zzp'ers vragen, geen akkoord en geen leveranciers) en voor de grenzen. Run `npm run db:test`: ze falen.
- [ ] Schrijf de migratie. Run `npm run db:test`: alles slaagt. Run `npm run db:test -- --mutation`: 176 plus het aantal nieuwe tegenproeven.
- [ ] Zet hem in het project (`npx supabase db push --remote --yes`) en run `npm run db:types`. Run `npx tsc --noEmit -p .`: schoon.

### Stap U.3: Edge functions en mails

**Bestanden:**
- Maken: `supabase/functions/` `save-ask`, `send-ask`, `answer-ask`, `get-ask-by-token`, `give-crew-names`, `approve-ask`, `return-crew-name`, `add-ask-places`, `remind-ask`, `close-ask`, `set-crew-visible`, `set-crew-share`, en `withdraw-ask-place` voor Plek intrekken bij crew (J2 4), dat `withdraw-crew-slot` vervangt. `get-ask-by-token` krijgt `--no-verify-jwt`.
- Wijzigen: `supabase/functions/_shared/` (mails `ask.*`, meldingen), `send-reminders`, de tabel van meldingen in G3 10 en een verwijzing in TEKSTEN-APP-MPB 4 naar MAILS 8c, waar `notification.ask.*` staat.
- Wijzigen: CLAUDE.md, de lijst van functies bij Opdrachten.

**Gebruikt:** de functies van U.2. **Levert:** elke edge function geeft `{ ok: true, ... }` of `{ ok: false, reason }` zoals de bestaande. De mails gebruiken de bestaande routes.

- [ ] Schrijf de Deno-tests per functie, zoals bij de bestaande functies: rechten, een fout van de database als `reason`, en geen prijs in een mail of een melding. Ze falen.
- [ ] Bouw de functies. De tests slagen.
- [ ] Deploy ze met `--use-api --remote=drdiccddawqszctkfmnc --yes`.

### Stap U.4: Het paneel Uitvragen in het project (bedrijf)

**Bestanden:**
- Maken: `src/modules/asks/` met `asks.ts` (queries en keys), `components/AskPanel.tsx`, `components/NetworkList.tsx`, `components/PersonLine.tsx`, `components/CrewLine.tsx` en `components/AskSent.tsx`.
- Wijzigen: `src/modules/projects/pages/ProjectAskTab.tsx`, `src/app/navigation.ts`, en de `eslint`-grenzen voor de nieuwe module.
- Wijzigen: `src/modules/inquiries/pages/InquiriesPage.tsx` (E13), zodat de lijst het nieuwe model leest en naar Uitvragen van het project leidt.
- Wijzigen: `src/modules/notifications/notifications.ts`, met de nieuwe soorten en waar ze heen gaan.
- Tests: `src/modules/asks/asks.test.tsx`.

**Gebruikt:** `save-ask`, `send-ask`, `add-ask-places`, `remind-ask` en `crew_available`.

- [ ] Schrijf eerst de tests:
  - een zzp'er en een leverancier staan in één lijst;
  - een zzp'er die ook crew levert staat er een keer, met Zelf en Met crew;
  - per persoon de shifts aan en uit;
  - bij crew een aantal per regel, nooit meer dan 100, en een naam alleen als de functie die geeft;
  - versturen stuurt één aanroep met alle ontvangers;
  - de projectleider ziet geen leveranciers;
  - zoeken en "kan op alle dagen" bij 100 mensen.
- [ ] Bouw het paneel. De tests slagen. Bekijk het in de browser op laptop en telefoon.

### Stap U.5: Het antwoord van de zzp'er

**Bestanden:**
- Wijzigen: `src/modules/inquiries/pages/InquiryLinkPage.tsx` (D4), `MyInquiriesPage.tsx` (F7) en `MyInquiryPage.tsx` (F8), zodat ze het nieuwe model lezen via `get-ask-by-token` en `answer-ask`.
- Maken: `src/modules/asks/components/AnswerShifts.tsx` en `components/AnswerTerms.tsx` (op `TermsForm` uit F6).
- Wijzigen: `availability.hold.body` in TEKSTEN-APP-M3 (F5). Die zegt nu dat een ja hooguit zo lang geldt; in het nieuwe model geldt hij precies zo lang. Pas aan als D4 en F8 live gaan, niet eerder, want tot dan klopt de oude tekst.
- Tests: in `src/modules/asks/answer.test.tsx`.

- [ ] Schrijf eerst de tests:
  - per regel ja, nee of andere tijden;
  - zonder Mijn voorwaarden eerst invullen, dan pas ja;
  - de voorwaarden gaan mee en zijn aan te passen;
  - "Je houdt deze shifts vast tot en met {date}";
  - na een vervallen ja staat de regel weer open.
- [ ] Bouw het. De tests slagen. Bekijk het via de link en in de app.

### Stap U.6: De leverancier

**Bestanden:**
- Wijzigen: `src/modules/crew/` (J11, J12, J13), zodat de aanvraag `ask_crew_places` leest, met de voorkeursnamen en de beschikbaarheid bij het kiezen.
- Wijzigen: J10 (de knop Mijn crew zichtbaar), en F9: bij een opdrachtgever die leverancier is het blok In de crew van {orgName} met de schakelaar om te delen (`crewAsk.share.*`, J13 open punt 1). F9 krijgt dat in het paginadocument bij de bestandenlijst van U.6.
- Tests: de bestaande tests van crew, bijgewerkt.

- [ ] Schrijf eerst de tests:
  - een voorkeursnaam bevestigen of een ander kiezen;
  - niet te leveren;
  - zichtbaar aan en uit;
  - een zzp'er in de crew die niet instemde, staat bij het bedrijf als aantal.
- [ ] Bouw het. De tests slagen. Bekijk het als leverancier.

### Stap U.7: Inplannen met akkoord

**Bestanden:**
- Wijzigen: `src/modules/projects/pages/ProjectTeamTab.tsx`, `components/team/SlotRow.tsx` en `TeamOverview.tsx`.
- Maken: `src/modules/asks/components/ApproveBar.tsx` en `components/AnswerOnPlace.tsx`.
- Tests: `src/modules/projects/team.test.tsx` en `people.test.tsx`.

- [ ] Schrijf eerst de tests:
  - per plek wie voorlopig staat, met zijn voorwaarden en "Nog {count} dagen om akkoord te geven";
  - wie nog meer ja zei;
  - akkoord per plek en voor een keuze;
  - wie niet gekozen is krijgt "Dit keer niet";
  - een vervallen ja geeft een melding;
  - namen van een leverancier staan er zonder akkoord, met Terugsturen;
  - de projectleider ziet "Wacht op akkoord van de planner".
- [ ] Bouw het. De tests slagen. Bekijk het in de browser.

### Stap U.8: Het oude weg en de hoofdflows

**Bestanden:**
- Maken: `supabase/migrations/0103_drop_old_inquiries.sql`. Deze haalt `inquiry_*`, `crew_requests` en `crew_request_slots` weg, en de functies die alleen die tabellen gebruiken.
- Weg: de oude edge functions `send-inquiry`, `respond-to-inquiry`, `assign-inquiry`, `close-inquiry`, `remind-inquiry`, `get-inquiry-by-token`, `request-crew`, `add-crew-slots`, `withdraw-crew-slot`, `withdraw-crew-request`, `decline-crew-slots`, `decline-crew-request`, `assign-crew-member` en `unassign-crew-slot`, de oude componenten in `src/modules/inquiries` en `CrewRequestPanel.tsx`, en de pagina's E14 en E15.
- Wijzigen: `e2e/hoofdflow.spec.ts`, `e2e/planning.spec.ts`, `e2e/keten.spec.ts`, `e2e/support/flow.ts` en `supabase/admin/e2e-opruimen.sql`.

- [ ] Run eerst in het project een telling. Komt er iets anders uit dan op 27-12 (0 uitvragen, 1 crewaanvraag, geen klus daaruit), dan stoppen en het aan Pascal laten zien.
- [ ] Vraag Pascal om akkoord, en zet dan 0103 in het project.
- [ ] Werk de e2e-tests bij. Run `npm run e2e`: alle drie slagen.
- [ ] Run `npm run check` en `npm run db:test`: alles slaagt. Werk STAND, BOUWPLAN en ACTIES-PASCAL bij.
