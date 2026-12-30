# E3 Project aanmaken

| | |
|---|---|
| Route | `/projecten/nieuw` |
| Voor wie | eigenaar, planner, projectleider, en een zzp'er die zelf inhuurt |
| Fase | M2. Nieuw. Planning verandert het na opslaan en voegt dupliceren toe in stap P.2 |
| Flows | KE-1, KE-3 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

Een project maken met zo weinig mogelijk velden, en daarna meteen door naar de rollen. Het project is dun: het is de plek waar mensen, rollen en documenten bij elkaar komen.

## 2. Hoe je hier komt en waar je heen gaat

Van het Startpunt of het overzicht. Na het opslaan naar het project op stap 1, Opzet (E4.6), omdat de eerste vraag daarna is: wat heb je nodig.

## 3. Wat erop staat

| Veld | Verplicht | Opmerking |
|---|---|---|
| Naam | ja | |
| Periode | ja | de eerste en de laatste dag, inclusief op- en afbouw |
| Locatie en plaats | nee | |
| Werkland | ja | staat op Nederland. Een ander land zet later de regels voor het buitenland aan |
| Eigen referentie | nee | het projectnummer van het bedrijf zelf |
| Eindklant | nee | alleen ter informatie |
| Projectleider | nee | alleen zichtbaar voor eigenaar en planner. Een of meer collega's |
| Projectleider op locatie | nee | naam, telefoon en e-mail, vrij in te vullen: een collega of iemand buiten Kordis. Voor iedereen die het project mag wijzigen. De mensen op het project zien het pas als ze de klus hebben geaccepteerd (ARCHITECTUUR 3.98) |

De knop Project aanmaken, en Annuleren.

De velden staan in drie kaarten: Het project, Waar en Wie er leidt. Wat bij elkaar hoort staat naast elkaar in twee even brede kolommen: de eerste en de laatste dag, eigen referentie en eindklant, locatie en plaats, telefoon en e-mail. Zo eindigen alle velden op dezelfde rechterrand. De naam van een groep (Periode, Projectleider op locatie) ziet eruit als het label van een veld, met (optioneel) tussen haakjes. Project aanmaken en Annuleren staan onder het formulier, links, en op een telefoon in de balk onderaan. Bij Project bewerken (E5) staat er Opslaan, en geen ondertitel: de weg terug noemt het project al.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Project aanmaken | `create_project`. Maakt een projectleider het project, dan wordt hij er in dezelfde handeling leider van |

## 5. Standen

- **De einddatum ligt voor de begindatum.** De melding staat bij het veld.
- **Geen recht om in te huren.** Na opzeggen, of een zzp'er die Zelf mensen inhuren niet aan heeft: geen formulier, maar de uitleg en de weg naar H4.
- **Weggegaan met ingevulde velden.** De pagina vraagt of hij wil weggaan.
- **Mislukt.** Een melding, alles blijft staan.

## 6. Gegevens

`create_project` (DATABASE 5.6), die `can_hire` controleert. `projects` en `project_leads`.

## 8. Wat verder belangrijk is

- **Zeven velden, drie verplicht.** Projectdagen, shifts en budget komen met Planning als tabs erbij.
- **Het werkland van het project is een uitgangspunt.** Het werkland dat telt voor de regels staat bij de rol, zodat een project in twee landen kan.
- **Een project uit een ander project** (dupliceren) komt met Planning. Wel in de kern: bij het maken van een rol kiest hij een rol die het bedrijf eerder gebruikte.
- **Een project zonder mensen kost niets en telt nergens mee.**

## 10. Met Planning (P.2, 24-12)

Planning hoort bij de kern (MASTERPLAN besluit 33). De flow van de planner loopt vanaf hier zonder het project te verlaten: Project aanmaken, dan de vier stappen Opzet, Uitvragen, Inplannen en Rond maken (E4, sinds 27-12).

- **Na het opslaan** opent het project op Opzet, met de vier stappen erboven (E4): 1 Opzet, 2 Uitvragen, 3 Inplannen, 4 Rond maken.
- **De periode zet de dagen klaar.** Elke datum van de periode staat daarna in Dagen (J1), nog zonder shifts.
- **Een project uit een ander project** (PL-12). In het menu van een project staat Dupliceren. Dat opent dit formulier met de velden van het oude project ingevuld, behalve de periode, en een blok Wat gaat mee: de rollen met hun antwoorden, de dagen en shifts met wat nodig is, en, als die module er is, het materiaal. De dagen schuiven mee naar de nieuwe periode. Namen, klussen en dossiers gaan nooit mee. Na opslaan staat de planner op Inplannen, met alleen open plekken. Gebouwd in P.18 (26-12): het adres is `/projecten/nieuw?van=<id>`, de antwoorden van een rol komen mee als voorstel dat de planner per rol in een keer bevestigt (ARCHITECTUUR 3.125).
- **Projectdagen, shifts en budget** uit hoofdstuk 8 zijn Dagen en shifts, in Opzet. Het budget is daar het aantal mensen per rol per shift, geen bedrag (J1 8).

## De stand (O.42, 31-12)

Eigenaar en planner kiezen Optie of Bevestigd door je opdrachtgever. Optie staat voor, ook bij Dupliceren. Een projectleider ziet de keuze niet en begint altijd met een optie.

## Klaar wanneer

Een planner maakt in een halve minuut een project en staat daarna op de plek waar hij de eerste rol toevoegt.
