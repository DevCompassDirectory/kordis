# H7 Instellingen, Gegevens en privacy

| | |
|---|---|
| Route | `/instellingen/privacy` |
| Voor wie | iedereen met een account |
| Fase | M2, voor de start van de pilot. Gebouwd in 2.18 |
| Flows | KE-14 |

## 1. Functie

Iemand zijn eigen gegevens laten meenemen en zijn account laten verwijderen, en eerlijk zeggen wat er dan blijft staan. Dit is een recht dat de wet geeft, en het hoort zonder ons te werken.

## 3. Wat erop staat

1. **Wat Kordis van je heeft**, in een korte lijst per soort, met een link naar de privacyverklaring (B2).
2. **Wie wat van je ziet.** De opdrachtgevers met wie hij zijn paspoort deelt, met een link naar het paspoort om dat te wijzigen.
3. **Een kopie van je gegevens.** De knop Vraag een kopie.
4. **Voorwaarden waar je mee akkoord ging**, met de versie en de datum.
5. **Meekijken door Kordis.** Of hij ons toestemming heeft gegeven om mee te kijken, voor welke periode, met de knop om het in te trekken. En wanneer wij dat deden.
6. **Account verwijderen.**

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Vraag een kopie | `export-my-data`. Een bestand met zijn eigen gegevens, als leesbaar bestand en als gegevens. Het staat klaar zodra het af is. Hij krijgt een melding en haalt het hier op |
| Toestemming om mee te kijken geven of intrekken | voor een bepaalde tijd. Alles wat wij in die tijd openen, wordt vastgelegd en is hier te zien |
| Account verwijderen | een pagina die eerst zegt wat er weg gaat en wat blijft. Daarna het wachtwoord en een bevestiging. `request-account-deletion` |

Bij verwijderen zegt de pagina:

| Wat | Wat ermee gebeurt |
|---|---|
| Je paspoort, certificaten, intake, voorwaarden | weg |
| Je account en je toegang | weg |
| Klussen die nog lopen | moet je eerst afronden of je moet je terugtrekken |
| Vastgelegde dossiers en getekende documenten waarin je voorkomt | blijven bij de andere partij, die ze moet kunnen tonen. Je naam blijft daarin staan |
| Een onderneming waarvan je de enige eigenaar bent | moet je eerst overdragen of opzeggen |
| Je eenmanszaak in Kordis | het adres, het telefoonnummer en het e-mailadres gaan weg. De naam, het KvK-nummer en het btw-nummer blijven, omdat dossiers en documenten ernaar verwijzen |

## 5. Standen

- **Een kopie wordt gemaakt.** De knop is uitgeschakeld tot het klaar is, of hooguit twee minuten; komt er dan niets, dan zegt de pagina dat het misging en kan het opnieuw (ARCHITECTUUR 3.80).
- **Een kopie staat klaar.** Te bewaren gedurende zeven dagen.
- **Verwijderen is aangevraagd.** Een regel bovenaan met de datum waarop het wordt uitgevoerd, en de knop Toch niet.
- **Verwijderen kan nog niet.** De pagina zegt wat er eerst moet: een lopende klus, een onderneming zonder andere eigenaar.

## 6. Gegevens

`privacy_overview` leest de pagina. `profiles.deletion_requested_at`, `deletion_due_at` en `deleted_at`, `legal_acceptances`, `connections`, `support_access_grants` en `support_access_log`. De functies `export-my-data`, `request-account-deletion` en, elke nacht, `process-account-deletions` (DATABASE 3.2, 3.6, 3.9 en hoofdstuk 12, migratie 0059).

## 8. Wat verder belangrijk is

- **Een getekend dossier is van twee partijen.** Dat is de reden dat niet alles weg kan, en het moet hier in gewone taal staan voor iemand op de knop drukt.
- **Een bedenktijd.** Verwijderen wordt niet meteen uitgevoerd, zodat een vergissing te herstellen is.
- **De kopie bevat alleen zijn eigen gegevens.** Niet de antwoorden van een bedrijf in een dossier dat niet is vastgelegd, en niets van anderen.
- **Meekijken door ons** is de belofte van de site: wij zien de inhoud niet, tenzij jij toestemming geeft, en het wordt vastgelegd. Dat blok maakt de belofte controleerbaar. Toestemming geef je per keer, voor een tot zeven dagen (`support_access_grants`, DATABASE 3.9).
- **Wat er precies blijft en hoe lang**, is een vraag voor de jurist (MASTERPLAN 11.3). Tot dan zegt de pagina wat hierboven staat.
- **De opbouw (26-12).** Elk deel is een kaart. Vraag een kopie en Verwijderen staan rechts naast hun uitleg, op een telefoon eronder. Bij Meekijken staan de dagen en Toestemming geven op een regel. De knop heet Verwijderen, de kaart Account verwijderen. In het venster staan Annuleren en Verwijderen aanvragen onderaan rechts onder een lijn. Verwijderen aanvragen hoort bij het formulier: Enter in het wachtwoord verstuurt het ook, zodra de bevestiging is aangevinkt. De tab heet Privacy; de pagina heet Gegevens en privacy.

## 9. Open punten

1. **De bedenktijd.** Veertien dagen (`account_deletion_grace_days`). Uitgevoerd om 00:00 in Nederland op de dag na de bedenktijd, in de nacht daarna. Komt er in de bedenktijd een klus bij, dan wacht het tot die is afgerond. Besloten in 2.18.
2. **Wat er met de naam in een dossier gebeurt na verwijderen.** Voorlopig blijft de naam staan. Of hij na de bewaartermijn wordt vervangen, is een vraag voor de jurist.
3. **Meekijken tijdens de pilot.** Toestemming per keer en voor hooguit een week, vastgelegd in de pilotafspraak (pilot 0.2). Besloten in 2.18.

## Klaar wanneer

Iemand haalt zonder ons een kopie van zijn gegevens op, en weet voor hij zijn account verwijdert precies wat er blijft staan en waarom.
