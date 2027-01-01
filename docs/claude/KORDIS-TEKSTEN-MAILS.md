# KORDIS-TEKSTEN, deel 3: de mails

**Versie:** 1.1 (concept) | **Datum:** 27-12-2026 | **Status:** ter beoordeling. 1.1: Uitvragen (U.1, hoofdstuk 8c)

Alle mails die Kordis verstuurt, met het onderwerp, de tekst en de knop. De mails zijn afgeleid uit de paginadocumenten, de meldingen in `claude/KORDIS-TEKSTEN-APP-M3.md` en de functies in DATABASE hoofdstuk 12.

---

## 0. Regels voor elke mail

1. **Het onderwerp is de titel van de pagina waar de knop heen gaat.** De mail en de pagina zeggen hetzelfde.
2. **De eerste regel zegt waar het over gaat.**
3. **Een knop, met een werkwoord.** Onder de knop staat tot wanneer de link geldig is, als hij verloopt.
4. **Nooit een prijs en nooit een uitkomst in een mail.** Er staat dat een dossier is vastgelegd, niet wat eruit kwam. Er staat dat er afspraken zijn, niet welke.
5. **Geen namen van anderen** dan de afzender en de ontvanger.
6. **Wie Kordis niet kent, krijgt een zin uitleg** onderaan: wat Kordis is, en dat het voor zzp'ers gratis is.
7. **De mail komt van ons eigen adres**, met de naam van de afzender in de tekst en niet in het adres.
8. **Onderaan elke mail uit de app** een link naar Meldingsvoorkeuren. Bij een termijn en een verzoek om te tekenen staat dat die altijd per mail komen.
9. **Geen nieuws en geen reclame** in een mail uit de app.
10. **Herinneren:** een keer na drie dagen en een keer twee dagen voor de link verloopt. Niet vaker. Een herinnering met de hand: hooguit een per dag.
11. **Bundelen:** gebeurtenissen van dezelfde soort binnen een uur worden een mail. Termijnen en verzoeken om te tekenen gaan altijd meteen.

De vaste voettekst:

| Sleutel | Tekst |
|---|---|
| `mail.footer.what` | Kordis legt vast wat opdrachtgevers en zzp'ers met elkaar afspreken. Voor zzp'ers is het gratis. |
| `mail.footer.who` | Kordis is een handelsnaam van Meers EventSupport. |
| `mail.footer.settings` | Kies welke mails je krijgt |
| `mail.footer.terms` | Voorwaarden |
| `mail.footer.privacy` | Privacyverklaring |
| `mail.footer.always` | Deze mail krijg je altijd, omdat er een termijn aan hangt of iemand op je wacht. |
| `mail.footer.notYou` | Is deze mail niet voor jou bedoeld? Dan hoef je niets te doen. |
| `mail.validUntil` | Deze link is geldig tot {date}. |

---

## 1. De site

| Sleutel | Onderwerp | Tekst | Knop |
|---|---|---|---|
| `mail.contact.confirm` | Je bericht is binnen | We hebben je vraag ontvangen. We reageren binnen {term}. | geen |
| `mail.contact.internal` | Nieuwe vraag: {name} | Er is een vraag binnengekomen via Contact. | geen |
| `mail.pilot.confirm` | Je aanmelding is binnen | We hebben je bericht ontvangen. We reageren binnen {term}. | geen |
| `mail.pilot.internal` | Nieuwe aanmelding: {name} | Er is een aanmelding binnengekomen via de site. | geen |
| `mail.form.field.name` | | Naam | |
| `mail.form.field.email` | | E-mailadres | |
| `mail.form.field.company` | | Bedrijfsnaam | |
| `mail.form.field.kind` | | Ik ben | |
| `mail.form.field.volume` | | Zzp'ers per jaar | |
| `mail.form.field.message` | | Bericht | |
| `mail.pilot.kind.company` | | een bedrijf dat inhuurt | |
| `mail.pilot.kind.worker` | | een zzp'er | |
| `mail.pilot.kind.both` | | allebei | |
| `mail.pilot.volume.small` | | 1 tot 5 | |
| `mail.pilot.volume.medium` | | 6 tot 20 | |
| `mail.pilot.volume.large` | | meer dan 20 | |
| `mail.form.empty` | | niet ingevuld | |
| `mail.newsletter.confirm` | Bevestig je aanmelding | Je hebt je aangemeld voor nieuws van Kordis. Bevestig je e-mailadres, dan staat je aanmelding. Deed je dit niet zelf, dan hoef je niets te doen. | Aanmelding bevestigen |
| `mail.newsletter.footer` | | Je krijgt deze mail omdat je je hebt aangemeld. Afmelden kan met een klik. | Afmelden |

De mail aan ons noemt de velden van het formulier met de labels hierboven, bij een vraag en bij een aanmelding. `{term}` is `site.contact.term` uit TEKSTEN-SITE 8, zodat de termijn op een plek staat (ARCHITECTUUR 3.23).

---

## 2. Account

| Sleutel | Onderwerp | Tekst | Knop |
|---|---|---|---|
| `mail.auth.confirm` | Bevestig je e-mailadres | Je hebt een account gemaakt bij Kordis. Bevestig je e-mailadres om verder te gaan. | E-mailadres bevestigen |
| `mail.auth.exists` | Je hebt al een account | Iemand probeerde een account te maken met dit e-mailadres. Je hebt er al een. Was jij het, log dan in. Was jij het niet, dan hoef je niets te doen. | Inloggen |
| `mail.auth.reset` | Kies een nieuw wachtwoord | Je hebt gevraagd om een nieuw wachtwoord. De link is een uur geldig. Vroeg je hier niet om, dan hoef je niets te doen. Je wachtwoord blijft dan zoals het is. | Nieuw wachtwoord kiezen |
| `mail.auth.passwordChanged` | Je wachtwoord is gewijzigd | Het wachtwoord van je account is zojuist gewijzigd. Op andere apparaten ben je uitgelogd. Deed je dit niet zelf, kies dan meteen een nieuw wachtwoord en neem contact met ons op. | Nieuw wachtwoord kiezen |
| `mail.auth.emailNew` | Bevestig je nieuwe e-mailadres | Je wilt dit adres gebruiken voor je account bij Kordis. Bevestig het, dan is de wijziging klaar. | E-mailadres bevestigen |
| `mail.auth.emailOld` | Je e-mailadres wordt gewijzigd | Het e-mailadres van je account wordt gewijzigd in {email}. Deed je dit niet zelf, neem dan contact met ons op. | geen |
| `mail.invite.pilot` | Welkom bij de pilot van Kordis | Je bent uitgenodigd om mee te doen aan de pilot. Je gebruikt Kordis tot oktober 2027 voor je echte klussen. | Maak je account |
| `mail.invite.member` | {inviter} nodigt je uit bij {orgName} | {inviter} wil dat je meewerkt in Kordis, als {role}. | Uitnodiging bekijken |
| `mail.member.declined` | {email} heeft je uitnodiging niet geaccepteerd | De uitnodiging is ingetrokken. | Naar Team en rollen |
| `mail.member.roleChanged` | Je bent nu {role} bij {orgName} | Je rol bij {orgName} is gewijzigd. | Naar Kordis |
| `mail.member.removed` | Je toegang tot {orgName} is ingetrokken | Je kunt niet meer bij {orgName} in Kordis. Wat je hebt gedaan, blijft staan met je naam. Een eigen onderneming in Kordis houd je. | geen |
| `mail.owner.transferred` | Je bent nu eigenaar van {orgName} | {name} heeft het eigenaarschap van {orgName} aan je overgedragen. | Naar Instellingen |
| `mail.link.requested` | {name} vraagt een nieuwe link | De link die je stuurde is verlopen. {name} vraagt om een nieuwe. | Opnieuw versturen |

---

## 3. Netwerk en afspraken

