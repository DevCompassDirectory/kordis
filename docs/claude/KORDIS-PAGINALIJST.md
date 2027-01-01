# KORDIS-PAGINALIJST

**Versie:** 0.16 (concept) | **Datum:** 27-12-2026 | **Status:** ter beoordeling

*Wijzigingen t.o.v. 0.15: een uitvraag aan het hele netwerk (ontwerp Uitvragen, ARCHITECTUUR 3.135). Uitvragen is J16, met zzp'ers en leveranciers in een lijst; Inplannen (J2) is akkoord geven. E14 en E15 vervallen, hun routes sturen door naar het project. E13 is alleen de lijst. KE-23 vervalt.*

*Wijzigingen t.o.v. 0.14: het project heeft vier stappen, Opzet, Uitvragen, Inplannen en Rond maken (P.24, ARCHITECTUUR 3.134). Uitvragen is nieuw, op `/projecten/:id/uitvragen`. Inhuur heet Inplannen, Dossiers heet Rond maken. Planningsoverzicht en bevestigen (J3) staat in Rond maken. Een document voor iedereen voeg je toe in Opzet.*

*Wijzigingen t.o.v. 0.13: het project heeft drie stappen, Opzet, Inhuur en Dossiers, en de tabs Chat en Historie ernaast (P.9a, ARCHITECTUUR 3.101). E4.1 heet Dossiers op `/projecten/:id/dossiers`. Documenten, Buitenland en Keten zijn onderdelen van Dossiers. Wat in Mensen over de klus ging, staat in Inhuur.*

*Wijzigingen t.o.v. 0.12: Planning (J) hoort bij de kern en staat nu in deel 1, ook crew leveren (J11 tot en met J15). De uitvraag wordt onderdeel van het project. Bij P.2 (24-12): de paginadocumenten van J staan er; J3 en J7 zijn onderdeel van Inhuur (J2), J6, J10 en J15 zijn tabs, J6 staat op `/netwerk/personeel`.*

*Wijzigingen t.o.v. 0.11: de besluiten van 19-12 uit de paginadocumenten. Nieuw: het blog Backstage (A22, A23). A2 is een tijdlijn met alle modules. A13 heet Met een eigen ploeg en staat op `/eigen-ploeg`. A4 gaat mee in wat tijdens de pilot live gaat. D1 dient ook voor een pilotbedrijf. E14 en F9 hebben een tweede route. De telling komt op 145 pagina's.*

*Wijzigingen t.o.v. 0.10: volgt KORDIS-FLOWS 0.10. Uitvraag is het woord voor mensen, offerteaanvraag voor leveranciers: N6 en N9 zijn hernoemd.*

*Wijzigingen t.o.v. 0.9: volgt KORDIS-FLOWS 0.9. Nieuw in de kern: de uitvraag aan beide kanten (E13, E14, E15, F7, F8, D4), kennismaken (D5), Mijn voorwaarden (F6) en Mijn opdrachtgevers en afspraken (F9). De route van N9 is gewijzigd om de uitvraag aan mensen en de offerteaanvraag aan leveranciers uit elkaar te houden.*

*Wijzigingen t.o.v. 0.8: volgt KORDIS-FLOWS 0.8. Nieuw in de kern: Persoon in het netwerk, met de vaste afspraken (E12). J10 gaat alleen nog over afspraken met crew-leveranciers. E11 heeft geen tarief meer.*

*Wijzigingen t.o.v. 0.7: volgt KORDIS-FLOWS 0.7. Nieuw: Onze rollen (H8) en Soorten certificaten in ons beheer (T3). E11 beschrijft nu ook de naam en de vereiste certificaten van een rol.*

*Wijzigingen t.o.v. 0.6: volgt KORDIS-FLOWS 0.6. Een zzp'er die zelf mensen inhuurt krijgt de pagina's van groep E erbij in dezelfde navigatie. Crew leveren is een optie bij H4 en geen eigen soort account, en de plankaart voor crew-leveranciers vervalt.*

*Wijzigingen t.o.v. 0.5: volgt KORDIS-FLOWS 0.5. Er zijn twee soorten accounts, bedrijf en zzp'er. Bij C2 en C3 komt er dus geen type verhuurder, organisator of leverancier bij: dat zijn bedrijven die een module aanzetten.*

*Wijzigingen t.o.v. 0.4: volgt KORDIS-FLOWS 0.4. Nieuw: Gegevens en privacy (H7), Onderhoud (L8), de tab Verblijf en maaltijden (N14), het aanvraagformulier en het aanbod van collega's bij Verhuur (R14, R15, R16), het platform (S) en ons eigen beheer (T). Elke pagina in deze lijst komt nu in minstens een flow voor.*

