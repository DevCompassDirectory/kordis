# KORDIS-TEKSTEN, deel 2c: de app, fase M2, eerste helft

**Versie:** 1.0 (concept) | **Datum:** 19-12-2026 | **Status:** ter beoordeling

De teksten voor de eerste helft van M2: de statuswoorden, projecten (E2 tot en met E5), rollen (E4.6, E11, H8), het netwerk en kennismaken (E10, E12, D5, F9), de vaste afspraak, en Persoon inhuren (E6). Dit zijn de stappen 2.1 tot en met 2.6 van het BOUWPLAN.

De regels uit de eerdere delen gelden. Daarbij voor dit deel:

1. **Een project telt, het oordeelt niet.** Geen woord als goed, in orde of risico bij een project.
2. **Het bedrijf vult in wat is besproken.** Het formulier voor de afspraken leest nooit als een aanbod van het bedrijf.
3. **Geen uitkomst bij een persoon**, nergens in dit deel.

---

## 1. Statuswoorden (`status`)

Voor `StatusChip` en `PersonStepRow`. Ze gelden in de hele app.

| Soort | Sleutel | Woord |
|---|---|---|
| Dossier | `status.dossier.draft` | Concept |
| | `status.dossier.locked` | Vastgelegd |
| | `status.dossier.withdrawn` | Ingetrokken |
| Uitkomst | `status.outcome.independent` | Zelfstandig |
| | `status.outcome.attention` | Aandachtspunten |
| | `status.outcome.doubt` | Twijfel |
| Klus | `status.booking.draft` | Concept |
| | `status.booking.sent` | Verstuurd |
| | `status.booking.accepted` | Geaccepteerd |
| | `status.booking.declined` | Afgewezen |
| | `status.booking.cancelled` | Geannuleerd |
| Opdrachtbevestiging | `status.agreement.draft` | Concept |
| | `status.agreement.awaiting_signature` | Wacht op handtekening |
| | `status.agreement.signed` | Ondertekend |
| | `status.agreement.withdrawn` | Ingetrokken |
| Document | `status.document.added` | Toegevoegd |
| | `status.document.awaiting_signature` | Wacht op handtekening |
| | `status.document.signed` | Ondertekend |
| Relatie | `status.connection.invited` | Uitgenodigd |
| | `status.connection.active` | In je netwerk |
| | `status.connection.ended` | Beeindigd |
| Vaste afspraak | `status.standing.none` | Geen afspraak |
| | `status.standing.draft` | Concept |
| | `status.standing.proposed` | In gesprek |
| | `status.standing.awaiting_signature` | Wacht op handtekening |
| | `status.standing.signed` | Getekend |
| | `status.standing.ended` | Beeindigd |
| Uitvraag | `status.inquiry.draft` | Concept |
| | `status.inquiry.sent` | Verstuurd |
| | `status.inquiry.closed` | Gesloten |
| | `status.inquiry.cancelled` | Ingetrokken |
| Antwoord op een uitvraag | `status.answer.waiting` | Wacht op antwoord |
| | `status.answer.assigned` | Toegewezen |
| | `status.answer.not_this_time` | Dit keer niet |
| | `status.answer.lapsed` | Verlopen |

De stand van de vaste afspraak in een lijst heet In gesprek, zoals in E10 en F9. De woorden voor de relatie, de uitvraag en het antwoord waren ons voorstel in DESIGN-SITE en staan hier als definitief, tenzij jullie ze wijzigen.

### De stand per persoon (`status.step`)

De knop bij een stand heeft een eigen sleutel, `status.step.action.<stand>`. Een stand zonder knop heeft er geen (ARCHITECTUUR 3.12).

| Sleutel | Voor het bedrijf |
|---|---|
| `status.step.draft` | Concept |
| `status.step.invited` | Uitgenodigd, sinds {date} |
| `status.step.proposal` | Voorstel van {name} |
| `status.step.waiting_worker` | Wacht op {name} |
| `status.step.proposal_back` | Wacht op {name} |
| `status.step.you_complete` | Jij: afronden |
| `status.step.you_lock` | Jij: vastleggen |
| `status.step.waiting_planner` | Wacht op planner |
| `status.step.awaiting_signature` | Wacht op handtekening van {name} |
| `status.step.complete` | Compleet |
| `status.step.declined` | Afgewezen |
| `status.step.cancelled` | Geannuleerd |

| Sleutel | De knop |
|---|---|
| `status.step.action.draft` | Verder |
| `status.step.action.invited` | Herinner |
| `status.step.action.proposal` | Bekijk voorstel |
| `status.step.action.waiting_worker` | Herinner |
| `status.step.action.proposal_back` | Herinner |
| `status.step.action.you_complete` | Afronden |
| `status.step.action.you_lock` | Bekijk en leg vast |
| `status.step.action.awaiting_signature` | Herinner |
| `status.step.action.complete` | Dossier |

| Sleutel | Voor de zzp'er |
|---|---|
| `status.step.worker.invited` | Jij: antwoorden |
| `status.step.worker.proposal` | Wacht op {orgName} |
| `status.step.worker.proposalBack` | Jij: voorstel van {orgName} |
| `status.step.worker.waiting_worker` | Jij: nog aanleveren |
| `status.step.worker.busy` | {orgName} werkt aan je dossier |
| `status.step.worker.awaiting_signature` | Jij: tekenen |
| `status.step.worker.complete` | Compleet |

| Sleutel | De knop |
|---|---|
| `status.step.worker.action.invited` | Bekijk de klus |
| `status.step.worker.action.proposalBack` | Bekijk voorstel |
| `status.step.worker.action.waiting_worker` | Bekijk wat er nodig is |
| `status.step.worker.action.awaiting_signature` | Tekenen |
| `status.step.worker.action.complete` | Dossier |

| Sleutel | Tekst |
|---|---|
| `status.step.missing_one` | {count} vereist certificaat ontbreekt |
| `status.step.missing_other` | {count} vereiste certificaten ontbreken |
| `status.step.reminded` | Herinnering verstuurd. Morgen kan het opnieuw. |
| `status.step.remindLimit` | Vandaag is er al een herinnering verstuurd. |

| Sleutel | Tekst |
|---|---|
| `status.deadline.response` | Reageren kan tot {date} |
| `status.deadline.portal` | Naar het loket |

---

## 2. Projecten

### Overzicht (E2)

