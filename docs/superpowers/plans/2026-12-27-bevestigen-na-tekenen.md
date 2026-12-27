# Bevestigd na tekenen, en zelf een vervanger voordragen: bouwplan

> **Voor wie dit uitvoert:** werk stap voor stap volgens CLAUDE.md. Elke stap R.n begint met lezen en een bestandenlijst voor het akkoord van Pascal, dan bouwen met eerst de test, dan de controle van de stap. Pas na zijn akkoord naar de volgende stap. De vakjes (`- [ ]`) houden de voortgang bij.

**Doel:** een zzp'er staat pas op Bevestigd als de opdrachtbevestiging door beide kanten is getekend. Afmelden kan daarna nog, met een vervanger die hij zelf voordraagt.

**Opbouw:** de regel van klaar zit in een functie in de database (`booking_dossier_done`) die alle andere al lezen. De laatste handtekening bevestigt vanzelf, in `submit_signature_as`. Een voorstel voor een vervanger is een eigen tabel, die wordt gemaakt in dezelfde functie die afmeldt. Daarop volgen de functies, de mails en de schermen van de zzp'er en de planner.

**Techniek:** PostgreSQL in Supabase met beveiliging per rij en de controles van `npm run db:test` (`supabase/tests/test.sql`), edge functions in Deno met `planningHandler` uit `supabase/functions/_shared/planning.ts`, React met TanStack Query, en tests met vitest en Playwright.

**Ontwerp:** `docs/superpowers/specs/2026-12-27-bevestigen-na-tekenen-design.md`. Lees het naast dit plan. Waar dit plan iets niet zegt, geldt het ontwerp.

## Wat overal geldt

