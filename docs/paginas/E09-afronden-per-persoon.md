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

Van de knop Afronden bij een persoon (E4.1), van het Startpunt, of vanuit het inhuren bij de snelle route (E6). Daarna naar het dossier met de uitkomst (E8).

## 3. Wat erop staat

1. **Kop.** De persoon, de rol of rollen, het project. En een regel: je bevestigt voor deze persoon, onder jouw naam.
2. **Stap 1: de antwoorden van de rol.** De vragen 1 tot en met 11 onder elkaar, elk met het antwoord van de rol. Per vraag twee keuzes: Geldt ook voor deze persoon, of Voor deze persoon is het anders.
   - Kiest hij anders: de drie antwoorden van de vraag, en een verplichte toelichting.
   - Vraag 7, 8 en 9 gaan over de afspraak met deze persoon. Die staan altijd open: de planner kiest zelf, met het antwoord van de rol als uitgangspunt en de feiten erbij.
3. **Bij meer rollen met verschillende antwoorden:** alleen de vragen waar de rollen verschillen, met de antwoorden van elke rol naast elkaar. Hij kiest wat voor deze persoon op deze klus geldt, met een toelichting.
4. **Stap 2: deze persoon als ondernemer.** Vraag 12 en 13, een per scherm, met de samenvatting van zijn intake erbij.
5. **De feiten die Kordis erbij toont**, bij de vragen waar dat geldt:

| Vraag | Wat erbij staat |
|---|---|
| 7 | wie de voorwaarden inbracht, of de ander ze aanpaste, en of er voor deze klus iets anders is voorgesteld |
| 8 | of de prijs per uur of per dag is |
| 9 | de prijs, en de melding over de wettelijke grens als die geldt |
| 12 | de samenvatting van de intake |
| 13 | de samenvatting van de intake, en voor hoeveel projecten dit bedrijf deze persoon uitvroeg en hoe vaak hij nee zei |

6. **Onderaan:** de voortgang, en de knop Bekijk de uitkomst.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Een antwoord bevestigen of wijzigen | `set_dossier_answer`. De database bepaalt zelf of het overgenomen, afgeweken of gekozen is |
| Een toelichting schrijven | kan bij elk antwoord, en komt in het dossier |
| Bekijk de uitkomst | `evaluate-dossier`: controleert dat elke vraag een antwoord heeft, zet zijn naam en het tijdstip, bepaalt de uitkomst. Daarna naar E8 |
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

## 6. Gegevens

`start_dossier` en `prefill_dossier_answers` zetten de antwoorden klaar. `dossier_answers` met `source`, `role_values` en de toelichting. `project_role_answers`, `checklist_questions` met `scope` en `shows_fact`, `checklist_question_hints` voor de voorbeelden per sector, `profile_intakes`, `booking_terms_facts`, `inquiry_history` (DATABASE 6.2 en 6.3).

## 8. Wat verder belangrijk is

- **Elk antwoord beschrijft een situatie.** Geen ja of nee. De richting van een antwoord is tijdens het invullen niet zichtbaar: geen kleur, geen teken.
- **Klaarzetten is geen bevestigen.** De antwoorden van de rol staan er als voorstel. Pas met Bekijk de uitkomst staat de naam van de planner eronder.
- **Bevestigen kost een handeling per vraag.** Er is geen knop Alles bevestigen. Dat is met opzet: de Belastingdienst kijkt per persoon, en overnemen nodigt uit tot doorklikken. Om het vlot te houden staat het antwoord van de rol er voluit, en is bevestigen een tik.
- **De feiten kiezen nooit een antwoord.** Ze staan naast de vraag. Geen antwoord is vooraf aangevinkt op grond van een feit.
- **Wat er bij vraag 13 over uitvragen staat, gaat alleen over dit bedrijf en deze persoon.**
- **De voorbeelden bij een vraag** passen bij de sector van het bedrijf.
- **Bij elke vraag de bron**, en een link naar de uitleg in Leren.
- **Op een telefoon moet dit kunnen**, maar de pagina is gemaakt voor een scherm op kantoor.

## 9. Open punten

1. **Geen knop Alles bevestigen.** Dit is de keuze die het meeste werk kost voor de planner. Elf tikken per persoon, bij twaalf riggers 132. Ons voorstel houdt het zo voor de pilot, en we vragen de pilotbedrijven en de jurist of een lichtere vorm verantwoord is: bijvoorbeeld bevestigen per gezichtspunt, zes tikken in plaats van elf.
2. **Vraag 7, 8 en 9 altijd open.** Dit is ons voorstel uit DOSSIER 3.4 en wacht op jullie akkoord.
3. **De uitvragen bij vraag 13.** Ons voorstel uit DOSSIER 3.5, wacht op jullie akkoord.

## Klaar wanneer

Een planner rondt een persoon in een bekende rol in twee minuten af, kan bij elke vraag afwijken met een toelichting, en nergens op de pagina is te zien welk antwoord het gunstigst is.
