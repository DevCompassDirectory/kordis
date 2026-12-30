# KORDIS-DESIGN-SITE

**Versie:** 2.0 | **Datum:** 26-12-2026 | **Status:** de nieuwe richting is goedgekeurd op 26-12, aan de hand van de proef van de homepage (BOUWPLAN MD). Versie 1.0 staat in `docs/archief/KORDIS-DESIGN-SITE-v1-2026-12.md`

Dit document legt het ontwerp van de publieke site vast. KORDIS-DESIGN beschrijft de app. Dit document is het hoofdstuk Site daarbij, en hoort bij dezelfde tokens en dezelfde regels.

**De maat is de proef.** `docs/ontwerp/proef-home-site.html` is op 26-12 goedgekeurd als ontwerp. Waar dit document en de proef verschillen, geldt de proef, behalve op de punten in hoofdstuk 9. Elke andere pagina van de site wordt gebouwd uit de blokken van de proef. De inhoud en de volgorde van de blokken blijven die van versie 1.0; de vorm verandert.

---

## 1. Wat de site moet zijn

- **Modern, met beweging en voorbeelden.** Geen lap tekst van boven naar beneden.
- **Elk blok heeft een andere opbouw dan het vorige.**
- **De uitleg blijft op volle lengte.** Het ontwerp maakt hem leesbaar, het kort hem niet in.
- **Voorbeelden uit de app, getekend in code.** Geen foto's van schermen, geen video.
- **Eerlijk over wat er is.** Wat er nog niet is, ziet er anders uit dan wat er is.

---

## 2. Kleur, letter en maat

Sinds O.2 (29-12) zijn de tokens die van KORDIS-DESIGN v3 hoofdstuk 2, in de stijl van homepage E: warm papier als grond (`--surface-ground`), witte kaarten met een dunne warme lijn, paars als enige merkkleur, geen verloop. De enige tabel van tokens staat in `docs/claude/KORDIS-OMBOUWPLAN.md` Deel A. De site voegt alleen `--surface-tint-warm` toe, het warme vlak van E. De tabel hieronder is van v2 en wordt in OB (de site in E) vervangen.

| Wat | Waarde |
|---|---|
| Letter | Public Sans (sinds O.3), recht, voor koppen en tekst. Geen schreefletter. In de bouw van onze eigen server, niet van Google, met de licentie in `public/licenties/` |
| Tekst | 16 pixels, regelhoogte 1,6. Een inleiding onder een kop: 18 of 19 |
| Kop 1 | 36 tot 60 pixels, meeschalend, gewicht 650, letterafstand iets krap |
| Kop 2 | 28 tot 40 pixels, meeschalend |
| Kop 3 | 19 pixels |
| Het kleine opschrift boven een kop | 13 pixels, in een label met een lichte paarse vulling |
| Breedte | 1120 pixels, met 24 pixels marge aan de zijkant |
| Ruimte per blok | 88 pixels boven en onder, 60 op een telefoon |
| Hoeken | 8 tot 10 voor een knop, 12 tot 14 voor een kaart, 18 tot 20 voor een groot vlak. De grote knop van de site is Button xl: 46 hoog, rond 10, gewicht 600 (O.6) |
| Licht en donker | allebei, volgt het apparaat, met een schakelaar in de kop. Donker is sinds O.4 E omgedraaid: warm, bijna zwart papier, paars een stap lichter (ARCHITECTUUR 3.146) |

Koppen breken in balans over de regels. Een paar woorden van een kop mogen het verloop van paars naar roze krijgen, niet de hele kop.

---

## 3. De kop en de voet

**De kop** (E, O.13) staat bovenaan de pagina en schuift niet mee: geen vervaging en geen lijn eronder. Van links naar rechts: het woordmerk, de links Functies (met Zo werkt het als eerste, sinds O.28), Voor wie, Prijzen en Backstage vanaf drie artikelen (sinds O.27; 15,5 pixels, gewicht 500, 30 pixels ertussen, 22 boven en onder), Inloggen als knop met een rand van 44 hoog, en de schakelaar voor licht en donker ernaast (B.2). Geen primaire actie in de kop. Voor wie opent een klein blad met drie gewone links. Passen de links niet meer op een regel, gemeten zoals menu.js, dan vouwen ze in het blad Menu: een knop met twee streepjes die een kruis worden, en een donker blad van 19 rem met grote links (18 tot 22 pixels), dat naar boven of naar beneden opent waar plaats is. In het blad staan ook Backstage (vanaf drie artikelen), Veelgestelde vragen, Contact en de schakelaar; Inloggen blijft ernaast als er plaats is.