| Sleutel | Tekst |
|---|---|
| `projects.title` | Projecten |
| `projects.create` | Project aanmaken |
| `projects.tab.current` | Lopend en komend |
| `projects.tab.past` | Geweest |
| `projects.tab.archive` | Archief |
| `projects.search` | Zoek op naam, plaats of referentie |
| `projects.search.placeholder` | Zoek project |
| `projects.col.project` | Project |
| `projects.col.period` | Periode en plaats |
| `projects.col.stand.tip` | Optie: je opdrachtgever heeft nog niet bevestigd. Voorlopig: de planning is nog niet bevestigd. Vast: de planning is bevestigd. |
| `projects.col.places` | Plekken |
| `projects.col.wait` | Wat op je wacht |
| `projects.col.wait.tip` | Het belangrijkste dat bij jou ligt voor dat project. Klik erop en je gaat meteen naar die stap. |
| `projects.filter.period` | Periode |
| `projects.filter.period.all` | Alle periodes |
| `projects.filter.period.month` | Deze maand |
| `projects.filter.period.quarter` | Komende 3 maanden |
| `projects.filter.stand` | Stand |
| `projects.filter.stand.all` | Alle standen |
| `projects.row.client` | eindklant {name} |
| `projects.wait.choose_one` | {count} persoon om uit te kiezen |
| `projects.wait.choose_other` | {count} mensen om uit te kiezen |
| `projects.wait.confirm` | Planning bevestigen |
| `projects.wait.dossiers_one` | {count} dossier ligt bij jou |
| `projects.wait.dossiers_other` | {count} dossiers liggen bij jou |
| `projects.wait.open_one` | {count} plek open |
| `projects.wait.open_other` | {count} plekken open |
| `projects.row.open` | Project openen |
| `projects.row.go.team` | Naar Inplannen |
| `projects.row.go.ask` | Naar Uitvragen |
| `projects.row.go.dossiers` | Naar Dossiers |
| `projects.row.label.places` | Plekken |
| `projects.row.label.dossiers` | Dossiers |
| `projects.row.label.cost` | Kosten |
| `projects.row.label.lead` | Projectleider |
| `projects.row.cost.none` | Nog geen raming |
| `projects.row.lead.none` | Nog geen projectleider |
| `projects.row.places.firm` | {count} vast |
| `projects.row.places.tentative` | {count} voorlopig |
| `projects.row.places.open` | {count} open |
| `projects.row.places.none` | Nog geen shifts |
| `projects.row.places.label` | {filled} van de {total} plekken gevuld |
| `projects.row.shifts_one` | {count} shift op {days} |
| `projects.row.shifts_other` | {count} shifts op {days} |
| `projects.row.days_one` | {count} dag |
| `projects.row.days_other` | {count} dagen |
| `projects.row.dossiers` | {complete} van {total} rond |
| `projects.row.dossiers.none` | Nog geen dossiers |
| `projects.row.dossiers.atYou_one` | {count} ligt bij jou |
| `projects.row.dossiers.atYou_other` | {count} liggen bij jou |
| `projects.row.dossiers.before` | rond voor {day} |
| `projects.row.contact.same` | ook contact op locatie |
| `projects.row.contact.other` | op locatie: {name} |
| `projects.empty.title` | Nog geen projecten |
| `projects.empty.body` | Een project is de plek waar je de mensen voor een klus bij elkaar zet: de rollen die je nodig hebt, wie je inhuurt en wat jullie afspreken. |
| `projects.empty.lead` | Je ziet hier de projecten waar jij leider van bent. Dat zijn er nog geen. |

### Aanmaken en bewerken (E3, E5)

| Sleutel | Tekst |
|---|---|
| `project.new.title` | Project aanmaken |
| `project.edit.title` | Project bewerken |
| `project.name` | Naam |
| `project.period` | Periode |
| `project.period.from` | Eerste dag |
| `project.period.to` | Laatste dag |
| `project.period.to.hint` | Met op- en afbouw. |
| `project.period.error` | De laatste dag ligt voor de eerste. |
| `project.location` | Locatie |
| `project.city` | Plaats |
| `project.address` | Adres |
| `project.address.tip` | Met een adres rekent Kosten de kilometers en reisuren uit vanaf het vertrekadres van iedereen. Mensen zien het adres pas als ze op het project staan. |
| `project.parking` | Parkeren |
| `project.parking.hint` | Bijvoorbeeld: P2 aan de Parklaan, bussen achter de laadkade. |
| `project.parking.tip` | Staat in de chat van het project, bij Praktisch. Mensen zien het pas als ze op het project staan. |
| `project.parking.error` | Houd het kort: hoogstens 200 tekens. |
| `project.country` | Werkland |
| `project.country.hint` | Een ander land zet de regels voor het buitenland aan. |
| `project.reference` | Eigen referentie |
| `project.endClient` | Eindklant |
| `project.form.what` | Het project |
| `project.form.where` | Waar |
| `project.form.who` | Wie er leidt |
| `project.stand` | Stand |
| `project.stand.option` | Optie |
| `project.stand.option.tip` | Je opdrachtgever heeft dit project nog niet bevestigd. Je kunt al uitvragen en voorlopig inplannen. |
| `project.stand.provisional` | Voorlopig |
| `project.stand.provisional.tip` | Je opdrachtgever heeft dit project bevestigd. De planning is nog niet bevestigd. |
| `project.stand.firm` | Vast |
| `project.stand.firm.tip` | Je opdrachtgever heeft dit project bevestigd, en de planning is bevestigd. |
| `project.stand.confirm` | Opdrachtgever heeft bevestigd |
| `project.stand.confirm.done` | Het project is bevestigd door je opdrachtgever. |
| `project.stand.confirmed` | Bevestigd door je opdrachtgever |
| `project.stand.tip` | Optie: je opdrachtgever heeft nog niet ja gezegd. Je kunt al uitvragen en voorlopig inplannen; mensen zien dat het een optie is. Zet hem op Bevestigd zodra je opdrachtgever ja zegt. |
| `project.budget` | Begroting voor inhuur |
| `project.budget.tip` | Wat je aan zzp'ers en leveranciers wilt uitgeven, zonder btw. Kosten zet de raming uit je afspraken hiertegen af. Alleen eigenaar en planner zien dit. |
| `project.stand.wait` | Dit project is nog een optie. Heeft je opdrachtgever bevestigd, dan kun je de planning bevestigen. |
| `project.stand.wait.lead` | Dit project is nog een optie. Een eigenaar of planner legt vast dat de opdrachtgever heeft bevestigd. Daarna kun je de planning bevestigen. |
| `project.leads` | Projectleider |
| `project.leads.tip` | Een collega met toegang Projectleider. Hij ziet en doet alleen wat bij zijn eigen projecten hoort. |
| `project.leads.none` | Geen |
| `project.contact` | Contact op locatie |
| `project.contact.name` | Naam |
| `project.contact.tip` | Wie mensen op de dag bellen. Een collega of iemand buiten Kordis. Mensen zien dit pas als ze op het project staan. |
| `project.contact.phone` | Telefoon |
| `project.contact.email` | E-mail |
| `project.contact.phone.error` | Vul een telefoonnummer in, bijvoorbeeld 06 1234 5678. |
| `project.contact.email.error` | Vul een e-mailadres in, zoals naam@bedrijf.nl. |
| `project.new.submit` | Project aanmaken |
| `project.new.from.title` | Begin met een eerder project |
| `project.new.from.body` | De rollen, de dagen met shifts en de documenten komen mee. De datums schuiven mee met de nieuwe periode. |
| `project.new.from.choose` | Kies een project |
| `project.new.done` | Het project is aangemaakt. Loop de rollen en de dagen na in Opzet. |
| `project.edit.done` | Het project is gewijzigd. |
| `project.edit.notify` | De mensen op het project krijgen een bericht over de nieuwe naam, locatie of periode. |
| `project.edit.shorten` | Deze periode kan niet. Er vallen klussen buiten: {names}. Annuleer die eerst en nodig opnieuw uit. |
| `project.edit.country` | Het nieuwe werkland geldt voor rollen die je hierna maakt. Bestaande rollen houden hun eigen werkland. |
| `project.edit.locked` | Vastgelegde dossiers en getekende documenten houden de naam en de locatie van toen. |
| `project.leave` | Je hebt velden ingevuld die nog niet zijn opgeslagen. Wil je weggaan? |
| `project.leave.stay` | Blijven |
| `project.leave.go` | Weggaan |

### Het project (E4)