*Wijzigingen t.o.v. 0.3: volgt KORDIS-FLOWS 0.3. Nieuw is de module Verhuur en offertes (R), met twee pagina's op de site (A20, A21). Bij groep A staat het besluit dat een modulepagina pas op de site komt als de bouw van die module begint.*

*Wijzigingen t.o.v. 0.2: volgt KORDIS-FLOWS 0.2. Nieuw in de kern: de tab Rollen (E4.6) en Rol op het project (E11); E9 heet nu Afronden per persoon. Nieuw zijn de modules Accreditatie (P) en Ticketing als koppeling (Q), met hun pagina's op de site (A18, A19).*

*Wijzigingen t.o.v. 0.1: Voor bedrijven toegevoegd (A11), plus Voor crew-leveranciers en Voor organisatoren als voorstel. De vier modules zijn volledig uitgeschreven in J, K, L en N. Tabs op het project hebben nu een eigen nummer en een eigen route. Nieuw in de kern: Project bewerken, de tab Keten en Agenda koppelen.*

Dit is alleen de lijst. Per pagina werken we daarna een eigen document uit: wat erop staat, welke functie de pagina heeft en wat verder belangrijk is.

De kolom Herkomst zegt waar de pagina vandaan komt:

- **PAGES** = staat al in KORDIS-PAGES 1.3
- **Besluit** = volgt uit een besluit dat nog niet in PAGES is verwerkt
- **MASTERPLAN** = de functie staat in het MASTERPLAN, de pagina is nog nergens uitgewerkt
- **CORE-V2** = de pagina komt uit het oude planningsontwerp (PLANVENT-CORE-V2) en is daar al een keer bedacht
- **Voorstel** = staat nog nergens, we denken dat hij nodig is

Een tab op het project is een eigen scherm met een eigen route. Tabs staan daarom in de lijst, met het woord (tab) erachter.

De letters M en O zijn overgeslagen: M0 tot en met M4 zijn al de bouwfases, en de O lijkt te veel op een nul.

---

# Deel 1: de site en de kern

## A. Publieke site

| Nr | Pagina | Route | Herkomst |
|---|---|---|---|
| A1 | Home | `/` | PAGES |
| A2 | Functies: de tijdlijn met alle modules, hun functies en hun stand | `/functies` | PAGES, gewijzigd 19-12 |
| A3 | Functies: Mensen en dossiers | `/functies/mensen-en-dossiers` | Besluit 13-12 |
| A4 | Functies: Planning | `/functies/planning` | Besluit 13-12 |
| A5 | Functies: Uren en facturatie | `/functies/uren-en-facturatie` | Besluit 13-12 |
| A6 | Functies: Materiaal | `/functies/materiaal` | Besluit 13-12 |
| A7 | Functies: Evenement | `/functies/evenement` | Besluit 13-12 |
| A8 | Prijzen | `/prijzen` | PAGES |
| A9 | Veelgestelde vragen | `/veelgestelde-vragen` | PAGES |
| A10 | Contact | `/contact` | PAGES |
| A10a | Aanmelden voor de pilot, tot oktober 2027 | `/pilot` | PAGES |
| A11 | Voor bedrijven | `/voor-bedrijven` | Besluit 17-12 |
| A12 | Voor zzp'ers | `/voor-zzp` | Voorstel |
| A13 | Met een eigen ploeg (voor wie zelf inhuurt) | `/eigen-ploeg` | MASTERPLAN 4.7, gewijzigd 19-12 |
| A14 | Voor crew-leveranciers | `/voor-crew-leveranciers` | Voorstel |
| A15 | Voor organisatoren | `/voor-organisatoren` | Voorstel |
| A16 | Leren, overzicht. Opgegaan in A22, `/leren` verwijst door | `/leren` | PAGES |
| A17 | Leren, artikel. Opgegaan in A23, staat op `/blog/:slug` | `/leren/:slug` | PAGES |
| A18 | Functies: Accreditatie | `/functies/accreditatie` | Besluit 17-12 |
| A19 | Functies: Ticketing | `/functies/ticketing` | Besluit 17-12 |
| A20 | Functies: Verhuur en offertes | `/functies/verhuur` | Besluit 17-12 |
| A21 | Voor verhuurbedrijven | `/voor-verhuurbedrijven` | Voorstel |
| A22 | Backstage, het blog: overzicht met categorieen en de nieuwsbrief | `/blog` | Besluit 19-12 |
| A23 | Backstage, bericht | `/blog/:slug` | Besluit 19-12 |

