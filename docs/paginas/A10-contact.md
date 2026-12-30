# A10 Contact

| | |
|---|---|
| Route | `/contact` |
| Voor wie | een bezoeker met een vraag |
| Fase | V. Gebouwd in stap V.9, de mail gaat pas weg als het domein er is. Opnieuw opgezet in E op 30-12 (O.23) |
| Flows | SI-3, BH-1 |

## 1. Functie

Een gewoon contactformulier, tijdens de pilot en daarna. Wie zich wil aanmelden voor de pilot, gaat naar A10a. Pascal besloot op 19-12 de twee te splitsen: iemand met een vraag hoeft niet door de vragen van de aanmelding (ARCHITECTUUR 3.23).

## 2. Hoe je hier komt en waar je heen gaat

Via Contact in de kop en de voet, en vanaf de aanmelding voor de pilot (A10a). Na het versturen blijft de bezoeker op de pagina, met de bevestiging.

## 3. Wat erop staat

1. **Opening.** Titel, en een zin met de termijn waarbinnen we reageren.
1b. **Naast het formulier** (in E, O.23, ARCHITECTUUR 3.157): vier vragen om mee te beginnen; een klik zet de tekst in Je vraag, klaar om aan te passen. Daaronder Wat er gebeurt als je verstuurt, in drie stappen: we bewaren de vraag, je krijgt een bevestiging per mail, en binnen de termijn een antwoord.
2. **Het formulier**, in een witte kaart rechts, op een telefoon na de vragen.

| Veld | Verplicht | Opmerking |
|---|---|---|
| Naam | ja | |
| E-mailadres | ja | hier sturen we het antwoord naartoe |
| Bedrijfsnaam | nee | |
| Je vraag | ja | |

3. **Onder het formulier.** Een regel dat we de gegevens alleen gebruiken om te reageren, met een link naar de privacyverklaring (B2).
4. **Misschien staat je antwoord er al.** Vier vragen uit Veelgestelde vragen (A09) als links naar hun groep, een link naar alle vragen, en waar je verder heen kunt: de aanmelding voor de pilot (tijdens de pilot) en de functies.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Versturen | `submit-contact` met `topic` `question` schrijft een rij in `contact_messages`, stuurt ons een mail met de inhoud en de bezoeker een bevestiging. De pagina toont dat het is verstuurd |

## 5. Standen

- **Bezig met versturen.** De knop is uitgeschakeld en zegt dat het bezig is.
- **Verstuurd.** Het formulier maakt plaats voor de bevestiging, met de termijn.
- **Mislukt.** Een melding boven de knop. Wat is ingevuld blijft staan.
- **Een veld klopt niet.** De melding staat bij het veld, in gewone taal.
- **Te vaak geprobeerd.** De melding zegt na hoeveel minuten het weer kan.

## 6. Gegevens

Een rij in `contact_messages` (migratie 0008, DATABASE 3.8), daarna de twee mails. Zo staat een vraag in ons beheer, ook als een mail niet aankomt.

## 8. Wat verder belangrijk is

- **Zo weinig mogelijk velden.**
- **Geen plaagprogramma dat volgt.** Een verborgen veld en een grens per afzender, gedeeld met de aanmelding voor de pilot.
- **De termijn die we noemen moeten we halen.** Vijf werkdagen, op een plek in de teksten: `site.contact.term`.

## Klaar wanneer

Een vraag komt bij ons aan, de bezoeker krijgt een bevestiging per mail, en een mislukte verzending kost hem zijn ingevulde tekst niet.
