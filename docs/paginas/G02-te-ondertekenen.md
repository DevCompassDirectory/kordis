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

1. **Kop** met de titel en hoeveel documenten wachten.
2. **Tabs:** Wacht op mij, Wacht op een ander, Getekend.
3. **De lijst.** Per document:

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

- **Leeg.** Er wacht niets op je handtekening.
- **Een verzoek is verlopen.** Het staat er, met de knop om een nieuw verzoek te vragen aan de afzender.
- **Een document is ingetrokken.** Het verdwijnt uit Wacht op mij en staat onder Getekend alleen als hij al had getekend, met de vermelding dat het is ingetrokken.
- **Werken voor twee ondernemingen.** De lijst toont wat bij de onderneming hoort waarvoor hij nu werkt. Een regel zegt of er in de andere ook iets wacht.

## 6. Gegevens

`signature_requests` waar hij de ondertekenaar is of het verzoek deed, met `documents` en `signatures`. Tekenen via `submit-signature` (DATABASE 7.1 en 7.2).

## 8. Wat verder belangrijk is

- **Het getal in het menu** is het aantal op de tab Wacht op mij.
- **Tekenen in de app en via de link is dezelfde handeling** met hetzelfde bewijsblad. De bouwstenen zijn die van D3.
- **Eerst lezen.** De lijst heeft geen knop om meteen te tekenen. Tekenen gebeurt op de pagina van het document.
- **Niet meer tegelijk tekenen.** Elk document apart, ook als het tien opdrachtbevestigingen zijn. Na het tekenen biedt de pagina het volgende aan.

## Klaar wanneer

Iemand die inlogt, ziet aan het getal in het menu dat er iets op zijn handtekening wacht en heeft het na twee klikken gelezen en getekend.
