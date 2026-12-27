# KORDIS-TEKSTEN, deel 2h: de app, Planning (praten, terugkijken en crew leveren)

**Versie:** 1.0 (concept) | **Datum:** 24-12-2026 | **Status:** ter beoordeling

De teksten voor Planning in de kern (BOUWPLAN fase MP, stap P.3), deel B: de chat van een project (J4), Berichten (J8), Terugblik (J9), de meldingen en de voorkeuren (G3, H5), en crew leveren (J10 tot en met J15, met wat het verandert aan D1, H3 en H4). Hoofdstuk 16 (27-12) zet de kant van de leverancier om naar het ontwerp Uitvragen. Deel A staat in `claude/KORDIS-TEKSTEN-APP-MPA.md`, met de regels voor Planning en het gedeelde stuk (`status.slot`, `status.shift`, `shift`). Die regels gelden hier ook. De mails staan in `claude/KORDIS-TEKSTEN-MAILS.md` hoofdstuk 8b.

Tussen accolades staat wat de app invult: `{name}`, `{orgName}`, `{projectName}`, `{date}`. `{shift}` is de naam van de shift met de dag, zoals opbouw op 3 maart, zoals in de mails (TEKSTEN-MAILS 8b).

---

## 1. Chat van het project (J4)

Naamruimte `chat`. De chat staat als tab in het project (E4), als blok op de klus (F4) en als gesprek in Berichten (J8). Overal gelden deze sleutels.

De dagen boven de berichten zijn `common.today` en `notifications.yesterday`, zoals in Meldingen; een andere dag schrijft de app als datum. De rol bij een naam is `common.role.*` in kleine letters, zoals in de zinnen van Meldingen. Laden en mislukt volgen `common.state.failed.*`, en wat je typte blijft staan. Wie de chat niet of niet meer mag lezen, krijgt `common.error.notFound` (TEKSTEN-APP-M0 regel 5). Na opzeggen verandert er niets: lezen en schrijven kan.

### De chat

| Sleutel | Tekst |
|---|---|
| `chat.name` | Chat van {projectName} |
| `chat.heading` | Chat van het project |
| `chat.rule` | Deze chat is voor praktische zaken rond het werk, zoals waar je parkeert en hoe laat de poort opengaat. Werkinstructies horen in de opdracht, niet hier. Niets uit de chat komt in een dossier. |
| `chat.rule.company` | Zzp'ers lezen mee. Een instructie voor een medewerker stuur je hem zelf, in Berichten. |
| `chat.readers_one` | {count} persoon leest mee |
| `chat.readers_other` | {count} mensen lezen mee |
| `chat.message.byRole` | {name}, {role} |
| `chat.unread` | Nieuwe berichten |
| `chat.older` | Eerdere berichten |
| `chat.latest` | Naar het nieuwste bericht |
| `chat.arrived` | Nieuw bericht van {name} |

`chat.rule.company` staat er alleen voor eigenaar, planner en projectleider. `chat.message.byRole` is voor eigenaar, planner en projectleider; bij de anderen staat alleen de naam. `chat.arrived` is voor een schermlezer.

### Schrijven

| Sleutel | Tekst |
|---|---|
| `chat.field.label` | Bericht aan iedereen in de chat |
| `chat.field.hint` | Tekst en emoji, tot 4000 tekens. Enter verstuurt, Shift en Enter geeft een nieuwe regel. Na het versturen is een bericht niet te wijzigen of te verwijderen. |
| `chat.field.left_one` | Nog {count} teken |
| `chat.field.left_other` | Nog {count} tekens |
| `chat.send` | Bericht versturen |
| `chat.emoji` | Emoji toevoegen |
| `chat.about` | Over deze chat |
| `chat.sent` | Je bericht staat in de chat. |
| `chat.error.empty` | Schrijf eerst een bericht. |
| `chat.error.long` | Dit bericht is langer dan 4000 tekens. Maak het korter, of verdeel het over twee berichten. |
| `chat.error.failed` | Je bericht is niet verstuurd. Wat je typte, staat er nog. Probeer het opnieuw. |

### Wie meeleest

Eigenaar, planner en projectleider openen de lijst met namen. De anderen zien alleen `chat.readers_*`.

| Sleutel | Tekst |
|---|---|
| `chat.readers.open` | Wie leest mee |
| `chat.readers.title` | Wie leest mee in de chat van {projectName} |
| `chat.readers.how` | Wie meeleest: het bedrijf, de medewerkers met een shift op dit project, de zzp'ers vanaf hun eerste geaccepteerde shift, en de leveranciers zodra ze namen gaven. Wie eraf gaat, leest niet meer mee. Wat hij schreef, blijft staan. |
| `chat.readers.group.org` | Het bedrijf |
| `chat.readers.group.employees` | Medewerkers |
| `chat.readers.group.workers` | Zzp'ers |
| `chat.readers.group.suppliers` | Leveranciers |
| `chat.readers.supplier` | {name}, {orgName} |
| `chat.readers.note` | Crewleden van een leverancier en mensen die een zzp'er zelf meeneemt, lezen niet mee. Wat zij moeten weten, horen ze van hun eigen opdrachtgever. |

### Stil zetten

| Sleutel | Tekst |
|---|---|
| `chat.mute` | Stil zetten |
| `chat.mute.done` | Deze chat staat stil. Je krijgt er geen meldingen en geen mail meer van, en hij telt niet mee bij Berichten. |
| `chat.muted` | Deze chat staat stil. |
| `chat.unmute` | Weer aanzetten |
| `chat.unmute.done` | Je krijgt weer meldingen van deze chat. |

### Standen

| Sleutel | Tekst |
|---|---|
| `chat.empty` | Nog geen berichten. Iedereen op dit project leest wat hier komt te staan. |
| `chat.notYet` | De chat van het project lees je zodra je een shift hebt geaccepteerd. |
| `chat.archived` | Dit project staat in het archief. Je kunt de chat lezen, niet meer schrijven. |

`chat.notYet` is voor de zzp'er op zijn klus (F4) zolang hij nog geen shift accepteerde.

### Naar de chat, vanaf een andere pagina

Voor de kaart van een shift in de agenda (G1), de aanvraag (J12) en de klus (F4).

| Sleutel | Tekst |
|---|---|
| `chat.open` | Naar de chat |

---

## 2. Berichten (J8)

Naamruimte `messages`. De berichten bij een klus houden hun functie en hun meldingen van nu (`post-booking-message`, `notification.booking.message`). In Berichten staan ze met het veld en de standen hieronder. De chat van een project heeft de teksten van hoofdstuk 1 en heet in de lijst `chat.name`.

Geen gesprekken met deze filters: `common.state.filtered.*`. Laden en mislukt: `common.state.failed.*`, en wat je typte blijft staan. Bestaat een gesprek niet of mag je er niet bij: `common.error.notFound`. Na opzeggen verandert er niets: een bericht maakt niets nieuws.

`{name}` is de ander zoals de lijst hem noemt: voor het bedrijf de persoon, voor de zzp'er het bedrijf, bij collega's de collega, tussen twee bedrijven het andere bedrijf.

### De pagina

| Sleutel | Tekst |
|---|---|
| `messages.title` | Berichten |
| `messages.new` | Nieuw bericht |
| `messages.filter.all` | Alles |
| `messages.filter.projects` | Projecten |
| `messages.filter.jobs` | Klussen |
| `messages.filter.people` | Personen |
| `messages.filter.orgs` | Bedrijven |
| `messages.filter.unread` | Ongelezen |
| `messages.search` | Zoek op naam of project |
| `messages.list` | Gesprekken |
| `messages.filter` | Welke gesprekken |
| `messages.count_one` | {count} gesprek met ongelezen berichten |
| `messages.count_other` | {count} gesprekken met ongelezen berichten |
| `messages.otherOrg` | Bij {orgName} zijn er ook ongelezen berichten. |
| `messages.pick` | Kies een gesprek uit de lijst |
| `messages.back` | Alle gesprekken |
| `messages.all` | Alle berichten |

`messages.count_*` is het getal bij Berichten in het menu, voor een schermlezer. `messages.list` is de kop boven de lijst, met het aantal ernaast; `messages.filter` is de naam van de keuze Alles, Projecten en verder in die kop, voor een schermlezer. `messages.back` staat boven een open gesprek als de lijst er niet naast staat, op een telefoon en op een scherm smaller dan 1024 pixels. `messages.all` is de link vanaf een klus (F4) naar Berichten.

### Een gesprek in de lijst

| Sleutel | Tekst |
|---|---|
| `messages.item.job` | {name} bij {projectName} |
| `messages.item.you` | Jij: {text} |
| `messages.item.unread_one` | {count} ongelezen |
| `messages.item.unread_other` | {count} ongelezen |
| `messages.item.muted` | Stil |
| `messages.kind.project` | Chat van een project |
| `messages.kind.job` | Bij een klus |
| `messages.kind.person` | Persoon |
| `messages.kind.org` | Bedrijf |

Een gesprek met een persoon of een bedrijf heet `{name}`, zonder eigen sleutel. `{text}` is de eerste regel van je eigen laatste bericht.

### Het open gesprek

| Sleutel | Tekst |
|---|---|
| `messages.goTo.project` | Naar het project |
| `messages.goTo.job` | Naar de klus |
| `messages.goTo.person` | Naar {name} |
| `messages.goTo.supplier` | Naar de afspraken met {orgName} |
| `messages.from.org` | {name}, {orgName} |
| `messages.rule.agreement` | Een afspraak over prijs, periode of resultaat hoort niet in een bericht. Die leg je vast bij de klus of als vaste afspraak. |
| `messages.rule.supplier` | Een afspraak over prijzen hoort niet in een bericht. Die leg je vast bij Afspraken met crew-leveranciers. |
| `messages.rule.dossier` | Niets uit Berichten komt in een dossier. |
| `messages.readers.ownOrg` | Dit gesprek is van {orgName}. De eigenaar en de planners lezen en schrijven mee. |
| `messages.readers.otherOrg` | Bij {orgName} lezen de eigenaar en de planners dit gesprek. |
| `messages.readers.orgs` | Aan beide kanten lezen de eigenaar en de planners mee. |
| `messages.readers.colleagues` | Dit gesprek is van jullie twee. De eigenaar leest het niet. |
| `messages.unread` | Nieuwe berichten |
| `messages.older` | Eerdere berichten |
| `messages.latest` | Naar het nieuwste bericht |
| `messages.arrived` | Nieuw bericht van {name} |

Welke regel bij welk gesprek staat:

1. Bij een klus en bij elk gesprek met een zzp'er: `messages.rule.worker` (hieronder).
2. Bij een gesprek tussen het bedrijf en iemand uit zijn netwerk: `messages.rule.agreement`, en aan de kant van het bedrijf `messages.readers.ownOrg`, aan de kant van de persoon `messages.readers.otherOrg`.
3. Tussen twee bedrijven: `messages.rule.supplier` en `messages.readers.orgs`.
4. Tussen collega's: `messages.readers.colleagues` en `messages.rule.dossier`.

`messages.from.org` staat bij een bericht van iemand van een ander bedrijf: wie het schreef en voor welk bedrijf. `messages.goTo.supplier` gaat naar Afspraken met crew-leveranciers (J10).

De regel over werkinstructies staat bij elk gesprek met een zzp'er, ook bij de berichten bij een klus op de klus zelf (F4) en in het paneel van de persoon in Inhuur (J2). Daar staat nu een regel zonder werkinstructies (KE-20 stap 3, F04 8). Bij de bouw neemt deze sleutel die plek in:

| Sleutel | Tekst | Vervangt bij de bouw |
|---|---|---|
| `messages.rule.worker` | Berichten zijn voor afstemming. Werkinstructies horen in de opdracht, niet in een bericht. Niets hiervan komt in een dossier. | `job.messages.note` |

### Schrijven

| Sleutel | Tekst |
|---|---|
| `messages.field.label` | Bericht aan {name} |
| `messages.field.labelPlain` | Bericht |
| `messages.field.hint` | Tekst en emoji, tot 4000 tekens. Enter verstuurt, Shift en Enter geeft een nieuwe regel. Na het versturen is een bericht niet te wijzigen of te verwijderen. |
| `messages.field.left_one` | Nog {count} teken |
| `messages.field.left_other` | Nog {count} tekens |
| `messages.send` | Bericht versturen |
| `messages.emoji` | Emoji toevoegen |
| `messages.sent` | Je bericht is verstuurd. |
| `messages.error.empty` | Schrijf eerst een bericht. |
| `messages.error.long` | Dit bericht is langer dan 4000 tekens. Maak het korter, of verdeel het over twee berichten. |
| `messages.error.failed` | Je bericht is niet verstuurd. Wat je typte, staat er nog. Probeer het opnieuw. |

### Stil zetten

| Sleutel | Tekst |
|---|---|
| `messages.mute` | Stil zetten |
| `messages.mute.done` | Dit gesprek staat stil. Je krijgt er geen meldingen en geen mail meer van, en het telt niet mee bij Berichten. |
| `messages.muted` | Dit gesprek staat stil. |
| `messages.unmute` | Weer aanzetten |
| `messages.unmute.done` | Je krijgt weer meldingen van dit gesprek. |

### Nieuw bericht

Een venster. Kiezen opent het gesprek; is er al een gesprek met die persoon of dat bedrijf, dan opent dat. De groepen staan er alleen als ze voor jou gelden (J8 4).

| Sleutel | Tekst |
|---|---|
| `messages.new.title` | Nieuw bericht |
| `messages.new.to` | Met wie |
| `messages.new.search` | Zoek op naam |
| `messages.new.group.network` | Netwerk |
| `messages.new.group.suppliers` | Crew-leveranciers |
| `messages.new.group.clients` | Opdrachtgevers |
| `messages.new.group.colleagues` | Collega's |
| `messages.new.note` | Een gesprek begin je met iemand met wie je een actieve relatie hebt, of met een collega. De chats van je projecten en de berichten bij je klussen staan al in je lijst. |
| `messages.new.empty` | Er is nog niemand met wie je een gesprek kunt beginnen. |
| `messages.new.noResult` | Niemand gevonden met deze naam. |
| `messages.new.error` | Met {name} kun je geen gesprek beginnen. Jullie hebben geen actieve relatie meer. |

