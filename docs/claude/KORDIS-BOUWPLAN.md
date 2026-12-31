# KORDIS-BOUWPLAN

**Versie:** 2.2 | **Datum:** 24-12-2026 | **Status:** werkdocument voor de bouw

*Wijzigingen t.o.v. 2.1: Planning hoort bij de kern (MASTERPLAN besluit 33 tot en met 36). Een nieuwe fase MP tussen M3 en M4, met eerst de site en de prijs van 49,50 euro en de voorbereiding van Planning, en daarna de bouwstappen.*

*Wijzigingen t.o.v. 2.0: de uren en de kalender zijn eruit. Het plan zegt in welke volgorde we bouwen en wanneer een stap af is, niet hoe lang hij duurt. De site staat weer in zijn geheel vooraan, zoals besloten op 13-12. Nieuw is hoofdstuk 2: de keuzes die vooraf vast moeten staan omdat ze later de code breken.*

*Het oude `KORDIS-BOUWPLAN.md` (stand 13-12) is archief.*

Leidend: KORDIS-COMPONENTS 2.0 (welke bouwstenen), KORDIS-DATABASE 2.1 (schema en functies), de paginadocumenten (wat er op een pagina staat), KORDIS-DESIGN (hoe het eruitziet), en `claude/KORDIS-ARCHITECTUUR.md` (de besluiten uit de controle van 19-12). Bij tegenspraak over een onderwerp dat in ARCHITECTUUR staat, geldt ARCHITECTUUR.

---

## 1. Werkwijze

1. **Per stap eerst kijken, dan de lijst van bestanden, dan bouwen.** Wij lezen de paginadocumenten van de stap, leggen de lijst van bestanden voor, en bouwen na het akkoord van Pascal.
2. **Kleine bestanden.** Een bouwsteen per bestand. Een pagina die groeit, wordt gesplitst.
3. **Claude Code schrijft de bestanden in het repo** en draait `npm run check` zelf. Pascal kijkt de uitkomst na.
4. **Pas door als het werkt.** Een stap is af wanneer `npm run check` groen is, de test van de stap slaagt en Pascal hem op het scherm heeft gezien.
5. **Kleine keuzes maken wij zelf** en melden we na de stap in een korte lijst. We vragen alleen als iets een vastgelegd document tegenspreekt, een belofte aan een klant is, geld kost of moeilijk terug te draaien is.
6. **Uiterlijk beoordeelt Pascal op het scherm.**
7. **Wij draaien de app zelf**, gebouwd en in de browser, en laten zien wat we zagen. Bij elke stap zeggen we waar we het minst zeker van zijn.
8. **Een commit per stap**, met het nummer van de stap. De hoofdtak werkt altijd.
9. **Documenten lopen mee.** Wijkt de bouw af van COMPONENTS of DATABASE, dan passen we eerst het document aan. Aan het eind van elke fase werken we STAND bij.

`npm run check` doet: de typen controleren, de regels van eslint (ook de regels voor imports uit COMPONENTS 1.3), de tests van Vitest, en bouwen. Vanaf F.2 ook de controle op de teksten (`npm run texts`), vanaf V.16 de controle op de juridische versies (ARCHITECTUUR 3.11).

---

## 2. Wat vooraf vaststaat

Dit zijn de keuzes die later alleen met veel herschrijven te veranderen zijn. Alles wat hier niet staat, kiezen we bij de stap.

| Nr | Keuze | Waarom het later breekt |
|---|---|---|
| 1 | **Een repo, een app, een domein.** De site en de app zijn dezelfde code, met de routes uit de paginalijst | links in mails, het inloggen en de voorbeelden op de site hangen eraan |
| 2 | **React Router als framework, zonder server.** De publieke pagina's worden bij het bouwen naar vaste HTML geschreven. De app erachter laadt in de browser | het bepaalt hoe elke route en elke pagina wordt geschreven. Publieke pagina's mogen bij het bouwen niets van de browser nodig hebben |
| 3 | **Het project in Supabase staat in Frankfurt** | de regio is na het aanmaken niet te wijzigen |
| 4 | **Het schema komt alleen uit migraties in het repo.** Niets wordt met de hand in Supabase aangepast zonder migratie | anders is het tweede project voor de pilot niet na te bouwen |
| 5 | **De routes staan in een register en zijn Nederlands.** De routes van de linkpagina's veranderen nooit meer zodra er een mail mee is verstuurd | een oude link moet blijven werken |
| 6 | **Geen zichtbare tekst in een bestand**, vanaf het eerste bestand. Alles via i18next | achteraf teksten uit honderden bestanden halen is het duurste werk dat er is |
| 7 | **Geld in centen, een dag als datum zonder tijd, een moment met tijdzone.** Tonen in de tijdzone van de gebruiker | fouten hierin zitten daarna overal |
| 8 | **Elke statusovergang loopt via een functie**, nooit via een rechtstreekse wijziging van een tabel vanuit de browser | de rechten in DATABASE hoofdstuk 10 zijn daarop gebouwd |
| 9 | **De lagen uit COMPONENTS 1.3 staan vanaf de eerste dag in eslint** | een verkeerde import die blijft staan, wordt een gewoonte |
| 10 | **Het ontwerp van de site staat in DESIGN voor de eerste pagina wordt gebouwd** | het vorige Home liep hierop vast |

Bij keuze 2: wat niet vooraf is gebouwd, valt terug op een bestand dat de app laadt. De host moet dat bestand teruggeven voor elk adres dat hij niet kent. Dat stellen we in bij stap F.4. De versie van React Router kiezen we bij stap F.1: de nieuwste stabiele.

---

## 3. Techniek en diensten

### 3.1 Vast

| Onderdeel | Keuze |
|---|---|
| Taal | TypeScript |
| Interface | React |
| Bouwen en routes | Vite met React Router als framework |
| Gegevens ophalen | TanStack Query |
| Formulieren | react-hook-form met zod |
| Teksten | i18next |
| Opmaak | Tailwind met de tokens uit DESIGN |
| Database, inloggen, opslag, functies | Supabase, een project |
| Tests | Vitest, Playwright voor de hoofdflow, de SQL-test voor de rechten |
| Meten op de site | zelf tellen, in een eigen tabel in Supabase, zonder cookie en zonder gegevens van de persoon (ARCHITECTUUR 3.31) |

### 3.2 Kiezen bij de stap

Geen van deze keuzes breekt code. De dienst zit achter een eigen bestand en is te wisselen.

| Onderdeel | Ons voorstel | Stap |
|---|---|---|
| Waar de site en de app draaien | Vercel, met een voorbeeld per tak (ARCHITECTUUR 3.14) | F.4 |
| Mail vanuit de app | Brevo, met servers in Europa, op een eigen afzenderdomein (ARCHITECTUUR 3.23) | V.9 |
| De nieuwsbrief | dezelfde maildienst, Brevo | V.15 |
| Fouten opvangen | zelf, in Supabase: `report-error` en `client_errors`, zonder persoonsgegevens (ARCHITECTUUR 3.37). Eerst stond hier Sentry | 0.3 |
| Pdf maken | in een edge function, met `pdf-lib` (ARCHITECTUUR 3.72) | 2.11 |
| De controle van het KvK-nummer | de koppeling van de KvK. Zonder koppeling slaan we het nummer op zonder controle | 0.9 |

### 3.3 Supabase zonder Docker

We werken rechtstreeks op het project in Supabase, zonder lokale kopie.

| Wat | Hoe |
|---|---|
| Het schema | migraties in `supabase/migrations/`, vanaf de laptop naar het project met de CLI |
| Edge functions | uitrollen met de CLI, in de stand die geen Docker nodig heeft |
| De typen | met de CLI uit het project, naar `src/core/data/database.types.ts` |
| Een functie proberen | op het project zelf. Lokaal draaien kan alleen met Docker |

De CLI is versie 3. Die werkt zonder vlag op een lokale database: elke opdracht voor de database krijgt `--remote`, en elke wijziging aan het project `--yes` (ARCHITECTUUR 3.11). Of het pushen van migraties en het maken van de typen zonder Docker werkt, blijkt in stap F.3. Werkt het niet, dan gaan de migraties via de SQL-editor van Supabase en blijven de bestanden in het repo de bron.

**Naar live.** Bij de start van de pilot komt er een tweede project. Ons advies: bouw dat uit de migraties, niet uit een kopie van de database. Dan komen er geen testaccounts en testgegevens mee.

---

## 4. De database

1. **Het hele schema gaat in een keer in het project**, in stap F.3. Het is als geheel getest, en de site heeft al tabellen nodig voor de aanmelding.
2. **De test draait lokaal** met `npm run db:test`, uit `supabase/migrations/` zelf, voor een migratie naar het project gaat. Het project blijft schoon.
3. **Na elke push een korte controle**: `supabase/tests/control.sql` telt hoeveel tabellen er zijn en of er een zonder beveiliging is. De uitkomst is 64 en 0 tot er een tabel bijkomt.
4. **Een wijziging is een nieuwe migratie**, nooit een aanpassing van een oude. Eerst DATABASE, dan de test, dan de migratie.
5. **De vaste gegevens** komen als eigen migraties, bij de fase die ze nodig heeft.

