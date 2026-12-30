# B2 Privacyverklaring

**Gebouwd bij V.16 (20-12-2026).** De tekst staat in `content/juridisch/privacy.md`, sinds V.17 versie pilot 0.2, met de gegevens uit `content/juridisch/gegevens.yaml`. Wat er bij de bouw is besloten, staat in ARCHITECTUUR 3.30.

| | |
|---|---|
| Route | `/privacy` |
| Voor wie | elke bezoeker, en vooral de zzp'er wiens gegevens door een ander in Kordis worden gezet |
| Fase | V. Moet er staan voor het formulier op Contact live gaat |
| Flows | SI-5 |

## 1. Functie

Zeggen welke gegevens Kordis heeft, waarom, wie ze ziet, hoe lang ze blijven en wat iemand eraan kan doen. Voor de zzp'er is dit de pagina die bepaalt of hij Kordis vertrouwt.

## 3. Wat erop staat

1. **Kop.** Titel, versie en datum.
2. **In het kort.** Wie ziet wat, in een tabel die een zzp'er in een halve minuut begrijpt.

| Gegeven | Wie het ziet |
|---|---|
| Je paspoort | jij, en een opdrachtgever alleen als je het met hem deelt of tijdens een klus die je hebt geaccepteerd |
| Je prijs en voorwaarden | jij en de opdrachtgever met wie je ze hebt afgesproken |
| Een dossier | de twee partijen van die klus |
| In een keten | het bedrijf erboven ziet dat je er bent, in welke rol, op welke dagen, of er een vereist certificaat ontbreekt en of er een vastgelegd dossier is. Niet je prijs, niet je dossier, niet de rest van je afspraken en niet je paspoort (3.161) |
| Als crewlid van een leverancier | je leverancier ziet je naam, je rollen, je shifts en of je kunt of bezet bent. Het bedrijf ziet alleen wie de leverancier stuurt. Werk je voor twee leveranciers, dan ziet de een niet wat je voor de ander doet (O.28) |
| Wij | niets van de inhoud, tenzij jij toestemming geeft om mee te kijken. Dat wordt vastgelegd |

3. **De volledige tekst.**

| Onderwerp | Wat erin moet |
|---|---|
| Wie verantwoordelijk is | Meers EventSupport, met adres en een e-mailadres voor vragen over gegevens |
| Twee rollen | voor accounts en de site zijn wij verantwoordelijk. Voor wat een bedrijf over zijn mensen vastlegt, is dat bedrijf verantwoordelijk en verwerken wij in opdracht (B4) |
| Welke gegevens | per soort: account, onderneming, paspoort, afspraken, dossiers, handtekeningen met tijdstip en adres van het apparaat, berichten, de aanmelding via Contact |
| Waarvoor en op welke grond | per soort |
| Hoe lang | per soort, zie open punt 1 |
| Wie er verder bij komt | de diensten die wij gebruiken, met naam, wat ze doen en waar ze de gegevens bewaren |
| Buiten Europa | of er gegevens Europa verlaten, en op welke basis |
| Je rechten | inzien, verbeteren, meenemen, laten verwijderen, bezwaar, en waar je een klacht indient |
| Account verwijderen | wat er weg gaat, en wat blijft omdat het ook van de andere partij is |
| Beveiliging | in gewone taal |

## 5. Standen

- **Tijdens de pilot** zegt de tekst dat we met een klein aantal bedrijven werken en dat wij feedback van hen vragen. Die feedback gaat over het gebruik, niet over de inhoud van dossiers.

## 8. Wat verder belangrijk is

- **De tabel in het kort moet precies kloppen met de database.** Elke rij leggen we naast de policy in DATABASE hoofdstuk 10. Een belofte hier die de database niet afdwingt, is erger dan geen belofte.
- **Een getekend dossier is van twee partijen.** Een zzp'er die zijn account verwijdert, haalt zijn paspoort weg, maar niet het dossier dat zijn opdrachtgever moet kunnen tonen. Dat moet er helder staan.
- **Geen BSN.** Kordis vraagt er nergens om, en de tekst zegt dat.
- **De lijst met diensten moet kloppen op de dag van livegang**: de database en opslag, de mail, later de betaling. Een nieuwe dienst is een nieuwe versie van deze pagina.
- **Het adres van het apparaat bij een handtekening** is een persoonsgegeven. Het staat erin omdat het bewijsblad het nodig heeft.
- **Wij schrijven een opzet, geen juridische tekst.**

## 9. Open punten

1. **Bewaartermijnen.** Hoe lang blijft een dossier staan na het einde van de klus, en na opzeggen? De fiscale bewaarplicht en de termijn waarbinnen de Belastingdienst kan naheffen spelen mee. Voor de jurist.
2. **In welke regio de database staat.** Kies bij het aanmaken van het project een regio in de Europese Unie. Dat is later niet eenvoudig te veranderen.
3. **Welke toezichthouder.** De onderneming zit in Duitsland, de klanten in Nederland. Voor de jurist.

## Klaar wanneer

Elke rij van de tabel in het kort is nagelopen tegen de database, elke dienst die we gebruiken staat in de lijst, en een zzp'er kan vinden wat er gebeurt als hij zijn account verwijdert.
