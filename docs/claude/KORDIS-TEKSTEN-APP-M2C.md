# KORDIS-TEKSTEN, deel 2e: de app, fase M2, het slot

**Versie:** 1.0 (concept) | **Datum:** 19-12-2026 | **Status:** ter beoordeling

De teksten voor de overige tabs van het project (Documenten E4.2, Buitenland E4.3, Historie E4.4, Keten E4.5), het Startpunt (E1), het overzicht van dossiers (E7) en Gegevens en privacy (H7). Dit zijn de stappen 2.13 en 2.15 tot en met 2.18 van het BOUWPLAN.

De regels uit de eerdere delen gelden. Daarbij voor dit deel:

1. **Te laat is een feit over een datum.** Geen woord over gevolgen of boetes.
2. **Zelf nagaan is een gewone stand**, geen fout en geen vrijstelling.
3. **In een keten staat Verschil, niet marge.**
4. **Het Startpunt zegt wat er moet, nooit wat eruit kwam.**

---

## 1. Documenten, in Dossiers (E4.2)

| Sleutel | Tekst |
|---|---|
| `projectDocs.add` | Document toevoegen |
| `projectDocs.card.title` | Documenten |
| `projectDocs.card.tip` | Een zzp'er krijgt deze documenten als hij de klus accepteert: allemaal, of alleen die van zijn rol. Je eigen medewerkers en de mensen van een leverancier krijgen ze nog niet via Kordis. Wie er tekende, zie je in Dossiers. |
| `projectDocs.card.sign` | tekenen · {signed} van {total} getekend |
| `projectDocs.card.read` | lezen |
| `projectDocs.card.pdf` | PDF |
| `projectDocs.row.count` | {signed} van {total} getekend |
| `projectDocs.row.info` | Ter informatie |
| `projectDocs.person.waiting` | Wacht |
| `projectDocs.person.signed` | Getekend op {date} |
| `projectDocs.person.declined` | Tekent niet: {reason} |
| `projectDocs.remind` | Herinner |
| `projectDocs.remindAll` | Herinner iedereen die nog niet tekende |
| `projectDocs.empty.body` | Voeg documenten toe die een zzp'er op dit project moet lezen of tekenen, zoals een huisreglement. |
| `projectDocs.form.title` | Document toevoegen |
| `projectDocs.form.name` | Naam |
| `projectDocs.form.file` | Het document, als pdf |
| `projectDocs.form.mode.info` | Alleen lezen |
| `projectDocs.form.mode.sign` | Laten tekenen |
| `projectDocs.form.lead` | Elke zzp'er voor wie je hem klaarzet, krijgt hem bij zijn klus zodra hij accepteert. |
| `projectDocs.form.mode` | Wat iemand ermee doet |
| `projectDocs.form.mode.info.body` | Hij staat bij de klus om te openen. |
| `projectDocs.form.mode.sign.body` | Iedereen voor wie hij is, tekent hem in Kordis. |
| `projectDocs.form.who` | Voor wie |
| `projectDocs.form.who.all` | Iedereen op het project |
| `projectDocs.form.who.role` | Alleen {role} |
| `projectDocs.row.role` | alleen {role} |
| `projectDocs.form.note` | Dit is voor regels die op het terrein gelden, voor iedereen of voor een rol. Een document dat een zzp'er voorschrijft hoe hij zijn werk doet, zegt iets over gezag en hoort hier niet. |
| `projectDocs.form.later` | Wie er later bij komt, krijgt hem ook. |
| `projectDocs.form.submit` | Document toevoegen |
| `projectDocs.added` | Het document is toegevoegd. {count} mensen hebben een verzoek om te tekenen gekregen. |
| `projectDocs.newVersion` | Een nieuwe versie is een nieuw document. Trek dit document in en voeg de nieuwe toe. Wie de oude tekende, tekent de nieuwe opnieuw. |
| `projectDocs.withdraw` | Intrekken |
| `projectDocs.withdraw.title` | Document {name} intrekken |
| `projectDocs.withdraw.body` | De open verzoeken vervallen. Wat al is getekend, blijft staan als getekend. |
| `projectDocs.withdrawn` | Het document is ingetrokken. |

---

## 2. Buitenland, in Dossiers (E4.3)

### Standen van een item (`status.foreign`)

| Sleutel | Woord |
|---|---|
| `status.foreign.not_required` | Niet nodig |
| `status.foreign.to_submit` | Indienen voor {date} |
| `status.foreign.submitted` | Ingediend |
| `status.foreign.overdue` | Termijn verstreken op {date} |
| `status.foreign.self_check` | Zelf nagaan |

### Het onderdeel

| Sleutel | Tekst |
|---|---|
| `abroad.checked` | De regels voor {country} zijn voor het laatst nagekeken op {date}. |
| `abroad.rules.title` | Wat er voor {country} geldt |
| `abroad.rule.who.worker` | Regelt de zzp'er |
| `abroad.rule.who.company` | Regelen jullie |
| `abroad.rule.before` | Uiterlijk {days} dagen voor de klus begint |
| `abroad.rule.selfCheck` | Dit hangt te veel van de situatie af om het hier zeker te zeggen. Ga het zelf na bij {authority}. |
| `abroad.questions.title` | Nog een paar vragen |
| `abroad.questions.lead` | Sommige regels hangen af van iets wat Kordis niet weet. Beantwoord deze vragen een keer. |
| `abroad.people.title` | Per persoon |
| `abroad.people.pending` | {name} heeft nog niet geaccepteerd. Dit geldt straks. |
| `abroad.people.proof` | Bewijs bekijken |
| `abroad.own.title` | Wat jullie zelf regelen |
| `abroad.own.done` | Geregeld op {date} |
| `abroad.own.markDone` | Is geregeld |
| `abroad.own.file` | Bewijs toevoegen |
| `abroad.note` | Kordis dient niets in. De aanvraag van een A1 en een melding bij een buitenlands loket doen jullie of de zzp'er zelf. Kordis houdt bij of het is gebeurd. |
| `abroad.unknown.title` | Voor {country} heeft Kordis geen regels |
| `abroad.unknown.body` | Wat bijna altijd geldt: een A1-verklaring voor wie over de grens werkt. Ga verder zelf na wat het land vraagt. |
| `abroad.changed` | De regels voor {country} zijn gewijzigd nadat deze klus is gemaakt: {what} |

De regels zelf, met hun bron, staan in de database en komen uit DOSSIER hoofdstuk 9.

