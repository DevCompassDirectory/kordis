# H2 Instellingen, Onderneming

| | |
|---|---|
| Route | `/instellingen/onderneming` |
| Voor wie | de eigenaar van een bedrijf, en de zzp'er voor zijn eenmanszaak |
| Fase | M0 voor de gegevens, M1 voor KvK en verzekeringen |
| Flows | KE-14 |

## 1. Functie

De gegevens van de onderneming, zoals ze in documenten en bij anderen verschijnen.

## 3. Wat erop staat

1. **Naam** van de onderneming, en de handelsnaam als die anders is.
2. **KvK-nummer**, met de stand: gecontroleerd op een datum, of nog niet. De knop Controleren.
3. **Btw-nummer.**
4. **Adres.**
5. **Contact.** Een e-mailadres en een telefoonnummer voor zaken.
6. **Sector**, bij een bedrijf.
7. **Wie tekent namens de onderneming.** De naam en de functie die onder documenten komen.
8. **Verzekeringen.** Voor de zzp'er staan die in zijn paspoort (F1). Hier een verwijzing. Voor een bedrijf dat ook crew levert of zelf wordt ingehuurd: dezelfde lijst.
9. **Wat anderen van je onderneming zien**, als voorbeeld: de kaart met naam, plaats en contactpersoon.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| KvK controleren | `verify-registration`. Vult de naam en het adres in zoals ze bij de KvK staan, als hij dat wil |
| Het land of het registratienummer wijzigen | `update-registration`. Het soort nummer volgt het land, en de controle begint opnieuw |
| Opslaan | de gegevens gelden voor nieuwe documenten |

## 5. Standen

- **De KvK-controle lukt niet.** Het nummer bestaat niet, of de dienst is niet bereikbaar. De pagina zegt welke van de twee. Niets wordt geblokkeerd.
- **Een buitenlandse onderneming.** Geen KvK-controle. Het land van vestiging bepaalt welk nummer er staat: het ondernemingsnummer in Belgie, het btw-nummer of het Steuernummer in Duitsland, met een veld voor het Handelsregister dat leeg mag blijven (DATABASE 3.2).
- **Planner of projectleider.** De pagina is er niet (I2).
- **Na het wijzigen van de naam.** De pagina zegt dat getekende documenten en vastgelegde dossiers de oude naam houden.

## 6. Gegevens

`organizations` met `country_code`, `registration_kind`, `registration_number`, `registration_verified_at` en `sector_key`, `org_insurances`, `org_cards` (DATABASE 3.2, 4.2 en 10.8).

## 8. Wat verder belangrijk is

- **Een opdrachtbevestiging heeft naam, adres en KvK-nummer van beide partijen nodig.** Ontbreekt er iets, dan vraagt de app het op het moment dat het nodig is, met een link hierheen. Niet eerder.
- **Wij betalen per controle bij de KvK.** De knop is er een keer per dag per onderneming.
- **Geen logo bij de start.** De documenten zijn sober. Een logo op de opdrachtbevestiging kan later.
- **Of een onderneming mensen ter beschikking stelt** en daarvoor is geregistreerd, vraagt de app bij een keten, niet hier (DOSSIER hoofdstuk 7).
- **De opbouw (26-12).** Vijf kaarten: Gegevens van de onderneming (naam, handelsnaam, het nummer met zijn controle, btw-nummer), Adres, Contact voor zaken, Wie tekent namens de onderneming, en Zo zien anderen je onderneming. De velden staan op twee gelijke kolommen. Opslaan staat onder de kaarten, op een telefoon in de balk onderaan, en kan pas na een wijziging. Neem de naam en het adres over zet ze in het formulier; Opslaan bewaart ze. Land of nummer wijzigen opent zijn formulier onder het nummer, met een lijn erboven en eronder, zodat het btw-nummer er niet bij lijkt te horen.

## 9. Open punten

1. **Mag een planner de gegevens van de onderneming lezen?** Nu alleen de eigenaar, zo gebouwd bij 0.9 (ARCHITECTUUR 3.43). Voorstel: lezen ja, wijzigen nee. Een planner moet kunnen zien welk adres er op een document komt.

## Klaar wanneer

Een eigenaar vult zijn KvK-nummer in, de rest staat er, en de eerste opdrachtbevestiging heeft alle gegevens die erin horen.
