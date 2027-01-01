# KORDIS-TEKSTEN, deel 2g: de app, Planning (het project en de zzp'er)

**Versie:** 1.2 (concept) | **Datum:** 27-12-2026 | **Status:** ter beoordeling. 1.1: het project in drie stappen (P.9a). 1.2: Uitvragen en akkoord in Inplannen (U.1, hoofdstuk 3a en 3b)

De teksten voor Planning in de kern (BOUWPLAN fase MP, stap P.3), deel A: wat gedeeld is, Dagen (J1), Inhuur (J2), het Planbord (J5), Eigen personeel (J6), en wat Planning verandert aan de pagina's van het bedrijf en de zzp'er. Deel B (`claude/KORDIS-TEKSTEN-APP-MPB.md`) heeft de chat, de berichten, de terugblik, crew leveren en de meldingen. De mails staan in `claude/KORDIS-TEKSTEN-MAILS.md` hoofdstuk 8b.

De regels uit de eerdere delen gelden. Daarbij voor Planning:

1. **De woorden van de vloer.** Shift, opbouw, show, afbouw, plek, crew. Een shift heeft een begin en een eind.
2. **Nodig is een aantal mensen, geen bedrag.** Geen tekst zet geld naast een shift. De prijs blijft die van de klus.
3. **Kordis stelt niemand voor.** Geen aanbevolen, beste, past het best of eerst. Een lijst staat op naam.
4. **Bezet zegt van buiten het eigen bedrijf nooit waarom.** Niet welk project van een ander, niet wat er in iemands eigen agenda staat.
5. **Afgemeld, zonder reden.** Geen tekst noemt ziek, gezondheid of een reden. Wie zich afmeldt, hoeft niets uit te leggen (ARCHITECTUUR 3.90).
6. **Terugblik, niet beoordeling.** De beoordeling is in het dossier het oordeel over de arbeidsrelatie. Wat planner en zzp'er na afloop over het werk zeggen, heet Terugblik.
7. **Een toeslag is ook een prijs.** Hij staat niet in een melding en niet in een mail.

Tussen accolades staat wat de app invult: `{name}`, `{date}`, `{start}`, `{end}`. `{shift}` is de naam van de shift, zoals opbouw; waar de dag erbij hoort, staat `{date}` apart.

---

## 1. Gedeeld

### Het menu (`app.nav`)

| Sleutel | Tekst |
|---|---|
| `app.nav.planBoard` | Planbord |
| `app.nav.messages` | Berichten |
| `app.nav.group.crew` | Crew leveren |
| `app.nav.crewRequests` | Aanvragen |
| `app.nav.crew` | Crew |

### De stappen van het project (`project.steps`)

| Sleutel | Tekst |
|---|---|
| `project.steps.label` | Stappen van dit project |
| `project.steps.team` | Inplannen |
| `project.steps.roles.done_one` | {count} rol |
| `project.steps.roles.done_other` | {count} rollen |
| `project.steps.roles.empty` | Nog geen rollen |
| `project.steps.project.done` | {roles}, {days} met {shifts} |
| `project.steps.project.noShifts` | {roles}, nog geen shifts |
| `project.steps.team.done` | {filled} van de {total} plekken bezet |
| `project.steps.confirmed` | Planning bevestigd op {date} |
| `project.steps.confirmed.link` | Naar Inplannen |

### Het project (E4)

| Sleutel | Tekst |
|---|---|
| `project.tab.team` | Inplannen |
| `project.section.roles` | Rollen |
| `project.section.days` | Dagen en shifts |
| `project.tab.chat` | Chat |
| `project.action.plan` | Iemand inplannen |
| `project.count.slots` | {filled} van de {total} plekken bezet, {asked} gevraagd, {open} open |
| `project.menu.duplicate` | Dupliceren |

`project.count` blijft voor de dossiers. Bij een project met shifts staan de twee tellingen naast elkaar, zonder kleur.

### De tabs van een project (31-12, O.46)

De vierde tab heet Dossiers, zoals in de proef; tot 31-12 heette hij Rond maken. Bij Inplannen, Dossiers en Chat staat een getal als het groter is dan nul. De tekst is voor een schermlezer.

| Sleutel | Tekst |
|---|---|
| `project.tab.count.open_one` | {count} open plek |
| `project.tab.count.open_other` | {count} open plekken |
| `project.tab.count.waiting_one` | {count} wacht op jou |
| `project.tab.count.waiting_other` | {count} wachten op jou |
| `project.tab.count.unread_one` | {count} ongelezen bericht |
| `project.tab.count.unread_other` | {count} ongelezen berichten |

### De planning in vier stappen (27-12, P.24)

Sinds 27-12 heeft het project vier stappen: Opzet, Uitvragen, Inplannen en Rond maken (ARCHITECTUUR 3.134). `project.steps.team` heet nu Inplannen, `project.steps.dossiers` Rond maken. Bevestigen staat in Rond maken; een zzp'er bevestig je pas als zijn dossier is afgerond. De nieuwe sleutels staan hieronder; de tekst bij de vraag van een stap staat in de tegel.

| Sleutel | Tekst |
|---|---|
| `project.steps.ask` | Uitvragen |
| `project.steps.ask.question` | Wie kan er? |
| `project.steps.next.ask` | Volgende: uitvragen |
| `team.plan.ask` | Nog mensen nodig? Vraag ze uit bij Uitvragen. |
| `team.plan.ask.action` | Naar Uitvragen |

#### Een handtekening die nog komt en een voorgedragen vervanger (R.4, ARCHITECTUUR 3.139 en 3.199)

Wie op een plek staat, is vast zodra de planner hem vastlegt; zijn dossier en de handtekening lopen ernaast (O.51). Bij Dossiers staat wie de opdrachtbevestiging nog moet tekenen. Herinneren is er voor eigenaar en planner, niet voor de projectleider. Een voorstel van een zzp'er die zich afmeldt, staat op de plek en in Wat op je wacht; of de vervanger al in je netwerk zit, zie alleen jij.

| Sleutel | Tekst |
|---|---|
| `people.waiting.signature.action` | Herinneren |
| `team.waiting.replacement_one` | {name} draagt {replacement} voor op {count} shift |
| `team.waiting.replacement_other` | {name} draagt {replacement} voor op {count} shifts |
| `team.replacement.invite` | Uitnodigen |
| `team.replacement.decline` | Dit keer niet |
| `team.replacement.declined` | {name} hoort dat je zelf een vervanger kiest. |
| `team.replacement.lapsed` | De shifts van dit voorstel zijn begonnen. |
| `team.replacement.decided` | Over dit voorstel is al beslist. |
| `job.chainReplacement.title` | {name}, die met jou meekomt, draagt {replacement} voor |
| `job.chainReplacement.body_one` | Voor {count} shift. Jij kiest of je {replacement} uitnodigt. |
| `job.chainReplacement.body_other` | Voor {count} shifts. Jij kiest of je {replacement} uitnodigt. |
| `job.chainReplacement.invite` | Uitnodigen |
| `job.chainReplacement.decline` | Dit keer niet |
| `job.chainReplacement.declined` | {name} hoort dat je zelf een vervanger kiest. |
| `job.chainReplacement.lapsed` | De shifts van dit voorstel zijn begonnen. |
| `job.chainReplacement.decided` | Over dit voorstel is al beslist. |

`team.plan.confirm`, `team.plan.confirm.action` en `team.confirm.waitingDossier` vervallen in O.51: vastleggen staat los van het dossier (ARCHITECTUUR 3.199).

`team.ask.*` en `team.crew.more.*` vervallen in U.8: de stap Uitvragen gebruikt sinds U.1 de sleutels `ask.*` (hoofdstuk 3a).

### Het project in drie stappen (25-12, P.9a)

Het project heeft sinds 25-12 drie stappen: Opzet, Inhuur en Dossiers (E4, ARCHITECTUUR 3.101). Elke stap is een tegel met een nummer, een naam, een vraag, de stand in woorden en, als er iets op je wacht, een getal. De tellingen staan alleen in de tegels; de kop van het project heeft er geen. De oude sleutels blijven tot de bouw in P.9b, zodat `npm run texts` blijft kloppen.

| Sleutel | Tekst | Vervangt bij de bouw |
|---|---|---|
| `project.steps.setup` | Opzet | `project.steps.project`, `project.tab.project` |
| `project.steps.dossiers` | Dossiers | `project.tab.people` |
| `project.steps.number` | Stap {number} | |
| `project.steps.setup.question` | Wat heb je nodig? | |
| `project.steps.team.question` | Wie komt er? | |
| `project.steps.dossiers.question` | Is het geregeld? | |
| `project.steps.team.hired_one` | {count} persoon ingehuurd | |
| `project.steps.team.hired_other` | {count} mensen ingehuurd | |
| `project.steps.team.nobody` | Nog niemand ingehuurd | `project.steps.team.empty` |
| `project.steps.dossiers.none` | Nog geen dossiers | |
| `project.section.people` | Mensen en hun dossier | |
| `project.section.documents` | Documenten | `project.tab.documents` |
| `project.section.abroad` | Buitenland | `project.tab.abroad` |
| `project.section.chain` | Keten | `project.tab.chain` |

`project.steps.team`, `project.steps.confirmed`, `project.steps.project.done` en `project.steps.project.noShifts` blijven en staan nu in de tegels. `project.action.days` vervalt: Opzet heeft als primaire actie Rol toevoegen of Volgende: inhuur (E4 4).

**Dossiers (E4.1, naamruimte `people`).**

| Sleutel | Tekst | Vervangt bij de bouw |
|---|---|---|
| `people.waiting.title` | Wat op je wacht | |
| `people.notHere.link` | Naar Inplannen | |
| `people.parties.band.title` | Los van de planning. | O.53a |
| `people.parties.band.body` | Wie op een plek staat, houdt die plek, ook als zijn dossier nog niet af is. Rond alles af voor de eerste shift op {day}. | O.53a |
| `people.parties.band.days_one` | Nog een dag | O.53a |
| `people.parties.band.days_other` | Nog {count} dagen | O.53a |
| `people.parties.band.today` | Vandaag | O.53a |
| `people.parties.task.complete` | Rond het dossier met {name} af | O.53a |
| `people.parties.task.complete.body` | De antwoorden van de rol staan klaar. Je leest ze na en bevestigt in een keer. | O.53a |
| `people.parties.task.lock` | Leg het dossier met {name} vast | O.53a |
| `people.parties.task.lock.body` | Afgerond. Je legt vast en tekent in een keer; {name} krijgt het verzoek. | O.53a |
| `people.parties.task.none` | Er wacht nu niets op jou. | O.53a |
| `people.parties.stand.title` | Hoe het staat | O.53a |
| `people.parties.stand.round` | Rond | O.53a |
| `people.parties.stand.round.body` | vastgelegd en door allebei getekend | O.53a |
| `people.parties.stand.mine` | Bij jou | O.53a |
| `people.parties.stand.mine.body` | afronden of vastleggen | O.53a |
| `people.parties.stand.documents` | Documenten open | O.53a |
| `people.parties.stand.documents.body_one` | van een persoon | O.53a |
| `people.parties.stand.documents.body_other` | van {count} mensen | O.53a |
| `people.parties.title` | Per partij | O.53a |
| `people.parties.sub` | met wie jij afspraken hebt | O.53a |
| `people.parties.count` | {round} van {total} rond | O.53a |
| `people.parties.col.who` | Wie | O.53a |
| `people.parties.col.terms` | Afspraken | O.53a |
| `people.parties.col.terms.tip` | Wat iemand betaald krijgt en de andere voorwaarden. Een vaste afspraak geldt altijd; je hoeft hem niet opnieuw te maken. De opdrachtbevestiging zet ze op een rij voor dit project. | O.53a |
| `people.parties.col.documents` | Documenten | O.53a |
| `people.parties.col.documents.tip` | Wat je van iedereen op je locatie nodig hebt, zoals de RI&E. Bij iemand met mensen gaat het via hem: hij stuurt het door, jij ziet per persoon of het getekend is. | O.53a |
| `people.parties.col.file` | Zzp-vastlegging | O.53a |
| `people.parties.col.file.tip` | Alleen bij een zzp'er met wie jij werkt. Je rondt af, legt vast en jullie tekenen, voor de start. Heb je het al eens gedaan, dan vraagt Kordis alleen wat er voor dit project anders is. | O.53a |
| `people.parties.who.shifts_one` | zzp'er · een shift | O.53a |
| `people.parties.who.shifts_other` | zzp'er · {count} shifts | O.53a |
| `people.parties.who.none` | zzp'er · nog niet ingepland | O.53a |
| `people.parties.who.signedOff` | zzp'er · afgemeld | O.53a |
| `people.parties.who.people_one` | zzp'er met mensen · een persoon | O.53a |
| `people.parties.who.people_other` | zzp'er met mensen · {count} mensen | O.53a |
| `people.parties.terms.standing` | Vaste afspraak | O.53a |
| `people.parties.terms.standing.body` | geldt voor dit project | O.53a |
| `people.parties.terms.standing.people` | ook voor wie meekomt | O.53a |
| `people.parties.terms.deviates` | met iets anders voor dit project | O.53a |
| `people.parties.terms.own` | Afspraak voor dit project | O.53a |
| `people.parties.terms.own.body` | alleen voor deze klus | O.53a |
| `people.parties.docs.count` | {signed} van {total} | O.53a |
| `people.parties.docs.none` | Geen | O.53a |
| `people.parties.docs.none.body` | niets te tekenen | O.53a |
| `people.parties.docs.signed` | getekend | O.53a |
| `people.parties.docs.open` | {titles} nog niet | O.53a |
| `people.parties.file.complete` | Jij: afronden | O.53a |
| `people.parties.file.previous` | vorige keer op {date} | O.53a |
| `people.parties.file.first` | de eerste keer | O.53a |
| `people.parties.file.lock` | Afgerond | O.53a |
| `people.parties.file.lock.body` | nog vastleggen | O.53a |
| `people.parties.file.locked` | Vastgelegd | O.53a |
| `people.parties.file.locked.body` | wacht op de handtekening van {name} | O.53a |
| `people.parties.file.round` | Rond | O.53a |
| `people.parties.file.round.body` | vastgelegd en getekend op {date} | O.53a |
| `people.parties.file.planner` | Bij de planner | O.53a |
| `people.parties.file.planner.body` | afronden of vastleggen | O.53a |
| `people.parties.file.signedOff` | Afgemeld | O.53a |
| `people.parties.file.signedOff.body` | wacht niet meer op jou | O.53a |
| `people.parties.action.complete` | Afronden | O.53a |
| `people.parties.action.lock` | Vastleggen | O.53a |
| `people.parties.action.open` | Dossier | O.53a |
| `people.parties.footer` | Eigen medewerkers en de mensen van een leverancier hebben hier geen dossier met jou. Ze staan in Inplannen. | O.53a |
| `people.parties.empty.title` | Nog niemand met een dossier | O.53a |
| `people.parties.empty.body` | Een dossier begint als een zzp'er ja zegt op je uitvraag. Wie nog niet antwoordde, zie je in Uitvragen. | O.53a |
| `people.parties.empty.action` | Naar Uitvragen | O.53a |
| `people.parties.via.title` | Via {name} | O.53a |
| `people.parties.via.tip` | {name} is verantwoordelijk voor wie meekomt. Hun afspraken en hun zzp-vastlegging regelt {name} met hen. Jij ziet alleen of jouw documenten getekend zijn. Herinneren gaat via {name}. | O.53b |
| `people.parties.via.open` | {titles} nog niet | O.53a |
| `people.parties.documents.toSetup` | Naar Opzet | O.53a |
| `people.parties.documents.add` | Een document toevoegen doe je in Opzet. | O.53a |
| `people.parties.ready.sub` | zzp'er · nog niet ingepland | O.53b |
| `people.parties.ready.note` | {name} zei ja en staat nog niet op een plek. Je kunt het dossier al klaarzetten, ook voor je {name} inplant. {name} ziet het pas als je vastlegt. | O.53b |
| `people.parties.ready.note.terms` | {name} vraagt andere voorwaarden voor deze uitvraag. Je kunt het dossier al klaarzetten, ook voor je {name} inplant. Over de voorwaarden beslis je in Uitvragen. | O.53b |
| `people.parties.ready.note.done` | Het dossier van {name} staat klaar, met de antwoorden van de rol. Het is rond zodra je {name} inplant en vastlegt. | O.53b |
| `people.parties.ready.note.role` | {role} heeft nog open vragen. Loop ze eerst na, dan kun je het dossier klaarzetten. | O.53b |
| `people.parties.ready.note.mixed` | {name} zei ja op rollen met een andere vragenlijst. Klaarzetten kan dan niet; het dossier komt als je {name} inplant en vastlegt. | O.53b |
| `people.parties.ready.role` | Vragen nalopen | O.53b |
| `people.parties.ready.action` | Klaarzetten | O.53b |
| `people.parties.ready.prepared` | Klaargezet | O.53b |
| `people.parties.ready.toast` | Het dossier van {name} staat klaar. {name} ziet het pas als je vastlegt. | O.53b |
| `people.parties.ready.error.gone` | {name} staat al op een plek of zegt niet meer ja. Kijk in Uitvragen. | O.53b |
| `people.parties.ready.error.role` | Loop eerst de vragen van {role} na. | O.53b |
| `people.parties.via.remind` | Herinner {name} | O.53b |
| `people.parties.via.reminded` | {name} krijgt een herinnering voor {names}. | O.53b |
| `people.parties.via.recent` | Je hebt {name} vandaag al een herinnering gestuurd. Morgen kan het weer. | O.53b |
| `people.parties.stand.beforeStart` | Twee dagen voor de eerste shift krijg je een melding als er nog iets open is. | O.53b |