### Bij het bouwen erbij (2.13)

| Sleutel | Tekst |
|---|---|
| `projectDocs.row.withdrawn` | Ingetrokken op {date} |
| `projectDocs.person.expired` | Verlopen |
| `projectDocs.open` | Bekijken |
| `projectDocs.signers.none` | Nog niemand heeft de klus geaccepteerd. Wie accepteert, krijgt het verzoek. |
| `projectDocs.form.error.name` | Geef het document een naam. |
| `projectDocs.form.error.file` | Kies een pdf. |
| `projectDocs.form.formats` | Pdf, tot 10 MB |
| `projectDocs.addedInfo` | Het document is toegevoegd. |
| `projectDocs.reminded` | De herinnering is verstuurd. |
| `projectDocs.remindRecent` | Je hebt vandaag al een herinnering gestuurd. Morgen kan het weer. |
| `projectDocs.remindedAll` | {count} herinneringen verstuurd. |
| `abroad.rule.portal` | Naar het loket |
| `abroad.rule.notItem` | Om te weten, niets in te dienen |
| `abroad.question.answered` | Je antwoord is opgeslagen. |
| `abroad.people.none` | Voor {name} is hier niets in te dienen. |
| `abroad.people.remind` | Herinner |
| `abroad.people.reminded` | De herinnering is verstuurd. |
| `abroad.people.remindRecent` | Je hebt vandaag al een herinnering gestuurd. Morgen kan het weer. |
| `abroad.people.reference` | Kenmerk: {reference} |
| `abroad.own.saved` | Opgeslagen als geregeld. |
| `abroad.people.worker.title` | Wat {name} regelt |
| `abroad.people.toDo_one` | {count} nog te regelen |
| `abroad.people.toDo_other` | {count} nog te regelen |

`abroad.people.worker.title` is de kop boven wat de zzp'er zelf indient, naast `abroad.own.title`. `abroad.people.toDo_*` staat neutraal rechts in de dichte rij van een persoon in Per persoon: wat nog ingediend of geregeld moet worden, van hem en van jullie samen.

---

## 3. De tab Historie (E4.4), naast de stappen

| Sleutel | Tekst |
|---|---|
| `history.filter.person` | Persoon |
| `history.filter.kind` | Soort gebeurtenis |
| `history.filter.period` | Periode |
| `history.more` | Toon eerdere gebeurtenissen |
| `history.was` | Was |
| `history.becomes` | Nu |
| `history.event.project.created` | {actor} maakte het project aan |
| `history.event.project.edited` | {actor} wijzigde het project: {fields} |
| `history.event.project.client_confirmed` | {actor} legde vast dat de opdrachtgever het project heeft bevestigd |
| `history.event.project.client_option` | {actor} zette het project terug naar optie |
| `history.event.project.archived` | {actor} archiveerde het project |
| `history.event.role.added` | {actor} voegde de rol {role} toe |
| `history.event.role.requirement` | {actor} voegde bij {role} een eis toe: {certificate} |
| `history.event.booking.sent` | {actor} nodigde {name} uit |
| `history.event.booking.accepted` | {name} accepteerde de klus |
| `history.event.booking.declined` | {name} wees de klus af |
| `history.event.booking.cancelled` | {actor} annuleerde de klus van {name}: {reason} |
| `history.event.booking.withdrew` | {name} trok zich terug: {reason} |
| `history.event.terms.proposed` | {actor} stelde andere afspraken voor |
| `history.event.terms.accepted` | {actor} ging akkoord met de afspraken |
| `history.event.answer.changed` | {actor} wijzigde een antwoord in het dossier van {name} |
| `history.event.dossier.completed` | {actor} rondde het dossier van {name} af |
| `history.event.dossier.decided` | {actor} legde een besluit vast bij het dossier van {name} |
| `history.event.dossier.locked` | {actor} legde het dossier van {name} vast |
| `history.event.dossier.withdrawn` | {actor} trok het dossier van {name} in: {reason} |
| `history.event.document.added` | {actor} voegde het document {document} toe |
| `history.event.document.signed` | {name} tekende {document} |
| `history.event.document.withdrawn` | {actor} trok {document} in |
| `history.note` | De historie zegt dat een antwoord in een dossier is gewijzigd, niet wat het antwoord was. Na het vastleggen verandert er niets meer aan een dossier. Niets hier is te wijzigen of te wissen. |

### Bij het bouwen erbij (2.17)

| Sleutel | Tekst |
|---|---|
| `history.filter.everyone` | Iedereen |
| `history.kind.project` | Project gewijzigd |
| `history.kind.dossier` | Dossiers en tekenen |
| `history.event.project.unarchived` | {actor} haalde het project uit het archief |
| `history.changes` | Wat er veranderde |
| `history.open.dossier` | Naar het dossier |
| `history.someone` | Iemand |
| `history.kind.all` | Alles |
| `history.kind.asks` | Uitvragen en antwoorden |
| `history.kind.planning` | Inplannen |
| `history.kind.cancelled` | Ingetrokken en geannuleerd |
| `history.period.all` | Sinds het begin |
| `history.period.week` | Laatste 7 dagen |
| `history.period.month` | Laatste 30 dagen |
| `history.note.label` | Wat de historie laat zien |
| `history.open.opzet` | Naar Opzet |
| `history.open.uitvragen` | Naar Uitvragen |
| `history.open.inplannen` | Naar Inplannen |
| `history.field.budget` | Begroting |
| `history.field.lead` | Projectleider |
| `history.field.shift` | Shift |
| `history.shift.item` | {name} op {day} |
| `history.shift.time` | {day} {name}, {from} tot {to} |
| `history.event.shift.added_one` | {actor} voegde een shift toe: {items} |
| `history.event.shift.added_other` | {actor} voegde {count} shifts toe: {items} |
| `history.event.shift.changed_one` | {actor} wijzigde een shift: {items} |
| `history.event.shift.changed_other` | {actor} wijzigde {count} shifts: {items} |
| `history.event.shift.removed_one` | {actor} haalde een shift weg: {items} |
| `history.event.shift.removed_other` | {actor} haalde {count} shifts weg: {items} |
| `history.event.ask.sent_one` | {actor} vroeg {count} partij uit |
| `history.event.ask.sent_other` | {actor} vroeg {count} partijen uit |
| `history.event.ask.closed` | {actor} sloot de uitvraag |
| `history.event.ask.added` | {actor} vroeg ook {names} uit |
| `history.event.ask.removed` | {actor} haalde {names} uit de uitvraag |
| `history.event.ask.reminded` | {actor} stuurde {names} een herinnering |
| `history.event.ask.answered_one` | {name} zei ja op {yes} van {count} shift |
| `history.event.ask.answered_other` | {name} zei ja op {yes} van {count} shifts |
| `history.event.ask.answered.none` | {name} kan niet op de gevraagde shifts |
| `history.event.ask.terms` | {name} vraagt andere voorwaarden voor deze uitvraag |
| `history.event.crew.names` | {name} stuurde namen voor de uitvraag |
| `history.event.crew.declined` | {name} kan de aanvraag niet leveren |
| `history.event.crew.cancelled` | {actor} trok de aanvraag bij {name} in |
| `history.event.place.set` | {actor} zette {names} op een plek |
| `history.event.place.firm` | {actor} legde {names} vast |
| `history.event.place.removed` | {actor} haalde {names} van een plek |

