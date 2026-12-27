# Ontwerp: een uitvraag waar je aan blijft werken, en Inplannen als kiezen uit wie kan

27-12-2026. Ontwerp voor akkoord door Pascal. Nog niets gebouwd. Het bouwt voort op `2026-12-27-uitvragen-design.md` (U.1 tot en met U.7) en verandert daarvan wat hieronder staat. Waar dit document iets anders zegt, geldt dit document.

## Waarom

Pascal op brug winter wonderland, na U.7: "bij uitvragen kan ik niks meer nadat ik een uitvraag heb gedaan" en "bij inplannen zelf ook daar kan ik niks, het staat allemaal onoverzichtelijk".

Wat er nu misgaat:

- Een plek telt als gevraagd zodra hij in een uitvraag staat, en verdwijnt dan uit Open plekken. Ook als de leverancier zegt dat hij hem niet kan leveren. Daarna kun je die plek aan niemand meer vragen.
- Een verstuurde uitvraag kun je niet aanpassen: geen mensen erbij, geen vergissing herstellen, geen bericht of terugkoppeldag wijzigen.
- Inplannen zet de eerste ja vanzelf voorlopig op de plek, maar alleen op een plek die nog niet gevraagd is. Een plek waarop iemand ja zei, is juist gevraagd. Dus de ja komt nooit op de plek en er is niets te doen.
- Het overzicht zegt "Alle plekken zijn bezet" als ze alleen gevraagd zijn.

Een planner werkt in rondes: vragen, een deel komt terug, verder vragen, en dan kiezen. Uitvragen en Inplannen zijn twee verschillende dingen:

- **Uitvragen is vragen.** Iedereen, zoveel als je wilt, en je kunt het blijven bijwerken.
- **Inplannen is kiezen uit wie kan.** Een ja zegt dat iemand kan, niet dat hij erop komt.

## Doelen

1. Een plek is open tot er iemand op staat. Gevraagd sluit een plek niet af. Je mag een plek aan meer mensen en in meer rondes vragen.
2. Een verstuurde uitvraag blijft werkbaar:
   - mensen erbij vragen;
   - iemands deel aanpassen: welke shifts je hem vraagt, of bij een leverancier hoeveel plekken;
   - iemand verwijderen uit de uitvraag;
   - bericht en terugkoppeldag wijzigen;
   - sluiten, zoals nu.
3. Een plek die een leverancier niet kan leveren, is weer open en heeft Opnieuw uitvragen met die plek al gekozen (J16 3, staat er nu niet).
4. Inplannen toont per shift en rol de plekken en daaronder iedereen die kan: de ja's van zzp'ers en de namen die een leverancier gaf. Niemand staat vanzelf op een plek, ook een naam van een leverancier niet.
5. De planner kiest per plek wie erop komt en geeft akkoord. Dan ontstaat de klus, zoals in U.7.
6. Laten weten: als de plekken zijn ingedeeld, stuurt de planner in één keer Dit keer niet aan iedereen die ja zei maar niet op een plek staat.
7. Het overzicht van Inplannen telt eerlijk: bezet is wie er staat, gevraagd is informatie.

## Niet in dit ontwerp

- De kant van de zzp'er (D4, F7, F8) en van de leverancier (J10 tot en met J13), behalve de melding en mail die ze krijgen als hun deel van een uitvraag verandert of vervalt. Hun pagina's tonen al wat er is.
- U.8, het opruimen van het oude model. Dat komt erna, zoals gepland.
- Een volgorde of een voorstel van Kordis: Kordis stelt niemand voor.

## Wat het niet mag worden

- Een plek die op slot gaat omdat iemand gevraagd is.
- Een ja die vanzelf op een plek komt.
- Een zzp'er die alles opnieuw moet beantwoorden omdat de planner zich bij één shift vergiste.
- Iemand die geen bericht krijgt als hij uit een uitvraag gaat of als zijn shifts veranderen.
- Een prijs of uitkomst in een melding of mail.
- Een lijst die bij 100 mensen per dag onoverzichtelijk wordt.

## Wat vaststaat (CLAUDE.md, ARCHITECTUUR)

- Elke overgang van een stand via een functie in de database of een edge function.
- Elke tabel heeft beveiliging per rij.
- Geen zichtbare tekst in een component; elke tekst is een sleutel uit de TEKSTEN-documenten.
- Groen en oranje alleen bij de uitkomst van een dossier.
- Accordeons voor lijsten met veel per item; geen verspringen bij openklappen.
- De vormgeving van D.3 tot en met D.7 (het Startpunt is de maat).

## Aanpak

Twee manieren lagen op tafel:

1. **Verder op wat er staat.** De uitvraag van U.2 tot en met U.7 blijft de basis. Er komen functies bij om een verstuurde uitvraag aan te passen, de telling van open plekken verandert, Inplannen toont per plek een lijst van wie kan zonder automatische voorlopige plek, en Laten weten gebruikt Dit keer niet dat er al is. Minder nieuw in de database; wat werkt, blijft werken.
2. **Een aparte lijst "Wie kan" per project**, los van de uitvraag. De twee stappen staan dan echt los, maar dezelfde ja staat op twee plekken; aanpassen en verwijderen moeten beide bijhouden, en dossier en agenda moeten de nieuwe lijst gaan lezen.