De knoppen Afronden, Bekijk en leg vast, Herinner en Dossier, en de standen, zijn de bestaande van `status.step` en `people`. `people.filter.*` vervalt: de lijst is per rol, met Wat op je wacht bovenaan (E4.1 10).

**Inhuur, het deel uit Mensen (J2, naamruimte `team`).**

| Sleutel | Tekst | Vervangt bij de bouw |
|---|---|---|
| `team.waiting.draft` | De klus van {name} staat nog in concept | |
| `team.waiting.draft.action` | Verder | |
| `team.waiting.termsProposal` | {name} stelt andere afspraken voor | |
| `team.hireWithoutShifts` | Persoon inhuren zonder shifts | `project.menu.hire` |
| `team.person.toDossiers` | Naar Dossiers | |
| `team.person.open` | Shifts en klus | |
| `team.noDays.link.setup` | Naar Opzet | `team.noDays.link` |

De groep crew gebruikt `people.crew.title` (Crew van {supplier}). De stand van een klus en zijn knop zijn de bestaande van `status.step` en `people`, en Annuleren is het bestaande venster (`people.cancel.*`).

**Elders.**

| Sleutel | Tekst | Vervangt bij de bouw |
|---|---|---|
| `dossier.lock.unmailed.dossiers` | Het dossier is vastgelegd. De mail aan {name} is niet aangekomen. Probeer het later opnieuw met Herinner in Dossiers. | `dossier.lock.unmailed` |
| `hire.role.abroad.dossiers` | Werkland: {country}. Na het versturen zie je bij Dossiers, onder Buitenland, wat er geregeld moet worden. | `hire.role.abroad` |
| `chain.open.team` | Bekijk in Inplannen | `chain.open` |

`roles.row.hire` vervalt: inhuren voor een rol gebeurt in Inhuur (E4.6). `abroad.none.title` en `abroad.none.body` vervallen: Buitenland staat er alleen als het speelt. De knoppen in de mails blijven; hun links gaan in P.9b naar de nieuwe adressen (E4 6).

### De stand van een plek (`status.slot`)

Voor Inhuur (J2), het Planbord (J5), de kop van het project (E4) en een aanvraag (J12). De lijst volgt J2 3.

| Sleutel | Woord | Telt als |
|---|---|---|
| `status.slot.open` | Open | open |
| `status.slot.invited` | Uitgenodigd | gevraagd |
| `status.slot.inquired` | Uitgevraagd | gevraagd |
| `status.slot.requested` | Aangevraagd | gevraagd |
| `status.slot.employee` | Medewerker | bezet |
| `status.slot.accepted` | Geaccepteerd | bezet |
| `status.slot.awaiting_times` | Wacht op akkoord over tijden | bezet |
| `status.slot.crew` | Crew van een leverancier | bezet |
| `status.slot.crew_change` | Wijziging bij de leverancier | bezet |
| `status.slot.provisional` | Voorlopig | bezet |
| `status.slot.signed_off` | Afgemeld | open |

| Sleutel | Tekst |
|---|---|
| `status.slot.count` | {filled} bezet, {asked} gevraagd, {open} open |
| `status.slot.over` | {count} te veel |
| `status.slot.clash` | Botsing |
| `status.slot.clash.busy` | Bezet op deze tijd |
| `status.slot.clash.ownProject` | Staat op deze tijd al op {project} |
| `status.slot.missing` | Er ontbreekt een vereist certificaat |

### De stand van een shift voor wie erop staat (`status.shift`)

Voor de zzp'er (D2, F4), de medewerker en het crewlid (G1). De woorden volgen F4 10.

| Sleutel | Woord |
|---|---|
| `status.shift.waiting` | Wacht op je antwoord |
| `status.shift.proposal_sent` | Je voorstel ligt bij het bedrijf |
| `status.shift.unconfirmed` | Nog niet bevestigd |
| `status.shift.confirmed` | Bevestigd |
| `status.shift.awaiting_times` | Wacht op je akkoord over tijden |
| `status.shift.signed_off` | Afgemeld |
| `status.shift.removed` | Vervallen op {date} |

### Een shift in een regel (`shift`)

| Sleutel | Tekst |
|---|---|
| `shift.line` | {name}, {start} tot {end} |
| `shift.line.nextDay` | {name}, {start} tot {end} de volgende dag |
| `shift.role` | als {role} |
| `shift.count_one` | {count} shift |
| `shift.count_other` | {count} shifts |
| `shift.days_one` | {count} shift op {from} |
| `shift.days_other` | {count} shifts, {from} tot en met {to} |
| `shift.days.sameDay` | {count} shifts op {from} |
| `shift.availability.free` | Kan |
| `shift.availability.busy` | Bezet |
| `shift.availability.unknown` | Onbekend |
| `shift.signOff` | Afmelden voor deze shift |
| `shift.signOff.title` | Afmelden voor {shift} |
| `shift.signOff.body` | Het bedrijf krijgt een melding en de plek komt open. Je hoeft niet te zeggen waarom. |
| `shift.signOff.confirm` | Afmelden |
| `shift.signOff.done` | Je bent afgemeld voor deze shift. |
| `shift.signOff.crew` | Je leverancier krijgt een melding en kiest wie je plek overneemt. Je hoeft niet te zeggen waarom. |

---

## 2. Dagen (J1, `days`)

Sinds O.47a (31-12) staan de dagen in de kaart Dagen en shifts van Opzet, als regels die openklappen. Een aantal wijzig je in de shift zelf.

### De pagina

| Sleutel | Tekst |
|---|---|
| `days.tip` | Elke dag van de periode staat er. Een shift zet je op een of meer dagen tegelijk. Het aantal per rol pas je in de shift zelf aan. |
| `days.count.slots_one` | {count} plek |
| `days.count.slots_other` | {count} plekken |
| `days.day.title` | {weekday} {date} |
| `days.day.noWork` | Geen werk op deze dag |
| `days.empty.meta` | Geen werk op {count} dagen |
| `days.day.standing` | {shifts} · {filled} van {total} staan |
| `days.noRoles` | Er zijn nog geen rollen. Voeg eerst een rol toe. Daarna zet je hem op een shift. |
| `days.archived` | Dit project staat in het archief. Je kunt de dagen lezen, niet aanpassen. |
| `days.closed` | Je kunt de dagen lezen. Aanpassen kan weer als je abonnement loopt. |
| `days.closed.link` | Naar Modules en abonnement |

`project.setup.counts` is opgebouwd uit `project.steps.roles.done_*`, `shift.count_*` en `days.count.slots_*`, zodat er nooit 1 shifts staat.

### Een shift

| Sleutel | Tekst |
|---|---|
| `days.shift.add` | Shift toevoegen |
| `days.shift.addDay` | Shift op deze dag |
| `days.shift.addDay.label` | Shift toevoegen op {day} |
| `days.shift.add.many` | Shift toevoegen op {count} dagen |
| `days.shift.add.done_one` | De shift staat op die dag. |
| `days.shift.add.done_other` | De shift staat op {count} dagen. |
| `days.shift.edit` | Shift wijzigen |
| `days.shift.edit.label` | {shift} op {day} wijzigen |
| `days.shift.edit.counts` | De aantallen per rol pas je in de shift zelf aan. |
| `days.shift.times` | {start} tot {end} |
| `days.shift.times.nextDay` | {start} tot {end} de volgende dag |
| `days.shift.filled` | {filled} van de {total} plekken bezet |
| `days.shift.name` | Naam van de shift |
| `days.shift.name.hint` | Bijvoorbeeld opbouw, show of afbouw. |
| `days.shift.earlier` | Eerder gebruikt |
| `days.shift.start` | Begin |
| `days.shift.end` | Eind |
| `days.shift.end.nextDay` | Eindigt de volgende dag. De shift hoort bij de dag waarop hij begint. |
| `days.shift.end.error` | Het eind is gelijk aan het begin. Kies een ander eind. |
| `days.shift.needs` | Wie er nodig is |
| `days.shift.needs.zero` | Zet bij minstens een rol een aantal. |
| `days.shift.needs.none` | Nog geen rollen bij deze shift. Zonder rollen heeft hij geen open plekken. |
| `days.shift.days` | Op welke dagen |
| `days.shift.days.all` | Alle dagen |
| `days.shift.days.none` | Kies minstens een dag. |
| `days.shift.save.done` | De shift is opgeslagen. |
| `days.shift.duplicate.title` | {shift}, {times}, staat al op {days}. |
| `days.shift.duplicate.body` | Wijzig die shift als je meer mensen of een andere rol nodig hebt. Zo komt hij er niet twee keer op. |
| `days.shift.duplicate.go` | Naar de shift op {day} |

### Een rol en zijn aantal op een shift

| Sleutel | Tekst |
|---|---|
| `days.shift.role.add` | Rol |
| `days.shift.role.count` | Aantal {role} |
| `days.shift.role.from` | van de rol: {count} |
| `days.shift.role.title` | Rol op deze shift |
| `days.shift.role.body` | {day} · {shift}, {times}. Kies welke rol erbij komt en met hoeveel mensen. |
| `days.shift.role.none` | Alle rollen van het project staan al op deze shift. Heb je een andere rol nodig, zet hem dan eerst bij Rollen. |
| `days.shift.role.toProject` | Rol toevoegen aan het project |
| `days.shift.role.confirm_one` | Op de shift zetten |
| `days.shift.role.confirm_other` | {count} rollen op de shift zetten |
| `days.shift.role.done_one` | {roles} staat op {shift}. Vraag er mensen voor in Uitvragen. |
| `days.shift.role.done_other` | {roles} staan op {shift}. Vraag er mensen voor in Uitvragen. |
| `days.shift.low.title` | Minder plekken voor {role}? |
| `days.shift.low.body_one` | Op {shift} rekent {count} persoon op een plek als {role}: die staat erop of zei ja. |
| `days.shift.low.body_other` | Op {shift} rekenen {count} mensen op een plek als {role}: ze staan erop of zeiden ja. |
| `days.shift.low.next` | Er blijven {slots} over. Niemand valt nu af en niemand krijgt nu bericht. In Inplannen kies je wie blijft. |
| `days.shift.low.next.none` | De rol gaat van de shift af. Niemand krijgt nu bericht. |
| `days.shift.low.confirm` | Aantal wijzigen |
| `days.shift.held.title` | Er staan nog mensen op deze rol |
| `days.shift.held.body` | Haal eerst in Inplannen iedereen van {role} op {shift} af. Daarna kun je de rol van de shift halen. |
| `days.shift.held.go` | Naar Inplannen |
| `days.shift.count.error` | Het aantal is niet opgeslagen. Het oude aantal staat er weer. |

### Shifts van een dag kopiëren

| Sleutel | Tekst |
|---|---|
| `days.copy` | Kopiëren naar andere dagen |
| `days.copy.label` | Shifts van {day} kopiëren naar andere dagen |
| `days.copy.title` | Shifts van {day} kopiëren |
| `days.copy.what` | Dit komt mee, met dezelfde tijden en aantallen: |
| `days.copy.days` | Naar welke dagen |
| `days.copy.there` | staat er al |
| `days.copy.note` | Op de nieuwe shifts staat nog niemand. Je vraagt er mensen voor in Uitvragen. Een shift die er met dezelfde naam en tijden al staat, komt er niet dubbel op. |
| `days.copy.none` | Kopiëren |
| `days.copy.confirm_one` | Kopiëren naar {count} dag |
| `days.copy.confirm_other` | Kopiëren naar {count} dagen |
| `days.copy.done_one` | {count} shift toegevoegd op {days}. Vraag er mensen voor in Uitvragen. |
| `days.copy.done_other` | {count} shifts toegevoegd op {days}. Vraag er mensen voor in Uitvragen. |

### De balk en de kaarten van Opzet

| Sleutel | Tekst |
|---|---|
| `project.setup.ready` | Opzet staat |
| `project.setup.counts` | {roles}, {shifts}, {slots} |
| `project.setup.questions_one` | {count} vraag van {role} nog na te lopen |
| `project.setup.questions_other` | {count} vragen van {role} nog na te lopen |
| `project.setup.questions.roles` | {count} vragen nog na te lopen |
| `project.setup.noRoles` | Nog geen rollen |
| `project.setup.noRoles.next` | begin met een rol |
| `project.setup.noShifts` | Nog geen shifts |
| `project.setup.noShifts.next` | zet je rollen op een dag |
| `project.setup.tip.roles` | Een rol is een taak op dit project, met zijn certificaten, zijn aantal per shift en de antwoorden op de elf vragen. Die antwoorden komen in het dossier van iedereen in die rol. |
| `project.facts.title` | Project |
| `project.facts.where` | Waar |
| `project.facts.leads` | Wie er leidt |
| `project.facts.leads.tip` | De projectleider stuurt dit project aan in Kordis. Het contact op locatie is wie de mensen op de dag bellen. |
| `project.facts.leads.none` | Nog niemand gekozen. |
| `project.facts.both` | Projectleider en contact op locatie |
| `project.facts.lead` | Projectleider |
| `project.facts.contact` | Contact op locatie |

### Verplaatsen en laten vervallen (O.47b)

Elke wijziging van een dag of een tijd gaat eerst langs een venster met Was en Wordt en wie het raakt. Daarna krijgt elke persoon een mail (TEKSTEN-MAILS 8b).

| Sleutel | Tekst |
|---|---|
| `days.day.add` | Dag toevoegen |
| `days.day.add.body` | De nieuwe dag begint zonder shifts. |
| `days.day.add.which` | Welke dag |
| `days.day.add.after` | na de laatste dag |
| `days.day.add.before` | voor de eerste dag |
| `days.day.add.confirm` | Toevoegen |
| `days.day.add.done` | De dag staat erbij. Er gaat geen bericht uit. |
| `days.day.move` | Dag verplaatsen |
| `days.day.move.label` | {day} verplaatsen |
| `days.day.move.body` | Alle shifts van deze dag gaan mee, op dezelfde tijden. |
| `days.day.move.to` | Naar welke dag |
| `days.day.move.taken` | {shift}, {times}, staat al op {day}. Kies een andere dag, of wijzig die shift. |
| `days.day.move.outside` | Deze dag valt buiten de periode. Het project loopt dan van {from} tot {to}. |
| `days.day.move.inside` | De shifts komen erbij op {day}. |
| `days.day.drop` | Dag laten vervallen |
| `days.day.drop.label` | {day} laten vervallen |
| `days.day.drop.was` | {day}, {shifts} |
| `days.day.drop.gone` | De dag is weg |
| `days.day.drop.stays` | Geen werk op deze dag. De dag blijft staan, want het project loopt door. |
| `days.day.drop.only` | Dit is de enige dag. Archiveer of verwijder het project als het niet doorgaat. |
| `days.day.drop.empty` | Deze dag is al leeg. Hij blijft staan omdat het project ervoor en erna doorloopt. |
| `project.move` | Verplaatsen |
| `project.move.title` | Project verplaatsen |
| `project.move.body` | Alle shifts schuiven evenveel dagen mee, op dezelfde tijden. |
| `project.move.begun` | Shifts die al begonnen zijn, blijven staan. |
| `project.move.to` | Nieuwe eerste dag |
| `days.move.period` | Het project loopt dan van {from} tot {to}. |
| `days.move.other` | Kies een andere dag. |
| `days.move.look` | Bekijk wat er verandert |
| `days.shift.day` | Dag |
| `days.shift.edit.people` | Er staan mensen op of ze zijn gevraagd. Je ziet eerst wie het raakt. |
| `days.shift.edit.nameOnly` | Alleen een andere naam? Dan gaat er geen bericht uit. |
| `days.shift.at` | {shift}, {day}, {times} |
| `days.remove` | Shift weghalen |
| `days.remove.gone` | De shift is weg |

### Het venster Wat verandert er voor wie

