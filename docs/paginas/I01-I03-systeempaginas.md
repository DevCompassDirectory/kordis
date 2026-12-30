# I1 tot en met I3 Systeempagina's

| | |
|---|---|
| Routes | I1: elke onbekende route. I2: bij een afgewezen rechtencheck. I3: bij een onverwachte fout |
| Voor wie | iedereen |
| Fase | V voor I1 op de site, M0 voor alle drie in de app |
| Flows | KE-17 |

De drie pagina's staan in een document, omdat ze dezelfde opbouw hebben: wat er aan de hand is, wat er niet kwijt is, en waar je heen kunt.

## 1. Functie

Als er iets misgaat, moet iemand verder kunnen zonder dat er iets kwijt is, en zonder dat de pagina iets verraadt.

## 2. De vaste opbouw

1. De kop van de site of van de app, zodat hij zijn menu houdt.
2. Een titel die zegt wat er aan de hand is.
3. Een of twee zinnen.
4. Een primaire knop, en een tweede link.

## 3. I1 Pagina niet gevonden

| Onderdeel | Inhoud |
|---|---|
| Titel | deze pagina bestaat niet |
| Tekst | het adres klopt niet, of de pagina is verplaatst |
| Knop | ingelogd: naar je startpunt. Niet ingelogd: naar Home |
| Tweede link | Contact |

- **Ook voor wat hij niet mag zien.** Een project, klus of dossier van een ander geeft deze pagina, niet I2. Dat iets bestaat, is ook informatie.
- **Het adres blijft staan**, zodat hij een typefout kan verbeteren.

## 4. I2 Geen toegang

| Onderdeel | Inhoud |
|---|---|
| Titel | hier kun je niet bij |
| Tekst | waarom, in gewone taal, en bij wie hij moet zijn |
| Knop | naar zijn startpunt |

De redenen:

| Situatie | Wat de pagina zegt |
|---|---|
| Zijn rol laat het niet toe | dit is voor de eigenaar van het bedrijf, met de naam van de eigenaar |
| Hij werkt nu voor de verkeerde onderneming | deze pagina hoort bij zijn andere onderneming, met de knop om te wisselen |
| Een zzp'er op een pagina van het bedrijf | dit hoort bij Zelf mensen inhuren, met de link naar H4 |
| Een module die niet aan staat | wat de module is, met de link naar H4 |

- **Alleen voor onderdelen van de app.** I2 verschijnt bij een deel van het menu waar zijn rol niet bij mag. Bij een bepaald record van een ander verschijnt I1.

## 5. I3 Er ging iets mis

| Onderdeel | Inhoud |
|---|---|
| Titel | er ging iets mis |
| Tekst | dit ligt aan ons. Wat je had ingevuld is bewaard, of: wat je het laatst deed is mogelijk niet opgeslagen |
| Knop | probeer het opnieuw |
| Tweede link | naar je startpunt, en Contact |
| Klein | een kenmerk van de fout, om aan ons door te geven |

- **Een fout in een deel van de pagina haalt niet de hele pagina onderuit.** Mislukt een blok, dan toont dat blok de melding en werkt de rest.
- **Geen verbinding** is een eigen melding: een balk bovenaan die zegt dat hij offline is, en die verdwijnt als de verbinding terug is.
- **Wij krijgen een signaal** bij elke onverwachte fout, zonder persoonsgegevens en zonder inhoud van een dossier.

## 6. Wat verder belangrijk is

- **Niet bestaan en niet mogen zijn voor de buitenwereld hetzelfde antwoord.** Dat geldt in de interface net als in de database (DATABASE 12.1).
- **Geen technische taal.** Geen foutcode in de titel, geen woord als server of database.
- **De grap zit alleen in de tekening en de titel** (Pascal, 30-12, O.29). Elke pagina heeft een kleine tekening uit de sector: een verreiker met een platte band (I1), twee dranghekken voor een podium (I2), een spot met een doorgebrande lamp (I3). De zin eronder zegt wat er echt aan de hand is, want iemand die hier komt was met zijn werk bezig. In het tabblad staat de gewone naam: Deze pagina bestaat niet, of Er ging iets mis.
- **Een verlopen link is geen van deze drie.** Dat is een stand van de linkpagina zelf (`paginas/D00-linkpaginas-patroon.md`).
- **Een verlopen sessie is ook geen van deze drie.** Die leidt naar Inloggen en daarna terug.

## 7. Open punten

1. **Welke dienst vangt de fouten op?** Opgelost bij 0.3: we vangen ze zelf op in Supabase, zonder persoonsgegevens en zonder nieuwe partij (ARCHITECTUUR 3.37).

## Klaar wanneer

Bij elk van de drie weet iemand wat er aan de hand is en is hij met een klik weer op een plek waar hij verder kan, en geen van de drie verraadt dat een record van een ander bestaat.
