# KORDIS-TEKSTEN, deel 1: de site

**Versie:** 1.0 (concept) | **Datum:** 19-12-2026 | **Status:** ter beoordeling

De teksten van de publieke site, per pagina. Dit is deel 1. Deel 2 wordt de app, deel 3 de mails. De artikelen van Leren, de berichten van het blog en de juridische teksten zijn losse bestanden in `content/` en staan hier niet in.

De oude `KORDIS-TEKSTEN.md` en `claude/KORDIS-TEKSTEN.md` zijn archief: ze vertellen het verhaal van voor 17-12.

Elke tekst heeft een sleutel. De sleutel is de plek in het vertaalbestand: `site.home.hero.title` staat in de naamruimte `site`.

---

## 0. Regels

1. **Je en jij.** Wij voor Kordis. Geen u.
2. **De woorden van de sector.** Klus, project, crew, opbouw, ploeg. Niet boeking, entiteit of gebruiker.
3. **Deze woorden staan nergens** (DESIGN 8.1): goedgekeurd, afgekeurd, gecertificeerd, gegarandeerd, risicovrij, veilig, illegaal, schijnzelfstandig, conform de Belastingdienst. Ook niet in een samenstelling, met een uitzondering sinds 23-12 (ARCHITECTUUR 3.78): veilig als naam van een ding, zoals een Veiligheidsinstructie of veiligheidsregels, mag. Als bewering over Kordis of een samenwerking nooit.
4. **Kordis legt vast en beoordeelt niet.** Geen zin belooft een uitkomst bij een controle.
5. **Geen datum bij wat er nog niet is.** De enige datum op de site is oktober 2027, het einde van de pilot.
6. **Geen prijs bij wat niet te koop is**, en geen bedrag voor het rechtsvermoeden tot het officieel is.
7. **Een feit over regels heeft een bron en een controledatum.** Waar die nog ontbreken, staat dat in hoofdstuk 12.
8. **Een knop zegt wat er gebeurt.** Geen Verzenden, geen Klik hier.
9. **Geen streepjes als leesteken en geen uitroeptekens.**

---

## 1. Gedeeld

### De kop

| Sleutel | Tekst |
|---|---|
| `site.nav.how` | Zo werkt het |
| `site.nav.features` | Functies |
| `site.nav.audience` | Voor wie |
| `site.nav.audience.companies` | Voor bedrijven |
| `site.nav.audience.workers` | Voor zzp'ers |
| `site.nav.audience.crew` | Met een eigen ploeg |
| `site.nav.features.all` | Alle functies |
| `site.nav.pricing` | Prijzen |
| `site.nav.blog` | Backstage |
| `site.nav.faq` | Veelgestelde vragen |
| `site.nav.contact` | Contact |
| `site.nav.login` | Inloggen |
| `site.nav.menu` | Menu |
| `site.nav.theme` | Wissel tussen licht en donker |
| `site.nav.label` | Hoofdmenu |
| `site.nav.close` | Menu sluiten |
| `site.brand` | Kordis |
| `site.brand.home` | Kordis, naar de voorpagina |
| `site.example.caption` | Voorbeeld |

### De primaire actie

| Sleutel | Tekst |
|---|---|
| `site.cta.pilot` | Meld je aan als pilot |
| `site.cta.open` | Maak een account |
| `site.cta.how` | Bekijk hoe het werkt |
| `site.cta.pricing` | Bekijk de prijzen |

### De afsluiting

Onderaan elke pagina van de site met de primaire actie. Na de pilot valt de tekst weg.

| Sleutel | Tekst |
|---|---|
| `site.end.title` | Doe mee aan de pilot |
| `site.end.body` | Tot oktober 2027 werken we met een klein aantal uitgenodigde bedrijven. Meld je aan, dan nemen we contact op en kijken we samen of het past. |
| `site.end.title.open` | Begin met Kordis |

### De voet

| Sleutel | Tekst |
|---|---|
| `site.footer.who` | Kordis is een handelsnaam van Meers EventSupport. |
| `site.footer.tagline` | Planning en afspraken voor de evenementensector. |
| `site.footer.kordis` | Kordis |
| `site.footer.audience` | Voor wie |
| `site.footer.board` | Planbord |
| `site.footer.dossier` | Het dossier |
| `site.footer.pilot` | De pilot |
| `site.footer.pilot.open` | Aan de slag |
| `site.footer.terms` | Voorwaarden |
| `site.footer.privacy` | Privacy |
| `site.footer.imprint` | Impressum |
| `site.footer.dpa` | Verwerkersovereenkomst |
| `site.footer.cookies` | Cookies |
| `site.footer.label` | Juridisch |

### Voorbeelden en standen

| Sleutel | Tekst |
|---|---|
| `site.example.sketch` | schets, nog niet in de app |
| `site.stage.available` | Beschikbaar in de pilot |
| `site.stage.building` | Hier werken we aan |
| `site.stage.next` | Volgende stap |
| `site.stage.later` | Komt later |
| `site.stage.notify` | Houd me op de hoogte |
| `site.example.complete` | {complete} van de {total} dossiers compleet |
| `site.example.needed` | {count} nodig |
| `site.example.nav.start` | Startpunt |
| `site.example.nav.projects` | Projecten |
| `site.example.nav.board` | Planbord |
| `site.example.nav.agenda` | Agenda |
| `site.example.nav.network` | Netwerk |
| `site.example.nav.dossiers` | Dossiers |
| `site.example.tab.setup` | Opzet |
| `site.example.tab.ask` | Uitvragen |
| `site.example.tab.team` | Inplannen |
| `site.example.tab.dossiers` | Dossiers |
| `site.example.state.fixed` | Vast |
| `site.example.state.provisional` | Voorlopig |
| `site.example.state.open` | Open plek |
| `site.example.state.double` | Twee keer ingepland |
| `site.example.slot.drop` | sleep iemand hierheen |
| `site.example.whoCan` | Wie kan |
| `site.example.noAnswer` | Nog geen antwoord |
| `site.example.yesOn` | ja op {days} |
| `site.example.holdUntil` | vast tot {day} |
| `site.example.via` | via {supplier} |
| `site.example.filled` | {filled} van {total} |
| `site.example.window.team` | Voorbeeld van Inplannen in Kordis |
| `site.example.window.board` | Voorbeeld van het Planbord, schuif opzij voor de hele week |
| `site.example.window.dossiers` | Voorbeeld van de dossiers van een project in Kordis |
| `site.example.setup.roles` | Rollen |
| `site.example.setup.days` | Dagen en shifts |
| `site.example.setup.need` | {count} × {role} |
| `site.example.setup.total` | {shifts} shifts · {places} plekken |
| `site.example.setup.ask` | Vraag je netwerk |
| `site.example.ask.sent` | Verstuurd naar {count} mensen |
| `site.example.ask.count` | {count} van {total} hebben geantwoord |
| `site.example.ask.asked` | gevraagd |
| `site.example.ask.askedCrew` | gevraagd, met eigen ploeg |
| `site.example.ask.yes` | ja |
| `site.example.ask.no` | nee |
| `site.example.plan.open` | Open |
| `site.example.dossier.role` | Elf over de rol |
| `site.example.dossier.person` | Twee over de persoon |
| `site.example.dossier.q0` | Waarvoor is deze persoon ingehuurd? |
| `site.example.dossier.q1` | Wie bepaalt hoe het werk wordt uitgevoerd? |
| `site.example.dossier.q2` | Voor hoeveel opdrachtgevers werkt deze persoon, afgaand op zijn ondernemers-intake? |
| `site.example.dossier.signedVia` | {day} · via de link in zijn mail |

### Een prijs

| Sleutel | Tekst |
|---|---|
| `site.price.perMonth` | per maand |
| `site.price.perYear` | per jaar |

### De nieuwsbrief

| Sleutel | Tekst |
|---|---|
| `site.newsletter.title` | Blijf op de hoogte |
| `site.newsletter.body` | Een bericht als er iets nieuws is, hooguit een keer per maand. Afmelden kan met een klik. |
| `site.newsletter.email` | E-mailadres |
| `site.newsletter.submit` | Meld me aan |
| `site.newsletter.sent` | Bijna klaar. Je krijgt een mail met een link om je aanmelding te bevestigen. |
| `site.newsletter.failed` | Het aanmelden is niet gelukt. Probeer het nog een keer. |
| `site.newsletter.link` | Houd me op de hoogte |
| `site.newsletter.sending` | Bezig met aanmelden |
| `site.newsletter.error.email` | Vul een geldig e-mailadres in. |
| `site.newsletter.rateLimited` | Je hebt het te vaak geprobeerd. Probeer het over {minutes} minuten opnieuw. |
| `site.newsletter.confirm.title` | Bevestig je aanmelding |
| `site.newsletter.confirm.body` | Klik op de knop, dan sturen we je hooguit een keer per maand nieuws van Kordis. |
| `site.newsletter.confirm.button` | Bevestig je aanmelding |
| `site.newsletter.confirm.busy` | Bezig met bevestigen |
| `site.newsletter.confirm.done` | Je aanmelding is bevestigd. Afmelden kan met een klik onder elke nieuwsbrief. |
| `site.newsletter.confirm.failed` | Het bevestigen is niet gelukt. Probeer het nog een keer. |
| `site.newsletter.unsubscribe.title` | Afmelden voor de nieuwsbrief |
| `site.newsletter.unsubscribe.busy` | Bezig met afmelden |
| `site.newsletter.unsubscribe.done` | Je bent afgemeld. Je krijgt geen nieuwsbrief meer. |
| `site.newsletter.unsubscribe.failed` | Het afmelden is niet gelukt. Open de link nog een keer. |
| `site.newsletter.link.expired` | Deze link is verlopen. Meld je opnieuw aan op Backstage. |
| `site.newsletter.link.invalid` | Deze link werkt niet. Meld je opnieuw aan op Backstage. |
| `site.newsletter.link.back` | Naar Backstage |
| `site.newsletter.art.confirm` | Een brief gaat door de brievenbus van een achterdeur |
| `site.newsletter.art.unsubscribe` | De lamp boven de achterdeur is uit, de brief ligt ernaast |

Het formulier staat op Backstage en onder elk artikel, met het anker `nieuwsbrief`. De twee linkpagina's uit de mail gebruiken de sleutels `confirm.*` en `unsubscribe.*` (ARCHITECTUUR 3.29). Het formulier zegt na het versturen altijd `sent`, ook als het adres al op de lijst stond.

---

## 2. Home (A1)

De teksten van homepage F (`proef/bezoeker/home-F.html`, O.17b), in de volgorde van de pagina. Namen, dagen, tijden en de berichten in de voorbeelden zijn gegevens in `src/site/pages/home/fixtures.ts`, geen sleutels. De woorden in de vensters staan in `site.example.*` (hoofdstuk 1).