**Het woordmerk** is het woord Kordis in dezelfde letter, 20 pixels, gewicht 700, met ervoor het teken uit homepage E (sinds O.5): een vierkant van 26 pixels in effen paars met afgeronde hoeken en een K in drie lijnen. De K heeft de kleur van tekst op paars, wit in licht en bijna zwart in donker. Het tabicoon is hetzelfde teken met een witte K.

**De voet** (E, O.13) heeft een lijn erboven en het verdiepte papier, 15 pixels, in vier kolommen (1,6fr en drie keer 1fr): het woordmerk met Planning en afspraken voor de evenementensector; Kordis met Zo werkt het, Planbord, Het dossier, De pilot (na de pilot Aan de slag), Prijzen, Veelgestelde vragen, Backstage vanaf drie artikelen en Contact; Voor wie; en Juridisch met alle vijf de juridische pagina's. Kolomkoppen 14 in 620, links in secundaire tekst met een onderstreping bij aanwijzen. Onderaan na een lijn wie erachter zit. Twee kolommen onder 860 met het merk over de hele breedte, een onder 560.

---

## 4. De blokken

**De blokken van E (O.12, 29-12).** De publieke pagina's worden opgebouwd uit de opbouwen van `home-E.css`. Breedte 1200 met een marge van clamp 1,25 tot 3,5 rem, ruimte per sectie clamp 4,5 tot 8 rem, koppen h1 clamp 2,4 tot 4,6 rem in 620, h2 clamp 1,85 tot 2,9 rem in 600, h3 18.

| Opbouw | Hoe het eruitziet | In home-E |
|---|---|---|
| `intro` | gecentreerd: h1 in regels, lead tot 58 tekens, twee knoppen, een regel klein; onder 860 links uitgelijnd | `e-intro` |
| `intro-split` | h1 over de hele breedte, lead links, knoppen rechts; voor tekstpagina's | `a-intro` |
| `head` | h2 met een lead tot 52 tekens, daarna wat de pagina toont | `a-head` |
| `two` | tekst en een vlak met een voorbeeld naast elkaar; `flip` zet het vlak links; onder 860 onder elkaar | `a-two`, `a-flip` |
| `roles` | drie of vier kolommen (`SectionColumn`) met lijnen ertussen; op een telefoon onder elkaar | `a-roles` |
| `board` | een breed vlak voor een groot voorbeeld | `a-board-sec` |
| `end` | de afsluiting in het midden, met eronder een blok na een lijn (`below`) | `a-end`, `a-made` |

Een sectie heeft een lijn erboven of niet (`line`). Het vlak bij een voorbeeld is lila (`a-tint`) of warm (`a-tint-warm`), rond 22, altijd met het onderschrift Voorbeeld. Er staan nooit twee vlakken aan dezelfde kant na elkaar, en nooit twee secties zonder lijn met dezelfde opbouw na elkaar (`sectionOrderErrors`). De oude opbouwen hieronder blijven tot de laatste pagina in O.28 naar E is.

Dit zijn de opbouwen van `Section` uit COMPONENTS 7.2, zoals ze in het voorbeeld staan. Twee blokken na elkaar hebben nooit dezelfde opbouw en nooit dezelfde achtergrond.

