# G3 Meldingen

| | |
|---|---|
| Route | `/meldingen`, en als paneel achter de bel in de kop van de app |
| Voor wie | iedereen met een account |
| Fase | M3. Nieuw. Planning voegt soorten meldingen toe in stap P.2 |
| Flows | KE-4, KE-7, KE-19, KE-20 |

## 1. Functie

Zeggen wat er is gebeurd sinds de laatste keer. Een melding is een bericht dat er iets is veranderd, met een verwijzing naar de plek waar het staat.

## 3. Wat erop staat

1. **De bel in de kop**, met een getal voor wat ongelezen is. Een klik opent een paneel met de laatste tien. Op een telefoon is het paneel zo breed als het scherm, met een kleine rand, direct onder de kop.
2. **De pagina:** alle meldingen, het nieuwste bovenaan, per dag een kaart met de dag als kop, zoals Recent op het Startpunt. De tabs Alle meldingen en Ongelezen.
3. **Per melding:** wat er gebeurde in een zin, bij welk project of welke persoon, en wanneer. Een melding over een termijn heeft een eigen teken.
4. **Alles gelezen en de link naar Meldingsvoorkeuren (H5)** staan rechts op de regel van de tabs, rustig, als handeling van de lijst. Alles gelezen staat er alleen als er iets ongelezen is. Op een telefoon staat de link onder de lijst. De pagina heeft geen eigen knop rechtsboven.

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

- **Leeg.** In een kaart, met de bel: Geen meldingen. Op Ongelezen: Je hebt alles gelezen.
- **De plek bestaat niet meer of hij mag er niet meer bij.** De melding blijft staan, de link leidt naar de uitleg (I2).
- **Werken voor twee ondernemingen.** De meldingen van de onderneming waarvoor hij nu werkt. De bel zegt of er in de andere ook iets is, en op de pagina staat dat als melding onder de kop.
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

## 10. Met Planning (P.2, 24-12)

Planning brengt nieuwe soorten meldingen. In P.3 heet een ziekmelding een afmelding en een beoordeling een terugblik (ARCHITECTUUR 3.90). Elke melding verwijst naar de plek waar het staat, en noemt nooit een uitkomst of een prijs. Dit is de volledige lijst; de groep is die van Meldingsvoorkeuren (H5).

| Soort | Voor wie | Verwijst naar | Groep |
|---|---|---|---|
| Je bent ingepland, of een shift is gewijzigd of vervallen | medewerker, en een crewlid in dienst van een leverancier | Agenda (G1) | Planning |
| Een gewijzigde shift wacht op je akkoord, het bedrijf deed een voorstel over dagen en tijden, of vraagt je voor meer shifts bij je klus (ARCHITECTUUR 3.90) | zzp'er | de klus (D2, F4) | Planning |
| Een shift van je klus is vervallen | zzp'er | de klus (F4) | Planning |
| De planning is bevestigd | iedereen op het project | Agenda (G1) | Planning |
| Een afmelding, ook van crew van een leverancier, een tegenvoorstel op tijden, een zzp'er die nee zegt op nieuwe tijden, of een gewijzigde shift die begint zonder antwoord | eigenaar, planner, de projectleider van het project | Inplannen (J2) | Planning |
| Antwoorden op een uitvraag, een ja die over twee dagen vervalt | eigenaar, planner, de projectleider die de uitvraag maakte | Uitvragen van het project (J16); een ja die vervalt naar Inplannen (J2) | Uitvraag |
| Je wordt gevraagd op een project, een shift waarop je antwoordde is gewijzigd, dit keer niet, je ja is vervallen, de uitvraag is gesloten | zzp'er | zijn uitvraag (F8) | Uitvraag |
| Akkoord op je ja: je klus staat klaar | zzp'er | de klus (F4) | Klus |
| Het bedrijf stuurde een naam terug, of sloot de aanvraag in een uitvraag | eigenaar en planner van de leverancier | de aanvraag (J12) | Crew leveren |
| Een leverancier gaf namen of een nieuwe naam, kan plekken niet leveren, of wees de aanvraag af | eigenaar, planner, de projectleider van het project | Uitvragen van het project (E4) | Planning |
| De plekken van een medewerker zijn open, omdat zijn toegang is ingetrokken (H3) | eigenaar, planner | het Planbord (J5) | Planning |
| Een leverancier accepteerde, een voorstel of tegenvoorstel voor een afspraak, een afspraak bevestigd, een afspraak loopt over een maand af | eigenaar en planner van wie inhuurt | Afspraken met crew-leveranciers (J10) | Planning |
| Een bedrijf voegde je toe als leverancier, een voorstel of tegenvoorstel voor een afspraak, een afspraak bevestigd, een afspraak loopt over een maand af | eigenaar en planner van de leverancier | Mijn opdrachtgevers (J10) | Crew leveren |
| Een nieuwe crewaanvraag, plekken die het bedrijf bijvroeg in een aanvraag (`crew_request_more`, P.24), een gewijzigde shift, een ingetrokken aanvraag of plek, een crewlid dat zich afmeldde, een zzp'er die zijn klus afwees | eigenaar en planner van de leverancier | de aanvraag (J12) | Crew leveren |
| Nieuw in de chat van een project | iedereen in de chat | de chat (J4, J8). Gebundeld: hooguit een melding per uur per chat | Berichten |
| Een bericht aan jou | wie het krijgt | Berichten (J8) | Berichten |
| Hoe ging het?, de dag na de laatste gewerkte dag | de zzp'er, en bij het bedrijf wie de klus verstuurde, of de eigenaar als die geen lid meer is (J9 7) | Terugblik (J9) | Planning |
| Een terugblik is te lezen | de ander: de zzp'er, of bij het bedrijf wie de klus verstuurde, of de eigenaar | Terugblik (J9) | Planning |

Een melding over de chat of een bericht bevat nooit de tekst van het bericht.

## Klaar wanneer

Iemand die een week niet heeft ingelogd, ziet in een lijst wat er is gebeurd en komt bij elke regel op de juiste plek uit.