| Sleutel | Tekst |
|---|---|
| `days.impact.was` | Was |
| `days.impact.becomes` | Wordt |
| `days.impact.project` | Project |
| `days.impact.period` | loopt dan van {from} tot {to} |
| `days.impact.title` | Wat verandert er voor wie |
| `days.impact.nobody` | Hier staat nog niemand op en er is niemand voor gevraagd. Er gaat geen bericht uit. |
| `days.impact.move.worker` | Staan erop: opnieuw vragen |
| `days.impact.move.worker.body` | Hun plek blijft bezet tot ze antwoorden. Zegt iemand nee, dan komt de plek open. |
| `days.impact.move.invited` | Uitgenodigd, nog geen antwoord |
| `days.impact.move.invited.body` | Ze zien de nieuwe tijd in hun uitnodiging. |
| `days.impact.move.crew` | Via de leverancier: opnieuw vragen |
| `days.impact.move.crew.body` | De leverancier kijkt of zijn mensen kunnen. |
| `days.impact.move.yes` | Zeiden ja: opnieuw vragen |
| `days.impact.move.yes.body` | Hun ja gold voor de oude tijd en vervalt. |
| `days.impact.move.no` | Zeiden nee: ook vragen |
| `days.impact.move.no.body` | Misschien kunnen ze nu wel. |
| `days.impact.move.open` | Nog geen antwoord |
| `days.impact.move.open.body` | Ze zien de nieuwe tijd in dezelfde uitvraag. |
| `days.impact.move.staff` | Eigen medewerkers |
| `days.impact.move.staff.body` | Krijgen bericht met de nieuwe tijd. |
| `days.impact.drop.last` | Hele klus vervalt |
| `days.impact.drop.last.body` | Hierna staan ze op geen enkele shift meer. Kordis meldt dat de klus niet doorgaat. |
| `days.impact.drop.worker` | Shift vervalt, de rest blijft |
| `days.impact.drop.worker.body` | Hun andere shifts op dit project veranderen niet. |
| `days.impact.drop.staff` | Eigen medewerkers |
| `days.impact.drop.staff.body` | Krijgen bericht dat de shift vervalt. |
| `days.impact.drop.crew` | Via de leverancier |
| `days.impact.drop.crew.body` | De leverancier hoort het en geeft het door aan zijn mensen. |
| `days.impact.drop.asked` | Alleen gevraagd |
| `days.impact.drop.asked.body` | De vraag vervalt. Ze krijgen bericht. |
| `days.impact.signed` | Al getekend |
| `days.impact.signed.move` | De opdrachtbevestiging noemt de oude dagen en blijft zoals hij is. Laat na een ja een nieuwe tekenen in Dossiers. |
| `days.impact.signed.drop` | De opdrachtbevestiging noemt de oude dagen en blijft zoals hij is. Laat een nieuwe tekenen in Dossiers. |
| `days.impact.note` | Bericht erbij (mag leeg blijven) |
| `days.impact.note.hint` | Bijvoorbeeld waarom het verandert. Iedereen krijgt een bericht met alles wat er voor diegene verandert. |
| `days.impact.verb.move` | Verplaatsen |
| `days.impact.verb.edit` | Wijzigen |
| `days.impact.verb.drop` | Laten vervallen |
| `days.impact.go.ask_one` | {verb} en {count} persoon vragen |
| `days.impact.go.ask_other` | {verb} en {count} mensen vragen |
| `days.impact.go.tell_one` | {verb} en {count} persoon berichten |
| `days.impact.go.tell_other` | {verb} en {count} mensen berichten |
| `days.impact.go.send` | {verb} en bericht sturen |
| `days.impact.done.move` | Verplaatst. |
| `days.impact.done.edit` | Gewijzigd. |
| `days.impact.done.drop` | Vervallen. |
| `days.impact.done.people_one` | {done} {count} persoon krijgt bericht. |
| `days.impact.done.people_other` | {done} {count} mensen krijgen bericht. |
| `days.impact.error.started` | Een van deze shifts is al begonnen, en er staan mensen op of ze zijn gevraagd. Die shift blijft staan. |
| `days.impact.error.exists` | Een van deze shifts staat al op die dag, met dezelfde naam en tijden. |
| `days.impact.error.outside` | Er staat nog werk of een klus buiten de nieuwe periode. |
| `days.impact.error.changed` | Er is net iets veranderd. Hierboven staat wie het nu raakt. Kijk het na en probeer het opnieuw. |

### Overig

| Sleutel | Tekst |
|---|---|
| `days.over` | Er staan meer mensen op deze shift dan je nodig hebt. In Inplannen kies je wie blijft. |
| `days.outside.title` | Deze dag valt buiten het project |
| `days.outside.body` | Het project loopt van {from} tot en met {to}. Wil je de periode groter maken? |
| `days.outside.confirm` | Periode aanpassen |
| `days.confirmedChange` | De planning is al bevestigd. Wat je nu verandert, staat in Inplannen als gewijzigd sinds het bevestigen. |

## 3. Inhuur (J2, `team`)

### De pagina

| Sleutel | Tekst |
|---|---|
| `team.confirmed` | Planning bevestigd op {date} |
| `team.noDays` | Eerst de dagen: zet de shifts erin, dan zie je hier de open plekken. |
| `team.noRoles` | Eerst de rollen: welke mensen heb je nodig? |
| `team.noRoles.link` | Naar Rollen |
| `team.archived` | Dit project staat in het archief. Je kunt het team lezen, niet aanpassen. |
| `team.closed` | Je kunt het team lezen. Inplannen, uitnodigen, uitvragen en crew aanvragen kan weer als je abonnement loopt. |
| `team.closed.link` | Naar Modules en abonnement |

### Wat op je wacht

| Sleutel | Tekst |
|---|---|
| `team.waiting.title` | Wat op je wacht |
| `team.waiting.proposal` | {name} stelt andere dagen of tijden voor |
| `team.waiting.proposal.action` | Bekijk voorstel |
| `team.waiting.signedOff` | {name} heeft zich afgemeld voor {shift} |
| `team.waiting.signedOff.action` | Vervanger kiezen |
| `team.waiting.signedOff.crew` | Iemand van {supplier} heeft zich afgemeld voor {shift}. {supplier} kiest wie de plek overneemt. |
| `team.waiting.changed` | {name} heeft nog niet geantwoord op de nieuwe tijden van {shift} |
| `team.waiting.changed.action` | Herinner |
| `team.waiting.noAnswer` | {shift} is begonnen zonder antwoord van {name} op de nieuwe tijden. De oude tijden gelden. |
| `team.waiting.noAnswer.keep` | Plek houden |
| `team.waiting.noAnswer.clear` | Plek leegmaken |

`team.waiting.answers_*`, `team.waiting.answers.action`, `team.waiting.inquiryDraft`, `team.waiting.inquiryDraft.action`, `team.waiting.names` en `team.waiting.names.action` vervallen in U.8: ze staan nu in Uitvragen (`ask.waiting.*`, hoofdstuk 3a).

### Een plek

| Sleutel | Tekst |
|---|---|
| `team.slot.role` | Rol op deze shift |
| `team.slot.role.hint` | {name} heeft meer rollen op dit project. Kies welke het op deze shift is. De prijs blijft die van de klus. |

### Het raster per persoon

| Sleutel | Tekst |
|---|---|

### Wie (het paneel)

| Sleutel | Tekst |
|---|---|

Bij een botsing staan `status.slot.clash.ownProject` en `status.slot.clash.busy`, zoals in de planning.

`team.who.tab.inquiry`, `team.who.tab.crew`, `team.who.inquiry.note`, `team.who.inquiry.start`, `team.who.inquiry.untilLinked` en `team.who.crew.note` vervallen in U.8: uitvragen en crew vragen gebeurt in Uitvragen (hoofdstuk 3a).

### Crew aanvragen (het paneel)

| Sleutel | Tekst |
|---|---|

`team.crew.agreement.noPrice` is voor de projectleider: hij ziet de aanvraag zonder prijs (J2 7, E00 open punt 2).

Het paneel Crew aanvragen (`team.crew.*`) vervalt in U.8: crew vraag je in het paneel Uitvragen (hoofdstuk 3a), en een naam stuur je terug in Inplannen (`ask.approve.return.*`).

### Antwoorden en voorstellen

| Sleutel | Tekst |
|---|---|
| `team.proposal.title` | Voorstel van {name} |
| `team.proposal.asked` | Gevraagd |
| `team.proposal.offered` | Zijn voorstel |
| `team.proposal.accept` | Akkoord |
| `team.proposal.accept.done` | Je bent akkoord. De shifts van {name} zijn aangepast. |
| `team.proposal.decline` | Afwijzen |
| `team.proposal.decline.done` | Je hebt het voorstel afgewezen. {name} hoort het, en de gevraagde shifts blijven staan. |
| `team.proposal.counter` | Ander voorstel |
| `team.proposal.counter.done` | Je voorstel is verstuurd. |
| `team.proposal.terms` | Gaat het om de prijs of de voorwaarden, dan loopt het via Persoon inhuren. |

`team.answers.title`, `team.answers.otherProjects_one` en `team.answers.otherProjects_other` vervallen in U.8 (Bekijk antwoorden, E15). `team.proposal.*` blijft, voor voorstellen over dagen en tijden op een klus.

### Plekken leegmaken en vervangen

| Sleutel | Tekst |
|---|---|
| `team.clear.title` | {name} afmelden voor {shift} |
| `team.clear.last` | Dit is de laatste shift van {name} op dit project. Afmelden is de klus annuleren. |
| `team.signOff.title` | {name} afmelden |
| `team.signOff.body_one` | {name} gaat van {count} shift af en krijgt bericht dat hij daar niet nodig is. |
| `team.signOff.body_other` | {name} gaat van {count} shifts af en krijgt bericht dat hij daar niet nodig is. |
| `team.signOff.via` | Het bericht gaat naar {supplier}, die het {name} laat weten. |
| `team.signOff.confirm` | Afmelden |
| `team.signOff.done_one` | {name} is afgemeld voor {count} shift en krijgt bericht. |
| `team.signOff.done_other` | {name} is afgemeld voor {count} shifts en krijgt bericht. |
| `team.over.title` | Te veel mensen op {shift} |
| `team.over.body` | Er staan meer mensen op deze shift dan je nodig hebt: {count} te veel. Kies wie blijft. Wie eraf gaat, krijgt een melding. |
| `team.over.keep` | Blijft |
| `team.over.remove` | Gaat eraf |
| `team.over.confirm` | Opslaan |

### Overzicht en bevestigen

| Sleutel | Tekst |
|---|---|
| `team.confirm` | Iedereen vastleggen |
| `team.confirm.title` | Iedereen vastleggen |
| `team.confirm.allFirm` | Iedereen staat vast |
| `team.confirm.body` | Iedereen die voorlopig op een plek staat, krijgt bericht dat het vast is. Wie al vast stond, krijgt geen tweede bericht. Bij een naam via een leverancier gaat het bericht naar de leverancier. |
| `team.confirm.firm_one` | {count} plek wordt vast. |
| `team.confirm.firm_other` | {count} plekken worden vast. |
| `team.confirm.nothing` | Iedereen op een plek staat al vast. |
| `team.confirm.notNeeded_one` | {count} met een ja staat nergens en hoort dat hij niet nodig is: {names}. |
| `team.confirm.notNeeded_other` | {count} met een ja staan nergens en horen dat ze niet nodig zijn: {names}. |
| `team.confirm.dossier` | Het dossier staat hier los van. Wie vast staat, houdt zijn plek, ook als het dossier nog niet af is. |
| `team.confirm.open_one` | Er is nog {count} open plek. Vastleggen kan toch. |
| `team.confirm.open_other` | Er zijn nog {count} open plekken. Vastleggen kan toch. |
| `team.confirm.confirm` | Vastleggen |
| `team.confirm.done` | Iedereen op een plek staat vast. |
| `team.confirm.noTerms_one` | {count} klus staat nog voorlopig: de voorwaarden ontbreken. |
| `team.confirm.noTerms_other` | {count} klussen staan nog voorlopig: de voorwaarden ontbreken. |
| `team.remind.done` | We hebben {name} een herinnering gestuurd. |

### Inhuur zoals de proef (D.7b)

De balk boven de dagen, een dag dicht en open, een open plek, het overzicht rechts en Wie kan er nog (ARCHITECTUUR 3.117).

| Sleutel | Tekst |
|---|---|
| `team.whoCan.choose` | Kiezen |
| `team.whoCan.chooseName` | Kies {name} |

### Inplannen zoals de proef (O.50)

Plekken, Wie kan, het menu van een plek en de vaste balk, uit `proef/bedrijf/project-inplannen.html`. Een plek neemt alleen iemand die ja zei op die shift en rol; je eigen mensen zet je op elke shift (ARCHITECTUUR 3.196). De oude teksten van Per dag, Per persoon, de selectiebalk, het paneel Wie zet je op deze plekken, Kan en Akkoord geven zijn hiermee vervallen. `team.whoCan.choose` en `team.whoCan.chooseName` blijven, voor Persoon inhuren.

| Sleutel | Tekst |
|---|---|
| `team.board.lead` | Klik op een open plek en kies wie ja zei op die shift, of een van je eigen mensen. Je kunt ook een naam uit Wie kan slepen. Dat is voorlopig: je kunt schuiven zoveel je wilt. Klik op iemand op een plek om hem vast te maken. Staat alles goed, dan leg je met Iedereen vastleggen iedereen in een keer vast. |
| `team.board.places` | Plekken |
| `team.board.tally` | {filled} gevuld · {firm} vast · {tentative} voorlopig |
| `team.board.legend.firm` | Vast |
| `team.board.legend.tentative` | Voorlopig |
| `team.board.legend.open` | Open plek |
| `team.board.legend.help` | Voorlopig kun je schuiven: niemand krijgt bericht, de persoon ziet alleen dat hij voorlopig is ingepland. Vast betekent: hij krijgt bericht en de klus staat vast in zijn agenda. Klik op iemand op een plek om hem vast te maken of af te melden. |
| `team.board.shift` | {time} · {role} · {count} |
| `team.board.period` | {from} tot {to} |
| `team.board.over` | {count} te veel |
| `team.board.slot.open` | + Open plek |
| `team.board.slot.openLabel` | Open plek, {shift}, kies wie |
| `team.board.slot.firm` | Vast |
| `team.board.slot.tentative` | Voorlopig |
| `team.board.slot.twice` | Twee keer |
| `team.board.slot.via` | via {name} |
| `team.board.pick.title` | {day} · {shift} |
| `team.board.pick.sub` | {role} · wie ja zei op deze shift |
| `team.board.pick.none` | Niemand anders zei ja op deze shift. |
| `team.board.pick.until` | ja geldt tot {date} |
| `team.board.pick.staff` | Eigen mensen |
| `team.board.pick.done` | {name} staat voorlopig op deze plek. |
| `team.board.menu.firm` | Vast maken op deze shift |
| `team.board.menu.firmAll` | Vast maken op al zijn shifts ({count}) |
| `team.board.menu.ask` | Andere shifts vragen in Uitvragen |
| `team.board.menu.off` | Van deze plek halen |
| `team.board.menu.signOff` | Afmelden voor deze shift |
| `team.board.menu.signOffAll` | Afmelden voor al zijn shifts ({count}) |
| `team.board.menu.state.firm` | {day} · {shift} · vast |
| `team.board.menu.state.tentative` | {day} · {shift} · voorlopig |
| `team.board.firm.done_one` | {name} staat vast op {count} shift en krijgt bericht. |
| `team.board.firm.done_other` | {name} staat vast op {count} shifts en krijgt bericht. |
| `team.board.firm.noTerms` | {name} staat nog voorlopig: de voorwaarden ontbreken. |
| `team.board.off.done` | {name} staat niet meer op deze plek. |
| `team.board.off.firm` | {name} staat vast. Wil je {name} eraf, kies dan Afmelden in het menu van de plek: {name} krijgt dan bericht. |
| `team.board.drag.no` | {name} zei geen ja op deze shift. |
| `team.board.drag.twice` | {name} staat al op deze shift. Iemand kan maar op een plek per shift. |
| `team.board.free_one` | {count} met een ja staat nog nergens |
| `team.board.free_other` | {count} met een ja staan nog nergens |
| `team.board.free.show` | Toon ze |
| `team.board.whoCan` | Wie kan |
| `team.board.whoCan.help` | Iedereen die ja zei, ook wie al ergens staat. De blokjes zijn de shifts waarop hij ja zei: gevuld staat hij erop, open nog niet. Iemand komt alleen op een shift waar hij ja op zei. Je eigen mensen zet je op elke shift. Wie voorlopig staat, sleep je terug naar Wie kan. Wil je iemand op een andere shift, vraag het dan eerst in Uitvragen. |
| `team.board.whoCan.via` | Via {supplier} |
| `team.board.whoCan.via.help` | Je afspraken en het dossier heb je met {supplier}. {supplier} regelt het met de eigen mensen, of die nu zzp'er zijn of in dienst. Wat je hier doet, hoort {supplier}, en die laat het de mensen weten. |
| `team.board.whoCan.self` | Zelf |
| `team.board.whoCan.staff` | Eigen mensen |
| `team.board.whoCan.day.on` | {day}, staat erop |
| `team.board.whoCan.day.free` | {day}, nog niet ingepland |
| `team.board.whoCan.otherTimes` | {day}: {from} tot {to} |
| `team.board.whoCan.until` | ja geldt tot {date} |
| `team.board.whoCan.on_one` | Op 1 shift |
| `team.board.whoCan.on_other` | Op {count} shifts |
| `team.board.whoCan.none` | Nog nergens |
| `team.board.whoCan.asking` | vraagt andere voorwaarden voor deze uitvraag |
| `team.board.whoCan.answer` | Antwoorden |
| `team.board.whoCan.empty` | Nog niemand zei ja. Vraag mensen in Uitvragen. |
| `team.board.whoCan.drag` | Sleep {name} naar een open plek |
| `team.board.whoCan.dropOff` | Laat los om {name} van de plek te halen |
| `team.board.drag.back` | Alleen eigen mensen sleep je naar een andere plek. Sleep {name} naar Wie kan om {name} van de plek te halen. |
| `team.board.bar` | {filled} van {total} gevuld |
| `team.board.bar.firm` | · {count} vast |
| `team.board.bar.open` | · {count} open |

### Mails over Inhuur

De mails aan wie is ingepland, aan wie een gewijzigde shift krijgt en over de bevestigde planning staan in `claude/KORDIS-TEKSTEN-MAILS.md` hoofdstuk 8b.

---

## 3a. Uitvragen (J16, `ask`)

Nieuw op 27-12 (ontwerp Uitvragen, U.1). De stap Uitvragen van het project, met Wat op je wacht, Open plekken, Wat er binnenkwam en het paneel Uitvragen. Een uitvraag gaat in een keer aan zzp'ers en aan crew-leveranciers. De teksten van het antwoord van de zzp'er staan onder `askAnswer`, die van de aanvraag bij de leverancier onder `crewAsk`. De mails en de meldingen staan in `claude/KORDIS-TEKSTEN-MAILS.md` hoofdstuk 8c.

De stap heet `project.steps.ask`, met de vraag `project.steps.ask.question`. Bij een stap staat geen getal (ARCHITECTUUR 3.138). Een shift in een regel is `shift.line`, `shift.line.nextDay` en `shift.role`. Een lijst staat op naam (`team.who.order`). Kordis stelt niemand voor.

