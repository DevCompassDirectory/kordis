# KORDIS-MASTERPLAN

**Versie:** 3.3 (concept) | **Datum:** 24-12-2026 | **Status:** ter beoordeling

*Wijzigingen t.o.v. 3.2: de besluiten van 24-12 (33 tot en met 36). Planning hoort bij de kern en komt voor de pilot, in een fase MP na M3. De kern kost 49,50 euro. De planner doet alles vanuit het project, ook de uitvraag. Er zijn nog zes modules.*

*Wijzigingen t.o.v. 3.1: de besluiten van 19-12 uit de paginadocumenten. Functies wordt een tijdlijn met alle modules, er komt een blog met een nieuwsbrief, en we meten bezoek met Matomo Cloud (4.12). Een Belgische of Duitse onderneming kan meedoen (4.1). Beschikbaarheid gaat op uren (4.9). Een ja op een uitvraag geldt tot de vroegste van twee termijnen (4.4). De snelle route vervalt na zes maanden (4.5). De pilotcode vervalt en het recht van een pilotbedrijf loopt af op 1 oktober 2027 (7.3). Aangepast: 4.1, 4.4, 4.5, 4.7, 4.9, 4.12, 7.1, 7.3, 7.4, principe 12 en 19, hoofdstuk 9, 10 en 11.*

*Wijzigingen t.o.v. 3.0: besluiten van 19-12. Kordis begint in april 2027 met een besloten pilot van zes maanden met uitgenodigde bedrijven, die niet betalen. Betalen en open registratie volgen in oktober 2027. Kordis loopt voorlopig via de eenmanszaak Meers EventSupport. De roadmap is doorgerekend op januari en februari als bouwmaanden. Aangepast: 4.12, hoofdstuk 6, 7, 10 en 11.*

*Wijzigingen t.o.v. 2.2: de besluiten van 17-12 zijn verwerkt. De visie is de one stop shop voor evenementen, met zeven modules in plaats van vier. Er zijn twee startpunten, zzp'er en bedrijf, en het aparte tarief voor crew-leveranciers vervalt. Rollen zijn van het bedrijf, afspraken staan los van de rol, en het begint met kennismaken en een uitvraag. Het plafond van 99 euro vervalt. Dossiers blijven na opzeggen leesbaar. De lancering van de kern schuift naar het voorjaar van 2027. De site vertelt alleen over wat er is of waar we aan bouwen.*

Dit document zegt wat Kordis is, voor wie, wat het kost, in welke volgorde we bouwen en aan welke principes we ons houden. Hoe gebruikers door de app lopen staat in KORDIS-FLOWS. Waar dit document en de flows elkaar tegenspreken, zeggen we dat en lossen we het op. Geen van beide wint stilzwijgend.

Dit document is intern. Het beschrijft de hele app, ook wat nog jaren weg is. Wat naar buiten gaat staat in 4.12.

---

## 1. De visie

Kordis wordt de plek waar een evenement van begin tot eind geregeld wordt. Geen zeven losse pakketten, maar een project waar alles aan hangt: de mensen, hun papieren, de planning, de uren, het materiaal, de leveranciers, wie het terrein op mag en wie een kaartje heeft.

Het idee in een zin: Odoo, maar dan alleen voor evenementen.

```
                 HET PROJECT
                      |
  +--------+--------+--------+--------+--------+--------+
  |        |        |        |        |        |        |
PLANNING  UREN   MATERIAAL EVENE-  ACCREDI- TICKE-  VERHUUR
          EN               MENT    TATIE    TING    EN
          FACTUUR                                   OFFERTES
  |        |        |        |        |        |        |
  +--------+--------+--------+--------+--------+--------+
                      |
        DE KERN: MENSEN EN DOSSIERS
   identiteit, werk-paspoort, project, rollen,
   afspraken, uitvraag, boeking, dossier,
   ondertekenen, agenda, buitenland
```

Wat het een geheel maakt: een gegeven wordt een keer ingevoerd en werkt daarna overal door. Wie ingepland is, krijgt vanzelf een dossier, staat in de agenda, kan uren schrijven en krijgt een accreditatie. Niemand typt een naam twee keer.

Dat is ook de voorsprong. Een pakket voor verhuur of planning kan er een onderdeel bij bouwen, maar het kan niet achteraf een project als middelpunt krijgen waar alles aan hangt.

### De boeking

Alles draait om een ding: de boeking. Een bedrijf huurt een persoon in voor een periode, onder afspraken, in een of meer rollen. Het dossier, de uitkomst en de handtekening hangen altijd aan een persoon voor een periode. Nooit aan het project.

### De naam

Kordis, afgeleid van koers. Twee lettergrepen, te spellen door de telefoon, werkt in het Nederlands, Duits en Engels, en blijft kloppen als er modules bij komen. Het is geen keurmerk en geen bemiddelaar, en de naam zegt dat ook niet.

Bewust vermeden: alles met flex, staff, match, hire, force, pool of connect. Die woorden wekken de indruk van arbeidsbemiddeling. Dit besluit is gesloten.

---

## 2. Waarom deze volgorde

We bouwen eerst Mensen en dossiers. Dat is niet veranderd. De redenen:

**Het dossier lost een probleem op dat nu speelt.** Bedrijven die zzp'ers inhuren moeten kunnen laten zien hoe ze elke inhuur hebben beoordeeld. De bedragen, data en bronnen staan in KORDIS-DOSSIER, met controledatum. Dit document herhaalt ze niet, zodat er maar een plek is waar ze kloppen.

**Het dossier bouwt het netwerk dat de rest nodig heeft.** Elke zzp'er die via een klus binnenkomt, heeft daarna een paspoort, certificaten en een agenda. Als Planning komt, bestaat het netwerk al.

**De kopers van het dossier zijn de kopers van de modules.** Elke module is een uitbreiding in een bestaande relatie.

**Wat er is veranderd.** Het plan uit 2.2 mikte op een lancering voor 1 januari 2027, met de komst van het rechtsvermoeden als koopmoment. Dat moment halen we niet. De verplichting blijft, dus de vraag ook, maar we rekenen er niet meer op dat een datum voor ons verkoopt. Daar staat tegenover dat we nu het hele plan uitwerken voor we verder bouwen. Dat kost tijd nu en voorkomt dat we steeds terug moeten naar de tekentafel.

De cijfers uit het potentie-onderzoek van augustus 2026 gingen over de kern in Nederland. De markt voor accreditatie, ticketkoppelingen en verhuur is nog niet onderzocht. Zie hoofdstuk 11.

---

## 3. Voor wie het is

### 3.1 Twee startpunten

Je meldt je aan als zzp'er of als bedrijf. Meer soorten zijn er niet.

