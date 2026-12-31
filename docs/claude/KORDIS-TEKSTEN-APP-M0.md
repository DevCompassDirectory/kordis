# KORDIS-TEKSTEN, deel 2a: de app, fase M0

**Versie:** 1.0 (concept) | **Datum:** 19-12-2026 | **Status:** ter beoordeling

De teksten van de app voor fase M0: wat elke pagina deelt, inloggen en registreren, de linkpagina's als patroon, de uitnodiging, de eerste vier pagina's van Instellingen en de systeempagina's. De teksten van M1, M2 en M3 volgen per fase, in de volgorde van het BOUWPLAN.

De regels uit `claude/KORDIS-TEKSTEN-SITE.md` hoofdstuk 0 gelden hier ook. Daarbij voor de app:

1. **Een titel zegt waar je bent**, in zinsstijl.
2. **Een melding bij een veld zegt wat er moet gebeuren.** Niet: ongeldige invoer.
3. **Een lege lijst zegt wat er komt en hoe je begint.**
4. **Een fout zegt wat er niet lukte**, zonder technische woorden en zonder grap.
5. **Bestaat niet en mag niet zijn dezelfde tekst.**
6. **Een werkwoord door de hele handeling**: de knop, de titel van de bevestiging en de melding achteraf.

Tussen accolades staat wat de app invult: `{name}`, `{date}`.

---

## 1. Gedeeld

### Het menu (`app.nav`)

| Sleutel | Tekst |
|---|---|
| `app.nav.start` | Startpunt |
| `app.nav.projects` | Projecten |
| `app.nav.inquiries` | Uitvragen |
| `app.nav.dossiers` | Dossiers |
| `app.nav.network` | Netwerk |
| `app.nav.passport` | Paspoort |
| `app.nav.jobs` | Klussen |
| `app.nav.clients` | Opdrachtgevers |
| `app.nav.agenda` | Agenda |
| `app.nav.signing` | Te ondertekenen |
| `app.nav.notifications` | Meldingen |
| `app.nav.settings` | Instellingen |
| `app.nav.terms` | Voorwaarden |
| `app.nav.admin` | Beheer |
| `app.nav.collapse` | Menu inklappen |
| `app.nav.expand` | Menu uitklappen |
| `app.switcher.label` | Je werkt nu voor |
| `app.switcher.switch` | Wissel naar {name} |
| `app.nav.label` | Menu |
| `app.nav.group.work` | Werk |
| `app.nav.group.plan` | Plannen |
| `app.nav.group.people` | Mensen |
| `app.nav.group.hire` | Inhuren |
| `app.nav.group.you` | Voor jou |
| `app.nav.group.mine` | Mijn mensen |
| `app.nav.kind.soleTrader` | Zzp'er |
| `app.nav.kind.supplier` | Zzp'er met mensen |
| `app.meta.title` | {page} \| Kordis |
| `app.top.menuOpen` | Menu openen |
| `app.top.menuClose` | Menu sluiten |
| `app.account.label` | Je account |
| `app.account.signedIn` | Ingelogd als |
| `app.account.settings` | Instellingen |
| `app.account.account` | Account |
| `app.account.dark` | Donker |
| `app.account.light` | Licht |
| `app.account.signOut` | Uitloggen |
| `app.hire.freeLeft` | Je hebt nog {count} gratis dossiers. |

### Gewone woorden (`common`)

| Sleutel | Tekst |
|---|---|
| `common.save` | Opslaan |
| `common.saved` | Opgeslagen |
| `common.cancel` | Annuleren |
| `common.close` | Sluiten |
| `common.back` | Terug |
| `common.edit` | Wijzigen |
| `common.retry` | Probeer het opnieuw |
| `common.optional` | optioneel |
| `common.show` | Tonen |
| `common.hide` | Verbergen |
| `common.more` | Meer |
| `common.notifications` | Meldingen |
| `common.skipToContent` | Naar de inhoud |
| `common.yes` | Ja |
| `common.no` | Nee |
| `common.exVat` | zonder btw |
| `common.today` | vandaag |
| `common.since` | sinds {date} |
| `common.until` | tot {date} |
| `common.period` | {from} tot en met {to} |
| `common.periodShort` | {from} tot {to} |
| `common.filter.all` | Alle |
| `common.filter.from` | Van |
| `common.filter.to` | Tot en met |
| `common.filter.search` | Zoeken |
| `common.filter.open` | Filter |
| `common.filter.count` | {count} aan |
| `common.filter.remove` | {label} weghalen |
| `common.crumb` | Waar je bent |
| `common.form.unchanged` | Nog niets veranderd |
| `common.form.changes_one` | {count} wijziging |
| `common.form.changes_other` | {count} wijzigingen |

### Werklanden (`common.country`)

Nederland en de zes landen met landenregels (DOSSIER 9).

| Sleutel | Tekst |
|---|---|
| `common.country.nl` | Nederland |
| `common.country.be` | België |
| `common.country.de` | Duitsland |
| `common.country.fr` | Frankrijk |
| `common.country.at` | Oostenrijk |
| `common.country.ch` | Zwitserland |
| `common.country.gb` | Verenigd Koninkrijk |

### Telwoorden (`common.count`)

Voluit, aan het begin van een zin (DOSSIER 4.3).

| Sleutel | Tekst |
|---|---|
| `common.count.2` | Twee |
| `common.count.3` | Drie |
| `common.count.4` | Vier |
| `common.count.5` | Vijf |
| `common.count.6` | Zes |
| `common.count.7` | Zeven |
| `common.count.8` | Acht |
| `common.count.9` | Negen |

### Wie iets deed, en de bron (`common.attribution`, `common.source`)

`by` is altijd een mens (COMPONENTS 4.2). Datum en tijd staan er allebei, in de tijdzone van de gebruiker.

| Sleutel | Tekst |
|---|---|
| `common.attribution.assessed` | Beoordeeld door {name} op {date} om {time} |
| `common.attribution.locked` | Vastgelegd door {name} op {date} om {time} |
| `common.attribution.signed` | Getekend door {name} op {date} om {time} |
| `common.attribution.answered` | Beantwoord door {name} op {date} om {time} |
| `common.attribution.confirmed` | Bevestigd door {name} op {date} om {time} |
| `common.attribution.proposed` | Voorgesteld door {name} op {date} om {time} |
| `common.attribution.decided` | Besloten door {name} op {date} om {time} |
| `common.attribution.uploaded` | Toegevoegd door {name} op {date} om {time} |
| `common.attribution.withdrawn` | Ingetrokken door {name} op {date} om {time} |
| `common.attribution.cancelled` | Geannuleerd door {name} op {date} om {time} |
| `common.attribution.ip` | vanaf het adres {ip} |
| `common.source` | Bron: {note}, versie {version}, nagekeken op {date} |
| `common.source.link` | Bekijk de bron |
| `common.source.report` | Klopt dit niet meer? |

### Standen (`common.state`)

| Sleutel | Tekst |
|---|---|
| `common.state.failed.title` | Dit kon niet worden geladen |
| `common.state.failed.body` | Het ligt aan ons of aan de verbinding. Wat je had ingevuld is er nog. |
| `common.state.offline` | Je bent offline. Wat je nu doet, wordt niet opgeslagen. |
| `common.state.online` | Je bent weer verbonden. |
| `common.state.sessionExpired` | Je bent uitgelogd omdat je een tijd niets deed. Log opnieuw in, dan kom je terug waar je was. |
| `common.state.filtered.title` | Niets gevonden met deze filters |
| `common.state.filtered.reset` | Alles wissen |
| `common.autosave.saving` | Bezig met opslaan |
| `common.autosave.saved` | Opgeslagen |
| `common.autosave.failed` | Opslaan is niet gelukt. Probeer het opnieuw voor je verdergaat. |

### Fouten van een handeling (`common.error`)

