# Wat Pascal zelf nog moet doen

**Bijgewerkt:** 27-12-2026, na Project verwijderen

Dit zijn de stappen die Claude Code niet kan of mag doen: wat geld kost, een account, een sleutel, of een keuze die bij Pascal ligt. Is een stap gedaan, zeg het dan in de sessie. Claude Code kijkt hem na waar dat kan en zet hem bij 10, Wat al staat. Daar kijkt Claude Code ook bij de volgende stappen.

---

## 1. Nu: zodat wat gebouwd is in het project kan

Gedaan op 24-12. De sjablonen zijn gelezen en akkoord; een jurist leest ze nog, met de andere juridische teksten (hoofdstuk 8). `CRON_SECRET` en de twee geheimen in de Vault staan erin, en zijn gelijk. Daarna heeft Claude Code migratie 0049 tot en met 0062 in het project gezet en alle 49 functies gedeployd. De nachtelijke run is een keer met de hand gestart en gaf antwoord 200, zonder iets te verwijderen.

**Voor P.17, de eigen agenda's.** Gedaan op 26-12: Claude Code heeft `CALENDAR_SECRET` in Supabase gezet met een opdracht die het geheim maakt en meteen bewaart, zonder dat iemand het zag. Verander het nooit: met een ander geheim zijn de opgeslagen adressen niet meer te lezen.

## 2. Proberen

Gebruik twee eigen accounts, een als bedrijf en een als zzp'er, of het testaccount. Lees bij elke stap ook de teksten onder Bij het bouwen erbij in de TEKSTEN-documenten.