| | Zzp'er | Bedrijf |
|---|---|---|
| Wat je doet | je wordt ingehuurd | je huurt in |
| Wat je krijgt | werk-paspoort, eigen voorwaarden, klussen, uitvragen, agenda, ondertekenen | de kern: projecten, rollen, inhuren, dossiers |
| Wat het kost | gratis, altijd | het kernbedrag per maand |

**De stap omhoog: zelf mensen inhuren.** Een zzp'er die mensen meebrengt of zelf opdrachten aanneemt, zet Zelf mensen inhuren aan. De eerste tien dossiers zijn gratis, daarna betaalt hij het kernbedrag, net als elk bedrijf. Het blijft dezelfde onderneming en hetzelfde account.

**Alles daarna is een module van wie inhuurt.** Crew leveren, verhuren en een evenement organiseren zet je aan bij Modules en abonnement. Een podiumbouwer meldt zich aan als bedrijf en gebruikt de kern. Komt de verhuurmodule, dan zet hij die erbij aan. Hij meldt zich nooit opnieuw aan en zijn gegevens verhuizen nooit.

Verhuurder, organisator en crew-leverancier zijn dus geen soorten accounts. Het zijn bedrijven die een module gebruiken.

### 3.2 De rollen

De volledige lijst staat in KORDIS-FLOWS 2.2. In het kort:

| Groep | Rollen |
|---|---|
| Binnen een bedrijf | eigenaar, planner, projectleider, medewerker, accreditatiebeheerder, poortmedewerker |
| Ingehuurd | zzp'er, hoofdopdrachtnemer, crewlid |
| Zonder account, via een link | klant van een verhuurder, gast, leverancier zolang hij geen account maakt |
| Komt zelf niet in Kordis | bezoeker, alleen zijn kaart |
| Wij zelf | Kordis-beheerder |

Een persoon kan meerdere rollen hebben. De app volgt de actieve partij en niet de gebruiker.

### 3.3 De navigatie

Er zijn twee uitgangspunten voor de navigatie: die van de zzp'er en die van het bedrijf. Zet een zzp'er Zelf mensen inhuren aan, dan komen Projecten, Dossiers en Netwerk erbij in dezelfde navigatie. Zet een bedrijf een module aan, dan komen de onderdelen van die module erbij.

De aparte navigatie voor crew-leveranciers uit 2.2 vervalt daarmee. Dat is een gevolg van het besluit over het accountmodel en moet nog in KORDIS-DESIGN worden verwerkt. Zie hoofdstuk 11.

---

## 4. De kern: Mensen en dossiers

### 4.1 Identiteit

Organisaties en personen, met rollen daartussen. Elke zelfstandige krijgt bij het aanmelden een organisatie, want hij heeft een KvK-nummer, een btw-nummer en verzekeringen. Een persoon heeft een profiel dat van hemzelf is en niet van zijn opdrachtgever. Het profiel reist mee.

Het land van vestiging bepaalt welk registratienummer we vragen: het KvK-nummer in Nederland, het ondernemingsnummer in Belgie, het btw-nummer of het Steuernummer in Duitsland. Een Belgische of Duitse onderneming kan dus meedoen. Het dossier zegt bij een buitenlandse partij dat het kader Nederlands is. Welk kader dan echt geldt, is een vraag voor de jurist.

### 4.2 Het werk-paspoort

Een plek waar de zzp'er alles een keer bijhoudt:

- **Ondernemers-intake**, jaarlijks: aantal opdrachtgevers, spreiding van omzet, acquisitie, KvK en btw.
- **Certificaten** met vervaldatum en herinneringen. De zzp'er kiest de soort uit de lijst, of Anders met een eigen naam.
- **Verzekeringen**, met dezelfde bewaking.
- **Buitenlanddocumenten** per klus.
- **Eigen voorwaarden**: prijs per uur of per dag, toeslagen, reisuren, reiskosten, verblijf en maaltijden. Die biedt hij aan bij het kennismaken.

Wie het paspoort ziet: het blijft dicht tot de zzp'er het zelf deelt met een bedrijf of een klus accepteert. Zie principe 15.

Bij het tarief toont de app een signaal als het onder de grens van het rechtsvermoeden ligt. Die grens staat versie-vast in het product, met bron en controledatum. Bij een dagprijs heeft de app de afgesproken uren per dag nodig om te kunnen vergelijken.

### 4.3 Project, rollen en boeking

**Het project is de container, de boeking is het atoom.**

- In de app heet alles project. Zo praat de sector: niemand zegt dat hij een boeking met Mark heeft, hij heeft Mark op Lowlands.
- In de gegevens is de boeking het atoom: een persoon, een periode, de afspraken, een of meer rollen en een werkland.
- Het project toont hooguit een telling, nooit een oordeel: 12 van de 14 dossiers compleet. Er bestaat geen projectstatus groen of rood.
- Het project in de kern blijft dun: naam, periode, locatie, werkland en de rollen. Dagen, shifts, zones en fases komen met de modules bij hetzelfde project.
- Een persoon inhuren blijft een handeling. Wie maar een iemand inhuurt, merkt niet dat er een project en een rol onder zitten.

**Rollen zijn van het bedrijf.** De planner kiest zelf de naam en de vereiste certificaten. Een rol wordt bewaard en is opnieuw te gebruiken. Er is geen gedeelde lijst met rollen en er zijn geen vakgebieden. Een ander bedrijf ziet de rollen nooit.

Wij onderhouden een ding: de lijst met soorten certificaten. Bedrijf en zzp'er kiezen uit dezelfde lijst, zodat de app zelf ziet of iemand aan een eis voldoet. Daarnaast geven we een paar voorbeeldrollen mee. Het zijn voorbeelden en geen voorschriften.

Iemand kan op een klus meer dan een rol hebben, bijvoorbeeld sitecrew en heftruckchauffeur. Dat is een klus met een dossier en een opdrachtbevestiging waarin de rollen staan.

### 4.4 Kennismaken, afspraken en de uitvraag

Zo gaat het in de praktijk, en zo loopt de app.

**Eerst kennismaken.** Bedrijf en zzp'er maken kennis en leggen de afspraak een keer vast. De zzp'er biedt daarbij zijn eigen voorwaarden aan. Beiden tekenen een keer. Er kunnen meer afspraken naast elkaar staan, bijvoorbeeld een als bouwer en een voor projecten waar hij de leiding heeft.

**De afspraken staan los van de rol.** Een klus heeft een prijs en voorwaarden, en daarnaast een of meer rollen. Welke rol iemand op een dag heeft, verandert niets aan de prijs.

