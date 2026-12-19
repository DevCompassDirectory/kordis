# MASTERPLAN — Van werk-paspoort tot planningsplatform

**Versie 1.3 · 12 augustus 2026**
**Werktitel product: Inhuurdossier · werktitel platform: nog te kiezen**
**Status: leesdocument voor Pascal — na akkoord worden de onderliggende documenten (CORE V2/V3, specs) hierop bijgewerkt**

---

## 1. De visie in één alinea

We bouwen één platform voor de flexibele arbeidsmarkt in de eventsector, opgebouwd rond één atoom: **de boeking** — "bedrijf X huurt persoon Y in voor periode Z tegen tarief T". Rondom dat atoom bouwen we in deze volgorde: eerst het **werk-paspoort en het dossier** die elke boeking aantoonbaar compliant maken — inclusief **buitenlandklussen** vanaf dag één, want de eventsector werkt door heel Europa — plus de **agenda** die elke boeking zichtbaar maakt. Daarna komt de **planningsmodule** — het oorspronkelijke Planvent-idee — die van losse boekingen complete projecten met dagen, shifts en teams maakt, en vervolgens de overige modules. De zzp'er gebruikt alles gratis en neemt zijn profiel mee van opdrachtgever naar opdrachtgever; het bedrijf betaalt **€39,50 ex btw per maand per module** — elke module dezelfde prijs, dus twee modules is €79.

```
                        ┌─────────────────────────────┐
                        │   TOEKOMSTIGE MODULES       │
                        │   uren · materiaal ·        │
                        │   festivalplanning A–Z ·    │
                        │   leveranciers · rapportages│
                        ├─────────────────────────────┤
                        │   MODULE: PLANNING          │
                        │   projecten · shifts ·      │
                        │   teams · crew-providers    │
                        ├═════════════════════════════┤
                        │   DE KERN (€39,50/mnd)      │
                        │   identiteit · werk-paspoort│
                        │   boeking · dossier ·       │
                        │   ondertekenen · agenda ·   │
                        │   buitenland (6 landen)     │
                        └─────────────────────────────┘
```

## 2. Waarom deze volgorde

Drie onderzoeken uit dit traject wijzen dezelfde kant op.

**De markt voor pure planning is echt maar traag.** Bedrijven betalen vandaag €50–900/maand voor crewplanning, maar er is geen deadline die ze dwingt te wisselen, Rentman is de gevestigde naam, en een boekingsplatform heeft een kip-ei-probleem: zonder freelancers geen waarde voor bedrijven en andersom.

**De markt voor het dossier is klein maar gloeiend heet.** Sinds 1 januari 2025 handhaaft de Belastingdienst op schijnzelfstandigheid, per 2026 zijn vergrijpboetes mogelijk, per 1 januari 2027 komt volledige handhaving plus het rechtsvermoeden van werknemerschap onder €38/uur. De AV-sector sloot in april 2026 een akkoord met de fiscus dat per functie checklists en documentatie eist — verspreid als papieren formulierenpakket, zonder software. Eén naheffing kost ±€10.500 per zzp'er per jaar, tot vijf jaar terug. Er is geen verticale tool. Dit product is in weken te bouwen en het koopmoment (najaar 2026) komt maar één keer.

**Het dossier zaait het netwerk dat de planning nodig heeft.** Elke zzp'er die via een dossier binnenkomt, heeft daarna een profiel, certificaten, beschikbaarheid en een agenda. Tegen de tijd dat de planningsmodule komt, bestaat het netwerk al — het kip-ei-probleem lost zichzelf op. En de bedrijven die het dossier kopen zijn exact de bedrijven die daarna teamplanning willen: de module wordt een upsell in een bestaande relatie.

De cijfers (potentie-onderzoek, aug 2026): ±2.000–3.000 kopende bedrijven in de NL-niche; de drie doorgerekende scenario's voor het dossier-product kwamen bij €50/mnd uit op €43k / €119k / €274k omzet in jaar 3 — bij €39,50 liggen die ±20% lager, wat ruimschoots wordt goedgemaakt zodra de eerste module-upsell loopt: elke module verdubbelt de omzet per klant zonder één nieuwe klant te hoeven winnen.

