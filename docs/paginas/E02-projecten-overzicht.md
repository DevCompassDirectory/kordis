# E2 Projecten, overzicht

| | |
|---|---|
| Route | `/projecten` |
| Voor wie | eigenaar, planner, projectleider, en een zzp'er die zelf inhuurt |
| Fase | M2. Nieuw |
| Flows | KE-11, KE-16 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

Het project vinden waar je aan werkt.

## 3. Wat erop staat

1. **Kop** met de titel en de knop Project aanmaken.
2. **Tabs:** Lopend en komend, Geweest, Archief.
3. **Een zoekveld**, en een keuze voor de periode.
4. **De lijst**, als accordeon (ARCHITECTUUR 3.102). Dicht: de naam en de referentie, de periode en de plaats, en rechts wat op je wacht. Open: de plekken, de dossiers, wat op je wacht, de projectleider, en de knop Project openen. Per project:

| Onderdeel | Opmerking |
|---|---|
| Naam en eigen referentie | |
| Periode en plaats | met het werkland als dat niet Nederland is |
| Plekken | met shifts: hoeveel plekken bezet zijn, van het totaal. Zonder shifts: hoeveel mensen er zijn ingehuurd. Zoals de stap Inplannen telt (E4 7) |
| Dossiers | hoeveel dossiers compleet zijn, van het totaal, als er dossiers zijn. Zoals de stap Rond maken telt (E4 7) |
| Wat aandacht vraagt | een getal met een woord: 2 wachten op jou. Wat in Inplannen en in Rond maken op je wacht, samen (E4 7). Leeg als er niets is |
| Projectleider | de naam, als er een is |

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Een project openklappen | toont de gegevens, op dezelfde pagina |
| Project openen | naar E4 |
| Project aanmaken | naar E3 |

## 5. Standen

- **Leeg.** Nog geen projecten. De pagina zegt wat een project is: de plek waar je de mensen voor een klus bij elkaar zet. Met de knop.
- **Niets gevonden** na zoeken: een regel, met de knop om het zoeken te wissen.
- **Projectleider.** Alleen zijn eigen projecten.
- **Losse inhuur.** Wie iemand inhuurt zonder eerst een project te maken, krijgt vanzelf een project met een standaardnaam: de naam van de persoon en de periode. Het staat gewoon in de lijst en is te hernoemen (DATABASE 5.1).
- **Mensen die een zzp'er meeneemt op een klus van een ander** staan op het project van dat bedrijf en bij zijn eigen klus (F4), niet in deze lijst.
- **Laden en mislukt** volgens de leeswijzer.

## 6. Gegevens

`projects` van de onderneming waarvoor hij werkt, met tellingen uit `bookings`, `dossiers` en de plekken van de shifts (`shift_assignments`).

## 8. Wat verder belangrijk is

- **Geen kleur per project.** De telling is een telling.
- **De volgorde is de startdatum**, het eerstvolgende bovenaan.
- **Op een telefoon** hetzelfde accordeon; de naam en de periode passen op een regel elk.

## De stand (O.42, 31-12)

Elke rij heeft de stand: Optie, Voorlopig of Vast. Open staat onder Plekken een balk met vast en voorlopig. In het archief staat geen stand.

## Klaar wanneer

Een planner met veertig projecten in een seizoen vindt het juiste project in een paar tellen.
