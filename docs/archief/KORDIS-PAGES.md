# KORDIS-PAGES

**Versie:** 1.3 · **Status:** vastgelegd · **Nodig vóór:** M1

*Wijzigingen t.o.v. 1.2: volgt BOUWPLAN 1.0. §2, §3 en §11: Home, Functies, Veelgestelde vragen en Contact gaan van M4 naar de voorfase V, de weergave van Prijzen gaat van M0 naar V. Leren blijft in M4. Tot stap 0.9 leidt de primaire actie op de publieke pagina's naar de pilotaanmelding.*

*Wijzigingen t.o.v. 1.1: volgt KORDIS-DOSSIER. §3: de homepage noemt beide data. §5: vraag 12 en 13 van de checklist hangen aan de ondernemers-intake.*
*Wijzigingen t.o.v. 1.0: §2 en §3: route `/inloggen` toegevoegd. §2, §3, §7, §8 en §11: de crew-provider verhuist naar de planningsmodule; de routes `/aanvragen`, `/aanvragen/:id` en `/crew` gaan uit M3, het registratietype crew-provider en zijn plankaart gaan uit M0. §4: de tokenpagina's lezen via een edge function. §5 en §6: inzage in een paspoort begint bij het accepteren van de klus, zoeken kan alleen in het eigen netwerk, project aanmaken en projectdetail krijgen het veld Projectleider. §9: de matrix is uitgebreid tot achttien handelingen en loopt gelijk met DATABASE §10. §10: de patronen tellen alleen pagina's uit M0 tot en met M4.*

Dit document is de routekaart. Per pagina: wat hij doet, wie erbij mag, welke data hij ophaalt, uit welke componenten hij bestaat, wat er staat als er niets is, en in welke fase hij gebouwd wordt.

Het is daarmee ook de bouwvolgorde. Het faseveld onderaan elk blok koppelt elke pagina aan M0 tot M4, en KORDIS-COMPONENTS wordt hier straks uit gedestilleerd — niet andersom.

Leidend: KORDIS-DESIGN (hoe het eruitziet), KORDIS-DATABASE (welke data er is en wie hem mag zien), KORDIS-DOSSIER (de inhoud van de checklist).

---

## §1 · Conventies

*Wat dit is: de regels die voor elke pagina gelden, zodat ze niet dertig keer herhaald hoeven te worden.*

### 1.1 Elke pagina levert

Zonder deze vier is een pagina niet af:

1. **Eén primaire actie** — of een expliciete vaststelling dat er geen is (een overzicht dat alleen toont)
2. **De drie staten**: leeg, ladend, mislukt. Uit DESIGN §4.8, en ze horen in het bouwplan van de pagina en niet in de afwerking
3. **Een titel** die zegt waar je bent, in zinsstijl
4. **Een rechtencheck** die niet alleen de knop verbergt maar de route bewaakt

### 1.2 Routes zijn sleutels, geen paden

Nergens in de code staat een letterlijk pad. Elke route is een sleutel in een centraal register dat per taal een pad geeft:

```ts
// src/core/routing/routes.ts
export const routes = {
  projects:       { nl: '/projecten',  en: '/projects',  de: '/projekte' },
  projectDetail:  { nl: '/projecten/:id', en: '/projects/:id', de: '/projekte/:id' },
  dossier:        { nl: '/dossiers/:id',  en: '/dossiers/:id',  de: '/dossiers/:id' },
} as const;
```

Links worden gelegd met `to(routes.projectDetail, { id })`, nooit met een string. Zo is een extra taal een kolom in dit bestand in plaats van een zoek-en-vervangactie door de hele codebase.

**Taal in de URL:** het Nederlands krijgt geen voorvoegsel, andere talen wel — `/projecten` en `/en/projects`. Dat houdt de lanceer-URL's schoon en maakt een tweede taal een toevoeging in plaats van een verhuizing. `/nl/*` stuurt door naar `/*`.

### 1.3 Teksten

Geen enkele zichtbare string staat in een component. Alles loopt via `i18next` met een naamruimte per module (`common`, `marketing`, `dossier`, `passport`, `settings`). De schrijfregels uit DESIGN §8 gelden op de Nederlandse bron; vertalingen volgen die toon.

### 1.4 Guards

| Guard | Controleert | Bij afwijzing |
|---|---|---|
| `RequireAuth` | Er is een sessie | Naar inloggen, met terugkeer-URL |
| `RequireParty` | De actieve partij past bij de shell | Naar het eigen startpunt |
| `RequireRole` | De rol binnen de organisatie | Melding, geen redirect |
| `RequireModule` | Actief entitlement voor de module | Naar Instellingen → Modules |
| `RequireToken` | Geldig, niet verlopen token | Foutpagina met uitleg |

