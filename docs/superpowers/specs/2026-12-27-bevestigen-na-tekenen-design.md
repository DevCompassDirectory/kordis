# Bevestigd na tekenen, en zelf een vervanger voordragen

27-12-2026. Ontwerp voor Pascal. Nog niets gebouwd.

## Waarom

Pascal wil deze volgorde in een project: project aanmaken, uitvragen, inplannen, dossier maken, het bedrijf tekent, de zzp'er tekent, en dan pas staat de klus voor de zzp'er vast. Ook daarna moet de zzp'er zich nog kunnen afmelden. Hij kan dan zelf een vervanger voordragen, of de planner kiest er een.

Nu hangt Bevestigd alleen aan afronden: een dossier met een uitkomst is genoeg (keuze van 27-12, ARCHITECTUUR 3.134). Iemand kan dus Bevestigd zijn terwijl nog niemand heeft getekend. Na de twee handtekeningen verandert er niets aan de klus. Wie zich afmeldt, blijft in Rond maken staan met de stand van zijn dossier, en de stand Afgemeld wordt nergens gebruikt. Zelf een vervanger voordragen kan niet, al noemt vraag 7 van de opdrachtbevestiging (Vervanging) het wel.

## Doelen

- Een zzp'er staat pas op Bevestigd als de opdrachtbevestiging van zijn dossier door beide kanten is getekend.
- Wie tekent nadat de planning al is bevestigd, gaat bij zijn handtekening vanzelf naar Bevestigd en krijgt dan zijn melding. De planner hoeft niet opnieuw op bevestigen te drukken (keuze A van Pascal).
- Afmelden blijft altijd kunnen, ook na Bevestigd, zolang de shift nog niet begonnen is (zoals nu bij `sign_off`).
- Bij afmelden kan de zzp'er een vervanger voordragen: iemand uit het netwerk van het bedrijf, of een nieuw iemand met naam en e-mail (keuze A van Pascal, ook nieuwe mensen).
- Zijn plek komt bij afmelden meteen vrij. Rond maken en Inplannen tonen hem als Afgemeld, met Vervanger kiezen.

## Wat het niet doet

- Eigen personeel en crew via een leverancier: daar heeft het bedrijf geen dossier mee. Die bevestig je zoals nu.
- Een vervanger komt niet zonder de planner op de plek. Een voorstel is een voorstel, de planner beslist.
- Het dossier en de getekende bevestiging van wie zich afmeldt, blijven bewaard. Ze worden niet ingetrokken en niet gewijzigd.
- Bevestigen voor meer mensen tegelijk blijft zoals het is.

## Wat zeker niet mag

- Een zzp'er die op Bevestigd staat terwijl er geen getekende bevestiging is.
- Een melding of mail met een uitkomst of een prijs (CLAUDE.md).
- Een vervanger die zonder eigen dossier en eigen handtekening op Bevestigd komt.

## Manieren van bouwen

**Bevestigd na tekenen.**
- **A, gekozen.** Bevestigd volgt vanzelf op de laatste handtekening. Planning bevestigen bevestigt wie al getekend heeft, de rest wacht.
- B. De planner bevestigt na elke handtekening opnieuw. Eenvoudiger om te bouwen, maar bij veel mensen die op verschillende dagen tekenen, blijft de planner terugkomen.

**Vervanger voordragen.**
- **A, gekozen.** Voordragen hoort bij afmelden. Zijn plek komt meteen vrij, en het voorstel staat bij de planner in Wat op je wacht.
- B. Eerst voorstellen, pas vrij als de planner de vervanger aanneemt. Er valt geen gat, maar er staat dan iemand ingepland die niet komt, en afmelden na een nee is een tweede stap.

## Het ontwerp

### 1. Wanneer een zzp'er klaar is

Een klus is klaar om te bevestigen als het dossier van die klus (via `chain_parent_of`, zoals nu) is vastgelegd en de opdrachtbevestiging de stand `signed` heeft. Dat vervangt `outcome is not null` in `booking_dossier_done` (0101). `assignment_waits_dossier` blijft de vraag "wacht deze plek nog?".

De stand van zo'n plek heeft twee namen, zodat de planner ziet wat er nog moet:
- **Wacht op dossier**: het dossier is nog niet vastgelegd. Knop Afronden of Vastleggen, zoals nu.
- **Wacht op handtekening**: vastgelegd, maar nog niet door allebei getekend. Knop Herinneren (`remind-signature`).

`project_planning` geeft per plek `waiting: 'dossier' | 'signature' | null` in plaats van alleen `waitingDossier`.

### 2. Planning bevestigen

`confirm_planning` blijft zoals in 0101: het bevestigt wie klaar is en noemt in `waitingDossier` hoeveel klussen nog wachten. Alleen de regel van klaar verandert (zie 1). De melding na bevestigen zegt hoeveel mensen er nog op een handtekening wachten.

### 3. Bevestigd bij de handtekening

Als in `submit_signature_as` de opdrachtbevestiging van een dossier compleet wordt (`complete`), en het project van die klus is al bevestigd (`projects.planning_confirmed_at is not null`), dan:
- krijgen zijn plekken van dat project `confirmed_at = now()`, als ze nog houden (`slot_holds`) en nog niet bevestigd waren;
- krijgt hij de melding `planning_confirmed`, zoals bij planning bevestigen.

Is het project nog niet bevestigd, dan gebeurt er niets extra. Hij komt mee als de planner bevestigt. Dit gebeurt in de databasefunctie zelf, niet in een edge function (CLAUDE.md: elke overgang van een stand loopt via een functie).

### 4. Afmelden met een voorstel

Afmelden blijft `sign_off` (via `answer-shifts`). Er komt een stap bij: de zzp'er kan bij afmelden een vervanger voordragen.

