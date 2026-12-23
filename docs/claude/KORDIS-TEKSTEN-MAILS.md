# KORDIS-TEKSTEN, deel 3: de mails

**Versie:** 1.0 (concept) | **Datum:** 19-12-2026 | **Status:** ter beoordeling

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
| `mail.deadline.pilot` | De pilot loopt af op {date} | Tot die dag kost Kordis niets. Daarna kun je alles blijven lezen en exporteren, en beslis je zelf of je doorgaat. Er gaat niets vanzelf over in een abonnement. | Naar Modules en abonnement |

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

## 9. Na te lopen

1. **De mails van Supabase zelf** (bevestigen, wachtwoord herstellen, e-mailadres wijzigen) gaan via de functie `auth-email`, met deze teksten (ARCHITECTUUR 3.38). Wachtwoord herstellen en gewijzigd zijn er sinds 0.4; bevestigen komt bij 0.5.
2. **De geldigheid van de herstellink** (een uur) moet gelijk zijn aan de instelling.
3. **De mail aan het einde van de pilot** (`mail.deadline.pilot`): wanneer hij gaat, staat nog niet vast. Voorstel: dertig dagen en zeven dagen ervoor.
4. **Het afzenderadres** en het antwoordadres kiezen we bij de maildienst.
5. **Een mail per functie.** Bij het bouwen van een functie leggen we deze lijst ernaast. Stuurt een functie een mail die hier niet staat, dan komt hij eerst hier.

*Wat nog ontbreekt aan teksten: de losse teksten van de site in `content/`. Dat zijn vijf artikelen voor Leren, drie berichten voor het blog en de vijf juridische pagina's.*