| Sleutel | Tekst |
|---|---|
| `common.error.generic` | Dat is niet gelukt. Probeer het opnieuw. |
| `common.error.notFound` | Dit bestaat niet, of je kunt er niet bij. |
| `common.error.tooMany` | Dat was te vaak achter elkaar. Probeer het over {minutes} minuten opnieuw. |
| `common.error.cannotHire.cancelled` | Je abonnement is gestopt. Je kunt alles lezen en exporteren, maar niets nieuws maken. |
| `common.error.cannotHire.pilotEnded` | De pilot is afgelopen. Je kunt alles lezen en exporteren, maar niets nieuws maken. |
| `common.error.cannotHire.freeUsed` | Je tien gratis dossiers zijn gebruikt. |
| `common.error.cannotHire.link` | Naar Modules en abonnement |
| `common.error.file.tooLarge` | Dit bestand is groter dan 10 MB. Kies een kleiner bestand. |
| `common.error.file.type` | Dit soort bestand kan niet. Kies een pdf, een jpg of een png. |

### Velden (`common.field`)

| Sleutel | Tekst |
|---|---|
| `common.field.required` | Vul dit in. |
| `common.field.email` | Vul een e-mailadres in, zoals naam@bedrijf.nl. |
| `common.field.password.show` | Toon het wachtwoord |
| `common.field.password.hide` | Verberg het wachtwoord |
| `common.field.password.short` | Kies een wachtwoord van minstens twaalf tekens. |
| `common.field.password.weak` | Dit wachtwoord is makkelijk te raden. Maak het langer of gebruik een zin. |
| `common.field.password.ok` | Dit wachtwoord is sterk genoeg. |
| `common.field.number.less` | Een minder |
| `common.field.number.more` | Een meer |
| `common.confirm.type` | Typ {name} om te bevestigen |
| `common.bar.unchanged` | Nog niets veranderd |
| `common.tip.label` | Uitleg |
| `common.help.more` | Meer in Help |

De minimale lengte van twaalf tekens is ons voorstel. Hij moet gelijk zijn aan de instelling in Supabase.

### De rollen binnen een bedrijf (`common.role`)

| Sleutel | Naam | Wat hij kan |
|---|---|---|
| `common.role.owner` | Eigenaar | Alles, ook de instellingen van het bedrijf en het abonnement. |
| `common.role.planner` | Planner | Projecten maken, mensen inhuren, dossiers afronden en vastleggen. |
| `common.role.project_lead` | Projectleider | Zijn eigen projecten voorbereiden tot en met de uitkomst. Vastleggen doet een planner of de eigenaar. |
| `common.role.employee` | Medewerker | Zijn eigen agenda en wat hij moet tekenen. |

Wat een rol kan, als eigen tekst voor D1 (ARCHITECTUUR 3.41):

| Sleutel | Tekst |
|---|---|
| `common.role.planner.can` | Projecten maken, mensen inhuren, dossiers afronden en vastleggen. |
| `common.role.project_lead.can` | Zijn eigen projecten voorbereiden tot en met de uitkomst. Vastleggen doet een planner of de eigenaar. |
| `common.role.employee.can` | Zijn eigen agenda en wat hij moet tekenen. |

### Wat er wordt vastgelegd (`common.records`)

| Sleutel | Tekst |
|---|---|
| `common.records.title` | Dit leggen we vast |
| `common.records.name` | je naam |
| `common.records.email` | je e-mailadres |
| `common.records.timestamp` | de datum en de tijd |
| `common.records.ip` | het adres van je verbinding |
| `common.records.hash` | een kenmerk van het document, zodat te zien is dat het niet is gewijzigd |
| `common.records.signature` | je handtekening onder de opdrachtbevestiging |

---

## 2. Inloggen (C1)

| Sleutel | Tekst |
|---|---|
| `auth.login.title` | Inloggen |
| `auth.login.email` | E-mailadres |
| `auth.login.password` | Wachtwoord |
| `auth.login.submit` | Inloggen |
| `auth.login.busy` | Bezig met inloggen |
| `auth.login.forgot` | Wachtwoord vergeten |
| `auth.login.noAccount.pilot` | Nog geen account? Kordis werkt nu met uitgenodigde bedrijven. |
| `auth.login.noAccount.pilot.link` | Meld je aan als pilot |
| `auth.login.noAccount.open` | Nog geen account? Maak er een. |
| `auth.login.wrong` | Het e-mailadres of het wachtwoord klopt niet. |
| `auth.login.tooMany` | Te veel pogingen. Probeer het over {minutes} minuten opnieuw. |
| `auth.login.fromLink` | Log in, dan ga je terug naar de link die je opende. |
| `auth.login.expired` | Je bent uitgelogd. Log opnieuw in, dan ga je terug naar waar je was. |

---

## 3. Registreren (C2, C3, C4)

### Kiezen (C2)

| Sleutel | Tekst |
|---|---|
| `auth.choose.title` | Wat past bij jou? |
| `auth.choose.lead` | Deze keuze bepaalt hoe Kordis er voor je uitziet. |
| `auth.choose.company.title` | Bedrijf |
| `auth.choose.company.body` | Je huurt mensen in. Bijvoorbeeld een productiebedrijf, een podiumbouwer, een verhuurbedrijf, een organisator of een locatie. |
| `auth.choose.company.1` | Projecten met rollen en mensen |
| `auth.choose.company.2` | Een dossier per persoon, vastgelegd en getekend |
| `auth.choose.company.3` | Collega's die meewerken |
| `auth.choose.company.price` | Vanaf € 29 per maand, zonder btw |
| `auth.choose.worker.title` | Zzp'er |
| `auth.choose.worker.body` | Je wordt ingehuurd. |
| `auth.choose.worker.1` | Je werk-paspoort met certificaten |
| `auth.choose.worker.2` | Je eigen prijs en voorwaarden |
| `auth.choose.worker.3` | Je klussen en je dossiers |
| `auth.choose.worker.price` | Gratis |
| `auth.choose.crew` | Huur je als zzp'er ook zelf mensen in, of lever je crew? Begin als zzp'er. Zelf mensen inhuren en Crew leveren zet je later aan in Instellingen. |
| `auth.choose.hasAccount` | Heb je al een account? Log in. |
| `auth.choose.pilot.title` | Kordis werkt nu op uitnodiging |
| `auth.choose.pilot.body` | Tot oktober 2027 werken we met een klein aantal bedrijven. Wil je meedoen, meld je dan aan. |

### Het formulier (C3)

| Sleutel | Tekst |
|---|---|
| `auth.register.title.company` | Maak een account voor je bedrijf |
| `auth.register.title.worker` | Maak je account als zzp'er |
| `auth.register.switch.company` | Ben je zzp'er? Wissel. |
| `auth.register.switch.worker` | Huur je mensen in als bedrijf? Wissel. |
| `auth.register.firstName` | Voornaam |
| `auth.register.lastName` | Achternaam |
| `auth.register.email` | E-mailadres |
| `auth.register.email.locked` | Dit is het adres van je uitnodiging. |
| `auth.register.password` | Wachtwoord |
| `auth.register.orgName.company` | Bedrijfsnaam |
| `auth.register.orgName.worker` | Naam van je onderneming |
| `auth.register.orgName.worker.hint` | De naam waaronder je bij de KvK staat. |
| `auth.register.country` | Land van vestiging |
| `auth.register.country.nl` | Nederland |
| `auth.register.country.be` | Belgie |
| `auth.register.country.de` | Duitsland |
| `auth.register.country.other` | Een ander land |
| `auth.register.number.kvk` | KvK-nummer |
| `auth.register.number.kvk.error` | Een KvK-nummer heeft acht cijfers. |
| `auth.register.number.kbo` | Ondernemingsnummer |
| `auth.register.number.kbo.error` | Een ondernemingsnummer heeft tien cijfers. |
| `auth.register.number.ust` | Btw-nummer (USt-IdNr) |
| `auth.register.number.ust.hint` | Heb je dat niet, vul dan je Steuernummer in. |
| `auth.register.number.tradeRegister` | Nummer in het Handelsregister |
| `auth.register.number.tradeRegister.hint` | Alleen als je onderneming daar staat. |
| `auth.register.number.other` | Registratienummer van je onderneming |
| `auth.register.number.vat` | Btw-nummer |
| `auth.register.sector` | Sector |
| `auth.register.sector.hint` | Hiermee kiezen we de voorbeelden bij de vragen. Je kunt het later wijzigen. |
| `auth.register.accept.terms` | Ik ga akkoord met de voorwaarden en heb de privacyverklaring gelezen. |
| `auth.register.accept.dpa` | Namens {orgName} ga ik akkoord met de verwerkersovereenkomst. |
| `auth.register.accept.pilot` | Ik ga akkoord met de pilotafspraak. |
| `auth.register.accept.error` | Zonder dit akkoord kunnen we geen account maken. |
| `auth.register.read.terms` | Lees de voorwaarden |
| `auth.register.read.privacy` | Lees de privacyverklaring |
| `auth.register.read.dpa` | Lees de verwerkersovereenkomst |
| `auth.register.read.pilot` | Lees de pilotafspraak |
| `auth.register.submit` | Account maken |
| `auth.register.busy` | Bezig met aanmaken |
| `auth.register.failed` | Het account is niet gemaakt. Wat je hebt ingevuld staat er nog, behalve je wachtwoord. Probeer het opnieuw. |
| `auth.register.foreign` | De vragen van het dossier volgen de Nederlandse regels. Voor een onderneming buiten Nederland kan iets anders gelden. Ga dat zelf na. |
| `auth.register.invite.expired.title` | Deze uitnodiging is verlopen |
| `auth.register.invite.expired.body` | Vraag ons om een nieuwe, dan sturen we hem opnieuw. |
| `auth.register.invite.request` | Vraag een nieuwe uitnodiging |

