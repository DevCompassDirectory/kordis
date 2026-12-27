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
| `projectDocs.row.count` | {signed} van {total} getekend |
| `projectDocs.row.info` | Ter informatie |
| `projectDocs.person.waiting` | Wacht |
| `projectDocs.person.signed` | Getekend op {date} |
| `projectDocs.person.declined` | Tekent niet: {reason} |
| `projectDocs.remind` | Herinner |
| `projectDocs.remindAll` | Herinner iedereen die nog niet tekende |
| `projectDocs.empty.title` | Nog geen documenten |
| `projectDocs.empty.body` | Voeg documenten toe die iedereen op dit project moet lezen en tekenen, zoals een werkinstructie of een huisreglement. |
| `projectDocs.form.title` | Document toevoegen |
| `projectDocs.form.name` | Naam |
| `projectDocs.form.file` | Het document, als pdf |
| `projectDocs.form.mode.info` | Alleen ter informatie |
| `projectDocs.form.mode.sign` | Iedereen op het project tekent |
| `projectDocs.form.note` | Dit is voor regels die voor iedereen op het terrein gelden. Een document dat een zzp'er voorschrijft hoe hij zijn werk doet, zegt iets over gezag en hoort hier niet. |
| `projectDocs.form.later` | Wie later op het project komt, krijgt het verzoek vanzelf zodra hij de klus accepteert. |
| `projectDocs.form.submit` | Document toevoegen |
| `projectDocs.added` | Het document is toegevoegd. {count} mensen hebben een verzoek om te tekenen gekregen. |
| `projectDocs.locked` | Op dit document loopt een verzoek om te tekenen. Het is niet meer te wijzigen. |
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
| `abroad.rule.who.client` | Regelt de klant ter plaatse |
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
| `abroad.overdue` | De termijn was {date}. |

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
| `abroad.own.none` | Jullie hoeven hier zelf niets te regelen. |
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
| `history.was` | Was: {value} |
| `history.becomes` | Is nu: {value} |
| `history.event.project.created` | {actor} maakte het project aan |
| `history.event.project.edited` | {actor} wijzigde het project: {fields} |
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
| `history.note` | De historie zegt dat een antwoord is gewijzigd, niet wat het antwoord was. |

### Bij het bouwen erbij (2.17)

| Sleutel | Tekst |
|---|---|
| `history.filter.everyone` | Iedereen |
| `history.kind.project` | Project |
| `history.kind.role` | Rollen |
| `history.kind.booking` | Klussen |
| `history.kind.terms` | Afspraken |
| `history.kind.dossier` | Dossiers |
| `history.kind.document` | Documenten |
| `history.event.project.unarchived` | {actor} haalde het project uit het archief |
| `history.changes` | Wat er veranderde |
| `history.open.job` | Naar de klus |
| `history.open.dossier` | Naar het dossier |
| `history.someone` | Iemand |

---

## 4. Keten, in Dossiers (E4.5)

| Sleutel | Tekst |
|---|---|
| `chain.lead.1` | Hier staat wie via een ander op je project werkt. Brengt iemand die je inhuurt zijn eigen mensen mee, dan is hij hun opdrachtgever en maakt hij hun dossier. |
| `chain.lead.2` | Jullie zien van elke schakel de naam, de rol, de dagen, de prijs en of er een vereist certificaat ontbreekt. Het dossier, de uitkomst en het paspoort zien jullie niet. |
| `chain.via` | Via {name} |
| `chain.rate.hour` | {amount} per uur |
| `chain.rate.day` | {amount} per dag van {hours} uur |
| `chain.rate.fixed` | {amount} voor de klus |
| `chain.difference` | Verschil: {amount} {unit} |
| `chain.difference.none` | De eenheden verschillen. Daarom staan de twee prijzen naast elkaar. |
| `chain.missing.none` | Geen vereist certificaat ontbreekt |
| `chain.missing_one` | {count} vereist certificaat ontbreekt |
| `chain.missing_other` | {count} vereiste certificaten ontbreken |
| `chain.dossier.yes` | Heeft een vastgelegd dossier |
| `chain.dossier.no` | Heeft nog geen vastgelegd dossier |
| `chain.referral.title` | Bemiddeling |
| `chain.referral.body` | {orgName} bracht {name} aan. Afgesproken vergoeding: {amount}, betaald door {payer}. |
| `chain.message` | Bericht aan {name} |
| `chain.readonly` | In een keten kun je niets wijzigen. De schakels daaronder zijn van {name}. |
| `chain.days` | {from} tot en met {to} |
| `chain.own` | Jullie klus met {name} |
| `chain.unit.hour` | per uur |
| `chain.unit.day` | per dag |
| `chain.unit.fixed` | voor de klus |
| `chain.rate.none` | Nog geen prijs |
| `chain.fee.hour` | {amount} per uur |
| `chain.fee.day` | {amount} per dag |
| `chain.fee.fixed` | {amount} |
| `chain.fee.percent` | {value} procent |
| `chain.payer.org` | jullie |

---

## 5. Startpunt (E1)

