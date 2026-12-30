# A10a Aanmelden voor de pilot

| | |
|---|---|
| Route | `/pilot` |
| Voor wie | een bezoeker die mee wil doen aan de pilot |
| Fase | V. Gebouwd in stap V.9, in E in O.23 (30-12, ARCHITECTUUR 3.157). De mail gaat pas weg als het domein er is. Tijdelijk: tot oktober 2027 |
| Flows | SI-3, BH-1 |

## 1. Functie

De plek waar een bezoeker zich tijdens de pilot aanmeldt. Elke primaire actie op de site leidt hierheen. Wie alleen een vraag heeft, gaat naar Contact (A10). Pascal besloot op 19-12 de aanmelding en Contact te splitsen (ARCHITECTUUR 3.23). De pagina moet daarom licht zijn: een paar velden, en een duidelijk antwoord op wat er daarna gebeurt.

## 2. Hoe je hier komt en waar je heen gaat

Van elke primaire actie op de site. Na het versturen blijft de bezoeker op de pagina, met de bevestiging.

## 3. Wat erop staat

1. **Opening.** Titel, en een zin die zegt wat de pilot is en binnen welke termijn we reageren.
2. **Links: de kaart van de pilot.** Gratis tot oktober 2027, voor wie en hoeveel plekken, en wat je gebruikt: dezelfde lijst als op Prijzen (A08), zodat de pilot niets belooft wat niet gebouwd is.
2a. **Links, daaronder: wat je kunt verwachten.** Drie korte stappen onder elkaar: we nemen contact op, we kijken samen of het past, en een pilotbedrijf werkt tot oktober 2027 gratis met Kordis.
3. **Rechts: het formulier**, in een witte kaart die blijft staan als je scrolt. Op een telefoon komt het direct na de kaart van de pilot, voor de stappen.

| Veld | Verplicht | Opmerking |
|---|---|---|
| Naam | ja | |
| E-mailadres | ja | hier sturen we het antwoord naartoe |
| Bedrijfsnaam | nee | |
| Ik ben | ja | een bedrijf dat inhuurt, een zzp'er, of allebei |
| Hoeveel zzp'ers huur je ongeveer in per jaar | nee | alleen zichtbaar bij een bedrijf of allebei. Keuze: 1 tot 5, 6 tot 20, meer dan 20 |
| Bericht | nee | hoe je nu werkt en waar je het meeste aan zou hebben |

4. **Onder het formulier.** Een regel dat we de gegevens alleen gebruiken om te reageren, met een link naar de privacyverklaring (B2).
5. **Onder wat je kunt verwachten.** Alleen een vraag? Met een link naar Contact (A10).
6. **Vragen over de pilot.** De vragen uit de groep Meedoen van Veelgestelde vragen (A09), elk een link die de vraag daar opent, en een link naar alle vragen.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Versturen | een functie stuurt ons een mail met de inhoud, en de bezoeker een bevestiging. De pagina toont dat het is verstuurd |

## 5. Standen

- **Bezig met versturen.** De knop is uitgeschakeld en zegt dat het bezig is.
- **Verstuurd.** Het formulier maakt plaats voor de bevestiging, met de termijn waarbinnen we reageren.
- **Mislukt.** Een melding boven de knop. Wat is ingevuld blijft staan.
- **Een veld klopt niet.** De melding staat bij het veld, in gewone taal.
- **Vanaf oktober 2027** gaat de primaire actie naar registreren, en stuurt `/pilot` door naar Contact (A10). Dat doorsturen wordt gebouwd als de pilot afloopt.

## 6. Gegevens

`submit-contact` schrijft een rij in `pilot_applications` (DATABASE 3.8 en 12) en verstuurt daarna de twee mails. Zo staat een aanmelding meteen in ons beheer (pagina T1), ook als een mail niet aankomt (ARCHITECTUUR 3.23).

## 8. Wat verder belangrijk is

- **Zo weinig mogelijk velden.** Elk extra veld kost aanmeldingen. KvK en adres vragen we later.
- **Geen plaagprogramma dat volgt.** Bescherming tegen misbruik met een verborgen veld en een grens op het aantal berichten per afzender, niet met een dienst die cookies zet.
- **De termijn die we noemen moeten we halen**, ook in het seizoen. Daarom noemt de pagina vijf werkdagen en geen twee. De bezoeker krijgt wel meteen een automatische bevestiging dat zijn aanmelding binnen is.
- **Een aanmelding is geen account.** Wie we uitnodigen, krijgt daarna een link waarmee hij een account maakt (DATABASE 3.3).

## 9. Open punten

1. Vanaf welk adres de mail vertrekt: dat hangt aan het domein, dat nog niet is gekozen. De site draait op Vercel en de maildienst is Brevo (ARCHITECTUUR 3.14 en 3.23).

Besloten op 19-12: de pagina belooft een reactie binnen vijf werkdagen, en het formulier vraagt geen telefoonnummer. De termijn staat op een plek in de teksten, zodat hij met een wijziging korter kan worden zodra dat haalbaar is.

## Klaar wanneer

Een aanmelding komt bij ons aan, de bezoeker krijgt een bevestiging per mail, en een mislukte verzending kost hem zijn ingevulde tekst niet.
