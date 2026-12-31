# J16 Projectdetail, stap Uitvragen

| | |
|---|---|
| Route | `/projecten/:id/uitvragen`. `?persoon=<ontvanger of aanvraag>` klapt die rij open, `?uitvraag=nieuw` opent het vragen. `?uitvraag=<id>` uit een oude link opent de pagina. Het oude adres `/projecten/:id/team?uitvraag=...` komt hier uit met dezelfde vraag, net als `/uitvragen/:id` en `/uitvragen/:id/bewerken` (naar het project van die uitvraag), zodat een link in een verstuurde mail blijft werken. `/uitvragen/nieuw` heeft geen project en gaat naar Uitvragen (E13) |
| Voor wie | eigenaar, planner en de projectleider van dit project (7) |
| Fase | MP, Planning in de kern. Nieuw op 27-12 (ontwerp Uitvragen, ARCHITECTUUR 3.135). Vervangt J2 10, het paneel Uitvraag (E14), Bekijk antwoorden (E15) en het paneel Crew aanvragen |
| Flows | PL-1, PL-2 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`. De indeling van het project staat in E4. Het ontwerp staat in `docs/superpowers/specs/2026-12-27-uitvragen-design.md`.

## 1. Functie

Stap 2 van het project: wie kan er? De planner vraagt zijn hele netwerk in een keer. Voor hem zijn een zzp'er, een zzp'er met crew en een crew-leverancier hetzelfde: mensen die hij op dit project wil. Hij kiest wie hij wil, ziet wie wanneer kan, en zet per persoon voor welke shifts hij hem vraagt. Bij iemand met crew vraagt hij een aantal per rol en shift, en als de leverancier dat toestaat ook namen.

De uitvraag is zo volledig dat Inplannen daarna alleen kiezen en akkoord geven is (J2). Een ja van een zzp'er is zijn akkoord, op zijn eigen voorwaarden. Wie ja zei en de namen van een leverancier staan in Inplannen onder Kan, en pas na het akkoord van de planner op een plek (U.9).

Een verstuurde uitvraag blijft werkbaar: je vraagt er mensen en plekken bij, past per persoon de shifts aan, haalt iemand eruit, en wijzigt het bericht en de terugkoppeldag (U.9d).

Kordis vult niets zelf in, zet niemand bovenaan en kiest niemand voor de planner. Kordis is geen bemiddelaar.

## 2. Hoe je hier komt en waar je heen gaat

- Van de stap Uitvragen van het project (E4), met Volgende: uitvragen uit Opzet, en met Naar Uitvragen uit Inplannen als er nog open plekken zijn.
- Van Uitvragen in het menu (E13), dat per project naar deze stap leidt.
- Van een melding of een mail: antwoorden binnen, namen gegeven, een plek niet te leveren, een aanvraag afgewezen, een ja die bijna vervalt.
- Wie ja zei of wie een leverancier noemde, staat onder Kan in Inplannen (J2). Daar kies je wie erop komt en geef je akkoord. Naar Inplannen staat onderaan.

## 3. Wat erop staat

Sinds 31-12 (O.49a, ARCHITECTUUR 3.181) toont de pagina **Lopend** zodra er een verstuurde uitvraag is, zoals `docs/ontwerp/proef/bedrijf/project-uitvragen.html`. Zonder uitvraag staat er meteen Mensen of plekken vragen (3.2 en 4). Een uitvraag in concept staat in beide gevallen als regel bovenaan, met Verder en Weggooien.

### 3.1 Lopend

1. **De regel bovenaan:** Verstuurd op {dag} · antwoord graag voor {dag}, met Wijzigen voor het bericht en de datum, en rechts **+ Mensen of plekken vragen**.
2. **Vier tegels.** Gevraagd (zzp'ers en wie mensen heeft). Ja of namen gestuurd, met hoeveel mensen om uit te kiezen en hoeveel ja's aflopen voor de eerste shift. Wacht op jou: wie andere voorwaarden vraagt, met een link naar zijn rij. Open plekken zonder vraag, met Vragen.
3. **Wie je vroeg.** Per persoon of leverancier een rij die je openklapt. Dicht: naam, bedrijf, rollen, of er een vaste afspraak is, zijn stand als label en tot wanneer zijn ja geldt. Open: alleen de shifts waarvoor je hem vroeg, met de tijden en zijn antwoord, ook als hij op andere tijden kan. Bij een leverancier per shift hoeveel gevraagd en hoeveel namen, en onder de lijst de namen en wie je graag ziet.
4. **Onder een open rij:** Vraag aanpassen, Herinneren (alleen bij wie nog niets zei, ten hoogste een keer per dag) en Uit de uitvraag halen. Staat iemand op een plek, dan kan dat laatste niet en staat er een link naar Inplannen.
5. **Andere voorwaarden.** Zegt een zzp'er ja met andere voorwaarden dan jullie vaste afspraak, dan staan ze in zijn rij met Akkoord en Niet akkoord. Akkoord geldt alleen voor deze uitvraag. Bij Niet akkoord vervalt zijn ja; hij kan opnieuw antwoorden. Tot je beslist kun je hem niet inplannen.
6. **De balk onderaan:** hoeveel mensen om uit te kiezen, met Volgende: inplannen.

**Uitvraag sluiten** staat in Meer van het project: wie nog niet antwoordde, kan dan niet meer antwoorden; wat er al is, blijft.

### 3.2 Zonder uitvraag

Dan begint de pagina in het vragen (4). Wie niet mag vragen, ziet alleen de kaart Nog open.

## 4. Mensen of plekken vragen

Sinds 31-12 (O.49b, ARCHITECTUUR 3.182) een weergave van de pagina, geen venster. Je komt er zonder uitvraag meteen, met de knop + Mensen of plekken vragen, met Vragen bij een open plek, en met Verder bij een concept. `?uitvraag=nieuw` opent hem ook.

### 4.1 Vanaf een open plek

Bovenaan staat voor welke plek je vraagt. Je ziet alleen wie die rol doet, open, met die plek gemarkeerd. **Iedereen tonen** haalt dat weg.

### 4.2 Wie vraag je

Je hele netwerk in een lijst, op naam. Bovenaan een filter (Iedereen, per rol, Met mensen) en zoeken. Onderaan Kies iedereen in deze lijst. Wat je kiest, blijft gekozen als je zoekt of filtert. Per persoon een rij met een vakje, die je openklapt.

**Een zzp'er.**
- Dicht: zijn rollen, of er een vaste afspraak is met de prijs (alleen eigenaar en planner) of dat hij voorwaarden geeft bij zijn antwoord, en Vrij op of Bezet op {n} van {m}.
- Open: alleen de shifts van zijn rol, met Vrij, Bezet, Vastgehouden voor een ander of Geen agenda, en een vakje. Is zijn rol niet bekend, dan alle shifts.
- Kies je hem, dan staan de shifts aan waarop hij kan. Kan hij op geen enkele, dan alle.
- Een botsing zegt nooit waarom en nooit bij wie. Vragen kan toch.

**Iemand met mensen.**
- Per shift een min en plus: hoeveel mensen, tot wat er open is, ten hoogste 100. Kies je hem, dan staat er overal 1.
- Bij twee of meer shifts In een keer: Alle shifts of een soort shift, een aantal en Invullen.
- Heeft hij zijn crew voor jou zichtbaar gezet (J10), dan zoek je bij Namen die je graag ziet. Een naam telt mee in het aantal; hij kiest zelf wie er komt. Zonder zichtbaarheid zie je alleen de aantallen.

**Een zzp'er met mensen** staat er een keer, met twee delen: Zelf en Met mensen. Het vakje kiest hem zelf.

**Al gevraagd.** Wie al gevraagd is, krijgt dat label. Bij zijn shifts staat zijn antwoord, en je kunt alleen kiezen wat nieuw is. Wie al op dit project staat, kun je hier niet vragen: meer shifts geef je in Inplannen.

### 4.3 Nog open, Je bericht en versturen

- **Nog open:** per rol hoeveel plekken nog zonder vraag zijn, of genoeg gevraagd.
- **Je bericht:** Bericht bij deze vraag, niet verplicht, tot 2000 tekens, en Graag antwoord voor. Standaard over drie dagen, niet later dan de eerste gekozen dag. Loopt er al een uitvraag, dan staan het bericht en de dag van die uitvraag er. Verander je ze, dan geldt dat voor de hele uitvraag en krijgt wie nog niet antwoordde een melding.
- **Opslaan als concept** staat onder het bericht.
- **De balk onderaan:** de namen, hoeveel shifts en mensen, Annuleren en Versturen naar {n}.

Versturen maakt een uitvraag. Elke zzp'er krijgt een mail met zijn link (D4) en een melding; iemand met mensen krijgt zijn aanvraag (J12) met een mail en een melding. Daarna staat de pagina in Lopend.

**Eén uitvraag per project (ARCHITECTUUR 3.142).** Loopt er al een uitvraag, dan komt Versturen daarbij. Nieuwe plekken komen erbij, een regel die er al is krijgt het hogere aantal. Wie al gevraagd is, krijgt alleen de shifts die nieuw voor hem zijn (mail.ask.changed, zonder nieuwe link); een leverancier met een aanvraag erin krijgt de plekken in die aanvraag. Na Sluiten begint Versturen een nieuwe uitvraag. Een uitvraag waaruit iedereen is gehaald, zonder een crewaanvraag die nog loopt, telt niet mee (ARCHITECTUUR 3.144).

## 5. Hoe lang een ja geldt

Een ja van een zzp'er houdt zijn shifts voor je vast tot en met de dag van zijn antwoord plus zijn eigen instelling Dagen vasthouden (F5). Zolang staan die shifts bij hem als vastgehouden, ook voor andere bedrijven. In Inplannen staat bij elke ja hoeveel dagen je nog hebt om akkoord te geven. Is de tijd om, dan vervalt de ja: zijn shifts zijn weer vrij, de plek is weer open en verschijnt hier weer bij Open plekken.

Verandert de planner een shift nadat iemand erop antwoordde, en voordat hij akkoord gaf, dan vervalt het antwoord op die shift. De zzp'er krijgt een melding en kan opnieuw antwoorden.

## 6. Een vraag aanpassen

**Vraag aanpassen** opent een venster met alleen de shifts van zijn rol. Bij een zzp'er vink je ze aan en uit; haal je een shift weg waarop hij ja zei, dan zegt het venster dat die ja vervalt. Alles uit kan niet: daarvoor is Uit de uitvraag halen. Bij een leverancier zet je per shift het aantal, niet lager dan de namen die al gestuurd zijn. Onderaan staat wat hij krijgt. Versturen stuurt meteen een bericht. Ten hoogste 100 per regel en 500 plekken per uitvraag samen.

## 7. Wie wat mag

| Handeling | Eigenaar | Planner | Projectleider, eigen project |
|---|---|---|---|
| Een uitvraag aan zzp'ers maken en versturen | ja | ja | ja |
| Leveranciers in de lijst, aantallen, namen, Vraag aanpassen bij een leverancier | ja | ja | nee, hij ziet geen leveranciers |
| Herinneren, Sluiten, een concept weggooien | ja | ja | ja, bij een uitvraag die hij maakte |
| Lopend bekijken | ja | ja | ja, zonder leveranciers, voorwaarden en prijzen |
| Akkoord of Niet akkoord bij andere voorwaarden | ja | ja | nee |

Akkoord geven gebeurt in Inplannen en kan alleen door eigenaar en planner (J2 7), want daarvoor zie je de voorwaarden. Een medewerker ziet deze stap niet.

## 8. Standen

- **Nog geen rollen:** de uitleg en de link naar Opzet.
- **Rollen maar geen shifts:** de uitleg en de link naar Opzet. Uitvragen vraagt minstens een shift in het project.
- **Gearchiveerd en na opzeggen:** alles leesbaar, geen knoppen die iets maken.
- **De gratis dossiers zijn op:** uitvragen kan; akkoord geven in Inplannen niet (J2).
- **Laden en mislukt** volgens de leeswijzer.

## 9. Wat verder belangrijk is

- **Grenzen.** Ten hoogste 500 plekken per uitvraag, 100 per regel bij een leverancier, en een herinnering per dag per ontvanger.
- **In een melding of een mail staat nooit een prijs of een uitkomst.**
- **Een uitvraag hoort bij een project.** Meer projecten tegelijk vragen (KE-23) vervalt: de antwoorden en het akkoord staan in het project.
- **De crew van een leverancier** zie je als aantal. Namen zie je alleen als de leverancier ze voor jou zichtbaar zette, en van een zzp'er in zijn crew alleen als die zelf instemde. Nooit contactgegevens.

**Gebouwd in U.9a tot en met U.9d (27-12, ontwerp `2026-12-27-uitvragen-werkbaar-design.md`, migratie 0108).** Een plek is open tot er iemand op staat; crew is pas bezet als de planner de naam koos. Het beeld van toen is in O.49a vervangen door 3; de functies bleven. Aanpassen, weghalen, mensen en plekken erbij en het bericht lopen via `update-ask-recipient`, `remove-ask-recipient`, `add-ask-recipients`, `add-ask-places` en `update-ask-message`; een naam kiezen in Inplannen via `choose-crew-name`. De teksten in TEKSTEN-APP-MPA, Na het versturen. De keuzes in ARCHITECTUUR 3.136.

## 10. Open punten

Geen. De vraag aan de jurist over het delen van crew staat in ACTIES-PASCAL 8, punt 11.

## Klaar wanneer

Een planner kiest de open plekken van een project, vraagt in een keer zzp'ers en leveranciers, zet per persoon de shifts en per leverancier de aantallen, en ziet per persoon wat hij antwoordde. Wie ja zei of wie een leverancier noemde, staat daarna onder Kan in Inplannen, zodat de planner daar alleen nog kiest en akkoord geeft. Een verstuurde uitvraag kan hij blijven aanpassen.
