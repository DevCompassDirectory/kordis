# F4 Klusdetail

| | |
|---|---|
| Route | `/klussen/:id` |
| Voor wie | de zzp'er met een account |
| Fase | M2. Nieuw. Planning voegt in stap P.2 de shifts, afmelden, een voorstel op dagen en tijden en de chat van het project toe (hoofdstuk 10) |
| Flows | KE-4, KE-5, KE-11, KE-15, KE-16, KE-20, KE-24, PL-1, PL-3, PL-4, PL-7 |

## 1. Functie

Alles over een klus op een plek: wat het is, wat er is afgesproken, wat er nog van hem gevraagd wordt, het dossier en de documenten. Het is dezelfde inhoud als de linkpagina (D2), met het menu van de app eromheen en met wat er na het accepteren bijkomt.

## 2. Hoe je hier komt en waar je heen gaat

Van Mijn klussen (F3), de agenda, een melding, of doorgestuurd vanaf de link (D2) als hij is ingelogd. Vanaf hier naar het paspoort, de intake, het dossier (E8) en het tekenen (D3 of G2).

## 3. Wat erop staat

1. **Kop.** Het project, het bedrijf, de dagen en de stand van de klus.
2. **Wat er nu van je gevraagd wordt.** Een lijst met een stand en een knop per regel. Is er niets, dan staat er dat alles compleet is.
3. **De klus.** De rol of rollen met hun dagen, de plaats, het werkland en de contactpersoon bij het bedrijf.
4. **De afspraken.** Volledig, met de naam van de vaste afspraak als die geldt, en het tijdstip waarop hij ze bevestigde.
5. **Vereiste certificaten**, met de stand per stuk en de knop om er een toe te voegen.
6. **Buitenland**, als het speelt: per item wat het is, wie het regelt, voor wanneer en de stand. Bij zijn eigen items de knop om het bewijs te uploaden.
7. **Het dossier.** Voor het vastleggen: dat het bedrijf ermee bezig is. Na het vastleggen: de uitkomst, met de knop om het dossier te lezen (E8).
8. **Documenten.** De opdrachtbevestiging en wat er verder te tekenen is of getekend is. Zodra hij accepteert ook wat het bedrijf voor het project of zijn rol klaarzette, om te openen of te tekenen (`job_documents`).
9. **Mijn mensen**, als hij zelf mensen inhuurt en er op deze klus meeneemt: wie, in welke rol, en de knop Iemand meenemen. Heeft zijn klus shifts, dan kiest hij in Persoon inhuren op welke van zijn shifts de ander komt (P.23). Per persoon staat de knop Dossier met {naam}: het dossier opent of begint op E9, waar hij het als opdrachtgever afrondt. Heeft zijn eigen rol nog open vragen, dan eerst naar die rol (E11). Een klus van iemand die is meegenomen heeft geen Andere dagen of tijden voorstellen: zijn opdrachtgever is wie hem meenam.
10. **Berichten** bij deze klus.
11. **Onderaan:** Ik kan toch niet.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Accepteren, afwijzen, andere afspraken voorstellen | als de klus nog op zijn antwoord wacht. Zoals op D2 |
| Een certificaat toevoegen | het venster van het paspoort. Het komt in zijn paspoort en telt meteen voor deze klus |
| Bewijs voor het buitenland uploaden | het item gaat op Ingediend |
| Tekenen | naar het document |
| Iemand meenemen | `create-sub-booking`: een klus onder zijn eigen klus, in hetzelfde project. Hij is daarvan de opdrachtgever en maakt het dossier. Vraagt dat Zelf mensen inhuren aan staat |
| Een bericht sturen | aan het bedrijf, bij deze klus |
| Ik kan toch niet | een bevestiging met een verplicht bericht. `cancel-booking`: de klus is geannuleerd door hem, open verzoeken zijn ingetrokken, het bedrijf krijgt een melding |

## 5. Standen

- **Wacht op zijn antwoord.** De handelingen van D2 staan bovenaan.
- **Geaccepteerd, er ontbreekt iets.** Blok 2 is het belangrijkste.
- **Compleet.** Blok 2 zegt dat. De pagina is dan een naslag.
- **Geannuleerd of afgewezen.** Een regel bovenaan met door wie en wanneer. Geen handelingen. Alles blijft leesbaar.
- **Het dossier is ingetrokken.** Dat staat er, met de reden die het bedrijf gaf.
- **De afspraken zijn gewijzigd.** Dat kan niet op een verstuurde klus. Het bedrijf annuleert en nodigt opnieuw uit. De oude klus verwijst naar de nieuwe.
- **De klus is geweest.** Alles leesbaar, alleen berichten en documenten bewaren.
- **Laden, mislukt en niet gevonden** volgens de leeswijzer. Een klus van een ander bestaat voor hem niet.

