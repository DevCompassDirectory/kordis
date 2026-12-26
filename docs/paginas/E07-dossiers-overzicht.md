# E7 Dossiers, overzicht

| | |
|---|---|
| Route | `/dossiers` |
| Voor wie | eigenaar en planner. Een projectleider ziet de dossiers van zijn eigen projecten |
| Fase | M2. Nieuw |
| Flows | KE-10, KE-11 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

Alle dossiers van het bedrijf, over alle projecten heen. Deze pagina is er voor twee momenten: het dagelijkse overzicht van wat nog niet af is, en de dag dat er een vraag van de Belastingdienst komt en hij alles van een persoon of een periode bij elkaar wil hebben.

## 3. Wat erop staat

1. **Kop** met de titel en de knop Exporteren.
2. **Zoeken en filteren:** op naam van de persoon, op project, op periode, op stand (concept, vastgelegd, ingetrokken) en op uitkomst.
3. **De lijst.** Per dossier:

| Onderdeel | Opmerking |
|---|---|
| De persoon en zijn onderneming | |
| Het project en de dagen | |
| De rol of rollen | |
| De stand | Concept, Vastgelegd met de datum, Ingetrokken |
| De uitkomst | Zelfstandig, Aandachtspunten of Twijfel. Bij een concept zonder uitkomst leeg |
| De bevestiging | getekend door beide, of op wie het wacht |

4. **Een telling boven de lijst** van wat er is geselecteerd: 34 dossiers, 31 vastgelegd.

**Hoe de lijst staat (26-12).** Boven de vier kolommen een rustige kop: Persoon, Project en dagen, Stand, Uitkomst. De persoon heeft een avatar voor de naam, zoals in elke lijst met mensen, en de dagen staan als 11-01 tot en met 18-01-2027. Onder 980 pixels breed begint alles onder de naam, zoals op een telefoon, en de kop valt weg: naast het menu hebben de vier kolommen te weinig ruimte (ronde twee). Een lege lijst staat in een kaart. Na opzeggen staat de melding onder de titel. Filter en Wis de filters blijven naast elkaar staan; is er geen plaats naast het zoekveld, dan gaan ze samen naar de volgende regel. Het paneel van Filter steekt nooit buiten de rechterrand van de pagina.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Een dossier openen | naar E8 |
| Exporteren | de bundels van de dossiers in de selectie, in een bestand. Alleen vastgelegde dossiers. Alleen eigenaar en planner |

## 5. Standen

- **Leeg.** Nog geen dossiers. De pagina zegt dat een dossier ontstaat wanneer je iemand inhuurt, met de knop naar de projecten.
- **Niets gevonden.** Een regel, met de knop om de filters te wissen.
- **Een grote export.** Meer dan twintig dossiers: het bestand wordt op de achtergrond gemaakt. De pagina zegt dat het klaarstaat zodra het af is; dan komen er een melding en een mail met een link terug naar deze pagina. Meer dan tweehonderd kan niet in een keer: de pagina zegt het.
- **Na opzeggen.** De pagina werkt volledig, ook de export.
- **Een zzp'er die zelf inhuurt.** De dossiers die hij als opdrachtgever maakte. Zijn eigen dossiers als opdrachtnemer staan bij zijn klussen.
- **Laden en mislukt** volgens de leeswijzer.

## 6. Gegevens

`dossiers` met de klus, de rollen, het project en de kaart van de persoon, via `dossier_overview` (migratie 0058). De filters staan in het adres. Export via `export-dossier`, in de bucket `exports`, met de vastgelegde dossiers van de hele selectie (ARCHITECTUUR 3.79).

## 8. Wat verder belangrijk is

- **Dit is de enige lijst waar de uitkomst in staat.** Hier is de uitkomst de inhoud. Op een project, bij een persoon en in het netwerk staat hij nooit.
- **Geen totaal per uitkomst en geen grafiek.** Kordis telt geen Twijfel op tot een cijfer over het bedrijf.
- **Filteren op een persoon toont geen oordeel over die persoon.** Het toont zijn dossiers, elk over een klus.
- **Ingetrokken dossiers staan er**, standaard onder een filter. Een ingetrokken dossier met het nieuwe dossier dat ervoor in de plaats kwam, verwijzen naar elkaar.
- **Exporteren werkt altijd**, ook zonder abonnement. Dat is een belofte van het product.

## 9. Open punten

1. **Filteren op uitkomst.** Het is handig om alle dossiers met Twijfel te vinden. Het maakt ook een lijst die bij een controle opgevraagd kan worden. Ons voorstel: het filter is er. Het bedrijf heeft de dossiers hoe dan ook. Zo gebouwd in 2.17.

## Klaar wanneer

Een eigenaar vindt alle dossiers van een persoon over twee jaar in een zoekopdracht en heeft ze met een knop als bundels in handen.
