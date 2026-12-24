# E4 Projectdetail

| | |
|---|---|
| Route | `/projecten/:id`, opent op de tab Mensen |
| Voor wie | eigenaar, planner en de projectleider van dit project |
| Fase | M2. Nieuw. Planning verandert de tabs en de kop in stap P.2 |
| Flows | KE-3, KE-8, KE-16 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

Alles rond een project op een plek. De pagina zelf is de kop en de tabs. De inhoud staat in de zes tabs, elk met een eigen document.

## 3. Wat erop staat

1. **Kop.** De naam, de periode, de plaats en het werkland. De eigen referentie en de eindklant als die er zijn. De projectleider.
2. **De telling.** Hoeveel mensen er op staan en hoeveel dossiers compleet zijn, in woorden: 12 van de 14 dossiers compleet.
3. **De knoppen:** Persoon inhuren als primaire actie, en een menu met Bewerken, Archiveren en Exporteer alle dossiers.
4. **De tabs.**

| Tab | Wat erin staat | Document |
|---|---|---|
| Mensen | wie er op het project staat, met een status en een knop per persoon | E4.1 |
| Rollen | de rollen van dit project, met hun eisen en antwoorden | E4.6 |
| Documenten | wat iedereen op het project moet tekenen | E4.2 |
| Buitenland | per persoon de stand en de termijnen. Alleen zichtbaar als een rol een ander werkland heeft | E4.3 |
| Keten | wie mensen meebrengt en wie dat zijn. Alleen zichtbaar als er een keten is | E4.5 |
| Historie | alles wat er op het project is gebeurd. Alleen voor eigenaar en planner | E4.4 |

Bij een tab staat een getal als er iets op hem wacht.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Persoon inhuren | naar E6. Zijn er nog geen rollen, dan maakt hij de rol in dezelfde stap |
| Bewerken | naar E5 |
| Archiveren | na een bevestiging. Het project gaat naar het archief en blijft leesbaar. Kan niet zolang er een klus loopt of op een antwoord wacht |
| Exporteer alle dossiers | eerst een venster met `project.export.note`, dan een bundel per vastgelegd dossier, in een bestand, via `export-dossier`. Alleen eigenaar en planner. Nog niets vastgelegd: `project.export.empty` (ARCHITECTUUR 3.78) |

## 5. Standen

- **Nieuw project, geen rollen en geen mensen.** De pagina opent op Rollen, met de uitleg van de eerste stap.
- **Projectleider van een ander project.** De pagina bestaat voor hem niet (I1).
- **Gearchiveerd.** Een regel bovenaan. Alles leesbaar, geen knoppen die iets maken.
- **Na opzeggen.** Alles leesbaar, exporteren kan, Persoon inhuren is uitgeschakeld met de uitleg.
- **Laden, mislukt en niet gevonden** volgens de leeswijzer.

## 6. Gegevens

`projects`, `project_leads`, tellingen uit `bookings` en `dossiers`. Archiveren zet `archived_at`.

## 8. Wat verder belangrijk is

- **Elke tab heeft een eigen adres.** Een link naar de tab Buitenland van een project kan in een melding of een mail staan.
- **Modules voegen tabs toe**, geen eigen omgeving: Planning, Uren, Materiaal. De rij met tabs moet dat aankunnen, ook op een telefoon.
- **De volgorde van de tabs wijkt af van de nummering** in de paginalijst. Rollen staat tweede, omdat het werk daar begint.
- **De telling is nooit een oordeel.**

## 10. Met Planning (P.2, 24-12)

Planning hoort bij de kern (MASTERPLAN besluit 33). De planner doet alles vanuit het project, in een makkelijke flow van het aanmaken tot het uitnodigen van eigen mensen, zzp'ers en crew (BOUWPLAN MP).

**De stappenbalk.** Onder de kop staan de twee stappen van het werk: 1 Project, 2 Inhuur. Bij elke stap staat of hij klaar is, in woorden: 3 rollen, 4 dagen met 9 shifts; 38 van de 42 plekken bezet. De balk staat er tot de planning is bevestigd. Daarna is hij een regel: Planning bevestigd op 12-03, met een link naar Inhuur. Besloten op 24-12 (ARCHITECTUUR 3.98): eerst waren dit drie stappen, Rollen, Dagen en Team.

**De tabs, in deze volgorde:**

| Tab | Wat erin staat | Document |
|---|---|---|
| Project | alles wat het project nodig heeft voor er iemand komt: bovenaan de rollen (E4.6), daaronder Dagen en shifts (J1). `/projecten/:id/dagen` opent deze tab bij Dagen en shifts | E4.6, J1 |
| Inhuur | mensen op de shifts zetten: eigen mensen, netwerk, uitvraag, crew. Vervanging bij een afmelding. Antwoorden, tegenvoorstellen, overzicht en bevestigen | J2 |
| Mensen | per persoon de stand en het dossier, zoals nu | E4.1 |
| Chat | de chat van het project | J4 |
| Documenten | zoals nu | E4.2 |
| Buitenland, Keten | zoals nu, alleen als het speelt | E4.3, E4.5 |
| Historie | zoals nu | E4.4 |

**De kop.**

- **De telling** wordt: 38 van de 42 plekken bezet, 2 gevraagd, 2 open, en 12 van de 14 dossiers compleet. De plekken tellen zoals in Inhuur (J2 3). Beide in woorden, nooit een kleur.
- **De projectleider op locatie**, als die is ingevuld: Op locatie: naam, telefoon, e-mail (E3).
- **De primaire actie** is de volgende stap die nog niet klaar is, als je niet al op die tab bent: Rollen toevoegen, Dagen invullen, of Iemand inplannen (naar Inhuur). Persoon inhuren zonder shifts blijft bereikbaar in het menu, voor een klus zonder planning.
- **In het menu** komt Dupliceren erbij (E3, PL-12).

**De standen.** Een nieuw project opent op Project, zoals nu. Een project met rollen en dagen opent op Inhuur. Een project met een bevestigde planning opent op Mensen.

**Wat niet verandert.** Elke tab heeft een eigen adres. Bij een tab staat een getal als er iets op hem wacht: bij Inhuur de antwoorden, voorstellen en afmeldingen.

## Klaar wanneer

Een planner ziet in de kop hoe het project ervoor staat en komt met een klik bij wat op hem wacht.
