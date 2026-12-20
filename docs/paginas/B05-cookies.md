# B5 Cookies

**Gebouwd bij V.16 (20-12-2026).** De tekst staat in `content/juridisch/cookies.md`, sinds V.17 versie pilot 0.2, sinds het nalopen na V.18 versie pilot 0.3 (genummerde kopjes), met de gegevens uit `content/juridisch/gegevens.yaml`. Wat er bij de bouw is besloten, staat in ARCHITECTUUR 3.30.

| | |
|---|---|
| Route | `/cookies` |
| Voor wie | een bezoeker die wil weten wat de site op zijn apparaat bewaart |
| Fase | V |
| Flows | SI-5 |

## 1. Functie

Zeggen wat Kordis op je apparaat bewaart en waarom. Het doel is dat deze pagina kort kan blijven: Kordis bewaart alleen wat nodig is om te werken, en volgt niemand.

## 3. Wat erop staat

1. **Kop.** Titel en datum.
2. **In een zin:** Kordis gebruikt geen cookies om je te volgen en deelt niets met adverteerders.
3. **Wat er wel wordt bewaard**, als tabel.

| Wat | Waarvoor | Hoe lang |
|---|---|---|
| Je keuze voor licht of donker, in de opslag van je browser | zodat de site eruitziet zoals je hem instelde | tot je hem wist |
| Waar je was op een pagina, in de opslag van je browser voor dit tabblad | zodat Terug je weer op dezelfde plek brengt | tot je het tabblad sluit |

Dit is de tabel van nu (nagelopen bij V.18; de tekst is versie pilot 0.3). Later komen er rijen bij, elk in een nieuwe versie: je taal zodra er een tweede taal is, je sessie bij het inloggen vanaf M0, en de eigen cookies van de betaaldienst op zijn eigen pagina.

4. **Hoe je het wist**, in een zin.

## 5. Standen

- **Geen.** Vaste tekst.

## 8. Wat verder belangrijk is

- **Geen cookiemelding, zolang dit klopt.** Wat strikt nodig is voor een dienst waar de bezoeker om vraagt, vereist geen toestemming. Dat scheelt de bezoeker een klik en past bij wat Kordis wil zijn. Het geldt alleen zolang we niets toevoegen dat volgt.
- **Elke nieuwe dienst op de site is een vraag aan deze pagina.** Lettertypen van een andere partij, een ingesloten video, een kaart, een meetdienst, bescherming tegen misbruik op het formulier: elk daarvan kan een cookie zetten of een adres doorgeven. Daarom staan de lettertypen op onze eigen server en gebruikt het formulier op A10 geen dienst van buiten.
- **De tabel moet kloppen met wat de browser laat zien.** Voor livegang lopen we de site na in een schone browser en leggen de lijst ernaast.

## 9. Besloten op 19-12 (vervallen op 20-12, zie hoofdstuk 10 en ARCHITECTUUR 3.31)

1. **We meten bezoek, en de site is klaar voor de privacyregels, met of zonder cookies.** Cookies mogen. Hoe we dat hebben uitgewerkt:

| Stap | Wat |
|---|---|
| Bij livegang | een meetdienst zonder cookies, die in Europa draait en geen personen volgt. Er is dan geen melding nodig, en deze pagina noemt de dienst |
| Voorbereid in de code | een toestemmingsmelding als bouwsteen, die uit staat zolang er niets is dat toestemming vraagt |
| Zodra er iets bijkomt dat een cookie zet of volgt | de melding gaat aan, de tabel op deze pagina krijgt een rij, en de privacyverklaring noemt de dienst |

Als de melding aan gaat, gelden deze regels:

- **Niets laadt voor de keuze.** Een script dat meet of volgt, start pas na een ja.
- **Weigeren is even makkelijk als accepteren.** Twee knoppen, even groot, op de eerste laag.
- **Per doel te kiezen**, en de keuze is op deze pagina altijd te wijzigen.
- **De keuze wordt onthouden** in de browser, en niet opnieuw gevraagd bij elk bezoek.
- **Geen vinkjes die al aan staan.**

## 10. Bijgesteld op 19-12: meten met cookies, en dat meteen duidelijk maken (vervallen op 20-12)

Jullie kiezen voor meten met cookies, met een duidelijke melding vanaf de eerste dag. Daarmee wijzigt wat hierboven staat op drie punten:

- **De melding staat aan vanaf livegang.** De regels uit hoofdstuk 9 gelden: niets laadt voor de keuze, weigeren is even makkelijk als accepteren, de keuze is altijd te wijzigen.
- **De tabel in hoofdstuk 3 krijgt twee rijen erbij**: de cookies van de meetdienst, met doel en bewaartermijn, en de cookie die de keuze onthoudt.
- **De zin bovenaan de pagina wordt:** Kordis gebruikt cookies om bezoek aan de site te meten, alleen als je daar ja op zegt. Wij delen niets met adverteerders.

De app zelf, achter het inloggen, meet niet met deze dienst. Daar staan gegevens van anderen.

**Besloten op 20-12: geen meetdienst en geen cookies.** In plaats van Matomo Cloud tellen we zelf, in Supabase, zonder iets op het apparaat te bewaren (ARCHITECTUUR 3.31). Daarmee vervallen de drie punten hierboven: er komt geen melding, de tabel krijgt geen rijen erbij, en de zin bovenaan blijft dat Kordis geen cookies gebruikt om je te volgen.

## Klaar wanneer

Een schone browser laat na een bezoek aan elke pagina van de site niets anders zien dan wat in de tabel staat.
