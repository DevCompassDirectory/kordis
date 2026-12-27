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
| `app.nav.crew` | Mijn crew |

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
| `project.count.slots.none` | Nog geen plekken |
| `project.menu.duplicate` | Dupliceren |

`project.count` blijft voor de dossiers. Bij een project met shifts staan de twee tellingen naast elkaar, zonder kleur.

### De planning in vier stappen (27-12, P.24)

Sinds 27-12 heeft het project vier stappen: Opzet, Uitvragen, Inplannen en Rond maken (ARCHITECTUUR 3.134). `project.steps.team` heet nu Inplannen, `project.steps.dossiers` Rond maken. Bevestigen staat in Rond maken; een zzp'er bevestig je pas als zijn dossier is afgerond. De nieuwe sleutels staan hieronder; de tekst bij de vraag van een stap staat in de tegel.

| Sleutel | Tekst |
|---|---|
| `project.steps.ask` | Uitvragen |
| `project.steps.ask.question` | Wie kan er? |
| `project.steps.next.ask` | Volgende: uitvragen |
| `team.ask.lead` | Vraag je netwerk wie er kan. Kies de open plekken en maak een uitvraag aan zzp'ers, of vraag crew aan bij een leverancier. Wie ja zegt of wie een leverancier noemt, plan je daarna in bij Inplannen. |
| `team.ask.places` | Open plekken |
| `team.ask.places.none` | Er is geen open plek die nog niet is gevraagd. |
| `team.ask.place.open_one` | {count} open |
| `team.ask.place.open_other` | {count} open |
| `team.ask.chosen_one` | {count} plek gekozen |
| `team.ask.chosen_other` | {count} plekken gekozen |
| `team.ask.inquiry` | Uitvraag maken |
| `team.ask.crew` | Crew aanvragen |
| `team.ask.inquiries` | Uitvragen van dit project |
| `team.ask.inquiries.none` | Nog geen uitvraag voor dit project. |
| `team.ask.inquiry.untitled` | Uitvraag zonder titel |
| `team.ask.inquiry.draft` | Concept |
| `team.ask.inquiry.sent` | Verstuurd op {date}, {answered} van {people} hebben geantwoord |
| `team.ask.inquiry.continue` | Verder |
| `team.ask.inquiry.answers` | Bekijk antwoorden |
| `team.ask.requests` | Crewaanvragen |
| `team.ask.requests.none` | Nog geen crewaanvraag voor dit project. |
| `team.ask.request.sent_one` | Verstuurd op {date}, {count} plek |
| `team.ask.request.sent_other` | Verstuurd op {date}, {count} plekken |
| `team.ask.request.names` | Bekijk namen |
| `team.ask.request.more` | Plekken bijvragen |
| `team.ask.request.more.choose` | Kies eerst bij Open plekken welke plekken je erbij vraagt. |
| `team.ask.request.withdraw` | Intrekken |
| `team.ask.next` | Naar Inplannen |
| `team.crew.more.title` | Plekken bijvragen bij {supplier} |
| `team.crew.more.lead` | De nieuwe plekken komen in de lopende aanvraag. {supplier} krijgt een melding en ziet ze in dezelfde aanvraag. |
| `team.crew.more.send` | Plekken bijvragen |
| `team.crew.more.done` | {supplier} ziet de nieuwe plekken in dezelfde aanvraag. |
| `team.plan.ask` | Nog mensen nodig? Vraag ze uit bij Uitvragen. |
| `team.plan.ask.action` | Naar Uitvragen |
| `team.plan.confirm` | Alles ingepland? Rond de dossiers af en bevestig de planning bij Rond maken. |
| `team.plan.confirm.action` | Naar Rond maken |
| `team.confirm.waitingDossier_one` | {count} persoon wacht op een afgerond dossier. Die bevestig je zodra het dossier is afgerond. |
| `team.confirm.waitingDossier_other` | {count} mensen wachten op een afgerond dossier. Die bevestig je zodra hun dossier is afgerond. |
| `team.confirm.done.waiting_one` | De planning is bevestigd. {count} persoon wacht nog op een afgerond dossier. |
| `team.confirm.done.waiting_other` | De planning is bevestigd. {count} mensen wachten nog op een afgerond dossier. |
| `team.person.waitingDossier` | Wacht op dossier |

`team.ask.*` en `team.crew.more.*` vervallen in U.8: de stap Uitvragen gebruikt sinds U.1 de sleutels `ask.*` (hoofdstuk 3a).

### Het project in drie stappen (25-12, P.9a)

Het project heeft sinds 25-12 drie stappen: Opzet, Inhuur en Dossiers (E4, ARCHITECTUUR 3.101). Elke stap is een tegel met een nummer, een naam, een vraag, de stand in woorden en, als er iets op je wacht, een getal. De tellingen staan alleen in de tegels; de kop van het project heeft er geen. De oude sleutels blijven tot de bouw in P.9b, zodat `npm run texts` blijft kloppen.

| Sleutel | Tekst | Vervangt bij de bouw |
|---|---|---|
| `project.steps.setup` | Opzet | `project.steps.project`, `project.tab.project` |
| `project.steps.dossiers` | Rond maken | `project.tab.people` |
| `project.steps.number` | Stap {number} | |
| `project.steps.setup.question` | Wat heb je nodig? | |
| `project.steps.team.question` | Wie komt er? | |
| `project.steps.dossiers.question` | Is het geregeld? | |
| `project.steps.team.hired_one` | {count} persoon ingehuurd | |
| `project.steps.team.hired_other` | {count} mensen ingehuurd | |
| `project.steps.team.nobody` | Nog niemand ingehuurd | `project.steps.team.empty` |
| `project.steps.dossiers.done` | {complete} van de {total} dossiers compleet | `project.count` |
| `project.steps.dossiers.none` | Nog geen dossiers | |
| `project.steps.waiting_one` | {count} wacht op jou | |
| `project.steps.waiting_other` | {count} wachten op jou | |
| `project.section.people` | Mensen en hun dossier | |
| `project.section.documents` | Documenten | `project.tab.documents` |
| `project.section.abroad` | Buitenland | `project.tab.abroad` |
| `project.section.chain` | Keten | `project.tab.chain` |
| `project.action.addRole` | Rol toevoegen | `project.action.roles` |

`project.steps.team`, `project.steps.confirmed`, `project.steps.project.done` en `project.steps.project.noShifts` blijven en staan nu in de tegels. `project.action.days` vervalt: Opzet heeft als primaire actie Rol toevoegen of Volgende: inhuur (E4 4).

**Dossiers (E4.1, naamruimte `people`).**

| Sleutel | Tekst | Vervangt bij de bouw |
|---|---|---|
| `people.waiting.title` | Wat op je wacht | |
| `people.waiting.complete` | Rond het dossier van {name} af | |
| `people.waiting.lock` | Leg het dossier van {name} vast | |
| `people.notHere` | Wie nog niet antwoordde, eigen medewerkers en crew van een leverancier zie je in Inplannen. | |
| `people.notHere.link` | Naar Inplannen | |
| `people.toTeam` | Naar Inplannen | |
| `people.empty.dossiers.title` | Nog geen dossiers | `people.empty.title` |
| `people.empty.dossiers.body` | Een dossier begint als iemand de klus accepteert. Wie je uitnodigt, zie je in Inplannen. | `people.empty.body`, `people.empty.body.planning` |

De knoppen Afronden, Bekijk en leg vast, Herinner en Dossier, en de standen, zijn de bestaande van `status.step` en `people`. `people.filter.*` vervalt: de lijst is per rol, met Wat op je wacht bovenaan (E4.1 10).

**Inhuur, het deel uit Mensen (J2, naamruimte `team`).**

| Sleutel | Tekst | Vervangt bij de bouw |
|---|---|---|
| `team.waiting.draft` | De klus van {name} staat nog in concept | |
| `team.waiting.draft.action` | Verder | |
| `team.waiting.termsProposal` | {name} stelt andere afspraken voor | |
| `team.hireWithoutShifts` | Persoon inhuren zonder shifts | `project.menu.hire` |
| `team.noDays.hire` | Of huur iemand in voor hele dagen, zonder shifts. | |
| `team.person.group.staff` | Eigen medewerkers | |
| `team.person.group.hired` | Ingehuurd | |
| `team.person.toDossiers` | Naar Dossiers | |
| `team.person.open` | Shifts en klus | |
| `team.person.closed` | Afgewezen en geannuleerd | |
| `team.person.empty` | Nog niemand op dit project. | `team.grid.empty` |
| `team.noDays.link.setup` | Naar Opzet | `team.noDays.link` |

De groep crew gebruikt `people.crew.title` (Crew van {supplier}). De stand van een klus en zijn knop zijn de bestaande van `status.step` en `people`, en Annuleren is het bestaande venster (`people.cancel.*`).

**Elders.**

| Sleutel | Tekst | Vervangt bij de bouw |
|---|---|---|
| `roles.row.needed` | {count} nodig | `roles.row.count` |
| `projects.row.slots` | {filled} van de {total} plekken bezet | `projects.row.people` |
| `projects.row.hired_one` | {count} persoon ingehuurd | `projects.row.people` |
| `projects.row.hired_other` | {count} mensen ingehuurd | `projects.row.people` |
| `projects.row.dossiers` | {complete} van de {total} dossiers compleet | `projects.row.people` |
| `projects.row.waiting_one` | {count} wacht op jou | `projects.row.waiting` |
| `projects.row.waiting_other` | {count} wachten op jou | `projects.row.waiting` |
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

### De pagina

| Sleutel | Tekst |
|---|---|
| `days.title` | Dagen |
| `days.lead` | Per dag de shifts, en per shift hoeveel mensen je per rol nodig hebt. Begin met een dag en kopieer hem naar de andere. |
| `days.count` | {days}, {shifts}, {slots} |
| `days.count.days_one` | {count} dag |
| `days.count.days_other` | {count} dagen |
| `days.count.slots_one` | {count} plek |
| `days.count.slots_other` | {count} plekken |
| `days.count.none` | Nog geen shifts |
| `days.day.title` | {weekday} {date} |
| `days.day.noWork` | Geen werk op deze dag |
| `days.day.filled` | {filled} van de {total} |
| `days.next` | Volgende: team |
| `days.empty` | Alle dagen van het project staan er al. Zet de shifts van een dag erin en kopieer de dag daarna naar de andere. |
| `days.noRoles` | Er zijn nog geen rollen. Voeg ze hierboven toe, of maak er een in de shift met alleen een naam. |
| `days.archived` | Dit project staat in het archief. Je kunt de dagen lezen, niet aanpassen. |
| `days.closed` | Je kunt de dagen lezen. Aanpassen kan weer als je abonnement loopt. |
| `days.closed.link` | Naar Modules en abonnement |

`days.count` en `project.steps.project.done` zijn opgebouwd uit `days.count.days_*`, `shift.count_*` en `days.count.slots_*`, zodat er nooit 1 dagen staat.

### Een shift

