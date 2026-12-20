# KORDIS-STAND

**Datum:** 19-12-2026, einde van de dag | **Doel:** overdracht naar een volgend gesprek

Dit document zegt waar we staan, wat er is besloten en wat de volgende stappen zijn. Wie een nieuw gesprek begint, leest eerst dit, daarna `paginas/00-leeswijzer.md` en `paginas/01-open-punten.md`.

---

## 0. De bouw

| Stap | Stand |
|---|---|
| F.1 | gebouwd, nagekeken en gecommit op 19-12 (`de0d706`). `npm run check` is groen (18 tests). `/` is vooraf gebouwd, `/start` laadt via `__spa-fallback.html`, allebei geopend in de browser. De versies en keuzes staan in ARCHITECTUUR 3.11 |
| F.2 | gebouwd, nagekeken en gecommit op 19-12 (`8342f4d`). `npm run check` is groen (134 tests, 147 tekstsleutels). De keuzes staan in ARCHITECTUUR 3.12. Gepusht naar GitHub, `DevCompassDirectory/kordis` |
| F.3 | gebouwd op 19-12. De migraties 0001 tot en met 0006 staan in het project `kordis` in Frankfurt. De controlequery geeft 64 en 0. `npm run db:test` geeft 206 goed, de tegenproef 9 fout. De typen staan in `core/data/database.types.ts` en de enums kloppen ermee. `npm run check` is groen (148 tests). gecommit op 19-12 (`0601253`). De keuzes staan in ARCHITECTUUR 3.13 |
| F.4 | gebouwd op 19-12: `vercel.json` en `scripts/serve.mjs`. Lokaal geven `/` Home en `/start` de app, met de headers. Op `kordis-iota.vercel.app` openen `/` als Home en `/start` als de app, met de headers, zonder cookies en zonder fouten. Het voorbeeld van een tak wordt gebouwd, is beschermd en heeft `noindex`; ingelogd opent `/start` er (nagekeken door Pascal). Of `/functies` zonder schuine streep blijft, blijkt bij V.5. De keuzes staan in ARCHITECTUUR 3.14 |
| V.1 | gebouwd op 19-12: de zestien primitives in `core/ui/`. `npm run check` is groen (173 tests). Elke primitive is met het toetsenbord getest, en in de browser op `/_dev/ui` bekeken in licht, donker en op een telefoon: alle 26 elementen die de focus krijgen tonen de rand. Wacht op nakijken. De keuzes staan in ARCHITECTUUR 3.15 |
| V.2 | gebouwd op 19-12: de tien patronen in `core/patterns/`, met `personStep`, `personStepText` en `certificateStatus` in `core/status/` en `format.ts` in `core/i18n/`. `npm run check` is groen (234 tests). De regels uit COMPONENTS 9.2 zijn getest, en `src/test/patternTypes.typecheck.ts` bewijst dat `Attribution` zonder persoon, `SourceNote` zonder controledatum en `TermsSummary` met een kijker niet compileren. Bekeken op `/_dev/ui` in licht, donker en op een telefoon, zonder fouten in de console. Wacht op nakijken. De keuzes staan in ARCHITECTUUR 3.16 |
| V.3 | gebouwd op 19-12: de schil van de site in `site/`: `SiteFrame` met de kop, het menu, de schakelaar voor licht en donker en de voet, `PrimaryCta` met `siteMode`, `Section` met de opbouwen van DESIGN-SITE 4, `Timeline`, `RoadmapStageBadge`, `Reveal`, `FeatureCard`, `PriceLine`, en `AppExample` met zes voorbeelden en de vaste gegevens. `npm run check` is groen (258 tests). Getest: de primaire actie volgt de instelling, alle knoppen tegelijk, en met minder beweging staat alles stil en is alles zichtbaar. Bekeken op `/_dev/site` in licht, donker, breed en op een telefoon. Wacht op nakijken. De keuzes staan in ARCHITECTUUR 3.17 |
| V.4 | gebouwd op 19-12: Home met de elf blokken van A01, vooraf gebouwd en zonder JavaScript leesbaar. `npm run check` is groen (266 tests). Op een telefoon van 375 bij 812 pixels begint het voorbeeld op 300 pixels. Getest: de volgorde van de blokken, het voorbeeld direct na de kop, geen datum vooruit behalve oktober 2027, geen verboden woord, een bedrag, de kaarten naar hun anker, groen en oranje alleen bij de uitkomsten, en de stand na de pilot. Bekeken in licht, donker, breed en op een telefoon. Open: de foto bij Wie erachter zit, en "controleert weer" of "handhaaft weer" in het eerste feit. Wacht op nakijken. De keuzes staan in ARCHITECTUUR 3.18 |
| V.5 | gebouwd op 19-12: Functies op `/functies`, vooraf gebouwd. Een balk met de acht modules die meeloopt bij het scrollen, en een blok per stand: Mensen en dossiers met voorbeelden achter tabbladen en tegels met iconen, Planning met een schets die vult, en wat later komt als gestreepte kaarten. `npm run check` is groen (279 tests). Getest: nergens een datum behalve oktober 2027 in de afsluiting, geen prijs ook niet achter de tabbladen, de volgorde en de stand van A02, de balk, Lees meer alleen bij Mensen en dossiers en Planning, ingeklapt op een telefoon, en minder beweging. Bekeken breed en op een telefoon. Op Vercel geven `/functies` en `/functies/` allebei de vooraf gebouwde pagina, zonder omleiding. Wacht op nakijken. De keuzes staan in ARCHITECTUUR 3.19 |
| V.6 | gebouwd op 19-12: Mensen en dossiers op `/functies/mensen-en-dossiers`, vooraf gebouwd. Twaalf onderdelen in de volgorde van A03, elk met anker, kop, uitleg en een voorbeeld of een schets, met een inhoudsopgave die meeloopt. `npm run check` is groen (287 tests). Getest: de ankers van A03 een keer en op volgorde, waar Home en Functies op landen; elk onderdeel een voorbeeld of schets met label; een bedrag alleen in een voorbeeld; geen verboden woorden; de inhoudsopgave. Bekeken breed en op een telefoon, en een link met een anker komt onder de kop uit. Wacht op nakijken. De keuzes staan in ARCHITECTUUR 3.20 |
| V.7 | gebouwd op 19-12: Planning op `/functies/planning`, vooraf gebouwd. De stand Volgende stap onder de titel, uit `site/modules.ts`. Waarom het aansluit, de tien functies van A04 elk met een schets en met dezelfde inhoudsopgave als Mensen en dossiers, wat niet verandert en Wil je meedenken. `npm run check` is groen (295 tests). Getest: de stand, geen prijs, geen datum en geen knop om het te proberen, alleen schetsen met hun label, de tien ankers op volgorde waar Functies op landt, een beoordeling zonder cijfer, geen verboden woorden. In de kop is Functies een groot menu met elke functie en haar icoon, en Voor wie heeft iconen. Bekeken breed en op een telefoon. Wacht op nakijken. De keuzes staan in ARCHITECTUUR 3.21 |
| V.8 | gebouwd op 19-12: Prijzen op `/prijzen`, vooraf gebouwd, met de prijs uit `modules` bij het bouwen en de prijs uit `site/pricing.ts` als dat niet lukt. Migratie `0007_modules.sql` staat in het project: zonder sessie geeft `modules` alleen de kern. Home leest dezelfde prijs. `npm run check` is groen (313 tests), `npm run db:test` 206 goed en de tegenproef 9 fout. Met een blok voor de modules, elk met € 25 per maand, en een schakelaar per maand of per jaar met 17% korting in een badge. Getest: de prijs uit `modules` of de terugval, de prijs van elke module, de schakelaar, het antwoord op opzeggen, de knoppen in en na de pilot. Bekeken breed en op een telefoon. Voor Vercel moeten `VITE_SUPABASE_URL` en `VITE_SUPABASE_PUBLISHABLE_KEY` nog worden ingesteld. Wacht op nakijken. De keuzes staan in ARCHITECTUUR 3.22 |
| V.9 | gebouwd op 19-12: Contact op `/contact` (A10), een gewoon contactformulier, en Aanmelden voor de pilot op `/pilot` (A10a), tot oktober 2027, allebei vooraf gebouwd. De primaire actie gaat naar `/pilot`. De functie `submit-contact` staat in het project, voor beide formulieren, met de gedeelde code in `supabase/functions/_shared/`. Migratie `0008_contact_messages.sql` staat in het project. `npm run check` is groen (349 tests), `npm run db:test` 207 goed en de tegenproef 9 fout. Getest: de standen van beide formulieren, een mislukte verzending kost niets van wat is ingevuld, het verborgen veld, het begrenzen, de rij in de juiste tabel en de twee mails, en een mail die mislukt houdt de rij. Contact en de aanmelding voor de pilot zijn hetzelfde opgebouwd, en Mensen en dossiers heeft net als Planning een blok onder de opening. Op het project: tien pogingen gaan door, de elfde krijgt `rate_limited` (gemeten voor de splitsing; opnieuw te draaien na het volle uur). Nog open: de mail komt aan. Daarvoor zijn het domein, het account bij Brevo en de geheimen `MAIL_API_KEY`, `MAIL_FROM`, `CONTACT_TO` en `SITE_ORIGINS` nodig. De keuzes staan in ARCHITECTUUR 3.23. Wat Pascal zelf nog moet doen, staat in `docs/KORDIS-ACTIES-PASCAL.md` |
| V.10 | gebouwd op 19-12: Voor bedrijven op `/voor-bedrijven` (A11), Voor zzp'ers op `/voor-zzp` (A12) en Met een eigen ploeg op `/eigen-ploeg` (A13), alle drie vooraf gebouwd en hetzelfde opgebouwd: een opening met beeld, de blokken als onderdelen met tekst en beeld, en de afsluiting. De derde kaart op Prijzen linkt naar Met een eigen ploeg. `npm run check` is groen (365 tests). Getest: de volgorde van de blokken, geen verboden woorden, geen datum behalve oktober 2027, groen en oranje alleen bij een uitkomst, bij A11 geen formulier in een beeld en geen citaat, bij A12 gratis in de opening en niets over een betaalde versie, bij A13 geen woord hoofdopdrachtnemer, de zin over wat het bedrijf erboven ziet, en de prijs uit `site/pricing.ts`. Bekeken breed en op een telefoon. Wacht op nakijken. De keuzes staan in ARCHITECTUUR 3.24 |
| V.11 | gebouwd op 19-12: Veelgestelde vragen op `/veelgestelde-vragen` (A9), vooraf gebouwd. De 22 vragen in vijf groepen, de eerste van elke groep open, met een bron en een controledatum onder de drie antwoorden over regels, en de vragen en antwoorden als gestructureerde gegevens in de kop. Prijzen gebruikt dezelfde lijst. `npm run check` is groen (373 tests). Getest: de eerste vraag en het antwoord dat met nee begint, de groepen op volgorde, geen module, geen verwachte datum en geen bedrag voor het rechtsvermoeden, de oude vragen zijn weg, de bronnen, de prijs uit `site/pricing.ts`, de standen na de pilot, en dezelfde vragen in de kop als op de pagina. Bekeken breed en op een telefoon. Wacht op nakijken. De keuzes staan in ARCHITECTUUR 3.25 |
| V.12 | gebouwd op 20-12: de bouwstenen om te lezen. Markdown in `content/` wordt bij het bouwen omgezet, met de kop als gegevens en een controle per soort. `Prose`, `ArticleHeader` voor Leren, blog en juridisch, `StaleNotice` en `ArticleSources`. `npm run check` is groen (396 tests). De controle: een artikel zonder bron of zonder controledatum bouwt niet. `npm run build` stopte met het bestand en de velden die ontbreken, nagelopen met een proefbestand. Getest: de koppen per soort, HTML in Markdown wordt niet uitgevoerd, de twee blokken, tabellen die opzij schuiven, de leestijd, een half jaar. Het voorbeeldartikel op `/_dev/site` bekeken breed en op een telefoon. Wacht op nakijken. De keuzes staan in ARCHITECTUUR 3.26. Gezien: bij een klik naar Veelgestelde vragen meldt React in de console een script in een component. Dat zijn de gestructureerde gegevens van V.11; ze werken, het is alleen een melding bij de ontwikkeling. Dat nemen we mee bij V.18 |
| V.13 | gebouwd op 20-12, bij V.14 opgegaan in Backstage: Leren op `/leren` (A16) en de vijf artikelen op `/leren/<adres>` (A17), vooraf gebouwd. Het overzicht heeft een vaste zijbalk met zoeken, onderwerpen en sorteren, een uitgelicht artikel en kaarten met een getekend beeld. Een artikel heeft een opening met beeld, In het kort als blok, en een vaste zijbalk met Op deze pagina en Over dit artikel. Elk artikel met de kop, In het kort, de twee blokken met een voorbeeld uit de app, de bronnen, verwante artikelen en de regel over advies. De bronnen zijn op 20-12 opnieuw nagekeken; wat niet te bevestigen was, is weg of staat onder Wat niet vaststaat (LEREN-ARTIKELEN 7). `npm run check` is groen (412 tests). Bekeken breed en op een telefoon. Wacht op nakijken. De keuzes staan in ARCHITECTUUR 3.27 |
| V.14 | gebouwd op 20-12: Backstage op `/blog` (A22, A23), met Leren erin opgegaan. Negen artikelen: de vijf uitleg uit `content/uitleg/` als categorie Uitleg, en vier berichten uit `content/blog/`, alle op `/blog/<adres>`, vooraf gebouwd. Een vaste zijbalk met zoeken en de categorieën die artikelen hebben, het nieuwste artikel groot. Een uitleg houdt zijn versie, nagekeken, In het kort, de twee blokken, de bronnen en de regel over advies; een bericht heeft zijn datum, schrijver, Lees de uitleg, de bronnen bij regels en verwante artikelen. `/leren` en `/leren/<adres>` verwijzen door. Leren staat niet meer in het menu. Bericht 4 wacht op de Kamerbrief. `npm run check` is groen (421 tests). Bekeken breed en op een telefoon. Wacht op nakijken. De keuzes staan in ARCHITECTUUR 3.28 |
| V.15 | gebouwd op 20-12: de nieuwsbrief. Het formulier op Backstage (anker `nieuwsbrief`) en onder elk artikel, alleen een e-mailadres. `subscribe-newsletter`, `confirm-newsletter` en `unsubscribe-newsletter` staan in het project, met migratie `0009_newsletter.sql`. De linkpagina's `/nieuwsbrief/bevestigen/:token` (D6, bevestigen met een knop) en `/nieuwsbrief/afmelden/:token` (D7, afmelden met een klik). Houd me op de hoogte op Home, Functies en Planning. `npm run check` is groen (464 tests), `npm run db:test` 236 goed, de tegenproef 19 fouten. Controle op het project: na aanmelden staat de rij er zonder `confirmed_at`; de testrij is weer weggehaald. De mail gaat pas als het domein en Brevo er zijn. Wacht op nakijken. De keuzes staan in ARCHITECTUUR 3.29 |
| V.16 | gebouwd op 20-12: de juridische pagina's. Voorwaarden, Privacy, Impressum, Verwerkersovereenkomst en Cookies, vooraf gebouwd uit `content/juridisch/`, elk met versie pilot 0.1 en geldt vanaf 20-12-2026, In het kort en Op deze pagina. De pilotafspraak staat klaar zonder pagina. De gegevens van het bedrijf op een plek, `gegevens.yaml`. De versies en vingerafdrukken in `_shared/legal.ts`; `npm run check` stopt bij een andere tekst zonder nieuwe versie. Migratie `0010_retention.sql` staat in het project: de bewaartermijnen uit de privacyverklaring, elke nacht met pg_cron. `npm run check` is groen (495 tests), `npm run db:test` 241 goed, de tegenproef 19 fouten. Bekeken breed en op een telefoon. Wacht op nakijken. De keuzes staan in ARCHITECTUUR 3.30 |
| Plan aangepast | 20-12: geen Matomo maar zelf tellen (V.17). Ons eigen beheer is een eigen stap MB direct na M0, met T4 Bezoek en T5 Berichten erbij (ARCHITECTUUR 3.31) |
| V.17 | gebouwd op 20-12: zelf tellen. Elke pagina van de site telt een keer in `page_views` in Frankfurt, met de pagina, de herkomst, telefoon of computer en de klikken op de knop van de pilot. Geen cookie, niets in de browser, geen adres van de verbinding. `track-visit` en migratie `0011_page_views.sql` staan in het project. De cijfers lees je met `supabase/admin/bezoek.sql`. De privacyverklaring en Cookies zijn versie pilot 0.2. `npm run check` is groen (515 tests), `npm run db:test` 245 goed, de tegenproef 19 fouten. Controle op het project: een telling komt aan zonder adres, een linkpagina en een bot worden niet geteld, de publieke sleutel leest en schrijft niets; de testrij is weggehaald. Het tellen begint op de live site pas als `VITE_SUPABASE_URL` in Vercel staat. Wacht op nakijken. De keuzes staan in ARCHITECTUUR 3.32 |
| V.18 | gebouwd op 20-12: zoekmachines, de feed, en nalopen. Elke vooraf gebouwde pagina heeft een titel, een omschrijving, een vast adres en het voorbeeld voor een gedeelde link (`site/seo.ts`, TEKSTEN-SITE 15). `/sitemap.xml`, `/feed.xml` (RSS) en `/robots.txt` worden vooraf gebouwd. De site is dicht voor zoekmachines, besloten door Pascal: `searchEngines` staat op `closed`, elke pagina zegt `noindex, nofollow` en `vercel.json` stuurt `X-Robots-Tag`. Concepten (`draft: true`) staan nergens. `npm run check` heeft nu als laatste `check:build`. Naar de inhoud, de focus na Escape, menu's die sluiten als de focus eruit gaat, knoppen van 44 pixels, koppen zonder overgeslagen niveau, en `--text-muted` op 4,5. Nagelopen op de gebouwde site: alle 26 pagina's passen in 375 pixels; een schone browser bewaart alleen `kordis-theme` en `react-router-scroll-positions`, en dat is de tabel op Cookies. De melding "script tag" is alleen van `npm run dev`. `npm run check` is groen (526 tests). Een review in vier richtingen vond vier punten, alle vier opgelost: een concept stond nog in de bundel, twee manieren om een concept te herkennen, de ruimte van Naar de inhoud, en het contrast van een aantal op Backstage. Wacht op nakijken. De keuzes staan in ARCHITECTUUR 3.33 |
| Nalopen | op 20-12, na V.18, op vraag van Pascal: pagina's van dezelfde soort zien er hetzelfde uit. Een breedte voor alle pagina's, de vijf juridische teksten met dezelfde opbouw (Impressum pilot 0.2, Cookies pilot 0.3), de twee modules met dezelfde opening, een vorm voor een label, beelden in de opening van Functies en de modules, en het slotblok van Prijzen. `npm run check` is groen (527 tests). De keuzes in ARCHITECTUUR 3.34 |
| 0.1 | gebouwd op 20-12: de rest van de primitives. `Async` (met `skeleton` verplicht en `empty` verplicht bij een lijst), `EmptyState`, `ErrorState`, `Modal`, `ConfirmDialog`, `Dropdown`, `Tabs` met `tabPanelProps`, `Switch` en `useToast` met `ToastProvider`. TanStack Query 5.108.9 is geïnstalleerd. Controle van het BOUWPLAN: `Async` zonder skelet compileert niet (`Async.types.test.tsx`; met een optioneel skelet faalt `tsc`, nagekeken). `npm run check` is groen (542 tests). Op `/_dev/ui` in licht en donker bekeken. Na het nakijken: het menu van `Dropdown` opent naar rechts, `PersonStepRow` heeft twee kolommen met de rol en de dagen onder de naam, en `DeadlineRow` heeft een icoon per soort. Wacht op nakijken. De keuzes in ARCHITECTUUR 3.35 |
| 0.2 | gebouwd op 20-12: de laag voor gegevens. De client van Supabase 2.120.1 (alleen de publieke sleutel, PKCE), `callFunction` met het token, `useCallFunction`, `errorText` voor de foutcodes, de `QueryClient`, `useSession` en `useActiveParty` met kiezen en wisselen. Controle van het BOUWPLAN: een onbekende foutcode geeft de algemene tekst (`data.test.ts`). De site laadt de client niet: eslint en `check-build`, nagekeken met een tegenproef. `npm run check` is groen (566 tests). Voor 0.4: de sessie en `kordis-org` in de tabel op Cookies, met een nieuwe versie. Wacht op nakijken. De keuzes in ARCHITECTUUR 3.36 |
| 0.3 | gebouwd op 20-12: fouten opvangen en de drie systeempagina's. I1 bij een onbekend adres en bij `notFound()`, I2 met de vier redenen (gebruikt vanaf 0.6), I3 met een kenmerk. `BlockBoundary` en `OfflineBar`. Fouten zelf opgevangen in Supabase in plaats van Sentry: `report-error` en migratie `0012_client_errors.sql` staan in het project; lezen met `supabase/admin/fouten.sql`. De privacyverklaring is versie pilot 0.3. Controle van het BOUWPLAN: een onbekend adres en een record van een ander geven precies dezelfde pagina (`root.test.tsx`). De hydratiefout #418 bij een onbekend adres is weg. `npm run check` is groen, `npm run db:test` 249 goed, de tegenproef 19 fouten. Controle op het project: een rapport komt schoon aan, een echt adres wordt geweigerd, de publieke sleutel leest en schrijft niets; de testrij is weggehaald. Wacht op nakijken. De keuzes in ARCHITECTUUR 3.37 |
| 0.4 | gebouwd op 20-12: `AuthFrame`, Inloggen (C1), Wachtwoord vergeten (C5) en Wachtwoord herstellen (C6), met `PasswordField` en Inloggen in de kop van de site. Terug naar waar je was via `kordis-return`. De hook `auth-email` staat in het project en weigert een aanroep zonder handtekening; aanzetten doet Pascal na de mail. Cookies is versie pilot 0.4. Controle van het BOUWPLAN: een onbekend adres en een fout wachtwoord geven dezelfde melding (`auth.test.tsx`); op het project nagekeken met een onbekend adres. Het deel met een bestaand account wacht op het testaccount (ACTIES-PASCAL 0.4). `npm run check` is groen (603 tests). Wacht op nakijken. De keuzes in ARCHITECTUUR 3.38 |
| 0.5 | gebouwd op 20-12: Registreren (C2), het formulier (C3) en E-mail bevestigen (C4), met `register-account` en `register_account` (migratie 0013, in het project). Tijdens de pilot alleen met een uitnodiging, te maken met `supabase/admin/pilot-uitnodiging.sql`. `auth-email` stuurt nu ook de mail om een adres te bevestigen. Cookies pilot 0.5, Privacy pilot 0.4. Controle van het BOUWPLAN: het land bepaalt welk nummer er gevraagd wordt (`register.test.tsx` en de test van de functie). Op het project nagekeken: een onbekende uitnodiging en een aanvraag zonder uitnodiging worden geweigerd, en de functies zijn alleen voor de service role. De hele weg met een echte uitnodiging wacht op Pascal (ACTIES-PASCAL 0.5), de mail op het domein. `npm run check` is groen (627 tests), de databasetest 258 goed en de tegenproef 19 fout. Wacht op nakijken. De keuzes in ARCHITECTUUR 3.39 |
| 0.6 | gebouwd op 20-12: `AppFrame` met de rail en de wisselaar, `PageShell`, `PageTabs`, de vier bewakers, `Can`, `buildNavigation` en `HireGate`. Startpunt staat in de schil van de app. Migratie 0014 (`org_owner_name`) staat in het project. Controle van het BOUWPLAN: het menu per soort onderneming klopt met COMPONENTS 5.4 (`app/navigation.test.ts`). `npm run check` is groen, de databasetest 260 goed en de tegenproef 19 fout. Wacht op nakijken. De keuzes in ARCHITECTUUR 3.40 |
| 0.7 | gebouwd op 20-12: de linkpagina als patroon (`LinkPageFrame`, `LinkPage` met de standen van D00 3, `InlineAccountStep`) en D1 Uitnodiging accepteren op `/uitnodiging/:token`, voor een collega en voor een pilotbedrijf. `invite-member`, `invite-pilot` en `accept-org-invite` staan in het project, met migratie 0015. `scripts/invite-pilot.mjs` vervangt het SQL-script. Privacy is versie pilot 0.5. Controle van het BOUWPLAN: een token voor een ander doel opent niets (databasetest N14, en de tests van de functie en van D1). `npm run check` is groen (705 tests), de databasetest 271 goed en de tegenproef 19 fout. Op het project nagekeken: een onbekend token geeft Deze link werkt niet, `invite-pilot` zonder sleutel geeft niets, de databasefuncties zijn voor een bezoeker dicht. Niet nagekeken met een echte uitnodiging. Wacht op nakijken. De keuzes in ARCHITECTUUR 3.41 |
| 0.8 | gebouwd op 20-12: Instellingen, Account (H1) op `/instellingen`, met het menu van Instellingen als tabs en Instellingen in de rail. Naam en telefoonnummer opgeslagen bij het verlaten van het veld, een nieuw e-mailadres en een nieuw wachtwoord pas na het huidige wachtwoord, de wijziging die loopt met opnieuw sturen en annuleren, taal, weergave, je ondernemingen met wisselen, uitloggen en uitloggen op alle apparaten. Migratie 0016 en de bijgewerkte `auth-email` staan in het project. Controle van "Klaar wanneer": zonder het juiste wachtwoord gaat er niets naar Supabase (tests van `account.ts` en van de pagina). `npm run check` is groen (720 tests), de databasetest 274 goed en de tegenproef 19 fout. Op het project nagekeken: een bezoeker kan niet annuleren, de hook weigert een aanroep zonder handtekening. Bekeken met het testaccount, licht en donker, op een telefoon. Niet nagekeken: een echte wijziging van het adres, want die mail wacht op het domein. Wacht op nakijken. De keuzes in ARCHITECTUUR 3.42 |
| Volgende | 0.9: Onderneming, met de controle van het nummer (H2) |

