# KORDIS-TEKSTEN, deel 2d: de app, fase M2, tweede helft

**Versie:** 1.0 (concept) | **Datum:** 19-12-2026 | **Status:** ter beoordeling

De teksten voor de klus aan de kant van de zzp'er (D2, F3, F4), de tab Mensen (E4.1), afronden per persoon (E9), het dossier (E8), tekenen (D3, G2) en de uitvraag aan beide kanten (E13, E14, E15, F7, F8, D4). Dit zijn de stappen 2.7 tot en met 2.12 en 2.14 van het BOUWPLAN.

De regels uit de eerdere delen gelden. Daarbij voor dit deel:

1. **Een antwoord op een vraag heeft geen richting.** Geen woord bij een antwoord zegt welke kant het op wijst.
2. **De uitkomst is een telling van gezichtspunten.** Nooit een cijfer, een percentage of een woord als goed of fout.
3. **Kordis kiest niet bij Twijfel en wijst niemand toe bij een uitvraag.**
4. **De vragen, de vaste zinnen bij een uitkomst, de uitwegen en de clausules komen letterlijk uit DOSSIER** en staan in de database. Ze staan hier niet opnieuw.

---

## 1. De klus aan de kant van de zzp'er

### De klus (D2 en F4, dezelfde blokken)

| Sleutel | Tekst |
|---|---|
| `job.invite.title` | {orgName} nodigt je uit voor {projectName} |
| `job.invite.ask` | Bekijk de klus en de afspraken, en zeg of je het doet. |
| `job.what.title` | De klus |
| `job.what.where` | {location}, {city} |
| `job.what.country` | Werkland: {country} |
| `job.what.contact` | Contactpersoon: {name} |
| `job.what.onSite` | Op locatie: {name} |
| `job.what.onSite.unnamed` | Op locatie |
| `job.roles.title` | Je rol |
| `job.terms.title` | De afspraken |
| `job.terms.confirmed` | Je hebt deze afspraken bevestigd op {date}. |
| `job.required.title` | Wat er van je gevraagd wordt |
| `job.required.noAccount` | Na het accepteren zie je wat je al hebt en wat nog ontbreekt. |
| `job.abroad.title` | Werken in {country} |
| `job.abroad.yours` | Dit regel jij |
| `job.abroad.theirs` | Dit regelt {orgName} |
| `job.abroad.upload` | Bewijs uploaden |
| `job.abroad.reference` | Kenmerk, als je dat hebt |
| `job.abroad.submit` | Indienen |
| `job.abroad.submitted` | Ingediend op {date} |
| `job.abroad.afterAccept` | Na het accepteren voeg je hier het bewijs toe. |
| `job.abroad.done` | Het bewijs is toegevoegd. |
| `job.abroad.markDone` | Is geregeld |
| `job.accept` | Accepteren |
| `job.accept.note` | Met accepteren bevestig je de klus en de afspraken hierboven. |
| `job.accepted` | Je hebt de klus geaccepteerd. Je staat nu in het netwerk van {orgName}. |
| `job.propose` | Andere afspraken voorstellen |
| `job.propose.choose` | Een andere van je afspraken met {orgName} |
| `job.propose.note` | Toelichting |
| `job.propose.submit` | Voorstel versturen |
| `job.propose.sent` | Je voorstel ligt bij {orgName}. De klus is pas geaccepteerd als jullie allebei hetzelfde hebben bevestigd. |
| `job.propose.back` | {orgName} stelt dit voor |
| `job.decline` | Afwijzen |
| `job.decline.title` | Deze klus afwijzen |
| `job.decline.reason` | Reden |
| `job.decline.reason.hint` | Mag leeg blijven. |
| `job.declined` | Je hebt de klus afgewezen. {orgName} krijgt een bericht. |
| `job.todo.title` | Wat er nog nodig is |
| `job.todo.none` | Alles is compleet. Er wordt nu niets van je gevraagd. |
| `job.todo.account` | Een account |
| `job.todo.certificate` | {name} toevoegen |
| `job.todo.intake` | De ondernemers-intake invullen |
| `job.todo.abroad` | {item}, voor {date} |
| `job.todo.sign` | De opdrachtbevestiging tekenen |
| `job.dossier.title` | Het dossier |
| `job.dossier.busy` | {orgName} werkt aan je dossier. Zodra het is vastgelegd, lees je hier hetzelfde als {orgName}. |
| `job.dossier.read` | Lees het dossier |
| `job.dossier.withdrawn` | Het dossier is ingetrokken op {date}. Reden: {reason} |
| `job.documents.title` | Documenten |
| `job.messages.title` | Berichten |
| `job.messages.placeholder` | Bericht aan {orgName} |
| `job.messages.send` | Bericht versturen |
| `job.cancelled.byOrg` | {orgName} heeft deze klus geannuleerd op {date}. |
| `job.cancelled.byOrg.reason` | Reden: {reason} |
| `job.cancelled.byYou` | Je hebt je op {date} teruggetrokken uit deze klus. |
| `job.replaced` | Er is een nieuwe uitnodiging voor deze klus. |
| `job.past` | Deze klus is geweest. |
| `job.fromInquiry` | Je bent toegewezen na een uitvraag. Je ja op de uitvraag was je akkoord. |
| `job.withdraw` | Ik kan toch niet |
| `job.withdraw.title` | Je terugtrekken uit deze klus |
| `job.withdraw.body` | De klus wordt geannuleerd. Open verzoeken om te tekenen vervallen. {orgName} krijgt je bericht. |
| `job.withdraw.message` | Bericht aan {orgName} |
| `job.withdraw.message.error` | Schrijf een bericht, zodat {orgName} weet waar het aan toe is. |
| `job.withdraw.submit` | Terugtrekken |

`job.messages.note` vervalt: sinds P.14 staat daar `messages.rule.worker` (TEKSTEN-APP-MPB 2), op de klus en in Berichten.

### De snelle route

| Sleutel | Tekst |
|---|---|
| `job.fast.title` | Accepteren en tekenen in een keer |
| `job.fast.body` | {orgName} heeft het dossier al vastgelegd. Je leest de opdrachtbevestiging en tekent nu. |
| `job.fast.unchanged` | Mijn situatie als ondernemer is niet veranderd sinds mijn intake van {date}. |
| `job.fast.changed` | Is er iets veranderd? Vul dan een nieuwe intake in. De klus gaat daarna verder via de gewone route. |
| `job.fast.submit` | Accepteren en tekenen |

### Mensen meenemen

| Sleutel | Tekst |
|---|---|
| `job.crew.title` | Mijn mensen op deze klus |
| `job.crew.add` | Iemand meenemen |
| `job.crew.note` | Neem je iemand mee, dan ben jij zijn opdrachtgever en maak jij zijn dossier. |
| `job.crew.off` | Om iemand mee te nemen zet je Zelf mensen inhuren aan, in Instellingen. |
| `job.crew.dossier` | Dossier met {name} |
| `job.crew.count_one` | {count} persoon meegenomen |
| `job.crew.count_other` | {count} mensen meegenomen |
| `job.crew.empty` | Je neemt op deze klus nog niemand mee. |
| `job.crew.days` | {from} tot en met {to} |

### Mijn klussen (F3)