Een migratie krijgt het eerstvolgende vrije nummer op het moment dat hij gemaakt wordt (ARCHITECTUUR 3.13). De nummers vanaf `0007` hieronder zijn de volgorde van het plan, niet het bestand.

| Migratie | Inhoud | Stap |
|---|---|---|
| `0001_tables` | enums en de 62 tabellen | F.3 |
| `0002_functions` | functies en de kaarten | F.3 |
| `0003_policies` | de beveiliging per rij, rechten, triggers, opslag | F.3 |
| `0004_settings` | de tien instellingen | F.3 |
| `0005_additions` | de tijdzone, begrenzen per afzender, het overzicht van verstuurde mails (ARCHITECTUUR hoofdstuk 4) | F.3 |
| `0006_storage_buckets` | de zes buckets voor bestanden | F.3 |
| volgende vrije nummer | de soorten certificaten | 1.1 |
| volgende vrije nummer | de vragen van de intake | 1.1 |
| `0036_checklist_2027_1` | de dertien vragen en de voorbeelden per sector, gemaakt met `scripts/seed-dossier.mjs` | 2.1 |
| `0037_example_roles` | de voorbeeldrollen, gemaakt met `scripts/seed-dossier.mjs` | 2.1 |
| volgende vrije nummer | de twee sjablonen met de clausules (DOSSIER 10) | 2.10 |
| volgende vrije nummer | de leesfuncties voor de lijsten, een per stap (ARCHITECTUUR hoofdstuk 5) | 2.2 tot en met 2.17 |
| 0053 | de landenregels voor de zes landen | 2.13 |
| volgende vrije nummer | het bedrag van het rechtsvermoeden, zodra het officieel is | los |

De test dekt de edge functions niet: hij doet hun werk na. Elke functie krijgt bij zijn stap een eigen controle: een aanroep als de juiste persoon, een als de verkeerde, en een zonder sessie.

---

## 5. Het skelet

De mappen van `src/` staan in COMPONENTS 1.2. Daarbij komt:

```
supabase/
  migrations/
  functions/
    _shared/        de client, de controle van rechten, tokens, mail, foutcodes
    <naam>/index.ts een map per functie
  tests/            de SQL-test en de controlequery
content/
  leren/  blog/  juridisch/
```

`_shared` bewaakt de vijf regels uit DATABASE 12.1 op een plek: het recht van de aanroeper, niets teruggeven wat hij niet mag lezen, de mens achter de handeling vastleggen, een fout die niets verraadt, en het recht om in te huren.

---

## 6. De stappen

Per stap: wat het oplevert, de pagina's, de functies en de test. De lijst van bestanden maken we bij de stap, uit de paginadocumenten.

### F. Fundament

Klaar wanneer: een lege pagina staat op de preview en het schema staat in Supabase.

| Stap | Wat | Test |
|---|---|---|
| F.1 | Het repo en het skelet: de instellingen van Vite, React Router, TypeScript, Vitest en eslint met de regels voor imports, `index.css` met de tokens, de lettertypen als eigen pakket | `npm run check` is groen. Een vooraf gebouwde pagina en een pagina van de app openen allebei |
| F.2 | De registers: routes, labels, rechten. De opzet van i18next | een onbekende sleutel is een fout van de typen |
| F.3 | Het project in Supabase, de migraties 0001 tot en met 0005, de typen | de controlequery geeft 64 en 0 |
| F.4 | De host, een preview per tak, het terugvallen op de app voor onbekende adressen | de preview opent, ook op een adres van de app |

### V. De site

Klaar wanneer: alle pagina's van groep A en B die in de pilot live gaan staan op de preview, in licht en donker, en een schone browser laat na een bezoek aan elke pagina niets anders zien dan wat in de tabel op de cookiepagina staat.

Vooraf nodig: het ontwerp van de site in DESIGN, en de teksten in TEKSTEN.

| Stap | Wat | Pagina's en functies | Test |
|---|---|---|---|
| V.1 | De primitives van de site (COMPONENTS hoofdstuk 9, week 1) | | toetsenbord en focus per primitive |
| V.2 | De patronen voor de voorbeelden: `OutcomePill`, `StatusChip`, `PersonStepRow` met `personStep`, `OutcomeSummary`, `QuestionCard`, `TermsSummary`, `DeadlineRow`, `PartyLine`, `Attribution`, `SourceNote` | | de regels uit COMPONENTS 9.2 |
| V.3 | `SiteFrame`, `PrimaryCta`, `Section`, `Timeline`, `Reveal`, `FeatureCard`, `PriceLine`, `AppExample` met de vaste gegevens | | de primaire actie volgt de instelling. Minder beweging zet alles stil |
| V.4 | Home | A1 | op een telefoon staat het voorbeeld boven de vouw |
| V.5 | Functies, de tijdlijn | A2 | nergens een datum |
| V.6 | Mensen en dossiers | A3 | |
| V.7 | Planning | A4 | de stand is Volgende stap, zonder prijs |
| V.8 | Prijzen | A8 | de prijs van de kern en van een module komt uit `modules` of uit de terugval, en er staat geen ander bedrag. Besloten op 19-12 door Pascal: de prijs van een module staat er al voor de module openbaar is |
| V.9 | Contact en aanmelding, met de maildienst en de basis van de gedeelde code van de functies: invoer controleren, begrenzen, mail, foutcodes | A10, A10a, `submit-contact` | een mislukte verzending kost de bezoeker zijn tekst niet. De mail komt aan. De elfde poging binnen een uur wordt geweigerd |
| V.10 | De pagina's per doelgroep | A11, A12, A13 | |
| V.11 | Veelgestelde vragen | A9 | |
| V.12 | Lezen: `Prose`, de kop van een artikel, Markdown | | een artikel zonder bron of controledatum bouwt niet |
| V.13 | Leren, met de vijf artikelen | A16, A17 | |
| V.14 | Het blog. Leren is erin opgegaan (ARCHITECTUUR 3.28) | A22, A23 | een categorie zonder berichten staat er niet |
| V.15 | De nieuwsbrief | `subscribe-newsletter`, `confirm-newsletter`, `unsubscribe-newsletter` | zonder bevestiging komt er geen adres op de lijst |
| V.16 | De juridische pagina's | B1 tot en met B5 | elke tekst toont zijn versie |
| V.17 | Zelf tellen | `track-visit`, `site/analytics.ts`, migratie met `page_views`, een script in `supabase/admin/` om te lezen, een nieuwe versie van de privacyverklaring | er wordt niets op het apparaat bewaard en geen adres van de verbinding opgeslagen. Een linkpagina en de app tellen niet mee |
| V.18 | De lijst voor zoekmachines, de feed, titels en omschrijvingen. Nalopen in een schone browser, met het toetsenbord en op een telefoon | | de tabel op de cookiepagina klopt met de browser |

### M0. Inloggen en de schillen

Klaar wanneer: een bedrijf dat wij uitnodigen maakt een account, komt in de app en nodigt een collega uit.

| Stap | Wat | Pagina's en functies | Test |
|---|---|---|---|
| 0.1 | De rest van de primitives: `Async`, de standen, `Modal`, `ConfirmDialog`, `Dropdown`, `Tabs`, `Switch`, `useToast` | | `Async` zonder skelet compileert niet |
| 0.2 | De laag voor gegevens: de client, de aanroep van functies, de foutcodes, de sessie, de onderneming waarvoor je werkt | | een onbekende foutcode geeft de algemene tekst |
| 0.3 | Fouten opvangen, en de drie systeempagina's | I1, I2, I3 | bestaat niet en mag niet geven dezelfde pagina |
| 0.4 | `AuthFrame`, inloggen, wachtwoord vergeten en herstellen | C1, C5, C6 | een onbekend adres en een fout wachtwoord geven dezelfde melding |
| 0.5 | Registreren en e-mail bevestigen | C2, C3, C4, de functies van Account uit DATABASE 12 | het land bepaalt welk nummer er gevraagd wordt |
| 0.6 | `AppFrame`, de rail, de wisselaar, `PageShell`, de bewakers, `Can`, `buildNavigation`, `HireGate` | | de navigatie per soort onderneming klopt met COMPONENTS 5.4 |
| 0.7 | De rest van de gedeelde code van de functies (sessie, rechten, tokens), de linkpagina als patroon, en de uitnodiging | D1, `invite-member`, `invite-pilot`, `accept-org-invite` | de zeven standen. Een token voor een ander doel opent niets |
| 0.8 | Account | H1 | |
| 0.9 | Onderneming, met de controle van het nummer | H2, `verify-registration`, `update-registration` | het land is alleen via de functie te wijzigen |
| 0.10 | Team en rollen, met het overdragen | H3, `transfer_ownership` | er is altijd precies een eigenaar |
| 0.11 | Modules en abonnement, in de vorm van de pilot | H4, `enable_hiring` | een zzp'er die inhuren aanzet, krijgt drie onderdelen erbij |

