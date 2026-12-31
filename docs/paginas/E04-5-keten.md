# E4.5 Projectdetail, Dossiers: Keten

Sinds 25-12 (ARCHITECTUUR 3.101) is dit een onderdeel van stap 3 van het project, Dossiers (E4.1), met de kop Keten. Tot dan was het een eigen tab. Sinds 27-12 is hij stap 4 (P.24, ARCHITECTUUR 3.134); tot 31-12 heette hij Rond maken (O.46).

| | |
|---|---|
| Route | `/projecten/:id/keten` opent Dossiers bij dit onderdeel (E4 6) |
| Voor wie | eigenaar, planner en de projectleider van dit project |
| Fase | M2. Nieuw |
| Flows | KE-5 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

Laten zien wie er via een ander op het project staat. Huurt het bedrijf A in en brengt A twee mensen mee, dan staan die twee hier, onder A. Het bedrijf bovenaan is degene bij wie de Belastingdienst het eerst aanklopt, en moet dus weten wie er op zijn project werkt en of elke schakel zijn zaken regelt.

## 3. Wat erop staat

1. **Een korte uitleg** van wat een keten is en wat het bedrijf hier wel en niet ziet.
2. **De keten als boom.** Per persoon die mensen meebrengt: zijn naam en zijn eigen klus, en daaronder zijn mensen. Per schakel:

| Onderdeel | Opmerking |
|---|---|
| Naam en onderneming | |
| De rollen | de namen zoals de hoofdopdrachtnemer ze gaf |
| De dagen | |
| Certificaten | hoeveel vereiste certificaten ontbreken, als getal |
| Het dossier | of deze schakel een vastgelegd dossier heeft: ja of nee |

Van de eigen klus van de hoofdopdrachtnemer staat de prijs erbij: dat is jullie eigen afspraak. Van een schakel eronder staat geen prijs: wat A aan B betaalt, is de afspraak tussen A en B (ARCHITECTUUR 3.161). Bemiddeling staat hier niet meer: Kordis legt die sinds 0117 niet vast.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Een bericht sturen aan de hoofdopdrachtnemer | bij zijn klus, bijvoorbeeld over een ontbrekend certificaat |
| De klus van de hoofdopdrachtnemer openen | naar zijn paneel in Inplannen (J2) |

Het bedrijf kan in een keten niets wijzigen. De schakels daaronder zijn van de hoofdopdrachtnemer.

## 5. Standen

- **Het onderdeel is er alleen** als iemand op het project mensen meebrengt.
- **Een schakel die nog niet heeft geaccepteerd** staat er niet. Alleen geaccepteerde schakels tellen.
- **Een keten van meer lagen.** De boom gaat dieper. In de praktijk zijn het er twee of drie.

## 6. Gegevens

`chain_for_booking` (DATABASE 10.4). De functie geeft alleen de kolommen die het bedrijf mag zien. De pagina leest de klussen van de schakels niet rechtstreeks.

## 7. Wie wat mag

Wie de bovenliggende klus beheert: eigenaar, planner of de projectleider van dit project. Het bedrijf ziet van een schakel de naam, de rollen, de dagen, de prijs en het aantal ontbrekende vereiste certificaten. Het ziet niet welk certificaat ontbreekt, niet het dossier of de uitkomst, niet de overige afspraken en niet het paspoort. Elke schakel ziet omlaag en niemand ziet omhoog.

## 8. Wat verder belangrijk is

- **De prijs en het verschil zijn zichtbaar, met opzet.** Openheid in ketens is een principe van het product (MASTERPLAN 4.7 en principe 5). Een verborgen marge is waar foute constructies op draaien. De hoofdopdrachtnemer weet dit voor hij begint: het staat op de site (A13) en bij Iemand meenemen (F4).
- **Of een schakel een vastgelegd dossier heeft**, staat in `chain_for_booking` (open punt 1).
- **Geen uitkomst van een ander.** Het bedrijf ziet nooit Zelfstandig, Aandachtspunten of Twijfel van een schakel die niet van hem is.
- **De vraag over leiding en toezicht** stelt Kordis aan de hoofdopdrachtnemer, bij het inhuren van zijn mensen (E6). Het antwoord staat in zijn dossier, niet hier.
- **Het woord marge** staat niet op de pagina. Er staat Verschil.

## 9. Open punten

1. **Opgelost (2.15): ja of nee staat in `chain_for_booking` (DATABASE 10.4).** De vraag was: ziet het bedrijf of een schakel een vastgelegd dossier heeft? De flow zegt: klaar wanneer elke schakel zijn eigen vastgelegde dossier heeft. Het bedrijf kan dat nu niet zien. Ons voorstel: ja of nee toevoegen aan de functie, zonder uitkomst. Dat is een aanvulling op DATABASE 2.0.
2. **Opgelost (2.15): het verschil staat er alleen bij dezelfde eenheid, en bij een dagprijs alleen bij dezelfde uren. Anders de twee prijzen onder elkaar met `chain.difference.none`.** De vraag was: het verschil tonen als bedrag. Een uurprijs boven en een dagprijs onder zijn niet zonder meer te vergelijken. Voorstel: het verschil alleen tonen als beide dezelfde eenheid hebben, anders de twee prijzen naast elkaar.

## Klaar wanneer

Een bedrijf ziet van iedereen die via een ander op zijn project staat de naam, de rol en de prijs, en ziet nergens iets uit het dossier van een ander.
