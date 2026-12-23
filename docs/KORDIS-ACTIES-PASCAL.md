# Wat Pascal zelf nog moet doen

**Bijgewerkt:** 20-12-2026, bij stap 0.4

Dit zijn de stappen die Claude Code niet kan of mag doen: wat geld kost, een account, een sleutel, of een keuze die bij Pascal ligt. Is een stap gedaan, zeg het dan in de sessie. Claude Code controleert hem en haalt hem hier weg.

---

## 0. Inloggen instellen in Supabase (stap 0.4)

Alles in het project `kordis`, bij Authentication. Zeg in de sessie wat gedaan is; Claude Code kijkt het na.

1. **Nu: zelf aanmelden uitzetten.** Ga naar Sign In / Providers. Bovenaan, bij User Signups, zet je Allow new users to sign up uit en klik je op Save changes. Laat Enable Email provider aan, anders kan niemand meer inloggen. Nu kan iedereen met de publieke sleutel een account maken. Zo iemand ziet niets, maar het hoort uit (ARCHITECTUUR 3.4).
2. **Het wachtwoord.** Bij Sign In / Providers, klik in de lijst op Email (Enable Email provider blijft aan): minimum password length 12. Email OTP expiration 3600 seconden, zodat de link een uur geldig is, zoals de mail zegt.
3. **De adressen.** Bij URL Configuration: Site URL `https://kordis-iota.vercel.app`. Bij Redirect URLs: `https://kordis-iota.vercel.app/**`, `http://localhost:5173/**` en het adres van de voorbeelden van Vercel met `/**`. Later ook het eigen domein.
4. **Een testaccount voor de controle van 0.4.** Bij Users, Add user, Create new user: het adres `test-04@kordis-proef.invalid`, een wachtwoord dat je zelf kiest en niet deelt, en Auto Confirm User aan. Zeg het in de sessie: Claude Code probeert dan een fout wachtwoord en haalt het account daarna weg.
4a. **Het testaccount een onderneming geven (stap 0.6).** Een account uit het dashboard heeft geen profiel en geen onderneming, en de app toont dan Er ging iets mis. Plak `supabase/admin/testaccount-onderneming.sql` in de SQL Editor en klik op Run. Daarna kom je na het inloggen in de app, bij Testbedrijf. Verwijder het account bij Users als je klaar bent; het bedrijf blijft dan zonder eigenaar staan en mag weg.
5. **Registreren testen (stap 0.5 en 0.7).** Draai in een terminal `node scripts/invite-pilot.mjs` met je eigen e-mailadres erachter. Het vraagt de secret key van Supabase (Project Settings, API Keys); plak hem, hij wordt niet getoond en nergens bewaard. Open de link die je terugkrijgt: je ziet het welkom van de pilot (D1). Klik Maak je account en vul het formulier in. Je komt op E-mail bevestigen. De mail komt pas aan na deel 1; zeg het in de sessie, dan zoeken we uit hoe je zonder die mail inlogt.
5a. **Een collega uitnodigen testen (stap 0.7).** Kan pas met het scherm van Team (stap 0.10).
5b. **Secure email change uit (stap 0.8).** Bij Authentication, Sign In / Providers, klik op Email en zet Secure email change uit. Dan bevestigt alleen het nieuwe adres, zoals Instellingen, Account vraagt; het oude adres krijgt een bericht. Laat Enable email provider aan.
6. **De mails, pas na deel 1 (het domein en Brevo).** Bij Hooks: Add hook, Send Email hook, type HTTPS, URL `https://drdiccddawqszctkfmnc.supabase.co/functions/v1/auth-email`. Laat Supabase een geheim maken en zet dat bij Edge Functions, Secrets, als `SEND_EMAIL_HOOK_SECRET`. Zet ook de melding aan als een wachtwoord is gewijzigd (bij Emails, de meldingen over beveiliging). Daarna gaan de mails voor een nieuw wachtwoord met onze teksten via Brevo.