| Sleutel | Tekst |
|---|---|
| `project.count.none` | Nog niemand ingehuurd |
| `project.hire` | Persoon inhuren |
| `project.menu.edit` | Bewerken |
| `project.menu.archive` | Archiveren |
| `project.menu.unarchive` | Uit het archief halen |
| `project.menu.export` | Exporteer alle dossiers |
| `project.tab.history` | Historie |
| `project.archive.title` | Project archiveren |
| `project.archive.body` | Het project gaat naar het archief. Alles blijft te lezen. |
| `project.archive.blocked` | Archiveren kan niet zolang er een klus loopt of op een antwoord wacht. |
| `project.archive.done` | Het project staat in het archief. |
| `project.menu.delete` | Project verwijderen |
| `project.delete.title` | {name} verwijderen |
| `project.delete.what` | Wat wil je verwijderen? |
| `project.delete.archive` | Archiveren |
| `project.delete.archive.body` | Het project gaat naar het archief. De dossiers en de getekende documenten blijven te lezen. |
| `project.delete.all` | Het project en alles wat eraan hangt |
| `project.delete.confirm` | Verwijderen |
| `project.delete.body` | Ook de dossiers, de chat en de documenten. Dit kan alleen in de pilot, en het kan niet terug. |
| `project.delete.counts.title` | Wat er weggaat |
| `project.delete.count.bookings_one` | {count} klus |
| `project.delete.count.bookings_other` | {count} klussen |
| `project.delete.count.dossiers_one` | {count} dossier |
| `project.delete.count.dossiers_other` | {count} dossiers |
| `project.delete.count.lockedDossiers_one` | waarvan {count} vastgelegd |
| `project.delete.count.lockedDossiers_other` | waarvan {count} vastgelegd |
| `project.delete.count.documents_one` | {count} document |
| `project.delete.count.documents_other` | {count} documenten |
| `project.delete.count.signatures_one` | {count} handtekening |
| `project.delete.count.signatures_other` | {count} handtekeningen |
| `project.delete.count.shifts_one` | {count} shift |
| `project.delete.count.shifts_other` | {count} shifts |
| `project.delete.count.inquiries_one` | {count} uitvraag |
| `project.delete.count.inquiries_other` | {count} uitvragen |
| `project.delete.count.crewRequests_one` | {count} crewaanvraag |
| `project.delete.count.crewRequests_other` | {count} crewaanvragen |
| `project.delete.count.messages_one` | {count} bericht |
| `project.delete.count.messages_other` | {count} berichten |
| `project.delete.count.none` | Alleen het project zelf: er hangt nog niets aan. |
| `project.delete.others` | Ook de zzp'ers en leveranciers op dit project raken hun dossier, hun documenten en hun handtekening kwijt. Er gaat geen mail uit. |
| `project.delete.name.label` | Typ {name} om te bevestigen |
| `project.delete.error.name` | Dit is niet de naam van het project. |
| `project.delete.disabled` | Verwijderen staat uit. |
| `project.delete.done` | {name} is verwijderd. |
| `project.unarchive.done` | Het project is uit het archief gehaald. |
| `project.archived.notice` | Dit project staat in het archief sinds {date}. |
| `project.export.note` | Je krijgt een bundel per vastgelegd dossier. |
| `project.new.empty` | Begin bij de rollen: welke mensen heb je op dit project nodig? |

### Bij het bouwen erbij (2.16)

| Sleutel | Tekst |
|---|---|
| `project.export.empty` | Op dit project is nog geen dossier vastgelegd. |
| `project.export.error.tooLarge` | Alle dossiers samen zijn te groot voor een bestand. Exporteer ze een voor een vanaf het dossier. |
| `project.export.done` | De bundel staat klaar. |

---

### Kosten (E4.7)

De tab Kosten, de kaart Raming voorlopig in Inplannen en het blok Kosten in Projecten (O.54). Alleen eigenaar en planner zien ze.

| Sleutel | Tekst |
|---|---|
| `project.tab.costs` | Kosten |
| `cost.lead` | Wat de mensen op de plekken je kosten, volgens de afspraken die je met ieder van hen hebt. Het telt mee zodra iemand voorlopig op een plek staat. Kordis rekent alleen met jouw afspraken en stelt geen prijs voor. |
| `cost.tile.budget` | Begroting |
| `cost.tile.budget.edit` | Wijzigen |
| `cost.tile.budget.none` | Geen begroting ingevuld |
| `cost.tile.now` | Voorlopig ingepland |
| `cost.tile.now.places` | {filled} van {total} plekken |
| `cost.tile.now.share` | {percent}% van je begroting |
| `cost.tile.full` | Alles gevuld |
| `cost.tile.full.value` | ca. {amount} |
| `cost.tile.full.over` | {amount} boven je begroting |
| `cost.tile.full.under` | {amount} onder je begroting |
| `cost.tile.full.none` | Nog niemand met een prijs |
| `cost.tile.full.tip_one` | Voor de open plek rekent Kordis met het gemiddelde van wie er nu op staat: {amount} per plek. Een schatting, geen afspraak. |
| `cost.tile.full.tip_other` | Voor de {count} open plekken rekent Kordis met het gemiddelde van wie er nu op staat: {amount} per plek. Een schatting, geen afspraak. |
| `cost.tile.full.tip.none` | Kordis rekent voor de open plekken met het gemiddelde van wie er nu op staat. Zolang niemand met een prijs op een plek staat, is er geen schatting. |
| `cost.tile.open` | Nog open |
| `cost.tile.open.value_one` | {count} plek |
| `cost.tile.open.value_other` | {count} plekken |
| `cost.tile.open.go` | Naar Inplannen |
| `cost.people.title` | Per persoon |
| `cost.people.vat` | bedragen zonder btw |
| `cost.people.day` | Dag |
| `cost.people.day.all` | Alle dagen |
| `cost.people.export` | Exporteren |
| `cost.people.label` | Kosten per persoon |
| `cost.col.who` | Wie |
| `cost.col.price` | Prijs |
| `cost.col.price.tip` | Uit de afspraak die je met hem of haar hebt. Bij een crewleverancier de prijs per rol uit je aanvraag. Bij je eigen mensen het interne tarief, dat alleen de eigenaar ziet. |
| `cost.col.hours` | Uren |
| `cost.col.surcharge` | Toeslagen |
| `cost.col.surcharge.tip` | Voor avond, nacht, weekend en feestdag, zoals in de afspraak staat. De avond telt vanaf {evening}, de nacht van {nightFrom} tot {nightUntil}. Vallen er twee op hetzelfde uur, dan telt de hoogste. |
| `cost.col.travel` | Reis |
| `cost.col.travel.tip` | De reiskosten rekent Kordis nog niet uit. Ze tellen hier niet mee. |
| `cost.col.total` | Totaal |
| `cost.kind.booking` | zzp'er |
| `cost.kind.crew` | crew |
| `cost.kind.employee` | medewerker |
| `cost.shifts_one` | {count} shift |
| `cost.shifts_other` | {count} shifts |
| `cost.self` | zelf |
| `cost.via` | via {name} |
| `cost.group` | {name} en hun mensen |
| `cost.group.crew` | crewleverancier |
| `cost.group.chain` | zzp'er met mensen |
| `cost.rate.hour` | {amount} per uur |
| `cost.rate.day` | {amount} per dag |
| `cost.rate.fixed` | {amount} vast |
| `cost.rate.hidden` | intern tarief |
| `cost.rate.none` | geen prijs in de afspraak |
| `cost.rate.source.booking` | uit de afspraak |
| `cost.rate.source.crew` | uit je aanvraag |
| `cost.rate.source.employee` | eigen medewerker |
| `cost.hours` | {hours} uur |
| `cost.surcharge.none` | geen |
| `cost.surcharge.kind.evening` | avond |
| `cost.surcharge.kind.night` | nacht |
| `cost.surcharge.kind.weekend` | weekend |
| `cost.surcharge.kind.holiday` | feestdag |
| `cost.surcharge.pct` | {kind} {percent}% |
| `cost.surcharge.hour` | {kind} {amount} per uur |
| `cost.surcharge.day` | {kind} {amount} per shift |
| `cost.travel.unknown` | reis onbekend |
| `cost.total` | Samen |
| `cost.note.crew` | Bij een crewleverancier betaal je de prijs per rol uit je aanvraag. Wat de leverancier zijn mensen zelf betaalt, zie je niet en telt hier niet mee. |
| `cost.note.none` | Wie geen prijs in de afspraak heeft, telt niet mee in de bedragen. |
| `cost.parts.title` | Waar het op zit |
| `cost.parts.hours` | Uren |
| `cost.parts.surcharges` | Toeslagen |
| `cost.days.title` | Per dag |
| `cost.empty` | Nog niemand op een plek. Zodra je iemand inplant, zie je hier wat het kost. |
| `cost.phone.hours` | {hours} uur · {amount} |
| `cost.phone.surcharge` | {label} · {amount} |
| `cost.phone.noSurcharge` | Geen toeslag |
| `cost.phone.travel` | Reis onbekend |
| `cost.export.file` | kosten-{name}.csv |
| `cost.export.kind` | Soort |
| `cost.export.day` | Dag |
| `cost.export.shifts` | Shifts |
| `cost.export.hoursAmount` | Bedrag uren |
| `cost.card.title` | Raming voorlopig |
| `cost.card.of` | van {amount} |
| `cost.card.full` | Alles gevuld: ca. {amount} |
| `cost.card.go` | Naar Kosten |
| `projects.row.cost.value` | {amount} van {budget} |
| `projects.row.cost.amount` | {amount} |
| `projects.row.cost.full` | raming, alles gevuld ca. {amount} |
| `projects.row.cost.nobudget` | geen begroting ingevuld |