## 1. Waar we staan

De voorbereiding loopt in deze volgorde: flows, pagina's, componenten, bouwplan, teksten, en dan bouwen. Januari en februari 2027 zijn de bouwmaanden. **De voorbereiding moet voor 1 januari 2027 klaar zijn.**

**De code begint bij F.1** (hoofdstuk 0). De voorfase van de site, stap V.1 tot en met V.4, is op 19-12 weggegooid omdat hij niet goed was. Alles wordt opnieuw gebouwd, ook het skelet van het project. Waar een paginadocument zegt dat een pagina al is gebouwd en moet worden aangepast, geldt: hij wordt nieuw gebouwd.

| Document | Versie | Stand |
|---|---|---|
| KORDIS-FLOWS | 0.12 | 91 flows. Bijgewerkt op 19-12 met de besluiten van die dag |
| KORDIS-PAGINALIJST | 0.12 | 145 pagina's en 20 tabs. Bijgewerkt op 19-12: het blog erbij, A2, A13, D1 |
| KORDIS-MASTERPLAN | 3.2 | 3.1 is goed bevonden op 19-12. In 3.2 zijn de besluiten uit de paginadocumenten verwerkt |
| KORDIS-DOSSIER | 0.4 | 0.3 is **gelezen en goed bevonden op 19-12**. In 0.4 staan de voorstellen als besluit, met de toeslag als bedrag. De vragen zelf zijn niet gewijzigd |
| KORDIS-DATABASE | 2.1 | concept. De veertien aanvullingen zijn verwerkt op 19-12. Alle SQL is opnieuw uitgevoerd op PostgreSQL 16 en getest met 206 controles als zeven personen. De test staat in `claude/KORDIS-DATABASE-TEST.sql` |
| De paginadocumenten | concept | **compleet voor de site en de kern**, in de map `paginas/`, en alle vragen zijn op 19-12 doorgelopen |
| KORDIS-DESIGN | | blijft. De serif voor koppen is afgewezen |
| KORDIS-PAGES | | vervallen, vervangen door de paginalijst en de paginadocumenten |
| KORDIS-COMPONENTS | 2.0 | concept van 19-12, in `claude/KORDIS-COMPONENTS.md`. Helemaal nieuw, zonder bestaande code. De oude 1.2 (`claude/KORDIS-COMPONENTS-v01.md`) is archief |
| KORDIS-BOUWPLAN | 2.1 | in `claude/KORDIS-BOUWPLAN.md`. Zonder uren en kalender: het zegt de volgorde en wanneer een stap af is. Hoofdstuk 2 heeft de tien keuzes die vooraf vaststaan. Het oude KORDIS-BOUWPLAN is archief. Besloten op 19-12: geen Docker, een project in Supabase waarop we bouwen, en bij livegang een tweede project |
| KORDIS-ARCHITECTUUR | 1.0 | in `claude/KORDIS-ARCHITECTUUR.md`. De controle voor de bouw van 19-12: negen gaten gevonden en gedicht, en de besluiten die anders bij het bouwen een vraag worden. Bevat de migratie `0005_additions` (getest, 64 tabellen) en de lijst van leesfuncties die per stap worden gebouwd. Gaat voor op oudere documenten over de onderwerpen die erin staan. Besloten: groen en oranje alleen bij de uitkomst van een dossier |
| KORDIS-DESIGN-SITE | 1.0 | in `claude/KORDIS-DESIGN-SITE.md`. Het ontwerp van de site, goedgekeurd op 19-12 aan de hand van het voorbeeld Kordis home. Een keuze staat open: de kleur van Compleet en Wacht op (hoofdstuk 9) |
| KORDIS-TEKSTEN | deel 1 en 2a | deel 1, de site, staat als concept in `claude/KORDIS-TEKSTEN-SITE.md`. Deel 2a, de app voor fase M0, in `claude/KORDIS-TEKSTEN-APP-M0.md`. Deel 2b, fase M1, in `claude/KORDIS-TEKSTEN-APP-M1.md`. Fase M2 in drie delen: `claude/KORDIS-TEKSTEN-APP-M2A.md` (project, rollen, netwerk, afspraken, inhuren), `-M2B.md` (klus, afronden, dossier, tekenen, uitvraag) en `-M2C.md` (documenten, buitenland, historie, keten, Startpunt, dossiers, privacy). Fase M3 in `claude/KORDIS-TEKSTEN-APP-M3.md`. Deel 3, de mails, in `claude/KORDIS-TEKSTEN-MAILS.md`. Alles concept van 19-12. De losse teksten: vijf berichten voor het blog in `claude/KORDIS-BLOG-BERICHTEN.md` en vijf artikelen voor Leren in `claude/KORDIS-LEREN-ARTIKELEN.md`, beide met een lijst van wat voor livegang bij de bron moet worden nagelopen. De juridische pagina's staan als opzet voor de pilot in `claude/KORDIS-JURIDISCH.md`, met de gegevens van de onderneming, de pilotafspraak en een lijst van wat nog moet worden ingevuld en wat naar de jurist gaat. Daarmee zijn alle teksten er als concept. De oude teksten zijn archief. **Let op:** het rechtsvermoeden is wet en geldt sinds 31-12-2026. De Rijksoverheid noemt € 39 per uur. De regeling zelf is niet gelezen. De melding bij de prijs wachtte op dit bedrag |
| Oude PLANVENT-documenten, MASTERPLAN-V1, de dubbele TEKSTEN | | archief |

