# F5 Beschikbaarheid

| | |
|---|---|
| Route | `/beschikbaarheid` |
| Voor wie | de zzp'er |
| Fase | M3. Nieuw |
| Flows | KE-9 |

## 1. Functie

De zzp'er laat zien wanneer hij niet kan, zodat een planner hem daar niet voor vraagt. Hij houdt het zo licht mogelijk bij: zijn klussen in Kordis staan er vanzelf, en de rest zet hij erbij als blokkade of als vaste regel.

## 2. Hoe je hier komt en waar je heen gaat

Vanuit de Agenda (G1) of het paspoort. Naar Agenda koppelen (H6).

## 3. Wat erop staat

1. **Kop**, met in een zin wat een opdrachtgever hiervan ziet: alleen beschikbaar of niet, nooit waarom.
2. **Een maandkalender.** Per dag: vrij, bezet door een klus in Kordis, of geblokkeerd door hemzelf. Dagen die hij in een uitvraag heeft toegezegd, staan er als vastgehouden tot de datum van de uitvraag.
3. **Vaste regels.** Een lijst, bijvoorbeeld: elke maandag niet, of in augustus niet. De knop Regel toevoegen.
4. **Blokkades.** Losse dagen of periodes, met voor hemzelf een eigen notitie.
5. **Vanaf hoeveel uur ben ik bezet.** Een instelling: bij hoeveel bezette uren op een dag hij geen andere klus meer aanneemt. Staat op nul: elke klus maakt de dag bezet. Zet hij hem op zes, dan blijft hij op een dag met een klus van vier uur beschikbaar voor iets erbij.
6. **Hoe lang ik dagen vasthoud.** Een instelling: hoeveel dagen een ja op een uitvraag hooguit geldt. Staat op veertien. Een bedrijf dat later terugkoppelt, moet het hem opnieuw vragen.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Een dag of periode blokkeren | aanklikken of slepen in de kalender. Een notitie mag, en is alleen voor hem |
| Een vaste regel toevoegen | welke dagen van de week, of welke periode, en tot wanneer |
| Een blokkade of regel verwijderen | meteen, zonder bevestiging. Het is zo weer terug te zetten |
| De termijn voor vasthouden wijzigen | geldt voor antwoorden die hij daarna geeft. Wat hij al toezegde, houdt zijn datum |

## 5. Standen

- **Leeg.** Alleen zijn klussen staan erin. De pagina zegt dat hij niets hoeft te doen als hij verder altijd kan.
- **Een blokkade op een dag met een klus.** Dat kan. De klus blijft staan. De pagina wijst erop.
- **Laden en mislukt** volgens de leeswijzer.

## 6. Gegevens

De tabellen voor beschikbaarheid en `network_availability` (DATABASE 9.1). Klussen uit `bookings`, vastgehouden dagen uit `inquiry_responses`.

## 7. Wie wat mag

De zzp'er ziet en wijzigt alles. Een bedrijf uit zijn netwerk ziet via `network_availability` per dag alleen of hij beschikbaar is. Niet de notitie, niet de regel, niet bij welk ander bedrijf hij werkt.

## 8. Wat verder belangrijk is

- **De reden is van hem.** Dit is een van de plekken waar een lek het vertrouwen kost: een planner mag nooit zien dat hij die dag voor een concurrent werkt.
- **Beschikbaar is geen toezegging.** Een vrije dag betekent dat hij gevraagd kan worden, niet dat hij ja zegt. De uitleg op de pagina en in het netwerk van het bedrijf zegt dat.
- **Niet bijhouden mag.** Wie niets invult, is geen slechtere zzp'er. Er is geen herinnering om de kalender bij te werken.
- **De eigen agenda inlezen** kan in de kern alleen een kant op: zijn klussen naar zijn eigen agenda, via een adres (H6). Zijn eigen afspraken inlezen als bezet komt met Planning.

## 9. Open punten

1. **Beschikbaarheid op uren, ingesteld door de zzp'er.** Besloten op 19-12, met het oog op Planning. De zzp'er stelt in vanaf hoeveel bezette uren op een dag hij niet meer beschikbaar is. Hoe dat werkt:

| Wat | Hoeveel uur het telt |
|---|---|
| Een klus met tijden of shifts (komt met Planning) | de uren van de shift |
| Een klus met een dagprijs | de uren die bij een dag horen volgens de afspraak |
| Een klus met een uurprijs zonder tijden | een hele dag, tot er uren bekend zijn |
| Een eigen blokkade | een hele dag, of de uren die hij erbij zet |

In de kern weten we van de meeste klussen alleen de dagen. De instelling werkt dan vooral bij klussen met een dagprijs en bij eigen blokkades met uren. Met de shifts van Planning wordt hij precies. Een planner ziet nog steeds alleen beschikbaar of niet, nooit de uren en nooit de reden. Dit vraagt een aanvulling in DATABASE: de instelling, uren bij een blokkade, en de berekening in `network_availability`.
2. **Een gat in DATABASE 2.0.** De functie `network_availability` geeft blokkades en geaccepteerde klussen terug, maar nog niet de vaste regels en niet de dagen die in een uitvraag zijn toegezegd. Een planner zou iemand dus als vrij zien op een maandag waarop hij nooit werkt. Dit moet in de functie worden aangevuld voor M3. Wij nemen het mee in de volgende versie van DATABASE.

## Klaar wanneer

Een zzp'er blokkeert een week vakantie in drie tikken, en een planner ziet in die week alleen dat hij niet beschikbaar is.