### E-mail bevestigen (C4)

| Sleutel | Tekst |
|---|---|
| `auth.confirm.title` | Bevestig je e-mailadres |
| `auth.confirm.body` | We hebben een mail gestuurd naar {email}. Open de link in die mail. |
| `auth.confirm.tip` | Geen mail? Kijk in de map voor ongewenste mail. |
| `auth.confirm.resend` | Stuur de mail opnieuw |
| `auth.confirm.resent` | De mail is opnieuw verstuurd. Over {seconds} seconden kan het nog een keer. |
| `auth.confirm.wrong` | Verkeerd e-mailadres? Terug naar het formulier. |
| `auth.confirm.done` | Je e-mailadres is bevestigd. |
| `auth.confirm.expired.title` | Deze link werkt niet meer |
| `auth.confirm.expired.body` | Hij is verlopen of al gebruikt. Laat een nieuwe sturen. |

Het bericht als het e-mailadres al een account heeft, staat niet op de pagina maar in de mail (deel 3): de pagina toont altijd `auth.confirm.body`.

---

## 4. Wachtwoord vergeten en herstellen (C5, C6)

| Sleutel | Tekst |
|---|---|
| `auth.forgot.title` | Wachtwoord vergeten |
| `auth.forgot.lead` | Vul je e-mailadres in. Je krijgt een link om een nieuw wachtwoord te kiezen. |
| `auth.forgot.submit` | Stuur de link |
| `auth.forgot.sent.title` | Kijk in je mail |
| `auth.forgot.sent.body` | Als dit adres een account heeft, is er een mail onderweg met een link. De link is een uur geldig. |
| `auth.forgot.tooMany` | Je hebt net al een link gevraagd. Probeer het over {minutes} minuten opnieuw. |
| `auth.forgot.back` | Terug naar inloggen |
| `auth.reset.title` | Kies een nieuw wachtwoord |
| `auth.reset.password` | Nieuw wachtwoord |
| `auth.reset.submit` | Wachtwoord opslaan |
| `auth.reset.done` | Je wachtwoord is gewijzigd. Op andere apparaten ben je uitgelogd. |
| `auth.reset.expired.title` | Deze link werkt niet meer |
| `auth.reset.expired.body` | Hij is verlopen of al gebruikt. Vraag een nieuwe aan. |
| `auth.reset.expired.again` | Vraag een nieuwe link |

De geldigheid van een uur is ons voorstel en moet gelijk zijn aan de instelling in Supabase.

---

## 5. De linkpagina's, het patroon (D00)

| Sleutel | Tekst |
|---|---|
| `link.footer.what` | Planning en afspraken voor de evenementensector. |
| `link.footer.workers` | Wat is Kordis voor zzp'ers? |
| `link.footer.privacy` | Privacyverklaring |
| `link.validUntil` | Deze link is geldig tot {date}. |
| `link.meta.title` | {page} \| Kordis |
| `link.art.pass` | Een pas aan een keycord die scheef aan een hoek hangt |
| `link.expired.title` | Deze link is verlopen |
| `link.expired.body` | {sender} stuurde je deze link. Vraag een nieuwe aan, dan krijgt {sender} een bericht. |
| `link.expired.request` | Vraag een nieuwe link |
| `link.expired.requested` | Je verzoek is verstuurd. Je krijgt een mail zodra er een nieuwe link is. |
| `link.invalid.title` | Deze link werkt niet |
| `link.invalid.body` | Hij is verlopen of klopt niet. Open de link uit je laatste mail, of vraag de afzender om een nieuwe. |
| `link.used.title` | Deze link is al gebruikt |
| `link.used.body` | Op {date} is hiermee {what}. |
| `link.used.toApp` | Bekijk het in Kordis |
| `link.revoked.title` | Deze link is ingetrokken |
| `link.revoked.body` | {sender} heeft hem ingetrokken. |
| `link.blocked.title` | Deze link is geblokkeerd |
| `link.blocked.body` | Er zijn te veel pogingen gedaan. De afzender kan je een nieuwe sturen. |
| `link.otherAccount.title` | Je bent ingelogd met een ander account |
| `link.otherAccount.body` | Deze link is voor {intendedFor}. Je bent nu ingelogd als {signedInAs}. |
| `link.otherAccount.switch` | Log uit en ga verder als {intendedFor} |
| `link.account.title` | Maak eerst een account |
| `link.account.reason.accept` | Om te accepteren heb je een account nodig. Het kost niets. |
| `link.account.reason.propose` | Om iets anders voor te stellen heb je een account nodig. Het kost niets. |
| `link.account.reason.answer` | Om te antwoorden heb je een account nodig. Het kost niets. |
| `link.account.email` | Je e-mailadres is {email}. |
| `link.account.submit` | Maak een account en ga verder |
| `link.account.hasAccount` | Heb je al een account? Log in. |

`link.invalid` zegt hetzelfde bij een link die niet bestaat en een link die is verlopen zonder dat we de afzender mogen noemen.

---

## 6. Uitnodiging accepteren (D1)

### Voor een collega

| Sleutel | Tekst |
|---|---|
| `invite.member.title` | {inviter} nodigt je uit bij {orgName} |
| `invite.member.role` | Je wordt {role}. |
| `invite.member.accept` | Accepteren |
| `invite.member.decline` | Dit is niet voor mij |
| `invite.member.declined` | De uitnodiging is ingetrokken. {inviter} krijgt een bericht. |
| `invite.member.secondOrg` | Je hebt al een account. Na het accepteren werk je voor twee ondernemingen en kies je in Kordis voor welke. |
| `invite.member.ownBusiness` | Je eigen paspoort en je eigen klussen blijven van jou. {orgName} ziet ze niet. |
| `invite.member.usedWhat` | de uitnodiging geaccepteerd |

### In E (O.32)

Toegang, niet rol (ARCHITECTUUR 3.168). De rollen op het werk heten op deze pagina Je rollen op het werk.

| Sleutel | Tekst |
|---|---|
| `invite.member.access` | Je krijgt toegang als {access}. |
| `invite.access.planner` | Je maakt projecten, huurt mensen in en rondt dossiers af en legt ze vast. |
| `invite.access.project_lead` | Je bereidt je eigen projecten voor tot en met de uitkomst. Vastleggen doet een planner of de eigenaar. |
| `invite.access.employee` | Je ziet je eigen shifts in je agenda en wat je moet tekenen. {orgName} kan je na het accepteren direct op shifts zetten. |
| `invite.access.crew` | Je ziet je eigen shifts in je agenda, je paspoort, wat je moet tekenen en Berichten. |
| `invite.member.workRoles` | Je rollen op het werk |
| `invite.member.crew.other` | Werk je ook voor een andere leverancier? Die ziet niet wat je via {orgName} doet. |
| `invite.member.summary` | Toegang als {access} bij {orgName} |
| `invite.pilot.summary` | De pilot van Kordis |

