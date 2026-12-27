# J8 Berichten

| | |
|---|---|
| Route | `/berichten`, een gesprek op `/berichten/:soort/:id`, met als soort `project`, `klus`, `persoon` of `bedrijf`. Het `:id` is bij `project` het id van het project, bij `klus` het id van de klus (`bookings`), bij `persoon` en `bedrijf` het id van het gesprek (`conversations`). Een persoon is iemand uit het netwerk of een collega. Deze adressen gaan in mails en veranderen niet meer |
| Voor wie | iedereen met een account: het bedrijf, de zzp'er, de medewerker, de crew-leverancier |
| Fase | MP, Planning in de kern. Nieuw |
| Flows | PL-7, KE-20 |

## 1. Functie

Alle gesprekken bij elkaar, zodat niemand hoeft te zoeken waar een vraag stond. Er zijn vier soorten:

| Soort | Wie | Waar het ook staat |
|---|---|---|
| De chat van een project | iedereen op het project (J4) | de tab Chat naast de stappen van het project, voor het bedrijf |
| Berichten bij een klus | het bedrijf en de zzp'er van die klus (KE-20), zoals ze nu al bestaan | het paneel van de persoon in Inplannen (J2), Rond maken (E4.1) en Klusdetail (F4) |
| Een gesprek met een persoon | het bedrijf en iemand uit zijn netwerk, of twee collega's van hetzelfde bedrijf | alleen hier. Je begint het bij de persoon (E12, F9, J6) of met Nieuw bericht |
| Een gesprek tussen twee bedrijven | een bedrijf en zijn crew-leverancier, met een relatie in J10 | alleen hier. Je begint het bij een aanvraag (J12) of met Nieuw bericht |

Niets hiervan komt in een dossier.

## 2. Hoe je hier komt en waar je heen gaat

Uit het menu: Berichten, voor iedereen, voor Te ondertekenen. Het getal zegt hoeveel gesprekken iets ongelezen hebben. Van een melding of een mail over een bericht. Met Bericht sturen bij een persoon in het netwerk (E12), een opdrachtgever (F9) of een medewerker (J6). Vanuit een gesprek naar de plek waar het bij hoort: het project, de klus of de persoon.

## 3. Wat erop staat

1. **Kop** met de knop Nieuw bericht, rechtsboven. Op een telefoon staat hij in de balk onderaan, behalve als er een gesprek open is: dan zou de balk over het veld vallen.
2. **Filters:** Alles, Projecten, Klussen, Personen, Bedrijven, en Ongelezen. Zoeken op naam of project. In de kop van de lijst staat Gesprekken met het aantal, en rechts een keuze welke gesprekken je ziet, zoals Wat op je wacht op het Startpunt. Zoeken staat in een eigen rij eronder.
3. **De gesprekken**, het gesprek met het laatste bericht bovenaan. Per gesprek: de naam (het project; bij een klus het project en de ander; bij een persoon de ander), de eerste regel van het laatste bericht, wanneer, en hoeveel ongelezen.
4. **Het open gesprek**, naast de lijst. Een kop met de naam en de link naar de plek. De berichten met de naam uit de kaart en de tijd. Bij een gesprek met een zzp'er de regel over werkinstructies. Het veld, onderaan.

De lijst en het gesprek staan samen in een kaart, met een lijn ertussen. De kop van de lijst en de kop van het gesprek zijn even hoog, zodat hun lijnen doorlopen. Is er geen gesprek gekozen, dan staat rechts in het midden Kies een gesprek uit de lijst. Het veld is de voet van het gesprek, onder een lijn, met Bericht versturen rechts. Zijn er nog geen gesprekken, dan is de kaart een enkele lege staat.

Naast elkaar staan de lijst en het gesprek pas vanaf 1024 pixels. Op een smaller scherm, een telefoon of een tablet met het menu open, is er naast de lijst te weinig ruimte voor de tekst van het gesprek. Dan staat in de kaart eerst de lijst, en het gesprek als eigen scherm in de plaats van de lijst, met boven het gesprek Alle gesprekken, terug naar de lijst. Op een tablet blijft Nieuw bericht rechtsboven in de kop.

De ander is bij een gesprek met iemand uit het netwerk voor het bedrijf de persoon, en voor de zzp'er het bedrijf.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Een bericht sturen | in het open gesprek. Bij een klus via `post-booking-message`, zoals nu. Alleen tekst, tot 4000 tekens |
| Nieuw bericht | kies met wie, uit de tabel hieronder. Is er al een gesprek met die persoon, dan opent dat. Een project of een klus kies je hier niet: die gesprekken bestaan al |
| Stil zetten | per gesprek, voor jezelf. Geen meldingen meer en het getal telt het niet mee |
| Naar de plek | de chat of Inplannen van het project voor wie het project mag openen, de klus (J2 of F4), de persoon (E12, F9, J6) |

| Jij bent | Je begint een gesprek met |
|---|---|
| Eigenaar of planner | iemand met een actieve relatie in het netwerk (E10), een crew-leverancier of een bedrijf waaraan hij crew levert (J10), of een collega |
| Projectleider of medewerker | een collega |
| Zzp'er | een opdrachtgever met een actieve relatie (F9). Huurt hij zelf in, dan ook iemand uit zijn eigen netwerk |
| Crewlid van een leverancier | een collega bij zijn leverancier |

Een bericht is niet te wijzigen en niet te verwijderen, bij alle soorten (DATABASE 9.2).

## 5. Standen