Besluit 17-12, bijgesteld op 19-12: de tijdlijn op A2 toont alle modules met hun functies en een stand. Een eigen pagina over een module komt pas op de site als de bouw van die module begint. De uitzondering is Planning (A4): die pagina gaat mee in de pilot, met de stand Volgende stap. Voor A5 tot en met A7, A14, A15 en A18 tot en met A21 geldt de regel wel. Ze staan in deze lijst omdat dit het langetermijnplan is.

Wat tijdens de pilot live gaat: A1, A2, A3, A4, A8 tot en met A13, A22 en A23, en groep B. A16 en A17 zijn opgegaan in A22 en A23 (ARCHITECTUUR 3.28).

## B. Juridische pagina's

| Nr | Pagina | Route | Herkomst |
|---|---|---|---|
| B1 | Algemene voorwaarden | `/voorwaarden` | Besluit 13-12 |
| B2 | Privacyverklaring | `/privacy` | TEKSTEN, open punt 4 |
| B3 | Impressum | `/impressum` | TEKSTEN, open punt 4 |
| B4 | Verwerkersovereenkomst | `/verwerkersovereenkomst` | MASTERPLAN 11 |
| B5 | Cookies | `/cookies` | Voorstel |

## C. Account en toegang

| Nr | Pagina | Route | Herkomst |
|---|---|---|---|
| C1 | Inloggen | `/inloggen` | PAGES |
| C2 | Registreren, kiezen tussen bedrijf en zzp'er | `/registreren` | PAGES |
| C3 | Registreren, formulier | `/registreren/:type` | PAGES |
| C4 | E-mail bevestigen | `/e-mail-bevestigen` | PAGES |
| C5 | Wachtwoord vergeten | `/wachtwoord-vergeten` | PAGES |
| C6 | Wachtwoord herstellen | `/wachtwoord-herstellen` | PAGES |
| C7 | Betaling gelukt (terugkeer van Stripe) | `/betaling/gelukt` | Voorstel |
| C8 | Betaling afgebroken (terugkeer van Stripe) | `/betaling/afgebroken` | Voorstel |

## D. Pagina's via een link, zonder account

| Nr | Pagina | Route | Herkomst |
|---|---|---|---|
| D1 | Uitnodiging accepteren: voor een collega, en tijdens de pilot voor een bedrijf dat wij uitnodigen | `/uitnodiging/:token` | PAGES, gewijzigd 19-12 |
| D2 | Klus en dossier | `/klus/:token` | PAGES |
| D3 | Document ondertekenen | `/ondertekenen/:token` | PAGES |
| D4 | Uitvraag beantwoorden: welke projecten kan ik | `/uitvraag/:token` | Besluit 17-12 |
| D5 | Kennismaken en afspraken bekijken | `/kennismaking/:token` | Besluit 17-12 |
| D6 | Aanmelding voor de nieuwsbrief bevestigen | `/nieuwsbrief/bevestigen/:token` | V.15, ARCHITECTUUR 3.29 |
| D7 | Afmelden voor de nieuwsbrief | `/nieuwsbrief/afmelden/:token` | V.15, ARCHITECTUUR 3.29 |

## E. App: bedrijf

| Nr | Pagina | Route | Herkomst |
|---|---|---|---|
| E1 | Startpunt | `/start` | PAGES |
| E2 | Projecten, overzicht | `/projecten` | PAGES |
| E3 | Project aanmaken | `/projecten/nieuw` | PAGES |
| E4 | Projectdetail | `/projecten/:id` | PAGES |
| E4.1 | Rond maken (stap 4), was Dossiers en daarvoor Mensen | `/projecten/:id/dossiers`, ook `/mensen` | PAGES, besluit 25-12, hernoemd 27-12 |
| E4.2 | Documenten (toevoegen in Opzet, wie tekende in Rond maken) | `/projecten/:id/documenten` | PAGES |
| E4.3 | Buitenland (onderdeel van Rond maken) | `/projecten/:id/buitenland` | PAGES |
| E4.4 | Historie (tab naast de stappen) | `/projecten/:id/historie` | PAGES |
| E4.5 | Keten en onderaannemers (onderdeel van Rond maken) | `/projecten/:id/keten` | MASTERPLAN 4.5 |
| E4.6 | Rollen (in Opzet, stap 1) | `/projecten/:id/rollen` | Besluit 17-12 |
| E4.7 | Kosten (tab naast de stappen, eigenaar en planner) | `/projecten/:id/kosten` | O.54, ARCHITECTUUR 3.203 |
| E5 | Project bewerken | `/projecten/:id/bewerken` | Voorstel |
| E6 | Persoon inhuren: als pagina vervallen sinds 01-01-2027 (O.53a); de route opent Uitvragen | `/projecten/:id/inhuren` | PAGES, O.53a |
| E7 | Dossiers, overzicht | `/dossiers` | PAGES |
| E8 | Dossierdetail | `/dossiers/:id` | PAGES |
| E9 | Afronden per persoon (was: Checklist invullen) | `/dossiers/:id/afronden` | PAGES, gewijzigd 17-12 |
| E10 | Netwerk | `/netwerk` | PAGES |
| E11 | Rol op het project: naam, vereiste certificaten en de elf vragen over het werk | `/projecten/:id/rollen/:rolId` | Besluit 17-12 |
| E11 in een keten | De rol op je klus: de elf vragen van de eigen rol van een zzp'er die iemand meeneemt, onder zijn eigen klus | `/klussen/:id/rol/:rolId` | P.23, 27-12 |
| E12 | Persoon in het netwerk, met de vaste afspraken | `/netwerk/:id` | Besluit 17-12 |
| E13 | Uitvragen, overzicht | `/uitvragen` | Besluit 17-12. Sinds 27-12 alleen de lijst, die naar Uitvragen van het project (J16) leidt |
| E14 | Uitvraag maken | `/uitvragen/nieuw`, `/uitvragen/:id/bewerken` | Vervallen op 27-12: het paneel van J16. De routes sturen door naar het project |
| E15 | Uitvraag: antwoorden bekijken en toewijzen | `/uitvragen/:id` | Vervallen op 27-12: Wat er binnenkwam in J16, akkoord in J2. De route stuurt door naar het project |