| Sleutel | Tekst |
|---|---|
| `days.shift.add` | Shift toevoegen |
| `days.shift.name` | Naam van de shift |
| `days.shift.name.hint` | Bijvoorbeeld opbouw, show of afbouw. |
| `days.shift.earlier` | Eerder op dit project |
| `days.shift.earlier.hint` | Kies er een om de naam, de tijden en wie je nodig hebt over te nemen. Daarna kun je nog alles aanpassen. |
| `days.shift.start` | Begin |
| `days.shift.end` | Eind |
| `days.shift.end.nextDay` | Eindigt de volgende dag. De shift hoort bij de dag waarop hij begint. |
| `days.shift.end.error` | Het eind is gelijk aan het begin. Kies een ander eind. |
| `days.shift.needs` | Wie je nodig hebt |
| `days.shift.needs.role` | Rol |
| `days.shift.needs.count` | Aantal |
| `days.shift.needs.add` | Rol toevoegen |
| `days.shift.needs.newRole` | Nieuwe rol |
| `days.shift.needs.newRole.hint` | Een naam is genoeg. De rest vul je later in bij Rollen. |
| `days.shift.needs.none` | Nog geen rollen bij deze shift. Zonder rollen heeft hij geen open plekken. |
| `days.shift.save.done` | De shift is opgeslagen. |
| `days.shift.everyDay` | Deze shift op meer dagen |
| `days.shift.everyDay.title` | Deze shift op meer dagen zetten |
| `days.shift.everyDay.body` | Dezelfde shift met dezelfde rollen komt op de dagen die je kiest. Wat daar al staat, blijft staan. |
| `days.shift.everyDay.all` | Alle dagen van het project |
| `days.shift.everyDay.confirm` | Op deze dagen zetten |
| `days.shift.everyDay.done_one` | De shift is op {count} dag gezet. |
| `days.shift.everyDay.done_other` | De shift is op {count} dagen gezet. |

### Een dag kopiëren

| Sleutel | Tekst |
|---|---|
| `days.copy` | Dag kopiëren |
| `days.copy.title` | {date} kopiëren |
| `days.copy.body` | De shifts en wie je nodig hebt, gaan naar de dagen die je aanvinkt. Wat daar al staat, blijft staan; de kopie komt erbij. Namen gaan niet mee. |
| `days.copy.confirm` | Kopiëren |
| `days.copy.done_one` | De dag is gekopieerd naar {count} dag. |
| `days.copy.done_other` | De dag is gekopieerd naar {count} dagen. |

### Aanpassen als er al mensen op staan

| Sleutel | Tekst |
|---|---|
| `days.change.title` | Tijden van {shift} aanpassen |
| `days.change.body` | Er staan al mensen op deze shift. Zo gaat het verder: |
| `days.change.employee` | Je medewerkers krijgen een melding en zien de nieuwe tijden in hun agenda. |
| `days.change.worker` | Een zzp'er die al accepteerde, krijgt de nieuwe tijden als voorstel. Tot hij akkoord geeft, gelden de oude. Zegt hij nee, dan komt zijn plek open. |
| `days.change.crew` | Bij crew van een leverancier kijkt de leverancier eerst of zijn mensen kunnen. |
| `days.change.confirm` | Tijden aanpassen |
| `days.change.done` | De tijden zijn aangepast. Wie op deze shift staat, hoort het van ons. |
| `days.over` | Er staan meer mensen op deze shift dan je nodig hebt. In Inplannen kies je wie blijft. |
| `days.over.link` | Naar Inplannen |
| `days.remove` | Shift weghalen |
| `days.remove.title` | {shift} weghalen |
| `days.remove.body` | De shift verdwijnt van deze dag. |
| `days.remove.people` | Op deze shift staan {names}. Ze krijgen een melding dat de shift vervalt. |
| `days.remove.confirm` | Weghalen |
| `days.remove.done` | De shift is weggehaald. |
| `days.outside.title` | Deze dag valt buiten het project |
| `days.outside.body` | Het project loopt van {from} tot en met {to}. Wil je de periode groter maken? |
| `days.outside.confirm` | Periode aanpassen |
| `days.confirmedChange` | De planning is al bevestigd. Wat je nu verandert, staat in Inplannen als gewijzigd sinds het bevestigen. |

## 3. Inhuur (J2, `team`)

### De pagina

| Sleutel | Tekst |
|---|---|
| `team.title` | Inplannen |
| `team.count` | {filled} van de {total} plekken bezet, {asked} gevraagd, {open} open |
| `team.confirmed` | Planning bevestigd op {date} |
| `team.confirmed.changed` | Sinds het bevestigen is er iets veranderd. |
| `team.confirmed.changed.show` | Wat is er veranderd |
| `team.view.label` | Weergave |
| `team.view.day` | Per dag |
| `team.view.person` | Per persoon |
| `team.plan` | Iemand inplannen |
| `team.select.hint` | Kies de open plekken die je wilt vullen: een plek, alle plekken van een rol op een dag, of dezelfde plek op alle dagen. |
| `team.select.role` | Alle open plekken van {role} op deze dag |
| `team.select.allDays` | Dezelfde plek op alle dagen |
| `team.select.count_one` | {count} plek gekozen |
| `team.select.count_other` | {count} plekken gekozen |
| `team.select.clear` | Keuze wissen |
| `team.noDays` | Eerst de dagen: zet de shifts erin, dan zie je hier de open plekken. |
| `team.noRoles` | Eerst de rollen: welke mensen heb je nodig? |
| `team.noRoles.link` | Naar Rollen |
| `team.allFilled` | Alle plekken zijn bezet. Bevestig de planning, dan weet iedereen dat zijn shifts vaststaan. |
| `team.archived` | Dit project staat in het archief. Je kunt het team lezen, niet aanpassen. |
| `team.closed` | Je kunt het team lezen. Inplannen, uitnodigen, uitvragen en crew aanvragen kan weer als je abonnement loopt. |
| `team.closed.link` | Naar Modules en abonnement |

### Wat op je wacht

| Sleutel | Tekst |
|---|---|
| `team.waiting.title` | Wat op je wacht |
| `team.waiting.answers_one` | {count} antwoord op een uitvraag |
| `team.waiting.answers_other` | {count} antwoorden op een uitvraag |
| `team.waiting.answers.action` | Bekijk antwoorden |
| `team.waiting.inquiryDraft` | Een uitvraag in concept |
| `team.waiting.inquiryDraft.action` | Verder |
| `team.waiting.proposal` | {name} stelt andere dagen of tijden voor |
| `team.waiting.proposal.action` | Bekijk voorstel |
| `team.waiting.signedOff` | {name} heeft zich afgemeld voor {shift} |
| `team.waiting.signedOff.action` | Vervanger kiezen |
| `team.waiting.signedOff.crew` | Iemand van {supplier} heeft zich afgemeld voor {shift}. {supplier} kiest wie de plek overneemt. |
| `team.waiting.names` | {supplier} heeft namen gegeven |
| `team.waiting.names.action` | Bekijk namen |
| `team.waiting.changed` | {name} heeft nog niet geantwoord op de nieuwe tijden van {shift} |
| `team.waiting.changed.action` | Herinner |
| `team.waiting.noAnswer` | {shift} is begonnen zonder antwoord van {name} op de nieuwe tijden. De oude tijden gelden. |
| `team.waiting.noAnswer.keep` | Plek houden |
| `team.waiting.noAnswer.clear` | Plek leegmaken |

`team.waiting.answers_*`, `team.waiting.answers.action`, `team.waiting.inquiryDraft`, `team.waiting.inquiryDraft.action`, `team.waiting.names` en `team.waiting.names.action` vervallen in U.8: ze staan nu in Uitvragen (`ask.waiting.*`, hoofdstuk 3a).

### Een plek

| Sleutel | Tekst |
|---|---|
| `team.slot.open` | Open plek, {role} |
| `team.slot.notTaken` | {name} kon deze shift niet |
| `team.slot.missing` | Er ontbreekt een vereist certificaat: {certificates} |
| `team.slot.role` | Rol op deze shift |
| `team.slot.role.hint` | {name} heeft meer rollen op dit project. Kies welke het op deze shift is. De prijs blijft die van de klus. |
| `team.slot.menu` | Meer bij deze plek |

### Het raster per persoon

| Sleutel | Tekst |
|---|---|
| `team.grid.title` | De dagen |
| `team.grid.person` | Wie |
| `team.grid.double` | Staat op deze dag twee keer |

### Wie (het paneel)

| Sleutel | Tekst |
|---|---|
| `team.who.title` | Wie zet je op deze plekken |
| `team.who.tab.staff` | Eigen mensen |
| `team.who.tab.network` | Netwerk |
| `team.who.tab.inquiry` | Uitvraag |
| `team.who.tab.crew` | Crew aanvragen |
| `team.who.search` | Zoek op naam |
| `team.who.filter.role` | Heeft de rol |
| `team.who.filter.free` | Kan op deze shifts |
| `team.who.filter.certificates` | Certificaten in orde |
| `team.who.order` | Op naam |
| `team.who.roles` | Rollen |
| `team.who.certificates` | Certificaten |
| `team.who.certificates.ok` | In orde |
| `team.who.certificates.missing` | Ontbreekt: {certificates} |
| `team.who.certificates.notShared` | Niet gedeeld |
| `team.who.availability` | Kan hij |
| `team.who.staff.empty` | Je hebt nog geen medewerkers. De eigenaar nodigt ze uit bij Eigen personeel in Netwerk. |
| `team.who.staff.empty.link` | Naar Eigen personeel |
| `team.who.staff.choose` | Inplannen |
| `team.who.staff.note` | Een medewerker staat er meteen op, zonder uitnodiging en zonder dossier. Hij krijgt een melding en ziet de shifts in zijn agenda. |
| `team.who.staff.done_one` | {name} staat op {count} shift. |
| `team.who.staff.done_other` | {name} staat op {count} shifts. |
| `team.who.network.empty` | Je netwerk is nog leeg. Nodig iemand uit met zijn e-mailadres. |
| `team.who.network.choose` | Uitnodigen |
| `team.who.network.note` | Je nodigt uit voor de gekozen shifts. Hij zegt per shift of hij komt. |
| `team.who.network.hasJob` | Heeft al een klus op dit project. De gekozen shifts komen bij zijn klus, en hij zegt per shift of hij komt. De afspraken blijven die van zijn klus. |
| `team.who.network.added` | De shifts staan bij de klus van {name}. Tot hij antwoordt, staan de plekken op Uitgenodigd. |
| `team.who.inquiry.note` | Vraag meer mensen tegelijk wie kan. De gekozen plekken staan er al in. |
| `team.who.inquiry.start` | Uitvraag maken |
| `team.who.inquiry.untilLinked` | Vraag meer mensen tegelijk wie kan. In de uitvraag kies je zelf de dagen en de rollen. |
| `team.who.crew.note` | Vraag een crew-leverancier om mensen voor de gekozen plekken. De plekken staan op Aangevraagd tot hij namen geeft. |

Bij een botsing staan `status.slot.clash.ownProject` en `status.slot.clash.busy`, zoals in de planning.

`team.who.tab.inquiry`, `team.who.tab.crew`, `team.who.inquiry.note`, `team.who.inquiry.start`, `team.who.inquiry.untilLinked` en `team.who.crew.note` vervallen in U.8: uitvragen en crew vragen gebeurt in Uitvragen (hoofdstuk 3a).

