# E0 De pagina's van het bedrijf: rechten en patronen

Dit hoort bij E1 tot en met E15. Het staat hier een keer, zodat de documenten per pagina kort blijven.

## 1. Wie wat mag binnen een bedrijf

De interface verbergt, de database bewaakt (DATABASE hoofdstuk 10). Deze tabel vervangt de rechtenmatrix uit KORDIS-PAGES hoofdstuk 9 en is aangevuld met wat op 17-12 is besloten.

| Handeling | Eigenaar | Planner | Projectleider | Medewerker |
|---|---|---|---|---|
| Project aanmaken | ja | ja | ja, en wordt er leider van | nee |
| Project bewerken, archiveren | ja | ja | eigen projecten | nee |
| Projectleiders toewijzen | ja | ja | nee | nee |
| Rollen op een project maken en de elf vragen beantwoorden | ja | ja | eigen projecten | nee |
| Persoon inhuren, klus annuleren | ja | ja | eigen projecten | nee |
| Afronden per persoon, de uitkomst zien | ja | ja | eigen projecten | nee |
| Dossier vastleggen of intrekken | ja | ja | nee | nee |
| Besluit bij Twijfel vastleggen | ja | ja | nee | nee |
| Opdrachtbevestiging intrekken | ja | ja | nee | nee |
| De bundel exporteren | ja | ja | nee | nee |
| Prijzen en afspraken van een klus zien | ja | ja | eigen projecten | nee |
| Paspoort en intake van een ingehuurde persoon zien | ja | ja | eigen projecten | nee |
| Netwerk zien | ja | ja | de mensen op eigen projecten | nee |
| Iemand uitnodigen voor het netwerk, vaste afspraken maken | ja | ja | nee | nee |
| Vaste afspraken lezen | ja | ja | nee | nee |
| Uitvraag maken, versturen, toewijzen | ja | ja | nee, zie open punt 1 | nee |
| Document voor iedereen op het project laten tekenen | ja | ja | eigen projecten | nee |
| Historie van een project zien | ja | ja | nee | nee |
| Team, onderneming, modules en abonnement | ja | nee | nee | nee |
| Eigen agenda, eigen paspoort, eigen documenten tekenen | ja | ja | ja | ja |

- **Eigen projecten** zijn de projecten waar iemand als leider aan hangt (`project_leads`, DATABASE 5.6).
- **Vastleggen is van eigenaar en planner.** Het is onomkeerbaar en zet iemands naam onder een dossier. Een projectleider bereidt alles voor tot en met de uitkomst.
- **Een nee is ook een nee in de database.** Lid zijn van het bedrijf geeft geen recht om klussen, prijzen of dossiers te lezen.
- **Een zzp'er die zelf inhuurt** is eigenaar van zijn eigen onderneming en heeft dus alle rechten van de eerste kolom.

## 2. Na opzeggen, en zonder recht

Lezen en exporteren kan altijd. Elke knop die iets nieuws maakt (project, rol, uitnodiging, uitvraag, vaste afspraak) is dan uitgeschakeld, met een regel die zegt waarom en wijst naar Modules en abonnement (H4). De database weigert het ook (`can_hire`).

Voor een zzp'er die zelf inhuurt staat bij diezelfde knoppen hoeveel gratis dossiers er nog over zijn.

## 3. Patronen die op elke pagina terugkomen

- **Een status en een knop per persoon.** Bij elke naam staat in woorden waar het op wacht, met de ene handeling die aan de beurt is. De woorden zijn: Concept, Uitgenodigd, Wacht op naam, Jij: afronden, Jij: vastleggen, Wacht op handtekening, Compleet, Afgewezen, Geannuleerd.
- **Een project telt op, het oordeelt niet.** Er staat hoeveel dossiers compleet zijn. Een project is nooit groen of rood.
- **De uitkomst van een dossier staat alleen bij het dossier.** Niet in een lijst van mensen, niet in het netwerk, niet bij een persoon. Uitzondering: het overzicht van dossiers (E7), waar het de inhoud van de lijst is.
- **Niets verdwijnt.** Geannuleerd, ingetrokken en afgewezen blijven zichtbaar, onder een eigen kop of filter.
- **Namen uit de kaarten.** Van een persoon buiten het bedrijf toont een pagina wat de kaart geeft: naam, onderneming en plaats.
- **Lijsten op een telefoon** zijn gestapelde regels, geen tabel die opzij schuift.

## 4. Open punten

1. **Mag een projectleider een uitvraag maken?** In DATABASE 2.0 leest hij de historie van uitvragen, en beheren eigenaar en planner ze. Een uitvraag gaat over meer projecten tegelijk, ook die van een ander. Ons voorstel: nee in de kern.
2. **Projectleider en vaste afspraken.** In DATABASE 2.0 leest een projectleider de vaste afspraken niet. Hij ziet wel de afspraken van een klus op zijn eigen project. Dit was een van de vier vragen bij DATABASE en staat nog open.
