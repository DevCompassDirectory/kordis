# H5 Instellingen, Meldingsvoorkeuren

| | |
|---|---|
| Route | `/instellingen/meldingen` |
| Voor wie | iedereen met een account |
| Fase | M3. Nieuw |
| Flows | KE-19 |

## 1. Functie

Kiezen welke meldingen ook per mail komen. In de app komt alles.

## 3. Wat erop staat

1. **Een zin bovenaan:** in de app zie je alles. Hier kies je wat je ook per mail krijgt.
2. **De groepen uit Meldingen (G3)**, elk met een schakelaar voor mail: Klus, Dossier en documenten, Netwerk en afspraken, Uitvraag, Account.
3. **Termijnen**, als aparte groep met een schakelaar die aan staat en niet uit kan, met de reden: een verlopen certificaat of een gemiste melding in het buitenland kan niet wachten tot je inlogt.
4. **Verzoeken om te tekenen** staan ook altijd aan.

## 5. Standen

- **Niets ingesteld.** Alles staat aan.
- **Opslaan** gebeurt bij elke schakelaar meteen, met een korte bevestiging.
- **Werken voor twee ondernemingen.** De voorkeuren gelden voor de persoon, in beide.

## 6. Gegevens

`notification_preferences`. Geen rij betekent: per mail aan. Meldingen met `is_deadline` kijken niet naar de voorkeuren (DATABASE 9.3).

## 8. Wat verder belangrijk is

- **Per groep, niet per soort.** Dertig schakelaars zet niemand goed.
- **Elke mail heeft onderaan een link hierheen.**
- **Geen nieuwsbrief en geen reclame** via deze weg. Kordis mailt alleen over wat er in het account gebeurt. Nieuws over het product is een aparte keuze, die uit staat.

## Klaar wanneer

Iemand die te veel mail krijgt, zet in twee tikken een groep uit, en mist daarna geen termijn.