1. **De hoofdflow als test** (2.19): gedraaid op 24-12 en geslaagd, van project tot twee handtekeningen. Bij de eerste run vond hij een fout: na Persoon inhuren bleef de tab Mensen leeg tot hij opnieuw laadde. Die is hersteld. Ruim de accounts van de runs op: plak `supabase/admin/e2e-opruimen.sql` in Supabase, SQL Editor, en klik op Run. Dat haalt alles weg van de accounts `e2e-...@kordis-proef.invalid`; test-04 blijft. Opnieuw draaien kan altijd: zeg het, dan draait Claude Code `npm run e2e`.
2. **De klus** (2.7): uitnodigen als bedrijf, de mail openen, als nieuwe zzp'er een account maken met die link, en accepteren. Lees `mail.job.accepted`, `mail.job.declined` en `mail.job.proposal` (M2B), en de standaardnaam "Klus {name}" van een project dat Kordis maakt bij Inhuren vanaf het netwerk (M2A, 2.6).
3. **De tab Mensen** (2.8): herinneren, een bericht sturen, en annuleren, als bedrijf en als zzp'er met Ik kan toch niet. Lees `mail.job.reminder`, `mail.job.remindTodo`, `mail.job.cancelled`, `mail.job.withdrew` en `mail.job.message` (M2B).
4. **Afronden** (2.9): een vraag bevestigen, een keer afwijken met een toelichting, vraag 12 en 13 met de intake, en Bekijk de uitkomst. Een paar teksten van E9 zeggen hem, zoals Kies wat voor hem geldt. Zeg of dat zo mag blijven.
5. **Het dossier en vastleggen** (2.10 en 2.11): Bekijk en leg vast, een toelichting en een afspraak bij Aandachtspunten, een besluit bij Twijfel, intrekken. Vastleggen en bevestiging versturen, de pdf bij Documenten, en de mail met de link naar ondertekenen.
6. **Tekenen** (2.12): open de link uit de mail in een privévenster en teken als zzp'er. Krijgen beide een mail, en geeft Document bewaren de pdf met het bewijsblad? Probeer Ik teken niet, Herinner en Intrekken, en een vaste afspraak op E12. Kijk of de polis `staat niet in Kordis` mag zeggen als er geen is.
7. **Buitenland en documenten** (2.13): een rol in Zwitserland of België, de vraag voor België, Herinner bij een item, het bewijs indienen op F4, een pdf voor iedereen op de tab Documenten.
8. **Meldingen** (B.6): druk bij een landenregel op Klopt dit niet meer?, beantwoord het in het beheer bij Meldingen, en kijk of de mail aankomt. Lees `app.report.*`, `admin.reports.*` (M0) en `mail.report.answered`.
9. **De uitvraag** (2.14): een uitvraag met twee rollen naar twee mensen, deels en ja antwoorden als zzp'er, toewijzen, Dit keer niet, sluiten.
10. **Een keten** (2.15): als zzp'er Zelf mensen inhuren aan, een klus accepteren, op F4 Iemand meenemen, de twee vragen, en als bedrijf de tab Keten. `hire.chain.q2` is gelijkgetrokken met DOSSIER 7.3.
11. **Een bundel exporteren** (2.16): lees de pdf zoals een controleur hem leest. Ook Exporteer alle dossiers, en een ingetrokken dossier.
12. **Startpunt, Dossiers en historie** (2.17): wat vandaag van je gevraagd wordt, Herinner, filteren op uitkomst, een selectie exporteren, de tab Historie. Kijk ook als projectleider en als medewerker.
13. **Gegevens en privacy** (2.18), met een account dat je kwijt mag: een kopie vragen en de pdf lezen, toestemming om mee te kijken en intrekken, Account verwijderen en Toch niet. Wil je het verwijderen echt zien, vraag het opnieuw en zet in Supabase `deletion_due_at` van dat profiel op gisteren. De eerste nacht is het account dicht; de mail Je account is verwijderd komt de nacht erna (ARCHITECTUUR 3.80).
14. **Een collega uitnodigen** (0.7 en 0.10): bij Instellingen, Team, iemand uitnodigen en met de link binnenkomen.
15. **De formulieren van de site:** een vraag via `/contact`, een aanmelding via `/pilot`, en de nieuwsbrief op `/blog` met de mail om te bevestigen. Kijk of de mail aankomt, ook bij ongewenst. Nagekeken op 24-12: er is nog geen vraag, aanmelding of bevestigde inschrijving.
16. **Beschikbaarheid** (3.1): als zzp'er via de Agenda naar Beschikbaarheid (Je beschikbaarheid, onderaan), een week vakantie blokkeren in drie tikken, een vaste regel, de twee instellingen. Dan als bedrijf: op Netwerk een periode kiezen, de strook op de pagina van die persoon, en de strook bij Aan wie op een nieuwe uitvraag. Je ziet alleen of hij kan, nooit waarom.
17. **De begrenzing van Contact**, na het volle uur: `VITE_SUPABASE_URL=https://drdiccddawqszctkfmnc.supabase.co node scripts/test-submit-contact.mjs`. Je eigen internetadres mag daarna een uur niet aanmelden.
18. **Agenda** (3.2), 0063 staat in het project: als zzp'er een geaccepteerde klus, een klus die wacht (gestippeld), een vastgehouden dag en een blokkade in de maand; wissel naar week en lijst, en laad opnieuw: de keuze blijft. Op je telefoon opent de lijst. Als bedrijf: je projecten met het aantal mensen, klik erop en je ziet wie. Als zzp'er die inhuurt de keuze Mijn klussen, Mijn projecten of Allebei.
19. **Meldingen** (3.3), 0064 en `send-reminders` staan in het project: doe als bedrijf iets dat de zzp'er raakt (uitnodigen, een bericht) en kijk als zzp'er of de bel het aantal toont, of de regel naar de klus gaat en op gelezen springt, en of Alles gelezen werkt. Zet bij Instellingen, Meldingen de groep Klus uit, nodig opnieuw uit: de melding komt, de mail niet. Zet hem weer aan. Lees de teksten onder Bij het bouwen erbij (3.3) in TEKSTEN-APP-M3 en de mails `mail.deadline.*` Bij het account van info@ staat het e-mailadres als achternaam; pas dat aan bij Instellingen, Account, dan klopt de naam in de meldingen.
20. **Agenda koppelen** (3.4), 0065, `ical-feed` en `create-calendar-feed` staan in het project: maak als zzp'er bij Instellingen, Agenda koppelen een adres en voeg het toe aan de agenda op je telefoon (Google op een computer, Apple op de iPhone). Kijk of een geaccepteerde klus erin staat, zonder prijs. Zet het adres uit: bij het volgende ophalen verdwijnt de klus. Doe hetzelfde als planner vanaf een project, onder Meer. Lees de teksten onder Bij het bouwen erbij (3.4) in TEKSTEN-APP-M3.
21. **Signalen** (3.5), 0066 staat in het project: open Kordis in twee vensters, als bedrijf en als zzp'er. Laat de zzp'er een klus accepteren of een document tekenen: bij het bedrijf gaat het getal bij de bel meteen omhoog, en de pagina die open staat ververst zichzelf, zonder dat je herlaadt.
22. **Crew-leveranciers en afspraken** (P.12), zodra 0083 en de zeven functies in het project staan. Gebruik twee ondernemingen: een die inhuurt en een tweede die crew levert. Zet bij de tweede als eigenaar bij Instellingen, Modules Crew leveren aan. Voeg bij de eerste op Netwerk, tab Afspraken, de tweede toe als leverancier met het adres van de eigenaar of planner daar, en kijk of de melding en `mail.crew.supplierAdded` aankomen. Probeer Herinner, ook een tweede keer op dezelfde dag. Accepteer bij de tweede onder Mijn opdrachtgevers. Vul bij de eerste een afspraak in zoals besproken, doe bij de tweede een tegenvoorstel, en bevestig bij de eerste. Lees de mails `mail.crew.*` en de regels bij de bel: nergens een bedrag. Log daarna in als projectleider van de eerste: je ziet de tab Afspraken niet, en nergens een prijs. Probeer ook Crew leveren uit te zetten, en bij een zzp'er Zelf inhuren uit te zetten terwijl Crew leveren aan staat. De tekst bij Aanzetten noemt al de menugroep Crew leveren; die komt in P.13a.
23. **Crew aanvragen en leveren, met mensen in dienst** (P.13a, 26-12). 0084 en de functies staan sinds 26-12 in het project. Zeg het, dan laat Claude Code eerst `npx supabase db push --remote --dry-run` zien en zet hij het erin na je ja. 0084 is moeilijk terug te draaien: een kolom op `organizations` met een waarde voor wie al crew leverde, een trigger op `shifts`, en een nieuwe `planning_mail_rows`. Daarna `npm run db:types`. Dan proberen, met dezelfde twee ondernemingen als bij 22:
    1. Zet bij de tweede Crew leveren aan, als dat nog niet zo is. De menugroep Crew leveren staat er dan, met Aanvragen en Mijn crew. Voeg bij Mijn crew twee mensen toe: een uit Eigen personeel, en een nieuw in dienst met een uitnodiging (de mail `mail.invite.crew`).
    2. Maak bij de eerste een project met drie dagen en een rol met twee plekken per dag. Vraag in Inhuur crew aan bij de tweede, voor alle zes plekken. Kijk of de prijs van de afspraak erbij staat.
    3. Open bij de tweede de aanvraag (de mail `mail.crew.requestNew` en de bel), en zet de twee mensen op de zes plekken over drie dagen. Kijk bij de eerste: per plek alleen de naam en of een certificaat ontbreekt, niets meer. Er komt een mail met de namen, niet een per plek.
    4. Wijzig bij de eerste de tijden van een shift. Bij de tweede staat Bekijk wijziging met de oude en de nieuwe tijden, en in de agenda van het crewlid staan de oude tijden tot de tweede Akkoord geeft. Daarna de nieuwe.
    5. Trek bij de eerste een plek in: het crewlid krijgt een melding en de shift gaat uit zijn agenda. Probeer bij de tweede ook Niet te leveren en, op een nieuwe aanvraag zonder namen, Aanvraag afwijzen.
    6. Log in als projectleider van de eerste: je ziet de namen in Inhuur, maar geen tab Crew aanvragen en nergens een prijs. Lees de regels bij de bel en de mails `mail.crew.*` en `mail.shift.*`: nergens een bedrag.
