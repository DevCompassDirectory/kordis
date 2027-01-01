# KORDIS-TEKSTEN, deel 2f: de app, fase M3

**Versie:** 1.0 (concept) | **Datum:** 19-12-2026 | **Status:** ter beoordeling

De teksten voor fase M3: Beschikbaarheid (F5), de strook in het netwerk, Agenda (G1), Meldingen (G3), Meldingsvoorkeuren (H5) en Agenda koppelen (H6).

De regels uit de eerdere delen gelden. Daarbij voor dit deel:

1. **De reden is van de zzp'er.** Geen tekst aan de kant van het bedrijf zegt waarom iemand niet kan.
2. **Een melding noemt geen prijs en geen uitkomst.** Er staat dat een dossier is vastgelegd, nooit wat eruit kwam.
3. **Beschikbaar is geen toezegging.**

---

## 1. Beschikbaarheid (F5)

| Sleutel | Tekst |
|---|---|
| `availability.title` | Beschikbaarheid |
| `availability.day.free` | Vrij |
| `availability.day.job` | Klus bij {orgName} |
| `availability.day.blocked` | Geblokkeerd |
| `availability.day.held` | Vastgehouden voor {orgName} tot {date} |
| `availability.block.add` | Dagen blokkeren |
| `availability.block.from` | Van |
| `availability.block.to` | Tot en met |
| `availability.block.hours` | Uren per dag |
| `availability.block.hours.hint` | Laat leeg voor de hele dag. |
| `availability.block.note` | Notitie |
| `availability.block.note.hint` | Alleen voor jou. Niemand anders ziet dit. |
| `availability.block.save` | Blokkeren |
| `availability.block.onJob` | Op deze dag heb je een klus bij {orgName}. De klus blijft staan. |
| `availability.blocks.title` | Blokkades |
| `availability.rules.title` | Vaste regels |
| `availability.rules.add` | Regel toevoegen |
| `availability.rules.weekdays` | Elke week op |
| `availability.rules.period` | Of in een periode |
| `availability.rules.until` | Geldt tot |
| `availability.rules.until.hint` | Laat leeg als het blijft gelden. |
| `availability.rules.row.weekday` | Elke {days} niet |
| `availability.rules.row.period` | Van {from} tot en met {to} niet |
| `availability.remove` | Verwijderen |
| `availability.busyFrom.title` | Vanaf hoeveel uur ben ik bezet |
| `availability.busyFrom.body` | Bij hoeveel bezette uren op een dag neem je niets meer aan? Op nul maakt elke klus de dag bezet. Zet je het op zes, dan blijf je op een dag met een klus van vier uur beschikbaar voor iets erbij. |
| `availability.busyFrom.unit` | uur |
| `availability.hold.title` | Hoe lang ik dagen vasthoud |
| `availability.hold.body` | Zo lang houd je een shift vast als je er ja op zegt. Geeft de opdrachtgever in die tijd geen akkoord, dan is de shift weer vrij en kan hij het je opnieuw vragen. |
| `availability.hold.unit` | dagen |
| `availability.hold.note` | Dit geldt voor antwoorden die je hierna geeft. Wat je al toezegde, houdt zijn datum. |
| `availability.empty` | Je klussen in Kordis staan er vanzelf in. Kan je verder altijd, dan hoef je hier niets te doen. |

### De strook bij het bedrijf (`AvailabilityStrip`)

| Sleutel | Tekst |
|---|---|
| `availability.strip.available` | Kan gevraagd worden |
| `availability.strip.unavailable` | Niet beschikbaar |
| `availability.strip.note` | Beschikbaar betekent dat je {name} kunt vragen. Niet dat hij ja zegt. |

### Bij het bouwen erbij (3.1)

Een periode bij Regel toevoegen (`availability.rules.period`) wordt een blokkade: DATABASE 9.1 zegt dat een periode waarin hij niet kan een blokkade is. Hij staat daarna onder Blokkades, met de regel `availability.rules.row.period`.

