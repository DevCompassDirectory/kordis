# E13 Uitvragen, overzicht

| | |
|---|---|
| Route | `/uitvragen` |
| Voor wie | eigenaar en planner. De projectleider maakt en leest een uitvraag in Inhuur van zijn eigen projecten (10, E00) |
| Fase | M2. Nieuw. Planning maakt de uitvraag onderdeel van het project in stap P.2 |
| Flows | KE-23 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

Alle uitvragen van het bedrijf, met per uitvraag hoe ver het is: wie heeft geantwoord, en wat er nog toegewezen moet worden.

## 3. Wat erop staat

1. **Kop** met de knop Uitvraag maken.
2. **Tabs:** Concept, Loopt, Gesloten.
3. **De lijst.** Per uitvraag:

| Onderdeel | Opmerking |
|---|---|
| De titel | of, zonder titel, de periode en het aantal projecten |
| Verstuurd op, en tot wanneer hij terugkoppelt | |
| Antwoorden | 9 van 14 hebben geantwoord |
| Plekken | 11 van 18 toegewezen |
| Wat aandacht vraagt | de termijn loopt morgen af, of 3 antwoorden om toe te wijzen |

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Een uitvraag openen | een concept naar E14, de rest naar E15 |
| Uitvraag maken | naar E14 |

## 5. Standen

- **Leeg.** De uitleg: stuur een lijst met projecten naar je netwerk en zie wie waar kan. Met de knop. Is het netwerk nog leeg, dan wijst de pagina daar eerst naar.
- **Een termijn is verstreken zonder dat alles is toegewezen.** De uitvraag staat bovenaan, met wat dat betekent: de toezeggingen gelden niet meer.
- **Een zzp'er die zelf inhuurt.** Deze pagina is de tab Van mij onder de kop Uitvragen in zijn menu, naast Aan mij (F7).
- **Na opzeggen.** Lezen kan. Een nieuwe uitvraag niet.
- **Laden en mislukt** volgens de leeswijzer.

## 6. Gegevens

`inquiries` met tellingen uit `inquiry_recipients`, `inquiry_items` en `inquiry_responses` (DATABASE 5.10).

## 8. Wat verder belangrijk is

- **Een uitvraag is voor mensen, een offerteaanvraag voor leveranciers.** Dat laatste komt met een module en staat hier niet.
- **De termijn is een belofte aan de zzp'er.** Een uitvraag waarvan de termijn nadert, staat op het Startpunt.

## 10. Met Planning (P.2, 24-12)

De uitvraag wordt onderdeel van het project (ARCHITECTUUR 3.89). Je begint hem in Inhuur (J2), met de shifts van dat project, en je kunt andere projecten erbij zetten zoals nu (KE-23). Deze pagina blijft de lijst van alle uitvragen.

- **Uitvraag maken** opent eerst de keuze van een project. Daarna het paneel in Inhuur van dat project.
- **Een uitvraag openen** gaat naar Inhuur van het project. Gaat hij over meer projecten, dan opent een korte lijst met per project hoeveel plekken er zijn toegewezen, met een link naar Inhuur van dat project.
- **De regels** van een uitvraag per shift zijn shifts of dagen met een rol en een aantal.
- **Een project zonder shifts** houdt de uitvraag per periode: de keuze van een project gaat dan naar E14, en openen naar E15, zoals boven. Een uitvraag is nooit gemengd (ARCHITECTUUR 3.104).
- **De lijst** blijft van eigenaar en planner. Een projectleider vindt zijn uitvragen in Inhuur van zijn project.

## Klaar wanneer

Een planner ziet welke uitvraag vandaag iets van hem vraagt.
