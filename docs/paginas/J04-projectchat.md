# J4 Projectdetail, tab Chat

| | |
|---|---|
| Route | `/projecten/:id/chat` voor het bedrijf. Wie het project niet als bedrijf opent, leest dezelfde chat in Berichten op `/berichten/project/:id` (J8) |
| Voor wie | iedereen die op een shift van het project staat, ook voorlopig: eigenaar, planner, de projectleider, medewerkers, zzp'ers, de crew-leverancier en zijn crewleden (O.55, ARCHITECTUUR 3.204) |
| Fase | MP, Planning in de kern. Nieuw |
| Flows | PL-7 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`. De indeling van het project staat in E4.

## 1. Functie

Een chat per project, voor iedereen die erop staat. Voor de praktische zaken rond het werk: waar je parkeert, hoe laat de poort opengaat, wie de sleutel heeft, dat de catering om zes uur komt. Een bericht aan iedereen, in plaats van veertig losse berichtjes.

Niets uit de chat komt in een dossier.

## 2. Hoe je hier komt en waar je heen gaat

Het bedrijf via de tab Chat van het project (E4). Iedereen via Berichten (J8), waar de chat tussen de andere gesprekken staat. Een zzp'er ook vanuit zijn klus (F4), een medewerker vanuit zijn shift in de agenda (G1), een leverancier vanuit de aanvraag (J12). Een melding of mail over de chat opent `/berichten/project/:id`, omdat dat adres voor iedereen werkt. Het `:id` is het id van het project, in beide adressen.

## 3. Wat erop staat

1. **De kop**, zoals de proef (O.55): Chat van het project, een ? met wat de chat is, het aantal dat meeleest (8 lezen mee) en Stil zetten.
2. **De regel bovenaan**, altijd: voor praktische zaken, zoals parkeren of wie de sleutel heeft. Werkinstructies horen in de opdracht, en niets hiervan komt in een dossier.
3. **De berichten**, het nieuwste onderaan, gegroepeerd per dag. Per bericht de naam uit de kaart en de tijd. Bij een bericht van de eigenaar, een planner of de projectleider staat die rol erbij, maar alleen voor wie zelf eigenaar, planner of projectleider is. Een zzp'er en een medewerker zien de naam zonder rol (8). Wat je nog niet las, begint onder een streep.
4. **Het veld**, onderaan, met Versturen. Enter verstuurt, Shift en Enter is een nieuwe regel.
5. **Praktisch**, naast de chat: Waar (het adres), Parkeren (alleen als het in Opzet is ingevuld), Op locatie (naam en telefoon) en de eerste shift.
6. **Wie leest mee**, naast de chat, alleen voor eigenaar, planner en projectleider, met een ?: het bedrijf met de rol van elk (Eigenaar · jij, Projectleider), de medewerkers, de zzp'ers met hun rol, en per leverancier Via [naam], met zijn mensen achter Toon. De anderen zien alleen het aantal in de kop.

De chat staat in een kaart zoals op het Startpunt, met Praktisch en Wie leest mee in een smalle kolom ernaast. Op een telefoon staat Praktisch boven de chat. Het veld is de voet van de kaart, onder een lijn. Op een telefoon blijft het veld onderaan in beeld staan.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Een bericht sturen | de primaire actie. Het staat meteen bij iedereen die meeleest. Alleen tekst, tot 4000 tekens |
| Stil zetten | voor jezelf, per chat. Geen meldingen meer van deze chat, en het getal bij Berichten telt hem niet mee. Weer aanzetten kan altijd |
| Wie meeleest bekijken | eigenaar, planner en projectleider: de lijst met namen naast de chat, de crew van een leverancier achter Toon |

Een bericht is niet te wijzigen en niet te verwijderen, net als een bericht bij een klus (DATABASE 9.2). Een bestand of foto delen kan niet.

## 5. Standen

- **Nog geen berichten.** De regel bovenaan en een zin dat iedereen op het project dit leest.
- **Iemand komt erbij.** Zodra hij op een shift staat, ook voorlopig: een medewerker, een zzp'er, een crewlid van een leverancier. De leverancier zelf zodra hij namen gaf. Hij leest ook wat er eerder stond: zo weet hij waar hij parkeert.
- **Iemand gaat eraf.** Hij staat op geen shift meer: weggesleept, afgemeld, of zijn klus is geannuleerd. Hij leest en schrijft niet meer, en de chat staat niet meer in zijn Berichten. Wat hij schreef, blijft staan met zijn naam.
- **Na de laatste dag** blijft de chat open, voor wat er na afloop nog speelt.
- **Gearchiveerd.** Leesbaar voor wie erop stond, niet meer te schrijven.
- **Na opzeggen.** Lezen en schrijven kan, zoals bij de berichten bij een klus: een bericht maakt niets nieuws (E00 2).
- **Een nieuw bericht terwijl je kijkt** staat er meteen, zonder verversen.
- **Laden, mislukt** volgens de leeswijzer. Bij mislukt blijft wat je typte staan.

## 6. Gegevens

Nieuw in stap P.4, de namen zijn een voorstel: `conversations` met de soort `project` en het project, `conversation_messages` (wie, de tekst, het moment) en `conversation_reads` (tot waar iemand las, en of hij de chat stil zette). Dezelfde tabellen dienen voor Berichten (J8).

Wie meeleest, staat niet in een eigen lijst. Een functie rekent het uit, uit de plekken in Inplannen (`shift_assignments`), de klussen, de crewaanvragen, de projectleiders en de leden van het bedrijf. Wie eraf gaat, leest dus meteen niets meer. Een bericht gaat via een edge function, `post-conversation-message`, die ook de meldingen maakt. Rechtstreeks schrijven kan niet, net als bij `post-booking-message`.

## 7. Wie wat mag

| Wie | Lezen en schrijven |
|---|---|
| Eigenaar, planner | elk project van het bedrijf |
| Projectleider | zijn eigen projecten |
| Medewerker | als hij op een shift van het project staat |
| Zzp'er | als hij op een shift van het project staat, ook voorlopig |
| Crew-leverancier | zijn eigenaar en planner, zodra hij namen gaf voor dit project |
| Crewlid van een leverancier | als hij op een shift van het project staat, ook voorlopig |

Sinds O.55 lezen de crewleden van een leverancier mee, zoals de proef: ook zij moeten weten waar ze parkeren. Ze zien alleen het aantal, niet wie er verder op staat. De mensen die een zzp'er zelf meeneemt (F4) lezen niet mee; die zzp'er geeft door wat ze moeten weten.

## 8. Wat verder belangrijk is

- **Geen werkinstructies aan zzp'ers.** Dezelfde regel als bij een klus (KE-20). Omdat zzp'ers meelezen, horen ook instructies voor medewerkers hier niet. Die stuurt het bedrijf aan de medewerker zelf (J8).
- **Geen afspraken.** Wat over prijs, periode of resultaat gaat, hoort bij de klus (E6, KE-24), niet in de chat.
- **Niets komt in een dossier.** Niet in de momentopname, niet in de export, niet in de historie van het project (E4.4). Een dossier leest de chat nooit.
- **Wat een zzp'er ziet.** In de chat ziet hij de naam van wie schrijft, en hoeveel mensen meelezen. Geen lijst van wie er verder op het project staat, geen rollen, geen klussen, geen prijzen.
- **Meldingen bundelen.** Geen melding per bericht. Wie iets ongelezen heeft, krijgt hooguit een melding per uur per chat (G3), en per mail als hij dat wil (H5). De mail zegt dat er berichten zijn, nooit wat er staat.
- **De privacyverklaring** krijgt een nieuwe versie als dit gebouwd wordt: berichten in een groep, wie ze leest en hoe lang ze blijven (BOUWPLAN MP, B2).
- **Op een telefoon** blijft het veld onderaan staan, boven het toetsenbord.

## 9. Open punten

1. **Hoe lang de chat blijft.** Hoort bij de bewaartermijnen voor de jurist (B2 open punt 1). Voorstel: zolang het project bestaat, zoals de berichten bij een klus.

## Klaar wanneer

Een planner zet in de chat waar iedereen parkeert en hoe laat de poort opengaat, en de medewerkers, de zzp'ers en de leverancier op het project lezen het op hun telefoon, zonder dat hij iemand apart hoeft te schrijven.

**Gebouwd in P.14 (26-12).** De tab Chat staat naast Historie, ook voor de projectleider, op `/projecten/:id/chat`, en dezelfde chat op `/berichten/project/:id`, met het id van het project. De rol naast een naam ziet alleen wie eigenaar, planner of projectleider is. Een nieuw bericht komt erbij via Realtime op `conversation_messages` (ARCHITECTUUR 3.91). Een melding gaat naar alle lezers behalve de schrijver, hooguit een per uur per chat; een mail hooguit een per uur, geteld vanaf de laatste mail die verstuurd is. De keuzes staan in ARCHITECTUUR 3.110, de functies in DATABASE 15.5.