| Sleutel | Onderwerp | Tekst | Knop |
|---|---|---|---|
| `mail.intro.toWorker` | {orgName} wil met je kennismaken in Kordis | {name} van {orgName} nodigt je uit. Na het accepteren staan jullie in elkaars netwerk, en kan {orgName} je uitvragen en klussen sturen. | Uitnodiging bekijken |
| `mail.intro.toCompany` | {name} stuurt je zijn voorwaarden | {name} van {orgName} stuurt je zijn prijs en voorwaarden via Kordis. Het is zijn aanbod en nog geen afspraak. | Voorwaarden bekijken |
| `mail.intro.fromWorker` | {name} wil met je kennismaken in Kordis | {name} van {orgName} nodigt je uit. Na het accepteren staan jullie in elkaars netwerk, en kunnen jullie {name} uitvragen en klussen sturen. | Uitnodiging bekijken |
| `mail.intro.accepted` | {name} staat nu in je netwerk | {name} heeft je uitnodiging geaccepteerd. | Naar {name} |
| `mail.intro.declined` | {name} heeft je uitnodiging niet geaccepteerd | De uitnodiging is vervallen. | geen |
| `mail.terms.proposed` | {name} doet een voorstel voor een vaste afspraak | Er ligt een voorstel voor je klaar. Je ziet wat er anders is dan het vorige. | Voorstel bekijken |
| `mail.terms.agreed` | Jullie afspraak kan worden getekend | {name} en jij hebben hetzelfde staan. | Naar de afspraak |
| `mail.terms.signed` | Jullie vaste afspraak is getekend | {name} en jij hebben allebei getekend. De afspraak staat klaar bij elke volgende klus. | Afspraak bekijken |
| `mail.terms.ended` | {name} heeft een vaste afspraak beeindigd | De afspraak geldt niet meer voor nieuwe klussen. Lopende klussen houden hun afspraak. | Naar {name} |
| `mail.connection.ended` | {name} heeft de relatie beeindigd | Jullie staan niet meer in elkaars netwerk. Wat is vastgelegd, blijft te lezen. | geen |

---

## 4. De klus

| Sleutel | Onderwerp | Tekst | Knop |
|---|---|---|---|
| `mail.job.invite` | {orgName} nodigt je uit voor {projectName} | {name} van {orgName} nodigt je uit voor een klus van {from} tot en met {to}. Bekijk de klus en de afspraken, en zeg of je het doet. Reageren kan tot {deadline}. | Klus bekijken |
| `mail.job.inviteFast` | {orgName} nodigt je uit voor {projectName} | {name} van {orgName} nodigt je uit voor een klus van {from} tot en met {to}. De opdrachtbevestiging staat al klaar: je accepteert en tekent in een keer. | Klus bekijken |
| `mail.job.reminder` | Herinnering: {orgName} wacht op je antwoord voor {projectName} | Je hebt nog niet gereageerd. Reageren kan tot {deadline}. | Klus bekijken |
| `mail.job.accepted` | {name} heeft de klus op {projectName} geaccepteerd | {name} heeft de klus en de afspraken bevestigd. | Naar het project |
| `mail.job.declined` | {name} heeft de klus op {projectName} afgewezen | {name} doet deze klus niet. | Naar het project |
| `mail.job.proposal` | {name} stelt andere afspraken voor bij {projectName} | Er ligt een voorstel voor je klaar. Je ziet wat er anders is. | Voorstel bekijken |
| `mail.job.cancelled` | Je klus op {projectName} is geannuleerd | {orgName} heeft de klus geannuleerd. Open verzoeken om te tekenen zijn vervallen. | Klus bekijken |
| `mail.job.withdrew` | {name} heeft zich teruggetrokken uit {projectName} | {name} kan toch niet. Zijn bericht staat bij de klus. | Naar het project |
| `mail.job.changed` | {projectName} is gewijzigd | {orgName} heeft de naam, de locatie of de periode van het project aangepast. Jouw klus en je afspraken zijn niet veranderd. | Klus bekijken |
| `mail.job.requirement` | {orgName} vraagt nu ook {certificate} | Voor je rol op {projectName} is een vereist certificaat toegevoegd. | Klus bekijken |
| `mail.job.remindTodo` | {orgName} wacht nog op iets van je voor {projectName} | Voor je klus is nog iets nodig. Op de pagina van de klus staat wat. | Bekijk wat er nodig is |
| `mail.job.message` | Een bericht van {name} bij {projectName} | Er is een nieuw bericht bij je klus. | Bericht lezen |

De reden van een annulering en de tekst van een bericht staan niet in de mail. Ze staan op de pagina.

---

## 5. Dossier en tekenen

| Sleutel | Onderwerp | Tekst | Knop |
|---|---|---|---|
| `mail.sign.request` | {orgName} vraagt je om te tekenen | {orgName} vraagt je om {document} te lezen en te tekenen. Dat kan zonder in te loggen. | Lezen en tekenen |
| `mail.sign.requestLocked` | {orgName} vraagt je om te tekenen | Je dossier voor {projectName} is vastgelegd. {orgName} vraagt je om de opdrachtbevestiging te lezen en te tekenen. Daarna lees je in Kordis hetzelfde dossier als {orgName}. | Lezen en tekenen |
| `mail.sign.reminder` | Herinnering: {orgName} wacht op je handtekening | Je hebt {document} nog niet getekend. | Lezen en tekenen |
| `mail.sign.signed` | {name} heeft {document} getekend | Het document is nu door iedereen getekend. | Document bekijken |
| `mail.sign.declined` | {name} tekent {document} niet | {name} heeft aangegeven niet te tekenen. De reden staat bij het document. | Document bekijken |
| `mail.dossier.documentsReminder` | Herinnering: documenten voor {projectName} | {orgName} wacht nog op de handtekening van {names} onder de documenten voor {projectName}. Vraag je ze dat te doen? | Naar de klus |
| `mail.sign.withdrawn` | {document} is ingetrokken | {orgName} heeft het document ingetrokken. Je hoeft niets meer te tekenen. | geen |
| `mail.dossier.ready` | Het dossier van {name} is klaar om af te ronden | {name} heeft geaccepteerd en alles wat nodig is, is er. | Afronden |
| `mail.dossier.withdrawn` | Je dossier bij {orgName} is ingetrokken | {orgName} heeft het dossier voor {projectName} ingetrokken. De reden staat bij je klus. | Klus bekijken |

---

## 6. De uitvraag

| Sleutel | Onderwerp | Tekst | Knop |
|---|---|---|---|
| `mail.inquiry.received` | {orgName} vraagt wat je kan | {name} van {orgName} stuurt je een lijst met {count} projecten. Zeg per project of je kan. {orgName} koppelt terug voor {date}. | Uitvraag bekijken |
| `mail.inquiry.reminder` | Herinnering: {orgName} wacht op je antwoord | Je hebt nog niet geantwoord op de uitvraag. Dat kan tot {date}. | Uitvraag bekijken |
| `mail.inquiry.answers` | {count} nieuwe antwoorden op {inquiryName} | Er zijn nieuwe antwoorden binnen. | Antwoorden bekijken |
| `mail.inquiry.assigned` | Je bent toegewezen op {projectName} | {orgName} heeft je toegewezen. Je ja op de uitvraag was je akkoord: de klus staat voor je klaar. | Klus bekijken |
| `mail.inquiry.notThisTime` | {orgName}: dit keer niet | Voor {projectName} gaat het dit keer niet door. Je dagen zijn weer vrij. | geen |
| `mail.inquiry.closed` | De uitvraag van {orgName} is gesloten | Voor de projecten waarop je niet bent toegewezen, zijn je dagen weer vrij. | Uitvraag bekijken |
| `mail.inquiry.cancelled` | {orgName} heeft de uitvraag ingetrokken | De uitvraag vervalt. Je dagen zijn weer vrij. Klussen die al zijn toegewezen, blijven staan. | geen |

De mails van dit hoofdstuk vervallen in U.8. De uitvraag aan het hele netwerk heeft de mails `mail.ask.*` (hoofdstuk 8c).

---

## 7. Termijnen

Deze mails komen altijd, ook als iemand mail voor een groep heeft uitgezet.

