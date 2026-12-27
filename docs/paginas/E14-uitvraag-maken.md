# E14 Uitvraag maken (vervallen)

**Vervallen op 27-12 (ontwerp Uitvragen, ARCHITECTUUR 3.135).** Deze pagina geldt niet meer. Een uitvraag maak je in de stap Uitvragen van het project, met het paneel Uitvragen (J16 4). Daar vraag je zzp'ers en leveranciers in een keer. De uitvraag per periode, met Kan ik deels, en Andere projecten erbij (KE-23) vervallen. Een project zonder shifts vraagt uit met een rol voor een hele dag (J16 4.1).

| | |
|---|---|
| Route | `/uitvragen/nieuw` en `/uitvragen/:id/bewerken` gaan naar Uitvragen van het project (J16, de kop). Een concept opent daar met Verder. `/uitvragen/nieuw` zonder project gaat naar Uitvragen in het menu (E13) |
| Vervangen door | J16 Projectdetail, stap Uitvragen |
| Weg in | stap U.8 van het bouwplan Uitvragen |

---

**Hieronder de oude inhoud, voor de geschiedenis. Niets hiervan geldt nog.**

| | |
|---|---|
| Route | `/uitvragen/nieuw`, en voor een concept `/uitvragen/:id/bewerken` |
| Voor wie | eigenaar en planner. Het paneel in Uitvragen ook de projectleider, voor zijn eigen projecten (11, E00) |
| Fase | M2. Nieuw. Planning maakt dit een paneel in Inhuur in stap P.2. Sinds 27-12 staat het paneel in de stap Uitvragen van het project (J2 10, P.24, ARCHITECTUUR 3.134) |
| Flows | KE-23 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

Een lijst met projecten naar het netwerk sturen, in plaats van iedereen na te bellen. De planner kiest wat hij zoekt en aan wie hij het vraagt, en zegt tot wanneer hij terugkoppelt.

## 2. Hoe je hier komt en waar je heen gaat

Met Planning geldt voor een project met shifts het paneel in Uitvragen (11). Deze pagina, met de blokken hieronder, blijft de uitvraag per periode voor projecten zonder shifts.

Van het overzicht (E13), van het netwerk met een selectie mensen (E10), van een persoon (E12), of van een rol op een project. Na het versturen naar de uitvraag zelf (E15).

## 3. Wat erop staat

Dit is de pagina voor projecten zonder shifts. Het paneel voor een project met shifts staat in 11.

Drie blokken onder elkaar, en een samenvatting die meeloopt.

**1. Wat zoek je**

- De projecten die eraan komen, met hun rollen. Hij vinkt per project de rollen aan waarvoor hij mensen zoekt.
- Per rol de dagen. Die staan op de periode van de rol. Hij kan een rol opsplitsen in meer regels, bijvoorbeeld opbouw en afbouw apart.
- Bij een rol staat hoeveel mensen hij nodig heeft en hoeveel er al zijn.
- **In het paneel in Uitvragen een korte lijst (27-12).** Een regel per rol op dezelfde shift (dezelfde naam, hetzelfde uur, dezelfde lengte), over al zijn dagen: Podiumbouwer · opbouw, 18:45 tot 04:00, 5 dagen: di 12 jan tot en met za 16 jan · 5 open. Aanvinken kiest alle dagen met hun open plekken, en Plekken zet ze samen. Per dag kiezen opent de dagen een voor een. Een aangevinkte regel kleurt licht. Elke regel houdt zijn hoogte, zodat niets verspringt. Een gekozen dag blijft staan, ook als de shift intussen vol is.

**2. Aan wie**

- Mensen uit het netwerk, los gekozen of per groep.
- **Met een groot netwerk (27-12).** Zoek op naam, Alleen wie op alle gevraagde dagen kan, en Kies deze voor wie de lijst toont. Per persoon een korte regel met Kan op {n} van {m} dagen; de strook per dag staat alleen bij wie gekozen is.
- Bij elke persoon: of er een getekende vaste afspraak is.
- Een filter op een soort certificaat, voor wie zijn paspoort deelt.

**3. Versturen**

- Een titel, voor eigen gebruik en voor de zzp'er.
- **In het paneel in Uitvragen mag de titel leeg blijven (27-12).** Dan heet de uitvraag naar de projecten van zijn regels.
- Een bericht, dat leeg mag blijven.
- Tot wanneer hij terugkoppelt. Staat op vijf dagen vanaf nu. Erbij staat dat een zzp'er zelf bepaalt hoe lang hij dagen vasthoudt, en dat een toezegging dus eerder kan vervallen dan deze datum.
- De samenvatting: zoveel regels naar zoveel mensen.

Opmaak (ronde twee, 26-12): de titel en de datum staan naast elkaar, elk op de halve breedte van de kaart, en het bericht eronder over de hele breedte, zodat de rechterranden gelijk liggen.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Als concept bewaren | de uitvraag staat onder Concept |
| Versturen | `send-inquiry`: de uitvraag is verstuurd, elke ontvanger krijgt een mail met zijn eigen link naar D4 en een melding in de app |