### De paginadocumenten

Een document per pagina, met een vaste opbouw: functie, hoe je er komt, wat erop staat, wat je kunt doen, standen, gegevens, wie wat mag, wat verder belangrijk is, open punten en klaar wanneer. Letterlijke teksten staan er niet in.

| Groep | Wat | Documenten |
|---|---|---|
| Algemeen | de opbouw en de regels voor elke pagina, en de besluiten | `00-leeswijzer.md`, `01-open-punten.md` |
| A en B | de site die in de pilot live gaat, met de juridische pagina's | A01, A02, A03, A04, A08 tot en met A13, A16, A17, A22-A23, B01 tot en met B05 |
| C | account en toegang | C01 tot en met C08 |
| D | pagina's via een link | D00 (het patroon), D01 tot en met D05 |
| E | het bedrijf | E00 (rechten en patronen), E01 tot en met E15, met zes documenten voor de tabs van het project |
| F | de zzp'er | F01 tot en met F09 |
| G, H, I | voor iedereen, instellingen, foutpagina's | G01 tot en met G03, H01 tot en met H08, I01-I03 |

Nog niet uitgewerkt: de sitepagina's van de andere modules (A5 tot en met A7, A14, A15, A18 tot en met A21) en de pagina's van de modules, het platform en ons beheer (groep J tot en met T). Die volgen bij de module.