- Afmelden staat bij de klus (F4), zoals nu. Op de linkpagina van de klus (D2) leidt Afmelden naar inloggen, zoals elk voorstel daar (D00 6): `answer-shifts` vraagt een account. *Mijn keuze.*
- Het venster vraagt welke shifts, en dan: "Wil je iemand voordragen?" met twee keuzes: niemand, of iemand met naam en e-mail. Hij krijgt geen lijst van het netwerk van het bedrijf; een zzp'er ziet nooit wie er nog meer voor een bedrijf werkt (D02). Is dat e-mailadres al in het netwerk van het bedrijf, dan ziet de planner dat bij het voorstel. *Mijn keuze: zo komt er geen nieuwe inzage in het netwerk, en geen nieuwe versie van de privacyverklaring.*
- Geen toelichting bij het voorstel. Afmelden bewaart nooit een reden (ARCHITECTUUR 3.90), en een vrij veld zou in de praktijk de reden worden. *Mijn keuze.*
- Een nieuwe tabel `replacement_proposals`: wie voordraagt, voor welke plekken (de afgemelde `shift_assignments`), de vervanger (naam en e-mail, en `connection_id` als hij al in het netwerk is), en een stand `open`, `taken` (de planner heeft hem uitgenodigd of ingepland), `declined` (Dit keer niet) of `lapsed` (de shifts zijn voorbij). Met beveiliging per rij: de zzp'er ziet zijn eigen voorstel, eigenaar en planner van het project zien die van hun project.
- De plekken komen vrij zoals nu bij `sign_off`, en de planners krijgen `shift_signed_off`. Met een voorstel krijgen ze `replacement_proposed`.

- **Een deel van zijn shifts afmelden.** Hij blijft voor zijn andere shifts gewoon in de lijst, met de stand van zijn dossier. Het voorstel gaat alleen over de shifts die hij afmeldde. Pas als al zijn shifts op het project zijn afgemeld, staat hij onder Afgemeld. *Mijn keuze.*
- **Iemand die door een zzp'er is meegenomen (KE-5).** Zijn plekken worden Bevestigd zodra de bevestiging van de zzp'er boven hem is getekend, en hij krijgt dan zijn melding. Draagt hij een vervanger voor, dan gaat het voorstel naar de zzp'er boven hem; die huurt hem in, niet het bedrijf. *Mijn keuze, zoals de keten nu werkt (D02).*

### 5. Wat de planner ziet

- **Rond maken**: wie zich op al zijn shifts afmeldde, staat onder een eigen kop Afgemeld, met zijn dossier (vastgelegd en getekend blijft vastgelegd en getekend) en de knop Vervanger kiezen. Zo telt hij niet meer mee bij wie nog moet.
- **Inplannen**: de plek is open. Bij een voorstel staat onder de plek "{naam} draagt {vervanger} voor", zoals Kan.
- **Wat op je wacht** (Inplannen en Rond maken): "{naam} draagt {vervanger} voor op {aantal} shifts", met:
  - Uitnodigen. Een vervanger uit het netwerk: het paneel van inhuren opent met zijn shifts al gekozen. Een nieuwe vervanger: de uitnodiging voor het netwerk (P.19), en zodra hij erbij is, staat het voorstel er weer met Inhuren.
  - Dit keer niet: het voorstel gaat op `declined`, de vervanger hoort niets, de zzp'er krijgt een melding dat de planner zelf iemand kiest.

Een vervanger is altijd een nieuwe klus met een eigen dossier en een eigen handtekening, zoals nu bij Vervanger kiezen.

### 6. Als tekenen vastloopt

- **Een verlopen link.** Herinneren (`remind-signature`) geeft de zzp'er een nieuwe link met een nieuwe termijn, in plaats van de oude `expires_at` te houden. *Mijn keuze.*
- **Een ingetrokken bevestiging.** De planner kan het dossier opnieuw vastleggen: `attach_confirmation_as` weigert dan niet meer als de vorige bevestiging van dat dossier is ingetrokken. Tot dan staat hij op Wacht op dossier. *Mijn keuze.*
- **Een verwijderd account.** Waar `attach_confirmation_as` de bevestiging meteen als getekend zet, geldt dezelfde stap als in 3.
- Herinneren is er voor eigenaar en planner, niet voor de projectleider, zoals nu.

### 7. Shifts die er later bij komen

Komt er een shift bij een klus die al getekend is, binnen de periode van de bevestiging, dan wacht die plek op Opnieuw bevestigen, zoals nu bij een wijziging na bevestigen (`changedSinceConfirm`). Valt hij erbuiten, dan is er een nieuwe bevestiging nodig (D02) en wacht hij op die handtekening. Er komt dus geen tweede plek waar vanzelf wordt bevestigd. *Mijn keuze.*

## Wat de bouwer zelf kiest

- De precieze naam en vorm van de kolommen van `replacement_proposals`.
- Of het venster van afmelden een stap is in het bestaande venster van `answer-shifts`, of een tweede venster erachter.
- De teksten, binnen de toon van de TEKSTEN-documenten. Ze komen eerst in de documenten.

## Wat al vaststaat in het project

- De opdrachtbevestiging wordt `signed` in `submit_signature_as` (0059), als alle verzoeken zijn getekend.
- `sign_off` (0068) maakt een plek `signed_off` en meldt de planners.
- `assignment_waits_dossier` en `waitingDossier` (0101, 0108) bestaan al en worden uitgebreid.
- Wie nu al Bevestigd is zonder handtekening, blijft Bevestigd. De nieuwe regel geldt vanaf de migratie (mijn keuze: niets terugdraaien wat een zzp'er al als vast heeft gehoord).