### MB. Ons eigen beheer

Direct na M0, besloten op 20-12. Klaar wanneer: Pascal logt in, ziet het bezoek en de aanmeldingen, en zet een bericht in Backstage zonder de code aan te raken.

De twee schermen voor gegevens die er pas later zijn, staan bij de stap die die gegevens maakt (besloten op 20-12, ARCHITECTUUR 3.50): B.5 Soorten certificaten (T3) direct na 1.2, en B.6 Meldingen over regels en bronnen (T2) direct na 2.13. B.7 tot en met B.10 kwamen erbij op 20-12, op verzoek van Pascal: wat tot dan een script in `supabase/admin/` was (ARCHITECTUUR 3.51).

| Stap | Wat | Pagina's en functies | Test |
|---|---|---|---|
| B.1 | Wie het beheer in mag: een eigen vlag voor Kordis zelf, `AdminFrame` en de bewaker | `/beheer`, `is_kordis_admin` | een gewone gebruiker krijgt dezelfde pagina als bij een adres dat niet bestaat |
| B.2 | Aanmeldingen, vragen en klanten, en een pilotbedrijf uitnodigen | T1 | elke actie staat in het logboek |
| B.3 | Bezoek: het dashboard | T4 | de cijfers kloppen met de telling in de database, en geen enkele rij noemt een persoon |
| B.4 | Berichten maken en bewerken, met een voorbeeld. Opslaan zet het bestand in de repo op GitHub, Vercel bouwt opnieuw | T5, `save-post` | een bericht dat niet door de controle van de kop komt, wordt niet opgeslagen. De sleutel van GitHub staat alleen in de functie |
| B.7 | Fouten in de app: de fouten die de app zelf opvangt, de laatste eerst, te zoeken op het kenmerk dat een klant doorgeeft, en hoe vaak dezelfde fout voorkomt | T6, `client_errors` | met het kenmerk uit I1 is de fout te vinden, en geen rij noemt een persoon |
| B.8 | Nieuwsbrief: wie er ingeschreven staat, bevestigd of niet, en wie zich afmeldde, met de aantallen. Versturen hoort er niet bij | T7, `newsletter_subscriptions` | een afgemeld adres staat niet bij de ingeschrevenen, en het beheer kan niemand inschrijven |
| B.9 | Beheerders: wie het beheer in mag, iemand toevoegen met zijn e-mailadres, of weghalen | T8, `kordis_admins` | de laatste beheerder kan niet weg, en elke wijziging staat in het logboek |
| B.10 | Instellingen: de tien instellingen met hun uitleg, en een waarde wijzigen | T9, `app_settings` | een waarde buiten de grenzen wordt geweigerd, en elke wijziging staat in het logboek met de oude en de nieuwe waarde |

### M1. Werk-paspoort

Klaar wanneer: een zzp'er heeft een compleet paspoort met certificaten, een intake en eigen voorwaarden.

| Stap | Wat | Pagina's en functies | Test |
|---|---|---|---|
| 1.1 | De migraties 0010 en 0011. De primitives voor datum, bedrag, getal en bestand. `UploadField`, `DocumentRow`, `AutosaveStatus`, `HelpLink`, `certificateStatus`, `intakeStatus` | | de status van een certificaat heeft dezelfde grenzen als de SQL |
| 1.2 | Werk-paspoort, met certificaten en verzekeringen | F1 | een bestand van een ander is niet op te halen |
| B.5 | Soorten certificaten in ons beheer: de lijst, de eigen namen bij Anders met hoe vaak ze voorkomen, een soort toevoegen of een eigen naam aan een soort koppelen | T3, FLOWS BH-4 | wie Anders koos en wiens naam aan een soort is gekoppeld, ziet voortaan dat soort, en zijn upload blijft staan |
| 1.3 | De intake | F2 | een ingediende intake is niet te wijzigen. Een nieuwe vervangt de oude |
| 1.4 | `TermsForm`, `termsSchema`, `PresumptionNotice`, en Mijn voorwaarden | F6 | de regels over de afspraken uit COMPONENTS 9.2 |

### M2. De hoofdflow

Klaar wanneer: een planner maakt een project met rollen, nodigt iemand uit met afspraken, rondt af, legt vast, en beide tekenen. Ook met een klus in het buitenland en een uitvraag.

| Stap | Wat | Pagina's en functies | Test |
|---|---|---|---|
| 2.1 | De migraties 0036 en 0037, gemaakt uit DOSSIER | `scripts/seed-dossier.mjs` | de vragen zijn letterlijk die uit DOSSIER |
| 2.2 | Projecten: overzicht, aanmaken, bewerken, het detail met de tabs | E2, E3, E4, E5, `create_project` | een projectleider ziet alleen zijn eigen projecten |
| 2.3 | Rollen: de tab, de rol met eisen en de elf vragen, Onze rollen | E4.6, E11, H8, `add_project_role`, `adopt_example_role`, `reschedule_project_role`, `add-role-requirement` | na het uitnodigen ligt de rol vast, een eis toevoegen kan nog |
| 2.4 | Netwerk en kennismaken | E10, E12, D5, F9, `invite-connection`, `get-intro-by-token`, `accept-connection`, `end_connection`, `set_passport_sharing` | het telefoonnummer van de planner gaat nooit naar de zzp'er |
| 2.5 | De vaste afspraak: voorstellen, antwoorden, beeindigen, en de voorwaarden bij een uitnodiging. `TermsChanges`. Laten tekenen schuift naar 2.12 (ARCHITECTUUR 3.66) | E12, F9, D5, `propose-terms`, `respond-to-terms`, `end-standing-agreement` | een set afspraken wijzigt nooit, een voorstel maakt een nieuwe |
| 2.6 | Persoon inhuren, met de snelle route | E6, `send-booking-invite`, `apply_standing_agreement`, `fast_route_blockers` | iemand buiten het netwerk uitnodigen wordt geweigerd |
| 2.7 | De klus aan de kant van de zzp'er, met de berichten bij een klus | D2, F3, F4, `get-job-by-token`, `respond-to-booking`, `my_jobs` | accepteren vraagt een account, afwijzen niet. Het paspoort is pas na het accepteren leesbaar |
| 2.8 | De tab Mensen, met herinneren en annuleren | E4.1, `cancel-booking` | de stand is voor planner, projectleider en zzp'er dezelfde gebeurtenis |
| 2.9 | Afronden per persoon | E9, `start_dossier`, `set_dossier_answer`, `evaluate-dossier`, `booking_terms_facts`, `inquiry_history` | een afwijking zonder toelichting wordt geweigerd. Nergens is een richting te zien |
| 2.10 | Het dossier: de uitkomst, de besluiten bij Twijfel, de clausules, intrekken. `AnswerOrigin`. De migratie met de twee sjablonen en de clausules; de tekst van de documenten eerst aan Pascal voorleggen | E8, `withdraw-dossier` | de zzp'er ziet het dossier pas na het vastleggen |
| 2.11 | Vastleggen: de momentopname, de hash, de opdrachtbevestiging als pdf, de eerste handtekening en het verzoek aan de zzp'er met de mail (ARCHITECTUUR 3.72) | `lock-dossier`, E8, F4 | na het vastleggen wijzigt niemand het dossier, ook wij niet |
| 2.12 | Tekenen door de zzp'er via de link uit 2.11, ook de vaste afspraak die op Wacht op handtekening staat (ARCHITECTUUR 3.66) | D3, G2, `request-agreement-signature`, `get-signing-by-token`, `submit-signature`, `withdraw-agreement`, `remind-signature`, `CommitRecords`. `request-signature` komt met 2.13, met de eerste documenten die je zelf toevoegt | getekend is het pas als beide hebben getekend. Het bewijsblad klopt |
| 2.13 | Buitenland en documenten: de migraties 0052 en 0053, de twee tabs (ARCHITECTUUR 3.74) | E4.3, E4.2, de blokken op F4 en D2, `build_country_items`, `request-signature`, `remind-country-item` | Zelf nagaan is geen verplichting en geen vrijstelling |
| B.6 | Meldingen over regels en bronnen: de knop Klopt dit niet meer? bij een landenregel en een bron, de tabel voor meldingen (migratie 0054), en in ons beheer de meldingen met de regel en de versie, antwoorden, en de controledata (ARCHITECTUUR 3.75) | T2, FLOWS BH-2, DOSSIER 11.3, `answer-report` | een melding verandert zelf niets, en de melder ziet ons antwoord |
| 2.14 | De uitvraag, aan beide kanten | E13, E14, E15, F7, F8, D4, `send-inquiry`, `get-inquiry-by-token`, `respond-to-inquiry`, `assign-inquiry`, `close-inquiry` | een dag die wordt vastgehouden is bezet voor een ander bedrijf, niet voor het bedrijf dat vraagt |
| 2.15 | Ketens | E4.5, `create-sub-booking`, `chain_for_booking`, `ChainLink` | het bedrijf erboven ziet een aantal en ja of nee, nooit een uitkomst |
| 2.16 | De bundel als pdf | `export-dossier` | werkt ook na opzeggen |
| 2.17 | Startpunt, het overzicht van dossiers, de historie | E1, E7, E4.4, `archive_booking`, `FilterBar` | filteren op uitkomst kan alleen bij dossiers |
| 2.18 | Gegevens en privacy | H7, `process-account-deletions` | verwijderen is terug te draaien tot de dag zelf |
| 2.19 | De hoofdflow als test in Playwright | | de hele flow, van project tot twee handtekeningen |

