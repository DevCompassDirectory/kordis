# J12 Aanvraag

| | |
|---|---|
| Route | `/aanvragen/:id` |
| Voor wie | eigenaar en planner van de crew-leverancier |
| Fase | MP, Planning in de kern. Nieuw |
| Flows | PL-2, PL-3, PL-10, KE-5 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

Een aanvraag beantwoorden: zien wat het bedrijf vraagt en per plek een crewlid kiezen. Iemand die bij de leverancier in dienst is, staat er dan direct op. Een zzp'er krijgt een klus met dossier, met de leverancier als opdrachtgever, als schakel in de keten (KE-5). Wat het bedrijf daarna verandert, komt hier binnen.

## 2. Hoe je hier komt en waar je heen gaat

Van Aanvragen (J11). Van een melding: een nieuwe aanvraag, plekken die het bedrijf bijvroeg, een gewijzigde shift, een afmelding, een zzp'er die afwees, een plek die het bedrijf introk. Vanuit hier opent Persoon inhuren (E6) als paneel voor een zzp'er; op een telefoon is dat een eigen pagina op `/aanvragen/:id/inhuren`. Een naam gaat naar het crewlid (J14), een klus naar zijn dossier (E8).

## 3. Wat erop staat

1. **Kop.** Het bedrijf (uit de kaart), het project met naam, plaats en periode, wie de aanvraag stuurde en wanneer, en hoe ver hij is: Bezig met 4 van 6 ingevuld. De knop Bericht sturen, en zodra je namen gaf de link naar de chat van het project (J4).
2. **Wat op je wacht.** Alleen als er iets is, met per regel de knop:

| Regel | Knop |
|---|---|
| Het bedrijf heeft een shift gewijzigd | Bekijk wijziging |
| Een crewlid heeft zich afgemeld | Vervanger kiezen |
| Een zzp'er heeft zijn klus afgewezen, of een deel | Iemand anders kiezen |
| Het bedrijf trok een plek in waar een zzp'er op staat | Bekijk plek |

3. **De afspraak.** Gold er bij het versturen een vaste afspraak (J10), dan per rol de afgesproken prijs, met de toeslagen. Zo niet: een regel dat er geen vaste afspraak was, met de link naar J10.
4. **Het bericht van de planner**, als hij er een meestuurde.
5. **Wat er gevraagd is, per dag.** Per shift de naam, het begin en het eind, en per rol de plekken. Bij elke rol de vereiste certificaten van het bedrijf, en welke rol van jou erbij hoort. Per plek staan de standen van Inplannen (J2 3), met wat alleen de leverancier ziet: of iemand in dienst is of zzp'er, de stand van de klus van een zzp'er, en Niet te leveren:

| Plek | Wat er staat |
|---|---|
| Open | Kies crewlid, als knop |
| In dienst | de naam. Hij staat erop |
| Zzp'er | de naam, met de stand van zijn klus in de woorden van E00 3, zoals Uitgenodigd of Afgewezen |
| Wacht op akkoord over tijden | na een gewijzigde shift, tot het crewlid ja zegt |
| Afgemeld | de plek wacht op een vervanger |
| Niet te leveren | je kon deze plek niet vullen |

Bij een naam staan, als het speelt: een teken als een vereist certificaat van de rol ontbreekt of verloopt, en een teken bij een botsing. Waarom iemand bezet is, staat er niet.

Onder Wat er gevraagd is de link Bekijk beschikbaarheid (`crewRequests.who.availabilityLink`): hij opent Beschikbaarheid (J15) op de dagen van de aanvraag. Die komt in P.13b, met J15.

6. **Wat het bedrijf ziet.** Een regel: per plek de naam en of een vereist certificaat ontbreekt, en niets meer.
7. **Onderaan:** De rest kan ik niet leveren, en zolang er niemand op staat Aanvraag afwijzen.

## 4. Wat je er kunt doen

**Een crewlid kiezen.** De primaire actie. De leverancier kiest een of meer open plekken: een plek, alle plekken van een rol op een dag, of dezelfde plek op alle dagen. Dan opent het paneel Wie met zijn crew (J13). Per crewlid:

| Onderdeel | Opmerking |
|---|---|
| Naam en soort | In dienst of Zzp'er |
| Rollen | zijn rollen bij jou |
| Certificaten | voor de vereiste certificaten van het bedrijf: in orde, ontbreekt of verloopt. Bij iemand die zijn paspoort niet deelt, ook iemand in dienst: niet gedeeld (ARCHITECTUUR 3.89) |
| Kan hij | per gekozen shift: kan, bezet of onbekend, en een teken als hij op dezelfde tijd al ergens staat. Bij een zzp'er uit F5 en zijn eigen agenda's (H6), bij iemand in dienst uit zijn eigen agenda's. Iemand in dienst zonder eigen agenda is onbekend |

De filters zijn heeft de rol, kan op deze shifts en certificaten in orde. De volgorde is die van de naam. Kordis zet niemand bovenaan.

Heeft de rol vergelijkt met de rol van de leverancier die bij de rol van het bedrijf hoort. Heeft hij een rol met dezelfde naam, dan staat die gekozen. Anders kiest hij er een. Die keuze blijft staan voor de volgende aanvraag van dit bedrijf met die rol.

| Kiezen | Wat er gebeurt |
|---|---|
| Iemand in dienst | staat direct op de plekken: geen uitnodiging, geen dossier, zoals eigen mensen in Inplannen (PL-5). Hij krijgt een melding en ziet de shifts in zijn agenda (G1), met het project en het bedrijf. Het bedrijf ziet zijn naam |
| Een zzp'er | Persoon inhuren (E6) opent als paneel, in de stand van een keten (ARCHITECTUUR 3.77): de gekozen shifts, de rol van de leverancier met de vereiste certificaten van het bedrijf erbij, en zijn vaste afspraak met de leverancier als die er is. De vraag over leiding en toezicht (DOSSIER 7.3) staat er, zoals bij `create-sub-booking` nu. Versturen: `create-sub-booking`, onder de aanvraag. Hij krijgt de link naar D2 en accepteert per shift. Het bedrijf ziet zijn naam voor de shifts die hij accepteerde |

**De andere handelingen:**

| Handeling | Wat er gebeurt |
|---|---|
| Niet te leveren | voor een of meer plekken, of De rest kan ik niet leveren. Een bericht mag. De plekken komen open in Inplannen bij het bedrijf, met een melding |
| Aanvraag afwijzen | alleen zolang er niemand op staat, na een bevestiging. Een bericht mag. Alle plekken komen open bij het bedrijf |
| Een crewlid vervangen | kies een ander voor zijn plekken. Iemand in dienst gaat eraf met een melding. Bij een zzp'er verliest zijn klus die shift; is het zijn laatste, dan is het annuleren van de klus, zoals in Inplannen. Het bedrijf ziet de nieuwe naam, met een melding |
| Bekijk wijziging | de oude en de nieuwe tijden naast elkaar, en per crewlid op die shift of hij kan op de nieuwe tijden: kan, bezet of onbekend. Akkoord: iemand in dienst krijgt een melding en de nieuwe tijden; een zzp'er krijgt de wijziging als voorstel, zoals in J1. Tot hij ja zegt staat de plek hier op Wacht op akkoord over tijden. In Inplannen staat de plek op Wijziging bij de leverancier tot jij antwoordt, en daarna weer op Crew van een leverancier (J2 3): zo ziet het bedrijf niet of het crewlid in dienst is of zzp'er. Kan iemand niet, dan kies je een ander of zet je de plek op Niet te leveren |
| Vervanger kiezen | bij een afmelding. De plek staat open en het paneel Wie opent met de drie filters aan. De leverancier kiest. Het bedrijf krijgt een melding, ziet in Inplannen Afgemeld onder Crew van een leverancier, en daarna de nieuwe naam |
| Bekijk plek | het bedrijf trok een plek in waar een zzp'er op staat. Kordis annuleert zijn klus niet vanzelf: de leverancier is zijn opdrachtgever. Hij haalt de shift van de klus af, of annuleert de klus als het de laatste was |
| Bericht sturen | opent het gesprek tussen de twee bedrijven in Berichten (J8, soort `bedrijf`, `/berichten/bedrijf/:id` met het id van het gesprek), of begint het als het er nog niet is. Het hangt niet aan deze aanvraag: het is hetzelfde gesprek als vanuit J10 of Nieuw bericht. Aan beide kanten lezen eigenaar en planners mee (P.14) |
| Naar de chat | de chat van het project (J4), zodra je namen gaf. Je leest hem in Berichten |