| Sleutel | Tekst |
|---|---|
| `site.home.intro.title.1` | Planning voor evenementen, |
| `site.home.intro.title.2` | zonder rondje bellen. |
| `site.home.intro.lead` | Kordis is planning en afspraken voor de evenementensector. Je vraagt je netwerk in een keer wie er kan, ziet per shift wie ja zei en legt per klus vast hoe jullie samenwerken. |
| `site.home.intro.note` | Gratis voor zzp'ers. Tot oktober 2027 werken we met een klein aantal uitgenodigde bedrijven. |
| `site.home.intro.note.open` | Gratis voor zzp'ers. |
| `site.home.stage.caption` | Voorbeeld. Inplannen bij de planner, en de vraag op de telefoon van een zzp'er. |
| `site.home.phone.app` | Kordis |
| `site.home.phone.asks` | {org} vraagt |
| `site.home.phone.sent` | Verstuurd. Je houdt de klus vast tot {day}. |
| `site.home.pains.title` | Herken je dit? |
| `site.home.pains.lead` | Drie momenten waarop plannen nu tijd kost. Niet omdat je het slecht doet, maar omdat alles in losse berichten staat. |
| `site.home.pains.ask.title` | Je vraagt het tien keer |
| `site.home.pains.ask.body` | Een appje aan de groep, een mail, nog een appje. Wie kan vrijdag, wie kan zaterdag? Wat iemand antwoordde, houd je bij op een briefje of in een lijst naast je mail. |
| `site.home.pains.ask.members` | {count} deelnemers |
| `site.home.pains.double.title` | Twee klussen op een dag |
| `site.home.pains.double.body` | Iemand zegt ja in de groepsapp, maar zet het niet in zijn agenda. Een week later zegt hij ook ja tegen een ander bedrijf. Je merkt het pas op de dag zelf. |
| `site.home.pains.double.from` | berichten van twee bedrijven |
| `site.home.pains.sick.title` | Iemand is ziek, en je belt de lijst af |
| `site.home.pains.sick.body` | Om zes uur 's ochtends een appje: ik ben ziek. Jij begint bovenaan je lijst en belt tot er iemand opneemt. Ondertussen begint de opbouw. |
| `site.home.pains.sick.none` | geen gehoor |
| `site.home.pains.sick.voicemail` | voicemail |
| `site.home.pains.sick.calling` | bellen |
| `site.home.pains.chats` | Voorbeelden van berichten zoals ze nu gaan |
| `site.home.turn` | Met Kordis staat het op een plek. |
| `site.home.demo.title` | Iemand ziek? Je vraagt het in een keer |
| `site.home.demo.body` | Meldt iemand zich af, dan hoor je het direct. Draagt hij iemand voor, dan zie je die naam. Of je vraagt de open plek in een keer uit aan je netwerk, en de antwoorden komen binnen op een plek. Jij kiest wie de plek krijgt. |
| `site.home.demo.try` | Probeer het zelf. Er wordt niets verstuurd. |
| `site.home.demo.steps` | Stappen |
| `site.home.demo.step.1` | Afmelding |
| `site.home.demo.step.2` | Oplossen |
| `site.home.demo.step.3` | Rond |
| `site.home.demo.start.done` | Zaterdag is rond. |
| `site.home.demo.start.rest` | Alle vier de plekken staan vast. |
| `site.home.demo.start.question` | Wat gebeurt er als iemand die ochtend uitvalt? |
| `site.home.demo.leave` | Laat {name} zich ziek melden |
| `site.home.demo.left` | {name} meldt zich af |
| `site.home.demo.take` | {name} nemen |
| `site.home.demo.ask` | Plek uitvragen |
| `site.home.demo.asked` | Gevraagd aan je netwerk · {shift} |
| `site.home.demo.pick` | Kiezen |
| `site.home.demo.cant` | kan niet |
| `site.home.demo.done` | Weer {filled} van {total}. |
| `site.home.demo.doneRest` | {name} staat op de plek van {was}. |
| `site.home.demo.again` | Opnieuw |
| `site.home.demo.caption` | Voorbeeld. Klik door de stappen. |
| `site.home.tour.title` | Zo komt een project rond |
| `site.home.tour.lead` | Een project, Festival Zuid, van de eerste rol tot de laatste handtekening. Scroll mee en kijk wat er in Kordis gebeurt. |
| `site.home.tour.step` | Stap {step} van {total} |
| `site.home.tour.1.title` | Opzet |
| `site.home.tour.1.body` | Je zet in het project welke rollen je nodig hebt, op welke dagen, en per dag de shifts met hun tijden. Zo weet je precies hoeveel plekken er te vullen zijn. |
| `site.home.tour.1.beat.1` | Twee rollen, met de certificaten die erbij horen |
| `site.home.tour.1.beat.2` | Drie dagen, van vrijdag tot zondag |
| `site.home.tour.1.beat.3` | Tien plekken, klaar om uit te vragen |
| `site.home.tour.2.title` | Uitvragen |
| `site.home.tour.2.body` | Een vraag gaat in een keer naar je netwerk. Ieder antwoordt per shift, ook wie zijn eigen ploeg meebrengt. Jij ziet de antwoorden binnenkomen, op een plek. |
| `site.home.tour.2.beat.1` | De vraag gaat naar zes mensen |
| `site.home.tour.2.beat.2` | Ja of nee per shift, met hoe lang een ja geldt |
| `site.home.tour.2.beat.3` | Ilse stuurt twee mensen uit haar ploeg |
| `site.home.tour.3.title` | Inplannen |
| `site.home.tour.3.body` | Je zet mensen op hun plek. Eerst voorlopig, en vast als je zeker bent. Je eigen personeel plan je direct in. Wat nog open staat, zie je meteen. |
| `site.home.tour.3.beat.1` | Wie ja zei, zet je op een plek |
| `site.home.tour.3.beat.2` | Voorlopig wordt vast als je zeker bent |
| `site.home.tour.3.beat.3` | Geen open plek meer |
| `site.home.tour.4.title` | Dossiers |
| `site.home.tour.4.body` | Per persoon zie je de uitkomst, en de zzp'er tekent via een link. Hoe het dossier werkt, lees je verderop. |
| `site.home.tour.4.beat.1` | Per persoon een dossier |
| `site.home.tour.4.beat.2` | De uitkomst, met de gezichtspunten erbij |
| `site.home.mid.note` | Tijdens de pilot betaal je niets. |
| `site.home.hold.title` | Je weet tot wanneer een ja geldt |
| `site.home.hold.body` | Een zzp'er zegt zelf hoeveel dagen hij een klus voor je vasthoudt. Bij zijn ja zie je de datum. Twee dagen ervoor krijg je een melding, zodat je op tijd beslist. |
| `site.home.hold.fine` | Komt er bij hem een andere vraag op dezelfde tijd, dan ziet hij dat hij die dag al voor jou vasthoudt. |
| `site.home.hold.ping` | De ja van {name} vervalt over twee dagen. |
| `site.home.board.title` | Al je projecten in een week |
| `site.home.board.lead` | Wat nu in losse berichten, lijstjes en notities staat, valt op het Planbord op zijn plek. Je ziet wie waar staat, waar nog gaten zitten en wie twee keer is ingepland. |
| `site.home.board.caption` | Voorbeeld. Daan staat vr 15 jan op twee projecten tegelijk. |
| `site.home.roles.title` | Iedereen ziet zijn eigen deel |
| `site.home.roles.lead` | Een account per persoon. Je ziet wat voor jou is, en verder niets. |
| `site.home.roles.planner.title` | Je planner |
| `site.home.roles.planner.body` | Ziet per project wie er kan, wie er staat en waar het op wacht. Plant in, maakt vast en bevestigt. |
| `site.home.roles.worker.title` | Een zzp'er |
| `site.home.roles.worker.body` | Krijgt de vraag in Kordis of per mail, zegt ja of nee per shift en ziet zijn klussen in zijn agenda. |
| `site.home.roles.crew.title` | Met een eigen ploeg |
| `site.home.roles.crew.body` | Stuurt namen uit zijn crew, jij kiest, en wijzigingen lopen via hem. Zijn mensen zien hun klus, niet jouw prijzen. |
| `site.home.roles.staff.title` | Je eigen personeel |
| `site.home.roles.staff.body` | Plan je direct in. Ze zien hun shifts en hun paspoort met certificaten. |
| `site.home.roles.screen.waiting` | Wat op je wacht |
| `site.home.roles.screen.open` | Open plek op {day} |
| `site.home.roles.screen.noAnswer` | {name} heeft nog niet geantwoord |
| `site.home.roles.screen.askedFor` | gevraagd voor {days} |
| `site.home.roles.screen.decide` | Beslissen |
| `site.home.roles.screen.remind` | Herinneren |
| `site.home.roles.screen.free` | vrij |
| `site.home.roles.screen.requests` | Aanvragen |
| `site.home.roles.screen.places` | {count} plekken gevraagd |
| `site.home.roles.screen.forwarded` | Doorgevraagd aan je ploeg |
| `site.home.roles.screen.send` | Sturen |
| `site.home.roles.screen.shifts` | Mijn shifts |
| `site.home.roles.screen.passport` | Paspoort |
| `site.home.dossier.title` | Per klus vastgelegd hoe jullie werken |
| `site.home.dossier.body` | Dertien vragen over hoe er echt gewerkt wordt. Kordis zet de antwoorden naast elkaar, de zzp'er tekent, en bij elke handtekening hoort een bewijsblad. |
| `site.home.dossier.beat.1` | Elf vragen over de rol beantwoord je een keer, als je het project opzet |
| `site.home.dossier.beat.2` | Twee over de persoon, per klus |
| `site.home.dossier.beat.3` | De uitkomst, met de gezichtspunten erbij |
| `site.home.dossier.beat.4` | De zzp'er tekent via de link in zijn mail |
| `site.home.dossier.count` | {count} van {total} |
| `site.home.dossier.others` | De andere uitkomsten: |
| `site.home.vow.title` | Jij beoordeelt. Kordis legt vast. |
| `site.home.vow.body` | Kordis keurt niets en geeft geen zekerheid over een controle. Je krijgt een dossier dat laat zien wat jullie hebben afgesproken en hoe je tot je oordeel bent gekomen. |
| `site.home.dossier.card` | Dossier · {name} |
| `site.home.dossier.outcome.independent` | Zelfstandig |
| `site.home.dossier.outcome.attention` | Aandachtspunten |
| `site.home.dossier.outcome.doubt` | Twijfel |
| `site.home.dossier.independent` | De antwoorden wijzen op werken als zelfstandige. Je ziet welke gezichtspunten dat zijn. |
| `site.home.dossier.attention` | Een of meer antwoorden vragen aandacht. Je ziet welke, en waarom. |
| `site.home.dossier.doubt` | De antwoorden wijzen een andere kant op. Kordis laat zien welke wegen er zijn, en jij kiest. |
| `site.home.dossier.signed` | Getekend door {name} |
| `site.home.dossier.proof` | Bewijsblad |
| `site.home.pilot.body` | Tot oktober 2027 werken we met een klein aantal uitgenodigde bedrijven. Meld je aan, dan nemen we contact op en kijken we samen of het past. Tijdens de pilot betaal je niets. |
| `site.home.who.title` | Gebouwd vanuit de praktijk |
| `site.home.who.body` | Kordis is gemaakt door iemand die zelf in de evenementensector werkt. We kennen de planning op een bierviltje en de afspraak aan de telefoon. De inhoud van jullie dossiers zien wij niet. |
| `site.home.quote.title` | Wat een pilotbedrijf zegt |

De feiten met bron hieronder blijven tot ze in O.19 naar Mensen en dossiers (A3) verhuizen.

| Sleutel | Tekst |
|---|---|

Na de pilot heet de afsluiting `site.end.title.open` (hoofdstuk 1), zonder regel; de regel onder de knoppen in de opening wordt `site.home.intro.note.open`.

---

## 3. Functies, de tijdlijn (A2)

| Sleutel | Tekst |
|---|---|
| `site.features.title` | Alles voor een evenement op een plek |
| `site.features.lead` | Kordis begint bij mensen en dossiers en groeit van daaruit verder. Hier zie je wat er is, waar we aan werken en wat er nog komt. |
| `site.features.legend` | Wat de standen betekenen |
| `site.features.map.label` | De acht modules van Kordis: twee zijn er, een is de volgende stap, vijf komen later |
| `site.features.now.title` | Dit gebruik je in de pilot |
| `site.features.now.lead` | Twee modules zijn er al. Samen dragen ze een klus van de eerste vraag aan je netwerk tot een getekend dossier per persoon. |
| `site.features.functions` | Wat erin zit |
| `site.features.timeline.title` | Wat er nog komt |
| `site.features.timeline.lead` | Deze modules zijn er nog niet. Ze staan in de volgorde waarin we ze bouwen, zonder datum. |
| `site.features.more` | Lees meer |
| `site.features.show` | Toon de functies |
| `site.features.limit.title` | Wat Kordis niet doet |
| `site.features.limit.body` | Kordis stelt geen prijzen voor, verwerkt geen betalingen tussen partijen en wijst geen mensen toe. Jullie spreken af, jij kiest, Kordis legt vast. |

### Mensen en dossiers

| Sleutel | Tekst |
|---|---|
| `site.modules.core.title` | Mensen en dossiers |
| `site.modules.core.body` | Van kennismaken tot een getekend dossier per persoon. |

| Sleutel | Tekst |
|---|---|
| `site.features.core.passport.title` | Werk-paspoort |
| `site.features.core.passport.body` | Certificaten, verzekeringen en gegevens als ondernemer, een keer bijhouden en meenemen naar elke klus. |
| `site.features.core.terms.title` | Kennismaken en de vaste afspraak |
| `site.features.core.terms.body` | De zzp'er biedt zijn prijs en voorwaarden aan, per rol. Een keer vastleggen en tekenen. |
| `site.features.core.project.title` | Project en rollen |
| `site.features.core.project.body` | Een project met de rollen die je nodig hebt, met een eigen naam en eigen vereiste certificaten. |
| `site.features.core.inquiry.title` | De uitvraag |
| `site.features.core.inquiry.body` | Een uitvraag per project naar je netwerk. Ieder zegt per shift ja of nee, en tot wanneer zijn ja geldt. |
| `site.features.core.hire.title` | Iemand inhuren |
| `site.features.core.hire.body` | Uitnodigen op e-mailadres. De zzp'er ziet eerst de klus en de afspraken. |
| `site.features.core.dossier.title` | De vragen en het dossier |
| `site.features.core.dossier.body` | De vragen over het werk een keer per rol, per persoon bevestigen. |
| `site.features.core.outcome.title` | De uitkomst |
| `site.features.core.outcome.body` | Zelfstandig, Aandachtspunten of Twijfel, met de gezichtspunten erbij. Geen cijfer. |
| `site.features.core.signing.title` | Vastleggen en tekenen |
| `site.features.core.signing.body` | Eerst vastleggen, dan tekent de zzp'er via een link. Met een bewijsblad. |
| `site.features.core.abroad.title` | Buitenland |
| `site.features.core.abroad.body` | Voor zes landen wat er geregeld moet zijn, door wie en voor wanneer. |
| `site.features.core.chain.title` | Ketens |
| `site.features.core.chain.body` | Wie mensen meebrengt, is hun opdrachtgever. Elke schakel zijn eigen dossier. |
| `site.features.core.documents.title` | Documenten laten tekenen |
| `site.features.core.documents.body` | Een eigen document voor iedereen op het project, ook voor wie later komt. |
| `site.features.core.bundle.title` | De bundel |
| `site.features.core.bundle.body` | Alles van een dossier in een pdf. |

### Planning

| Sleutel | Tekst |
|---|---|
| `site.modules.planning.title` | Planning |
| `site.modules.planning.body` | Van een project met rollen naar een bezette planning per dag. Hoort bij de kern. |