| Opbouw | Hoe het eruitziet | In het voorbeeld |
|---|---|---|
| Opening | twee kolommen: links opschrift, kop, inleiding, twee knoppen en een regel klein. Rechts een venster van de app, met een losse kaart van een dossier eronder die het venster niet overlapt. Op effen papier: de gloed is weg sinds O.14 | de opening |
| Drie feiten | drie witte kaarten naast elkaar, elk met een gekleurde tegel, een feit en zijn bron klein eronder | het probleem |
| Band | een donker vlak met een kop en feiten eronder. Alleen nog op Home tot O.16; de afsluiting van een pagina is sinds O.14 `PilotEnd` (`end`) | het probleem op Home |
| Tijdlijn | een kop met inleiding, en eronder vier stappen op een lijn. Elke stap: een rond cijfer, een kop, een alinea en een klein voorbeeld | zo werkt het |
| Twee helften | verzonken achtergrond met een lijn boven en onder. Twee kaarten naast elkaar, even groot | het dossier |
| Raster | de kop links en een knop rechts, en eronder drie kaarten per rij. Elke kaart: een klein beeld, een kop, een alinea | wat er nog meer in zit |
| Richting | een regel met de standen, een groot vlak met tekst links en een schets rechts, en eronder rustige kaarten | waar Kordis naartoe gaat |
| Twee ingangen | twee grote vlakken naast elkaar, even groot. Het ene in het verloop, het andere wit met een lijn | voor bedrijven, voor zzp'ers |
| Persoon | verzonken, smal. Links een foto, rechts opschrift, kop en alinea | wie erachter zit |
| Een zin | in het midden: een kop met het bedrag in de merkkleur, een alinea en een knop | de prijs |

Op een telefoon staan kolommen onder elkaar. Drie kaarten per rij worden twee en dan een.

---

## 5. Voorbeelden uit de app

- **Een voorbeeld is een venster van de app** (E, O.15): wit, radius 14, een lijn en een zachte paarse schaduw (`shadow-window`, de enige schaduw van de site), op een lila vlak van radius 22. Een balk met drie grijze stippen, de naam en Voorbeeld; de zijbalk van de app met de onderneming en Startpunt, Projecten, Planbord, Agenda, Netwerk en Dossiers; en een stuk scherm op 13,5 pixels. In een venster smaller dan 720 pixels valt de zijbalk weg, smaller dan 860 Wie kan.
- **De standen** zijn die van de app: Vast (effen rand in paars), Voorlopig (gestippelde rand), Open plek (dunne strepen) en op het Planbord Twee keer ingepland (een donkere lijn van 2 pixels met een klein teken, niet rood).
- **Erin staan de echte bouwstenen** uit COMPONENTS, met vaste gegevens en verzonnen namen.
- **Het woord voorbeeld staat erbij**, klein en gedempt.
- **De kleine beelden op een kaart** zijn een paar chips, labels en balken op een verzonken vlak van 74 pixels hoog. Ze laten de vorm van de functie zien, geen scherm.

---

## 6. Wat er is en wat er komt

De vier standen verschillen in woord en in vorm, zonder groen, oranje of rood.

| Stand | Vorm |
|---|---|
| Beschikbaar in de pilot | een rechthoekig label, gevuld in de merkkleur |
| Hier werken we aan | een label met een rand in de merkkleur en een lichte vulling |
| Volgende stap | een label met een rand in de merkkleur, zonder vulling |
| Komt later | een label met een stippelrand, in gedempt grijs |

- **Een schets is geen voorbeeld.** Een schets van iets wat er nog niet is, heeft een stippelrand, een verzonken achtergrond en het onderschrift schets, nog niet in de app.
- **Een module die later komt** is een kaart met een stippelrand en een gedempte kop, zonder beeld.
- **Nergens een datum, nergens een prijs** bij wat er nog niet is.

---

## 7. Beweging