Er is een voorbeeld van de homepagina gemaakt als artifact, Kordis home, voorbeeld. Het volgt `paginas/A01-home.md` en de kleuren van KORDIS-DESIGN. De teksten erin zijn voorbeeldteksten.

**Let op bij het lezen van een paginadocument:** waar onder Open punten nog een vraag of voorstel staat, geldt wat in `paginas/01-open-punten.md` hoofdstuk 5 is besloten. De voorstellen voor het bedrijf en de pilot zijn in een keer aangenomen en staan niet allemaal in het document van de pagina zelf verwerkt.

---

## 2. Wat er is besloten

### Op 17-12

De volledige tekst staat in KORDIS-FLOWS hoofdstuk 7.

1. **De visie is de one stop shop voor evenementen.** Naast de kern zijn er zeven modules: Planning, Uren en facturatie, Materiaal, Evenement, Accreditatie, Ticketing, Verhuur en offertes.
2. **Niets staat op later.** Alles wordt uitgewerkt, ook de modules.
3. **De site vertelt alleen over wat er is of waar we aan bouwen.** Op 19-12 bijgesteld voor de pagina Functies, zie besluit 21.
4. **Ticketing is een koppeling.** Kordis verkoopt geen kaarten en er loopt geen geld via Kordis.
5. **Twee startpunten: zzp'er en bedrijf.** Een zzp'er kan zelf mensen gaan inhuren voor het kernbedrag. Verhuren, organiseren en crew leveren zijn opties van wie inhuurt.
6. **Rollen zijn van het bedrijf.** Eigen naam, eigen vereiste certificaten. Wij onderhouden alleen de lijst met soorten certificaten en geven voorbeeldrollen mee.
7. **Afspraken staan los van de rol.** Een klus heeft een prijs en voorwaarden, en daarnaast een of meer rollen.
8. **Het begint met kennismaken.** De zzp'er biedt zijn eigen voorwaarden aan, de vaste afspraak wordt een keer getekend. Daarna stuurt het bedrijf een uitvraag en kiest de zzp'er.
9. **De hoofdflow van inhuren:** eerst het project met de rollen, dan de mensen. Elf vragen per rol, twee per persoon. Vastleggen komt voor het tekenen.
10. **Uitvraag is het woord voor mensen, offerteaanvraag voor leveranciers.**
11. **Geen plafond.** De kern kost 39,50 euro en elke module 25 euro.
12. **Na opzeggen blijven dossiers gratis leesbaar en te exporteren.**
13. **De kern lanceert in het voorjaar van 2027**, streefdatum april.
14. **Beoordelingen blijven in Planning.**

