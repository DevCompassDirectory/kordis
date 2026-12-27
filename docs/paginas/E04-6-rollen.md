# E4.6 Projectdetail, stap Opzet: Rollen

Sinds 25-12 (ARCHITECTUUR 3.101) zijn de rollen de bovenste helft van stap 1 van het project, Opzet, met de kop Rollen. Daaronder staan de dagen met hun shifts (J1). Van 24-12 tot 25-12 heette dit de tab Project (3.98).

| | |
|---|---|
| Route | `/projecten/:id/rollen` |
| Voor wie | eigenaar, planner en de projectleider van dit project |
| Fase | M2. Nieuw |
| Flows | KE-3 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

De rollen die het bedrijf op dit project nodig heeft. Hier begint het werk: eerst wat je nodig hebt, dan wie er komt (J2). Per rol legt de planner een keer vast wat hij vraagt en hoe het werk is georganiseerd, zodat hij dat niet per persoon hoeft te herhalen.

## 3. Wat erop staat

1. **De knop Rol toevoegen.**
2. **De lijst.** Per rol:

| Onderdeel | Opmerking |
|---|---|
| De naam | zoals het bedrijf hem noemt |
| De periode en het werkland | |
| Hoeveel mensen | nodig. Wie er staat, zie je in Inplannen (J2) |
| Vereiste certificaten | de soorten, als labels |
| De elf vragen | beantwoord, of hoeveel nog open staan |
| De knop | Openen |

De rij heeft drie regels: de naam met rechts de stand van de vragen als label, dan de periode, het werkland en hoeveel er nodig zijn, en dan de eisen als labels. Heeft het project shifts, dan staat er hoeveel plekken de rol in de shifts heeft, want de shifts bepalen het (J1, ARCHITECTUUR 3.116); zonder shifts het aantal van de rol. Zonder eisen blijft de derde regel weg.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Rol toevoegen | naar de pagina Rol toevoegen (`/projecten/:id/rollen/nieuw`, zie E11 3). Daar staan Onze rollen, de voorbeelden en een nieuwe rol op een scherm. Daarna naar de rol (E11) |
| Een rol openen | naar E11 |
| Een rol verwijderen | kan alleen als er niemand op is uitgenodigd. Anders niet |

Iemand inhuren voor een rol gebeurt in Inplannen (J2): daar kies je de plekken van die rol.

## 5. Standen

- **Leeg.** De uitleg van wat een rol is, met daaronder meteen de keuze uit Rol toevoegen: Onze rollen, de voorbeelden en een nieuwe rol. En de korte weg: Persoon inhuren maakt de rol in dezelfde stap.
- **Een rol met open vragen.** Dat houdt het uitnodigen niet tegen. Afronden per persoon kan pas als de elf vragen van de rol zijn beantwoord.
- **Een rol van een hoofdopdrachtnemer.** Brengt iemand mensen mee, dan zet hij zijn eigen rollen op het project. Het bedrijf ziet die hier niet. Hij ziet de rollen van het bedrijf niet.
- **Laden en mislukt** volgens de leeswijzer.

## 6. Gegevens

`project_roles` met `project_role_certificates` en `project_role_answers`, `work_roles` van het bedrijf, `example_roles`. `add_project_role` en `adopt_example_role` (DATABASE 6.1).

## 8. Wat verder belangrijk is

- **De rol is van het bedrijf.** Eigen naam, eigen eisen. Kordis schrijft geen rollen voor en zegt niet welk certificaat bij welk werk hoort.
- **Een rol op een project is een kopie.** Hij neemt de naam en de eisen over van de rol van het bedrijf of van het voorbeeld. Wijzigt het bedrijf zijn rol later, dan verandert dit project niet.
- **Een voorbeeldrol is een voorbeeld.** Bij het overnemen staat erbij dat het bedrijf zelf bepaalt wat het vraagt.
- **Een rol heeft geen prijs.** De prijs hoort bij de afspraak met een persoon.
- **Wie maar een iemand inhuurt, komt hier niet.** Hij maakt de rol op E6 en merkt niet dat er een rol onder zit.

## Klaar wanneer

Een planner zet vier riggers en een ploegleider op een project, neemt daarvoor twee rollen over die hij eerder gebruikte, en hoeft de eisen niet opnieuw in te vullen.