- **Het voorbeeld in de opening van Home staat stil** (E, O.16): Inplannen als bijna alles rond is.
- **Home F** (O.17b): de telefoon in de opening speelt een keer af als de pagina opent; het venster kantelt bij het scrollen van 9 graden rechtop en de telefoon komt sneller omhoog. Een gesprek in Herken je dit? speelt bericht voor bericht af als het in beeld komt (0,42 seconde per bericht), de twee klussen schuiven naar elkaar toe en de namen in het belrondje worden doorgestreept. De zin Met Kordis staat het op een plek licht woord voor woord op, de laatste drie in paars. Het dossier (300vh) en de rollen (330vh) blijven staan terwijl je scrolt, vanaf 900 bij 640 pixels met beweging, en alleen als de inhoud in het scherm past; anders staan ze onder elkaar en bouwen ze zich op als ze in beeld komen. Met minder beweging staat alles in de eindstand.
- **De tijdlijn licht stap voor stap op** zodra hij in beeld komt.
- **De rondleiding op Home** (`#hoe`, O.17): vanaf 1000 bij 700 pixels, met beweging, is elke stap 125vh hoog (de laatste 105vh) en blijft rechts een venster staan, midden op het scherm (tussen 12 en 140 pixels van boven). De stap waar je bent is helder, de volgende op 28 procent, de vorige weg. In het venster wisselen de tab en het paneel in 0,45 seconde; delen verschijnen met 8 pixels omhoog in 0,5 seconde op hun moment in de stap; de tellers lopen mee; de handtekening tekent zich in 1,4 seconde. Een balkje onder het venster loopt vol. Kleiner, met minder beweging of zonder script heeft elke stap zijn eigen venster in de eindstand.
- **Het Planbord in de diepte** (`#planbord`, O.17): vanaf 1000 bij 620 pixels, met beweging, is het blok 270vh hoog en blijft het bord staan. Vijf losse berichtjes zweven ervoor en vervagen naar achteren; de balken komen schuin uit de diepte (perspectief 1300) en vallen rij voor rij op hun dag; daarna komen de namen, de dagen en de legenda. Alleen `transform` en `opacity`, met een vaste zaadwaarde (150127), zodat elk bezoek hetzelfde is. Het anker staat waar het bord geland is.
- **De hoogtes staan in CSS** met dezelfde mediaquery als het script en `scripting: enabled` (de varianten `tour:` en `depth:` in `index.css`), zodat de vooraf gebouwde pagina meteen zijn hoogte heeft en een anker goed landt.
- **Een knop en een kaart bewegen niet meer omhoog** bij aanwijzen (E, O.12); alleen de rand of de kleur verandert.
- **Een blok komt binnen** met 14 pixels omhoog en vervagen in 0,7 seconde (E, O.12). Met minder beweging, zonder script en tijdens het vooraf bouwen staat alles in de eindstand.
- **Blokken verschijnen rustig bij het scrollen.**
- **Wie minder beweging heeft ingesteld, ziet alles stilstaan**, met alle stappen zichtbaar.

Beweging laat zien hoe iets werkt. Beweging om de beweging komt er niet in.

---

## 8. Knoppen en links

| Wat | Vorm |
|---|---|
| De primaire actie | gevuld in de merkkleur. Een per blok, hooguit |
| De tweede actie | een rand, zonder vulling |
| Een knop op het verloop | wit, met tekst in paars |
| Een tekstlink | de merkkleur, gewicht 600, zonder streep |
| Focus | een rand van twee pixels in de merkkleur, altijd zichtbaar |

---

## 9. Waar het voorbeeld nog afwijkt

Het voorbeeld is goedgekeurd als ontwerp. Op deze punten volgt de bouw niet het voorbeeld.

1. **De letter komt van onze eigen server.** De proef laadt hem van het apparaat; de bouw gebruikt Public Sans van onze eigen server.
2. **De teksten komen uit KORDIS-TEKSTEN.** Waar de proef afwijkt, gelden de TEKSTEN.
3. **De feiten in het probleem hebben nog geen controledatum.**
4. **De links in de proef gaan nergens heen.** In de bouw gaan ze naar hun eigen pagina.

**Besloten: weg A.** In het voorbeeld is Compleet groen en Wacht op Mark oranje. KORDIS-DESIGN zegt dat groen en oranje alleen bij de uitkomst van een dossier horen, en COMPONENTS volgt dat. Twee wegen:

| Weg | Wat het betekent |
|---|---|
| A. De regel blijft | Compleet wordt gevuld in de merkkleur, Jij: afronden krijgt een rand in de merkkleur, Wacht op Mark wordt neutraal. Het voorbeeld in de opening verandert een beetje van kleur |
| B. De regel verandert | groen mag ook bij Compleet, oranje bij wachten. De app en de site zien eruit als het voorbeeld. DESIGN en COMPONENTS worden aangepast |

