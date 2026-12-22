# KORDIS-TEKSTEN, deel 2b: de app, fase M1

**Versie:** 1.0 (concept) | **Datum:** 19-12-2026 | **Status:** ter beoordeling

De teksten voor fase M1: het werk-paspoort (F1), de ondernemers-intake (F2) en Mijn voorwaarden (F6), met de bouwstenen die daar voor het eerst voorkomen: de termijnregels, het uploaden, het formulier voor de afspraken en de melding bij de prijs.

De regels uit `claude/KORDIS-TEKSTEN-SITE.md` hoofdstuk 0 en `claude/KORDIS-TEKSTEN-APP-M0.md` gelden hier ook. Daarbij voor dit deel:

1. **Kordis keurt geen certificaat.** Er staat wat de zzp'er heeft toegevoegd, niet dat het klopt.
2. **Ontbreekt is geen fout.** Geen rood, geen waarschuwing. Rood is alleen voor iets wat verlopen is.
3. **Geen voorbeeldbedrag, nergens.** Ook niet in een hulptekst.
4. **De intake krijgt geen oordeel.** Geen zin zegt dat iemand ondernemer genoeg is.

---

## 1. Termijnen (`status.deadline`)

Deze woorden horen bij `DeadlineRow` en gelden in de hele app.

### Certificaat en verzekering

| Sleutel | Tekst |
|---|---|
| `status.certificate.valid` | Geldig tot {date} |
| `status.certificate.no_expiry` | Geen vervaldatum |
| `status.certificate.expiring` | Verloopt over {days} dagen |
| `status.certificate.expiringToday` | Verloopt vandaag |
| `status.certificate.expired` | Verlopen op {date} |
| `status.certificate.missing` | Ontbreekt |
| `status.certificate.expiresBeforeJob` | Verloopt op {date}, voor de eerste dag van de klus |
| `status.certificate.requiredFor` | {orgName} vraagt dit voor de rol {roles} |
| `status.certificate.add` | Toevoegen |
| `status.certificate.renew` | Vernieuwen |

### Intake

| Sleutel | Tekst |
|---|---|
| `status.intake.filled` | Ingevuld op {date}, geldig tot {until} |
| `status.intake.renew` | Vernieuwen voor {until} |
| `status.intake.expired` | Verlopen op {date} |
| `status.intake.missing` | Nog niet ingevuld |

### Document (bij stap 1.1)

Deze woorden horen bij `DocumentRow`. De status van een document staat al in `status.document`.

| Sleutel | Tekst |
|---|---|
| `status.document.kind.agreement` | Opdrachtbevestiging |
| `status.document.kind.standing_agreement` | Vaste afspraak |
| `status.document.kind.safety` | Veiligheidsinstructie |
| `status.document.kind.nda` | Geheimhoudingsverklaring |
| `status.document.kind.other` | Document |
| `status.document.addedOn` | Toegevoegd op {date} |
| `status.document.size` | {size} MB |
| `status.document.waitingFor` | Wacht op {name} |

### Hulp (bij stap 1.1)

| Sleutel | Tekst |
|---|---|
| `common.help.link` | Uitleg: {title} |

---

## 2. Uploaden (`upload`)

| Sleutel | Tekst |
|---|---|
| `upload.choose` | Kies een bestand of maak een foto |
| `upload.drop` | Of sleep het bestand hierheen |
| `upload.formats` | Pdf, jpg of png, tot 10 MB |
| `upload.busy` | Bezig met uploaden |
| `upload.done` | Het bestand is toegevoegd |
| `upload.replace` | Kies een ander bestand |
| `upload.failed.connection` | Uploaden is niet gelukt door de verbinding. Wat je hebt ingevuld staat er nog. Probeer het opnieuw. |
| `upload.failed.type` | Kies een pdf, jpg of png. |
| `upload.failed.size` | Dit bestand is groter dan 10 MB. |
| `upload.reason.passport` | Voor je paspoort. Je bepaalt zelf wie het ziet. |
| `upload.reason.role` | {orgName} vraagt dit voor de rol {roles}. |
| `upload.reason.country` | Nodig voor werk in {country}. |
| `upload.reason.countryBefore` | Nodig voor werk in {country}, uiterlijk {days} dagen voor de klus begint. |