## F. App: zzp'er

| Nr | Pagina | Route | Herkomst |
|---|---|---|---|
| F1 | Werk-paspoort | `/paspoort` | PAGES |
| F2 | Ondernemers-intake | `/paspoort/intake` | PAGES |
| F3 | Mijn klussen | `/klussen` | PAGES |
| F4 | Klusdetail | `/klussen/:id` | PAGES |
| F5 | Beschikbaarheid | `/beschikbaarheid` | PAGES |
| F6 | Mijn voorwaarden: prijs, toeslagen, reizen, verblijf | `/paspoort/voorwaarden` | Besluit 17-12 |
| F7 | Uitvragen aan mij, overzicht | `/mijn-uitvragen` | Besluit 17-12 |
| F8 | Uitvraag beantwoorden | `/mijn-uitvragen/:id` | Besluit 17-12 |
| F9 | Mijn opdrachtgevers en afspraken | `/opdrachtgevers`, een opdrachtgever op `/opdrachtgevers/:id` | Besluit 17-12 |

Het dossier van de eigen klus opent de zzp'er op E8 Dossierdetail. Een zzp'er die Zelf mensen inhuren aanzet, krijgt de pagina's van groep E erbij in dezelfde navigatie.

## G. App: voor iedereen

| Nr | Pagina | Route | Herkomst |
|---|---|---|---|
| G1 | Agenda | `/agenda` | PAGES |
| G2 | Te ondertekenen | `/ondertekenen` | PAGES |
| G3 | Meldingen | `/meldingen` | CORE-V2 |

## H. Instellingen

| Nr | Pagina | Route | Herkomst |
|---|---|---|---|
| H1 | Account | `/instellingen` | PAGES |
| H2 | Onderneming | `/instellingen/onderneming` | PAGES |
| H3 | Team en rollen | `/instellingen/team` | PAGES |
| H4 | Modules en abonnement | `/instellingen/modules` | PAGES |
| H5 | Meldingsvoorkeuren | `/instellingen/meldingen` | PAGES |
| H6 | Agenda koppelen: de agendalink, en met Planning een adres per eigen agenda | `/instellingen/agenda-koppeling` | CORE-V2 |
| H7 | Gegevens en privacy: kopie opvragen, account verwijderen | `/instellingen/privacy` | Voorstel |
| H8 | Onze rollen: de rollen van het bedrijf met hun eisen, en de voorbeeldrollen | `/instellingen/rollen` | Besluit 17-12 |
| H8 een rol | Een rol van het bedrijf: naam, certificaten en de elf vragen, dezelfde pagina als E11 | `/instellingen/rollen/:rolId` en `/instellingen/rollen/nieuw` | O.48, 31-12 |

## I. Systeempagina's

| Nr | Pagina | Route | Herkomst |
|---|---|---|---|
| I1 | Pagina niet gevonden | elke onbekende route | Voorstel |
| I2 | Geen toegang | bij een afgewezen rechtencheck | Voorstel |
| I3 | Er ging iets mis | bij een onverwachte fout | Voorstel |

---

## J. Planning

