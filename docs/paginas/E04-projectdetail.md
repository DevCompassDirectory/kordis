# E4 Projectdetail

| | |
|---|---|
| Route | `/projecten/:id`, opent op de stap waar iets op je wacht (5) |
| Voor wie | eigenaar, planner en de projectleider van dit project |
| Fase | M2. Sinds 25-12 in stappen (ARCHITECTUUR 3.101), gebouwd in P.9b. Sinds 27-12 in vier stappen: Opzet, Uitvragen, Inplannen en Dossiers (P.24, ARCHITECTUUR 3.134) |
| Flows | KE-3, KE-8, KE-16, PL-1 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

Alles rond een project op een plek, in vier stappen. Elke stap beantwoordt een vraag:

| Stap | De vraag | Wat erin staat | Document |
|---|---|---|---|
| 1 Opzet | Wat heb je nodig? | de rollen, de dagen met hun shifts, en de documenten voor iedereen: hier voeg je een document toe | E4.6, J1, E4.2 |
| 2 Uitvragen | Wie kan er? | de open plekken uitvragen: een uitvraag aan je hele netwerk in een keer, zzp'ers en leveranciers. Wat terugkomt, wacht hier: antwoorden, een concept, namen van een leverancier. Sinds 27-12 (ontwerp Uitvragen, ARCHITECTUUR 3.135) | J16, J11 |
| 3 Inplannen | Wie komt er? | mensen op de plekken zetten: eigen mensen en je netwerk. Wie in Uitvragen ja zei, staat voorlopig op de plek; je geeft akkoord per plek of voor een keuze. Per persoon of hij komt, op welke shifts | J2 |
| 4 Dossiers | Is het geregeld? | per persoon die de klus accepteerde zijn dossier, het overzicht Begroot tegenover gepland met Planning bevestigen (J3), en wat er voor iedereen geregeld moet zijn: wie de documenten tekende, het buitenland en de keten | E4.1 |

De planner ziet altijd in welke stap hij is, waar die stap voor is, en wat er in elke stap op hem wacht. Wat bij elkaar hoort, staat bij elkaar. Wat niet bij elkaar hoort, staat niet op dezelfde plek.

## 2. Hoe je hier komt en waar je heen gaat

Van Projecten (E2), het Startpunt (E1), een melding of een mail. Na Project aanmaken (E3) op Opzet. Elke stap en elke tab heeft een eigen adres (6), zodat een melding of een mail op de goede plek uitkomt.

## 3. Wat erop staat

1. **De kop.** Het tegeltje (op een telefoon boven de naam), de naam, en een regel met de feiten: de periode, kort geschreven zoals vr 15 tot zo 17 jan 2027, de plaats met het werkland als dat niet Nederland is, de eigen referentie en de eindklant als die er zijn, en de projectleider. Daaronder de projectleider op locatie als die is ingevuld: Op locatie, met de naam, de telefoon en het e-mailadres (ARCHITECTUUR 3.98). Rechts het menu Meer (4). De kop telt niets en heeft geen eigen primaire actie.
2. **De vier stappen**, als de eerste tabs onder de kop: Opzet, Uitvragen, Inplannen en Dossiers (ARCHITECTUUR 3.116, 3.134). Dit is de navigatie van het project. De gekozen tab is een wit vlak met een rand en een paarse streep, zoals in de proef (O.46). Een klein paars getal staat bij Inplannen (de open plekken), Dossiers (wat op jou wacht) en Chat (ongelezen), met voor een schermlezer wat het telt. Een tab heeft nooit de kleur van een uitkomst.

3. **De tabs naast de stappen**, na een dun streepje: Chat (J4, met het aantal ongelezen) en Historie (E4.4, alleen voor eigenaar en planner). Hier komen ook de tabs van een module: Uren, Materiaal, Verblijf. Op een telefoon dezelfde rij tabs.
4. **De inhoud van de gekozen stap of tab.** Elke stap begint met Wat op je wacht, als daar iets is. Daaronder de inhoud, in het document van die stap.

