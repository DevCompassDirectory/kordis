# KORDIS-ARCHITECTUUR: de controle voor de bouw

**Versie:** 1.0 | **Datum:** 19-12-2026 | **Status:** besluiten voor de bouw

Dit document is de uitkomst van een laatste ronde langs alle documenten, met een vraag: wat heeft de bouw nog nodig dat nergens staat? Wat ontbrak, is hier besloten, zodat het bij het bouwen geen vraag meer is. Hoofdstuk 6 heeft de korte lijst van wat alleen Pascal kan doen.

**Hoe dit te gebruiken.** Bij tegenspraak met een ouder document geldt dit document voor de onderwerpen die hier staan. Pascal hoeft niets te beslissen: wat hier staat, voeren we uit. Wie het ergens niet mee eens is, zegt het, en dan passen we dit document aan.

---

## 1. Wat we hebben nagelopen

| Wat | Hoe |
|---|---|
| De volgorde van het BOUWPLAN tegen wat elke stap nodig heeft | stap voor stap |
| COMPONENTS tegen de keuze voor React Router als framework | de mappen en de registers |
| DATABASE op wat de pagina's moeten lezen en wat de functies nodig hebben | gezocht op lijsten, tellingen, begrenzing, mail, tijd en akkoorden |
| De functies uit DATABASE 12 tegen het BOUWPLAN | naam voor naam, voor Site en Account |
| De teksten tegen de pagina's | bij het schrijven, per fase |

De database met de aanvulling uit hoofdstuk 4 is opnieuw opgebouwd en getest: 206 controles, 206 goed. Er zijn nu 64 tabellen, geen zonder beveiliging.

---

## 2. Wat er ontbrak

Negen gaten. Elk is hieronder gedicht.

| Nr | Gat | Waar gedicht |
|---|---|---|
| 1 | Geen leesfuncties voor de lijsten. De tab Mensen, het Startpunt, Mijn klussen en de overzichten moeten per persoon een stand tonen. De database had daar geen enkele query voor, en de telling van ontbrekende certificaten is voor de browser afgesloten | hoofdstuk 5 |
| 2 | Een account maken liep vast. Het ontwerp zei: eerst aanmelden bij Supabase, dan de functie. Maar zonder bevestigd e-mailadres is er geen sessie om de functie mee aan te roepen, en via een link moet het juist zonder bevestiging | 3.4 |
| 3 | Begrenzen per afzender stond in de tekst, maar er was geen plek om pogingen te tellen | hoofdstuk 4 |
| 4 | Geen overzicht van verstuurde mails. Hooguit een herinnering per dag, opnieuw proberen na een fout en de vraag van een gebruiker of een mail is verstuurd, waren niet te beantwoorden | hoofdstuk 4 |
| 5 | De dag van vandaag was die in UTC. Een termijn die om middernacht afloopt, liep in de zomer twee uur te laat af | hoofdstuk 4 |
| 6 | COMPONENTS ging uit van een eigen router. Het BOUWPLAN kiest React Router als framework. De mappen en twee bestandsnamen botsten | 3.1 |
| 7 | De versie van een juridische tekst moet aan de kant van de server bekend zijn. Er stond niet waar | 3.6 |
| 8 | De gedeelde code van de functies stond gepland in M0, terwijl het contactformulier van de site hem eerder nodig heeft | 3.5 en het BOUWPLAN |
| 9 | Geen manier om tot M4 een pilotbedrijf uit te nodigen of een instelling te wijzigen | 3.9 |

Verder is een keuze genomen die open stond: de kleur van Compleet en Wacht op (3.3).

---

## 3. Besluiten voor de bouw

### 3.1 Project en routes

| Onderwerp | Besluit |
|---|---|
| React Router | als framework, zonder server. De map van de app is `src/`. De versie: de nieuwste stabiele op de dag van stap F.1, vastgezet in `package.json` |
| Bestanden van het framework | `src/root.tsx` en `src/routes.ts`. `src/app/router.tsx` uit COMPONENTS vervalt |
| Het register van routes | heet `src/core/routing/paths.ts`, niet `routes.ts`, om verwarring met het bestand van het framework te voorkomen |
| Vooraf gebouwd | alle pagina's van groep A en B, met de artikelen en de berichten. De rest laadt in de browser |
| Publieke pagina's | gebruiken bij het bouwen niets van de browser. Licht of donker wordt gezet door een klein script bovenaan de pagina, zodat er geen flits is |
| Pakketten | zo weinig mogelijk. Iconen: lucide-react. Datums en bedragen: wat de browser zelf kan, zonder pakket. Markdown: bij het bouwen omgezet, met de kop als gegevens |
| Tijdzone in de browser | de tijdzone van de gebruiker voor een moment. Een dag is een dag en verschuift nooit |
| Controle bij elke push | GitHub draait `npm run check` |

### 3.2 Teksten

| Onderwerp | Besluit |
|---|---|
| Vertaalbestanden | `src/core/i18n/locales/nl/<naamruimte>.json`, een bestand per naamruimte uit de TEKSTEN-documenten |
| Laden | de teksten van de site zitten in de bundel, zodat ze bij het vooraf bouwen bekend zijn. De teksten van de app laden per deel |
| Van document naar bestand | bij elke stap zetten wij de sleutels van die stap uit het TEKSTEN-document over. Het document blijft de bron |
| Een onbekende sleutel | is een fout bij `npm run check` |

### 3.3 Uiterlijk

| Onderwerp | Besluit |
|---|---|
| Tokens | een bestand, `src/index.css`. De waarden van het goedgekeurde voorbeeld van Home, aangevuld met wat DESIGN voor de app heeft |
| Letter | Public Sans, rechte variabele letter, van onze eigen server, voor de site en de app (sinds O.3, 29-12, 3.146; eerder Instrument Sans). De licentie (SIL OFL 1.1) staat in `public/licenties/public-sans-OFL.txt` |
| Groen en oranje | alleen bij de uitkomst van een dossier. Compleet is gevuld in de merkkleur, Jij: afronden heeft een rand in de merkkleur, Wacht op is neutraal. Het voorbeeld in de opening van Home wordt daarop aangepast bij stap V.4 |
| Breekpunten | 700, 960 en 1100 pixels (sinds O.3, 29-12, 3.146; eerder 560, 820 en 980): onder 700 is het een telefoon, onder 960 wordt de zijbalk een paneel, onder 1100 worden vier cijfers twee |

### 3.4 Accounts en inloggen

| Onderwerp | Besluit |
|---|---|
| Zelf aanmelden bij Supabase | staat uit. Een account ontstaat alleen via een functie |
| `register-account` | maakt de gebruiker, het profiel, de onderneming, het lidmaatschap, het recht en de akkoorden in een keer. Lukt een deel niet, dan is er niets gemaakt |
| Via een link (klus, kennismaking, collega) | de functie maakt de gebruiker als bevestigd. Daarna logt de pagina in met het wachtwoord dat net is gekozen |
| Een pilotbedrijf, en later vrij registreren | de gebruiker is nog niet bevestigd. Wij sturen de bevestigingsmail zelf |
| Wachtwoord herstellen en e-mailadres wijzigen | via Supabase, met onze eigen teksten en onze eigen maildienst |
| Wachtwoord | minstens twaalf tekens |
| Voor welke onderneming je werkt | onthouden in de browser. De beveiliging hangt daar niet van af: die kijkt naar het lidmaatschap |

Dit wijkt af van DATABASE 12, waar staat dat `register-account` na het aanmelden wordt aangeroepen. De tabellen veranderen niet. Stap 0.4 en 0.5 bewijzen deze opzet.

### 3.5 Functies

| Onderwerp | Besluit |
|---|---|
| Gedeelde code | `supabase/functions/_shared/`: de client, de sessie lezen, het recht controleren, tokens, begrenzen, mail, foutcodes. De basis wordt gebouwd bij het contactformulier van de site, niet pas in M0 |
| Invoer | elke functie controleert zijn invoer met een schema |
| Antwoord | bij succes de gegevens. Bij een fout een code uit de lijst hieronder, nooit een tekst |
| Een token | 32 willekeurige bytes. Opgeslagen als afdruk, nooit zelf |
| Zonder sessie | alleen de functies uit DATABASE 12.2 staan open. Alle andere eisen een sessie |
| Dagelijks werk | de planner van de database roept de functie aan, met een geheim dat alleen die twee kennen |
| Geheimen | staan bij Supabase, nooit in het repo. Een voorbeeldbestand `.env.example` noemt de namen |
| Pdf | pdf-lib, in de functie. De tekst van de opdrachtbevestiging komt uit DOSSIER |

De foutcodes, die de app omzet naar een tekst:

| Code | Betekenis |
|---|---|
| `not_found` | bestaat niet, of mag niet. Altijd dezelfde code |
| `invalid_input` | een veld klopt niet, met de naam van het veld |
| `conflict` | het is intussen veranderd |
| `locked` | het ligt vast en is niet te wijzigen |
| `rate_limited` | te vaak, met het aantal minuten |
| `cannot_hire` | geen recht om iets nieuws te maken, met de reden |
| `token_expired`, `token_used`, `token_revoked`, `token_invalid`, `token_blocked` | de standen van een link |
| `wrong_account` | ingelogd als iemand anders dan voor wie de link is |
| `unavailable` | een dienst van buiten is niet bereikbaar |

### 3.6 Juridische versies

De versie van een tekst staat in de kop van het bestand in `content/juridisch/`. Dezelfde versies staan in `supabase/functions/_shared/legal.ts`. `npm run check` vergelijkt de twee en faalt als ze verschillen. De functie legt de versie vast, niet de browser.

### 3.7 Mail

| Onderwerp | Besluit |
|---|---|
| Een plek | `_shared/mail/`: een functie om te versturen, en een sjabloon per mail uit KORDIS-TEKSTEN-MAILS |
| Elke mail | komt in `mail_log`, ook als het versturen mislukt |
| Meteen | uitnodigingen, verzoeken om te tekenen, termijnen en alles naar iemand zonder account |
| Gebundeld | de rest. Een functie die elk uur loopt, stuurt per persoon een mail met wat er sinds de vorige is gebeurd |
| Herinneren | de functie kijkt in `mail_log` of er vandaag al een herinnering ging |
| Mislukt | de handeling gaat door. De mail wordt later opnieuw geprobeerd |

### 3.8 Testen

| Onderwerp | Besluit |
|---|---|
| De database | de test draait bij ons, voor elke migratie |
| Een functie | drie aanroepen op het project: als de juiste persoon, als de verkeerde, zonder sessie. Het script staat in het repo |
| De hoofdflow in de browser | aan het einde van M2, met vaste testaccounts die met een script worden opgeruimd |
| Testgegevens | elk testaccount heeft een adres dat eindigt op een eigen testdomein, zodat opruimen niets anders raakt |

### 3.9 Beheer tot MB

Ons eigen beheer komt in stap MB, direct na M0 (3.31). Tot het er is, doen we beheer met scripts in `supabase/admin/`, die Pascal in Supabase draait: een pilotbedrijf uitnodigen, een aanmelding bekijken, een instelling wijzigen, een soort certificaat toevoegen. Elk script zegt bovenaan wat het doet.

### 3.10 Kleine dingen die anders een vraag worden

| Onderwerp | Besluit |
|---|---|
| Een foto van een certificaat op een iPhone | het veld vraagt om jpg, png of pdf. De telefoon zet de foto dan zelf om. Dit testen we bij stap 1.2 |
| De naam van een bestand | nooit de naam van de gebruiker. Een willekeurige naam, in de map van de eigenaar |
| Een bestand openen | via een link die een minuut geldig is |
| Gegevens ophalen | een query is vijf minuten vers. Bij terugkeren naar het venster haalt de pagina opnieuw op |
| Meldingen voor M3 | de functies van M2 schrijven de meldingen al. De pagina en de bel komen in M3 |
| Berichten bij een klus | worden gebouwd bij stap 2.7 |
| De foutendienst | krijgt nooit een naam, een e-mailadres of de inhoud van een veld |

### 3.11 Bij stap F.1

Besloten op 19-12 bij de bouw van F.1. De versies staan zonder `^` in `package.json`, met `save-exact` in `.npmrc`. Een nieuwe versie is een bewuste wijziging.

| Pakket | Versie | Waarom deze |
|---|---|---|
| Node | 26.15.1 | de nieuwste LTS. Vastgezet in `.nvmrc` en `engines`. Vitest 5 werkt niet op Node 23 |
| react-router, @react-router/dev | 8.5.5 | de nieuwste stabiele. COMPONENTS noemde 7 |
| vite | 8.4.4 | |
| react, react-dom | 19.3.1 | |
| tailwindcss, @tailwindcss/vite | 4.3.5 | |
| supabase (de CLI, in het repo) | 3.7.0 | met `npx supabase` |
| typescript | 6.0.3 | niet 7: typescript-eslint ondersteunt TypeScript tot en met 6.0 |
| vitest 5.1.2, eslint 10.17.0, typescript-eslint 8.76.0, @fontsource-variable/instrument-sans 5.3.1 | | |

| Onderwerp | Besluit |
|---|---|
| De Supabase CLI 3 | werkt zonder vlag op een lokale database. Elke opdracht voor de database krijgt `--remote` (`db push --remote --yes`, `gen types typescript --remote`). Een wijziging aan het project vraagt `--yes`. `functions deploy --use-api` bestaat in 3.7.0 en bundelt zonder Docker |
| `npm run check` | de typen van React Router, `tsc`, eslint, Vitest en bouwen. De controle op onbekende tekstsleutels komt erbij in F.2, de controle op de juridische versies in V.16, als er juridische bestanden zijn |
| Mappen | `src/app/` blijft voor de bewakers en de schillen. Het bestand van een route is de pagina zelf, in `site/pages/` of `modules/*/pages/`. `content/` staat bovenaan het repo, niet in `src/` |
| De lagen in eslint | met `no-restricted-imports`, zonder extra pakket. Naar een andere map importeer je altijd met `~/`, nooit met `../`. Per module maakt de configuratie een regel die alleen de `index.ts` van een andere module toestaat. `site/` mag uit heel `core/` importeren (CLAUDE.md), want `SiteFrame` staat in `core/layout`. De test staat in `src/test/layers.test.ts` |
| Tokens | in `src/index.css`. Alleen onze eigen tokens: de standaardkleuren, letters, hoeken, schaduwen en breekpunten van Tailwind zijn eruit. Groen en oranje bestaan alleen als `outcome-*`. Nieuw naast DESIGN: `on-interactive` (de tekst op een primaire knop), `danger-bg`, `elevation-sm` en `elevation-md`, en de tokens voor de donkere band van de site (`ink-*`), uit het voorbeeld van Home |
| Licht en donker | zonder keuze volgt het apparaat. Een keuze staat in `localStorage` onder `kordis-theme` en zet `data-theme` op de pagina, voor de eerste weergave |
| Een build bekijken | `npm run preview` start `scripts/serve.mjs`: een vooraf gebouwde pagina als die er is, anders `__spa-fallback.html`, zoals de host het bij F.4 moet doen |
| De lijst onder een breekpunt | stapelt onder 560 pixels, niet 640 |

### 3.12 Bij stap F.2

| Onderwerp | Besluit |
|---|---|
| Sleutels | plat binnen een naamruimte. Het eerste deel van een sleutel is de naamruimte en het bestand, de rest is de sleutel in dat bestand: `status.step.draft` staat in `status.json` als `"step.draft"`. Zo kan een sleutel een tekst zijn en ook het begin van een andere (115 keer in TEKSTEN), en staat in de code precies de sleutel uit het document |
| Typen | een eigen type `TextKey`, gemaakt uit de json-bestanden in `core/i18n/resources.ts`. Een component krijgt tekst alleen via `useText()`. De typen van i18next zelf vangen een onbekende sleutel in deze vorm niet |
| Waarden | tussen enkele accolades, zoals de documenten schrijven: `{name}` |
| Meervoud | `_one` en `_other` achter de sleutel, zoals i18next dat leest. De code noemt de sleutel zonder: `t("status.step.missing", { count })`. Een tekst met `{count}` die maar een vorm heeft, krijgt zijn enkelvoud bij zijn eigen stap |
| Overzetten | `node scripts/texts.mjs pull <voorvoegsel>...` zet de sleutels uit de documenten in de json-bestanden. `npm run texts` (in `check`) faalt als een sleutel in geen document staat, als de tekst afwijkt, of als een bestand niet in `resources.ts` staat. Het document blijft de bron |
| Laden per deel | komt bij de eerste naamruimte van de app, `auth` in stap 0.4. Tot dan zit alles in de bundel |
| Tekst in een component | de eigen eslint-regel `kordis/no-visible-text` in `eslint.config.js`: tekst tussen tags, een tekst tussen accolades, en `aria-label`, `title`, `alt` en `placeholder` met tekst. eslint-plugin-react ondersteunt eslint 10 niet |
| Routes | `core/routing/paths.ts`, met `href(key, params)`. Alleen deel 1 van de paginalijst: de site die in de pilot live gaat, en C tot en met H. Een module komt erbij als hij wordt gebouwd. Groep A en B worden vooraf gebouwd, en `react-router.config.ts` leest dat uit het register. De routes van groep D liggen vast in een test |
| Namen van parameters | Engels, zoals de rest van de code: `/projecten/:id/rollen/:roleId` (de paginalijst schrijft `:rolId`). De naam staat niet in het adres |
| Enums | `core/status/enums.ts`, overgenomen uit `01_tables.sql`. Vanaf F.3 controleert een test ze tegen de typen uit Supabase |
| Statuswoorden | `core/status/labels.ts` volgt de sleutels van TEKSTEN-APP-M2A en -M2C, met het antwoord op een uitvraag erbij. De woorden voor de zzp'er bij de stand per persoon komen bij `personStep` in stap V.2. Certificaat en intake hebben een datum in de tekst en komen bij `certificateStatus` en `intakeStatus` in stap 1.1 |
| De knop bij de stand per persoon | had in TEKSTEN-APP-M2A geen sleutel. Nu `status.step.action.<stand>` en `status.step.worker.action.<stand>`, in het document bijgewerkt |
| De rol medewerker | heet in de database `employee`. De sleutel is daarom `common.role.employee`, niet `common.role.member` (in TEKSTEN-APP-M0 bijgewerkt). De rol `crew` krijgt zijn woord bij Planning. `employee` en `crew` hebben geen enkel recht uit de tabel |
| Rechten | `core/auth/permissions.ts` met `hasPermission(role, key, { isProjectLead })`. De test loopt de tabel van E00 rij voor rij na. `org.read` staat niet in E00 en volgt COMPONENTS 6.6 |

Nog open, voor de stap die het nodig heeft: in TEKSTEN-APP-M0 heeft de kolom Wat hij kan bij `common.role` geen sleutel. Die krijgt hij bij stap 0.10, Team en rollen.

### 3.13 Bij stap F.3

| Onderwerp | Besluit |
|---|---|
| Het project | `kordis`, ref `drdiccddawqszctkfmnc`, in eu-central-1 (Frankfurt), PostgreSQL 17. Gekoppeld met `supabase link --project-ref`. In hetzelfde account staan andere projecten: controleer bij een push dat het doel `kordis` is |
| Nummers van migraties | een migratie krijgt het eerstvolgende vrije nummer op het moment dat hij gemaakt wordt. `db push` weigert een migratie met een lager nummer dan een die er al staat. BOUWPLAN 4 noemt daarom de inhoud per stap, niet het nummer |
| Buckets | `0006_storage_buckets` maakt de zes buckets uit DATABASE 11. Geen is publiek, een bestand is hooguit 10 MB. Pdf, jpg en png voor `certificates`, `insurances` en `foreign`, pdf voor `documents` en `exports`, jpg en png voor `avatars` |
| De test | staat in `supabase/tests/`: `shims.sql`, `test.sql`, `mutation.sql` en `control.sql`. `npm run db:test` bouwt een lege lokale PostgreSQL op uit `supabase/migrations/` en draait de 206 controles. `npm run db:test -- --mutation` draait de tegenproef en moet 9 fouten geven. Het script neemt PostgreSQL 17, 16 of 15 van Homebrew, wat er is. Op 19-12 gedraaid op 15: 206 goed, en de tegenproef 9 fout. Het draait niet in `check`, omdat GitHub er geen PostgreSQL voor heeft |
| Na een push | de controlequery (`control.sql`) en de controle op beveiliging van Supabase. Die mag lezen via de koppeling met Supabase. Een migratie gaat alleen via de CLI, zodat hij in de geschiedenis staat |
| Meldingen van de controle op beveiliging | bekend en bedoeld: vijf tabellen met beveiliging aan en zonder policy (alleen de edge functions komen erbij, DATABASE 3.5 en 3.8); de twee kaarten `profile_cards` en `org_cards` met de rechten van de maker (DATABASE 10.8); functies met de rechten van de maker die `anon` en `authenticated` mogen aanroepen (elke functie controleert zelf wie er vraagt). Tien functies zonder vaste `search_path`, alle zonder rechten van de maker: komt in een eigen migratie als hij nodig blijkt |
| Typen | `npm run db:types` schrijft `src/core/data/database.types.ts` uit het project. Na elke migratie opnieuw. `core/status/enums.test.ts` vergelijkt `enums.ts` met de typen, in waarden en volgorde |
| `config.jsonc` | de CLI 3.7.0 maakt `supabase/config.jsonc`, geen `config.toml`. Alleen voor de CLI zelf: we gebruiken `config push` niet. Inloggen en het wachtwoord stellen we in bij stap 0.4 |
| `.env.example` | alleen de namen `VITE_SUPABASE_URL` en `VITE_SUPABASE_PUBLISHABLE_KEY`. De waarden staan in `.env.local`, dat niet in git komt |
| `docs/sql/` | blijft als archief van de voorbereiding. De bron is vanaf F.3 `supabase/migrations/` |

### 3.14 Bij stap F.4

| Onderwerp | Besluit |
|---|---|
| De host | Vercel, op het betaalde account dat er al is. `main` gaat live, elke andere tak krijgt een voorbeeld. Cloudflare viel af: daar geeft de terugval altijd `index.html`, en dat is bij ons Home |
| Instellingen | in `vercel.json`: geen framework van Vercel (de app heeft geen server), `npm ci`, de build `npm run build`, de map `build/client`. Node 26 komt uit `engines` in `package.json` |
| De terugval op de app | een rewrite van `/(.*)` naar `/__spa-fallback.html`. Een bestand dat bestaat gaat bij Vercel voor een rewrite. Een adres dat niemand kent, opent de app; die toont vanaf stap 0.3 zelf dat het adres niet bestaat |
| Headers | in `vercel.json`, voor elke pagina `nosniff`, `strict-origin-when-cross-origin`, `X-Frame-Options: DENY` en `frame-ancestors 'none'`. `/assets/*` een jaar bewaren, want die namen veranderen bij elke build. Een volledige Content-Security-Policy komt als bekend is welke diensten erbij komen (V.9, 0.3) |
| De laptop | `scripts/serve.mjs` leest de headers uit `vercel.json` en valt op dezelfde manier terug |
| Voorbeelden | Vercel zet zelf `noindex` op een voorbeeld. De Vercel Toolbar staat uit: die laadt een script, en een schone browser mag niets anders laten zien dan de cookiepagina noemt |
| Adressen | live: `https://kordis-iota.vercel.app`. Een voorbeeld: `https://kordis-git-<tak>-calexxxxxs-projects.vercel.app`, beschermd met de login van Vercel |
| Cookies | het live adres zet geen cookie. De bescherming van een voorbeeld zet `_vercel_sso_nonce` en een cookie voor de login. De toets van de site op cookies draait daarom op het live adres |
| Het domein | nog niet gekozen. Tot dan draait alles op een adres van `vercel.app` |

### 3.15 Bij stap V.1

| Onderwerp | Besluit |
|---|---|
| Testen van componenten | Testing Library met `happy-dom`: een `.test.tsx` draait in `happy-dom` met `src/test/setup.ts`, een `.test.ts` in node. `src/test/render.tsx` rendert in een router. Een test mag uit `src/test` importeren en valt buiten de regel tegen tekst |
| Wat happy-dom niet kan | Enter en Spatie op een `summary`. Dat is gedrag van de browser en is nagekeken op `/_dev/ui` in een echte browser, net als de pijltjes in een `ChoiceGroup` |
| De pagina om te bekijken | `/_dev/ui` toont elke primitive met zijn standen, met een knop voor licht en donker. Hij staat alleen in `npm run dev`: `routes.ts` laat hem weg als `NODE_ENV` `production` is, en hij staat niet in het register. De voorbeeldteksten vallen buiten de regel tegen tekst. `src/dev/` importeert alleen uit `core`, en niets importeert uit `src/dev/` |
| De focus | een vaste klasse in `core/ui/focus.ts`: 2 pixels `--focus-ring`, 2 pixels ruimte, alleen bij `:focus-visible`. Een radioknop toont hem op zijn hele keuzevlak |
| Optioneel | het woord tussen haakjes achter het label, in een lichtere kleur: "Toelichting (optioneel)". DESIGN schrijft een gedachtestreepje, dat gebruiken we niet |
| Kleuren | een destructieve knop krijgt bij hover `--danger-bg`, niet de kleur van de uitkomst Twijfel. De kaart heeft `--elevation-sm`. De glans van een skelet is de kleur uit DESIGN 4.8, als token `--color-shimmer` |
| `Button` met `href` | een adres dat met `/` begint is een `Link` van React Router, een ander adres een gewone link in hetzelfde venster. Uitgeschakeld of bezig is het altijd een knop |
| Gewone HTML | `Select` is een `select`, `group` wordt een `optgroup`. `Disclosure` is `details` met `summary`. `ChoiceGroup` is een `radiogroup`, genoemd door het label van zijn `Field` |
| `Field` | geeft het id, de beschrijving (fout, vergrendeld, hulp), ongeldig en vergrendeld via context aan het veld. Vergrendeld is `readonly` bij tekst en `disabled` bij een keuze. Een fout heeft `role="alert"` |
| `List` | vanaf 560 pixels één raster met de kolommen uit `columns`, en elke rij, de kop en een `ListGroup` zijn een `subgrid`. Zo staan de kolommen in elke rij gelijk, ook bij `auto`. Onder 560 pixels is een rij een gestapelde regel: de naam boven, de waarden op een regel met een punt ertussen, de kop weg |
| `Avatar` | de initialen van het eerste en het laatste woord. Hij is voor een schermlezer verborgen, omdat de naam er altijd naast staat |

### 3.16 Bij stap V.2

| Onderwerp | Besluit |
|---|---|
| Nieuwe teksten | de vier vaste zinnen onder een uitkomst (`dossier.outcome.sentence.*`, uit DOSSIER 4.3) en `dossier.outcome.roles` in TEKSTEN-APP-M2B. De telwoorden `common.count.2` tot en met `.9`, wie iets deed (`common.attribution.<werkwoord>` en `.ip`), de bron (`common.source`, `.link`) en een periode (`common.period`) in TEKSTEN-APP-M0. `status.deadline.response` en `.portal` in TEKSTEN-APP-M2A. De betaler en het percentage bij bemiddeling (`terms.summary.referral.payer.*`, `.unit.percent`) in TEKSTEN-APP-M1. De naamruimten `dossier`, `question` en `terms` staan nu in `resources.ts` |
| De afleiding van de stand per persoon | `personStep()` in `core/status/personStep.ts`. Concept, afgewezen en geannuleerd volgen de boeking. Een open voorstel geeft `proposal`, verstuurd zonder voorstel `invited`. Geaccepteerd: ontbreekt de intake, dan `waiting_worker`; ontbreekt een certificaat, dan alleen voor de zzp'er zelf (3.144). Daarna is een vastgelegd dossier `complete` als de afspraken getekend zijn, anders `awaiting_signature`. Een concept met uitkomst is `you_lock`, voor een projectleider `waiting_planner`. Geen dossier, een concept zonder uitkomst of een ingetrokken dossier is `you_complete`. Een tabeltest loopt alle 4.800 combinaties langs |
| De woorden voor de zzp'er | `personStepText(step, 'worker')`. `you_complete`, `you_lock` en `waiting_planner` worden samen "{orgName} werkt aan je dossier", zonder knop. `proposal` wordt "Wacht op {orgName}". `worker.proposalBack` komt bij F3, want daarvoor moet je weten wie het voorstel deed |
| `certificateStatus` | naar voren gehaald uit week 3, omdat `DeadlineRow` het nodig heeft. Dezelfde grenzen als `certificate_status()` in de SQL, en een test leest die grenzen uit `0002_functions.sql`. Verloopt een certificaat voor `startsOn`, dan telt het als ontbrekend en zegt de regel de datum |
| Datums en bedragen | `core/i18n/format.ts`, zonder pakket: een dag als dd-mm-jjjj die nooit verschuift, een moment en een tijd van 24 uur in de tijdzone van de gebruiker, een bedrag in centen als € 47,50. Een patroon met een moment neemt `timeZone` voor een test of een voorbeeld |
| Wat later komt | de knop van `PersonStepRow` is voorlopig `actionHref`, met het woord van de stand. `PageAction` en het menu komen bij 0.1. De link naar Leren in `QuestionCard` komt bij V.13. De melding bij de prijs in `TermsSummary` komt bij 1.x. Een icoon in `DeadlineRow` komt met `lucide-react` |
| `DeadlineRow` | `requiredFor` is `{ orgName, roles }`, omdat de tekst `status.certificate.requiredFor` het bedrijf noemt. Alleen verstreken krijgt de kleur van een waarschuwing. Verloopt binnenkort is `--text-secondary`, de rest `--text-muted` |
| `QuestionCard` | `Field` heeft `variant="question"`: het label van 17 pixels over de hele breedte. De vraag is zo het label van de `radiogroup`. De drie opties hebben dezelfde klasse. `readOnly` toont de vraag, het gekozen antwoord en de toelichting als tekst |
| Een gewone link | heeft `--interactive` en bij hover `--interactive-hover`, als regel in de basis van `index.css`. DESIGN had er geen. Een knop en een rij houden hun eigen kleur |
| Testwaarden | `src/core/patterns/fixtures.test-data.ts` is alleen voor tests en de typecontrole. De voorbeelden op de site krijgen hun eigen waarden in `site/examples/fixtures.ts` (COMPONENTS 7.4) |

### 3.17 Bij stap V.3

| Onderwerp | Besluit |
|---|---|
| De opbouwen van `Section` | die van DESIGN-SITE 4, want dat document is nieuwer dan COMPONENTS 7.2: `hero`, `band`, `timeline`, `halves`, `quiet`, `cards`, `roadmap`, `doors`, `person` en `statement`, met `split` en `split-reverse` uit COMPONENTS voor tekst met een voorbeeld. Elke opbouw heeft een vaste achtergrond. `sectionOrderErrors()` vindt twee blokken na elkaar met dezelfde opbouw of dezelfde gekleurde achtergrond, en elke test van een pagina draait hem vanaf V.4. Alleen de opening heeft een `h1` |
| De kop in twee tinten | bij `quiet` is de eerste zin van de titel gewoon, de rest gedempt. Zo blijft de titel een sleutel |
| De primaire actie | `site/config.ts` heeft `siteMode`. In de pilot gaat `PrimaryCta` naar Contact (A10, de pilotaanmelding), daarna naar Registreren. Op een vlak in de merkkleur heeft hij de vorm `inverse` |
| `Button` | heeft de variant `inverse`: `--on-interactive` als vulling en `--interactive` als tekst, voor een knop op een vlak in de merkkleur (DESIGN-SITE 8). Een klasse van buiten kan de kleur van een variant niet betrouwbaar overschrijven |
| De kop van de site | Voor wie is een knop met `aria-expanded` en een lijst eronder. Escape en een klik ernaast sluiten hem. Onder 980 pixels staan de links achter Menu, ook de drie van Voor wie. Het menu onthoudt op welke pagina het openging, en is na een link dus dicht. Het blog staat erin vanaf drie berichten: `blogPostCount` in `site/config.ts` |
| De afsluiting en het verloop | B.12 noemt geen titel voor na de pilot. Die is `site.end.title.open` Begin met Kordis, zonder regel eronder. Elke pagina met een afsluiting houdt hem na de pilot, ook Prijzen. De gloed achter de oude opening (`glow`) is weg, zodat er nergens meer een verloop is; `check-build` faalt op een `radial-gradient` die geen puntjespatroon is. Voor bedrijven sluit af met Inloggen in plaats van Bekijk de prijzen (O.14, 29-12) | Claude Code, akkoord Pascal 29-12 |
| De vensters van de site | De site laadt de teksten van de app niet, dus een venster heeft eigen sleutels `site.example.*`. `examples.test.tsx` legt ze naast de teksten van de app waar die al bestaan (menu, tabs, Open plek, Nog geen antwoord, via) en faalt bij een verschil. Vast, Voorlopig, sleep iemand hierheen, Wie kan, ja op en vast tot krijgen die vergelijking zodra Inplannen in de app ze heeft. De schaduw van een venster is een eigen token, `--elevation-window`, en alleen daarvoor. Twee keer ingepland is een donkere lijn van 2 pixels met een klein teken, niet rood (OMBOUWPLAN 27). Een venster volgt zijn eigen breedte met container queries. De naam `project-people` werd `project-dossiers`, ook in `supabase/functions/_shared/contentSchema.ts`, dus `save-post` moet opnieuw in het project (O.15, 29-12) | Claude Code, akkoord Pascal 29-12 |
| Home naar E | Home volgt homepage E in negen blokken (A01 3), in `src/site/pages/home/`. Tot O.17 staan op `#hoe` de vier stappen zonder venster en op `#planbord` het bord dat opzij schuift, zodat de ankers al landen. Zoals nu / Met Kordis is vooraf gebouwd Met Kordis, met een schakelaar die pas na `useHydrated` werkt. Bezet is donkergrijs met een rand, niet oranje. De zinnen van de voorbeelden zijn sleutels; namen, dagen, tijden en berichten zijn gegevens in `home/fixtures.ts`. Home heeft geen prijs meer (de loader `loadSitePrices` is weg van Home), geen kaarten naar Mensen en dossiers en geen link naar de nieuwsbrief, omdat E ze niet heeft; de nieuwsbrief blijft op Functies en Planning. De titel voor zoekmachines is die van E (O.16, 29-12) | Claude Code, akkoord Pascal 29-12 |
| De beweging van Home | De rondleiding (`Tour`, met `TourStep`, `TourWindow` en de panelen in `home/panes.tsx`) en het bord in de diepte (`BoardDepth`) volgen de scroll alleen als `TOUR_QUERY` of `DEPTH_QUERY` uit `blocks/storyMotion.ts` past. Dezelfde query staat als variant `tour:` en `depth:` in `index.css`, met `scripting: enabled`, zodat de hoogtes al in de vooraf gebouwde HTML staan en een anker niet verspringt. De rondleiding zet zijn stand in React; het bord zet `transform` en `opacity` direct op de balken, voor de snelheid. Stilstaand rekent de rondleiding met een voortgang van 1, dus ziet elke stap zijn eindstand. Het anker `#planbord` staat op 146,2vh in het blok, waar het bord geland is. De woorden in de vensters zijn sleutels `site.example.*`; de vragen van het dossier zijn die van DOSSIER. De getekende route en het beeld Samenloop uit E zijn niet gebouwd (B.9). In tests geeft `stubMedia` uit `src/test/browser.ts` een antwoord per query, omdat `stubReducedMotion` een query met no-preference als minder beweging leest (O.17, 29-12) | Claude Code, akkoord Pascal 29-12 |
| Licht en donker | de schakelaar zet `data-theme` en bewaart de keuze onder `kordis-theme`, zoals de tabel op de cookiepagina zegt. Omdat het script in `root.tsx` dat attribuut voor React zet, heeft `<html>` `suppressHydrationWarning`. Dat geldt alleen voor de attributen van `<html>` zelf |
| Beweging | `site/motion.ts`: `useReducedMotion()` met `useSyncExternalStore`, en `useInView()`. Bij het vooraf bouwen en het hydrateren geldt minder beweging, zodat een pagina zonder JavaScript stilstaat en alles laat zien. `Reveal` wacht met verschijnen tot hij in beeld komt. De tijdlijn licht een stap op per 1,8 seconde en blijft dan aan. Het voorbeeld in de opening begint pas als het voor de helft in beeld is, bij de eerste stand, en telt dan elke 2,6 seconden op van 1 naar 4 van de 4 dossiers |
| `AppExample` | zes voorbeelden: `project-dossiers` (tot O.15 `project-people`), `question`, `outcomes`, `passport`, `terms` en `foreign`. `inquiry`, `chain` en `signing` komen erbij met hun bouwstenen. De gegevens staan in `site/examples/fixtures.ts`, met een vaste dag die als vandaag telt en de tijdzone Europe/Amsterdam, zodat een voorbeeld niet verloopt en vooraf gebouwd hetzelfde is. De balk onder het project telt in de merkkleur, niet in groen |
| Kleur bij de stand per persoon | weg A uit DESIGN-SITE 9: de regel blijft. Groen en oranje staan alleen bij de uitkomst van een dossier (CLAUDE.md) |
| Bekijken | `/_dev/site` toont de schil en alle blokken, alleen in `npm run dev`. `src/dev/` mag nu ook uit `site/` importeren |

### 3.18 Bij stap V.4

| Onderwerp | Besluit |
|---|---|
| De blokken van Home | de elf van A01 3 in die volgorde: opening, donkere band, tijdlijn, twee helften, rustig, raster, richting, twee ingangen, persoon, een zin, donkere band. De afsluiting is een donkere band, zoals DESIGN-SITE 4 zegt. De test draait `sectionOrderErrors` over de blokken zoals ze in de pagina staan |
| De opening op een telefoon | onder 820 pixels staat het voorbeeld direct na de kop en voor de inleiding, zodat het zonder scrollen te zien is (A01 8). Vanaf 820 pixels staat het rechts naast alle tekst. Op 375 bij 812 pixels begint het op 300 pixels |
| De feiten | de eerste twee zijn op 19-12-2026 nagekeken bij de Belastingdienst. De bron en de datum staan in `site.home.problem.1.source` en `.2.source`. Een datum van een controle staat alleen naast zijn bron |
| De modules | de namen en korte regels hebben sleutels `site.modules.<naam>.title` en `.body`: `core`, `planning`, `hours`, `materials`, `event`, `accreditation`, `ticketing`, `rental` |
| De ankers van A3 | `site/anchors.ts` met `featureHref()`. Home linkt ernaar, A3 gebruikt dezelfde vanaf V.6 |
| Beelden op kaarten en in de schets | alleen vormen, geen woorden. Zo ontsnapt er geen tekst aan TEKSTEN. De schets van het planbord heeft als enige tekst `site.example.sketch` |
| Het bedrag in Een zin | `Section` kleurt het bedrag in een titel van `statement` in de merkkleur |
| Na de pilot | in de stand `open` vallen de regel onder de knoppen en de tekst onder de afsluiting weg. De woorden pilot in `site.stage.available` en in `site.home.price.body` blijven en moeten voor de livegang na de pilot een tekst krijgen |
| Een donkere band | met feiten eronder staat hij links, met een titel van ten hoogste 42em. Zonder feiten is hij de afsluiting van een pagina en staat alles in het midden (nagekeken door Pascal op 19-12) |
| Twee helften | beide kaarten zijn even hoog. De drie uitkomsten delen de hoogte van hun kaart |
| Wie erachter zit | zonder foto tot Pascal er een aanlevert. Zonder foto is het blok een kolom |
| De nieuwsbrief | de link in het blok Richting komt bij V.15 |
| Veilig | ook in een samenstelling niet (TEKSTEN-SITE regel 3). `veiligheidsinstructie` is in drie teksten vervangen: `site.home.more.documents.body`, het anker `documenten` in A3 en `projectDocs.empty.body`. Sinds 23-12 geldt dit alleen voor veilig als bewering; als naam van een ding mag het (3.78). De drie teksten blijven zoals ze zijn |

### 3.19 Bij stap V.5

| Onderwerp | Besluit |
|---|---|
| De lijst van modules | `site/modules.ts`: de acht modules in de volgorde van A02, met hun stand, hun pagina en hun functies. Functies en het blok Richting op Home lezen allebei deze lijst. Schuift een module op, dan verandert dat hier. Er is steeds een module Volgende stap, en alleen een module die er is of de volgende stap is, heeft een pagina |
| De functies | elke functie heeft `site.features.<module>.<functie>.title`. Bij Mensen en dossiers en Planning ook `.body`. De modules die later komen hebben bij hun functies alleen een naam: een zin erbij komt als de module een eigen pagina krijgt |
| De afsluiting | de titel en de tekst zijn gedeeld: `site.end.title` en `site.end.body` in TEKSTEN-SITE 1, op Home en op Functies. Na de pilot valt de tekst weg |
| De tijdlijn van het product | een balk onder de kop van de site met de acht modules op een lijn, elk een punt met een icoon in de vorm van zijn stand. De balk blijft in beeld bij het scrollen en wijst de module aan die je leest. Elk punt is een link naar het blok van zijn module, met een anker dat niet meer verandert. Wat later komt staat in de balk als punt zonder naam, met de naam voor een schermlezer |
| Een blok per stand | elke stand heeft een eigen opbouw. Mensen en dossiers: `split` met voorbeelden uit de app achter tabbladen, en daaronder de twaalf functies als tegels met een icoon. Planning: `spotlight` met de schets van het planbord, die vak voor vak vult als hij in beeld komt, en de tien functies als rustige lijst met iconen. Wat later komt: `cards` met een gestreepte kaart per module, een gedempt icoon, de stand en de namen van de functies als labels. Zonder voorbeeld, beeld of link. Op een telefoon zijn die namen ingeklapt achter Toon de functies |
| De voorbeelden achter tabbladen | onder de kop van Mensen en dossiers: links vier functies als lijst, elk met icoon, naam en zin (Werk-paspoort, De vragen en het dossier, De uitkomst en Buitenland), rechts het voorbeeld van de gekozen functie. Breed schuiven ze elke 6 seconden door zodra ze in beeld zijn, met een balkje langs de gekozen functie dat vult, tot de bezoeker zelf kiest. Alle voorbeelden liggen op elkaar in een vak, de verborgen onzichtbaar en `inert`, en het gekozen staat in het midden: zo verspringt de pagina niet. Op een telefoon opent het voorbeeld onder de gekozen functie en schuift het niet vanzelf door. Met minder beweging schuift niets. Het voorbeeld met de afspraak staat er niet bij: een bedrag in een voorbeeld leest als een voorstel voor een prijs. Tegels en kaarten in een rij zijn even hoog (`auto-rows-fr`) |
| Iconen | `lucide-react` 1.94.0, zoals ARCHITECTUUR 3.1 al zei. Een icoon per module en per functie die een zin heeft, in `site/modules.ts`. Een icoon is altijd `aria-hidden`: de tekst ernaast draagt de betekenis |
| Een blok zonder zichtbare kop | `Section` heeft `titleHidden`: de kop is er voor een schermlezer. De tijdlijn op Functies heeft zo de kop Wat de standen betekenen |
| Een opening zonder beeld | is een kolom |
| `Section` | krijgt de opbouw `spotlight` (een split op een verzonken achtergrond) en de prop `below`, voor wat over de hele breedte onder een split staat |
| De nieuwsbrief | de link Houd me op de hoogte bij de modules die later komen, komt bij V.15 |

---

## 4. De aanvulling op de database

Migratie `0005_additions`. Getest op 19-12: de 206 controles slagen, er zijn 64 tabellen en geen zonder beveiliging. De controlequery van stap F.3 geeft dus 64 en 0.

```sql
-- 1. De dag van vandaag is die in Nederland, niet die in UTC.
do $$
begin
  execute format('alter database %I set timezone to %L', current_database(), 'Europe/Amsterdam');
end $$;

-- 2. Begrenzen per afzender, voor de functies zonder sessie.
create table rate_limits (
  key_hash     text not null,
  action       text not null,
  window_start timestamptz not null,
  hits         integer not null default 1 check (hits > 0),
  primary key (key_hash, action, window_start)
);
alter table rate_limits enable row level security;

create or replace function rate_limit_hit(p_key_hash text, p_action text, p_max integer, p_window interval)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  bucket timestamptz := to_timestamp(floor(extract(epoch from now()) / extract(epoch from p_window))
                                     * extract(epoch from p_window));
  total  integer;
begin
  insert into rate_limits (key_hash, action, window_start)
       values (p_key_hash, p_action, bucket)
  on conflict (key_hash, action, window_start) do update set hits = rate_limits.hits + 1
  returning hits into total;
  return total <= p_max;
end $$;

revoke execute on function rate_limit_hit(text, text, integer, interval) from public, anon, authenticated;
grant  execute on function rate_limit_hit(text, text, integer, interval) to service_role;

-- 3. Welke mail is wanneer verstuurd.
create table mail_log (
  id            uuid primary key default gen_random_uuid(),
  kind          text not null,
  to_email      text not null,
  profile_id    uuid references profiles(id) on delete set null,
  subject_table text,
  subject_id    uuid,
  is_reminder   boolean not null default false,
  status        text not null default 'sent' check (status in ('sent', 'failed')),
  provider_id   text,
  error         text,
  created_at    timestamptz not null default now()
);
create index on mail_log (kind, subject_id, created_at desc);
create index on mail_log (lower(to_email), created_at desc);
alter table mail_log enable row level security;
```

Beide tabellen hebben met opzet geen enkele regel voor lezen: alleen de functies komen erbij. `mail_log` bevat e-mailadressen en hoort daarom in de privacyverklaring, met een bewaartermijn. Ons voorstel: negentig dagen.

KORDIS-DATABASE zelf is hiermee nog niet bijgewerkt. Dat doen we bij de volgende versie, samen met hoofdstuk 5.

---

## 5. Leesfuncties voor de lijsten

Het besluit:

- **Een lijst leest uit een functie in de database, niet uit losse tabellen.** De functie draait als `security definer` met haar eigen controles vanuit `auth.uid()`, zoals `project_people` (0046): wie de lijst niet mag zien krijgt `null`, en de functie geeft alleen de velden die de pagina toont. Een lid van een ander bedrijf of `anon` kan haar niet aanroepen.
- **De gegevens voor de stand per persoon komen uit een functie**, voor alle lijsten dezelfde. De browser zet ze om naar de stand met `personStep`. Zo zeggen het Startpunt, de tab Mensen en Mijn klussen altijd hetzelfde.
- **Elke functie komt met controles in de test**, voor hij naar het project gaat.

| Functie | Voor | Stap |
|---|---|---|
| `project_overview` | de lijst van projecten met de tellingen | 2.2 |
| `project_people` | de tab Mensen: per klus de rollen, de dagen, de gegevens voor de stand en het aantal ontbrekende certificaten | 2.8 |
| `my_jobs` | Mijn klussen, met dezelfde gegevens vanuit de zzp'er | 2.7 |
| `network_overview` | het netwerk: de stand van de afspraak, delen, de laatste klus | 2.4 |
| `inquiry_overview` en `inquiry_matrix` | de uitvragen en het raster van antwoorden | 2.14 |
| `dossier_overview` | het overzicht van dossiers met filters | 2.17 |
| `start_items` | het Startpunt, een groep per aanroep | 2.17; vanaf O.43 `start_tasks` en `start_overview` (3.188) |
| `project_history` | de historie van een project, per vijftig | 2.17 |

De telling van ontbrekende certificaten in `project_people` volgt de regel uit E4.1: welk certificaat ontbreekt, staat er alleen bij wie heeft geaccepteerd of zijn paspoort deelt.

---

## 6. Wat alleen Pascal kan doen

Geen van deze punten is een keuze over de bouw. Het zijn handelingen, met de stap waarvoor ze nodig zijn.

| Wat | Voor stap |
|---|---|
| Een leeg repo op GitHub | F.1 |
| Een project in Supabase, in Frankfurt | F.3 |
| Een account bij een host, en het domein | F.4. De host is Vercel (3.14). Het domein staat nog open |
| Een account bij een maildienst, en de instellingen van het domein voor mail | V.9 |
| Kordis als handelsnaam bij de KvK | voor de site live gaat |
| Het bedrag van het rechtsvermoeden nakijken in de Staatscourant | voor de site live gaat |
| De aanvraag van de koppeling met de KvK | 0.9 gebouwd: zonder `KVK_API_KEY` het nummer zonder controle (3.43, ACTIES-PASCAL 5) |
| Het betaalde plan van Supabase | voor de pilot. Voor zover wij weten heeft het gratis plan geen dagelijkse reservekopie en gaat een project op het gratis plan na een tijd zonder gebruik op pauze. Kijk dat na bij het aanmaken |

Voor de host en de maildienst doen we bij de stap een voorstel met een naam. Pascal maakt alleen het account.

---

## 7. Wat we niet hebben gedaan

- **KORDIS-DATABASE is niet opnieuw van begin tot eind gelezen.** We hebben gezocht op de onderwerpen waar een architect een gat verwacht. Wat we vonden, staat in hoofdstuk 2. Er kan nog iets zitten wat we niet zochten.
- **De leesfuncties van hoofdstuk 5 bestaan nog niet.** Ze worden per stap geschreven en getest.
- **De opzet van 3.4** is niet tegen de huidige documentatie van Supabase gelegd. Stap 0.4 en 0.5 bewijzen hem. Werkt het anders, dan passen we alleen die twee stappen aan.
- **De modules na de kern** zijn niet nagelopen. Dit document gaat over de site en de kern.
- **De kosten van de diensten** hebben we niet opgezocht.

### 3.20 Bij stap V.6

| Onderwerp | Besluit |
|---|---|
| De teksten van de onderdelen | `site.core.<onderdeel>.title` en `.body` in TEKSTEN-SITE 4. De namen van de onderdelen zijn die van `site/anchors.ts`, de ankers veranderen niet meer |
| De voorbeelden | paspoort, afspraken, project, dossier, uitkomst en buitenland tonen een voorbeeld uit de app. Uitvraag, inhuren, tekenen, ketens, documenten en bundel hebben een schets in `site/examples/CoreSketch.tsx`: vormen met een icoon, zonder woorden, met het label schets, nog niet in de app. Een schets wordt een voorbeeld als het paginadocument van groep D, E of F er is (A03 9.1) |
| Bedragen | het voorbeeld met de afspraak en de tarieven staat op deze pagina, met het label voorbeeld en de uitleg ernaast (A03 8). Op Functies niet, zie 3.19 |
| De opbouw | de opening, dan een raster met links de inhoudsopgave en rechts de twaalf onderdelen, dan de grens en de afsluiting. De onderdelen zijn geen `Section`: tekst en voorbeeld wisselen van kant, met een dunne lijn ertussen. Op een telefoon komt eerst de tekst en dan het voorbeeld |
| De inhoudsopgave | breed blijft hij links in beeld en wijst hij het onderdeel aan dat je leest. Het stuk lijn tot daar kleurt mee. Kleiner dan 980 pixels staat hij er niet. `site/useCurrentAnchor.ts` doet dit voor de inhoudsopgave en voor de balk op Functies |
| Een anker in een link | een onderdeel houdt ruimte vrij voor de kop van de site (`scroll-mt-24`) |
| De tegels op Functies | een functie van Mensen en dossiers is een link naar zijn onderdeel hier |
| `TermsSummary` vol | de prijs groot bovenaan met de eenheid en zonder btw, daaronder de rest als rijen met een label links en de waarde rechts: de toeslagen, Reisuren, Reiskosten, Verblijf, Maaltijden, Betaaltermijn, Annuleren en Overig. De korte weergave blijft een lijst van de prijs en de toeslagen. De teksten voor de waarden staan in TEKSTEN-APP-M1. Dit geldt ook voor de app |

### 3.21 Bij stap V.7

| Onderwerp | Besluit |
|---|---|
| De teksten van de functies | `site.planning.part.<functie>.title` en `.body` in TEKSTEN-SITE 5, met de namen van de functies uit `site/modules.ts`. De korte zinnen op Functies blijven `site.features.planning.*` |
| De ankers | `site/planningAnchors.ts`: dagen, team, personeel, crew, ziek, planbord, chat, agenda, hergebruik en beoordelen. Ze veranderen niet meer. De functies van Planning op Functies zijn links naar hun anker |
| De schetsen | elf schetsen in `site/examples/PlanningSketches.tsx`, in dezelfde stijl als die van Mensen en dossiers: een gestreepte rand, vormen en iconen, zonder woorden, cijfers of sterren, met het label schets, nog niet in de app. Het planbord is de schets van Functies. Waarom het aansluit heeft een tekening van de vijf delen die er zijn, die uitlopen in Planning. Er staat geen enkel voorbeeld uit de app op de pagina |
| De stand | de pagina leest de stand van Planning uit `site/modules.ts` en toont hem direct onder de titel (`Section` heeft daarvoor `badge`). Wordt het Hier werken we aan, dan verandert alleen dat woord. Wat er bij Beschikbaar verandert, bouwen we als het zover is |
| De knop | alleen de primaire actie van de site, in het blok Wil je meedenken. In de opening staat geen knop. De link naar de nieuwsbrief komt bij V.15 |
| Een gedeelde opbouw | Mensen en dossiers en Planning hebben dezelfde opbouw: `site/blocks/FeatureParts.tsx` zet de onderdelen naast een inhoudsopgave die meeloopt (vanaf 980 pixels), en `site/blocks/FeaturePart.tsx` is een onderdeel: anker, icoon met nummer, kop, uitleg en beeld, wisselend van kant. `CoreSketch.tsx` heeft `SketchFigure`, de lijst van elke schets. Planning heeft daarnaast het blok Waarom het aansluit, omdat A04 3 dat vraagt |
| Het menu van Functies | Vervangen door 3.148 (29-12): een klein blad met Alle functies en de pagina's van de modules. |
| Voor wie | elke pagina in het menu heeft een icoon en een korte regel (`site.nav.audience.*.body`) |
| Het menu op een telefoon | Functies en Voor wie zijn kopjes met hun links eronder, elk met icoon: Alle functies en de pagina's van de modules, en de drie pagina's van Voor wie. De losse functies staan daar niet, dat zou het menu te lang maken |

### 3.22 Bij stap V.8

| Onderwerp | Besluit |
|---|---|
| De rijen van `modules` | migratie `0007_modules.sql` zet de acht rijen uit DATABASE 3.4 neer. De kern kost 3950 cent en is openbaar en beschikbaar, de zeven andere kosten 2500 en zijn nog niet openbaar. De test van de database zet ze niet meer zelf neer. Sinds P.1 (3.88) kost de kern 4950 en is de rij `planning` weg (migratie 0067) |
| De prijs op de site | wordt gelezen bij het vooraf bouwen, in de `loader` van Prijzen en Home (`site/pricing.ts`, `core/data/publicModules.ts`): de openbare rijen, met `fetch` naar de REST-ingang van Supabase en alleen de publieke sleutel, zonder sessie. De prijs staat daardoor vast in de pagina; de browser van een bezoeker vraagt niets aan Supabase. Verandert de prijs, dan staat hij live na de volgende build |
| Als het lezen niet lukt | geen namen in de omgeving, geen antwoord of geen rij van de kern: dan geldt `FALLBACK_CORE_MONTH_CENTS` in `site/pricing.ts`. Een test vergelijkt dat bedrag met migratie 0007. Op GitHub en op de laptop zonder `.env` is dit altijd zo |
| De prijs in de teksten | als `{price}` en `{yearPrice}`, met `formatMoney(cents, { whole: true })`: een rond bedrag zonder centen, € 395. De prijs per jaar is een vast bedrag, `CORE_YEAR_CENTS`, want `modules` heeft er geen kolom voor |
| De modules | een eigen blok na de kaarten (`ModuleCards`): de modules uit `site/modules.ts` die niet bij de kern horen, sinds P.1 zes (3.88), elk met icoon, stand, regel en `site.pricing.modules.price`, als link naar haar blok op Functies. De prijs is `MODULE_MONTH_CENTS` (2500), want een module die niet openbaar is kan zonder sessie niet worden gelezen; een test vergelijkt hem met migratie 0007 en 0067. Is een module openbaar, dan geldt haar prijs uit `modules`. Pascal besloot op 19-12 dat de prijs er al staat voor een module openbaar is (A08 9.4) |
| Per maand of per jaar | een schakelaar boven de kaarten (`PeriodSwitch`): twee knoppen met `aria-pressed` in een groep. Per jaar draagt een badge `{percent}% korting`, berekend uit de prijs per maand en per jaar en afgerond op hele procenten. Per jaar toont de kaart Bedrijf de prijs per jaar en daaronder de prijs per maand, en de kaart van de zzp'er die inhuurt wat het na tien dossiers per jaar kost. De vooraf gebouwde pagina staat op per maand |
| De kaarten | drie, even hoog naast elkaar, met wat erin zit als regels met een vinkje. De kaart Bedrijf heeft een rand in de merkkleur. De knop is in de pilot de primaire actie, daarna Maak een account naar `/registreren/bedrijf` of `/registreren/zzp`. Ook de zzp'er die zelf inhuurt begint als zzp'er (C02) |
| De vragen | `site.pricing.faq.<n>.question` en `.answer`, elk een `Disclosure` |
| De volgorde | in de pilot: opening, kaarten, pilot (`spotlight`), modules (`split`), vragen (`spotlight`), afsluiting. Daarna valt de pilot weg en ruilen modules en vragen van opbouw, zodat twee blokken op een rij nooit dezelfde opbouw of achtergrond hebben |
| Kaarten onder elkaar | op een telefoon is een kaart zo hoog als zijn inhoud. Even hoog zijn kaarten alleen als ze naast elkaar staan (`sm:auto-rows-fr` in `Section`) |

### 3.23 Bij stap V.9

| Onderwerp | Besluit |
|---|---|
| De maildienst | Brevo, gekozen door Pascal op 19-12: een Frans bedrijf, gegevens in Frankrijk en Duitsland, gratis tot 300 mails per dag, en later ook de nieuwsbrief (V.15). Het volgen van geopende mails en klikken staat uit. Versturen gaat via de API (`api.brevo.com/v3/smtp/email`) met de sleutel in een header |
| Het domein | nog niet gekozen. Tot het er is, staat de functie in het project maar gaat er geen mail weg: zonder `MAIL_API_KEY` en `MAIL_FROM` komt elke mail als `failed` in `mail_log`, en de aanmelding is wel binnen |
| De geheimen | bij Supabase, Edge Functions, Secrets: `MAIL_API_KEY`, `MAIL_FROM` (bijvoorbeeld `Kordis <hallo@domein>`), `CONTACT_TO` (waar een aanmelding heen gaat) en `SITE_ORIGINS` (de adressen van de site, met komma's). `SUPABASE_URL` en `SUPABASE_SERVICE_ROLE_KEY` geeft Supabase zelf aan elke functie |
| Twee formulieren | Pascal besloot op 19-12: Contact (A10, `/contact`) is een gewoon contactformulier, en de aanmelding voor de pilot is een eigen pagina (A10a, `/pilot`) tot oktober 2027. De primaire actie gaat in de pilot naar `/pilot`. Contact in de kop en de voet gaat naar `/contact`. Na de pilot stuurt `/pilot` door naar Contact; dat wordt gebouwd als de pilot afloopt |
| Een functie voor beide | `submit-contact` met `topic`: `pilot` of `question`, een `discriminatedUnion` in `_shared/contact.ts`. Begrenzen, het verborgen veld en de mails zijn hetzelfde, en de telling is gedeeld |
| Met database | `submit-contact` schrijft eerst een rij, daarna de twee mails: een aanmelding in `pilot_applications` (DATABASE 3.8 en 12), een vraag in `contact_messages` (migratie 0008, beveiliging aan en geen regels). Een mail die mislukt maakt de rij niet ongedaan (3.7) |
| De volgorde in de functie | de poging tellen, het verborgen veld, de velden controleren, de rij, de mails. Zo telt ook een poging met een fout veld |
| Begrenzen | tien pogingen per uur per IP-adres en tien per uur per e-mailadres, via `rate_limit_hit` (migratie 0005). Alleen een afdruk met sha-256 wordt bewaard. Het IP-adres is het eerste uit `x-forwarded-for`; is er geen, dan telt alleen het e-mailadres, zodat bezoekers nooit samen een telling delen. De elfde krijgt `rate_limited` met de minuten tot het uur om is |
| Het verborgen veld | `website`, buiten beeld, zonder tab en met `aria-hidden`. Ingevuld: de functie zegt dat het gelukt is, en schrijft en verstuurt niets |
| De gedeelde code | `supabase/functions/_shared/`: `http.ts` (het antwoord, de foutcodes, de adressen die mogen aanroepen), `rateLimit.ts`, `db.ts` (PostgREST met de sleutel met alle rechten, alleen in de functie), `contact.ts` (het schema), `mail/send.ts` (Brevo, en elke mail in `mail_log`) en `mail/templates.ts`. De logica krijgt alles wat ze nodig heeft mee, zodat Vitest haar test zonder Deno en zonder netwerk. Alleen `index.ts` gebruikt `Deno` |
| Hetzelfde schema | `_shared/contact.ts`, met zod: `questionSchema`, `pilotSchema` en `submitSchema`. De melding van een fout is het einde van de tekstsleutel, zoals `email` voor `site.contact.error.email`. De site leest het via de alias `~shared` (in `tsconfig.json`, `vite.config.ts` en `vitest.config.ts`). De functie leest `zod` via `submit-contact/deno.json`, een import map per functie zoals Supabase die aanraadt. `tsc` controleert alle code van de functies behalve `index.ts`; `deno check` controleert `index.ts` op de laptop |
| De teksten van de mails | `node scripts/texts.mjs pull mail.<prefix>` leest de tabellen van TEKSTEN-MAILS (onderwerp, tekst, knop; een tabel met twee kolommen alleen tekst) en schrijft `_shared/mail/nl.json`. Daarin staat onder `shared` ook `site.contact.term`, zodat de termijn op een plek staat. De mails heten `mail.contact.*` voor een vraag en `mail.pilot.*` voor een aanmelding; de labels van de velden zijn gedeeld, `mail.form.*`. Op de site heten de teksten `site.contact.*` en `site.pilot.*` `npm run texts` vergelijkt ook dit bestand |
| De aanroep | `core/data/callFunction.ts` roept `/functions/v1/<naam>` aan met de publieke sleutel in `apikey`, en geeft altijd data of een code: een netwerkfout of een ontbrekende instelling wordt `unavailable`. `submit-contact` heeft `verify_jwt: false` (DATABASE 12.2) en wordt gedeployed met `--no-verify-jwt` |
| De formulieren | `QuestionForm` en `PilotForm` in `site/pages/contact/`, met de gedeelde delen in `formParts.tsx`: het versturen, de fout onder het veld, de bevestiging, het verborgen veld en de knop met de privacyregel. react-hook-form 7.94.0 met zod 4.6.7 via `@hookform/resolvers` 7.0.23. Een fout staat bij het veld, en de focus gaat naar het eerste foute veld. Een veld dat de functie weigert, komt onder dat veld. Mislukt het versturen, dan staat de melding boven de knop en blijft alles staan. Het aantal zzp'ers staat er alleen bij een bedrijf of allebei, en alleen in de pilot |
| De pagina's | Contact en Aanmelden voor de pilot zijn hetzelfde opgebouwd, op verzoek van Pascal: alleen een opening, met rechts het formulier en links onder de tekst de regels in kaartjes. Bij Contact drie met een icoon: de termijn, de aanmelding voor de pilot (valt weg na de pilot) en de functies. Bij de pilot wat je kunt verwachten, genummerd, en de link naar Contact. Op een telefoon komt het formulier na de tekst (`mediaLast` in `Section`). Een test vergelijkt de opbouw van beide. De knop van een formulier is de primaire knop. Mensen en dossiers heeft net als Planning een `spotlight` onder de opening: Een keer bijhouden, bij elke klus gebruiken, met `OnceDiagram`, een tekening van het idee zonder woorden en zonder het label schets |
| De controle op het project | `scripts/test-submit-contact.mjs`: elf aanroepen, de twee formulieren door elkaar, met het verborgen veld ingevuld, zodat er niets wordt geschreven of verstuurd. Daarna kan dat IP-adres een uur lang niet aanmelden. Getest op 19-12: tien gaan door, de elfde krijgt `rate_limited`; in het project 0 aanmeldingen, 0 mails, en in `rate_limits` alleen afdrukken |


### 3.24 Bij stap V.10

| Onderwerp | Besluit |
|---|---|
| Een opbouw voor de drie pagina's per doelgroep | Voor bedrijven, Voor zzp'ers en Met een eigen ploeg zijn hetzelfde opgebouwd, zoals Pascal vraagt: een opening met de titel, de zin, de primaire actie en een beeld ernaast, dan de blokken van het paginadocument als onderdelen met tekst en beeld die van kant wisselen (`FeatureParts`, zoals bij Mensen en dossiers en Planning), en onderaan de afsluiting. Een test kijkt dit na op alle drie |
| `FeatureParts` zonder inhoudsopgave | de prop `toc={false}`: de pagina's per doelgroep zijn kort |
| Twee soorten beelden zonder woorden | een schets van een scherm dat nog niet getekend is, in de gestreepte rand met het label schets (`ShareSketch`, `VisibleSketch`), en een tekening van een idee zonder label, zoals `OnceDiagram` (`LayersDiagram`, `OneAccountDiagram`; `SavingsDiagram` en `RolesDiagram` gingen weg in O.24). Beide zijn verborgen voor een schermlezer: de tekst ernaast zegt het. In `site/examples/AudienceSketches.tsx` |
| Nieuwe voorbeelden uit de app | `person-steps` (drie mensen in de drie standen, met hun knop), `required` (een certificaat met wie het vraagt en voor welke rol) en `terms-headline` (de korte weergave van de voorwaarden) |
| Voor bedrijven | Vervangen in O.24 (3.158). Geen formulier in een beeld en geen citaat (A11 8, 9) |
| Voor zzp'ers | "Gratis, en dat blijft zo." groot onder de titel. Het paspoort is het eerste onderdeel (A12 8). Na de pilot wordt de afsluiting `site.workers.end.open.*` |
| Met een eigen ploeg | de prijs in Wat het kost komt uit `site/pricing.ts` via `{price}`, net als op Prijzen, met een `loader` bij het bouwen. De zin over de pilot is een eigen sleutel en valt weg na de pilot. Wat het kost staat in een `statement` met een knop naar Prijzen, niet in een `PriceLine`: de zin vertelt meer dan een bedrag |
| De link op Prijzen | de derde kaart, Zzp'er die zelf inhuurt, linkt naar Met een eigen ploeg (A13 2). `PriceCard` krijgt daarvoor `more` |

### 3.25 Bij stap V.11

| Onderwerp | Besluit |
|---|---|
| De sleutels van de vragen | `site.faq.<groep>.<n>.question` en `.answer`, met de groepen `about`, `dossier`, `workers`, `data` en `join`, en `site.faq.group.<groep>` als kop. De volgorde staat in `site/faq.ts` |
| Twee tekstfouten | "onder een wettelijke grens" wordt "op of onder", zoals DOSSIER 8 zegt, en "tweeen" wordt "tweeën" |
| Het rechtsvermoeden | zonder bedrag, zoals A09 8 en TEKSTEN vragen. DOSSIER 2 noemt de wet (Stb. 2026, 158, in werking 31-12-2026), maar het bedrag uit de Staatscourant staat in DOSSIER nog open. Pascal beslist wanneer het er komt |
| Bronnen | in `site/faqSources.ts`, uit de tabel in DOSSIER 2 met dezelfde controledatum. Onder een antwoord over regels staat een `SourceNote`: waar de vragen vandaan komen, het rechtsvermoeden, en het buitenland. Geen link zolang die niet is nagekeken |
| Na de pilot | Wat houdt de pilot in? valt weg, Kan ik Kordis nu gebruiken? krijgt het antwoord met `open`, en Wat kost het daarna? heet Wat kost het?. De prijs komt uit `site/pricing.ts` via `{price}` |
| De opbouw | een opening zonder beeld met de vijf groepen als links naar hun plek, daarna per groep de kop links (blijft in beeld) en de vragen rechts, de eerste open. Dan Staat je vraag er niet bij? en de afsluiting |
| `FaqList` | een gedeelde lijst met vragen die openklappen, op Veelgestelde vragen en op Prijzen |
| Gestructureerde gegevens | in de pagina zelf, met `StructuredData` (FAQPage, en Article of BlogPosting bij Backstage), niet meer in de kop (bijgesteld op 30-12, 3.157). Een test legt de vragen en antwoorden naast die op de pagina |

### 3.26 Bij stap V.12

| Onderwerp | Besluit |
|---|---|
| Het omzetten | een plugin voor Vite, `scripts/contentPlugin.ts`, zet elk geïmporteerd `.md`-bestand bij het bouwen om naar de kop als gegevens, de HTML, de delen en de leestijd. De logica staat in `src/core/content/compile.ts`. Pakketten: `marked` 18.4.2 en `yaml` 2.9.1, alleen bij het bouwen. Vitest gebruikt dezelfde plugin |
| De soort | de map zegt de soort: `content/uitleg` (tot V.14 `content/leren`), `content/blog` of `content/juridisch`. De naam van het bestand is het adres. De lijsten staan in `src/site/content.ts` |
| De kop | in zod, per soort (`src/core/content/schema.ts`). Leren: titel, omschrijving, groep, versie, controledatum en minstens een bron met naam, link en dag van raadplegen. Blog: titel, omschrijving, datum, schrijver, categorie, en optioneel `aboutRules` en `learn`. Juridisch: titel, versie en `effectiveFrom`. Klopt de kop niet, dan stopt het bouwen met het bestand en het veld. Een test loopt ook elk bestand in `content/` na, zodat `npm run check` het al ziet |
| De tekst | begint bij `##`, de titel staat in de kop. HTML in de Markdown wordt als tekst getoond, nooit uitgevoerd. Een link naar buiten krijgt `rel="noreferrer"`. Een tabel krijgt een omhulsel dat op een telefoon opzij schuift |
| De twee blokken van A17 3 | `::: open` voor Wat niet vaststaat en `::: kordis` voor Zo werkt dit in Kordis, gesloten met `:::`. Ze komen als aparte delen uit het omzetten en krijgen hun kop uit de teksten. Een blok in een blok, een onbekend blok of een blok dat niet sluit, stopt het bouwen |
| De leestijd | 200 woorden per minuut, naar boven afgerond, minstens 1 |
| `Prose` | hoogstens 68 tekens per regel (DESIGN, Leesbare tekst), alleen de tokens, geen pakket voor de opmaak |
| Een half jaar | zes maanden op de kalender, in de tijd van Amsterdam (`src/core/content/stale.ts`). `StaleNotice` toont bij het bouwen wat toen gold, en kijkt in de browser opnieuw naar vandaag met `useSyncExternalStore`, zodat de regel ook verschijnt zonder nieuwe uitrol en zonder verschil bij het hydrateren |
| Bekijken | een voorbeeldartikel in `src/dev/content/uitleg/` op `/_dev/site`. Het komt niet in de build |

### 3.27 Bij stap V.13

Leren is bij V.14 opgegaan in Backstage (3.28). Wat hieronder over het overzicht van Leren, de groepen, `featured`, `content/leren` en `/leren` staat, geldt niet meer. De opbouw van een artikel geldt nog, nu op `/blog/<adres>`.

| Onderwerp | Besluit |
|---|---|
| De artikelen | de vijf uit KORDIS-LEREN-ARTIKELEN als `content/leren/<adres>.md`. De bestanden zijn de bron, het document beschrijft ze. Bij het bouwen zijn de beweringen over regels bij de bron nagekeken. Wat niet te bevestigen was, is weggehaald of staat onder Wat niet vaststaat (LEREN-ARTIKELEN 6) |
| De groepen | de zes van A16 3, in die volgorde (`site/learn.ts`). Wat een dossier is en Twijfel staan in Het dossier, er is geen groep Kordis. Een groep zonder artikelen staat er niet. Elke groep heeft een anker op `/leren` voor het kruimelpad |
| Een bron | een volledige link met https, of een pad op de eigen site. Een link naar een andere site, in de bronnen en in de tekst, opent in een nieuw tabblad, met een icoon en "opent in een nieuw tabblad" voor een schermlezer; een pad op de eigen site in hetzelfde tabblad. Wat een dossier is en Twijfel hebben Mensen en dossiers als bron, want ze beschrijven het product |
| `example` | het voorbeeld uit de app in Zo werkt dit in Kordis, een van `contentExamples` |
| In het kort | de eerste alinea, groter, met de kop In het kort alleen voor een schermlezer |
| Vooraf bouwen | `react-router.config.ts` bouwt elk bestand in `content/leren/` als `/leren/<adres>`. De artikelen zitten in de bundel; een adres dat niet bestaat toont in de app een link naar het overzicht. De pagina Niet gevonden (I1) komt later. Vervallen bij V.14 (3.28): het is `content/uitleg/` op `/blog/<adres>` |
| De dag van de bouw | `__BUILD_DAY__`, uit `vite.config.ts`. `StaleNotice` krijgt bij het bouwen en bij het hydrateren dezelfde dag, en kijkt daarna naar vandaag |
| Zoeken | in de browser, op titel en omschrijving, zonder hoofdletters en accenten. Alle woorden moeten erin staan |
| Zoekmachines | elk artikel heeft zijn titel en omschrijving en de gegevens als Article. Het patroon van de titels van de site komt bij V.18; zie 3.33 |
| Het overzicht | links een vaste zijbalk met zoeken, de onderwerpen met hun aantal en sorteren (laatst nagekeken, op titel, kortste eerst). Op een telefoon staat hij boven de lijst en schuiven de onderwerpen opzij. `?onderwerp=` opent een onderwerp; het kruimelpad van een artikel gebruikt dat. De pagina wordt gebouwd met alle artikelen, de keuze uit het adres geldt pas na het hydrateren (`useHydrated`) |
| Uitgelicht | `featured: true` in de kop. Zonder filter en in de gewone volgorde staat dat artikel groot bovenaan, met het label Uitgelicht |
| Het beeld van een artikel | `ArticleCover`, getekend in code: het icoon van het artikel of zijn onderwerp in een cirkel, met vormen die per adres verschillen. Alleen de merkkleur en neutraal. Op de kaart en groot in de opening van het artikel |
| Een artikel | de opening met het beeld ernaast, In het kort als eigen blok met de merkkleur, en rechts een vaste zijbalk met Op deze pagina (waar je bent licht op) en Over dit artikel (onderwerp, leestijd, versie, nagekeken, bronnen). Op een telefoon alleen Over dit artikel, onder de tekst |
| Op deze pagina | uit de omzetting: elke kop van niveau 2 krijgt een anker uit zijn tekst, zonder accenten. Twee koppen met hetzelfde anker, of een anker dat de pagina zelf gebruikt, laten het bouwen stoppen |
| Wat later komt | Uit het blog bij V.14, de link terug naar de app als de app een vraagteken heeft |

### 3.28 Bij stap V.14

| Onderwerp | Besluit |
|---|---|
| Een plek | Leren is opgegaan in Backstage, besloten door Pascal op 20-12. Backstage op `/blog` heeft negen artikelen: de vijf uit Leren als categorie Uitleg, en vier berichten. De uitleg blijft bijgehouden uitleg, met een versie, de dag waarop hij is nagekeken, In het kort, de twee blokken, de bronnen en de regel dat het geen advies is. Een bericht heeft een datum en een schrijver en verandert daarna niet. De groepen van Leren vervallen, en ook `featured` |
| De mappen | `content/uitleg/` voor de uitleg, `content/blog/` voor de berichten. Allebei worden ze `/blog/<adres>`. Twee keer hetzelfde adres laat het bouwen stoppen; daarom heet het bericht over een opbouw `een-dossier-bij-een-opbouw`. Het voorbeeld op `/_dev/site` staat in `src/dev/content/uitleg/` |
| De oude adressen | `/leren` gaat met een vaste doorverwijzing naar `/blog?categorie=uitleg`, `/leren/<adres>` naar `/blog/<adres>`, in `vercel.json`. `scripts/serve.mjs` doet hetzelfde. De routes `learn` en `learnArticle` staan niet meer in het register. Een vraagteken in de app verwijst straks naar `/blog/<adres>` |
| De berichten | vier van de vijf uit KORDIS-BLOG-BERICHTEN: Waarom Kordis er is, Een dossier bij een opbouw, Een klus in Duitsland en Het rechtsvermoeden en je dagprijs. Bericht 4, over de controles vanaf 1 januari 2027, wacht tot de Kamerbrief is gelezen. Datum de dag van de uitrol |
| De kop van een bericht | titel, omschrijving, datum, schrijver, categorie, `aboutRules`, `sources`, en `learn` (een uitleg) of `learnPage` (een pagina van de site). Een bericht over regels zonder bron of zonder `learn` laat het bouwen stoppen, net als een `learn` of een `related` die niet bestaat |
| De categorieën | Uitleg eerst, dan de vijf van A22-A23 2: Handige tips, Overheid, Wetgeving, Uit de praktijk, Nieuw in Kordis (`site/blog.ts`). Een categorie zonder artikelen staat er niet. `?categorie=` opent een categorie; het kruimelpad gebruikt dat |
| Het overzicht | links een vaste zijbalk met zoeken en de categorieën met hun aantal; op een telefoon boven de lijst. Het nieuwste artikel staat groot bovenaan met het label Nieuwste, de rest als kaarten, nieuwste eerst. Een uitleg telt met de dag waarop hij is nagekeken. Op de kaart van een uitleg staat Nagekeken op, op die van een bericht de datum. Het formulier voor de nieuwsbrief komt bij V.15 |
| Een artikel | het kruimelpad Backstage › categorie, de opening met het beeld, en rechts Op deze pagina en Over dit artikel (uitleg) of Over dit bericht. Na een uitleg: verwante uitleg uit de kop en de regel over advies. Na een bericht: Lees de uitleg of Meer lezen, de bronnen als het over regels gaat, hoogstens drie verwante artikelen (eerst uit dezelfde categorie) en de primaire actie |
| De schrijver | Kordis, bij alle artikelen, besloten door Pascal op 20-12. `author` mag weg uit de kop: dan staat er Kordis, bij een uitleg en bij een bericht. De uitleg toont nu ook Door Kordis. Voor zoekmachines is de schrijver een organisatie |
| Gedeelde bouwstenen | `ArticleCard`, `ArticleCover`, `ArticleToc` en `FactsBox` in `site/blocks/reading/` |
| Verouderd | een uitleg een half jaar nadat hij is nagekeken; een bericht over regels een half jaar na de datum, met de link naar de uitleg. Een ander bericht nooit |
| Het menu | Backstage staat in de kop en in het menu vanaf drie artikelen, geteld uit beide mappen (in de kop sinds O.27, 3.162). Zo werkt het staat onder Functies (O.28, 3.163). Leren staat er niet meer in |
| Zoekmachines | een uitleg als Article met de dag waarop hij is nagekeken, een bericht als BlogPosting met de schrijver en de datum |

### 3.29 Bij stap V.15

| Onderwerp | Besluit |
|---|---|
| De drie functies | `subscribe-newsletter`, `confirm-newsletter` en `unsubscribe-newsletter`, alle drie open zonder sessie (`--no-verify-jwt`). Elke wijziging loopt via een functie in de database uit migratie `0009_newsletter.sql`: `newsletter_subscribe`, `newsletter_confirm` en `newsletter_unsubscribe`. Alleen de edge functions mogen die aanroepen (service role) |
| Op de lijst | pas na de klik op de knop op de pagina van de link. Dan zet de database `confirmed_at` en het adres van de afzender, zodat de toestemming aantoonbaar is (DATABASE 3.8) |
| Opnieuw aanmelden | een adres dat nog niet bevestigd is, krijgt een nieuwe link en de oude vervalt. Een adres dat op de lijst staat, krijgt geen mail. Een afgemeld adres begint opnieuw. Het formulier zegt steeds hetzelfde, Bijna klaar, zodat het niet verraadt wie er op de lijst staat |
| De twee linkpagina's | `/nieuwsbrief/bevestigen/:token` (D6) en `/nieuwsbrief/afmelden/:token` (D7). Deze adressen veranderen nooit meer. `_shared/newsletter.ts` noemt dezelfde paden voor de mail, en een test houdt ze gelijk met het register. Beide pagina's hebben `noindex` en worden niet vooraf gebouwd |
| Bevestigen met een knop | het openen van de link doet niets. Sommige mailprogramma's openen elke link om hem te controleren; pas de knop roept de functie aan. Een tweede klik zegt weer dat het gelukt is, zolang het adres op de lijst staat |
| Afmelden met een klik | de pagina meldt af zodra hij opent. Een tweede klik zegt hetzelfde. Wie per ongeluk is afgemeld, meldt zich opnieuw aan |
| De link om af te melden | alleen de hash van een token wordt bewaard. Elke nieuwsbrief krijgt daarom bij het versturen een eigen token `newsletter_unsubscribe` per adres. Dat versturen, en de kop waarmee mailprogramma's zelf een afmeldknop tonen, komen met de eerste nieuwsbrief |
| Hoe lang een link geldt | de link om te bevestigen 7 dagen, de instelling `link_days_newsletter`. De link om af te melden verloopt niet |
| Een token | 32 willekeurige bytes als base64url, 43 tekens. De database bewaart alleen de sha-256. Een token voor het verkeerde doel telt als mislukte poging; na vijf is het token ingetrokken (DATABASE 12.2) |
| Misbruik | aanmelden zoals Contact: hoogstens 10 pogingen per uur, per internetadres en per e-mailadres, en een verborgen veld. Bevestigen en afmelden hoogstens 30 per uur per internetadres |
| De link in de mail | wijst naar de pagina die het formulier stuurde als die in `SITE_ORIGINS` staat, en anders naar het eerste adres daarin, de site |
| De mail | `render` in `_shared/mail/templates.ts` kan een knop tonen, met het adres er los onder voor wie geen knop ziet |
| Waar het formulier staat | op Backstage onder de filters, met het anker `nieuwsbrief`; op een telefoon onder de lijst. Onder elk artikel als blok over de breedte. De zijbalk van Backstage blijft alleen staan op een scherm van minstens 860 pixels hoog, zodat het formulier er heel op past |
| Houd me op de hoogte | een link naar `/blog#nieuwsbrief` in het blok Richting op Home, onder de modules die later komen op Functies, en naast de knop in Wil je meedenken op Planning. Dit lost de punten uit 3.18, 3.19 en 3.21 in |

### 3.30 Bij stap V.16

| Onderwerp | Besluit |
|---|---|
| De teksten | zes bestanden in `content/juridisch/`: `voorwaarden`, `privacy`, `impressum`, `verwerkersovereenkomst` en `cookies` op hun route uit het register (B1 tot en met B5), en `pilotafspraak` zonder pagina, voor het vinkje bij het aanmelden (C3, bij M0). Een pagina `LegalPage` toont ze alle vijf, vooraf gebouwd |
| De versie | elke tekst, ook het Impressum, heeft in de kop een versie en een datum vanaf wanneer hij geldt. De eerste versie is `pilot 0.1`, geldend vanaf 20-12-2026 |
| Geen andere tekst zonder nieuwe versie (B1 8) | `supabase/functions/_shared/legal.ts` noemt per tekst de versie en een vingerafdruk: de eerste 16 tekens van de sha-256 van de tekst zoals hij getoond wordt, met de gegevens ingevuld en zonder versie en datum. `src/core/content/legal.test.ts` draait in `npm run check` en stopt als een versie verschilt of als de tekst veranderde zonder nieuwe versie. Een functie die een akkoord vastlegt, neemt de versie uit `legal.ts` (3.6) |
| De gegevens van het bedrijf | een bestand, `content/juridisch/gegevens.yaml`. De teksten gebruiken `{{naam}}`, `{{adres}}`, `{{kvk}}` enzovoort, die bij het bouwen worden ingevuld. Omdat de vingerafdruk over de ingevulde tekst gaat, geeft een nieuw adres ook een nieuwe versie |
| Wat er nog niet is | staat er niet. Geen tekst tussen haken; een test kijkt dat na. De foutendienst en de sessie bij het inloggen komen erbij als ze er zijn, als nieuwe versie (Matomo vervalt, zie 3.31). De aansprakelijkheid is het uitgangspunt van JURIDISCH voor de pilot. Recht en rechter, en de termijn van dossiers na het einde van een account, legt een jurist vast voordat er betaald wordt; de tekst zegt dat zo |
| Buiten Europa | nagekeken op 20-12 bij de diensten zelf. Vercel: Vercel Inc. in de Verenigde Staten, de verwerking vooral daar, met het EU-U.S. Data Privacy Framework en de standaardcontractbepalingen (vercel.com/legal/privacy-policy en vercel.com/legal/dpa). Brevo: Brevo SAS in Parijs; gegevens kunnen naar de Verenigde Staten en India, met passende waarborgen (brevo.com/legal/privacypolicy). Waar Brevo de gegevens zelf bewaart, staat daar niet; dat staat in de verwerkersovereenkomst van Brevo (ACTIES-PASCAL 8) |
| De bewaartermijnen | de privacyverklaring belooft alleen wat de database doet. Migratie `0010_retention.sql`: de functie `purge_expired()` verwijdert een vraag via Contact en een aanmelding voor de pilot na een jaar (`retention_days_contact`), een regel van `mail_log` na negentig dagen (`retention_days_mail_log`) en een telling in `rate_limits` na een dag. pg_cron draait hem elke nacht om 03:15 UTC (`purge-expired`). Alleen de service role mag hem aanroepen |
| Cookies | de site bewaart nu alleen de keuze voor licht of donker, in de opslag van de browser. De tabel op Cookies noemt precies dat, zodat de controle van V.18 kan slagen. Bijgesteld bij V.17 (3.32): ook de plek op een pagina, per tabblad |
| Tijdens de pilot | Voorwaarden heeft bovenaan de regel dat Kordis in een besloten pilot draait (B1 5), zolang `siteMode` pilot is |
| Bewaren als pdf (B4 3) | een knop op de verwerkersovereenkomst opent het afdrukken van de browser. Bij afdrukken vallen de kop, de voet, de knop en Op deze pagina weg |
| Eerdere versies | komen er als er een tweede versie is |
| In het kort | bij een juridische tekst is alles voor de eerste `##` In het kort |

### 3.31 Besloten op 20-12: zelf tellen, en het beheer na M0

Dit vervangt Matomo Cloud en de melding voor toestemming (MASTERPLAN besluit 23, B05 10, COMPONENTS 7.5).

| Onderwerp | Besluit |
|---|---|
| Meten | geen Matomo. Elke pagina van de site die wordt bekeken, stuurt een bericht naar de functie `track-visit`, die een rij schrijft in `page_views` in het eigen project in Frankfurt. In de rij: de pagina, het moment, het domein van herkomst, telefoon of computer, en bij een klik op de primaire actie de plek van de knop. Geen cookie, niets in de opslag van de browser, geen adres van de verbinding, geen kenmerk van de browser |
| Toestemming | er wordt niets op het apparaat bewaard of gelezen, dus er komt geen melding voor toestemming. `ConsentBanner` en `ConsentSettings` vervallen. Of dat juridisch klopt, staat bij de vragen voor de jurist (JURIDISCH 7) |
| Waar het niet meetelt | de app achter het inloggen, de linkpagina's (het token staat in het adres), het beheer en `npm run dev`. Alleen `SiteFrame` roept `site/analytics.ts` aan |
| Misbruik | `track-visit` heeft een grens per adres van de verbinding via `rate_limits`, als afdruk die na een dag weg is (3.30). Bekende bots tellen niet mee |
| Bewaren | een rij van `page_views` gaat na dertien maanden weg, via `purge_expired()`. Zo is een jaar te vergelijken met het jaar ervoor |
| De privacyverklaring | krijgt een nieuwe versie, met de rij Bezoek aan de site zonder gegevens van de persoon |
| Lezen | tot het beheer er is met een script in `supabase/admin/`. Daarna het dashboard T4 |
| Het beheer | een eigen stap MB in het BOUWPLAN, direct na M0: T1 tot en met T5. Wie erin mag, is een eigen vlag voor Kordis zelf, los van de rollen van een onderneming. Dit vervangt de planning van 3.9 en M4.2 |
| Berichten maken | T5. Een artikel blijft een Markdown-bestand in `content/`. Opslaan in het beheer laat de functie `save-post` de kop controleren met hetzelfde schema als het bouwen en het bestand in de repo zetten via GitHub. Vercel bouwt de site opnieuw. Zo blijven het vooraf bouwen, de controle op bron en controledatum en de geschiedenis van elke versie. De sleutel van GitHub staat alleen als geheim in Supabase. GitHub kan een sleutel niet tot een map beperken: het is een sleutel voor alleen deze repository met alleen Contents, en de functie schrijft alleen in `content/blog/` en `content/uitleg/` (3.49) |
| Een concept | een artikel met `draft: true` in de kop wordt niet gebouwd |

### 3.32 Bij stap V.17

| Onderwerp | Besluit |
|---|---|
| Een rij | `page_views`: `viewed_at`, `path`, `referrer_host` (alleen het domein, leeg bij Direct of vanaf de eigen site), `entry` (de eerste pagina van een bezoek), `device` (`mobile` of `desktop`, gemeten aan de breedte van het scherm, kleiner dan 768 pixels is telefoon) en `cta` (de plek van de knop bij een klik op de primaire actie). De database weigert een pad of plek met andere tekens |
| Welke pagina's | alleen de routes van de soort site en legal. `_shared/analytics.ts` noemt ze; een test houdt die lijst gelijk met het register. Een linkpagina telt nooit, ook al gebruikt die `SiteFrame`: het token in het adres komt zo nooit in een rij |
| Wanneer | `SiteFrame` telt bij het openen en bij elke stap binnen de site, `PrimaryCta` bij een klik. Niet in `npm run dev`, niet in de tests en niet zonder `VITE_SUPABASE_URL` |
| Versturen | `fetch` met `keepalive`, zodat een klik nog aankomt als de volgende pagina laadt. Mislukt het, dan gebeurt er niets en ziet de bezoeker niets |
| Bots en misbruik | de user agent wordt alleen gelezen om bekende bots over te slaan en nooit bewaard. Hoogstens 300 tellingen per uur per adres van de verbinding, als afdruk in `rate_limits`. Daarboven antwoordt de functie hetzelfde, maar schrijft niets |
| Bewaren | dertien maanden, `retention_days_page_views` 395, in `purge_expired()` |
| Lezen | `supabase/admin/bezoek.sql`, alleen lezen, tot het dashboard T4 er is |
| De privacyverklaring | versie pilot 0.2, met Bezoek aan de site bij Welke gegevens (gerechtvaardigd belang) en bij Hoe lang (dertien maanden) |
| Cookies | versie pilot 0.2. Bij het nakijken bleek dat React Router per tabblad bewaart waar je op een pagina was (`react-router-scroll-positions`, in de opslag voor dat tabblad). Dat stond er niet; nu wel. De zin over toestemming is weg, want er komt geen melding |

### 3.33 Bij stap V.18

| Onderwerp | Besluit |
|---|---|
| Dicht voor zoekmachines | besloten door Pascal op 20-12: zoekmachines vinden de site nog niet. Een schakelaar, `searchEngines` in `site/config.ts`, staat op `closed`. Dan zegt elke pagina `noindex, nofollow`, stuurt `vercel.json` de header `X-Robots-Tag: noindex, nofollow` (ook voor de lijst, de feed en robots.txt, die geen HTML zijn), en wijst robots.txt niet naar de lijst van pagina's. robots.txt verbiedt niets: een zoekmachine moet de pagina kunnen lezen om `noindex` te zien. Openen is een besluit van Pascal: de schakelaar op `open` en de header uit `vercel.json`; de controle na het bouwen stopt als die twee niet bij elkaar passen |
| Het adres van de site | `SITE_ORIGIN` in `site/config.ts`, nu `https://kordis-iota.vercel.app`. Het vaste adres van een pagina, de lijst en de feed komen daaruit. Bij het domein verandert het daar |
| De kop van een pagina | `site/seo.ts` maakt hem voor elke vooraf gebouwde pagina: titel, omschrijving, het vaste adres (zonder schuine streep aan het eind en zonder `?`), `og:title`, `og:description`, `og:url`, `og:type`, `og:site_name`, `og:locale` en `twitter:card`. Een afbeelding voor een gedeelde link komt later (ACTIES-PASCAL) |
| Het patroon van de titels | `{pagina} \| Kordis` (`site.meta.title`). Home en Backstage hebben een hele titel van zichzelf. Een artikel en een juridische tekst nemen de titel uit hun kop. De teksten staan in TEKSTEN-SITE 15 |
| `noindex` als standaard | `root.tsx` geeft `noindex, nofollow` aan elke pagina zonder eigen `meta`: een onbekend adres, een pagina achter een link, de app. React Router gebruikt alleen de `meta` van de diepste route, dus een eigen `meta` vervangt die standaard. Een artikel dat niet bestaat geeft zelf `noindex`, ook na het hydrateren. Een echte 404 kan pas bij stap 0.3 |
| De lijst van pagina's | `/sitemap.xml`: de pagina's van de soort site en legal zonder parameter, en elk artikel van Backstage. Met een datum: een bericht de dag van plaatsen, uitleg de dag van nakijken, een juridische pagina de dag waarop hij geldt. Geen linkpagina, geen concept, geen `/leren` |
| De feed | `/feed.xml`, RSS 2.0, met alle artikelen van Backstage in de volgorde van Backstage, het nieuwste eerst. Backstage en elk artikel noemen hem in de kop |
| De drie bestanden | routes zonder pagina in `site/files/`, vooraf gebouwd. Ze staan als `files` in `core/routing/paths.ts`, apart van de pagina's: ze hebben geen code uit PAGINALIJST. Dat is eenvoudiger dan een nieuwe soort in het register, zoals voorgesteld; de tests van het register blijven gelijk. React Router schrijft er een `.data`-bestand naast; dat is onschuldig |
| Concepten | `draft: true` in de kop, gelezen als YAML (`isDraft`), net als de rest van de kop. Het bestand wordt nagekeken, maar staat nergens: niet vooraf gebouwd, niet op Backstage, niet in het aantal voor het menu, niet in de lijst of de feed. De plugin zet voor een concept `null` in de bundel, zodat de tekst ook niet in de JavaScript van de site staat; de controle na het bouwen kijkt dat na. Bij een proef met een concept op 20-12 stond de tekst nergens in `build/client` |
| De controle na het bouwen | `scripts/check-build.mjs`, de laatste stap van `npm run check`. Elke vooraf gebouwde pagina heeft een titel, een omschrijving, het vaste adres en `og:title`; `noindex` past bij de schakelaar; de pagina voor een onbekend adres heeft `noindex`; de lijst noemt precies de gebouwde pagina's; de feed heeft een item per artikel |
| Toetsenbord | de eerste stop is Naar de inhoud, naar `<main id="inhoud">`, zichtbaar zodra hij focus krijgt. `inhoud` is een gereserveerd anker: een kop van welk niveau ook met een anker dat de pagina zelf gebruikt, laat het bouwen stoppen. Escape sluit een menu en zet de focus terug op de knop. Een menu sluit ook als de focus eruit gaat. De knoppen in de kop zijn 44 pixels (DESIGN) |
| Koppen | een voorbeeld uit de app op de site toont een groep in een lijst als gewone regel (`ListGroup heading="p"`), zodat de koppen van de pagina geen niveau overslaan. De tegels op Functies zijn een h3 |
| Contrast | `--text-muted` is in licht `#6B7282` (was neutral-500) en in donker `#7F8799` (was `#7C8496`), zodat het 4,5 haalt op de vlakken surface, sunken en raised. DESIGN is bijgewerkt. Op het blauwe vlak van een gekozen categorie op Backstage haalt het grijs dat niet; daar staat het aantal in `text-interactive` |
| Op een telefoon | een lange titel breekt met een afbreekstreepje (Verwerkersovereenkomst). De schets van een ploeg op Planning heeft kleinere bolletjes. Elke pagina past nagemeten in 375 pixels |
| De melding "script tag" | alleen in `npm run dev`: daar bouwt React de pagina in de browser en ziet het het script voor licht en donker. In de gebouwde site staat dat script al in de HTML. Geen wijziging |
| Het icoon | `public/favicon.svg`, een K in de kleur van het merk. Makkelijk te vervangen |
| Nagelopen in een schone browser | op 20-12, op de gebouwde site: na de pagina's, een klik op licht en donker en een stap terug staan er geen cookies, in de opslag alleen `kordis-theme` en per tabblad `react-router-scroll-positions`, en niets in IndexedDB, de cache of service workers. Dat is de tabel op Cookies |

### 3.34 Nalopen op consistentie, na V.18

Besloten door Pascal op 20-12: pagina's van dezelfde soort zien er hetzelfde uit.

| Onderwerp | Besluit |
|---|---|
| Een breedte | `pageWrap` in `site/blocks/Section.tsx`: 1120 pixels met 24 pixels aan de zijkant, net als de kop en de voet. De pagina's om te lezen (juridisch, Backstage, een artikel) hadden 32 pixels en stonden 8 pixels verder naar rechts |
| De juridische teksten | alle vijf hebben In het kort, genummerde kopjes, Op deze pagina en Bewaar als pdf. Impressum kreeg vier kopjes (versie pilot 0.2), Cookies nummers (pilot 0.3); de inhoud is gelijk. Een bijlage heet Bijlage en heeft geen nummer. In het kort is bij Privacy een tabel (B2 2) |
| De opening van een module | de naam als titel, de stand eronder als label, een zin als inleiding en een beeld ernaast: Mensen en dossiers (een voorbeeld uit de app) en Planning (een schets). Een module die beschikbaar is, heeft de primaire actie in de opening. Planning niet, zolang de stand Volgende stap is (A04 4) |
| Een label in de opening | een vorm: rond, 15 pixels (`heroLabelSize`). De stand van een module (`RoadmapStageBadge size="hero"`) en een regel als Gratis, en dat blijft zo (`HeroLabel`) |
| Een beeld in de opening | Home, Functies, de twee modules en de drie pagina's per doelgroep hebben een beeld naast de tekst. Prijzen, Veelgestelde vragen en Backstage niet: daar is de inhoud zelf het beeld. Contact en Aanmelden hebben het formulier |
| Het slotblok | overal de paarse knop op het donkere vlak; Prijzen had een witte |

### 3.35 Bij stap 0.1

| Onderwerp | Besluit |
|---|---|
| TanStack Query | `@tanstack/react-query` 5.108.9, vast. Bij 0.1 alleen het type voor `Async`; de client komt bij 0.2 |
| `Async` | `skeleton` is altijd verplicht; `empty` is verplicht zodra er `isEmpty` is (twee vormen van de props). Mislukt: `ErrorState` met de vaste tekst en Probeer het opnieuw, niet te vervangen. Geen gegevens: de vaste zin van 6.3, of `notFound` met een weg terug. `Async.types.test.tsx` is de controle van het BOUWPLAN: `tsc` faalt als het skelet optioneel wordt |
| `EmptyState` en `ErrorState` | de vorm van DESIGN 4.8. Een fout heeft de rand `--alert-br`, nooit rood of oranje |
| `Modal` | het `<dialog>` van de browser. Bij openen gaat de focus naar het eerste wat te bedienen is na de titel (in een bevestiging: Annuleren, nooit het werkwoord); bij sluiten terug naar wat het opende. Escape en een klik naast het venster sluiten het via `onClose`. 440 pixels; onder 560 pixels onderaan, over de hele breedte |
| `ConfirmDialog` | de knop is het werkwoord uit de titel. Tijdens `onConfirm` wachten beide knoppen en sluit het niet. Mislukt het, dan blijft het open met de algemene fouttekst erin (6.2) |
| `Dropdown` | het patroon van een menuknop: pijltjes, Home, End, Escape. Na een keuze of Escape gaat de focus terug naar de knop; het menu sluit als de focus eruit gaat. Gevaar in `--danger-fg`. DESIGN heeft geen vorm; het is de vorm van een knop en een vlak in `--surface-overlay`. Het menu begint aan de linkerkant van de knop en opent naar rechts; met `align="end"` lijnt het rechts uit, voor een menu aan het eind van een rij (nagekeken door Pascal) |
| `Tabs` | de vorm van DESIGN 4.10. Alleen het gekozen tabblad staat in de volgorde van Tab; de pijltjes, Home en End kiezen meteen. `tabPanelProps(key)` koppelt het paneel |
| `Switch` | `role="switch"`, met het label ernaast dat ook klikbaar is en een verborgen veld met de `name`. Uit is grijs, aan de kleur van het merk, nooit groen. DESIGN heeft geen vorm |
| `useToast` | `ToastProvider` met een plek voor de meldingen (`aria-live="polite"`, de naam Meldingen): rechtsonder, onder 560 pixels onderaan. `confirm` gaat na vier seconden weg en wacht zolang de muis of de focus erop staat; `problem` blijft tot je hem sluit, met Probeer het opnieuw bij `onRetry`. Ten hoogste drie tegelijk. Het provider komt bij 0.6 in `AppFrame`; buiten een provider is `useToast` een fout |
| `PersonStepRow` | twee kolommen en de ene knop (Pascal, 20-12: vijf en daarna drie kolommen waren te vol). Links de persoon, met daaronder de rol en de dagen in een regel (`Lichttechnicus · 02-03 tot en met 04-03-2027`: het jaar een keer als beide dagen erin vallen, een dag een keer). Zonder rol of dagen staat daar het bedrijf met de plaats. Rechts de stand, met wat ontbreekt eronder. Op een telefoon breekt de regel tussen de woorden, nooit in een datum, en staat de stand op een eigen regel (`ListRow` met `stackOnPhone`) |
| `DeadlineRow` | een vlakje met een icoon per soort ervoor: certificaat, verzekering, buitenland, reageren (iconen uit `lucide-react`). De kleur hoort bij de stand: neutraal, dichtbij in de kleur van het merk, verlopen met de rand en het icoon in `--alert-fg`, ontbrekend een leeg vlakje met een gestippelde rand. Nooit groen of oranje (Pascal, 20-12: het oogde saai) |
| Teksten | alles uit `common`; nieuw is `common.notifications` (TEKSTEN-APP-M0) |
| De catalogus | `/_dev/ui` toont de nieuwe bouwstenen in `src/dev/AppPrimitivesCatalog.tsx`, met elke stand van `Async` |

### 3.36 Bij stap 0.2

| Onderwerp | Besluit |
|---|---|
| De client | `@supabase/supabase-js` 2.120.1, vast. `core/data/supabase.ts` maakt een client in de browser, alleen met de publieke sleutel, de eerste keer dat hij gevraagd wordt. Tijdens het vooraf bouwen en zonder instellingen is er geen client. Inloggen met de PKCE-flow (`flowType: "pkce"`), zodat de link om een wachtwoord te herstellen een code draagt en geen sessie (0.4) |
| De site laadt de client niet | `callFunction` blijft een gewone `fetch`, met de optie `accessToken`. De app gebruikt `useCallFunction()` uit `core/auth/session.ts`, die het verse token meestuurt. eslint verbiedt `site/` om `core/data/supabase`, `core/auth/session`, `core/auth/activeParty` of `@supabase/` te importeren. `check-build` faalt als een script van een vooraf gebouwde pagina de code van het inloggen bevat (nagekeken met een tegenproef) |
| De foutcodes | `core/data/functionError.ts`: `errorText(error)` geeft een sleutel uit `common.error`. `not_found`: bestaat niet of mag niet, een tekst. `rate_limited`: met de minuten, zonder minuten de algemene tekst. `cannot_hire`: de reden `cancelled`, `pilot_ended` of `free_used`, met `modulesLink`; een andere reden de algemene tekst. Alle andere codes en elke onbekende code: de algemene tekst. `invalid_input` met een veld zet het formulier onder het veld. `conflict`, `locked`, de codes van een link en `wrong_account` krijgen hun eigen tekst met de pagina's die ze nodig hebben |
| TanStack Query | `core/data/queryClient.ts`: een nieuwe poging bij een fout, nooit bij `NotFoundError`; gegevens gelden 30 seconden; niet opnieuw ophalen bij terugkeren naar het tabblad; een handeling nooit opnieuw. De provider komt bij 0.6 in `AppFrame` |
| De sessie | `core/auth/session.ts`: een store voor de hele app, gevoed door `onAuthStateChange`, zodat een sessie die verloopt of in een ander tabblad eindigt overal meteen geldt. `useSession()` geeft laden, uitgelogd of ingelogd met id en e-mailadres. Het token staat niet in de store: `accessToken()` vraagt het vers op, zodat Supabase het eerst vernieuwt. `signOut()` |
| De onderneming waarvoor je werkt | `core/auth/activeParty.ts`, met het type `ActiveParty` uit COMPONENTS 5.4 in `core`, zodat `app/navigation.ts` het gebruikt. Het leest de actieve lidmaatschappen met hun onderneming en de modules die vandaag aan staan, met je eigen rechten. Welke geldt: de onthouden onderneming als je er nog lid van bent, anders die waarvan je eigenaar bent, anders de eerste waar je bij kwam. De keuze staat in `localStorage` onder `kordis-org`. `switchParty` onthoudt de keuze en gooit alles weg wat voor de andere onderneming is gelezen; `forgetParty` bij uitloggen gooit alles weg. De modules zijn hier tekst, omdat `ModuleKey` in `site/` staat |
| Cookies | na het inloggen bewaart de browser de sessie van Supabase en `kordis-org`. De twee regels komen bij 0.4 in de tabel op Cookies, met een nieuwe versie, voordat iemand kan inloggen |
| Teksten | geen nieuwe |

### 3.37 Bij stap 0.3

| Onderwerp | Besluit |
|---|---|
| Fouten opvangen | Zelf, in Supabase, in plaats van Sentry (besloten door Pascal op 20-12): geen nieuwe partij en geen kosten. Bij een onverwachte fout stuurt `core/data/reportError.ts` een bericht naar `report-error`, dat een rij schrijft in `client_errors` (migratie `0012`). Beveiliging aan en geen enkele regel: alleen de functie schrijft. Begrensd op 30 per uur per verbinding, en ten hoogste tien per keer dat een pagina laadt. Geen meldingen per mail en geen groepering zoals Sentry; dat kan later in het beheer |
| Wat er meegaat | het kenmerk, de foutmelding (ingekort tot 300 tekens), de regels van de stack zonder host en zonder query, het patroon van de pagina (de id van de route, nooit het adres zelf, dat een token kan bevatten), de versie (de commit op Vercel, `dev` elders), de browser en telefoon of computer. Een e-mailadres, een getal van zes cijfers of meer en een lange reeks als een token worden vervangen, in de browser en opnieuw in de functie (`_shared/clientErrorClean.ts`, zonder zod, zodat de site niet zwaarder wordt). Geen sessie en geen adres van de verbinding |
| Bewaren | negentig dagen, `retention_days_client_errors`, via `purge_expired()`. De privacyverklaring is versie pilot 0.3 met de rij Fouten in de app. Lezen met `supabase/admin/fouten.sql` |
| Het kenmerk | acht tekens zonder 0, O, 1 en I, zodat het over de telefoon kan. Staat op I3 |
| Bestaat niet | `notFound()` in `core/routing/notFound.ts` gooit `NotFoundError`, dezelfde fout die `queryClient` niet opnieuw probeert. `isNotFound` herkent die en een 404 van de router. De `ErrorBoundary` in `root.tsx` toont dan I1, precies dezelfde pagina als bij een onbekend adres (de controle in `root.test.tsx`). I1 wordt nooit gemeld |
| Waar het staat | het bericht in `core/patterns/system/` (`SystemMessage`, `NotFound`, `Forbidden`, `ErrorMessage`), met de links als props. `root.tsx` zet het in `SiteFrame`; de app krijgt bij 0.6 haar eigen kader. `BlockBoundary` en `OfflineBar` in `core/ui`; de balk komt bij 0.6 in `AppFrame` |
| Ingelogd of niet | `core/auth/storedSession.ts` kijkt of de opslag een sessie van Supabase heeft, zonder de client te laden. Alleen een hint voor de knop: naar je startpunt of naar Home. De beveiliging hangt er niet van af |
| Hydrateren | De terugvalpagina van de host is leeg. De `ErrorBoundary` tekent tijdens het hydrateren ook niets en meteen daarna de systeempagina. Zo gooit React de pagina niet weg (de fout #418 die er sinds V.18 was) |
| I3 | De tekst zegt dat het laatste mogelijk niet is opgeslagen. "Wat je had ingevuld is bewaard" komt pas als automatisch bewaren dat weet (M2). Probeer het opnieuw laadt de pagina opnieuw |
| Teksten | de vijftien sleutels `system.*` uit TEKSTEN-APP-M0 8, in de nieuwe naamruimte `system`. Geen nieuwe teksten |

### 3.38 Bij stap 0.4

| Onderwerp | Besluit |
|---|---|
| De mails over een account | Een Send Email Hook: de functie `auth-email`. Supabase roept hem aan in plaats van zelf te mailen; hij stuurt met Brevo onze teksten en schrijft in `mail_log`. Alleen een aanroep met de handtekening van Supabase telt (`_shared/webhook.ts`, Standard Webhooks, ten hoogste vijf minuten oud). Een soort mail die nog niet gebouwd is, wordt geweigerd, zodat Supabase nooit zijn eigen tekst stuurt. Stap 0.5 voegt het bevestigen van een adres toe. Aanzetten doet Pascal (ACTIES-PASCAL 3.6) |
| De link voor een nieuw wachtwoord | `/wachtwoord-herstellen?token_hash=...`, gecontroleerd met `verifyOtp`. Werkt ook als de mail op een ander apparaat wordt geopend, anders dan de standaard van Supabase (PKCE). De link wijst altijd naar een adres uit `SITE_ORIGINS`. Het token gaat meteen uit de adresbalk |
| Na het opslaan | `updateUser`, daarna `signOut` voor de andere sessies. De melding dat het wachtwoord is gewijzigd komt via de hook (`password_changed_notification`), als Pascal die melding in Supabase aanzet. De bevestiging `auth.reset.done` geeft de pagina door aan het startpunt; `AppFrame` toont hem vanaf 0.6 |
| Terug naar waar je was | `core/auth/returnTo.ts`: het pad staat in `sessionStorage` onder `kordis-return`, nooit in de link. Alleen een pad van de app of van een linkpagina telt; `//`, een ander domein, een pagina van de site of van het inloggen niet. Het pad wordt pas vergeten als iemand op weg is |
| Het startpunt | E1 voor een bedrijf, F1 voor een zzp'er, ook voor een zzp'er die zelf inhuurt (`startOfParty` in `core/auth/signIn.ts`, sinds 2.17, ARCHITECTUUR 3.79) |
| Een melding voor alles | `invalid_credentials` van Supabase geldt voor een onbekend adres en voor een fout wachtwoord: een tekst, `auth.login.wrong` (de controle in `auth.test.tsx`, en op het project nagekeken met een onbekend adres). Wachtwoord vergeten toont altijd dezelfde bevestiging |
| Te veel pogingen | Supabase zegt niet hoe lang. Inloggen: 5 minuten, de duur van de begrenzing in Supabase. Een link vragen: 1 minuut. Beide staan op een plek, in `core/auth/signIn.ts` |
| Het wachtwoord | `PasswordField` in `core/ui`: een veld, tonen en verbergen, de kenmerken voor een wachtwoordbeheerder (`username`, `current-password`, `new-password`). Bij C6 een aanwijzing: te kort, makkelijk te raden of sterk genoeg. Minstens twaalf tekens, gelijk aan Supabase. Staat er een fout, dan zwijgt de aanwijzing |
| `AuthFrame` | `core/layout/AuthFrame.tsx`: een smalle kaart in het midden. Om de pagina's van groep C staan de kop en de voet van de site, zodat je overal verder kunt (keuze van Pascal, 20-12). Dat doet een layout-route, `site/frame/SiteLayout.tsx`, zodat de module van het inloggen de site niet importeert. Deze pagina's tellen geen bezoek (`SiteFrame count={false}`). Het woordmerk staat in `core/ui` |
| De wachtwoordbeheerder | Inloggen heeft `username` en `current-password`. C6 heeft naast `new-password` een verborgen veld `username` met het adres van het account, zodat een wachtwoordbeheerder het goede item bijwerkt |
| Inloggen in de kop | De kop van de site heeft Inloggen, breed naast de schakelaar en op een telefoon in het menu. Het account van wie is ingelogd komt erbij met de app |
| Teksten per deel | De naamruimte `auth` laadt met de pagina's van groep C (`core/i18n/auth.ts`); de typen kennen hem vanaf het begin. `check-build` faalt als zijn teksten in een bestand van de site staan |
| Cookies | versie pilot 0.4, met vier rijen voor het inloggen: de sessie, de onderneming (die blijft na uitloggen, zodat de laatst gekozen opent, C1 4), de pagina waar je heen wilde, en de controle van een aanvraag die Supabase even bewaart |
| Teksten | `auth.login.expired` en `auth.frame.back` erbij in TEKSTEN-APP-M0 |

### 3.39 Bij stap 0.5

| Onderwerp | Besluit |
|---|---|
| Registreren zonder aanmelden bij Supabase | Zelf aanmelden staat uit (3.4). `register-account` maakt de gebruiker met de beheerdersingang van Supabase (`generate_link`, soort `signup`): onbevestigd, en zonder mail van Supabase. De functie stuurt zelf `mail.auth.confirm` via Brevo, met de link `/e-mail-bevestigen?token_hash=...`. C3 4 is daarop aangepast |
| Alles of niets | De databasefunctie `register_account` (migratie 0013) maakt in een transactie het profiel, de onderneming, de eigenaar, bij een pilotbedrijf de kern tot 30-09-2027, de akkoorden met hun versie en het adres van de verbinding, en zet de uitnodiging op gebruikt. Mislukt dat, dan haalt de functie de gebruiker weer weg. Alleen de service role roept hem aan |
| Een adres met een account | `account_email_taken` kijkt het na. Dan maakt de functie niets, stuurt `mail.auth.exists` en geeft hetzelfde antwoord als bij een nieuw adres. Een bestaand account wordt nooit aangeraakt |
| De link van de uitnodiging | Vanaf 0.7 `/uitnodiging/<token>` (D1 9.1, ARCHITECTUUR 3.41). D1 bewaart het token voor dit tabblad onder `kordis-invite` en opent C3 zonder token in het adres. C3 neemt de oude vorm `/registreren/bedrijf?uitnodiging=<token>` nog aan, voor een link die met het script van 0.5 is gemaakt. Tot het adres is bevestigd blijft het token in het tabblad. Voor het formulier kijkt C3 de uitnodiging na |
| Een uitnodiging maken | Vanaf 0.7 met `scripts/invite-pilot.mjs` en de functie `invite-pilot` (ARCHITECTUUR 3.41). Het SQL-script van 0.5 is weg. Alleen de afdruk van het token staat in de database |
| De pilot in de browser | `registrationMode` in `core/auth/registration.ts` is `invite_only`, gelijk aan de standaard van `register-account` (geheim `REGISTRATION_MODE`). Een test houdt ze gelijk. Zonder geldige uitnodiging tonen C2 en C3 de uitleg en de knop naar de aanmelding |
| Het nummer per land | `_shared/registration.ts`, gedeeld door het formulier en de functie: Nederland acht cijfers (`kvk`), Belgie tien cijfers, met of zonder BE (`kbo`), Duitsland DE met negen cijfers als `ust_id` en anders `tax_number`, met het Handelsregister niet verplicht, een ander land het registratienummer (`other`) en een btw-nummer dat niet verplicht is. Spaties en punten mogen. Een ander land heeft de landcode `ZZ` tot H2 een land laat kiezen |
| De sector | DATABASE kent er een: evenementen, door migratie 0013 in de tabel gezet. Zolang er een is, vraagt C3 het niet |
| De akkoorden | Bij elk vinkje een link die in een nieuw tabblad opent. De pilotafspraak heeft geen pagina en klapt open onder zijn vinkje. De versies komen uit `_shared/legal.ts`. Privacy pilot 0.4 noemt de akkoorden en het adres van de verbinding |
| C4 | De link bevestigt met `verifyOtp` en logt in op het apparaat waar hij opent. Stuur de mail opnieuw loopt via Supabase (`resend`), dat `auth-email` aanroept met de soort `signup`. Daarna een minuut wachten, de grens van Supabase. Zonder link en zonder adres gaat C4 naar Inloggen |
| Begrenzen | Een account maken 10 keer per uur per afzender en per adres, een uitnodiging nakijken 30 keer |
| Cookies | versie pilot 0.5, met de rij voor de uitnodiging. Bij 1.3 pilot 0.6, met de rij voor het concept van de intake |
| Teksten | `auth.register.number.vat` en de vier `auth.register.read.*` erbij in TEKSTEN-APP-M0 |
| Nog niet getest op het project | Zonder domein en Brevo komt geen mail aan, dus de link uit de mail is alleen door de tests nagekeken |

### 3.40 Bij stap 0.6

| Onderwerp | Besluit |
|---|---|
| Het menu | `app/navigation.ts`: `buildNavigation` geeft de onderdelen in de volgorde van COMPONENTS 5.4. Bedrijf: Startpunt, Projecten, Uitvragen, Dossiers, Netwerk, Agenda. Zzp'er: Paspoort, Klussen, Uitvragen, Opdrachtgevers, Agenda. Zzp'er die zelf inhuurt: Paspoort, Klussen, Projecten, Uitvragen, Dossiers, Netwerk, Opdrachtgevers, Agenda. Voor iedereen Te ondertekenen en Meldingen, onderaan Instellingen. Uitvragen bij een zzp'er is een onderdeel en wijst naar F7; de twee tabbladen komen met E13 |
| De rol in het menu | Projecten met `project.manage`, Dossiers met `dossier.view`, Netwerk met `network.view`, Uitvragen bij een bedrijf met `inquiry.manage`. Een recht op eigen projecten telt mee. Een medewerker ziet Startpunt, Agenda, Te ondertekenen, Meldingen en Instellingen |
| Alleen wat gebouwd is | `builtPages` in `app/navigation.ts`. Een test houdt elke sleutel daarin gelijk aan een route. Bij 0.6 alleen Startpunt; elke stap zet zijn pagina erbij. Sinds 2.17 staat ook Dossiers erin. `startOf` kiest het paspoort voor een zzp'er |
| Tellers | De rail kan ze tonen. Geteld wordt er pas met Te ondertekenen en Meldingen |
| De rail | 240 pixels, 52 ingeklapt, onder 640 altijd ingeklapt met de naam als tooltip. Ingeklapt onthoudt de browser niet, zodat er geen rij op Cookies bij komt |
| De wisselaar | Bovenaan de rail. Met een onderneming geen knop. De rol uit `common.role` alleen bij een bedrijf. Wisselen gooit de gegevens weg en gaat naar het startpunt van de andere onderneming. `Dropdown` kreeg `block` en `buttonClassName` |
| AppLayout | `app/AppLayout.tsx` is de route om de pagina's van de app, met TanStack Query, de meldingen, de balk zonder verbinding, de sessie en de onderneming (`app/party.tsx`). De teksten van de app laden per deel (`app`). Zonder onderneming gooit hij een fout, die I3 toont. `check-build` kijkt dat de teksten van de app niet in de site zitten |
| De bewakers | `RequireSession` stuurt naar Inloggen en onthoudt de pagina; een sessie die hier afliep, toont daar `auth.login.expired`. `RequireParty` stuurt naar je eigen startpunt. `RequireRole` en `RequireModule` tonen I2. Dat laatste volgt I2 in plaats van COMPONENTS 6.5, dat is aangepast. Een pagina krijgt een bewaker via een route om zich heen in `routes.ts` |
| De naam van de eigenaar | Een medewerker mag de leden en hun profielen niet lezen. `org_owner_name` (migratie 0014) geeft alleen de naam van de eigenaar, en alleen aan een lid. Voor I2 |
| PageShell | De props uit COMPONENTS 5.2. De titel in de tab is `app.meta.title`. De handeling staat rechtsboven en op een telefoon in de balk onderaan; de andere plek is verborgen. Het frame is altijd 1180 pixels; `content` (720) en `form` (560) zijn de breedte van de kolom zelf, links in dat frame (3.120). `PageShell` heeft geen `help`; een pagina zet een `HelpLink` zelf waar hij hoort (3.120) |
| Can en HireGate | In `core/auth`, omdat een module niet uit `app/` mag importeren. `Can` kijkt bij eigen projecten in `project_leads`. `hireState` bepaalt de stand uit de kern en de gratis dossiers; `no_role` geeft geen knop. `Button` kreeg `aria-describedby` voor de reden |
| De catalogus | `/_dev/ui` toont de rail voor vier soorten, PageShell en HireGate. `src/dev` mag daarvoor uit `app/` importeren |
| Uitloggen | Komt met Account (H1, stap 0.8) |
| Teksten | `app.nav.label`, `app.nav.group.work`, `app.meta.title`, `app.hire.freeLeft` en `common.skipToContent` erbij in TEKSTEN-APP-M0 |

### 3.41 Bij stap 0.7

| Onderwerp | Besluit |
|---|---|
| Een route voor beide uitnodigingen | `/uitnodiging/:token` (D1 9.1). Dat volgt D1 in plaats van de keuze bij 0.5 (3.39, aangepast). Er was nog geen mail met de oude link verstuurd |
| Het kader | `core/layout/LinkPageFrame`: een smalle kop met het woordmerk en het adres van wie is ingelogd, geen menu van de site of de app, en de voet uit `link.footer` (D00 2, COMPONENTS 5.3). De browser geeft het adres met het token niet door (`no-referrer`). De pagina's van de nieuwsbrief houden de kop en de voet van de site |
| De standen | `core/patterns/link/LinkPage` met de standen van D00 3 als type: laden, open, verlopen, gebruikt, ingetrokken, bestaat niet, geblokkeerd, ingelogd als een ander en mislukt. Verlopen en ingetrokken zonder naam van een afzender tonen de tekst van een link die niet bestaat. Bij een pilotbedrijf is er geen afzender om te noemen, dus ook geen knop voor een nieuwe link |
| Eerst een account | `InlineAccountStep`: voornaam, achternaam en wachtwoord, het adres van de link vast. `accept-org-invite` maakt dan een bevestigde gebruiker, want de link is het bewijs (D00 4), en de pagina logt daarna in. Mislukt het lidmaatschap, dan gaat de gebruiker weer weg. Wie al een account heeft, logt eerst in en komt terug op dezelfde link |
| De functies in de database | Migratie 0015: `invite_token` (doel, ingetrokken, gebruikt, verlopen; een ander doel telt als poging, na vijf is het token ingetrokken en heet het geblokkeerd), `invite_view`, `create_org_invite`, `create_pilot_invite`, `accept_org_invite`, `decline_org_invite`, `request_new_invite`. Alleen voor de service role. Wie handelt, staat in `kordis.actor_id` voor de audit |
| invite-member | Met een sessie. Alleen een actieve eigenaar (`team.manage`), en de rol is planner, projectleider of medewerker. Al lid geeft `conflict`. Een open uitnodiging voor hetzelfde adres wordt ingetrokken. Veertien dagen geldig (`link_days_invite`). Hooguit dertig per uur per persoon. Het scherm komt met Team (H3, 0.10) |
| invite-pilot | Alleen met de sleutel met alle rechten, vergeleken in vaste tijd. `scripts/invite-pilot.mjs` vraagt die sleutel zonder hem te tonen; hij staat nooit in het repo of in een bestand. Een aanmelding met hetzelfde adres gaat op `invited`. De functie geeft de link terug, zodat je hem zelf kunt sturen zolang er geen mail uitgaat |
| accept-org-invite | Open, met het token in de body. Vier handelingen: bekijken, accepteren, afwijzen, een nieuwe link vragen. Per stand geeft hij alleen wat D00 toestaat. Hooguit dertig per uur per afzender en per handeling. Afwijzen en een nieuwe link geven de eigenaar een melding (`member_declined`, `link_requested`) en een mail; een nieuwe link vragen doet dat een keer per token |
| Twee ondernemingen | Wie al een account heeft, ziet `invite.member.secondOrg`, en met een eigen zzp-onderneming ook `invite.member.ownBusiness`. Na het accepteren onthoudt de browser het nieuwe bedrijf en gaat de app naar Startpunt |
| Bewaren | Een uitnodiging gaat negentig dagen na gebruik, intrekken of verlopen weg met de nachtelijke opruiming (`retention_days_invites`). Privacy is versie pilot 0.5, met de rij Uitnodigingen |
| De mails | `_shared/mail/inviteMails.ts`: `mail.invite.member`, `mail.invite.pilot`, `mail.member.declined`, `mail.link.requested`. De rol in de mail komt uit `common.role`, gedeeld met de mails. Zonder domein en Brevo gaat er geen mail uit |
| Gedeelde code | `_shared/session.ts` (de aanroeper uit zijn token), `_shared/admin.ts` (een bevestigde gebruiker, verwijderen, de sleutel nakijken), `_shared/linkToken.ts` (begrenzen en de codes) |
| Teksten | Wat een rol kan als eigen sleutel (`common.role.*.can`), `invite.member.usedWhat` en `invite.pilot.usedWhat`. De teksten van `link` en `invite` laden per deel. `check-build` kijkt dat ze niet in de site zitten |
| Open | D00 5 zegt dat de mail noemt hoe lang de link geldt. De mails in TEKSTEN-MAILS doen dat nog niet; de pagina wel |

### 3.42 Bij stap 0.8

| Onderwerp | Besluit |
|---|---|
| Eerst het wachtwoord | Voor een nieuw e-mailadres of wachtwoord kijkt `core/auth/account.ts` het huidige wachtwoord na door ermee in te loggen. Fout geeft de melding bij het veld en er gaat niets naar Supabase (H1 Klaar wanneer). Een test kijkt dat na |
| Een nieuw e-mailadres | `updateUser` met het nieuwe adres. Secure email change staat uit in Supabase: alleen het nieuwe adres bevestigt, het oude krijgt `mail.auth.emailOld` zonder link. De link gaat naar E-mail bevestigen (C4) met `type=email_change`, en daarna naar Instellingen met de melding `settings.account.email.done`. Tot de bevestiging toont H1 het adres met Stuur de mail opnieuw en Wijziging annuleren |
| Migratie 0016 | Een trigger houdt `profiles.email` gelijk met het adres bij Supabase zodra een wijziging is bevestigd, in kleine letters. `cancel_email_change()` wist de wijziging die loopt, alleen die van wie hem aanroept, want Supabase heeft daar geen aanroep voor. Een bezoeker mag hem niet aanroepen |
| De hook | `auth-email` kent de soort `email_change`: de link naar het nieuwe adres, het bericht naar het oude. Andere soorten blijven geweigerd |
| Naam en telefoon | Opgeslagen als je het veld verlaat en het veranderd is, rechtstreeks in `profiles`, zoals de beveiliging van die tabel toelaat. Een lege naam en een telefoonnummer met andere tekens dan cijfers, spaties, + en - worden bij het veld geweigerd. Een leeg telefoonnummer wordt niets. Voor- en achternaam gebruiken de labels van Registreren (`auth.register.firstName`, `auth.register.lastName`) |
| Taal | Alleen Nederlands, als vaste tekst. Een keuze komt pas met een tweede taal |
| Weergave | `core/ui/theme.ts`: licht, donker of zoals het apparaat, in de browser onder `kordis-theme`. Zoals het apparaat wist de keuze. De schakelaar van de site gebruikt dezelfde code. `ChoiceGroup` kan nu ook door een kop worden genoemd (`labelledBy`), zodat Weergave er niet twee keer staat |
| Ondernemingen | Elke onderneming met je rol; bij een andere de knop om te wisselen, die naar het startpunt van die onderneming gaat (`startOfParty`, gedeeld met Inloggen) |
| Uitloggen | Hier, of op alle apparaten (`scope: global`). Daarna vergeet de browser de onderneming en alles wat is opgehaald, en ga je naar Inloggen |
| Het menu | `modules/settings/settingsNav.ts` met wie wat ziet uit H1 3, als tabs onder de titel (`PageTabs`). Een onderdeel staat er pas als de pagina gebouwd is. Instellingen staat nu in de rail |
| Teksten | Van Instellingen per deel geladen (`core/i18n/settings.ts`). `check-build` kijkt dat ze niet in de site zitten. Nieuw: `common.saved`, `settings.account.language.nl`, `settings.account.password.wrong`, `settings.account.email.taken`, `settings.account.email.done`, `settings.account.phone.invalid` |

### 3.43 Bij stap 0.9

| Onderwerp | Besluit |
|---|---|
| Nieuwe kolommen | Migratie 0017: `trade_name`, `business_email`, `business_phone`, `signer_name`, `signer_title` in `organizations`, die de eigenaar zelf wijzigt, en `registration_checked_at`, die alleen een functie zet. `org_cards` toont de vijf nieuwe erbij. `legal_name` blijft voor de naam zoals die bij de KvK staat |
| Wie de pagina ziet | Alleen de eigenaar (H1 3, H2 5): de route zit in `app/guards/OwnerLayout` met `RequireRole` op `org.edit`, de anderen zien I2. Het open punt over een planner die leest blijft staan (H2 9) |
| Het land en het nummer | Alleen via `update-registration`: `checkRegistration` uit `_shared/registration.ts`, dezelfde regels als C3, en dan `registration_update`. Die kijkt na dat de aanroeper actief eigenaar is, zet het soort nummer bij het land en maakt de controle leeg. Een nummer dat niet bij het land past, weigert de tabel en daarmee de functie |
| De controle bij de KvK | `verify-registration` en `_shared/registrationCheck.ts`: alleen de eigenaar, alleen een Nederlands nummer, een keer per dag per onderneming (`registration_check_start`). De KvK niet bereikbaar telt niet als de controle van die dag. Gevonden: `registration_verified` zet de datum, alleen als het nummer nog hetzelfde is, en de pagina biedt aan de naam en het adres over te nemen; Opslaan bewaart ze. Niet gevonden of niet bereikbaar: de pagina zegt welke van de twee en blokkeert niets |
| De koppeling | `_shared/kvk.ts`: de Basisprofiel API van de KvK, met het bezoekadres van de hoofdvestiging. Zonder het geheim `KVK_API_KEY` is het antwoord "niet bereikbaar" en wordt de KvK niet gevraagd. `KVK_API_URL` alleen voor de testomgeving van de KvK. De aanvraag kost geld en ligt bij Pascal (ACTIES-PASCAL 5) |
| Na het registreren | `register-account` start dezelfde controle direct na het maken, bij een Nederlands nummer. Een fout heeft geen gevolg voor het account |
| Opslaan | Een formulier, een knop. Gelukt geeft een bevestiging onderin (`settings.org.saved`), ook na Land of nummer wijzigen. Na een nieuwe naam of handelsnaam staat erbij dat getekende documenten en vastgelegde dossiers de oude naam houden. Een leeg e-mailadres of telefoonnummer wordt niets |
| Wat nog niet | De sector staat er niet zolang er een is. Verzekeringen voor een bedrijf komen in M1; een zzp'er ziet de verwijzing naar zijn paspoort |
| Teksten | Nieuw: `settings.org.addressLine`, `settings.org.postalCode`, `settings.org.city`, `settings.org.contact.email`, `settings.org.contact.phone`, `settings.org.signer.name`, `settings.org.signer.title`, `settings.org.verify.found`, `settings.org.foreign`, `settings.org.saved`. De labels van het land en de nummers komen uit Registreren (`auth.register.*`). Een kop staat er niet als het veld eronder dezelfde naam heeft |

### 3.44 Bij stap 0.10

| Onderwerp | Besluit |
|---|---|
| Wie de pagina ziet | Alleen de eigenaar: de route zit in `OwnerLayout`, net als Onderneming. Een ander ziet I2 |
| Een eigenaar | Altijd precies een (de index `org_members_one_owner`). `set_member_role` maakt niemand eigenaar en wijzigt de eigenaar en de eigen rol niet; `remove_member` verwijdert de eigenaar en jezelf niet. Overdragen alleen met `transfer_ownership`. Databasetests N36 tot en met N43 |
| Geen losse update | Een rol en toegang zijn alleen via een functie te wijzigen (migratie 0018). Het recht van de eigenaar om `org_members` rechtstreeks te wijzigen is terug (CLAUDE.md: een status via een functie) |
| De lijst | `team_members` en `team_invites`, omdat profielen alleen de eigen rij tonen. Laatst ingelogd komt uit `auth.users`. De eigenaar staat bovenaan en heeft geen menu; bij jezelf staat Jij en is de rol niet te wijzigen |
| Een rol wijzigen | Een keuzelijst op de regel, geldt meteen, met een bevestiging onderin. De collega krijgt een melding `member_role_changed`; wat die zegt, komt met de pagina Meldingen |
| Toegang intrekken | Na een bevestiging. Het lidmaatschap gaat op niet actief; wordt de collega weer uitgenodigd, dan wordt hij weer lid (`accept_org_invite`) |
| Overdragen | In een venster met het wachtwoord, nagekeken zoals bij Account (3.42). Daarna ben je planner en ga je naar je startpunt |
| Uitnodigingen | Collega uitnodigen in een venster, met bij de rol wat die mag. Opnieuw sturen is `invite-member` opnieuw, die de oude link intrekt. Intrekken met `revoke_org_invite`. Een adres dat al in het team zit, geeft `settings.team.invite.conflict` |
| Wat een rol mag | De tabel van E00 1, om open te klappen, met een sleutel per regel (`settings.team.rights.row.*`) en per waarde. Als E00 verandert, verandert `components/team/roles.ts` mee |
| Niet nagekeken | Een planner die na de uitnodiging inlogt (H3 Klaar wanneer) wacht op de mail, dus op het domein en Brevo. De tests doen de rest |

### 3.45 Bij stap 0.11

| Onderwerp | Besluit |
|---|---|
| Wie de pagina ziet | Alleen de eigenaar, in `OwnerLayout`. Een zzp'er is de eigenaar van zijn eenmanszaak |
| In de vorm van de pilot | Geen betalen, geen facturen, geen opzeggen en geen blok Modules: er is nog geen betaaldienst en geen module openbaar. Een bedrijf ziet Wat je hebt met Mensen en dossiers en de pilot tot de datum van het recht op de kern (`org_entitlements`, `valid_until`). Zonder recht dat geldt: Je kunt alles lezen en exporteren |
| Aanzetten | Via de edge function `enable-hiring`, met sessie: het vinkje bij de verwerkersovereenkomst is verplicht (de knop staat uit zonder), de versie komt uit `_shared/legal.ts` en het adres van de verbinding gaat mee. `hiring_enable` legt het akkoord vast en zet `can_host_projects` aan in een keer. `enable_hiring` is niet meer voor de browser (migratie 0019) |
| Uitzetten | `disable_hiring`: niet zolang er een boeking verstuurd of geaccepteerd is waar de zzp'er opdrachtgever is en die nog niet voorbij is. Projecten en dossiers blijven bestaan |
| De gratis dossiers | Tien min `free_dossiers_used`. Bij twee of minder staat het in een melding op de pagina, bij nul staat er dat ze gebruikt zijn. De knop naar een abonnement komt met de betaaldienst. Heeft de zzp'er een recht op de kern, dan telt het niet |
| Het menu | Na aanzetten of uitzetten laadt de app de ondernemingen opnieuw. Projecten, Dossiers en Netwerk staan dan in `buildNavigation`; in de rail verschijnen ze als hun pagina's gebouwd zijn (3.40) |
| Teksten | Nieuw: `settings.modules.hire.confirm.read` en `settings.modules.hire.disabled` |

### 3.46 Bij stap B.1

| Onderwerp | Besluit |
|---|---|
| De vlag | De tabel `kordis_admins`, los van de rollen van een onderneming, met beveiliging per rij en zonder regels. `is_kordis_admin()` voor wie is ingelogd. Elke functie van het beheer (B.2 tot en met B.5) kijkt daar eerst; de schil alleen is geen beveiliging. Weghalen geldt meteen, niet pas na de sessie |
| Wie erin komt | Met `supabase/admin/beheerder.sql`, met het e-mailadres in Supabase gedraaid. Geen adres in het repo. Het testaccount `test-04@kordis-proef.invalid` is beheerder om te bekijken (op verzoek van Pascal, 20-12); dat gaat weg met het testaccount |
| Wie het niet mag | Een gewone gebruiker en wie niet is ingelogd, krijgen I1, precies de pagina van een adres dat niet bestaat. Ook zonder sessie geen sturen naar Inloggen: zo weet niemand dat er een beheer is. Je logt in bij `/inloggen` en opent daarna `/beheer`. Nergens staat een link naar het beheer |
| De schil | `AdminFrame` in `core/layout`: `AppFrame` met `Rail`, een eigen naam voor het menu (`navLabel`), geen wisselaar, en onderaan Naar je startpunt. `app/AdminLayout.tsx` leest de sessie en de vlag. Het menu staat in `modules/admin/adminNav.ts`, met alleen de gebouwde onderdelen |
| De route | `admin: /beheer`, pagina T1, soort `app`: niet vooraf gebouwd, niet in de lijst voor zoekmachines en nooit geteld. De andere routes van T komen met hun stap |
| Teksten | De naamruimte `admin`, per deel geladen, met zes sleutels in TEKSTEN-APP-M0 8a |
| Open punt voor B.2 | Een tweede stap bij het inloggen voor de beheerder. Besloten door Pascal op 20-12: de code uit een app (3.47) |

### 3.47 Bij stap B.2

| Onderwerp | Besluit |
|---|---|
| De code uit een app | Besloten door Pascal op 20-12. De app met de code (TOTP) van Supabase, zonder kosten. `is_kordis_admin()` vraagt nu de vlag en een sessie die de code heeft gehad (`aal2` in de sessie). Zo is het beheer ook langs de browser heen dicht zonder code |
| De stap | `admin_step()` zegt aan de schil: none (I1), enroll (een app koppelen), verify (de code) of ok. Alleen een beheerder hoort meer dan none. Koppelen: de QR-code van Supabase en de sleutel om over te typen; een koppeling die niet is afgemaakt, gaat eerst weg. Codes om te herstellen biedt Supabase niet: wie zijn telefoon kwijt is, haalt de koppeling weg in Supabase (ACTIES-PASCAL 6) |
| T1 | Twee tabbladen: Aanmeldingen en vragen, en Klanten (T01). Een aanmelding: Uitnodigen, Zet op Benaderd, Zet op Afgewezen, met een notitie. Een vraag: Zet op Beantwoord en Weer open. Antwoorden opent het eigen mailprogramma (`mailto:`); Kordis verstuurt dat antwoord niet |
| Uitnodigen | `invite-pilot` neemt naast de sleutel van het script ook de sessie van een beheerder met de code aan. Supabase kijkt het token na; daarna leest de functie `aal` uit hetzelfde token (`sessionAal`). `admin_pilot_invite` kijkt de vlag opnieuw na en schrijft het logboek. Is de mail niet verstuurd, dan staat de link erbij |
| Klanten | `admin_customers` zoekt op naam of nummer, vanaf twee tekens, hoogstens vijftig. `admin_customer` geeft de modules en de gebruikers met hun rol, nooit de inhoud van een dossier (BH-1) |
| Het logboek | Elke wijziging en elke keer dat de kaart van een klant opengaat, schrijft een rij in `audit_log` met de beheerder als `actor_id` en zonder `org_id`, dus geen klant leest hem. Acties: `admin_state`, `admin_invite`, `admin_view` |
| Standen | Gewone labels: Nieuw, Benaderd, Uitgenodigd, Afgewezen, Beantwoord. Geen groen of oranje |
| Teksten | 57 nieuwe sleutels in TEKSTEN-APP-M0 8a. `admin.empty.*` van B.1 zijn weg |

### 3.48 Bij stap B.3

| Onderwerp | Besluit |
|---|---|
| De functie | `admin_visits(blok, dagen)`, alleen na `is_kordis_admin()` en alleen met 7, 30 of 90 dagen. Een blok per aanroep (totals, days, pages, referrers, devices, cta), zodat elk blok apart laadt en apart mislukt met een eigen knop om het opnieuw te proberen (T04 4). Alleen tellingen, nooit een rij of een persoon |
| De dag | In Nederlandse tijd, Europe/Amsterdam. De periode begint om middernacht, vandaag telt mee. Een dag zonder bezoek staat er met 0 |
| Een bezoek | Een eerste pagina die niet vanaf de eigen site is geopend (`entry`), zoals in `bezoek.sql`. Onder het cijfer staat dat het een schatting is |
| Het verschil | Met de periode ervoor, even lang. Een pijl en een getal in de gewone tekstkleur, of Even veel |
| De titels | De database kent geen titels. `modules/admin/postTitles.ts` laadt alleen de artikelen uit de top tien, elk als eigen deel, zonder iets van de site |
| De grafiek | `LineChart` en `ShareBar` in `core/patterns` (COMPONENTS 4.12), ook in de catalogus op `/_dev/ui` |
| Het script | `supabase/admin/bezoek.sql` blijft, om zonder de app te kunnen kijken |
| Teksten | 25 nieuwe sleutels in TEKSTEN-APP-M0 8a |

### 3.49 Bij stap B.4

| Onderwerp | Besluit |
|---|---|
| De sleutel van GitHub | BOUWPLAN en 3.31 vroegen een sleutel die alleen in `content/` mag schrijven. Die bestaat bij GitHub niet. Het is een fine-grained sleutel voor alleen `DevCompassDirectory/kordis`, met alleen Contents (lezen en schrijven) en een einddatum, als geheim `GITHUB_CONTENT_TOKEN` in Supabase. De functie bewaakt de map: ze maakt het pad zelf uit de soort (blog of uitleg) en een adres van kleine letters, cijfers en streepjes, en weigert elk ander pad. Een test kijkt na dat geen code voor de browser de naam van het geheim noemt |
| De functie | `save-post` met drie handelingen: `list`, `get` en `save`. Lezen gaat ook via de functie, omdat concepten en net opgeslagen artikelen niet in de gebouwde site staan. Alleen met een sessie met de code (`aal2`), en de vlag nog eens nagekeken met `kordis_admin_check` (migratie 0023, alleen voor de service role). Gedeployed met `--no-verify-jwt`, zoals `invite-pilot` |
| De kop | Het schema staat in `_shared/contentSchema.ts` en de controle in `_shared/contentHead.ts`. De bouw (`compileContent`) en de functie gebruiken dezelfde code. Een kop die niet klopt wordt niet opgeslagen, en dan wordt GitHub niet aangeroepen. Een bericht dat verwijst naar een artikel dat niet in Uitleg staat, ook niet. Elke fout heeft een code, zodat de pagina een eigen tekst toont |
| Twee paden relatief | `core/content/schema.ts`, `types.ts` en `compile.ts` halen het schema met een relatief pad, omdat de plugin van de bouw ze laadt voordat de aliassen van Vite bestaan. Met een regel voor eslint erbij |
| De commit | Op naam van Kordis (`noreply@kordis.invalid`), met het bericht "Backstage: <titel>", rechtstreeks op `main` |
| Een conflict | `get` geeft de versie van het bestand (sha), `save` stuurt die mee. Antwoordt GitHub dat ze niet meer klopt, dan laadt de pagina de nieuwe versie en zegt dat. Een nieuw bericht met een adres dat al bestaat, krijgt zijn eigen melding |
| De verboden woorden | Een lijst in `_shared/wording.ts`, voor de tests van de site, het voorbeeld en `save-post`. Ze worden gemeld, niet geweigerd (T05 6): een tekst over regels mag zo'n woord uitleggen |
| Het voorbeeld | Met `compileContent` en `ProseParts`, zoals op de site. `Prose` staat daarvoor nu in `core/content/Prose.tsx`: een module mag `site` niet gebruiken, en een patroon mag `core/content` niet gebruiken |
| De routes | `/beheer/berichten`, `/beheer/berichten/nieuw` en `/beheer/berichten/:folder/:slug`. Met de soort in het adres, want hetzelfde adres kan in Backstage en in Uitleg staan, en zonder dat een bericht met de titel Nieuw botst |
| Velden die de pagina niet toont | `author`, `example` en `related` blijven zoals ze waren |
| Een dag | Een tekstveld met de vorm 2026-12-20, zoals de kop hem vraagt |
| Teksten | 53 nieuwe sleutels in TEKSTEN-APP-M0 8a |
| De indeling van een bericht | Een wens van Pascal bij B.4. Links de titel, de omschrijving en de tekst over de volle breedte, met drie weergaven: Schrijven, Voorbeeld en Naast elkaar. Daaronder de bronnen. Rechts een kolom die meeloopt met Publiceren (concept of op de site) en Over het bericht (adres, categorie, datum, regels, artikel in Uitleg, of versie en controledatum). `Field` kreeg de optie `wide` voor een lange tekst |
| De weg naar het beheer | Onderaan het menu van de app staat Beheer, boven Instellingen, alleen als `admin_step()` iets anders dan `none` zegt: voor de beheerder, ook voor hij de code heeft gegeven. Voor iedereen anders staat er niets, en blijft `/beheer` een adres dat niet bestaat. Een wens van Pascal bij B.4 |
| Herstel van B.3 | De dag in de grafiek van T4 kwam als moment met tijd uit de database, en de grafiek weigerde dat, waardoor de hele pagina omviel. Migratie 0024 geeft de dag als dag, een databasetest kijkt de vorm na, en elk blok van T4 vangt nu zijn eigen fout bij het tekenen op (`BlockBoundary`) |

### 3.50 B.5 verplaatst

| Onderwerp | Besluit |
|---|---|
| Waarom | T2 en T3 zijn schermen voor gegevens die er na B.4 nog niet waren. De soorten certificaten komen in 1.1, de eigen namen bij Anders in 1.2. De landenregels komen in 2.13, en de knop Klopt dit niet meer? en een tabel voor meldingen bestonden nog nergens. B.5 zou twee lege schermen geven, zonder iets na te kijken. Besloten door Pascal op 20-12 |
| Waar | B.5 Soorten certificaten (T3) direct na 1.2. B.6 Meldingen over regels en bronnen (T2) direct na 2.13, met de knop en de tabel. Elk met een eigen controle in het BOUWPLAN |
| MB | Is af met B.1 tot en met B.4. De volgende stap is 1.1 |
| Tot dan | De controledata van de artikelen in Uitleg staan in Berichten (T5), met Verouderd erbij |

### 3.51 Wat nog een script was, komt in het beheer

| Onderwerp | Besluit |
|---|---|
| Waarom | Na B.4 ging een deel van het beheer nog via scripts in `supabase/admin/`. Pascal wil dat in het beheer. Besloten op 20-12 |
| Welke | B.7 Fouten in de app (T6), B.8 Nieuwsbrief (T7), B.9 Beheerders (T8), B.10 Instellingen (T9). Ze horen bij MB en komen voor 1.1 |
| Niet | Een nieuwsbrief versturen. De testaccounts een onderneming geven blijft een script, omdat het alleen voor het testen is |
| De scripts | `fouten.sql` en `beheerder.sql` blijven, om zonder de app te kunnen kijken of de eerste beheerder te maken |

### 3.52 Bij stap B.7

| Onderwerp | Besluit |
|---|---|
| Waar | T6 Fouten in de app op `/beheer/fouten`, als vierde onderdeel in het menu van het beheer, met het icoon van een kever |
| Lezen | een functie `admin_errors(p_block, p_before, p_reference, p_days)` in migratie 0025, zoals Bezoek: `latest` (50 per keer, met `more`), `find` (een kenmerk, zonder spaties en in hoofdletters) en `frequent` (dezelfde melding op dezelfde pagina samengeteld, 7, 30 of 90 dagen, hooguit 20). Alleen voor de beheerder met de code. Zonder de code of als klant komt er `null` |
| Geen persoon | het antwoord heeft alleen de kolommen van `client_errors`, en een melding is al opgeschoond bij `report-error` (3.37). Databasetests N61 en N62 |
| Tonen | een melding en de regels uit de code staan als gewone tekst, nooit als link of HTML. De regels uit de code klappen open onder Waar in de code |
| Alleen lezen | geen fout afhandelen of weggooien. Na negentig dagen gaat een rij vanzelf weg. `supabase/admin/fouten.sql` blijft |
| Teksten | 21 sleutels `admin.errors.*` en `admin.nav.errors` in TEKSTEN-APP-M0 8a |

### 3.53 Bij stap B.8

| Onderwerp | Besluit |
|---|---|
| Waar | T7 Nieuwsbrief op `/beheer/nieuwsbrief`, in het menu van het beheer tussen Berichten en Fouten, met het icoon van een envelop |
| Lezen | `admin_newsletter(p_state, p_before, p_search)` en `admin_newsletter_counts()` in migratie 0026, alleen voor de beheerder met de code. Drie standen uit `newsletter_state()`: ingeschreven, wacht op bevestiging, afgemeld. 50 per keer met Meer, de nieuwste eerst op het moment van die stand. Zoeken op een deel van het adres |
| Alleen lezen | het beheer schrijft niets in `newsletter_subscriptions` en roept geen functie aan die inschrijft. Versturen komt er niet bij. Databasetests N63 en N64 |
| Bewaren | besloten door Pascal op 20-12. Een afgemeld adres gaat dertig dagen na het afmelden weg, een nooit bevestigd adres dertig dagen na de aanvraag, met zijn tokens. Via `purge_expired()`, met de instellingen `retention_days_newsletter_unsubscribed` en `retention_days_newsletter_unconfirmed`. Databasetest N65 |
| De privacyverklaring | versie pilot 0.6: bij Nieuwsbrief staat dat een adres binnen dertig dagen na het afmelden weggaat, en na dertig dagen als het nooit bevestigd is. `register-account` en `enable-hiring` zijn opnieuw in het project gezet, zodat ze die versie vastleggen |
| Teksten | 18 sleutels `admin.newsletter.*` en `admin.nav.newsletter` in TEKSTEN-APP-M0 8a |
| T6 | de knop Zoeken staat nu naast het veld, op dezelfde hoogte |

### 3.54 Bij stap B.9

| Onderwerp | Besluit |
|---|---|
| Waar | T8 Beheerders op `/beheer/beheerders`, onderaan het menu van het beheer, met het icoon van een persoon met een tandwiel |
| De functies | migratie 0027, alleen voor de beheerder met de code: `admin_admins()` (naam, adres, sinds wanneer, of de code gekoppeld is, en of het jijzelf bent), `admin_add_admin(p_email)` en `admin_remove_admin(p_profile)`. Ze geven `ok`, `no_account`, `already`, `self`, `last` of `not_found` |
| Toevoegen | alleen een account dat al bestaat, op het adres zonder hoofdletters of spaties. Geen mail: de nieuwe beheerder ziet Beheer in het menu van de app en koppelt bij het eerste bezoek een app voor de code |
| Weghalen | na een venster om te bevestigen, en het geldt meteen. Jezelf weghalen kan niet, zodat je jezelf niet buitensluit. Daardoor blijft er altijd een beheerder over. De functie sluit de tabel af tijdens het weghalen, zodat twee beheerders elkaar niet tegelijk weg kunnen halen. `last` blijft als extra slot |
| Logboek | elke toevoeging en elk weghalen is een rij in `audit_log` met wie het deed (`admin_log`). Databasetests N66 tot en met N68 |
| Het script | `supabase/admin/beheerder.sql` blijft voor de eerste beheerder |
| `Badge` | het kleine neutrale label van het beheer staat nu in `modules/admin/components/Badge.tsx`, voor Berichten en Beheerders |
| Teksten | 19 sleutels `admin.admins.*` en `admin.nav.admins` in TEKSTEN-APP-M0 8a |

### 3.55 Bij stap B.10

| Onderwerp | Besluit |
|---|---|
| Waar | T9 Instellingen op `/beheer/instellingen`, onderaan het menu van het beheer, in vier groepen: Termijnen, Links, Herinneringen en Bewaren. `modules/admin/settingGroups.ts` zegt welke instelling waar staat, met dagen of maanden |
| De grenzen | in `app_settings` zelf, met de kolommen `min_value`, `max_value` en `editable` (migratie 0028). Besloten door Pascal op 20-12, zie de tabel in het verslag van B.10 |
| Wijzigen | alleen via `admin_set_setting(p_key, p_value)`, voor de beheerder met de code. Codes: `ok`, `out_of_range`, `locked`, `not_found`. De waarde staat als getal in de kolom. Een wijziging geldt voor wat daarna komt: een link die al verstuurd is, houdt zijn eigen einde |
| Logboek | elke wijziging is een rij in `audit_log` met de oude en de nieuwe waarde. `record_id` is een uuid gemaakt uit de sleutel (`md5(key)::uuid`), met de sleutel zelf in `before` en `after` |
| Bewaren | de zeven bewaartermijnen staan in de privacyverklaring. T9 toont ze zonder veld, met de regel dat wijzigen met een nieuwe versie gaat. Een nieuwe waarde komt in een migratie, samen met de nieuwe versie |
| DATABASE 3.7 | sprak het tegen: daar wijzigde niemand een instelling. Opgelost in DATABASE 3.7: vanuit de browser wijzigt niemand de tabel rechtstreeks (test D33), alleen de beheerder via de functie |
| Namen | uit de teksten (`admin.settings.name.*`), niet uit de kolom `description` |
| Databasetests | N69 tot en met N71 |
| MB | is af met B.1 tot en met B.4 en B.7 tot en met B.10. B.5 en B.6 staan bij 1.2 en 2.13 (3.50). De volgende stap is 1.1 |

### 3.56 Bij stap 1.1

| Onderwerp | Besluit |
|---|---|
| Migraties | `0029_certificate_types` met de 22 soorten uit DOSSIER 6.2, en `0030_intake_v1` met versie 1.0 van de intake: de tien vragen en antwoorden uit DOSSIER 5, de uitleg uit TEKSTEN-APP-M1 4. Soorten antwoord: `year`, `single`, `multiple`. De databasetest gebruikt nu deze rijen in plaats van eigen rijen |
| Wat leeg blijft | `typical_validity_months`: geen document noemt een termijn per soort, de zzp'er vult de vervaldatum zelf in. `legal_note`: leeg tot de bron is gelezen (DOSSIER 11.4). `shows_hiring_notice` staat aan bij `security_pass` en `traffic_marshal` |
| Bron van de intake | "KORDIS-DOSSIER 5, versie 0.4", nagekeken op 19-12-2026. De OndernemersCheck nalopen staat open in DOSSIER 11.4 |
| De intake heeft vier standen | COMPONENTS noemde drie, TEKSTEN vier. Besloten: `intakeStatus(validUntil, now)` geeft `filled`, `renew`, `expired` of `missing`. Geldig tot en met `valid_until`, zoals de SQL. `renew` de laatste dertig dagen (F02 5). Opgelost in COMPONENTS 3.4 |
| De grenzen gelijk aan de SQL | `supabase/tests/status-cases.json` is een reeks datums met de uitkomst. N72 in `test.sql` en `src/core/status/statusCases.test.ts` lezen hem allebei. `run.sh` geeft de map door als `KORDIS_TESTS` |
| De velden | `DateInput` is het datumveld van de browser. `AmountInput` neemt een komma of een punt, ook 1.250,00, en geeft centen; er staat € voor, nooit een voorbeeldbedrag. `NumberInput` neemt hele getallen, of een komma als `step` kleiner is dan een. `FileDropzone` krijgt zijn woorden van het patroon en weigert een ander soort of een te groot bestand, zoals de buckets |
| `UploadField` | in `core/patterns/documents`, met een verplichte reden. De teksten staan in een eigen namespace `upload` die per deel laadt (`core/i18n/upload.ts`). Uploaden zelf komt in 1.2 |
| `DocumentRow` | soort, datum en grootte op een regel; per ondertekenaar `common.attribution.signed` of Wacht op. De teksten in `status.document` |
| `HelpLink` | in `core/content`, niet in `core/patterns`: een patroon mag de artikelen en de routes niet lezen. Hij linkt naar `/blog/{slug}` in een nieuw tabblad. De titels komen uit `core/content/learnIndex.ts`, die van elk artikel alleen de export `title` neemt; de plugin geeft die export erbij. Een concept toont niets |
| De catalogus | de bouwstenen staan op `/_dev/ui`. De rail in de catalogus kreeg een eigen client voor TanStack Query: sinds B.4 vraagt hij of je het beheer in mag, en zonder client gaf de catalogus een fout |
| Databasetests | N72 en N73 |

### 3.57 Bij stap 1.2

| Onderwerp | Keuze |
|---|---|
| Het gat in de bestanden | `certificates_read` keek alleen of er een rij met hetzelfde pad was, en dat pad koos de gebruiker zelf. Migratie 0031 zet een check op beide tabellen: het pad begint met de eigen map. DATABASE 10.3 |
| Schrijven | vier functies in de database: `add_certificate` (met `p_replaces` voor vernieuwen: het oude gaat naar het archief), `delete_certificate`, `add_insurance` en `delete_insurance`. Ze draaien als de gebruiker, dus de beveiliging per rij geldt. Verwijderen geeft het pad terug, de browser haalt daarna het bestand weg |
| Uploaden | eerst het bestand, naar `{map}/{nieuwe uuid}`, dan de functie. Weigert de functie, dan gaat het bestand weer weg. De naam van het bestand bewaren we niet. Mislukt het, dan blijft wat je invulde staan, met `upload.failed.connection` of `passport.upload.failed` |
| Bekijken | een getekende link die een minuut geldt, in een nieuw tabblad |
| Wie wat ziet | de eigenaar van een eenmanszaak ziet alles. Een medewerker, of iemand in een bedrijf, ziet alleen de kop en de certificaten (F1 5) |
| Wat ontbreekt | in woorden, uit `modules/passport/completeness.ts`: certificaten, de intake, een verzekering. Aandacht: binnen dertig dagen verlopen of verlopen, en een intake om te vernieuwen |
| Delen | alleen de lege tekst en de regel dat Kordis nooit deelt. De lijst per opdrachtgever komt met de eerste stap die verbindingen maakt |
| De intake | de knop naar de intake komt in 1.3. De meldingen `intake.renew.notice.*` staan al in de namespace `intake` |
| Startpunt | `passport` staat in `builtPages`: een eenmanszaak begint nu op `/paspoort` |
| Groepen | de negen groepen uit DOSSIER 6.2 kregen een tekst `passport.group.*` |
| Databasetests | N74 tot en met N76. N74 draait als X, die geen band met Z1 heeft: Z2 mag het paspoort van Z1 lezen door een klus eerder in de test |

### 3.58 Bij stap B.5

| Onderwerp | Keuze |
|---|---|
| De pagina | T3 op `/beheer/certificaten`, zonder paginadocument. Bovenaan de eigen namen bij Anders, daaronder de lijst per groep met hoe vaak een soort in een paspoort staat. De teksten staan in TEKSTEN-APP-M0 8a |
| Eigen namen | geteld in drie tabellen: het paspoort (niet gearchiveerd) en de eisen van een rol en van een rol op een project. Namen die op hoofdletters en spaties na gelijk zijn, tellen samen. Getoond wordt de schrijfwijze die het vaakst voorkomt |
| Koppelen | zet de naam in alle drie de tabellen om naar het soort; het bestand blijft staan. Een rol die het soort al eist, houdt een eis |
| Toevoegen | de sleutel volgt uit de naam, het soort komt achteraan zijn groep, zonder melding bij het inhuren en zonder wettelijke toelichting. Vanuit een eigen naam wordt die naam meteen gekoppeld |
| Wat er niet in zit | een soort hernoemen of uitzetten, en `legal_note` vullen. Dat staat niet in BH-4 |
| Groepen | de namen van de groepen komen uit `passport.group.*` |
| Databasetests | N77 tot en met N79 |

### 3.59 Bij stap 1.3

| Onderwerp | Keuze |
|---|---|
| Vastleggen | via `submit_intake`, die elk antwoord controleert en de datum zet tot wanneer hij geldt. Het recht om direct in te voegen is weg. Wijzigen en verwijderen konden al niet. DATABASE 4.3 |
| Antwoorden | per vraag: een jaartal als getal, een keuze als tekst, meerdere keuzes als lijst in de volgorde van de opties |
| Vernieuwen | bij een vraag die gelijk bleef: het vorige antwoord met de datum, en Klopt nog of Is veranderd. Een vraag die nieuw of gewijzigd is in de versie die geldt, is leeg. Er is geen knop voor alles. Gelijk betekent: dezelfde vraag, hetzelfde soort en dezelfde opties (`modules/passport/intakeForm.ts`) |
| Overgeslagen | Vastleggen springt naar de eerste vraag die nog niet kan, met de reden: niet beantwoord, Klopt nog of Is veranderd nog niet gekozen, of geen goed jaartal |
| Bevestigen | voor het vastleggen vraagt de pagina het, met de tekst dat de antwoorden daarna niet meer te wijzigen zijn |
| Concept | wat is ingevuld staat in de opslag van de browser onder `kordis.intakeDraft.{gebruiker}.{versie}`, tot je vastlegt. Daarvoor kreeg de cookieverklaring een regel, versie pilot 0.6 |
| Terug | na het vastleggen naar de pagina die je stuurde (`state.from` van de link), anders naar het paspoort |
| Wie | alleen een eenmanszaak: de route staat achter `SoleTraderLayout`. Een ander gaat naar zijn startpunt |
| Geldig | de antwoorden om te lezen, met Opnieuw invullen. Eerdere intakes staan eronder, elk om te openen |
| Het paspoort | Ondernemer en Dit vraagt aandacht hebben een knop naar de intake |
| Nog niet | de samenvatting voor een opdrachtgever (`intake.summary.*`) komt bij het dossier, het vinkje bij de snelle route bij de klus |
| Teksten | erbij in TEKSTEN-APP-M1 4: `intake.multiple.hint`, `intake.year.error`, `intake.year.label`, `intake.renew.answer`, `intake.renew.choose` |
| Databasetests | N80 tot en met N82 |
| Het menu | Paspoort staat ook in het menu van een bedrijf, na Agenda, voor iedere rol: iedereen heeft een eigen paspoort voor zijn certificaten (E00 1, F1 5). COMPONENTS 5.4 noemde het daar niet; de tabel is bijgewerkt. Vanaf nu krijgt een pagina zijn plek in het menu in dezelfde stap waarin hij gebouwd wordt (besloten door Pascal op 21-12). De intake is een pagina onder het paspoort en heeft geen eigen plek |

### 3.60 Bij stap 1.4

| Onderwerp | Keuze |
|---|---|
| Versies van een set | elke versie in `terms_sets` krijgt `own_terms_id`: van welke eigen set hij is. Zo ziet de database bij verwijderen of een versie ooit is aangeboden of afgesproken, ook een oudere. De kolom wordt alleen door `save_own_terms` gezet; de browser kan geen set aan die van een ander koppelen. Migratie 0034 |
| Opslaan en verwijderen | via `save_own_terms` en `remove_own_terms`. Opslaan maakt altijd een nieuwe versie; de vorige blijft. Een set die nergens is aangeboden verdwijnt met al zijn versies, anders gaat hij naar het archief. De browser schrijft `own_terms` niet meer zelf. `own_terms_offered` zegt voor het verwijderen welke van de twee het wordt (migratie 0035). Alleen de eigenaar van een eenmanszaak |
| Een vaste prijs | bij je eigen voorwaarden en bij een vaste afspraak alleen per uur en per dag. Een vast bedrag voor de klus hoort bij een klus. `unitsFor(context)` in `termsSchema`; de functie weigert het ook. COMPONENTS 4.5 is bijgewerkt |
| Het formulier | `TermsForm` krijgt `errors` uit `checkTerms`, getoond na de eerste poging om op te slaan, en `presumptionMore` voor de link onder de melding. Een gekozen toeslag zonder getal telt in het voorbeeld als geen (`completeTerms`). Reisuren: allebei of geen van beide. Bij een dagprijs zonder uren zegt het voorbeeld per dag |
| De melding bij de prijs | `PresumptionNotice` krijgt de link als prop `more`: een patroon kent de artikelen niet (COMPONENTS 4.7). De grens komt uit `legal_thresholds` op de dag van vandaag. Die staat er nog niet in, dus de melding toont nu niets |
| Na opslaan | terug naar het paspoort, met de melding dat het is opgeslagen (F6 2) |
| Het paspoort | een blok Mijn voorwaarden met je sets in het kort, of de weg om ze vast te leggen. Alleen voor de eigenaar van een eenmanszaak. Het menu wijzigt niet: F6 is een pagina onder het paspoort |
| Nog niet | Aanbieden (naar F9), het overzicht van vaste afspraken en de melding dat een getekende afspraak blijft, komen met Mijn opdrachtgevers (F9). Het archief is nog niet te zien |
| Teksten | erbij: `terms.amount.error` en `terms.travelTime.error` in TEKSTEN-APP-M1 5, `ownTerms.set.name.error` en `ownTerms.set.new` in 6 |
| Databasetests | N83 tot en met N85. C15 slaat de eigen voorwaarden nu op via `save_own_terms` |

### 3.61 Bij stap 2.1

| Onderwerp | Keuze |
|---|---|
| Nummers | de migraties zijn 0036 en 0037; 0020 en 0021 uit het BOUWPLAN waren al in gebruik |
| Uit het document | `scripts/seed-dossier.mjs write` maakt beide migraties uit DOSSIER 3.2, 3.3, 3.8 en 6.3, met de namen van de certificaten uit 0029. `check` faalt als een migratie afwijkt; `src/test/seedDossier.test.ts` draait dat in `npm run check` en zoekt elke vraag, elk antwoord met zijn richting, elk voorbeeld en elke rol letterlijk terug |
| De antwoorden | `a`, `b` en `c` in de volgorde van DOSSIER. Een waarde verraadt nooit de richting |
| De versie | 2027.1 is de geldende versie, met lege `published_at`: de vragen gaan nog naast de pdf van de Belastingdienst (DOSSIER 11.4). Bron: het afwegingskader van april 2026, nagekeken op 10-12-2026 |
| De hulptekst | de algemene zin is `question.practice` in TEKSTEN-APP-M2B, niet in de database. In de database alleen de eigen hulptekst van vraag 6 |
| Vaste zinnen | staan al als `dossier.outcome.sentence.*` in de teksten (3.16), dus niet in de database |
| Sjablonen en clausules | naar 2.10, waar ze voor het eerst nodig zijn. De tekst van de documenten staat nog nergens en wordt daar eerst voorgelegd |
| Sleutels van de rollen | Engels, zoals `rigger` en `crew_lead`; de namen komen uit DOSSIER |
| Databasetests | de tests gebruiken de echte checklist en rollen. B08 verwacht twee certificaten bij de rigger; het testbedrijf haalt daarna de eis voor werken op hoogte weg. N86 tot en met N88 |

### 3.62 Bij stap 2.2

| Onderwerp | Keuze |
|---|---|
| Lezen | `project_overview(org)` en `project_detail(project)` in migratie 0038. Eigenaar en planner krijgen alle projecten van het bedrijf, een projectleider alleen zijn eigen; een ander krijgt niets. Met de namen van de leiders, want een profiel lees je alleen van jezelf |
| De stand per persoon | `booking_step_inputs(booking)` geeft per klus de gegevens voor `personStep`: de stand van de klus, een open voorstel, ontbrekende certificaten, een geldige intake, het dossier en de opdrachtbevestiging. Alleen voor andere functies. De lijst telt in de browser met `personStep`: compleet, en wacht op jou (Jij: afronden, Jij: vastleggen). `project_people` (2.8) en `my_jobs` (2.7) gebruiken dezelfde functie |
| Wijzigen | alleen via `create_project`, `update_project` en `set_project_archived`. `update_project` weigert een periode waar een klus buiten valt (met de namen) en een gearchiveerd project. `set_project_archived` weigert zolang een klus is verstuurd of geaccepteerd en nog niet voorbij. Rechtstreeks wijzigen van `projects` en `project_leads` is dicht |
| Projectleiders | eigenaar en planner kiezen ze uit `project_lead_candidates`; het moeten leden met de rol projectleider zijn. Een projectleider ziet het veld niet en wordt bij aanmaken zelf leider |
| Historie | `projects` staat in het logboek, met `org_id` uit de rij |
| Melding | als de naam, de locatie of de periode verandert, krijgt wie een verstuurde of geaccepteerde klus heeft een melding `project_changed`. Te zien zodra de pagina met meldingen er is; geen mail |
| De lijst | tabs Lopend en komend (laatste dag vandaag of later), Geweest en Archief. Zoeken op naam of referentie, en een keuze per maand (`projects.period`). Lopend en komend het eerstvolgende bovenaan, Geweest en Archief het laatste bovenaan |
| Werklanden | Nederland en de zes landen van DOSSIER 9, als `common.country.*` in TEKSTEN-APP-M0 |
| De tabs | nu Mensen en Rollen. Mensen zegt Nog niemand ingehuurd tot 2.8, Rollen geeft de eerste stap tot 2.3. Documenten en Buitenland komen in 2.13, Keten in 2.15, Historie in 2.17. `/projecten/:id` opent op Mensen, of op Rollen als er nog niemand op staat |
| Knoppen | Persoon inhuren komt in 2.6 en Exporteer alle dossiers met de bundel, zodat geen knop naar een lege pagina wijst. Het menu Meer heeft Bewerken en Archiveren, of Uit het archief halen. Lukt archiveren niet, dan sluit het venster en zegt een melding waarom |
| Weggaan | het formulier vraagt het als er iets is ingevuld dat niet is opgeslagen, met `useBlocker`; sluiten of herladen vraagt de browser zelf |
| Het menu | Projecten staat in `builtPages` en dus in het menu |
| Databasetests | N89 tot en met N93 |

### 3.63 Bij stap 2.3

| Onderwerp | Keuze |
|---|---|
| Een rol zonder lijst | elke rol op een project hoort bij een rol van het bedrijf. Een nieuwe rol of een voorbeeld maakt er een met `work_roles.is_listed = false`: die staat niet bij Onze rollen. Met Bewaren als rol van ons bedrijf (`keep_work_role`, eigenaar en planner) komt hij erbij. Een naam staat er een keer in, ongeacht hoofdletters (`work_roles_listed_name`); botst hij, dan zegt de pagina dat |
| Een voorstel | een rol die jullie eerder gebruikten neemt de antwoorden over van de laatste keer, met dezelfde checklist, als `project_role_answers.is_proposal`. Een voorstel telt niet als beantwoord en komt niet in een dossier (`prefill_dossier_answers` slaat het over). Dit klopt voor dit project maakt er een antwoord van |
| Wijzigen | alleen via functies uit migratie 0039: `create_project_role`, `save_project_role`, `remove_project_role`, `add_role_requirement`, `answer_role_question`, `keep_work_role`, en voor Onze rollen `save_work_role` en `archive_work_role`. Lezen via `project_roles_overview`, `project_role_detail`, `project_role_questions` en `work_roles_overview`. Rechtstreeks schrijven in de vijf tabellen van rollen is dicht |
| Na het uitnodigen | naam, periode, werkland en eisen liggen vast; `save_project_role` geeft `locked`. Het aantal mensen kan nog. Een eis toevoegen kan met `add_role_requirement`, een functie in de database in plaats van de edge function `add-role-requirement` uit DATABASE 12: hij schrijft de eis en een melding `role_requirement_added` voor iedereen in de rol, in een keer. Een eis wijzigen of weghalen kan niet |
| De periode | binnen die van het project; anders `outside_project` |
| Aantal mensen | een getal per rol: het grootste aantal op een dag. Het aantal per dag en per shift hoort bij Planning (FLOWS PL-1, J1). Verschilt het werk per deel, dan maak je voor elk deel een rol met een eigen periode; de hint onder het veld zegt dat |
| Wie | eigenaar en planner voor alle rollen, een projectleider voor de rollen op zijn eigen projecten. Onze rollen wijzigen en een voorbeeld overnemen doen alleen eigenaar en planner; een projectleider leest de lijst |
| Verwijderen | kan zolang niemand is uitgenodigd. Met klussen wordt de rol gearchiveerd, zonder klussen weg, met de rol zonder lijst erbij. Met uitnodigingen weigert de functie (`invited`) en zegt de pagina waarom |
| De vragen | een vraag per scherm met `QuestionCard`, en een antwoord is meteen bewaard. De richting van een keuze komt niet in de browser. Bij een vraag de hints voor de sector van het bedrijf. Open vragen houden het uitnodigen niet tegen |
| CertificatePicker | in `core/patterns/certificates`, voor E11 en H8 (COMPONENTS 4.14). De soorten staan in `core/data/certificateTypes`, ook voor het paspoort; Onze rollen lezen en opslaan in `core/roles/workRoles` |
| De route | `projectRoleNew` op `/projecten/:id/rollen/nieuw`, naast `projectRole`. Beide in de schil van het project |
| Persoon inhuren | komt in 2.6, zodat geen knop naar een lege pagina wijst |
| Het menu | Onze rollen staat bij Instellingen voor eigenaar en planner van een bedrijf, of van een zzp'er die zelf projecten heeft |
| Databasetests | N94 tot en met N100. De tegenproef geeft nu 22 fouten |

### 3.64 Bij stap 2.4

| Onderwerp | Keuze |
|---|---|
| Wat wacht | de afspraak of de voorwaarden bij een uitnodiging komen met 2.5, beschikbaarheid met 3.1, Uitvragen met 2.14 en Inhuren met 2.6. Geen knop wijst naar iets wat er nog niet is |
| Wie accepteert | een zzp'er met een account van zijn eigen onderneming (`no_worker_account` anders). Aan de kant van het bedrijf een eigenaar of planner; staat hij bij meer bedrijven, dan kiest hij er een. Tijdens de pilot nodigt een zzp'er alleen een adres uit van een eigenaar of planner van een bedrijf in Kordis (`no_company`) |
| Herinner en intrekken | Herinner maakt een nieuw token via `invite-connection` met de `connectionId`; het oude token vervalt. Intrekken is `revoke_connection_invite` in de database |
| Mail | accepteren en afwijzen sturen de afzender een mail via `accept-connection`. Beeindigen schrijft alleen een melding `connection_ended` voor de andere kant. Een zzp'er die een bedrijf uitnodigt krijgt een eigen mail, `mail.intro.fromWorker`, omdat `mail.intro.toCompany` over voorwaarden gaat en die komen met 2.5 |
| Het contact op F9 | een naam en een e-mailadres van wie uitnodigde of accepteerde, nooit een telefoonnummer (`client_detail`). Dat is de controle van de stap, N104 |
| Het paspoort | alleen als de zzp'er het deelt: certificaten, verzekeringen en of de intake geldig is (`network_person`). Een teken bij een certificaat dat binnenkort verloopt. Het filter op een certificaat kent alleen wie deelt, en zegt hoeveel mensen niet delen |
| De projectleider | ziet alleen de mensen op zijn eigen projecten, en nodigt niet uit |
| Groepen | rechtstreeks in `connection_groups` en `connection_group_members`, onder hun beveiliging per rij. Een naam staat er per bedrijf een keer in |
| De functies | `invite-connection` met sessie, `get-intro-by-token` en `accept-connection` zonder (`--no-verify-jwt`). Lezen via `network_overview`, `network_person`, `client_overview`, `client_detail` en `intro_view`; wijzigen via `create_connection_invite`, `accept_connection`, `decline_connection`, `revoke_connection_invite`, `end_connection` en `set_passport_sharing` (migratie 0040). Rechtstreeks schrijven in `connections` blijft dicht |
| De module | alles in `modules/network`: E10, E12, F9 en D5. Netwerk en Opdrachtgevers staan in het menu |
| Een sessie die elders is beeindigd | Uitloggen op alle apparaten of een nieuw wachtwoord beeindigt ook de sessie in een ander venster, maar dat venster merkt het pas bij de volgende verversing. Elke aanroep van een functie met een sessie loopt daarom via `callWithSession` (`core/auth/session`): na een fout vraagt die Supabase of de sessie nog bestaat. Bestaat hij niet meer, dan ruimt de client hem op en ga je naar Inloggen |
| Databasetests | N101 tot en met N110. De tegenproef geeft nu 23 fouten |

### 3.65 Registreren met een uitnodiging (21-12)

Pascal besloot op 21-12: zzp'ers komen binnen via de bedrijven die hen inhuren, niet eerst via de pilot. Een bedrijf komt binnen via de pilot, nodigt een zzp'er uit, en de zzp'er maakt met die link meteen zijn account.

| Onderwerp | Keuze |
|---|---|
| Welke uitnodiging opent een account | Tijdens de pilot twee: die voor de pilot, en die om kennis te maken van een bedrijf aan een persoon (`intro_invite`, zijde `hiring_org`). `registration_invite_check` (migratie 0041) geeft adres, doel en soort. Een uitnodiging van een zzp'er aan een bedrijf opent geen account: het bedrijf komt via de pilot |
| De soort bij de pilot | Uit de aanmelding (A10a). Zzp'er: een zzp-account, zonder recht op de kern, met het akkoord voor de pilot. Bedrijf of allebei: een bedrijf, zoals voorheen. Een uitnodiging zonder aanmelding (het script) is een bedrijf |
| C3 | Volgt de soort van de uitnodiging: open je de pagina voor de andere soort, dan ga je door naar de goede, met het token nog in dit tabblad. Het vakje voor de pilotafspraak staat er alleen bij een uitnodiging voor de pilot |
| D5 zonder account | Account maken als zzp'er geeft het token aan C3, zoals D1 dat doet. Registreren met de uitnodiging neemt hem meteen aan; het bedrijf krijgt de mail dat het is aangenomen. Lukt het aannemen niet, dan staat het account er wel en neem je hem later aan op D5 |
| Een sessie die elders is beeindigd | Zie 3.64: `callWithSession` |
| Teksten | `invite.pilot.2` en `mail.invite.pilot` zeggen niet meer dat het voor iedereen gratis is in de pilot, maar dat het voor een bedrijf niets kost en voor een zzp'er altijd gratis is. `intro.register.note` zegt dat je de uitnodiging met je account meteen aanneemt |
| Databasetests | N111 tot en met N113 |

### 3.66 De vaste afspraak (22-12)

Pascal gaf op 22-12 akkoord op de negen voorstellen voor 2.5.

| Onderwerp | Keuze |
|---|---|
| Tekenen | `request-agreement-signature` schuift naar 2.12, waar het tekenen wordt gebouwd. In 2.5 eindigt akkoord op Wacht op handtekening, met de tekst `agreement.proposal.accepted` en zonder knop. Geen knop wijst naar iets wat er nog niet is |
| Akkoord | zet de afspraak meteen op `awaiting_signature`, met de set en de datum van het voorstel. Alleen de andere kant dan wie voorstelde antwoordt |
| Afwijzen | het voorstel wordt `declined`, de afspraak `ended` met `ended_reason = 'declined'`. De ander krijgt een melding `terms_declined`, geen mail. Opnieuw proberen is een nieuwe afspraak |
| Iets anders voorstellen | begint bij wat op tafel ligt. Het oude voorstel wordt `countered`, er komt een nieuwe set, en de afspraak wijst naar de nieuwste set. Een set verandert nooit |
| Vervangen | een nieuwe afspraak met `supersedes_id` en een datum van ingang. De oude eindigt pas als de nieuwe getekend is, in 2.12 |
| De voorwaarden van de zzp'er | hij biedt een van zijn eigen sets aan (`own_terms`). De database maakt er een kopie van, zodat een latere wijziging aan zijn eigen set hier niets verandert |
| Bij de uitnodiging | het bedrijf stuurt de afspraak zoals besproken mee, de zzp'er een van zijn sets. Het wordt het eerste voorstel, een keer per relatie. D5 toont het (`intro_terms`, alleen zolang de link goed is) met Accepteren en akkoord met deze afspraak, naast Accepteren. Stuurt een zzp'er voorwaarden mee, dan krijgt het bedrijf `mail.intro.toCompany`. Weigert de database de voorwaarden, dan gaat er geen mail; opnieuw versturen vernieuwt de link |
| Wie wat mag | eigenaar of planner van het bedrijf, de eigenaar van de onderneming van de zzp'er (`connection_side_of`). Een projectleider ziet geen afspraak: `connection_agreements` geeft hem een lege lijst, en E12 toont het blok niet |
| Kordis vult niets in | het formulier begint leeg, ook bij de eerste afspraak. Geen voorstel voor een prijs |
| Een afspraak heeft een prijs per uur of per dag | een vaste prijs hoort bij een klus. `insert_agreement_terms` weigert `fixed` |
| Mail | voorstel: `mail.terms.proposed`, akkoord: `mail.terms.agreed`, beeindigen: `mail.terms.ended`, naar iedereen aan de andere kant. De knop opent de relatie aan zijn kant: E12 voor het bedrijf, F9 voor de zzp'er. Geen prijs in een mail |
| Lijsten | E10 en F9 tonen de stand (geen, in gesprek, wacht op handtekening, getekend), met meer afspraken het aantal (`connection_agreement_states`). Geen prijs in de lijst |
| De functies | `propose-terms`, `respond-to-terms` en `end-standing-agreement`, met sessie, delen `_shared/agreement.ts`. Niet mogen en niet bestaan geven hetzelfde antwoord; een voorstel dat intussen veranderde geeft `conflict` met reden `turn` |
| De module | `modules/network/agreements.ts` en `components/agreements/`. De eigen voorwaarden komen via `modules/passport` (index) |
| Databasetests | N114 tot en met N119. De tegenproef geeft nog steeds 23 fouten |
| Zelf invullen door de zzp'er | Pascal wilde op 22-12 dat de zzp'er op F9 ook zelf een nieuwe afspraak kan invullen, naast een set uit Mijn voorwaarden kiezen, en hetzelfde bij Opdrachtgever uitnodigen. Gebouwd in P.19 op 26-12 (3.126) |


### 3.67 Persoon inhuren (22-12)

Pascal gaf op 22-12 akkoord op de acht voorstellen voor 2.6.

| Onderwerp | Keuze |
|---|---|
| Schrijven | de browser schrijft geen boeking meer zelf: `insert`, `update` en `delete` op `bookings` en `booking_roles` zijn weg voor `authenticated`. Een concept gaat via `save_booking_draft`, versturen via `send-booking-invite` (met sessie), dat `send_booking_invite` aanroept (alleen service role) |
| Wie inhuurt | eigenaar en planner, en een projectleider op zijn eigen projecten (`can_manage_bookings_as`, E00 1). Een projectleider ziet in Wie alleen de relaties met een klus op zijn projecten, en van een vaste afspraak de naam, niet de afspraken |
| Wie je kunt kiezen | alleen het eigen netwerk (`hire_context`), of een e-mailadres. Een adres van een actieve relatie wordt die relatie. Een beeindigde relatie wordt een uitnodiging op het adres, met de naam erbij: een nieuwe kennismaking (`hire.who.ended`) |
| Concept | wordt bewaard met de knop Als concept bewaren en opent weer met `?concept=<id>`. Een persoon uit het netwerk komt mee met `?verbinding=<id>`. Afspraken die nog niet compleet zijn, gaan niet mee in het concept |
| Afspraken | met een getekende vaste afspraak die op de eerste dag geldt, vult die zich in; bij meer kiest de planner. Iets anders afspreken kan alleen met een toelichting (`invalid_input:note`). Zonder vaste afspraak het lege formulier met prijs per uur, per dag of vast. Kordis stelt geen prijs voor. `send_booking_invite` legt de set vast als voorstel van de inhurende kant als er geen vaste afspraak is of de set afwijkt. In de praktijk telt een vaste afspraak pas als hij getekend is (2.12) |
| Nieuwe kolommen | `bookings.invite_message` (hoogstens 4000 tekens) en `bookings.terms_note` (hoogstens 2000) |
| Reactietermijn | standaard de dagen uit `booking_response_days` vanaf vandaag, en nooit op of na de eerste dag. De browser stuurt het einde van de gekozen dag. Het token loopt af op de dag na de start, of eerder na `link_days_booking` dagen |
| De snelle route | E6 laat alleen zien wat hem tegenhoudt (`fast_route_blockers`, in een uitklapper bij een concept). De knop Afronden en versturen komt met 2.11 |
| Na versturen | de boeking op `sent`, een nieuw token `booking_invite` (een oud wordt ingetrokken), een melding `job_invited` als het profiel bekend is, en de mail `mail.job.invite` met een link naar D2 (`/klus/:token`). D2 komt met 2.7; tot dan laat Pascal geen pilotbedrijf inhuren (vervallen op 22-12, met 2.7) |
| Gratis dossiers | tellen af bij het versturen, niet bij een concept |
| Inhuren vanaf E12 | een venster (`HireStartDialog`, via `modules/projects/index.ts`): een lopend project kiezen, of de dagen en de plaats invullen. Dan maakt Kordis een project met de naam `hire.quick.defaultName` en gaat naar E6 met de persoon gekozen |
| Wat later komt | een tegenvoorstel van de zzp'er beantwoorden op E6 (2.7), de keten (2.15) en de items voor het buitenland (2.13). E6 toont nu alleen de zin over het werkland |
| Databasetests | N120 tot en met N124, waaronder de controle van de stap: niemand buiten het netwerk (N121). D01, D03, D07, D08, D15, D17 en J03 gaan nu via de functies. De tegenproef geeft nog steeds 23 fouten |

### 3.68 De klus aan de kant van de zzp'er (22-12)

Pascal gaf op 22-12 akkoord op de negen voorstellen voor 2.7.

| Onderwerp | Keuze |
|---|---|
| Pagina's | D2 op `/klus/:token`, F3 Klussen op `/klussen` en F4 Klusdetail op `/klussen/:id`, in `modules/jobs`. F3 en F4 alleen voor een zzp'er (`SoleTraderLayout`); Klussen staat in het menu. D2 en F4 delen de blokken Wie en wat, Je rol, De afspraken (met de melding bij de prijs), Wat er van je gevraagd wordt, Wat er nog nodig is, de handelingen en Berichten |
| Zonder account | D2 toont de klus, de rollen, de afspraken en de lijst van certificaten zonder stand. Accepteren en een ander voorstel vragen een account: inloggen of registreren als zzp'er, en daarna terug naar D2, zoals op D5. Afwijzen kan met alleen de link, met een reden die leeg mag blijven (`bookings.decline_reason`) |
| Met account | wie is ingelogd als de persoon voor wie de klus is, gaat van D2 naar F4, ook als de link al gebruikt is. Een ander account ziet de stand Ingelogd met een ander account |
| Accepteren | `respond-to-booking` (met sessie) roept `respond_to_booking` aan (alleen service role): de klus op `accepted` met de onderneming van de zzp'er (`worker_org_of`), de afspraken bevestigd (`terms_confirmed_at`), het open voorstel van het bedrijf op `accepted`, de relatie in het netwerk gemaakt of weer actief (herkomst `booking`), en het token gebruikt. Pas dan kan het bedrijf het paspoort lezen (`hires_profile`, N126) |
| Andere afspraken | `propose-terms` met `bookingId` roept `propose_job_terms` aan. De zzp'er vult zelf in (het formulier begint leeg) of kiest een andere getekende afspraak met dit bedrijf, met een toelichting. Het bedrijf antwoordt op E4.1 in het blok Voorstellen bij klussen: akkoord, afwijzen (wat het aanbood geldt weer, uit `bookings.offered_terms_set_id`) of iets anders voorstellen. Na akkoord accepteert de zzp'er de klus zelf. Zolang zijn voorstel bij het bedrijf ligt, kan hij niet accepteren |
| Mails | aan het bedrijf `mail.job.accepted`, `mail.job.declined` en `mail.job.proposal`, met een knop naar de tab Mensen. Een tegenvoorstel van het bedrijf gaat met `mail.job.proposal` naar de klus van de zzp'er. Nooit een prijs of een reden in een mail. Elke stap is ook een melding |
| Berichten | `post_booking_message` bewaart het bericht en geeft de andere kant een melding. Geen mail per bericht. Rechtstreeks schrijven in `booking_messages` kan niet meer. Het bedrijf leest de berichten op E4.1 met 2.8 |
| De stand | (vervangen door `booking_step_inputs` en `personStep` in 3.69) `job_stage`: wacht op antwoord, voorstel van het bedrijf, wacht op het bedrijf, certificaat ontbreekt, intake nodig, compleet, afgewezen, geannuleerd. F3 toont hem met de woorden `status.step.worker.*` en een knop. Tabs: Wacht op mij, Komend, Geweest, Afgewezen en geannuleerd; opent op Komend als er niets wacht. Zoeken en een keuze per opdrachtgever boven acht klussen |
| De grens bij de prijs | D2 werkt zonder account, en `legal_thresholds` is alleen leesbaar met een account. Daarom komt de grens voor de eerste dag mee met de klus (`job_threshold`) |
| Wat later komt | tekenen (2.12), buitenland (2.13), het dossier (2.9), de snelle route (2.11), mensen meenemen (2.15), toewijzen na een uitvraag (2.14) en Ik kan toch niet (2.8, gebouwd: 3.69) |
| Databasetests | N125 tot en met N129, waaronder de controle van de stap: accepteren vraagt een account, afwijzen niet, en het paspoort is pas na het accepteren leesbaar (N126). D16 gaat nu via `post_booking_message`. De tegenproef geeft nog steeds 23 fouten |

### 3.69 De tab Mensen (22-12)

Pascal gaf op 22-12 akkoord op de acht voorstellen voor 2.8.

| Onderwerp | Keuze |
|---|---|
| De stand op een plek | `booking_step_inputs` geeft de feiten van een klus: de stand van de boeking, een open voorstel en van welke kant (`booking_proposal_side`), ontbrekende certificaten, een geldige intake op de eerste dag van de klus, het dossier en de afspraak. `project_people`, `my_jobs` en `job_detail` geven alle drie die feiten als `step`, en `personStep` in `core/status` maakt er de stand van. Planner, projectleider en zzp'er zien zo dezelfde gebeurtenis (N130). `job_stage` is weg. Een bug verdween daarmee: elke verstuurde klus telde als open voorstel, door het eerste voorstel van het bedrijf |
| Voorstel terug | de stand `proposal_back`: het bedrijf stelde iets anders voor na een voorstel van de zzp'er. Voor het bedrijf Wacht op {name} met Herinner, voor de zzp'er Jij: voorstel van {orgName} |
| De lijst | `project_people` per rol: wie, de onderneming, de rollen, de dagen, uitgenodigd sinds, de stand en het aantal berichten. Wie meer rollen heeft, staat een keer onder zijn eerste rol, met Ook: en de andere. De namen van ontbrekende certificaten pas na het accepteren of als het paspoort gedeeld is. Per rol Nog {count} open en Persoon inhuren voor die rol (E6 met `?rol=`) |
| Filters | Rol, en Alleen wat op mij wacht: Concept, Voorstel, Jij: afronden en Jij: vastleggen. Afgewezen en geannuleerd onderaan, ingeklapt, met de reden. Zonder mensen geen filters |
| De knop | een per stand. Concept gaat naar E6, Voorstel naar het blok Voorstellen bij klussen, Herinner doet het meteen. Afronden opent E9 (2.9). Vastleggen en het dossier krijgen hun knop met 2.10; tot dan staat er geen knop. Het menu: Klus bekijken (alleen bij een concept), Bericht sturen en Annuleren |
| Herinneren | `remind-booking` (met sessie) roept `remind_booking` aan (alleen service role). Bij een uitnodiging een nieuwe link en `mail.job.reminder`, bij wat de zzp'er nog moet doen `mail.job.remindTodo`. Hooguit een keer per dag (`bookings.reminded_at`, de dag in Nederland), daarna Vandaag is er al een herinnering verstuurd. Wachten op een handtekening komt met 2.12 |
| Annuleren | `cancel-booking` voor beide kanten. Het bedrijf (eigenaar, planner of de leider van het project) bij een verstuurde of geaccepteerde klus, met een reden. De zzp'er na het accepteren met Ik kan toch niet op F4, met een bericht. Open voorstellen vervallen, links worden ingetrokken, verzoeken om te tekenen en een vastgelegd dossier worden ingetrokken. De andere kant krijgt een melding en `mail.job.cancelled` of `mail.job.withdrew`, zonder de reden. Wie geen account heeft, krijgt een nieuwe link naar D2, waar hij ziet dat de klus geannuleerd is |
| Opnieuw uitnodigen | na het annuleren kan het bedrijf een nieuwe uitnodiging beginnen met dezelfde gegevens: E6 met `?opnieuw=<id>`, gevuld uit `booking_copy`. Opslaan maakt een nieuw concept |
| Berichten | Bericht sturen opent de berichten van die klus (`booking_messages_for`) met een veld. Een bericht gaat nu via de functie `post-booking-message` (met sessie), die `post_booking_message_as` aanroept: de andere kant krijgt een melding en hooguit een keer per uur `mail.job.message` (`bookings.message_mailed_at`). Nooit de tekst van het bericht in de mail |
| Verversen | Realtime op `bookings`. Een wijziging is alleen een signaal: de tab leest de lijst opnieuw en zegt Er is iets veranderd. De lijst is bijgewerkt. |
| Meer tegelijk afronden | sinds 25-12 alleen voor de antwoorden van de rol: op E9 met Ook voor de andere van een rol (3.105). Vraag 12 en 13, de uitkomst en het vastleggen blijven per persoon, met de knop Volgende na een afgerond dossier (2.9) |
| De sessie in tests | een React-boom uit een vorige test startte een echte client, en het eerste bericht daarvan (geen sessie) kwam in de volgende test aan. `session.ts` negeert nu berichten van een client die niet de huidige is, en meldt laden tot de huidige gestart is. In de app wisselt de client nooit |
| Databasetests | N130 tot en met N133, met de controle van de stap (N130): dezelfde klus als planner, projectleider en zzp'er geeft dezelfde feiten. De tegenproef geeft nog steeds 23 fouten |

### 3.70 Afronden per persoon (22-12)

Pascal gaf op 22-12 akkoord op de acht voorstellen voor 2.9.

| Onderwerp | Keuze |
|---|---|
| Lezen | `dossier_completion` geeft alles voor E9: de persoon, de rollen, het project, per vraag de tekst, de drie situaties zonder richting, de voorbeelden van de sector, de antwoorden van de rollen en het antwoord in dit dossier met waar het vandaan komt. Daarbij de feiten bij vraag 7, 8, 9, 12 en 13, of de intake te zien is, of de rol veranderde en of er al een uitkomst is. Een vastgelegd dossier zegt alleen dat het vastgelegd is |
| De richting dicht | `checklist_questions` is niet meer rechtstreeks te lezen: de policy `checklist_questions_read` is weg, en anon en authenticated hebben geen select meer. De opties droegen de richting, en iedereen met een account kon die lezen. Geen code in de browser las de tabel rechtstreeks. Alles gaat via functies die de richting weglaten (N134) |
| Openen | Jij: afronden op E4.1 roept `open_dossier` aan: het dossier van de klus, begonnen als het er nog niet is. Heeft een rol nog open vragen, dan naar die rol (E11) met De rol {role} heeft nog {count} open vragen. Een toast kan geen knop dragen, daarom gaat de pagina zelf naar de rol. Een losse inhuur met de elf vragen op E9 zelf hoort niet bij 2.9: open punt |
| Bevestigen | tot 25-12 per vraag, sinds P.11a na lezen met Ik heb alles gelezen (3.105). Een vraag van de rol met een gedeeld antwoord staat als regel om te lezen, met Wijzigen: daar de drie situaties en bij een ander antwoord een verplichte toelichting. Vraag 7, 8 en 9 tonen het antwoord van de rol naast de feiten van de afspraak. Een vraag waar de rollen verschillen (naast elkaar) en de vragen per persoon tonen meteen de drie situaties. Elk antwoord gaat via `set_dossier_answer` en is meteen bewaard; de nieuwe kolom `dossier_answers.confirmed_at` zegt dat het bevestigd is. Klaargezet is niet bevestigd. Bij kiezen tussen verschillende rollen is een toelichting nu ook verplicht (F04) |
| Stap 2 | vraag 12 en 13 een voor een, pas na stap 1, met de vier regels uit de intake (`intake_summary_for`). Zonder geaccepteerde klus en zonder gedeeld paspoort, of zonder geldige intake, zegt de pagina waarom, met Herinner {name} (`remind-booking`). Bij vraag 13 de uitvragen uit `inquiry_history`, alleen als er gevraagd is |
| Rol veranderd | `dossiers.role_answers_taken_at`. Is een antwoord van een rol later dan dat, dan een melding met Neem de nieuwe antwoorden over (`adopt_role_answers`): wat van de rol kwam wordt opnieuw klaargezet, afwijkingen, keuzes en de antwoorden per persoon blijven |
| De uitkomst | `evaluate-dossier` (met sessie) roept `evaluate_dossier_as` aan (alleen service role). Elke vraag bevestigd, anders conflict met hoeveel er open staan. Dan de naam en het tijdstip in `answers_confirmed_by` en `answers_confirmed_at`, per gezichtspunt een richting (werknemer als een antwoord die kant op wijst, anders zelfstandig als er een die kant op wijst, anders neutraal), en de uitkomst: geen enkel gezichtspunt naar werknemer is zelfstandig, een of twee is aandacht, drie of meer is twijfel. `outcome_summary` per gezichtspunt: de sleutel, de richting en de vragen, zonder aantallen. De functie geeft de uitkomst niet terug: die staat op E8 (2.10) |
| Daarna | terug naar Mensen met `?afgerond=`: De uitkomst staat klaar. Je bekijkt en legt hem vast in het dossier., met Volgende: {name} naar de volgende persoon op Jij: afronden. Dat staat in een melding op de tab en niet in een toast, omdat een toast geen knop kan dragen. De persoon staat op Jij: vastleggen, zonder knop tot 2.10. Een gewijzigd antwoord haalt de uitkomst weg (`clear_dossier_outcome`) |
| Rechten | eigenaar, planner en de leider van het project, zoals `manages_booking`. `start_dossier`, `set_dossier_answer` en `prefill_dossier_answers` blijven uit te voeren door een ingelogde gebruiker: alle drie controleren zelf `manages_booking` |
| De module | `src/modules/dossiers`: `completion.ts`, de onderdelen `QuestionStep`, `CompletionFacts` en `IntakeSummary`, en de pagina E9 op `/dossiers/:id/afronden`. Andere modules gebruiken alleen `openDossier` uit `index.ts`. De teksten in de naamruimte `complete`, geladen met `core/i18n/dossiers` |
| Databasetests | N134 tot en met N138, met de controle van de stap: afwijken zonder toelichting kan niet (N136), geen richting te lezen (N134), de uitkomst volgt de grenzen van DOSSIER 4.2 (N137). De tegenproef geeft nog steeds 23 fouten |

### 3.71 Het dossier (23-12)

Pascal gaf op 23-12 akkoord op de negen voorstellen voor 2.10.

| Onderwerp | Keuze |
|---|---|
| Lezen | `dossier_view` geeft alles voor E8: de kop, de rollen, de uitkomst, per gezichtspunt de naam, de richting en de vragen met antwoord en herkomst, de afspraken, de besluiten, en `viewer` (manager, project_lead of worker). Zonder uitkomst geen gezichtspunten. Lezen mag eigenaar, planner en de leider van het project, de zzp'er pas als het dossier is vastgelegd. Na het vastleggen leest de functie de momentopname, met 2.11 |
| De zzp'er en een concept | de policy `dossiers_select` liet de zzp'er een concept lezen via `can_read_booking`. Nu: `manages_booking` of (vastgelegd en `can_read_booking`). Antwoorden, besluiten en toelichtingen volgen het dossier (N139, N142). Dit is de controle van de stap |
| Standen | niet afgerond: Dit dossier is nog niet afgerond., met Naar afronden. Met een uitkomst: de samenvatting en Antwoorden aanpassen naar E9. Twijfel zonder besluit: Vastleggen kan pas na een besluit. Ingetrokken: de reden, door wie en wanneer, met Naar het nieuwe dossier. De projectleider ziet alles, zonder besluiten en zonder intrekken |
| Twijfel | de vijf wegen even groot: aanpassen, uitzendbureau, payroll, in dienst, afzien. Rechtstreeks contracteren alleen in een keten (2.15). Toch doorgaan staat ernaast, niet in rood. Altijd een motivering. `record_dossier_decision`: alleen eigenaar of planner (`decides_booking_as`), alleen op een concept met Twijfel. Afzien legt het besluit vast en roept daarna `cancel-booking` aan met de motivering als reden: twee aanroepen |
| Aandachtspunten | per gezichtspunt dat naar werknemer wijst een toelichting en de voorgestelde afspraak, met Opnemen. Bewaard in de nieuwe tabel `dossier_viewpoint_notes` via `set_viewpoint_note`. De afspraak komt uit de opdrachtbevestiging en is vooraf ingevuld met wat Kordis weet (`proposed_clause`): de einddatum, de certificaten van de rollen, en wie de voorwaarden inbracht als dat de zzp'er was. De rest blijft tussen haken; opnemen kan pas zonder haken, ook in de database. De afspraak bij ondernemerschap alleen als de intake hem draagt (`intake_supports_entrepreneur`): niet een klant, de grootste onder twee derde, en vrij om te weigeren. Een toelichting wordt verplicht bij het vastleggen, in `lock-dossier` (2.11) |
| Intrekken | `withdraw-dossier` (met sessie) roept `withdraw_dossier_as` aan (alleen service role). Eigenaar of planner, met een verplichte reden; de projectleider krijgt niet gevonden. Nieuwe kolom `dossiers.withdrawn_by`. Was het vastgelegd, dan een melding `dossier_withdrawn` voor de zzp'er, zonder uitkomst. Daarna begint Afronden een nieuw dossier; het oude blijft te lezen |
| De sjablonen | de concepten van de vaste afspraak (DOSSIER 10.3) en de opdrachtbevestiging (10.4) staan in `docs/sjablonen/`, niet in `content/`: die map is van de site. Wat de app invult staat tussen `{{ }}`, een blok dat alleen soms geldt tussen `{{#als ...}}` en `{{/als}}`. `scripts/seed-dossier.mjs` schrijft er migratie 0049 van, met de negen clausules letterlijk uit DOSSIER 10.7, elk met de sleutel van zijn gezichtspunt; `check` vergelijkt. 0049 gaat pas naar het project als Pascal de teksten heeft gelezen |
| Links | Jij: vastleggen (Bekijk en leg vast) en Dossier op de tab Mensen openen E8. De melding na afronden heeft ook Bekijk en leg vast. De link voor de zzp'er vanaf F4 komt met 2.11 |
| Niet in 2.10 | vastleggen, de momentopname, de documenten, exporteren en de afspraak intrekken horen bij 2.11, 2.12 en 2.16; de uitvraag bij 2.14. De knop Vastleggen komt met 2.11 |
| De module | `src/modules/dossiers`: `dossier.ts`, de onderdelen `ViewpointList`, `AttentionPanel`, `DoubtPanel`, `DecisionList` en `WithdrawDialog`, en de pagina E8 op `/dossiers/:id`. `AnswerOrigin` staat in `core/patterns/questions`. De teksten van `dossier` uit TEKSTEN-APP-M2B 4 zijn er nu allemaal, met Bij het bouwen erbij (2.10) |
| Databasetests | N139 tot en met N143: de zzp'er ziet een concept niet en het vastgelegde wel, toelichtingen en afspraken, een besluit alleen met motivering, intrekken met een reden. De tegenproef geeft nog steeds 23 fouten |

### 3.72 Vastleggen (23-12)

| Onderwerp | Keuze |
|---|---|
| Drie delen | `lock_dossier_as` legt vast met de snapshot en de hash. De functie `lock-dossier` maakt daarna de pdf en zet hem in de bucket `documents`, op `<org>/<klus>/opdrachtbevestiging-<dossier>.pdf`. `attach_confirmation_as` maakt het document (Wacht op handtekening), de handtekening van wie vastlegt met het bewijs, het verzoek aan de zzp'er en het token (30 dagen, `link_days_signature`). Een pdf past niet in een transactie. Mislukt de pdf of het tweede deel, dan zegt E8 dat de bevestiging nog niet klaar is, met Opnieuw proberen; dat gaat verder en legt nooit twee keer vast |
| Wanneer vastleggen kan | eigenaar of planner, op een concept met een uitkomst en bevestigde antwoorden. Bij Twijfel pas na een besluit Toch doorgaan; bij Aandachtspunten pas met een toelichting bij elk gezichtspunt dat richting dienstbetrekking wijst. Zonder sjabloon kan het niet (`unavailable`) |
| Verzegeld | een trigger op `dossiers`: een vastgelegd dossier mag alleen nog naar ingetrokken, en daarna verandert niets meer. Ook niet met de service role. Besluiten gaan alleen via `record_dossier_decision`; de policy om rechtstreeks te schrijven is weg en een trigger houdt ze na het vastleggen dicht |
| De pdf | `pdf-lib` 1.17.1 (gratis), met de standaardletter: die kent ë en €. Het sjabloon in markdown wordt ingevuld uit de snapshot alleen, met koppen en alinea's en het bewijsblad. Een onbekend veld is een fout. Vaste datum in de pdf, dus dezelfde snapshot geeft hetzelfde bestand. De sha256 van het bestand staat in `documents.file_hash` en in de handtekening |
| De teksten van de pdf | `supabase/functions/_shared/pdf/texts.json` is een kopie van de sleutels uit de TEKSTEN-documenten; een test houdt ze gelijk |
| De mail | `mail.sign.requestLocked` aan de zzp'er, met de link naar D3 `/ondertekenen/:token`. Zonder uitkomst en zonder prijs. Komt de mail niet aan, dan is het dossier toch vastgelegd en zegt E8 dat |
| Wat E8 erbij toont | de knop Vastleggen en bevestiging versturen voor eigenaar en planner, met je naam in de zin; daarna wie vastlegde en wanneer, op wiens handtekening het wacht, de certificaten en de intake van toen, de regel voor een partij buiten Nederland, de documenten met wie tekende, en het kenmerk van de snapshot |
| F4 | het blok Het dossier: voor het vastleggen dat het bedrijf ermee bezig is, daarna de uitkomst met Lees het dossier naar E8 |
| Niet in 2.11 | D3, G2, het tekenen door de zzp'er en de bevestiging intrekken (2.12); een document toevoegen (2.13); exporteren (2.16); de uitvraag in de snapshot (2.14) |
| In het project | migratie 0050 en de functie wachten op 0049: `db push` zet ze samen in het project, en 0049 gaat pas als Pascal de sjablonen heeft gelezen |
| Databasetests | N144 tot en met N148: vastleggen pas als alles er is, verzegeld ook voor de service role, een bevestiging een keer met de eerste handtekening en het verzoek, E8 uit de snapshot, en intrekken als enige stap daarna. F13 en F16 aangepast. De tegenproef geeft nog 23 fouten |


### 3.73 Tekenen (23-12)

| Onderwerp | Keuze |
|---|---|
| Drie plekken | D3 op `/ondertekenen/:token` met de link, zonder account. Dezelfde inhoud in de app op `/ondertekenen/document/:id`, met het id van het verzoek en de sessie. G2 op `/ondertekenen` met de tabs Wacht op mij, Wacht op een ander en Getekend, voor de onderneming waar je nu voor werkt. G2 staat in het menu, met het getal uit `signing_waiting` |
| Getekend | pas als alle verzoeken van het document getekend zijn. Dan gaat het document op `signed`, bij een vaste afspraak ook de afspraak, en eindigt de afspraak die hij vervangt (`superseded`). Iedereen die tekende krijgt een melding en de mail `sign.signed` |
| Het kenmerk | de browser stuurt de hash mee die hij toonde. Wijkt die af van het document, dan weigert de database met `conflict` en zegt D3 dat de pagina opnieuw moet |
| Het e-mailadres als bewijs | via de link telt het openen van de link (`email_link`); in de app de bevestiging van het account (`session`). Het bewijsblad noemt welke |
| Het bewijsblad | per handtekening de naam, het adres, het tijdstip, de manier, het adres van de verbinding en het kenmerk. Achter het origineel geplakt als `...-getekend.pdf`, naast het origineel, in `documents.signed_file_path`. Het origineel blijft wat er getekend is. Lukt de kopie niet, dan staat de handtekening toch, met het bewijs in Kordis |
| Ik teken niet | met een reden die leeg mag zijn. Wie het vroeg krijgt een melding en de mail `sign.declined`, zonder de reden: die staat bij het document in de app. Het verzoek blijft open tot het wordt ingetrokken |
| De vaste afspraak | Klaarzetten om te tekenen op E12, alleen voor de kant van het bedrijf, op een afspraak die op Wacht op handtekening staat. De functie vult `docs/sjablonen/vaste-afspraak.md` in uit de afspraak, met de polis van de zzp'er als die er is en anders `staat niet in Kordis`, en de wettelijke 30 dagen als er geen betaaltermijn is. Een verzoek voor wie klaarzet (tekent in de app) en een voor de eigenaar van de onderneming van de zzp'er, met een link |
| Intrekken | `withdraw-agreement`: eigenaar of planner, alleen zolang het wacht. Op E8 Opdrachtbevestiging intrekken, op E12 Intrekken. De links vervallen; wie nog niet tekende krijgt `sign.withdrawn`, zonder knop. Een vaste afspraak kan daarna opnieuw worden klaargezet. Een ingetrokken dossier trekt zijn opdrachtbevestiging mee (trigger) |
| Herinner | `remind-signature`, nieuw: hooguit een keer per dag per verzoek, met een nieuwe link. Op de pagina van het document in de app, niet in de rij van G2: een knop in een rij die zelf een link is, kan niet |
| De tekst op D3 | `documents.body_md`, de ingevulde markdown, als HTML met `marked`. HTML in de tekst wordt tekst, een link alleen zijn tekst. Pas onderaan geweest, of na een tweede klik, wordt er getekend |
| In het kort | niet gebouwd: de tekst van het document zelf staat er volledig boven het formulier. Komt als D3 het nodig blijkt te hebben |
| `request-signature` | naar 2.13: in 2.12 bestaat geen document dat je zelf toevoegt |
| Een verlopen link | noemt wie het vroeg, verder niets van het document (D00 3) |
| In het project | migratie 0051 en de vijf functies wachten op 0049, net als 0050 en `lock-dossier` |
| Databasetests | N149 tot en met N158: intrekken met het dossier, klaarzetten alleen door het bedrijf, G2 en het document alleen voor wie tekent of vroeg, het kenmerk en ik teken niet, getekend pas met beide en dan de afspraak, een handtekening verandert nooit, herinneren en intrekken, alleen via de functies, en E12 en G2 na het tekenen |

### 3.74 Buitenland en documenten (23-12)

| Onderwerp | Keuze |
|---|---|
| De landenregels | migratie 0053, versie 1, nagekeken op 10-12-2026, voor zes landen: BE, DE, FR, AT, CH en GB. Alleen wat we bij de officiële bron lazen is een regel (A1 voor de vijf Europese landen, de melding in Zwitserland 8 dagen vooraf, de grens van 90 dagen, de route in het VK). De rest staat op Zelf nagaan, met de bron en het loket. Niet nodig staat er nergens in: een databasetest weigert het zonder bron (N159). Pascal kijkt ze na (ACTIES-PASCAL) |
| Om te weten | een nieuwe kolom `country_rules.creates_item`: de grens van 90 dagen in Zwitserland is iets om te weten, geen item om in te dienen |
| De vraag in België | een vraag, `be_builds_structure`. Bij ja komt Limosa erbij als Zelf nagaan, bij nee gaat het weg. Het antwoord geldt per klus en loopt via `answer_country_question` |
| De items | de trigger `bookings_abroad_and_documents` maakt ze bij versturen en accepteren, en bij een andere startdatum of een ander land. De termijn is de startdatum min de dagen vooraf. Een ingediend item blijft staan. Verstreken is een feit bij het lezen (`country_item_state`), niet in de tabel |
| Indienen | alleen via `submit_country_item`. Wat de zzp'er regelt, dient hij in na het accepteren, met een bestand in de bucket `foreign` onder de klus. Wat het bedrijf regelt, zet het bedrijf op Is geregeld, met een bestand als het wil. De browser schrijft geen item en geen antwoord zelf (rechten ingetrokken) |
| Herinner | `remind-country-item`, nieuw: alleen bij wat de zzp'er regelt, na het accepteren, hooguit een keer per dag. De mail `mail.deadline.abroad` noemt het item, het land en de termijn, en linkt naar F4. De namen van de landen staan in de mail uit `common.country.*`. Herinneren vanzelf komt met 3.3 |
| Zelf nagaan bij | {authority} is de host van de bron, bijvoorbeeld zoll.de. `abroad.rule.who.client` wordt niet gebruikt: geen regel van versie 1 legt het bij de klant |
| De tab Buitenland | alleen als een klus op het project buiten Nederland is. Per land de regels met de bron (`CountryRules` in `core/patterns`), per persoon de vragen, de items met Bewijs bekijken en Herinner, en wat jullie zelf regelen. De zzp'er ziet hetzelfde blok op F4, waar hij antwoordt en indient, en op D2 alleen om te lezen (`get_job_by_token` geeft `abroad`) |
| De tab Documenten | Document toevoegen: de browser zet de pdf onder het bedrijf in de bucket `documents`, `request-signature` leest hem terug en berekent zelf het kenmerk. Ter informatie, of iedereen op het project tekent: dan een verzoek en een link per persoon die de klus accepteerde. Wie later accepteert, krijgt zijn verzoek van de database en zijn link van `respond-to-booking`. Wie geannuleerd wordt, telt niet meer mee; getekend is het als de rest tekende |
| Herinner iedereen | roept `remind-signature` aan voor elk verzoek dat het mag; een functie voor allen tegelijk is er niet |
| Intrekken | `withdraw-agreement`, nu ook voor een document van een project. Wat getekend is, blijft getekend |
| Een nieuwe versie | een nieuw document: intrekken en opnieuw toevoegen, zoals `projectDocs.newVersion` zegt |
| De teksten | de namespaces `projectDocs` en `abroad`, met een eigen lader. Wat erbij kwam staat in M2B en M2C onder Bij het bouwen erbij (2.13) |
| In het project | migraties 0052 en 0053 en de functies `request-signature` en `remind-country-item` wachten, met 0049 tot en met 0051, op het lezen van de sjablonen. `respond-to-booking` en `get-job-by-token` gaan daarna opnieuw |
| Databasetests | N159 tot en met N166: Zelf nagaan is geen verplichting en geen vrijstelling, de vraag in België, indienen en de termijn, herinneren, wat de tab en de zzp'er zien, en de documenten voor iedereen: verzoeken, later erbij, annuleren en intrekken |

### 3.75 Meldingen over regels en bronnen (23-12)

| Onderwerp | Keuze |
|---|---|
| Het paginadocument | er was er geen voor T2. Nieuw: `docs/paginas/T02-meldingen.md`, in de vorm van T01 |
| De knop | Klopt dit niet meer? staat onder elke bronvermelding (`SourceNote`) en bij elke landenregel. Een pattern haalt niets op, dus de app biedt het melden aan met `ReportContext` (`src/app/ReportDialog.tsx`, in `AppLayout`). Waar niemand het aanbiedt, op de site en op een linkpagina, staat de knop er niet: daar weten we niet wie meldt |
| Wat er wordt opgeslagen | `content_reports`, beveiliging aan en geen enkele regel: alleen de functies lezen en schrijven. Bij een landenregel neemt de database de naam, het land, de versie en de bron uit de regel zelf; bij een bron wat de vermelding toonde. De pagina als patroon: een nummer wordt `:id`. Een melding verandert niets aan de regel (N167) |
| Hoe vaak | hooguit tien meldingen per persoon per dag, in de database (N168) |
| Antwoorden | anders dan bij T1 opent het niet je eigen mailprogramma: het BOUWPLAN eist dat de melder ons antwoord ziet. `answer-report`, met de sessie van de beheerder en de code (aal2), zet de melding op Beantwoord met het antwoord erbij, schrijft het logboek en mailt `mail.report.answered`. Een keer: een tweede antwoord geeft conflict (N170) |
| De controledata | `admin_check_dates`: de huidige checklist en intake, het rechtsvermoeden dat nu geldt of als eerste komt, en per land de oudste datum van de huidige regels. Wat elk kwartaal wordt nagekeken (de checklist, de intake en de landen) en ouder is dan drie maanden, krijgt het label Nakijken, zonder kleur. Het rechtsvermoeden gaat mee met het minimumloon en heeft geen termijn. Het bedrag staat nog niet in de database: T2 zegt Staat nog niet in Kordis. De datum gaat omhoog met een migratie, niet in T2 (BH-3) |
| De intake | DOSSIER 11.1 noemt de intake niet. Hij rust op de OndernemersCheck uit DOSSIER 2, die we met de checklist nakijken: dus ook elk kwartaal |
| Bewaren | een jaar, zoals een vraag via Contact (`retention_days_contact`), via `purge_expired`. De privacyverklaring is versie pilot 0.7, met een rij voor de meldingen bij Welke gegevens en bij Hoe lang |
| In het project | migratie 0054 en de functie `answer-report` wachten, met 0049 tot en met 0053, op het lezen van de sjablonen: migraties gaan op volgorde |
| Databasetests | N167 tot en met N170 |

### 3.76 De uitvraag (23-12)

| Onderwerp | Keuze |
|---|---|
| Toewijzen met een voorstel | binnen de termijn is toewijzen ook het akkoord op wat de zzp'er voorstelt, zoals DATABASE 5.10 zegt. De knop op E15 heet dan Akkoord en toewijzen. Een tegenvoorstel gaat daarna via de klus. E15 is bijgewerkt |
| Toewijzen zonder afspraak | stuurde hij geen voorwaarden mee en is er geen vaste afspraak, dan maakt `assign-inquiry` een concept en gaat E15 naar E6 met `?concept=`. Er gaat nog niets weg en er telt geen gratis dossier af. DATABASE 5.10 zei een gewone uitnodiging; dat is gelijkgetrokken met E15 |
| Deels | een boeking per reeks dagen die op elkaar volgen (`inquiry_day_runs`): een klus heeft een eerste en een laatste dag. Na de termijn krijgt elke boeking een eigen uitnodiging met een eigen link |
| Welke afspraak | wat hij voorstelt, anders de vaste afspraak die hij noemde, anders de nieuwste die geldt |
| Een concept | `save_inquiry_draft` bewaart titel, bericht, datum, regels en mensen in een keer, en vervangt de regels en de ontvangers. De beleidsregels op de tabellen voor een concept blijven staan, maar de app schrijft alleen via de functie. Een groep kiezen vinkt de mensen van die groep aan |
| Versturen | vraagt een titel. Per ontvanger de regels die niet naar hem gaan omdat hij al op dat project staat (`skipped_items`); wie geen regel overhoudt, krijgt hem niet. Een token `inquiry` per ontvanger. `send-inquiry` maakt eerst de links en geeft de database alleen de hashes |
| Antwoorden | alleen met een sessie (D4 9). D4 toont de lijst ook zonder in te loggen, met Log in om te antwoorden; ingelogd als de ontvanger gaat D4 door naar F8. Aanpassen kan tot er een uitkomst is |
| Herinneren en intrekken | `remind-inquiry` is een eigen functie, hooguit een keer per dag per persoon. Intrekken gaat via `close-inquiry` met `cancel`: de links vervallen en al toegewezen klussen blijven staan |
| Meldingen en mail | elke stap is een melding in de app. De mail over nieuwe antwoorden gaat hooguit een keer per dag per uitvraag, met het aantal en nooit wat er geantwoord is. De mail over een termijn die afloopt komt met 3.3, de uitvraag op het Startpunt met 2.17 |
| Het dossier | `dossier_snapshot` neemt bij elke klus uit een uitvraag de uitvraag mee (`booking_inquiry`): de regel, het antwoord, wanneer, tot wanneer het gold en of er binnen de termijn is toegewezen |
| F8 | per regel wat er in zijn eigen agenda botst: een klus, een blokkade of een toezegging aan een ander, met wie. De kleine kalender naast de lijst komt met G1 (3.2) |
| `hold_days` | blijft standaard veertien. De tekst Dat stel je in bij Beschikbaarheid krijgt nog geen link, tot F5 er is |
| De stand van een antwoord | `inquiryAnswerState` in `core/status/inquiry.ts`, uit `outcome` en `valid_until`. Een ja geldt tot en met `valid_until` |
| Het menu | Uitvragen voor eigenaar en planner (E13), en voor een zzp'er Uitvragen (F7). Een zzp'er die zelf inhuurt ziet boven beide pagina's de tabs Aan mij en Van mij. De tellers wachten op de signalen (3.x) |
| Nog niet gebouwd | het filter op een soort certificaat op E14, de prijs bij de afspraak op D4 en F8 (alleen de naam), een herinnering aan een persoon (alleen aan iedereen), de knop Afronden op E15 (Bekijk op het project gaat naar E4.1, waar hij staat) en een knop op E10 en E12 die E14 opent. E14 neemt `?verbinding=` en `?rol=` al aan |
| In het project | migratie 0055 en de zes functies wachten, met 0049 tot en met 0054, op het lezen van de sjablonen: migraties gaan op volgorde. `get-inquiry-by-token` gaat met `--no-verify-jwt`, de andere vijf zonder |
| Databasetests | N171 tot en met N178. N175 is de controle uit het BOUWPLAN: een vastgehouden dag is bezet voor een ander bedrijf, niet voor het bedrijf dat vraagt |

### 3.77 Ketens (23-12)

| Onderwerp | Keuze |
|---|---|
| E6 in een keten | een eigen adres, `/klussen/:id/meenemen`, onder zijn eigen klus. Het gewone E6 hangt onder het project van het bedrijf, met tabs die hij niet mag zien. Dezelfde `HireForms`, met de stand `chain`: de inhurende partij is zijn eigen onderneming, de dagen liggen binnen zijn klus, en na versturen gaat hij terug naar F4 |
| De twee vragen | eerst, boven de rest van E6 (`ChainQuestions`). Kiest hij bij de eerste Rechtstreeks, dan maakt Kordis geen klus onder de zijne: de pagina zegt dat het bedrijf de persoon zelf uitnodigt, en de rest van E6 verdwijnt |
| Leiding en toezicht | het antwoord staat bij de sub-boeking (`supervision`, `supervision_checks`) en gaat in de momentopname van zijn dossier, onder `chain`. DOSSIER zegt dat het in zijn dossier staat; geen van de bestaande vragen vangt het. Zonder antwoord gaat er niets weg. Wijst het naar het bedrijf erboven, dan de melding van DOSSIER 7.4 letterlijk, met de stand van zijn toelating, de drie andere wegen en de bron. Kordis houdt niemand tegen |
| De vraag in TEKSTEN | `hire.chain.q2` was een vraag met ja of nee. DOSSIER 7.3 geeft drie antwoorden; de tekst is daarmee gelijkgetrokken |
| De bron van 7.4 | Ondernemersplein, de pagina over de Wtta, nagekeken op 19-12-2026: aanvragen van 1 mei tot en met 30 juni 2027, handhaving vanaf 1 januari 2028 |
| Versturen | alleen via `create-sub-booking`. `send_booking_invite` weigert een sub-boeking, behalve als `create_sub_booking` het zelf aanroept. De twee functies delen hun code in `_shared/bookingInvite.ts` en hebben elk een eigen grens per uur |
| De tab Keten | alleen als iemand op het project mensen meebrengt of iemand werd aangebracht. Per hoofdopdrachtnemer een kaart met zijn eigen klus en de schakels eronder als boom. Een bericht gaat bij zijn klus, met hetzelfde venster als op Mensen. Bekijk op Mensen opent de tab, niet zijn regel: de regels hebben nog geen eigen anker |
| Het verschil | alleen bij dezelfde eenheid, en bij een dagprijs alleen bij dezelfde uren. Anders `chain.difference.none`. Het woord marge staat er niet |
| Bemiddeling | het blok verschijnt alleen als er een bemiddeling op het project staat. Een vergoeding in procenten staat in `referral_fee_cents` als honderdsten van een procent. Waar je een vergoeding invult, is nog niet gebouwd |
| F4 | het blok Mijn mensen bij een geaccepteerde klus die nog niet voorbij is: zijn mensen met de stand, en Iemand meenemen. Staat Zelf mensen inhuren uit, dan de weg naar Instellingen |
| Meervoud | `chain.missing` en `job.crew.count` hebben `_one` en `_other`, zoals de andere teksten. TEKSTEN-M2B en M2C zijn bijgewerkt |
| In het project | migratie 0056 en `create-sub-booking` wachten, met 0049 tot en met 0055, op het lezen van de sjablonen. `create-sub-booking` gaat zonder `--no-verify-jwt` |
| Databasetests | N179 tot en met N184. N181 is de controle uit het BOUWPLAN: het bedrijf erboven ziet de prijs, een aantal en ja of nee, en geen dossier, antwoord, afspraken of rol van de schakel |

### 3.78 De bundel als pdf (23-12)

| Onderwerp | Keuze |
|---|---|
| De volgorde | die van een bedrijfsbezoek. De Handleiding bedrijfsbezoeken v6.0 van de Belastingdienst geeft geen vaste opbouw van een dossier, alleen wat de controleur vraagt: welke afspraken er zijn en waar ze staan, hoe het bedrijf de relatie beoordeelt, hoe het zorgt dat het werk gaat zoals afgesproken, en de stukken. Dus: omslag, inhoud, De afspraken, De beoordeling, De ondernemer, Het werk, Handtekeningen en documenten, Wie wat deed en wanneer, Bijlagen |
| Wat erin staat | wat `dossier_bundle_as` geeft: de momentopname van het vastleggen, en daaromheen wat blijft leven. De documenten en hun handtekeningen, de tijdlijn en buitenland zijn de stand op de dag van de export. Buitenland zegt dat ook, met de datum: wat werd ingediend kan na het vastleggen nog komen (E4.3) |
| De omslag | wie, het project, de dagen, de partijen, de stand (vastgelegd, of ingetrokken met de reden, door wie en wanneer), het kenmerk van de momentopname, wanneer en door wie de bundel is gemaakt, en dat Kordis vastlegt en niet oordeelt. De beoordeling is die van het bedrijf |
| De uitkomst | de lange zin uit de momentopname (`outcomeLine`), nooit alleen een woord. Geen groen of oranje: de pdf is zwart en grijs |
| De tijdlijn | `booking_timeline`, uit `audit_log`, met de zinnen `history.event.*` van M2C: de klus, de afspraken, het dossier, een gewijzigd antwoord, de documenten en de handtekeningen. Zonder inhoud: geen antwoord, geen richting, geen uitkomst. Die staan op hun eigen plek in de bundel. Alleen de gebeurtenissen van dit dossier, niet die van een eerder of later dossier van dezelfde klus. Een klus uit een uitvraag ontstaat verstuurd of geaccepteerd (0055): dat telt als de uitnodiging, en als het accepteren. Een voorstel staat op naam van wie het deed, niet van wie het opsloeg |
| Bijlagen | alleen de getekende opdrachtbevestiging van dit dossier en de getekende vaste afspraak, met hun bewijsblad, zoals ze getekend zijn. Andere documenten staan met naam, soort en stand in de lijst; een ingetrokken document als ingetrokken. Lukt het ophalen of lezen van een bijlage niet, dan zegt de bundel dat, en gaat de export door |
| Documenten van het project | alleen die van het bedrijf dat inhuurt en die deze persoon moet tekenen, met alleen zijn eigen handtekening. Wie er verder op het project tekende, staat niet in zijn bundel. In een keten staat een document van het bedrijf bovenaan er niet in: dat is een ander bedrijf (0056) |
| Een keten | het bedrijf dat inhuurt is de hoofdopdrachtnemer. De bundel noemt hem, en het bedrijf van het project bovenaan, waar leiding en toezicht naar dat bedrijf wijst. Bij Dat verschilt de twee antwoorden uit DOSSIER 7.3 |
| Wat iemand typte | een notitie, een reden of een naam is tekst, nooit opmaak: geen lege regel en geen regel die als kop, lijst of inhoud leest, en in een lijst een regel. Een letter die het lettertype niet kent wordt de letter zonder accent (Łukasz wordt Lukasz); de lettertekens van Windows-1252 blijven. Een land zonder naam (ZZ) laat de regel weg, ook in de opdrachtbevestiging, die daar eerst op vastliep |
| Voor wie | eigenaar en planner van het bedrijf dat inhuurt, ook na opzeggen: `dossier_bundle_as` vraagt geen recht op de kern. De zzp'er krijgt geen bundel; zijn eigen exemplaar is de getekende opdrachtbevestiging. Een projectleider ziet de knop niet |
| Een concept | gaat niet: de functie geeft `conflict` met `draft`. Een ingetrokken dossier dat vastgelegd was gaat wel, met de intrekking op de omslag |
| Een project | Exporteer alle dossiers in het menu van E4: een bestand met een omslag en daarna per vastgelegd dossier de bundel met zijn bijlagen, op volgorde van de eerste dag. Een ingetrokken dossier hoort er niet bij: alleen wat nu vastgelegd is |
| Direct, zonder mail | de functie maakt het bestand terwijl je wacht en geeft een link van vijf minuten; de browser slaat het op onder een naam zonder vreemde tekens. Een export op de achtergrond met een melding en `mail.export.ready` kwam met E7, in 2.17 (3.79) |
| Bewaren | in de bucket `exports`, onder `{org_id}/{booking_id}/` of `{org_id}/{project_id}/`. Elke export heeft een eigen naam, het moment met een stukje toeval. Na het opslaan gaat een eerdere export van dezelfde klus of hetzelfde project weg, maar alleen als zijn link van vijf minuten verlopen is: een collega kan er net een openen. Exports worden niet apart bijgehouden en de bundel heeft geen eigen kenmerk: het kenmerk op de omslag is dat van de momentopname |
| Grenzen | 30 exports per uur per persoon; daarboven `common.error.tooMany`. Groter dan 10 MB, de grens van de bucket, wordt niet opgeslagen: de pagina zegt het. Bij een project: exporteer ze een voor een vanaf het dossier. Een project met heel veel dossiers kan te zwaar worden voor een functie. De export op de achtergrond van 2.17 geldt voor een selectie op E7, niet voor Exporteer alle dossiers op E4 (3.79) |
| De opmaak | `_shared/pdf/layout.ts`, apart van `renderPdf`: lijsten, een inhoud met paginanummers in twee rondes, en Pagina x van y onder aan elke eigen pagina. Een bijlage houdt zijn pagina's zoals ze getekend zijn. De opdrachtbevestiging blijft precies zoals hij was. Helvetica, zoals de opdrachtbevestiging: Instrument Serif zou het lettertype in de functie moeten meenemen |
| Teksten | `dossier.bundle.*` in M2B onder Bij het bouwen erbij (2.16), `project.export.*` in M2A. `texts.json` van de pdf neemt de zinnen van de tijdlijn over uit M2C; de test vergelijkt ze daar |
| In het project | migratie 0057 en `export-dossier` wachten, met 0049 tot en met 0056, op het lezen van de sjablonen. Zonder een vastgelegd dossier is er niets te exporteren. `export-dossier` gaat zonder `--no-verify-jwt` |
| Databasetests | N185 tot en met N193, in de stand na opzeggen. N185 is de controle uit het BOUWPLAN: de planner krijgt de bundel ook zonder recht op de kern; N186 dat projectleider, medewerker, zzp'er en een vreemde niets krijgen; N189 dat de tijdlijn geen uitkomst bevat; N191 tot en met N193 wat de review vond: een ander dossier van dezelfde klus, de handtekeningen van anderen en een document van een ander bedrijf, en de klus uit een uitvraag |
| Het woord veilig | Pascal besliste op 23-12: CLAUDE.md verbiedt het als bewering over Kordis of een samenwerking. Als naam van een ding (veiligheidsregels, de soort document Veiligheidsinstructie) mag het. CLAUDE.md, TEKSTEN-SITE regel 3 en de regel Veilig hierboven zijn gelijkgetrokken |

### 3.79 Startpunt, dossiers en historie (23-12)

| Onderwerp | Keuze |
|---|---|
| De drie functies | `start_items`, `dossier_overview` en `project_history` in migratie 0058, zoals hoofdstuk 5: `security definer`, eigen controles, `null` voor wie niet mag. Alleen klussen met `hiring_org_id` gelijk aan het bedrijf: een klus lager in een keten hoort bij de hoofdopdrachtnemer (0056). Het bedrijf bovenaan leest de keten alleen via `chain_for_booking` (E4.5) |
| Het Startpunt (E1) | een groep per aanroep, zodat een trage groep de pagina niet ophoudt. Het dringendste eerst: de eerste dag van de klus, dan de datum van de regel. Wacht op jou volgt dezelfde feiten als `personStep`, zodat E1 en de tab Mensen hetzelfde zeggen. Een groep zonder regels staat er niet; een groep die mislukt zegt dat op zijn plek |
| Wie wat ziet op E1 | eigenaar en planner het hele bedrijf. Een projectleider alleen zijn eigen projecten, zonder vaste afspraken en uitvragen, en waar een planner vastlegt staat dat het bij een planner ligt (`lock_lead`). Een medewerker alleen Te tekenen, met `start.employee` |
| Een zzp'er die zelf inhuurt | start op zijn paspoort (F1), niet op E1: `start_items` geeft `null` voor een onderneming van een zzp'er. De oude vlag `passportBuilt` is weg. `start.free` wordt niet gebruikt; de gratis dossiers staan op E1 alleen bij een bedrijf dat dat heeft |
| Loopt af | een certificaat dat een rol van de klus vraagt, een intake en een item in het buitenland binnen dertig dagen, met de grenzen van `certificateStatus`: vanaf vandaag tot vandaag plus dertig. Een uitvraag waarvan de termijn binnen drie dagen afloopt. Nooit het bestand van een certificaat |
| Herinner op E1 | dezelfde functies als op de tab Mensen en G2: `remind-booking` en `remind-signature`, met hun eigen grenzen. Al vandaag herinnerd (`rate_limited` met `today`, of `conflict` met `recent`) zegt `status.step.remindLimit` en de knop gaat weg. Te vaak in een uur gaat over jou, niet over die persoon: `common.error.tooMany`, en de knop blijft. Een verzoek dat niet meer wacht, leest de groep opnieuw. Een projectleider kan een vaste afspraak niet herinneren, zoals op G2 |
| Leeg | Zo begin je alleen voor eigenaar en planner van een bedrijf zonder project: zij zien alle projecten en mogen het netwerk in. Een projectleider zonder eigen project krijgt Er wacht niets op je |
| Dossiers (E7) | de enige lijst met de uitkomst, met `OutcomePill`. Wie: eigenaar en planner alles, een projectleider zijn eigen projecten, een zzp'er die inhuurt de dossiers waar hij inhuurt. Ingetrokken alleen met het filter, en een ingetrokken dossier en zijn opvolger wijzen naar elkaar. Ten hoogste duizend rijen in beeld; de telling geldt voor de hele selectie |
| Exporteren op E7 | wat meegaat komt uit de database (`lockedIds`): de vastgelegde dossiers van de hele selectie, ook voorbij de rijen in beeld. Tot en met twintig maakt `export-dossier` het bestand terwijl je wacht. Daarboven, tot tweehonderd, op de achtergrond: een melding (`export_ready_as`) en de mail `export.ready` met een link naar `/dossiers?export=ready`, waar `{latest: true}` de laatste export van de afgelopen 24 uur ophaalt. Meer dan tweehonderd kan niet: de pagina zegt het. De lijst van meldingen (G3) komt in 3.3 |
| De rij op E7 (24-12) | vier kolommen: de persoon met zijn onderneming; het project met de dagen en de rollen; de stand met wie nog moet tekenen; de uitkomst. Met zes kolommen liepen de teksten op een smal scherm over elkaar. Een lange naam breekt alleen waar het moet, en een datum heeft een eigen span, zodat hij nooit bij zijn streepjes over twee regels breekt |
| Waar de export staat | in de bucket `exports` onder `{org_id}/selection/{profile_id}/`. Alleen eigenaar en planner (`export_allowed_as`) |
| De historie (E4.4) | alleen voor eigenaar en planner (`project.history`); de tab staat er voor anderen niet, en de route geeft I2. Uit `audit_log` van negentien tabellen en de handtekeningen uit hun eigen tabel. Elke rij heeft een zin uit `history.event.*`; een gebeurtenis zonder zin staat er niet in: een eis weggehaald, een aantal gewijzigd, een rol eraf, een verzoek om te tekenen, een voorstel dat niet is aangenomen, en wijzigingen aan een klus behalve zijn stand |
| Wat de historie geeft | alleen velden uit een vaste lijst: nooit een antwoord, een notitie, een uitkomst, een prijs of afspraken, of wat er bewaard is. Project bewerkt alleen bij naam, periode, plaats en land, met wat het was en wat het is |
| De afspraken bij de uitnodiging | `send_booking_invite` slaat ze op als voorstel van het bedrijf, en `assign_inquiry_as` bij een klus die verstuurd ontstaat. Dat is de uitnodiging, geen andere afspraken: `booking_opening_proposal` laat dat voorstel en het aannemen ervan weg, in de historie en in de tijdlijn van de bundel (0057). Een voorstel van de zzp'er en een later voorstel van het bedrijf staan er wel |
| De volgorde in de historie | het nieuwste eerst, per vijftig. Binnen een moment (een transactie) het nummer van het logboek als getal, zodat 1000 na 999 komt; een handtekening daaronder. De cursor `{at, id}` vergelijkt hetzelfde |
| Filters | in het adres, via `useListParams`, op E7 en E4.4: `zoek`, en per periode `.van` en `.tot`. `FilterBar` en `FilteredEmpty` in `core/patterns`. Filteren op uitkomst kan alleen op E7 |
| Archiveren | geen knop voor een losse klus. `archive_booking` geeft nu een antwoord: `ok`, `not_allowed`, `not_found` of `not_archivable`. Een project archiveren archiveert zijn eigen klussen op hetzelfde moment, zodat het paspoort niet meer open staat; terugzetten haalt precies die weer terug. Een klus van de hoofdopdrachtnemer in een keten blijft zoals hij is. De zzp'er houdt de klus in Mijn klussen. De tab Mensen van een gearchiveerd project toont nog wie er stond |
| Databasetests | N194 tot en met N218, en N216b. N203 en N210 zijn de controle uit het BOUWPLAN: filteren op uitkomst kan alleen bij dossiers. N214 tot en met N218 kwamen uit de review: de keten bij Mensen en archiveren, de afspraken bij de uitnodiging (ook uit een uitvraag), de volgorde binnen een moment en de export van de hele selectie |
| In het project | migratie 0058 en de nieuwe `export-dossier` wachten met 0049 tot en met 0057 op het lezen van de sjablonen (ACTIES-PASCAL 1.1) |

### 3.80 Gegevens en privacy (23-12)

| Onderwerp | Keuze |
|---|---|
| De pagina (H7) | `/instellingen/privacy`, voor iedereen met een account, buiten `OwnerLayout`, met Gegevens en privacy in het menu van Instellingen. `privacy_overview(p_org)` leest alles in een keer: de aanvraag, wat eerst moet, de akkoorden, met wie hij zijn paspoort deelt, meekijken en de kopie. Een ander krijgt niets van hem |
| De bedenktijd | veertien dagen (`account_deletion_grace_days`). `deletion_due_at` is 00:00 in Nederland, veertien dagen na de Nederlandse vandaag (`dutch_today()`); de pagina en de mail tonen die dag. Toch niet kan tot het verwijderen is uitgevoerd |
| Wachtwoord | de pagina controleert het wachtwoord zelf, zoals bij een ander e-mailadres op H1, en roept pas daarna `request-account-deletion` aan. Een verkeerd wachtwoord roept niets aan |
| Wat eerst moet | `deletion_blockers_for` met code, aantal en bij een bedrijf de naam. Het venster toont het en de knop blijft uit. Komt er in de bedenktijd iets bij, zoals een nieuwe klus, dan slaat de nacht hem over en zegt de pagina dat het wacht |
| Zacht verwijderen | Pascal besliste op 23-12: het profiel blijft met de naam, het account gaat zacht weg bij GoTrue (`should_soft_delete`). Het e-mailadres wordt `{id}@verwijderd.invalid`; telefoon, foto, geboortedatum en nationaliteit gaan weg. `sync_profile_email` slaat een verwijderd profiel over |
| Wat weg gaat | certificaten, intake, verzekeringen en eigen voorwaarden van zijn eigen onderneming als zzp'er, meldingen, beschikbaarheid, zijn plek in ons beheer, en de bestanden in `certificates`, `avatars`, `insurances` en zijn kopieën. Een klus houdt dat de intake bevestigd was, niet welke |
| Wat eindigt | zijn relaties (ook uitnodigingen zonder antwoord), met delen uit, en hun vaste afspraken, met een melding aan het bedrijf zoals bij zelf beëindigen. Zijn lidmaatschappen worden inactief. Lopende toestemmingen om mee te kijken worden ingetrokken |
| Wat op zijn handtekening wacht | een opdrachtbevestiging of vaste afspraak die nog op hem wacht, wordt ingetrokken zoals bij Intrekken; een document van een project dat meer mensen tekenen, verliest alleen zijn verzoek. Een vaste afspraak die is beëindigd, wordt niet meer getekend door een laatste handtekening. Na het verwijderen krijgt hij geen nieuw verzoek: een document van een project en een opdrachtbevestiging worden dan zonder hem compleet |
| Uitnodigingen en zijn adres | wat aan zijn account hing, verliest zijn adres: zijn links (getekend of niet), de relatie die een bedrijf met hem begon, zijn klussen, en in het logboek van die rijen. Een uitnodiging aan zijn adres die nooit aan zijn profiel hing (een uitnodiging voor een team, voor de pilot, een klus of introductie aan alleen een adres) is van wie hem stuurde en blijft. Alleen wat er was voor het verwijderen: het adres is daarna vrij voor een ander. Een getekend verzoek houdt het adres, als bewijs. Meldingen die later nog voor hem ontstaan, ruimt de nacht op |
| Wat blijft | dossiers, handtekeningen, boekingen, documenten, `legal_acceptances` en het logboek. Het logboek houdt de gebeurtenis bij zijn certificaten en intake, zonder de inhoud: Pascal besliste het op 23-12, een uitzondering op DATABASE 1.4 |
| De nacht | pg_cron om 03:30 UTC roept `process-account-deletions` aan met het geheim uit de Vault (`project_url`, `cron_secret`); de functie vergelijkt het met `CRON_SECRET` in constante tijd. Waar pg_cron, pg_net of de Vault ontbreekt, plant de migratie niets |
| Twee nachten | de eerste nacht doet de database zijn deel en zet `deleted_at` (stap `close`); de functie haalt de bestanden weg en sluit het account bij GoTrue, en `account_login_closed` legt dat vast. Een toegangstoken blijft nog tot een uur geldig (`jwt_expiry` 3600), dus wat hij in dat uur nog schrijft, mag niet blijven: de volgende nacht doet de database zijn deel opnieuw, gaan de bestanden opnieuw weg, en pas dan zegt `finish_account_deletion` dat het af is (stap `finish`) en gaat `mail.delete.done`. De mail komt dus de nacht na het verwijderen. Het oude adres wacht tot dan in `deletion_mail_to`. Lukt een stap niet, dan de nacht erna opnieuw. Een account dat al weg is (404) telt als klaar. Een tweede run die tegelijk loopt, stuurt geen tweede mail |
| Niet meer bereikbaar | een verwijderd profiel staat niet meer bij Persoon inhuren (`hire_connection_visible`), krijgt geen herinnering, geen Dit keer niet en geen melding bij het sluiten van een uitvraag. Een adres op `@verwijderd.invalid` gaat nooit naar Brevo, en komt niet in `mail_log` |
| Zijn eenmanszaak, en een bedrijf zonder iemand anders | wat die met anderen had, eindigt ook, net als bij een bedrijf waarvan hij de laatste actieve eigenaar was en waar niemand anders meer in zit: uitnodigingen voor collega's en introducties vervallen, relaties waarin hij inhuurt (met een melding aan de zzp'er), hun vaste afspraken, en uitvragen die uit staan, zoals Uitvraag sluiten. Het adres, het telefoonnummer en het zakelijke e-mailadres gaan weg; de naam, het KvK- en het btw-nummer, het land en wie tekent blijven, omdat dossiers en documenten ernaar verwijzen. De pagina en de privacyverklaring zeggen het |
| De kopie | `export-my-data` antwoordt meteen en maakt het bestand op de achtergrond: een pdf met de gegevens als `gegevens.json` erin, uit `my_data_as`. Alleen van hemzelf: geen naam, telefoon of adres van een ander, geen antwoord van een bedrijf, geen prijs van een ander. Van anderen alleen de namen van zijn opdrachtgevers. De intake als vraag en antwoord in woorden. In `exports` onder `{profile_id}/copy/`, zeven dagen; de nacht ruimt oudere op (`expired_copies`). Daarna een melding en `mail.copy.ready`. Kopie bewaren geeft een link van vijf minuten naar de nieuwste |
| Grenzen | vijf aanvragen per uur voor verwijderen en voor een kopie. Kopie bewaren telt niet mee |
| Bezig | na Vraag een kopie leest de pagina elke vijf seconden opnieuw, tot er een kopie staat die nieuwer is dan de vorige, of hooguit twee minuten. Daarna stopt het lezen, zegt de pagina `common.error.generic` en kan Vraag een kopie weer; een kopie die al klaarstond, blijft te bewaren. Na het herladen van de pagina weet hij niet meer dat hij bezig was |
| Meekijken | een tot zeven dagen, standaard zeven. Een eigenaar geeft het voor zijn bedrijf, anders voor zichzelf. Elke lopende toestemming zegt waarvoor hij geldt (het bedrijf of je eigen gegevens). Het formulier staat er zolang er voor het doel van nu (het bedrijf of jezelf) niets loopt. Het logboek toont per keer wat we openden, in woorden per soort, anders Iets anders. `mail.support.granted` gaat nog niet |
| Juridisch | de privacyverklaring pilot 0.8 (bedenktijd, kopie zeven dagen, wat blijft) en de pilotafspraak pilot 0.2 (meekijken per keer, hooguit een week), met `_shared/legal.ts` |
| Teksten | `privacy.*` in M2C 7, met Bij het bouwen erbij (2.18). De koppen van de pdf in `texts.json`, gelijk aan de teksten van de app. Velden zonder eigen tekst staan in de pdf zonder label; de gegevens in `gegevens.json` zijn volledig |
| Databasetests | N219 tot en met N250. De tegenproef heeft twaalf beschermingen; daarmee 36 fouten. Drie reviews met agents vonden samen 28 punten; ze zijn hersteld, elk met een controle |
| In het project | migratie 0059 en de drie functies wachten met 0049 tot en met 0058 op het lezen van de sjablonen (ACTIES-PASCAL 1.1). Eerst de geheimen (ACTIES-PASCAL 1.2). Of `privacy_overview` `storage.objects` mag lezen in het project, kijken we daar na |

### 3.81 De hoofdflow als test in Playwright (24-12)

| Onderwerp | Besluit |
|---|---|
| Wat de test doet | een test, `e2e/hoofdflow.spec.ts`, door KE-3 in twee browsers: de planner maakt een project met een rol en de elf vragen, huurt een nieuwe zzp'er in met afspraken; de zzp'er opent de link, maakt een account, accepteert en vult aan; de planner rondt af, ziet de uitkomst en legt vast met zijn handtekening; de zzp'er tekent via de link in de mail. De controle: de persoon staat op Compleet, met twee handtekeningen |
| Waar hij draait | de app op de laptop (`npm run dev`) tegen het echte project, zoals 3.8 zegt. Niet in `npm run check` en niet op GitHub: hij heeft de geheime sleutel nodig. Starten met `npm run e2e`, Chromium een keer binnenhalen met `npm run e2e:install` |
| De sleutel | `SUPABASE_SECRET_KEY` in `.env.local`, zonder `VITE_` ervoor, zodat Vite hem nooit in de app zet. Alleen `e2e/support/admin.ts` leest hem, in Node. Alles daar weigert een adres buiten het testdomein |
| Elke run eigen adressen | `e2e-<run>-planner@kordis-proef.invalid` en `e2e-<run>-zzp@kordis-proef.invalid`, met een wachtwoord dat de test zelf maakt en nergens opschrijft. Wat een eerdere run achterliet, zit dus nooit in de weg |
| De planner | de test maakt hem met de service role zoals registreren met een uitnodiging voor de pilot het doet: `register_account`, de kern van de pilot tot het einde van de pilot en de pilotafspraak. De zzp'er maakt zijn account zelf, in de flow |
| De mails | een mail aan het testdomein gaat niet naar Brevo maar in `test_mails` (migratie 0060), met de tekst; de test leest de link eruit en opent het pad op de eigen app. Een rij in `mail_log` blijft, met `provider_id` test. Een ander adres op `.invalid` wordt nooit verstuurd: zo'n adres kan geen mail krijgen. Een mail in `test_mails` blijft een dag |
| Teksten in de test | knoppen en velden vindt de test aan hun tekst uit dezelfde bestanden als de app (`e2e/support/texts.ts`). Een tekst die verandert, breekt de test niet |
| Opruimen | na elke run haalt de test de bestanden van die run weg via de Storage API. De rijen zijn na vastleggen en tekenen verzegeld; `supabase/admin/e2e-opruimen.sql` haalt alles weg van elk adres `e2e-...@kordis-proef.invalid`, met de triggers uit voor de duur van de transactie, en volgt zelf de verwijzingen. Een bedrijf gaat alleen weg als er niemand anders lid van is. test-04 blijft. Lokaal geprobeerd op de testdatabase |
| Wat de test vond: registreren met de link van een klus | D2 stuurt een nieuwe zzp'er met het token van zijn klus naar C3, zoals 3.65 en 3.68 bedoelen, maar `registration_invite_check` kende alleen de uitnodiging voor de pilot en die om kennis te maken: hij kreeg Kordis werkt nu op uitnodiging. Migratie 0061 laat ook `booking_invite` toe, als de klus aan dat adres ging, nog op antwoord wacht en geen profiel heeft. Hij geeft een zzp-account zonder de pilot, en de link blijft: de zzp'er neemt de klus daarna zelf aan |
| Wat de test vond: vraag 7, 8 en 9 op E9 | die staan open, maar kwamen met het antwoord van de rol al gekozen en nog niet bevestigd. Hetzelfde kiezen deed dan niets, en de planner kon het niet bevestigen. Nu staat zo'n vraag leeg, met het antwoord van de rol erboven (`complete.roleAnswer`); kiezen slaat hem op |
| Databasetests | N251 tot en met N254: alleen het testdomein, niemand dan de server leest of schrijft, en een dag bewaren. N255: registreren met de link van een klus |
| Wat de test vond bij de eerste run tegen het project (24-12) | na Persoon inhuren ging E6 naar de tab Mensen, maar ververste de lijst niet. De app houdt een lijst 30 seconden vast, dus wie Mensen net had bekeken zag Nog niemand ingehuurd. E6 ververst nu ook `projectPeople`, met een test die zonder de fix faalt. In de test zelf zoekt `personRow` de rij van de persoon, niet de rij van zijn rol eromheen |

### 3.82 Beschikbaarheid (24-12)

| Onderwerp | Besluit |
|---|---|
| Opslaan | een blokkade, een vaste regel en de twee instellingen (`busy_from_hours`, `hold_days`) hebben geen status. Ze gaan rechtstreeks naar de eigen rijen, onder de policies van 0003 en de kolomrechten op `profiles`. Geen functie ertussen |
| Zijn eigen maand op F5 | `my_availability(van, tot)` (migratie 0062): per dag zijn klussen met de naam van het bedrijf, of hij de dag blokkeerde, voor wie en tot wanneer hij hem vasthoudt, of een vaste regel geldt, en het ja of nee dat het netwerk ziet. Alleen voor `auth.uid()`, hooguit een jaar |
| Blokkeren | tik een dag, tik de laatste dag, Blokkeren: drie tikken. Een tweede tik voor de eerste draait ze om, een tik na een hele periode begint opnieuw. Slepen kiest ook. Het venster is een kaart onder de kalender, geen modal: een blokkade is snel terug te draaien. Uren per dag en een notitie mogen, de notitie is alleen voor hem. Valt er een klus in, dan zegt het venster dat de klus blijft staan |
| Verwijderen | meteen, zonder vraag (F5 4) |
| Een vaste regel | een of meer dagen van de week, met Geldt tot als dat er is. Meer dagen met dezelfde periode staan als een regel, zoals Elke maandag en dinsdag niet; in de tabel is het een rij per dag. Kiest hij in dat formulier een periode, dan wordt het een blokkade en staat hij onder Blokkades (DATABASE 9.1: een periode waarin hij niet kan is een blokkade) |
| Waar F5 staat | geen eigen plek in het menu: volgens COMPONENTS 5.4 kom je er via de Agenda. Sinds 3.2 staat de link in de Agenda (`agenda.availability.link`) en op een uitvraag naast de regel over vasthouden (`answer.hold.link`); het blok op het paspoort is weg (3.83). De route staat achter `SoleTraderLayout`. De bestanden staan sinds 3.2 in `modules/agenda/`, zoals COMPONENTS 1 zegt |
| Het netwerk, de lijst | `connection_availability(relaties, van, tot)` (migratie 0062): hetzelfde ja of nee als `network_availability`, voor veel mensen tegelijk. Hij neemt relaties, omdat de pagina's van een bedrijf iemand zo kennen, en leest ze onder hun beveiliging per rij: een relatie die je niet ziet, geeft niets. Hooguit 500 tegelijk en een jaar |
| E10 | een periode Beschikbaar in. Met een periode krijgt ieder een kolom: Kan gevraagd worden als hij alle dagen van die periode vrij is, anders Niet beschikbaar. Er verdwijnt niemand uit de lijst, en de regel dat beschikbaar geen ja is staat erboven |
| E12 | de strook voor vier weken vanaf vandaag, met de naam in de regel eronder. Geeft de database geen dagen, dan staat het blok er niet |
| E14 | per persoon de strook van de dagen die de gekozen rollen vragen, alleen die dagen. De regel dat beschikbaar geen ja is staat een keer boven de mensen |
| De strook | `AvailabilityStrip` kreeg de prop `name` voor de regel eronder. Geen kleur van een uitkomst: vrij is de kleur van een knop, niet beschikbaar een gestippelde rand |
| Databasetests | N256 tot en met N262: zijn eigen maand, gelijk aan wat het netwerk ziet, niemand anders; de lijst gelijk aan de losse functie en niets voor een ander bedrijf; alleen de dag en ja of nee; de grenzen van 500 en een jaar; anon niet |

### 3.83 Agenda (24-12)

Op 01-01 bij O.57 vervangen door 3.206: wat een bedrijf krijgt, de weergaven, onthouden op een telefoon, hoe een item eruitziet en een item openen. De regels hieronder zeggen dat waar het geldt.

| Onderwerp | Besluit |
|---|---|
| Gegevens | `agenda_items(p_org, van, tot)` (migratie 0063, voor het bedrijf herschreven in 0146), voor de onderneming waarvoor je nu werkt. Er komt geen tabel bij: de agenda volgt de klussen (DATABASE 9.1). Wie geen actief lid is krijgt niets. Hooguit 400 dagen tegelijk |
| Wat een zzp'er krijgt | zijn klussen, geaccepteerd of nog op zijn antwoord wachtend, met project, bedrijf en dagen; de dagen die hij vasthoudt voor een uitvraag, met het bedrijf en tot wanneer; zijn eigen blokkades, zonder notitie en zonder uren |
| Wat een bedrijf krijgt | eigenaar en planner alle projecten van het bedrijf die niet gearchiveerd zijn, een projectleider alleen de zijne (`can_manage_project`): de dagen en wie erop staat. Vervangen in 3.206: wie erop staat komt uit de plekken, niet meer uit geaccepteerde klussen, met de stand en bezet van nodig |
| Medewerker en crew | de dagen waarop hij zelf op een geaccepteerde klus van dat bedrijf staat. Geen link: een medewerker heeft geen pagina voor een klus |
| Wat er nooit in staat | een prijs, een voorwaarde, de stand van een dossier, de notitie of de uren van een blokkade |
| Weergaven | Vervangen in 3.206. Maand en week zijn de gedeelde kalender. De lijst van vier weken, per week in drie kolommen, geldt nog voor een zzp'er en een medewerker tot O.73; het bedrijf heeft een lijst per maand |
| Onthouden | de weergave en bij een zzp'er die inhuurt de keuze Mijn klussen, Mijn projecten of Allebei staan in `localStorage` (`kordis-agenda-view`, `kordis-agenda-show`). Een telefoon (tot en met 699 pixels, niet 560) opent altijd de lijst, ook over een eerdere keuze (3.206); een groter scherm de gekozen weergave, anders de maand |
| Hoe een item eruitziet | Vervangen in 3.206: de soorten van de gedeelde kalender. Geen groen en geen oranje |
| Een item openen | Vervangen in 3.206: een project opent een venster aan de balk, geen kaart (Modal) meer. Een klus gaat naar F4, een shift opent zijn kaart. Vastgehouden en geblokkeerd tonen alleen |
| Beschikbaarheid | een zzp'er heeft onder de agenda de link Je beschikbaarheid. Het blok op het paspoort is weg (3.82). De link naar Agenda koppelen (H6) komt met stap 3.4 |
| Menu | Agenda staat in het menu voor iedereen. De route staat niet achter `SoleTraderLayout` |
| Enkelvoud | `agenda.item.project` heeft `_one` en `_other` |
| Databasetests | N263 tot en met N269: de zzp'er ziet zijn klus, wat hij vasthoudt en zijn blokkades; geen prijs, notitie of uren; de planner ziet de projecten met wie erop staat en geen klussen; de projectleider alleen zijn project; de medewerker geen projecten; wie geen lid is niets, en de grenzen; anon niet |

### 3.84 Meldingen en meldingsvoorkeuren (24-12)

| Onderwerp | Besluit |
|---|---|
| Gegevens | migratie 0064. Een melding bewaart de soort en waar ze over gaat (`subject_table`, `subject_id`, en `detail_id` voor een tweede verwijzing). De zin wordt niet bewaard: `notification_feed(p_org, p_before, p_unread, p_limit)` geeft per melding de waarden voor de zin en waar ze heen gaat, gelezen met de rechten van de lezer. Per onderwerp beslissen de functies die er al zijn (`can_read_booking`, `can_read_document`, `can_read_connection`, `manages_inquiry`, `is_org_member`) |
| Wat er niet meer is | mag de lezer er niet meer bij, of is het weg, dan zegt de regel Dit bestaat niet meer, of je kunt er niet meer bij. Zonder naam en zonder link. I2 is geen route maar een component achter de bewakers, dus een regel linkt er niet naar |
| Wat er nooit in staat | een prijs of een uitkomst. N271 en N282 kijken het na |
| Per onderneming | G3 en de bel tonen de meldingen van de onderneming waarvoor je nu werkt, en die zonder onderneming. Heeft een andere onderneming ongelezen meldingen, dan zegt een regel bij welke |
| Gelezen | via `mark_notifications_read(p_org, p_id)`: een melding of alle van deze onderneming. Een update van `read_at` uit de browser kan niet meer (`revoke update (read_at)`), volgens de regel dat elke overgang via een functie loopt |
| Een regel openen | zet hem op gelezen en gaat naar waar hij over gaat: een zzp'er naar zijn klus (F4), een bedrijf naar de tab Mensen van het project, een document naar de tab Documenten, een verbinding naar Netwerk of Opdrachtgevers, een uitvraag naar E15 of F7, een termijn van een certificaat naar het paspoort. Een voorstel bij een klus leest anders dan een voorstel voor een vaste afspraak |
| Voorkeuren | per groep: Klus, Dossier, Netwerk en afspraken, Uitvraag, Account. `my_mail_preferences()` en `set_mail_preference(groep, aan)`. Termijnen en Verzoeken om te tekenen gaan altijd per mail, met de reden erbij en zonder schakelaar. De keuzes gelden voor de persoon, bij elke onderneming |
| Waar de voorkeur geldt | op een plek: de gedeelde afzender in `_shared/mail/send.ts`. Hij vraagt `mail_wanted(adres, groep)`; staat de groep uit, dan gaat er geen mail en komt er geen rij in het logboek. Is er geen account bij het adres, of lukt de vraag niet, dan gaat de mail wel. Een mail die je kunt uitzetten heeft onderaan een link naar `/instellingen/meldingen` |
| Herinneringen | `run_reminders()` maakt ze, `send-reminders` stuurt de mails. Certificaten die een klus vraagt en die voor of tijdens de klus verlopen, en de intake: 30, 7 en 2 dagen ervoor. Termijnen in het buitenland en het eind van het vasthouden bij een uitvraag: 7 en 2 dagen ervoor. Een klus beantwoorden: 2 dagen ervoor. De 2 is de instelling `reminder_before_expiry_days`. Eigenaar, planner en de projectleider van het project krijgen ook de herinnering over een certificaat en over het buitenland. De mail bij een klus beantwoorden is `job.reminder`, dezelfde als bij Herinner |
| Een keer per dag | hooguit een herinnering per dag per onderwerp en per persoon: de kolom `reminder_day` en een unieke index. Een tweede run op dezelfde dag maakt niets (N280) |
| Wanneer | elke dag via pg_cron om `0 6 * * *` UTC, dus 07:00 in de winter en 08:00 in de zomer, met hetzelfde `cron_secret` als de nacht (3.80). `send-reminders` gaat erheen met `--no-verify-jwt` en weigert zonder het geheim |
| De bel | bovenaan het menu naast de keuze van de onderneming, met het aantal ongelezen als getal en nooit een bolletje. Een klik opent de laatste tien, Alles gelezen en Alle meldingen. Meldingen staat ook in het menu met het aantal. Het aantal vraagt het elke minuut opnieuw; meteen komt met stap 3.5 |
| G3 | per dag, nieuwste eerst: Vandaag, Gisteren, dan de datum. Het filter Ongelezen, Alles gelezen, Oudere meldingen per 50, en de link naar H5. Een termijn heeft een eigen icoon en zegt Termijn voor een schermlezer |
| Databasetests | N270 tot en met N282: de eigen meldingen met de zin; een regel die weg is zonder waarden; geen prijs of uitkomst; gelezen zetten, ook alles, en niet bij een ander; de andere onderneming; de voorkeuren en `mail_wanted`; een losse update van `read_at` en anon worden geweigerd; de herinnering bereikt de zzp'er en eigenaar en planner, niet de medewerker; de tweede run maakt niets en een dubbele rij kan niet. Een oude test zette de voorkeur `booking_sent`; dat is nu de groep `booking` |

### 3.85 Agenda koppelen (24-12)

| Onderwerp | Besluit |
|---|---|
| Het adres | `https://<project>.supabase.co/functions/v1/ical-feed/<token>.ics`: op het adres van Supabase, want Google wil https en zo is er niets bij Vercel nodig. Het project voor de pilot (4.1) krijgt toch nieuwe adressen. Het adres eindigt op `.ics`, omdat sommige agenda's daarop letten |
| Maken | via de edge function `create-calendar-feed`, met een sessie: een willekeurig token zoals elke link, en de database bewaart alleen de afdruk (`create_calendar_feed`, alleen voor de service role). Het adres komt een keer terug en is daarna niet meer op te vragen. Hooguit 10 per uur per persoon |
| Een per persoon | een adres voor zijn eigen klussen, en per project een per persoon. Een nieuw adres maken zet het oude meteen dicht (`revoked_at`). Uitzetten gaat via `disable_calendar_feed(p_project)` en raakt alleen zijn eigen adres |
| De stand | `calendar_feed_status(p_project)` zegt alleen of er een adres is, sinds wanneer en wanneer het voor het laatst is opgehaald (de nieuwe kolom `access_tokens.last_used_at`, hooguit elke 15 minuten bijgewerkt). Geen stand betekent: niet aan jou, en dan staat er geen knop |
| De eigen agenda | alleen geaccepteerde klussen: een klus die op je antwoord wacht staat er niet in, een geannuleerde verdwijnt bij het volgende ophalen. Klussen die meer dan 90 dagen voorbij zijn vallen eruit. Een klus is een afspraak over hele dagen, van de eerste tot de laatste dag. De titel is het project, de plaats de locatie met de stad, en de omschrijving Klus voor {bedrijf}, met een link naar de klus (F4) als het een klus van zijn eenmanszaak is |
| Een project | per geaccepteerde persoon een afspraak, {rol}: {naam}, over zijn eigen dagen, met een link naar de tab Mensen. De agenda heet naar het project. Eigenaar, planner en de projectleider van dat project maken het vanaf het project (E4, Meer, Agenda koppelen, in een venster), ieder zijn eigen adres. Het adres stopt vanzelf als hij het project niet meer beheert |
| Wat er nooit in staat | een prijs, een voorwaarde, een afspraak, de stand van een dossier of de naam van een ander in de eigen agenda. De functie `calendar_feed` geeft die velden niet; N284 kijkt de velden na |
| Een fout adres | onbekend, dichtgezet, voor iets anders of niet meer van jou geeft hetzelfde: 404 en niets. Alleen een fout adres telt voor de grens per afzender (30 per uur), zodat de servers van Google, die veel adressen ophalen, niet worden geblokkeerd. Een token voor iets anders telt ook als mislukte poging op dat token, en na vijf is het dicht, zoals bij de uitnodiging |
| Account weg | het token draagt het e-mailadres van wie het maakte, zodat het verwijderen van een account (0059) het dichtzet. Een account dat wordt verwijderd krijgt geen agenda meer en kan geen adres maken |
| Het bestand | `_shared/ical.ts`, volgens RFC 5545: regels van hooguit 75 bytes, CRLF, tekens in tekst geescaped, `UID` per klus, en `REFRESH-INTERVAL` en `X-PUBLISHED-TTL` van een uur als voorstel. De teksten in de agenda staan in TEKSTEN-APP-M3 5 en in `nl.json` onder `shared`. `ical-feed` gaat erheen met `--no-verify-jwt` |
| De drie stappen | op 24-12 nagelezen op de hulppagina's van Google, Apple en Microsoft. Google voegt een adres alleen op een computer toe; Outlook werkt meestal elke drie tot zes uur bij. De stappen staan dicht, per agenda open te klikken |
| Waar de link staat | H6 in het menu van Instellingen, voor iedereen. Op de agenda (G1) onderaan de link Zet je klussen in je eigen agenda. Op H6 leest wie projecten beheert dat een project een eigen adres heeft |
| Databasetests | N283 tot en met N292: maken en de stand; de inhoud met precies de velden; een nieuw adres zet het oude dicht; uitzetten; een project alleen voor wie de klussen beheert; een lid dat niet meer actief is krijgt niets; een token voor iets anders telt als poging; een account dat wordt verwijderd; de browser en anon kunnen niet maken, niet lezen en niet uitzetten. Een oude test (N47) koos willekeurig een klus en kon zo de klus van N280 verschuiven; hij slaat die klus nu over |

### 3.86 Planning in de kern (24-12)

Besloten door Pascal op 24-12 (MASTERPLAN besluit 33 tot en met 36).

| Onderwerp | Besluit |
|---|---|
| Wat | heel Planning hoort bij de kern: projectdagen en shifts, team samenstellen, planbord, eigen personeel, vervanging, chat en berichten, beoordelen, crew leveren en de eigen agenda twee kanten op. Er blijven zes modules |
| Wanneer | voor de pilot, in een eigen fase MP in het BOUWPLAN, na M3 en voor M4. Of de pilot in april blijft, zeggen we als de paginadocumenten er zijn |
| De prijs | de kern kost € 49,50 per maand, zonder btw, en het jaar twaalf maanden voor de prijs van tien. De site, de teksten, de rij in `modules` en de juridische teksten volgden in stap P.1 (3.88); de pilot is gratis, dus niemand betaalde de oude prijs |
| De flow van de planner | alles vanuit het project. Dagen, team, de uitvraag en bevestigen zijn tabs of stappen op het project, geen losse pagina's. De uitvraag (E13 tot en met E15) wordt onderdeel van het project en vraagt per dag of shift |
| Wat blijft | rollen, het netwerk, afspraken, de uitvraag, dossiers en de agenda een kant op blijven zoals ze zijn en krijgen er dagen en shifts bij. Een klus zonder dagen en shifts blijft werken |
| De eigen agenda twee kanten op | de gebruiker kiest welke van zijn agenda's meetellen (H6 8, PL-11). De manier (een adres van de eigen agenda, of een koppeling met Google en Microsoft) kiezen we in P.2. Gekozen op 24-12: een adres per agenda (3.89). Op 28-12: Google en Outlook koppelen, iCloud via een adres (3.145) |
| Principe 9 | geldt niet voor Planning. Voor de zes modules blijft het go-signaal |
| Stap 3.4 | blijft een kant op en gaat zo door. Twee kanten op komt in MP |

### 3.87 Signalen (24-12)

| Onderwerp | Besluit |
|---|---|
| Wat een signaal is | een bericht op een privékanaal van Realtime dat zegt dat er iets gebeurde, nooit wat: de inhoud is altijd `{}`, zonder naam of id. De gebeurtenis heet `notification` of `signature`. Wie luistert, haalt opnieuw op met zijn eigen rechten (DATABASE 10.5) |
| De kanalen | `profile:<id>` alleen voor die persoon, `org:<id>` alleen voor eigenaar en planner. `signal_topic_allowed` beslist het, in een policy op `realtime.messages` voor lezen. Er is geen policy voor schrijven: een browser stuurt nooit een signaal (N299) |
| Waar het vandaan komt | drie triggers die alleen een signaal sturen (migratie 0066, DATABASE 1.5). Een nieuwe melding geeft een signaal aan die persoon, een per persoon per statement. Een nieuwe handtekening of een verzoek dat verandert (geweigerd, ingetrokken, bekeken) geeft een signaal aan de onderneming van het document en aan iedereen die moet tekenen. Dit wijkt af van DATABASE 12.3, waar de edge function het signaal stuurde: meldingen worden op 56 plekken in 16 migraties geschreven, meestal in een databasefunctie. Akkoord van Pascal op 24-12 |
| De uitvraag | geen eigen signaal. Elk antwoord maakt al een melding voor eigenaar en planner, dezelfde mensen als op het kanaal van de onderneming |
| Een signaal faalt nooit door | `send_signal` vangt elke fout op: lukt het sturen niet, dan gaat de handtekening of de melding gewoon door |
| In de app | `useSignal(topic, onEvent)` in `core/data`: een privékanaal per onderwerp, gedeeld als twee delen luisteren, dicht als de laatste stopt, en pas open nadat de sessie aan Realtime is doorgegeven. `app/Signals` luistert in de schil van de app op het eigen kanaal en, als eigenaar of planner, op dat van de onderneming. Bij elk signaal maakt hij alle queries ongeldig: wat op het scherm staat leest opnieuw, de rest wordt opnieuw gelezen als het weer nodig is. Lukt Realtime niet, dan werkt de pagina zoals daarvoor |
| De bel | vraagt nog elke vijf minuten opnieuw, voor het geval een signaal niet aankomt (was elke minuut, 3.84) |
| Op Supabase | `realtime.send` zet er zelf het eigen id van het bericht bij, `{"id": ...}`. Dat is geen id van Kordis en zegt niets over de melding of het document; nagekeken op 24-12. In het project een melding voor het testaccount gemaakt: het getal bij de bel ging zonder herladen van niets ongelezen naar 1, en na weghalen en een signaal weer terug |
| De tab Mensen | blijft de wijzigingen van `bookings` volgen, zoals in 3.69. DATABASE 12.3 noemt hem nu als derde plek |
| Databasetests | N293 tot en met N300: geen enkel signaal in de hele test heeft inhoud; een melding geeft een signaal per persoon; een verzoek dat verandert geeft er een aan de onderneming en aan wie tekent; wie op welk kanaal mag luisteren (eigenaar en planner wel, projectleider, medewerker, buitenstaander en zzp'er niet); een verkeerd kanaal; zelf sturen kan niet; zonder sessie niets. Voor de test staat een nabootsing van Realtime in `supabase/tests/shims.sql` |

### 3.88 De site en de prijs, Planning in de kern (P.1, 24-12)

| Onderwerp | Keuze |
|---|---|
| De rij in `modules` | migratie `0067_core_price.sql`: de kern kost 4950 cent, de rij `planning` gaat weg. In het project hing er niets aan (geen recht op Planning in `org_entitlements`). De zes andere modules houden 2500 en blijven niet openbaar. Databasetest N301 |
| Het jaar | heeft geen kolom en geen vast bedrag meer: het is de maandprijs keer tien (`yearCents` in `site/pricing.ts`), dus € 495. Volgt de prijs in `modules`, dan volgt het jaar vanzelf. De korting op de badge blijft 17% |
| De reserveprijs | `FALLBACK_CORE_MONTH_CENTS` is 4950. De test leest 0007 met 0067 erover, zodat de twee niet uit elkaar lopen |
| Planning op de site | `site/modules.ts` geeft Planning de stand Hier werken we aan en het veld `inCore`, net als de kern. Planning houdt zijn eigen blok op Functies en zijn eigen pagina; `ModuleCards` op Prijzen toont alleen wat niet `inCore` is |
| Volgende stap | Uren en facturatie staat op Volgende stap, zonder eigen pagina: dat is de module die we hierna bouwen. Een eigen pagina komt als de bouw begint. Op de kaart van Functies een doorgetrokken rand met het label, op de tijdlijn de functies open, zonder links. Dit vervangt de regel van 24-12 dat Volgende stap een eigen pagina vraagt | besluit Pascal 30-12 |
| De pagina Planning | de lead zegt dat Planning bij de kern hoort. Onder de lead een knop Wat de kern kost naar Prijzen (A04 5). Geen prijs op de pagina zelf |
| De teksten | `site.home.road.lead`, `site.home.road.planning.body`, `site.modules.planning.body`, `site.planning.lead`, `site.pricing.company.list`, `site.pricing.modules.line`, `site.meta.featuresPlanning.description`, en nieuw `site.planning.price`. In de app vier teksten met € 49,50 |
| Juridisch | de voorwaarden pilot 0.2 en de pilotafspraak pilot 0.3, beide geldend vanaf 24-12-2026, met de nieuwe vingerafdruk in `_shared/legal.ts`. In de pilotafspraak staat nu Alles wat in de kern zit, ook Planning, zodat er later geen derde versie voor nodig is. `register-account` en `enable-hiring` leggen de versie vast en moeten opnieuw in het project |
| Volgorde in het project | eerst 0067, want de site leest de prijs bij het bouwen uit `modules`; dan de twee functies; dan de code naar GitHub, zodat Vercel bouwt met de nieuwe prijs |

### 3.89 De paginadocumenten van Planning (P.2, 24-12)

Pascal liet de indeling van het project en de plek van de uitvraag aan Claude over, met als eis een makkelijke flow van het aanmaken van het project tot het uitnodigen van eigen mensen, zzp'ers en crew. Voor de agenda koos hij een adres per agenda.

| Onderwerp | Keuze |
|---|---|
| De flow van de planner | drie stappen in het project, met een stappenbalk onder de kop (E4): Rollen (E4.6), Dagen (J1), Team (J2). Na Project aanmaken (E3) opent Rollen. Elke stap heeft een knop naar de volgende. Na het bevestigen van de planning is de balk een regel |
| De tabs van het project | Rollen, Dagen, Team, Mensen, Chat, Documenten, en Buitenland, Keten en Historie als ze er zijn. Mensen blijft de stand per persoon en zijn dossier; inplannen gebeurt in Team |
| J3 en J7 | geen eigen pagina's. Nodig tegenover gepland en Planning bevestigen staan onder in Team; een ziekmelding is een open plek bij Wat op je wacht in Team. Ziek melden doet een zzp'er in F4, een medewerker in G1. Een crewlid meldt zich in G1 of F4 bij zijn leverancier, die de vervanger kiest (J12) |
| Inplannen | in Team kies je open plekken (een, een rol op een dag, of dezelfde plek op alle dagen) en dan Wie, met vier tabs: Eigen mensen (direct, zonder dossier), Netwerk (E6 opent als paneel met de shifts), Uitvraag (E14 als paneel), Crew aanvragen |
| Begroot | is een aantal mensen per rol per shift, geen bedrag. Een budget in geld hoort bij Uren en facturatie. De prijs blijft die van de klus; een shift heeft geen eigen tarief |
| Een shift over middernacht | hoort bij de dag waarop hij begint |
| Een gewijzigde shift | een medewerker krijgt een melding; een zzp'er die al accepteerde krijgt de wijziging als voorstel (Wacht op akkoord over tijden), zegt hij nee dan komt de plek open; een leverancier krijgt de wijziging in J12 |
| Minder nodig dan er staan | overboeking in Team. De planner kiest wie blijft; Kordis haalt niemand vanzelf weg |
| De standen van een plek | een vaste lijst in J2 3: Open; Gevraagd (Uitgenodigd, Uitgevraagd, Aangevraagd); Bezet (Medewerker, Geaccepteerd, Wacht op akkoord over tijden, Crew van een leverancier, en bij crew na een gewijzigde shift Wijziging bij de leverancier); Afgemeld, dat als open telt. De telling: 38 van de 42 plekken bezet, 2 gevraagd, 2 open. Het Planbord (J5), de kop van het project (E4) en een aanvraag (J12) volgen die lijst; voor een klus gelden de woorden van E00 3 |
| Vervangers | Kordis stelt niemand voor. Bij een ziekmelding opent Wie met de filters heeft de rol, kan op deze shifts en certificaten in orde al aan; de lijst staat op naam. PL-3 zei dat de app vervangers voorstelt: dat sprak de grens van E15 8 tegen en is in FLOWS bijgesteld |
| Een botsing | zegt van buiten het eigen bedrijf nooit waarom: niet welk project van een ander, niet wat er in de eigen agenda staat. Binnen het eigen bedrijf: zie Een botsing binnen het eigen bedrijf |
| De uitvraag | onderdeel van het project. Hij begint in Team met de gekozen plekken; andere projecten kunnen erbij, zoals nu (KE-23). Maken (E14) en antwoorden bekijken en toewijzen (E15) zijn panelen in Team. Uitvragen (E13) blijft een plek in het menu, als lijst die naar de projecten leidt. `/uitvragen/:id` blijft werken en opent Team, of bij meer projecten een korte lijst |
| De projectleider en de uitvraag | E00 open punt 1 is besloten: met Planning mag een projectleider een uitvraag maken vanuit zijn eigen project, met alleen zijn eigen projecten erbij. Crew aanvragen mag hij niet; hij ziet de aanvraag en de namen, zonder prijs tot E00 open punt 2 is besloten (J2 7) |
| Persoon inhuren zonder shifts | blijft bereikbaar in het menu van het project en vanuit het netwerk, voor een klus zonder planning, met de dagen zoals nu |
| De primaire actie op het project | de volgende stap die nog niet klaar is: Rollen toevoegen, Dagen invullen, Iemand inplannen. Het project opent op Rollen (nieuw), op Team (rollen en dagen er), of op Mensen (planning bevestigd) |
| Dupliceren (PL-12) | in het menu van het project. E3 opent met de velden ingevuld behalve de periode, en Wat gaat mee: rollen, dagen en shifts, materiaal als die module er is. De dagen schuiven mee. Namen, klussen en dossiers nooit. Na opslaan op Team, met alleen open plekken |
| Het menu | Planbord (J5) onder Werk na Projecten; Berichten (J8) voor iedereen; de groep Crew leveren met Aanvragen (J11) en Mijn crew (J13) voor wie het aanzette. Eigen personeel (J6) en Afspraken met crew-leveranciers (J10) zijn tabs van Netwerk. Beoordelingen (J9) heeft geen eigen plek. COMPONENTS 5.4 |
| De routes | J1 `/projecten/:id/dagen`, J2 `/projecten/:id/team`, J4 `/projecten/:id/chat`, J5 `/planning`, J6 `/netwerk/personeel` (PAGINALIJST zei `/personeel`), J8 `/berichten`, J9 `/terugblik` en een klus op `/terugblik/:id` (dit adres staat in de mail Hoe ging het?; tot P.3 `/beoordelingen`, zie 3.90), J10 `/netwerk/afspraken`, J11 `/aanvragen`, J12 `/aanvragen/:id`, en op een telefoon Persoon inhuren vanuit een aanvraag op `/aanvragen/:id/inhuren` (E6 10), J13 `/crew`, J14 `/crew/:id`, J15 `/crew/beschikbaarheid` |
| De agenda twee kanten op | een adres per agenda (iCloud, Google of Outlook), elk een regel die je aan of uit zet. Kordis bewaart alleen wanneer iemand bezet is. Een koppeling via Google of Microsoft komt er niet: die werkt niet met iCloud en vraagt een keuring door Google. Dit vervangt wat PL-11 en H6 daarover zeiden. Besloten door Pascal op 24-12. **Vervangen op 28-12 door 3.145** |
| Gegevens | de tabellen en functies in de paginadocumenten zijn voorstellen met een Engelse naam. Ze worden vastgesteld in P.4, met geteste SQL |
| De vorm van de wijzigingen | elk bestaand document dat Planning raakt, krijgt een hoofdstuk Met Planning (P.2, 24-12) en een zin in de rij Fase. De rest van het document blijft staan, zodat zichtbaar is wat er nu gebouwd is en wat Planning verandert |
| Een botsing binnen het eigen bedrijf | noemt het andere project van het eigen bedrijf, zoals het Planbord dat doet. Van buiten het bedrijf staat er alleen bezet (J2 8, J5) |
| Shifts wijzigen na accepteren | de tijden van een shift kunnen veranderen als voorstel, dat de zzp'er accepteert of afwijst (D2, F4); tot hij antwoordt gelden de oude tijden. De afspraken van een klus wijzigen nooit. Zo aangevuld in KE-15 |
| Accepteren per shift | bij het openen staan alle shifts aangevinkt; niets aangevinkt is afwijzen. Er loopt hooguit een voorstel tegelijk per klus, over tijden of over afspraken (D2). In een uitvraag antwoordt de zzp'er per shift met Kan ik of Kan ik niet; Kan ik deels blijft voor een regel met een periode (D4). F3 en F8 volgen D2 en D4 |
| Ziek melden | kan voor elke eigen shift die nog niet voorbij is, ook als de planning nog niet is bevestigd, zonder reden (F4, G1). De klus en het dossier blijven staan. Een crewlid meldt zich bij zijn leverancier (J12). Of ziek gemeld een gegeven over gezondheid is (AVG artikel 9), staat open voor de jurist (F4, ACTIES 8) |
| De shifts van een medewerker | komen uit de plekken in Team (`shift_assignments`, voorstel), niet uit een klus: een medewerker heeft geen klus. Dit stelt 3.83 bij, waar een medewerker zijn dagen uit een geaccepteerde klus zag (G1 10) |
| De eigen agenda's | Kordis haalt ze elk half uur op en meteen na toevoegen, van vandaag tot een jaar vooruit, alleen over https en met een grens aan grootte en tijd. Een afspraak die vrij is of afgezegd, telt niet; de agendalink van Kordis zelf ook niet. Lukt ophalen niet, dan blijven de laatste tijden tellen en zegt H6 dat. Het adres staat versleuteld en de browser leest het niet. Uitzetten of weghalen gooit de tijden meteen weg (H6) |
| Bezet per tijd | een afspraak met tijden telt alleen op die tijd; een afspraak van een hele dag maakt de dag bezet (F5). Blokkades blijven per dag. Wat bezet is in de eigen agenda's, staat in F5 en niet in G1 |
| De chat van een project | een tab van het project voor het bedrijf. Wie op het project staat (zzp'ers met een geaccepteerde shift, medewerkers met een shift, eigenaar en planner van een leverancier die namen gaf) leest hem in Berichten. Crewleden van een leverancier en mensen die een zzp'er meeneemt, lezen niet mee. Alleen tekst, niet te wijzigen of te verwijderen. Hooguit een melding per uur per chat, nooit met de tekst (J4) |
| Berichten aan een persoon | een gesprek met iemand uit het netwerk is met het bedrijf: eigenaar en planners lezen het. Een gesprek tussen twee collega's is van die twee. Een gesprek tussen een bedrijf en zijn crew-leverancier is van die twee bedrijven: aan beide kanten eigenaar en planners. Adres `/berichten/:soort/:id` met `project`, `klus`, `persoon` of `bedrijf` (J8) |
| Beoordelingen | alleen bij een klus, ook bij een klus van een crew-leverancier met een zzp'er: dan beoordelen die twee elkaar. Niet voor medewerkers en crewleden in dienst: zij hebben geen klus (J9 5). Vier vaste onderdelen per kant met Goed, Kon beter, Niet goed of Weet ik niet en een toelichting, geen cijfer en geen gemiddelde. Zichtbaar als beiden invulden, of veertien dagen na de laatste dag. Na versturen niet te wijzigen. Op het paspoort alles of niets, standaard uit, en alleen voor wie het paspoort gedeeld krijgt, zonder naam van bedrijf, project of datum (J9, F1). De teksten van P.3 houden dit woord los van het oordeel over de arbeidsrelatie in het dossier |
| Eigen personeel | een uitgenodigde medewerker plan je in na zijn akkoord. Rollen geven eigenaar en planner; uitnodigen en het uurtarief zijn voor de eigenaar. De rollen kunnen al in de uitnodiging mee; ze gelden na het accepteren en zijn later te wijzigen (J6, J13). Het uurtarief staat in centen met een datum van ingang, in een eigen tabel. Certificaten van een medewerker ziet het bedrijf als hij zijn paspoort deelt, zoals bij een zzp'er. Kordis houdt geen verlof bij (J6) |
| Favorieten en notities | een favoriet geldt voor het hele bedrijf. De notitie lezen en schrijven eigenaar en planner. Ze staan in een eigen tabel (`connection_notes`, voorstel) en niet als kolommen op `connections`, omdat de zzp'er die rij leest en de beveiliging per rij werkt (E10, E12). Dit stelt DATABASE bij en gaat mee in P.4 |
| Toegang intrekken bij een medewerker | maakt zijn komende shifts open, met een melding aan eigenaar en planner. Een andere rol geven laat de shifts staan (H3) |
| De toeslag voor avond | komt er ook bij de afspraken met een zzp'er, zodat een zzp'er en een leverancier dezelfde vier toeslagen hebben: avond, nacht, weekend en feestdag. Besloten door Pascal op 24-12. Dat verandert wat er al is: `terms_sets` krijgt `surcharge_evening_*` (P.4), en het formulier voor de afspraken, de samenvatting, Mijn voorwaarden (F6), de momentopname en de opdrachtbevestiging krijgen de avond erbij bij de bouw. De tekst komt in P.3 |
| Na opzeggen | kan er niets meer gepland worden: geen eigen mensen inplannen, niet uitnodigen, niet uitvragen, geen crew aanvragen, en een leverancier wijst geen crew toe. Wat er al staat, blijft leesbaar. Chat en berichten blijven, want een bericht maakt niets nieuws. Besloten door Pascal op 24-12 (J2 9) |
| Paspoort, geen profiel | Kordis heeft geen openbaar profiel; beoordelingen staan op het paspoort (J9, F1). A04 en MASTERPLAN zeggen nu paspoort. De tekst `site.planning.part.review.body` op de site zegt nog profiel en gaat mee in P.3 |
| Meldingen | Planning brengt de soorten uit G3 10, met de groepen Planning, Berichten en Crew leveren in H5. G3 10 is de volledige lijst. Afspraken met een leverancier en beoordelingen horen bij Planning, voor de leverancier bij Crew leveren |
| Wie een crewlid is | iemand in dienst van de leverancier, met de rol `crew` via `invite-member` en D1 (op D1 heet hij Crewlid), of een zzp'er uit zijn netwerk, die via de kennismaking (D5) komt en geen lid wordt. Een medewerker kan ook in de crew en houdt zijn rol. Eigenaar en planner nodigen een crewlid uit; een medewerker uitnodigen blijft bij de eigenaar (J13, H3). Daarvoor moet `create_org_invite` voor de rol crew ook de planner toelaten; nu laat hij alleen de eigenaar toe. Dat is een wijziging voor P.4 (J13 6). Crewleden staan in H3, waar de eigenaar hun toegang intrekt of hun rol wijzigt |
| Certificaten van een crewlid | zoals in J6: van iemand in dienst als hij zijn paspoort deelt, van een zzp'er als hij deelt of tijdens een klus (J13, J14) |
| Beschikbaarheid van iemand in dienst | hij heeft geen F5; ze komt uit zijn eigen agenda's (H6). Zonder eigen agenda is hij onbekend, overal (J2, J6, J12, J15). In J15 is hij bezet als hij de hele dag bezet is. Geen lijst toont of iemand een eigen agenda koppelde (H6 10, Wie wat mag); daarom heeft J6 die kolom niet |
| Afspraken met een crew-leverancier | het bedrijf begint met het eerste voorstel, daarna kunnen beide kanten een tegenvoorstel doen. Bevestigen is genoeg, zonder document of handtekening. Een prijs per rol van het bedrijf, per uur of per dag, voor een periode, met een opmerking. De velden zijn leeg, ook bij vervangen. Een aanvraag houdt de prijs die gold bij versturen. Een melding over een afspraak noemt geen prijs; een maand voor het einde krijgen beide kanten er een. Toeslagen voor avond, nacht, weekend en feestdag, elk een percentage of een vast bedrag per uur of per dag, zoals in `terms_sets`, voor alle rollen van de afspraak. Besloten door Pascal op 24-12 (J10 9) |
| Een leverancier toevoegen | tijdens de pilot alleen een die al met Kordis werkt en Crew leveren aan heeft (J10). De leverancier ziet zijn opdrachtgevers in een tweede tab van J10, Mijn opdrachtgevers |
| Een aanvraag beantwoorden | per plek een naam of Niet te leveren. Afwijzen kan zolang er niemand op staat. Verlopen als de eerste shift begint voor er een plek is ingevuld. Een zzp'er krijgt van de leverancier een klus met dossier (`bookings.crew_request_id`, voorstel). De vraag wie contracteert wie (DOSSIER 7.2) vervalt daar, de vraag over leiding en toezicht blijft (J12) |
| Wat het bedrijf van de crew ziet | alleen de naam, en of een vereist certificaat ontbreekt (PL-2): van iemand in dienst zodra hij is toegewezen, van een zzp'er voor de shifts die hij accepteerde. Geen prijs en geen dossier. In Team heet een plek van crew altijd Crew van een leverancier; op het Planbord staat hij onder Via {leverancier} (3.205). Nooit een teken voor een botsing, zodat het bedrijf niet ziet of iemand in dienst is of zzp'er (J2 3). Dat verschilt van een keten (KE-5, E4.5), waar het bedrijf erboven meer ziet. Ook bij een zzp'er geen ja of nee op een vastgelegd dossier: besloten door Pascal op 24-12 (J12 9) |
| Gewijzigde shifts en afmeldingen bij crew | de leverancier beslist eerst, een zzp'er krijgt de wijziging daarna als voorstel. In Team staat de plek tot de leverancier antwoordt op Wijziging bij de leverancier, daarna weer op Crew van een leverancier. Bij een afmelding kiest de leverancier de vervanger: een crewlid meldt zich af bij hem (G1, F4), het bedrijf krijgt een melding en ziet Afgemeld onder Crew van een leverancier, zonder Vervanger kiezen (3.108). Trekt het bedrijf een plek in, dan gaat iemand in dienst er vanzelf af; de klus van een zzp'er annuleert de leverancier zelf |
| De rol bij een aanvraag | een rol van het bedrijf wordt gekoppeld aan een rol van de leverancier. Een rol met dezelfde naam staat al gekozen, en de keuze blijft voor de volgende aanvraag (`crew_role_links`, voorstel) |
| Crew leveren aan en uit | alleen de eigenaar. Uitzetten kan als er geen aanvraag openstaat en geen crewlid op een komende shift staat (H4) |


### 3.90 De teksten van Planning (P.3, 24-12)

Pascal gaf akkoord op twee woorden die anders zijn dan de paginadocumenten van P.2: Afmelden in plaats van ziek melden, en Terugblik in plaats van beoordelingen. De rest volgt de eenvoudigste keuze die bij de documenten past.

| Onderwerp | Keuze |
|---|---|
| Waar de teksten staan | `claude/KORDIS-TEKSTEN-APP-MPA.md`: de regels voor Planning, het gedeelde stuk (menu, stappen, `status.slot`, `status.shift`, `shift`), Dagen (J1), Team (J2), het Planbord (J5), Eigen personeel (J6), en wat Planning verandert aan E3, E4.1, E5, E6, E10, E12, E13 tot en met E15, D2, D4, F1, F3, F4, F5, F6, F8, F9, G1 en H6. `claude/KORDIS-TEKSTEN-APP-MPB.md`: de chat (J4), Berichten (J8), Terugblik (J9), de meldingen (G3) en voorkeuren (H5), en crew leveren (J10 tot en met J15, met D1, H3 en H4). De mails in TEKSTEN-MAILS hoofdstuk 8b. Naar de json gaan ze per bouwstap, met `pull` |
| Afmelden, niet ziek melden | de knop heet Afmelden voor deze shift, de stand Afgemeld, zonder reden. Zo legt Kordis geen gegeven over gezondheid vast. Het is dezelfde functie als Ziek melden in 3.89, F4, G1, J2 en J12: waar een paginadocument ziek zegt, is het zichtbare woord afmelden. De namen in de database en de functies kiest P.4 met hetzelfde woord (sign off, niet sick). De vraag aan de jurist in ACTIES-PASCAL 8.6 is daarop aangepast |
| Terugblik, niet beoordelingen | J9 heet Terugblik, op `/terugblik` en `/terugblik/:id`. Dat kan nog: er is geen mail met dit adres verstuurd. In het dossier is de beoordeling het oordeel over de arbeidsrelatie; wat bedrijf en zzp'er na afloop over het werk zeggen, heet anders. Waar een paginadocument beoordeling zegt voor J9, is het zichtbare woord terugblik. De sleutels zijn `review.*`, `passport.lookback.*` en `client.lookback.*` |
| De site | Elkaar beoordelen heet op Functies en op Planning Samen terugkijken (A02, A04), en `site.planning.part.review.body` zegt paspoort. Die vier teksten staan al in `site.json`. De ankers `#ziek` en `#beoordelen` blijven: een anker op de site verandert niet meer (`site/planningAnchors.ts`) |
| Een voorstel beantwoorden | aan beide kanten met Akkoord of Afwijzen, zoals een voorstel over de afspraken (TEKSTEN-APP-M2A 5) |
| Een botsing binnen het eigen bedrijf | noemt het andere project, ook in E6 en op E12 (Inplannen). Die twee zeiden dat er niet staat waar iemand al staat; ze volgen nu J2 8 en 3.89 |
| Shifts erbij | kiest de planner in Team iemand die al een klus op het project heeft, dan komen de gekozen shifts bij die klus, met de stand Wacht op je antwoord. Hij zegt per shift of hij komt. De afspraken blijven die van de klus; er komt geen tweede klus (E6). Mail `mail.shift.added`, melding `notification.shift.added` |
| De mails van een medewerker | een medewerker krijgt `mail.shift.planned`, `mail.shift.changedStaff`, `mail.shift.removedStaff` en `mail.shift.confirmed`, met de knop naar Agenda. Een crewlid in dienst van een leverancier krijgt dezelfde, met de leverancier als afzender |
| Een uitnodiging met shifts | `mail.job.inviteShifts`, met de shifts onder de tekst. `mail.job.invite` blijft voor een klus zonder shifts. De snelle route houdt `mail.job.inviteFast` |
| Bundelen | berichten en de chat: hooguit een mail per uur per gesprek (J8 8). De rest van Planning volgt TEKSTEN-MAILS 0 regel 11; voor twee of meer shifts tegelijk is er een gebundelde mail (`...Many`) |
| Hoe ging het? | de vraag komt de dag na de laatste shift die hij deed (J9 5). Een klus zonder shifts: de dag na de laatste dag van de klus |
| Certificaten van crew | de leverancier ziet de certificaten van iemand in dienst alleen als hij zijn paspoort deelt, zoals 3.89. J12 is bijgesteld |
| Een nieuwe leverancier uitnodigen | `mail.crew.supplierInvite` gaat niet tijdens de pilot: dan kan alleen een leverancier die al met Kordis werkt (J10 5). Waar de knop heen gaat, kiest de stap die hem bouwt |
| Een gewijzigde tekst | krijgt een nieuwe sleutel, in een tabel met de kolom Vervangt bij de bouw. Waar een klus of uitvraag zonder shifts blijft bestaan, staat de nieuwe sleutel naast de oude |
| Wat de bouw erbij nodig heeft | `common.role.crew` in `mailShared` van `scripts/texts.mjs` en in `roles.ts`; de teksten `calendar.feed.*` in de mail; de toeslag voor avond in de opdrachtbevestiging (`docs/sjablonen/`) en de momentopname (P.4). Sleutels die met Planning misschien niet meer nodig zijn, staan in MPA en MPB onder Na te lopen |
| Een gewijzigde shift | de zzp'er antwoordt met Akkoord, Kan ik niet of Ander voorstel (D2 10). Kan ik niet blijft, ook al is het een voorstel: het zegt wat er gebeurt, want zijn plek komt open |
| Het filter op beschikbaarheid | heet Kan op deze shifts, in Team en in een aanvraag, omdat beschikbaarheid per shift telt (F5 10). J2, FLOWS PL-3 en 3.89 zeggen het nu ook zo |
| Een sleutel voor hetzelfde | de link naar de chat is overal `chat.open`, die naar Berichten `messages.all`, een botsing `status.slot.clash.*` |
| Een aantal bij een rol | staat als 4 × stagehand: van een rolnaam die het bedrijf zelf kiest, maakt de app geen meervoud. J11 zegt het nu ook zo |
| De rechten van Planning in H3 | de rijen van E00 1 met Planning staan in TEKSTEN-APP-MPB 13 |

### 3.91 De tabellen en functies van Planning (P.4, 24-12)

| Onderwerp | Besluit |
|---|---|
| Waar het staat | migraties `0068` tot en met `0072`, met hun controles N302 tot en met N512 in `supabase/tests/test.sql` en de tegenproef in `mutation.sql`. DATABASE 15 beschrijft het. `docs/sql` blijft een archief (3.13); de rij van P.4 in het BOUWPLAN zegt het nu ook zo |
| De dagen van een project | geen eigen tabel: de dagen zijn de periode van het project. Een kortere periode neemt de lege shifts erbuiten mee, en kan niet als er iemand op staat (`shifts_outside_period`) |
| Een shift die vervalt | blijft bewaard met `removed_at`. Zo toont de klus van de zzp'er hem als Vervallen en noemt de melding de dag en de tijden (F4 10, G3). Een medewerker gaat er gewoon af |
| Het woord van een plek | wordt uitgerekend (`assignment_state`), niet bewaard. Een concept, een afgewezen of geannuleerde klus en een shift waar iemand nee op zei, houden geen plek vast. Zo komt een plek vrij zonder tweede schrijfactie |
| De laatste shift van een klus | leegmaken of weghalen is de klus annuleren (E4.1). De functie zegt `last_shift` en doet het niet zelf: de edge function vraagt het de planner en annuleert met `cancel-booking` |
| Eigen personeel | iedereen die actief lid is van het bedrijf, behalve crew. Een uurtarief in een eigen tabel die alleen de eigenaar leest, niet als kolom op `org_members` |
| Wie schrijft | elke schrijfactie is een functie met `p_actor`, alleen voor de service role, en geeft de ids van de meldingen terug; de edge functions van P.6 mailen ze. Rechtstreeks uit de browser alleen wat geen stand heeft: de rollen en het tarief van een medewerker, de notitie bij een relatie, `profiles.show_reviews`, en gelezen of stil bij een gesprek |
| De chat na opzeggen | blijft te lezen en te schrijven (J4 5, 3.89). Alleen een gearchiveerd project zet hem dicht. Een zzp'er leest mee vanaf een geaccepteerde shift, niet al bij een uitnodiging |
| Een gesprek met een zzp'er | hoort bij het bedrijf, de onderneming van de zzp'er en de persoon, niet bij een rij van `connections`. Begint de relatie opnieuw, dan is het hetzelfde gesprek |
| Dezelfde afspraak per project | in een antwoord op een uitvraag geldt alleen voor een uitvraag met shifts (D4). Een uitvraag van voor Planning, per periode, houdt per regel zijn eigen voorwaarden, zoals in 2.14 |
| De termijn van een terugblik | 14 dagen, de instelling `review_term_days` als hij er is. Er is nog geen rij voor in `app_settings` |
| Het adres van een eigen agenda | versleutelt de edge function `save-calendar-source` met een eigen geheim, voordat het in de database komt. Het staat in een tabel die vanuit de browser niemand leest, ook de persoon zelf niet. Kordis bewaart van een agenda alleen wanneer iemand bezet is, en hooguit 20 agenda's per persoon |
| Crew van een leverancier | het eerste voorstel voor een afspraak komt altijd van het bedrijf, en twee bevestigde afspraken gelden nooit op dezelfde dag. De prijs van een plek is die van de afspraak op de dag van de shift, toen de aanvraag ging. Een zzp'er die de leverancier inhuurt, krijgt een eigen klus onder de aanvraag; die komt nooit in Team van het bedrijf, en hij beantwoordt zijn shifts met `answer_crew_job_shifts` |
| De groep van een melding | rekent `notification_group_of` uit de melding zelf: dezelfde soort is voor het bedrijf Planning en voor de leverancier Crew leveren. Crew leveren staat alleen bij de voorkeuren van iemand van een bedrijf dat crew levert |
| Een melding van Planning lezen | blijft kunnen zolang zijn onderwerp bestaat: wat hij zegt, mocht de persoon weten toen hij kwam (de dag, de tijden en de naam van het project van zijn eigen shift). Een afmelding van crew noemt bij het bedrijf geen naam |
| Een account verwijderen | neemt de agenda's, het gelezen tot, de notities over hem, het tarief en de rollen mee, en zet zijn terugblik op niet delen. Een trigger op `profiles.deleted_at` doet het, ook bij de volgende nachten. De berichten die hij stuurde en de terugblik van een klus blijven, zoals de berichten bij een klus |
| Signalen | een wijziging in de planning geeft `planning` op het kanaal van het bedrijf, een crewaanvraag `crew` op dat van beide bedrijven. De chat gebruikt de wijzigingen van `conversation_messages` via Realtime, zoals de tab Mensen die van `bookings` (3.87) |
| De keten van een leverancier | de klus van een leverancier met zijn zzp'er staat op het project van het bedrijf, en de functies van het bedrijf laten hem weg: het project, buitenland, documenten voor iedereen, de uitvraag, een kortere periode en de kandidaten (0072, N513). Gevonden in de review van P.4 |
| Een concept | laat de zzp'er zijn shifts nog niet zien; pas als de klus verstuurd is (N515) |
| Wat er in P.6 nog bij moet | de edge functions met hun mails, de vraag van de terugblik in `run_reminders` (er is nog geen mail voor), de herinnering een maand voor een afspraak met een leverancier afloopt, en een lijst voor J9. De edge functions `invite-member` en `accept-org-invite` geven de rollen van een crewlid mee aan `create_org_invite` |

### 3.92 De bouwstenen van Planning (P.5, 24-12)

| Onderwerp | Keuze |
|---|---|
| Waar ze staan | wat op pagina's van meer modules staat, in `core/patterns/planning` en `core/patterns/messages` (COMPONENTS 4.15 tot en met 4.20). De stand van een plek en een shift in `core/status/slot.ts` (3.7). Wat op een pagina of in een module blijft, in COMPONENTS 8.1 |
| Nieuwe modules | `planning` (J5), `messages` (J8), `reviews` (J9) en `crew` (J10 tot en met J15). J1, J2 en J4 zijn tabs van het project en horen bij `projects`; J6 bij `network` |
| De stand van een plek | `slotState` leest wat de database per plek geeft en rekent niets zelf uit. Het bedrijf krijgt bij crew alleen `crew` of `crew_change`, en het type heeft geen veld voor de soort crewlid |
| Een botsing | `ClashMark` heeft twee varianten. Voor de planner zonder prop voor wat er botst of uit welke agenda |
| Afmelden | `SignOffDialog` zonder veld voor een reden. In de paginadocumenten zijn Ziek gemeld en ziek melden vervangen door Afgemeld en afmelden, en beoordeling door terugblik waar het over Planning gaat (3.90). Beoordeling blijft het woord in het dossier |
| Het paneel Inplannen | blijft E6 in `projects`. E12 opent het in het project, J12 gebruikt de keten-E6 die er al is (2.15) |
| De afspraak met een leverancier | een eigen formulier in `crew`, naast `TermsForm`. `TermsForm` blijft voor de afspraken met een zzp'er en begint leeg |
| Wanneer gebouwd | in de stap van P.6 van de eerste pagina die hem gebruikt (COMPONENTS 9) |

### 3.93 De bouwstappen van Planning (P.6, 24-12)

| Onderwerp | Keuze |
|---|---|
| De volgorde | het werk van de planner: dagen, eigen personeel, Team, de kant van wie erop staat, de uitvraag, crew. Na P.13 is een project helemaal te plannen. Daarna chat, planbord, terugblik, eigen agenda's en hergebruiken. P.19 is de test van MP |
| Bouwstenen | elke stap bouwt de bouwstenen die COMPONENTS 9 bij zijn pagina's zet, en de edge functions met hun mails uit TEKSTEN-MAILS 8b. Elke edge function roept de functie met `p_actor` uit DATABASE 15 aan met de service role |
| Twee migraties erbij | P.4 had geen functie om Crew leveren aan te zetten en geen functie om een project te dupliceren. Die komen in P.12 en P.18 |
| De privacyverklaring | een versie per stap die iets nieuws verwerkt (P.14, P.16, P.17), niet een versie vooraf |
| Het geheim voor de agenda's | `CALENDAR_SECRET` in Supabase, een poort voor P.17. De edge function versleutelt het adres voor het in `calendar_source_addresses` komt (3.91) |

### 3.94 Dagen (P.7, 24-12)

| Onderwerp | Keuze |
|---|---|
| Wat een mail van Planning zegt | migratie 0073: `planning_mail_rows(p_ids)`, alleen voor de service role. Per melding het adres, de soort, het project, het bedrijf en de shift met zijn tijden in Nederlandse tijd. Bij een voorstel ook de oude tijden, die staan dan nog op de plek. Nooit een prijs. Crew komt met P.13 |
| De edge functions van Planning | een gedeelde opbouw in `_shared/planning.ts`: sessie, grens per uur, invoer, de functie met `p_actor`, dan de mails volgens de voorkeuren en `reminder_emailed`. Een mail die faalt, houdt het antwoord niet tegen. De codes van de database worden die van de browser: `not_allowed` wordt `not_found`, `closed` wordt `locked`, `outside_period` en `last_shift` worden `conflict` met een reden |
| De groep van de mails | `planning` in de voorkeuren, voor `shift.changed`, `shift.changedStaff`, `shift.removed` en `shift.removedStaff`. Een zzp'er gaat naar zijn klus (F4), een medewerker naar zijn agenda (G1) |
| Team komt met P.9 | tot dan is de stap Team in de balk tekst zonder link, staat er geen knop Volgende: team, opent een project met dagen nog niet op Team, en is er geen primaire actie Iemand inplannen |
| Mensen op een shift | kan pas vanaf P.9. De mails bij nieuwe tijden en bij weghalen zijn er nu en getest met unittests en N517 tot en met N520; echt verstuurd worden ze vanaf P.9. De laatste shift van een klus (`last_shift`) en een kortere periode met mensen erop (E5) krijgen hun venster met P.9 |
| De tab Dagen | elke dag van de periode staat er, een dag zonder shifts als Geen werk op deze dag. Kopiëren en een shift op meer dagen gebruiken een venster om dagen te kiezen. Gearchiveerd of zonder abonnement: alles leesbaar, niets aan te passen (`open` uit `project_planning`) |
| De volgorde van de tabs | Rollen, Dagen, Mensen, dan de rest (E4 10). De kop telt de plekken naast de dossiers, als er plekken zijn. De primaire actie is Rollen toevoegen of Dagen invullen, behalve op die tab zelf |
| Een tijd | een nieuw veld `TimeInput` in `core/ui`: het tijdveld van de browser, 24 uur, per vijf minuten |
| De mappen | de module had geen mappen `hooks/` en `schemas/`: `planning.ts`, `usePlanning.ts` en `shiftSchema.ts` staan naast `roles.ts` en `useRoles.ts`, zoals de rest van de module |


### 3.95 Rollen opnieuw opgezet (24-12)

| Onderwerp | Keuze |
|---|---|
| Rol toevoegen | een pagina in plaats van een venster met drie stappen: Onze rollen, de voorbeelden en een nieuwe rol op een scherm (E11 3). De keuze staat in het adres (`?rol=`, `?voorbeeld=`, `?nieuw=1`), zodat terug in de browser terug naar de keuze gaat. Een lege tab Rollen toont dezelfde keuze meteen. `AddRoleDialog` is weg |
| Een rol overnemen | geen formulier: de naam en de eisen als tekst, alleen het aantal mensen. De periode en het werkland staan op die van het project, met een link om ze te wijzigen. `takeRole` roept `create_project_role` aan met het aantal, de periode en het land; de database nam die al aan. Geen migratie |
| De rol als hij er is | een overzicht: de kaart De rol met Wijzigen (een venster), de elf vragen, en onderaan Persoon inhuren voor deze rol (naar E6 met `?rol=`) en Bewaren als rol van ons bedrijf. Zijn er mensen uitgenodigd, dan vraagt Wijzigen alleen het aantal, en staat Eis toevoegen op de kaart |
| De elf vragen | klappen dicht als ze alle elf beantwoord zijn, ook meteen na het laatste antwoord. Antwoorden bekijken opent ze weer |
| De rij in de tab Rollen | drie regels: de naam met de stand van de vragen als label, dan periode, land en hoeveel ingehuurd, dan de eisen. Zonder eisen blijft die regel weg. Meer heeft ook Persoon inhuren voor deze rol |
| Weg | de teksten `role.locked.field`, `roles.add.own`, `roles.add.own.body` en `roles.add.example`: ze worden nergens meer gebruikt |

### 3.96 Een shift overnemen (24-12)

Vervangen op 31-12 door Eerder gebruikt, zie 3.184.

| Onderwerp | Keuze |
|---|---|
| Eerder op dit project | bij Shift toevoegen staan de shifts die al op het project staan als knoppen, met hun naam en tijden (`shift.line`). Een klik vult de naam, het begin, het eind en wie je nodig hebt; daarna kan alles nog anders. Dezelfde naam met dezelfde tijden en dezelfde rollen staat er een keer (`shiftKinds`). Alleen bij een nieuwe shift, niet bij wijzigen. Geen migratie: het komt uit `project_planning` |

### 3.97 De vragen van een overgenomen rol (24-12)

| Onderwerp | Keuze |
|---|---|
| Overzicht | de vragen van een rol hebben drie standen: overzicht, een vraag per scherm, en dichtgeklapt. Zijn er voorstellen van een eerdere rol, dan opent de rol met het overzicht: elke vraag met zijn antwoord en Wijzigen, een voorstel met het label Voorstel |
| Alles klopt voor dit project | Vervangen door 3.198: de knop heet Alles klopt en staat in de kop van De elf vragen; op een project en in Onze rollen gaat het nalopen mee met Opslaan, op de klus van een zzp'er per antwoord met `answer_role_question`. Was: bevestigt alle voorstellen in een keer, met `answer_role_question` per voorstel achter elkaar. Er komt geen nieuwe functie in de database: het is hetzelfde als elk voorstel apart bevestigen. Gaat er een mis, dan blijft wat gelukt is staan en kan opnieuw proberen de rest doen |
| Nieuwe rol | zonder voorstellen begint de rol bij de eerste open vraag, een per scherm, met Naar het overzicht |

### 3.98 De tab Project, Inhuur en de projectleider op locatie (24-12)

Pascal vroeg om alles wat bij het project hoort, de rollen en de shifts, in een tab Project te zetten, het samenstellen van het team in een tab Inhuur, en een projectleider met contactgegevens. Dit verandert 3.89 en 3.94.

| Onderwerp | Keuze |
|---|---|
| De tab Project | de rollen (E4.6) en daaronder Dagen en shifts (J1), op een pagina, met elk een kop. Het adres is `/projecten/:id/rollen`, zoals de rollen al hadden, zodat bestaande links blijven werken. `/projecten/:id/dagen` blijft bestaan en opent de tab Project bij Dagen en shifts (`#dagen`). De rol zelf (E11) en Rol toevoegen blijven eigen pagina's onder `/rollen` |
| De tabs | Project, Mensen, Documenten, en Buitenland, Keten en Historie als ze er zijn. Inhuur en Chat komen met hun stappen (P.9, J4) |
| De stappenbalk | twee stappen: 1 Project, met de rollen, de dagen en de shifts in woorden, en 2 Inhuur. Inhuur is tot P.9 tekst zonder link. De primaire actie staat er alleen als je niet al op de tab van die stap bent |
| Inhuur | de tab die tot nu toe Team heette (J2): eigen mensen, netwerk, uitvraag en crew, en vervanging bij een afmelding (J7). Waar de documenten de tab Team noemen, is het Inhuur. In de teksten is Team als naam van de tab Inhuur geworden; Team en rollen (H3) blijft. De route `/projecten/:id/team` en de naamruimte `team` blijven |
| De projectleider op locatie | naam, telefoon en e-mail per project, vrije tekst: een collega of iemand buiten Kordis. Los van de projectleiders in Kordis, die bepalen wie het project mag beheren. Iedereen die het project mag wijzigen vult het in (E3, E5) |
| Wie het ziet | de kop van het project, voor wie het project beheert. De persoon op een klus pas als hij de klus heeft geaccepteerd, op F4 en D2, met het nummer en het adres om op te tikken. Een uitnodiging geeft geen telefoonnummer weg. Dit vult het besluit van 19-12 in F4 aan |
| Controle | een nummer van 6 tot 20 tekens met cijfers, spaties, haakjes, streepjes en een plus vooraan; een e-mailadres met een @ en een punt. De database en het formulier controleren hetzelfde |

### 3.99 Eigen personeel (24-12)

Bij P.8 (J6). Wat er nog niet in de documenten stond, met de eenvoudigste keuze die erbij past.

| Onderwerp | Keuze |
|---|---|
| Waar | een tab Eigen personeel naast Netwerk, op `/netwerk/personeel`, voor eigenaar en planner (`staff.view`). Een projectleider ziet geen tabs. Het paneel van een medewerker staat op dezelfde pagina en zit in het adres (`?medewerker=`), zodat terug en een link werken |
| Zijn certificaten | het bedrijf ziet ze alleen als de medewerker zijn paspoort met het bedrijf deelt. Hij zet dat zelf aan op zijn paspoort (F1, Delen met je bedrijf), per bedrijf; het staat standaard uit en gaat vanzelf uit als hij geen actieve medewerker of crew meer is. Zo houdt hij, net als een zzp'er, zelf in de hand wie zijn paspoort ziet. Deelt hij niet, dan staat er Niet gedeeld |
| Het interne uurtarief | alleen de eigenaar (`staff.rate`, E00 1): in de lijst, in het paneel en in de database (`staff_rate_now` geeft de planner niets). Een bedrag per uur vanaf een dag; dezelfde dag nog eens wijzigt dat bedrag. Kordis stelt niets voor en rekent er niet mee |
| Rollen | eigenaar en planner kiezen uit Onze rollen (H8) en slaan rechtstreeks op in `member_work_roles`. Een nieuwe rol maak je in Onze rollen, niet hier |
| Uitnodigen | Medewerker uitnodigen (alleen de eigenaar, zoals H3) opent het venster van H3 met de rol medewerker gekozen (`?uitnodigen=medewerker`). Bij die rol kiest hij ook de rollen op het werk; ze gaan als `workRoles` mee naar `invite-member` en gelden na het accepteren. Bij een andere rol weigert de functie ze |
| Wat later komt | Bericht sturen met Berichten (P.14). Een shift in het paneel leidt sinds P.9 naar Inhuur van zijn project |
| `CertificateFlag` | krijgt het woord als `children` van de pagina, omdat een bouwsteen geen eigen tekst heeft (COMPONENTS 4) |
| Privacyverklaring | pilot 0.9: wie wat ziet van een medewerker, en de rijen Projecten (de projectleider op locatie, 3.98) en Eigen personeel. `register-account` en `enable-hiring` lezen de versie en gaan opnieuw naar het project |

### 3.100 Inhuur (25-12)

Bij P.9 (J2, J3 en E6 met shifts). Wat er nog niet in de documenten stond, met de eenvoudigste keuze die erbij past.

| Onderwerp | Keuze |
|---|---|
| Waar | de tab Inhuur op `/projecten/:id/team`, na Project en voor Mensen. De stappenbalk linkt naar Inhuur; de primaire actie van het project is Iemand inplannen zolang er een plek open is |
| Kiezen | per open plek een vinkje, en per rol op een dag Alle open plekken van die rol, en Dezelfde plek op alle dagen (de shifts met dezelfde naam). Een plek is een persoon op een shift in een rol; een persoon vult per shift een plek |
| Wie | een venster met vier tabs. De gegevens komen uit `team_candidates` (0076), voor iedereen die het project plant, ook de projectleider (J2 7). `staff_overview` bleef voor eigenaar en planner. Geen uurtarief. Op naam; de filters Heeft de rol, Kan op deze shifts en Certificaten in orde. Iemand uit het netwerk ziet de planner alleen als kan, bezet of onbekend; een projectleider ziet bij het netwerk onbekend, zoals `network_availability` |
| Uitvraag en Crew aanvragen | in P.9 een tab met de uitleg. Uitvraag maken opent Nieuwe uitvraag (E14) zonder ingevulde plekken. Sinds P.11 opent het het paneel Uitvraag met de gekozen plekken, en staat er `team.who.inquiry.note` in plaats van `team.who.inquiry.untilLinked` (3.104). Crew aanvragen werkt met P.13 |
| Persoon inhuren | E6 opent als breed venster boven Inhuur (`Modal` met `wide`), met dezelfde blokken als de pagina en een blok Shifts. De rollen en de dagen volgen uit de gekozen shifts. `send-booking-invite` neemt de plekken mee (`slots`): eerst `set_booking_shifts` op het concept, dan versturen met `mail.job.inviteShifts`. Na het versturen sluit het venster |
| Een klus die er al is | heeft iemand uit het netwerk een geaccepteerde klus op het project, dan zet `add-booking-shifts` de gekozen shifts bij zijn klus (`set_booking_shifts`), met `mail.shift.added`. Een klus die nog op antwoord wacht kan geen shifts erbij; de knop staat dan uit |
| Een plek leegmaken | via `clear-assignment`, met een bevestiging. De laatste shift van een klus is de klus annuleren: het venster zegt dat en wijst naar Mensen (E4.1), waar Annuleren staat |
| Te veel mensen | bij een rol met te veel mensen de knop Te veel mensen op {shift}: per persoon Blijft of Gaat eraf, en Opslaan maakt de plekken leeg |
| Wat op je wacht | in P.9 alleen de nieuwe tijden waar een zzp'er nog niet op antwoordde, met Herinner. `remind_booking` heeft daarvoor de soort `times`, met `mail.shift.changedReminder`, en houdt de grens van een keer per dag. Tegenvoorstellen, afmeldingen en een shift die begon zonder antwoord komen met P.10, antwoorden op een uitvraag met P.11, namen van een leverancier met P.13 |
| De mails | `planning_mail_rows` (0076) geeft voor de soorten over een project of een klus een lijst shifts en een naam: Je bent ingepland, Meer shifts, De planning is bevestigd en De komende shifts zijn open. Geen prijs, geen uitkomst, geen reden |
| Open shifts van een medewerker | `staff_slots_opened` schrijft een trigger, dus geen edge function mailt hem. `send-reminders` mailt hem elke ochtend (`pending_planning_mails`, de meldingen van de laatste twee dagen die nog niet gemaild zijn). De knop gaat naar Inhuur van het project tot het Planbord er is (P.15); TEKSTEN-MAILS 8b zegt dat |
| Beschikbaar voor het eigen project | een geaccepteerde klus maakt iemand bezet op al zijn dagen, maar niet voor de shifts van dat project zelf: daar zijn de shifts de klus. `network_availability` heeft daarvoor een vorm met vier argumenten die de klussen van een project weglaat; `shift_availability` gebruikt die (migratie 0077). Andere klussen, blokkades, vaste regels en agenda's tellen gewoon |
| Codes | `plan_member` en de andere geven `not_member`, `open_proposal`, `role_not_in_job`, `wrong_state` en `crew_slot`; de browser krijgt ze als `conflict` met die reden |


### 3.101 Het project in drie stappen (25-12)

Sinds 27-12 zijn het vier stappen: 3.134.

Bij P.9a. Pascal vond het project rommelig: je zag slecht wat je aan het doen was en waarvoor, en de klus, de planning en het dossier liepen door elkaar. Besloten op 25-12 (Akkoord, schrijf P.9a). Dit gaat boven 3.98 en 3.100 waar die over de tabs van het project gaan. De documenten staan in E4, E4.1 en J2; gebouwd wordt het in P.9b.

| Onderwerp | Keuze |
|---|---|
| De stappen | drie grote tegels met een nummer: 1 Opzet (Wat heb je nodig?), 2 Inhuur (Wie komt er?), 3 Dossiers (Is het geregeld?). Opzet zijn de rollen en Dagen en shifts, op `/rollen`. Inhuur is J2, op `/team`. Dossiers is E4.1, op het nieuwe `/projecten/:id/dossiers`. Een stap is nooit op slot. Nieuw in `core/ui`: `StepTabs` (COMPONENTS 5.2) |
| Naast de stappen | rustige tabs: Chat (P.14) en Historie, en later de tabs van een module (Uren, Materiaal, Verblijf, Accreditatie, Tickets, Paklijst). Een module wordt nooit een vierde stap zonder een besluit |
| De kop | alleen feiten: periode, plaats en land, referentie, eindklant, projectleider, en het contact op locatie. Geen tellingen. Het menu Meer: Bewerken, Dupliceren, Agenda koppelen, Exporteer alle dossiers, Archiveren |
| De tellingen | elk op een plek, in de tegel van zijn stap. Opzet: de rollen, de dagen en de shifts. Inhuur: de plekken bezet van het totaal, of zonder shifts hoeveel mensen ingehuurd, en of de planning is bevestigd. Dossiers: hoeveel compleet van het totaal |
| Het getal op een tegel | telt alleen wat op de gebruiker wacht: de regels van Wat op je wacht van die stap, zonder Herinner, want dat wacht op een ander. Opzet heeft geen getal. Zo telt ook het Startpunt (E1, Wacht op jou). De rij op E2 telt Inhuur en Dossiers samen |
| Waar het project opent | `/projecten/:id` gaat naar Opzet als er geen rollen zijn, of rollen zonder shifts en zonder klussen. Anders naar Inhuur als daar iets wacht, dan naar Dossiers als daar iets wacht, en anders naar Inhuur |
| De primaire actie | per stap. Opzet: Rol toevoegen zonder rollen, Volgende: inhuur met rollen en shifts, anders geen. Inhuur: Iemand inplannen zolang er een plek open is, Planning bevestigen als alles bezet is en niet bevestigd, en zonder shifts Persoon inhuren zonder shifts. Dossiers: geen, de knoppen staan per persoon |
| Mensen gesplitst | wat over de klus gaat, staat in Inhuur: Per persoon in drie groepen (eigen medewerkers, ingehuurd, crew per leverancier), de standen voor het accepteren, het paneel van een persoon met Herinner, Bericht sturen, Annuleren en Naar Dossiers, Afgewezen en geannuleerd ingeklapt, en in Wat op je wacht de concepten en de voorstellen over de afspraken. Wat over het dossier gaat, staat in Dossiers: wie de klus accepteerde, per rol, met de stand en de knop, en Wat op je wacht met Afronden en Vastleggen |
| Documenten, Buitenland, Keten | onderdelen van Dossiers, met een kop. Buitenland en Keten alleen als ze spelen. De oude adressen openen Dossiers bij dat onderdeel |
| Waar de documenten de tab Mensen noemen | is het Dossiers, of voor de klus Inhuur. Waar ze de tab Team, Project of Dagen noemen, is het Inhuur of Opzet |
| De oude adressen | `/mensen` opent Dossiers, `/documenten`, `/buitenland` en `/keten` openen Dossiers bij hun onderdeel, `/dagen` opent Opzet bij Dagen en shifts. Ze blijven werken, omdat er mails mee zijn verstuurd (CLAUDE.md). Nieuwe mails linken in P.9b naar de nieuwe adressen; de tekst van de knoppen blijft |
| De teksten | de nieuwe sleutels staan in MPA 1, onder Het project in drie stappen, met wat ze vervangen. De oude blijven tot P.9b, zodat `npm run texts` klopt. De naamruimten `people` (Dossiers) en `team` (Inhuur) blijven |
| Inhuren voor een rol | gebeurt in Inhuur, op de plekken van die rol. De knop Persoon inhuren voor deze rol op een rol vervalt, en de rij van een rol zegt alleen hoeveel er nodig zijn |
| Gebouwd in P.9b (25-12) | de keuzes die nergens stonden, de eenvoudigste: |
| De plekken op E2 | uit een nieuwe leesfunctie `project_places` (migratie 0078): per project het totaal van de plekken en hoeveel er bezet zijn, per shift en rol nooit meer dan nodig. `project_overview` blijft zoals hij is, omdat `project_detail` erop leunt |
| De rekenregels van de tegels | op een plek, `modules/projects/projectSteps.ts`: wat elke tegel telt, wat op je wacht en waar het project opent. De kop, de opening en de rij op E2 tellen zo hetzelfde |
| Het paneel van een persoon | een venster boven Inhuur, zoals Persoon inhuren. Vanuit een dossier, Historie of een melding opent het met `?persoon=` |
| Per persoon | de groepen als lijst met de stand en de knop, daaronder de dagen als kolommen met Staat op deze dag twee keer. Op een telefoon zonder de dagen. De groep Crew van een leverancier komt met de crewaanvragen (P.13): zonder aanvraag is hij altijd leeg. P.12 raakt Inhuur alleen met de link naar J10 als er nog geen leverancier is (3.107) |
| De oude tabs | Documenten, Buitenland en Keten blijven als bestand en zijn de onderdelen van Dossiers. Wat erin werkt, hoeft zo niet opnieuw. Mensen en het oude raster zijn weg; de rij van een persoon is een bouwsteen, `PersonRow`, voor Inhuur en Dossiers |
| Afronden en Vastleggen | staan in Wat op je wacht en als knop op de rij van die persoon. Het is dezelfde handeling |
| De oude adressen | een route, `ProjectRedirect`, voor alle vijf; hij houdt `?afgerond=` |
| Een rol op het project (E11) | houdt Persoon inhuren voor deze rol, zoals E11 zegt. Alleen het menu op de rij in Opzet verliest het |

### 3.102 Accordeons voor lijsten (25-12)

Pascal vond de rij op Projecten rommelig: alle gegevens stonden op een regel en liepen door elkaar. Besloten op 25-12: we gebruiken voortaan accordeons voor dit soort lijsten.

| Onderwerp | Keuze |
|---|---|
| Wanneer | een lijst van dingen die elk meer dan twee gegevens hebben, zoals projecten, klussen of uitvragen. Een korte lijst met een naam en een stand blijft een `List` |
| Dicht | een regel: een pijltje, de naam vet, een rustige regel eronder (zoals de periode en de plaats), en rechts wat aandacht vraagt, als getal met een woord. Nooit groen of oranje |
| Open | de gegevens als label en waarde (`DefinitionRow`), en de weg verder als knop, zoals Project openen |
| De bouwsteen | `Accordion`, `AccordionItem` en `AccordionCount` in `core/ui`, met een eigen `details` per item. Enter en Spatie werken zoals overal, en meer items kunnen tegelijk open |
| Waar al | Projecten (E2) en Per dag in Inhuur (J2). Bestaande lijsten volgen als we ze aanraken |
| Tabellen | een tabel zoals Per persoon staat in een kaart zoals een `List`: een rustige kopregel, de namen vast links, en per cel een blok met de naam en de tijden van de shift en daaronder de rol. Twee keer op een dag krijgt een sterkere rand en de regel erbij |

**In E (O.11, 29-12).** Accordion kreeg `lead` (een vakje of een avatar buiten de summary, zodat een klik erop de rij niet opent), `variant="list"` met een kolomkop en vaste kolommen, en `variant="rows"`. De vormen zijn die van `.plist`, `details.day` en `details.party` in de proef.

### 3.103 De shifts bij wie erop staat (25-12)

Gebouwd in P.10. De keuzes die nergens stonden, de eenvoudigste:

| Onderwerp | Keuze |
|---|---|
| Een functie | `answer-shifts` voor alle antwoorden op shifts, met een veld `action`: answer, change, propose, respond, signOff en keep. Het BOUWPLAN noemt `propose-shift-times`, `respond-to-shift-proposal` en `sign-off` los; het zijn dezelfde sessie, dezelfde grens en dezelfde mails, dus een functie. `respond-to-booking` blijft voor de klus zelf |
| Per shift accepteren | wat hij uitvinkt, wijst `answer-shifts` af vlak voor `respond-to-booking`. Wordt de klus geaccepteerd, dan worden de shifts die nog gevraagd waren geaccepteerd door een trigger in de database (`booking_takes_shifts`, migratie 0079). Zo kan een klus zonder shifts niet anders werken dan nu |
| Nieuwe tijden | per shift Akkoord of Kan ik niet (`answer_shift_change`). Kan ik niet op de laatste shift kan niet: dan is het Ik kan toch niet, de hele klus |
| Begonnen zonder antwoord | `shifts_without_answer` in de herinneringen zet een melding voor de planner, een keer per plek. In Inhuur staat dan Plek houden (`keep_assignment`) of Plek leegmaken |
| Het voorstel van de zzp'er | `worker_proposals` geeft de open voorstellen van een project, voor Bekijk voorstel in Inhuur, met Akkoord, Afwijzen en (sinds P.20, 3.127) Ander voorstel |
| Een dag toevoegen | in het voorstel van de zzp'er sinds P.21 (3.128), naast per shift Zoals gevraagd, Andere tijden of Kan ik niet |
| De agenda | `my_shifts` geeft zijn eigen shifts. Een klus met shifts staat in de agenda als zijn shifts, elk op zijn dag met de tijd, gestippeld tot de planning is bevestigd. Een kaart met Afmelden. In het agendabestand (H6) staat elke shift met tijden en STATUS TENTATIVE of CONFIRMED |
| Afmelden | zonder reden, zoals 3.90. In Inhuur zegt Wat op je wacht wie zich afmeldde als zijn plek open is, met Vervanger kiezen |
| Wat later komt | afmelden als crewlid en het antwoord van een leverancier, en J12 (P.13, zoals BOUWPLAN; 3.107). De shifts in een uitvraag kwamen met P.11 (3.104) |

### 3.104 De uitvraag per shift (25-12)

Gebouwd in P.11 (D4 10, E13 10, E14 11, E15 10, F8 10). Besloten door Pascal op 25-12, en daaronder de keuzes die nergens stonden, de eenvoudigste.

| Onderwerp | Keuze |
|---|---|
| Twee soorten uitvraag | een project met shifts krijgt een uitvraag per shift: maken en lezen gebeuren in Inhuur (J2), als panelen. E14 is daar het paneel Uitvraag, E15 het paneel Bekijk antwoorden. Een regel is een shift (shift, rol en aantal) of een dag (een dag van het project en een rol, zonder shift). Een project zonder shifts houdt de uitvraag per periode zoals hij was: de pagina's E14 en E15, de periodes, de afspraak per regel en Kan ik deels |
| Nooit gemengd | `/uitvragen/nieuw` vraagt eerst welk project (`inquiries.choose.*`). Een project met shifts gaat naar Inhuur (`/projecten/:id/team?uitvraag=nieuw` opent het paneel), een project zonder shifts naar de pagina E14 voor dat project. Andere projecten in het paneel zijn alleen projecten met shifts; de oude pagina E14 toont alleen projecten zonder shifts |
| De soort | een kolom, `inquiries.per_shift`. Zonder die kolom was een uitvraag met alleen dagen niet te onderscheiden van een uitvraag van perioden met regels van een dag. De trigger voor dezelfde afspraak gebruikt hem ook |
| Antwoorden (D4, F8) | F8 volgt D4 10. De afspraak, een voorstel voor andere afspraken en een opmerking staan een keer per project, niet per regel. Per regel alleen Kan ik en Kan ik niet, even groot; geen Kan ik deels bij een shift of een dag. Per project Kan ik alles en Kan ik niets. De regels per project in een accordeon (3.102), dicht met een telling als 12 shifts, 8 beantwoord, en daarin per dag |
| Een afspraak per project | de browser stuurt dezelfde afspraak, hetzelfde voorstel, dezelfde opmerking bij de afspraak en dezelfde opmerking op elke regel van een project waarop hij niet nee zegt. `respond_to_inquiry_as` is nu een omhulsel: twee afspraken op een project geven `invalid_input` met `terms`, deels op een shift of een dag `invalid_input` met `answers`. Een antwoord dat niet ok is, schrijft niets; eerder kon een deel blijven staan |
| De botsing | per shift en alleen ingelogd: een klus, een blokkade, een toezegging of zijn eigen agenda. Een klus telt met zijn shifts op de tijd (niet de eigen shift van de regel), en een geaccepteerde klus zonder shifts per dag. Blokkade en toezegging tellen per dag. Bij de eigen agenda staat de naam van de eerste agenda die bezet is, voor `answer.agenda.own` |
| Wat hij niet ziet | het aantal: zijn weergave van een regel heeft geen `places` en geen `slot_count`. Een shift die na het versturen is weggehaald, verdwijnt uit zijn weergave en kan niet meer worden toegewezen |
| Een ja houdt de dag vast | zoals nu, in de agenda en de beschikbaarheid. Vasthouden per tijd komt later |
| Toewijzen per persoon en project | een klus per ontvanger en project, met de gekozen shifts (`assign_inquiry_shifts_as`). Binnen de termijn: de klus is geaccepteerd en de plekken ook; de functie schrijft ze zelf als geaccepteerd, omdat `booking_takes_shifts` alleen bij een wijziging draait. Mail `mail.inquiry.assignedShifts`. Na de termijn: een uitnodiging, de klus verstuurd en de plekken gevraagd, per shift accepteren zoals P.10, met `mail.job.inviteShifts`. Zonder vaste afspraak: een concept dat Persoon inhuren (E6) opent met `?concept=` en de shifts |
| Later meer toewijzen | op hetzelfde project gaat het op dezelfde klus uit deze uitvraag. Een geaccepteerde klus binnen de termijn: de shifts geaccepteerd. Een geaccepteerde klus na de termijn: de shifts gevraagd, met de melding `shift_added`. Een verstuurde klus: gevraagd, zonder nieuwe link. Een concept: gevraagd, en het blijft een concept |
| De klus | de dagen lopen van de eerste tot de laatste gekozen regel, en worden breder bij een latere toewijzing. `booking_roles` krijgt elke gekozen rol. `inquiry_response_id` is de eerste gekozen regel. Een dagregel staat op de klus als dag, zonder plek op een shift. De momentopname in het dossier (`booking_inquiry`) toont nog alleen die eerste regel |
| De rest van zijn ja | is de klus meteen geaccepteerd, dan krijgt elke andere ja van die persoon op dat project in dezelfde handeling Dit keer niet. Geen aparte mail en geen melding: `mail.inquiry.assignedShifts` zegt al dat die shifts vrij zijn. Bij een uitnodiging, een concept of shifts erbij blijft de rest open, zoals `inquiry.assign.partly` zegt: dan gaat er nog niets naar hem dat zegt dat ze vrij zijn |
| De vaste afspraak in Persoon inhuren | opent E6 met de persoon al gekozen (vanuit Inhuur, een uitvraag of een concept), dan staat zijn vaste afspraak meteen ingevuld, zoals E6 3 zegt. Welke afspraak geldt, staat in De afspraken en in de samenvatting, niet onder de gekozen persoon; `hire.who.agreement` en `hire.who.noAgreement` zijn weg (3.120) |
| Twee rollen op een shift | een persoon staat op een shift in een rol. Toewijzen op twee regels van dezelfde shift, of op een shift die zijn klus al heeft, wordt geweigerd. In Bekijk antwoorden staat de tweede rol op die shift uit, en vink je de ene aan, dan gaat de andere uit |
| Een klus die er al is | heeft hij al een verstuurde of geaccepteerde klus op het project, of een concept uit deze uitvraag, dan komen de shifts daarbij. Een concept van ergens anders wordt niet overgenomen |
| Hoeveel regels | een antwoord mag tot 500 regels hebben, zoveel als een uitvraag per shift kan hebben |
| De projectleider | alleen de uitvraag per shift, via Inhuur. Een uitvraag met periodes en de lijst Uitvragen (E13) blijven voor eigenaar en planner. Afspraken van een persoon ziet hij niet |
| Iemand met een klus op het project | krijgt de regels van dat project niet (`skipped_items`, zoals E14 5) |
| De projectleider | maakt een uitvraag vanuit zijn eigen project, met alleen projecten waarvan hij leider is (E00, 3.89). Hij telt als beheerder als elke regel op een project van hem staat; een concept zonder regels alleen als hij het maakte (`manages_inquiry_of_as`). Dat gaat door de policies, de meldingen en `inquiry_managers_of`. In `permissions.ts` krijgt hij de regel voor uitvragen op zijn eigen project. Eigenaar en planner houden alles |
| Wat de projectleider niet krijgt | hij werkt alleen via het paneel. De uitvraag per periode (`save_inquiry_draft`), de lijst E13 (`inquiry_overview`) en `inquiry_draft_context` blijven van eigenaar en planner, en een rij in `inquiries` maken ook (H01). Of iemand een getekende vaste afspraak heeft, ziet hij niet (`hasAgreement` is leeg, E00 1) |
| Uitgevraagd | telt per plek: `slot_count` min wie op die regel is toegewezen, op verstuurde uitvragen. Regels op een weggehaalde shift tellen niet |
| Het aantal op een regel | een shiftregel heeft `places` gelijk aan `slot_count`. Een dagregel houdt `slot_count` leeg (de controle uit 0068) en heeft zijn aantal in `places`. Vol is `coalesce(slot_count, places)` toegewezen |
| Open bij een shift | nodig min wie een plek houdt, ook wie is uitgenodigd. Plekken die al in een andere verstuurde uitvraag zijn gevraagd, gaan er niet af; ze staan als Uitgevraagd |
| Een project met shifts | shiftregels en dagregels vragen een project met minstens een shift die niet is weggehaald. De uitvraag per periode weigert een project met shifts |
| Een weggehaalde shift | een concept met zo'n shift versturen geeft `invalid_input` met `items`: het paneel bewaart het opnieuw. Erop antwoorden geeft `invalid_input` met `answers`, toewijzen `conflict` met `removed` |
| Ook ja op een ander project | `alsoProject` noemt een ander project waar dezelfde persoon ja zei (open of toegewezen) op een tijd die overlapt, in elke verstuurde uitvraag van het bedrijf |
| Wat op je wacht | `team.waiting.answers` telt de ja's zonder uitkomst op regels van dat project die niet zijn weggehaald (`project_inquiries`) |
| Een melding | gaat een uitvraag per shift over een project, dan gaat de melding aan het bedrijf naar Inhuur van dat project (`projectId` en tab `team` in het doel). Anders naar de uitvraag zelf |
| Niet veranderd | `inquiry_overview` telt `places`, wat bij een shiftregel gelijk is aan `slot_count`. De ontvanger bij `deadline_inquiry` (0064) is nog eigenaar of planner |
| Wat later komt | de teller `inquiries_open` in het menu. De mails Dit keer niet, gesloten, ingetrokken en de termijn in een vorm met shifts: ze zeggen nog dagen |
| De tegenproef | drie nieuwe fouten: een projectleider die een uitvraag beheert die ook over het project van een ander gaat (N593), de weergave voor de ontvanger met `places` en `slotCount` (N570), en de trigger voor dezelfde afspraak uit (N436, N439, N572, N573) |

### 3.105 Afronden in een keer (25-12)

Gebouwd in P.11a (DOSSIER 3.4, E9 3, E4.1 9). Besloten door Pascal op 25-12, in plaats van de keuze van 19-12 dat er geen knop Alles bevestigen is. Daaronder de keuzes die nergens stonden, de eenvoudigste.

| Onderwerp | Keuze |
|---|---|
| Waarom | de planner beantwoordde de elf vragen op de rol en tikte ze daarna per persoon opnieuw aan, in een paar seconden per vraag. Dat is het doorklikken dat de regel wilde voorkomen. Bij honderd mensen in een rol waren het zo'n 1.400 handelingen, waarvan 1.100 alleen de rol herhaalden |
| Stap 1 is lezen | vraag 1 tot en met 11 als regels (`RoleAnswerRow`): de vraag, het antwoord van de rol met zijn toelichting, en van welke rol, van wie en van wanneer (`complete.row.source`). Wijzigen opent `QuestionStep` met het antwoord van de rol gekozen. Hetzelfde antwoord nog eens kiezen bewaart ook: dat vervangt de lege start van vraag 7, 8 en 9 |
| Vraag 7, 8 en 9 | staan open in de lijst, met het antwoord van de rol naast de feiten van de afspraak met deze persoon uit `booking_terms_facts`: hoe de voorwaarden tot stand kwamen, per wat de prijs is en de prijs (`complete.facts.row`). Omdat de feiten op het scherm staan, telt de knop ze mee. Welke feiten er stonden, bewaart de database bij het antwoord in `dossier_answers.facts_seen` (jsonb) |
| Ik heb alles gelezen | `confirm_role_answers(p_dossier)`, security definer, geeft het aantal. Controleert `manages_booking` en dat het dossier een concept is. Bevestigt in een keer elke vraag met scope `role` waar alle rollen van de klus hetzelfde antwoord hebben dat geen voorstel is, en waarvan de rij ontbreekt of een onbevestigde rij met `source = 'role'` is: de herkomst van de rol, `answered_by` de planner, `confirmed_at` nu, `confirmed_how = 'all_person'`, en bij 7, 8 en 9 `facts_seen`. Afwijkingen, gekozen vragen en de vragen per persoon blijven staan. Daarna `clear_dossier_outcome` |
| Daarna | stap 1 klapt in: Stap 1 bevestigd door {name} op {date}, met Bekijken of wijzigen: elk gezichtspunt heeft altijd Wijzigen. Volgende: {name} op E4.1 komt bij een persoon met stap 1 al bevestigd op stap 2 uit |
| Ook voor de andere | staan er van dezelfde rol op het project nog mensen met een concept of zonder dossier, dan Ook voor de andere {count} van {role}. Dat opent `ConfirmOthersSheet`, een paneel (`Modal` met `wide` uit `core/ui`, zoals de panelen in Inhuur; een Sheet is er niet): per persoon de naam, de feiten van zijn afspraak en een vinkje, aan. Gegroepeerd: dezelfde afspraak als de persoon op het scherm, een andere afspraak, en wie niet mee kan met de reden |
| Wie niet mee kan | meer rollen met een ander antwoord (`multi_role`), een rol met open vragen of een voorstel (`role_open`), de klus nog niet geaccepteerd (`not_accepted`), het dossier al vastgelegd (`locked`). Zijn rij is niet te kiezen |
| Voor de rol | `confirm_role_answers_for_role(p_role, p_bookings uuid[], p_role_answered_at timestamptz, p_facts text)`, security definer, geeft per klus `booking_id` en `result`. Controleert `can_manage_project_role` en per klus `manages_booking`. Opent elk dossier zoals `open_dossier` en `start_dossier` doen, en bevestigt per persoon hetzelfde als de knop, met `confirmed_how = 'all_role'`. Een aanroep voor de hele lijst. Uitkomsten: `ok`, `ok_without_terms`, `multi_role`, `role_open`, `not_accepted`, `locked`, `stale` |
| De vingerafdruk | vraag 7, 8 en 9 gaan alleen mee voor een persoon wiens vingerafdruk van `booking_terms_facts` gelijk is aan `p_facts`, de vingerafdruk van de persoon op het scherm. `dossier_completion` geeft die vingerafdruk, en per andere open klus van de rol de zijne. Bij een andere blijven 7, 8 en 9 open (`ok_without_terms`, `complete.others.factsDiffer`); 1 tot en met 6, 10 en 11 gaan mee |
| Niet verouderd | is een antwoord van de rol later bewaard dan `p_role_answered_at`, of is de afspraak van een persoon veranderd sinds het paneel opende, dan slaat de functie die persoon over met `stale` en schrijft ze voor hem niets. De pagina zegt het (`complete.others.stale`) en leest de lijst opnieuw. Ook Ik heb alles gelezen krijgt het moment en de vingerafdruk mee, en een antwoord per vraag bij 7, 8 en 9 de vingerafdruk (`set_dossier_answer`, `shown_facts`): is er intussen iets veranderd, dan wordt niets bevestigd, zegt de pagina `complete.stale` en leest ze opnieuw. Zo is `facts_seen` altijd wat er op het scherm stond |
| Tegelijk | wat iemand anders intussen in een dossier bewaarde (een bevestigd antwoord of een afwijking), overschrijft de bevestiging voor de rol niet: de upsert werkt alleen een onbevestigde rij van de rol bij |
| Hoe bevestigd | `dossier_answers.confirmed_how text not null default 'single'`, met een check op `single`, `all_person` en `all_role`. `set_dossier_answer` schrijft `single`. Bestaande antwoorden zijn `single` |
| Na het bevestigen veranderd | nooit stil bevestigd. Wijzigt een antwoord van de rol, dan staat in elk concept-dossier alleen die vraag weer open. Wijzigt de afspraak met een persoon, dan staan bij hem alleen 7, 8 en 9 weer open: hun `facts_seen` past niet meer bij `booking_terms_facts`. De planner bevestigt opnieuw met dezelfde knop. Een vastgelegd dossier houdt zijn momentopname |
| Fout 1 | `answer_role_question` zette altijd een nieuwe `answered_at`, ook als er niets veranderde. Elk concept-dossier van die rol zei dan De rol is aangepast. Nu verandert er niets als het antwoord en de toelichting gelijk zijn |
| Fout 2 | `adopt_role_answers` haalde elke rij met `source = 'role'` weg, ook bevestigde. Nu zet het alleen de rijen opnieuw klaar waarvan het antwoord van de rol echt veranderde. Verandert alleen de toelichting van de rol, dan staat in een concept-dossier van een klus met alleen die rol het antwoord met de oude toelichting weer open met de nieuwe (`reset_role_note`). Bij meer rollen heeft het dossier geen toelichting van de rol |
| Per persoon blijft | vraag 12 en 13 met de intake, elke afwijking met zijn toelichting, wie meer rollen met een ander antwoord heeft, de uitkomst (`evaluate-dossier`, een aanroep per dossier) en het vastleggen. `answers_confirmed_by` en `answers_confirmed_at` worden per dossier gezet bij de uitkomst |
| In het dossier | E8, de momentopname en de bundel tonen bij elk antwoord hoe het bevestigd is (`dossier.confirmedHow.*`), en bij 7, 8 en 9 welke afspraak op het scherm stond (`dossier.factsSeen`, in de zinnen van `complete.facts`). De vragen in `dossier_content` geven daarvoor ook `fact` mee. Een momentopname van voor 0081 heeft geen `confirmedHow`; dan staat er geen regel. Kordis legt vast wat er gebeurde en oordeelt niet |
| E4.1 | onder Jij: afronden staat Nog vraag 12 en 13 als stap 1 al bevestigd is (`dossiers.filter.personLeft`) |
| De teksten | `complete.noAll` is weg. Nieuw: `complete.step1.lead`, `complete.row.source`, `complete.facts.row`, `complete.allRead.*`, `complete.others*`, `complete.stale`, `dossiers.filter.personLeft`, `dossier.confirmedHow.*` en `dossier.factsSeen`. De bundel neemt de zinnen van `complete.facts.*` over in `_shared/pdf/texts.json` |
| De jurist | of bevestigen na lezen verantwoord is, per persoon en per rol voor een lijst met namen (DOSSIER 11.4, ACTIES-PASCAL) |
| Het aantal | een persoon: de knop, vraag 12, vraag 13 en de uitkomst, vier klikken in plaats van zo'n veertien. Honderd mensen met dezelfde afspraak: vier voor de eerste, twee voor het paneel, daarna per persoon drie |
| Migratie en tests | `0081_confirm_role_answers.sql`. Databasetests vanaf N603, met de tegenproef |

### 3.106 De vaste afspraak in de opdrachtbevestiging (25-12)

| Onderwerp | Keuze |
|---|---|
| Wat Pascal vroeg | bij 4. De afspraken de hele afspraak: wat per uur of per dag is afgesproken, en de rest. Vervangt in DOSSIER 10.4 dat het document met een vaste afspraak kort is |
| Wat er staat | de zin over de vaste afspraak, dan Daarin is afgesproken: met dezelfde regels als zonder vaste afspraak (`termsLines`), en Alle bedragen zijn zonder btw. Is er voor deze klus anders afgesproken, dan staat alleen Voor deze klus is anders afgesproken: met wat voor deze klus geldt, zodat er nooit twee prijzen naast elkaar staan |
| Waar de gegevens vandaan komen | uit de momentopname, `terms.values`: de voorwaarden van de klus, die zonder afwijking die van de vaste afspraak zijn. Geen nieuwe gegevens in de database |
| Een nieuwe versie | een sjabloon verandert nooit: 2027.1.1 is een nieuwe rij, 2027.1 blijft. `docs/sjablonen/opdrachtbevestiging.md` is de nieuwste, 2027.1 staat in `docs/sjablonen/2027.1/`. `scripts/seed-dossier.mjs` schrijft 0049 uit de oude en `0082_confirmation_terms.sql` uit de nieuwe, en `check` vergelijkt beide |
| Wat al gemaakt is | een opdrachtbevestiging die al gemaakt of getekend is, houdt haar eigen tekst. De nieuwe versie geldt voor elk dossier dat daarna wordt vastgelegd |
| Het blok | `volgens_afspraak`: een vaste afspraak en geen afwijking. Een sjabloon van 2027.1 kent het blok niet en vult nog net als eerst |
| De volgorde | eerst `lock-dossier` deployen, dan 0082 pushen. Een oude `lock-dossier` kent het blok niet en kan dan geen opdrachtbevestiging maken |
| Avond | de toeslag voor de avond staat in de database (P.4), maar het formulier van de voorwaarden kent hem nog niet en er is nog geen tekst voor. Hij komt in deze regels als het formulier hem krijgt |


### 3.107 Crew-leveranciers en afspraken (25-12)

Gebouwd in P.12 (H4 10, J10, MAILS 6). Besloten door Pascal op 25-12: een projectleider ziet nergens een prijs, zolang E00 open punt 2 niet anders besluit; de menugroep Crew leveren komt in P.13 met zijn pagina's, en de tekst van H4 mag hem al noemen. Daaronder de keuzes die nergens stonden, de eenvoudigste.

| Onderwerp | Keuze |
|---|---|
| Tegenspraak in de documenten | J12 en de groep Crew van een leverancier in Inhuur, Per persoon, komen in P.13, zoals BOUWPLAN (3.101 en 3.103 zijn bijgesteld). J10 6 noemde alleen `invite-crew-supplier` als edge function, maar 0071 geeft alle schrijfacties alleen aan de service role: J10 is bijgesteld, de code klopt. J10 4 kende geen pilot bij Leverancier toevoegen, niet alle standen van een afspraak en geen Dit is niet voor ons: J10 is gelijkgetrokken met de teksten en de database |
| Crew leveren aan en uit (1) | `set_crew_supply(p_org, p_on)`, een functie in de database met `auth.uid()`, voor de browser, zoals `disable_hiring`. Geen edge function: H4 vraagt geen nieuw akkoord en er gaat geen mail. Alleen de actieve eigenaar. Codes `not_found` (geen eigenaar, of `p_on` leeg), `needs_hiring` (zonder `can_host_projects`, ook een zzp'er die niet zelf inhuurt), `closed` (aan zonder `can_hire`), `conflict` en `ok`. Dezelfde waarde nog eens geeft `ok` zonder rij in de audit |
| Uitzetten kan niet (2) | zolang er een aanvraag bij deze leverancier openstaat (`new`, `viewed` of `assigned`) met een open plek of iemand erop, op een shift die nog komt en niet is weggehaald, of zolang iemand van zijn crew op zo'n shift staat. Dat zijn de twee voorwaarden van H4, niets meer |
| Zelf inhuren uitzetten (3) | `disable_hiring` geeft eerst `crew_on` zolang Crew leveren aan staat (`settings.modules.hire.disable.crew`), daarna de controles van 0019 |
| De edge functions (4) | een per schrijfactie, zoals `propose-terms` en `respond-to-terms`: `invite-crew-supplier`, `remind-crew-supplier`, `accept-crew-supplier`, `end-crew-supplier`, `propose-crew-agreement`, `respond-to-crew-agreement` en `end-crew-agreement`. Allemaal met een sessie, dus zonder `--no-verify-jwt`. Hooguit 60 per uur, en 30 per uur voor `invite-crew-supplier`, zoals `invite-connection`. Ze geven `p_actor` mee en mailen hun eigen `notificationIds` |
| Tijdens de pilot (5) | `invite-crew-supplier` geeft geen token mee (`p_token_hash` leeg). Een adres van een onderneming met Crew leveren aan krijgt een melding en `mail.crew.supplierAdded`; een ander adres geeft `no_supplier` (`add.noSupplier`). `mail.crew.supplierInvite` staat in de teksten maar gaat niet en heeft geen route. De stap die de pilot afsluit, kiest de linkpagina, zoals 3.90. Dat staat bij Pascal (ACTIES 7) |
| Herinner (6) | bij een open uitnodiging aan een bekende leverancier: `remind_supplier_invite` stuurt `supplier_added` en `mail.crew.supplierAdded` opnieuw, hooguit een keer per Nederlandse dag (`supplier_connections.reminded_at`). Een tweede keer geeft `rate_limited` (`status.step.remindLimit`). Een uitnodiging per mail, zonder leverancier, geeft `wrong_state`, omdat er tijdens de pilot geen mail gaat. De mail na een Herinner noemt wie de leverancier toevoegde |
| Een maand voor het einde (7) | 30 dagen, dezelfde grens als het woord `ending` van `crew_agreement_word`, met `current_date`. De bel, de regel op J10 en de mail gaan op dezelfde dag om. De soort blijft `supplier_ending`, voor de herinnering en voor een vroeg einde. `{date}` is in beide gevallen de laatste dag (`crew_agreement_last_day`), niet de eerste dag dat hij niet meer geldt, maar nooit een dag voor de eerste dag of voor de dag van het beeindigen: vanaf vandaag beeindigd noemt vandaag, beeindigd voordat hij gold noemt de eerste dag. Geen precies 30 maar een venster: de laatste dag ligt 0 tot en met 30 dagen weg. Mist de ronde een dag, of is een afspraak bevestigd na de ronde of met minder dan een maand te gaan, dan komt de herinnering bij de volgende ronde. De controle op meldingen houdt het op een keer |
| Geen herinnering | bij een afspraak die nooit gold (`ended_from` op of voor `valid_from`), bij een relatie die niet actief is, en als een bevestigde opvolger de dag na de laatste dag ingaat. Een per persoon, soort en afspraak: na een vroeg einde binnen 30 dagen komt er geen tweede. De kant die vroeg beeindigde krijgt de herinnering wel, de kant die het hoorde niet |
| De mails (8) | eigen functies voor crew, niet `planning_mail_rows`, dat bij de soorten van shifts blijft (0073). `crew_agreements_ending()` maakt de meldingen van het einde, `pending_crew_mails()` geeft de meldingen `supplier_ending` met `reminder_day` die nog niet gemaild zijn, uit de laatste twee dagen. Niet elke soort `supplier_*`: de edge functions mailen hun eigen meldingen, en anders kwam er een tweede mail als `send-reminders` er net tussen draaide. `crew_mail_rows(p_ids)` geeft per melding het adres, de kant, de groep, de andere onderneming, `{name}` en `{date}`, nooit een bedrag. Daarna `reminder_emailed` |
| De groep van een mail | uit de rij: Crew leveren (`crew`) voor de leverancier, Planning (`planning`) voor wie inhuurt (MAILS 6, 0072). Elke mail vraagt eerst `mail_wanted`. `mail.crew.agreementEnding` is geen termijn en krijgt geen Altijd per mail |
| De velden van een mail | `{name}` is wie toevoegde (ook na een Herinner), wie accepteerde, wie voorstelde of een tegenvoorstel deed, wie bevestigde, of wie vroeg beeindigde. Bij de herinnering is er geen naam. `{date}` is de eerste dag bij bevestigd en de laatste dag bij het einde. De knop gaat naar `/netwerk/afspraken`, voor de leverancier met `?tab=opdrachtgevers`, en met `&afspraak=` als de melding over een afspraak gaat |
| Het recht (9) | een nieuwe sleutel `crew_agreement.manage` voor eigenaar en planner, voor de tab en de route van J10. De echte muur blijft de database: `supplier_overview`, `crew_agreement_detail` en `crew_agreement_price` geven niets aan een projectleider, en de beveiliging per rij geeft hem geen rijen |
| Crew leveren in de partij (10) | `can_supply_crew` staat in `ActiveParty` en in `fetchPlan`. De tweede tab van J10 en later de menugroep lezen het zonder extra vraag |
| De menugroep (11) | Crew leveren, met Aanvragen en Mijn crew (J11, J13), komt in P.13 met zijn pagina's. Het blok op H4 en de tekst bij Aanzetten komen in P.12 zoals ze zijn. Tussen P.12 en P.13 belooft die tekst meer dan er staat; voor de pilot is dat goed |
| J10 in Netwerk (12) | een derde tab van Netwerk, voor eigenaar en planner. De rijen van een leverancier in de lijst van E10, met de filter Crew-leveranciers, komen ook in P.12, omdat hun teksten bij J10 horen. `network` linkt naar de route uit het register, zonder `crew` te importeren |
| Het adres (13) | `/netwerk/afspraken`, met `?tab=opdrachtgevers` voor de kant van de leverancier en het paneel in `?afspraak=<id>`, zoals `?medewerker=` op Eigen personeel. De route staat voor `/netwerk/:id` |
| Het formulier (14) | een eigen formulier in `modules/crew`, met vier toeslagen, avond erbij. `TermsForm` blijft zoals hij is. De velden zijn leeg, ook bij een nieuwe afspraak na een oude |
| Meldingsvoorkeuren (15) | H5 krijgt in P.12 de groepen Planning en Crew leveren. De mails van P.12 zijn de eerste in de groep Crew leveren, en de mails van Planning gingen al zonder knop om ze uit te zetten. Crew leveren staat er alleen als `my_mail_preferences` hem geeft |
| De audit (16) | een trigger op `supplier_connections` en `crew_agreements`, in de audit van wie inhuurt (`audit_org_id`). Voor `organizations` schrijft `set_crew_supply` de rij zelf: die tabel heeft geen trigger en de trigger van 0003 kent geen filter op kolommen. `audit_org_id` is niet meer aan te roepen door de browser (`write_audit` is security definer) |
| Geen melding (17) | bij een afgewezen voorstel, Dit is niet voor ons, een ingetrokken uitnodiging en een relatie die de ander beeindigde. Er zijn geen teksten voor en 0071 stuurt er geen. De pagina toont `relation.ended.notice` |
| Geen prijs voor een projectleider (18) | de controle van P.12 staat in de tests van de database (`crew_agreement_price`, `supplier_overview` en `crew_agreement_detail` geven niets aan een projectleider, de beveiliging per rij geen rijen) en in vitest (geen tab en geen route voor een projectleider, geen prijs in een melding of een mail). De prijs in Inhuur bij een crewaanvraag is P.13 |
| Wat J10 leest | `supplier_overview` geeft ook `remindedToday`, zodat Herinner al voor de klik zegt dat het vandaag niet meer kan. `crew_agreement_detail` geeft ook `side` (vanaf welke kant je kijkt), `connectionState` en `otherName`, zodat het paneel met alleen `?afspraak=` de juiste knoppen toont. Je antwoordt als `side` niet gelijk is aan `turn` en de stand `proposed` is. Een lijst van rollen voor de leverancier is er niet: hij ziet alleen de rollen in de afspraak (J10 7) |
| Bewust zo gelaten | een vroeg einde met als datum vandaag geeft als laatste dag gisteren, omdat 0071 en `end.date.error` vandaag toestaan; de bel en de mail noemen dan vandaag (7). De mail na een Herinner noemt wie de leverancier toevoegde, niet wie herinnerde |
| De regel en het paneel (J10 4 en 5) | `crew_agreement_word` (0083) geeft bij `proposed` ook `roles`: de rollen met een prijs van de afspraak die vandaag geldt, anders 0. Een afspraak die vroeg beeindigd is en niet meer geldt, heet `ended` met `endedFrom` (`state.ended`, de dag vanaf wanneer hij niet meer gold), niet `expired`. Eerdere afspraken in het paneel zijn alleen de bevestigde die eerder begonnen dan deze. Een melding over een afspraak geeft `target.agreementId`, zodat de bel het paneel opent zoals de mail. Een tegenvoorstel op een vervanging begint, zoals in de database, na de eerste dag van wat hij vervangt. Leverancier toevoegen bovenaan staat er alleen als je kunt inhuren. Op H4 heeft het blok van een zzp'er zonder Zelf mensen inhuren de knop `needsHiring.action`, die de bevestiging van Zelf mensen inhuren opent |
| Migratie en tests | `0083_crew_supply.sql`, met de kolom `supplier_connections.reminded_at`. Databasetests N616 tot en met N638, met de tegenproef. Een plek met iemand erop bij een aanvraag die niet meer openstaat, heeft nog geen eigen test: daarvoor is `assign_crew_member` nodig, uit P.13. `database.types.ts` wordt opnieuw geschreven nadat 0083 in het project staat |

**Het contract van 0083.** Elk antwoord in jsonb heeft een `code`, een dag is `YYYY-MM-DD`.

| Functie | Voor | Wat |
|---|---|---|
| `set_crew_supply(p_org, p_on)` | de browser | tekst: `ok`, `not_found`, `needs_hiring`, `closed`, `conflict` |
| `disable_hiring(p_org)` | de browser | eerst `crew_on`, dan `not_found`, `conflict` of `ok` zoals 0019 |
| `supplier_overview(p_org)` | de browser, eigenaar en planner | beide kanten op naam, zoals 0071, met `remindedToday` |
| `crew_agreement_detail(p_agreement)` | de browser, eigenaar en planner van beide kanten | zoals 0071, met `side`, `connectionState` en `otherName`; `earlier` alleen wat eerder begon |
| `crew_agreement_price(p_connection, p_role, p_day)` | de browser | zoals 0071; niets voor een projectleider, zonder bevestigde afspraak op die dag of zonder prijs voor de rol |
| `remind_supplier_invite(p_actor, p_connection)` | `remind-crew-supplier` | `ok` met `email` en `notificationIds`, `not_allowed`, `wrong_state`, `closed`, `rate_limited` |
| de zes schrijfacties van 0071 | de andere zes edge functions | zoals 0071, met `notificationIds` |
| `crew_mail_rows(p_ids)` | de edge functions en `send-reminders` | per melding `kind`, `to_email`, `audience`, `group`, `org_name`, `actor_name`, `date`, `supplier_connection_id`, `agreement_id` |
| `crew_agreements_ending()`, `pending_crew_mails()` | `send-reminders` | eerst het einde maken, dan de ongemailde ophalen, dan `crew_mail_rows`, mailen en `reminder_emailed` |
| `notification_item` | de bel (G3) | bij `supplier_*` `{orgName}`, en `{date}` bij `supplier_ending` (de laatste dag, nooit voor de eerste dag of de dag van het beeindigen) en `supplier_confirmed` (de eerste dag); bij een afspraak ook `target.agreementId` |
| `crew_agreement_word` | `supplier_overview` | zoals 0071, met `roles` bij `proposed` en het woord `ended` met `endedFrom` en `lastDay` |

### 3.108 Crew aanvragen en leveren (26-12)

Besloten door Pascal op 26-12: P.13 is gesplitst in P.13a en P.13b, langs de lijn van het dossier. P.13a is crew met mensen in dienst van de leverancier, P.13b een zzp'er als crewlid en Beschikbaarheid (BOUWPLAN). Gebouwd in P.13a, migratie `0084_crew_requests.sql`. Daaronder de keuzes die nergens stonden, de eenvoudigste.

| Onderwerp | Keuze |
|---|---|
| De splitsing | P.13a: de menugroep Crew leveren, J11, J12 voor mensen in dienst (inplannen, Niet te leveren, Aanvraag afwijzen, vervangen, Bekijk wijziging met de oude tijden, Vervanger kiezen na een afmelding; een plek van een zzp'er alleen als regel om te lezen), J13 met Uit Eigen personeel, Iemand nieuw in dienst en Uit je netwerk (alleen toevoegen), J14, in Inhuur Crew aanvragen, Bekijk namen, Plek intrekken, Aanvraag intrekken en de groep Crew van een leverancier, de bel voor alle soorten van planning, en de mails aan de leverancier behalve `mail.crew.jobDeclined` en alle mails aan het bedrijf. P.13b: E6 in ketenstand vanuit J12 met `create-sub-booking` onder een aanvraag, `job_shifts` en `booking_shift_lines` voor crew-opdrachten, de crew-tak van `answer-shifts`, `mail.crew.jobDeclined` en `job_declined` in de groep crew, `invite-connection` met `crewRoles`, J15 en de link Bekijk beschikbaarheid. BOUWPLAN 315 geldt na P.13b |
| Tegenspraak in de documenten | Afmelden heet Afgemeld en de knop Vervanger kiezen, zoals J2, F4 en de teksten: 3.89, G01 en COMPONENTS zijn bijgesteld. H03 zei dat de rol Crew er nog niet staat; vanaf P.13a staan crewleden in de lijst met het woord Crewlid (H03 is bijgesteld). J11 zei dat `cancelled` erbij komt; hij staat er sinds 0071. J13 zei dat de rollen van een nieuwe zzp'er in het token gaan; dat wordt `crewRoles` in `invite-connection` (P.13b). J15 noemde een link in J12 die J12 niet had; hij staat nu in J12, voor P.13b |
| Een edge function per schrijfactie (D1) | `request-crew`, `withdraw-crew-slot`, `withdraw-crew-request`, `assign-crew-member` (300 per uur, zoals `plan-member`), `unassign-crew-slot`, `decline-crew-slots`, `decline-crew-request`, `respond-to-crew-shift-change`, `set-crew-role-link`, `add-crew-member`, `set-crew-member-roles` en `remove-crew-member`, op `crewHandler` in `_shared/crew.ts`, de rest 60 per uur. Allemaal met een sessie, dus zonder `--no-verify-jwt`. `view_crew_request` blijft een functie in de database voor de browser, zoals 0071 hem geeft. `set-crew-role-link` is een eigen functie: de browser roept hem aan voor `assign-crew-member` als de leverancier een andere rol kiest. `invite-member` kent de rol crew, met de rollen op het werk en `mail.invite.crew` |
| De richting van de modules (D2) | `crew` mag `projects` gebruiken via zijn `index.ts`, zoals `network`. `projects` gebruikt `crew` nooit. Crew aanvragen en Bekijk namen staan in `projects/team` en lezen `supplier_overview` en `crew_agreement_price` zelf |
| De menugroep (D3) | Crew leveren, met Aanvragen en Mijn crew, voor eigenaar en planner van een onderneming met `organizations.crew_supply_since`. De kolom zet `set_crew_supply` de eerste keer dat Crew leveren aangaat, en blijft staan na uitzetten, zodat de groep blijft (H4, `settings.modules.crew.disable.note`). Staat `can_supply_crew` uit, dan zegt een regel dat het uit staat. De guard `RequireCrewSupply` leest dezelfde kolom. De browser schrijft hem niet. Bij de migratie krijgt elke onderneming met Crew leveren aan, met een aanvraag als leverancier of met een crewlid de waarde `now()` |
| Mails met namen samen (D4) | MAILS 0 regel 11 zonder cron, want `send-reminders` draait een keer per dag. `crew_request_mail_rows` geeft geen rij voor `crew_request_names` of `crew_request_new_name` als dezelfde persoon in het laatste uur al een mail met namen kreeg voor dezelfde aanvraag (`emailed_at`). Dat werkt alleen als de edge function na elke mail `reminder_emailed` aanroept. Een schrijfactie met meer plekken is al een melding per persoon |
| De oude tijden van een crewlid (D5) | een trigger na een wijziging van `starts_at` of `ends_at` op `shifts` schrijft de oude tijden op de plek van crew in de stand `crew` of `crew_change` die nog geen eigen tijden heeft, niet bij een aanvraag die is afgewezen of ingetrokken. `assignment_starts` en `assignment_ends` lezen ze al, dus de agenda (G1), de botsingen en `project_planning` tonen de oude tijden tot Akkoord, zoals `mail.crew.shiftChanged` zegt. Ze gaan weg bij Akkoord (`respond_to_crew_shift_change`), bij een nieuwe naam op de plek (`assign_crew_member`) en als een plek terug gaat naar Aangevraagd (`crew_sync`). Bij Akkoord ook voor de plek van een zzp'er; P.13b kijkt daar opnieuw naar |
| Een nieuw crewlid (D6) | in dienst: `invite-member` met de rol crew. Accepteren zet hem in de crew via de trigger van 0071, met de rollen uit het token, zoals bij een medewerker. Een planner mag een uitnodiging met de rol crew ook intrekken (`revoke_org_invite`, E00 1, J13 4). Herinner is `invite-member` opnieuw, wat de oude link intrekt. Een nieuwe zzp'er is P.13b |
| Niet te leveren en Verlopen bij het bedrijf (D7) | `crew_request_names` geeft per aanvraag `word` (`crew_request_word`, met `expired`) en `unavailable` met per shift en rol het bericht van de leverancier. Inhuur toont een plek die niet te leveren is als open, met de melding `crew_request_unfilled`. Het bericht staat alleen op de pagina, nooit in de mail (MPB 15.5). Per plek blijven het de zeven sleutels van 0071 |
| De projectleider (D8) | geen tab Crew aanvragen. Hij ziet de namen, de aanvraag om te lezen, `team.crew.agreement.noPrice`, en de melding met de namen (`planning_recipients`). `crew_agreement_price` geeft hem niets |
| Beschikbaarheid van iemand in dienst (D9) | geen F5. Ze komt alleen uit zijn eigen agenda's (H6). `/beschikbaarheid` blijft onder de schil van de zzp'er |
| De groep in Per persoon (D10) | Crew van een leverancier groepeert per `requestId` en `supplierName` uit `crew_request_names`, in de browser gekoppeld aan de mensen van `project_planning` op `assignmentId`. Geen nieuwe functie |
| De prijs in Crew aanvragen (D11) | `crew_agreement_price` per rol op de eerste gekozen dag, met de toeslagen. Een rol zonder prijs toont `team.crew.agreement.none`. Kordis stelt geen prijs voor |
| Het rechtenoverzicht in H3 (D12) | alleen de vier rijen van crew (MPB 1272). De andere rijen van Planning (MPB 1259 tot en met 1270) ontbraken al; dat komt in een latere stap |
| Twee keer op een shift | `assign_crew_member` geeft `invalid` als hetzelfde crewlid twee keer op een shift zou staan: twee plekken op een shift in een keer, of een shift waar hij al op een andere plek staat, van welke aanvraag ook. Een bestaande code, dus de edge functions krijgen er geen bij |
| Welke functie welke mail geeft | `crew_request_mail_rows` geeft elke soort `crew_request_*`, `shift_signed_off` met onderwerp `crew_requests`, `shift_signed_off_crew`, en `shift_planned`, `shift_changed` en `shift_removed` van een crewlid in dienst. Dat laatste test `crew_staff_project(n)`: de onderneming van de melding is niet die van het project, levert crew aan het project, de ontvanger is lid ervan, en hij is geen zzp'er die die onderneming op het project zelf inhuurde. `planning_mail_rows` laat precies die rijen weg, zodat niets twee keer gaat. `save-shift`, `remove-shift`, `answer-shifts` (afmelden) en `plan-member` sturen hun `notificationIds` ook door `crew_request_mail_rows` |
| Geen ronde voor crew-mails | elke melding van crew in P.13a komt uit een edge function die hem zelf mailt. Er is geen functie voor ongemailde meldingen |
| De bel | de zinnen voor alle soorten van planning, shifts, eigen personeel en crew-aanvragen (`notification.shift.*`, `notification.planning.*`, `notification.staff.*`, `notification.crewRequest.*`). Die ontbraken sinds P.7, zodat zo'n melding als verdwenen stond; dat was er al voor P.13 |
| De melding van DOSSIER 7.4 | staat niet bij de leverancier als hij iemand in dienst kiest. Het is een open punt voor de jurist (J12 9.2); tot die antwoordt, de eenvoudigste keuze: niets tonen |
| Afmelden voor meer shifts | wie zich in een keer voor meer shifts van een aanvraag afmeldt, geeft de leverancier een mail per ontvanger: `bundleSignedOff` in `_shared/mail/crewMails.ts` voegt de rijen van `shift_signed_off` met hetzelfde adres, dezelfde aanvraag en dezelfde naam samen, met de shifts op volgorde, en zet ze alle als gemaild. De tekst `mail.crew.signedOffMany` is nieuw in TEKSTEN-MAILS, naar `mail.shift.signedOffMany`. Afmeldingen in losse aanroepen binnen een uur blijven losse mails, want er is geen ronde voor crew-mails. De bel houdt een regel per plek |
| Niet te leveren op een gevulde plek | J12 4: kan iemand in dienst niet op de nieuwe tijden, dan zet de leverancier de plek op Niet te leveren. `decline_crew_slots` neemt een gekozen plek met iemand in dienst er eerst af, met `shift_removed` en `mail.shift.removedStaff`, zoals `unassign_crew_slot`, en zet hem dan op Niet te leveren, in een aanroep. Op een shift die begonnen is: `started`. Een plek van een zzp'er blijft `not_open` tot P.13b |
| Een uitnodiging opnieuw | Opnieuw sturen in H3 en Herinner in J13 trekken de oude link in. `create_org_invite` neemt zonder rollen of naam die van de open uitnodiging met dezelfde rol over, zodat een crewlid of medewerker zijn rollen houdt. Een planner mag alleen de rol crew sturen, en vervangt dus ook geen open uitnodiging met een andere rol: `conflict`, en J13 toont `crew.add.email.member` |
| De naam bij Iemand nieuw | J13 4 en 5: het formulier vraagt een naam en een e-mailadres. De naam gaat mee in `invite-member` (`name`) en staat als `name` in de payload van de uitnodiging; `crew_list` geeft hem bij Uitnodigingen die openstaan. Bij het accepteren typt hij zijn eigen naam (D1); de naam van de uitnodiging is alleen voor de lijst |
| Het filter Certificaat | J13 3: `crew_list` geeft per crewlid dat deelt `types`, de soorten certificaat die nu gelden. Het filter staat in het adres (`certificaat`), met de soorten uit `certificate_types` zonder `other`. Wie niet deelt, valt erbuiten; zijn er zulke crewleden, dan staat `crew.filter.certificate.note` onder het filter |
| Het paneel van crew in Per persoon | J2 3: de naam van een crewlid van een leverancier opent `CrewPersonPanel`, met de leverancier, zijn shifts op dit project met het woord van de plek, alleen of een vereist certificaat ontbreekt, en per shift Plek intrekken voor wie crew mag aanvragen. `crewGroups` geeft daarvoor per naam `requestId` en `assignmentIds` |
| Bewust zo gelaten | `crew_assignment_changed` meldt de leverancier ook als op een shift alleen plekken op Aangevraagd staan; de mailrij heeft dan geen Was. `my_shifts` en `planning_confirmed` aan een crewlid noemen het bedrijf, zoals de tekst. Tot P.13b mailt `planning_mail_rows` de rijen van de crew-opdracht van een zzp'er nog met het bedrijf als `orgName` |
| Migratie en tests | `0084_crew_requests.sql`. `set_crew_supply`, `respond_to_crew_shift_change`, `assign_crew_member` en `crew_request_detail` zijn bijgewerkt met `pg_get_functiondef` en een vervanging; `planning_mail_rows` en `crew_request_names` zijn omhuld en de oude heten `planning_mail_rows_without_crew` en `crew_request_names_without_word`; `crew_sync` en `revoke_org_invite` zijn helemaal opnieuw. Elke vervanging geeft een fout als de tekst waar ze op past er niet is. `decline_crew_slots` is opnieuw geschreven, `create_org_invite` opnieuw gemaakt met `p_name`, `crew_list` bijgewerkt met een vervanging. Databasetests N639 tot en met N654: 897 controles, 135 fouten in de tegenproef. De waarde van `crew_supply_since` bij bestaande ondernemingen heeft geen test, want de testdatabase is leeg als de migraties draaien; die kijken we na in het project. `database.types.ts` wordt opnieuw geschreven nadat 0084 in het project staat |

**Het contract van 0084**, samen met 0071. Elk antwoord in jsonb heeft een `code`. Elke schrijfactie is alleen voor de service role en krijgt eerst `p_actor`.

| Functie | Voor | Wat |
|---|---|---|
| `request_crew(p_actor, p_connection, p_slots, p_message)` | `request-crew` | `p_slots` is `[{shiftId, roleId, count}]`. `ok` met `requestId`, `slots`, `notificationIds`; `not_allowed`, `closed`, `not_active`, `supplier_closed`, `invalid`. Meldt `crew_request_received` aan eigenaar en planners van de leverancier |
| `withdraw_crew_slot(p_actor, p_assignment)` | `withdraw-crew-slot` | `ok`, `not_allowed`, `closed`, `wrong_state`. `shift_removed` aan wie erop stond, `crew_request_slot_cancelled` aan de leverancier |
| `withdraw_crew_request(p_actor, p_request)` | `withdraw-crew-request` | `ok`, `not_allowed`, `closed`, `wrong_state`. `shift_removed` per crewlid, `crew_request_cancelled` aan de leverancier |
| `set_crew_role_link(p_actor, p_supplier_org, p_client_role, p_own_role)` | `set-crew-role-link` | de rol van het bedrijf aan een rol van de leverancier. `ok`, `not_allowed`, `invalid` |
| `assign_crew_member(p_actor, p_slots, p_crew_member, p_booking)` | `assign-crew-member` | `p_booking` blijft leeg voor iemand in dienst. `ok` met `assigned` en `notificationIds`; `invalid` (ook twee keer op een shift), `not_allowed`, `closed`, `wrong_state` (aanvraag afgewezen of ingetrokken), `started`, `not_open`, `not_crew`, `booking_mismatch`, `last_shift` met `bookingIds`. `shift_planned` aan het crewlid, `shift_removed` aan wie vervangen is, en aan het bedrijf `crew_request_names` de eerste keer, daarna `crew_request_new_name` |
| `unassign_crew_slot(p_actor, p_slots)` | `unassign-crew-slot` | `ok`, `invalid`, `not_allowed`, `not_open`, `last_shift`. `shift_removed` |
| `decline_crew_slots(p_actor, p_request, p_slots, p_message)` | `decline-crew-slots` | `p_slots` leeg is De rest; een gekozen plek mag ook iemand in dienst hebben, die er eerst af gaat. `ok` met `declined`; `not_allowed`, `wrong_state`, `invalid`, `not_open`, `started`. `shift_removed` aan wie erop stond, `crew_request_unfilled` |
| `decline_crew_request(p_actor, p_request, p_message)` | `decline-crew-request` | `ok`, `not_allowed`, `wrong_state`, `invalid`, `not_empty`. `crew_request_declined` |
| `respond_to_crew_shift_change(p_actor, p_request, p_shift)` | `respond-to-crew-shift-change` | `ok`, `not_allowed`, `closed`, `started`, `wrong_state`. `shift_changed` aan elk crewlid in dienst; de oude tijden gaan weg |
| `add_crew_member(p_actor, p_org, p_member, p_connection, p_roles)` | `add-crew-member` | `ok` met `crewMemberId`; `not_allowed`, `closed`, `invalid`, `not_member`, `exists`. Geen melding |
| `set_crew_member_roles(p_actor, p_crew_member, p_roles, p_new_names)` | `set-crew-member-roles` | `ok` met `roleIds`; `not_allowed`, `closed`, `not_crew`, `invalid` |
| `remove_crew_member(p_actor, p_crew_member, p_revoke_access)` | `remove-crew-member` | `ok` met `upcoming` (`slotId`, `requestId`, `shiftId`, `day`, `startsAt`, `endsAt`); `not_allowed`, `wrong_state` |
| `create_org_invite(p_actor, p_org, p_email, p_role, p_token_hash, p_work_roles, p_name)` | `invite-member` | een planner mag de rol crew gebruiken. `p_name` gaat als `name` in de payload. Zonder rollen of naam die van de open uitnodiging met dezelfde rol. Een planner krijgt `conflict` bij een open uitnodiging met een andere rol |
| `save_shift`, `remove_shift`, `sign_off` | `save-shift`, `remove-shift`, `answer-shifts` | geven ook de meldingen van crew terug: `crew_request_shift_changed`, `crew_request_slot_cancelled`, `shift_signed_off` (onderwerp `crew_requests`) en `shift_signed_off_crew` |
| `crew_request_mail_rows(p_ids)` | de edge functions | per melding `notification_id`, `kind`, `to_email`, `audience` (`supplier`, `hiring` of `staff`), `group` (`crew` voor de leverancier, anders `planning`), `org_name`, `actor_name`, `person_name`, `project_id`, `project_name`, `crew_request_id`, `first_day`, `last_day` en `shifts` (`name`, `day`, `start`, `end`, `nextDay`, en bij `crew_request_shift_changed` met oude tijden ook `wasStart`, `wasEnd`, `wasNextDay`). Nooit een bedrag. Daarna `reminder_emailed` |
| `planning_mail_rows(p_ids)` | de edge functions | zoals 0079, zonder de rijen van een crewlid in dienst |
| `crew_request_names(p_project)` | de browser, wie het project beheert | per aanvraag ook `word` en `unavailable` (`shiftId`, `roleId`, `message`); per plek `assignmentId`, `requestId`, `shiftId`, `roleId`, `state`, `name`, `missing` |
| `crew_request_detail(p_request)`, `view_crew_request(p_request)` | de browser, de leverancier | zoals 0071, per plek ook `wasStartsAt` en `wasEndsAt` |
| `revoke_org_invite(p_org, p_token)` | de browser | `ok` of `not_found`; de eigenaar elke uitnodiging, een planner die met de rol crew |
| `set_crew_supply(p_org, p_on)` | de browser | zoals 0083, en zet `crew_supply_since` |
| `crew_list(p_org)` | de browser, eigenaar en planner van de leverancier | zoals 0071, per open uitnodiging ook `name` en per crewlid dat deelt `certificates.types` |

Welke mail bij welke soort. Aan de leverancier, met de knop naar `/aanvragen/:id` en het bedrijf als `org_name`: `crew_request_received` (`mail.crew.requestNew`), `crew_request_shift_changed` (`mail.crew.shiftChanged`, met Was en Wordt), `crew_request_slot_cancelled` (`mail.crew.slotCancelled`), `crew_request_cancelled` (`mail.crew.requestCancelled`) en `shift_signed_off` (`mail.crew.signedOff`). Aan het bedrijf, met de knop naar `/projecten/:id/team` en de leverancier als `{supplier}`: `crew_request_names` en `crew_request_new_name` (`mail.crew.names`), `crew_request_unfilled` (`mail.crew.notSupplied`), `crew_request_declined` (`mail.crew.requestDeclined`) en `shift_signed_off_crew` (`mail.shift.signedOffCrew`). Aan een crewlid in dienst, met de knop naar `/agenda` en de leverancier als `org_name`: `shift_planned` (`mail.shift.planned`), `shift_changed` (`mail.shift.changedStaff`) en `shift_removed` (`mail.shift.removedStaff`).

### 3.109 Een zzp'er als crewlid, en Beschikbaarheid (26-12)

Gebouwd in P.13b, migratie `0085_crew_workers.sql`. Pascal gaf akkoord op de lijst op 26-12. Daaronder de keuzes die nergens stonden, de eenvoudigste.

| Onderwerp | Keuze |
|---|---|
| Toewijzen en versturen | in een aanroep: `create_sub_booking` krijgt de plekken en het crewlid, zet de plekken op de klus en verstuurt hem in dezelfde transactie. Een concept houdt nooit plekken vast; `assign_crew_member` op een concept geeft `booking_mismatch`. Lukt iets niet, dan blijft alles zoals het was |
| De oude tijden van een zzp'er | blijven staan tot de zzp'er ja zegt op het voorstel. Het Akkoord van de leverancier stuurt hem het voorstel, zoals in J1. Dit stelt 3.108 (de oude tijden) bij voor een plek van een zzp'er |
| Een gedeeltelijk nee | een eigen melding `crew_job_shifts_declined` aan eigenaar en planner van de leverancier, met de zin `notification.crewRequest.jobShiftsDeclined`, alleen in de bel. De zin bij `shift_times_declined` gaat over nieuwe tijden en past hier niet. Een nee op de hele klus blijft `job_declined`, met `mail.crew.jobDeclined`, in de groep crew en naar J12 |
| Nee op de laatste shift | zolang de klus alleen verstuurd is, is nee op alle shifts de klus afwijzen, zoals bij een gewone klus. Bij een geaccepteerde klus geeft het `last_shift`: dan is het afmelden (F4). Zolang de klus alleen verstuurd is, gaan er geen meldingen uit |
| Wat de zzp'er afwijst | gaat weer open bij de leverancier (J12), niet bij het bedrijf. Het bedrijf ziet zijn naam alleen bij de shifts die hij accepteerde. D2 is daarop bijgesteld |
| Vervangen, Niet te leveren en Bekijk plek | voor een plek van een zzp'er haalt Kordis eerst de shift van zijn klus, met `shift_removed` aan hem. Is het zijn laatste shift, dan geeft de functie `last_shift` met de klus, en vraagt J12 of je de klus annuleert (`cancel-booking`). Vervangen van een zzp'er stond in geen van beide delen van P.13 en hoort bij P.13b |
| E6 onder een aanvraag | een eigen gegevensbron `crew_request_hire_context` voor de leverancier, met het project, de dagen van de aanvraag, de rollen van het bedrijf met de vereiste certificaten en de rol van de leverancier, de gekozen plekken, de zzp'ers uit de crew, `lending_status` en hoeveel gratis dossiers er over zijn. Alleen de vraag over leiding en toezicht; de vraag wie wie contracteert niet (J12 9). De opmerking uit DOSSIER 7.4 staat er alleen voor de leverancier, als in de gewone keten |
| De mails van een zzp'er in de keten | aan de zzp'er via `planning_mail_rows`, met de leverancier als `org_name` en de klus als link; aan de leverancier via `crew_request_mail_rows`. Een melding krijgt een rij uit een van de twee, nooit uit beide |
| De klus in de bel van de leverancier | `job_accepted`, `job_declined` en `job_withdrew` van een crewklus staan in de groep crew en openen J12 |
| Beschikbaarheid (J15) | een vraag aan de database voor de hele periode, ook voor veertig mensen en een maand. Iemand in dienst met een eigen agenda die niet bezet is: Kan; zonder agenda: Onbekend. Een zzp'er volgt F5, en wie niets invulde: Kan. Een klus of een medewerker op een eigen project van de leverancier: Ingezet. Vanuit J12 opent J15 op de dagen van de aanvraag (`?van=&tot=`), als week tot zeven dagen en anders als maand |
| Een nieuwe zzp'er in de crew (J13) | `invite-connection` met `crewRoles` zet hem meteen in de crew op de introductie die nog openstaat. Tot hij accepteert staat hij bij Uitnodigingen die openstaan. Accepteren met een relatie die er al was, zet het crewlid op die relatie (`crew_member_follow_connection`) |
| F4 bij een crewklus | zonder Andere tijden voorstellen en zonder chat, want zijn opdrachtgever is de leverancier (F4 9, J4) |
| E6 onder een aanvraag in de app | geen concept bewaren, de persoon ligt vast (geen Wie) en de rollen zijn om te lezen. Uitnodigen opent een breed paneel; op een telefoon (559 pixels of smaller, zoals de agenda) de pagina `/aanvragen/:id/inhuren` |
| De klus van een zzp'er annuleren vanuit J12 | met een reden, zoals Annuleren in Inhuur: `cancel-booking` vraagt er een en de zzp'er leest hem. Bij `last_shift` vraagt J12 eerst de klus te annuleren en doet daarna wat je wilde |
| Opnieuw versturen na `last_shift` | het concept dat bij de eerste poging is bewaard, gaat mee terug naar E6: de tweede poging bewaart en verstuurt datzelfde concept, zodat er geen concept achterblijft |
| De mails aan de leverancier over de klus van een zzp'er | eigen teksten `mail.crew.jobAccepted` en `mail.crew.timesDeclined`, met de knop naar de aanvraag (J12). `mail.job.accepted` en `mail.shift.timesDeclined` noemen Inhuur en het project van het bedrijf en passen hier niet |
| De klus van een zzp'er in `job_view` | `crewRequestId` staat erin, leeg bij een gewone klus. Daaraan zien F4 en de linkpagina dat het een crewklus is |
| J15 in de app | opent als week vanaf maandag; vanuit J12 op de eerste dag van de aanvraag, met de dagen gemarkeerd en een regel terug naar de aanvraag (`?aanvraag=`). Periode en filters blijven tot je de pagina verlaat. De totalen tellen alleen wat door de filters komt. Een zzp'er die nog niet accepteerde staat in J13 alleen bij Uitnodigingen die openstaan, ook niet in het filter op rol, en in J15 als Onbekend (J15 3); Herinner is `invite-connection` opnieuw, Intrekken `revoke_connection_invite` |
| Dezelfde zzp'er nog eens onder een aanvraag | heeft hij onder deze aanvraag al een klus die verstuurd of geaccepteerd is, en vallen de gekozen plekken binnen de dagen van die klus, dan opent Uitnodigen geen E6: `assign-crew-member` met `bookingId` zet de plekken op zijn klus, met `shift_added` aan hem als de klus geaccepteerd is. Vallen ze erbuiten, dan opent E6 voor een tweede klus |
| Een plek die het bedrijf introk, in D2 en F4 | staat als vervallen (`removed`), ook al hangt hij nog aan zijn klus tot de leverancier hem eraf haalt. Hij kan hem niet accepteren, afwijzen of zich ervoor afmelden, en accepteren van de rest lukt |
| Waarom een plek weer open is (J12, J11) | `last_reason` bij de plek: afgewezen, nee op nieuwe tijden (`crewRequests.detail.waiting.timesDeclined`) of teruggetrokken (`crewRequests.detail.waiting.withdrew`, nieuw in TEKSTEN-APP-MPB). Annuleert de leverancier de klus zelf, of zet hij iemand op de plek, dan staat er niets meer |
| Ik kan toch niet op een crewklus | `cancel_booking` geeft ook de aanvraag en het bedrijf; de leverancier krijgt `mail.crew.jobWithdrew` (nieuw in TEKSTEN-MAILS) met de knop naar J12, in de groep crew. `mail.job.withdrew` noemt het project van het bedrijf, dat de leverancier niet beheert |
| Op het project in E6 onder een aanvraag | `on_project` noemt alleen de klussen van de zzp'er bij de leverancier. Waar hij verder op dat project werkt, ziet de leverancier niet (J12, J15) |
| Ingezet voor een zzp'er (J15) | pas als zijn klus geaccepteerd is. Een klus die alleen verstuurd is, houdt hem niet vast |
| Vervangen na een afmelding | een zzp'er die zich voor die shift afmeldde, krijgt geen `shift_removed` meer als de leverancier een vervanger kiest of de plek op Niet te leveren zet: hij ging zelf |
| Opnieuw versturen op een telefoon | het formulier blijft na het annuleren open, met wat is ingevuld en met het concept van de eerste poging; Uitnodiging versturen verstuurt datzelfde concept, zoals het paneel |
| Uitnodigingen die openstaan (J13) | een accordeon zoals 3.102: dicht de naam, de soort en wanneer hij ging; open het adres, de rollen, Herinner en Intrekken |
| Bewust zo gelaten | `crew_job_shifts_declined` heeft geen mail. `hire_candidates` laat een zzp'er die zijn introductie nog niet accepteerde weg, dus die kies je pas in E6 als hij heeft geaccepteerd |


### 3.110 Chat en Berichten (26-12)

Gebouwd in P.14, migratie `0086_chat_messages.sql`, met de functies `start-conversation` en `post-conversation-message`. Pascal gaf akkoord op de lijst op 26-12. Daaronder de keuzes die nergens stonden, de eenvoudigste.

| Onderwerp | Keuze |
|---|---|
| De adressen in Berichten | `/berichten/:soort/:id`, en ze veranderen nooit meer: `project` met de id van het project, `klus` met de id van de klus, `persoon` en `bedrijf` met de id van het gesprek. Persoon is een gesprek met iemand in het netwerk of met een collega |
| Een gesprek tussen twee bedrijven | de soort `supplier` met `supplier_org_id`: `org_id` is het bedrijf dat inhuurt. Een gesprek per paar, in beide richtingen te vinden. Eigenaar en planners aan beide kanten lezen en schrijven, ook een projectleider niet. Na het einde van de relatie leesbaar en dicht (`supplier_ended`) |
| Wie een melding krijgt | bij een gesprek met een persoon, een collega of een ander bedrijf alleen de andere kant, niet de collega's van de schrijver (J8). Bij de chat iedereen behalve de schrijver, hooguit een per uur per chat |
| Een mail per uur | geteld vanaf de laatste mail die echt ging (`notifications.emailed_at`); de functie zet `reminder_emailed` na elke mail. Eerder telde elke melding, zodat wie elke 50 minuten een bericht kreeg nooit meer mail kreeg |
| De rol naast een naam | alleen voor wie eigenaar, planner of projectleider is; een medewerker of zzp'er ziet alleen de naam (J4) |
| Live | de chat en een open gesprek luisteren via Realtime naar nieuwe rijen in `conversation_messages`, met de beveiliging per rij (zoals 3.91). Het getal Berichten ververst op het signaal van een melding en bij het openen. De berichten van een klus hebben geen Realtime en worden opnieuw gelezen op een signaal |
| Gelezen | een gesprek openen zet het op gelezen, en een nieuw bericht terwijl het open is ook. De lijn Nieuwe berichten blijft staan waar hij stond bij het openen |
| Het veld | "Nog N tekens" verschijnt pas onder de laatste 400 tekens. Langer dan 4000 typen kan, Versturen zegt dan dat het te lang is. Lukt versturen niet, dan blijft de tekst staan |
| Dicht | een gesprek dat dicht is, heeft geen veld en zegt waarom. Een geannuleerde of afgewezen klus houdt zijn veld met de regel uit F4, zoals voor P.14 |
| Bericht sturen | op E12 alleen voor eigenaar en planner, niet voor een projectleider. Op E12 en F9 komt wie je schrijft uit de rij in `connections`. Naar de chat op J12 staat er zodra een plek een naam heeft |
| Naar de plek | de chat naar de tab Chat (voor wie het project beheert); een klus naar Inhuur of F4, en een klus bij een crewaanvraag voor de leverancier naar de aanvraag (J12); een persoon naar E12 of F9; een collega naar J6, alleen voor de eigenaar en de planners en alleen als de collega medewerker is (J6 toont alleen medewerkers), anders geen link; een ander bedrijf naar J10 |
| De chat vinden | de browser leest `conversations` met `kind = project` en het project, onder de beveiliging per rij. Een melding van de chat draagt de id van het project in haar doel |
| De eigen kopie (H7) | bevat de berichten die hij zelf schreef, in de chat, in gesprekken en bij klussen, met wanneer en onder welk bedrijf, nooit de naam van een ander (zoals N224) |
| H3 | de rij Chat laat bij een medewerker `settings.team.rights.onProject` zien ("Als hij erop staat", E00 1) |
| De privacyverklaring | versie pilot 1.0 vanaf 26-12, met de chat, de gesprekken, gelezen en stil, hoe lang (zolang het project of de relatie bestaat) en wat er blijft na het verwijderen van je account. Wie een account heeft, krijgt nog geen bericht van een nieuwe versie: dat moet er zijn voor de pilot (ACTIES-PASCAL) |
| Een klus die hij niet mag lezen | `booking_messages_for` geeft null; Berichten zegt `common.error.notFound` en toont geen veld, net als bij een gesprek |
| Het veld bij een klus zonder naam | opent iemand een klus zonder de regel uit de lijst, dan is het label `messages.field.labelPlain` ("Bericht"); de soort (`messages.kind.job`) staat alleen in de titel |
| Het getal Berichten in het menu | de schermlezer hoort `messages.count_*` ("3 gesprekken met ongelezen berichten"), via `countLabel` van RailItem; het getal zelf blijft zoals het is |
| Rollen in Nieuw bericht | `conversation_contacts` geeft de rol van een collega alleen aan de eigenaar en de planners |
| Iemand in beide bedrijven | tussen twee bedrijven schrijft hij van de kant waar hij eigenaar of planner is, het bedrijf voor de leverancier, zoals hij ook leest (`conversation_sender_org` volgt `conversation_reader_org`) |
| Bewust zo gelaten | geen oudere berichten in stukken laden; geen getal per gesprek in het menu, alleen het totaal |

### 3.111 De richting van het nieuwe ontwerp (26-12)

| Onderwerp | Keuze |
|---|---|
| Het voorbeeld | de webapp van Bonsai op Mobbin: de schermen, de UI-elementen en de flows. We nemen de patronen over, niet de functies; de tabel staat in BOUWPLAN MD |
| Het palet | paars als hoofdkleur (`#5b4cf0`), roze (`#e5488f`) en blauw (`#0284c7`) ernaast, een heel lichte paarse ondergrond (`#fbfaff`) en witte kaarten. Groen, oranje en rood alleen bij de drie uitkomsten van een dossier, met de kleuren die DESIGN er nu voor heeft |
| De bron | de vier proeven in `docs/ontwerp/` gelden tot D.3 DESIGN opnieuw schrijft; daarna geldt DESIGN, en blijven de proeven als voorbeeld staan |
| Wat Bonsai meer heeft | een timer, opgeslagen weergaven, een Gantt en zoeken met ⌘K komen niet mee zonder dat een document erom vraagt |

### 3.112 DESIGN v2 (26-12, D.3)

**Vervangen door 3.146 (29-12):** de kleuren, het verloop en de accenten van v2 gelden niet meer; de waarden staan in KORDIS-DESIGN v3 en OMBOUWPLAN Deel A.

| Onderwerp | Keuze |
|---|---|
| De nummering | hoofdstuk 1 tot en met 10 houden hun nummers, omdat code en documenten ernaar verwijzen; de patronen zijn het nieuwe hoofdstuk 11. De vorige versie staat in `docs/archief/KORDIS-DESIGN-v1-2026-12.html` |
| De namen van de tokens | blijven gelijk (`--surface`, `--interactive`, `--outcome-*`), zodat D.4 vooral waarden vervangt. Nieuw: `--surface-side`, `--on-interactive`, `--accent-pink-*`, `--accent-sky-*`, `--accent-lila-*` en `--gradient-brand` |
| Contrast | de proeven hadden roze, blauw en het lichte grijs onder AA. De vlakken blijven; de tekst wordt donkerder: roze `#B42A67`, blauw `#0369A1`, gedempt `#6B6885`. `scripts/contrast.mjs` controleert 35 paren in licht en donker en zit in `npm run check`. Vanaf D.4 ook op `src/index.css` |
| Roze naast rood | roze is een accent, nooit voor een fout, een waarschuwing of een uitkomst. Een uitkomst heeft altijd een rand, roze nooit |
| Het getal in het menu | een klein roze bolletje in plaats van alleen een getal. Rood alleen als een termijn verstreken is (DESIGN 5.4) |
| De melding | geen groen en geen vinkje zoals bij Bonsai, maar een paarse rand bovenaan (DESIGN 11.6) |
| De letter | Instrument Sans blijft. De app wordt compacter: tekst op 14 in plaats van 15, lijsten en labels op 13 en 12 (DESIGN 3) |
| Hoeken | 6, 8, 10 en 14 in plaats van 6, 8, 12 en 16 |
| Crew leveren | een groep in de schil van het bedrijf, geen eigen schil (DESIGN 5.3) |

### 3.113 De tokens en de primitives in de app (26-12, D.4)

**Voor de kleuren vervangen door 3.146 (29-12).** Roze, blauw en lila zijn aliassen naar paars en grijs, het verloop is weg.

| Onderwerp | Keuze |
|---|---|
| De tokens | `src/index.css` heeft de waarden van DESIGN v2, in licht en donker. De namen bleven gelijk; nieuw zijn `--surface-side`, de accenten roze, blauw en lila, `--gradient-brand` en `--color-on-gradient` voor tekst op het verloop. `npm run contrast` controleert ook `src/index.css` |
| De tekstmaat | de basis en de primitives in `core/ui` gaan naar 14. De schermen zelf zetten op veel plekken nog 15; die volgen per scherm in D.7 tot en met D.9, waar ze toch worden nagelopen. Tot dan kan een scherm 14 en 15 door elkaar hebben |
| Het paneel van rechts | `SidePanel` gebruikt dezelfde dialoog als `Modal` (focus, Esc, de pagina erachter onbruikbaar), met `placement="side"`. Welke schermen het gebruiken, zoals Persoon inhuren, komt in D.7 |
| Nieuwe primitives | `Pill`, `Badge`, `SplitButton` en `Tooltip`. `ChoiceGroup` kreeg `layout="row"` voor een paar korte keuzes naast elkaar. `Avatar` kreeg een `tone` |
| Het getal in het menu | `Badge` is donkerroze (`--accent-pink-fg`) met lichte tekst, zodat het 4.5:1 haalt; het lichtere roze van de proef haalde dat niet |
| De donkere band van de site | de `ink`-tokens blijven tot D.10, als de site het verloop krijgt |

> Sinds O.6 (29-12) is de teller paars en heeft iedereen dezelfde avatar in tint met paarse letters; roze, blauw en lila zijn weg (3.146, DESIGN 4.1).

### 3.114 De schil (26-12, D.5)

| Onderwerp | Keuze |
|---|---|
| Het pad | de bovenbalk toont het deel van het menu waarin je bent, en daarna de titel die de pagina in `PageShell` zet (`usePageTitle`). Is de pagina dat deel zelf, zoals Projecten, dan alleen dat. Op een telefoon alleen de titel |
| De knop + | alleen de twee routes die al iets maken: Project aanmaken (`project.manage`, niet de projectleider) en Uitvraag maken (`inquiry.manage`, in een bedrijf). Een zzp'er krijgt Project aanmaken zodra hij zelf inhuurt. Zonder keuze geen knop. Meer keuzes komen met hun schermen |
| Je account | je avatar rechts, met bovenaan Ingelogd als en je naam, dan Instellingen en Licht of Donker, een lijn, en Uitloggen (3.120). Uitloggen gebruikt dezelfde functie als de pagina Account |
| De bel | in de bovenbalk, met het getal in een roze bolletje; het paneel opent naar links, binnen het scherm |
| Op een telefoon | onder 560 pixels (`sm`) geen smalle strook met iconen meer, maar een knop Menu in de bovenbalk; de rail schuift in van links. Een keuze, Esc of een tik ernaast sluit hem, en de focus gaat terug naar de knop |
| Het beheer | `AdminFrame` heeft dezelfde rail, en een bovenbalk met alleen het pad en, op een telefoon, de knop Menu. Geen + en geen bel |
| Wat nog niet mee is | de schermen zelf; op een telefoon kapt bijvoorbeeld de rij van de dagen in Inhuur de datum af. Dat volgt per scherm in D.7 en verder |

### 3.115 De patronen (26-12, D.6)

| Onderwerp | Keuze |
|---|---|
| Filteren | de filters staan achter een knop Filter, zoals DESIGN 11.3. Het zoekveld blijft in de balk. De knop telt alleen een echte keuze: een waarde uit het adres die geen keuze is, telt niet, net als in de lijst zelf. Het paneel ligt over de lijst, zodat openen niets verschuift |
| Sorteren | niet nu: geen lijst in Kordis heeft een keuze in volgorde. Het komt met de eerste lijst die het nodig heeft |
| Het maandraster | Vervangen op 01-01 (O.56, 3.206): er is een kalender voor alle agenda's, `MonthCalendar` en `WeekCalendar` in `core/patterns/calendar` met `calendarLanes.ts`. `MonthGrid` is weg. Beschikbaarheid houdt zijn eigen maand (`modules/agenda/components/MonthCalendar.tsx`, dezelfde naam op een ander pad) tot O.73; dan gebruikt hij de MonthCalendar van core met `blocked` en `onDay`, en gaat de eigen weg |
| De grafiek | de staafgrafiek van het Startpunt komt in D.7, met de gegevens van het Startpunt. `ChartCard` is de kaart eromheen |
| Instellingen | in D.6 alleen het blok. De eigen zijbalk met terug hoort bij de schermen van Instellingen, in D.9 |

### 3.116 De schermen van de planner (26-12, D.7)

| Onderwerp | Keuze |
|---|---|
| Het Startpunt | E1 zegt dat het Startpunt een actielijst is en geen dashboard, zonder grafieken, totalen of cijfers. Dat gaat voor de proef: de groepen van E1 als kaarten met hun kop erin, het werk links en Deze week rechts, de dag onder de begroeting. Geen telling naast een groep. De cijfers en de grafiek van de proef vragen een nieuwe E1, teksten en vragen aan de database; dat staat als vraag in ACTIES-PASCAL 7 |
| De kop van het project | het tegeltje in het verloop met de letters van de naam staat voor de titel (`PageShell` `mark`), zoals in de lijst Projecten. Het zegt niets over het project |
| De eigenschappen | naast Opzet, vanaf 980 pixels (`lg`), in een `PropertiesPanel`: de periode en de plaats, de projectleider en de projectleider op locatie, elk met Wijzigen naar het formulier. Niet naast Inhuur en Dossiers: die hebben de breedte nodig. Op een telefoon draagt de regel onder de naam dezelfde feiten. De kop Rollen met Rol toevoegen staat boven beide kolommen, zodat de eerste rol en de eigenschappen op dezelfde hoogte beginnen |
| De regel onder de naam | naast Opzet valt hij weg vanaf 980 pixels, want de eigenschappen dragen dezelfde feiten. Het menu Meer staat in de rij van de titel (`PageShell` `titleAside`) |
| Hoeveel van een rol | met shifts het aantal plekken van de rol in de shifts, zonder shifts het aantal van de rol. Zo kan er niet 4 nodig staan terwijl de shifts er 8 vragen |
| Een dag in Opzet | een kaart met de dag als kop op een rustigere ondergrond, de shifts als rijen, per rol een label, en het aantal bezet als label dat paars wordt als alles bezet is |
| De stappen als tabs | Opzet, Inhuur en Dossiers zijn de eerste tabs, dan een dun streepje, dan Chat en Historie. Geen tegels meer. Wat op je wacht in een stap staat als roze stip met het aantal in de tab. De telling van een stap staat bovenaan die stap: Opzet de dagen, shifts en plekken, Inhuur de bezette plekken en wanneer bevestigd, Dossiers hoeveel compleet (E4 7). Op een telefoon dezelfde tabs |
| Een menu met Meer | het menu staat vast op het scherm, onder de knop of erboven als er onder geen plek is, en gaat dicht bij scrollen. Zo snijdt een kaart het nooit af, en schuift er in de kaart niets als het opengaat. Een knop naast Meer in een rij is even hoog als Meer (34) |
| De stappen op een telefoon | onder 420 pixels valt het nummer weg, zodat de naam van de stap heel blijft |
| Een rij in een accordeon | op een telefoon breken de titel en de regel eronder af in plaats van afgekapt te worden, en staat het getal eronder |
| De panelen van Inhuur | Persoon inhuren, een persoon, crew aanvragen, crew van een leverancier en Wie komen als `SidePanel` van rechts |
| Berichten | een kaart in twee delen vanaf 980 pixels: de lijst links, het gesprek rechts. Daaronder eerst de lijst, en een open gesprek staat in de plaats van de lijst (3.120) |
| De tekst | 14 in plaats van 15 op deze schermen. Een kop van een deel buiten de kaarten houdt 15, een kaartkop is 14 (3.120) |

### 3.117 Inhuur zoals de proef (26-12, D.7b)

Pascal besloot op 26-12 dat Inhuur op `docs/ontwerp/proef-inhuur.html` gaat lijken. Wat nergens stond, en de eenvoudigste keuze die bij de documenten past:

| Onderwerp | Keuze |
|---|---|
| De indeling | `DetailLayout` met `wide`: de planning links, rechts 300 pixels met Overzicht en Wie kan er nog. Op een telefoon staat de rechterkolom onder de planning |
| De balk | Per dag en Per persoon als `Tabs` met `variant="segmented"`, Alle rollen als een kleine `Select`, en Persoon inhuren als primaire knop rechts. De knop Persoon inhuren zonder shifts onderaan is weg: het is dezelfde pagina |
| Een dag | `Accordion` met `separate`: elke dag een eigen kaart. Dicht een balk, 3/4 en een label: roze bij open, lichtblauw bij gevraagd, paars bij bezet. Nooit groen of oranje |
| Een persoon | initialen, naam, hoe hij komt en het label van zijn stand. Crew heet in het label kort Via leverancier; in de woorden van de standen blijft het Crew van een leverancier |
| Een open plek | gestippeld, met Iemand kiezen, dat de plek kiest en het paneel Wie opent. Het vakje en ⋯ blijven voor meer plekken tegelijk |
| Wie er kan | het aantal bij een open plek en Wie kan er nog komen uit `team_candidates`, alleen wie op die dag beschikbaar is. Bij een open plek pas als de dag open is. Geen nieuwe functie in de database |
| De telling | `placeBreakdown`: bezet zonder te veel, waarvan via een leverancier, gevraagd en open. Geaccepteerd is bezet min via leveranciers, dus ook eigen personeel |
| De lijst per dag van J3 | weg; te veel, te weinig en een botsing staan bij de dag en de rol |

### 3.118 Het Startpunt met cijfers (26-12, D.7c)

Pascal besloot op 26-12 dat het Startpunt cijfers toont, zoals `docs/ontwerp/proef-startpunt.html` (ACTIES-PASCAL 7.10). Dat stelt E1 1 bij: het was een actielijst zonder cijfers. Wat nergens stond:

| Onderwerp | Keuze |
|---|---|
| De gegevens | een functie `start_figures` (0087) voor alles wat geen regel is; `start_items` blijft per groep. Twee bronnen, zodat een trage telling de lijst niet ophoudt |
| De telling | zoals Inhuur: bezet zonder te veel, gevraagd zonder meer dan wat open is, open de rest. Open plekken telt de komende 30 dagen, de bezetting zes weken vanaf maandag van deze week |
| Dossiers niet compleet | de geaccepteerde klussen op lopende en komende projecten waarvan de stap van de persoon niet compleet is, zoals de kop van E4 telt |
| De band | het project met open plekken in de komende 30 dagen waarvan de eerste open shift het dichtst bij is. Paars naar roze; roze is een accent, geen waarschuwing |
| Wat op je wacht | de vier groepen in een kaart met een label per regel en een keuze; zes open, Alles bekijken voor de rest. Een mislukte groep zegt dat in de kaart, de andere tonen wel |
| Deze week | geen groep meer; Komende projecten toont de vijf eerstvolgende projecten met hun plekken |
| Recent | de laatste vijf meldingen van G3 via `RecentNotifications` uit de module meldingen; openen markeert gelezen |
| De begroeting | Goedemorgen tot twaalf, Goedemiddag tot zes, dan Goedenavond, met de voornaam uit `profiles`. De bovenbalk en de tab houden Startpunt (`pageName`) |
| De grafiek | `PairedBarChart` in `core/patterns`, zonder pakket |
| Een medewerker | geen cijfers: `start_figures` geeft `null`, en de pagina vraagt het niet |

### 3.119 De andere schermen van het bedrijf in de nieuwe stijl (26-12, D.7d en D.7e)

**Voor de kleuren vervangen door 3.146 (29-12):** eigen personeel en leverancier hebben geen eigen kleur meer.

Pascal liet D.7d en D.7e achter elkaar bouwen zonder tussenronde; hij kijkt ze samen na. Wat nergens stond:

| Onderwerp | Keuze |
|---|---|
| Een formulier | in kaarten per onderwerp, zoals Project aanmaken en bewerken (E3, E5): Het project, Waar, Wie er leidt. Opslaan en Annuleren eronder, buiten de kaarten, via `PageShell` `actionPlacement="form"`, en op een telefoon in de balk onderaan (3.120) |
| Een dossier (E8) | twee kolommen zoals een project: links de uitkomst, de gezichtspunten, de afspraken in een kaart, de feiten en de beslissingen; rechts Dit dossier met alleen de stand en het kenmerk. De rollen en de dagen staan in de regel onder de titel, Exporteren is de tweede knop van de pagina en Dossier intrekken staat in Meer (3.120) |
| Een rij met een persoon | een avatar voor de naam: een persoon in het netwerk en een dossier lucht, eigen personeel roze, een leverancier lila. De kleur zegt niets over de persoon (DESIGN 4.13) |
| De stand van een dossier in een lijst | een pill: vastgelegd paars, concept lila, ingetrokken grijs. Nooit groen of oranje: die horen bij de uitkomst |
| Een paneel rechts | de lijst loopt altijd over de hele breedte. Wat je opent, komt als `SidePanel` over de lijst (Eigen personeel, Afspraken met crew-leveranciers), en het open paneel staat in het adres (3.120) |
| Instellingen | elk blok als kaart, met de tabs en de kaarten in een kolom van hoogstens 880 pixels (3.120). Passen de tabs niet, dan schuiven ze opzij, vervaagt de rand waar er meer is, en staat de tab waar je bent in beeld |
| Een persoon in het netwerk (E12) | een avatar voor de naam in de kop, zoals het tegeltje van een project |

> Sinds O.6 (29-12) hebben eigen personeel en leveranciers dezelfde avatar; het woord ernaast zegt wie het is (3.146).

### 3.120 De bedrijfspagina's opnieuw nagelopen (26-12, na D.7e)

Pascal keek D.7b tot en met D.7e na en vroeg kritisch te zijn en alle pagina's stap voor stap beter te maken. De schermen van het bedrijf zijn daarna in twee rondes nagelopen: een audit met het Startpunt als maat, de gedeelde delen in `core`, de pagina's per groep, een tweede audit met herstel, en een tweede ronde voor wat in `core` nog openstond, met de modules die het overnamen. Het Startpunt, Projecten, Opzet met Rollen en Inhuur Per dag bleven zoals ze waren. De paginadocumenten zijn bijgewerkt en `npm run check` is groen (2050 tests). Pascal vond het veel beter en koos ervoor de tweede audit over te slaan en door te bouwen. Bovenaan de tabel staan de twaalf paginaregels; de code noemt ze redesign rule 1 tot en met 12. Daaronder wat nergens stond, en de eenvoudigste keuze die bij de documenten past. Waar DESIGN of COMPONENTS nog iets anders zegt, geldt deze tabel.

| Onderwerp | Keuze |
|---|---|
| Regel 1, het frame | het Startpunt is de maat en blijft zoals het is. Elke pagina gebruikt `PageShell` met een frame van 1180 pixels, met 16 en 24 pixels aan de zijkant. Een smallere kolom (`content` 720, `form` 560) staat links in dat frame, zodat de h1 op geen pagina verspringt |
| Regel 2, de kop | de vaste volgorde is terug-link, eyebrow, titel met `mark`, en een `subtitle` met de feiten op een regel, die de titel en de terug-link niet herhaalt. Dan de `notice`, dan de tabs. Wat iets beëindigt of zelden nodig is (Archiveren, Intrekken, De relatie beëindigen), staat in Meer naast de titel (`titleAside`), als laatste en met een lijn erboven. Nooit los onderaan de pagina |
| Regel 3, de knoppen | één primaire knop per pagina, via `primaryAction`: rechtsboven, en op een telefoon in de balk onderaan. Hij staat nooit nog eens in een lege staat, een kaartkop of een formulier. Een formulierpagina gebruikt `actionPlacement="form"`, met de tweede knop als `secondaryAction`. Een handeling van een deel (Rol toevoegen) staat rechts in de kop van dat deel, een handeling van een rij rechts in die rij, in het midden van de hoogte. Elke handeling is ook op een telefoon te bereiken |
| Regel 4, de kaart | elk blok is een `Card` zoals op het Startpunt, met een kopband van 48 pixels: de titel 14/20 semibold, het aantal gedempt ernaast en een handeling rechts. Rijen lopen van rand tot rand (`flush`, `List bare`). Een voet is voor Alles bekijken, een aantal of Meer laden. Geen kaart in een kaart, geen `List` met een eigen kader in een kaart en geen `ListGroup` los op de pagina |
| Regel 5, de koppen | onder de h1 van 24 zijn er twee maten. Een deel buiten de kaarten is een h2 van 15/24 in een rij van 34 pixels met de handeling rechts, alleen als het deel meer kaarten heeft, zoals op Opzet. Een kaartkop is 14/20. Een kop in een kaart is nooit groter dan de kaartkop. Geen koppen van 16 tot en met 20 in de app |
| Regel 6, de ruimte | 16 pixels tussen kaarten en blokken in een kolom, 24 tussen de kop en de inhoud, 32 tussen de delen van een tab (Opzet). Nooit 0 tussen kaarten, en geen marge bovenop een gap |
| Regel 7, de detailpagina | een pagina met eigenschappen (project, dossier, persoon in het netwerk, Inhuur) gebruikt `DetailLayout`: links het werk, rechts alleen een `PropertiesPanel` van 260 pixels, of 300 met `wide`. De eerste kaart en de rechterkolom beginnen op dezelfde hoogte. Losse kaarten naast elkaar staan op `grid lg:grid-cols-2 gap-4`, zoals op het Startpunt. Iets breeds, zoals een rooster, staat onder de `DetailLayout` over de volle breedte. Een lijstpagina wordt nooit gesplitst: de details van een rij openen in een `SidePanel`, met de handelingen in zijn `footer` |
| Regel 8, de rijen | rijen staan in een `List` met één kolom per cel: de primary, elke secondary en de trailing. Een persoon is een `Avatar` md (28 pixels) via `lead`, de naam 14/20 medium en een regel eronder van 12/18 gedempt. De stand heeft een eigen kolom, de handelingen staan rechts. Op een telefoon begint alles onder de naam. Op een pagina heeft een soort rij steeds dezelfde maat avatar. Een datum breekt nooit midden in, en een periode is altijd `common.period` |
| Regel 9, het accordeon | een lijst met veel gegevens per item is een `Accordion` (3.102). Dicht is elk item een nette rij met titel, meta en een `AccordionCount`; open toont het de details en de weg verder. `separate` als elk item groot is, zoals Per dag. Alleen wat aandacht vraagt staat open. De dichte rij herhaalt niet wat het open item zegt |
| Regel 10, standen en leeg | een stand van de hele pagina is een `InlineNotice` onder de kop, met zijn knop in `action`. Een stand die bij een knop hoort, staat bij die knop. Een lege staat staat in de kaart waar de inhoud zou staan, met de tekst van dat tabblad, en krijgt alleen een weg verder als de kop die nog niet heeft. Een feit staat maar een keer op een pagina. Groen en oranje alleen bij de uitkomst van een dossier |
| Regel 11, de tekst | lopende tekst is 14/22, een tweede regel 13/20 secondary en een meta-regel 12/18 gedempt; geen lopende tekst van 15. Een knop, chip of select gaat eerst onder de tekst staan, in plaats van de tekst tot een paar woorden per regel te persen. Een label herhaalt nooit de titel van zijn groep, en een blok heeft maar één intro |
| Regel 12, de velden | velden en selects zijn 40 pixels hoog (`h-10`). Een knop op de regel van een veld is `size="lg"`, met de hint of de fout onder de hele rij. Velden in een kaart staan op `grid gap-4 sm:grid-cols-2`, zodat de rechterranden gelijk liggen. Twee tot vier korte opties zijn `ChoiceGroup layout="row"`. Een select knipt zijn tekst nooit af en krijgt dan een eigen rij. Twee knoppen onder elkaar op een telefoon zijn even breed |
| Een fout in een lijst | een rij met meer cellen dan de `List` kolommen heeft, geeft bij de ontwikkeling een `console.error`, een keer per lijst. Een `ListGroup` buiten een `List` geeft er ook een. Geen van beide stopt de pagina, zodat een pagina met oude kolommen bleef werken terwijl de modules overgingen |
| `ListGroup` | hoort in een `List` en volgt `stackBelow` van die lijst (via `useListContext`), zodat een groep tot dezelfde breedte gestapeld blijft als de rijen |
| De notice | onder de kop en boven de tabs: 16 pixels onder de kop, 16 boven de tabs, 24 boven de inhoud. Een pagina geeft `notice` alleen mee als die iets toont, anders blijft er een lege ruimte |
| Twee knoppen op een telefoon | `secondaryAction` staat ook in de balk onderaan: de tweede links, de primaire rechts, even breed, en elk over de hele breedte als ze niet naast elkaar passen. Vanaf 560 pixels staan ze met `actionPlacement="form"` onder de inhoud, de primaire eerst en links; op een telefoon ook dan in de balk |
| `actionPlacement="bar"` | de handelingen alleen in de balk op een telefoon; vanaf 560 pixels (`sm`) toont de pagina ze zelf. Persoon inhuren geeft ze aan het project via de Outlet (`setPhoneActions`), en het project zet ze zo alleen op `/inhuren` in de balk |
| Een veld | `Field` heeft geen vaste breedte meer en vult zijn cel; het formulier kiest de kolommen. `wide` doet niets meer. `DateInput` en `NumberInput` vullen ook hun cel. `action` zet een knop op de regel van het veld, en met `hideLabel` is het label er alleen voor een schermlezer, als de titel van de groep het veld al noemt. Een achtervoegsel tot 3 tekens staat in een getalveld, een langer naast een veld van 96 pixels. |
| Een kort veld met een lange hint | in een formulier op twee kolommen, zoals Aantal mensen, loopt het veld over de rij en staat de invoer in een helft (`sm:w-[calc(50%-0.5rem)]`), zodat de hint de volle breedte houdt (`RoleTake`, `RoleForm`) |
| Een prijs per eenheid | overal het patroon van `TermsForm`, ook in de afspraak met een crew-leverancier: de eenheid als `ChoiceGroup layout="row"`, daaronder het bedrag en de uren op `sm:grid-cols-2` |
| Alleen-lezen | het grijze vlak en de gedempte tekst alleen bij `input` en `textarea`. Een `select` telt in CSS altijd als alleen-lezen, zodat elke Select vergrendeld leek. Een vergrendelde Select is `disabled` via `locked` van zijn `Field`. Zo hebben ook Alles op het Startpunt, Alle maanden op Projecten en Alle rollen en Wie kan er nog op Inhuur nu gewone tekst; maat en plek bleven gelijk |
| `Disclosure` | alleen voor een uitlegzin, nooit voor een lijst. De inhoud houdt de kleur van de tekst eromheen; `flush` laat het inspringen weg. Een archief onder een kaart (Certificaten, Eerdere intakes) is `Accordion separate` met een `AccordionItem flush` |
| Berichten (J8) | de lijst en het gesprek pas naast elkaar vanaf 980 pixels (`lg`). Daaronder, ook op een tablet met het menu open, vervangt het gesprek de lijst in de kaart, met Alle gesprekken erboven. Nieuw bericht staat vanaf 560 pixels rechtsboven, en op een telefoon in de balk, behalve als er een gesprek open is: dan zou de balk het veld bedekken |
| Brede lijsten | Dossiers (E7), Netwerk (E10) en Eigen personeel (J6) zijn vanaf 980 pixels een raster en daaronder gestapeld (`List stackBelow="lg"`): naast het menu is er tot dan maar 280 tot 700 pixels. Tussen 980 en ongeveer 1000 pixels mag een korte waarde in zijn kolom op twee regels staan. Dat vervangt de breekpunten van 1040 en 1060 uit de eerste ronde. De kolommen zijn delen van de ruimte, met een vaste kleinste maat alleen voor de naam |
| De breekpunten | in Kordis is `sm` 560, `md` 820 en `lg` 980 pixels (3.3), niet de 640, 768 en 1024 van Tailwind. Een paar opmerkingen in de code noemen nog 640 of 1024; het is 560 en 980 |
| De neutrale `Pill` | `bg-surface-side`: `--neutral-100` (`#f3f1fe`) in licht en `#131128` in donker, in de code en in DESIGN `.k-pill`. Met `surface-sunken` (`#fbfaff`) was de pill op een witte kaart bijna niet te zien. Geen Pill heeft een rand; `OutcomePill`, `StatusChip` en `AccordionCount` nog wel (ACTIES-PASCAL 2a.5) |
| `Prose size="app"` | voor een document in de app, zoals de tekst om te tekenen: lopende tekst 14/22, een kop 14/20 semibold zoals een kaartkop, een kop daaronder 13/20, en de h1 alleen voor een schermlezer. De site houdt haar eigen maat |
| Datums in een document | `documentHtml` zet bij het tonen elke datum (dd-mm-jjjj) in een stuk dat niet breekt, en een enkele regelovergang blijft een regelovergang. De opgeslagen Markdown en de vingerafdruk veranderen niet. `wholeDates` staat nu in `core/i18n`, zodat elke module het kan gebruiken |
| Een venster | de knoppen staan in de `footer` van `Modal` of `SidePanel`, onder een lijn: Annuleren en dan de handeling. Alleen de inhoud schuift; de footer blijft in beeld, ook op een telefoon. Een formulier in de inhoud wordt verstuurd door de knop in de footer, met `Button` `form`; zo werkt Enter zonder ref of eigen code, en `submitOnEnter` is weg. De titel is 15/24 |
| Een paneel van rechts | houdt zijn breedte terwijl het laadt. In de footer staat wat iets beëindigt of afwijst links, en in de volgorde van de pagina als laatste, zodat de focus er bij het openen nooit op valt. Op een telefoon staan de knoppen onder elkaar over de hele breedte, wat verder gaat eerst. Op J6 en J10 staat het open paneel in het adres (`?medewerker=`, `?afspraak=`) |
| Persoon inhuren (E6) | de samenvatting staat naast de blokken met een container query (`@container`, vanaf `@3xl` een kolom van 17.5rem), niet met een breekpunt van het scherm. Hetzelfde formulier opent ook als paneel van 720 pixels en onder een crewaanvraag, en krijgt alleen twee kolommen als het zelf de ruimte heeft. Het is de eerste container query in de app |
| Inhuur (J2) | Sinds het bevestigen is er iets veranderd en Planning bevestigd op staan in Overzicht onder Opnieuw bevestigen, niet meer boven de planning. De naam van wie is ingehuurd opent zijn paneel; Meer eindigt met Annuleren onder een lijn. Zijn avatar is lucht op Per dag, Per persoon en Wie; eigen personeel is roze, crew lila. Het raster van de dagen is een kaart De dagen. In een paneel met iemands shifts staat de stand van de klus een keer onder de titel |
| Antwoorden op een voorstel | Akkoord en Tegenvoorstel zijn secondary en Afwijzen is ghost, in `JobProposals` op Inhuur en in `AgreementCard`, zodat de pagina één primaire knop houdt |
| Het dossier (E8) | de subtitle draagt de rollen en de dagen, en Dit dossier rechts alleen Stand en Kenmerk. Vastleggen of Naar afronden is de primaire knop, Exporteren de `secondaryAction`, Dossier intrekken een item in Meer met een lijn erboven. Wat voor de hele pagina geldt (een andere partij, vastleggen dat op een besluit wacht), zijn regels van de ene notice onder de kop. Vastgelegd en getekend heeft geen notice. De terug-link noemt het project (`dossier.back.project`), omdat Dossiers in de bovenbalk al naar het overzicht gaat |
| Afronden (E9) | `actionPlacement="form"`: Bekijk de uitkomst en Later verder onder de vragen, de primaire eerst. De kaarten zijn zo breed als de kolom van 720; `QuestionCard` houdt 560 voor Rollen. Ik heb alles gelezen is kort, en de zin over wat het betekent staat eronder (`complete.allRead.note_*`), omdat een knop niet breekt |
| Formulierpagina's | Project aanmaken en bewerken, Onderneming en Afronden zetten hun knoppen met `actionPlacement="form"` onder de kaarten, op een telefoon in de balk. `ProjectForm` verstuurt via een ref en houdt een verborgen knop voor Enter |
| Een persoon in het netwerk (E12) | een detailpagina: `DetailLayout wide` met `labelWidth="auto"`, zodat een e-mailadres op een regel past. Contact en Groepen staan rechts, en onder 980 pixels boven het werk (`asideFirstOnPhone`, alleen de volgorde op het scherm). Groepen kiezen is een venster achter Wijzigen. De relatie beëindigen en Uitnodiging intrekken staan in Meer. Vaste afspraken zijn een accordeon: beëindigde onderaan, voorgestelde en die op een handtekening wachten open |
| Netwerk (E10) | mensen en crew-leveranciers staan in een lijst met dezelfde kolommen; een filter op groep of certificaat laat de leveranciers weg, want die hebben geen van beide. De kolom heet Afspraak, omdat hij ook de afspraak van een leverancier toont. Een kolom met een kop toont de kale waarde (bij Laatste klus alleen de datum); gestapeld zegt elke waarde wat hij is |
| Tabs | een tweede rij tabs onder `PageTabs` (J10, Mijn leveranciers en Mijn opdrachtgevers) is `segmented`; tabs zonder `PageTabs` erboven (E13) blijven lijntabs, zoals op Projecten. Passen tabs niet, dan schuiven ze zonder schuifbalk, met een vervaging van 32 pixels aan de kant waar er meer is (`useTabOverflow`). `PageTabs` en `Tabs` hebben `end` voor iets rechts op dezelfde lijn |
| Instellingen | de h1 is op elke tab Instellingen; de naam van de tab is `pageName`, in de bovenbalk en de titel van het tabblad. Tabs en kaarten delen een kolom van hoogstens 880 pixels. Elk deel is een kaart met een kopband; een losse instelling is een `SettingsBlock` in een kaart. Een handeling van een lijst staat in de kaartkop, een handeling bij een uitlegzin rechts van die zin. Onderneming slaat op met `actionPlacement="form"` |
| Modules en Onze rollen | op Modules staat wat aan staat onder Wat je hebt, en wat uit staat in een eigen kaart Wat je kunt aanzetten; voor een eenmanszaak komt Zelf mensen inhuren voor Crew leveren. Op Onze rollen zijn Voorbeeldrollen en Soorten certificaten dichte accordeons; de voorbeelden staan open zolang er geen eigen rollen zijn, en een voorbeeld met een naam die je al hebt, staat er niet |
| Meldingen en documenten | Meldingen heeft geen primaire knop: Alles gelezen en de link naar de voorkeuren staan in `end` van de tabs. Op een documentpagina in de app is de stand van het document de `notice` en Document bewaren de primaire knop; alleen D3, zonder `PageShell`, heeft de knop in de melding |
| De agenda (G1) | een lege maand of week zegt Niets in deze periode in het raster, voor elk soort account, nooit als losse regel eronder. De regels over eerste gebruik zijn weg (ACTIES-PASCAL 2a.4). Agenda koppelen naast de titel alleen voor een zzp'er en een medewerker: een eigenaar, planner of projectleider koppelt een project vanaf dat project (H6). De links naast de titel zijn ghost, op een telefoon alleen het icoon. Maand, Week en Lijst zien eruit als `segmented` tabs, maar blijven knoppen met `aria-pressed`, omdat ze de weergave wisselen |
| Het Paspoort (F1) | zolang het leeg is, is de knop in de kaart die het uitlegt de enige weg naar het eerste certificaat, en heeft de pagina geen primaire knop. Daarna is Certificaat toevoegen de primaire, en herhaalt geen kaart hem |
| Het menu van je account | bovenaan Ingelogd als (`app.account.signedIn`) met je naam, dan Instellingen en Licht of Donker, een lijn, en Uitloggen. Een `Dropdown` kan een kop hebben die het menu noemt, en een lijn boven een item (`divider`) |
| Een certificaatregel | `CertificateFlag` breekt vanaf 560 pixels nooit; op een telefoon alleen als de kolom te smal is, want de langste tekst past niet op een regel van 360 pixels |
| Bewust zo gelaten | de koppen van 17 en 20 en het formulier Nieuwe rol zonder kaart op de schermen van een rol, want die horen bij Rollen zoals het was. Het label Naam van de projectleider, omdat Naam al het label van de naam van het project is. 3.59 voor wie als bedrijf de intake of Mijn voorwaarden opent. De knoppen in de afspraak met een crew-leverancier staan nog in de inhoud van het venster. De klus van de zzp'er (F3, F4) en Crew leveren (J12 tot en met J15) volgen in D.8 en D.9 |

Bijgewerkt omdat ze niet meer klopten: 3.40 PageShell (de breedtes, en dat er geen `help` is), 3.104 De vaste afspraak in Persoon inhuren (de teksten onder Wie), 3.114 Op een telefoon (560 in plaats van 640) en Je account, 3.116 De eigenschappen en De regel onder de naam (980 in plaats van 1024), Berichten en De tekst, en 3.119 Een formulier, Een dossier (E8), Een paneel rechts en Instellingen.

### 3.121 Eerst de functies, het ontwerp per pagina (26-12)

Besloten door Pascal op 26-12, na D.7f: eerst bouwen wat nog ontbreekt, daarna pas de rest van het ontwerp.

| Onderwerp | Keuze |
|---|---|
| De volgorde | MP gaat verder met P.15 tot en met P.18. Daarna drie stappen die eerder Later waren: P.19 De zzp'er maakt zelf een vaste afspraak (3.66), P.20 Een tegenvoorstel op tijden en P.21 Een dag toevoegen in een voorstel (3.103). De test van Planning heet nu P.22 en sluit MP af. Daarna M4 |
| D.8 tot en met D.10 | geen eigen stappen meer vooraf. Een stap die aan een pagina werkt die nog niet in de nieuwe stijl is, brengt hem in de stijl van 3.120. Voor P.22 lopen we na welke pagina's van de zzp'er, Crew leveren, het beheer en de site geen stap heeft geraakt, en doen we die |
| De verwijzing in P.6 | de rij van P.6 noemt P.7 tot en met P.19; zo was het geschreven. De stappen staan nu tot en met P.22 |

### 3.122 Het planbord (26-12, P.15)

Keuzes waar J5 niets over zegt. Voor de kop, het adres, de filters, een botsing, het bord en een telefoon geldt sinds O.58 3.205.

| Onderwerp | Keuze |
|---|---|
| De gegevens | `planning_board(org, from, to)` in een aanroep, hooguit 31 dagen, alleen voor eigenaar en planner (migratie 0088). Per plek dezelfde velden als `project_planning`, met `personKey` voor de rij per persoon. De telling, Wat open is en de filters rekent de app uit, met `slotCount` zoals Inhuur |
| De module | een eigen module `modules/planboard`. Hij linkt naar het project alleen via de routes (`?shift=`), zodat een module nooit een andere importeert |
| Het recht | `planning.board`: eigenaar en planner. Een projectleider en een medewerker krijgen Geen toegang (I2). In het menu onder Werk na Projecten, ook voor een zzp'er die zelf inhuurt; een zzp'er die inhuren aanzet krijgt dus vier plekken in zijn menu |
| De kop | de telling is de ondertitel; Alle plekken zijn bezet staat als melding; de uitleg als alinea bovenaan. Geen primaire knop: het bord verandert niets |
| `WeekNav` | in `core/patterns/planning`, met Vorige, Volgende en Deze week (uit in de week van nu) en een datumveld dat de maandag toont. Knoppen 40px, zoals een veld. `unit="month"` gebruikt de woorden van de agenda. `weekStart` en `weekNumber` staan nu ook in core; de agenda houdt voorlopig zijn eigen kopie |
| Het adres | `?week=` (de maandag; een andere dag wordt zijn maandag, een fout wordt deze week), `?weergave=project`, `?zoek=`, `?project=`, `?rol=`, `?wie=staff`, `workers` of `crew`, `?open=1`, `?botsing=1`. Zo houdt een link de week en de filters |
| De filters | ze maken alleen het bord kleiner; de telling en Wat open is gaan altijd over de hele week. De rol filtert op naam, zodat Stagehand op twee projecten een keuze is. Is er op project, rol, open of botsing gefilterd, dan vallen de eigen mensen zonder plek weg |
| Een botsing | twee eigen plekken van een persoon tellen als een botsing; die regel opent de keuze tussen beide shifts. Een botsing van buiten gaat meteen naar Inhuur. Crew heeft nooit een botsing, ook als de database er een zou geven |
| Te veel | bezet telt zonder wie te veel staat, zoals Inhuur Per dag |
| Het bord | per groep een kaart (Eigen mensen, Zzp'ers, Crew van leveranciers), met een vaste breedte per dag zodat de kaarten onder elkaar uitlijnen. In een cel alleen de tijden; de hele regel, ook een nacht tot de volgende dag, staat in de titel van het blok |
| Een telefoon | onder 560px geen schakelaar en geen raster, maar een kaart per dag met de shifts, wie erop staat en wat open is, elk met Naar Inhuur |
| Inhuur met `?shift=` | opent altijd Per dag, ook met `?persoon=`. De dag van de shift gaat open, de shift schuift in beeld en krijgt een rand. Wie kan er nog begint met de dag en rol van die shift als daar iets open is. `?shift=` blijft in het adres |
| Nog geen dagen | Naar Dagen gaat via `projectDays`, het oude adres dat naar de juiste stap stuurt |

### 3.123 Terugblik, favorieten en notities (26-12, P.16)

Keuzes waar J9, E10, E12, F1 en F9 niets over zeggen.

| Onderwerp | Keuze |
|---|---|
| Lezen | de app rekent de termijn nooit zelf uit: `my_reviews`, `review_for_booking`, `person_reviews` en `client_reviews` (migratie 0089) geven per klus de stand en wat te lezen is. Wat de ander gaf komt pas mee als het te lezen is, daarvoor niet eens of hij gaf |
| Andere opdrachtgevers | Terugblik van andere opdrachtgevers laat weg wat het lezende bedrijf zelf schreef (0091); dat staat al in zijn eigen Terugblik met die persoon |
| Projectleider | ziet op E12 de terugblik van klussen op zijn eigen projecten, geen notitie en geen favoriet (E12 8, migratie 0092) |
| Medewerker en crewlid | op `/terugblik` Niet gevonden in een kaart, zoals TEKSTEN-APP-MPB 3 zegt; geen menu-item voor wie dan ook (J9 2) |
| De lijst | In te vullen opent eerst, anders Gegeven, anders Gekregen; de tab staat in `?tab=`. Alleen In te vullen heeft een aantal, want er is geen totaal (J9 8) |
| Versturen | `submit-review`, de knop onder het formulier, na een bevestiging. Wat je koos en schreef blijft staan als het mislukt. 60 per uur per persoon. Foutcodes zoals de andere functies: `conflict` met reden `already`, `not_yet` of `no_review`, `locked` met reden `closed` |
| Jouw of De terugblik van | aan de kant van het bedrijf Jouw terugblik voor wie hem verstuurde, anders De terugblik van {orgName}, met Verstuurd door |
| De mails | Hoe ging het? per persoon in een mail per dagelijkse ronde (`askMany` bij meer). Te lezen hooguit een per uur per persoon, zoals de chat; een latere neemt mee wat wachtte (`readableMany`). `{date}` is `review_until`. Een mislukte vraag gaat niet de volgende dag opnieuw (0090) |
| Een gedeeld blok | `ReviewAnswers` in `core/patterns/review` toont een terugblik overal hetzelfde: per onderdeel het woord, in vaste volgorde, met de toelichting. Geen kleur, cijfer of ster |
| Favoriet en notitie | schrijven rechtstreeks in `connection_notes` (DATABASE 15.7). De ster staat als laatste kolom in Netwerk en alleen voor eigenaar en planner; Gewijzigd door schuift ook mee als alleen de favoriet verandert, want de trigger stempelt elke wijziging. Een favoriet komt nooit bovenaan |
| `ListRow` | kreeg `action`: een rij met een link kan een knop hebben die boven de link ligt, zodat er nooit een knop in een link staat |
| F1 | het blok Terugblik staat alleen bij een zzp'er, na Met wie ik mijn paspoort deel. Twee keer lezen: wat hij kreeg uit `my_reviews`, dan de onderdelen in een keer |
| Nog niet gebouwd | Meld dit (J9 9.1, wacht op de jurist), `passport.attention.lookback` onder Wat aandacht vraagt en `passport.sharing.on.lookback` (het deelblok heeft nog geen lijst van opdrachtgevers) |

### 3.124 Eigen agenda's, twee kanten op (26-12, P.17)

Keuzes waar H6 10 en F5 10 niets over zeggen.

| Onderwerp | Keuze |
|---|---|
| Het geheim | `CALENDAR_SECRET` (32 willekeurige bytes) staat alleen in Supabase. Het adres wordt in de edge function versleuteld met AES-GCM, een nieuwe IV per adres, bewaard als `v1:<iv>:<tekst>`. De database ziet het adres nooit. Zonder geheim antwoordt `save-calendar-source` met `unavailable` en bewaart niets |
| Welk adres mag | alleen `https`; `webcal://` wordt `https://`, `http://` wordt geweigerd. Geen naam of wachtwoord in het adres, geen andere poort, geen IP-adres, geen `localhost`, `.local` of naam zonder punt. Ook de DNS-antwoorden mogen niet naar een eigen netwerk wijzen; dat wordt voor elk ophalen opnieuw nagekeken, ook na een doorverwijzing (hooguit drie) |
| Ophalen | 10 seconden in totaal, hooguit 5 MB. 401, 403, 404 en 410 zijn `not_found`, te traag is `timeout`, geen `BEGIN:VCALENDAR` is `invalid` |
| Wat telt | elke afspraak die bezet is. Niet: `TRANSP:TRANSPARENT`, `STATUS:CANCELLED`, Outlook `X-MICROSOFT-CDO-BUSYSTATUS:FREE`, en afspraken uit Kordis zelf (een UID op `@kordis`, of een bestand van Kordis, dan `own`). Herhalingen met RRULE, RDATE, EXDATE en verplaatste keren, van vandaag tot een jaar vooruit, hooguit 5000. Een hele dag is middernacht tot middernacht in Amsterdam, per dag. Een tijd zonder zone telt als Amsterdam. Een herhaling sneller dan per dag telt alleen de eerste keer |
| De ronde | elk half uur `fetch-calendars` via pg_cron (0093), zes agenda's tegelijk, geen nieuwe groep na 100 seconden; wat overblijft gaat de volgende ronde voor. Een adres dat niet meer te openen is of geweigerd wordt, telt als `address`. Logboeken noemen alleen het kenmerk van de agenda |
| Meteen ophalen | na aanzetten roept de app `fetch-calendars` aan met `{sourceId}` en de sessie van de gebruiker; de functie kijkt zelf de sessie na, en of de agenda van hem is en meetelt. 30 per uur. Toevoegen en vervangen gaan via `save-calendar-source`, 20 per uur |
| Foutcodes | `save-calendar-source` geeft `invalid_input` met `reason` (invalid, not_found, address, too_large, timeout, own), `conflict` met `too_many` bij twintig agenda's, en `unavailable`. Twee teksten erbij in TEKSTEN-APP-MPA 22: `calendar.source.error.tooMany` en `.unavailable` |
| H6 | het deel Je eigen agenda's in Kordis onder de agendalink, met een kop per deel. Per agenda een rij met de schakelaar Telt mee en een menu (Naam wijzigen, Adres vervangen, Verwijderen na een bevestiging). Waar je het adres vindt als accordeons per dienst. Het adresveld is altijd leeg |
| F5 | het blok Uit je eigen agenda na de kop, alleen de agenda's die meetellen. In de kalender een teken op een dag met een bezette tijd; een dag openen toont de tijden met de naam van de agenda, nooit een titel. Een hele dag rekent op Amsterdam, een tijd in de tijdzone van de gebruiker. De module agenda leest `my_calendar_sources` zelf, want een module gebruikt geen andere |
| Privacyverklaring | pilot 1.2 met de eigen agenda's (JURIDISCH 14) |
| Nog open | DNS-rebinding is kleiner gemaakt maar niet helemaal dicht: het adres wordt voor elk ophalen nagekeken, niet tijdens de verbinding |

### 3.125 Een project hergebruiken (26-12, P.18)

Keuzes waar PL-12 en E3 10 niets over zeggen.

| Onderwerp | Keuze |
|---|---|
| Het adres | `/projecten/nieuw?van=<id>`, zodat er geen nieuwe route bij komt. Een project dat er niet is of dat hij niet mag beheren, geeft een gewoon nieuw project |
| Een functie in de database | `duplicate_project` (0094), geen edge function: er gaat geen mail uit en er staat niemand op het nieuwe project. Hij roept `create_project` aan, dus dezelfde rechten en het recht om in te huren |
| Wie | eigenaar en planner bij elk project, een projectleider bij zijn eigen projecten; ook vanuit het archief. Dupliceren staat in het menu Meer van het project |
| Verschuiven | alles evenveel dagen als het verschil tussen de oude en de nieuwe eerste dag, op dezelfde kloktijd in Amsterdam, ook over de zomertijd heen. Een dag met shifts buiten de nieuwe periode gaat niet mee; de pagina telt ze vooraf |
| Een rol | de naam, de rol uit Onze rollen, het aantal, het werkland en de vereiste certificaten. De periode schuift mee en wordt ingekort tot de nieuwe periode, of wordt de hele nieuwe periode als hij erbuiten valt. De huidige versie van de vragenlijst; een antwoord op een vraag die daarin niet meer staat, gaat niet mee |
| De antwoorden | komen mee als voorstel, net als bij een rol die je overneemt (0039). De planner bevestigt ze per rol in een keer (3.96), want ze gaan over het nieuwe project |
| Wat gaat mee | twee vinkjes, allebei aan. Zonder rollen gaan de shifts mee zonder wat nodig is. Heeft het oude project geen rollen of shifts, dan staat er dat, zonder vinkje |
| Na opslaan | naar Inhuur van het nieuwe project, met `project.duplicate.done` |

### 3.126 De zzp'er maakt zelf een vaste afspraak (26-12, P.19)

| Onderwerp | Keuze |
|---|---|
| F9 | Mijn voorwaarden aanbieden opent eerst Hoe stel je de afspraak voor?, met Een set uit Mijn voorwaarden (eerst gekozen) en Zelf invullen. Zelf invullen is hetzelfde formulier als bij het bedrijf (AgreementForm), met `agreement.form.worker` erboven |
| Zonder eigen sets | geen keuze en geen regel dat hij eerst voorwaarden moet vastleggen: hij vult meteen zelf in. De lege stand zegt `clients.agreements.empty`; `clients.empty.noTerms` blijft voor de lege lijst van opdrachtgevers |
| Opdrachtgever uitnodigen | de keuze Welke voorwaarden stuur je mee? krijgt Zelf invullen erbij, die dezelfde velden toont als bij het bedrijf |
| `invite-connection` | een eigen set blijft alleen voor de zzp'er; zelf ingevulde voorwaarden mogen beide kanten meesturen. De database kon het al (0042) |
| Teksten | vijf nieuw in TEKSTEN-APP-M2A: `agreement.offer.how`, `.set`, `.own`, `agreement.form.worker` en `clients.agreements.empty` |
| De mail | dezelfde als bij elk voorstel, zonder prijs |

### 3.127 Een tegenvoorstel op tijden (26-12, P.20)

| Onderwerp | Keuze |
|---|---|
| Waar | Bekijk voorstel in Inhuur (J2) krijgt Ander voorstel naast Akkoord en Afwijzen. Per shift uit zijn voorstel een begin en een eind, ingevuld met wat hij voorstelde; waar hij Kan ik niet zei, met wat er gevraagd was. Daarna Voorstel versturen of Annuleren |
| Wat het bedrijf voorstelt | alleen tijden, op de shifts van zijn voorstel. Een dag die hij erbij wil, gaat niet mee (3.128). Een regel van een shift die hij erbij wil, heeft nog geen plek: die beantwoordt het bedrijf met Akkoord of Afwijzen |
| De database | `counter_shift_proposal` (0095) maakt het voorstel van het bedrijf via `propose_shift_times` en zet dat van de zzp'er op de nieuwe stand `countered`, in een stap. Per klus en kant blijft er hooguit een open voorstel |
| De functie | `answer-shifts` met de actie `counter`, zoals de andere antwoorden op shifts (3.103) |
| Bij de zzp'er | niets nieuws: het voorstel van het bedrijf staat al op D2 en F4 met Akkoord en Afwijzen (een verstuurde klus), of per shift als Wacht op je akkoord over tijden (een geaccepteerde klus). Na Afwijzen kan hij een nieuw voorstel doen |
| In Inhuur | zijn plek blijft staan zoals hij was tot hij antwoordt; geen eigen tekst Wacht op {naam} |
| De mail | dezelfde als bij elk voorstel van het bedrijf op tijden, zonder prijs |

### 3.128 Een dag toevoegen in een voorstel (26-12, P.21)

| Onderwerp | Keuze |
|---|---|
| Bij de zzp'er (D2, F4) | onder de shifts in Andere dagen of tijden voorstellen de knop Een dag toevoegen. Per dag: Dag, Begin, Eind en Dag weghalen. In zijn open voorstel staat de dag als Dag erbij met de tijden |
| Welke dag | alleen binnen de periode van zijn klus, zodat de periode in de opdrachtbevestiging niet verandert. Het eind na het begin en binnen 24 uur, zoals bij een shift |
| De database | een regel van de soort `day`, zonder shift, met een dag en tijden (0096). Alleen de zzp'er stelt een dag voor |
| Akkoord | maakt de shift: op die dag en met die tijden, met de naam van zijn rol (de planner kan hem in Dagen anders noemen), een plek voor zijn rol, en hij staat erop: geaccepteerd als de klus geaccepteerd is, anders gevraagd zoals zijn andere shifts |
| Afwijzen | er komt geen shift |
| Ander voorstel | gaat alleen over de bestaande shifts; de dag erbij valt weg. Wil het bedrijf die dag wel, dan gaat het eerst akkoord, of zet de planner de shift zelf in Dagen |
| Teksten | geen nieuwe: `job.times.addDay`, `.addDay.date`, `.addDay.remove`, `job.times.row.added` en `job.times.row.other` stonden er al |

### 3.129 De hoofdflow van Planning als test (26-12, P.22)

`e2e/planning.spec.ts` speelt PL-1 na in drie browsers: de planner, de zzp'er en een medewerker. `npm run e2e` draait nu beide tests.

| Onderwerp | Keuze |
|---|---|
| Wat de test doet | De planner maakt een project met de rol Rigger en de elf vragen, zet in Opzet een shift Opbouw met twee plekken, plant in Inhuur een eigen medewerker meteen in en nodigt een zzp'er uit zijn netwerk uit voor de andere plek, met een prijs per uur. De zzp'er krijgt de mail `job.inviteShifts`, opent de klus en accepteert. De planner ziet Alle plekken zijn bezet en bevestigt de planning. De zzp'er en de medewerker zien de shift in hun agenda als bevestigd (`data-confirmed="true"`) |
| Binnen het project | Elk adres waar de planner komt nadat het project er is, begint met het adres van het project. De test faalt als hij ergens anders heen moet |
| Accounts vooraf | De zzp'er, zijn verbinding met het bedrijf en de medewerker met zijn rol maakt de test vooraf met de service role (`createWorker`, `connect`, `createMember`, `giveRole` in `e2e/support/accounts.ts`), zoals registreren, een kennismaking accepteren en Eigen personeel het doen. Een account maken in de flow test de hoofdflow al. Alleen adressen op `kordis-proef.invalid` |
| Het dossier | Blijft bij de hoofdflow van 2.19. Deze test gaat over de planning |
| Gedeeld | `e2e/support/flow.ts` met inloggen, een project maken, een rol met de elf antwoorden toevoegen en een stap van het project openen. Beide tests gebruiken het |
| De hoofdflow hersteld | Sinds D.7 en P.9b klopte hij niet meer: Rol toevoegen en dan Nieuwe rol, de laatste vraag vouwt de kaart meteen dicht, een dossier zoeken in de kaart Mensen en hun dossier (niet in Wat op je wacht erboven), de 13 bevestigde vragen per vraag tellen, en Compleet: er wordt op niemand meer gewacht (`dossier.locked.complete` bestaat niet meer) |
| Wachten | `actionTimeout` en `navigationTimeout` van 30 seconden in `playwright.config.ts`, omdat de functies in het project soms traag opstarten |
| Opruimen | Elke run laat accounts achter in het project. `supabase/admin/e2e-opruimen.sql` ruimt ze op, ook de tabellen van Planning, via de verwijzingen |


### 3.130 Iemand meenemen met shifts (27-12, P.23)

Een zzp'er A die iemand meeneemt (KE-5) koos alleen dagen. Nu kiest hij van zijn eigen shifts op welke B komt. B staat dan als een gewone klus op de plekken van het project. Migraties `0097_chain_shifts.sql` en `0098_chain_shift_roles.sql`.

| Onderwerp | Keuze |
|---|---|
| Welke shifts | Alleen shifts waar A zelf een plek houdt (geaccepteerd of wachtend op tijden), in de rol die A daar heeft. `set_booking_shifts` kent een tak voor een klus in een keten: eigenaar of planner van de onderneming van A, de klus van A geaccepteerd en in hetzelfde project. Een andere shift geeft `not_on_shift`. Het bedrijf zet de shifts van B niet |
| De rol | De klus van B houdt een rol van de onderneming van A, met de antwoorden van A op de elf vragen: A is de opdrachtgever en maakt het dossier. Op de shift staat B in de rol die A daar heeft, een rol van het bedrijf. Daarom vraagt `set_booking_shifts` bij een klus in een keten niet dat de rol van de shift een rol van de klus is (0098) |
| Persoon inhuren | `crew_hire_context` geeft de shifts van A die nog komen. Het blok Op welke shifts komt hij staat er alleen als er shifts zijn, met alle shifts eerst aan. Zonder shifts blijft het zoals het was, met dagen. Bij Rechtstreeks (bemiddeling) is er geen klus onder die van A en dus geen blok |
| Een plek | B vult een open plek als die er is; anders ziet de planner een overboeking, zoals bij iedereen. In Inhuur staat hij als Zzp'er, via A (`project_planning` geeft `via`) |
| Andere tijden | B stelt het bedrijf geen andere dagen of tijden voor (`propose_shift_times` weigert, F4 toont de knop niet via `takenAlong` uit `job_view`). Zijn opdrachtgever is A, zoals bij een zzp'er van een crew-leverancier (3.109). Nieuwe tijden van het bedrijf beantwoordt hij wel |
| Plek leegmaken | Het bedrijf mag B van elke shift halen, ook van zijn laatste. De shift vervalt van zijn klus; zijn klus annuleren blijft bij A. B krijgt `shift_removed`, A krijgt `shift_chain_removed` |
| Afmelden | Meldt B zich af, dan hoort het bedrijf het zoals altijd, en A krijgt `shift_chain_signed_off` |
| Het dossier | Op F4 staat in Mijn mensen per persoon Dossier met {naam}. Het opent of begint het dossier (`open_dossier`), zoals Jij: afronden op E4.1 voor het bedrijf. Heeft de eigen rol van A nog open vragen, dan gaat hij eerst naar die rol. Dit ontbrak sinds 2.15: A kon het dossier in de database afronden, maar had er geen knop voor |
| De eigen rol | Het project is van het bedrijf, dus A ziet E11 niet (`project_detail`). Onder zijn eigen klus staat De rol op je klus, `/klussen/:id/rol/:rolId`, met alleen de elf vragen (RoleQuestions). `answer_role_question` laat hem toe, omdat de rol van zijn onderneming is |
| Meldingen aan A | In de groep Planning, alleen in de app, zonder mail. Ze leiden naar zijn eigen klus, waar Mijn mensen staat |
| Nee op nieuwe tijden | `shift_times_declined` gaat nu onder de onderneming van het project naar de planners, niet onder die van wie de klus gaf. Voor een gewone klus is dat dezelfde |
| De test | `e2e/keten.spec.ts`: het bedrijf plant A, A neemt B mee op zijn shift, B accepteert, B staat via A in Inhuur, de planning wordt bevestigd, de shift staat in de agenda van B, A rondt het dossier met B af, legt vast, en B tekent |

### 3.131 De rail in groepen (27-12)

De groepen zijn sinds O.38 die van 3.175.

Pascal vroeg de links te groeperen. Gekozen: groepen naar wat je doet, met een kop, zoals Crew leveren al had.

| Keuze | Waarom |
|---|---|
| Een bedrijf: Plannen (Projecten, Planbord, Agenda) en Mensen (Uitvragen, Netwerk, Dossiers) | Een planner werkt aan projecten of met mensen. Uitvragen is mensen vragen, dus bij Mensen |
| Een zzp'er: Werk (Klussen, Uitvragen, Opdrachtgevers, Agenda), en wie zelf inhuurt Inhuren (Projecten, Planbord, Netwerk, Dossiers) | Zijn eigen werk en wat hij als opdrachtgever doet, apart |
| Startpunt of Paspoort bovenaan zonder kop | Het begin van de app |
| Voor jou: Paspoort (bij een bedrijf), Berichten, Te ondertekenen, Meldingen | Wat over jou als persoon gaat. Bij een zzp'er is het Paspoort zijn start |
| Crew leveren tussen het werk en Voor jou | Zoals het al stond, na het werk |
| Een groep zonder onderdeel voor jouw rol staat er niet | Een medewerker ziet Startpunt, Plannen met alleen Agenda, en Voor jou |

### 3.132 Jezelf inplannen (27-12)

Eigen personeel is iedereen die actief lid is van het bedrijf, behalve crew (3.99). `plan_member` en het Planbord gingen daar al van uit, maar de lijst Eigen mensen in Inhuur (`team_candidates`) nam alleen medewerkers. Een eigenaar, planner of projectleider kon zichzelf of een collega dus niet kiezen. Migratie 0100 zet de lijst gelijk: iedereen behalve crew. De tab Eigen personeel in Netwerk blijft over medewerkers gaan: uitnodigen, rollen en het uurtarief.

### 3.133 De uitvraag in Inhuur bij grote projecten (27-12)

| Keuze | Waarom |
|---|---|
| Wat zoek je: een regel per rol op dezelfde shift over al zijn dagen, met Per dag kiezen | Een groot project werd een lange lijst van dagen. Dezelfde shift is dezelfde naam, hetzelfde uur van de dag en dezelfde lengte. Aanvinken en Plekken staan in de regel zelf, er staat geen tweede lijst boven, en elke regel houdt zijn hoogte |
| Aan wie: zoeken, Alleen wie op alle gevraagde dagen kan, Kies deze, en een korte regel per persoon | Met veertig mensen in het netwerk was het zoeken. Wie niets invulde telt als beschikbaar (3.82). De strook per dag alleen bij wie gekozen is. De lijst schuift binnen de kaart |
| De titel mag leeg blijven in het paneel | De uitvraag hoort bij het project. Leeg heet hij naar de projecten van zijn regels (`shiftTitle`). De database vraagt nog steeds een titel bij versturen; de app vult hem. De losse uitvraag op `/uitvragen/nieuw` houdt de titel verplicht |

### 3.134 De planning in vier stappen (27-12, P.24)

Pascal: uitvragen is de eerste stap na de dagen, pas als mensen terugkoppelen plan je ze in, en als de planning rond is bevestig je. Besloten op 27-12 (Vier stappen, Afgerond is genoeg, Allebei in stap 2, Als crew-leverancier, Ja, plekken bijvragen; Ja, bouw P.24). Dit gaat boven 3.101 waar die over de stappen van het project gaat.

| Onderwerp | Keuze | Waarom |
|---|---|---|
| De stappen | 1 Opzet (gegevens, rollen, dagen en shifts, documenten), 2 Uitvragen (`/projecten/:id/uitvragen`), 3 Inplannen (`/team`, was Inhuur), 4 Rond maken (`/dossiers`, was Dossiers). Daarna Chat en Historie | De volgorde van het werk van de planner, zonder dat hij een andere pagina opent |
| Waar een project opent | Opzet zolang er geen rol of shift is; Uitvragen als er shifts zijn en nog niemand op een plek staat of gevraagd is; daarna waar iets op je wacht, Inplannen eerst | Wie net zijn shifts heeft, gaat mensen vragen |
| Wat in Uitvragen staat | Wat op je wacht (een concept, antwoorden, namen van een leverancier), Open plekken per dag met een vinkje per shift en rol en een per dag, Uitvraag maken en Crew aanvragen op de keuze, de uitvragen van dit project en de crewaanvragen | Allebei in stap 2: een uitvraag aan mensen en een aanvraag bij een leverancier zijn allebei vragen |
| De tab Uitvragen telt | wat er op je wacht: antwoorden, concepten en namen. De rij op Projecten (E2) telt hem niet | Een getal op de tab zegt waar je moet zijn; E2 houdt zijn drie stappen tot het ontwerp van D.8 |
| Oude adressen | `/team?uitvraag=` gaat naar `/uitvragen` met dezelfde vraag | Een link in een verstuurde mail verandert nooit |
| Inplannen | Eigen mensen en wie ja zei, begroot tegenover gepland, en Naar Rond maken. Zonder Uitvraag en Crew aanvragen in het paneel Wie, en zonder Planning bevestigen. Zolang er plekken open zijn: Naar Uitvragen | Een plek per handeling |
| Documenten | Toevoegen in Opzet; Rond maken toont wie tekende | Je zet een document klaar voordat er iemand komt |
| Bevestigen | In Rond maken, naast de dossiers. Eigen personeel en crew van een leverancier direct. Een zzp'er pas als zijn dossier is afgerond: een dossier met een uitkomst, concept of vastgelegd. Wie door een zzp'er is meegenomen, als het dossier van die zzp'er is afgerond | Afgerond is genoeg: vastleggen en tekenen mogen erna. De jurist kijkt mee (ACTIES-PASCAL 8, punt 10) | *Vervallen op 27-12: sinds R.1 pas na het vastleggen en de handtekening van allebei (3.139).*
| Wie wacht | Krijgt geen `confirmed_at` en geen melding. Op zijn plek staat Wacht op dossier; het overzicht en de dialoog tellen de mensen, een per klus. Het project krijgt `planning_confirmed_at` ook als er iemand wacht | Wat klaar is, ligt vast. Wie wacht, bevestig je met nog een keer bevestigen |
| Een zzp'er met een groep | Zet Crew leveren aan (H4). Niets nieuws | Crew leveren heeft de plekken, de namen en de dossiers al |
| Plekken bijvragen | Op een lopende aanvraag (nieuw, gezien of beantwoord) kies je open plekken en zet ze in dezelfde aanvraag, via `add-crew-slots`. Tegen de prijs van de afspraak, zoals bij aanvragen. Beantwoord gaat terug naar gezien. De leverancier krijgt `crew_request_more`, met wie vroeg als `detail_id`, en de mail `crew.requestMore`. Ten hoogste 100 per regel en 500 plekken in een aanvraag | Een tweede aanvraag voor dezelfde leverancier en hetzelfde project is dubbel werk aan beide kanten |
| Het menu | Uitvragen staat onder Plannen, na het Planbord: Projecten, Planbord, Uitvragen, Agenda | Uitvragen is plannen. Het Planbord blijft direct na Projecten (J5 2) |
| De regel met de gegevens | De periode, de plaats en de projectleider staan alleen in Opzet: naast de eigenschappen vanaf 1024 pixels, daaronder als regel. De andere stappen, Chat en Historie beginnen met hun werk | Pascal, 27-12: de regel herhaalde wat in de kop en in Opzet staat |
| De balk van Inplannen | Per dag of per persoon, de rol en Persoon inhuren staan boven beide kolommen. Het overzicht begint op dezelfde hoogte als de eerste kaart | Pascal, 27-12 |
| De knoppen van Open plekken | Crew aanvragen en Uitvraag maken staan onderaan de kaart, met het aantal gekozen plekken en Keuze wissen | Je kiest eerst de plekken, dan wat je ermee doet |
| Instellingen | Alleen in het accountmenu bovenaan. Onderaan het menu staat alleen Beheer | Pascal, 27-12: het stond er twee keer |
| De chat van het project | Links het gesprek als in een chat-app: berichten van anderen links met hun initialen, eigen berichten rechts in de kleur van een knop, de tijd in het bericht. Het gesprek schuift in zijn eigen vak, zodat de pagina niet springt. Onderaan een balk met emoji, het veld van een regel dat meegroeit tot zes regels, en Bericht versturen. Enter verstuurt, Shift en Enter geeft een nieuwe regel. Rechts Over deze chat: wie meeleest, de regel en Stil zetten. Op een telefoon staat de info boven de chat. Emoji zijn tekens in het bericht; de database telde ze al als tekst. Berichten en de chat op een klus houden hun vorm | Pascal, 27-12 |
| Meldingen van een leverancier | Namen gegeven, een nieuwe naam, niet gevuld en afgewezen openen Uitvragen van het project. Een wijziging van een shift met crew blijft op Inplannen | Daar staat de aanvraag |
### 3.135 Eén uitvraag voor het hele netwerk (27-12, ontwerp Uitvragen)

Pascal: voor de planner zijn een zzp'er, een zzp'er met crew en een crew-leverancier hetzelfde. Hij kiest wie hij wil, ziet wie wanneer kan en zet per persoon de dagen, zodat hij bij Inplannen alleen nog akkoord geeft. Besloten op 27-12 (A, leverancier kiest; A, ja is akkoord; A, eigen voorwaarden; manier 2 met de nieuwe vormgeving voor alle partijen; een dag zonder tijden mag; de ja geldt zo lang als de zzp'er vasthoudt; Ja, schrijf het plan). Het ontwerp staat in `docs/superpowers/specs/2026-12-27-uitvragen-design.md`, het plan in `docs/superpowers/plans/2026-12-27-uitvragen.md` (stappen U.1 tot en met U.8). Dit gaat boven 3.104, 3.108 en 3.133 waar die over de uitvraag en de crewaanvraag gaan, en boven 3.134 waar die zegt dat de uitvraag en de crewaanvraag twee dingen in Uitvragen zijn.

| Onderwerp | Keuze | Waarom |
|---|---|---|
| Het model | De uitvraag van P.11 groeit uit tot het nieuwe model: een uitvraag met een project (`inquiries.project_id`) heeft de nieuwe regels, en de crewaanvraag is het deel dat naar een leverancier gaat (`crew_requests.inquiry_id`). Besloten bij U.2 (Uitbreiden). Eerst stond hier een nieuw model met eigen tabellen | Wat al werkt (klus, dossier, agenda, beschikbaarheid, Planbord, keten) blijft werken; het resultaat voor de gebruiker is hetzelfde |
| De stap | Uitvragen is J16. Het paneel Uitvraag (E14), Bekijk antwoorden (E15) en het paneel Crew aanvragen vervallen. Hun routes sturen door naar het project | Een plek, in het project |
| Een regel | Een shift met een rol en een aantal plekken, of een hele dag met een rol, zoals in P.11 een dagregel zonder shift. Bij U.2 besloten: geen shift van 00:00 tot 23:59. Een leverancier krijgt alleen shiftregels. De uitvraag per periode met Kan ik deels vervalt | Pascal: een dag zonder tijden mag. De klus en het dossier kunnen al met een dag |
| Per persoon | Bij een zzp'er de shifts waarvoor je hem vraagt, standaard waarop hij kan. Bij een leverancier een aantal per regel, ten hoogste 100, en eventueel voorkeursnamen | Een uitvraag die zo volledig is dat Inplannen alleen akkoord is |
| Een zzp'er die ook crew levert | Staat een keer in de lijst, met Zelf en Met crew | Voor de planner is het een persoon |
| Een ja | Is het akkoord van de zzp'er, op zijn eigen voorwaarden: uit Mijn voorwaarden (F6), aan te passen voor deze uitvraag, eerst in te vullen als hij er geen heeft. Met een vaste afspraak die voorwaarden | Pascal: de zzp'er maakt zijn voorwaarden, en geen tweede ronde |
| Hoe lang een ja geldt | Tot en met de dag van het antwoord plus zijn `hold_days` (F5). Zo lang houdt hij die shifts vast, ook voor anderen. Daarna vervalt de ja. De terugkoppeldag is wat het bedrijf vraagt, niet hoe lang de ja geldt. De planner ziet hoeveel dagen hij nog heeft | Pascal: zijn voorwaarden gelden, ook hoe lang hij vasthoudt |
| Een shift die verandert | Na een antwoord en voor akkoord vervalt het antwoord op die shift, en de zzp'er wordt opnieuw gevraagd | Geen akkoord op tijden die niemand zag |
| Ja met andere tijden | Een ja met zijn eigen begin en eind, ten hoogste 24 uur. Na akkoord gelden die tijden alleen voor zijn plek, zoals 3.127 | Zo leest alles wat een ja leest hem mee |
| Akkoord | Vervangen door 3.197: op een plek zetten is voorlopig en verstuurt niets; de klus ontstaat bij Vastleggen. Was: In Inplannen per plek of voor een keuze. Dan ontstaat de klus, meteen geaccepteerd. Wie niet gekozen is: Dit keer niet. Ten hoogste een akkoord per plek: een tweede krijgt Deze plek is al bezet | Een ronde voor beide kanten |
| Namen van een leverancier | Staan na zijn antwoord direct op de plek, zonder akkoord. Het bedrijf kan een naam terugsturen | Wie een aantal vroeg, hoeft niet 30 keer te klikken. Vervangen door 3.136 |
| Crew zichtbaar | Per opdrachtgever zet de leverancier aan of zijn crew zichtbaar is (J10), standaard uit. Uit: aantallen per rol en dag. Aan: ook namen met beschikbaarheid, en een voorkeur aanwijzen. Een zzp'er in zijn crew alleen als hij zelf instemde (J13), standaard uit; iemand in dienst volgt de leverancier. Nooit contactgegevens | Pascal: de leverancier kiest. De vraag aan de jurist staat in ACTIES-PASCAL 8, punt 11 |
| Een uitvraag en projecten | Een uitvraag hoort bij een project. Meer projecten tegelijk (KE-23) vervalt | De antwoorden en het akkoord staan in het project |
| De projectleider | Kan zzp'ers vragen voor zijn eigen project en ziet wat binnenkwam, zonder voorwaarden en prijzen. Geen leveranciers, geen akkoord | Zoals 3.89 en 3.104 |
| De gratis dossiers | Tellen bij het akkoord, want dan ontstaat de klus. Op: akkoord kan niet, met de melding van nu. Een concept en een ja tellen niet | Zoals nu bij versturen |
| Meer ja dan plekken | De vroegste antwoorden staan voorlopig, in de volgorde waarin ze binnenkwamen. De rest staat bij Ook ja, en Kiezen wisselt iemand. Kordis stelt niemand voor | Een volgorde moet er zijn; aankomst is geen oordeel. Vervangen door 3.136 |
| Een voorlopige plek | Telt als Gevraagd, niet als Bezet, tot het akkoord | Bezet is wie komt. Vervangen door 3.136 |
| Akkoord voor een keuze | Lukt een plek niet (vervallen, al bezet), dan gaan de andere toch door, en de melding zegt welke niet | Een fout op een plek houdt de rest niet tegen |
| Dit keer niet | Wie niet gekozen is, krijgt het als de shift vol is, of als de planner het zelf geeft. Zo heet het al in de app | Eén woord in de hele app. Vervangen door 3.136 |
| Een ja die verandert | Wordt een nee een ja, dan telt het vasthouden vanaf die dag. Een ja die blijft, houdt zijn datum | Hij houdt vast vanaf wanneer hij ja zei |
| Voorwaarden bij de eerste ja | Wie nog geen voorwaarden had, bewaart ze ook als eerste set in Mijn voorwaarden. Aan te passen tot het eerste akkoord | Hij hoeft ze maar een keer in te vullen |
| De link van de zzp'er | Werkt tot de laatste shift van de uitvraag voorbij is | Zoals D0 6 |
| Intrekken bij crew | Vervangen door 3.197: intrekken gebeurt alleen in Uitvragen, niet in Inplannen. Was: Plek intrekken blijft in Inplannen, met een nieuwe functie. De hele aanvraag intrekken vervalt: Sluiten in Uitvragen doet dat | Een plek is wat de planner wil terugnemen |
| Alle voorkeuren bevestigen | Iemand in dienst gaat meteen; voor elke zzp'er opent Persoon inhuren na elkaar | Een zzp'er krijgt zijn eigen klus, zoals nu |
| Delen uitzetten | Zichtbaarheid of instemming uitzetten laat een voorkeur in een lopende uitvraag staan. Uit de crew gaan of de relatie beëindigen zet instemming uit | Geen verrassing middenin een uitvraag |
| Een crew-zzp'er terugsturen | De plek is weer open voor de leverancier; de shift blijft op de klus van de zzp'er tot de leverancier hem eraf haalt, zoals bij Bekijk plek | Zijn klus is van de leverancier. Vervangen door 3.136 |
| Waar een crew-zzp'er instemt | In F9, bij de opdrachtgever die leverancier is: het blok In de crew van {orgName}. In U.6 | Een zzp'er ziet zijn leverancier nu alleen daar |
| De mail met antwoorden | Ten hoogste een per dag aan het bedrijf, een bewuste uitzondering op het bundelen per uur (MAILS 0.11). De projectleider alleen voor zijn eigen uitvraag | Antwoorden komen in golven; een per uur is te veel |
| De mails van de uitvraag (U.3) | De zzp'er krijgt een mail per uitvraag met alleen zijn eigen shifts. Een gewijzigde shift noemt de nieuwe tijden, zonder de oude. Een dagregel in een mail is de rol met de dag. Het bedrijf hoort van nieuwe antwoorden hooguit een keer per dag; een antwoord zelf mailt niet | Zo blijft een uitvraag aan veertig mensen rustig voor de planner |
| Sluiten en herinneren (U.3) | Sluiten laat elke ja staan en mailt alleen wie niet antwoordde; Intrekken is er niet voor een uitvraag van het project. Herinneren kan tot de laatste shift, ook aan een leverancier met een open plek, hooguit een keer per dag | Een ja is al het akkoord van de zzp'er (3.135) |
| Een shift weghalen (U.3) | Geeft geen mail Shift gewijzigd: wie op die shift antwoordde, ziet het in zijn uitvraag | De eenvoudigste keuze; de mail over een gewijzigde shift komt alleen uit Shift opslaan |
| De soorten van meldingen (U.3) | Een melding over een uitvraag van het project heet `ask_*` in de app; bij de leverancier `crew_request_name_returned` en `crew_request_closed` | Zo blijven de zinnen van de oude uitvraag staan tot U.8 |
| Het paneel Uitvragen (U.4) | Eén lijst van het hele netwerk, op naam. Een zzp'er die ook crew levert staat er een keer, met Zelf en Met crew. Het filter op rol kijkt naar de rollen van dit project die iemand eerder voor je deed, of waarvoor een leverancier crew heeft. Bij het openen staan de shifts aan waar iemand kan of waarvan we het niet weten; bezet, vastgehouden of al op het project staan uit | De eenvoudigste keuze die bij J16 4.2 past. Kordis stelt niemand voor |
| Vastgehouden (U.4) | Alleen een ja aan een ander bedrijf die nog geldt. Een ja aan jezelf is geen botsing | Zoals 9.1 |
| De projectleider in Uitvragen (U.4) | Hij herinnert, sluit en gooit weg alleen bij een uitvraag die hij zelf maakte (J16 7). Dat geldt nu ook voor herinneren en sluiten in de functies | Zo staat het in J16 7 |
| Hele dag in Uitvragen (U.4) | Nog niet gebouwd. Het paneel vraagt per shift; een rol op een dag zonder shift staat niet bij Open plekken | Te bouwen als Pascal het wil; de database en de mails kennen de dagregel al (DATABASE 16.3) |
| E13 (U.4) | Een uitvraag van een project opent Uitvragen van dat project. De lijst zelf is verder nog die van 2.14 | E13 10, Pascal bekijkt de pagina apart |
| Het oude in Uitvragen (U.4) | De panelen van E14, E15 en Crew aanvragen zijn uit de stap. De bestanden blijven tot U.8. De migratie van U.8 wordt 0108 of hoger | 0104 is van U.4, 0105 van U.5, 0106 van U.6, 0107 van U.7 |
| Het antwoord: geen nieuwe functies (U.5) | D4, F7 en F8 lezen en antwoorden via `get-inquiry-by-token`, `my_inquiry`, `my_inquiries` en `respond-to-inquiry`, niet via `get-ask-by-token` en `answer-ask` uit het plan | Zoals besloten bij U.2: de uitvraag is uitgebreid in plaats van vervangen |
| Waar het antwoord staat (U.5) | In de module `inquiries`, bij de pagina's van de zzp'er: `askAnswer.ts` en `components/askAnswer/`, niet in `asks` | De module die de pagina's en de gegevens van de zzp'er al heeft; zo kennen de twee modules elkaar niet |
| Via de link zonder account (U.5) | Hij ziet alles en kiest al. De voorwaarden en versturen komen na het inloggen in de app. Wat hij koos, blijft staan in deze tab van de browser | D4 4.2; zijn voorwaarden zijn van zijn account |
| Een gewijzigde shift (U.5) | De regel toont de nieuwe tijden en de keuzes weer, zonder Was: de oude tijden worden niet bewaard | De eenvoudigste keuze; bewaren kan later met een kolom |
| De leverancier: geen nieuwe functies om te schrijven (U.6) | Bevestigen is `assign-crew-member` met de voorkeur, Iemand anders opent Wie, zichtbaar en delen gaan via `set-crew-visible` en `set-crew-share`. Migratie 0106 voegt alleen toe wat J10 tot en met J13 en F9 lezen | Zoals bij U.5 |
| Wie teruggestuurd werd (U.6) | De plek onthoudt het crewlid in `returned_crew_member_id`, zodat Wie hem kan markeren. Een tweede keer terugsturen overschrijft hem | De eenvoudigste manier om Teruggestuurd door {orgName} bij de juiste naam te zetten |
| Een voorkeur bevestigen die niet kan (U.6) | Met Bezet of Onbekend opent eerst een venster met die regel; met Kan staat hij er meteen op | J12: bevestigen kan, maar niet zonder de stand te zien |
| Alle voorkeuren bevestigen (U.6) | Na een venster. Per crewlid een keer `assign-crew-member` met al zijn plekken. Een voorkeur die bezet is of niet meer in de crew staat, blijft staan; Onbekend gaat mee. Daarna opent Persoon inhuren voor elke zzp'er, een voor een, met Nog {count} zzp'ers om uit te nodigen. Sluit je het paneel, dan stopt de rij | Kordis houdt niemand tegen, maar zet niemand op een shift waarvan het weet dat hij bezet is |
| Een gesloten uitvraag bij de leverancier (U.6) | Open plekken en voorkeuren zijn niet meer te vullen. Wie er al staat, kan nog vervangen worden of op Niet te leveren | J12: wat je gaf blijft staan; vervangen houdt een plek gevuld die het bedrijf al ziet |
| Waar de schakelaars staan (U.6) | Mijn crew zichtbaar in de rij van een opdrachtgever in J10 (Mijn opdrachtgevers), boven wat hij ziet. In de crew van {orgName} in F9 onder Mijn paspoort delen, boven de afspraken. In J13 per crewlid een regel Delen met opdrachtgevers en een zin op zijn pagina | J10 4, J13 open punt 1 |
| Wie voorlopig staat (U.7) | De eerste ja's in de volgorde van binnenkomen, zoveel als er open plekken zijn. Deze kiezen zet een ander vooraan, alleen op dit scherm tot het akkoord, en staat er alleen als de plek nog open is; er wordt niets opgeslagen en de zzp'ers merken niets. Een voorlopige plek telt als Gevraagd, niet als bezet | J2 3 en 5; Kordis stelt niemand voor |
| Akkoord op een keuze (U.7) | Een aanroep van `assign-inquiry` per zzp'er met al zijn gekozen ja's. Lukt er een niet, dan gaan de andere door; het venster zegt Akkoord op {done} van {total} plekken en per persoon waarom. Een vervallen ja zegt dat zijn shifts weer vrij zijn | Een fout van een persoon houdt de rest niet tegen |
| Een vervallen ja in Inplannen (U.7) | Blijft een week op de plek met Vervallen op {date}, zonder Akkoord. De plek telt dan weer als open | Het akkoord weigert hem toch; zo ziet de planner waarom de plek open is |
| Akkoord op alles (U.7) | In Wat op je wacht per zzp'er een regel met hoeveel plekken op zijn akkoord wachten en Akkoord op alles. Niet in het paneel van een persoon: dat paneel is voor wie al een klus heeft | J2 5 |
| Terugsturen (U.7) | In het menu van een crew-plek met een naam, voor wie crew mag aanvragen. `crew_request_names` geeft daarvoor het nummer van de plek mee | J2 4 |
| De migratie van U.8 | Wordt 0108 of hoger | 0107 is van U.7 |
| Een ja die op zijn datum verviel (U.5) | Leesbaar, zonder keuzes. Het bedrijf kan opnieuw vragen | D4 4.5 |
| De eerste set voorwaarden (U.5) | Hij geeft hem zelf een naam, met het veld van Mijn voorwaarden | `save_own_terms` vraagt een naam |
| De kalender op F8 (U.5) | Op een breed scherm per dag van de uitvraag wat er al staat of Je bent vrij, als een lijst naast de shifts, niet als maand | De eenvoudigste vorm die F8 2 dekt |
| Aanpassen voor deze uitvraag (U.5) | Opent het formulier van een klus (`job`) met de set ingevuld; wat hij wijzigt, gaat mee met zijn ja en verandert Mijn voorwaarden niet | D4 4.3 |
| Het oude | Op 27-12 in het project 0 uitvragen, 1 crewaanvraag en geen klus daaruit. Niet omzetten maar opruimen, in U.8, met een nieuwe telling vooraf en met akkoord van Pascal | Er is niets om te bewaren |

### 3.136 Een uitvraag waar je aan blijft werken, en Inplannen als kiezen uit wie kan (27-12, U.9)

Pascal: na het versturen kon hij in Uitvragen niets meer, en Inplannen was onoverzichtelijk. Uitvragen is iedereen kunnen vragen en een fout kunnen herstellen; bij Inplannen ziet hij iedereen die kan en kiest hij wie erop komt. Wie hij niet kiest, moet hij kunnen laten weten. Het ontwerp staat in `docs/superpowers/specs/2026-12-27-uitvragen-werkbaar-design.md`, de proef in `docs/ontwerp/proef-uitvragen-werkbaar.html`. Deze keuzes vervangen de rijen van 3.135 die dat zeggen.

| Onderwerp | Keuze | Waarom |
|---|---|---|
| Een plek | Is open tot er iemand op staat, ook als hij gevraagd is. Een ja en een naam van een leverancier maken hem niet bezet of gevraagd (0108) | Bezet is wie komt; zo kan een plek opnieuw worden uitgevraagd |
| Kan | Wie ja zei en de namen van een leverancier staan in Inplannen onder Kan bij hun shift en rol, op volgorde van binnenkomst. Niemand staat vanzelf op een plek; Voorlopig, Ook ja, Kiezen en Terugsturen vervallen | Pascal: kunnen is niet ingepland |
| Een naam van een leverancier | Staat pas op een plek na het akkoord van de planner (`choose-crew-name`). De leverancier ziet het in de app, zonder mail | Eén manier van akkoord geven voor iedereen. Een mail per naam is te veel bij dertig namen |
| Kiezen | Ten hoogste zoveel mensen als er open plekken zijn. Daarna kan er geen vakje meer aan | Geen overboeking door een akkoord |
| Akkoord | Laat wie er verder kan staan, ook als de shift daarna vol is. Kordis stuurt niet vanzelf Dit keer niet | Pascal: de planner wil eerst indelen en daarna laten weten. Wie niet gekozen is, kan reserve zijn |
| Laten weten | Bij een shift en rol die vol is, en in Wat op je wacht per dag. Een venster met per persoon een vakje dat aan staat: je zet uit wie je wilt houden | Pascal: afwijzen en het ze laten weten. Uitzetten houdt een reserve |
| Dit keer niet bij een naam | Loopt via Plek intrekken (`withdraw-crew-slot`). Geen eigen functie | Het is hetzelfde voor de leverancier: die plek vult hij niet |
| Een ja die bijna vervalt | Staat in Wat op je wacht van Inplannen als hij binnen zeven dagen vervalt, een regel per zzp'er | Ruim genoeg om te kiezen; twee dagen was krap |
| Kan bij veel mensen | Vanaf tien mensen ingeklapt, met Toon alle {n} onder de lijst | Niets erboven verspringt; past bij 100 man per dag |
| Een verstuurde uitvraag | Mensen erbij vragen, Plekken erbij, per zzp'er Aanpassen, per ontvanger Verwijderen uit de uitvraag, en Bericht en datum wijzigen. Elk via een eigen edge function (U.9c) | Een fout herstellen zonder opnieuw te beginnen |
| Mensen erbij vragen | Alleen zzp'ers. Een leverancier vraag je erbij met een nieuwe uitvraag | Een aanvraag bij een leverancier heeft eigen aantallen per regel |
| Verwijderen bij een leverancier | Zet de hele aanvraag bij hem dicht, ook de plekken met een naam | Zoals Sluiten; een halve aanvraag is onduidelijk voor de leverancier |
| Wie uit een uitvraag is gehaald | Ziet de melding daarover nog, zonder link. Zijn link werkt niet meer | Hij weet wat er gebeurde, en kan niets meer doen |
| Een bericht | In de app ten hoogste 2000 tekens; de database laat 4000 toe | Een bericht is kort; de ruimte in de database is voor later |
| Op een telefoon | Bij een ontvanger valt het label weg, de regel eronder zegt het al. Bij Open plekken staan kan en open onder de plek | Geen label dat breekt, geen tekst die wordt geknepen |
| Twee bouwstenen | Een vakje kan uit staan (`Checkbox disabled`), en een melding kan een ? achter de titel hebben (`InlineNotice help`) | Kleine aanvullingen in core/ui, nodig voor Kan en de regel bovenaan |
| `return-crew-name` | Wordt door de app niet meer gebruikt. Hij gaat weg in U.8, met het andere oude | Weghalen uit het project is lastig terug te draaien; U.8 doet het in een keer met een telling vooraf |

### 3.137 Het oude van de uitvraag weg, eerst in de app (27-12, U.8a)

Sinds U.9 hoort elke uitvraag bij een project, en vraag je uit en plan je in vanuit het project (J16, J02). U.8 haalt het oude weg in vier delen: U.8a de app en de teksten, U.8b de edge functions, U.8c de migratie, U.8d de e2e-tests en de documenten. Pascal gaf akkoord op U.8a op 27-12, met de vraag de opmaak van Inplannen gelijk te trekken met de proef (`docs/ontwerp/proef-uitvragen-werkbaar.html`).

| Onderwerp | Keuze | Waarom |
|---|---|---|
| E14 en E15 | Weg, met hun onderdelen in `src/modules/inquiries/components`, `CrewRequestPanel` en `CrewNames` | Uitvragen en Wat er binnenkwam in het project doen dit nu |
| De adressen `/uitvragen/nieuw`, `/uitvragen/:id/bewerken` en `/uitvragen/:id` | Blijven, en sturen door: met een project naar Uitvragen van dat project bij die uitvraag (`?uitvraag=`), anders naar Uitvragen (E13) | Ze zijn gemaild en staan in meldingen; een route van een linkpagina verandert nooit |
| E13 | Geen eigen knop. Een uitvraag met een project heeft Naar Uitvragen; leeg wijst naar je projecten, of eerst naar je netwerk als dat leeg is | Zoals E13 zegt: een nieuwe uitvraag begin je in het project |
| Leeg netwerk op E13 | Telt de actieve relaties van het bedrijf in `connections` | De oude telling kwam uit de context van E14, die weg is |
| F7 | Alleen de nieuwe uitvraag, met de tabs en standen van askAnswer | Een uitvraag zonder project bestaat na U.8c niet meer |
| De knop + | Alleen Project aanmaken | Uitvraag maken opende E14 |
| Wie kies je in Inhuur | Twee tabs, eigen mensen en netwerk; Uitvragen en Crew aanvragen zijn weg uit het paneel | Dat doe je nu in de stap Uitvragen |
| De teksten | 261 sleutels weg uit de TEKSTEN-documenten en de app: de namespaces `inquiry`, `answer` en `myInquiries`, de oude `team.ask`, `team.waiting`, `team.who` en `team.crew`, en zeven van `inquiries`. Een tabel die leeg werd, zegt dat hij vervallen is | Een sleutel die niemand gebruikt, is een tekst die niemand nakijkt |
| Sleutels die niet bij de uitvraag horen | Blijven, ook als geen code ze leest (zoals `team.overview` en `crewRequests.who`) | Buiten U.8; opruimen is een eigen stap |
| De meldingen van de oude uitvraag | Blijven tot U.8b | Ze horen bij de functies die ze maken |
| Inplannen, de opmaak | Met mensen onder Kan heeft een open plek geen vakje en geen ⋯, alleen hoeveel er open zijn en dat je hieronder kiest. De inhoud van een dag begint onder het pijltje. Een gezicht op een plek is 28px. De knoppen ⋯ hebben een rand. De voorwaarden onder Kan staan op een regel (`TermsSummary density="line"`) | Zoals de proef: een soort vak per plek, en niets dat breekt of verspringt |
| Kiezen in Wie kan er nog | Toont meteen dat het bezig is, en de andere knoppen staan uit tot het klaar is, zoals in het paneel Wie het doet | Op 27-12 duurde Kiezen bij een drukke database lang zonder teken, en kwam het zes keer binnen |
| Verversen na een wijziging in Inplannen | Eerst de planning, zodat je de persoon meteen op zijn plek ziet; de andere lijsten daarna tegelijk, zonder erop te wachten | Een voor een duurde lang en gaf de database veel tegelijk te doen |
| Het getal bij Uitvragen | Telt de regels van Wat op je wacht, ook een plek die een leverancier niet kan leveren en een ja die bijna vervalt. J16 zegt het zo | Het document noemde er drie van de vijf |

### 3.138 Geen getal bij een stap, de opdrachtbevestiging uit een uitvraag, en sneller kiezen (27-12)

Pascal nam op 27-12 het project door: de getallen bij de stappen mochten weg, een dossier uit een uitvraag kon niet worden getekend, en kiezen moest sneller over meer dagen.

| Onderwerp | Keuze | Waarom |
|---|---|---|
| Het getal bij een stap | Weg, bij alle stappen van het project. Wat op je wacht staat bovenaan in de stap zelf; op Projecten (E2) blijft Wat aandacht vraagt | Pascal: dit kan weg, bij alle tabs |
| De opdrachtbevestiging bij een klus uit een uitvraag | Het veld `uitvraag.datum` (sjabloon 2027.1.1) krijgt de dag waarop de uitvraag uitging. Een veld dat ontbreekt, schrijft `lock-dossier` nu als melding in het logboek, zonder de inhoud van het dossier | Het veld werd nooit gevuld: het dossier werd vastgelegd, de bevestiging kwam er niet, en niemand kon tekenen |
| Terug op de rol (E11) | Terug naar Opzet staat boven de rol, als de terugkoppeling van een pagina | E11 2 noemde hem al; hij ontbrak |
| Open plekken in Uitvragen | Bovenaan Alles selecteren. Elke dag klapt in en uit met het pijltje; dicht staat erachter hoeveel plekken en hoeveel open. Tot vijf dagen staan ze eerst open, daarboven dicht | Bij een project van twee weken is de lijst anders te lang |
| Wie kan er nog | Per rol met meer open dagen ook Alle {aantal} open dagen. Wie daar staat, kan op al die dagen (`team_availability`), en Kiezen zet hem op elke dag | Iemand voor tien dagen hoefde je anders tien keer te kiezen |
| Kan | Vink je iemand aan, dan staat eronder Ook op de {aantal} andere shifts waar {naam} kan. Een klik vinkt hem daar ook aan, zolang er een plek open is. Daarna geef je een keer akkoord | Zelfde reden; het blijft een keuze die je ziet voordat je akkoord geeft |

### 3.139 Bevestigd na tekenen, en zelf een vervanger voordragen (27-12, R.1)

Pascal: de volgorde is project aanmaken, uitvragen, inplannen, dossier maken, tekenen, de andere partij tekent, en dan staat het project voor die partij vast. Daarna kan hij nog afmelden, zelf een vervanger voordragen, of de planner kiest er een. Besloten op 27-12: bevestigd na tekenen, vanzelf bij de handtekening (A), voordragen hoort bij afmelden en zijn plek komt meteen vrij (A), ook nieuwe mensen. Het ontwerp staat in `docs/superpowers/specs/2026-12-27-bevestigen-na-tekenen-design.md`, het plan in `docs/superpowers/plans/2026-12-27-bevestigen-na-tekenen.md`. R.1 is de database (migratie 0109, DATABASE 16.10).

| Onderwerp | Keuze | Waarom |
|---|---|---|
| Wanneer een zzp'er vast is | *Vervangen door 3.199 (O.51):* als de planner hem vastlegt. Het dossier en de handtekening lopen ernaast | Besluit 9: bevestigen los van het dossier |
| Wie al bevestigd was | Blijft bevestigd | Niets terugdraaien wat een zzp'er al als vast heeft gehoord |
| Een ingetrokken bevestiging | Vastleggen maakt een nieuwe, met een nieuwe link | Anders blijft hij voor altijd wachten |
| Een verlopen link | Herinneren geeft een nieuwe termijn | Zelfde reden |
| Afmelden na tekenen | Het dossier blijft vastgelegd en de bevestiging getekend; niets wordt ingetrokken | Ze leggen vast hoe het was afgesproken |
| Een voorstel | Naam en e-mail, geen vrij veld en geen lijst van het netwerk van het bedrijf | Afmelden bewaart geen reden (3.90), en een zzp'er ziet nooit wie er nog meer voor een bedrijf werkt |
| Wat geweigerd wordt | Zijn eigen adres, en het adres van wie al op die shifts staat | Dat is geen vervanger |
| Wie beslist | Eigenaar en planner; bij wie door een zzp'er is meegenomen, de zzp'er boven hem | Die huurt hem in (D02) |
| Wie het leest | Wie het project plant, ook de projectleider; de zzp'er alleen zijn eigen, zonder of het netwerk de vervanger kent | De projectleider hoort de afmelding nu ook |
| De melding | Met een voorstel `replacement_proposed` in plaats van `shift_signed_off`; Dit keer niet geeft `replacement_declined`. Beide in de groep Planning | Een melding, niet twee, voor dezelfde afmelding |
| Een voorstel waarvan de shifts begonnen zijn | Vervalt, bij Uitnodigen en vanzelf via `send-reminders` | Er valt niets meer te vervangen |

### 3.140 De schermen van de zzp'er in het nieuwe ontwerp (27-12, D.8)

Pascal: vervang de huidige schermen door het nieuwe ontwerp, naar de proeven `docs/ontwerp/proef-dossier-zzp.html` en `proef-dossier-zzp-desktop.html`.

| Onderwerp | Keuze | Waarom |
|---|---|---|
| De kop | `InviteHead` in `core/patterns/detail`: het verloop met van wie, een titel, een regel eronder en tot drie korte chips. Op de uitnodiging (D2), de klus (F4), het dossier van de zzp'er (E8) en tekenen (D3) | DESIGN 2: het verloop is voor de kop van een uitnodiging, een keer per scherm, met korte witte tekst |
| Wat de titel is | D2 en D3: de zin van de uitnodiging of het verzoek, als h1. F4: de rol, onder de titel van de pagina. E8: Het dossier | De h1 van een linkpagina blijft de zin die zegt wie wat vraagt |
| De indeling | Twee kolommen (`DetailLayout wide`): links de klus of het document, rechts wat hij moet doen. Op F4 staat dat op een telefoon bovenaan, op D2 onder de klus, want hij vinkt eerst zijn shifts aan | Zo in de proef |
| Een linkpagina | `LinkPageFrame wide`: 1040 pixels en zonder de kaart eromheen, alleen als de link open is. Verlopen, gebruikt en de andere standen houden de smalle kaart | Een kop en twee kolommen passen niet in 640 pixels |
| De blokken van de klus | Elk blok een kaart met een kleine titel (`modules/jobs/components/block.ts`). De knoppen om te antwoorden krijgen hun kaart van de pagina | Hetzelfde als de bedrijfskant |
| Wie er tekent | De stand onder de naam in plaats van in een eigen kolom | Past in de smalle kolom rechts |
| De titel van de klus (F4) | De kop is de h1, met het bedrijf en het project in de bovenste regel. `PageShell` krijgt `titleInBody`: geen titel en geen plaatshouder | Pascal: de klus moet op de proef lijken, en die heeft geen tweede titel |
| De blokken van de klus | Je shifts met hun aantal en per shift de stand als pill rechts; Het dossier met zijn stand naast de titel; Wat er nog nodig is als genummerde stappen met 2 van de 4, waarbij het account altijd klaar is; De klus noemt alleen wat de kop niet zegt (plaats, land, contactpersoon, op locatie met een avatar); geen kaart in een kaart; alle titels even groot, ook de chat | Zo in de proef |
| Losse knoppen op de klus | Andere dagen of tijden voorstellen staat onderaan de kaart van Je shifts (D2 en F4, `JobShiftTimes inCard`); Afmelden en Ik kan toch niet staan samen in een kaart rechts | Geen knop meer zonder kaart, zoals in de proef |
| Waar de afspraken vandaan komen | Een pill naast De afspraken: Vaste afspraak als ze uit een vaste afspraak komen, anders Voor deze klus. De tarieven, toeslagen en reiskosten staan er al als rijen onder de prijs (`TermsSummary`) | Zo in de proef. De grote prijs blijft, zoals COMPONENTS 4.5 zegt |
| Het dossier (E8) voor het bedrijf | Dezelfde kop als voor de zzp'er: het project bovenaan, de persoon als titel, de rol en de dagen eronder, de stand als chip. De melding (zoals Je leest hier hetzelfde als) staat onder de kop. De negen gezichtspunten met hun aantal | Pascal: het dossier moet op de proef lijken, voor iedereen die het leest |
| De terug-link en de knoppen | Met `titleInBody` staan de terug-link en de knoppen (Meer, Vastleggen, Exporteren) op één regel boven de kop | Geen lege regel met alleen knoppen |
| Klussen | De lijst in een kaart, zoals Projecten | Hetzelfde als de bedrijfskant |
| Paspoort en Agenda | Ongewijzigd: die hadden de kaarten en de kalender van D.6 al | |
| Accepteren zonder account | Blijft zoals het is: de knop Account maken als zzp'er gaat naar het formulier (C3) en daarna terug. Het account op de pagina zelf, zoals in de proef en D02 3, vraagt de gegevens van zijn onderneming en hoort bij D.10 | Het is een andere flow, geen ontwerp |

### 3.141 Project verwijderen, voor de pilot (27-12)

Pascal: voor nu een optie om een project met alles te verwijderen; die zet hij uit voor de eerste betaalde klant.

| Onderwerp | Keuze | Waarom |
|---|---|---|
| Aan of uit | De instelling `project_delete_enabled` in T9, groep Pilot, met een schakelaar. Uit: de knop verdwijnt en de database weigert | Pascal zet hem zelf uit, zonder bouwen, en hij kan terug |
| Wie | Eigenaar en planner, niet de projectleider | Zoals Historie; verwijderen is zwaarder dan archiveren |
| Wat weggaat | Alles wat aan het project hangt: klussen ook in de keten, dossiers ook vastgelegde, documenten met handtekeningen en hun pdf's, shifts, uitvragen, crewaanvragen, chats, berichten, meldingen en links. Blijft: accounts, bedrijven, netwerk, vaste afspraken, paspoorten, logboeken | Pascal: project en alles |
| Bevestigen | Een venster met wat er weggaat, de waarschuwing dat de anderen hun dossier en handtekening ook kwijt zijn, en de naam van het project typen | Het kan niet terug |
| Mail | Geen. Een oude link geeft niet gevonden | Het is voor proefprojecten |
| Een klus die loopt | Gaat ook weg, zonder eerst te annuleren | Pascal: alles |
| Het log | Een regel in `audit_log` met wie, de naam en de dagen | Wat er gebeurde blijft na te gaan |
| Functie | `delete-project`, met de sessie, 30 per uur | Ook de bestanden in de opslag gaan weg |
| De zegels | Tijdens het verwijderen staan alleen de triggers van de geraakte tabellen uit, niet de vreemde sleutels (0112). `session_replication_role` mag niet in het project | Zo weigert de database niets wat aan het project hangt, en blijft niets naar iets wijzen dat weg is |

### 3.142 Eén uitvraag per project (28-12)

Pascal: geen dubbele uitvragen. In Test 001 stond Alexandra Vlad twee keer in een open uitvraag voor dezelfde dagen, omdat Versturen altijd een nieuwe uitvraag maakte.

| Onderwerp | Keuze | Waarom |
|---|---|---|
| Hoeveel | Een open uitvraag per project. Versturen met een open uitvraag vult hem aan; na Sluiten begint een nieuwe | Pascal: een per project |
| Waar | In de database, in een keer (`send_or_merge_inquiry_as`). `send_project_inquiry_as` bleef zoals hij was | Niets half verstuurd, en de bestaande controles blijven gelden |
| Wie al gevraagd is | Alleen de shifts die nieuw voor hem zijn, met mail.ask.changed; geen tweede link; zijn antwoorden blijven | Zoals Plekken erbij |
| Een regel die er al is | Het hoogste aantal van de twee | Een plek gaat niet verloren |
| Een leverancier | De plekken in zijn open aanvraag in deze uitvraag (mail.crew.requestMore), anders een nieuwe aanvraag erin | Zoals Plekken bijvragen |
| Bericht en dag | Die van de open uitvraag; het venster toont ze dan niet en zegt Dit komt bij de uitvraag van {datum} | Je wijzigt ze met Bericht en datum wijzigen |
| Test 001 | De tweede uitvraag weggehaald; Alexandra staat een keer voor alle 14 dagen | Pascal: samenvoegen; er was nog geen antwoord |

### 3.143 Een vaste afspraak per rol, en andere voorwaarden bij een antwoord (28-12)

Pascal: een zzp'er met een vaste afspraak voor podiumbouw werd uitgevraagd voor heftruckwerk, en kon bij zijn antwoord alleen de afspraak voor podiumbouw kiezen. Zijn keuze: allebei, een afspraak per rol en toch andere voorwaarden kunnen geven.

| Onderwerp | Keuze | Waarom |
|---|---|---|
| Waarvoor | Een vaste afspraak geldt voor de werkrollen die het bedrijf kiest. Niets gekozen is alle rollen | Bestaande afspraken blijven gelden zoals ze waren |
| Wie kiest | Alleen het bedrijf, uit zijn eigen rollen. De zzp'er ziet bij de afspraak Voor {rollen} of Voor alle rollen | De rollen zijn van het bedrijf (DOSSIER 6) |
| Een tegenvoorstel | Zonder rollen houdt hij ze; een nieuwe versie neemt die van de vorige over | Een tegenvoorstel van de zzp'er gaat over de voorwaarden |
| Een afspraak voor een andere rol | Telt niet: bij Persoon inhuren, de uitvraag, het antwoord en de klus is het alsof er geen afspraak is | Pascal: per rol |
| Een klus met meer rollen | De afspraak moet ze allemaal dekken | Een klus heeft een stel voorwaarden |
| Bij het antwoord | Met een afspraak voor de rol kiest de zzp'er De vaste afspraak (staat gekozen) of Andere voorwaarden voor deze uitvraag. Die gelden alleen voor deze uitvraag; de afspraak verandert niet | Pascal: allebei |
| Inplannen | Bij een ja met eigen voorwaarden terwijl er een afspraak voor de rol is: Andere voorwaarden dan de vaste afspraak | De planner ziet het voor hij akkoord geeft |
| Het document van de afspraak | Noemt de rollen nog niet; dat vraagt een nieuwe versie van het sjabloon in `docs/sjablonen/` | Een sjabloon verandert niet zonder Pascal |

### 3.144 Minder ruis in Uitvragen en Inplannen, en een certificaat houdt niets tegen (28-12)

Pascal liep een project opnieuw door en wees drie dingen aan.

| Onderwerp | Keuze | Waarom |
|---|---|---|
| Een lege uitvraag | Iedereen eruit gehaald en geen crewaanvraag die loopt: niet in Wat er binnenkwam, niet in het getal, en Versturen begint een nieuwe | Pascal: als er niks meer is, hoeft het er niet te staan |
| Wie zegt dat hij leeg is | De database (`empty` in `project_asks`) | Een projectleider ziet de leveranciers niet en zou een uitvraag aan alleen leveranciers voor leeg houden |
| Kan zonder ja | Alleen vervallen antwoorden: Kan staat er niet. Naast een ja die geldt, staan ze er nog een week | Pascal: onnodige ruis |
| Een ontbrekend certificaat | Houdt bij het bedrijf het dossier niet tegen: de stand gaat door naar Dossier afronden, met het ontbrekende certificaat eronder. Bij de zzp'er blijft het zijn handeling. Een ongeldige intake houdt het wel tegen | Pascal: wachten op een certificaat mag de planning en het dossier niet tegenhouden. De database hield het al niet tegen |

### 3.145 Agenda's koppelen met Google en Outlook, twee kanten op (28-12)

Pascal zag Agenda koppelen in de proef van Instellingen en wil dat je Google en Outlook koppelt, dat het twee kanten op werkt, en dat je kiest welke agenda's meetellen (Privé, Werk, Vakantie). Dit vervangt de keuze in 3.89 dat er geen koppeling komt. Uitgewerkt in H6 11.

| Onderwerp | Keuze | Waarom |
|---|---|---|
| Hoe je koppelt | Inloggen bij Google of Microsoft (OAuth), per account een kaart. iCloud en andere blijven een adres per agenda (3.124) | iCloud heeft geen koppeling; de adressen werken al |
| Van je agenda naar Kordis | De bezette tijden van de agenda's die aan staan, zoals 3.124. Een nieuwe agenda in het account staat uit | Pascal: kunnen kiezen welke agenda's meetellen |
| Een afspraak die je zelf in je agenda zet | Maakt je in Kordis bezet op die tijd; het wordt geen klus | Pascal: wat je handmatig in je agenda zet, moet in Kordis komen. Een klus hoort bij een bedrijf met afspraken en een dossier, dus Kordis kan er geen klus van maken. Keuze van Claude; Pascal kan het omdraaien |
| Van Kordis naar je agenda | Een geaccepteerde klus per shift in de agenda die je koos, met de inhoud van de agendalink. Mee veranderen en weghalen | Pascal: klus accepteren in Kordis moet in de agenda komen |
| In welke agenda | Je kiest; standaard een nieuwe agenda Kordis | Kordis schrijft nooit in een bestaande agenda zonder dat je het koos |
| Ontkoppelen | Kordis haalt zijn eigen afspraken weg en de bezette tijden van dat account | Niets blijft achter wat de gebruiker niet meer wil |
| Ophalen | Elk half uur, zoals 3.124, en meteen na koppelen of Nu bijwerken. Meldingen van Google en Microsoft bij een wijziging kunnen later | De eenvoudigste die past; de functie van 3.124 doet het al |
| De sleutel | Versleuteld, zoals het adres in 3.124. Nooit in de browser | Wie de sleutel heeft, leest de agenda |
| Wat nodig is | Een eigen domein met de privacyverklaring; bij Google een project met een gekeurd toestemmingsscherm (tot dan hooguit 100 testers die Pascal toevoegt); bij Microsoft een app met een geverifieerde uitgever. ACTIES-PASCAL 5b | De koppelingen werken pas als dit staat |
| Wanneer | Stap P.17b in het BOUWPLAN, na het domein | Zonder domein en keuring werkt het alleen voor testers |


### 3.146 De stijl van de proef in de app (29-12, O.1)

Pascal koos de proef in `docs/ontwerp/proef` als het beeld van Kordis: de site wordt versie E (`proef/bezoeker/home-E.html`), en elke andere bestaande pagina komt in die stijl. Voor het bedrijf, de zzp'er, de crew-leverancier en crew en personeel staat alles in de proef. De ombouw staat in `docs/claude/KORDIS-OMBOUWPLAN.md`, de stappen O.1 tot en met O.95 in BOUWPLAN fase O. Dit vervangt de stijl van DESIGN v2 (3.112, 3.113, 3.119): geen roze, blauw en lila meer, geen verloop.

| Onderwerp | Keuze | Waarom |
|---|---|---|
| Het voorbeeld | De proef, ook bij twijfel, behalve waar het OMBOUWPLAN een tegenspraak met een voorstel noemt. Datums in de proef zijn voorbeelden | Pascal |
| Kleur en letter | Warm papier, witte kaarten met een dunne lijn, paars als enige merkkleur, Public Sans. De tabel van tokens staat in OMBOUWPLAN Deel A, de namen in `src/index.css` blijven | Besluit 1 van de ombouw |
| Stepper | Een stepper die direct opslaat, meldt zijn waarde 400 ms na de laatste klik (`commitPause` in `NumberInput.tsx`): een reeks klikken is een wijziging en een aanroep (O.7, 29-12) | Claude, de eenvoudigste keuze |
| Venster | In het midden op elke breedte, breedtes 460, 500 (standaard), 540 en 820, zonder kruisje. Het paneel aan de zijkant (480 en 720) blijft met zijn kruisje tot SidePanel weggaat in fase 6: Deel A van het OMBOUWPLAN zegt dat, de rij van O.10 zei dat het vervalt; Deel A geldt, want SidePanel gebruikt het nog op 7 plekken. Vijf vensters zonder eigen knop om te sluiten kregen een voet met Sluiten of Annuleren (O.10, 29-12) | Claude Code, eenvoudigste keuze die bij het plan past |
| Melding en balk | De melding is een donker vlak in het midden, boven de vaste balk via `--sticky-bar-h`. StickyActionBar heeft de vorm van E; PageShell toont hem tot O.40 alleen op een telefoon, zodat de primaire actie op een laptop niet twee keer staat. `--text-on-dark-link` is in donker #4a3fd0, omdat het vlak van de melding daar licht is (O.10, 29-12) | Claude Code |
| Ja of Nee | Het OMBOUWPLAN gaf ShiftAnswer de vorm van `.yn`, omdat de uitvraag via de link hem zou gebruiken. ShiftAnswer is de lijst met vinkjes van een klus; de uitvraag kiest per shift met eigen knoppen in `modules/inquiries`. Daarom is `.yn` een nieuwe bouwsteen `YesNo` in core/ui, gebruikt in `AnswerShiftLine`, en houdt ShiftAnswer zijn vinkjes in rijen van E. HelpLink en learnIndex blijven voor Leren op de site; HelpTip met het lege `helpIndex.ts` staat ernaast (O.11, 29-12) | Claude Code, akkoord Pascal 29-12 |
| De blokken van de site | De opbouwen van E (intro, intro-split, head, two, roles, board, end) staan in O.12 naast de oude. Het OMBOUWPLAN liet de oude in O.12 weggaan, maar de pagina's van de site gebruiken ze nog ongeveer 60 keer en gaan pas in O.16 tot en met O.28 naar E. Elke paginastap stapt over; in O.28 gingen de oude opbouwen en de oude koppen in `heading.ts` weg (3.163). De nieuwe opbouwen hebben de breedte van E (`siteWrap`, 1200); de kop en de voet volgen in O.13 (O.12, 29-12) | Claude Code, akkoord Pascal 29-12 |
| De kop van de site | B.4 zei zowel geen schakelaar in de kop als ThemeSwitch blijft (B.2). B.2 is het besluit van Pascal van 29-12 (donker houden), dus de schakelaar staat naast Inloggen, en in het blad Menu als de kop vouwt. De ankers van Home (`/#hoe`, `/#planbord`, `/#dossier`, `/#pilot`) bestaan pas vanaf O.16 en O.17; tot dan opent zo'n link Home bovenaan. De link De pilot heet na de pilot Aan de slag (`site.footer.pilot.open`), het anker blijft (O.13, 29-12) | Claude Code, akkoord Pascal 29-12 |
| Donker | Blijft. De donkere waarden van E ontwerpen we zelf in O.4: E omgedraaid, warm bijna zwart papier, kaarten een tint lichter met een lijn, paars een stap lichter. De schakelaar, Licht of Donker in het accountmenu en Weergave in H1 blijven. Sinds O.4 (29-12) staan de waarden in `src/index.css` en OMBOUWPLAN Deel A: grond #141311, zijbalk #191815, kaart #1d1b18 met lijn #33302a, tekst #f2efe8, paars #a49bff met donkere tekst erop, rood #f0909e. Proef: `docs/ontwerp/proef/donker.html` | Pascal: donker houden (29-12). De proef heeft alleen licht |
| Werkwijze | Elk scherm met de skill design-taste-frontend (taste-skill). Bij twijfel over een keuze die de proef niet laat zien: Mobbin, een idee en geen look, en het voorbeeld komt bij het besluit | Pascal |
| Publieke pagina's | Daarnaast de SEO-skill (marketing:seo-audit) op elke geïndexeerde pagina, voordat hij af is. Linkpagina's en de app blijven `noindex` | Pascal |
| Nakijken | Naast de proefpagina op 375, 960 en 1440, in licht en donker. Geen pill die breekt, geen overlap, geen verspringen bij een keuzelijst. Het Startpunt van het bedrijf is de maat voor rust | Pascal |
| De keuzelijst | Een knop met een menu, geen native select. Het patroon combobox met listbox: de focus blijft op de knop, de actieve optie via aria-activedescendant. Een verborgen input houdt de waarde voor een formulier. Op een telefoon hetzelfde menu, binnen het scherm. Gebouwd in O.8, 29-12 | Zoals de proef en COMPONENTS 2 |
| Zoeken met ⌘K | Komt er niet | De proef heeft het niet |
| Afmelden | Kan altijd, ook via de link zonder account | Besluit 8 van de ombouw |
| De stand van een project | Zetten Eigenaar en Planner, dezelfde die het project mogen bewerken. Geen melding, wel in de historie | De eenvoudigste die past. Keuze van Claude |
| Nummers | Besluiten uit de ombouw nummeren door vanaf 3.146; geen eigen nummers | Eén reeks |

### 3.147 De regel van rood (29-12, O.1)

Het meeste is papier, wit en grijs. Paars is voor wat je kunt doen, wat gekozen is en wat dringt. Groen en oranje alleen bij de uitkomst van een dossier. Rood alleen in drie gevallen:

1. Een termijn of datum die voorbij is (te laat).
2. Een handeling die je niet terug kunt draaien, in een venster of een menu (de knop `danger`).
3. De uitkomst twijfel.

Niet rood: iets wat dichtbij is, zoals een eerste shift binnen 14 dagen (dat is `--text-primary` of paars); Bezet in je agenda of bij de beschikbaarheid per shift (donkergrijs); Twee keer ingepland op het Planbord (donkergrijs omlijnd, met het woord). Er is één rood, dat van `proef/app-E.css`. Een stap die rood toont, noemt welk van de drie gevallen het is. Keuze van Claude bij de ombouw; Pascal kan hem omdraaien.

### 3.148 Wat de site belooft, en het menu Functies (29-12, O.18)

**De lijst van beweringen.** Elke bewering op de site is waar in de app van die dag (OMBOUWPLAN B.13). Wat nog niet gebouwd is, staat nergens op de site; de tekst komt erbij in de stap die het bouwt. De test van Functies controleert dat er geen woord van zo'n onderdeel op de pagina staat.

| Bewering | Op de site | Staat er nu | Stap die het waarmaakt |
|---|---|---|---|
| Planning is Beschikbaar in de pilot | Functies, Planning, het menu Functies | ja | gebouwd (P, U en R) |
| Een uitvraag per project, ja per shift, en tot wanneer een ja geldt | Functies (De uitvraag), Home | ja | gebouwd (U.2 tot en met U.9, 0113) |
| Afmelden met een vervanger | Functies (Vervanging), Home (Iemand ziek?) | ja | gebouwd (R.1 tot en met R.4) |
| De vaste afspraak per rol | Functies (Kennismaken en de vaste afspraak) | ja | gebouwd (0114) |
| Wat in je eigen agenda bezet is, telt als niet beschikbaar | Functies (De eigen agenda) | ja, alleen dat | gebouwd (P.17, het agenda-adres) |
| Akkoord en tekenen in een knop, Vastleggen en laten tekenen in een knop | nergens | nee | Deel C |
| Kosten met een raming | nergens | nee | O.54 |
| Help met de kennisbank en de ? | nergens | nee | O.66 |
| Je klus gaat door, ook als het dossier nog niet rond is | nergens (niet op Voor zzp'ers) | nee | Deel C (0109 vervangen, B.27) |
| De beschermtermijn in de vaste afspraak met een crew-leverancier | nergens (niet op Met een eigen ploeg) | nee | O.85, na de jurist (ACTIES-PASCAL 5c) |
| Een aanvraag doorvragen aan je crew, en je crew zegt ja of nee | Met een eigen ploeg (Een aanvraag van Dijkman), op 30-12 op verzoek van Pascal | nee | O.83. Pascal bepaalt zelf wanneer de site vindbaar wordt; tot dan staan zoekmachines dicht |
| Ik kom erop terug | nergens | nee | O.69 |
| Een vraag om te wisselen | nergens | nee | O.72 |
| Agenda's van Google en Outlook, twee kanten op | nergens | nee | O.74 tot en met O.76 |

**Het menu Functies.** Dit vervangt de regel Het menu van Functies bij 3.21. Functies in de kop is een klein blad zoals Voor wie: Alle functies, en daarna elke module met een eigen pagina (nu Mensen en dossiers en Planning), zonder regel eronder (B.4). De lijst komt uit `site/modules.ts`, dus een module die een pagina krijgt, staat er vanzelf in. Op een telefoon zijn het links onder het kopje Functies in het blad Menu. Een losse functie krijgt geen eigen pagina: zij staat als anker op de pagina van haar module.

**Functies (A2).** Een opening `intro-split` met de vier standen eronder, dan een tijdlijn met lijnen voor alle acht modules (`Timeline` als roadmap): bij wat er is de functies als lijst met een lijn ertussen, elk een link naar haar anker; bij wat later komt alleen de namen, rustiger, en op een telefoon ingeklapt achter Toon de functies. Geen voorbeeld uit de app op Functies: die staan op Home en op de pagina's van de modules.

### 3.150 Home F: vastzetten alleen als het past, en geen verzonnen uitspraak (29-12, O.17b)

- **Een verhaal dat met het scrollen meeloopt** (het dossier en de rollen op Home) zet zich alleen vast als de inhoud in het scherm past, gemeten terwijl het meeloopt (`useScrollStory` in `src/site/blocks/play.ts`, sinds O.19). Past het niet, dan staat het als een gewoon blok onder elkaar. Een andere schermmaat probeert het opnieuw. Waarom: een vastgezet blok dat groter is dan het scherm laat een deel nooit zien.
- **De uitspraak van een pilotbedrijf** staat in `fixtures.ts` als `quote` en is leeg. Zolang hij leeg is, toont Home niets op die plek. Pascal vult hem in zodra hij een echte uitspraak heeft, met toestemming. Waarom: Kordis verzint geen uitspraak.
- **Het voorbeeld Iemand ziek** is een gewoon onderdeel met knoppen, niet in `SiteWindow`: dat venster is voor een schermlezer verborgen, en dit voorbeeld moet je met het toetsenbord kunnen doorklikken.



### 3.151 Mensen en dossiers in vier hoofdstukken (29-12, O.19)

- **Vier hoofdstukken** (Voordat de klus begint, Mensen vinden, Het dossier, Wat erbij hoort) met de twaalf onderdelen erin, in `pages/core/parts.ts`. De ankers blijven dezelfde. De inhoudsopgave toont de hoofdstukken met hun onderdelen. Waarom: twaalf onderdelen achter elkaar lezen als een lijst; in hoofdstukken lezen ze als het verloop van een klus.
- **Geen schetsen meer op deze pagina.** Elk onderdeel heeft een venster met de bouwstenen van de app, allemaal in hetzelfde project Festival Zuid (`pages/core/fixtures.ts`). Geen bedragen in de nieuwe vensters.
- **Gedeelde bouwstenen naar `src/site/blocks/`**: `ScrollStory`, `play.ts`, `storyMotion.ts` en `VowBand` (met `title` en `body` als props). Home en Mensen en dossiers gebruiken ze allebei. `ProblemFacts` verhuist naar `pages/core/`. `AppExample` krijgt een eigen titel voor de balk, `FeaturePart` kan zonder nummer en met een h3.
- **De inhoudsopgave** licht het laatste onderdeel boven het midden van het scherm op als er geen in het midden staat (`useCurrentAnchor`). Waarom: na een sprong naar een anker of tussen twee onderdelen bleef het vorige oplichten.


### 3.152 Functies als verhaal: wat er is groot, wat komt op de tijdlijn (29-12, na O.19)

- **De opening** heeft een kaart met alle acht modules (`pages/features/ModuleMap.tsx`). Wat er is, vult zich; wat later komt, staat gestippeld en zonder stand-label, zodat het niet leest als iets wat je vandaag gebruikt.
- **Wat er is, staat groot** in een eigen blok per module (`pages/features/ModuleNow.tsx`) met een venster uit de app: het venster van de opening van Mensen en dossiers, en Inplannen van Home voor Planning. Het anker van de module (`mensen-en-dossiers`, `planning`) blijft hetzelfde.
- **De tijdlijn toont alleen wat er nog niet is.** Een lijn loopt met het scrollen mee en zet de punten aan die hij bereikt (`Timeline`, variant roadmap). Grijs en niet paars: het is waar je leest, niet hoe ver de bouw is. Met minder beweging is de lijn helemaal getekend.


### 3.153 Planning in vier hoofdstukken, met vensters uit de app (30-12, O.20)

- **Dezelfde opbouw als Mensen en dossiers**, op verzoek van Pascal: opening, drie feiten (`ProblemFacts` krijgt de sleutels mee), een scène die meeloopt (`pages/planning/AskScene.tsx`, op de plek van `OnceScene`), de hoofdstukken, `VowBand`, de grens en `PilotEnd` zonder extra's. Waarom: twee modulepagina's die anders lopen, lezen als twee producten.
- **Dezelfde vorm als Mensen en dossiers.** De hoofdstukken met de inhoudsopgave zijn een gedeelde bouwsteen geworden, `site/blocks/Chapters.tsx`; `CoreChapters` gebruikt hem ook. Planning heeft vier hoofdstukken: Het project opzetten, Mensen inplannen, Tijdens de klus, Na afloop. De ankers blijven; hun volgorde op de pagina volgt de hoofdstukken.
- **Geen schetsen meer.** `PlanningSketch.tsx` en `PlanningSketches.tsx` zijn weg. De vensters staan in `pages/planning/windows.tsx`, met de gegevens van Festival Zuid in `pages/planning/fixtures.ts`, zonder bedragen. Dagen en shifts en de uitvraag gebruiken de panelen van Home.
- **De opening vult zich** als het venster in beeld komt (`PlanHero`), een keer. Voor JavaScript, in de gebouwde pagina en met minder beweging staat het gevuld.
- **Vervanging is het werkende voorbeeld van Home.** `SickDemo` is gesplitst in het blok voor Home en `SickDemoWindow`, dat hier zonder blok staat.
- **Bij de agenda alleen wat er is**: het agenda-adres, Bezet zonder reden. Geen Google of Outlook, geen Kosten (3.148).

### 3.154 Prijzen in E (30-12, O.21)

- **De kaarten in de opening**, onder de schakelaar per maand of per jaar: Bedrijf, Zzp'er, Zzp'er met eigen mensen. Wit met een dunne lijn, zonder markering: een gemarkeerde kaart zou advies zijn. Elke kaart zegt voor wie hij is. Vorm naar Grammarly en GitHub op Mobbin.
- **Schakelen verspringt niet.** Een tekst die per periode verandert, staat twee keer in dezelfde cel; alleen welke zichtbaar is, wisselt (`PriceCard`, `Stacked`). De prijs heeft op een breed scherm ruimte voor twee regels, zodat de knoppen op een hoogte staan.
- **Een bedrag breekt niet**: `formatMoney` zet een vaste spatie na het euroteken, en een test kijkt dat na.
- **De modules als rijen met lijnen**, zoals de rollen van Home, niet als kaarten.
- **De bedragen** blijven uit `modules` via de loader, met de terugval uit `site/pricing.ts`. Geen nieuw bedrag. Vervangen door 3.155: drie treden uit `core_tiers`.

### 3.155 De kern in drie treden (30-12, model B na O.21)

Besloten door Pascal op 30-12, na een vergelijking met de concurrentie en vijf modellen in de proef (`docs/ontwerp/proef/bezoeker/prijzen-modellen.html`). Dit vervangt voor het bedrag 3.22 en 3.154.

- **De treden staan in een eigen tabel, `core_tiers`** (migratie 0116, DATABASE 3.4): `small` tot 10 mensen voor 2900 cent, `medium` tot 50 voor 7900, `large` zonder grens voor 14900. Openbaar te lezen, ook zonder sessie; niemand schrijft erin vanuit de browser. Een andere prijs is een migratie.
- **De site leest de treden bij het bouwen** (`fetchPublicTiers` in `core/data/publicModules.ts`, `loadSitePrices` in `site/pricing.ts`), naast de openbare modules. Ontbreekt er een trede of lukt het lezen niet, dan geldt `FALLBACK_TIERS`; een test vergelijkt die met 0116. `SitePrices` heeft geen `coreMonthCents` meer maar `tiers`.
- **`{price}` in de teksten is de laagste trede**, de vanaf van Home, FAQ en Crew. Het jaar is tien maanden van de trede, de korting dus altijd 17%.
- **Op Prijzen een schuif** (`pages/pricing/TierPicker.tsx`): mensen op een shift in een drukke maand, 1 tot 200+, begint op 35. De kaart van de trede die past krijgt een lijn in de kleur van een actie (`PriceCard` met `on`). Dat is geen advies, de bezoeker kiest met de schuif. Wat in elke trede zit, staat een keer onder de drie kaarten; daaronder de zzp'er en de zzp'er met eigen mensen.
- **De prijs van de kern in `modules` blijft 4950** en wordt niet meer door de site gelezen. Hij gaat weg in de stap van het afrekenen.
- **De tien gratis dossiers blijven in de app** (`free_dossiers_used`, `core/auth/hire.ts`, `hiring.ts`) tot het afrekenen er is: zonder afrekenen kan een zzp'er met eigen mensen anders in de pilot niet meer inhuren. Op de site staan ze niet meer. Staat in ACTIES-PASCAL.
- **Wie meetelt** (voor het afrekenen later): iedereen die in die maand vast op een shift van het bedrijf staat, zzp'ers, crew via een leverancier en eigen personeel. Niet wie alleen is uitgevraagd, niet wie plant. Een maand boven de trede kost die maand de trede die past; met een jaarplan alleen het verschil.

### 3.156 Veelgestelde vragen in E en Terug naar boven (30-12, O.22)

- **`FaqList` is een accordeon met knoppen**, niet meer met `details`: een vraag is een knop in een `h3`, met `aria-expanded` en `aria-controls`; het antwoord staat er verborgen bij, zodat de gestructureerde gegevens en zoeken in de pagina het vinden. Een plus draait naar een kruis. Geen `role="region"` per antwoord: dat zouden 28 oriëntatiepunten zijn. Prijzen gebruikt hetzelfde.
- **De pagina is `intro` met een zoekveld, een eigen blok met de groepen, en `PilotEnd`** (bijgesteld op 30-12 na Pascal: te saai als één lange kolom; naar GetYourGuide en Coursera op Mobbin). Het zoekveld (`pages/faq/FaqSearch.tsx`) filtert terwijl je typt, op vraag en antwoord, zonder hoofdletters en accenten, elk woord moet erin staan (`pages/faq/search.ts`). Wat gevonden wordt staat open; een regel eronder zegt hoeveel, ook voor een schermlezer. Onder het veld vijf woorden om te proberen (`site.faq.search.words`), elk vindt een vraag; de test bewaakt dat. Op een breed scherm staan de groepen vast naast de vragen met een icoon, hun aantal en de groep die je leest gemarkeerd (`useCurrentAnchor`), met daaronder een kaart Staat je vraag er niet bij?; op een telefoon zijn de groepen links in de opening en staat die kaart onderaan. Elke groep heeft een kop met icoon en het aantal vragen.
- **Een nieuwe groep Plannen** (`site/faq.ts`, anker `plannen`). Wat is een uitvraag? verhuist erheen. De vragen die B.18 noemt maar die nog niet gebouwd zijn, staan er niet (3.148, A09 8).
- **Terug naar boven** (`site/frame/BackToTop.tsx`, in `SiteFrame`, dus op elke pagina van de site): een ronde donkere knop rechtsonder (licht in donker), na driekwart scherm scrollen (bijgesteld op 30-12, O.24: hij viel niet op en kwam te laat) en daarvoor helemaal niet in de pagina, zodat hij geen stop voor het toetsenbord is. Hij scrollt naar boven, meteen bij minder beweging, en zet de focus op de inhoud. Tekst `site.nav.toTop`. Niet in de app: die heeft zijn eigen kop en korte pagina's.

### 3.157 Contact in E, met vragen om mee te beginnen (30-12, O.23)

- **De pagina is `intro` met daaronder twee kolommen, en een `head` met lijn** (naar Fiasco en PayPal op Mobbin: het formulier in een witte kaart, hulp ernaast). Links: vier vragen om mee te beginnen en wat er gebeurt als je verstuurt; rechts het formulier, op een breed scherm vast in beeld. Daarna Misschien staat je antwoord er al, met vier vragen uit Veelgestelde vragen als links naar hun groep, en waar je verder heen kunt (de pilot en de functies).
- **Een vraag om mee te beginnen zet zijn tekst in Je vraag**, met de cursor aan het eind, zodat je hem meteen aanpast (`QuestionForm` krijgt `starter`). Op een telefoon scrolt de pagina naar het veld, want het staat onder de vragen. De vier blijven vragen, geen bewering over wat Kordis doet; hun teksten staan in `site.contact.start.*`.
- **Wat er gebeurt als je verstuurt** zegt drie dingen die A10 al vastlegt: de rij in `contact_messages`, de bevestiging per mail, en het antwoord binnen `{term}`. De losse regel Antwoord binnen {term} vervalt, die staat nu in de derde stap.
- **Elke vraag op Veelgestelde vragen heeft een eigen anker**, `#vraag-<groep>-<nummer>` (`faqItemId` in `FaqList`), dat nooit meer verandert. Een link ernaartoe opent die vraag en scrolt erheen, ook als de hash op de pagina verandert. De vier links op Contact gaan zo naar de vraag zelf, niet naar zijn groep.
- **Gestructureerde gegevens staan in de pagina, niet in de kop** (`site/blocks/StructuredData.tsx`), voor Veelgestelde vragen en voor elk artikel van Backstage. In de kop zette React het script tussen de tags die de ontwikkelserver na elke wijziging herschrijft; een klik naar Veelgestelde vragen gaf dan Er ging iets mis. Zoekmachines lezen JSON-LD overal in de pagina, en de vooraf gebouwde pagina heeft hem nog. Een `<` in de tekst wordt ontsnapt.
- **Het formulier houdt zijn vier velden** (A10 8). De kaart van `formParts` is ruimer en ronder; de pilot gebruikt hem ook.
- **De pagina van de pilot in E** (A10a), gebouwd als Contact: links de kaart van de pilot (gratis tot oktober 2027, voor wie, plekken, en de lijst Wat je gebruikt van Prijzen, naar het startprogramma van Polar op Mobbin) met daaronder de drie stappen, rechts het formulier. Op een telefoon komt het formulier direct na de kaart, voor de stappen. Onderaan de vragen van de groep Meedoen, die de vraag openen (`FaqLinks`, ook op Contact).
- **De controle van O.23** draaide op 30-12 op het project: tien pogingen gaan door, de elfde wordt geweigerd.

### 3.158 Voor bedrijven in E: planning en afspraken (30-12, O.24)

- **De pagina vertelt planning en afspraken**, vanaf de dag van een planner (OMBOUWPLAN B.20), niet alleen het dossier. De titel wordt Weet op elk moment wie er komt. De teksten zijn eigen: niet die van Home of Planning (Pascal, 30-12).
- **De opbouw**, in de bouwvormen van E: de opening (`intro-split`) met Uitvragen, Herken je dit? met de wissel, Een week met Festival Zuid, Wat je collega's zien (`roles`), de bundel (`two`), Je zzp'ers betalen niets, en de afsluiting met `companies-end`.
- **Herken je dit? is een wissel tussen Zoals nu en Met Kordis** (`site/blocks/BeforeAfter.tsx`, naar `c-ba` in home E). Zoals nu: een groepsapp, een lijst in een spreadsheet en een notitie. Met Kordis: dezelfde antwoorden op een lijst, met hoe lang ieder de klus vasthoudt. Beide staan in de pagina, in dezelfde cel van het raster, zodat het blok een hoogte houdt en er niets verspringt bij het wisselen. De niet gekozen weergave is onzichtbaar, ook voor een schermlezer; een regel `sr-only` zegt wat elke weergave laat zien. De namen en de inhoud staan in `pages/companies/fixtures.ts`, de woorden van de app zijn sleutels.
- **Een week met Festival Zuid volgt het scrollen** (`pages/companies/PlannerWeek.tsx`, een `ScrollStory`): vijf momenten van maandag 09:10 tot vrijdag 16:00. Op een groot scherm blijft de week staan terwijl je scrollt: links schuift het moment door met de meldingen van de week eronder, rechts bouwt het venster van het project zijn tab op (de panelen van Home). Op een telefoon staan de momenten onder elkaar, en bouwt elk venster zich op terwijl het in beeld schuift; bij minder beweging staat alles in zijn eindstand. Wat het je scheelt staat in het moment van vrijdag, niet als eigen blok.
- **De vier toegangen verschijnen na elkaar** als ze in beeld komen.
- **Wat je collega's zien gebruikt het woord toegang**, nooit rol: Eigenaar, Planner, Projectleider (alleen zijn eigen projecten, geen dossiers vastleggen) en Medewerker (direct op een shift, ziet geen klussen, prijzen of dossiers van anderen), naar H03, E01 en E02.
- **`IconCards`, `SavingsDiagram` en `RolesDiagram` zijn weg**: alleen deze pagina gebruikte ze.
- **Een uitkomst in een beeld draagt `data-outcome`** (in `BundleStack` en in het paneel Dossiers van Home), zodat de test op groen en oranje hem herkent.

### 3.159 Voor zzp'ers in E: wat de zzp'er zelf bepaalt (30-12, O.25)

- **De pagina vertelt wat de zzp'er zelf bepaalt** (OMBOUWPLAN B.21), in de wereld van Sven en de vraag van Podium Oost voor de Bouwbeurs Utrecht (`proef/sven`), met eigen teksten: niet die van Home of Voor bedrijven. De titel wordt Jij zegt wat je kunt, en wanneer.
- **De opbouw**, in de bouwvormen van E: de opening (`intro-split`) met Gratis, en dat blijft zo en de vraag van Podium Oost; Wat je opdrachtgever van je ziet (`head`, eerst, A12 8); Een vraag beantwoorden; Een keer afspreken (`two`); Afmelden kan altijd (`two`, gespiegeld); Wat van jou is, blijft van jou (`roles`); Werk je via een leverancier, of in dienst? (`head`) met de regel naar Met een eigen ploeg; de afsluiting. De volgorde staat in `workersBlocks`.
- **Wat je opdrachtgever ziet is een wissel** (`pages/workers/SeenBy.tsx`, met `BeforeAfter`): Wat jij ziet en Wat Podium Oost ziet, elk met dezelfde drie kaarten: het antwoord (hetzelfde), de agenda (bij jou wat erin staat, bij hen alleen kan of bezet) en het paspoort (bij jou gedeeld met Dijkman, bij hen niet gedeeld).
- **Een vraag beantwoorden volgt het scrollen** (`pages/workers/AnswerStory.tsx`, een `ScrollStory`): vier momenten, en het venster van de vraag (`AnswerPane`) beantwoordt hem: donderdag Ja, vrijdag Andere tijden omdat hij botst met Festival Zuid, een set uit Voorwaarden, hoe lang de ja geldt, verstuurd. Ja, Nee en Andere tijden staan even groot naast elkaar. Op een telefoon staan de momenten onder elkaar en beantwoordt het venster zich terwijl het in beeld schuift; bij minder beweging staat hij beantwoord. Is het venster breed, zoals in de opening, dan staan de shifts rechts.
- **Niet op de pagina**: Google en Outlook (P.17b), en dat je klus doorgaat als het dossier nog niet rond is (Deel C, 3.148). Geen prijs in een voorbeeld: de vaste afspraak toont met wie, voor welke rollen, de betaling en wie tekende. Geen woord over een betaalde versie.
- **`ShareSketch` is weg**: alleen deze pagina gebruikte hem. De controle op de volgorde leest nu ook aan welke kant het vlak van een `two` staat (`AudiencePages.test.tsx`).

### 3.160 Met een eigen ploeg in E: crew leveren (30-12, O.26)

- **De pagina vertelt crew leveren in de woorden van de leverancier** (OMBOUWPLAN B.22), in de wereld van Ilse van Verhoef Crew en de aanvraag van Dijkman Events voor Festival Zuid. De titel wordt Je levert je eigen mensen, en houdt zelf de regie.
- **De opbouw**, in de bouwvormen van E: de opening (`intro-split`) met de aanvraag, waarin de namen al gestuurd zijn; Een aanvraag van Dijkman; Wat Dijkman ziet, en wat je mensen zien (`head`, een wissel); Je crew (`two`); Zelf mensen inhuren (`two`, gespiegeld); Wat het kost (`head`), met de drie treden uit `site/pricing.ts`; de afsluiting. De volgorde staat in `crewBlocks`.
- **Een aanvraag van Dijkman volgt het scrollen** (`pages/crew/RequestStory.tsx`, gebouwd als de vraag op Voor zzp'ers): zes momenten, in de volgorde van het echte werk (Pascal, 30-12). De aanvraag komt binnen; je vraagt je crew, met wie vrij is uit hun eigen agenda; je crew zegt ja of nee; je stuurt de namen van wie ja zei, en pas dan ziet Dijkman ze; Dijkman kiest; een verschoven shift komt eerst bij jou. Het venster (`RequestPane`) volgt dat per shift.
- **Het venster blijft klein genoeg om het scrollen te volgen.** `ScrollStory` volgt alleen het scrollen als de inhoud in het scherm past; anders staat hij stil. Daarom staat Namen sturen bovenin en staan wie bezet zijn als een regel onder de namen, niet als eigen namen. Zo past het verhaal ook in een scherm van 760 pixels hoog.
- **Wat Dijkman ziet en wat Tom ziet is een wissel** (`pages/crew/SeenBy.tsx`): Dijkman ziet de gestuurde namen met rol, dagen en certificaten, niet wie nee zei; Tom ziet zijn shift via Verhoef Crew, niet de afspraak tussen Ilse en Dijkman.
- **Wat het bedrijf bovenaan in een keten ziet, staat niet op de pagina** (30-12, Pascal). Pascal besloot daarna dat het bedrijf bovenaan de prijs van een schakel niet ziet: zie 3.161.
- **Doorvragen staat op de pagina, al is het pas in O.83 gebouwd** (Pascal, 30-12): zonder die stap klopt het verhaal niet met hoe een leverancier werkt. Het staat in 3.148, en Pascal bepaalt zelf wanneer de site vindbaar wordt; tot dan staan zoekmachines dicht. **Niet op de pagina**: de beschermtermijn (O.85), zie 3.148. De regel van Home over de crew-leverancier zegt nu Stuurt namen uit zijn crew. Geen prijs in een voorbeeld, het woord hoofdopdrachtnemer niet.
- **Geen naam van de eigenaar of zijn familie in een voorbeeld** (30-12, Pascal). Het voorbeeldbedrijf heet Dijkman Events, de crew-leverancier Ilse Verhoef van Verhoef Crew, op alle pagina's van de site. De regel in de voet, Kordis is een handelsnaam van Meers EventSupport, en de juridische gegevens blijven: dat is het echte bedrijf. De proef in `docs/ontwerp/proef` heeft de oude namen nog; die wordt niet gepubliceerd.
- **`AudienceSketches.tsx` is weg**: geen pagina gebruikt hem nog. De gedeelde test voor de oude pagina's per doelgroep is weg; elke pagina heeft zijn eigen test op de volgorde.

### 3.161 De keten zonder prijs, en geen bemiddeling (30-12, migratie 0117)

- **Het bedrijf bovenaan ziet geen prijs van een schakel** (Pascal, 30-12). Brengt Sven Anna mee, of levert Verhoef Crew Tom, dan maakt Sven of Ilse het dossier en sluit die de afspraak. Wat zij hun mensen betalen, is van hen. Het bedrijf ziet nog de naam, de rollen, de dagen, het aantal ontbrekende vereiste certificaten en of er een vastgelegd dossier is, en de prijs van zijn eigen klus. `chain_for_booking` geeft geen `rate_cents`, `rate_unit` en `hours_per_day` meer; de tab Keten toont geen prijs en geen verschil bij een schakel.
- **Bemiddeling gaat eruit** (Pascal, 30-12, besloten in de sessie over de keten). De vier kolommen `referred_by_org_id`, `referral_fee_cents`, `referral_fee_unit` en `referral_fee_payer` en hun controles zijn weg, `project_chain` geeft geen `referrals`. Waarom: geen scherm vulde ze in, de aanbrenger kon de boeking niet lezen, en Kordis houdt geen gewerkte uren bij, dus een vergoeding per uur was niet na te gaan. Wie mensen regelt en daarvoor rekent, zet Crew leveren aan.
- **Rechtstreeks contracteren blijft** als antwoord op de eerste ketenvraag (DOSSIER 7.2) en als uitweg in het dossier (`contract_directly`), nu zonder vergoeding: het eindbedrijf nodigt de persoon zelf uit.
- **De sjablonen blijven zoals ze zijn.** Versie 2027.1 en 2027.1.1 van de opdrachtbevestiging hebben het blok Bemiddeling; een versie verandert nooit (3.106). De voorwaarde `bemiddeling` is altijd onwaar, dus het blok komt nooit in een document. Een volgende versie laat het weg.
- **Een vraag voor de jurist**: of het bedrijf bovenaan voor zijn eigen zorgplicht iets van de afspraken in de keten moet kunnen zien (ACTIES-PASCAL).

### 3.162 Backstage en de artikelen in E (30-12, O.27)

- **Een beeld alleen bij het nieuwste artikel** (de Taste-check van 30-12): negen gelijke getekende beelden lazen als een sjabloon. De rest staat als rijen onder een lijn, zoals bij Going op Mobbin. Een uitleg met een voorbeeld toont het venster uit de app, geen verzonnen beeld; een bericht het getekende beeld in paars en grijs, zonder gloed. Op een telefoon heeft de grote kaart geen beeld, zodat de titel in het eerste scherm staat.
- **De categorieen boven de lijst**, als pills op een rij, met het zoeken eronder naast het aantal (zoals Assembly). De zijbalk met een kader is weg; de nieuwsbrief is een Tint-vlak onder de lijst, met het anker `nieuwsbrief`.
- **De kop van een artikel is alleen tekst** (zoals Obvious). Het voorbeeld uit de app staat op een plek: in Zo werkt dit in Kordis, dus niet nog eens in de kop. Geen labels in hoofdletters en geen streep aan de zijkant van een vlak.
- **De artikelen volgen het nieuwe model.** Waarom Kordis er is zegt dat de planning er staat. Wat een dossier is kreeg een deel In een keten (3.161), Wat je kunt doen bij Twijfel noemt geen bemiddelingsvergoeding meer; die twee uitleggen zijn versie 1.1, nagekeken op 30-12. Een bericht houdt zijn datum: het staat op de dag dat het verscheen. De zes andere artikelen zijn nagelopen op planning, uitvraag, keten en toegang en klopten.
- **`check:build` vergelijkt de datum van elke uitleg in de lijst van pagina's met zijn controledatum.**
- **Backstage staat ook in de kop** (Pascal, 30-12), als vijfde link na Prijzen, met dezelfde regel als het menu: vanaf drie artikelen. Op een laptop stond hij alleen in de voet. De kop meet of de links passen en klapt anders in tot Menu, zodat niets op twee regels komt; met vijf links staat alles op een regel vanaf 960 pixels breed. Dit wijzigt de kop van B.4.

### 3.163 De juridische teksten in E, en Zo werkt het onder Functies (30-12, O.28)

- **De drie teksten die niet meer klopten, gingen meteen live** (Pascal, 30-12): de voorwaarden pilot 0.3, de privacyverklaring pilot 1.3 en de pilotafspraak pilot 0.4, geldend vanaf 30-12-2026. Ze noemden nog € 49,50 en een prijs in een keten. Een jurist leest ze daarna, met de rest (ACTIES-PASCAL 5c.2); wat hij verandert wordt de volgende versie. Het OMBOUWPLAN liet nieuwe tekst pas na de jurist live gaan; dat geldt niet voor een tekst die anders iets onjuists zegt. Wat erin kwam staat in JURIDISCH 7 punt 15. In de voorwaarden en de pilotafspraak staat ook dat de prijzen op de site nog niet definitief zijn en dat wij ze op elk moment mogen aanpassen (Pascal, 30-12).
- **`register-account` en `enable-hiring` lezen de versies uit `_shared/legal.ts`** en gaan na O.28 opnieuw naar het project, anders legt een nieuw account de oude versie vast.
- **Op deze pagina op een telefoon** staat dicht boven de tekst en klapt open (zoals Product Hunt op Mobbin); op een breed scherm blijft hij ernaast. Een tabel van twee kolommen past op een telefoon; alleen een tabel van drie of meer kolommen houdt 480 pixels en schuift opzij.
- **Alleen de opbouwen van E.** In `Section.tsx` gingen hero, band, timeline, halves, quiet, cards, roadmap, doors, person, statement, split, split-reverse en spotlight weg, met hun achtergronden en de props `eyebrow`, `align` en `mediaLast`. Backstage opent met `intro-split`. In `heading.ts` gingen `kicker` en `h2` weg; `h1` (de titel van een artikel), `h3`, `lead` en `body` blijven, want artikel, kaart, tijdlijn en Planning gebruiken ze. `HeroLabel.tsx` blijft: het is het label Gratis op Voor zzp'ers.
- **Zo werkt het staat onder Functies** (Pascal, 30-12), als eerste link, voor Alle functies. Het is de rondleiding op Home, waar ook de knop in de opening van Home heen gaat. De kop heeft weer vier links: Functies, Voor wie, Prijzen en Backstage. In de voet en het blad Menu blijft hij staan. Dit wijzigt de kop van B.4 en 3.162.

### 3.164 Het plaatje bij een gedeelde link (30-12)

- **Elke pagina noemt een plaatje** (Pascal, 30-12: in WhatsApp en Telegram ontbrak het). `pageMeta` in `site/seo.ts` zet `og:image` met het volle adres op `SITE_ORIGIN`, de maat 1200 bij 630, `og:image:alt` uit `site.meta.image.alt`, en `twitter:card` is `summary_large_image`. Zonder vol adres toont WhatsApp niets.
- **Een plaatje voor de hele site**, `src/site/assets/og.png`, dat `site/seo.ts` importeert. Vite geeft het een naam met een vingerafdruk (`/assets/og-....png`), zodat een nieuw plaatje een nieuw adres heeft: WhatsApp en Telegram bewaren een plaatje onder zijn adres, en een vast adres als `/og.png` bleef het oude tonen, ook met `?v=` achter de link van de pagina (Pascal, 30-12). Het teken, de naam en de regel uit de voet (`site.footer.tagline`) op het papier van E, in Public Sans, met een lijn in de kleur van een actie. Erachter, vaag en naar rechts uitlopend, de week van het Planbord uit de voorbeelden van de site (`eBoard` in `site/examples/fixtures.ts`), zodat het plaatje laat zien wat Kordis is (Pascal, 30-12). Geen bewering die niet op de site staat. `node scripts/og-image.mjs` tekent het opnieuw met Playwright, uit de teksten en het teken; doe dat als de regel of de kleuren veranderen.
- **`check:build` eist het plaatje** op elke vooraf gebouwde pagina, met een adres in `/assets/` dat in de build bestaat.
- **Een app die een link al kent, bewaart het oude voorbeeld.** WhatsApp en Telegram halen een link opnieuw op na een tijd; een link die al zonder plaatje gedeeld is, toont het plaatje soms pas later.

### 3.165 De systeempagina's in E, met een tekening (30-12, O.29)

- **Een kleine grap per pagina** (Pascal, 30-12, uit drie versies per pagina in `docs/ontwerp/proef/bezoeker/systeem-versies.html`): Deze pagina staat stil met een verreiker met een platte band, Hier staat een hek voor met dranghekken voor een podium, Even geen licht met een spot met een doorgebrande lamp. De zin eronder blijft zeggen wat er is; I01-I03 6 zegt dat nu zo.
- **Het tabblad zegt de gewone naam**: `system.notFound.docTitle` en `system.error.docTitle` in de vorm van de site, Deze pagina bestaat niet | Kordis. De 404-pagina had geen titel. `noindex` blijft.
- **De kleuren van de tekeningen zijn tokens** in `index.css`, licht en donker, met de beweging erbij. Geen apart css-bestand, zoals eerst gedacht: de tokens horen bij de andere tokens.
- **Elke knop in de grote maat van de site** (`xl`), Contact en Naar je startpunt als tweede knop in plaats van een link.
- **Loading blijft** tot Deel C, want het volgt de schil van de app.

### 3.166 Inloggen en registreren in E (30-12, O.30)

- **Twee helften** (Pascal, 30-12: de kaart alleen was saai; versie A uit `docs/ontwerp/proef/bezoeker/inloggen-versies.html`, naar Lindy, Todoist en Productboard op Mobbin). Links de pagina op het papier, zonder kaart en zonder schaduw (`AuthFrame`). Rechts, vanaf 1100 pixels, een Tint-vlak met de regel uit de voet en het Planbord van de site, dat over de rand doorloopt (`site/frame/AuthAside.tsx`, in `SiteLayout`, zodat de module van inloggen de site niet kent). Het bord is versiering: `MiniBoard decorative` heeft geen legenda, geen focus en is verborgen voor een schermlezer. Op een kleiner scherm alleen de pagina, in de breedte van de kop.
- **Elke pagina van C noemt zich in het tabblad**, in de vorm van de site: Inloggen | Kordis. De pagina's van C worden niet vooraf gebouwd, dus de titel komt als de app geladen is.
- **Onder Inloggen staat de vraag als tekst en alleen de actie als link** (`auth.login.noAccount.pilot.link`), zoals bij Stripe en ClickUp.
- **De hoofdknop in de maat lg** op alle pagina's van C.
- **C2** heeft twee even grote kaarten op papier, met de prijs van de kleinste trede, en de regel over Zelf mensen inhuren en Crew leveren in een Tint-vlak. C2 blijft dicht tijdens de pilot; `choose.test.tsx` test hem zoals hij na de pilot staat.
- **Gratis zonder belofte voor later** (Pascal, 30-12): de kaart Zzp'er, Prijzen en Voor zzp'ers zeggen Gratis, niet meer altijd of en dat blijft zo, omdat de voorwaarden zeggen dat wij de prijzen mogen aanpassen (3.163).

### 3.167 De linkpagina's en de nieuwsbrief in E (30-12, O.31)

- **Het frame** (`LinkPageFrame`): de kop op papier, de smalle kaart wit met een dunne lijn en radius 16 zonder schaduw, de voet met `link.footer.what` in de woorden van de site ("Planning en afspraken voor de evenementensector."). Dat Kordis voor zzp'ers gratis is, staat achter de link Wat is Kordis voor zzp'ers?
- **De handeling** gaat via de prop `action` (en `actionSummary`) in de StickyActionBar. Die kreeg `wide="static"`: op een breed scherm staat hij onder de inhoud, zonder tint, in plaats van verborgen. Zo is er geen tweede balk (B.27). De pagina's D1 tot en met D5 zetten hun knoppen nog zelf; ze gaan over op de balk in hun eigen stap (O.32 tot en met O.36).
- **De standen** van `LinkPage` hebben knoppen lg en zetten hun titel in de tab met `link.meta.title`.
- **De nieuwsbrief** (D6, D7) blijft in de kop en voet van de site, met een titel in de tab. Pascal (30-12) wilde er een tekening bij zoals op de systeempagina's: `site/pages/newsletter/StageDoor.tsx`, een achterdeur met een brievenbus op `SystemArt`, in drie standen (bevestigen, bevestigd, afgemeld). De brief valt alleen als het apparaat beweging toestaat.
- **De mails** volgen template A Kaart uit `proef/bezoeker/mail-templates.html` (Pascal, 30-12), in O.37, met in de voet de links naar Voorwaarden en Privacyverklaring.

### 3.168 Uitnodiging accepteren in E (30-12, O.32)

- **Toegang, niet rol** (B.31). Op D1 heet wat iemand in Kordis mag toegang (`invite.member.access`, `invite.access.*` in de je-vorm). De bestaande `common.role.*.can` blijven voor Instellingen.
- **De rollen op het werk op de uitnodiging.** `invite_view` (0118) geeft bij een open uitnodiging voor een medewerker of crewlid de namen van de rollen uit `payload -> 'workRoles'`, alleen van het uitnodigende bedrijf en niet gearchiveerd. `accept-org-invite` geeft ze door als `workRoles`. Ze staan als pills onder het lichtpaarse vlak, op wit, omdat een paarse pill op het lichtpaarse vlak wegvalt.
- **De balk staat in de pagina.** De handeling hangt van de stand van de pagina af (account maken, bezig), dus D1 zet de `StickyActionBar` (`wide="static"`) zelf, binnen de kaart. Hij komt daarvoor uit `~/core/layout`. De prop `action` van `LinkPageFrame` blijft voor een pagina waar de handeling niet van zo'n stand afhangt.
- **De tip voor de agenda** is de state `calendarTip` bij het navigeren naar het Startpunt. Later vervangt de state, zodat hij niet terugkomt. Er wordt niets opgeslagen.
- **De pilot** zegt "Voor een zzp'er is Kordis gratis.", zonder altijd (besluit van 30-12 bij O.30).

### 3.169 De pas op een link die niet meer opent (30-12)

- Pascal koos versie C uit `proef/bezoeker/linkpagina-tekening.html`: een pas aan een keycord die scheef aan een hoek hangt. Hij staat in `core/patterns/link/art/LanyardPass.tsx`, op `SystemArt` met de nieuwe prop `compact` (400 bij 270, hoogstens 280 breed, minder ruimte eronder), zodat hij in de kaart past.
- Een tekening voor alle vier de standen die niet meer openen: werkt niet, verlopen, ingetrokken en geblokkeerd. Ze zeggen al wat er aan de hand is; een tekening per stand zou te veel zijn. Al gebruikt, Ingelogd als een ander en Mislukt blijven zonder.
- Die vier standen zijn gecentreerd, ook de knop Vraag een nieuwe link. Het schommelen alleen als het apparaat beweging toestaat.

### 3.170 Kennismaken in E (30-12, O.33)

- **Niet nu** vervangt Dit is niet voor mij voor een zzp'er en doet hetzelfde: de uitnodiging vervalt en de afzender krijgt een melding (Pascal, 30-12). Een bedrijf houdt Dit is niet voor ons.
- **Alleen Accepteren** (Pascal, 30-12). De knop Accepteren en akkoord met deze afspraak (D05 9.2, 19-12) gaat weg, met `intro.acceptWithTerms` en `intro.acceptNote`. Onder de voorwaarden staat `intro.worker.termsNote`: ze worden pas een vaste afspraak als jullie allebei tekenen. Akkoord en tekenen gebeurt op F9 of E12. `accept-connection` kan nog accepteren met `agreeProposalId`; de pagina vraagt het niet meer.
- **De vorm** is die van D1 (3.168): wie uitnodigt, het lichtpaarse vlak, de StickyActionBar in de pagina met `wide="static"`, de titel in de tab. Een melding of de keuze van het bedrijf staat boven de balk; in de balk alleen Niet nu (of Dit is niet voor ons) en de ene knop.

### 3.171 Ondertekenen via de link in E (30-12, O.34)

- **Een kolom in het smalle frame, zonder kaart eromheen.** `LinkPageFrame` kreeg `bare`: de breedte van 640 zonder de witte kaart, voor inhoud die zelf kaarten heeft, zodat er nooit een kaart in een kaart staat. D3 gebruikt hem als het document open is; de standen van de link houden de kaart.
- **De kop** is die van D1 en D5: de initialen van het bedrijf, de titel, waar het bij hoort en de soort als pill. De paarse kop (`InviteHead`) staat niet meer op D3. In de app (G2, `inApp`) blijft alles zoals het was, met de twee kolommen.
- **Akkoord en tekenen** is de knop bij een vaste afspraak (`sign.submit.standing`), hier en in de app. De rij van O.34 en B.30 spraken elkaar tegen over wanneer; het is alleen een andere naam voor dezelfde knop, dus kwam hij in O.34. B.30 is bijgewerkt.
- **Wat er wordt vastgelegd** (`sign.what`) staat in een regel die uitklapt, met wat een handtekening hier is en de lijst uit `CommitRecords` (D3 3.5). Ik teken niet is een tekstlink onder de knop.

### 3.172 Uitvraag via de link in E (30-12, O.35)

- **Het smalle frame zonder kaart** (`bare`, 3.171), net als D3. B.28 noemde het brede frame, maar via de link staat er niets naast de lijst: de agenda is alleen voor wie ingelogd is.
- **De onderdelen zijn die van de app.** `AskAnswer` en `AnswerShiftLine` kregen de vorm van `proef/sven/uitvraag.html`: de kop met initialen, het bericht met de naam van wie het schreef, een kaart De shifts met Alles ja en Alles nee in de kop, en de vaste balk met de teller. Dat geldt ook voor F8.
- **Ja, Nee en Andere tijden even breed.** `YesNo` kreeg `block`: gelijke breedte, op een telefoon over de hele regel. De derde keuze heet Andere tijden (was Ja, op andere tijden).
- **De balk staat in de hele kolom,** niet in een blok onderaan, anders blijft hij op een telefoon niet in beeld over de shifts. `StickyActionBar` kreeg `mutedWideOnly`: de bijzin bij de teller valt weg op een telefoon.
- **Geen accountstap op D4.** Een uitvraag gaat naar een verbinding in je netwerk, en die bestaat pas na Kennismaken met een account. Hij logt dus in; wat hij koos, blijft staan (`keepChoices`). De rij van O.35 is bijgewerkt.

### 3.173 Klus via de link in E (30-12, O.36)

- **Het brede frame met twee kolommen,** zoals B.29: links de shifts en de afspraken, rechts Op de werkplek en Certificaten. De paarse kop (`InviteHead`) staat niet meer op D2; de kop is die van D1, D3, D4 en D5.
- **De shifts per dag** in `JobShifts`, met een kop per dag en de dag niet meer op elke regel (`ShiftLine hideDay`). Dat geldt ook voor F4.
- **De handelingen in de vaste balk** (`StickyActionBar wide="static"`), met wat er nodig is en tot wanneer de link geldt links. Ingelogd als de persoon voor wie de klus is, gaat de pagina door naar F4; de volledige `JobActions` blijft voor dat moment ertussen.
- **Op de werkplek en Certificaten** zijn de koppen van `JobWhat compact` en `JobRequired heading="certificates"`. In F4 heet `JobWhat compact` dus ook Op de werkplek.
- D02 kreeg de tabel welke mails naar `/klus/` leiden.

### 3.174 De mail in template A Kaart (30-12, O.37)

- **Een plek tekent de mail:** `render` in `_shared/mail/templates.ts`, voor alle 32 plekken die een mail maken. De kleuren zijn die van de site (`mailColors`).
- **De verzender maakt hem af:** `finishMail` in `send.ts`, aangeroepen door `loggedSender`, zet het onderwerp als kop in de kaart en de links Voorwaarden en Privacyverklaring onder de voet, voor elke mail. Kies welke mails je krijgt alleen bij een mail met een groep (H5). Zo hoeft geen van de 32 plekken mee te veranderen. Het vervangt `withSettingsLink`.
- **Het adres van de site** voor die links komt uit `siteOrigin`, anders uit `settingsUrl`, anders uit `SITE_ORIGINS`. Zonder adres staan er geen links. `TERMS_PATH` en `PRIVACY_PATH` zijn gelijk aan het register; een test houdt ze gelijk.
- **Geen titel en regel in het lichtpaarse vak,** zoals de proef bij een uitvraag toont (Festival Zuid · Utrecht · data). Dat zou alle 32 plekken raken; het project en de data staan al in de tekst. Het vak toont de rijen van de mail.
- **Nieuwe sleutels:** `mail.footer.terms` en `mail.footer.privacy`.

### 3.175 De zijbalk in E (30-12, O.38)

- **Vorm** zoals `side` in `proef.js` en `app-E.css`: 232 breed op `--surface-side`, geen schaduw, het blok van de onderneming bovenaan (geen Wordmark), groepskoppen in 12 grijs, een onderdeel in 14,5 met een icoon van 16 en lijn 1,6. Actief wit met een lijn van 1, donkere tekst en een paars icoon.
- **Inklappen** met de knop links in de bovenbalk: 64 breed, alleen iconen, een lijn in plaats van een groepskop, de teller klein op het icoon, de naam als tooltip. De stand staat in de opslag van de browser onder `kordis-rail` (in `shell.tsx`), en de cookiepagina noemt hem (versie pilot 0.7).
- **Onder 960** is het menu een paneel van 280 of 86 procent van links, met een donkere achtergrond. De knop in de bovenbalk opent het; Esc, een tik ernaast, Menu sluiten in het paneel of een keuze sluit het. De focus gaat naar de eerste link en terug naar de knop. Ingeklapt geldt alleen vanaf 960.
- **Het actieve onderdeel** is het langste pad dat past (`activePath`), zodat Voorwaarden (`/paspoort/voorwaarden`) Paspoort niet mee laat oplichten.
- **Wat eruit ging:** Uitvragen van het bedrijf (E13, een tab van het project sinds U.8; `/uitvragen` stuurt door naar Projecten, met de oude adressen van E14 en E15), Meldingen (achter de bel), de knop + en `newActions.ts`. De teksten van E13 blijven voor het opruimen.
- **De zzp'er** begint op Paspoort tot zijn Startpunt is gebouwd (Deel D). Mijn mensen houdt Aanvragen tot de pagina's van crew in Deel E het in Uitvragen opnemen.
- **Onder de naam** staat de rol bij een bedrijf, en Zzp'er of Zzp'er met mensen bij een eigen onderneming. Werkt via {count} leveranciers komt met de samengenomen partij van Deel F.
- **Help** staat onderaan zodra de kennisbank er is; een onderdeel staat in het menu zodra zijn pagina bestaat (builtPages).

### 3.176 De bovenbalk, de bel en het accountmenu in E (30-12, O.39)

- **De bovenbalk** is 56 hoog op `--surface-ground` met een lijn onderaan, padding 0 32 (telefoon 18), en plakt bovenaan. Links de knop voor het menu (30, zie 3.175), dan de naam van de pagina in 14 gewicht 600: de titel die de pagina zet, anders het onderdeel van het menu. Het pad Onderdeel / Titel is weg; de kruimel komt in de pagina (O.40). Rechts de bel en je avatar.
- **De balk zonder verbinding** staat direct onder de bovenbalk (sticky op 56), in `text-text-primary` op verzonken, en verdwijnt als de verbinding terug is. Hij duwt de bovenbalk nooit weg.
- **De bel** is 30 zonder rand, bij hover of open wit met een paars icoon, de teller een paarse Badge. Het paneel is 360 breed met rond 10; op een telefoon vast, 12 van beide kanten en net onder de bovenbalk. Kop Meldingen met rechts {count} ongelezen of Alles gelezen. Elke regel: een tegel van 28, paars op tint, met een icoon per groep (termijn als klok; elke tegel dezelfde kleur, want hij zegt alleen de soort), de zin in 13, eronder het project als de melding het draagt en de tijd, en een paarse stip zolang hij ongelezen is. De voet is verzonken: Alles gelezen alleen als er iets ongelezen is, rechts Alle meldingen. Openen markeert gelezen, Esc en een klik ernaast sluiten; dat blijft.
- **Het project onder een melding** komt uit wat de melding al draagt (`projectName`). Een melding zonder krijgt het in de stap die haar bouwt; deze stap verandert de database niet.
- **Het accountmenu**: je avatar van 30, in het menu je naam in 12 grijs (een schermlezer hoort Ingelogd als), dan Instellingen, Account, Licht of Donker, een lijn en Uitloggen. Account gaat voorlopig ook naar `/instellingen`, omdat het deel Account het begin van Instellingen is; als Instellingen een eigen kolom krijgt (Deel C), opent Account dat deel. Licht of Donker blijft: het OMBOUWPLAN zei bij het accountmenu dat die teksten vervallen, maar de beschrijving zelf houdt de keuze. Dat is in het OMBOUWPLAN rechtgezet.

### 3.177 De kop van een pagina in E (30-12, O.40)

- **De kolom** begint links naast de zijbalk (geen `mx-auto`), tot 1240 breed, padding 36 40 120 (telefoon 24 18 100). Een formulier is 760, een smalle kolom 720. De titel is 34 gewicht 620, op een telefoon 27.
- **De weg terug:** een pagina een niveau diep heeft `back` in paars (← Netwerk). Een project en Project bewerken hebben de kruimel (`crumb`), met `aria-current` op de laatste.
- **De knoppen van een pagina** staan op elke breedte rechts in de kop, en op een telefoon onder de titel. Ze verhuizen niet meer naar een balk onderaan. `actionPlacement` is weg; de regels daarover in 3.119 en 3.120 gelden niet meer.
- **Een formulier** heeft `bar`: de vaste balk onderaan op elke breedte (Project aanmaken en bewerken, Onderneming, Afronden, Terugblik). De tekst links zegt hoe het staat en dus ook waarom de knop uit staat: Nog niets veranderd, 2 wijzigingen, 3 van 11 vragen bevestigd. Bij Project bewerken en Onderneming kan Opslaan pas na een wijziging. Persoon inhuren heeft de balk alleen op een telefoon (`phoneOnly`), want op een laptop staan de knoppen in de samenvatting.
- **Een veld komt met Tab nooit achter de balk:** `scroll-padding-bottom` op `html` volgt `--sticky-bar-h`.
- **De projectkop:** een tegeltje van 34 in effen paars, en onder de naam op elke tab de periode, de plaats en de referentie. De eindklant, de projectleider en de contactpersoon staan alleen nog in Opzet.
- **Meer houdt alles** wat er stond, ook Exporteer alle dossiers, Agenda koppelen en Archiveren, tot Pascal daar in Deel C over beslist. De stand met de ? komt in O.42, de tellingen bij de tabs van een lijst in de stap van die lijst.
- **De filters:** Alles wissen heet overal zo; Wis de filters is weg. Na het × van een label gaat de focus naar Filter.

### 3.178 De bouwstenen van een overzicht in E (31-12, O.41)

- **`Band`** vervangt `InviteHead` op het dossier en de klus in de app, en het eigen vlak van het Startpunt. De klus via de link en Ondertekenen hebben sinds O.34 en O.36 al hun eigen kop. De regels over `InviteHead` in 3.140 gelden niet meer.
- **`StatCard`** ligt met subgrid op de rijen van `StatRow`. Alle tegels zijn paars op tint.
- **`FillTrack`** vervangt `ShareBar`, ook bij de bezoekcijfers. Voorlopig is gestreept met de utility `bg-tentative`, die ook de grafiek gebruikt.
- **`PairedBarChart`** kan vast en voorlopig op elkaar tonen. Het Startpunt houdt Bezet en Nodig tot O.42, want `start_figures` geeft nu alleen bezet.
- **Geen los `ActivityList`.** Alleen Recent gebruikt die vorm. Het is `quiet` op `NotificationRow`: een ring in plaats van het tegeltje. Vraagt een tweede pagina erom, dan wordt het een bouwsteen.

### 3.179 De stand van een project: Optie, Voorlopig, Vast (31-12, O.42, migratie 0119)

- **De stand is afgeleid**, nooit opgeslagen: Optie zonder `client_confirmed_at`, Voorlopig zonder `planning_confirmed_at`, anders Vast. `projectStand` in `core/patterns/status` is de enige plek die dat bepaalt.
- **Elk project dat er al was, is bevestigd** door de migratie, zodat geen planning vastloopt. Er staat geen naam bij, dus de historie zegt er niets over. Een nieuw of gedupliceerd project begint als Optie, tenzij eigenaar of planner het bij het aanmaken als bevestigd kiest.
- **`set_project_client_confirmed`** is een gewone functie in de database voor eigenaar en planner, zonder edge function, want er gaat geen mail of melding uit. Een projectleider krijgt `not_allowed` en leest in Rond maken wie het omzet.
- **Terug naar Optie** kan in Project bewerken tot de planning is bevestigd. Daarna staat de keuze er niet meer.
- **Opdrachtgever heeft bevestigd** staat in Opzet en in Rond maken op de plek van Planning bevestigen. Het venster heeft hem daarom niet nodig. Verhuist Planning bevestigen naar Inplannen, dan gaat hij mee.
- **Verandert er iets na het bevestigen**, dan blijft het project Vast en zegt de melding Sinds het bevestigen is er iets veranderd wat er is.
- **Vast per plek** (`firm`) telt een bevestigde plek die ook bezet is, nooit meer dan nodig. `project_places` en `start_figures` geven hem; de grafiek en de komende projecten tonen Vast, Voorlopig en Nodig.
- **De ? staat bij de projectkop en in Opzet**, niet in een rij die zelf een link of knop is. Er staat nog geen Meer in Help bij: het artikel over de stand bestaat nog niet.
- **De grafiek op het Startpunt toont de cijfers van een week** als je erover gaat, erop tikt of er met Tab komt: de dagen, Vast, Voorlopig, Nodig, Open en Shifts (wens van Pascal). `detail` op `PairedBarChart`.

### 3.180 De projectkop en de tabs in E (31-12, O.46)

- **De proef is de maat** (Pascal, 31-12): elke pagina ziet eruit en werkt zoals in `docs/ontwerp/proef`. Wijkt een document af, dan geldt de proef en wordt het document aangepast.
- **De volgorde.** Uitvragen (O.49a en O.49b) komt direct na O.46. O.41a vervalt als losse stap: elke bouwsteen komt in de stap die hem als eerste gebruikt.
- **De gekozen tab** is een wit vlak met een rand en een paarse streep. Dat geldt voor alle `PageTabs`, dus ook voor Netwerk, Crew en Instellingen.
- **Er staat weer een getal bij Inplannen, Dossiers en Chat**, zoals in de proef. Dit vervangt 3.138 op dat punt. Inplannen telt `open` uit `planningTotals`, hetzelfde als Open in het overzicht; Dossiers telt `dossiersWaiting`. De gegevens waren er al, dus er is geen functie `project_tab_counts`.
- **De vierde tab heet Dossiers**, niet meer Rond maken.
- **De periode in de kop is kort**: vr 15 tot zo 17 jan 2027. Elders blijft dd-mm-jjjj tot de stap van die pagina.
- **Op een telefoon staat het tegeltje boven de naam**, ook bij een persoon in Netwerk, zoals in de proef.
- **Meer** houdt Exporteer alle dossiers, Agenda koppelen en Archiveren, die de proef niet toont, want ze zijn nergens anders te vinden.
- **`aria-current` op een diepere pagina.** `NavLink` gaf het alleen bij het exacte adres; op een rol hoorde een schermlezer niet in welke tab je was. `PageTabs` bepaalt het nu zelf.

### 3.181 Uitvragen, de weergave Lopend (31-12, O.49a, migratie 0120)

- **De pagina volgt de proef**: de regel met de data, vier tegels, Wie je vroeg en de balk met Volgende: inplannen. Wat op je wacht en Wat er binnenkwam zijn weg.
- **Andere voorwaarden vragen een besluit.** Zegt een zzp'er ja met andere voorwaarden dan een getekende vaste afspraak voor die rol, dan krijgt zijn antwoord `terms_decision = pending`. Tot Akkoord kan hij niet op een plek (`conflict`, reden `terms`). Alleen eigenaar en planner beslissen. Zonder vaste afspraak verandert er niets: dan is het akkoord in Inplannen genoeg.
- **Alleen een melding, geen mail**, na Akkoord of Niet akkoord. Er staat geen prijs in.
- **De code is `placed`**, niet `planned` zoals in het plan: `planned` betekent elders dat de planning bevestigd is.
- **Uit de uitvraag halen kan niet zolang iemand op een plek staat**, ook niet bij een leverancier van wie een naam gekozen is.
- **De einddatum van een ja en de melding twee dagen ervoor bestonden al** (0102 en 0103), dus daarvoor kwam niets bij.
- **Herinneren blijft**, al toont de proef het niet, en alleen bij wie nog niets zei.
- **Geen puntje voor Ja** in de lijst met shifts: het woord staat er al.
- **Een zzp'er die ook mensen heeft**, krijgt twee rijen als je hem voor beide vroeg: het zijn twee vragen met twee antwoorden.
- Komt erop terug volgt in O.69.

### 3.182 Uitvragen, de weergave Vragen (31-12, O.49b, migratie 0121)

- **Het vragen is een weergave van de pagina**, geen venster. Zonder uitvraag begint de pagina daar.
- **Wie gekozen is, volgt uit de shifts en aantallen.** Niemand kan gekozen zijn zonder shift. Vooraf instellen hoeveel plekken je zoekt is weg: elke plek gaat mee met wat er open is.
- **Alleen de shifts van zijn rol**, dus van wat iemand eerder voor je deed. Is er geen rol bekend, dan alle shifts: anders is een nieuw iemand niet te vragen.
- **De prijs uit de vaste afspraak** komt uit `ask_network` en alleen voor eigenaar en planner. Kordis stelt geen prijs voor.
- **Wie al op het project staat, is hier niet te vragen.** De server slaat zijn regels over (`send_or_merge_inquiry_as`), dus het scherm zegt dat meer shifts via Inplannen gaan.
- **Het bericht en de dag gelden voor de hele uitvraag.** Eerst gaat `update-ask-message`, dan `send-ask`, zodat een nieuwe ontvanger het nieuwe bericht leest.
- **Kies je meer namen dan mensen**, dan gaan de eerste mee en noemt het scherm wie niet.
- **Niet in de proef en toch gebleven:** Opslaan als concept en Kies iedereen in deze lijst. Weg: Alleen wie op alle gekozen shifts kan.
- **Boven de 200 shifts** vraagt de app het netwerk in delen op, omdat `ask_network` er 200 per keer neemt.

### 3.183 Sneller lezen (31-12, migratie 0122)

- **Zelfde antwoorden, geen zichtbare wijziging.** Vergeleken op de testdatabase: alle zware leesfuncties voor elke persoon, oud naast nieuw.
- **De inzet van een persoon komt uit `person_assignments`**, via indexen. De controle op dubbele inzet liep door de inzet van alle bedrijven. Een nieuwe functie die vraagt waar iemand nog meer staat, gebruikt deze.
- **`shift_assignments` heeft een index op `shift_id`.** Die ontbrak, terwijl elke chat, planning en shift erop zoekt.
- **`conversation_items` levert de lijst van Berichten en het getal erbij**, uit dezelfde regels. Voor het getal kijkt hij alleen naar gesprekken met iets ongelezens dat niet gedempt is.
- **Kleine hulpfuncties die andere functies per rij aanroepen, staan in plpgsql.** PostgreSQL maakt voor een hulpfunctie in sql met een eigen `search_path` in elke vraag opnieuw een plan, en bewaart dat van plpgsql zolang de verbinding openstaat. Een nieuwe hulpfunctie van dit soort dus ook in plpgsql.
- **Geen grotere database.** De metingen wijzen op rekentijd, niet op te weinig geheugen.

### 3.184 Opzet in E (31-12, O.47a, migratie 0123)

- **Opzet is links Rollen met daaronder Dagen en shifts, rechts Project, Wie er leidt en Documenten voor iedereen.** Onderaan de vaste balk met wat staat of mist, en Volgende: uitvragen. Die knop staat uit zolang er geen rol of geen shift is.
- **Een dag is een regel die openklapt.** Bij hooguit vijf dagen staan de dagen met shifts open.
- **Aantallen wijzig je op de shift zelf**, met min en plus. Kordis slaat ze op na een korte pauze, zodat een paar klikken één wijziging zijn. Wijzigingen gaan een voor een, want elke stuurt de hele shift mee. Lukt het niet, dan komt het oude aantal terug met een melding.
- **Minder plekken dan mensen vraagt eerst.** Meetellen doen wie erop staat en wie ja zei. Niemand valt af en niemand krijgt bericht: in Inplannen kiest de planner wie blijft (J1 5). Dit wijkt af van het OMBOUWPLAN, dat na bevestigen een melding en een mail noemde: er is dan nog niets besloten over wie blijft.
- **Naar 0 met mensen erop kan niet.** Het venster wijst naar Inplannen.
- **Shift wijzigen gaat over de naam en de tijden**, met Shift weghalen in hetzelfde venster. De aantallen staan er niet in.
- **Dezelfde shift komt niet twee keer op een dag**: zelfde naam, begin en eind, zonder verschil in hoofdletters of spaties. Het venster zegt waar hij staat en brengt je erheen. `save_shift` en `add_shifts` weigeren hem ook, met de code `exists`. Een kopie slaat over wat er al staat. Oude dubbele shifts blijven werken.
- **Een shift op meer dagen gaat in een keer**, alles of niets (`add_shifts`).
- **Eerder gebruikt** toont namen van shifts van het hele bedrijf met de laatste tijden (`recent_shift_names`). Dit vervangt Eerder op dit project uit 3.96. De aantallen beginnen bij wat de rol vraagt.
- **Een rol toevoegen bij een shift** kiest uit de rollen van het project. Een nieuwe rol maak je bij Rollen, niet meer in het venster van de shift.
- **O.47 is gesplitst.** O.47b: dagen en shifts verplaatsen of laten vervallen, met opnieuw vragen (Pascal, 31-12). O.47c: meer rollen tegelijk toevoegen en documenten voor één rol. Begroting en adres horen bij O.45.

### 3.185 Verplaatsen en laten vervallen, met opnieuw vragen (31-12, O.47b, migratie 0124)

Besloten door Pascal op 31-12, aan de hand van `proef/bedrijf/project-wijzigen.html`. Dit gaat voor op oudere regels waarin een ja bij een andere datum bleef staan.

- **Eerst het venster, dan het bericht.** Een andere dag of tijd, een shift of dag die vervalt en een project dat verplaatst, gaan langs Wat verandert er voor wie (`ChangeWindow`). Wie het raakt, komt uit de database (`change_impact`), nooit uit een telling in de browser. Raakt het niemand, dan slaat Shift wijzigen meteen op.
- **Een ja geldt nooit vanzelf voor een andere datum.** Wie erop staat, houdt zijn plek als Wacht op akkoord. Een open ja en een nee vervallen en worden opnieuw gevraagd. Een leverancier kijkt eerst. Een eigen medewerker krijgt bericht.
- **Tot het antwoord geldt de oude dag.** De klus, de agenda en de herinnering tonen de dag van de tijden die nog gelden, met de nieuwe dag als voorstel ernaast.
- **Vervalt iemands laatste shift, dan vervalt de klus.** Het venster noemt die mensen apart en de app stuurt mee welke klussen de planner zag. Klopt dat niet meer, dan stopt de wijziging en toont het venster de nieuwe stand (`last_shift`).
- **Getekend blijft getekend.** Een vastgelegd dossier verandert niet; het venster zegt voor wie een nieuwe opdrachtbevestiging nodig is.
- **Een shift die begonnen is, blijft staan** als er mensen op staan of voor gevraagd zijn. Bij Project verplaatsen blijven begonnen shifts achter en houdt de periode hun dag.
- **De periode volgt de dagen.** Een dag erbuiten rekt het project op, een lege eerste of laatste dag valt eraf, een lege dag in het midden blijft staan.
- **Alles of niets** (`change_schedule`), en daarna een mail per persoon met alles wat er voor diegene verandert. Het bericht van de planner staat alleen in de mail, niet in de melding.
- `remove-shift` bestaat niet meer in de app; `change-schedule` doet het. De functie blijft in het project staan tot OG Opruimen.

### 3.186 Meer rollen tegelijk, en documenten voor een rol (31-12, O.47c, migratie 0125)

Besloten door Pascal op 31-12, aan de hand van `proef/bedrijf/project-opzet.html`.

- **Rol toevoegen is een venster op Opzet** (`AddRolesDialog`). Eerst de rollen die het bedrijf eerder gebruikte of in Onze rollen bewaart, met het laatste project, de certificaten en hoeveel vragen beantwoord zijn. Niets staat vooraf aan. Wat al op het project staat, staat er niet bij. De voorbeelden van Kordis staan eronder, dicht zodra er eigen rollen zijn. Alleen een nieuwe rol heeft nog een eigen pagina. `RolePickList` en `RoleTake` zijn weg.
- **Alles of niets** (`add_project_roles`). De antwoorden gaan mee als voorstel, die loopt de planner daarna na.
- **Een document is voor iedereen of voor een rol** (`documents.project_role_id`). Wie de rol later krijgt, krijgt het document ook. Wie de rol verliest, verliest het open verzoek; wat getekend is, blijft. Verdwijnt de rol van het project, dan gaan zijn documenten mee.
- **Alleen lezen staat voor**, want tekenen vraagt iets van mensen. De naam komt uit het bestand zolang het veld leeg is. Alleen pdf, anders dan in de proef.
- **Alleen voor ingehuurde zzp'ers.** Eigen medewerkers en de mensen van een leverancier krijgen de documenten nog niet via Kordis. De uitleg op de pagina zegt dat.
- **De zzp'er ziet ze op zijn klus** (`job_documents`), zodra hij accepteert. Hiervoor kon alleen het bedrijf een document ter informatie openen.
- **Een lek gedicht.** Wie een document van het project tekende, kon via de database de verzoeken van de anderen lezen: naam, mailadres en de reden van een weigering. Nu ziet een ondertekenaar alleen zijn eigen verzoek (`can_read_signature_requests`).
- **Volgorde bij het live zetten:** migratie 0125, dan `request-signature`, dan pas de app. De oude functie negeert de rol en geeft het document aan iedereen.

### 3.187 Opruimen, en een lijst van alle pagina's (31-12)

Besloten door Pascal op 31-12: eerst alle publieke pagina's, dan bedrijf, dan zzp'er, dan zzp'er met crew. Een pagina gaat helemaal af voor de volgende begint, en wat hij vervangt, gaat in dezelfde stap weg.

- **Wat de app niet gebruikte, is weg.** Onderdelen (`FeatureCard`, `FeatureParts`, `PriceLine`, `SectionColumn`, `OnceDiagram`, `CoreSketch`, `RequireModule`, `Can`), losse functies en lege ingangen van modules, en 267 teksten, ook uit de TEKSTEN-documenten.
- **Teksten die alleen de server leest, blijven.** De pdf van een dossier, Je gegevens en de agenda-feed lezen `dossier.*`, `privacy.copy.pdf.*` en `calendar.feed.*`. Een zoekopdracht in `src` alleen ziet dat niet.
- **De lijst staat op `/_dev/paginas`**, alleen in `npm run dev`: per groep elke pagina met zijn stand en links naar de laptop, de site en de proef. De beheerder van Kordis ziet hem op de laptop in de zijbalk, boven Beheer.
- **Instellingen staat niet meer in de zijbalk**, alleen in het menu onder je naam. Dit gaat voor op O.38.

### 3.188 Het Startpunt in E (31-12, O.43, migratie 0126)

Besloten door Pascal op 31-12, aan de hand van `proef/bedrijf/startpunt.html`.

- **De volgorde:** band, Wat op je wacht, vier cijfers, Bezetting naast Komende projecten, Recent.
- **Elke regel zegt wat je doet, met een knop die het opent.** Vijf groepen: Planning, Dossier, Tekenen, Loopt af en Wacht op ander (`plan`, `doc`, `sign`, `exp`, `other`). Eerst acht regels, dan Alles bekijken. Herinneren staat op de pagina achter de regel, niet meer in de lijst.
- **Weg:** de groep Deze week, de uitvragen van voor 0102 en een uitnodiging zonder antwoord. Een voorstel op een losse klus (E6) blijft, bij Planning, zolang die weg bestaat.
- **Wie wat ziet:** een projectleider alleen zijn eigen projecten, zonder kiezen, antwoorden op voorwaarden en vastleggen. Een medewerker alleen wat hij tekent.
- **Kiezen telt mensen, niet plekken**, en alleen namen voor een plek die nog open is. Een ja met andere voorwaarden telt pas mee na een antwoord.
- **Planning bevestigen staat er pas** als alles gevuld is en de opdrachtgever bevestigde. Wie op zijn dossier wacht telt niet, want bevestigen verandert voor hem niets (0109).
- **Een ja die afloopt** staat er de laatste drie dagen, en alleen als de plek nog open is.
- **Rood alleen als de eerste shift voorbij is.** Binnen twee weken staat hij in vet. Nergens een prijs of een uitkomst; de proef is daarop aangepast.
- **Een dossier is rond als het is vastgelegd.** Dat tellen het cijfer en Komende projecten allebei.
- **`start_overview` geeft altijd dertien weken.** De pagina toont er zes of dertien, zonder opnieuw te vragen.
- **`start_places` en `start_names`** zijn hulpfuncties zonder rechten voor de browser: de plekken, en de namen die klaarstaan.
- **Een `StatCard` met een ? en een link** heeft de link op de naam, uitgerekt over de kaart: een knop staat nooit in een link.
- **Wie opnieuw is gevraagd, wacht weer (0127).** Verschuift of vervalt een shift, dan vervalt het antwoord (0124). Wacht op antwoord telt iemand zolang een komende shift geen geldend antwoord van hem heeft, zoals de melding van 0124.
- **Nieuwe namen, de oude bleven eerst staan:** `start_tasks` en `start_overview` naast `start_items` (0058) en `start_figures` (0087); die twee zijn weg in 0128 (3.189). De app op de laptop gebruikt het project zelf; zo kan 0126 erin zonder dat de live site verandert, en ziet Pascal het nieuwe Startpunt met echte gegevens voordat het live gaat. De oude twee gaan weg in een migratie na het live zetten van de app.

### 3.189 Projecten in E (31-12, O.44, migratie 0128)

Gebouwd aan de hand van `proef/bedrijf/projecten.html`.

- **De lijst is de Accordion list,** met de kolommen Project, Periode en plaats, Stand, Plekken en Wat op je wacht, en de breedtes van de proef. Op een telefoon staan de kolommen onder de naam. Tekst loopt door op een tweede regel, hij wordt niet afgekapt.
- **Wat op je wacht is een ding, als link naar die stap:** namen om uit te kiezen en Planning bevestigen gaan naar Inplannen, dossiers die bij jou liggen naar Dossiers, open plekken naar Uitvragen, in die volgorde. Geweest en Archief hebben niets dat wacht. Open staat dezelfde stap als knop naast Project openen.
- **Kiezen en Planning bevestigen tellen zoals op het Startpunt:** `project_places` gebruikt `start_names`, en de regel van Planning bevestigen staat in een functie, `planning_confirmable`, die `start_tasks` en `project_places` allebei aanroepen.
- **Open plekken tellen vanaf vandaag** (`open_ahead`), zoals het Startpunt (0127): een lege plek op een voorbije dag vraagt niets meer. De balk en het open deel tonen het hele project.
- **Eén balk zoals .toolbar in de proef**, op aanwijzing van Pascal (31-12): de tabs als subtabs (de gekozen lichtpaars), dan het zoekveld Zoek project met een vergrootglas (`TextInput` met `search`, 220 breed, 32 hoog; de naam voor een schermlezer is Zoek op naam, plaats of referentie), en twee keuzes Alle periodes en Alle standen (`Select` klein). De periode is Deze maand of Komende 3 maanden, gerekend vanaf de eerste van deze maand, zodat Geweest ook iets toont. Op 768 en 375 loopt de balk door zoals in de proef. De waarden staan in het adres via useListParams. Hier geen FilterBar: met twee keuzes is een knop Filter met een paneel een stap te veel. Een lijst met meer filters houdt de FilterBar (3.115).
- **De tabs tonen hun aantal.**
- **Een bestaande functie aangepast, geen nieuwe:** `project_places` geeft ook shifts, dagen, `to_choose`, `can_confirm` en het contact op locatie. `start_items` en `start_figures` zijn weg, want het Startpunt leest sinds 0126 `start_tasks` en `start_overview`.
- **Het open deel heeft vier kolommen,** zoals de proef: Plekken, Dossiers, Kosten en Projectleider. Is er niets, dan zegt de kolom dat: Nog geen dossiers, Nog geen raming, Nog geen projectleider. Kosten ziet alleen Eigenaar en Planner; tot O.54 de raming bouwt, staat er Nog geen raming (besloten door Pascal op 31-12).
- **Niet in deze stap:** de raming zelf (O.54), en de knop Een eerder project hergebruiken in een lege lijst, die een keuze uit projecten vraagt en bij Dupliceren hoort (O.45).


### 3.190 Opzet nagelopen naast de proef (31-12, Pascal)

- Een rol heeft een knop Verwijderen in plaats van Meer: het menu had maar één keuze. Het venster en de weigering bij mensen die al gevraagd zijn blijven zoals in 3.186.
- Rol toevoegen, Dag toevoegen, Shift toevoegen en Document toevoegen hebben een plusteken, zoals in de proef.
- Een document in de kaart Documenten begint met een tegel PDF.
- Lege dagen die op elkaar volgen staan samen als één regel, `di 16 tot vr 19 feb · Geen werk op 4 dagen` (`dayRuns` in ProjectDaysTab). Open staat elke dag met Shift op deze dag en Dag laten vervallen; een losse lege dag tussen werk blijft een eigen regel. Zo leest een project met opbouw op 15 februari en afbouw op 22 februari als twee werkdagen met een rustige week ertussen. Uitvragen en Inplannen gaan per shift, de periode blijft 15 tot 22.
- De functies van Planning (planningHandler in `_shared/planning.ts`: save-shift, copy-shifts, change-schedule, plan-member, clear-assignment, set-assignment-role, add-booking-shifts, confirm-planning, answer-shifts, decide-replacement) antwoorden zodra de wijziging staat, en mailen daarna met `EdgeRuntime.waitUntil`, zoals submit-signature. Gemeten op 31-12: de wijziging zelf duurde 0,3 seconde, en de planner wachtte tot 16 seconden op het opzoeken van de mails. Dat kwam doordat elke open tab op hetzelfde moment alles opnieuw las, op de kleinste server. Het antwoord heeft daardoor geen `mailed` meer; geen scherm gebruikte het.

### 3.191 Project aanmaken en bewerken in E (31-12, O.45, migratie 0129)

Gebouwd aan de hand van `proef/bedrijf/project-aanmaken.html`, `project-bewerken.html` en de vensters in `proef.js`.

- **Het formulier heeft drie kaarten, zoals de proef:** Het project (naam, eerste en laatste dag met Met op- en afbouw onder de laatste, Eigen referentie, Eindklant, de Stand met een ?, en Begroting voor inhuur), Waar (Locatie, Plaats, Adres, Werkland) en Wie er leidt (Projectleider en Contact op locatie). De Stand en de begroting ziet alleen Eigenaar en Planner.
- **Projectleider is één keuze,** de collega's en Geen. In de database kan een project meer leiders hebben; een formulier dat de keuze niet aanraakt, laat ze allemaal staan. Het veld staat er ook als er nog geen collega's zijn, met alleen Geen.
- **Begroting, adres en contact staan niet op `projects`,** want iedereen die het project mag lezen, leest die rij. `project_budgets` is alleen te lezen voor Eigenaar en Planner; een projectleider krijgt geen rij en `project_detail` geeft hem `null`. `project_site_details` (adres en contact op locatie) is te lezen voor wie het project beheert en voor wie er een geaccepteerde klus op heeft. De kolommen `contact_*` van `projects` zijn weg; `project_contact` leest de nieuwe tabel. Een leeg adres en contact halen de rij weg.
- **Begin met een eerder project** staat boven het formulier. Een keuze vult alles behalve de periode. Project aanmaken maakt het dan met `duplicate_project`, met de rollen, de dagen met shifts en de documenten. Daarna gaat het naar Opzet van het nieuwe project, net als een gewoon nieuw project. De oude weg met `?van=` en Wat gaat mee is weg, met `project_duplicate_source`.
- **Dupliceren in Meer is een venster:** de naam, de eerste dag (standaard 364 dagen later, dus dezelfde weekdag een jaar later), de regel De dagen schuiven mee, Ook de documenten meenemen (aan) en Dezelfde mensen klaarzetten in Uitvragen (uit). Klaarzetten maakt een concept van een uitvraag met de mensen die voor het oude project gevraagd zijn en nog actief verbonden zijn, en verstuurt niets. Het nieuwe project staat in Optie.
- **Een gekopieerd document deelt het bestand** met het oude project. `delete_project_as` haalt daarom alleen bestanden weg die geen ander document meer gebruikt.
- **Project verwijderen vraagt eerst wat:** Archiveren of Het project en alles wat eraan hangt. De proef zegt Alleen het project; dat kan niet zonder het andere weg te halen, dus is de eerste keuze Archiveren (besloten door Pascal, 31-12). Bij allebei eerst Typ {naam} om te bevestigen. Een project in het archief heeft alleen de tweede keuze.
- **Geen mail bij verwijderen.** De proef zegt dat iedereen bericht krijgt; `delete-project` mailt niet en de zin Er gaat geen mail uit blijft. Dat is de eenvoudigste keuze die bij 3.141 past.

### 3.192 Een rol in E (31-12, O.48, migratie 0130)

Gebouwd aan de hand van `proef/bedrijf/rol.html`.

- **Een pagina, geen venster.** De rol op een project (`/projecten/:id/rollen/:roleId` en `/nieuw`) en de rol van het bedrijf (`/instellingen/rollen/:roleId` en `/nieuw`) gebruiken hetzelfde scherm, `RoleScreen`. Bij Onze rollen staat er geen Per shift. De routes staan los van de tabs van het project, zodat de pagina de hele breedte heeft. `RoleEditDialog`, `RoleForm`, `RoleSummary`, `RoleQuestions`, `AddRequirementDialog`, `WorkRoleDialog`, `CertificatePicker` en `roleSchema` zijn weg.
- **Opslaan bewaart alles in een keer.** `save_project_role` en `save_work_role` nemen naam, aantal, certificaten en antwoorden samen. `keep_work_role` en `add_role_requirement` zijn weg. Alleen de rol op een klus in een keten (E11 8a) bewaart elk antwoord meteen, met `answer_role_question`, en een toelichting na een korte pauze.
- **Een naam is genoeg om op te slaan** (besloten door Pascal, 31-12). De balk noemt de open vragen.
- **De antwoorden van een rol van het bedrijf staan bij die rol,** in `work_role_answers` (besloten door Pascal, 31-12). Een nieuwe rol op een project krijgt ze als voorstel. Een wijziging op een project verandert de rol van het bedrijf niet.
- **Een nieuwe rol van Eigenaar of Planner komt ook in Onze rollen.** Van een projectleider alleen op het project. Een naam die al bestaat, geeft `name_taken`.
- **Certificaten als labels.** De gekozen met een kruisje, daaronder de eerste acht soorten om toe te voegen, Nog {n} certificaten voor de rest, en Anders. Zijn er al mensen uitgenodigd, dan staan de naam en de bestaande certificaten vast; toevoegen kan.
- **Bij openen scrolt de pagina niet naar de open vraag.** Pas als je zelf een vraag opent of beantwoordt, komt de volgende in beeld.


### 3.193 De stand per shift in Uitvragen (31-12, migratie 0131, Pascal)

De planner ziet per shift een woord, wat er ook achter zit (besloten door Pascal, 31-12).

- **Gevraagd, nog geen antwoord:** nog geen antwoord. Ook als zijn ja verviel omdat de tijd van de shift veranderde: dan is hij opnieuw gevraagd (0124), en `ask_answers` laat dat antwoord weg (0131).
- **Kan** of **Kan, {start} tot {end}:** hij zei ja. **Kan niet:** hij zei nee.
- **Vervallen:** de planner liet de ja gaan, met Niet akkoord. **Verlopen:** de ja is over zijn datum zonder dat er iets mee gedaan is.
- **Ingepland** en **Dit keer niet** blijven. De regel staat op een plek, `answerWord` in `asks.ts`, voor de rij en voor Vraag aanpassen.
- **Vraag aanpassen werkt altijd met de nieuwste stand.** Bij openen haalt het de uitvragen opnieuw op, en veranderen ze terwijl het open is, dan begint het venster opnieuw. Elke shift die eraf gaat, staat erbij ("{shift} gaat eraf. {naam} hoort dat"), ook zonder antwoord.
- **Een ? bij Wie je vroeg** legt de woorden uit, een per regel (`AnswerWordsTip`). De lijst met shifts kijkt naar zijn eigen breedte, niet naar die van het scherm: in een smalle kolom staat de tijd onder de shift, zodat een naam nooit midden in een woord breekt.

### 3.194 Herinnering sturen en Opnieuw vragen (31-12, migratie 0132, Pascal)

Vanuit Wie je vroeg kan de planner bij een zzp'er herinneren en opnieuw vragen (besloten door Pascal, 31-12).

- **Herinneren** staat bij wie nog een shift heeft die komt, zonder antwoord dat de planner ziet. Dus ook bij wie op een deel antwoordde, en bij wie na een gewijzigde tijd of Opnieuw vragen weer moet antwoorden. Een keer per dag, zoals eerst. De datum voor het antwoord telt niet mee: bij een uitvraag per project kan hij daarna nog antwoorden.
- **Opnieuw vragen** staat er als een gevraagde shift die nog komt Kan niet, Vervallen of Verlopen zegt. Een venster toont die shifts met een vinkje; zijn antwoord daarop vervalt, de planner ziet weer Gevraagd, nog geen antwoord, en hij krijgt `mail.ask.again` en antwoordt opnieuw (`askAnswer.state.again`). Het loopt via `update-ask-recipient`, de functie van Vraag aanpassen; er komt geen nieuwe functie bij.
- **Is de datum voor het antwoord voorbij,** dan vraagt het venster eerst een nieuwe. Die geldt voor de hele uitvraag, en de links gelden tot die dag.
- De marker is `inquiry_responses.asked_again_at`. Hij telt zolang `decided_at` dezelfde tijd heeft: een nieuw antwoord of een latere wijziging maakt hem vanzelf ongeldig.

### 3.195 Vragen om namen te delen (31-12, migratie 0133, Pascal)

Bij een partij met mensen die zijn crew niet zichtbaar maakt, ziet de planner in Mensen of plekken vragen toch het veld Namen die je graag ziet (besloten door Pascal, 31-12).

- Klikt hij erin, dan staat eronder `{supplier} deelt nog geen namen met je.` en een vinkje `Vraag {supplier} om de namen te delen`. Er opent geen lijst (`MultiPicker listless`), zodat niets over het vinkje valt.
- Het vinkje gaat mee met de uitvraag, ook in een concept en bij een partij die erbij komt in een uitvraag die al liep. Het staat op `inquiry_supplier_lines.ask_names`; bij versturen zet de database `crew_requests.names_asked_at`, alleen als de crew dan niet zichtbaar is.
- De leverancier krijgt een zin extra in `mail.ask.supplierNew` (`mail.ask.supplierNew.names`), of in `mail.crew.requestMore` als hij plekken bijkrijgt in een aanvraag die er al was, en op de aanvraag een melding met een knop naar zijn afspraken (`/netwerk/afspraken`), waar de schakelaar Mijn crew zichtbaar voor deze opdrachtgever staat.
- Wie je vroeg zegt `Je vroeg om de namen te delen.` Zodra de crew zichtbaar is, verdwijnen die regel en de melding vanzelf: `namesAsked` is `names_asked_at` gezet en de crew niet zichtbaar. Er is geen nieuwe functie; de vijf bestaande zijn aangepast.
- De pagina's van de leverancier krijgen later hun vorm; dit is alleen de vraag (Pascal, 31-12).

### 3.196 Inplannen zoals de proef (31-12, migratie 0134, Pascal)

Inplannen (`ProjectTeamTab.tsx`) heeft de vorm van `project-inplannen.html`: links Plekken per shift, rechts Wie kan, onderaan de vaste balk met Planning bevestigen (O.50, besloten door Pascal, 31-12).

- Een open plek opent een menu met wie ja zei op die shift, de namen die een leverancier gaf (`via {supplier}`) en de eigen mensen. Wie andere afspraken vraagt of wiens ja vervallen is, staat er niet in. Wie andere afspraken vraagt, heeft in Wie kan een link Antwoorden naar Uitvragen.
- Eigen mensen kun je inplannen zonder ja (3.99): `plan-member` blijft zoals het was. Dit vervangt de zin Geen plek zonder ja voor `plan_member` in de rij O.50 van het OMBOUWPLAN. Een zzp'er naar een andere rol verplaatsen kan alleen naar een rol waar hij op die shift ja op zei: `set_assignment_role` geeft dan `no_yes`.
- Een plek met iemand opent een menu: Vast maken op deze shift, Vast maken op al zijn shifts, Rol wijzigen, Van de plek halen, en bij een zzp'er Shifts en klus, dat zijn paneel opent. `confirm_planning` neemt daarvoor een lijst plekken (`p_assignments`); alleen die worden vast en het project houdt zijn stand tot de hele planning bevestigd is. Een zzp'er wacht nog op zijn dossier tot O.51.
- Kies je iemand voor een open plek of sleep je hem erheen, dan staat de naam meteen op de plek, gestippeld met Voorlopig, terwijl het opslaan en het opnieuw lezen van de planning lopen (1 tot 2 seconden). De naam gaat weg zodra de pagina de nieuwe planning toont, of meteen als het opslaan niet lukt. Vast maken staat alleen bij wie op de plek staat en geantwoord heeft (niet bij Uitgenodigd of Aangevraagd). Iedereen op een plek sleep je terug naar Wie kan: Wie kan krijgt een gestippelde rand met Laat los om {naam} van de plek te halen, en loslaten doet hetzelfde als Van de plek halen. Alleen eigen mensen sleep je naar een andere plek; bij een ander zegt een melding dat het via Wie kan gaat. De uitleg van het bord staat achter de ? bij Plekken; confirm-planning mag 300 keer per uur, omdat Vast maken nu per plek gaat.
- Een planner die zichzelf als eigen medewerker inplant, eraf haalt of vast maakt, krijgt daar geen melding van (`plan_member`, `clear_assignment`, `confirm_planning` laten `p_actor` weg; N913). Doet een ander het, dan wel.
- Staat iemand met een ja nog nergens, dan staat bovenaan een melding met de namen en Toon ze, dat Wie kan naar hen laat springen.
- Weg uit Inplannen: Per dag, Per persoon, de selectiebalk, het paneel Wie zet je op deze plekken, de lijst Afgewezen en geannuleerd (de reden staat in de melding en de Historie), de tekst Wacht op dossier op een plek (Dossiers toont het, en Vast maken zegt het), het voorstel van een vervanger op de open plek (het blijft in Wat op je wacht), en iemand uit het netwerk inplannen zonder ja. De edge function `add-booking-shifts` wordt door de app niet meer gebruikt; hij blijft tot OG Opruimen.
- Niet gebouwd: de kaart Raming (komt met Kosten, O.54) en Naar een ander project. Prijzen staan niet in het menu van een plek.


### 3.197 Inplannen is een puzzel, vastleggen verstuurt (31-12, Pascal)

Pascal beschreef de flow van Uitvragen naar Inplannen. Dit gaat voor 3.135 (de rij Akkoord: niet meer de klus meteen geaccepteerd bij op de plek zetten), 3.136 voor de namen van een leverancier, en voor 3.196 waar die over berichten gaat. FLOWS PL-1 en PL-3 zijn bijgewerkt.

- Uitvragen is nooit definitief. De zzp'er antwoordt zelf; de crew-leverancier vraagt eerst zijn eigen mensen en zet hun antwoord daarna door. De planner ziet de terugkoppeling in Uitvragen.
- Inplannen is een puzzel. De planner schuift vrij met iedereen: zzp'ers, namen van een leverancier en eigen personeel, van dag naar dag en heen en terug naar Wie kan. Zolang iemand voorlopig staat, gaat er geen mail en geen melding uit, naar niemand. Een ja blijft gelden zolang de voorwaarden van de zzp'er zeggen; wie van een plek gaat, staat weer in Wie kan. Wie kan toont iedereen met een ja, ook wie al ergens staat (Op 1, Op 2).
- Voorlopig ziet de persoon zelf wel, zonder melding: bij zijn antwoord staat voorlopig ingepland op die dagen. Schuift de planner hem weg, dan staat het daar niet meer.
- Vastleggen per persoon: klik op de naam, Vastleggen, en kies alleen deze dag of alle dagen waarop hij staat. Ook voor eigen personeel. Alleen die persoon krijgt dan bericht; bij een zzp'er ontstaat dan de klus, geaccepteerd, en daarna zijn dossier.
- Iedereen vastleggen: een knop die iedereen vastlegt die nog voorlopig staat. Wie al vastlag, krijgt geen tweede bericht. Tegelijk krijgt wie ja zei en nergens staat bericht dat hij dit keer niet nodig is.
- Vastleggen mag altijd, ook als het project nog een Optie is.
- Afmelden: zoals vastleggen, per persoon, voor deze dag of alle dagen, bij iedereen op een plek, voorlopig of vast. Altijd met bericht: hij is niet nodig op die dagen. Zijn ja op die dagen vervalt, dus hij staat daar niet meer in Wie kan. Slepen naar Wie kan blijft zonder bericht.
- Verandert er iets aan tijden, dagen, shifts of aantallen, dan past de planner de uitvraag aan in Uitvragen, voor iedereen of per persoon, en stuurt hem opnieuw. Het rondje begint opnieuw.
- Intrekken gebeurt alleen in Uitvragen, niet in Inplannen: geen Plek intrekken en geen Aanvraag intrekken in het menu van een plek. In Inplannen is er schuiven, Vastleggen en Afmelden.
- Ziek of afgemeld: een vervanger zoekt de planner via Uitvragen en Inplannen. Een zzp'er of crew-leverancier kan zelf iemand voordragen (PL-3).

Mijn keuzes bij het bouwen (0134, O.50), waar de documenten niets zeggen:

- Slepen naar Wie kan en Van deze plek halen gelden alleen zolang iemand voorlopig staat. Wie vast staat, heeft bericht gehad; die gaat er alleen af met Afmelden. De pagina zegt dat als je een vaste naam wegsleept.
- Vast is alleen wat de planner vastlegde (01-01, Pascal). Een ja of een geaccepteerde klus is nog niet vast: de planner heeft het laatste woord. Een plek op een geaccepteerde klus die nog niet is vastgelegd, van voor 0134 of uit Inhuren, schuift dus ook zonder bericht (0135).
- Afmelden op de laatste shift die een geaccepteerde klus nog heeft, is de klus annuleren. Dat gaat zoals altijd via zijn paneel (E4.1), met de reden.
- Ontbreken bij Vastleggen de voorwaarden van een zzp'er, dan blijft zijn plek voorlopig. De planner hoort hoeveel.
- Eigen personeel krijgt bij Vastleggen de melding Je bent ingepland, niet eerder.
- Wordt een shift verplaatst, dan gaat een voorlopige plek erop stil weg, met een lege voorlopige klus. De persoon staat weer in Wie kan voor de dagen waarop zijn ja nog geldt.
- Na Vastleggen volgt het dossier zoals voorheen: de klus vraagt de handtekeningen. Planning bevestigen wacht daar niet meer op.
- Iedereen vastleggen (01-01, Pascal): de knop heet Iedereen vastleggen, niet meer Planning bevestigen; het is hetzelfde. De balk onderaan zegt hoeveel er vast staan. Staat niemand meer voorlopig en hoeft niemand te horen dat hij niet nodig is, dan staat er Iedereen staat vast en is er niets te doen. De lege klus achter een voorlopige plek staat niet als concept in Wat op je wacht: die gaat mee met vastleggen.
- Uitvragen zegt per shift Ingepland · voorlopig of Ingepland · vast, bij een zzp'er en bij de namen van een leverancier (migratie 0137). Vast is hij pas als de planner hem vastlegt.
- Na de review (01-01, migratie 0138): staat hij niet meer op die shift (afgezegd, afgemeld, klus weg), dan staat er alleen Ingepland, geen voorlopig. Zet de leverancier een andere naam of geen naam op een vaste crew-plek, dan is die plek niet meer vast en kiest de planner opnieuw. Iedereen vastleggen sluit elke open ja, maar Dit keer niet gaat alleen naar wie op geen enkele plek van het project staat. De knop telt zoals het venster: wie vastgelegd kan worden, ook boven het aantal, en wie nergens staat. Een concept zonder voorwaarden blijft in Wat op je wacht, want vastleggen laat het een concept.
- Wie kan, zoals gebouwd (01-01, Pascal, migratie 0136): iedereen met een ja blijft staan, ook wie al ergens staat, met Op N achter de naam. Onder de naam staat een blokje per shift waarop hij ja zei of waarop hij staat: gevuld staat hij erop, open nog niet, met de shift erbij als hij op een dag twee shifts heeft. Andere tijden staan eronder. Een ja telt als geplaatst zolang zijn plek op die shift er is (slot_holds, zoals project_places telt); een afgezegde shift of een klus die weg is, is geen plek. Een ja op een shift waar hij al staat, ook voor een andere rol, wacht niet op Laten weten en vervalt niet. Crew van een leverancier heeft dezelfde keuzes als een zzp'er, ook Vast maken en Afmelden voor al zijn shifts: dat zijn de plekken met dezelfde naam van dezelfde leverancier. Rol op deze shift staat alleen bij je eigen mensen. Je eigen mensen op een plek als zzp'er of crew herken je aan wie ze zijn (het profiel), niet aan de naam.

### 3.198 Klopt en Alles klopt bij de elf vragen (01-01, Pascal)

Dit gaat voor O.48, waar nalopen alleen kon door hetzelfde antwoord opnieuw te kiezen en Alles klopt voor dit project was vervallen.

- Het bedrijf beantwoordt de elf vragen een keer per rol, in Onze rollen. Zet de planner de rol op een project, dan staan de antwoorden er als Na te lopen. Hij kijkt alleen na of er voor dit project een afwijkt.
- Een vraag Na te lopen opent met het antwoord al gekozen, met daaronder Klopt. Klopt maakt er een antwoord voor dit project van en opent de volgende vraag die nog open of na te lopen is. Een ander antwoord kiezen mag ook.
- In de kop van De elf vragen staat Alles klopt zolang er iets na te lopen is. Die loopt alle voorstellen in een keer na met hun antwoord. Op een project en in Onze rollen telt dat als wijzigingen en gaat het pas door met Opslaan; op de klus van een zzp'er gaat elk antwoord meteen, zoals daar elke keuze.
- In het dossier loopt de planner de vragen per persoon nog een keer na met Ik heb alles gelezen, en beantwoordt hij vraag 12 en 13 over de persoon. Dat blijft zoals het was.

### 3.199 Bevestigen los van het dossier (01-01, O.51, migratie 0139, Pascal)

Dit vervangt in 3.139 dat een zzp'er pas na tekenen klaar is en dat de laatste handtekening zijn plekken vastzet, en in 3.134 dat bevestigen op een afgerond dossier wacht. Pascal: de planner heeft het laatste woord (3.197).

| Onderwerp | Keuze | Waarom |
|---|---|---|
| Wanneer iemand vast is | Als de planner hem vastlegt, per persoon of met Iedereen vastleggen. Of zijn dossier af, vastgelegd of getekend is, telt niet | Vast is wat de planner vastlegt |
| De handtekening | Maakt de opdrachtbevestiging getekend en mailt wie tekende, zoals altijd. Ze zet niemand vast en stuurt geen `planning_confirmed` | Anders wordt iemand vast zonder dat de planner het deed |
| Wie voorlopig staat en tekent | Blijft voorlopig tot de planner hem vastlegt | Zelfde reden |
| Een ingetrokken bevestiging | Wie vast staat, blijft vast; vastleggen van het dossier maakt een nieuwe bevestiging | Het dossier legt vast hoe het was afgesproken, het houdt de klus niet tegen |
| Wat de planner ziet | Inplannen en Dossiers noemen geen wachten op het dossier meer. Bij Dossiers staat wie nog moet tekenen, met Herinneren | Tekenen is werk van het bedrijf, naast de planning |
| Wat de zzp'er ziet | Bevestigd zodra hij is vastgelegd. Bij Je dossier op de klus een ? dat het dossier werk van het bedrijf is en de klus niet tegenhoudt (`job.dossier.tip`) | De proef |
| Weg | `confirm_booking_places`, `booking_dossier_done`, `assignment_wait`, `assignment_waits_dossier`; in `project_planning` `waitingDossier` en `waiting` | Niets gebruikt ze meer |
| Nog niet | De zin op Te ondertekenen dat de klus ook zonder handtekening doorgaat: het paginaframe heeft nog geen ? naast de titel. Die komt met de pagina van de zzp'er | Geen wijziging in het gedeelde frame binnen deze stap |

### 3.200 Afronden zoals de proef, en antwoorden die later komen (01-01, O.62, migratie 0140, Pascal)

Pascal: de eerste keer Afronden stonden de elf vragen nog open, na het beantwoorden sprong het scherm naar Opzet, en daarna was onduidelijk wat er nog moest. Dit vervangt in E09 dat vraag 12 en 13 een per scherm staan en de knop Bekijk de uitkomst heet.

| Onderwerp | Keuze | Waarom |
|---|---|---|
| Later ingevulde antwoorden | Slaat de planner onder Onze rollen antwoorden op, dan komen ze als Na te lopen bij elke rol op een project van die rol die nog geen antwoorden heeft (`save_work_role`). Een rol op een project met eigen antwoorden blijft zoals hij is | Een rol op een project die leeg bleef, had anders nooit antwoorden |
| Terug naar Afronden | Stuurt Afronden je naar de pagina van een rol, dan brengen Opslaan en Annuleren je terug naar Afronden van die persoon (`?afronden=` met de klus), niet naar Opzet | Je was bezig met die persoon |
| Kop | Afronden · naam, eronder rol, project en de dagen van zijn klus (`dossier_completion` geeft `startsOn` en `endsOn`) | De proef |
| Stap 2 | Vraag 12 en 13 staan er meteen, elk als regel met de vraag, wat de intake zegt en de drie keuzes. Een keuze bevestigt hem | Je ziet in een keer wat er nog moet |
| De knop | Bevestigen en uitkomst zien | Zegt wat hij doet |
| Nog niet | Anders bij naam uit de proef | Er zijn nog geen gegevens voor |

### 3.201 Dossiers per partij (01-01, O.53a, migratie 0141, Pascal)

Pascal: Bouw O.53a, de tab Dossiers zoals de proef. Dit vervangt in E4.1 de lijst per rol, het overzicht Begroot tegenover gepland met Planning bevestigen (dat staat sinds 3.197 in Inplannen) en de pagina Persoon inhuren (E6).

| Onderwerp | Keuze | Waarom |
|---|---|---|
| De lijst | Per partij met wie het bedrijf afspraken heeft: wie een geaccepteerde klus van het bedrijf zelf heeft, geen klus onder een klus en geen crewaanvraag. Eigen medewerkers en de mensen van een leverancier staan in Inplannen | De proef; zij hebben geen dossier met het bedrijf |
| Lezen | Een functie `project_parties`, alleen voor wie de klussen beheert, zonder uitkomst en zonder prijs (N918, N919), met alleen de documenten van het eigen bedrijf (N920). De stand komt uit `booking_step_inputs`, zoals overal | Een plek voor de stand |
| Via {naam} | De partij zelf en wie meekomt, met hun documenten. Geen zelf, loonlijst of zzp'er bij de regels. Herinner komt in O.53b (3.202) | Wie meekomt, regelt de partij zelf. Tegenspraak 41 met de proef, opgelost in het voordeel van minder |
| Afgemeld | Wie voor al zijn shifts is afgemeld, staat als afgemeld, zonder knop, en telt niet in Wat op je wacht | Zoals tot nu, onder Afgemeld |
| Documenten | De kaart van E4.2 naast Via, met Naar Opzet. Zonder documenten geen kaart | Toevoegen gebeurt in Opzet |
| Keten en Buitenland | Blijven als onderdeel onder de tab, als ze spelen | Er is nog geen andere plek; Pascal kiest later |
| Persoon inhuren | De pagina is weg. `/projecten/:id/inhuren` is gemaild en opent Uitvragen, zonder de oude query. `CrewHirePage` blijft. Een concept afmaken en Opnieuw uitnodigen na annuleren openen het paneel Persoon inhuren over Inplannen, met de gegevens van die klus. Inhuren vanuit het netwerk opent Uitvragen met die persoon al gekozen (`?verbinding=`) | Uitvragen is de weg om iemand nieuw te vragen; een concept of een kopie heeft al zijn eigen gegevens |
| Table | Een bouwsteen in `core/ui`, eerst hier gebruikt (O.41a) | De proef |
| Later | Klaarzetten en de melding twee dagen voor de eerste shift (O.53b) | Aparte stap |

### 3.202 Klaarzetten, Herinner via de partij en de melding voor de eerste shift (01-01, O.53b, migratie 0142, Pascal)

Pascal: Bouw O.53b. Dit vult 3.201 aan: Via {naam} krijgt toch Herinner, via de partij.

Het verhaal. De planner ziet bij Per partij ook wie ja zei en nog nergens staat. Met Klaarzetten maakt hij het dossier van die zzp'er al in concept, met de antwoorden van de rol. Er gaat geen bericht en de zzp'er ziet niets; pas als de planner hem inplant en vastlegt, gaat het zoals altijd (3.199). Bij Via {naam} stuurt de planner met Herinner {naam} een melding en een mail naar de partij, met de namen van zijn mensen die nog moeten tekenen. Twee dagen voor de eerste shift van het bedrijf krijgen eigenaar en planner een melding en een mail als er nog een dossier niet rond is of een document open staat.

| Onderwerp | Keuze | Waarom |
|---|---|---|
| Klaarzetten | Een regel per zzp'er met een open ja die op geen plek staat, alleen voor eigenaar en planner. De knop maakt een klus in concept met een dossier en de antwoorden van de rol (`prepare_dossier`, een functie in de database). Geen bericht, geen gratis dossier, niet in de planning. Daarna staat er Klaargezet | De proef; een concept verstuurt niets, dus een functie in de database is genoeg |
| Open vragen | Heeft de rol nog open vragen, dan zegt de regel dat en staat er Vragen nalopen, naar de rol | Een dossier zonder antwoorden is niet klaar |
| Andere voorwaarden | De regel zegt dat hij andere voorwaarden vraagt; klaarzetten kan, beslissen doe je in Uitvragen | Beslissen over voorwaarden staat in Uitvragen (3.193) |
| Weg | Het klaargezette dossier gaat weg als zijn ja vervalt, de voorwaarden worden geweigerd, Dit keer niet wordt gekozen, de uitvraag sluit of hij uit de uitvraag gaat. Het blijft als hij van zijn laatste plek gaat | Zonder ja is er niets om klaar te hebben; van een plek gaan kan weer terug |
| Een regel per persoon | Een regel per zzp'er, ook als hij op twee uitvragen van het project ja zei. Alleen met een verbinding die loopt | Twee regels voor een persoon is verwarrend; met een beeindigde verbinding huur je niet in |
| Weg bij nee | Zegt hij zelf nee of verloopt zijn antwoord, dan gaat het klaargezette dossier meteen weg, niet pas de volgende ochtend | Het overzicht klopt meteen |
| Inplannen | Wie klaargezet is en ingepland wordt, krijgt dezelfde klus met het dossier, ook vanuit een andere uitvraag van het project. Bij de eerste plek houdt de klus alleen de rollen waarop hij staat; de antwoorden komen dan opnieuw van die rollen. De antwoorden van de andere rol blijven bij die rol van het project | Geen tweede klus en geen dossier voor een rol die hij niet doet |
| Verschillende vragenlijsten | Zei hij ja op rollen met een andere vragenlijst, dan kan klaarzetten niet; de regel zegt dat het dossier komt bij inplannen en vastleggen | Een dossier heeft een vragenlijst |
| Dossiers van het bedrijf | Een klaargezet dossier telt niet mee in het overzicht Dossiers van het bedrijf | Het is nog geen klus |
| Herinner {naam} | Bij Via {naam}, voor eigenaar en planner, als iemand van zijn mensen nog moet tekenen. Een melding en een mail (groep dossier) naar de partij, met de namen. Een keer per dag per partij. Het loopt via de bestaande functie `remind-signature`, met `bookingId` in plaats van `requestId` | De partij regelt zijn mensen zelf; Kordis vraagt het via hem. Zo lost het tegenspraak 41 met de proef op. Een eigen functie kan niet: het project zit aan het maximum van 101 functies van het abonnement, en een bestaande functie aanpassen gaat voor |
| Twee dagen voor de eerste shift | Een melding en een mail (altijd) naar eigenaar en planner als er nog iets open is, een keer. Onder Hoe het staat staat een zin die dat zegt | De proef; een termijn komt altijd aan |
| Namen | De soorten `dossier_documents_reminder` en `deadline_dossier_open` | Zoals de andere herinneringen en termijnen |

### 3.203 Kosten, zonder reis (01-01, O.54, migratie 0143, Pascal)

Pascal: Ja, zonder reis. De tab Kosten komt nu; de reis wordt een eigen stap, als er een dienst voor routes gekozen is.

Het verhaal. Eigenaar en planner openen Kosten bij een project. Bovenaan staan vier tegels: de begroting, wat de mensen op de plekken nu kosten, wat het wordt als alle plekken gevuld zijn en hoeveel plekken nog open zijn. Daaronder per persoon de prijs uit de afspraak, de uren, de toeslagen en het totaal, met Samen eronder. Het telt mee zodra iemand voorlopig op een plek staat. Kordis rekent alleen met de afspraken en stelt geen prijs voor. Niemand krijgt een melding of mail; een projectleider en een medewerker zien de tab niet. In Inplannen staat boven Wie kan een kaartje Raming voorlopig, dat meeloopt met wat je plant, en in Projecten vult de raming het blok Kosten.

| Onderwerp | Keuze | Waarom |
|---|---|---|
| Reis | Staat als reis onbekend en telt niet mee. Een eigen stap later, als Pascal een dienst voor routes kiest (ACTIES-PASCAL) | Zonder route geen afstand, en een schatting zou een prijs voorstellen |
| Toeslagen | Avond vanaf 18:00, nacht van 00:00 tot 06:00, in `app_settings`. Feestdagen in `public_holidays` (NL, 2026 tot en met 2032). Vallen twee toeslagen op hetzelfde stuk tijd, dan telt de hoogste; ze tellen nooit op. Een toeslag per shift telt een keer per shift, in plaats van die per uur als hij hoger is | Zo staat het in de afspraken die de zzp'er voorstelt |
| Eigen tijden | De uren komen uit de plek, met de eigen tijden van de persoon als die er zijn. Avond en nacht gaan op de klok van Amsterdam, ook in de nacht waarin de klok verspringt | Dat is wat hij werkt |
| Prijs per dag en vaste prijs | De prijs komt per plek, want iemand van crew kan op een andere dag een andere rol en prijs hebben. Een dagprijs telt een keer per persoon per dag, de hoogste van die dag; een vaste prijs wordt gelijk verdeeld over zijn dagen, met de rest van de centen op de laatste dag. Een dag zonder tarief telt als nul, bijvoorbeeld voor het tarief van een medewerker begint. Geen prijs op geen enkele dag: geen prijs in de afspraak, en hij telt nergens mee | Zo tellen de dagen in Per dag op tot het totaal |
| Crew | De prijs per rol uit de aanvraag (`crew_request_slots`) en de toeslagen van de aanvraag. De mensen van de leverancier staan als groep onder hem. Een prijs per persoon komt in O.85 | Het bedrijf betaalt de leverancier, niet zijn mensen |
| Keten | Een klus in een keten heeft geen prijs en staat onder de zzp'er met mensen | Wat een schakel zijn mensen betaalt, ziet het bedrijf niet (3.161) |
| Dubbel | Een klus die bij een crewaanvraag hoort, telt niet nog eens | Iedereen telt een keer |
| Eigen medewerkers | Met het tarief dat op die dag geldt (`member_rates`). Alleen de eigenaar ziet het tarief; de planner ziet intern tarief, maar de totalen tellen het mee | Het tarief van een medewerker is voor de eigenaar |
| Alles gevuld | Wat nu staat, plus per open plek het gemiddelde van een gevulde plek | Een raming, geen belofte |
| Boven de begroting | In de kleur van een melding (`text-alert-fg`, de kleur van `.over` in de proef), nooit groen of oranje | Groen en oranje zijn voor de uitkomst van een dossier |
| Exporteren | Een csv uit de browser, met puntkomma, een regel per persoon per dag | Zo opent Excel hem in het Nederlands |
| Projecten | Een eigen functie `project_cost_totals(org)`, zodat `project_overview` niet verandert. Lukt die niet, dan toont de lijst alles en staat bij Kosten Nog geen raming | Anders moest `project_detail` mee veranderen; de lijst is belangrijker dan de raming |
| Wie | Alleen eigenaar en planner. `project_costs` geeft anderen niets; de tab staat niet in hun balk en het adres geeft I2 | Kosten zijn voor wie inhuurt |

### 3.204 Chat en Historie van een project zoals de proef, en Parkeren (01-01, O.55, migratie 0144, Pascal)

**Wie meeleest in de chat.** Iedereen die op een shift van het project staat, ook voorlopig, en ook de crewleden van een leverancier, zoals de proef. Daarbij het bedrijf (eigenaar, planners, projectleiders) en de eigenaar en planners van een leverancier die namen gaf. Wie van zijn laatste shift af gaat, leest niet meer mee; wat hij schreef, blijft staan. Dit vervangt J4 7, waar crewleden en voorlopige mensen niet meelazen.

Dit raakt 3.197. Daar staat dat voorlopig op een plek stil is: geen melding, alleen zichtbaar in het account. Een voorlopige lezer krijgt nu wel meldingen van de chat, hooguit een per uur per chat (3.110), en ziet dus dat hij op het project staat. Het bericht dat hij ingepland is, komt nog steeds pas bij vastleggen. Pascal koos dit in de vraag over meelezen.

**Namen en rollen.** Alleen eigenaar, planner en projectleider zien wie meeleest: het bedrijf met de rol van elk, medewerkers, zzp'ers met hun rol op het project, en per leverancier Via [naam] met zijn mensen achter Toon. De anderen zien het aantal.

**Praktisch naast de chat.** Het adres, Parkeren, wie op locatie is en de eerste shift. Parkeren is een nieuw vrij veld bij de locatie in Opzet (`project_site_details.parking`, hooguit 200 tekens), en staat alleen in de chat als het is ingevuld. Pascal koos "optie": het veld mag leeg blijven.

**De historie over het hele project.** `project_history` is herschreven. Er komen zes tabellen bij in het logboek: shifts, plekken, uitvragen, wie in een uitvraag staat, aanvragen bij leveranciers en de begroting. De filters zijn die van de proef: vijf soorten plus Alles, en Sinds het begin, Laatste 7 dagen of Laatste 30 dagen. Wat een persoon binnen tien minuten met meer mensen of shifts van dezelfde soort deed, wordt een regel met de namen en het aantal. Het aanmaken, bevestigen en archiveren van het project voegt nooit samen. Elke regel linkt naar de stap: Opzet, Uitvragen, Inplannen of het dossier. Geen tarief, geen voorwaarden en geen beschikbaarheid uit een antwoord; de begroting staat bij Was en Nu, want de historie is alleen voor eigenaar en planner.

### 3.205 Het Planbord zoals de proef (01-01, O.58, migratie 0145, Pascal)

Het bord laat zien en verandert niets: geen melding, geen mail. Plannen gebeurt in het project. Dit vervangt in 3.122 de kop, het adres, de filters, de botsing, het bord en de telefoon.

| Onderwerp | Keuze |
|---|---|
| De kop | de titel met direct ernaast de week: Vorige, de week in woorden (11 tot 17 jan 2027), Volgende en Deze week met een rand (secondary). Geen datumveld meer, geen alinea met uitleg. De week staat in `PageShell.beside`, een nieuwe plek naast de titel; andere pagina's gebruiken hem niet en blijven zoals ze zijn. Op een telefoon staat de week onder de titel. Daaronder een regel met de telling, de belangrijke getallen vet, en een ? |
| De telling | 3 projecten in deze week · 62 plekken · 46 bezet · 16 open, waarvan 10 gevraagd · 1 botsing. Bezet is vast of voorlopig op een plek, zonder wie te veel staat. Open is elke plek zonder iemand; gevraagd telt daarbinnen, zoals de proef en C.29. Inplannen telt gevraagd apart (J05 noemt het verschil). Nul botsingen: het woord botsing staat er niet |
| Wat open is | een kaart, de botsing eerst. Open plekken per project, shift en rol over de week samen: 4 open plekken, Festival Zuid · vr 15, za 16 en zo 17 jan · Opbouw · Podiumbouwer. De knop volgt de stand: een ja die nog nergens staat is Inplannen, gevraagd zonder antwoord is Naar Uitvragen, anders Uitvragen. Te veel ingepland houdt een eigen regel |
| Een botsing | de regel noemt de persoon, de dag en beide plekken. De knop opent het project waar hij voorlopig staat (dat los je het makkelijkst op), anders de vroegste shift, met een kleine link naar het andere project. Een botsing van buiten het bedrijf krijgt alleen de knop. Geen keuzevenster meer |
| De kleur | een botsing is donkergrijs omlijnd met het woord Botsing, nooit rood (3.147). De proef is daarop aangepast. Vast is gevuld lila met een lila rand, voorlopig wit met een gestippelde rand. Alleen op het Planbord: de blokjes op Netwerk, Startpunt en Uitvragen volgen in hun eigen stap |
| De filters | een rij: Per persoon of Per project, Zoek op naam, Alle projecten, Iedereen (Eigen medewerkers, Zzp'ers, Crew) en Alles tonen (Alleen open plekken, Alleen botsingen). Het filter op rol valt weg. Het adres: `?week= ?weergave=project ?zoek= ?project= ?wie=staff|workers|crew ?toon=open|botsing`; een oude link met `?open=1` of `?botsing=1` werkt nog, `?rol=` wordt genegeerd |
| Per persoon | een tabel in een kaart, met groepen als rij: Eigen medewerkers, Zzp'ers en per leverancier Via {leverancier}. Onder de naam de toegang (Projectleider, Medewerker), zzp'er, met mensen (de leverancier zelf, bovenaan zijn groep) of via {voornaam}. Een cel toont project, tijden en rol; de stand in woorden staat in de titel en voor een schermlezer |
| Kan | alleen bij een eigen medewerker die die dag nergens staat en vrij is in zijn eigen agenda (Pascal, 01-01). Het bord kijkt daarvoor naar de hele week: ook naar een plek in een project dat een filter verbergt, zodat kan nooit staat op een dag waarop hij ergens anders werkt. Een dag blokkeren, bezet in zijn agenda of een klus bij een ander bedrijf telt ook, zonder waar of waarom. Een nacht die doorloopt neemt de volgende dag mee. Een plek waarvan hij is afgemeld laat hem vrij. Bezet blijft leeg, zonder waarom. Bij zzp'ers en crew nooit kan |
| Eigen tijden | het bord leest een plek altijd zoals de persoon hem heeft, met de eigen tijden van zijn plek als de planner die aanpaste (Pascal, 01-01). Zo staat het in zijn cel, in de regel van de botsing en in Per dag, en zo koppelt het bord twee plekken tot een botsing, net als de controle in de database (`assignment_clash`, die ook zijn agenda en klussen bij anderen leest). Een plek waarvan hij is afgemeld is nooit de andere kant van een botsing. De regel noemt de dag van de plek die de knop opent. `planning_board` geeft daarvoor per plek `startsAt` en `endsAt` |
| Crew | vast en voorlopig zoals een zzp'er. Vast is wat de planner vastlegde, zoals in Inplannen: nieuwe tijden die de leverancier nog niet beantwoordde laten de plek vast (Pascal, 01-01, in plaats van voorlopig). Een wijziging zonder antwoord (`awaiting_times` bij een zzp'er, `crew_change` bij crew) krijgt een stil teken: `GridMark quiet`, een ring met een klokje, en de woorden in de titel. Alleen om te laten zien; de plek blijft vast of voorlopig. Een crewlid is een rij per leverancier en naam. De database geeft bij crew de leverancier en of hij het zelf is (`supplierSelf`), verder niets (J12) |
| Per project | een cel toont de naam van de shift en 3 van 4; een cel met een open plek krijgt een teken (grijs, niet rood). Een project zonder dagen: Nog geen dagen met Naar Dagen |
| Een telefoon | onder 700px (3.122 zei 560): de week op een eigen regel, geen schakelaar, het zoekveld over de hele breedte, Wat open is, en een kaart Per dag met een band per dag en per persoon een regel naar Inplannen. Een lege dag zegt Niemand ingepland |
| De bouwsteen | DayGrid met groepsrijen, niet Table: Table schuift nooit opzij, het bord wel, in zijn kaart. De O.58-regel in het OMBOUWPLAN zei Table |
| Het menu | onder Plannen, zoals het menu nu al is. J05 en PAGINALIJST zeiden Werk |

### 3.206 De agenda van het bedrijf zoals de proef, en de gedeelde kalender (01-01, O.56 en O.57, migratie 0146, Pascal)

Dit vervangt in 3.83 wat een bedrijf krijgt, de weergaven, onthouden op een telefoon, hoe een item eruitziet en een item openen, en in 3.115 het maandraster. De agenda laat zien en verandert niets: geen melding, geen mail.

| Onderwerp | Keuze |
|---|---|
| Wie projecten doet | eigenaar, planner en projectleider van een bedrijf, dezelfde rollen als `manages` in `agenda_items`: de lijst per maand, de ? en de legenda. Een medewerker en een crewlid van een bedrijf krijgen wat een medewerker krijgt, met de lijst van vier weken (01-01, review O.57) |
| Een kalender | `MonthCalendar` en `WeekCalendar` in `core/patterns/calendar`, met `calendarLanes.ts`, voor iedereen. `MonthGrid` en `weekBars` zijn weg. De soorten: `project` (Vast), `voorlopig` (Optie of voorlopig), `klus`, `ja`, `vraag`, `eigen`, en gestreepte dagen voor geblokkeerd. Hoogstens drie banen; wat niet past is +N meer in een eigen rij onder de banen, zodat het nooit achter de derde balk valt (in de proef wel) |
| De kleur | per stand in Maand, Week en Lijst (Pascal, 01-01): Vast een paarse balk met een donkere streep, Optie en Voorlopig een witte balk met een lichte streep en een dunne rand, uit `projectStand`. Zo blijven ze ook naast elkaar op een dag uit elkaar te houden. Geen kleur per project; de kleuren b1, b2 en b3 uit de proef vallen weg. Het helpartikel `agenda-bedrijf` in de proef is daarop aangepast, en noemt Apple niet meer |
| De balk | de naam, daaronder of ernaast bezet van nodig (21 van 31) met een rondje zolang er plekken open zijn, anders het aantal verschillende mensen (16 mensen). Legenda: Vast, Optie of voorlopig, Nog plekken open, met bezet van nodig. Ook voor een zzp'er die inhuurt zolang zijn projecten te zien zijn (niet bij Mijn klussen): zijn projecten hebben dezelfde kleuren. Vast dekt dan ook zijn eigen klus, die dezelfde kleur heeft (01-01, review O.57; G01 noemde de legenda alleen bij het bedrijf) |
| De kop | buiten de kalender, in de module (`AgendaHeader`): ‹ › Vandaag, de periode, voor wie projecten doet een ? met help `agenda-bedrijf`, rechts Maand, Week en Lijst als knoppen met `aria-pressed`. De periode is de maand (januari 2027) of de dagen (11 tot 17 jan 2027, over twee maanden 28 dec 2026 tot 3 jan 2027, met `shortPeriod` en `common.periodShort`). Week N staat er niet meer. Op een telefoon drie regels. `MonthCalendar` heeft een `header` voor later (O.86) |
| De week | zeven kolommen, per dag de projecten als blokken in de soorten van de maand, geen doorlopende balken en geen banen, geen tijden van shifts (zoals de proef, in plaats van G01 10). Een geblokkeerde dag is gestreept zoals in de maand (`blocked` van `WeekCalendar`). Op een telefoon een regel per dag met de dag links in 70 pixels. Vorige en volgende per week |
| De lijst | voor wie projecten doet een maand: een kaart Januari 2027 met het aantal projecten, per project een blokje in de kleur van de stand, de naam, de dagen en rechts de telling; een regel opent Opzet. Onder de projecten zijn eigen shifts van die maand, met de regel uit de lijst van vier weken (`AgendaItemRow`): ze staan ook in de maand en de week (G01 10). Ze tellen niet in het aantal projecten, wel voor leeg (01-01, review O.57; besluit 4 noemde alleen projecten). Zolang de maand laadt geen aantal. Vorige en volgende per maand. Leeg: Niets in deze periode. Een zzp'er en een medewerker houden de lijst van vier weken tot O.73; daar staan de mensen van een project met een puntkomma tussen, omdat een leverancier zelf een komma heeft |
| Een telefoon | tot en met 699 pixels (`phoneQuery`, 3.83 zei 560): bij het openen altijd Lijst, ook als eerder Maand of Week is gekozen (Pascal, 01-01). Daarna wisselen mag, en de keuze wordt bewaard |
| Het venster bij een project | een `Popover` aan de balk in plaats van de Modal `ProjectDialog`: de naam; de eigen mensen (de projectleider eerst, Jeroen Kok · projectleider), dan de zzp'ers, dan per leverancier het aantal (Dijkman Events en 3 mensen als de leverancier er zelf op staat, anders Dijkman Events, 4 mensen; niet "van haar mensen" zoals de proef). Vijf regels, de rest achter {n} anderen. {n} plekken nog open naar Inplannen alleen als er plekken open zijn en hij dat project mag plannen (`canPlan`). Altijd Naar het project, naar Opzet. Nog een klik op dezelfde balk sluit het |
| +N meer | een eigen handeling `onMore(day, anchor)`; zonder `onMore` is het `onDay`, zonder beide gewone tekst. Bij de agenda een venster met alles op die dag; een regel opent wat de balk zou openen, op dezelfde plek, als link of als tekst zoals de balk. Nog een klik op +N meer sluit het. Sluit de kaart van een shift die uit dat venster kwam, dan gaat de focus terug naar +N meer; bij een balk naar de balk |
| Popover | nieuw in `core/ui` (O.56): vast op het scherm onder het anker, links uitgelijnd, omhoog als er onder geen ruimte is, 8 pixels van de rand, hoogstens 70% van het scherm hoog, op een telefoon over de breedte. De focus gaat erin; Esc en een klik ernaast sluiten, en de focus gaat terug naar het anker. Bij schuiven en een ander formaat wordt hij opnieuw gemeten, niet gesloten. Het uiterlijk van Dropdown |
| Gegevens | `agenda_items` helemaal herschreven in 0146 (DATABASE 9.1). Per project `clientConfirmedAt`, `planningConfirmedAt`, `needed`, `filled`, `open` (het hele project, zoals `project_places` telt: voorlopig telt mee, crew alleen met een gekozen naam), `peopleCount`, `canPlan` (`planning_open`; wie mag plannen is al het filter van de lijst) en `people` als lijst: eigen mensen met `lead`, zzp'ers, een regel per leverancier met `count` en `supplierSelf`. Wie erop staat komt alleen uit de plekken: een project zonder plekken heeft niemand, ook met een geaccepteerde klus. `count` telt de leverancier zelf mee als hij op een plek staat; het venster trekt hem er dan af. Geen prijs, geen tarief, geen uren, niets uit de eigen agenda's. `jobs`, `held` en `blocks` blijven zoals ze waren |
| Andere kijkers | een zzp'er en een medewerker houden hun agenda op de nieuwe kalender: een geaccepteerde klus en een vaste shift zijn `klus`, een klus die op zijn antwoord wacht en een shift die nog niet vast is `ja`, vastgehouden `vraag`, geblokkeerd gestreepte dagen, in de maand en in de week. `data-agenda-item`, `data-confirmed` en de knop Volgende blijven voor e2e. Een klus van een zzp'er is een link naar F4 (`href` van `CalendarEvent`), zodat hij ook in een nieuw tabblad opent. Vastgehouden dagen en de klus van een medewerker zijn alleen tekst (`static`), geen knop die niets doet. `ShiftDialog` blijft een Modal |
| Twee bestanden MonthCalendar | de maand van Beschikbaarheid (`modules/agenda/components/MonthCalendar.tsx`) blijft tot O.73 naast die van core. Het pad verschilt, de naam niet |

