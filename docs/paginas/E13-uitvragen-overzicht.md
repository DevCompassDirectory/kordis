# E13 Uitvragen, overzicht

| | |
|---|---|
| Route | `/uitvragen` |
| Voor wie | eigenaar en planner. De projectleider vindt zijn uitvragen in Uitvragen van zijn eigen project (J16, E00) |
| Fase | M2. Nieuw. Planning maakt de uitvraag onderdeel van het project in stap P.2. Sinds 27-12 (ontwerp Uitvragen, ARCHITECTUUR 3.135) alleen de lijst die naar het project leidt |
| Flows | PL-1, PL-2 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

**Sinds 27-12 (ontwerp Uitvragen, ARCHITECTUUR 3.135).** Een uitvraag hoort bij een project en gaat in een keer aan zzp'ers en leveranciers. Je maakt hem in de stap Uitvragen van het project (J16), en daar staat ook wat er binnenkwam. Deze pagina is alleen nog de lijst die daarheen leidt. Uitvraag maken (E14) en Bekijk antwoorden (E15) zijn vervallen. Wat hier tot 27-12 stond, staat in de geschiedenis van git.

## 1. Functie

Per project de uitvragen die nog lopen, met wat er binnenkwam, zodat de planner ziet waar iets op hem wacht. Elke regel leidt naar Uitvragen van dat project (J16).

## 3. Wat erop staat

1. **Kop**, zonder knop. Een nieuwe uitvraag begin je in het project (J16).
2. **De lijst**, als accordeon (ARCHITECTUUR 3.102), een regel per project met een uitvraag die loopt of een concept:
   - **Dicht:** de naam van het project, de eerste dag, en rechts kort wat aandacht vraagt: nieuwe antwoorden, een ja die bijna vervalt, of een concept.
   - **Open:** per uitvraag wanneer verstuurd, de terugkoppeldag, hoeveel mensen antwoordden van hoeveel, en hoeveel plekken voorlopig bezet zijn. Met de knop Naar Uitvragen, die Uitvragen van het project opent bij die uitvraag (`/projecten/:id/uitvragen?uitvraag=<id>`).
3. **Gesloten uitvragen** staan niet in de lijst. Die vind je in Uitvragen van het project.

Een zzp'er die inhuurt heeft boven de lijst de tabs Aan mij en Van mij (F7).

## 5. Standen

- **Leeg.** De uitleg, in een kaart: je vraagt mensen uit in een project, bij de stap Uitvragen. Met Naar je projecten. Is het netwerk nog leeg, dan wijst de kaart daar eerst naar, met Naar je netwerk.
- **Een zzp'er die zelf inhuurt.** Deze pagina is de tab Van mij onder de kop Uitvragen in zijn menu, naast Aan mij (F7).
- **Na opzeggen.** Lezen kan.
- **Laden en mislukt** volgens de leeswijzer.

## 6. Gegevens

Het nieuwe model van de uitvraag (DATABASE, bouwplan U.2), met de tellingen per uitvraag. De lijst leest het in U.4.

## 8. Wat verder belangrijk is

- **In een melding of een mail staat nooit een prijs of een uitkomst.**
- **Een ja die bijna vervalt** staat ook op het Startpunt en in Uitvragen van het project (J16 3).

## 10. Open punten

1. **De pagina zelf.** In het ontwerp Uitvragen krijgt deze pagina alleen wat nodig is om te blijven werken: de lijst die naar het project leidt. Pascal bekijkt de pagina daarna apart.

## Klaar wanneer

Een planner ziet per project welke uitvraag iets van hem vraagt, en komt met een klik in Uitvragen van dat project.
