# F1 Werk-paspoort

| | |
|---|---|
| Route | `/paspoort` |
| Voor wie | de zzp'er. Ook een medewerker of collega heeft er een, voor zijn certificaten |
| Fase | M1. Nieuw. Planning voegt in stap P.2 de terugblikken toe (hoofdstuk 10) |
| Flows | KE-2, KE-3, KE-4, KE-7, KE-18, KE-22, PL-8 |

## 1. Functie

Het startpunt van de zzp'er en de plek waar hij alles over zichzelf als vakman en ondernemer een keer bijhoudt. Wat hier staat, hoeft hij bij geen enkele klus opnieuw aan te leveren. Hij ziet hier ook in een oogopslag of er iets van hem gevraagd wordt.

## 2. Hoe je hier komt en waar je heen gaat

Na het inloggen, uit het menu, of van de lijst met wat er nog nodig is bij een klus (D2, F4). Vanaf hier naar de intake (F2), de voorwaarden (F6) en de instellingen van de onderneming (H2).

## 3. Wat erop staat

1. **Kop.** Boven de titel zijn naam en de naam van zijn onderneming, onder de titel een regel over hoe compleet het paspoort is, in woorden: wat er nog ontbreekt. Certificaat toevoegen is de knop van de pagina: rechtsboven, en op een telefoon in de balk onderaan.
2. **Wat aandacht vraagt.** Alleen als er iets is: een certificaat dat verloopt, een intake die verlopen is, een klus die op hem wacht. Elke regel met zijn knop.
3. **Certificaten.** Een lijst, gegroepeerd per groep (veiligheid, hoogte, materieel, vervoer en zo verder). Per certificaat de soort, de stand met de datum (geldig, verloopt binnenkort, verlopen, of geen vervaldatum) en daaronder wie het uitgaf, met Meer rechts op de regel. Wie het uitgaf staat in de kolom van de tekst, dus op een telefoon boven Meer. Een verzekering heeft op dezelfde plek de verzekeraar, het polisnummer en het bedrag. De kaart heeft geen eigen knop om toe te voegen: dat is de knop van de pagina. Onderaan de kaart de regel dat Kordis niet controleert of een certificaat echt is. Het archief staat als een eigen kaart eronder die openvouwt, met het aantal.
4. **Ondernemer.** De stand van de intake: ingevuld op welke datum, geldig tot wanneer. KvK-nummer met of het is gecontroleerd. De knop naar de intake (F2).
5. **Verzekeringen.** Per verzekering de soort, de verzekeraar en de vervaldatum. De knop Verzekering toevoegen.
6. **Mijn voorwaarden.** De prijs en de hoofdpunten in twee regels, met de knop naar F6. Of, als ze er nog niet zijn, de uitnodiging om ze vast te leggen.
7. **Met wie ik mijn paspoort deel.** De opdrachtgevers in zijn netwerk, elk met een schakelaar.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Certificaat toevoegen | een venster: de soort uit de lijst, of Anders met een eigen naam. Wie het uitgaf naast het nummer, de datum van afgifte naast de vervaldatum, en het bestand. De vervaldatum is vooraf ingevuld op wat bij de soort gebruikelijk is, en te wijzigen. Onderaan rechts Annuleren en Certificaat toevoegen; het venster voor een verzekering heeft de verzekeraar naast het polisnummer en het bedrag naast de vervaldatum. Op een telefoon staan de velden onder elkaar |
| Een certificaat vernieuwen | het nieuwe komt erbij, het oude gaat naar het archief. Niets wordt overschreven |
| Een certificaat bekijken of verwijderen | bekijken opent het bestand. Verwijderen vraagt een bevestiging en kan niet als het certificaat in een vastgelegd dossier is gebruikt: dan gaat het naar het archief |
| Verzekering toevoegen | soort, verzekeraar, polisnummer, verzekerd bedrag, vervaldatum, bestand |
| Delen aan of uit | `set_passport_sharing` voor dat ene bedrijf. De pagina zegt wat het bedrijf daarna ziet |

## 5. Standen