| Sleutel | Tekst |
|---|---|
| `jobs.title` | Klussen |
| `jobs.waiting` | {count} wachten op jou |
| `jobs.tab.waiting` | Wacht op mij |
| `jobs.tab.upcoming` | Komend |
| `jobs.tab.past` | Geweest |
| `jobs.tab.closed` | Afgewezen en geannuleerd |
| `jobs.search` | Zoek op project of bedrijf |
| `jobs.empty.title` | Nog geen klussen |
| `jobs.empty.body` | Een klus komt hier als een opdrachtgever je uitnodigt, of je toewijst na een uitvraag. |
| `jobs.empty.tab` | Hier staat nu niets. |

### Bij het bouwen erbij (2.7)

| Sleutel | Tekst |
|---|---|
| `job.days` | {from} tot en met {to} |
| `job.signIn` | Log in om te accepteren |
| `job.register` | Account maken als zzp'er |
| `job.noWorker.title` | Hiervoor heb je een account als zzp'er nodig |
| `job.noWorker.body` | Deze klus is voor een zzp'er. Maak een account voor je onderneming en open de link daarna opnieuw. |
| `job.usedWhat` | de klus beantwoord |
| `job.required.has` | Heb je |
| `job.required.expires` | Verloopt voor de klus |
| `job.required.manual` | Zelf nagaan |
| `job.required.why` | {orgName} vraagt dit voor deze klus. |
| `job.required.none` | Voor deze klus zijn geen certificaten gevraagd. |
| `job.propose.title` | Andere afspraken voorstellen aan {orgName} |
| `job.propose.own` | Zelf invullen |
| `job.propose.note.hint` | Mag leeg blijven. |
| `job.decline.body` | {orgName} krijgt een bericht dat je deze klus niet doet. |
| `job.todo.fill` | Invullen |
| `job.todo.done` | Klaar |
| `job.messages.empty` | Nog geen berichten. |
| `job.messages.error` | Schrijf eerst een bericht. |
| `jobs.filter.org` | Opdrachtgever |
| `jobs.filter.all` | Alle opdrachtgevers |
| `people.proposals.title` | Voorstellen bij klussen |
| `people.proposals.counter` | Iets anders voorstellen aan {name} |
| `people.proposals.accepted` | Je bent akkoord. {name} kan de klus nu accepteren. |
| `people.proposals.declined` | Het voorstel is afgewezen. Wat jullie aanboden, geldt weer. |
| `people.proposals.sent` | Je voorstel ligt bij {name}. |

De stand van een klus op Klussen (F3) gebruikt de woorden `status.step.worker.*` uit TEKSTEN-APP-M2A. Op E4.1 staan de knoppen van een voorstel als `agreement.proposal.*`.

### Bij het bouwen erbij (2.8)

| Sleutel | Tekst |
|---|---|

De stand `proposal_back` (TEKSTEN-APP-M2A, `status.step`) is erbij gekomen: het bedrijf stelde iets anders voor na een voorstel van de zzp'er. Voor het bedrijf heet hij Wacht op {name}, met Herinner; voor de zzp'er Jij: voorstel van {orgName}.

---

## 2. Mensen (E4.1), sinds 25-12 Dossiers

Sinds 25-12 is dit stap 3 van het project, Dossiers, en staat de klus per persoon in Inhuur (ARCHITECTUUR 3.101). De sleutels hieronder blijven; wat erbij komt en wat vervangt, staat in MPA 1, onder Het project in drie stappen.

| Sleutel | Tekst |
|---|---|
| `people.role.open` | Nog {count} open |
| `people.role.hire` | Persoon inhuren voor {role} |
| `people.also` | Ook: {roles} |
| `people.menu.job` | Klus bekijken |
| `people.menu.message` | Bericht sturen |
| `people.menu.cancel` | Annuleren |
| `people.closed` | Afgewezen en geannuleerd |
| `people.withdrew` | {name} heeft zich teruggetrokken: {message} |
| `people.empty.noRoles` | Begin bij de rollen. Daarna huur je mensen in. |
| `people.updated` | Er is iets veranderd. De lijst is bijgewerkt. |
| `people.cancel.title` | De klus van {name} annuleren |
| `people.cancel.body` | Open verzoeken om te tekenen vervallen. Een vastgelegd dossier wordt ingetrokken. {name} krijgt een bericht met je reden. |
| `people.cancel.reason` | Reden |
| `people.cancel.reason.error` | Geef een reden. {name} leest hem. |
| `people.cancel.again` | Daarna een nieuwe uitnodiging beginnen met dezelfde gegevens |
| `people.cancel.submit` | Klus annuleren |
| `people.cancel.done` | De klus van {name} is geannuleerd. |

### Bij het bouwen erbij (P.11a)

Onder de stand Jij: afronden, als stap 1 al bevestigd is (E4.1 3, ARCHITECTUUR 3.105). De sleutel staat in `dossiers`, zodat het overzicht van dossiers (E7) dezelfde woorden kan gebruiken.

| Sleutel | Tekst |
|---|---|
| `dossiers.filter.personLeft` | Nog vraag 12 en 13 |

---

## 3. Afronden per persoon (E9)

### Een vraag (`question`, ook op E11)

| Sleutel | Tekst |
|---|---|
| `question.progress` | Vraag {number} van {total} |
| `question.viewpoint` | Gezichtspunt: {name} |
| `question.practice` | Kies wat het beste beschrijft hoe het in de praktijk gaat. Niet hoe het op papier staat. |
| `question.note` | Toelichting |
| `question.note.hint` | Mag altijd. Komt in het dossier. |
| `question.note.required` | Leg uit waarom het voor deze persoon anders is. Dit komt in het dossier. |
| `question.examples` | Voorbeelden uit jullie sector |
| `question.source` | Bron: {note}, versie {version}, nagekeken op {date} |
| `question.dutch` | De Nederlandse tekst geldt. |
| `question.next` | Volgende vraag |
| `question.previous` | Vorige vraag |

### De pagina

| Sleutel | Tekst |
|---|---|
| `complete.title` | Afronden: {name} |
| `complete.lead` | Je bevestigt voor deze persoon, onder jouw naam. |
| `complete.step1` | Stap 1: de antwoorden van de rol |
| `complete.step2` | Stap 2: {name} als ondernemer |
| `complete.roleAnswer` | Antwoord van de rol {role} |
| `complete.same` | Geldt ook voor {name} |
| `complete.different` | Voor {name} is het anders |
| `complete.open` | Deze vraag gaat over de afspraak met {name}. Kies wat voor hem geldt. |
| `complete.roles.differ` | De rollen van {name} hebben hier een ander antwoord. Kies wat voor hem op deze klus geldt. |
| `complete.facts.title` | Wat Kordis hierover weet |
| `complete.facts.note` | Dit zijn feiten uit de klus. Ze kiezen geen antwoord. |
| `complete.facts.terms.by` | De voorwaarden zijn ingebracht door {name}. |
| `complete.facts.terms.adjusted` | {name} heeft ze aangepast. |
| `complete.facts.terms.notAdjusted` | De ander heeft ze niet aangepast. |
| `complete.facts.terms.deviates` | Voor deze klus is iets anders afgesproken dan in de vaste afspraak. |
| `complete.facts.rate.hour` | De prijs is per uur. |
| `complete.facts.rate.day` | De prijs is per dag. |
| `complete.facts.rate.fixed` | De prijs is een vast bedrag voor de klus. |
| `complete.facts.inquiries` | Jullie vroegen {name} uit voor {asked} projecten. {name} zei {declined} keer nee. |
| `complete.progress` | {done} van {total} vragen bevestigd |
| `complete.later` | Later verder |
| `complete.later.note` | Elk antwoord is bewaard. |
| `complete.outcome` | Bekijk de uitkomst |
| `complete.outcome.note` | Daarmee staat jouw naam onder deze antwoorden. Vastleggen doe je daarna. |
| `complete.blocked.role` | De rol {role} heeft nog {count} open vragen. Beantwoord die eerst. |
| `complete.blocked.role.link` | Naar de rol |
| `complete.blocked.intake` | {name} heeft geen geldige intake. Stap 1 kan. Stap 2 kan pas als de intake er is. |
| `complete.blocked.notAccepted` | {name} heeft de klus nog niet geaccepteerd. Zijn intake is daarom nog niet te zien. |
| `complete.remind` | Herinner {name} |
| `complete.roleChanged` | De rol is aangepast nadat je dit dossier begon. Dit dossier houdt de antwoorden van toen. |
| `complete.roleChanged.adopt` | Neem de nieuwe antwoorden over |
| `complete.reopened` | Dit dossier is afgerond en nog niet vastgelegd. Wijzig je iets, dan bekijk je daarna opnieuw de uitkomst. |
| `complete.next` | Volgende: {name} |