### De pagina

| Sleutel | Tekst |
|---|---|
| `ask.lead` | Vraag je netwerk wie er kan. Je mag een plek aan zoveel mensen vragen als je wilt. Wie kan, zie je in Inplannen; daar kies je wie erop komt. |
| `ask.noRoles` | Eerst de rollen: welke mensen heb je nodig? Dat zet je in Opzet. |
| `ask.noShifts` | Dit project heeft nog geen shifts. De plekken staan per dag als Hele dag. |
| `ask.archived` | Dit project staat in het archief. Je kunt de uitvragen lezen, niet aanpassen. |
| `ask.closed` | Je kunt de uitvragen lezen. Uitvragen kan weer als je abonnement loopt. |

Bij `ask.noRoles` staat de link `team.noDays.link.setup` (Naar Opzet). Bij `ask.closed` en `ask.freeUsed` staat voor de eigenaar `common.error.cannotHire.link`. Laden en mislukt volgen de leeswijzer (`common.state.failed.*`).

### Lopend (O.49a)

Zodra er een uitvraag is, toont de pagina Lopend: vier tegels, Wie je vroeg met een rij per partij, en onderaan de volgende stap. Er is een uitvraag per project. `{name}` is een voornaam of de naam van een bedrijf; nergens staat hij of zij.

| Sleutel | Tekst |
|---|---|
| `ask.run.sent` | Verstuurd op {date} · antwoord graag voor {until} |
| `ask.run.change` | Wijzigen |
| `ask.run.add` | Mensen of plekken vragen |
| `ask.run.next` | Volgende: inplannen |
| `ask.sent.closedOn` | Gesloten op {date} |
| `ask.sent.draft` | Concept van {date} |
| `ask.sent.draft.continue` | Verder |
| `ask.sent.draft.discard` | Weggooien |
| `ask.sent.noTerms` | De voorwaarden zien de eigenaar en de planners. |
| `ask.run.asked` | Gevraagd |
| `ask.run.asked.workers_one` | {count} zzp'er |
| `ask.run.asked.workers_other` | {count} zzp'ers |
| `ask.run.asked.crew_one` | {count} met mensen |
| `ask.run.asked.crew_other` | {count} met mensen |
| `ask.run.yes` | Ja of namen gestuurd |
| `ask.run.people_one` | {count} mens om uit te kiezen |
| `ask.run.people_other` | {count} mensen om uit te kiezen |
| `ask.run.lapsing_one` | {count} loopt af voor de eerste shift |
| `ask.run.lapsing_other` | {count} lopen af voor de eerste shift |
| `ask.run.lapsing.name` | De ja van {name} geldt tot {date}. |
| `ask.run.lapsing.tip` | De eerste shift is {date}. Plan je iemand niet eerder in, dan vervalt de ja. |
| `ask.run.wait` | Wacht op jou |
| `ask.run.wait.terms` | vraagt andere voorwaarden |
| `ask.run.none` | Niets |
| `ask.run.open` | Open plekken zonder vraag |
| `ask.run.open.tip` | Een open plek waar je nog niemand voor vroeg. Vragen opent het vragen met die plekken al gekozen. |
| `ask.run.open.more_one` | en nog {count} plek |
| `ask.run.open.more_other` | en nog {count} plekken |
| `ask.run.open.ask` | Vragen |

`ask.sent.draft` met Verder en Weggooien staat boven de tegels zolang er een concept is. `ask.sent.closedOn` staat in plaats van `ask.run.sent` als de uitvraag gesloten is.

**Wie je vroeg.**

| Sleutel | Tekst |
|---|---|
| `ask.party.title` | Wie je vroeg |
| `ask.party.remindAll` | Herinner wie nog niet antwoordde |
| `ask.party.remindAll.done_one` | {count} herinnering verstuurd. |
| `ask.party.remindAll.done_other` | {count} herinneringen verstuurd. |
| `ask.party.agreement` | vaste afspraak |
| `ask.party.pill.yes` | Kan op {yes} van {total} |
| `ask.party.pill.no` | Kan niet |
| `ask.party.pill.none` | Nog geen antwoord |
| `ask.party.pill.lapsed` | Verlopen |
| `ask.party.pill.terms` | Andere voorwaarden |
| `ask.party.pill.declined` | Niet akkoord |
| `ask.party.pill.names_one` | {count} naam gestuurd |
| `ask.party.pill.names_other` | {count} namen gestuurd |
| `ask.party.pill.crewNo` | Kan niet leveren |
| `ask.party.until` | ja geldt tot {date} |
| `ask.party.until.tip` | Tot {date} houdt {name} deze shifts voor je vrij. Plan je {name} niet eerder in, dan vervalt de ja. Twee dagen ervoor krijg je een melding. |
| `ask.party.reminded` | herinnerd op {date} |
| `ask.party.hasPeople` | heeft mensen |
| `ask.party.hasPeople.tip` | Je vraagt {name} hoeveel mensen je per shift nodig hebt. {name} vraagt de eigen mensen en stuurt je hun namen. Jij kiest in Inplannen wie erop komt. |
| `ask.party.places_one` | {count} plek gevraagd |
| `ask.party.places_other` | {count} plekken gevraagd |
| `ask.party.times` | {start} tot {end} |
| `ask.party.answer.yes` | Kan |
| `ask.party.answer.times` | Kan, {start} tot {end} |
| `ask.party.answer.times.tip` | {name} kan wel, maar niet de hele shift. In Inplannen zie je dat bij de naam, en kies je of het goed genoeg is. |
| `ask.party.answer.no` | Kan niet |
| `ask.party.answer.none` | Gevraagd, nog geen antwoord |
| `ask.party.answer.lapsed` | Vervallen |
| `ask.party.answer.expired` | Verlopen |
| `ask.party.explain.none` | er is nog geen antwoord, of je vroeg opnieuw omdat de tijd veranderde |
| `ask.party.explain.yes` | ja gezegd, soms op andere tijden |
| `ask.party.explain.no` | nee gezegd |
| `ask.party.explain.lapsed` | je liet de ja gaan met Niet akkoord |
| `ask.party.explain.expired` | de ja is over zijn datum en niet ingepland |
| `ask.party.explain.assigned` | staat op de shift, voorlopig of vast. Vast is hij pas als jij hem vastlegt in Inplannen |
| `ask.party.explain.notThisTime` | je plande iemand anders in of sloot de uitvraag |
| `ask.party.answer.assigned` | Ingepland |
| `ask.party.answer.assigned.provisional` | voorlopig |
| `ask.party.answer.assigned.firm` | vast |
| `ask.party.answer.notThisTime` | Dit keer niet |
| `ask.party.answer.notAsked` | Niet gevraagd |
| `ask.party.crew.asked` | {count} gevraagd |
| `ask.party.crew.names_one` | {count} naam |
| `ask.party.crew.names_other` | {count} namen |
| `ask.party.crew.placed_one` | {count} ingepland |
| `ask.party.crew.placed_other` | {count} ingepland |
| `ask.party.crew.not_one` | {count} niet te leveren |
| `ask.party.crew.not_other` | {count} niet te leveren |
| `ask.party.crew.sent` | Gestuurd: {names}. |
| `ask.party.crew.more` | {name} stuurt meer namen zodra er mensen ja zeggen. Je ziet ze in Inplannen, onder de naam {name}. |
| `ask.party.crew.wished` | Je zag graag: {names}. |
| `ask.party.crew.wished.sent` | {name} (gestuurd) |
| `ask.party.crew.wished.open` | {name} (nog niet) |
| `ask.party.crew.namesAsked` | Je vroeg om de namen te delen. |
| `ask.party.terms.agreement` | uit jullie vaste afspraak |
| `ask.party.terms.own` | eigen voorwaarden |
| `ask.party.asks_one` | {name} zegt ja op {count} shift, met andere voorwaarden dan jullie vaste afspraak: |
| `ask.party.asks_other` | {name} zegt ja op {count} shifts, met andere voorwaarden dan jullie vaste afspraak: |
| `ask.party.asks.tip` | Ga je akkoord, dan geldt dit alleen voor deze uitvraag. De vaste afspraak blijft zoals hij is. Ga je niet akkoord, dan vervalt de ja. |
| `ask.party.asks.lead` | {name} vraagt andere voorwaarden. Een eigenaar of planner beslist. |
| `ask.party.asks.yes` | Akkoord |
| `ask.party.asks.no` | Niet akkoord |
| `ask.party.asks.yes.done` | {name} krijgt bericht dat je akkoord gaat, en staat nu in Inplannen bij wie kan. |
| `ask.party.asks.no.done` | {name} krijgt bericht dat je niet akkoord gaat. De ja vervalt. |
| `ask.party.asks.decided` | Hier is al over beslist. |
| `ask.party.adjust` | Vraag aanpassen |
| `ask.party.remove` | Uit de uitvraag halen |
| `ask.recipient.menu` | Meer voor {name} |
| `ask.recipient.remind` | Herinneren |
| `ask.recipient.remind.done` | We hebben {name} een herinnering gestuurd. |

Herinneren staat alleen bij wie nog niet antwoordde, een keer per dag; een tweede keer geeft `status.step.remindLimit`. `ask.sent.noTerms` staat voor de projectleider onder de lijst; hij ziet geen leveranciers en geen voorwaarden.

**Een concept weggooien.**

| Sleutel | Tekst |
|---|---|
| `ask.discard.title` | Dit concept weggooien |
| `ask.discard.body` | Het concept is daarna weg. Er is nog niemand gevraagd. |
| `ask.discard.confirm` | Weggooien |
| `ask.discard.done` | Het concept is weggegooid. |

**Sluiten.**

| Sleutel | Tekst |
|---|---|
| `ask.close` | Uitvraag sluiten |
| `ask.close.title` | Deze uitvraag sluiten |
| `ask.close.body` | Wie nog niet antwoordde, kan daarna niet meer antwoorden en krijgt bericht. Wat er al binnenkwam, blijft staan. |
| `ask.close.confirm` | Sluiten |
| `ask.close.done` | De uitvraag is gesloten. |

### Na het versturen

Een verstuurde uitvraag blijft werkbaar. Per rij staan Vraag aanpassen en Uit de uitvraag halen, boven de tegels Wijzigen voor het bericht en de datum, en Uitvraag sluiten staat in Meer van het project.

**Vraag aanpassen.**

| Sleutel | Tekst |
|---|---|
| `ask.adjust.title` | Vraag aan {name} aanpassen |
| `ask.adjust.lead` | Vink de shifts aan waarvoor je {name} vraagt. Je ziet alleen de shifts voor {roles}. |
| `ask.adjust.lead.crew` | Zet per shift hoeveel mensen je {name} vraagt. Minder dan de namen die al gestuurd zijn kan hier niet. |
| `ask.adjust.tip` | Alleen wat verandert gaat naar de ander. Haal je een shift weg, dan hoort de ander dat. Zei hij daar ja op, dan vervalt die ja. |
| `ask.adjust.label` | {name} vragen voor {shift} |
| `ask.adjust.count` | Mensen op {shift} |
| `ask.adjust.same` | Je hebt nog niets veranderd. |
| `ask.adjust.none` | Kies minstens een shift. Wil je {name} niet meer vragen, kies dan Uit de uitvraag halen. |
| `ask.adjust.gone_one` | {shifts} gaat eraf. {name} hoort dat. |
| `ask.adjust.gone_other` | {shifts} gaan eraf. {name} hoort dat. |
| `ask.adjust.lapse_one` | {name} zei ja op {shifts}. Die ja vervalt, en de shift komt vrij in de agenda. |
| `ask.adjust.lapse_other` | {name} zei ja op {shifts}. Die ja vervalt, en de shifts komen vrij in de agenda. |
| `ask.adjust.add_one` | {count} shift erbij |
| `ask.adjust.add_other` | {count} shifts erbij |
| `ask.adjust.off_one` | {count} shift eraf |
| `ask.adjust.off_other` | {count} shifts eraf |
| `ask.adjust.addPlaces_one` | {count} plek erbij |
| `ask.adjust.addPlaces_other` | {count} plekken erbij |
| `ask.adjust.offPlaces_one` | {count} plek eraf |
| `ask.adjust.offPlaces_other` | {count} plekken eraf |
| `ask.adjust.news` | {name} krijgt een bericht met {change}. |
| `ask.adjust.newsBoth` | {name} krijgt een bericht met {add} en {off}. |
| `ask.adjust.send` | Versturen |
| `ask.adjust.done` | De vraag aan {name} is aangepast. |
| `ask.party.again` | Opnieuw vragen |
| `ask.again.title` | {name} opnieuw vragen |
| `ask.again.lead` | Vink de shifts aan waarvoor je {name} opnieuw vraagt. Wat {name} daarop zei, geldt dan niet meer. {name} krijgt een mail en antwoordt opnieuw. |
| `ask.again.label` | {name} opnieuw vragen voor {shift} |
| `ask.again.date.hint` | De datum voor het antwoord is voorbij. Kies een nieuwe; die geldt voor de hele uitvraag. |
| `ask.again.none` | Kies minstens een shift. |
| `ask.again.send` | Opnieuw vragen |
| `ask.again.done` | We hebben {name} opnieuw gevraagd. |
| `ask.adjust.job` | Op die shift staat {name} al ingepland. Die blijft staan. |

**Uit de uitvraag halen.**

| Sleutel | Tekst |
|---|---|
| `ask.remove.title` | {name} uit de uitvraag halen? |
| `ask.remove.body` | {name} krijgt bericht dat je voor {project} niet meer vraagt. |
| `ask.remove.yes_one` | De ja op {count} shift vervalt, en die shift komt vrij in de agenda. |
| `ask.remove.yes_other` | De ja op {count} shifts vervalt, en die shifts komen vrij in de agenda. |
| `ask.remove.names_one` | De {count} naam die gestuurd is, vervalt. {name} laat het de eigen mensen weten. |
| `ask.remove.names_other` | De {count} namen die gestuurd zijn, vervallen. {name} laat het de eigen mensen weten. |
| `ask.remove.rule` | Staat iemand al ingepland, dan haal je die eerst weg in Inplannen. |
| `ask.remove.placed` | {name} staat al ingepland. Haal die eerst weg in Inplannen. |
| `ask.remove.placedCrew` | Een naam van {name} staat al ingepland. Haal die eerst weg in Inplannen. |
| `ask.remove.toPlan` | Naar Inplannen |
| `ask.remove.confirm` | Uit de uitvraag halen |
| `ask.remove.done` | {name} staat niet meer in de uitvraag. |

**Bericht en datum wijzigen.**

| Sleutel | Tekst |
|---|---|
| `ask.message.title` | Bericht en datum wijzigen |
| `ask.message.lead` | Wie nog niet antwoordde, krijgt een melding. Er gaat geen nieuwe mail. |
| `ask.message.save` | Opslaan |
| `ask.message.done` | Het bericht en de datum zijn aangepast. |

De velden zijn `ask.send.message` en `ask.send.feedbackBy`, met hun fouten.

### Vragen (O.49b)

De pagina staat er meteen zolang het project nog geen verstuurde uitvraag heeft, en anders met de knop Mensen of plekken vragen en met Vragen bij een open plek.

| Sleutel | Tekst |
|---|---|
| `ask.compose.back` | Terug naar wie je vroeg |
| `ask.compose.title` | Mensen of plekken vragen |
| `ask.compose.lead` | Kies wie je vraagt en wat. Bij iemand die alleen zelf werkt kies je de shifts. Bij iemand met mensen kies je hoeveel mensen per shift. Wie je al vroeg, krijgt alleen wat nieuw is. |
| `ask.compose.focus` | Voor {shift} · {role}. Je ziet wie die rol doet. |
| `ask.compose.focusMany` | Voor de open plekken zonder vraag. Je ziet wie die rollen doet. |
| `ask.compose.showAll` | Iedereen tonen |
| `ask.compose.full` | Er staat geen plek meer open om voor te vragen. |
| `ask.open.title` | Nog open |
| `ask.open.unasked_one` | {count} plek zonder vraag |
| `ask.open.unasked_other` | {count} plekken zonder vraag |
| `ask.open.enough` | genoeg gevraagd |
| `ask.open.note` | Je mag meer mensen vragen dan je nodig hebt. Je kiest in Inplannen wie erop komt. |

`ask.compose.focus` staat er bij een open plek, `ask.compose.focusMany` als het er meer zijn.

**Wie vraag je.**

| Sleutel | Tekst |
|---|---|
| `ask.who.title` | Wie vraag je |
| `ask.who.chosen_one` | {count} gekozen |
| `ask.who.chosen_other` | {count} gekozen |
| `ask.who.filter` | Wie je ziet |
| `ask.who.filter.all` | Iedereen |
| `ask.who.filter.crew` | Met mensen |
| `ask.who.search` | Zoek in je netwerk |
| `ask.who.chooseAll` | Kies iedereen in deze lijst |
| `ask.who.choose` | Kies {name} |
| `ask.who.asked` | al gevraagd |
| `ask.who.onlyNew` | krijgt alleen wat je nu kiest |
| `ask.who.noAgreement` | geen afspraak, geeft voorwaarden bij het antwoord |
| `ask.who.rate.hour` | {amount} per uur |
| `ask.who.rate.day` | {amount} per dag |
| `ask.who.free` | Vrij op {count} van {total} |
| `ask.who.busy` | Bezet op {count} van {total} |
| `ask.who.noCalendar` | Geen agenda |
| `ask.who.none` | Niet gekozen |
| `ask.who.booked` | Staat op dit project |
| `ask.who.empty` | Je netwerk is nog leeg. Nodig eerst mensen uit, of voeg een crew-leverancier toe. |
| `ask.who.empty.link` | Naar Netwerk |