---

## 3. Werk-paspoort (F1)

### De pagina

| Sleutel | Tekst |
|---|---|
| `passport.title` | Werk-paspoort |
| `passport.complete` | Je paspoort is compleet. |
| `passport.missing` | Nog niet in je paspoort: {items}. |
| `passport.missing.certificates` | een certificaat |
| `passport.missing.intake` | de ondernemers-intake |
| `passport.missing.insurance` | een verzekering |
| `passport.missing.terms` | je voorwaarden |
| `passport.attention.title` | Dit vraagt aandacht |
| `passport.attention.job` | {orgName} wacht op je antwoord voor {projectName}. |
| `passport.attention.job.action` | Bekijk de klus |

### Leeg

| Sleutel | Tekst |
|---|---|
| `passport.empty.title` | Je paspoort is van jou |
| `passport.empty.1` | Je zet er een keer in wat je hebt: certificaten, verzekeringen en je gegevens als ondernemer. |
| `passport.empty.2` | Je neemt het mee naar elke opdrachtgever. Je levert niets twee keer aan. |
| `passport.empty.3` | Jij bepaalt per opdrachtgever of die het ziet. |
| `passport.empty.action` | Voeg je eerste certificaat toe |
| `passport.empty.fromJob` | {orgName} vraagt voor je klus: {items}. |

### Certificaten

| Sleutel | Tekst |
|---|---|
| `passport.certificates.title` | Certificaten |
| `passport.certificates.add` | Certificaat toevoegen |
| `passport.certificates.empty` | Nog geen certificaten. Voeg toe wat je hebt, dan hoef je het bij een klus niet meer op te sturen. |
| `passport.certificates.archive` | Archief |
| `passport.certificates.note` | Kordis controleert niet of een certificaat echt is. Dat doet je opdrachtgever. |
| `passport.certificate.form.title` | Certificaat toevoegen |
| `passport.certificate.type` | Soort |
| `passport.certificate.type.other` | Anders |
| `passport.certificate.type.otherName` | Naam van het certificaat |
| `passport.certificate.type.otherNote` | Een opdrachtgever die een bepaalde soort vraagt, herkent dit niet vanzelf. Hij ziet het wel in je paspoort. |
| `passport.certificate.issuer` | Uitgegeven door |
| `passport.certificate.number` | Nummer |
| `passport.certificate.issuedOn` | Datum van afgifte |
| `passport.certificate.expiresOn` | Vervaldatum |
| `passport.certificate.expiresOn.hint` | Ingevuld op wat bij deze soort gebruikelijk is. Kijk of het klopt met je certificaat. |
| `passport.certificate.noExpiry` | Dit certificaat verloopt niet |
| `passport.certificate.file` | Het certificaat |
| `passport.certificate.save` | Certificaat toevoegen |
| `passport.certificate.saved` | Het certificaat staat in je paspoort. |
| `passport.certificate.view` | Bekijken |
| `passport.certificate.renew.title` | Certificaat vernieuwen |
| `passport.certificate.renew.note` | Het nieuwe komt erbij. Het oude gaat naar je archief. |
| `passport.certificate.delete` | Verwijderen |
| `passport.certificate.delete.title` | Certificaat verwijderen |
| `passport.certificate.delete.body` | Het certificaat en het bestand verdwijnen uit je paspoort. |
| `passport.certificate.delete.archived` | Dit certificaat hoort bij een vastgelegd dossier. Het gaat daarom naar je archief en verdwijnt niet. |
| `passport.certificate.deleted` | Het certificaat is verwijderd. |

De groepen van de soorten (bij stap 1.2, DOSSIER 6.2):

| Sleutel | Tekst |
|---|---|
| `passport.group.safety` | Veiligheid |
| `passport.group.height` | Hoogte |
| `passport.group.equipment` | Materieel |
| `passport.group.transport` | Vervoer |
| `passport.group.power` | Stroom |
| `passport.group.show` | Show |
| `passport.group.public` | Publiek |
| `passport.group.hospitality` | Horeca |
| `passport.group.other` | Overig |
| `passport.certificate.issuerLine` | Uitgegeven door {issuer} |
| `passport.certificate.chooseType` | Kies een soort |
| `passport.certificate.otherName.error` | Vul de naam van het certificaat in. |
| `passport.certificate.expiresOn.error` | Vul de vervaldatum in, of zet aan dat het certificaat niet verloopt. |
| `passport.certificate.file.error` | Voeg het certificaat toe als bestand of foto. |
| `passport.upload.failed` | Uploaden is niet gelukt. Probeer het opnieuw. |