## 3. Voor wie het is

| Rol | Wat ze doen | Wat ze betalen |
|---|---|---|
| **Opdrachtgever** (eventproductie, AV, verhuur, festival, venue) | boekt zzp'ers en (later) teams; beheert dossiers en planning | €39,50/mnd ex btw per module |
| **Zzp'er / freelancer** | werk-paspoort bijhouden, ondertekenen, agenda, reageren op boekingen | gratis, altijd |
| **Hoofdopdrachtnemer** (zzp'er met onderaannemers) | keten-boekingen: sub-dossiers onder een hoofdboeking, opdrachtbevestigingen beide kanten op, keten-rapport voor acquisitie | eerste 10 sub-dossiers gratis (teller, eenmalig), daarna €39,50/mnd |
| **Crew-provider** (bedrijf dat crew levert) | vanaf de planningsmodule: aanvragen ontvangen, crew toewijzen | €39,50/mnd (vanaf planningsmodule) |
| **Personeel** (eigen medewerkers) | vanaf de planningsmodule: ingepland worden, agenda, uren | gratis (valt onder bedrijf) |

Eén organisatie kan meerdere rollen hebben (een verhuurbedrijf dat ook crew levert); één persoon ook (freelancer die ook crew-lid is bij een provider). Het datamodel is hierop gebouwd.

---

## 4. DE KERN — wat we eerst bouwen (€39,50/mnd)

### 4.1 Identiteit

Organisaties en personen, met rollen daartussen. Een organisatie heeft vlaggen (host projecten / levert crew), een persoon heeft een profiel dat van hemzelf is — niet van de werkgever of opdrachtgever. Dit ene ontwerpbesluit is het fundament onder alles: het profiel reist mee.

### 4.2 Het werk-paspoort (de gratis zzp-kant)

Eén plek waar de zzp'er alles één keer bijhoudt, zichtbaar (met toestemming per document) voor élke opdrachtgever op het platform:

- **Ondernemers-intake** — jaarlijks: aantal opdrachtgevers, omzetspreiding, acquisitie, KvK/btw (automatisch geverifieerd). De basis onder elke DBA-beoordeling.
- **Certificaten** — heftruck, VCA, BHV, NEN-rigging, IPAF enz., met vervaldatum, automatische herinneringen en status (geldig / verloopt / verlopen).
- **Verzekeringen** — AVB e.d., zelfde bewaking.
- **Buitenlanddocumenten** — A1-verklaringen, meldbevestigingen, per klus.
- **Eigen tarief-inzicht** — het bevestigde tarief per boeking, met de fairPACCT-starttarieven van de sector ernaast en een signaal als het tarief onder de rechtsvermoeden-grens (€38, geïndexeerd, instelbaar) ligt. Het platform beschermt óók de zwakke partij — bewust.

### 4.3 De boeking

Wie × functieprofiel × periode × tarief × werklocatie (land). De functieprofielen komen uit het sectorakkoord en fairPACCT's Opdracht Kompas (26 uitgewerkte rollen, openbaar) en bepalen: welke checklist-vragen gelden en welke certificaten vereist zijn. Bij het aanmaken ziet de opdrachtgever direct groen/oranje/rood op de certificaten uit het werk-paspoort. Technisch hangt elke boeking aan een lichtgewicht project-record, zodat de planningsmodule er later naadloos op aansluit.

### 4.4 Het dossier (het hart van het product)

Per boeking, in vier stappen:

1. **Rol-checklist** — de vragen uit het Belastingdienst-afwegingskader (de negen Deliveroo-gezichtspunten) en het sectorakkoord, per functieprofiel. Antwoorden zijn gestructureerde data: versie-vast, met tijdstempel en beoordelaar, onwijzigbaar vastgelegd.
2. **Risico-indicatie, live** — groen (verdedigbaar), oranje (extra vastlegging nodig; de tool voegt automatisch beheersmaatregel-clausules toe), rood (advies: uitzenden/payroll/loondienst — en óók dat besluit wordt vastgelegd, want een gedocumenteerde afwijzing is bewijs van goede beheersing).
3. **Opdrachtbevestiging** — automatisch gegenereerd uit de data, met de zelfstandigheids-clausules die bij de antwoorden horen. Digitaal ondertekend via onze eigen elektronische handtekening (eIDAS-conform: document-hash, e-mailverificatie, tijdstempel, IP — géén kosten per document).
4. **Het dossier zelf** — bevestiging, checklist, intake, certificaat-status, handtekening-bewijsbladen en audit trail bij elkaar, exporteerbaar als één PDF-bundel, opgebouwd zoals de Handleiding bedrijfsbezoeken van de Belastingdienst hem uitvraagt.

**Wat we verkopen is aantoonbaarheid, nooit goedkeuring.** De Belastingdienst geeft expliciet geen goedkeuring op beheersmaatregelen; vergrijpboetes vereisen opzet of grove schuld, en een sluitend dossier is precies het tegenbewijs. Dit staat zo in de UI, de voorwaarden en de marketing.

### 4.5 Keten-boekingen (fair-practice ingebouwd)

Voor de praktijk waarin zzp'er A een klus aanneemt en B en C meebrengt. Het principe: **de nette route makkelijk, de rotte route zichtbaar.**

- **Twee smaken, expliciet gekozen:** óf het bedrijf contracteert iedereen rechtstreeks (losse boekingen, A is alleen aanbrenger), óf A is hoofdopdrachtnemer en B/C zijn zijn onderaannemers — dan maakt A sub-dossiers onder zijn hoofdboeking en is hij aantoonbaar de opdrachtgever van B en C.
- **Tarief-transparantie per schakel:** B bevestigt zijn éigen tarief in zijn éigen opdrachtbevestiging; het eindbedrijf ziet de keten inclusief marges. Verborgen marge is het smeermiddel van foute constructies — hier bestaat het niet.
- **De Waadi-poort:** zeggen de antwoorden "B werkt onder leiding en toezicht van het eindbedrijf", dan is het geen onderaanneming maar terbeschikkingstelling — de tool checkt de Waadi-registratie van A, waarschuwt over inlenersbeloning en toont de eerlijke alternatieven.
- **Elke schakel krijgt de volledige zelfstandigheids-check.** Een B die niet zelfstandig kan werken rolt er rood uit, met vastgelegd advies.
- **Verdienmodel hoofdopdrachtnemer:** de eerste 10 sub-dossiers zijn gratis (eenmalige teller — A ervaart de waarde), daarna het gewone abonnement van €39,50 met het keten-rapport en de opdrachtbevestigingen beide kanten op. Zijn beschermingsverhaal: de fiscus klopt bij een controle éérst bij hém aan.

### 4.6 Documenten & ondertekenen

Eigen PDF's uploaden (veiligheidsinstructies, geheimhouding, huisregels, formulieren van klanten), koppelen aan een dossier en laten ondertekenen met dezelfde handtekening-machinerie. Hiermee wordt het dossier "alle inhuur-papieren van een boeking op één plek" — breder dan DBA alleen.

### 4.7 Agenda

Twee verschillende agenda's, want twee verschillende vragen:

- **De zzp'er** ziet zijn eigen bevestigde boekingen en beschikbaarheid — zijn persoonlijke werkkalender, met iCal-feed naar Google/Outlook/Apple.
- **De opdrachtgever** ziet géén 30 losse regels als er 30 man op een klus staan, maar **één regel per project(dag) met aantallen**: "Lowlands — opbouw · 12 bevestigd / 2 open", uitklapbaar naar de personen als je wilt inzoomen. De iCal-feed van het bedrijf werkt hetzelfde: projectniveau, niet persoonsniveau.

Beschikbaarheid: terugkerende regels plus blokkades. Ontwerpbesluit blijft: er is géén aparte agenda-tabel — beide agenda's zijn queries op boekingen (de een gegroepeerd per persoon, de ander per project), dus planning en agenda kunnen nooit uit sync lopen.

### 4.8 Buitenland (vanaf dag één in de kern)

De eventsector werkt door heel Europa; de papierwinkel per land is tribal knowledge. De kern maakt er een systeem van:

- **Landenregels-engine**: elke regel is een record (land × soort werkende × activiteit → vereist document, wie regelt het, hoeveel dagen vooraf, welk portaal) met bronlink, "laatst gecontroleerd"-datum en versienummer. Dossiers verwijzen naar de regels-versie die gold.
- **Start met zes landen** (dekken ±90% van het NL-eventwerk): België (Limosa-check: alleen bij bouw-kwalificatie, met twee controlevragen), Duitsland (geen Zoll-melding voor echte zzp'ers — de tool vertelt óók wat je níet hoeft), Frankrijk (geen SIPSI voor zzp'ers; wel A1 + bewijs), Oostenrijk (geen ZKO voor solo-zelfstandigen), Zwitserland (eigen melding via EasyGov, 8 dagen vooraf, max 90 dagen/jaar), VK (Creative Worker-route, A1 via het TCA-protocol, ATA-carnet voor gereedschap).
- **Per boeking**: land kiezen → automatische checklist in het dossier met upload-slots aan de zzp-kant, status aan de bedrijfskant, en termijn-herinneringen die terugrekenen vanaf de startdatum.
- **Onderhoud als abonnementswaarde**: kwartaalcontrole langs de bronportalen, jaarlijkse jurist-review, meldknop "klopt dit niet meer?" in de UI.

Geen enkele bestaande tool (WorkFlex, Deel) doet dit voor zzp'ers in de eventsector — daarom zit het in de kern en niet achter een extra prijs: het is hét argument waarom je voor ons kiest.

### 4.9 Notificaties, billing, marketing

- E-mail + in-app notificaties bij de kernmomenten (te ondertekenen, certificaat verloopt, intake vernieuwen, boeking bevestigd, buitenland-termijn nadert).
- Stripe: abonnement **€39,50/mnd ex btw per module** (jaarplan: 12 voor de prijs van 10 → €395/module), pilotcodes (bijv. 3 maanden gratis) via Stripe Promotion Codes, Customer Portal voor facturen/opzeggen. Fair use ±10 ingelogde gebruikers per bedrijf; zzp'ers tellen nooit mee.
- Marketingsite in dezelfde app: home, functies, prijzen (met registratieknoppen per plan), contact, learn-artikelen (mdx in de repo). Navbar met Inloggen / Gratis proberen. Onboarding in een paar klikken; KvK/btw pas ná de betaalstap in de wizard.
- Aparte landingspagina voor **hoofdopdrachtnemers** met het beschermingsverhaal: jij bent de opdrachtgever van je onderaannemers — de fiscus klopt eerst bij jóu aan; het dossier is jouw schild en het keten-rapport je acquisitiemateriaal. Eerste 10 sub-dossiers gratis.

---

## 5. MODULE: PLANNING (het Planvent-idee — 2027, na tractie op de kern)

Verkocht als tweede module (+€39,50/mnd) aan bestaande klanten. Go-signaal: ±50 klanten of €5k MRR op de kern.

- **Projecten**: naam, locatie, type (loadin/loadout of doorlopend), projectdagen met tijden en budget (mensen × uren × tarief), statusflow draft → planning → confirmed → in_progress → completed.
- **Shifts**: relationeel (geen JSONB) — per dag, per persoon, met skill en tarief. Hierdoor zijn agenda-conflicten, capaciteit en bezetting gewone queries.
- **Team samenstellen**: één unified pagina voor personeel (direct inplannen), freelancers (uitnodigen — met werk-paspoort, certificaat-status en beschikbaarheid al in beeld) en crew-providers (aanvragen per shift × skill × aantal). Budget begroot vs. gepland live in beeld. Overplannen mogelijk.
- **Responses**: uitnodigingslink werkt ook zónder account (mini-registratie onderweg — zo groeit het netwerk verder); accepteren per dag/shift, afwijzen, bericht; provider wijst crew toe. Elke geaccepteerde inzet krijgt automatisch zijn dossier uit de kern — compliance is hier geen aparte stap meer maar een bijproduct van plannen.
- **Planning bevestigen**: overzicht per dag (begroot vs. gepland), overboeking oplossen, project activeren → alle shifts bevestigd → agenda's en iCal-feeds gevuld → notificaties.
- **Crew-providers als volwaardige rol**: eigen omgeving (€39,50/mnd), capaciteit per discipline, keten-dossiers via hetzelfde mechanisme als keten-boekingen.
- **Personeel**: eigen medewerkers met rollen (eigenaar/planner/projectleider/medewerker), intern uurtarief (alleen eigenaar ziet dit), uitnodigen via e-maillink.

Alles uit de oorspronkelijke Planvent-plannen (PLANVENT-CORE-V2 §5–6: datamodel, filestructuur, routes) blijft hiervoor de technische spec.

## 6. TOEKOMSTIGE MODULES (elk €39,50/mnd; volgorde op basis van klantvraag)

### 6.1 Op de planningsmodule (voor de bestaande klanten)

| Module | Kern | Notitie |
|---|---|---|
| **Uren** | registreren per shift (incl. overnight), indienen, accorderen, correcties | velden op de shift — nooit een tweede tabel |
| **Materiaalbeheer** | eigen materiaal & machines als voorraad: keuringen en certificaten met vervaldatum (zelfde bewakings-machinerie als het werk-paspoort), toewijzing aan projecten/shifts, uitgifte & inname per project, schade-registratie | voor AV-/verhuurbedrijven en crew-providers; "materiaal in omloop" en "keuring verloopt" op het dashboard |
| **Rapportages** | uren/kosten per project & periode, budget vs. werkelijk, dossier-compleetheid, bezetting, export | |
| **Onderhandeling** | tegenvoorstellen op uitnodigingen (tijden/tarief), heen-en-weer | niemand in de markt heeft dit |
| **Ziekmeldingen** | melden, vervangingssuggesties op skills + beschikbaarheid + geldig paspoort, agenda's bijwerken | |
| **Berichten** | projectchat + DM's, realtime | |
| **Reviews** | wederzijds, met sub-scores; zichtbaar op profielen | versterkt het netwerk |
| **Netwerk** | favorieten, tags/notities, partnerships met vaste tariefafspraken | |

### 6.2 Het cluster "Evenement vanaf nul" — festivalplanning A–Z (tweede product-as, voor organisatoren)

Dit cluster maakt van het platform óók de tool waarmee een organisator zijn hele evenement plant — van eerste uitvraag tot laatste vrachtwagen het terrein af. Zelfde kern (project = aggregate root, partijen = organisaties, uitnodig/bevestig-patroon), nieuwe doelgroep:

| Module | Kern | Notitie |
|---|---|---|
| **Productietijdlijn & draaiboek** | het evenement van A tot Z: fases (voorbereiding → opbouw → showdagen → afbouw), draaiboek per dag/zone, callsheets genereren uit de planning | de ruggengraat waar alles hieronder aan hangt |
| **Leveranciers & offertes** | uitvraag naar leveranciers (podium, tenten, stroom, sanitair, security…) → offerte ontvangen → **offerte geaccepteerd = leverancier wordt automatisch partij op het project**: contactpersonen, in te plannen bouwmomenten, documenten | leveranciers krijgen een **bedrijfs-paspoort** naar het patroon van het werk-paspoort: verzekering, VCA/veiligheidsdocs, keuringsrapporten — één keer uploaden, geldig bij elke organisator |
| **Tijdslots & terreinlogistiek** | bouwslots per gate/zone voor geaccepteerde leveranciers, voertuiginfo, aankomst-status, wie-staat-waar op de tijdlijn | markt is vrijwel leeg: alleen Voyage Control (enterprise beurzen) en Festivalpoort (dienstverlening); zelfbediening-SaaS bestaat niet |
| **Machineplanning** | benodigd gedeeld materieel (heftrucks, hoogwerkers, telehandlers) per tijdslot: capaciteit plannen, aan leveranciers-slots koppelen ("EventCrew krijgt 1 heftruck bij lossen 08:00–10:00"), huur vs. eigen | vraagzijde-materieelplanning doet níemand — Rentman e.a. plannen alleen materiaal dat je bezit |
| **Crew × logistiek gecombineerd** | de crewplanning (module Planning) en de leveranciers/machines op één tijdlijn: het complete op-/afbouwbeeld | het eindspel: geen enkel pakket verenigt personen + leveranciers + materieel op één projecttijdlijn |

### 6.3 Platformbreed

| Module | Kern | Notitie |
|---|---|---|
| **Compliance-uitbreidingen** | nieuwe sector-checklists (zorg, bouw, onderwijs) op dezelfde engine | elke sector ≈ verdubbeling TAM |
| **White-label / API / i18n** | voor grotere klanten en BE/DE-expansie | laatste |

## 7. Verdienmodel samengevat

**Eén prijsregel voor alles: €39,50 ex btw per module per maand.** Makkelijk te onthouden, makkelijk te verkopen, en de prijzenpagina blijft één zin: "Kies je modules — elke module €39,50."

| Wat | Prijs | Wie |
|---|---|---|
| Kern (dossiers, paspoort-inzicht, ondertekenen, agenda, **buitenland**) | **€39,50/mnd ex btw** · jaarplan €395 (12 voor de prijs van 10) | opdrachtgever |
| Module Planning | +€39,50/mnd | opdrachtgever (upsell) |
| Elke volgende module (uren, materiaal, festivalplanning…) | +€39,50/mnd | opdrachtgever/organisator |
| Hoofdopdrachtnemer | eerste 10 sub-dossiers gratis (eenmalige teller), daarna €39,50/mnd — incl. keten-rapport en opdrachtbevestigingen beide kanten op | zzp'er met onderaannemers |
| Crew-provider | €39,50/mnd (vanaf de planningsmodule) | provider |
| Zzp'er | **gratis, altijd, alles** | — |
| Pilotcodes | 3 mnd gratis via Stripe Promotion Codes | pilots/brancheleden |

Rekenvoorbeeld klantwaarde: kern + planning + uren = €118,50/mnd — nog altijd onder de instap van CrewPlanner en ver onder een Rentman-configuratie met meerdere planners, maar met compliance en netwerk die zij niet hebben.

Wat we **nooit** doen: tarieven zetten tussen partijen, betalingen tussen partijen afhandelen, een fee per gewerkt uur, mensen toewijzen. Dat is het feitencomplex waarop Temper en Helpling als uitzendbureau zijn geherkwalificeerd — wij zijn software, partijen contracteren rechtstreeks.

## 8. Roadmap

| Fase | Wat | Mijlpaal |
|---|---|---|
| **Nu → start bouw** | Validatie: 15–20 gesprekken (planners/eigenaren AV & events), 3–5 pilot-committeringen; branchegesprek NCP/NAPA/AFN starten (pakket + distributie) | Go/no-go op committeringen |
| **M0** (±2 wkn) | Repo, Supabase, core-schema, auth, ui-kit, Stripe + pilotcodes, marketingskelet | Registreren → betalen → in de app |
| **M1** (±2 wkn) | Werk-paspoort: zzp-onboarding, intake, certificaten + reminders, KvK-verificatie | Compleet paspoort |
| **M2** (±3 wkn) | Boeking + dossier: functieprofielen, checklist-engine, risico-indicatie, opdrachtbevestiging, ondertekenen, audit trail, PDF-export, keten-boekingen | De demo-flow werkt echt |
| **M3** (±2 wkn) | Agenda (persoonlijk + project-geaggregeerd) + iCal, documenten-upload + ondertekenen, notificaties | Boeking → beide agenda's → externe agenda |
| **M4** (±2 wkn) | Buitenland (6 landen, in de kern), learn-artikelen, polish | **🚀 LAUNCH — ruim vóór 1-1-2027** |
| **M5** | Verkopen, brancheorganisatie-deal sluiten, itereren | 50 klanten / €5k MRR = go planningsmodule |
| **M6+** | Planningsmodule (spec: CORE V2), daarna modules op klantvraag | Planvent bestaat — als module |

Doorlooptijd kern: **±11 weken bouwen** naast validatie — launch haalbaar in het najaar-window als de bouw uiterlijk oktober start.

## 9. De principes (bewaking)

1. Eén codebase, één schema, één deploy. Modules = entitlement-vlaggen, geen aparte apps.
2. Elke boeking krijgt een dossier. Features die dossiers optioneel maken zijn verboden terrein.
3. Alles wat beoordeelt is versie-vast (checklists, intakes, landenregels) en dossiers verwijzen naar hun versie.
4. Aantoonbaarheid verkopen, nooit goedkeuring. Geen "goedgekeurd door de Belastingdienst" — ooit.
5. Transparantie in ketens: elke schakel zijn eigen dossier en zijn eigen bevestigde tarief; marges zichtbaar voor wie het risico draagt.
6. Nooit tarieven zetten, betalen of toewijzen tussen partijen (de Temper/Helpling-grens).
7. De zzp-kant blijft gratis en wordt élke sprint een beetje beter — het netwerk is het product van morgen.
8. Data boven documenten: antwoorden zijn records, PDF's zijn uitvoer.
9. Niets van een volgende module bouwen vóór het go-signaal van de huidige.
10. Risico-uitkomsten zijn privé tussen de partijen in die keten — nooit een publiek label op iemands profiel. Anders vult niemand nog eerlijk een checklist in.
11. Bij een rode uitkomst toont het product altijd de nette uitwegen (rechtstreeks contracteren met transparante bemiddelingsvergoeding, echte leverancier worden met Waadi-registratie, of uitzenden/payroll). We ontmaskeren geen mensen, we ontmaskeren constructies — en bieden de weg eruit.
12. Eén prijs voor alles: €39,50 per module. Geen uitzonderingen, geen kortingsjungle — alleen het jaarplan (12 voor 10) en pilotcodes.
13. Dit document is de bron; bij elke afgeronde fase wordt het bijgewerkt.

## 10. Openstaande beslissingen

1. **De naam.** Eén merk dat straks paspoort + dossier + planning dekt ("Inhuurdossier" is te smal, "Planvent" te planning). Richting: iets rond werk-paspoort/crew-basis.
2. **Toegang tot het AV-pakket**: lidmaatschap, via een relatie, of direct het partnership-gesprek — beslissen bij de validatieronde.
3. **Jurist kiezen** voor template-validatie (eenmalig ±€2–3k, daarna per wetswijziging).
4. **Wat er met de oude Planvent-documenten gebeurt**: V2 blijft technisch naslagwerk; de overige V1-specs worden roadmap-bijlagen bij de planningsmodule (opruimactie na akkoord op dit document).

---

*Bijlagen in het project: PLANVENT-CORE-V3 (bouwvolgorde-detail), PLANVENT-CORE-V2 (datamodel & filestructuur), INHUURDOSSIER-POTENTIE-V1 (marktcijfers & scenario's — gerekend met €50; bij €39,50 ±20% lager), DBA-BRONNENLIJST (alle bronnen & portalen), PLANVENT-MARKTVALIDATIE-V1 en PLANVENT-POSITIONERING-V1 (concurrentie-analyses), plus de klikbare demo (inhuurdossier-demo.html).*