`messages.new.group.clients` is voor de zzp'er zijn opdrachtgevers (F9), en voor een leverancier de bedrijven waaraan hij crew levert (J10).

### Standen

| Sleutel | Tekst |
|---|---|
| `messages.empty.title` | Nog geen gesprekken |
| `messages.empty.body` | Hier komen de chats van je projecten, de berichten bij je klussen en je gesprekken met mensen. Een gesprek begin je met Nieuw bericht. |
| `messages.closed.connection` | De relatie met {name} is beeindigd. Je kunt dit gesprek lezen, niet meer schrijven. |
| `messages.closed.colleague` | {name} heeft geen toegang meer tot {orgName}. Je kunt dit gesprek lezen, niet meer schrijven. |
| `messages.closed.supplier` | De relatie met {orgName} is beeindigd. Je kunt dit gesprek lezen, niet meer schrijven. |
| `messages.job.cancelled` | Deze klus is geannuleerd. De berichten blijven te lezen. |
| `messages.job.declined` | Deze klus is afgewezen. De berichten blijven te lezen. |

---

## 3. Terugblik (J9)

Naamruimte `review`. Het zichtbare woord is Terugblik, nooit beoordeling: de beoordeling is in het dossier het oordeel over de arbeidsrelatie (ARCHITECTUUR 3.90). De routes zijn `/terugblik` en `/terugblik/:id`.

`{name}` is de ander: voor het bedrijf de zzp'er, voor de zzp'er het bedrijf, en bij een klus via een leverancier de leverancier. `{date}` is veertien dagen na de laatste dag van de klus: tot die dag kun je invullen, vanaf die dag is wat er is te lezen. De dagen van een klus zijn `common.period`. Geen cijfer, geen gemiddelde, geen kleur: de keuzes zijn woorden. Laden en mislukt: `common.state.failed.*`, en wat je koos blijft staan. Een medewerker en wie de klus niet mag zien, krijgen `common.error.notFound`.

### De lijst

| Sleutel | Tekst |
|---|---|
| `review.title` | Terugblik |
| `review.lead` | Na een klus zeggen jullie allebei hoe het werk ging, op vier vaste onderdelen. Wat de ander schreef, lees je zodra jullie allebei invulden, of veertien dagen na de laatste dag. |
| `review.notDossier` | Een terugblik staat los van het dossier. Hier staat niets uit het dossier, en een dossier leest nooit een terugblik. |
| `review.tab.todo` | In te vullen |
| `review.tab.given` | Gegeven |
| `review.tab.received` | Gekregen |
| `review.row.until` | Invullen kan tot {date} |
| `review.row.fill` | Invullen |
| `review.row.readable` | {name} kan hem lezen |
| `review.row.notYet` | Nog niet te lezen voor {name} |
| `review.empty.todo` | Er is niets in te vullen. De dag na de laatste dag van een klus komt hier de vraag hoe het ging. |
| `review.empty.given` | Je hebt nog geen terugblik gegeven. |
| `review.empty.received` | Je hebt nog geen terugblik gekregen. Wat de ander schreef, staat hier zodra het te lezen is. |
| `review.received.org` | Wat zzp'ers over {orgName} schrijven, leest alleen {orgName}. |
| `review.passport` | Wat je krijgt, staat niet op je paspoort, tenzij je dat zelf aanzet. Dan zien bedrijven waarmee je je paspoort deelt alles wat je kreeg, zonder de naam van het bedrijf, het project of de datum. |
| `review.passport.link` | Naar je paspoort |
| `review.back` | Naar Terugblik |

`review.received.org` staat in Gekregen voor het bedrijf, `review.passport` met de link in Gekregen voor de zzp'er. De keuze zelf maakt hij in het paspoort (F1).

### Een klus

| Sleutel | Tekst |
|---|---|
| `review.job.title` | Terugblik op {projectName} |
| `review.job.with` | Met {name} |
| `review.job.role` | Als {role} |
| `review.until` | Invullen kan tot {date}. |
| `review.hidden` | Wat {name} schrijft, lees je zodra jullie allebei invulden, of vanaf {date}. Zo schrijft niemand als reactie op de ander. |
| `review.parts.worker` | Over het werk van {name} |
| `review.parts.org` | Over {name} als opdrachtgever |

`review.hidden` zegt niet of de ander al invulde. Dat hoor je pas na je eigen versturen.

### De vaste onderdelen

Het bedrijf over de zzp'er: resultaat, tijden, contact, voorbereiding. De zzp'er over het bedrijf: opdracht, afspraken, contact, plek. Het contact heeft aan beide kanten dezelfde tekst. Elk onderdeel vraagt een keuze, in deze volgorde: Goed, Kon beter, Niet goed, Weet ik niet.

| Sleutel | Tekst |
|---|---|
| `review.part.result` | Het resultaat |
| `review.part.result.question` | Was het werk zoals afgesproken? |
| `review.part.times` | De tijden |
| `review.part.times.question` | Was {name} er op de afgesproken dagen en tijden? |
| `review.part.contact` | Het contact |
| `review.part.contact.question` | Was {name} bereikbaar en duidelijk? |
| `review.part.preparation` | De voorbereiding |
| `review.part.preparation.question` | Kwam {name} met wat hij volgens de afspraak zelf zou meebrengen? |
| `review.part.assignment` | De opdracht |
| `review.part.assignment.question` | Was vooraf duidelijk wat er moest gebeuren? |
| `review.part.agreements` | De afspraken |
| `review.part.agreements.question` | Kwam {name} de afspraken na, ook de dagen en de tijden? |
| `review.part.site` | De plek |
| `review.part.site.question` | Waren de toegang en de voorzieningen op de locatie in orde? |
| `review.choice.good` | Goed |
| `review.choice.couldBeBetter` | Kon beter |
| `review.choice.notGood` | Niet goed |
| `review.choice.unknown` | Weet ik niet |
| `review.part.error` | Kies bij dit onderdeel een antwoord. |

### De toelichting

| Sleutel | Tekst |
|---|---|
| `review.comment` | Toelichting |
| `review.comment.hint` | Schrijf over het werk, niet over de persoon. Mag leeg blijven, tot 1000 tekens. |
| `review.comment.error` | De toelichting is langer dan 1000 tekens. Maak hem korter. |
| `review.comment.none` | Geen toelichting. |

### Versturen

| Sleutel | Tekst |
|---|---|
| `review.submit` | Terugblik versturen |
| `review.submit.title` | Je terugblik versturen |
| `review.submit.body` | Na het versturen kun je hem niet meer wijzigen. {name} leest hem zodra jullie allebei invulden, of vanaf {date}. |
| `review.submit.confirm` | Versturen |
| `review.submit.done` | Je terugblik is verstuurd. |
| `review.submit.doneBoth` | Je terugblik is verstuurd. {name} gaf er ook een: jullie lezen ze nu allebei. |
| `review.submit.failed` | Je terugblik is niet verstuurd. Wat je koos en schreef, staat er nog. Probeer het opnieuw. |
| `review.error.already` | Iemand van {orgName} heeft voor deze klus al een terugblik verstuurd. Je leest hem hieronder. |
| `review.error.closed` | De termijn is voorbij. Versturen kan niet meer. |

`review.error.already` is voor het bedrijf, als een collega hem net eerder verstuurde: per klus is er een terugblik per kant.

### Na het versturen

| Sleutel | Tekst |
|---|---|
| `review.mine.title` | Jouw terugblik |
| `review.ours.title` | De terugblik van {orgName} |
| `review.theirs.title` | De terugblik van {name} |
| `review.by` | Verstuurd door {name} op {date} |
| `review.mine.readable` | {name} kan deze terugblik lezen. |
| `review.mine.notYet` | {name} leest deze terugblik zodra jullie allebei invulden, of vanaf {date}. |
| `review.theirs.pending` | {name} kan nog invullen tot {date}. Wat {name} schrijft, lees je hier zodra het verstuurd is. |
| `review.theirs.none` | {name} heeft geen terugblik gegeven. |
| `review.closed` | Invullen kon tot {date}. Dat kan nu niet meer. |
| `review.none` | Bij deze klus hoort geen terugblik, omdat er niet op gewerkt is. |
| `review.notYet` | De terugblik begint de dag na de laatste dag van de klus. |

`review.mine.title` ziet wie hem zelf verstuurde; een collega bij het bedrijf ziet `review.ours.title`, met `review.by`. `review.none` is voor een klus die geannuleerd of afgewezen is, of waarvan hij geen enkele shift deed.

---

## 4. Meldingen (G3)

De zinnen per soort uit G03 10, in de vorm van `notification.*` (TEKSTEN-APP-M3 3). Elke soort heeft hier een zin, of een verwijzing naar een zin die er al is. Meer soorten mogen dezelfde zin hebben; waar de regel heen gaat, hangt aan de soort (G03 10).

Een zin noemt nooit een prijs, een toeslag, een uitkomst, wat iemand in een terugblik koos of schreef, of de tekst van een bericht. Een afmelding noemt nooit een reden. `{date}` is de dag van de shift, `{start}` en `{end}` zijn de tijden: een melding over een shift noemt de shift en de tijden (F04 10). Bij een zzp'er en een crewlid is `{orgName}` wie hem de klus of de shift gaf: het bedrijf, of de leverancier. `{count}` is het aantal shifts in een afmelding.

De meldingen van de uitvraag van het project (`notification.ask.*`, J16) staan bij hun mail in TEKSTEN-MAILS hoofdstuk 8c. Ze vervangen voor een uitvraag van het project de zinnen van `notification.inquiry.*` (TEKSTEN-APP-M3); de soort in de database is `ask_*`, en bij de leverancier `crew_request_name_returned` en `crew_request_closed` (DATABASE 16.4).

### Planning

Voor een medewerker en een crewlid in dienst van een leverancier, naar Agenda (G1). `notification.planning.confirmed` gaat naar iedereen op een shift van het project, ook de zzp'er.

| Sleutel | Tekst |
|---|---|
| `notification.shift.planned` | {orgName} heeft je ingepland op {projectName} |
| `notification.shift.changed` | Nieuwe tijden voor je shift op {date} bij {projectName}: {start} tot {end} |
| `notification.shift.removed` | Je shift op {date} van {start} tot {end} bij {projectName} is vervallen |
| `notification.planning.confirmed` | De planning van {projectName} is bevestigd |

Voor de zzp'er, naar zijn klus (D2, F4). Een shift van zijn klus die vervalt, is `notification.shift.removed`.

| Sleutel | Tekst |
|---|---|
| `notification.shift.changeProposed` | Nieuwe tijden voor je shift op {date} bij {projectName}: {start} tot {end}. Ze wachten op je akkoord |
| `notification.shift.proposalToWorker` | {orgName} stelt andere dagen of tijden voor bij {projectName} |
| `notification.replacement.declined` | {orgName} kiest zelf een vervanger bij {projectName} |
| `notification.replacement.proposedChain` | {name} meldt zich af en draagt {replacement} voor bij {projectName} |
| `notification.shift.proposalAccepted` | {orgName} is akkoord met je voorstel voor {projectName} |
| `notification.shift.proposalDeclined` | {orgName} is niet akkoord met je voorstel voor {projectName} |
| `notification.shift.added` | {orgName} vraagt je voor meer shifts op {projectName} |

Voor eigenaar, planner en de projectleider van het project, naar Inhuur (J2). Antwoorden op een uitvraag houden `notification.inquiry.answered`, in de groep Uitvraag; de regel gaat nu naar Inhuur.

| Sleutel | Tekst |
|---|---|
| `notification.shift.signedOff_one` | {name} heeft zich afgemeld voor een shift bij {projectName} |
| `notification.replacement.proposed` | {name} meldt zich af en draagt {replacement} voor bij {projectName} |
| `notification.shift.signedOff_other` | {name} heeft zich afgemeld voor {count} shifts bij {projectName} |
| `notification.shift.signedOffCrew_one` | Iemand van {orgName} heeft zich afgemeld voor een shift bij {projectName} |
| `notification.shift.signedOffCrew_other` | Iemand van {orgName} heeft zich afgemeld voor {count} shifts bij {projectName} |
| `notification.shift.proposal` | {name} stelt andere dagen of tijden voor bij {projectName} |
| `notification.shift.timesDeclined` | {name} kan niet op de nieuwe tijden van de shift op {date} bij {projectName}. De plek is open |
| `notification.shift.noAnswer` | {name} heeft niet geantwoord op de nieuwe tijden voor {projectName} |
| `notification.shift.chainSignedOff` | {name} heeft zich afgemeld voor je shift op {date} bij {projectName} |
| `notification.shift.chainRemoved` | {name} staat niet meer op de shift op {date} bij {projectName} |
| `notification.crewRequest.names` | {orgName} heeft namen gegeven voor {projectName} |
| `notification.crewRequest.newName` | {orgName} heeft een nieuwe naam gegeven voor {projectName} |
| `notification.crewRequest.unfilled` | {orgName} kan niet alle plekken op {projectName} leveren. Die plekken zijn open |
| `notification.crewRequest.declined` | {orgName} heeft je aanvraag voor {projectName} afgewezen. De plekken zijn open |

`notification.shift.signedOffCrew_*` noemt geen naam, zoals `team.waiting.signedOff.crew`: de leverancier kiest wie de plek overneemt. `notification.shift.timesDeclined` is voor een zzp'er die nee zegt op nieuwe tijden: zijn plek komt open (J01, J12). G03 10 noemt die soort niet apart; valt hij weg, dan vervallen de sleutel en `mail.shift.timesDeclined`. `notification.shift.noAnswer` is voor een gewijzigde shift die begon zonder antwoord van de zzp'er, zoals `mail.shift.noAnswer`; in Inhuur kies je Plek houden of Plek leegmaken (P.13).

Voor eigenaar en planner, naar het Planbord (J5):

| Sleutel | Tekst |
|---|---|
| `notification.staff.slotsOpened` | De komende shifts van {name} zijn open, omdat zijn toegang is ingetrokken |

De afspraken met een crew-leverancier, voor eigenaar en planner van wie inhuurt, naar Afspraken met crew-leveranciers (J10). Dezelfde zinnen gelden voor de leverancier, in de groep Crew leveren en naar Mijn opdrachtgevers. `{orgName}` is het andere bedrijf. Er staat nooit een prijs of een toeslag in.