### Ondernemer

| Sleutel | Tekst |
|---|---|
| `passport.business.title` | Ondernemer |
| `passport.business.intake.open` | Naar de intake |
| `passport.business.intake.fill` | Vul de intake in |
| `passport.business.registration` | {kind} {number} |
| `passport.business.settings` | Gegevens van je onderneming wijzigen |
| `passport.business.verified` | Gecontroleerd op {date} |
| `passport.business.unverified` | Nog niet gecontroleerd |
| `passport.business.kind.kvk` | KvK |
| `passport.business.kind.kbo` | KBO |
| `passport.business.kind.ust_id` | USt-IdNr |
| `passport.business.kind.tax_number` | Steuernummer |
| `passport.business.kind.other` | Nummer |

### Verzekeringen

| Sleutel | Tekst |
|---|---|
| `passport.insurance.title` | Verzekeringen |
| `passport.insurance.add` | Verzekering toevoegen |
| `passport.insurance.empty` | Nog geen verzekeringen. Een opdrachtgever vraagt er vaak naar, bijvoorbeeld naar je aansprakelijkheidsverzekering. |
| `passport.insurance.kind` | Soort |
| `passport.insurance.insurer` | Verzekeraar |
| `passport.insurance.policy` | Polisnummer |
| `passport.insurance.amount` | Verzekerd bedrag |
| `passport.insurance.expiresOn` | Vervaldatum |
| `passport.insurance.file` | Het polisblad |
| `passport.insurance.save` | Verzekering toevoegen |
| `passport.insurance.saved` | De verzekering staat in je paspoort. |
| `passport.insurance.insurerLine` | Bij {insurer} |
| `passport.insurance.kind.error` | Vul de soort verzekering in. |
| `passport.insurance.delete` | Verwijderen |
| `passport.insurance.delete.title` | Verzekering verwijderen |
| `passport.insurance.delete.body` | De verzekering en het polisblad verdwijnen uit je paspoort. |
| `passport.insurance.deleted` | De verzekering is verwijderd. |

### Voorwaarden op het paspoort

| Sleutel | Tekst |
|---|---|
| `passport.terms.title` | Mijn voorwaarden |
| `passport.terms.open` | Bekijk en wijzig |
| `passport.terms.empty.title` | Leg je prijs en voorwaarden vast |
| `passport.terms.empty.body` | Dan begint elke afspraak bij jou, en niet bij een formulier van je opdrachtgever. |
| `passport.terms.empty.action` | Leg je voorwaarden vast |

### Delen

| Sleutel | Tekst |
|---|---|
| `passport.sharing.title` | Met wie ik mijn paspoort deel |
| `passport.sharing.empty` | Je hebt nog geen opdrachtgevers in je netwerk. Zodra je er een hebt, kies je hier of die je paspoort ziet. |
| `passport.sharing.on` | {orgName} ziet je certificaten, je verzekeringen en de samenvatting van je intake. Ook als er geen klus loopt. |
| `passport.sharing.off` | {orgName} ziet je paspoort alleen tijdens een klus die je hebt geaccepteerd, en dan alleen wat die klus nodig heeft. |
| `passport.sharing.never` | Je prijs en voorwaarden ziet een opdrachtgever alleen als jij ze aanbiedt. |
| `passport.sharing.running` | Er loopt een klus bij {orgName}. Tot die klaar is, ziet {orgName} wat de klus nodig heeft. |
| `passport.sharing.turnedOn` | Je deelt je paspoort met {orgName}. |
| `passport.sharing.turnedOff` | Je deelt je paspoort niet meer met {orgName}. |

### Voor een medewerker of collega

| Sleutel | Tekst |
|---|---|
| `passport.member.note` | Hier staan je certificaten. De intake, verzekeringen en voorwaarden horen bij een onderneming en staan er voor jou niet. |