## 6. Gegevens

`bookings`, `booking_roles`, `terms_sets`, `booking_missing_required` via de pagina, `foreign_items`, `dossiers`, `documents`, `signature_requests`, `booking_messages` (DATABASE hoofdstuk 5 tot en met 9). Handelingen via `respond-to-booking`, `propose-terms`, `create-sub-booking` en `cancel-booking`.

## 7. Wie wat mag

De zzp'er ziet zijn eigen klus, zijn afspraken, zijn dossier na het vastleggen en zijn documenten. Hij ziet niet wie er nog meer op het project staat, behalve de mensen die hij zelf meeneemt en, met Planning, de naam van wie in de chat van het project schrijft (hoofdstuk 10). Van de afspraken tussen het bedrijf en de opdrachtgever daarboven ziet hij niets.

## 8. Wat verder belangrijk is

- **Hetzelfde als D2, niet een tweede ontwerp.** De blokken worden een keer gebouwd en op beide pagina's gebruikt.
- **Hij ziet wat het bedrijf ziet.** Het vastgelegde dossier is voor beide hetzelfde. Dat is een belofte van de site.
- **Berichten zijn geen werkinstructies.** Onder het veld staat een regel daarover, en niets uit de berichten komt in een dossier (FLOWS KE-20).
- **Zich terugtrekken is geen straf.** De knop staat er gewoon. Het bericht is verplicht, zodat het bedrijf weet waar het aan toe is.
- **Mensen meenemen maakt hem opdrachtgever.** De pagina zegt dat in een zin voor hij begint, met de link naar de uitleg. Staat Zelf mensen inhuren uit, dan legt het blok uit hoe hij het aanzet.
- **Uren en een callsheet** komen hier later bij met de modules. De shifts komen met Planning (hoofdstuk 10). De pagina is een lijst van blokken, zodat er een blok bij kan zonder verbouwing.

## 9. Open punten

1. **De contactpersoon.** Besloten op 19-12: de klus toont de naam van de contactpersoon bij het bedrijf, zonder telefoonnummer. Het nummer van de zzp'er ziet de planner op zijn pagina in het netwerk (E12). Aangevuld op 24-12 (ARCHITECTUUR 3.98): heeft hij de klus geaccepteerd, dan staat bij De klus ook de projectleider op locatie, met telefoon en e-mail om op te tikken, als het bedrijf die heeft ingevuld.
2. **Zie ook D2, open punt 2**: of de zzp'er de antwoorden ziet voor het vastleggen.

## 10. Met Planning (P.2, 24-12)

Planning hoort bij de kern (MASTERPLAN besluit 33). Een klus uit Inplannen (J2) heeft shifts. Een klus zonder shifts werkt zoals hierboven.

**Wat erop staat**

- **De kop** noemt de eerste en de laatste dag van zijn shifts.
- **Je shifts**, een nieuw blok na De klus (blok 3). Hetzelfde blok als op D2: per dag de shifts met begin, eind en de rol. Per shift de stand, in woorden:

| Stand | Wanneer |
|---|---|
| Wacht op je antwoord | de uitnodiging is nog niet beantwoord |
| Je voorstel ligt bij het bedrijf | hij stelde andere dagen of tijden voor |
| Nog niet bevestigd | hij accepteerde, de planner heeft de planning nog niet bevestigd |
| Bevestigd | de planner bevestigde de planning na de laatste wijziging aan die shift (J2) |
| Wacht op je akkoord over tijden | het bedrijf wijzigde de shift nadat hij accepteerde (J1) |
| Afgemeld | hij meldde zich af voor die shift |
| Vervallen | het bedrijf haalde de shift weg, met de datum. De shift blijft zichtbaar, zodat hij weet wat er gebeurde |

- **Een botsing**, alleen voor hem: de shift valt samen met een andere klus, een blokkade of een afspraak in zijn eigen agenda (F5).
- **Wat er nu van je gevraagd wordt** (blok 2) krijgt erbij: een gewijzigde shift die op zijn akkoord wacht, en een voorstel van het bedrijf over dagen en tijden.
- **De chat van het project** (J4, PL-7), een nieuw blok na Berichten. Hij ziet de berichten en bij elk bericht de naam van wie het schreef. Een lijst van wie er op het project staat, ziet hij er niet. Onder het veld staat de regel dat werkinstructies in de opdracht horen en niet in de chat, en dat niets uit de chat in een dossier komt. Bij een klus van een crew-leverancier is het blok er niet: crewleden lezen niet mee (J4 7).
- **Berichten** (blok 10) blijven het gesprek met het bedrijf over deze klus (KE-20). Ze staan ook in Berichten (J8), bij zijn andere gesprekken. Een link Alle berichten gaat daarheen.
- **Onderaan** staan Afmelden en Ik kan toch niet.