| Sleutel | Tekst |
|---|---|
| `notification.supplier.accepted` | {orgName} is nu je crew-leverancier |
| `notification.supplier.proposed` | {orgName} doet een voorstel voor jullie afspraak |
| `notification.supplier.countered` | {orgName} doet een tegenvoorstel voor jullie afspraak |
| `notification.supplier.confirmed` | Jullie afspraak met {orgName} is bevestigd |
| `notification.supplier.ending` | Jullie afspraak met {orgName} loopt af op {date} |

De terugblik, voor de zzp'er en bij het bedrijf voor wie de klus verstuurde, of de eigenaar als die geen lid meer is, naar Terugblik (J9). `{name}` is de ander.

| Sleutel | Tekst |
|---|---|
| `notification.review.ask` | Hoe ging het met {name} op {projectName}? |
| `notification.review.readable` | De terugblik van {name} bij {projectName} is te lezen |

### Berichten

`notification.chat.new` gaat naar iedereen in de chat met iets ongelezen, hooguit een per uur per chat, naar de chat (`/berichten/project/:id`). `notification.message.new` gaat naar wie het bericht krijgt, naar het gesprek in Berichten (J8); `{name}` is de ander zoals Berichten hem noemt. Een gesprek dat iemand stil zette, geeft geen melding. Een bericht bij een klus houdt `notification.booking.message`, in de groep Klus.

| Sleutel | Tekst |
|---|---|
| `notification.chat.new` | Nieuwe berichten in de chat van {projectName} |
| `notification.message.new` | Een bericht van {name} |

### Crew leveren

Voor eigenaar en planner van de leverancier, alleen met Crew leveren aan (H4). Naar Mijn opdrachtgevers (J10) bij een afspraak, naar de aanvraag (J12) bij de rest. Bij een afspraak gelden ook `notification.supplier.proposed`, `.countered`, `.confirmed` en `.ending` van hierboven. Een crewlid dat zich afmeldde, is `notification.shift.signedOff_*`. Een zzp'er die zijn klus van de leverancier afwees, is `notification.booking.declined`, hier naar de aanvraag. Een zzp'er die een of meer shifts van zijn geaccepteerde klus afwees, is `notification.crewRequest.jobShiftsDeclined`; nee op nieuwe tijden is `notification.shift.timesDeclined`, hier naar de aanvraag.

| Sleutel | Tekst |
|---|---|
| `notification.supplier.added` | {orgName} heeft je toegevoegd als crew-leverancier |
| `notification.crewRequest.received` | Nieuwe aanvraag van {orgName} voor {projectName} |
| `notification.crewRequest.more` | {orgName} vraagt plekken bij voor {projectName} |
| `notification.crewRequest.shiftChanged` | {orgName} heeft de tijden van een shift op {date} bij {projectName} gewijzigd |
| `notification.crewRequest.cancelled` | {orgName} heeft de aanvraag voor {projectName} ingetrokken |
| `notification.crewRequest.slotCancelled` | {orgName} heeft een plek op {projectName} ingetrokken |
| `notification.crewRequest.jobShiftsDeclined` | {name} doet niet alle shifts op {projectName}. Die plekken zijn open |

---

## 5. Meldingsvoorkeuren (H5)

Drie groepen erbij, in deze volgorde na Uitvraag en voor Account: Planning, Berichten, Crew leveren. Crew leveren staat er alleen voor wie Crew leveren aanzette (H4). Elke groep heeft een schakelaar, zoals de groepen die er zijn, met een regel uitleg eronder. Welke soort in welke groep valt, staat in hoofdstuk 4.

| Sleutel | Tekst |
|---|---|
| `notifSettings.group.planning` | Planning |
| `notifSettings.group.messages` | Berichten |
| `notifSettings.group.crew` | Crew leveren |
| `notifSettings.planning.what` | Ingeplande, gewijzigde en vervallen shifts, voorstellen over dagen en tijden, de bevestigde planning, afmeldingen, namen van een leverancier, afspraken met crew-leveranciers en de terugblik na een klus. |
| `notifSettings.messages.what` | De chat van je projecten en berichten aan jou. Hooguit een mail per uur per gesprek, nooit met de tekst van het bericht. Berichten bij een klus vallen onder Klus. |
| `notifSettings.messages.muted` | Een gesprek dat je stil zette, geeft geen meldingen en geen mail. |
| `notifSettings.crew.what` | Aanvragen van je opdrachtgevers, gewijzigde shifts, afmeldingen van je crew en de afspraken met je opdrachtgevers. |

---

## 6. Afspraken met crew-leveranciers (J10)

Voor wie inhuurt de tab Mijn leveranciers, voor wie Crew leveren aan heeft ook Mijn opdrachtgevers. Zonder Crew leveren is er een lijst zonder tabs.

### De pagina

| Sleutel | Tekst |
|---|---|
| `crewAgreements.title` | Afspraken met crew-leveranciers |
| `crewAgreements.tab.suppliers` | Mijn leveranciers |
| `crewAgreements.tab.clients` | Mijn opdrachtgevers |
| `crewAgreements.lead` | De crew-leveranciers waar je mee werkt, met wat je per rol met elk afspreekt. |
| `crewAgreements.clients.lead` | De bedrijven die crew bij je aanvragen, met de afspraak die je met elk hebt. |
| `crewAgreements.add` | Leverancier toevoegen |
| `crewAgreements.filter.earlier` | Eerder |

### De lijst

| Sleutel | Tekst |
|---|---|
| `crewAgreements.col.supplier` | Leverancier |
| `crewAgreements.col.client` | Bedrijf |
| `crewAgreements.col.relation` | Relatie |
| `crewAgreements.col.agreement` | Afspraak |
| `crewAgreements.col.roles` | Rollen |
| `crewAgreements.col.lastRequest` | Laatste aanvraag |
| `crewAgreements.relation.invited` | Uitgenodigd |
| `crewAgreements.relation.active` | Actief |
| `crewAgreements.relation.ended` | Beeindigd |
| `crewAgreements.state.none` | Geen afspraak |
| `crewAgreements.state.proposed.you` | In gesprek, ligt bij jou |
| `crewAgreements.state.proposed.other` | In gesprek, ligt bij {name} |
| `crewAgreements.state.upcoming` | Bevestigd, gaat in op {date} |
| `crewAgreements.state.confirmed` | Bevestigd tot en met {date} |
| `crewAgreements.state.ending` | Loopt af, geldt tot en met {date} |
| `crewAgreements.state.expired` | Verlopen |
| `crewAgreements.state.ended` | Beeindigd op {date} |
| `crewAgreements.row.roles_one` | {count} rol met een prijs |
| `crewAgreements.row.roles_other` | {count} rollen met een prijs |
| `crewAgreements.row.roles.none` | Geen |
| `crewAgreements.row.lastRequest.none` | Nog geen aanvraag |
| `crewAgreements.row.invited` | Uitgenodigd op {date} |
| `crewAgreements.row.open` | Bekijk de afspraak |

Naam en plaats komen uit de kaart, zonder eigen tekst. De laatste aanvraag is een datum.

### Een uitnodiging die openstaat

| Sleutel | Tekst |
|---|---|
| `crewAgreements.invite.remind` | Herinner |
| `crewAgreements.invite.reminded` | De uitnodiging is opnieuw verstuurd naar {email}. |
| `crewAgreements.invite.revoke` | Uitnodiging intrekken |
| `crewAgreements.invite.revoked` | De uitnodiging aan {email} is ingetrokken. |

Een tweede herinnering op dezelfde dag krijgt `status.step.remindLimit`.

### Leverancier toevoegen

| Sleutel | Tekst |
|---|---|
| `crewAgreements.add.title` | Leverancier toevoegen |
| `crewAgreements.add.lead` | Een crew-leverancier is een bedrijf dat mensen aan je levert: wie bij hem in dienst is, en zzp'ers uit zijn netwerk. Na het accepteren kun je bij hem crew aanvragen vanuit Uitvragen van een project. |
| `crewAgreements.add.pilot` | Tijdens de pilot kun je alleen een leverancier toevoegen die al met Kordis werkt en Crew leveren aan heeft. |
| `crewAgreements.add.name` | Naam van het bedrijf |
| `crewAgreements.add.email` | E-mailadres |
| `crewAgreements.add.email.hint` | Van de eigenaar of een planner bij de leverancier. |
| `crewAgreements.add.submit` | Toevoegen |
| `crewAgreements.add.done` | {name} is toegevoegd. Na het accepteren kun je bij {name} crew aanvragen. |
| `crewAgreements.add.noSupplier` | Bij dit e-mailadres hoort geen bedrijf dat met Kordis werkt en Crew leveren aan heeft. |
| `crewAgreements.add.exists` | Dit e-mailadres hoort bij een leverancier die al bij je staat. |
| `crewAgreements.add.self` | Dit e-mailadres hoort bij je eigen onderneming. |

`crewAgreements.add.pilot` staat boven de velden, voor je een adres invult. `crewAgreements.add.noSupplier` is voor de pilot; daarna gaat er een uitnodiging per mail (`mail.crew.supplierInvite`).

### Mijn opdrachtgevers

| Sleutel | Tekst |
|---|---|
| `crewAgreements.clients.pending.title` | Bedrijven die crew bij je willen aanvragen |
| `crewAgreements.clients.pending.row` | {name} heeft je toegevoegd als crew-leverancier |
| `crewAgreements.clients.accept` | Accepteren |
| `crewAgreements.clients.accepted` | {name} kan nu crew bij je aanvragen. |
| `crewAgreements.clients.decline` | Dit is niet voor ons |
| `crewAgreements.clients.declined` | De uitnodiging van {name} is vervallen. |
| `crewAgreements.clients.sees` | {name} ziet de naam van je onderneming en de afspraak die jullie samen hebben. Van je crew alleen de namen die je bij een aanvraag geeft, en of er een vereist certificaat ontbreekt. Niet wat je je crewleden betaalt en niet je afspraken met anderen. |
| `crewAgreements.clients.noAgreement` | Er is nog geen afspraak met {name}. {name} vult in wat jullie hebben besproken, en jij bevestigt het of doet een tegenvoorstel. Tot die tijd staat er bij een aanvraag geen prijs. |
| `crewAgreements.clients.empty.title` | Nog geen opdrachtgevers |
| `crewAgreements.clients.empty.body` | Hier staan de bedrijven die crew bij je aanvragen, met de afspraak die je met elk hebt. Een bedrijf voegt jou toe als leverancier, en daarna accepteer je het hier. |
| `crewAgreements.clients.off` | Crew leveren staat uit. Bedrijven kunnen geen nieuwe crew bij je aanvragen. Wat er was, blijft te lezen. |

Bij `crewAgreements.clients.off` staat voor de eigenaar de link `common.error.cannotHire.link`.

### Leeg, en de stand bij wie inhuurt

| Sleutel | Tekst |
|---|---|
| `crewAgreements.empty.title` | Nog geen crew-leveranciers |
| `crewAgreements.empty.body` | Hier staan de bedrijven die crew aan je leveren, met wat je per rol met elk afspreekt. Voeg een leverancier toe met zijn e-mailadres. |
| `crewAgreements.noAgreement` | Er is nog geen afspraak met {name}. Crew aanvragen kan al, maar dan staat er geen prijs bij de aanvraag. |
| `crewAgreements.fill` | Afspraak invullen |
| `crewAgreements.ending` | Deze afspraak geldt tot en met {date}. Wil je daarna verder, vul dan een nieuwe afspraak in. |
| `crewAgreements.ending.supplier` | Deze afspraak geldt tot en met {date}. Daarna staat er bij een aanvraag van {name} geen prijs, tot er een nieuwe afspraak is. |
| `crewAgreements.expired` | Deze afspraak gold tot en met {date}. Crew aanvragen kan, zonder prijs, tot er een nieuwe afspraak is. |
| `crewAgreements.closed` | Je kunt alles lezen. Een leverancier toevoegen of een nieuwe afspraak maken kan weer als je abonnement loopt. |

`crewAgreements.ending` staat er de laatste maand van de afspraak. Bij `crewAgreements.closed` staat de link `common.error.cannotHire.link`; de knoppen die iets nieuws maken zijn uit. Laden en mislukt gebruiken `common.state.failed.*`.

### Een afspraak (het paneel)

| Sleutel | Tekst |
|---|---|
| `crewAgreements.panel.title` | Afspraak met {name} |
| `crewAgreements.period` | Periode |
| `crewAgreements.rates.title` | Prijs per rol |
| `crewAgreements.rates.role` | Rol |
| `crewAgreements.rates.certificates` | Vereiste certificaten |
| `crewAgreements.rates.certificates.none` | Geen vereiste certificaten |
| `crewAgreements.rates.price` | Prijs |
| `crewAgreements.rates.empty` | Bij de andere rollen is geen prijs afgesproken. Een aanvraag voor zo'n rol heeft geen prijs. |
| `crewAgreements.rates.archived` | Deze rol is gearchiveerd. Hij blijft in de afspraak staan tot die eindigt. |
| `crewAgreements.surcharges.all` | De toeslagen gelden voor alle rollen van deze afspraak. |
| `crewAgreements.surcharges.none` | Geen toeslagen afgesproken. |
| `crewAgreements.note.title` | Opmerking |
| `crewAgreements.ball.you` | Het voorstel ligt bij jou sinds {date}. |
| `crewAgreements.ball.other` | Het voorstel ligt bij {name} sinds {date}. |
| `crewAgreements.noDocument` | Bevestigen is genoeg. Er is geen document om te tekenen: dit is een afspraak tussen twee bedrijven en geen dossier. |
| `crewAgreements.confirmed.note` | Een bevestigde afspraak verandert niet. Wil je iets anders, vervang hem dan door een nieuwe afspraak met een datum van ingang. |
| `crewAgreements.requests.note` | Een aanvraag houdt de prijs die gold toen hij werd verstuurd. Een latere afspraak verandert die niet. |
| `crewAgreements.history.title` | Wie wat voorstelde |
| `crewAgreements.history.declined` | Afgewezen door {name} op {date} om {time} |
| `crewAgreements.history.ended` | Beeindigd door {name} op {date} om {time}. Geldt niet meer vanaf {from}. |
| `crewAgreements.earlier.title` | Eerdere afspraken met {name} |