---

## 4. Ondernemers-intake (F2)

### De pagina

| Sleutel | Tekst |
|---|---|
| `intake.title` | Ondernemers-intake |
| `intake.lead.1` | Tien vragen over jou als ondernemer. Het kost ongeveer vijf minuten. |
| `intake.lead.2` | Je opdrachtgever gebruikt je antwoorden bij twee vragen in het dossier. Je vult ze een keer per jaar in, in plaats van bij elke opdrachtgever opnieuw. |
| `intake.lead.3` | Een opdrachtgever ziet ze alleen bij een klus die je hebt geaccepteerd, of als je je paspoort met hem deelt. Hij ziet een samenvatting van vier regels, niet alles. |
| `intake.why` | Waarom deze vraag |
| `intake.truth` | Vul in hoe het echt is. Je antwoorden worden met de datum bewaard en horen bij elk dossier dat in dit jaar wordt vastgelegd. |
| `intake.submit` | Intake vastleggen |
| `intake.confirm.title` | Intake vastleggen |
| `intake.confirm.body` | Na het vastleggen zijn je antwoorden niet meer te wijzigen. Verandert er iets, dan vul je een nieuwe intake in. De oude blijft bewaard. |
| `intake.saved` | Je intake is vastgelegd. Hij is geldig tot {until}. |
| `intake.skipped` | Deze vraag is nog niet beantwoord. |
| `intake.read.again` | Opnieuw invullen |
| `intake.history.title` | Eerdere intakes |
| `intake.history.row` | Ingevuld op {date}, versie {version} |
| `intake.multiple.hint` | Kies wat bij jou past. Meer dan een kan. |
| `intake.year.error` | Vul een jaartal in, bijvoorbeeld 2019. |
| `intake.year.label` | Jaar |

### Vernieuwen

| Sleutel | Tekst |
|---|---|
| `intake.renew.notice.soon` | Je intake verloopt op {date}. Loop je antwoorden na. |
| `intake.renew.notice.expired` | Je intake is verlopen op {date}. Loop je antwoorden na, dan kan je opdrachtgever verder met je dossier. |
| `intake.renew.previous` | Op {date} antwoordde je: {answer} |
| `intake.renew.same` | Klopt nog |
| `intake.renew.changed` | Is veranderd |
| `intake.renew.newQuestion` | Deze vraag is nieuw. |
| `intake.renew.changedQuestion` | Deze vraag is gewijzigd. Beantwoord hem opnieuw. |
| `intake.renew.answer` | Je nieuwe antwoord |
| `intake.renew.choose` | Kies Klopt nog of Is veranderd. |

### De vragen en hun uitleg

De vragen en de antwoorden staan in de database, in de versie die geldt, en komen letterlijk uit DOSSIER hoofdstuk 5. De uitleg per vraag is ons voorstel en gaat mee in dezelfde migratie.

| Sleutel | Vraag (uit DOSSIER) | Waarom deze vraag |
|---|---|---|
| `kvk_since` | Sinds wanneer sta je ingeschreven bij de KvK? | Hoe lang je al een onderneming hebt, zegt iets over je bestaan als ondernemer. |
| `client_count` | Voor hoeveel verschillende opdrachtgevers heb je de afgelopen twaalf maanden gewerkt? | Een ondernemer werkt meestal voor meer dan een opdrachtgever. |
| `largest_client_share` | Welk deel van je omzet kwam van je grootste opdrachtgever? | Het gaat om de verhouding, niet om het bedrag. Je omzet vragen we niet. |
| `acquisition` | Hoe kom je aan je opdrachten? | Wie zelf werk zoekt, treedt naar buiten als ondernemer. |
| `declines_work` | Heb je het afgelopen jaar een opdracht geweigerd of kunnen weigeren? | Een ondernemer kiest zelf welk werk hij aanneemt. |
| `own_equipment` | Werk je met eigen gereedschap, materieel of beschermingsmiddelen? | Wie investeert in eigen spullen, loopt zelf risico. |
| `liability_insurance` | Heb je een aansprakelijkheidsverzekering voor je bedrijf? | De polis zelf zet je in je paspoort. Hier alleen ja of nee. |
| `own_terms` | Werk je met eigen offertes of eigen algemene voorwaarden? | Eigen voorwaarden horen bij een eigen onderneming. |
| `tax_treatment` | Hoe doe je aangifte inkomstenbelasting? | Dit zegt hoe de Belastingdienst je inkomen nu behandelt. |
| `subcontracts` | Huur je zelf weleens anderen in voor je klussen? | Wie zelf mensen inhuurt, is ook opdrachtgever. |