### Voor een pilotbedrijf

| Sleutel | Tekst |
|---|---|
| `invite.pilot.title` | Welkom bij de pilot van Kordis |
| `invite.pilot.1` | Je gebruikt Kordis voor je echte klussen, tot oktober 2027. |
| `invite.pilot.2` | Voor een bedrijf kost het in die tijd niets. Voor een zzp'er is Kordis gratis. |
| `invite.pilot.3` | Je vertelt ons wat werkt en wat niet. |
| `invite.pilot.submit` | Maak je account |
| `invite.pilot.usedWhat` | je account gemaakt |

---

## 7. Instellingen

### Het menu (`settings.nav`)

| Sleutel | Tekst |
|---|---|
| `settings.nav.account` | Account |
| `settings.nav.org` | Onderneming |
| `settings.nav.team` | Team en rollen |
| `settings.nav.roles` | Onze rollen |
| `settings.nav.modules` | Modules |
| `settings.nav.notifications` | Meldingen |
| `settings.nav.agenda` | Agenda koppelen |
| `settings.nav.privacy` | Privacy |

### Account (H1)

| Sleutel | Tekst |
|---|---|
| `settings.account.title` | Account |
| `settings.account.name` | Naam |
| `settings.account.name.note` | Een nieuwe naam verandert geen document dat je al hebt getekend. |
| `settings.account.email` | E-mailadres |
| `settings.account.email.change` | E-mailadres wijzigen |
| `settings.account.email.new` | Nieuw e-mailadres |
| `settings.account.email.password` | Je wachtwoord |
| `settings.account.email.pending` | {email} is nog niet bevestigd. Open de link in de mail die we daarheen stuurden. |
| `settings.account.email.resend` | Stuur de mail opnieuw |
| `settings.account.email.cancel` | Wijziging annuleren |
| `settings.account.email.taken` | Dit e-mailadres hoort al bij een ander account. |
| `settings.account.email.done` | Je e-mailadres is gewijzigd. |
| `settings.account.password` | Wachtwoord |
| `settings.account.password.change` | Wachtwoord wijzigen |
| `settings.account.password.current` | Huidig wachtwoord |
| `settings.account.password.new` | Nieuw wachtwoord |
| `settings.account.password.done` | Je wachtwoord is gewijzigd. Op andere apparaten ben je uitgelogd. |
| `settings.account.password.wrong` | Dit wachtwoord klopt niet. |
| `settings.account.phone` | Telefoonnummer |
| `settings.account.phone.worker` | De bedrijven in je netwerk zien dit nummer. Verder niemand. |
| `settings.account.phone.invalid` | Gebruik alleen cijfers, spaties, + en -. |
| `settings.account.language` | Taal |
| `settings.account.language.nl` | Nederlands |
| `settings.account.theme` | Weergave |
| `settings.account.theme.light` | Licht |
| `settings.account.theme.dark` | Donker |
| `settings.account.theme.system` | Zoals mijn apparaat |
| `settings.account.orgs` | Mijn ondernemingen |
| `settings.account.logout` | Uitloggen |
| `settings.account.logout.here` | Op dit apparaat |
| `settings.account.logout.everywhere` | Op alle apparaten |
| `settings.account.logoutAll` | Uitloggen op alle apparaten |
| `settings.account.details` | Naam en telefoonnummer |
| `settings.account.signIn` | Inloggen |
| `settings.account.preferences` | Voorkeuren |

### Onderneming (H2)

| Sleutel | Tekst |
|---|---|
| `settings.org.title` | Onderneming |
| `settings.org.lead` | Zo staat je onderneming in documenten en bij anderen. |
| `settings.org.details` | Gegevens van de onderneming |
| `settings.org.name` | Naam |
| `settings.org.tradeName` | Handelsnaam |
| `settings.org.tradeName.hint` | Alleen als die anders is dan de naam. |
| `settings.org.name.note` | Getekende documenten en vastgelegde dossiers houden de oude naam. |
| `settings.org.saved` | De gegevens zijn opgeslagen. Ze gelden voor nieuwe documenten. |
| `settings.org.verified` | Gecontroleerd op {date} |
| `settings.org.unverified` | Nog niet gecontroleerd |
| `settings.org.verify` | Controleren bij de KvK |
| `settings.org.verify.notFound` | Dit nummer staat niet bij de KvK. Kijk of het klopt. |
| `settings.org.verify.unavailable` | De KvK is nu niet bereikbaar. Je kunt gewoon verder, we proberen het later opnieuw. |
| `settings.org.verify.daily` | Controleren kan een keer per dag. |
| `settings.org.verify.adopt` | Neem de naam en het adres over zoals ze bij de KvK staan |
| `settings.org.verify.found` | Bij de KvK staat: {name}, {address}. |
| `settings.org.country.change` | Land of nummer wijzigen |
| `settings.org.country.note` | Na het wijzigen begint de controle opnieuw. |
| `settings.org.foreign` | Een nummer uit dit land controleren we nog niet. |
| `settings.org.vat` | Btw-nummer |
| `settings.org.address` | Adres |
| `settings.org.addressLine` | Straat en huisnummer |
| `settings.org.postalCode` | Postcode |
| `settings.org.city` | Plaats |
| `settings.org.contact` | Contact voor zaken |
| `settings.org.contact.email` | E-mailadres voor zaken |
| `settings.org.contact.phone` | Telefoonnummer voor zaken |
| `settings.org.signer` | Wie tekent namens de onderneming |
| `settings.org.signer.hint` | Deze naam en functie komen onder documenten. |
| `settings.org.signer.name` | Naam |
| `settings.org.signer.title` | Functie |
| `settings.org.insurance.worker` | Je verzekeringen staan in je paspoort. |
| `settings.org.card` | Zo zien anderen je onderneming |
| `settings.org.readonly` | Alleen de eigenaar kan dit wijzigen. |
| `settings.org.missing` | Voor de opdrachtbevestiging ontbreekt nog: {fields}. |

### Team en rollen (H3)