## 3. Rollen

### Rollen, in Opzet (E4.6)

| Sleutel | Tekst |
|---|---|
| `roles.add` | Rol toevoegen |
| `roles.pick.lead` | Kies een of meer rollen die je eerder gebruikte. Een rol komt mee met zijn certificaten, zijn aantal en de antwoorden op de vragen. Die antwoorden loop je daarna na. |
| `roles.pick.lead.first` | Kies een voorbeeld om mee te beginnen, of maak een nieuwe rol. Je bepaalt zelf wat je vraagt. |
| `roles.pick.search` | Zoek een rol |
| `roles.pick.examples` | Voorbeelden van Kordis |
| `roles.pick.none` | Geen rol met die naam. |
| `roles.pick.noCertificates` | geen eisen |
| `roles.pick.answered_one` | {count} vraag beantwoord |
| `roles.pick.answered_other` | {count} vragen beantwoord |
| `roles.pick.new` | Een nieuwe rol maken |
| `roles.pick.submit` | Rollen toevoegen |
| `roles.pick.submit.count_one` | {count} rol toevoegen |
| `roles.pick.submit.count_other` | {count} rollen toevoegen |
| `roles.pick.done_one` | {roles} staat bij Rollen. Zet hem met + Rol op een shift. |
| `roles.pick.done_other` | {roles} staan bij Rollen. Zet ze met + Rol op een shift. |
| `roles.row.questions.done` | {count} van {count} beantwoord |
| `roles.row.questions.open_one` | {count} vraag na te lopen |
| `roles.row.questions.open_other` | {count} vragen na te lopen |
| `roles.row.perShift` | {count} per shift |
| `roles.row.placed` | {slots} in {shifts} |
| `roles.row.unplaced` | nog op geen shift |
| `roles.row.certificates.none` | Geen vereiste certificaten |
| `roles.row.open` | Openen |
| `roles.row.delete` | Verwijderen |
| `roles.empty.title` | Welke rollen heb je nodig? |
| `roles.empty.body` | Een rol is de naam die jullie aan het werk geven, met de certificaten die je ervoor vraagt. Je beantwoordt per rol een keer hoe het werk loopt, en niet per persoon opnieuw. |
| `roles.delete` | Rol verwijderen |
| `roles.delete.title` | Rol {name} verwijderen |
| `roles.delete.body` | De rol verdwijnt van dit project, met de documenten die alleen voor deze rol zijn. |
| `roles.delete.blocked` | Deze rol is niet te verwijderen: er zijn mensen op uitgenodigd. |
| `roles.delete.done` | De rol is verwijderd. |

### De rol (E11)

Een pagina voor een rol op een project en voor een rol in Onze rollen (O.48). Alles gaat in een keer mee met Opslaan.

| Sleutel | Tekst |
|---|---|
| `role.title.new` | Nieuwe rol |
| `role.sub_one` | Rol van {org} · op {count} project |
| `role.sub_other` | Rol van {org} · op {count} projecten |
| `role.sub.newProject` | Een rol voor {project}, en daarna in Onze rollen |
| `role.sub.newProjectOnly` | Een rol voor {project} |
| `role.sub.newSettings` | Een rol van {org} |
| `role.card` | De rol |
| `role.name` | Naam |
| `role.name.placeholder` | Bijvoorbeeld Podiumbouwer |
| `role.name.locked` | Er zijn mensen uitgenodigd. De naam staat in hun uitnodiging en blijft zoals hij is. |
| `role.perShift` | Per shift |
| `role.perShift.tip` | Hoeveel mensen in deze rol een nieuwe shift op dit project vraagt. Per shift stel je het bij in Opzet. |
| `role.certificates` | Certificaten die de rol vraagt |
| `role.certificates.count_one` | {count} certificaat |
| `role.certificates.count_other` | {count} certificaten |
| `role.certificates.none` | Deze rol vraagt geen certificaat. |
| `role.certificates.noneNew` | Nog geen certificaat. Kies hieronder wat de rol vraagt, of laat het leeg. |
| `role.certificates.add` | Toevoegen |
| `role.certificates.more_one` | Nog {count} certificaat |
| `role.certificates.more_other` | Nog {count} certificaten |
| `role.certificates.remove` | {name} weghalen |
| `role.certificates.other` | Anders |
| `role.certificates.otherName` | Naam van het certificaat |
| `role.certificates.legal` | Wat de wet hierover zegt |
| `role.certificates.locked` | Er zijn mensen uitgenodigd. Een certificaat toevoegen kan; wie in de rol staat, krijgt een bericht. Weghalen kan niet meer. |
| `role.questions` | De elf vragen |
| `role.questions.tip` | De antwoorden van de rol komen in het dossier van iedereen in deze rol. Je loopt ze per persoon na bij het afronden; wijkt het af, dan zeg je waarom. |
| `role.questions.progress` | {count} van 11 beantwoord |
| `role.questions.review` | {count} na te lopen |
| `role.questions.none` | Nog geen antwoord |
| `role.questions.toReview` | Na te lopen |
| `role.questions.reviewHint` | Kwam mee van een eerder project. Klopt het hier ook? Kies Klopt, of een ander antwoord. |
| `role.questions.confirm` | Klopt |
| `role.questions.confirmAll` | Alles klopt |
| `role.questions.answer` | Beantwoorden |
| `role.questions.change` | Wijzigen |
| `role.questions.close` | Sluiten |
| `role.questions.note` | Toelichting toevoegen |
| `role.questions.terms` | Deze vraag gaat over de afspraak. Beantwoord hem zoals het bij deze rol meestal gaat. Je bekijkt hem per persoon opnieuw. |
| `role.questions.foot` | Vraag 12 en 13 gaan over de persoon zelf. Die beantwoord je per persoon, bij het afronden van zijn dossier. |
| `role.projects` | Komende projecten |
| `role.projects.places_one` | {count} plek |
| `role.projects.places_other` | {count} plekken |
| `role.projects.shifts_one` | {count} shift |
| `role.projects.shifts_other` | {count} shifts |
| `role.projects.line` | {places} in {shifts} |
| `role.projects.none` | Deze rol staat de komende tijd op geen project. |
| `role.projects.noneNew` | Na opslaan staat de rol op {project}. |
| `role.projects.noneSettings` | Nog op geen project. Op een project zet je hem met Rol toevoegen. |
| `role.note` | Wijzig je een antwoord, dan geldt het voor dossiers die nog niet vastgelegd zijn. Vastgelegde dossiers blijven zoals ze zijn. |
| `role.bar.noName` | Geef de rol een naam |
| `role.bar.review_one` | {count} vraag na te lopen |
| `role.bar.review_other` | {count} vragen na te lopen |
| `role.bar.progress` | {count} van 11 |
| `role.bar.open_one` | nog {count} vraag |
| `role.bar.open_other` | nog {count} vragen |
| `role.bar.ready` | Klaar om op te slaan |
| `role.save` | Rol opslaan |
| `role.save.count` | Opslaan ({count}) |
| `role.saved` | {name} is opgeslagen. Nieuwe dossiers krijgen de antwoorden zoals ze nu staan. |
| `role.created.project` | {name} staat bij Rollen van {project}, en bij je rollen. |
| `role.created.projectOnly` | {name} staat bij Rollen van {project}. |
| `role.created.settings` | {name} staat bij je rollen. |
| `role.nameTaken` | Bij Onze rollen staat al een rol met deze naam. Geef deze rol een andere naam. |
| `role.lockedNow` | Er zijn intussen mensen uitgenodigd. De naam en de certificaten die er stonden, blijven zoals ze zijn. Laad de rol opnieuw. |
| `role.answersChanged` | De nieuwe antwoorden gelden voor wie nog niet is afgerond. {count} dossiers houden de antwoorden van toen. |

