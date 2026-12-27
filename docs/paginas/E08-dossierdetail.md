# E8 Dossierdetail

| | |
|---|---|
| Route | `/dossiers/:id` |
| Voor wie | eigenaar, planner, de projectleider van het project, en de zzp'er van dit dossier nadat het is vastgelegd |
| Fase | M2. Nieuw |
| Flows | KE-3, KE-3b, KE-10, KE-15 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

Het dossier van een persoon op een klus: de uitkomst met de onderbouwing, alles wat is vastgelegd, en de documenten. Hier legt de planner vast, en hier kijkt iedereen terug. Het is de pagina die je openslaat als iemand vraagt: hoe hebben jullie dit beoordeeld.

## 2. Hoe je hier komt en waar je heen gaat

Na het afronden (E9), van Dossiers van het project (E4.1), van het overzicht (E7), en voor de zzp'er vanaf zijn klus (F4).

## 3. Wat erop staat

1. **Kop.** De persoon, het project, de rollen en de dagen. De stand: concept, vastgelegd of ingetrokken.
2. **De uitkomst.** Het label, en de vaste zin eronder die zegt welke gezichtspunten het zijn. Daaronder: de versie van de vragen, en wie heeft vastgelegd en wanneer, of Nog niet vastgelegd.
3. **De uitleg bij de uitkomst**, uitklapbaar: wat het label betekent, dat de grenzen een keuze van het instrument zijn en geen wettelijke grens, en dat het oordeel van het bedrijf is.
4. **De negen gezichtspunten.** Per gezichtspunt de naam, welke kant het op wijst, en de vragen met hun antwoorden. Bij elk antwoord de herkomst: overgenomen van de rol, afgeweken met de toelichting, gekozen uit twee rollen, of per persoon beantwoord.
5. **Bij Aandachtspunten:** per gezichtspunt dat aandacht vraagt een toelichting van de planner, en de voorgestelde afspraak voor de opdrachtbevestiging, met de keuze om hem op te nemen.
6. **Bij Twijfel:** de uitwegen, elk met wat het betekent, en de mogelijkheid om door te gaan met een motivering.
7. **De afspraken** van deze klus, met de vaste afspraak waar ze uit komen.
8. **Certificaten en intake** zoals ze waren op het moment van vastleggen.
9. **De uitvraag**, als de klus daaruit komt: wat er gevraagd is en wat de zzp'er antwoordde.
10. **Documenten.** De opdrachtbevestiging met de stand van de handtekeningen, de getekende vaste afspraak, en wat er later is toegevoegd.
11. **Besluiten.** Wat er bij dit dossier is besloten, door wie en wanneer.
12. **De knoppen**, afhankelijk van de stand.

**Hoe de pagina staat (26-12, naar het Startpunt).** Elk deel is een kaart met zijn titel in de kopband: De uitkomst, Wat aandacht vraagt of Er is eerst een besluit nodig, De negen gezichtspunten, De afspraken, Certificaten en intake, Documenten en Besluiten. Eén kopmaat, geen losse koppen op de pagina.

- **Kop.** De terug-link noemt het project (Naar Andre Rieu) en gaat naar Rond maken van het project; Dossiers bovenaan gaat naar het overzicht van alle dossiers, dus twee links met dezelfde naam zouden naar verschillende plekken gaan. De titel noemt de persoon en het project, de regel eronder de rollen en de dagen, kort zoals overal: Podiumbouwer · 11-01 tot en met 18-01-2027. Rechtsboven Vastleggen bij een afgerond concept, Naar afronden bij een concept zonder uitkomst, of Exporteren zodra het is vastgelegd. Dossier intrekken staat in Meer naast de titel, met een lijn erboven: het beëindigt het dossier en is zelden nodig. Op een telefoon staan Vastleggen en Exporteren in de balk onderaan.
- **De stand van het geheel** staat als melding onder de kop: ingetrokken met de link naar het nieuwe dossier, op wiens handtekening het wacht, of dat het nog niet is afgerond. Voor de projectleider bij Twijfel zonder besluit ook dat vastleggen pas kan na een besluit; de planner leest dat onder Vastleggen. Bij een partij buiten Nederland de regel welke regels het dossier volgt. Voor de zzp'er en de projectleider staat daar ook hoe zij het lezen. Wie vastlegde en wanneer staat bij de uitkomst, dat jullie allebei tekenden bij het document en de stand rechts, dus een vastgelegd en getekend dossier heeft geen melding. Er staat geen melding los tussen de kaarten.
- **De uitkomst** met Antwoorden aanpassen rechts in de kopband, bij een concept. Onder de uitkomst de versie van de vragen, zonder de rollen: die staan al onder de titel.
- **Er is eerst een besluit nodig** alleen voor de eigenaar en de planner, zolang er geen besluit is. Is er besloten door te gaan, dan staat dat bij Besluiten en is Vastleggen rechtsboven actief; er komt geen losse regel bij.
- **De negen gezichtspunten** als accordeon in de kaart: dicht een rij met de naam, de kant en het aantal vragen. Alleen wat richting dienstbetrekking wijst staat open.
- **De afspraken** zonder tweede kop: eerst waar ze uit komen, dan de prijs en de regels.
- **Certificaten en intake** in drie delen onder elkaar, elk met hetzelfde kleine label erboven: Rollen, In het paspoort, Ondernemers-intake. Staat er in een deel niets, dan zegt de zin zelf waarover hij gaat, zonder label dat hetzelfde zegt.
- **Documenten**: per document een rij, links de titel en wie tekende, rechts de stand en Openen. Intrekken staat in Meer.
- **Besluiten** alleen als er een besluit is, of als de uitkomst er een vraagt. Na Documenten.
- **Rechts** een blok Dit dossier: de stand en het kenmerk. De rollen en de dagen staan al onder de titel.