| Sleutel | Tekst |
|---|---|
| `availability.month.previous` | Vorige maand |
| `availability.month.next` | Volgende maand |
| `availability.calendar.hint` | Tik de eerste en de laatste dag aan, of sleep eroverheen. Daarna kies je Blokkeren. |
| `availability.day.rule` | Vaste regel |
| `availability.legend.job` | Klus in Kordis |
| `availability.legend.held` | Vastgehouden voor een uitvraag |
| `availability.selected` | Gekozen: {period} |
| `availability.block.order` | De laatste dag ligt voor de eerste. |
| `availability.blocks.empty` | Je hebt geen dagen geblokkeerd. |
| `availability.blocks.row.day` | {date} niet |
| `availability.blocks.row.hours` | {hours} uur per dag |
| `availability.rules.empty` | Je hebt geen vaste regels. |
| `availability.rules.weekdays.required` | Kies minstens een dag. |
| `availability.rules.period.note` | Een periode komt bij je blokkades te staan. |
| `availability.number.range` | Kies een getal van {min} tot en met {max}. |
| `availability.strip.label` | Beschikbaarheid per dag |
| `availability.strip.day` | {date}: {state} |

---

## 2. Agenda (G1)

| Sleutel | Tekst |
|---|---|
| `agenda.title` | Agenda |
| `agenda.today` | Vandaag |
| `agenda.previous` | Vorige |
| `agenda.next` | Volgende |
| `agenda.view.month` | Maand |
| `agenda.view.week` | Week |
| `agenda.view.list` | Lijst |
| `agenda.show.jobs` | Mijn klussen |
| `agenda.show.projects` | Mijn projecten |
| `agenda.show.both` | Allebei |
| `agenda.item.job` | {projectName}, {orgName} |
| `agenda.item.pending` | Wacht op je antwoord: {projectName} |
| `agenda.item.held` | Vastgehouden voor {orgName} tot {date} |
| `agenda.item.blocked` | Geblokkeerd |
| `agenda.item.project_one` | {projectName}, {count} persoon |
| `agenda.item.project_other` | {projectName}, {count} mensen |
| `agenda.note` | De agenda volgt je klussen. Een klus verplaatsen kan hier niet. |

### Bij het bouwen erbij (3.2)

`agenda.item.project` heeft een enkelvoud, zoals ARCHITECTUUR 3.2 vraagt. De link naar Beschikbaarheid staat niet meer op het paspoort maar in de agenda: `passport.availability.link` wordt `agenda.availability.link` (ARCHITECTUUR 3.83). De link naar Agenda koppelen komt met stap 3.4, als H6 er is.

| Sleutel | Tekst |
|---|---|
| `agenda.view.label` | Weergave |
| `agenda.show.label` | Laten zien |
| `agenda.week.title` | Week {number} |
| `agenda.period` | {from} tot en met {to} |
| `agenda.availability.link` | Je beschikbaarheid |
| `agenda.project.open` | Naar het project |
| `agenda.empty.period` | Niets in deze periode. |

### De kalender (O.56)

De maand en de week van elke agenda (`MonthCalendar` en `WeekCalendar` in core). De namen van de dagen komen uit de datum zelf (ma, di), zonder sleutel. Zijn er op een dag meer dan drie balken, dan staat onder de drie banen `agenda.cal.more`, op een telefoon het kortere `agenda.cal.more.short`; een schermlezer hoort altijd `agenda.cal.more.label`. Vandaag is voor een schermlezer `agenda.cal.today`, een geblokkeerde dag `agenda.cal.blocked` (met de dag, ook als het vandaag is), het rondje voor een naam `agenda.cal.open`.

| Sleutel | Tekst |
|---|---|
| `agenda.cal.more` | +{count} meer |
| `agenda.cal.more.short` | +{count} |
| `agenda.cal.more.label` | {count} meer op {date} |
| `agenda.cal.today` | {date}, vandaag |
| `agenda.cal.blocked` | {date}, geblokkeerd |
| `agenda.cal.open` | Nog plekken open |

### De agenda van het bedrijf (O.57)

De kop, de balken, het venster bij een project en de lijst per maand, zoals `proef/bedrijf/agenda.html` (ARCHITECTUUR 3.206). De periode in de kop komt uit de datum: de maand (januari 2027) of `common.periodShort` met de korte dagen (11 tot 17 jan 2027). Op een balk staat `agenda.bar.filled` zolang er plekken open zijn, anders `agenda.bar.people`. In het venster staan eerst de eigen mensen, de projectleider met `agenda.who.lead`, dan de zzp'ers, dan per leverancier `agenda.who.crewSelf` als hij er zelf op staat (het aantal zijn de anderen), anders `agenda.who.crew`. Na vijf regels klapt `agenda.who.more` de rest open. `agenda.who.open` staat er alleen als er plekken open zijn en je in Inplannen van dat project mag plannen. `agenda.project.people` en `agenda.project.nobody` van het oude venster zijn weg.

