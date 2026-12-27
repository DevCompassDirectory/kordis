# Een uitvraag waar je aan blijft werken, en Inplannen als kiezen uit wie kan: bouwplan

> **Voor wie dit uitvoert:** werk stap voor stap volgens CLAUDE.md. Elke stap U.9a tot en met U.9f begint met lezen en een bestandenlijst voor het akkoord van Pascal, dan bouwen met eerst de test, dan de controle van de stap. Pas na zijn akkoord naar de volgende stap. De vakjes (`- [ ]`) houden de voortgang bij.

**Doel:** een verstuurde uitvraag blijft werkbaar (mensen en plekken erbij, iemands deel aanpassen of verwijderen, bericht en datum wijzigen), een plek is open tot er iemand op staat, en Inplannen toont per plek iedereen die kan, ook de namen van een leverancier, waaruit de planner kiest en de rest laat weten.

**Opbouw:** verder op de uitvraag van U.2 tot en met U.7 (manier 1 van het ontwerp). De telling van open en gevraagd verandert in de database. Een crew-plek houdt zijn regel in `shift_assignments`, maar telt pas als bezet als de planner hem koos. Nieuwe functies voor het aanpassen van een verstuurde uitvraag, elk achter een edge function. Bovenop komen Uitvragen en Inplannen opnieuw.

**Techniek:** PostgreSQL in Supabase met de controles van `npm run db:test`, edge functions in Deno met de gedeelde code in `supabase/functions/_shared`, React met TanStack Query, tests met vitest.

**Ontwerp:** `docs/superpowers/specs/2026-12-27-uitvragen-werkbaar-design.md`. Lees het naast dit plan. Waar het iets anders zegt dan `2026-12-27-uitvragen-design.md`, geldt het nieuwe.

## Wat overal geldt

- Alles uit "Wat overal geldt" van `2026-12-27-uitvragen.md` geldt hier ook: teksten als sleutel uit de TEKSTEN-documenten en `pull`, geen prijs of uitkomst in melding of mail, beveiliging per rij, routes die niet veranderen, de grenzen van 500 en 100, de vormgeving.
- Migratie 0108 is van U.9b. Nieuwe migraties in deze stappen nummeren door; U.8 krijgt het eerste nummer daarna.
- Een migratie die alleen toevoegt of een functie verandert, gaat naar het project na "Ja, zet erin" van Pascal, zoals tot nu toe.
- Elke stap eindigt met `npm run check` op exit 0, en `npm run db:test` waar de database veranderde; de tegenproef geeft 209 fout plus het aantal nieuwe tegenproeven van de stap.

## Waar je extra op let

1. **Twee planners kiezen dezelfde open plek.** De tweede krijgt "Deze plek is al bezet" en er komt niemand dubbel op. Test in U.9b.
2. **Een shift die je uit iemands deel haalt terwijl hij er al ja op zei.** Zijn antwoord op die shift vervalt, zijn andere antwoorden blijven, zijn vastgehouden shift is weer vrij. Test in U.9b.
3. **Iemand verwijderen die al een klus heeft op het project.** De klus blijft; alleen wat geen klus is, gaat weg. Test in U.9b.
4. **Een naam van een leverancier terwijl de plek al vol is.** Hij staat onder Kan, niet op de plek, en de plek raakt niet te vol. Test in U.9b en U.9e.
5. **Een lijst Kan met veel mensen.** Vanaf 10 klapt hij in met Toon alle {count}, en openklappen laat de pagina niet verspringen. Test in U.9e.

---

### Stap U.9a: Een proefpagina om te bekijken

