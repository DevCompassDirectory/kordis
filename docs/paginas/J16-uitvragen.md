# J16 Projectdetail, stap Uitvragen

| | |
|---|---|
| Route | `/projecten/:id/uitvragen`. `?uitvraag=<id>` opent die uitvraag bij Wat er binnenkwam. Het oude adres `/projecten/:id/team?uitvraag=...` komt hier uit met dezelfde vraag, net als `/uitvragen/:id` en `/uitvragen/:id/bewerken` (naar het project van die uitvraag), zodat een link in een verstuurde mail blijft werken. `/uitvragen/nieuw` heeft geen project en gaat naar Uitvragen (E13) |
| Voor wie | eigenaar, planner en de projectleider van dit project (7) |
| Fase | MP, Planning in de kern. Nieuw op 27-12 (ontwerp Uitvragen, ARCHITECTUUR 3.135). Vervangt J2 10, het paneel Uitvraag (E14), Bekijk antwoorden (E15) en het paneel Crew aanvragen |
| Flows | PL-1, PL-2 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`. De indeling van het project staat in E4. Het ontwerp staat in `docs/superpowers/specs/2026-12-27-uitvragen-design.md`.

## 1. Functie

Stap 2 van het project: wie kan er? De planner vraagt zijn hele netwerk in een keer. Voor hem zijn een zzp'er, een zzp'er met crew en een crew-leverancier hetzelfde: mensen die hij op dit project wil. Hij kiest wie hij wil, ziet wie wanneer kan, en zet per persoon voor welke shifts hij hem vraagt. Bij iemand met crew vraagt hij een aantal per rol en shift, en als de leverancier dat toestaat ook namen.

De uitvraag is zo volledig dat Inplannen daarna alleen akkoord geven is (J2). Een ja van een zzp'er is zijn akkoord, op zijn eigen voorwaarden. Namen van een leverancier staan direct op de plekken.

Kordis vult niets zelf in, zet niemand bovenaan en kiest niemand voor de planner. Kordis is geen bemiddelaar.

## 2. Hoe je hier komt en waar je heen gaat

- Van de stap Uitvragen van het project (E4), met Volgende: uitvragen uit Opzet, en met Naar Uitvragen uit Inplannen als er nog open plekken zijn.
- Van Uitvragen in het menu (E13), dat per project naar deze stap leidt.
- Van een melding of een mail: antwoorden binnen, namen gegeven, een plek niet te leveren, een aanvraag afgewezen, een ja die bijna vervalt.
- Wie ja zei of wie een leverancier noemde, staat voorlopig op de plek in Inplannen (J2). Daar geef je akkoord. Naar Inplannen staat onderaan.

## 3. Wat erop staat

1. **De stappen van het project** (E4). Uitvragen is de gekozen stap. Het getal bij de stap telt wat hier op je wacht: nieuwe antwoorden, namen en concepten.
2. **De uitleg**, een regel: kies de open plekken en vraag je netwerk wie er kan.
3. **Wat op je wacht.** Alleen als er iets is, met per regel de knop:

| Regel | Knop |
|---|---|
| Een uitvraag in concept | Verder |
| Nieuwe antwoorden of namen op een uitvraag | Bekijken, opent die uitvraag bij Wat er binnenkwam (5) |
| Een ja die over twee dagen of minder vervalt, zonder akkoord | Naar Inplannen |
| Een plek die een leverancier niet kan leveren | Opnieuw uitvragen, met die plek gekozen |

4. **Open plekken.** Een kaart. Per dag een kop met een vakje voor de hele dag, en daaronder per shift en rol een regel met een vakje en hoeveel er open zijn en nog niet gevraagd. Een rol die op een dag nodig is maar nog geen shift heeft, staat als Hele dag. Onderaan de kaart hoeveel plekken je koos, Keuze wissen, en de knop Uitvragen. Geen open plek meer: Er is geen open plek die nog niet is gevraagd.
5. **Wat er binnenkwam.** Een kaart met per uitvraag een regel die je openklapt (accordeon):
   - **Dicht:** wanneer verstuurd, de terugkoppeldag, hoeveel mensen antwoordden van hoeveel, en hoeveel plekken er zo voorlopig bezet zijn.
   - **Open:** per ontvanger een regel met zijn stand. Bij een zzp'er Gevraagd, Gezien, Geantwoord of Vervallen, met hoeveel shifts ja. Bij een leverancier Nieuw, Gezien, Namen gegeven of Afgewezen, met hoeveel plekken gevuld van hoeveel.
   - **Per ontvanger:** Herinneren, ten hoogste een keer per dag. Bij een leverancier ook Plekken bijvragen (6).
   - **Per uitvraag:** Sluiten. Wie nog niet antwoordde, kan dan niet meer antwoorden; wat er al is, blijft.
   - Een concept staat hier ook, met Verder en Weggooien.
   - Nog geen: Nog geen uitvraag voor dit project.
6. **Naar Inplannen**, onderaan.

## 4. Het paneel Uitvragen

Uitvragen opent een breed venster (Modal, `wide`). Op een telefoon is het een vel over het hele scherm. Het venster heeft drie delen onder elkaar en een vaste balk onderaan.

### 4.1 De gekozen plekken

Per dag en shift de rol en hoeveel plekken je zoekt. Het aantal is aan te passen, ten hoogste wat er open is. Een plek weghalen kan hier. Een Hele dag-regel heeft geen tijden: het is een dag met een rol, zoals in een dagregel van nu (DATABASE 16.3). Een leverancier vraag je alleen op een shift.

### 4.2 Wie vraag je

Je hele netwerk in een lijst, op naam, met bovenaan:

- **zoeken** op naam;
- **een filter op rol**: wie die rol doet, of crew in die rol heeft;
- **Alleen wie op alle gekozen shifts kan**;
- **Kies iedereen in deze lijst**, op wat er na zoeken en filteren staat.

Per partij een regel die je openklapt. Dicht staat er de naam, of het een zzp'er is, iemand met crew of allebei, en in een woord hoe het met zijn beschikbaarheid staat: Kan op alles, Kan op {n} van {m}, of Kan niet. Met een vakje om hem te kiezen.

**Een zzp'er, open.**
- Per gekozen shift of hij kan: vrij, bezet, of vastgehouden voor een ander. Een botsing zegt nooit waarom en nooit bij wie.
- Per shift een vakje. Standaard staan de shifts aan waarop hij kan; je zet er een aan of uit.
- Of hij een vaste afspraak met je heeft, en of hij al op dit project staat. Staat hij er al op, dan staan die shifts uit en zegt de regel dat.

**Iemand met crew, open.**
- Per rol en per dag hoeveel van zijn crew beschikbaar is.
- Per gekozen regel een getal: hoeveel je van hem wilt, 0 tot het aantal plekken van die regel, ten hoogste 100.
- Heeft hij zijn crew voor jou zichtbaar gezet (J10), dan staan daaronder de namen met per shift hun beschikbaarheid. Een zzp'er in zijn crew staat er alleen als hij zelf instemde met delen (J13). Je kunt een naam aanwijzen als voorkeur; die telt mee in het getal. De leverancier bevestigt een voorkeur of zet er een ander op.
- Zonder zichtbaarheid zie je alleen de aantallen. Wie er komt, regelt de leverancier.

**Een zzp'er die ook crew levert** staat er een keer. Open heeft hij twee delen: Zelf, als zzp'er, en Met crew, als leverancier. Je kunt beide kiezen.

Een lijst van 100 mensen moet zonder haperen werken. Open staat steeds een regel tegelijk niet vast: je kunt er meer openklappen. Wat je kiest, blijft gekozen als je zoekt of filtert.

### 4.3 Versturen

- **Een bericht** aan iedereen, niet verplicht, tot 2000 tekens.
- **Ik koppel terug voor**: de dag waarvoor je antwoord wilt. Standaard over drie dagen, niet later dan de eerste gekozen dag. Een ja geldt zo lang als de zzp'er zelf vasthoudt (5), niet tot deze dag.
- **De balk onderaan:** hoeveel mensen en hoeveel leveranciers je vraagt, voor hoeveel plekken, met Opslaan als concept en Versturen.

Versturen maakt een uitvraag. Elke zzp'er krijgt een mail met zijn link (D4) en een melding; een leverancier krijgt zijn aanvraag (J12) met een mail en een melding. Het venster sluit en Wat er binnenkwam toont de nieuwe uitvraag.

## 5. Hoe lang een ja geldt

Een ja van een zzp'er houdt zijn shifts voor je vast tot en met de dag van zijn antwoord plus zijn eigen instelling Dagen vasthouden (F5). Zolang staan die shifts bij hem als vastgehouden, ook voor andere bedrijven. In Inplannen staat bij elke ja hoeveel dagen je nog hebt om akkoord te geven. Is de tijd om, dan vervalt de ja: zijn shifts zijn weer vrij, de plek is weer open en verschijnt hier weer bij Open plekken.

Verandert de planner een shift nadat iemand erop antwoordde, en voordat hij akkoord gaf, dan vervalt het antwoord op die shift. De zzp'er krijgt een melding en kan opnieuw antwoorden.

## 6. Plekken bijvragen

Bij een leverancier in Wat er binnenkwam: kies bij Open plekken de plekken die je erbij wilt en dan Plekken bijvragen. De plekken komen in de lopende aanvraag, met een getal per regel zoals bij versturen. De leverancier krijgt een melding en een mail, en zijn aanvraag staat weer op Te beantwoorden. Ten hoogste 100 per regel en 500 plekken per uitvraag samen.

## 7. Wie wat mag

| Handeling | Eigenaar | Planner | Projectleider, eigen project |
|---|---|---|---|
| Een uitvraag aan zzp'ers maken en versturen | ja | ja | ja |
| Leveranciers in de lijst, aantallen, namen, Plekken bijvragen | ja | ja | nee, hij ziet geen leveranciers |
| Herinneren, Sluiten, een concept weggooien | ja | ja | ja, bij een uitvraag die hij maakte |
| Wat er binnenkwam bekijken | ja | ja | ja, zonder voorwaarden en prijzen |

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

## 10. Open punten

Geen. De vraag aan de jurist over het delen van crew staat in ACTIES-PASCAL 8, punt 11.

## Klaar wanneer

Een planner kiest de open plekken van een project, vraagt in een keer zzp'ers en leveranciers, zet per persoon de shifts en per leverancier de aantallen, en ziet wat er binnenkwam. Wie ja zei of wie een leverancier noemde, staat daarna voorlopig op de plek in Inplannen, zodat de planner daar alleen nog akkoord geeft.
