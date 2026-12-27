# D4 Uitvraag beantwoorden

| | |
|---|---|
| Route | `/uitvraag/:token` |
| Voor wie | een zzp'er uit het netwerk van een bedrijf, die een lijst met projecten krijgt |
| Fase | M2. Nieuw. Planning laat in stap P.2 per shift of per dag antwoorden (hoofdstuk 10) |
| Flows | KE-23, KE-24, PL-1 |

Het patroon staat in `paginas/D00-linkpaginas-patroon.md`.

## 1. Functie

De zzp'er in een keer laten zeggen op welke projecten hij kan. Voor het bedrijf vervangt dit het rondbellen. Voor de zzp'er is het een overzicht van wat eraan komt, waarin hij zelf kiest.

## 2. Hoe je hier komt en waar je heen gaat

Uit de mail van de uitvraag. Ingelogd staat dezelfde inhoud in de app op Uitvraag beantwoorden (F8). Na het versturen blijft hij op de pagina met zijn antwoorden.

## 3. Wat erop staat

1. **Wie vraagt dit**, en tot welke datum het bedrijf terugkoppelt.
2. **Wat een ja betekent**, in een zin boven de lijst: je houdt deze dagen vast tot een datum, die erbij staat. Word je voor die datum toegewezen, dan staat de klus. De datum is die van het bedrijf, of eerder als de zzp'er zelf een kortere termijn heeft ingesteld (F5, standaard veertien dagen).
3. **De lijst met projecten.** Per regel:

| Onderdeel | Opmerking |
|---|---|
| Het project | naam, plaats, en het werkland als dat niet Nederland is |
| De rol | |
| De dagen | |
| De afspraak | de naam van de vaste afspraak die geldt, met de prijs. Uitklappen toont de rest |
| Het antwoord | Kan ik, Kan ik deels, Kan ik niet |
| Bij deels | welke dagen wel |
| Een opmerking | een vrij veld |
| Andere afspraken voor dit project | een link die het voorstel opent |

4. **Onderaan:** hoeveel regels hij heeft beantwoord, en de knop Verstuur mijn antwoorden.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Versturen | zonder account eerst naam en wachtwoord, niet ingelogd eerst inloggen. Daarna `respond-to-inquiry`. Het bedrijf ziet per project wie kan |
| Een antwoord aanpassen | kan tot de uitvraag sluit of tot hij op die regel is toegewezen. De link blijft daarvoor geldig |
| Andere afspraken voorstellen | per regel, zoals bij een klus (D2). Het voorstel gaat met het antwoord mee |

## 5. Standen

De standen uit het patroon, en:

- **Deels beantwoord.** Versturen kan. Wat leeg is, telt als nog geen antwoord, niet als nee.
- **Verstuurd.** Zijn antwoorden, met per regel de stand: wacht op het bedrijf, toegewezen, dit keer niet.
- **Toegewezen.** Bij die regel een link naar de klus.
- **De termijn is voorbij.** Zijn ja geldt niet meer. De pagina zegt dat het bedrijf opnieuw kan vragen en dat hij dan vrij is om nee te zeggen.
- **De uitvraag is gesloten of ingetrokken.** De lijst zonder handelingen, met wat er per regel is geworden.
- **Een regel botst met een klus die hij al heeft.** Ingelogd ziet hij dat bij de regel. Wie de link opent zonder in te loggen, ziet de lijst zonder die aanwijzing, tot hij inlogt om te antwoorden.

## 6. Gegevens

`get-inquiry-by-token` en `respond-to-inquiry`. `inquiries`, `inquiry_items`, `inquiry_recipients` en `inquiry_responses` (DATABASE 5.10).

## 7. Wie wat mag

Alleen de ontvanger. Hij ziet zijn eigen regels en zijn eigen antwoorden. Hij ziet nooit wie de uitvraag nog meer kreeg, wat anderen antwoordden of hoeveel mensen het bedrijf zoekt.

## 8. Wat verder belangrijk is

- **Een ja is een akkoord tot een datum.** Dat is de kern van de uitvraag en moet er staan voor hij iets aanvinkt. Het voorkomt dat hij zijn dagen eindeloos vasthoudt.
- **Nee zeggen is gewoon.** De knop Kan ik niet is even groot als Kan ik. Dat de zzp'er zelf kiest, is ook wat de uitvraag in een dossier waard maakt.
- **De uitvraag komt in het dossier te staan** van de klussen die eruit volgen. Dat staat in de voettekst van de pagina, zodat het geen verrassing is.
- **Een uitvraag kan alleen naar iemand uit het netwerk.** Er is dus altijd een kennismaking aan voorafgegaan, en meestal een vaste afspraak.
- **Zonder vaste afspraak** staat bij de regel dat de afspraken nog gemaakt worden, en is het voorstel van de zzp'er het begin.
- **Lange lijsten.** Een bedrijf kan in het voorjaar twintig projecten sturen. De lijst is per maand gegroepeerd en de knop om te versturen blijft in beeld.

