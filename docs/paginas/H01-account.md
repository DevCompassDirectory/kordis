# H1 Instellingen, Account

| | |
|---|---|
| Route | `/instellingen` |
| Voor wie | iedereen met een account |
| Fase | M0. Nieuw |
| Flows | KE-14, KE-18 |

## 1. Functie

De gegevens van de persoon zelf: naam, e-mailadres, wachtwoord, taal. Dit is ook de ingang van Instellingen, met het menu naar de andere pagina's.

## 3. Wat erop staat

**Het menu van Instellingen**, links of bovenaan:

| Onderdeel | Voor wie |
|---|---|
| Account (H1) | iedereen |
| Onderneming (H2) | eigenaar |
| Team en rollen (H3) | eigenaar van een bedrijf |
| Onze rollen (H8) | eigenaar en planner |
| Modules en abonnement (H4) | eigenaar |
| Meldingen (H5) | iedereen |
| Agenda koppelen (H6) | iedereen |
| Gegevens en privacy (H7) | iedereen |

**De pagina zelf:**

1. **Naam.** Voornaam en achternaam.
2. **E-mailadres.** Met de knop Wijzigen.
3. **Wachtwoord.** Met de knop Wijzigen.
4. **Telefoonnummer.** Bij een zzp'er staat erbij wie het ziet: de bedrijven in zijn netwerk, op zijn pagina in hun netwerk.
5. **Taal.** Nederlands. Andere talen zodra ze er zijn.
6. **Weergave.** Licht, donker, of zoals het apparaat.
7. **Mijn ondernemingen.** Voor welke ondernemingen hij werkt en in welke rol, met de knop om te wisselen.
8. **Uitloggen**, en Uitloggen op alle apparaten.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Het e-mailadres wijzigen | vraagt het wachtwoord. Een bevestiging gaat naar het nieuwe adres, een bericht naar het oude. Het wijzigt pas na de bevestiging |
| Het wachtwoord wijzigen | vraagt het huidige wachtwoord. Andere sessies eindigen. Hij krijgt een mail |
| Wisselen van onderneming | het menu en alle gegevens wisselen mee |

## 5. Standen

- **Een wijziging van het e-mailadres loopt.** De pagina toont het nieuwe adres als nog niet bevestigd, met Opnieuw sturen en Annuleren.
- **Opgeslagen.** Een korte bevestiging bij het veld.
- **Mislukt.** De melding bij het veld.

## 6. Gegevens

`profiles` met `locale`, de aanmelding van Supabase, `org_members`.

## 8. Wat verder belangrijk is

- **Het telefoonnummer van een zzp'er ziet een bedrijf dat hem in zijn netwerk heeft**, op zijn pagina (E12). Besloten op 19-12. Er is geen aparte instelling. Wie er niet mee in een netwerk staat, ziet het niet. Het veld is niet verplicht.
- **De naam wijzigen wijzigt geen getekend document.** Een handtekening houdt de naam van toen.
- **Het e-mailadres is ook waar links naartoe gaan.** Lopende links naar het oude adres blijven werken tot ze verlopen.
- **Het account verwijderen** staat op H7, niet hier.
- **De opbouw (26-12).** De kop is Instellingen; de tab en de balk bovenaan noemen de pagina. Vier kaarten: Naam en telefoonnummer (de velden op twee kolommen), Inloggen (E-mailadres, Wachtwoord en Uitloggen als rijen met de knop rechts; onder Uitloggen de knoppen Op dit apparaat en Op alle apparaten, zodat geen knop de titel herhaalt), Voorkeuren (Taal, en Weergave als een rij knoppen) en Mijn ondernemingen, met een avatar per onderneming.

## Klaar wanneer

Iemand wijzigt zijn e-mailadres zonder ons, en een ander die even achter zijn scherm zit, kan dat niet zonder het wachtwoord.