### Bij het bouwen erbij (2.9)

| Sleutel | Tekst |
|---|---|
| `complete.choose` | Kies wat voor {name} geldt |
| `complete.confirmed` | Bevestigd |
| `complete.change` | Wijzigen |
| `complete.facts.price` | De prijs is {price}. |
| `complete.facts.none` | Er zijn nog geen afspraken voor deze klus. |
| `complete.done` | De uitkomst staat klaar. Je bekijkt en legt hem vast in het dossier. |
| `complete.error.incomplete` | Nog {count} vragen zonder bevestiging. Bevestig ze eerst. |
| `complete.locked` | Dit dossier is vastgelegd. Afronden kan niet meer. |
| `complete.locked.title` | Afronden |
| `complete.locked.link` | Naar het dossier |

### Afronden in een keer (P.11a)

Stap 1 is een lijst om te lezen, met een knop eronder (DOSSIER 3.4, ARCHITECTUUR 3.105). `complete.noAll` vervalt: er is nu wel een knop voor alles wat van de rol komt.

| Sleutel | Tekst |
|---|---|
| `complete.step1.lead` | Lees de antwoorden van de rol. Klopt iets niet voor {name}, kies dan Wijzigen. |
| `complete.row.source` | Van de rol {role}, beantwoord door {name} op {date} |
| `complete.facts.row` | Wat er met {name} is afgesproken |
| `complete.allRead` | Ik heb alles gelezen |
| `complete.allRead.note_one` | Daarmee geldt het antwoord van de rol ook voor {name}. Je bevestigt het onder jouw naam. |
| `complete.allRead.note_other` | Daarmee gelden de {count} antwoorden van de rol ook voor {name}. Je bevestigt ze onder jouw naam. |
| `complete.allRead.done` | Stap 1 bevestigd door {name} op {date} |
| `complete.allRead.view` | Bekijken of wijzigen |
| `complete.others_one` | Ook voor de andere persoon van {role} |
| `complete.others_other` | Ook voor de andere {count} van {role} |
| `complete.others.title` | Dezelfde antwoorden voor {role} |
| `complete.others.note` | Je bevestigt voor ieder apart, onder jouw naam. Elk dossier krijgt zijn eigen antwoorden. Vraag 12 en 13 doe je daarna per persoon. |
| `complete.others.group.same` | Dezelfde afspraak als {name} |
| `complete.others.group.other` | Een andere afspraak dan {name} |
| `complete.others.group.excluded` | Niet in deze bevestiging |
| `complete.others.factsDiffer` | Vraag 7, 8 en 9 blijven open voor {name}. De afspraak met {name} is anders. |
| `complete.others.multiRole` | {name} heeft meer rollen met een ander antwoord. Rond {name} apart af. |
| `complete.others.proposal` | Een rol van {name} heeft nog open vragen of een voorstel. Beantwoord die eerst op de rol. |
| `complete.others.notAccepted` | {name} heeft de klus nog niet geaccepteerd. |
| `complete.others.locked` | Het dossier van {name} is al vastgelegd. |
| `complete.others.confirm_one` | Bevestig voor een persoon |
| `complete.others.confirm_other` | Bevestig voor {count} mensen |
| `complete.others.done_one` | Voor een persoon bevestigd. Daar staan nog vraag 12 en 13. |
| `complete.others.done_other` | Voor {count} mensen bevestigd. Bij ieder staan nog vraag 12 en 13. |
| `complete.others.withoutTerms_one` | Bij een persoon blijven vraag 7, 8 en 9 open, omdat de afspraak anders is. |
| `complete.others.withoutTerms_other` | Bij {count} mensen blijven vraag 7, 8 en 9 open, omdat de afspraak anders is. |
| `complete.others.stale_one` | Bij een persoon is er iets veranderd sinds je keek. Die is niet bevestigd. Bekijk de lijst opnieuw. |
| `complete.others.stale_other` | Bij {count} mensen is er iets veranderd sinds je keek. Zij zijn niet bevestigd. Bekijk de lijst opnieuw. |
| `complete.stale` | Er is iets veranderd aan de rol of de afspraak sinds je keek. Er is niets bevestigd. Lees de antwoorden opnieuw. |

---

## 4. Het dossier (E8)