24. **Een zzp'er als crewlid, en Beschikbaarheid** (P.13b, 26-12). 0085 en de functies staan sinds 26-12 in het project. Gebruik dezelfde twee ondernemingen als bij 23, en een zzp'er-account.
    1. Voeg bij de tweede (de leverancier) bij Mijn crew, Iemand nieuw, een zzp'er toe met een rol. Hij staat bij Uitnodigingen die openstaan. Accepteer als zzp'er de introductie: hij staat nu in de crew.
    2. Vraag bij de eerste crew aan voor drie plekken. Zet bij de tweede twee mensen in dienst op twee plekken, en kies voor de derde de zzp'er met Uitnodigen. E6 opent als paneel met alleen de vraag over leiding en toezicht, en het aantal gratis dossiers als de leverancier zelf zzp'er is.
    3. Kijk bij de eerste: twee namen, en op de derde plek nog Aangevraagd.
    4. Accepteer als zzp'er een deel van de shifts. Bij de eerste staat zijn naam alleen op de shifts die hij nam; de andere staan weer open bij de tweede, niet bij de eerste. De tweede krijgt een melding in de bel.
    5. Op D2 en F4 van de zzp'er staan de shifts, met de leverancier als opdrachtgever, en in F4 geen chat.
    6. Open bij de tweede Mijn crew, Beschikbaarheid: per dag Kan, Bezet, Onbekend of Ingezet, zonder reden of uren.
25. **Chat en Berichten** (P.14, 26-12). 0086 en de functies staan sinds 26-12 in het project. Gebruik de twee ondernemingen van 23 en 24, een medewerker en de zzp'er.
    1. Open bij de eerste een project met mensen erop, de tab Chat. Schrijf iets. Je ziet hoeveel er meelezen en, als eigenaar of planner, wie.
    2. Open als medewerker of zzp'er de chat (F4 of Berichten): alleen het aantal, geen namen en geen rollen. Hij krijgt een melding, hooguit een per uur.
    3. Stuur vanaf E12 een persoon in je netwerk een bericht, en antwoord als die persoon. Je eigen collega's krijgen geen melding; de mail heeft geen tekst van het bericht.
    4. Stuur vanaf J12 de leverancier een bericht, en antwoord bij de leverancier. Archiveer daarna het project: de chat is leesbaar, zonder veld.
    5. Lees de nieuwe privacyverklaring (pilot 1.0) op `/privacy`.
26. **Planbord** (P.15, 26-12). 0088 staat sinds 26-12 in het project. Open Planbord in het menu als eigenaar.
    1. Kies de week van een project met shifts. Kloppen de telling en Wat open is met wat je in Inhuur ziet?
    2. Klik bij een open plek op Naar Inhuur: de dag van die shift gaat open en de shift heeft een rand.
    3. Wissel tussen Per persoon en Per project, en probeer de filters. Open het bord ook op je telefoon.
    4. Log in als projectleider of medewerker en open `/planning`: Geen toegang.
27. **Terugblik, favorieten en notities** (P.16, 26-12). 0089 tot en met 0092, `submit-review` en `send-reminders` staan sinds 26-12 in het project. Een terugblik kan pas de dag na de laatste dag van een klus.
    1. Zet in Netwerk iemand als favoriet en schrijf bij die persoon een notitie. Log in als die persoon: hij ziet er niets van.
    2. Na een afgelopen klus: open de melding Hoe ging het? of `/terugblik`, vul de vier onderdelen in en verstuur. Wat de ander schreef lees je pas als jullie allebei gaven.
    3. Doe hetzelfde als de zzp'er. Daarna lezen jullie elkaars terugblik, ook bij de persoon (E12) en bij de opdrachtgever (F9).
    4. Zet als zzp'er op je paspoort Toon op mijn paspoort aan, en kijk als een ander bedrijf waarmee hij zijn paspoort deelt.
    5. Lees de nieuwe privacyverklaring (pilot 1.1) op `/privacy`.
    6. Voor de jurist: een knop Meld dit bij een toelichting die beledigt (J9 9.1). Nog niet gebouwd.
28. **Eigen agenda's, twee kanten op** (P.17, 26-12). 0093, `save-calendar-source` en `fetch-calendars` staan sinds 26-12 in het project, en `CALENDAR_SECRET` is gezet.
    1. Ga als zzp'er naar Instellingen, Agenda koppelen, en voeg je iCloud-, Google- of Outlook-agenda toe (de stappen staan op de pagina). Je ziet meteen of het werkt.
    2. Zet een afspraak in die agenda op je telefoon. Hooguit een half uur later staat de dag in Beschikbaarheid als bezet, met de naam van de agenda en zonder titel.
    3. Kijk als planner in Inhuur: bij die persoon staat alleen bezet, nooit wat het is.
    4. Zet de agenda uit: de bezette tijden zijn meteen weg. Verwijder hem: het adres is weg.
    5. Lees de nieuwe privacyverklaring (pilot 1.2) op `/privacy`.
