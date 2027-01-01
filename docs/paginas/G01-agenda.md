# G1 Agenda

| | |
|---|---|
| Route | `/agenda` |
| Voor wie | iedereen met een account |
| Fase | M3. Nieuw. Planning zet in stap P.2 de shifts in de agenda, met afmelden voor een medewerker (hoofdstuk 10) |
| Flows | KE-9, KE-18, PL-1, PL-3, PL-5 |

## 1. Functie

Laten zien wat er wanneer is. Voor de zzp'er: zijn klussen. Voor het bedrijf: zijn projecten, met wie erop staat. Er is geen aparte agenda om bij te houden: alles wat hier staat, volgt uit de klussen en, met Planning, uit de shifts (hoofdstuk 10).

## 3. Wat erop staat

1. **Kop** op een regel, buiten de kalender: vorige en volgende, Vandaag en de periode, met rechts de keuze tussen maand, week en lijst (knoppen met `aria-pressed`). De periode is de maand (januari 2027) of de dagen (11 tot 17 jan 2027, over twee maanden 28 dec 2026 tot 3 jan 2027). Voor wie de projecten van een bedrijf doet staat na de periode een ? met wat de agenda laat zien (help `agenda-bedrijf`). Op een telefoon zijn het in elke weergave drie regels: vorige, volgende en Vandaag, dan de periode, dan de keuze. Zo springt de kalender niet als je van maand naar week gaat (O.57).
2. **De kalender.**

| Wie | Wat hij ziet |
|---|---|
| Zzp'er | zijn geaccepteerde klussen als balken, met het project en het bedrijf. Klussen die op zijn antwoord wachten, gestippeld. Dagen die hij in een uitvraag toezegde, als vastgehouden tot een datum. Zijn eigen blokkades, als gestreepte dagen in de maand en de week. Een zzp'er die inhuurt krijgt de legenda van het bedrijf zolang zijn projecten te zien zijn (Mijn projecten of Allebei) |
| Bedrijf | zijn projecten als balken over hun dagen, in de kleur van hun stand: Vast paars, Optie of Voorlopig lichter. Op de balk bezet van nodig (21 van 31) met een rondje zolang er plekken open zijn, anders het aantal mensen (16 mensen). Een legenda eronder: Vast, Optie of voorlopig, Nog plekken open. Klikken opent een venster met wie erop staat (O.57). Dit geldt voor eigenaar, planner en projectleider |
| Medewerker en crewlid van een bedrijf | de dagen waarop hij op een project staat, zoals een zzp'er ze ziet: zonder legenda, zonder ? en met de lijst van vier weken |

3. **Naast de titel:** voor de zzp'er en de medewerker Agenda koppelen (H6), en voor de zzp'er Beschikbaarheid (F5), allebei als een gewone link. Een bedrijf krijgt Agenda koppelen hier niet: dat adres bevat je eigen klussen, en een project krijgt zijn eigen adres vanaf het project (H6 6). Op een telefoon alleen het icoon, met de naam voor een schermlezer. Onder de kalender staat voor de zzp'er de regel dat de agenda uit zijn klussen volgt.

De maand en de week zijn de gedeelde kalender (`MonthCalendar` en `WeekCalendar`, O.56). In de maand staan hoogstens drie balken onder elkaar; wat niet past staat eronder als +N meer. Een balk die in de week ervoor begon, heeft links een gestippelde rand.

De week heeft dezelfde vorm als de maand: zeven kolommen met de dag en de datum, vandaag in een paars blokje, het weekend donkerder. Per dag staan de projecten als blokken in dezelfde kleuren als de maand, met het aantal en het rondje, zonder tijden van shifts. Op een telefoon is elke dag een regel, met de dag links (70 pixels) en wat er staat rechts.

De lijst is voor het bedrijf een maand: een kaart Januari 2027 met het aantal projecten, en per project een regel met een blokje in de kleur van zijn stand, de naam, de dagen (ma 11 jan tot do 14 jan) en rechts bezet van nodig met het rondje of het aantal mensen. Een regel opent het project. Onder de projecten staan zijn eigen shifts van die maand, met dezelfde regel als in de lijst van vier weken; ze tellen niet mee in het aantal projecten, wel voor leeg. Zolang de maand laadt staat er geen aantal. Vorige en volgende gaan per maand. Een zzp'er en een medewerker houden tot O.73 de lijst van vier weken, per week.

