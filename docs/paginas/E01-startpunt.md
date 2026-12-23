# E1 Startpunt

| | |
|---|---|
| Route | `/start` |
| Voor wie | eigenaar, planner, projectleider en medewerker van een bedrijf. Een zzp'er die zelf inhuurt start op zijn paspoort (F1), sinds 2.17 |
| Fase | M2. Nieuw |
| Flows | KE-1, KE-7, KE-8, KE-16, KE-18 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

Zeggen wat vandaag aandacht vraagt. Het Startpunt is een actielijst en geen dashboard: geen grafieken, geen totalen, geen cijfers om naar te kijken. Wie hier niets ziet staan, is bij.

## 2. Hoe je hier komt en waar je heen gaat

Na het inloggen, en uit het menu. Elke regel brengt hem naar de plek waar hij de handeling doet.

## 3. Wat erop staat

1. **Kop.** Een begroeting met de naam van het bedrijf, en de knop Project aanmaken.
2. **De lijst**, in groepen. Een groep zonder regels staat er niet.

| Groep | Wat erin staat | Waar de regel heen gaat |
|---|---|---|
| Wacht op jou | dossiers om af te ronden, dossiers om vast te leggen, voorstellen voor andere afspraken, antwoorden op een uitvraag om toe te wijzen | E9, E8, E6 of E12, E15 |
| Te tekenen | documenten die op zijn handtekening wachten | G2 |
| Loopt af | certificaten en intakes die binnen dertig dagen verlopen bij mensen met een lopende of komende klus. Termijnen voor het buitenland die naderen. Een uitvraag waarvan de termijn bijna om is | E4.1, E4.3, E15 |
| Wacht op een ander | uitnodigingen zonder antwoord, handtekeningen die uitblijven. Met hoe lang al, en de knop Herinner | E4.1 |
| Deze week | de projecten die deze week beginnen, met hoeveel dossiers compleet zijn | E4 |

3. **Gratis dossiers:** heeft het bedrijf nog gratis dossiers, dan een regel met hoeveel er over zijn.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Een regel openen | naar de pagina van de handeling |
| Herinner | een herinnering per mail aan de ander. Hooguit een per dag, per klus of per verzoek om te tekenen. Een projectleider kan een vaste afspraak niet herinneren |
| Project aanmaken | naar E3 |

## 5. Standen

- **Leeg, nieuw bedrijf.** Drie stappen om te beginnen: maak een project, zet er een rol in, nodig iemand uit. En een tweede ingang: nodig eerst iemand uit voor je netwerk.
- **Leeg, alles bij.** Een regel dat er niets op hem wacht, met de projecten van deze week eronder.
- **Projectleider.** Alleen wat bij zijn eigen projecten hoort. De groep Wacht op jou bevat geen vastleggen: daar staat dat het bij een planner ligt. Geen vaste afspraken en geen uitvragen. Heeft hij geen eigen project, dan staat er dat er niets op hem wacht, niet de drie stappen.
- **Medewerker.** Alleen Te tekenen, met een regel dat hier staat wat hij moet tekenen.
- **Na opzeggen.** De lijst blijft. De knop Project aanmaken is uitgeschakeld, met de uitleg.
- **Laden en mislukt** volgens de leeswijzer. Mislukt een groep, dan tonen de andere wel.

## 6. Gegevens

Afgeleid uit `bookings`, `dossiers`, `signature_requests`, `profile_certificates`, `profile_intakes`, `booking_country_items`, `terms_proposals`, `inquiries` en `inquiry_responses`, via `start_items` (migratie 0058). Een aanroep per groep, zodat een trage groep de pagina niet ophoudt. Loopt af: certificaten, intakes en buitenland binnen dertig dagen, een uitvraag binnen drie (ARCHITECTUUR 3.79).

## 8. Wat verder belangrijk is

- **De belangrijkste regel staat bovenaan.** Binnen een groep eerst wat het dichtst bij de startdatum van de klus ligt.
- **Nergens een uitkomst.** Het Startpunt zegt dat een dossier moet worden afgerond of vastgelegd, niet wat eruit kwam.
- **De lijst groeit met de modules.** Uren die wachten, keuringen die verlopen. Elke module voegt een groep toe, geen eigen startpagina.
- **Meldingen (G3) en het Startpunt zijn niet hetzelfde.** Een melding zegt dat er iets is gebeurd. Het Startpunt zegt wat er nog moet. Is het gedaan, dan verdwijnt de regel hier vanzelf.

## Klaar wanneer

Een planner die inlogt, ziet zonder te zoeken wat er vandaag van hem gevraagd wordt, en een lege lijst betekent echt dat hij bij is.