## 5. Standen

- **Geen projecten met rollen.** De pagina zegt dat een uitvraag over rollen op projecten gaat en wijst naar de projecten.
- **Een leeg netwerk.** De pagina wijst naar het netwerk.
- **Een ontvanger zonder vaste afspraak.** Versturen kan. Bij zijn regels staat dan dat de afspraken nog gemaakt worden. De pagina wijst de planner erop, omdat toewijzen dan niet meteen een klus oplevert.
- **Een rol zonder antwoorden op de elf vragen.** Versturen kan. Afronden later niet, tot ze er zijn.
- **De termijn ligt na de eerste dag van een project in de lijst.** De pagina wijst erop.
- **Een persoon staat al op een project uit de lijst.** Die regel gaat niet naar hem.
- **Geen recht om in te huren.** Geen formulier, maar de uitleg.

## 6. Gegevens

`inquiries`, `inquiry_items`, `inquiry_recipients`, `projects`, `project_roles`, `connections`, `connection_groups`, `standing_agreements` (DATABASE 5.10). Versturen via `send-inquiry`.

## 8. Wat verder belangrijk is

- **Iedere ontvanger ziet alleen zijn eigen lijst.** Niemand ziet aan wie de uitvraag nog meer is gestuurd of hoeveel mensen er gezocht worden.
- **De termijn is een belofte.** Een ja van een zzp'er geldt tot die datum. De pagina zegt dat bij het veld: tot deze dag houden mensen hun dagen voor je vast.
- **Een uitvraag is geen uitnodiging.** Er ontstaat pas een klus bij het toewijzen. Een gratis dossier telt pas dan af.
- **Een verstuurde uitvraag wijzigt niet.** Een project erbij is een nieuwe uitvraag. Intrekken kan.
- **De uitvraag komt in het dossier** van de klussen die eruit volgen: wat er is gevraagd en wat de zzp'er antwoordde. Dat hij zelf kiest, is een van de dingen waar een inspecteur naar kijkt.
- **Geen prijs in de uitvraag.** Elke ontvanger ziet zijn eigen vaste afspraak. De planner vult hier geen bedragen in.

## 9. Besloten

1. **Een uitvraag naar iemand zonder vaste afspraak mag.** Besloten op 19-12. De zzp'er kan bij zijn antwoord zijn voorwaarden meesturen.
2. **De grens ligt bij de zzp'er.** Besloten op 19-12. Het bedrijf kiest tot wanneer het terugkoppelt, standaard vijf dagen. De zzp'er stelt zelf in hoe lang hij dagen hooguit vasthoudt, standaard veertien dagen (F5). Zijn ja geldt tot de vroegste van die twee. Het bedrijf ziet bij elk antwoord tot wanneer het geldt. Dit vraagt een aanvulling in DATABASE: de instelling bij de zzp'er en de datum bij het antwoord.

## 10. Open punten

1. **Een harde bovengrens voor het bedrijf.** Met de grens bij de zzp'er is die minder nodig. Voorstel: geen. Een bedrijf dat dertig dagen kiest, krijgt toezeggingen die na veertien dagen vervallen en ziet dat.

## 11. Met Planning (P.2, 24-12)

- **Dit is het paneel Uitvraag in Uitvragen** (J2 10). Het opent met Uitvraag maken bij Open plekken. De gekozen plekken van het project staan er al als regels: de shift of de dag, de rol en hoeveel mensen.
- **Andere projecten erbij** kan zoals nu. Hun regels kies je per project uit hun dagen en shifts.
- **Een concept** blijft bewaard en staat in Uitvragen van het project bij Wat op je wacht, en bij Uitvragen van dit project, met Verder.
- **Het adres** `/uitvragen/nieuw` opent eerst de keuze van een project en dan dit paneel. `/uitvragen/:id/bewerken` opent het paneel in het project.
- **Een projectleider** maakt een uitvraag vanuit zijn eigen project, en zet er alleen zijn eigen projecten bij (E00, open punt 1).
- **Twee soorten** (P.11, ARCHITECTUUR 3.104). Het paneel is voor projecten met shifts; Andere projecten erbij toont alleen projecten met shifts. Een project zonder shifts houdt deze pagina, met de periodes, en die toont alleen projecten zonder shifts. Een uitvraag is nooit gemengd.
- **Na het versturen** blijf je in Uitvragen. De plekken staan in Inplannen op Uitgevraagd: per plek telt het aantal min wie op die regel al is toegewezen.
- **Iemand met een klus op het project** krijgt de regels van dat project niet, zoals 5.

## Klaar wanneer

Een planner stuurt acht projecten naar veertien mensen in een paar minuten, en elke ontvanger krijgt alleen wat voor hem bedoeld is.