De periode is `common.period`. De prijs per rol is `terms.summary.rate.hour` of `terms.summary.rate.day`. De toeslagen hebben de kop `terms.surcharge.title`, per soort `terms.surcharge.evening`, `terms.surcharge.night`, `terms.surcharge.weekend` of `terms.surcharge.holiday`, met de waarde uit `terms.summary.surcharge.value.*`. Wie wat voorstelde en bevestigde: `common.attribution.proposed` en `common.attribution.confirmed`. Wat er anders is: `terms.changes.title`, `terms.changes.was`, `terms.changes.becomes`, `terms.changes.empty` en `terms.changes.none`, met als label de rol, de soort toeslag, `crewAgreements.period` of `crewAgreements.note.title`.

### Een afspraak invullen

| Sleutel | Tekst |
|---|---|
| `crewAgreements.form.title` | Afspraak invullen met {name} |
| `crewAgreements.form.context` | Vul in wat jullie hebben besproken. Dit is geen aanbod van jullie aan {name}: het is wat jullie samen hebben afgesproken. {name} bevestigt het of doet een tegenvoorstel. |
| `crewAgreements.form.from` | Gaat in op |
| `crewAgreements.form.until` | Geldt tot en met |
| `crewAgreements.form.from.error` | Kies vandaag of een dag daarna. |
| `crewAgreements.form.until.error` | Kies een dag na de dag van ingang. |
| `crewAgreements.form.rates.title` | Prijs per rol |
| `crewAgreements.form.rates.lead` | De rollen komen uit Onze rollen. Vul een prijs in bij de rollen waarover jullie iets hebben afgesproken. |
| `crewAgreements.form.rates.hint` | Laat leeg als jullie voor deze rol niets hebben afgesproken. Bij een aanvraag staat dan geen prijs. |
| `crewAgreements.form.rates.error` | Vul bij minstens een rol een prijs in. |
| `crewAgreements.form.rates.noRoles` | Je hebt nog geen rollen bij Onze rollen. Maak ze daar eerst, dan staan ze hier. |
| `crewAgreements.form.rates.noRoles.link` | Naar Onze rollen |
| `crewAgreements.form.surcharges.lead` | Een toeslag geldt voor alle rollen van deze afspraak. Laat op Geen staan wat jullie niet hebben afgesproken. |
| `crewAgreements.form.note.hint` | Voor wat hierboven niet past. |
| `crewAgreements.propose` | Voorstel versturen |
| `crewAgreements.proposed` | Je voorstel is verstuurd naar {name}. |

De velden zijn leeg, ook bij een nieuwe afspraak na een oude. Per rol: `terms.rate.amount`, `terms.rate.unit.hour` en `terms.rate.unit.day`, en bij een dag `terms.rate.hoursPerDay` met `terms.rate.hoursPerDay.hint` en `terms.rate.hoursPerDay.error`. Een eenheid zonder bedrag: `terms.amount.error`. De toeslagen zijn die van het formulier voor de afspraken, in de volgorde avond, nacht, weekend, feestdag: `terms.surcharge.title`, `terms.surcharge.evening` (deel A, hoofdstuk 19), `terms.surcharge.night`, `terms.surcharge.weekend`, `terms.surcharge.holiday`, met `terms.surcharge.none`, `terms.surcharge.percent` met `terms.surcharge.percent.hint` en `terms.surcharge.percent.error`, en `terms.surcharge.amount` met `terms.rate.unit.hour` of `terms.rate.unit.day`.

### Voorstel en tegenvoorstel

| Sleutel | Tekst |
|---|---|
| `crewAgreements.proposal.title` | Voorstel van {name} |
| `crewAgreements.confirm` | Bevestigen |
| `crewAgreements.confirm.title` | De afspraak met {name} bevestigen |
| `crewAgreements.confirm.body` | De afspraak geldt van {from} tot en met {to}. Na het bevestigen verandert hij niet meer. Wil je later iets anders, dan maken jullie een nieuwe afspraak met een datum van ingang. |
| `crewAgreements.confirm.replaces` | De afspraak die nu geldt, eindigt op {date}. |
| `crewAgreements.confirm.confirm` | Bevestigen |
| `crewAgreements.confirmed` | De afspraak is bevestigd. {name} krijgt een melding. |
| `crewAgreements.counter` | Tegenvoorstel doen |
| `crewAgreements.counter.title` | Tegenvoorstel aan {name} |
| `crewAgreements.counter.context` | Pas aan wat je anders wilt. {name} ziet precies wat je hebt gewijzigd. |
| `crewAgreements.counter.submit` | Tegenvoorstel versturen |
| `crewAgreements.counter.done` | Je tegenvoorstel is verstuurd naar {name}. |
| `crewAgreements.decline` | Afwijzen |
| `crewAgreements.decline.title` | Het voorstel van {name} afwijzen |
| `crewAgreements.decline.body` | Het voorstel vervalt. Jullie relatie blijft bestaan. Geldt er nu een afspraak, dan blijft die gelden. |
| `crewAgreements.decline.confirm` | Afwijzen |
| `crewAgreements.declined` | Het voorstel is afgewezen. |
| `crewAgreements.turn` | Het voorstel is intussen veranderd. Bekijk het opnieuw. |

### Vervangen en beeindigen

| Sleutel | Tekst |
|---|---|
| `crewAgreements.replace` | Vervangen door een nieuwe afspraak |
| `crewAgreements.replace.title` | Nieuwe afspraak met {name} |
| `crewAgreements.replace.current` | De afspraak die nu geldt |
| `crewAgreements.replace.note` | Vul in wat jullie nu hebben besproken. Na het bevestigen eindigt de afspraak die nu geldt op de dag voor de nieuwe ingaat. |
| `crewAgreements.replaces` | Vervangt de afspraak van {from} tot en met {to} |
| `crewAgreements.end` | Afspraak beeindigen |
| `crewAgreements.end.title` | De afspraak met {name} beeindigen |
| `crewAgreements.end.date` | Geldt niet meer vanaf |
| `crewAgreements.end.date.error` | Kies vandaag of een dag daarna, binnen de periode van de afspraak. |
| `crewAgreements.end.body` | Vanaf die dag geldt de afspraak niet meer voor nieuwe aanvragen. Aanvragen van daarvoor houden hun prijs. |
| `crewAgreements.end.confirm` | Beeindigen |
| `crewAgreements.end.done` | De afspraak is beeindigd vanaf {date}. |

### De relatie beeindigen

| Sleutel | Tekst |
|---|---|
| `crewAgreements.relation.end` | De relatie beeindigen |
| `crewAgreements.relation.end.title` | De relatie met {name} beeindigen |
| `crewAgreements.relation.end.body` | Je kunt geen nieuwe crew meer bij {name} aanvragen. Aanvragen die al lopen, blijven staan. Wat er was, blijft te lezen. |
| `crewAgreements.relation.end.body.supplier` | {name} kan geen nieuwe crew meer bij je aanvragen. Aanvragen die al lopen, blijven staan en beantwoord je zoals nu. Wat er was, blijft te lezen. |
| `crewAgreements.relation.end.confirm` | Relatie beeindigen |
| `crewAgreements.relation.end.done` | De relatie met {name} is beeindigd. |
| `crewAgreements.relation.ended.notice` | Deze relatie is beeindigd door {name} op {date}. |

---

## 7. Aanvragen (J11)

### De pagina

| Sleutel | Tekst |
|---|---|
| `crewRequests.title` | Aanvragen |
| `crewRequests.lead` | De crewaanvragen van bedrijven die jou als leverancier hebben toegevoegd. |
| `crewRequests.clientsLink` | Mijn opdrachtgevers |
| `crewRequests.filter.open` | Open |
| `crewRequests.filter.done` | Afgerond |
| `crewRequests.filter.all` | Alles |
| `crewRequests.filter.client` | Bedrijf |
| `crewRequests.filter.client.all` | Alle bedrijven |
| `crewRequests.filter.period` | Periode |

De periode gebruikt `common.filter.from` en `common.filter.to`.

### Wat op je wacht

| Sleutel | Tekst |
|---|---|
| `crewRequests.waiting.title` | Wat op je wacht |
| `crewRequests.waiting.new` | Nieuwe aanvraag van {orgName} voor {project} |
| `crewRequests.waiting.changed` | {orgName} heeft een shift gewijzigd op {project}. Zeg of je mensen op de nieuwe tijden kunnen. |
| `crewRequests.waiting.signedOff` | {name} heeft zich afgemeld voor {shift} bij {project} |
| `crewRequests.waiting.declined` | {name} heeft zijn klus op {project} afgewezen. De plek is weer open. |
| `crewRequests.waiting.timesDeclined` | {name} kan niet op de nieuwe tijden van {shift} bij {project}. De plek is weer open. |
| `crewRequests.waiting.withdrew` | {name} heeft zich teruggetrokken uit zijn klus op {project}. De plek is weer open. |
| `crewRequests.waiting.cancelled` | {orgName} heeft een plek op {project} ingetrokken waar {name} op staat |
| `crewRequests.waiting.open` | Openen |

### De lijst

| Sleutel | Tekst |
|---|---|
| `crewRequests.col.client` | Bedrijf |
| `crewRequests.col.project` | Project |
| `crewRequests.col.days` | Dagen |
| `crewRequests.col.asked` | Gevraagd |
| `crewRequests.col.state` | Stand |
| `crewRequests.col.agreement` | Vaste afspraak |
| `crewRequests.col.received` | Binnengekomen |
| `crewRequests.row.project` | {project} in {city} |
| `crewRequests.row.asked` | {count} × {role} |
| `crewRequests.state.new` | Nieuw |
| `crewRequests.state.viewed` | Bekeken |
| `crewRequests.state.busy` | Bezig, {filled} van {total} ingevuld |
| `crewRequests.state.answered` | Beantwoord |
| `crewRequests.state.declined` | Afgewezen |
| `crewRequests.state.cancelled` | Ingetrokken |
| `crewRequests.state.expired` | Verlopen |
| `crewRequests.state.changed` | Gewijzigd |
| `crewRequests.state.answered.note` | Elke plek heeft een naam of staat op Niet te leveren. |
| `crewRequests.state.expired.note` | De eerste shift begon voordat er een plek was ingevuld. |
| `crewRequests.state.changed.note` | {orgName} heeft een shift gewijzigd. |

De dagen zijn `shift.days`. Wat er gevraagd is, staat per rol na elkaar: 4 × Stagehand, 2 × Rigger. Vaste afspraak is `common.yes` of `common.no`, zonder prijs. Binnengekomen is een datum.

### Standen

| Sleutel | Tekst |
|---|---|
| `crewRequests.empty.title` | Nog geen aanvragen |
| `crewRequests.empty.body` | Hier komen de aanvragen van bedrijven die jou als crew-leverancier hebben toegevoegd. Zet je crew alvast klaar, dan kun je meteen namen geven. |
| `crewRequests.toCrew` | Naar Mijn crew |
| `crewRequests.noCrew` | Er zijn aanvragen, maar je crew is nog leeg. Voeg eerst de mensen toe die je levert. |
| `crewRequests.off` | Crew leveren staat uit. Nieuwe aanvragen komen niet binnen. Wat er was, blijft te lezen. De eigenaar zet het aan bij Modules en abonnement. |
| `crewRequests.closed` | Je kunt alles lezen. Nieuwe aanvragen komen niet binnen en een crewlid kiezen kan niet. Dat kan weer als je abonnement loopt. |

Bij `crewRequests.off` staat voor de eigenaar de link `common.error.cannotHire.link`, bij `crewRequests.closed` voor iedereen. Laden en mislukt: `common.state.failed.*`. Een filter zonder uitkomst: `common.state.filtered.title` met `common.state.filtered.reset`.

---

## 8. Aanvraag (J12)

### De kop

| Sleutel | Tekst |
|---|---|
| `crewRequests.detail.title` | Aanvraag van {orgName} |
| `crewRequests.detail.project` | {project} in {city} |
| `crewRequests.detail.sentBy` | Verstuurd door {name} op {date} om {time} |
| `crewRequests.detail.message` | Bericht sturen |
| `crewRequests.detail.chat` | Naar de chat |
| `crewRequests.detail.chat.note` | Je leest de chat van het project in Berichten. |

De periode is `common.period`, hoe ver hij is `crewRequests.state.busy`.

### Wat op je wacht

| Sleutel | Tekst |
|---|---|
| `crewRequests.detail.waiting.changed` | {orgName} heeft {shift} gewijzigd |
| `crewRequests.detail.waiting.changed.action` | Bekijk wijziging |
| `crewRequests.detail.waiting.signedOff` | {name} heeft zich afgemeld voor {shift} |
| `crewRequests.detail.waiting.signedOff.action` | Vervanger kiezen |
| `crewRequests.detail.waiting.declined` | {name} heeft zijn klus afgewezen |
| `crewRequests.detail.waiting.declinedPart_one` | {name} kon {count} shift niet |
| `crewRequests.detail.waiting.declinedPart_other` | {name} kon {count} shifts niet |
| `crewRequests.detail.waiting.timesDeclined` | {name} kan niet op de nieuwe tijden van {shift}. De plek is weer open. |
| `crewRequests.detail.waiting.withdrew` | {name} heeft zich teruggetrokken uit zijn klus. De plekken zijn weer open. |
| `crewRequests.detail.waiting.declined.action` | Iemand anders kiezen |
| `crewRequests.detail.waiting.cancelled` | {orgName} heeft een plek ingetrokken waar {name} op staat |
| `crewRequests.detail.waiting.cancelled.action` | Bekijk plek |

De kop is `crewRequests.waiting.title`. `crewRequests.detail.waiting.timesDeclined` en `crewRequests.detail.waiting.withdrew` krijgen de knop `crewRequests.detail.waiting.declined.action`. `crewRequests.detail.waiting.withdrew` is Ik kan toch niet op een geaccepteerde klus. Annuleer je de klus zelf, of zet je iemand anders op de plek, dan staat er niets: dan wees de zzp'er niets af.

### De afspraak

| Sleutel | Tekst |
|---|---|
| `crewRequests.detail.agreement.title` | De afspraak |
| `crewRequests.detail.agreement.body` | Deze prijzen golden toen {orgName} de aanvraag verstuurde. Een latere afspraak verandert ze niet. |
| `crewRequests.detail.agreement.noRate` | Voor deze rol is geen prijs afgesproken. |
| `crewRequests.detail.agreement.none` | Toen {orgName} deze aanvraag verstuurde, was er geen vaste afspraak. Er staat dus geen prijs bij. |
| `crewRequests.detail.agreement.link` | Naar Mijn opdrachtgevers |

