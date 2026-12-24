# E4.1 Projectdetail, tab Mensen

| | |
|---|---|
| Route | `/projecten/:id/mensen` |
| Voor wie | eigenaar, planner en de projectleider van dit project |
| Fase | M2. Nieuw. Planning voegt de shifts per persoon toe in stap P.2 |
| Flows | KE-3, KE-15, KE-16, KE-20 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

De pagina waar de planner het meeste tijd doorbrengt, en waar de belofte van Kordis waar moet worden: per persoon een status en een knop.

## 3. Wat erop staat

1. **Een regel met filters:** per rol, en Alleen wat op mij wacht.
2. **De lijst, gegroepeerd per rol.** Bij elke rol de naam en hoeveel mensen er op staan. Per persoon:

| Onderdeel | Opmerking |
|---|---|
| Naam en onderneming | |
| De dagen | als die afwijken van de rol |
| Certificaten | een teken als er een vereist certificaat ontbreekt of verloopt, met welke bij aanwijzen |
| De stand | in woorden, zie hieronder |
| De knop | de ene handeling die aan de beurt is |
| Een menu | Klus bekijken, Bericht sturen, Annuleren |

3. **Iemand met meer rollen** staat een keer, onder zijn eerste rol, met de andere rollen erbij genoemd.
4. **Onderaan, ingeklapt:** Afgewezen en geannuleerd.

De standen en hun knop:

| Stand | Wanneer | Knop |
|---|---|---|
| Concept | de klus is gemaakt en nog niet verstuurd | Verder |
| Uitgenodigd | verstuurd, nog geen antwoord. Met sinds wanneer | Herinner |
| Voorstel | de zzp'er stelt andere afspraken voor | Bekijk voorstel |
| Wacht op naam | geaccepteerd, maar een certificaat of de intake ontbreekt | Herinner |
| Jij: afronden | alles is er, de planner bevestigt de antwoorden | Afronden |
| Jij: vastleggen | afgerond, de uitkomst is er | Bekijk en leg vast |
| Wacht op handtekening | vastgelegd, de zzp'er moet tekenen | Herinner |
| Compleet | vastgelegd en door beide getekend | Dossier |

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| De knop bij een persoon | naar de pagina van die stap: E6, E9, E8 |
| Herinner | een herinnering per mail. Hooguit een per dag |
| Bericht sturen | een bericht bij deze klus |
| Annuleren | een bevestiging met een verplichte reden. `cancel-booking`: open verzoeken en een vastgelegd dossier worden ingetrokken, de zzp'er krijgt een melding |
| Meer mensen afronden | zie open punt 1 |

## 5. Standen

- **Leeg, wel rollen.** Nog niemand ingehuurd, met de knop.
- **Leeg, geen rollen.** Een verwijzing naar de tab Rollen.
- **Een rol met minder mensen dan nodig.** Bij de rol staat hoeveel er nog open staan, met de knop Persoon inhuren voor die rol.
- **Projectleider.** De stand Jij: vastleggen heet voor hem Wacht op planner, zonder knop.
- **De zzp'er heeft zich teruggetrokken.** Hij staat onder Afgewezen en geannuleerd, met zijn bericht.
- **Laden en mislukt** volgens de leeswijzer.

## 6. Gegevens

`bookings` van dit project met `booking_roles`, `project_roles`, de kaart van de persoon, de stand van het dossier en van de verzoeken, en het aantal ontbrekende certificaten. De stand wordt op een plek afgeleid, zodat Startpunt, deze tab en de klus van de zzp'er hetzelfde zeggen.

## 8. Wat verder belangrijk is

- **Geen uitkomst in deze lijst.** Zelfstandig, Aandachtspunten en Twijfel staan alleen in het dossier. Hier staat of het compleet is.
- **Welk certificaat ontbreekt, ziet hij alleen** bij iemand die de klus heeft geaccepteerd of zijn paspoort met het bedrijf deelt.
- **Een verstuurde klus wijzigt nooit.** Andere dagen, een andere rol of een andere prijs: annuleren en opnieuw uitnodigen. De pagina helpt daarbij: Annuleren biedt aan om een nieuwe uitnodiging te beginnen met dezelfde gegevens.
- **De lijst ververst zichzelf** als een zzp'er accepteert of tekent terwijl de planner kijkt. Er komt alleen een signaal dat er iets is veranderd, de inhoud haalt de pagina opnieuw op.
- **Prijzen staan niet in de lijst.** Ze staan bij de klus.

## 9. Open punten

1. **Meer mensen tegelijk afronden.** Twaalf riggers met dezelfde rol en dezelfde antwoorden: mag de planner ze in een handeling bevestigen? Het scheelt werk, maar het is precies het doorklikken waar de jurist naar gaat kijken. Ons voorstel: niet in de kern. Wel na elk afgerond dossier meteen de knop Volgende.

## 10. Met Planning (P.2, 24-12)

- **Mensen blijft de stand per persoon en zijn dossier.** Het inplannen gebeurt in Team (J2). Mensen toont wie er op het project staat, met de standen en de knop per persoon zoals nu.
- **De dagen** in de lijst worden de shifts van iemand op dit project, kort: 3 shifts, 12 tot en met 14 juni. Openen toont ze.
- **Eigen medewerkers** staan hier niet: zij hebben geen klus en geen dossier. Ze staan in Team.
- **Crew van een leverancier** staat hier onder de leverancier, met per naam alleen of een vereist certificaat ontbreekt (PL-2). Het is geen keten zoals in E4.5: het bedrijf ziet geen prijs en geen dossier van de crew (J12, open punt 1).
- **Annuleren** van een klus haalt de persoon van al zijn shifts. Een enkele shift leegmaken gebeurt in Team.

## Klaar wanneer

Een planner met veertien mensen op een project ziet in een blik wie op wie wacht en werkt zijn eigen deel af zonder een persoon te hoeven openen om te zien wat er moet.
