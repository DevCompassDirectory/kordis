# E4 Projectdetail

| | |
|---|---|
| Route | `/projecten/:id`, opent op de stap waar iets op je wacht (5) |
| Voor wie | eigenaar, planner en de projectleider van dit project |
| Fase | M2. Sinds 25-12 in drie stappen: Opzet, Inhuur en Dossiers (ARCHITECTUUR 3.101), gebouwd in P.9b |
| Flows | KE-3, KE-8, KE-16, PL-1 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

Alles rond een project op een plek, in drie stappen. Elke stap beantwoordt een vraag:

| Stap | De vraag | Wat erin staat | Document |
|---|---|---|---|
| 1 Opzet | Wat heb je nodig? | de rollen, en de dagen met hun shifts | E4.6, J1 |
| 2 Inhuur | Wie komt er? | mensen op de plekken zetten: eigen mensen, netwerk, uitvraag en crew. Per persoon of hij komt, op welke shifts | J2 |
| 3 Dossiers | Is het geregeld? | per persoon die de klus accepteerde zijn dossier, en wat er voor iedereen geregeld moet zijn: de documenten, het buitenland en de keten | E4.1 |

De planner ziet altijd in welke stap hij is, waar die stap voor is, en wat er in elke stap op hem wacht. Wat bij elkaar hoort, staat bij elkaar. Wat niet bij elkaar hoort, staat niet op dezelfde plek.

## 2. Hoe je hier komt en waar je heen gaat

Van Projecten (E2), het Startpunt (E1), een melding of een mail. Na Project aanmaken (E3) op Opzet. Elke stap en elke tab heeft een eigen adres (6), zodat een melding of een mail op de goede plek uitkomt.

## 3. Wat erop staat

1. **De kop.** De naam, en een regel met de feiten: de periode, de plaats met het werkland als dat niet Nederland is, de eigen referentie en de eindklant als die er zijn, en de projectleider. Daaronder de projectleider op locatie als die is ingevuld: Op locatie, met de naam, de telefoon en het e-mailadres (ARCHITECTUUR 3.98). Rechts het menu Meer (4). De kop telt niets en heeft geen eigen primaire actie.
2. **De drie stappen**, als drie tegels naast elkaar onder de kop. Dit is de navigatie van het project. Per tegel:

| Onderdeel | Opmerking |
|---|---|
| Het nummer | 1, 2 of 3 |
| De naam | Opzet, Inhuur, Dossiers |
| De vraag | Wat heb je nodig? Wie komt er? Is het geregeld? |
| De stand | in woorden, de telling van die stap (7) |
| Een getal | als er in die stap iets op je wacht: 2 wachten op jou. Leeg als er niets is |

De gekozen stap heeft een rand. Een tegel heeft nooit de kleur van een uitkomst.

3. **De tabs naast de stappen**, klein en rustig, onder de tegels: Chat (J4, met het aantal ongelezen) en Historie (E4.4, alleen voor eigenaar en planner). Hier komen ook de tabs van een module: Uren, Materiaal, Verblijf, Accreditatie, Tickets, Paklijst. Zo blijven de drie stappen het werk, en staat al het andere ernaast.
4. **De inhoud van de gekozen stap of tab.** Elke stap begint met Wat op je wacht, als daar iets is. Daaronder de inhoud, in het document van die stap.

## 4. Wat je er kunt doen

**De primaire actie hoort bij de gekozen stap.** De schil zet hem rechtsboven, op een telefoon onderaan (COMPONENTS 5.2). Op Chat en Historie is er geen.

| Stap | Primaire actie |
|---|---|
| Opzet | Rol toevoegen, zolang er geen rollen zijn. Zijn er rollen en shifts: Volgende: inhuur. Daartussen geen: elke dag heeft zijn eigen Shift toevoegen (J1) |
| Inhuur | Iemand inplannen, zolang er een plek open is. Alles bezet en niet bevestigd: Planning bevestigen. Zonder shifts: Persoon inhuren zonder shifts (J2) |
| Dossiers | geen. Elke persoon heeft zijn eigen knop (E4.1) |

**Het menu Meer**, voor het hele project:

| Handeling | Wat er gebeurt |
|---|---|
| Bewerken | naar E5 |
| Dupliceren | naar E3 met de velden van dit project (PL-12, stap P.18) |
| Agenda koppelen | het adres van de agenda van dit project (H6) |
| Exporteer alle dossiers | eerst een venster met `project.export.note`, dan een bundel per vastgelegd dossier, in een bestand, via `export-dossier`. Alleen eigenaar en planner. Nog niets vastgelegd: `project.export.empty` (ARCHITECTUUR 3.78) |
| Archiveren | na een bevestiging. Het project gaat naar het archief en blijft leesbaar. Kan niet zolang er een klus loopt of op een antwoord wacht |
| Uit het archief halen | bij een gearchiveerd project |