| Sleutel | Onderwerp | Tekst | Knop |
|---|---|---|---|
| `mail.deadline.certificate` | {certificate} verloopt op {date} | Je hebt een klus waarvoor dit certificaat gevraagd wordt. Voeg het nieuwe toe aan je paspoort als je het hebt. | Naar je paspoort |
| `mail.deadline.certificateOther` | Een certificaat van {name} verloopt op {date} | {name} staat op {projectName}. Het certificaat {certificate} verloopt voor of tijdens de klus. | Naar het project |
| `mail.deadline.intake` | Je ondernemers-intake verloopt op {date} | Loop je antwoorden na. Dat kost een paar minuten, en je vorige antwoorden staan erbij. | Intake nalopen |
| `mail.deadline.abroad` | {item} voor {country}: indienen voor {date} | Voor je klus op {projectName} moet dit voor {date} geregeld zijn. | Klus bekijken |
| `mail.deadline.abroadOther` | {item} voor {name}: indienen voor {date} | Voor de klus van {name} op {projectName} loopt een termijn af. | Naar Buitenland |
| `mail.deadline.inquiry` | De termijn van {inquiryName} loopt af op {date} | Tot die dag houden mensen hun dagen voor je vast. Daarna zijn ze weer vrij. | Antwoorden bekijken |
| `mail.deadline.dossierOpen` | {projectName} begint over twee dagen | Bij de dossiers van {projectName} staat nog iets open: een dossier dat nog niet rond is, of een document dat nog getekend moet worden. | Naar de dossiers |
| `mail.deadline.pilot` | De pilot loopt af op {date} | Tot die dag kost Kordis niets. Daarna kun je alles blijven lezen en exporteren, en beslis je zelf of je doorgaat. Er gaat niets vanzelf over in een abonnement. | Naar Modules en abonnement |

`mail.deadline.inquiry` vervalt in U.8. Een ja die bijna vervalt, is `mail.ask.lapsing` (hoofdstuk 8c).

---

## 8. Gegevens

| Sleutel | Onderwerp | Tekst | Knop |
|---|---|---|---|
| `mail.export.ready` | Je export staat klaar | De bundels die je vroeg, staan klaar in Kordis. | Export ophalen |
| `mail.copy.ready` | De kopie van je gegevens staat klaar | Je kunt hem zeven dagen ophalen. | Kopie ophalen |
| `mail.delete.requested` | Je account wordt verwijderd op {date} | Je hebt gevraagd om je account te verwijderen. Tot {date} kun je dat terugdraaien. | Toch niet verwijderen |
| `mail.delete.done` | Je account is verwijderd | Je paspoort, certificaten, intake en voorwaarden zijn weg. Vastgelegde dossiers en getekende documenten waarin je voorkomt, blijven bij de andere partij. | geen |
| `mail.support.granted` | Je hebt Kordis toestemming gegeven om mee te kijken | Tot {date} mogen wij meekijken. Wat we openen, zie je in Gegevens en privacy. Intrekken kan op elk moment. | Naar Gegevens en privacy |

Sinds 2.18 gaan `mail.copy.ready`, `mail.delete.requested` en `mail.delete.done`. `mail.delete.done` gaat naar het oude adres, zonder knop en zonder link naar de instellingen: het account bestaat dan niet meer. `mail.support.granted` gaat nog niet: toestemming geven is in 2.18 een functie in de database zonder mail, en de pagina laat het meteen zien.

---

## 8a. Meldingen over regels en bronnen (B.6)

| Sleutel | Onderwerp | Tekst | Knop |
|---|---|---|---|
| `mail.report.answered` | Antwoord op je melding over {subject} | Je meldde dat iets niet meer klopte bij {subject}. Dit is wat we vonden: | geen |

Onder de tekst staat ons antwoord, zoals we het in het beheer schreven (T2). Een melding verandert zelf niets: komt er een nieuwe versie, dan zegt het antwoord dat.

## 8b. Planning (P.3)

De mails van Planning in de kern (BOUWPLAN fase MP). De teksten in de app staan in `claude/KORDIS-TEKSTEN-APP-MPA.md` en `claude/KORDIS-TEKSTEN-APP-MPB.md`. De regels van hoofdstuk 0 gelden. Daarbij: een shift staat in een mail als de naam, de dag en de tijden; nooit een prijs, een toeslag of een uitkomst; nooit een reden van afmelden; nooit de tekst van een bericht of wat iemand in een terugblik koos; en een mail van crew leveren zegt nooit wie zzp'er is. Het onderwerp zegt hetzelfde als de melding over hetzelfde (TEKSTEN-APP-MPB 4).

`{shift}` is overal de naam van de shift met de dag, zoals opbouw op 3 maart. Noemt een mail een shift, dan staan de tijden onder de tekst met `mail.shift.row`, met de dag erboven. In `mail.shift.row` en `mail.shift.row.nextDay` is `{shift}` alleen de naam.

### De kant van de zzp'er en de medewerker

De groep in Meldingsvoorkeuren staat erbij (G3 10, H5 10). Een shift staat in een mail als de naam van de shift, de dag en de tijden. Nooit een prijs, een toeslag of een uitkomst, en nooit een reden van afmelden.

#### De klus en de uitvraag

| Sleutel | Onderwerp | Tekst | Knop |
|---|---|---|---|
| `mail.job.inviteShifts` | {orgName} nodigt je uit voor {projectName} | {name} van {orgName} nodigt je uit voor een klus met shifts, van {from} tot en met {to}. Bekijk de shifts en de afspraken, en zeg per shift of je komt. Reageren kan tot {deadline}. | Klus bekijken |
| `mail.inquiry.receivedShifts` | {orgName} vraagt wat je kan | {name} van {orgName} stuurt je een uitvraag voor {projects}. Zeg per regel of je kan. {orgName} koppelt terug voor {date}. | Uitvraag bekijken |
| `mail.inquiry.assignedShifts` | Je bent toegewezen op {projectName} | {orgName} heeft je toegewezen op shifts waarop je ja zei. Je ja was je akkoord: de klus staat voor je klaar. Shifts waarop je niet bent toegewezen, zijn weer vrij. | Klus bekijken |

`mail.inquiry.receivedShifts` en `mail.inquiry.assignedShifts` vervallen in U.8: ze worden `mail.ask.new` en `mail.ask.approved` (hoofdstuk 8c).

`mail.job.inviteShifts` is voor een klus met shifts: uit Inhuur (J2), uit Inplannen op E12, en uit een crewaanvraag (`create-sub-booking`, J12), waar `{orgName}` de leverancier is. Hij hoort bij de groep Klus. `mail.job.invite` blijft voor een klus zonder shifts, en `mail.job.inviteFast` volstaat ook met shifts: de snelle route neemt alle shifts tegelijk. `{projects}` zijn de namen van de projecten in de uitvraag, met en tussen de laatste twee. Een regel van de uitvraag is een shift of een dag (D4). De uitvraag hoort bij de groep Uitvraag.

#### Shifts

| Sleutel | Onderwerp | Tekst | Knop |
|---|---|---|---|
| `mail.shift.changed` | Nieuwe tijden voor je shift op {projectName} | {orgName} heeft een shift gewijzigd die je accepteerde. Tot je antwoordt, gelden de oude tijden. Antwoorden kan tot de shift begint. | Nieuwe tijden bekijken |
| `mail.shift.changedMany` | Nieuwe tijden voor je shifts op {projectName} | {orgName} heeft {count} shifts gewijzigd die je accepteerde. Tot je antwoordt, gelden de oude tijden. Antwoorden kan tot een shift begint. | Nieuwe tijden bekijken |
| `mail.shift.added` | {orgName} vraagt je voor meer shifts op {projectName} | {orgName} vraagt je ook voor de shifts hieronder, bij je klus. Zeg per shift of je komt. Je afspraken blijven zoals ze zijn. | Shifts bekijken |
| `mail.shift.confirmed` | De planning van {projectName} is bevestigd | {orgName} heeft de planning bevestigd. In je agenda staan je shifts nu als Bevestigd. | Naar je agenda |
| `mail.shift.proposalAccepted` | {orgName} is akkoord met je voorstel voor {projectName} | {orgName} is akkoord met je voorstel over dagen en tijden. Je shifts zijn aangepast. | Klus bekijken |
| `mail.shift.proposalDeclined` | {orgName} is niet akkoord met je voorstel voor {projectName} | {orgName} is niet akkoord met je voorstel over dagen en tijden. De shifts staan weer zoals ze waren. | Klus bekijken |
| `mail.shift.proposalBack` | {orgName} stelt andere dagen of tijden voor bij {projectName} | Er ligt een voorstel voor je klaar. Je ziet het naast wat je zelf voorstelde. | Voorstel bekijken |
| `mail.shift.row` | | {shift}, {start} tot {end} | |
| `mail.shift.row.nextDay` | | {shift}, {start} tot {end} de volgende dag | |
| `mail.shift.field.was` | | Was | |
| `mail.shift.field.becomes` | | Wordt | |