### Crew aanvragen (het paneel)

| Sleutel | Tekst |
|---|---|
| `team.crew.title` | Crew aanvragen |
| `team.crew.supplier` | Bij welke leverancier |
| `team.crew.supplier.none` | Je werkt nog met geen enkele crew-leverancier in Kordis. Voeg er een toe bij Afspraken met crew-leveranciers. |
| `team.crew.supplier.none.link` | Naar Afspraken met crew-leveranciers |
| `team.crew.ask` | Wat je vraagt |
| `team.crew.ask.row` | {count} × {role} op {shift} |
| `team.crew.agreement` | Jullie afspraak |
| `team.crew.agreement.none` | Er is geen vaste afspraak met deze leverancier. Er staat dan geen prijs bij de aanvraag. |
| `team.crew.agreement.noPrice` | De prijs van deze aanvraag zien de eigenaar en de planners. |
| `team.crew.message` | Bericht aan de leverancier |
| `team.crew.send` | Aanvraag versturen |
| `team.crew.done` | De aanvraag is verstuurd. De plekken staan op Aangevraagd tot {supplier} namen geeft. |
| `team.crew.names.title` | Namen van {supplier} |
| `team.crew.names.body` | Je ziet de namen en of er een vereist certificaat ontbreekt. De rest regelt de leverancier met zijn mensen. |
| `team.crew.cancelSlot` | Plek intrekken |
| `team.crew.cancelSlot.title` | Deze plek intrekken |
| `team.crew.cancelSlot.body` | {supplier} krijgt een melding en de plek is daarna open. |
| `team.crew.cancelSlot.confirm` | Plek intrekken |
| `team.crew.cancelSlot.done` | De plek is ingetrokken. |
| `team.crew.cancelRequest` | Aanvraag intrekken |
| `team.crew.cancelRequest.title` | De hele aanvraag intrekken |
| `team.crew.cancelRequest.body` | Alle plekken van deze aanvraag worden ingetrokken. {supplier} krijgt een melding en de plekken zijn daarna open. |
| `team.crew.cancelRequest.confirm` | Aanvraag intrekken |
| `team.crew.cancelRequest.done` | De aanvraag is ingetrokken. |

`team.crew.agreement.noPrice` is voor de projectleider: hij ziet de aanvraag zonder prijs (J2 7, E00 open punt 2).

Het paneel Crew aanvragen (`team.crew.*`, behalve `team.crew.cancelSlot*`, want Plek intrekken blijft in Inplannen) vervalt in U.8: crew vraag je in het paneel Uitvragen (hoofdstuk 3a), en een naam stuur je terug in Inplannen (`ask.approve.return.*`).

### Antwoorden en voorstellen

| Sleutel | Tekst |
|---|---|
| `team.answers.title` | Antwoorden op de uitvraag |
| `team.answers.otherProjects_one` | Deze uitvraag gaat ook over {count} ander project. |
| `team.answers.otherProjects_other` | Deze uitvraag gaat ook over {count} andere projecten. |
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
| `team.clear` | Plek leegmaken |
| `team.clear.title` | De plek van {name} op {shift} leegmaken |
| `team.clear.employee` | {name} gaat van deze shift af en krijgt een melding. |
| `team.clear.worker` | Deze shift gaat van de klus van {name} af. Hij krijgt een melding. |
| `team.clear.last` | Dit is de laatste shift van {name} op dit project. Leegmaken is de klus annuleren. |
| `team.clear.confirm` | Plek leegmaken |
| `team.clear.done` | De plek is leeggemaakt. |
| `team.replace.title` | Vervanger voor {shift} |
| `team.replace.body` | De filters Heeft de rol, Kan op deze shifts en Certificaten in orde staan aan. De lijst staat op naam. Jij kiest. |
| `team.over.title` | Te veel mensen op {shift} |
| `team.over.body` | Er staan meer mensen op deze shift dan je nodig hebt: {count} te veel. Kies wie blijft. Wie eraf gaat, krijgt een melding. |
| `team.over.keep` | Blijft |
| `team.over.remove` | Gaat eraf |
| `team.over.confirm` | Opslaan |

### Overzicht en bevestigen

| Sleutel | Tekst |
|---|---|
| `team.overview.title` | Overzicht |
| `team.overview.needed` | Nodig |
| `team.overview.planned` | Gepland |
| `team.overview.row` | {role}: nodig {needed}, gepland {planned} |
| `team.overview.over` | {count} te veel |
| `team.overview.short` | {count} te weinig |
| `team.overview.clash_one` | {count} botsing |
| `team.overview.clash_other` | {count} botsingen |
| `team.confirm` | Planning bevestigen |
| `team.confirm.title` | De planning bevestigen |
| `team.confirm.body` | Wie klaar is, krijgt een melding dat zijn shifts vaststaan en ziet ze als Bevestigd in zijn agenda: je eigen mensen, crew via een leverancier, en een zzp'er van wie het dossier is afgerond. Wie nog wacht op zijn dossier, bevestig je daarna opnieuw. |
| `team.confirm.open_one` | Er is nog {count} open plek. Bevestigen kan toch. |
| `team.confirm.open_other` | Er zijn nog {count} open plekken. Bevestigen kan toch. |
| `team.confirm.confirm` | Bevestigen |
| `team.confirm.done` | De planning is bevestigd. |
| `team.confirm.again` | Opnieuw bevestigen |
| `team.remind.done` | We hebben {name} een herinnering gestuurd. |
| `team.remind` | Herinner |

### Inhuur zoals de proef (D.7b)

De balk boven de dagen, een dag dicht en open, een open plek, het overzicht rechts en Wie kan er nog (ARCHITECTUUR 3.117).

| Sleutel | Tekst |
|---|---|
| `team.filter.role` | Rol |
| `team.filter.role.all` | Alle rollen |
| `team.day.places` | {filled} van de {total} plekken bezet |
| `team.day.full` | Bezet |
| `team.day.open` | {count} open |
| `team.day.asked` | {count} gevraagd |
| `team.role.needed` | {count} nodig |
| `team.person.employee` | Eigen personeel |
| `team.person.booking` | Zzp'er |
| `team.person.crew` | Via {supplier} |
| `team.person.crewState` | Via leverancier |
| `team.person.via` | Zzp'er, via {name} |
| `team.place.open` | Open plek |
| `team.place.can_one` | {count} persoon in je netwerk kan deze dag |
| `team.place.can_other` | {count} mensen in je netwerk kunnen deze dag |
| `team.place.none` | Nog niemand in je netwerk staat op deze dag als beschikbaar |
| `team.place.choose` | Iemand kiezen |
| `team.overview.places` | van de {total} plekken bezet |
| `team.overview.accepted` | Geaccepteerd |
| `team.overview.crew` | Via leveranciers |
| `team.overview.asked` | Gevraagd |
| `team.overview.open` | Open |
| `team.overview.can` | Kunnen, wachten op jouw keuze |
| `team.overview.waitingWord` | Wachten op bericht |
| `team.overview.allFilled` | Alle plekken zijn bezet. |
| `team.whoCan.title` | Wie kan er nog |
| `team.whoCan.pick` | Dag en rol |
| `team.whoCan.option` | {day} · {role} |
| `team.whoCan.choose` | Kiezen |
| `team.whoCan.chooseName` | Kies {name} |
| `team.whoCan.all` | Hele netwerk |
| `team.whoCan.count` | {shown} van {total} |
| `team.whoCan.empty` | Niemand in je netwerk staat op deze dag als beschikbaar. |
| `team.whoCan.none` | Er is geen open plek meer. |

### Mails over Inhuur

De mails aan wie is ingepland, aan wie een gewijzigde shift krijgt en over de bevestigde planning staan in `claude/KORDIS-TEKSTEN-MAILS.md` hoofdstuk 8b.

---

## 3a. Uitvragen (J16, `ask`)

Nieuw op 27-12 (ontwerp Uitvragen, U.1). De stap Uitvragen van het project, met Wat op je wacht, Open plekken, Wat er binnenkwam en het paneel Uitvragen. Een uitvraag gaat in een keer aan zzp'ers en aan crew-leveranciers. De teksten van het antwoord van de zzp'er staan onder `askAnswer`, die van de aanvraag bij de leverancier onder `crewAsk`. De mails en de meldingen staan in `claude/KORDIS-TEKSTEN-MAILS.md` hoofdstuk 8c.

De stap heet `project.steps.ask`, met de vraag `project.steps.ask.question`; het getal in de tegel is `project.steps.waiting_*`. Een shift in een regel is `shift.line`, `shift.line.nextDay` en `shift.role`. Een lijst staat op naam (`team.who.order`). Kordis stelt niemand voor.

### De pagina

| Sleutel | Tekst |
|---|---|
| `ask.title` | Uitvragen |
| `ask.lead` | Vraag je netwerk wie er kan. Je mag een plek aan zoveel mensen vragen als je wilt. Wie kan, zie je in Inplannen; daar kies je wie erop komt. |
| `ask.next` | Naar Inplannen |
| `ask.noRoles` | Eerst de rollen: welke mensen heb je nodig? Dat zet je in Opzet. |
| `ask.noShifts` | Dit project heeft nog geen shifts. De plekken staan per dag als Hele dag. |
| `ask.archived` | Dit project staat in het archief. Je kunt de uitvragen lezen, niet aanpassen. |
| `ask.closed` | Je kunt de uitvragen lezen. Uitvragen kan weer als je abonnement loopt. |
| `ask.freeUsed` | Je tien gratis dossiers zijn gebruikt. Uitvragen kan nog, akkoord geven in Inplannen niet. |

Bij `ask.noRoles` staat de link `team.noDays.link.setup` (Naar Opzet). Bij `ask.closed` en `ask.freeUsed` staat voor de eigenaar `common.error.cannotHire.link`. Laden en mislukt volgen de leeswijzer (`common.state.failed.*`).

### Wat op je wacht

| Sleutel | Tekst |
|---|---|
| `ask.waiting.title` | Wat op je wacht |
| `ask.waiting.draft` | Een uitvraag in concept van {date} |
| `ask.waiting.draft.action` | Verder |
| `ask.waiting.answers_one` | {count} nieuw antwoord op de uitvraag van {date} |
| `ask.waiting.answers_other` | {count} nieuwe antwoorden op de uitvraag van {date} |
| `ask.waiting.names` | {supplier} heeft namen gegeven op de uitvraag van {date} |
| `ask.waiting.view` | Bekijken |
| `ask.waiting.lapsing` | De ja van {name} vervalt op {date}. Je hebt nog geen akkoord gegeven. |
| `ask.waiting.lapsing.action` | Naar Inplannen |
| `ask.waiting.notSupplied_one` | {supplier} kan {count} plek niet leveren |
| `ask.waiting.notSupplied_other` | {supplier} kan {count} plekken niet leveren |
| `ask.waiting.notSupplied.action` | Opnieuw uitvragen |

`ask.waiting.view` opent die uitvraag bij Wat er binnenkwam. `ask.waiting.notSupplied.action` kiest die plekken bij Open plekken en opent het paneel.

### Open plekken