Ook bevestigd: crew leveren hoort bij Planning, Ticketing kost 25 euro zonder bedrag per kaart, en de aparte navigatie voor crew-leveranciers vervalt.

### Op 19-12, over de planning en de onderneming

15. **Januari en februari 2027 zijn de bouwmaanden**, met volledige tijd.
16. **Besloten pilot van zes maanden**, april tot oktober 2027, met vijf tot tien uitgenodigde bedrijven die niet betalen. De registratie blijft dicht.
17. **Betalen, open registratie en het consult met de jurist volgen in oktober 2027.** Voor de pilot zijn wel nodig: privacyverklaring, verwerkersovereenkomst, een pilotafspraak en het Impressum.
18. **Kordis loopt voorlopig via Meers EventSupport**, met Kordis als extra handelsnaam.

### Op 19-12, bij de paginadocumenten

De volledige lijst, 56 punten, staat in `paginas/01-open-punten.md` hoofdstuk 5. De besluiten die andere documenten raken:

19. **KORDIS-DOSSIER 0.3 is goed bevonden**, met de soorten certificaten, de voorbeeldrollen, vraag 7, 8 en 9 altijd open bij het afronden, en de uitvragen bij vraag 13.
20. **Er komt een blog, Backstage**, op `/blog`, met categorieen en een nieuwsbrief. Nieuwe pagina's A22 en A23.
21. **Functies wordt een tijdlijn met alle modules**, elk met de losse functies eronder en een stand: Beschikbaar in de pilot, Hier werken we aan, Volgende stap, Komt later. De eerste twee uitgebreide pagina's zijn Mensen en dossiers en Planning. Dit stelt besluit 3 bij. De rest van de site gaat over wat er is. Nergens een datum, geen prijs voor wat niet te koop is.
22. **De pagina voor wie zelf inhuurt heet Met een eigen ploeg**, op `/eigen-ploeg`.
23. **We tellen bezoek zelf**, zonder cookies en zonder melding voor toestemming. Besloten op 20-12, in plaats van Matomo Cloud (ARCHITECTUUR 3.31).
24. **Het land van vestiging bepaalt welk registratienummer we vragen.** Een Belgische of Duitse onderneming kan meedoen. Het dossier zegt dan dat het kader Nederlands is.
25. **Eerst een account, dan handelen.** Zien kan zonder account. Accepteren, een ander voorstel doen en een uitvraag beantwoorden vragen een account. Afwijzen en tekenen niet.
26. **De pilotcode vervalt.** De uitnodiging is de code. Een pilotbedrijf bevestigt wel zijn e-mailadres.
27. **Een toeslag is een percentage of een vast bedrag.** Een zzp'er kan meer sets voorwaarden hebben.
28. **Beschikbaarheid gaat op uren**, met een grens die de zzp'er zelf instelt. Hij bepaalt ook hoe lang hij dagen vasthoudt na een uitvraag, standaard veertien dagen.
29. **Geen knop Alles bevestigen bij het afronden.** De planner bevestigt per vraag. Dit is de keuze die de planner het meeste werk kost, en we leggen hem voor aan de pilotbedrijven en de jurist.
30. **De snelle route vervalt na zes maanden zonder klus.** Dit sluit open keuze 7 uit FLOWS.
31. **Geen starttarief bij het inhuren.** KORDIS-PAGES toonde dat. Kordis stelt nooit een prijs voor, en wijst bij een uitvraag niemand toe.
32. **Op 1 oktober 2027 loopt het recht van een pilotbedrijf af**, zonder stilzwijgende overgang naar betalen.

