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

1. **Filters:** per persoon, per soort gebeurtenis, en een periode.
2. **De lijst**, het nieuwste bovenaan. Per regel: het tijdstip, wie het deed, en wat er gebeurde in een zin. Bijvoorbeeld: uitgenodigd, geaccepteerd, andere afspraken voorgesteld, afgerond, vastgelegd, getekend, ingetrokken met de reden, geannuleerd met de reden, project bewerkt met wat er veranderde.
3. **Een regel uitgeklapt** toont de oude en de nieuwe waarde, waar dat van toepassing is.

De lijst staat in een kaart over de breedte van de pagina, gegroepeerd per dag: een smalle band met Vandaag, Gisteren of de datum, en per regel alleen de tijd. De wegen naar de klus en het dossier staan als links onder de zin, op de lijn van de zin. De uitleg dat de historie een gewijzigd antwoord noemt maar niet het antwoord zelf, staat naast Filter. Toon eerdere gebeurtenissen staat in de voet van de kaart.

## 4. Wat je er kunt doen

Lezen, filteren, en doorklikken naar de klus of het dossier waar de regel over gaat. Verder niets: de historie is niet te wijzigen.

## 5. Standen

- **Leeg.** Alleen de regel dat het project is aangemaakt.
- **Een lang project.** De lijst laadt in delen.
- **Projectleider.** De tab is er niet.

## 6. Gegevens

`audit_log` voor de negentien tabellen die worden bijgehouden, gefilterd op dit project (DATABASE 7.3), en de handtekeningen uit hun eigen tabel, via `project_history` (migratie 0058). Per vijftig, het nieuwste eerst. Namen via de kaarten. Alleen de klussen van dit bedrijf, niet die lager in een keten.

## 8. Wat verder belangrijk is

- **Een mens, geen systeem.** Bij elke regel staat de persoon die handelde, ook als een functie het uitvoerde.
- **Wat een andere partij deed, staat er ook**, voor zover het dit project raakt: de zzp'er accepteerde, tekende, trok zich terug.
- **Geen inhoud van een dossier.** De historie zegt dat een antwoord is gewijzigd voor het vastleggen, niet wat het antwoord was. Na het vastleggen wijzigt er niets meer.
- **De historie hoort niet in de bundel**, maar is wel wat je laat zien als iemand vraagt hoe iets is gelopen. De bundel heeft alleen de tijdlijn van dat ene dossier.

## Klaar wanneer

Een eigenaar kan van elke klus op het project navertellen wat er wanneer is gebeurd, ook als de klus is geannuleerd.