## 1. De mail laten werken (nodig om V.9 af te ronden)

De functies `submit-contact` en die van de nieuwsbrief staan in het project. Zonder deze stappen gaat er geen mail weg; ook de mail om een aanmelding voor de nieuwsbrief te bevestigen niet. Een aanmelding of een vraag komt dan wel binnen in de database (ARCHITECTUUR 3.23).

0. **Nu, om te testen (20-12): je eigen adres als afzender.** In Brevo bij Senders je eigen adres toevoegen en bevestigen, en dat adres als `MAIL_FROM` zetten (punt 6). Mail van een Gmail-adres via Brevo komt vaak in de spam of wordt geweigerd: alleen om te testen, niet voor de pilot. Vervang het door een adres op het eigen domein zodra dat er is. **Gedaan (20-12):** de vier geheimen staan in Supabase en de mail van een uitnodiging komt aan via Brevo, met een afzender op `brevosend.com`. De mails van het inloggen lopen nog via Supabase zelf (de hook staat uit).
1. **Een domein kiezen en kopen.** Dit kost geld. Mail moet van een eigen domein komen (BOUWPLAN 3). Zeg in de sessie welk domein het wordt.
2. **Een account bij Brevo maken.** Het gratis plan is genoeg: 300 mails per dag.
3. **Het domein in Brevo zetten.** Ga naar Senders, Domains and Dedicated IPs, dan Domains, en voeg het domein toe. Brevo geeft DNS-regels (DKIM, SPF en DMARC). Zet die bij de partij waar je het domein koopt. Wacht tot Brevo het domein als geverifieerd toont.
4. **Het volgen uitzetten in Brevo.** Zet het volgen van geopende mails en van klikken uit bij de instellingen voor transactionele mail.
5. **Een API-sleutel maken in Brevo.** Ga naar SMTP and API, dan API Keys. Bewaar hem alleen in Supabase, nooit in een bestand of een bericht.
6. **Vier geheimen zetten in Supabase.** Ga in het project `kordis` naar Edge Functions, dan Secrets:

| Naam | Waarde |
|---|---|
| `MAIL_API_KEY` | de API-sleutel uit Brevo |
| `MAIL_FROM` | het afzenderadres, bijvoorbeeld `Kordis <hallo@jouwdomein.nl>` |
| `CONTACT_TO` | het adres waar aanmeldingen en vragen bij jou binnenkomen |
| `SITE_ORIGINS` | `https://kordis-iota.vercel.app`, en later ook het eigen domein, gescheiden door een komma |

## 2. Vercel instellen (nodig om de formulieren en het tellen van bezoek op de live site te laten werken)

1. **Gedaan (20-12).** ~~Twee instellingen zetten in Vercel.~~ Ga naar het project, dan Settings, dan Environment Variables. Zet ze voor Production en voor Preview:

| Naam | Waarde |
|---|---|
| `VITE_SUPABASE_URL` | `https://drdiccddawqszctkfmnc.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | de publishable key, die met `sb_publishable_` begint. Je vindt hem in Supabase onder Project Settings, dan API Keys. Deze sleutel mag openbaar zijn |

2. **Gedaan (20-12)** met de push van V.17. ~~Opnieuw bouwen.~~
3. **Het domein aan Vercel koppelen**, zodra het er is. Ga naar Settings, dan Domains. Zeg het daarna in de sessie, zodat `SITE_ORIGINS` en de documenten worden bijgewerkt.

## 2a. De koppeling met de KvK (stap 0.9)

Zonder koppeling staat een KvK-nummer op Nog niet gecontroleerd en zegt de knop dat de KvK niet bereikbaar is. Verder werkt alles.

1. **Een abonnement op de API van de KvK aanvragen**, voor de Basisprofiel API, op developers.kvk.nl. Volgens de KvK kost dat € 6,40 per maand, en elke controle € 0,02. Kordis controleert een nummer na het registreren en als de eigenaar op Controleren klikt, hooguit een keer per dag per onderneming.
2. **De sleutel in Supabase zetten.** Bij Edge Functions, Secrets: `KVK_API_KEY` met de sleutel die je van de KvK krijgt. Zet hem nergens anders neer. Zeg het daarna in de sessie, dan controleren we een echt nummer.

## 2b. Jezelf beheerder maken (stap B.1)

1. **Je eigen account beheerder maken.** Open in Supabase, in het project `kordis`, de SQL Editor. Plak `supabase/admin/beheerder.sql`, zet je eigen e-mailadres op de plek van ADRES in de regel met insert, en draai het. Krijg je geen regel terug, dan bestaat er nog geen account met dat adres.
   Daarna voeg je een andere beheerder toe in het beheer zelf, bij Beheerders (`/beheer/beheerders`). Het script is alleen nodig voor de eerste.
2. **Het testaccount is nu ook beheerder**, om het beheer te bekijken. Dat gaat vanzelf weg als je het testaccount verwijdert.
3. **Het testaccount heeft twee ondernemingen** (21-12): het bedrijf Meers EventSupport en de eenmanszaak Meers Proef ZZP (KvK 00000001, niet echt). Wissel bovenaan het menu om de app als bedrijf of als zzp'er te zien. Ook dit gaat weg met het testaccount.
4. **Later: je eigen account gratis alles.** Zodra er modules te koop zijn, krijgen je eigen ondernemingen elke module met de bron `free` in `org_entitlements`, zonder einddatum. Dat zetten we op als je eigen account er is.
3. **De code uit een app koppelen** (stap B.2). Open `/beheer` na het inloggen. De eerste keer zie je een QR-code: scan die met een app zoals Google Authenticator of 1Password en typ de code. Daarna vraagt het beheer steeds de code. Doe dit voor je eigen account, en voor het testaccount als je wilt dat ik het beheer ermee bekijk.
4. **Telefoon kwijt?** Open in Supabase Authentication, Users, kies het account en haal bij Multi-Factor de koppeling weg. Daarna koppel je opnieuw bij `/beheer`.

## 2c. De sleutel van GitHub voor Berichten (stap B.4)

Zonder deze sleutel opent `/beheer/berichten` met een melding, en kun je niets opslaan.

1. **De sleutel maken.** Ga op GitHub naar Settings, Developer settings, Personal access tokens, Fine-grained tokens, en kies Generate new token.
   - Resource owner: `DevCompassDirectory`.
   - Expiration: een jaar.
   - Repository access: Only select repositories, en dan alleen `kordis`.
   - Permissions, Repository: Contents op Read and write. Verder niets.
   Is de organisatie zo ingesteld dat een sleutel eerst moet worden toegestaan, sta hem dan toe in de instellingen van de organisatie.
2. **De sleutel in Supabase zetten.** In het project `kordis`, Edge Functions, Secrets: zet `GITHUB_CONTENT_TOKEN` op de sleutel. Zet `GITHUB_REPO` op `DevCompassDirectory/kordis`. Plak de sleutel nergens anders, ook niet in de chat.
3. **Kijken of het werkt.** Open `/beheer/berichten`. Staan de negen artikelen er, dan werkt het.
4. **Na een jaar** loopt de sleutel af. Maak dan een nieuwe en vervang het geheim. Intrekken kan op GitHub op elk moment.

## 3. Controleren of het werkt

1. **De begrenzing opnieuw draaien**, na het volle uur. Je eigen internetadres mag dan een uur niet aanmelden.

```bash
VITE_SUPABASE_URL=https://drdiccddawqszctkfmnc.supabase.co node scripts/test-submit-contact.mjs
```

2. **De nieuwsbrief proberen**, als stap 1 en 2 klaar zijn: meld je aan op https://kordis-iota.vercel.app/blog, open de mail en klik op Aanmelding bevestigen. Pas na de knop op die pagina sta je op de lijst.
3. **Een echte vraag en een echte aanmelding versturen**, als stap 1 en 2 klaar zijn: een vraag via https://kordis-iota.vercel.app/contact, en een aanmelding via https://kordis-iota.vercel.app/pilot. Kijk of de bevestiging aankomt bij de afzender, en de mail bij `CONTACT_TO`. Kijk ook in de map met ongewenste mail.

3.3. **Het bezoek bekijken.** Staan de twee instellingen in Vercel, dan telt de live site mee. Open `supabase/admin/bezoek.sql`, plak een vraag in Supabase bij SQL Editor en draai hem. Het script leest alleen.

## 4. Keuzes en inhoud

1. **Een foto voor het blok Wie erachter zit op Home.** Het blok staat er nu zonder.
2. **Het eerste feit op Home:** blijft het "controleert weer", of wordt het "handhaaft weer"? Het tweede is preciezer (TEKSTEN-SITE 12).
3. **De nieuwe teksten nalezen:** Contact en Aanmelden voor de pilot (TEKSTEN-SITE 8), en de mails voor een vraag en een aanmelding (TEKSTEN-MAILS 1).
4. **De nieuwe teksten van V.10 nalezen:** de afsluiting van Voor zzp'ers na de pilot ("Maak je paspoort aan"), en de gesplitste regels over een eigen ploeg en over de prijs bij Met een eigen ploeg (TEKSTEN-SITE 10 en 11).
5. **De teksten van Veelgestelde vragen nalezen** (TEKSTEN-SITE 7), vooral de twee verbeteringen: "op of onder een wettelijke grens" en "Jullie tweeën", en de antwoorden na de pilot.
6. **De teksten om te lezen nalezen** (TEKSTEN-SITE 13): de kop van een artikel, de twee blokken Wat niet vaststaat en Zo werkt dit in Kordis, en de regels voor een verouderd artikel of bericht.
7. **De vijf artikelen met uitleg lezen**, in `content/uitleg/` of met `npm run dev` op `/blog?categorie=uitleg`. Wat bij het nakijken is veranderd, staat in KORDIS-LEREN-ARTIKELEN 7.
8. **Een pdf bij een bron.** Vind ik bij het nakijken een pdf die ik niet kan openen, dan zet ik hem hier. Jij geeft de link, ik lees hem en verbeter het artikel. Nog open: de regeling met het bedrag van € 39 voor het rechtsvermoeden, in de Staatscourant (zoek op zoek.officielebekendmakingen.nl). De folder van de SVB over Duitsland is verwerkt.

9. **De vier berichten van Backstage lezen** voor ze live gaan, in `content/blog/` of met `npm run dev` op `/blog`. Wat bij de bouw veranderde, staat in KORDIS-BLOG-BERICHTEN 7. De teksten van Backstage staan in TEKSTEN-SITE 14.
10. **De Kamerbrief over de verzuimboetes.** Bericht 4, Wat er sinds 1 januari 2027 geldt bij een controle, gaat pas live als die brief is gelezen. Geef de link of de pdf.
11. **De teksten van de nieuwsbrief nalezen** (TEKSTEN-SITE, De nieuwsbrief): de pagina's om te bevestigen en af te melden, en Houd me op de hoogte.
12. **De titels en omschrijvingen voor zoekmachines nalezen** (TEKSTEN-SITE 15). Ze staan ook in het tabblad van de browser, en in het voorbeeld als iemand een link deelt.
13. ~~Nog geen pilotbedrijf laten inhuren tot 2.7 af is.~~ Vervallen op 22-12: D2 staat er met 2.7.
14. **De nieuwe teksten van Persoon inhuren nalezen** (TEKSTEN-APP-M2A, Bij het bouwen erbij (2.6)), vooral de standaardnaam van een project dat Kordis maakt bij Inhuren vanaf het netwerk: "Klus {name}".
15. **De nieuwe teksten van de klus nalezen** (TEKSTEN-APP-M2B, Bij het bouwen erbij (2.7)), en de drie mails `mail.job.accepted`, `mail.job.declined` en `mail.job.proposal`. Probeer de klus een keer helemaal met twee eigen accounts: uitnodigen als bedrijf, de mail openen, accepteren als zzp'er.
16. **De tab Mensen proberen** (2.8), met dezelfde twee accounts: herinneren, een bericht sturen, en annuleren, een keer als bedrijf en een keer als zzp'er met Ik kan toch niet. Lees de mails `mail.job.reminder`, `mail.job.remindTodo`, `mail.job.cancelled`, `mail.job.withdrew` en `mail.job.message` (TEKSTEN-APP-M2B) en de nieuwe teksten onder Bij het bouwen erbij (2.8).
17. **Afronden proberen** (2.9), met dezelfde twee accounts na een geaccepteerde klus: Afronden op de tab Mensen, een vraag bevestigen, een keer afwijken met een toelichting, vraag 12 en 13 met de intake, en Bekijk de uitkomst. Lees de nieuwe teksten onder Bij het bouwen erbij (2.9) in TEKSTEN-APP-M2B. Let op: een paar bestaande teksten van E9 zeggen hem, zoals Kies wat voor hem geldt. Zeg of dat zo mag blijven.
18. **De twee sjablonen lezen** in `docs/sjablonen/`: de vaste afspraak en de opdrachtbevestiging, met de negen afspraken uit DOSSIER 10.7. Het is een concept; daarna leest de jurist ze. Zeg wat anders moet. Pas daarna zet Claude Code migratie 0049 in het project, met 0050 tot en met 0055 en de functies `lock-dossier` (2.11), die van tekenen (2.12), die van buitenland en documenten (2.13), `answer-report` (B.6), de zes van de uitvraag (2.14) migratie 0056 met `create-sub-booking` (2.15), migratie 0057 met `export-dossier` (2.16) en migratie 0058 met de nieuwe `export-dossier` (2.17), en migratie 0059 met `export-my-data`, `request-account-deletion` en `process-account-deletions` (2.18). Tot dan stelt E8 geen afspraak voor bij Aandachtspunten en kan niemand een dossier vastleggen.
19. **Het dossier proberen** (2.10), na een afgeronde klus: Bekijk en leg vast op de tab Mensen, een toelichting en een afspraak bij Aandachtspunten, een besluit bij Twijfel, en intrekken. Lees de nieuwe teksten onder Bij het bouwen erbij (2.10) in TEKSTEN-APP-M2B.
20. **Vastleggen proberen** (2.11), als 0049 en 0050 in het project staan: Vastleggen en bevestiging versturen op E8, de pdf openen bij Documenten, en kijken of de mail met de link naar ondertekenen aankomt. Lees de teksten onder Bij het bouwen erbij (2.11) in TEKSTEN-APP-M2B.
21. **Tekenen proberen** (2.12), als 0049 tot en met 0051 in het project staan: open de link uit de mail in een privévenster en teken als zzp'er, kijk of beide een mail krijgen en of Document bewaren de pdf met het bewijsblad geeft. Probeer Ik teken niet, Herinner en Intrekken, en zet op E12 een vaste afspraak klaar om te tekenen. Lees de teksten onder Bij het bouwen erbij (2.12) in TEKSTEN-APP-M2B: het bewijsblad, en dat de polis `staat niet in Kordis` als er geen is.
22. **De landenregels nakijken** (2.13), in `supabase/migrations/0053_country_rules_v1.sql`: per land wat op Zelf nagaan staat, en zeg per regel bevestigd of bewust zo gelaten (BOUWPLAN, de controles na het bouwen). Let op: gov.uk noemt de ETA voor het VK inmiddels als vereiste; die staat nu nog op Zelf nagaan, zoals DOSSIER 9.8 zegt. Zeg of hij een regel wordt. Lees ook de bronnen bij de A1: de SVB noemt minstens twee maanden werk als zelfstandige in Nederland.
23. **Buitenland en documenten proberen** (2.13), als 0049 tot en met 0053 in het project staan: een rol in Zwitserland of België, de vraag voor België, Herinner bij een item en de mail, het bewijs indienen als zzp'er op F4. Voeg op de tab Documenten een pdf toe voor iedereen en kijk of de mail aankomt. Lees de teksten onder Bij het bouwen erbij (2.13) in TEKSTEN-APP-M2B en M2C.
24. **Meldingen proberen** (B.6), als 0049 tot en met 0054 in het project staan: druk in de app bij een landenregel of een bron op Klopt dit niet meer?, en beantwoord de melding in het beheer op Meldingen. Kijk of de mail met je antwoord aankomt. Lees de teksten `app.report.*` en `admin.reports.*` in TEKSTEN-APP-M0 en de mail `mail.report.answered`, en de nieuwe rijen in de privacyverklaring (pilot 0.7).
25. **De uitvraag proberen** (2.14), als 0049 tot en met 0055 in het project staan: maak als bedrijf een uitvraag met twee rollen naar twee mensen, open de link uit de mail in een privévenster, log in als zzp'er en antwoord deels en ja. Wijs toe, geef iemand Dit keer niet en sluit de uitvraag. Kijk of de mails aankomen en of de klus op het project en in het dossier staat. Lees de teksten onder Bij het bouwen erbij (2.14) in TEKSTEN-APP-M2B.
26. **Een keten proberen** (2.15), als 0049 tot en met 0056 in het project staan: zet als zzp'er Zelf mensen inhuren aan, accepteer een klus en kies op F4 Iemand meenemen. Beantwoord de twee vragen, een keer met leiding bij het bedrijf, en kijk of de melding klopt. Verstuur de uitnodiging, accepteer als de tweede persoon, en kijk als het bedrijf op de tab Keten. Lees de teksten `hire.chain.*` in TEKSTEN-APP-M2A, `job.crew.*` in M2B en `chain.*` in M2C. Let op: `hire.chain.q2` is gelijkgetrokken met DOSSIER 7.3.
27. **Een bundel exporteren** (2.16), als 0049 tot en met 0057 in het project staan: open een vastgelegd dossier en kies Exporteren. Lees de pdf zoals een controleur hem leest: klopt de volgorde, mist er iets, staat er iets wat er niet hoort? Probeer ook Exporteer alle dossiers in het menu van het project, en een ingetrokken dossier. Lees de teksten `dossier.bundle.*` in TEKSTEN-APP-M2B en `project.export.*` in M2A.
28. **Startpunt, Dossiers en historie proberen** (2.17), als 0049 tot en met 0058 in het project staan: kijk op het Startpunt of je ziet wat er vandaag van je gevraagd wordt, en probeer Herinner. Zoek en filter op Dossiers, ook op uitkomst, en exporteer een selectie. Open op een project de tab Historie. Kijk ook als projectleider en als medewerker. Lees de teksten onder Bij het bouwen erbij (2.17) in TEKSTEN-APP-M2C en `common.filter.*` in M0.
29. **Gegevens en privacy klaarzetten** (2.18), voor migratie 0059 in het project gaat. Supabase, Edge Functions, Secrets: zet `CRON_SECRET` op een lange willekeurige waarde. Supabase, Project Settings, Vault: maak twee geheimen, `cron_secret` met dezelfde waarde en `project_url` met het adres van het project (`https://<ref>.supabase.co`). De migratie plant de nachtelijke run hoe dan ook, maar zonder die twee mislukt hij elke nacht zonder dat je het ziet, en wordt een aangevraagde verwijdering nooit uitgevoerd. Zet je ze er later bij, dan werkt hij vanaf de volgende nacht; de migratie hoeft niet opnieuw. Na de migratie: `npm run db:types`.
30. **Gegevens en privacy proberen** (2.18), als 0049 tot en met 0059 in het project staan en de drie functies erbij. Gebruik een apart testaccount dat je kwijt mag. Op `/instellingen/privacy`: vraag een kopie, wacht op de mail en bewaar hem; open de pdf en kijk of er alleen jouw gegevens in staan. Geef toestemming om mee te kijken en trek hem in. Vraag Account verwijderen, kijk naar de mail met de datum, en druk op Toch niet. Wil je het verwijderen echt zien, vraag het dan opnieuw en zet in Supabase bij dat profiel `deletion_due_at` op gisteren. De eerste nacht daarna is het account dicht en zijn de gegevens weg; de mail Je account is verwijderd komt de nacht erna, als de laatste ronde klaar is (ARCHITECTUUR 3.80). Lees de nieuwe teksten onder Bij het bouwen erbij (2.18) in TEKSTEN-APP-M2C, en de nieuwe versies van de privacyverklaring (pilot 0.8) en de pilotafspraak (pilot 0.2).

