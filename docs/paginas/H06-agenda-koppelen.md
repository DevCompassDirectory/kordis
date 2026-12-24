# H6 Instellingen, Agenda koppelen

| | |
|---|---|
| Route | `/instellingen/agenda-koppeling` |
| Voor wie | iedereen met een account |
| Fase | M3. Nieuw |
| Flows | KE-9 |

## 1. Functie

De klussen uit Kordis in de eigen agenda zetten: die van Google, Apple of Outlook. In de kern gaat dat een kant op, met een adres dat de eigen agenda ophaalt.

## 3. Wat erop staat

1. **Wat het doet**, in twee zinnen: je klussen verschijnen in je eigen agenda en blijven vanzelf bij. Je eigen afspraken komen niet in Kordis.
2. **De knop Maak een adres.** Daarna, een keer: het adres, met de knop Kopieer. Bij een volgend bezoek staat er alleen dat er een adres is en sinds wanneer.
3. **Hoe je het toevoegt**, per agenda in drie stappen: Google, Apple, Outlook.
4. **Wat erin staat.** Per klus: het project, de plaats, de dagen en het bedrijf. Geen prijs.
5. **De knop Nieuw adres maken**, die het oude ongeldig maakt.
6. **Voor een bedrijf:** een adres per project, met wie er op staat, te maken vanaf het project.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Een adres maken | een token met het doel agenda. Het adres wordt een keer getoond, met de knop Kopieer. Daarna is het niet meer op te vragen, omdat wij alleen een afdruk ervan bewaren. Wie het kwijt is, maakt een nieuw adres |
| Nieuw adres maken | het oude werkt niet meer |
| Uitzetten | het adres werkt niet meer |

## 5. Standen

- **Nog geen adres.** De uitleg en de knop.
- **Een adres dat lang niet is opgehaald.** De pagina zegt wanneer voor het laatst.
- **Kopieren lukt niet.** Het adres staat er om met de hand over te nemen.

## 6. Gegevens

`access_tokens` met het doel `ical_feed`, zonder einddatum, en de functie `ical-feed` (DATABASE 3.5 en hoofdstuk 12).

## 8. Wat verder belangrijk is

- **Wie het adres heeft, ziet de agenda.** De pagina zegt dat het adres als een wachtwoord is, en dat een nieuw adres maken het oude dichtzet.
- **Zo weinig mogelijk in de agenda.** Geen prijs, geen afspraken, geen namen van anderen, geen stand van een dossier. Een agenda wordt gedeeld met een partner of staat open op een scherm.
- **Het bijwerken bepaalt de eigen agenda.** Google haalt soms maar een paar keer per dag op. De pagina zegt dat, zodat niemand denkt dat Kordis traag is.
- **Twee kanten op**, waarbij de eigen afspraken tellen als niet beschikbaar, komt met Planning. Dat vraagt toegang tot de agenda van de gebruiker en is een extra dienst in de privacyverklaring.
- **Bij twee kanten op kiest de gebruiker welke agenda's meetellen** (besluit van Pascal, 24-12). Iemand heeft vaak meer agenda's: prive, zijn werk, het werk van zijn partner, een gedeelde agenda met zijn partner. Hij vinkt aan welke een dag bezet maken. Een agenda die niet is aangevinkt, leest Kordis niet.

## Klaar wanneer

Een zzp'er heeft zijn klussen in vijf minuten in de agenda op zijn telefoon staan, en kan het adres dichtzetten als hij het kwijt is.