| Sleutel | Tekst |
|---|---|
| `dossier.title` | Dossier: {name} op {projectName} |
| `dossier.outcome.notLocked` | Nog niet vastgelegd |
| `dossier.outcome.version` | Vragen versie {version} |
| `dossier.outcome.explain` | Wat betekent deze uitkomst? |
| `dossier.outcome.explain.limit` | De grenzen tussen de drie uitkomsten zijn een keuze van Kordis en geen wettelijke grens. |
| `dossier.outcome.explain.judgment` | Dit is jullie eigen beoordeling. Kordis telt welke kant de antwoorden op wijzen en legt het vast. |
| `dossier.outcome.sentence.all` | Alle negen gezichtspunten wijzen naar zelfstandigheid. |
| `dossier.outcome.sentence.none` | Geen enkel gezichtspunt wijst richting dienstbetrekking. |
| `dossier.outcome.sentence.one` | Eén gezichtspunt wijst richting dienstbetrekking: |
| `dossier.outcome.sentence.many` | {count} gezichtspunten wijzen richting dienstbetrekking: |
| `dossier.outcome.roles` | Rollen: {roles} |
| `dossier.viewpoints.title` | De negen gezichtspunten |
| `dossier.viewpoint.independent` | Wijst op werken als zelfstandige |
| `dossier.viewpoint.employment` | Wijst op werken in dienst |
| `dossier.viewpoint.neutral` | Wijst geen kant op |
| `dossier.origin.role` | Overgenomen van de rol {role} |
| `dossier.origin.deviation` | Afgeweken van de rol {role} |
| `dossier.origin.chosen` | Gekozen uit de rollen {roles} |
| `dossier.origin.person` | Per persoon beantwoord |
| `dossier.attention.title` | Wat aandacht vraagt |
| `dossier.attention.note` | Toelichting bij dit gezichtspunt |
| `dossier.attention.clause` | Voorgestelde afspraak voor de opdrachtbevestiging |
| `dossier.attention.clause.include` | Opnemen in de opdrachtbevestiging |
| `dossier.attention.clause.warn` | Neem een afspraak alleen op als jullie in de praktijk ook zo werken. Een afspraak die niet klopt met de praktijk is slechter dan geen afspraak. |
| `dossier.doubt.title` | Er is eerst een besluit nodig |
| `dossier.doubt.lead` | Kordis kiest niet. Dit zijn de wegen. Wat je kiest, komt met je naam en de datum in het dossier. |
| `dossier.doubt.proceed` | Toch doorgaan |
| `dossier.doubt.proceed.body` | Je legt uit waarom jullie deze inhuur toch zo doen. Een afweging die is vastgelegd, laat zien dat je er zorgvuldig over hebt nagedacht. |
| `dossier.doubt.motivation` | Motivering |
| `dossier.doubt.motivation.error` | Schrijf een motivering. Zonder kan het besluit niet worden vastgelegd. |
| `dossier.doubt.adjust.note` | Opnieuw invullen is geen weg. Verandert de werkwijze echt, dan trek je dit dossier in met een reden en begin je een nieuw. Allebei blijven bewaard. |
| `dossier.doubt.cancel.note` | Afzien annuleert de klus. |
| `dossier.doubt.save` | Besluit vastleggen |
| `dossier.doubt.blocked` | Vastleggen kan pas na een besluit. |
| `dossier.terms.title` | De afspraken |
| `dossier.snapshot.title` | Certificaten en intake op het moment van vastleggen |
| `dossier.inquiry.title` | De uitvraag |
| `dossier.inquiry.body` | Op {date} vroegen jullie {name} uit. Dit antwoordde hij: |
| `dossier.documents.title` | Documenten |
| `dossier.documents.add` | Document toevoegen |
| `dossier.documents.add.note` | Dit kan ook na het vastleggen. Het dossier zelf verandert niet. |
| `dossier.decisions.title` | Besluiten |
| `dossier.edit` | Antwoorden aanpassen |
| `dossier.lock` | Vastleggen en bevestiging versturen |
| `dossier.lock.title` | Dossier vastleggen |
| `dossier.lock.body` | Je legt dit dossier vast onder de naam {actor}. Daarna is het niet meer te wijzigen, ook niet door ons. Je tekent zelf de opdrachtbevestiging, en {name} krijgt het verzoek om te tekenen. |
| `dossier.lock.done` | Het dossier is vastgelegd. {name} heeft het verzoek om te tekenen gekregen. |
| `dossier.locked.notice` | Vastgelegd door {actor} op {date}. |
| `dossier.locked.waiting` | Wacht op de handtekening van {name}. |
| `dossier.lead.note` | Vastleggen, intrekken en exporteren doet een planner of de eigenaar. |
| `dossier.withdraw` | Dossier intrekken |
| `dossier.withdraw.title` | Dossier intrekken |
| `dossier.withdraw.body` | Het dossier blijft bewaard en te lezen, met je reden erbij. Daarna kun je een nieuw dossier beginnen. {name} ziet dat het is ingetrokken en waarom. |
| `dossier.withdraw.reason` | Reden |
| `dossier.withdraw.done` | Het dossier is ingetrokken. |
| `dossier.withdrawn.notice` | Ingetrokken door {actor} op {date}. Reden: {reason} |
| `dossier.withdrawn.new` | Naar het nieuwe dossier |
| `dossier.agreement.withdraw` | Opdrachtbevestiging intrekken |
| `dossier.agreement.withdraw.body` | Het verzoek om te tekenen vervalt. Jullie zien allebei dat de bevestiging is ingetrokken. |
| `dossier.export` | Exporteren |
| `dossier.export.busy` | De bundel wordt gemaakt |
| `dossier.draft.todo` | Dit dossier is nog niet afgerond. |
| `dossier.draft.todo.link` | Naar afronden |
| `dossier.worker.note` | Je leest hier hetzelfde als {orgName}. |
| `dossier.foreign` | Dit dossier volgt de Nederlandse regels. Een van de partijen is buiten Nederland gevestigd. Ga zelf na wat er voor jullie situatie geldt. |

### Bij het bouwen erbij (2.10)

| Sleutel | Tekst |
|---|---|
| `dossier.subtitle` | {roles} · {period} |
| `dossier.decision.adjust` | De werkwijze aanpassen |
| `dossier.decision.adjust.body` | De afspraken of de aansturing veranderen echt. Daarna vul je de vragen opnieuw in, in een nieuw dossier. |
| `dossier.decision.switch_to_agency` | Via een uitzendbureau |
| `dossier.decision.switch_to_agency.body` | {name} werkt via een uitzendbureau. Dat bureau is de werkgever. |
| `dossier.decision.switch_to_payroll` | Via payroll |
| `dossier.decision.switch_to_payroll.body` | {name} werkt via een payrollbedrijf. Dat bedrijf is de werkgever. |
| `dossier.decision.employ` | In dienst nemen |
| `dossier.decision.employ.body` | Een arbeidsovereenkomst voor de duur van de klus of langer. |
| `dossier.decision.cancelled` | Afzien |
| `dossier.decision.cancelled.body` | Deze inhuur gaat niet door. |
| `dossier.decision.contract_directly` | Rechtstreeks contracteren |
| `dossier.decision.contract_directly.body` | Jullie contracteren {name} zelf, met een bemiddelingsvergoeding die voor iedereen zichtbaar is. |
| `dossier.decision.proceed` | Toch doorgaan |
| `dossier.decision.by` | {name} op {date} |
| `dossier.doubt.choose` | Kies een weg |
| `dossier.doubt.saved` | Het besluit staat in het dossier. |
| `dossier.attention.lead` | Schrijf bij elk gezichtspunt dat aandacht vraagt hoe het bij deze klus zit. |
| `dossier.attention.clause.brackets` | Vul in wat tussen haken staat. Daarna kun je de afspraak opnemen. |
| `dossier.attention.clause.none` | Voor dit gezichtspunt stelt Kordis geen afspraak voor. |
| `dossier.attention.saved` | Opgeslagen. |
| `dossier.terms.agreement` | Uit de vaste afspraak {name}, getekend op {date}. |
| `dossier.terms.job` | Afgesproken bij deze klus. |
| `dossier.terms.none` | Voor deze klus zijn geen afspraken vastgelegd. |
| `dossier.aside.title` | Dit dossier |
| `dossier.aside.state` | Stand |
| `dossier.decisions.empty` | Er zijn nog geen besluiten. |
| `dossier.withdraw.reason.error` | Schrijf een reden. Zonder kan het dossier niet worden ingetrokken. |
| `dossier.question.number` | Vraag {number} |

### Bij het bouwen erbij (2.11)

