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

Uit het menu: Planbord, onder Werk, na Projecten. Vanaf hier naar Inplannen (J2) van een project met de shift gekozen, of naar Dagen (J1) van een project dat nog geen dagen heeft.

## 3. Wat erop staat

1. **De week.** Maandag tot en met zondag, met Vorige, Volgende en Deze week. Een datum kiezen springt naar die week.
2. **De telling**, in woorden: 6 projecten, 214 plekken, 197 bezet, 5 gevraagd, 12 open, 3 botsingen. Bezet, gevraagd en open tellen zoals in Inplannen (J2 3).
3. **Wat open is.** Alleen als er iets is, bovenaan. Per regel een open plek, een botsing of een overboeking, met het project, de dag, de shift en de rol, en de knop Naar Inplannen. Op datum.
4. **Zoeken en filteren:** op naam, project en rol, op eigen mensen, zzp'ers of crew, en alleen open plekken of alleen botsingen.
5. **Het bord, met een schakelaar tussen twee weergaven.**

**Per persoon**, de standaard. De mensen als rijen, de zeven dagen als kolommen. In een cel het project, de shift met begin en eind, de rol, en in woorden wat het is, met de standen van een plek uit Inplannen (J2 3). Een plek van crew heet altijd Crew van een leverancier, of Wijziging bij de leverancier. Bij een botsing een teken in de cel, behalve bij crew van een leverancier.

De rijen: eerst de eigen medewerkers, ook wie deze week nergens staat, zodat de planner ziet wie nog kan. Dan de zzp'ers en de crew die deze week op een shift staan. Binnen elke groep op naam.

**Per project.** De projecten als rijen, de dagen als kolommen. In een cel de shifts van die dag met bezet tegenover nodig: 3 van 4. Een cel met een open plek heeft een teken. Een project zonder dagen staat er met de regel Nog geen dagen.

Op een telefoon is het bord een lijst per dag, met Wat open is bovenaan.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Naar Inplannen | bij een open plek, een botsing of een cel: Inplannen (J2) van dat project, met die shift gekozen. De shift gaat mee in het adres, als `?shift=` |
| Een botsing openen | staan beide plekken bij het eigen bedrijf, dan kiest de planner welke van de twee hij opent |
| Nog geen dagen | naar Dagen (J1) van dat project |
| Een andere week | het bord leest opnieuw |

Er is geen primaire actie die iets verandert. Op het bord plant niemand in, verschuift niemand en maakt niemand een plek leeg. Dat gebeurt in het project (MASTERPLAN besluit 35).

## 5. Standen

- **Geen projecten in deze week.** Een zin die het zegt, met de weg naar Projecten (E2).
- **Alles bezet en niemand dubbel.** De telling zegt het, in woorden.
- **Open en gevraagd.** Zoals in Inplannen (J2 3): een plek waar nog niemand voor gevraagd is, is open. Een plek op Uitgenodigd, Uitgevraagd of Aangevraagd telt als gevraagd. Afgemeld telt als open.
- **Overboeking.** Meer mensen op een shift dan er nodig zijn. Staat bij Wat open is, met Naar Inplannen. De planner kiest daar wie blijft (J2).
- **Een project zonder dagen** telt niet mee in de plekken.
- **Een gearchiveerd project** staat er niet.
- **Na opzeggen.** Alles leesbaar en doorklikken kan. In Inplannen staan de knoppen dan uit (J2).
- **Een projectleider of medewerker** komt hier niet: de route geeft Geen toegang (I2).
- **Tijdens de pilot.** Geen verschil.
- **Laden, mislukt** volgens de leeswijzer. Het bord moet werken met tien projecten en honderd mensen in een week.

## 6. Gegevens

Gebouwd in P.15 (migratie 0088): een functie om te lezen, `planning_board(p_org, p_from, p_to)`, die per plek geeft wie erop staat, de stand in woorden en of er een botsing is. Hij leest de tabellen uit J1 en J2 (`shifts`, `shift_needs`, `shift_assignments`, `crew_requests`). Voor een botsing van buiten het bedrijf geeft hij alleen ja of nee, uit de bezette tijden van de eigen agenda (H6) en `network_availability`. Bij crew van een leverancier geeft hij geen botsing, en als stand alleen Crew van een leverancier of Wijziging bij de leverancier. Nooit een prijs, nooit een uurtarief, nooit de stand van een dossier. Hooguit 31 dagen per keer.

Het bord verandert niets en heeft dus geen functie om te schrijven.

## 7. Wie wat mag

Eigenaar en planner zien alle projecten van het bedrijf. Een zzp'er die zelf inhuurt, is eigenaar van zijn onderneming en ziet zijn eigen projecten. Een projectleider niet (E00): hij ziet zijn projecten in Inplannen. Een medewerker niet.

## 8. Wat verder belangrijk is

- **Een botsing zegt niet waarom.** Het teken zegt alleen dat iemand op die tijd al ergens staat of niet kan. Komt het van buiten het bedrijf, een klus bij een ander of de eigen agenda (PL-11), dan staat er alleen bezet: niet bij wie, niet wat. Staan beide plekken bij het eigen bedrijf, dan staan ze allebei in zijn rij, omdat het bord de eigen projecten toont.
- **Kordis lost niets op.** Geen knop Vul de gaten, geen voorstel wie op een open plek past, geen volgorde op geschiktheid. Het bord toont; de planner kiest in Inplannen (J2 8).
- **Geen kleur voor goed of fout.** Groen en oranje horen alleen bij de uitkomst van een dossier. Een open plek en een botsing hebben een teken en een woord.
- **Geen uitkomst van een dossier en geen prijs** op het bord.
- **Wat iemand bij een ander bedrijf doet, staat er nooit.** Een zzp'er die deze week niets bij het bedrijf heeft, staat niet op het bord.

## Klaar wanneer

Een planner ziet op maandag in een scherm welke plekken deze week nog open zijn en wie dubbel staat, en komt bij elk ervan met een klik in Inplannen van het project, met de shift gekozen.