---

## 3. Wat nog open staat

Niets wat de volgende stap tegenhoudt. De lijst staat in `paginas/01-open-punten.md`:

- **Hoofdstuk 1:** vijf kleine punten, waaronder de functies op de tijdlijn nalopen op de woorden van de sector, en de tekst en foto voor Wie erachter zit.
- **Hoofdstuk 2:** elf punten voor de jurist in oktober 2027.
- **Hoofdstuk 3:** zes dingen die van buiten moeten komen, waaronder het officiele bedrag van het rechtsvermoeden, Kordis als handelsnaam bij de KvK en de regio van de database.

Uit eerdere documenten staat nog open:

- **Of Verhuur ook Materiaal vraagt, en Accreditatie en Ticketing ook Evenement** (MASTERPLAN 11.1).
- **Open keuzes 4, 5, 8, 14, 15 en 18 in KORDIS-FLOWS hoofdstuk 7.** Ze gaan over de modules, behalve 18 (meer rollen in een dossier), die naar de jurist gaat.
- **De markt voor accreditatie, ticketkoppelingen en verhuur** is niet onderzocht, en de flows van de modules zijn nog niet door Pascal naast de praktijk gelegd.

Twee dingen die niet kunnen wachten tot de jurist in oktober: de pilotversie van de verwerkersovereenkomst en van de voorwaarden. Claude maakt een opzet, Pascal leest hem, voor april.