Onder de tekst van `mail.shift.changed` en `mail.shift.changedMany` staat per shift de dag met `mail.shift.row`, en daaronder Was en Wordt met de tijden. Onder de tekst van `mail.job.inviteShifts` en `mail.shift.added` staan de shifts zo ook, een regel per shift met de dag ervoor. `changedMany` is de gebundelde mail (TEKSTEN-MAILS 0, regel 11), voor twee of meer shifts. De knop van `mail.shift.confirmed` gaat naar de agenda (G1), zoals de melding (G3 10); hij geldt ook voor een medewerker. De rest van dit blok gaat naar de klus (D2 zonder account, F4 met). Alles hier hoort bij de groep Planning.

#### Een herinnering en een vervallen shift

Twee mails aan de zzp'er die D2, F4 en J2 vragen: de herinnering bij Herinner op een gewijzigde shift (J2 4), en een shift die van zijn klus gaat (G3 10, J2 4).

| Sleutel | Onderwerp | Tekst | Knop |
|---|---|---|---|
| `mail.shift.changedReminder` | Herinnering: {orgName} wacht op je antwoord over nieuwe tijden | Je hebt nog niet geantwoord op de nieuwe tijden van {shift} bij {projectName}. Antwoorden kan tot de shift begint. | Nieuwe tijden bekijken |
| `mail.shift.removed` | Een shift van je klus op {projectName} is vervallen | {orgName} heeft {shift} van je klus gehaald. Je andere shifts en je afspraken blijven staan. | Klus bekijken |
| `mail.shift.removedMany` | Shifts van je klus op {projectName} zijn vervallen | {orgName} heeft de shifts hieronder van je klus gehaald. Je andere shifts en je afspraken blijven staan. | Klus bekijken |

Onder de tekst van `mail.shift.changedReminder` staan de oude en de nieuwe tijden met Was en Wordt, zoals bij `mail.shift.changed`.

#### Verplaatst of vervallen (O.47b)

Verandert de planning op meer plekken tegelijk (een shift, een dag of het hele project), dan krijgt elke persoon een mail met alles wat er voor hem verandert. Onder de tekst staat per shift Was en Wordt met de dag en de tijden, en bij vervallen de shift met de dag. Het bericht van de planner staat erbij met `mail.change.note`. Wie gevraagd wordt te antwoorden, krijgt de mail altijd. Staat iemand op de ene shift en is hij voor de andere alleen gevraagd, dan staat `mail.change.alsoAsked` onder de knop.

| Sleutel | Onderwerp | Tekst | Knop |
|---|---|---|---|
| `mail.change.ask` | {projectName} is gewijzigd. Kun je dan ook? | {orgName} heeft de planning gewijzigd. Je plek blijft van jou tot je antwoordt. | Nieuwe tijden bekijken |
| `mail.change.invited` | {projectName} is gewijzigd. Kun je dan ook? | {orgName} heeft de planning gewijzigd voordat je antwoordde op je uitnodiging. De nieuwe tijden staan hieronder. | Klus bekijken |
| `mail.change.invited.link` | | Antwoorden kan met de link uit je uitnodiging. | |
| `mail.change.askYes` | {projectName} is gewijzigd. Kun je dan ook? | {orgName} heeft de planning gewijzigd. Je antwoord geldt pas als je het voor de nieuwe tijd geeft. | Opnieuw antwoorden |
| `mail.change.askNo` | {projectName} is gewijzigd. Kun je dan wel? | {orgName} heeft de planning gewijzigd. Je kon eerder niet. Misschien past het nu wel. | Opnieuw antwoorden |
| `mail.change.askOpen` | {projectName} is gewijzigd. Kun je dan? | {orgName} heeft de planning gewijzigd. De nieuwe tijden staan in dezelfde uitvraag. | Antwoorden |
| `mail.change.crew` | {projectName} is gewijzigd. Kunnen je mensen dan? | {orgName} heeft de planning gewijzigd. De plekken blijven van je mensen tot je antwoordt. | Nieuwe tijden bekijken |
| `mail.change.staff` | Je shifts op {projectName} zijn gewijzigd | {orgName} heeft de planning gewijzigd. Dit zijn je nieuwe tijden. | Naar je agenda |
| `mail.change.dropped` | Een shift op {projectName} vervalt | {orgName} heeft een shift laten vervallen. | |
| `mail.change.droppedMany` | Shifts op {projectName} vervallen | {orgName} heeft shifts laten vervallen. | |
| `mail.change.dropped.worker` | | Je andere shifts blijven zoals ze waren. | Klus bekijken |
| `mail.change.dropped.staff` | | Je andere shifts blijven zoals ze waren. | Naar je agenda |
| `mail.change.dropped.asked` | | Je hoeft hier niet meer op te antwoorden. | Uitvraag bekijken |
| `mail.change.dropped.crew` | | Geef het door aan je mensen die erop stonden. | Aanvraag bekijken |
| `mail.change.cancelled` | Je klus op {projectName} gaat niet door | {orgName} heeft de planning gewijzigd. Al je shifts op dit project vervallen. | Klus bekijken |
| `mail.change.cancelled.reason` | | De shifts van deze klus vervallen. | |
| `mail.change.note` | | Bericht van {orgName}: {note} | |
| `mail.change.alsoAsked` | | Een deel van deze shifts staat in een uitvraag. Daar antwoord je in Uitvragen. | |

#### De medewerker en het crewlid

Een medewerker krijgt geen uitnodiging en geen dossier (J6): hij staat er meteen op. Een crewlid in dienst van een leverancier krijgt dezelfde mails, met de leverancier als `{orgName}`. De knop gaat naar Agenda (G1). De shifts staan onder de tekst, zoals bij `mail.shift.changed`.

| Sleutel | Onderwerp | Tekst | Knop |
|---|---|---|---|
| `mail.shift.planned` | Je bent ingepland op {projectName} | {orgName} heeft je ingepland op {projectName}. Je shifts staan hieronder en in je agenda. | Naar je agenda |
| `mail.shift.changedStaff` | Nieuwe tijden voor je shift op {projectName} | {orgName} heeft een shift gewijzigd. De nieuwe tijden staan hieronder en in je agenda. | Naar je agenda |
| `mail.shift.removedStaff` | Een shift op {projectName} is vervallen | {orgName} heeft {shift} weggehaald. Je andere shifts blijven staan. | Naar je agenda |
| `mail.shift.removedStaffMany` | Shifts op {projectName} zijn vervallen | {orgName} heeft de shifts hieronder weggehaald. Je andere shifts blijven staan. | Naar je agenda |

Meldt de planner iemand in Inplannen in een keer af voor meer shifts (3.197), dan krijgt hij een mail: `mail.shift.removedMany` of `mail.shift.removedStaffMany`, met de shifts en hun dag onder de tekst.

`mail.shift.confirmed` geldt ook voor de medewerker en het crewlid.

#### Een vervanger

| Sleutel | Onderwerp | Tekst | Knop |
|---|---|---|---|
| `mail.replacement.proposedChain` | {name} meldt zich af en draagt iemand voor bij {projectName} | {name}, die met jou meekomt, heeft zich afgemeld en draagt een vervanger voor. Bij je klus zie je wie, en kies je Uitnodigen of Dit keer niet. | Klus bekijken |
| `mail.replacement.declined` | {orgName} kiest zelf een vervanger bij {projectName} | Je hebt je afgemeld en iemand voorgedragen. {orgName} kiest dit keer zelf wie je plek overneemt. | Klus bekijken |

