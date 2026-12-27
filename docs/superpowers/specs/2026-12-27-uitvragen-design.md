# Ontwerp: één uitvraag voor het hele netwerk

27-12-2026. Ontwerp voor akkoord door Pascal. Nog niets gebouwd.

## Waarom

Een planner met tot 100 mensen per dag wil maar één keer vragen. Voor hem zijn een zzp'er, een zzp'er met crew en een crew-leverancier hetzelfde: mensen die hij op dit project wil. Nu zijn het twee stromen, met dubbel werk:

- **De uitvraag** gaat aan zzp'ers. Zij antwoorden per dag. Daarna wijst de planner in Inplannen toe, en daarna moet de zzp'er de klus nog een keer accepteren.
- **De crewaanvraag** gaat aan een leverancier, als een aantal plekken per shift. De leverancier vult de namen in. Het bedrijf ziet zijn crew pas als er namen zijn.

Wat het moet worden: in stap 2 Uitvragen kiest de planner wie hij wil, ziet hij wie wanneer kan, en zet hij per persoon welke dagen hij vraagt. Wat terugkomt, staat voorlopig op de plekken. In Inplannen geeft hij alleen nog akkoord.

## Doelen

1. Eén paneel Uitvragen in het project, met het hele netwerk in één lijst: zzp'ers en wie crew levert.
2. Per persoon kies je de shifts waarvoor je hem vraagt. Standaard zijn dat de gekozen plekken waarop hij volgens zijn beschikbaarheid kan.
3. Bij iemand met crew vraag je een aantal per rol en shift. Je ziet hoeveel van zijn crew per rol en dag beschikbaar is. Heeft hij zijn crew voor jou zichtbaar gezet, dan zie je ook de namen met hun beschikbaarheid, en kun je iemand als voorkeur aanwijzen.
4. Een ja van een zzp'er is zijn akkoord, op zijn eigen voorwaarden. Na het akkoord van de planner is de klus er en is hij geaccepteerd. Er komt geen tweede ronde.
5. Inplannen wordt per plek: wie voorlopig staat, en wie nog meer ja zei. Akkoord geven per plek of voor een keuze in één keer.
6. Alle pagina's die hierbij horen, krijgen de nieuwe vormgeving, voor alle drie de partijen: het bedrijf, de zzp'er en de leverancier.

## Niet in dit ontwerp

- **De pagina Uitvragen in het menu (E13).** Die krijgt in dit werk alleen wat nodig is om te blijven werken: de lijst die naar het project leidt. Pascal bekijkt de pagina daarna apart.
- **Meenemen via de keten (P.23)** blijft zoals hij is.
- **Een zzp'er die werk regelt voor een groep** zet Crew leveren aan, zoals besloten in ARCHITECTUUR 3.134. Er komt geen nieuwe soort partij bij.

## Wat het niet mag worden

- Een planner die nog steeds eerst moet kiezen tussen zzp'er en leverancier.
- Een tweede ronde: na een ja nog een keer dezelfde dagen en tijden laten bevestigen.
- De crew van een leverancier zichtbaar voor een bedrijf zonder dat de leverancier dat zelf aanzet.
- Een lijst die bij 100 mensen niet meer te gebruiken is.
- Een prijs of een uitkomst in een melding of een mail.

## Wat vaststaat (CLAUDE.md, ARCHITECTUUR)

- Elke overgang van een stand loopt via een functie in de database of een edge function.
- Elke tabel heeft beveiliging per rij.
- Geen zichtbare tekst in een component: alles uit de TEKSTEN-documenten, in het Nederlands, met je en jij, zonder gedachtestreepjes.
- Een route van een linkpagina verandert nooit. `/uitvraag/:token` (D4), `/mijn-uitvragen/:id` (F8) en `/aanvragen/:id` (J12) blijven bestaan en tonen het nieuwe model.
- Geld in centen, een dag zonder tijd, een moment met tijdzone.
- De lagen: `core/ui`, `core/patterns`, `modules/*`. Een module gebruikt een andere module niet van binnenuit.
- Vormgeving volgens DESIGN versie 2, met de proefpagina's in de Bonsai-stijl als voorbeeld. Accordeons voor lijsten met veel gegevens per regel. Geen pill die breekt, geen overlap, geen verspringen bij openen. Startpunt is de maat.

## Aanpak

Er lagen drie manieren voor:

1. **Eén scherm, met de bestaande uitvraag en crewaanvraag eronder.** Het minste werk, en wat er werkt blijft werken. Maar twee modellen naast elkaar, met de verschillen verstopt onder een paneel.
2. **Eén nieuw model waarin alles één uitvraag is.** Netter, en zo ziet de planner het ook. Maar de uitvraag en de crewaanvraag moeten helemaal opnieuw, met hun pagina's, mails, meldingen en tests.
3. **Twee tabs in één venster.** Snel, maar de planner kiest dan nog steeds tussen zzp'er en leverancier.

**Pascal koos manier 2**, met de nieuwe vormgeving voor alle partijen erbij.

## Het ontwerp

### Het model