De rol is wat iemand eerder voor je deed. Weet Kordis geen rol, dan staan alle shifts erbij. `ask.who.chooseAll` kiest wie er na zoeken en filteren staat. Een filter zonder uitkomst is `common.state.filtered.title`. De prijs uit de vaste afspraak ziet alleen de eigenaar en de planner; de projectleider ziet geen prijs en geen leveranciers.

**Een zzp'er, open.**

| Sleutel | Tekst |
|---|---|
| `ask.worker.self` | Zelf |
| `ask.worker.withCrew` | Met mensen |
| `ask.worker.ask` | {name} vragen voor {shift} |
| `ask.worker.free` | Vrij |
| `ask.worker.busy` | Bezet |
| `ask.worker.shift.held` | Vastgehouden voor een ander |
| `ask.worker.unknown` | Geen agenda |
| `ask.worker.calendar` | Vrij en Bezet komen uit de gekoppelde agenda. Je kunt iemand toch vragen bij Bezet; de ander ziet dat het botst. |
| `ask.worker.asked` | Al gevraagd |
| `ask.worker.allAsked` | Alle shifts heb je {name} al gevraagd. |
| `ask.worker.booked` | {name} staat al op dit project. Meer shifts geef je in Inplannen. |
| `ask.worker.onShift` | Staat al op deze shift |

Een botsing zegt nooit waarom en nooit bij wie. Na `ask.worker.asked` staat het antwoord met `ask.party.answer.*`.

**Iemand met mensen, open.**

| Sleutel | Tekst |
|---|---|
| `ask.crew.size_one` | {count} mens in de crew |
| `ask.crew.size_other` | {count} mensen in de crew |
| `ask.crew.sum_one` | {count} mens |
| `ask.crew.sum_other` | {count} mensen |
| `ask.crew.bulk.which` | In een keer |
| `ask.crew.bulk.all` | Alle shifts |
| `ask.crew.bulk.count` | Hoeveel per shift |
| `ask.crew.bulk.fill` | Invullen |
| `ask.crew.bulk.tip` | Vult hetzelfde aantal mensen in voor alle shifts, of alleen voor een soort shift. Staan er minder plekken open, dan komt dat aantal erin. Per shift pas je het daarna nog aan. |
| `ask.crew.count` | Aantal mensen voor {shift} |
| `ask.crew.max` | van {count} |
| `ask.crew.names` | Namen die je graag ziet |
| `ask.crew.names.tip` | Optioneel. Je zoekt alleen in de mensen die {name} voor jou zichtbaar heeft gemaakt. {name} ziet je voorkeur en kiest zelf wie er komt. |
| `ask.crew.names.search` | Zoek een naam |
| `ask.crew.names.none` | Niemand met die naam in de crew van {name}. |
| `ask.crew.names.all` | Je hebt iedereen al gekozen. |
| `ask.crew.names.over` | Je kiest meer namen dan je mensen vraagt. Niet meegestuurd: {names}. Zet het aantal hoger of haal een naam weg. |
| `ask.crew.hidden` | {supplier} deelt nog geen namen met je. |
| `ask.crew.hidden.tip` | {name} deelt de namen van de crew niet met je. Je vraagt dan alleen aantallen, en {name} kiest wie er komt. Vraag je om de namen te delen, dan ziet {name} dat bij de aanvraag en in de mail. |
| `ask.crew.askNames` | Vraag {supplier} om de namen te delen |

Bij een naam in de lijst staat `ask.who.free`, `ask.who.busy` of `ask.who.noCalendar`; nooit contactgegevens. Een zzp'er in de crew staat er alleen als hij zelf instemde met delen.

**Je bericht en versturen.**

| Sleutel | Tekst |
|---|---|
| `ask.send.title` | Je bericht |
| `ask.send.message` | Bericht bij deze vraag |
| `ask.send.message.hint` | Voor iedereen die je vraagt. Niet verplicht, ten hoogste 2000 tekens. |
| `ask.send.feedbackBy` | Graag antwoord voor |
| `ask.send.feedbackBy.hint` | Een ja geldt zo lang als de zzp'er zelf shifts vasthoudt, niet tot deze dag. |
| `ask.send.running` | Dit geldt voor de hele uitvraag. Verander je het, dan krijgt wie nog niet antwoordde een melding. |
| `ask.send.nobody` | Niemand gekozen |
| `ask.send.names` | {names} en {last} |
| `ask.send.more` | {names} en {count} anderen |
| `ask.send.shifts_one` | {count} shift |
| `ask.send.shifts_other` | {count} shifts |
| `ask.send.to` | Versturen naar {count} |
| `ask.send.submit` | Versturen |
| `ask.send.draft` | Opslaan als concept |
| `ask.send.saved` | Het concept is bewaard. Je vindt het bij Wat op je wacht. |
| `ask.send.done` | De uitvraag is verstuurd. Wie je vroeg, krijgt een mail en een melding. |
| `ask.send.merged` | De uitvraag is aangevuld. Wie nieuw is of een nieuwe shift krijgt, krijgt een mail en een melding. |

In de balk staan de namen, dan `ask.send.shifts_*` voor wie zelf werkt en `ask.crew.sum_*` voor wie mensen stuurt.

**Fouten.**

| Sleutel | Tekst |
|---|---|
| `ask.send.error.message` | Het bericht is te lang. Ten hoogste 2000 tekens. |
| `ask.send.error.feedbackBy` | Kies een dag vanaf vandaag. |
| `ask.send.error.feedbackByLate` | Kies een dag op of voor {date}, de eerste gekozen dag. |
| `ask.send.error.tooMany` | Een uitvraag heeft ten hoogste 500 plekken. Je vraagt er nu {count}. |
| `ask.send.error.placeTaken` | Een van de plekken is intussen gevraagd of bezet. De lijst is bijgewerkt. |

Een andere fout is `common.error.generic`.

## 3b. Kan en akkoord in Inplannen (J2, `ask.can`, `ask.approve`)

Nieuw op 27-12 (ontwerp Uitvragen, U.1), opnieuw geschreven voor U.9e. Per shift en rol staan eerst de plekken: wie erop staat, en de open plekken. Daaronder staat Kan: wie ja zei en wie een leverancier noemde, nog op geen plek. Kordis zet niemand vanzelf op een plek en stelt niemand voor. Je vinkt aan wie erop komt en geeft akkoord. Wie je niet kiest, laat je weten. Alleen eigenaar en planner kiezen, want daarvoor zie je de voorwaarden. De rest van Inplannen houdt de teksten van hoofdstuk 3.

### Bovenaan

| Sleutel | Tekst |
|---|---|

Staat er niemand onder Kan en zijn er nog open plekken, dan staat er `team.plan.ask` met `team.plan.ask.action`, zoals tot nu toe.

### Per rol

| Sleutel | Tekst |
|---|---|

Bij de rol staat ook `team.role.needed` ({count} nodig) en `team.day.open` ({count} open). Het menu van een regel heet `ask.recipient.menu` (Meer voor {name}).

### Een regel onder Kan

| Sleutel | Tekst |
|---|---|

De voorwaarden zelf staan met de teksten van Mijn voorwaarden (`terms`, hoofdstuk 19). `ask.approve.waitingPlanner` staat voor de projectleider, in plaats van de voorwaarden en het vakje.

### Akkoord geven

| Sleutel | Tekst |
|---|---|

In de balk staat ook `team.select.clear`. Zijn de gratis dossiers op, dan zegt de knop `common.error.cannotHire.freeUsed`, met `common.error.cannotHire.link`; er ontstaat geen klus.

**Fouten.**

| Sleutel | Tekst |
|---|---|
| `ask.approve.error.lapsed` | Deze ja is vervallen. |
| `ask.approve.error.lapsed.hint` | De shifts van {name} zijn weer vrij. Vraag {name} opnieuw bij Uitvragen. |
| `ask.approve.error.taken` | Deze plek is al bezet. |
| `ask.approve.error.changed` | Deze shift is gewijzigd na het antwoord. {name} krijgt de vraag opnieuw. |

Bij `ask.approve.error.lapsed.hint` staat de link `team.plan.ask.action` (Naar Uitvragen).

### Dit keer niet

| Sleutel | Tekst |
|---|---|
| `ask.approve.notThisTime.title` | Dit keer niet voor {name} |
| `ask.approve.notThisTime.body` | {name} krijgt een melding en een mail dat het dit keer niet doorgaat. Zijn shifts op deze plekken zijn weer vrij. |
| `ask.approve.notThisTime.crewBody` | {supplier} krijgt een melding dat {name} dit keer niet nodig is. Deze plek vervalt in zijn aanvraag. |
| `ask.approve.notThisTime.confirm` | Dit keer niet |
| `ask.approve.notThisTime.done` | {name} weet dat het dit keer niet doorgaat. |

### Laten weten

| Sleutel | Tekst |
|---|---|
| `ask.letKnow.title` | Laten weten |
| `ask.letKnow.body` | Wie je niet koos, hoort dat het dit keer niet doorgaat. Zet iemand uit als je hem nog wilt houden. |
| `ask.letKnow.zzp` | {day} · zzp'er |
| `ask.letKnow.crew` | {day} · via {supplier}, die het bericht krijgt |
| `ask.letKnow.confirm` | Laten weten |
| `ask.letKnow.done_one` | {count} persoon weet dat het dit keer niet doorgaat. |
| `ask.letKnow.done_other` | {count} mensen weten dat het dit keer niet doorgaat. |
| `ask.letKnow.partly` | Laten weten aan {done} van {total}. Bij de andere staat waarom het niet kon. |
| `ask.letKnow.waiting_one` | {day}: {count} persoon wacht op bericht |
| `ask.letKnow.waiting_other` | {day}: {count} mensen wachten op bericht |
| `ask.letKnow.action` | Laten weten |

### In Wat op je wacht

| Sleutel | Tekst |
|---|---|
| `ask.can.lapsing_one` | De ja van {name} vervalt over {count} dag |
| `ask.can.lapsing_other` | De ja van {name} vervalt over {count} dagen |
| `ask.can.lapsingToday` | Vandaag kun je voor het laatst akkoord geven op de ja van {name} |

Een ja die binnen zeven dagen vervalt, staat in Wat op je wacht, zonder knop. Een naam van een leverancier vervalt niet.

### Wat vervalt in U.8

De oude uitvraag, Bekijk antwoorden en het paneel Crew aanvragen vervallen in U.8, als het oude model weggaat (ARCHITECTUUR 3.135). Hun sleutels blijven tot dan staan, zodat `npm run texts` blijft kloppen. Bij elke oude tabel staat het in een regel. Samen: `team.ask.*`, `team.crew.*` (behalve `team.crew.cancelSlot*`), `team.waiting.answers_*`, `team.waiting.answers.action`, `team.waiting.inquiryDraft*`, `team.waiting.names*`, `team.who.tab.inquiry`, `team.who.tab.crew`, `team.who.inquiry.*`, `team.who.crew.note`, `team.answers.*`, `inquiry.projects.*`, en de sleutels van hoofdstuk 11 onder Maken (E14) en Antwoorden en toewijzen (E15).

---

## 4. Planbord (J5)

Naamruimte `planBoard` (O.58, ARCHITECTUUR 3.205). Bovenaan de week met `common.periodShort`, vorige en volgende week en Deze week. De telling staat op een regel, met een ? die de woorden uitlegt. Wat open is noemt eerst een botsing, dan de open plekken per project, shift en rol, dan wie er te veel staat. Per persoon staat vast vol en voorlopig gestippeld; een botsing is donker omrand met een !, nooit rood. Bij crew van een leverancier staat er geen botsing (J5 3). Op de telefoon staat een kaart Per dag. Laden, mislukt en geen toegang (I2) volgen de leeswijzer; een leeg filter is `common.state.filtered.title`. Geen prijs op het bord.

### De pagina

| Sleutel | Tekst |
|---|---|
| `planBoard.title` | Planbord |
| `planBoard.week.label` | Week kiezen |
| `planBoard.week.previous` | Vorige week |
| `planBoard.week.next` | Volgende week |
| `planBoard.week.current` | Deze week |

### De telling

| Sleutel | Tekst |
|---|---|
| `planBoard.count` | {projects} in deze week · {slots} · {filled} · {open} |
| `planBoard.count.withClashes` | {projects} in deze week · {slots} · {filled} · {open} · {clashes} |
| `planBoard.count.projects_one` | {count} project |
| `planBoard.count.projects_other` | {count} projecten |
| `planBoard.count.slots_one` | {count} plek |
| `planBoard.count.slots_other` | {count} plekken |
| `planBoard.count.filled` | {count} bezet |
| `planBoard.count.open` | {count} open |
| `planBoard.count.asked` | , waarvan {count} gevraagd |
| `planBoard.count.clashes_one` | {count} botsing |
| `planBoard.count.clashes_other` | {count} botsingen |
| `planBoard.count.help` | Bezet: iemand staat op de plek, vast of voorlopig. Open: nog niemand op de plek, ook als er al iemand voor gevraagd is. De open plekken staan hieronder per project. |
| `planBoard.count.allFilled` | Alle plekken zijn bezet en niemand staat dubbel. |

### Wat open is

| Sleutel | Tekst |
|---|---|
| `planBoard.open.title` | Wat open is |
| `planBoard.open.clash.title` | Botsing |
| `planBoard.open.clash.help` | Iemand staat op twee plekken die tegelijk zijn. Haal hem bij een van de twee projecten van die plek af. Bij crew van een leverancier lost de leverancier het op. |
| `planBoard.open.clash.line` | {name} staat op {day} bij {project} ({shift}) en bij {other} ({otherShift}). |
| `planBoard.open.clash.busy` | {name} staat op {day} bij {project} ({shift}) en is dan ergens anders bezet. |
| `planBoard.open.clash.solve` | Oplossen bij {project} |
| `planBoard.open.clash.other` | of bij {project} |
| `planBoard.open.slot_one` | {count} open plek |
| `planBoard.open.slot_other` | {count} open plekken |
| `planBoard.open.where` | {project} · {days} · {shift} · {role} |
| `planBoard.open.whereState` | {project} · {days} · {shift} · {role} · {state} |
| `planBoard.open.yes` | er zijn namen om uit te kiezen |
| `planBoard.open.asked` | {count} gevraagd, wacht op antwoord |
| `planBoard.open.over_one` | {count} persoon te veel |
| `planBoard.open.over_other` | {count} mensen te veel |
| `planBoard.open.toTeam` | Inplannen |
| `planBoard.open.toAsk` | Naar Uitvragen |
| `planBoard.open.askNew` | Uitvragen |
| `planBoard.open.showAll` | Alle {count} tonen |

### Zoeken en filters

| Sleutel | Tekst |
|---|---|
| `planBoard.search` | Zoek op naam |
| `planBoard.filter.project` | Project |
| `planBoard.filter.project.all` | Alle projecten |
| `planBoard.filter.who` | Wie |
| `planBoard.filter.who.all` | Iedereen |
| `planBoard.filter.who.staff` | Eigen medewerkers |
| `planBoard.filter.who.workers` | Zzp'ers |
| `planBoard.filter.who.crew` | Crew |
| `planBoard.filter.show` | Tonen |
| `planBoard.filter.show.all` | Alles tonen |
| `planBoard.filter.show.open` | Alleen open plekken |
| `planBoard.filter.show.clash` | Alleen botsingen |
| `planBoard.view.label` | Weergave |
| `planBoard.view.person` | Per persoon |
| `planBoard.view.project` | Per project |

### De rijen

| Sleutel | Tekst |
|---|---|
| `planBoard.group.staff` | Eigen medewerkers |
| `planBoard.group.workers` | Zzp'ers |
| `planBoard.group.supplier` | Via {name} |
| `planBoard.row.worker` | zzp'er |
| `planBoard.row.supplier` | met mensen |
| `planBoard.row.via` | via {name} |

### Een cel

| Sleutel | Tekst |
|---|---|
| `planBoard.time` | {start} tot {end} |
| `planBoard.shift` | {name} {start} tot {end} |
| `planBoard.state.firm` | Vast |
| `planBoard.state.provisional` | Voorlopig |
| `planBoard.state.changed` | {state} · gewijzigd, nog geen antwoord |
| `planBoard.cell.title` | {project} · {shift} · {role} · {state} |
| `planBoard.cell.clash` | Botsing |
| `planBoard.cell.changed` | Gewijzigd, nog geen antwoord |
| `planBoard.cell.free` | kan |
| `planBoard.cell.filled` | {filled} van {needed} |
| `planBoard.cell.projectTitle` | {shift} · {filled} van {needed} |
| `planBoard.cell.projectTitleOpen` | {shift} · {filled} van {needed} · nog een plek open |
| `planBoard.project.noDays` | Nog geen dagen |
| `planBoard.project.noDays.link` | Naar Dagen |

### De legenda

| Sleutel | Tekst |
|---|---|
| `planBoard.legend.firm` | Vast |
| `planBoard.legend.provisional` | Voorlopig |
| `planBoard.legend.help` | Vast: de plek is bevestigd. Voorlopig: ingepland, nog niet bevestigd. Je ziet het aan de vorm: vol is vast, gestippeld is voorlopig. Het klokje: de tijden zijn veranderd en de zzp'er of de leverancier heeft er nog niet op geantwoord. De plek blijft vast of voorlopig zoals hij was. |
| `planBoard.legend.clash` | Botsing |
| `planBoard.legend.changed` | Gewijzigd, nog geen antwoord |
| `planBoard.legend.free` | kan · eigen medewerker zonder shift |
| `planBoard.legend.filled` | Bezet van nodig, per shift |
| `planBoard.legend.open` | Nog een plek open |

