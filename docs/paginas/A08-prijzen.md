# A8 Prijzen

| | |
|---|---|
| Route | `/prijzen` |
| Voor wie | een bezoeker die wil weten wat het kost, en wat hij daarvoor krijgt |
| Fase | O. Opnieuw gebouwd op 30-12 in stap O.21, in de stijl van E, en dezelfde dag omgezet naar drie treden (MASTERPLAN besluit 38). Wacht op nakijken |
| Flows | SI-1, SI-2, KE-1 |

## 1. Functie

De prijs in een zin, de trede die bij je past, en per soort gebruiker wat erin zit. De zzp'er is hier geen bijzin: hij is de helft van het netwerk en krijgt evenveel ruimte.

## 2. Hoe je hier komt en waar je heen gaat

Uit de kop van de site, van Home of van een pagina voor een doelgroep. Daarna naar de aanmelding, of terug naar Functies.

## 3. Wat erop staat

1. **Opening.** De titel Wat Kordis kost, met de prijs als ondertitel: vanaf € 29 per maand voor wie inhuurt, naar hoeveel mensen er op een klus staan, gratis voor zzp'ers, geen kosten per dossier, per project of per collega. Eronder de schakelaar per maand of per jaar (`c-switch` van E).
2. **De schuif.** Mensen op een shift in een drukke maand, van 1 tot 200+, met het getal naast de vraag. Eronder wie meetelt, en een regel welke trede past. De kaart van die trede krijgt een lijn in de kleur van een actie. Dat is geen advies: de bezoeker vult zelf in hoe hij werkt. Hij begint op 35.
3. **Drie witte kaarten voor de treden**, elk met de naam, tot hoeveel mensen, de prijs per maand of per jaar, zonder btw en de knop.

| Trede | Tot | Per maand | Per jaar |
|---|---|---|---|
| Klein | 10 mensen in een maand | € 29 | € 290 |
| Midden | 50 mensen | € 79 | € 790 |
| Groot | meer dan 50 | € 149 | € 1.490 |

4. **In elke trede zit**, een witte kaart over de volle breedte, in twee kolommen: projecten en rollen, de planning in dagen en shifts met je team, het planbord en je eigen personeel, dossiers zonder limiet, het paspoort van wie het met je deelt, vaste afspraken, uitvragen, ondertekenen zonder kosten per document, buitenland, collega's die meewerken.
5. **Twee kaarten naast elkaar** voor wie niet als bedrijf inhuurt.

| Kaart | Prijs | Wat erin zit |
|---|---|---|
| Zzp'er | gratis, altijd | werk-paspoort, eigen voorwaarden, klussen en uitvragen, ondertekenen, je eigen dossier per klus. Een crewlid via een leverancier betaalt ook niets |
| Zzp'er met eigen mensen | dezelfde treden, naar je eigen mensen op een shift | alles van de zzp'er en alles van het bedrijf, in hetzelfde account: mensen inhuren voor je eigen klussen en crew leveren aan bedrijven |

6. **De pilot.** Een blok dat zegt dat Kordis tot oktober 2027 met uitgenodigde bedrijven werkt, dat het in die tijd niets kost, en dat daarna de trede geldt die past.
7. **Vragen over de prijs.**

| Vraag | Wat het antwoord moet zeggen |
|---|---|
| Betaal ik per dossier of per zzp'er? | nee, een bedrag per maand naar hoeveel mensen er op een shift staan |
| Wie telt mee in mijn trede? | iedereen met een shift in die maand: zzp'ers, crew via een leverancier, eigen personeel. Niet wie alleen is uitgevraagd, niet wie plant |
| Wat als ik in een maand boven mijn trede kom? | dan die maand de trede die past. Met een jaarplan alleen het verschil |
| Hoeveel collega's kunnen meewerken? | zoveel als je wilt. Er is geen grens en geen prijs per collega |
| Kan ik maandelijks opzeggen? | ja. Met een jaarplan loopt het tot het einde van het jaar |
| Wat gebeurt er met mijn dossiers als ik opzeg? | ze blijven gratis leesbaar en te exporteren. Je kunt niets nieuws maken |
| Betaalt een zzp'er echt nooit? | nee, ook niet voor ondertekenen |
| Rekenen jullie iets per klus of per uur? | nee, en dat komt er niet |

8. **Afsluiting** met de primaire actie.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| De schuif | de kaart van de trede die past licht op, en de regel eronder noemt haar |
| De knop op een kaart | tijdens de pilot naar A10. Daarna naar C3 met het soort account vooraf gekozen: bedrijf bij de treden, zzp bij de twee andere |

