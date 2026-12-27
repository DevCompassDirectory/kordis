# H4 Instellingen, Modules en abonnement

| | |
|---|---|
| Route | `/instellingen/modules` |
| Voor wie | de eigenaar van een bedrijf, en de zzp'er |
| Fase | M0 voor de stand en Zelf mensen inhuren. Betalen aan het einde van de pilot, oktober 2027. Planning voegt de optie Crew leveren toe in stap P.2 |
| Flows | KE-11, KE-13, KE-21, PL-10 |

## 1. Functie

Laten zien wat de onderneming heeft en wat het kost, en de plek waar iets aan of uit gaat. Voor de zzp'er is dit de plek waar hij Zelf mensen inhuren aanzet.

## 3. Wat erop staat

**Voor een bedrijf:**

1. **Wat je hebt.** Mensen en dossiers, met de prijs, en per wanneer.
2. **Modules.** Alleen de modules die openbaar zijn. Bij de start is dat er geen, en staat dit blok er niet.
3. **Betalen.** De betaalwijze, de volgende afschrijving, het jaarplan. De knop Beheer bij de betaaldienst.
4. **Facturen.** Een lijst, elk te openen.
5. **Opzeggen.**

**Voor een zzp'er:**

1. **Je account is gratis**, en dat blijft zo. Met wat erin zit.
2. **Zelf mensen inhuren.** Wat het is, voor wie het is, en wat het kost: de eerste tien dossiers gratis, daarna € 49,50 per maand (sinds 24-12, met Planning in de kern). De knop Aanzetten.
3. Staat het aan: hoeveel gratis dossiers er nog over zijn, en daarna de blokken van een bedrijf.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Zelf mensen inhuren aanzetten | een bevestiging die zegt wat er verandert: Projecten, Dossiers en Netwerk komen in je menu, en je wordt opdrachtgever van wie je inhuurt. Akkoord met de verwerkersovereenkomst. `enable_hiring` |
| Een abonnement afsluiten | naar de betaalpagina van Stripe, en terug via C7 of C8 |
| Een module aan of uit | zodra er modules zijn. Met wat het kost en per wanneer |
| De betaalwijze wijzigen, facturen bekijken | bij de betaaldienst |
| Opzeggen | een bevestiging die zegt wat blijft: lezen en exporteren, gratis. En wat stopt: iets nieuws maken. Per einde van de betaalde periode |

## 5. Standen

- **Tijdens de pilot.** Geen betalen, geen facturen, geen opzeggen. Er staat dat de onderneming meedoet aan de pilot, tot wanneer, en wat het daarna kost. Met een regel dat wij voor het einde contact opnemen.
- **De gratis dossiers zijn bijna op.** Bij twee over staat het er duidelijk. Bij nul vraagt de pagina om het abonnement, en na de pilot is dat de betaalpagina.
- **Een betaling is mislukt.** Een regel bovenaan met de termijn om het te herstellen, en de knop naar de betaaldienst. Tot die termijn werkt alles.
- **Opgezegd, de periode loopt nog.** Tot wanneer alles werkt, en de knop Toch doorgaan.
- **Opgezegd, de periode is voorbij.** De stand: lezen en exporteren. De knop Opnieuw afsluiten.
- **Zelf mensen inhuren uitzetten.** Kan als er geen klussen lopen waar hij opdrachtgever is. Zijn projecten en dossiers blijven leesbaar.
- **Een module die grijs staat in het menu** leidt hierheen, zodra er modules zijn.
- **Niet de eigenaar.** De pagina is er niet (I2).

## 6. Gegevens

`modules` met `is_available` en `is_public`, `org_entitlements`, `subscriptions`, `organizations.can_host_projects` en `free_dossiers_used`, `has_entitlement`, `can_hire`, `enable_hiring` (DATABASE 3.4). Na de pilot schrijft `stripe-webhook` de rechten.

## 8. Wat verder belangrijk is

