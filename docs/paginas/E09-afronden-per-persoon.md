# E9 Afronden per persoon

| | |
|---|---|
| Route | `/dossiers/:id/afronden` |
| Voor wie | eigenaar, planner en de projectleider van het project |
| Fase | M2. Nieuw |
| Flows | KE-3, KE-3b |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

De planner maakt van de antwoorden van de rol het dossier van deze ene persoon. Hij bevestigt wat ook voor deze persoon geldt, wijkt af waar het anders is, en beantwoordt de twee vragen over ondernemerschap. Het moet vlot kunnen, en het mag geen doorklikken worden.

## 2. Hoe je hier komt en waar je heen gaat

Van de knop Afronden bij een persoon (E4.1), van het Startpunt, of vanuit het inhuren bij de snelle route (E6). Daarna naar het dossier met de uitkomst (E8). Moet een rol eerst nagelopen worden, dan gaat Afronden naar de pagina van die rol, en Opslaan of Annuleren daar brengt je terug naar Afronden van deze persoon, niet naar Opzet (01-01, ARCHITECTUUR 3.200).

## 3. Wat erop staat

1. **Kop.** Afronden · naam. Eronder de rol of rollen, het project en de dagen van zijn klus. Dan de regel: je bevestigt voor deze persoon, onder jouw naam, elk antwoord is meteen bewaard, met een ? over wat bevestigen betekent.
2. **Stap 1: de antwoorden van de rol, om te lezen** (P.11a, ARCHITECTUUR 3.105). Bovenaan een regel: lees de antwoorden van de rol, klopt iets niet voor deze persoon, kies dan Wijzigen. Daaronder de vragen 1 tot en met 11 als regels (`RoleAnswerRow`): de vraag, het antwoord van de rol met zijn toelichting, en van welke rol, van wie en van wanneer.
   - **Wijzigen** opent de vraag zoals op E11, met het antwoord van de rol gekozen. Kiest hij een ander antwoord, dan is dat een afwijking met een verplichte toelichting. Kiest hij hetzelfde antwoord, dan is die vraag bevestigd.
   - **Vraag 7, 8 en 9** gaan over de afspraak met deze persoon en staan altijd open: naast het antwoord van de rol staan de feiten van zijn eigen afspraak, hoe de voorwaarden tot stand kwamen, per wat de prijs is en de prijs.
   - **Onderaan de knop Ik heb alles gelezen** (korter sinds 26-12: de lange knop brak op een telefoon). Eronder de zin dat de antwoorden van de rol daarmee ook voor deze persoon gelden, hoeveel het er zijn, en dat hij ze onder zijn naam bevestigt. De knop bevestigt alle antwoorden die nog gelijk zijn aan de rol, ook 7, 8 en 9 met de feiten die op het scherm stonden. Afwijkingen en gekozen vragen laat hij staan.
   - **Daarna klapt stap 1 in:** Stap 1 bevestigd door naam op datum, met Bekijken of wijzigen. Elk gezichtspunt heeft altijd Wijzigen, ook na bevestigen.
   - **Ook voor de andere aantal van rol**, als er van dezelfde rol nog mensen open staan. Dat opent een paneel (`ConfirmOthersSheet`) met per persoon de naam, de feiten van zijn afspraak en een vinkje, aan. De mensen staan gegroepeerd: dezelfde afspraak als de persoon op het scherm, een andere afspraak, en wie niet mee kan met de reden. Bij een andere afspraak blijven vraag 7, 8 en 9 open voor die persoon; de rest gaat mee. Niet mee kunnen: wie meer rollen met een ander antwoord heeft, wie een rol met open vragen of een voorstel heeft, wie de klus nog niet accepteerde en wie al is vastgelegd. De knop Bevestig voor aantal mensen doet een aanroep voor allemaal.
3. **Bij meer rollen met verschillende antwoorden:** alleen de vragen waar de rollen verschillen staan bovenaan als volle vraag, met de antwoorden van elke rol naast elkaar. Hij kiest wat voor deze persoon op deze klus geldt, met een toelichting. De knop Ik heb alles gelezen dekt deze vragen niet.
4. **Stap 2: deze persoon als ondernemer.** Vraag 12 en 13 staan er meteen, ook voor stap 1 klaar is, elk als regel met de vraag, wat zijn intake zegt in een regel, en de drie keuzes. Een keuze bevestigt de vraag; daarna staat hij als regel met Bevestigd en Wijzigen, waar ook een toelichting kan (01-01, O.62).
5. **De feiten die Kordis erbij toont**, bij de vragen waar dat geldt:

| Vraag | Wat erbij staat |
|---|---|
| 7 | wie de voorwaarden inbracht, of de ander ze aanpaste, en of er voor deze klus iets anders is voorgesteld |
| 8 | of de prijs per uur of per dag is |
| 9 | de prijs, en de melding over de wettelijke grens als die geldt |
| 12 | de samenvatting van de intake |
| 13 | de samenvatting van de intake, en voor hoeveel projecten dit bedrijf deze persoon uitvroeg en hoe vaak hij nee zei |

6. **Onderaan:** de voortgang, en de knop Bevestigen en uitkomst zien.

**Hoe de pagina staat (26-12).** Stap 1 en Stap 2 hebben een kop van 15px, zoals de delen van Opzet. De regels van stap 1 staan samen in een kaart, rand tot rand; per regel links de vraag, het antwoord en de herkomst, rechts Bevestigd en Wijzigen. Wijzigen opent de vraag in de regel zelf, zonder tweede kaart. Is alles van stap 2 bevestigd, dan staan die vragen net zo in een kaart, een regel per vraag met Bevestigd en Wijzigen rechts, en geen kaart per vraag. Elke kaart is zo breed als de kolom (720), ook een open vraag, zodat de rechterranden gelijk liggen en een kaart niet groeit als hij is beantwoord. Tussen de kaarten 16px. Ingeklapt is stap 1 een kaart met de regel van wie bevestigde en Bekijken of wijzigen rechts. Een verandering aan de rol en een eerder afgerond dossier staan als melding onder de kop. De terug-link noemt het project. Onderaan een regel wat Bevestigen en uitkomst zien en Later verder betekenen, en daaronder de twee knoppen, Bevestigen en uitkomst zien eerst; op een telefoon in de balk onderaan. Zolang niet alles is bevestigd, staat de voortgang (2 van 13 vragen bevestigd) onder Bevestigen en uitkomst zien, ook in de balk, en niet nog eens in de regel erboven. Vastgelegd heeft de pagina de titel Afronden, de zin dat afronden niet meer kan, en rechtsboven Naar het dossier.

**Hoe de pagina staat (01-01, O.62, zoals de proef).** Elke stap is een kaart met een kop: Stap 1 · De antwoorden van de rol met erachter welke vragen (vraag 1 tot en met 11), Stap 2 · naam als ondernemer. Een regel van stap 1: klein Vraag N · gezichtspunt, de vraag in grijs, het antwoord vet, en de herkomst; rechts Bevestigd of Afgeweken en Wijzigen. De feiten van vraag 7, 8 en 9 staan over de hele breedte onder de regel, met een streep links: Uit zijn afspraak. Onderaan stap 1 Ik heb alles gelezen; is alles bevestigd, dan Alle N bevestigd en Inklappen. Onder de kaarten de zin wat Bevestigen en uitkomst zien doet en dat Later verder altijd kan. Nog niet gebouwd: de opmerkingen Anders bij naam uit de proef, want daar zijn nog geen gegevens voor.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Een antwoord bevestigen of wijzigen | `set_dossier_answer`. De database bepaalt zelf of het overgenomen, afgeweken of gekozen is. Hoe: `single` |
| Ik heb alles gelezen | `confirm_role_answers`: bevestigt in een keer de antwoorden die gelijk zijn aan de rol, met de feiten bij 7, 8 en 9. Hoe: `all_person` |
| Bevestig voor aantal mensen | `confirm_role_answers_for_role`: opent waar nodig hun dossier en bevestigt per persoon hetzelfde, 7, 8 en 9 alleen bij dezelfde afspraak. Hoe: `all_role`. Is er bij iemand iets veranderd sinds het paneel opende, dan slaat de database hem over en zegt de pagina het. Daarna staan bij ieder nog vraag 12 en 13 |
| Een toelichting schrijven | kan bij elk antwoord, en komt in het dossier |
| Bevestigen en uitkomst zien | `evaluate-dossier`: controleert dat elke vraag een antwoord heeft, zet zijn naam en het tijdstip, bepaalt de uitkomst. Daarna naar E8 |
| Later verder | alles is bewaard. De persoon staat op Jij: afronden |

## 5. Standen

