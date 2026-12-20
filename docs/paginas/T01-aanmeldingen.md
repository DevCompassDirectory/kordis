# T1 Aanmeldingen, vragen en klanten

| | |
|---|---|
| Route | `/beheer` |
| Voor wie | Pascal, als beheerder van Kordis. Niemand anders |
| Fase | MB, stap B.2 |
| Flows | BH-1 |

## 1. Functie

Alle aanmeldingen voor de pilot en alle vragen via Contact bij elkaar, om ze af te handelen. En een klant opzoeken: zijn modules en zijn gebruikers, nooit de inhoud van zijn dossiers (BH-1).

## 2. Voor je erin komt

- Het beheer vraagt na het wachtwoord een code uit een app op je telefoon (ARCHITECTUUR 3.47).
- De eerste keer koppel je de app: een QR-code om te scannen, de sleutel om over te typen, en de eerste code.
- Daarna vraagt het beheer steeds de code. Zonder de code geeft de database niets uit het beheer.
- Wie geen beheerder is, krijgt de pagina van een adres dat niet bestaat (B.1).

## 3. Wat erop staat

Twee tabbladen.

**Aanmeldingen en vragen**
1. Een keuze: Open (standaard) of Alles. Open is een aanmelding die Nieuw of Benaderd is, en een vraag die Nieuw is.
2. De lijst, de nieuwste eerst. Per regel: of het een aanmelding of een vraag is, de naam, het e-mailadres, het bedrijf, bij een aanmelding de soort en hoeveel mensen per jaar, de datum, de stand en het bericht.
3. Per aanmelding:
   - **Uitnodigen**: maakt de uitnodiging voor de pilot, stuurt de mail en toont de link. De stand wordt Uitgenodigd;
   - **Zet op Benaderd** of **Zet op Afgewezen**, met een notitie;
   - **Antwoorden** opent je eigen mailprogramma met het adres. Kordis verstuurt dat antwoord niet.
4. Per vraag: **Antwoorden**, **Zet op Beantwoord**, en bij een beantwoorde vraag **Weer open**.

**Klanten**
1. Zoeken op naam of nummer, vanaf twee tekens. Hoogstens vijftig.
2. Per klant: de naam, bedrijf of zzp'er, het land, het nummer en hoeveel gebruikers.
3. De kaart van een klant: klant sinds, of hij zelf mensen inhuurt, de modules met de herkomst en tot wanneer, en de gebruikers met hun rol. Een regel dat je de inhoud van dossiers hier niet ziet.

## 4. Standen

- **Leeg.** Niets open: een regel dat nieuwe aanmeldingen en vragen hier komen. Alles leeg: nog niets binnen.
- **Laden.** Een skelet per lijst.
- **Fout.** De lijst zegt het, met een knop om het opnieuw te proberen.

## 5. Gegevens

- Alles via functies in de database die eerst `is_kordis_admin()` vragen: de vlag en de code (`aal2`).
- Elke wijziging en elke keer dat je de kaart van een klant opent, komt in `audit_log`, met jou als wie het deed. Geen klant leest die rijen.
- Uitnodigen loopt via `invite-pilot`, met je sessie.

## 6. Wat verder belangrijk is

- Een aanmelding en een vraag worden na een jaar verwijderd (`retention_days_contact`).
- Groen en oranje gebruiken we hier niet. Een stand is een gewoon label.