Een derde manier viel af: de automatische voorlopige plek houden en alleen knoppen toevoegen om hem te overrulen. Dat is wat Pascal niet wil.

**Pascal koos manier 1** (27-12).

## Het ontwerp

### Open, gevraagd, bezet

- **Bezet** is een plek met iemand erop: een klus (gevraagd, geaccepteerd), eigen personeel, of crew die de planner op de plek zette.
- **Open** is elke plek zonder iemand erop. Ook als hij gevraagd is.
- **Gevraagd** is informatie bij een open plek: aan hoeveel mensen en leveranciers hij in een lopende uitvraag gevraagd is, en of er al ja is gezegd.
- Een crew-plek die de leverancier niet kan leveren, is open en niet meer gevraagd bij die leverancier.

Dit verandert de telling in `project_planning` (`inquired`) en alles wat `openPlaces` gebruikt: Open plekken in Uitvragen, de open regels in Inplannen, het overzicht en de stap. Open plekken in Uitvragen toont alle open plekken, met erbij "al gevraagd aan {n}" waar dat zo is.

### Uitvragen: een verstuurde uitvraag aanpassen

In Wat er binnenkwam, bij een verstuurde uitvraag die niet gesloten is:

- **Mensen erbij vragen.** Opent het paneel Uitvragen met de plekken van deze uitvraag gekozen en wie al gevraagd is uitgezet. Wie je erbij kiest, krijgt de uitvraag zoals iedereen: mail met link en melding.
- **Plekken erbij.** Plekken toevoegen aan de uitvraag. Je kiest per ontvanger of hij ze ook gevraagd krijgt; voor een leverancier is dat Plekken bijvragen van nu.
- **Bericht en terugkoppeldag wijzigen.** Wie nog niet antwoordde, krijgt een melding; geen nieuwe mail.
- **Sluiten**, zoals nu.

Per ontvanger:

- **Aanpassen** (keuze A van Pascal):
  - Bij een zzp'er zet je shifts aan of uit. Op een shift die uit gaat, vervalt zijn antwoord. Een shift die erbij komt, wordt hem gevraagd; zijn antwoorden op de andere shifts blijven.
  - Bij een leverancier pas je het aantal per regel aan, niet lager dan wat hij al vulde. Meer plekken is hetzelfde als Plekken bijvragen van nu: melding, mail, en zijn aanvraag staat weer op Te beantwoorden.
  - Hij krijgt een melding "de uitvraag is aangepast" en, als er een shift bij kwam, een mail met zijn link.
  - Een shift waarop hij al een klus heeft na akkoord, kun je hier niet uit zetten; dat gaat via de klus.
- **Verwijderen:** hij gaat uit de uitvraag. Zijn antwoorden vervallen en zijn vastgehouden shifts zijn weer vrij. Hij krijgt een melding en een mail dat hij niet meer gevraagd is. Wat al een klus is, blijft; verwijderen kan dan alleen voor wat geen klus is. Bij een leverancier blijven de namen die al op een plek staan; zijn plekken zonder naam vervallen. Een naam die al op een plek staat, haal je weg met Plek intrekken in Inplannen; een naam onder Kan met Dit keer niet.
- **Herinneren**, zoals nu.

Een plek die de leverancier niet kan leveren, staat in Wat op je wacht met **Opnieuw uitvragen**: het paneel opent met die plek gekozen.

### Inplannen: kiezen uit wie kan

Per dag (accordeon, zoals nu), per shift en rol:

- De plekken: wie erop staat, met zijn stand (zoals nu), en de open plekken.
- Daaronder **Kan**: iedereen die ja zei op deze shift en rol, en de namen die een leverancier gaf. Per persoon:
  - de naam, of hij via een leverancier komt;
  - bij een zzp'er hoe lang hij nog vasthoudt (Nog {count} dagen om akkoord te geven, tot en met {date}), zijn eigen tijden als hij op andere tijden kan, en voor eigenaar en planner zijn voorwaarden;
  - een vakje om hem te kiezen.
- Gekozen mensen komen met de balk onderaan naar Akkoord geven, zoals in U.7: een aanroep per zzp'er, een fout houdt de rest niet tegen. Je kunt niet meer mensen kiezen dan er open plekken zijn op die shift en rol.
- Een naam die een leverancier gaf, staat ook onder Kan, met de leverancier erbij (keuze A van Pascal, 27-12). Hij komt pas op de plek als de planner hem kiest en akkoord geeft. Zo raakt een plek nooit te vol, ook als meer leveranciers en zzp'ers voor dezelfde plekken gevraagd zijn. Op de plek staat hij daarna als crew, zoals nu, met Plek intrekken.
- Wat al vóór dit ontwerp als crew op een plek staat, blijft daar staan.
- Een vervallen ja staat een week onderaan Kan met Vervallen op {date}, zonder vakje.
- De projectleider ziet de namen zonder voorwaarden en zonder vakjes, met Wacht op akkoord van de planner.

