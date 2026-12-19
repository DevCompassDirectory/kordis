# A10 Contact en pilotaanmelding

| | |
|---|---|
| Route | `/contact` |
| Voor wie | een bezoeker die mee wil doen of een vraag heeft |
| Fase | V. Nog niet gebouwd |
| Flows | SI-3, BH-1 |

## 1. Functie

De enige plek waar een bezoeker tijdens de pilot iets kan doen. Elke knop op de site leidt hierheen. De pagina moet daarom licht zijn: een paar velden, en een duidelijk antwoord op wat er daarna gebeurt.

## 2. Hoe je hier komt en waar je heen gaat

Van elke primaire actie op de site. Na het versturen blijft de bezoeker op de pagina, met de bevestiging.

## 3. Wat erop staat

1. **Opening.** Titel, en een zin die zegt wat de pilot is en binnen welke termijn we reageren.
2. **Links: wat je kunt verwachten.** Drie korte punten: we nemen contact op, we kijken samen of het past, en een pilotbedrijf werkt tot oktober 2027 gratis met Kordis.
3. **Rechts: het formulier.**

| Veld | Verplicht | Opmerking |
|---|---|---|
| Naam | ja | |
| E-mailadres | ja | hier sturen we het antwoord naartoe |
| Bedrijfsnaam | nee | |
| Ik ben | ja | een bedrijf dat inhuurt, een zzp'er, of allebei |
| Hoeveel zzp'ers huur je ongeveer in per jaar | nee | alleen zichtbaar bij een bedrijf of allebei. Keuze: 1 tot 5, 6 tot 20, meer dan 20 |
| Bericht | nee | hoe je nu werkt en waar je het meeste aan zou hebben |

4. **Onder het formulier.** Een regel dat we de gegevens alleen gebruiken om te reageren, met een link naar de privacyverklaring (B2).

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Versturen | een functie stuurt ons een mail met de inhoud, en de bezoeker een bevestiging. De pagina toont dat het is verstuurd |

## 5. Standen

- **Bezig met versturen.** De knop is uitgeschakeld en zegt dat het bezig is.
- **Verstuurd.** Het formulier maakt plaats voor de bevestiging, met de termijn waarbinnen we reageren.
- **Mislukt.** Een melding boven de knop. Wat is ingevuld blijft staan.
- **Een veld klopt niet.** De melding staat bij het veld, in gewone taal.
- **Vanaf oktober 2027** is dit een gewone contactpagina. Het veld over het aantal zzp'ers en de punten over de pilot verdwijnen.

## 6. Gegevens

Tijdens fase V geen database: een functie die een mail verstuurt. Vanaf M0 bewaren we aanmeldingen zodat ze in ons beheer staan (pagina T1). Die tabel staat nog niet in KORDIS-DATABASE en komt bij de aanvulling voor het beheer.

## 8. Wat verder belangrijk is

- **Zo weinig mogelijk velden.** Elk extra veld kost aanmeldingen. KvK en adres vragen we later.
- **Geen plaagprogramma dat volgt.** Bescherming tegen misbruik met een verborgen veld en een grens op het aantal berichten per afzender, niet met een dienst die cookies zet.
- **De termijn die we noemen moeten we halen**, ook in het seizoen. Daarom noemt de pagina vijf werkdagen en geen twee. De bezoeker krijgt wel meteen een automatische bevestiging dat zijn aanmelding binnen is.
- **Een aanmelding is geen account.** Wie we uitnodigen, krijgt daarna een link waarmee hij een account maakt (DATABASE 3.3).

## 9. Open punten

1. Waar de site draait, en vanaf welk adres de mail vertrekt.

Besloten op 19-12: de pagina belooft een reactie binnen vijf werkdagen, en het formulier vraagt geen telefoonnummer. De termijn staat op een plek in de teksten, zodat hij met een wijziging korter kan worden zodra dat haalbaar is.

## Klaar wanneer

Een aanmelding komt bij ons aan, de bezoeker krijgt een bevestiging per mail, en een mislukte verzending kost hem zijn ingevulde tekst niet.
