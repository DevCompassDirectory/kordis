# E10 Netwerk

| | |
|---|---|
| Route | `/netwerk` |
| Voor wie | eigenaar en planner. Een projectleider ziet de mensen op zijn eigen projecten |
| Fase | M2 voor het netwerk en de afspraken, M3 voor beschikbaarheid. Planning voegt tabs, favorieten, notities en crew-leveranciers toe in stap P.2 |
| Flows | KE-9, KE-11, KE-22 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

De mensen waar het bedrijf mee werkt. Hier nodigt het iemand uit om kennis te maken, ziet het met wie een vaste afspraak is, en kijkt het wie in een periode beschikbaar is.

## 3. Wat erop staat

1. **Kop** met de knop Iemand uitnodigen.
2. **Zoeken en filteren:** op naam, op groep, op een soort certificaat, en op beschikbaar in een periode. Sinds de herziening van de opmaak (26-12) staat dit in de FilterBar (COMPONENTS 4.12): het zoekveld en een knop Filter met een paneel, met Crew-leveranciers als vinkje. De stand staat in het adres (`?zoek=`, `?groep=`, `?certificaat=`, `?periode.van=`, `?periode.tot=`, `?leveranciers=1`).
3. **Groepen**, als tabs of labels: de vaste groepen die het bedrijf zelf maakt, bijvoorbeeld Riggers of Vaste ploeg.
4. **De lijst.** Per persoon:

| Onderdeel | Opmerking |
|---|---|
| Naam en onderneming | uit de kaart |
| De afspraak | geen, in gesprek, wacht op handtekening, getekend. Bij meer afspraken het aantal |
| Paspoort | of hij het met het bedrijf deelt |
| Certificaten | alleen als hij deelt: een teken als er iets verloopt |
| Laatste klus | wanneer |
| Beschikbaar | alleen als er een periode is gekozen: ja of nee |

5. **Uitnodigingen** die open staan, verstuurd en gekregen, in een kaart met het aantal boven de lijst.

Sinds de herziening van de opmaak (26-12): personen en crew-leveranciers staan in een lijst met dezelfde kolommen, elk met een avatar voor de naam en de onderneming en de plaats op de regel eronder. Een filter op groep of certificaat laat de leveranciers weg: die hebben geen groepen en geen certificaten. Een lege lijst staat in een kaart, zonder tweede knop Iemand uitnodigen. De zin voor een projectleider staat onder de kop. Vanaf 980 pixels breed heeft de lijst een kolom per waarde, met koppen (ronde twee: ook met alle zes kolommen, dan loopt een korte waarde zoals Deelt zijn paspoort soms door op een tweede regel in zijn eigen kolom; een datum blijft heel): Naam, Paspoort, Afspraak, Laatste klus, Groepen en, met een periode, Beschikbaar. Onder Laatste klus staat dan alleen de datum. Groepen staat er alleen als het bedrijf groepen heeft, Afspraak niet voor een projectleider. Elke kolom krijgt een deel van de ruimte na de naam, zodat de kolommen op dezelfde plek blijven bij elk filter; een lange waarde loopt door op een tweede regel in zijn eigen kolom. Onder 980 pixels staan de waarden onder de naam, een per regel en ingesprongen met de avatar, zoals op een telefoon, elk met wat het is (Laatste klus: 18-01-2027). Een lege waarde laat geen regel open. Wat beschikbaar betekent, staat als een rustige regel direct boven de lijst, zoals op E12. Open uitnodigingen hebben dezelfde avatar als de andere rijen.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Iemand uitnodigen | naam en e-mailadres, en als hij wil de afspraak zoals besproken. `invite-connection`. De ander krijgt de link naar D5 |
| Een persoon openen | naar E12 |
| Een groep maken, iemand in een groep zetten | voor het bedrijf zelf. De persoon ziet de groep niet |
| Mensen selecteren en uitvragen | naar E14 met deze mensen als ontvangers |
| Een uitnodiging van een zzp'er accepteren | zoals op D5 |

## 5. Standen

- **Leeg.** De uitleg: hier staan de mensen waar je mee werkt. Iemand komt in je netwerk door kennis te maken, of doordat hij een klus van je accepteert. Met de knop.
- **Filter op beschikbaar.** Wie niets heeft ingevuld en geen klus heeft, telt als beschikbaar. De pagina zegt dat beschikbaar betekent: je kunt hem vragen.
- **Filter op een certificaat.** Toont alleen wie zijn paspoort deelt. De pagina zegt hoeveel mensen niet delen en dus niet in de uitkomst zitten.
- **Projectleider.** Alleen de mensen op zijn eigen projecten, zonder de afspraken.
- **De relatie is beeindigd.** Onder Eerder, ingeklapt met het aantal, met de dag waarop hij eindigde.
- **Laden en mislukt** volgens de leeswijzer.

