# Kordis

Kordis is een Nederlandse dienst voor de evenementensector waarmee een bedrijf een zzp'er inhuurt en vastlegt per project, met een dossier dat laat zien hoe de samenwerking is afgesproken. Kordis legt vast en oordeelt niet.

Pascal Meers is de enige eigenaar van Kordis. Pascal kijkt na en beslist; Claude Code bouwt. Alle documenten, alle teksten in de app en alle antwoorden zijn in het Nederlands. Code, namen van bestanden en namen in de database zijn in het Engels.

## De stand

Het skelet, de registers en het schema in Supabase staan (stap F.1 tot en met F.3). Alle voorbereiding staat in `docs/`. We bouwen de stappen uit `docs/claude/KORDIS-BOUWPLAN.md` in volgorde. Waar we zijn, staat in `docs/claude/KORDIS-STAND.md`.

## Hoe we werken

1. Een stap uit het BOUWPLAN tegelijk, in de volgorde van het BOUWPLAN.
2. Voor elke stap eerst lezen: de stap zelf, de paginadocumenten die hij noemt, de teksten van die pagina's, en wat er in de code en de database al is.
3. Dan de lijst van bestanden die gemaakt of gewijzigd worden. Pascal geeft akkoord.
4. Dan bouwen, in kleine components.
5. Dan de controle van de stap uit het BOUWPLAN draaien en laten zien wat de uitkomst is.
6. Pas als de stap werkt en Pascal hem heeft nagekeken, door naar de volgende.

Bestaande functionaliteit blijft werken. Is een grote wijziging echt nodig, dan eerst bespreken.

Geen nieuwe beslissingen als het document er al een heeft. Staat iets nergens, neem dan de eenvoudigste keuze die bij de documenten past, zeg welke, en schrijf hem in `docs/claude/KORDIS-ARCHITECTUUR.md`. Vraag alleen iets als het geld kost of moeilijk terug te draaien is.

Geen schattingen van tijd.

## Welke documenten gelden

Lees bij de start van een sessie `docs/claude/KORDIS-STAND.md`. Die zegt wat af is en wat de volgende stap is. Werk hem bij als een stap af is.

| Vraag | Document |
|---|---|
| Wat is de volgende stap en hoe controleren we hem | `docs/claude/KORDIS-BOUWPLAN.md` |
| Besluiten over de bouw | `docs/claude/KORDIS-ARCHITECTUUR.md` |
| Welke bouwstenen, welke mappen | `docs/claude/KORDIS-COMPONENTS.md` |
| Tabellen, functies, beveiliging | `docs/KORDIS-DATABASE.md`, met de geteste SQL in `docs/sql/` (lees daar eerst `LEESMIJ.md`) |
| Wat er op een pagina staat | `docs/paginas/` |
| Elke zichtbare tekst | `docs/claude/KORDIS-TEKSTEN-*.md` |
| Hoe het eruitziet | `docs/KORDIS-DESIGN.html` en `docs/claude/KORDIS-DESIGN-SITE.md` |
| Hoe een dossier werkt | `docs/KORDIS-DOSSIER.md` |
| Alle pagina's en de flows | `docs/claude/KORDIS-PAGINALIJST.md` en `docs/claude/KORDIS-FLOWS.md` |
| Wat Pascal zelf nog moet doen | `docs/KORDIS-ACTIES-PASCAL.md`. Werk het bij als er iets bij komt of af is |

Bij tegenspraak geldt ARCHITECTUUR voor de onderwerpen die daarin staan. Daarna het nieuwste document. Zeg het als twee documenten elkaar tegenspreken, en los het op in het document.

Voor vorm en werking van een pagina gaan de proef (`docs/ontwerp/proef/`) en de woorden van Pascal voor een ouder besluit. Zo'n besluit noem ik en vervang ik in het document voor het bouwen. Bij een stap die gedrag raakt, staat in de lijst voor Pascal het verhaal in een paar regels: wie doet wat, wat ziet de ander, en wie krijgt wanneer een mail of melding.

