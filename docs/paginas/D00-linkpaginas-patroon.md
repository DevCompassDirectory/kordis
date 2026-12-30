# D0 De pagina's via een link: het patroon

Dit hoort bij D1 tot en met D5, en later bij de linkpagina's van de modules. Het staat hier een keer, zodat de documenten per pagina kort blijven. We bouwen het ook een keer (FLOWS hoofdstuk 5 en 6).

## 1. Het uitgangspunt

**Eerst zien waar het over gaat, dan pas een drempel.** Wie een link opent, ziet de klus, de uitvraag, de afspraak of het document. Pas als hij iets wil doen dat een account vraagt, komt het account.

## 2. De vaste opbouw

1. **Een smalle kop** met het woordmerk en, als hij is ingelogd, zijn naam. Geen menu van de site en geen menu van de app.
2. **Wie stuurt dit.** De naam van het bedrijf of de persoon, en wat er van hem gevraagd wordt, in een zin.
3. **De inhoud.**
4. **De handeling**, onderaan en op een telefoon vast in beeld.
5. **Een voettekst** met een regel over wat Kordis is, een link naar Voor zzp'ers (A12) en naar de privacyverklaring.

**De vorm (O.31).** De kop staat op papier met een lijn eronder. De inhoud staat in een witte kaart met een dunne lijn, zonder schaduw. De handeling staat in de balk uit de app (StickyActionBar): op een telefoon lichtpaars en vast in beeld, op een breed scherm onder de inhoud. In de voet staat de regel van de site. Elke stand heeft zijn titel ook in de tab. Een ? toont alleen de uitleg, zonder Meer in Help: Help is van de app.

**De tekening (30-12).** Bij Deze link werkt niet, Verlopen, Ingetrokken en Geblokkeerd staat boven de titel een pas aan een keycord die scheef aan een hoek hangt, en de kaart is gecentreerd. De tekst van de stand blijft zoals hij is.

## 3. De standen die elke linkpagina heeft

| Stand | Wat de pagina toont |
|---|---|
| Laden | de opbouw in grijs, zonder inhoud die verspringt |
| De link is verlopen | wie hem stuurde, dat hij is verlopen, en de knop Vraag een nieuwe link. Die stuurt de afzender een melding |
| De link is al gebruikt | wat er toen is gedaan en wanneer, en voor wie een account heeft de knop naar de pagina in de app |
| De link is ingetrokken | dat de afzender het heeft ingetrokken, zonder reden |
| De link bestaat niet of klopt niet | dezelfde tekst als verlopen, zonder naam van een afzender |
| Te veel pogingen | dat de link is geblokkeerd en dat de afzender een nieuwe kan sturen |
| Ingelogd als iemand anders | voor wie de link is bedoeld, als wie hij nu is ingelogd, en de keuze om te wisselen |
| Mislukt | een melding en de knop om het opnieuw te proberen. Wat is ingevuld blijft staan |

De database geeft voor verlopen, gebruikt en ingetrokken een antwoord aan wie het token niet heeft (DATABASE 12.2). De pagina kan het verschil alleen tonen omdat de functie het teruggeeft aan wie het juiste token heeft.

## 4. Met of zonder account

| Wie | Wat er gebeurt |
|---|---|
| Geen account | hij ziet de inhoud. Voor elke handeling die iets vastlegt (accepteren, een ander voorstel doen, een uitvraag beantwoorden) maakt hij eerst een account, op dezelfde pagina: naam en wachtwoord. Het e-mailadres is dat van de link en staat vast. Afwijzen en een document tekenen kunnen zonder account |
| Wel een account, niet ingelogd | hij ziet de inhoud. Bij de handeling logt hij in en komt terug op dezelfde link |
| Ingelogd met het juiste account | de pagina stuurt door naar dezelfde inhoud in de app, waar hij zijn menu heeft |

Een account maken via een link vraagt geen bevestiging van het e-mailadres: de link is het bewijs.

## 5. Regels

- **Het token staat alleen in het adres van deze ene pagina.** Het gaat niet mee naar een volgende pagina, niet naar een meetdienst en niet in een foutmelding. De pagina vraagt de browser om het adres niet door te geven aan andere sites.
- **De pagina leest nooit rechtstreeks uit de database of de opslag.** Alles komt van de functie die bij het token hoort, en die geeft alleen dit ene record.
- **Een bestand opent via een link die kort geldig is.**
- **Geen namen van anderen.** Een zzp'er ziet op een linkpagina nooit wie er nog meer is uitgenodigd.
- **Op een telefoon gemaakt.** De meeste links worden geopend vanuit een mail of een bericht, op een telefoon, tussen twee klussen door.
- **De mail en de pagina zeggen hetzelfde.** De onderwerpregel van de mail is de titel van de pagina.
- **Hoe lang een link geldig is**, staat in de mail en op de pagina.

## 6. Besloten op 19-12

1. **Hoe lang een link geldig is.** Een uitnodiging voor een klus tot de startdatum van de klus en hooguit dertig dagen, een ondertekenverzoek dertig dagen, een kennismaking dertig dagen, een uitvraag tot zijn eigen einddatum, een uitnodiging voor een collega of pilotbedrijf veertien dagen.
2. **Herinneringen.** Een keer na drie dagen en een keer twee dagen voor het verlopen. Niet vaker.
3. **Eerst een account, dan handelen.** Zien kan zonder account. Accepteren, een ander voorstel doen en een uitvraag beantwoorden vragen eerst een account. Afwijzen en tekenen niet.
