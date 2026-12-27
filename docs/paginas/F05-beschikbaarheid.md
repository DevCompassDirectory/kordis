# F5 Beschikbaarheid

| | |
|---|---|
| Route | `/beschikbaarheid` |
| Voor wie | de zzp'er |
| Fase | M3. Nieuw. Planning laat in stap P.2 de eigen agenda's meetellen, per tijd (hoofdstuk 10) |
| Flows | KE-9, PL-11 |

## 1. Functie

De zzp'er laat zien wanneer hij niet kan, zodat een planner hem daar niet voor vraagt. Hij houdt het zo licht mogelijk bij: zijn klussen in Kordis staan er vanzelf, en de rest zet hij erbij als blokkade of als vaste regel.

## 2. Hoe je hier komt en waar je heen gaat

Vanuit de Agenda (G1) of het paspoort. Naar Agenda koppelen (H6).

## 3. Wat erop staat

1. **Kop**, met in een zin wat een opdrachtgever hiervan ziet: alleen beschikbaar of niet, nooit waarom.
2. **Een maandkalender.** Per dag: vrij, bezet door een klus in Kordis, of geblokkeerd door hemzelf. Shifts waarop hij in een uitvraag ja zei, staan er als vastgehouden tot en met de dag van zijn antwoord plus zijn Dagen vasthouden (6), tot het bedrijf akkoord geeft of de ja vervalt (D4 5).
3. **Vaste regels.** Een lijst, bijvoorbeeld: elke maandag niet, of in augustus niet. De knop Regel toevoegen.
4. **Blokkades.** Losse dagen of periodes, met voor hemzelf een eigen notitie.
5. **Vanaf hoeveel uur ben ik bezet.** Een instelling: bij hoeveel bezette uren op een dag hij geen andere klus meer aanneemt. Staat op nul: elke klus maakt de dag bezet. Zet hij hem op zes, dan blijft hij op een dag met een klus van vier uur beschikbaar voor iets erbij.
6. **Hoe lang ik dagen vasthoud** (Dagen vasthouden). Een instelling: hoeveel dagen een ja op een uitvraag geldt, gerekend vanaf de dag van zijn antwoord. Staat op veertien. Geeft het bedrijf in die tijd geen akkoord, dan vervalt de ja en zijn de shifts weer vrij; het bedrijf moet het hem dan opnieuw vragen. De terugkoppeldag van het bedrijf verandert dat niet (sinds 27-12, ARCHITECTUUR 3.135).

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

De tabellen voor beschikbaarheid en `network_availability` (DATABASE 9.1). Klussen uit `bookings`, vastgehouden shifts uit `inquiry_responses`: een ja zonder uitkomst, tot en met `valid_until` (DATABASE 16).

## 7. Wie wat mag

De zzp'er ziet en wijzigt alles. Een bedrijf uit zijn netwerk ziet via `network_availability` per dag, en met Planning per shift (hoofdstuk 10), alleen of hij beschikbaar is. Niet de notitie, niet de regel, niet bij welk ander bedrijf hij werkt.

## 8. Wat verder belangrijk is

- **De reden is van hem.** Dit is een van de plekken waar een lek het vertrouwen kost: een planner mag nooit zien dat hij die dag voor een concurrent werkt.
- **Beschikbaar is geen toezegging.** Een vrije dag betekent dat hij gevraagd kan worden, niet dat hij ja zegt. De uitleg op de pagina en in het netwerk van het bedrijf zegt dat.
- **Niet bijhouden mag.** Wie niets invult, is geen slechtere zzp'er. Er is geen herinnering om de kalender bij te werken.
- **De eigen agenda koppelen** kan tot Planning alleen een kant op: zijn klussen naar zijn eigen agenda, via een adres (H6). Met Planning tellen ook zijn eigen afspraken als bezet (hoofdstuk 10).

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

## 10. Met Planning (P.2, 24-12)

Met Planning telt wat bezet is in de eigen agenda's die hij aanzet (H6) als niet beschikbaar, per tijd en niet alleen per dag. Klussen hebben shifts met tijden (J1).

**Wat erop staat**

- **Een nieuw blok, Uit je eigen agenda**, na de kop: welke agenda's meetellen, met de naam die hij ze gaf, wanneer ze voor het laatst zijn opgehaald, en de link naar Agenda koppelen (H6). Werkt een adres niet, dan staat dat hier ook, met sinds wanneer. Zonder eigen agenda staat er een regel dat hij ze kan toevoegen, en dat het niet hoeft.
- **De kalender** (blok 2) krijgt erbij: zijn shifts met de tijden, en wat bezet is in zijn eigen agenda's, met begin en eind en de naam van de agenda. Een titel staat er niet: die bewaart Kordis niet. Een dag openen toont de tijden. Vastgehouden shifts uit een uitvraag staan er met hun tijden.
- **Een botsing**, alleen voor hem: een afspraak in zijn agenda valt samen met een shift die hij heeft of waarvoor hij is uitgenodigd. De dag in de kalender wijst erop, met de tijden en de link naar de klus (F4).

**Hoe het telt**

| Wat | Hoe het telt |
|---|---|
| Een afspraak met tijden, in een agenda die meetelt | niet beschikbaar op die tijd. Een shift die ermee overlapt, is een botsing |
| Een afspraak van een hele dag | de hele dag bezet |
| Een afspraak die de agenda als vrij geeft | telt niet |
| Een shift in Kordis | bezet op die tijd. De uren tellen mee voor Vanaf hoeveel uur ben ik bezet (open punt 1) |
| Een blokkade, een vaste regel | zoals nu, per dag |

Waar een planner een shift vult (J2, E6, en Inplannen op E12), kijkt Kordis per tijd: per shift kan, bezet of onbekend. Bezet is hij als er op die tijd iets staat, of als de dag vol is volgens zijn eigen grens. Waar alleen dagen spelen (E10, de kalender op E12, en een uitvraag zonder shifts) blijft het per dag ja of nee. Een afspraak van een hele dag telt daar mee; een afspraak met tijden niet, want een afspraak van een uur maakt nog geen dag waarop hij niet kan.

**Wat blijft**

- **Blokkades en vaste regels** blijven per dag, met uren als hij wil. Wie tijden wil blokkeren, zet ze in zijn eigen agenda.
- **Hoe lang ik dagen vasthoud** (`hold_days`) blijft zoals hij is. Een ja op een shift houdt die shift vast tot en met de dag van het antwoord plus `hold_days` (D4 4.2, sinds 27-12).
- **Niemand ziet wat er in zijn agenda staat.** De planner ziet kan, bezet of een botsing, nooit wat het is of uit welke agenda (J2 8). Kordis zelf weet alleen begin en eind (H6).
- **Een medewerker** heeft geen F5. Wat in zijn eigen agenda's bezet is, telt wel, voor de botsing in Inplannen (H6).

**Gegevens**

Nieuw in stap P.4, de namen zijn een voorstel: `my_availability` geeft erbij zijn shifts en de bezette tijden uit `calendar_busy_times` (H6), alleen voor hemzelf. `network_availability` en `connection_availability` tellen een afspraak van een hele dag mee. Nieuw is `shift_availability`: per persoon en per shift kan, bezet of onbekend, voor J2 en E6, met dezelfde rechten als `network_availability`. Geen functie geeft een ander de tijden uit zijn agenda: alleen het antwoord.

## Klaar wanneer

Een zzp'er blokkeert een week vakantie in drie tikken, en een planner ziet in die week alleen dat hij niet beschikbaar is.