29. **Een project hergebruiken** (P.18, 26-12). Migratie 0094 staat sinds 26-12 in het project.
    1. Open Andre Rieu, kies Meer en Dupliceren. Alles staat ingevuld behalve de periode.
    2. Kies een periode van een jaar later. Bij Wat gaat mee zie je of er dagen buiten de nieuwe periode vallen.
    3. Maak het project. Je staat in Inhuur, met alleen open plekken: geen namen, geen klussen, geen dossiers.
    4. Open Opzet: de rollen staan er, met hun antwoorden als voorstel. Bevestig ze per rol in een keer.
30. **De zzp'er maakt zelf een vaste afspraak** (P.19, 26-12). `invite-connection` staat sinds 26-12 opnieuw in het project.
    1. Log in als zzp'er en open een opdrachtgever. Kies Mijn voorwaarden aanbieden en dan Zelf invullen. Vul de afspraak in zoals jullie hem bespraken en verstuur.
    2. Log in als dat bedrijf: het voorstel staat bij de persoon (E12) als voorstel van de zzp'er, met Akkoord, Iets anders voorstellen en Afwijzen. In de mail staat geen prijs.
    3. Nodig als zzp'er een opdrachtgever uit en kies bij de voorwaarden Zelf invullen.
31. **Een tegenvoorstel op tijden** (P.20, 26-12). Migratie 0095 en `answer-shifts` staan sinds 26-12 in het project.
    1. Log in als zzp'er, open een klus met shifts en kies Andere dagen of tijden voorstellen. Zet een shift op andere tijden en verstuur.
    2. Log in als planner en open Inhuur van dat project. Kies Bekijk voorstel en dan Ander voorstel. Pas de tijden aan en verstuur.
    3. Log weer in als zzp'er: op de klus staat het voorstel van het bedrijf, met Akkoord en Afwijzen. Na Akkoord staan je shifts op de tijden van het bedrijf.
32. **Een dag toevoegen in een voorstel** (P.21, 26-12). Migratie 0096 en `answer-shifts` staan sinds 26-12 in het project.
    1. Log in als zzp'er, open een klus met shifts en kies Andere dagen of tijden voorstellen. Kies Een dag toevoegen, vul een dag, een begin en een eind in en verstuur.
    2. Log in als planner en open Inhuur van dat project. Bij Bekijk voorstel staat de dag als Dag erbij met de tijden. Kies Akkoord.
    3. In Dagen staat nu een shift op die dag met de naam van zijn rol, en hij staat erop.
33. **De hoofdflow van Planning als test** (P.22, 26-12).
    1. Draai `npm run e2e`. Beide tests moeten groen zijn: de hoofdflow en die van Planning.
    2. Ruim daarna de accounts van de test op met `supabase/admin/e2e-opruimen.sql` in de SQL editor van Supabase.
34. **Iemand meenemen met shifts nakijken** (P.23, 27-12).
    1. Als zzp'er met Zelf mensen inhuren aan: open een geaccepteerde klus met shifts, kies Iemand meenemen en kijk of je je eigen shifts ziet, allemaal aan.
    2. Als bedrijf: kijk in Inhuur of die persoon op de plek staat als Zzp'er, via de zzp'er, en of hij meetelt bij Alle plekken zijn bezet.
    3. Als de meegenomen persoon: kijk of je shift in je agenda staat en of Andere dagen of tijden voorstellen weg is.
    4. Als de zzp'er: Dossier met {naam} in Mijn mensen, de vragen van je eigen rol, afronden en vastleggen.
    5. `npm run e2e` draait nu ook `e2e/keten.spec.ts`. Ruim daarna op met `supabase/admin/e2e-opruimen.sql`.
35. **Uitvragen en Inplannen nalopen** (U.9, 27-12), op een project met open plekken, als bedrijf en als zzp'er.
    1. In Uitvragen: vraag een zzp'er en een leverancier. Open daarna de uitvraag bij Wat er binnenkwam en probeer Aanpassen, Mensen erbij vragen, Plekken erbij, Bericht en datum wijzigen en Verwijderen uit de uitvraag.
    2. Als zzp'er: zeg ja op een paar shifts. Als leverancier: geef een naam.
    3. In Inplannen: kijk of beiden onder Kan staan, en niet op een plek. Vink aan tot het aantal open plekken en geef Akkoord geven. Kijk of de klus van de zzp'er geaccepteerd is.
    4. Zeg tegen de rest Dit keer niet of Laten weten, en kijk of de melding bij de zzp'er en de leverancier aankomt.
    5. Kijk ook op een telefoon.
36. **Bevestigd na tekenen en een vervanger voordragen nalopen** (R, 27-12), als bedrijf en als zzp'er.
    1. Rond een dossier af en bevestig de planning: de zzp'er staat op Wacht op dossier. Leg vast: Wacht op handtekening, met Herinneren in Rond maken.
    2. Teken als zzp'er via de mail: hij staat vanzelf op Bevestigd en krijgt de mail van een bevestigde planning. Het overzicht vraagt niet om Opnieuw bevestigen.
    3. Meld je als zzp'er af voor een shift en draag iemand voor, een keer met je eigen adres (dat weigert Kordis) en een keer met een ander.
    4. Als bedrijf: het voorstel staat op de open plek en in Wat op je wacht. Probeer Dit keer niet en, bij een tweede voorstel, Uitnodigen.
    5. In een keten: draag als meegenomen zzp'er iemand voor, en kijk of de zzp'er erboven het op zijn klus ziet.