De volgorde volgt het werk van de planner. Na stap 2.12 werkt de hoofdflow. Wat daarna komt, breidt hem uit.

### M3. Agenda en meldingen

Klaar wanneer: een klus staat in beide agenda's en in een agenda van buiten.

| Stap | Wat | Pagina's en functies | Test |
|---|---|---|---|
| 3.1 | Beschikbaarheid, en de strook in het netwerk en de uitvraag | F5, `network_availability`, `AvailabilityStrip` | een bedrijf ziet beschikbaar of niet, nooit waarom |
| 3.2 | Agenda | G1 | |
| 3.3 | Meldingen, voorkeuren en de dagelijkse herinneringen | G3, H5, `send-reminders` | hooguit een herinnering per dag per onderwerp |
| 3.4 | Agenda koppelen | H6, `ical-feed` | een ingetrokken link geeft niets meer |
| 3.5 | Signalen: de stand van een handtekening en de teller | `useSignal` | een signaal bevat geen inhoud |

### MP. Planning in de kern

Besloten op 24-12 (MASTERPLAN besluit 33 tot en met 36). Heel Planning hoort bij de kern, ook crew leveren, de chat en beoordelen, en komt voor de pilot. De kern kost dan 49,50 euro.

De regel voor elke stap: de planner doet alles vanuit het project, in een makkelijke flow. Dagen, team, de uitvraag en bevestigen zijn onderdelen van het project, geen losse pagina's waar hij heen en terug moet. Wat al bestaat (rollen, netwerk, afspraken, uitvraag, dossiers) blijft hetzelfde en krijgt er dagen en shifts bij.

Klaar wanneer: een planner plant een project van de dagen tot een bevestigde planning zonder het project te verlaten, en iedereen ziet zijn shifts in zijn agenda.

Eerst de site en de voorbereiding, zoals voor de rest van de kern. De bouwstappen schrijven we in P.6, als de paginadocumenten er zijn.

| Stap | Wat | Pagina's en documenten | Test |
|---|---|---|---|
| P.1 | De site en de prijs: Planning in de kern, 49,50 euro | A02, A04, A08, A13, H04, TEKSTEN-SITE en TEKSTEN-APP-M0 (`auth.choose.company.price`, `settings.modules.*`), `site/modules.ts`, `site/pricing.ts`, een migratie voor `modules`, en een nieuwe versie van de voorwaarden en de pilotafspraak (JURIDISCH 187 en 348) | de prijs op Prijzen is die uit `modules`, het jaar is twaalf maanden voor de prijs van tien, Planning staat niet meer als losse module |
| P.2 | De paginadocumenten van Planning | J1 tot en met J15, en wat Planning verandert aan D1, D2, D4, E00, E3, E4, E4.1, E5, E6, E10, E12, E13 tot en met E15, F1, F4, F5, F9, G1, G3, H3, H4, H5 en H6. F3 en F8 volgen D2 en D4. Geschreven op 24-12, de keuzes in ARCHITECTUUR 3.89 | elke flow PL-1 tot en met PL-12 heeft zijn pagina's, en PL-1 loopt zonder het project te verlaten. Pascal heeft ze nagekeken |
| P.3 | De teksten van Planning | `KORDIS-TEKSTEN-APP-MPA.md` en `KORDIS-TEKSTEN-APP-MPB.md`, de mails in TEKSTEN-MAILS 8b (ARCHITECTUUR 3.90) | Pascal heeft ze nagekeken |
| P.4 | De tabellen en functies | DATABASE 15, met de migraties `0068` tot en met `0072` en hun controles in `supabase/tests` (`docs/sql` is een archief, 3.13). Ook de toeslag voor avond in `terms_sets` (ARCHITECTUUR 3.89) | de databasetest en de tegenproef |
| P.5 | De bouwstenen | COMPONENTS 3.7, 4.15 tot en met 4.20, 8 en 9 (ARCHITECTUUR 3.92). De paginadocumenten met Afgemeld en terugblik | elke bouwsteen die op drie pagina's staat of een regel bewaakt, staat in COMPONENTS met zijn props en de pagina waar hij eerst gebouwd wordt. Pascal heeft het nagekeken |
| P.6 | De bouwstappen van Planning | dit BOUWPLAN, de stappen P.7 tot en met P.19 hieronder (ARCHITECTUUR 3.93) | Pascal heeft ze nagekeken |
| P.7 | Dagen | J1, de stappenbalk op E4, E5 bij een andere periode. `save-shift`, `copy-shifts`, `remove-shift` met `mail.shift.removedStaff`. `slotState`, `ShiftLine`, `RolePicker` | een nachtshift hoort bij de dag waarop hij begint; wie op een weggehaalde shift stond, krijgt een melding. Gebouwd op 24-12 (ARCHITECTUUR 3.94) |
| P.8 | Eigen personeel | J6 als tab van Netwerk. `invite-member` en `accept-org-invite` geven de rollen mee aan `create_org_invite`. `RoleLabels`, `CertificateFlag` | het interne uurtarief ziet alleen de eigenaar |
| P.9 | Inhuur: inplannen en bevestigen | J2 per dag en per persoon, het paneel Wie met eigen mensen en netwerk, E6 in shiftstand met `send-booking-invite` en `mail.job.inviteShifts`, overzicht en bevestigen. `plan-member`, `clear-assignment`, `confirm-planning`, `mail.staff.slotsOpened`. `StatusChip` slot, `ClashMark`, `ShiftAvailability`, `WaitingList`, `DayGrid` | een botsing zegt de planner nooit waarom; de telling klopt met de standen |
| P.9a | Het project in drie stappen, de documenten | E4 en E4.1 opnieuw, en wat het verandert aan J1, J2, E4.2 tot en met E4.6, E2, E3, E6, E8, E11, E15 en J8. De teksten in MPA 1 (Het project in drie stappen), PAGINALIJST 0.14, FLOWS 0.14, COMPONENTS (`StepTabs`), ARCHITECTUUR 3.101. Geschreven op 25-12 | Pascal heeft ze nagekeken |
| P.9b | Het project in drie stappen, de bouw | `StepTabs` in `core/ui`. E4 met Opzet, Inhuur en Dossiers en de tabs Chat en Historie, de regel waar het project opent, en de primaire actie per stap. Opzet met de rollen en Dagen en shifts. Dossiers op `/projecten/:id/dossiers` met Wat op je wacht, de dossiers per rol, en Documenten, Buitenland en Keten als onderdelen. In Inhuur Per persoon in drie groepen, het paneel van een persoon met Herinner, Bericht sturen en Annuleren, Afgewezen en geannuleerd, en de concepten en voorstellen over afspraken in Wat op je wacht. De oude adressen openen de goede stap. De rij op E2 met plekken, dossiers en wat op je wacht. De links in de mails naar de nieuwe adressen, en de functies die ze versturen opnieuw in het project. De oude sleutels uit de teksten | elke telling staat op een plek en telt zoals de stap; `/projecten/:id/mensen`, `/documenten`, `/buitenland`, `/keten` en `/dagen` openen de goede stap; het getal op een tegel is de som van zijn Wat op je wacht zonder Herinner; de hoofdflow (2.19) loopt door de drie stappen |
| P.10 | De shifts bij wie erop staat | D2, F4, G1 en de agendafeed (H6) met shifts. Accepteren per shift, een voorstel op tijden, afmelden. `answer-shifts` voor de antwoorden per shift, het voorstel op tijden en afmelden (ARCHITECTUUR 3.103), de mails `mail.shift.*`. `ShiftAnswer`, `TimesChange`, `SignOffDialog`, `StatusChip` shift | een concept toont niets; een voorstel tegelijk; afmelden vraagt geen reden |
| P.11 | De uitvraag per shift | D4 en F8 per shift, E14 en E15 als paneel in Inhuur, E13 als lijst naar de projecten. `mail.inquiry.receivedShifts`, `mail.inquiry.assignedShifts` | dezelfde afspraak per project in een antwoord |
| P.11a | Afronden in een keer per persoon en per rol | E9 stap 1 als lijst om te lezen (`RoleAnswerRow`) met Ik heb alles gelezen, en Ook voor de andere van een rol (`ConfirmOthersSheet`). E4.1 met Nog vraag 12 en 13. Migratie `0081` met `confirmed_how`, `facts_seen`, `confirm_role_answers` en `confirm_role_answers_for_role`, en de twee fouten in `answer_role_question` en `adopt_role_answers`. De momentopname en de bundel zeggen hoe bevestigd is. DOSSIER 3.4 en 11.4, E9, E4.1, FLOWS KE-3, ARCHITECTUUR 3.105, de teksten `complete.*` en `dossier.confirmedHow.*`. Besloten op 25-12 | een persoon in vier klikken: Ik heb alles gelezen, vraag 12, vraag 13 en de uitkomst; een rol van drie mensen in een keer, elk dossier met zijn eigen antwoorden en `all_role`; bij een andere afspraak blijven vraag 7, 8 en 9 open voor die persoon; een antwoord van de rol dat ongewijzigd wordt bewaard, zet niets terug |
| P.12 | Crew-leveranciers en afspraken | H4 met Crew leveren aan, J10, de uitnodiging aan een leverancier. Een migratie om Crew leveren aan te zetten, want die functie is er nog niet. De mails `mail.crew.supplier*` en `mail.crew.agreement*`, en de herinnering een maand voor een afspraak afloopt (`mail.crew.agreementEnding`) in `send-reminders` | een prijs staat er alleen als er een afspraak is; een projectleider ziet geen prijs |
| P.13a | Crew aanvragen en leveren, met mensen in dienst | De menugroep Crew leveren. J11. J12 voor mensen in dienst: inplannen, Niet te leveren, Aanvraag afwijzen, vervangen, Bekijk wijziging met de oude tijden, Vervanger kiezen na een afmelding; een plek van een zzp'er alleen als regel om te lezen. J13 met Uit Eigen personeel, Iemand nieuw in dienst (`invite-member` met de rol crew) en Uit je netwerk (alleen toevoegen). J14. In Inhuur Crew aanvragen met de prijs, Bekijk namen, Plek intrekken en Aanvraag intrekken, de groep Crew van een leverancier in Per persoon, en de regels in Wat op je wacht. De bel voor alle soorten van planning, shifts, eigen personeel en crew-aanvragen. De mails `mail.crew.*` aan de leverancier behalve `jobDeclined`, en alle mails aan het bedrijf. Migratie `0084` met `crew_supply_since`, de oude tijden van een crewlid, `crew_request_mail_rows` en `planning_mail_rows` zonder crew. `request-crew`, `assign-crew-member`, `decline-crew-request` en de andere schrijfacties van 0071 als edge functions. ARCHITECTUUR 3.108. Gebouwd op 26-12 | het bedrijf ziet per plek alleen de naam en of een certificaat ontbreekt, in de databasetest en in vitest; zes plekken over drie dagen gevuld met twee mensen in dienst; een projectleider ziet geen prijs; de oude tijden gelden tot Akkoord; een plek op een aanvraag die niet meer open is, krijgt niemand; de databasetest en de tegenproef |
| P.13b | Een zzp'er als crewlid, en Beschikbaarheid | E6 in ketenstand vanuit J12 (paneel, en `/aanvragen/:id/inhuren` op een telefoon) met `create-sub-booking` onder de aanvraag, de vraag over leiding en toezicht en de telling van gratis dossiers voor een leverancier die zzp'er is. `job_shifts` en `booking_shift_lines` voor crew-opdrachten, zodat D2, F4 en `mail.job.inviteShifts` de shifts tonen. De crew-tak in `answer-shifts`. `mail.crew.jobDeclined` via `respond-to-booking`, en `job_declined` van een crew-opdracht in de groep crew. Iemand anders kiezen, Bekijk plek met de shift weghalen of de opdracht annuleren. J13 Iemand nieuw als zzp'er (`invite-connection` met `crewRoles`). J15 met `crew_availability`, en de link Bekijk beschikbaarheid in J12 | twee mensen in dienst en een zzp'er: de zzp'er krijgt een opdracht met een dossier met de leverancier als opdrachtgever, en het bedrijf ziet drie namen en of een certificaat ontbreekt, niets meer; het bedrijf ziet de naam van de zzp'er alleen voor de shifts die hij accepteerde; shifts die hij afwijst, gaan weer open bij de leverancier en niet bij het bedrijf; J15 voor 40 mensen over een maand |
| P.14 | Chat en Berichten | J4, J8, het chatblok op F4, Bericht sturen op F9 en E12. `start-conversation`, `post-conversation-message`, `mail.chat`, `mail.message`. `MessageThread`, `ReaderCount`. De privacyverklaring krijgt een versie voor de chat en de berichten | anderen zien alleen hoeveel er meelezen; een gearchiveerd project zet de chat dicht |