| Sleutel | Tekst |
|---|---|
| `ask.places.title` | Open plekken |
| `ask.places.day` | Alle open plekken op {date} |
| `ask.places.wholeDay` | Hele dag |
| `ask.places.open_one` | {count} open |
| `ask.places.open_other` | {count} open |
| `ask.places.choose` | Kies {role} op {shift} |
| `ask.places.chosen_one` | {count} plek gekozen |
| `ask.places.chosen_other` | {count} plekken gekozen |
| `ask.places.clear` | Keuze wissen |
| `ask.places.ask` | Uitvragen |
| `ask.places.none` | Er is geen open plek. |
| `ask.places.asked` | Al gevraagd aan {names} |
| `ask.places.askedMore_one` | Al gevraagd aan {names} en nog {count} |
| `ask.places.askedMore_other` | Al gevraagd aan {names} en nog {count} |
| `ask.places.notSupplied_one` | {supplier} kan er {count} niet leveren |
| `ask.places.notSupplied_other` | {supplier} kan er {count} niet leveren |
| `ask.places.yes_one` | {count} kan |
| `ask.places.yes_other` | {count} kunnen |

Een plek blijft open tot er iemand op staat, ook als hij gevraagd is (U.9). Onder de regel staat aan wie hij al gevraagd is, met ten hoogste drie namen en `ask.places.askedMore_*` voor de rest, en `ask.places.notSupplied_*` als een leverancier er een niet kan leveren. `ask.places.yes_*` staat rechts als er al iemand kan. `ask.places.day` is het vakje in de kop van een dag. `ask.places.choose` is de naam van het vakje van een regel voor een schermlezer. Een rol die op een dag nodig is maar nog geen shift heeft, staat met `ask.places.wholeDay` in plaats van de tijden.

### Wat er binnenkwam

| Sleutel | Tekst |
|---|---|
| `ask.sent.title` | Wat er binnenkwam |
| `ask.sent.none` | Nog geen uitvraag voor dit project. |
| `ask.sent.row` | Verstuurd op {date}, terugkoppelen voor {until} |
| `ask.sent.answered` | {total} gevraagd · {answered} hebben geantwoord |
| `ask.sent.closedOn` | Gesloten op {date} |
| `ask.sent.draft` | Concept van {date} |
| `ask.sent.draft.continue` | Verder |
| `ask.sent.draft.discard` | Weggooien |
| `ask.sent.noTerms` | De voorwaarden zien de eigenaar en de planners. |
| `ask.recipient.state.asked` | Gevraagd |
| `ask.recipient.state.viewed` | Gezien |
| `ask.recipient.state.answered` | Geantwoord |
| `ask.recipient.state.lapsed` | Vervallen |
| `ask.recipient.state.new` | Nieuw |
| `ask.recipient.state.named` | Namen gegeven |
| `ask.recipient.state.declined` | Afgewezen |
| `ask.recipient.yes_one` | Ja op {yes} van {count} shift |
| `ask.recipient.yes_other` | Ja op {yes} van {count} shifts |
| `ask.recipient.filled` | {filled} van {total} plekken gevuld |
| `ask.recipient.notSupplied_one` | {count} plek niet te leveren |
| `ask.recipient.notSupplied_other` | {count} plekken niet te leveren |
| `ask.recipient.remind` | Herinneren |
| `ask.recipient.remind.done` | We hebben {name} een herinnering gestuurd. |
| `ask.recipient.more` | Plekken bijvragen |
| `ask.recipient.supplier` | leverancier |
| `ask.recipient.menu` | Meer voor {name} |
| `ask.recipient.edit` | Aanpassen |
| `ask.recipient.count` | Aantal aanpassen |
| `ask.recipient.remove` | Verwijderen uit de uitvraag |
| `ask.sent.addPeople` | Mensen erbij vragen |
| `ask.sent.addPlaces` | Plekken erbij |
| `ask.sent.editMessage` | Bericht en datum wijzigen |

Een zzp'er heeft Gevraagd, Gezien, Geantwoord of Vervallen, met `ask.recipient.yes_*`. Een leverancier heeft Nieuw, Gezien, Namen gegeven of Afgewezen, met `ask.recipient.filled` en, als het speelt, `ask.recipient.notSupplied_*`. Een tweede herinnering op dezelfde dag geeft `status.step.remindLimit`. `ask.sent.noTerms` staat voor de projectleider; hij ziet alleen de zzp'ers.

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
| `ask.close` | Sluiten |
| `ask.close.title` | Deze uitvraag sluiten |
| `ask.close.body` | Wie nog niet antwoordde, kan daarna niet meer antwoorden en krijgt bericht. Wat er al binnenkwam, blijft staan. |
| `ask.close.confirm` | Sluiten |
| `ask.close.done` | De uitvraag is gesloten. |

### Na het versturen (U.9)

Een verstuurde uitvraag blijft werkbaar. Onder de uitvraag staan Mensen erbij vragen, Plekken erbij, Bericht en datum wijzigen en Sluiten. Per zzp'er staat een menu (`ask.recipient.menu`, het teken ⋯) met Aanpassen, Herinneren en Verwijderen uit de uitvraag; per leverancier met Aantal aanpassen, Plekken bijvragen, Herinneren en Verwijderen uit de uitvraag.

**Aanpassen.**

| Sleutel | Tekst |
|---|---|
| `ask.edit.title` | Aanpassen voor {name} |
| `ask.edit.lead` | Kies voor welke shifts je {name} vraagt. Gaat er een shift uit, dan vervalt zijn antwoord daarop. Komt er een shift bij, dan krijgt hij een mail. Zijn andere antwoorden blijven staan. |
| `ask.edit.job` | Hier heeft hij een klus |
| `ask.edit.yes` | Zei ja |
| `ask.edit.save` | Opslaan |
| `ask.edit.none` | Kies minstens een shift. Wil je hem niet meer vragen, kies dan Verwijderen uit de uitvraag. |
| `ask.edit.done` | De uitvraag voor {name} is aangepast. |
| `ask.edit.same` | Er is niets veranderd. |
| `ask.edit.error.job` | Op die shift heeft {name} al een klus. Die blijft staan. |

**Verwijderen uit de uitvraag.**

| Sleutel | Tekst |
|---|---|
| `ask.remove.title` | {name} verwijderen uit de uitvraag |
| `ask.remove.body` | {name} hoeft dan niet meer te antwoorden, en een ja die hij gaf, geldt niet meer. Zijn link werkt niet meer en hij krijgt bericht. Een klus die hij al heeft, blijft staan. |
| `ask.remove.confirm` | Verwijderen |
| `ask.remove.done` | {name} staat niet meer in de uitvraag. |
| `ask.remove.doneJobs` | {name} staat niet meer in de uitvraag. Zijn klus blijft staan. |
| `ask.removeSupplier.title` | {supplier} verwijderen uit de uitvraag |
| `ask.removeSupplier.body` | De aanvraag bij {supplier} gaat dicht, ook de plekken waar al een naam op staat. {supplier} krijgt bericht. |
| `ask.removeSupplier.confirm` | Verwijderen |
| `ask.removeSupplier.done` | {supplier} staat niet meer in de uitvraag. |

**Mensen erbij vragen.**

| Sleutel | Tekst |
|---|---|
| `ask.addPeople.title` | Mensen erbij vragen |
| `ask.addPeople.lead` | Ze krijgen deze uitvraag met een eigen link en alleen de shifts die je aanzet. Een leverancier vraag je met een nieuwe uitvraag. |
| `ask.addPeople.none` | Iedereen in je netwerk is al gevraagd. |
| `ask.addPeople.empty` | Kies minstens een persoon. |
| `ask.addPeople.send` | Vragen |
| `ask.addPeople.done_one` | {count} persoon erbij gevraagd. |
| `ask.addPeople.done_other` | {count} mensen erbij gevraagd. |
| `ask.addPeople.passed_one` | {count} persoon heeft al een klus op dit project en is niet gevraagd. |
| `ask.addPeople.passed_other` | {count} mensen hebben al een klus op dit project en zijn niet gevraagd. |

Het zoeken is `ask.who.search`; per persoon staan de shifts zoals in het paneel (`ask.worker.*`).

**Plekken erbij.**

| Sleutel | Tekst |
|---|---|
| `ask.addPlaces.title` | Plekken erbij |
| `ask.addPlaces.lead` | Kies de open plekken die erbij komen, en wie je ervoor vraagt. Wie je kiest, krijgt een mail met alleen de nieuwe shifts. Bij een leverancier vraag je plekken bij met Plekken bijvragen. |
| `ask.addPlaces.places` | Plekken |
| `ask.addPlaces.count` | Aantal |
| `ask.addPlaces.who` | Wie vraag je ervoor |
| `ask.addPlaces.none` | Alle open plekken staan al in deze uitvraag. |
| `ask.addPlaces.empty` | Kies minstens een plek. |
| `ask.addPlaces.send` | Erbij zetten |
| `ask.addPlaces.done` | De plekken staan in de uitvraag. |

**Bericht en datum wijzigen.**

| Sleutel | Tekst |
|---|---|
| `ask.message.title` | Bericht en datum wijzigen |
| `ask.message.lead` | Wie nog niet antwoordde, krijgt een melding. Er gaat geen nieuwe mail. |
| `ask.message.save` | Opslaan |
| `ask.message.done` | Het bericht en de datum zijn aangepast. |

De velden zijn `ask.send.message` en `ask.send.feedbackBy`, met hun fouten.

**Aantal aanpassen bij een leverancier.**

| Sleutel | Tekst |
|---|---|
| `ask.count.title` | Aantal aanpassen bij {supplier} |
| `ask.count.lead` | Meer plekken vragen we bij in dezelfde aanvraag. Minder kan tot het aantal plekken waar al een naam op staat. {supplier} krijgt bericht. |
| `ask.count.named_one` | {count} met een naam |
| `ask.count.named_other` | {count} met een naam |
| `ask.count.min` | Niet minder dan {min}: zoveel plekken hebben al een naam. |
| `ask.count.save` | Opslaan |
| `ask.count.done` | Het aantal bij {supplier} is aangepast. |

### Plekken bijvragen

| Sleutel | Tekst |
|---|---|
| `ask.more.choose` | Kies eerst bij Open plekken welke plekken je erbij vraagt. |
| `ask.more.title` | Plekken bijvragen bij {supplier} |
| `ask.more.lead` | De nieuwe plekken komen in de lopende aanvraag. {supplier} krijgt een melding en een mail, en ziet ze in dezelfde aanvraag. |
| `ask.more.send` | Plekken bijvragen |
| `ask.more.done` | {supplier} ziet de nieuwe plekken in dezelfde aanvraag. |

Het getal per regel is `ask.crew.count`, met dezelfde grenzen als bij versturen.

### Het paneel: de gekozen plekken

| Sleutel | Tekst |
|---|---|
| `ask.panel.title` | Uitvragen |
| `ask.panel.places` | De gekozen plekken |
| `ask.panel.place.count` | Hoeveel plekken |
| `ask.panel.place.max` | Ten hoogste {count}, zoveel zijn er open. |
| `ask.panel.place.remove` | Plek weghalen |
| `ask.panel.place.wholeDay` | Hele dag, {date} |
| `ask.panel.place.wholeDay.note` | Een dag zonder tijden. Een leverancier vraag je alleen op een shift. |
| `ask.panel.places.none` | Je hebt alle plekken weggehaald. Kies er weer een bij Open plekken. |

