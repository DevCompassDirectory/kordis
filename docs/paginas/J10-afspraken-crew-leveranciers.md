# J10 Netwerk, tab Afspraken met crew-leveranciers

| | |
|---|---|
| Route | `/netwerk/afspraken` |
| Voor wie | eigenaar en planner van wie inhuurt: een bedrijf, of een zzp'er die zelf inhuurt. Met Crew leveren aan (H4) ook de kant van de leverancier |
| Fase | MP, Planning in de kern. Nieuw |
| Flows | PL-9, PL-2, PL-1 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`. De tabs van Netwerk staan in E10.

## 1. Functie

De crew-leveranciers waar het bedrijf mee werkt, en met elk de vaste afspraak: een prijs per rol, voor een periode. Het bedrijf vult in wat er is besproken, de leverancier bevestigt of doet een tegenvoorstel. Bij een volgende uitvraag in het project (J16) staat de afgesproken prijs er al.

Wie zelf crew levert, ziet hier ook de andere kant: de bedrijven die bij hem aanvragen, met de afspraak die hij met elk heeft. Per opdrachtgever zet hij hier ook aan of zijn crew zichtbaar is voor dat bedrijf (Mijn crew zichtbaar, sinds 27-12).

De vaste afspraak met een zzp'er is iets anders. Die staat bij de persoon (E12, KE-22) en blijft zoals hij is.

## 2. Hoe je hier komt en waar je heen gaat

Een tab van Netwerk (E10). Van een melding: een leverancier accepteerde, er ligt een voorstel, een afspraak is bevestigd of loopt af. Van Uitvragen in het project (J16), als er nog geen leverancier is. De leverancier komt hier ook vanuit Aanvragen (J11). Crew vragen zelf gebeurt in Uitvragen, de tweede stap van het project (J16).

## 3. Wat erop staat

1. **De tabs van Netwerk** (E10).
2. **Met Crew leveren aan: twee tabs** boven de lijst, Mijn leveranciers en Mijn opdrachtgevers. Zonder Crew leveren alleen de eerste, zonder tab.
3. **Kop** met de knop Leverancier toevoegen. Bij Mijn opdrachtgevers is er geen knop.
4. **De lijst**, op naam. Per leverancier, of bij Mijn opdrachtgevers per bedrijf:

| Onderdeel | Opmerking |
|---|---|
| Naam en plaats | uit de kaart (`org_cards`) |
| De relatie | uitgenodigd of actief. Beeindigd staat onder Eerder, ingeklapt met het aantal |
| De afspraak | geen, in gesprek (met bij wie het voorstel ligt), bevestigd met de dag waarop hij ingaat, bevestigd tot en met een datum, loopt af (de laatste 30 dagen, met de laatste dag), verlopen, beeindigd op een datum. Zoals `crewAgreements.state.*` en `crew_agreement_word` |
| Rollen | hoeveel rollen een prijs hebben |
| Laatste aanvraag | wanneer |

5. **Een afspraak openen** toont een paneel:
   - de periode, van en tot;
   - per rol: de naam van de rol van het bedrijf, de vereiste certificaten van die rol, de prijs zonder btw, per uur of per dag, en bij een dagprijs de uren;
   - de toeslagen voor avond, nacht, weekend en feestdag, als die zijn afgesproken;
   - een opmerking, als die er is;
   - wie wat voorstelde en wanneer, met wat er anders is dan het vorige voorstel;
   - eerdere afspraken met deze leverancier, onder een kop.

6. **Mijn crew zichtbaar**, alleen bij Mijn opdrachtgevers, in de open regel van een opdrachtgever (zie Uitvragen, hieronder). Een schakelaar per opdrachtgever, standaard uit.

**Opmaak (26-12).** De lijst is een accordeon (ARCHITECTUUR 3.102). Dicht: de naam, de plaats, en rechts de afspraak (of sinds wanneer uitgenodigd). Open: hoeveel rollen een prijs hebben en de laatste aanvraag, en de knoppen; De relatie beeindigen staat apart rechts. Wat dicht al staat, staat open niet nog eens. De twee tabs Mijn leveranciers en Mijn opdrachtgevers zijn een gesegmenteerde keuze, onder de tabs van Netwerk. Het paneel van een afspraak komt van rechts over de lijst (een SidePanel), met de knoppen in de voet: Afwijzen of Afspraak beeindigen links, Tegenvoorstel doen, Bevestigen of Vervangen rechts; op een telefoon onder elkaar over de hele breedte, met wat doorgaat bovenaan en wat eindigt onderaan. In de volgorde van de pagina komt wat eindigt als laatste, zodat de focus bij openen er nooit op staat. Het paneel opent een keer, op zijn eigen breedte: tijdens het laden en als het niet lukt is het hetzelfde paneel, alleen de inhoud en de voet wisselen. Een lege lijst staat in een kaart, zonder tweede knop Leverancier toevoegen. De kop Afspraken met crew-leveranciers staat er niet nog eens onder de tab.

**Opmaak, ronde twee (26-12).** In het paneel zijn Prijs per rol, Toeslagen, Opmerking en Wat er anders is koppen van 14 pixels, net als Wie wat voorstelde. Afspraak invullen staat in de open rij als gewone knop (secondary): de pagina heeft een primaire knop, Leverancier toevoegen. In het formulier van een afspraak staan de velden op een raster van twee gelijke kolommen: Gaat in op en Geldt tot en met naast elkaar, per rol eerst per uur of per dag als korte keuze naast elkaar, dan het bedrag en bij een dag de uren ernaast. Bij een toeslag staat de soort links en het percentage of het bedrag rechts. Het venster Afspraak beeindigen zet de datum op een halve breedte.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Leverancier toevoegen | de naam van het bedrijf en een e-mailadres. Hoort het adres bij een onderneming met Crew leveren aan, dan krijgt die een melding en accepteert hij bij Mijn opdrachtgevers. Anders gaat er na de pilot een mail met de uitnodiging om een account te maken en Crew leveren aan te zetten. Tijdens de pilot gaat er geen mail en zegt de pagina `add.noSupplier` (5, Tijdens de pilot) |
| Een afspraak invullen zoals besproken | de primaire actie zodra de relatie actief is. De periode, per rol een prijs, en de toeslagen. De rollen komen uit Onze rollen (H8). De velden zijn leeg. Versturen: de leverancier krijgt een melding |
| Bevestigen | door de leverancier, of door het bedrijf na een tegenvoorstel. De afspraak geldt vanaf de eerste dag van de periode. Beide kanten krijgen een melding |
| Tegenvoorstel | door de leverancier, en daarna door beide kanten. Dezelfde velden, met wat er anders is. De ander bevestigt, doet weer een voorstel of wijst af |
| Afwijzen | het voorstel vervalt. De relatie blijft |
| Een afspraak vervangen | een nieuwe met een datum van ingang. De huidige staat ernaast; de velden zijn leeg. Bevestigd: de oude eindigt de dag voor de ingang |
| Een afspraak beeindigen | vanaf een datum. Geldt voor aanvragen die daarna worden verstuurd |
| Een opdrachtgever accepteren | door de leverancier, bij Mijn opdrachtgevers. Daarna kan het bedrijf bij hem aanvragen |
| Dit is niet voor ons | door de leverancier, bij Mijn opdrachtgevers, bij een uitnodiging die nog openstaat. De relatie is beeindigd, aan de kant van de leverancier. Het bedrijf krijgt geen melding; bij hem staat de relatie onder Eerder |
| De relatie beeindigen | van beide kanten, na een bevestiging. Aanvragen die al lopen, blijven staan. Een nieuwe aanvraag kan niet meer. Wat er was, blijft leesbaar |
| Herinner, Intrekken | bij een uitnodiging die nog openstaat |
| Mijn crew zichtbaar aan of uit | door de leverancier, bij Mijn opdrachtgevers, per opdrachtgever. Werkt meteen, voor de volgende keer dat het bedrijf uitvraagt. Het bedrijf krijgt geen melding. Zie Uitvragen, hieronder |

### Uitvragen: Mijn crew zichtbaar (27-12, U.1, ARCHITECTUUR 3.135)

Sinds het ontwerp Uitvragen vraagt een bedrijf zijn hele netwerk in een keer, ook wie crew levert (J16 4.2). Wat het bedrijf daarbij van de crew van een leverancier ziet, zet de leverancier hier per opdrachtgever.

| Stand | Wat het bedrijf ziet in Uitvragen (J16) |
|---|---|
| Uit, de standaard | per rol en per dag hoeveel van je crew beschikbaar is. Geen namen |
| Aan | ook de namen van je crew met per shift of ze kunnen, en het bedrijf kan iemand als voorkeur aanwijzen. Jij bevestigt een voorkeur of zet er een ander op (J12) |

- **Een zzp'er in je crew** staat er alleen met zijn naam als hij zelf instemde met delen (J13). Anders telt hij alleen mee in het aantal, ook met de schakelaar aan.
- **Iemand bij je in dienst** volgt deze schakelaar.
- **Nooit contactgegevens.** Geen telefoonnummer, geen e-mailadres, geen paspoort, en bij een botsing nooit waarom.
- **Bij de schakelaar staat** hoeveel zzp'ers in je crew instemden, van hoeveel, zodat je weet wat het bedrijf ziet.
- **Uitzetten** werkt voor de volgende uitvraag. Een voorkeur in een uitvraag die al liep, blijft staan; jij beslist nog steeds wie je levert.
- De schakelaar hoort bij de relatie, niet bij een afspraak: hij staat er ook als er nog geen afspraak is, en blijft bij het vervangen van een afspraak.

## 5. Standen

- **Leeg.** De uitleg: hier staan de bedrijven die crew aan je leveren, met wat je per rol afspreekt. Met de knop.
- **Uitgenodigd.** Naam en e-mailadres, met Herinner en Intrekken.
- **Actief, nog geen afspraak.** Crew aanvragen kan al; in Uitvragen staat dan geen prijs. De pagina wijst op Een afspraak invullen.
- **In gesprek.** Bij wie het voorstel ligt, en sinds wanneer.
- **Loopt af.** 30 dagen voor de laatste dag een regel bij de afspraak, en een melding en een mail aan beide kanten. Niet als een bevestigde nieuwe afspraak de dag erna ingaat.
- **Verlopen.** Aanvragen kan, zonder prijs, tot er een nieuwe afspraak is.
- **Een rol zonder prijs.** In Uitvragen staat bij die rol geen prijs.
- **Een rol die het bedrijf uit Onze rollen haalt** blijft in de afspraak staan tot die eindigt.
- **Na opzeggen.** Alles leesbaar. Geen nieuwe leverancier en geen nieuwe afspraak; de knoppen zeggen waarom en wijzen naar H4.
- **Crew leveren uit** (H4). De schakelaar Mijn crew zichtbaar staat uit en kan niet aan; de crew is dan voor geen enkel bedrijf zichtbaar.
- **De relatie is beeindigd.** De crew is niet meer zichtbaar voor dat bedrijf.
- **Mijn crew zichtbaar, maar de crew is leeg.** De schakelaar kan aan; de regel zegt dat het bedrijf pas iets ziet als er mensen in je crew staan.
- **Tijdens de pilot.** Een leverancier toevoegen kan alleen als hij al met Kordis werkt en Crew leveren aan heeft, zoals een zzp'er tijdens de pilot alleen een bedrijf uitnodigt dat al met Kordis werkt (KE-22). De pagina zegt dat voor je een adres invult.
- **Laden, mislukt** volgens de leeswijzer. Bij mislukt blijft wat je invulde staan.

## 6. Gegevens

Bestaand: `work_roles` met hun vereiste certificaten, `org_cards`, `organizations.can_supply_crew`.

Nieuw in stap P.4, de namen zijn een voorstel:

- `supplier_connections`: de relatie tussen wie inhuurt en een crew-leverancier, met `hiring_org_id`, `supplier_org_id`, het e-mailadres zolang hij niet accepteerde, en een stand als `connection_state`. Een eigen tabel, omdat de werkende kant in `connections` altijd een zzp'er is (DATABASE 5.8).
- `crew_agreements`: de afspraak, met de relatie, de stand, `valid_from`, `valid_until`, `supersedes_id`, een opmerking en wanneer hij is bevestigd of beeindigd.
- `crew_agreement_rates`: per afspraak en per `work_roles` een prijs in centen, de eenheid (`hour` of `day`) en bij een dag de uren.
- De toeslagen op `crew_agreements`, zoals in `terms_sets` (DATABASE 6.1): per soort (avond, nacht, weekend, feestdag) een percentage of een vast bedrag per uur of per dag, of niets. Ze gelden voor alle rollen van de afspraak.
- `crew_agreement_proposals`: het spoor van wie wat voorstelde, onwijzigbaar.

Functies: elke schrijfactie is een edge function met een sessie, die de functie in de database aanroept met `p_actor` (alleen voor de service role, migratie 0071) en daarna mailt: `invite-crew-supplier` (`create_supplier_invite`), `remind-crew-supplier` (`remind_supplier_invite`, 0083), `accept-crew-supplier` (`accept_supplier_connection`), `end-crew-supplier` (`end_supplier_connection`, voor Intrekken, Dit is niet voor ons en De relatie beeindigen), `propose-crew-agreement` (`propose_crew_agreement`, ook voor een tegenvoorstel en het vervangen), `respond-to-crew-agreement` (`respond_to_crew_agreement`) en `end-crew-agreement` (`end_crew_agreement`). De pagina leest met `supplier_overview` en `crew_agreement_detail`. Crew aanvragen leest de prijs met `crew_agreement_price` voor de rol en de dag. Crew leveren aan en uit gaat met `set_crew_supply` (H4). Mijn crew zichtbaar is `supplier_connections.crew_visible` (standaard `false`), gezet met `set-crew-visible` (U.3). Het bedrijf leest de crew alleen via `crew_for_client` (U.2): per rol en dag een aantal, en namen met hun beschikbaarheid alleen als `crew_visible` aan staat en, bij een zzp'er, `crew_members.share_with_clients`. Nooit contactgegevens. Elke overgang loopt via een van deze functies, nooit via een losse update. De keuzes staan in ARCHITECTUUR 3.107.

## 7. Wie wat mag

Eigenaar en planner, aan beide kanten (E00). Een projectleider en een medewerker zien deze tab niet.

Het bedrijf ziet van de leverancier de kaart en de afspraak die het zelf met hem heeft, en van zijn crew wat Mijn crew zichtbaar toelaat: een aantal per rol en dag, of met de schakelaar aan ook de namen en hun beschikbaarheid. Nooit zijn afspraken met anderen, contactgegevens van zijn crew, of wat hij zijn crewleden betaalt. De schakelaar zetten eigenaar en planner van de leverancier. De leverancier ziet van het bedrijf de kaart, de afspraak, en de rollen in de afspraak met hun vereiste certificaten.

## 8. Wat verder belangrijk is

- **Kordis stelt geen prijs voor.** De velden zijn leeg, ook bij een nieuwe afspraak na een oude. Geen gemiddelde, geen prijs van een andere leverancier.
- **Wat het bedrijf invult, is wat er is besproken.** Het is geen aanbod. De pagina zegt dat bij het formulier, zoals E12.
- **Bevestigen is genoeg.** Er is geen document en geen handtekening: de leverancier is een bedrijf en deze afspraak is geen dossier. Wie bevestigde en wanneer, staat in de audit.
- **Een bevestigde afspraak verandert nooit.** Een wijziging is een nieuwe afspraak met een datum van ingang.
- **Een aanvraag houdt zijn prijs.** De prijs die gold op het moment van versturen, gaat mee in de aanvraag (J12). Een latere afspraak verandert hem niet.
- **Het dossier hoort bij de zzp'er.** Zet de leverancier een zzp'er in, dan maakt hij voor hem een klus met dossier (J12). Deze afspraak staat daar niet in.
- **Een melding over een afspraak noemt geen prijs.** Alleen wie, en dat er iets ligt.
- **De crew zichtbaar zetten is een keuze van de leverancier.** Kordis zet hem nooit vanzelf aan, ook niet na een afspraak, en vraagt de leverancier er niet om.

## 9. Open punten

1. **Toeslagen.** Besloten door Pascal op 24-12: een afspraak met een leverancier heeft toeslagen voor avond, nacht, weekend en feestdag. Per toeslag een percentage of een vast bedrag per uur of per dag, zoals bij de afspraken met een zzp'er, en voor alle rollen van de afspraak. De velden zijn leeg; Kordis stelt geen toeslag voor.

2. **Crew zichtbaar voor een opdrachtgever.** Besloten in het ontwerp Uitvragen (27-12): per opdrachtgever, standaard uit, en een zzp'er in de crew stemt zelf in (J13). Of dat genoeg is voor de AVG, en of iemand in dienst ook zelf moet instemmen, is een vraag voor de jurist: ACTIES-PASCAL 8, punt 11.

## Klaar wanneer

Een planner legt met een crew-leverancier in een paar minuten vast wat ze per rol voor een jaar afspraken, de leverancier bevestigt, en bij de volgende uitvraag in het project staat de prijs per rol erbij. De leverancier zet per opdrachtgever of zijn crew zichtbaar is.