## 2a. Het nieuwe ontwerp (MD, besloten op 26-12)

Af op 26-12: het betaalde abonnement op Mobbin, de keuze voor Bonsai als voorbeeld, en je akkoord op de vier proeven in `docs/ontwerp/`. Een eigen collectie is niet meer nodig.

1. **Elk scherm van MD nakijken** als het af is, op een laptop en een telefoon. De schermen van het bedrijf bekeek je op 26-12, na het nalopen (D.7f, ARCHITECTUUR 3.120).
2. **Later bekijken:** wat Bonsai heeft en Kordis niet (een timer, opgeslagen weergaven, een Gantt, zoeken met ⌘K). Die nemen we niet mee in MD. Wil je er een, dan wordt het een eigen stap.
3. **De nummers in de opdrachtbevestiging** (D.7f, Te ondertekenen): in `docs/sjablonen/opdrachtbevestiging.md` springen de kopjes van 8 naar 12 als 9 tot en met 11 niet gelden. Kies: nummeren bij het invullen, in een nieuwe versie van het sjabloon, of de nummers weg. Getekende documenten blijven zoals ze zijn.
4. **De regels over eerste gebruik in een lege agenda** (D.7f, G1): de eerste ronde haalde ze weg, en een lege maand of week zegt nu voor iedereen Niets in deze periode. Mogen `agenda.empty.worker`, `agenda.empty.company`, `agenda.empty.member` en `agenda.empty.both` uit TEKSTEN-APP-M3, `agenda.empty.staff` uit MPA, en alle vijf uit `agenda.json`? Tot je ja blijven ze staan.
5. **De rand van de uitkomstpil en de statuschips** (D.7f, ARCHITECTUUR 3.120): een `Pill` heeft geen rand meer; `OutcomePill`, `StatusChip` en `AccordionCount` hebben er nog een, zoals DESIGN 4.2 en 4.3. ARCHITECTUUR 3.112 zegt dat een uitkomst altijd een rand heeft. Zeg of de uitkomstpil en de statuschips hun rand houden.

## 3. Het domein en de mail

De mail werkt via Brevo, met een tijdelijke afzender om te testen (zie 10). Voor de pilot is een eigen domein nodig (BOUWPLAN 3).

1. **Een domein kiezen en kopen.** Dit kost geld. Zeg in de sessie welk domein het wordt.
2. **Het domein in Brevo zetten:** Senders, Domains and Dedicated IPs, Domains. Zet de DNS-regels (DKIM, SPF en DMARC) bij de partij van het domein en wacht tot Brevo het als geverifieerd toont.
3. **Het volgen uitzetten in Brevo**, voor geopende mails en voor klikken, bij de instellingen voor transactionele mail.
4. **`MAIL_FROM` vervangen** door een adres op het eigen domein, bijvoorbeeld `Kordis <hallo@jouwdomein.nl>`, bij Edge Functions, Secrets.
5. **Het domein aan Vercel koppelen**, bij Settings, Domains, en het adres op vercel.app laten doorsturen. Zeg het in de sessie: dan worden `SITE_ORIGINS`, de adressen bij inloggen en de documenten bijgewerkt.
6. **De mails van het inloggen via Brevo.** Bij Authentication, Hooks: Add hook, Send Email hook, type HTTPS, URL `https://drdiccddawqszctkfmnc.supabase.co/functions/v1/auth-email`. Laat Supabase een geheim maken en zet dat bij Edge Functions, Secrets, als `SEND_EMAIL_HOOK_SECRET`. Zet ook de melding aan als een wachtwoord is gewijzigd. Nagekeken op 24-12: het geheim staat er nog niet; de mail voor een nieuw wachtwoord gaat nu nog via Supabase zelf.
7. **Zoekmachines** (V.18). De site staat dicht (ARCHITECTUUR 3.33). Zeg wanneer hij open mag, waarschijnlijk met het domein. Dan zet Claude Code `searchEngines` in `src/site/config.ts` op `open` en haalt de header uit `vercel.json`. Meld daarna Search Console van Google aan met `/sitemap.xml`.
8. **Een afbeelding voor een gedeelde link**, 1200 bij 630 pixels, met het merk, en een eigen logo voor het tabblad als je dat hebt (nu een K, `public/favicon.svg`).

## 4. Inloggen in Supabase: nog nakijken

Claude Code kan deze instellingen niet zien. Zeg of ze staan.

1. **De adressen.** Bij Authentication, URL Configuration: Site URL `https://kordis-iota.vercel.app`. Bij Redirect URLs: `https://kordis-iota.vercel.app/**`, `http://localhost:5173/**` en het adres van de voorbeelden van Vercel met `/**`.
2. **Secure email change uit** (0.8). Bij Sign In / Providers, Email. Dan bevestigt alleen het nieuwe adres, zoals Instellingen, Account vraagt.

## 5. De koppeling met de KvK (0.9)

Zonder koppeling staat een KvK-nummer op Nog niet gecontroleerd. Verder werkt alles. Nagekeken op 24-12: `KVK_API_KEY` staat er nog niet.

1. **Een abonnement op de Basisprofiel API aanvragen** op developers.kvk.nl. Volgens de KvK € 6,40 per maand en € 0,02 per controle. Kordis controleert na het registreren en als de eigenaar op Controleren klikt, hooguit een keer per dag per onderneming.
2. **De sleutel in Supabase zetten**, bij Edge Functions, Secrets, als `KVK_API_KEY`. Zeg het daarna, dan controleren we een echt nummer.

