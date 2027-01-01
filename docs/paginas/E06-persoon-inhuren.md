# E6 Persoon inhuren

De pagina Persoon inhuren is vervallen sinds 01-01-2027 (O.53a): een bedrijf vraagt mensen via Uitvragen. De route `/projecten/:id/inhuren` blijft en stuurt door naar Uitvragen (`/projecten/:id/uitvragen`) van hetzelfde project. Het formulier blijft als paneel in Inplannen, onder een klus en bij een crewaanvraag.

| | |
|---|---|
| Route | `/projecten/:id/inhuren` |
| Voor wie | eigenaar, planner en de projectleider van dit project. Ook een hoofdopdrachtnemer die mensen meeneemt |
| Fase | M2. Nieuw. Planning opent deze pagina vanuit Inhuur met de shifts in stap P.2 |
| Flows | KE-3, KE-3b, KE-4, KE-5, KE-15, KE-24 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

Een persoon op een project zetten: wie, in welke rol, wanneer en onder welke afspraken. Het is een handeling, ook als er vier dingen onder zitten. Wie iemand inhuurt die hij kent en waar een vaste afspraak mee is, moet in een halve minuut klaar zijn.

## 2. Hoe je hier komt en waar je heen gaat

Van Inplannen (J2): als paneel met de gekozen shifts, of zonder shifts als pagina. Vanuit het netwerk (E12), of om verder te gaan met een concept. Na het versturen terug naar Inplannen (ARCHITECTUUR 3.101).

Wie vanuit het netwerk komt en geen project kiest, vult de periode en de plaats in. Kordis maakt dan vanzelf een project met een standaardnaam (DATABASE 5.1). Voor de planner is het een handeling.

## 3. Wat erop staat

Een pagina met vier blokken onder elkaar en een samenvatting die meeloopt. Geen stappen met Volgende: alles is zichtbaar, en wat al bekend is, staat ingevuld.

Onder Inplannen blijft de stap Inplannen van het project gekozen. Boven de blokken staat de titel Persoon inhuren, met rechts op dezelfde regel Naar Inplannen. Heeft de pagina de ruimte, dan staat de samenvatting met de knoppen rechts naast de blokken en blijft hij in beeld terwijl je invult. In een paneel en op een telefoon staat hij onder de blokken. Is het een pagina, dan staan Uitnodiging versturen en Als concept bewaren op een telefoon in de balk onderaan, zodat ze altijd te bereiken zijn. De samenvatting heeft ze daar dan niet nog eens. Vanaf de breedte van een tablet staan ze alleen in de samenvatting, nooit ook nog rechtsboven in de kop. In het paneel boven Inplannen blijven de knoppen in de samenvatting. Zolang er niemand is gekozen, staat er deze persoon in plaats van een naam, en in De afspraken staat dan Wie je uitnodigt.

**1. Wie**

- Een zoekveld over het eigen netwerk, of een e-mailadres van iemand die er nog niet in staat.
- Onder het veld de mensen uit het netwerk als rijen, met de avatar, de naam, de onderneming en het e-mailadres, en rechts Kiezen.
- Na het kiezen: de persoon met zijn avatar, en rechts in de kop Iemand anders kiezen. Deelt hij zijn paspoort, dan ook of zijn intake geldig is. Welke vaste afspraak geldt, staat in De afspraken en in de samenvatting, niet hier nog eens.

**2. De rol**

- Een of meer rollen van dit project, elk met zijn periode. Of een nieuwe rol: een naam is genoeg, de rest kan daarna. Rol toevoegen staat op de regel van het veld.
- De dagen, als die afwijken van de rol.
- De vereiste certificaten van de gekozen rollen samen. Deelt de persoon zijn paspoort, dan staat erbij wat hij heeft en wat ontbreekt of verloopt.
- Het werkland, als dat niet Nederland is, met wat er dan geregeld moet worden.

**3. De afspraken**

