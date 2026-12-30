# A22 en A23 Backstage, het blog

| | |
|---|---|
| Routes | A22: `/blog`. A23: `/blog/:slug` |
| Voor wie | bezoekers die via een zoekmachine of een gedeelde link binnenkomen, en gebruikers die willen weten wat er speelt |
| Fase | V voor de pagina's, met vier berichten en vijf uitleg bij livegang. Nieuw, besloten op 19-12. Gebouwd bij V.14 op 20-12. Leren is erin opgegaan: negen artikelen, vijf uitleg en vier berichten (ARCHITECTUUR 3.28) |
| Flows | SI-4 |

Deze twee pagina's staan in KORDIS-PAGINALIJST als A22 en A23. Titels, de lijst voor zoekmachines en de feed: ARCHITECTUUR 3.33 (V.18).

## 1. Functie

Kordis vindbaar maken voor wie op een vraag zoekt, en laten zien dat er iemand achter zit die de sector en de regels volgt. Het blog is de plek voor wat een datum heeft. Leren is de plek voor wat blijft.

| | Leren | Blog |
|---|---|---|
| Wat | uitleg van een regel of een begrip | nieuws, een verandering, een verhaal uit de praktijk, een nieuwe functie |
| Hoe lang houdbaar | tot de regel verandert. Wordt bijgewerkt | een moment in de tijd. Wordt niet bijgewerkt |
| Vorm | antwoord bovenaan, bronnen, controledatum | een verhaal met een datum en een schrijver |
| Vanuit de app | ja, achter een vraagteken | nee |

Een bericht dat een regel uitlegt, verwijst naar het artikel in Leren. Zo staat de uitleg op een plek en veroudert hij niet in tien berichten.

## 2. Categorieen

Besloten op 19-12: het blog is ingedeeld in categorieen. Een bericht heeft er een.

| Categorie | Waarover | Voorbeeld |
|---|---|---|
| Handige tips | hoe je iets in de praktijk aanpakt | hoe je een vaste afspraak opzet die je niet elke klus opnieuw hoeft te bespreken |
| Overheid | wat de Belastingdienst en andere instanties doen en zeggen | wat er bij een bedrijfsbezoek wordt gevraagd |
| Wetgeving | wat er verandert in de regels | wat het rechtsvermoeden betekent voor een dagprijs, zodra het bedrag officieel is |
| Uit de praktijk | verhalen uit de sector | hoe een opbouw met twaalf zzp'ers er op papier uitziet |
| Nieuw in Kordis | wat er is bijgekomen, alleen wat er echt is | |
| Leren | geen categorie van berichten, maar de ingang naar de artikelen in Leren (A16) | |

Overheid en Wetgeving liggen dicht bij elkaar. Blijkt na een paar maanden dat berichten steeds in beide passen, dan voegen we ze samen tot Wet en overheid.

## 3. Wat erop staat

**A22, het overzicht**

1. Titel en een zin.
2. Het nieuwste bericht groot, als witte kaart met een beeld: het venster van zijn voorbeeld uit de app, of anders een getekend beeld in paars en grijs. Op een telefoon zonder beeld, zodat de titel bovenaan staat. De rest als rijen onder een lijn, zonder beeld: categorie, titel, een zin, datum en leestijd (O.27, ARCHITECTUUR 3.162).
3. De categorieen als rij van rustige pills bovenaan, die niet breken en op een telefoon opzij schuiven. Het zoeken staat eronder, naast het aantal. De nieuwsbrief is een Tint-vlak onder de lijst. Een categorie zonder berichten staat er niet. Leren staat in dezelfde rij en leidt naar A16.
4. Het formulier voor de nieuwsbrief.

**A23, een bericht**

1. Titel, datum, schrijver en leestijd.
2. De tekst, met tussenkoppen.
3. Bij elke bewering over regels een bron, en een verwijzing naar het artikel in Leren.
4. Onderaan: verwante berichten, en de primaire actie van de site.
5. Bij een bericht over regels dat ouder is dan een half jaar: een regel bovenaan dat de regels kunnen zijn veranderd, met de link naar Leren.

## 5. Standen

- **Een bericht bestaat niet.** De pagina Niet gevonden (I1), met een link naar het overzicht.
- **Minder dan drie berichten.** Het blog staat dan niet in het menu.

