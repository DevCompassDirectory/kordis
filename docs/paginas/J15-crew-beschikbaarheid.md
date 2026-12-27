# J15 Mijn crew, tab Beschikbaarheid

| | |
|---|---|
| Route | `/crew/beschikbaarheid` |
| Voor wie | eigenaar en planner van de crew-leverancier |
| Fase | MP, Planning in de kern. Nieuw |
| Flows | PL-10, PL-11 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`. De pagina zelf staat in J13.

## 1. Functie

Een kalender met wie van de crew wanneer kan. De leverancier ziet voor hij een aanvraag beantwoordt wie er vrij is, zonder iedereen te bellen.

## 2. Hoe je hier komt en waar je heen gaat

Een tab van Mijn crew (J13). Ook vanuit een aanvraag (J12), met de link Bekijk beschikbaarheid: de kalender opent dan op de dagen van de aanvraag. Een naam gaat naar het crewlid (J14), een inzet naar de aanvraag (J12).

## 3. Wat erop staat

1. **De tabs van Mijn crew:** Crew en Beschikbaarheid.
2. **De periode.** Week of Maand, met Vorige, Volgende en Vandaag. De standaard is de week.
3. **Filters:** op rol en op soort (in dienst of zzp'er).
4. **Het raster.** De crewleden als rijen, op naam. De dagen als kolommen. Per cel:

| Cel | Wat het is |
|---|---|
| Kan | er staat niets in de weg |
| Bezet | uit zijn eigen agenda's (H6) of werk elders, en bij een zzp'er ook wat hij zelf blokkeert (F5). Zonder reden |
| Onbekend | hij heeft zijn uitnodiging nog niet geaccepteerd, of hij is in dienst en heeft geen eigen agenda (H6) |
| Ingezet | hij staat op een aanvraag van jou, of op een eigen project van je onderneming: het bedrijf of het project, als link |

5. **Onder het raster**, per dag en per rol hoeveel crewleden kunnen: 3 riggers, 5 stagehands.

Op een telefoon is de weergave per dag: wie kan, wie is ingezet, wie is bezet, elk als korte lijst.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| De periode kiezen of verschuiven | blijft staan tot je de pagina verlaat |
| Filteren | idem |
| Een naam openen | naar J14 |
| Een inzet openen | naar de aanvraag (J12), of bij een eigen project naar Inplannen (J2) |

Er is geen primaire actie: de pagina is om te kijken. Toewijzen gebeurt in de aanvraag (J12). Wat iemand kan, zet hij zelf.

## 5. Standen

- **Nog geen crew.** De uitleg, met de knop naar Mijn crew.
- **Een zzp'er die niets invulde en niets heeft,** staat op Kan. De pagina zegt dat Kan betekent: je kunt hem vragen. Een zzp'er zegt daarna zelf ja of nee op zijn klus.
- **Een dag waarop hij een paar uur bezet is.** Bij een zzp'er volgt het zijn instelling in F5 (vanaf hoeveel uur). Iemand in dienst staat alleen op Bezet als hij de hele dag bezet is. In een aanvraag kijkt Kordis per shift (J12).
- **Crew leveren uit, of na opzeggen.** Leesbaar.
- **Laden, mislukt** volgens de leeswijzer.

## 6. Gegevens

Bestaand: `availability_rules`, `availability_blocks`, `network_availability` voor een zzp'er (DATABASE 9.1).

Nieuw in stap P.4, de namen zijn een voorstel: de bezette tijden uit de eigen agenda's (H6), dezelfde als in Inplannen (J2), en de functie `crew_availability` voor de onderneming en een periode. Die geeft per crewlid per dag kan, bezet, onbekend of ingezet, zonder reden en zonder uren. Ingezet geeft hij alleen voor inzet bij deze leverancier.

## 7. Wie wat mag

Eigenaar en planner van de leverancier. Hij ziet van een crewlid per dag alleen of hij kan, en zijn eigen inzet. Nooit de reden, nooit de uren, nooit bij wie hij anders werkt.

## 8. Wat verder belangrijk is

- **Bezet zegt nooit waarom.** Niet welk ander bedrijf, niet welke leverancier, niet wat er in zijn agenda staat.
- **Kordis plant niemand vanuit de kalender in.** Er is geen slepen naar een aanvraag en geen voorstel wie het best past.
- **Geen volgorde op wie het meest kan.** De rijen staan op naam.
- **Het raster moet werken met veertig mensen en een maand.**

## Klaar wanneer

Een leverancier ziet voor een aanvraag van drie dagen in een blik welke riggers kunnen, zonder te zien waarom de anderen niet kunnen.