De teksten van een vraag zelf (`QuestionCard`) staan in deel 2d, bij het afronden.

### Onze rollen (H8)

| Sleutel | Tekst |
|---|---|
| `ownRoles.title` | Onze rollen |
| `ownRoles.lead` | De rollen die jullie steeds opnieuw gebruiken. Een rol die hier staat, zet je met een klik op een nieuw project. |
| `ownRoles.add` | Rol toevoegen |
| `ownRoles.archived` | De rol is gearchiveerd. |
| `ownRoles.row.answers.none` | Nog geen antwoorden |
| `ownRoles.row.used_one` | Gebruikt op {count} project |
| `ownRoles.row.used_other` | Gebruikt op {count} projecten |
| `ownRoles.row.answers` | Met antwoorden als voorstel |
| `ownRoles.edit.note_one` | De wijziging geldt voor projecten waar de rol hierna op komt. Op {count} project blijft de oude versie staan. |
| `ownRoles.edit.note_other` | De wijziging geldt voor projecten waar de rol hierna op komt. Op {count} projecten blijft de oude versie staan. |
| `ownRoles.edit.noteNone` | De wijziging geldt voor projecten waar de rol hierna op komt. |
| `ownRoles.archive` | Archiveren |
| `ownRoles.archive.body` | De rol is niet meer te kiezen. Projecten waar hij op staat, houden hem. |
| `ownRoles.examples.title` | Voorbeeldrollen |
| `ownRoles.examples.lead` | Een begin, geen voorschrift. Neem er een over en pas hem aan. Jullie bepalen zelf wat je voor een rol vraagt. |
| `ownRoles.examples.adopt` | Overnemen |
| `ownRoles.examples.adopted` | {name} staat bij jullie rollen. De naam en de eisen zijn nu van jullie. |
| `ownRoles.types.title` | Soorten certificaten |
| `ownRoles.types.missing` | Mis je een soort? Kies bij een rol Anders en geef hem een naam. Komt hij vaker voor, dan voegen wij hem toe. |
| `ownRoles.empty` | Jullie hebben nog geen eigen rollen. Neem een voorbeeld over, of maak je eigen. |
| `ownRoles.readonly` | Je kunt deze rollen kiezen op je projecten. Wijzigen doet de eigenaar of een planner. |

---

## 4. Netwerk en kennismaken

### Het netwerk van het bedrijf (E10)

| Sleutel | Tekst |
|---|---|
| `network.title` | Netwerk |
| `network.invite` | Iemand uitnodigen |
| `network.search` | Zoek op naam |
| `network.filter.group` | Groep |
| `network.filter.certificate` | Certificaat |
| `network.filter.period` | Beschikbaar in |
| `network.filter.earlier` | Eerder |
| `network.row.agreements` | {count} afspraken |
| `network.row.shares` | Deelt zijn paspoort |
| `network.row.noShare` | Deelt zijn paspoort niet |
| `network.row.lastJob` | Laatste klus: {date} |
| `network.row.noJob` | Nog geen klus |
| `network.row.available` | Kan gevraagd worden |
| `network.row.unavailable` | Niet beschikbaar |
| `network.available.note` | Beschikbaar betekent dat je iemand kunt vragen. Het betekent niet dat hij ja zegt. Wie niets heeft ingevuld, telt als beschikbaar. |
| `network.certificate.note` | Je ziet alleen wie zijn paspoort met jullie deelt. {count} mensen delen niet en staan er daarom niet bij. |
| `network.group.add` | Groep maken |
| `network.group.name` | Naam van de groep |
| `network.group.note` | Een groep is voor jullie zelf. De persoon ziet niet in welke groep hij staat. |
| `network.pending.title` | Open uitnodigingen |
| `network.pending.sent` | Verstuurd aan {name} op {date} |
| `network.pending.received` | {name} wil kennismaken |
| `network.empty.title` | Hier staan de mensen waar je mee werkt |
| `network.empty.body` | Iemand komt in je netwerk door kennis te maken, of doordat hij een klus van je accepteert. Kordis is geen marktplaats: je vindt hier alleen wie je zelf kent. |
| `network.invite.title` | Iemand uitnodigen |
| `network.invite.name` | Naam |
| `network.invite.email` | E-mailadres |
| `network.invite.withTerms` | De afspraak meesturen zoals jullie hem hebben besproken |
| `network.invite.submit` | Uitnodiging versturen |
| `network.invite.sent` | De uitnodiging is verstuurd naar {email}. |
| `network.invite.exists` | {email} staat al in je netwerk. |
| `network.invite.self` | Dit is je eigen e-mailadres. |
| `network.filter.all` | Iedereen |
| `network.filter.anyCertificate` | Alle certificaten |
| `network.row.expiring` | Een certificaat verloopt binnenkort |
| `network.row.ended` | Beeindigd op {date} |
| `network.pending.accept` | Accepteren |
| `network.pending.decline` | Dit is niet voor ons |
| `network.pending.accepted` | {name} staat nu in je netwerk. |
| `network.pending.declined` | De uitnodiging is vervallen. |
| `network.group.saved` | De groep {name} is gemaakt. |
| `network.group.exists` | Er is al een groep met deze naam. |
| `network.lead.note` | Je ziet de mensen op je eigen projecten. |
| `network.col.name` | Naam |
| `network.col.passport` | Paspoort |
| `network.col.agreement` | Afspraak |
| `network.col.lastJob` | Laatste klus |
| `network.col.groups` | Groepen |
| `network.col.available` | Beschikbaar |

### Een persoon in het netwerk (E12)