**Dan de uitvraag.** Het bedrijf stuurt een lijst met projecten, rollen en dagen. De zzp'er geeft per project aan of hij kan. Een ja geldt tot de datum bij de uitvraag, standaard vijf dagen, of korter: de zzp'er stelt zelf in hoe lang hij dagen hooguit vasthoudt, standaard veertien dagen. Het geldt tot de vroegste van de twee. Wijst het bedrijf voor die datum toe, dan staat de klus zonder tweede klik. Zien kan zonder account, antwoorden vraagt een account.

**Andere afspraken voor een klus.** Vraagt een project meer of iets anders dan normaal, dan stelt de zzp'er voor die klus andere voorwaarden voor.

Twee regels die hierbij horen:

- Kordis legt vast en bedenkt niets. Het stelt nooit een prijs of een voorwaarde voor.
- Uitvraag is het woord voor mensen. Offerteaanvraag is het woord voor leveranciers.

De uitvraag komt in het dossier. Hij laat zien dat de zzp'er zelf kiest welke opdrachten hij aanneemt.

### 4.5 Het dossier

Het hart van het product. Per boeking:

1. **De vragen over het werk, een keer per rol.** De planner beantwoordt elf vragen over hoe de klus is georganiseerd. Die gelden voor iedereen in die rol op dit project.
2. **Afronden per persoon.** De planner bevestigt dat de antwoorden van de rol ook voor deze persoon gelden, of wijkt per vraag af. Daarna beantwoordt hij de twee vragen over ondernemerschap, met de intake erbij.
3. **De uitkomst met onderbouwing.** Het product telt de gezichtspunten en toont de richting. Er is geen weging tussen gezichtspunten. Bij Twijfel kiest de planner een uitweg of legt hij vast waarom hij doorgaat.
4. **Vastleggen, dan tekenen.** De planner of eigenaar legt vast en zet zijn handtekening. Daarna tekent de zzp'er. Vastleggen komt voor het tekenen, omdat de bevestiging uit de antwoorden wordt gemaakt en die daarna niet meer mogen veranderen.
5. **De bundel.** Opdrachtbevestiging, antwoorden, intake, certificaten, de uitvraag, handtekeningen en de historie in een pdf, in de opbouw die een inspecteur uitvraagt.

Twaalf riggers kosten dus geen twaalf keer dertien vragen, maar een keer elf en daarna per persoon twee.

**Twee documenten.** De vaste afspraak wordt een keer getekend. Elke klus krijgt een korte opdrachtbevestiging die ernaar verwijst.

**De snelle route voor bekenden.** Is er een bevestigde afspraak, deelt de zzp'er zijn paspoort, is zijn intake geldig en ontbreekt er geen vereist certificaat, dan accepteert en tekent hij in een bezoek. Bij elke klus bevestigt hij dat zijn situatie niet is veranderd. De snelle route vervalt na zes maanden zonder klus bij dat bedrijf.

**Wat vastligt, verandert niet.** Een vastgelegd dossier is onwijzigbaar. Intrekken kan, wissen niet.

**Wat we verkopen is aantoonbaarheid, nooit goedkeuring.** Dat staat zo in de app, de voorwaarden en op de site.

### 4.6 Instrument, geen oordeel

Kordis is een leidraad en een vastleggingsmachine. De beoordeling blijft van de klant. Dat is een ontwerpeis en geen disclaimer.

| Oordelend, niet doen | Beschrijvend, zo doen we het |
|---|---|
| Groen: verdedigbaar | Alle gezichtspunten wijzen naar zelfstandigheid |
| Rood: dit mag niet | Drie gezichtspunten wijzen naar dienstbetrekking. Beoordeel zelf of leg voor |
| Kordis heeft beoordeeld | Beoordeeld door Pascal Bakker op 14 aug 2026 |
| Dit dossier is goedgekeurd | Dit dossier is compleet volgens de eisen van deze checklistversie |

Vier bindende regels:

1. Elke uitkomst noemt de beoordelaar en het tijdstip. Kordis staat nooit als beoordelaar in een dossier.
2. Elke uitkomst is te herleiden tot de bron: welk gezichtspunt, welk antwoord, welke versie.
3. Het product trekt nooit een conclusie over wat mag. Het toont de richting en de alternatieven.
4. Bij informatie over wetgeving of landenregels staan de bron, de versie en de datum van de laatste controle.

De drie woorden in de app: Zelfstandig, Aandachtspunten, Twijfel.

### 4.7 Ketens

Voor de praktijk waarin zzp'er A een klus aanneemt en B en C meebrengt. De nette route is makkelijk, de rotte route is zichtbaar.

- **Twee vormen, bewust gekozen.** Het bedrijf contracteert iedereen rechtstreeks, of A is opdrachtgever van B en C en maakt hun dossiers.
- **Elke schakel zijn eigen dossier en zijn eigen bevestigde afspraak.** Het eindbedrijf ziet de keten met de prijzen, en of een schakel een vastgelegd dossier heeft: ja of nee, zonder uitkomst.
- **De vraag over leiding en toezicht.** Wijst het antwoord op ter beschikking stellen, dan vraagt de app naar de registratie en toont de alternatieven.

### 4.8 Documenten en ondertekenen

Eigen documenten uploaden, zoals een veiligheidsinstructie, en laten tekenen door iedereen op het project. Wie later op het project komt, krijgt het verzoek vanzelf. De handtekening is van onszelf en kost niets per document.

### 4.9 Agenda en beschikbaarheid

De zzp'er ziet zijn eigen klussen, met een iCal-adres voor zijn eigen agenda. Het bedrijf ziet een regel per project met aantallen. Beschikbaarheid werkt met vaste regels en blokkades, en gaat op uren: de zzp'er stelt in vanaf hoeveel bezette uren op een dag hij geen andere klus meer aanneemt. In de kern telt een klus zonder tijden als een hele dag. Met de shifts van Planning wordt het precies. De planner ziet per dag of iemand beschikbaar is, nooit waarom niet en nooit de uren. Er is geen aparte agenda-tabel: beide agenda's lezen de boekingen.

### 4.10 Buitenland

Vanaf de eerste dag in de kern. Landenregels zijn records met bron, versie en controledatum. We beginnen met zes landen. Per klus toont de app wat er nodig is, wie het regelt en voor welke datum. De regels zelf staan in KORDIS-DOSSIER.

### 4.11 Berichten bij een klus

Een draad per boeking, voor de twee partijen. Berichten komen nooit in het dossier of de pdf. Bij een nieuw gesprek staat de regel dat werkinstructies in de opdracht horen en niet in berichten. Een afspraak over prijs, periode of resultaat zet de planner met een klik om naar een nieuwe uitnodiging.