---

## 4. Keten, in Dossiers (E4.5)

| Sleutel | Tekst |
|---|---|
| `chain.lead.1` | Hier staat wie via een ander op je project werkt. Brengt iemand die je inhuurt zijn eigen mensen mee, dan is hij hun opdrachtgever en maakt hij hun dossier. |
| `chain.lead.2` | Jullie zien van elke schakel de naam, de rol, de dagen en of er een vereist certificaat ontbreekt. De prijs, het dossier, de uitkomst en het paspoort zien jullie niet. |
| `chain.via` | Via {name} |
| `chain.rate.hour` | {amount} per uur |
| `chain.rate.day` | {amount} per dag van {hours} uur |
| `chain.rate.fixed` | {amount} voor de klus |
| `chain.missing.none` | Geen vereist certificaat ontbreekt |
| `chain.missing_one` | {count} vereist certificaat ontbreekt |
| `chain.missing_other` | {count} vereiste certificaten ontbreken |
| `chain.dossier.yes` | Heeft een vastgelegd dossier |
| `chain.dossier.no` | Heeft nog geen vastgelegd dossier |
| `chain.message` | Bericht aan {name} |
| `chain.readonly` | In een keten kun je niets wijzigen. De schakels daaronder zijn van {name}. |
| `chain.days` | {from} tot en met {to} |
| `chain.own` | Jullie klus met {name} |
| `chain.rate.none` | Nog geen prijs |

---

## 5. Startpunt (E1)

Zoals `docs/ontwerp/proef/bedrijf/startpunt.html` (O.43, ARCHITECTUUR 3.188). Nergens een prijs of een uitkomst.

| Sleutel | Tekst |
|---|---|
| `start.create` | Project aanmaken |
| `start.hello.morning` | Goedemorgen, {name}. |
| `start.hello.afternoon` | Goedemiddag, {name}. |
| `start.hello.evening` | Goedenavond, {name}. |
| `start.employee` | Hier staat wat jij moet tekenen. |
| `start.empty.new.title` | Zo begin je |
| `start.empty.new.1` | Maak een project. |
| `start.empty.new.2` | Zet de dagen, shifts en rollen erin. |
| `start.empty.new.3` | Nodig je netwerk uit. |
| `start.empty.new.alt` | Of begin bij je netwerk: nodig eerst iemand uit om kennis te maken. |
| `start.when.today` | vandaag |
| `start.when.tomorrow` | morgen |
| `start.when.days` | over {count} dagen |
| `start.first` | eerste shift {day} |
| `start.first.soon` | Eerste shift {when} |
| `start.first.past` | De eerste shift is geweest |

### De band

| Sleutel | Tekst |
|---|---|
| `start.banner.open_one` | {projectName} heeft nog {count} open plek. |
| `start.banner.open_other` | {projectName} heeft nog {count} open plekken. |
| `start.banner.first` | De eerste shift is {day}. |
| `start.banner.names_one` | Er staat {count} naam klaar om te kiezen. |
| `start.banner.names_other` | Er staan {count} namen klaar om uit te kiezen. |
| `start.banner.action` | Naar Inplannen |

### Wat op je wacht

De knop zegt wat je doet en opent het meteen.