| Sleutel | Tekst |
|---|---|
| `dossier.lock.error.note` | Schrijf bij elk gezichtspunt dat aandacht vraagt een toelichting. Daarna kun je vastleggen. |
| `dossier.lock.error.decision` | Leg eerst een besluit vast. Daarna kun je vastleggen. |
| `dossier.lock.error.template` | Vastleggen kan nog niet: de tekst van de opdrachtbevestiging staat nog niet klaar. |
| `dossier.lock.pending` | Het dossier is vastgelegd. De opdrachtbevestiging is nog niet klaar. |
| `dossier.lock.retry` | Opnieuw proberen |
| `dossier.documents.empty` | Er zijn nog geen documenten. |
| `dossier.documents.open` | Openen |
| `dossier.documents.signed` | {name} tekende op {date} |
| `dossier.documents.waiting` | {name} heeft nog niet getekend |
| `dossier.snapshot.requirements` | Vereist voor {role}: {certificates} |
| `dossier.snapshot.requirements.none` | Voor {role} zijn geen certificaten vereist. |
| `dossier.snapshot.certificate` | {name}, geldig tot {date} |
| `dossier.snapshot.certificate.open` | {name}, zonder einddatum |
| `dossier.snapshot.certificate.expires` | {name}, geldig tot {date}: dat is voor het einde van de klus |
| `dossier.snapshot.none` | In het paspoort stonden geen certificaten. |
| `dossier.snapshot.intake` | Ondernemers-intake ingevuld op {date} |
| `dossier.snapshot.intake.none` | Er was geen geldige ondernemers-intake. |
| `dossier.document.signer.hiring_org` | Voor de opdrachtgever: {name} |
| `dossier.document.signer.worker` | Voor de opdrachtnemer: {name} |
| `dossier.document.signatures` | De handtekeningen staan met hun bewijs in Kordis, bij het vastgelegde dossier. |
| `dossier.document.snapshot` | Kenmerk van het vastgelegde dossier: {hash} |
| `dossier.document.lockedBy` | Vastgelegd door {name} op {date}. |

### Bij het bouwen erbij (2.12)

| Sleutel | Tekst |
|---|---|
| `dossier.document.signer.both` | Voor de opdrachtgever: {hiring}. Voor de opdrachtnemer: {worker}. |
| `dossier.document.policy` | {insurer}, polis {number} |
| `dossier.document.policy.none` | staat niet in Kordis |
| `dossier.document.payment.default` | 30 |
| `dossier.document.cancellation.none` | Partijen hebben geen afspraak over annulering gemaakt. |
| `dossier.document.evidence.title` | Bewijsblad |
| `dossier.document.evidence.signer` | {name}, {email} |
| `dossier.document.evidence.at` | Getekend op {date} om {time} |
| `dossier.document.evidence.method.email_link` | Via de link die naar dit e-mailadres is gestuurd |
| `dossier.document.evidence.method.session` | Ingelogd in Kordis, met een bevestigd e-mailadres |
| `dossier.document.evidence.method.click` | Ingelogd in Kordis, bij het vastleggen van het dossier |
| `dossier.document.evidence.ip` | Adres van de verbinding: {ip} |
| `dossier.document.evidence.hash` | Kenmerk van het document: {hash} |
| `dossier.agreement.withdrawn` | De opdrachtbevestiging is ingetrokken. |

### Bij het bouwen erbij (2.16)

De bundel als pdf (E8 7, ARCHITECTUUR 3.78). De koppen en zinnen in de pdf, en wat de knop Exporteren zegt. De pdf gebruikt verder de teksten die E8 al heeft, zoals de gezichtspunten, de herkomst van een antwoord en de besluiten, en voor de tijdlijn de zinnen `history.event.*` van E4.4.

| Sleutel | Tekst |
|---|---|
| `dossier.bundle.title` | Dossier van {name} |
| `dossier.bundle.made` | Gemaakt op {date} om {time} door {name}. |
| `dossier.bundle.records` | Kordis legt vast hoe de samenwerking is afgesproken. Kordis oordeelt niet. De beoordeling in dit dossier is die van {orgName}. |
| `dossier.bundle.parties` | Partijen |
| `dossier.bundle.contents` | Inhoud |
| `dossier.bundle.page` | Pagina {page} van {total} |
| `dossier.bundle.section.review` | De beoordeling |
| `dossier.bundle.section.worker` | De ondernemer |
| `dossier.bundle.section.work` | Het werk |
| `dossier.bundle.section.documents` | Handtekeningen en documenten |
| `dossier.bundle.section.timeline` | Wie wat deed en wanneer |
| `dossier.bundle.section.attachments` | Bijlagen |
| `dossier.bundle.proposals` | De voorstellen die eraan voorafgingen |
| `dossier.bundle.proposals.none` | Er gingen geen voorstellen aan vooraf. |
| `dossier.bundle.proposal` | {name} stelde op {date} voor: {state} |
| `dossier.bundle.proposal.open` | nog niet beantwoord |
| `dossier.bundle.proposal.accepted` | aangenomen |
| `dossier.bundle.proposal.countered` | beantwoord met een ander voorstel |
| `dossier.bundle.proposal.declined` | niet aangenomen |
| `dossier.bundle.proposal.withdrawn` | ingetrokken |
| `dossier.bundle.confirmed` | De antwoorden zijn bevestigd door {name} op {date}. |
| `dossier.bundle.clause` | In de opdrachtbevestiging: {clause} |
| `dossier.bundle.attention.none` | Geen gezichtspunt vroeg aandacht. |
| `dossier.bundle.fastRoute` | Snelle route: de intake is bevestigd op {date}. |
| `dossier.bundle.certificates.note` | Zoals het in het paspoort stond bij het vastleggen. De bestanden zelf staan niet in de bundel. |
| `dossier.bundle.days` | Van {from} tot en met {to} |
| `dossier.bundle.place` | Plaats: {place} |
| `dossier.bundle.invite` | Uit een rechtstreekse uitnodiging. |
| `dossier.bundle.inquiry` | Uit de uitvraag {title}, verstuurd op {date}. Het antwoord kwam op {answered}. |
| `dossier.bundle.chain` | {name} is meegenomen door {contractor}, opdrachtnemer van {orgName}. |
| `dossier.bundle.supervision` | Leiding en toezicht: {answer} |
| `dossier.bundle.supervision.own` | onder die van de opdrachtnemer die {name} meenam |
| `dossier.bundle.supervision.end_client` | onder die van {orgName} |
| `dossier.bundle.supervision.varies` | dat verschilt per dag of per onderdeel |
| `dossier.bundle.check.morning` | Wie {name} 's ochtends zegt wat er gebeurt: {answer} |
| `dossier.bundle.check.report` | Bij wie {name} zich meldt als iets niet lukt: {answer} |
| `dossier.bundle.check.own` | de opdrachtnemer die {name} meenam |
| `dossier.bundle.check.end_client` | {orgName} |
| `dossier.bundle.foreign` | De opdrachtnemer is gevestigd buiten Nederland. |
| `dossier.bundle.abroad` | Wat er in het buitenland gevraagd wordt, de stand op {date} |
| `dossier.bundle.abroad.item` | {name}: {state} |
| `dossier.bundle.abroad.none` | Voor deze klus is in het buitenland niets in te dienen. |
| `dossier.bundle.document` | {title} ({kind}): {state} |
| `dossier.bundle.timeline.at` | {date} om {time} |
| `dossier.bundle.timeline.none` | Er staat niets in de tijdlijn. |
| `dossier.bundle.attachment` | Bijlage {number}: {title} |
| `dossier.bundle.attachments.none` | Er zijn geen getekende documenten om bij te voegen. |
| `dossier.bundle.attachments.missing` | {title} kon niet worden bijgevoegd. Het staat in Kordis bij het dossier. |
| `dossier.bundle.project.title` | Alle dossiers van {projectName} |
| `dossier.bundle.project.count_one` | Een vastgelegd dossier. |
| `dossier.bundle.project.count_other` | {count} vastgelegde dossiers. |
| `dossier.export.done` | De bundel staat klaar. |
| `dossier.export.error.tooLarge` | De bundel is te groot voor een bestand. Neem contact met ons op. |