In de kern sinds 24-12 (MASTERPLAN besluit 33), en gebouwd voor de pilot in de fase MP van het BOUWPLAN. Alles wat een planner doet, hangt aan het project, sinds 27-12 in vier stappen: Opzet (de rollen, Dagen en shifts, J1, en de documenten, E4.2), Uitvragen (J2), Inplannen (J2) en Rond maken (E4.1) (ARCHITECTUUR 3.101, 3.134). De uitvraag (E13 tot en met E15) en crew aanvragen zijn onderdeel van Uitvragen. De paginadocumenten staan sinds P.2 (24-12) in `docs/paginas/`, de keuzes in ARCHITECTUUR 3.89.

### Bedrijf

| Nr | Pagina | Route | Plek |
|---|---|---|---|
| J1 | Dagen en shifts | `/projecten/:id/dagen` opent Opzet bij Dagen en shifts | in Opzet, stap 1, onder de rollen |
| J16 | Uitvragen | `/projecten/:id/uitvragen` | stap 2 van het project, sinds 27-12. Het hele netwerk in een uitvraag: zzp'ers per shift, leveranciers met aantallen en namen, met wat terugkomt en Plekken bijvragen |
| J2 | Inplannen, was Inhuur | `/projecten/:id/team` | stap 3 van het project. Akkoord geven op wie voorlopig staat, eigen mensen inplannen. Met J7 erin, en de klus per persoon |
| J3 | Planningsoverzicht en bevestigen | onderdeel van E4.1 | begroot tegenover gepland en Planning bevestigen staan sinds 27-12 in Rond maken. Inplannen toont het overzicht met Naar Rond maken |
| J4 | Chat | `/projecten/:id/chat` | tab naast de stappen van het project |
| J5 | Planbord over alle projecten | `/planning` | menu, Plannen |
| J6 | Eigen personeel | `/netwerk/personeel` | tab van Netwerk |
| J7 | Afmeldingen en vervanging | onderdeel van J2 | een afmelding is een open plek in Inplannen; afmelden doe je in F4 of G1. Bij crew kiest de leverancier de vervanger (J12) |
| J8 | Berichten | `/berichten`, een gesprek op `/berichten/:soort/:id` | menu, voor iedereen |
| J9 | Terugblik | `/terugblik`, een klus op `/terugblik/:id` | geen eigen plek: via de melding, E12, F1 en F9 |
| J10 | Afspraken met crew-leveranciers | `/netwerk/afspraken` | tab van Netwerk |

### Crew-leverancier

Wie Crew leveren aanzet (H4), een bedrijf of een zzp'er die zelf inhuurt. Geen eigen prijs: het zit in de kern.

| Nr | Pagina | Route | Plek |
|---|---|---|---|
| J11 | Aanvragen | `/aanvragen` | menu, groep Crew leveren |
| J12 | Aanvraagdetail met crew toewijzen | `/aanvragen/:id`, en op een telefoon Persoon inhuren op `/aanvragen/:id/inhuren` | vanuit J11 |
| J13 | Mijn crew | `/crew` | menu, groep Crew leveren |
| J14 | Crewlid | `/crew/:id` | vanuit J13 |
| J15 | Beschikbaarheid van de crew | `/crew/beschikbaarheid` | tab van J13 |

### Wat Planning verandert aan bestaande pagina's

Elk document hieronder heeft een hoofdstuk Met Planning (P.2, 24-12).

| Bestaande pagina | Wat erbij komt |
|---|---|
| E3 Project aanmaken | na opslaan de stappen, op Opzet; dupliceren (PL-12) |
| E4 Projectdetail | de vier stappen Opzet, Uitvragen, Inplannen en Rond maken, met de tellingen in de tegels; Chat en Historie ernaast |
| E4.1 Rond maken | het dossier per persoon, het overzicht met Planning bevestigen (J3), wie de documenten tekende, Buitenland en Keten; de klus staat in Inplannen |
| E5 Project bewerken | de periode zet de dagen in Dagen; korter kan niet als er mensen op die dagen staan |
| E6 Persoon inhuren | geen pagina meer (O.53a); het formulier opent als paneel vanuit Inplannen, met de shifts, onder een klus (meenemen) en vanuit een crewaanvraag (J12) |
| E10 Netwerk | tabs Eigen personeel en Afspraken met crew-leveranciers, favorieten, notities, crew-leveranciers |
| E12 Persoon in het netwerk | favoriet, notitie, terugblikken, inplannen |
| E13 tot en met E15 Uitvraag | sinds 27-12 vervallen in J16 en J2; de lijst E13 blijft |
| D1 Uitnodiging accepteren | de rol crew heet Crewlid; de rol medewerker is inplanbaar |
| D2 Klus en dossier | accepteren per shift, een tegenvoorstel op dagen en tijden |
| D4 Uitvraag beantwoorden | antwoorden per dag of shift |
| F1 Werk-paspoort | kiezen of terugblikken op het paspoort staan |
| F4 Klusdetail | de shifts, afmelden, een tegenvoorstel, chat en berichten |
| F5 Beschikbaarheid | bezet uit de eigen agenda's, per tijd |
| F9 Mijn opdrachtgevers | Bericht sturen, de chat van een project, terugblikken |
| G1 Agenda | shifts in plaats van hele periodes; eigen personeel en afmelden |
| G3 Meldingen | de soorten meldingen van Planning |
| H3 Team en rollen | de rol medewerker wordt inplanbaar; crewleden staan in de lijst |
| H4 Modules en abonnement | de optie Crew leveren, zonder eigen prijs |
| H5 Meldingsvoorkeuren | de groepen Planning, Berichten en Crew leveren |
| H6 Agenda koppelen | Google en Outlook koppelen, twee kanten op; een adres per agenda voor iCloud en de rest (28-12) |
| C2 en C3 Registreren | niets: crew leveren zet je aan bij H4 |