| Sleutel | Tekst |
|---|---|
| `site.features.planning.shifts.title` | Projectdagen en shifts |
| `site.features.planning.shifts.body` | Een project in dagen en shifts, met tijden. |
| `site.features.planning.team.title` | Team samenstellen |
| `site.features.planning.team.body` | Wie ja zei, zet je op zijn plek. Je eigen mensen plan je direct in. |
| `site.features.planning.staff.title` | Eigen personeel |
| `site.features.planning.staff.body` | Je eigen medewerkers in dezelfde planning, zonder uitnodiging en zonder dossier. |
| `site.features.planning.crew.title` | Crew aanvragen |
| `site.features.planning.crew.body` | Een aantal mensen met een rol vragen bij een leverancier, die namen teruggeeft. |
| `site.features.planning.replacement.title` | Vervanging |
| `site.features.planning.replacement.body` | Meldt iemand zich af, dan draagt hij een vervanger voor, of kies je zelf wie de rol heeft en kan. |
| `site.features.planning.board.title` | Het planbord |
| `site.features.planning.board.body` | Per week wie op welk project staat, met gaten en botsingen. |
| `site.features.planning.chat.title` | Praten met het team |
| `site.features.planning.chat.body` | Een chat per project. |
| `site.features.planning.calendar.title` | De eigen agenda |
| `site.features.planning.calendar.body` | Wat in je eigen agenda bezet is, telt als niet beschikbaar. Niemand ziet wat het is. |
| `site.features.planning.reuse.title` | Een project hergebruiken |
| `site.features.planning.reuse.body` | Het jaarlijkse evenement opnieuw opzetten met de rollen en de dagen van vorig jaar. |
| `site.features.planning.review.title` | Samen terugkijken |
| `site.features.planning.review.body` | Na afloop, door beide kanten, over het werk. |

### De modules die later komen

| Sleutel | Tekst |
|---|---|
| `site.modules.hours.title` | Uren en facturatie |
| `site.modules.hours.body` | Uren invullen en akkoord geven, met een conceptfactuur uit de uren en de afspraak. |
| `site.modules.materials.title` | Materiaal |
| `site.modules.materials.body` | Voorraad, keuringen met een vervaldatum, uitgifte en inname. |
| `site.modules.event.title` | Evenement |
| `site.modules.event.body` | Leveranciers, op- en afbouw met tijdslots, callsheets, verblijf en maaltijden. |
| `site.modules.accreditation.title` | Accreditatie |
| `site.modules.accreditation.body` | Wie werkt, is al geaccrediteerd. Partijen melden hun mensen aan, en je scant aan de poort. |
| `site.modules.ticketing.title` | Ticketing |
| `site.modules.ticketing.body` | Je ticketaanbieder koppelen, kaarten scannen bij de ingang en de opkomst volgen. |
| `site.modules.rental.title` | Verhuur en offertes |
| `site.modules.rental.body` | Van aanvraag tot offerte, met de beschikbaarheid per artikel. |

De functies van de modules die later komen, voor de tijdlijn (A2). Alleen de naam: een zin erbij komt als de module een eigen pagina krijgt (ARCHITECTUUR 3.19).

| Sleutel | Tekst |
|---|---|
| `site.features.hours.entry.title` | Uren invullen en akkoord geven |
| `site.features.hours.invoice.title` | Een conceptfactuur |
| `site.features.hours.surcharges.title` | Toeslagen |
| `site.features.hours.staff.title` | Uren van eigen personeel en crew |
| `site.features.hours.reports.title` | Rapportages |
| `site.features.materials.stock.title` | Voorraad |
| `site.features.materials.inspections.title` | Keuringen en certificaten |
| `site.features.materials.issue.title` | Uitgifte en inname |
| `site.features.materials.maintenance.title` | Onderhoud |
| `site.features.event.phases.title` | Fases en zones |
| `site.features.event.quotes.title` | Offertes van leveranciers |
| `site.features.event.slots.title` | Tijdslots |
| `site.features.event.shared.title` | Gedeeld materieel |
| `site.features.event.callsheets.title` | Callsheets |
| `site.features.event.lodging.title` | Verblijf en maaltijden |
| `site.features.accreditation.workers.title` | Wie werkt is geaccrediteerd |
| `site.features.accreditation.parties.title` | Partijen melden aan |
| `site.features.accreditation.guests.title` | Gasten, pers en artiesten |
| `site.features.accreditation.gate.title` | Scannen aan de poort |
| `site.features.ticketing.connect.title` | De aanbieder koppelen |
| `site.features.ticketing.import.title` | Kaarten inlezen |
| `site.features.ticketing.scan.title` | Scannen |
| `site.features.ticketing.attendance.title` | De opkomst volgen |
| `site.features.rental.catalogue.title` | Assortiment |
| `site.features.rental.quote.title` | Van aanvraag tot offerte |
| `site.features.rental.availability.title` | Beschikbaarheid |
| `site.features.rental.delivery.title` | Leveren en terugnemen |
| `site.features.rental.invoice.title` | De factuur |
| `site.features.rental.request.title` | Een aanvraag via je eigen site |

---

## 4. Mensen en dossiers (A3)

Herschreven op 29-12 in O.19: het verhaal vanuit de planner. Wat nog niet gebouwd is (Akkoord en tekenen in een knop, Vastleggen en laten tekenen in een knop) staat er niet (ARCHITECTUUR 3.148).

| Sleutel | Tekst |
|---|---|
| `site.core.title` | Laat zien hoe je met je zzp'ers werkt |
| `site.core.lead` | Per klus legt Kordis vast wat jullie afspraken en hoe er gewerkt wordt, van de eerste kennismaking tot een getekend dossier per persoon. Als iemand ernaar vraagt, heb je het. |
| `site.core.hero.label` | Een project met vier dossiers, die zich vullen |
| `site.core.facts.title` | De afspraken kloppen meestal wel. Ze staan alleen nergens. |
| `site.core.facts.1.title` | Er wordt weer gecontroleerd |
| `site.core.facts.1.body` | Sinds 1 januari 2025 controleert de Belastingdienst weer of een zzp'er echt als zelfstandige werkt. |
| `site.core.facts.1.source` | Belastingdienst, Arbeidsrelaties en handhaving. Nagekeken op 19-12-2026. |
| `site.core.facts.2.title` | Het gaat om wat je kunt laten zien |
| `site.core.facts.2.body` | Bij een controle telt wat er is afgesproken en hoe er in de praktijk is gewerkt. |
| `site.core.facts.2.source` | Belastingdienst, Wanneer is sprake van loondienst. Nagekeken op 19-12-2026. |
| `site.core.facts.3.title` | Een telefoontje is geen dossier |
| `site.core.facts.3.body` | De prijs, de taak en de vrijheid om het werk zelf in te delen zijn afgesproken. Maar als iemand ernaar vraagt, is er geen map. |
| `site.core.facts.3.source` | Uit de praktijk van de sector. |
| `site.core.once.title` | Een keer bijhouden, bij elke klus gebruiken |
| `site.core.once.body` | De elf vragen over het werk beantwoord je een keer per rol. Kordis zet ze bij iedereen in die rol. Per persoon bevestig je ze en beantwoord je twee vragen over hem als ondernemer. Twaalf podiumbouwers kosten je geen twaalf keer hetzelfde werk. |
| `site.core.once.label` | De vragen van een rol, bij twaalf mensen tegelijk |
| `site.core.once.questions` | {count} vragen over het werk |
| `site.core.once.done` | Een keer beantwoord voor de rol |
| `site.core.once.count` | {count} van {total} bevestigd |
| `site.core.once.copied` | Vragen staan klaar |
| `site.core.once.confirmed` | Bevestigd |
| `site.core.toc` | Op deze pagina |
| `site.core.chapter.before.title` | Voordat de klus begint |
| `site.core.chapter.before.lead` | Wat je een keer vastlegt en bij elke klus weer gebruikt. |
| `site.core.chapter.find.title` | Mensen vinden |
| `site.core.chapter.find.lead` | Een vraag aan je netwerk, en wie ja zegt, huur je in. |
| `site.core.chapter.dossier.title` | Het dossier |
| `site.core.chapter.dossier.lead` | Per persoon vastgelegd hoe er gewerkt wordt, met de uitkomst erbij. |
| `site.core.chapter.more.title` | Wat erbij hoort |
| `site.core.chapter.more.lead` | Voor wie uit het buitenland komt, wie mensen meebrengt, en wat iedereen moet tekenen. |

Elk onderdeel heeft een eigen anker (`site/anchors.ts`), in deze volgorde: `paspoort`, `afspraken`, `project`, `uitvraag`, `inhuren`, `dossier`, `uitkomst`, `tekenen`, `buitenland`, `ketens`, `documenten`, `bundel`.

| Sleutel | Tekst |
|---|---|
| `site.core.passport.title` | Het werk-paspoort |
| `site.core.passport.body` | Een zzp'er houdt zijn certificaten, zijn verzekeringen en zijn gegevens als ondernemer een keer bij. Hij neemt ze mee naar elke opdrachtgever en bepaalt zelf met wie hij ze deelt. Jij ziet bij elke naam of er iets ontbreekt of verloopt, zonder erom te bellen. Ontbreekt er een certificaat, dan staat dat erbij. Het houdt de planning en het dossier niet tegen. |
| `site.core.terms.title` | Kennismaken en de vaste afspraak |
| `site.core.terms.body` | In de praktijk spreek je eerst af en komt de klus daarna. Zo werkt Kordis ook. De zzp'er biedt zijn eigen prijs en voorwaarden aan, per rol: per uur of per dag, toeslagen, reisuren, kilometers, verblijf. Jullie leggen het een keer vast en tekenen het. Daarna staat het bij elke klus klaar. Kordis stelt nooit een prijs voor. |
| `site.core.project.title` | Project en rollen |
| `site.core.project.body` | Je maakt een project en zet erin welke rollen je nodig hebt en op welke dagen. Een rol heeft de naam die jullie gebruiken en de certificaten die jij ervoor vraagt. Een rol die je een keer hebt gemaakt, gebruik je opnieuw. |
| `site.core.inquiry.title` | De uitvraag |
| `site.core.inquiry.body` | Je stelt een vraag per project aan je netwerk: zzp'ers, crew-leveranciers en wie zelf mensen meebrengt. Ieder zegt per shift ja of nee, en hoelang zijn ja geldt. Zo zie je in een oogopslag wie er kan, en tot wanneer. |
| `site.core.hire.title` | Iemand inhuren |
| `site.core.hire.body` | Wie ja zei, zet je op zijn plek. Staat hij nog niet in Kordis, dan nodig je hem uit op zijn e-mailadres. Hij ziet eerst de klus, de dagen en de afspraken, en maakt pas een account als hij accepteert. Stelt hij andere afspraken voor, dan zie je precies wat er anders is. |
| `site.core.dossier.title` | De vragen en het dossier |
| `site.core.dossier.body` | De vragen over het werk beantwoord je een keer per rol: elf vragen over hoe er op deze klus gewerkt wordt. Per persoon bevestig je ze, en waar het voor hem anders is, zeg je dat erbij. Daarna twee vragen over hem als ondernemer. |
| `site.core.outcome.title` | De uitkomst |
| `site.core.outcome.body` | Het dossier heeft een van drie uitkomsten: Zelfstandig, Aandachtspunten of Twijfel. Er staat altijd bij welke gezichtspunten het zijn. Geen cijfer en geen percentage. Bij Twijfel laat Kordis zien welke wegen er zijn. Jij kiest, en je keuze komt met je naam in het dossier. |
| `site.core.signing.title` | Vastleggen en tekenen |
| `site.core.signing.body` | Je legt het dossier vast. Daarna is het niet meer te wijzigen, ook niet door ons. De zzp'er krijgt de opdrachtbevestiging en tekent via een link. Bij elke handtekening hoort een bewijsblad: wie, wanneer, en welk document. |
| `site.core.abroad.title` | Buitenland |
| `site.core.abroad.body` | Voor zes landen zegt Kordis per klus wat er geregeld moet zijn, door wie en voor wanneer, met de bron erbij. Waar de regels te veel van de situatie afhangen, zeggen we dat eerlijk: dan staat er dat je het zelf nagaat, en bij welke instantie. |
| `site.core.chain.title` | Ketens |
| `site.core.chain.body` | Brengt een zzp'er zijn eigen mensen mee, of levert een crew-leverancier ze, dan is hij hun opdrachtgever. Elke schakel heeft zijn eigen afspraken en zijn eigen dossier. Jij ziet wie er via hem op je project staan, in welke rol, en of er een vereist certificaat ontbreekt. Wat hij hen betaalt, hun dossier en hun paspoort zie je niet. |
| `site.core.documents.title` | Documenten laten tekenen |
| `site.core.documents.body` | Een instructie of een huisregel die iedereen op het project moet tekenen: je voegt hem een keer toe. Wie later bij het project komt, krijgt hem ook. Je ziet wie al heeft getekend. |
| `site.core.bundle.title` | De bundel |
| `site.core.bundle.body` | Alles van een dossier in een pdf: de afspraken, de antwoorden, de uitkomst, de handtekeningen en de documenten. In de volgorde waarin er bij een controle naar gevraagd wordt. Ook als je Kordis hebt opgezegd, kun je de bundel nog maken. |

De vensters bij de onderdelen. Namen, dagen en tijden zijn gegevens, geen sleutels.

