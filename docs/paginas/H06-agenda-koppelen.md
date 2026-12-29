# H6 Instellingen, Agenda koppelen

| | |
|---|---|
| Route | `/instellingen/agenda-koppeling` |
| Voor wie | iedereen met een account |
| Fase | M3. Nieuw. Planning maakt het in stap P.2 twee kanten op, met een adres per eigen agenda (hoofdstuk 10) |
| Flows | KE-9, PL-11 |

## 1. Functie

De klussen uit Kordis in de eigen agenda zetten: die van Google, Apple of Outlook. Tot Planning gaat dat een kant op, met een adres dat de eigen agenda ophaalt. Met Planning gaat het ook de andere kant op (hoofdstuk 10).

## 3. Wat erop staat

1. **Wat het doet**, in twee zinnen: je klussen verschijnen in je eigen agenda en blijven vanzelf bij. Je eigen afspraken komen niet in Kordis.
2. **De knop Maak een adres.** Daarna, een keer: het adres, met de knop Kopieer. Bij een volgend bezoek staat er alleen dat er een adres is en sinds wanneer.
3. **Hoe je het toevoegt**, per agenda in drie stappen: Google, Apple, Outlook.
4. **Wat erin staat.** Per klus: het project, de plaats, de dagen en het bedrijf. Geen prijs.
5. **De knop Nieuw adres maken**, die het oude ongeldig maakt.
6. **Voor een bedrijf:** een adres per project, met wie er op staat, te maken vanaf het project.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Een adres maken | een token met het doel agenda. Het adres wordt een keer getoond, met de knop Kopieer. Daarna is het niet meer op te vragen, omdat wij alleen een afdruk ervan bewaren. Wie het kwijt is, maakt een nieuw adres |
| Nieuw adres maken | het oude werkt niet meer |
| Uitzetten | het adres werkt niet meer |

## 5. Standen

- **Nog geen adres.** De uitleg en de knop.
- **Een adres dat lang niet is opgehaald.** De pagina zegt wanneer voor het laatst.
- **Kopieren lukt niet.** Het adres staat er om met de hand over te nemen.

## 6. Gegevens

`access_tokens` met het doel `ical_feed`, zonder einddatum, en de functie `ical-feed` (DATABASE 3.5 en hoofdstuk 12).

## 8. Wat verder belangrijk is

- **Wie het adres heeft, ziet de agenda.** De pagina zegt dat het adres als een wachtwoord is, en dat een nieuw adres maken het oude dichtzet.
- **Zo weinig mogelijk in de agenda.** Geen prijs, geen afspraken, geen namen van anderen, geen stand van een dossier. Een agenda wordt gedeeld met een partner of staat open op een scherm.
- **Het bijwerken bepaalt de eigen agenda.** Google haalt soms maar een paar keer per dag op. De pagina zegt dat, zodat niemand denkt dat Kordis traag is.
- **Twee kanten op**, waarbij de eigen afspraken tellen als niet beschikbaar, komt met Planning: koppelen met Google en Outlook, en een adres per agenda voor de rest (hoofdstuk 10 en 11). Het is een extra dienst in de privacyverklaring.
- **Bij twee kanten op kiest de gebruiker welke agenda's meetellen** (besluit van Pascal, 24-12). Iemand heeft vaak meer agenda's: prive, zijn werk, het werk van zijn partner, een gedeelde agenda met zijn partner. Hij zet per agenda aan of hij meetelt. Een agenda die uit staat, leest Kordis niet.
- **De opbouw (26-12).** Kaart Je adres: de uitleg met Maak een adres rechts, of de stand met Nieuw adres maken en Uitzetten, en onder een lijn Wat erin staat, met de titel en de uitleg zoals een rij op de andere tabs van Instellingen. Kaart Zo voeg je het toe: de drie agenda's als rijen die openklappen, onderaan dat je agenda zelf bepaalt hoe vaak hij ophaalt.

## 10. Met Planning (P.2, 24-12)

