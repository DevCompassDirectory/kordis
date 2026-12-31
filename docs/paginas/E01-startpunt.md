# E1 Startpunt

| | |
|---|---|
| Route | `/start` |
| Voor wie | eigenaar, planner, projectleider en medewerker van een bedrijf. Een zzp'er die zelf inhuurt start op zijn paspoort (F1), sinds 2.17 |
| Fase | M2. Nieuw |
| Flows | KE-1, KE-7, KE-8, KE-16, KE-18 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

Zeggen wat vandaag aandacht vraagt, en in een blik hoe de komende weken ervoor staan. Zoals `docs/ontwerp/proef/bedrijf/startpunt.html` (O.43, ARCHITECTUUR 3.188). Een cijfer telt, het oordeelt niet: paars en de accenten, nooit groen of oranje. Wie in Wat op je wacht niets ziet staan, is bij.

## 2. Hoe je hier komt en waar je heen gaat

Na het inloggen, en uit het menu. Elke regel brengt hem naar de plek waar hij de handeling doet.

## 3. Wat erop staat

1. **Kop.** De dag erboven, de begroeting met de voornaam (zonder voornaam de naam van het bedrijf), en de knop Project aanmaken. In de bovenbalk en de tab heet de pagina Startpunt.
2. **De band**: het project met open plekken waarvan de eerste shift het dichtst bij is, met die dag en hoeveel namen er klaarstaan. Naar Inplannen, of naar Uitvragen als er geen namen zijn. Geen band als er niets open is in de komende 30 dagen.
3. **Wat op je wacht**, over de volle breedte: de groepen hieronder in een kaart. Elke regel een zin, een regel eronder, het label van zijn groep en een knop die het opent. Een keuze toont een groep. De eerste acht staan open, Alles bekijken toont de rest. Onderaan hoeveel taken.
4. **Vier cijfers**, elk een weg naar de lijst erachter: Lopende projecten (hoeveel nog een optie zijn), Open plekken (komende 30 dagen, op hoeveel projecten), Dossiers nog niet rond (hoeveel bij jou liggen, en de eerste shift) en Te ondertekenen.
5. **Bezetting**: per week Vast, Voorlopig en Nodig, zes weken of drie maanden vanaf deze week. Details bij een week als je hem aanwijst. Daaronder Plekken, Vast, Voorlopig en Open.
6. **Komende projecten**: de vijf eerstvolgende, met hun dagen, de plaats, de stand (Optie, Voorlopig, Vast) en een balk. De keuze Plekken gevuld of Dossiers rond bepaalt wat de balk toont. Een klik opent Opzet, Alle projecten gaat naar E2.
7. **Recent**: de laatste vijf meldingen (G3), met Alle meldingen.

Op een laptop staan Bezetting en Komende projecten naast elkaar. Op een smal scherm staat alles onder elkaar.

De groepen van Wat op je wacht:

| Groep | Wat erin staat | Knop en waarheen |
|---|---|---|
| Planning | namen om uit te kiezen; een planning die compleet is en bevestigd kan worden; iemand die andere voorwaarden wil; een voorstel op een losse klus | Kiezen en Bevestigen naar Inplannen, Antwoorden naar die persoon in Uitvragen of naar het voorstel |
| Dossier | dossiers om af te ronden, en om vast te leggen | Afronden (E9), Vastleggen (E8) |
| Tekenen | documenten die op zijn handtekening wachten, en een vaste afspraak die de ander aanpaste | Tekenen (G2), Antwoorden (E12) |
| Loopt af | een ja die binnen drie dagen afloopt; certificaten, intakes en termijnen voor het buitenland binnen dertig dagen | Inplannen, Bekijken (E4.1) |
| Wacht op ander | een dossier dat op documenten wacht, een handtekening die uitblijft, en wie gevraagd is en nog niet antwoordde | Bekijken (E4.1), Naar Uitvragen |

8. **Gratis dossiers:** heeft het bedrijf nog gratis dossiers, dan een regel met hoeveel er over zijn.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Een regel openen | naar de pagina van de handeling |
| De knop van een regel | opent de plek waar je het doet. Is het gedaan, dan verdwijnt de regel |
| Project aanmaken | naar E3 |

## 5. Standen

- **Leeg, nieuw bedrijf.** Drie stappen om te beginnen: maak een project, zet de dagen, shifts en rollen erin, nodig je netwerk uit. En een tweede ingang: nodig eerst iemand uit voor je netwerk.
- **Leeg, alles bij.** In Wat op je wacht een regel dat er niets op hem wacht; de cijfers, de bezetting en de komende projecten staan er gewoon.
- **Projectleider.** Alleen wat bij zijn eigen projecten hoort. Geen kiezen, geen antwoord op andere voorwaarden, geen vastleggen en geen vaste afspraken. Heeft hij geen eigen project, dan staat er dat er niets op hem wacht, niet de drie stappen.
- **Medewerker.** Alleen Te tekenen, met een regel dat hier staat wat hij moet tekenen. Geen cijfers.
- **Na opzeggen.** De lijst blijft. De knop Project aanmaken is uitgeschakeld, met de uitleg.
- **Laden en mislukt** volgens de leeswijzer. Mislukt een groep, dan tonen de andere wel.

## 6. Gegevens

Afgeleid uit `bookings`, `dossiers`, `signature_requests`, `profile_certificates`, `profile_intakes`, `booking_country_items`, `terms_proposals`, `inquiries` en `inquiry_responses`, via `start_tasks` (migratie 0126). Een aanroep per groep, zodat een trage groep de pagina niet ophoudt. Loopt af: certificaten, intakes en buitenland binnen dertig dagen, een ja binnen drie (ARCHITECTUUR 3.188).

De cijfers, de bezetting, de band en de komende projecten komen uit `start_overview` (migratie 0126), in dezelfde telling als Inplannen (J2 3). Recent leest `notification_feed`. Zo houdt een trage of mislukte telling de lijst niet op, en andersom.

## 8. Wat verder belangrijk is

- **De belangrijkste regel staat bovenaan.** Binnen een groep eerst wat het dichtst bij de startdatum van de klus ligt.
- **Nergens een uitkomst.** Het Startpunt zegt dat een dossier moet worden afgerond of vastgelegd, niet wat eruit kwam.
- **De lijst groeit met de modules.** Uren die wachten, keuringen die verlopen. Elke module voegt een groep toe, geen eigen startpagina.
- **Meldingen (G3) en het Startpunt zijn niet hetzelfde.** Een melding zegt dat er iets is gebeurd. Het Startpunt zegt wat er nog moet. Is het gedaan, dan verdwijnt de regel hier vanzelf.

## Klaar wanneer

Een planner die inlogt, ziet zonder te zoeken wat er vandaag van hem gevraagd wordt, en een lege lijst betekent echt dat hij bij is.