### MD. Een nieuw ontwerp

Besloten op 26-12: Pascal is niet tevreden over het huidige ontwerp. De bouw pauzeert na P.14, zodat er geen pagina's meer in het oude ontwerp bijkomen. De teksten, de flows, de rechten en de database veranderen niet. Groen en oranje blijven alleen bij de uitkomst van een dossier.

**De richting, gekozen op 26-12.** Het voorbeeld is de webapp van Bonsai op Mobbin (de schermen, de UI-elementen en de flows), met een eigen, vrolijker palet: paars als hoofdkleur (`#5b4cf0`), roze en blauw ernaast, een heel lichte paarse ondergrond en witte kaarten. Pascal gaf akkoord op vier proeven, die als bron in `docs/ontwerp/` staan: het Startpunt, Inhuur, de klus op een telefoon en de homepage van de site.

**Wat we van Bonsai overnemen**, als patroon, niet als functie:

| Patroon | Zoals bij Bonsai | Bij Kordis |
|---|---|---|
| De schil | lichte zijbalk met de organisatie bovenaan, zoeken, groepen met een kop, onderaan de rest; in te klappen tot iconen. Bovenbalk met het pad, een knop + voor iets nieuws en het menu van je account | het menu uit `navigation.ts` met zijn groepen; + opent de acties die er al zijn (project, persoon inhuren); de organisatie wisselen zoals nu |
| Een overzicht | datum en begroeting, een rij cijfers, daaronder kaarten met een kop en een keuze voor de periode | het Startpunt van een bedrijf en van een zzp'er |
| Een lijst | zoeken, Filter en Sorteren als knoppen, rechts de hoofdactie, een tabel met dunne lijnen, de stand als gekleurd label, een menu ⋯ per rij | Projecten, Dossiers, Netwerk, Uitvragen, Aanvragen, het beheer; lijsten met veel per rij blijven een accordeon (ARCHITECTUUR 3.102) |
| Een detailpagina | kop met een gekleurd blokje, de naam, de stand en ⋯; tabs eronder; links het werk, rechts een smalle kolom met eigenschappen in blokken die inklappen | het project, een persoon (E12), een klant, een dossier (E8), een aanvraag (J12) |
| Vensters | een venster in het midden met de titel, de velden en een knop over de hele breedte; een stap terug met een pijl; een paneel van rechts voor iets langers | de bestaande vensters en panelen (E6 als paneel, shifts, rollen) |
| Meldingen | een melding rechtsonder met een gekleurde rand bovenaan; een donkere tooltip | `toast` en de uitleg bij een getal |
| Formulieren | het label boven het veld, dunne randen, een rand in de hoofdkleur bij focus, een fout in rood eronder, een uitgeschakelde knop lichter | alle formulieren, met react-hook-form zoals nu |
| Leeg | een schets van wat er komt, een titel, een zin en een knop; een module die uit staat met een lijstje van wat hij doet en een knop | elke lege lijst; een module die uit staat (Modules en abonnement) |
| Instellingen | eigen zijbalk met ← terug, tabs bovenaan, per blok een titel en uitleg, Opslaan rechtsboven | Instellingen (H1 tot en met H8) |
| Agenda | een maand als raster met balken per klus | Agenda (G1) en Beschikbaarheid (J15) |
| Tekenen | tekenen of typen in een venster | Ondertekenen (D3) |
| Aanmelden | een scherm in twee helften: links het formulier met stippen voor de stap, rechts een voorbeeld | inloggen, een account maken en de eerste stappen (de site) |

Wat Bonsai heeft en Kordis niet (een timer, opgeslagen weergaven, een Gantt, zoeken met ⌘K), nemen we niet over zonder dat een document erom vraagt. Wat we tegenkomen, komt op een lijst voor later in ACTIES-PASCAL.