| Sleutel | Tekst |
|---|---|
| `agenda.help.tip` | Je projecten als balken over hun dagen. Alles komt uit de projecten en hun shifts. Klik een balk om te zien wie erop staat. |
| `agenda.bar.filled` | {filled} van {needed} |
| `agenda.bar.people_one` | {count} persoon |
| `agenda.bar.people_other` | {count} mensen |
| `agenda.legend.firm` | Vast |
| `agenda.legend.provisional` | Optie of voorlopig |
| `agenda.legend.open` | Nog plekken open, met bezet van nodig |
| `agenda.who.lead` | {name} · projectleider |
| `agenda.who.crewSelf_one` | {supplier} en {count} persoon |
| `agenda.who.crewSelf_other` | {supplier} en {count} mensen |
| `agenda.who.crew_one` | {supplier}, {count} persoon |
| `agenda.who.crew_other` | {supplier}, {count} mensen |
| `agenda.who.more_one` | {count} andere |
| `agenda.who.more_other` | {count} anderen |
| `agenda.who.open_one` | {count} plek nog open |
| `agenda.who.open_other` | {count} plekken nog open |
| `agenda.who.nobody` | Nog niemand ingepland. |
| `agenda.list.count_one` | {count} project |
| `agenda.list.count_other` | {count} projecten |

---

## 3. Meldingen (G3)

### De pagina

| Sleutel | Tekst |
|---|---|
| `notifications.title` | Meldingen |
| `notifications.all` | Alle meldingen |
| `notifications.unread` | Ongelezen |
| `notifications.markAll` | Alles gelezen |
| `notifications.settings` | Kies wat je per mail krijgt |
| `notifications.empty` | Geen meldingen. |
| `notifications.empty.unread` | Je hebt alles gelezen. |
| `notifications.otherOrg` | Bij {orgName} zijn er ook nieuwe meldingen. |
| `notifications.gone` | Dit bestaat niet meer, of je kunt er niet meer bij. |

### De zinnen per soort

Een melding bevat een soort en een verwijzing. De zin maakt de app, met wat de gebruiker mag zien.

| Sleutel | Tekst |
|---|---|
| `notification.booking.invited` | {orgName} nodigt je uit voor {projectName} |
| `notification.booking.accepted` | {name} heeft de klus op {projectName} geaccepteerd |
| `notification.booking.declined` | {name} heeft de klus op {projectName} afgewezen |
| `notification.booking.cancelled` | De klus op {projectName} is geannuleerd |
| `notification.booking.withdrew` | {name} heeft zich teruggetrokken uit {projectName} |
| `notification.booking.proposal` | {name} stelt andere afspraken voor bij {projectName} |
| `notification.booking.message` | Een bericht van {name} bij {projectName} |
| `notification.project.changed` | {projectName} is gewijzigd: de naam, de locatie of de periode |
| `notification.dossier.ready` | Het dossier van {name} is klaar om af te ronden |
| `notification.dossier.locked` | Je dossier bij {orgName} is vastgelegd |
| `notification.dossier.withdrawn` | Je dossier bij {orgName} is ingetrokken |
| `notification.dossier.documentsReminder` | {orgName} vraagt je mensen de documenten voor {projectName} te tekenen |
| `notification.signature.requested` | {orgName} vraagt je om {document} te tekenen |
| `notification.signature.signed` | {name} heeft {document} getekend |
| `notification.signature.declined` | {name} tekent {document} niet |
| `notification.document.withdrawn` | {document} is ingetrokken |
| `notification.connection.invited` | {name} wil met je kennismaken |
| `notification.connection.accepted` | {name} staat nu in je netwerk |
| `notification.connection.ended` | {name} heeft de relatie beeindigd |
| `notification.terms.proposed` | {name} doet een voorstel voor een vaste afspraak |
| `notification.terms.signed` | Jullie vaste afspraak met {name} is getekend |
| `notification.inquiry.received` | {orgName} vraagt wat je kan |
| `notification.inquiry.answered` | {name} heeft geantwoord op {inquiryName} |
| `notification.inquiry.assigned` | Je bent toegewezen op {projectName} |
| `notification.inquiry.notThisTime` | {orgName}: dit keer niet. Je dagen zijn weer vrij |
| `notification.inquiry.closed` | De uitvraag van {orgName} is gesloten |
| `notification.deadline.certificate` | {certificate} verloopt op {date} |
| `notification.deadline.certificateOther` | {certificate} van {name} verloopt op {date} |
| `notification.deadline.intake` | Je intake verloopt op {date} |
| `notification.deadline.abroad` | {item} voor {country}: indienen voor {date} |
| `notification.deadline.inquiry` | De termijn van {inquiryName} loopt af op {date} |
| `notification.deadline.response` | Reageren op {projectName} kan tot {date} |
| `notification.deadline.dossierOpen` | {projectName} begint over twee dagen en er staat nog iets open |
| `notification.role.requirement` | {orgName} vraagt voor je rol op {projectName} nu ook {certificate} |
| `notification.account.memberJoined` | {name} heeft je uitnodiging geaccepteerd |
| `notification.account.roleChanged` | Je bent nu {role} bij {orgName} |
| `notification.account.terms` | Er is een nieuwe versie van de voorwaarden |
| `notification.export.ready` | Je export staat klaar |
| `notification.copy.ready` | De kopie van je gegevens staat klaar |

