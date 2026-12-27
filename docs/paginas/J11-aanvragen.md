# J11 Aanvragen

| | |
|---|---|
| Route | `/aanvragen` |
| Voor wie | eigenaar en planner van een onderneming die Crew leveren aanzette (H4): een bedrijf, of een zzp'er die zelf inhuurt |
| Fase | MP, Planning in de kern. Nieuw |
| Flows | PL-1, PL-2, PL-10 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

De inbox van de crew-leverancier: de aanvragen die bedrijven sturen, met per aanvraag hoe ver hij is. Hier ziet hij wat er binnenkomt en wat nog op hem wacht.

Sinds het ontwerp Uitvragen (27-12, ARCHITECTUUR 3.135) is een aanvraag het deel van de leverancier in een uitvraag van een bedrijf (J16): het bedrijf vraagt zijn hele netwerk in een keer, zzp'ers en wie crew levert, en de leverancier krijgt daarvan zijn regels. Per rol en shift het aantal plekken, de namen die het bedrijf als voorkeur aanwees, het bericht en de dag waarvoor het bedrijf antwoord wil. De route en de lijst blijven.

## 2. Hoe je hier komt en waar je heen gaat

Uit het menu, groep Crew leveren. Van een melding: een nieuwe aanvraag, plekken die het bedrijf bijvroeg, een gewijzigde shift, een naam die het bedrijf terugstuurde, een uitvraag die het bedrijf sloot, een ingetrokken plek, een crewlid dat zich afmeldde. Een aanvraag openen gaat naar J12. De link Mijn opdrachtgevers gaat naar de tab in J10.

## 3. Wat erop staat

1. **Kop** met de titel en de link Mijn opdrachtgevers (J10).
2. **Wat op je wacht.** Alleen als er iets is, bovenaan, met per regel de knop Openen:
   - een nieuwe aanvraag;
   - een aanvraag waar het bedrijf plekken bij vroeg (Plekken bijvragen, sinds 27-12);
   - een shift die het bedrijf wijzigde, waarvan je nog moet zeggen of je mensen kunnen;
   - een crewlid dat zich afmeldde;
   - een zzp'er die zijn klus afwees, zodat de plek weer open is;
   - een naam die het bedrijf terugstuurde, zodat de plek weer open is (sinds 27-12);
   - een plek die het bedrijf introk (Plek intrekken in J2), waar nog een zzp'er op staat.
3. **Filters:** Open (de standaard), Afgerond en Alles; op bedrijf; op periode.
4. **De lijst.** Open aanvragen op de eerste dag, de vroegste bovenaan. Afgeronde op de laatste dag, de recentste bovenaan. Per aanvraag:

| Onderdeel | Opmerking |
|---|---|
| Bedrijf | uit de kaart |
| Project | naam en plaats |
| De dagen | de eerste en de laatste dag, en het aantal shifts |
| Wat er gevraagd is | per rol het aantal plekken, als 4 × stagehand, 2 × rigger: van een rolnaam die het bedrijf zelf kiest, maakt de app geen meervoud (ARCHITECTUUR 3.90). Wees het bedrijf namen aan als voorkeur, dan staat erbij hoeveel |
| Antwoord voor | de dag waarvoor het bedrijf antwoord wil, de terugkoppeldag uit de uitvraag (J16 4.3). Alleen bij een open aanvraag |
| Hoe ver hij is | Nieuw, Bekeken, Bezig met 3 van 6 ingevuld, Beantwoord, Afgewezen, Gesloten, Verlopen. Met het teken Gewijzigd als het bedrijf een shift veranderde. Gesloten vervangt Ingetrokken: het bedrijf sluit een uitvraag in J16 |
| Vaste afspraak | ja of nee. De prijs staat in de aanvraag |
| Binnengekomen | wanneer |

Op een telefoon is elke aanvraag een gestapelde regel.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Een aanvraag openen | de primaire actie, bij de eerste regel van Wat op je wacht. Naar J12. Een nieuwe aanvraag staat daarna op Bekeken |
| Filteren | blijft staan tot je de pagina verlaat |

**Plekken bijvragen (27-12, P.24, ARCHITECTUUR 3.134).** Het bedrijf kan in een lopende aanvraag plekken bijvragen, vanuit Uitvragen in het project (J16 6). Dat blijft zo in het nieuwe model. Er komt geen nieuwe aanvraag: de plekken komen in dezelfde aanvraag. De leverancier krijgt de melding {orgName} vraagt plekken bij voor {projectName}, met de mail `crew.requestMore`. Was de aanvraag Beantwoord, dan staat hij weer op Bekeken, met de nieuwe plekken nog te beantwoorden. In Wat op je wacht staat hij als een aanvraag waar het bedrijf plekken bij vroeg.