### De kant van het bedrijf

De knop gaat naar Inhuur (J2), waar de regel bij Wat op je wacht staat. Eigenaar, planner en de projectleider van het project krijgen deze mails. Alles hoort bij de groep Planning.

| Sleutel | Onderwerp | Tekst | Knop |
|---|---|---|---|
| `mail.shift.proposal` | {name} stelt andere dagen of tijden voor bij {projectName} | Er ligt een voorstel voor je klaar. Je ziet het naast wat je vroeg. | Voorstel bekijken |
| `mail.shift.signedOff` | {name} heeft zich afgemeld voor {shift} bij {projectName} | De plek is weer open. In Inplannen kies je wie hem overneemt. | Naar Inplannen |
| `mail.shift.signedOffMany` | {name} heeft zich afgemeld voor {count} shifts bij {projectName} | De plekken zijn weer open. In Inplannen kies je wie ze overnemen. | Naar Inplannen |
| `mail.shift.signedOffCrew` | Iemand van {supplier} heeft zich afgemeld op {projectName} | {supplier} kiest wie de plek overneemt. In Inplannen zie je de nieuwe naam zodra {supplier} hem geeft. | Naar Inplannen |
| `mail.shift.noAnswer` | {name} heeft niet geantwoord op de nieuwe tijden voor {projectName} | {shift} is begonnen zonder antwoord van {name}. De oude tijden gelden. In Inplannen kies je of {name} de plek houdt. | Naar Inplannen |
| `mail.shift.timesDeclined` | {name} kan niet op de nieuwe tijden van {shift} bij {projectName} | Die shift is van de klus van {name} af, en de plek is weer open. In Inplannen kies je wie hem overneemt. | Naar Inplannen |
| `mail.replacement.proposed` | {name} meldt zich af en draagt iemand voor bij {projectName} | {name} heeft zich afgemeld en draagt een vervanger voor. In Inplannen zie je wie, en kies je Uitnodigen of Dit keer niet. | Naar Inplannen |
| `mail.replacement.proposedMany` | {name} meldt zich af voor {count} shifts en draagt iemand voor bij {projectName} | {name} heeft zich afgemeld en draagt een vervanger voor. In Inplannen zie je wie, en kies je Uitnodigen of Dit keer niet. | Naar Inplannen |

`mail.shift.signedOff` en `signedOffMany` gelden ook als een medewerker zich afmeldt. `mail.shift.signedOffMany` is de gebundelde mail, voor twee of meer shifts. `mail.shift.timesDeclined` hoort bij `notification.shift.timesDeclined`: valt die soort weg (TEKSTEN-APP-MPB 4), dan vervalt deze mail ook.

`mail.replacement.proposed` en `proposedMany` gaan in plaats van `mail.shift.signedOff` als de zzp'er bij het afmelden iemand voordraagt (ARCHITECTUUR 3.139). Wie hij voordraagt, staat niet in de mail; dat zie je in de app.

Aan eigenaar en planner, met de knop naar Inhuur van het project (J2), in de groep Planning. Een mail per project waar hij op stond. Tot het Planbord er is (P.15) gaat de knop naar Inhuur; daarna naar het Planbord (ARCHITECTUUR 3.100):

| Sleutel | Onderwerp | Tekst | Knop |
|---|---|---|---|
| `mail.staff.slotsOpened` | De komende shifts van {name} zijn open | De toegang van {name} tot {orgName} is ingetrokken. De plekken waar hij op stond, zijn weer open. In Inplannen van {projectName} zie je welke het zijn. | Naar Inplannen |

### De chat, berichten en de terugblik

De mails bij de chat van een project (J4), een bericht aan jou (J8) en de terugblik (J9). De chat en de berichten horen bij de groep Berichten, de terugblik bij de groep Planning (H5). Onderaan staat de link naar Meldingsvoorkeuren, zoals bij elke mail die je kunt uitzetten.

Een mail bevat nooit de tekst van een bericht, en nooit wat iemand in een terugblik koos of schreef. Er staat geen prijs en geen uitkomst in.

| Sleutel | Onderwerp | Tekst | Knop |
|---|---|---|---|
| `mail.chat.new` | Nieuwe berichten in de chat van {projectName} | Er staan nieuwe berichten in de chat van {projectName}. Wat er staat, lees je in Kordis. Je krijgt hooguit een mail per uur over deze chat. | Chat lezen |
| `mail.message.new` | Een bericht van {name} | {name} heeft je een bericht gestuurd. Wat er staat, lees je in Kordis. Je krijgt hooguit een mail per uur over dit gesprek. | Bericht lezen |
| `mail.message.toOrg` | Een bericht van {name} voor {orgName} | {name} heeft {orgName} een bericht gestuurd. De eigenaar en de planners van {orgName} lezen het. Wat er staat, lees je in Kordis. Je krijgt hooguit een mail per uur over dit gesprek. | Bericht lezen |
| `mail.review.ask` | Hoe ging het met {name} op {projectName}? | De klus met {name} op {projectName} is voorbij. Zeg hoe het werk ging, op vier vaste onderdelen. Invullen kan tot {date}. Wat {name} schrijft, lees je zodra jullie allebei invulden, of vanaf {date}. | Terugblik invullen |
| `mail.review.askMany` | Terugblik: er zijn {count} klussen voorbij | Zeg per klus hoe het werk ging, op vier vaste onderdelen. Invullen kan tot veertien dagen na de laatste dag van elke klus. | Naar Terugblik |
| `mail.review.readable` | De terugblik van {name} bij {projectName} is te lezen | Wat {name} schreef over de klus op {projectName}, is nu te lezen in Kordis. | Terugblik lezen |
| `mail.review.readableMany` | Er zijn {count} terugblikken te lezen | Er zijn nieuwe terugblikken te lezen bij je klussen. | Naar Terugblik |

`mail.chat.new` gaat naar wie in de chat iets ongelezen heeft, hooguit een per uur per chat, en niet als hij de chat stil zette. De knop gaat naar `/berichten/project/:id`, omdat dat adres voor iedereen werkt (J4 2).

`mail.message.new` gaat naar een persoon: een collega, of de persoon uit het netwerk van een bedrijf. `mail.message.toOrg` gaat naar de eigenaar en de planners als een gesprek van het bedrijf is: met iemand uit zijn netwerk, of met een ander bedrijf (J8 7). `{name}` is de ander zoals Berichten hem noemt: bij een gesprek met een bedrijf de naam van het bedrijf. Hooguit een mail per uur per gesprek, en niet als het gesprek stil staat. Een bericht bij een klus houdt `mail.job.message`, in de groep Klus.

`mail.review.ask` gaat de dag na de laatste gewerkte dag, met de dagelijkse taak (`send-reminders`), naar de zzp'er en bij het bedrijf naar wie de klus verstuurde, of de eigenaar als die geen lid meer is. De knop gaat naar `/terugblik/:id`. Komen er bij een run meer klussen voor dezelfde persoon, dan worden ze samen `mail.review.askMany`, met de knop naar `/terugblik` (hoofdstuk 0 regel 11). `{name}` is de ander bij de klus.

`mail.review.readable` gaat naar de ander zodra de tweede kant verstuurt. Meer binnen een uur worden `mail.review.readableMany`.

### Crew leveren

De mails van crew leveren (J10 tot en met J15). De knop gaat naar de plek van de melding in G3 10. Nooit een prijs of een toeslag, nooit wie zzp'er is, nooit een reden van afmelden, en geen namen van crewleden in een mail aan het bedrijf. `{supplier}` is de naam van de leverancier, zoals in de mails van Inhuur; `{orgName}` het bedrijf dat inhuurt of de leverancier, zoals de tekst zegt.

#### De leverancier en de afspraak

Aan de leverancier horen ze bij de groep Crew leveren, aan wie inhuurt bij de groep Planning (H5).

