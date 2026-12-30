# D3 Document ondertekenen

| | |
|---|---|
| Route | `/ondertekenen/:token` |
| Voor wie | wie een document moet tekenen: de zzp'er bij een opdrachtbevestiging of een vaste afspraak, iedereen op een project bij een veiligheidsinstructie |
| Fase | M2. Nieuw |
| Flows | KE-3, KE-5, KE-6, KE-17, KE-22 |

Het patroon staat in `paginas/D00-linkpaginas-patroon.md`.

## 1. Functie

Een document laten lezen en laten tekenen, zonder in te loggen, zo dat er achteraf bewijs is van wie wat wanneer heeft getekend.

## 2. Hoe je hier komt en waar je heen gaat

Uit de mail met het verzoek, of vanaf Te ondertekenen (G2) in de app. Na het tekenen blijft hij op de pagina met de bevestiging en de knop om het getekende document te bewaren.

## 3. Wat erop staat

1. **Wie vraagt dit, en wat is het.** Het bedrijf, de soort document en waar het bij hoort: het project, de klus of de vaste afspraak.
2. **Het document zelf**, leesbaar op de pagina en niet alleen als bestand om te downloaden. Bij een opdrachtbevestiging staat bovenaan een samenvatting: de rollen, de dagen en de afspraken.
3. **Wie er verder tekent**, en wie al heeft getekend.
4. **Het tekenen.**

| Onderdeel | Opmerking |
|---|---|
| Je naam | ingevuld uit het verzoek, te verbeteren als hij fout is gespeld |
| Een vinkje | ik heb het document gelezen en ga ermee akkoord |
| De knop Ondertekenen | bij een vaste afspraak heet hij Akkoord en tekenen (O.34) |

5. **Wat er wordt vastgelegd**, in een uitklapbare regel: naam, e-mailadres, tijdstip, het adres van het apparaat en een kenmerk van het document.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Ondertekenen | `submit-signature`: de handtekening met het bewijsblad. Zijn alle handtekeningen er, dan is het document getekend. Bij een vaste afspraak is daarmee ook de afspraak getekend |
| Het document bewaren | het bestand via een link die kort geldig is. Na het tekenen met het bewijsblad erbij |
| Ik teken niet | een bevestiging met een veld voor een reden. De afzender krijgt een melding. Het verzoek blijft open tot de afzender het intrekt |

## 5. Standen

De standen uit het patroon, en:

- **Al getekend door hem.** De bevestiging, met het tijdstip en de knop om te bewaren.
- **Het document is ingetrokken.** Dat staat er. Er valt niets meer te tekenen.
- **Het document is gewijzigd nadat het verzoek is verstuurd.** Dat kan niet: een document waar een verzoek op loopt, is niet te wijzigen. De functie vergelijkt het kenmerk en weigert als het niet klopt.
- **Niet tot onderaan gelezen.** De knop werkt, maar de pagina vraagt of hij het document heeft gelezen. Wij dwingen het scrollen niet af.

## 6. Gegevens

`get-signing-by-token` en `submit-signature`. `signature_requests`, `signatures` en `documents` (DATABASE 7.1 en 7.2). Een handtekening is door niemand te wijzigen of te verwijderen.

## 8. Wat verder belangrijk is

- **Wat een handtekening hier is.** Een akkoord met een klik, vastgelegd met naam, e-mailadres, tijdstip en het kenmerk van het document. Geen getekende krabbel: die voegt geen bewijs toe. De pagina zegt eerlijk wat het is.
- **Het bewijs zit in de link.** De link is naar zijn e-mailadres gestuurd. Dat hij hem opent, is de koppeling tussen de handtekening en de persoon. Daarom is het token eenmalig en alleen als hash opgeslagen.
- **Een document tegelijk.** Staan er meer klaar, dan toont de bevestiging het volgende.
- **Tekenen kost de zzp'er niets en vraagt geen account.**
- **De opdrachtbevestiging komt uit de vastgelegde antwoorden.** Daarom kan er pas getekend worden na het vastleggen.
- **Of deze vorm van tekenen voldoende is** voor een vaste afspraak en een opdrachtbevestiging, is een vraag voor de jurist (MASTERPLAN 11.3). Voor de pilot gaan we ervan uit dat het volstaat.

## 9. Besloten op 19-12

1. **Bij Ik teken niet is er geen voorstel voor een wijziging.** Een ander voorstel over de afspraken loopt via de klus (D2). Hier is het ja of nee, met een reden.

## 10. In E (O.34, 30-12)

Zoals `proef/sven/tekenen.html`, in het smalle frame en zonder kaart eromheen, zodat de kaarten los op het papier staan. Bovenaan wie het vraagt met initialen, de titel, waar het bij hoort en de soort als pill. Dan een kolom: Wie er tekent, Het document, Ondertekenen. Bij een vaste afspraak heet de knop Akkoord en tekenen. Wat er wordt vastgelegd en wat een handtekening hier is, staan samen in een regel die uitklapt. Ik teken niet is een tekstlink onder de knop. De tab heeft de titel. In de app (G2) blijven de twee kolommen.

## Klaar wanneer

Een zzp'er tekent op zijn telefoon zonder in te loggen, en het bedrijf heeft daarna een document met een bewijsblad dat zegt wie, wanneer en welke versie.