---

## 4. Meldingsvoorkeuren (H5)

| Sleutel | Tekst |
|---|---|
| `notifSettings.title` | Meldingen |
| `notifSettings.lead` | In de app zie je alles. Hier kies je wat je ook per mail krijgt. |
| `notifSettings.byMail` | Per mail |
| `notifSettings.group.booking` | Klus |
| `notifSettings.group.dossier` | Dossier en documenten |
| `notifSettings.group.network` | Netwerk en afspraken |
| `notifSettings.group.inquiry` | Uitvraag |
| `notifSettings.group.account` | Account |
| `notifSettings.group.deadline` | Termijnen |
| `notifSettings.group.signing` | Verzoeken om te tekenen |
| `notifSettings.always` | Altijd per mail |
| `notifSettings.deadline.why` | Een certificaat dat verloopt of een termijn in het buitenland kan niet wachten tot je inlogt. |
| `notifSettings.signing.why` | Een ander wacht op je handtekening. |
| `notifSettings.saved` | Opgeslagen |
| `notifSettings.bothOrgs` | Deze keuzes gelden voor jou, bij elke onderneming waarvoor je werkt. |
| `notifSettings.noAds` | Kordis mailt alleen over wat er in je account gebeurt. Nieuws over Kordis krijg je alleen als je je daar apart voor aanmeldt. |

### Bij het bouwen erbij (3.3)

Soorten die de functies van M2 al schrijven en die hierboven nog geen zin hadden, het getal op de bel met een enkelvoud (ARCHITECTUUR 3.2), en wat de pagina en het paneel nog nodig hebben (ARCHITECTUUR 3.84). `notifications.bell` krijgt een enkelvoud: `notifications.bell_one` en `notifications.bell_other`.

| Sleutel | Tekst |
|---|---|
| `notifications.bell_one` | {count} ongelezen melding |
| `notifications.bell_other` | {count} ongelezen meldingen |
| `notifications.bellNone` | Meldingen, niets ongelezen |
| `notifications.panel.title` | Meldingen |
| `notifications.panel.unread` | {count} ongelezen |
| `notifications.panel.allRead` | Alles gelezen |
| `notifications.deadlineMark` | Termijn |
| `notifications.yesterday` | Gisteren |
| `notifications.more` | Oudere meldingen |
| `notifications.unnamedInquiry` | je uitvraag |
| `notification.booking.reminder` | {orgName} wacht op je antwoord voor {projectName} |
| `notification.terms.agreed` | {name} gaat akkoord met het voorstel voor de afspraken |
| `notification.terms.declined` | {name} gaat niet akkoord met het voorstel voor de afspraken |
| `notification.terms.ended` | De vaste afspraak met {name} is gestopt |
| `notification.connection.declined` | {name} gaat niet in op de kennismaking |
| `notification.inquiry.cancelled` | De uitvraag van {orgName} is ingetrokken |
| `notification.deadline.abroadOther` | {item} voor {name}: indienen voor {date} |
| `notification.account.memberDeclined` | {name} heeft je uitnodiging afgewezen |
| `notification.account.linkRequested` | {name} vraagt een nieuwe link voor je uitnodiging |

---

## 5. Agenda koppelen (H6)

