# D5 Kennismaken en afspraken bekijken

| | |
|---|---|
| Route | `/kennismaking/:token` |
| Voor wie | de kant die wordt uitgenodigd: een zzp'er die een bedrijf nog niet in Kordis kent, of een bedrijf dat de voorwaarden van een zzp'er krijgt toegestuurd |
| Fase | M2. Nieuw |
| Flows | KE-22 |

Het patroon staat in `paginas/D00-linkpaginas-patroon.md`.

## 1. Functie

Twee partijen die elkaar al gesproken hebben, in Kordis aan elkaar koppelen en de afspraak laten vastleggen, voor er een klus is. Na deze pagina staan ze in elkaars netwerk.

## 2. Hoe je hier komt en waar je heen gaat

Uit de mail van de uitnodiging. Daarna naar de pagina van de relatie in de app: Opdrachtgever (F9) voor de zzp'er, Persoon in het netwerk (E12) voor het bedrijf. Daar loopt het gesprek over de afspraak verder tot beide hetzelfde hebben staan, en daarna tekenen ze (D3).

## 3. Wat erop staat

**Een zzp'er die door een bedrijf is uitgenodigd:**

1. Welk bedrijf, en wie daar de uitnodiging stuurde.
2. Wat het betekent: jullie staan in elkaars netwerk, het bedrijf kan je uitvragen en klussen sturen.
3. Wat het bedrijf van je ziet: je naam en je onderneming. Je paspoort alleen als je het deelt.
4. Als het bedrijf al een afspraak heeft ingevuld: de afspraak, zoals besproken, om te bekijken.
5. De handelingen: Accepteren, en Niet nu (O.33).

**Een bedrijf dat de voorwaarden van een zzp'er krijgt:**

1. Welke zzp'er, met de naam van zijn onderneming.
2. Zijn voorwaarden: de prijs per uur of per dag, toeslagen, reisuren, reiskosten, verblijf en maaltijden.
3. Wat het betekent, en dat dit zijn aanbod is en nog geen afspraak.
4. De handelingen: Accepteren, en Dit is niet voor ons.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Accepteren | zonder account eerst een account, volgens het patroon. Daarna `accept-connection`: de relatie is actief. Dan naar de pagina van de relatie |
| Niet nu (voor een zzp'er), Dit is niet voor ons (voor een bedrijf) | de uitnodiging vervalt en de afzender krijgt een melding |

Accepteren is hier alleen de koppeling. Akkoord gaan met de afspraak is een aparte stap op de pagina van de relatie, omdat de ander meestal iets wil aanpassen.

## 5. Standen

De standen uit het patroon, en:

- **Ze staan al in elkaars netwerk.** De pagina stuurt door naar de relatie.
- **Tijdens de pilot, een bedrijf dat niet in de pilot zit.** Een zzp'er kan alleen een bedrijf uitnodigen dat al een account heeft. Krijgt een ander bedrijf toch een link, dan toont de pagina de voorwaarden en de knop naar de aanmelding als pilot (A10).
- **De zzp'er heeft nog geen eigen voorwaarden.** Na het accepteren wijst de pagina van de relatie hem daarop.

## 6. Gegevens

`get-intro-by-token` en `accept-connection`. `connections`, `own_terms` en `terms_proposals` (DATABASE 5.8 en 5.9).

## 7. Wie wat mag

Alleen wie het token heeft. Het bedrijf ziet de voorwaarden die de zzp'er hem aanbiedt, niet wat hij met anderen heeft afgesproken. De zzp'er ziet van het bedrijf de naam en wie de uitnodiging stuurde.

## 8. Wat verder belangrijk is

- **Het paspoort blijft dicht.** Accepteren deelt niets. De keuze om het paspoort te delen staat op de pagina van de relatie, en de zzp'er kan haar per bedrijf terugdraaien.
- **De voorwaarden zijn van de zzp'er.** Het is zijn aanbod. Kordis vult niets in en stelt niets voor.
- **Dit is de eerste indruk voor een bedrijf dat via een zzp'er binnenkomt.** Na de pilot is dit een van de manieren waarop Kordis groeit: een zzp'er stuurt zijn voorwaarden naar een opdrachtgever die Kordis niet kent. De pagina legt dan in twee zinnen uit wat Kordis is.
- **Geen klus nodig.** Tot 17-12 kwam iemand pas in het netwerk door een klus te accepteren. Nu kan het ook hier.

## 9. Open punten

1. **Een bedrijf buiten de pilot.** In DATABASE 2.0 kan een zzp'er alleen een bedrijf uitnodigen dat al in de pilot zit. Blijft dat zo, dan moet de pagina voor de zzp'er (F6 of F9) dat zeggen voor hij een uitnodiging verstuurt.
2. **Accepteren en akkoord in een stap.** Besloten op 19-12, vervallen op 30-12 (Pascal, O.33): er is alleen Accepteren. Onder de voorwaarden staat: Accepteren maakt het bedrijf een opdrachtgever; hun voorwaarden worden pas een vaste afspraak als jullie allebei tekenen. Akkoord en tekenen gebeurt op de pagina van de relatie (F9, E12).

## 10. In E (O.33, 30-12)

Zoals de uitnodiging (D1): bovenaan wie uitnodigt met initialen, daaronder een lichtpaars vlak met wat het betekent en wat de ander van je ziet, de voorwaarden in een eigen blok, tot wanneer de link geldt, en de handelingen in de balk uit de app. Niet nu doet wat Dit is niet voor mij deed: de uitnodiging vervalt en de afzender krijgt een melding. Accepteren vraagt een account, Niet nu niet. De tab heeft de titel van de uitnodiging.

## Klaar wanneer

Twee partijen die elkaar kennen, staan na een link in elkaars netwerk, en geen van beiden heeft daarbij iets gedeeld waar hij niet zelf voor koos.