### Bij het bouwen erbij (P.11a)

Bij elk antwoord in het dossier, de momentopname en de bundel: hoe het bevestigd is (`confirmed_how`, ARCHITECTUUR 3.105). Bij vraag 7, 8 en 9 staat erbij welke afspraak op het scherm stond (`facts_seen`), in de zinnen van `complete.facts`.

| Sleutel | Tekst |
|---|---|
| `dossier.confirmedHow.single` | Per vraag bevestigd door {name} op {date} |
| `dossier.confirmedHow.all_person` | Bevestigd met Ik heb alles gelezen, door {name} op {date} |
| `dossier.confirmedHow.all_role` | Bevestigd voor meer mensen van de rol {role} tegelijk, door {name} op {date} |
| `dossier.factsSeen` | Op het scherm stond de afspraak: {facts} |

### De pagina in kaarten (26-12)

Elk deel van het dossier is een kaart met de titel in de kop, zoals op het Startpunt. De negen gezichtspunten klappen open; alleen wat richting dienstbetrekking wijst staat open. De kop zegt de rollen en de dagen, want de persoon en het project staan in de titel. Dossier intrekken staat in Meer naast de titel.

| Sleutel | Tekst |
|---|---|
| `dossier.outcome.title` | De uitkomst |
| `dossier.viewpoint.questions_one` | Een vraag |
| `dossier.viewpoint.questions_other` | {count} vragen |
| `dossier.snapshot.passport` | In het paspoort |
| `dossier.aside.hash` | Kenmerk |

De terug-link noemt het project, want Dossiers bovenaan gaat naar het overzicht van alle dossiers. Elk deel van Certificaten en intake begint met een label, als er iets staat; staat er niets, dan zegt de zin zelf waarover hij gaat. De kop zegt de dagen als `common.period`, kort.

| Sleutel | Tekst |
|---|---|
| `dossier.back.project` | Naar {project} |
| `dossier.back.job` | Naar je klus |
| `dossier.snapshot.roles` | Rollen |
| `dossier.snapshot.intakeLabel` | Ondernemers-intake |

---

## 5. Tekenen (D3 en G2)

| Sleutel | Tekst |
|---|---|
| `sign.title` | {orgName} vraagt je om te tekenen |
| `sign.kind.agreement` | Opdrachtbevestiging |
| `sign.kind.standing` | Vaste afspraak |
| `sign.kind.project` | Document bij {projectName} |
| `sign.belongs.job` | Hoort bij je klus op {projectName} |
| `sign.belongs.standing` | Hoort bij jullie vaste afspraak {name} |
| `sign.summary.title` | In het kort |
| `sign.others.title` | Wie er tekent |
| `sign.name` | Je naam |
| `sign.name.hint` | Verbeter hem als hij verkeerd is gespeld. |
| `sign.agree` | Ik heb het document gelezen en ga ermee akkoord. |
| `sign.agree.error` | Vink aan dat je het document hebt gelezen. |
| `sign.unread` | Je bent nog niet onderaan het document geweest. Heb je het gelezen? |
| `sign.submit` | Ondertekenen |
| `sign.what` | Wat een handtekening hier is |
| `sign.what.body` | Je akkoord met een klik, vastgelegd met de gegevens hieronder. Geen getekende krabbel: die voegt geen bewijs toe. |
| `sign.done.title` | Je hebt getekend |
| `sign.done.body` | Op {date}. Bewaar het document met het bewijsblad. |
| `sign.done.save` | Document bewaren |
| `sign.done.next` | Het volgende document |
| `sign.decline` | Ik teken niet |
| `sign.decline.title` | Niet tekenen |
| `sign.decline.body` | {orgName} krijgt een bericht. Wil je andere afspraken, stel die dan voor bij de klus. |
| `sign.decline.reason` | Reden |
| `sign.declined` | Je hebt niet getekend. {orgName} krijgt een bericht. |
| `sign.withdrawn` | Dit document is ingetrokken. Er valt niets meer te tekenen. |
| `signing.title` | Te ondertekenen |
| `signing.count` | {count} wachten op jou |
| `signing.tab.mine` | Wacht op mij |
| `signing.tab.others` | Wacht op een ander |
| `signing.tab.signed` | Getekend |
| `signing.row.asked` | Gevraagd op {date}, geldig tot {until} |
| `signing.row.read` | Lezen en tekenen |
| `signing.row.view` | Bekijken |
| `signing.row.withdrawn` | Ingetrokken |
| `signing.row.expired` | Verlopen. Vraag een nieuw verzoek aan. |
| `signing.empty` | Er wacht niets op je handtekening. |
| `signing.otherOrg` | Bij {orgName} wacht ook iets op je handtekening. |

### Bij het bouwen erbij (2.12)

| Sleutel | Tekst |
|---|---|
| `sign.record.title` | Wat we vastleggen |
| `sign.record.name` | Je naam |
| `sign.record.email` | Je e-mailadres |
| `sign.record.timestamp` | Het tijdstip |
| `sign.record.ip` | Het adres van je verbinding |
| `sign.record.hash` | Het kenmerk van het document |
| `sign.record.signature` | Je handtekening |
| `sign.text.title` | Het document |
| `sign.open` | Het document openen |
| `sign.done.waiting` | Getekend is het pas als iedereen heeft getekend. Je krijgt dan een mail. |
| `sign.done.complete` | Iedereen heeft getekend. |
| `sign.error.changed` | Het document is veranderd sinds je het opende. Laad de pagina opnieuw. |
| `sign.error.used` | Dit document heb je al getekend. |
| `sign.view.declined` | {name} tekent niet. |
| `sign.view.reason` | Reden: {reason} |
| `sign.remind` | Herinner |
| `sign.reminded` | Herinnering verstuurd aan {name}. |
| `sign.remind.recent` | Je hebt in de laatste dag al een herinnering gestuurd. |
| `signing.row.declined` | Tekent niet |
| `signing.row.waitingOn` | Wacht op {name} |
| `signing.row.signed` | Getekend op {date} |
| `signing.empty.others` | Er wacht niets op de handtekening van een ander. |
| `signing.empty.signed` | Je hebt nog niets getekend. |
| `sign.others.notYet` | Nog niet getekend |
| `agreement.sign.withdraw` | Intrekken |
| `agreement.sign.withdraw.body` | Het verzoek om te tekenen vervalt. Daarna kun je de afspraak opnieuw klaarzetten. |
| `agreement.sign.withdrawn` | Ingetrokken. Je kunt de afspraak opnieuw klaarzetten. |
| `dossier.agreement.withdraw.done` | De opdrachtbevestiging is ingetrokken. |

---

## 6. De uitvraag

### Bij het bedrijf: overzicht en maken (E13, E14)