In 2.2 stond dit op na de lancering. Sinds 17-12 staat niets meer op later: het is uitgewerkt in flow KE-20. Wanneer het gebouwd wordt, bepaalt het BOUWPLAN.

### 4.12 De site

**Functies is een tijdlijn met alle modules.** Besloten op 19-12. Elke module staat erop met de losse functies eronder en een stand: Beschikbaar in de pilot, Hier werken we aan, Volgende stap of Komt later. De eerste twee uitgebreide pagina's zijn Mensen en dossiers en Planning. Dit stelt het besluit van 17-12 bij voor deze ene pagina.

**De rest van de site gaat over wat er is.** Home, Prijzen en de pagina's voor doelgroepen vertellen over wat er werkt. Nergens staat een datum, en geen prijs voor wat niet te koop is. De eigen pagina van een andere module komt erbij als de bouw van die module begint.

**Er komt een blog, Backstage, op `/blog`.** Met categorieen: Handige tips, Overheid, Wetgeving, Uit de praktijk en Nieuw in Kordis. Leren is voor wat blijft, het blog voor wat een datum heeft. Drie berichten bij livegang, daarna een per maand.

**Er komt een nieuwsbrief.** Aanmelden met een e-mailadres, bevestigen via een link, afmelden met een klik. Hooguit een keer per maand. Of het versturen kan met de maildienst die we al gebruiken, zoeken we uit bij het BOUWPLAN.

**We tellen bezoek zelf, zonder cookies.** Besloten op 20-12, in plaats van Matomo Cloud. Een eigen telling in Supabase, zonder gegevens van de persoon en zonder melding voor toestemming. De app achter het inloggen telt niet mee. Pascal ziet de cijfers in ons eigen beheer (ARCHITECTUUR 3.31).

De site gaat pas live als Mensen en dossiers werkt. Alle publieke pagina's, ook de juridische, maken we eerst af.

Tijdens de besloten pilot (7.3) blijft de registratie dicht. Elke knop op de site leidt naar de aanmelding als pilot.

De site is modern, met beweging, voorbeelden en afwisseling. Elke module krijgt een eigen pagina. De teksten blijven op volle lengte.

### 4.13 Na opzeggen

Zegt een klant op, dan blijven zijn vastgelegde dossiers gratis leesbaar en te exporteren. Hij kan niets nieuws maken. Hetzelfde geldt voor een module die hij uitzet: wat hij maakte blijft bewaard en leesbaar.

Hoe lang we bewaren en wat er blijft staan als iemand zijn account verwijdert, gaat langs de jurist.

---

## 5. De modules

Er zijn zes modules. Planning hoorde hier eerst bij, en is sinds 24-12 deel van de kern (besluit 33). Een module voegt onderdelen toe aan het bestaande project en aan de bestaande navigatie. Het is nooit een tweede omgeving.

| Module | Voor wie | Wat erin zit |
|---|---|---|
| **Planning**, in de kern sinds 24-12 | wie teams plant, wie crew levert | projectdagen en budget, shifts, team samenstellen, eigen personeel, crew aanvragen en leveren, planbord, ziekmeldingen en vervanging, tegenvoorstellen, projectchat en berichten, beoordelingen, favorieten en notities |
| **Uren en facturatie** | bedrijf en zzp'er | uren per shift, akkoord, correcties, toeslagen, conceptfacturen uit de afspraken, koppeling met het boekhoudpakket, rapportages |
| **Materiaal** | wie eigen materiaal heeft | voorraad, keuringen met vervaldatum, toewijzen aan projecten, uitgifte en inname, schade, onderhoud op gebruik |
| **Evenement** | organisator | fases en zones, draaiboek, callsheets, offerteaanvragen aan leveranciers, bedrijfs-paspoort, tijdslots voor op- en afbouw, gedeeld materieel, verblijf en maaltijden |
| **Accreditatie** | organisator | soorten, zones en dagen, aantallen per partij, aanvragen van gasten, balie, scannen aan de poort, telling per zone |
| **Ticketing** | organisator | koppeling met de ticketaanbieder, kaarten inlezen, scannen bij de ingang, opkomst |
| **Verhuur en offertes** | verhuurbedrijf | assortiment met onderdelen, prijzen en buffertijd, offertes met beschikbaarheid, opties en reserveringen, akkoord van de klant per link, bijhuren bij collega's, paklijst, afleverbon, factuur, inzicht in bezetting |

Wat bij elke module vastligt:

- **Planning hoort bij de kern** (24-12). Elke geaccepteerde zzp'er krijgt vanzelf zijn dossier. Eigen personeel wordt direct ingepland, zonder uitnodiging en zonder dossier. Crew leveren hoort erbij. De planner doet alles vanuit het project: de dagen, het team, de uitvraag en het bevestigen zijn onderdelen van het project, niet losse pagina's ernaast.
- **Beoordelingen blijven**, zoals in flow PL-8. Beide kanten beoordelen het werk. De zzp'er kiest of beoordelingen op zijn paspoort staan. De uitkomst van een dossier staat er nooit bij.
- **Uren en facturatie** zijn een module. Zonder uren waar akkoord op is, bestaan er geen factuurregels.
- **Ticketing is een koppeling.** Kordis verkoopt geen kaarten en er loopt geen geld via Kordis. Een eigen kaartverkoop onderzoeken we pas als er vraag naar blijkt.
- **Een accreditatie en een kaartje zijn hetzelfde ding**: een recht op toegang tot zones op dagen, met een code. Een scanner, een poortscherm en een telling voor beide.
- **Verhuur bouwt voort op Materiaal.** Een offerte wordt bij akkoord een project, met het materiaal gereserveerd en de rollen voor de bouwers klaargezet. De klantenlijst blijft klein: naam, contact en offertes. Het wordt geen verkoopsysteem.
- **Een verhuurder is geen eigen soort account.** Het is een bedrijf dat de module aanzet.

### 5.1 Het platform

Dit zijn geen modules maar eigenschappen van de hele app: andere talen (Engels en Duits), een andere sector als nieuwe set inhoud, koppelen met eigen systemen, de eigen huisstijl, werken zonder verbinding en hulp vragen. Uitgewerkt in KORDIS-FLOWS 4.9.

De Nederlandse tekst van de checklistvragen en de opdrachtbevestiging blijft bindend, in welke taal de app ook staat.

### 5.2 Ons eigen beheer

Aanmeldingen en vragen afhandelen, meldingen dat een regel niet meer klopt, een nieuwe versie uitbrengen en de lijst met soorten certificaten bijhouden. Meekijken in gegevens van een klant kan alleen met zijn toestemming en wordt vastgelegd.

---

## 6. Wat het kost