- Is er een vaste afspraak met deze persoon voor de gekozen rollen: die staat ingevuld, met zijn naam. Zijn er meer, dan kiest de planner welke. Een afspraak die voor andere rollen geldt, staat er niet (28-12, ARCHITECTUUR 3.143).
- Is er geen: het formulier voor de afspraken. De prijs per uur of per dag zonder btw, bij een dagprijs de uren, toeslagen, reisuren, reiskosten, verblijf en maaltijden. De velden zijn leeg. Het blok heeft een intro: dat je invult wat jullie hebben afgesproken, en dat hij het bevestigt of iets anders voorstelt.
- Afwijken van de vaste afspraak voor deze klus kan, met een toelichting.
- De feiten bij de prijs, als die gelden: de melding over de wettelijke grens.

**4. Uitnodiging**

- Een bericht aan de persoon, dat leeg mag blijven.
- Tot wanneer hij kan reageren.

**De samenvatting** is een eigen kaart: wie, de rol, de dagen, de afspraken en tot wanneer hij kan reageren. Daaronder wat je moet weten voor het versturen, de knoppen Uitnodiging versturen en Als concept bewaren (of, bij de snelle route, Afronden en versturen), en de regel dat de klus na het versturen vastligt. Naast de blokken staan de knoppen onder elkaar, even breed; onder de blokken naast elkaar. Op een telefoon staan ze in de balk onderaan de pagina, naast elkaar, en in een paneel onder elkaar over de volle breedte.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Als concept bewaren | de klus staat op Concept en is later af te maken |
| Uitnodiging versturen | `send-booking-invite`: controleert rollen, werkland en afspraken, legt de afspraken vast als voorstel, verstuurt de mail met de link naar D2, bepaalt de items voor het buitenland |
| De snelle route | als die kan: de planner rondt eerst af (E9), ziet de uitkomst en legt vast (E8). Daarna gaat de uitnodiging de deur uit met de bevestiging erbij. De zzp'er accepteert en tekent in een bezoek |
| Reageren op een voorstel | stelt de zzp'er andere afspraken voor, dan opent deze pagina met zijn voorstel naast het oorspronkelijke: akkoord, afwijzen, of een tegenvoorstel |

## 5. Standen

- **De snelle route kan.** Een regel in blok 4 zegt dat, met de knop. Kan hij niet, dan staat er op verzoek waarom: geen getekende afspraak, het paspoort wordt niet gedeeld, de intake is verlopen of ouder dan een jaar, een vereist certificaat ontbreekt of is verlopen, of de laatste klus bij dit bedrijf is te lang geleden.
- **Iemand zonder account.** Uitnodigen op e-mailadres. Blok 2 toont de vereiste certificaten zonder stand. Die volgt nadat hij accepteert.
- **Een vereist certificaat ontbreekt.** Versturen kan. De pagina zegt het, en de zzp'er ziet het ook.
- **Een certificaat waarvoor de wet iets zegt over inhuren** (beveiliging, verkeersregelaar): een neutrale melding bij de rol, met de bron.
- **Een hoofdopdrachtnemer neemt iemand mee.** De pagina opent vanuit zijn klus (F4). Er komen twee vragen bij uit DOSSIER hoofdstuk 7: wie contracteert wie, en werkt deze persoon onder leiding en toezicht van het bedrijf erboven. Wijst het antwoord op het ter beschikking stellen van arbeid, dan toont de pagina de melding en de alternatieven. Kordis blokkeert niet.
- **De persoon staat al op dit project in dezelfde periode.** De pagina wijst erop. Een tweede rol erbij is een klus met meer rollen, geen tweede klus.
- **Geen recht om in te huren**, of de gratis dossiers zijn op: de pagina zegt dat voor hij iets invult, met de weg naar H4.
- **De relatie met deze persoon is beeindigd.** Uitnodigen maakt een nieuwe kennismaking. De pagina zegt dat erbij.
- **Mislukt.** De klus blijft op Concept, alles blijft staan.

## 6. Gegevens

`bookings`, `booking_roles`, `project_roles`, `connections`, `standing_agreements` met `standing_agreement_names` en `apply_standing_agreement`, `terms_sets`, `booking_terms_facts`, `fast_route_blockers`, `booking_missing_required` (DATABASE 5.2, 5.8, 5.9, 6.1). Versturen via `send-booking-invite`. Voorstellen via `propose-terms` en `respond-to-terms`. In een keten `create-sub-booking`.

