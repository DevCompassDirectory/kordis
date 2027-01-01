# D2 Klus en dossier

| | |
|---|---|
| Route | `/klus/:token` |
| Voor wie | een zzp'er die voor een klus is uitgenodigd, met of zonder account |
| Fase | M2. Nieuw. Planning voegt in stap P.2 de shifts toe, met accepteren per shift en een voorstel op dagen en tijden (hoofdstuk 10) |
| Flows | KE-3, KE-3b, KE-4, KE-5, KE-17, KE-24, PL-1, PL-4 |

Het patroon staat in `paginas/D00-linkpaginas-patroon.md`.

## 1. Functie

De belangrijkste pagina voor de zzp'er, en voor de meeste zzp'ers de eerste keer dat ze Kordis zien. Hij moet hier in een minuut kunnen zien wat de klus is en wat er is afgesproken, en ja of nee kunnen zeggen. Alles wat daarna nodig is, komt na het ja.

## 2. Hoe je hier komt en waar je heen gaat

Uit de mail van de uitnodiging. Na het accepteren blijft hij op de pagina voor wat er nog nodig is. Wie een account heeft en is ingelogd, ziet dezelfde inhoud in de app op Klusdetail (F4).

## 3. Wat erop staat

1. **Wie en wat.** Het bedrijf dat uitnodigt, de naam van het project, de plaats en de dagen. Na het accepteren ook de projectleider op locatie, met telefoon en e-mail (F4 open punt 1).
2. **Je rol.** Een of meer rollen, elk met zijn naam en zijn dagen.
3. **De afspraken.** De prijs per uur of per dag zonder btw, bij een dagprijs de uren die bij een dag horen, toeslagen, reisuren, reiskosten, verblijf en maaltijden. Is het de vaste afspraak, dan staat dat erbij met de naam en de datum waarop die is getekend. Wijkt deze klus af, dan staat erbij wat er anders is.
4. **Wat er van je gevraagd wordt.** De vereiste certificaten van alle rollen samen, elk met de stand: heb je, ontbreekt, verloopt voor de klus. Zonder account staat hier alleen de lijst.
5. **Buitenland**, als het werkland niet Nederland is: wat jij moet regelen, waarom, en voor wanneer.
6. **De melding bij de prijs**, als de prijs omgerekend per uur onder de wettelijke grens ligt. Een feit, zonder oordeel, met een link naar de uitleg.
7. **De handelingen:** Accepteren, Andere afspraken voorstellen, Afwijzen.

Na het accepteren maakt het blok met de handelingen plaats voor:

8. **Wat er nog nodig is**, als lijst met een stand per regel: een account, ontbrekende certificaten, de ondernemers-intake, de documenten van het project die hij tekent (in de app, F4), de stukken voor het buitenland, en als het zover is de opdrachtbevestiging om te tekenen.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Accepteren | zonder account eerst naam en wachtwoord, op dezelfde pagina. Daarna `respond-to-booking`: de klus is geaccepteerd, de afspraken zijn bevestigd, hij staat in het netwerk van het bedrijf |
| Andere afspraken voorstellen | zonder account eerst naam en wachtwoord. Daarna: hij past de afspraken aan of kiest een andere van zijn afspraken met dit bedrijf, met een toelichting. Het bedrijf gaat akkoord, wijst af of stelt iets anders voor. De klus is pas geaccepteerd als beide hetzelfde hebben bevestigd |
| Afwijzen | een bevestiging, met een veld voor een reden dat leeg mag blijven. Het bedrijf krijgt een melding |
| Een certificaat toevoegen | de soort kiezen uit de lijst, de vervaldatum en het bestand. Het komt in zijn paspoort |
| De intake invullen | naar de intake (F2), en daarna terug |
| De opdrachtbevestiging tekenen | naar D3, of bij de snelle route op deze pagina |

## 5. Standen

De standen uit het patroon, en:

- **De snelle route.** De opdrachtbevestiging staat er al bij. Hij ziet de klus, vinkt aan dat zijn situatie als ondernemer niet is veranderd sinds de datum van zijn intake, accepteert en tekent in een bezoek. Vinkt hij dat niet aan, dan vult hij een nieuwe intake in en gaat de klus verder via de gewone route.
- **Er loopt een voorstel.** De pagina toont wat hij voorstelde en dat het bij het bedrijf ligt. Of wat het bedrijf terug voorstelde, met Akkoord en Afwijzen.
- **Al geaccepteerd.** De lijst met wat er nog nodig is. Met shifts die nog komen, ook Afmelden voor shifts: afmelden doe je in je account, dus de knop gaat naar inloggen en daarna naar de klus (F4). Wie al is ingelogd, gaat met de link meteen naar F4 (R.3, ARCHITECTUUR 3.139).
- **Geannuleerd door het bedrijf.** Dat staat er, met de datum. De reden alleen als het bedrijf er een gaf.
- **Het project is voorbij.** De pagina toont de klus zonder handelingen.
- **Toegewezen uit een uitvraag.** Zijn ja op de uitvraag was zijn akkoord. De pagina opent meteen in de stand Al geaccepteerd.

## 6. Gegevens

`get-job-by-token` en `respond-to-booking` (DATABASE hoofdstuk 12). Voorstellen via `propose-terms` en `respond-to-terms`. De feiten bij de prijs uit `booking_terms_facts` (5.9). Certificaten in `profile_certificates`.

## 7. Wie wat mag

Alleen wie het token heeft, en na het accepteren de zzp'er zelf. Hij ziet zijn eigen klus en afspraken. Hij ziet niet wie er nog meer op het project staat, niet de antwoorden van het bedrijf op de vragen voordat het dossier is vastgelegd, en nooit de afspraken van een ander.

## 8. Wat verder belangrijk is

- **De afspraken staan voor de knop.** Hij accepteert nooit iets wat hij niet heeft gezien. Zijn ja legt de afspraken vast met het tijdstip.
- **Kordis stelt nooit een prijs voor.** Het veld voor een ander voorstel is leeg of gevuld met zijn eigen voorwaarden uit zijn paspoort.
- **Geen account voor het ja.** Wie afwijst, hoeft nooit een account te maken.
- **Bij elk vereist certificaat staat waarom het gevraagd wordt**: het bedrijf vraagt het voor deze rol. Kordis zegt niet dat het wettelijk verplicht is, tenzij de soort die aantekening heeft.
- **De melding bij de prijs is een feit en geen waarschuwing in rood.** Er staat wat de grens is, wat het betekent en dat partijen zelf beslissen.
- **Het dossier zelf ziet hij na het vastleggen**: de antwoorden en de uitkomst, hetzelfde als het bedrijf. Tot dan ziet hij dat het bedrijf ermee bezig is.
- **De naam van deze pagina.** Voor de zzp'er is dit de klus. Het woord dossier staat niet in de titel.

**Meegenomen (P.23).** Wie door een zzp'er is meegenomen, accepteert per shift en heeft geen Andere dagen of tijden voorstellen. Nieuwe tijden van het bedrijf komen als voorstel. Meldt hij zich af, dan krijgt de zzp'er boven hem een melding.

## 9. Open punten

1. **Een ander voorstel doen vraagt eerst een account.** Besloten op 19-12. Afwijzen kan zonder.
2. **Ziet de zzp'er de antwoorden van het bedrijf voor het vastleggen?** Nu niet. Er is iets voor te zeggen dat hij ze kan lezen en erop kan reageren voor ze vastliggen. Dat is een vraag voor de jurist en voor jullie (DOSSIER 11.4).
3. **De melding bij de prijs** wacht op het officiele bedrag.

## 10. Met Planning (P.2, 24-12)

Planning hoort bij de kern (MASTERPLAN besluit 33). Een uitnodiging uit Inplannen (J2) gaat over shifts: per dag een begin en een eind, met de rol. Een klus zonder shifts, uit Persoon inhuren zonder planning (E6), werkt zoals hierboven.

**Wat erop staat**

- **Je shifts**, een nieuw blok na Je rol. Per dag de shifts, elk met begin en eind, en bij meer rollen de rol van die shift. Een shift over middernacht staat bij de dag waarop hij begint, met de regel dat hij de volgende dag eindigt (J1). Wie en wat (blok 1) noemt de eerste en de laatste dag.
- **Bij elke shift een vinkje**, aangevinkt bij het openen: de uitnodiging vraagt ze allemaal.
- **Een botsing**, alleen voor wie is ingelogd en alleen op zijn eigen scherm: de shift valt samen met een andere shift, een blokkade of een afspraak in zijn eigen agenda (F5).
- **Wat er niet staat**: wie er nog meer op een shift staat en hoeveel mensen er nodig zijn.
- **De handelingen** worden: Accepteren, Andere dagen of tijden voorstellen, Andere afspraken voorstellen, Afwijzen.