### Op de telefoon

| Sleutel | Tekst |
|---|---|
| `planBoard.day.label` | Per dag |
| `planBoard.day.line` | {project} · {shift} · {state} |
| `planBoard.day.empty` | Niemand ingepland. |

### Leeg

| Sleutel | Tekst |
|---|---|
| `planBoard.empty.title` | Geen projecten in deze week |
| `planBoard.empty.body` | In deze week staat er op geen van je projecten een shift. Kies een andere week, of ga naar je projecten. |
| `planBoard.empty.link` | Naar Projecten |

### De naam van het raster

| Sleutel | Tekst |
|---|---|
| `planBoard.grid.person` | Wie |
| `planBoard.grid.project` | Project |

---

## 5. Eigen personeel (J6)

Naamruimte `staff`. De tab hoort bij Netwerk; de tabs zelf staan in hoofdstuk 9. De komende shifts tellen met `shift.count`. Een certificaat in het paneel heeft de woorden van het paspoort (`status.certificate.valid`, `status.certificate.expiring`, `status.certificate.expired`, `status.certificate.missing`), zoals op E12. Een teken in de lijst gebruikt `network.row.expiring` en `network.row.noShare`; het filter Eerder is `network.filter.earlier`. Laden en mislukt volgen de leeswijzer.

### De pagina

| Sleutel | Tekst |
|---|---|
| `staff.title` | Eigen personeel |
| `staff.lead` | De mensen die bij je in dienst zijn. In Inplannen zet je ze direct op een shift, zonder uitnodiging en zonder dossier. |
| `staff.invite` | Medewerker uitnodigen |
| `staff.invite.note` | Een zzp'er nodig je niet hier uit, maar in je netwerk. Met hem maak je een klus en een dossier. |
| `staff.search` | Zoek op naam |
| `staff.filter.role` | Rol |
| `staff.filter.role.all` | Alle rollen |

### De lijst

| Sleutel | Tekst |
|---|---|
| `staff.col.name` | Naam |
| `staff.col.roles` | Rollen |
| `staff.col.certificates` | Certificaten |
| `staff.col.shifts` | Komende shifts |
| `staff.col.rate` | Intern uurtarief |
| `staff.row.noRoles` | Nog geen rol |
| `staff.row.expired` | Een certificaat is verlopen |
| `staff.row.missing` | Voor een van zijn rollen ontbreekt een certificaat |
| `staff.row.next` | Eerstvolgende: {date}, {shift}, {project} |
| `staff.row.noShifts` | Geen komende shifts |
| `staff.row.rate` | {amount} per uur |
| `staff.row.rate.none` | Niet ingevuld |

### Uitgenodigd en eerder

| Sleutel | Tekst |
|---|---|
| `staff.invited.title` | Uitgenodigd |
| `staff.invited.since` | Uitgenodigd op {date} |
| `staff.invited.roles` | Rollen na het accepteren: {roles} |
| `staff.invited.note` | Nog niet in te plannen. Zonder account ziet hij zijn shifts niet. De rollen die je meegaf, gelden na het accepteren. |
| `staff.invited.manage` | Uitnodiging beheren bij Team en rollen |
| `staff.earlier.row` | Geen toegang meer sinds {date} |

### Het paneel van een medewerker

| Sleutel | Tekst |
|---|---|
| `staff.panel.roles` | Rollen |
| `staff.panel.roles.edit` | Rollen kiezen |
| `staff.panel.roles.hint` | Kies uit de rollen van jullie bedrijf. Wat je kiest, geldt meteen in Inplannen. |
| `staff.panel.roles.none` | Nog geen rol. In Inplannen vindt het filter Heeft de rol hem dan niet. |
| `staff.panel.roles.own` | Staat de rol er niet bij? Maak hem bij Onze rollen. |
| `staff.panel.roles.own.link` | Naar Onze rollen |
| `staff.panel.roles.saved` | De rollen van {name} zijn opgeslagen. |
| `staff.panel.certificates` | Certificaten |
| `staff.panel.certificates.none` | Nog geen certificaten. |
| `staff.panel.certificates.notShared` | {name} deelt zijn paspoort niet met jullie. Daarom zie je zijn certificaten niet. |
| `staff.panel.certificates.missing` | Voor {role} ontbreekt {certificate}. |
| `staff.panel.shifts` | Shifts in de komende vier weken |
| `staff.panel.shifts.none` | Geen shifts in de komende vier weken. |
| `staff.panel.message` | Bericht sturen |
| `staff.panel.access` | Toegang intrekken doet de eigenaar, bij Team en rollen. Zijn komende shifts komen dan open. |
| `staff.panel.access.link` | Naar Team en rollen |

`staff.invited.manage` en `staff.panel.access.link` ziet alleen de eigenaar: Team en rollen is van hem (H3). Een planner ziet `staff.panel.access` zonder link.

### Het interne uurtarief (alleen de eigenaar)

Het veld is leeg tot de eigenaar het invult. Geen voorbeeld in het veld (J6 4).

| Sleutel | Tekst |
|---|---|
| `staff.panel.rate` | Intern uurtarief |
| `staff.panel.rate.note` | Alleen de eigenaar ziet dit: niet de planner, niet {name} zelf, en het staat niet in Inplannen of op het Planbord. Kordis rekent er niet mee. |
| `staff.panel.rate.none` | Niet ingevuld |
| `staff.panel.rate.current` | {amount} per uur, sinds {date} |
| `staff.panel.rate.next` | {amount} per uur vanaf {date} |
| `staff.panel.rate.add` | Uurtarief invullen |
| `staff.panel.rate.change` | Uurtarief wijzigen |
| `staff.panel.rate.amount` | Bedrag per uur |
| `staff.panel.rate.amount.error` | Vul een bedrag per uur in. |
| `staff.panel.rate.from` | Gaat in op |
| `staff.panel.rate.from.error` | Kies de dag waarop het uurtarief ingaat. |
| `staff.panel.rate.saved` | Het uurtarief is opgeslagen. |

### Standen

| Sleutel | Tekst |
|---|---|
| `staff.empty.title` | Hier staan de mensen die bij je in dienst zijn |
| `staff.empty.body` | Je plant ze in zonder uitnodiging en zonder dossier. Een zzp'er hoort hier niet, maar in je netwerk. |
| `staff.empty.planner` | Een medewerker uitnodigen doet de eigenaar, bij Team en rollen. |
| `staff.closed` | Je kunt je personeel lezen. Uitnodigen kan weer als je abonnement loopt. |
| `staff.closed.link` | Naar Modules en abonnement |

### Je paspoort delen met je bedrijf (F1)

Naamruimte `passport`. Voor wie medewerker of crewlid is, een blok per bedrijf, onder Certificaten. Het staat uit tot hij het zelf aanzet (ARCHITECTUUR 3.99).

| Sleutel | Tekst |
|---|---|
| `passport.employer.title` | Delen met je bedrijf |
| `passport.employer.lead` | Zet je het aan, dan zien de eigenaar en de planners van {orgName} je certificaten. Zo weten ze voor welk werk je ze hebt. Uitzetten kan altijd. |
| `passport.employer.switch` | Delen met {orgName} |
| `passport.employer.on` | {orgName} ziet je certificaten. |
| `passport.employer.off` | {orgName} ziet je certificaten niet. |

---

## 6. Project aanmaken en bewerken (E3, E5)

Naamruimte `project`. Na opslaan opent het project op Opzet; de stappen staan in hoofdstuk 1 (`project.steps`).

### Dupliceren (E4, O.45)

Een venster vanuit Meer op het project. De periode is zo lang als die van het oude project en begint op de eerste dag die je kiest. Wie gevraagd is en wie er staat, gaat nooit mee; met het vinkje staan de gevraagde mensen klaar in Uitvragen, zonder dat ze iets krijgen.

| Sleutel | Tekst |
|---|---|
| `project.duplicate.title` | {name} dupliceren |
| `project.duplicate.body` | Je krijgt een nieuw project met dezelfde rollen, shifts en projectleider. Wie er staat en de klussen gaan niet mee. |
| `project.duplicate.start` | Eerste dag |
| `project.duplicate.shift` | De dagen schuiven mee: {from} tot {to}. |
| `project.duplicate.documents` | Ook de documenten meenemen |
| `project.duplicate.people` | Dezelfde mensen klaarzetten in Uitvragen |
| `project.duplicate.people.tip` | Ze krijgen nog niets. Ze staan klaar, en jij verstuurt de uitvraag als het project er is. |
| `project.duplicate.submit` | Dupliceren |
| `project.duplicate.done` | {name} staat bij Projecten, in Optie. |

### Bewerken (E5)

`project.edit.shorten` blijft voor een klus zonder shifts. Bij een kortere periode met mensen op shifts staat `project.edit.shorten.shifts`, met per persoon `project.edit.shorten.item`.

| Sleutel | Tekst |
|---|---|
| `project.edit.period.longer` | De nieuwe dagen staan daarna leeg in Dagen. Wat er al staat, blijft. |
| `project.edit.shorten.shifts` | Deze periode kan niet. Op de dagen die wegvallen staan nog mensen: {list}. Haal ze eerst van die shifts, in Inplannen. |
| `project.edit.shorten.item` | {name} op {dates} |
| `project.edit.shorten.link` | Naar Inplannen |
| `project.edit.shorten.empty.title` | Dagen met shifts vallen weg |
| `project.edit.shorten.empty.body_one` | Op de dagen die wegvallen staat {count} shift, zonder mensen. Die gaat weg met de dagen. |
| `project.edit.shorten.empty.body_other` | Op de dagen die wegvallen staan {count} shifts, zonder mensen. Die gaan weg met de dagen. |
| `project.edit.shorten.empty.confirm` | Periode aanpassen |

---

## 7. Mensen (E4.1), sinds 25-12 Dossiers en Inhuur

Naamruimte `people`. De shifts van iemand staan kort als `shift.days`, en opengeklapt per shift als `shift.line` met het woord uit `status.slot`. Openen en dichtklappen is `common.show` en `common.hide`. Bij crew staat per naam alleen `status.slot.missing` als er een vereist certificaat ontbreekt.

### Met shifts

`people.role.open.shifts` en `people.role.plan` staan bij een rol op een project met shifts. Op een project zonder shifts blijven `people.role.open` en `people.role.hire`.

| Sleutel | Tekst |
|---|---|
| `people.crew.title` | Crew van {supplier} |
| `people.crew.note` | Je ziet de namen en of er een vereist certificaat ontbreekt. De rest regelt {supplier} met zijn mensen. |
| `people.crew.waiting` | {supplier} heeft nog geen namen gegeven. |

### Wat verandert

| Sleutel | Tekst | Vervangt bij de bouw |
|---|---|---|

---

## 8. Persoon inhuren (E6)

Naamruimte `hire`. Vanuit Inhuur (J2) en vanuit een persoon (E12) is dit een paneel met de shifts; sluiten is `common.close`. Of iemand kan, staat per shift als `shift.availability.free`, `shift.availability.busy` of `shift.availability.unknown`, met `status.slot.clash.ownProject` of `status.slot.clash.busy` bij een botsing. In de samenvatting staan de shifts als `shift.days`. Zonder shifts, vanuit het menu van het project of het netwerk, blijft alles zoals in TEKSTEN-M2A 6.

### De shifts (blok 2)

| Sleutel | Tekst |
|---|---|
| `hire.shifts.title` | Shifts |
| `hire.shifts.hint` | De shifts die je koos. Je kunt shifts toevoegen of weghalen. |
| `hire.shifts.remove` | {shift} weghalen |
| `hire.shifts.error` | Kies minstens een shift. |
| `hire.terms.perJob` | De afspraken gelden voor de hele klus, voor alle shifts samen. Een shift heeft geen eigen prijs. |

### Versturen vanuit Inhuur

`hire.send.note.shifts` en `hire.send.done.shifts` staan bij een klus met shifts. Zonder shifts blijven `hire.send.note` en `hire.send.done`.

| Sleutel | Tekst |
|---|---|
| `hire.send.note.shifts` | Na het versturen liggen de afspraken vast. {name} zegt per shift of hij komt. Een shift leegmaken doe je daarna in Inplannen, de tijden van een shift aanpassen in Dagen. |
| `hire.send.done.shifts` | De uitnodiging is verstuurd naar {name}. De plekken staan in Inplannen op Uitgenodigd. |

### Vanuit een crewaanvraag (J12)

Voor de leverancier, als hij een zzp'er kiest. De vraag over leiding en toezicht is `hire.chain.q2` met zijn antwoorden, controlevragen en melding (TEKSTEN-M2A 6, In een keten). De vraag wie de overeenkomst sluit, staat hier niet (J12 8). Zonder naam is `{name}` `hire.chain.someone`.

| Sleutel | Tekst |
|---|---|
| `hire.crewRequest.title` | Je huurt iemand in voor de aanvraag van {orgName} |
| `hire.crewRequest.body` | Jij bent de opdrachtgever van {name}. Jij maakt het dossier. {orgName} ziet alleen de naam van {name} en of er een vereist certificaat ontbreekt, voor de shifts die hij accepteert. Geen prijs en geen dossier. |
| `hire.crewRequest.contract` | Je levert via een aanvraag, dus jij sluit de overeenkomst met {name}. Wil je iemand alleen aanbrengen, zet de plek dan op Niet te leveren. Dan nodigt {orgName} hem zelf uit. |
| `hire.crewRequest.role` | Jouw rol: {role} |
| `hire.crewRequest.certificates` | Wat {orgName} voor deze plekken vraagt |
| `hire.crewRequest.terms` | Deze afspraken zijn tussen jou en {name}. {orgName} ziet ze niet. |
| `hire.crewRequest.done` | De uitnodiging is verstuurd naar {name}. {orgName} ziet zijn naam voor de shifts die hij accepteert. |
| `hire.crewRequest.back` | Terug naar de aanvraag |

---

## 9. Netwerk (E10)

Naamruimte `network`. Bij een crew-leverancier staat de stand van de afspraak met de woorden van J10 (deel B). Favoriet werkt op E12 met dezelfde sleutels.

### De tabs

| Sleutel | Tekst |
|---|---|
| `network.tabs.label` | Onderdelen van Netwerk |
| `network.tab.network` | Netwerk |
| `network.tab.staff` | Eigen personeel |
| `network.tab.suppliers` | Afspraken met crew-leveranciers |

### Favorieten en notities

| Sleutel | Tekst |
|---|---|
| `network.favorite` | Favoriet |
| `network.favorite.add` | Markeren als favoriet |
| `network.favorite.remove` | Geen favoriet meer |
| `network.favorite.added` | {name} is een favoriet van jullie. |
| `network.favorite.removed` | {name} is geen favoriet meer. |
| `network.favorite.note` | Een favoriet geldt voor jullie hele bedrijf en is alleen voor jullie zelf. De persoon ziet het niet, en een favoriet komt niet bovenaan. |
| `network.filter.favorites` | Favorieten |
| `network.row.note` | Heeft een notitie |

### Crew-leveranciers

| Sleutel | Tekst |
|---|---|
| `network.row.supplier` | Crew-leverancier |
| `network.filter.suppliers` | Crew-leveranciers |
| `network.suppliers.empty` | Je werkt nog met geen enkele crew-leverancier. Voeg er een toe bij Afspraken met crew-leveranciers. |
| `network.suppliers.empty.link` | Naar Afspraken met crew-leveranciers |

---

## 10. Persoon in het netwerk (E12)

Naamruimte `person`. Favoriet is `network.favorite` met zijn sleutels (hoofdstuk 9). Bij Inplannen staat per shift `shift.line`, of hij kan als `shift.availability.*`, en bij een botsing `status.slot.clash.ownProject` of `status.slot.clash.busy`. Daarna opent Persoon inhuren als paneel, met de teksten van hoofdstuk 8. De onderdelen en de keuzes van de terugblik zelf staan bij J9 (deel B).

### De kop

| Sleutel | Tekst |
|---|---|
| `person.plan` | Inplannen |
| `person.message` | Bericht sturen |

### Inplannen

| Sleutel | Tekst |
|---|---|
| `person.plan.title` | {name} inplannen |
| `person.plan.project` | Op welk project? |
| `person.plan.project.none` | Je hebt geen project met dagen en een open plek. |
| `person.plan.project.none.link` | Naar Projecten |
| `person.plan.shifts` | Welke shifts? |
| `person.plan.shifts.hint` | De shifts met een open plek. Per shift zie je of {name} kan. |
| `person.plan.shifts.none` | Op dit project is geen shift met een open plek. |
| `person.plan.shift.roles` | Open voor {roles} |
| `person.plan.submit` | Verder |
| `person.plan.error` | Kies minstens een shift. |

### De eigen notitie

| Sleutel | Tekst |
|---|---|
| `person.note.title` | Notitie |
| `person.note.label` | Notitie over {name} |
| `person.note.hint` | Schrijf alleen wat je ook aan {name} zou laten lezen. {name} ziet de notitie niet, en de notitie komt nooit in een dossier, een klus of een uitvraag. Vraagt {name} om inzage in zijn gegevens, dan kan de notitie daarbij horen. |
| `person.note.empty` | Nog geen notitie. |
| `person.note.add` | Notitie schrijven |
| `person.note.edited` | Gewijzigd door {name} op {date} |
| `person.note.saved` | De notitie is opgeslagen. |
| `person.note.error` | De notitie is te lang. Maak hem korter. |

### Terugblik