| Sleutel | Tekst |
|---|---|
| `start.waiting.title` | Wat op je wacht |
| `start.waiting.tip` | Wat jij nu kunt doen, met een knop die het meteen opent. Is het gedaan, dan verdwijnt de regel vanzelf. |
| `start.waiting.filter` | Welke taken |
| `start.waiting.filter.all` | Alles |
| `start.waiting.all` | Alles bekijken |
| `start.waiting.less` | Minder tonen |
| `start.waiting.count_one` | {count} taak |
| `start.waiting.count_other` | {count} taken |
| `start.waiting.empty` | Hier wacht nu niets. |
| `start.group.failed` | Dit deel kon niet worden geladen. |
| `start.tag.plan` | Planning |
| `start.tag.doc` | Dossier |
| `start.tag.sign` | Tekenen |
| `start.tag.exp` | Loopt af |
| `start.tag.other` | Wacht op ander |
| `start.action.choose` | Kiezen |
| `start.action.confirm` | Bevestigen |
| `start.action.answer` | Antwoorden |
| `start.action.complete` | Afronden |
| `start.action.lock` | Vastleggen |
| `start.action.sign` | Tekenen |
| `start.action.plan` | Inplannen |
| `start.action.view` | Bekijken |
| `start.action.ask` | Naar Uitvragen |
| `start.row.choose` | Kies wie er op {projectName} komt |
| `start.row.choose.names_one` | {count} naam om te kiezen |
| `start.row.choose.names_other` | {count} namen om uit te kiezen |
| `start.row.choose.supplier` | {name} stuurde er {count} |
| `start.row.choose.suppliers` | {count} via leveranciers |
| `start.row.confirm` | Bevestig de planning van {projectName} |
| `start.row.confirm.filled_one` | De plek is gevuld |
| `start.row.confirm.filled_other` | Alle {count} plekken zijn gevuld |
| `start.row.confirm.firm_one` | bevestigen maakt hem vast |
| `start.row.confirm.firm_other` | bevestigen maakt ze vast |
| `start.row.otherTerms` | {name} wil andere voorwaarden voor deze uitvraag |
| `start.row.otherTerms.note` | Anders dan de vaste afspraak |
| `start.row.proposal` | {name} stelt andere afspraken voor |
| `start.row.complete` | Rond het dossier met {name} af |
| `start.row.lock` | Leg het dossier met {name} vast |
| `start.row.lock.note` | Afgerond, nog niet vastgelegd |
| `start.row.sign` | Teken {document} |
| `start.row.sign.confirmation` | Teken de opdrachtbevestiging van {name} |
| `start.row.sign.standing` | Teken de vaste afspraak met {name} |
| `start.row.agreement` | {name} stelt een andere vaste afspraak voor |
| `start.row.hold` | De ja van {name} geldt tot {date} |
| `start.row.hold.tip` | Tot en met die dag geldt de ja op deze shifts. Zet je {name} voor die tijd op een plek, dan staat dat vast in je planning. Daarna is {name} weer vrij voor ander werk. |
| `start.row.hold.left` | Loopt {when} af |
| `start.row.hold.days` | ja op {days} |
| `start.row.hold.many` | ja op {count} dagen |
| `start.row.certificate` | {certificate} van {name} verloopt op {date} |
| `start.row.intake` | De intake van {name} verloopt op {date} |
| `start.row.abroad` | {item} voor {name}: indienen voor {date} |
| `start.row.waitDocs_one` | Het dossier met {name} wacht op een document |
| `start.row.waitDocs_other` | Het dossier met {name} wacht op {missing} van {count} documenten |
| `start.row.noSignature` | {name} heeft nog niet getekend, sinds {date} |
| `start.row.asked_one` | {count} persoon gevraagd voor {projectName} |
| `start.row.asked_other` | {count} mensen gevraagd voor {projectName} |
| `start.row.asked.mixed` | {people} en {suppliers} gevraagd voor {projectName} |
| `start.row.asked.suppliers_one` | {count} leverancier gevraagd voor {projectName} |
| `start.row.asked.suppliers_other` | {count} leveranciers gevraagd voor {projectName} |
| `start.row.asked.people_one` | {count} persoon |
| `start.row.asked.people_other` | {count} mensen |
| `start.row.asked.supplierCount_one` | {count} leverancier |
| `start.row.asked.supplierCount_other` | {count} leveranciers |
| `start.row.asked.none` | Nog geen antwoord |
| `start.row.asked.some_one` | {count} heeft nog niet geantwoord |
| `start.row.asked.some_other` | {count} hebben nog niet geantwoord |
| `start.row.asked.open_one` | {count} plek open |
| `start.row.asked.open_other` | {count} plekken open |

### De cijfers

| Sleutel | Tekst |
|---|---|
| `start.stat.label` | Cijfers |
| `start.stat.running` | Lopende projecten |
| `start.stat.running.options` | waarvan {count} nog een optie |
| `start.stat.running.none` | lopend en komend |
| `start.stat.open` | Open plekken |
| `start.stat.open.note_one` | op {count} project, komende 30 dagen |
| `start.stat.open.note_other` | op {count} projecten, komende 30 dagen |
| `start.stat.open.none` | komende 30 dagen |
| `start.stat.dossiers` | Dossiers nog niet rond |
| `start.stat.dossiers.tip` | Van iedereen met wie je direct werkt en die op een project staat. Rond is vastgelegd. Een dossier moet rond zijn voor de eerste shift van die persoon. |
| `start.stat.dossiers.mine_one` | {count} ligt bij jou |
| `start.stat.dossiers.mine_other` | {count} liggen bij jou |
| `start.stat.dossiers.others` | liggen bij een ander |
| `start.stat.dossiers.none` | alles is rond |
| `start.stat.sign` | Te ondertekenen |
| `start.stat.sign.note` | wacht op jouw handtekening |
| `start.stat.sign.none` | er wacht niets |

### Bezetting, Komende projecten en Recent

| Sleutel | Tekst |
|---|---|
| `start.chart.title` | Bezetting |
| `start.chart.tip` | Per week de plekken op al je projecten. Vast: bevestigd. Voorlopig: ingepland, nog niet bevestigd. Nodig: alle plekken samen. Projecten die een optie zijn, tellen mee. |
| `start.chart.period` | Welke periode |
| `start.chart.period.6` | Komende 6 weken |
| `start.chart.period.13` | Komende 3 maanden |
| `start.chart.firm` | Vast |
| `start.chart.tentative` | Voorlopig |
| `start.chart.needed` | Nodig |
| `start.chart.places` | Plekken |
| `start.chart.open` | Open |
| `start.chart.bar` | {from} tot en met {to}: {needed} plekken, {firm} vast, {tentative} voorlopig, {open} open |
| `start.chart.empty` | Er staan nog geen shifts in deze periode. |
| `start.upcoming.title` | Komende projecten |
| `start.upcoming.tip` | Optie: je opdrachtgever heeft het project nog niet bevestigd. Voorlopig: de planning is nog niet bevestigd. Vast: de planning is bevestigd. |
| `start.upcoming.show` | Wat de balk toont |
| `start.upcoming.show.places` | Plekken gevuld |
| `start.upcoming.show.dossiers` | Dossiers rond |
| `start.upcoming.places` | {filled} van de {total} plekken bezet, waarvan {firm} vast |
| `start.upcoming.dossiers` | {done} van de {total} dossiers rond |
| `start.upcoming.noShifts` | Nog geen shifts |
| `start.upcoming.noDossiers` | Nog geen dossiers |
| `start.upcoming.all` | Alle projecten |
| `start.upcoming.count_one` | {count} lopend en komend |
| `start.upcoming.count_other` | {count} lopend en komend |
| `start.upcoming.empty` | Er zijn geen lopende of komende projecten. |
| `start.recent.title` | Recent |
| `start.recent.all` | Alle meldingen |
| `start.recent.empty` | Hier komt te staan wat er gebeurde. |

### Na een uitnodiging (O.32)

Een keer, als iemand net een uitnodiging accepteerde (D1).

| Sleutel | Tekst |
|---|---|
| `start.tip.calendar.title` | Koppel je agenda |
| `start.tip.calendar.body` | Dan ziet je planner wanneer je al bezet bent, en staan je shifts in je eigen agenda. |
| `start.tip.calendar.action` | Agenda koppelen |
| `start.tip.calendar.later` | Later |

---

## 6. Dossiers, overzicht (E7)