| Sleutel | Tekst |
|---|---|
| `start.greeting` | {orgName} |
| `start.create` | Project aanmaken |
| `start.group.you` | Wacht op jou |
| `start.group.sign` | Te tekenen |
| `start.group.expiring` | Loopt af |
| `start.group.others` | Wacht op een ander |
| `start.group.week` | Deze week |
| `start.row.complete` | Dossier van {name} afronden, {projectName} |
| `start.row.lock` | Dossier van {name} vastleggen, {projectName} |
| `start.row.lock.lead` | Dossier van {name} ligt bij een planner om vast te leggen |
| `start.row.proposal` | {name} stelt andere afspraken voor |
| `start.row.assign_one` | Een antwoord om toe te wijzen in {inquiryName} |
| `start.row.assign_other` | {count} antwoorden om toe te wijzen in {inquiryName} |
| `start.row.sign` | {document} tekenen |
| `start.row.certificate` | {certificate} van {name} verloopt op {date} |
| `start.row.intake` | De intake van {name} verloopt op {date} |
| `start.row.abroad` | {item} voor {name}: indienen voor {date} |
| `start.row.inquiryDue` | De termijn van {inquiryName} loopt {when} af |
| `start.row.noAnswer` | {name} heeft nog niet geantwoord, sinds {date} |
| `start.row.noSignature` | {name} heeft nog niet getekend, sinds {date} |
| `start.row.project` | {projectName} begint {when}. {complete} van de {total} dossiers compleet. |
| `start.empty.new.title` | Zo begin je |
| `start.empty.new.1` | Maak een project. |
| `start.empty.new.2` | Zet erin welke rollen je nodig hebt. |
| `start.empty.new.3` | Nodig iemand uit. |
| `start.empty.new.alt` | Of begin bij je netwerk: nodig eerst iemand uit om kennis te maken. |
| `start.empty.done` | Er wacht niets op je. |
| `start.group.failed` | Dit deel kon niet worden geladen. |

### Bij het bouwen erbij (2.17)

| Sleutel | Tekst |
|---|---|
| `start.when.today` | vandaag |
| `start.when.tomorrow` | morgen |
| `start.when.days` | over {count} dagen |
| `start.row.agreement` | {name} stelt een andere vaste afspraak voor |
| `start.employee` | Hier staat wat jij moet tekenen. |

### Het Startpunt met cijfers (D.7c)

Zoals `docs/ontwerp/proef-startpunt.html` (ARCHITECTUUR 3.118). Nergens een prijs of een uitkomst.

| Sleutel | Tekst |
|---|---|
| `start.hello.morning` | Goedemorgen, {name}. |
| `start.hello.afternoon` | Goedemiddag, {name}. |
| `start.hello.evening` | Goedenavond, {name}. |
| `start.banner.open_one` | {projectName} heeft nog {count} open plek. |
| `start.banner.open_other` | {projectName} heeft nog {count} open plekken. |
| `start.banner.body` | Vraag je netwerk of een leverancier, zonder het project te verlaten. |
| `start.banner.action` | Naar Inplannen |
| `start.stat.label` | Cijfers |
| `start.stat.running` | Lopende projecten |
| `start.stat.running.note` | waarvan {count} deze week |
| `start.stat.running.none` | geen begint deze week |
| `start.stat.open` | Open plekken |
| `start.stat.open.note_one` | op {count} project, komende 30 dagen |
| `start.stat.open.note_other` | op {count} projecten, komende 30 dagen |
| `start.stat.open.none` | komende 30 dagen |
| `start.stat.dossiers` | Dossiers niet compleet |
| `start.stat.dossiers.note` | van {total} dossiers |
| `start.stat.sign` | Te ondertekenen |
| `start.stat.sign.note` | wacht op jouw handtekening |
| `start.chart.title` | Bezetting |
| `start.chart.period` | Komende 6 weken |
| `start.chart.filled` | Bezet |
| `start.chart.needed` | Nodig |
| `start.chart.week` | wk {week} |
| `start.chart.bar` | Week {week}: {filled} van de {needed} plekken bezet |
| `start.chart.shifts` | Shifts |
| `start.chart.open` | Open |
| `start.chart.crew` | Via leveranciers |
| `start.chart.empty` | Er staan nog geen shifts in de komende zes weken. |
| `start.waiting.title` | Wat op je wacht |
| `start.waiting.filter` | Welke taken |
| `start.waiting.filter.all` | Alles |
| `start.waiting.all` | Alles bekijken |
| `start.waiting.less` | Minder tonen |
| `start.waiting.count_one` | {count} taak |
| `start.waiting.count_other` | {count} taken |
| `start.tag.you` | Jij |
| `start.tag.sign` | Tekenen |
| `start.tag.expiring` | Loopt af |
| `start.tag.others` | Wacht op ander |
| `start.upcoming.title` | Komende projecten |
| `start.upcoming.places` | {filled} van de {total} plekken bezet |
| `start.upcoming.noShifts` | Nog geen shifts |
| `start.upcoming.all` | Alle projecten |
| `start.upcoming.count_one` | {count} lopend en komend |
| `start.upcoming.count_other` | {count} lopend en komend |
| `start.upcoming.empty` | Er zijn geen lopende of komende projecten. |
| `start.recent.title` | Recent |
| `start.recent.all` | Alle meldingen |
| `start.recent.empty` | Hier komt te staan wat er gebeurde. |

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

*Volgend deel: M3, agenda, beschikbaarheid en meldingen.*