**De kern kost een bedrag per maand naar hoeveel mensen er op een shift staan, in drie treden. Elke module 25 euro.** Sinds 30-12 (besluit 38). Daarvoor 49,50 euro voor ieder bedrijf, en voor 24-12 39,50 euro.

| Wat | Prijs per maand, zonder btw | Wie |
|---|---|---|
| Kern, Klein: tot 10 mensen op een shift in een maand | 29 euro | bedrijf |
| Kern, Midden: tot 50 mensen | 79 euro | bedrijf |
| Kern, Groot: meer dan 50 mensen | 149 euro | bedrijf |
| Elke module | 25 euro | bedrijf |
| Zzp'er die zelf mensen inhuurt | dezelfde treden, naar zijn eigen mensen op een shift | zzp'er |
| Zzp'er | gratis, altijd, ook facturen bevestigen | |
| Jaarplan | een trede voor een jaar, twaalf maanden voor de prijs van tien. Een maand boven de trede kost alleen het verschil | bedrijf |
| Besloten pilot | gratis, zes maanden vanaf april 2027 | uitgenodigde bedrijven |

Er is geen plafond meer. Voorbeelden:

| Samenstelling | Per maand |
|---|---|
| De kern, Midden | 79 euro |
| De kern Midden en Uren | 104 euro |
| De kern Klein, Materiaal en Verhuur | 79 euro |
| De kern Groot en alle zes modules | 299 euro |

**Wat vervalt.** Het plafond van 99 euro, en het aparte tarief van 25 euro voor crew-leveranciers.

**Waarom geen plafond.** Met vier modules gaf een plafond van 99 euro een korting op de laatste. Met zeven modules zou het vier modules gratis maken, waaronder Verhuur en Accreditatie, waar elders losse pakketten voor bestaan. Wie alles gebruikt, vervangt meer en betaalt meer.

**Waar we op moeten letten.** In 2.2 stond dat een plafond de rekening voorspelbaar houdt en dat eenvoud het argument is waarmee we binnenkomen. Zonder plafond moet de app dat zelf doen: bij het aanzetten van een module staat altijd het nieuwe maandbedrag erbij, voor de klik.

**Waarom de zzp'er niets betaalt.** Elke euro aan de kant van de zzp'er is wrijving op de manier waarop het netwerk groeit. Het bedrijf koopt het en het bedrijf betaalt het.

### 6.1 De grens: wat we nooit doen

Nooit een prijs of voorwaarde voorstellen tussen partijen, betalingen tussen partijen afhandelen, een bedrag per gewerkt uur of per kaart rekenen, of mensen toewijzen. Wij zijn software. Partijen contracteren rechtstreeks.

Een factuur maken uit de uren mag, als alle drie de voorwaarden gelden:

1. Het bedrag komt alleen uit de afspraken die partijen zelf hebben vastgelegd en de uren of dagen waar het bedrijf akkoord op gaf.
2. De zzp'er bevestigt elke factuur voor hij verstuurd wordt.
3. Er loopt geen geld via Kordis.

Hetzelfde geldt bij Verhuur: de prijzen zijn van de verhuurder zelf.

**Wat we niet bouwen:** een boekhoudpakket, een kaartverkoop en een verkoopsysteem. We leveren de factuurregels en zetten ze door naar het pakket dat de klant al gebruikt.

---

## 7. De volgorde van werken

### 7.1 Eerst het plan, dan bouwen

De volgorde is: flows, pagina's, componenten, bouwen. Niets staat op later: alles wordt uitgewerkt, ook de modules. De volgorde van bouwen blijft: eerst Mensen en dossiers.

| Stap | Wat | Stand |
|---|---|---|
| 1 | KORDIS-FLOWS en KORDIS-PAGINALIJST | 0.12, bijgewerkt op 19-12 |
| 2 | Dit document bijwerken | 3.2, bijgewerkt op 19-12 |
| 3 | KORDIS-DOSSIER en daarna KORDIS-DATABASE bijwerken | gedaan: DOSSIER 0.4 en DATABASE 2.1 |
| 4 | De paginadocumenten, eerst de site en de kern | gedaan voor de site en de kern, als concept |
| 5 | KORDIS-COMPONENTS, KORDIS-BOUWPLAN en KORDIS-TEKSTEN opnieuw | te doen, voor 1 januari |
| 6 | Verder bouwen, te beginnen met de publieke pagina's | te doen |

### 7.2 De roadmap

Het doel is in april 2027 te beginnen met een besloten pilot van de kern. Vanaf oktober 2027 wordt Kordis betaald en gaat de registratie open.

| Fase | Wat | Klaar wanneer |
|---|---|---|
| Voorbereiding | stap 3 tot en met 5 hierboven | de documenten spreken elkaar niet meer tegen |
| Voorfase V | de publieke site. V.1 tot en met V.4 staan. Daarna alle pagina's, ook de juridische | de site is af en staat klaar |
| M0 | repo, database, inloggen, pilotbedrijven uitnodigen | een uitgenodigd bedrijf komt in de app |
| M1 | werk-paspoort, intake, certificaten, eigen voorwaarden | een compleet paspoort |
| M2 | project, rollen, kennismaken en afspraken, uitvraag, inhuren, dossier, ondertekenen, export, ketens, documenten, buitenland | de hoofdflow werkt, ook met een klus in het buitenland |
| M3 | agenda, beschikbaarheid, netwerk, meldingen | een klus staat in beide agenda's |
| MP | Planning in de kern: projectdagen en shifts, team samenstellen, de uitvraag in het project, planbord, eigen personeel, vervanging, chat en berichten, beoordelen, crew leveren, de eigen agenda twee kanten op | een planner plant een project van dagen tot bevestigde planning, zonder het project te verlaten |
| M4 | afwerken, Leren, de site live, de teksten voor de pilot | **start van de besloten pilot, april 2027** |
| Pilot | zes maanden met uitgenodigde bedrijven: gebruiken, luisteren, verbeteren | we weten wat werkt en wie wil betalen |
| Betalen | Stripe, abonnement, algemene voorwaarden, consult met de jurist | **betaald en open registratie, oktober 2027** |
| M5 | verkopen en bijsturen | het go-signaal voor de eerste module |
| M6 en verder | de modules, in de volgorde van de vraag | |

**Of april haalbaar is.** In 2.2 was de kern geschat op ongeveer elf weken bouwen. De kern is sindsdien groter geworden: rollen, afspraken, kennismaken en de uitvraag zijn erbij gekomen. Onze schatting voor de site en de kern samen is 500 tot 650 uur.

In januari en februari 2027 is er volledig tijd om te bouwen. Bij zes dagen per week en twaalf uur per dag is dat ongeveer 600 uur. Het bouwen past dus in die twee maanden, als de voorbereiding voor 1 januari klaar is. Maart en april zijn voor testen, herstellen, de teksten voor de pilot en de start van de pilot. Betalen bouwen we pas aan het einde van de pilot, wat lucht geeft in februari.