| Sleutel | Tekst |
|---|---|
| `dossiers.title` | Dossiers |
| `dossiers.export` | Exporteren |
| `dossiers.search` | Zoek op naam |
| `dossiers.filter.project` | Project |
| `dossiers.filter.period` | Periode |
| `dossiers.filter.state` | Stand |
| `dossiers.filter.outcome` | Uitkomst |
| `dossiers.filter.withdrawn` | Toon ook ingetrokken dossiers |
| `dossiers.count_one` | Een dossier, {locked} vastgelegd |
| `dossiers.count_other` | {count} dossiers, {locked} vastgelegd |
| `dossiers.row.locked` | Vastgelegd op {date} |
| `dossiers.row.signed` | Getekend door jullie allebei |
| `dossiers.row.waiting` | Wacht op {name} |
| `dossiers.row.replaced` | Vervangen door een nieuw dossier |
| `dossiers.export.title_one` | Een dossier exporteren |
| `dossiers.export.title_other` | {count} dossiers exporteren |
| `dossiers.export.body` | Je krijgt een bundel per vastgelegd dossier, in een bestand. Concepten gaan niet mee. |
| `dossiers.export.busy` | De bundels worden gemaakt. Je krijgt een melding als het bestand klaarstaat. |
| `dossiers.export.ready` | Je export staat klaar. |
| `dossiers.empty.title` | Nog geen dossiers |
| `dossiers.empty.body` | Een dossier ontstaat wanneer je iemand inhuurt. |
| `dossiers.empty.action` | Naar projecten |
| `dossiers.ended` | Je kunt alle dossiers blijven lezen en exporteren. |

### Bij het bouwen erbij (2.17)

| Sleutel | Tekst |
|---|---|
| `dossiers.row.replaces` | Vervangt een ingetrokken dossier |
| `dossiers.row.noOutcome` | Nog geen uitkomst |
| `dossiers.export.count_one` | Een vastgelegd dossier gaat mee. |
| `dossiers.export.count_other` | {count} vastgelegde dossiers gaan mee. |
| `dossiers.export.empty` | Er staat geen vastgelegd dossier in deze selectie. |
| `dossiers.export.tooMany` | Dit zijn er meer dan {max}. Maak de selectie kleiner, bijvoorbeeld met een periode. |
| `dossiers.export.error.tooLarge` | Deze dossiers samen zijn te groot voor een bestand. Maak de selectie kleiner. |
| `dossiers.export.fetch` | Export ophalen |
| `dossiers.export.gone` | Deze export is er niet meer. Exporteer opnieuw. |

### De kop van de lijst (26-12)

De lijst heeft een rustige kop met de kolommen, vanaf 560 pixels.

| Sleutel | Tekst |
|---|---|
| `dossiers.col.person` | Persoon |
| `dossiers.col.project` | Project en dagen |
| `dossiers.col.state` | Stand |
| `dossiers.col.outcome` | Uitkomst |

---

## 7. Gegevens en privacy (H7)

| Sleutel | Tekst |
|---|---|
| `privacy.title` | Gegevens en privacy |
| `privacy.have.title` | Wat Kordis van je heeft |
| `privacy.have.account` | Je naam, e-mailadres en telefoonnummer |
| `privacy.have.org` | De gegevens van je onderneming |
| `privacy.have.passport` | Je paspoort: certificaten, verzekeringen, intake en voorwaarden |
| `privacy.have.jobs` | Je klussen, afspraken, dossiers en getekende documenten |
| `privacy.have.more` | Lees de privacyverklaring |
| `privacy.sees.title` | Wie wat van je ziet |
| `privacy.sees.link` | Wijzig dit bij de opdrachtgever |
| `privacy.copy.title` | Een kopie van je gegevens |
| `privacy.copy.body` | Je krijgt een bestand met je eigen gegevens, om te lezen en om mee te nemen. Er staat niets van anderen in. |
| `privacy.copy.request` | Vraag een kopie |
| `privacy.copy.busy` | Je kopie wordt gemaakt. Je krijgt een melding als hij klaarstaat. |
| `privacy.copy.ready` | Je kopie staat klaar tot {date}. |
| `privacy.copy.save` | Kopie bewaren |
| `privacy.accepted.title` | Waar je mee akkoord ging |
| `privacy.accepted.row` | {document}, versie {version}, op {date} |
| `privacy.support.title` | Meekijken door Kordis |
| `privacy.support.body` | Wij zien de inhoud van je dossiers niet. Wil je dat we meekijken, bijvoorbeeld bij een vraag, dan geef je daar hier toestemming voor. Het geldt voor korte tijd, en alles wat we openen staat hieronder. |
| `privacy.support.grant` | Toestemming geven |
| `privacy.support.days` | Voor hoeveel dagen |
| `privacy.support.days.hint` | Hooguit zeven. |
| `privacy.support.org` | Dit geldt voor {orgName}. Alleen de eigenaar kan dit geven. |
| `privacy.support.active` | Kordis mag meekijken tot {date}. |
| `privacy.support.revoke` | Toestemming intrekken |
| `privacy.support.revoked` | De toestemming is ingetrokken. |
| `privacy.support.log.title` | Wat we hebben geopend |
| `privacy.support.log.row` | {date}: {what} |
| `privacy.support.log.empty` | We hebben niets geopend. |
| `privacy.delete.title` | Account verwijderen |
| `privacy.delete.open` | Verwijderen |
| `privacy.delete.lead` | Lees eerst wat er weggaat en wat blijft. |
| `privacy.delete.gone.passport` | Je paspoort, certificaten, intake en voorwaarden gaan weg. |
| `privacy.delete.gone.account` | Je account en je toegang gaan weg. |
| `privacy.delete.stay` | Vastgelegde dossiers en getekende documenten waarin je voorkomt, blijven bij de andere partij. Die moet ze kunnen laten zien. Je naam blijft daarin staan. |
| `privacy.delete.why` | Een getekend dossier is van twee partijen. Daarom kan niet alles weg. |
| `privacy.delete.blocked.title` | Verwijderen kan nog niet |
| `privacy.delete.blocked.jobs_one` | Je hebt een klus die nog loopt. Rond hem af of trek je terug. |
| `privacy.delete.blocked.jobs_other` | Je hebt {count} klussen die nog lopen. Rond ze af of trek je terug. |
| `privacy.delete.blocked.owner` | Je bent de enige eigenaar van {orgName}. Draag het eigenaarschap over of zeg op. |
| `privacy.delete.password` | Je wachtwoord |
| `privacy.delete.submit` | Verwijderen aanvragen |
| `privacy.delete.requested` | Je account wordt verwijderd op {date}. Tot die dag kun je het terugdraaien. |
| `privacy.delete.cancel` | Toch niet |
| `privacy.delete.cancelled` | Je account wordt niet verwijderd. |