Besloten door Pascal op 24-12: de eigen agenda gaat twee kanten op met een adres per agenda (MASTERPLAN besluit 36, ARCHITECTUUR 3.89, PL-11). **Vervangen op 28-12 (hoofdstuk 11):** Google en Outlook koppel je, twee kanten op; het adres per agenda blijft voor iCloud en andere agenda's. Wat hoofdstuk 8 eerder zei over toegang tot de agenda en agenda's aanvinken, gaat nu zo.

De pagina krijgt twee delen: Je shifts in je eigen agenda (de agendalink van nu) en Je eigen agenda's in Kordis (nieuw).

### Je shifts in je eigen agenda

De agendalink blijft zoals hij is, met shifts:

- **Per shift een afspraak** met begin en eind, in plaats van een afspraak over hele dagen. Een klus zonder shifts blijft hele dagen.
- **Wat erin staat** (blok 4) wordt per shift: het project, de plaats, begin en eind, de rol en het bedrijf. Nog steeds geen prijs.
- **De stand.** Een shift die nog niet is bevestigd, staat er als Nog niet bevestigd, een bevestigde als Bevestigd (in het bestand `STATUS:TENTATIVE` en `STATUS:CONFIRMED`). De omschrijving zegt het ook in woorden, met de woorden van F4 10. Een gewijzigde shift die op zijn akkoord wacht, staat er met de nieuwe tijden en Wacht op je akkoord over tijden.
- **Wat eruit gaat** bij het volgende ophalen: een shift waarvoor hij zich afmeldde, en een shift die het bedrijf weghaalde.
- **Een medewerker** krijgt in zijn adres zijn ingeplande shifts.
- **Een project** (blok 6): per persoon per shift een afspraak, {rol}: {naam}, met de tijden. Eigen medewerkers en crew staan erbij.

### Je eigen agenda's in Kordis

**Wat erop staat**

1. **Wat het doet**, in twee zinnen: wat bezet is in de agenda's die je aanzet, telt in Kordis als niet beschikbaar. Kordis bewaart alleen wanneer je bezet bent, nooit wat het is.
2. **De lijst van agenda's.** Elke agenda is een regel, met de naam die hij hem gaf, de dienst waar het adres vandaan komt (iCloud, Google, Outlook of een andere), de schakelaar Telt mee, en wanneer Kordis hem voor het laatst ophaalde. Lukt het ophalen niet, dan staat er sinds wanneer.
3. **De knop Agenda toevoegen.**
4. **Hoe je het adres vindt**, per dienst in een paar stappen, dicht en open te klikken. iCloud: de agenda openbaar delen en het adres kopieren. Google: het geheime adres in iCal-indeling. Outlook: de agenda publiceren, met de stand waarin alleen te zien is wanneer je bezet bent, en het ICS-adres kopieren. De stappen lezen we bij het bouwen na op de hulppagina's, zoals bij de agendalink (ARCHITECTUUR 3.85).
5. **Wat Kordis bewaart**, in een zin: begin en eind, geen titel, geen plaats, geen deelnemers.

**Wat je er kunt doen**

| Handeling | Wat er gebeurt |
|---|---|
| Agenda toevoegen | een naam en het adres. Kordis haalt het meteen een keer op en zegt of het werkt. Lukt het niet, dan zegt de pagina waarom in gewone woorden, en wordt er niets bewaard. Lukt het, dan staat de agenda in de lijst en telt hij meteen mee |
| Telt mee, aan of uit | uit: Kordis haalt het adres niet meer op en gooit de bezette tijden van die agenda meteen weg. Aan: Kordis haalt hem meteen opnieuw op |
| Naam wijzigen | meteen. De naam is alleen voor hem |
| Adres vervangen | een nieuw adres plakken, bijvoorbeeld nadat hij in zijn agenda een nieuw geheim adres maakte. Zoals toevoegen |
| Verwijderen | na een bevestiging. Het adres en de bezette tijden van die agenda zijn meteen weg |

**Hoe het ophalen werkt**