| Wanneer | Wat |
|---|---|
| tot 1 januari | de voorbereiding: DOSSIER, DATABASE, de paginadocumenten van de site en de kern, COMPONENTS, BOUWPLAN, TEKSTEN |
| week 1 | de publieke pagina's afmaken |
| week 2 | M0 |
| week 3 | M1 |
| week 4 tot en met 7 | M2 |
| week 8 | M3 |
| laatste dagen van februari | uitloop |
| maart en april | M4, herstellen, de teksten voor de pilot, start van de pilot |

De echte schatting per stap maken we in het BOUWPLAN, als de paginadocumenten er zijn. Blijkt het dan niet te passen, dan zeggen we dat en schuift de datum. De inhoud van de kern wordt er niet kleiner van.

Wat niet met uren op te lossen is en dus nu al moet beginnen: de aanvraag van de KVK-koppeling, de landenregels voor de zes landen en de gesprekken met bedrijven die we voor de pilot willen uitnodigen.

**Wat voor de start van de pilot moet gebeuren, naast het bouwen:**

- vijf tot tien bedrijven die toezeggen mee te doen
- de privacyverklaring, de verwerkersovereenkomst, de pilotafspraak en het Impressum (7.3)
- de landenregels voor de zes landen, voor M2

**Wat voor de eerste betalende klant moet gebeuren:** de algemene voorwaarden, het consult met de jurist, betalen via Stripe, en het besluit over verzekering of rechtsvorm (7.4).

**Het go-signaal voor de eerste module** blijft ongeveer 50 klanten of 5.000 euro per maand op de kern. Dat gold eerst voor Planning; Planning hoort sinds 24-12 bij de kern en komt voor de pilot. De volgorde van de modules volgt de vraag van klanten.

**Of de pilot in april blijft.** Met Planning erbij is de kern groter. Of april past, zeggen we als de paginadocumenten van Planning er zijn. Past het niet, dan schuift de datum, zoals hierboven staat.

### 7.3 De besloten pilot

De eerste zes maanden werken we alleen met bedrijven die we zelf uitnodigen. Het doel is zien hoe zij Kordis ervaren en welke verbeteringen zij nodig vinden, voordat iemand ervoor betaalt.

| | |
|---|---|
| Wanneer | april tot oktober 2027, over het seizoen heen |
| Wie | vijf tot tien uitgenodigde bedrijven, met de zzp'ers die zij inhuren |
| Wat het kost | niets |
| Wat we vragen | echt gebruik op echte klussen, en terugkoppeling |
| Daarna | betaald, voor de prijzen uit hoofdstuk 6 |
| Het einde | op 1 oktober 2027 loopt het recht van een pilotbedrijf af. Lezen en exporteren blijft. Er is geen stilzwijgende overgang naar betalen, en wij nemen ruim daarvoor contact op |
| Hoe je binnenkomt | met een uitnodiging van ons. Er is geen pilotcode: de uitnodiging is de code. Een pilotbedrijf bevestigt wel zijn e-mailadres |
| Meekijken | alleen met toestemming, per keer en voor hooguit een week. Wat wij openen wordt vastgelegd en is voor het bedrijf te zien |

Drie afspraken met onszelf:

1. **De einddatum en de prijs staan in de uitnodiging.** Een pilotbedrijf weet vooraf dat het na zes maanden betaald wordt en wat het kost. Gratis gebruik laat zien of het werkt, niet of iemand ervoor wil betalen. Dat laatste moeten we voor oktober weten.
2. **Zes maanden en niet langer.** Een jaar zonder inkomsten en zonder antwoord op de betaalvraag is te lang.
3. **We zeggen erbij wie er achter Kordis zit.** Wij werken zelf als zzp'er in dezelfde sector. Pilotbedrijven horen bij de uitnodiging dat wij de inhoud van hun dossiers niet zien en dat meekijken alleen met hun toestemming kan (5.2).

Wat er ook zonder betaling moet zijn, voor het eerste pilotbedrijf:

- **Een privacyverklaring en een verwerkersovereenkomst.** Pilotbedrijven zetten echte gegevens van zzp'ers in Kordis. Dat kan met een bestaand model.
- **Een pilotafspraak van een pagina.** Het is een testversie, de beoordeling blijft van het bedrijf, wij geven geen garantie.
- **Het Impressum**, zodra de site openbaar is.

Wat kan wachten tot de eerste betalende klant: de algemene voorwaarden, het consult met de jurist en betalen via Stripe.

Wij zijn geen jurist. De drie teksten hierboven gaan bij het consult alsnog mee ter controle.

### 7.4 Onder welk bedrijf

Kordis loopt voorlopig via de eenmanszaak Meers EventSupport, met Kordis als extra handelsnaam en extra activiteit bij KVK. Een eigen bedrijf komt er als er echte groei is.

Waar we rekening mee houden:

- **Aansprakelijkheid.** Bij een eenmanszaak staat de eigenaar met zijn privevermogen in voor wat Kordis doet. Tijdens de gratis pilot is dat risico klein. Voor de eerste betalende klant besluiten we over een verzekering of een andere rechtsvorm.
- **Alle teksten noemen de eenmanszaak**: Meers EventSupport, handelend onder de naam Kordis.
- **Belasting.** Software verkopen is een ander soort activiteit dan werk op locatie, en de eigenaar woont in Duitsland. Wat dat betekent, vragen we de boekhouder voor de eerste factuur.

Zo houden we de overstap naar een eigen bedrijf eenvoudig:

1. In de pilotafspraak, de voorwaarden en de verwerkersovereenkomst staat dat we de overeenkomst mogen overdragen aan een opvolgend bedrijf.
2. Kordis staat apart in de boekhouding, met eigen kostenposten en bij voorkeur een eigen rekening. Bij die posten horen de database, de maildienst, het domein en de host.
3. Domein, Supabase, GitHub, e-mail en later Stripe staan op een eigen Kordis-adres.

---

## 8. De principes

