# E12 Persoon in het netwerk

| | |
|---|---|
| Route | `/netwerk/:id` |
| Voor wie | eigenaar en planner. Een projectleider ziet de persoon zonder de vaste afspraken |
| Fase | M2. Nieuw. Planning voegt Inplannen, favoriet, de eigen notitie en terugblikken toe in stap P.2 |
| Flows | KE-3, KE-22, KE-24 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

Alles wat het bedrijf met een persoon heeft: de vaste afspraken, wat hij deelt, en de klussen die hij deed. Hier komt een vaste afspraak tot stand. Het is het spiegelbeeld van de pagina die de zzp'er van het bedrijf heeft (F9).

## 3. Wat erop staat

1. **Kop.** De naam, de onderneming, de plaats, en het telefoonnummer en e-mailadres als de zzp'er die heeft ingevuld. Sinds wanneer in het netwerk. De knoppen Inhuren en Uitvragen.
2. **Vaste afspraken.** Per afspraak de naam, de stand, de datum van ingang en de hoofdpunten: de prijs, de eenheid, de toeslagen. Openen toont alles, met de handtekeningen en het document.
3. **Een lopend voorstel**, als dat er is: wat er ligt, van wie het komt, en wat er anders is dan het vorige.
4. **Paspoort.** Deelt hij: zijn certificaten met de stand, zijn verzekeringen, en of zijn intake geldig is. Deelt hij niet: een regel die dat zegt, en dat het bedrijf zijn certificaten ziet bij een klus die hij accepteert.
5. **Beschikbaarheid.** Een kleine kalender voor de komende weken: beschikbaar of niet.
6. **Klussen** bij dit bedrijf: het project, de rol, de dagen en de stand. Met een link naar het dossier.
7. **Uitvragen** aan deze persoon: de lijst van wat er is gevraagd en wat hij antwoordde, zonder optelling.
8. **Groepen** waar hij in staat.
9. **De relatie beeindigen** staat in Meer in de kop, met een lijn erboven (sinds de herziening van de opmaak, 26-12; eerder onderaan).

**Opmaak (26-12).** E12 is een detailpagina (DESIGN 11.4): links het werk, rechts een kolom. In de kop de naam met de avatar, eronder de onderneming, de plaats en sinds wanneer in het netwerk. Rechtsboven Bericht sturen en Inhuren, en Meer. Links staan Vaste afspraken, Klussen bij jullie, Beschikbaarheid en Paspoort, elk een kaart. Vaste afspraken is een accordeon in een kaart (ARCHITECTUUR 3.102): dicht de naam, de dag van ingang en de stand; open de afspraak met de handtekeningen. Een voorstel of een afspraak die op een handtekening wacht, staat open. Beeindigde afspraken staan onderaan in hetzelfde accordeon. Rechts staan Contact (e-mail en telefoon) en Groepen, met Wijzigen dat het venster Groepen kiezen opent. Die kolom is 300 pixels breed en de labels zijn zo breed als het langste label, zodat een e-mailadres als info@meers-eventsupport.nl op een regel past (ronde twee). Op een telefoon en een tablet staat Contact boven het werk: je zoekt hem daar eerst. Groepen staat er alleen als het bedrijf groepen heeft: ze worden gemaakt in Netwerk. Een open uitnodiging (met Herinner) en een beeindigde relatie zijn een melding onder de kop. Na opzeggen is er geen Inhuren en geen lege kaart Vaste afspraken. Bij Nog een afspraak staat boven het formulier een intro, die van het bedrijf; het formulier van de voorwaarden laat zijn eigen zin dan weg. In Klussen bij jullie blijft de periode heel: naast de stand gaat hij als geheel naar een regel onder de rol.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Een afspraak invullen zoals besproken | het formulier voor de afspraken, met een naam en Voor welke rollen: de rollen van het bedrijf om aan te vinken. Niets gekozen is alle rollen. Bij de afspraak staat Voor {rollen} of Voor alle rollen (28-12, ARCHITECTUUR 3.143). `propose-terms`. De zzp'er bevestigt of past aan; de rollen kiest alleen het bedrijf |
| Reageren op een voorstel van de zzp'er | akkoord, een tegenvoorstel of afwijzen. `respond-to-terms` |
| Ter tekening klaarzetten | zodra beide hetzelfde hebben staan. `request-agreement-signature`: het document, en een verzoek voor elk van beide |
| Zelf tekenen | via Te ondertekenen (G2) |
| Een nieuwe afspraak naast de bestaande | met een eigen naam, bijvoorbeeld Leidinggevende |
| Een afspraak vervangen | een nieuwe met een datum van ingang. De oude eindigt op die dag en blijft staan bij de klussen die eronder vielen |
| Een afspraak beeindigen | `end-standing-agreement`. Geldt voor nieuwe klussen |
| Inhuren | naar E6 met deze persoon gekozen |
| Uitvragen | naar E14 met deze persoon als ontvanger |
| De relatie beeindigen | `end_connection`, na een bevestiging. Wat is vastgelegd blijft leesbaar. Zijn paspoort is niet meer zichtbaar |

## 5. Standen

