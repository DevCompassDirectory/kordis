# B5 Cookies

**Gebouwd bij V.16 (20-12-2026).** De tekst staat in `content/juridisch/cookies.md`, versie pilot 0.1, met de gegevens uit `content/juridisch/gegevens.yaml`. Wat er bij de bouw is besloten, staat in ARCHITECTUUR 3.30.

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
| Je keuze voor licht of donker | zodat de site eruitziet zoals je hem instelde | tot je hem wist |
| Je taal | zodra er een tweede taal is | tot je hem wist |
| Je sessie | zodat je ingelogd blijft, vanaf M0 | tot je uitlogt of de sessie verloopt |
| Betalen | de betaaldienst zet eigen cookies op zijn eigen pagina, vanaf oktober 2027 | zie de betaaldienst |

4. **Hoe je het wist**, in een zin.

## 5. Standen

- **Geen.** Vaste tekst.

## 8. Wat verder belangrijk is

- **Geen cookiemelding, zolang dit klopt.** Wat strikt nodig is voor een dienst waar de bezoeker om vraagt, vereist geen toestemming. Dat scheelt de bezoeker een klik en past bij wat Kordis wil zijn. Het geldt alleen zolang we niets toevoegen dat volgt.
- **Elke nieuwe dienst op de site is een vraag aan deze pagina.** Lettertypen van een andere partij, een ingesloten video, een kaart, een meetdienst, bescherming tegen misbruik op het formulier: elk daarvan kan een cookie zetten of een adres doorgeven. Daarom staan de lettertypen op onze eigen server en gebruikt het formulier op A10 geen dienst van buiten.
- **De tabel moet kloppen met wat de browser laat zien.** Voor livegang lopen we de site na in een schone browser en leggen de lijst ernaast.

## 9. Besloten op 19-12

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

## 10. Bijgesteld op 19-12: meten met cookies, en dat meteen duidelijk maken

Jullie kiezen voor meten met cookies, met een duidelijke melding vanaf de eerste dag. Daarmee wijzigt wat hierboven staat op drie punten:

- **De melding staat aan vanaf livegang.** De regels uit hoofdstuk 9 gelden: niets laadt voor de keuze, weigeren is even makkelijk als accepteren, de keuze is altijd te wijzigen.
- **De tabel in hoofdstuk 3 krijgt twee rijen erbij**: de cookies van de meetdienst, met doel en bewaartermijn, en de cookie die de keuze onthoudt.
- **De zin bovenaan de pagina wordt:** Kordis gebruikt cookies om bezoek aan de site te meten, alleen als je daar ja op zegt. Wij delen niets met adverteerders.

De app zelf, achter het inloggen, meet niet met deze dienst. Daar staan gegevens van anderen.

**De dienst: Matomo.** Matomo heeft een gratis versie: de software is open en je zet hem op een eigen server. De gegevens blijven dan helemaal bij jullie. Er zijn twee manieren:

| | Kosten | Wat het vraagt |
|---|---|---|
| Matomo op een eigen server | de software is gratis. De server kost een paar euro per maand | een server met PHP en een database, die jullie zelf bijwerken en beveiligen. Een extra systeem om te onderhouden naast de app |
| Matomo Cloud | vanaf ongeveer € 29 per maand | niets. Matomo draait het, in Europa |

Besloten op 19-12: Matomo Cloud. Overstappen naar een eigen server kan later, als het bezoek dat rechtvaardigt. Matomo Cloud is daarmee een dienst die in de privacyverklaring (B2) en in de tabel op deze pagina staat, met waar de gegevens worden bewaard.

**De melding zelf** bouwen we als eigen bouwsteen, in de stijl van de site. Een kant-en-klare toestemmingsdienst is daarvoor niet nodig bij een enkele meetdienst. Komen er later meer diensten bij, dan kan een dienst als Cookiebot of CookieYes het overnemen.

## 11. Open punten

1. **Bij het aanmaken van het account bij Matomo:** kies de opslag in Europa, zet het anonimiseren van adressen aan, en leg de namen en bewaartermijnen van de cookies vast voor de tabel in hoofdstuk 3.
2. **Het overzicht van de routes**, ter naslag. Er zijn twee routes, allebei met een kant-en-klare dienst die je met een regel code toevoegt.

| Route | Wat je toevoegt | Melding nodig | Voorbeelden |
|---|---|---|---|
| A. Meten zonder cookies | een script van de meetdienst | in de regel niet | Plausible, Simple Analytics, Fathom, Umami, Matomo in de stand zonder cookies |
| B. Meten met cookies | een script van een toestemmingsdienst, en daarachter de meetdienst | ja, en bezoekers die weigeren tel je niet | Cookiebot, CookieYes of iubenda, met bijvoorbeeld Google Analytics |

Ons voorstel is route A, met Plausible of Simple Analytics: beide bewaren de gegevens in de Europese Unie, er is een script en geen melding, en je ziet alle bezoekers in plaats van alleen wie ja zei. De prijzen liggen rond een tot twee tientjes per maand en veranderen vaak. Kijk op de prijspagina voor je kiest.

Twee kanttekeningen. Zonder cookies meten is geen wettelijke vrijstelling op zich: je blijft zelf verantwoordelijk voor de grondslag, en dat hoort bij het consult met de jurist, zeker omdat de onderneming in Duitsland zit. En route B kan altijd later: de melding ligt als bouwsteen klaar.

## Klaar wanneer

Een schone browser laat na een bezoek aan elke pagina van de site niets anders zien dan wat in de tabel staat.
