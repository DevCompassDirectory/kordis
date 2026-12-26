# F2 Ondernemers-intake

| | |
|---|---|
| Route | `/paspoort/intake` |
| Voor wie | de zzp'er |
| Fase | M1. Nieuw |
| Flows | KE-2, KE-3, KE-3b, KE-7 |

## 1. Functie

De zzp'er beantwoordt een keer per jaar een korte lijst vragen over zichzelf als ondernemer. Die antwoorden liggen onder de twee vragen over ondernemerschap in elk dossier. Hij vult ze een keer in, in plaats van bij elke opdrachtgever opnieuw.

## 2. Hoe je hier komt en waar je heen gaat

Van het paspoort (F1), van de lijst met wat er nog nodig is bij een klus (D2, F4), of uit een melding dat de intake verloopt. Na het opslaan terug naar waar hij vandaan kwam.

## 3. Wat erop staat

1. **Kop.** Wat de intake is, waarvoor hij wordt gebruikt en wie hem ziet, in drie zinnen.
2. **De stand.** Niet ingevuld, of ingevuld op welke datum en geldig tot wanneer.
3. **De vragen**, een voor een onder elkaar. Elke vraag met een korte uitleg waarom hij gesteld wordt. De vragen komen uit de versie die nu geldt (DOSSIER hoofdstuk 5).
4. **Onderaan:** een regel dat hij naar waarheid invult en dat zijn antwoorden met de datum worden bewaard, en de knop Opslaan.
5. **Eerdere intakes.** Een lijst met datum en versie, elk te openen om te lezen.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Opslaan | een nieuwe rij in `profile_intakes`, een jaar geldig. Een eerdere intake blijft staan en wordt nooit gewijzigd |
| Opnieuw invullen | bij elke vraag staat zijn vorige antwoord met de datum. Hij kiest per vraag: Klopt nog, of Is veranderd met het nieuwe antwoord. Er is geen knop om alles in een keer te bevestigen |

## 5. Standen

- **Niet ingevuld.** Het formulier, leeg.
- **Geldig.** De antwoorden om te lezen, met de knop Opnieuw invullen.
- **Verloopt binnen dertig dagen, of verlopen.** Een regel bovenaan, en het formulier vooraf ingevuld.
- **Er is een nieuwe versie van de vragen.** Bij opnieuw invullen staat erbij welke vragen nieuw of gewijzigd zijn. Die zijn leeg.
- **Halverwege weggegaan.** Wat is ingevuld blijft in de browser staan tot hij opslaat.
- **Een vraag overgeslagen.** Opslaan kan niet. De pagina springt naar de eerste lege vraag.

## 6. Gegevens

`intake_versions` en `profile_intakes` (DATABASE 4.3).

## 7. Wie wat mag

Alleen de zzp'er vult in en leest alles. Een bedrijf ziet de antwoorden van de intake die gold bij een klus, bij de twee vragen over ondernemerschap, en alleen voor een klus die de zzp'er heeft geaccepteerd of als hij zijn paspoort deelt.

## 8. Wat verder belangrijk is

- **Het zijn zijn eigen antwoorden.** Het bedrijf beantwoordt de twee vragen over ondernemerschap in het dossier zelf, met de intake erbij als hulp. De intake is geen verklaring van het bedrijf.
- **Geen uitkomst op deze pagina.** De intake krijgt geen kleur en geen oordeel. Er staat niet dat hij ondernemer genoeg is.
- **Geen bedragen die niet nodig zijn.** De vragen gaan over aantallen en verhoudingen, niet over zijn omzet in euro's. Wat er precies gevraagd wordt, staat in DOSSIER.
- **De snelle route leunt hierop.** Bij een klus via de snelle route bevestigt de zzp'er met een vinkje dat zijn intake nog klopt. Klopt hij niet, dan komt hij hier.
- **Een intake die bij een vastgelegd dossier hoort, is bewijs.** Daarom wordt er nooit een gewijzigd.
- **De opbouw (26-12).** Onder de kop de drie zinnen over wat de intake is. Is hij geldig, dan is de datum de kop van een kaart met Opnieuw invullen rechts, en staan de antwoorden onder hun vraag (de vraag in 13px, het antwoord eronder). Verloopt hij binnenkort of is hij verlopen, dan zegt een melding onder de kop dat, en staat de stand niet nog eens los op de pagina. Eerdere intakes vouwen open als een Accordion, elk met de datum. Intake vastleggen is de knop van het formulier.

## 9. Open punten

1. **De vragen zelf** staan in DOSSIER en gaan langs de jurist.
2. **Vernieuwen met het vorige antwoord erbij.** Besloten op 19-12: het vorige antwoord staat bij elke vraag met de datum, en de zzp'er kiest per vraag Klopt nog of Is veranderd.

## Klaar wanneer

Een zzp'er vult de intake in vijf minuten in, weet wie zijn antwoorden ziet, en kan een jaar later vernieuwen zonder alles opnieuw te typen.