| Sleutel | Tekst |
|---|---|
| `settings.team.title` | Team en rollen |
| `settings.team.members` | Je team |
| `settings.team.invite` | Collega uitnodigen |
| `settings.team.invite.email` | E-mailadres van je collega |
| `settings.team.invite.role` | Rol |
| `settings.team.invite.submit` | Uitnodiging versturen |
| `settings.team.invite.sent` | De uitnodiging is verstuurd naar {email}. |
| `settings.team.lastSeen` | Laatst ingelogd op {date} |
| `settings.team.neverSeen` | Nog niet ingelogd |
| `settings.team.open` | Open uitnodigingen |
| `settings.team.open.resend` | Opnieuw sturen |
| `settings.team.open.revoke` | Intrekken |
| `settings.team.rights` | Wat een rol mag |
| `settings.team.roleChanged` | {name} is nu {role}. |
| `settings.team.remove` | Toegang intrekken |
| `settings.team.remove.title` | Toegang van {name} intrekken |
| `settings.team.remove.body` | {name} kan niet meer bij {orgName}. Wat {name} heeft gedaan, blijft staan met zijn naam. |
| `settings.team.remove.done` | De toegang van {name} is ingetrokken. |
| `settings.team.transfer` | Eigenaarschap overdragen |
| `settings.team.transfer.title` | Eigenaarschap overdragen aan {name} |
| `settings.team.transfer.body` | {name} wordt eigenaar van {orgName}. Jij wordt planner. Je kunt dit daarna niet zelf terugdraaien. |
| `settings.team.transfer.password` | Je wachtwoord |
| `settings.team.transfer.done` | {name} is nu eigenaar. |
| `settings.team.empty.title` | Je werkt alleen |
| `settings.team.empty.body` | Dat werkt prima. Een collega is handig als iemand anders ook projecten maakt of mensen inhuurt. |
| `settings.team.empty.worker` | Een collega is iemand die meewerkt in je administratie. Niet iemand die je inhuurt. |
| `settings.team.leadNoProject` | {name} ziet nog niets. Een projectleider ziet alleen de projecten waar hij leider van is. |
| `settings.team.since` | Lid sinds {date} |
| `settings.team.you` | Jij |
| `settings.team.actions` | Wat je met {name} kunt doen |
| `settings.team.invite.conflict` | Dit e-mailadres hoort al bij je team. |
| `settings.team.open.sent` | Verstuurd op {date} |
| `settings.team.open.until` | Geldig tot {date} |
| `settings.team.open.resent` | De uitnodiging is opnieuw verstuurd naar {email}. |
| `settings.team.open.revoked` | De uitnodiging aan {email} is ingetrokken. |
| `settings.team.rights.action` | Wat |
| `settings.team.rights.yes` | Ja |
| `settings.team.rights.no` | Nee |
| `settings.team.rights.own` | Eigen projecten |
| `settings.team.rights.leadCreate` | Ja, en wordt er leider van |
| `settings.team.rights.leadNetwork` | De mensen op eigen projecten |
| `settings.team.rights.row.projectCreate` | Project aanmaken |
| `settings.team.rights.row.projectEdit` | Project bewerken, archiveren |
| `settings.team.rights.row.leads` | Projectleiders toewijzen |
| `settings.team.rights.row.roles` | Rollen op een project maken en de elf vragen beantwoorden |
| `settings.team.rights.row.hire` | Persoon inhuren, klus annuleren |
| `settings.team.rights.row.finish` | Afronden per persoon, de uitkomst zien |
| `settings.team.rights.row.lock` | Dossier vastleggen of intrekken |
| `settings.team.rights.row.doubt` | Besluit bij Twijfel vastleggen |
| `settings.team.rights.row.confirmation` | Opdrachtbevestiging intrekken |
| `settings.team.rights.row.export` | De bundel exporteren |
| `settings.team.rights.row.prices` | Prijzen en afspraken van een klus zien |
| `settings.team.rights.row.passport` | Paspoort en intake van een ingehuurde persoon zien |
| `settings.team.rights.row.network` | Netwerk zien |
| `settings.team.rights.row.networkInvite` | Iemand uitnodigen voor het netwerk, vaste afspraken maken |
| `settings.team.rights.row.agreements` | Vaste afspraken lezen |
| `settings.team.rights.row.request` | Uitvraag maken, versturen, toewijzen |
| `settings.team.rights.row.signAll` | Document voor iedereen op het project laten tekenen |
| `settings.team.rights.row.history` | Historie van een project zien |
| `settings.team.rights.row.admin` | Team, onderneming, modules en abonnement |
| `settings.team.rights.row.own` | Eigen agenda, eigen paspoort, eigen documenten tekenen |

### Modules en abonnement (H4)

| Sleutel | Tekst |
|---|---|
| `settings.modules.title` | Modules en abonnement |
| `settings.modules.have` | Wat je hebt |
| `settings.modules.more` | Wat je kunt aanzetten |
| `settings.modules.core` | Mensen en dossiers |
| `settings.modules.pilot.title` | Je doet mee aan de pilot |
| `settings.modules.pilot.body` | Tot {date} kost Kordis niets. Daarna is het € 49,50 per maand, zonder btw. Er gaat niets vanzelf over in een abonnement. We nemen voor die datum contact met je op. |
| `settings.modules.worker.free.title` | Je account is gratis |
| `settings.modules.worker.free.body` | En dat blijft zo. Je paspoort, je voorwaarden, je klussen en ondertekenen kosten niets. |
| `settings.modules.hire.title` | Zelf mensen inhuren |
| `settings.modules.hire.body` | Voor als je een klus aanneemt en je eigen mensen meebrengt. Je bent dan hun opdrachtgever en maakt voor ieder een dossier. De eerste tien dossiers zijn gratis, daarna € 49,50 per maand. |
| `settings.modules.hire.enable` | Aanzetten |
| `settings.modules.hire.confirm.title` | Zelf mensen inhuren aanzetten |
| `settings.modules.hire.confirm.body` | Projecten, Dossiers en Netwerk komen in je menu. Je legt dan gegevens van anderen vast. Daarom ga je akkoord met de verwerkersovereenkomst. |
| `settings.modules.hire.confirm.accept` | Ik ga akkoord met de verwerkersovereenkomst. |
| `settings.modules.hire.confirm.read` | Lees de verwerkersovereenkomst |
| `settings.modules.hire.done` | Zelf mensen inhuren staat aan. |
| `settings.modules.hire.left` | Je hebt nog {count} gratis dossiers. |
| `settings.modules.hire.leftLow` | Je hebt nog {count} gratis dossiers. Daarna is het € 49,50 per maand. |
| `settings.modules.hire.leftNone` | Je tien gratis dossiers zijn gebruikt. |
| `settings.modules.hire.disable` | Uitzetten |
| `settings.modules.hire.disable.blocked` | Dit kan niet zolang er klussen lopen waar jij opdrachtgever bent. |
| `settings.modules.hire.disable.note` | Je projecten en dossiers blijven te lezen. |
| `settings.modules.hire.disabled` | Zelf mensen inhuren staat uit. |
| `settings.modules.ended.title` | Je kunt alles lezen en exporteren |
| `settings.modules.ended.body` | Iets nieuws maken kan niet meer. |

De teksten voor betalen, facturen en opzeggen komen aan het einde van de pilot, met de bouw van het betalen.

---

## 8. Systeempagina's (I1, I2, I3)

| Sleutel | Tekst |
|---|---|
| `system.notFound.title` | Deze pagina staat stil |
| `system.notFound.docTitle` | Deze pagina bestaat niet |
| `system.notFound.art` | Een verreiker met een platte band |
| `system.notFound.body` | Deze pagina bestaat niet. Het adres klopt niet, of de pagina is verplaatst. |
| `system.notFound.home` | Naar Home |
| `system.notFound.start` | Naar je startpunt |
| `system.notFound.contact` | Contact |
| `system.forbidden.title` | Hier staat een hek voor |
| `system.forbidden.art` | Twee dranghekken voor een podium |
| `system.forbidden.role` | Dit is voor de eigenaar van {orgName}. Dat is {ownerName}. |
| `system.forbidden.otherOrg` | Deze pagina hoort bij {orgName}. Je werkt nu voor {activeOrgName}. |
| `system.forbidden.otherOrg.switch` | Wissel naar {orgName} |
| `system.forbidden.hiring` | Dit hoort bij Zelf mensen inhuren. Dat zet je aan in Modules en abonnement. |
| `system.forbidden.module` | Dit hoort bij {moduleName}, en die staat niet aan. |
| `system.error.title` | Even geen licht |
| `system.error.docTitle` | Er ging iets mis |
| `system.error.art` | Een spot met een doorgebrande lamp |
| `system.error.body.saved` | Dit ligt aan ons. Wat je had ingevuld is bewaard. |
| `system.error.body.unsure` | Dit ligt aan ons. Wat je het laatst deed, is mogelijk niet opgeslagen. |
| `system.error.reference` | Kenmerk: {reference}. Geef dit door als je contact opneemt. |

---

## 8a. Ons eigen beheer (T, stap B.1)

Alleen voor de beheerder van Kordis (ARCHITECTUUR 3.46). De onderdelen T1 tot en met T5 krijgen hun teksten bij hun eigen stap.

| Sleutel | Tekst |
|---|---|
| `admin.title` | Beheer |
| `admin.nav.label` | Menu van het beheer |
| `admin.nav.overview` | Aanmeldingen |
| `admin.toApp` | Naar je startpunt |

Bij stap B.2 (T1, ARCHITECTUUR 3.47):