## 4a. Zoekmachines (V.18)

De site staat nu dicht voor zoekmachines: elke pagina zegt `noindex`, en de host stuurt dezelfde header mee (ARCHITECTUUR 3.33).

1. **Zeggen wanneer zoekmachines de site mogen vinden.** Dan zet Claude Code de schakelaar `searchEngines` in `src/site/config.ts` op `open` en haalt de header uit `vercel.json`. Waarschijnlijk tegelijk met het domein.
2. **Bij het domein:** zeg het in de sessie. Dan verandert `SITE_ORIGIN`, en laat je in Vercel het adres op vercel.app doorsturen naar het domein.
3. **Search Console van Google aanmelden**, met de lijst van pagina's (`/sitemap.xml`). Doe dat bij het domein: op een adres van vercel.app gaat dat alleen met een tag in de pagina.
4. **Een afbeelding voor een gedeelde link**, 1200 bij 630 pixels, met het merk. Tot die er is, toont een gedeelde link alleen de titel en de omschrijving.
5. **Het icoon in het tabblad** is een K in de kleur van het merk (`public/favicon.svg`). Heb je een eigen logo, geef het dan.

## 5. Juridisch

1. **De verwerkersovereenkomsten** van Vercel en Brevo accepteren of downloaden. Kijk bij Brevo na waar het de gegevens bewaart: de privacyverklaring van Brevo zegt alleen dat ze naar de Verenigde Staten en India kunnen. Staat er iets anders in dan in onze privacyverklaring 6, zeg het, dan komt er een nieuwe versie.
2. **De juridische teksten lezen**, op `/voorwaarden`, `/privacy`, `/impressum`, `/verwerkersovereenkomst` en `/cookies`, en de pilotafspraak in `content/juridisch/pilotafspraak.md`. Ze zijn nog niet door een jurist gelezen. Wat bij de bouw veranderde, staat in JURIDISCH 7. Wat de jurist nog moet doen, staat daar ook, bij 9 tot en met 15.
2a. **Kordis als handelsnaam bij de KvK**, en of er naast het Nederlandse btw-nummer ook een Duits hoort (JURIDISCH 7, punt 5 en 6).
2b. **De reservekopie bij Supabase:** kijk na wat het abonnement doet. Dan kan het in de teksten.
3. **Het bedrag van het rechtsvermoeden:** de uitleg over het rechtsvermoeden noemt nu de € 36 uit de wet (Stb. 2026, 158) en de € 39 die de Rijksoverheid noemt vanaf 1 januari 2027, met de bronnen. Veelgestelde vragen noemt nog geen bedrag. Zeg of die vraag hetzelfde moet zeggen als het artikel.

## 6. De laptop

1. **De map niet laten synchroniseren met iCloud.** In de map verschenen kopieën met " 2" in de naam, en eerder verdween `CLAUDE.md`. Dat past bij een Bureaublad dat met iCloud synchroniseert. Zet het project dan in een map die niet synchroniseert, zoals `~/Projects/kordis`, en zeg het in de sessie.