| Sleutel | Onderwerp | Tekst | Knop |
|---|---|---|---|
| `mail.crew.supplierAdded` | {orgName} heeft je toegevoegd als crew-leverancier | {name} van {orgName} wil crew bij je aanvragen. Accepteer {orgName} bij Mijn opdrachtgevers, dan kan dat. | Naar Mijn opdrachtgevers |
| `mail.crew.supplierAccepted` | {orgName} is nu je crew-leverancier | {name} van {orgName} heeft je uitnodiging geaccepteerd. Vanuit Inplannen kun je nu crew bij {orgName} aanvragen. | Afspraak invullen |
| `mail.crew.supplierInvite` | {orgName} wil crew bij je aanvragen in Kordis | {name} van {orgName} wil via Kordis crew bij je aanvragen. Daarvoor heb je een account voor je bedrijf nodig, met Crew leveren aan. Daarna accepteer je {orgName} bij Mijn opdrachtgevers. | Uitnodiging bekijken |
| `mail.crew.agreementProposed` | {orgName} doet een voorstel voor jullie afspraak | {name} van {orgName} heeft ingevuld wat jullie per rol hebben besproken. Bevestig het, of doe een tegenvoorstel. | Voorstel bekijken |
| `mail.crew.agreementCounter` | {orgName} doet een tegenvoorstel voor jullie afspraak | Er ligt een tegenvoorstel voor je klaar. Je ziet wat er anders is dan het vorige voorstel. | Voorstel bekijken |
| `mail.crew.agreementConfirmed` | Jullie afspraak met {orgName} is bevestigd | De afspraak geldt vanaf {date}. Een bevestigde afspraak verandert niet meer. | Afspraak bekijken |
| `mail.crew.agreementEnding` | Jullie afspraak met {orgName} loopt af op {date} | Daarna geldt hij niet meer voor nieuwe aanvragen. Willen jullie verder, dan maken jullie een nieuwe afspraak. | Afspraak bekijken |

`mail.crew.supplierAdded` gaat naar een onderneming die met Kordis werkt en Crew leveren aan heeft. `mail.crew.supplierAccepted` gaat naar eigenaar en planner van wie inhuurt, met de knop naar Afspraken met crew-leveranciers (J10), waar de afspraak nog leeg is. `mail.crew.supplierInvite` gaat naar een adres zonder zo'n onderneming; tijdens de pilot gaat hij niet, want dan kan alleen een leverancier die al met Kordis werkt (J10 5). Onder de knop staat `mail.validUntil`. `mail.crew.agreementConfirmed` en `mail.crew.agreementEnding` gaan naar beide kanten; `{orgName}` is de ander. `mail.crew.agreementEnding` gaat een maand voor de laatste dag.

#### De aanvraag, aan de leverancier

Groep Crew leveren. De knop gaat naar de aanvraag (J12).

| Sleutel | Onderwerp | Tekst | Knop |
|---|---|---|---|
| `mail.crew.requestNew` | Nieuwe aanvraag van {orgName} voor {projectName} | {name} van {orgName} vraagt crew aan voor {projectName}, van {from} tot en met {to}. Kies per plek wie je levert. | Aanvraag bekijken |
| `mail.crew.requestMore` | {orgName} vraagt plekken bij voor {projectName} | {name} van {orgName} vraagt er plekken bij in de aanvraag voor {projectName}, van {from} tot en met {to}. De nieuwe plekken staan in dezelfde aanvraag. Kies per plek wie je levert. | Aanvraag bekijken |
| `mail.crew.shiftChanged` | {orgName} heeft een shift gewijzigd op {projectName} | De tijden van {shift} zijn gewijzigd. Kijk of je mensen op de nieuwe tijden kunnen. Tot je antwoordt, gelden voor hen de oude tijden. | Bekijk wijziging |
| `mail.crew.slotCancelled` | {orgName} heeft een plek op {projectName} ingetrokken | Een plek van de aanvraag vervalt. Wie in dienst op die plek stond, is er vanzelf af en krijgt een melding. Stond er een zzp'er op, dan zie je in de aanvraag wat je kunt doen. | Aanvraag bekijken |
| `mail.crew.requestCancelled` | {orgName} heeft de aanvraag voor {projectName} ingetrokken | Alle plekken van de aanvraag vervallen. Wie in dienst op een plek stond, is er vanzelf af en krijgt een melding. Voor een zzp'er zie je in de aanvraag wat je kunt doen. | Aanvraag bekijken |
| `mail.crew.signedOff` | {name} heeft zich afgemeld voor {shift} bij {projectName} | Kies in de aanvraag van {orgName} wie de plek overneemt. Tot dan ziet {orgName} Afgemeld bij de plek. | Vervanger kiezen |
| `mail.crew.signedOffMany` | {name} heeft zich afgemeld voor {count} shifts bij {projectName} | Kies in de aanvraag van {orgName} wie de plekken overneemt. Tot dan ziet {orgName} Afgemeld bij de plekken. | Vervanger kiezen |
| `mail.crew.jobDeclined` | {name} heeft de klus op {projectName} afgewezen | {name} doet deze klus niet. De plek in de aanvraag van {orgName} is weer open voor iemand anders. | Iemand anders kiezen |
| `mail.crew.jobAccepted` | {name} heeft de klus op {projectName} geaccepteerd | {name} heeft de klus en de afspraken bevestigd. In de aanvraag van {orgName} staat {name} nu op de plek. | Aanvraag bekijken |
| `mail.crew.timesDeclined` | {name} kan niet op de nieuwe tijden van {shift} bij {projectName} | Die shift is van de klus van {name} af, en de plek in de aanvraag van {orgName} is weer open. Kies wie hem overneemt. | Iemand anders kiezen |
| `mail.crew.jobWithdrew` | {name} heeft zich teruggetrokken uit de klus op {projectName} | {name} kan toch niet. De plekken in de aanvraag van {orgName} zijn weer open voor iemand anders. | Iemand anders kiezen |

`mail.crew.requestNew`, `mail.crew.slotCancelled` en `mail.crew.requestCancelled` vervallen in U.8: een nieuwe aanvraag is `mail.ask.supplierNew`, en een plek of een aanvraag intrekken is er in de uitvraag niet meer (hoofdstuk 8c). `mail.crew.requestMore` blijft, voor Plekken bijvragen.

`mail.crew.jobAccepted`, `mail.crew.jobDeclined`, `mail.crew.timesDeclined` en `mail.crew.jobWithdrew` gaan over een zzp'er die de leverancier onder de aanvraag inhuurt; `{orgName}` is het bedrijf van de aanvraag. `mail.crew.jobWithdrew` is Ik kan toch niet op een geaccepteerde klus, zoals `mail.job.withdrew`; zijn bericht staat er niet in. Onder de tekst van `mail.crew.timesDeclined` staat de shift met `mail.shift.row`.

Onder de tekst van `mail.crew.shiftChanged` staat de shift met `mail.shift.row`, en daaronder `mail.shift.field.was` en `mail.shift.field.becomes` met de tijden, zoals bij `mail.shift.changed`. `{name}` in `mail.crew.signedOff` en `mail.crew.signedOffMany` is het crewlid dat zich afmeldde. `mail.crew.signedOffMany` is de gebundelde mail, voor twee of meer shifts van een aanvraag in een keer, met de shifts onder de tekst.

#### De aanvraag, aan het bedrijf

Groep Planning. De knop gaat naar Inhuur (J2). Eigenaar, planner en de projectleider van het project krijgen ze, zoals de andere mails van Inhuur.

| Sleutel | Onderwerp | Tekst | Knop |
|---|---|---|---|
| `mail.crew.names` | {supplier} heeft namen gegeven voor {projectName} | In Inplannen zie je wie er op de plekken staat, en of er een vereist certificaat ontbreekt. | Naar Inplannen |
| `mail.crew.notSupplied` | {supplier} kan niet alle plekken op {projectName} leveren | Een deel van de plekken van je aanvraag is weer open. In Inplannen kies je wie je erop zet. | Naar Inplannen |
| `mail.crew.requestDeclined` | {supplier} heeft je aanvraag voor {projectName} afgewezen | De plekken van de aanvraag zijn weer open. In Inplannen kies je wie je erop zet. | Naar Inplannen |

