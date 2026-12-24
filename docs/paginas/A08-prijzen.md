# A8 Prijzen

| | |
|---|---|
| Route | `/prijzen` |
| Voor wie | een bezoeker die wil weten wat het kost, en wat hij daarvoor krijgt |
| Fase | V voor de weergave, de koppeling met registreren aan het einde van de pilot. Gebouwd op 19-12 in stap V.8, wacht op nakijken. De prijs van 49,50 euro en Planning in de kern kwamen in stap P.1 (24-12) |
| Flows | SI-1, SI-2, KE-1 |

## 1. Functie

De prijs in een zin, en per soort gebruiker wat erin zit. De zzp'er is hier geen bijzin: hij is de helft van het netwerk en krijgt evenveel ruimte.

## 2. Hoe je hier komt en waar je heen gaat

Uit de kop van de site, van Home of van een pagina voor een doelgroep. Daarna naar de aanmelding, of terug naar Functies.

## 3. Wat erop staat

1. **Opening.** De prijs als ondertitel: € 49,50 per maand voor wie inhuurt, gratis voor zzp'ers.
2. **Drie kaarten naast elkaar.**

| Kaart | Prijs | Wat erin zit |
|---|---|---|
| Bedrijf | € 49,50 per maand, zonder btw. Per jaar € 495 | projecten en rollen, de planning in dagen en shifts met je team, het planbord en je eigen personeel, dossiers zonder limiet, het paspoort van wie het met je deelt, vaste afspraken, uitvragen, ondertekenen zonder kosten per document, buitenland, collega's die meewerken |
| Zzp'er | gratis, altijd | werk-paspoort, eigen voorwaarden, klussen en uitvragen, ondertekenen, je eigen dossier per klus |
| Zzp'er die zelf inhuurt | de eerste tien dossiers gratis, daarna € 49,50 per maand | alles van de zzp'er en alles van het bedrijf, in hetzelfde account |

3. **De pilot.** Een blok dat zegt dat Kordis tot oktober 2027 met uitgenodigde bedrijven werkt, dat het in die tijd niets kost, en dat het daarna de prijs hierboven is.
4. **Vragen over de prijs.**

| Vraag | Wat het antwoord moet zeggen |
|---|---|
| Betaal ik per dossier of per zzp'er? | nee, een bedrag per maand |
| Hoeveel collega's kunnen meewerken? | zoveel als je wilt. Er is geen grens en geen prijs per collega |
| Kan ik maandelijks opzeggen? | ja. Met een jaarplan loopt het tot het einde van het jaar |
| Wat gebeurt er met mijn dossiers als ik opzeg? | ze blijven gratis leesbaar en te exporteren. Je kunt niets nieuws maken |
| Betaalt een zzp'er echt nooit? | nee, ook niet voor ondertekenen |
| Rekenen jullie iets per klus of per uur? | nee, en dat komt er niet |

5. **Afsluiting** met de primaire actie.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| De knop op een kaart | tijdens de pilot naar A10. Daarna naar C3 met het soort account vooraf gekozen |

## 5. Standen

- **De prijs komt uit de tabel `modules`**, alleen de rijen die openbaar zijn. Bij de start is dat een rij: de kern. De pagina leest de prijs bij het bouwen. Lukt het ophalen niet, dan toont de pagina de prijs uit `site/pricing.ts`, zodat hij nooit leeg is. De teksten hebben een plek voor het bedrag (ARCHITECTUUR 3.22).
- **Tijdens de pilot** staat blok 3 er. Vanaf oktober verdwijnt het en leiden de knoppen naar registreren.
- **De modules** staan in een eigen blok na de kaarten. Sinds 24-12 zijn het er zes, want Planning hoort bij de kern: elke module met icoon, stand, een regel en € 25 per maand, als link naar haar blok op Functies. Daarboven: je betaalt alleen wat je aanzet. Is een module openbaar, dan komt haar prijs uit `modules`.
- **Per maand of per jaar.** Boven de kaarten staat een schakelaar. Per jaar heeft een badge met de korting in procenten, 17% bij € 495 tegen 12 keer € 49,50.

## 6. Gegevens

`modules`, gelezen zonder sessie. De policy geeft dan alleen de openbare rijen (DATABASE 3.4 en 10.7).

## 8. Wat verder belangrijk is

- **Wat er aan de gebouwde pagina verandert.** Het blok over modules en het plafond van € 99 verdwijnt. De kaart Opdrachtgever heet Bedrijf. De derde kaart is nieuw. Het antwoord over opzeggen staat er nu.
- **Geen plafond en geen korting**, behalve het jaarplan.
- **De prijs van een module staat er al voor de module openbaar is.** Besloten op 19-12 door Pascal (punt 4 hieronder).
- **De derde kaart heet niet hoofdopdrachtnemer.** Dat woord kent niemand. De kaart zegt wat je doet: zelf mensen inhuren.

## 9. Besloten op 19-12

1. **De prijs staat er ook tijdens de pilot.** Een pilotbedrijf moet weten wat het daarna kost.
2. **Geen grens aan het aantal collega's.**
3. **Het jaarplan wordt vanaf oktober 2027 meteen aangeboden.**
4. **De modules staan met hun prijs op Prijzen**, ook voor ze openbaar zijn, en het jaarplan heeft een schakelaar met de korting in een badge. Dit vervangt de regel dat een module pas met prijs verschijnt als ze openbaar is.

## 10. Besloten op 24-12

1. **Planning hoort bij de kern** (MASTERPLAN besluit 33). De kaart Bedrijf noemt de planning bij wat erin zit, en Planning staat niet meer in het blok met modules.
2. **De kern kost € 49,50 per maand.** Het jaar blijft twaalf maanden voor de prijs van tien: € 495. De zzp'er die zelf inhuurt betaalt na zijn tien gratis dossiers hetzelfde bedrag.

## Klaar wanneer

De prijs op de pagina is gelijk aan de prijs in `modules` of aan de terugval die een test met de migratie vergelijkt, elke module heeft haar prijs, en de vraag over opzeggen heeft een antwoord.
