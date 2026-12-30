# E1 Startpunt

| | |
|---|---|
| Route | `/start` |
| Voor wie | eigenaar, planner, projectleider en medewerker van een bedrijf. Een zzp'er die zelf inhuurt start op zijn paspoort (F1), sinds 2.17 |
| Fase | M2. Nieuw |
| Flows | KE-1, KE-7, KE-8, KE-16, KE-18 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

Zeggen wat vandaag aandacht vraagt, en in een blik hoe de komende weken ervoor staan. Sinds D.7c (Pascal, 26-12, ACTIES-PASCAL 7.10) staan er naast de lijst ook cijfers, zoals `docs/ontwerp/proef-startpunt.html`. Een cijfer telt, het oordeelt niet: paars en de accenten, nooit groen of oranje. Wie in Wat op je wacht niets ziet staan, is bij.

## 2. Hoe je hier komt en waar je heen gaat

Na het inloggen, en uit het menu. Elke regel brengt hem naar de plek waar hij de handeling doet.

## 3. Wat erop staat

1. **Kop.** De dag erboven, de begroeting met de voornaam (Goedemorgen, Goedemiddag of Goedenavond; zonder voornaam de naam van het bedrijf), en de knop Project aanmaken. In de bovenbalk en de tab heet de pagina Startpunt.
2. **De plek die het eerst aandacht vraagt**, als band in paars naar roze: het project met open plekken waarvan de eerste shift het dichtst bij is, met Naar Inplannen. Geen band als er niets open is in de komende 30 dagen.
3. **Vier cijfers**, elk een weg naar de lijst erachter: Lopende projecten (met hoeveel deze week beginnen), Open plekken (komende 30 dagen, op hoeveel projecten), Dossiers niet compleet (van de geaccepteerde klussen) en Te ondertekenen.
4. **Bezetting**: per week, zes weken vanaf deze, bezet tegenover nodig in twee staven, en daaronder Shifts, Bezet, Open en Via leveranciers over die zes weken.
5. **Wat op je wacht**: de groepen hieronder samen in een kaart, elke regel met het label van zijn groep (Jij, Tekenen, Loopt af, Wacht op ander). Een keuze toont een groep. De eerste zes staan open, Alles bekijken toont de rest. Onderaan hoeveel taken. Deze week is geen groep meer: de projecten staan in Komende projecten.
6. **Komende projecten**: de vijf eerstvolgende lopende of komende projecten met hun dagen, de plaats, een balk en bezet van totaal. Alle projecten gaat naar E2.
7. **Recent**: de laatste vijf meldingen (G3), met Alle meldingen.

Op een laptop staan Bezetting en Wat op je wacht naast elkaar, en Komende projecten en Recent daaronder. Op een telefoon alles onder elkaar.

De groepen van Wat op je wacht:

| Groep | Wat erin staat | Waar de regel heen gaat |
|---|---|---|
| Wacht op jou | dossiers om af te ronden, dossiers om vast te leggen, voorstellen voor andere afspraken, antwoorden op een uitvraag om toe te wijzen | E9, E8, E6 of E12, E15 |
| Te tekenen | documenten die op zijn handtekening wachten | G2 |
| Loopt af | certificaten en intakes die binnen dertig dagen verlopen bij mensen met een lopende of komende klus. Termijnen voor het buitenland die naderen. Een uitvraag waarvan de termijn bijna om is | E4.1, E4.3, E15 |
| Wacht op een ander | uitnodigingen zonder antwoord, handtekeningen die uitblijven. Met hoe lang al, en de knop Herinner | E4.1 |
| Deze week | de projecten die deze week beginnen, met hoeveel dossiers compleet zijn | E4 |

8. **Gratis dossiers:** heeft het bedrijf nog gratis dossiers, dan een regel met hoeveel er over zijn.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Een regel openen | naar de pagina van de handeling |
| Herinner | een herinnering per mail aan de ander. Hooguit een per dag, per klus of per verzoek om te tekenen. Een projectleider kan een vaste afspraak niet herinneren |
| Project aanmaken | naar E3 |

## 5. Standen

- **Leeg, nieuw bedrijf.** Drie stappen om te beginnen: maak een project, zet er een rol in, nodig iemand uit. En een tweede ingang: nodig eerst iemand uit voor je netwerk.
- **Leeg, alles bij.** In Wat op je wacht een regel dat er niets op hem wacht; de cijfers, de bezetting en de komende projecten staan er gewoon.
- **Projectleider.** Alleen wat bij zijn eigen projecten hoort. De groep Wacht op jou bevat geen vastleggen: daar staat dat het bij een planner ligt. Geen vaste afspraken en geen uitvragen. Heeft hij geen eigen project, dan staat er dat er niets op hem wacht, niet de drie stappen.
- **Medewerker.** Alleen Te tekenen, met een regel dat hier staat wat hij moet tekenen. Geen cijfers.
- **Na opzeggen.** De lijst blijft. De knop Project aanmaken is uitgeschakeld, met de uitleg.
- **Laden en mislukt** volgens de leeswijzer. Mislukt een groep, dan tonen de andere wel.

## 6. Gegevens

Afgeleid uit `bookings`, `dossiers`, `signature_requests`, `profile_certificates`, `profile_intakes`, `booking_country_items`, `terms_proposals`, `inquiries` en `inquiry_responses`, via `start_items` (migratie 0058). Een aanroep per groep, zodat een trage groep de pagina niet ophoudt. Loopt af: certificaten, intakes en buitenland binnen dertig dagen, een uitvraag binnen drie (ARCHITECTUUR 3.79).

De cijfers, de bezetting, de band en de komende projecten komen uit `start_figures` (migratie 0087), in dezelfde telling als Inplannen (J2 3). Recent leest `notification_feed`. Zo houdt een trage of mislukte telling de lijst niet op, en andersom.

## 8. Wat verder belangrijk is

- **De belangrijkste regel staat bovenaan.** Binnen een groep eerst wat het dichtst bij de startdatum van de klus ligt.
- **Nergens een uitkomst.** Het Startpunt zegt dat een dossier moet worden afgerond of vastgelegd, niet wat eruit kwam.
- **De lijst groeit met de modules.** Uren die wachten, keuringen die verlopen. Elke module voegt een groep toe, geen eigen startpagina.
- **Meldingen (G3) en het Startpunt zijn niet hetzelfde.** Een melding zegt dat er iets is gebeurd. Het Startpunt zegt wat er nog moet. Is het gedaan, dan verdwijnt de regel hier vanzelf.

## De stand (O.42, 31-12)

Bezetting toont Vast, Voorlopig (gestreept) en Nodig. Bij Komende projecten staat de stand naast de naam: Optie, Voorlopig of Vast (ARCHITECTUUR 3.179).

## Klaar wanneer

Een planner die inlogt, ziet zonder te zoeken wat er vandaag van hem gevraagd wordt, en een lege lijst betekent echt dat hij bij is.
