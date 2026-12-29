# A1 Home

| | |
|---|---|
| Route | `/` |
| Voor wie | iemand die Kordis nog niet kent, vaak via een doorgestuurde link |
| Fase | O. Opnieuw gebouwd naar homepage E op 29-12 in O.16 en O.17 |
| Flows | SI-1, KE-1 |

## 1. Functie

In een halve minuut duidelijk maken dat Kordis planning en afspraken is voor de evenementensector: je vraagt je netwerk in een keer wie er kan, zet mensen op hun plek en legt per klus vast hoe jullie werken. Daarna brengt Home de bezoeker naar de aanmelding voor de pilot of naar de pagina die bij hem past.

## 2. Hoe je hier komt en waar je heen gaat

Van een link in een bericht, een zoekmachine of een visitekaartje. Daarna naar de aanmelding (A10a, na de pilot A10), naar Inloggen (C1), of via de kop en de voet naar Zo werkt het, Voor bedrijven, Voor zzp'ers en Prijzen.

## 3. Wat erop staat

In de volgorde van homepage E (`proef/bezoeker/home-E.html`, OMBOUWPLAN B.9). De teksten staan in TEKSTEN-SITE 2.

1. **De opening.** De titel in twee regels, Van een vraag aan je ploeg / tot een rond project., een inleiding, Meld je aan als pilot en Bekijk hoe het werkt (naar `#hoe`), en de regel Gratis voor zzp'ers. Daaronder Inplannen van Festival Zuid in een venster op een lila vlak (`TeamWindow`).
2. **Dezelfde antwoorden, maar op een plek.** Een kaart met de schakelaar Zoals nu / Met Kordis. Zoals nu: een groepsapp, een spreadsheet met een doorgestreepte rij en een notitie. Met Kordis: de antwoorden op Opbouw van za 16 jan, met per persoon tot wanneer zijn ja geldt, Bezet vanaf 14:00 en een nee, en rechts 4 van 4 plekken hebben een ja.
3. **Zo komt een project rond** (`#hoe`). Vier stappen, Opzet, Uitvragen, Inplannen en Dossiers, elk met Stap n van 4, een alinea en drie punten. Op een groot scherm met beweging blijft een venster van Festival Zuid staan: de tab, het paneel en de tellers volgen de scroll (5 van 6 hebben geantwoord; Vast 8, Voorlopig 2, Open 0; een handtekening die zich tekent). Anders heeft elke stap zijn eigen venster in de eindstand.
4. **Je weet tot wanneer een ja geldt.** De ja van Mark Jansen, vast tot di 12 jan, met zeven dagen en de melding twee dagen ervoor. Het voorbeeld rechts op een lila vlak.
5. **Meldt iemand zich af, dan hoor je het direct.** De afmelding van Mark met Ruben als voorgedragen vervanger, en Ruben Jansen nemen of Iemand anders kiezen. Het voorbeeld links op een warm vlak.
6. **Al je projecten in een week** (`#planbord`). Het Planbord van een week met Vast, Voorlopig, Open plek en Twee keer ingepland, met een legenda. Op een groot scherm met beweging blijft het bord staan en vallen losse berichten en de balken bij het scrollen op hun plek. Op een smal scherm schuift het bord opzij.
7. **Iedereen ziet zijn eigen deel** (`#wie`). Vier kolommen: je planner, een zzp'er, met een eigen ploeg en je eigen personeel.
8. **Per klus vastgelegd hoe jullie werken** (`#dossier`). De dertien vragen, de handtekening met het bewijsblad en de belofte Jij beoordeelt. Kordis legt vast., met rechts een dossierkaart met de drie uitkomsten.
9. **Doe mee aan de pilot** (`#pilot`). `PilotEnd` met de regel van Home, Meld je aan als pilot en Inloggen, en eronder Gebouwd vanuit de praktijk met een lijn erboven, zonder foto.

Daarna de voet.

## 4. Wat je er kunt doen

- Meld je aan als pilot, in de opening en in de afsluiting, naar `/pilot`. Na de pilot heet de knop Maak een account en gaat hij naar `/registreren`. De twee plekken tellen als `home-hero` en `home-end`.
- Bekijk hoe het werkt scrollt naar `#hoe`.
- Zoals nu / Met Kordis wisselt met een klik en met het toetsenbord.
- Inloggen naar `/inloggen`.

## 5. Standen

- **Geen gegevens.** De pagina haalt niets op. De voorbeelden zijn vast, met verzonnen namen, en dragen het woord Voorbeeld.
- **Vooraf gebouwd en zonder script** staat Met Kordis zichtbaar. De schakelaar werkt pas als de pagina geladen is, en is tot dan zichtbaar maar uitgeschakeld, zodat er niets verspringt.
- **Minder beweging, een klein scherm of geen script.** Alles staat in de eindstand: elke stap van de rondleiding met zijn eigen venster, het bord dat opzij schuift, Zoals nu / Met Kordis zonder overgang.
- **Na het laden** gaat de pagina nog een keer naar het anker in het adres.
- **Tijdens de pilot** zegt de opening dat we tot oktober 2027 met uitgenodigde bedrijven werken, en zegt de afsluiting dat je tijdens de pilot niets betaalt. Na de pilot staat er geen woord over de pilot: de regel in de opening wordt Gratis voor zzp'ers en de afsluiting heet Begin met Kordis.

## 8. Wat verder belangrijk is

- **Het ontwerp** is homepage E, in `claude/KORDIS-DESIGN-SITE.md`.
- **Geen prijs en geen modules.** Home noemt geen bedrag en geen module die later komt. De prijs staat op Prijzen (A8), wat later komt op Functies (A2).
- **Kleur.** Groen, oranje en rood staan alleen in de dossierkaart. Bezet is donkergrijs met een rand, Twee keer ingepland een donkere lijn met een klein teken.
- **Op een telefoon** is de opening links uitgelijnd, verdwijnen de zijbalk en Wie kan uit het venster, staan de delen van Zoals nu en Met Kordis onder elkaar, staat bij een antwoord het label onder de naam, schuift het bord opzij en staan de rollen onder elkaar.
- **Weg van Home** sinds O.16: de feiten over het probleem (die gaan in O.19 naar Mensen en dossiers), de kaarten naar Mensen en dossiers, Waar Kordis naartoe gaat, de twee ingangen, de prijs in een zin en de link naar de nieuwsbrief.

## 9. Open punten

Geen.

## Klaar wanneer

Iemand die de pagina een halve minuut bekijkt, kan navertellen wat Kordis doet en weet waar hij moet klikken. Nergens staat een prijs, een verwachte datum of een goedkeuring, en elk voorbeeld is zichtbaar een voorbeeld.