Trekt het bedrijf een plek of de hele aanvraag in, dan krijgt de leverancier een melding. Iemand in dienst op die plek gaat er vanzelf af, met een melding. Een zzp'er komt bij Wat op je wacht, zoals hierboven.

## 5. Standen

- **Nieuw.** Openen zet de aanvraag op Bekeken (J11).
- **Plekken bijgevraagd** (27-12, P.24). Het bedrijf vroeg in Uitvragen plekken bij in deze aanvraag (J2 10). Ze staan erin als open plekken, per dag bij hun shift en rol, met de prijs van de vaste afspraak als die er is. Was de aanvraag Beantwoord, dan staat hij weer op Bekeken. De leverancier kiest per plek wie hij levert, zoals bij de eerste plekken. Hooguit 100 per regel en 500 plekken in een aanvraag.
- **Nog geen crew.** Het paneel Wie zegt dat, met de knop naar Mijn crew (J13).
- **Niemand heeft de rol.** De lijst is leeg met het filter aan. De regel zegt hoeveel crewleden er zijn zonder het filter.
- **Geen vaste afspraak.** Toewijzen kan gewoon. Er staat geen prijs.
- **Een zzp'er deelt zijn paspoort niet.** Bij certificaten staat Niet gedeeld, tot hij zijn klus accepteerde: daarna ziet de leverancier ze tijdens die klus, zoals in de kern. Het bedrijf ziet bij zijn naam pas of er iets ontbreekt als hij accepteerde, en dan staat zijn naam er ook pas. De certificaten van iemand in dienst ziet de leverancier altijd, zoals een bedrijf die van zijn medewerkers (J6).
- **Een zzp'er accepteert een deel.** De shifts die hij niet nam, komen open bij de leverancier, niet bij het bedrijf.
- **Een shift is begonnen.** Een plek op een shift die begonnen is, kun je niet meer wijzigen of vullen. Was er bij de eerste shift nog geen plek ingevuld, dan is de aanvraag Verlopen.
- **Ingetrokken door het bedrijf.** Alles leesbaar, met door wie en wanneer.
- **Een zzp'er die crew levert** ziet bij Een zzp'er kiezen hoeveel gratis dossiers hij nog heeft (E00 2). Elke klus met dossier telt er een af.
- **Crew leveren uit, of na opzeggen.** Alles leesbaar. Toewijzen kan niet. De knoppen zeggen waarom en wijzen naar H4.
- **Tijdens de pilot.** Geen verschil.
- **Laden, mislukt en niet gevonden** volgens de leeswijzer. Bij mislukt blijft wat de leverancier koos staan.

## 6. Gegevens

Bestaand: `bookings` met `chain_kind = 'subcontract'` en `supervision`, `booking_roles`, `project_roles` van de leverancier, `create-sub-booking`, `booking_missing_required`, `connections` en `standing_agreements` van de leverancier met zijn zzp'ers, `profile_certificates`, `network_availability`.

Nieuw in stap P.4, de namen zijn een voorstel:

- `crew_request_slots` met per plek wie erop staat: iemand in dienst (`org_members`), of een klus die naar de plek wijst. De prijs uit de afspraak staat bij de aanvraag, zoals hij gold bij het versturen.
- `bookings.crew_request_id`: de klus van een zzp'er hangt onder de aanvraag, waar hij in de kern onder een eigen klus hangt (`parent_booking_id`). `create-sub-booking` krijgt de aanvraag als ouder; de rest blijft zoals in DATABASE 5.3 en 5.4.
- `crew_role_links`: welke rol van de leverancier hoort bij welke rol van een bedrijf.
- Functies: `crew_candidates` voor het paneel Wie, `assign_crew_member`, `unassign_crew_slot`, `decline_crew_slots`, `decline_crew_request` en `respond_to_crew_shift_change`. Voor het bedrijf `crew_request_names`: per plek alleen de naam uit de kaart, en of een vereist certificaat ontbreekt, ja of nee.

Elke overgang loopt via een functie in de database of een edge function.

## 7. Wie wat mag

Eigenaar en planner van de leverancier. Het bedrijf ziet deze pagina nooit. Het leest de klus van een crewlid niet; het krijgt alleen wat `crew_request_names` geeft. Dus niet of iemand in dienst is of zzp'er, niet de prijs tussen leverancier en zzp'er, niet het dossier, niet het paspoort en niet de beschikbaarheid.

Een crewlid ziet alleen zijn eigen shifts in zijn agenda, of zijn klus (F4).

## 8. Wat verder belangrijk is

- **Kordis wijst niemand toe en stelt niemand voor.** Geen knop Vul automatisch, geen volgorde op geschiktheid. De filters helpen, de lijst staat op naam en de leverancier kiest.
- **Iemand in dienst heeft geen dossier, een zzp'er altijd.** Inzetten van eigen personeel is geen inhuren. Voor een zzp'er is de leverancier opdrachtgever: hij rondt af (E9) en legt vast (E8). Elke schakel zijn eigen dossier en zijn eigen afspraak (principe 5).
- **Leiding en toezicht.** Wijst het antwoord voor een zzp'er naar het bedrijf, dan toont het paneel de melding van DOSSIER 7.4 met de stand van de toelating van de leverancier. Alleen de leverancier ziet hem. Kordis houdt niemand tegen.
- **Wie via een aanvraag levert, contracteert zelf.** De eerste vraag uit DOSSIER 7.2, wie contracteert wie, staat hier niet. Wil de leverancier iemand alleen aanbrengen, dan zet hij de plek op Niet te leveren en nodigt het bedrijf die persoon zelf uit (E6).
- **Een botsing zegt van buiten het eigen bedrijf nooit waarom.** Niet welk project van een ander, niet wat er in de eigen agenda staat.
- **De uitkomst van een dossier staat hier niet.** Alleen de stand van de klus in woorden. De uitkomst staat in het dossier (E8).
- **Kordis stelt geen prijs voor.** Zonder vaste afspraak staat er geen prijs. De afspraak met een zzp'er is die van de leverancier met hem, in E6.

## 9. Open punten

1. **Wat het bedrijf ziet van een zzp'er die via een leverancier komt.** Besloten door Pascal op 24-12: alleen de naam en of een vereist certificaat ontbreekt, zoals bij iemand in dienst (PL-2). Geen ja of nee op zijn dossier, geen prijs en geen uitkomst. De leverancier is verantwoordelijk voor zijn eigen mensen, en het bedrijf ziet niet wie zzp'er is. Dit is anders dan een keten (KE-5, E4.5).
2. **Iemand in dienst onder leiding van het bedrijf.** Dat is het ter beschikking stellen van arbeid (DOSSIER 7.4), en er is geen dossier dat de vraag stelt. Voorstel: de neutrale melding van DOSSIER 7.4 ook bij de leverancier als hij iemand in dienst kiest en er bij zijn onderneming geen toelating staat. Geen blokkade, en het bedrijf ziet hem niet. Een vraag voor de jurist, met erbij of een bedrijf vanaf 2028 moet kunnen zien of zijn leverancier is toegelaten.

## Klaar wanneer

Een leverancier vult een aanvraag van zes plekken over drie dagen met twee mensen in dienst en een zzp'er, de zzp'er krijgt een klus met dossier, en het bedrijf ziet drie namen en of er een vereist certificaat ontbreekt, en niets meer.