**Wat je er kunt doen**

| Handeling | Wat er gebeurt |
|---|---|
| Accepteren | de shifts die zijn aangevinkt. Alles aangevinkt is de hele klus. Bij een deel zegt de knop hoeveel: Accepteer 3 van de 5 shifts. Zonder account eerst naam en wachtwoord. Daarna `respond-to-booking` met de gekozen shifts. De shifts die hij niet nam, komen open in Inplannen, met de aantekening dat hij die niet kon (J2). Bij een klus van een crew-leverancier gaan ze open bij de leverancier (J12), niet in Inplannen van het bedrijf. Niets aangevinkt is geen accepteren: de knop wijst dan naar Afwijzen |
| Andere dagen of tijden voorstellen | PL-4. Vraagt een account, zoals elk voorstel (D00 6). Per shift: zoals gevraagd, andere tijden, of kan ik niet. En zo nodig een dag erbij met tijden, binnen zijn klus; die wordt pas een shift als het bedrijf akkoord geeft (P.21, ARCHITECTUUR 3.128). Met een toelichting. Het voorstel komt in Inplannen bij Bekijk voorstel. Het bedrijf gaat akkoord, wijst af of stelt iets anders voor. Akkoord: de klus is geaccepteerd met de shifts uit het voorstel. Afgewezen: de uitnodiging staat weer zoals hij was |
| Andere afspraken voorstellen | blijft KE-24: over de prijs en de voorwaarden, zoals hierboven. De shifts horen er niet bij |
| Afwijzen | de hele klus, zoals nu. Al zijn plekken komen open |

Er loopt hooguit een voorstel tegelijk bij een klus, over tijden of over afspraken. Loopt er een, dan zegt de andere knop dat eerst dat voorstel beantwoord moet zijn.

**Standen**

- **Er loopt een voorstel over dagen en tijden.** Wat hij voorstelde naast wat er gevraagd was, en dat het bij het bedrijf ligt. Of wat het bedrijf terug voorstelde, met Akkoord en Afwijzen.
- **Een deel geaccepteerd.** Al geaccepteerd, met de shifts die hij nam.
- **Wacht op je akkoord over tijden.** Het bedrijf wijzigde een shift nadat hij accepteerde (J1). De oude en de nieuwe tijden naast elkaar, met Akkoord, Kan ik niet en Ander voorstel. Akkoord: de nieuwe tijden gelden. Kan ik niet: die shift gaat van zijn klus en de plek komt open. Was het zijn laatste shift, dan vraagt de pagina eerst of hij de klus wil laten vallen; dat is Ik kan toch niet, met het verplichte bericht (F4). Tot hij antwoordt, gelden de oude tijden en staat zijn plek in Inplannen als Wacht op akkoord over tijden. Antwoorden kan tot de shift begint; daarna gelden de oude tijden en beslist de planner of hij de plek houdt (J2 5).
- **De planning is bevestigd.** Bij zijn shifts staat Bevestigd (J2), zodra de planner hem vastlegt. Zijn dossier en de handtekening houden dat niet tegen: de klus gaat ook door zonder. Bij Je dossier zegt een ? dat het dossier werk van het bedrijf is (O.51, 3.199).
- **Toegewezen uit een uitvraag.** Al geaccepteerd, met de shifts waarop hij is toegewezen (E15).
- **De snelle route** werkt met alle shifts tegelijk. Vinkt hij een shift uit, of stelt hij andere tijden voor, dan gaat de klus verder via de gewone route, net als wanneer hij de intake niet bevestigt.

Na het accepteren is het blok Je shifts hetzelfde als op F4, met de stand per shift.

**Wat verder belangrijk is**

- **Andere tijden veranderen de afspraken niet.** De prijs blijft die van de klus; een shift heeft geen eigen tarief (J1 8). Wil hij door langere shifts een andere prijs, dan is dat een voorstel over de afspraken (KE-24).
- **Het bedrijf wijzigt de afspraken van een verstuurde klus nog steeds niet** (KE-15): het annuleert en nodigt opnieuw uit. De shifts kan het wel wijzigen, maar alleen met zijn akkoord.
- **In de mail over een gewijzigde shift** staan de shift en de nieuwe tijden, nooit een prijs.