- **Net kennisgemaakt, nog geen afspraak.** De pagina wijst op de eerste stap: vul in wat jullie hebben besproken, of wacht op zijn voorwaarden.
- **In gesprek.** Bij wie de bal ligt, en hoe lang al.
- **Wacht op handtekening.** Wie al tekende.
- **Hij heeft nog niet geaccepteerd.** Alleen de naam en het e-mailadres van de uitnodiging, met de knop Herinner en Intrekken.
- **Projectleider.** Blok 1, 4, 5 en de klussen op zijn eigen projecten. Geen afspraken, geen voorstellen.
- **Na opzeggen.** Alles leesbaar. Geen nieuwe afspraak, geen inhuren.
- **De relatie is beeindigd.** Een regel bovenaan met door wie en wanneer. Klussen en dossiers blijven leesbaar.
- **Laden, mislukt en niet gevonden** volgens de leeswijzer.

## 6. Gegevens

`connections`, `standing_agreements`, `terms_sets`, `terms_proposals`, `documents`, `signature_requests`, de kaart, `profile_certificates` en `org_insurances` voor wie deelt, `network_availability`, `bookings`, `inquiry_history` (DATABASE 5.8, 5.9, 5.10).

## 7. Wie wat mag

Het bedrijf ziet de afspraken die het zelf met deze persoon heeft. Nooit wat hij met een ander bedrijf afsprak, en nooit zijn eigen prijslijst, behalve de set die hij aanbood. De antwoorden van zijn intake staan hier niet: die ziet het bedrijf bij het afronden van een dossier.

## 8. Wat verder belangrijk is

- **Het bedrijf vult in wat er is besproken.** Het is geen aanbod van het bedrijf aan de zzp'er. De pagina zegt dat bij het formulier. Het maakt verschil voor vraag 7 van het dossier: wie de voorwaarden inbracht, wordt vastgelegd.
- **Een voorstel toont wat er is veranderd.**
- **Een getekende afspraak verandert nooit.** Een wijziging is een nieuwe afspraak met een datum van ingang.
- **Kordis stelt geen prijs en geen voorwaarde voor.** De velden zijn leeg, ook bij de tweede afspraak.
- **Geen oordeel over de persoon.** Geen uitkomsten van dossiers en geen sterren. De eigen notitie en de terugblikken van Planning staan in hoofdstuk 10, met hun grenzen. De uitvragen staan hier als lijst. De optelling, hoe vaak gevraagd en hoe vaak nee, staat alleen bij vraag 13 van een dossier, waar hij voor nodig is.
- **Dezelfde bouwstenen als F9.**

## 9. Open punten

1. **Een eigen notitie bij een persoon.** Komt volgens de flows met Planning. Zeg het als de pilotbedrijven dit meteen missen. Bij P.2 (24-12): Planning komt voor de pilot, en de notitie dus ook (hoofdstuk 10).

## 10. Met Planning (P.2, 24-12)

- **De kop** krijgt er Inplannen, Bericht sturen (J8) en de markering Favoriet bij. Inhuren en Uitvragen blijven.
- **Inplannen.** De planner kiest een project, dan een of meer shifts. Te kiezen zijn de projecten met dagen die niet gearchiveerd zijn, en daarin de shifts met een open plek. Per shift staan de dag, begin en eind, de rollen met een open plek, en of hij kan: kan, bezet of onbekend, met een teken bij een botsing. Waarom hij bezet is, staat er niet. Staat hij op een ander project van het eigen bedrijf, dan staat dat project erbij, zoals in Inplannen (J2 8). Dan opent Persoon inhuren (E6) als paneel, met de shifts en de rol ingevuld, verder zoals vanuit Inplannen (J2). Na het versturen staan de plekken in Inplannen op Uitgenodigd. De planner blijft hier, met een regel en een link naar Inplannen van dat project.
- **Inhuren** zonder shifts werkt zoals nu (E6).
- **Favoriet.** Een markering voor het hele bedrijf (E10 hoofdstuk 10). De persoon ziet hem niet.
- **Een eigen notitie.** Een blok met een tekst van het bedrijf over deze persoon, met wie hem het laatst wijzigde en wanneer. Eigenaar en planner lezen en schrijven hem. De persoon ziet hem nooit, en hij komt nooit in een dossier, een klus of een uitvraag. Onder het veld: schrijf alleen wat je ook aan hem zou laten lezen. Bij een verzoek om inzage kan de notitie horen bij wat het bedrijf moet geven.
- **Terugblikken** (J9). Een blok met per afgeronde klus wat het bedrijf gaf en wat de persoon over het bedrijf gaf, zodra het te lezen is, met een link naar J9. Zet de persoon terugblikken op zijn paspoort en deelt hij het, dan staan in blok 4 ook die van andere bedrijven, zonder hun naam, het project en de datum (F1 hoofdstuk 10). Geen gemiddelde en geen optelling.
- **Projectleider.** Inplannen op zijn eigen projecten, de terugblikken van klussen op zijn eigen projecten. Geen notitie en geen favoriet. Geen Bericht sturen: een gesprek met iemand uit het netwerk is van eigenaar en planners (J8 7), en een projectleider begint alleen een gesprek met een collega (P.14).
- **Een crew-leverancier** heeft geen pagina hier. Hij opent in de tab Afspraken met crew-leveranciers (J10).
- **Gegevens.** Bestaand: zoals in hoofdstuk 6. Nieuw in stap P.4, de namen zijn een voorstel: `connection_notes` (E10 hoofdstuk 10), `reviews` (J9), de tabellen van J1 en J2 voor de shifts en de open plekken, en voor bezet alleen ja of nee, zoals in Inplannen.

## Klaar wanneer

Een planner legt met een zzp'er in een paar minuten vast wat ze aan de telefoon afspraken, beide tekenen een keer, en bij de volgende klus staat de afspraak ingevuld.
