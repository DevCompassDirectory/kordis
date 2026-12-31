# E4.3 Projectdetail, Dossiers: Buitenland

Sinds 25-12 (ARCHITECTUUR 3.101) is dit een onderdeel van stap 3 van het project, Dossiers (E4.1), met de kop Buitenland. Tot dan was het een eigen tab. Sinds 27-12 is hij stap 4 (P.24, ARCHITECTUUR 3.134); tot 31-12 heette hij Rond maken (O.46).

| | |
|---|---|
| Route | `/projecten/:id/buitenland` opent Dossiers bij dit onderdeel (E4 6) |
| Voor wie | eigenaar, planner en de projectleider van dit project |
| Fase | M2. Nieuw |
| Flows | KE-4 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

Bij een klus in het buitenland laten zien wat er geregeld moet zijn, door wie en voor wanneer, en per persoon hoe het ervoor staat. De planner ziet hier in een blik of iemand met een ontbrekende melding de grens over dreigt te gaan.

## 3. Wat erop staat

1. **Kop.** Het werkland of de werklanden, en de datum waarop de regels voor het laatst zijn gecontroleerd.
2. **Wat er voor dit land geldt.** Per regel: wat het is, wie het regelt (de zzp'er, het bedrijf, of de klant ter plaatse), voor wanneer, en de bron. Bij een regel die wij niet zeker weten staat Zelf nagaan, met waar.
3. **Controlevragen**, als een regel afhangt van een feit dat Kordis niet weet. De planner beantwoordt ze een keer per persoon of per project.
4. **Per persoon.** Een rij per persoon met per item de stand: niet nodig, in te dienen, ingediend, te laat, zelf nagaan. Met de termijn, en de knop Herinner.
5. **Wat het bedrijf zelf moet doen**, als aparte lijst met een vinkje per item.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Een controlevraag beantwoorden | de items voor die persoon worden opnieuw bepaald |
| Een eigen item afvinken | met de datum, en als hij wil een bestand |
| Het bewijs van een zzp'er bekijken | het bestand dat de zzp'er uploadde |
| Herinner | een herinnering aan de zzp'er |

## 5. Standen

- **Het onderdeel is er alleen** als een rol op het project een ander werkland heeft dan Nederland.
- **Een land dat Kordis niet kent.** Het onderdeel zegt dat Kordis voor dit land geen regels heeft, en toont de algemene punten: de A1, en zelf nagaan wat het land vraagt.
- **Een termijn is verstreken.** Het item staat op te laat. De pagina zegt wat de termijn was, niet wat de gevolgen zijn.
- **Iemand heeft nog niet geaccepteerd.** Zijn items staan er als wat er straks geldt.
- **De regels zijn gewijzigd sinds de klus is gemaakt.** Een regel bovenaan, met wat er is veranderd.

## 6. Gegevens

`country_rules` met `certainty` en `applies_when`, `country_questions`, `booking_country_answers`, `foreign_items` (DATABASE hoofdstuk 8). `build-country-items` bepaalt de items.

## 8. Wat verder belangrijk is

- **Eerlijk over wat wij weten.** Elke regel heeft een bron en een zekerheid. Zelf nagaan is een gewone stand en geen fout.
- **Kordis dient niets in.** De A1 en de meldingen bij een buitenlands portaal doet de zzp'er of het bedrijf zelf, buiten Kordis. Kordis houdt bij of het is gebeurd.
- **Geen stand in kleur per persoon die op een oordeel lijkt.** Te laat is een feit over een datum.
- **De landenregels worden opnieuw gecontroleerd voor M2**, eind januari (DOSSIER 9.9).
- **Zes landen bij de start:** Belgie, Duitsland, Frankrijk, Oostenrijk, Zwitserland en het Verenigd Koninkrijk.

## Klaar wanneer

Een planner met acht mensen op een klus in Duitsland ziet twee weken vooraf wie zijn A1 nog niet heeft, en bij elke regel staat waar hij vandaan komt.
