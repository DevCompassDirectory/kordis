# A16 Leren, overzicht

**Vervallen op 20-12.** Leren is opgegaan in Backstage: het overzicht is A22, met de uitleg als categorie Uitleg. `/leren` verwijst door naar `/blog?categorie=uitleg`. Dit document blijft staan voor wat het zegt over de uitleg zelf.

| | |
|---|---|
| Route | `/leren` |
| Voor wie | een bezoeker die iets wil begrijpen over werken met zzp'ers, en een gebruiker die vanuit de app op een vraagteken klikte |
| Fase | V. Gebouwd op 20-12 in stap V.13. Bij V.14 opgegaan in Backstage (A22-A23, ARCHITECTUUR 3.28) |
| Flows | SI-4 |

## 1. Functie

De plek waar de uitleg over de regels staat, los van het product. Leren doet drie dingen: het helpt een gebruiker die in de app iets niet begrijpt, het laat een bezoeker zien dat we weten waar we het over hebben, en het maakt Kordis vindbaar voor wie op een vraag zoekt.

## 2. Hoe je hier komt en waar je heen gaat

Uit de kop van de site, van een zoekmachine, of vanuit een vraagteken in de app. Daarna naar een artikel (A17).

## 3. Wat erop staat

1. **Opening.** Titel, een zin, en een zoekveld dat de lijst filtert terwijl je typt.
2. **De onderwerpen als groepen**, elk met zijn artikelen als kaarten: titel, een zin, leestijd en de datum van de laatste controle. Sinds A22 staat dit in Backstage, en sinds O.27 als rijen (zie A22-A23 3).

| Groep | Waarover |
|---|---|
| De regels | zelfstandig of in dienst, de gezichtspunten, het rechtsvermoeden, handhaving |
| Het dossier | wat je vastlegt en waarom, de uitkomsten, wat je doet bij Twijfel |
| Afspraken | prijs en voorwaarden, de vaste afspraak, de opdrachtbevestiging |
| Buitenland | per land wat er geregeld moet zijn |
| Ketens | mensen meebrengen, wie voor wie verantwoordelijk is |
| Certificaten | welke er zijn en waar ze voor dienen |

3. **Uit het blog.** De laatste drie berichten, met een link naar het blog (A22).
4. **Onderaan** een regel dat Leren uitleg is en geen advies, met een link naar Contact voor wie iets mist.

## 5. Standen

- **Leeg na zoeken.** Een regel dat er niets is gevonden, met de link naar Contact.
- **Een groep zonder artikelen staat er niet.** Bij de start hoeven niet alle groepen gevuld te zijn.

## 6. Gegevens

De artikelen zijn bestanden in de code (Markdown met een kop voor titel, groep, versie, bronnen en controledatum), geen tabel. Dat houdt ze onder versiebeheer en maakt de site snel. Een nieuwe versie van een artikel is een nieuwe uitrol.

## 8. Wat verder belangrijk is

- **Leren gaat niet over Kordis.** Een artikel legt de regel uit. Waar Kordis iets doet met die regel, staat dat in een apart blok onderaan het artikel.
- **Een artikel zonder bron en controledatum gaat niet live.**
- **Dezelfde uitleg als in de app.** De korte uitleg bij een vraag in het dossier en het artikel in Leren mogen elkaar niet tegenspreken. De bron is in beide gevallen KORDIS-DOSSIER.
- **Verouderde artikelen.** Een artikel waarvan de controledatum ouder is dan een half jaar, krijgt een regel bovenaan dat het opnieuw wordt nagekeken.

## 9. Open punten

1. **Het artikel over het rechtsvermoeden.** Opgelost op 20-12: het noemt het bedrag uit de wet (€ 36, Stb. 2026, 158) en het bedrag dat de Rijksoverheid noemt vanaf 1 januari 2027 (€ 39), met wat nog niet vaststaat (ARCHITECTUUR 3.27).

Besloten op 19-12: Leren gaat live met vijf artikelen: zelfstandig of in dienst, wat een dossier is, het rechtsvermoeden, wat te doen bij Twijfel, en werken in Duitsland. De rest komt tijdens de pilot. Naast Leren komt er een blog (`paginas/A22-A23-blog.md`).

## Klaar wanneer

Elk vraagteken in de app dat naar Leren wijst, komt uit bij een artikel dat bestaat, en elk artikel in de lijst heeft een bron en een controledatum.