| Sleutel | Tekst |
|---|---|
| `intake.tax.unknown` | Weet je het niet, dan is dat een goed antwoord. De OndernemersCheck van de Belastingdienst helpt je om het uit te zoeken. |

### De samenvatting die een opdrachtgever ziet

| Sleutel | Tekst |
|---|---|
| `intake.summary.title` | Uit de intake van {name}, ingevuld op {date} |
| `intake.summary.clients` | Opdrachtgevers in twaalf maanden: {value} |
| `intake.summary.share` | Aandeel van de grootste opdrachtgever: {value} |
| `intake.summary.acquisition` | Komt aan werk via: {value} |
| `intake.summary.declines` | Kan een opdracht weigeren: {value} |
| `intake.summary.own` | Dit zijn de antwoorden van {name} zelf. De twee vragen over ondernemerschap beantwoord jij. |

---

## 5. Het formulier voor de afspraken (`terms`)

Dit formulier staat op F6, E12, E6, D2, F4 en F8. De velden zijn overal dezelfde. Alleen de uitleg erboven verschilt.

### De uitleg per plek

| Sleutel | Tekst |
|---|---|
| `terms.context.own` | Dit is je eigen aanbod. Het is nog geen afspraak. Een opdrachtgever ziet het pas als jij het aanbiedt. |
| `terms.context.standing` | Vul in wat jullie hebben besproken. Dit wordt de vaste afspraak, die jullie allebei tekenen. |
| `terms.context.job` | Vul in wat jullie voor deze klus hebben afgesproken. |
| `terms.context.counter` | Pas aan wat je anders wilt. De ander ziet precies wat je hebt gewijzigd. |

### De velden

| Sleutel | Tekst |
|---|---|
| `terms.rate.title` | Prijs |
| `terms.rate.amount` | Bedrag, zonder btw |
| `terms.rate.unit.hour` | per uur |
| `terms.rate.unit.day` | per dag |
| `terms.rate.unit.fixed` | een vast bedrag voor de klus |
| `terms.rate.hoursPerDay` | Uren die bij een dag horen |
| `terms.rate.hoursPerDay.hint` | Zo weet de ander wat een dag is. |
| `terms.rate.hoursPerDay.error` | Vul in hoeveel uren bij een dag horen. Zonder uren is een dagprijs niet te vergelijken. |
| `terms.amount.error` | Vul een bedrag in. |
| `terms.surcharge.title` | Toeslagen |
| `terms.surcharge.night` | Nacht |
| `terms.surcharge.weekend` | Weekend |
| `terms.surcharge.holiday` | Feestdag |
| `terms.surcharge.none` | Geen |
| `terms.surcharge.percent` | Een percentage van de prijs |
| `terms.surcharge.percent.hint` | 150 is anderhalf keer de prijs, 200 is het dubbele. |
| `terms.surcharge.percent.error` | Vul 100 of meer in. Een toeslag maakt de prijs niet lager. |
| `terms.surcharge.amount` | Een vast bedrag |
| `terms.travelTime.title` | Reisuren |
| `terms.travelTime.own` | Reistijd voor eigen rekening, per dag |
| `terms.travelTime.own.unit` | minuten |
| `terms.travelTime.paid` | Daarna reken ik |
| `terms.travelTime.paid.unit` | procent van de prijs per uur |
| `terms.travelTime.error` | Vul allebei in, of laat allebei leeg. |
| `terms.travelCost.title` | Reiskosten |
| `terms.travelCost.none` | Geen |
| `terms.travelCost.perKm` | Een bedrag per kilometer |
| `terms.travelCost.actual` | De werkelijke kosten |
| `terms.lodging.title` | Verblijf bij meerdaagse klussen |
| `terms.lodging.none` | Geen |
| `terms.lodging.hotel` | Hotel |
| `terms.lodging.holiday_home` | Vakantiehuis |
| `terms.lodging.other` | Anders, zie Overig |
| `terms.meals.title` | Maaltijden |
| `terms.meals.breakfast` | Ontbijt |
| `terms.meals.lunch` | Lunch |
| `terms.meals.dinner` | Avondeten |
| `terms.cancellation.title` | Annuleren |
| `terms.cancellation.hint` | Wat jullie afspreken als de klus niet doorgaat of korter wordt. |
| `terms.payment.title` | Betaaltermijn |
| `terms.payment.unit` | dagen |
| `terms.note.title` | Overig |
| `terms.note.hint` | Voor wat hierboven niet past. |
| `terms.preview.title` | Zo ziet de ander het |