**Gegevens**

`get-job-by-token` geeft de shifts van zijn klus, met begin, eind en rol, en niets over anderen. `respond-to-booking` neemt de gekozen shifts. Nieuw in stap P.4, de namen zijn een voorstel: `shift_assignments` (J2), voor een zzp'er met de klus en, als een afgesproken tijd afwijkt van de shift, zijn eigen begin en eind; `shift_proposals` met hun regels (per shift andere tijden, kan niet, of een dag erbij), van de zzp'er of van het bedrijf; en de edge functions `propose-shift-times` en `respond-to-shift-proposal`. Elke overgang loopt via een functie in de database of een edge function.

**Open punten**

1. **De shifts in de opdrachtbevestiging.** PL-4 zegt dat wat is afgesproken in de opdrachtbevestiging komt. Het sjabloon (`docs/sjablonen/opdrachtbevestiging.md` 3) noemt alleen de periode. Voorstel: de bevestiging noemt de periode, van de eerste tot de laatste shift. Een akkoord op andere tijden binnen die periode legt Kordis vast in de klus, met het tijdstip van beide kanten. Valt een shift na het tekenen buiten de periode, dan komt er een nieuwe bevestiging om te tekenen. Een vraag voor de jurist.
2. **De tijdzone van een shift.** ARCHITECTUUR (Tijdzone in de browser) toont een moment in de tijdzone van de gebruiker. Voor een shift in het buitenland is de tijd ter plaatse duidelijker. Voorstel: een shift toont de tijd van de plaats van het werk, met de tijdzone erbij als die niet die van Nederland is.
3. **De melding bij de prijs** rekent met de uren per dag uit de afspraak. Met shifts zijn de werkelijke uren bekend. Dit nemen we mee als het officiele bedrag er is (open punt 3 hierboven).

## 11. In E (O.36, 30-12)

De vorm van `proef/sven/klus.html` op de werking van vandaag.

- De kop van de andere linkpagina's: de initialen van het bedrijf, {orgName} nodigt je uit voor {projectName}, dan rol · dagen · plaats op een regel, en zolang de klus wacht wat er gevraagd wordt. De titel staat in de tab.
- Links Je shifts, per dag een kop en per shift de tijden, de plek, de rol en de stand; dan De afspraken. Je rol alleen bij meer dan een rol; anders staat de rol in de kop.
- Rechts Op de werkplek (de plek en de contactpersoon) en Certificaten. Op een telefoon onder de afspraken.
- Onderaan de vaste balk. Zolang de klus wacht: om te accepteren heb je een account nodig · tot wanneer de link geldt, met Afwijzen en Log in om te accepteren of Account maken als zzp'er. Bij een geaccepteerde klus: Afmelden voor shifts, dat naar inloggen gaat. Een klus die niet meer wacht, heeft geen Accepteren en geen Afwijzen.
- In de app (F4) zijn de shifts per dag en Op de werkplek dezelfde onderdelen.
- Wat de proef nog meer toont (Wat er nu van je gevraagd wordt, het dossier, documenten, de telefoon van de projectleider, de Projectchat, afmelden met iemand voordragen, Ik kan toch niet en wisselen) vraagt een sessie en gegevens die de link niet geeft. Dat komt in O.51, O.71 en O.72.

### Welke mails naar `/klus/` leiden

| Mail | Wanneer | Zonder account te zien en te doen | Pas na inloggen |
|---|---|---|---|
| `job.invite`, `job.inviteShifts` | het bedrijf nodigt je uit voor een klus | de klus, de shifts, de afspraken en de certificaten; Afwijzen | Accepteren, Andere afspraken voorstellen |
| `job.reminder` | de uitnodiging wacht nog op je antwoord | als hierboven | als hierboven |
| `job.cancelled` | het bedrijf zegt de klus af en je hebt nog geen account (met een account gaat de mail naar F4) | dat de klus is afgezegd | |

Met een account en ingelogd gaat de link altijd door naar F4.

## Klaar wanneer

Een zzp'er die Kordis niet kent, kan op zijn telefoon in een minuut de klus en de afspraken lezen en accepteren, en heeft na het accepteren een lijst met precies wat er van hem nog nodig is.