**Het venster bij een project** (O.57) staat aan de balk, klapt omhoog als er onder geen ruimte is, en is op een telefoon zo breed als het scherm. Erin: de naam van het project; dan wie erop staat, in vaste volgorde: de eigen mensen (de projectleider eerst, Jeroen Kok · projectleider), dan de zzp'ers, dan per leverancier het aantal (Dijkman Events en 3 mensen als de leverancier er zelf op staat, anders Dijkman Events, 4 mensen). De eerste vijf regels staan er, de rest achter {n} anderen, dat openklapt. Zijn er plekken open en mag je dat project plannen, dan {n} plekken nog open met het rondje, naar Inplannen. Altijd Naar het project (Opzet). Esc, een klik ernaast en nog een klik op dezelfde balk sluiten het; de focus gaat terug naar de balk. **+N meer** opent zo'n venster met alles op die dag; een regel opent wat de balk zou openen, en nog een klik op +N meer sluit het. Na de kaart van een shift uit dat venster gaat de focus terug naar +N meer.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Een balk openen | een klus naar de klus (F4), als link, zodat hij ook in een nieuw tabblad opent; een shift de kaart van de shift; een project het venster met wie erop staat (3). Vastgehouden dagen, blokkades en de klus van een medewerker zijn alleen tekst, geen knop |
| +N meer | een venster met alles op die dag (3) |
| Wisselen van weergave | de keuze wordt onthouden in de browser |

De agenda is om te kijken. Met Planning meldt een medewerker zich hier ook af (hoofdstuk 10). Een klus of een shift verplaatsen kan hier niet: de afspraken van een verstuurde klus wijzigen nooit, en de tijden van een shift wijzigt de planner in het project (J1), met het akkoord van de zzp'er (D2).

## 5. Standen

- **Leeg.** Een lege maand of week toont in de kalender zelf de regel Niets in deze periode., voor elk soort account. De lijst van het bedrijf zegt het in zijn kaart als er geen project en geen eigen shift is, die van een zzp'er per week. Een regel over wat hier komt te staan zodra je je eerste klus of project hebt, staat hier niet: een bedrijf met een project in een andere maand zou lezen dat het er geen heeft. Het eerste begin hoort bij het Startpunt.
- **Een zzp'er die zelf inhuurt.** Een schakelaar: Mijn klussen, Mijn projecten, of beide.
- **Twee klussen op dezelfde dag.** Beide staan er. Dat is geen fout: het kan een ochtend en een avond zijn.
- **Projectleider.** Alleen zijn eigen projecten.
- **Op een telefoon** opent altijd de lijst, ook als eerder de maand of de week is gekozen. Daarna wisselen mag, en die keuze wordt onthouden (Pascal, 01-01).

## 6. Gegevens

Er is geen tabel voor de agenda. `agenda_items` (migratie 0146) leest voor het bedrijf `projects` met de stand, de plekken en wie erop staat uit `shift_assignments` (geteld zoals Projecten telt, voorlopig telt mee, crew alleen met een gekozen naam), voor de zzp'er zijn klussen uit `bookings`, aangevuld met `availability_blocks` en zijn toezeggingen uit `inquiry_responses` (DATABASE 9.1). Geen prijs, geen tarief, geen uren en niets uit de eigen agenda's.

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
- **De stand, in woorden**, bij elke eigen shift, met de woorden van F4 10: Bevestigd als de planner de planning bevestigde, anders Nog niet bevestigd (J2). Een shift die op zijn antwoord wacht, gestippeld zoals nu, met Wacht op je antwoord. Een gewijzigde shift die op zijn akkoord wacht, gestippeld, met de nieuwe tijden en Wacht op je akkoord over tijden. Een shift waarvoor hij zich afmeldde, gedempt, met Afgemeld. De kleuren blijven die van nu: geen groen en geen oranje (ARCHITECTUUR 3.83).

