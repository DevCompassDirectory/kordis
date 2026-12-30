# D4 Uitvraag beantwoorden

| | |
|---|---|
| Route | `/uitvraag/:token`. De route blijft zoals hij was, zodat een link in een verstuurde mail blijft werken |
| Voor wie | een zzp'er uit het netwerk van een bedrijf, die een uitvraag voor een project krijgt |
| Fase | MP, Planning in de kern. Herschreven op 27-12 voor het ontwerp Uitvragen (ARCHITECTUUR 3.135). De vorige versie, met een lijst van projecten en Kan ik deels, vervalt |
| Flows | PL-1, PL-2 |

Het patroon staat in `paginas/D00-linkpaginas-patroon.md`. Het ontwerp staat in `docs/superpowers/specs/2026-12-27-uitvragen-design.md`. Wat het bedrijf ziet, staat in J16. Ingelogd staat dezelfde uitvraag in de app op F8; de bouwstenen zijn dezelfde.

## 1. Functie

De zzp'er zegt in een keer per shift of hij kan, op een project van een opdrachtgever uit zijn netwerk. Een ja is zijn akkoord: geeft het bedrijf daarna akkoord, dan staat de klus, al geaccepteerd. Er komt geen tweede ronde waarin hij dezelfde dagen en tijden nog een keer bevestigt.

## 2. Hoe je hier komt en waar je heen gaat

- Uit de mail van de uitvraag, of uit de mail die zegt dat een shift is gewijzigd.
- Ingelogd met het juiste account stuurt de pagina door naar F8, zoals in het patroon (D0 4).
- Na het versturen blijft hij op de pagina, met zijn antwoorden en hoe lang hij de shifts vasthoudt.
- Na het akkoord van het bedrijf leidt de regel naar de klus (D2, of F4 in de app).

## 3. Wat erop staat

1. **Wie vraagt dit.** De naam van het bedrijf, het project met de plaats (en het werkland als dat niet Nederland is), en de dag waarvoor het bedrijf terugkoppeling wil: {orgName} koppelt terug voor {date}.
2. **Het bericht** van het bedrijf, als er een is.
3. **Wat een ja betekent**, in een zin boven de lijst, voor hij iets kiest: een ja is je akkoord. Geeft het bedrijf akkoord, dan staat de klus en hoef je niets meer te doen. Je houdt de shifts vast zo lang als je zelf hebt ingesteld bij Dagen vasthouden (F5), met het aantal dagen erbij.
4. **De shifts.** Per dag een kop, met de dag en de datum. Daaronder per shift een regel:

| Onderdeel | Opmerking |
|---|---|
| De tijden | begin en eind. Een shift over middernacht staat bij de dag waarop hij begint, met de regel dat hij de volgende dag eindigt. Een regel voor een hele dag heeft geen tijden en zegt Hele dag |
| De plek | de naam van de shift of de plaats, als het bedrijf die gaf |
| De rol | |
| Het antwoord | Ja, Nee, of Ja, op andere tijden. Ja en Nee even groot |
| Bij andere tijden | een begin en een eind, die hij zelf invult. Bij een hele dag kan dit niet |
| De stand | na het versturen, zie 5 |

5. **Je voorwaarden.** Een kaart onder de shifts, die verschijnt zodra hij een eerste ja kiest (4.3).
6. **Onderaan,** vast in beeld op een telefoon: hoeveel shifts hij beantwoordde van hoeveel, en Antwoord versturen.
7. **De voettekst** van het patroon, met de regel dat zijn antwoord in het dossier komt van de klus die eruit volgt.

## 4. Wat je er kunt doen

### 4.1 Antwoorden per shift

| Handeling | Wat er gebeurt |
|---|---|
| Ja | hij kan op de tijden die er staan |
| Nee | hij kan niet. Nee zeggen is gewoon, zonder reden |
| Ja, op andere tijden | twee velden: begin en eind. Het eind ligt na het begin en binnen 24 uur; eindigt hij na middernacht, dan zegt de regel dat. Gelijk aan de gevraagde tijden kan niet: dan is het gewoon ja |
| Alles ja, Alles nee | boven de lijst, voor het gemak. Daarna past hij losse shifts aan. Alles ja zet geen andere tijden |

Een shift zonder antwoord is nog geen antwoord, geen nee. Versturen kan met een deel beantwoord.

### 4.2 Versturen

Zonder account maakt hij eerst een account, niet ingelogd logt hij eerst in (D0 4, besloten op 19-12). Daarna gaat het antwoord naar het bedrijf. Wat hij koos, blijft staan terwijl hij inlogt.

Bij versturen:

- elke ja houdt die shift voor dit bedrijf vast, tot en met de dag van zijn antwoord plus zijn Dagen vasthouden (F5). De pagina zegt het: Je houdt deze shifts vast tot en met {date};
- het bedrijf ziet zijn antwoord en, bij een ja, zijn voorwaarden. Hij staat voorlopig op de plek in Inplannen;
- een bevestiging bovenaan: zijn antwoord is verstuurd, en tot wanneer hij vasthoudt.

### 4.3 De voorwaarden bij een ja

Bij zijn eerste ja gaan zijn voorwaarden mee. Ze gelden voor alle shifts van deze uitvraag waarop hij ja zegt.

| Hoe het staat | Wat hij ziet |
|---|---|
| Een vaste afspraak met dit bedrijf, voor de rol van de uitvraag | Met welke voorwaarden zeg je ja?, met De vaste afspraak (gekozen) en Andere voorwaarden voor deze uitvraag. Bij de afspraak: de naam en een samenvatting (TermsSummary); de afspraak zelf verandert hier niet. Heeft hij er meer, dan kiest hij welke geldt. Bij andere voorwaarden: zijn set uit Mijn voorwaarden of een nieuwe, zoals in de rijen hieronder, met de zin dat ze alleen voor deze uitvraag gelden en dat het bedrijf ziet dat ze afwijken (28-12, ARCHITECTUUR 3.143). Een afspraak voor een andere rol telt hier niet: dan is het alsof er geen afspraak is |
| Geen vaste afspraak, wel voorwaarden in Mijn voorwaarden (F6) | zijn set, als samenvatting. Met meer sets kiest hij welke. Aanpassen opent het formulier (TermsForm) met die set ingevuld; wat hij wijzigt, geldt alleen voor deze uitvraag. Mijn voorwaarden blijft zoals het is |
| Nog geen voorwaarden | eerst het formulier (TermsForm), leeg, zoals op F6: alleen de prijs is verplicht. Pas daarna kan hij ja versturen. Wat hij invult, gaat mee met deze uitvraag en staat daarna ook als set in Mijn voorwaarden, zodat hij het de volgende keer niet opnieuw invult |

Kordis vult niets voor hem in en stelt geen prijs voor (F6 8). Zegt hij op alles nee, dan gaan er geen voorwaarden mee en verschijnt de kaart niet.

### 4.4 Een antwoord aanpassen of intrekken

- **Aanpassen** kan per shift, zolang het bedrijf op die shift nog geen akkoord gaf, zijn ja niet is vervallen en de uitvraag niet gesloten is. Antwoord aanpassen opent de keuzes weer; daarna Antwoord versturen.
- **Intrekken** is een ja veranderen in nee. Dan is die shift meteen weer vrij en staat hij niet meer voorlopig op de plek.
- **De voorwaarden aanpassen** kan zolang er nog op geen enkele shift akkoord is. Daarna gelden ze voor de klus.
- **Hoe lang hij vasthoudt.** Een ja die blijft staan, houdt zijn datum. Wordt een shift opnieuw ja, of een nee een ja, dan telt Dagen vasthouden voor die shift vanaf de dag van het aanpassen.

## 5. Standen

De standen uit het patroon (D0 3), en per shift:

| Stand | Wat de regel zegt |
|---|---|
| Nog niet beantwoord | de keuzes |
| Ja, wacht op het bedrijf | Wacht op {orgName}, en tot en met welke dag hij hem vasthoudt |
| Ja op andere tijden, wacht op het bedrijf | zijn tijden naast de gevraagde, en tot wanneer |
| Nee | Je kon niet |
| Akkoord | het bedrijf gaf akkoord. De klus staat in zijn agenda en bij zijn klussen. Hij hoeft niets meer te doen. Met de link naar de klus. Bij andere tijden gelden zijn tijden |
| Dit keer niet | het bedrijf koos iemand anders of had de plek niet meer nodig. De shift is weer vrij. Geen rood |
| Vervallen | de dag tot en met wanneer hij vasthield, is voorbij zonder akkoord. De shift is weer vrij. Het bedrijf kan hem opnieuw vragen |
| Gewijzigd | het bedrijf veranderde de shift nadat hij antwoordde. Zijn antwoord op die shift is vervallen. De regel toont de nieuwe tijden en de keuzes weer, en hij kan opnieuw antwoorden. Hij kreeg een melding |

En voor de hele uitvraag:

- **Deels beantwoord.** Versturen kan. Wat leeg is, telt als nog geen antwoord.
- **Klaar.** Op elke shift akkoord, dit keer niet, vervallen of nee. Alles leesbaar, zonder keuzes.
- **Gesloten door het bedrijf.** Alles leesbaar, met wat er per shift van werd. Antwoorden en aanpassen kan niet meer. Een shift waarop al akkoord was, blijft een klus.
- **Een shift die het bedrijf weghaalde.** Die staat er niet meer. Had hij er ja op gezegd, dan is die shift weer vrij.
- **Een botsing met wat hij al heeft.** Alleen ingelogd, dus op F8. Wie de link opent zonder in te loggen, ziet de shifts zonder die aanwijzing.

## 6. Gegevens

De uitvraag van het project uit U.2 (DATABASE 16): `inquiries` met `project_id`, `inquiry_items`, `inquiry_recipients` en `inquiry_responses`; ja met andere tijden is een ja met `starts_at` en `ends_at`. De voorwaarden in `terms_sets`, Dagen vasthouden in `hold_days` (F5). Via het token alleen de functie die bij de link hoort (D0 5); de namen staan in DATABASE. Antwoorden kan alleen met een sessie.

## 7. Wie wat mag

Alleen de ontvanger. Hij ziet zijn eigen shifts en zijn eigen antwoorden. Hij ziet nooit wie de uitvraag nog meer kreeg, wat anderen antwoordden, hoeveel mensen het bedrijf per shift zoekt of wie er al op staat.

Aan de kant van het bedrijf zien eigenaar en planner zijn antwoord met zijn voorwaarden. De projectleider ziet zijn antwoord zonder voorwaarden (J16 7).

## 8. Wat verder belangrijk is

- **Een ja is zijn akkoord.** Dat staat er voor hij iets kiest, en nog een keer bij Antwoord versturen. Na het akkoord van het bedrijf vraagt Kordis niets meer.
- **Hij bepaalt hoe lang een ja geldt**, met zijn eigen Dagen vasthouden. De terugkoppeldag is wat het bedrijf vraagt; zijn ja geldt zo lang als hij zelf zegt.
- **Nee zeggen is gewoon.** De knoppen Ja en Nee zijn even groot.
- **Kan ik deels is er niet meer.** Wie een deel kan, zegt per shift ja of nee.
- **Kleur.** Akkoord, dit keer niet en vervallen zijn gewone standen, in de neutrale kleuren. Groen en oranje horen bij de uitkomst van een dossier.
- **Een uitvraag kan alleen naar iemand uit het netwerk.** Er is altijd een kennismaking aan voorafgegaan.
- **De link** werkt tot de laatste shift van de uitvraag voorbij is (D0 6).
- **Op een telefoon gemaakt.** Een project van tien dagen met drie shifts is dertig regels. Per dag een kop, en de knop om te versturen blijft in beeld.

## 9. In E (O.35, 30-12)

De vorm van `proef/sven/uitvraag.html` op de werking van vandaag. Het grijze scherm Uitvraag zonder account (`sven/uitvraag-link` in `proef/index.html`) is deze pagina; er komt geen apart scherm in de proef.

- Het smalle frame zonder kaart eromheen, zoals D1, D3 en D5. Bovenaan de initialen van het bedrijf, {orgName} vraagt of je kunt, het project met de plaats en wanneer het bedrijf terugkoppelt. De titel staat in de tab.
- Het bericht met de naam van wie het schreef. Dan wat een ja betekent.
- Een kaart De shifts, met Alles ja en Alles nee in de kop, per dag een kop en per shift de tijden, de plek en de rol. Ja, Nee en Andere tijden zijn even breed; op een telefoon over de hele regel, en Begin en Eind onder elkaar.
- Onderaan de vaste balk: x van y shifts beantwoord · je kunt ook een deel sturen (op een telefoon zonder de bijzin), met Log in om te antwoorden. Wat hij koos, blijft staan terwijl hij inlogt.
- Hij logt altijd in: een uitvraag gaat alleen naar iemand in je netwerk, en daar kom je via Kennismaken met een account. Een stap om hier een account te maken is er dus niet.
- Wat hij niet ziet: hoeveel mensen er per shift nodig zijn en wie de uitvraag nog meer kreeg.
- In de app (F8) zijn het dezelfde onderdelen, met de voorwaarden en Antwoord versturen. De voorwaarden kiezen in sets, vasthouden en de aanwijzing uit de agenda komen in O.68.

## Klaar wanneer

Een zzp'er beantwoordt op zijn telefoon dertig shifts in twee minuten, met per shift ja, nee of andere tijden, weet met welke voorwaarden en tot en met welke dag zijn ja geldt, en hoeft na het akkoord van het bedrijf niets meer te doen.