`docs/archief/` bevat oude versies. Die gelden niet en hoef je niet te lezen.

De documenten in dit repo zijn vanaf nu de bron. De kopie in het project op claude.ai wordt niet meer bijgewerkt.

## Wat vaststaat

- Een repo, een app, een domein.
- TypeScript, React, Vite, React Router als framework zonder server (`ssr: false`, met `prerender` voor de publieke pagina's). TanStack Query, react-hook-form met zod, i18next, Tailwind met de tokens uit DESIGN.
- Supabase, een project in Frankfurt, voor database, inloggen, bestanden en functies.
- Geen Docker. Het schema komt alleen uit `supabase/migrations/` en gaat met de CLI naar het project. Functies gaan erheen met `supabase functions deploy --use-api`. Werkt een opdracht van de CLI niet zonder Docker, zeg dat dan en geef de SQL om in Supabase te draaien.
- Routes staan in een register, `src/core/routing/paths.ts`. Een route van een linkpagina verandert nooit meer nadat er een mail mee is verstuurd.
- Geen zichtbare tekst in een component. Elke tekst is een sleutel uit de TEKSTEN-documenten.
- Geld in centen, een dag zonder tijd, een moment met tijdzone.
- Elke overgang van een status loopt via een functie in de database of een edge function, nooit via een losse update uit de browser.
- De lagen: `core/ui`, dan `core/patterns`, dan `modules/*`. `site/` gebruikt `core`, nooit een module. Een module gebruikt nooit een andere module van binnenuit. Dit staat vanaf de eerste dag in eslint.
- Elke tabel heeft beveiliging per rij. Een tabel zonder is een fout.

## Woorden die we niet gebruiken

In geen enkele zichtbare tekst: goedgekeurd, afgekeurd, gecertificeerd, gegarandeerd, risicovrij, veilig, illegaal, schijnzelfstandig, conform de Belastingdienst. Veilig is verboden als bewering over Kordis of een samenwerking; als naam van een ding, zoals veiligheidsregels of een Veiligheidsinstructie, mag het.

We schrijven je en jij. Geen gedachtestreepjes. Geen suggestie voor een prijs. Geen datum voor een module die nog niet gebouwd is. In een melding of een mail staat nooit een uitkomst of een prijs.

Groen en oranje alleen bij de uitkomst van een dossier.

## Geheimen

Geen sleutel, wachtwoord of token in het repo, ook niet in een voorbeeld. `.env.example` noemt alleen de namen. De sleutel met alle rechten van Supabase komt nooit in code die in de browser draait.

## Opdrachten

Node 26.15.1 (`.nvmrc`). Alle versies staan vast in `package.json`, zie ARCHITECTUUR 3.11.

| Opdracht | Wat |
|---|---|
| `npm run dev` | de app op de laptop, met herladen. Op `/_dev/ui` staan de primitives, in licht en donker. Op `/_dev/paginas` staan alle pagina's per groep met hun stand (`src/dev/PagesPage.tsx`); werk de stand bij in de stap die een pagina afmaakt |
| `npm run check` | alles wat een stap moet doorstaan: typen, eslint, de teksten, de tests en bouwen. Vanaf V.16 ook de controle op de juridische versies, vanaf V.18 de controle na het bouwen (`check:build`): titels, `noindex`, de lijst en de feed |
| `npm run texts` | vergelijkt de json-bestanden van de teksten met de TEKSTEN-documenten |
| `node scripts/texts.mjs pull <voorvoegsel>...` | zet de sleutels van een stap uit de documenten over, bijvoorbeeld `pull auth` |
| `npm run build` | bouwt naar `build/client`, met de vooraf gebouwde pagina's en `__spa-fallback.html` |
| `npm run preview` | toont `build/client` op poort 4173, zoals de host het doet |
| `npm run db:test` | bouwt een lege lokale PostgreSQL op uit `supabase/migrations/` en draait de 1172 controles. Met `-- --mutation` de tegenproef, die 298 fouten moet geven |
| `npm run db:types` | schrijft `src/core/data/database.types.ts` uit het project. Na elke migratie |
| `npm run e2e` | de hoofdflow (2.19) en die van Planning (P.22) als test in Playwright, met de app op de laptop tegen het project. Vraagt `SUPABASE_SECRET_KEY` in `.env.local`. Eerst een keer `npm run e2e:install`. Opruimen met `supabase/admin/e2e-opruimen.sql` |
| `npx supabase db push --remote --dry-run` | laat zien welke migraties naar het project gaan. Daarna `--yes` in plaats van `--dry-run` |
| `npx supabase functions deploy <naam> --use-api --remote=<ref> --yes` | zet een functie in het project. `submit-contact`, `subscribe-newsletter`, `confirm-newsletter`, `unsubscribe-newsletter`, `track-visit`, `report-error`, `auth-email`, `register-account`, `invite-pilot`, `accept-org-invite`, `get-intro-by-token`, `accept-connection`, `get-job-by-token`, `respond-to-booking`, `get-signing-by-token`, `submit-signature`, `get-inquiry-by-token` `save-post`, `process-account-deletions`, `send-reminders`, `ical-feed` en `fetch-calendars` met `--no-verify-jwt`. `invite-member`, `invite-connection`, `verify-registration`, `update-registration`, `enable-hiring`, `propose-terms`, `respond-to-terms`, `end-standing-agreement`, `send-booking-invite`, `remind-booking`, `cancel-booking`, `post-booking-message`, `evaluate-dossier`, `withdraw-dossier`, `lock-dossier`, `request-agreement-signature`, `withdraw-agreement`, `remind-signature`, `request-signature`, `remind-country-item`, `answer-report`, `send-inquiry`, `respond-to-inquiry`, `assign-inquiry`, `close-inquiry`, `remind-inquiry`, `create-sub-booking`, `save-shift`, `copy-shifts`, `change-schedule`, `plan-member`, `clear-assignment`, `confirm-planning`, `set-assignment-role`, `add-booking-shifts`, `answer-shifts`, `export-dossier`, `export-my-data`, `request-account-deletion`, `create-calendar-feed`, `invite-crew-supplier`, `remind-crew-supplier`, `accept-crew-supplier`, `end-crew-supplier`, `propose-crew-agreement`, `respond-to-crew-agreement`, `end-crew-agreement`, `request-crew`, `withdraw-crew-slot`, `withdraw-crew-request`, `set-crew-role-link`, `assign-crew-member`, `unassign-crew-slot`, `decline-crew-slots`, `decline-crew-request`, `respond-to-crew-shift-change`, `add-crew-member`, `set-crew-member-roles`, `remove-crew-member`, `start-conversation`, `post-conversation-message`, `submit-review`, `save-calendar-source`, `send-ask`, `return-crew-name`, `set-crew-visible`, `set-crew-share`, `update-ask-recipient`, `remove-ask-recipient`, `add-ask-recipients`, `add-ask-places`, `update-ask-message`, `choose-crew-name`, `decide-replacement`, `decide-ask-terms` en `delete-project` zonder |
| `VITE_SUPABASE_URL=... node scripts/test-submit-contact.mjs` | de controle van V.9 op het project: de elfde poging binnen een uur wordt geweigerd. Daarna kan dat adres een uur niet aanmelden |
| `node scripts/og-image.mjs` | tekent `src/site/assets/og.png`, het plaatje bij een gedeelde link, uit de teksten en het teken. Opnieuw als de regel uit de voet of de kleuren veranderen |
| `node scripts/seed-dossier.mjs write` | maakt de migraties met de checklist en de voorbeeldrollen uit DOSSIER, en met de sjablonen uit `docs/sjablonen/`. `check` vergelijkt ze |
| `node scripts/invite-pilot.mjs naam@bedrijf.nl` | nodigt een pilotbedrijf uit en toont de link. Vraagt de secret key van Supabase, zonder hem te tonen |
| `npx supabase ...` | de CLI 3.7.0. Voor het project altijd `--remote`, en `--yes` bij een wijziging |
