# J1 Projectdetail, stap Opzet: Dagen en shifts

Sinds 25-12 (ARCHITECTUUR 3.101) staan de dagen in stap 1 van het project, Opzet, onder de rollen (E4.6), met de kop Dagen en shifts. Er is geen eigen tab Dagen. De route hieronder opent Opzet bij Dagen en shifts.

| | |
|---|---|
| Route | `/projecten/:id/dagen` |
| Voor wie | eigenaar, planner en de projectleider van dit project |
| Fase | MP, Planning in de kern. Nieuw |
| Flows | PL-1, PL-12 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`. De indeling van het project staat in E4.

## 1. Functie

De dagen van het project, met per dag de shifts en per shift hoeveel mensen er per rol nodig zijn. Samen met de rollen is dit stap 1 van het project, Opzet. Wat hier staat, zijn de open plekken in Inplannen (J2).

Een festival van drie dagen met opbouw en afbouw moet erin staan zonder dat de planner dezelfde dag drie keer invult.

## 2. Hoe je hier komt en waar je heen gaat

Van de stap Opzet van het project (E4), onder de rollen. Ook vanuit Inplannen, als hij een shift wil toevoegen of de tijden wil aanpassen. Na het invullen naar Uitvragen (J16), met de knop Volgende: uitvragen (sinds 27-12, P.24).

## 3. Wat erop staat

1. **De stappen van het project** (E4). Opzet is de gekozen stap.
2. **De telling.** Hoeveel dagen, hoeveel shifts, en hoeveel plekken er in totaal nodig zijn, in woorden.
3. **De dagen, onder elkaar.** Elke datum van de periode van het project staat er al. Per dag:

| Onderdeel | Opmerking |
|---|---|
| De datum en de dag van de week | |
| De shifts van die dag | elk met een naam, een begin en een eind. De naam is vrij. Bij de eerste shift staan voorbeelden: opbouw, show, afbouw |
| Per shift wat nodig is | per rol van het project een aantal. Een shift zonder rollen mag, en heeft dan geen open plekken |
| Hoeveel er al staan | per shift, uit Inplannen: 3 van de 4 |
| Geen werk op deze dag | een dag zonder shifts. Hij blijft in de lijst, ingeklapt |

4. **Volgende: uitvragen**, als er rollen en shifts zijn (tot 27-12 Volgende: inhuur). Het is de primaire actie van Opzet (E4 4).

Op een telefoon staat elke dag als een kaart, ingeklapt tot je hem opent.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Shift toevoegen | op deze dag. Begin en eind, ook over middernacht: een shift van 18:00 tot 02:00 hoort bij de dag waarop hij begint. Staan er al shifts op het project, dan staat bovenaan Eerder op dit project: een klik neemt de naam, de tijden en wie je nodig hebt over, elke soort shift een keer |
| Rollen bij een shift | per rol een aantal. Vink je een rol aan, dan begint het aantal bij wat de rol vraagt (Aantal mensen bij E4.6); je zet het per shift hoger of lager. Een rol die er nog niet is, maak je hier met alleen een naam. De rest vul je later in bij Rollen (E4.6) |
| Een dag kopiëren | de shifts en wat nodig is gaan naar de dagen die de planner aanvinkt. Wat daar al stond, blijft staan; de kopie komt erbij |
| Een shift voor elke dag | dezelfde shift met dezelfde rollen op alle dagen van de periode, of op de dagen die hij kiest |
| Tijden of aantallen aanpassen | zie de standen hieronder als er al mensen op staan |
| Shift weghalen | na een bevestiging. Staan er mensen op, dan zegt het venster wie, en krijgen zij een melding |
| Een dag buiten de periode | vraagt eerst of de periode van het project groter wordt (E5) |

## 5. Standen

- **Nieuw project, nog geen shifts.** Alle dagen staan er, leeg, met een regel die uitlegt dat je met een dag begint en hem daarna kopieert.
- **Nog geen rollen.** De dagen kunnen al. Bij Rollen bij een shift staat de weg naar de rollen, bovenaan Opzet, of maak je hier een rol met een naam.
- **Er staan al mensen op een shift en de tijden veranderen.**
  - Een medewerker krijgt een melding en ziet de nieuwe tijden in zijn agenda.
  - Een zzp'er die al accepteerde, krijgt de wijziging als voorstel. Tot hij akkoord geeft, staat zijn plek in Inplannen als Wacht op akkoord over tijden. Zegt hij nee, dan komt de plek open.
  - Crew van een leverancier: de leverancier krijgt de wijziging en kijkt of zijn mensen kunnen (J12). Tot hij antwoordt, staat de plek in Inplannen als Wijziging bij de leverancier (J2 3).
- **Minder nodig dan er staan.** De shift heeft dan te veel mensen. Inplannen toont dat als overboeking; de planner kiest wie blijft (J2). Kordis haalt niemand vanzelf weg.
- **Een dag wordt weggehaald door een kortere periode** (E5). Staan er mensen op, dan kan het niet, en zegt de pagina wie.
- **Na de bevestiging van de planning** (J2) kan alles nog. Wat dan verandert, laat Inplannen zien als gewijzigd na het bevestigen.
- **Gearchiveerd of na opzeggen.** Alles leesbaar, niets aan te passen.
- **Laden, mislukt** volgens de leeswijzer.

## 6. Gegevens

Nieuw in stap P.4, de namen zijn een voorstel: `project_days`, `shifts` met begin en eind als moment met tijdzone, en `shift_needs` met een rol van het project en een aantal. Een wijziging aan een shift met mensen erop loopt via een functie die de meldingen en de voorstellen maakt, nooit via een losse update.

## 7. Wie wat mag

Eigenaar en planner bij elk project, de projectleider bij zijn eigen projecten. Een medewerker ziet deze stap niet; hij ziet zijn eigen shifts in zijn agenda (G1).

## 8. Wat verder belangrijk is

- **Nodig is een aantal mensen, geen bedrag.** Het begrote aantal per rol per shift is wat Inplannen tegenover de geplande mensen zet. Een budget in geld hoort bij Uren en facturatie (ARCHITECTUUR 3.89).
- **De prijs blijft die van de klus.** Een shift heeft geen eigen tarief. Wat iemand krijgt, staat in de afspraken van zijn klus (KE-3, KE-24).
- **Een shift is tijd, geen instructie.** Wat iemand in die shift doet, staat er niet; een zzp'er krijgt geen werkinstructies.
- **Hergebruiken** (PL-12): bij dupliceren van een project (E3) gaan de dagen en shifts mee, verschoven naar de nieuwe periode, zonder namen.

## Klaar wanneer

Een planner zet de dagen van een project met opbouw, show en afbouw erin door een dag te maken en hem te kopiëren, en ziet in Inplannen meteen de open plekken.
