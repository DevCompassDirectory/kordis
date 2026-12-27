# J2 Projectdetail, stap Inplannen

| | |
|---|---|
| Route | `/projecten/:id/team` (Inplannen). Uitvragen, op `/projecten/:id/uitvragen`, staat sinds 27-12 in J16 |
| Voor wie | eigenaar, planner en de projectleider van dit project. Akkoord geven op een ja alleen eigenaar en planner (7) |
| Fase | MP, Planning in de kern. Nieuw. J3 (planningsoverzicht en bevestigen) en J7 (afmeldingen en vervanging) zijn onderdelen van deze stap. Sinds 25-12 ook de klus per persoon, die eerst in Mensen stond (ARCHITECTUUR 3.101), gebouwd in P.9b. Sinds 27-12 in twee stappen: Uitvragen en Inplannen. J3 staat sindsdien in Rond maken (E4.1) (P.24, ARCHITECTUUR 3.134). Sinds 27-12 (ontwerp Uitvragen, ARCHITECTUUR 3.135) is Inplannen per plek: wie uit Uitvragen terugkwam, staat voorlopig op de plek, en de planner geeft akkoord |
| Flows | PL-1, PL-2, PL-3, PL-4, PL-5, PL-6, PL-11, KE-3, KE-15, KE-20, KE-24 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`. De indeling van het project staat in E4. Het ontwerp van Uitvragen en het akkoord staat in `docs/superpowers/specs/2026-12-27-uitvragen-design.md`.

Inplannen is stap 3 van het project, na Opzet en Uitvragen en voor Rond maken (E4, ARCHITECTUUR 3.101, 3.134). Tot 24-12 heette de tab Team (3.98), tot 27-12 Inhuur. De naam van het bestand, de route en de naamruimte `team` blijven.

Uitvragen is stap 2 van het project, sinds 27-12 (P.24). Wat er staat, staat sinds het ontwerp Uitvragen (27-12, ARCHITECTUUR 3.135) in J16. Tot dan stonden Uitvraag en Crew aanvragen hier, eerst als tabs in het paneel Wie en daarna in sectie 10 van dit document. Dit document gaat over Inplannen.

## 1. Functie

Stap 3 van het project: wie komt er? Mensen op de shifts zetten en zien wat nog open is. Alles wat de planner daarvoor nodig heeft, zit in deze stap: zijn eigen mensen, zijn netwerk, wie uit Uitvragen voorlopig op een plek staat, de tegenvoorstellen en de afmeldingen. En per persoon of hij komt: het akkoord op een ja, de uitnodiging, het antwoord, zijn klus en annuleren. Hij hoeft het project niet uit. Mensen uitvragen gebeurt in de stap ervoor, Uitvragen (J16). De planning bevestigen gebeurt in de stap erna, Rond maken (E4.1).

Een ja van een zzp'er in een uitvraag is zijn akkoord, op zijn eigen voorwaarden. Daarom is Inplannen voor wie uit Uitvragen terugkwam alleen nog akkoord geven: per plek, of voor een keuze in een keer. Na het akkoord is de klus er en is hij geaccepteerd. Er komt geen tweede ronde.

Dit is de puzzel die de planner nu in een spreadsheet legt. Inplannen maakt hem overzichtelijk, zonder hem voor de planner op te lossen.

## 2. Hoe je hier komt en waar je heen gaat

Van de stap Inplannen van het project (E4), en met Naar Inplannen uit Uitvragen (J16). Van het Planbord (J5), met de shift waar het om gaat al gekozen. Van een melding: een ja die bijna vervalt, een tegenvoorstel, een afmelding, een klus die werd geaccepteerd of afgewezen. Antwoorden op een uitvraag en namen van een leverancier komen binnen in Uitvragen (J16); wie ja zei of wie een leverancier noemde, staat daarna hier op de plek. Vanuit hier opent Persoon inhuren (E6) als paneel. Wie accepteert of wie een akkoord krijgt, krijgt een dossier: dat volg je in Rond maken (E4.1). Naar Rond maken staat in Overzicht.

## 3. Wat erop staat

1. **De stappen van het project** (E4). Inplannen is de gekozen stap.
2. **De telling** staat rechts in Overzicht (J3): groot het aantal bezette plekken van het totaal, een balk, en daaronder Geaccepteerd, Via leveranciers, Gevraagd en Open. Zo telt het volgens de standen hieronder. Of de planning is bevestigd, en wanneer, staat in Overzicht, niet bovenaan de pagina (D.7b, herzien 26-12). Sinds 27-12 staat onder de telling geen Planning bevestigen meer, maar de regel Alles ingepland? Rond de dossiers af en bevestig de planning bij Rond maken, met de knop Naar Rond maken (P.24).
3. **Wat op je wacht.** Alleen als er iets is, bovenaan, met per regel de knop:

| Regel | Knop |
|---|---|
| Plekken met een ja die op je akkoord wachten (4) | Bekijken, opent de eerste dag met zo'n plek |
| Een klus in concept (E6) | Verder |
| Een voorstel van een zzp'er over de afspraken (KE-24) | Bekijk voorstel |
| Een tegenvoorstel op dagen of tijden (PL-4) | Bekijk voorstel |
| Iemand heeft zich afgemeld (PL-3) | Vervanger kiezen. Bij crew van een leverancier geen knop: de leverancier kiest de vervanger (J12) |
| Een shift is gewijzigd en iemand moet nog akkoord geven | Herinner |

Antwoorden op een uitvraag, een uitvraag in concept en namen van een leverancier wachten sinds 27-12 in Uitvragen (J16). Wie ja zei, staat hier voorlopig op zijn plek en wacht op je akkoord. Een projectleider ziet de regel met de plekken die wachten als Wacht op akkoord van de planner, zonder knop; voor hem telt hij niet mee.

Het getal bij de stap Inplannen (E4 7) telt deze regels, behalve die met Herinner: die wacht op een ander. Een uitnodiging zonder antwoord staat hier niet. Die staat bij de persoon, in Per persoon, met Herinner.

4. **De planning, met een schakelaar tussen twee weergaven.** Boven de planning een balk: Per dag en Per persoon als een blok met twee knoppen, bij Per dag een keuze Alle rollen of een rol, en rechts Persoon inhuren (E6), ook zonder shifts.

Zijn er nog open plekken, dan staat boven de planning de regel Nog mensen nodig? Vraag ze uit bij Uitvragen, met de knop Naar Uitvragen.

Rechts van de planning, op een telefoon eronder: Overzicht (J3) en **Wie kan er nog**. Wie kan er nog kiest een dag en een rol met open plekken en toont de eerste drie die op die dag beschikbaar zijn, eigen personeel en netwerk, elk met Kiezen. Kiezen zet hem op een plek per shift van die rol op die dag, zoals het paneel Wie het doet. Hele netwerk opent dat paneel. Wie de klus al heeft, staat er niet bij. De keuze van dag en rol staat op een eigen regel onder de kop van de kaart, over de volle breedte, zodat hij nooit wordt afgeknipt.

**Per dag**, de standaard, als accordeon (ARCHITECTUUR 3.102). Dicht staat per dag de datum, de shifts met hun tijden, en rechts hoeveel plekken bezet, gevraagd en open zijn. Een dag waar de planner een plek koos, blijft open. Open per shift de rollen met hun plekken:

Zoals de proef (D.7b): elke dag is een eigen kaart. Dicht staan rechts een balk met de bezette plekken, 3/4, en een label: Bezet, {n} open of {n} gevraagd. Open staat per shift en per rol de kop met hoeveel er nodig zijn, en per persoon de initialen, de naam, hoe hij komt (Eigen personeel, Zzp'er of Via de leverancier), zijn stand als label, Herinner bij een uitnodiging zonder antwoord, en ⋯ met de handelingen. Een open plek staat gestippeld, met hoeveel mensen in het netwerk die dag kunnen en Iemand kiezen. Het vakje blijft, om meer plekken tegelijk te kiezen, en ⋯ kiest alle open plekken van de rol op die dag of dezelfde plek op alle dagen. Hoeveel er kunnen, haalt de app pas op als de dag open is. Te veel mensen staat bij de kop van de rol, met Kies wie blijft. Crew van een leverancier heet in het label kort Via leverancier.

**Een plek met een ja** (ontwerp Uitvragen, 27-12). Zei een zzp'er in een uitvraag ja op een shift en rol, dan staat hij voorlopig op een plek daarvan:

- **Wie voorlopig staat:** de initialen, de naam, Zzp'er, en het label Voorlopig. Eronder de regel Nog {n} dagen om akkoord te geven, met de laatste dag: tot en met do 14 jan. Die dag is de dag van zijn antwoord plus zijn eigen Dagen vasthouden (F5, J16 5).
- **Zijn voorwaarden**, voor eigenaar en planner: die uit zijn antwoord, of de vaste afspraak als die er is. Ze staan in een regel die je openklapt, zodat de plek rustig blijft.
- **Ja met andere tijden:** dan staan zijn tijden erbij, naast die van de shift. Na het akkoord gelden die tijden alleen voor zijn plek, zoals bij een tegenvoorstel (ARCHITECTUUR 3.127).
- **Wie nog meer ja zei** op die shift en rol, onder de plekken: Ook ja, met per persoon de naam, zijn laatste dag en Kiezen. Kiezen zet hem voorlopig op de plek in plaats van wie er stond; die gaat terug naar Ook ja.
- **De volgorde** is die waarin de antwoorden binnenkwamen: wie het eerst ja zei, staat het eerst voorlopig. Kordis kiest niet; de planner geeft akkoord op wie hij wil.
- **De knop** Akkoord op de plek, en een vakje om een keuze te maken. Zijn er voorlopige plekken gekozen, dan staat onderaan een vaste balk: {n} plekken gekozen, Keuze wissen en Akkoord geven. ⋯ bij de kop van de rol kiest ook alle voorlopige plekken van de rol op die dag.
- **Een projectleider** ziet wie voorlopig staat en wie nog meer ja zei, zonder voorwaarden en zonder prijs, met op de plek Wacht op akkoord van de planner. Akkoord, Kiezen en het vakje staan er voor hem niet.

**Namen van een leverancier** staan na zijn antwoord direct op de plek, als Crew van een leverancier, zoals nu. Ze vragen geen akkoord. In ⋯ staan Terugsturen en Plek intrekken (4).

**De standen van een plek.** Dit is de vaste lijst. Het Planbord (J5), de stap Inplannen in de kop van het project (E4 7) en een aanvraag (J12) gebruiken dezelfde woorden en tellen zo.

| Stand | Wat er staat | Telt als |
|---|---|---|
| Open | Open, als knop | open |
| Gevraagd | Uitgenodigd, met de naam (E6); Uitgevraagd, in een uitvraag waarop nog niemand ja zei (J16); Aangevraagd, bij een leverancier die nog geen naam gaf | gevraagd |
| Voorlopig | de naam, met Voorlopig en Nog {n} dagen om akkoord te geven. Bij een projectleider Wacht op akkoord van de planner | gevraagd |
| Bezet | de naam, met Medewerker, Geaccepteerd, Wacht op akkoord over tijden of Crew van een leverancier (na een gewijzigde shift: Wijziging bij de leverancier) | bezet |
| Afgemeld | de naam, met Afgemeld | open |

Een voorlopige plek telt als gevraagd en niet als bezet: hij is pas bezet na het akkoord. Zo ziet de telling niet meer mensen dan er komen.

Een plek van crew heet altijd Crew van een leverancier, ook als het crewlid zzp'er is. Wijzigt het bedrijf een shift, dan staat er Wijziging bij de leverancier tot de leverancier antwoordt (J12); daarna weer Crew van een leverancier. Zo ziet het bedrijf niet of het crewlid in dienst is of zzp'er. Meldt een crewlid zich af, dan staat de plek als Afgemeld onder Crew van een leverancier, en kiest de leverancier de vervanger.

Bij een naam staan, als het speelt: een teken als een vereist certificaat ontbreekt of verloopt, en een teken bij een botsing. Bij crew van een leverancier staat alleen of een vereist certificaat ontbreekt (PL-2), en geen teken voor een botsing. Een botsing is: dezelfde persoon staat op dezelfde tijd ergens anders, of zijn eigen agenda zegt bezet (PL-11). Waarom hij bezet is, staat er van buiten het eigen bedrijf niet (8). Wacht een zzp'er op een plek nog op een afgerond dossier, dan staat bij zijn plek Wacht op dossier: hij wordt pas bevestigd als zijn dossier is afgerond (J3, E4.1).

**Per persoon.** Iedereen op het project, in drie groepen: eigen medewerkers, ingehuurd (wie is uitgenodigd, wie voorlopig staat of wie de klus heeft), en crew per leverancier. Per persoon:

| Onderdeel | Opmerking |
|---|---|
| De naam | een knop: openen geeft het paneel van die persoon (hieronder). Meer heeft dat dus niet nog eens, en Annuleren staat daar als laatste, met een lijn erboven |
| Wat hij is, in woorden | Medewerker; Concept; Voorlopig, met Nog {n} dagen om akkoord te geven; Uitgenodigd, sinds een datum; Voorstel van naam; Wacht op naam, na een tegenvoorstel van het bedrijf; Geaccepteerd, en als hij een deel nam: Accepteerde 3 van de 5 shifts; Crew van een leverancier |
| De knop | de ene handeling die aan de beurt is: Akkoord bij wie voorlopig staat (niet voor een projectleider), Verder bij een concept, Herinner bij een uitnodiging zonder antwoord of na een tegenvoorstel, Bekijk voorstel bij een voorstel. Anders geen |
| De dagen | als kolommen, in elke cel de tijd en daaronder de rol; de naam van de shift staat in de tooltip. Zo ziet de planner in een blik wie wanneer staat en waar iemand dubbel staat |

Elke groep is een kaart met zijn naam en het aantal in de kop, en de mensen als rijen van rand tot rand: de avatar, de naam met een regel eronder (rollen, dagen of shifts), de stand in een eigen kolom en de knop rechts. De avatar heeft dezelfde kleur als in Per dag en Wie: roze voor eigen mensen, blauw voor wie je inhuurt, lila voor crew. Bij crew staat de uitleg van de leverancier als eerste regel in de kaart. Onderaan, ingeklapt als eigen kaart met het aantal: Afgewezen en geannuleerd, met wie zich terugtrok en zijn bericht, en wie Dit keer niet kreeg. Het rooster met de dagen is een kaart met de titel De dagen in de kop, onder de planning en Overzicht, over de volle breedte, zodat er zoveel dagen in passen als kan. Op een telefoon de lijst zonder de dagen, en de weergave per dag.

**Het paneel van een persoon.** Opent vanuit Per persoon of vanuit een plek. Bovenaan de naam, en daaronder op een regel de onderneming en de stand van zijn klus, een keer: Geaccepteerd als hij heeft geaccepteerd, anders het woord van de meeste plekken, zoals Uitgenodigd of Voorlopig. Dan zijn shifts op dit project als lijst met een rij per shift: de dag, de shift met als rol eronder, en rechts alleen wat de plek is als dat iets anders is dan de klus (Wacht op akkoord over tijden, Afgemeld, Voorlopig). Zo staat Geaccepteerd niet bij elke shift, net als in het paneel van een crewlid. De handelingen staan onderaan in de voet van het paneel, de volgende stap rechts en Annuleren links. Verder:

| Wie | Wat er staat | Handelingen |
|---|---|---|
| Een zzp'er die voorlopig staat | zijn shifts met ja, zijn voorwaarden (niet voor een projectleider), en per shift Nog {n} dagen om akkoord te geven | Akkoord op al zijn voorlopige shifts, of per shift. Bericht sturen. Voor een projectleider alleen Wacht op akkoord van de planner |
| Een zzp'er | de stand van zijn klus in woorden | Herinner bij een uitnodiging zonder antwoord, Bericht sturen, Annuleren, en Naar Rond maken als hij heeft geaccepteerd. Bij een concept alleen Verder |
| Een medewerker | geen klus en geen dossier | per shift Leegmaken |
| Crew van een leverancier | alleen of een vereist certificaat ontbreekt (PL-2) | Terugsturen, Plek intrekken |

**Zonder shifts.** Heeft het project nog geen shifts, dan zijn er geen plekken en geen weergave per dag. Bovenaan staat dat de dagen eerst komen, met de link naar Opzet, en de keuze om iemand in te huren voor hele dagen: Persoon inhuren zonder shifts (E6). Wie zo is ingehuurd, staat in Per persoon, zonder dagen. Vraag je in Uitvragen een rol voor een hele dag, dan maakt Kordis daar een shift van (J16 4.1); wie ja zegt, staat hier dan op die plek.

**Persoon inhuren zonder shifts** staat ook als rustige link onder de planning, voor iemand die de hele periode komt, zoals een productieleider.

5. **Overzicht** (J3), rechts. Hoeveel van de plekken bezet zijn, en hoe: Geaccepteerd, Via leveranciers, Gevraagd en Open. Daaronder Naar Rond maken, met de regel Alles ingepland? Rond de dossiers af en bevestig de planning bij Rond maken. Te veel, te weinig en een botsing staan sinds D.7b bij de dag en de rol zelf, niet meer in een lijst per dag.

**Planningsoverzicht en bevestigen (J3) staat sinds 27-12 in Rond maken (E4.1, P.24).** Daar staat hetzelfde overzicht met Planning bevestigen en een regel wat nog open is. Eigen medewerkers en crew van een leverancier zijn meteen bevestigd. Een zzp'er pas als zijn dossier is afgerond: een dossier met een uitkomst, een concept met een uitkomst of vastgelegd. Vastleggen en tekenen mogen later komen. Wie een zzp'er meenam (keten), zodra het dossier van die zzp'er is afgerond. Wie wacht, staat in het overzicht en in het venster als {count} persoon wacht op een afgerond dossier, en op zijn plek als Wacht op dossier. Na het bevestigen zegt de melding hoeveel er nog wachten. Later opnieuw bevestigen bevestigt hen. Is de planning al bevestigd, dan staat onder Opnieuw bevestigen dat er sinds het bevestigen iets is veranderd, en op welke dag hij is bevestigd. Het venster heet dan ook Opnieuw bevestigen.

## 4. Wat je er kunt doen

**Akkoord geven.** Op een voorlopige plek, of voor een keuze met de balk onderaan. Alleen eigenaar en planner. Na het akkoord:

- is er een klus, meteen geaccepteerd, met de shifts waarop hij akkoord kreeg en de voorwaarden uit zijn antwoord. Per persoon en project een klus (ARCHITECTUUR 3.104): later meer akkoord op hetzelfde project gaat op dezelfde klus;
- staat hij op de plek als Geaccepteerd, en begint zijn dossier in Rond maken (E4.1). Hij hoeft niets meer te doen; hij krijgt een melding en de shifts staan in zijn agenda;
- krijgt wie er verder ja zei op een shift en rol die nu vol is, Dit keer niet, met een melding. Zijn shifts zijn bij hem weer vrij;
- telt het gratis dossier, zoals nu bij versturen. Een ja of een concept telt niet mee.

Wat kan misgaan, en wat er dan staat:

| Wanneer | Wat er gebeurt |
|---|---|
| De ja is vervallen: de laatste dag is voorbij, ook als de planner al keek | de melding Deze ja is vervallen. Er ontstaat geen klus. De plek is weer open en staat weer in Uitvragen bij Open plekken (J16 5). Je vraagt hem daar opnieuw |
| Twee planners geven tegelijk akkoord op dezelfde plek | de eerste krijgt de plek. De tweede krijgt Deze plek is al bezet, en er komt geen tweede klus |
| De shift is gewijzigd na zijn antwoord | zijn antwoord op die shift is vervallen en hij is opnieuw gevraagd (J16 5). Akkoord op het oude antwoord kan niet; de plek staat weer op Uitgevraagd |
| De gratis dossiers zijn op | akkoord kan niet. De knop zegt `common.error.cannotHire.freeUsed`, met voor de eigenaar `common.error.cannotHire.link`. Er ontstaat geen klus |
| Een keuze met meer plekken, waarvan een niet kan | de plekken die kunnen, krijgen akkoord. De melding zegt hoeveel niet, en bij die plekken staat waarom |

**Iemand inplannen.** De planner kiest een of meer open plekken: een plek, alle plekken van een rol op een dag, of dezelfde plek op alle dagen. Dan opent een paneel Wie. Sinds 27-12 met twee tabs (P.24); uitvragen aan je netwerk en aan leveranciers gebeurt in Uitvragen (J16).

| Tab | Wat er gebeurt |
|---|---|
| Eigen mensen | de medewerkers van het bedrijf (J6). Kiezen zet ze direct op de plekken: geen uitnodiging, geen dossier (PL-5). Ze krijgen een melding en zien de shifts in hun agenda |
| Netwerk | zoeken in het eigen netwerk (E10). Kiezen opent Persoon inhuren (E6) als paneel, met de gekozen shifts en de rol ingevuld. Is er een vaste afspraak, dan staat die er al. Verstuurd: de plekken staan op Uitgenodigd |

In de tabs Eigen mensen en Netwerk staat per persoon wat de planner nodig heeft om te kiezen: de rollen die hij heeft, of hij de vereiste certificaten heeft (als hij zijn paspoort deelt), of hij kan op die dagen (beschikbaarheid uit F5 en zijn eigen agenda: kan, bezet, onbekend; een medewerker zonder eigen agenda in H6 is onbekend), en een botsing met een ander project. Een ja in een uitvraag houdt zijn shifts vast, ook hier: die staan als vastgehouden (J16 5). De planner kan filteren op heeft de rol, kan op deze shifts en certificaten in orde. De volgorde is die van de naam. Kordis zet niemand bovenaan. Elke persoon is een rij met de avatar, de naam, wat hij heeft en of hij kan eronder, en rechts Inplannen of Uitnodigen.

**De andere handelingen:**

| Handeling | Wat er gebeurt |
|---|---|
| Kiezen, bij Ook ja | zet een ander die ja zei voorlopig op de plek, in plaats van wie er stond. Er gebeurt nog niets bij de zzp'ers: pas het akkoord maakt de klus |
| Bekijk voorstel | het tegenvoorstel van een zzp'er op dagen of tijden naast wat er gevraagd was. Akkoord, afwijzen, of zelf een ander voorstel (PL-4): per shift andere tijden, ingevuld met wat hij voorstelde (P.20, ARCHITECTUUR 3.127). Een dag die hij erbij wil, staat er als Dag erbij met de tijden; Akkoord maakt er een shift van, een ander voorstel laat hem weg (P.21, 3.128). Akkoord: de shifts van zijn klus worden wat hij voorstelt. Een voorstel over de prijs of de voorwaarden staat ook hier, naast wat er was afgesproken: Akkoord, Afwijzen of een ander voorstel (KE-24) |
| Verder | een klus in concept: Persoon inhuren (E6) met wat al is ingevuld |
| Vervanger kiezen | bij een afmelding: de plek staat open, en het paneel Wie opent met de filters heeft de rol, kan op deze shifts en certificaten in orde al aan. De planner kiest. Dan verder zoals inplannen (PL-3). Niet bij crew van een leverancier: die kiest zelf de vervanger, en Inplannen toont daarna de nieuwe naam (J12) |
| Een plek leegmaken | bij een medewerker: hij gaat eraf, met een melding. Bij een zzp'er: zijn klus verliest die shift, met een melding. Is het zijn laatste shift op het project, dan is het annuleren van de klus: het venster zegt dat en biedt Annuleren aan |
| Annuleren | in het paneel van een zzp'er. Een bevestiging met een verplichte reden. `cancel-booking`: hij gaat van al zijn shifts op dit project af, open verzoeken om te tekenen vervallen, een vastgelegd dossier wordt ingetrokken, en hij krijgt een bericht met de reden. Daarna kan de planner een nieuwe uitnodiging beginnen met dezelfde gegevens |
| Bericht sturen | in het paneel van een zzp'er: een bericht bij deze klus (KE-20) |
| Persoon inhuren zonder shifts | naar Persoon inhuren (E6) als pagina, zonder shifts. Na het versturen terug naar Inplannen |
| Terugsturen | bij een naam die een leverancier gaf. Na een bevestiging. De naam gaat van de plek af, de plek staat weer op Aangevraagd, en de leverancier krijgt een melding en kiest een ander of zegt dat hij de plek niet kan leveren (J12) |
| Plek intrekken | bij een plek van crew, of een plek die op Aangevraagd staat. Na een bevestiging. De leverancier krijgt een melding. Iemand in dienst van de leverancier gaat er vanzelf af; staat er een zzp'er op, dan haalt de leverancier de shift van zijn klus (J12). De plek is daarna open. Een hele uitvraag stoppen is Sluiten in Uitvragen (J16 3) |
| Een rol per shift kiezen | heeft iemand meer rollen op het project, dan kiest de planner per shift welke rol het is. De prijs blijft die van de klus (PL-1) |
| Planning bevestigen | sinds 27-12 in Rond maken (E4.1). Wie klaar is, krijgt een melding dat zijn shifts vaststaan. De shifts staan in zijn agenda als Bevestigd (F4 10). Een zzp'er pas als zijn dossier is afgerond (5). Bevestigen kan opnieuw na een wijziging |
| Herinner | aan wie nog niet antwoordde op een uitnodiging of een gewijzigde shift. Aan wie nog niet antwoordde op een uitvraag: in Uitvragen (J16 3) |

## 5. Standen

- **Nog geen shifts.** De stap zegt dat de dagen eerst komen, met de knop naar Opzet, bij Dagen en shifts (J1), en Persoon inhuren zonder shifts (3).
- **Nog geen rollen.** De stap zegt dat de rollen eerst komen, met de knop naar Opzet (E4.6).
- **Nog niemand.** Per persoon zegt dat er nog niemand op het project staat. Iemand inplannen staat bij de plekken die je kiest. Een project met shifts waar nog niemand op een plek staat, opent op Uitvragen (E4 5).
- **Een ja wacht op akkoord.** De plek staat op Voorlopig met Nog {n} dagen om akkoord te geven. Is het twee dagen of minder, dan staat het ook in Uitvragen bij Wat op je wacht (J16 3).
- **Een ja is vervallen.** De plek is weer open, en wie ja zei staat niet meer bij Ook ja. Akkoord op een scherm dat nog open stond, geeft Deze ja is vervallen (4).
- **Deze plek is al bezet.** Een andere planner gaf net akkoord. De plek toont wie er nu staat.
- **De gratis dossiers zijn op.** Wie voorlopig staat, blijft staan; Akkoord en de balk zeggen `common.error.cannotHire.freeUsed` (4). Eigen mensen inplannen kan wel.
- **De zzp'er heeft zich teruggetrokken.** Hij staat onder Afgewezen en geannuleerd, met zijn bericht. Zijn plekken zijn weer open.
- **Alles bezet.** De telling zegt het. Naar Rond maken in Overzicht brengt je naar Planning bevestigen.
- **Wacht op dossier.** Een zzp'er die accepteerde of akkoord kreeg, maar wiens dossier nog niet is afgerond. Op zijn plek staat Wacht op dossier. Planning bevestigen in Rond maken bevestigt hem nog niet; opnieuw bevestigen na het afronden wel.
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

Sinds het ontwerp Uitvragen (27-12, ARCHITECTUUR 3.135) komt wie voorlopig staat uit het nieuwe model van de uitvraag (DATABASE, bouwplan U.2): de antwoorden van een zzp'er met zijn voorwaarden en zijn laatste dag, en de plekken van een leverancier met hun namen. Akkoord geven en Terugsturen lopen via een functie in de database met een edge function (U.2, U.3). Die weigert bij een vervallen ja, een bezette plek of als de gratis dossiers op zijn. De uitvraag en de crewaanvraag van voor 27-12 (`inquiries` en verder, `crew_requests` en hun plekken, `assign-inquiry`) gaan op in dat model en verdwijnen in U.8.

## 7. Wie wat mag

| Handeling | Eigenaar | Planner | Projectleider, eigen project |
|---|---|---|---|
| Inplannen: eigen mensen, netwerk | ja | ja | ja |
| Zien wie voorlopig staat en wie nog meer ja zei | ja | ja | ja, zonder voorwaarden en prijzen |
| Akkoord geven, per plek of voor een keuze, en Kiezen bij Ook ja | ja | ja | nee, hij ziet Wacht op akkoord van de planner. Akkoord geven vraagt dat je de voorwaarden ziet |
| Terugsturen en Plek intrekken bij crew | ja | ja | nee. Hij ziet de namen op de plekken, zonder prijs |
| Tegenvoorstel, vervanging, plek leegmaken | ja | ja | ja |
| Planning bevestigen, in Rond maken | ja | ja | ja |
| Herinner, Bericht sturen, Annuleren | ja | ja | ja |

Wat je in Uitvragen mag, staat in J16 7. Een medewerker ziet deze stap niet.

## 8. Wat verder belangrijk is

- **Kordis wijst niemand toe en stelt niemand voor.** Geen knop Vul automatisch, geen volgorde op geschiktheid, geen beste keuze. Wie voorlopig staat, staat er omdat hij het eerst ja zei; de planner kiest wie akkoord krijgt. Bij een vervanging staan de filters aan, maar de lijst is op naam en de planner kiest. Dit is een grens van het product: Kordis is geen bemiddelaar (J16 1).
- **Een ja is een akkoord.** Een zzp'er die ja zegt in een uitvraag, zegt ja op zijn eigen voorwaarden. Na het akkoord van de planner is de klus er en is hij geaccepteerd. Er komt geen tweede ronde met dezelfde dagen en tijden.
- **Eigen personeel heeft geen dossier.** Een medewerker is in dienst; inplannen is geen inhuren.
- **Eigen mensen is iedereen van het bedrijf behalve crew**, ook de eigenaar, de planner en de projectleider. Je kunt jezelf inplannen (0100, ARCHITECTUUR 3.132).
- **De uitkomst van een dossier staat hier niet.** Ook de stand van het dossier niet: alleen wat de plek is en wat de klus is, in woorden. Het dossier staat in Rond maken (E4.1); het paneel van een persoon linkt ernaar.
- **Inhuren kan op een plek: hier.** Ook iemand zonder shifts (E4 4).
- **Een botsing zegt van buiten het eigen bedrijf nooit waarom.** Niet welk project van een ander, niet wat er in iemands eigen agenda staat. Alleen dat hij op die tijd niet kan of al ergens staat. Staat hij op een ander project van het eigen bedrijf, dan noemt Inplannen dat project, zoals het Planbord (J5).
- **Een zzp'er beslist zelf.** Uitnodigen is vragen: hij accepteert per shift of wijst af. In een uitvraag zegt hij per shift ja of nee. Alleen eigen mensen plant de planner direct in.
- **In een melding of een mail staat nooit een prijs of een uitkomst**, ook niet bij een akkoord of bij Dit keer niet.
- **Het raster moet werken met veertig mensen en tien dagen.** Op een telefoon is de weergave per dag een lijst van shifts die je openklapt. De balk met Akkoord geven staat op een telefoon onderaan het scherm.

**Gebouwd in P.9 (25-12).** Inhuur staat op `/projecten/:id/team`. Wie is een venster met vier tabs; Persoon inhuren opent als breed venster boven Inhuur. Uitvraag en Crew aanvragen leggen in P.9 uit wat ze doen en werken met P.11 en P.13. Wat op je wacht heeft in P.9 de nieuwe tijden zonder antwoord; de andere regels komen met P.10, P.11 en P.13 (ARCHITECTUUR 3.100). Sinds 25-12 staat hier ook het deel van Mensen dat over de klus gaat: Per persoon met de stand en de knop, het paneel van een persoon, Afgewezen en geannuleerd, en Persoon inhuren zonder shifts. Dat bouwen we in P.9b (ARCHITECTUUR 3.101).

**Via een zzp'er (P.23).** Wie een zzp'er meeneemt, staat op diens plek als Zzp'er, via {naam} (`team.person.via`). Hij telt mee bij begroot tegenover gepland en bij Planning bevestigen, vult een open plek of laat een overboeking zien, en het bedrijf kan hem van elke shift halen, ook van zijn laatste.

**De planning in vier stappen (P.24, 27-12).** Inhuur heet Inplannen. Uitvraag en Crew aanvragen gingen uit het paneel Wie naar de nieuwe stap Uitvragen (toen sectie 10 van dit document, nu J16), met wat daar terugkomt. Planning bevestigen ging naar Rond maken (E4.1), en bevestigt een zzp'er pas als zijn dossier is afgerond (ARCHITECTUUR 3.134). Plek intrekken bij crew blijft in Inplannen.

**Ontwerp Uitvragen (27-12, ARCHITECTUUR 3.135).** Een uitvraag gaat in een keer aan zzp'ers en leveranciers, in Uitvragen (J16). Sectie 10 van dit document is daarin opgegaan. Inplannen is per plek: wie ja zei, staat voorlopig op de plek met zijn voorwaarden en zijn laatste dag, en de planner geeft akkoord per plek of voor een keuze. Wie niet gekozen is, krijgt Dit keer niet. Namen van een leverancier staan direct op de plek, met Terugsturen. Bekijk antwoorden (E15), Bekijk namen, het paneel Crew aanvragen en Aanvraag intrekken vervallen hier. Andere projecten erbij (KE-23) vervalt. Nog niet gebouwd: stap U.7.

**Gebouwd in U.7 (27-12, migratie 0107).** Per open plek met een ja staat de eerste in de volgorde van binnenkomen voorlopig op de plek, met Voorlopig, zijn eigen tijden, Nog {count} dagen om akkoord te geven met de datum, en voor eigenaar en planner zijn voorwaarden met waar ze vandaan komen. Akkoord geeft het akkoord op die plek, een vakje kiest hem voor de balk Akkoord geven, en het menu heeft Dit keer niet. Daaronder Zei ook ja met Deze kiezen. Een vervallen ja staat een week met Vervallen op {date}. In Wat op je wacht per zzp'er Akkoord op alles. Een crew-plek met een naam heeft Terugsturen. De projectleider ziet Wacht op akkoord van de planner, zonder voorwaarden en knoppen. De keuzes in ARCHITECTUUR 3.135.

## 9. Open punten

1. **Inplannen na opzeggen.** Besloten door Pascal op 24-12: na opzeggen kan er niets meer gepland worden, ook geen eigen mensen. Wat er al staat, blijft leesbaar.

## Klaar wanneer

Een planner geeft in Inplannen akkoord op wie in Uitvragen ja zei, per plek of in een keer, vult de rest met eigen mensen en mensen uit zijn netwerk, handelt een afmelding af en bevestigt de planning in Rond maken, zonder het project uit te gaan. Wie wil weten of iemand komt, vindt het in Inplannen; wie wil weten of zijn dossier rond is, vindt het in Rond maken.