`mail.crew.names` geldt ook voor een nieuwe naam op een plek, en voor namen die binnen een uur komen (hoofdstuk 0, regel 11). Een afmelding bij crew is `mail.shift.signedOffCrew`.

#### Een crewlid uitnodigen

Via `invite-member` met de rol crew, naar D1. Onder de knop staat `mail.validUntil`.

| Sleutel | Onderwerp | Tekst | Knop |
|---|---|---|---|
| `mail.invite.crew` | {inviter} nodigt je uit als crewlid van {orgName} | {inviter} wil dat je als crewlid meewerkt in Kordis. {orgName} zet je dan op shifts bij projecten van andere bedrijven, en je ziet je shifts in je agenda. | Uitnodiging bekijken |

Een zzp'er komt in de crew via de kennismaking, met de bestaande `mail.intro.toWorker`.

---

## 8c. Uitvragen (U.1)

De mails en de meldingen van de uitvraag aan het hele netwerk (J16, ontwerp Uitvragen van 27-12). De teksten in de app staan in `claude/KORDIS-TEKSTEN-APP-MPA.md` hoofdstuk 3a en 3b. De regels van hoofdstuk 0 en 8b gelden: nooit een prijs, een toeslag of een uitkomst, nooit de tekst van het bericht, en een shift staat er als de naam, de dag en de tijden met `mail.shift.row`. Een Hele dag-regel heeft geen tijden; die staat er als `{shift}` met de dag. Het onderwerp zegt hetzelfde als de melding over hetzelfde.

De meldingen staan hier bij hun mail, in de vorm van `notification.*` (TEKSTEN-APP-MPB 4). Een herinnering heeft geen melding, zoals bij de klus.

### Aan de zzp'er

Groep Uitvraag. De knop gaat naar de uitvraag: met een account naar F8 (`/mijn-uitvragen/:id`), zonder naar de link (D4, `/uitvraag/:token`). Na akkoord gaat de knop naar de klus (D2 zonder account, F4 met). Onder de tekst staan de shifts waar de mail over gaat, een regel per shift met de dag ervoor.

| Sleutel | Onderwerp | Tekst | Knop |
|---|---|---|---|
| `mail.ask.new` | {orgName} vraagt wat je kan op {projectName} | {name} van {orgName} vraagt je voor shifts op {projectName}, van {from} tot en met {to}. Zeg per shift ja, nee, of op welke andere tijden je kan. Een ja is je akkoord, op je eigen voorwaarden. {orgName} koppelt terug voor {date}. | Uitvraag bekijken |
| `mail.ask.reminder` | Herinnering: {orgName} wacht op je antwoord voor {projectName} | Je hebt nog niet op alle shifts van de uitvraag voor {projectName} geantwoord. {orgName} koppelt terug voor {date}. | Uitvraag bekijken |
| `mail.ask.approved` | Je klus op {projectName} staat klaar | {orgName} heeft akkoord gegeven op je ja. De klus is er en je bent geaccepteerd, met de voorwaarden uit je antwoord. Je shifts staan hieronder en in je agenda. Is er voor het dossier nog iets van je nodig, dan staat dat bij de klus. | Klus bekijken |
| `mail.ask.lapsed` | Je ja voor {projectName} is vervallen | {orgName} heeft geen akkoord gegeven in de dagen dat je de shifts vasthield. De shifts hieronder zijn weer vrij. {orgName} kan je opnieuw vragen. | Uitvraag bekijken |
| `mail.ask.shiftChanged` | {orgName} heeft een shift gewijzigd in de uitvraag voor {projectName} | De tijden van {shift} zijn veranderd nadat je antwoordde. Je antwoord op die shift geldt niet meer. Zeg opnieuw of je kan. | Opnieuw antwoorden |
| `mail.ask.notThisTime` | {orgName}: dit keer niet voor {projectName} | Voor de shifts hieronder gaat het dit keer niet door. Ze zijn weer vrij. | geen |
| `mail.ask.closed` | De uitvraag van {orgName} voor {projectName} is gesloten | {orgName} heeft de uitvraag gesloten. Je hoeft niet meer te antwoorden. | geen |
| `mail.ask.changed` | {orgName} vraagt je voor meer shifts op {projectName} | {orgName} heeft de uitvraag voor {projectName} aangepast en vraagt je nu ook voor de shifts hieronder. Zeg per shift of je kan. Wat je al antwoordde, blijft staan. {orgName} koppelt terug voor {date}. | Uitvraag bekijken |
| `mail.ask.again` | {orgName} vraagt je opnieuw voor shifts op {projectName} | {orgName} vraagt je opnieuw of je kan op de shifts hieronder. Je eerdere antwoord daarop geldt niet meer. Zeg per shift of je kan. {orgName} koppelt terug voor {date}. | Uitvraag bekijken |
| `mail.ask.removed` | {orgName} vraagt je niet meer voor {projectName} | {orgName} heeft je uit de uitvraag voor {projectName} gehaald. Je hoeft niet te antwoorden, en een ja die je gaf, geldt niet meer. Een klus die je al hebt, blijft staan. | geen |

| Sleutel | Tekst |
|---|---|
| `notification.ask.received` | {orgName} vraagt wat je kan op {projectName} |
| `notification.ask.approved` | Je klus op {projectName} staat klaar |
| `notification.ask.lapsed` | Je ja voor {projectName} is vervallen. De shifts zijn weer vrij |
| `notification.ask.shiftChanged` | {orgName} heeft de shift op {date} bij {projectName} gewijzigd. Zeg opnieuw of je kan |
| `notification.ask.shiftRemoved` | {orgName} heeft de shift op {date} bij {projectName} laten vervallen. Je hoeft niet meer te antwoorden |
| `notification.ask.notThisTime` | {orgName}: dit keer niet voor {projectName}. De shifts zijn weer vrij |
| `notification.ask.closed` | De uitvraag van {orgName} voor {projectName} is gesloten |
| `notification.ask.changed` | {orgName} heeft de uitvraag voor {projectName} aangepast |
| `notification.ask.removed` | {orgName} vraagt je niet meer voor {projectName} |
| `notification.ask.termsAccepted` | {orgName} gaat akkoord met je voorwaarden voor {projectName} |
| `notification.ask.termsDeclined` | {orgName} gaat niet akkoord met je voorwaarden voor {projectName}. Je ja is vervallen, en de shifts zijn weer vrij |

`mail.ask.new` gaat bij versturen, met de shifts waarvoor je hem vraagt. Een zzp'er die ook crew levert en voor beide gevraagd is, krijgt deze mail en die aan de leverancier. `mail.ask.reminder` gaat bij Herinneren, ten hoogste een keer per dag per ontvanger (hoofdstuk 0, regel 10), naar wie nog een shift zonder antwoord heeft. `mail.ask.approved` is het akkoord van de planner: de klus ontstaat geaccepteerd, er komt geen tweede ronde. Hij hoort bij de groep Klus. Akkoord op meer plekken van dezelfde zzp'er in een keer is een mail. `mail.ask.lapsed` gaat met de dagelijkse taak (`send-reminders`) als een ja na zijn laatste dag zonder akkoord vervalt. `mail.ask.shiftChanged` gaat als de planner een shift wijzigt nadat de zzp'er erop antwoordde en voordat hij akkoord gaf; onder de tekst staan Was en Wordt met de tijden, zoals bij `mail.shift.changed`. Meer gewijzigde shifts binnen een uur worden een mail (hoofdstuk 0, regel 11). `mail.ask.notThisTime` gaat bij Dit keer niet, met de hand of omdat de shift vol is. `mail.ask.closed` gaat alleen naar wie nog niet antwoordde; een ja die er al is, blijft staan tot het akkoord, Dit keer niet of zijn laatste dag. `mail.ask.changed` gaat als de planner hem na het versturen een shift erbij vraagt (Aanpassen of Plekken erbij), met alleen de nieuwe shifts eronder. `mail.ask.again` gaat bij Opnieuw vragen, met de shifts waarop hij Kan niet zei of waarvan zijn ja verviel of verliep; zijn eerdere antwoord daarop vervalt en hij antwoordt opnieuw. Gaat er alleen een shift af, of wijzigt de planner het bericht of de terugkoppeldag, dan krijgt hij alleen `notification.ask.changed`; bij het bericht en de dag alleen wie nog niet antwoordde. `mail.ask.removed` gaat bij Verwijderen uit de uitvraag, met `notification.ask.removed`; zijn link werkt dan niet meer. `notification.ask.termsAccepted` en `notification.ask.termsDeclined` komen als de planner in Uitvragen beslist over andere voorwaarden dan de vaste afspraak (O.49a); er gaat geen mail, en de voorwaarden staan er niet in. Kiest de planner een naam van een leverancier, dan gaat er geen mail: de leverancier ziet het bij de aanvraag. Geeft hij een naam Dit keer niet, dan hoort de leverancier het zoals bij Plek intrekken (`mail.crew.slotCancelled`), niet zijn crewlid.