## 4. Wat je er kunt doen

**De primaire actie hoort bij de gekozen stap.** De schil zet hem rechtsboven, op een telefoon onderaan (COMPONENTS 5.2). Op Chat en Historie is er geen.

| Stap | Primaire actie |
|---|---|
| Opzet | Rol toevoegen, zolang er geen rollen zijn. Zijn er rollen en shifts: Volgende: uitvragen. Daartussen geen: elke dag heeft zijn eigen Shift toevoegen (J1) |
| Uitvragen | geen. Uitvragen staat bij de open plekken die je kiest, Naar Inplannen onderaan (J16) |
| Inplannen | zonder shifts: Persoon inhuren zonder shifts. Met shifts geen: Iemand inplannen staat bij de plekken die je kiest, Naar Dossiers in het overzicht (J2) |
| Dossiers | geen. Elke persoon heeft zijn eigen knop, Planning bevestigen staat in het overzicht (E4.1, J3) |

**Het menu Meer**, voor het hele project:

| Handeling | Wat er gebeurt |
|---|---|
| Bewerken | naar E5 |
| Dupliceren | naar E3 met de velden van dit project (PL-12, stap P.18) |
| Agenda koppelen | het adres van de agenda van dit project (H6) |
| Exporteer alle dossiers | eerst een venster met `project.export.note`, dan een bundel per vastgelegd dossier, in een bestand, via `export-dossier`. Alleen eigenaar en planner. Nog niets vastgelegd: `project.export.empty` (ARCHITECTUUR 3.78) |
| Archiveren | na een bevestiging. Het project gaat naar het archief en blijft leesbaar. Kan niet zolang er een klus loopt of op een antwoord wacht |
| Project verwijderen | alleen voor de pilot, zolang de instelling aan staat (ARCHITECTUUR 3.141). Eigenaar en planner. Het venster zegt wat er weggaat en dat de zzp'ers hun dossier en handtekening ook kwijt zijn; je typt de naam van het project. Alles gaat weg, er gaat geen mail uit |
| Uit het archief halen | bij een gearchiveerd project |

Iemand inhuren gebeurt op een plek: in Inplannen (J2). Ook zonder shifts. Uitvragen gebeurt in Uitvragen (J16).

## 5. Standen

- **Welke stap opent.** `/projecten/:id` opent, in deze volgorde:
  1. Opzet, zolang er geen rollen zijn, of wel rollen maar geen shifts en geen klussen.
  2. Uitvragen, als er shifts zijn, nog geen klussen, en nog niemand op een plek staat of gevraagd is.
  3. Inplannen, als daar iets op je wacht.
  4. Dossiers, als daar iets op je wacht.
  5. Anders Inplannen.
- **Nieuw project.** Opent op Opzet, met de uitleg van de eerste stap (E4.6 5).
- **Projectleider van een ander project.** De pagina bestaat voor hem niet (I1).
- **Gearchiveerd.** Een regel bovenaan. Alles leesbaar, geen knoppen die iets maken.
- **Na opzeggen.** Alles leesbaar, exporteren kan. Wat iets maakt, is uitgeschakeld met de uitleg (H4).
- **Laden, mislukt en niet gevonden** volgens de leeswijzer. Laadt een stap niet, dan blijven de kop en de tabs staan.

## 6. Adressen

Elke stap en elke tab heeft een eigen adres. Adressen die er al waren, blijven werken: een mail of een melding kan ernaar linken.

