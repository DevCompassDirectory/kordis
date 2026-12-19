# G3 Meldingen

| | |
|---|---|
| Route | `/meldingen`, en als paneel achter de bel in de kop van de app |
| Voor wie | iedereen met een account |
| Fase | M3. Nieuw |
| Flows | KE-4, KE-7, KE-19, KE-20 |

## 1. Functie

Zeggen wat er is gebeurd sinds de laatste keer. Een melding is een bericht dat er iets is veranderd, met een verwijzing naar de plek waar het staat.

## 3. Wat erop staat

1. **De bel in de kop**, met een getal voor wat ongelezen is. Een klik opent een paneel met de laatste tien.
2. **De pagina:** alle meldingen, het nieuwste bovenaan, gegroepeerd per dag. Een filter Ongelezen.
3. **Per melding:** wat er gebeurde in een zin, bij welk project of welke persoon, en wanneer. Een melding over een termijn heeft een eigen teken.
4. **De knop Alles gelezen**, en een link naar Meldingsvoorkeuren (H5).

De soorten meldingen in de kern:

| Groep | Voorbeelden |
|---|---|
| Klus | uitgenodigd, geaccepteerd, afgewezen, geannuleerd, andere afspraken voorgesteld, een bericht |
| Dossier en documenten | klaar om af te ronden, vastgelegd, een handtekening gevraagd, getekend, ingetrokken |
| Netwerk en afspraken | een kennismaking, een voorstel voor een afspraak, een afspraak getekend |
| Uitvraag | een uitvraag gekregen, een antwoord binnen, toegewezen, dit keer niet, gesloten |
| Termijnen | een certificaat of intake verloopt, een termijn voor het buitenland nadert, de termijn van een uitvraag loopt af |
| Rol | een vereist certificaat is toegevoegd aan een rol waar je in staat |
| Account | een collega heeft de uitnodiging geaccepteerd, een nieuwe versie van de voorwaarden |

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Een melding openen | naar de plek waar het om gaat. De melding is gelezen |
| Alles gelezen | alle meldingen zijn gelezen |

## 5. Standen

- **Leeg.** Geen meldingen.
- **De plek bestaat niet meer of hij mag er niet meer bij.** De melding blijft staan, de link leidt naar de uitleg (I2).
- **Werken voor twee ondernemingen.** De meldingen van de onderneming waarvoor hij nu werkt. De bel zegt of er in de andere ook iets is.
- **Een nieuwe melding terwijl hij kijkt.** Het getal loopt op zonder de pagina te verversen.

## 6. Gegevens

`notifications` (DATABASE 9.3). Een melding bevat een soort en een verwijzing, geen inhoud. De tekst maakt de pagina zelf, en wat erbij hoort haalt hij op met de rechten van de gebruiker.

## 8. Wat verder belangrijk is

- **Een melding die verkeerd terechtkomt, is ruis en geen lek.** Daarom staat er geen naam, prijs of uitkomst in de melding zelf.
- **Nooit een uitkomst in een melding of een mail.** Er staat dat een dossier is vastgelegd, niet wat eruit kwam.
- **Meldingen en het Startpunt zijn niet hetzelfde.** Een melding blijft staan als geschiedenis. Het Startpunt toont alleen wat nog moet.
- **De mail bij een melding** zegt hetzelfde als de melding, met een knop naar dezelfde plek.
- **Niet overspoelen.** Tien mensen die op een dag accepteren, worden in de mail een bericht. In de app blijven het tien regels.

## 9. Open punten

1. **Bundelen van mails.** Voorstel: gebeurtenissen van dezelfde soort binnen een uur worden een mail. Termijnen en verzoeken om te tekenen gaan altijd meteen.

## Klaar wanneer

Iemand die een week niet heeft ingelogd, ziet in een lijst wat er is gebeurd en komt bij elke regel op de juiste plek uit.
