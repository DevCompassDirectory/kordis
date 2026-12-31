# E4.2 Projectdetail, Opzet en Dossiers: Documenten

Sinds 25-12 (ARCHITECTUUR 3.101) is dit een onderdeel van de stap Dossiers (E4.1), met de kop Documenten. Tot dan was het een eigen tab.

Sinds 27-12 (P.24, ARCHITECTUUR 3.134) staat Documenten op twee plekken. In stap 1, Opzet, voeg je een document toe: een keer, voordat er iemand komt. Daar staat de hele lijst met Document toevoegen. In stap 4, Dossiers (E4.1), staat dezelfde lijst zonder Document toevoegen: daar volg je wie tekende.

| | |
|---|---|
| Route | `/projecten/:id/documenten` opent Dossiers bij dit onderdeel (E4 6). In Opzet staat het onder Dagen en shifts |
| Voor wie | eigenaar, planner en de projectleider van dit project |
| Fase | M2. Nieuw |
| Flows | KE-6 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

Documenten die iedereen op het project moet lezen en tekenen, zoals een veiligheidsinstructie of een huisreglement. De planner uploadt een keer, en ziet per persoon wie heeft getekend.

## 3. Wat erop staat

1. **De knop Document toevoegen.** Alleen in Opzet.
2. **De lijst.** Per document: de naam, wanneer het is toegevoegd, of iedereen moet tekenen, en de telling: 8 van 9 getekend.
3. **Een document uitgeklapt:** per persoon de stand (wacht, getekend met datum, weigert met reden) en de knop Herinner.

De opdrachtbevestigingen staan hier niet. Die horen bij het dossier van een persoon.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Document toevoegen | een pdf, een naam (uit de bestandsnaam), alleen lezen of laten tekenen, en voor wie: iedereen op het project of een rol |
| Handtekeningen vragen | `request-signature`: een verzoek per zzp'er die de klus heeft geaccepteerd, en bij een document voor een rol alleen wie die rol heeft |
| Herinner | een herinnering aan een persoon, of aan iedereen die nog niet tekende |
| Intrekken | het document en de open verzoeken zijn ingetrokken. Wat al is getekend, blijft staan als getekend |
| Bekijken en bewaren | het bestand, met de bewijsbladen |

## 5. Standen

- **Leeg.** De uitleg: voeg documenten toe die een zzp'er op dit project moet lezen of tekenen.
- **Iemand komt later op het project.** Hij krijgt de documenten en de verzoeken vanzelf zodra hij de klus accepteert, ook die van zijn rol.
- **Iemand is geannuleerd.** Zijn open verzoek is ingetrokken en telt niet meer mee. Dat geldt ook voor wie de rol van het document verliest.
- **Een nieuwe versie van een document.** Dat is een nieuw document. Het oude trekt hij in. Wie de oude tekende, tekent de nieuwe opnieuw.
- **Upload mislukt.** De melding zegt waarom.

## 6. Gegevens

`documents` met `requires_all_signatures` en `project_role_id`, `signature_requests` en `signatures` (DATABASE 7.1 en 7.2).

## 8. Wat verder belangrijk is

- **Een document waar een verzoek op loopt, is niet te wijzigen.**
- **Geen werkinstructies via deze weg.** Een veiligheidsinstructie en een huisreglement gelden voor iedereen op het terrein. Een document dat de zzp'er voorschrijft hoe hij zijn werk doet, raakt aan gezag. De pagina zegt dat in een regel bij het toevoegen, met een link naar de uitleg.
- **Ook eigen medewerkers tekenen**, als ze op het project staan. Dat komt met Planning. In de kern zijn het de ingehuurde mensen.
- **Tekenen kost niets**, ook niet bij honderd mensen.

## Klaar wanneer

Een planner uploadt een veiligheidsinstructie, en ziet een dag voor de opbouw wie nog niet heeft getekend.