### Het paneel: wie vraag je

| Sleutel | Tekst |
|---|---|
| `ask.who.title` | Wie vraag je |
| `ask.who.search` | Zoek op naam |
| `ask.who.role` | Rol |
| `ask.who.role.all` | Alle rollen |
| `ask.who.allShifts` | Alleen wie op alle gekozen shifts kan |
| `ask.who.chooseAll` | Kies iedereen in deze lijst |
| `ask.who.chosen_one` | {count} gekozen |
| `ask.who.chosen_other` | {count} gekozen |
| `ask.who.choose` | Kies {name} |
| `ask.who.details` | Meer over {name} |
| `ask.who.kind.worker` | Zzp'er |
| `ask.who.kind.supplier` | Crew |
| `ask.who.kind.both` | Zzp'er en crew |
| `ask.who.can.all` | Kan op alles |
| `ask.who.can.some` | Kan op {count} van {total} |
| `ask.who.can.none` | Kan niet |
| `ask.who.empty` | Je netwerk is nog leeg. Nodig eerst mensen uit, of voeg een crew-leverancier toe. |
| `ask.who.empty.link` | Naar Netwerk |

`ask.who.details` is de naam van de knop die een regel openklapt, voor een schermlezer. Het filter op rol toont wie die rol doet, of crew in die rol heeft. `ask.who.chooseAll` kiest wat er na zoeken en filteren staat. Een filter zonder uitkomst is `common.state.filtered.title` met `common.state.filtered.reset`. De projectleider ziet geen leveranciers; bij hem staat er geen `ask.who.kind.*`.

**Een zzp'er, open.**

| Sleutel | Tekst |
|---|---|
| `ask.worker.self` | Zelf |
| `ask.worker.withCrew` | Met crew |
| `ask.worker.shift.held` | Vastgehouden voor een ander |
| `ask.worker.shift.ask` | Vragen |
| `ask.worker.agreement` | Vaste afspraak |
| `ask.worker.noAgreement` | Geen vaste afspraak. Bij een ja stuurt hij zijn eigen voorwaarden mee. |
| `ask.worker.onProject` | Staat al op dit project. Die shifts staan uit. |
| `ask.worker.onShift` | Staat al op deze shift |
| `ask.worker.none` | Je vraagt {name} voor geen enkele shift. Zet er een aan, of haal {name} uit je keuze. |

Of hij kan, is per shift `shift.availability.free` (Kan), `shift.availability.busy` (Bezet), `ask.worker.shift.held` of `shift.availability.unknown`. Een botsing zegt nooit waarom en nooit bij wie. `ask.worker.shift.ask` is het vakje per shift; standaard staan de shifts aan waarop hij kan. `ask.worker.self` en `ask.worker.withCrew` zijn de twee delen bij een zzp'er die ook crew levert.

**Iemand met crew, open.**

| Sleutel | Tekst |
|---|---|
| `ask.crew.available` | Beschikbaar in de crew |
| `ask.crew.available.row` | {role} op {date}: {count} beschikbaar |
| `ask.crew.available.none` | Niemand in de crew staat op deze dagen als beschikbaar. |
| `ask.crew.count` | Hoeveel van {supplier} |
| `ask.crew.count.hint` | 0 tot en met {max} |
| `ask.crew.count.error` | Vraag ten hoogste {max} op deze regel. |
| `ask.crew.names` | Namen in de crew |
| `ask.crew.names.lead` | {supplier} heeft de crew voor jou zichtbaar gezet. Wijs iemand aan als voorkeur. {supplier} bevestigt het, of zet er een ander op. |
| `ask.crew.prefer` | Voorkeur |
| `ask.crew.prefer.label` | {name} als voorkeur |
| `ask.crew.prefer.counts` | Een voorkeur telt mee in het aantal. |
| `ask.crew.prefer.full` | Je wijst al zoveel namen aan als je vraagt. Zet het aantal hoger voor nog een voorkeur. |
| `ask.crew.hidden` | Je ziet alleen de aantallen. Wie er komt, regelt {supplier}. |
| `ask.crew.agreement` | Vaste afspraak |
| `ask.crew.noAgreement` | Geen vaste afspraak met deze leverancier. Er staat dan geen prijs bij de aanvraag. |

`{max}` in `ask.crew.count.hint` en `ask.crew.count.error` is het aantal plekken van die regel, ten hoogste 100. Bij een naam staat per shift `shift.availability.free`, `shift.availability.busy` of `shift.availability.unknown`; nooit contactgegevens. Een zzp'er in de crew staat er alleen als hij zelf instemde met delen.

### Het paneel: versturen

| Sleutel | Tekst |
|---|---|
| `ask.send.message` | Bericht |
| `ask.send.message.hint` | Voor iedereen die je vraagt. Niet verplicht, ten hoogste 2000 tekens. |
| `ask.send.feedbackBy` | Ik koppel terug voor |
| `ask.send.feedbackBy.hint` | Een ja geldt zo lang als de zzp'er zelf shifts vasthoudt, niet tot deze dag. |
| `ask.send.people_one` | {count} persoon |
| `ask.send.people_other` | {count} mensen |
| `ask.send.suppliers_one` | {count} leverancier |
| `ask.send.suppliers_other` | {count} leveranciers |
| `ask.send.places_one` | {count} plek |
| `ask.send.places_other` | {count} plekken |
| `ask.send.summary` | Je vraagt {people} en {suppliers}, voor {places} |
| `ask.send.summary.people` | Je vraagt {people}, voor {places} |
| `ask.send.summary.suppliers` | Je vraagt {suppliers}, voor {places} |
| `ask.send.draft` | Opslaan als concept |
| `ask.send.submit` | Versturen |
| `ask.send.saved` | Het concept is bewaard. Je vindt het bij Wat op je wacht. |
| `ask.send.done` | De uitvraag is verstuurd. Wie je vroeg, krijgt een mail en een melding. |

`ask.send.summary` staat in de balk onderaan, met `ask.send.people_*`, `ask.send.suppliers_*` en `ask.send.places_*` ingevuld. Vraag je alleen zzp'ers, of alleen leveranciers, dan staat `ask.send.summary.people` of `ask.send.summary.suppliers`.

**Fouten.**

| Sleutel | Tekst |
|---|---|
| `ask.send.error.noPlaces` | Kies minstens een plek. |
| `ask.send.error.nobody` | Kies minstens een persoon of een leverancier. |
| `ask.send.error.empty` | Je vraagt {name} nog voor niets. Zet een shift aan of vul een aantal in. |
| `ask.send.error.message` | Het bericht is te lang. Ten hoogste 2000 tekens. |
| `ask.send.error.feedbackBy` | Kies een dag vanaf vandaag. |
| `ask.send.error.feedbackByLate` | Kies een dag op of voor {date}, de eerste gekozen dag. |
| `ask.send.error.tooMany` | Een uitvraag heeft ten hoogste 500 plekken. Je vraagt er nu {count}. |
| `ask.send.error.lineMax` | Bij een leverancier vraag je ten hoogste 100 plekken per regel. |
| `ask.send.error.placeTaken` | Een van de plekken is intussen gevraagd of bezet. De lijst is bijgewerkt. |
| `ask.send.error.connection` | {name} staat niet meer in je netwerk. |

Een andere fout is `common.error.generic`.

## 3b. Kan en akkoord in Inplannen (J2, `ask.can`, `ask.approve`)

Nieuw op 27-12 (ontwerp Uitvragen, U.1), opnieuw geschreven voor U.9e. Per shift en rol staan eerst de plekken: wie erop staat, en de open plekken. Daaronder staat Kan: wie ja zei en wie een leverancier noemde, nog op geen plek. Kordis zet niemand vanzelf op een plek en stelt niemand voor. Je vinkt aan wie erop komt en geeft akkoord. Wie je niet kiest, laat je weten. Alleen eigenaar en planner kiezen, want daarvoor zie je de voorwaarden. De rest van Inplannen houdt de teksten van hoofdstuk 3.

### Bovenaan

| Sleutel | Tekst |
|---|---|
| `ask.can.lead` | {can}, {open}. |
| `ask.can.lead.can_one` | {count} persoon kan |
| `ask.can.lead.can_other` | {count} mensen kunnen |
| `ask.can.lead.open_one` | {count} plek open |
| `ask.can.lead.open_other` | {count} plekken open |
| `ask.can.help` | Kies per plek wie erop komt en geef akkoord. Wie je niet kiest, laat je daarna weten. |
| `ask.can.helpLabel` | Hoe werkt dit |

Staat er niemand onder Kan en zijn er nog open plekken, dan staat er `team.plan.ask` met `team.plan.ask.action`, zoals tot nu toe.

### Per rol

| Sleutel | Tekst |
|---|---|
| `ask.can.filled` | {count} bezet |
| `ask.can.title` | Kan |
| `ask.can.meta` | {count} · zei ja of genoemd door een leverancier |
| `ask.can.full` | {count} · deze shift is vol |
| `ask.can.crew` | Genoemd door {supplier} · zonder akkoord van jou staat hij nergens op |
| `ask.can.waitingWord` | Zei ja · wacht op bericht van jou |
| `ask.can.crewWaiting` | Genoemd door {supplier} · wacht op bericht van jou |
| `ask.can.limit_one` | Je koos er {count}: er is {count} plek open. |
| `ask.can.limit_other` | Je koos er {count}: er zijn {count} plekken open. |
| `ask.can.showAll` | Toon alle {count} |
| `ask.can.showLess` | Toon minder |

Bij de rol staat ook `team.role.needed` ({count} nodig) en `team.day.open` ({count} open). Het menu van een regel heet `ask.recipient.menu` (Meer voor {name}).

### Een regel onder Kan

| Sleutel | Tekst |
|---|---|
| `ask.approve.terms.agreement` | Volgens jullie vaste afspraak |
| `ask.approve.terms.own` | Uit zijn eigen voorwaarden |
| `ask.approve.times` | Kan op andere tijden: {start} tot {end} |
| `ask.approve.daysLeft_one` | Nog {count} dag om akkoord te geven |
| `ask.approve.daysLeft_other` | Nog {count} dagen om akkoord te geven |
| `ask.approve.today` | Vandaag is de laatste dag om akkoord te geven |
| `ask.approve.until` | tot en met {date} |
| `ask.approve.lapsed` | Vervallen op {date} |
| `ask.approve.waitingPlanner` | Wacht op akkoord van de planner |

De voorwaarden zelf staan met de teksten van Mijn voorwaarden (`terms`, hoofdstuk 19). `ask.approve.waitingPlanner` staat voor de projectleider, in plaats van de voorwaarden en het vakje.

### Akkoord geven