| Sleutel | Tekst |
|---|---|
| `admin.tabs.inbox` | Aanmeldingen en vragen |
| `admin.tabs.customers` | Klanten |
| `admin.mfa.enroll.title` | Koppel een app voor de code |
| `admin.mfa.enroll.body` | Het beheer vraagt na je wachtwoord een code. Scan de QR-code met een app zoals Google Authenticator of 1Password, en typ de code die de app toont. |
| `admin.mfa.enroll.qr` | QR-code om de app te koppelen |
| `admin.mfa.enroll.secret` | Kun je niet scannen? Typ deze sleutel in de app: {secret} |
| `admin.mfa.verify.title` | Typ de code uit je app |
| `admin.mfa.verify.body` | Het beheer vraagt na je wachtwoord ook de code die je app nu toont. |
| `admin.mfa.code` | Code uit de app |
| `admin.mfa.code.hint` | Zes cijfers |
| `admin.mfa.submit` | Doorgaan |
| `admin.mfa.wrong` | Deze code klopt niet. Typ de code die de app nu toont. |
| `admin.mfa.failed` | Dit lukte niet. Probeer het opnieuw. |
| `admin.inbox.filter.label` | Welke |
| `admin.inbox.filter.open` | Open |
| `admin.inbox.filter.all` | Alles |
| `admin.inbox.kind.application` | Aanmelding voor de pilot |
| `admin.inbox.kind.message` | Vraag via Contact |
| `admin.inbox.party.company` | Bedrijf |
| `admin.inbox.party.sole_trader` | Zzp'er |
| `admin.inbox.party.both` | Bedrijf en zzp'er |
| `admin.inbox.hires` | Huurt {range} mensen per jaar in |
| `admin.inbox.received` | Binnen op {date} |
| `admin.inbox.state.new` | Nieuw |
| `admin.inbox.state.contacted` | Benaderd |
| `admin.inbox.state.invited` | Uitgenodigd |
| `admin.inbox.state.declined` | Afgewezen |
| `admin.inbox.state.answered` | Beantwoord |
| `admin.inbox.note` | Notitie |
| `admin.inbox.reply` | Antwoorden |
| `admin.inbox.contacted` | Zet op Benaderd |
| `admin.inbox.decline` | Zet op Afgewezen |
| `admin.inbox.answered` | Zet op Beantwoord |
| `admin.inbox.reopen` | Weer open |
| `admin.inbox.invite` | Uitnodigen |
| `admin.inbox.invite.done` | De uitnodiging is verstuurd. |
| `admin.inbox.invite.notSent` | De mail is niet verstuurd. Stuur deze link zelf: |
| `admin.inbox.empty.title` | Niets open |
| `admin.inbox.empty.body` | Nieuwe aanmeldingen en vragen komen hier. |
| `admin.inbox.emptyAll.title` | Nog niets binnen |
| `admin.customers.search` | Zoek op naam of nummer |
| `admin.customers.searchHint` | Minstens twee tekens. |
| `admin.customers.none` | Geen klant gevonden. |
| `admin.customers.members` | Gebruikers: {count} |
| `admin.customers.since` | Klant sinds {date} |
| `admin.customers.hiring` | Huurt zelf mensen in |
| `admin.customers.modules` | Modules |
| `admin.customers.modules.none` | Geen modules |
| `admin.customers.module.core` | Mensen en dossiers |
| `admin.customers.source.pilot` | pilot |
| `admin.customers.source.subscription` | abonnement |
| `admin.customers.source.free` | gratis |
| `admin.customers.until` | tot {date} |
| `admin.customers.users` | Gebruikers |
| `admin.customers.noContent` | De inhoud van dossiers zie je hier niet. |
| `admin.customers.back` | Terug naar de klanten |
| `admin.customers.submit` | Zoeken |

Bij stap B.3 (T4, ARCHITECTUUR 3.48):

| Sleutel | Tekst |
|---|---|
| `admin.nav.visits` | Bezoek |
| `admin.visits.title` | Bezoek |
| `admin.visits.period` | Periode |
| `admin.visits.period.7` | 7 dagen |
| `admin.visits.period.30` | 30 dagen |
| `admin.visits.period.90` | 90 dagen |
| `admin.visits.views` | Bekeken pagina's |
| `admin.visits.visits` | Bezoeken |
| `admin.visits.visits.note` | Een schatting: een eerste pagina die niet vanaf de eigen site is geopend. |
| `admin.visits.pilot` | Aanmeldingen voor de pilot |
| `admin.visits.newsletter` | Inschrijvingen op de nieuwsbrief |
| `admin.visits.change.up` | {count} meer dan de periode ervoor |
| `admin.visits.change.down` | {count} minder dan de periode ervoor |
| `admin.visits.change.same` | Even veel als de periode ervoor |
| `admin.visits.days` | Bekeken pagina's per dag |
| `admin.visits.days.label` | Lijngrafiek van de bekeken pagina's per dag |
| `admin.visits.pages` | Meest bekeken pagina's |
| `admin.visits.referrers` | Waar bezoekers vandaan komen |
| `admin.visits.direct` | Direct |
| `admin.visits.devices` | Telefoon of computer |
| `admin.visits.mobile` | Telefoon |
| `admin.visits.desktop` | Computer |
| `admin.visits.cta` | Van pagina naar aanmelding |
| `admin.visits.cta.note` | Klikken op de knop van de pilot, per pagina en per plek. |
| `admin.visits.empty` | Er is nog geen bezoek geteld in deze periode. |

Bij stap B.4 (T5, ARCHITECTUUR 3.49):

| Sleutel | Tekst |
|---|---|
| `admin.nav.posts` | Berichten |
| `admin.posts.title` | Berichten |
| `admin.posts.new` | Nieuw bericht |
| `admin.posts.edit` | Bewerken |
| `admin.posts.edit.title` | Bericht bewerken |
| `admin.posts.back` | Terug naar Berichten |
| `admin.posts.empty` | Er zijn nog geen artikelen. |
| `admin.posts.folder.blog` | Backstage |
| `admin.posts.folder.uitleg` | Uitleg |
| `admin.posts.draft` | Concept |
| `admin.posts.stale` | Verouderd |
| `admin.posts.invalid` | De kop klopt niet |
| `admin.posts.checkedOn` | Nagekeken op {date} |
| `admin.posts.field.folder` | Soort |
| `admin.posts.field.title` | Titel |
| `admin.posts.field.slug` | Adres |
| `admin.posts.field.slug.hint` | Volgt uit de titel en ligt vast na het eerste opslaan. |
| `admin.posts.field.description` | Omschrijving |
| `admin.posts.field.category` | Categorie |
| `admin.posts.field.date` | Datum |
| `admin.posts.field.day.hint` | Een dag als 2026-12-20. |
| `admin.posts.field.aboutRules` | Gaat over regels |
| `admin.posts.field.learn` | Artikel in Uitleg |
| `admin.posts.field.learn.none` | Geen |
| `admin.posts.field.version` | Versie |
| `admin.posts.field.lastCheckedAt` | Nagekeken op |
| `admin.posts.field.draft` | Concept: niet op de site |
| `admin.posts.field.body` | Tekst in Markdown |
| `admin.posts.sources` | Bronnen |
| `admin.posts.source.name` | Naam |
| `admin.posts.source.url` | Link |
| `admin.posts.source.consultedAt` | Geraadpleegd op |
| `admin.posts.source.add` | Bron toevoegen |
| `admin.posts.source.remove` | Bron weghalen |
| `admin.posts.source.label` | Bron {number} |
| `admin.posts.preview` | Voorbeeld |
| `admin.posts.view.label` | Weergave van de tekst |
| `admin.posts.view.write` | Schrijven |
| `admin.posts.view.both` | Naast elkaar |
| `admin.posts.panel.publish` | Publiceren |
| `admin.posts.panel.details` | Over het bericht |
| `admin.posts.panel.publish.live` | Staat op de site na opslaan. |
| `admin.posts.panel.publish.draft` | Staat niet op de site. Alleen jij ziet het hier. |

Bij stap B.7:

| Sleutel | Tekst |
|---|---|
| `admin.nav.errors` | Fouten |
| `admin.errors.title` | Fouten in de app |
| `admin.errors.intro` | De fouten die de app zelf opvangt. Een fout blijft negentig dagen bewaard. |
| `admin.errors.tab.latest` | Laatste fouten |
| `admin.errors.tab.frequent` | Vaakst |
| `admin.errors.search` | Kenmerk |
| `admin.errors.search.hint` | De acht tekens die iemand doorgeeft, zoals K7Q2M9XA. |
| `admin.errors.search.button` | Zoeken |
| `admin.errors.search.clear` | Alle fouten |
| `admin.errors.notFound` | Geen fout met dit kenmerk. Een fout blijft negentig dagen bewaard. |
| `admin.errors.empty` | Er is nog geen fout opgevangen. |
| `admin.errors.more` | Meer |
| `admin.errors.page` | Pagina |
| `admin.errors.release` | Versie |
| `admin.errors.where` | Waar in de code |
| `admin.errors.noStack` | Geen regels uit de code. |
| `admin.errors.count` | {count} keer |
| `admin.errors.last` | Laatst: {moment} |
| `admin.errors.period` | Periode |
| `admin.errors.device.mobile` | Telefoon |
| `admin.errors.device.desktop` | Computer |

Bij stap B.8:

| Sleutel | Tekst |
|---|---|
| `admin.nav.newsletter` | Nieuwsbrief |
| `admin.newsletter.title` | Nieuwsbrief |
| `admin.newsletter.intro` | Wie de nieuwsbrief wil ontvangen. Een afgemeld of nooit bevestigd adres gaat na dertig dagen weg. |
| `admin.newsletter.state.subscribed` | Ingeschreven |
| `admin.newsletter.state.pending` | Wacht op bevestiging |
| `admin.newsletter.state.unsubscribed` | Afgemeld |
| `admin.newsletter.search` | Adres |
| `admin.newsletter.search.hint` | Een adres of een deel ervan. |
| `admin.newsletter.search.button` | Zoeken |
| `admin.newsletter.empty` | Hier staat nog niemand. |
| `admin.newsletter.notFound` | Geen adres gevonden. |
| `admin.newsletter.more` | Meer |
| `admin.newsletter.source.blog` | via Backstage |
| `admin.newsletter.source.post` | via een artikel |
| `admin.newsletter.source.account` | via het account |
| `admin.newsletter.at.subscribed` | Bevestigd op {date} |
| `admin.newsletter.at.pending` | Aangevraagd op {date} |
| `admin.newsletter.at.unsubscribed` | Afgemeld op {date} |

Bij stap B.9:

| Sleutel | Tekst |
|---|---|
| `admin.nav.admins` | Beheerders |
| `admin.admins.title` | Beheerders |
| `admin.admins.intro` | Wie het beheer in mag. Een nieuwe beheerder komt pas binnen met de code uit een app. |
| `admin.admins.you` | Jij |
| `admin.admins.since` | Sinds {date} |
| `admin.admins.code.yes` | Code gekoppeld |
| `admin.admins.code.no` | Nog geen code gekoppeld |
| `admin.admins.add.label` | E-mailadres van het account |
| `admin.admins.add.hint` | Het account moet al bestaan. |
| `admin.admins.add` | Toevoegen |
| `admin.admins.add.done` | {email} is nu beheerder. |
| `admin.admins.remove` | Weghalen |
| `admin.admins.remove.title` | {name} weghalen? |
| `admin.admins.remove.body` | {name} kan dan niet meer in het beheer. Dat geldt meteen. |
| `admin.admins.remove.done` | {name} is geen beheerder meer. |
| `admin.admins.error.no_account` | Er is geen account met dit adres. Vraag of diegene zich eerst registreert. |
| `admin.admins.error.already` | Dit account is al beheerder. |
| `admin.admins.error.last` | Je kunt de laatste beheerder niet weghalen. |
| `admin.admins.error.self` | Je kunt jezelf niet weghalen. Vraag een andere beheerder. |

Bij stap B.10:

| Sleutel | Tekst |
|---|---|
| `admin.nav.settings` | Instellingen |
| `admin.settings.title` | Instellingen |
| `admin.settings.intro` | De termijnen van Kordis. Een wijziging geldt voor wat daarna komt: een link die al verstuurd is, houdt zijn eigen einde. |
| `admin.settings.group.terms` | Termijnen |
| `admin.settings.group.links` | Links |
| `admin.settings.group.reminders` | Herinneringen |
| `admin.settings.group.retention` | Bewaren |
| `admin.settings.retention.note` | Staat in de privacyverklaring. Wijzigen gaat met een nieuwe versie. |
| `admin.settings.group.pilot` | Pilot |
| `admin.settings.pilot.note` | Zet dit uit voor de eerste betaalde klant. |
| `admin.settings.name.project_delete_enabled` | Een project met alles wat eraan hangt verwijderen |
| `admin.settings.switch.on` | Aan |
| `admin.settings.switch.off` | Uit |
| `admin.settings.unit.days` | {count} dagen |
| `admin.settings.unit.months` | {count} maanden |
| `admin.settings.unit.days.label` | Dagen |
| `admin.settings.unit.months.label` | Maanden |
| `admin.settings.range.days` | Van {min} tot {max} dagen. |
| `admin.settings.range.months` | Van {min} tot {max} maanden. |
| `admin.settings.changed` | Gewijzigd op {date} |
| `admin.settings.save` | Opslaan |
| `admin.settings.saved` | {name}: opgeslagen. |
| `admin.settings.error.out_of_range` | Dit getal valt buiten de grenzen. |
| `admin.settings.error.locked` | Deze instelling kun je hier niet wijzigen. |
| `admin.settings.name.booking_response_days` | Reactietermijn op een uitnodiging |
| `admin.settings.name.inquiry_feedback_days` | Terugkoppeling op een uitvraag |
| `admin.settings.name.fast_route_max_gap_months` | De snelle route vervalt na een periode zonder klus van |
| `admin.settings.name.account_deletion_grace_days` | Bedenktijd bij het verwijderen van een account |
| `admin.settings.name.link_days_booking` | Een link naar een klus, tot de startdatum en hooguit |
| `admin.settings.name.link_days_signature` | Een link om te tekenen |
| `admin.settings.name.link_days_intro` | Een link om kennis te maken |
| `admin.settings.name.link_days_invite` | Een uitnodiging voor een collega of een pilotbedrijf |
| `admin.settings.name.link_days_newsletter` | Een link om de aanmelding voor de nieuwsbrief te bevestigen |
| `admin.settings.name.reminder_after_days` | De eerste herinnering na |
| `admin.settings.name.reminder_before_expiry_days` | De laatste herinnering voor het verlopen |
| `admin.settings.name.retention_days_contact` | Een vraag via Contact of een aanmelding voor de pilot |
| `admin.settings.name.retention_days_page_views` | Bezoek aan de site |
| `admin.settings.name.retention_days_invites` | Uitnodigingen, nadat ze zijn gebruikt, ingetrokken of verlopen |
| `admin.settings.name.retention_days_client_errors` | Fouten in de app |
| `admin.settings.name.retention_days_mail_log` | Verstuurde mails |
| `admin.settings.name.retention_days_newsletter_unsubscribed` | Een afgemeld adres voor de nieuwsbrief |
| `admin.settings.name.retention_days_newsletter_unconfirmed` | Een niet bevestigde aanmelding voor de nieuwsbrief |

Bij stap B.5 (T3, FLOWS BH-4, ARCHITECTUUR 3.58):