# Deel 2: de modules

## K. Module Uren en facturatie

### Bedrijf

| Nr | Pagina | Route | Herkomst |
|---|---|---|---|
| K1 | Uren (tab) | `/projecten/:id/uren` | MASTERPLAN 6 |
| K2 | Uren, akkoord geven over alle projecten | `/uren` | MASTERPLAN 6 |
| K3 | Facturen, overzicht | `/facturen` | MASTERPLAN 6 |
| K4 | Factuurdetail | `/facturen/:id` | Voorstel |
| K5 | Rapportages | `/rapportages` | MASTERPLAN 6 |
| K6 | Koppeling met het boekhoudpakket | `/instellingen/koppelingen` | MASTERPLAN 6 |
| K7 | Toeslagen | `/instellingen/toeslagen` | Voorstel |

### Zzp'er

| Nr | Pagina | Route | Herkomst |
|---|---|---|---|
| K8 | Mijn uren | `/mijn-uren` | MASTERPLAN 6 |
| K9 | Mijn facturen | `/mijn-facturen` | MASTERPLAN 7.1 |
| K10 | Factuur bevestigen | `/mijn-facturen/:id` | MASTERPLAN 7.1 |

### Wat Uren en facturatie verandert aan bestaande pagina's

| Bestaande pagina | Wat erbij komt |
|---|---|
| F4 Klusdetail | uren invullen en indienen per shift |
| E8 Dossierdetail | de factuur naast de opdrachtbevestiging |
| E1 Startpunt | uren die wachten op akkoord |

## L. Module Materiaal

| Nr | Pagina | Route | Herkomst |
|---|---|---|---|
| L1 | Materiaal (tab) | `/projecten/:id/materiaal` | MASTERPLAN 6 |
| L2 | Voorraad, overzicht | `/materiaal` | MASTERPLAN 6 |
| L3 | Materiaal toevoegen | `/materiaal/nieuw` | Voorstel |
| L4 | Materiaaldetail met keuringen en certificaten | `/materiaal/:id` | MASTERPLAN 6 |
| L5 | Keuringen, wat verloopt | `/materiaal/keuringen` | MASTERPLAN 6 |
| L6 | Uitgifte en inname | `/materiaal/uitgifte` | MASTERPLAN 6 |
| L7 | Schade | `/materiaal/schade` | MASTERPLAN 6 |
| L8 | Onderhoud | `/materiaal/onderhoud` | Besluit 17-12 |

### Wat Materiaal verandert aan bestaande pagina's

| Bestaande pagina | Wat erbij komt |
|---|---|
| E1 Startpunt | keuringen die verlopen, materiaal dat nog niet terug is |

## N. Module Evenement

### Organisator

| Nr | Pagina | Route | Herkomst |
|---|---|---|---|
| N1 | Draaiboek (tab) | `/projecten/:id/draaiboek` | MASTERPLAN 6 |
| N2 | Callsheets (tab) | `/projecten/:id/callsheets` | MASTERPLAN 6 |
| N3 | Leveranciers op het project (tab) | `/projecten/:id/leveranciers` | MASTERPLAN 6 |
| N4 | Terrein en tijdslots (tab) | `/projecten/:id/terrein` | MASTERPLAN 6 |
| N5 | Materieel (tab) | `/projecten/:id/materieel` | MASTERPLAN 6 |
| N6 | Offerteaanvraag maken | `/projecten/:id/leveranciers/aanvraag` | MASTERPLAN 6 |
| N7 | Leveranciers, overzicht | `/leveranciers` | Voorstel |
| N8 | Leverancierdetail met bedrijfs-paspoort | `/leveranciers/:id` | MASTERPLAN 6 |
| N14 | Verblijf en maaltijden (tab) | `/projecten/:id/verblijf` | CORE-V2 |