| Sleutel | Tekst |
|---|---|
| `site.core.win.dossiers` | Dossiers |
| `site.core.win.questions` | {count} van {total} vragen |
| `site.core.win.hire.title` | Uitnodiging van {org} |
| `site.core.win.hire.role` | Rol |
| `site.core.win.hire.days` | Dagen |
| `site.core.win.hire.terms` | Afspraak |
| `site.core.win.hire.accept` | Accepteren |
| `site.core.win.hire.propose` | Andere afspraken voorstellen |
| `site.core.win.proof` | Bewijsblad |
| `site.core.win.proof.who` | Wie |
| `site.core.win.proof.when` | Wanneer |
| `site.core.win.proof.what` | Document |
| `site.core.win.chain.missing` | Vereist certificaat ontbreekt |
| `site.core.win.chain.none` | Geen vereist certificaat ontbreekt |
| `site.core.win.docs.count` | {signed} van {total} getekend |
| `site.core.win.docs.signed` | Getekend |
| `site.core.win.docs.waiting` | Wacht |
| `site.core.locked.title` | Vastgelegd is vastgelegd |
| `site.core.locked.body` | Wat er gebeurt, komt erbij met de dag en de tijd. Wat vastgelegd is, verandert niet meer, ook niet door ons. |
| `site.core.locked.label` | Wat er met het dossier van Sven de Vries gebeurde, van vastleggen tot tekenen |
| `site.core.locked.locked` | Dossier vastgelegd |
| `site.core.locked.sent` | Opdrachtbevestiging naar {name} |
| `site.core.locked.signed` | Getekend door {name} |
| `site.core.locked.proof` | Bewijsblad bij de handtekening |
| `site.core.locked.end` | Niet meer te wijzigen |
| `site.core.bundle.label` | De bundel van een dossier: vijf delen in een pdf |
| `site.core.bundle.file` | Dossier van {name} |
| `site.core.bundle.pdf` | Dossier van {name}.pdf |
| `site.core.bundle.part.terms` | De afspraken |
| `site.core.bundle.part.answers` | De antwoorden |
| `site.core.bundle.part.outcome` | De uitkomst |
| `site.core.bundle.part.signatures` | De handtekeningen |
| `site.core.bundle.part.documents` | De documenten |

De grens en de afsluiting zijn `site.features.limit.*` en `site.end.*`. De band Jij beoordeelt. Kordis legt vast. is `site.home.vow.*`, dezelfde als op Home.

---

## 5. Planning (A4)

| Sleutel | Tekst |
|---|---|
| `site.planning.title` | Weet per shift wie er komt |
| `site.planning.lead` | Je zet een project in dagen en shifts, vraagt je netwerk wie kan en plant in wie ja zei. Eigen mensen en crew staan in dezelfde planning. Planning hoort bij de kern. |
| `site.planning.hero.label` | Inplannen van Festival Zuid: de plekken vullen zich, eerst voorlopig en dan vast |
| `site.planning.facts.title` | De mensen zijn er wel. Het overzicht niet. |
| `site.planning.facts.1.title` | Je vraagt het tien keer |
| `site.planning.facts.1.body` | Een appje aan de groep, een mail, nog een appje. Wat iemand antwoordde, houd je bij op een briefje of in een lijst naast je mail. |
| `site.planning.facts.1.source` | Uit de praktijk van de sector. |
| `site.planning.facts.2.title` | Twee klussen op een dag |
| `site.planning.facts.2.body` | Iemand zegt ja in de groepsapp, maar zet het niet in zijn agenda. Een week later zegt hij ook ja tegen een ander bedrijf. |
| `site.planning.facts.2.source` | Uit de praktijk van de sector. |
| `site.planning.facts.3.title` | Iemand is ziek, en je belt de lijst af |
| `site.planning.facts.3.body` | Om zes uur een appje: ik ben ziek. Je begint bovenaan je lijst en belt tot er iemand opneemt. |
| `site.planning.facts.3.source` | Uit de praktijk van de sector. |
| `site.planning.ask.title` | Een vraag, en de antwoorden per shift |
| `site.planning.ask.body` | Je stuurt een vraag voor het hele project naar je netwerk. Ieder zegt per shift ja of nee, op een plek. Je ziet wie al antwoordde en wie nog niet, zonder een lijst naast je mail. |
| `site.planning.ask.label` | Uitvragen van Festival Zuid: de antwoorden komen per shift binnen |
| `site.planning.toc` | Op deze pagina |
| `site.planning.chapter.setup.title` | Het project opzetten |
| `site.planning.chapter.setup.lead` | Een keer de dagen en de shifts, en volgend jaar weer. |
| `site.planning.chapter.people.title` | Mensen inplannen |
| `site.planning.chapter.people.lead` | Je netwerk zegt per shift ja of nee. Jij zet ze op hun plek. |
| `site.planning.chapter.during.title` | Tijdens de klus |
| `site.planning.chapter.during.lead` | Verandert er iets, dan zie je het op een plek. |
| `site.planning.chapter.after.title` | Na afloop |
| `site.planning.chapter.after.lead` | Samen terugkijken op het werk. |
| `site.planning.vow.title` | Jij kiest wie er komt. |
| `site.planning.vow.body` | Kordis wijst niemand toe en stelt geen prijs voor. Wie ja zegt, beslist zelf over zijn tijd. Het project, de rollen, je netwerk en de dossiers blijven dezelfde: wie je inplant, heeft zijn dossier al. |

De grens en de afsluiting zijn `site.features.limit.*` en `site.end.*`, zoals op Mensen en dossiers.

Elke functie heeft een eigen anker (`site/planningAnchors.ts`), in deze volgorde: `dagen`, `hergebruik`, `team`, `personeel`, `crew`, `ziek`, `planbord`, `chat`, `agenda`, `beoordelen`. De namen van de functies zijn die van `site/modules.ts`. De ankers `ziek` en `beoordelen` blijven, ook nu de functies Vervanging en Samen terugkijken heten: een anker op de site verandert niet meer (ARCHITECTUUR 3.90).

| Sleutel | Tekst |
|---|---|
| `site.planning.part.shifts.title` | Projectdagen en shifts |
| `site.planning.part.shifts.body` | Een project bestaat uit dagen, en een dag uit shifts met een begin en een eind. Opbouw, show en afbouw staan los van elkaar, elk met de rollen en het aantal mensen dat erbij hoort. |
| `site.planning.part.reuse.title` | Een project hergebruiken |
| `site.planning.part.reuse.body` | Het evenement van vorig jaar is het begin van dat van dit jaar: dezelfde rollen en dezelfde dagen, op een nieuwe datum. |
| `site.planning.part.team.title` | Uitvragen en inplannen |
| `site.planning.part.team.body` | Je stelt een vraag per project aan je netwerk. Ieder zegt per shift ja of nee, en hoelang zijn ja geldt. Wie ja zei, zet je op zijn plek, eerst voorlopig en dan vast. Bij elke naam zie je of er een certificaat ontbreekt. |
| `site.planning.part.staff.title` | Eigen personeel |
| `site.planning.part.staff.body` | Je eigen medewerkers staan in dezelfde planning. Je zet ze direct in, zonder uitvraag en zonder dossier, want ze zijn in dienst. |
| `site.planning.part.crew.title` | Crew aanvragen |
| `site.planning.part.crew.body` | Je vraagt bij een crew-leverancier een aantal mensen met een rol. De leverancier stuurt de namen terug en jij kiest. Lever je zelf crew, dan komt de aanvraag bij jou binnen. |
| `site.planning.part.replacement.title` | Vervanging |
| `site.planning.part.replacement.body` | Meldt iemand zich af, dan gaat zijn plek open. Hij kan zelf een vervanger voordragen, of je vraagt de plek aan je netwerk en kiest uit wie ja zei. Probeer het: er wordt niets verstuurd. |
| `site.planning.part.board.title` | Het planbord |
| `site.planning.part.board.body` | Per week wie op welk project staat. Je ziet waar nog iemand ontbreekt en waar iemand twee keer is ingepland. |
| `site.planning.part.chat.title` | Praten met het team |
| `site.planning.part.chat.body` | Een chat per project, voor iedereen die erop staat. De tijden en de plek staan ernaast. |
| `site.planning.part.calendar.title` | De eigen agenda |
| `site.planning.part.calendar.body` | Een zzp'er koppelt zijn eigen agenda met een agenda-adres. Wat daar bezet is, telt als niet beschikbaar. Jij ziet dat hij niet kan, niet waarom. Zijn klussen staan op hun beurt in zijn agenda. |
| `site.planning.part.review.title` | Samen terugkijken |
| `site.planning.part.review.body` | Na afloop zegt elke kant iets over het werk. De zzp'er kiest zelf of een terugblik op zijn paspoort staat. |

De vensters bij de functies. Alles is een voorbeeld in het project Festival Zuid, zonder bedragen.

| Sleutel | Tekst |
|---|---|
| `site.planning.win.reuse.title` | Project hergebruiken |
| `site.planning.win.reuse.from` | Festival Zuid van vorig jaar |
| `site.planning.win.reuse.roles` | Rollen |
| `site.planning.win.reuse.days` | Dagen en shifts |
| `site.planning.win.reuse.count` | 3 dagen, 3 shifts, 10 plekken |
| `site.planning.win.reuse.date` | Nieuwe datum |
| `site.planning.win.reuse.make` | Project maken |
| `site.planning.win.staff.title` | Eigen personeel |
| `site.planning.win.staff.tag` | In dienst |
| `site.planning.win.staff.planned` | Ingepland op {days} |
| `site.planning.win.crew.title` | Aanvraag bij {supplier} |
| `site.planning.win.crew.ask` | {count} × {role} · {day} |
| `site.planning.win.crew.names` | De namen van {supplier} |
| `site.planning.win.crew.pick` | Kiezen |
| `site.planning.win.crew.picked` | Gekozen |
| `site.planning.win.board.title` | Planbord |
| `site.planning.win.chat.title` | Chat |
| `site.planning.win.chat.info` | Opbouw za 16 jan · 08:00 · Poort B |
| `site.planning.win.chat.m1` | Morgen om 08:00 bij poort B. Parkeren kan op P3. |
| `site.planning.win.chat.m2` | Top, ik neem de sleutel van de opslag mee 👍 |
| `site.planning.win.chat.m3` | Ik ben er om 07:45 🙌 |
| `site.planning.win.cal.title` | Agenda van {name} |
| `site.planning.win.cal.busy` | Bezet |
| `site.planning.win.cal.note` | Wat er in zijn eigen agenda staat, zie je niet. Alleen dat hij niet kan. |
| `site.planning.win.review.title` | Terugblik op Festival Zuid |
| `site.planning.win.review.company` | Strak opgebouwd en op tijd klaar. Graag weer. |
| `site.planning.win.review.worker` | Goede briefing en duidelijke tijden. |
| `site.planning.win.review.passport` | Op zijn paspoort: dat kiest {name} zelf |

---

## 6. Prijzen (A8)

| Sleutel | Tekst |
|---|---|
| `site.pricing.title` | Wat Kordis kost |
| `site.pricing.lead` | Vanaf {price} per maand voor wie inhuurt, naar hoeveel mensen er op een klus staan. Gratis voor zzp'ers. Geen kosten per dossier, per project of per collega. |
| `site.pricing.vat` | zonder btw |
| `site.pricing.picker.label` | Mensen op een shift in een drukke maand |
| `site.pricing.picker.help` | Zzp'ers, crew via een leverancier en je eigen personeel. Wie plant, telt niet mee. |
| `site.pricing.picker.fits` | Daarbij past {tier}. |
| `site.pricing.tier.small.title` | Klein |
| `site.pricing.tier.medium.title` | Midden |
| `site.pricing.tier.large.title` | Groot |
| `site.pricing.tier.upTo` | Tot {count} mensen in een maand |
| `site.pricing.tier.over` | Meer dan {count} mensen in een maand |
| `site.pricing.tier.price` | {price} per maand |
| `site.pricing.tier.priceYear` | {price} per jaar |
| `site.pricing.tier.year` | of {price} per jaar |
| `site.pricing.tier.month` | of {price} per maand |
| `site.pricing.included` | In elke trede zit |
| `site.pricing.contains` | Wat erin zit |
| `site.pricing.company.list` | Projecten en rollen. De planning in dagen en shifts met je team. Het planbord en je eigen personeel. Dossiers zonder limiet. Het paspoort van wie het met je deelt. Vaste afspraken. Uitvragen. Ondertekenen zonder kosten per document. Buitenland. Collega's die meewerken, zoveel als je wilt. |
| `site.pricing.worker.title` | Zzp'er |
| `site.pricing.worker.for` | Voor wie als zzp'er werkt, of als crewlid via een leverancier |
| `site.pricing.worker.price` | Gratis |
| `site.pricing.worker.list` | Je werk-paspoort. Je eigen voorwaarden. Klussen en uitvragen. Ondertekenen. Je eigen dossier bij elke klus. Werk je als crewlid via een leverancier, dan betaal je ook niets. |
| `site.pricing.crew.title` | Zzp'er met eigen mensen |
| `site.pricing.crew.for` | Voor wie zelf mensen inhuurt of crew levert |
| `site.pricing.crew.price` | Dezelfde treden |
| `site.pricing.crew.then` | naar je eigen mensen op een shift |
| `site.pricing.crew.list` | Alles van de zzp'er en alles van het bedrijf, in hetzelfde account. Mensen inhuren voor je eigen klussen. Crew leveren aan bedrijven, met je eigen mensen. |
| `site.pricing.period.label` | Betaal per maand of per jaar |
| `site.pricing.period.month` | Per maand |
| `site.pricing.period.year` | Per jaar |
| `site.pricing.period.discount` | {percent}% korting |
| `site.pricing.pilot.title` | Tijdens de pilot |
| `site.pricing.pilot.body` | Tot oktober 2027 werken we met uitgenodigde bedrijven. In die tijd kost Kordis niets. Daarna geldt de trede die bij je past, en beslis je zelf of je doorgaat. Er gaat niets vanzelf over in een abonnement. |
| `site.pricing.faq.title` | Vragen over de prijs |
| `site.pricing.modules.title` | Modules |
| `site.pricing.modules.line` | De kern is Mensen en dossiers, met Planning. Daarop zet je modules aan, elk voor {price} per maand. Je betaalt alleen wat je aanzet. |
| `site.pricing.modules.price` | {price} per maand |