## 9. Besloten op 19-12

1. **Antwoorden vraagt een account.** De link laat de uitvraag zien. Antwoorden kan na het inloggen of na het maken van een account. Wie in het netwerk staat, heeft bijna altijd al een account. In DATABASE 2.0 staat `respond-to-inquiry` nog als functie die ook met alleen een token werkt. Dat wordt: alleen met een sessie.

## 10. Met Planning (P.2, 24-12)

Met Planning begint een uitvraag in Uitvragen van een project (J2 10, E14), en vraagt hij per shift of per dag. Andere projecten kunnen erbij, zoals nu (KE-23).

**Wat erop staat**

- **Een regel is een shift of een dag**, met een rol (E14 11). De lijst groepeert ze per project, en daarin per dag. Bij een shift staan begin en eind; bij een dag alleen de dag, als het bedrijf per dag vraagt. Een shift over middernacht staat bij de dag waarop hij begint, met de regel dat hij de volgende dag eindigt (J1).
- **Per project ingeklapt**, met in woorden hoeveel regels er zijn en hoeveel hij al beantwoordde: 12 shifts, 8 beantwoord. Een project van tien dagen met drie shifts is dertig regels; zo blijft de lijst te overzien.
- **De afspraak, een opmerking en Andere afspraken voor dit project** staan een keer per project, niet per shift. Ze gelden voor alle regels van dat project.

**Wat je er kunt doen**

| Handeling | Wat er gebeurt |
|---|---|
| Antwoorden per shift of per dag | Kan ik of Kan ik niet, even groot. Kan ik deels is er bij een shift of een dag niet: wie een deel kan, zegt per shift ja of nee |
| Kan ik alles, Kan ik niets | per project, voor het gemak. Daarna past hij losse regels aan |
| Andere tijden | geen voorstel in de uitvraag. Hij zegt Kan ik niet, of zet het in de opmerking. Na het toewijzen kan het op de klus (D2, PL-4) |
| Versturen en aanpassen | zoals hierboven. Aanpassen kan per regel tot de uitvraag sluit of tot hij op die regel is toegewezen |

**Standen**

- **Een uitvraag zonder shifts**, voor een project zonder dagen, werkt zoals hierboven: per regel Kan ik, Kan ik deels of Kan ik niet, met de dagen.
- **Toegewezen.** De klus staat met de shifts waarop hij is toegewezen, en opent op D2 als Al geaccepteerd (E15 10). Shifts waarop hij ja zei maar niet is toegewezen, zijn weer vrij. Bij die regels staat Dit keer niet.
- **Een botsing**, alleen als hij is ingelogd: per shift, met een klus, een blokkade, een toezegging aan een ander of een afspraak in zijn eigen agenda (F5). Ja zeggen kan nog steeds. Wat er botst, staat alleen op zijn eigen scherm (F8 8).

**Wat blijft**

- **Wat een ja betekent.** Hij houdt de shifts waarop hij ja zei vast tot de datum die erbij staat, en niet langer dan zijn eigen termijn (F5, `hold_days`).
- **Wat hij niet ziet**: hoeveel mensen er per shift nodig zijn, wie er al op staat en wie de uitvraag nog meer kreeg (7).
- **F8** gebruikt dezelfde regels en bouwstenen. Wat hier staat, geldt daar ook.

**Gegevens**

Nieuw in stap P.4, de namen zijn een voorstel: `inquiry_items` krijgt een verwijzing naar een shift (`shift_id`). Een regel per dag heeft dezelfde begin- en einddag en geen shift. Het antwoord blijft in `inquiry_responses`: bij een shift of een dag alleen `yes` of `no`, `partly` alleen bij een regel met een periode. De vaste afspraak en een voorstel voor andere afspraken zijn voor alle regels van een project gelijk; de database dwingt dat af. `get-inquiry-by-token` en `respond-to-inquiry` geven en nemen de shifts.

## Klaar wanneer

Een zzp'er beantwoordt op zijn telefoon tien regels in twee minuten, weet tot welke datum zijn ja geldt, en kan zijn antwoord tot die tijd aanpassen.