`RequireModule` verbergt niets in de navigatie: een vergrendelde module blijft zichtbaar en gedimd (DESIGN §5.1). De upsell is passief.

### 1.5 De actieve partij

Iemand kan zzp'er zijn én als hoofdopdrachtnemer zelf mensen inhuren. De shell volgt de **actieve partij**, niet de gebruiker. Die staat in de partijwisselaar bovenin de rail en wordt bewaard per sessie. Wisselen van partij verandert de shell, de navigatie en de zichtbare data — en dat mag, want RLS bewaakt de grens en niet de interface.

---

## §2 · De routekaart

| Route | Pagina | Shell | Fase |
|---|---|---|---|
| `/` | Home | publiek | V |
| `/functies` | Functies | publiek | V |
| `/prijzen` | Prijzen | publiek | V, koppeling met registreren M0 |
| `/veelgestelde-vragen` | Veelgestelde vragen | publiek | V |
| `/contact` | Contact | publiek | V |
| `/leren` | Leren — overzicht | publiek | M4 |
| `/leren/:slug` | Leren — artikel | publiek | M4 |
| `/inloggen` | Inloggen | publiek | M0 |
| `/registreren` | Partijtype kiezen | publiek | M0 |
| `/registreren/:type` | Registratieformulier | publiek | M0 |
| `/e-mail-bevestigen` | Verificatiestatus | publiek | M0 |
| `/wachtwoord-vergeten` | Herstel aanvragen | publiek | M0 |
| `/wachtwoord-herstellen` | Nieuw wachtwoord | publiek | M0 |
| `/uitnodiging/:token` | Uitnodiging accepteren | token | M0 |
| `/klus/:token` | Klus en dossier, zonder account | token | M2 |
| `/ondertekenen/:token` | Document ondertekenen | token | M2 |
| `/start` | Startpunt bedrijf | bedrijf | M2 |
| `/projecten` | Projectenoverzicht | bedrijf | M2 |
| `/projecten/nieuw` | Project aanmaken | bedrijf | M2 |
| `/projecten/:id` | Projectdetail | bedrijf | M2 |
| `/projecten/:id/inhuren` | Persoon inhuren | bedrijf | M2 |
| `/dossiers` | Dossieroverzicht | bedrijf | M2 |
| `/dossiers/:id` | Dossierdetail | bedrijf · zzp'er | M2 |
| `/dossiers/:id/checklist` | Checklist invullen | bedrijf | M2 |
| `/netwerk` | Mensen en bedrijven | bedrijf | M3 |
| `/paspoort` | Werk-paspoort | zzp'er | M1 |
| `/paspoort/intake` | Ondernemers-intake | zzp'er | M1 |
| `/klussen` | Mijn klussen | zzp'er | M2 |
| `/klussen/:id` | Klusdetail | zzp'er | M2 |
| `/beschikbaarheid` | Beschikbaarheid | zzp'er | M3 |
| `/agenda` | Agenda | alle | M3 |
| `/ondertekenen` | Te ondertekenen | alle | M2 |
| `/instellingen` | Account | alle | M0 |
| `/instellingen/onderneming` | Onderneming | alle | M0 |
| `/instellingen/team` | Team en rollen | bedrijf | M0 |
| `/instellingen/modules` | Modules en abonnement | bedrijf | M0 |
| `/instellingen/meldingen` | Meldingsvoorkeuren | alle | M3 |

Drieëndertig pagina's. Wat opvalt: M0 levert er twaalf, en die zijn bijna allemaal randvoorwaardelijk. Het product begint pas te bestaan in M1 en M2.

De routes `/aanvragen`, `/aanvragen/:id` en `/crew` staan hier niet meer. Ze komen met de planningsmodule, samen met de shell van de crew-provider (§7).

---

## §3 · Publieke pagina's

*Wat dit is: alles wat zonder sessie bereikbaar is. Belangrijk: ook ingelogde gebruikers komen hier — de marketingsite zit in dezelfde app, dus de navigatiebalk toont dan het eigen account in plaats van "Inloggen".*

### Prijzen · `/prijzen`