De prijs per rol is `terms.summary.rate.hour` of `terms.summary.rate.day`, de toeslagen zoals in het paneel van J10.

### Het bericht en wat er gevraagd is

| Sleutel | Tekst |
|---|---|
| `crewRequests.detail.note.title` | Bericht van {name} |
| `crewRequests.detail.days.title` | Wat er gevraagd is |
| `crewRequests.detail.role.slots_one` | {role}: {count} plek |
| `crewRequests.detail.role.slots_other` | {role}: {count} plekken |
| `crewRequests.detail.role.certificates` | Vereist: {certificates} |
| `crewRequests.detail.role.certificates.none` | Geen vereiste certificaten |
| `crewRequests.detail.role.yours` | Bij jou: {role} |
| `crewRequests.detail.role.yours.choose` | Kies welke rol van jou hierbij hoort |
| `crewRequests.detail.role.yours.label` | Jouw rol bij {role} |
| `crewRequests.detail.role.yours.note` | Deze keuze blijft staan voor de volgende aanvraag van {orgName} met deze rol. |

Een shift is `shift.line` of `shift.line.nextDay`.

### Een plek

| Sleutel | Tekst |
|---|---|
| `crewRequests.slot.choose` | Kies crewlid |
| `crewRequests.slot.signedOff.note` | Wacht op een vervanger |
| `crewRequests.slot.unavailable` | Niet te leveren |
| `crewRequests.slot.notTaken` | {name} kon deze shift niet. De plek is weer open bij jou. |
| `crewRequests.slot.expiring` | Een vereist certificaat verloopt voor of tijdens deze shift |
| `crewRequests.slot.started` | Deze shift is begonnen. De plek kun je niet meer wijzigen of vullen. |
| `crewRequests.slot.menu` | Meer bij deze plek |

De standen van een plek zijn die van Inhuur: `status.slot.open`, `status.slot.awaiting_times` en `status.slot.signed_off`, met `crewRequests.slot.signedOff.note` erbij. Bij een naam staat de soort, `crew.kind.employee` of `crew.kind.worker`. Bij een zzp'er de stand van zijn klus in `status.step.*`. Een ontbrekend certificaat is `status.slot.missing`, een botsing `status.slot.clash`, met `status.slot.clash.ownProject` voor een eigen project en anders `status.slot.clash.busy`.

### Wat het bedrijf ziet, en onderaan

| Sleutel | Tekst |
|---|---|
| `crewRequests.detail.companySees` | {orgName} ziet per plek de naam en of er een vereist certificaat ontbreekt, en niets meer. |
| `crewRequests.detail.declineRest` | De rest kan ik niet leveren |
| `crewRequests.detail.decline` | Aanvraag afwijzen |

### Plekken kiezen

| Sleutel | Tekst |
|---|---|
| `crewRequests.select.hint` | Kies de open plekken die je wilt vullen: een plek, alle plekken van een rol op een dag, of dezelfde plek op alle dagen. |
| `crewRequests.select.role` | Alle open plekken van {role} op deze dag |
| `crewRequests.select.allDays` | Dezelfde plek op alle dagen |
| `crewRequests.select.count_one` | {count} plek gekozen |
| `crewRequests.select.count_other` | {count} plekken gekozen |
| `crewRequests.select.clear` | Keuze wissen |

### Wie (het paneel)

| Sleutel | Tekst |
|---|---|
| `crewRequests.who.title` | Wie zet je op deze plekken |
| `crewRequests.who.roleLink` | Welke rol van jou hoort bij {role} van {orgName}? |
| `crewRequests.who.search` | Zoek op naam |
| `crewRequests.who.filter.role` | Heeft de rol |
| `crewRequests.who.filter.free` | Kan op deze shifts |
| `crewRequests.who.filter.certificates` | Certificaten in orde |
| `crewRequests.who.order` | Op naam |
| `crewRequests.who.kind` | Soort |
| `crewRequests.who.roles` | Rollen |
| `crewRequests.who.certificates` | Certificaten |
| `crewRequests.who.certificates.ok` | In orde |
| `crewRequests.who.certificates.missing` | Ontbreekt: {certificates} |
| `crewRequests.who.certificates.expiring` | Verloopt: {certificates} |
| `crewRequests.who.certificates.notShared` | Niet gedeeld |
| `crewRequests.who.notShared.note` | Deelt een zzp'er zijn paspoort niet met je, dan zie je zijn certificaten zodra hij de klus accepteert. {orgName} ziet zijn naam ook pas dan. |
| `crewRequests.who.availability` | Kan hij |
| `crewRequests.who.clash.own` | Staat op deze tijd al op {project} |
| `crewRequests.who.availabilityLink` | Bekijk beschikbaarheid |
| `crewRequests.who.choose.employee` | Inplannen |
| `crewRequests.who.choose.worker` | Uitnodigen |
| `crewRequests.who.employee.note` | Iemand in dienst staat er meteen op, zonder uitnodiging en zonder dossier. Hij krijgt een melding en ziet de shifts in zijn agenda. |
| `crewRequests.who.worker.note` | Een zzp'er krijgt van jou een klus met dossier en zegt per shift ja of nee. {orgName} ziet zijn naam voor de shifts die hij accepteert. |
| `crewRequests.who.employee.done_one` | {name} staat op {count} shift. {orgName} ziet zijn naam. |
| `crewRequests.who.employee.done_other` | {name} staat op {count} shifts. {orgName} ziet zijn naam. |
| `crewRequests.who.worker.added_one` | {name} krijgt {count} shift erbij op zijn klus en zegt er ja of nee op. |
| `crewRequests.who.worker.added_other` | {name} krijgt {count} shifts erbij op zijn klus en zegt per shift ja of nee. |
| `crewRequests.who.noCrew` | Je crew is nog leeg. Voeg eerst de mensen toe die je levert. |
| `crewRequests.who.filtered_one` | Niemand past bij de filters. Zonder filters is er {count} crewlid. |
| `crewRequests.who.filtered_other` | Niemand past bij de filters. Zonder filters zijn er {count} crewleden. |

De rol staat al gekozen als hij dezelfde naam heeft; de keuze krijgt `crewRequests.detail.role.yours.note`. De soort is `crew.kind.*`, kan hij `shift.availability.free`, `shift.availability.busy` of `shift.availability.unknown`. Een botsing buiten het eigen bedrijf is `status.slot.clash.busy`. Bij `crewRequests.who.noCrew` staat `crewRequests.toCrew`, bij een filter zonder uitkomst `common.state.filtered.reset`. Een zzp'er die crew levert, ziet bij Uitnodigen `app.hire.freeLeft`, of `common.error.cannotHire.freeUsed`. De knoppen zijn die van Inhuur (`team.who.staff.choose`, `team.who.network.choose`): het crewlid in dienst krijgt de melding dat hij is ingepland, de zzp'er een uitnodiging. Heeft de zzp'er onder deze aanvraag al een klus die loopt, en vallen de plekken binnen de dagen van die klus, dan opent Uitnodigen geen Persoon inhuren: de shifts komen op zijn klus, met `crewRequests.who.worker.added_*`. Zo krijgt hij geen tweede klus en geen tweede dossier.

### Een zzp'er inhuren voor de aanvraag

Inhuren opent Persoon inhuren als paneel, met de teksten van deel A hoofdstuk 8, Vanuit een crewaanvraag (`hire.crewRequest.*`), en de shifts van `hire.shifts.*`. Voor iemand in dienst staat er geen melding over leiding en toezicht (J12 open punt 2).

### Niet te leveren en afwijzen

| Sleutel | Tekst |
|---|---|
| `crewRequests.unavailable.action` | Niet te leveren |
| `crewRequests.unavailable.title_one` | {count} plek niet leveren |
| `crewRequests.unavailable.title_other` | {count} plekken niet leveren |
| `crewRequests.unavailable.body` | De plekken komen open in de planning van {orgName}, met een melding. |
| `crewRequests.unavailable.message` | Bericht aan {orgName} |
| `crewRequests.unavailable.confirm` | Niet leveren |
| `crewRequests.unavailable.done_one` | {count} plek staat op Niet te leveren. {orgName} krijgt een melding. |
| `crewRequests.unavailable.done_other` | {count} plekken staan op Niet te leveren. {orgName} krijgt een melding. |
| `crewRequests.declineRest.title` | De rest niet leveren |
| `crewRequests.declineRest.body_one` | Er staat nog {count} plek open. Die komt open in de planning van {orgName}, met een melding. |
| `crewRequests.declineRest.body_other` | Er staan nog {count} plekken open. Die komen open in de planning van {orgName}, met een melding. |
| `crewRequests.declineRest.confirm` | De rest niet leveren |
| `crewRequests.declineRest.done` | De open plekken staan op Niet te leveren. {orgName} krijgt een melding. |
| `crewRequests.decline.title` | De aanvraag van {orgName} afwijzen |
| `crewRequests.decline.body` | Alle plekken komen open in de planning van {orgName}, met een melding. |
| `crewRequests.decline.confirm` | Aanvraag afwijzen |
| `crewRequests.decline.done` | De aanvraag is afgewezen. {orgName} krijgt een melding. |
| `crewRequests.decline.blocked` | Afwijzen kan alleen zolang er niemand op een plek staat. De open plekken zet je op Niet te leveren. |

Het bericht is optioneel (`common.optional`) en staat in alle drie de vensters met `crewRequests.unavailable.message`.

### Een crewlid vervangen

| Sleutel | Tekst |
|---|---|
| `crewRequests.replace` | Vervangen |
| `crewRequests.replace.title` | {name} vervangen |
| `crewRequests.replace.employee` | {name} gaat van deze plekken af en krijgt een melding. |
| `crewRequests.replace.worker` | Deze shifts gaan van de klus van {name} af. Hij krijgt een melding. |
| `crewRequests.replace.workerLast` | Dit zijn de laatste shifts van {name} op deze aanvraag. Vervangen is zijn klus annuleren. |
| `crewRequests.replace.company` | {orgName} ziet de nieuwe naam, met een melding. |
| `crewRequests.replace.confirm` | Vervangen |
| `crewRequests.replace.done` | {name} staat nu op deze plekken. {orgName} krijgt een melding. |

Na `crewRequests.replace` opent Wie; daarna het venster. Bij `crewRequests.replace.workerLast` volgt het venster om te annuleren, `people.cancel.*`.

### Bekijk wijziging

| Sleutel | Tekst |
|---|---|
| `crewRequests.change.title` | {orgName} heeft {shift} gewijzigd |
| `crewRequests.change.who` | Kunnen ze op de nieuwe tijden? |
| `crewRequests.change.body` | Ben je akkoord, dan krijgt iemand in dienst de nieuwe tijden met een melding. Een zzp'er krijgt ze als voorstel: tot hij akkoord geeft, staat zijn plek op Wacht op akkoord over tijden. |
| `crewRequests.change.company` | Tot je antwoordt, ziet {orgName} bij deze plekken Wijziging bij de leverancier. |
| `crewRequests.change.cannot` | Kan iemand niet op de nieuwe tijden, kies dan een ander of zet de plek op Niet te leveren. |
| `crewRequests.change.accept` | Akkoord |
| `crewRequests.change.accept.done` | Je bent akkoord. De nieuwe tijden zijn doorgegeven aan wie erop staat. |

De oude en de nieuwe tijden staan naast elkaar met `terms.changes.was` en `terms.changes.becomes`, per crewlid `shift.availability.*`.

### Vervanger kiezen

| Sleutel | Tekst |
|---|---|
| `crewRequests.signedOff.title` | Vervanger voor {shift} |
| `crewRequests.signedOff.body` | {name} heeft zich afgemeld. De filters Heeft de rol, Kan op deze shifts en Certificaten in orde staan aan. De lijst staat op naam. Jij kiest. |
| `crewRequests.signedOff.company` | {orgName} ziet Afgemeld bij de plek tot je een vervanger kiest, en daarna de nieuwe naam. |

### Bekijk plek

| Sleutel | Tekst |
|---|---|
| `crewRequests.cancelled.title` | {orgName} heeft deze plek ingetrokken |
| `crewRequests.cancelled.body` | {name} staat er nog op. Jij bent zijn opdrachtgever, dus zijn klus loopt door tot jij er iets aan doet. Haal de shift van zijn klus af, of annuleer de klus als het zijn laatste shift is. |
| `crewRequests.cancelled.removeShift` | Shift van de klus halen |
| `crewRequests.cancelled.removeShift.done` | De shift is van de klus van {name} af. Hij krijgt een melding. |
| `crewRequests.cancelled.cancelJob` | Klus annuleren |

`crewRequests.cancelled.cancelJob` opent het venster `people.cancel.*`.

### Standen

| Sleutel | Tekst |
|---|---|
| `crewRequests.detail.cancelled` | {orgName} heeft deze aanvraag ingetrokken. Alles blijft te lezen. |
| `crewRequests.detail.expired` | Deze aanvraag is verlopen: de eerste shift begon voordat er een plek was ingevuld. |
| `crewRequests.detail.declined` | Afgewezen door {name} op {date} om {time} |
| `crewRequests.blocked.off` | Crew leveren staat uit. Een crewlid kiezen kan niet. |

Bij ingetrokken staat `common.attribution.withdrawn`. Na opzeggen zeggen de knoppen `common.error.cannotHire.cancelled` of `common.error.cannotHire.pilotEnded`, met `common.error.cannotHire.link`. Laden en mislukt: `common.state.failed.*`, niet gevonden: `common.error.notFound`.

---

## 9. Mijn crew (J13)

### De pagina

| Sleutel | Tekst |
|---|---|
| `crew.title` | Mijn crew |
| `crew.tab.crew` | Crew |
| `crew.tab.availability` | Beschikbaarheid |
| `crew.add` | Crewlid toevoegen |
| `crew.search` | Zoek op naam |
| `crew.filter.role` | Rol |
| `crew.filter.role.all` | Alle rollen |
| `crew.filter.kind` | Soort |
| `crew.filter.kind.all` | Iedereen |
| `crew.filter.certificate` | Certificaat |
| `crew.filter.certificate.all` | Alle certificaten |
| `crew.filter.certificate.note_one` | {count} crewlid deelt zijn paspoort niet met je en staat er daarom niet bij. |
| `crew.filter.certificate.note_other` | {count} crewleden delen hun paspoort niet met je en staan er daarom niet bij. |
| `crew.kind.employee` | In dienst |
| `crew.kind.worker` | Zzp'er |