- **Een uitvraag** hoort bij één project. Hij heeft een bericht, een dag waarvoor je terugkoppeling wilt, wie hem verstuurde en een stand: concept, verstuurd of gesloten.
- **Regels:** een shift met een rol en het aantal plekken dat je zoekt. Een regel kan ook een hele dag met een rol zijn, zonder tijden. Dan maakt Kordis er zelf een shift van die hele dag van. Zo kan ook een project zonder shifts uitvragen (Pascal, 27-12). De oude uitvraag per periode, met "Kan ik deels", vervalt.
- **Ontvangers:** een partij uit je netwerk. Dat is een zzp'er (een verbinding) of een crew-leverancier (een leveranciersverbinding). Een zzp'er die ook crew levert, staat er een keer, met beide mogelijkheden.
- **Per ontvanger:**
  - bij een zzp'er: de regels waarvoor je hem vraagt;
  - bij een leverancier: per regel het aantal dat je van hem wilt, en eventueel namen uit zijn crew als voorkeur.
- **Antwoorden:**
  - **Een zzp'er** antwoordt per regel: ja, nee, of ja met andere tijden. Bij zijn eerste ja gaan zijn voorwaarden mee: die uit Mijn voorwaarden (F6), en hij kan ze voor deze uitvraag aanpassen. Heeft hij er nog geen, dan vult hij ze in voordat hij ja kan zeggen. Met een vaste afspraak gelden die voorwaarden, zoals nu.
  - **Een leverancier** zet per gevraagde plek een naam (iemand in dienst of een zzp'er uit zijn crew), of zegt dat hij de plek niet kan leveren. Een voorkeursnaam bevestigt hij, of hij zet er een ander op.
- **Voorlopig op de plek.** Een ja of een naam zet iemand voorlopig op de plek in Inplannen.
- **Hoe lang een ja geldt.** Bij een ja gelden de voorwaarden van de zzp'er, ook hoe lang hij een project vasthoudt: zijn instelling "dagen vasthouden" (`hold_days`, F5). Zegt hij 7 dagen, dan houdt hij die shifts 7 dagen na zijn antwoord voor je vast, en staan ze zo lang bij hem als vastgehouden. De dag voor terugkoppeling is wat jij vraagt; de ja geldt zo lang als hij zegt (Pascal, 27-12).
- **De planner ziet hoe lang hij nog heeft.** In Uitvragen en in Inplannen staat bij elke ja hoeveel dagen hij nog heeft om akkoord te geven ("Nog 5 dagen om akkoord te geven"), en de laatste dag. Is de tijd om, dan vervalt de ja: de shifts zijn bij de zzp'er weer vrij, en akkoord kan niet meer. Je vraagt hem dan opnieuw.
- **Ja met andere tijden.** Geeft de planner daar akkoord op, dan gelden die tijden alleen voor zijn plek, zoals bij een tegenvoorstel nu (ARCHITECTUUR 3.127). Verandert de planner de shift na het antwoord en voor zijn akkoord, dan vervalt het antwoord op die regel en wordt de zzp'er opnieuw gevraagd.
- **Akkoord.**
  - **Zzp'ers:** de planner geeft akkoord per plek, of voor een keuze in één keer. Daarmee ontstaat de klus, meteen geaccepteerd, met de voorwaarden uit het antwoord. Wie er nog meer ja zei maar niet gekozen is, krijgt "Deze keer niet".
  - **Namen van een leverancier** staan na zijn antwoord direct op de plek, zoals nu. Ze vragen geen akkoord, maar de planner kan ze terugsturen.
- **Bevestigen en het dossier** gaan daarna in Rond maken, zoals in 3.134: een zzp'er is bevestigd als zijn dossier is afgerond.

### Zichtbaarheid van crew

- Bij de afspraak met een opdrachtgever (J10) zet de leverancier aan of uit dat zijn crew zichtbaar is voor die opdrachtgever. Standaard staat het uit.
- **Uit:** het bedrijf ziet per rol en per dag hoeveel van zijn crew beschikbaar is, geen namen.
- **Aan:** het bedrijf ziet ook de namen met hun beschikbaarheid, en kan iemand als voorkeur aanwijzen.
- Een functie in de database geeft het bedrijf alleen dit: aantallen, of bij aan de namen en de beschikbaarheid. Nooit de contactgegevens.

### Wat de planner ziet (bedrijf)

- **Stap 2 Uitvragen in het project:**
  - de open plekken, per dag en shift, zoals nu;
  - je kiest plekken, en onderaan staat Uitvragen;
  - dan opent het paneel:
    - bovenaan de gekozen plekken;
    - daaronder het netwerk in één lijst, met zoeken op naam en rol, een filter "kan op alle dagen" en kiezen voor alle mensen in een rol;
    - per persoon een regel die je openklapt. Bij een zzp'er zie je per gekozen shift of hij kan en zet je hem aan of uit. Bij iemand met crew zie je per rol en dag hoeveel er beschikbaar zijn, vul je per regel een aantal in, en kies je eventueel namen;
    - onderaan het bericht, de dag voor terugkoppeling en Versturen.
- **In Uitvragen staat ook wat er binnenkwam:** per uitvraag wie heeft geantwoord, wie nog niet, en Herinneren. Plekken bijvragen bij een ontvanger kan hier ook.
- **Inplannen (stap 3):** per plek wie voorlopig staat, met zijn voorwaarden, en wie nog meer ja zei. Akkoord geven per plek, of kiezen en in één keer akkoord. Eigen mensen inplannen blijft hier.

### Wat de zzp'er ziet

- Via de link in de mail (D4) en in de app (F7, F8) dezelfde uitvraag:
  - per dag en shift de tijden, de plek en de rol;
  - per regel ja, nee, of ja met andere tijden;
  - bij een ja zijn voorwaarden, aan te passen voor deze uitvraag;
  - de dag waarvoor het bedrijf terugkoppeling wil.
- Na het akkoord van het bedrijf staat de klus in zijn agenda en bij zijn klussen. Hij hoeft niets meer te doen.

### Wat de leverancier ziet

- **De aanvraag (J11, J12):** per rol en shift het aantal plekken, de voorkeursnamen, en per plek een naam kiezen uit zijn crew. Hij ziet daarbij de beschikbaarheid van zijn crew, of zet de plek op niet te leveren.
- **Bij de afspraak met een opdrachtgever (J10):** de knop "Mijn crew zichtbaar voor deze opdrachtgever".
- **Beschikbaarheid van zijn crew (J15)** blijft zoals hij is.

### Wie wat mag

- Eigenaar en planner: alles in dit ontwerp.
- Projectleider: zoals nu (ARCHITECTUUR 3.89, 3.104). Hij kan zzp'ers vragen voor zijn eigen project en ziet wie ja zei, maar geen voorwaarden of prijzen. Leveranciers ziet hij niet, en akkoord geven kan hij niet, want daarvoor moet je de voorwaarden zien. Hij ziet "Wacht op akkoord van de planner".

### De gratis dossiers

Zoals nu telt een klus mee zodra hij naar de zzp'er gaat. In het nieuwe model is dat het akkoord van de planner, want dan ontstaat de klus. Zijn de gratis dossiers op, dan kan akkoord geven niet, met dezelfde melding als nu bij versturen. Een concept en een ja tellen niet mee.

### Grenzen

- Een uitvraag heeft ten hoogste 500 plekken, en ten hoogste 100 per regel bij een leverancier, zoals de crewaanvraag nu.
- Ten hoogste één herinnering per dag per ontvanger, zoals nu.

### Wat er met het oude gebeurt

- De tabellen van de uitvraag (`inquiries`, `inquiry_items`, `inquiry_recipients`, `inquiry_responses`) en van de crewaanvraag (`crew_requests`, `crew_request_slots`) gaan op in het nieuwe model.
- Er staat bijna niets in: op 27-12 in het project 0 uitvragen, 1 crewaanvraag en geen klus die uit een van beide kwam. Die wordt niet omgezet maar opgeruimd. Een nieuwe migratie haalt de oude rijen en tabellen weg; dat is vanaf hier niet terug te draaien.
- Meldingen en mails houden waar het kan hun soort en hun route. Hun ziel blijft: nooit een prijs of een uitkomst.
- De e2e-tests (hoofdflow, planning, keten) gaan mee over op het nieuwe model.

## Mijn keuzes om na te kijken

1. **Een uitvraag hoort bij één project.** "Andere projecten erbij" (KE-23) vervalt, omdat de antwoorden en het akkoord in het project staan. Wie voor twee projecten vraagt, verstuurt twee uitvragen.
2. **Namen van een leverancier vragen geen akkoord van de planner.** Hij vroeg een aantal, en extra klikken voor 30 namen helpt niemand.
3. **Een zzp'er die ook crew levert** staat een keer in de lijst, met "zelf" en "met crew".
4. **De zichtbaarheid van crew** staat bij de afspraak met de opdrachtgever, standaard uit.
6. **Een zzp'er in een crew kiest zelf.** Bij zijn lidmaatschap van een crew zet hij aan of zijn naam en beschikbaarheid gedeeld mogen worden met de opdrachtgevers van die leverancier. Standaard uit. Iemand in dienst van de leverancier volgt de keuze van de leverancier. De vraag gaat ook naar de jurist (ACTIES-PASCAL).
7. **De projectleider** kan zzp'ers vragen maar geen akkoord geven, zoals hierboven.
8. **De gratis dossiers** tellen bij het akkoord, zoals hierboven.
5. **De oude testdata** wordt opgeruimd en niet omgezet.

## Aan de bouwer

- De namen van tabellen, kolommen, functies en edge functions.
- De verdeling in stappen voor het BOUWPLAN. Voorstel: paginadocumenten en teksten; database met controles; functies en mails; het paneel en Uitvragen; het antwoord van de zzp'er; de leverancier met zichtbaarheid en voorkeur; Inplannen met akkoord; het oude weg en de e2e-tests.
- Hoe de lijst van 100 mensen snel blijft: laden per rol, zoeken in de database of in de browser.
