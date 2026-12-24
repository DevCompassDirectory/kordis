# G1 Agenda

| | |
|---|---|
| Route | `/agenda` |
| Voor wie | iedereen met een account |
| Fase | M3. Nieuw. Planning zet in stap P.2 de shifts in de agenda, met ziek melden voor een medewerker (hoofdstuk 10) |
| Flows | KE-9, KE-18, PL-1, PL-3, PL-5 |

## 1. Functie

Laten zien wat er wanneer is. Voor de zzp'er: zijn klussen. Voor het bedrijf: zijn projecten, met wie erop staat. Er is geen aparte agenda om bij te houden: alles wat hier staat, volgt uit de klussen en, met Planning, uit de shifts (hoofdstuk 10).

## 3. Wat erop staat

1. **Kop** met de maand, vorige en volgende, Vandaag, en een keuze tussen maand, week en lijst.
2. **De kalender.**

| Wie | Wat hij ziet |
|---|---|
| Zzp'er | zijn geaccepteerde klussen als balken, met het project en het bedrijf. Klussen die op zijn antwoord wachten, gestippeld. Dagen die hij in een uitvraag toezegde, als vastgehouden tot een datum. Zijn eigen blokkades |
| Bedrijf | zijn projecten als balken, met het aantal mensen. Klikken toont wie |
| Medewerker | de dagen waarop hij op een project staat |

3. **Voor de zzp'er:** een link naar Beschikbaarheid (F5) en naar Agenda koppelen (H6).

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Een balk openen | naar de klus (F4) of het project (E4) |
| Wisselen van weergave | de keuze wordt onthouden in de browser |

De agenda is om te kijken. Met Planning meldt een medewerker zich hier ook ziek (hoofdstuk 10). Een klus of een shift verplaatsen kan hier niet: de afspraken van een verstuurde klus wijzigen nooit, en de tijden van een shift wijzigt de planner in het project (J1), met het akkoord van de zzp'er (D2).

## 5. Standen

- **Leeg.** Een lege maand, met een regel: hier staan je klussen zodra je er een accepteert, of je projecten zodra je er een maakt.
- **Een zzp'er die zelf inhuurt.** Een schakelaar: Mijn klussen, Mijn projecten, of beide.
- **Twee klussen op dezelfde dag.** Beide staan er. Dat is geen fout: het kan een ochtend en een avond zijn.
- **Projectleider.** Alleen zijn eigen projecten.
- **Op een telefoon** opent de lijst, niet de maand.

## 6. Gegevens

Er is geen tabel voor de agenda. De pagina leest `bookings` en `projects`, voor de zzp'er aangevuld met `availability_blocks` en zijn toezeggingen uit `inquiry_responses` (DATABASE 9.1).

## 7. Wie wat mag

Iedereen zijn eigen agenda. Een bedrijf ziet zijn eigen projecten en de mensen erop. Het ziet nooit de agenda van een zzp'er, alleen beschikbaar of niet (E10).

## 8. Wat verder belangrijk is

- **De agenda kan niet uit de pas lopen** met de klussen, omdat hij eruit wordt afgeleid.
- **Geen prijzen en geen standen van dossiers.**
- **Tijden** komen met de shifts van Planning (hoofdstuk 10). Een klus zonder shifts blijft dagen.

## 10. Met Planning (P.2, 24-12)

Planning hoort bij de kern (MASTERPLAN besluit 33). Wie op een shift staat, ziet die shift met de tijden, in plaats van een balk over hele dagen. Een klus zonder shifts blijft een balk over zijn dagen.

**Wat erop staat**

