# E15 Uitvraag: antwoorden bekijken en toewijzen (vervallen)

**Vervallen op 27-12 (ontwerp Uitvragen, ARCHITECTUUR 3.135).** Deze pagina geldt niet meer. Wat er binnenkwam op een uitvraag staat in de stap Uitvragen van het project (J16 3, Wat er binnenkwam). Toewijzen bestaat niet meer: wie ja zei, staat voorlopig op de plek, en de planner geeft akkoord in Inplannen (J2 4). Dit keer niet heet daar Dit keer niet.

| | |
|---|---|
| Route | `/uitvragen/:id` gaat naar Uitvragen van het project, bij die uitvraag (`/projecten/:id/uitvragen?uitvraag=<id>`, J16, de kop) |
| Vervangen door | J16 Projectdetail, stap Uitvragen, en het akkoord in J2 Inplannen |
| Weg in | stap U.8 van het bouwplan Uitvragen |

---

**Hieronder de oude inhoud, voor de geschiedenis. Niets hiervan geldt nog.**

| | |
|---|---|
| Route | `/uitvragen/:id` |
| Voor wie | eigenaar en planner. Het paneel in Uitvragen ook de projectleider, voor zijn eigen projecten (10, E00) |
| Fase | M2. Nieuw. Planning maakt dit een paneel in Inhuur in stap P.2. Sinds 27-12 staat het paneel in de stap Uitvragen van het project (J2 10, P.24, ARCHITECTUUR 3.134) |
| Flows | KE-23, KE-24 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

Zien wie waar kan, en toewijzen. Dit is de puzzel die de planner nu op papier of in een spreadsheet legt. De pagina moet die puzzel overzichtelijk maken, zonder hem voor de planner op te lossen.

## 2. Hoe je hier komt en waar je heen gaat

Met Planning geldt voor een uitvraag per shift het paneel in Uitvragen (10). Deze pagina blijft voor de uitvraag per periode, voor projecten zonder shifts.

Van het overzicht (E13), het Startpunt of een melding. Na het toewijzen staat de persoon op de plekken in Inplannen van het project (J2), en via de snelle route naar het afronden (E9).

## 3. Wat erop staat

1. **Kop.** De titel, verstuurd op, en tot wanneer de toezeggingen gelden, met hoeveel dagen dat nog is.
2. **De telling.** Hoeveel mensen hebben geantwoord, hoeveel plekken zijn toegewezen.
3. **Twee weergaven**, met een schakelaar.

**Per project.** Per regel van de uitvraag: het project, de rol, de dagen, hoeveel mensen nodig. Daaronder wie antwoordde:

| Onderdeel | Opmerking |
|---|---|
| Naam | |
| Het antwoord | kan, kan deels met de dagen, kan niet, of nog geen antwoord |
| Geldt tot | de datum tot wanneer zijn ja geldt. Dat is de datum van de uitvraag, of eerder als de zzp'er zijn dagen korter vasthoudt |
| Zijn opmerking | |
| De afspraak | de naam van de vaste afspraak. Of: stelt iets anders voor, met een link |
| Certificaten | voor wie deelt: een teken als er een vereist certificaat ontbreekt |
| Ook ja gezegd op | andere regels van deze uitvraag op dezelfde dagen |
| De knoppen | Toewijzen, Dit keer niet |

**Per persoon.** Een raster: de mensen als rijen, de regels als kolommen, en in elke cel het antwoord. Zo ziet hij in een blik wie op meer plekken kan.

4. **Onderaan:** Uitvraag sluiten.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Toewijzen | `assign-inquiry`. Binnen de termijn: er staat meteen een geaccepteerde klus, met de rollen en de afspraak ingevuld. Het ja van de zzp'er was zijn akkoord. Na de termijn: een gewone uitnodiging, en de zzp'er is vrij om nee te zeggen |
| Dit keer niet | de zzp'er krijgt terugkoppeling. Zijn dagen zijn weer vrij |
| Een voorstel voor andere afspraken bekijken | het voorstel bij het antwoord. Binnen de termijn heet de knop Akkoord en toewijzen: toewijzen is het akkoord op wat hij voorstelt (DATABASE 5.10). Wil de planner iets anders, dan wijst hij toe en stelt hij op de klus andere afspraken voor. Bijgewerkt bij stap 2.14 |
| Herinner | aan wie nog niet antwoordde |
| Uitvraag sluiten | `close-inquiry`: wie nog geen uitkomst heeft, krijgt Dit keer niet. Iedereen krijgt een melding |
| Intrekken | de hele uitvraag vervalt. Al toegewezen klussen blijven staan |

## 5. Standen

