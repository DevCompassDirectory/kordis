# J5 Planbord

| | |
|---|---|
| Route | `/planning` |
| Voor wie | eigenaar en planner van een bedrijf, en een zzp'er die zelf inhuurt |
| Fase | MP, Planning in de kern. Nieuw |
| Flows | PL-6 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

Over alle projecten heen zien wie waar staat, per week. Waar nog plekken open zijn, en wie op twee plekken tegelijk staat. Het bord laat zien; oplossen gebeurt in het project. Doorklikken opent Inplannen (J2) met de shift al gekozen.

Voor de planner die op maandag wil weten of de week rond is.

## 2. Hoe je hier komt en waar je heen gaat

Uit het menu: Planbord, onder Plannen, na Projecten. Vanaf hier naar Inplannen (J2) van een project met de shift gekozen, of naar Dagen (J1) van een project dat nog geen dagen heeft.

## 3. Wat erop staat

1. **De week**, rechts naast de titel. Maandag tot en met zondag in woorden (11 tot 17 jan 2027), met Vorige, Volgende en Deze week.
2. **De telling**, een regel in woorden met een ? dat de woorden uitlegt: 3 projecten in deze week · 62 plekken · 46 bezet · 16 open, waarvan 10 gevraagd · 1 botsing. Bezet is vast of voorlopig op een plek. Open is elke plek zonder iemand, ook als er al iemand voor gevraagd is; gevraagd telt daarbinnen. Dat verschilt van Inplannen (J2 3), waar gevraagd apart staat. Zonder botsingen noemt de regel ze niet.
3. **Wat open is.** Alleen als er iets is, bovenaan, in een kaart. De botsing eerst: wie, op welke dag, bij welke twee projecten, met de knop Oplossen bij {project} en een kleine link naar het andere project. Dan de open plekken per project, shift en rol over de week samen: 4 open plekken, Festival Zuid · vr 15, za 16 en zo 17 jan · Opbouw · Podiumbouwer · er zijn namen om uit te kiezen. De knop volgt de stand: Inplannen als er een ja is die nog nergens staat, Naar Uitvragen als er gevraagd is zonder antwoord, anders Uitvragen. Een overboeking houdt een eigen regel met Naar Inplannen.
4. **Zoeken en filteren**, op een rij: op naam, op project, op eigen medewerkers, zzp'ers of crew, en alles, alleen open plekken of alleen botsingen.
5. **Het bord, met een schakelaar tussen twee weergaven.**

**Per persoon**, de standaard. De mensen als rijen, de zeven dagen als kolommen, in een kaart die zelf opzij schuift. In een cel het project, de tijden en de rol. Vast is een gevuld blokje, voorlopig een gestippeld; in woorden staat het in de titel en voor een schermlezer. Crew staat vast of voorlopig zoals een zzp'er; Nieuwe tijden die de leverancier nog niet beantwoordde laten een vaste plek vast, zoals in Inplannen (Pascal, 01-01). Is er iets gewijzigd waar de zzp'er (Wacht op akkoord over tijden) of de leverancier (Wijziging bij de leverancier) nog niet op antwoordde, dan staat er een klokje in een ring in de cel en in Per dag, en Gewijzigd, nog geen antwoord in de titel en de uitleg. Bij een botsing gaat het teken van de botsing voor. Antwoorden op zo'n wijziging komt later bij de zzp'er en de leverancier. In een cel staat de rol op een regel; te lang loopt af met puntjes, de titel heeft hem heel. Bij een botsing een donkergrijze rand en het woord Botsing, behalve bij crew van een leverancier. Een eigen medewerker zonder shift die die dag niet bezet is, heeft kan in de cel.

De rijen, in groepen: eerst de eigen medewerkers, ook wie deze week nergens staat, met hun toegang onder de naam. Dan de zzp'ers die deze week op een shift staan. Dan per leverancier Via {leverancier}, met de leverancier zelf bovenaan als met mensen en zijn mensen als via {voornaam}. Binnen elke groep op naam.

**Per project.** De projecten als rijen, de dagen als kolommen. In een cel de shifts van die dag met de naam van de shift en bezet tegenover nodig: 3 van 4. Een cel met een open plek heeft een teken, grijs. Een project zonder dagen staat er met de regel Nog geen dagen.

Op een telefoon (onder 700px) is het bord een kaart Per dag, met Wat open is bovenaan: per dag een band, per persoon een regel met het project, de shift, de tijden en Vast of Voorlopig, naar Inplannen. Een lege dag zegt Niemand ingepland.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Naar Inplannen | bij een open plek of een cel: Inplannen (J2) van dat project, met die shift gekozen. De shift gaat mee in het adres, als `?shift=` |
| Oplossen bij {project} | opent Inplannen van het project waar de persoon voorlopig staat, anders van de vroegste shift. De kleine link opent het andere project. Een botsing van buiten het bedrijf heeft alleen de knop |
| Nog geen dagen | naar Dagen (J1) van dat project |
| Een andere week | het bord leest opnieuw |