- **Leeg.** Een nieuw account van een zzp'er. De pagina legt in een kaart in drie stappen uit wat het paspoort is en begint bij het eerste certificaat, met de knop in die kaart. Zolang het paspoort leeg is, staat Certificaat toevoegen niet ook nog rechtsboven. Wie via een klus binnenkwam, ziet bovenaan wat die klus van hem vraagt.
- **Laden en mislukt** volgens de leeswijzer.
- **Een upload mislukt.** De melding zegt waarom: te groot, verkeerd soort bestand, geen verbinding. Wat is ingevuld blijft staan.
- **Een medewerker of collega.** Alleen de blokken Kop en Certificaten. Bovenaan de kaart Certificaten staat waarom de rest er voor hem niet staat. Heeft hij nog geen certificaat, dan zegt de kaart dat eerst, met de zin waarom de rest er niet staat als tweede regel in hetzelfde blok, en herhaalt de kop het niet. Geen intake, geen voorwaarden, geen verzekeringen: die horen bij een onderneming.
- **Rollen die je mag doen (28-12, uit de proef).** Bij een medewerker of collega staat naast de certificaten een blok Rollen die je mag doen: per rol van het bedrijf of hij de certificaten heeft die de rol vraagt, met dezelfde regel als Inplannen (J2). Een rol waarvoor iets mist, noemt wat er mist. Bovenaan staan drie tegels: Certificaten, Verloopt binnenkort, en Rollen die je mag doen als aantal van het totaal. Geen groen of oranje: wat mist of bijna verloopt is donker. Zie `docs/ontwerp/proef/bedrijf/paspoort.html`.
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
- **Geen foto en geen cv.** Het paspoort is geen profiel om jezelf te verkopen. Terugblikken staan er alleen als hij dat zelf kiest (hoofdstuk 10).
- **Op een telefoon.** Een certificaat toevoegen moet kunnen met een foto vanuit de camera.
- **Welke bestanden.** Pdf, jpg en png, tot een grens die we bij de opslag vastleggen.
- **Delen met je bedrijf (P.8).** Wie medewerker of crew is bij een bedrijf, krijgt per bedrijf een schakelaar. Aan zien de eigenaar en de planners daar zijn certificaten in Eigen personeel (J6) en Inplannen. Hij alleen zet het aan of uit; het staat standaard uit en gaat vanzelf uit als hij weggaat (ARCHITECTUUR 3.99).

## 9. Open punten

1. **De groepen en soorten certificaten** wachten op jullie controle van DOSSIER 6.2.

Besloten op 19-12: een bedrijf dat het paspoort mag zien, ziet ook het bestand van een certificaat. Een bestand is hooguit tien megabyte.

## 10. Met Planning (P.2, 24-12)

Na een afgeronde klus blikken bedrijf en zzp'er samen terug, op vaste onderdelen (PL-8, J9). De zzp'er kiest of de terugblikken over hem op zijn paspoort staan.

**Wat erop staat**

- **Een nieuw blok, Terugblikken**, na Met wie ik mijn paspoort deel. De terugblikken die hij kreeg, zodra ze zichtbaar zijn: als beiden hebben ingevuld, of na de termijn (J9). Nieuwste eerst. Met een link naar Terugblik (J9), waar ook staat wat hij zelf gaf.
- **De schakelaar Toon op mijn paspoort**, in hetzelfde blok. Hij staat uit tot de zzp'er hem aanzet. Erbij staat precies wie wat ziet, zoals bij delen.
- **Wat aandacht vraagt** (blok 2) krijgt erbij: een terugblik die hij nog kan invullen, met de knop naar J9.

**Wat je er kunt doen**

| Handeling | Wat er gebeurt |
|---|---|
| Toon op mijn paspoort, aan | een bedrijf waarmee hij zijn paspoort deelt, ziet de terugblikken bij zijn paspoort en op zijn pagina in het netwerk (E12) |
| Toon op mijn paspoort, uit | meteen: geen ander bedrijf ziet ze daar nog. Het bedrijf dat een terugblik schreef, ziet die van zichzelf in J9 |

Hij kiest voor alle terugblikken samen, niet per terugblik. Een terugblik aanpassen of weghalen kan hij niet.

**Wat verder belangrijk is**

- **Een terugblik gaat over het werk.** De uitkomst van een dossier staat er nooit bij, ook geen stand van een dossier, geen prijs en geen afspraak (PL-8).
- **Zonder de naam van het bedrijf.** Een ander bedrijf ziet een terugblik zonder de naam van wie hem schreef, zonder project en zonder datum. Zo verraadt het paspoort niet voor wie hij werkte (F5 8).
- **Tijdens een klus** ziet een bedrijf alleen wat die klus nodig heeft (7). Terugblikken horen daar niet bij, tenzij hij zijn paspoort met dat bedrijf deelt en ze toont.
- **Terugblikken tellen nergens mee.** Niet in de volgorde in Inplannen of in het netwerk: die is op naam (J2 8).
- **Geen groen en geen oranje.** Die kleuren horen alleen bij de uitkomst van een dossier.
- **Een medewerker of collega** heeft geen blok Terugblikken: hij heeft geen klus.

**Gegevens**

Nieuw in stap P.4, de namen zijn een voorstel: de terugblikken uit J9 (`reviews`), en `profiles.show_reviews`, standaard uit. De schakelaar is een instelling zonder status en gaat rechtstreeks naar zijn eigen rij, zoals `hold_days` (ARCHITECTUUR 3.82). Een bedrijf leest de terugblikken alleen via een functie (`reviews_for_profile`), die het delen en de schakelaar nakijkt en de naam van het bedrijf, het project en de datum niet teruggeeft.

## Klaar wanneer

Een zzp'er voegt op zijn telefoon een certificaat toe met een foto, ziet daarna wat er nog ontbreekt voor zijn klus, en kan per opdrachtgever zien en bepalen of die zijn paspoort ziet.
