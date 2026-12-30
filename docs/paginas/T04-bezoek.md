# T4 Bezoek

| | |
|---|---|
| Route | `/beheer/bezoek` |
| Voor wie | Pascal, als beheerder van Kordis. Niemand anders |
| Fase | MB, stap B.3. De telling zelf komt in V.17 |
| Flows | geen |

## 1. Functie

Laten zien hoe de site wordt gebruikt, met de eigen telling uit V.17 (ARCHITECTUUR 3.31). Genoeg om te zien wat werkt: welke pagina's gelezen worden, waar bezoekers vandaan komen en of ze zich aanmelden voor de pilot. Er staat nergens een persoon in, want de telling kent geen personen.

## 3. Wat erop staat

1. **Kop.** Titel, en een keuze voor de periode: 7 dagen, 30 dagen, 90 dagen. Standaard 30.
2. **Vier cijfers bovenaan**, elk met het verschil met de periode ervoor:
   - bekeken pagina's;
   - bezoeken, geteld als een eerste pagina binnen een half uur zonder herkomst van de eigen site (zie 6);
   - aanmeldingen voor de pilot, uit `pilot_applications`;
   - aanmeldingen voor de nieuwsbrief die bevestigd zijn, uit `newsletter_subscriptions`.
3. **Bekeken pagina's per dag**, als lijngrafiek over de periode.
4. **De meest bekeken pagina's**, de eerste tien, met het aantal en het aandeel. Een artikel in Backstage staat er met zijn titel.
5. **Waar bezoekers vandaan komen**: de domeinen van herkomst, de eerste tien, en Direct voor wie geen herkomst heeft.
6. **Telefoon of computer**, als verhouding.
7. **Van pagina naar aanmelding**: hoe vaak er op de knop van de pilot is geklikt, per pagina waar die knop stond.

## 4. Standen

- **Leeg.** Nog geen telling in de periode: een regel dat er nog geen bezoek is geteld.
- **Laden.** Elk blok heeft zijn eigen skelet.
- **Fout.** Een blok dat niet laadt, zegt dat en heeft een knop om het opnieuw te proberen. De rest blijft staan.

## 5. Gegevens

- Alles komt uit een functie in de database die alleen de beheerder mag aanroepen (`is_kordis_admin`). De browser leest `page_views` nooit rechtstreeks.
- De functie geeft alleen tellingen terug, nooit losse rijen.

## 6. Wat verder belangrijk is

- **Een bezoek is een schatting.** Zonder cookie weet de telling niet wie terugkomt. Een bezoek is een pagina waarvan de herkomst niet de eigen site is. Dat staat op de pagina, in een regel onder het cijfer.
- **Groen en oranje** gebruiken we hier niet: die zijn voor de uitkomst van een dossier. Het verschil met de periode ervoor is een pijl met een getal, in de gewone tekstkleur.
- **Geen datum voor modules** en geen prijs: deze pagina gaat alleen over bezoek.
- De grafiek volgt `docs/KORDIS-DESIGN.html`, in licht en donker. Gebouwd bij B.3 met `LineChart` en `ShareBar` (sinds O.41 `FillTrack`) (COMPONENTS 4.12, ARCHITECTUUR 3.48).