- **Elk half uur** haalt Kordis alle agenda's op die meetellen, en meteen na toevoegen, vervangen of aanzetten. Een nieuwe afspraak telt dus hooguit een half uur later. De pagina zegt dat.
- **Van vandaag tot een jaar vooruit.** Wat voorbij is, gaat weg. Herhalende afspraken rekent Kordis uit binnen die periode.
- **Wat telt**: elke afspraak die de agenda als bezet geeft. Een afspraak die de agenda als vrij markeert, telt niet, en een afgezegde afspraak ook niet. Een afspraak van een hele dag maakt de hele dag bezet, en bij meer dagen elke dag.
- **Afspraken uit Kordis zelf tellen niet.** Staan zijn shifts via de agendalink in dezelfde agenda, dan herkent Kordis ze aan hun kenmerk en slaat ze over, zodat een shift niet met zichzelf botst. De agendalink van Kordis zelf kan hij niet toevoegen.
- **Lukt het ophalen niet**, dan blijven de laatst opgehaalde tijden tellen. De regel in de lijst en Beschikbaarheid (F5) zeggen sinds wanneer het niet lukt.
- **Hoe het telt** in Kordis, per tijd en per dag, staat in F5 10.

**Standen**

- **Nog geen eigen agenda.** De uitleg, de stappen per dienst en Agenda toevoegen.
- **Een adres werkt niet meer.** Bij die regel sinds wanneer, en wat hij kan doen: het adres vervangen of de agenda verwijderen.
- **Alle agenda's uit.** Er telt niets mee. De pagina zegt het.
- **Laden en mislukt** volgens de leeswijzer.
- **Tijdens de pilot.** Geen verschil.

**Wie wat mag**

Iedereen met een account, voor zijn eigen agenda's: ook een medewerker en een crewlid (PL-11). Niemand anders ziet de lijst, de namen of de tijden. Een planner ziet alleen kan, bezet of een botsing (J2, F5), nooit wat het is of uit welke agenda.

**Wat verder belangrijk is**

- **Het adres is geheim.** Na opslaan toont Kordis het niet meer in zijn geheel, ook niet aan hemzelf: alleen de dienst. Het staat in geen melding, mail, foutmelding of logboek. Wie het wil terugzien, kijkt in zijn eigen agenda.
- **Het adres geeft de hele agenda.** Kordis leest bij het ophalen alles, bewaart alleen begin en eind en gooit de rest meteen weg. De pagina zegt dat. Bij iCloud is een openbare agenda te zien voor wie het adres heeft; de pagina zegt dat voor hij deelt. Bij Outlook raadt de pagina de stand aan waarin alleen bezet te zien is.
- **Alleen wat bezet is, nooit waarom.** Ook Kordis weet niet wat een afspraak is.
- **De privacyverklaring krijgt een nieuwe versie als dit gebouwd wordt** (BOUWPLAN MP): dat Kordis de eigen agenda's ophaalt die de gebruiker aanzet, dat het alleen begin en eind bewaart, hoe lang (tot het voorbij is, of tot hij de agenda uitzet of verwijdert), en dat niemand anders het ziet.

**Gegevens**

Nieuw in stap P.4, de namen zijn een voorstel:

- `calendar_sources`: per persoon per agenda de naam, het adres, of hij meetelt, wanneer hij voor het laatst is opgehaald en de laatste fout. Het adres leest alleen de server: de browser kan de kolom niet lezen, ook niet voor zijn eigen rij, en het staat versleuteld (bijvoorbeeld in Supabase Vault). De lijst op deze pagina komt uit `my_calendar_sources()`, zonder adres.
- `calendar_busy_times`: per agenda begin en eind en of het een hele dag is. Niets anders: geen titel, plaats, deelnemers, omschrijving of kenmerk. Bij elk ophalen vervangt Kordis alle tijden van die agenda.
- De edge function `save-calendar-source` voor toevoegen en vervangen: hij kijkt het adres na, haalt het een keer op en bewaart het. Alleen `https` (een `webcal`-adres wordt `https`), geen adres binnen een eigen netwerk, met een grens aan de grootte van het bestand en aan de tijd.
- De edge function `fetch-calendars`, elk half uur via pg_cron, met het `cron_secret` zoals `send-reminders`, en met `--no-verify-jwt`.
- Aan of uit, de naam en verwijderen via functies in de database (`set_calendar_source`, `remove_calendar_source`). Uitzetten en verwijderen halen de tijden in dezelfde stap weg.
- De rest van Kordis leest wie bezet is alleen via de functies van beschikbaarheid (F5 10), nooit uit de tabel zelf. Wie zijn account verwijdert, verliest alles in dezelfde stap (migratie 0059).

