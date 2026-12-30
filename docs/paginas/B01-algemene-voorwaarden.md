# B1 Algemene voorwaarden

**Gebouwd bij V.16 (20-12-2026).** De tekst staat in `content/juridisch/voorwaarden.md`, versie pilot 0.1, met de gegevens uit `content/juridisch/gegevens.yaml`. Wat er bij de bouw is besloten, staat in ARCHITECTUUR 3.30.

| | |
|---|---|
| Route | `/voorwaarden` |
| Voor wie | iedereen die een account maakt, en later iedereen die betaalt |
| Fase | V voor de pagina, de tekst in twee stappen: een pilotversie voor april 2027, de definitieve versie na de jurist in oktober 2027 |
| Flows | SI-5 |

## 1. Functie

Vastleggen wat Kordis is en wat niet, en wat gebruiker en Kordis van elkaar mogen verwachten. De belangrijkste zin is de grens: Kordis is een hulpmiddel om afspraken vast te leggen, geen adviseur en geen beoordelaar.

## 2. Hoe je hier komt en waar je heen gaat

Uit de voettekst, en uit het vinkje bij registreren (C3) en bij het afsluiten van een abonnement.

## 3. Wat erop staat

1. **Kop.** Titel, versie en de datum waarop deze versie ingaat.
2. **In het kort.** Vijf of zes punten in gewone taal, met erbij dat de volledige tekst eronder geldt.
3. **De volledige tekst**, met genummerde artikelen en een inhoudsopgave die meeloopt. Op een telefoon staat Op deze pagina dicht boven de tekst en klapt open (O.28).
4. **Eerdere versies**, als link per versie.

Wat de tekst moet regelen:

| Onderwerp | Wat erin moet |
|---|---|
| Wie wij zijn | Meers EventSupport, handelend onder de naam Kordis |
| Wat Kordis is | een hulpmiddel om vast te leggen. Geen advies, geen beoordeling, geen bemiddeling, geen garantie over de uitkomst van een controle |
| Wie verantwoordelijk is | de gebruiker voor wat hij invult en voor zijn eigen oordeel |
| Het account | een persoon, een account. Meerdere ondernemingen kan |
| Crew leveren | de leverancier is de opdrachtgever van zijn crew en eindverantwoordelijk; Kordis is geen partij tussen hem, zijn crew en het bedrijf; een crewlid kan met een account voor twee leveranciers werken en de een ziet de ander niet (O.28) |
| Wat het kost | de drie treden per maand naar het aantal mensen op een shift, wie meetelt, het jaarplan, btw; dat de prijzen nog niet definitief zijn en wij ze op elk moment mogen aanpassen, en dat je de prijs ziet voor je afsluit (ARCHITECTUUR 3.155, 3.163) |
| Opzeggen | per maand. Daarna gratis lezen en exporteren |
| Gegevens | van wie de gegevens zijn, verwijzing naar B2 en B4 |
| Ondertekenen | wat een handtekening in Kordis is en wat het bewijsblad vastlegt |
| Beschikbaarheid | wat we doen bij storing, zonder een belofte die we alleen niet waar kunnen maken |
| Aansprakelijkheid | de grens |
| Wijzigingen | hoe en wanneer we nieuwe voorwaarden aankondigen |
| Recht en rechter | zie open punt 2 |

## 5. Standen

- **Tijdens de pilot** staat hier de pilotversie. Bovenaan een regel dat Kordis in een besloten pilot draait, dat het gebruik gratis is, en dat de definitieve voorwaarden volgen voor er betaald wordt.
- **Een nieuwe versie.** Wie is ingelogd en de nieuwe versie nog niet heeft geaccepteerd, krijgt dat in de app gevraagd, niet hier.

## 6. Gegevens

De tekst is een bestand in de code, met een versienummer. Wat een gebruiker heeft geaccepteerd, staat in `legal_acceptances` met dat versienummer (DATABASE 3.6).

## 8. Wat verder belangrijk is

- **De versie op de pagina en de versie in `legal_acceptances` moeten dezelfde zijn.** Een wijziging van de tekst zonder nieuw versienummer mag niet kunnen.
- **De samenvatting belooft niets wat de tekst niet zegt.**
- **Ook een gratis pilot heeft voorwaarden nodig.** Pilotbedrijven zetten echte gegevens van echte mensen in Kordis. De grens van wat Kordis is, moet er vanaf de eerste dag staan.
- **Wij schrijven een opzet, geen juridische tekst.** We zijn geen jurist.

## 9. Open punten

1. **Wie schrijft de pilotversie?** Ons voorstel: wij maken een opzet in gewone taal langs de tabel hierboven, jullie lezen hem, en de jurist maakt er in oktober de definitieve versie van.
2. **Welk recht en welke rechter.** De onderneming is Nederlands en gevestigd in Duitsland, de klanten zitten vooral in Nederland. Dit is een vraag voor de jurist (MASTERPLAN 11.3).
3. **Een aparte pilotafspraak** met elk pilotbedrijf, naast de voorwaarden: wat ze krijgen, wat we van ze vragen, en wat er na oktober gebeurt.

## Klaar wanneer

De pagina toont een tekst met een versienummer, dat nummer wordt vastgelegd bij het maken van een account, en de eerste alinea zegt wat Kordis niet is.