- **Nog geen gesprekken.** De uitleg: hier komen de chats van je projecten, de berichten bij je klussen en je gesprekken met mensen.
- **Een gesprek dat dicht is.** Het project is gearchiveerd, de relatie is beeindigd (ook die met een crew-leverancier) of de collega heeft geen toegang meer. Het blijft leesbaar voor wie er nog bij hoort, met een regel waarom er niet meer geschreven kan worden.
- **Van een project af.** De chat van dat project staat niet meer in de lijst (J4 5).
- **Een geannuleerde of afgewezen klus.** De berichten blijven leesbaar, zoals op F4.
- **Werken voor twee ondernemingen.** De gesprekken van de onderneming waarvoor je nu werkt. Het getal in het menu zegt of er in de andere ook iets is, zoals bij Meldingen (G3).
- **Een nieuw bericht terwijl je kijkt** staat er meteen, zonder verversen.
- **Na opzeggen.** Lezen en schrijven kan, zoals nu bij een klus: een bericht maakt niets nieuws (E00 2).
- **Laden, mislukt** volgens de leeswijzer. Bij mislukt blijft wat je typte staan.

## 6. Gegevens

Bestaand: `booking_messages` met `booking_messages_for` en `post-booking-message` (DATABASE 9.2, ARCHITECTUUR 3.69). Die blijven zoals ze zijn.

Nieuw in stap P.4, de namen zijn een voorstel: dezelfde `conversations`, `conversation_messages` en `conversation_reads` als de chat (J4), met de soorten `project`, `connection` (het bedrijf en iemand uit zijn netwerk), `colleague` (twee leden van hetzelfde bedrijf) en `supplier` (twee bedrijven met een relatie in `supplier_connections`, J10). Een gesprek met iemand uit het netwerk hangt aan het bedrijf, de onderneming en de persoon, niet aan een rij in `connections`: begint de relatie opnieuw, dan is het hetzelfde gesprek. Een actieve relatie is alleen nodig om te beginnen en te schrijven. `conversation_reads` houdt ook bij tot waar iemand de berichten bij een klus las. Een functie `my_conversations(p_org)` geeft alle soorten bij elkaar, met het laatste bericht en het aantal ongelezen, onder de rechten van de gebruiker. Een gesprek begint via `start-conversation`, die controleert of er een actieve relatie is of dat beiden lid zijn van het bedrijf. Een bericht gaat via `post-conversation-message`. Rechtstreeks schrijven kan niet.

## 7. Wie wat mag

- **Je ziet alleen gesprekken waar je bij hoort.** De chat van een project volgens J4 7, de berichten bij een klus zoals nu.
- **Een gesprek met iemand uit het netwerk** is met het bedrijf, niet met een planner. Aan de kant van het bedrijf lezen en schrijven de eigenaar en de planners, zoals het bedrijf ook meeleest bij een klus. Gaat een planner weg, dan blijft het gesprek. De projectleider niet: hij praat via de chat van zijn project en de berichten bij een klus.
- **Een gesprek tussen twee bedrijven** is van die twee bedrijven. Aan beide kanten lezen en schrijven de eigenaar en de planners.
- **Een gesprek tussen collega's** is van die twee. Ook de eigenaar leest het niet.
- **Kordis leest niets mee**, tenzij iemand toestemming geeft om mee te kijken (B2).

## 8. Wat verder belangrijk is

- **Geen berichten tussen willekeurige mensen** (DATABASE 9.2). Een gesprek kan alleen met iemand met wie je een actieve relatie hebt, of met een collega. Er is geen zoeken naar mensen buiten je netwerk.
- **Geen werkinstructies aan zzp'ers.** Bij het begin van elk gesprek met een zzp'er staat de regel uit KE-20: werkinstructies horen in de opdracht, niet in berichten.
- **Een afspraak hoort niet in een bericht.** Bij een klus zet de planner een afspraak over prijs, periode of resultaat om naar een nieuwe uitnodiging (KE-20, KE-15). Met iemand uit het netwerk wordt het een vaste afspraak (E12).
- **Niets komt in een dossier.** Niet in de momentopname, niet in de export, ook niet als een gesprek over een klus gaat.
- **Meldingen.** Een bericht bij een klus geeft de ander een melding (G3), zoals nu. Een bericht in een gesprek met een persoon of tussen twee bedrijven geeft alleen de andere kant een melding, niet de collega's van wie schreef. Een mail hooguit een per uur per gesprek, geteld vanaf de laatste mail die verstuurd is. De chat van een project bundelt: hooguit een melding per uur per chat (J4). De mail zegt nooit wat er staat. Voor de mail komt in H5 een groep Berichten; de berichten bij een klus blijven bij de groep Klus.
- **De privacyverklaring** krijgt een nieuwe versie als dit gebouwd wordt: berichten tussen collega's en met iemand uit het netwerk, naast die bij een klus (B2).

## Klaar wanneer

Een planner, een zzp'er en een medewerker vinden elk op een plek alle gesprekken die voor hen lopen, zien wat ongelezen is, en komen vanuit een gesprek met een klik bij het project, de klus of de persoon.

**Gebouwd in P.14 (26-12).** De vier soorten: `project` (`/berichten/project/:id`, het id van het project), `klus` (het id van de klus, met `booking_messages` zoals ze waren), `persoon` (een gesprek met iemand uit het netwerk of een collega) en `bedrijf` (het gesprek tussen een bedrijf en zijn crew-leverancier), beide met het id van het gesprek. Nieuw bericht leest `conversation_contacts`. Een melding bij een persoon of een bedrijf gaat alleen naar de andere kant; een mail hooguit een per uur per gesprek, geteld vanaf de laatste mail die verstuurd is. Een nieuw bericht komt erbij via Realtime op `conversation_messages` (ARCHITECTUUR 3.91). De projectleider begint alleen een gesprek met een collega. De keuzes staan in ARCHITECTUUR 3.110, de functies in DATABASE 15.5.