### Bij het bouwen erbij (2.18)

| Sleutel | Tekst |
|---|---|
| `privacy.sees.body` | Deze opdrachtgevers zien je paspoort, ook als je geen klus voor ze hebt. |
| `privacy.sees.empty` | Je deelt je paspoort met niemand. Een opdrachtgever ziet het alleen tijdens een klus. |
| `privacy.copy.gone` | Deze kopie is er niet meer. Vraag een nieuwe. |
| `privacy.accepted.empty` | Hier staat nog niets. |
| `privacy.accepted.doc.terms` | Voorwaarden |
| `privacy.accepted.doc.privacy` | Privacyverklaring |
| `privacy.accepted.doc.dpa` | Verwerkersovereenkomst |
| `privacy.accepted.doc.pilot` | Pilotafspraak |
| `privacy.support.inactive` | Kordis kijkt nu niet mee. |
| `privacy.support.personal` | Dit geldt voor je eigen gegevens. |
| `privacy.delete.first.jobs` | Klussen die nog lopen, rond je eerst af of je trekt je terug. |
| `privacy.delete.first.owner` | Ben je de enige eigenaar van een onderneming, dan draag je die eerst over of zeg je op. |
| `privacy.delete.confirm` | Ik heb gelezen wat er weggaat en wat blijft. |
| `privacy.delete.blocked.hiring_one` | Er loopt nog een klus bij een onderneming waarvan je eigenaar bent. Rond hem af of annuleer hem. |
| `privacy.delete.blocked.hiring_other` | Er lopen nog {count} klussen bij een onderneming waarvan je eigenaar bent. Rond ze af of annuleer ze. |
| `privacy.support.what.dossiers` | een dossier |
| `privacy.support.what.bookings` | een klus |
| `privacy.support.what.documents` | een document |
| `privacy.support.what.profiles` | je account |
| `privacy.support.what.organizations` | je onderneming |
| `privacy.support.what.other` | je gegevens |
| `privacy.delete.waiting` | Er is een klus bijgekomen. Je account wordt verwijderd als die klus voorbij is. |
| `privacy.delete.gone.business` | Heb je een eenmanszaak in Kordis, dan gaan het adres, het telefoonnummer en het e-mailadres ervan weg. De naam, het KvK-nummer en het btw-nummer blijven, omdat dossiers en documenten ernaar verwijzen. |
| `privacy.copy.pdf.title` | Een kopie van je gegevens |
| `privacy.copy.pdf.made` | Gemaakt op {date} voor {name} |
| `privacy.copy.pdf.data` | Dezelfde gegevens staan ook als bestand in deze pdf: gegevens.json. Daarmee kun je ze meenemen naar een andere dienst. |
| `privacy.copy.pdf.more` | Waarom we je gegevens hebben, hoe lang we ze bewaren en wat je rechten zijn, staat in de privacyverklaring van Kordis. |
| `privacy.copy.pdf.none` | Niets |
| `privacy.copy.pdf.account` | Je account |
| `privacy.copy.pdf.orgs` | Je ondernemingen |
| `privacy.copy.pdf.certificates` | Je certificaten |
| `privacy.copy.pdf.insurances` | Je verzekeringen |
| `privacy.copy.pdf.intake` | Je intake |
| `privacy.copy.pdf.terms` | Je voorwaarden |
| `privacy.copy.pdf.availability` | Je beschikbaarheid |
| `privacy.copy.pdf.connections` | Je opdrachtgevers |
| `privacy.copy.pdf.jobs` | Je klussen |
| `privacy.copy.pdf.legal` | Waar je mee akkoord ging |
| `privacy.copy.pdf.support` | Meekijken door Kordis |
| `privacy.copy.pdf.files` | Bestanden van certificaten en verzekeringen staan niet in de kopie. Je haalt ze op in je paspoort. |

---

## 8. Na te lopen

1. **Wat er bij verwijderen blijft en hoe lang** is een vraag voor de jurist. De tekst zegt wat in het paginadocument staat.
2. **Hooguit zeven dagen meekijken** komt uit het voorstel in het paginadocument en moet gelijk zijn aan de grens in de database.
3. **De zinnen van de historie** dekken de gebeurtenissen die het paginadocument noemt. Bij stap 2.17 zijn ze naast de negentien tabellen gelegd die worden bijgehouden. Een gebeurtenis zonder zin, zoals een projectleider erbij of een rol gewijzigd, staat nog niet in de historie (ARCHITECTUUR 3.79).
4. **De tekst bij een document dat over gezag gaat** (`projectDocs.form.note`) gaat mee naar de jurist.
5. **De regels per land** staan in de database. Wat hier staat, is de vorm eromheen.

## 9. De uitvraag beantwoorden (D4, F7, F8), sinds 27-12

Het nieuwe model uit het ontwerp Uitvragen (ARCHITECTUUR 3.135). Een uitvraag hoort bij een project, en de zzp'er antwoordt per shift: ja, nee, of ja op andere tijden. D4 en F8 gebruiken dezelfde sleutels; F8 heeft daarbij de aanwijzing uit zijn agenda. Naamruimte `askAnswer`. De bouwstenen worden in U.7 gebouwd.

Wat er al was en blijft: de standen van de link (`link.*`, TEKSTEN-APP-M0), een shift met de naam van de shift (`shift.line`, `shift.line.nextDay`, TEKSTEN-APP-MPA) en de velden van het formulier voor voorwaarden (`terms.*`, TEKSTEN-APP-M1). De meldingen en de mails staan niet hier.

Vervallen in U.8, en dan weggehaald: `myInquiries.*` en `answer.*` in TEKSTEN-APP-M2B 6, `answer.*` in TEKSTEN-APP-MPA 15 en 16, en `answer.hold.link` in TEKSTEN-APP-M3 1. De nieuwe pagina's gebruiken ze niet meer.

### De pagina (D4 en F8)

Bij een regel voor een hele dag staat `askAnswer.line.wholeDay` in plaats van de tijden, en is er geen `askAnswer.option.times`. Ja en Nee zijn even groot.

