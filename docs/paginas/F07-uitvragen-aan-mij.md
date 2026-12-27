# F7 Uitvragen aan mij, overzicht

| | |
|---|---|
| Route | `/mijn-uitvragen` |
| Voor wie | de zzp'er |
| Fase | MP, Planning in de kern. Herschreven op 27-12 voor het ontwerp Uitvragen (ARCHITECTUUR 3.135) |
| Flows | PL-1, PL-2 |

Een uitvraag hoort sinds 27-12 bij een project, en hij antwoordt per shift (D4).

## 1. Functie

Alle uitvragen die de zzp'er kreeg, op een plek, met bij elke uitvraag of hij nog moet antwoorden, tot en met wanneer hij shifts vasthoudt en wat er van zijn ja is geworden.

## 2. Hoe je hier komt en waar je heen gaat

Uit het menu, een melding of de mail. Een uitvraag openen gaat naar F8.

## 3. Wat erop staat

1. **Kop** met de titel en hoeveel uitvragen op zijn antwoord wachten.
2. **Tabs:** Open, Beantwoord, Afgerond.
   - **Open:** nog niet beantwoord, deels beantwoord, of een shift die is gewijzigd en een nieuw antwoord vraagt.
   - **Beantwoord:** alles beantwoord, en op minstens een ja wacht hij op het bedrijf.
   - **Afgerond:** niets meer open. Akkoord, dit keer niet, vervallen, nee, of gesloten.
3. **De lijst.** Per uitvraag een regel:

| Onderdeel | Opmerking |
|---|---|
| Het bedrijf en het project | met de plaats |
| De shifts en de periode | hoeveel shifts, van welke dag tot en met welke |
| De terugkoppeldag | {orgName} koppelt terug voor {date} |
| De stand | zie hieronder |
| Vastgehouden | bij een ja die nog wacht: tot en met welke dag hij de shifts vasthoudt |
| De knop | Beantwoorden, of Bekijken |

**De standen van een regel**

| Stand | Wanneer |
|---|---|
| Wacht op jouw antwoord | nog niets beantwoord |
| Deels beantwoord | een deel van de shifts heeft een antwoord |
| Opnieuw antwoorden | het bedrijf veranderde een shift na zijn antwoord |
| Wacht op {orgName} | alles beantwoord, minstens een ja zonder akkoord |
| Akkoord op {count} shifts | het bedrijf gaf akkoord. De klus staat |
| Dit keer niet | geen akkoord, en het bedrijf koos iemand anders of sloot |
| Vervallen | zijn ja is vervallen zonder akkoord |
| Je kon niet | hij zei op alles nee |
| Gesloten | het bedrijf sloot de uitvraag voor hij antwoordde |

Akkoord op een deel en dit keer niet op de rest geeft Akkoord op {count} shifts.

## 5. Standen

- **Leeg.** De pagina legt uit wat een uitvraag is: een opdrachtgever uit zijn netwerk vraagt per shift of hij kan. Met een link naar Mijn opdrachtgevers (F9).
- **Een tab zonder regels.** Een regel dat er nu niets staat.
- **Een uitvraag waarvan de terugkoppeldag bijna om is** en waarop hij nog niet antwoordde, staat bovenaan.
- **Laden en mislukt** volgens de leeswijzer.

## 6. Gegevens

`inquiry_recipients` waar hij ontvanger is, met `inquiries` (met `project_id`), `inquiry_items` en `inquiry_responses` (DATABASE 16, sinds U.2).

## 7. Wie wat mag

Alleen zijn eigen uitvragen. Hij ziet nergens wie dezelfde uitvraag nog meer kreeg.

## 8. Wat verder belangrijk is

- **Een zzp'er die zelf inhuurt** ziet hier twee tabs erboven: Aan mij en Van mij. Van mij is de pagina van het bedrijf (E13). Het is een kop in het menu.
- **Vastgehouden shifts zijn zichtbaar.** Bij een ja die nog wacht, staat tot en met wanneer hij vasthoudt (zijn Dagen vasthouden, F5). Daarna vervalt de ja vanzelf.
- **Dit keer niet is een gewone uitkomst.** Geen rood, en Akkoord is geen groen.
- **Na het akkoord hoeft hij niets meer.** De klus staat in zijn agenda en bij zijn klussen (F3); de regel hier zegt dat en leidt naar F8.

## Klaar wanneer

Een zzp'er ziet welke uitvraag nog een antwoord vraagt, tot en met wanneer hij welke shifts vasthoudt, en waar hij akkoord kreeg.