1. Een codebase, een schema, een uitrol. Een module is een recht dat aan of uit staat, geen aparte app.
2. Elke boeking van een zzp'er krijgt een dossier. Kennismaken zonder klus heeft geen dossier, en eigen personeel ook niet.
3. Alles wat beoordeelt is versie-vast, en dossiers verwijzen naar hun versie.
4. Aantoonbaarheid verkopen, nooit goedkeuring. De beoordelaar is altijd een mens met een naam, nooit Kordis.
5. Openheid in ketens: elke schakel zijn eigen dossier en zijn eigen bevestigde afspraak.
6. Nooit een prijs of voorwaarde voorstellen, betalen of toewijzen tussen partijen. Kordis legt vast en bedenkt niets.
7. De kant van de zzp'er blijft gratis en wordt steeds een beetje beter.
8. Gegevens boven documenten: antwoorden zijn records, een pdf is uitvoer.
9. Alles uitwerken, een voor een bouwen. Het plan beschrijft de hele app. Code van een volgende module schrijven we pas na het go-signaal van de huidige. De kern bouwen we wel zo dat de modules er later op passen. Planning is sinds 24-12 geen module meer maar deel van de kern.
10. Uitkomsten van een dossier zijn alleen van de partijen in die keten. Nooit een label op iemands profiel. Uitzondering: een ontbrekend vereist certificaat is zichtbaar voor de eindopdrachtgever.
11. Bij Twijfel toont het product altijd de nette uitwegen.
12. De prijs blijft een zin: 49,50 euro voor de kern, met Planning, en 25 euro per module. Alleen het jaarplan als korting, en de gratis pilot voor wie wij uitnodigen. Wat te klein is om 25 euro waard te zijn, wordt geen module maar hoort ergens bij.
13. Project is de container, boeking is het atoom. Geen oordeel over een heel project.
14. Dit document is de bron voor strategie. KORDIS-FLOWS is de bron voor hoe gebruikers lopen.
15. Niemand ziet meer dan zijn rol in die ene boeking vraagt. Binnen een bedrijf lezen alleen de eigenaar, de planner en de projectleider van dat project de boekingen, afspraken en dossiers. Een paspoort blijft dicht tot de zzp'er het deelt of een klus accepteert. Er is geen zoekfunctie over alle gebruikers.
16. Het werk van de planner is zo eenvoudig mogelijk en nooit verwarrend. Een status en een knop per persoon.
17. Een gegeven wordt een keer ingevoerd. Niemand typt een naam twee keer.
18. Wie geen werkrelatie heeft, krijgt geen account. Van gasten, bezoekers en klanten van een verhuurder leggen we zo weinig mogelijk vast.
19. De site belooft niets. De tijdlijn op Functies laat zien wat er is en wat eraan komt, met een stand en zonder datum. De rest van de site gaat over wat er is.

---

## 9. De docset

| Document | Wat erin staat | Stand |
|---|---|---|
| **KORDIS-MASTERPLAN** | strategie, doelgroepen, prijzen, roadmap, principes | 3.2 concept |
| **KORDIS-STAND** | waar we staan, voor een volgend gesprek | bijgewerkt op 19-12 |
| **KORDIS-FLOWS** | 91 flows en de open keuzes | 0.12 concept |
| **KORDIS-PAGINALIJST** | 145 pagina's en 20 tabs | 0.12 concept |
| **Paginadocumenten** | per pagina: wat erop staat, de functie, wat verder belangrijk is | concept voor de site en de kern, in `paginas/` |
| **KORDIS-DOSSIER** | vragen, regels voor de uitkomst, soorten certificaten, voorbeeldrollen, landenregels | 0.4, goed bevonden op 19-12 |
| **KORDIS-DATABASE** | schema, rechten, functies | 2.1 concept, uitgevoerd en getest |
| **KORDIS-DESIGN** | tokens, primitives, navigatie, schrijfregels | blijft, de navigatie nalopen |
| **KORDIS-COMPONENTS** | componenten met props | opnieuw, na de paginadocumenten |
| **KORDIS-BOUWPLAN** | fases met klaar-wanneer | opnieuw, als laatste |
| **KORDIS-TEKSTEN** | de teksten van de site | opnieuw |

Vervalt: KORDIS-PAGES, vervangen door de paginalijst en de paginadocumenten.

Onderzoek dat geldig blijft: DBA-BRONNENLIJST, PLANVENT-POSITIONERING-V1, PLANVENT-MARKTVALIDATIE-V1, INHUURDOSSIER-POTENTIE-V1 en KORDIS-POTENTIE. Die gaan over de kern en de planning, niet over de drie nieuwe modules.

Archief: PLANVENT-ARCHITECTUUR-ADVIES-V1, PLANVENT-CORE-V2, PLANVENT-CORE-V3, MASTERPLAN-V1 en de dubbele TEKSTEN.

---

## 10. Besluiten

**Gesloten voor 17-12 en ongewijzigd:** de naam Kordis, project tegenover boeking, een factuur uit de uren mag en boekhouden niet, zichtbaarheid van een ontbrekend certificaat in ketens, geen betaalde laag voor zzp'ers, toegang volgt de boeking, buitenland volledig in M2, fonts in eigen beheer, geen serif voor koppen.

**Besloten op 17-12:**

1. De visie is de one stop shop voor evenementen, met zeven modules.
2. Niets staat op later. Alles wordt uitgewerkt.
3. De site vertelt alleen over wat er is of waar we aan bouwen.
4. Ticketing is een koppeling.
5. Twee startpunten, zzp'er en bedrijf. Het tarief voor crew-leveranciers vervalt.
6. Rollen zijn van het bedrijf. Wij onderhouden alleen de soorten certificaten.
7. Afspraken staan los van de rol.
8. Het begint met kennismaken. De vaste afspraak wordt een keer getekend.
9. De hoofdflow: eerst het project met de rollen, dan de mensen. Vastleggen komt voor het tekenen.
10. Uitvraag voor mensen, offerteaanvraag voor leveranciers.
11. Geen plafond. De kern kost 39,50 euro en elke module 25 euro. Bijgesteld op 24-12: de kern kost 49,50 euro, met Planning (34).
12. Na opzeggen blijven dossiers gratis leesbaar en te exporteren.
13. De kern lanceert in het voorjaar van 2027.
14. Beoordelingen blijven in Planning, zoals in flow PL-8. Planning hoort sinds 24-12 bij de kern (33).

Punt 11 tot en met 14 sluiten open keuze 3, 11, 12 en 13 uit KORDIS-FLOWS hoofdstuk 7.

**Besloten op 19-12:**