De vragen over de prijs, in deze volgorde. `{price}` is de laagste trede uit de tabel `core_tiers` (ARCHITECTUUR 3.155).

| Sleutel | Tekst |
|---|---|
| `site.pricing.faq.1.question` | Betaal ik per dossier of per zzp'er? |
| `site.pricing.faq.1.answer` | Nee. Je betaalt een bedrag per maand, naar hoeveel mensen er op een shift staan. Hoeveel dossiers je maakt, maakt niet uit. |
| `site.pricing.faq.7.question` | Wie telt mee in mijn trede? |
| `site.pricing.faq.7.answer` | Iedereen die in die maand op een shift staat: zzp'ers, crew via een leverancier en je eigen personeel. Wie je alleen uitvraagt, telt niet mee. Collega's die plannen ook niet. |
| `site.pricing.faq.8.question` | Wat als ik in een maand boven mijn trede kom? |
| `site.pricing.faq.8.answer` | Dan betaal je die maand de trede die past. Heb je een jaar gekozen, dan betaal je voor die maand alleen het verschil. |
| `site.pricing.faq.2.question` | Hoeveel collega's kunnen meewerken? |
| `site.pricing.faq.2.answer` | Zoveel als je wilt. Er is geen grens en geen prijs per collega. |
| `site.pricing.faq.3.question` | Kan ik maandelijks opzeggen? |
| `site.pricing.faq.3.answer` | Ja. Kies je voor een jaar, dan loopt het tot het einde van dat jaar. |
| `site.pricing.faq.4.question` | Wat gebeurt er met mijn dossiers als ik opzeg? |
| `site.pricing.faq.4.answer` | Ze blijven gratis te lezen en te exporteren. Je kunt alleen niets nieuws meer maken. |
| `site.pricing.faq.5.question` | Betaalt een zzp'er echt nooit? |
| `site.pricing.faq.5.answer` | Nee. Ook niet voor ondertekenen. |
| `site.pricing.faq.6.question` | Rekenen jullie iets per klus of per uur? |
| `site.pricing.faq.6.answer` | Nee, en dat komt er niet. |

---

## 7. Veelgestelde vragen (A9)

| Sleutel | Tekst |
|---|---|
| `site.faq.title` | Veelgestelde vragen |
| `site.faq.lead` | De eerlijke antwoorden, ook als het antwoord nee is. |
| `site.faq.missing` | Staat je vraag er niet bij? |
| `site.faq.missing.link` | Stel hem via Contact. |
| `site.faq.groups` | De groepen |
| `site.faq.count` | {count} vragen |
| `site.faq.count.one` | 1 vraag |
| `site.faq.search.label` | Zoek een vraag |
| `site.faq.search.placeholder` | Zoek bijvoorbeeld op agenda |
| `site.faq.search.clear` | Wis de zoekterm |
| `site.faq.search.found` | {count} vragen gevonden |
| `site.faq.search.found.one` | 1 vraag gevonden |
| `site.faq.search.none` | Geen vraag gevonden met {query}. |
| `site.faq.search.try` | Probeer |
| `site.faq.search.words` | uitvraag, afmelden, agenda, certificaat, rechtsvermoeden |
| `site.faq.group.about` | Wat Kordis wel en niet is |
| `site.faq.group.dossier` | Het dossier |
| `site.faq.group.workers` | Werken met zzp'ers |
| `site.faq.group.planning` | Plannen |
| `site.faq.group.data` | Gegevens |
| `site.faq.group.join` | Meedoen |

### Wat Kordis wel en niet is

| Sleutel | Tekst |
|---|---|
| `site.faq.about.1.question` | Geeft Kordis mij zekerheid? |
| `site.faq.about.1.answer` | Nee. Kordis geeft je een dossier, geen zekerheid. Of iemand als zelfstandige werkt, hangt af van hoe er in de praktijk gewerkt wordt, en dat beoordeelt uiteindelijk de Belastingdienst of een rechter. Wat je met Kordis hebt, is een compleet en getekend overzicht van wat jullie hebben afgesproken en hoe jij tot je oordeel bent gekomen. |
| `site.faq.about.2.question` | Kijkt de Belastingdienst mee of geeft hij akkoord? |
| `site.faq.about.2.answer` | Nee. Kordis is niet van de Belastingdienst en werkt er niet mee samen. Niemand buiten jullie twee ziet het dossier, tenzij jij het laat zien. |
| `site.faq.about.3.question` | Wie beoordeelt er dan? |
| `site.faq.about.3.answer` | Jij. Je beantwoordt de vragen, je ziet de uitkomst en je legt het dossier vast onder je eigen naam. Kordis telt welke kant de antwoorden op wijzen en zegt dat erbij. |
| `site.faq.about.4.question` | Is Kordis een bemiddelaar of een uitzendbureau? |
| `site.faq.about.4.answer` | Nee. Kordis brengt geen mensen aan, wijst niemand toe en zit niet tussen de betaling. Je huurt zelf in, bij mensen die je zelf kent. |
| `site.faq.about.5.question` | Is het alleen een vragenlijst? |
| `site.faq.about.5.answer` | Nee. Naast het dossier zitten erin: het werk-paspoort van de zzp'er, vaste afspraken die je een keer tekent, de uitvraag naar je netwerk, ondertekenen, de regels voor zes landen en ketens. |

### Het dossier

| Sleutel | Tekst |
|---|---|
| `site.faq.dossier.1.question` | Wat betekenen Zelfstandig, Aandachtspunten en Twijfel? |
| `site.faq.dossier.1.answer` | Het zijn de drie uitkomsten van een dossier. Zelfstandig: de antwoorden wijzen op werken als zelfstandige. Aandachtspunten: een of meer gezichtspunten wijzen een andere kant op. Twijfel: meer gezichtspunten wijzen op werken in dienst. Er staat altijd bij welke het zijn. De grenzen tussen de drie zijn een keuze van Kordis en geen wettelijke grens. |
| `site.faq.dossier.2.question` | Wat als de uitkomst Twijfel is? |
| `site.faq.dossier.2.answer` | Dan laat Kordis zien welke wegen er zijn: de werkwijze aanpassen, een andere vorm kiezen, afzien van de klus, of doorgaan met een motivering. Jij kiest. Je besluit staat met je naam en de datum in het dossier. |
| `site.faq.dossier.3.question` | Waar komen de vragen vandaan? |
| `site.faq.dossier.3.answer` | De vragen volgen de gezichtspunten die de Hoge Raad noemt voor de vraag of iemand als zelfstandige of in dienst werkt. Bij elke vraag staat de bron. |
| `site.faq.dossier.4.question` | Wat is het rechtsvermoeden? |
| `site.faq.dossier.4.answer` | Een regel die aan de prijs per uur hangt. Ligt die prijs op of onder een wettelijke grens, dan mag de zzp'er ervan uitgaan dat hij in dienst is, en moet de opdrachtgever laten zien dat het anders is. Kordis meldt het bij de prijs als de grens geldt, zonder er een oordeel aan te hangen. |
| `site.faq.dossier.5.question` | Moet ik voor elke persoon alle vragen opnieuw beantwoorden? |
| `site.faq.dossier.5.answer` | Nee. De elf vragen over het werk beantwoord je een keer per rol. Per persoon bevestig je ze, en beantwoord je twee vragen over hem als ondernemer. |

### Werken met zzp'ers

| Sleutel | Tekst |
|---|---|
| `site.faq.workers.1.question` | Moet een zzp'er een account hebben voordat ik hem uitnodig? |
| `site.faq.workers.1.answer` | Nee. Je nodigt hem uit op zijn e-mailadres, of je vraagt hem in een uitvraag. Hij ziet eerst de klus en maakt pas een account als hij ja zegt. |
| `site.faq.workers.2.question` | Wie bepaalt de prijs? |
| `site.faq.workers.2.answer` | Jullie tweeën. Kordis stelt nooit een prijs of een voorwaarde voor. |
| `site.faq.workers.3.question` | Wat is een vaste afspraak? |
| `site.faq.workers.3.answer` | Een prijs en voorwaarden die jullie een keer afspreken en tekenen, voor de rollen waarvoor ze gelden. Stelt de zzp'er ze voor, dan kies jij Akkoord en tekenen. Daarna staan ze bij elke klus in die rollen klaar. Vraagt een klus iets anders, dan leg je dat voor die klus apart vast. |
| `site.faq.workers.5.question` | Werkt het ook in het buitenland? |
| `site.faq.workers.5.answer` | Ja, voor zes landen. Per klus zie je wat er geregeld moet zijn en voor wanneer. Waar je het zelf moet nagaan, staat dat er. |

### Plannen

Sinds 30-12 (O.22, OMBOUWPLAN B.18). De vragen over de beschermtermijn, over werken voor twee leveranciers en over het crewlid met een eigen account komen pas als die gebouwd zijn (ARCHITECTUUR 3.148). Google en Outlook pas met P.17b.

| Sleutel | Tekst |
|---|---|
| `site.faq.planning.1.question` | Wat is een uitvraag? |
| `site.faq.planning.1.answer` | Een vraag aan je netwerk voor de open plekken van een project, een uitvraag per project. Wie je vraagt, zegt per shift ja of nee. Jij kiest wie je inplant. |
| `site.faq.planning.2.question` | Hoe lang geldt een ja? |
| `site.faq.planning.2.answer` | Zo lang als de zzp'er zelf instelt bij zijn voorwaarden. Zo lang houdt hij de shift voor je vast, en jij ziet hoe lang je nog hebt om te bevestigen. |
| `site.faq.planning.3.question` | Wat als iemand zich afmeldt? |
| `site.faq.planning.3.answer` | Ook na het bevestigen kan een zzp'er zich afmelden. Hij kan zelf iemand voordragen, of jij kiest een vervanger. Je krijgt er een melding van. |
| `site.faq.planning.4.question` | Wat is crew leveren? |
| `site.faq.planning.4.answer` | Een zzp'er met eigen mensen zet Crew leveren aan. Jij vraagt hem om een aantal mensen per shift, hij stuurt de namen, en jij kiest wie er komt. Voor zijn eigen mensen maakt hij zelf het dossier. |
| `site.faq.planning.5.question` | Houdt een ontbrekend certificaat de planning tegen? |
| `site.faq.planning.5.answer` | Nee. Je kunt iemand inplannen en het dossier maken terwijl een certificaat nog ontbreekt. Je ziet wel wat er ontbreekt. |
| `site.faq.planning.6.question` | Hoe koppel ik mijn agenda? |
| `site.faq.planning.6.answer` | Met een agenda-adres. Zet het adres van je eigen agenda in Kordis, dan telt wat daar bezet is als niet beschikbaar. Andersom zet je je klussen met het adres van Kordis in je eigen agenda. |
| `site.faq.planning.7.question` | Ziet mijn opdrachtgever wat er in mijn agenda staat? |
| `site.faq.planning.7.answer` | Nee. Hij ziet alleen of je kunt of bezet bent, niet waarom. |

### Gegevens

| Sleutel | Tekst |
|---|---|
| `site.faq.data.1.question` | Wie kan mijn gegevens zien? |
| `site.faq.data.1.answer` | Alleen wie ermee te maken heeft. Een opdrachtgever ziet zijn eigen projecten en dossiers. Een zzp'er ziet zijn eigen klussen. Een projectleider ziet alleen zijn eigen projecten. |
| `site.faq.data.2.question` | Wie ziet het paspoort van een zzp'er? |
| `site.faq.data.2.answer` | Alleen een opdrachtgever met wie hij het deelt, of bij wie hij een klus heeft geaccepteerd. Na de klus stopt dat, tenzij hij het blijft delen. |
| `site.faq.data.3.question` | Kunnen jullie zelf in mijn dossiers kijken? |
| `site.faq.data.3.answer` | Nee. Meekijken kan alleen als jij daar toestemming voor geeft, bijvoorbeeld bij een vraag. Het geldt voor een korte tijd, jij trekt het in wanneer je wilt, en je ziet achteraf wat er is bekeken. |
| `site.faq.data.4.question` | Wat gebeurt er met mijn dossiers als ik opzeg? |
| `site.faq.data.4.answer` | Ze blijven gratis te lezen en te exporteren. |

### Meedoen