## 6. Gegevens

`connections`, `connection_groups` met hun leden, `standing_agreements`, de kaarten, `profile_certificates` voor wie deelt, `network_availability` (DATABASE 5.8, 5.9 en 9.1).

## 7. Wie wat mag

Het bedrijf ziet van iemand in zijn netwerk de kaart. Het paspoort alleen als de persoon het deelt, of tijdens een klus. Beschikbaarheid alleen als ja of nee per dag, nooit de reden en nooit bij wie hij dan werkt.

## 8. Wat verder belangrijk is

- **Geen zoeken buiten het netwerk.** Kordis is geen marktplaats en wijst geen mensen toe. Er is geen lijst van alle zzp'ers.
- **Geen uitkomst van een dossier bij een persoon.** Nooit een label op iemand.
- **Geen prijs in de lijst.** De prijs staat bij de afspraak, op E12.
- **Favorieten, eigen notities en terugblikken** komen met Planning, zie hoofdstuk 10. De groepen blijven zoals ze zijn.
- **Een groep is van het bedrijf.** De persoon weet niet in welke groep hij staat.
- **Tijdens de pilot** kan het bedrijf iedereen uitnodigen. Een zzp'er die een uitnodiging krijgt, kan een account maken.

## 10. Met Planning (P.2, 24-12)

**Netwerk krijgt tabs.**

| Tab | Route | Wat erin staat | Voor wie |
|---|---|---|---|
| Netwerk | `/netwerk` | de mensen en crew-leveranciers waar het bedrijf mee werkt, zoals nu | eigenaar en planner. Een projectleider de mensen op zijn eigen projecten |
| Eigen personeel | `/netwerk/personeel` | de medewerkers met hun rollen (J6) | eigenaar en planner |
| Afspraken met crew-leveranciers | `/netwerk/afspraken` | de vaste afspraken met leveranciers (J10) | eigenaar en planner |

Een projectleider ziet geen tabs, alleen de lijst zoals nu. `personeel` en `afspraken` zijn vaste woorden naast `/netwerk/:id` (E12); het id van een relatie is nooit zo'n woord.

**Favorieten.** Bij elke persoon een markering Favoriet, voor het hele bedrijf, zoals een groep. Een filter Favorieten bij zoeken en filteren. De volgorde blijft die van de naam: een favoriet komt niet bovenaan. De persoon weet niet dat hij favoriet is. Markeren kan in de lijst en op E12, door eigenaar en planner.

**Een eigen notitie** staat op de pagina van de persoon (E12). In de lijst staat alleen een teken dat er een notitie is.

**Crew-leveranciers als bedrijven in het netwerk.** Een crew-leverancier staat in de lijst als bedrijf: de naam, de plaats, het woord Crew-leverancier en de stand van de afspraak met hem (J10). Paspoort, certificaten, laatste klus en beschikbaarheid staan er niet bij: die horen bij een persoon. Een filter Crew-leveranciers. Hij komt in het netwerk met Leverancier toevoegen in de tab Afspraken met crew-leveranciers (J10). Openen gaat naar zijn afspraak in J10. Favoriet en een eigen notitie zijn er voor personen; bij een leverancier is er de opmerking bij de afspraak (J10).

**Terugblikken** (J9) staan niet in de lijst. Ze staan bij de persoon (E12), zonder optelling. Er is geen filter op terugblikken.

**Gegevens.** Nieuw in stap P.4, de naam is een voorstel: `connection_notes`, met per relatie de favoriet, de notitie, wie hem het laatst wijzigde en wanneer, alleen te lezen en te schrijven door eigenaar en planner van het bedrijf. DATABASE (bij wat er niet in zit) zegt dat favorieten en notities kolommen op `connections` worden. Dat kan niet: de zzp'er leest zijn eigen rij in `connections`, en de beveiliging werkt per rij, niet per kolom. De relatie met een crew-leverancier staat in `supplier_connections` (J10); de lijst leest beide.

## Klaar wanneer

Een planner vindt in zijn netwerk wie er in een week in juni gevraagd kan worden en wie een hoogwerkercertificaat deelt, en ziet nergens waarom iemand niet kan.
