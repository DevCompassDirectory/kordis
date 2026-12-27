# F9 Mijn opdrachtgevers en afspraken

| | |
|---|---|
| Route | `/opdrachtgevers`, met de opdrachtgever zelf op `/opdrachtgevers/:id` |
| Voor wie | de zzp'er |
| Fase | M2. Nieuw. Planning voegt Bericht sturen toe in stap P.2 |
| Flows | KE-22, KE-24 |

## 1. Functie

Het netwerk van de zzp'er: de bedrijven waar hij voor werkt, en per bedrijf wat er is afgesproken en wat hij met ze deelt. Dit is de plek waar hij zijn voorwaarden aanbiedt en waar een vaste afspraak tot stand komt.

## 2. Hoe je hier komt en waar je heen gaat

Uit het menu, of na het accepteren van een kennismaking (D5). Vanaf hier naar het tekenen (D3, G2) en naar Mijn voorwaarden (F6).

## 3. Wat erop staat

**Het overzicht:**

1. **Kop** met de knop Opdrachtgever uitnodigen.
2. **De lijst.** Per bedrijf: de naam, sinds wanneer, de stand van de afspraak (geen, in gesprek, wacht op handtekening, getekend), of hij zijn paspoort deelt, en hoeveel klussen hij er deed.
3. **Uitnodigingen** die hij verstuurde of kreeg en die nog open staan.

**Een opdrachtgever:**

1. **Kop.** De naam van het bedrijf en de contactpersoon.
2. **Vaste afspraken.** Per afspraak de naam, de stand, de datum van ingang en de hoofdpunten. Een afspraak openen toont alles, met de handtekeningen.
3. **Een lopend voorstel**, als dat er is: wat er nu ligt, van wie het komt, en wat er anders is dan het vorige voorstel.
4. **Mijn paspoort delen** met dit bedrijf, als schakelaar, met wat het bedrijf dan ziet.
5. **Klussen** bij dit bedrijf, de laatste paar, met een link naar alle.
6. **Onderaan:** De relatie beeindigen.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Opdrachtgever uitnodigen | het e-mailadres van het bedrijf en een keuze welke van zijn voorwaarden hij meestuurt, of zelf invullen (P.19). `invite-connection`. Het bedrijf krijgt de link naar D5 |
| Mijn voorwaarden aanbieden | aan een bedrijf dat al in zijn netwerk staat: een set uit Mijn voorwaarden, of zelf invullen wat ze bespraken (P.19, ARCHITECTUUR 3.126). `propose-terms` |
| Reageren op een voorstel | akkoord, een tegenvoorstel, of afwijzen. `respond-to-terms` |
| Tekenen | zodra beide hetzelfde hebben staan en het bedrijf de afspraak ter tekening heeft klaargezet |
| Een nieuwe afspraak voorstellen | naast of in plaats van een bestaande, met een datum van ingang. De oude blijft staan bij de klussen die eronder vielen |
| Een afspraak beeindigen | `end-standing-agreement`. Geldt voor nieuwe klussen. Lopende klussen houden hun afspraak |
| Delen aan of uit | `set_passport_sharing` |
| De relatie beeindigen | `end_connection`, na een bevestiging. Het bedrijf kan hem niet meer uitvragen. Wat is vastgelegd, blijft voor beide leesbaar |

## 5. Standen

- **Leeg.** Geen opdrachtgevers. De pagina legt uit dat hij zijn voorwaarden naar een opdrachtgever kan sturen, of dat een opdrachtgever hem uitnodigt. Heeft hij nog geen voorwaarden, dan wijst de pagina eerst naar F6.
- **Tijdens de pilot.** Hij kan alleen een bedrijf uitnodigen dat al met Kordis werkt. De pagina zegt dat bij de knop, voor hij een adres invult.
- **In gesprek.** De afspraak is nog niet door beide bevestigd. De pagina laat zien bij wie de bal ligt.
- **Wacht op handtekening.** Wie al tekende en wie nog niet.
- **De relatie is beeindigd.** Het bedrijf staat onder een kop Eerder, met alles leesbaar.
- **Laden, mislukt en niet gevonden** volgens de leeswijzer.

## 6. Gegevens

`connections`, `standing_agreements`, `terms_sets`, `terms_proposals`, `own_terms`, `documents` (DATABASE 5.8, 5.9 en 7.1). De kaart van het bedrijf uit `org_cards`.

## 7. Wie wat mag

De zzp'er ziet zijn eigen relaties en afspraken. Hij ziet van een bedrijf de kaart: naam, plaats en contactpersoon. Hij ziet niet met wie het bedrijf nog meer werkt en niet wat het bedrijf over hem heeft genoteerd.

## 8. Wat verder belangrijk is

- **Het voorstel komt van de partijen.** Een tegenvoorstel begint met wat er lag, en hij past aan. Kordis vult niets in en vergelijkt niet met anderen.
- **Bij een voorstel staat wat er is veranderd.** Wie voor de derde keer een voorstel krijgt, wil niet alles opnieuw lezen.
- **Een afspraak een keer tekenen.** Daarna krijgt elke klus een korte bevestiging die naar deze afspraak verwijst.
- **Een getekende afspraak verandert nooit.** Een wijziging is een nieuwe afspraak met een datum van ingang.
- **Het spiegelbeeld van E12.** Het bedrijf heeft dezelfde pagina voor een persoon in zijn netwerk. De blokken voor afspraken en voorstellen zijn dezelfde bouwstenen.
- **De paginalijst noemt alleen het overzicht.** De pagina van een opdrachtgever hebben we erbij gezet, als onderdeel van F9.

## 9. Open punten

1. **Een eigen nummer voor de pagina van een opdrachtgever?** Nu valt hij onder F9. Bij het bedrijf zijn het overzicht (E10) en de persoon (E12) twee pagina's. Zeg het als jullie het hier ook gesplitst willen in de paginalijst.
2. **Zie D5, open punt 1**: een bedrijf buiten de pilot uitnodigen.

## 10. Met Planning (P.2, 24-12)

- **Bericht sturen** in de kop van een opdrachtgever. Het gesprek is met het bedrijf: eigenaar en planners lezen het (J8).
- **De chat van een project** van deze opdrachtgever opent hij vanuit zijn klus (F4) en in Berichten (J8).
- **Terugblikken** die hij over dit bedrijf schreef, staan bij de opdrachtgever. Wat het bedrijf over hem schreef, staat er als beiden invulden of na de termijn (J9).

## 11. In de crew van een opdrachtgever (U.6, 27-12)

Is de opdrachtgever een crew-leverancier die de zzp'er in zijn crew heeft, dan staat bij die opdrachtgever het blok **In de crew van {orgName}**, onder Mijn paspoort delen en boven de afspraken. Met de schakelaar Mijn naam en beschikbaarheid delen met de opdrachtgevers van {orgName}, standaard uit, en wat de bedrijven dan wel en nooit zien (`crewAsk.share.*`). Aan of uit werkt meteen, met een melding onderin en zonder venster (`set-crew-share`). Ging hij uit de crew, dan staat er alleen dat er niets meer gedeeld wordt. De gegevens komen uit `client_detail` (DATABASE 16.7). Zo is open punt 1 van J13 opgelost.

## Klaar wanneer

Een zzp'er stuurt zijn voorwaarden naar een opdrachtgever, ziet bij een voorstel wat er is veranderd, en heeft na het tekenen een afspraak die bij elke volgende klus klaarstaat.