| Sleutel | Tekst |
|---|---|
| `person.since` | In je netwerk sinds {date} |
| `person.hire` | Inhuren |
| `person.agreements.title` | Vaste afspraken |
| `person.agreements.add` | Afspraak invullen |
| `person.agreements.addAnother` | Nog een afspraak |
| `person.agreements.empty.title` | Nog geen vaste afspraak |
| `person.agreements.empty.body` | Vul in wat jullie hebben besproken, of wacht op de voorwaarden van {name}. Daarna tekenen jullie het een keer. |
| `person.passport.title` | Paspoort |
| `person.passport.notShared` | {name} deelt zijn paspoort niet met jullie. Je ziet zijn certificaten bij een klus die hij accepteert. |
| `person.availability.title` | Beschikbaarheid |
| `person.jobs.title` | Klussen bij jullie |
| `person.jobs.empty` | Nog geen klussen. |
| `person.groups.title` | Groepen |
| `person.pending.body` | {name} heeft de uitnodiging nog niet geaccepteerd. |
| `person.pending.remind` | Herinner |
| `person.pending.revoke` | Uitnodiging intrekken |
| `person.end` | De relatie beeindigen |
| `person.end.title` | De relatie met {name} beeindigen |
| `person.end.body` | Je kunt {name} niet meer inhuren of uitvragen, en je ziet zijn paspoort niet meer. Klussen en dossiers blijven te lezen. |
| `person.end.done` | De relatie met {name} is beeindigd. |
| `person.ended.notice` | Deze relatie is beeindigd door {name} op {date}. |
| `person.passport.certificates` | Certificaten |
| `person.passport.certificates.none` | Nog geen certificaten. |
| `person.passport.insurances` | Verzekeringen |
| `person.passport.insurances.none` | Nog geen verzekeringen. |
| `person.passport.intake.valid` | De intake is geldig. |
| `person.passport.intake.missing` | Er is geen geldige intake. |
| `person.groups.edit` | Groepen kiezen |
| `person.groups.saved` | De groepen zijn bijgewerkt. |
| `person.groups.member` | Staat in |
| `person.groups.member.none` | Geen groep |
| `person.contact.title` | Contact |
| `person.contact.email` | E-mail |
| `person.contact.phone` | Telefoon |
| `person.passport.intake` | Intake |
| `person.pending.reminded` | De uitnodiging is opnieuw verstuurd naar {email}. |
| `person.pending.revoked` | De uitnodiging is ingetrokken. |

### Opdrachtgevers van de zzp'er (F9)

| Sleutel | Tekst |
|---|---|
| `clients.title` | Opdrachtgevers |
| `clients.invite` | Opdrachtgever uitnodigen |
| `clients.row.since` | Sinds {date} |
| `clients.row.jobs` | {count} klussen |
| `clients.earlier` | Eerder |
| `clients.empty.title` | Nog geen opdrachtgevers |
| `clients.empty.body` | Stuur je voorwaarden naar een opdrachtgever, of wacht tot een opdrachtgever jou uitnodigt. Daarna staan jullie in elkaars netwerk. |
| `clients.agreements.empty` | Stel een afspraak voor: kies een set uit Mijn voorwaarden, of vul zelf in wat jullie hebben besproken. |
| `clients.invite.title` | Opdrachtgever uitnodigen |
| `clients.invite.email` | E-mailadres van het bedrijf |
| `clients.invite.terms` | Welke voorwaarden stuur je mee? |
| `clients.invite.noTerms` | Geen voorwaarden meesturen |
| `clients.invite.pilot` | Tijdens de pilot kun je alleen een bedrijf uitnodigen dat al met Kordis werkt. |
| `clients.invite.submit` | Uitnodiging versturen |
| `client.contact` | Contactpersoon: {name} |
| `client.offer` | Mijn voorwaarden aanbieden |
| `client.propose` | Een nieuwe afspraak voorstellen |
| `client.sharing.title` | Mijn paspoort delen met {orgName} |
| `client.jobs.title` | Klussen bij {orgName} |
| `client.end` | De relatie beeindigen |
| `client.end.title` | De relatie met {orgName} beeindigen |
| `client.end.body` | {orgName} kan je niet meer uitvragen of uitnodigen en ziet je paspoort niet meer. Wat is vastgelegd, blijft voor jullie allebei te lezen. |
| `clients.invite.sent` | De uitnodiging is verstuurd naar {email}. |
| `clients.invite.noCompany` | Bij dit e-mailadres hoort nog geen bedrijf dat met Kordis werkt. |
| `clients.invite.exists` | Jullie staan al in elkaars netwerk. |
| `clients.invite.self` | Dit is je eigen e-mailadres. |
| `clients.pending.title` | Open uitnodigingen |
| `clients.pending.sent` | Verstuurd aan {email} op {date} |
| `clients.pending.received` | {name} wil kennismaken |
| `clients.pending.accept` | Accepteren |
| `clients.pending.decline` | Dit is niet voor mij |
| `clients.pending.accepted` | {name} staat nu in je netwerk. |
| `clients.pending.revoke` | Uitnodiging intrekken |
| `clients.pending.revoked` | De uitnodiging is ingetrokken. |
| `clients.row.shares` | Je deelt je paspoort |
| `clients.row.noShare` | Je deelt je paspoort niet |
| `client.since` | In je netwerk sinds {date} |
| `client.sharing.on` | {orgName} ziet je certificaten, je verzekeringen en of je intake geldig is. |
| `client.sharing.off` | {orgName} ziet je paspoort niet. Bij een klus die je accepteert, ziet {orgName} je certificaten wel. |
| `client.sharing.saved` | Opgeslagen. |
| `client.jobs.empty` | Nog geen klussen. |
| `client.end.done` | De relatie met {orgName} is beeindigd. |
| `client.ended.notice` | Deze relatie is beeindigd door {name} op {date}. |

### Kennismaken via een link (D5)

| Sleutel | Tekst |
|---|---|
| `intro.worker.title` | {orgName} wil met je kennismaken in Kordis |
| `intro.worker.by` | {name} stuurde je deze uitnodiging. |
| `intro.worker.means` | Na het accepteren staan jullie in elkaars netwerk. {orgName} kan je uitvragen en klussen sturen. |
| `intro.worker.sees` | {orgName} ziet je naam en je onderneming. Je paspoort alleen als je het zelf deelt. |
| `intro.worker.terms` | De afspraak zoals jullie hem hebben besproken |
| `intro.company.title` | {name} stuurt je zijn voorwaarden |
| `intro.company.means` | Dit is zijn aanbod en nog geen afspraak. Na het accepteren staan jullie in elkaars netwerk en kun je erop reageren. |
| `intro.company.what` | Kordis legt vast wat opdrachtgevers en zzp'ers met elkaar afspreken. |
| `intro.accept` | Accepteren |
| `intro.decline.worker` | Niet nu |
| `intro.decline.company` | Dit is niet voor ons |
| `intro.declined` | De uitnodiging is vervallen. De afzender krijgt een bericht. |
| `intro.company.titlePlain` | {name} wil met jullie kennismaken in Kordis |
| `intro.company.meansPlain` | Na het accepteren staan jullie in elkaars netwerk. Jullie kunnen {name} dan uitvragen en klussen sturen. |
| `intro.company.by` | {name} van {orgName} stuurde deze uitnodiging. |
| `intro.chooseOrg` | Voor welk bedrijf accepteer je? |
| `intro.signIn` | Log in om te accepteren |
| `intro.register` | Account maken als zzp'er |
| `intro.register.note` | Maak een account voor je onderneming. Daarmee neem je deze uitnodiging meteen aan. |
| `intro.noWorker.title` | Hiervoor heb je een account als zzp'er nodig |
| `intro.noWorker.body` | Deze uitnodiging is voor een zzp'er. Maak een account voor je onderneming en open de link daarna opnieuw. |
| `intro.noCompany` | Alleen een eigenaar of planner van een bedrijf in Kordis kan deze uitnodiging accepteren. |
| `intro.connected` | Jullie staan al in elkaars netwerk. |
| `intro.toRelation` | Naar de relatie |
| `intro.usedWhat` | de kennismaking geaccepteerd |
| `intro.worker.termsNote` | Accepteren maakt {orgName} een opdrachtgever. Hun voorwaarden worden pas een vaste afspraak als jullie allebei tekenen. |
| `intro.summary.worker` | Kennismaken met {orgName} |
| `intro.summary.company` | Kennismaken met {name} |