**Doel** — de bezoeker kiest een partijtype en begint de registratie.
**Data** — `modules` met prijzen.
**Componenten** — plankaart per partijtype, moduleoverzicht, veelgestelde vragen over prijs.
**Inhoud** — kern €39,50, elke module €25, plafond €99, zzp'er gratis. Jaarplan is twaalf voor de prijs van tien. Vermelding dat een pilotcode bij het afrekenen ingevoerd kan worden. De plankaart voor de crew-provider (€25) staat er in M0 niet en komt met de planningsmodule.
**Primaire actie** — per kaart rechtstreeks naar `/registreren/:type` met het plan voorgeselecteerd.
**Bijzonder** — de zzp-kaart is geen bijzin. Die is de helft van het netwerk en krijgt evenveel gewicht als de betaalde kaarten.
**Fase** — V voor de weergave. In V leidt de primaire actie naar de pilotaanmelding op `/contact`. De koppeling met `/registreren/:type` en het afrekenen komen in M0.

### Home · `/`

**Doel** — uitleggen wat het probleem is en dat dit het oplost.
**Inhoud** — het rechtsvermoeden per 31 december 2026 en de volledige handhaving vanaf 2027, wat een dossier is, en de belofte in één zin: aantoonbaarheid, geen goedkeuring.
**Bijzonder** — nergens de suggestie dat Kordis of de Belastingdienst iets goedkeurt (DESIGN §8.1). Dat geldt op de marketingsite net zo hard als in de app.
**Fase** — V. De primaire actie is in V de pilotaanmelding en vanaf M0 registreren.

### Functies · `/functies` · Veelgestelde vragen · `/veelgestelde-vragen` · Contact · `/contact`

Standaardpagina's. De vragenpagina doet meer werk dan gebruikelijk, want de eerste vraag van elke bezoeker is "geeft dit mij zekerheid?" en het eerlijke antwoord — nee, het geeft je een dossier — moet daar staan en niet verstopt in de voorwaarden.
**Fase** — V. Contact draagt in V ook de pilotaanmelding: een formulier dat een e-mail naar ons stuurt, zonder database.

### Leren · `/leren` en `/leren/:slug`

**Doel** — handleidingen en uitleg over de regelgeving.
**Data** — artikelen als `.mdx` in de repo, geen CMS. Een artikel toevoegen is een bestand toevoegen.
**Startset** — Aan de slag als opdrachtgever · Aan de slag als zzp'er · Wat is een dossier · De negen gezichtspunten uitgelegd · Werken in het buitenland · Ketens en onderaanneming.
**Bijzonder** — elke app-pagina kan met een vraagteken naar het relevante artikel linken. Dat is ook de plek waar bron, versie en controledatum uitgebreider staan dan in de interface past.
**Fase** — M4.

### Registreren · `/registreren` en `/registreren/:type`