### Lezen (`TermsSummary` en `TermsChanges`)

| Sleutel | Tekst |
|---|---|
| `terms.summary.title` | De afspraken |
De volle weergave van `TermsSummary` zet de prijs groot bovenaan en de rest in rijen met een label links: Toeslagen, Reisuren, Reiskosten, Verblijf, Maaltijden, Betaaltermijn en Annuleren. De regels `terms.summary.rate.*` en `terms.summary.surcharge.*` met `{kind}` zijn voor de korte weergave.

| `terms.summary.rate.hour` | {amount} per uur, zonder btw |
| `terms.summary.rate.day` | {amount} per dag van {hours} uur, zonder btw |
| `terms.summary.rate.fixed` | {amount} voor de klus, zonder btw |
| `terms.summary.surcharge.percent` | {kind}: {pct} procent van de prijs |
| `terms.summary.surcharge.amount.hour` | {kind}: {amount} per uur erbij |
| `terms.summary.surcharge.amount.day` | {kind}: {amount} per dag erbij |
| `terms.summary.price.unit.hour` | per uur |
| `terms.summary.price.unit.day` | per dag van {hours} uur |
| `terms.summary.price.unit.fixed` | voor de klus |
| `terms.summary.price.vat` | zonder btw |
| `terms.summary.surcharge.value.percent` | {pct} procent van de prijs |
| `terms.summary.surcharge.value.amount.hour` | {amount} per uur erbij |
| `terms.summary.surcharge.value.amount.day` | {amount} per dag erbij |
| `terms.summary.travelTime` | De eerste {minutes} minuten per dag voor eigen rekening, daarna {pct} procent van de prijs per uur |
| `terms.summary.travelCost.perKm` | {amount} per kilometer |
| `terms.summary.lodging` | Verblijf |
| `terms.summary.payment` | Binnen {days} dagen |
| `terms.summary.origin.standing` | Dit is jullie vaste afspraak {name}, getekend op {date}. |
| `terms.summary.origin.deviates` | Voor deze klus wijkt dit af van jullie vaste afspraak. |
| `terms.summary.referral` | {orgName} krijgt voor het bemiddelen {amount}. Dat betaalt {payer}. |
| `terms.summary.referral.payer.hiring_org` | de opdrachtgever |
| `terms.summary.referral.payer.worker` | de zzp'er |
| `terms.summary.referral.unit.percent` | {pct} procent |
| `terms.changes.title` | Wat er anders is |
| `terms.changes.by` | Voorgesteld door {name} op {date} |
| `terms.changes.was` | Was |
| `terms.changes.becomes` | Wordt |
| `terms.changes.none` | Er is niets gewijzigd. |
| `terms.changes.empty` | Niet ingevuld |

### De melding bij de prijs (`PresumptionNotice`)

Deze melding verschijnt alleen als het bedrag van de grens in de database staat. Tot dan toont de app niets.

