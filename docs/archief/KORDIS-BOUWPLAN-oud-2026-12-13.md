# KORDIS-BOUWPLAN

**Versie:** 1.0 | **Status:** vastgelegd | **Nodig vóór:** de voorfase

*Wijzigingen t.o.v. 0.1: akkoord op Vite met React Router en op een leeg repo. §5: er komt een voorfase V vóór M0 waarin wij de publieke site bouwen, zodat jullie die aan mogelijke klanten kunnen laten zien. De stappen 0.1, 0.3, 0.4, 0.5, 0.9 en 4.1 zijn daarop aangepast. §7: de poort Accounts is gesplitst en er is een poort Teksten bij. §8: de voorfase staat in de voortgang.*

Dit document zegt in welke volgorde wij bouwen, wat een stap oplevert en wanneer hij af is. Wat er gebouwd wordt staat in de andere documenten; hier staat alleen de weg erheen.

Leidend: KORDIS-MASTERPLAN §8 (de fases), KORDIS-PAGES §11 (pagina's per fase), KORDIS-COMPONENTS §8 (componenten per fase), KORDIS-DATABASE §13 (migraties per fase).

---

## §1 · Werkwijze

*Wat dit is: de afspraken die voor elke stap gelden. Het is de werkwijze uit de projectinstructies, toegepast op dit plan.*

1. **Eén stap tegelijk.** Een stap is klein genoeg om in één keer te bouwen en te testen. De stappen staan in §5.
2. **Elke stap begint met kijken.** Welke bestanden zijn er al, wat staat er in de database, wat zegt het document. Pas daarna de lijst van bestanden die erbij komen.
3. **Eerst akkoord, dan bouwen.** Bij elke stap leggen wij voor welke bestanden wij maken. Na akkoord bouwen wij.
4. **Kleine componenten.** Eén component per bestand, met de signature uit COMPONENTS. Wijkt de bouw af, dan passen wij eerst het document aan.
5. **Pas door als het werkt.** Een stap is af wanneer zijn test slaagt en jullie hem hebben gezien. Niet eerder.
6. **Eén commit per stap**, met het stapnummer erin. De hoofdtak blijft altijd werkend.
7. **Wat al werkt, blijft werken.** Raakt een stap bestaande code op een manier die gedrag verandert, dan bespreken wij dat eerst.
8. **Documenten lopen mee.** Aan het eind van elke fase werken wij de documenten bij die door de bouw zijn veranderd, en de voortgangstabel in §8.

---

## §2 · Techniek

*Wat dit is: waar wij op bouwen. Wat vaststaat, wat ons voorstel is, en wat nog gekozen moet worden.*

| Onderdeel | Keuze | Status |
|---|---|---|
| Taal | TypeScript, overal | vast (COMPONENTS) |
| Interface | React | vast |
| Bouwgereedschap en routing | Vite met React Router | vast, zie hieronder |
| Data ophalen | TanStack Query (React Query) | vast (DATABASE §12.3, COMPONENTS §1.5) |
| Teksten | i18next, een naamruimte per module | vast (PAGES §1.3) |
| Opmaak | Tailwind, met de tokens uit DESIGN §2 als enige kleurbron | ons voorstel; DESIGN gebruikt de breedteklassen al |
| Database, auth, opslag | Supabase | vast |
| Serverlogica | Supabase edge functions en twee databasefuncties | vast (DATABASE §12) |
| Betalen | Stripe Checkout, klantportaal, webhook | vast (MASTERPLAN §4.10) |
| Tests | Vitest voor componenten en helpers, Playwright voor de demo-flow, SQL-roltest voor RLS | ons voorstel |
| E-mail versturen | een transactionele maildienst | nog te kiezen |
| Hosting van de app | een statische host met previews per tak | nog te kiezen, vóór stap V.1 |
| Pilotaanmelding en contact | een formulier dat via de host een e-mail naar jullie stuurt, zonder database | ons voorstel, vast te leggen bij stap V.6 |
| Pdf maken | in een edge function | bibliotheek nog te kiezen, bij stap 2.9 |
| KvK-verificatie | de API van de KvK | nog na te gaan: kosten en aansluiting |

### 2.1 Waarom Vite met React Router en niet Next.js

- **De documenten zijn er al op geschreven.** Het routeregister met vertaalde paden, de guards als componenten, React Query met verversen bij vensterfocus en de shells in `app/shells` zijn een React-app met routing in de browser. Met Next.js schrijven wij PAGES §1 en COMPONENTS §5 en §6 opnieuw.
- **Het beveiligingsmodel zit in de database.** Elke leesactie gaat met de sessie van de gebruiker langs RLS, en elke statusovergang langs een edge function. Een eigen serverlaag ertussen voegt een tweede plek toe waar rechten fout kunnen gaan, en die hebben wij niet nodig.
- **Wat Next.js beter doet, is vindbaarheid.** Dat telt voor een handvol publieke pagina's en de artikelen onder Leren, en die komen pas in M4. Die pagina's renderen wij bij het bouwen vooraf naar vaste HTML. Blijkt dat in M4 niet genoeg, dan kan de marketingsite los komen te staan zonder dat de app verandert.
- **Eén ding minder om te leren onderhouden.** Supabase en Stripe zijn al twee systemen met eigen regels.

Jullie eerdere app was Next.js. De kennis van React, Supabase en TypeScript gaat één op één mee; alleen de routing is anders.

---

## §3 · Mapstructuur

*Wat dit is: waar elk bestand komt. De indeling van de broncode volgt COMPONENTS §1.1 en §5.1.*

```
kordis/
  src/
    app/
      shells/          CompanyShell, FreelancerShell, PublicShell, navigation.ts
      router.tsx       routes en guards
    core/
      ui/              primitives (COMPONENTS §2)
      patterns/        patronen (COMPONENTS §3 en §4)
      layout/          PageShell, Rail, PartySwitcher (COMPONENTS §5)
      status/          labels.ts, certificateStatus.ts, intakeStatus.ts
      auth/            permissions.ts, Can.tsx, usePermission.ts, guards
      routing/         routes.ts, to(), useListParams.ts, learnArticles.ts
      i18n/            opzet en de Nederlandse bronbestanden
      supabase/        de client en de gegenereerde types
    modules/
      account/         inloggen, registreren, instellingen
      billing/         prijzen, modules en abonnement
      passport/        werk-paspoort en intake
      projects/        projecten en inhuren
      dossier/         dossiers, checklist, besluiten
      jobs/            klussen en de klus-tokenpagina
      signing/         documenten en ondertekenen
      foreign/         buitenland
      agenda/          agenda en beschikbaarheid
      network/         netwerk
      marketing/       home, functies, vragen, contact, leren
    index.css          de tokens uit DESIGN §2
  supabase/
    migrations/        001 tot en met 021 (DATABASE §13)
    seed/              seed_passport, seed_dossier, uit KORDIS-DOSSIER
    functions/         een map per edge function (DATABASE §12)
    tests/             de roltest per migratie
  tests/
    e2e/               de demo-flow
```

- **Een module importeert uit `core` en uit de `index.ts` van een andere module.** Nooit dieper (COMPONENTS §1.1).
- **Elke module heeft dezelfde binnenkant:** `pages/`, `components/`, `hooks/`, `index.ts`.
- **De seed wordt gegenereerd uit KORDIS-DOSSIER**, niet met de hand overgetypt. Zo blijft het document de bron.

---

## §4 · Omgevingen en veiligheid

*Wat dit is: waar de code draait en hoe wij voorkomen dat een fout in productie komt.*

| Omgeving | Waarvoor | Database |
|---|---|---|
| Lokaal | bouwen en testen | Supabase lokaal, elke keer opnieuw op te bouwen uit de migraties |
| Staging | jullie kijken mee, pilots proberen | eigen Supabase-project, alleen testgegevens |
| Productie | klanten | eigen Supabase-project |

- **Een migratie gaat nooit rechtstreeks naar productie.** Eerst lokaal met de roltest, dan staging, dan productie.
- **De roltest is een harde poort.** Elke migratie met policies wordt getest als eigenaar, projectleider van een ander project, medewerker zonder rol en buitenstaander (DATABASE §13). De test die wij voor DATABASE 1.5 hebben gedraaid, wordt de eerste versie in `supabase/tests`.
- **Sleutels staan nooit in het repo.** De service-sleutel bestaat alleen in de edge functions. De app in de browser kent alleen de publieke sleutel.
- **Echte persoonsgegevens komen alleen in productie.** Staging krijgt verzonnen mensen.
- **Elke edge function heeft een test voor "wie mag dit"**, naast de test voor wat hij doet (DATABASE §12.1).

---

## §5 · De stappen

*Wat dit is: de fases uit het MASTERPLAN, opgeknipt in stappen die elk iets opleveren dat je kunt zien of testen.*

### V · Voorfase: de publieke site

Klaar wanneer: jullie kunnen een adres doorsturen waarop Home, Functies, Prijzen, Veelgestelde vragen en Contact staan, en een bezoeker zich als pilot kan aanmelden.

Deze fase haalt de publieke pagina's uit M4 en de prijzenpagina uit M0 naar voren. Van het fundament bouwen wij alleen wat die pagina's nodig hebben. Er is in deze fase geen database, geen inlog en geen betaling.

| Stap | Wat | Levert op | Test |
|---|---|---|---|
| V.1 | Repo, gereedschap, mapstructuur, lege pagina op de host | een pagina die laadt, lokaal en op een eigen adres | de bouw slaagt in CI |
| V.2 | Tokens in `index.css`, licht en donker; `routes.ts`; i18next met de naamruimte `marketing` | de huisstijl uit DESIGN §2 en vertaalbare teksten | typetest: elke publieke route uit PAGES §2 heeft een sleutel |
| V.3 | De primitives die de site gebruikt: `Button`, `Card`, `Field`, `TextInput`, `Textarea`, `InlineNotice` | zes componenten in `core/ui`, elk met voorbeeld | per component: toetsenbord, licht en donker |
| V.4 | `PageShell`, `StickyActionBar` en `PublicShell` met navigatiebalk en voettekst | de schil van de site | de primaire actie staat op precies één plek |
| V.5 | De teksten van de vijf pagina's, als document ter akkoord | wat de site beweert | getoetst aan DESIGN §8.1; de data van het rechtsvermoeden naast de bron gelegd |
| V.6 | Home, Functies, Prijzen, Veelgestelde vragen, Contact met pilotaanmelding | de vijf pagina's | een aanmelding komt bij jullie aan; nergens de suggestie van goedkeuring |
| V.7 | Vooraf renderen naar vaste HTML, domein, controle op mobiel en op de lijst uit DESIGN §9.3 | een site die jullie kunnen doorsturen | elke pagina is leesbaar zonder JavaScript |

Drie dingen zijn in deze fase tijdelijk anders dan in PAGES:

- **De primaire actie leidt naar de pilotaanmelding**, niet naar `/registreren/:type`. Bij stap 0.9 gaat hij terug naar registreren.
- **Er zijn geen schermafbeeldingen.** Wij tonen nagebouwde voorbeelden uit DESIGN, zichtbaar als voorbeeld.
- **Leren komt later.** De zes artikelen blijven in M4 en `learnArticles` blijft op `published: false`.

### M0 · Fundament

Klaar wanneer: iemand kan registreren, betalen of een pilotcode invoeren, en in een lege app komen.

| Stap | Wat | Levert op | Test |
|---|---|---|---|
| 0.1 | Vervalt: gedaan in V.1 | | |
| 0.2 | Supabase lokaal, migraties 001 tot en met 006 | identiteit, modules, tokens, met RLS | roltest op de zes migraties |
| 0.3 | De registers `labels.ts` en `permissions.ts`; de overige routes in `routes.ts` (tokens en publieke routes staan er sinds V.2) | de basis waar alles op leunt | typetest: elke sleutel uit PAGES §9 bestaat |
| 0.4 | Primitives uit COMPONENTS §8.1, rij M0 | de overige vijftien componenten in `core/ui`, elk met voorbeeld | per component: toetsenbord, licht en donker |
| 0.5 | `Rail`, `RailItem`, `PartySwitcher`, de twee shells; `PublicShell` toont het eigen account voor wie is ingelogd | een lege app met navigatie | de primaire actie staat op precies één plek |
| 0.6 | Inloggen, registreren, e-mail bevestigen, wachtwoord; `register-account` | een account met profiel, onderneming en lidmaatschap | een zzp'er en een bedrijf registreren; een mislukte inlog verraadt niets |
| 0.7 | Instellingen: account, onderneming met `verify-kvk` | bedrijfsgegevens bewerken | de eigenaar kan de verificatie niet zelf zetten |
| 0.8 | Team: `invite-member`, `accept-org-invite`, de uitnodigingspagina | een collega toevoegen met een rol | een verlopen of gebruikt token wordt geweigerd |
| 0.9 | Stripe Checkout, `stripe-webhook`, modules en abonnement, pilotcode; de knoppen op Prijzen en Home gaan naar registreren | betalen en een actieve kern | een betaling zet het recht aan; opzeggen zet het uit |
| 0.10 | Fase afsluiten | documenten bijgewerkt, staging toont M0 | de hele route registreren, betalen, inloggen |

### M1 · Werk-paspoort

Klaar wanneer: een zzp'er heeft een compleet paspoort met certificaten en een geldige intake.

| Stap | Wat | Levert op | Test |
|---|---|---|---|
| 1.1 | Migraties 007 tot en met 009, de buckets, seed met certificaattypes en intakeversie | paspoorttabellen met eigen policies | roltest: niemand anders leest een paspoort |
| 1.2 | Patronen uit COMPONENTS §8.1, rij M1 | `DeadlineRow`, `UploadField`, `DocumentRow`, `Attribution`, `SourceNote`, `AutosaveStatus`, `CommitDialog`, `HelpLink` | de regels uit COMPONENTS §8.4 |
| 1.3 | Werk-paspoort: persoon, onderneming, verzekeringen, certificaten met upload | een gevuld paspoort | een bestand is alleen leesbaar voor de eigenaar |
| 1.4 | Ondernemers-intake: invullen, vastleggen, historie | een geldige intake | een vastgelegde intake is niet te wijzigen |
| 1.5 | De schakelaar "paspoort blijven delen", standaard uit | de keuze van de zzp'er | staat uit bij een nieuw account |
| 1.6 | `send-reminders` voor certificaten en intake | een herinnering per e-mail | een certificaat dat over 30 dagen verloopt geeft één bericht |
| 1.7 | Fase afsluiten | | |

### M2 · Project, boeking, dossier

Klaar wanneer: de demo-flow werkt echt. Inhuren, uitnodiging, acceptatie, checklist, uitkomst, opdrachtbevestiging, ondertekend, export. Ook met een buitenlandklus en een keten.

| Stap | Wat | Levert op | Test |
|---|---|---|---|
| 2.1 | Migraties 010 tot en met 019 | het hele schema met RLS | de volledige roltest uit DATABASE §10.7 |
| 2.2 | Seed 020 uit KORDIS-DOSSIER: vakgebieden, rollen, checklist, clausules | referentiedata | alleen wat in DOSSIER §9.9 en §11.4 bevestigd is |
| 2.3 | Patronen uit COMPONENTS §8.1, rij M2 | `OutcomePill`, `StatusChip`, `OutcomeSummary`, `RateBlock`, `FilterBar` en de rest | de regels uit COMPONENTS §8.4 |
| 2.4 | Projecten: overzicht, aanmaken via `create_project`, detail met tabs, projectleiders | een project met een leider | een projectleider ziet alleen zijn eigen projecten |
| 2.5 | Persoon inhuren: de vijf stappen, `send-booking-invite` | een verstuurde boeking | een boeking met een willekeurig profiel wordt geweigerd |
| 2.6 | De klus-tokenpagina: `get-job-by-token`, `respond-to-booking`, mini-registratie | een geaccepteerde klus zonder dat er vooraf een account was | het paspoort is pas na acceptatie leesbaar |
| 2.7 | Mijn klussen en klusdetail voor de zzp'er | het overzicht aan de zzp-kant | beide partijen zien hetzelfde tariefblok |
| 2.8 | Checklist invullen, `evaluate-dossier` | een dossier met een uitkomst | geen tussenstand; vraag 12 en 13 pas met intake |
| 2.9 | Dossierdetail, `lock-dossier`, `withdraw-dossier`, besluiten bij Twijfel | een vastgelegd dossier met hash | een vastgelegd dossier is door niemand te wijzigen |
| 2.10 | Opdrachtbevestiging: `generate-agreement`, pdf | het document uit het dossier | de tekst is die uit DOSSIER §10 |
| 2.11 | Ondertekenen: `request-signature`, `get-signing-by-token`, `submit-signature`, `withdraw-agreement`, de lijst Te ondertekenen | een ondertekend document met bewijsblad | pas ondertekend als beide hebben getekend |
| 2.12 | Documenten uploaden bij een project of boeking | eigen pdf's laten tekenen | een collega zonder rol leest ze niet |
| 2.13 | Buitenland: `build-country-items`, de tab, termijnen in `send-reminders` | een checklist per werkland | Zwitserland rekent 8 dagen terug |
| 2.14 | Ketens en bemiddeling: `create-sub-booking`, `chain_for_booking`, de vragen uit DOSSIER §7 | een sub-dossier onder een hoofdboeking | de eindopdrachtgever ziet tarief en aantal, niets meer |
| 2.15 | `cancel-booking`, `archive_booking`, historie | de afronding van een boeking | na archiveren stopt de inzage in het paspoort |
| 2.16 | `export-dossier` | de pdf-bundel | de opbouw volgt de Handleiding bedrijfsbezoeken |
| 2.17 | Startpunt en dossieroverzicht | de actielijst | geen uitkomst op projectniveau |
| 2.18 | Fase afsluiten met de demo-flow als geautomatiseerde test | | de hele flow in Playwright |

### M3 · Agenda, beschikbaarheid, netwerk

Klaar wanneer: boekingen staan in beide agenda's en in een externe agenda.

| Stap | Wat | Levert op | Test |
|---|---|---|---|
| 3.1 | Migratie 021 | beschikbaarheid met `network_availability` | het netwerk ziet periodes, geen reden |
| 3.2 | Agenda: de twee weergaven | persoon en project | geen dertig losse regels bij dertig man |
| 3.3 | `ical-feed` met een eigen token | de agenda in Google, Outlook of Apple | een ingetrokken feed geeft niets meer |
| 3.4 | Beschikbaarheid: regels en blokkades | de zzp'er beheert zijn tijd | |
| 3.5 | Netwerk | mensen waarmee je eerder werkte | geen uitkomst bij een persoon |
| 3.6 | Meldingen: voorkeuren, teller, realtime op de twee kanalen | berichten in de app | een broadcast bevat geen inhoud |
| 3.7 | Fase afsluiten | | |

### M4 · Publieke site en afwerking

Klaar wanneer: wij kunnen lanceren.

| Stap | Wat | Levert op |
|---|---|---|
| 4.1 | De publieke site uit fase V nalopen: teksten bijwerken met wat pilots zeiden, voorbeelden vervangen door het echte product | de marketingsite bij lancering |
| 4.2 | Leren: de zes artikelen, `HelpLink` op gepubliceerd | uitleg bij elke pagina |
| 4.3 | Toegankelijkheid: de controlelijst uit DESIGN §9.3 langs elke pagina | |
| 4.4 | Lanceerlijst uit §7 | |

### M5 · Verkopen

Geen bouwstappen. Itereren op wat pilots tegenkomen, tot het signaal voor de planningsmodule (MASTERPLAN §5).

---

## §6 · Wanneer een stap af is

Een stap is af als alle zeven kloppen:

1. Het doet wat in de kolom Levert op staat, lokaal en op staging.
2. De test uit de kolom Test slaagt, en hij staat in het repo zodat hij blijft draaien.
3. De signatures zijn die uit COMPONENTS, de tabellen die uit DATABASE. Wijkt iets af, dan is het document eerst aangepast.
4. Geen zichtbare tekst in een component, geen ruwe kleur.
5. De drie staten zijn er: leeg, laden, mislukt.
6. Elke nieuwe handeling heeft een policy of een functie die het recht zelf controleert.
7. Jullie hebben het gezien en akkoord gegeven.

---

## §7 · Poorten

*Wat dit is: de momenten waarop iets van buiten de code klaar moet zijn.*

| Poort | Vóór | Wat er moet liggen |
|---|---|---|
| Validatie | stap 0.2, de eerste code van de app | de gesprekken en pilot-toezeggingen uit MASTERPLAN §8; zie de opmerking hieronder |
| Accounts voor de site | stap V.1 | een leeg privé repo, de keuze voor de host, een domein |
| Teksten | stap V.6 | jullie akkoord op het tekstdocument uit V.5 |
| Accounts voor de app | stap 0.2 en 0.9 | twee Supabase-projecten; Stripe in testmodus |
| Keuzes uit §2 | stap 0.6 en 0.7 | de maildienst; de aansluiting op de KvK |
| DOSSIER 2026.1 | stap 2.2 | de rollenlijst en certificaattabel nagelopen door jullie; de vragen naast de bron gelegd |
| Startbedrag rechtsvermoeden | stap 2.5 | het bedrag uit de ministeriële regeling, anders toont het tariefblok geen melding |
| Juridisch consult | de eerste betalende klant | voorwaarden, verwerkersovereenkomst, de taal van de interface, de opdrachtbevestiging (MASTERPLAN §11) |
| Landenregels | lancering | per land wat in DOSSIER §9.9 op "Zelf nagaan" staat: bevestigd, of bewust zo gelaten |

**Over de validatiepoort.** Het MASTERPLAN zegt dat documenten en ontwerp naast de validatie mogen lopen en code niet. Op 10 december 2026 hebben jullie besloten de publieke site eerst te bouwen, omdat die het materiaal is voor de validatiegesprekken. Fase V is daarmee een bewuste uitzondering op die regel. De app zelf, vanaf stap 0.2, wacht nog steeds op de gesprekken en de pilot-toezeggingen. Deze uitzondering komt in MASTERPLAN §8 te staan bij het afsluiten van fase V.

---

## §8 · Voortgang

| Fase | Stappen | Af | Begonnen | Afgerond |
|---|---|---|---|---|
| V | 7 | 4 | 10-12-2026 | |
| M0 | 9 | 0 | | |
| M1 | 7 | 0 | | |
| M2 | 18 | 0 | | |
| M3 | 7 | 0 | | |
| M4 | 4 | 0 | | |

**Over de doorlooptijd.** Het MASTERPLAN rekent ongeveer elf weken voor M0 tot en met M4, waarvan vier voor M2. Die schatting is ouder dan het uitgeschreven rechtenmodel, de tokenfuncties en de ketens. M2 telt nu achttien stappen en vijftien van de tweeëntwintig edge functions. Wij schatten niet opnieuw zonder gegevens: na M0 weten wij hoe lang een stap echt duurt en leggen wij de planning van M2 ernaast.

---

**Stand op 13-12-2026.** V.1 tot en met V.4 zijn af en gecommit. V.5 loopt: de teksten staan als concept 0.3 in KORDIS-TEKSTEN en wachten op akkoord en op de verwachte data per deel. Het project is opgezet met het skelet van Vite (Vite 8, React 19, Tailwind 4, React Router 7), de testinstellingen staan in een eigen `vitest.config.ts` met `src/test/setup.ts`, en de lettertypes komen uit eigen pakketten in plaats van Google Fonts. Bij de laatste controle bracht Vitest nog een eigen, oudere Vite mee; of de update dat heeft opgelost is niet vastgelegd. De code staat op de laptop en op GitHub; in de chat is niets gedraaid.

**Besloten in fase V, nog te verwerken in de documenten:**

- De site beschrijft Kordis als het systeem voor het hele project, met een verwachte datum per deel (KORDIS-TEKSTEN §1.1). Dat raakt MASTERPLAN §5, §8 en principe 9, en PAGES §3.
- "Volledige handhaving vanaf 2027" in PAGES §3 en MASTERPLAN §2 klopt niet meer: volgens berichten van december 2026 komen er ook in 2027 geen verzuimboetes. Nog na te lezen in de Kamerbrief.
- De norm van het rechtsvermoeden is volgens de Rijksoverheid 39 euro per uur vanaf 1 januari 2027. DOSSIER §8 en de poort Startbedrag in §7 volgen zodra de regeling zelf is gelezen.
- De publieke navigatie is gebouwd zonder ontwerp in DESIGN: woordmerk links, vier links rechts, een icoon voor licht en donker, geen gevulde knop in de kop, op mobiel een knop Menu. Hoort als §5.5 in DESIGN.
- Er komen waarschijnlijk twee pagina's bij die niet in PAGES staan: Impressum en privacyverklaring.
- De importregels uit COMPONENTS §1.1 staan nog niet in `eslint.config.js`.

**Openstaand voor DESIGN, te verwerken bij het afsluiten van fase V:** `--shadow-sm` en `--shadow-md` heten in de code `--elevation-sm` en `--elevation-md`; er is een token `--danger-bg` bij voor de rode knop; de titel van een melding gaat van 14 naar 15; de lettertypes worden niet meer bij Google geladen.

**Openstaand voor COMPONENTS, besloten op 11-12-2026 bij stap V.3 en te verwerken tot versie 1.5:** een primitive mag `useTranslation('common')` gebruiken (§1.1); elke primitive heeft `className` voor plaatsing (§1.3); `Button` krijgt `type?: 'button' | 'submit'` (§2.1); `TextInput` krijgt `type`, `name` en `autoComplete`, en geen `placeholder` (§2.3); een invoerveld leest fout, hulptekst en vergrendeling uit zijn `Field` (§2.3); de titel van een melding staat op 15 met gewicht 500 (§2.5); `PageAction` staat in een eigen bestand en `PageShell` kent `help` maar toont niets tot M1 (§5.2).

*Volgende stap: akkoord op KORDIS-TEKSTEN, daarna V.6.*