| Sleutel | Tekst |
|---|---|
| `site.faq.join.1.question` | Kan ik Kordis nu gebruiken? |
| `site.faq.join.1.answer` | Tot oktober 2027 alleen op uitnodiging. Meld je aan, dan nemen we contact op. |
| `site.faq.join.2.question` | Wat houdt de pilot in? |
| `site.faq.join.2.answer` | Een klein aantal bedrijven gebruikt Kordis voor hun echte klussen en vertelt ons wat werkt en wat niet. Het kost in die tijd niets. |
| `site.faq.join.3.question` | Wat kost het daarna? |
| `site.faq.join.3.answer` | Vanaf {price} per maand voor wie inhuurt, naar hoeveel mensen er op een shift staan. Voor zzp'ers blijft het gratis. |
| `site.faq.join.1.answer.open` | Ja. Maak een account, als bedrijf of als zzp'er. |
| `site.faq.join.3.question.open` | Wat kost het? |

Na de pilot valt vraag 2 weg, krijgt vraag 1 het antwoord met `open` en heet vraag 3 Wat kost het? `{price}` is de laagste trede uit `site/pricing.ts`, dezelfde als op Prijzen. Het bedrag van het rechtsvermoeden staat er niet tot het officieel is (A09 8, ARCHITECTUUR 3.25).

---

## 8. Contact (A10)

| Sleutel | Tekst |
|---|---|
| `site.contact.title` | Contact |
| `site.contact.lead` | Een vraag over Kordis? Stuur ons een bericht, dan reageren we binnen {term}. |
| `site.contact.term` | vijf werkdagen |
| `site.contact.form` | Een vraag stellen |
| `site.contact.name` | Naam |
| `site.contact.email` | E-mailadres |
| `site.contact.email.hint` | Hier sturen we het antwoord naartoe. |
| `site.contact.company` | Bedrijfsnaam |
| `site.contact.message` | Je vraag |
| `site.contact.submit` | Verstuur |
| `site.contact.sending` | Bezig met versturen |
| `site.contact.privacy` | We gebruiken je gegevens alleen om te reageren. |
| `site.contact.privacy.link` | Lees de privacyverklaring. |
| `site.contact.sent.title` | Je bericht is binnen |
| `site.contact.sent.body` | Je krijgt een bevestiging per mail. We reageren binnen {term}. |
| `site.contact.failed` | Het versturen is niet gelukt. Wat je hebt ingevuld staat er nog. Probeer het nog een keer. |
| `site.contact.error.name` | Vul je naam in. |
| `site.contact.error.email` | Vul een e-mailadres in waarop we je kunnen bereiken. |
| `site.contact.error.message` | Schrijf je vraag. |
| `site.contact.error.messageLength` | Je bericht is te lang. Houd het onder de 4000 tekens. |
| `site.contact.rateLimited` | Je hebt het al vaak geprobeerd. Probeer het over {minutes} minuten nog een keer. |
| `site.contact.ways.title` | Waar je ons voor kunt vragen |
| `site.contact.ways.pilot.title` | Meedoen aan de pilot? |
| `site.contact.ways.pilot.body` | Daar is een eigen aanmelding voor, met een paar vragen over hoe je nu werkt. |
| `site.contact.ways.pilot.link` | Meld je aan voor de pilot |
| `site.contact.ways.look.title` | Eerst rondkijken? |
| `site.contact.ways.look.body` | Zie per module wat Kordis doet en wat er nog komt. |
| `site.contact.ways.look.link` | Bekijk de functies |
| `site.contact.start.title` | Begin met een vraag die anderen ook stellen |
| `site.contact.start.hint` | Klik er een aan, dan staat hij in je bericht. Pas hem aan zoals je wilt. |
| `site.contact.start.1.label` | Past Kordis bij hoe wij plannen? |
| `site.contact.start.1.text` | We plannen nu met lijsten en appjes. Past Kordis bij hoe wij werken? |
| `site.contact.start.2.label` | Inhuur via een crew-leverancier |
| `site.contact.start.2.text` | We huren mensen in via een crew-leverancier. Hoe werkt dat in Kordis? |
| `site.contact.start.3.label` | Ik ben zzp'er |
| `site.contact.start.3.text` | Ik ben zzp'er en werk voor een paar bedrijven. Wat heb ik aan Kordis? |
| `site.contact.start.4.label` | Een vraag over het dossier |
| `site.contact.start.4.text` | Ik heb een vraag over het dossier: |
| `site.contact.next.title` | Wat er gebeurt als je verstuurt |
| `site.contact.next.1` | Je vraag komt bij ons binnen en blijft bewaard, ook als een mail niet aankomt. |
| `site.contact.next.2` | Je krijgt meteen een bevestiging per mail. |
| `site.contact.next.3` | Binnen {term} krijg je antwoord, op het adres dat je opgeeft. |
| `site.contact.faq.title` | Misschien staat je antwoord er al |
| `site.contact.faq.lead` | De vragen die we het vaakst krijgen, met een eerlijk antwoord. |
| `site.contact.faq.all` | Alle veelgestelde vragen |

Na de pilot valt de regel over de pilot weg.

De termijn van vijf werkdagen staat op een plek: `site.contact.term`. De andere zinnen gebruiken hem als `{term}`, ook de pagina van de pilot en de bevestigingsmails (ARCHITECTUUR 3.23).

## 8. Aanmelden voor de pilot (A10a)

| Sleutel | Tekst |
|---|---|
| `site.pilot.title` | Doe mee aan de pilot |
| `site.pilot.lead` | Tot oktober 2027 werken we met een klein aantal bedrijven. Laat weten wie je bent, dan reageren we binnen {term}. |
| `site.contact.term` | vijf werkdagen |
| `site.pilot.expect.title` | Wat je kunt verwachten |
| `site.pilot.expect.1` | We nemen contact met je op. |
| `site.pilot.expect.2` | We kijken samen of Kordis bij jullie manier van werken past. |
| `site.pilot.expect.3` | Een pilotbedrijf werkt tot oktober 2027 gratis met Kordis. |
| `site.pilot.name` | Naam |
| `site.pilot.email` | E-mailadres |
| `site.pilot.email.hint` | Hier sturen we het antwoord naartoe. |
| `site.pilot.company` | Bedrijfsnaam |
| `site.pilot.kind` | Ik ben |
| `site.pilot.kind.company` | een bedrijf dat inhuurt |
| `site.pilot.kind.worker` | een zzp'er |
| `site.pilot.kind.both` | allebei |
| `site.pilot.volume` | Hoeveel zzp'ers huur je ongeveer in per jaar? |
| `site.pilot.volume.1` | 1 tot 5 |
| `site.pilot.volume.2` | 6 tot 20 |
| `site.pilot.volume.3` | meer dan 20 |
| `site.pilot.message` | Bericht |
| `site.pilot.message.hint` | Hoe je nu werkt, en waar je het meeste aan zou hebben. |
| `site.pilot.submit` | Meld me aan |
| `site.pilot.sending` | Bezig met aanmelden |
| `site.pilot.privacy` | We gebruiken je gegevens alleen om te reageren. |
| `site.pilot.privacy.link` | Lees de privacyverklaring. |
| `site.pilot.sent.title` | Je aanmelding is binnen |
| `site.pilot.sent.body` | Je krijgt een bevestiging per mail. We reageren binnen {term}. |
| `site.pilot.failed` | Het aanmelden is niet gelukt. Wat je hebt ingevuld staat er nog. Probeer het nog een keer. |
| `site.pilot.error.name` | Vul je naam in. |
| `site.pilot.error.email` | Vul een e-mailadres in waarop we je kunnen bereiken. |
| `site.pilot.error.kind` | Kies wat bij je past. |
| `site.pilot.error.messageLength` | Je bericht is te lang. Houd het onder de 4000 tekens. |
| `site.pilot.rateLimited` | Je hebt het al vaak geprobeerd. Probeer het over {minutes} minuten nog een keer. |
| `site.pilot.form` | Aanmelden voor de pilot |
| `site.pilot.question` | Alleen een vraag? |
| `site.pilot.question.link` | Stuur ons een bericht. |
| `site.pilot.offer.title` | De pilot |
| `site.pilot.offer.price` | Gratis |
| `site.pilot.offer.until` | tot oktober 2027 |
| `site.pilot.offer.included` | Wat je gebruikt |
| `site.pilot.offer.who` | Voor wie |
| `site.pilot.offer.who.value` | Bedrijven die inhuren, en zzp'ers |
| `site.pilot.offer.places` | Plekken |
| `site.pilot.offer.places.value` | Een klein aantal bedrijven |
| `site.pilot.faq.title` | Vragen over de pilot |
| `site.pilot.faq.lead` | Wat mensen vragen voordat ze zich aanmelden. |
| `site.pilot.faq.all` | Alle veelgestelde vragen |

De termijn staat bij Contact, in `site.contact.term`. Deze zinnen gebruiken hem als `{term}`.

---

## 9. Voor bedrijven (A11)

| Sleutel | Tekst |
|---|---|
| `site.companies.title` | Weet op elk moment wie er komt. |
| `site.companies.lead` | Voor productie, AV, podiumbouw, tenten, verhuur en locaties. Een vraag naar je netwerk, de antwoorden op een plek, en per klus vastgelegd wat je afspreekt. |
| `site.companies.know.title` | Herken je dit? |
| `site.companies.know.lead` | Maandagochtend, en Festival Zuid moet rond. Een bericht in de groep, de antwoorden in een lijst, en een briefje met wie je nog moet bellen. |
| `site.companies.ba.label` | Bekijk de antwoorden |
| `site.companies.ba.now` | Zoals nu |
| `site.companies.ba.kordis` | Met Kordis |
| `site.companies.ba.sample` | Voorbeeld |
| `site.companies.ba.now.sr` | Zoals nu: de antwoorden staan in een groepsapp, een lijst in een spreadsheet en een notitie op de telefoon, en niemand weet wie zeker komt. |
| `site.companies.ba.kordis.sr` | Met Kordis: dezelfde antwoorden op een lijst, per persoon met zijn ja en hoe lang hij de klus vasthoudt. |
| `site.companies.ba.answers` | Antwoorden |
| `site.companies.ba.shift` | {role} · {day} · {places} plekken |
| `site.companies.ba.yes` | ja op {days} |
| `site.companies.ba.no` | nee op {days} |
| `site.companies.ba.via` | via {supplier} |
| `site.companies.ba.holds` | vast tot {until} |
| `site.companies.ba.busy` | Bezet vanaf {time} |
| `site.companies.ba.noShort` | nee |
| `site.companies.ba.count` | {yes} van {places} plekken hebben een ja |
| `site.companies.ba.sub` | {no} kan niet. {part} kan tot {time}. |
| `site.companies.ba.notice` | Op {day} krijg je een melding: {names} houden de klus tot {until} vast. |
| `site.companies.week.title` | Een week met Festival Zuid |
| `site.companies.week.lead` | Van maandagochtend tot vrijdagmiddag: wat jij doet, en wat Kordis voor je bijhoudt. |
| `site.companies.week.1.when` | Maandag 09:10 |
| `site.companies.week.1.title` | Je zet het project neer |
| `site.companies.week.1.body` | Twee rollen, drie dagen, tien plekken. Je ziet meteen hoeveel mensen je per shift nog nodig hebt. |
| `site.companies.week.2.when` | Maandag 09:25 |
| `site.companies.week.2.title` | Een vraag naar je netwerk |
| `site.companies.week.2.body` | Je kiest wie je vraagt: losse zzp'ers, en Ilse Verhoef met haar eigen ploeg. Iedereen krijgt dezelfde vraag, met de shifts erbij. |
| `site.companies.week.3.when` | Dinsdag 14:00 |
| `site.companies.week.3.title` | De antwoorden komen binnen |
| `site.companies.week.3.body` | Per shift ja of nee. Wie ja zegt, houdt de klus een paar dagen voor je vast. Ilse stuurt twee namen uit haar ploeg, en jij kiest. |
| `site.companies.week.4.when` | Woensdag 10:30 |
| `site.companies.week.4.title` | Je zet ze op hun plek |
| `site.companies.week.4.body` | Uit de ja's kies je wie er komt. Eerst voorlopig, en vast als je zeker bent. Je eigen personeel plan je er direct bij. |
| `site.companies.week.5.when` | Vrijdag 16:00 |
| `site.companies.week.5.title` | Rond, en vastgelegd |
| `site.companies.week.5.body` | Per persoon een dossier met de uitkomst. De zzp'ers tekenen via een link op hun telefoon. Twaalf mensen in een rol is een keer elf vragen, en per persoon twee. |
| `site.companies.week.notes` | Meldingen |
| `site.companies.week.note.yes` | {name} zei ja op {days} |
| `site.companies.week.note.crew` | {supplier} stuurde {count} namen |
| `site.companies.week.note.hold` | {name} houdt de klus vast tot {until} |
| `site.companies.week.note.signed` | {name} heeft getekend |
| `site.companies.access.title` | Wat je collega's zien |
| `site.companies.access.lead` | Ieder collega heeft een eigen account en een eigen toegang. Je kiest per persoon wat hij mag. |
| `site.companies.access.owner.title` | Eigenaar |
| `site.companies.access.owner.body` | Ziet en beheert alles, ook het abonnement en wie er toegang heeft. |
| `site.companies.access.planner.title` | Planner |
| `site.companies.access.planner.body` | Ziet alle projecten, vraagt uit, plant in en legt de dossiers vast. |
| `site.companies.access.lead.title` | Projectleider |
| `site.companies.access.lead.body` | Ziet alleen de projecten waar hij leider van is, en plant daar in. Dossiers vastleggen blijft bij de planner. |
| `site.companies.access.staff.title` | Medewerker |
| `site.companies.access.staff.body` | Je eigen personeel. Je zet hem direct op een shift, en hij ziet zijn shifts in zijn agenda. Klussen, prijzen en dossiers van anderen ziet hij niet. |
| `site.companies.proof.title` | Wat je hebt als iemand ernaar vraagt |
| `site.companies.proof.body` | De bundel: per persoon de afspraken, de antwoorden, de uitkomst en de handtekeningen, in een pdf. Het is een dossier en geen zekerheid. Het laat zien dat je het zorgvuldig hebt gedaan. |
| `site.companies.free.title` | Je zzp'ers betalen niets |
| `site.companies.free.body` | Ze hoeven ook geen account te hebben voor je ze uitnodigt. Ze zien eerst de klus. |