### Leverancier

| Nr | Pagina | Route | Herkomst |
|---|---|---|---|
| N9 | Offerteaanvraag en offerte, zonder account | `/offerteaanvraag/:token` | Voorstel |
| N10 | Tijdslot kiezen, zonder account | `/tijdslot/:token` | Voorstel |
| N11 | Callsheet bekijken, zonder account | `/callsheet/:token` | Voorstel |
| N12 | Bedrijfs-paspoort | `/bedrijfspaspoort` | MASTERPLAN 6 |
| N13 | Mijn leveringen | `/leveringen` | Voorstel |

### Wat Evenement verandert aan bestaande pagina's

| Bestaande pagina | Wat erbij komt |
|---|---|
| G1 Agenda | leveranciers en materieel op dezelfde tijdlijn als de mensen |
| C2 en C3 Registreren | niets: een leverancier die een account maakt, meldt zich aan als bedrijf |

## P. Module Accreditatie

### Organisator

| Nr | Pagina | Route | Herkomst |
|---|---|---|---|
| P1 | Accreditatie (tab): soorten, zones en dagen | `/projecten/:id/accreditatie` | Besluit 17-12 |
| P2 | Aantallen per partij | `/projecten/:id/accreditatie/partijen` | Voorstel |
| P3 | Lijst van geaccrediteerden | `/projecten/:id/accreditatie/lijst` | Voorstel |
| P4 | Aanvragen beoordelen | `/projecten/:id/accreditatie/aanvragen` | Voorstel |
| P8 | Balie: bandjes en passen uitgeven | `/poort/balie` | Voorstel |
| P9 | Poort: scannen | `/poort` | Voorstel |
| P10 | Wie is er op het terrein, telling per zone | `/projecten/:id/accreditatie/aanwezig` | Voorstel |

### Partijen en gasten, zonder account

| Nr | Pagina | Route | Herkomst |
|---|---|---|---|
| P5 | Eigen mensen en voertuigen aanmelden | `/aanmelden/:token` | Voorstel |
| P6 | Accreditatie aanvragen | `/accreditatie/aanvragen/:token` | Voorstel |
| P7 | Mijn accreditatie, met de code | `/accreditatie/:token` | Voorstel |

### Wat Accreditatie verandert aan bestaande pagina's

| Bestaande pagina | Wat erbij komt |
|---|---|
| F4 Klusdetail | de eigen accreditatie met de code |
| N4 Terrein en tijdslots | aankomsten die de poort meldt |

## Q. Module Ticketing (koppeling)

| Nr | Pagina | Route | Herkomst |
|---|---|---|---|
| Q1 | Koppeling met de ticketaanbieder | `/projecten/:id/tickets/koppeling` | Besluit 17-12 |
| Q2 | Tickets (tab): ingelezen kaarten, soorten koppelen aan dagen en zones | `/projecten/:id/tickets` | Besluit 17-12 |
| Q3 | Opkomst per dag en per uur | `/projecten/:id/tickets/opkomst` | Voorstel |

Scannen gebeurt op P9, dezelfde poortpagina als bij Accreditatie.

## R. Module Verhuur en offertes

### Verhuurder

| Nr | Pagina | Route | Herkomst |
|---|---|---|---|
| R1 | Aanvragen en offertes, overzicht | `/offertes` | Besluit 17-12 |
| R2 | Offerte maken | `/offertes/nieuw` | Besluit 17-12 |
| R3 | Offertedetail | `/offertes/:id` | Besluit 17-12 |
| R4 | Beschikbaarheid per artikel, met opties en buffertijd | `/materiaal/beschikbaarheid` | Besluit 17-12 |
| R5 | Klanten, overzicht | `/klanten` | Voorstel |
| R6 | Klantdetail | `/klanten/:id` | Voorstel |
| R9 | Bijhuren bij een collega | `/materiaal/bijhuren` | Voorstel |
| R10 | Paklijst en laadlijst | `/projecten/:id/paklijst` | Voorstel |
| R11 | Inzicht: bezetting, omzet en gemiste aanvragen | `/verhuur/inzicht` | Voorstel |
| R12 | Prijzen en voorwaarden | `/instellingen/verhuur` | Voorstel |
| R14 | Aanvraagformulier instellen | `/instellingen/verhuur/formulier` | Besluit 17-12 |
| R16 | Vrij materiaal van collega's | `/materiaal/aanbod` | Besluit 17-12 |

### Klant, zonder account

