# T5 Berichten

| | |
|---|---|
| Route | `/beheer/berichten` (de lijst), `/beheer/berichten/nieuw` (een nieuw bericht) en `/beheer/berichten/:folder/:slug` (bewerken; de soort staat in het adres, ARCHITECTUUR 3.49) |
| Voor wie | Pascal, als beheerder van Kordis. Niemand anders |
| Fase | MB, stap B.4 |
| Flows | geen |

## 1. Functie

Een artikel in Backstage maken of bewerken zonder de code aan te raken. Het artikel blijft een Markdown-bestand in `content/`, zodat het vooraf gebouwd wordt, zoekmachines het lezen en de controle op bron en controledatum blijft gelden (ARCHITECTUUR 3.26 en 3.31).

## 3. Wat erop staat

**De lijst**

1. Alle artikelen uit `content/uitleg/` en `content/blog/`, met titel, categorie, datum of nagekeken op, en of het verouderd is.
2. Een knop Nieuw bericht, en per artikel Bewerken.

**Een bericht**

1. **De kop als velden:** titel, omschrijving, categorie, datum, of het over regels gaat, het artikel in Uitleg waar het naar verwijst, en de bronnen (naam, link, geraadpleegd op). Bij een uitleg: versie en nagekeken op. Het adres volgt uit de titel en is daarna niet meer te wijzigen.
2. **De tekst** in Markdown, met naast elkaar het schrijven en een voorbeeld zoals het op de site komt, met de blokken Wat niet vaststaat en Zo werkt dit in Kordis.
3. **Opslaan.** De functie `save-post` controleert de kop met hetzelfde schema als het bouwen. Klopt het, dan zet ze het bestand in de repo, met een commit op naam van Kordis. Vercel bouwt de site opnieuw. De pagina zegt dat het bericht binnen enkele minuten live staat.
4. **Een concept.** Een bericht met `draft: true` in de kop wordt niet gebouwd en staat alleen in de lijst van het beheer.

## 4. Standen

- **Opslaan lukt niet** omdat de kop niet klopt: de velden die ontbreken, met wat er mis is. Er wordt niets opgeslagen.
- **Opslaan lukt niet** bij GitHub: wat er is ingevuld blijft staan, met een knop om het opnieuw te proberen.
- **Iemand anders heeft het bestand intussen gewijzigd**: de functie weigert, en de pagina laadt de nieuwe versie.

## 5. Gegevens

- `save-post` mag alleen door de beheerder worden aangeroepen. Ze schrijft alleen in `content/uitleg/` en `content/blog/`, nooit elders.
- De sleutel van GitHub staat alleen als geheim in Supabase, nooit in de browser (BOUWPLAN 7, de poort De sleutel van GitHub). GitHub kan een sleutel niet tot een map beperken: de functie bewaakt het pad (ARCHITECTUUR 3.49).
- Een juridische tekst in `content/juridisch/` is hier niet te bewerken: die heeft een versie en een vingerafdruk (ARCHITECTUUR 3.30).

## 6. Wat verder belangrijk is

- De verboden woorden en de gedachtestreepjes uit CLAUDE.md worden bij Opslaan gemeld, net als in de tests.
- Een afbeelding uploaden komt later. Een bericht heeft nu het getekende beeld van Backstage.