- **Nog geen antwoorden.** Wie de uitvraag heeft geopend en wie niet.
- **Een regel is vol.** Wie verder ja zei, staat er nog. De pagina stelt voor om ze Dit keer niet te geven, zodat ze weten waar ze aan toe zijn.
- **Iemand zei ja op twee regels op dezelfde dag.** Bij beide staat dat. Toewijzen op de ene zet de andere niet vanzelf op nee: de planner kiest.
- **De termijn is voorbij.** Een regel bovenaan. Toewijzen wordt uitnodigen, en de knop heet dan zo.
- **De toezegging van een persoon is eerder vervallen** dan de termijn van de uitvraag. Bij die persoon heet de knop Uitnodigen.
- **Een antwoord is aangepast na een eerder antwoord.** Het nieuwe geldt. De pagina toont dat het is gewijzigd.
- **Toegewezen, de snelle route kan.** Bij de persoon staat de knop Afronden. Kan hij niet, dan staat er wat er eerst nodig is.
- **Toewijzen zonder vaste afspraak.** Dat levert een concept op bij het inhuren (E6), waar de planner de afspraken invult.
- **De gratis dossiers zijn op** bij een zzp'er die zelf inhuurt: toewijzen kan niet. De pagina zegt waarom.
- **Gesloten.** Alles leesbaar, geen handelingen.

## 6. Gegevens

`inquiries`, `inquiry_items`, `inquiry_recipients`, `inquiry_responses` met `outcome`, `standing_agreements`, `terms_sets`, `booking_missing_required`, `fast_route_blockers`. Toewijzen via `assign-inquiry`, sluiten via `close-inquiry` (DATABASE 5.10 en hoofdstuk 12).

## 8. Wat verder belangrijk is

- **Kordis wijst niemand toe en stelt niemand voor.** Geen knop Vul automatisch, geen volgorde op geschiktheid, geen aanbeveling. De volgorde in een regel is die waarin de antwoorden binnenkwamen. De keuze is van de planner. Dit is een grens van het product: Kordis is geen bemiddelaar.
- **Iedereen krijgt terugkoppeling.** Dat is waar de uitvraag voor is: niemand hoeft na te bellen. De pagina laat bij het sluiten zien wie er nog niets heeft gehoord.
- **Een ja geldt tot de datum.** Daarna is de zzp'er vrij. De pagina maakt dat zichtbaar met het aantal dagen dat nog rest.
- **Wat hier gebeurt, komt in het dossier** van elke klus die eruit volgt, en telt mee bij vraag 13.
- **Het raster moet werken met twintig mensen en tien regels.** Op een telefoon alleen de weergave per project.

## 9. Open punten

1. **Toewijzen op een deel van de dagen.** Besloten op 19-12: ja. Iemand die deels kan, wordt toegewezen op de dagen die hij noemde. De klus krijgt de dagen uit het antwoord.
2. **Een ja intrekken.** Kan een zzp'er zijn ja voor de termijn terugnemen? Nu kan hij zijn antwoord aanpassen tot hij is toegewezen. Voorstel: zo laten. Na het toewijzen is het een klus, en daar kan hij zich met een bericht uit terugtrekken.

## 10. Met Planning (P.2, 24-12)

- **Dit is het paneel Bekijk antwoorden in Uitvragen** (J2 10), voor de regels van dat project. Toewijzen zet de persoon op de plekken. De standen en de regels uit dit document blijven.
- **Toewijzen op een deel** geeft de persoon de shifts die hij kon. De rest blijft open.
- **Per persoon en project een klus** (P.11, ARCHITECTUUR 3.104). Binnen de termijn is de klus geaccepteerd, met de plekken. Na de termijn is het een uitnodiging, en accepteert hij per shift. Zonder vaste afspraak een concept dat Persoon inhuren (E6) opent met de shifts. Later meer toewijzen op hetzelfde project gaat op dezelfde klus.
- **Zijn andere ja's op dat project** krijgen in dezelfde handeling Dit keer niet. De mail van het toewijzen zegt al dat die shifts vrij zijn; er komt geen tweede.
- **Een shift die na het versturen is weggehaald,** kan niet meer worden toegewezen.
- **Gaat de uitvraag over meer projecten**, dan staan de antwoorden per project in Uitvragen van dat project. Wie op twee projecten op dezelfde tijd ja zei, staat bij beide met een teken.
- **De weergave per persoon** is het raster per persoon in Inplannen, met de antwoorden erin.
- **Uitvraag sluiten en intrekken** staan in het paneel, en gelden voor alle projecten van de uitvraag.
- **Het adres** `/uitvragen/:id` blijft werken en opent Uitvragen van het project, met het paneel Bekijk antwoorden. Bij meer projecten de lijst uit E13.

## Klaar wanneer

Een planner ziet per project wie kan, wijst toe met een klik, en na het sluiten weet iedereen die antwoordde waar hij aan toe is.
