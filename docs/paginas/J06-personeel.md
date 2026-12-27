# J6 Netwerk, tab Eigen personeel

| | |
|---|---|
| Route | `/netwerk/personeel` |
| Voor wie | eigenaar en planner. Het interne uurtarief alleen de eigenaar |
| Fase | MP, Planning in de kern. Nieuw |
| Flows | PL-5 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`. De tabs van Netwerk staan in E10 hoofdstuk 10.

## 1. Functie

De mensen die bij het bedrijf in dienst zijn: wie ze zijn, welke rollen ze kunnen doen en wanneer ze al staan. Wie hier staat, vindt de planner in Inplannen (J2) onder Eigen mensen en zet hij direct op een shift. Geen uitnodiging per klus, geen dossier.

## 2. Hoe je hier komt en waar je heen gaat

Via de tab Eigen personeel in Netwerk (E10). Vanuit Inplannen (J2), met de link bij Eigen mensen. Een medewerker uitnodigen gaat naar Team en rollen (H3). Een medewerker openen toont een paneel van rechts over de lijst (een SidePanel, sinds de herziening van de opmaak, 26-12), met Bericht sturen in de voet. Vanuit het paneel naar Inplannen van een project waar hij op staat, of naar Berichten (J8).

## 3. Wat erop staat

1. **Kop** met de knop Medewerker uitnodigen, voor de eigenaar.
2. **Zoeken en filteren:** op naam, op rol en op een soort certificaat.
3. **De lijst**, op naam. Per medewerker:

| Onderdeel | Opmerking |
|---|---|
| Naam | uit de kaart |
| Rollen | de rollen van het bedrijf (H8) die hij kan doen, als labels |
| Certificaten | als hij zijn paspoort met het bedrijf deelt: een teken als er een verloopt of verlopen is, of als een van zijn rollen een certificaat vraagt dat hij niet heeft. Deelt hij niet, dan staat dat er |
| Komende shifts | hoeveel, en de eerstvolgende: 12 juni, opbouw, en het project |
| Intern uurtarief | alleen voor de eigenaar: het bedrag per uur, of leeg |

4. **Uitgenodigd.** Wie de uitnodiging nog niet accepteerde: naam, e-mailadres, sinds wanneer. De uitnodiging zelf beheer je in H3.
5. **Eerder**, ingeklapt met het aantal: wie geen toegang meer heeft.

Sinds de herziening van de opmaak (26-12) staan zoeken en de rol in de FilterBar, met de stand in het adres (`?zoek=`, `?rol=`). Uitgenodigd is een kaart met het aantal, met Uitnodiging beheren in de kop van die kaart. In het paneel heeft elk deel een kop met zijn knop rechts: Rollen kiezen bij Rollen, Uurtarief invullen of wijzigen bij Intern uurtarief. Een lege lijst staat in een kaart, zonder tweede knop Medewerker uitnodigen. De lijst heeft vanaf 980 pixels breed een kolom per waarde onder een kop, ook voor de eigenaar met het uurtarief. Vanaf 1000 pixels staat elke waarde op een regel; daaronder loopt een korte waarde zoals Nog geen rol soms door op een tweede regel in zijn eigen kolom. Onder 980 pixels staan de waarden onder de naam, een per regel, zoals op een telefoon, zonder koppen en zonder een leeg uurtarief.

**Het paneel van een medewerker:** zijn rollen, zijn certificaten met de vervaldatum en de stand als hij zijn paspoort deelt, zijn shifts in de komende vier weken met het project, de knop Bericht sturen, en voor de eigenaar het uurtarief.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Medewerker uitnodigen | alleen de eigenaar. Naar H3, met de rol medewerker al gekozen. De rollen van het bedrijf (H8) kun je al meegeven; ze gelden na het accepteren en zijn later te wijzigen. Na het accepteren (D1) staat hij hier |
| Rollen geven | in het paneel, eigenaar en planner: kies uit de rollen van het bedrijf (H8). Een rol die er nog niet is, maak je in H8. Geldt meteen in Inplannen |
| Intern uurtarief | in het paneel, alleen de eigenaar: een bedrag per uur, met een datum van ingang. Leeg tot hij het invult; Kordis vult niets voor |
| Bericht sturen | een gesprek met deze medewerker in Berichten (J8) |
| Toegang intrekken | in H3. Zijn komende shifts komen open, zie H3 hoofdstuk 10 |

## 5. Standen

- **Leeg.** De uitleg: hier staan de mensen die bij je in dienst zijn. Je plant ze in zonder uitnodiging en zonder dossier. Een zzp'er hoort niet hier, maar in je netwerk. Voor de eigenaar met de knop; de planner leest dat de eigenaar uitnodigt.
- **Uitgenodigd, nog niet geaccepteerd.** Nog niet in te plannen: zonder account ziet hij zijn shifts niet. Hij staat niet in Eigen mensen in Inplannen. De rollen die je meegaf, gelden pas na het accepteren.
- **Zonder rollen.** Hij staat in Eigen mensen in Inplannen, maar het filter heeft de rol vindt hem niet. De lijst zegt dat hij nog geen rol heeft.
- **Een medewerker die ook zzp'er is**, met een eigen onderneming in Kordis. Hier staat hij als medewerker. Wat hij voor zijn eigen onderneming doet, ziet het bedrijf niet (H3 8); zijn agenda zegt alleen bezet (H6).
- **Zonder eigen agenda** (H6) is zijn beschikbaarheid in Inplannen onbekend.
- **Planner.** Alles, behalve het uurtarief: die kolom en dat veld staan er voor hem niet.
- **Na opzeggen.** Alles leesbaar. Uitnodigen kan niet (E00 2).
- **Laden, mislukt** volgens de leeswijzer.

## 6. Gegevens

Bestaand: `org_members` met de rol `employee` (`org_role` kent hem al), `work_roles` (H8), `profile_certificates`, `invite-member` en `accept-org-invite`.

Nieuw in stap P.4, de namen zijn een voorstel: `member_work_roles` (welke rollen van het bedrijf een medewerker kan doen) en `member_rates` (het interne uurtarief in centen, met een datum van ingang). `member_rates` is een eigen tabel, met beveiliging per rij die alleen de eigenaar laat lezen en schrijven: een kolom op `org_members` zou iedereen lezen die de leden ziet. De certificaten van een medewerker leest het bedrijf alleen als hij zijn paspoort met het bedrijf deelt: een schakelaar Delen met je bedrijf op zijn paspoort (F1), die hij zelf aan- en uitzet (P.8, ARCHITECTUUR 3.99). Deelt hij niet, dan staat er Niet gedeeld. Rollen en uurtarief opslaan gaat rechtstreeks naar de rijen, onder de beveiliging per rij; er is geen status. De uitnodiging draagt de rollen mee in het token (`org_invite`), zoals in J13, en accepteren zet ze in `member_work_roles`.

## 7. Wie wat mag

| Handeling | Eigenaar | Planner | Projectleider | Medewerker |
|---|---|---|---|---|
| De tab zien | ja | ja | nee | nee |
| Medewerker uitnodigen (H3) | ja | nee | nee | nee |
| Rollen geven | ja | ja | nee | nee |
| Het uurtarief zien en invullen | ja | nee | nee | nee |

Een projectleider ziet de medewerkers alleen in Inplannen van zijn eigen projecten, onder Eigen mensen, met hun rollen (J2 7). Een zzp'er die zelf inhuurt, is eigenaar en ziet de tab ook.

## 8. Wat verder belangrijk is

- **Geen dossier.** Een medewerker is in dienst; inplannen is geen inhuren (J2 8).
- **Kordis vraagt niet na wie in dienst is.** Het bedrijf zegt het door de rol medewerker te geven. Bij het uitnodigen staat dat een zzp'er via het netwerk komt (E10), met een klus en een dossier.
- **Het uurtarief is intern.** Alleen de eigenaar ziet het: niet de planner, niet de medewerker zelf, niet in Inplannen en niet op het Planbord. Kordis rekent er nu niets mee. Het is er voor als het bedrijf later Uren en facturatie gebruikt (ARCHITECTUUR 3.89).
- **Geen verlof en geen rooster.** Kordis houdt geen verlof, contracturen of contract bij. Wie zijn agenda koppelt (H6), is daar bezet.
- **De rollen zijn die van het bedrijf** (H8). Er is geen gedeelde lijst.
- **Crewleden** van een crew-leverancier staan in Mijn crew (J13), niet hier.

**Gebouwd in P.8 (24-12).** De tab staat op `/netwerk/personeel`, naast Netwerk. Het paneel van een medewerker opent op dezelfde pagina (`?medewerker=`). Bericht sturen opent sinds P.14 het gesprek met de collega in Berichten (J8); een shift leidt naar Inplannen van zijn project (sinds P.9). Medewerker uitnodigen opent het venster van H3 met de rol medewerker gekozen (ARCHITECTUUR 3.99).

## 9. Open punten

1. **Een collega met een andere rol die ook meewerkt**, zoals een planner die zelf op de bouw staat. Voorstel: in de kern is alleen de rol medewerker inplanbaar. Zeg het als een pilotbedrijf dit nodig heeft.

## Klaar wanneer

Een eigenaar nodigt tien medewerkers uit, geeft ze hun rollen en een intern uurtarief, en de planner vindt ze daarna in Inplannen onder Eigen mensen met het filter heeft de rol, zonder het uurtarief te zien.