| Sleutel | Tekst |
|---|---|
| `person.reviews.title` | Terugblik |
| `person.reviews.lead` | Per afgeronde klus wat jullie over het werk zeiden, en wat {name} over jullie zei, zodra het te lezen is. |
| `person.reviews.ours` | Van jullie |
| `person.reviews.theirs` | Van {name} |
| `person.reviews.hidden` | Nog niet te lezen. Dat kan als jullie allebei invulden, of vanaf {date}. |
| `person.reviews.notGiven` | Niet ingevuld |
| `person.reviews.open` | Jullie kunnen nog invullen tot {date}. |
| `person.reviews.give` | Invullen |
| `person.reviews.empty` | Nog geen terugblik. Die komt na een afgeronde klus. |
| `person.reviews.all` | Naar Terugblik |
| `person.passport.reviews.title` | Terugblik van andere opdrachtgevers |
| `person.passport.reviews.note` | {name} toont dit op zijn paspoort. Je ziet niet van welke opdrachtgever het is, en niet het project of de datum. |
| `person.passport.reviews.empty` | Nog niets van andere opdrachtgevers. |

---

## 11. Uitvragen (E13, E14, E15)

Naamruimten `inquiries` en `inquiry`. Maken en antwoorden bekijken zijn panelen in Inhuur (J2). De titel van het paneel met antwoorden en de regel over andere projecten staan in hoofdstuk 3 (`team.answers`). Een plek in een uitvraag heeft het woord `status.slot.inquired`. Een concept staat in Inhuur als `team.waiting.inquiryDraft`.

In dit hoofdstuk vervangt een sleutel in de kolom Vervangt bij de bouw de oude alleen bij de uitvraag per shift. De uitvraag per periode, voor een project zonder shifts, houdt de oude (hoofdstuk 23, ARCHITECTUUR 3.104).

### Uitvragen, de lijst (E13)

| Sleutel | Tekst |
|---|---|
| `inquiries.choose.submit` | Naar Uitvragen |

| Sleutel | Tekst | Vervangt bij de bouw |
|---|---|---|

### Een uitvraag over meer projecten

Wie `/uitvragen/:id` opent bij een uitvraag over meer projecten, krijgt deze lijst. Per project staat `inquiries.row.places`. Het paneel in Inhuur gebruikt `inquiry.projects.toTeam` voor de link naar een ander project.

Vervallen in U.8: een uitvraag hoort sinds U.8 bij een project (J16, ARCHITECTUUR 3.137).

`inquiry.projects.*` vervalt in U.8: een uitvraag hoort sinds U.1 bij een project (KE-23 vervalt).

### Maken, als paneel in Inhuur (E14)

`inquiry.new.what.need.shifts` staat bij een regel met shifts. Bij een regel met dagen blijft `inquiry.new.what.need`.

Vervallen in U.8: een uitvraag hoort sinds U.8 bij een project (J16, ARCHITECTUUR 3.137).

Vervallen in U.8: een uitvraag hoort sinds U.8 bij een project (J16, ARCHITECTUUR 3.137).

De sleutels van Maken (E14) hierboven vervallen in U.8, met het paneel Uitvraag: het paneel Uitvragen gebruikt `ask.panel.*`, `ask.who.*` en `ask.send.*` (hoofdstuk 3a).

### Antwoorden en toewijzen, als paneel in Inhuur (E15)

Vervallen in U.8: een uitvraag hoort sinds U.8 bij een project (J16, ARCHITECTUUR 3.137).

`inquiry.scope.allProjects` staat in het venster bij Uitvraag sluiten en bij Uitvraag intrekken, onder `inquiry.close.body` en `inquiry.cancel.body`.

Vervallen in U.8: een uitvraag hoort sinds U.8 bij een project (J16, ARCHITECTUUR 3.137).

De sleutels van Antwoorden en toewijzen (E15) hierboven vervallen in U.8: akkoord geven gebeurt in Inplannen met `ask.approve.*` (hoofdstuk 3b).

---

## 12. Klus en dossier (D2)

De blokken staan op D2 en F4: ze worden een keer gebouwd (F4 8). Een klus zonder shifts houdt de teksten van TEKSTEN-APP-M2B 1. De stand per shift is `status.shift`, een shift in een regel is `shift.line`, `shift.line.nextDay` en `shift.role` (TEKSTEN-APP-MPA 1). Wie een voorstel doet zonder account, krijgt `link.account.reason.propose`.

### De uitnodiging

| Sleutel | Tekst |
|---|---|
| `job.invite.ask.shifts` | Bekijk je shifts en de afspraken, en zeg per shift of je komt. |

### Je shifts

| Sleutel | Tekst |
|---|---|
| `job.shifts.title` | Je shifts |
| `job.shifts.lead` | De uitnodiging vraagt al deze shifts. Kan je er een niet, vink hem dan uit. |
| `job.shifts.day` | {weekday} {date} |
| `job.shifts.check` | Ik doe {shift} op {date} |
| `job.shifts.count` | {checked} van de {total} shifts aangevinkt |
| `job.shifts.all` | Alles aanvinken |
| `job.shifts.confirmed` | {orgName} heeft de planning bevestigd op {date}. |
| `job.shifts.clash.job` | Botst met je shift bij {orgName} |
| `job.shifts.clash.block` | Botst met een blokkade in je agenda |
| `job.shifts.clash.note` | Alleen jij ziet dit. {orgName} ziet het niet. |

### Accepteren per shift

| Sleutel | Tekst |
|---|---|
| `job.accept.part` | Accepteer {count} van de {total} shifts |
| `job.accept.none` | Je hebt geen shift aangevinkt. Doe je deze klus niet, wijs hem dan af. |
| `job.accept.note.shifts` | Met accepteren bevestig je de shifts die je aanvinkte en de afspraken hierboven. |
| `job.accept.part.note` | De shifts die je niet aanvinkt, komen open voor iemand anders. {orgName} ziet dat je die niet kon. |

Alles aangevinkt is de knop `job.accept` en daarna de melding `job.accepted`, zoals nu.

### Andere dagen of tijden voorstellen

| Sleutel | Tekst |
|---|---|
| `job.times.propose` | Andere dagen of tijden voorstellen |
| `job.times.title` | Andere dagen of tijden voorstellen aan {orgName} |
| `job.times.lead` | Zeg per shift of je hem doet zoals gevraagd, op andere tijden, of niet. Mis je een dag, voeg hem dan toe. |
| `job.times.terms` | Andere tijden veranderen de afspraken niet: de prijs blijft die van de klus. Wil je daardoor een andere prijs, stel dan andere afspraken voor. |
| `job.times.option.asked` | Zoals gevraagd |
| `job.times.option.other` | Andere tijden |
| `job.times.option.cannot` | Kan ik niet |
| `job.times.start` | Begin |
| `job.times.end` | Eind |
| `job.times.addDay` | Een dag toevoegen |
| `job.times.addDay.date` | Dag |
| `job.times.addDay.remove` | Dag weghalen |
| `job.times.error.time` | Vul een begin en een eind in. |
| `job.times.error.end` | Het eind is gelijk aan het begin. Kies een ander eind. |
| `job.times.error.same` | Je voorstel is gelijk aan wat er gevraagd is. Pas een shift aan, of accepteer. |
| `job.times.sent` | Je voorstel ligt bij {orgName}. Gaat {orgName} akkoord, dan is de klus geaccepteerd met de shifts uit je voorstel. |
| `job.times.sent.accepted` | Je voorstel ligt bij {orgName}. Tot {orgName} akkoord gaat, gelden je shifts zoals ze zijn. |
| `job.times.busy` | Er loopt al een voorstel over de afspraken. Als dat is beantwoord, kun je andere dagen of tijden voorstellen. |

De toelichting en de knop zijn die van een voorstel over de afspraken: `job.propose.note`, `job.propose.note.hint` en `job.propose.submit`.

### Er loopt een voorstel over dagen en tijden

| Sleutel | Tekst |
|---|---|
| `job.times.pending.title` | Je voorstel over dagen en tijden |
| `job.times.asked` | Gevraagd |
| `job.times.offered` | Jouw voorstel |
| `job.times.row.other` | {start} tot {end} |
| `job.times.row.added` | Dag erbij |
| `job.times.back.title` | {orgName} stelt andere dagen of tijden voor |
| `job.times.back.theirs` | Voorstel van {orgName} |
| `job.times.back.accept` | Akkoord |
| `job.times.back.decline` | Afwijzen |

Zoals gevraagd en Kan ik niet staan in een regel met `job.times.option.asked` en `job.times.option.cannot`.

### Een gewijzigde shift

| Sleutel | Tekst |
|---|---|
| `job.change.title` | Nieuwe tijden voor {shift} op {date} |
| `job.change.lead` | {orgName} heeft deze shift gewijzigd nadat je accepteerde. Tot je antwoordt, gelden de oude tijden. |
| `job.change.was` | Oude tijden |
| `job.change.becomes` | Nieuwe tijden |
| `job.change.until` | Antwoorden kan tot de shift begint, op {date} om {time}. |
| `job.change.accept` | Akkoord |
| `job.change.accept.done` | Je bent akkoord. De nieuwe tijden gelden. |
| `job.change.cannot` | Kan ik niet |
| `job.change.cannot.title` | {shift} gaat van je klus af |
| `job.change.cannot.body` | Kan je niet op de nieuwe tijden, dan gaat deze shift van je klus af en komt de plek open. Je andere shifts en je afspraken blijven staan. |
| `job.change.cannot.confirm` | Kan ik niet |
| `job.change.cannot.done` | De shift is van je klus af. {orgName} krijgt een melding. |
| `job.change.cannot.last.title` | Dit is je laatste shift op {projectName} |
| `job.change.cannot.last.body` | Gaat deze shift van je klus af, dan blijft er geen klus over. Dat doe je met Ik kan toch niet: de klus wordt geannuleerd en {orgName} krijgt je bericht. |
| `job.change.lapsed` | {shift} is begonnen zonder je antwoord. De oude tijden gelden. {orgName} beslist of je de plek houdt. |

Bij de laatste shift gaat de knop `job.withdraw` naar het venster Ik kan toch niet (`job.withdraw.*`). Ander voorstel opent het formulier van Andere dagen of tijden voorstellen met deze shift.

### Shifts erbij

Kiest de planner in Inhuur iemand die al een klus op het project heeft, dan komen de shifts bij die klus (ARCHITECTUUR 3.90). Ze staan in Je shifts met de stand `status.shift.waiting`.

| Sleutel | Tekst |
|---|---|
| `job.shifts.added` | {orgName} vraagt je ook voor deze shifts. Zeg per shift of je komt. Je afspraken blijven zoals ze zijn. |
| `job.shifts.added.accept` | Deze shifts accepteren |
| `job.shifts.added.decline` | Deze shifts afwijzen |
| `job.shifts.added.accepted_one` | Je hebt {count} shift erbij geaccepteerd. |
| `job.shifts.added.accepted_other` | Je hebt {count} shifts erbij geaccepteerd. |
| `job.shifts.added.declined` | Je hebt deze shifts afgewezen. {orgName} hoort het, en je andere shifts blijven staan. |

### De snelle route

| Sleutel | Tekst |
|---|---|

## 13. Klusdetail (F4)

F4 heeft de blokken van D2 (hoofdstuk 12). Wat er alleen op F4 staat:

### Wat er nu van je gevraagd wordt

| Sleutel | Tekst |
|---|---|
| `job.todo.change_one` | Antwoorden op nieuwe tijden voor {count} shift |
| `job.todo.change_other` | Antwoorden op nieuwe tijden voor {count} shifts |
| `job.todo.timesBack` | Antwoorden op het voorstel van {orgName} over dagen en tijden |
| `job.todo.view` | Bekijken |

### De chat en berichten

Alleen de links. De chat zelf staat in TEKSTEN-APP-MPB.

De link naar de chat is `chat.open`, die naar Berichten `messages.all` (TEKSTEN-APP-MPB 1 en 2).

### Afmelden

Afmelden voor een shift gebruikt `shift.signOff`, `shift.signOff.title`, `shift.signOff.body`, `shift.signOff.confirm` en `shift.signOff.done` (TEKSTEN-APP-MPA 1). Onderaan de pagina kiest hij een of meer shifts tegelijk. Deze sleutels zijn nieuw in `shift`, omdat de agenda (G1) ze ook gebruikt.

| Sleutel | Tekst |
|---|---|
| `shift.signOff.many` | Afmelden voor shifts |
| `shift.signOff.many.title` | Afmelden voor shifts |
| `shift.signOff.choose` | Kies de shifts waarvoor je je afmeldt. Shifts die voorbij zijn, staan er niet bij. |
| `shift.signOff.choose.error` | Kies minstens een shift. |
| `shift.signOff.doneCount_one` | Je bent afgemeld voor {count} shift. |
| `shift.signOff.doneCount_other` | Je bent afgemeld voor {count} shifts. |
| `job.signOff.whole` | Kan je de hele klus niet meer, kies dan Ik kan toch niet. |
| `job.signedOff.all` | Je bent afgemeld voor al je shifts. De klus en je afspraken blijven staan. {orgName} beslist of de klus doorgaat. |

`job.signOff.crew` staat in het venster in plaats van `shift.signOff.body` als de klus van een crew-leverancier komt.

#### Iemand voordragen (R.3, ARCHITECTUUR 3.139)

Een zzp'er kan bij het afmelden iemand voordragen die zijn plek overneemt, op F4 en in de agenda (G1). Een medewerker en een crewlid niet. Er is geen vrij veld: een naam en een e-mailadres. Zijn plek komt meteen open; het bedrijf kiest Uitnodigen of Dit keer niet. Het blok onder Afmelden op F4 zegt nooit of wie hij voordroeg al bij het bedrijf bekend is.

| Sleutel | Tekst |
|---|---|
| `shift.signOff.propose.question` | Wil je iemand voordragen die je plek overneemt? |
| `shift.signOff.propose.none` | Niemand |
| `shift.signOff.propose.someone` | Iemand voordragen |
| `shift.signOff.propose.body` | Het bedrijf krijgt de naam en het e-mailadres, en kiest of het die persoon uitnodigt. Je plek komt meteen open. |
| `shift.signOff.propose.name` | Naam |
| `shift.signOff.propose.email` | E-mailadres |
| `shift.signOff.propose.name.error` | Vul een naam in. |
| `shift.signOff.propose.email.error` | Vul een e-mailadres in, zoals naam@bedrijf.nl. |
| `shift.signOff.propose.self` | Je kan jezelf niet voordragen. Vul het adres in van wie je plek overneemt. |
| `shift.signOff.propose.taken` | Deze persoon staat al op deze shifts. Draag iemand anders voor, of kies Niemand. |
| `job.replacement.title` | Je droeg {name} voor |
| `job.replacement.open` | {orgName} kiest of {name} wordt uitgenodigd. |
| `job.replacement.taken` | {orgName} nodigt {name} uit. |
| `job.replacement.declined` | {orgName} kiest dit keer zelf wie je plek overneemt. |
| `job.replacement.lapsed` | De shifts zijn begonnen. Je voorstel is vervallen. |
| `job.link.signOff` | Afmelden voor shifts |
| `job.link.signOff.body` | Afmelden doe je in je account. Log in en kies de shifts. |

`job.link.signOff` en `job.link.signOff.body` staan op D2 bij een klus die hij al accepteerde, met shifts die nog komen. De knop gaat naar inloggen en daarna naar de klus (F4).

## 14. Mijn klussen (F3)

De stand van een klus met shifts gebruikt de woorden van `status.step.worker` (TEKSTEN-APP-M2A 1). Een voorstel over dagen en tijden heeft dezelfde standen als een voorstel over de afspraken: `status.step.worker.proposal` en `status.step.worker.proposalBack`. De dagen van een klus met shifts staan als `shift.days`.

| Sleutel | Tekst |
|---|---|
| `status.step.worker.awaiting_times` | Jij: nieuwe tijden |
| `status.step.worker.action.awaiting_times` | Bekijk de tijden |
| `status.step.worker.signed_off` | Afgemeld |
| `jobs.row.signedOff_one` | Afgemeld voor {count} shift |
| `jobs.row.signedOff_other` | Afgemeld voor {count} shifts |

Jij: nieuwe tijden staat op de tab Wacht op mij. Afgemeld staat bij een klus waarvan hij zich voor alle shifts afmeldde, onder Komend tot de laatste shift voorbij is.

## 15. Uitvraag beantwoorden (D4)

Een uitvraag zonder shifts houdt de teksten van TEKSTEN-APP-M2B 6. Kan ik en Kan ik niet zijn `answer.yes` en `answer.no`; een shift in een regel is `shift.line`, `shift.line.nextDay` en `shift.role`.

### De pagina

Vervallen in U.8: een uitvraag hoort sinds U.8 bij een project (J16, ARCHITECTUUR 3.137).

### Kan ik alles, Kan ik niets

Vervallen in U.8: een uitvraag hoort sinds U.8 bij een project (J16, ARCHITECTUUR 3.137).

### Standen

Vervallen in U.8: een uitvraag hoort sinds U.8 bij een project (J16, ARCHITECTUUR 3.137).

Bij een shift waarop hij ja zei en niet is toegewezen, staat `status.answer.not_this_time`. De andere botsingen zijn `answer.agenda.job`, `answer.agenda.block` en `answer.agenda.hold`, met `answer.agenda.note` eronder.

## 16. Uitvraag beantwoorden (F8)

F8 gebruikt de teksten van D4 (hoofdstuk 15). Daarbij:

Vervallen in U.8: een uitvraag hoort sinds U.8 bij een project (J16, ARCHITECTUUR 3.137).

