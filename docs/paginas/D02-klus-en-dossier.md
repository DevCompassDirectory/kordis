# D2 Klus en dossier

| | |
|---|---|
| Route | `/klus/:token` |
| Voor wie | een zzp'er die voor een klus is uitgenodigd, met of zonder account |
| Fase | M2. Nieuw |
| Flows | KE-3, KE-3b, KE-4, KE-5, KE-17, KE-24 |

Het patroon staat in `paginas/D00-linkpaginas-patroon.md`.

## 1. Functie

De belangrijkste pagina voor de zzp'er, en voor de meeste zzp'ers de eerste keer dat ze Kordis zien. Hij moet hier in een minuut kunnen zien wat de klus is en wat er is afgesproken, en ja of nee kunnen zeggen. Alles wat daarna nodig is, komt na het ja.

## 2. Hoe je hier komt en waar je heen gaat

Uit de mail van de uitnodiging. Na het accepteren blijft hij op de pagina voor wat er nog nodig is. Wie een account heeft en is ingelogd, ziet dezelfde inhoud in de app op Klusdetail (F4).

## 3. Wat erop staat

1. **Wie en wat.** Het bedrijf dat uitnodigt, de naam van het project, de plaats en de dagen.
2. **Je rol.** Een of meer rollen, elk met zijn naam en zijn dagen.
3. **De afspraken.** De prijs per uur of per dag zonder btw, bij een dagprijs de uren die bij een dag horen, toeslagen, reisuren, reiskosten, verblijf en maaltijden. Is het de vaste afspraak, dan staat dat erbij met de naam en de datum waarop die is getekend. Wijkt deze klus af, dan staat erbij wat er anders is.
4. **Wat er van je gevraagd wordt.** De vereiste certificaten van alle rollen samen, elk met de stand: heb je, ontbreekt, verloopt voor de klus. Zonder account staat hier alleen de lijst.
5. **Buitenland**, als het werkland niet Nederland is: wat jij moet regelen, waarom, en voor wanneer.
6. **De melding bij de prijs**, als de prijs omgerekend per uur onder de wettelijke grens ligt. Een feit, zonder oordeel, met een link naar de uitleg.
7. **De handelingen:** Accepteren, Andere afspraken voorstellen, Afwijzen.

Na het accepteren maakt het blok met de handelingen plaats voor:

8. **Wat er nog nodig is**, als lijst met een stand per regel: een account, ontbrekende certificaten, de ondernemers-intake, de stukken voor het buitenland, en als het zover is de opdrachtbevestiging om te tekenen.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Accepteren | zonder account eerst naam en wachtwoord, op dezelfde pagina. Daarna `respond-to-booking`: de klus is geaccepteerd, de afspraken zijn bevestigd, hij staat in het netwerk van het bedrijf |
| Andere afspraken voorstellen | zonder account eerst naam en wachtwoord. Daarna: hij past de afspraken aan of kiest een andere van zijn afspraken met dit bedrijf, met een toelichting. Het bedrijf gaat akkoord, wijst af of stelt iets anders voor. De klus is pas geaccepteerd als beide hetzelfde hebben bevestigd |
| Afwijzen | een bevestiging, met een veld voor een reden dat leeg mag blijven. Het bedrijf krijgt een melding |
| Een certificaat toevoegen | de soort kiezen uit de lijst, de vervaldatum en het bestand. Het komt in zijn paspoort |
| De intake invullen | naar de intake (F2), en daarna terug |
| De opdrachtbevestiging tekenen | naar D3, of bij de snelle route op deze pagina |

## 5. Standen

De standen uit het patroon, en:

- **De snelle route.** De opdrachtbevestiging staat er al bij. Hij ziet de klus, vinkt aan dat zijn situatie als ondernemer niet is veranderd sinds de datum van zijn intake, accepteert en tekent in een bezoek. Vinkt hij dat niet aan, dan vult hij een nieuwe intake in en gaat de klus verder via de gewone route.
- **Er loopt een voorstel.** De pagina toont wat hij voorstelde en dat het bij het bedrijf ligt. Of wat het bedrijf terug voorstelde, met Akkoord en Afwijzen.
- **Al geaccepteerd.** De lijst met wat er nog nodig is.
- **Geannuleerd door het bedrijf.** Dat staat er, met de datum. De reden alleen als het bedrijf er een gaf.
- **Het project is voorbij.** De pagina toont de klus zonder handelingen.
- **Toegewezen uit een uitvraag.** Zijn ja op de uitvraag was zijn akkoord. De pagina opent meteen in de stand Al geaccepteerd.

## 6. Gegevens

`get-job-by-token` en `respond-to-booking` (DATABASE hoofdstuk 12). Voorstellen via `propose-terms` en `respond-to-terms`. De feiten bij de prijs uit `booking_terms_facts` (5.9). Certificaten in `profile_certificates`.

## 7. Wie wat mag

Alleen wie het token heeft, en na het accepteren de zzp'er zelf. Hij ziet zijn eigen klus en afspraken. Hij ziet niet wie er nog meer op het project staat, niet de antwoorden van het bedrijf op de vragen voordat het dossier is vastgelegd, en nooit de afspraken van een ander.

## 8. Wat verder belangrijk is

- **De afspraken staan voor de knop.** Hij accepteert nooit iets wat hij niet heeft gezien. Zijn ja legt de afspraken vast met het tijdstip.
- **Kordis stelt nooit een prijs voor.** Het veld voor een ander voorstel is leeg of gevuld met zijn eigen voorwaarden uit zijn paspoort.
- **Geen account voor het ja.** Wie afwijst, hoeft nooit een account te maken.
- **Bij elk vereist certificaat staat waarom het gevraagd wordt**: het bedrijf vraagt het voor deze rol. Kordis zegt niet dat het wettelijk verplicht is, tenzij de soort die aantekening heeft.
- **De melding bij de prijs is een feit en geen waarschuwing in rood.** Er staat wat de grens is, wat het betekent en dat partijen zelf beslissen.
- **Het dossier zelf ziet hij na het vastleggen**: de antwoorden en de uitkomst, hetzelfde als het bedrijf. Tot dan ziet hij dat het bedrijf ermee bezig is.
- **De naam van deze pagina.** Voor de zzp'er is dit de klus. Het woord dossier staat niet in de titel.

## 9. Open punten

1. **Een ander voorstel doen vraagt eerst een account.** Besloten op 19-12. Afwijzen kan zonder.
2. **Ziet de zzp'er de antwoorden van het bedrijf voor het vastleggen?** Nu niet. Er is iets voor te zeggen dat hij ze kan lezen en erop kan reageren voor ze vastliggen. Dat is een vraag voor de jurist en voor jullie (DOSSIER 11.4).
3. **De melding bij de prijs** wacht op het officiele bedrag.

## Klaar wanneer

Een zzp'er die Kordis niet kent, kan op zijn telefoon in een minuut de klus en de afspraken lezen en accepteren, en heeft na het accepteren een lijst met precies wat er van hem nog nodig is.