| Sleutel | Tekst |
|---|---|
| `inquiries.title` | Uitvragen |
| `inquiries.create` | Uitvraag maken |
| `inquiries.tab.draft` | Concept |
| `inquiries.tab.running` | Loopt |
| `inquiries.tab.closed` | Gesloten |
| `inquiries.tab.toMe` | Aan mij |
| `inquiries.tab.fromMe` | Van mij |
| `inquiries.row.sent` | Verstuurd op {date}, terugkoppelen voor {until} |
| `inquiries.row.answers` | {answered} van {total} hebben geantwoord |
| `inquiries.row.places` | {assigned} van {total} plekken toegewezen |
| `inquiries.row.due` | De termijn loopt {when} af |
| `inquiries.row.toAssign` | {count} antwoorden om toe te wijzen |
| `inquiries.row.lapsed` | De termijn is voorbij. De toezeggingen gelden niet meer. |
| `inquiries.empty.title` | Nog geen uitvragen |
| `inquiries.empty.body` | Stuur een lijst met projecten naar je netwerk en zie wie waar kan. Zonder na te bellen. |
| `inquiries.empty.noNetwork` | Je netwerk is nog leeg. Nodig eerst mensen uit. |
| `inquiry.new.title` | Uitvraag maken |
| `inquiry.new.what` | Wat zoek je |
| `inquiry.new.what.need` | {needed} nodig, {hired} al ingehuurd |
| `inquiry.new.what.split` | Opsplitsen in meer regels |
| `inquiry.new.what.empty` | Een uitvraag gaat over rollen op projecten. Maak eerst een project met rollen. |
| `inquiry.new.who` | Aan wie |
| `inquiry.new.who.agreement` | Getekende vaste afspraak |
| `inquiry.new.who.noAgreement` | Nog geen vaste afspraak. De afspraken maken jullie na het toewijzen. |
| `inquiry.new.who.already` | Staat al op {projectName}. Die regel gaat niet naar {name}. |
| `inquiry.new.send` | Versturen |
| `inquiry.new.name` | Titel |
| `inquiry.new.message` | Bericht |
| `inquiry.new.deadline` | Ik koppel terug voor |
| `inquiry.new.deadline.hint` | Tot deze dag houden mensen hun dagen voor je vast. Een zzp'er bepaalt zelf hoe lang hij dagen vasthoudt, dus een toezegging kan eerder vervallen. |
| `inquiry.new.deadline.late` | Deze dag ligt na de eerste dag van {projectName}. |
| `inquiry.new.summary` | {lines} regels naar {people} mensen |
| `inquiry.new.note` | Een uitvraag is geen uitnodiging. Er is pas een klus als je toewijst. Na het versturen wijzigt de uitvraag niet meer. |
| `inquiry.new.private` | Iedereen ziet alleen zijn eigen lijst. Niemand ziet aan wie je de uitvraag nog meer stuurt. |
| `inquiry.new.draft` | Als concept bewaren |
| `inquiry.new.submit` | Uitvraag versturen |
| `inquiry.new.done` | De uitvraag is verstuurd naar {count} mensen. |

### Bij het bedrijf: toewijzen (E15)

| Sleutel | Tekst |
|---|---|
| `inquiry.until` | De toezeggingen gelden tot {date}. Nog {days} dagen. |
| `inquiry.count` | {answered} van {total} hebben geantwoord. {assigned} van {places} plekken zijn toegewezen. |
| `inquiry.view.project` | Per project |
| `inquiry.view.person` | Per persoon |
| `inquiry.answer.yes` | Kan |
| `inquiry.answer.partly` | Kan deels: {days} |
| `inquiry.answer.no` | Kan niet |
| `inquiry.answer.none` | Nog geen antwoord |
| `inquiry.answer.opened` | Heeft de uitvraag geopend |
| `inquiry.answer.notOpened` | Heeft de uitvraag nog niet geopend |
| `inquiry.answer.validUntil` | Geldt tot {date} |
| `inquiry.answer.changed` | Aangepast op {date} |
| `inquiry.answer.also` | Zei ook ja op: {lines} |
| `inquiry.answer.otherTerms` | Stelt andere afspraken voor |
| `inquiry.assign` | Toewijzen |
| `inquiry.assign.invite` | Uitnodigen |
| `inquiry.assign.done` | {name} is toegewezen. De klus staat op het project. |
| `inquiry.assign.invited` | De toezegging van {name} was verlopen. {name} heeft een uitnodiging gekregen en kan nog nee zeggen. |
| `inquiry.assign.terms` | Toewijzen kan na akkoord op de afspraken. |
| `inquiry.assign.noAgreement` | Er is geen vaste afspraak met {name}. Toewijzen maakt een concept. Daar vul je de afspraken in. |
| `inquiry.assign.complete` | Afronden |
| `inquiry.notThisTime` | Dit keer niet |
| `inquiry.notThisTime.done` | {name} weet dat het dit keer niet doorgaat. Zijn dagen zijn weer vrij. |
| `inquiry.full` | Deze regel is vol. Geef wie verder ja zei Dit keer niet, zodat ze weten waar ze aan toe zijn. |
| `inquiry.order` | De volgorde is die waarin de antwoorden binnenkwamen. Kordis stelt niemand voor. Jij kiest. |
| `inquiry.lapsed` | De termijn is voorbij. Toewijzen is nu uitnodigen: wie ja zei, is weer vrij om nee te zeggen. |
| `inquiry.remind` | Herinner wie nog niet antwoordde |
| `inquiry.close` | Uitvraag sluiten |
| `inquiry.close.title` | Uitvraag sluiten |
| `inquiry.close.body` | Wie nog geen uitkomst heeft, krijgt Dit keer niet. Iedereen krijgt een bericht. {count} mensen hebben nog niets gehoord. |
| `inquiry.close.done` | De uitvraag is gesloten. Iedereen weet waar hij aan toe is. |
| `inquiry.cancel` | Uitvraag intrekken |
| `inquiry.cancel.body` | De hele uitvraag vervalt. Klussen die al zijn toegewezen, blijven staan. |

### Bij de zzp'er (F7, F8, D4)

