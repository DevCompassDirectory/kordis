# E12 Persoon in het netwerk

| | |
|---|---|
| Route | `/netwerk/:id` |
| Voor wie | eigenaar en planner. Een projectleider ziet de persoon zonder de vaste afspraken |
| Fase | M2. Nieuw |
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
9. **Onderaan:** De relatie beeindigen.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Een afspraak invullen zoals besproken | het formulier voor de afspraken, met een naam. `propose-terms`. De zzp'er bevestigt of past aan |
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
- **Geen oordeel over de persoon.** Geen uitkomsten van dossiers, geen sterren, geen notitie die de zzp'er niet kent. De uitvragen staan hier als lijst. De optelling, hoe vaak gevraagd en hoe vaak nee, staat alleen bij vraag 13 van een dossier, waar hij voor nodig is.
- **Dezelfde bouwstenen als F9.**

## 9. Open punten

1. **Een eigen notitie bij een persoon.** Komt volgens de flows met Planning. Zeg het als de pilotbedrijven dit meteen missen.

## Klaar wanneer

Een planner legt met een zzp'er in een paar minuten vast wat ze aan de telefoon afspraken, beide tekenen een keer, en bij de volgende klus staat de afspraak ingevuld.