## 17. Werk-paspoort (F1)

### Terugblik

| Sleutel | Tekst |
|---|---|
| `passport.lookback.title` | Terugblik |
| `passport.lookback.lead` | Na een klus zeggen jij en je opdrachtgever hoe het werk ging. Hier staat wat opdrachtgevers over jouw werk zeiden, zodra het te lezen is. |
| `passport.lookback.empty` | Nog niets te lezen. Na een klus krijgen jij en je opdrachtgever de vraag hoe het ging. |
| `passport.lookback.row` | {orgName}, {projectName}, {date} |
| `passport.lookback.link` | Naar Terugblik |
| `passport.lookback.work` | Een terugblik gaat over het werk. Hij heeft niets met een dossier te maken. |
| `passport.lookback.show` | Toon op mijn paspoort |
| `passport.lookback.show.on` | Een opdrachtgever met wie je je paspoort deelt, ziet wat opdrachtgevers over je werk zeiden. Zonder de naam van het bedrijf, zonder project en zonder datum. |
| `passport.lookback.show.off` | Geen opdrachtgever ziet dit op je paspoort. Wie zelf iets over je werk zei, leest alleen dat, bij Terugblik. |
| `passport.lookback.show.all` | Je kiest voor alles samen. Een terugblik aanpassen of weghalen kan niet. |
| `passport.lookback.show.during` | Tijdens een klus ziet een opdrachtgever alleen wat die klus nodig heeft. Wat opdrachtgevers over je werk zeiden, hoort daar niet bij. |
| `passport.lookback.turnedOn` | Wat opdrachtgevers over je werk zeiden, staat nu op je paspoort. |
| `passport.lookback.turnedOff` | Wat opdrachtgevers over je werk zeiden, staat niet meer op je paspoort. |

### Wat aandacht vraagt en delen

| Sleutel | Tekst |
|---|---|
| `passport.attention.lookback` | Hoe ging het bij {orgName}? Je kunt je terugblik invullen tot {date}. |
| `passport.attention.lookback.action` | Terugblik invullen |
| `passport.sharing.on.lookback` | Wat opdrachtgevers over je werk zeiden, staat op je paspoort. {orgName} ziet dat ook, zonder hun naam. |

`passport.sharing.on.lookback` staat onder `passport.sharing.on` als de schakelaar Toon op mijn paspoort aan staat.

## 18. Beschikbaarheid (F5)

### De pagina

| Sleutel | Tekst | Vervangt bij de bouw |
|---|---|---|
| `availability.lead.shifts` | Een opdrachtgever in je netwerk ziet alleen of je kan, per dag of per shift. Nooit waarom, nooit wat er in je eigen agenda staat, en nooit voor wie je dan werkt. | `availability.lead` |

### Uit je eigen agenda

| Sleutel | Tekst |
|---|---|
| `availability.own.title` | Uit je eigen agenda |
| `availability.own.lead` | Wat bezet is in deze agenda's, telt als niet beschikbaar. Kordis weet alleen wanneer, niet wat het is. |
| `availability.own.row.fetched` | {name}: opgehaald op {date} om {time} |
| `availability.own.row.failed` | {name}: ophalen lukt niet sinds {date}. De laatst opgehaalde tijden tellen nog. |
| `availability.own.allOff` | Al je eigen agenda's staan uit. Er telt nu niets uit mee. |
| `availability.own.empty` | Je kunt je eigen agenda's toevoegen, zodat wat daar bezet is hier meetelt. Het hoeft niet. |
| `availability.own.link` | Naar Agenda koppelen |

### De kalender

| Sleutel | Tekst |
|---|---|
| `availability.day.title` | Wat er op {date} staat |
| `availability.day.busy` | Bezet in {calendar}, {start} tot {end} |
| `availability.day.busy.allDay` | De hele dag bezet in {calendar} |
| `availability.legend.busy` | Bezet in je eigen agenda |

### Hoe het telt

| Sleutel | Tekst |
|---|---|

## 19. Mijn voorwaarden (F6)

### Het formulier voor de afspraken (`terms`)

De vierde toeslag, naast `terms.surcharge.night`, `terms.surcharge.weekend` en `terms.surcharge.holiday`. Hij werkt zoals die drie: geen, een percentage van de prijs, of een vast bedrag per uur of per dag, met dezelfde hulp en dezelfde fouten. In de samenvatting en bij wat er anders is, staat hij met `{kind}` in dezelfde regels. De volgorde is avond, nacht, weekend, feestdag.

| Sleutel | Tekst |
|---|---|
| `terms.surcharge.evening` | Avond |

## 20. Mijn opdrachtgevers (F9)

### Een opdrachtgever

| Sleutel | Tekst |
|---|---|
| `client.message` | Bericht sturen |
| `client.message.note` | Je bericht gaat naar {orgName}: de eigenaar en de planners lezen het. |
| `client.sharing.on.lookback` | Wat opdrachtgevers over je werk zeiden, staat op je paspoort. {orgName} ziet dat ook, zonder hun naam. |

### Terugblik

| Sleutel | Tekst |
|---|---|
| `client.lookback.title` | Terugblik |
| `client.lookback.given` | Wat jij over {orgName} zei |
| `client.lookback.received` | Wat {orgName} over jouw werk zei |
| `client.lookback.hidden` | Te lezen als jullie allebei iets zeiden, of vanaf {date}. |
| `client.lookback.empty` | Nog geen terugblik met {orgName}. Na een klus krijgen jullie allebei de vraag hoe het ging. |
| `client.lookback.only` | Wat jij over {orgName} zegt, leest alleen {orgName}. |
| `client.lookback.link` | Naar Terugblik |

## 21. Agenda (G1)

### De pagina

| Sleutel | Tekst | Vervangt bij de bouw |
|---|---|---|

| Sleutel | Tekst |
|---|---|

`agenda.own.note` is voor een zzp'er, `agenda.own.note.staff` voor een medewerker en een crewlid: zij hebben geen Beschikbaarheid.

### Een shift

| Sleutel | Tekst |
|---|---|
| `agenda.item.shift.short` | {start} {projectName} |

In de maand staat een shift als `agenda.item.shift.short`, in de week en de lijst als `agenda.item.shift`, met `shift.role` en bij een zzp'er `agenda.item.shift.org`. De stand bij een eigen shift is `status.shift`.

### De kaart van een project

| Sleutel | Tekst |
|---|---|

### De kaart van een medewerker en van een crewlid

| Sleutel | Tekst |
|---|---|
| `agenda.card.title` | {shift} op {date} |
| `agenda.card.project` | Project |
| `agenda.card.role` | Rol |
| `agenda.card.time` | Tijd |
| `agenda.card.status` | Stand |

De link naar de chat is `chat.open` (TEKSTEN-APP-MPB 1). Hij staat alleen op de kaart van een medewerker. Een crewlid van een leverancier leest de chat niet mee.

### Afmelden vanuit de agenda

De knop is `shift.signOff`, het venster `shift.signOff.title` met `shift.signOff.body`, of bij een crewlid `shift.signOff.crew`. De melding achteraf is `shift.signOff.done`, of bij meer shifts `shift.signOff.doneCount` (hoofdstuk 13).

| Sleutel | Tekst |
|---|---|

## 22. Agenda koppelen (H6)

De pagina heeft twee delen: Je shifts in je eigen agenda (de agendalink, TEKSTEN-APP-M3 5) en Je eigen agenda's in Kordis.

### Je shifts in je eigen agenda

| Sleutel | Tekst | Vervangt bij de bouw |
|---|---|---|
| `calendar.out.lead` | Je klussen en shifts verschijnen in je eigen agenda en blijven vanzelf bij. | `calendar.lead` |
| `calendar.contains.shifts` | Per shift het project, de plaats, begin en eind, je rol en het bedrijf. Een klus zonder shifts staat er over hele dagen. Geen prijs, geen afspraken en geen namen van anderen. | `calendar.contains.body` |

| Sleutel | Tekst |
|---|---|
| `calendar.out.title` | Je shifts in je eigen agenda |
| `calendar.out.status` | Bij elke shift staat de stand: Nog niet bevestigd, Bevestigd, of Wacht op je akkoord over tijden. Een shift waarvoor je je afmeldt, of die vervalt, gaat eruit bij het volgende ophalen. |

### In de agenda zelf

Voor de functie `ical-feed`, in `_shared/mail/nl.json` onder `shared`, naast `calendar.feed.*` van nu. De stand is het woord uit `status.shift`.

| Sleutel | Tekst |
|---|---|
| `calendar.feed.shift` | {shift} als {role}. Klus voor {orgName}. |
| `calendar.feed.staffShift` | {shift} als {role}. |
| `calendar.feed.status` | Stand: {status}. |
| `calendar.feed.oldTimes` | Tot je akkoord geeft, gelden de oude tijden: {start} tot {end}. |

### Je eigen agenda's in Kordis

| Sleutel | Tekst |
|---|---|
| `calendar.in.title` | Je eigen agenda's in Kordis |
| `calendar.in.lead` | Wat bezet is in de agenda's die je aanzet, telt in Kordis als niet beschikbaar. Kordis bewaart alleen wanneer je bezet bent, nooit wat het is. |
| `calendar.in.list` | Je agenda's |
| `calendar.in.empty` | Je hebt nog geen eigen agenda toegevoegd. Het hoeft niet: zonder telt alleen wat je bij Beschikbaarheid invult. |
| `calendar.in.empty.staff` | Je hebt nog geen eigen agenda toegevoegd. Zonder eigen agenda weet een planner niet wanneer je bezet bent. |
| `calendar.in.allOff` | Al je agenda's staan uit. Er telt nu niets uit mee. |
| `calendar.in.stores` | Kordis bewaart per afspraak alleen begin en eind. Geen titel, geen plaats, geen deelnemers. |
| `calendar.in.reads` | Het adres geeft je hele agenda. Kordis leest bij het ophalen alles, bewaart alleen begin en eind, en gooit de rest meteen weg. |
| `calendar.in.interval` | Kordis haalt je agenda's elk half uur op. Een nieuwe afspraak telt dus hooguit een half uur later. |
| `calendar.in.counts` | Een afspraak die je agenda als vrij geeft, of die is afgezegd, telt niet. Een afspraak van een hele dag maakt de hele dag bezet. |
| `calendar.in.ownShifts` | Staan je shifts uit Kordis in dezelfde agenda, dan slaat Kordis die over. Zo botst een shift niet met zichzelf. |
| `calendar.in.private` | Niemand anders ziet je agenda's, hun namen of de tijden. Een planner ziet alleen of je kan. |

### Een agenda

| Sleutel | Tekst |
|---|---|
| `calendar.source.service.icloud` | iCloud |
| `calendar.source.service.google` | Google |
| `calendar.source.service.outlook` | Outlook |
| `calendar.source.service.other` | Een andere agenda |
| `calendar.source.counts` | Telt mee |
| `calendar.source.fetched` | Opgehaald op {date} om {time} |
| `calendar.source.fetching` | Bezig met ophalen |
| `calendar.source.failed` | Ophalen lukt niet sinds {date}. De laatst opgehaalde tijden tellen nog. |
| `calendar.source.failed.what` | Vervang het adres, of verwijder de agenda. |
| `calendar.source.off` | Telt niet mee. Kordis haalt deze agenda niet op. |
| `calendar.source.hidden` | Het adres toont Kordis niet meer, ook niet aan jou. Wil je het terugzien, kijk dan in je eigen agenda. |
| `calendar.source.on.done` | {name} telt weer mee. Kordis haalt hem nu op. |
| `calendar.source.off.done` | {name} telt niet meer mee. De bezette tijden uit deze agenda zijn weg. |
| `calendar.source.menu` | Meer bij {name} |

### Agenda toevoegen

| Sleutel | Tekst |
|---|---|
| `calendar.source.add` | Agenda toevoegen |
| `calendar.source.add.title` | Agenda toevoegen |
| `calendar.source.name` | Naam |
| `calendar.source.name.hint` | Alleen voor jou, bijvoorbeeld Werk of Thuis. |
| `calendar.source.name.error` | Geef de agenda een naam. |
| `calendar.source.address` | Adres van de agenda |
| `calendar.source.address.hint` | Het adres dat je agenda geeft om te delen of te publiceren. Hieronder staat per dienst waar je het vindt. |
| `calendar.source.address.error` | Plak het adres van de agenda. |
| `calendar.source.add.checking` | Kordis haalt de agenda een keer op om te kijken of het adres werkt. |
| `calendar.source.add.submit` | Toevoegen |
| `calendar.source.added` | De agenda is toegevoegd en telt mee. |

### Als toevoegen niet lukt

Onder elke fout staat `calendar.source.error.nothingSaved`.

| Sleutel | Tekst |
|---|---|
| `calendar.source.error.invalid` | Dit adres kunnen we niet lezen als agenda. Kijk of je het hele adres hebt gekopieerd. |
| `calendar.source.error.notFound` | Op dit adres staat geen agenda, of hij is niet gedeeld. Kijk of de agenda openbaar of gepubliceerd is. |
| `calendar.source.error.address` | Dit adres kunnen we niet ophalen. Gebruik het adres dat je agenda geeft om te delen. |
| `calendar.source.error.tooLarge` | Deze agenda is te groot om op te halen. |
| `calendar.source.error.timeout` | De agenda reageerde te traag. Probeer het straks opnieuw. |
| `calendar.source.error.own` | Dit is je agendalink van Kordis. Die telt niet mee: je shifts staan al in Kordis. |
| `calendar.source.error.tooMany` | Je hebt al twintig agenda's. Verwijder er een voor je een nieuwe toevoegt. |
| `calendar.source.error.unavailable` | Een agenda koppelen kan nu nog niet. Probeer het later opnieuw. |
| `calendar.source.error.nothingSaved` | Er is niets bewaard. |

### Naam wijzigen, adres vervangen, verwijderen

| Sleutel | Tekst |
|---|---|
| `calendar.source.rename` | Naam wijzigen |
| `calendar.source.renamed` | De naam is gewijzigd. |
| `calendar.source.replace` | Adres vervangen |
| `calendar.source.replace.title` | Adres van {name} vervangen |
| `calendar.source.replace.body` | Plak het nieuwe adres. Kordis haalt het meteen op. Het oude adres bewaren we niet meer. |
| `calendar.source.replace.submit` | Vervangen |
| `calendar.source.replaced` | Het adres is vervangen. |
| `calendar.source.remove` | Verwijderen |
| `calendar.source.remove.title` | {name} verwijderen |
| `calendar.source.remove.body` | Het adres en de bezette tijden uit deze agenda zijn meteen weg. In je eigen agenda verandert niets. |
| `calendar.source.remove.confirm` | Verwijderen |
| `calendar.source.removed` | De agenda is verwijderd. |

### Waar je het adres vindt

Per dienst een uitleg, dicht en open te klikken. De stappen per agenda staan er niet: die lezen we bij het bouwen na op de hulppagina's, zoals bij de agendalink (ARCHITECTUUR 3.85).

| Sleutel | Tekst |
|---|---|
| `calendar.find.title` | Waar je het adres vindt |
| `calendar.find.icloud` | Maak de agenda openbaar in iCloud en kopieer het adres. Een openbare agenda kan iedereen zien die het adres heeft. Geef het adres daarom alleen aan Kordis. |
| `calendar.find.google` | In de instellingen van de agenda staat het geheime adres in iCal-indeling. Kopieer dat adres. |
| `calendar.find.outlook` | Publiceer de agenda met de stand waarin alleen te zien is wanneer je bezet bent. Kopieer daarna het ICS-adres. |
| `calendar.find.other` | Zoek bij het delen of publiceren van je agenda naar een adres in iCal-indeling, of een adres om je op te abonneren. |
| `calendar.find.help` | De precieze stappen staan op de hulppagina van je agenda. |

---

## 23. Na te lopen

1. **Sleutels die met Planning vervallen.** Een sleutel in een tabel met de kolom Vervangt bij de bouw neemt de plaats in van de oude; die oude haalt de bouwstap weg. Uitzondering sinds P.11 (ARCHITECTUUR 3.104): de uitvraag per periode blijft voor projecten zonder shifts. Daarom blijven `inquiry.new.done`, `inquiry.new.saved`, `inquiry.new.error.items`, `inquiry.assign.done` en `inquiries.empty.body` staan, voor die uitvraag; de nieuwe sleutels gelden voor de uitvraag per shift. `inquiry.new.what.empty` en `inquiry.new.what.split` zijn misschien niet meer nodig, omdat het paneel van de uitvraag begint met de plekken die je in Inhuur koos.
2. **Van de 1 plekken.** `team.count`, `project.count.slots`, `project.steps.team.done` en `job.shifts.count` hebben geen meervoud, zoals het bestaande `project.count`. Zo gelaten.
3. **De agenda in de mail.** De vier teksten `calendar.feed.*` gaan bij de bouw ook naar de teksten van de mail (`mailShared` in `scripts/texts.mjs`).
4. **De toeslag voor avond** (`terms.surcharge.evening`) komt in P.4 ook in de opdrachtbevestiging (`docs/sjablonen/`) en de momentopname.
5. **De eigen notitie** heeft geen grens in tekens. Kiest P.4 er een, dan krijgt de foutmelding het getal.
6. **Een gewijzigd project en de medewerkers.** E5 8 noemt alleen een melding aan de zzp'ers. Een medewerker ziet de nieuwe naam, locatie of periode in zijn agenda; er is geen mail voor.
7. **De spelling van beëindigen.** In de bestaande teksten en de json staat 43 keer beeindigd of beeindigen zonder trema. Dat is van voor P.3; gelijk trekken is een eigen wijziging.