| Sleutel | Tekst |
|---|---|
| `admin.nav.certificates` | Certificaten |
| `admin.certificates.title` | Soorten certificaten |
| `admin.certificates.intro` | De lijst waar bedrijven en zzp'ers uit kiezen. Staat een certificaat er niet bij, dan kiezen ze Anders en typen ze een eigen naam. Die namen staan hier. |
| `admin.certificates.custom.title` | Eigen namen bij Anders |
| `admin.certificates.custom.note` | Ga na of het een soort is dat er al staat onder een andere naam, of echt een nieuw soort. Wie de naam koos, ziet daarna het soort uit de lijst. Het bestand blijft staan. |
| `admin.certificates.custom.empty` | Er zijn geen eigen namen. Iedereen kiest uit de lijst. |
| `admin.certificates.custom.chosen` | {count} keer gekozen, door {people} mensen |
| `admin.certificates.custom.chosen.one` | 1 keer gekozen |
| `admin.certificates.custom.link` | Koppelen aan een soort |
| `admin.certificates.custom.add` | Toevoegen als nieuw soort |
| `admin.certificates.link.title` | {name} koppelen |
| `admin.certificates.link.type` | Soort uit de lijst |
| `admin.certificates.link.choose` | Kies een soort. |
| `admin.certificates.link.save` | Koppelen |
| `admin.certificates.link.done` | {name} is gekoppeld aan {type}. |
| `admin.certificates.add.title` | Nieuw soort |
| `admin.certificates.add.name` | Naam |
| `admin.certificates.add.name.error` | Vul een naam in van hooguit 80 tekens. |
| `admin.certificates.add.group` | Groep |
| `admin.certificates.add.months` | Meestal geldig, in maanden |
| `admin.certificates.add.months.hint` | Laat leeg als het soort niet verloopt of de termijn verschilt. |
| `admin.certificates.add.months.error` | Vul een getal in van 1 tot en met 240. |
| `admin.certificates.add.linkNote` | Wie {name} koos, ziet daarna dit soort. |
| `admin.certificates.add.save` | Toevoegen |
| `admin.certificates.add.done` | {name} staat in de lijst. |
| `admin.certificates.error.exists` | Er is al een soort met deze naam. |
| `admin.certificates.list.title` | De lijst |
| `admin.certificates.list.inUse` | {count} in gebruik |
| `admin.certificates.list.validity` | meestal {count} maanden geldig |
| `admin.posts.preview.invalid` | Het voorbeeld verschijnt als de kop klopt. |
| `admin.posts.save` | Opslaan |
| `admin.posts.saved` | Opgeslagen. Het bericht staat binnen enkele minuten live. |
| `admin.posts.saved.draft` | Opgeslagen als concept. Het staat niet op de site. |
| `admin.posts.issues.title` | Het bericht is niet opgeslagen |
| `admin.posts.issue.missing` | {field}: dit ontbreekt. |
| `admin.posts.issue.invalid` | {field}: dit klopt niet. |
| `admin.posts.issue.rulesSource` | Een bericht over regels heeft minstens een bron. |
| `admin.posts.issue.rulesLearn` | Een bericht over regels verwijst naar een artikel in Uitleg. |
| `admin.posts.issue.learnUnknown` | Dit artikel staat niet in Uitleg. |
| `admin.posts.issue.noHead` | De kop van het bestand ontbreekt of is niet te lezen. |
| `admin.posts.failed` | Opslaan lukte niet. Wat je hebt ingevuld, staat er nog. |
| `admin.posts.conflict` | Iemand heeft dit bericht intussen gewijzigd. De nieuwe versie staat nu hier. |
| `admin.posts.exists` | Er is al een artikel met dit adres. Kies een andere titel. |
| `admin.posts.wording.title` | Let op de woorden |
| `admin.posts.wording.words` | Deze woorden gebruiken we niet: {words}. |
| `admin.posts.wording.dash` | Er staat een gedachtestreepje in de tekst. |

Bij stap B.6 (T2, FLOWS PF-6 en BH-2, DOSSIER 11.3, ARCHITECTUUR 3.75). De knop en het venster staan in de app, het overzicht in ons beheer:

| Sleutel | Tekst |
|---|---|
| `app.report.title` | Klopt dit niet meer? |
| `app.report.about` | Het gaat over: {subject}, versie {version} |
| `app.report.message` | Wat klopt er niet meer? |
| `app.report.message.hint` | Noem waar je het las, als je dat weet. Een link helpt ons het snelst. |
| `app.report.message.error` | Schrijf in een paar woorden wat er niet meer klopt. |
| `app.report.note` | Een melding verandert zelf niets. Wij gaan het na bij de bron en antwoorden je per mail. |
| `app.report.send` | Melding versturen |
| `app.report.sent` | Je melding is binnen. We gaan het na en antwoorden je per mail. |
| `app.report.limited` | Je hebt vandaag al tien meldingen gestuurd. Morgen kan het weer. |
| `admin.nav.reports` | Meldingen |
| `admin.reports.title` | Meldingen over regels en bronnen |
| `admin.reports.intro` | Wat gebruikers melden met Klopt dit niet meer?. Een melding verandert zelf niets. Klopt hij, dan komt er een nieuwe versie via DOSSIER. |
| `admin.reports.tab.reports` | Meldingen |
| `admin.reports.tab.dates` | Controledata |
| `admin.reports.filter.label` | Toon |
| `admin.reports.filter.open` | Open |
| `admin.reports.filter.all` | Alles |
| `admin.reports.empty.open` | Geen open meldingen. Nieuwe meldingen komen hier. |
| `admin.reports.empty.all` | Er is nog niets gemeld. |
| `admin.reports.kind.country_rule` | Landenregel |
| `admin.reports.kind.source` | Bron |
| `admin.reports.subject.rule` | {name} in {country} |
| `admin.reports.version` | Versie {version} |
| `admin.reports.page` | Op {page} |
| `admin.reports.by` | {email} op {date} |
| `admin.reports.state.new` | Open |
| `admin.reports.state.answered` | Beantwoord |
| `admin.reports.answered` | Ons antwoord op {date}: |
| `admin.reports.answer` | Antwoorden |
| `admin.reports.answer.title` | Antwoorden op de melding over {subject} |
| `admin.reports.answer.field` | Je antwoord |
| `admin.reports.answer.hint` | Dit gaat per mail naar {email}. Zeg wat je vond en of er een nieuwe versie komt. |
| `admin.reports.answer.error` | Schrijf een antwoord van hooguit 4000 tekens. |
| `admin.reports.answer.send` | Antwoord versturen |
| `admin.reports.answer.done` | Je antwoord is verstuurd. |
| `admin.reports.answer.notMailed` | Je antwoord staat bij de melding, maar de mail is niet verstuurd. |
| `admin.reports.dates.intro` | Wanneer wij elk onderdeel voor het laatst nakeken. De datum gaat omhoog met een nieuwe versie of een nieuwe controle in de database, niet hier. |
| `admin.reports.dates.part` | Onderdeel |
| `admin.reports.dates.version` | Versie |
| `admin.reports.dates.checked` | Nagekeken op |
| `admin.reports.dates.how` | Hoe vaak |
| `admin.reports.dates.checklist` | Checklist |
| `admin.reports.dates.intake` | Ondernemers-intake |
| `admin.reports.dates.threshold` | Rechtsvermoeden |
| `admin.reports.dates.country` | Landenregels {country} |
| `admin.reports.dates.quarterly` | Elk kwartaal |
| `admin.reports.dates.indexation` | Bij elke indexering van het minimumloon |
| `admin.reports.dates.due` | Nakijken |
| `admin.reports.dates.none` | Staat nog niet in Kordis |

## 9. Na te lopen

1. **De lengte van een wachtwoord en de geldigheid van de herstellink** zijn ons voorstel. Ze moeten gelijk zijn aan de instellingen in Supabase, die we bij stap 0.4 zetten.
2. **De namen van de rollen** (Eigenaar, Planner, Projectleider, Medewerker) komen uit de paginadocumenten. De zinnen erbij moeten kloppen met de tabel in `paginas/E00`.
3. **Na het overdragen wordt de oude eigenaar planner.** Dat is een keuze uit DATABASE 2.1 en staat in de bevestiging.
4. **De tekst bij een buitenlandse onderneming** (`auth.register.foreign`) gaat mee naar de jurist.
5. **De pilotafspraak** waar het vinkje naar verwijst, bestaat nog niet als tekst.

*Volgend deel: de teksten van M1, het werk-paspoort.*