Iemand inhuren gebeurt op een plek: in Inhuur (J2). Ook zonder shifts.

## 5. Standen

- **Welke stap opent.** `/projecten/:id` opent, in deze volgorde:
  1. Opzet, zolang er geen rollen zijn, of wel rollen maar geen shifts en geen klussen.
  2. Inhuur, als daar iets op je wacht.
  3. Dossiers, als daar iets op je wacht.
  4. Anders Inhuur.
- **Nieuw project.** Opent op Opzet, met de uitleg van de eerste stap (E4.6 5).
- **Projectleider van een ander project.** De pagina bestaat voor hem niet (I1).
- **Gearchiveerd.** Een regel bovenaan. Alles leesbaar, geen knoppen die iets maken.
- **Na opzeggen.** Alles leesbaar, exporteren kan. Wat iets maakt, is uitgeschakeld met de uitleg (H4).
- **Laden, mislukt en niet gevonden** volgens de leeswijzer. Laadt een stap niet, dan blijven de kop en de andere tegels staan.

## 6. Adressen

Elke stap en elke tab heeft een eigen adres. Adressen die er al waren, blijven werken: een mail of een melding kan ernaar linken.

| Adres | Opent |
|---|---|
| `/projecten/:id` | de stap uit 5 |
| `/projecten/:id/rollen` | Opzet |
| `/projecten/:id/dagen` | Opzet, bij Dagen en shifts |
| `/projecten/:id/team` | Inhuur |
| `/projecten/:id/dossiers` | Dossiers. Nieuw |
| `/projecten/:id/mensen` | Dossiers. Was de tab Mensen |
| `/projecten/:id/documenten` | Dossiers, bij Documenten |
| `/projecten/:id/buitenland` | Dossiers, bij Buitenland. Speelt er niets in het buitenland, dan Dossiers |
| `/projecten/:id/keten` | Dossiers, bij Keten. Is er geen keten, dan Dossiers |
| `/projecten/:id/historie` | Historie |
| `/projecten/:id/chat` | Chat, met stap P.14 |

De rol (E11), Rol toevoegen en Persoon inhuren (E6) blijven eigen pagina's onder het project, met hun adressen.

## 7. De telling van elke stap

Elke telling staat op een plek: bij de stap waar hij hoort, in de tegel en bovenaan die stap. Zo lijken twee tellingen nooit op elkaar.

| Stap | Wat hij telt | Voorbeeld |
|---|---|---|
| Opzet | wat er nodig is: rollen, dagen en shifts | 3 rollen, 4 dagen met 9 shifts. Of: Nog geen rollen, of: 3 rollen, nog geen shifts |
| Inhuur | plekken, met de standen van een plek (J2 3) | 30 van de 42 plekken bezet. Na bevestigen ook: Planning bevestigd op 12-03. Zonder shifts: 2 mensen ingehuurd, of: Nog niemand ingehuurd |
| Dossiers | dossiers van wie de klus accepteerde | 10 van de 14 dossiers compleet. Of: Nog geen dossiers |

**Het getal bij een tegel** telt wat jij moet doen in die stap: in Inhuur de regels van Wat op je wacht (J2 3), in Dossiers de dossiers om af te ronden en vast te leggen (E4.1 3). Een regel met Herinner telt niet mee: die wacht op een ander. Bij Opzet staat geen getal. Dit telt zoals de groep Wacht op jou op het Startpunt (E1).

## 8. Wat verder belangrijk is

- **De telling is nooit een oordeel.** In woorden, zonder kleur, ook bij een stap waar alles klaar is. Groen en oranje staan alleen bij de uitkomst van een dossier, en die staat niet op deze pagina.
- **Een stap is geen slot.** De planner kan elke stap altijd openen. Een dossier begint als de eerste persoon accepteert, ook als de planning nog niet rond is.
- **Een module voegt een tab toe naast Chat en Historie**, geen vierde stap. Wordt het werk van een module een eigen stap, dan besluiten we dat bij die module.
- **Eigen medewerkers en crew van een leverancier staan alleen in Inhuur.** Met hen heeft het bedrijf geen dossier (J6, J12 9).
- **Op een telefoon** staan de drie stappen als een rij van drie, met het nummer, de naam en het getal. De vraag en de stand staan bovenaan de gekozen stap. Chat en Historie staan eronder als links.

## Klaar wanneer

Een planner opent een project en ziet in een blik in welke stap hij is, wat er in elke stap op hem wacht en wat de volgende stap is, zonder dat twee tellingen op elkaar lijken.