**Doel** — in zo min mogelijk stappen een account.
**Types** — `bedrijf`, `zzp`. Het type `crew-provider` komt met de planningsmodule.
**Velden** — naam, e-mail, wachtwoord, en bij bedrijf ook de bedrijfsnaam. KvK en btw komen later in Instellingen; hier zijn ze frictie.
**Wat er gebeurt** — de edge function `register-account` maakt in één transactie het profiel, de organisatie (ook bij een zzp'er, zie DATABASE §3.1), het eigenaarslidmaatschap en de entitlements.
**Daarna** — zzp'er gaat rechtstreeks naar `/paspoort`; bedrijf gaat naar Stripe Checkout en daarna naar `/start`.
**Fase** — M0.

### Inloggen · E-mail bevestigen · Wachtwoord vergeten · Wachtwoord herstellen

Standaard authenticatiepagina's. De verificatielink is 24 uur geldig; verlopen links tonen een knop om een nieuwe te sturen in plaats van een foutmelding. Inloggen op `/inloggen` vraagt e-mailadres en wachtwoord en stuurt daarna terug naar de pagina waar de gebruiker vandaan kwam. Een mislukte poging zegt niet of het e-mailadres bestaat, en wachtwoord vergeten ook niet.
**Fase** — M0.

---

## §4 · Token-pagina's

*Wat dit is: drie pagina's die zonder sessie werken. Dit is de belangrijkste groep in het hele document, want hier komt het netwerk binnen.*

De eerste zzp'ers op het platform komen via een uitnodiging van hun opdrachtgever, niet via de homepage. Vraagt die pagina eerst om registratie, dan valt het netwerkeffect stil voordat het begint. Alle drie tonen daarom **eerst waar het over gaat, en pas daarna een drempel.**

### Klus en dossier · `/klus/:token`

**Doel** — een zzp'er zonder account ziet de klus, levert wat er van hem gevraagd wordt, en tekent.
**Guard** — `RequireToken`. Het token is gehasht opgeslagen (DATABASE §3.5) en heeft een vervaldatum.
**Data** — boeking, project, opdrachtgever, functieprofiel, tarief, werkland, en welke certificaten vereist zijn. Alles komt uit de edge function `get-job-by-token`, die alleen deze ene klus teruggeeft. Accepteren en afwijzen loopt via `respond-to-booking`.

**De volgorde is bewust:**

1. **Wat is dit** — welke klus, welke dagen, welk tarief, welke opdrachtgever. Zonder drempel zichtbaar.
2. **Accepteren of afwijzen** — met de mogelijkheid een bericht mee te sturen.
3. **Mini-registratie** — pas hier: naam en wachtwoord. Alles daarvoor gaat mee naar het nieuwe account.
4. **Wat er nog nodig is** — ontbrekende certificaten uploaden, intake invullen als die er niet is of ouder is dan een jaar.
5. **Ondertekenen** — de opdrachtbevestiging.

**Bijzonder** — bij stap 4 ziet hij per item waaróm het gevraagd wordt: "vereist voor de rol rigger" of "verplicht voor werk in Zwitserland, uiterlijk acht dagen voor aanvang". Een uploadverzoek zonder reden is precies waarom mensen dit soort dingen laten liggen. De opdrachtgever leest het paspoort pas vanaf stap 2: zolang de klus niet is geaccepteerd, ziet hij er niets van (DATABASE §10.3).
**Lege staat** — niet van toepassing; er is altijd een boeking.
**Foutstaat** — verlopen token toont wie de uitnodiging stuurde en een knop om een nieuwe te vragen.
**Fase** — M2.

### Document ondertekenen · `/ondertekenen/:token`

**Doel** — één document lezen en tekenen.
**Data** — document, ondertekenaar, hash. Via de edge function `get-signing-by-token`, die alleen dit ene document teruggeeft.
**Wat er gebeurt** — bevestiging van naam en e-mail, het document integraal in beeld, en tekenen. Daarna wordt het bewijsblad geschreven: documenthash, geverifieerd e-mailadres, tijdstempel, IP.
**Bijzonder** — er staat expliciet wat er wordt vastgelegd, vóórdat er getekend wordt. Een handtekening waarvan de ondertekenaar niet wist wat eraan hangt, is een zwakke handtekening.
**Fase** — M2.

### Uitnodiging accepteren · `/uitnodiging/:token`

Voor personeel en crew die door een organisatie worden toegevoegd. Naam en wachtwoord instellen, klaar. Twee stappen.
**Fase** — M0.

---

## §5 · Shell bedrijf

### Startpunt · `/start`

**Doel** — wat vraagt vandaag aandacht.
**Data** — dossiers die nog niet compleet zijn, documenten die wachten op handtekening, certificaten die binnen dertig dagen verlopen bij mensen met een lopende boeking, buitenlandtermijnen die naderen.
**Componenten** — meldingsregel, kaart per categorie, lijst.
**Lege staat** — "Alles is bij. Maak een project aan om te beginnen."
**Bijzonder** — geen grafieken en geen totalen. Dit is een actielijst, geen dashboard. En nergens een uitkomstpil op projectniveau: een project telt op, het oordeelt niet (DESIGN §4.4).
**Fase** — M2.

### Projectenoverzicht · `/projecten`

**Doel** — vinden waar je aan werkt.
**Data** — projecten van de actieve organisatie, met per project het aantal boekingen en hoeveel dossiers compleet zijn.
**Componenten** — lijst met gestapelde regels op mobiel, filter op periode, zoekveld.
**Primaire actie** — project toevoegen.
**Lege staat** — "Nog geen projecten. Een project is de plek waar je de mensen voor een klus bij elkaar zet."
**Fase** — M2.

### Project aanmaken · `/projecten/nieuw`

**Velden** — naam, periode, locatie, werkland, eigen referentie, eindklant, projectleider. Het veld Projectleider is optioneel en alleen zichtbaar voor eigenaar en planner.
**Bijzonder** — dun formulier, acht velden. Projectdagen, shifts en budget horen bij de planningsmodule en komen er later als tabs bij, zonder migratie. Maakt een projectleider het project aan, dan wordt hij er in dezelfde handeling leider van (DATABASE §5.6).
**Fase** — M2.

### Projectdetail · `/projecten/:id`

**Doel** — alles rond één klus.
**Tabs** — Mensen · Documenten · Buitenland · Historie. Modules voegen hier later tabs toe, geen eigen omgeving.
**Data** — project, boekingen met per boeking de dossierstatus, documenten, buitenlanditems.
**Componenten** — kop met optelling ("12 van de 14 dossiers compleet"), boekingslijst, documentregel, tabs.
**Primaire actie** — persoon inhuren.
**Lege staat per tab** — Mensen: "Nog niemand ingehuurd." Documenten: "Voeg documenten toe die iedereen op deze klus moet tekenen."
**Bijzonder** — de optelling is nooit een oordeel. Geen groen project, geen rood project. Ook hier staat het veld Projectleider, optioneel en alleen zichtbaar voor eigenaar en planner. Een project kan meerdere leiders hebben, of geen. De tab Historie is alleen zichtbaar voor eigenaar en planner.
**Fase** — M2.

### Persoon inhuren · `/projecten/:id/inhuren`

**Doel** — een boeking maken en het dossier starten.
**Stappen** — persoon zoeken of op e-mail uitnodigen → vakgebied en functieprofiel → periode → tarief → werkland.
**Data** — eigen netwerk, functieprofielen met hun certificaateisen, starttarief waar bekend. Zoeken kan alleen in het eigen netwerk. Er is geen zoekfunctie over alle gebruikers: wie niet in het netwerk staat, nodig je uit op e-mailadres.
**Bijzonder onderweg:**
- Bij het kiezen van het functieprofiel verschijnt direct de certificaatstatus van deze persoon uit zijn werk-paspoort — neutraal wat in orde is, opvallend wat ontbreekt of verlopen is. Dat geldt voor iemand die nu een lopende klus bij je heeft, of die ervoor koos zijn paspoort met eerdere opdrachtgevers te blijven delen. Bij ieder ander verschijnt de status nadat hij de klus heeft geaccepteerd.
- Bij het tarief staat het fairPACCT-starttarief ernaast waar dat bestaat, en een melding als het onder de rechtsvermoeden-grens ligt. Die melding is zichtbaar voor beide partijen.
- Bij een ander werkland dan Nederland worden de landenregels toegepast en verschijnt de buitenlandchecklist met termijnen.
- Bij een ketenboeking of bemiddeling komt de vraag uit DOSSIER §7 erbij: werkt deze persoon onder leiding en toezicht van de eindopdrachtgever?

**Primaire actie** — uitnodigen. Dat verstuurt de mail met de link naar `/klus/:token`. Na het versturen ligt de boeking vast: wat anders moet, is annuleren en opnieuw uitnodigen.
**Fase** — M2.

### Dossieroverzicht · `/dossiers`

**Doel** — alle dossiers over projecten heen, om te zien wat er nog moet.
**Data** — dossiers van de organisatie met uitkomst, voortgang en boeking.
**Componenten** — lijst met uitkomstpil per regel, filter op uitkomst en op status, zoekveld.
**Lege staat** — "Nog geen dossiers. Elk dossier hoort bij één persoon op één klus."
**Fase** — M2.

### Dossierdetail · `/dossiers/:id`

**Doel** — het volledige beeld van één werkrelatie.
**Wie mag erbij** — aan de inhurende kant eigenaar, planner en de projectleider van dat project, en de betrokken persoon zelf. Een collega zonder die rol niet, en een partij verderop in de keten ook niet (DATABASE §10.4).
**Secties** — uitkomst met onderbouwing · checklistantwoorden · ondernemers-intake · certificaatstatus · opdrachtbevestiging · documenten · buitenland · besluiten · historie.
**Componenten** — uitkomstpil groot, onderbouwing per gezichtspunt, attributieregel, bronvermelding, documentregel, certificaatregel.
**Primaire actie** — hangt af van de stand: checklist afmaken, dossier vastleggen, of bevestiging versturen.
**Bijzonder:**
- De onderbouwing benoemt gezichtspunten bij naam en toont nooit een cijfer of balk.
- Na vastleggen is alles alleen-lezen, met de hash zichtbaar. Documenten toevoegen kan nog wel.
- Bij Twijfel staan de vier uitwegen uit DOSSIER §4.6 hier, met per uitweg wat het betekent. Kiest de gebruiker ervoor toch door te gaan, dan wordt de motivering hier vastgelegd.
- Onderaan altijd: pdf-bundel exporteren.
**Fase** — M2.

### Checklist invullen · `/dossiers/:id/checklist`

**Doel** — de dertien vragen beantwoorden.
**Componenten** — de checklistvraag uit DESIGN §4.6, één per scherm.
**Data** — vragen uit de actieve checklistversie, rolspecifieke toelichting uit `role_profile_question_hints`, bestaande antwoorden.
**Bijzonder:**
- Eén vraag per scherm. Negen gezichtspunten onder elkaar nodigt uit tot doorklikken; los gesteld nodigt elke vraag uit tot nadenken.
- Automatisch bewaren na elk antwoord, met een stille bevestiging.
- Geen voortgangsbalk met percentage — wel "vraag 4 van 13". Een balk suggereert een score.
- **De uitkomst verschijnt pas na de laatste vraag.** Nergens onderweg een tussenstand.
- Bij elke vraag de bron eronder.
- Vraag 12 en 13 gaan over ondernemerschap en tonen de samenvatting van de ondernemers-intake. Ze zijn pas te beantwoorden nadat de opdrachtnemer de klus heeft geaccepteerd en een geldige intake heeft. Tot dan zegt de pagina wat er ontbreekt en wie het aanlevert (DOSSIER §3.4).
**Primaire actie** — volgende vraag, en op het laatste scherm: uitkomst bekijken.
**Fase** — M2.

### Netwerk · `/netwerk`

**Doel** — mensen en bedrijven waarmee je eerder werkte terugvinden.
**Data** — profielen die een klus van deze organisatie hebben geaccepteerd, uit de view `profile_cards` (DATABASE §10.8). Een projectleider ziet alleen de mensen van zijn eigen projecten. Crew-providers komen erbij met de planningsmodule.
**Bijzonder** — **geen risico-uitkomsten in dit overzicht.** Uitkomsten horen bij één boeking en niet bij een persoon; een label op een profiel is precies wat principe 10 verbiedt. Wel zichtbaar: certificaatstatus, want dat is een eigenschap van de persoon en niet van de relatie. Die status staat er alleen bij wie nu een lopende klus bij je heeft of zijn paspoort met eerdere opdrachtgevers deelt. Beschikbaarheid staat er als periode, zonder reden en zonder voor wie iemand werkt.
**Fase** — M3.

---

## §6 · Shell zzp'er

### Werk-paspoort · `/paspoort`

**Doel** — één plek waar hij alles bijhoudt.
**Secties** — persoonsgegevens · onderneming (KvK, btw, verzekeringen) · certificaten · ondernemers-intake · buitenlanddocumenten.
**Componenten** — certificaatregel, documentregel, meldingsregel, uploadveld.
**Data** — profiel, eigen organisatie, certificaten met berekende status, laatste intake.
**Lege staat** — "Voeg je eerste certificaat toe. Opdrachtgevers zien het dan automatisch als ze je inhuren."
**Bijzonder:**
- Verzekeringen staan in de data bij de onderneming maar worden hier gewoon getoond (DATABASE §4.2).
- **Geen uitkomst over zichzelf.** Hij ziet zijn dossiers per klus, maar er is nergens een label over hem als persoon.
- Bij elk document staat wie het kan zien: "zichtbaar voor opdrachtgevers waar je een klus voor hebt". Dat begint wanneer je de klus accepteert en stopt dertig dagen na de einddatum.
- Eén schakelaar, standaard uit: "Blijf mijn paspoort delen met opdrachtgevers waar ik eerder voor werkte". Wie hem aanzet, hoeft bij een volgende klus niets opnieuw aan te leveren. Wie hem uit laat, deelt alleen tijdens een klus.
- Geboortedatum en nationaliteit ziet geen enkele opdrachtgever. Die zijn er voor de eigen A1-aanvraag.
**Fase** — M1.

### Ondernemers-intake · `/paspoort/intake`

**Doel** — de jaarlijkse vragenlijst.
**Data** — actieve `intake_version` met vragen, laatste ingevulde intake.
**Bijzonder** — een intake wordt nooit bijgewerkt maar opnieuw ingevuld; de vorige blijft staan als historie. Dat is bewijs: je kunt aantonen dat je vorig jaar ook al vier opdrachtgevers had. De pagina toont die historie dan ook.
**Primaire actie** — intake vastleggen.
**Fase** — M1.

### Mijn klussen · `/klussen` en `/klussen/:id`

**Doel** — overzicht van boekingen, en per klus wat er nog van hem gevraagd wordt.
**Data** — boekingen waar hij de werkende partij is.
**Componenten** — lijst met periode, opdrachtgever, tarief en status; op detail de openstaande acties.
**Bijzonder** — op de detailpagina staat het bevestigde tarief met het sectorstarttarief ernaast, en een melding onder de rechtsvermoeden-grens. Dat is dezelfde melding die de opdrachtgever ziet. Het platform beschermt ook de zwakke partij, en dat doe je door beide kanten hetzelfde te tonen.
**Fase** — M2.

### Beschikbaarheid · `/beschikbaarheid`

**Doel** — terugkerende regels en blokkades bijhouden.
**Bijzonder** — een blokkade heeft een reden die standaard privé is. Opdrachtgevers zien dát iemand niet beschikbaar is, niet waarom.
**Fase** — M3.

---

## §7 · Shell crew-provider

Deze shell hoort bij de planningsmodule en niet bij M0 tot en met M4 (MASTERPLAN §5, principe 9). De pagina's Aanvragen, Aanvraagdetail en Mijn crew worden beschreven wanneer die module wordt uitgewerkt. Er zijn nu geen routes, geen tabel voor aanvragen (DATABASE §14) en geen registratietype. Het ontwerp van de shell staat in DESIGN §5.3.

---

## §8 · Gedeelde pagina's

### Agenda · `/agenda`

**Doel** — wat staat er gepland.
**Data** — een query op boekingen. Er is geen agendatabel (DATABASE §9), dus agenda en planning kunnen niet uit sync lopen.
**Twee weergaven, want twee vragen:**
- **Zzp'er en crew** — eigen bevestigde klussen plus eigen blokkades.
- **Bedrijf** — één regel per project per dag met aantallen, uitklapbaar naar de personen. Niet dertig losse regels als er dertig man staat.
**Bijzonder** — de iCal-feed volgt dezelfde logica: persoonsniveau voor personen, projectniveau voor organisaties.
**Fase** — M3.

### Te ondertekenen · `/ondertekenen`

**Doel** — één lijst met alles wat op jouw handtekening wacht.
**Data** — `signature_requests` waar de actieve partij ondertekenaar is.
**Bijzonder** — bestaat in elke shell en werkt overal hetzelfde. Samen met Agenda is dit het gedeelde anker: wie van partij wisselt, herkent deze twee altijd.
**Fase** — M2.

### Instellingen

| Route | Inhoud | Wie |
|---|---|---|
| `/instellingen` | Naam, e-mail, wachtwoord, taal, uitloggen | iedereen |
| `/instellingen/onderneming` | Bedrijfsnaam, KvK met verificatie, btw, adres, verzekeringen, Waadi-registratie | iedereen met een organisatie |
| `/instellingen/team` | Leden, rollen, uitnodigen | bedrijf, alleen `owner` |
| `/instellingen/modules` | Actieve modules, abonnement, facturen via Stripe-portal, pilotcode | bedrijf, alleen `owner` |
| `/instellingen/meldingen` | Welke meldingen per e-mail, welke alleen in de app | iedereen |

**Bijzonder** — bij een zzp'er heet `/instellingen/onderneming` "Mijn onderneming" en komt het woord organisatie nergens voor. De pagina is dezelfde. En `/instellingen/modules` is waar elke vergrendelde navigatie-item op uitkomt: de upsell woont hier en nergens anders.
**Fase** — M0, meldingen M3.

---

## §9 · Rechtenmatrix

*Wat dit is: wie wat mag binnen een organisatie. Dit leeft op één plek in de code (`core/auth/permissions.ts`) en wordt door de RLS-policies uit DATABASE §10 gespiegeld — de interface verbergt, de database bewaakt.*

| Handeling | owner | planner | project_lead | employee | crew |
|---|---|---|---|---|---|
| Project aanmaken | ✅ | ✅ | ✅ | — | — |
| Project bewerken | ✅ | ✅ | eigen projecten | — | — |
| Projectleiders toewijzen | ✅ | ✅ | — | — | — |
| Persoon inhuren | ✅ | ✅ | eigen projecten | — | — |
| Boeking annuleren | ✅ | ✅ | eigen projecten | — | — |
| Checklist invullen | ✅ | ✅ | eigen projecten | — | — |
| Dossier en antwoorden inzien | ✅ | ✅ | eigen projecten | — | — |
| Dossier vastleggen of intrekken | ✅ | ✅ | — | — | — |
| Besluit bij Twijfel vastleggen | ✅ | ✅ | — | — | — |
| Tarieven zien | ✅ | ✅ | eigen projecten | — | — |
| Paspoort en intake van een ingehuurde persoon inzien | ✅ | ✅ | eigen projecten | — | — |
| Opdrachtbevestiging intrekken | ✅ | ✅ | — | — | — |
| Dossier-pdf exporteren | ✅ | ✅ | — | — | — |
| Netwerk inzien | ✅ | ✅ | eigen projecten | — | — |
| Historie inzien | ✅ | ✅ | — | — | — |
| Team en rollen beheren | ✅ | — | — | — | — |
| Abonnement en modules | ✅ | — | — | — | — |
| Onderneming bewerken | ✅ | — | — | — | — |
| Eigen agenda en paspoort | ✅ | ✅ | ✅ | ✅ | ✅ |

Achttien handelingen met elk een sleutel in `permissions.ts` (COMPONENTS §6.5) en een policy of functie in DATABASE §10 en §12. De negentiende rij is eigen data en heeft geen sleutel.

**Dossier vastleggen is bewust beperkt tot owner en planner.** Vastleggen is onomkeerbaar en zet iemands naam als beoordelaar in een fiscaal document. Dat is geen handeling voor een projectleider die even doorklikt.

**"Eigen projecten" staat in de database.** Een projectleider heeft een eigen project wanneer hij voor dat project in `project_leads` staat (DATABASE §5.6). Eigenaar en planner wijzen leiders toe.

**Een projectleider mag een project aanmaken en wordt er daarmee leider van.** Bij aanmaken bestaat er nog geen eigen project, dus de matrix leest voor die ene handeling als ja. Bewerken blijft beperkt tot eigen projecten.

**Een streepje is ook een streepje in de database.** De inhurende kant leest boekingen, tarieven, dossiers en paspoorten alleen als eigenaar, planner of projectleider van dat project (DATABASE §10). Een medewerker of crewlid ziet alleen de boekingen waarin hij zelf de werkende is. Lid zijn van de organisatie geeft geen inzage.

**Besluiten en intrekken horen bij vastleggen.** Een besluit bij Twijfel, een dossier intrekken en een opdrachtbevestiging intrekken zetten iemands naam onder een afweging met gevolgen. Dat is van eigenaar en planner, om dezelfde reden als vastleggen.

**Wat een andere partij ziet, staat niet in deze matrix.** De matrix gaat over rollen binnen één organisatie. Wat de zzp'er, de opdrachtgever en een schakel in de keten van elkaar zien, bepaalt de boeking: pas na acceptatie, alleen voor die klus, en nooit meer dan DATABASE §10.3, §10.4 en §10.8 toelaten.

---

## §10 · Wat COMPONENTS hieruit destilleert

*Wat dit is: de brug naar het volgende document.*

Patronen die op vijf of meer pagina's terugkomen en dus zeker een component worden:

| Patroon | Komt voor op |
|---|---|
| Pagina-omhulsel met titel, primaire actie en de drie staten | elke pagina |
| Lijst met gestapelde regels op mobiel | projecten, dossiers, klussen, netwerk, te ondertekenen |
| Uitkomstpil met onderbouwing | dossierdetail, dossieroverzicht, klusdetail |
| Certificaatregel met datum | paspoort, inhuren, klus-token, dossierdetail, netwerk |
| Documentregel met ondertekenstatus | projectdetail, dossierdetail, ondertekenen, paspoort |
| Attributieregel | overal waar iets is vastgelegd |
| Bronvermelding | checklist, buitenland, dossierdetail, leren |
| Meldingsregel | startpunt, paspoort, klusdetail |
| Uploadveld met reden | paspoort, klus-token, buitenland |
| Termijnregel met aftellende datum | buitenland, certificaten, reactietermijnen |

Wat géén component wordt maar per pagina eigen blijft: de checklistwizard, de inhuurstappen en de dossierkop. Die zijn te specifiek, en er is niets duurder dan een gedeelde component met acht varianten.

---

## §11 · Bouwvolgorde

| Fase | Pagina's | Klaar wanneer |
|---|---|---|
| **V** | Home, functies, prijzen (weergave), vragen, contact | Wij kunnen de site doorsturen en een bezoeker kan zich als pilot aanmelden |
| **M0** | Prijzen gekoppeld aan registratie, inloggen, registratie, verificatie, wachtwoord, uitnodiging-token, instellingen | Iemand kan registreren, betalen of een pilotcode invoeren, en in een lege app komen |
| **M1** | Werk-paspoort, intake | Een zzp'er heeft een compleet paspoort met certificaten en een geldige intake |
| **M2** | Projecten, inhuren, dossiers, checklist, klussen, klus-token, ondertekenen, te ondertekenen, startpunt | **De demo-flow werkt echt**: inhuren → uitnodiging → dossier → ondertekend |
| **M3** | Agenda, beschikbaarheid, netwerk, meldingen | Boekingen staan in beide agenda's |
| **M4** | Leren, de publieke site nalopen | **Lanceren** |

M2 is de fase die telt. Alles ervoor is randvoorwaarde, alles erna is uitbreiding — en als M2 werkt, heb je iets om aan pilots te laten zien.

---

*Volgend document in de docset: KORDIS-COMPONENTS.*
