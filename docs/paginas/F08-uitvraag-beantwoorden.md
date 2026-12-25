# F8 Uitvraag beantwoorden

| | |
|---|---|
| Route | `/mijn-uitvragen/:id` |
| Voor wie | de zzp'er met een account |
| Fase | M2. Nieuw |
| Flows | KE-23, KE-24 |

## 1. Functie

Dezelfde pagina als de link (D4), in de app. Het verschil is dat de app zijn agenda kent en dus kan laten zien waar een project botst met wat hij al heeft.

## 2. Hoe je hier komt en waar je heen gaat

Van het overzicht (F7), een melding, of doorgestuurd vanaf de link (D4) als hij is ingelogd. Na een toewijzing naar de klus (F4).

## 3. Wat erop staat

Wat er op D4 staat: wie het vraagt, tot wanneer, wat een ja betekent, en de lijst met projecten met per regel de rol, de dagen, de afspraak en zijn antwoord. Daarbij:

1. **Per regel een aanwijzing uit zijn agenda.** Vrij, of botst met een klus, een blokkade of een andere toezegging, met welke.
2. **Een kleine kalender naast de lijst** op een breed scherm, met de dagen van de uitvraag en wat er al staat.
3. **Per regel de keuze van een afspraak**, als hij met dit bedrijf meer dan een vaste afspraak heeft. Bij een uitvraag per shift staat die keuze een keer per project (10).

## 4. Wat je er kunt doen

Zoals op D4: antwoorden per regel met Kan ik, Kan ik deels of Kan ik niet, een opmerking, andere afspraken voorstellen, versturen en aanpassen tot de uitvraag sluit of hij is toegewezen. Bij een uitvraag per shift is er geen Kan ik deels, en staan de afspraak en de opmerking een keer per project (10).

## 5. Standen

De standen van D4, en:

- **Twee regels op dezelfde dag.** Hij kan op beide ja zeggen. De pagina wijst erop en het bedrijf ziet het ook. Kiezen doet het bedrijf bij het toewijzen.
- **Een botsing.** Ja zeggen kan nog steeds. De aanwijzing is hulp, geen blokkade.
- **Niet gevonden.** Een uitvraag van een ander bestaat voor hem niet.

## 6. Gegevens

Zoals D4, met een sessie in plaats van een token. Daarbij zijn eigen `bookings`, blokkades en eerdere toezeggingen voor de aanwijzing.

## 7. Wie wat mag

Zoals D4. De aanwijzing uit zijn agenda is alleen voor hem. Het bedrijf ziet zijn antwoord, niet zijn agenda.

## 8. Wat verder belangrijk is

- **Een keer bouwen.** De lijst en de regels zijn dezelfde bouwstenen als op D4.
- **De aanwijzing verraadt niets.** Wat er botst, staat alleen op zijn eigen scherm en gaat niet mee met het antwoord.
- **Een ja uit een uitvraag is zijn akkoord op de klus**, als hij binnen de termijn wordt toegewezen. Dat staat boven de lijst en nog een keer bij de knop Versturen.

## 10. Met Planning (P.11, 25-12)

F8 volgt D4 10. Wat hier boven staat, geldt voor een uitvraag zonder shifts. Bij een uitvraag per shift (ARCHITECTUUR 3.104):

- **Een regel is een shift of een dag**, met een rol. De regels staan per project in een accordeon, dicht met een telling zoals 12 shifts, 8 beantwoord, en daarin per dag.
- **Per regel alleen Kan ik of Kan ik niet**, even groot. Kan ik deels is er bij een shift of een dag niet.
- **Per project Kan ik alles en Kan ik niets**, voor het gemak. Daarna past hij losse regels aan.
- **De afspraak, een voorstel voor andere afspraken en een opmerking** staan een keer per project, niet per regel. Ze gelden voor alle regels van dat project waarop hij niet nee zegt. Dat vervangt 3.3 voor deze uitvraag.
- **De aanwijzing uit zijn agenda** staat per shift: een klus, een blokkade, een toezegging aan een ander of een afspraak in zijn eigen agenda, met de naam van die agenda. Een klus telt op de tijd van de shift, een blokkade en een toezegging per dag.
- **Twee shifts op dezelfde tijd.** Hij kan op beide ja zeggen; de pagina wijst erop (5).
- **Hij ziet niet** hoeveel mensen er per regel nodig zijn. Een shift die het bedrijf na het versturen weghaalde, staat er niet meer.
- **Toegewezen.** De klus staat met de shifts waarop hij is toegewezen. Zijn andere ja's op dat project staan op Dit keer niet.

## Klaar wanneer

Een zzp'er ziet bij elk project of hij vrij is, antwoordt op de hele lijst in een keer, en vindt na een toewijzing de klus terug met een klik.
