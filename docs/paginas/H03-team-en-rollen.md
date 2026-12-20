# H3 Instellingen, Team en rollen

| | |
|---|---|
| Route | `/instellingen/team` |
| Voor wie | de eigenaar van een bedrijf |
| Fase | M0. Nieuw |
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
- **De rol Crew** bestaat in de database voor Planning en staat hier nog niet.
- **Een collega die zelf zzp'er is**, houdt zijn eigen onderneming gescheiden. De eigenaar ziet hier niets van zijn paspoort of klussen.

## 9. Open punten

1. **Een tweede eigenaar.** Nu is er een, zo gebouwd bij 0.10 (ARCHITECTUUR 3.44). Voorstel: een eigenaar, en een planner kan bijna alles. Zeg het als een bedrijf met twee vennoten dit nodig heeft.

## Klaar wanneer

Een eigenaar nodigt een planner uit, die logt een kwartier later in en kan precies wat een planner mag.