---

## 5. De vaste afspraak en voorstellen (`agreement`)

Deze teksten staan aan beide kanten: op E12 en op F9.

| Sleutel | Tekst |
|---|---|
| `agreement.name` | Naam van de afspraak |
| `agreement.name.hint` | Bijvoorbeeld het soort werk waarvoor hij geldt. |
| `agreement.effectiveFrom` | Gaat in op |
| `agreement.form.company` | Vul in wat jullie hebben besproken. Dit is geen aanbod van jullie aan {name}: het is wat jullie samen hebben afgesproken. {name} bevestigt het of past het aan. |
| `agreement.propose` | Voorstel versturen |
| `agreement.proposed` | Je voorstel is verstuurd naar {name}. |
| `agreement.ball.you` | Het ligt bij jou sinds {date}. |
| `agreement.ball.other` | Het ligt bij {name} sinds {date}. |
| `agreement.proposal.title` | Voorstel van {name} |
| `agreement.proposal.accept` | Akkoord |
| `agreement.proposal.counter` | Iets anders voorstellen |
| `agreement.proposal.decline` | Afwijzen |
| `agreement.proposal.accepted` | Jullie hebben hetzelfde staan. De afspraak kan worden getekend. |
| `agreement.proposal.declined` | Het voorstel is afgewezen. {name} krijgt een bericht. |
| `agreement.sign.prepare` | Klaarzetten om te tekenen |
| `agreement.sign.prepared` | De afspraak staat klaar. Jullie krijgen allebei een verzoek om te tekenen. |
| `agreement.sign.waitCompany` | {orgName} zet de afspraak klaar om te tekenen. |
| `agreement.sign.who` | Getekend door {signed}. Wacht op {waiting}. |
| `agreement.sign.self` | Tekenen |
| `agreement.signed` | Getekend op {date} door jullie allebei. |
| `agreement.signed.note` | Een getekende afspraak verandert niet. Wil je iets anders, maak dan een nieuwe afspraak met een datum van ingang. |
| `agreement.replace` | Vervangen door een nieuwe afspraak |
| `agreement.replace.note` | De oude afspraak eindigt op de dag dat de nieuwe ingaat. Hij blijft staan bij de klussen die eronder vielen. |
| `agreement.end` | Afspraak beeindigen |
| `agreement.end.title` | Afspraak {name} beeindigen |
| `agreement.end.body` | De afspraak geldt niet meer voor nieuwe klussen. Lopende klussen houden hun afspraak. |
| `agreement.end.done` | De afspraak is beeindigd. |
| `agreement.replaces` | Vervangt {name} |
| `agreement.roles` | Voor welke rollen |
| `agreement.roles.hint` | Kies je niets, dan geldt de afspraak voor alle rollen. Voor een andere rol geeft de zzp'er zijn voorwaarden zoals zonder afspraak. |
| `agreement.roles.all` | Voor alle rollen |
| `agreement.roles.some` | Voor {roles} |
| `agreement.note` | Toelichting voor {name} |
| `agreement.counter.title` | Iets anders voorstellen aan {name} |
| `agreement.offer.title` | Welke voorwaarden bied je {orgName} aan? |
| `agreement.offer.how` | Hoe stel je de afspraak voor? |
| `agreement.offer.set` | Een set uit Mijn voorwaarden |
| `agreement.offer.own` | Zelf invullen |
| `agreement.form.worker` | Vul in wat je met {name} hebt besproken. {name} ziet het als jouw voorstel en bevestigt het of past het aan. |
| `agreement.effectiveFrom.error` | Kies vandaag of een dag daarna. |
| `agreement.name.error` | Geef de afspraak een naam. |
| `agreement.turn` | Het voorstel is intussen veranderd. Bekijk het opnieuw. |
| `agreement.declined.on` | Afgewezen op {date} |
| `agreement.ended.on` | Beeindigd op {date} |
| `agreement.decline.title` | Het voorstel van {name} afwijzen? |
| `agreement.decline.body` | Het voorstel stopt hier. Willen jullie later toch iets afspreken, dan begin je een nieuwe afspraak. |

---

## 6. Persoon inhuren (E6)

| Sleutel | Tekst |
|---|---|
| `hire.title` | Persoon inhuren |
| `hire.who.title` | Wie |
| `hire.who.search` | Zoek in je netwerk, of vul een e-mailadres in |
| `hire.who.searchNote` | Je zoekt alleen in je eigen netwerk. Wie er niet in staat, nodig je uit op zijn e-mailadres. |
| `hire.who.new` | {email} uitnodigen |
| `hire.who.noAccount` | {email} staat nog niet in je netwerk. Na het accepteren van de klus wel. |
| `hire.who.ended` | De relatie met {name} is beeindigd. Deze uitnodiging is een nieuwe kennismaking. |
| `hire.who.already` | {name} staat in deze periode al op dit project. Een rol erbij is dezelfde klus met meer rollen, geen tweede klus. |
| `hire.who.intake.valid` | Intake geldig tot {date} |
| `hire.who.intake.missing` | Nog geen geldige intake |
| `hire.role.title` | De rol |
| `hire.role.choose` | Kies een of meer rollen |
| `hire.role.new.hint` | Een naam is genoeg. De eisen en de vragen kunnen daarna. |
| `hire.role.days` | Andere dagen dan de rol |
| `hire.role.certificates` | Wat jullie voor deze rollen vragen |
| `hire.role.certificates.unknown` | Wat {name} heeft, zie je nadat hij accepteert. |
| `hire.terms.title` | De afspraken |
| `hire.terms.standing` | Jullie vaste afspraak {name} |
| `hire.terms.choose` | Welke afspraak geldt voor deze klus? |
| `hire.terms.deviate` | Voor deze klus iets anders afspreken |
| `hire.terms.deviate.note` | Toelichting |
| `hire.terms.deviate.hint` | Wat er voor deze klus anders is, en waarom. |
| `hire.terms.spoken` | Vul in wat jullie hebben afgesproken, bijvoorbeeld aan de telefoon. {name} bevestigt het of stelt iets anders voor. |
| `hire.terms.spoken.someone` | Vul in wat jullie hebben afgesproken, bijvoorbeeld aan de telefoon. Wie je uitnodigt, bevestigt het of stelt iets anders voor. |
| `hire.send.title` | Uitnodiging |
| `hire.send.message` | Bericht aan {name} |
| `hire.send.deadline` | Reageren kan tot |
| `hire.send.deadline.error` | Kies een dag voor de klus begint. |
| `hire.send.summary` | Samenvatting |
| `hire.send.draft` | Als concept bewaren |
| `hire.send.submit` | Uitnodiging versturen |
| `hire.send.note` | Na het versturen ligt de klus vast. Wil je daarna iets anders, dan annuleer je en nodig je opnieuw uit. |
| `hire.send.missing` | {name} mist een vereist certificaat. Versturen kan. Hij ziet het ook. |
| `hire.send.done` | De uitnodiging is verstuurd naar {name}. |
| `hire.send.failed` | Het versturen is niet gelukt. De klus staat als concept, alles is bewaard. |
| `hire.draft.saved` | De klus is bewaard als concept. |
| `hire.fast.submit` | Afronden en versturen |
| `hire.fast.why` | Waarom kan de snelle route niet? |
| `hire.fast.blocker.noAgreement` | Er is geen getekende vaste afspraak. |
| `hire.fast.blocker.noSharing` | {name} deelt zijn paspoort niet. |
| `hire.fast.blocker.intake` | De intake van {name} is verlopen of ontbreekt. |
| `hire.fast.blocker.certificate` | Een vereist certificaat ontbreekt of is verlopen. |
| `hire.fast.blocker.gap` | De laatste klus bij jullie is meer dan {months} maanden geleden. |