| Sleutel | Tekst |
|---|---|
| `ask.approve.select` | Kies {name} op {shift} |
| `ask.approve.bar_one` | {count} gekozen |
| `ask.approve.bar_other` | {count} gekozen |
| `ask.approve.bar.submit` | Akkoord geven |
| `ask.approve.confirm.title_one` | Akkoord geven op {count} plek |
| `ask.approve.confirm.title_other` | Akkoord geven op {count} plekken |
| `ask.approve.confirm.body` | Voor wie je kiest, ontstaat de klus: geaccepteerd, met de voorwaarden uit zijn antwoord. Elke nieuwe klus telt als een dossier. Een naam van een leverancier komt op de plek als zijn crew. |
| `ask.approve.confirm.note` | Wie je niet kiest, blijft onder Kan staan tot je het laat weten. |
| `ask.approve.confirm.submit` | Akkoord geven |
| `ask.approve.done_one` | Akkoord op {count} plek. Een zzp'er die je koos, krijgt bericht. |
| `ask.approve.done_other` | Akkoord op {count} plekken. Een zzp'er die je koos, krijgt bericht. |
| `ask.approve.partly` | Akkoord op {done} van {total} plekken. Bij de andere staat waarom het niet kon. |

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
| `ask.approve.notThisTime` | Dit keer niet |
| `ask.approve.notThisTime.title` | Dit keer niet voor {name} |
| `ask.approve.notThisTime.body` | {name} krijgt een melding en een mail dat het dit keer niet doorgaat. Zijn shifts op deze plekken zijn weer vrij. |
| `ask.approve.notThisTime.crewBody` | {supplier} krijgt een melding dat {name} dit keer niet nodig is. Deze plek vervalt in zijn aanvraag. |
| `ask.approve.notThisTime.confirm` | Dit keer niet |
| `ask.approve.notThisTime.done` | {name} weet dat het dit keer niet doorgaat. |

### Laten weten

| Sleutel | Tekst |
|---|---|
| `ask.letKnow.button_one` | Laten weten aan {count} |
| `ask.letKnow.button_other` | Laten weten aan {count} |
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

Naamruimte `planBoard`. In een cel staan het project, `shift.line` en `shift.role`, met het woord uit `status.slot`. Een botsing heeft het woord `status.slot.clash`, met `status.slot.clash.busy` van buiten het bedrijf en `status.slot.clash.ownProject` binnen het bedrijf. Bij crew van een leverancier staat er geen botsing (J5 3). De telling gebruikt `status.slot.count`. De periode van de week is `common.period`. Laden, mislukt en geen toegang (I2) volgen de leeswijzer; een leeg filter is `common.state.filtered.title`.

### De pagina

| Sleutel | Tekst |
|---|---|
| `planBoard.title` | Planbord |
| `planBoard.lead` | Wie waar staat in een week, over al je projecten. Inplannen, verschuiven en leegmaken doe je in Inplannen van het project. |
| `planBoard.week.label` | Week kiezen |
| `planBoard.week.title` | Week {number} |
| `planBoard.week.previous` | Vorige week |
| `planBoard.week.next` | Volgende week |
| `planBoard.week.current` | Deze week |
| `planBoard.week.pick` | Kies een datum |
| `planBoard.week.pick.hint` | Het bord springt naar de week van die dag. |

### De telling

`planBoard.count` zet de delen achter elkaar: 6 projecten, 214 plekken, 197 bezet, 5 gevraagd, 12 open, 3 botsingen. `{status}` is `status.slot.count`.

| Sleutel | Tekst |
|---|---|
| `planBoard.count` | {projects}, {slots}, {status}, {clashes} |
| `planBoard.count.projects_one` | {count} project |
| `planBoard.count.projects_other` | {count} projecten |
| `planBoard.count.slots_one` | {count} plek |
| `planBoard.count.slots_other` | {count} plekken |
| `planBoard.count.noSlots` | nog geen plekken |
| `planBoard.count.clashes_one` | {count} botsing |
| `planBoard.count.clashes_other` | {count} botsingen |
| `planBoard.count.noClashes` | niemand dubbel |
| `planBoard.count.allFilled` | Alle plekken zijn bezet en niemand staat dubbel. |

### Wat open is

| Sleutel | Tekst |
|---|---|
| `planBoard.open.title` | Wat open is |
| `planBoard.open.where` | {project}, {date}, {shift} |
| `planBoard.open.slot_one` | {count} open plek voor {role} |
| `planBoard.open.slot_other` | {count} open plekken voor {role} |
| `planBoard.open.clash` | Botsing bij {name}, {role} |
| `planBoard.open.over_one` | {count} persoon te veel bij {role} |
| `planBoard.open.over_other` | {count} mensen te veel bij {role} |
| `planBoard.open.toTeam` | Naar Inplannen |
| `planBoard.open.showAll` | Alle {count} tonen |

### Zoeken en filteren

| Sleutel | Tekst |
|---|---|
| `planBoard.search` | Zoek op naam |
| `planBoard.filter.project` | Project |
| `planBoard.filter.project.all` | Alle projecten |
| `planBoard.filter.role` | Rol |
| `planBoard.filter.role.all` | Alle rollen |
| `planBoard.filter.who` | Wie |
| `planBoard.filter.who.all` | Iedereen |
| `planBoard.filter.who.staff` | Eigen mensen |
| `planBoard.filter.who.workers` | Zzp'ers |
| `planBoard.filter.who.crew` | Crew van leveranciers |
| `planBoard.filter.onlyOpen` | Alleen open plekken |
| `planBoard.filter.onlyClashes` | Alleen botsingen |

### Het bord

| Sleutel | Tekst |
|---|---|
| `planBoard.view.label` | Weergave |
| `planBoard.view.person` | Per persoon |
| `planBoard.view.project` | Per project |
| `planBoard.grid.person` | Wie |
| `planBoard.grid.project` | Project |
| `planBoard.group.staff` | Eigen mensen |
| `planBoard.group.workers` | Zzp'ers |
| `planBoard.group.crew` | Crew van leveranciers |
| `planBoard.row.free` | Deze week nog nergens ingepland |
| `planBoard.row.supplier` | via {supplier} |
| `planBoard.cell.none` | Geen shift |
| `planBoard.cell.filled` | {filled} van {needed} |
| `planBoard.cell.hasOpen_one` | {count} plek open |
| `planBoard.cell.hasOpen_other` | {count} plekken open |
| `planBoard.project.noDays` | Nog geen dagen |
| `planBoard.project.noDays.link` | Naar Dagen |
| `planBoard.day.title` | {weekday} {date} |
| `planBoard.day.empty` | Geen shifts op deze dag. |
| `planBoard.legend.open` | Open plek |
| `planBoard.legend.clash` | Botsing: staat op deze tijd al ergens, of kan niet |
| `planBoard.legend.crew` | Bij crew van een leverancier staat geen botsing. Wie er komt, regelt de leverancier. |

### Een botsing openen

Als beide plekken bij het eigen bedrijf staan, kiest de planner welke hij opent (J5 4).

| Sleutel | Tekst |
|---|---|
| `planBoard.clash.title` | Welk project open je? |
| `planBoard.clash.body` | {name} staat op deze tijd op twee projecten van jullie. Kies waar je verder gaat. |
| `planBoard.clash.option` | Naar Inplannen van {project}, {shift} |

### Standen

| Sleutel | Tekst |
|---|---|
| `planBoard.empty.title` | Geen projecten in deze week |
| `planBoard.empty.body` | In deze week staat er op geen van je projecten een shift. Kies een andere week, of ga naar je projecten. |
| `planBoard.empty.link` | Naar Projecten |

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
| `staff.filter.certificate` | Certificaat |
| `staff.filter.certificate.all` | Alle certificaten |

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
| `staff.panel.shifts.toTeam` | Naar Inplannen van {project} |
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

Naamruimte `project`. Na opslaan opent het project op Opzet; de stappen staan in hoofdstuk 1 (`project.steps`). Bij dupliceren is de knop `project.new.submit`.

### Aanmaken (E3)

| Sleutel | Tekst | Vervangt bij de bouw |
|---|---|---|
| `project.period.hint.days` | De eerste en de laatste dag, met op- en afbouw erbij. Elke dag staat daarna klaar in Dagen. | `project.period.hint` |

### Dupliceren (E3, PL-12)

Het materiaal staat niet in Wat gaat mee: dat komt met zijn module.

| Sleutel | Tekst |
|---|---|
| `project.duplicate.title` | Nieuw project uit {project} |
| `project.duplicate.lead` | Alles van {project} staat ingevuld, behalve de periode. Kies de nieuwe periode en wat er meegaat. |
| `project.duplicate.period.hint` | De dagen schuiven mee: de eerste dag van {project} wordt de eerste dag van de nieuwe periode. |
| `project.duplicate.outside_one` | {count} dag valt buiten de nieuwe periode en gaat niet mee. |
| `project.duplicate.outside_other` | {count} dagen vallen buiten de nieuwe periode en gaan niet mee. |
| `project.duplicate.what` | Wat gaat mee |
| `project.duplicate.what.roles` | De rollen, met hun antwoorden op de elf vragen |
| `project.duplicate.what.roles.none` | {project} heeft nog geen rollen. |
| `project.duplicate.what.days` | De dagen en de shifts, met hoeveel mensen je per rol nodig hebt |
| `project.duplicate.what.days.none` | {project} heeft nog geen shifts. |
| `project.duplicate.never` | Namen, klussen en dossiers gaan nooit mee. Het nieuwe project begint met alleen open plekken. |
| `project.duplicate.done` | Het project is aangemaakt. Je staat in Inplannen, met alleen open plekken. |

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
| `people.shifts.title` | Shifts van {name} op dit project |
| `people.shifts.partial` | Accepteerde {accepted} van de {total} shifts |
| `people.role.open.shifts_one` | Nog {count} open plek |
| `people.role.open.shifts_other` | Nog {count} open plekken |
| `people.role.plan` | Naar Inplannen |
| `people.staff_one` | {count} eigen medewerker staat op dit project. Een medewerker heeft geen klus en geen dossier: je ziet hem in Inplannen. |
| `people.staff_other` | {count} eigen medewerkers staan op dit project. Een medewerker heeft geen klus en geen dossier: je ziet ze in Inplannen. |
| `people.toTeam` | Naar Inplannen |
| `people.crew.title` | Crew van {supplier} |
| `people.crew.note` | Je ziet de namen en of er een vereist certificaat ontbreekt. De rest regelt {supplier} met zijn mensen. |
| `people.crew.waiting` | {supplier} heeft nog geen namen gegeven. |
| `people.cancel.oneShift` | Een enkele shift leegmaken doe je in Inplannen. |

### Wat verandert

| Sleutel | Tekst | Vervangt bij de bouw |
|---|---|---|
| `people.cancel.body.shifts` | {name} gaat van al zijn shifts op dit project af. Open verzoeken om te tekenen vervallen. Een vastgelegd dossier wordt ingetrokken. {name} krijgt een bericht met je reden. | `people.cancel.body` |

---

## 8. Persoon inhuren (E6)

Naamruimte `hire`. Vanuit Inhuur (J2) en vanuit een persoon (E12) is dit een paneel met de shifts; sluiten is `common.close`. Of iemand kan, staat per shift als `shift.availability.free`, `shift.availability.busy` of `shift.availability.unknown`, met `status.slot.clash.ownProject` of `status.slot.clash.busy` bij een botsing. In de samenvatting staan de shifts als `shift.days`. Zonder shifts, vanuit het menu van het project of het netwerk, blijft alles zoals in TEKSTEN-M2A 6.