**Een naam terugsturen (27-12, U.1).** De namen die de leverancier geeft, staan direct op de plek bij het bedrijf, zonder akkoord. Het bedrijf kan een naam terugsturen (J2). Dan is de plek weer open bij de leverancier, met een melding, en staat de aanvraag weer op Bezig.

## 5. Standen

- **Leeg.** De uitleg: hier komen de aanvragen van bedrijven die jou als crew-leverancier hebben toegevoegd (J10). Met de knop naar Mijn crew (J13), om je crew alvast klaar te zetten.
- **Er zijn aanvragen, maar nog geen crew.** Een regel bovenaan met de knop naar Mijn crew.
- **Beantwoord** betekent: elke plek heeft een naam of staat op Niet te leveren (J12). Een zzp'er die nog moet accepteren, telt als Bezig. Een voorkeur die je nog niet bevestigde, ook.
- **Gesloten.** Het bedrijf sloot de uitvraag (J16 3). Wat je gaf, blijft staan. Open plekken kun je niet meer vullen. De aanvraag staat onder Afgerond.
- **Verlopen.** De eerste shift begon voordat er een plek was ingevuld.
- **De dag voor antwoord is voorbij.** De aanvraag blijft open en je kunt nog antwoorden, tot het bedrijf hem sluit of de eerste shift begint. De dag staat er dan zonder teken: Kordis zet geen druk.
- **Crew leveren staat uit** (H4). Wat er was, blijft leesbaar, met bovenaan een regel dat Crew leveren uit staat en een link naar H4. Nieuwe aanvragen komen niet binnen. Was het nooit aan, dan is de pagina er niet en gaat de bewaker naar H4.
- **Na opzeggen.** Alles leesbaar. Nieuwe aanvragen komen niet binnen en toewijzen kan niet, zoals inplannen in Inplannen (J2 9). De knoppen zeggen waarom en wijzen naar H4.
- **Tijdens de pilot.** Geen verschil.
- **Laden, mislukt** volgens de leeswijzer.

## 6. Gegevens

**Vanaf U.2 (27-12).** De aanvraag is een ontvanger in het nieuwe model: `asks` (de uitvraag, met het bericht, `feedback_by` en de stand), `ask_recipients` met `supplier_connection_id`, `ask_recipient_lines` met het aantal per regel (`count`, 1 tot en met 100) en `ask_crew_places` met per plek de naam en `preferred_crew_member_id`. Gesloten komt van `ask_close`, Plekken bijvragen van `ask_add_places`, een teruggestuurde naam van `ask_return_name`. De tabellen `crew_requests` en `crew_request_slots` en de functies hieronder die alleen die tabellen gebruiken, vervallen in U.8. De standen en de woorden van de lijst blijven, met Gesloten in plaats van Ingetrokken; welke functie ze afleidt, kiest U.2.

Tot U.8, de namen uit stap P.4: `crew_requests` met `crew_request_slots`, dezelfde tabellen als in Inplannen (J2). Plekken bijvragen loopt via `add-crew-slots` en de functie `add_crew_slots` (migratie 0101), met de melding `crew_request_more`. De stand komt uit de enum `crew_request_state`, die er al is (DATABASE 2), met `cancelled` voor een aanvraag die het bedrijf introk (sinds 0071). Bezig, Beantwoord en Verlopen zijn geen standen: `crew_request_word` leidt ze af, en Verlopen wordt nooit opgeslagen. Bezig met 3 van 6 is geen stand maar een telling van de plekken. De lijst leest via `crew_requests_for_supplier`, Bekeken zet `view_crew_request`. Een nieuwe aanvraag maakt een melding, en daarmee een signaal (ARCHITECTUUR 3.87).

## 7. Wie wat mag

Eigenaar en planner van de leverancier. Een projectleider, een medewerker en een crewlid zien deze pagina niet. Het bedrijf dat de aanvraag stuurde, ziet hem in Uitvragen (J16) en Inplannen (J2) van zijn project, niet hier.

## 8. Wat verder belangrijk is

- **Kordis stuurt geen aanvraag door.** Een aanvraag gaat naar de leverancier die het bedrijf zelf koos. Er is geen lijst van leveranciers om uit te kiezen.
- **De volgorde is die van de datum.** Nooit op de omvang of de waarde van een aanvraag.
- **Geen prijs in de lijst en geen prijs in een melding.**
- **De uitkomst van een dossier staat hier niet.**
- **De dag voor antwoord is een vraag van het bedrijf, geen termijn van Kordis.** Er vervalt niets op die dag.

## Klaar wanneer

Een leverancier ziet in een blik welke aanvragen er zijn, welke op hem wachten en hoe ver elke aanvraag is, en opent de eerste met een klik.
