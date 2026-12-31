# E5 Project bewerken

| | |
|---|---|
| Route | `/projecten/:id/bewerken` |
| Voor wie | eigenaar, planner en de projectleider van dit project |
| Fase | M2. Nieuw. Planning laat in stap P.2 de periode de dagen in Dagen volgen (hoofdstuk 10) |
| Flows | KE-8, KE-15 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

De gegevens van het project aanpassen: de naam, de locatie, de periode, de projectleider. Wat met een persoon is afgesproken, verandert hier nooit.

## 3. Wat erop staat

Het formulier van Project aanmaken (E3), ingevuld. Met de knoppen Opslaan en Annuleren.

## 5. Standen

- **De periode inkorten terwijl er klussen buiten de nieuwe periode vallen.** Opslaan kan niet. De pagina zegt welke klussen het zijn. Die moet hij eerst annuleren en opnieuw uitnodigen.
- **De periode verlengen.** Kan altijd. De klussen blijven zoals ze zijn.
- **Het werkland wijzigen.** Raakt alleen rollen die nog worden gemaakt. Bestaande rollen houden hun eigen werkland.
- **De naam of de locatie wijzigen na vastgelegde dossiers.** Kan. De vastgelegde dossiers en de getekende documenten houden de naam en de locatie van toen.
- **Projectleider.** Het veld Projectleider is voor hem niet zichtbaar.
- **Gearchiveerd.** Niet te bewerken. Eerst uit het archief halen.

## 6. Gegevens

`projects` en `project_leads`. Elke wijziging staat in de historie (E4.4).

## 8. Wat verder belangrijk is

- **Een verstuurde klus wijzigt nooit** (FLOWS KE-15). Een andere rol of een andere prijs voor een persoon: annuleren en opnieuw uitnodigen. Andere dagen gaan sinds O.47b via Verplaatsen in Opzet (J1), en worden opnieuw gevraagd. Deze pagina raakt alleen het project.
- **Wat is vastgelegd, is bevroren.** De bundel van een vastgelegd dossier toont het project zoals het toen was.
- **De zzp'ers op het project krijgen een melding** als de naam, de locatie of de periode verandert.

## 10. Met Planning (P.2, 24-12)

Planning hoort bij de kern (MASTERPLAN besluit 33). De periode bepaalt welke dagen er in Dagen (J1) staan.

- **Een langere periode** zet de nieuwe dagen leeg in Dagen, nog zonder shifts. Wat er al stond, blijft.
- **Een kortere periode** kan niet als er mensen op shifts van de dagen staan die wegvallen. De pagina zegt wie, en op welke dagen. Staan er alleen shifts zonder mensen, dan gaan die dagen met hun shifts weg, na een bevestiging die zegt hoeveel shifts het zijn.
- **Een dag buiten de periode** toevoegen in Dagen (J1) vraagt eerst of de periode groter wordt. Dan geldt wat hierboven staat bij een langere periode.

## De stand (O.42, 31-12)

Eigenaar en planner wisselen tussen Optie en Bevestigd door je opdrachtgever, tot de planning is bevestigd. Daarna staat de keuze er niet meer.

## Klaar wanneer

Een planner past de locatie van een project aan, de mensen op het project weten het, en geen vastgelegd dossier is veranderd.