### De lijst

| Sleutel | Tekst |
|---|---|
| `crew.col.name` | Naam |
| `crew.col.kind` | Soort |
| `crew.col.roles` | Rollen |
| `crew.col.certificates` | Certificaten |
| `crew.col.next` | Volgende inzet |
| `crew.row.roles.none` | Nog geen rol |
| `crew.row.certificates.notShared` | Niet gedeeld |
| `crew.row.next.none` | Geen komende inzet |
| `crew.row.invited` | Uitgenodigd op {date} |

Bij een zzp'er staat zijn onderneming onder de naam, uit de kaart. De volgende inzet is een datum. De tekens bij certificaten zijn die van Eigen personeel: `network.row.expiring`, `staff.row.expired` en `staff.row.missing`.

### Uitnodigingen die openstaan

| Sleutel | Tekst |
|---|---|
| `crew.pending.title` | Uitnodigingen die openstaan |
| `crew.pending.sent` | Verstuurd op {date} |
| `crew.pending.remind` | Herinner |
| `crew.pending.reminded` | De uitnodiging is opnieuw verstuurd naar {email}. |
| `crew.pending.revoke` | Uitnodiging intrekken |
| `crew.pending.revoked` | De uitnodiging aan {email} is ingetrokken. |

Per uitnodiging de naam, het e-mailadres, `crew.kind.*` en de rollen. Een tweede herinnering op dezelfde dag: `status.step.remindLimit`.

### Crewlid toevoegen

| Sleutel | Tekst |
|---|---|
| `crew.add.title` | Crewlid toevoegen |
| `crew.add.lead` | Een crewlid is iemand die bij je in dienst is, of een zzp'er uit je netwerk. Uit je crew kies je bij een aanvraag. |
| `crew.add.way` | Wie voeg je toe |
| `crew.add.way.staff` | Uit Eigen personeel |
| `crew.add.way.staff.note` | Een medewerker van je onderneming. Hij blijft medewerker en kan ook op je eigen projecten staan. |
| `crew.add.way.staff.empty` | Je hebt nog geen medewerkers. |
| `crew.add.way.network` | Uit je netwerk |
| `crew.add.way.network.note` | Een zzp'er met wie je een relatie hebt. Hij blijft zelfstandig: bij elke inzet krijgt hij een klus met dossier en zegt hij per shift ja of nee. |
| `crew.add.way.network.empty` | Er staat nog geen zzp'er in je netwerk. |
| `crew.add.way.new` | Iemand nieuw |
| `crew.add.way.new.note` | Je stuurt een uitnodiging. Na het accepteren staat hij in je crew, met de rollen die je hier kiest. |
| `crew.add.search` | Zoek op naam |
| `crew.add.name` | Naam |
| `crew.add.email` | E-mailadres |
| `crew.add.kind` | Hoe werkt hij voor je |
| `crew.add.kind.employee` | In dienst bij je onderneming |
| `crew.add.kind.employee.note` | Hij krijgt een uitnodiging als crewlid. Daarmee hoort hij bij je onderneming, maar ziet hij alleen zijn eigen shifts, zijn paspoort, wat hij moet tekenen en Berichten. |
| `crew.add.kind.worker` | Zzp'er met een eigen onderneming |
| `crew.add.kind.worker.note` | Hij krijgt een uitnodiging om kennis te maken. Na het accepteren staan jullie in elkaars netwerk en staat hij in je crew. |
| `crew.add.kind.hint` | Kordis vraagt dit niet na. Kies wat klopt. |
| `crew.add.roles` | Rollen |
| `crew.add.roles.hint` | Uit Onze rollen, of een nieuwe rol met alleen een naam. Je kunt ze later wijzigen. |
| `crew.add.roles.pending` | De rollen gelden na het accepteren. |
| `crew.add.roles.new` | Een nieuwe rol |
| `crew.add.roles.new.hint` | Een naam is genoeg. De rest vul je later in bij Onze rollen. |
| `crew.add.submit` | Toevoegen |
| `crew.add.done` | {name} staat in je crew. |
| `crew.add.silent` | {name} krijgt hier geen bericht van. Hij hoort het als hij op een shift komt. |
| `crew.add.invite` | Uitnodiging versturen |
| `crew.add.invited` | De uitnodiging is verstuurd naar {email}. |
| `crew.add.exists` | {name} staat al in je crew. |
| `crew.add.email.exists` | Dit e-mailadres hoort al bij iemand in je crew. |
| `crew.add.email.member` | Dit e-mailadres hoort al bij je onderneming. Is hij medewerker, kies hem dan bij Uit Eigen personeel. |
| `crew.add.email.network` | Deze zzp'er staat al in je netwerk. Kies hem bij Uit je netwerk. |
| `crew.add.self` | Dit is je eigen e-mailadres. |

`crew.add.submit` is voor Uit Eigen personeel en Uit je netwerk, `crew.add.invite` voor Iemand nieuw. Een ongeldig adres: `common.field.email`.

### Rollen kiezen

| Sleutel | Tekst |
|---|---|
| `crew.roles.choose` | Rollen kiezen |
| `crew.roles.title` | Rollen van {name} |
| `crew.roles.lead` | Uit Onze rollen, of een nieuwe rol met alleen een naam. Een wijziging geldt voor aanvragen die hierna komen. |
| `crew.roles.staff` | Dit zijn ook zijn rollen bij Eigen personeel. |
| `crew.roles.saved` | De rollen van {name} zijn opgeslagen. |

Een nieuwe rol: `crew.add.roles.new` met `crew.add.roles.new.hint`. Opslaan: `common.save`.

### Uit de crew halen

| Sleutel | Tekst |
|---|---|
| `crew.remove` | Uit de crew halen |
| `crew.remove.title` | {name} uit de crew halen |
| `crew.remove.body` | Je kunt {name} daarna niet meer kiezen bij een aanvraag. Wat er was, blijft te lezen. |
| `crew.remove.staff` | {name} blijft medewerker van je onderneming. |
| `crew.remove.worker` | {name} blijft in je netwerk. |
| `crew.remove.upcoming_one` | {name} staat nog op {count} komende shift. Daar blijft hij staan tot je hem in de aanvraag vervangt. |
| `crew.remove.upcoming_other` | {name} staat nog op {count} komende shifts. Daar blijft hij staan tot je hem in de aanvragen vervangt. |
| `crew.remove.access` | Ook de toegang van {name} tot {orgName} intrekken |
| `crew.remove.access.hint` | {name} is crewlid. Zonder toegang kan hij niet meer bij {orgName} in Kordis. Zijn eigen account houdt hij. |
| `crew.remove.access.other` | {name} is crewlid en houdt zijn toegang tot {orgName}. De eigenaar kan die intrekken bij Team en rollen. |
| `crew.remove.confirm` | Uit de crew halen |
| `crew.remove.done` | {name} staat niet meer in je crew. |

Onder `crew.remove.upcoming_one` en `crew.remove.upcoming_other` staan de shifts, elk met `shift.line`. `crew.remove.access` is een vinkje voor de eigenaar, `crew.remove.access.other` de regel voor een planner.

### Standen

| Sleutel | Tekst |
|---|---|
| `crew.empty.title` | Nog niemand in je crew |
| `crew.empty.body` | Hier staan de mensen die je levert: wie bij je in dienst is en zzp'ers uit je netwerk, met hun rollen. Uit deze lijst kies je bij een aanvraag. |
| `crew.crewRole.note` | {name} is crewlid. Hij werkt via jou bij andere bedrijven en staat niet bij Eigen personeel. Wil je hem ook op eigen projecten, dan geeft de eigenaar hem de rol medewerker bij Team en rollen. |
| `crew.off` | Crew leveren staat uit. Je kunt alles lezen, maar geen crewlid toevoegen of kiezen. De eigenaar zet het aan bij Modules en abonnement. |
| `crew.closed` | Je kunt je crew lezen. Een crewlid toevoegen kan weer als je abonnement loopt. |

Bij `crew.off` staat voor de eigenaar `common.error.cannotHire.link`, bij `crew.closed` voor iedereen. Laden en mislukt: `common.state.failed.*`. Een filter zonder uitkomst: `common.state.filtered.title` met `common.state.filtered.reset`.

---

## 10. Crewlid (J14)

### De kop

| Sleutel | Tekst |
|---|---|
| `crew.member.business` | Onderneming: {business} |
| `crew.member.email` | E-mailadres |
| `crew.member.phone` | Telefoonnummer |
| `crew.member.since` | In je crew sinds {date} |

De titel is de naam. Daarbij `crew.kind.*` en de knop `crew.roles.choose`.

### Rollen en certificaten

| Sleutel | Tekst |
|---|---|
| `crew.member.roles.title` | Rollen |
| `crew.member.roles.requires` | Vraagt: {certificates} |
| `crew.member.roles.requires.none` | Vraagt geen certificaten |
| `crew.member.roles.empty` | Nog geen rollen. Kies ze met Rollen kiezen. |
| `crew.member.certificates.title` | Certificaten |
| `crew.member.certificates.missing` | Voor {role} ontbreekt {certificate}. |
| `crew.member.certificates.none` | Nog geen certificaten. |
| `crew.member.certificates.notShared` | {name} deelt zijn paspoort niet met je. Je ziet zijn certificaten tijdens een klus bij jou. |

De stand van een certificaat heeft de woorden van het paspoort: `status.certificate.valid`, `status.certificate.no_expiry`, `status.certificate.expiring`, `status.certificate.expired`. `crew.member.certificates.notShared` is voor een zzp'er; voor iemand in dienst die niet deelt staat `staff.panel.certificates.notShared`.

### Beschikbaarheid en inzet

| Sleutel | Tekst |
|---|---|
| `crew.member.availability.title` | Beschikbaarheid |
| `crew.member.availability.lead` | De komende weken. |
| `crew.member.availability.all` | Bekijk de beschikbaarheid van je crew |
| `crew.member.deployments.title` | Inzet |
| `crew.member.deployments.upcoming` | Komend |
| `crew.member.deployments.past` | Geweest |
| `crew.member.deployments.empty` | {name} is nog niet ingezet. |
| `crew.member.deployment.row` | {orgName}, {project} |
| `crew.member.deployment.open` | Bekijk de aanvraag |
| `crew.member.deployment.dossier` | Dossier |

De kalender gebruikt de woorden en de uitleg van J15: `shift.availability.*`, `crew.availability.deployed` en `crew.availability.legend.*`. Per inzet `shift.days` en `shift.role`, met de stand: bij iemand in dienst `status.slot.*`, bij een zzp'er `status.step.*`.

### De afspraak met een zzp'er

| Sleutel | Tekst |
|---|---|
| `crew.member.agreement.title` | Vaste afspraak |
| `crew.member.agreement.yes` | Je hebt een vaste afspraak met {name}. |
| `crew.member.agreement.none` | Je hebt geen vaste afspraak met {name}. |
| `crew.member.agreement.link` | Naar de afspraken met {name} |

### Standen

| Sleutel | Tekst |
|---|---|
| `crew.member.pending` | {name} heeft de uitnodiging nog niet geaccepteerd. De rollen gelden na het accepteren. |
| `crew.member.left` | Niet meer in je crew sinds {date}. Wat er was, blijft te lezen. |
| `crew.member.left.connectionEnded` | De relatie met {name} is beeindigd op {date}. Hij staat niet meer in je crew. Zijn klussen blijven zoals ze zijn. |
| `crew.member.left.noAccess` | {name} heeft sinds {date} geen toegang meer tot je onderneming. Hij staat niet meer in je crew. |

Bij een uitnodiging `crew.pending.remind` en `crew.pending.revoke`, beschikbaarheid `shift.availability.unknown`. Onderaan `crew.remove`. Crew leveren uit: `crew.off`; na opzeggen: `crew.closed`. Laden en mislukt: `common.state.failed.*`, niet gevonden: `common.error.notFound`.

---

## 11. Beschikbaarheid van de crew (J15)

### De pagina

| Sleutel | Tekst |
|---|---|
| `crew.availability.title` | Beschikbaarheid van je crew |
| `crew.availability.view.label` | Weergave |
| `crew.availability.view.week` | Week |
| `crew.availability.view.month` | Maand |
| `crew.availability.previous` | Vorige |
| `crew.availability.next` | Volgende |
| `crew.availability.today` | Vandaag |
| `crew.availability.request` | De dagen van de aanvraag van {orgName} |
| `crew.availability.request.back` | Terug naar de aanvraag |

De tabs zijn `crew.tab.crew` en `crew.tab.availability`, de filters `crew.filter.role` en `crew.filter.kind`.

### Het raster

| Sleutel | Tekst |
|---|---|
| `crew.availability.grid.person` | Crewlid |
| `crew.availability.deployed` | Ingezet |
| `crew.availability.deployed.at` | Ingezet bij {orgName} |
| `crew.availability.deployed.own` | Ingezet op {project} |
| `crew.availability.cell` | {name} op {date}: {state} |
| `crew.availability.legend.free` | Kan: er staat niets in de weg. Je kunt hem vragen. Een zzp'er zegt daarna zelf ja of nee op zijn klus. |
| `crew.availability.legend.busy` | Bezet: hij kan niet. Waarom staat er niet. |
| `crew.availability.legend.unknown` | Onbekend: Kordis weet niet of hij kan. |
| `crew.availability.legend.deployed` | Ingezet: hij staat op een aanvraag van jou, of op een eigen project. |
| `crew.availability.perShift` | Hier staat per dag of iemand kan. In een aanvraag kijkt Kordis per shift. |
| `crew.availability.total.title` | Kunnen op deze dag |
| `crew.availability.total.row` | {role}: {count} |
| `crew.availability.day.none` | Niemand |

Een cel is `shift.availability.free`, `shift.availability.busy`, `shift.availability.unknown` of `crew.availability.deployed`; bij ingezet is `crew.availability.deployed.at` of `crew.availability.deployed.own` de link. Op een telefoon staan per dag drie korte lijsten met dezelfde woorden als kop, en `crew.availability.day.none` als een lijst leeg is.

