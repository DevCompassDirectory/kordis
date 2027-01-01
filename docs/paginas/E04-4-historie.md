# E4.4 Projectdetail, tab Historie

Sinds 25-12 (ARCHITECTUUR 3.101) een tab naast de stappen van het project, sinds 27-12 vier (P.24), met Chat (E4 3).

| | |
|---|---|
| Route | `/projecten/:id/historie` |
| Voor wie | eigenaar en planner |
| Fase | M2. Nieuw |
| Flows | KE-15 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

Laten zien wat er op het project is gebeurd, door wie en wanneer. Niets wordt gewist: wat is ingetrokken of geannuleerd, staat hier.

## 3. Wat erop staat

1. **Filters**, zoals de proef (O.55): Iedereen of een persoon; Alles, Uitvragen en antwoorden, Inplannen, Dossiers en tekenen, Project gewijzigd, of Ingetrokken en geannuleerd; Sinds het begin, Laatste 7 dagen of Laatste 30 dagen.
2. **De lijst**, het nieuwste bovenaan. Per regel: het tijdstip, wie het deed, en wat er gebeurde in een zin. Over het hele project: het project en zijn rollen, shifts toegevoegd, gewijzigd of weggehaald, uitgevraagd, iemand bij de uitvraag of eruit, herinnerd, gereageerd (ja op 2 van 3 shifts, of kan niet), andere voorwaarden gevraagd, namen van een leverancier, een aanvraag geweigerd of ingetrokken, iemand op een plek gezet, vastgelegd of van een plek gehaald, en de klussen, afspraken, dossiers en documenten.
3. **Wat iemand binnen tien minuten met meer mensen of shifts deed, is een regel**, met de namen en het aantal: "Petra zette Anna Bakker, Tom Smit en Rik Bakker op een plek", "vroeg 4 partijen uit", "voegde 4 shifts toe: Opbouw op vr, za en zo, Afbouw op zo". Het aanmaken, bevestigen en archiveren van het project voegt nooit samen.
4. **Een regel uitgeklapt** toont Was en Nu per veld: naam, periode, locatie, werkland, begroting en projectleider van het project, en dag, naam en tijden van een shift.

De lijst staat in een kaart over de breedte van de pagina, gegroepeerd per dag: een smalle band met Vandaag, Gisteren of de datum, en per regel alleen de tijd. Elke regel heeft een link onder de zin naar de stap waar hij over gaat: Naar Opzet, Naar Uitvragen, Naar Inplannen of Naar het dossier. De uitleg dat de historie een gewijzigd antwoord noemt maar niet het antwoord zelf, staat achter een ? naast Filter. Toon eerdere gebeurtenissen staat in de voet van de kaart.

## 4. Wat je er kunt doen

Lezen, filteren, en doorklikken naar de stap of het dossier waar de regel over gaat. Verder niets: de historie is niet te wijzigen.

## 5. Standen

- **Leeg.** Alleen de regel dat het project is aangemaakt.
- **Een lang project.** De lijst laadt in delen.
- **Projectleider.** De tab is er niet.

## 6. Gegevens

`audit_log` voor de tabellen die worden bijgehouden, gefilterd op dit project (DATABASE 7.3), en de handtekeningen uit hun eigen tabel, via `project_history` (migratie 0058, herschreven in 0144). Sinds 0144 ook shifts, plekken, uitvragen en wie erin staat, aanvragen bij leveranciers en de begroting. Per vijftig, het nieuwste eerst. Namen via de kaarten. Alleen de klussen van dit bedrijf, niet die lager in een keten.

## 8. Wat verder belangrijk is

- **Een mens, geen systeem.** Bij elke regel staat de persoon die handelde, ook als een functie het uitvoerde.
- **Wat een andere partij deed, staat er ook**, voor zover het dit project raakt: de zzp'er accepteerde, tekende, trok zich terug.
- **Geen prijs, geen uitkomst.** Geen tarief, geen voorwaarden, geen beschikbaarheid uit een antwoord. De begroting van het project staat wel bij Was en Nu: die ziet alleen wie de historie ziet, eigenaar en planner.
- **Geen inhoud van een dossier.** De historie zegt dat een antwoord is gewijzigd voor het vastleggen, niet wat het antwoord was. Na het vastleggen wijzigt er niets meer.
- **De historie hoort niet in de bundel**, maar is wel wat je laat zien als iemand vraagt hoe iets is gelopen. De bundel heeft alleen de tijdlijn van dat ene dossier.

## Klaar wanneer

Een eigenaar kan van elke klus op het project navertellen wat er wanneer is gebeurd, ook als de klus is geannuleerd.
