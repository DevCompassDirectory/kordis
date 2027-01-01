# E4.1 Projectdetail, stap Dossiers

| | |
|---|---|
| Route | `/projecten/:id/dossiers`. `/projecten/:id/mensen` opent deze stap ook |
| Voor wie | eigenaar, planner en de projectleider van dit project |
| Fase | M2, als de tab Mensen (2.8). Sinds 25-12 stap 3 van het project, Dossiers (ARCHITECTUUR 3.101), gebouwd in P.9b. Sinds 27-12 stap 4 (tot 31-12 onder de naam Rond maken, O.46), met het overzicht en Planning bevestigen (J3) erbij (P.24, ARCHITECTUUR 3.134). Sinds 01-01 per partij, zoals de proef (O.53a, 3.201), met Klaarzetten, Herinner via de partij en de melding voor de eerste shift (O.53b, 3.202) |
| Flows | KE-3, KE-4, KE-5, KE-6, KE-15, KE-16 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`. De indeling van het project staat in E4.

## 1. Functie

Stap 4 van het project: is het geregeld? Los van de planning: wie op een plek staat, houdt die plek, ook als zijn dossier nog niet af is (3.199). Per partij met wie het bedrijf afspraken heeft een regel met de afspraken, de documenten en de zzp-vastlegging, en de ene knop die aan de beurt is. Sinds 01-01 in de vorm van de proef (O.53a, ARCHITECTUUR 3.201).

Wie komt en op welke shifts, staat in Inplannen (J2). Eigen medewerkers en de mensen van een leverancier hebben hier geen dossier met het bedrijf.

## 2. Hoe je hier komt en waar je heen gaat

Van de stap Dossiers van het project (E4). Van een melding of een mail over een dossier, een handtekening, een document of het buitenland. Na Afronden per persoon (E9) komt de planner hier terug. Van hier naar Afronden (E9), naar het dossier (E8), naar Inplannen en naar Opzet.

## 3. Wat erop staat

1. **De band Los van de planning.** Rond alles af voor de eerste shift op {dag}, met rechts Nog {n} dagen (of Vandaag). Zonder shifts geldt het begin van het project, en na de eerste shift staat er geen telling.
2. **Wat op je wacht**, met rechts ernaast **Hoe het staat** (vanaf 1100 breed; smaller eronder).
   - Wat op je wacht: per dossier dat op jou wacht een regel met de knop. Rond het dossier met {naam} af (Afronden, naar E9) en Leg het dossier met {naam} vast (Vastleggen, naar E8). Niets: Er wacht nu niets op jou. Een projectleider legt niets vast en ziet die regel niet.
   - Hoe het staat: Rond (vastgelegd en door allebei getekend), Bij jou (afronden of vastleggen) en Documenten open, van hoeveel mensen, ook wie meekomt.
3. **Per partij**, met wie jij afspraken hebt, en rechts {n} van {m} rond. Vanaf 980 breed een tabel, smaller een accordeon per partij met de knop in de kop.

| Kolom | Wat erin staat |
|---|---|
| Wie | de naam, eronder zzp'er · {n} shifts, zzp'er met mensen · {n} mensen, nog niet ingepland of afgemeld |
| Afspraken | Vaste afspraak (geldt voor dit project, met iets anders voor dit project, of ook voor wie meekomt) of Afspraak voor dit project |
| Documenten | {getekend} van {totaal}, eronder getekend, niets te tekenen, of wat nog niet getekend is; bij iemand met mensen bij naam wie nog niet tekende |
| Zzp-vastlegging | Jij: afronden (vorige keer op {datum}, of de eerste keer), Afgerond (nog vastleggen), Vastgelegd (wacht op de handtekening van {naam}), Rond (vastgelegd en getekend op {datum}), Bij de planner, of de stand van de klus |
| De knop | Afronden, Vastleggen, Herinneren (wacht op de handtekening; alleen eigenaar en planner) of Dossier |

In de voet: Eigen medewerkers en de mensen van een leverancier hebben hier geen dossier met jou. Ze staan in Inplannen, met Naar Inplannen. Nog niemand: de lege staat met Naar Uitvragen.

4. **Via {naam}**, voor elke partij die mensen meebrengt: de partij zelf en wie meekomt, elk met de documenten ({getekend} van {totaal}, en wat nog niet getekend is). Hun afspraken en hun zzp-vastlegging regelt die partij, niet het bedrijf (?).
5. **Documenten** naast Via (of over de hele breedte): de documenten die iedereen op het project leest of tekent (E4.2), met Naar Opzet. Een document toevoegen doe je in Opzet. Zonder documenten staat de kaart er niet.
6. **Buitenland**, alleen als een rol op het project een ander werkland heeft dan Nederland (E4.3).
7. **Keten**, alleen als iemand op het project mensen meebrengt of werd aangebracht (E4.5). De proef heeft hem niet; hij blijft tot Pascal anders kiest.

`/projecten/:id/documenten`, `/buitenland` en `/keten` openen deze stap bij dat onderdeel (E4 6). `/projecten/:id/inhuren` opent Uitvragen (E6 is weg). Een concept afmaken en Opnieuw uitnodigen na annuleren openen het paneel Persoon inhuren in Inplannen. Inhuren vanuit het netwerk opent Uitvragen met die persoon al gekozen.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Afronden | naar E9. Een rol met open vragen gaat eerst naar die rol, met waarom |
| Vastleggen en Dossier | naar het dossier (E8) |
| Herinneren | een herinnering om te tekenen (`remind-signature`), hooguit een per dag |
| Naar Inplannen, Naar Uitvragen, Naar Opzet | naar die stap |

Annuleren, een bericht en de shifts van iemand staan in Inplannen.

**Klaarzetten** (O.53b, 3.202). Onder de partijen een regel per zzp'er die ja zei en nog op geen plek staat: de naam met zzp'er · nog niet ingepland, een regel over drie kolommen en Klaarzetten. Klaarzetten maakt zijn dossier in concept met de antwoorden van de rol, zonder bericht; daarna staat er Klaargezet. Met open vragen bij de rol staat er Vragen nalopen. Vraagt hij andere voorwaarden, dan zegt de regel dat je daarover beslist in Uitvragen. Op een telefoon een regel in de accordeon. Niet voor een projectleider.

**Herinner {naam}** (O.53b). Bij Via {naam}, als iemand van zijn mensen nog moet tekenen: een melding en een mail naar de partij met de namen, een keer per dag. Een tweede keer die dag zegt dat het morgen weer kan.

**Twee dagen voor de eerste shift** krijgen eigenaar en planner een melding en een mail als er nog iets open is. Dat staat als zin onder Hoe het staat.

## 5. Standen

- **Nog geen dossiers.** De lege staat in Per partij, met Naar Uitvragen.
- **Na Afronden per persoon** (E9). Bovenaan staat dat de uitkomst klaarstaat, met Bekijk en leg vast, en Volgende: naam naar de volgende partij op Jij: afronden.
- **Projectleider.** Bij de planner, zonder knop, geen Herinneren, geen Herinner via de partij en geen regels om klaar te zetten.
- **Afgemeld.** Wie voor al zijn shifts is afgemeld, staat er als afgemeld, zonder knop, en wacht niet meer op jou. Een vastgelegd dossier houdt de knop Dossier.
- **Geannuleerd.** Wie geannuleerd is, staat hier niet meer; zijn dossier blijft te zien bij het dossier (E8), in E7 en in Historie (E4.4).
- **Laden en mislukt** volgens de leeswijzer. Mislukt een onderdeel, dan blijven de andere staan.

## 6. Gegevens

`project_parties(project)` (0141): voor wie de klussen van het project beheert de partijen met een geaccepteerde klus van het bedrijf zelf, met de stand (`booking_step_inputs`), de afspraken, de documenten per persoon (`party_documents`) en wie meekomt (`chain_for_booking`). Geen uitkomst en geen prijs. De stand wordt op een plek afgeleid (`personStep`), zodat het Startpunt, deze stap en de klus van de zzp'er hetzelfde zeggen. De onderdelen Documenten, Buitenland en Keten lezen hun gegevens zoals in hun eigen document.

## 8. Wat verder belangrijk is

- **Geen uitkomst in deze lijst.** Zelfstandig, Aandachtspunten en Twijfel staan alleen in het dossier. Hier staat of het compleet is.
- **Een verstuurde klus wijzigt nooit.** Andere dagen, een andere rol of een andere prijs: annuleren en opnieuw uitnodigen, in Inplannen (J2).
- **De lijst ververst zichzelf** als iemand accepteert of tekent terwijl de planner kijkt. Er komt alleen een signaal dat er iets is veranderd, de inhoud haalt de pagina opnieuw op.
- **Prijzen staan niet in de lijst.** Ze staan bij de klus. Alleen de keten toont ze, met opzet (E4.5 8).
- **Wat op je wacht telt zoals het Startpunt** (E1): dossiers om af te ronden en om vast te leggen, niet wie op een ander wacht.

## 9. Open punten

1. **Meer mensen tegelijk afronden.** Besloten op 25-12 (P.11a, ARCHITECTUUR 3.105): de antwoorden van de rol bevestigt de planner op E9 voor meer mensen van een rol tegelijk, met hun namen en de feiten van hun afspraak op het scherm. Vraag 12 en 13, de uitkomst en het vastleggen blijven per persoon, met na elk dossier de knop Volgende. In deze lijst staat bij wie stap 1 al bevestigd is: Nog vraag 12 en 13. De vraag of dit verantwoord is, gaat naar de jurist (DOSSIER 11.4).

## 10. Wat uit Mensen naar Inhuur ging (25-12)

Tot 25-12 was dit de tab Mensen, met de klus en het dossier in een lijst. Wat over de klus gaat, staat nu in Inplannen (J2), tot 27-12 Inhuur genoemd:

- de standen voor het accepteren: Concept, Uitgenodigd, een voorstel voor het accepteren, en Wacht op naam na een tegenvoorstel van het bedrijf;
- Afgewezen en geannuleerd, met wie zich terugtrok;
- Annuleren, Persoon inhuren en de open plekken per rol;
- de shifts per persoon, eigen medewerkers en crew van een leverancier.

De filters Rol en Alleen wat op mij wacht vervallen: Wat op je wacht staat bovenaan, en de lijst is per rol.

## Klaar wanneer

Een planner met veertien mensen op een project ziet in een blik welke dossiers op hem wachten, rondt ze een voor een af, en ziet bij de rest op wie het wacht, zonder een persoon te openen.