| Sleutel | Tekst |
|---|---|
| `myInquiries.title` | Uitvragen |
| `myInquiries.waiting` | {count} wachten op je antwoord |
| `myInquiries.tab.open` | Open |
| `myInquiries.tab.answered` | Beantwoord |
| `myInquiries.tab.done` | Afgerond |
| `myInquiries.row.scope` | {count} projecten, {from} tot {to} |
| `myInquiries.row.until` | {orgName} koppelt terug voor {date} |
| `myInquiries.state.waiting` | Wacht op jouw antwoord |
| `myInquiries.state.partly` | Deels beantwoord |
| `myInquiries.state.waitingOrg` | Wacht op {orgName} |
| `myInquiries.state.assigned` | Toegewezen op {count} projecten |
| `myInquiries.state.notThisTime` | Dit keer niet |
| `myInquiries.state.closed` | Gesloten |
| `myInquiries.row.hold` | Je houdt je dagen vast tot {date}. |
| `myInquiries.empty.title` | Nog geen uitvragen |
| `myInquiries.empty.body` | Bij een uitvraag stuurt een opdrachtgever je een lijst met projecten, en zeg jij wat je kan. Je krijgt er een van een opdrachtgever in je netwerk. |
| `answer.title` | {orgName} vraagt wat je kan |
| `answer.lead` | Zeg per project of je kan. {orgName} koppelt terug voor {date}. |
| `answer.means` | Een ja is je akkoord op de klus, als je voor {date} wordt toegewezen. Tot die dag houd je de dagen vrij. Daarna ben je weer vrij. |
| `answer.hold` | Je houdt dagen hooguit {days} dagen vast. Dat stel je in bij Beschikbaarheid. |
| `answer.line.terms` | Volgens jullie vaste afspraak {name} |
| `answer.line.noTerms` | De afspraken maken jullie na het toewijzen. Je kunt je voorwaarden meesturen. |
| `answer.line.chooseTerms` | Welke afspraak geldt? |
| `answer.yes` | Kan ik |
| `answer.partly` | Kan ik deels |
| `answer.partly.days` | Welke dagen kan je? |
| `answer.no` | Kan ik niet |
| `answer.remark` | Opmerking |
| `answer.otherTerms` | Andere afspraken voorstellen voor dit project |
| `answer.sendTerms` | Mijn voorwaarden meesturen |
| `answer.agenda.free` | Je bent vrij |
| `answer.agenda.job` | Botst met je klus bij {orgName} |
| `answer.agenda.block` | Botst met een blokkade in je agenda |
| `answer.agenda.hold` | Botst met een toezegging aan {orgName} |
| `answer.agenda.note` | Alleen jij ziet dit. Het gaat niet mee met je antwoord. |
| `answer.sameDay` | Je zegt ja op twee projecten op dezelfde dag. Dat mag. {orgName} ziet het en kiest. |
| `answer.submit` | Antwoord versturen |
| `answer.sent` | Je antwoord is verstuurd. Aanpassen kan tot je bent toegewezen of de uitvraag sluit. |
| `answer.edit` | Antwoord aanpassen |
| `answer.assigned` | Toegewezen. Bekijk de klus. |
| `answer.notThisTime` | Dit keer niet. Je dagen zijn weer vrij. |
| `answer.closed` | Deze uitvraag is gesloten. |
| `answer.lapsed` | Je toezegging is verlopen op {date}. Je dagen zijn weer vrij. |

### Bij het bouwen erbij (2.14)

| Sleutel | Tekst |
|---|---|
| `inquiries.row.untitled` | {count} projecten, {from} tot en met {to} |
| `inquiries.row.created` | Concept van {date} |
| `inquiries.when.today` | vandaag |
| `inquiries.when.tomorrow` | morgen |
| `inquiries.when.days` | over {count} dagen |
| `inquiries.toNetwork` | Naar je netwerk |
| `inquiries.toProjects` | Naar je projecten |
| `inquiries.empty.tab` | In deze tab staat nu niets. |
| `inquiries.row.lapsed.short` | Termijn voorbij |
| `inquiries.row.label.answers` | Antwoorden |
| `inquiries.row.label.places` | Plekken |
| `inquiries.row.open` | Uitvraag openen |
| `inquiry.new.edit` | Concept bewerken |
| `inquiry.new.places` | Plekken |
| `inquiry.new.from` | Van |
| `inquiry.new.to` | Tot en met |
| `inquiry.new.removeLine` | Regel weghalen |
| `inquiry.new.groups` | Per groep |
| `inquiry.new.people` | Mensen |
| `inquiry.new.noAgreementCount` | {count} mensen hebben nog geen vaste afspraak. Toewijzen levert bij hen een concept op, geen klus. |
| `inquiry.new.saved` | Het concept is bewaard. |
| `inquiry.new.error.title` | Geef de uitvraag een titel. |
| `inquiry.new.error.message` | Het bericht is te lang. |
| `inquiry.new.error.deadline` | Kies een dag vanaf vandaag. |
| `inquiry.new.error.items` | Kies minstens een rol, met dagen binnen de rol. |
| `inquiry.new.error.who` | Kies minstens een persoon. Iedereen die al op deze projecten staat, valt af. |
| `inquiry.message` | Bericht van {name} |
| `inquiry.grid.partly` | Deels |
| `inquiry.grid.no` | Kan niet |
| `inquiry.grid.none` | Geen antwoord |
| `inquiry.outcome.assigned` | Toegewezen |
| `inquiry.assign.accept` | Akkoord en toewijzen |
| `inquiry.assign.acceptNote` | Toewijzen is akkoord op wat {name} voorstelt. Wil je iets anders, wijs dan toe en stel op de klus andere afspraken voor. |
| `inquiry.assign.toJob` | Bekijk op het project |
| `inquiry.answer.termsNote` | Toelichting: {note} |
| `inquiry.remind.done` | {count} mensen hebben een herinnering gekregen. |
| `inquiry.remind.none` | Iedereen heeft al geantwoord. |
| `inquiry.remind.already` | Vandaag is al een herinnering gestuurd. |
| `inquiry.cancel.done` | De uitvraag is ingetrokken. Iedereen heeft bericht. |
| `inquiry.error.closed` | Deze uitvraag is gesloten. |
| `inquiry.error.decided` | Over dit antwoord is al beslist. |
| `inquiry.error.connection` | {name} staat niet meer in je netwerk. |
| `inquiry.closedNote` | Deze uitvraag is gesloten. Alles blijft leesbaar. |
| `myInquiries.answer` | Beantwoorden |
| `myInquiries.view` | Bekijken |
| `myInquiries.toClients` | Naar je opdrachtgevers |
| `answer.count` | {answered} van {total} regels beantwoord |
| `answer.dossier` | Wat je hier antwoordt, komt in het dossier van de klussen die eruit volgen. |
| `answer.signIn` | Log in om te antwoorden |
| `answer.signInWhy` | Antwoorden kan met je account. Je ziet de lijst ook zonder in te loggen. |
| `answer.lapsedAll` | De termijn van deze uitvraag is voorbij. {orgName} kan je opnieuw vragen. Dan ben je vrij om nee te zeggen. |
| `answer.termsNote` | Toelichting bij je voorstel |
| `answer.error.days` | Kies de dagen die je kan. |
| `answer.error.agreement` | Kies welke afspraak geldt. |
| `answer.error.terms` | Vul je voorstel aan, of haal het weg. |
| `answer.removeTerms` | Voorstel weghalen |
| `answer.error.decided` | Op een van de regels is al beslist. De pagina toont nu wat er geldt. |
| `answer.toJob` | Bekijk de klus |

---

## 7. Na te lopen

1. **De feiten bij vraag 7, 8, 9 en 13** (`complete.facts`) moeten kloppen met wat `booking_terms_facts` en `inquiry_history` teruggeven. Bij het bouwen leggen we ze ernaast.
2. **De uitleg bij Twijfel en bij een clausule** is onze formulering van wat in het paginadocument staat. De uitwegen en de clausules zelf komen uit DOSSIER.
3. **De regel bij een buitenlandse partij** (`dossier.foreign`) gaat mee naar de jurist.
4. **Wat een handtekening hier is** (`sign.what.body`) gaat mee naar de jurist: of deze vorm van tekenen voldoende is.
5. **D4 is bij stap 2.14 naast het paginadocument gelegd.** De teksten van F8 gelden ook op D4; wat D4 er zelf bij nodig had, staat onder Bij het bouwen erbij (2.14).

*Volgend deel: de overige tabs van het project, het Startpunt, het overzicht van dossiers en Gegevens en privacy.*
