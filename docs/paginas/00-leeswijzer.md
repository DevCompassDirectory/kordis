# Paginadocumenten: leeswijzer

**Versie:** 0.1 (concept) | **Datum:** 19-12-2026 | **Status:** ter beoordeling

Elke pagina uit KORDIS-PAGINALIJST krijgt een eigen document: wat erop staat, welke functie de pagina heeft en wat verder belangrijk is. Dit document zegt hoe die documenten zijn opgebouwd, welke regels voor elke pagina gelden en hoe ver we zijn.

Leidend: KORDIS-FLOWS 0.11 (hoe gebruikers lopen), KORDIS-MASTERPLAN 3.1 (wat het product belooft), KORDIS-DOSSIER 0.3 (de inhoud), KORDIS-DATABASE 2.0 (de gegevens en wie wat mag), KORDIS-DESIGN (hoe het eruitziet).

De paginadocumenten vervangen KORDIS-PAGES. De letterlijke teksten staan er niet in: die komen in KORDIS-TEKSTEN. Een paginadocument zegt wat een blok moet vertellen, niet met welke woorden.

---

## 1. Hoe een paginadocument is opgebouwd

| Onderdeel | Wat erin staat |
|---|---|
| Kop | nummer, route, voor wie, fase, in welke flows de pagina voorkomt, en of hij nieuw is of al gebouwd |
| 1. Functie | waar de pagina voor is, in een paar zinnen |
| 2. Hoe je hier komt en waar je heen gaat | de pagina's ervoor en erna |
| 3. Wat erop staat | de blokken, in de volgorde waarin ze op de pagina staan |
| 4. Wat je er kunt doen | de handelingen, met wat er daarna gebeurt |
| 5. Standen | leeg, laden, mislukt, en bijzondere standen |
| 6. Gegevens | welke tabellen en functies uit KORDIS-DATABASE |
| 7. Wie wat mag | wie de pagina ziet en wie wat mag doen |
| 8. Wat verder belangrijk is | regels, valkuilen, wat de pagina nooit doet |
| 9. Open punten | wat jullie of de jurist nog moeten beslissen |
| Klaar wanneer | waaraan we zien dat de pagina af is |

Een onderdeel dat bij een pagina niets zegt, blijft weg. Een publieke pagina heeft bijvoorbeeld geen rechten.

---

## 2. Regels voor elke pagina

Deze regels staan niet in elk document opnieuw.

1. **Een primaire actie**, of de vaststelling dat er geen is.
2. **Drie standen**: leeg, laden en mislukt. Ze horen bij het ontwerp van de pagina, niet bij de afwerking.
3. **Een titel die zegt waar je bent**, in zinsstijl.
4. **De route is bewaakt**, niet alleen de knop verborgen. De database bewaakt de grens (KORDIS-DATABASE hoofdstuk 10), de interface volgt.
5. **Geen letterlijk pad in de code.** Elke route is een sleutel in `routes.ts`. Het Nederlands heeft geen voorvoegsel, een andere taal wel.
6. **Geen zichtbare tekst in een component.** Alles loopt via `i18next`, met een naamruimte per deel.
7. **Je, nooit u.** Bedragen als € 39,50.
8. **Beschrijvend, niet oordelend.** Geen zin wekt de indruk dat Kordis of de Belastingdienst iets goedkeurt (MASTERPLAN 4.6).
9. **Namen komen uit de kaarten** (`profile_cards` en `org_cards`), nooit uit de tabellen zelf.
10. **Lezen kan altijd, maken vraagt een recht.** Wie heeft opgezegd, ziet zijn gegevens en kan exporteren. Een knop die iets nieuws maakt, zegt dan waarom dat niet kan en wijst naar Modules en abonnement.

### De bewakers

| Bewaker | Controleert | Bij afwijzing |
|---|---|---|
| Ingelogd | er is een sessie | naar inloggen, en daarna terug |
| Juiste partij | de onderneming waarvoor je werkt past bij de pagina | naar het eigen startpunt |
| Rol | de rol binnen het bedrijf | de pagina Geen toegang |
| Module | het recht op de module | naar Modules en abonnement |
| Token | een geldig token | de pagina zegt wie de link stuurde en laat een nieuwe vragen |

### De navigatie

Er zijn twee uitgangspunten: die van de zzp'er en die van het bedrijf. De app volgt de onderneming waarvoor je op dat moment werkt, niet de gebruiker.

| | Zzp'er | Bedrijf |
|---|---|---|
| Start | Werk-paspoort | Startpunt |
| Hoofdmenu | Paspoort, Klussen, Uitvragen, Opdrachtgevers, Agenda | Startpunt, Projecten, Planbord, Uitvragen, Dossiers, Netwerk, Agenda |
| Voor iedereen | Berichten, Te ondertekenen, Meldingen, Instellingen | Berichten, Te ondertekenen, Meldingen, Instellingen |

Een zzp'er die Zelf mensen inhuren aanzet, krijgt Projecten, Planbord, Dossiers en Netwerk erbij in dezelfde navigatie. De uitvragen die hij krijgt en de uitvragen die hij stuurt staan dan onder een kop, met twee tabs.

Met Planning (24-12): het Planbord staat onder Werk na Projecten, voor eigenaar en planner. Berichten is er voor iedereen, voor Te ondertekenen. Wie Crew leveren aanzet (H4), krijgt de groep Crew leveren met Aanvragen en Mijn crew, voor eigenaar en planner. De volledige navigatie staat in COMPONENTS 5.4.

### Tijdens de besloten pilot

Van april tot oktober 2027 werkt Kordis alleen met uitgenodigde bedrijven (MASTERPLAN 7.3). Dat verandert drie dingen op elke pagina waar het speelt:

- **Registreren kan alleen met een uitnodiging.** Elke knop op de site die later naar registreren leidt, leidt nu naar de aanmelding als pilot.
- **Er wordt niet betaald.** De pagina's rond betalen worden aan het einde van de pilot gebouwd.
- **Wat de jurist nog niet heeft gelezen, zegt dat erbij** waar het ertoe doet.

Elk document zegt onder Standen wat er tijdens de pilot anders is.

---

## 3. Hoe ver we zijn

| Groep | Pagina's | Stand |
|---|---|---|
| A. Publieke site, wat in de pilot live gaat | A1, A2, A3, A4, A8 tot en met A13, A16, A17, en het blog als A22 en A23 | concept, 19-12 |
| B. Juridische pagina's | B1 tot en met B5 | concept, 19-12 |
| C. Account en toegang | C1 tot en met C8 | concept, 19-12 |
| D. Pagina's via een link | D1 tot en met D5, met het gedeelde patroon in D00 | concept, 19-12 |
| E. Bedrijf | E1 tot en met E6, het project met zijn stappen en de tabs ernaast (E4, sinds 25-12; vier stappen sinds 27-12), en de rechten en patronen in E00 | concept, 19-12 |
| E. Bedrijf, vervolg | E7 tot en met E15 | concept, 19-12 |
| F. Zzp'er | F1 tot en met F9 | concept, 19-12 |
| G. Voor iedereen | G1 tot en met G3 | concept, 19-12 |
| H. Instellingen | H1 tot en met H8 | concept, 19-12 |
| I. Systeempagina's | I1 tot en met I3, in een document | concept, 19-12 |
| A. Publieke site, pagina's van modules | A5 tot en met A7, A14, A15, A18 tot en met A21 | bij de module |
| J. Planning, sinds 24-12 deel van de kern | J1 tot en met J15, zonder J3 en J7 (die zitten in J2), en een hoofdstuk Met Planning in de bestaande documenten | concept, 24-12 |
| K tot en met T | de modules, het platform en ons beheer | na de kern |

De sitepagina's van een module maken we wanneer de bouw van die module begint. Ze mogen eerder niet op de site staan, en hun inhoud hangt af van wat de module dan echt doet.

De bestanden heten `paginas/` plus het nummer en de naam, bijvoorbeeld `paginas/A01-home.md`.

Daarmee zijn de paginadocumenten van de site en de kern compleet als concept. Alle vragen zijn op 19-12 doorgelopen. De besluiten staan in `paginas/01-open-punten.md` hoofdstuk 5. Waar een paginadocument onder Open punten nog een vraag of een voorstel noemt, geldt wat daar is besloten. Drie documenten gelden voor een hele groep: `D00-linkpaginas-patroon.md`, `E00-bedrijf-rechten-en-patronen.md` en deze leeswijzer.

---

## 4. Wat voor de hele site geldt

Dit hoort bij elke pagina van groep A en B.

**De kop van de site.** Links het woordmerk. Rechts: Functies, Voor wie (met Bedrijven, Zzp'ers en de pagina voor wie zelf inhuurt), Prijzen, Leren, Backstage (het blog, op `/blog`), Veelgestelde vragen en Contact, de schakelaar voor licht en donker, en de knop met de primaire actie. Vanaf M0 staat er ook Inloggen. Wie is ingelogd, ziet zijn account in plaats van Inloggen.

**De primaire actie.** Tijdens de pilot: Meld je aan als pilot, naar Contact (A10). Vanaf oktober 2027: Maak een account, naar Registreren (C2). Het is een instelling op een plek, zodat alle knoppen tegelijk omgaan.

**De voettekst.** De links uit de kop, de vijf juridische pagina's, en wie er achter Kordis zit: Meers EventSupport, handelend onder de naam Kordis, met adres, KvK-nummer en e-mailadres (MASTERPLAN 7.4).

**Wat de site vertelt.** Bijgesteld op 19-12. De tijdlijn op Functies (A2) toont alle modules met hun functies, elk met een stand: beschikbaar, hier werken we aan, volgende stap, of komt later. De eerste twee uitgebreide pagina's zijn Mensen en dossiers (A3) en Planning (A4). De rest van de site, zoals Home, Prijzen en de pagina's voor doelgroepen, gaat over wat er is. Nergens een verwachte datum, en geen prijs voor iets wat niet te koop is.

**Wat de site nooit zegt.** Dat Kordis zekerheid geeft, iets goedkeurt of beoordeelt. Dat de Belastingdienst meekijkt. Een bedrag voor het rechtsvermoeden zolang het niet officieel is (DOSSIER hoofdstuk 8).

**Hoe de site eruitziet.** Modern, met beweging, voorbeelden uit de app en afwisseling in de opbouw. Geen tekst die van boven naar beneden is gestapeld. De uitleg blijft op volle lengte. Koppen zonder schreef.

**Wat er al staat.** Volgens het gesprek van 13-12 zijn Home, Functies, de pagina per deel, Prijzen en Veelgestelde vragen gebouwd in fase V, met het verhaal van toen: vijf delen en verwachte data. Dat verhaal is op 17-12 vervangen. Elk document zegt wat er aan de gebouwde pagina moet veranderen. We hebben de code zelf niet gezien, alleen wat we toen hebben opgeleverd.

---

## 5. Open punten voor de hele site

1. **Waar de site draait en vanaf welk adres de mail vertrekt.** Nodig voor Contact (A10).

De andere punten zijn op 19-12 besloten. Alle open punten en besluiten staan in `paginas/01-open-punten.md`.