- **De pagina zet zelf geen recht aan.** Alleen het bericht van de betaaldienst doet dat, en tijdens de pilot de uitnodiging.
- **Opzeggen is zo makkelijk als afsluiten.** Een knop, een bevestiging, geen gesprek, geen aanbod om te blijven.
- **Na opzeggen blijft alles leesbaar en te exporteren.** Dat staat in de bevestiging en daarna bovenaan de pagina.
- **Geen plafond, geen korting**, behalve het jaarplan.
- **Kaartgegevens komen nooit in Kordis.** Betalen en de betaalwijze wijzigen gebeurt op de pagina van de betaaldienst.
- **Een zzp'er die Zelf mensen inhuren aanzet, gaat akkoord met de verwerkersovereenkomst.** Hij legt dan gegevens van anderen vast.
- **Een module uitzetten** laat staan wat ermee is gemaakt.
- **De opbouw (26-12).** Wat aan staat, staat onder Wat je hebt; wat uit staat, onder Wat je kunt aanzetten. Een bedrijf ziet bij Wat je hebt Mensen en dossiers met de pilot, en Crew leveren zodra dat aan staat, met Uitzetten rechts. Staat Crew leveren uit, dan staat het met Aanzetten in Wat je kunt aanzetten. Een zzp'er ziet eerst Je account is gratis; Zelf mensen inhuren en Crew leveren staan in de kaart die bij hun stand hoort, Zelf mensen inhuren eerst. Aanzetten opent een venster om te bevestigen, met de knoppen onderaan rechts onder een lijn: Annuleren, dan Aanzetten. De tab heet Modules; de pagina heet Modules en abonnement.

## 9. Open punten

1. **Wat gebeurt er op 1 oktober 2027 met een pilotbedrijf dat niets doet?** Bij 0.11 gebouwd: na de datum van het recht staat er Je kunt alles lezen en exporteren (ARCHITECTUUR 3.45). Voorstel: het recht loopt af, de onderneming komt in de stand lezen en exporteren, en wij hebben ruim daarvoor contact gehad. Geen stilzwijgende overgang naar betalen.
2. **Het jaarplan** vanaf oktober meteen aanbieden? Zie A8.

## 10. Met Planning (P.2, 24-12)

Planning hoort bij de kern (MASTERPLAN besluit 33), en crew leveren hoort daarbij. Op deze pagina komt de optie Crew leveren (PL-10).

- **Voor wie.** Een bedrijf, en een zzp'er die Zelf mensen inhuren aan heeft. Staat dat bij een zzp'er uit, dan zegt het blok dat Crew leveren daarna kan, met de knop voor Zelf mensen inhuren.
- **Het blok Crew leveren.** Onder Wat je hebt als het aan staat, onder Wat je kunt aanzetten als het uit staat, voor een zzp'er na Zelf mensen inhuren. Wat het is: je levert mensen aan bedrijven die bij je aanvragen, zowel wie bij je in dienst is als zzp'ers uit je netwerk. Ook als zzp'er die werk regelt voor een groep andere zzp'ers. Dat het bij de kern hoort en geen eigen prijs heeft. De knop Aanzetten.
- **Aanzetten.** Een bevestiging die zegt wat er verandert: in je menu komt de groep Crew leveren met Aanvragen (J11) en Mijn crew (J13); bedrijven die jou als leverancier toevoegen, kunnen crew bij je aanvragen; bij Netwerk, tab Afspraken met crew-leveranciers, zie je ook Mijn opdrachtgevers (J10). Er komt geen nieuw akkoord bij: de verwerkersovereenkomst is er al, voor een bedrijf vanaf registreren (C3) en voor een zzp'er vanaf Zelf mensen inhuren.
- **Uitzetten.** Kan als er geen aanvraag openstaat en er geen crewlid van je op een shift staat die nog moet komen. Nieuwe aanvragen komen dan niet meer binnen. Wat er was, blijft leesbaar: de groep blijft in het menu, met bovenaan een regel dat Crew leveren uit staat.
- **Zelf mensen inhuren uitzetten** kan pas als Crew leveren uit staat.
- **Een zzp'er die werk regelt voor een groep zzp'ers** (27-12, P.24, ARCHITECTUUR 3.134). Daar is niets nieuws voor: hij zet Zelf mensen inhuren en Crew leveren aan, en is dan crew-leverancier zoals een bedrijf. Een bedrijf vraagt bij hem crew aan in Uitvragen (J2 10), hij zet de zzp'ers uit zijn groep op de plekken (J12), en voor elk van hen maakt hij een dossier als schakel in de keten (KE-5). De tekst van het blok zegt het: `settings.modules.crew.body`.
- **Het is geen module.** Het staat niet in het blok Modules en niet in `modules`. Het is de vlag `organizations.can_supply_crew` (DATABASE 3.4). Aan en uit lopen via een functie, met een voorstel voor stap P.4: `set_crew_supply`, alleen voor de eigenaar.
- **Na opzeggen** blijft alles van Crew leveren leesbaar. Nieuwe aanvragen komen niet binnen (J11).
- **Tijdens de pilot.** Geen verschil.

## Klaar wanneer

Een zzp'er zet Zelf mensen inhuren aan met een knop en ziet daarna hoeveel gratis dossiers hij heeft, en een bedrijf weet op elk moment wat het heeft, wat het kost en hoe het stopt.