| Adres | Opent |
|---|---|
| `/projecten/:id` | de stap uit 5 |
| `/projecten/:id/rollen` | Opzet |
| `/projecten/:id/dagen` | Opzet, bij Dagen en shifts |
| `/projecten/:id/uitvragen` | Uitvragen (J16). Nieuw op 27-12 (P.24). `?uitvraag=<id>` opent die uitvraag bij Wat er binnenkwam. `/uitvragen/nieuw` en `/uitvragen/:id` komen hier uit (J16) |
| `/projecten/:id/team` | Inplannen. Het oude adres `/projecten/:id/team?uitvraag=...` gaat naar `/projecten/:id/uitvragen` met dezelfde vraag, zodat een link in een verstuurde mail blijft werken |
| `/projecten/:id/dossiers` | Dossiers |
| `/projecten/:id/mensen` | Dossiers. Was de tab Mensen |
| `/projecten/:id/documenten` | Dossiers, bij Documenten |
| `/projecten/:id/buitenland` | Dossiers, bij Buitenland. Speelt er niets in het buitenland, dan Dossiers |
| `/projecten/:id/keten` | Dossiers, bij Keten. Is er geen keten, dan Dossiers |
| `/projecten/:id/historie` | Historie |
| `/projecten/:id/chat` | Chat, met stap P.14 |

De rol (E11), Rol toevoegen en Persoon inhuren (E6) blijven eigen pagina's onder het project, met hun adressen.

## 7. De telling van elke stap

Elke telling staat op een plek: bovenaan de stap waar hij hoort. Zo lijken twee tellingen nooit op elkaar.

| Stap | Wat hij telt | Voorbeeld |
|---|---|---|
| Opzet | wat er nodig is: rollen, dagen en shifts | 3 rollen, 4 dagen met 9 shifts. Of: Nog geen rollen, of: 3 rollen, nog geen shifts |
| Uitvragen | geen eigen telling bovenaan. Per dag staat bij Open plekken hoeveel er open is (J16) | 3 open |
| Inplannen | plekken, met de standen van een plek (J2 3) | 30 van de 42 plekken bezet. Na bevestigen ook: Planning bevestigd op 12-03. Zonder shifts: 2 mensen ingehuurd, of: Nog niemand ingehuurd |
| Dossiers | dossiers van wie de klus accepteerde | 10 van de 14 dossiers compleet. Of: Nog geen dossiers |

**Een getal bij een tab** (O.46, ARCHITECTUUR 3.180, zoals in de proef): Inplannen telt de open plekken, hetzelfde getal als Open in het overzicht van die stap. Dossiers telt wat op jou wacht, Chat de ongelezen berichten. Bij nul staat er niets, en een gearchiveerd project telt alleen Chat. Op Projecten (E2) blijft Wat aandacht vraagt.

## 8. Wat verder belangrijk is

- **De telling is nooit een oordeel.** In woorden, zonder kleur, ook bij een stap waar alles klaar is. Groen en oranje staan alleen bij de uitkomst van een dossier, en die staat niet op deze pagina.
- **Een stap is geen slot.** De planner kan elke stap altijd openen. Een dossier begint als de eerste persoon accepteert, ook als de planning nog niet rond is.
- **Een module voegt een tab toe naast Chat en Historie**, geen vijfde stap. Wordt het werk van een module een eigen stap, dan besluiten we dat bij die module.
- **Eigen medewerkers en crew van een leverancier staan in Inplannen, niet bij de dossiers.** Met hen heeft het bedrijf geen dossier (J6, J12 9). Planning bevestigen in Dossiers bevestigt hen meteen (J3).
- **Op een telefoon** staan de vier stappen als een rij van vier, met het nummer, de naam en het getal. De vraag en de stand staan bovenaan de gekozen stap. Chat en Historie staan eronder als links.

## De stand (O.42, 31-12)

In de projectkop staat de stand met een ?. Eigenaar en planner zetten een optie om met Opdrachtgever heeft bevestigd, in Opzet en in Dossiers. In Dossiers staat die knop op de plek van Planning bevestigen; een projectleider leest daar wie het omzet.

## Klaar wanneer

Een planner opent een project en ziet in een blik in welke stap hij is, wat er in elke stap op hem wacht en wat de volgende stap is, zonder dat twee tellingen op elkaar lijken.
