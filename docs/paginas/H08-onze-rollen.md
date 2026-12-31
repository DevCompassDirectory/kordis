# H8 Instellingen, Onze rollen

| | |
|---|---|
| Route | `/instellingen/rollen` |
| Voor wie | eigenaar en planner van een bedrijf, en een zzp'er die zelf inhuurt |
| Fase | M2. Nieuw |
| Flows | KE-3 |

## 1. Functie

De rollen die het bedrijf steeds opnieuw gebruikt, met hun naam en hun eisen. Een rol die hier staat, zet de planner met een klik op een nieuw project. Dit is de lijst van het bedrijf zelf. Kordis geeft voorbeelden mee, en schrijft niets voor.

## 3. Wat erop staat

1. **Kop** met de knop Rol toevoegen.
2. **Onze rollen.** Per rol: de naam, de vereiste certificaten als labels, op hoeveel projecten hij is gebruikt, en of er antwoorden op de elf vragen bij staan als voorstel.
3. **Voorbeeldrollen.** Twaalf voorbeelden, zoals rigger, stagehand en heftruckchauffeur, elk met gebruikelijke eisen. Per voorbeeld de knop Overnemen.
4. **De soorten certificaten**, als naslag: de lijst per groep, met bij een soort wat de wet erover zegt als wij dat bij de bron hebben gelezen.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Rol toevoegen | opent de pagina van een rol, `/instellingen/rollen/nieuw`: naam, certificaten en de elf vragen, zonder Per shift (O.48) |
| Een voorbeeld overnemen | `adopt_example_role`. De rol staat daarna bij Onze rollen en is van het bedrijf: naam en eisen zijn te wijzigen |
| Een rol wijzigen | de rij of Meer, Wijzigen opent `/instellingen/rollen/:id`, dezelfde pagina als E11. Geldt voor projecten waar hij daarna op komt. Projecten waar hij al op staat, veranderen niet. De antwoorden op de elf vragen staan bij de rol van het bedrijf en gaan mee als voorstel |
| Een rol archiveren | hij is niet meer te kiezen. Projecten houden hem |
| Een soort certificaat missen | Anders kiezen met een eigen naam. De app meldt ons de naam, en wij voegen de soort toe als hij vaker voorkomt |

## 5. Standen

- **Leeg.** Alleen de voorbeelden, met de uitleg: neem er een over en pas hem aan, of maak je eigen.
- **Een rol die op projecten staat.** Wijzigen kan. De pagina zegt op hoeveel projecten de oude versie blijft staan.
- **Projectleider.** Hij leest de lijst en kiest eruit op zijn projecten. Wijzigen niet.

## 6. Gegevens

`work_roles` met hun certificaten, `example_roles` met hun certificaten, `certificate_types` met `legal_note` (DATABASE 4.1 en 6.1).

## 8. Wat verder belangrijk is

- **Rollen blijven binnen het bedrijf.** Een ander bedrijf ziet ze nooit. Er is geen gedeelde lijst.
- **Een voorbeeld is geen voorschrift.** Bij de voorbeelden staat dat het bedrijf zelf bepaalt wat het vraagt, en dat Kordis niet zegt welk certificaat bij welk werk hoort.
- **De antwoorden bij een rol zijn een voorstel** voor een volgend project. De planner bevestigt ze daar opnieuw.
- **Geen prijs bij een rol.**
- **De aantekening bij een soort certificaat** is leeg tot wij de regel bij de bron hebben gelezen.
- **De opbouw (26-12).** De uitleg staat boven de lijst. Onze rollen is een kaart met het aantal en Rol toevoegen rechts in de kop; per rol de eisen als labels, waar hij is gebruikt, en het menu ⋯ met Wijzigen en, onder een lijn, Archiveren. Voorbeeldrollen en Soorten certificaten zijn dichtgevouwen; de voorbeelden staan open zolang er nog geen eigen rol is. Een voorbeeld met de naam van een eigen rol staat er niet meer bij. Overnemen staat rechts in de rij, op een telefoon onder de labels, zodat de labels niet worden afgekapt.

## 9. Open punten

1. **De twaalf voorbeeldrollen en de soorten certificaten** wachten op jullie controle van DOSSIER 6.2 en 6.3.
2. **Voorbeelden per sector.** Een podiumbouwer en een cateraar hebben andere voorbeelden nodig. Voorstel: bij de start een lijst, gesorteerd op de sector van het bedrijf.

## Klaar wanneer

Een bedrijf heeft na een kwartier zijn zes vaste rollen staan, en hoeft bij een nieuw project geen eis opnieuw in te vullen.