De regel uit CLAUDE.md blijft, dus weg A geldt (ARCHITECTUUR 3.17). Groen zegt in Kordis een ding: dit dossier wijst op zelfstandig. Staat groen ook bij Compleet, dan leest een planner een compleet dossier als een goed dossier, en dat is precies wat Kordis niet zegt.

---

## 10. De woorden bij de standen

Voor KORDIS-DESIGN 7.2 en het register in COMPONENTS 1.6. Wat uit een paginadocument komt, staat vast. De rest is ons voorstel.

| Wat | Woorden | Herkomst |
|---|---|---|
| De stand per persoon | Concept, Uitgenodigd, Voorstel, Wacht op de naam, Jij: afronden, Jij: vastleggen, Wacht op planner, Wacht op handtekening, Compleet, Afgewezen, Geannuleerd | E00 en E4.1 |
| De tijdlijn | Beschikbaar in de pilot, Hier werken we aan, Volgende stap, Komt later | besluit 19-12 |
| Een melding voor het buitenland | Zelf nagaan, naast de bestaande woorden | DOSSIER |
| De relatie | Uitgenodigd, In je netwerk, Beeindigd | voorstel |
| De vaste afspraak | Concept, Voorgesteld, Wacht op handtekening, Getekend, Beeindigd | voorstel |
| De uitvraag | Concept, Verstuurd, Gesloten, Ingetrokken | voorstel |
| Een antwoord op een uitvraag | Wacht op antwoord, Toegewezen, Dit keer niet, Verlopen | voorstel |


## 11. Lezen

Backstage en een artikel (O.27, ARCHITECTUUR 3.162), naar voorbeelden van Assembly, Going en Obvious op Mobbin.

- **De lijst.** Bovenaan de categorieen als pills van 36 pixels hoog, die niet breken; op een telefoon schuift de rij opzij. Daaronder het aantal en het zoeken. Het nieuwste artikel is een witte kaart met een dunne lijn (radius 16) en een beeld op Tint. De rest zijn rijen onder een lijn, zonder beeld: negen gelijke beelden lezen als een sjabloon.
- **Het beeld.** Een uitleg met een voorbeeld toont het venster uit de app (`SiteWindow`). Een bericht krijgt het getekende beeld in paars en grijs, zonder gloed en zonder vervaging. Op een telefoon heeft de grote kaart geen beeld.
- **Het artikel.** De kop is alleen tekst: kruimelpad, titel, inleiding en de feiten. De tekst in Public Sans op 17 pixels, hooguit 68 tekens per regel, tussenkoppen op 26 en 19, tabellen met lijnen. In het kort en Meer lezen zijn Tint-vlakken; Zo werkt dit in Kordis een wit vlak met een lijn. Geen label in hoofdletters en geen streep aan de zijkant.
- **De zijbalk.** Op deze pagina als een lijst met een lijn, de plek waar je bent in paars. Over dit artikel als een lijst met lijnen, zonder kader.
- **De nieuwsbrief** is een Tint-vlak, onder de lijst en onder een artikel.

## 12. De juridische teksten

Voorwaarden, privacy, Impressum, verwerkersovereenkomst en Cookies (O.28, ARCHITECTUUR 3.163), naar Product Hunt, Perplexity en Kickstarter op Mobbin: alleen tekst met koppen en de datum.

- **De kop** zoals een artikel: titel, versie en de dag waarop hij geldt. Op Voorwaarden staat tijdens de pilot een Tint-vlak dat de definitieve voorwaarden volgen. Daaronder Bewaar als pdf.
- **Op deze pagina.** Op een breed scherm naast de tekst, zoals bij een artikel. Op een telefoon dicht boven de tekst, in een vlak met een rand dat openklapt, met dezelfde links.
- **Een tabel** van twee kolommen past op een telefoon; een tabel van drie of meer houdt 480 pixels en schuift opzij in zijn vlak.

## 13. De systeempagina's

Bestaat niet, Hier kun je niet bij en Er ging iets mis (O.29, ARCHITECTUUR 3.165), in de vorm van het slot van E (`a-end`), naar Instagram, Headspace en Shopify op Mobbin.