---

## 4. Welke documenten achterlopen

| Document | Wat er moet veranderen |
|---|---|
| KORDIS-DATABASE | niets meer: 2.1 is klaar. Drie keuzes die wij daarbij maakten staan onderaan het document, onder Van jullie, nieuw in 2.1 |
| PAGINALIJST, MASTERPLAN, FLOWS en DOSSIER | niets meer: bijgewerkt op 19-12. |
| KORDIS-DESIGN | de nieuwe statuswoorden in 7.2: de standen per persoon uit `paginas/E00-bedrijf-rechten-en-patronen.md` en de vier standen van de tijdlijn |
| De paginadocumenten | waar een paginadocument nog `kvk_number`, `verify-kvk` of een functie met alleen een token noemt, geldt DATABASE 2.1. `paginas/H02-onderneming.md` is al bijgewerkt. De oude KORDIS-BOUWPLAN noemt `verify-kvk` nog en wordt toch opnieuw gemaakt |

Waar deze documenten afwijken van de paginadocumenten en van `paginas/01-open-punten.md`, gelden de laatste.

---

## 5. De volgende stappen

1. **KORDIS-DATABASE naar 2.1.** Gedaan op 19-12. De veertien aanvullingen zijn verwerkt, de SQL is opnieuw uitgevoerd en de test heeft nu 206 controles. Wat er is veranderd staat bovenaan KORDIS-DATABASE.
2. **PAGINALIJST, MASTERPLAN, FLOWS en DOSSIER bijwerken.** Gedaan op 19-12: PAGINALIJST 0.12, MASTERPLAN 3.2, FLOWS 0.12 en DOSSIER 0.4.
3. **KORDIS-COMPONENTS opnieuw.** Gedaan op 19-12 als concept 2.0. Zes keuzes die wij daarbij maakten en wat nog in DESIGN moet, staan in hoofdstuk 11 van dat document. Niet elk paginadocument is regel voor regel gelezen: dat gebeurt bij het BOUWPLAN.
4. **KORDIS-BOUWPLAN opnieuw.** Gedaan op 19-12 als 2.1. Besloten op 19-12: het plan stuurt niet op tijd maar op volgorde, het belangrijkste eerst. De volgorde is fundament, de hele site, M0, M1, M2, M3, naar de pilot.
5. **Het ontwerp van de site.** Gedaan op 19-12: het voorbeeld Kordis home is goedgekeurd, met een blok over Planning en de andere modules erbij, en vastgelegd in `claude/KORDIS-DESIGN-SITE.md`. `paginas/A01-home.md` is bijgewerkt.
5a. **KORDIS-TEKSTEN opnieuw.** Deel 1, de site, is gedaan op 19-12 als concept. Daarna deel 2 de app, deel 3 de mails, en de losse teksten in `content/`.
6. **Bouwen**, te beginnen met de publieke pagina's in week 1 van januari.

Stap 1 tot en met 5 moeten voor 1 januari 2027 klaar zijn.