**Wat je er kunt doen**

| Handeling | Wat er gebeurt |
|---|---|
| Accepteren, per shift of alles | zolang de klus op zijn antwoord wacht. Zoals op D2 (hoofdstuk 10) |
| Andere dagen of tijden voorstellen | zoals op D2 (PL-4). Ook na het accepteren, voor shifts die nog niet zijn begonnen. Tot het bedrijf akkoord geeft, gelden de shifts zoals ze zijn |
| Akkoord, Kan ik niet of Ander voorstel bij een gewijzigde shift | zoals op D2, in de stand Wacht op je akkoord over tijden |
| Afmelden | PL-3. Hij kiest een of meer van zijn shifts die nog niet voorbij zijn. Een bevestiging, zonder veld voor een reden. Daarna staan die shifts op Afgemeld, komen de plekken open in Inplannen (J2), en krijgen eigenaar, planner en de projectleider van het project een melding. Komt de klus van een crew-leverancier (J12), dan krijgen eigenaar en planner van de leverancier de melding en kiest de leverancier de vervanger; het bedrijf van het project krijgt een melding en ziet in Inplannen Afgemeld onder Crew van een leverancier (J2 3). De klus en het dossier blijven: wat er is afgesproken, verandert niet. Terugdraaien doet hij niet zelf. Hij stuurt een bericht, en de planner kan hem weer op de shift zetten; dat krijgt hij als voorstel, zoals een gewijzigde shift | Een zzp'er kan daarna iemand voordragen die zijn plek overneemt: Niemand of Iemand voordragen, met een naam en een e-mailadres en verder niets (R.3, ARCHITECTUUR 3.139). Zichzelf, of iemand die al op die shifts staat, kan niet; het venster zegt dat en blijft open. Bij een klus van een crew-leverancier niet: de leverancier kiest.
| Wie je voordroeg | Onder Afmelden staat per voorstel Je droeg {naam} voor, met de stand: het bedrijf kiest, het nodigt uit, het kiest dit keer zelf, of de shifts zijn begonnen. Of het bedrijf die persoon al kent, staat er nooit (R.3). |
| Wie met jou meekomt draagt iemand voor | KE-5. Meldt iemand die hij meenam zich af en draagt hij een vervanger voor, dan staat er {naam}, die met jou meekomt, draagt {vervanger} voor, met het aantal shifts. Uitnodigen opent Meenemen (E6 in de keten) met die persoon en die shifts ingevuld; Dit keer niet laat het hem weten. Hij kiest, omdat hij die persoon inhuurt (3.139) |
| Ik kan toch niet | blijft voor de hele klus, met het verplichte bericht. Al zijn shifts komen open |
| Schrijven in de chat | vanaf dat hij een shift accepteerde, tot het project is gearchiveerd of zijn klus is geannuleerd (J4 5). Na het archiveren kan hij de chat nog lezen |

**Standen**

- **De afspraken zijn gewijzigd** (5) blijft gelden voor de prijs en de voorwaarden. De shifts veranderen met een voorstel, niet door annuleren.
- **Alle shifts afgemeld.** De klus blijft staan. Het bedrijf beslist of het de klus annuleert.
- **Laden en mislukt** van de chat staan los van de rest van de pagina: lukt de chat niet, dan werkt de klus gewoon.

**Gegevens**

Nieuw in stap P.4, de namen zijn een voorstel: `shift_assignments` en `shift_proposals` (D2 10), de edge function `sign-off` (zet de plekken op Afgemeld en maakt de meldingen; de mail gaat volgens de voorkeuren en noemt geen reden), en de chat uit J4. `job_detail` geeft de shifts met hun stand. Elke overgang loopt via een functie in de database of een edge function.

**Wat verder belangrijk is**

- **Afmelden vraagt geen reden.** Kordis bewaart alleen voor welke shifts en wanneer. Wie iets wil uitleggen, stuurt een bericht.
- **In een melding over een shift** staan de shift en de tijden, nooit een prijs of een uitkomst.

**Open punten**

1. **Afmelden zonder reden.** Besloten in ARCHITECTUUR 3.90: de knop heet Afmelden, de stand Afgemeld, en Kordis bewaart geen reden. Zo legt Kordis geen gegeven over gezondheid vast. De privacyverklaring noemt het bij de nieuwe versie voor Planning.

## Klaar wanneer

Een zzp'er vindt op deze pagina alles over een klus zonder te bellen, en ziet bovenaan de ene handeling die nu van hem gevraagd wordt.