15. Januari en februari 2027 zijn de bouwmaanden, met volledige tijd.
16. Kordis begint met een besloten pilot van zes maanden, april tot oktober 2027, met vijf tot tien uitgenodigde bedrijven die niet betalen.
17. Betalen, open registratie en het consult met de jurist volgen in oktober 2027.
18. Kordis loopt voorlopig via Meers EventSupport. Een eigen bedrijf komt er bij echte groei.
19. KORDIS-DOSSIER is goed bevonden, met de soorten certificaten, de voorbeeldrollen, vraag 7, 8 en 9 altijd open bij het afronden, en de uitvragen bij vraag 13.
20. Er komt een blog, Backstage, met een nieuwsbrief.
21. Functies wordt een tijdlijn met alle modules. Dit stelt besluit 3 bij.
22. De pagina voor wie zelf inhuurt heet Met een eigen ploeg.
23. We tellen bezoek zelf, zonder cookies (20-12, was: Matomo Cloud).
24. Het land van vestiging bepaalt welk registratienummer we vragen.
25. Eerst een account, dan handelen. Afwijzen en tekenen kunnen zonder.
26. De pilotcode vervalt. De uitnodiging is de code.
27. Een toeslag is een percentage of een vast bedrag. Een zzp'er kan meer sets voorwaarden hebben.
28. Beschikbaarheid gaat op uren. De zzp'er bepaalt hoe lang hij dagen vasthoudt.
29. Geen knop Alles bevestigen bij het afronden. Vervangen op 25-12: Ik heb alles gelezen per persoon en voor meer mensen van een rol, vraag 12 en 13 en de uitkomst per persoon (DOSSIER 3.4, ARCHITECTUUR 3.105).
30. De snelle route vervalt na zes maanden zonder klus. Dit sluit open keuze 7 uit KORDIS-FLOWS.
31. Geen starttarief bij het inhuren.
32. Op 1 oktober 2027 loopt het recht van een pilotbedrijf af.

**Besloten op 24-12:**

33. Planning hoort bij de kern, helemaal: projectdagen en shifts, team samenstellen, planbord, eigen personeel, vervanging, chat en berichten, beoordelen, crew leveren en de eigen agenda twee kanten op. We bouwen het voor de pilot, in een eigen fase na M3.
34. De kern kost 49,50 euro per maand, zonder btw. Het jaarplan blijft twaalf maanden voor de prijs van tien.
35. De planner doet alles vanuit het project, in een makkelijke flow zonder veel losse pagina's. De uitvraag hoort bij het project.
36. Bij de eigen agenda twee kanten op kiest de gebruiker welke van zijn agenda's meetellen.
37. Google en Outlook koppel je, twee kanten op: wat in je gekozen agenda's staat maakt je bezet, en een geaccepteerde klus komt in je agenda. iCloud gaat via een adres (28-12, vervangt de keuze van 24-12 dat er geen koppeling komt).

**Besloten op 30-12:**

38. De kern kost een bedrag per maand naar hoeveel mensen er in die maand op een shift staan, in drie treden: tot 10 mensen 29 euro, tot 50 mensen 79 euro, daarboven 149 euro, zonder btw. Mee telt iedereen met een shift: zzp'ers, crew via een leverancier en eigen personeel. Wie alleen is uitgevraagd en collega's die plannen tellen niet. Een zzp'er die zelf inhuurt of crew levert betaalt vanaf het begin dezelfde treden, naar zijn eigen mensen; de tien gratis dossiers vervallen. Het jaarplan is een trede voor een jaar, twaalf maanden voor de prijs van tien; een maand boven de trede kost alleen het verschil. Zzp'ers en crewleden blijven gratis, en er komen geen kosten per dossier, per project of per collega. De bedragen worden na de pilot bijgesteld op wat de pilotbedrijven zeggen. Dit vervangt besluit 34 en de tien gratis dossiers.

De volledige lijst van 19-12, met 56 punten, staat in `paginas/01-open-punten.md` hoofdstuk 5.

---

## 11. Wat nog open staat

### 11.1 Bevestigd op 17-12, en een open vraag

Bevestigd:

1. **Crew leveren hoort bij de module Planning.** Een crew-leverancier betaalt dus de kern en Planning, samen 64,50 euro. Onder 2.2 was dat 25 euro. Bijgesteld op 24-12: Planning en crew leveren horen bij de kern, dus 49,50 euro.
2. **Ticketing kost 25 euro, net als elke module.** Geen bedrag per kaart, want dat botst met 6.1.
3. **De aparte navigatie voor crew-leveranciers vervalt** (3.3).

Nog open:

- **Modules die op een andere bouwen.** Verhuur gebruikt de voorraad van Materiaal. Accreditatie en Ticketing gebruiken de dagen en zones van Evenement. Moet iemand voor Verhuur ook Materiaal nemen, en voor Accreditatie of Ticketing ook Evenement? Zonder plafond scheelt dat 25 euro per keer.

### 11.2 Open keuzes uit KORDIS-FLOWS

| Punt | Vraag |
|---|---|
| 4 | Mag een organisator instellen dat een accreditatie pas geldig is als de vereiste certificaten in orde zijn? |
| 5 | Mogen aankomsttijden aan de poort als voorstel voor de uren dienen? |

| 8 | Met welke ticketaanbieders werken jullie klanten, en wat laten die toe? |
| 14 | De windwaarschuwing en aansprakelijkheid |
| 15 | Ons eigen beheer: klopt de eerste opzet? |
| 18 | Meer rollen in een dossier |

### 11.3 Voor de jurist

- de algemene voorwaarden en de zin dat de beoordeling van de klant blijft
- de verwerkersovereenkomst
- of de woorden in de app uit 4.6 standhouden
- antwoorden per rol overnemen voor een persoon
- de vaste afspraak een keer tekenen, zonder de indruk van een vast dienstverband
- meer rollen in een dossier
- de grens van het rechtsvermoeden bij een dagprijs
- de windwaarschuwing
- hoe lang we bewaren na opzeggen, en wat er blijft staan als iemand zijn account verwijdert
- welk kader geldt als een van beide partijen een Belgische of Duitse onderneming is
- of bevestigen per gezichtspunt bij het afronden verantwoord is
- tellen zonder cookies en zonder toestemmingsmelding

De volledige lijst voor de jurist, elf punten, staat in `paginas/01-open-punten.md` hoofdstuk 2.

De getrapte aanpak uit 2.2 blijft: eerst de brancheroute, bestaande modellen als basis, een consult voor de eerste betalende klant, en een volledige toets bij ongeveer 50 klanten. Door de besloten pilot valt het consult in de zomer van 2027. De privacyverklaring, de verwerkersovereenkomst en de pilotafspraak zijn er al voor de pilot en gaan dan mee ter controle.

### 11.4 Nog niet onderzocht

- de markt voor accreditatie, ticketkoppelingen en verhuur, en wat vergelijkbare pakketten kosten
- of 25 euro per module daar een passende prijs is
- de prijs van het platform: talen, sectoren, koppelingen en huisstijl
- de juridische feiten in KORDIS-DOSSIER, die bij het bijwerken opnieuw langs de bronnen gaan

De flows van de modules zijn getekend vanuit hoe het werk loopt. Jullie leggen ze nog naast de praktijk, te beginnen met 4.1 en 4.8.
