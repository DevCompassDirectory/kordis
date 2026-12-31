# E4.1 Projectdetail, stap Dossiers

| | |
|---|---|
| Route | `/projecten/:id/dossiers`. `/projecten/:id/mensen` opent deze stap ook |
| Voor wie | eigenaar, planner en de projectleider van dit project |
| Fase | M2, als de tab Mensen (2.8). Sinds 25-12 stap 3 van het project, Dossiers (ARCHITECTUUR 3.101), gebouwd in P.9b. Sinds 27-12 stap 4 (tot 31-12 onder de naam Rond maken, O.46), met het overzicht en Planning bevestigen (J3) erbij (P.24, ARCHITECTUUR 3.134) |
| Flows | KE-3, KE-4, KE-5, KE-6, KE-15, KE-16 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`. De indeling van het project staat in E4.

## 1. Functie

Stap 4 van het project: is het geregeld? Per persoon die de klus accepteerde zijn dossier, met een stand en een knop. Ernaast het overzicht Begroot tegenover gepland, met Planning bevestigen (J3). Daaronder wat er voor iedereen geregeld moet zijn: wie de documenten tekende, het buitenland en de keten.

Hier wordt de belofte van Kordis waar: per persoon een status en een knop. Of iemand komt en op welke shifts, staat in Inplannen (J2).

## 2. Hoe je hier komt en waar je heen gaat

Van de stap Dossiers van het project (E4), en met Naar Dossiers uit het overzicht van Inplannen (J2). Van een melding of een mail over een dossier, een handtekening, een document of het buitenland. Na Afronden per persoon (E9) komt de planner hier terug. Van hier naar Afronden (E9) en naar het dossier (E8).

## 3. Wat erop staat

1. **Wat op je wacht**, alleen als er iets is. Per regel een zin en de knop:

| Regel | Knop |
|---|---|
| Rond het dossier van {name} af | Afronden, naar E9 |
| Leg het dossier van {name} vast | Bekijk en leg vast, naar E8 |

Een projectleider krijgt geen regel om vast te leggen: dat ligt bij een planner, zoals op het Startpunt (E1 5).

2. **Mensen en hun dossier.** Iedereen met een geaccepteerde klus op dit project, gegroepeerd per rol. Bij een rol de naam en hoeveel mensen er staan. Per persoon:

| Onderdeel | Opmerking |
|---|---|
| Naam en onderneming | |
| Certificaten | een teken als een vereist certificaat ontbreekt of verloopt, met welke bij aanwijzen |
| De stand | in woorden, zie hieronder |
| De knop | de ene handeling die aan de beurt is |
| Een menu | Bericht sturen, en Naar Inplannen: zijn shifts en zijn klus |

Iemand met meer rollen staat een keer, onder zijn eerste rol, met de andere rollen erbij genoemd. Onder de lijst staat, als het speelt, een regel: wie nog niet antwoordde, eigen medewerkers en crew van een leverancier staan in Inplannen, met de link.

**Hoe het deel staat (26-12, naar het Startpunt).** Mensen en hun dossier is een kaart. In de kopband rechts de telling in woorden: 1 van de 1 dossiers compleet. De rollen zijn groepen in een lijst in die kaart, met per persoon de stand, de knop en Meer in eigen kolommen rechts. De regel over Inplannen staat in de voet van de kaart. Nog niemand geaccepteerd: de lege staat staat in de kaart, met Naar Inplannen. Zijn er shifts, dan staat het overzicht Begroot tegenover gepland rechts naast de stap, zoals in Inplannen (J2). Documenten is ook een kaart, per document een rij met Openen en Meer rechts, en de regel over een nieuwe versie in de voet. Document toevoegen staat sinds 27-12 in Opzet (E4.2). Buitenland en Keten houden een kop van 15px boven hun kaarten, zoals de delen van Opzet.

De standen en hun knop:

| Stand | Wanneer | Knop |
|---|---|---|
| Wacht op naam | geaccepteerd, maar een vereist certificaat of de intake ontbreekt | Herinner |
| Voorstel van naam | na het accepteren stelt de zzp'er andere afspraken voor. Het voorstel staat in Inplannen, bij Wat op je wacht | Bekijk voorstel |
| Jij: afronden | alles is er, de planner bevestigt de antwoorden. Is stap 1 al bevestigd, dan staat eronder Nog vraag 12 en 13 (P.11a) | Afronden |
| Jij: vastleggen | afgerond, de uitkomst is er | Bekijk en leg vast |
| Wacht op planner | voor de projectleider, in plaats van Jij: vastleggen | geen |
| Wacht op handtekening | vastgelegd, de zzp'er moet tekenen. Staat ook in Wat op je wacht als {naam} moet de opdrachtbevestiging nog tekenen | Herinneren, voor eigenaar en planner |
| Compleet | vastgelegd en door beide getekend | Dossier |

3. **Het overzicht Begroot tegenover gepland**, rechts naast de stap als er shifts zijn: hoeveel van de plekken bezet zijn, verdeeld in geaccepteerd, via leveranciers, gevraagd en open, met Planning bevestigen (J3). Wie nog niet rond is, staat erin als: {count} persoon is nog niet rond, het dossier moet vastgelegd en door allebei getekend zijn; na de laatste handtekening is hij vanzelf bevestigd (3.139). Zie 4. Wie zich voor al zijn shifts afmeldde, staat in de lijst onder een eigen kop Afgemeld, met zijn dossier zoals het is.
4. **Documenten.** De documenten die iedereen op het project leest of tekent, met per document de telling en per persoon de stand (E4.2). Hier alleen wie tekende. Een document toevoegen doe je in Opzet.
5. **Buitenland**, alleen als een rol op het project een ander werkland heeft dan Nederland (E4.3).
6. **Keten**, alleen als iemand op het project mensen meebrengt of werd aangebracht (E4.5).

Elk onderdeel heeft een kop. `/projecten/:id/documenten`, `/buitenland` en `/keten` openen deze stap bij dat onderdeel (E4 6).

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| De knop bij een persoon | naar de pagina van die stap: E9, E8, of het voorstel in Inplannen |
| Herinner | een herinnering per mail. Hooguit een per dag |
| Bericht sturen | een bericht bij deze klus |
| Naar Inplannen | het paneel van deze persoon in Inplannen, met zijn shifts, zijn klus en Annuleren (J2) |
| Planning bevestigen | in het overzicht, na een bevestiging (J3). Eigen medewerkers en crew van een leverancier zijn meteen bevestigd. Een zzp'er pas als zijn dossier is afgerond: een dossier met een uitkomst, een concept met een uitkomst of vastgelegd. Vastleggen en tekenen mogen later. Wie een zzp'er meenam (keten), zodra het dossier van die zzp'er is afgerond. Het venster zegt hoeveel mensen wachten op een afgerond dossier. Daarna zegt de melding hoeveel er nog wachten. Opnieuw bevestigen, later, bevestigt hen ook |
| Meer mensen afronden | op E9, met Ook voor de andere van een rol (P.11a). Hier blijft het per persoon: Afronden, en daarna Volgende |

Annuleren staat hier niet: dat gaat over of iemand komt, en staat in Inplannen. De handelingen van Documenten, Buitenland en Keten staan in hun eigen document.

## 5. Standen

- **Nog geen dossiers.** Een dossier begint als iemand de klus accepteert, of als de planner in Inplannen akkoord geeft op zijn ja uit een uitvraag (J2 4, ontwerp Uitvragen, 27-12). De uitleg, met de link naar Inplannen.
- **Na Afronden per persoon** (E9). Bovenaan staat dat de uitkomst klaarstaat, met Bekijk en leg vast, en Volgende: naam naar de volgende persoon op Jij: afronden. Is zijn stap 1 al bevestigd, dan begint E9 bij stap 2.
- **Projectleider.** Jij: vastleggen heet voor hem Wacht op planner, zonder knop.
- **Geannuleerd.** Wie geannuleerd is, staat hier niet meer. Een vastgelegd dossier is dan ingetrokken en blijft te zien bij het dossier (E8), in het overzicht van dossiers (E7) en in Historie (E4.4). In Inplannen staat hij onder Afgewezen en geannuleerd.
- **Wacht op dossier.** Een zzp'er op een plek wiens dossier nog niet is afgerond, wordt nog niet bevestigd. Op zijn plek staat Wacht op dossier (J2, J3).
- **Laden en mislukt** volgens de leeswijzer. Mislukt een onderdeel, dan blijven de andere staan.

## 6. Gegevens

`project_people` (ARCHITECTUUR 3.69): de geaccepteerde klussen van dit project met `booking_roles`, `project_roles`, de kaart van de persoon, de stand van het dossier en van de verzoeken, en het aantal ontbrekende certificaten. De stand wordt op een plek afgeleid (`personStep`), zodat het Startpunt, deze stap en de klus van de zzp'er hetzelfde zeggen. De onderdelen lezen hun gegevens zoals in E4.2, E4.3 en E4.5.

## 8. Wat verder belangrijk is

- **Geen uitkomst in deze lijst.** Zelfstandig, Aandachtspunten en Twijfel staan alleen in het dossier. Hier staat of het compleet is.
- **Welk certificaat ontbreekt, ziet de planner hier bij iedereen:** iedereen in deze lijst heeft de klus geaccepteerd.
- **Een verstuurde klus wijzigt nooit.** Andere dagen, een andere rol of een andere prijs: annuleren en opnieuw uitnodigen, in Inplannen (J2).
- **De lijst ververst zichzelf** als iemand accepteert of tekent terwijl de planner kijkt. Er komt alleen een signaal dat er iets is veranderd, de inhoud haalt de pagina opnieuw op.
- **Prijzen staan niet in de lijst.** Ze staan bij de klus. Alleen de keten toont ze, met opzet (E4.5 8).
- **Wat op je wacht telt zoals het Startpunt** (E1): dossiers om af te ronden en om vast te leggen.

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
