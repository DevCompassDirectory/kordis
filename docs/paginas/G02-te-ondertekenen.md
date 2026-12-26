# G2 Te ondertekenen

| | |
|---|---|
| Route | `/ondertekenen` |
| Voor wie | iedereen met een account |
| Fase | M2. Nieuw |
| Flows | KE-3, KE-6, KE-16, KE-18, KE-22 |

## 1. Functie

Alles wat op iemands handtekening wacht op een plek, en wat hij eerder tekende om terug te vinden.

## 3. Wat erop staat

1. **Kop** met de titel en, onder de titel, hoeveel documenten wachten. Werkt hij ook voor een andere onderneming waar iets wacht, dan staat dat in een melding onder de kop.
2. **Tabs:** Wacht op mij, Wacht op een ander, Getekend. Een tab toont zijn aantal alleen als er iets is; een 0 staat er niet.
3. **De lijst,** in een kaart. Per document een regel; op een telefoon staan de gegevens onder elkaar onder de titel. Rechts staat Lezen en tekenen of Bekijken als knop, of de stand als gewone tekst (wacht op wie, tekent niet, verlopen, ingetrokken). Per document:

| Onderdeel | Opmerking |
|---|---|
| Wat het is | opdrachtbevestiging, vaste afspraak, of een document van een project met zijn naam |
| Van wie, en waar het bij hoort | het bedrijf of de persoon, het project of de klus |
| Gevraagd op, en geldig tot | |
| De knop | Lezen en tekenen, of Bekijken |

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Lezen en tekenen | de pagina van het document, dezelfde inhoud als D3, met een sessie in plaats van een link |
| Bekijken en bewaren | het getekende document met de bewijsbladen |
| Herinner | op de tab Wacht op een ander, voor wie het verzoek deed |

## 5. Standen

- **Leeg.** Per tab een regel in de kaart, met het icoon van het menu: Er wacht niets op je handtekening, Er wacht niets op de handtekening van een ander, Je hebt nog niets getekend.
- **Een verzoek is verlopen.** Het staat er, met de knop om een nieuw verzoek te vragen aan de afzender.
- **Een document is ingetrokken.** Het verdwijnt uit Wacht op mij en staat onder Getekend alleen als hij al had getekend, met de vermelding dat het is ingetrokken.
- **Werken voor twee ondernemingen.** De lijst toont wat bij de onderneming hoort waarvoor hij nu werkt. Een regel zegt of er in de andere ook iets wacht.

## 5a. De pagina van een document

De kop is die van de pagina: de titel van het document, en daaronder van wie het komt en waar het bij hoort. Wie het verzoek deed, ziet daar wanneer het gevraagd is en tot wanneer het geldt. De stand van het hele document (getekend, ingetrokken, verlopen, tekent niet) staat als melding onder de kop. Daarna, elk in een eigen kaart:

1. **Wie er tekent.** Per persoon een regel met de naam en, ernaast, Getekend op de datum, Tekent niet of Nog niet getekend. Wie het verzoek deed, heeft Herinner rechts op de regel van wie nog niet tekende.
2. **Het document,** met de tekst in de maat van de app: lopende tekst zoals elders in de app, en een kopje van het document nooit groter dan de kop van de kaart. Een datum breekt nooit midden in; dat is alleen de weergave, de vastgelegde tekst en zijn hash blijven gelijk. Zolang het niet getekend is, staat Het document openen rechts in de kop van de kaart. Wie het verzoek deed, heeft het als tweede knop van de pagina.
3. **Ondertekenen,** zolang het op hem wacht: zijn naam, het vinkje, wat er wordt vastgelegd, en Ondertekenen over de hele breedte, met Ik teken niet eronder. Ik teken niet opent een venster met de reden, en onderaan rechts Annuleren en Ik teken niet, zoals elk venster.

Getekend, is Document bewaren de knop van de pagina: rechtsboven, en op een telefoon in de balk onderaan. Op D3, zonder de app eromheen, staat die knop in de melding. Een lang woord in de tekst, zoals het kenmerk van het vastgelegde dossier, breekt binnen de kaart: de pagina wordt op een telefoon nooit breder dan het scherm.

## 6. Gegevens

`signature_requests` waar hij de ondertekenaar is of het verzoek deed, met `documents` en `signatures`. Tekenen via `submit-signature` (DATABASE 7.1 en 7.2).

## 8. Wat verder belangrijk is

- **Het getal in het menu** is het aantal op de tab Wacht op mij.
- **Tekenen in de app en via de link is dezelfde handeling** met hetzelfde bewijsblad. De bouwstenen zijn die van D3.
- **Eerst lezen.** De lijst heeft geen knop om meteen te tekenen. Tekenen gebeurt op de pagina van het document.
- **Niet meer tegelijk tekenen.** Elk document apart, ook als het tien opdrachtbevestigingen zijn. Na het tekenen biedt de pagina het volgende aan.

## Klaar wanneer

Iemand die inlogt, ziet aan het getal in het menu dat er iets op zijn handtekening wacht en heeft het na twee klikken gelezen en getekend.