## 8. Wat verder belangrijk is

- **Zoeken kan alleen in het eigen netwerk.** Er is geen zoekfunctie over alle gebruikers van Kordis. Wie er niet in staat, nodigt hij uit op e-mailadres.
- **Kordis stelt geen prijs voor.** Geen starttarief ernaast, geen gemiddelde, geen laatste prijs van een ander. Bij een persoon zonder vaste afspraak zijn de velden leeg. Dit vervangt wat in KORDIS-PAGES stond over een starttarief.
- **Wat de planner invult, is wat er is besproken.** De afspraak is meestal al gemaakt, aan de telefoon. De pagina zegt dat, zodat het formulier niet als een aanbod van het bedrijf leest. De zzp'er bevestigt of stelt iets anders voor.
- **Na het versturen ligt de klus vast.** Wat anders moet: annuleren en opnieuw uitnodigen. De knop zegt dat erbij.
- **De melding bij de prijs is voor beide kanten zichtbaar** en is een feit, geen blokkade.
- **Het formulier voor de afspraken is hetzelfde** als bij Mijn voorwaarden (F6) en bij de vaste afspraak (E12).
- **Meer mensen tegelijk uitnodigen** voor dezelfde rol, elk met zijn eigen vaste afspraak, is waar de uitvraag voor is (E14). Deze pagina is voor een persoon.

**In een keten met shifts (P.23).** Heeft de klus van A shifts, dan staat onder Wie het blok Op welke shifts komt {naam}?: de eigen toekomstige shifts van A op dit project, allemaal aan. {naam} komt in de rol van A op die shift. Minstens een shift is nodig. De rol op de klus is een rol van de onderneming van A.

## 9. Open punten

1. **Hoe lang is te lang geleden voor de snelle route?** Voorstel: zes maanden, als instelling in de database. Dit is open keuze 7 uit FLOWS.
2. **De reactietermijn.** Voorstel: standaard vijf dagen, net als bij de uitvraag, en nooit later dan de dag voor de klus begint.
3. **De melding over de wettelijke grens** wacht op het officiele bedrag.

## 10. Met Planning (P.2, 24-12)

- **Vanuit Inplannen** (J2) opent deze pagina als paneel naast de planning, met de gekozen shifts en de rol al ingevuld. Op een telefoon is het een eigen pagina. Het adres blijft `/projecten/:id/inhuren`.
- **Blok 2, De rol**, toont in plaats van de dagen de shifts: per dag de shift met begin en eind. De planner kan er shifts bij zetten of af halen. Heeft iemand meer rollen, dan kiest hij per shift welke (PL-1).
- **Per persoon** staat bij de shifts of hij kan: kan, bezet of onbekend, en een botsing met een ander project. Waarom hij bezet is, staat er niet. Is dat andere project van het eigen bedrijf, dan staat het erbij, zoals in Inplannen (J2 8).
- **Na het versturen** terug naar Inplannen, met de plekken op Uitgenodigd.
- **De afspraken** blijven per klus. Een shift heeft geen eigen prijs.
- **Zonder shifts**, vanuit het menu van het project of het netwerk, werkt de pagina zoals nu, met de dagen.
- **Vanuit een crewaanvraag** (J12) opent deze pagina als paneel voor de leverancier, als hij een zzp'er kiest. In de stand van een keten (ARCHITECTUUR 3.77): de gekozen shifts, de rol van de leverancier met de vereiste certificaten van het bedrijf, en zijn vaste afspraak met de zzp'er als die er is. Versturen gaat via `create-sub-booking`, onder de aanvraag. Op een telefoon is het een eigen pagina op `/aanvragen/:id/inhuren`. Daarna terug naar de aanvraag.

## Klaar wanneer

Een planner huurt iemand uit zijn netwerk met een vaste afspraak in met drie keuzes en een knop, en iemand die hij nog niet kent met een e-mailadres en de afspraken die ze aan de telefoon maakten.
