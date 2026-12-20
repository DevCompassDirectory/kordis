# C3 Registreren, formulier

| | |
|---|---|
| Route | `/registreren/:type`, met type `bedrijf` of `zzp` |
| Voor wie | tijdens de pilot een uitgenodigd bedrijf. Daarna iedereen |
| Fase | M0. Nieuw |
| Flows | KE-1, KE-2 |

## 1. Functie

Een account en een onderneming aanmaken met zo weinig mogelijk velden. Alles wat later kan, vragen we later.

## 2. Hoe je hier komt en waar je heen gaat

Tijdens de pilot via de link in de uitnodiging die wij sturen (D1). Daarna van C2 of rechtstreeks van een pagina voor een doelgroep. Na het versturen naar E-mail bevestigen (C4), en daarna naar het startpunt.

Een zzp'er die voor een klus is uitgenodigd, komt hier niet. Hij maakt zijn account op de pagina van de klus (D2).

## 3. Wat erop staat

1. Titel, en welk soort account dit wordt, met een link om te wisselen.
2. **Het formulier.**

| Veld | Bedrijf | Zzp'er | Opmerking |
|---|---|---|---|
| Voornaam en achternaam | ja | ja | |
| E-mailadres | ja | ja | bij een uitnodiging al ingevuld en niet te wijzigen |
| Wachtwoord | ja | ja | met een aanwijzing over de sterkte terwijl hij typt |
| Bedrijfsnaam | ja | ja | bij een zzp'er de naam van zijn eenmanszaak |
| Land van vestiging | ja | ja | Nederland, Belgie, Duitsland of een ander land. Staat op Nederland |
| Registratienummer | ja | ja | hangt af van het land, zie hieronder |
| Sector | ja | nee | een keuze uit de lijst. Bepaalt de voorbeelden bij de vragen |
| Akkoord met de voorwaarden en de privacyverklaring | ja | ja | een vinkje, met links naar B1 en B2 |
| Akkoord met de verwerkersovereenkomst | ja | nee | een vinkje, met een link naar B4 |
| Akkoord met de pilotafspraak | tijdens de pilot | nee | een vinkje, met de tekst erbij |

3. De knop Account maken.
4. Onderaan: al een account.

**Het registratienummer per land.** Besloten op 19-12: het nummer wordt hier gevraagd, en het land bepaalt welk nummer.

| Land | Wat we vragen | Controle |
|---|---|---|
| Nederland | KvK-nummer | op de achtergrond bij de KvK. Het account wordt niet geblokkeerd als de controle even niet lukt |
| Belgie | ondernemingsnummer (KBO) | geen controle bij de start, zie open punt 1 |
| Duitsland | btw-nummer (USt-IdNr), of het Steuernummer als dat er niet is. Het nummer in het Handelsregister als de onderneming daar staat | geen controle bij de start, zie open punt 1 |
| Een ander land | het eigen registratienummer en het btw-nummer | geen |

Een Duitse eenmanszaak of freelancer staat vaak niet in het Handelsregister. Daarom is dat veld niet verplicht.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Account maken | `register-account` maakt de gebruiker in Supabase (zelf aanmelden staat uit, ARCHITECTUUR 3.39) en daarna in een transactie het profiel, onderneming, lidmaatschap als eigenaar, bij een bedrijf het recht op de kern, en de akkoorden met hun versie. Daarna naar C4 |

## 5. Standen

- **Bezig.** De knop is uitgeschakeld.
- **Een veld klopt niet.** De melding staat bij het veld.
- **Het e-mailadres heeft al een account.** De pagina zegt niet dat het adres bestaat. Hij zegt dat er een mail is verstuurd. Die mail zegt dat er al een account is, met de link naar inloggen.
- **Mislukt halverwege.** De functie doet alles in een keer of niets. Wat is ingevuld blijft staan, behalve het wachtwoord.
- **Tijdens de pilot zonder geldige uitnodiging.** De pagina toont het formulier niet, maar de uitleg en de knop naar de aanmelding (A10).
- **De uitnodiging is verlopen of al gebruikt.** De pagina zegt dat en laat een nieuwe vragen.

## 6. Gegevens

`register-account` (DATABASE 3.3 en hoofdstuk 12). Tijdens de pilot leest de functie het token `pilot_invite`. Een pilotbedrijf krijgt het recht op de kern met de bron pilot en een einddatum. Akkoorden in `legal_acceptances`, met de versie die op dat moment op de site staat.

## 8. Wat verder belangrijk is

- **Het token blijft in het geheugen van de browser**, niet in het adres van deze pagina.
- **De versie van een akkoord komt van de site, niet uit het formulier.** De functie legt vast welke versie op dat moment gold.
- **Het akkoord met de verwerkersovereenkomst geeft iemand namens het bedrijf.** De tekst bij het vinkje zegt dat.
- **Geen adres, telefoonnummer, btw-nummer of logo hier.** Dat staat in Instellingen (H2) en wordt pas gevraagd als een document het nodig heeft.
- **De sector kan later worden gewijzigd.** Het is hulp bij de voorbeelden, geen indeling.

## 9. Open punten

1. **Een Belgisch of Duits nummer controleren.** Voor btw-nummers uit de Europese Unie bestaat een gratis controle van de Europese Commissie. Daarmee kunnen we later ook een Belgische of Duitse onderneming nagaan. Voorstel: niet bij de start, wel voorbereiden.
2. **De lijst met sectoren** staat in de database (DATABASE 3.2). Graag een keer nalopen of de namen kloppen met hoe jullie ze noemen.
3. **Een buitenlandse onderneming verandert meer dan het nummer.** De vragen van het dossier zijn een weergave van Nederlands belastingrecht. Voor een Belgische of Duitse zzp'er die in Nederland werkt, of een Duits bedrijf dat inhuurt, kan een ander kader gelden. Voorstel voor de pilot: registreren kan, en het dossier zegt bij een buitenlandse partij in een regel dat het kader Nederlands is en dat de gebruiker zelf nagaat wat er voor zijn situatie geldt. Dit gaat mee naar de jurist. Het vraagt ook een aanvulling in DATABASE: het land van vestiging en het soort nummer bij de onderneming.

## Klaar wanneer

Een uitgenodigd pilotbedrijf heeft in een formulier een account, een onderneming en zijn recht op de kern, en bij elk vinkje ligt de versie vast.
