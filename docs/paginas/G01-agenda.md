# G1 Agenda

| | |
|---|---|
| Route | `/agenda` |
| Voor wie | iedereen met een account |
| Fase | M3. Nieuw |
| Flows | KE-9, KE-18 |

## 1. Functie

Laten zien wat er wanneer is. Voor de zzp'er: zijn klussen. Voor het bedrijf: zijn projecten, met wie erop staat. Er is geen aparte agenda om bij te houden: alles wat hier staat, volgt uit de klussen.

## 3. Wat erop staat

1. **Kop** met de maand, vorige en volgende, Vandaag, en een keuze tussen maand, week en lijst.
2. **De kalender.**

| Wie | Wat hij ziet |
|---|---|
| Zzp'er | zijn geaccepteerde klussen als balken, met het project en het bedrijf. Klussen die op zijn antwoord wachten, gestippeld. Dagen die hij in een uitvraag toezegde, als vastgehouden tot een datum. Zijn eigen blokkades |
| Bedrijf | zijn projecten als balken, met het aantal mensen. Klikken toont wie |
| Medewerker | de dagen waarop hij op een project staat |

3. **Voor de zzp'er:** een link naar Beschikbaarheid (F5) en naar Agenda koppelen (H6).

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Een balk openen | naar de klus (F4) of het project (E4) |
| Wisselen van weergave | de keuze wordt onthouden in de browser |

De agenda is om te kijken. Een klus verplaatsen kan hier niet: een verstuurde klus wijzigt nooit.

## 5. Standen

- **Leeg.** Een lege maand, met een regel: hier staan je klussen zodra je er een accepteert, of je projecten zodra je er een maakt.
- **Een zzp'er die zelf inhuurt.** Een schakelaar: Mijn klussen, Mijn projecten, of beide.
- **Twee klussen op dezelfde dag.** Beide staan er. Dat is geen fout: het kan een ochtend en een avond zijn.
- **Projectleider.** Alleen zijn eigen projecten.
- **Op een telefoon** opent de lijst, niet de maand.

## 6. Gegevens

Er is geen tabel voor de agenda. De pagina leest `bookings` en `projects`, voor de zzp'er aangevuld met `availability_blocks` en zijn toezeggingen uit `inquiry_responses` (DATABASE 9.1).

## 7. Wie wat mag

Iedereen zijn eigen agenda. Een bedrijf ziet zijn eigen projecten en de mensen erop. Het ziet nooit de agenda van een zzp'er, alleen beschikbaar of niet (E10).

## 8. Wat verder belangrijk is

- **De agenda kan niet uit de pas lopen** met de klussen, omdat hij eruit wordt afgeleid.
- **Geen prijzen en geen standen van dossiers.**
- **Tijden** komen met de shifts van Planning. In de kern zijn het dagen.

## Klaar wanneer

Een zzp'er ziet op zijn telefoon waar hij volgende week werkt en voor wie, zonder iets te hebben ingevuld.
