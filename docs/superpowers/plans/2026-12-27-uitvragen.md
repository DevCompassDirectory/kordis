# Eén uitvraag voor het hele netwerk: bouwplan

> **Voor wie dit uitvoert:** werk stap voor stap volgens CLAUDE.md. Elke stap U.n begint met lezen en een bestandenlijst voor het akkoord van Pascal, dan bouwen met eerst de test, dan de controle van de stap. Pas na zijn akkoord naar de volgende stap. De vakjes (`- [ ]`) houden de voortgang bij.

**Doel:** één uitvraag aan zzp'ers en crew-leveranciers tegelijk, waarna Inplannen alleen nog akkoord geven is, voor alle drie de partijen in de nieuwe vormgeving.

**Opbouw:** de uitvraag van P.11 groeit uit tot het nieuwe model (besloten bij U.2); de crewaanvraag is het deel dat naar een leverancier gaat. Elke overgang van een stand loopt via een functie in de database, aangeroepen vanuit een edge function. Bovenop het model komen het paneel in het project (bedrijf), het antwoord (zzp'er) en de aanvraag (leverancier).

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

**Gebouwd op 27-12** als migratie `0102_project_inquiry.sql`, met de controles N745 tot en met N759 en tien tegenproeven. Besloten bij U.2 (Pascal: Uitbreiden): de uitvraag van P.11 groeit uit tot het nieuwe model, de crewaanvraag is het deel dat naar een leverancier gaat. Wat er staat, staat in DATABASE 16. Een hele dag blijft een dagregel zonder shift.

**Levert voor U.3 en verder:** `save_project_inquiry`, `send_project_inquiry_as`, `respond_to_inquiry_as` met `times` en `terms`, `assign_inquiry_shifts_as` met akkoord per plek, `crew_for_client`, `set_crew_visible`, `set_crew_share` en `return_crew_name_as`. Nieuwe meldingen: `inquiry_shift_changed`, `crew_name_returned`, en `inquiry_not_this_time` bij een volle regel.

### Stap U.3: Edge functions en mails

**Bestanden:**
- Maken: `supabase/functions/` `save-ask` (alleen als de browser `save_project_inquiry` niet zelf kan aanroepen; het is een functie voor `authenticated`), `send-ask` (`send_project_inquiry_as`, met de tokens en de mails), `set-crew-visible`, `set-crew-share` en `return-crew-name`.
- Wijzigen: `respond-to-inquiry` (andere tijden, voorwaarden), `assign-inquiry` (akkoord per plek, `othersNotThisTime` mailen), `remind-inquiry` en `close-inquiry` voor de uitvraag van het project; `get-inquiry-by-token` voor de link.
- Wijzigen: `supabase/functions/_shared/` (mails `ask.*`, meldingen), `send-reminders` (de mail dat een ja bijna vervalt), de tabel van meldingen in G3 10 en een verwijzing in TEKSTEN-APP-MPB 4 naar MAILS 8c, waar `notification.ask.*` staat.
- Wijzigen: CLAUDE.md, de lijst van functies bij Opdrachten.

**Gebruikt:** de functies van U.2. **Levert:** elke edge function geeft `{ ok: true, ... }` of `{ ok: false, reason }` zoals de bestaande. De mails gebruiken de bestaande routes.

- [x] Schrijf de Deno-tests per functie, zoals bij de bestaande functies: rechten, een fout van de database als `reason`, en geen prijs in een mail of een melding. Ze falen.
- [x] Bouw de functies. De tests slagen.
- [x] Deploy ze met `--use-api --remote=drdiccddawqszctkfmnc --yes`.

### Stap U.4: Het paneel Uitvragen in het project (bedrijf)

**Bestanden:**
- Maken: `src/modules/asks/` met `asks.ts` (queries en keys), `components/AskPanel.tsx`, `components/NetworkList.tsx`, `components/PersonLine.tsx`, `components/CrewLine.tsx` en `components/AskSent.tsx`.
- Wijzigen: `src/modules/projects/pages/ProjectAskTab.tsx`, `src/app/navigation.ts`, en de `eslint`-grenzen voor de nieuwe module.
- Wijzigen: `src/modules/inquiries/pages/InquiriesPage.tsx` (E13), zodat de lijst het nieuwe model leest en naar Uitvragen van het project leidt.
- Wijzigen: `src/modules/notifications/notifications.ts`, met de nieuwe soorten en waar ze heen gaan.
- Tests: `src/modules/asks/asks.test.tsx`.

**Gebruikt:** `save-ask`, `send-ask`, `add-ask-places`, `remind-ask` en `crew_available`.

- [x] Schrijf eerst de tests:
  - een zzp'er en een leverancier staan in één lijst;
  - een zzp'er die ook crew levert staat er een keer, met Zelf en Met crew;
  - per persoon de shifts aan en uit;
  - bij crew een aantal per regel, nooit meer dan 100, en een naam alleen als de functie die geeft;
  - versturen stuurt één aanroep met alle ontvangers;
  - de projectleider ziet geen leveranciers;
  - zoeken en "kan op alle dagen" bij 100 mensen.
- [x] Bouw het paneel. De tests slagen.
- [x] Bekijk het in de browser op laptop en telefoon, na 0104 in het project.

### Stap U.5: Het antwoord van de zzp'er

**Bestanden:**
- Wijzigen: `src/modules/inquiries/pages/InquiryLinkPage.tsx` (D4), `MyInquiriesPage.tsx` (F7) en `MyInquiryPage.tsx` (F8), zodat ze het nieuwe model lezen via `get-ask-by-token` en `answer-ask`.
- Maken: `src/modules/asks/components/AnswerShifts.tsx` en `components/AnswerTerms.tsx` (op `TermsForm` uit F6).
- Wijzigen: `availability.hold.body` in TEKSTEN-APP-M3 (F5). Die zegt nu dat een ja hooguit zo lang geldt; in het nieuwe model geldt hij precies zo lang. Pas aan als D4 en F8 live gaan, niet eerder, want tot dan klopt de oude tekst.
- Tests: in `src/modules/asks/answer.test.tsx`.
- Gebouwd (27-12): in `src/modules/inquiries/askAnswer.ts`, `components/askAnswer/` en `askAnswer.test.tsx`, via de bestaande functies, met migratie 0105 (ARCHITECTUUR 3.135).

- [x] Schrijf eerst de tests:
  - per regel ja, nee of andere tijden;
  - zonder Mijn voorwaarden eerst invullen, dan pas ja;
  - de voorwaarden gaan mee en zijn aan te passen;
  - "Je houdt deze shifts vast tot en met {date}";
  - na een vervallen ja staat de regel weer open.
- [x] Bouw het. De tests slagen. Bekijk het via de link en in de app.

### Stap U.6: De leverancier

**Bestanden:**
- Wijzigen: `src/modules/crew/` (J11, J12, J13), met de voorkeursnamen, een teruggestuurde naam en de beschikbaarheid bij het kiezen.
- Wijzigen: J10 (de knop Mijn crew zichtbaar), en F9: bij een opdrachtgever die leverancier is het blok In de crew van {orgName} met de schakelaar om te delen (`crewAsk.share.*`, J13 open punt 1). F9 krijgt dat in het paginadocument bij de bestandenlijst van U.6.
- Tests: de bestaande tests van crew, bijgewerkt.
- Gebouwd (27-12): met migratie 0106 (lezen) en de functies van U.2 en U.3 (schrijven). `PreferredSlot`, `ConfirmPreferredDialog` en `CrewVisibleSwitch` in crew, `CrewShareBlock` in network (ARCHITECTUUR 3.135).

- [x] Schrijf eerst de tests:
  - een voorkeursnaam bevestigen of een ander kiezen;
  - niet te leveren;
  - zichtbaar aan en uit;
  - een zzp'er in de crew die niet instemde, staat bij het bedrijf als aantal.
- [x] Bouw het. De tests slagen. Bekijk het als leverancier.

### Stap U.7: Inplannen met akkoord

**Bestanden:**
- Wijzigen: `src/modules/projects/pages/ProjectTeamTab.tsx`, `components/team/SlotRow.tsx` en `TeamOverview.tsx`.
- Maken: `src/modules/asks/approve.ts`, `components/ApprovePlace.tsx`, `OthersYes.tsx`, `ApproveBar.tsx` en `ReturnCrewDialog.tsx`, en migratie 0107 met `project_provisional`.
- Tests: `src/modules/projects/team.test.tsx` en `people.test.tsx`.

- [x] Schrijf eerst de tests:
  - per plek wie voorlopig staat, met zijn voorwaarden en "Nog {count} dagen om akkoord te geven";
  - wie nog meer ja zei;
  - akkoord per plek en voor een keuze;
  - wie niet gekozen is krijgt "Dit keer niet";
  - een vervallen ja geeft een melding;
  - namen van een leverancier staan er zonder akkoord, met Terugsturen;
  - de projectleider ziet "Wacht op akkoord van de planner".
- [x] Bouw het. De tests slagen. Bekijk het in de browser.

### Stap U.8: Het oude weg en de hoofdflows

**Bestanden:**
- Maken: een migratie die de uitvraag zonder project weghaalt: meer projecten tegelijk, de uitvraag per periode en Kan ik deels, met hun functies. De tabellen blijven.
- Weg: wat alleen de oude uitvraag gebruikt: `save_inquiry_draft`, de pagina's E14 en E15, `CrewRequestPanel.tsx` en de oude componenten in `src/modules/inquiries`. Plek intrekken bij crew blijft (`withdraw-crew-slot`). Het intrekken van een hele crewaanvraag gaat weg, want Sluiten doet dat.
- Wijzigen: `e2e/hoofdflow.spec.ts`, `e2e/planning.spec.ts`, `e2e/keten.spec.ts`, `e2e/support/flow.ts` en `supabase/admin/e2e-opruimen.sql`.

- [x] Run eerst in het project een telling van uitvragen zonder project. Gedaan op 27-12: 2 concepten zonder project, zonder antwoorden, en 1 ingetrokken crewaanvraag zonder uitvraag met 8 plekken. Niets dat loopt.
- [x] U.8a, de app en de teksten: E14, E15 en de oude onderdelen weg, de gemailde adressen sturen door naar Uitvragen van het project, E13 zonder eigen knop, F7 alleen de nieuwe uitvraag, Uitvraag maken weg onder +, 261 oude teksten weg (ARCHITECTUUR 3.137).
- [ ] U.8b de oude edge functions, U.8c de migratie, U.8d de e2e-tests en de documenten.
- [ ] Vraag Pascal om akkoord, en zet dan de migratie van U.8 (0106 of hoger, 0104 is van U.4) in het project.
- [ ] Werk de e2e-tests bij. Run `npm run e2e`: alle drie slagen.
- [ ] Run `npm run check` en `npm run db:test`: alles slaagt. Werk STAND, BOUWPLAN en ACTIES-PASCAL bij.