| Wie | Wat hij ziet |
|---|---|
| Zzp'er | zijn shifts per klus, met project, bedrijf, rol, tijden en de stand. Shifts waarvoor hij is uitgenodigd en nog niet antwoordde, gestippeld zoals nu. Vastgehouden shifts uit een uitvraag, met hun tijden. Zijn eigen blokkades. Een shift openen gaat naar de klus (F4); daar meldt hij zich ook ziek |
| Medewerker | zijn ingeplande shifts (PL-5), met project, plaats, rol, tijden en de stand. Hij heeft geen klusdetail. Een shift openen geeft een kaart met wat bij die shift hoort, een link naar de chat van het project (J4) en de knop Afmelden |
| Crewlid van een leverancier | zijn shifts zoals een medewerker, maar zonder link naar de chat: crewleden van een leverancier lezen niet mee (J4 7). Afmelden gaat naar zijn leverancier, die een andere naam geeft (J12) |
| Eigenaar, planner, projectleider | zijn projecten als balken, in de maand en de week zonder tijden van shifts, zoals de proef (O.57 vervangt hier per dag de shifts met hun tijden). Het venster van een project toont wie erop staat over het hele project, met de open plekken naar Inplannen (J2) als hij daar mag plannen (3). Staat hij zelf op een shift, dan ziet hij die ook, zoals een medewerker: in de maand en de week, en in de lijst per maand onder de projecten |

Wat er in zijn eigen agenda's bezet is (H6), staat hier niet: dat heeft hij al in zijn eigen agenda. Beschikbaarheid (F5) toont het, voor hem alleen.

**Wat je er kunt doen**

| Handeling | Wat er gebeurt |
|---|---|
| Afmelden | voor een medewerker en een crewlid, op de kaart van een shift (PL-3). Hij kiest deze shift, en zo nodig ook zijn volgende shifts op hetzelfde project. Een bevestiging, zonder veld voor een reden. Daarna staat de shift op Afgemeld. Bij een medewerker komt de plek open in Inplannen (J2), en krijgen eigenaar, planner en de projectleider van het project een melding. Bij een crewlid krijgen eigenaar en planner van zijn leverancier de melding, en kiest de leverancier de vervanger (J12). Het bedrijf van het project krijgt een melding en ziet in Inplannen Afgemeld onder Crew van een leverancier, zonder Vervanger kiezen (J2 3). Terugdraaien doet hij niet zelf: de planner, of bij een crewlid de leverancier, kan hem weer inplannen Ook voor een zzp'er op een shift van zijn klus; die kan daarbij iemand voordragen die zijn plek overneemt, met een naam en een e-mailadres, zoals op F4 (R.3, ARCHITECTUUR 3.139). Een medewerker en een crewlid niet. |

Een zzp'er meldt zich af in zijn klus (F4), niet hier.

**Wat verder belangrijk is**

- **Geen namen van anderen** op de kaart van een medewerker of crewlid: alleen zijn eigen shift. Wie er nog meer op het project staat, ziet een planner.
- **De agenda blijft afgeleid.** Er komt geen tabel voor de agenda bij. Geen prijzen en geen standen van dossiers.
- **Afmelden** vraagt geen reden en zegt niets over gezondheid (ARCHITECTUUR 3.90).

**Gegevens**

Een zzp'er, een medewerker en een crewlid krijgen hun plekken uit `my_shifts`, met de tijden en de stand. Eigenaar, planner en projectleider krijgen sinds O.57 (migratie 0146) per project de stand, bezet van nodig en wie erop staat uit `agenda_items`, geen shifts per dag. Afmelden loopt via de edge function `answer-shifts` (F4 10).

## Klaar wanneer

Een zzp'er ziet op zijn telefoon waar hij volgende week werkt en voor wie, zonder iets te hebben ingevuld.

**Meegenomen (P.23).** Wie door een zzp'er is meegenomen, ziet zijn klus als shifts in zijn agenda, net als een eigen klus met shifts, en Bevestigd zodra het bedrijf de planning bevestigt en het dossier van die zzp'er is afgerond (P.24).
