# T2 Meldingen over regels en bronnen

| | |
|---|---|
| Route | `/beheer/meldingen` |
| Voor wie | Pascal, als beheerder van Kordis. Niemand anders |
| Fase | MB, stap B.6 |
| Flows | PF-6, BH-2, BH-3 |

## 1. Functie

Wat gebruikers melden met de knop Klopt dit niet meer? bij een landenregel of een bron, met de regel en de versie erbij, om ze na te gaan en te beantwoorden (BH-2). En per onderdeel de datum waarop wij het voor het laatst nakeken (DOSSIER 11.1). Een melding verandert zelf niets: klopt hij, dan komt er een nieuwe versie via DOSSIER, niet via dit scherm (DOSSIER 11.2).

## 2. Voor je erin komt

Zoals T1: de vlag en de code uit de app op je telefoon. Wie geen beheerder is, krijgt de pagina van een adres dat niet bestaat.

## 3. Wat erop staat

Twee tabbladen.

**Meldingen**
1. Een keuze: Open (standaard) of Alles.
2. De lijst, de nieuwste eerst. Per melding: waarover (de naam van de regel en het land, of de naam van de bron), de versie, de pagina waar hij stond, wat de melder schreef, wie het meldde en wanneer, en de stand.
3. Een link naar de bron, als die er is.
4. Per open melding **Antwoorden**: een venster met een tekstveld. Versturen mailt het antwoord aan de melder en zet de melding op Beantwoord. Het antwoord staat daarna bij de melding.

**Controledata**
1. Per onderdeel: de checklist, de ondernemers-intake, het rechtsvermoeden en elk land met regels. Per regel de versie, de datum van nakijken en hoe vaak we nakijken (DOSSIER 11.1).
2. Wat elk kwartaal wordt nagekeken en ouder is dan drie maanden, krijgt het label Nakijken.
3. De datum gaat omhoog met een nieuwe migratie, niet hier (BH-3).

## 4. De knop in de app

- Onder elke bronvermelding en bij elke landenregel staat **Klopt dit niet meer?**, alleen in de app met een sessie. Niet op de site en niet op een linkpagina.
- De knop opent een venster met waarover het gaat en de versie, en een verplicht veld: wat klopt er niet meer.
- Na versturen: een bevestiging dat we het nagaan en antwoorden per mail.
- Hooguit tien meldingen per persoon per dag.

## 5. Standen

- **Leeg.** Geen open meldingen: een regel dat nieuwe meldingen hier komen.
- **Laden.** Een skelet.
- **Fout.** De lijst zegt het, met een knop om het opnieuw te proberen.

## 6. Gegevens

- `content_reports`, alleen via functies. De melder schrijft via `report_content`, het beheer leest via `admin_reports` en `admin_check_dates`, met de vlag en de code. Antwoorden via de functie `answer-report`, met de sessie van de beheerder, die `admin_answer_report_as` aanroept.
- Elk antwoord komt in `audit_log`, met jou als wie het deed.
- Een melding wordt na een jaar verwijderd (`retention_days_contact`).

## 7. Wat verder belangrijk is

- Groen en oranje gebruiken we hier niet.
- Het antwoord is gewone tekst van ons. Het noemt geen uitkomst van een dossier en geen prijs.