| Sleutel | Tekst |
|---|---|
| `askAnswer.title` | {orgName} vraagt of je kunt |
| `askAnswer.project` | {projectName}, {city} |
| `askAnswer.project.country` | {projectName}, {city}, {country} |
| `askAnswer.feedback` | {orgName} koppelt terug voor {date}. |
| `askAnswer.message` | Bericht van {orgName} |
| `askAnswer.message.from` | {name}, {orgName} |
| `askAnswer.shifts` | De shifts |
| `askAnswer.means` | Een ja is je akkoord. Geeft {orgName} akkoord, dan staat de klus en hoef je niets meer te doen. |
| `askAnswer.means.hold_one` | Een shift waarop je ja zegt, houd je {count} dag voor {orgName} vast. Dat stel je in bij Beschikbaarheid. |
| `askAnswer.means.hold_other` | Een shift waarop je ja zegt, houd je {count} dagen voor {orgName} vast. Dat stel je in bij Beschikbaarheid. |
| `askAnswer.means.holdLink` | Naar Beschikbaarheid |
| `askAnswer.day` | {weekday} {date} |
| `askAnswer.line.time` | {start} tot {end} |
| `askAnswer.line.nextDay` | {start} tot {end}, eindigt de volgende dag |
| `askAnswer.line.wholeDay` | Hele dag |
| `askAnswer.option.yes` | Ja |
| `askAnswer.option.no` | Nee |
| `askAnswer.option.times` | Andere tijden |
| `askAnswer.times.asked` | Gevraagd: {start} tot {end} |
| `askAnswer.times.start` | Begin |
| `askAnswer.times.end` | Eind |
| `askAnswer.times.nextDay` | Eindigt de volgende dag. |
| `askAnswer.all.yes` | Alles ja |
| `askAnswer.all.no` | Alles nee |
| `askAnswer.all.yes.done` | Alle shifts staan op Ja. Pas aan wat niet klopt. |
| `askAnswer.all.no.done` | Alle shifts staan op Nee. Pas aan wat niet klopt. |
| `askAnswer.count` | {answered} van {total} shifts beantwoord |
| `askAnswer.partly.short` | je kunt ook een deel sturen |
| `askAnswer.submit` | Antwoord versturen |
| `askAnswer.submit.means` | Met je ja geef je je akkoord. Na het akkoord van {orgName} staat de klus. |
| `askAnswer.dossier` | Wat je hier antwoordt, komt in het dossier van de klus die eruit volgt. |
| `askAnswer.signIn` | Log in om te antwoorden |
| `askAnswer.signInWhy` | Antwoorden kan met je account. Je ziet de uitvraag ook zonder in te loggen. Wat je koos, blijft staan. |

### De aanwijzing uit je agenda (F8)

| Sleutel | Tekst |
|---|---|
| `askAnswer.agenda.free` | Je bent vrij |
| `askAnswer.agenda.job` | Botst met je klus bij {orgName} |
| `askAnswer.agenda.block` | Botst met een blokkade in je agenda |
| `askAnswer.agenda.hold` | Botst met een shift die je vasthoudt voor {orgName} |
| `askAnswer.agenda.own` | Botst met een afspraak in {calendar} |
| `askAnswer.agenda.note` | Alleen jij ziet dit. Het gaat niet mee met je antwoord. |
| `askAnswer.agenda.calendar` | Je agenda in deze dagen |

### Je voorwaarden

De kaart verschijnt bij de eerste ja. Het formulier is TermsForm met `askAnswer.terms.context` als uitleg bovenaan, en de samenvatting is TermsSummary.

| Sleutel | Tekst |
|---|---|
| `askAnswer.terms.title` | Je voorwaarden |
| `askAnswer.terms.lead` | Met je ja gaan deze voorwaarden mee naar {orgName}. Ze gelden voor alle shifts waarop je ja zegt. |
| `askAnswer.terms.standing` | Volgens jullie vaste afspraak {name} |
| `askAnswer.terms.standing.note` | Deze afspraak geldt voor deze uitvraag, tenzij je hieronder andere voorwaarden kiest. |
| `askAnswer.terms.which` | Met welke voorwaarden zeg je ja? |
| `askAnswer.terms.which.agreement` | De vaste afspraak |
| `askAnswer.terms.which.other` | Andere voorwaarden voor deze uitvraag |
| `askAnswer.terms.other.note` | Deze voorwaarden gelden alleen voor deze uitvraag. {orgName} ziet dat ze anders zijn dan jullie vaste afspraak. |
| `askAnswer.terms.standing.choose` | Welke afspraak geldt? |
| `askAnswer.terms.own` | Uit Mijn voorwaarden: {name} |
| `askAnswer.terms.own.choose` | Welke voorwaarden gaan mee? |
| `askAnswer.terms.edit` | Aanpassen voor deze uitvraag |
| `askAnswer.terms.edit.note` | Wat je hier wijzigt, geldt alleen voor deze uitvraag. Mijn voorwaarden blijft zoals het is. |
| `askAnswer.terms.context` | Vul in wat je voor deze uitvraag vraagt. {orgName} ziet het bij je ja. |
| `askAnswer.terms.edited` | Aangepast voor deze uitvraag |
| `askAnswer.terms.reset` | Terug naar {name} |
| `askAnswer.terms.use` | Deze voorwaarden gebruiken |
| `askAnswer.terms.cancel` | Annuleren |
| `askAnswer.terms.none.title` | Eerst je voorwaarden |
| `askAnswer.terms.none.body` | Je hebt nog geen voorwaarden. Vul ze eerst in: met je ja gaan ze mee naar {orgName}. Alleen de prijs is verplicht. |
| `askAnswer.terms.none.saved` | Wat je invult, komt ook in Mijn voorwaarden, zodat je het de volgende keer niet opnieuw invult. |
| `askAnswer.terms.none.submit` | Voorwaarden opslaan |
| `askAnswer.terms.none.done` | Je voorwaarden zijn opgeslagen. Je kunt nu ja versturen. |
| `askAnswer.terms.locked` | {orgName} gaf al akkoord op een van je shifts. Deze voorwaarden gelden nu voor de klus. |

### Per shift, na het versturen