| Sleutel | Tekst |
|---|---|
| `terms.presumption.title` | Deze prijs ligt op of onder de wettelijke grens |
| `terms.presumption.body.hour` | De grens is {threshold} per uur. Bij een prijs op of onder die grens kan de zzp'er zich erop beroepen dat hij in dienst is. De opdrachtgever moet dan laten zien dat het anders is. Jullie beslissen zelf wat je afspreekt. |
| `terms.presumption.body.day` | Omgerekend is dit {hourly} per uur: {amount} per dag, gedeeld door {hours} uur. De grens is {threshold} per uur. Bij een prijs op of onder die grens kan de zzp'er zich erop beroepen dat hij in dienst is. De opdrachtgever moet dan laten zien dat het anders is. Jullie beslissen zelf wat je afspreekt. |
| `terms.presumption.excluded` | Toeslagen, reisuren, reiskosten en verblijf tellen niet mee. |
| `terms.presumption.more` | Lees wat het rechtsvermoeden is |

---

## 6. Mijn voorwaarden (F6)

| Sleutel | Tekst |
|---|---|
| `ownTerms.title` | Mijn voorwaarden |
| `ownTerms.sets.title` | Mijn sets |
| `ownTerms.sets.lead` | Voor verschillend werk kun je een andere prijs hebben. Geef elke set een naam die je zelf herkent. |
| `ownTerms.set.name` | Naam van deze set |
| `ownTerms.set.name.hint` | Bijvoorbeeld het soort werk waarvoor je hem gebruikt. |
| `ownTerms.set.name.error` | Geef deze set een naam. |
| `ownTerms.set.new` | Nieuwe set |
| `ownTerms.set.add` | Set toevoegen |
| `ownTerms.set.save` | Opslaan |
| `ownTerms.set.saved` | Je voorwaarden zijn opgeslagen. |
| `ownTerms.set.offer` | Aanbieden aan een opdrachtgever |
| `ownTerms.set.delete` | Set verwijderen |
| `ownTerms.set.delete.title` | Set {name} verwijderen |
| `ownTerms.set.delete.body` | Deze set verdwijnt. Je hebt hem nog aan niemand aangeboden. |
| `ownTerms.set.delete.archived` | Je hebt deze set al aangeboden. Hij gaat daarom naar je archief en verdwijnt niet. |
| `ownTerms.empty.title` | Leg je prijs en voorwaarden vast |
| `ownTerms.empty.body` | Alleen de prijs is nodig om te beginnen. De rest kan later. |
| `ownTerms.changedWhileAgreed` | Je afspraak met {orgName} blijft zoals jullie hem hebben getekend. Wil je die aanpassen, doe dan een nieuw voorstel bij Opdrachtgevers. |
| `ownTerms.agreed.title` | Wat ik met wie heb afgesproken |
| `ownTerms.agreed.lead` | Dit zijn je vaste afspraken. Ze kunnen afwijken van je eigen sets. |
| `ownTerms.agreed.empty` | Je hebt nog geen vaste afspraken. Bied je voorwaarden aan een opdrachtgever aan om er een te maken. |
| `ownTerms.agreed.row` | {orgName}: {name}, getekend op {date} |
| `ownTerms.agreed.open` | Bekijk de afspraak |

---

## 7. Na te lopen

1. **De uitleg bij de tien vragen van de intake** is ons voorstel. De vragen zelf zijn die uit DOSSIER en gaan langs de jurist. De uitleg mag geen richting geven aan het antwoord: lees ze daarop na.
2. **De melding bij de prijs** is geschreven zonder dat het bedrag en de precieze werking van de regel zijn nagekeken. De tekst gaat pas aan als het bedrag officieel is, en wordt dan naast de regeling gelegd.
3. **Wat een opdrachtgever ziet als je deelt** (`passport.sharing.on` en `.off`) moet precies kloppen met DATABASE 10.3. Bij het bouwen leggen we de zinnen naast de regels.
4. **De soorten verzekeringen en de groepen certificaten** staan in de database en komen uit DOSSIER 6.2. Ze staan hier niet.
5. **Annuleren en betaaltermijn** staan in het formulier omdat ze in `terms_sets` staan. Het paginadocument F6 noemt ze niet in de tabel. Zeg het als ze er niet in horen.
6. **Een toeslag als percentage** is in de database het hele percentage van de prijs: 150 is anderhalf keer de prijs. Niet 50 procent erbij. De hulptekst zegt dat. Rekenen jullie in de praktijk liever in procenten erbij, dan is dat een keuze voor het formulier, niet voor de database.

*Volgend deel: de teksten van M2, de hoofdflow.*
