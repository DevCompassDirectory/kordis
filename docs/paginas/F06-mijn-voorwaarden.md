# F6 Mijn voorwaarden

| | |
|---|---|
| Route | `/paspoort/voorwaarden` |
| Voor wie | de zzp'er |
| Fase | M1. Nieuw |
| Flows | KE-2, KE-22 |

## 1. Functie

De zzp'er legt zijn eigen prijs en voorwaarden vast, om aan opdrachtgevers aan te bieden. Het is zijn prijslijst. Daarmee begint elke afspraak bij hem, en niet bij een formulier van het bedrijf.

## 2. Hoe je hier komt en waar je heen gaat

Van het paspoort (F1). Na het opslaan terug naar het paspoort, of door naar Mijn opdrachtgevers (F9) om ze aan te bieden.

## 3. Wat erop staat

1. **Kop.** Wat dit is, dat het zijn aanbod is en nog geen afspraak, en wie het ziet: alleen wie hij het aanbiedt.
2. **Het formulier.**

| Onderdeel | Wat hij invult |
|---|---|
| Prijs | per uur of per dag, zonder btw. Bij een dagprijs het aantal uren dat bij een dag hoort |
| Toeslagen | nacht, weekend en feestdag, en met Planning ook avond (ARCHITECTUUR 3.89). Per toeslag kiest hij: een percentage van de prijs, of een vast bedrag per uur of per dag. Leeg laten kan |
| Reisuren | hoeveel reistijd voor eigen rekening is, en wat hij daarna rekent |
| Reiskosten | een bedrag per kilometer, of de werkelijke kosten |
| Verblijf | wat hij bij meerdaagse klussen verwacht: hotel of huisje |
| Maaltijden | ontbijt, lunch, avondeten, elk aan of uit |
| Overig | een vrij veld, voor wat hier niet in past |

3. **Hoe een opdrachtgever het ziet.** Een voorbeeld naast of onder het formulier, dat meeschrijft.
4. **Meer dan een set.** Een lijst met zijn sets, elk met een eigen naam, bijvoorbeeld Bouwer en Leidinggevende. Voor verschillend werk kan hij een ander tarief hebben. De knop Set toevoegen.
5. **Wat ik met wie heb afgesproken.** Een overzicht per opdrachtgever van de prijsafspraken die gelden, met een link naar de afspraak (F9). Dit zijn de vaste afspraken: wat met een opdrachtgever is afgesproken, kan afwijken van zijn eigen prijslijst en staat per opdrachtgever vast.
6. **De knop Opslaan.**

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Opslaan | een nieuwe versie van zijn set. De vorige blijft bestaan waar hij al is aangeboden of afgesproken |
| Set toevoegen | een tweede set met een eigen naam |
| Een set verwijderen | kan alleen als hij nergens is aangeboden. Anders gaat hij naar het archief |
| Aanbieden | naar F9, om een opdrachtgever te kiezen |

## 5. Standen

- **Leeg.** Het formulier met alleen de prijs als verplicht veld. De rest kan later.
- **De prijs ligt omgerekend per uur onder de wettelijke grens.** Een neutrale regel bij de prijs: wat de grens is en wat hij betekent. Geen blokkade.
- **Een dagprijs zonder uren.** Opslaan kan niet: zonder uren valt een dagprijs niet te vergelijken, en een opdrachtgever weet niet wat een dag is.
- **Gewijzigd terwijl er een vaste afspraak loopt.** De pagina zegt dat de afspraak met dat bedrijf blijft zoals hij is getekend. Wil hij die aanpassen, dan doet hij een nieuw voorstel op F9.

## 6. Gegevens

`own_terms` en `terms_sets` (DATABASE 5.9). Een set wordt nooit gewijzigd: opslaan maakt een nieuwe. `terms_hourly_equivalent` en `presumption_applies` voor de regel bij de prijs (5.7).

## 7. Wie wat mag

Alleen de zzp'er. Een bedrijf ziet een set pas als de zzp'er hem aanbiedt, en dan die ene set.

## 8. Wat verder belangrijk is

- **Kordis vult niets in.** Geen voorbeeldbedrag in het veld, geen gemiddelde uit de markt, geen suggestie. De velden zijn leeg tot hij typt. Dit is een harde grens van het product.
- **Zonder btw, en dat staat erbij.** Elke prijs in Kordis is zonder btw.
- **Het wijzigen van zijn prijslijst wijzigt geen afspraak.** Wat is getekend, blijft. Dat is waarom een set nooit wordt overschreven.
- **Dezelfde velden als bij een klus en een vaste afspraak.** Het formulier wordt een keer gebouwd en op drie plekken gebruikt: hier, bij het bedrijf (E12, E6) en bij een ander voorstel (D2, F8).
- **De regel over de wettelijke grens** wacht op het officiele bedrag.
- **De opbouw (26-12).** Elk deel is een kaart. Zonder sets staat op de plek van de lijst een kaart die zegt dat hij er nog geen heeft; met sets de lijst, met Set toevoegen rechts in de kop. De set staat in een kaart met de naam als kop, het veld voor de naam in een cel van het raster, Opslaan als de knop van het formulier en Verwijderen aan de andere kant. Daaronder Wat ik met wie heb afgesproken.

## 9. Open punten

1. **Meer sets, en afspraken per opdrachtgever.** Besloten op 19-12. Een zzp'er kan voor verschillend werk een ander tarief hebben, elk als eigen set. Daarnaast liggen de prijsafspraken per opdrachtgever vast als vaste afspraak (F9, E12): een opdrachtgever kan meer afspraken met hem hebben, elk met een naam, en elk kan afwijken van zijn prijslijst. Dat zat al in het ontwerp. Nieuw is het overzicht op deze pagina.
2. **Toeslagen als percentage of als bedrag.** Besloten op 19-12: per toeslag kiest de zzp'er een percentage of een vast bedrag. In DATABASE 2.0 is een toeslag alleen een percentage. Dat wordt aangevuld. Bij een vast bedrag kiest hij zelf of het per uur of per dag geldt. Omdat elke set en elke afspraak zijn eigen toeslagen heeft, kan dat per soort werk en per opdrachtgever verschillen.

## Klaar wanneer

Een zzp'er legt zijn prijs en voorwaarden in twee minuten vast, ziet hoe een opdrachtgever ze te zien krijgt, en geen veld was vooraf ingevuld.