- **Een shift** staat op de dag waarop hij begint, met het project, de rol, begin en eind. Een shift over middernacht heeft de regel dat hij de volgende dag eindigt (J1). In de maand staan de shifts van een dag onder elkaar met de begintijd; in de week en de lijst met begin en eind.
- **De stand, in woorden**, bij elke eigen shift, met de woorden van F4 10: Bevestigd als de planner de planning bevestigde, anders Nog niet bevestigd (J2). Een shift die op zijn antwoord wacht, gestippeld zoals nu, met Wacht op je antwoord. Een gewijzigde shift die op zijn akkoord wacht, gestippeld, met de nieuwe tijden en Wacht op je akkoord over tijden. Een shift waarvoor hij zich ziek meldde, gedempt, met Ziek gemeld. De kleuren blijven die van nu: geen groen en geen oranje (ARCHITECTUUR 3.83).

| Wie | Wat hij ziet |
|---|---|
| Zzp'er | zijn shifts per klus, met project, bedrijf, rol, tijden en de stand. Shifts waarvoor hij is uitgenodigd en nog niet antwoordde, gestippeld zoals nu. Vastgehouden shifts uit een uitvraag, met hun tijden. Zijn eigen blokkades. Een shift openen gaat naar de klus (F4); daar meldt hij zich ook ziek |
| Medewerker | zijn ingeplande shifts (PL-5), met project, plaats, rol, tijden en de stand. Hij heeft geen klusdetail. Een shift openen geeft een kaart met wat bij die shift hoort, een link naar de chat van het project (J4) en de knop Ziek melden |
| Crewlid van een leverancier | zijn shifts zoals een medewerker, maar zonder link naar de chat: crewleden van een leverancier lezen niet mee (J4 7). Ziek melden gaat naar zijn leverancier, die een andere naam geeft (J12) |
| Eigenaar, planner, projectleider | zijn projecten zoals nu, met shifts: in de week en de lijst per dag de shifts van het project met hun tijden en hoeveel mensen erop staan. De kaart van een project toont per shift wie erop staat, met de link naar Team (J2). Staat hij zelf op een shift, dan ziet hij die ook, zoals een medewerker |

Wat er in zijn eigen agenda's bezet is (H6), staat hier niet: dat heeft hij al in zijn eigen agenda. Beschikbaarheid (F5) toont het, voor hem alleen.

**Wat je er kunt doen**

| Handeling | Wat er gebeurt |
|---|---|
| Ziek melden | voor een medewerker en een crewlid, op de kaart van een shift (PL-3). Hij kiest deze shift, en zo nodig ook zijn volgende shifts op hetzelfde project. Een bevestiging, zonder veld voor een reden. Daarna staat de shift op Ziek gemeld. Bij een medewerker komt de plek open in Team (J2), en krijgen eigenaar, planner en de projectleider van het project een melding. Bij een crewlid krijgen eigenaar en planner van zijn leverancier de melding, en kiest de leverancier de vervanger (J12). Het bedrijf van het project krijgt een melding en ziet in Team Ziek gemeld onder Crew van een leverancier, zonder Vervanger zoeken (J2 3). Terugdraaien doet hij niet zelf: de planner, of bij een crewlid de leverancier, kan hem weer inplannen |

Een zzp'er meldt zich ziek in zijn klus (F4), niet hier.

**Wat verder belangrijk is**

- **Geen namen van anderen** op de kaart van een medewerker of crewlid: alleen zijn eigen shift. Wie er nog meer op het project staat, ziet een planner.
- **De agenda blijft afgeleid.** Er komt geen tabel voor de agenda bij. Geen prijzen en geen standen van dossiers.
- **Ziek gemeld** zegt iets over gezondheid. Zie F4 10, open punt 1.

**Gegevens**

Nieuw in stap P.4, de namen zijn een voorstel: `agenda_items` geeft erbij voor een zzp'er, een medewerker en een crewlid hun plekken uit `shift_assignments`, met de tijden en de stand, en voor eigenaar, planner en projectleider per project de shifts met wie erop staat. Ziek melden loopt via de edge function `report-sick` (F4 10).

## Klaar wanneer

Een zzp'er ziet op zijn telefoon waar hij volgende week werkt en voor wie, zonder iets te hebben ingevuld.
