# J14 Crewlid

| | |
|---|---|
| Route | `/crew/:id` |
| Voor wie | eigenaar en planner van de crew-leverancier |
| Fase | MP, Planning in de kern. Nieuw |
| Flows | PL-10 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

Wat de leverancier van een crewlid nodig heeft: zijn rollen, zijn certificaten, wanneer hij kan, en waar hij is ingezet.

## 2. Hoe je hier komt en waar je heen gaat

Van Mijn crew (J13), van een naam in Beschikbaarheid (J15) of in een aanvraag (J12). Een inzet openen gaat naar de aanvraag (J12). Bij een zzp'er gaat een klus naar zijn dossier (E8), en De afspraken naar de persoon in het netwerk (E12).

## 3. Wat erop staat

1. **Kop.** De naam, In dienst of Zzp'er, bij een zzp'er zijn onderneming, het telefoonnummer en het e-mailadres als hij die invulde, en sinds wanneer in de crew. De knop Rollen kiezen. Sinds 27-12 een regel over delen met je opdrachtgevers (J13): bij een zzp'er of hij instemde, bij iemand in dienst dat hij je keuze per opdrachtgever volgt (J10). Het telefoonnummer en het e-mailadres ziet alleen de leverancier, nooit een opdrachtgever.
2. **Rollen.** Zijn rollen bij jou, met per rol de vereiste certificaten.
3. **Certificaten.** Zijn certificaten met de stand (geldig, verloopt op een datum, verlopen), en per rol wat ontbreekt. Van iemand in dienst als hij zijn paspoort met de leverancier deelt, zoals in Eigen personeel (J6). Van een zzp'er als hij deelt, of tijdens een klus bij jou (E12); anders een regel die dat zegt.
4. **Beschikbaarheid.** Een kleine kalender voor de komende weken: kan, bezet, onbekend, of ingezet bij jou. Bezet zegt niet waarom.
5. **Inzet**, komend en geweest. Per inzet het bedrijf, het project, de shifts, de rol en de stand. Bij iemand in dienst: de stand van de plek in de woorden van Inplannen (J2 3), zoals Afgemeld. Bij een zzp'er: de stand van zijn klus in de woorden van E00 3, met een link naar het dossier.
6. **Bij een zzp'er: de afspraak.** Of je een vaste afspraak met hem hebt, kort, met de link naar E12.
7. **Onderaan:** Uit de crew halen.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Rollen kiezen | zoals in J13 |
| Een inzet openen | naar de aanvraag (J12) |
| Het dossier openen | bij een zzp'er, naar E8 |
| De afspraken | bij een zzp'er, naar E12 |
| Uit de crew halen | zoals in J13 |

Er is geen primaire actie: de pagina is om te kijken. Wat er met een crewlid gebeurt, gebeurt in een aanvraag.

## 5. Standen

- **Uitgenodigd, nog niet geaccepteerd.** Naam, e-mailadres en de rollen, met Herinner en Intrekken. Geen certificaten, beschikbaarheid onbekend.
- **Nog niet ingezet.** Het blok Inzet zegt dat.
- **Een zzp'er deelt zijn paspoort niet.** Blok 3 is een regel.
- **Niet meer in de crew.** Een regel bovenaan met wanneer. De inzet blijft leesbaar.
- **Crew leveren uit, of na opzeggen.** Alles leesbaar. Rollen kiezen kan niet.
- **Laden, mislukt en niet gevonden** volgens de leeswijzer.

## 6. Gegevens

Bestaand: `work_roles` met hun vereiste certificaten, `profile_certificates` van iemand in dienst, en van een zzp'er die deelt of een klus heeft, `bookings` en `dossiers` van een zzp'er, `standing_agreements`, de kaarten.

Nieuw in stap P.4, de namen zijn een voorstel: `crew_members` met de rollen en, vanaf U.2, `share_with_clients` (J13), de inzet uit `crew_request_slots` (J12), en de beschikbaarheid uit `crew_availability` (J15). De pagina leest via `crew_member_detail`.

## 7. Wie wat mag

Eigenaar en planner van de leverancier. Van een zzp'er ziet de leverancier wat hij als opdrachtgever ziet: de kaart, het paspoort als hij deelt of tijdens een klus bij hem, en zijn eigen afspraken met hem. Van iemand in dienst de kaart, en zijn certificaten als hij zijn paspoort deelt, zoals in J6. Nooit waar een crewlid elders werkt, of wat hij met een ander afsprak. Of een zzp'er instemde met delen, ziet de leverancier; aanzetten kan alleen de zzp'er zelf (J13).

## 8. Wat verder belangrijk is

- **De uitkomst van een dossier staat hier niet.** Alleen de stand van de klus in woorden.
- **Bezet zegt nooit waarom.** Niet bij wie, niet wat er in zijn agenda staat, geen uren.
- **Geen oordeel over het crewlid.** Geen sterren, geen telling van hoe vaak hij nee zei.

## Klaar wanneer

Een leverancier ziet van een crewlid in een blik zijn rollen, of zijn certificaten in orde zijn en waar hij de komende weken staat, zonder te zien waarom hij ergens niet kan.