| Nr | Pagina | Route | Herkomst |
|---|---|---|---|
| R7 | Offerte bekijken en akkoord geven | `/offerte/:token` | Besluit 17-12 |
| R8 | Afleverbon tekenen | `/afleverbon/:token` | Voorstel |
| R15 | Aanvraagformulier op de site van de verhuurder | `/aanvraag/:bedrijf` | Besluit 17-12 |

### Wat Verhuur en offertes verandert aan bestaande pagina's

| Bestaande pagina | Wat erbij komt |
|---|---|
| L3 Materiaal toevoegen | per stuk of als aantal |
| L4 Materiaaldetail | onderdelen, prijs, buffertijd, arbeidsnorm, documenten voor de klant |
| L6 Uitgifte en inname | afvinken tegen de paklijst |
| L7 Schade | foto's, en doorzetten naar de factuur |
| E4.6 Rollen | rollen die uit de arbeidsnorm van een offerte komen |
| K3 Facturen | verhuurfacturen, ook zonder de module Uren |
| N9 Offerteaanvraag en offerte | een offerteaanvraag van een organisator komt binnen als aanvraag |

## S. Het platform

| Nr | Pagina | Route | Herkomst |
|---|---|---|---|
| S1 | Koppelingen: sleutels en seintjes voor eigen systemen | `/instellingen/api` | MASTERPLAN 6.1 |
| S2 | Huisstijl | `/instellingen/huisstijl` | MASTERPLAN 6.1 |

### Wat het platform verandert aan bestaande pagina's

| Bestaande pagina | Wat erbij komt |
|---|---|
| H1 Account | de taalkeuze werkt voor Engels en Duits |
| C3 Registreren | de keuze van een sector |
| P9, L6, K8 | werken zonder verbinding |
| Elke pagina | een vraagteken naar het artikel en een knop om ons iets te vragen |

## T. Ons eigen beheer

Alleen voor ons. Niemand buiten Kordis ziet deze pagina's.

| Nr | Pagina | Route | Herkomst |
|---|---|---|---|
| T1 | Aanmeldingen, vragen en klanten | `/beheer` | Voorstel |
| T2 | Meldingen over regels en bronnen, met de controledata | `/beheer/meldingen` | DOSSIER 11.3, `docs/paginas/T02-meldingen.md`. Bouw: B.6, na 2.13 |
| T3 | Soorten certificaten | `/beheer/certificaten` | Besluit 17-12. Gebouwd in B.5 (ARCHITECTUUR 3.58) |
| T4 | Bezoek: het dashboard met de eigen telling | `/beheer/bezoek` | Besluit 20-12, paginadocument T04 |
| T5 | Berichten in Backstage maken en bewerken | `/beheer/berichten` en `/beheer/berichten/:slug` | Besluit 20-12, paginadocument T05 |
| T6 | Fouten in de app | `/beheer/fouten` | Besluit 20-12. Bouw: B.7 |
| T7 | Nieuwsbrief: de inschrijvingen | `/beheer/nieuwsbrief` | Besluit 20-12. Bouw: B.8 |
| T8 | Beheerders | `/beheer/beheerders` | Besluit 20-12. Bouw: B.9 |
| T9 | Instellingen van Kordis | `/beheer/instellingen` | Besluit 20-12. Bouw: B.10 |

Het beheer wordt gebouwd in stap MB van het BOUWPLAN, direct na M0 (besloten op 20-12).

---

## Telling

| Groep | Pagina's | Tabs |
|---|---|---|
| A. Publieke site | 23 | |
| B. Juridisch | 5 | |
| C. Account en toegang | 8 | |
| D. Via een link | 7 | |
| E. Bedrijf | 15 | 6 |
| F. Zzp'er | 9 | |
| G. Voor iedereen | 3 | |
| H. Instellingen | 8 | |
| I. Systeem | 3 | |
| J. Planning | 7 | 6 |
| **Deel 1: site en kern** | **86** | **12** |
| K. Uren en facturatie | 9 | 1 |
| L. Materiaal | 7 | 1 |
| N. Evenement | 8 | 6 |
| P. Accreditatie | 9 | 1 |
| Q. Ticketing | 2 | 1 |
| R. Verhuur en offertes | 15 | |
| S. Platform | 2 | |
| T. Beheer | 5 | |
| **Deel 2: modules en platform** | **57** | **10** |
| **Alles samen** | **143** | **22** |

De pagina van een opdrachtgever blijft onderdeel van F9 en telt niet apart, net als het bewerken van een concept bij E14. Bij J tellen J3 en J7 niet apart: J3 is onderdeel van Rond maken (E4.1), J7 van Inplannen (J2). Uitvragen telt niet apart: het hoort bij J2. E14 en E15 tellen nog als pagina, al openen ze met Planning als paneel in Uitvragen.