| Stap | Wat | Pagina's en bestanden | Test |
|---|---|---|---|
| D.1 | De voorbeelden | af op 26-12: Bonsai op Mobbin, de schermen, UI-elementen en flows | |
| D.2 | De richting | af op 26-12: de vier proeven in `docs/ontwerp/`, akkoord van Pascal | |
| D.3 | DESIGN opnieuw | gebouwd op 26-12: DESIGN v2 met de nieuwe tokens in licht en donker, de bouwstenen in de nieuwe stijl en hoofdstuk 11 met de twaalf patronen; DESIGN-SITE 2.0 naar de proef van de homepage; de oude versies in `docs/archief/`. `scripts/contrast.mjs` in `npm run check` (ARCHITECTUUR 3.112) | `npm run contrast` geeft 70 paren boven AA; elk patroon uit de tabel staat in hoofdstuk 11 |
| D.4 | De tokens en de primitives | gebouwd op 26-12: de tokens van DESIGN v2 in `src/index.css`; `core/ui` in de nieuwe stijl; nieuw `Pill`, `Badge`, `SplitButton`, `Tooltip` en `SidePanel`, en `ChoiceGroup` als rij. `/_dev/ui` toont ze in licht en donker (ARCHITECTUUR 3.113) | `npm run check` blijft groen, met het contrast op `src/index.css`; geen tekst, recht of route verandert |
| D.5 | De schil | gebouwd op 26-12: de rail op 232 op de lila ondergrond; de bovenbalk met het pad, + en het menu van je account; de bel in de bovenbalk; op een telefoon een menu dat inschuift (ARCHITECTUUR 3.114) | elke rol ziet zijn menu zoals nu (de tests van de navigatie zijn niet veranderd); op een laptop en een telefoon nagelopen |
| D.6 | De patronen | `core/patterns`: overzicht met cijfers, lijst met zoeken en filter, detailpagina met eigenschappen, accordeon, leeg, instellingenblok, agenda-raster. Gebouwd op 26-12: `StatCard`, `ChartCard`, `DetailHeader`, `DetailLayout`, `PropertiesPanel`, `SettingsBlock`, `MonthGrid`, de knop Filter en `EmptyState` met punten en schets (ARCHITECTUUR 3.115) | `/_dev/ui` toont elk patroon; de tests blijven groen |
| D.7 | De schermen van de planner | Startpunt, Projecten, het project met Opzet, Inhuur en Dossiers, Berichten. Gebouwd op 26-12: het Startpunt in kaarten zoals E1 het wil, de lijst met het tegeltje, de kop van het project met het tegeltje, de eigenschappen naast Opzet, de panelen van Inhuur van rechts, Berichten in een kaart (ARCHITECTUUR 3.116). Af op 26-12 | op een laptop en een telefoon nagelopen in de browser |
| D.7b | Inhuur zoals de proef | J2 naar `docs/ontwerp/proef-inhuur.html`: een dag open toont per rol wie er staat, hoe hij komt en zijn stand, een open plek met wie er kan, rechts het overzicht van de plekken, Planning bevestigen en Wie kan er nog. Besloten door Pascal op 26-12 | op een laptop en een telefoon nagelopen. Af op 26-12 |
| D.7c | Het Startpunt met cijfers | E1 opnieuw naar `docs/ontwerp/proef-startpunt.html`: een rij cijfers, de bezetting van de komende weken, Wat op je wacht, de komende projecten en Recent. Een nieuwe E1, de teksten en wat de database ervoor moet geven. Besloten door Pascal op 26-12 (ACTIES-PASCAL 7.10) | de cijfers kloppen met de projecten van het testaccount. Af op 26-12 |
| D.7d | De andere schermen van het bedrijf, het werk | Project aanmaken en bewerken (E3, E5), Persoon inhuren (E6), Dossiers (E7), een dossier en afronden (E8, E9), een rol (E11), Uitvragen (E13 tot en met E15) | elke route een keer geopend, op een laptop en een telefoon. Af op 26-12 |
| D.7e | De andere schermen van het bedrijf, de rest | Netwerk en een persoon (E10, E12), Eigen personeel (J6), Afspraken met leveranciers (J10), Agenda en Te ondertekenen voor het bedrijf (G1, G2), Meldingen (G3), Instellingen (H) | elke route een keer geopend, op een laptop en een telefoon. Af op 26-12 |
| D.7f | Nalopen | na het nakijken van D.7b tot en met D.7e vroeg Pascal op 26-12 alle pagina's kritisch en stap voor stap beter te maken. De schermen van het bedrijf zijn op 26-12 in twee rondes opnieuw nagelopen: twaalf paginaregels met het Startpunt als maat, de gedeelde delen in `core`, en elke pagina van D.7d en D.7e erop bijgewerkt, met haar paginadocument. Het Startpunt, Projecten, Opzet met Rollen en Inhuur Per dag bleven zoals ze waren (ARCHITECTUUR 3.120) | `npm run check` is groen (2050 tests); op een laptop en een telefoon nagelopen. Pascal keek op 26-12 en koos ervoor de tweede audit over te slaan. Af op 26-12 |
| D.8 | De schermen van de zzp'er | De klus (D2, F4), Mijn klussen, Agenda, Paspoort, Ondertekenen, op een telefoon eerst | op een telefoon nagelopen |
| D.9 | De rest van de app en het beheer | Crew leveren (J11 tot en met J15) en het beheer. Instellingen, Netwerk en Meldingen zitten sinds 26-12 in D.7e | elke route in de app een keer geopend, zonder fout |
| D.10 | De site en het aanmelden | de publieke pagina's (V) naar de proef van de homepage; inloggen en een account maken in twee helften | `check:build` blijft groen |

Bij elke stap van MD geldt: geen label of pill die over twee regels breekt, geen tekst die over iets anders valt, en geen scherm dat verspringt als een dropdown, paneel of melding opengaat. Nagelopen op een smalle laptop en op een telefoon, voordat Pascal het ziet.

Klaar wanneer Pascal de schermen heeft nagekeken. Besloten op 26-12: na D.7f gaat MP verder met P.15. D.8 tot en met D.10 gebeuren per pagina: een pagina die nog niet in de nieuwe stijl is, krijgt die bij de stap die eraan werkt. Aan het einde van MP lopen we na wat geen stap heeft geraakt (ARCHITECTUUR 3.121).

### MP. Planning in de kern, vervolg

Na MD, in het nieuwe ontwerp.