## 5. Standen

- **De treden komen uit de tabel `core_tiers`** (DATABASE 3.4, migratie 0116). De pagina leest ze bij het bouwen. Lukt het ophalen niet, of ontbreekt er een trede, dan toont de pagina de treden uit `site/pricing.ts`, zodat ze nooit leeg zijn. Een test vergelijkt die met de migratie. De teksten hebben een plek voor het bedrag: `{price}` is de laagste trede (ARCHITECTUUR 3.155).
- **Tijdens de pilot** staat blok 6 er. Vanaf oktober verdwijnt het en leiden de knoppen naar registreren.
- **De modules** staan in een eigen blok na de kaarten. Sinds 24-12 zijn het er zes, want Planning hoort bij de kern: elke module met icoon, stand, een regel en € 25 per maand, als link naar haar blok op Functies. Daarboven: je betaalt alleen wat je aanzet. Is een module openbaar, dan komt haar prijs uit `modules`.
- **Per maand of per jaar.** Boven de kaarten staat een schakelaar. Per jaar noemt de korting in procenten: tien maanden voor twaalf is 17%. Beide prijzen staan in dezelfde cel, zodat schakelen niets laat verspringen. Een bedrag breekt nooit: tussen het euroteken en het getal staat een vaste spatie.
- **De modules** staan als rijen met lijnen in twee kolommen, niet als kaarten.

## 6. Gegevens

`core_tiers` en `modules`, gelezen zonder sessie. Van `modules` geeft de policy dan alleen de openbare rijen (DATABASE 3.4 en 10.7).

## 8. Wat verder belangrijk is

- **Wat er aan de gebouwde pagina verandert.** Het blok over modules en het plafond van € 99 verdwijnt. De kaart Opdrachtgever heet Bedrijf. De derde kaart is nieuw. Het antwoord over opzeggen staat er nu.
- **Geen plafond en geen korting**, behalve het jaarplan. Geen kaart wordt aangeraden: alleen de schuif van de bezoeker kiest er een.
- **De prijs van een module staat er al voor de module openbaar is.** Besloten op 19-12 door Pascal (punt 4 hieronder).
- **De derde kaart heet niet hoofdopdrachtnemer.** Dat woord kent niemand. Sinds 30-12 heet hij Zzp'er met eigen mensen, zoals in de proef, en zegt hij wat je doet: zelf mensen inhuren of crew leveren.

## 9. Besloten op 19-12

1. **De prijs staat er ook tijdens de pilot.** Een pilotbedrijf moet weten wat het daarna kost.
2. **Geen grens aan het aantal collega's.**
3. **Het jaarplan wordt vanaf oktober 2027 meteen aangeboden.**
4. **De modules staan met hun prijs op Prijzen**, ook voor ze openbaar zijn, en het jaarplan heeft een schakelaar met de korting in een badge. Dit vervangt de regel dat een module pas met prijs verschijnt als ze openbaar is.

## 10. Besloten op 24-12

1. **Planning hoort bij de kern** (MASTERPLAN besluit 33). De kaart Bedrijf noemt de planning bij wat erin zit, en Planning staat niet meer in het blok met modules.
2. **De kern kost € 49,50 per maand.** Het jaar blijft twaalf maanden voor de prijs van tien: € 495. De zzp'er die zelf inhuurt betaalt na zijn tien gratis dossiers hetzelfde bedrag.

## 11. Besloten op 30-12

1. **De kern in drie treden** (MASTERPLAN besluit 38): Klein € 29 tot 10 mensen, Midden € 79 tot 50, Groot € 149 daarboven. Mee telt iedereen met een shift in die maand.
2. **De zzp'er met eigen mensen betaalt dezelfde treden**, vanaf het begin. De tien gratis dossiers vervallen. In de app blijven ze tot het afrekenen er is (ARCHITECTUUR 3.155).
3. **Het jaarplan is een trede voor een jaar.** Een maand boven de trede kost alleen het verschil.
4. **Besluit 10.2 vervalt** voor het bedrag: de kern kost niet meer € 49,50 voor iedereen.

## Klaar wanneer

De treden op de pagina zijn gelijk aan `core_tiers` of aan de terugval die een test met de migratie vergelijkt, de schuif licht de trede op die past, elke module heeft haar prijs, en de vragen over wie meetelt en over opzeggen hebben een antwoord.
