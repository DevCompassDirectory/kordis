# J2 Projectdetail, stap Inplannen

| | |
|---|---|
| Route | `/projecten/:id/team` (Inplannen). Uitvragen, op `/projecten/:id/uitvragen`, staat sinds 27-12 in J16 |
| Voor wie | eigenaar, planner en de projectleider van dit project. Akkoord geven op een ja alleen eigenaar en planner (7) |
| Fase | MP, Planning in de kern. Nieuw. J3 (planningsoverzicht en bevestigen) en J7 (afmeldingen en vervanging) zijn onderdelen van deze stap. Sinds 25-12 ook de klus per persoon, die eerst in Mensen stond (ARCHITECTUUR 3.101), gebouwd in P.9b. Sinds 27-12 in twee stappen: Uitvragen en Inplannen. J3 staat sindsdien in Dossiers (E4.1) (P.24, ARCHITECTUUR 3.134). Sinds 27-12 (ontwerp Uitvragen, ARCHITECTUUR 3.135) is Inplannen per plek. Sinds U.9e staat wie uit Uitvragen terugkwam onder Kan bij de plek, en kiest de planner wie erop komt |
| Flows | PL-1, PL-2, PL-3, PL-4, PL-5, PL-6, PL-11, KE-3, KE-15, KE-20, KE-24 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`. De indeling van het project staat in E4. Het ontwerp van Uitvragen en het akkoord staat in `docs/superpowers/specs/2026-12-27-uitvragen-design.md`.

Inplannen is stap 3 van het project, na Opzet en Uitvragen en voor Dossiers (E4, ARCHITECTUUR 3.101, 3.134). Tot 24-12 heette de tab Team (3.98), tot 27-12 Inhuur. De naam van het bestand, de route en de naamruimte `team` blijven.

Uitvragen is stap 2 van het project, sinds 27-12 (P.24). Wat er staat, staat sinds het ontwerp Uitvragen (27-12, ARCHITECTUUR 3.135) in J16. Tot dan stonden Uitvraag en Crew aanvragen hier, eerst als tabs in het paneel Wie en daarna in sectie 10 van dit document. Dit document gaat over Inplannen.

## 1. Functie

Stap 3 van het project: wie komt er? Mensen op de shifts zetten en zien wat nog open is. Alles wat de planner daarvoor nodig heeft, zit in deze stap: zijn eigen mensen, zijn netwerk, wie uit Uitvragen kan (Kan), de tegenvoorstellen en de afmeldingen. En per persoon of hij komt: het akkoord op een ja, de uitnodiging, het antwoord, zijn klus en annuleren. Hij hoeft het project niet uit. Mensen uitvragen gebeurt in de stap ervoor, Uitvragen (J16). De planning bevestigen gebeurt in de stap erna, Dossiers (E4.1).

Een ja van een zzp'er in een uitvraag is zijn akkoord, op zijn eigen voorwaarden. Daarom is Inplannen voor wie uit Uitvragen terugkwam alleen nog akkoord geven: per plek, of voor een keuze in een keer. Na het akkoord is de klus er en is hij geaccepteerd. Er komt geen tweede ronde.

Dit is de puzzel die de planner nu in een spreadsheet legt. Inplannen maakt hem overzichtelijk, zonder hem voor de planner op te lossen.

## 2. Hoe je hier komt en waar je heen gaat

Van de stap Inplannen van het project (E4), en met Naar Inplannen uit Uitvragen (J16). Van het Planbord (J5), met de shift waar het om gaat al gekozen. Van een melding: een ja die bijna vervalt, een tegenvoorstel, een afmelding, een klus die werd geaccepteerd of afgewezen. Antwoorden op een uitvraag en namen van een leverancier komen binnen in Uitvragen (J16); wie ja zei of wie een leverancier noemde, staat daarna hier op de plek. Vanuit hier opent Persoon inhuren (E6) als paneel. Wie accepteert of wie een akkoord krijgt, krijgt een dossier: dat volg je in Dossiers (E4.1). Naar Dossiers staat in Overzicht.

## 3. Wat erop staat

1. **De stappen van het project** (E4). Inplannen is de gekozen stap.
2. **De telling** staat rechts in Overzicht (J3): groot het aantal bezette plekken van het totaal, een balk, en daaronder Geaccepteerd, Via leveranciers, Gevraagd en Open. Zo telt het volgens de standen hieronder. Of de planning is bevestigd, en wanneer, staat in Overzicht, niet bovenaan de pagina (D.7b, herzien 26-12). Sinds 27-12 staat onder de telling geen Planning bevestigen meer, maar de regel Alles ingepland? Rond de dossiers af en bevestig de planning bij Dossiers, met de knop Naar Dossiers (P.24).
3. **Wat op je wacht.** Alleen als er iets is, bovenaan, met per regel de knop:

| Regel | Knop |
|---|---|
| Plekken met een ja die op je akkoord wachten (4) | Bekijken, opent de eerste dag met zo'n plek |
| Een klus in concept (E6) | Verder |
| Een voorstel van een zzp'er over de afspraken (KE-24) | Bekijk voorstel |
| Een tegenvoorstel op dagen of tijden (PL-4) | Bekijk voorstel |
| Iemand heeft zich afgemeld (PL-3) | Vervanger kiezen. Bij crew van een leverancier geen knop: de leverancier kiest de vervanger (J12) |
| {naam} draagt {vervanger} voor op {n} shifts: bij het afmelden droeg hij iemand voor (3.139) | Uitnodigen opent Persoon inhuren met die shifts gekozen: wie al in je netwerk staat via die relatie, iemand nieuws met naam en adres ingevuld. Dit keer niet laat het hem weten. Zijn de shifts begonnen, dan zegt een melding dat |
| Een shift is gewijzigd en iemand moet nog akkoord geven | Herinner |

Antwoorden op een uitvraag, een uitvraag in concept en namen van een leverancier wachten sinds 27-12 in Uitvragen (J16). Wie ja zei of wie een leverancier noemde, staat hier onder Kan bij zijn plek (4). In Wat op je wacht staan sinds U.9e twee regels over Kan, alleen voor eigenaar en planner: per dag {dag}: {n} mensen wachten op bericht, met Laten weten, voor wie kan op een shift die vol is; en De ja van {naam} vervalt over {n} dagen, zonder knop, voor een ja die binnen zeven dagen vervalt.

Bij de stap Inplannen staat geen getal (E4 7). Een uitnodiging zonder antwoord staat hier niet. Die staat bij de persoon, in Per persoon, met Herinner.

4. **De planning, met een schakelaar tussen twee weergaven.** Boven de planning een balk: Per dag en Per persoon als een blok met twee knoppen, bij Per dag een keuze Alle rollen of een rol, en rechts Persoon inhuren (E6), ook zonder shifts.

Zijn er nog open plekken, dan staat boven de planning een regel met de knop Naar Uitvragen. Kan er iemand op een open plek, dan zegt hij {n} mensen kunnen, {n} plekken open., met een ? die bij aanwijzen uitlegt: Kies per plek wie erop komt en geef akkoord. Wie je niet kiest, laat je daarna weten. Kan er niemand, dan zegt hij Nog mensen nodig? Vraag ze uit bij Uitvragen.

Rechts van de planning, op een telefoon eronder: Overzicht (J3) en **Wie kan er nog**. Wie kan er nog kiest een dag en een rol met open plekken en toont de eerste drie die op die dag beschikbaar zijn, eigen personeel en netwerk, elk met Kiezen. Kiezen zet hem op een plek per shift van die rol op die dag, zoals het paneel Wie het doet. Heeft een rol op meer dagen open plekken, dan staat bovenaan de keuze ook Alle {n} open dagen · {rol}: daar staan wie op al die dagen beschikbaar is, en Kiezen zet hem op elke dag (ARCHITECTUUR 3.138). Hele netwerk opent dat paneel. Wie de klus al heeft, staat er niet bij. De keuze van dag en rol staat op een eigen regel onder de kop van de kaart, over de volle breedte, zodat hij nooit wordt afgeknipt.

**Per dag**, de standaard, als accordeon (ARCHITECTUUR 3.102). Dicht staat per dag de datum, de shifts met hun tijden, en rechts hoeveel plekken bezet, gevraagd en open zijn. Een dag waar de planner een plek koos, blijft open. Open per shift de rollen met hun plekken:

Zoals de proef (D.7b): elke dag is een eigen kaart. Dicht staan rechts een balk met de bezette plekken, 3/4, en een label: Bezet, {n} open of {n} gevraagd. Open staat per shift en per rol de kop met hoeveel er nodig zijn, en per persoon de initialen, de naam, hoe hij komt (Eigen personeel, Zzp'er of Via de leverancier), zijn stand als label, Herinner bij een uitnodiging zonder antwoord, en ⋯ met de handelingen. Een open plek staat gestippeld, met hoeveel mensen in het netwerk die dag kunnen en Iemand kiezen. Het vakje blijft, om meer plekken tegelijk te kiezen, en ⋯ kiest alle open plekken van de rol op die dag of dezelfde plek op alle dagen. Hoeveel er kunnen, haalt de app pas op als de dag open is. Te veel mensen staat bij de kop van de rol, met Kies wie blijft. Crew van een leverancier heet in het label kort Via leverancier.

**Kan** (U.9e, ontwerp `2026-12-27-uitvragen-werkbaar-design.md`). Onder de plekken van een shift en rol staat Kan: wie in een uitvraag ja zei en wie een leverancier noemde, nog op geen plek. Kordis zet niemand vanzelf op een plek en stelt niemand voor. Bij de kop van de rol staat {n} nodig · {n} bezet · {n} open. Dan de plekken: wie erop staat, en een regel voor de open plekken met Iemand kiezen. Dan Kan, als een vlak met de kop Kan en {n} · zei ja of genoemd door een leverancier. Per regel:

- **Wie andere voorwaarden vraagt** dan jullie vaste afspraak (0120) staat hier zonder vakje, met de regel vraagt andere voorwaarden en Antwoorden naar zijn rij in Uitvragen (J16 3.1). Na Akkoord kun je hem kiezen.
- **Een ja van een zzp'er:** de initialen, de naam, en eronder Nog {n} dagen om akkoord te geven · tot en met {datum}. Die dag is de dag van zijn antwoord plus zijn eigen Dagen vasthouden (F5, J16 5). Kan hij op andere tijden, dan staan die erbij; na het akkoord gelden ze alleen voor zijn plek (ARCHITECTUUR 3.127). Voor eigenaar en planner zijn voorwaarden, met waar ze vandaan komen: Volgens jullie vaste afspraak, Uit zijn eigen voorwaarden, of Andere voorwaarden dan de vaste afspraak als er een afspraak voor de rol is en hij toch eigen voorwaarden gaf (ARCHITECTUUR 3.143).
- **Een naam van een leverancier:** de naam, met Genoemd door {leverancier} · zonder akkoord van jou staat hij nergens op. Ontbreekt een vereist certificaat, dan staat dat erbij (PL-2).
- **Een vervallen ja** staat er nog een week, met Vervallen op {datum}, zonder vakje. Zijn shifts zijn bij hem weer vrij. Staat er geen ja meer die geldt, dan is Kan er niet (28-12).
- **Een vakje** om te kiezen wie erop komt, voor eigenaar en planner. Je kiest er nooit meer dan er open plekken zijn: daarna kan er geen vakje meer aan, en staat er Je koos er {n}: er zijn {n} plekken open. Vink je iemand aan die ook op andere shifts ja zei, dan staat onder hem Ook op de {n} andere shifts waar {naam} kan; een klik vinkt hem daar ook aan, zolang er een plek open is (ARCHITECTUUR 3.138). Onderaan staat dan een vaste balk: {n} gekozen, Keuze wissen en Akkoord geven.
- **⋯** met Dit keer niet (4).

Is de shift vol, dan zegt de kop {n} · deze shift is vol, staat bij een ja Zei ja · wacht op bericht van jou en bij een naam Genoemd door {leverancier} · wacht op bericht van jou, en staat rechts in de kop Laten weten aan {n} (4). Vanaf tien mensen klapt Kan in: de eerste tien staan er, met Toon alle {n} eronder, zodat openklappen niets erboven laat verspringen. Een projectleider ziet Kan met de namen en Wacht op akkoord van de planner, zonder voorwaarden, zonder vakjes en zonder ⋯.

**De standen van een plek.** Dit is de vaste lijst. Het Planbord (J5), de stap Inplannen in de kop van het project (E4 7) en een aanvraag (J12) gebruiken dezelfde woorden en tellen zo.

| Stand | Wat er staat | Telt als |
|---|---|---|
| Open | Open, als knop | open |
| Gevraagd | Uitgenodigd, met de naam (E6); Aangevraagd, bij een leverancier die nog geen naam gaf | gevraagd |
| Bezet | de naam, met Medewerker, Geaccepteerd, Wacht op akkoord over tijden of Crew van een leverancier (na een gewijzigde shift: Wijziging bij de leverancier) | bezet |
| Afgemeld | de naam, met Afgemeld | open |

Een plek is open tot er iemand op staat (U.9b). Een uitvraag maakt een plek niet bezet en niet gevraagd: wie ja zei of genoemd is, staat onder Kan, en de plek telt als open tot het akkoord. Zo ziet de telling niet meer mensen dan er komen.

Een plek van crew heet altijd Crew van een leverancier, ook als het crewlid zzp'er is. Wijzigt het bedrijf een shift, dan staat er Wijziging bij de leverancier tot de leverancier antwoordt (J12); daarna weer Crew van een leverancier. Zo ziet het bedrijf niet of het crewlid in dienst is of zzp'er. Meldt een crewlid zich af, dan staat de plek als Afgemeld onder Crew van een leverancier, en kiest de leverancier de vervanger.

Bij een naam staan, als het speelt: een teken als een vereist certificaat ontbreekt of verloopt, en een teken bij een botsing. Bij crew van een leverancier staat alleen of een vereist certificaat ontbreekt (PL-2), en geen teken voor een botsing. Een botsing is: dezelfde persoon staat op dezelfde tijd ergens anders, of zijn eigen agenda zegt bezet (PL-11). Waarom hij bezet is, staat er van buiten het eigen bedrijf niet (8). Wacht een zzp'er op een plek nog op zijn dossier, dan staat bij zijn plek Wacht op dossier; is het vastgelegd en nog niet door allebei getekend, Wacht op handtekening. Na de laatste handtekening is hij vanzelf bevestigd (3.139, J3, E4.1). Een open plek waarvoor wie zich afmeldde iemand voordroeg, zegt {naam} draagt {vervanger} voor, met · in je netwerk als het bedrijf die persoon al kent.

**Per persoon.** Iedereen op het project, in drie groepen: eigen medewerkers, ingehuurd (wie is uitgenodigd of wie de klus heeft), en crew per leverancier. Per persoon:

| Onderdeel | Opmerking |
|---|---|
| De naam | een knop: openen geeft het paneel van die persoon (hieronder). Meer heeft dat dus niet nog eens, en Annuleren staat daar als laatste, met een lijn erboven |
| Wat hij is, in woorden | Medewerker; Concept; Uitgenodigd, sinds een datum; Voorstel van naam; Wacht op naam, na een tegenvoorstel van het bedrijf; Geaccepteerd, en als hij een deel nam: Accepteerde 3 van de 5 shifts; Crew van een leverancier |
| De knop | de ene handeling die aan de beurt is: Verder bij een concept, Herinner bij een uitnodiging zonder antwoord of na een tegenvoorstel, Bekijk voorstel bij een voorstel. Anders geen |
| De dagen | als kolommen, in elke cel de tijd en daaronder de rol; de naam van de shift staat in de tooltip. Zo ziet de planner in een blik wie wanneer staat en waar iemand dubbel staat |

Elke groep is een kaart met zijn naam en het aantal in de kop, en de mensen als rijen van rand tot rand: de avatar, de naam met een regel eronder (rollen, dagen of shifts), de stand in een eigen kolom en de knop rechts. De avatar heeft dezelfde kleur als in Per dag en Wie: roze voor eigen mensen, blauw voor wie je inhuurt, lila voor crew. Bij crew staat de uitleg van de leverancier als eerste regel in de kaart. Onderaan, ingeklapt als eigen kaart met het aantal: Afgewezen en geannuleerd, met wie zich terugtrok en zijn bericht, en wie Dit keer niet kreeg. Het rooster met de dagen is een kaart met de titel De dagen in de kop, onder de planning en Overzicht, over de volle breedte, zodat er zoveel dagen in passen als kan. Op een telefoon de lijst zonder de dagen, en de weergave per dag.

**Het paneel van een persoon.** Opent vanuit Per persoon of vanuit een plek. Bovenaan de naam, en daaronder op een regel de onderneming en de stand van zijn klus, een keer: Geaccepteerd als hij heeft geaccepteerd, anders het woord van de meeste plekken, zoals Uitgenodigd. Dan zijn shifts op dit project als lijst met een rij per shift: de dag, de shift met als rol eronder, en rechts alleen wat de plek is als dat iets anders is dan de klus (Wacht op akkoord over tijden, Afgemeld). Zo staat Geaccepteerd niet bij elke shift, net als in het paneel van een crewlid. De handelingen staan onderaan in de voet van het paneel, de volgende stap rechts en Annuleren links. Verder:

| Wie | Wat er staat | Handelingen |
|---|---|---|
| Een zzp'er | de stand van zijn klus in woorden | Herinner bij een uitnodiging zonder antwoord, Bericht sturen, Annuleren, en Naar Dossiers als hij heeft geaccepteerd. Bij een concept alleen Verder |
| Een medewerker | geen klus en geen dossier | per shift Leegmaken |
| Crew van een leverancier | alleen of een vereist certificaat ontbreekt (PL-2) | Plek intrekken |

**Zonder shifts.** Heeft het project nog geen shifts, dan zijn er geen plekken en geen weergave per dag. Bovenaan staat dat de dagen eerst komen, met de link naar Opzet, en de keuze om iemand in te huren voor hele dagen: Persoon inhuren zonder shifts (E6). Wie zo is ingehuurd, staat in Per persoon, zonder dagen. Vraag je in Uitvragen een rol voor een hele dag, dan maakt Kordis daar een shift van (J16 4.1); wie ja zegt, staat hier dan op die plek.

**Persoon inhuren zonder shifts** staat ook als rustige link onder de planning, voor iemand die de hele periode komt, zoals een productieleider.

5. **Overzicht** (J3), rechts. Hoeveel van de plekken bezet zijn, en hoe: Geaccepteerd, Via leveranciers, Gevraagd en Open. Voor eigenaar en planner sinds U.9e ook Kunnen, wachten op jouw keuze (hoeveel mensen kunnen op een open plek) en Wachten op bericht (wie kan op een shift die vol is), als het speelt. Daaronder Naar Dossiers, met de regel Alles ingepland? Rond de dossiers af en bevestig de planning bij Dossiers. Te veel, te weinig en een botsing staan sinds D.7b bij de dag en de rol zelf, niet meer in een lijst per dag.

**Planningsoverzicht en bevestigen (J3) staat sinds 27-12 in Dossiers (E4.1, P.24).** Daar staat hetzelfde overzicht met Planning bevestigen en een regel wat nog open is. Eigen medewerkers en crew van een leverancier zijn meteen bevestigd. Een zzp'er pas als zijn dossier is afgerond: een dossier met een uitkomst, een concept met een uitkomst of vastgelegd. Vastleggen en tekenen mogen later komen. Wie een zzp'er meenam (keten), zodra het dossier van die zzp'er is afgerond. Wie wacht, staat in het overzicht en in het venster als {count} persoon wacht op een afgerond dossier, en op zijn plek als Wacht op dossier. Na het bevestigen zegt de melding hoeveel er nog wachten. Later opnieuw bevestigen bevestigt hen. Is de planning al bevestigd, dan staat onder Opnieuw bevestigen dat er sinds het bevestigen iets is veranderd, en op welke dag hij is bevestigd. Het venster heet dan ook Opnieuw bevestigen.

## 4. Wat je er kunt doen

**Kiezen en akkoord geven.** Onder Kan vink je aan wie erop komt, tot het aantal open plekken, en geef je met de balk onderaan Akkoord geven. Een venster noemt wie je koos en op welke dag en shift, met Akkoord geven op {n} plekken. Alleen eigenaar en planner. Akkoord gaat per zzp'er via `assign-inquiry` en per naam van een leverancier via `choose-crew-name`. Na het akkoord:

- is er een klus, meteen geaccepteerd, met de shifts waarop hij akkoord kreeg en de voorwaarden uit zijn antwoord. Per persoon en project een klus (ARCHITECTUUR 3.104): later meer akkoord op hetzelfde project gaat op dezelfde klus;
- staat hij op de plek als Geaccepteerd, en begint zijn dossier in Dossiers (E4.1). Hij hoeft niets meer te doen; hij krijgt een melding en de shifts staan in zijn agenda;
- blijft wie er verder ja zei op een shift en rol die nu vol is, staan onder Kan met Zei ja · wacht op bericht van jou. Kordis stuurt hem niet vanzelf Dit keer niet: dat doe je met Laten weten (U.9b);
- krijgt bij een naam de leverancier bericht dat je hem koos, in de app, zonder mail;
- telt het gratis dossier, zoals nu bij versturen. Een ja of een concept telt niet mee.

Wat kan misgaan, en wat er dan staat:

| Wanneer | Wat er gebeurt |
|---|---|
| De ja is vervallen: de laatste dag is voorbij, ook als de planner al keek | de melding Deze ja is vervallen. Er ontstaat geen klus. De plek is weer open en staat weer in Uitvragen bij Open plekken (J16 5). Je vraagt hem daar opnieuw |
| Twee planners geven tegelijk akkoord op dezelfde plek | de eerste krijgt de plek. De tweede krijgt Deze plek is al bezet, en er komt geen tweede klus |
| De shift is gewijzigd na zijn antwoord | zijn antwoord op die shift is vervallen en hij is opnieuw gevraagd (J16 5). Akkoord op het oude antwoord kan niet; de plek staat weer op Uitgevraagd |
| De gratis dossiers zijn op | akkoord kan niet. De knop zegt `common.error.cannotHire.freeUsed`, met voor de eigenaar `common.error.cannotHire.link`. Er ontstaat geen klus |
| Een keuze met meer mensen, waarvan een niet kan | wie kan, krijgt akkoord: een fout houdt de rest niet tegen. Het venster zegt Akkoord op {n} van {n} plekken, en per naam waarom het niet kon |

**Dit keer niet.** In ⋯ van een regel onder Kan. Een venster zegt wat er gebeurt, met Dit keer niet. Bij een zzp'er gaat het via `assign-inquiry` met `not_this_time`: hij krijgt een melding, en zijn shifts zijn bij hem weer vrij. Bij een naam van een leverancier gaat het via Plek intrekken (`withdraw-crew-slot`): de leverancier krijgt een melding. Geen eigen functie (ARCHITECTUUR 3.136).

**Laten weten.** Bij een shift en rol die vol is, en in Wat op je wacht voor een dag. Een venster noemt wie het krijgt, met een vakje per persoon dat aan staat: je zet uit wie je nog wilt houden, bijvoorbeeld als reserve. Laten weten aan {n} is dan Dit keer niet voor wie aan staat, zoals hierboven. Daarna zegt een melding {n} mensen weten dat het dit keer niet doorgaat.

**Iemand inplannen.** De planner kiest een of meer open plekken: een plek, alle plekken van een rol op een dag, of dezelfde plek op alle dagen. Dan opent een paneel Wie. Sinds 27-12 met twee tabs (P.24); uitvragen aan je netwerk en aan leveranciers gebeurt in Uitvragen (J16).

| Tab | Wat er gebeurt |
|---|---|
| Eigen mensen | de medewerkers van het bedrijf (J6). Kiezen zet ze direct op de plekken: geen uitnodiging, geen dossier (PL-5). Ze krijgen een melding en zien de shifts in hun agenda |
| Netwerk | zoeken in het eigen netwerk (E10). Kiezen opent Persoon inhuren (E6) als paneel, met de gekozen shifts en de rol ingevuld. Is er een vaste afspraak, dan staat die er al. Verstuurd: de plekken staan op Uitgenodigd |

In de tabs Eigen mensen en Netwerk staat per persoon wat de planner nodig heeft om te kiezen: de rollen die hij heeft, of hij de vereiste certificaten heeft (als hij zijn paspoort deelt), of hij kan op die dagen (beschikbaarheid uit F5 en zijn eigen agenda: kan, bezet, onbekend; een medewerker zonder eigen agenda in H6 is onbekend), en een botsing met een ander project. Een ja in een uitvraag houdt zijn shifts vast, ook hier: die staan als vastgehouden (J16 5). De planner kan filteren op heeft de rol, kan op deze shifts en certificaten in orde. De volgorde is die van de naam. Kordis zet niemand bovenaan. Elke persoon is een rij met de avatar, de naam, wat hij heeft en of hij kan eronder, en rechts Inplannen of Uitnodigen.

**De andere handelingen:**

| Handeling | Wat er gebeurt |
|---|---|
| Bekijk voorstel | het tegenvoorstel van een zzp'er op dagen of tijden naast wat er gevraagd was. Akkoord, afwijzen, of zelf een ander voorstel (PL-4): per shift andere tijden, ingevuld met wat hij voorstelde (P.20, ARCHITECTUUR 3.127). Een dag die hij erbij wil, staat er als Dag erbij met de tijden; Akkoord maakt er een shift van, een ander voorstel laat hem weg (P.21, 3.128). Akkoord: de shifts van zijn klus worden wat hij voorstelt. Een voorstel over de prijs of de voorwaarden staat ook hier, naast wat er was afgesproken: Akkoord, Afwijzen of een ander voorstel (KE-24) |
| Verder | een klus in concept: Persoon inhuren (E6) met wat al is ingevuld |
| Vervanger kiezen | bij een afmelding: de plek staat open, en het paneel Wie opent met de filters heeft de rol, kan op deze shifts en certificaten in orde al aan. De planner kiest. Dan verder zoals inplannen (PL-3). Niet bij crew van een leverancier: die kiest zelf de vervanger, en Inplannen toont daarna de nieuwe naam (J12) |
| Een plek leegmaken | bij een medewerker: hij gaat eraf, met een melding. Bij een zzp'er: zijn klus verliest die shift, met een melding. Is het zijn laatste shift op het project, dan is het annuleren van de klus: het venster zegt dat en biedt Annuleren aan |
| Annuleren | in het paneel van een zzp'er. Een bevestiging met een verplichte reden. `cancel-booking`: hij gaat van al zijn shifts op dit project af, open verzoeken om te tekenen vervallen, een vastgelegd dossier wordt ingetrokken, en hij krijgt een bericht met de reden. Daarna kan de planner een nieuwe uitnodiging beginnen met dezelfde gegevens |
| Bericht sturen | in het paneel van een zzp'er: een bericht bij deze klus (KE-20) |
| Persoon inhuren zonder shifts | naar Persoon inhuren (E6) als pagina, zonder shifts. Na het versturen terug naar Inplannen |
| Plek intrekken | bij een plek van crew, of een plek die op Aangevraagd staat. Na een bevestiging. De leverancier krijgt een melding. Iemand in dienst van de leverancier gaat er vanzelf af; staat er een zzp'er op, dan haalt de leverancier de shift van zijn klus (J12). De plek is daarna open. Een hele uitvraag stoppen is Sluiten in Uitvragen (J16 3) |
| Een rol per shift kiezen | heeft iemand meer rollen op het project, dan kiest de planner per shift welke rol het is. De prijs blijft die van de klus (PL-1) |
| Planning bevestigen | sinds 27-12 in Dossiers (E4.1). Wie klaar is, krijgt een melding dat zijn shifts vaststaan. De shifts staan in zijn agenda als Bevestigd (F4 10). Een zzp'er pas als zijn dossier is afgerond (5). Bevestigen kan opnieuw na een wijziging |
| Herinner | aan wie nog niet antwoordde op een uitnodiging of een gewijzigde shift. Aan wie nog niet antwoordde op een uitvraag: in Uitvragen (J16 3) |

## 5. Standen

- **Nog geen shifts.** De stap zegt dat de dagen eerst komen, met de knop naar Opzet, bij Dagen en shifts (J1), en Persoon inhuren zonder shifts (3).
- **Nog geen rollen.** De stap zegt dat de rollen eerst komen, met de knop naar Opzet (E4.6).
- **Nog niemand.** Per persoon zegt dat er nog niemand op het project staat. Iemand inplannen staat bij de plekken die je kiest. Een project met shifts waar nog niemand op een plek staat, opent op Uitvragen (E4 5).
- **Iemand kan.** Hij staat onder Kan met Nog {n} dagen om akkoord te geven. Vervalt zijn ja binnen zeven dagen, dan staat het ook in Wat op je wacht.
- **Een ja is vervallen.** Hij staat onder Kan met Vervallen op {datum}, zonder vakje. Akkoord op een scherm dat nog open stond, geeft Deze ja is vervallen (4).
- **De shift is vol en er kan nog iemand.** Kan zegt {n} · deze shift is vol, wie kan heeft geen vakje, en Laten weten aan {n} staat in de kop (4).
- **Deze plek is al bezet.** Een andere planner gaf net akkoord. De plek toont wie er nu staat.
- **De gratis dossiers zijn op.** Wie kan, blijft onder Kan staan; Akkoord geven zegt `common.error.cannotHire.freeUsed` (4). Eigen mensen inplannen kan wel.
- **De zzp'er heeft zich teruggetrokken.** Hij staat onder Afgewezen en geannuleerd, met zijn bericht. Zijn plekken zijn weer open.
- **Alles bezet.** De telling zegt het. Naar Dossiers in Overzicht brengt je naar Planning bevestigen.
- **Wacht op dossier.** Een zzp'er die accepteerde of akkoord kreeg, maar wiens dossier nog niet is afgerond. Op zijn plek staat Wacht op dossier. Planning bevestigen in Dossiers bevestigt hem nog niet; opnieuw bevestigen na het afronden wel.
- **Overboeking.** Op een shift staan meer mensen dan er nodig zijn, bijvoorbeeld na minder nodig in Dagen. Het overzicht zegt bij welke shift, en de planner kiest wie blijft. Wie niet blijft, krijgt de shift eraf met een melding. Kordis kiest niet. Een akkoord maakt geen overboeking: op een volle plek geeft het Deze plek is al bezet.
- **Een botsing.** Een teken bij de naam en in het overzicht. Inplannen kan; de planner beslist.
- **Iemand zonder account**, uitgenodigd op e-mailadres. Zijn beschikbaarheid is onbekend tot hij accepteert.
- **Een zzp'er accepteert een deel.** Hij accepteerde per shift (D2): de shifts die hij niet nam, komen open. Bij de plek staat dat hij die niet kon. Dit geldt voor een uitnodiging (E6); in een uitvraag antwoordt hij al per shift.
- **Gewijzigd na het bevestigen.** De telling zegt dat er iets veranderde sinds het bevestigen, met wat. Opnieuw bevestigen kan.
- **Een gewijzigde shift begint zonder antwoord van de zzp'er.** Dan gelden de oude tijden (D2). De planner houdt de plek, of maakt hem leeg (4).
- **Gearchiveerd.** Alles leesbaar, geen handelingen.
- **Na opzeggen.** Alles leesbaar. Inplannen, uitnodigen, akkoord geven en uitvragen kan niet, ook geen eigen mensen (9, besloten). De knoppen zeggen waarom en wijzen naar H4.
- **Tijdens de pilot.** Geen verschil.
- **Laden, mislukt** volgens de leeswijzer. Bij mislukt blijft wat de planner koos staan.

## 6. Gegevens

Bestaand: `bookings`, `booking_roles`, `project_roles`, `connections`, `standing_agreements`, `availability`, `booking_missing_required`, `shift_assignments`. Versturen via `send-booking-invite`.

Nieuw in stap P.4, de namen zijn een voorstel: `shift_assignments` (wie op welke plek staat: een klus, een medewerker of een plek van een crewaanvraag, met de rol), `crew_requests` met hun plekken, de bezette tijden uit de eigen agenda's (H6), en functies voor inplannen, een plek leegmaken, een voorstel op tijden beantwoorden, crew aanvragen en de planning bevestigen. Elke overgang loopt via een functie in de database of een edge function.

Sinds het ontwerp Uitvragen (27-12, ARCHITECTUUR 3.135) komt Kan uit het nieuwe model van de uitvraag (DATABASE, bouwplan U.2): de antwoorden van een zzp'er met zijn voorwaarden en zijn laatste dag, en de plekken van een leverancier met hun namen. Kan leest `project_provisional` (0107, sinds 0108 met de namen van een leverancier als `kind` crew). Akkoord geven, Dit keer niet en Laten weten lopen via een functie in de database met een edge function (U.2, U.3, U.9b). Die weigert bij een vervallen ja, een bezette plek of als de gratis dossiers op zijn. De uitvraag en de crewaanvraag van voor 27-12 (`inquiries` en verder, `crew_requests` en hun plekken, `assign-inquiry`) gaan op in dat model en verdwijnen in U.8.

## 7. Wie wat mag

| Handeling | Eigenaar | Planner | Projectleider, eigen project |
|---|---|---|---|
| Inplannen: eigen mensen, netwerk | ja | ja | ja |
| Kan zien | ja | ja | ja, zonder voorwaarden en prijzen |
| Kiezen en Akkoord geven, Dit keer niet, Laten weten | ja | ja | nee, hij ziet Wacht op akkoord van de planner. Akkoord geven vraagt dat je de voorwaarden ziet |
| Plek intrekken bij crew | ja | ja | nee. Hij ziet de namen op de plekken, zonder prijs |
| Tegenvoorstel, vervanging, plek leegmaken | ja | ja | ja |
| Planning bevestigen, in Dossiers | ja | ja | ja |
| Herinner, Bericht sturen, Annuleren | ja | ja | ja |

Wat je in Uitvragen mag, staat in J16 7. Een medewerker ziet deze stap niet.

## 8. Wat verder belangrijk is

- **Kordis wijst niemand toe en stelt niemand voor.** Geen knop Vul automatisch, geen volgorde op geschiktheid, geen beste keuze. Niemand staat vanzelf op een plek: onder Kan staan wie ja zei en wie genoemd is, op volgorde van binnenkomst, en de planner kiest wie akkoord krijgt. Bij een vervanging staan de filters aan, maar de lijst is op naam en de planner kiest. Dit is een grens van het product: Kordis is geen bemiddelaar (J16 1).
- **Een ja is een akkoord.** Een zzp'er die ja zegt in een uitvraag, zegt ja op zijn eigen voorwaarden. Na het akkoord van de planner is de klus er en is hij geaccepteerd. Er komt geen tweede ronde met dezelfde dagen en tijden.
- **Eigen personeel heeft geen dossier.** Een medewerker is in dienst; inplannen is geen inhuren.
- **Eigen mensen is iedereen van het bedrijf behalve crew**, ook de eigenaar, de planner en de projectleider. Je kunt jezelf inplannen (0100, ARCHITECTUUR 3.132).
- **De uitkomst van een dossier staat hier niet.** Ook de stand van het dossier niet: alleen wat de plek is en wat de klus is, in woorden. Het dossier staat in Dossiers (E4.1); het paneel van een persoon linkt ernaar.
- **Inhuren kan op een plek: hier.** Ook iemand zonder shifts (E4 4).
- **Een botsing zegt van buiten het eigen bedrijf nooit waarom.** Niet welk project van een ander, niet wat er in iemands eigen agenda staat. Alleen dat hij op die tijd niet kan of al ergens staat. Staat hij op een ander project van het eigen bedrijf, dan noemt Inplannen dat project, zoals het Planbord (J5).
- **Een zzp'er beslist zelf.** Uitnodigen is vragen: hij accepteert per shift of wijst af. In een uitvraag zegt hij per shift ja of nee. Alleen eigen mensen plant de planner direct in.
- **In een melding of een mail staat nooit een prijs of een uitkomst**, ook niet bij een akkoord of bij Dit keer niet.
- **Het raster moet werken met veertig mensen en tien dagen.** Op een telefoon is de weergave per dag een lijst van shifts die je openklapt. De balk met Akkoord geven staat op een telefoon onderaan het scherm.

**Gebouwd in P.9 (25-12).** Inhuur staat op `/projecten/:id/team`. Wie is een venster met vier tabs; Persoon inhuren opent als breed venster boven Inhuur. Uitvraag en Crew aanvragen leggen in P.9 uit wat ze doen en werken met P.11 en P.13. Wat op je wacht heeft in P.9 de nieuwe tijden zonder antwoord; de andere regels komen met P.10, P.11 en P.13 (ARCHITECTUUR 3.100). Sinds 25-12 staat hier ook het deel van Mensen dat over de klus gaat: Per persoon met de stand en de knop, het paneel van een persoon, Afgewezen en geannuleerd, en Persoon inhuren zonder shifts. Dat bouwen we in P.9b (ARCHITECTUUR 3.101).

**Via een zzp'er (P.23).** Wie een zzp'er meeneemt, staat op diens plek als Zzp'er, via {naam} (`team.person.via`). Hij telt mee bij begroot tegenover gepland en bij Planning bevestigen, vult een open plek of laat een overboeking zien, en het bedrijf kan hem van elke shift halen, ook van zijn laatste.

**De planning in vier stappen (P.24, 27-12).** Inhuur heet Inplannen. Uitvraag en Crew aanvragen gingen uit het paneel Wie naar de nieuwe stap Uitvragen (toen sectie 10 van dit document, nu J16), met wat daar terugkomt. Planning bevestigen ging naar Dossiers (E4.1), en bevestigt een zzp'er pas als zijn dossier is afgerond (ARCHITECTUUR 3.134). Plek intrekken bij crew blijft in Inplannen.

**Ontwerp Uitvragen (27-12, ARCHITECTUUR 3.135).** Een uitvraag gaat in een keer aan zzp'ers en leveranciers, in Uitvragen (J16). Sectie 10 van dit document is daarin opgegaan. Inplannen is per plek: wie ja zei, staat voorlopig op de plek met zijn voorwaarden en zijn laatste dag, en de planner geeft akkoord per plek of voor een keuze. Wie niet gekozen is, krijgt Dit keer niet. Namen van een leverancier staan direct op de plek, met Terugsturen (sinds U.9e onder Kan, zie hieronder). Bekijk antwoorden (E15), Bekijk namen, het paneel Crew aanvragen en Aanvraag intrekken vervallen hier. Andere projecten erbij (KE-23) vervalt. Nog niet gebouwd: stap U.7.

**Gebouwd in U.7 (27-12, migratie 0107).** Per open plek met een ja staat de eerste in de volgorde van binnenkomen voorlopig op de plek, met Voorlopig, zijn eigen tijden, Nog {count} dagen om akkoord te geven met de datum, en voor eigenaar en planner zijn voorwaarden met waar ze vandaan komen. Akkoord geeft het akkoord op die plek, een vakje kiest hem voor de balk Akkoord geven, en het menu heeft Dit keer niet. Daaronder Zei ook ja met Deze kiezen. Een vervallen ja staat een week met Vervallen op {date}. In Wat op je wacht per zzp'er Akkoord op alles. Een crew-plek met een naam heeft Terugsturen. De projectleider ziet Wacht op akkoord van de planner, zonder voorwaarden en knoppen. De keuzes in ARCHITECTUUR 3.135.

**Gebouwd in U.9e (27-12, ontwerp `2026-12-27-uitvragen-werkbaar-design.md`).** Voorlopig, Zei ook ja, Deze kiezen, Akkoord op alles en Terugsturen zijn weg: wie ja zei en wie een leverancier noemde, staat onder Kan bij zijn plek (3), en niemand staat vanzelf op een plek. Een naam van een leverancier staat pas op een plek na het akkoord van de planner (0108). De bouwstenen: `CanList`, `ApproveBar` met `ApproveDialog`, en `LetKnowDialog` in de module asks; `approve.ts` met `fetchCan`, `canOf`, `canCount`, `lapsingSoon`, `approve` en `letKnow`. De teksten `ask.can.*`, `ask.approve.*` en `ask.letKnow.*` in TEKSTEN-APP-MPA 3b. De keuzes in ARCHITECTUUR 3.136.

**Per persoon vast maken (28-12, uit de proef).** Wie op een plek staat, kun je los vastmaken, zonder de hele planning te bevestigen. Klik op hem: Vast maken op deze shift, of Vast maken op al zijn shifts van dit project (alleen als hij op meer dan een plek nog voorlopig staat). Hij krijgt een melding en de shifts staan vast in zijn agenda. Terug naar voorlopig kan, ook met een melding. De telling zegt hoeveel plekken vast zijn. Dit kan ook als het project op Optie staat (besluit Pascal, 28-12): zo stel je je mensen alvast zeker. Gaat het project niet door, dan krijgt wie vast stond een melding dat zijn plek vervalt. Planning bevestigen blijft voor iedereen tegelijk en kan pas als het project geen optie meer is. Zie `docs/ontwerp/proef/bedrijf/project-inplannen.html`.

## 9. Open punten

1. **Inplannen na opzeggen.** Besloten door Pascal op 24-12: na opzeggen kan er niets meer gepland worden, ook geen eigen mensen. Wat er al staat, blijft leesbaar.

## Klaar wanneer

Een planner geeft in Inplannen akkoord op wie in Uitvragen ja zei, per plek of in een keer, vult de rest met eigen mensen en mensen uit zijn netwerk, handelt een afmelding af en bevestigt de planning in Dossiers, zonder het project uit te gaan. Wie wil weten of iemand komt, vindt het in Inplannen; wie wil weten of zijn dossier rond is, vindt het in Dossiers.
