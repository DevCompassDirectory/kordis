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

Sinds 31-12 in de vorm van de proef (O.47a, ARCHITECTUUR 3.184).

1. **De stappen van het project** (E4). Opzet is de gekozen stap.
2. **De kaart Dagen en shifts**, onder Rollen, met de knoppen Dag toevoegen en Shift toevoegen.
3. **De dagen, als regels die openklappen.** Elke datum van de periode staat er al. Bij hooguit vijf dagen staan de dagen met shifts open. Per dag:

| Onderdeel | Opmerking |
|---|---|
| De dag en de datum | daaronder 1 shift · 3 van 4 staan, of Geen werk op deze dag |
| Per shift de naam en de tijden | met een balk en 3/4, en een potlood voor Shift wijzigen |
| Per rol een aantal | met min en plus, en wat de rol vraagt. Eronder + Rol |
| Onder de shifts | Shift op deze dag, Kopiëren naar andere dagen, Dag verplaatsen en Dag laten vervallen |

4. **De vaste balk onderaan**: wat er staat of mist, en Volgende: uitvragen. Zonder rollen of shifts staat die knop uit.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Shift toevoegen | een naam, begin en eind, per rol een aantal, en op welke dagen. Een shift van 18:00 tot 02:00 hoort bij de dag waarop hij begint. Eerder gebruikt vult een naam en de laatste tijden in. De aantallen beginnen bij wat de rol vraagt; 0 is niet op deze shift |
| Staat hij er al | het venster zegt op welke dag, en Naar de shift opent die dag. Dezelfde shift komt niet dubbel |
| Een aantal wijzigen | met min en plus op de shift. Kordis slaat het zelf op |
| Rol op deze shift | een of meer rollen van het project die er nog niet op staan, met een aantal |
| Shift wijzigen | met het potlood: de naam, de dag en de tijden. Raakt een andere dag of tijd iemand, dan komt eerst het venster Wat verandert er voor wie. Alleen een andere naam geeft geen bericht |
| Shift weghalen | in het venster van Shift wijzigen, langs hetzelfde venster met wie het raakt |
| Dag toevoegen | voor de eerste of na de laatste dag. Er gaat geen bericht uit |
| Dag verplaatsen | alle shifts van die dag gaan mee. Buiten de periode rekt het project op. Staat dezelfde shift al op die dag, dan kan het niet |
| Dag laten vervallen | de shifts vervallen. De eerste of laatste dag valt van het project af, een dag in het midden blijft leeg staan |
| Project verplaatsen | op de kaart Project: alle shifts schuiven evenveel dagen mee |
| Een dag kopiëren | de shifts met hun aantallen gaan naar de dagen die de planner aanvinkt, zonder mensen. Wat daar al staat, komt er niet dubbel op |
| Een dag buiten de periode | vraagt eerst of de periode van het project groter wordt (E5) |

## 5. Standen

- **Nieuw project, nog geen shifts.** Alle dagen staan er, dichtgeklapt, met Geen werk op deze dag.
- **Nog geen rollen.** De dagen staan er, zonder Shift toevoegen, met de regel dat je eerst een rol toevoegt.
- **Er staan al mensen op een shift, of ze zijn gevraagd, en de dag of de tijden veranderen** (O.47b, ARCHITECTUUR 3.185). Eerst het venster Was en Wordt met wie het raakt en een bericht erbij, dan een mail per persoon. Wie ja of nee zei op de uitvraag, wordt opnieuw gevraagd.
  - Een medewerker krijgt een melding en ziet de nieuwe tijden in zijn agenda.
  - Een zzp'er die al accepteerde, krijgt de wijziging als voorstel. Tot hij akkoord geeft, staat zijn plek in Inplannen als Wacht op akkoord over tijden. Zegt hij nee, dan komt de plek open.
  - Crew van een leverancier: de leverancier krijgt de wijziging en kijkt of zijn mensen kunnen (J12). Tot hij antwoordt, staat de plek in Inplannen als Wijziging bij de leverancier (J2 3).
- **Minder nodig dan er staan.** Eerst een vraag met hoeveel mensen op een plek rekenen. Naar 0 kan pas als niemand meer op die rol staat. Na bevestigen heeft de shift te veel mensen. Inplannen toont dat als overboeking; de planner kiest wie blijft (J2). Kordis haalt niemand vanzelf weg.
- **Een dag wordt weggehaald door een kortere periode** (E5). Staan er mensen op, dan kan het niet, en zegt de pagina wie.
- **Na de bevestiging van de planning** (J2) kan alles nog. Wat dan verandert, laat Inplannen zien als gewijzigd na het bevestigen.
- **Gearchiveerd of na opzeggen.** Alles leesbaar, niets aan te passen.
- **Laden, mislukt** volgens de leeswijzer.

## 6. Gegevens

Nieuw in stap P.4, de namen zijn een voorstel: `project_days`, `shifts` met begin en eind als moment met tijdzone, en `shift_needs` met een rol van het project en een aantal. Sinds 0123 ook `add_shifts` en `recent_shift_names`. Een wijziging aan een shift met mensen erop loopt via een functie die de meldingen en de voorstellen maakt, nooit via een losse update.

## 7. Wie wat mag

Eigenaar en planner bij elk project, de projectleider bij zijn eigen projecten. Een medewerker ziet deze stap niet; hij ziet zijn eigen shifts in zijn agenda (G1).

## 8. Wat verder belangrijk is

- **Nodig is een aantal mensen, geen bedrag.** Het begrote aantal per rol per shift is wat Inplannen tegenover de geplande mensen zet. Een budget in geld hoort bij Uren en facturatie (ARCHITECTUUR 3.89).
- **De prijs blijft die van de klus.** Een shift heeft geen eigen tarief. Wat iemand krijgt, staat in de afspraken van zijn klus (KE-3, KE-24).
- **Een shift is tijd, geen instructie.** Wat iemand in die shift doet, staat er niet; een zzp'er krijgt geen werkinstructies.
- **Hergebruiken** (PL-12): bij dupliceren van een project (E3) gaan de dagen en shifts mee, verschoven naar de nieuwe periode, zonder namen.

## Klaar wanneer

Een planner zet de dagen van een project met opbouw, show en afbouw erin door een dag te maken en hem te kopiëren, en ziet in Inplannen meteen de open plekken.