| Sleutel | Tekst |
|---|---|
| `askAnswer.state.yes` | Wacht op {orgName} |
| `askAnswer.state.hold` | Je houdt deze shift vast tot en met {date}. |
| `askAnswer.state.times` | Jouw tijden: {start} tot {end} |
| `askAnswer.state.times.nextDay` | Jouw tijden: {start} tot {end}, eindigt de volgende dag |
| `askAnswer.state.no` | Je kon niet |
| `askAnswer.state.placed` | Voorlopig ingepland bij {orgName}. Je krijgt bericht als het vast is. |
| `askAnswer.state.approved` | Akkoord. De klus staat in je agenda. |
| `askAnswer.state.approved.times` | Akkoord op jouw tijden. De klus staat in je agenda. |
| `askAnswer.state.toJob` | Bekijk de klus |
| `askAnswer.state.notThisTime` | Dit keer niet. Deze shift is weer vrij. |
| `askAnswer.state.lapsed` | Vervallen op {date}. Deze shift is weer vrij. |
| `askAnswer.state.again` | {orgName} vraagt je opnieuw voor deze shift. Je eerdere antwoord geldt niet meer. Antwoord opnieuw. |
| `askAnswer.state.changed` | {orgName} heeft deze shift gewijzigd. Je antwoord is vervallen. Antwoord opnieuw. |

### Versturen en aanpassen

`askAnswer.sent` en `askAnswer.changed` zijn de bevestiging na het versturen, met `askAnswer.sent.hold` eronder als er een ja bij is.

| Sleutel | Tekst |
|---|---|
| `askAnswer.sent` | Je antwoord is verstuurd naar {orgName}. |
| `askAnswer.sent.hold` | Je houdt deze shifts vast tot en met {date}. |
| `askAnswer.edit` | Antwoord aanpassen |

### De hele uitvraag

| Sleutel | Tekst |
|---|---|
| `askAnswer.approved_one` | {orgName} gaf akkoord op {count} shift. De klus staat in je agenda en bij je klussen. Je hoeft niets meer te doen. |
| `askAnswer.approved_other` | {orgName} gaf akkoord op {count} shifts. De klus staat in je agenda en bij je klussen. Je hoeft niets meer te doen. |
| `askAnswer.askedAgain_one` | {orgName} vraagt je opnieuw voor {count} shift. Antwoord opnieuw op die shift. |
| `askAnswer.askedAgain_other` | {orgName} vraagt je opnieuw voor {count} shifts. Antwoord opnieuw op die shifts. |
| `askAnswer.again_one` | {orgName} heeft {count} shift gewijzigd. Antwoord opnieuw op die shift. |
| `askAnswer.again_other` | {orgName} heeft {count} shifts gewijzigd. Antwoord opnieuw op die shifts. |
| `askAnswer.lapsedAll` | Je ja is vervallen. Je shifts zijn weer vrij. {orgName} kan je opnieuw vragen. |
| `askAnswer.done` | Op alle shifts is beslist. Alles blijft leesbaar. |
| `askAnswer.closed` | {orgName} heeft deze uitvraag gesloten. Antwoorden kan niet meer. Alles blijft leesbaar. |

### Fouten

| Sleutel | Tekst |
|---|---|
| `askAnswer.error.none` | Kies bij minstens een shift een antwoord. |
| `askAnswer.error.times` | Vul een begin en een eind in. |
| `askAnswer.error.end` | Het eind is gelijk aan het begin. Kies een ander eind. |
| `askAnswer.error.same` | Dit zijn de gevraagde tijden. Kies dan Ja. |
| `askAnswer.error.terms` | Vul eerst je voorwaarden in. Zonder voorwaarden kun je geen ja versturen. |
| `askAnswer.error.agreement` | Kies welke afspraak geldt. |
| `askAnswer.error.decided` | {orgName} heeft intussen op een van je shifts beslist. De pagina toont nu wat er geldt. |
| `askAnswer.error.changed` | {orgName} heeft intussen een shift gewijzigd. Kijk hem na en antwoord opnieuw. |
| `askAnswer.error.lapsed` | Je ja op deze shift is vervallen. Aanpassen kan niet meer. |
| `askAnswer.error.closed` | Deze uitvraag is intussen gesloten. Je antwoord is niet verstuurd. |
| `askAnswer.error.failed` | Je antwoord is niet verstuurd. Probeer het opnieuw. Wat je koos, blijft staan. |

### Uitvragen aan mij (F7)

Een regel op een dag is `askAnswer.list.row.day`, over meer dagen `askAnswer.list.row.period`. `askAnswer.list.row.hold` staat bij een ja die nog wacht. Akkoord op een deel en Dit keer niet op de rest is `askAnswer.list.state.approved`.

| Sleutel | Tekst |
|---|---|
| `askAnswer.list.title` | Uitvragen |
| `askAnswer.list.waiting_one` | {count} wacht op je antwoord |
| `askAnswer.list.waiting_other` | {count} wachten op je antwoord |
| `askAnswer.list.tab.open` | Open |
| `askAnswer.list.tab.answered` | Beantwoord |
| `askAnswer.list.tab.done` | Afgerond |
| `askAnswer.list.row.project` | {projectName}, {city} |
| `askAnswer.list.row.day_one` | {count} shift op {date} |
| `askAnswer.list.row.day_other` | {count} shifts op {date} |
| `askAnswer.list.row.period` | {count} shifts, {from} tot en met {to} |
| `askAnswer.list.row.feedback` | {orgName} koppelt terug voor {date} |
| `askAnswer.list.row.hold` | Je houdt je shifts vast tot en met {date}. |
| `askAnswer.list.state.waiting` | Wacht op jouw antwoord |
| `askAnswer.list.state.partly` | Deels beantwoord |
| `askAnswer.list.state.again` | Opnieuw antwoorden |
| `askAnswer.list.state.waitingOrg` | Wacht op {orgName} |
| `askAnswer.list.state.placed` | Voorlopig ingepland |
| `askAnswer.list.state.approved_one` | Akkoord op {count} shift |
| `askAnswer.list.state.approved_other` | Akkoord op {count} shifts |
| `askAnswer.list.state.notThisTime` | Dit keer niet |
| `askAnswer.list.state.lapsed` | Vervallen |
| `askAnswer.list.state.no` | Je kon niet |
| `askAnswer.list.state.closed` | Gesloten |
| `askAnswer.list.answer` | Beantwoorden |
| `askAnswer.list.view` | Bekijken |
| `askAnswer.list.empty.title` | Nog geen uitvragen |
| `askAnswer.list.empty.body` | Bij een uitvraag vraagt een opdrachtgever uit je netwerk per shift of je kan. Jij zegt ja of nee. Een ja is je akkoord. |
| `askAnswer.list.empty.toClients` | Naar je opdrachtgevers |
| `askAnswer.list.empty.tab` | In deze tab staat nu niets. |

---

*Volgend deel: M3, agenda, beschikbaarheid en meldingen.*
