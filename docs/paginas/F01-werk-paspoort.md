# F1 Werk-paspoort

| | |
|---|---|
| Route | `/paspoort` |
| Voor wie | de zzp'er. Ook een medewerker of collega heeft er een, voor zijn certificaten |
| Fase | M1. Nieuw |
| Flows | KE-2, KE-3, KE-4, KE-7, KE-18, KE-22 |

## 1. Functie

Het startpunt van de zzp'er en de plek waar hij alles over zichzelf als vakman en ondernemer een keer bijhoudt. Wat hier staat, hoeft hij bij geen enkele klus opnieuw aan te leveren. Hij ziet hier ook in een oogopslag of er iets van hem gevraagd wordt.

## 2. Hoe je hier komt en waar je heen gaat

Na het inloggen, uit het menu, of van de lijst met wat er nog nodig is bij een klus (D2, F4). Vanaf hier naar de intake (F2), de voorwaarden (F6) en de instellingen van de onderneming (H2).

## 3. Wat erop staat

1. **Kop.** Zijn naam, de naam van zijn onderneming, en een regel over hoe compleet het paspoort is, in woorden: wat er nog ontbreekt.
2. **Wat aandacht vraagt.** Alleen als er iets is: een certificaat dat verloopt, een intake die verlopen is, een klus die op hem wacht. Elke regel met zijn knop.
3. **Certificaten.** Een lijst, gegroepeerd per groep (veiligheid, hoogte, materieel, vervoer en zo verder). Per certificaat de soort, wie het uitgaf, de vervaldatum en de stand: geldig, verloopt binnenkort, verlopen, of geen vervaldatum. De knop Certificaat toevoegen.
4. **Ondernemer.** De stand van de intake: ingevuld op welke datum, geldig tot wanneer. KvK-nummer met of het is gecontroleerd. De knop naar de intake (F2).
5. **Verzekeringen.** Per verzekering de soort, de verzekeraar en de vervaldatum. De knop Verzekering toevoegen.
6. **Mijn voorwaarden.** De prijs en de hoofdpunten in twee regels, met de knop naar F6. Of, als ze er nog niet zijn, de uitnodiging om ze vast te leggen.
7. **Met wie ik mijn paspoort deel.** De opdrachtgevers in zijn netwerk, elk met een schakelaar.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Certificaat toevoegen | een venster: de soort uit de lijst, of Anders met een eigen naam. Wie het uitgaf, het nummer, de datum van afgifte, de vervaldatum en het bestand. De vervaldatum is vooraf ingevuld op wat bij de soort gebruikelijk is, en te wijzigen |
| Een certificaat vernieuwen | het nieuwe komt erbij, het oude gaat naar het archief. Niets wordt overschreven |
| Een certificaat bekijken of verwijderen | bekijken opent het bestand. Verwijderen vraagt een bevestiging en kan niet als het certificaat in een vastgelegd dossier is gebruikt: dan gaat het naar het archief |
| Verzekering toevoegen | soort, verzekeraar, polisnummer, verzekerd bedrag, vervaldatum, bestand |
| Delen aan of uit | `set_passport_sharing` voor dat ene bedrijf. De pagina zegt wat het bedrijf daarna ziet |

## 5. Standen

- **Leeg.** Een nieuw account. De pagina legt in drie stappen uit wat het paspoort is en begint bij het eerste certificaat. Wie via een klus binnenkwam, ziet bovenaan wat die klus van hem vraagt.
- **Laden en mislukt** volgens de leeswijzer.
- **Een upload mislukt.** De melding zegt waarom: te groot, verkeerd soort bestand, geen verbinding. Wat is ingevuld blijft staan.
- **Een medewerker of collega.** Alleen de blokken Kop en Certificaten. Geen intake, geen voorwaarden, geen verzekeringen: die horen bij een onderneming.
- **Een zzp'er die zelf inhuurt.** Dezelfde pagina. Zijn projecten staan in het menu.

## 6. Gegevens

`profile_certificates` met `certificate_types`, `certificate_status`, `profile_intakes`, `org_insurances`, `own_terms`, `connections` (DATABASE hoofdstuk 4, 5.8 en 5.9). Bestanden in de opslag onder zijn eigen map.

## 7. Wie wat mag

De zzp'er ziet en wijzigt alles. Een bedrijf ziet het paspoort alleen als de zzp'er het met dat bedrijf deelt, of tijdens een klus die hij heeft geaccepteerd, en dan alleen wat die klus nodig heeft. De antwoorden van de intake ziet een bedrijf bij de twee vragen over ondernemerschap in het dossier. Zijn voorwaarden ziet alleen wie ze van hem aangeboden kreeg.

## 8. Wat verder belangrijk is

- **Compleet in woorden, niet in procenten.** Een percentage nodigt uit tot vullen om het vullen. De pagina zegt wat er ontbreekt en waarvoor het nodig is.
- **Bij delen staat precies wat de ander ziet.** De schakelaar is het belangrijkste onderdeel voor het vertrouwen van de zzp'er. Uitzetten werkt meteen, behalve voor een lopende klus.
- **Anders is een volwaardige keuze.** Wie Anders kiest, krijgt geen melding dat het niet meetelt. Wel dat een bedrijf dat een bepaalde soort vraagt, dit niet vanzelf herkent.
- **Kordis keurt geen certificaat goed.** De pagina toont wat de zzp'er heeft geupload. Of het echt en geldig is, beoordeelt het bedrijf.
- **Geen foto en geen cv.** Het paspoort is geen profiel om jezelf te verkopen. Beoordelingen komen later met Planning.
- **Op een telefoon.** Een certificaat toevoegen moet kunnen met een foto vanuit de camera.
- **Welke bestanden.** Pdf, jpg en png, tot een grens die we bij de opslag vastleggen.

## 9. Open punten

1. **De groepen en soorten certificaten** wachten op jullie controle van DOSSIER 6.2.

Besloten op 19-12: een bedrijf dat het paspoort mag zien, ziet ook het bestand van een certificaat. Een bestand is hooguit tien megabyte.

## Klaar wanneer

Een zzp'er voegt op zijn telefoon een certificaat toe met een foto, ziet daarna wat er nog ontbreekt voor zijn klus, en kan per opdrachtgever zien en bepalen of die zijn paspoort ziet.