### Standen

| Sleutel | Tekst |
|---|---|
| `crew.availability.empty.title` | Nog niemand in je crew |
| `crew.availability.empty.body` | Zet eerst je mensen in je crew. Dan zie je hier wie wanneer kan. |
| `crew.toCrew` | Naar Mijn crew |

Crew leveren uit: `crew.off`; na opzeggen: `crew.closed`. Laden en mislukt: `common.state.failed.*`.

---

## 12. Uitnodiging accepteren, met Planning (D1)

De rol crew heet Crewlid. D1 leest de naam en wat hij kan uit `common.role.*`, zoals bij de andere rollen; `invite.member.role` zet de naam in kleine letters.

| Sleutel | Tekst |
|---|---|
| `common.role.crew` | Crewlid |
| `common.role.crew.can` | Zijn eigen shifts in de agenda, zijn paspoort, wat hij moet tekenen en Berichten. |
| `invite.member.crew` | {orgName} levert crew aan andere bedrijven. Als crewlid zet {orgName} je op shifts bij projecten van die bedrijven. Je ziet je shifts in je agenda. |
| `invite.member.crew.passport` | Na het accepteren vul je je paspoort met je certificaten. |

Met Planning ziet een onderneming de certificaten van een medewerker of crewlid als hij zijn paspoort deelt (J6, J14, ARCHITECTUUR 3.89). De zin voor wie zelf zzp'er is, klopt dan niet meer helemaal:

| Sleutel | Tekst | Vervangt bij de bouw |
|---|---|---|
| `common.role.employee.can.planning` | Zijn eigen shifts in de agenda, wat hij moet tekenen en Berichten. | `common.role.employee.can` |
| `invite.member.ownBusiness.planning` | Je eigen klussen blijven van jou en {orgName} ziet ze niet. Je paspoort ziet {orgName} alleen als je het deelt. | `invite.member.ownBusiness` |

---

## 13. Team en rollen, met Planning (H3)

| Sleutel | Tekst |
|---|---|
| `settings.team.invite.employee` | Een medewerker is bij jullie in dienst. Een zzp'er nodig je niet hier uit, maar in je netwerk: met hem maak je een klus en een dossier. |
| `settings.team.invite.workRoles` | Rollen op het werk |
| `settings.team.invite.workRoles.hint` | Uit Onze rollen. Ze gelden na het accepteren, en je wijzigt ze later bij Eigen personeel. |
| `settings.team.invite.crew` | Een crewlid nodig je uit bij Mijn crew, met zijn rollen op het werk. |
| `settings.team.invite.crew.link` | Naar Mijn crew |
| `settings.team.crew.row` | Werkt via jullie bij andere bedrijven |
| `settings.team.role.crew` | {name} blijft in je crew, met zijn rollen op het werk. |
| `settings.team.remove.crew` | {name} is crewlid. Na het intrekken staat hij niet meer in je crew. |
| `settings.team.remove.crewShifts_one` | {name} is crewlid en staat nog op {count} komende shift bij een aanvraag. Daar blijft hij staan tot hij in de aanvraag wordt vervangen. Na het intrekken staat hij niet meer in je crew. |
| `settings.team.remove.crewShifts_other` | {name} is crewlid en staat nog op {count} komende shifts bij een aanvraag. Daar blijft hij staan tot hij in de aanvraag wordt vervangen. Na het intrekken staat hij niet meer in je crew. |
| `settings.team.rights.crew` | Een crewlid ziet alleen zijn eigen shifts, zijn paspoort, wat hij moet tekenen en Berichten. Niets van de onderneming. |
| `settings.team.rights.row.crewAgreements` | Afspraken met crew-leveranciers |
| `settings.team.rights.row.crewSupply` | Crew leveren: aanvragen beantwoorden en crew beheren |
| `settings.team.rights.row.crewInvite` | Een crewlid uitnodigen |

De rechten van Planning in de tabel, in de volgorde van E00 1. Een uitvraag vanuit een project valt onder `settings.team.rights.row.request`, de afspraken en crew leveren onder de drie rijen hierboven:

| Sleutel | Tekst |
|---|---|
| `settings.team.rights.row.days` | Dagen en shifts van een project aanpassen |
| `settings.team.rights.row.plan` | Inplannen, uitnodigen en plekken leegmaken in Inplannen |
| `settings.team.rights.row.crewRequest` | Crew aanvragen bij een leverancier |
| `settings.team.rights.row.confirmPlanning` | Planning bevestigen |
| `settings.team.rights.row.planBoard` | Het planbord zien |
| `settings.team.rights.row.staff` | Eigen personeel zien |
| `settings.team.rights.row.staffRoles` | Een medewerker de rollen van het bedrijf geven |
| `settings.team.rights.row.rate` | Het interne uurtarief zien en aanpassen |
| `settings.team.rights.row.chat` | De chat van een project |
| `settings.team.rights.row.messages` | Berichten |
| `settings.team.rights.row.lookback` | Terugblik invullen en lezen |
| `settings.team.rights.row.ownShifts` | Eigen shifts zien en zich afmelden |
| `settings.team.rights.onProject` | Als hij erop staat |

In de lijst staat bij een crewlid de rol `common.role.crew`, met `settings.team.crew.row` eronder. `settings.team.invite.crew` staat in het venster Collega uitnodigen als Crew leveren aan staat. `settings.team.role.crew` staat bij het wijzigen van de rol van een crewlid, `settings.team.remove.crew` en `settings.team.remove.crewShifts_*` onder `settings.team.remove.body`. De drie rijen van Wat een rol mag hebben ja voor eigenaar en planner en nee voor projectleider en medewerker (E00 1), met `settings.team.rights.yes` en `settings.team.rights.no`; `settings.team.rights.crew` staat onder de tabel. `settings.team.rights.onProject` staat in de rij van de chat bij de medewerker (E00 1).

| Sleutel | Tekst | Vervangt bij de bouw |
|---|---|---|
| `settings.team.empty.worker.planning` | Een collega is iemand die meewerkt in je onderneming: in je administratie, of bij je in dienst als medewerker of crewlid. Niet iemand die je inhuurt. | `settings.team.empty.worker` |

---

## 14. Modules en abonnement, met Planning (H4)

Het blok Crew leveren staat onder `settings.modules.have` als het aan staat en onder `settings.modules.more` als het uit staat, voor een zzp'er na Zelf mensen inhuren.

| Sleutel | Tekst |
|---|---|
| `settings.modules.crew.title` | Crew leveren |
| `settings.modules.crew.body` | Je levert mensen aan bedrijven die bij je aanvragen: wie bij je in dienst is, en zzp'ers uit je netwerk. Ook als zzp'er die werk regelt voor een groep andere zzp'ers. Het hoort bij de kern en heeft geen eigen prijs. |
| `settings.modules.crew.enable` | Aanzetten |
| `settings.modules.crew.confirm.title` | Crew leveren aanzetten |
| `settings.modules.crew.confirm.body` | In je menu komt de groep Crew leveren, met Aanvragen en Mijn crew. Bedrijven die jou als leverancier toevoegen, kunnen dan crew bij je aanvragen. Bij Netwerk zie je op de tab Afspraken met crew-leveranciers ook Mijn opdrachtgevers. |
| `settings.modules.crew.confirm.noTerms` | Er komt geen nieuw akkoord bij. De verwerkersovereenkomst geldt al. |
| `settings.modules.crew.done` | Crew leveren staat aan. |
| `settings.modules.crew.on` | Bedrijven die jou als leverancier toevoegen, kunnen crew bij je aanvragen. |
| `settings.modules.crew.disable` | Uitzetten |
| `settings.modules.crew.disable.note` | Nieuwe aanvragen komen dan niet meer binnen. Wat er was, blijft te lezen, en de groep Crew leveren blijft in je menu. |
| `settings.modules.crew.disable.blocked` | Dit kan niet zolang er een aanvraag openstaat, of iemand van je crew op een shift staat die nog moet komen. |
| `settings.modules.crew.disabled` | Crew leveren staat uit. |
| `settings.modules.crew.off` | Nieuwe aanvragen komen niet binnen. Wat er was, blijft te lezen. |
| `settings.modules.crew.needsHiring` | Crew leveren kan als Zelf mensen inhuren aanstaat. |
| `settings.modules.crew.needsHiring.action` | Zelf mensen inhuren aanzetten |
| `settings.modules.crew.closed` | Alles van Crew leveren blijft te lezen. Nieuwe aanvragen komen niet binnen. |
| `settings.modules.hire.disable.crew` | Zet eerst Crew leveren uit. Daarna kun je Zelf mensen inhuren uitzetten. |

De bevestiging volgt Zelf mensen inhuren: `settings.modules.crew.confirm.title`, `settings.modules.crew.confirm.body` en `settings.modules.crew.confirm.noTerms`, met de knop `settings.modules.crew.enable`. Staat het aan: `settings.modules.crew.done` als melding, daarna `settings.modules.crew.on` met de knop `settings.modules.crew.disable` en `settings.modules.crew.disable.note`. Staat het weer uit: `settings.modules.crew.disabled` met `settings.modules.crew.off` en de knop `settings.modules.crew.enable`. `settings.modules.crew.needsHiring` is voor een zzp'er zonder Zelf mensen inhuren, in plaats van de knop. `settings.modules.hire.disable.crew` staat bij Uitzetten van Zelf mensen inhuren zolang Crew leveren aan staat. Na opzeggen staat er `settings.modules.crew.closed`, zonder knop. Tijdens de pilot is er geen verschil.

---

## 15. Na te lopen

1. **De rol Crewlid in de code.** `common.role.crew` moet in `mailShared` van `scripts/texts.mjs`, en `roles.ts` wijst crew nu nog naar `common.role.employee`.
2. **Een nieuwe leverancier uitnodigen** (`mail.crew.supplierInvite`) gaat niet tijdens de pilot. Waar de knop heen gaat, kiest de stap die hem bouwt (ARCHITECTUUR 3.90).
3. **De uitleg in Meldingsvoorkeuren.** De drie nieuwe groepen hebben een regel uitleg, de vijf groepen die er al zijn niet. Kies bij de bouw of ze er allemaal een krijgen.
4. **De rol bij een naam in de chat** is de rol op het project. J4 8 zegt dat de zzp'er geen rollen in het bedrijf ziet.
5. **Een bericht bij Niet te leveren of Afwijzen** staat op de pagina van de aanvraag, niet in de mail: niet elke afwijzing heeft een bericht.
6. **Twee keer opdrachtgevers.** Een zzp'er die crew levert, heeft Opdrachtgevers (F9) in zijn menu en de tab Mijn opdrachtgevers in J10. Bij de bouw kijken of dat samen kan.
7. **De kennismaking en de crew.** D5 en `mail.intro.toWorker` noemen de crew niet, terwijl een zzp'er via D5 in de crew van een leverancier komt. Een zin erbij kan bij de bouw van J13.
8. **Elke soort melding uit G3 10 heeft een zin in hoofdstuk 4**, en elke melding die ook mailt, een mail in TEKSTEN-MAILS 8b. Komt er een soort bij, dan beide.
9. **De meldingen van hoofdstuk 16.** `notification.crewAsk.returned` en `notification.crewAsk.closed` zijn nieuwe soorten. Ze horen in G3 10 en, als ze mailen, in TEKSTEN-MAILS onder `mail.ask.*` (punt 8).
10. **Waar de zzp'er instemt met delen** (`crewAsk.share.*`). Er is nog geen plek voor; het voorstel is F9 (J13 open punt 1).

---

## 16. Uitvragen, bij de leverancier (U.1, 27-12)

Sinds het ontwerp Uitvragen (ARCHITECTUUR 3.135) is een aanvraag het deel van een leverancier in een uitvraag van een bedrijf (J16). De pagina's en de routes blijven: Aanvragen (J11), Aanvraag (J12), Mijn crew (J13), Crewlid (J14) en Mijn opdrachtgevers (J10). Naamruimte `crewAsk`, met de meldingen onder `notification.crewAsk`. Wat hier niet staat, blijft zoals in hoofdstuk 4 en 6 tot en met 10. De teksten van het bedrijf staan onder `ask.*` in deel A, die van de zzp'er die antwoordt onder `askAnswer.*`, de mails onder `mail.ask.*` in TEKSTEN-MAILS.

### Meldingen

Voor eigenaar en planner van de leverancier, naar de aanvraag (J12), in de groep Crew leveren. Een nieuwe uitvraag blijft `notification.crewRequest.received`, plekken bijvragen `notification.crewRequest.more`. Geen prijs en geen uitkomst.

| Sleutel | Tekst |
|---|---|
| `notification.crewAsk.returned` | {orgName} stuurt {name} terug voor {projectName}. De plek is weer open |
| `notification.crewAsk.closed` | {orgName} heeft de uitvraag voor {projectName} gesloten |

### Aanvragen (J11)

De lijst houdt de sleutels van hoofdstuk 7. Erbij komen de dag voor antwoord, het aantal voorkeuren en de stand Gesloten.

| Sleutel | Tekst |
|---|---|
| `crewAsk.list.lead` | De aanvragen van bedrijven die jou als leverancier hebben toegevoegd: jouw deel van hun uitvraag. |
| `crewAsk.list.col.feedback` | Antwoord voor |
| `crewAsk.list.row.preferred_one` | {count} voorkeur |
| `crewAsk.list.row.preferred_other` | {count} voorkeuren |
| `crewAsk.state.closed` | Gesloten |
| `crewAsk.state.closed.note` | {orgName} heeft de uitvraag gesloten. Wat je gaf, blijft staan. |
| `crewAsk.waiting.more` | {orgName} vraagt plekken bij voor {project} |
| `crewAsk.waiting.returned` | {orgName} stuurt {name} terug voor {shift} bij {project}. De plek is weer open. |

Antwoord voor is een datum, alleen bij een open aanvraag. Het aantal voorkeuren staat achter Wat er gevraagd is. In Wat op je wacht krijgen `crewAsk.waiting.more` en `crewAsk.waiting.returned` de knop `crewRequests.waiting.open`.

### De aanvraag (J12)

In de kop, boven Wat er gevraagd is, en per rol op een shift. Een shift van een hele dag heeft geen tijden.