- **Gecentreerd**, op 40rem breed: een tekening, de titel in de maat van een opening, een zin, de knoppen in de grote maat van de site en Contact als tweede knop. Het kenmerk van een fout staat klein onderaan.
- **Een tekening per pagina** (`core/patterns/system/art`): een verreiker met een platte band, twee dranghekken voor een podium, een spot met een doorgebrande lamp. Getekend in de lijnen van de site (2,5), met een schaduw op de grond, zonder merk en zonder tekst. De kleuren komen uit de tokens, met vier eigen (`--art-fill`, `--art-accent`, `--art-shadow`, `--art-glass`), zodat ze in het donker meedraaien.
- **Wat beweegt**, de lucht uit de band en de rook van de spot, beweegt alleen als het toestel beweging toestaat.
- **De grap staat in de tekening en de titel.** De zin zegt gewoon wat er is, en het tabblad noemt de gewone naam.

## 14. Inloggen en registreren

De pagina's van C (O.30, ARCHITECTUUR 3.166), naar versie A van `proef/bezoeker/inloggen-versies.html`.

- **Twee helften** binnen de breedte van de kop: links het formulier op het papier, rechts een Tint-vlak met radius 22, de regel uit de voet in de maat van een kop en het Planbord van de site, kleiner en over de rand.
- **Vanaf 1100 pixels.** Daaronder staat alleen de pagina, gecentreerd, zonder kaart.
- **De hoofdknop in lg**, de titel op 28, en onder Inloggen de vraag als tekst met alleen de actie als link.

## 15. De linkpagina's en de nieuwsbrief

O.31, ARCHITECTUUR 3.167, naar `proef/bezoeker/linkpagina-en-mails.html`.

- **De kop** op papier met een lijn eronder: het woordmerk en de naam van wie is ingelogd, geen menu.
- **De smalle kaart** wit met een dunne lijn, radius 16, zonder schaduw. De brede blijft zonder kaart.
- **De handeling** in de StickyActionBar: op een telefoon lichtpaars en vast onderaan, op een breed scherm gewoon onder de inhoud.
- **De voet** met de regel van de site, Voor zzp'ers en Privacyverklaring.
- **Een link die niet meer opent** (werkt niet, verlopen, ingetrokken, geblokkeerd) heeft boven de titel de pas aan het keycord, versie C van `proef/bezoeker/linkpagina-tekening.html`, gecentreerd, op hoogstens 280 breed.
- **De nieuwsbrief** in de kop en voet van de site, gecentreerd zoals een systeempagina, met de tekening van een achterdeur met brievenbus: bij bevestigen valt er een brief in, na afmelden is de lamp uit.

---

*Dit document volgt het voorbeeld. Verandert het voorbeeld, dan verandert dit document mee.*

## 16. De mail

Template A Kaart (O.37, `proef/bezoeker/mail-templates.html`; de echte mails in `proef/bezoeker/mail-echt.html`).

- Op papier (`#f8f6f1`) het woordmerk: het paarse vlak met de K en Kordis. Daaronder een witte kaart, 560 breed, met een lijn `#e3dfd5` en hoek 14.
- In de kaart het onderwerp als kop, de tekst in `#17152b`, de rijen (dagen, shifts, gegevens) in een lichtpaars vak (`#efedf9`, hoek 10), de knop in `#5b4ee6` met witte tekst en hoek 10, en daaronder in grijs (`#69677c`) tot wanneer de link geldt.
- De volle link staat niet onder de knop; hij staat in de platte tekst.
- Buiten de kaart de voet in grijs, met de links Voorwaarden, Privacyverklaring en, bij een mail die uit kan, Kies welke mails je krijgt.
- Arial, met Public Sans als het mailprogramma die heeft. Alles met tabellen en stijl in de regel, zodat Gmail en Outlook hetzelfde tonen. Op een telefoon minder ruimte rond de kaart.
- `render` in `_shared/mail/templates.ts` tekent elke mail; de verzender (`finishMail` in `send.ts`) zet de kop en de links erin.