| Sleutel | Tekst |
|---|---|
| `calendar.title` | Agenda koppelen |
| `calendar.create` | Maak een adres |
| `calendar.address.title` | Je adres |
| `calendar.address.once` | Je ziet dit adres een keer. Kopieer het nu. Ben je het kwijt, dan maak je een nieuw. |
| `calendar.address.copy` | Kopieer |
| `calendar.address.copied` | Gekopieerd |
| `calendar.address.copyFailed` | Kopieren lukt niet. Neem het adres met de hand over. |
| `calendar.address.secret` | Dit adres is als een wachtwoord: wie het heeft, ziet je klussen. Deel het niet. |
| `calendar.exists` | Er is een adres sinds {date}. |
| `calendar.lastFetched` | Voor het laatst opgehaald op {date}. |
| `calendar.neverFetched` | Nog niet opgehaald. |
| `calendar.renew` | Nieuw adres maken |
| `calendar.renew.body` | Het oude adres werkt daarna niet meer. Je voegt het nieuwe opnieuw toe aan je agenda. |
| `calendar.disable` | Uitzetten |
| `calendar.disabled` | Het adres werkt niet meer. |
| `calendar.how.title` | Zo voeg je het toe |
| `calendar.how.google` | Google Agenda |
| `calendar.how.apple` | Apple Agenda |
| `calendar.how.outlook` | Outlook |
| `calendar.contains.title` | Wat erin staat |
| `calendar.delay` | Je agenda bepaalt zelf hoe vaak hij ophaalt. Bij sommige agenda's duurt het een paar uur voor een nieuwe klus erin staat. |
| `calendar.project` | Voor een project maak je een eigen adres vanaf het project. |

De drie stappen per agenda schrijven we bij het bouwen, met de agenda's ernaast. De menu's van Google, Apple en Outlook veranderen te vaak om ze nu vast te leggen.

### Bij het bouwen erbij (3.4)

De drie stappen per agenda, op 24-12-2026 nagelezen op de hulppagina's van Google, Apple en Microsoft. Google voegt een agenda via een adres alleen op een computer toe; daarna staat hij ook op de telefoon. Outlook zegt dat bijwerken meestal elke drie tot zes uur gebeurt en langer dan een dag kan duren. Daarbij de teksten in de agenda zelf, die de functie `ical-feed` gebruikt (in `_shared/mail/nl.json` onder `shared`), het venster op een project (E4) en de link op de agenda (G1). `agenda.calendar.link` hoort bij de agenda (G1 3).

| Sleutel | Tekst |
|---|---|
| `calendar.how.google.step1` | Open Google Agenda op een computer. In de app op je telefoon kan dit niet. |
| `calendar.how.google.step2` | Klik links naast Andere agenda's op het plusteken en kies Via URL. |
| `calendar.how.google.step3` | Plak het adres en klik op Agenda toevoegen. Daarna staat de agenda ook op je telefoon. |
| `calendar.how.apple.step1` | Open op je iPhone of iPad de Agenda-app en tik op Agenda's. |
| `calendar.how.apple.step2` | Voeg een agenda toe en kies Voeg agenda met abonnement toe. |
| `calendar.how.apple.step3` | Plak het adres, tik op Zoek en bewaar de agenda. |
| `calendar.how.outlook.step1` | Open Outlook op internet en ga naar je agenda. |
| `calendar.how.outlook.step2` | Kies Agenda toevoegen en daarna Abonneren via web. |
| `calendar.how.outlook.step3` | Plak het adres, geef de agenda een naam en kies Importeren. |
| `calendar.renew.title` | Nieuw adres maken? |
| `calendar.renew.confirm` | Maak een nieuw adres |
| `calendar.disable.title` | Adres uitzetten? |
| `calendar.disable.body` | Het adres werkt daarna niet meer. Je klussen verdwijnen bij het volgende ophalen uit je eigen agenda. |
| `calendar.project.title` | Dit project in je agenda |
| `calendar.project.lead` | Iedereen die een klus op dit project heeft geaccepteerd, met zijn rol en zijn dagen, in je eigen agenda. Het adres is van jou: een collega maakt zijn eigen. |
| `calendar.feed.name` | Kordis |
| `calendar.feed.job` | Klus voor {orgName}. |
| `calendar.feed.openJob` | Bekijk de klus in Kordis: {url} |
| `calendar.feed.openProject` | Bekijk het project in Kordis: {url} |
| `agenda.calendar.link` | Zet je klussen in je eigen agenda |

---

## 6. Na te lopen

1. **De zinnen van de meldingen** dekken de soorten die het paginadocument noemt. De lijst van soorten staat in de database. Bij het bouwen leggen we ze naast elkaar.
2. **Geen zin van een melding noemt een prijs of een uitkomst.** Lees ze daarop na als er een bijkomt.
3. **De stappen per agenda** ontbreken met opzet.

*Volgend deel: de mails.*