## 6. Gegevens

Bestanden in de code, net als Leren: Markdown met een kop voor titel, datum, schrijver, categorie en omschrijving. Geen beheeromgeving en geen database. Een nieuw bericht is een nieuwe uitrol.

## 8. Wat verder belangrijk is

- **Wat het voor zoekmachines doet.** Elk bericht is een pagina die op een vraag kan worden gevonden. Dat werkt alleen met berichten die een echte vraag beantwoorden, een eigen titel en omschrijving, een adres dat niet verandert, en links tussen blog, Leren en de pagina's van de site. Daarbij een lijst van alle pagina's voor zoekmachines en een feed.
- **Een blog vraagt onderhoud.** Een blog met drie berichten uit april waar daarna niets meer komt, doet meer kwaad dan geen blog. Ons voorstel: drie berichten bij livegang, en daarna een per maand. In het seizoen is dat veel gevraagd. Schrijf er in de winter een paar vooruit.
- **Dezelfde grenzen als de rest van de site.** Geen advies, geen belofte van zekerheid, geen bedrag dat niet officieel is, en niets over een module die niet gebouwd wordt.
- **Geen verzonnen verhalen.** Een verhaal uit de praktijk is echt, met toestemming, of het is duidelijk een voorbeeld.
- **Wij kunnen een bericht voorbereiden.** De feiten over regels moeten bij de bron worden nagekeken voor het live gaat.
- **Geen reacties onder een bericht.** Dat vraagt toezicht en een extra dienst.

## 9. Besloten op 19-12

1. **De eerste drie berichten:** waarom Kordis er is, wat een dossier is in gewone taal met een voorbeeld uit de opbouw, en wat je regelt voor een klus in Duitsland.
2. **Er komt een nieuwsbrief.** Gebouwd bij V.15 (ARCHITECTUUR 3.29): het formulier op Backstage en onder elk artikel, met de linkpagina's D6 en D7. Aanmelden kan op het blog en onder elk bericht. Wat daarbij hoort:

| Onderdeel | Hoe |
|---|---|
| Aanmelden | alleen een e-mailadres |
| Bevestigen | een mail met een link. Pas na die klik staat iemand op de lijst. Dat is in Duitsland de gangbare manier om toestemming te kunnen aantonen |
| Afmelden | een link in elke mail, een klik, zonder inloggen |
| Wat erin staat | de nieuwe berichten, en wat er nieuw is in Kordis |
| Hoe vaak | hooguit een keer per maand |
| Los van het account | wie een account heeft, staat niet vanzelf op de lijst. Het is een aparte keuze, die uit staat |

De nieuwsbrief is een extra verwerking in de privacyverklaring (B2). Of het versturen kan met de maildienst die we al gebruiken, zoeken we uit bij het BOUWPLAN.

## 10. Open punten

1. **De naam.** Voorstellen:

| Naam | Wat ervoor pleit | Wat ertegen pleit |
|---|---|---|
| Backstage | het woord van de sector, en het zegt wat het is: een kijkje achter de schermen | zegt niet meteen dat er ook uitleg over regels staat |
| Uit de praktijk | zegt waar de kennis vandaan komt | lang in een menu, en past minder bij een bericht over wetgeving |
| Het logboek | past bij vastleggen, de kern van Kordis | klinkt naar een lijst met wijzigingen van het product |
| Kennisbank | duidelijk en zakelijk | dat is wat Leren al is |
| Blog | iedereen weet wat het is | zegt niets over Kordis |

Besloten op 19-12: Backstage als naam in het menu en boven de pagina, met het adres `/blog`. Het adres is wat een zoekmachine en een bezoeker verwachten, de naam geeft het karakter. In de omschrijving voor zoekmachines staat het woord blog erbij.
2. **Wanneer de eerste nieuwsbrief gaat.** Voorstel: het formulier staat er bij livegang, de eerste mail gaat als er een nieuw bericht is na de eerste drie.

## Klaar wanneer

Er staan drie berichten die elk een vraag beantwoorden waar iemand op zoekt, elk bericht verwijst naar Leren waar het een regel uitlegt, en er ligt een plan voor het volgende bericht.