## 5b. Koppelen met Google en Outlook (28-12, P.17b)

Nodig voordat iemand zijn agenda kan koppelen (ARCHITECTUUR 3.145). Het kost geen geld.

1. **Het eigen domein**, met de privacyverklaring en de voorwaarden erop. Google en Microsoft vragen beide een link.
2. **Google:** een project in Google Cloud, de Calendar API aan, een toestemmingsscherm met de naam Kordis, het logo, het domein en de link naar de privacyverklaring. Toegang tot een agenda geldt als gevoelig, dus Google keurt de app. Tot de keuring rond is, kunnen alleen testers koppelen die je zelf toevoegt, hooguit 100. Claude zegt bij P.17b welke rechten erin staan en schrijft de uitleg voor de keuring.
3. **Microsoft:** een app in Microsoft Entra, met dezelfde links, en een geverifieerde uitgever (met een account van Microsoft Partner Network). Zonder krijgt de gebruiker een waarschuwing te zien.
4. **De sleutels** van beide apps zet je zelf als geheimen bij de functies in Supabase. Claude noemt de namen; de waarden komen nooit in het repo.

## 5c. Voor de ombouw naar de proef (29-12, O.1)

De ombouw staat in `docs/claude/KORDIS-OMBOUWPLAN.md`. Deze stappen wachten op jou; de andere gaan door.

1. **Het eigen domein en de apps bij Google en Microsoft** (5b). Nodig voor O.74, Agenda's koppelen, en daarna O.76, de teksten erover.
2. **De jurist**, bij punt 8 hieronder: Crew leveren, iemand die via twee leveranciers werkt met één account (een leverancier ziet de ander niet), de beschermtermijn in de vaste afspraak met een crew-leverancier (de leverancier bepaalt hem, het bedrijf tekent, hij geldt zolang iemand in zijn crew staat), en de koppeling met Google en Outlook. Crew leveren, de twee leveranciers en de treden staan sinds O.28 al in de voorwaarden pilot 0.3, de privacyverklaring pilot 1.3 en de pilotafspraak pilot 0.4, en zijn live (jouw keuze van 30-12): de jurist leest ze daarna, met de vraag of de dertig dagen vooraf van artikel 12 in de pilot gelden (JURIDISCH 7 punt 15). Nodig voor O.76 en O.85 (de vaste afspraak met beschermtermijn).
3. **Het abonnement bij een zzp'er met eigen mensen:** per onderneming of per persoon (`proef/alexandra/instellingen.html`). Dit kost geld, dus het is jouw keuze. Nodig voor O.88. Tot dan toont Abonnement alleen wat er nu is.
4. **De teksten van de publieke pagina's nalezen** (30-12): de pagina's in E staan, jij komt nog terug op teksten. Voor de site vindbaar wordt en live gaat; zeg welke teksten anders moeten, dan zet ik ze in TEKSTEN-SITE.

## 6. Het beheer (MB)

1. **Je eigen account beheerder maken.** Nagekeken op 24-12: alleen test-04 is nu beheerder. Plak `supabase/admin/beheerder.sql` in Supabase, SQL Editor, zet je eigen e-mailadres op de plek van ADRES en draai het. Daarna voeg je een andere beheerder toe bij `/beheer/beheerders`.
2. **De code uit een app koppelen voor je eigen account.** Open `/beheer`, scan de QR-code met een app zoals 1Password en typ de code.
3. **Later: je eigen account gratis alles.** Zodra er modules te koop zijn, krijgen je eigen ondernemingen elke module met de bron `free`, zonder einddatum.
4. **Telefoon kwijt?** Open in Supabase Authentication, Users, kies het account en haal bij Multi-Factor de koppeling weg. Daarna koppel je opnieuw bij `/beheer`.

## 7. Lezen en kiezen

