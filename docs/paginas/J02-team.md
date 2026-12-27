# J2 Projectdetail, stap Inhuur

| | |
|---|---|
| Route | `/projecten/:id/team` |
| Voor wie | eigenaar, planner en de projectleider van dit project |
| Fase | MP, Planning in de kern. Nieuw. J3 (planningsoverzicht en bevestigen) en J7 (afmeldingen en vervanging) zijn onderdelen van deze stap. Sinds 25-12 ook de klus per persoon, die eerst in Mensen stond (ARCHITECTUUR 3.101), gebouwd in P.9b |
| Flows | PL-1, PL-2, PL-3, PL-4, PL-5, PL-6, PL-11, KE-3, KE-15, KE-20, KE-23, KE-24 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`. De indeling van het project staat in E4.

Inhuur is stap 2 van het project, na Opzet en voor Dossiers (E4, ARCHITECTUUR 3.101). Tot 24-12 heette de tab Team (3.98). De naam van het bestand, de route en de naamruimte `team` blijven.

## 1. Functie

Stap 2 van het project: wie komt er? Mensen op de shifts zetten, zien wat nog open is, en de planning bevestigen. Alles wat de planner daarvoor nodig heeft, zit in deze stap: zijn eigen mensen, zijn netwerk, een uitvraag, crew van een leverancier, de antwoorden, de tegenvoorstellen en de afmeldingen. En per persoon of hij komt: de uitnodiging, het antwoord, zijn klus en annuleren. Hij hoeft het project niet uit.

Dit is de puzzel die de planner nu in een spreadsheet legt. Inhuur maakt hem overzichtelijk, zonder hem voor de planner op te lossen.

## 2. Hoe je hier komt en waar je heen gaat

Van de stap Inhuur van het project (E4), na Opzet. Van het Planbord (J5), met de shift waar het om gaat al gekozen. Van een melding: een antwoord op een uitvraag, een tegenvoorstel, een afmelding, een beantwoorde crewaanvraag, een klus die werd geaccepteerd of afgewezen. Vanuit hier opent Persoon inhuren (E6) als paneel. Wie accepteert, krijgt een dossier: dat volg je in Dossiers (E4.1).

## 3. Wat erop staat

1. **De stappen van het project** (E4). Inhuur is de gekozen stap.
2. **De telling** staat rechts in Overzicht (J3): groot het aantal bezette plekken van het totaal, een balk, en daaronder Geaccepteerd, Via leveranciers, Gevraagd en Open. Zo telt het volgens de standen hieronder. Of de planning is bevestigd, en wanneer, staat in Overzicht onder de knop, niet bovenaan de pagina (D.7b, herzien 26-12).
3. **Wat op je wacht.** Alleen als er iets is, bovenaan, met per regel de knop:

| Regel | Knop |
|---|---|
| Een klus in concept (E6) | Verder |
| Een voorstel van een zzp'er over de afspraken (KE-24) | Bekijk voorstel |
| Antwoorden op een uitvraag | Bekijk antwoorden |
| Een uitvraag in concept (E14) | Verder |
| Een tegenvoorstel op dagen of tijden (PL-4) | Bekijk voorstel |
| Iemand heeft zich afgemeld (PL-3) | Vervanger kiezen. Bij crew van een leverancier geen knop: de leverancier kiest de vervanger (J12) |
| Een leverancier heeft namen gegeven (PL-2) | Bekijk namen |
| Een shift is gewijzigd en iemand moet nog akkoord geven | Herinner |

Het getal bij de stap Inhuur (E4 7) telt deze regels, behalve die met Herinner: die wacht op een ander. Een uitnodiging zonder antwoord staat hier niet. Die staat bij de persoon, in Per persoon, met Herinner.

4. **De planning, met een schakelaar tussen twee weergaven.** Boven de planning een balk: Per dag en Per persoon als een blok met twee knoppen, bij Per dag een keuze Alle rollen of een rol, en rechts Persoon inhuren (E6), ook zonder shifts.

Rechts van de planning, op een telefoon eronder: Overzicht (J3) en **Wie kan er nog**. Wie kan er nog kiest een dag en een rol met open plekken en toont de eerste drie die op die dag beschikbaar zijn, eigen personeel en netwerk, elk met Kiezen. Kiezen zet hem op een plek per shift van die rol op die dag, zoals het paneel Wie het doet. Hele netwerk opent dat paneel. Wie de klus al heeft, staat er niet bij. De keuze van dag en rol staat op een eigen regel onder de kop van de kaart, over de volle breedte, zodat hij nooit wordt afgeknipt.

**Per dag**, de standaard, als accordeon (ARCHITECTUUR 3.102). Dicht staat per dag de datum, de shifts met hun tijden, en rechts hoeveel plekken bezet, gevraagd en open zijn. Een dag waar de planner een plek koos, blijft open. Open per shift de rollen met hun plekken:

Zoals de proef (D.7b): elke dag is een eigen kaart. Dicht staan rechts een balk met de bezette plekken, 3/4, en een label: Bezet, {n} open of {n} gevraagd. Open staat per shift en per rol de kop met hoeveel er nodig zijn, en per persoon de initialen, de naam, hoe hij komt (Eigen personeel, Zzp'er of Via de leverancier), zijn stand als label, Herinner bij een uitnodiging zonder antwoord, en ⋯ met de handelingen. Een open plek staat gestippeld, met hoeveel mensen in het netwerk die dag kunnen en Iemand kiezen. Het vakje blijft, om meer plekken tegelijk te kiezen, en ⋯ kiest alle open plekken van de rol op die dag of dezelfde plek op alle dagen. Hoeveel er kunnen, haalt de app pas op als de dag open is. Te veel mensen staat bij de kop van de rol, met Kies wie blijft. Crew van een leverancier heet in het label kort Via leverancier.

**De standen van een plek.** Dit is de vaste lijst. Het Planbord (J5), de stap Inhuur in de kop van het project (E4 7) en een aanvraag (J12) gebruiken dezelfde woorden en tellen zo.

| Stand | Wat er staat | Telt als |
|---|---|---|
| Open | Open, als knop | open |
| Gevraagd | Uitgenodigd, met de naam (E6); Uitgevraagd, in een uitvraag (E14); Aangevraagd, bij een crew-leverancier | gevraagd |
| Bezet | de naam, met Medewerker, Geaccepteerd, Wacht op akkoord over tijden of Crew van een leverancier (na een gewijzigde shift: Wijziging bij de leverancier) | bezet |
| Afgemeld | de naam, met Afgemeld | open |

Een plek van crew heet altijd Crew van een leverancier, ook als het crewlid zzp'er is. Wijzigt het bedrijf een shift, dan staat er Wijziging bij de leverancier tot de leverancier antwoordt (J12); daarna weer Crew van een leverancier. Zo ziet het bedrijf niet of het crewlid in dienst is of zzp'er. Meldt een crewlid zich af, dan staat de plek als Afgemeld onder Crew van een leverancier, en kiest de leverancier de vervanger.

Bij een naam staan, als het speelt: een teken als een vereist certificaat ontbreekt of verloopt, en een teken bij een botsing. Bij crew van een leverancier staat alleen of een vereist certificaat ontbreekt (PL-2), en geen teken voor een botsing. Een botsing is: dezelfde persoon staat op dezelfde tijd ergens anders, of zijn eigen agenda zegt bezet (PL-11). Waarom hij bezet is, staat er van buiten het eigen bedrijf niet (8).

**Per persoon.** Iedereen op het project, in drie groepen: eigen medewerkers, ingehuurd (wie is uitgenodigd of de klus heeft), en crew per leverancier. Per persoon:

| Onderdeel | Opmerking |
|---|---|
| De naam | een knop: openen geeft het paneel van die persoon (hieronder). Meer heeft dat dus niet nog eens, en Annuleren staat daar als laatste, met een lijn erboven |
| Wat hij is, in woorden | Medewerker; Concept; Uitgenodigd, sinds een datum; Voorstel van naam; Wacht op naam, na een tegenvoorstel van het bedrijf; Geaccepteerd, en als hij een deel nam: Accepteerde 3 van de 5 shifts; Crew van een leverancier |
| De knop | de ene handeling die aan de beurt is: Verder bij een concept, Herinner bij een uitnodiging zonder antwoord of na een tegenvoorstel, Bekijk voorstel bij een voorstel. Anders geen |
| De dagen | als kolommen, in elke cel de tijd en daaronder de rol; de naam van de shift staat in de tooltip. Zo ziet de planner in een blik wie wanneer staat en waar iemand dubbel staat |

Elke groep is een kaart met zijn naam en het aantal in de kop, en de mensen als rijen van rand tot rand: de avatar, de naam met een regel eronder (rollen, dagen of shifts), de stand in een eigen kolom en de knop rechts. De avatar heeft dezelfde kleur als in Per dag en Wie: roze voor eigen mensen, blauw voor wie je inhuurt, lila voor crew. Bij crew staat de uitleg van de leverancier als eerste regel in de kaart. Onderaan, ingeklapt als eigen kaart met het aantal: Afgewezen en geannuleerd, met wie zich terugtrok en zijn bericht. Het rooster met de dagen is een kaart met de titel De dagen in de kop, onder de planning en Overzicht, over de volle breedte, zodat er zoveel dagen in passen als kan. Op een telefoon de lijst zonder de dagen, en de weergave per dag.

**Het paneel van een persoon.** Opent vanuit Per persoon of vanuit een plek. Bovenaan de naam, en daaronder op een regel de onderneming en de stand van zijn klus, een keer: Geaccepteerd als hij heeft geaccepteerd, anders het woord van de meeste plekken, zoals Uitgenodigd. Dan zijn shifts op dit project als lijst met een rij per shift: de dag, de shift met als rol eronder, en rechts alleen wat de plek is als dat iets anders is dan de klus (Wacht op akkoord over tijden, Afgemeld). Zo staat Geaccepteerd niet bij elke shift, net als in het paneel van een crewlid. De handelingen staan onderaan in de voet van het paneel, de volgende stap rechts en Annuleren links. Verder:

| Wie | Wat er staat | Handelingen |
|---|---|---|
| Een zzp'er | de stand van zijn klus in woorden | Herinner bij een uitnodiging zonder antwoord, Bericht sturen, Annuleren, en Naar Dossiers als hij heeft geaccepteerd. Bij een concept alleen Verder |
| Een medewerker | geen klus en geen dossier | per shift Leegmaken |
| Crew van een leverancier | alleen of een vereist certificaat ontbreekt (PL-2) | Plek intrekken |

**Zonder shifts.** Heeft het project nog geen shifts, dan zijn er geen plekken en geen weergave per dag. Bovenaan staat dat de dagen eerst komen, met de link naar Opzet, en de keuze om iemand in te huren voor hele dagen: Persoon inhuren zonder shifts (E6). Wie zo is ingehuurd, staat in Per persoon, zonder dagen.

**Persoon inhuren zonder shifts** staat ook als rustige link onder de planning, voor iemand die de hele periode komt, zoals een productieleider.

5. **Overzicht en bevestigen** (J3), rechts. Hoeveel van de plekken bezet zijn, en hoe: Geaccepteerd, Via leveranciers, Gevraagd en Open. Daaronder Planning bevestigen, met een regel wat nog open is. Is de planning al bevestigd, dan staat onder Opnieuw bevestigen dat er sinds het bevestigen iets is veranderd, en op welke dag hij is bevestigd. Het venster heet dan ook Opnieuw bevestigen. Te veel, te weinig en een botsing staan sinds D.7b bij de dag en de rol zelf, niet meer in een lijst per dag.

## 4. Wat je er kunt doen

**Iemand inplannen.** De primaire actie. De planner kiest een of meer open plekken: een plek, alle plekken van een rol op een dag, of dezelfde plek op alle dagen. Dan opent een paneel Wie, met vier tabs:

| Tab | Wat er gebeurt |
|---|---|
| Eigen mensen | de medewerkers van het bedrijf (J6). Kiezen zet ze direct op de plekken: geen uitnodiging, geen dossier (PL-5). Ze krijgen een melding en zien de shifts in hun agenda |
| Netwerk | zoeken in het eigen netwerk (E10). Kiezen opent Persoon inhuren (E6) als paneel, met de gekozen shifts en de rol ingevuld. Is er een vaste afspraak, dan staat die er al. Verstuurd: de plekken staan op Uitgenodigd |
| Uitvraag | meer mensen tegelijk vragen wie kan, voor de gekozen plekken (KE-23). Het paneel is het maken van een uitvraag (E14): de plekken staan er al als regels, andere projecten kunnen erbij. Verstuurd: de plekken staan op Uitgevraagd tot de planner toewijst |
| Crew aanvragen | een aantal mensen met een rol vragen bij een crew-leverancier (PL-2), met het paneel hieronder. Het tabblad begint met een zin wat er gebeurt, zoals de andere tabs, en daaronder de knop Crew aanvragen. Verstuurd: de plekken staan op Aangevraagd tot de leverancier namen geeft |

In de tabs Eigen mensen en Netwerk staat per persoon wat de planner nodig heeft om te kiezen: de rollen die hij heeft, of hij de vereiste certificaten heeft (als hij zijn paspoort deelt), of hij kan op die dagen (beschikbaarheid uit F5 en zijn eigen agenda: kan, bezet, onbekend; een medewerker zonder eigen agenda in H6 is onbekend), en een botsing met een ander project. De planner kan filteren op heeft de rol, kan op deze shifts en certificaten in orde. De volgorde is die van de naam. Kordis zet niemand bovenaan. Elke persoon is een rij met de avatar, de naam, wat hij heeft en of hij kan eronder, en rechts Inplannen of Uitnodigen.

**Het paneel Crew aanvragen:**

1. **De leverancier.** Je kiest een crew-leverancier met wie de relatie actief is, uit Afspraken met crew-leveranciers (J10) of uit je netwerk, waar hij als bedrijf staat (E10). Heb je er nog geen, dan zegt de tab dat, met de link naar Netwerk, Afspraken met crew-leveranciers (J10).
2. **Wat je vraagt.** Per gekozen shift en rol het aantal mensen, uit de plekken die je koos.
3. **De afspraak.** Is er een vaste afspraak met hem (J10), dan staat bij elke rol de afgesproken prijs, zonder btw, met de toeslagen. Zonder afspraak staat er geen prijs.
4. **Een bericht** aan de leverancier, als je wilt.
5. **Versturen.** De leverancier krijgt een melding (J11), en de plekken staan op Aangevraagd. Aanvraag versturen staat onderaan in de voet van het paneel.

**De andere handelingen:**

| Handeling | Wat er gebeurt |
|---|---|
| Bekijk antwoorden | het paneel met de antwoorden op de uitvraag voor dit project, zoals in E15: per plek wie kan, met Toewijzen en Dit keer niet. Toegewezen: de persoon staat op de plekken als Geaccepteerd. Gaat de uitvraag ook over andere projecten, dan staat dat erbij, met een link naar die projecten |
| Bekijk voorstel | het tegenvoorstel van een zzp'er op dagen of tijden naast wat er gevraagd was. Akkoord, afwijzen, of zelf een ander voorstel (PL-4): per shift andere tijden, ingevuld met wat hij voorstelde (P.20, ARCHITECTUUR 3.127). Een dag die hij erbij wil, staat er als Dag erbij met de tijden; Akkoord maakt er een shift van, een ander voorstel laat hem weg (P.21, 3.128). Akkoord: de shifts van zijn klus worden wat hij voorstelt. Een voorstel over de prijs of de voorwaarden staat ook hier, naast wat er was afgesproken: Akkoord, Afwijzen of een ander voorstel (KE-24) |
| Verder | een klus in concept: Persoon inhuren (E6) met wat al is ingevuld |
| Vervanger kiezen | bij een afmelding: de plek staat open, en het paneel Wie opent met de filters heeft de rol, kan op deze shifts en certificaten in orde al aan. De planner kiest. Dan verder zoals inplannen (PL-3). Niet bij crew van een leverancier: die kiest zelf de vervanger, en Inhuur toont daarna de nieuwe naam (J12) |
| Bekijk namen | de namen die een leverancier gaf, met per naam of een vereist certificaat ontbreekt, en niets meer dan dat (PL-2) |
| Een plek leegmaken | bij een medewerker: hij gaat eraf, met een melding. Bij een zzp'er: zijn klus verliest die shift, met een melding. Is het zijn laatste shift op het project, dan is het annuleren van de klus: het venster zegt dat en biedt Annuleren aan |
| Annuleren | in het paneel van een zzp'er. Een bevestiging met een verplichte reden. `cancel-booking`: hij gaat van al zijn shifts op dit project af, open verzoeken om te tekenen vervallen, een vastgelegd dossier wordt ingetrokken, en hij krijgt een bericht met de reden. Daarna kan de planner een nieuwe uitnodiging beginnen met dezelfde gegevens |
| Bericht sturen | in het paneel van een zzp'er: een bericht bij deze klus (KE-20) |
| Persoon inhuren zonder shifts | naar Persoon inhuren (E6) als pagina, zonder shifts. Na het versturen terug naar Inhuur |
| Plek intrekken | bij een plek van crew, of een plek die op Aangevraagd staat. Na een bevestiging. De leverancier krijgt een melding. Iemand in dienst van de leverancier gaat er vanzelf af; staat er een zzp'er op, dan haalt de leverancier de shift van zijn klus (J12). De plek is daarna open |
| Aanvraag intrekken | alle plekken van een crewaanvraag tegelijk, na een bevestiging. Verder zoals Plek intrekken. Bij de leverancier staat de aanvraag dan op Ingetrokken (J11) |
| Een rol per shift kiezen | heeft iemand meer rollen op het project, dan kiest de planner per shift welke rol het is. De prijs blijft die van de klus (PL-1) |
| Planning bevestigen | iedereen die op een shift staat, krijgt een melding dat zijn shifts vaststaan. De shifts staan in zijn agenda als Bevestigd (F4 10). Bevestigen kan opnieuw na een wijziging |
| Herinner | aan wie nog niet antwoordde op een uitnodiging of een gewijzigde shift |

## 5. Standen

- **Nog geen shifts.** De stap zegt dat de dagen eerst komen, met de knop naar Opzet, bij Dagen en shifts (J1), en Persoon inhuren zonder shifts (3).
- **Nog geen rollen.** De stap zegt dat de rollen eerst komen, met de knop naar Opzet (E4.6).
- **Nog niemand.** Per persoon zegt dat er nog niemand op het project staat. Iemand inplannen is de primaire actie.
- **De zzp'er heeft zich teruggetrokken.** Hij staat onder Afgewezen en geannuleerd, met zijn bericht. Zijn plekken zijn weer open.
- **Alles bezet.** De telling zegt het. Planning bevestigen is dan de primaire actie.
- **Overboeking.** Op een shift staan meer mensen dan er nodig zijn, bijvoorbeeld na een uitvraag of na minder nodig in Dagen. Het overzicht zegt bij welke shift, en de planner kiest wie blijft. Wie niet blijft, krijgt de shift eraf met een melding. Kordis kiest niet.
- **Een botsing.** Een teken bij de naam en in het overzicht. Inplannen kan; de planner beslist.
- **Iemand zonder account**, uitgenodigd op e-mailadres. Zijn beschikbaarheid is onbekend tot hij accepteert.
- **Een zzp'er accepteert een deel.** Hij accepteerde per shift (D2): de shifts die hij niet nam, komen open. Bij de plek staat dat hij die niet kon.
- **Gewijzigd na het bevestigen.** De telling zegt dat er iets veranderde sinds het bevestigen, met wat. Opnieuw bevestigen kan.
- **Een gewijzigde shift begint zonder antwoord van de zzp'er.** Dan gelden de oude tijden (D2). De planner houdt de plek, of maakt hem leeg (4).
- **De uitvraag is ook voor andere projecten.** De antwoorden van dit project staan hier; de rest staat bij die projecten. Uitvragen (E13) toont het geheel.
- **Gearchiveerd.** Alles leesbaar, geen handelingen.
- **Na opzeggen.** Alles leesbaar. Inplannen, uitnodigen, uitvragen en aanvragen kan niet, ook geen eigen mensen (9, besloten). De knoppen zeggen waarom en wijzen naar H4.
- **Tijdens de pilot.** Geen verschil.
- **Laden, mislukt** volgens de leeswijzer. Bij mislukt blijft wat de planner koos staan.

## 6. Gegevens

Bestaand: `bookings`, `booking_roles`, `project_roles`, `connections`, `standing_agreements`, `inquiries` en verder, `availability`, `booking_missing_required`. Versturen via `send-booking-invite`, toewijzen via `assign-inquiry`.

Nieuw in stap P.4, de namen zijn een voorstel: `shift_assignments` (wie op welke plek staat: een klus, een medewerker of een plek van een crewaanvraag, met de rol), `crew_requests` met hun plekken, de bezette tijden uit de eigen agenda's (H6), en functies voor inplannen, een plek leegmaken, een voorstel op tijden beantwoorden, crew aanvragen en de planning bevestigen. Elke overgang loopt via een functie in de database of een edge function.

## 7. Wie wat mag

| Handeling | Eigenaar | Planner | Projectleider, eigen project |
|---|---|---|---|
| Inplannen: eigen mensen, netwerk | ja | ja | ja |
| Een uitvraag vanuit dit project | ja | ja | ja, alleen met zijn eigen projecten erbij |
| Crew aanvragen en intrekken | ja | ja | nee, hij ziet de aanvraag en de namen, zonder prijs tot E00 open punt 2 is besloten |
| Tegenvoorstel, vervanging, plek leegmaken | ja | ja | ja |
| Planning bevestigen | ja | ja | ja |
| Herinner, Bericht sturen, Annuleren | ja | ja | ja |

Een medewerker ziet deze stap niet.

## 8. Wat verder belangrijk is

- **Kordis wijst niemand toe en stelt niemand voor.** Geen knop Vul automatisch, geen volgorde op geschiktheid, geen beste keuze. Bij een vervanging staan de filters aan, maar de lijst is op naam en de planner kiest. Dit is een grens van het product: Kordis is geen bemiddelaar (E15 8).
- **Eigen personeel heeft geen dossier.** Een medewerker is in dienst; inplannen is geen inhuren.
- **Eigen mensen is iedereen van het bedrijf behalve crew**, ook de eigenaar, de planner en de projectleider. Je kunt jezelf inplannen (0100, ARCHITECTUUR 3.132).
- **De uitkomst van een dossier staat hier niet.** Ook de stand van het dossier niet: alleen wat de plek is en wat de klus is, in woorden. Het dossier staat in Dossiers (E4.1); het paneel van een persoon linkt ernaar.
- **Inhuren kan op een plek: hier.** Ook iemand zonder shifts (E4 4).
- **Een botsing zegt van buiten het eigen bedrijf nooit waarom.** Niet welk project van een ander, niet wat er in iemands eigen agenda staat. Alleen dat hij op die tijd niet kan of al ergens staat. Staat hij op een ander project van het eigen bedrijf, dan noemt Inhuur dat project, zoals het Planbord (J5).
- **Een zzp'er beslist zelf.** Uitnodigen is vragen: hij accepteert per shift of wijst af. Alleen eigen mensen plant de planner direct in.
- **Het raster moet werken met veertig mensen en tien dagen.** Op een telefoon is de weergave per dag een lijst van shifts die je openklapt.

**Gebouwd in P.9 (25-12).** Inhuur staat op `/projecten/:id/team`. Wie is een venster met vier tabs; Persoon inhuren opent als breed venster boven Inhuur. Uitvraag en Crew aanvragen leggen in P.9 uit wat ze doen en werken met P.11 en P.13. Wat op je wacht heeft in P.9 de nieuwe tijden zonder antwoord; de andere regels komen met P.10, P.11 en P.13 (ARCHITECTUUR 3.100). Sinds 25-12 staat hier ook het deel van Mensen dat over de klus gaat: Per persoon met de stand en de knop, het paneel van een persoon, Afgewezen en geannuleerd, en Persoon inhuren zonder shifts. Dat bouwen we in P.9b (ARCHITECTUUR 3.101).

**Via een zzp'er (P.23).** Wie een zzp'er meeneemt, staat op diens plek als Zzp'er, via {naam} (`team.person.via`). Hij telt mee bij begroot tegenover gepland en bij Planning bevestigen, vult een open plek of laat een overboeking zien, en het bedrijf kan hem van elke shift halen, ook van zijn laatste.

## 9. Open punten

1. **Inplannen na opzeggen.** Besloten door Pascal op 24-12: na opzeggen kan er niets meer gepland worden, ook geen eigen mensen. Wat er al staat, blijft leesbaar.

## Klaar wanneer

Een planner vult de open plekken van een project met eigen mensen, mensen uit zijn netwerk, een uitvraag en crew van een leverancier, handelt de antwoorden en een afmelding af en bevestigt de planning, zonder het project uit te gaan. Wie wil weten of iemand komt, vindt het hier; wie wil weten of zijn dossier rond is, vindt het in Dossiers.
