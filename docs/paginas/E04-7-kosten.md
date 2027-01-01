# E4.7 Projectdetail, tab Kosten

Sinds 01-01 (O.54, ARCHITECTUUR 3.203) een tab naast de stappen van het project, voor Chat en Historie. De vorm komt uit `docs/ontwerp/proef/bedrijf/project-kosten.html`.

| | |
|---|---|
| Route | `/projecten/:id/kosten` |
| Voor wie | eigenaar en planner |
| Fase | M2. Nieuw |
| Teksten | TEKSTEN-APP-M2A, Kosten (E4.7): `cost.*` |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

Laten zien wat de mensen op de plekken kosten, volgens de afspraken met ieder van hen. Het telt mee zodra iemand voorlopig op een plek staat. Kordis rekent alleen met de afspraken en stelt geen prijs voor.

## 3. Wat erop staat

1. **Vier tegels.** Begroting, met Wijzigen naar Project bewerken. Voorlopig ingepland: het bedrag, hoeveel plekken gevuld zijn en welk deel van de begroting. Alles gevuld: wat het wordt als elke open plek kost wat een gevulde gemiddeld kost, met wat dat boven of onder de begroting is; boven in de kleur van een melding. Nog open: het aantal plekken, met Naar Inplannen.
2. **Per persoon**, bedragen zonder btw, met een keuze voor een dag en Exporteren. Per persoon: wie (soort en aantal shifts), de prijs uit de afspraak, de uren, de toeslagen met wat de afspraak zegt, de reis en het totaal. Een crewleverancier en een zzp'er met mensen staan als groep met hun totaal, met hun mensen eronder. Samen sluit de tabel. Onder de tabel de uitleg bij crew en bij wie geen prijs heeft.
3. **Waar het op zit**: uren en toeslagen, elk met een balk.
4. **Per dag**: wat elke dag kost, met een balk.

Op een telefoon staat per persoon een blok met het totaal rechts en eronder prijs, uren, toeslag en reis. De tabel schuift nooit opzij.

## 4. Wat je er kunt doen

Een dag kiezen: dan tonen de regels en Samen alleen die dag, de tegels blijven voor het hele project. Exporteren: een csv met een regel per persoon per dag. Naar Inplannen en naar de begroting. Verder niets: Kosten verandert geen afspraak.

## 5. Standen

- Niemand op een plek: een lege stand met Naar Inplannen.
- Geen begroting: de tegel zegt dat, en Wijzigen zet hem.
- Geen prijs in de afspraak: de persoon staat erin met de uren, maar telt niet mee.
- De reis: reis onbekend, tot de stap voor de reis er is (ACTIES-PASCAL).
- Een projectleider of medewerker: de tab staat niet in de balk, het adres geeft I2.

## 6. Elders

- **Inplannen**: boven Wie kan het kaartje Raming voorlopig, met een balk en Alles gevuld, en Naar Kosten.
- **Projecten**: het blok Kosten zegt de raming van de begroting, of Nog geen raming.

## 7. Meldingen en mails

Geen. In een melding of een mail staat nooit een prijs.