1. **Een foto voor Wie erachter zit op Home.**
2. **Het eerste feit op Home:** "controleert weer" of "handhaaft weer"? Het tweede is preciezer (TEKSTEN-SITE 12).
3. **De teksten van de site nalezen:** Contact en Aanmelden voor de pilot (TEKSTEN-SITE 8) met hun mails (TEKSTEN-MAILS 1); Voor zzp'ers en Met een eigen ploeg (10 en 11); Veelgestelde vragen (7), vooral "op of onder een wettelijke grens" en "Jullie tweeën"; de teksten om te lezen (13); de nieuwsbrief; de titels en omschrijvingen voor zoekmachines (15).
4. **De vijf artikelen met uitleg en de vier berichten van Backstage lezen**, in `content/uitleg/` en `content/blog/` of met `npm run dev` op `/blog`. Wat veranderde, staat in KORDIS-LEREN-ARTIKELEN 7 en KORDIS-BLOG-BERICHTEN 7.
5. **De Kamerbrief over de verzuimboetes.** Bericht 4 gaat pas live als die is gelezen. Geef de link of de pdf.
6. **De regeling met het bedrag van € 39** voor het rechtsvermoeden, in de Staatscourant (zoek.officielebekendmakingen.nl). Geef de link, dan lees ik hem en verbeter ik het artikel.
7. **De landenregels nakijken** (2.13), in `supabase/migrations/0053_country_rules_v1.sql`: zeg per regel bevestigd of bewust zo gelaten. gov.uk noemt de ETA voor het VK als vereiste; zeg of hij een regel wordt. De SVB noemt bij de A1 minstens twee maanden werk als zelfstandige in Nederland.
8. **Planning in de kern (24-12).** Besloten: heel Planning hoort bij de kern en komt voor de pilot, en de kern kost € 49,50. Wat jij nog doet: de paginadocumenten van Planning nakijken (BOUWPLAN P.2, ze staan er sinds 24-12, de keuzes in ARCHITECTUUR 3.89), en daarna zeggen of de pilot in april blijft. De nieuwe voorwaarden en pilotafspraak lees je in P.1.
9. **De linkpagina voor een nieuwe leverancier** (P.12, ARCHITECTUUR 3.107), voor de pilot afloopt. Tijdens de pilot gaat `mail.crew.supplierInvite` niet: je voegt alleen een leverancier toe die al met Kordis werkt en Crew leveren aan heeft. Na de pilot krijgt een ander adres een mail met Uitnodiging bekijken. Kies dan waar die knop heen gaat: welke pagina, met registreren als bedrijf en daarna Crew leveren aan. Een route van een linkpagina verandert nooit meer nadat er een mail mee is verstuurd, dus deze keuze is moeilijk terug te draaien.
10. ~~**Het Startpunt: cijfers of niet.**~~ Besloten op 26-12: het Startpunt krijgt cijfers zoals de proef. Dat wordt stap D.7c, met een nieuwe E1.
11. **De documenten van één uitvraag nalezen** (U.1, 27-12), voordat U.2 begint: J16 Uitvragen, J2 Inplannen met akkoord, D4, F7, F8 voor de zzp'er, J10 tot en met J13 voor de leverancier, en de teksten `ask.*`, `askAnswer.*`, `crewAsk.*` en `mail.ask.*`. Het ontwerp staat in `docs/superpowers/specs/2026-12-27-uitvragen-design.md`.
12. **Een uitspraak van een pilotbedrijf voor Home** (O.17b, 29-12). Op Home staat een plek voor een uitspraak; zolang die leeg is, toont Home niets. Geef de woorden, de naam en het bedrijf, met toestemming van die persoon, dan zet ik hem in `src/site/pages/home/fixtures.ts` (`quote`).
13. **Een dienst voor routes, voor de reis in Kosten** (O.54, 01-01, ARCHITECTUUR 3.203). Kosten toont nu reis onbekend. Om de reis te rekenen is een dienst nodig die de afstand en de tijd van het vertrekpunt naar de plek geeft. Kies er een; dat kost geld per vraag. Daarna wordt de reis een eigen stap.

## 8. Juridisch

1. **De verwerkersovereenkomsten** van Vercel en Brevo accepteren of downloaden. Kijk bij Brevo waar het de gegevens bewaart; staat er iets anders dan in onze privacyverklaring 6, zeg het.
2. **De juridische teksten lezen**, op `/voorwaarden`, `/privacy`, `/impressum`, `/verwerkersovereenkomst` en `/cookies`, en de pilotafspraak in `content/juridisch/pilotafspraak.md`. Nog niet door een jurist gelezen. Wat bij de bouw veranderde en wat de jurist nog moet doen, staat in JURIDISCH 7.
3. **Kordis als handelsnaam bij de KvK**, en of er naast het Nederlandse btw-nummer ook een Duits hoort (JURIDISCH 7, punt 5 en 6).
4. **De reservekopie bij Supabase:** kijk wat het abonnement doet. Dan kan het in de teksten.
5. **Het bedrag van het rechtsvermoeden:** het artikel noemt de € 36 uit de wet en de € 39 vanaf 1 januari 2027. Zeg of Veelgestelde vragen hetzelfde moet zeggen.
6. **Planning, voor de jurist** (P.2). Of afmelden voor een shift, zonder reden, nog een gegeven over gezondheid is (F4; in P.3 werd Ziek melden Afmelden, zodat Kordis geen reden vastlegt); of de eigen notitie bij iemand in het netwerk onder een verzoek om inzage valt (E10); hoe iemand een terugblik kan melden (J9); of de opdrachtbevestiging de afgesproken shifts moet noemen in plaats van alleen de periode (D2); en wat een crew-leverancier moet weten als hij mensen in dienst ter beschikking stelt (J12, open punt 2). Dit gaat mee met de nieuwe privacyverklaring als Planning gebouwd wordt.
7. **Afronden in een keer, voor de jurist en de pilotbedrijven** (P.11a, 25-12). Besloten: Ik heb alles gelezen bevestigt voor een persoon de antwoorden van de rol, met bij vraag 7, 8 en 9 de feiten van zijn eigen afspraak ernaast, en Ook voor de andere doet hetzelfde voor meer mensen van een rol tegelijk, met hun namen en hun afspraak op het scherm. Vraag 12 en 13, de uitkomst en het vastleggen blijven per persoon, en elk dossier zegt hoe het bevestigd is. De vraag aan de jurist en de pilotbedrijven: is bevestigen na lezen verantwoord, per persoon en per rol voor een lijst met namen (DOSSIER 11.4). Dit vervangt de vraag of bevestigen per gezichtspunt verantwoord is.
8. **Iemand in dienst bij een leverancier, voor de jurist** (P.13a, J12 open punt 2). Werkt iemand in dienst van een leverancier onder leiding van het bedrijf, dan is dat ter beschikking stellen van arbeid (DOSSIER 7.4). Voorstel in J12: de neutrale melding van DOSSIER 7.4 bij de leverancier als hij iemand in dienst kiest en er bij zijn onderneming geen toelating staat. Tot de jurist antwoordt, toont P.13a niets. Vraag er ook bij of een bedrijf vanaf 2028 moet kunnen zien of zijn leverancier is toegelaten.
9. **Berichten, voor de jurist** (P.14, J4 open punt). Hoe lang de chat en de berichten blijven: nu zolang het project of de relatie bestaat, en Kordis wist niets vanzelf; de privacyverklaring pilot 1.0 zegt dat. Of het bedrijf voor de gesprekken met een collega verwerkingsverantwoordelijke is, nu de eigenaar ze niet leest. En: de verklaring belooft dat wie een account heeft bericht krijgt van een nieuwe versie; daar is nog niets voor gebouwd. Dat moet er zijn voor de pilot.
10. **Bevestigen na tekenen, voor de jurist** (R.1, 27-12, vervangt Bevestigen na afronden van P.24). Besloten: een zzp'er staat pas op Bevestigd als zijn dossier is vastgelegd en de opdrachtbevestiging door allebei is getekend; dan gaat het vanzelf. Vraag of een opdrachtbevestiging die de zzp'er niet tekent nog iets vastlegt, en wat het bedrijf dan moet doen. Verandert het, dan is het een regel in `booking_dossier_done` (DATABASE 16.10).
11. **Crew zichtbaar voor een opdrachtgever, voor de jurist** (ontwerp Uitvragen, 27-12). Een leverancier kan zijn crew zichtbaar zetten voor een opdrachtgever: namen en beschikbaarheid. Een zzp'er in die crew stemt daar zelf mee in, standaard uit; iemand in dienst volgt de leverancier. Vraag of dat genoeg is voor de AVG, en of iemand in dienst ook zelf moet instemmen.
12. **De keten zonder prijs, voor de jurist** (0117, 30-12, ARCHITECTUUR 3.161). Besloten: het bedrijf bovenaan ziet niet wat een schakel zijn eigen mensen betaalt, alleen naam, rollen, dagen, ontbrekende certificaten en of er een vastgelegd dossier is. Bemiddeling is uit Kordis gehaald. Vraag de jurist of het bedrijf bovenaan voor zijn eigen zorgplicht toch iets van de afspraken in de keten moet kunnen zien.