| Stap | Wat | Pagina's en documenten | Test |
|---|---|---|---|
| P.15 | Planbord | J5. `WeekNav`. Gebouwd op 26-12 (ARCHITECTUUR 3.122) | het planbord verandert niets |
| P.16 | Terugblik, favorieten en notities | J9, de blokken op E12, E10, F1 en F9. `submit-review`, de vraag (`queue_review_asks`) in `send-reminders`, `mail.review.*`. De privacyverklaring krijgt een versie voor de terugblik. Gebouwd op 26-12 (ARCHITECTUUR 3.123) | niets te lezen tot beiden gaven of de termijn voorbij is; geen gemiddelde |
| P.17 | Eigen agenda's, twee kanten op | H6 met de agenda's die meetellen, het blok op F5, een functie die ze elk half uur ophaalt, het adres versleuteld. De privacyverklaring krijgt een versie voor het lezen van de eigen agenda's. Gebouwd op 26-12 (ARCHITECTUUR 3.124) | alleen begin en eind worden bewaard; het adres is voor niemand te lezen |
| P.17b | Agenda's koppelen met Google en Outlook | H6 11: koppelen met Google en Outlook, per account kiezen welke agenda's meetellen en waar de klussen komen, een geaccepteerde klus per shift in die agenda en mee veranderen, ontkoppelen. De sleutel versleuteld. Een nieuwe versie van de privacyverklaring. Na het eigen domein en de apps bij Google en Microsoft (ACTIES-PASCAL 5b, ARCHITECTUUR 3.145) | een testaccount koppelt Google, zet Werk aan en Verjaardagen uit; een afspraak in Werk maakt hem bezet in F5; een geaccepteerde klus staat in de gekozen agenda en verdwijnt na afmelden; na ontkoppelen staat er niets meer van Kordis in |
| P.18 | Een project hergebruiken | Dupliceren op E4 en E3 (PL-12), met een migratie, want die functie is er nog niet. Gebouwd op 26-12 (ARCHITECTUUR 3.125) | namen en dossiers gaan nooit mee |
| P.19 | De zzp'er maakt zelf een vaste afspraak | F9 met Nieuwe afspraak invullen naast een set uit Mijn voorwaarden kiezen, en hetzelfde bij Opdrachtgever uitnodigen, met een tekst voor de zzp'er boven het formulier (ARCHITECTUUR 3.66, Later). De database en de functies kunnen het al. Gebouwd op 26-12 (ARCHITECTUUR 3.126) | het voorstel komt bij het bedrijf binnen zoals elk voorstel; geen prijs in de mail |
| P.20 | Een tegenvoorstel op tijden | Bekijk voorstel in Inhuur (J2) met zelf een ander voorstel naast Akkoord en Afwijzen, en het antwoord van de zzp'er op D2 en F4 (PL-4). Gebouwd op 26-12 (ARCHITECTUUR 3.127) | een shift verandert pas als beide kanten akkoord zijn |
| P.21 | Een dag toevoegen in een voorstel | in het voorstel van de zzp'er een dag erbij met tijden (D2, F4, PL-4), en in Bekijk voorstel bij het bedrijf. Gebouwd op 26-12 (ARCHITECTUUR 3.128) | een voorgestelde dag wordt pas een shift als het bedrijf akkoord geeft |
| P.22 | De hoofdflow van Planning als test | Playwright: PL-1 van dagen tot een bevestigde planning zonder het project te verlaten, en de shift in de agenda van wie erop staat | Gebouwd op 26-12: `e2e/planning.spec.ts`, groen. De hoofdflow van 2.19 is hersteld voor het nieuwe ontwerp en ook groen. ARCHITECTUUR 3.129 |
| P.23 | Iemand meenemen met shifts | Een zzp'er die iemand meeneemt (KE-5) kiest op welke van zijn shifts die komt. De meegenomene staat in Inhuur van het bedrijf als Zzp'er, via A, telt mee bij begroot tegenover gepland en bij Planning bevestigen, en heeft zijn shifts in zijn agenda. A rondt het dossier met hem af vanaf zijn eigen klus | Gebouwd op 27-12: migraties 0097 tot en met 0099, `create-sub-booking` met de shifts, Op welke shifts komt {naam}? in E6, Dossier met {naam} op F4, De rol op je klus (`/klussen/:id/rol/:rolId`), terug naar de eigen klus vanuit Afronden en het dossier. Controle: `npm run db:test` (N729 tot en met N739), `e2e/keten.spec.ts`. ARCHITECTUUR 3.130 |
| P.24 | De planning in vier stappen | Het project in Opzet, Uitvragen, Inplannen en Rond maken (PL-1). Uitvragen heeft de uitvraag en de crewaanvraag, met plekken bijvragen. Bevestigen in Rond maken: een zzp'er pas als zijn dossier is afgerond. Uitvragen in het menu onder Plannen | Gebouwd op 27-12: migratie 0101, de functie add-crew-slots, de tab Uitvragen, bevestigen in Rond maken. `npm run check` groen, `npm run db:test` 987 goed, de tegenproef 176 fout. ARCHITECTUUR 3.134 |
| U.1 | Uitvragen: documenten en teksten | J16 Uitvragen nieuw; J2 Inplannen met akkoord; D4, F7, F8 het antwoord; J10 tot en met J13 de leverancier; E13 alleen de lijst, E14 en E15 vervallen. De teksten `ask.*`, `askAnswer.*`, `crewAsk.*`, `mail.ask.*`. DATABASE 16, ARCHITECTUUR 3.135 | Pascal leest de documenten voordat U.2 begint. `npm run texts` klopt |
| U.2 | Uitvragen: het model in de database | De tabellen en functies van DATABASE 16, de trigger op shifts en het vervallen van een ja | `npm run db:test` slaagt, met controles op: een vervallen ja, twee keer akkoord op een plek, een shift die verandert, een crewlid zonder instemming, de gratis dossiers op, de rechten van de projectleider en de grenzen. De tegenproef geeft 176 plus de nieuwe |
| U.3 | Uitvragen: functies en mails | De edge functions van het plan, de mails `mail.ask.*` en de meldingen | De tests van de functies slagen. Geen prijs in een mail of melding |
| U.4 | Uitvragen: het paneel | J16 in het project, en E13 die naar het project leidt | Een zzp'er en een leverancier in een lijst, shifts per persoon, aantallen per regel, een keer versturen. Bekeken op laptop en telefoon |
| U.5 | Uitvragen: het antwoord van de zzp'er | D4, F7, F8 met de shifts, de voorwaarden en de dagen vasthouden | Een ja met voorwaarden, en na akkoord niets meer te doen |
| U.6 | Uitvragen: de leverancier | J11, J12 met voorkeursnamen, J10 zichtbaar, J13 instemmen | Een voorkeur bevestigen of vervangen; een crewlid zonder instemming staat bij het bedrijf als aantal |
| U.7 | Uitvragen: akkoord in Inplannen | J2 per plek, met de dagen die nog over zijn, akkoord per plek en voor een keuze | Akkoord maakt een geaccepteerde klus; een vervallen ja geeft een melding |
| U.9a | Uitvragen werkbaar: een proefpagina | Uitvragen na het versturen en Inplannen met Kan, als losse pagina (ontwerp `2026-12-27-uitvragen-werkbaar-design.md`) | Pascal heeft hem gezien |
| U.9b | Uitvragen werkbaar: de database | Migratie 0108: open tot er iemand op staat, crew pas bezet als gekozen, akkoord zonder vanzelf Dit keer niet, de functies om een verstuurde uitvraag aan te passen | `npm run db:test` en de tegenproef |
| U.9c | Uitvragen werkbaar: functies en mails | De edge functions, mails en teksten | `npm run check` |
| U.9d | Uitvragen werkbaar: Uitvragen | Mensen en plekken erbij, Aanpassen, Verwijderen, bericht en datum, Opnieuw uitvragen | In de browser: wat Meers niet kan leveren, is weer uit te vragen |
| U.9e | Uitvragen werkbaar: Inplannen | Kan per plek, kiezen en akkoord, Laten weten, een eerlijk overzicht | In de browser: Pascal staat onder Kan en is op een plek te zetten |
| U.9f | Uitvragen werkbaar: documenten en project | J16, J02, ARCHITECTUUR 3.136, STAND; 0108 en de functies in het project | Pascal kijkt na |
| R | Bevestigd na tekenen en zelf een vervanger voordragen (plan `2026-12-27-bevestigen-na-tekenen.md`, ARCHITECTUUR 3.139), R.1 tot en met R.5 | Migratie 0109, `decide-replacement`, de mails, het venster Afmelden met voordragen, Rond maken, Inplannen en F4 | `npm run db:test` (1057) en de tegenproef (235), `npm run check`, `npm run e2e` met de flows van Planning en de keten tot de handtekening |
| U.8 | Uitvragen: het oude weg en de hoofdflows | Migratie die de oude tabellen weghaalt, de oude functies en pagina's weg (ook `return-crew-name`, ARCHITECTUUR 3.136), de drie e2e-tests op het nieuwe model | Telling vooraf en akkoord van Pascal. `npm run e2e`, `npm run check` en `npm run db:test` slagen |

De privacyverklaring krijgt een versie bij elke stap die iets nieuws verwerkt: P.14 de chat en de berichten, P.16 de terugblik, P.17 het lezen van de eigen agenda's (alleen wanneer iemand bezet is, zonder titel of plaats). Zo noemt een versie nooit iets wat er nog niet is.

Na P.13b kan een planner een project helemaal plannen. Wat daarna komt, breidt het uit.

### O. De ombouw naar de proef
Pascal koos de proef in `docs/ontwerp/proef` als het beeld van Kordis (ARCHITECTUUR 3.146). Het plan staat in `docs/claude/KORDIS-OMBOUWPLAN.md`: Deel A tot en met G zeggen per scherm wat verandert, waarom en hoe, Deel H geeft de stappen voluit met de proefpagina's, de documenten en de controle. Hieronder de stappen in het kort. Wat voor elke stap geldt, staat in OMBOUWPLAN H.0: taste-skill bij elk scherm, Mobbin bij twijfel, de SEO-skill op publieke pagina's, nakijken naast de proef op 375, 960 en 1440 in licht en donker.

#### OA. De basis voor de publieke pagina's

Klaar wanneer: elke pagina, site en app, staat op warm papier in Public Sans met het nieuwe woordmerk, en de bouwstenen die de site, inloggen en de linkpagina's gebruiken hebben de vorm van E op `/_dev/ui`. De schil van de app is dan nog de oude, in de nieuwe kleuren.

| Stap | Wat |
|---|---|
| O.1 | De documenten van de ombouw |
| O.2 | De kleurtokens van E in `src/index.css`, volgens de ene tabel van Deel A. De namen blijven |
| O.3 | Public Sans in plaats van Instrument Sans |
| O.4 | Donker in de stijl van E (Deel A, Donker in de stijl van E) |
| O.5 | Het woordmerk en het teken |
| O.6 | Button, Pill, Badge en Avatar in E. Button krijgt md 36 en sm 30, rond 9, en voor de site een eigen maat xl van 46 hoog, rond 10 en gewicht 600, zodat lg in de app 40 blijft ... |
| O.7 | De velden |
| O.8 | De keuzelijst en het menu |
| O.9 | Kaarten en rijen |
| O.10 | Het venster, de melding en de vaste balk |
| O.11 | De ? met uitleg, Accordion, Tabs en ShiftAnswer |

#### OB. De publieke pagina's

Klaar wanneer: elke pagina van A, B, C, D en I staat in E op de preview, `check:build` is groen, elke geïndexeerde pagina is nagekeken met de SEO-skill zonder open bevinding voor die pagina, en de site belooft alleen wat gebouwd is. Op de linkpagina's verandert in OB alleen de vorm (frame, kaart, knoppen, standen) met de functies die er nu zijn. De nieuwe werking van D2, D3 en D4 komt in de stap van het bedrijf (O.51, O.53) en van de zzp'er (O.68, O.71), met de e2e-tests in die stap.