---

## 10. Voor zzp'ers (A12)

| Sleutel | Tekst |
|---|---|
| `site.workers.title` | Jij zegt wat je kunt, en wanneer. |
| `site.workers.lead` | Vraagt een opdrachtgever via Kordis of je kunt werken? Dan zeg je per shift of je kunt, met je eigen voorwaarden. Je opdrachtgever ziet alleen je antwoord en wat jij deelt. |
| `site.workers.free` | Gratis |
| `site.workers.pane.asks` | {org} vraagt of je kunt |
| `site.workers.pane.free` | Je bent vrij |
| `site.workers.pane.clash` | Botst met {project}, daar ben je tot {until} |
| `site.workers.pane.yes` | Ja |
| `site.workers.pane.no` | Nee |
| `site.workers.pane.times` | Andere tijden |
| `site.workers.pane.terms` | Met welke voorwaarden zeg je ja? |
| `site.workers.pane.setShown` | {org} ziet deze set bij je ja. |
| `site.workers.pane.hold` | Je houdt een ja {days} dagen vast. |
| `site.workers.pane.count` | {done} van {all} beantwoord |
| `site.workers.pane.send` | Antwoord versturen |
| `site.workers.pane.sent` | Verstuurd. {org} ziet je antwoord, niet je agenda. |
| `site.workers.pane.sr` | Voorbeeld: Podium Oost vraagt Sven of hij twee shifts op de Bouwbeurs Utrecht kan doen. Bij elke shift staan Ja, Nee en Andere tijden even groot naast elkaar. |
| `site.workers.seen.title` | Wat je opdrachtgever van je ziet |
| `site.workers.seen.lead` | Dat is de eerste vraag van elke zzp'er. Het antwoord: je antwoord, of je kunt, en wat jij deelt. Niet je agenda en niet je andere klussen. |
| `site.workers.seen.label` | Bekijk het als |
| `site.workers.seen.mine` | Wat jij ziet |
| `site.workers.seen.theirs` | Wat Podium Oost ziet |
| `site.workers.seen.sample` | Voorbeeld |
| `site.workers.seen.answer` | Je antwoord |
| `site.workers.seen.calendar` | Je agenda |
| `site.workers.seen.passport` | Je paspoort |
| `site.workers.seen.free` | vrij |
| `site.workers.seen.shared` | Gedeeld met {org} |
| `site.workers.seen.their.answer` | Antwoord van {name} |
| `site.workers.seen.their.calendar` | Beschikbaarheid van {name} |
| `site.workers.seen.their.passport` | Paspoort van {name} |
| `site.workers.seen.can` | kan |
| `site.workers.seen.busy` | bezet |
| `site.workers.seen.notShared` | Niet met jou gedeeld. Je ziet het tijdens een klus die {name} accepteerde. |
| `site.workers.seen.mine.sr` | Wat Sven ziet: zijn antwoord, zijn agenda met Festival Zuid op vrijdag en iets privé op zaterdag, en zijn paspoort met vijf certificaten, gedeeld met Dijkman Events. |
| `site.workers.seen.theirs.sr` | Wat Podium Oost ziet: zijn antwoord per shift, en per dag alleen kan of bezet. Zijn paspoort is niet met Podium Oost gedeeld. |
| `site.workers.answer.title` | Een vraag beantwoorden |
| `site.workers.answer.lead` | Podium Oost vraagt of je op de Bouwbeurs Utrecht kunt. Zo gaat je antwoord, van de vraag tot verstuurd. |
| `site.workers.answer.1.title` | Je ziet wat er gevraagd wordt |
| `site.workers.answer.1.body` | De shifts, de plek, de rol en een bericht. Kordis zegt erbij of je vrij bent of waarmee het botst. Alleen jij ziet dat. |
| `site.workers.answer.2.title` | Per shift ja, nee of andere tijden |
| `site.workers.answer.2.body` | Donderdag kan. Vrijdag ben je tot 19:00 op Festival Zuid, dus je stelt 20:00 tot 23:00 voor. Ja, nee en andere tijden staan even groot naast elkaar. |
| `site.workers.answer.3.title` | Met jouw voorwaarden |
| `site.workers.answer.3.body` | Je kiest een set uit je voorwaarden: je prijs, toeslagen en reiskosten. Wil je voor deze vraag iets anders, dan pas je de set hier aan, alleen voor deze vraag. Kordis stelt geen prijs voor. |
| `site.workers.answer.4.title` | Je ja geldt zo lang als jij zegt |
| `site.workers.answer.4.body` | Jij stelt in hoe lang je een ja vasthoudt, hier vijf dagen. Kiest Podium Oost je in die tijd niet, dan vervalt je ja vanzelf en is je dag weer vrij. |
| `site.workers.once.title` | Een keer afspreken, een keer tekenen |
| `site.workers.once.body` | Werk je vaker voor dezelfde opdrachtgever, dan leg je je voorwaarden een keer vast in een vaste afspraak, voor de rollen die jullie kiezen. Jullie tekenen allebei, ook op je telefoon. Daarna geldt hij bij elke klus, tot een van jullie hem beëindigt. |
| `site.workers.once.window` | Vaste afspraak |
| `site.workers.once.with` | Met |
| `site.workers.once.roles` | Voor |
| `site.workers.once.pay` | Betaling |
| `site.workers.once.signed` | Getekend |
| `site.workers.once.sr` | Voorbeeld: de vaste afspraak Podium en heftruck tussen Sven en Dijkman Events, voor Podiumbouwer en Heftruckchauffeur, door allebei getekend. |
| `site.workers.leave.title` | Afmelden kan altijd |
| `site.workers.leave.body` | Kun je toch niet, dan meld je je af. Je hoeft niet te zeggen waarom. Weet je iemand die je plek kan overnemen, dan geef je zijn naam en e-mailadres. Je opdrachtgever kiest of hij die persoon vraagt. |
| `site.workers.leave.window` | Afmelden voor {day} |
| `site.workers.leave.reason` | Je opdrachtgever krijgt een melding en de plek komt open. Je hoeft niet te zeggen waarom. |
| `site.workers.leave.propose` | Wil je iemand voordragen die je plek overneemt? |
| `site.workers.leave.can` | Iemand voordragen |
| `site.workers.leave.none` | Niemand |
| `site.workers.leave.name` | Naam |
| `site.workers.leave.email` | E-mailadres |
| `site.workers.leave.send` | Afmelden |
| `site.workers.leave.sr` | Voorbeeld: Sven meldt zich af voor een dag op Andre Rieu en draagt Jeroen Kok voor, met zijn naam en e-mailadres. |
| `site.workers.own.title` | Wat van jou is, blijft van jou |
| `site.workers.own.lead` | Je gegevens vul je een keer in. Jij beslist wie ze ziet. |
| `site.workers.own.calendar.title` | Je agenda telt mee |
| `site.workers.own.calendar.body` | Koppel je eigen agenda's met een iCal-adres en kies welke meetellen. Kordis leest alleen wanneer je bezet bent. Je shifts zet je met een adres in je eigen agenda. |
| `site.workers.own.passport.title` | Je paspoort deel je zelf |
| `site.workers.own.passport.body` | Certificaten, verzekeringen en je gegevens als ondernemer, een keer ingevuld. Jij kiest per opdrachtgever of je ze deelt. Bij alles wat gevraagd wordt, staat waarom. |
| `site.workers.own.terms.title` | Je voorwaarden in sets |
| `site.workers.own.terms.body` | Je prijs per uur of per dag, toeslagen, reisuren, kilometers en verblijf, in sets met een naam. Kordis stelt niets voor en rekent niets. |
| `site.workers.own.same.title` | Je ziet wat je opdrachtgever ziet |
| `site.workers.own.same.body` | Hetzelfde dossier, dezelfde uitkomst, dezelfde afspraken. Er staat niets over jou in wat jij niet kunt lezen. |
| `site.workers.via.title` | Werk je via een leverancier, of in dienst? |
| `site.workers.via.lead` | Dan krijg je een uitnodiging van wie je inzet. Met je eigen account koppel je je agenda en zie je je shifts. |
| `site.workers.via.two.title` | Een account, ook bij twee leveranciers |
| `site.workers.via.two.body` | Werk je voor twee leveranciers, dan doe je dat met hetzelfde account. De een ziet niet wat je voor de ander doet. |
| `site.workers.via.own.title` | Ook als zzp'er |
| `site.workers.via.own.body` | Ga je ook voor jezelf werken, dan doe je dat met hetzelfde account. Je klussen en je shifts staan dan in een agenda. |
| `site.workers.hire` | Huur je zelf mensen in, of lever je crew? |
| `site.workers.hire.link` | Lees Met een eigen ploeg. |
| `site.workers.end.title` | Nu alleen op uitnodiging |
| `site.workers.end.body` | Tijdens de pilot maak je een account via een uitnodiging van een opdrachtgever die meedoet. Wil je weten wanneer het open gaat, meld je dan aan. |
| `site.workers.end.open.title` | Maak je paspoort aan |
| `site.workers.end.open.body` | Een keer invullen, en bij elke opdrachtgever gebruiken. Het kost niets. |

Tijdens de pilot staan `site.workers.end.title` en `.body` onderaan, daarna de twee met `open` (ARCHITECTUUR 3.24).

---

## 11. Met een eigen ploeg (A13)

| Sleutel | Tekst |
|---|---|
| `site.crew.title` | Je levert je eigen mensen, en houdt zelf de regie. |
| `site.crew.lead` | Een bedrijf vraagt jou om mensen per shift. Jij stuurt namen uit je crew, het bedrijf kiest, en alles voor je mensen loopt via jou. In hetzelfde account waarmee je zelf werkt. |
| `site.crew.pane.asks` | {org} vraagt {count} mensen |
| `site.crew.pane.places` | {count} plekken |
| `site.crew.pane.wish` | Voorkeur |
| `site.crew.pane.sent` | Gestuurd |
| `site.crew.pane.chosen` | Gekozen |
| `site.crew.pane.free` | {count} vrij |
| `site.crew.pane.busy` | bezet: {names} |
| `site.crew.pane.ask` | Doorvragen |
| `site.crew.pane.asked` | Gevraagd |
| `site.crew.pane.answers` | {yes} ja, {no} nee |
| `site.crew.pane.send` | Namen sturen |
| `site.crew.pane.change` | {org} verschoof {day} naar {time} |
| `site.crew.pane.changeOk` | Akkoord |
| `site.crew.pane.sr` | Voorbeeld: Dijkman Events vraagt Verhoef Crew om tien mensen voor Festival Zuid, verdeeld over drie shifts, met op vrijdag graag Anna erbij. Ilse vraagt wie vrij is door, haar crew zegt ja of nee, en zij stuurt de namen van wie ja zei. Dijkman kiest. |
| `site.crew.request.title` | Een aanvraag van Dijkman |
| `site.crew.request.lead` | Dijkman Events vraagt tien mensen voor Festival Zuid. Zo gaat het, van de aanvraag tot een verschoven shift. |
| `site.crew.request.1.title` | De aanvraag komt binnen |
| `site.crew.request.1.body` | Per shift een rol en een aantal plekken, en soms een naam die Dijkman graag ziet. Hier: op vrijdag graag Anna erbij. |
| `site.crew.request.2.title` | Je vraagt je crew |
| `site.crew.request.2.body` | Per shift zie je wie vrij is en wie die dag al ergens staat, uit hun eigen agenda. Wie vrij is, vraag je door. Dijkman ziet nog niets. |
| `site.crew.request.3.title` | Je crew zegt ja of nee |
| `site.crew.request.3.body` | Ieder antwoordt zelf, per shift, in zijn eigen account. Jij ziet wie ja zei en wie nee. |
| `site.crew.request.4.title` | Je stuurt de namen |
| `site.crew.request.4.body` | Wie ja zei, stuur je naar Dijkman. Pas dan ziet Dijkman de namen, en alleen die. |
| `site.crew.request.5.title` | Dijkman kiest uit je namen |
| `site.crew.request.5.body` | Wie Dijkman kiest, staat in jouw planning en in zijn eigen agenda. |
| `site.crew.request.6.title` | Een wijziging komt eerst bij jou |
| `site.crew.request.6.body` | Verschuift Dijkman een shift, dan hoor jij het en zeg jij of het kan. Jij bent het aanspreekpunt voor je mensen, en zij zien de nieuwe tijd in hun agenda. |
| `site.crew.seen.title` | Wat Dijkman ziet, en wat je mensen zien |
| `site.crew.seen.lead` | Jij staat ertussen. Dijkman ziet wie je stuurt, je mensen zien hun klus. Wat jij met Dijkman afspreekt, blijft tussen jullie. |
| `site.crew.seen.label` | Bekijk het als |
| `site.crew.seen.company` | Wat Dijkman ziet |
| `site.crew.seen.member` | Wat Tom ziet |
| `site.crew.seen.sample` | Voorbeeld |
| `site.crew.seen.names` | Namen van Verhoef Crew |
| `site.crew.seen.notSent` | Wie nee zei of wie je niet stuurde, ziet Dijkman niet. |
| `site.crew.seen.shift` | Je shift |
| `site.crew.seen.via` | Via {org} |
| `site.crew.seen.hidden` | Wat Ilse met Dijkman afsprak, zie je niet. |
| `site.crew.seen.company.sr` | Wat Dijkman ziet: de namen die Verhoef Crew stuurde, per shift met rol en certificaten. Niet wie nee zei. |
| `site.crew.seen.member.sr` | Wat Tom ziet: zijn shift op Festival Zuid, de plek en de tijden, via Verhoef Crew. Niet de afspraak tussen Ilse en Dijkman. |
| `site.crew.team.title` | Je crew |
| `site.crew.team.body` | Zzp'ers en mensen op je loonlijst, elk met een eigen account. Daarmee koppelen ze zelf hun agenda, zodat je ziet wie wanneer vrij is. Werkt iemand ook voor een andere leverancier, dan ziet de een niet wat hij voor de ander doet. |
| `site.crew.team.window` | Crew |
| `site.crew.team.count` | {count} mensen · {linked} met hun agenda gekoppeld |
| `site.crew.team.zzp` | zzp'er |
| `site.crew.team.payroll` | loonlijst |
| `site.crew.team.linked` | agenda gekoppeld |
| `site.crew.team.invited` | uitgenodigd |
| `site.crew.team.sr` | Voorbeeld: de crew van Verhoef Crew, met zzp'ers en mensen op de loonlijst, hun rollen en of hun agenda gekoppeld is. Een persoon is uitgenodigd. |
| `site.crew.chain.title` | Zelf mensen inhuren |
| `site.crew.chain.body` | Huur je voor een klus zelf zzp'ers in, dan ben jij hun opdrachtgever. Het bedrijf huurt jou in, en jij huurt jouw mensen in. Elke schakel heeft zijn eigen afspraken en zijn eigen dossier. In de app heet de schakelaar Zelf mensen inhuren. |
| `site.crew.chain.window` | Keten |
| `site.crew.chain.hires` | huurt in |
| `site.crew.chain.own` | eigen afspraken en eigen dossier |
| `site.crew.chain.sr` | Voorbeeld: een keten van drie schakels. Dijkman Events huurt Verhoef Crew in, Verhoef Crew huurt Tom Bakker in. Elke schakel heeft zijn eigen afspraken en zijn eigen dossier. |
| `site.crew.cost.title` | Wat het kost |
| `site.crew.cost.body` | Je betaalt per maand, naar hoeveel van je eigen mensen die maand op een shift staan. Crew leveren zet je zelf aan, in Instellingen. |
| `site.crew.cost.label` | De treden, per maand en zonder btw |
| `site.crew.cost.pilot` | Tijdens de pilot kost het niets. |