- **De rol heeft nog open vragen.** Afronden kan niet. De pagina zegt welke rol en verwijst naar E11. Of, bij een persoon die los is ingehuurd: de elf vragen staan hier zelf, achter elkaar, en hij merkt de twee stappen niet.
- **Er is geen geldige intake.** Stap 1 kan. Stap 2 niet: de pagina zegt wat er ontbreekt en dat de zzp'er het moet aanleveren, met de knop Herinner.
- **De zzp'er heeft nog niet geaccepteerd** en deelt zijn paspoort niet: stap 2 kan nog niet. Zijn intake is dan nog niet zichtbaar.
- **Een afwijking zonder toelichting.** De database weigert. De melding staat bij de vraag.
- **Al afgerond, nog niet vastgelegd.** De pagina opent met alle antwoorden. Wijzigen kan, en vraagt daarna opnieuw de uitkomst.
- **Vastgelegd.** Deze pagina bestaat niet meer voor dit dossier. Hij stuurt door naar E8.
- **De antwoorden van de rol zijn gewijzigd nadat dit dossier begon.** Dit dossier houdt de antwoorden van toen. De pagina zegt dat de rol is aangepast en biedt aan om de nieuwe antwoorden over te nemen.
- **Weggegaan halverwege.** Niets kwijt: elk antwoord is meteen bewaard.
- **Stap 1 al bevestigd**, met de knop of vanuit een ander dossier van de rol. Stap 1 staat ingeklapt en de pagina begint bij stap 2. Volgende: naam vanaf E4.1 komt hier terecht.
- **Na het bevestigen veranderd.** Wijzigt een antwoord van de rol, of de afspraak met deze persoon, dan staan alleen de geraakte antwoorden weer open, en bevestigt de planner ze opnieuw met dezelfde knop. Een vastgelegd dossier houdt zijn momentopname.

## 6. Gegevens

`start_dossier` en `prefill_dossier_answers` zetten de antwoorden klaar. `dossier_answers` met `source`, `role_values`, de toelichting, `confirmed_how` en bij 7, 8 en 9 `facts_seen`. `dossier_completion` geeft ook de andere open mensen van de rol met de vingerafdruk van hun afspraak. `project_role_answers`, `checklist_questions` met `scope` en `shows_fact`, `checklist_question_hints` voor de voorbeelden per sector, `profile_intakes`, `booking_terms_facts`, `inquiry_history` (DATABASE 6.2 en 6.3).

## 8. Wat verder belangrijk is

- **Elk antwoord beschrijft een situatie.** Geen ja of nee. De richting van een antwoord is tijdens het invullen niet zichtbaar: geen kleur, geen teken.
- **Klaarzetten is geen bevestigen.** De antwoorden van de rol staan er als voorstel. Pas met Bevestigen en uitkomst zien staat de naam van de planner eronder.
- **Bevestigen na lezen, en nooit ongezien** (25-12, in plaats van de keuze van 19-12). Het antwoord van de rol staat er voluit, de feiten van de afspraak staan bij 7, 8 en 9, en de knop zegt wat hij doet en voor wie. Elk dossier krijgt zijn eigen antwoorden met naam, tijdstip en hoe het bevestigd is (`confirmed_how`). Vraag 12 en 13, de uitkomst en het vastleggen blijven per persoon.
- **De feiten kiezen nooit een antwoord.** Ze staan naast de vraag. Geen antwoord is vooraf aangevinkt op grond van een feit.
- **Wat er bij vraag 13 over uitvragen staat, gaat alleen over dit bedrijf en deze persoon.**
- **De voorbeelden bij een vraag** passen bij de sector van het bedrijf.
- **Bij elke vraag de bron**, en een link naar de uitleg in Leren.
- **Op een telefoon moet dit kunnen**, maar de pagina is gemaakt voor een scherm op kantoor.

## 9. Open punten

1. **Alles bevestigen.** Besloten op 25-12 (P.11a): Ik heb alles gelezen per persoon, en Ook voor de andere van een rol. Een persoon kost vier klikken: de knop, vraag 12, vraag 13 en de uitkomst. Wij leggen aan de pilotbedrijven en de jurist voor of bevestigen na lezen verantwoord is (DOSSIER 11.4).
2. **Vraag 7, 8 en 9 altijd open.** Besloten op 19-12, aangepast op 25-12: open met het antwoord van de rol en de feiten van de afspraak ernaast, niet leeg.
3. **De uitvragen bij vraag 13.** Besloten op 19-12 (DOSSIER 3.5).

## Klaar wanneer

Een planner rondt een persoon in een bekende rol in twee minuten af, kan bij elke vraag afwijken met een toelichting, en nergens op de pagina is te zien welk antwoord het gunstigst is.