## 11. Koppelen met Google en Outlook (28-12)

Besloten door Pascal op 28-12, uit de proef van Instellingen (`docs/ontwerp/proef/bedrijf/instellingen.html#agenda`). Dit vervangt de keuze van 24-12 dat er geen koppeling komt (MASTERPLAN besluit 37, ARCHITECTUUR 3.145, PL-11).

De kaart Je eigen agenda's in Kordis wordt drie delen:

1. **Je eigen agenda's koppelen.** De uitleg in twee zinnen: met een koppeling werkt het twee kanten op, en Kordis leest alleen wanneer je bezet bent. De knoppen Google koppelen en Outlook koppelen. Een knop opent het inloggen bij Google of Microsoft, waar je Kordis toegang geeft; daarna kom je terug op deze pagina.
2. **Per gekoppeld account een kaart**, met het adres van het account, Gekoppeld, en in Meer Nu bijwerken en Ontkoppelen.
   - **Welke agenda's maken je bezet in Kordis.** Elke agenda van het account is een regel met een schakelaar, bijvoorbeeld Privé, Werk en Vakantie aan en Verjaardagen uit. Een nieuwe agenda in het account staat uit tot je hem aanzet.
   - **Waar Kordis je klussen zet.** Een keuze uit de agenda's van het account waarin Kordis mag schrijven, of een nieuwe agenda Kordis. Standaard een nieuwe agenda Kordis, zodat Kordis nooit in een bestaande agenda schrijft zonder dat je het koos.
3. **Agenda via een adres**, zoals hoofdstuk 10 het beschrijft, voor iCloud en andere agenda's die niet te koppelen zijn. Die werkt een kant op.

**Twee kanten op**

- **Van je agenda naar Kordis.** Wat in een agenda die aan staat bezet is, telt in Kordis als niet beschikbaar, zoals hoofdstuk 10 en F5 10 zeggen. Ook een afspraak die je zelf in je agenda zet. Het wordt geen klus in Kordis: een klus hoort bij een bedrijf, met afspraken en een dossier.
- **Van Kordis naar je agenda.** Een klus die je accepteert, zet Kordis per shift in de gekozen agenda, met dezelfde inhoud als de agendalink (hoofdstuk 10): project, plaats, tijden, rol en bedrijf, geen prijs. Verandert een shift, dan verandert de afspraak mee. Meld je je af of haalt het bedrijf de shift weg, dan haalt Kordis de afspraak weg.
- **Een afspraak van Kordis telt niet als bezet**, zodat een shift niet met zichzelf botst.
- **Wie een koppeling heeft, heeft de agendalink niet nodig.** Hij blijft staan voor wie niet koppelt.

**Ontkoppelen.** Na een bevestiging. Kordis haalt de afspraken weg die hij zelf in je agenda zette, en gooit de bezette tijden van dat account weg. Trekt iemand bij Google of Microsoft de toegang in, dan ziet Kordis dat bij het volgende ophalen en staat het account er met Niet meer gekoppeld en Opnieuw koppelen.

**Wat Kordis bewaart.** Begin en eind van wat bezet is, de namen van de agenda's, en welke afspraken Kordis zelf maakte. Geen titels, plaatsen of deelnemers. De sleutel van de koppeling versleuteld, zoals het adres van een agenda (ARCHITECTUUR 3.124).

**Rechten bij Google en Microsoft.** De kleinste die het doen: de lijst van agenda's, wanneer je bezet bent, en schrijven in de agenda die je koos. Welke dat precies zijn, lezen we bij het bouwen na.

**Standen.** Nog niets gekoppeld; gekoppeld en bijgewerkt; ophalen lukt niet (sinds wanneer); niet meer gekoppeld; tijdens de pilot geen verschil, zolang de app bij Google nog niet gekeurd is alleen voor wie Pascal als tester toevoegde (ACTIES-PASCAL).

## Klaar wanneer

Een zzp'er heeft zijn klussen in vijf minuten in de agenda op zijn telefoon staan, en kan het adres dichtzetten als hij het kwijt is.