### Bij het bouwen erbij (2.6)

| Sleutel | Tekst |
|---|---|
| `hire.who.name` | Naam, als je die weet |
| `hire.who.change` | Iemand anders kiezen |
| `hire.who.none` | Niemand in je netwerk met deze naam. Vul een e-mailadres in om iemand uit te nodigen. |
| `hire.who.error` | Kies iemand uit je netwerk, of vul een geldig e-mailadres in. |
| `hire.who.shares` | Deelt zijn paspoort |
| `hire.role.none` | Dit project heeft nog geen rollen. Maak hieronder een rol, een naam is genoeg. |
| `hire.role.new.name` | Naam van de rol |
| `hire.role.new.add` | Rol toevoegen |
| `hire.role.error` | Kies een of meer rollen met hetzelfde werkland. |
| `hire.role.has` | {name} heeft dit |
| `hire.role.misses` | Ontbreekt of verloopt voor de klus |
| `hire.days.from` | Eerste dag |
| `hire.days.to` | Laatste dag |
| `hire.days.error` | Kies dagen binnen het project. De laatste dag ligt niet voor de eerste. |
| `hire.terms.deviate.error` | Schrijf erbij wat er voor deze klus anders is. |
| `hire.terms.error` | Vul de prijs in, per uur, per dag of voor de hele klus. |
| `hire.terms.hidden` | De afspraken van deze vaste afspraak zie je op de klus, nadat je hem hebt bewaard. |
| `hire.summary.who` | Wie |
| `hire.summary.roles` | Rol |
| `hire.summary.days` | Dagen |
| `hire.summary.terms` | Afspraken |
| `hire.summary.deadline` | Reageren kan tot |
| `hire.summary.empty` | Nog niet gekozen |
| `hire.summary.ownTerms` | Wat jullie hebben besproken |
| `hire.send.doneNoMail` | De klus is verstuurd, maar de mail aan {name} ging niet weg. Laat {name} zelf weten dat de uitnodiging klaarstaat. |
| `hire.quick.title` | {name} inhuren |
| `hire.quick.project` | Op welk project? |
| `hire.quick.none` | Je hebt geen lopend project. |
| `hire.quick.new` | Een nieuw project |
| `hire.quick.new.hint` | Kordis maakt een project met de naam {project}. Je kunt het daarna een andere naam geven. |
| `hire.quick.defaultName` | Klus {name} |
| `hire.quick.submit` | Verder |
| `hire.fast.blocker.manual` | Een eis staat onder Anders. Die kijk je zelf na. |

### In een keten

| Sleutel | Tekst |
|---|---|
| `hire.chain.title` | Je neemt iemand mee op je klus bij {orgName} |
| `hire.chain.body` | Jij bent de opdrachtgever van {name}. Jij maakt het dossier. {orgName} ziet dat {name} er is, in welke rol en op welke dagen, en of er een vereist certificaat ontbreekt. Wat je {name} betaalt, ziet {orgName} niet. |
| `hire.chain.q1` | Wie sluit de overeenkomst met {name}? |
| `hire.chain.q2` | Onder wiens leiding en toezicht werkt {name} op de klus? |
| `hire.chain.notice.title` | Dit lijkt op het ter beschikking stellen van arbeid |
| `hire.chain.notice.body` | Daar gelden eigen regels voor. Kordis houdt je niet tegen. Hieronder staan de andere wegen. |
| `hire.chain.someone` | deze persoon |
| `hire.chain.back` | Terug naar je klus |
| `hire.chain.q1.self` | Ik. Ik neem het werk aan en huur {name} zelf in. |
| `hire.chain.q1.direct` | {orgName}. Zij sluiten de overeenkomst rechtstreeks met {name}, ik breng alleen aan. |
| `hire.chain.direct.title` | Dan nodigt {orgName} {name} zelf uit |
| `hire.chain.direct.body` | Dan is er een dossier tussen {orgName} en {name}. Kordis maakt hier dus geen klus onder de jouwe. |
| `hire.chain.q2.own` | Onder die van mij: ik stuur aan, ik ben verantwoordelijk voor het resultaat |
| `hire.chain.q2.client` | Onder die van {orgName}: zij sturen {name} aan zoals hun eigen mensen |
| `hire.chain.q2.varies` | Dat verschilt per dag of per onderdeel |
| `hire.chain.check.morning` | Wie zegt deze persoon 's ochtends wat hij gaat doen? |
| `hire.chain.check.report` | Bij wie meldt hij zich als iets niet lukt? |
| `hire.chain.check.me` | Ik |
| `hire.chain.check.client` | {orgName} |
| `hire.chain.shifts.title` | Op welke shifts komt {name}? |
| `hire.chain.shifts.body` | Je ziet je eigen shifts op dit project. {name} komt in jouw rol op die shift. |
| `hire.chain.shifts.error` | Kies minstens een shift |
| `hire.chain.role.body` | Dit is je eigen rol op de klus. Je beantwoordt de vragen een keer. Ze gelden voor wie je in deze rol meeneemt. Daarna rond je het dossier af. |
| `hire.chain.role.toDossier` | Naar het dossier |
| `hire.chain.notice.text` | Wie arbeidskrachten ter beschikking stelt om onder leiding en toezicht van een ander te werken, heeft daarvoor vanaf 1 januari 2028 een toelating nodig. In 2027 vraag je die aan. |
| `hire.chain.notice.none` | Bij jouw onderneming staat geen toelating of aanvraag vastgelegd. |
| `hire.chain.notice.status` | Bij jouw onderneming staat vastgelegd: {status}. |
| `hire.chain.lending.registered` | geregistreerd volgens de oude regeling |
| `hire.chain.lending.applied` | toelating aangevraagd |
| `hire.chain.lending.admitted` | toegelaten |
| `hire.chain.lending.exempt` | ontheven |
| `hire.chain.ways` | Andere wegen |
| `hire.chain.way.1` | Leg de toelating of ontheffing vast, als je die hebt. |
| `hire.chain.way.2` | Laat {orgName} {name} rechtstreeks inhuren. |
| `hire.chain.way.3` | Richt het werk zo in dat jij echt de leiding hebt. |
| `hire.chain.source` | Ondernemersplein, Nieuwe regels voor bedrijven die personeel in- of uitlenen (Wtta) |
| `hire.chain.error` | Beantwoord eerst wie de overeenkomst sluit en onder wiens leiding er gewerkt wordt. |

De twee vragen en de melding in een keten komen letterlijk uit DOSSIER hoofdstuk 7. Wat hier staat, is de vorm. Bij stap 2.15 is `hire.chain.q2` gelijkgetrokken met DOSSIER 7.3: de vraag was een ja of nee, DOSSIER geeft drie antwoorden. De antwoorden, de controlevragen en de melding (`hire.chain.notice.text`) staan er letterlijk.

---

## 7. Na te lopen

1. **De woorden voor de zzp'er bij een stand** (`status.step.worker`) zijn ons voorstel. De paginadocumenten geven alleen de woorden voor het bedrijf.
2. **De keten** (`hire.chain`) moet letterlijk kloppen met DOSSIER hoofdstuk 7 en gaat langs de jurist.
3. **Wat de wet zegt bij een soort certificaat** is leeg tot wij de regel bij de bron hebben gelezen. De sleutel toont dan niets.
4. **Het aantal maanden van de snelle route** komt uit de instelling in de database, niet uit de tekst.

*Volgend deel: de klus, afronden, het dossier, tekenen en de uitvraag.*