### De shifts (blok 2)

| Sleutel | Tekst |
|---|---|
| `hire.shifts.title` | Shifts |
| `hire.shifts.hint` | De shifts die je koos. Je kunt shifts toevoegen of weghalen. |
| `hire.shifts.add` | Shifts toevoegen |
| `hire.shifts.add.title` | Shifts toevoegen |
| `hire.shifts.add.body` | De shifts van dit project met een open plek voor {role}. |
| `hire.shifts.add.none` | Er is geen andere shift met een open plek voor deze rol. |
| `hire.shifts.add.confirm` | Toevoegen |
| `hire.shifts.remove` | {shift} weghalen |
| `hire.shifts.role` | Rol op deze shift |
| `hire.shifts.role.hint` | {name} krijgt meer rollen op dit project. Kies per shift welke het is. De prijs blijft die van de klus. |
| `hire.shifts.availability` | Kan {name} |
| `hire.shifts.availability.note` | Dit komt uit zijn beschikbaarheid en zijn eigen agenda. Waarom hij bezet is, zie je niet. Staat hij op een ander project van jullie, dan staat dat erbij. |
| `hire.shifts.availability.noAccount` | Of {email} kan, zie je nadat hij accepteert. |
| `hire.shifts.error` | Kies minstens een shift. |
| `hire.terms.perJob` | De afspraken gelden voor de hele klus, voor alle shifts samen. Een shift heeft geen eigen prijs. |
| `hire.summary.shifts` | Shifts |

### Versturen vanuit Inhuur

`hire.send.note.shifts` en `hire.send.done.shifts` staan bij een klus met shifts. Zonder shifts blijven `hire.send.note` en `hire.send.done`.

| Sleutel | Tekst |
|---|---|
| `hire.send.note.shifts` | Na het versturen liggen de afspraken vast. {name} zegt per shift of hij komt. Een shift leegmaken doe je daarna in Inplannen, de tijden van een shift aanpassen in Dagen. |
| `hire.send.done.shifts` | De uitnodiging is verstuurd naar {name}. De plekken staan in Inplannen op Uitgenodigd. |
| `hire.backToTeam` | Terug naar Inplannen |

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
| `person.plan.done_one` | {name} is uitgenodigd voor {count} shift op {project}. De plek staat in Inplannen op Uitgenodigd. |
| `person.plan.done_other` | {name} is uitgenodigd voor {count} shifts op {project}. De plekken staan in Inplannen op Uitgenodigd. |
| `person.plan.done.link` | Naar Inplannen van {project} |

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
| `inquiries.choose.title` | Voor welk project is de uitvraag? |
| `inquiries.choose.body` | Een uitvraag begint in Uitvragen van een project, met de open plekken. Andere projecten zet je er daarna bij. |
| `inquiries.choose.project` | Project |
| `inquiries.choose.none` | Je hebt geen project met dagen en open plekken. Zet eerst de dagen en de shifts van een project klaar. |
| `inquiries.choose.submit` | Naar Uitvragen |

| Sleutel | Tekst | Vervangt bij de bouw |
|---|---|---|
| `inquiries.empty.body.planning` | Een uitvraag begin je in Uitvragen van een project, met de open plekken. Hier zie je al je uitvragen bij elkaar. | `inquiries.empty.body` |

### Een uitvraag over meer projecten

Wie `/uitvragen/:id` opent bij een uitvraag over meer projecten, krijgt deze lijst. Per project staat `inquiries.row.places`. Het paneel in Inhuur gebruikt `inquiry.projects.toTeam` voor de link naar een ander project.

| Sleutel | Tekst |
|---|---|
| `inquiry.projects.title_one` | Deze uitvraag gaat over {count} project |
| `inquiry.projects.title_other` | Deze uitvraag gaat over {count} projecten |
| `inquiry.projects.lead` | Per project zie je de antwoorden en wijs je toe in Uitvragen. |
| `inquiry.projects.toTeam` | Naar Uitvragen van {project} |

`inquiry.projects.*` vervalt in U.8: een uitvraag hoort sinds U.1 bij een project (KE-23 vervalt).

### Maken, als paneel in Inhuur (E14)

`inquiry.new.what.need.shifts` staat bij een regel met shifts. Bij een regel met dagen blijft `inquiry.new.what.need`.

| Sleutel | Tekst |
|---|---|
| `inquiry.new.fromTeam` | De plekken die je in Uitvragen koos, staan er al. |
| `inquiry.new.line.shift` | {count} × {role} op {shift}, {date} |
| `inquiry.new.line.day` | {count} × {role} op {date} |
| `inquiry.new.what.need.shifts` | {needed} nodig, {filled} bezet |
| `inquiry.new.name.hint` | Leeg laten mag. Dan heet de uitvraag naar het project. |
| `inquiry.new.group.days_one` | {count} dag: {from} |
| `inquiry.new.group.days_other` | {count} dagen: {from} tot en met {to} |
| `inquiry.new.group.open` | {open} open |
| `inquiry.new.group.perDay` | Per dag kiezen |
| `inquiry.new.group.together` | Alle dagen samen |
| `inquiry.new.who.search` | Zoek op naam |
| `inquiry.new.who.onlyAvailable` | Alleen wie op alle gevraagde dagen kan |
| `inquiry.new.who.chooseAll` | Kies deze {count} |
| `inquiry.new.who.chosen_one` | {count} gekozen |
| `inquiry.new.who.chosen_other` | {count} gekozen |
| `inquiry.new.who.can` | Kan op {can} van {total} dagen |
| `inquiry.new.who.nobody` | Niemand gevonden. Zoek op een andere naam of zet het filter uit. |
| `inquiry.new.other` | Andere projecten erbij |
| `inquiry.new.other.hint` | Kies per project de shifts of dagen met een open plek. |
| `inquiry.new.other.lead` | Je zet er alleen projecten bij waarvan jij de projectleider bent. |
| `inquiry.new.other.none` | Er is geen ander project met een open plek. |

| Sleutel | Tekst | Vervangt bij de bouw |
|---|---|---|
| `inquiry.new.error.items.shifts` | Kies minstens een shift of dag met een open plek. | `inquiry.new.error.items` |
| `inquiry.new.saved.planning` | Het concept is bewaard. Je vindt het in Uitvragen bij Wat op je wacht. | `inquiry.new.saved` |
| `inquiry.new.done.planning_one` | De uitvraag is verstuurd naar {count} persoon. De plekken staan in Inplannen op Uitgevraagd. | `inquiry.new.done` |
| `inquiry.new.done.planning_other` | De uitvraag is verstuurd naar {count} mensen. De plekken staan in Inplannen op Uitgevraagd. | `inquiry.new.done` |

De sleutels van Maken (E14) hierboven vervallen in U.8, met het paneel Uitvraag: het paneel Uitvragen gebruikt `ask.panel.*`, `ask.who.*` en `ask.send.*` (hoofdstuk 3a).

### Antwoorden en toewijzen, als paneel in Inhuur (E15)

| Sleutel | Tekst |
|---|---|
| `inquiry.assign.partly` | Toewijzen zet {name} op de shifts die hij kon. De rest blijft open. |
| `inquiry.answer.alsoProject` | Zei ook ja op {project}, op dezelfde tijd |
| `inquiry.scope.allProjects_one` | Dit geldt ook voor het andere project van deze uitvraag. |
| `inquiry.scope.allProjects_other` | Dit geldt ook voor de {count} andere projecten van deze uitvraag. |

`inquiry.scope.allProjects` staat in het venster bij Uitvraag sluiten en bij Uitvraag intrekken, onder `inquiry.close.body` en `inquiry.cancel.body`.

| Sleutel | Tekst | Vervangt bij de bouw |
|---|---|---|
| `inquiry.assign.done.planning` | {name} is toegewezen en staat op de plekken als Geaccepteerd. | `inquiry.assign.done` |

De sleutels van Antwoorden en toewijzen (E15) hierboven vervallen in U.8: akkoord geven gebeurt in Inplannen met `ask.approve.*` (hoofdstuk 3b).

---

## 12. Klus en dossier (D2)

De blokken staan op D2 en F4: ze worden een keer gebouwd (F4 8). Een klus zonder shifts houdt de teksten van TEKSTEN-APP-M2B 1. De stand per shift is `status.shift`, een shift in een regel is `shift.line`, `shift.line.nextDay` en `shift.role` (TEKSTEN-APP-MPA 1). Wie een voorstel doet zonder account, krijgt `link.account.reason.propose`.

### De uitnodiging

| Sleutel | Tekst |
|---|---|
| `job.invite.ask.shifts` | Bekijk je shifts en de afspraken, en zeg per shift of je komt. |
| `job.decline.shifts` | Je wijst de hele klus af, met al zijn shifts. |
| `job.fromInquiry.shifts` | Je bent toegewezen na een uitvraag, op de shifts hieronder. Je ja op de uitvraag was je akkoord. |

### Je shifts

| Sleutel | Tekst |
|---|---|
| `job.shifts.title` | Je shifts |
| `job.shifts.lead` | De uitnodiging vraagt al deze shifts. Kan je er een niet, vink hem dan uit. |
| `job.shifts.day` | {weekday} {date} |
| `job.shifts.check` | Ik doe {shift} op {date} |
| `job.shifts.count` | {checked} van de {total} shifts aangevinkt |
| `job.shifts.all` | Alles aanvinken |
| `job.shifts.agreed` | Met jou afgesproken: {start} tot {end} |
| `job.shifts.confirmed` | {orgName} heeft de planning bevestigd op {date}. |
| `job.shifts.clash.job` | Botst met je shift bij {orgName} |
| `job.shifts.clash.block` | Botst met een blokkade in je agenda |
| `job.shifts.clash.own` | Botst met een afspraak in {calendar} |
| `job.shifts.clash.note` | Alleen jij ziet dit. {orgName} ziet het niet. |

### Accepteren per shift

| Sleutel | Tekst |
|---|---|
| `job.accept.part` | Accepteer {count} van de {total} shifts |
| `job.accept.none` | Je hebt geen shift aangevinkt. Doe je deze klus niet, wijs hem dan af. |
| `job.accept.note.shifts` | Met accepteren bevestig je de shifts die je aanvinkte en de afspraken hierboven. |
| `job.accept.part.note` | De shifts die je niet aanvinkt, komen open voor iemand anders. {orgName} ziet dat je die niet kon. |
| `job.accepted.part` | Je hebt {count} van de {total} shifts geaccepteerd. Je staat nu in het netwerk van {orgName}. |

Alles aangevinkt is de knop `job.accept` en daarna de melding `job.accepted`, zoals nu.

### Andere dagen of tijden voorstellen