**Bestanden:**
- Maken: een losse HTML-pagina in de scratchpad met Uitvragen na het versturen (Wat er binnenkwam met Mensen erbij vragen, Plekken erbij, Bericht en datum wijzigen, Sluiten; per ontvanger Aanpassen, Verwijderen, Herinneren; Open plekken met "al gevraagd aan {n}") en Inplannen per dag (de plekken, Kan met zzp'ers en namen van een leverancier, de balk Akkoord geven, Laten weten, de regel bovenaan).

- [ ] Maak de pagina in de vormgeving van D.3 tot en met D.7, met de gegevens van brug winter wonderland als voorbeeld.
- [ ] Laat hem zien. Wat Pascal verandert, gaat terug in het ontwerp en in J16 en J02.

**Controle:** Pascal heeft de pagina gezien en zegt ja of wat anders moet.

### Stap U.9b: De database

**Bestanden:**
- Maken: `supabase/migrations/0108_ask_workable.sql`.
- Wijzigen: `supabase/tests/test.sql` (N785 en verder), `supabase/tests/mutation.sql`, `docs/KORDIS-DATABASE.md` (16.9).

**Interfaces (voor de stappen erna):**
- `shift_assignments.chosen_at timestamptz`: een crew-plek is bezet als `chosen_at` gezet is. Bestaande crew-plekken met een naam krijgen `chosen_at = created_at`; zonder naam blijft hij leeg.
- `project_planning`: `people` geeft alleen wie bezet is; per shift en rol `asked` (hoeveel ontvangers en leveranciers in een lopende uitvraag) in plaats van `inquired`, en `open` = nodig min bezet.
- `project_provisional`: elke ja zonder uitkomst en elke naam van een leverancier die niet gekozen is, met `kind` (`yes` of `crew`), bij crew `slotId` en `supplierName`, zonder volgorde-regel.
- `assign_inquiry_shifts_as` stuurt niet meer vanzelf Dit keer niet aan de rest van een volle regel.
- `choose_crew_name_as(actor, slot)` zet een naam op de plek (`chosen_at`), weigert met `full` als er geen open plek is.
- Een naam Dit keer niet geven is `withdraw-crew-slot`, zoals Plek intrekken (gebouwd: geen eigen functie nodig). Bij een leverancier het aantal lager zetten ook, per open plek; hoger is `add-crew-slots`.
- `update_ask_recipient_as(actor, recipient, items[])`, `remove_ask_recipient_as(actor, recipient)`, `add_ask_recipients_as(actor, inquiry, people, tokens)`, `add_ask_places_as(actor, inquiry, items, per_recipient)`, `update_ask_message_as(actor, inquiry, message, feedback_by)`: elk geeft `code` en wat de mail nodig heeft.

- [ ] Schrijf eerst de controles:
  - open telt alleen wie bezet is; een gevraagde plek is open; een plek die de leverancier niet kan leveren telt niet meer als gevraagd;
  - een naam van een leverancier is niet bezet tot hij gekozen is; kiezen op een volle regel geeft `full`; twee keer kiezen geeft geen dubbele;
  - akkoord laat de andere ja's op een volle regel staan;
  - aanpassen: een shift eruit laat het antwoord daarop vervallen en de andere staan; een shift erbij vraagt alleen die; een shift met een klus kan er niet uit;
  - verwijderen: antwoorden vervallen, vastgehouden shifts vrij, een klus blijft; bij een leverancier blijven gekozen namen staan en vervallen lege plekken;
  - een projectleider past alleen zijn eigen uitvraag aan en nooit bij een leverancier;
  - de projectleider leest in `project_provisional` geen voorwaarden en geen prijs.
- [ ] Bouw 0108. De controles slagen, de tegenproef vangt elke nieuwe controle.

**Controle:** `npm run db:test` alles goed; `-- --mutation` 209 plus het aantal nieuwe tegenproeven.

### Stap U.9c: Functies, mails en teksten

**Bestanden:**
- Maken: edge functions `update-ask-recipient`, `remove-ask-recipient`, `add-ask-recipients`, `add-ask-places`, `update-ask-message`, `choose-crew-name`, elk met `handle.ts` en een test.
- Wijzigen: `supabase/functions/_shared` (de mails), `docs/claude/KORDIS-TEKSTEN-MAILS.md`, `CLAUDE.md` (de lijst van functies).

- De teksten van de app (`docs/claude/KORDIS-TEKSTEN-APP-MPA.md`, `ask.*`) komen in U.9d en U.9e, bij de schermen die ze gebruiken (gebouwd: zo staat er geen sleutel die nog niets toont).
- [ ] Schrijf eerst de tests per functie: de juiste aanroep van de database, en welke mail naar wie gaat:
  - aangepast met een shift erbij of meer plekken bij een leverancier: mail met link; anders alleen melding;
  - verwijderd: mail en melding;
  - bericht of datum gewijzigd: alleen een melding aan wie nog niet antwoordde;
  - Dit keer niet bij een naam: melding en mail aan de leverancier, niet aan zijn crewlid.
- [ ] Bouw ze. Zet de teksten eerst in de documenten en `pull` ze.

**Controle:** `npm run check` op exit 0.

### Stap U.9d: Uitvragen

**Bestanden:**
- Wijzigen: `src/modules/projects/pages/ProjectAskTab.tsx`, `src/modules/asks/asks.ts`, `src/modules/asks/components/AskSent.tsx`, `AskPanel.tsx`.
- Maken: `src/modules/asks/components/EditRecipientDialog.tsx`, `EditMessageDialog.tsx`, `RemoveRecipientDialog.tsx`.
- Tests: `src/modules/projects/team.test.tsx` of een nieuw `src/modules/asks/askSent.test.tsx`.

- [ ] Schrijf eerst de tests:
  - Open plekken toont een gevraagde plek met "al gevraagd aan {n}", en een plek die niet te leveren is;
  - Mensen erbij vragen opent het paneel met de plekken van die uitvraag en wie al gevraagd is uitgezet;
  - Aanpassen bij een zzp'er zet shifts aan en uit en roept `update-ask-recipient` aan;
  - Verwijderen vraagt eerst bevestiging en roept `remove-ask-recipient` aan;
  - Bericht en datum wijzigen;
  - Opnieuw uitvragen in Wat op je wacht opent het paneel met die plek gekozen;
  - een projectleider ziet de knoppen alleen bij zijn eigen uitvraag en niet bij een leverancier.
- [ ] Bouw het. De tests slagen. Bekijk het in de browser.

**Controle:** `npm run check` op exit 0, en in de browser op brug winter wonderland: de plekken die Meers niet kan leveren zijn weer uit te vragen.

### Stap U.9e: Inplannen

**Bestanden:**
- Wijzigen: `src/modules/asks/approve.ts` (`placeAnswers` en de volgorde weg; Kan per shift en rol), `components/ApprovePlace.tsx` wordt de regel in Kan, `OthersYes.tsx` weg, `ApproveBar.tsx`, `ReturnCrewDialog.tsx` weg; `src/modules/projects/components/team/DayView.tsx`, `SlotRow.tsx` (Terugsturen weg), `TeamOverview.tsx`, `src/modules/projects/pages/ProjectTeamTab.tsx`, `src/modules/projects/team.ts`.
- Maken: `src/modules/asks/components/LetKnowDialog.tsx`.
- Tests: `src/modules/projects/team.test.tsx`, `src/modules/asks/approve.test.ts`.

- [x] Schrijf eerst de tests:
  - per shift en rol de plekken en daaronder Kan met de ja's en de namen van een leverancier, niemand vanzelf op de plek;
  - kiezen kan niet voor meer mensen dan er open plekken zijn;
  - Akkoord geven per zzp'er via `assign-inquiry`, per naam via `choose-crew-name`; een fout houdt de rest niet tegen;
  - Laten weten staat bij een volle regel met nog mensen in Kan, en in Wat op je wacht; het venster noemt wie het krijgt en laat iemand uitzetten;
  - Dit keer niet per persoon in het menu van zijn regel;
  - de regel bovenaan en het overzicht tellen eerlijk; "Alle plekken zijn bezet" alleen als het zo is;
  - de projectleider ziet Kan zonder voorwaarden en zonder vakjes;
  - Kan vanaf 10 ingeklapt met Toon alle {count}.
- [x] Bouw het. De tests slagen. Bekijk het in de browser. Gebouwd met `CanList` in plaats van een herschreven `ApprovePlace`, en Dit keer niet en Laten weten in een venster (`LetKnowDialog`).

**Controle:** `npm run check` op exit 0, en in de browser op brug winter wonderland: Pascal staat onder Kan en is op een open plek te zetten.

### Stap U.9f: Documenten en in het project

**Bestanden:**
- Wijzigen: `docs/paginas/J16-uitvragen.md`, `docs/paginas/J02-team.md`, `docs/claude/KORDIS-ARCHITECTUUR.md` (3.135), `docs/claude/KORDIS-BOUWPLAN.md` (U.9a tot en met U.9f voor U.8), `docs/claude/KORDIS-STAND.md`, `docs/KORDIS-ACTIES-PASCAL.md`.

- [x] Werk de documenten bij met wat gebouwd is. J02, J16, ARCHITECTUUR 3.136, ACTIES-PASCAL 2 punt 35.
- [x] Na "Ja, zet erin": 0108 en de functies naar het project, `npm run db:types`, nalezen in het project en in de browser. Gedaan op 27-12, voor U.9e.

**Controle:** STAND zegt dat U.9 in het project staat; Pascal kijkt na.