| Stap | Wat |
|---|---|
| O.12 | De blokken van de site |
| O.13 | De kop, de voet en het blad Menu |
| O.14 | De afsluiting en de site na de pilot |
| O.15 | De voorbeeldvensters |
| O.16 | Home, deel een |
| O.17 | Home, deel twee |
| O.18 | De lijst van beweringen en Functies (A2) |
| O.19 | Mensen en dossiers (A3) |
| O.20 | Planning (A4) |
| O.21 | Prijzen (A8) |
| O.22 | Veelgestelde vragen (A9) |
| O.23 | Contact en Pilot (A10, A10a) |
| O.24 | Voor bedrijven (A11) |
| O.25 | Voor zzp'ers (A12) |
| O.26 | Met een eigen ploeg (A13) |
| O.27 | Backstage en artikelen (A16, A17, A22, A23) |
| O.28 | De juridische pagina's en de pilotafspraak (B1 tot en met B5) |
| O.29 | De systeempagina's (I1 tot en met I3) en Loading |
| O.30 | Inloggen en registreren (C1 tot en met C6) |
| O.31 | Het frame van een linkpagina (D0) en de nieuwsbrief (D6, D7) |
| O.32 | Uitnodiging accepteren (D1) |
| O.33 | Kennismaken (D5) |
| O.34 | Ondertekenen via de link (D3), de vorm |
| O.35 | Uitvraag via de link (D4), de vorm |
| O.36 | Klus via de link (D2), de vorm van F4: de kop, Wat er nu van je gevraagd wordt, de shifts per dag, Op de werkplek, documenten, certificaten en de afspraken |
| O.36a | De plekken van de primaire knop van de site |
| O.37 | De mail |

#### OC. Het bedrijf

Klaar wanneer: Pascal plant Festival Zuid in de nieuwe vorm. Hij maakt het project als optie, zet de opzet, vraagt uit, plant in uit de ja's, bevestigt, legt vast en laat tekenen in één knop, ziet de kosten, en vindt alles terug op Planbord, Agenda, Netwerk en in Help. Elke bestaande pagina van het bedrijf staat in E of is opgegaan in een andere, met een doorverwijzing.

| Stap | Wat |
|---|---|
| O.38 | De zijbalk en de onderdelen van het menu |
| O.39 | De bovenbalk, het accountmenu en de balk zonder verbinding |
| O.40 | De kop van een pagina |
| O.41 | De bouwstenen van een overzicht |
| O.41a | Vervallen: elke bouwsteen komt in de stap die hem als eerste gebruikt |
| O.42 | De stand van een project |
| O.46 | De projectkop en de tabs |
| O.49a | Uitvragen, de weergave Lopend |
| O.49b | Uitvragen, de weergave Vragen |
| O.43 | Het Startpunt van het bedrijf |
| O.44 | Projecten |
| O.45 | Project aanmaken en bewerken |
| O.47 | Opzet |
| O.48 | Een rol |
| O.50 | Inplannen |
| O.51 | Bevestigen los van het dossier (besluit 9) |
| O.52 | Afmelden en vervanger, de kant van het bedrijf |
| O.53 | Dossiers van het project |
| O.54 | Kosten |
| O.55 | Chat en Historie |
| O.56 | De gedeelde kalender |
| O.57 | De agenda van het bedrijf |
| O.58 | Het Planbord |
| O.59 | Netwerk |
| O.60 | Een persoon in je netwerk |
| O.61 | Eigen personeel en een medewerker |
| O.62 | Dossiers, een dossier en Afronden |
| O.63 | Te ondertekenen en het Paspoort van het bedrijf |
| O.64 | Berichten en meldingen |
| O.65 | Instellingen |
| O.66 | Help voor het bedrijf |
| O.66a | Uitvragen van het bedrijf buiten een project |

#### OD. De zzp'er

Klaar wanneer: Sven komt binnen op zijn Startpunt. Hij beantwoordt een uitvraag met zijn eigen voorwaarden en ziet waar het botst, krijgt de klus, meldt zich af met een vervanger, stelt andere tijden voor, en ziet zijn agenda met Google of Outlook gekoppeld.

| Stap | Wat |
|---|---|
| O.67 | Het Startpunt van de zzp'er |
| O.68 | Uitvragen, ingelogd (F7 en F8) |
| O.69 | Ik kom erop terug |
| O.70 | Voorwaarden (F6) |
| O.71 | Klussen en een klus (F3 en F4) |
| O.72 | Een vraag om te wisselen |
| O.73 | De agenda van de zzp'er |
| O.74 | Agenda's koppelen, lezen |
| O.75 | Agenda's koppelen, schrijven |
| O.76 | De teksten over de koppeling |
| O.77 | Opdrachtgevers |
| O.78 | Paspoort, Berichten, Te ondertekenen en Meldingen voor de zzp'er |
| O.79 | Instellingen en Help voor de zzp'er |

#### OE. De crew-leverancier

Klaar wanneer: Alexandra zet Crew leveren aan. Ze tekent een vaste afspraak met beschermtermijn, krijgt een aanvraag, vraagt Anna door en stuurt haar naam, de planner kiest, en een wijziging gaat via Alexandra naar Anna.

| Stap | Wat |
|---|---|
| O.80 | Crew leveren aanzetten |
| O.81 | Het Startpunt van de leverancier |
| O.82 | Crew |
| O.83 | Een aanvraag doorvragen en namen sturen |
| O.84 | Wijzigingen via de leverancier |
| O.85 | De vaste afspraak met beschermtermijn |
| O.86 | Klussen, een klus, de agenda en Opdrachtgevers van de leverancier |
| O.87 | De dossiers van je mensen |
| O.88 | Paspoort, Berichten, Te ondertekenen, Meldingen, Instellingen en Help van de leverancier |

#### OF. Crew en personeel

Klaar wanneer: Anna werkt met een account voor twee leveranciers, die elkaar niet zien. Ze koppelt haar agenda, beantwoordt een vraag, ziet haar klussen, geeft een klus terug via haar leverancier, en werkt met hetzelfde account ook als zzp'er. Een medewerker van het bedrijf ziet zijn shifts.

| Stap | Wat |
|---|---|
| O.89 | De samengenomen partij voor een crewlid |
| O.90 | Account maken na een uitnodiging, en erbij komen met een bestaand account |
| O.91 | Vragen van de leverancier |
| O.92 | Klussen, een klus en de agenda van het crewlid |
| O.93 | Paspoort, Berichten, Te ondertekenen, Meldingen en Help van het crewlid |
| O.94 | De medewerker van het bedrijf |

#### OG. Opruimen

| Stap | Wat |
|---|---|
| O.94a | Schermen zonder proef |
| O.95 | De oude onderdelen eruit en de e2e-tests bijgewerkt |

### M4. Naar de pilot

| Stap | Wat |
|---|---|
| 4.1 | Het tweede project in Supabase, uit de migraties |
| 4.2 | Het beheer uit MB nalopen met het tweede project |
| 4.3 | De hele app nalopen met een echt project, van begin tot eind, op een telefoon en op kantoor |
| 4.4 | De site live |

Betalen (de betaaldienst, C7, C8, `stripe-webhook`) komt aan het einde van de pilot.

---

## 7. Poorten

Wat van buiten de code klaar moet zijn, en voor welke stap.

| Poort | Voor | Wat er moet liggen |
|---|---|---|
| Het ontwerp van de site | V.1 | het hoofdstuk Site in DESIGN, en het akkoord van Pascal op Home op het scherm |
| De teksten | V.4 en verder | TEKSTEN voor de pagina van de stap |
| De host en het domein | F.4 | de keuze. Het domein mag later, de preview heeft een eigen adres |
| De maildienst | V.9 | de keuze, en het afzenderdomein ingesteld |
| De koppeling van de KvK | 0.9 | de aanvraag goedgekeurd. Zonder: het nummer zonder controle |
| De vragen en de zinnen | 2.1 | DOSSIER nagelopen door Pascal |
| De landenregels | 2.13 | per land wat op Zelf nagaan staat: bevestigd, of bewust zo gelaten |
| Het bedrag van het rechtsvermoeden | geen | zonder bedrag toont de melding niets |
| De sleutel van GitHub | B.4 | een fine-grained sleutel voor alleen deze repository, met alleen Contents, als geheim in Supabase. De functie schrijft alleen in `content/blog/` en `content/uitleg/` (ARCHITECTUUR 3.49). Zonder: berichten blijven bestanden in de repo |
| De juridische teksten voor de pilot | V.16 | onze opzet, door Pascal gelezen |
| Het geheim voor de agenda's | P.17 | `CALENDAR_SECRET` als geheim in Supabase, door Pascal gezet (ACTIES-PASCAL 1). Zonder: de functie bewaart geen adres en zegt dat het koppelen nog niet kan |
| De pilotbedrijven | 4.4 | de toezeggingen |

Geen poort houdt een eerdere stap tegen. Is een poort niet klaar, dan bouwen we de stap met de terugval uit de tabel of schuiven we alleen die stap.

---

## 8. Wat wij niet hebben gedaan

- De stappen zijn afgeleid uit de paginalijst, COMPONENTS, DATABASE en de paginadocumenten die wij hebben gelezen. De andere paginadocumenten lezen we bij hun stap. Komt daar een bouwsteen of een functie uit die ontbreekt, dan gaat hij eerst in COMPONENTS of DATABASE.
- De namen van de functies van Account staan hier niet uitgeschreven. Ze staan in DATABASE 12.
- Keuze 2 uit hoofdstuk 2 is nagekeken in de documentatie van React Router, niet gebouwd. Stap F.1 bewijst hem.

*Volgende documenten: het hoofdstuk Site in KORDIS-DESIGN, daarna KORDIS-TEKSTEN.*
