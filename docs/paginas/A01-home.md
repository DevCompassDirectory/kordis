# A1 Home

| | |
|---|---|
| Route | `/` |
| Voor wie | iemand die Kordis nog niet kent, vaak via een doorgestuurde link |
| Fase | O. Opnieuw gebouwd naar homepage E op 29-12 in O.16 en O.17, en naar homepage F in O.17b |
| Flows | SI-1, KE-1 |

## 1. Functie

In een halve minuut duidelijk maken dat Kordis planning en afspraken is voor de evenementensector: je vraagt je netwerk in een keer wie er kan, zet mensen op hun plek en legt per klus vast hoe jullie werken. Daarna brengt Home de bezoeker naar de aanmelding voor de pilot of naar de pagina die bij hem past.

## 2. Hoe je hier komt en waar je heen gaat

Van een link in een bericht, een zoekmachine of een visitekaartje. Daarna naar de aanmelding (A10a, na de pilot A10), naar Inloggen (C1), of via de kop en de voet naar Zo werkt het, Voor bedrijven, Voor zzp'ers en Prijzen.

## 3. Wat erop staat

In de volgorde van homepage F (`proef/bezoeker/home-F.html`, OMBOUWPLAN O.17b). De teksten staan in TEKSTEN-SITE 2.

1. **De opening**, links uitgelijnd (`intro-split`). De titel in twee regels, Planning voor evenementen, / zonder rondje bellen., over de hele breedte. Daaronder links de inleiding en rechts Meld je aan als pilot, Bekijk hoe het werkt (naar `#hoe`) en de regel over de pilot. Daaronder Inplannen van Festival Zuid in een venster op een lila vlak (`TeamWindow`), met de telefoon van een zzp'er die de vraag van Meers met ja op twee dagen beantwoordt. Het venster kantelt bij het scrollen rechtop.
2. **Gebouwd vanuit de praktijk.** Een zin over wie Kordis maakt, vroeg op de pagina.
3. **Herken je dit?** (`#herken`). Drie momenten: je vraagt het tien keer, twee klussen op een dag, iemand is ziek en je belt de lijst af. Bij elk een gesprek dat zich afspeelt als het in beeld komt. Daarna de zin Met Kordis staat het op een plek., die woord voor woord oplicht.
4. **Iemand ziek? Je vraagt het in een keer** (`#ziek`). Een werkend voorbeeld dat niets verstuurt: Sven meldt zich ziek, zijn plek wordt open, en je neemt Tom, die hij voordraagt, of je vraagt de plek uit en kiest Lotte uit de antwoorden. Drie stappen: Afmelding, Oplossen, Rond.
5. **Zo komt een project rond** (`#hoe`). Vier stappen, Opzet, Uitvragen, Inplannen en Dossiers. De laatste is kort en verwijst naar het dossier verderop. Op een groot scherm met beweging blijft een venster van Festival Zuid staan. Anders heeft elke stap zijn eigen venster in de eindstand.
6. **Meld je aan als pilot**, nog een keer, met Tijdens de pilot betaal je niets.
7. **Je weet tot wanneer een ja geldt.** De ja van Mark Jansen, vast tot di 12 jan.
8. **Jij beoordeelt. Kordis legt vast.** Een donkere band met de belofte, de overgang van plannen naar vastleggen.
9. **Per klus vastgelegd hoe jullie werken** (`#dossier`). Vier punten en een dossierkaart waarin de dertien vragen vollopen, drie antwoorden verschijnen, de uitkomst Zelfstandig en de handtekening met het bewijsblad. Daaronder de andere twee uitkomsten.
10. **Al je projecten in een week** (`#planbord`). Het Planbord, met Daan op vr 15 jan op twee projecten tegelijk.
11. **Wat een pilotbedrijf zegt.** Staat er pas als Pascal een echte uitspraak heeft; tot dan niets.
12. **Iedereen ziet zijn eigen deel** (`#wie`). Vier rollen, elk met wat die rol ziet: het Startpunt van de planner, de agenda van een zzp'er, een aanvraag bij een eigen ploeg, de shifts en het paspoort van eigen personeel.
13. **Doe mee aan de pilot** (`#pilot`). `PilotEnd` met de regel van Home, Meld je aan als pilot en Inloggen.

Daarna de voet.

## 4. Wat je er kunt doen

- Meld je aan als pilot, in de opening, na de rondleiding en in de afsluiting, naar `/pilot`. Na de pilot heet de knop Maak een account en gaat hij naar `/registreren`. De drie plekken tellen als `home-hero`, `home-mid` en `home-end`.
- Bekijk hoe het werkt scrollt naar `#hoe`.
- Het voorbeeld Iemand ziek doorklikken, met de muis en met het toetsenbord. Na elke klik staat de focus op de eerste knop van de nieuwe stand.
- Inloggen naar `/inloggen`.

## 5. Standen

- **Geen gegevens.** De pagina haalt niets op. De voorbeelden zijn vast, met verzonnen namen, en dragen het woord Voorbeeld.
- **Minder beweging, een klein scherm of geen script.** Alles staat in de eindstand: de gesprekken, de telefoon, elke stap van de rondleiding met zijn eigen venster, het dossier vol, en onder elke rol zijn eigen scherm.
- **Het dossier en de rollen lopen mee met het scrollen** vanaf 900 bij 640 pixels met beweging, en alleen als ze in het scherm passen. Anders staan ze onder elkaar.
- **Na het laden** gaat de pagina nog een keer naar het anker in het adres.
- **Tijdens de pilot** zegt de opening dat we tot oktober 2027 met uitgenodigde bedrijven werken, en zeggen de knop halverwege en de afsluiting dat je tijdens de pilot niets betaalt. Na de pilot staat er geen woord over de pilot.

## 8. Wat verder belangrijk is

- **Het ontwerp** is homepage F, de stijl van E, in `claude/KORDIS-DESIGN-SITE.md`.
- **Geen prijs en geen modules.** Home noemt geen bedrag en geen module die later komt. De prijs staat op Prijzen (A8), wat later komt op Functies (A2).
- **Kleur.** Groen, oranje en rood staan alleen in het dossier. Twee keer ingepland is een donkere lijn met een klein teken.
- **Op een telefoon** is de opening links uitgelijnd en staat de telefoon half over het venster, staan tekst en gesprek onder elkaar, schuift het bord opzij en staat onder elke rol zijn scherm.
- **Weg van Home** sinds O.17b: Zoals nu / Met Kordis en Meldt iemand zich af. Die zijn vervangen door Herken je dit? en Iemand ziek?.
- **Weg van Home** sinds O.16: de feiten over het probleem (die gaan in O.19 naar Mensen en dossiers), de kaarten naar Mensen en dossiers, Waar Kordis naartoe gaat, de twee ingangen, de prijs in een zin en de link naar de nieuwsbrief.

## 9. Open punten

Geen.

## Klaar wanneer

Iemand die de pagina een halve minuut bekijkt, kan navertellen wat Kordis doet en weet waar hij moet klikken. Nergens staat een prijs, een verwachte datum of een goedkeuring, en elk voorbeeld is zichtbaar een voorbeeld.