### Aan de leverancier

Groep Crew leveren, voor eigenaar en planner van de leverancier. De knop gaat naar de aanvraag (J12, `/aanvragen/:id`). Geen namen van crewleden in het onderwerp of de tekst.

| Sleutel | Onderwerp | Tekst | Knop |
|---|---|---|---|
| `mail.ask.supplierNew` | Nieuwe aanvraag van {orgName} voor {projectName} | {name} van {orgName} vraagt crew voor {projectName}, van {from} tot en met {to}. Kies per plek wie je levert, of zet de plek op Niet te leveren. {orgName} koppelt terug voor {date}. | Aanvraag bekijken |
| `mail.ask.supplierNew.preferred` | | Bij een deel van de plekken staat een naam als voorkeur. Die bevestig je, of je zet er een ander op. | |
| `mail.ask.supplierNew.names` | | {orgName} vraagt of je de namen van je crew wilt delen. Dan kan {orgName} een voorkeur noemen. Jij kiest wie je levert. | |
| `mail.ask.supplierReminder` | Herinnering: {orgName} wacht op je namen voor {projectName} | Je hebt nog niet alle plekken van de aanvraag ingevuld. Kies per plek wie je levert, of zet de plek op Niet te leveren. | Aanvraag bekijken |
| `mail.ask.nameReturned` | {orgName} heeft een naam teruggestuurd voor {projectName} | Op {shift} is de plek in de aanvraag weer open. Kies iemand anders, of zet de plek op Niet te leveren. | Iemand anders kiezen |
| `mail.ask.supplierClosed` | {orgName} heeft de aanvraag voor {projectName} gesloten | Plekken die je nog niet invulde, vervallen. Wie je al noemde, blijft op de plek. | Aanvraag bekijken |

| Sleutel | Tekst |
|---|---|
| `notification.ask.nameReturned` | {orgName} heeft een naam teruggestuurd voor {projectName}. De plek is open |
| `notification.ask.supplierClosed` | {orgName} heeft de aanvraag voor {projectName} gesloten |

`mail.ask.supplierNew` gaat bij versturen; `mail.ask.supplierNew.preferred` staat onder de tekst als het bedrijf een of meer voorkeursnamen aanwees. `mail.ask.supplierNew.names` staat erachter als het bedrijf vroeg om de namen van de crew te delen en de crew nog niet zichtbaar is. De melding is de bestaande `notification.crewRequest.received`. Plekken bijvragen houdt `mail.crew.requestMore` en `notification.crewRequest.more`; vroeg het bedrijf daarbij om de namen te delen, dan staat `mail.ask.supplierNew.names` ook onder die mail. `mail.ask.supplierReminder` gaat bij Herinneren, ten hoogste een keer per dag. `mail.ask.nameReturned` gaat bij Terugsturen in Inplannen; wie op de plek stond, hoort het van de leverancier, of krijgt als crewlid in dienst `mail.shift.removedStaff`. Een gewijzigde shift houdt `mail.crew.shiftChanged`.

### Aan het bedrijf

Groep Uitvraag, voor eigenaar en planner, en voor de projectleider die de uitvraag maakte. De projectleider krijgt niets over leveranciers. De knop gaat naar Uitvragen van het project (J16, `/projecten/:id/uitvragen?uitvraag=<id>`), of naar Inplannen (J2) waar akkoord geven staat.

| Sleutel | Onderwerp | Tekst | Knop |
|---|---|---|---|
| `mail.ask.answers` | Nieuwe antwoorden op je uitvraag voor {projectName} | Er zijn nieuwe antwoorden binnen. Wie ja zei, staat voorlopig op de plek in Inplannen. Daar geef je akkoord. Je krijgt hooguit een mail per dag over deze uitvraag. | Antwoorden bekijken |
| `mail.ask.lapsing` | Een ja op {projectName} vervalt op {date} | {name} houdt shifts voor je vast tot en met {date}. Geef je voor het eind van die dag geen akkoord, dan vervalt de ja en zijn de shifts weer vrij. | Naar Inplannen |
| `mail.ask.lapsingMany` | Antwoorden op {projectName} vervallen binnenkort | {count} mensen houden shifts voor je vast die over twee dagen of minder vervallen. Geef je voor die tijd geen akkoord, dan vervalt hun ja en zijn de shifts weer vrij. | Naar Inplannen |

| Sleutel | Tekst |
|---|---|
| `notification.ask.answered` | {name} heeft geantwoord op je uitvraag voor {projectName} |
| `notification.ask.lapsing` | De ja van {name} op {projectName} vervalt op {date} |

`mail.ask.answers` gaat hooguit een keer per dag per uitvraag, met de dagelijkse taak, als er sinds de vorige mail antwoorden binnenkwamen. Dat is minder vaak dan de bundel per uur van hoofdstuk 0, regel 11, omdat een uitvraag aan veel mensen tegelijk gaat. De melding gaat per antwoord. `mail.ask.lapsing` gaat twee dagen voor de laatste dag van een ja zonder akkoord, met de dagelijkse taak; komen er in een run meer voor hetzelfde project, dan worden ze samen `mail.ask.lapsingMany`. Namen van een leverancier houden `mail.crew.names` met `notification.crewRequest.names` en `notification.crewRequest.newName`. Een plek die hij niet kan leveren houdt `mail.crew.notSupplied` en `notification.crewRequest.unfilled`, een afgewezen aanvraag `mail.crew.requestDeclined` en `notification.crewRequest.declined`. Die drie houden hun knop naar Inplannen.

### Wat vervalt in U.8

Met het oude model vervallen in U.8: de mails van hoofdstuk 6 (`mail.inquiry.*`), `mail.inquiry.receivedShifts` en `mail.inquiry.assignedShifts` uit 8b, `mail.deadline.inquiry` uit hoofdstuk 7, en `mail.crew.requestNew` en `mail.crew.requestCancelled` uit 8b. Bij de meldingen vervallen `notification.inquiry.*` (TEKSTEN-APP-M3) en `notification.crewRequest.cancelled` (TEKSTEN-APP-MPB 4). `mail.crew.slotCancelled` en zijn melding blijven: Plek intrekken blijft in Inplannen (J2 4). De sleutels blijven tot dan staan, zodat `npm run texts` blijft kloppen.

---

## 9. Na te lopen

1. **De mails van Supabase zelf** (bevestigen, wachtwoord herstellen, e-mailadres wijzigen) gaan via de functie `auth-email`, met deze teksten (ARCHITECTUUR 3.38). Wachtwoord herstellen en gewijzigd zijn er sinds 0.4; bevestigen komt bij 0.5.
2. **De geldigheid van de herstellink** (een uur) moet gelijk zijn aan de instelling.
3. **De mail aan het einde van de pilot** (`mail.deadline.pilot`): wanneer hij gaat, staat nog niet vast. Voorstel: dertig dagen en zeven dagen ervoor.
4. **Het afzenderadres** en het antwoordadres kiezen we bij de maildienst.
5. **Een mail per functie.** Bij het bouwen van een functie leggen we deze lijst ernaast. Stuurt een functie een mail die hier niet staat, dan komt hij eerst hier.

*Wat nog ontbreekt aan teksten: de losse teksten van de site in `content/`. Dat zijn vijf artikelen voor Leren, drie berichten voor het blog en de vijf juridische pagina's.*