- Teksten alleen als sleutel uit de TEKSTEN-documenten (de planner in `KORDIS-TEKSTEN-APP-MPA.md`, de zzp'er in `KORDIS-TEKSTEN-APP-MPB.md`, mails in `KORDIS-TEKSTEN-MAILS.md`). Daarna `node scripts/texts.mjs pull <voorvoegsel>`, en `npm run texts` moet kloppen.
- Geen gedachtestreepjes, je en jij, en geen van de woorden uit CLAUDE.md "Woorden die we niet gebruiken".
- In een melding of een mail nooit een prijs of een uitkomst.
- Afmelden bewaart nooit een reden (ARCHITECTUUR 3.90). Een voorstel heeft geen vrij tekstveld.
- Een zzp'er ziet nooit wie er nog meer voor het bedrijf werkt: geen lijst van het netwerk, en ook geen melding dat zijn vervanger er al in zit.
- Elke nieuwe tabel krijgt `enable row level security` met policies in dezelfde migratie.
- Eigen personeel en crew via een leverancier veranderen niet.
- Wie op het moment van de migratie al `confirmed_at` heeft, houdt die. De migratie zet niets terug.
- Na de migratie in het project: `npm run db:types`. Naar het project alleen na "Ja, zet erin" van Pascal, ook voor de functies.
- Elke stap eindigt met `npm run check` op exit 0, en `npm run db:test` waar de database is veranderd. Met `-- --mutation` moet het aantal fouten van STAND plus het aantal nieuwe tegenproeven van de stap zijn.

## Waar je extra op let

Dit test geen enkele taak vanzelf. Elke regel krijgt zijn test in de genoemde stap.

1. **De laatste handtekening voordat de planning is bevestigd.** Er gebeurt niets extra: geen `confirmed_at` en geen melding. Bij Planning bevestigen daarna komt hij gewoon mee. Test in R.1.
2. **Twee keer tekenen, of tekenen na afmelden.** Een plek die al bevestigd is, of op `signed_off` staat, krijgt geen nieuwe `confirmed_at` en geen tweede melding. Test in R.1.
3. **Afmelden na een getekende bevestiging.** Het dossier blijft `locked` en het document blijft `signed`. Niets wordt ingetrokken. Test in R.1.
4. **Een voorstel voor shifts die voorbij zijn.** Het voorstel gaat naar `lapsed`, en Uitnodigen geeft een nette melding in plaats van een fout. Test in R.1 (database) en R.4 (scherm).
5. **Het e-mailadres van de vervanger is dat van de zzp'er zelf, of van iemand die al op die shifts staat.** Weigeren met `invalid`, met een tekst in het venster. Test in R.1 en R.3.

---

### R.1 De database: klaar na tekenen, vanzelf bevestigd, en het voorstel

**Gebouwd op 27-12** (migratie 0109, 1053 controles, tegenproef 231 fout). Verder dan het plan: de twee meldingen horen bij de groep Planning (`notification_group`), en de bel toont bij `replacement_proposed` wie afmeldt en wie hij voordraagt.

**Bestanden:**
- Maken: `supabase/migrations/0109_confirm_after_signing.sql`
- Wijzigen: `supabase/tests/test.sql` (een blok "R.1 Bevestigd na tekenen")
- Wijzigen: `docs/KORDIS-DATABASE.md` (de regel van klaar, de tabel, de functies)

**Wat het levert:**
- `booking_dossier_done(p_booking uuid) returns boolean`: waar als het dossier van de klus (via `chain_parent_of`) `locked` is, en er een document is met `generated_from_dossier_id` = dat dossier, `kind = 'agreement'`, `agreement_state = 'signed'` en `withdrawn_at is null`.
- `assignment_wait(a shift_assignments) returns text`: `'dossier'` (er is nog geen vastgelegd dossier, of de bevestiging is ingetrokken), `'signature'` (vastgelegd, nog niet door allebei getekend) of `null`. `assignment_waits_dossier(a)` blijft bestaan en is `assignment_wait(a) is not null`.
- `project_planning`: per plek komt `'waiting', case when a.confirmed_at is null then assignment_wait(a) end`, naast `waitingDossier` (dat blijft voor de app tot R.4).
- `confirm_booking_places(p_booking uuid, p_actor uuid) returns uuid[]`: als het project van de klus `planning_confirmed_at` heeft, krijgen zijn plekken die nog houden (`slot_holds`), niet `invited`/`requested` en zonder `confirmed_at`, de waarde `confirmed_at = now()`. Plus de plekken van klussen met dezelfde ouder in de keten (KE-5). Ieder wiens plek zo bevestigd werd, krijgt `planning_confirmed`. Geeft de ids van de meldingen terug.
- `submit_signature_as`: als `complete` en het document is een `agreement` uit een dossier, dan `confirm_booking_places` voor de klus van dat dossier. De ids van de meldingen komen in het antwoord als `notificationIds`.
- `attach_confirmation_as`: de stap van `worker_gone` (meteen `signed`) roept ook `confirm_booking_places` aan. De weigering `locked` geldt alleen nog voor een bevestiging die niet is ingetrokken (`agreement_state <> 'withdrawn' and withdrawn_at is null`).
- `remind_signature_as`: is het verzoek `expired`, dan krijgt het `expires_at = now() + link_days_signature` en een nieuw token. `awaiting_signature` of `expired` mag, de rest blijft `conflict`.
- Tabel `replacement_proposals`: `id`, `project_id`, `proposed_by` (profiel), `booking_id` (de klus die afmeldt), `parent_booking_id` (de klus van de zzp'er boven hem bij KE-5, anders null), `name text not null`, `email text not null` (klein geschreven opgeslagen, met een check `email = lower(email)`), `connection_id` (null, ingevuld als dat adres al een actieve relatie is met het bedrijf van het project, of met de zzp'er boven hem), `state text check in ('open','taken','declined','lapsed') default 'open'`, `created_at`, `decided_at`, `decided_by`. Plus `replacement_proposal_places (proposal_id, assignment_id)`. Beveiliging per rij: de voorsteller leest zijn eigen voorstellen zonder `connection_id`, via een view of functie. Eigenaar en planner van het project lezen alles. Bij KE-5 leest de zzp'er boven hem in plaats van het bedrijf.
- `sign_off(p_actor uuid, p_assignments uuid[], p_proposal jsonb default null) returns jsonb`: zoals nu. Met `p_proposal = {"name":..., "email":...}` maakt het ook het voorstel voor die plekken, en meldt het `replacement_proposed` in plaats van `shift_signed_off` aan de planners (of aan de zzp'er boven hem). Weigert met `{"code":"invalid","reason":"self"}` als het adres van de voorsteller zelf is, en met `"reason":"taken"` als dat adres al op een van die shifts staat.
- `decline_replacement(p_actor uuid, p_proposal uuid) returns jsonb`: alleen voor eigenaar en planner (of de zzp'er boven hem). `open` wordt `declined`, en de voorsteller krijgt `replacement_declined`. Anders `conflict`.
- `take_replacement(p_actor uuid, p_proposal uuid) returns jsonb`: `open` wordt `taken`. Geeft `{code:'ok', connectionId, email, name, shifts:[{shiftId, roleId}]}` terug, met alleen de shifts die nog niet begonnen zijn. Zijn ze allemaal voorbij, dan `lapsed` en `{code:'conflict', reason:'lapsed'}`.
- `lapse_replacements() returns int`: zet `open` op `lapsed` als al zijn shifts begonnen zijn. Wordt aangeroepen door `send-reminders`.

- [ ] **Stap 1: Schrijf de controles in `test.sql`**, met vaste waarden:
  - een klus met dossier `locked` en bevestiging `awaiting_signature`: `assignment_wait` is `'signature'`, `confirm_planning` zet geen `confirmed_at` en geeft `waitingDossier = 1`;
  - na de twee handtekeningen via `submit_signature_as`, met het project al bevestigd: `confirmed_at` is gezet, en er is precies een `planning_confirmed` voor de zzp'er;
  - dezelfde handtekening met het project niet bevestigd: `confirmed_at is null`, geen melding (Extra op letten 1);
  - een plek op `signed_off` of al bevestigd krijgt bij `confirm_booking_places` niets (Extra op letten 2);
  - `sign_off` na een getekende bevestiging: het dossier blijft `locked`, het document blijft `signed` (Extra op letten 3);
  - `sign_off` met een voorstel: een rij `open`, twee plekken in `replacement_proposal_places`, `replacement_proposed` voor elke planner, en geen `shift_signed_off`;
  - `sign_off` met het eigen adres geeft `invalid`/`self`, en met het adres van iemand op die shift `invalid`/`taken` (Extra op letten 5);
  - de voorsteller leest zijn voorstel, maar niet `connection_id`; een ander bedrijf leest niets;
  - `take_replacement` met alle shifts voorbij geeft `lapsed` (Extra op letten 4); `decline_replacement` geeft de voorsteller `replacement_declined`;
  - een bevestiging die is ingetrokken: `assignment_wait` is `'dossier'`, en `attach_confirmation_as` geeft geen `locked` meer;
  - `remind_signature_as` op een verlopen verzoek geeft `ok` en een nieuwe `expires_at` in de toekomst;
  - KE-5: de handtekening van de zzp'er boven bevestigt ook de plek van wie hij meenam.
  Voeg voor elke nieuwe controle een tegenproef toe.
- [ ] **Stap 2: Draai `npm run db:test`.** Verwacht: de nieuwe controles falen, de rest slaagt.
- [ ] **Stap 3: Schrijf `0109_confirm_after_signing.sql`** met wat hierboven staat. Pas `project_planning` aan op dezelfde manier als 0101: zoek de tekst en weiger als hij er niet staat.
- [ ] **Stap 4: Draai `npm run db:test` en `npm run db:test -- --mutation`.** Verwacht: alles slaagt; het aantal fouten met `--mutation` is het oude aantal plus de nieuwe tegenproeven.
- [ ] **Stap 5: Werk `docs/KORDIS-DATABASE.md` bij** en zet de regels in ARCHITECTUUR 3.139.

### R.2 De edge functions en de mails

**Gebouwd op 27-12.** Verder dan het plan: de mailregels van een voorstel staan in 0109 (`planning_mail_rows`, N811), met een eigen mail aan de zzp'er boven hem in een keten (`mail.replacement.proposedChain`) en een bundelmail voor meer shifts (`proposedMany`). `remind-signature` hoefde niet te veranderen: de database geeft de verlopen link een nieuwe termijn en de functie stuurt de nieuwe link zoals altijd.

**Bestanden:**
- Wijzigen: `supabase/functions/answer-shifts/handle.ts` en zijn test (een optionele `proposal: { name: string; email: string }`, gecontroleerd met zod; naar `sign_off` als `p_proposal`)
- Maken: `supabase/functions/decide-replacement/index.ts`, `handle.ts`, `handle.test.ts` (`{ proposalId, decision: 'take' | 'decline' }` → `take_replacement` of `decline_replacement`; `take` geeft de shifts terug voor het paneel)
- Wijzigen: `supabase/functions/submit-signature/handle.ts` (verstuurt de `notificationIds` uit het antwoord met `mailPlanning(ids, deps, origin)` uit `_shared/planning.ts`, na de mails van het tekenen)
- Wijzigen: `supabase/functions/remind-signature/handle.ts` (stuurt de mail ook bij een verzoek dat verlopen was)
- Wijzigen: `supabase/functions/send-reminders/handle.ts` (roept `lapse_replacements` aan)
- Wijzigen: `supabase/functions/_shared/mail/planningMails.ts` en zijn test (`replacement_proposed` aan de planner: "{naam} meldt zich af en draagt iemand voor"; `replacement_declined` aan de zzp'er: "{bedrijf} kiest zelf een vervanger". Geen naam of adres van de vervanger in de mail aan de planner, wel in de app)
- Wijzigen: `KORDIS-TEKSTEN-MAILS.md`, de regels in CLAUDE.md (`decide-replacement` zonder `--no-verify-jwt`)

**Interfaces:**
- Gebruikt: `sign_off(p_actor, p_assignments, p_proposal)`, `take_replacement`, `decline_replacement`, `lapse_replacements` uit R.1.
- Levert: `POST decide-replacement` → `{ ok: true, data: { result: 'taken', connectionId: string | null, email: string, name: string, shifts: {shiftId: string; roleId: string}[] } | { result: 'declined' } }` of `{ ok: false, error: { code: 'conflict', reason: 'lapsed' } }`.

- [ ] **Stap 1: Schrijf de tests**: `answer-shifts` geeft `proposal` door en weigert een adres zonder `@` met `invalid_input`; `decide-replacement` geeft de shifts bij `take` en de reden `lapsed`; de mail `replacement_proposed` bevat geen e-mailadres en geen prijs; `submit-signature` stuurt `planning_confirmed`.
- [ ] **Stap 2: Draai `npx vitest run supabase/functions`.** Verwacht: de nieuwe tests falen.
- [ ] **Stap 3: Bouw de functies en de mails.**
- [ ] **Stap 4: Draai de tests opnieuw.** Verwacht: alles slaagt.

### R.3 Afmelden met een voorstel, bij de zzp'er

**Gebouwd op 27-12.** Verder dan het plan: de teksten staan in TEKSTEN-APP-MPA (bij Afmelden), niet in MPB; ook de agenda (G1) laat een zzp'er iemand voordragen; `Modal` kreeg `anchor="top"`, omdat een gecentreerd venster 68 pixels omhoog sprong als het tweede deel opende. Het venster staat in `/_dev/ui`.

**Bestanden:**
- Wijzigen: `src/core/patterns/planning/SignOffDialog.tsx` (na de keuze van de shifts een tweede deel: "Wil je iemand voordragen?" met Niemand en Iemand voordragen, en dan Naam en E-mail. Zod: naam verplicht, e-mail geldig)
- Wijzigen: `src/modules/jobs/components/JobSignOff.tsx` en de aanroep van `answer-shifts` (de `proposal` mee)
- Wijzigen: de pagina van D2 (`/klus/:token`): Afmelden is een knop die naar inloggen leidt en daarna naar de klus (F4)
- Wijzigen: F4: een eigen voorstel staat onder de afgemelde shifts als "Je droeg {naam} voor" met de stand (open, de planner kiest zelf, of verlopen), zonder te zeggen of {naam} al in het netwerk zit
- Wijzigen: `KORDIS-TEKSTEN-APP-MPB.md`, `docs/paginas/F04-klusdetail.md`, `docs/paginas/D02-klus-en-dossier.md`
- Test: de bestaande test van de klus in `src/modules/jobs/` en een nieuwe `src/core/patterns/planning/SignOffDialog.test.tsx`

- [ ] **Stap 1: Schrijf de tests**: afmelden zonder voorstel stuurt geen `proposal`; met voorstel stuurt `{ name, email }`; `invalid`/`self` en `invalid`/`taken` tonen hun tekst in het venster en sluiten het niet (Extra op letten 5); D2 Afmelden is een link naar inloggen met de klus als terugweg.
- [ ] **Stap 2: Draai ze, ze falen. Bouw. Draai ze opnieuw, ze slagen.**
- [ ] **Stap 3: Bekijk het venster in de browser**, licht en donker, op een laptop en een telefoon: niets verspringt als het tweede deel opent.

### R.4 Rond maken, Inplannen en Wat op je wacht, bij de planner

**Bestanden:**
- Wijzigen: `src/modules/projects/team.ts` (`waiting: 'dossier' | 'signature' | null` uit `project_planning`; `waitingDossier` alleen nog als terugval)
- Wijzigen: `src/modules/projects/pages/ProjectDossiersTab.tsx` (Rond maken: per persoon Wacht op dossier met Afronden of Vastleggen, of Wacht op handtekening met Herinneren voor eigenaar en planner. Een kop Afgemeld voor wie al zijn shifts heeft afgemeld, met zijn dossier en Vervanger kiezen)
- Wijzigen: `src/modules/projects/components/team/DayView.tsx` en `SlotRow` (een open plek met een voorstel toont "{naam} draagt {vervanger} voor", met "in je netwerk" als `connectionId` er is)
- Wijzigen: `src/modules/projects/pages/ProjectTeamTab.tsx` (een regel in Wat op je wacht: "{naam} draagt {vervanger} voor op {n} shifts", met Uitnodigen en Dit keer niet. Uitnodigen: `decide-replacement` met `take`; met `connectionId` opent het paneel Wie het doet met die shifts gekozen, zonder opent de uitnodiging voor het netwerk (P.19) met naam en e-mail ingevuld. `lapsed` geeft "De shifts van dit voorstel zijn voorbij" (Extra op letten 4))
- Wijzigen: de melding na Planning bevestigen ("{n} wachten nog op een handtekening")
- Wijzigen: `src/modules/notifications/notifications.ts` (`replacement_proposed`, `replacement_declined`; `planning_confirmed` bestaat al)
- Wijzigen: `KORDIS-TEKSTEN-APP-MPA.md`, `docs/paginas/J02-team.md`, `docs/paginas/E04-1-dossiers.md` (Rond maken)
- Test: `src/modules/projects/team.test.tsx` (Inplannen, Wat op je wacht) en `src/modules/projects/people.test.tsx` (Rond maken)

- [ ] **Stap 1: Schrijf de tests**: Wacht op handtekening met Herinneren, niet voor de projectleider; een persoon die al zijn shifts afmeldde staat onder Afgemeld, een die er een van afmeldde niet; het voorstel staat in Wat op je wacht en op de plek; Uitnodigen opent het paneel met de shifts gekozen; Dit keer niet roept `decline` aan; `lapsed` toont zijn tekst.
- [ ] **Stap 2: Draai ze, ze falen. Bouw. Draai ze opnieuw, ze slagen.**
- [ ] **Stap 3: Bekijk Rond maken en Inplannen in de browser** tegen de maat van het Startpunt: niets breekt, niets verspringt.

**Gebouwd op 27-12** (1057 controles, tegenproef 235 fout, 2297 tests). Verder dan het plan, met akkoord: twee leesfuncties in 0109, `project_replacement_proposals` voor de planner en `booking_chain_replacement_proposals` voor de zzp'er boven hem in een keten (N812); `project_people` geeft `signatureRequestId` voor Herinneren (N813); en F4 kreeg een blok voor de zzp'er boven hem (KE-5), met Uitnodigen naar Meenemen. De bel bij hem noemt ook wie werd voorgedragen (N814). Uitnodigen opent Persoon inhuren met die shifts: wie al in het netwerk staat via zijn relatie, iemand nieuws met naam en adres ingevuld, niet de uitnodiging voor het netwerk (P.19), omdat Persoon inhuren dat al kan.

### R.5 In het project, de hoofdflow en de documenten

**Bestanden:**
- Wijzigen: `e2e/planning.spec.ts` (na Planning bevestigen staat de zzp'er op Wacht op handtekening; na zijn handtekening op Bevestigd, zonder opnieuw te bevestigen; afmelden met een voorstel geeft de planner de regel in Wat op je wacht)
- Wijzigen: `docs/claude/KORDIS-ARCHITECTUUR.md` (3.139, en 3.134 Afgerond is genoeg vervalt), `KORDIS-BOUWPLAN.md`, `KORDIS-STAND.md`, `KORDIS-FLOWS.md` (PL-4 en het afmelden), `docs/KORDIS-ACTIES-PASCAL.md` (de vraag aan de jurist of de opdrachtbevestiging zonder handtekening van de zzp'er nog iets vastlegt)

- [ ] **Stap 1: Na "Ja, zet erin":** `npx supabase db push --remote --yes`, `npm run db:types`, en deploy `answer-shifts`, `decide-replacement`, `submit-signature` (met `--no-verify-jwt`), `remind-signature` en `send-reminders` (met `--no-verify-jwt`).
- [ ] **Stap 2: Draai `npm run e2e`.** Verwacht: de hoofdflow en de flow van Planning slagen. Ruim daarna op met `supabase/admin/e2e-opruimen.sql`.
- [ ] **Stap 3: Werk de documenten bij en draai `npm run check`.** Verwacht: exit 0.

**Gedaan op 27-12.** 0109 staat in het project, de vijf functies zijn gedeployd en de typen zijn bijgewerkt. `npm run e2e` slaagt: de hoofdflow, Planning en de keten, die nu het dossier vastleggen en laten tekenen (`lockAndSign` in `e2e/support/flow.ts`). Gevonden en hersteld: het overzicht vroeg om Opnieuw bevestigen zodra iemand nog op zijn dossier wachtte, zonder dat er iets veranderde; en `submit-signature` stuurt de mails van Planning nu na het antwoord. Tekenen duurde 4 tot 7 seconden. De oorzaak lag buiten deze stap: de lijst van gesprekken las elk gesprek in Kordis en hield de kleine server bezet. Hersteld in migratie 0110 (DATABASE 16.11).