`{price}` is de laagste trede uit `site/pricing.ts`, dezelfde als op Prijzen. De zin over de pilot valt weg na de pilot (A13 5).

---

## 12. Na te lopen voor de site live gaat

1. **De drie feiten op Home.** Nagekeken op 19-12-2026 bij de bouw van Home: de handhaving is per 1 januari 2025 weer begonnen, en de beoordeling hangt af van hoe er in de praktijk wordt gewerkt. De bronnen staan bij de sleutels. Open: de Belastingdienst controleerde ook tijdens het moratorium, maar legde toen in de regel geen naheffing op. "Handhaaft weer" is preciezer dan "controleert weer". Pascal beslist.
2. **Waar de vragen vandaan komen.** De zin over de Hoge Raad leggen we naast DOSSIER en de bronnenlijst.
3. **Het rechtsvermoeden.** De uitleg is zonder bedrag geschreven. Of de regel al geldt en hoe hij precies luidt, lopen we na voor livegang. Tot dan staat de vraag er zonder bedrag.
4. **De uitwegen bij Twijfel** in het antwoord moeten letterlijk die uit DOSSIER zijn.
5. **Wat een ploegbaas van de keten ziet** (hoofdstuk 11) hebben we geschreven naar DATABASE 10.4. Bij het bouwen van de pagina leggen we de zin nog een keer naast de functie.
6. **De titels van Voor bedrijven, Voor zzp'ers en Met een eigen ploeg** zijn ons voorstel. Jullie kennen de woorden van de sector beter.
7. **Het voorbeeld van Home** gebruikt in het eerste feit het woord dat in regel 3 staat. Deze tekst vervangt het.

## 13. Lezen

De kop van een artikel, een bericht en een juridische tekst, de twee aparte blokken in een artikel, de bronnen en de regel voor een verouderd artikel (A17, A22-A23, ARCHITECTUUR 3.26). `site.article.breadcrumb` is alleen voor een schermlezer. De namen van de groepen in Leren en de categorieen van het blog komen bij V.13 en V.14.

| Sleutel | Tekst |
|---|---|
| `site.article.readingMinutes_one` | {count} minuut lezen |
| `site.article.readingMinutes_other` | {count} minuten lezen |
| `site.article.checked` | Nagekeken op {date} |
| `site.article.version` | Versie {version} |
| `site.article.by` | Door {author} |
| `site.article.effective` | Geldt vanaf {date} |
| `site.article.breadcrumb` | Kruimelpad |
| `site.article.open.title` | Wat niet vaststaat |
| `site.article.kordis.title` | Zo werkt dit in Kordis |
| `site.article.sources.title` | Bronnen |
| `site.article.sources.consulted` | Geraadpleegd op {date} |
| `site.article.stale.learn` | Dit artikel is langer dan een half jaar geleden nagekeken. We kijken het opnieuw na. |
| `site.article.stale.post` | Dit bericht is ouder dan een half jaar. De regels kunnen sindsdien zijn veranderd. |
| `site.article.stale.post.link` | Lees de uitleg |

## 14. Backstage (A16, A17, A22, A23)

Backstage is de ene plek voor de uitleg en de berichten (ARCHITECTUUR 3.28). Leren is erin opgegaan. De uitleg staat in `content/uitleg/` (zie KORDIS-LEREN-ARTIKELEN), de berichten in `content/blog/` (zie KORDIS-BLOG-BERICHTEN). Op het overzicht staat links een vaste zijbalk met zoeken en de categorieën, Uitleg eerst. Een categorie zonder artikelen staat er niet. Bij een artikel staat rechts een vaste zijbalk met Op deze pagina en Over dit artikel of Over dit bericht. `site.article.summary` is het label van het blok In het kort. `site.post.guide` staat boven een verwijzing naar de uitleg, `site.post.more` boven een verwijzing naar een pagina van de site.

| Sleutel | Tekst |
|---|---|
| `site.blog.title` | Backstage |
| `site.blog.lead` | Uitleg over werken met zzp'ers, nieuws uit de sector en wat er nieuw is in Kordis. Bij uitleg over de regels staat altijd de bron. |
| `site.blog.description` | Het blog van Kordis: uitleg over werken met zzp'ers, de regels en nieuws uit de evenementensector. |
| `site.blog.filters` | Filters |
| `site.blog.search.label` | Zoek in Backstage |
| `site.blog.search.empty` | Er is niets gevonden voor {query}. |
| `site.blog.categories` | Categorieën |
| `site.blog.categories.all` | Alle artikelen |
| `site.blog.category.explainer` | Uitleg |
| `site.blog.category.tips` | Handige tips |
| `site.blog.category.government` | Overheid |
| `site.blog.category.legislation` | Wetgeving |
| `site.blog.category.practice` | Uit de praktijk |
| `site.blog.category.new` | Nieuw in Kordis |
| `site.blog.latest` | Nieuwste |
| `site.blog.read` | Lees het artikel |
| `site.blog.count_one` | {count} artikel |
| `site.blog.count_other` | {count} artikelen |
| `site.blog.reset` | Wis de filters |
| `site.article.summary` | In het kort |
| `site.article.related` | Verwante artikelen |
| `site.article.disclaimer` | Dit is uitleg en geen advies. Voor je eigen situatie ga je naar een adviseur. |
| `site.article.toc` | Op deze pagina |
| `site.article.sources.newTab` | opent in een nieuw tabblad |
| `site.article.facts.title` | Over dit artikel |
| `site.article.facts.version` | Versie |
| `site.article.facts.checked` | Nagekeken |
| `site.article.facts.reading` | Leestijd |
| `site.article.facts.sources` | Bronnen |
| `site.article.facts.sourcesCount_one` | {count} bron |
| `site.article.facts.sourcesCount_other` | {count} bronnen |
| `site.post.facts.title` | Over dit bericht |
| `site.post.facts.date` | Geplaatst |
| `site.post.facts.author` | Door |
| `site.post.facts.category` | Categorie |
| `site.post.guide` | Lees de uitleg |
| `site.post.more` | Meer lezen |
| `site.post.related` | Verwante artikelen |
| `site.post.notFound.title` | Dit artikel bestaat niet |
| `site.post.notFound.link` | Naar Backstage |

## De juridische pagina's (B1 tot en met B5)

De teksten zelf staan in `content/juridisch/`, met hun versie (ARCHITECTUUR 3.30). Hier staan alleen de woorden om de tekst heen. De kop gebruikt `site.article.version` en `site.article.effective`.

| Sleutel | Tekst |
|---|---|
| `site.legal.pilot` | Kordis draait in een besloten pilot. Het gebruik is gratis. Voordat er betaald wordt, komen de definitieve voorwaarden. |
| `site.legal.print` | Bewaar als pdf |

## 15. Zoekmachines en de feed (V.18)

De titel en de omschrijving van elke pagina voor zoekmachines en voor een gedeelde link. De titel volgt `site.meta.title`, behalve bij Home en Backstage. De streep in een tekst staat in deze tabel als `\|`. Een artikel en een juridische tekst houden de titel uit hun kop; een artikel ook zijn omschrijving. De omschrijving van Backstage is `site.blog.description`. Zolang de site dicht is voor zoekmachines (ARCHITECTUUR 3.33) staan de teksten er wel, met `noindex`.

| Sleutel | Tekst |
|---|---|
| `site.meta.title` | {page} \| Kordis |
| `site.meta.home.title` | Kordis: planning en afspraken voor de evenementensector |
| `site.meta.home.description` | Vraag je netwerk in een keer wie er kan, zie alle antwoorden op een plek en leg per klus vast hoe jullie werken. |
| `site.meta.features.title` | Functies |
| `site.meta.features.description` | Wat Kordis doet: mensen en dossiers nu, en de modules die eraan komen. |
| `site.meta.featuresPeople.title` | Mensen en dossiers |
| `site.meta.featuresPeople.description` | Zo loopt een klus in Kordis, van de uitnodiging tot het dossier dat laat zien wat jullie afspraken. |
| `site.meta.featuresPlanning.title` | Planning |
| `site.meta.featuresPlanning.description` | Van een project met rollen naar een planning per dag. Hoort bij de kern, en hier werken we nu aan. |
| `site.meta.pricing.title` | Prijzen |
| `site.meta.pricing.description` | Wat Kordis kost voor wie inhuurt, en waarom het voor zzp'ers gratis is. |
| `site.meta.faq.title` | Veelgestelde vragen |
| `site.meta.faq.description` | Antwoorden over Kordis, de regels voor werken met zzp'ers en de pilot, ook als het antwoord nee is. |
| `site.meta.contact.title` | Contact |
| `site.meta.contact.description` | Een vraag over Kordis? Stuur ons een bericht. |
| `site.meta.pilot.title` | Doe mee aan de pilot |
| `site.meta.pilot.description` | Tot oktober 2027 werkt Kordis met een klein aantal bedrijven uit de evenementensector. Meld je bedrijf aan. |
| `site.meta.forCompanies.title` | Voor bedrijven |
| `site.meta.forCompanies.description` | Voor productie, AV, podiumbouw en tenten: huur zzp'ers in en zie per klus waar elk dossier op wacht. |
| `site.meta.forWorkers.title` | Voor zzp'ers |
| `site.meta.forWorkers.description` | Je papieren een keer op orde, voor elke opdrachtgever. Gratis voor zzp'ers. |
| `site.meta.ownCrew.title` | Met een eigen ploeg |
| `site.meta.ownCrew.description` | Je neemt een klus aan en brengt je eigen mensen mee, in het account dat je al hebt. |
| `site.meta.blog.title` | Backstage, het blog van Kordis |
| `site.meta.terms.description` | De voorwaarden voor het gebruik van Kordis. |
| `site.meta.privacy.description` | Welke gegevens Kordis verwerkt, waarom en hoe lang, en wat je rechten zijn. |
| `site.meta.imprint.description` | Wie Kordis is en hoe je ons bereikt. |
| `site.meta.dpa.description` | De afspraken over de gegevens die jullie in Kordis vastleggen. |
| `site.meta.cookies.description` | Wat de site van Kordis op je apparaat bewaart, en hoe je het wist. |
| `site.meta.feed.title` | Backstage, het blog van Kordis |
| `site.meta.image.alt` | Kordis: planning en afspraken voor de evenementensector. |
| `site.nav.skip` | Naar de inhoud |
| `site.nav.toTop` | Terug naar boven |

*Volgend deel: de teksten van de app.*