| Sleutel | Tekst |
|---|---|
| `crewAsk.detail.lead` | Zet per plek een naam uit je crew, of zet de plek op Niet te leveren. {orgName} ziet een naam meteen op de plek. |
| `crewAsk.detail.feedback` | {orgName} wil antwoord voor {date} |
| `crewAsk.detail.feedback.past` | {orgName} vroeg antwoord voor {date}. Je kunt nog antwoorden zolang de uitvraag open is. |
| `crewAsk.line.wholeDay` | Hele dag |
| `crewAsk.line.wholeDay.note` | {orgName} vraagt deze rol voor de hele dag, zonder tijden. De tijden spreken jullie samen af. |
| `crewAsk.line.available` | Van je crew kan {free} van {total} |
| `crewAsk.line.available.none` | Niemand van je crew met deze rol kan op deze shift |
| `crewAsk.companySees` | {orgName} ziet per plek de naam en of er een vereist certificaat ontbreekt. Van een zzp'er pas als hij zijn klus accepteerde. Niet of iemand in dienst is of zzp'er, geen prijs en geen contactgegevens. |
| `crewAsk.detail.closed` | {orgName} heeft deze uitvraag gesloten op {date}. Wat je gaf, blijft staan. Open plekken en voorkeuren kun je niet meer vullen of bevestigen. |

`crewAsk.line.available` telt de crewleden met de rol bij deze rol van het bedrijf (`crewRequests.detail.role.yours`). `crewAsk.line.wholeDay` staat waar anders de tijden staan. `crewAsk.companySees` vervangt `crewRequests.detail.companySees`, `crewAsk.detail.closed` vervangt `crewRequests.detail.cancelled`; daarbij staat `common.attribution.withdrawn` niet meer.

### Een voorkeur

Het bedrijf kan bij het uitvragen namen uit je crew aanwijzen als voorkeur, als je je crew voor dat bedrijf zichtbaar zette (J10). Een voorkeur staat op de plek tot je hem bevestigt of er een ander op zet. Hij is nog geen naam op de plek.

| Sleutel | Tekst |
|---|---|
| `crewAsk.preferred.label` | Voorkeur van {orgName}: {name} |
| `crewAsk.preferred.note` | {orgName} wees {name} aan als voorkeur. Jij kiest wie je levert. |
| `crewAsk.preferred.confirm` | Bevestigen |
| `crewAsk.preferred.other` | Iemand anders |
| `crewAsk.preferred.busy` | {name} kan niet op deze shift. Bevestig je toch, of kies je iemand anders? |
| `crewAsk.preferred.unknown` | Kordis weet niet of {name} op deze shift kan. |
| `crewAsk.preferred.left` | {name} staat niet meer in je crew. Kies iemand anders. |
| `crewAsk.preferred.notShared` | {name} deelt zijn naam niet meer met je opdrachtgevers. Je kunt hem nog steeds zelf kiezen. |
| `crewAsk.preferred.confirmAll` | Alle voorkeuren bevestigen |
| `crewAsk.preferred.confirmAll.title_one` | {count} voorkeur bevestigen |
| `crewAsk.preferred.confirmAll.title_other` | {count} voorkeuren bevestigen |
| `crewAsk.preferred.confirmAll.body` | Wie bij je in dienst is, staat er meteen op. Voor elke zzp'er opent daarna Persoon inhuren, een voor een. Een voorkeur die niet kan op de shift, of die niet meer in je crew staat, blijft staan. Die kies je zelf. |
| `crewAsk.preferred.confirmAll.confirm` | Bevestigen |
| `crewAsk.preferred.done_one` | {count} voorkeur staat op zijn plek. |
| `crewAsk.preferred.done_other` | {count} voorkeuren staan op hun plek. |
| `crewAsk.preferred.workersLeft_one` | Nog {count} zzp'er om uit te nodigen. |
| `crewAsk.preferred.workersLeft_other` | Nog {count} zzp'ers om uit te nodigen. |

Of de voorkeur kan, staat als `shift.availability.*` naast de naam, met `crewAsk.preferred.busy` of `crewAsk.preferred.unknown` in het venster van Bevestigen. Bevestigen van een enkele voorkeur geeft de melding van Kiezen: `crewRequests.who.employee.done_*`, of bij een zzp'er Persoon inhuren. Iemand anders opent het paneel Wie. `crewAsk.preferred.done_*` en `crewAsk.preferred.workersLeft_*` zijn de melding na Alle voorkeuren bevestigen.

### Kiezen met de beschikbaarheid erbij (het paneel Wie)

Het paneel Wie blijft zoals in hoofdstuk 8. Boven de lijst staat hoeveel van je crew op de gekozen shifts kan, en bij een crewlid of hij voorkeur is of teruggestuurd werd.

| Sleutel | Tekst |
|---|---|
| `crewAsk.who.available` | Op de gekozen shifts kunnen {free} van de {total} crewleden met deze rol. |
| `crewAsk.who.available.none` | Op de gekozen shifts kan niemand van je crew met deze rol. Zet een filter uit, of zet de plekken op Niet te leveren. |
| `crewAsk.who.preferred` | Voorkeur van {orgName} |
| `crewAsk.who.returned` | Teruggestuurd door {orgName} voor deze plek |
| `crewAsk.who.returned.note` | Kies je {name} opnieuw, dan ziet {orgName} zijn naam weer op de plek. |

Bij `crewAsk.who.available.none` staan `common.state.filtered.reset` en `crewRequests.unavailable.action`.

### Een naam die het bedrijf terugstuurt

Een naam staat direct op de plek, zonder akkoord van het bedrijf. Het bedrijf kan een naam terugsturen (J2). De plek is dan weer open bij jou, met `notification.crewAsk.returned`, en staat in Wat op je wacht.

| Sleutel | Tekst |
|---|---|
| `crewAsk.returned.title` | {orgName} stuurt {name} terug |
| `crewAsk.returned.employee` | {name} staat niet meer op {shift} en krijgt een melding. Kies iemand anders, of zet de plek op Niet te leveren. |
| `crewAsk.returned.worker` | De plek is weer open, maar {shift} staat nog op de klus van {name}. Jij bent zijn opdrachtgever. Haal de shift van zijn klus af, of annuleer de klus als het zijn laatste shift is. Kies daarna iemand anders. |
| `crewAsk.returned.action` | Iemand anders kiezen |

In Wat op je wacht van J12 is de regel `crewAsk.waiting.returned` met de knop `crewAsk.returned.action`; bij een zzp'er eerst `crewRequests.detail.waiting.cancelled.action`. De knoppen bij `crewAsk.returned.worker` zijn `crewRequests.cancelled.removeShift` en `crewRequests.cancelled.cancelJob`. Iemand in dienst krijgt `notification.shift.removed`.

### Mijn crew zichtbaar (J10)

Bij Mijn opdrachtgevers, in de open regel van een opdrachtgever. Een schakelaar per opdrachtgever, standaard uit. De regel onder de schakelaar zegt wat het bedrijf ziet, bij uit en bij aan.

| Sleutel | Tekst |
|---|---|
| `crewAsk.visible.label` | Mijn crew zichtbaar voor deze opdrachtgever |
| `crewAsk.visible.off` | Uit: {name} ziet bij het uitvragen per rol en per dag hoeveel van je crew kan. Geen namen. |
| `crewAsk.visible.on` | Aan: {name} ziet ook de namen van je crew, met per shift of ze kunnen, en kan iemand als voorkeur aanwijzen. Jij kiest wie je levert. |
| `crewAsk.visible.workers` | Een zzp'er in je crew staat er alleen met zijn naam als hij zelf instemde met delen. Anders telt hij alleen mee in het aantal. Wie bij je in dienst is, volgt deze schakelaar. |
| `crewAsk.visible.workers.count` | {count} van de {total} zzp'ers in je crew stemden in met delen. |
| `crewAsk.visible.never` | Nooit een telefoonnummer, een e-mailadres, een paspoort of waarom iemand niet kan. |
| `crewAsk.visible.turnedOn` | Je crew is zichtbaar voor {name}. |
| `crewAsk.visible.turnedOff` | Je crew is niet meer zichtbaar voor {name}. Een voorkeur in een lopende uitvraag blijft staan. |
| `crewAsk.visible.noCrew` | Je crew is nog leeg. {name} ziet pas iets als er mensen in je crew staan. |
| `crewAsk.visible.supplyOff` | Crew leveren staat uit. Je crew is voor geen enkel bedrijf zichtbaar. |
| `crewAsk.visible.failed` | Dat lukte niet. De schakelaar staat zoals hij stond. Probeer het opnieuw. |
| `crewAsk.clients.sees` | {name} ziet de naam van je onderneming en de afspraak die jullie samen hebben. Van je crew per rol en per dag hoeveel er kunnen, en met Mijn crew zichtbaar aan ook de namen. Bij een aanvraag de namen die je geeft, en of er een vereist certificaat ontbreekt. Niet wat je je crewleden betaalt, niet je afspraken met anderen en nooit contactgegevens. |

`crewAsk.visible.off` of `crewAsk.visible.on` staat onder de schakelaar, naar de stand; daaronder `crewAsk.visible.workers`, `crewAsk.visible.workers.count` als er zzp'ers in je crew staan, en `crewAsk.visible.never`. `crewAsk.visible.turnedOn` en `crewAsk.visible.turnedOff` zijn de melding na het zetten. Bij `crewAsk.visible.supplyOff` is de schakelaar uit en niet te bedienen. `crewAsk.clients.sees` vervangt `crewAgreements.clients.sees`.

### Delen met de opdrachtgevers van je leverancier (de zzp'er in een crew)

Voor de zzp'er die in de crew van een leverancier staat. Een schakelaar per leverancier, standaard uit; alleen hij zet hem. Waar hij staat, is J13 open punt 1: voorstel in F9, bij de opdrachtgever die crew levert, onder Mijn paspoort delen.

| Sleutel | Tekst |
|---|---|
| `crewAsk.share.title` | In de crew van {orgName} |
| `crewAsk.share.lead` | {orgName} kan je inzetten bij bedrijven die crew bij {orgName} vragen. Op elke klus zeg je zelf ja of nee. |
| `crewAsk.share.label` | Mijn naam en beschikbaarheid delen met de opdrachtgevers van {orgName} |
| `crewAsk.share.off` | Uit: die bedrijven zien je naam niet. Je telt alleen mee in het aantal mensen van {orgName} dat kan. |
| `crewAsk.share.on` | Aan: een bedrijf waarvoor {orgName} zijn crew zichtbaar zette, ziet je naam en per shift of je kunt, en kan je als voorkeur aanwijzen. {orgName} kiest wie hij levert, en jij zegt daarna zelf ja of nee op je klus. |
| `crewAsk.share.never` | Nooit je telefoonnummer, je e-mailadres, je paspoort of waarom je niet kunt. |
| `crewAsk.share.turnedOn` | Je naam en beschikbaarheid worden gedeeld met de opdrachtgevers van {orgName}. |
| `crewAsk.share.turnedOff` | Je naam en beschikbaarheid worden niet meer gedeeld met de opdrachtgevers van {orgName}. |
| `crewAsk.share.ended` | Je staat niet meer in de crew van {orgName}. Er wordt niets meer gedeeld. |
| `crewAsk.share.failed` | Dat lukte niet. De schakelaar staat zoals hij stond. Probeer het opnieuw. |

`crewAsk.share.off` of `crewAsk.share.on` staat onder de schakelaar, naar de stand, met `crewAsk.share.never` eronder. `crewAsk.share.ended` staat bij een leverancier onder Eerder.

### Mijn crew en Crewlid (J13, J14)

De leverancier ziet per crewlid of hij meedeelt. Waarom een zzp'er niet instemde, staat er niet.

| Sleutel | Tekst |
|---|---|
| `crewAsk.crew.col.share` | Delen met opdrachtgevers |
| `crewAsk.crew.share.yes` | Stemde in |
| `crewAsk.crew.share.no` | Niet ingestemd |
| `crewAsk.crew.share.employee` | Volgt jouw keuze |
| `crewAsk.crew.share.note` | Een zzp'er kiest zelf of zijn naam en beschikbaarheid gedeeld worden met je opdrachtgevers. Zonder zijn instemming telt hij alleen mee in het aantal. Wie bij je in dienst is, volgt wat je per opdrachtgever kiest bij Mijn opdrachtgevers. |
| `crewAsk.member.share.yes` | {name} stemde in met delen. Een opdrachtgever voor wie je je crew zichtbaar zette, ziet zijn naam en beschikbaarheid. |
| `crewAsk.member.share.no` | {name} stemde niet in met delen. Bij je opdrachtgevers telt hij alleen mee in het aantal. |
| `crewAsk.member.share.employee` | {name} is bij je in dienst. Een opdrachtgever voor wie je je crew zichtbaar zette, ziet zijn naam en beschikbaarheid. |

`crewAsk.crew.share.note` staat onder de filters van Mijn crew, als uitleg bij de kolom. `crewAsk.member.share.*` staat in de kop van J14, met de link `crewRequests.clientsLink` als het om iemand in dienst gaat.

### Fouten

Als een handeling niet lukt. Daarna laadt de aanvraag opnieuw.

| Sleutel | Tekst |
|---|---|
| `crewAsk.error.taken` | Op deze plek staat al iemand. De aanvraag is bijgewerkt, kies opnieuw. |
| `crewAsk.error.closed` | {orgName} heeft deze uitvraag gesloten. Open plekken kun je niet meer vullen. |
| `crewAsk.error.removed` | Deze plek is er niet meer: {orgName} heeft hem ingetrokken. |
| `crewAsk.error.notInCrew` | {name} staat niet meer in je crew. Kies iemand anders. |
| `crewAsk.error.preferredGone` | Deze voorkeur is er niet meer. Kies zelf wie je levert. |

Een shift die begon: `crewRequests.slot.started`. Crew leveren uit: `crewRequests.blocked.off`. Na opzeggen: `common.error.cannotHire.*`. Mislukt zonder reden: `common.state.failed.*`.

### Vervallen in U.8

Vervallen in U.8, niet meer gebruikt door de nieuwe pagina's: `crewRequests.lead`, `crewRequests.state.cancelled`, `crewRequests.detail.cancelled`, `crewRequests.detail.companySees`, `crewAgreements.clients.sees`, `notification.crewRequest.cancelled`.
