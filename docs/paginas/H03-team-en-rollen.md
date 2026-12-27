# H3 Instellingen, Team en rollen

| | |
|---|---|
| Route | `/instellingen/team` |
| Voor wie | de eigenaar van een bedrijf |
| Fase | M0. Nieuw. Planning maakt de rol medewerker inplanbaar in stap P.2 |
| Flows | KE-8 |

## 1. Functie

Collega's toegang geven en bepalen wat ze mogen. Met rollen zijn hier de rechten binnen het bedrijf bedoeld: eigenaar, planner, projectleider, medewerker. De rollen op een project staan op H8.

## 3. Wat erop staat

1. **Kop** met de knop Collega uitnodigen.
2. **De lijst.** Per collega: naam, e-mailadres, de rol, sinds wanneer, en wanneer hij voor het laatst inlogde.
3. **Open uitnodigingen:** aan wie, welke rol, verstuurd op, geldig tot. Met Opnieuw sturen en Intrekken.
4. **Wat een rol mag**, als uitklapbare tabel: de tabel uit `paginas/E00-bedrijf-rechten-en-patronen.md`, in gewone taal.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Collega uitnodigen | e-mailadres en rol. `invite-member`. De collega krijgt de link naar D1 |
| Een rol wijzigen | geldt meteen. De collega krijgt een melding |
| Toegang intrekken | na een bevestiging. De collega kan niet meer in de omgeving van het bedrijf. Wat hij deed, blijft staan met zijn naam |
| Het eigenaarschap overdragen | aan een collega, na een bevestiging met het wachtwoord. Er is altijd een eigenaar |

## 5. Standen

- **Alleen de eigenaar.** De lijst heeft een regel. De pagina zegt dat een bedrijf met een persoon prima werkt, en waarvoor een collega handig is.
- **Een projectleider zonder project.** De pagina wijst erop dat hij nog niets ziet tot hij aan een project hangt, of er zelf een maakt.
- **Toegang intrekken van iemand die dossiers vastlegde.** Kan. Zijn naam blijft onder die dossiers.
- **Een zzp'er die zelf inhuurt.** De pagina is er, maar een eenmanszaak heeft meestal geen collega's. De uitleg zegt dat een collega iemand is die meewerkt in zijn administratie, niet iemand die hij inhuurt.
- **Niet de eigenaar.** De pagina is er niet (I2).

## 6. Gegevens

`org_members` met `role` en `is_active`, `access_tokens` voor de open uitnodigingen via een functie, `invite-member` en `accept-org-invite` (DATABASE 3.2 en 3.5).

## 8. Wat verder belangrijk is

- **Een rol geeft rechten, lid zijn niet.** Een medewerker ziet geen klussen, prijzen of dossiers van anderen.
- **Projectleiders krijgen hun projecten op het project zelf** (E3, E5), niet hier.
- **Geen prijs per collega en geen grens aan het aantal.** Het abonnement is een bedrag. Besloten op 19-12.
- **Een medewerker uitnodigen (P.8).** Bij de rol medewerker kiest de eigenaar ook zijn rollen op het werk uit Onze rollen. Ze gaan mee in de uitnodiging en gelden na het accepteren. Eigen personeel (J6) opent dit venster met `?uitnodigen=medewerker`.
- **Een collega die zelf zzp'er is**, houdt zijn eigen onderneming gescheiden. De eigenaar ziet hier niets van zijn paspoort of klussen.
- **De opbouw (26-12).** Je team is een kaart met het aantal en Collega uitnodigen rechts in de kop. Per collega de avatar naast de naam met het e-mailadres, de twee data (Lid sinds, Laatst ingelogd) onder elkaar in een eigen kolom, de rol als keuze en het menu ⋯ met Eigenaarschap overdragen en, onder een lijn, Toegang intrekken. Je eigen rol staat als woord op de plek waar bij de anderen de keuze staat, met de tekst op dezelfde lijn. Bij een crewlid staat onder de rol wat dat betekent. Op een telefoon staat alles onder de naam. Open uitnodigingen is een eigen kaart, met dezelfde kolommen: het adres, de data, de rol, en Opnieuw sturen en Intrekken. In de vensters Collega uitnodigen en Eigenaarschap overdragen staan de knoppen onderaan rechts onder een lijn: Annuleren, dan de handeling. De handeling hoort bij het formulier, dus Enter in een veld verstuurt het ook. Wat een rol mag is een dichtgevouwen kaart.

## 9. Open punten

1. **Een tweede eigenaar.** Nu is er een, zo gebouwd bij 0.10 (ARCHITECTUUR 3.44). Voorstel: een eigenaar, en een planner kan bijna alles. Zeg het als een bedrijf met twee vennoten dit nodig heeft.

## 10. Met Planning (P.2, 24-12)

- **De rol medewerker wordt inplanbaar.** Wie die rol heeft, staat in Eigen mensen in Inplannen (J2) en in Eigen personeel (J6). De planner zet hem direct op een shift, zonder uitnodiging en zonder dossier (PL-5). Alleen de rol medewerker: een planner of projectleider die ook meewerkt, staat er niet (J6 open punt 1).
- **Een medewerker uitnodigen** gaat hier, zoals elke collega, met de rol medewerker. De knop Medewerker uitnodigen in Eigen personeel (J6) leidt hierheen met die rol gekozen. Het venster zegt dat een medewerker iemand is die bij het bedrijf in dienst is, en dat een zzp'er via het netwerk komt (E10), met een klus en een dossier. Kordis vraagt niet na wie in dienst is.
- **Inplanbaar na het accepteren.** Een open uitnodiging staat in J6 onder Uitgenodigd, en nog niet in Inplannen.
- **De rollen op het werk en het interne uurtarief** staan niet hier maar in Eigen personeel (J6). Hier staan alleen de rechten. Bij het uitnodigen van een medewerker kun je zijn rollen op het werk wel al meegeven; ze gelden na het accepteren en zijn in J6 te wijzigen.
- **Wat een rol mag** krijgt de rijen van Planning uit E00 erbij. Voor een medewerker: zijn eigen shifts in de agenda, zich afmelden, de chat van de projecten waar hij op staat (J4) en Berichten (J8).
- **Toegang intrekken** van een medewerker met komende shifts. Het venster zegt op hoeveel shifts hij staat. Na het intrekken komen die plekken open in Inplannen (J2), en krijgen eigenaar en planner een melding.
- **De rol wijzigen** van medewerker naar een andere rol. Zijn komende shifts blijven staan, maar voor nieuwe shifts is hij niet meer te kiezen. Het venster zegt dat.
- **De rol crew.** Een crewlid uitnodigen gaat niet hier, maar via Mijn crew (J13), door eigenaar of planner. In de lijst staan crewleden wel, met het woord Crewlid: de eigenaar trekt hier hun toegang in of geeft ze een andere rol, zoals medewerker (J13).
- **Ook voor een zzp'er die zelf inhuurt** (5). Hij kan, net als een bedrijf, medewerkers en crewleden in dienst hebben (J6, J13).

## Klaar wanneer

Een eigenaar nodigt een planner uit, die logt een kwartier later in en kan precies wat een planner mag.
