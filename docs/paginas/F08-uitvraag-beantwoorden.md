# F8 Uitvraag beantwoorden

| | |
|---|---|
| Route | `/mijn-uitvragen/:id`. De route blijft zoals hij was |
| Voor wie | de zzp'er met een account |
| Fase | MP, Planning in de kern. Herschreven op 27-12 voor het ontwerp Uitvragen (ARCHITECTUUR 3.135). De vorige versie, met Kan ik deels en de afspraak per project, vervalt |
| Flows | PL-1, PL-2 |

## 1. Functie

Dezelfde uitvraag als de link (D4), in de app. Het verschil is dat de app zijn agenda kent en dus per shift kan laten zien waar hij botst met wat hij al heeft.

## 2. Hoe je hier komt en waar je heen gaat

Van het overzicht (F7), een melding, of doorgestuurd vanaf de link (D4) als hij is ingelogd. Na het akkoord van het bedrijf naar de klus (F4).

## 3. Wat erop staat

Wat er op D4 staat, met dezelfde bouwstenen: wie het vraagt, het project, het bericht, de terugkoppeldag, wat een ja betekent, per dag de shifts met de tijden, de plek en de rol, per shift Ja, Nee of Ja, op andere tijden, de kaart Je voorwaarden en Antwoord versturen. Daarbij:

1. **Per shift een aanwijzing uit zijn agenda.** Vrij, of botst met een klus, een blokkade, een vastgehouden shift voor een ander bedrijf of een afspraak in zijn eigen agenda, met de naam van die agenda. Een klus en een afspraak tellen op de tijd van de shift, een blokkade per dag. Onder de lijst de regel dat alleen hij dit ziet.
2. **Een kleine kalender naast de lijst** op een breed scherm, met de dagen van de uitvraag en wat er al staat.

## 4. Wat je er kunt doen

Zoals op D4 4: per shift ja, nee of ja op andere tijden, Alles ja en Alles nee, de voorwaarden bij de eerste ja, versturen, en aanpassen of intrekken zolang het bedrijf op die shift geen akkoord gaf en de ja niet is vervallen. Hij is al ingelogd, dus er komt geen stap voor een account.

## 5. Standen

De standen van D4 5, en:

- **Twee shifts op dezelfde tijd.** Hij kan op beide ja zeggen. De pagina wijst erop en het bedrijf ziet het ook. Kiezen doet het bedrijf bij het akkoord.
- **Een botsing.** Ja zeggen kan nog steeds. De aanwijzing is hulp, geen blokkade.
- **Akkoord.** Bij die shifts de link naar de klus (F4). De klus is al geaccepteerd en staat in zijn agenda; hij kreeg een melding.
- **Niet gevonden.** Een uitvraag van een ander bestaat voor hem niet.

## 6. Gegevens

Zoals D4, met een sessie in plaats van een token. Daarbij zijn eigen klussen, blokkades, vastgehouden shifts en de bezette tijden uit zijn eigen agenda's (F5 10) voor de aanwijzing.

## 7. Wie wat mag

Zoals D4. De aanwijzing uit zijn agenda is alleen voor hem. Het bedrijf ziet zijn antwoord, niet zijn agenda.

## 8. Wat verder belangrijk is

- **Een keer bouwen.** De lijst, de regels en de kaart met voorwaarden zijn dezelfde bouwstenen als op D4.
- **De aanwijzing verraadt niets.** Wat er botst, staat alleen op zijn eigen scherm en gaat niet mee met het antwoord.
- **Een ja is zijn akkoord op de klus.** Dat staat boven de lijst en nog een keer bij Antwoord versturen. Na het akkoord van het bedrijf hoeft hij niets meer te doen.
- **Hij ziet niet** hoeveel mensen er per shift nodig zijn, wie er al op staat of wie de uitvraag nog meer kreeg.

## Klaar wanneer

Een zzp'er ziet bij elke shift of hij vrij is, antwoordt op de hele uitvraag in een keer, en vindt na het akkoord van het bedrijf de klus terug met een klik.