| Sleutel | Tekst |
|---|---|
| `job.times.propose` | Andere dagen of tijden voorstellen |
| `job.times.title` | Andere dagen of tijden voorstellen aan {orgName} |
| `job.times.lead` | Zeg per shift of je hem doet zoals gevraagd, op andere tijden, of niet. Mis je een dag, voeg hem dan toe. |
| `job.times.terms` | Andere tijden veranderen de afspraken niet: de prijs blijft die van de klus. Wil je daardoor een andere prijs, stel dan andere afspraken voor. |
| `job.times.notStarted` | Je kunt alleen tijden voorstellen voor shifts die nog niet zijn begonnen. |
| `job.times.option.asked` | Zoals gevraagd |
| `job.times.option.other` | Andere tijden |
| `job.times.option.cannot` | Kan ik niet |
| `job.times.start` | Begin |
| `job.times.end` | Eind |
| `job.times.end.nextDay` | Eindigt de volgende dag. |
| `job.times.addDay` | Een dag toevoegen |
| `job.times.addDay.date` | Dag |
| `job.times.addDay.remove` | Dag weghalen |
| `job.times.error.time` | Vul een begin en een eind in. |
| `job.times.error.end` | Het eind is gelijk aan het begin. Kies een ander eind. |
| `job.times.error.same` | Je voorstel is gelijk aan wat er gevraagd is. Pas een shift aan, of accepteer. |
| `job.times.sent` | Je voorstel ligt bij {orgName}. Gaat {orgName} akkoord, dan is de klus geaccepteerd met de shifts uit je voorstel. |
| `job.times.sent.accepted` | Je voorstel ligt bij {orgName}. Tot {orgName} akkoord gaat, gelden je shifts zoals ze zijn. |
| `job.times.busy` | Er loopt al een voorstel over de afspraken. Als dat is beantwoord, kun je andere dagen of tijden voorstellen. |
| `job.propose.busyTimes` | Er loopt al een voorstel over dagen en tijden. Als dat is beantwoord, kun je andere afspraken voorstellen. |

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
| `job.times.back.yours` | Jouw voorstel |
| `job.times.back.theirs` | Voorstel van {orgName} |
| `job.times.back.accept` | Akkoord |
| `job.times.back.accepted` | Je bent akkoord. Je shifts staan zoals {orgName} voorstelde. |
| `job.times.back.decline` | Afwijzen |
| `job.times.back.declined` | Je hebt het voorstel afgewezen. De shifts staan weer zoals ze waren. |
| `job.times.accepted` | {orgName} is akkoord met je voorstel. Je shifts zijn aangepast. |
| `job.times.declined` | {orgName} is niet akkoord met je voorstel. De shifts staan weer zoals ze waren. |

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
| `job.change.counter` | Ander voorstel |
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
| `job.fast.shifts` | Accepteren en tekenen in een keer gaat met al je shifts. Vink je een shift uit of stel je andere tijden voor, dan gaat de klus verder via de gewone route. |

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
| `job.signOff.crew` | {orgName} krijgt een melding en kiest wie je plek overneemt. Je hoeft niet te zeggen waarom. |
| `job.signOff.whole` | Kan je de hele klus niet meer, kies dan Ik kan toch niet. |
| `job.signOff.undo` | Kan je toch? Stuur {orgName} een bericht. De planner kan je weer op de shift zetten. Dat krijg je dan als voorstel. |
| `job.signedOff.all` | Je bent afgemeld voor al je shifts. De klus en je afspraken blijven staan. {orgName} beslist of de klus doorgaat. |
| `job.withdraw.shifts` | Al je shifts op dit project komen open. |

`job.signOff.crew` staat in het venster in plaats van `shift.signOff.body` als de klus van een crew-leverancier komt.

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

| Sleutel | Tekst |
|---|---|
| `answer.lead.shifts` | Zeg per shift of per dag of je kan. {orgName} koppelt terug voor {date}. |
| `answer.means.shifts` | Een ja is je akkoord op de klus, als je voor {date} wordt toegewezen. Tot die dag houd je de shifts vrij waarop je ja zegt. Daarna ben je weer vrij. |
| `answer.project.shifts_one` | {count} shift, {answered} beantwoord |
| `answer.project.shifts_other` | {count} shifts, {answered} beantwoord |
| `answer.project.days_one` | {count} dag, {answered} beantwoord |
| `answer.project.days_other` | {count} dagen, {answered} beantwoord |
| `answer.day` | {weekday} {date} |
| `answer.line.day` | Deze dag |
| `answer.otherTimes` | Kan je op andere tijden? Zeg dan Kan ik niet, of schrijf het in de opmerking. Na het toewijzen kun je op de klus andere tijden voorstellen. |

### Kan ik alles, Kan ik niets

| Sleutel | Tekst |
|---|---|
| `answer.all.yes` | Kan ik alles |
| `answer.all.yes.done` | Alle shifts van {projectName} staan op Kan ik. Pas aan wat niet klopt. |
| `answer.all.no` | Kan ik niets |
| `answer.all.no.done` | Alle shifts van {projectName} staan op Kan ik niet. Pas aan wat niet klopt. |

### Standen

| Sleutel | Tekst |
|---|---|
| `answer.assigned.shifts_one` | Toegewezen op {count} shift. Bekijk de klus. |
| `answer.assigned.shifts_other` | Toegewezen op {count} shifts. Bekijk de klus. |
| `answer.agenda.own` | Botst met een afspraak in {calendar} |

Bij een shift waarop hij ja zei en niet is toegewezen, staat `status.answer.not_this_time`. De andere botsingen zijn `answer.agenda.job`, `answer.agenda.block` en `answer.agenda.hold`, met `answer.agenda.note` eronder.

## 16. Uitvraag beantwoorden (F8)

F8 gebruikt de teksten van D4 (hoofdstuk 15). Daarbij:

| Sleutel | Tekst |
|---|---|
| `answer.sameTime` | Je zegt ja op twee shifts die tegelijk zijn. Dat mag. {orgName} ziet het en kiest. |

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
| `availability.day.shift` | {shift} bij {orgName}, {start} tot {end} |
| `availability.day.shift.nextDay` | {shift} bij {orgName}, {start} tot {end} de volgende dag |
| `availability.day.held.shift` | Vastgehouden voor {orgName} tot {date}: {shift}, {start} tot {end} |
| `availability.day.busy` | Bezet in {calendar}, {start} tot {end} |
| `availability.day.busy.allDay` | De hele dag bezet in {calendar} |
| `availability.legend.busy` | Bezet in je eigen agenda |
| `availability.clash` | {shift} botst met een afspraak in {calendar}, {start} tot {end}. |
| `availability.clash.link` | Bekijk de klus |

### Hoe het telt

| Sleutel | Tekst |
|---|---|
| `availability.count.title` | Hoe het telt |
| `availability.count.timed` | Een afspraak met tijden: op die tijd kan je niet voor een shift. |
| `availability.count.allDay` | Een afspraak van een hele dag: de hele dag is bezet. |
| `availability.count.free` | Een afspraak die je agenda als vrij geeft, of die is afgezegd, telt niet. |
| `availability.count.days` | Vraagt een opdrachtgever per dag, dan telt alleen een afspraak van een hele dag. Een afspraak van een uur maakt nog geen dag waarop je niet kan. |
| `availability.count.blocks` | Blokkades en vaste regels gelden per dag. Wil je tijden blokkeren, zet ze dan in je eigen agenda. |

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
| `agenda.note.shifts` | De agenda volgt je klussen en je shifts. Een klus of een shift verplaatsen kan hier niet. | `agenda.note` |
| `agenda.empty.staff` | Hier staan je shifts zodra een planner je inplant. | `agenda.empty.member` |
| `agenda.project.empty` | Nog niemand staat op dit project. | `agenda.project.nobody` |

| Sleutel | Tekst |
|---|---|
| `agenda.own.note` | Wat in je eigen agenda's bezet is, staat hier niet. Bij Beschikbaarheid zie je wat meetelt. |
| `agenda.own.note.staff` | Wat in je eigen agenda's bezet is, staat hier niet. Een planner ziet alleen dat je op die tijd bezet bent. |

`agenda.own.note` is voor een zzp'er, `agenda.own.note.staff` voor een medewerker en een crewlid: zij hebben geen Beschikbaarheid.

### Een shift

| Sleutel | Tekst |
|---|---|
| `agenda.item.shift.short` | {start} {projectName} |
| `agenda.item.shift` | {projectName}, {shift}, {start} tot {end} |
| `agenda.item.shift.nextDay` | {projectName}, {shift}, {start} tot {end} de volgende dag |
| `agenda.item.shift.org` | voor {orgName} |
| `agenda.item.held.shift` | Vastgehouden voor {orgName} tot {date}: {shift}, {start} tot {end} |
| `agenda.item.projectShift_one` | {shift}, {start} tot {end}, {count} persoon |
| `agenda.item.projectShift_other` | {shift}, {start} tot {end}, {count} mensen |

In de maand staat een shift als `agenda.item.shift.short`, in de week en de lijst als `agenda.item.shift`, met `shift.role` en bij een zzp'er `agenda.item.shift.org`. De stand bij een eigen shift is `status.shift`.

### De kaart van een project

| Sleutel | Tekst |
|---|---|
| `agenda.project.shift` | {shift}, {start} tot {end} |
| `agenda.project.shift.nobody` | Nog niemand op deze shift. |
| `agenda.project.team` | Naar Inplannen |

### De kaart van een medewerker en van een crewlid

| Sleutel | Tekst |
|---|---|
| `agenda.card.title` | {shift} op {date} |
| `agenda.card.project` | Project |
| `agenda.card.place` | Plaats |
| `agenda.card.role` | Rol |
| `agenda.card.time` | Tijd |
| `agenda.card.time.value` | {start} tot {end} |
| `agenda.card.time.nextDay` | {start} tot {end} de volgende dag |
| `agenda.card.status` | Stand |

De link naar de chat is `chat.open` (TEKSTEN-APP-MPB 1). Hij staat alleen op de kaart van een medewerker. Een crewlid van een leverancier leest de chat niet mee.

### Afmelden vanuit de agenda

De knop is `shift.signOff`, het venster `shift.signOff.title` met `shift.signOff.body`, of bij een crewlid `shift.signOff.crew`. De melding achteraf is `shift.signOff.done`, of bij meer shifts `shift.signOff.doneCount` (hoofdstuk 13).

| Sleutel | Tekst |
|---|---|
| `agenda.signOff.more` | Ook voor mijn volgende shifts op {projectName} |
| `agenda.signOff.undo` | Kan je toch? De planner kan je weer inplannen. |
| `agenda.signOff.undo.crew` | Kan je toch? Je leverancier kan je weer inplannen. |

## 22. Agenda koppelen (H6)

De pagina heeft twee delen: Je shifts in je eigen agenda (de agendalink, TEKSTEN-APP-M3 5) en Je eigen agenda's in Kordis.

### Je shifts in je eigen agenda

| Sleutel | Tekst | Vervangt bij de bouw |
|---|---|---|
| `calendar.out.lead` | Je klussen en shifts verschijnen in je eigen agenda en blijven vanzelf bij. | `calendar.lead` |
| `calendar.contains.shifts` | Per shift het project, de plaats, begin en eind, je rol en het bedrijf. Een klus zonder shifts staat er over hele dagen. Geen prijs, geen afspraken en geen namen van anderen. | `calendar.contains.body` |
| `calendar.project.lead.shifts` | Iedereen die op dit project staat, per shift met zijn rol en de tijden, in je eigen agenda. Ook je eigen medewerkers en crew. Het adres is van jou: een collega maakt zijn eigen. | `calendar.project.lead` |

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
