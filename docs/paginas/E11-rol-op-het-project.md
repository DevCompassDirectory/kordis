# E11 Rol op het project

| | |
|---|---|
| Route | `/projecten/:id/rollen/:rolId` |
| Voor wie | eigenaar, planner en de projectleider van het project |
| Fase | M2. Nieuw |
| Flows | KE-3 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

Een rol op een project vastleggen: wat het bedrijf vraagt, en hoe het werk in deze rol op dit project is georganiseerd. De planner doet dit een keer per rol, zodat hij het niet per persoon hoeft te herhalen.

## 2. Hoe je hier komt en waar je heen gaat

Van de rollen in Opzet (E4.6), of vanuit het inhuren (E6) als hij daar een nieuwe rol maakte. Terug naar Opzet, of na het inhuren terug naar Inplannen (J2).

## 3. Wat erop staat

**Rol toevoegen** (`/projecten/:id/rollen/nieuw`)

Een scherm met drie blokken: Onze rollen (de naam, de eisen als labels, en of de antwoorden meegaan als voorstel), de voorbeelden, en een nieuwe rol.

- **Een rol van Onze rollen of een voorbeeld.** Geen formulier. Een blok met de naam en de eisen als vaste tekst, en alleen wat per project verschilt: het aantal mensen. De periode en het werkland staan op die van het project, met een link om ze te wijzigen. Dan Rol toevoegen, en de rol opent.
- **Een nieuwe rol.** Het formulier van deel 1.
- **Een andere rol kiezen** gaat terug naar de keuze.

**De rol, als hij er is**

Een overzicht, geen formulier. Bovenaan de kaart De rol met de onderdelen van deel 1 als tekst en de knop Wijzigen. Wijzigen opent het formulier in een venster. Daaronder deel 2, en onderaan Persoon inhuren voor deze rol en Bewaren als rol van het bedrijf.

**Deel 1: de rol**

| Onderdeel | Opmerking |
|---|---|
| Naam | de eigen naam van het bedrijf |
| Aantal | hoeveel mensen hij in deze rol zoekt |
| Periode | binnen de periode van het project |
| Werkland | staat op dat van het project. Een ander land dan Nederland zet de regels voor het buitenland aan |
| Vereiste certificaten | gekozen uit de lijst met soorten, per groep. Of Anders, met een eigen naam |

Bij een soort waar de wet iets over zegt, staat een korte aantekening met de bron. Geen prijs: die hoort bij de afspraak met een persoon.

**Deel 2: de elf vragen over het werk**

De vragen 1 tot en met 11, een per scherm, met de naam van het gezichtspunt erboven en de bron eronder. Drie antwoorden die elk een situatie beschrijven. Een toelichting kan altijd. Voorbeelden uit de sector van het bedrijf.

Boven de vragen een regel: deze antwoorden gaan over hoe het werk in deze rol op dit project loopt. Je bevestigt ze later per persoon.

Komen de antwoorden van een eerdere rol, dan staan de elf vragen eerst als overzicht: per vraag het antwoord, en bij een voorstel het label Voorstel. Alles klopt voor dit project bevestigt alle voorstellen in een keer. Klopt er een niet, dan opent Wijzigen die ene vraag. Een nieuwe rol zonder voorstellen begint bij de eerste open vraag, een per scherm, met Naar het overzicht.

Zijn de elf beantwoord, dan klappen de vragen dicht. Er staat dan dat ze beantwoord zijn, met Antwoorden bekijken om het overzicht te openen.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| De rol opslaan | deel 1 is genoeg om mensen uit te nodigen |
| De vragen beantwoorden | elk antwoord is meteen bewaard. Verder kan later |
| Bewaren als rol van het bedrijf | de naam en de eisen komen in de lijst van het bedrijf, voor een volgend project. De antwoorden gaan mee als voorstel |
| Persoon inhuren voor deze rol | naar E6 |

## 5. Standen

- **Nieuw, uit een voorbeeldrol of een eerdere rol.** Naam en eisen zijn ingevuld. Bij een eerdere rol staan de antwoorden er als voorstel: hij ziet ze in een overzicht en bevestigt ze in een keer voor dit project, of wijzigt er een.
- **Vragen open.** Uitnodigen kan. Afronden per persoon niet.
- **Er zijn al mensen uitgenodigd.** De naam, de periode en de bestaande eisen zijn niet meer te wijzigen: de uitnodiging noemde ze. In het venster van Wijzigen staat dan alleen het aantal; op de kaart staat Eis toevoegen. Een vereist certificaat toevoegen kan wel. Iedereen in de rol krijgt dan een melding, en het telt als ontbrekend tot ze het hebben. Verwijderen of wijzigen van een eis kan niet: dat is een nieuwe rol.
- **Er zijn al dossiers afgerond.** De antwoorden wijzigen kan. Het geldt alleen voor wie nog niet is afgerond. De pagina zegt hoeveel dossiers de oude antwoorden houden.
- **Een vraag over de afspraak** (7, 8 en 9): hij beantwoordt ze zoals het bij deze rol meestal gaat. Erbij staat dat hij ze per persoon opnieuw bekijkt.
- **Een rol van een hoofdopdrachtnemer.** Dezelfde pagina, met zijn onderneming als degene die inhuurt.

## 6. Gegevens

`project_roles` met `hiring_org_id` en `checklist_version_id`, `project_role_certificates`, `project_role_answers`, `certificate_types`, `checklist_questions` met `scope = 'role'`, `work_roles` (DATABASE 6.1 en 6.2).

## 8. Wat verder belangrijk is

- **De antwoorden van een rol zijn een uitgangspunt, geen dossier.** Er is hier geen uitkomst. Een uitkomst bestaat pas per persoon.
- **Geen richting zichtbaar.** Net als bij het afronden.
- **Kordis zegt niet welk certificaat bij welk werk hoort.** De planner kiest. De aantekening bij een soort zegt wat de wet zegt, als wij dat bij de bron hebben gelezen, en anders niets.
- **De rol hoort bij een versie van de vragen.** Komt er tijdens een project een nieuwe versie, dan houdt deze rol de zijne.
- **De vragen zijn dezelfde bouwsteen** als op E9: een vraag per scherm, drie situaties, toelichting, bron.

## 8a. In een keten (P.23)

Een zzp'er die iemand meeneemt (KE-5) geeft hem een rol van zijn eigen onderneming. Het project is van het bedrijf, dus hij ziet deze pagina niet. Onder zijn eigen klus staat `/klussen/:id/rol/:rolId`: alleen de elf vragen van die rol, met een regel uitleg (`hire.chain.role.body`), Terug naar je klus en Naar het dossier. Dossier met {naam} op F4 gaat erheen als de rol nog open vragen heeft.

## 9. Besloten

1. **Een eis toevoegen nadat er mensen zijn uitgenodigd kan.** Besloten op 19-12. Wie al een vastgelegd dossier heeft, houdt in dat dossier de eisen van toen. De toegevoegde eis staat bij zijn klus als ontbrekend. Dit vraagt een aanvulling in DATABASE: de melding, en de regel dat toevoegen mag en wijzigen niet.

## Klaar wanneer

Een planner zet een rol op een project met naam, eisen en elf antwoorden in vijf minuten, en bij het volgende project in een minuut.
