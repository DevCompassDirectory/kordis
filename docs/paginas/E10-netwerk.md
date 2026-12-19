# E10 Netwerk

| | |
|---|---|
| Route | `/netwerk` |
| Voor wie | eigenaar en planner. Een projectleider ziet de mensen op zijn eigen projecten |
| Fase | M2 voor het netwerk en de afspraken, M3 voor beschikbaarheid |
| Flows | KE-9, KE-11, KE-22 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

De mensen waar het bedrijf mee werkt. Hier nodigt het iemand uit om kennis te maken, ziet het met wie een vaste afspraak is, en kijkt het wie in een periode beschikbaar is.

## 3. Wat erop staat

1. **Kop** met de knop Iemand uitnodigen.
2. **Zoeken en filteren:** op naam, op groep, op een soort certificaat, en op beschikbaar in een periode.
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

5. **Uitnodigingen** die open staan, verstuurd en gekregen.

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
- **De relatie is beeindigd.** Onder een filter Eerder.
- **Laden en mislukt** volgens de leeswijzer.

## 6. Gegevens

`connections`, `connection_groups` met hun leden, `standing_agreements`, de kaarten, `profile_certificates` voor wie deelt, `network_availability` (DATABASE 5.8, 5.9 en 9.1).

## 7. Wie wat mag

Het bedrijf ziet van iemand in zijn netwerk de kaart. Het paspoort alleen als de persoon het deelt, of tijdens een klus. Beschikbaarheid alleen als ja of nee per dag, nooit de reden en nooit bij wie hij dan werkt.

## 8. Wat verder belangrijk is

- **Geen zoeken buiten het netwerk.** Kordis is geen marktplaats en wijst geen mensen toe. Er is geen lijst van alle zzp'ers.
- **Geen uitkomst van een dossier bij een persoon.** Nooit een label op iemand.
- **Geen prijs in de lijst.** De prijs staat bij de afspraak, op E12.
- **Favorieten, eigen notities en beoordelingen** komen met Planning. In de kern zijn er groepen.
- **Een groep is van het bedrijf.** De persoon weet niet in welke groep hij staat.
- **Tijdens de pilot** kan het bedrijf iedereen uitnodigen. Een zzp'er die een uitnodiging krijgt, kan een account maken.

## Klaar wanneer

Een planner vindt in zijn netwerk wie er in een week in juni gevraagd kan worden en wie een hoogwerkercertificaat deelt, en ziet nergens waarom iemand niet kan.