## 4. Wat je er kunt doen

| Handeling | Wie | Wat er gebeurt |
|---|---|---|
| Antwoorden aanpassen | wie mag afronden, bij een concept | terug naar E9 |
| Vastleggen en bevestiging versturen | eigenaar, planner | een bevestiging die zegt dat het daarna niet meer te wijzigen is. `lock-dossier`: de momentopname, de opdrachtbevestiging, zijn eigen handtekening, en het verzoek aan de zzp'er |
| Een uitweg kiezen bij Twijfel | eigenaar, planner | het besluit met een verplichte motivering. Afzien annuleert de klus |
| Toch doorgaan bij Twijfel | eigenaar, planner | een verplichte motivering, die met naam en tijdstip in het dossier komt. Daarna kan hij vastleggen |
| Een clausule opnemen of weglaten | wie mag afronden, bij een concept | komt in de opdrachtbevestiging |
| Document toevoegen | eigenaar, planner | kan ook na het vastleggen. Het dossier zelf verandert niet |
| Intrekken | eigenaar, planner | een verplichte reden. `withdraw-dossier`. Daarna kan er een nieuw dossier beginnen |
| De opdrachtbevestiging intrekken | eigenaar, planner | `withdraw-agreement`. Beide partijen zien dat |
| Exporteren | eigenaar, planner | de bundel als pdf, via `export-dossier`. Zodra het dossier is vastgelegd, ook als het later is ingetrokken. De browser slaat het bestand op (ARCHITECTUUR 3.78) |

## 5. Standen

- **Concept, nog niet afgerond.** Geen uitkomst. De pagina zegt wat er nog moet en verwijst naar E9.
- **Concept, afgerond.** De uitkomst staat er, met Nog niet vastgelegd. De primaire actie is vastleggen.
- **Twijfel zonder besluit.** Vastleggen kan niet. De pagina zegt dat er eerst een besluit nodig is.
- **Vastgelegd, wacht op handtekening.** Alles is bevroren. Te zien is op wie het wacht.
- **Vastgelegd en getekend.** Compleet.
- **Ingetrokken.** Een regel bovenaan met de reden, door wie en wanneer, en de link naar het nieuwe dossier als dat er is. Alles blijft leesbaar.
- **Projectleider.** Hij ziet alles van zijn eigen project. Vastleggen, intrekken, een besluit en exporteren zijn er niet: er staat dat het bij een planner ligt.
- **De zzp'er.** Hij ziet het dossier nadat het is vastgelegd: de uitkomst, de antwoorden, de afspraken en de documenten. Geen knoppen behalve tekenen en bewaren. Besluiten van het bedrijf bij Twijfel ziet hij ook: het gaat over hem.
- **Na opzeggen.** Lezen en exporteren.
- **Niet gevonden.** Een dossier van een ander bestaat niet.

## 6. Gegevens

`dossiers` met `outcome_summary`, `dossier_answers`, `dossier_decisions`, `documents`, `signature_requests`, `terms_sets`. Na het vastleggen leest de pagina de momentopname, niet de losse tabellen, zodat wat hij toont hetzelfde is als wat is bevroren (DATABASE 6.3 en 6.4).

## 8. Wat verder belangrijk is

- **De uitkomst is een telling van gezichtspunten, nooit een cijfer.** Geen percentage, geen score, geen meter. Het label en de namen van de gezichtspunten.
- **De vaste zin komt uit een register**, niet uit vrije tekst. Zo kan er nooit een zin staan die meer belooft dan het instrument doet.
- **Kordis kiest niet bij Twijfel.** De uitwegen staan er alle even groot. Doorgaan staat er ook, zonder waarschuwing in rood: een gedocumenteerde afweging is bewijs van zorgvuldigheid.
- **Opnieuw invullen is geen uitweg.** Wie na het aanpassen van de werkwijze een andere uitkomst wil, trekt in met een reden en begint een nieuw dossier. Beide blijven bewaard. De pagina legt dat uit bij de uitweg De werkwijze aanpassen.
- **Een clausule die niet klopt met de praktijk is slechter dan geen clausule.** Dat staat bij de keuze.
- **Vastleggen zet een naam onder een dossier.** De bevestiging voor het vastleggen noemt de naam van wie het doet.
- **Dezelfde pagina voor bedrijf en zzp'er.** Dat is de belofte dat beide hetzelfde zien.
- **De bundel** volgt de volgorde waarin er bij een bedrijfsbezoek naar wordt gevraagd (DOSSIER, en `export-dossier`): omslag, inhoud, de afspraken, de beoordeling, de ondernemer, het werk, handtekeningen en documenten, de tijdlijn, en de getekende stukken als bijlage (ARCHITECTUUR 3.78).

## 9. Open punten

1. **Ziet de zzp'er de besluiten bij Twijfel?** Besloten op 19-12: ja. Het gaat mee naar de jurist ter controle.
2. **Mag een zzp'er op zijn dossier reageren?** Een veld waarin hij zegt dat hij het met een antwoord niet eens is. Nu niet. Het zou het dossier sterker maken, en het is een vraag voor de jurist (DOSSIER 11.4).

## Klaar wanneer

Een planner legt een dossier vast met een knop en een bevestiging, een inspecteur kan aan de pagina zien hoe het oordeel tot stand kwam, en na het vastleggen is er niets meer te wijzigen.