**Laten weten.** Zodra er op een shift en rol geen open plek meer is en er nog mensen in Kan staan, staat er bij die regel Laten weten aan {count}. Daarnaast staat in Wat op je wacht per dag "Nog {count} mensen wachten op bericht" met Laten weten. Het venster noemt wie het bericht krijgt; per persoon kun je iemand uitzetten. Wie het krijgt: Dit keer niet (melding en mail, shifts weer vrij), zoals nu per persoon. Bij een naam van een leverancier krijgt de leverancier het bericht dat die naam dit keer niet nodig is; zijn crewlid hoort het van hem, niet van Kordis. Dit keer niet per naam staat ook in het menu van zijn regel in Kan; dat vervangt Terugsturen.

**Bovenaan Inplannen** een regel met wat er nog moet: "{yes} mensen kunnen, {open} plekken open", met een ? waarvan de tooltip uitlegt: kies per plek wie erop komt en geef akkoord; wie je niet kiest, laat je daarna weten (Pascal, proef U.9a, 27-12). De proef staat in `docs/ontwerp/proef-uitvragen-werkbaar.html`; Pascal gaf er akkoord op. Het overzicht zegt "Alle plekken zijn bezet" alleen als er geen open plek is.

Wat uit U.7 verdwijnt: Terugsturen (een naam staat niet meer vanzelf op de plek), de automatische voorlopige plek, Deze kiezen, Akkoord per rij en Akkoord op alles in Wat op je wacht. `placeAnswers` en de volgorde-regel gaan weg; `project_provisional` blijft als bron van Kan. Ook verdwijnt dat akkoord vanzelf Dit keer niet stuurt aan de rest van een volle regel (`assign_inquiry_shifts_as`, 0102): dat doet de planner zelf met Laten weten.

### Wie wat mag

Zoals nu: eigenaar en planner vragen uit, passen aan, verwijderen, geven akkoord en laten weten. Een projectleider mag wat hij nu al mag met een uitvraag die hij zelf maakte (J16 7): ook mensen erbij, iemands shifts aanpassen, iemand verwijderen en bericht en datum wijzigen, maar alleen bij zzp'ers en nooit bij een leverancier. In Inplannen ziet hij wie kan, zonder voorwaarden en zonder knoppen.

### Grenzen

- Ten hoogste 500 plekken per uitvraag samen en 100 per regel, zoals nu.
- Het aantal op een regel van de uitvraag is bij een zzp'er alleen informatie (hoeveel je zoekt) en begrenst niets: wat open is, volgt uit de plekken van de shift. Bij een leverancier is het zijn aantal plekken, zoals nu.
- Kan toont per shift en rol alle ja's; vanaf 10 klapt de lijst in met Toon alle {count}.

## Mijn keuzes om na te kijken

1. Bericht en terugkoppeldag wijzigen geeft alleen een melding, geen nieuwe mail.
2. Bij Aanpassen gaat er alleen een mail uit als er een shift bij komt of een leverancier meer plekken krijgt; anders alleen een melding.
3. Je kunt in Inplannen niet meer mensen kiezen dan er open plekken zijn; wie meer wil, verhoogt het aantal in Opzet.
4. Laten weten staat er pas als een regel vol is; daarvoor kan Dit keer niet per persoon in het menu van zijn regel in Kan.
5. Een vervallen ja blijft een week zichtbaar, zoals in U.7.
6. Een projectleider past alleen zijn eigen uitvraag aan, en alleen bij zzp'ers.
7. Een leverancier verwijderen laat de namen staan die al op een plek staan.
8. Een naam van een leverancier die je niet kiest, krijgt Dit keer niet aan de leverancier; Kordis mailt zijn crewlid niet zelf.
9. Crew die al op een plek staat van voor dit ontwerp, blijft staan.

## Aan de bouwer

- Migratie 0108: de nieuwe telling van open en gevraagd, en de functies om een verstuurde uitvraag aan te passen (ontvanger aanpassen, verwijderen, mensen en plekken erbij, bericht en datum wijzigen), met hun controles en de tegenproef. U.8 schuift naar 0109 of hoger.
- Edge functions voor elke overgang, met mails waar het ontwerp ze noemt; de mailteksten in TEKSTEN-MAILS.
- De teksten in TEKSTEN-APP-MPA (`ask.*`), eerst in het document, dan `pull`.
- Eerst een losse proefpagina van Uitvragen na het versturen en van Inplannen, zoals bij het ontwerp, voor Pascal om te bekijken.
- Wat de bouwer zelf kiest: de namen van functies en kolommen, de verdeling over componenten, en hoe Kan er precies uitziet binnen de vormgeving.