Er is geen primaire actie die iets verandert. Op het bord plant niemand in, verschuift niemand en maakt niemand een plek leeg. Dat gebeurt in het project (MASTERPLAN besluit 35).

## 5. Standen

- **Geen projecten in deze week.** Een zin die het zegt, met de weg naar Projecten (E2).
- **Alles bezet en niemand dubbel.** De telling zegt het, in woorden.
- **Open en gevraagd.** Een plek zonder iemand is open; staat er een vraag zonder antwoord voor, dan is hij ook gevraagd. Afgemeld telt als open.
- **Overboeking.** Meer mensen op een shift dan er nodig zijn. Staat bij Wat open is, met Naar Inplannen. De planner kiest daar wie blijft (J2).
- **Een project zonder dagen** telt niet mee in de plekken.
- **Een gearchiveerd project** staat er niet.
- **Na opzeggen.** Alles leesbaar en doorklikken kan. In Inplannen staan de knoppen dan uit (J2).
- **Een projectleider of medewerker** komt hier niet: de route geeft Geen toegang (I2).
- **Tijdens de pilot.** Geen verschil.
- **Laden, mislukt** volgens de leeswijzer. Het bord moet werken met tien projecten en honderd mensen in een week.

## 6. Gegevens

Gebouwd in P.15 (migratie 0088): een functie om te lezen, `planning_board(p_org, p_from, p_to)`, die per plek geeft wie erop staat, de stand in woorden en of er een botsing is. Hij leest de tabellen uit J1 en J2 (`shifts`, `shift_needs`, `shift_assignments`, `crew_requests`). Voor een botsing van buiten het bedrijf geeft hij alleen ja of nee, uit de bezette tijden van de eigen agenda (H6) en `network_availability`. Bij crew van een leverancier geeft hij geen botsing, als stand alleen Crew van een leverancier of Wijziging bij de leverancier, en sinds O.58 (migratie 0145) de leverancier en of hij het zelf is. Bij een eigen medewerker sinds 0145 ook zijn toegang en de dagen dat hij bezet is in zijn eigen agenda of een dag blokkeerde, zonder waarom. Nooit een prijs, nooit een uurtarief, nooit de stand van een dossier. Hooguit 31 dagen per keer.

Het bord verandert niets en heeft dus geen functie om te schrijven.

## 7. Wie wat mag

Eigenaar en planner zien alle projecten van het bedrijf. Een zzp'er die zelf inhuurt, is eigenaar van zijn onderneming en ziet zijn eigen projecten. Een projectleider niet (E00): hij ziet zijn projecten in Inplannen. Een medewerker niet.

## 8. Wat verder belangrijk is

- **Vanuit de persoon.** Het bord leest een plek zoals de persoon hem heeft: met zijn eigen tijden als de planner die aanpaste, en met zijn eigen agenda. Kan staat alleen op een dag waarop hij in de hele week nergens staat, ook niet in een project dat een filter verbergt of bij een ander bedrijf, en vrij is in zijn agenda (ARCHITECTUUR 3.205).
- **Een botsing zegt niet waarom.** Het teken zegt alleen dat iemand op die tijd al ergens staat of niet kan. Komt het van buiten het bedrijf, een klus bij een ander of de eigen agenda (PL-11), dan staat er alleen bezet: niet bij wie, niet wat. Staan beide plekken bij het eigen bedrijf, dan staan ze allebei in zijn rij, omdat het bord de eigen projecten toont.
- **Kordis lost niets op.** Geen knop Vul de gaten, geen voorstel wie op een open plek past, geen volgorde op geschiktheid. Het bord toont; de planner kiest in Inplannen (J2 8).
- **Geen kleur voor goed of fout.** Groen en oranje horen alleen bij de uitkomst van een dossier, en rood is er niet (ARCHITECTUUR 3.147). Een open plek en een botsing hebben een teken en een woord, donkergrijs.
- **Geen uitkomst van een dossier en geen prijs** op het bord.
- **Wat iemand bij een ander bedrijf doet, staat er nooit.** Een zzp'er die deze week niets bij het bedrijf heeft, staat niet op het bord.

## Klaar wanneer

Een planner ziet op maandag in een scherm welke plekken deze week nog open zijn en wie dubbel staat, en komt bij elk ervan met een klik in Inplannen van het project, met de shift gekozen.
