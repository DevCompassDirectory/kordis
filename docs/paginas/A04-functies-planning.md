# A4 Functies: Planning

| | |
|---|---|
| Route | `/functies/planning` |
| Voor wie | een bezoeker die mensen inplant: een planner bij een productiebedrijf, een podiumbouwer, een crew-leverancier |
| Fase | O. Opnieuw gebouwd op 30-12 in stap O.20: Beschikbaar in de pilot, de schetsen zijn weg en elke functie heeft een venster uit de app. Wacht op nakijken |
| Flows | SI-1, en de flows PL-1 tot en met PL-12 als inhoud |

## 1. Functie

Laten zien wat Planning doet en hoe het aansluit op Mensen en dossiers. Planning is er en zit in de kern. Een planner moet na het lezen weten hoe hij van een project in dagen en shifts naar een vaste planning komt, met zijn netwerk, zijn eigen mensen en crew.

## 2. Hoe je hier komt en waar je heen gaat

Van de tijdlijn (A2). Daarna naar de aanmelding als pilot, of naar de nieuwsbrief om op de hoogte te blijven.

## 3. Wat erop staat

De pagina is opgebouwd zoals Mensen en dossiers (A03), in dezelfde volgorde en met dezelfde bouwstenen.

1. **Opening.** De titel Weet per shift wie er komt, direct eronder de stand Beschikbaar in de pilot, een zin over wat Planning doet en dat het bij de kern hoort, en de primaire actie (plek `planning-hero`). Ernaast het venster Inplannen van Festival Zuid: de open plekken vullen zich als het venster in beeld komt, eerst Voorlopig en dan Vast. Met minder beweging staat het gevuld.
2. **De mensen zijn er wel. Het overzicht niet.** Drie momenten waarop plannen nu tijd kost, in drie kolommen zoals de feiten van A03: je vraagt het tien keer, twee klussen op een dag, iemand ziek en je belt de lijst af. Bron: uit de praktijk van de sector.
2b. **Een vraag, en de antwoorden per shift.** Een scène die met het scrollen meeloopt, op de plek van Een keer bijhouden: de antwoorden van het netwerk komen per shift binnen in het venster Uitvragen. Op een telefoon en met minder beweging staat het eind.
3. **De functies**, in vier hoofdstukken in de volgorde van het werk, met een inhoudsopgave ernaast op een breed scherm (dezelfde bouwsteen als Mensen en dossiers, `site/blocks/Chapters.tsx`). Elke functie heeft een kop, de uitleg en een venster uit de app in het project Festival Zuid, zonder bedragen. Tekst en beeld wisselen van kant.

| Hoofdstuk | Anker | Functie | Het venster |
|---|---|---|---|
| Het project opzetten | `dagen` | Projectdagen en shifts | de opzet met dagen, shifts en plekken |
| | `hergebruik` | Een project hergebruiken | het project van vorig jaar met een nieuwe datum |
| Mensen inplannen | `team` | Uitvragen en inplannen | de uitvraag met ja per shift |
| | `personeel` | Eigen personeel | drie medewerkers, In dienst, direct ingepland |
| | `crew` | Crew aanvragen | een aanvraag bij Vlad Crew, de namen terug, de planner kiest |
| Tijdens de klus | `ziek` | Vervanging | het werkende voorbeeld van Home: Sven meldt zich ziek, je lost het op. Er wordt niets verstuurd |
| | `planbord` | Het planbord | het bord van een week, met Twee keer ingepland |
| | `chat` | Praten met het team | een chat per project, met de tijden en de plek erboven |
| | `agenda` | De eigen agenda | een week van een zzp'er: Bezet zonder reden, zijn klussen erin. Alleen het agenda-adres, geen Google of Outlook |
| Na afloop | `beoordelen` | Samen terugkijken | een woord van elke kant, de zzp'er kiest over zijn paspoort |

De ankers veranderen niet (ARCHITECTUUR 3.90); alleen hun volgorde op de pagina is die van de hoofdstukken.

4. **De band Jij kiest wie er komt.** Kordis wijst niemand toe en stelt geen prijs voor; het project, de rollen, het netwerk en de dossiers blijven dezelfde. Dezelfde band als op A03, met de woorden van Planning.
5. **Wat Kordis niet doet**, dezelfde grens als op A03.
6. **De afsluiting** `PilotEnd` op de plek `planning-end`, met Inloggen, zoals op A03. Wat de kern kost staat op Prijzen; de knop en de link naar de nieuwsbrief zijn weg (30-12), omdat A03 ze ook niet heeft.

## 5. Standen

- **Beschikbaar in de pilot.** Sinds O.18 (29-12). Planning heeft geen eigen prijs: het zit in de kern (24-12).
- **Minder beweging.** Het venster van de opening staat gevuld; de onderdelen staan er meteen.
- **Geen gegevens.** Alles op de pagina is een voorbeeld.

## 8. Wat verder belangrijk is

- **Geen schets meer.** Elk beeld is gemaakt met de bouwstenen van de app en heet Voorbeeld. Wat nog niet gebouwd is (Kosten, Google en Outlook, Wisselen), staat niet op de pagina (ARCHITECTUUR 3.148).
- **Geen datum vooruit.** De dagen in de vensters zijn een voorbeeld.
- **Geen eigen prijs.** Planning hoort sinds 24-12 bij de kern. De pagina zegt dat het in de kern zit en verwijst voor de prijs naar Prijzen.
- **Crew leveren hoort bij Planning.** Een crew-leverancier herkent zich in de functie Crew aanvragen. Een eigen pagina voor crew-leveranciers (A14) komt later.

## 9. Besloten op 19-12

1. **Alle tien functies staan op de pagina, elk met een schets.**
2. **De stand heet Volgende stap tot de bouw begint**, en daarna Hier werken we aan.

## 10. Besloten op 24-12

1. **Planning hoort bij de kern** (MASTERPLAN besluit 33), ook crew leveren, en komt voor de pilot. De stand wordt Hier werken we aan zodra stap P.1 de site aanpast. De zin onder de titel zegt dat Planning bij de kern hoort.
2. **Alles vanuit het project.** De pagina laat zien dat de planner de dagen, het team, de uitvraag en het bevestigen doet op het project zelf.

Wat het eerste besluit vraagt: tien schetsen die in dezelfde stijl zijn getekend en duidelijk als schets zijn gemerkt. Ze worden gemaakt uit dezelfde bouwstenen als de voorbeelden van Mensen en dossiers, zodat ze weinig extra werk zijn en later zonder verbouwing echte voorbeelden worden.

3. **Beoordelingen staan op de pagina**, met erbij dat de zzp'er kiest of ze op zijn paspoort staan.

## 11. Besloten op 30-12

1. **Vier hoofdstukken met vensters uit de app**, in de vorm van Mensen en dossiers (O.20). De tien functies blijven, met hun ankers.
2. **Vervanging is het werkende voorbeeld van Home**, zodat een planner het hier ook kan proberen.
3. **Dezelfde opbouw als Mensen en dossiers** (Pascal, 30-12): opening, drie feiten, een scène, de hoofdstukken, de band, de grens en de afsluiting.

## Klaar wanneer

Een planner ziet hoe hij van een project naar een vaste planning komt, met zijn netwerk, zijn eigen mensen en crew, en hoe het op zijn dossiers aansluit, en kan zich aanmelden.