## 9. De laptop

1. **De map niet laten synchroniseren met iCloud.** Het project staat nog op het Bureaublad. Daar verschenen kopieën met " 2" in de naam, en eerder verdween `CLAUDE.md`. Zet het in een map die niet synchroniseert, zoals `~/Projects/kordis`, en zeg het in de sessie.

## 9b. Voor de eerste betaalde klant

- **De bedragen van de treden bijstellen na de pilot** (MASTERPLAN besluit 38). Vraag de pilotbedrijven wat Kordis ze bespaart en wat ze zouden betalen. Een ander bedrag is een migratie op `core_tiers`.
- **De tien gratis dossiers uit de app halen** in de stap van het afrekenen (ARCHITECTUUR 3.155). Tot dan kan een zzp'er met eigen mensen in de pilot inhuren zonder te betalen.
- **Project verwijderen uitzetten** (27-12, ARCHITECTUUR 3.141). In het beheer, Instellingen, groep Pilot: zet Een project met alles wat eraan hangt verwijderen uit. Dan verdwijnt de knop bij elk project en weigert de database het.

## 10. Wat al staat

Voor Claude Code bij de volgende stappen. Zo nagekeken op 24-12, tenzij er iets anders staat.

**Supabase, inloggen**
- Zelf aanmelden staat uit, en Enable Email provider aan (Pascal, 0.4).
- Wachtwoord minimaal 12 tekens, en een link is een uur geldig (Pascal, 0.4). De code gaat daarvan uit (`register-account`, `accept-org-invite`).

**Supabase, geheimen van de functies** (de namen, nooit de waarden)
- `MAIL_API_KEY`, `MAIL_FROM`, `CONTACT_TO` en `SITE_ORIGINS` (20-12). `MAIL_FROM` is een tijdelijke afzender om te testen; Brevo verstuurt met een afzender op `brevosend.com`. `SITE_ORIGINS` laat de app op de laptop toe: zo werkten de uitnodigingen al vanaf `localhost:5173`.
- `GITHUB_CONTENT_TOKEN` en `GITHUB_REPO` (20-12), voor Berichten in het beheer (B.4).
- Ook `CRON_SECRET`, gelijk aan `cron_secret` in de Vault, met `project_url` ernaast (24-12). Nog niet: `SEND_EMAIL_HOOK_SECRET` (3.6), `KVK_API_KEY` (5).

**Supabase, gegevens**
- Migraties tot en met 0062, en alle 49 functies (24-12). De nachtelijke run staat om 03:30.
- Het testaccount `test-04@kordis-proef.invalid` met twee ondernemingen: het bedrijf Meers EventSupport en de eenmanszaak Meers Proef ZZP (KvK 00000001, niet echt). Wissel bovenaan het menu. Het is de enige beheerder, met de code uit een app gekoppeld. Alles gaat weg als het testaccount weggaat.
- Registreren met een uitnodiging werkte (0.5, 2.4); de mail om een adres te bevestigen komt via Brevo (`auth.confirm`).
- Het tellen van bezoek werkt op de live site (39 bezoeken op 24-12). Bekijken met `supabase/admin/bezoek.sql`.

**Vercel**
- `VITE_SUPABASE_URL` en `VITE_SUPABASE_PUBLISHABLE_KEY` voor Production en Preview (20-12).

**De laptop**
- `SUPABASE_SECRET_KEY` staat in `.env.local` (Pascal, 24-12), voor `npm run e2e`. Alleen Node leest hem. Claude Code ziet de waarde nooit.
- Chromium voor Playwright is binnen (24-12).
