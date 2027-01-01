# KORDIS-COMPONENTS

**Versie:** 2.0 (concept) | **Datum:** 19-12-2026 | **Status:** ter beoordeling | **Nodig voor:** week 1 van januari

*Dit is een nieuw document, geen bijgewerkte versie van 1.2. De code van fase V is weggegooid en alles wordt opnieuw gebouwd. Versie 1.2 (`claude/KORDIS-COMPONENTS-v01.md`) is archief. Wat daaruit blijft: de drie lagen, de regels voor props, de drie families van status, en de afspraken van 11-12 over de primitives. Wat nieuw is: de bouwstenen van de site (hoofdstuk 7), de linkpagina (5.3), de stand per persoon (3.5), de afspraken als formulier en als blok in plaats van het tariefblok (4.5 tot en met 4.7), de vraag met drie situaties (4.8), een navigatie in plaats van twee shells per soort partij (5.4), en de rechten uit `paginas/E00`.*

Dit document is de inventaris van wat we delen. Per bouwsteen: waar hij woont, welke props hij heeft en welke regel hij bewaakt. Het is afgeleid uit de paginadocumenten, niet andersom. Een bouwsteen die op geen pagina voorkomt, hoort hier niet.

Leidend: KORDIS-DESIGN (hoe het eruitziet en klinkt), de paginadocumenten in `paginas/` (waar iets voorkomt), KORDIS-DATABASE 2.1 (welke gegevens en statussen er zijn), KORDIS-DOSSIER 0.4 (de vragen en de vaste zinnen).

---

## 1. Afspraken

### 1.1 Waar we op bouwen

| Onderdeel | Keuze |
|---|---|
| Taal | TypeScript, overal |
| Interface | React 19 |
| Bouwen en routes | Vite met React Router 8, als framework (ARCHITECTUUR 3.1 en 3.11) |
| Gegevens ophalen | TanStack Query |
| Formulieren | react-hook-form met zod, een schema per formulier |
| Teksten | i18next, een naamruimte per deel |
| Opmaak | Tailwind 4, met de tokens uit DESIGN hoofdstuk 2 als enige bron van kleur |
| Database, inloggen, opslag | Supabase, met de typen die Supabase uit het schema maakt |
| Tests | Vitest voor bouwstenen en helpers, Playwright voor de hoofdflow, de SQL-test voor de rechten |

Dit is de keuze uit het oude BOUWPLAN, en die blijft. Formulieren met react-hook-form en zod is nieuw in dit document: er komen te veel formulieren om het elke keer met de hand te doen.

### 1.2 De mappen

```
src/
  root.tsx        het frame van het framework (ARCHITECTUUR 3.1)
  routes.ts       de lijst van routes voor het framework, met de paden uit core/routing/paths.ts
  app/            de bewakers, de schillen met hun gegevens
  core/
    ui/           primitives: weten niets van Kordis
    patterns/     patronen: kennen de woorden van Kordis, halen niets op
    layout/       PageShell, Rail, LinkPageFrame, SiteFrame
    status/       de registers en de berekende statussen
    auth/         de sessie, de actieve onderneming, rechten
    routing/      paths.ts, useListParams, learnArticles
    i18n/         de opzet van i18next en de gedeelde teksten
    data/         de Supabase-client, de aanroep van functies, de sleutels voor queries
  site/           de publieke site: bouwstenen en pagina's van groep A en B
  modules/
    account/      C en H
    links/        D
    passport/     F1, F2, F6
    network/      E10, E12, F9, J6
    projects/     E2 tot en met E6, E11, J1, J2, J4
    planning/     J5
    messages/     J8
    reviews/      J9
    crew/         J10 tot en met J15
    dossiers/     E7, E8, E9
    inquiries/    E13 tot en met E15, F7, F8
    jobs/         F3, F4
    agenda/       G1, F5, H6
    signing/      G2, D3
    notifications/ G3, H5
    start/        E1
  test/
content/          bovenaan het repo, niet in src/: Leren, het blog en de juridische teksten, als Markdown
```

Het bestand van een route is de pagina zelf, in `site/pages/` of `modules/*/pages/`. `routes.ts` wijst ernaar.

Elke module heeft dezelfde binnenkant: `pages/`, `components/`, `hooks/`, `schemas/` en een `index.ts`. Een module importeert uit `core/` en uit de `index.ts` van een andere module, nooit dieper.

### 1.3 De drie lagen

| Laag | Map | Weet van | Mag importeren uit |
|---|---|---|---|
| Primitive | `core/ui/` | tokens en props | niets, behalve `core/i18n` voor de gedeelde teksten |
| Patroon | `core/patterns/` | de woorden van Kordis, geen gegevens ophalen | `core/ui`, `core/status` |
| Module | `modules/*/components/` | gegevens, hooks, rechten | `core/*`, de `index.ts` van een andere module |

Een primitive kent het woord dossier niet. Een patroon krijgt alles als props en is zonder database te tonen. Alleen een module praat met hooks. De richting is een kant op: `ui`, dan `patterns`, dan `modules`. Deze regel staat vanaf de eerste dag in `eslint.config.js`.

De site is een eigen laag naast de modules. `site/` mag uit `core/ui` en `core/patterns` importeren en nooit uit een module. Dat laatste is de reden dat de voorbeelden op de site dezelfde bouwstenen tonen als de app (7.4).

### 1.4 Namen

| Wat | Regel | Voorbeeld |
|---|---|---|
| Bouwsteen | PascalCase, Engels, een per bestand | `OutcomePill.tsx` |
| Props | de naam plus `Props`, geexporteerd | `OutcomePillProps` |
| Hook | begint met `use` | `usePermission.ts` |
| Helper | camelCase | `personStep.ts` |
| Schema | de naam plus `Schema` | `termsSchema.ts` |
| Zichtbare tekst | nooit in het bestand | |

De bestandsnaam is de naam van de bouwsteen. Geen `index.tsx` met een bouwsteen erin.

### 1.5 Regels voor props

1. **Geen kleur als prop.** Kleur volgt uit betekenis, en betekenis komt uit een enum.
2. **Een status is de enum uit de database, letterlijk.** `state: BookingState`, niet `status: string`.
3. **Geen label waar het label uit de status volgt.**
4. **`className` op elke primitive, alleen voor plaatsing.** Marge, breedte, plek in een raster. Nooit voor kleur, rand of letter.
5. **Varianten zijn een prop met een keuze, geen stapel schakelaars.**
6. **Meer dan drie varianten is een teken** dat we moeten splitsen.

### 1.6 Teksten

Geen zichtbare tekst staat in een bouwsteen. Statuswoorden lopen via een register, zodat een woord op een plek aan een enum hangt:

```ts
// core/status/labels.ts
export const statusLabelKey = {
  dossier_outcome:          { independent: '...', attention: '...', doubt: '...' },
  dossier_state:            { draft: '...', locked: '...', withdrawn: '...' },
  booking_state:            { draft: '...', sent: '...', accepted: '...', declined: '...', cancelled: '...' },
  agreement_state:          { draft: '...', awaiting_signature: '...', signed: '...', withdrawn: '...' },
  document_state:           { added: '...', awaiting_signature: '...', signed: '...' },
  connection_state:         { invited: '...', active: '...', ended: '...' },
  standing_agreement_state: { draft: '...', proposed: '...', awaiting_signature: '...', signed: '...', ended: '...' },
  inquiry_state:            { draft: '...', sent: '...', closed: '...', cancelled: '...' },
  foreign_item_state:       { not_required: '...', to_submit: '...', submitted: '...', overdue: '...', self_check: '...' },
  person_step:              { /* 3.5 */ },
  roadmap_stage:            { /* 7.2 */ },
} as const;
```

Het register staat in `core/status/labels.ts` en volgt de sleutels van TEKSTEN-APP-M2A en -M2C, met `inquiry_answer` erbij en een eigen register voor de knop bij de stand per persoon (ARCHITECTUUR 3.12). Componenten krijgen tekst alleen via `useText()` uit `core/i18n`.

De woorden zelf komen in KORDIS-TEKSTEN en in DESIGN 7.2. Voor de relatie, de vaste afspraak, de uitvraag, Zelf nagaan, de stand per persoon en de vier standen van de tijdlijn staan ze nog niet in DESIGN. Dat is een open punt (hoofdstuk 11).

Een primitive mag `useTranslation('common')` gebruiken, voor woorden als Sluiten en optioneel.

**Een korte periode** in de kop van een project komt van `shortPeriod(from, to)` in `core/i18n/format.ts` met `common.periodShort`: vr 15 tot zo 17 jan 2027 (O.46).

**Een datum breekt nooit midden in.** `wholeDates(sentence: string): ReactNode[]` in `core/i18n/wholeDates.tsx` geeft een zin terug waarin elke datum als dd-mm-jjjj een eigen span heeft die niet breekt. De tekst zelf verandert niet. Elke module gebruikt hem voor een zin met een datum, zoals Getekend op 26-12-2026. Er is geen `index.ts` in `core/i18n`: de import gaat naar het bestand. Voor de dagen van een klus is er `Period` (3.5), en in een document doet `documentHtml` het zelf (7.3).

### 1.7 De drie standen zijn verplicht

```ts
// core/ui/Async.tsx
interface AsyncProps<T> {
  query: UseQueryResult<T>;
  skeleton: ReactNode;              // verplicht
  empty: ReactNode;                 // verplicht bij een lijst: het type eist het zodra er isEmpty is
  isEmpty?: (data: T) => boolean;
  notFound?: ReactNode;             // standaard: de vaste tekst uit 6.3
  children: (data: T) => ReactNode;
}
```

`skeleton` en `empty` zijn verplicht. De stand bij een fout zit erin en is niet te vervangen.

### 1.8 Wanneer iets een gedeelde bouwsteen wordt

Een van drie is genoeg:

- het komt op **drie of meer pagina's** voor
- het bewaakt een **regel die niet mag afwijken** (de uitkomst, wie iets deed, de bron, de afspraken)
- het is een **stand** die anders wordt vergeten

Wat op een pagina staat, blijft bij die pagina. Ook daar geldt: kleine bestanden.

---

## 2. Primitives

`core/ui/`. Geen kennis van Kordis. De vorm staat in DESIGN hoofdstuk 4.

```ts
interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'link' | 'link-muted';   // standaard: secondary. danger is gevuld rood, alleen in een venster of menu. link en link-muted zijn alleen tekst (O.6)
  size?: 'sm' | 'md' | 'lg' | 'xl';  // 30, 36, 40 en 46 pixels hoog; lg is even hoog als een veld, xl alleen op de site (O.6)
  type?: 'button' | 'submit';
  form?: string;              // het id van het formulier, voor een knop die erbuiten staat, zoals in de footer van een Modal
  block?: boolean;
  loading?: boolean;          // de enige plek waar een draaiend teken mag
  icon?: ReactNode;
  href?: string;              // maakt er een link van; form telt dan niet
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
  children: ReactNode;
}

interface CardProps {
  title?: string;
  tip?: ReactNode;            // een ? met uitleg achter de titel, buiten de kop (O.9)
  count?: number | string;    // gedempt achter de titel, als deel van de kop
  as?: 'h2' | 'h3';           // standaard h3; h2 voor een kaart direct onder de titel van de pagina
  region?: boolean;           // de kaart is een gebied met de titel als naam, zoals op het Startpunt
  action?: ReactNode;         // rechts in de kop; zonder ruimte onder de titel
  flush?: boolean;            // de body zonder padding: rijen lopen van rand tot rand
  footer?: ReactNode;         // onder een lijn: Alles bekijken, een aantal of Meer laden
  className?: string;
  children: ReactNode;
}
// E (O.9): wit, rond 14, rand --border-subtle, geen schaduw. Kop 16 20 met de titel 15,5 in gewicht 620, inhoud 18 20, voet 10 16 in 12. Telefoon 14 16
interface DefinitionRowProps { label: string; children: ReactNode; }

interface FieldProps {
  label: string;
  hint?: string;              // onder het veld, nooit in het veld
  error?: string;             // zegt wat er moet gebeuren
  optional?: boolean;         // toont het woord optioneel
  tip?: ReactNode;            // een ? met uitleg achter het label, buiten het label (O.7)
  locked?: string;            // waarom het vastligt
  variant?: 'default' | 'question';   // een vraag: groter label, hele breedte (ARCHITECTUUR 3.16)
  action?: ReactNode;         // een knop op de regel van het veld, size md (36, even hoog als het veld); hulp en fout staan onder de hele rij
  hideLabel?: boolean;        // het label alleen voor een schermlezer, als de titel van de groep erboven het veld al noemt
  wide?: boolean;             // vervallen: doet niets meer, een Field vult altijd zijn cel
  children: ReactNode;        // het veld leest fout, hulp en vergrendeling uit zijn Field
}

interface TextInputProps   { name: string; type?: 'text' | 'email' | 'password' | 'tel'; autoComplete?: string; value: string; onChange: (v: string) => void; }
interface TextareaProps    { name: string; value: string; onChange: (v: string) => void; rows?: number; }
interface AmountInputProps { name: string; value: number | null; onChange: (cents: number | null) => void; suffix?: string; }   // het teken € links in het veld, suffix rechts erin
interface NumberInputProps { name: string; value: number | null; onChange: (v: number | null) => void; min?: number; max?: number; step?: number; suffix?: string; look?: 'arrows' | 'stepper'; stepperSize?: 'row' | 'md' | 'form'; onCommit?: (v: number | null) => void; }   // arrows: rechts in het veld een pijl omhoog en omlaag (Een meer, Een minder), voor uren, dagen en kilometers. stepper: min getal plus, 28, 32 of 36 hoog, voor een aantal mensen of plekken; min uit bij het minimum en leeg, plus vanuit leeg geeft het minimum. onCommit na een pauze van 400 ms. Leeg is null. Een bedrag krijgt geen van beide (O.7)
interface FormLayoutProps  { columns?: 1 | 2; className?: string; children: ReactNode; }   // velden tot 760 breed, twee kolommen vanaf 700; FormWide voor een veld over beide (O.7)
interface TimeInputProps { name: string; value: string; onChange: (v: string) => void; }   // het tijdveld van de browser, 24 uur (P.7)
interface DateInputProps   { name: string; value: string | null; onChange: (v: string | null) => void; min?: string; max?: string; }
interface SwitchProps      { name: string; checked: boolean; onChange: (v: boolean) => void; label: string; hideLabel?: boolean; }   // hideLabel: de naam staat er al naast, zoals de titel van een SettingsBlock
interface CheckboxProps    { name: string; checked: boolean; onChange: (v: boolean) => void; children: ReactNode; disabled?: boolean; indeterminate?: boolean; }   // indeterminate: een half vinkje, aria-checked mixed (O.7)
interface SelectProps<T>      { name: string; value: T | null; onChange: (v: T) => void; options: Array<{ value: T; label: string; group?: string }>; size?: 'md' | 'sm'; label?: string; }
// Geen native select (O.8): een knop met de rol combobox en een menu met de rol listbox, op een vaste plek op het scherm zoals bij Dropdown. md over de hele breedte, 36 hoog, 14; sm een kleine knop van 30, 12, gewicht 550. Het menu minstens 190 breed of zo breed als het veld. De keuze paars, gewicht 600, met een vinkje; een groep een kleine grijze kop. Enter, Spatie en pijl omlaag openen; pijlen, Home en End; een letter springt; Esc sluit, de focus blijft op de knop. Een verborgen input houdt de waarde. In een test kies je met pickOption uit src/test/pickOption.ts
interface ChoiceGroupProps<T> { name: string; value: T | null; onChange: (v: T) => void; options: Array<{ value: T; label: string; description?: string }>; labelledBy?: string; layout?: 'list' | 'row'; columns?: 1 | 2; }   // row: een vak van 34 met lijnen ertussen, de keuze zacht paars (O.7)
// row: een paar korte keuzes als knoppen naast elkaar (DESIGN 11.7, D.4). columns 2: een lijst van vier korte keuzes in twee kolommen vanaf 560 pixels. labelledBy: de id van de kop die de groep noemt, in plaats van een Field

type ListStack = 'sm' | 'lg';   // vanaf 560 of vanaf 980 pixels een raster
interface ListProps    { columns: readonly string[]; header?: string[]; bare?: boolean; stackBelow?: ListStack; children: ReactNode; }
// columns: een kolom per cel van een rij, de primary eerst en de trailing laatst. bare: zonder eigen kader, in een kaart
interface ListRowProps { lead?: ReactNode; primary: ReactNode; secondary?: ReactNode[]; trailing?: ReactNode; href?: string; action?: ReactNode; aside?: { strong: ReactNode; muted?: ReactNode }; stackOnPhone?: boolean; }
// E (O.9): 13 20 (telefoon 12 16), lijn --border-faint, titel 14,5 in gewicht 550; een naam als tekst kapt af na twee regels. Trailing staat vast (flex none); een Button erin is minstens 104 breed, en op een telefoon onder de tekst. aside: twee regels, vet en grijs, in een eigen kolom van de List; op een telefoon onder de tekst
// lead: de Avatar voor de naam, in de eerste kolom. secondary: een waarde per kolom. trailing: altijd in de laatste kolom
interface ListGroupProps { title: string; count?: number; action?: ReactNode; heading?: 'h3' | 'h4' | 'p'; children: ReactNode; }   // heading p: in een voorbeeld op de site
// useListContext() geeft een rij en een groep het aantal kolommen van hun List, stackBelow en de klassen van het subgrid

interface EmptyStateProps   { icon?: ReactNode; title: string; body?: string; action?: ReactNode; variant?: 'page' | 'line'; }   // line: een rustige regel in een kaart, 18 20, 13,5, --text-secondary (O.9)
interface ErrorStateProps   { title: string; body?: string; onRetry?: () => void; }
interface SkeletonProps     { shape: 'row' | 'card' | 'text' | 'pill'; count?: number; }
interface InlineNoticeProps { variant?: 'neutral' | 'alert' | 'info' | 'highlight'; title: string; body?: ReactNode; action?: ReactNode; }   // info: zacht paars met --border-tint, rond 12, 12 18, de actie rechts; highlight: zacht paars, rond 8, een regel die opvalt in een venster (O.9)

interface ModalProps         { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; size?: 'narrow' | 'default' | 'list' | 'wide'; tip?: ReactNode; wide?: boolean; placement?: 'center' | 'side'; anchor?: 'middle' | 'top'; }
// E (O.10): in het midden op elke breedte, ook op een telefoon; size 460, 500 (standaard), 540, 820; wide is size wide. Rond 14, schaduw dialog, kop 16 in 600 met tip. Geen kruisje: Esc en Annuleren sluiten, dus een venster zonder eigen knop om te sluiten heeft een voet met Sluiten of Annuleren. Side (SidePanel) houdt zijn kruisje tot fase 6
interface ModalListProps     { items: Array<{ label: ReactNode; value: ReactNode }>; }   // een korte lijst in een venster, vet en waarde met een lijn ertussen (O.10)
type SidePanelProps = Omit<ModalProps, 'placement'>;   // een paneel van rechts, de hele hoogte (DESIGN 11.5, D.4)
interface SplitButtonProps   { label: string; onClick: () => void; items: DropdownProps['items']; disabled?: boolean; }   // de hoofdactie met een pijltje voor de andere keuzes (D.4)
interface InfoTipProps       { text: ReactNode; more?: ReactNode; label?: string; }   // de ? van 18 (O.11): aanwijzen en focus tonen, een klik houdt open, Esc of ernaast sluit, hoogstens een open; vlak 270 donker, opent naar links aan de rand, dicht neemt geen ruimte; het vlak staat vast onder de knop (fixed), zodat een kaart of een afgekorte titel het niet afknipt, en in de kop van een accordeon klapt een klik de rij niet open. Kent geen routes
interface HelpTipProps       { text: ReactNode; article?: string; newTab?: boolean; label?: string; }   // core/content: InfoTip met Meer in Help uit helpIndex.ts; niet in het register geen link; in een Modal (useInModal) of met newTab in een nieuw tabblad
interface YesNoProps<V>      { options: Array<{ value: V; label: string; tone?: 'yes' | 'no' | 'later' }>; value: V | null; onChange: (v: V) => void; labelledBy?: string; label?: string; size?: 'md' | 'sm'; disabled?: boolean; }   // Ja, Nee en soms een derde als een rij (O.11), radiogroep met pijltjes; ja paars, nee grijs, later lila
interface TooltipProps       { content: ReactNode; children: ReactElement; side?: 'top' | 'bottom'; }   // donker, bij aanwijzen en focus, Esc sluit (DESIGN 11.6, D.4)
interface PillProps          { tone?: 'neutral' | 'brand' | 'alert'; dot?: boolean; className?: string; children: ReactNode; }   // een label dat nooit breekt, rond 6; alert alleen voor te laat (O.6)
interface BadgeProps         { count: number; label?: string; variant?: 'solid' | 'soft'; }   // het paarse getal, soft in zacht paars; nooit rood; niets bij nul, 99+ (DESIGN 5.4, O.6)
interface ConfirmDialogProps { open: boolean; onClose: () => void; title: string; body: ReactNode; confirmVerb: string; variant?: 'default' | 'danger'; confirmText?: string; onConfirm: () => Promise<void>; }   // confirmText: de handeling staat uit tot je de naam typt, common.confirm.type (O.10)
interface TabsProps          { tabs: Array<{ key: string; label: string; count?: number }>; active: string; onChange: (key: string) => void; variant?: 'line' | 'segmented'; end?: ReactNode; }
// E (O.11): line is .tabs2, tekst 14, gekozen paars in 600 met een streep van 2, de telling een Badge soft; segmented is de subtab, hoekig 7 14 in 13 met een streep van 2, gekozen --surface-tint-strong, de telling grijs
// tabPanelProps(key) geeft het paneel onder Tabs de id, de rol en de koppeling met zijn tabblad (stap 0.1). end: alleen bij line
function useTabOverflow<T extends HTMLElement>(current: unknown): { ref: RefObject<T | null>; fade: string };   // voor elke rij tabs die misschien niet past
interface DropdownItem       { label: string; onSelect: () => void; danger?: boolean; divider?: boolean; }   // divider: een lijn boven dit item
interface DropdownProps      { trigger: ReactNode; items: DropdownItem[]; align?: 'start' | 'end'; block?: boolean; buttonClassName?: string; header?: ReactNode; }
// header: een deel bovenaan dat je niet kunt kiezen en dat het menu zijn naam geeft, zoals wie er is ingelogd
// De vorm van het popmenu in de proef (O.8): rond 10, rand --border-subtle, schaduw md, padding 4; een item 7 bij 10, rond 6, tekst 14; de kop 12 grijs met een lijn eronder; gevaar rood. De knop is secundair, 36 hoog
interface PopoverProps       { anchor: HTMLElement | null; onClose: () => void; label: string; children: ReactNode; className?: string; }   // O.56: open zolang er een anker is
// Een venster aan een element, zoals het venster bij een project in de Agenda (ARCHITECTUUR 3.206): role dialog met label, vast onder het anker en links uitgelijnd, omhoog als er onder geen ruimte is, 8 van de rand, hoogstens 70% van het scherm hoog en dan schuivend, onder 700 de volle breedte min 8. Opnieuw gemeten bij schuiven en een ander formaat. De focus gaat erin; Esc en een klik ernaast sluiten, de focus terug naar het anker; met Tab eruit sluit hij. Het uiterlijk van Dropdown
interface DisclosureProps    { summary: ReactNode; defaultOpen?: boolean; flush?: boolean; children: ReactNode; }   // flush: zonder inspringen onder het pijltje
interface AccordionProps     { separate?: boolean; bare?: boolean; variant?: 'list' | 'rows'; columns?: Array<{ label: ReactNode; tip?: ReactNode }>; template?: string; titleLabel?: ReactNode; children: ReactNode; }
// E (O.11): rond 14 zonder schaduw, lijnen --border-faint, titel 14,5 in 550, chevron 14. list: een kopregel op verzonken met de namen van de kolommen (12, 600) en een ? per kolom, elke rij in de kolommen van template vanaf 560, hover en open verzonken; op een telefoon valt de kop weg en staan de cellen onder de titel. rows: vlakke rijen, hover kleurt alleen de titel en de chevron paars   // separate: elk item een eigen kaart, met ruimte ertussen, zoals Per dag
interface AccordionItemProps { title: ReactNode; meta?: ReactNode; aside?: ReactNode; asideInline?: boolean; lead?: ReactNode; leadSize?: 'check' | 'avatar'; cells?: ReactNode[]; defaultOpen?: boolean; onToggle?: (open: boolean) => void; flush?: boolean; children: ReactNode; }
// asideInline: aside blijft op de regel van de titel. flush: het open deel zonder padding, voor een List bare
// AccordionCount is het getal met een woord rechts, neutraal (ARCHITECTUUR 3.102)

interface FileDropzoneProps { accept: Array<'pdf' | 'jpg' | 'png'>; maxSizeMb?: number; onSelect: (file: File) => void; reason?: string; uploading?: boolean; }
interface AvatarProps       { name: string; src?: string | null; size?: 'sm' | 'md' | 'lg' | 'xl' | 'bar'; shape?: 'person' | 'open'; }   // 22, 28, 32, 52 en 30 (bovenbalk); voor iedereen tint met paarse letters; open is een gestippelde cirkel (O.6)

// core/ui/useToast.ts
toast.confirm('...');                 // stil, verdwijnt vanzelf
toast.problem('...', { onRetry });
```
E (O.10): een donker vlak onderaan in het midden, 24 boven de rand, wit 13, rond 10; met een vaste balk erboven via `--sticky-bar-h`. Een gewone melding heeft geen kruisje, een probleem wel en blijft staan.

`useTabOverflow`, `DropdownItem` en `ListStack` komen uit `core/ui`; `useListContext`, `listWide` en `subgridRow` uit `core/ui/List`.

De regels die hier gelden:

- **Een primaire knop per scherm.** `danger` is nooit gevuld. `loading` zet ook `disabled`.
- **`TextInput` heeft geen placeholder.** Hulp staat onder het veld.
- **Optioneel staat tussen haakjes achter het label**: "Toelichting (optioneel)", zonder gedachtestreepje (ARCHITECTUUR 3.15).
- **`danger` krijgt bij hover `--danger-bg`**, nooit de kleur van een uitkomst.
- **`AmountInput` werkt in centen** en toont € 47,50. Het veld is leeg tot iemand typt. Er bestaat geen prop voor een voorbeeldbedrag (4.5).
- **Een `Field` heeft geen vaste breedte.** Hij vult zijn cel, en het formulier kiest de kolommen: `grid gap-4 sm:grid-cols-2`, zodat de rechterranden van de velden gelijk liggen. `TextInput`, `DateInput`, `NumberInput`, `AmountInput` en `Select` vullen hun cel ook. Een veld dat smal moet zijn, krijgt een cel of een wrapper met een breedte. Een kort veld met een lange hulptekst, zoals Aantal mensen, beslaat de hele rij met het veld in `sm:w-[calc(50%-0.5rem)]`: het veld eindigt dan op de eerste kolom van het raster eronder en de hulp houdt de volle breedte. `wide` doet niets meer.
- **Velden en selects zijn 40 pixels hoog.** Een knop op de regel van een veld, zoals Kopieer of Nieuwe rol, staat in `Field.action` en is `size="lg"`, even hoog als het veld. De hulp en de fout staan dan onder de hele rij.
- **`hideLabel`** is voor een veld dat de titel van zijn groep erboven al noemt: een label herhaalt nooit de titel van zijn groep. Het label blijft er voor een schermlezer. `Switch` heeft hetzelfde, voor een schakelaar naast de titel van een `SettingsBlock`.
- **Vergrendeld ziet er alleen bij een invoerveld en een tekstvak verzonken en gedempt uit** (read-only). Een vergrendelde `Select` is een uitgeschakelde knop via `Field.locked`, en een gewone `Select` heeft de gewone kleur van tekst.
- **De suffix van `NumberInput`** staat tot drie tekens (%, km, uur) rechts in het veld, en langer (minuten, dagen) naast een veld van 96 pixels. Zo dekt hij het getal nooit af en leest hij nooit als een placeholder. Hij hoort bij de naam van het veld voor een schermlezer.
- **`ChoiceGroup` met `layout="row"`** houdt zijn eigen breedte. Op een telefoon vult een rij die breekt zijn regels gelijk. Een keuze uit twee tot vier korte opties is een rij; vier korte opties in een lijst krijgen `columns={2}`.
- **`Card` is de kaart van het Startpunt.** Een kopband van minstens 48 pixels met de titel op 14/20 semibold, het aantal gedempt ernaast (`count`) en de handeling van de kaart rechts, die onder de titel gaat als er geen ruimte is. De body heeft 16 pixels padding, of geen met `flush`: dan lopen een `List bare`, rijen of een accordeon van rand tot rand, en houdt de kaart zijn ronde hoeken. De voet staat onder een lijn, voor Alles bekijken, een aantal of Meer laden; zijn delen staan uit elkaar, het laatste rechts. Geen kaart in een kaart, en geen `List` met een eigen kader in een kaart. Een kaart geeft geen `data-` attributen door: wie ze nodig heeft, zet ze op een div eromheen.
- **`List` is een raster met vaste kolommen**, geen flexbox. Elke rij is een `subgrid` van de lijst, zodat de kolommen in elke rij gelijk staan. Onder 560 pixels, het eerste breekpunt uit ARCHITECTUUR 3.3, wordt een rij een gestapelde regel: de naam boven, de waarden op een regel met een punt ertussen, of elk op een eigen regel met `stackOnPhone`.
- **Een kolom per cel.** De primary, elke secondary en de trailing hebben elk een kolom; `trailing` staat altijd in de laatste, ook als een rij minder waarden heeft. `lead`, de Avatar op md (28 pixels), deelt de eerste kolom met de primary en vraagt geen eigen kolom. Heeft een rij meer cellen dan de lijst kolommen, dan zegt de app dat bij de ontwikkeling een keer per lijst met `console.error`, en breekt de trailing naar een eigen regel in plaats van een waarde af te dekken. Hij gooit nooit een fout, zodat een pagina met oude kolommen blijft werken.
- **Gestapeld begint alles onder de naam.** Met een `lead` springen de waarden en de trailing in met de breedte van de avatar plus de gap, en krijgt de trailing een eigen regel onder de waarden, zodat een knop de naam nooit tot een paar woorden per regel perst. Een lege waarde (`""`) houdt zijn kolom in het raster en valt weg uit de gestapelde regel, zonder punt en zonder gat.
- **`stackBelow="lg"`** houdt een rij gestapeld tot 980 pixels, de lg van dit project. Dat is voor een brede lijst met vijf of zes kolommen naast het menu van 232 pixels, die tot dan maar 280 tot 700 pixels heeft. Een waarde die gestapeld anders luidt dan in een kolom, geeft beide: een span met `lg:hidden` en een met `max-lg:hidden`.
- **Kolommen zijn delen van de ruimte** (`minmax(0,Nfr)`), met een vaste ondergrens alleen voor de naam, zodat de kolommen blijven staan welk filter er ook aan is. Een kolom op `max-content` is alleen voor een korte laatste waarde, zoals het tarief. De eerste en de laatste kolom houden ook de padding van de rij (16 pixels), en de eerste ook de avatar met zijn gap (40 pixels): een naamkolom van 13rem laat 152 pixels voor de naam.
- **`ListGroup`** is een kop met een telling boven een deel van een lijst, en hoort in een `List`: `<List><ListGroup>rijen</ListGroup></List>`. Hij volgt de `stackBelow` van zijn lijst. Buiten een lijst zegt hij dat bij de ontwikkeling met `console.error`. Een groep die los op de pagina zou staan, is een `Card` met de titel en het aantal en een `List bare` erin. Dossiers (E4.1) groepeert per rol, de lijst van de Agenda per week, en het voorbeeld op de site. Inplannen heeft per soort een kaart.
- **`Accordion`** (ARCHITECTUUR 3.102): een lijst waarin elk item openklapt. Dicht is het een nette regel met de naam, een regel eronder en rechts wat aandacht vraagt; open staan de gegevens en de weg verder. Voor elke lijst van dingen met meer dan twee gegevens, zoals de projecten op E2. `separate` maakt van elk item een eigen kaart, voor grote items zoals de dagen van Per dag.
- **De aside van een `AccordionItem`.** Een kort ding blijft op elke breedte rechts op de regel van de titel: een `AccordionCount` met alleen een getal doet dat vanzelf, voor iets anders kort is er `asideInline`. Een aside met woorden, zoals 2 wachten op jou, gaat op een telefoon onder de titel, zodat hij de titel nooit perst.
- **`flush` op een `AccordionItem`** haalt de padding van het open deel weg, voor een `List bare` met rijen van rand tot rand. Een archief onder een kaart, zoals Afgewezen en geannuleerd of Eerdere intakes, is `<Accordion separate><AccordionItem flush aside={<AccordionCount>…}>` direct onder die kaart, nooit een `Disclosure` erin. In een `Card flush` staat een `AccordionItem` in een gewone `ul`, zonder het kader van `Accordion`, zoals de negen gezichtspunten op E8.
- **`Disclosure`** klapt een uitleg in en uit: een zin of twee, nooit een lijst. Een lijst klapt in met `Accordion`. De inhoud houdt de kleur van de tekst eromheen; een stillere regel geeft zichzelf zijn kleur. `flush` haalt het inspringen onder het pijltje weg. De uitleg bij de uitkomst, de voorbeelden bij een vraag, de uitleg bij een vraag van de intake, en de vragen op de site.
- **Een modal onderbreekt alleen voor iets wat niet terug te draaien is.**
- **De titel van een `Modal` en een `SidePanel`** staat op 15/24 semibold, als een deel van een pagina. Open is het venster een kolom: alleen de body schuift, en de footer met de knoppen blijft altijd in beeld, ook bij een paneel op een telefoon. Alleen open zet het de weergave, zodat een gesloten venster verborgen blijft. Een venster in het midden is 460 pixels breed, met `wide` 820; een paneel 480, met `wide` 720. Onder 560 pixels staat een venster onderaan en een paneel over de hele breedte.
- **De knoppen van een venster staan in `footer`**, rechts onder een lijn: Annuleren (secondary) en dan de handeling (primary of danger). In een paneel met meer knoppen staat de volgende stap rechts en wat iets beëindigt, zoals Annuleren of Aanvraag intrekken, links; op een telefoon over de hele breedte. Een formulier in de body wordt verstuurd met `<Button type="submit" form="id-van-het-formulier">` in de footer. De browser ziet die knop dan als de knop van het formulier, dus Enter in een veld kiest hem ook. Het id is uniek op de pagina.
- **Een venster waarvan de inhoud laadt, houdt zijn hoogte.** De vaste delen, zoals de uitleg en het zoekveld, staan er meteen, en het skelet en de lijst delen een wrapper met een minimale hoogte.
- **De maximale grootte van een bestand is tien megabyte.**
- **Geen groen bij een melding.** Groen bestaat op een plek: de uitkomst Zelfstandig. Een melding heeft een paarse rand bovenaan, bij een probleem een rode (DESIGN 11.6).
- **De titel van een melding** staat op 14 met gewicht 600 (DESIGN v2).
- **`InlineNotice`** geeft de zin een basis van 16rem: een handeling in `action` die er niet naast past, gaat eronder.
- **`Pill` heeft nooit een rand en breekt nooit**, in geen enkele toon: een lange tekst kapt af met een beletselteken. Neutraal staat op `bg-surface-side` (neutral-100 in licht, #131128 in donker), omdat `surface-sunken` (#fbfaff) op een witte kaart bijna onzichtbaar was (DESIGN `.k-pill`). Een uitkomst is altijd een `OutcomePill`, met een rand. Roze, blauw en lila zijn nooit voor een fout, een waarschuwing of een uitkomst.
- **`Tabs` heeft twee varianten.** `line` voor tabs op een pagina, met 10 pixels aan elke kant op een telefoon en 12 vanaf 560; `segmented` voor twee of drie keuzes in een blok, zoals Per dag en Per persoon, of een tweede rij onder `PageTabs`. `end` zet iets rechts op dezelfde onderlijn, zoals een link of een ghost-knop; de lijn loopt onder de tabs en `end` samen door.
- **`useTabOverflow` is de enige plek voor tabs die niet passen** (ARCHITECTUUR 3.119). De rij schuift opzij zonder schuifbalk, de rand waar er meer is vervaagt over 32 pixels, en de tab waar je bent (`aria-current="page"` of `aria-selected="true"`) blijft 32 pixels van die rand: na het laden, na een wissel, als de rij of een tab van maat verandert, en na `document.fonts.ready`. `PageTabs` en de line-variant van `Tabs` gebruiken hem; een eigen rij tabs ook.
- **`Dropdown`**: een handeling die iets beëindigt, zoals Archiveren, Intrekken of Uitloggen, staat als laatste in Meer, met `divider` erboven. `header` geeft het menu een naam; zonder header heet het menu naar zijn knop. Escape sluit het menu, ook als de focus nog op de knop staat. Na een klik gaat de focus naar het eerste item zodra het menu staat, zodat de pijltjes meteen werken.

Tokens die sinds 1.3 van DESIGN zijn bijgekomen en die we houden: `--elevation-sm` en `--elevation-md` in plaats van de schaduwen, en `--danger-bg`. De lettertypen staan op onze eigen server. Er is geen schreefletter, ook niet op de site. Sinds DESIGN v2 (26-12) komen daar `--surface-side`, `--on-interactive`, de accenten roze, blauw en lila en `--gradient-brand` bij; ze gaan in D.4 naar `src/index.css` (ARCHITECTUUR 3.112).

---

## 3. Status

`core/patterns/status/` en `core/status/`. Hier spreken het schema en de interface dezelfde woorden.

### 3.1 De drie families

| Familie | Bouwsteen | Vorm | Kleur |
|---|---|---|---|
| Uitkomst | `OutcomePill` | ronde pil met woord en stip | groen, oranje, rood |
| Proces | `StatusChip` | rechthoekig | neutraal, merkkleur bij afgerond |
| Termijn | `DeadlineRow` | een regel met een datum | neutraal, rood bij verstreken |

Per ding is er hooguit een status van elke familie in beeld.

### 3.2 Uitkomst

```ts
interface OutcomePillProps { outcome: DossierOutcome; size?: 'md' | 'lg'; }
```

- **De enige plek met groen en oranje.**
- **De pil staat nooit alleen.** De onderbouwing staat erbij of is een klik verder (4.1).
- **Alleen op een dossier en in het overzicht van dossiers** (E7, E8, en de klus van de zzp'er na het vastleggen). Niet in de lijst van mensen op een project, niet in het netwerk, niet bij een persoon, niet in een keten. Dat is strenger dan 1.2: daar mocht de pil nog op een regel van een klus.
- Geen score, geen percentage, geen voortgang.

### 3.3 Proces

```ts
type ProcessState =
  | { kind: 'dossier';            state: DossierState }
  | { kind: 'booking';            state: BookingState }
  | { kind: 'agreement';          state: AgreementState }
  | { kind: 'document';           state: DocumentState }
  | { kind: 'connection';         state: ConnectionState }
  | { kind: 'standing_agreement'; state: StandingAgreementState }
  | { kind: 'inquiry';            state: InquiryState }
  | { kind: 'inquiry_answer';     state: 'waiting' | 'assigned' | 'not_this_time' | 'lapsed' }
  | { kind: 'slot';               state: SlotState }        // Planning, 3.7
  | { kind: 'shift';              state: ShiftState };      // Planning, 3.7

interface StatusChipProps { status: ProcessState; emphasis?: 'default' | 'solid'; }
```

Een chip voor tien soorten. Het type voorkomt dat de status van een klus op een document komt. `inquiry_answer` is geen enum in de database: het volgt uit `outcome` en `valid_until` van een antwoord, via `inquiryAnswerState()` in `core/status`.

### 3.4 Termijn

```ts
interface DeadlineRowBase {
  title: string;
  requiredFor?: { orgName: string; roles: string[] };   // wie dit vraagt, voor welke rollen
  detail?: ReactNode;               // een stille regel onder de datum, zoals de uitgever of de verzekeraar
  action?: ReactNode;
  now?: Date;                       // voor een test of een voorbeeld: het moment dat als nu telt
}

type DeadlineRowProps = DeadlineRowBase & (
  | { kind: 'certificate' | 'insurance'; held: boolean; date: string | null; startsOn?: string }
  | { kind: 'foreign_item'; state: ForeignItemState; date: string | null; portalUrl?: string }
  | { kind: 'response'; date: string }
);
```

Een bouwsteen voor vier soorten, zoals besloten. Wat er sinds 1.2 bij is:

- **`self_check`** bij een melding voor het buitenland toont Zelf nagaan, neutraal, met de link naar de instantie. Geen verplichting en geen vrijstelling.
- **`startsOn`** bij een certificaat: verloopt het voor de eerste dag van de klus, dan zegt de regel dat. Een certificaat dat vandaag geldig is en voor de klus verloopt, telt als ontbrekend (DATABASE 6.1).
- **`requiredFor`** zegt voor welke rol het bedrijf dit vraagt. Kordis zegt niet dat het wettelijk verplicht is.
- **`detail`** is een regel van 12/18 gedempt, direct onder de datum in de kolom van de tekst. Wat een regel van een certificaat of een verzekering erbij geeft, zoals de uitgever, of de verzekeraar met het polisnummer en het bedrag, staat hier, nooit in een wrapper onder de regel met een eigen inspringing.
- **Op een telefoon gaat `action` onder de tekst**, ingesprongen met het vierkantje plus de gap (50 pixels), zodat hij gelijk staat met de tekst.

De regels blijven: geldig is neutraal, Ontbreekt is geen fout, elke regel toont een datum.

De berekende statussen zijn pure functies met dezelfde grenzen als de SQL:

```ts
// core/status/
certificateStatus(certificate, now?, startsOn?)   // valid | expiring | expired | no_expiry | missing
intakeStatus(validUntil, now?)                    // filled | renew | expired | missing (ARCHITECTUUR 3.56)
```

### 3.5 De stand per persoon

Nieuw, en de belangrijkste bouwsteen voor de planner: bij elke naam staat in woorden waar het op wacht, met de ene handeling die aan de beurt is.

```ts
// core/status/personStep.ts
type PersonStep =
  | 'draft' | 'invited' | 'proposal' | 'waiting_worker'
  | 'you_complete' | 'you_lock' | 'waiting_planner'
  | 'awaiting_signature' | 'complete' | 'declined' | 'cancelled';

interface PersonStepInput {
  bookingState: BookingState;
  hasOpenProposal: boolean;
  missingRequired: number;
  hasValidIntake: boolean;
  dossierState: DossierState | null;
  dossierHasOutcome: boolean;
  agreementState: AgreementState | null;
  viewer: 'manager' | 'project_lead' | 'worker';
}

export function personStep(input: PersonStepInput): PersonStep;   // de afleiding staat in ARCHITECTUUR 3.16
export function personStepText(step: PersonStep, viewer: PersonStepInput['viewer']): { label: TextKey; action: TextKey | null };

// core/patterns/status/PersonStepRow.tsx
interface PersonStepRowProps {
  person: PartyRef;                 // 4.3
  step: PersonStep;
  onOpen?: () => void;              // de naam opent de persoon, zoals zijn paneel in Inplannen; de naam is dan een knop
  waitingOn?: string;               // de voornaam bij "Wacht op Mark", of het bedrijf voor de zzp'er
  since?: string;                   // een dag, voor "Uitgenodigd, sinds"
  roles?: string[];
  hideRole?: boolean;               // de rol niet onder de naam, als de groep erboven hem al noemt
  days?: { from: string; to: string };
  missingRequired?: number;
  actionHref?: string;              // waar de ene handeling heen gaat; het woord komt uit de stand
  onAction?: () => void;            // of de handeling op de pagina zelf, zoals Herinner (E4.1 4)
  actionBusy?: boolean;
  notes?: string[];                 // regels onder de stand: wat ontbreekt, de andere rollen, een bericht
  menu?: ReactNode;                 // een menu na de handeling: Klus bekijken, Bericht sturen, Annuleren
  viewer?: PersonStepInput['viewer'];
  stateText?: string;               // de woorden van de stand als een pagina een andere kant toont, zoals Geaccepteerd in Inplannen (J2 3); dan geen handeling
}

export const personStepColumns = ['minmax(0,1fr)', 'auto', 'auto'] as const;   // wie, de stand, de handeling met het menu
export function Period({ days }: { days: { from: string; to: string } }): ReactNode;   // common.period, '11-01 tot en met 18-01-2027'
```

| Stand | In woorden | De handeling |
|---|---|---|
| `draft` | Concept | Verder |
| `invited` | Uitgenodigd, met sinds wanneer | Herinner |
| `proposal` | Voorstel | Bekijk voorstel |
| `waiting_worker` | Wacht op de naam | Herinner |
| `you_complete` | Jij: afronden | Afronden |
| `you_lock` | Jij: vastleggen | Bekijk en leg vast |
| `waiting_planner` | Wacht op planner | geen |
| `awaiting_signature` | Wacht op handtekening | Herinner |
| `complete` | Compleet | Dossier |
| `declined`, `cancelled` | Afgewezen, Geannuleerd | geen |

- **De stand wordt op een plek afgeleid.** Het Startpunt (E1), Inplannen (J2) en Dossiers (E4.1), Mijn klussen (F3) en het voorbeeld op Home gebruiken dezelfde functie. Voor de zzp'er draait `viewer: 'worker'` de woorden om: wat voor de planner Wacht op Mark is, is voor Mark zijn eigen handeling.
- **Er staat nooit een uitkomst in deze regel.** Hier staat of het compleet is.
- **Bij ontbrekende certificaten staat een teken met het aantal.** Welke het zijn, toont de pagina alleen als de persoon de klus heeft geaccepteerd of zijn paspoort deelt.
- **Een projectleider ziet `waiting_planner`** waar een planner `you_lock` ziet.
- **De avatar is de `lead` van de rij,** op md (28 pixels), zodat op een telefoon de stand en de handeling onder de naam beginnen. De naam staat op 14/20 medium, met een regel van 12/18 gedempt eronder: de rol en de dagen, of zonder die het bedrijf. Die regel breekt tussen zijn delen, nooit in een datum.
- **Elke lijst van deze rijen gebruikt `personStepColumns`**, zodat de handeling nooit onder de stand valt: `<List bare columns={personStepColumns}>`.
- **`Period` is de enige manier om de dagen van een klus te tonen.** Het jaar staat er een keer als beide dagen erin vallen, een dag als het een dag is, en een datum breekt nooit. Elke periode in een regel van de app gebruikt hem, en is altijd `common.period`.
- **`hideRole`** als de groep erboven de rol al noemt, zoals de dossiers per rol op E4.1. **`onOpen`** maakt de naam de weg naar het paneel van de persoon, zoals in Inplannen; dan hoort er in Meer geen apart item voor.

### 3.6 De keten

```ts
interface ChainLinkProps {
  party: PartyRef;
  roles: string[];
  days: { from: string; to: string };
  rate: { cents: number; unit: 'hour' | 'day' | 'fixed'; hoursPerDay?: number } | null;
  parentRate?: ChainLinkProps['rate'];
  missingRequired: number;          // alleen het aantal
  hasLockedDossier: boolean;        // ja of nee, zonder uitkomst
  depth: number;
}
```

- **Geen lijst van certificaten en geen uitkomst.** Deze bouwsteen kan ze niet tonen, en de functie geeft ze niet (DATABASE 10.4).
- **Het verschil met de prijs erboven** staat er alleen als bedrag wanneer beide dezelfde eenheid hebben. Anders staan de twee prijzen naast elkaar. Het woord op de pagina is Verschil, niet marge.

---

### 3.7 De plek en de shift (Planning, P.5)

`core/status/slot.ts`. Een plek is een plaats op een shift voor een rol. Wie op een shift staat, ziet de stand van zijn eigen shift. De woorden staan in TEKSTEN-APP-MPA 1, `status.slot.*` en `status.shift.*`.

```ts
type SlotState =
  | 'open' | 'invited' | 'inquired' | 'requested'                       // telt als open of gevraagd
  | 'employee' | 'accepted' | 'awaiting_times' | 'crew' | 'crew_change'  // telt als bezet
  | 'signed_off';                                                        // Afgemeld, telt als open

type ShiftState = 'waiting' | 'proposal_sent' | 'unconfirmed' | 'confirmed' | 'awaiting_times' | 'signed_off' | 'removed';

function slotState(a: PlanningSlot): SlotState | null;                       // null: een concept, een vervallen of afgezegde plek
function slotCount(needed: number, states: Array<SlotState | null>, inquired?: number): { filled: number; asked: number; open: number; over: number };
function addCounts(counts: SlotCount[]): SlotCount;                          // per shift, per dag, per project
```

- **De stand volgt uit de database.** `slotState` leest wat `project_planning` per plek geeft (`assignment_state` en de soort). Hij rekent niets zelf uit wat de database al zegt, net als `personStep` (3.5).
- **Crew is voor het bedrijf altijd `crew` of `crew_change`.** Het type `PlanningSlot` heeft voor het bedrijf geen veld dat zegt of het crewlid in dienst is of zzp'er. Pas de leverancier ziet dat, met `crew.kind.*` (J12).
- **Afgemeld telt als open.** Bij crew staat er voor het bedrijf geen knop Vervanger kiezen: de leverancier kiest (J12).
- **De telling is in woorden.** `status.slot.count` en `status.slot.over`, zonder kleur. Een project telt op, het oordeelt niet (8.2). E4, J2, J5 en J12 tellen zo.
- **Een shift die vervalt,** blijft voor wie erop stond zichtbaar als `removed`, met de datum.
- **De kant van de leverancier** (J12) komt met P.13: dan krijgt `slotState` de kijker erbij. Tot dan kijkt alleen het bedrijf (P.7, ARCHITECTUUR 3.94).
- **Uitgevraagde plekken** komen als getal binnen, uit `inquired` per rol in `project_planning`, en tellen als gevraagd.

## 4. Patronen

`core/patterns/`. Ze kennen de woorden van Kordis en halen niets op.

```
core/patterns/
  status/      OutcomePill, ProjectStand, StatusChip, DeadlineRow, PersonStepRow, ChainLink
  evidence/    OutcomeSummary, Attribution, SourceNote
  parties/     PartyLine, PartyCard
  terms/       TermsForm, TermsSummary, TermsChanges, PresumptionNotice, termsSchema
  questions/   QuestionCard, AnswerOrigin
  documents/   DocumentRow, UploadField
  commit/      AutosaveStatus, CommitDialog, CommitRecords, commitActions
  availability/ AvailabilityStrip
  FilterBar, FilteredEmpty, HireGate   (HelpLink staat in core/content, ARCHITECTUUR 3.56)
```

### 4.1 De uitkomst met onderbouwing

```ts
interface ViewpointDirection { key: string; name: string; direction: 'independent' | 'employment' | 'neutral'; }

type Assessment = { state: 'draft' } | { state: 'locked'; by: PartyRef; at: string };

interface OutcomeSummaryProps {
  outcome: DossierOutcome;
  viewpoints: ViewpointDirection[];
  roles: string[];                  // alle rollen van de klus
  source: SourceRef;                // de versie van de vragen
  assessment: Assessment;
  detailHref?: string;
  size?: 'md' | 'lg';
}
```

Van boven naar beneden: de pil, de vaste zin, de gezichtspunten bij naam, de link naar de onderbouwing, de bron, en wie heeft vastgelegd.

- **De zin komt uit het register, niet uit een prop.** Het zijn de vier zinnen uit DOSSIER 4.3, met het telwoord voluit. Zeven van de negen kan deze bouwsteen niet zeggen.
- **Bij een concept staat er Nog niet vastgelegd** op de plek van de naam.
- **Er is geen tussenstand.** Tijdens het afronden bestaat deze bouwsteen niet.
- **De uitleg eronder** zegt dat de grenzen een keuze van het instrument zijn en geen wettelijke grens, en dat het oordeel van het bedrijf is. Die tekst is vast en hoort bij de bouwsteen.

Staat op: het dossier (E8, groot), de klus van de zzp'er na het vastleggen (F4, D2), en als voorbeeld op de site.

### 4.2 Wie iets deed, en de bron

```ts
type AttributionVerb = 'assessed' | 'locked' | 'signed' | 'answered' | 'confirmed' | 'proposed' | 'decided' | 'uploaded' | 'withdrawn' | 'cancelled';

interface AttributionProps { verb: AttributionVerb; by: PartyRef; at: string; ip?: string; }

interface SourceRef { note: string; version: string; lastCheckedAt: string; url: string | null; }
interface SourceNoteProps { source: SourceRef; context?: string; }
```

- **`by` is altijd een mens.** Er is geen variant voor het systeem en geen terugval op Kordis.
- **Datum en tijd staan er allebei**, in de tijdzone van de gebruiker.
- **Bron, versie en controledatum zijn verplicht.** Alleen de link mag ontbreken.
- **`confirmed` en `proposed` zijn nieuw**: wie de antwoorden voor een persoon bevestigde, en wie een voorstel deed.

### 4.3 Een persoon of een onderneming

```ts
interface PartyRef {
  name: string;
  avatarUrl?: string | null;
  orgName?: string;
  city?: string;
}

interface PartyLineProps { party: PartyRef; size?: 'sm' | 'md'; }      // avatar, naam, onderneming

interface PartyCardProps {
  party: PartyRef;
  email?: string | null;            // alleen als de kaart het geeft
  phone?: string | null;
  registration?: { country: string; kind: RegistrationKind; number: string; verifiedAt: string | null };
  since?: string;
  actions?: ReactNode;
}
```

- **De gegevens komen uit `profile_cards` en `org_cards`**, nooit uit de tabellen zelf. Wat de kaart niet geeft, staat er niet: geen streepje en geen verborgen.
- **Het telefoonnummer** krijgt een bedrijf van iemand in zijn netwerk. De zzp'er krijgt nooit het nummer van de planner (DATABASE 10.8).
- **Geen geboortedatum, geen nationaliteit, geen uitkomst.** `PartyCard` heeft er geen props voor.
- **Het registratienummer** toont het soort dat bij het land hoort: KvK, ondernemingsnummer, btw-nummer of Steuernummer.

`PartyLine` staat in bijna elke lijst. `PartyCard` staat bovenaan E12, F9, D2, D5 en H2.

### 4.4 Wat er sinds 1.2 uit is

Het tariefblok is weg. Er is geen starttarief meer en geen tarief op de klus: de prijs staat in een set afspraken. Daarvoor komen vier bouwstenen in de plaats.

### 4.5 Het formulier voor de afspraken

```ts
interface TermsValues {
  rateCents: number | null;
  rateUnit: 'hour' | 'day' | 'fixed';
  hoursPerDay: number | null;
  surcharges: Record<'night' | 'weekend' | 'holiday',
    | { kind: 'none' }
    | { kind: 'percent'; pct: number }
    | { kind: 'amount'; cents: number; unit: 'hour' | 'day' }>;
  travelTimeOwnMinutes: number | null;
  travelTimePaidPct: number | null;
  travelCost: { kind: 'none' } | { kind: 'per_km'; centsPerKm: number } | { kind: 'actual' };
  lodging: 'none' | 'hotel' | 'holiday_home' | 'other';
  meals: { breakfast: boolean; lunch: boolean; dinner: boolean };
  cancellation: string;
  paymentTermDays: number | null;
  note: string;
}

interface TermsFormProps {
  value: TermsValues;
  onChange: (value: TermsValues) => void;
  context: 'own_terms' | 'standing_agreement' | 'job' | 'counter_proposal';
  presumption?: PresumptionInput;   // 4.7
  presumptionMore?: ReactNode;      // de link onder de melding, van de pagina
  preview?: boolean;                // toont TermsSummary ernaast, zoals de ander het ziet
  errors?: TermsErrors;             // uit checkTerms, per plek
  intro?: boolean;                  // de zin voor de plek boven het formulier (terms.context.*); standaard aan
}
```

Het formulier wordt een keer gebouwd en op vijf plekken gebruikt: Mijn voorwaarden (F6), de persoon in het netwerk (E12), Persoon inhuren (E6), en een ander voorstel op de klus en de uitvraag (D2, F4, F8).

- **Kordis vult niets in.** Geen voorbeeldbedrag, geen gemiddelde, geen laatste prijs van een ander. Een nieuw formulier is leeg. Er bestaat geen prop om een bedrag voor te stellen. Een tegenvoorstel begint met wat er lag, omdat dat van de partijen zelf is.
- **Een dagprijs zonder uren kan niet worden opgeslagen.** Het schema weigert het, de database ook.
- **Een toeslag is een percentage of een vast bedrag**, nooit allebei, of leeg.
- **Zonder btw, en dat staat bij de prijs.**
- **`context` verandert de uitleg boven het formulier.** Bij het bedrijf staat: vul in wat jullie hebben besproken. De velden zijn dezelfde, met een uitzondering: bij je eigen voorwaarden en bij een vaste afspraak is er geen vast bedrag voor de klus, alleen per uur en per dag (ARCHITECTUUR 3.60).
- **Het schema is `termsSchema`** en zet de waarden om naar de kolommen van `terms_sets`. Een set wordt nooit gewijzigd: opslaan maakt een nieuwe.
- **Een blok heeft een intro.** Legt de pagina het er al vlak boven uit, zoals Persoon inhuren, dan krijgt het formulier `intro={false}`.
- **De opbouw.** Elke groep heeft een kop van 14/20 semibold. Een groep met een veld gebruikt zijn titel als label: het veld krijgt `hideLabel`, en (optioneel) staat achter de titel van de groep. Dat staat er bij elke groep waarin alles optioneel is: Toeslagen, Reisuren, Annuleren, Betaaltermijn en Overig. Prijs, Reiskosten en de eenheid van een vast bedrag als toeslag zijn een rij knoppen (`ChoiceGroup layout="row"`), met het bedrag en de uren op `sm:grid-cols-2` eronder. Verblijf heeft twee kolommen en de maaltijden staan naast elkaar. De toeslagen staan in drie kolommen zolang ze alle drie Geen zijn, en in een rij per soort zodra er een is gekozen; het zijn dezelfde elementen, dus de focus blijft staan. Een ander formulier met een prijs per eenheid, zoals de afspraak met een crew-leverancier, volgt dezelfde opbouw.

### 4.6 De afspraken lezen, en wat er is veranderd

```ts
interface TermsSummaryProps {
  terms: TermsValues;
  origin?: { kind: 'standing_agreement'; name: string; signedAt: string } | { kind: 'job' };
  deviatesFromStanding?: boolean;
  presumption?: PresumptionInput;
  density?: 'full' | 'headline';    // headline: alleen prijs, eenheid en toeslagen
  heading?: boolean;                // de titel De afspraken boven het volle blok; standaard aan
}

interface TermsChangesProps {
  before: TermsValues;
  after: TermsValues;
  proposedBy: PartyRef;
  proposedAt: string;
  note?: string;
}
```

- **Beide kanten zien hetzelfde blok.** Er is geen prop voor wie er kijkt.
- **`heading={false}`** waar de kaart, het paneel of het accordeon eromheen De afspraken al zegt. De titel staat op 14/20 semibold, nooit groter dan de kop van de kaart. De regels hebben een lijn erboven en ertussen, en geen eronder, zodat de laatste op de padding van de kaart eindigt.
- **Wie geen prijzen mag zien, krijgt het blok niet.** Een gemaskeerd bedrag bestaat niet.
- **`TermsChanges` toont alleen wat anders is**, met het oude en het nieuwe naast elkaar. Wie voor de derde keer een voorstel krijgt, leest niet alles opnieuw.

`TermsSummary` staat op D2, F4, E6, E8, E12, F9, D4 en D5. `TermsChanges` op E6, E12, F9, D2 en E15.

### 4.7 De melding bij de prijs

```ts
interface PresumptionInput { threshold: { cents: number; source: SourceRef } | null; startsOn: string; }

interface PresumptionNoticeProps { terms: Pick<TermsValues, 'rateCents' | 'rateUnit' | 'hoursPerDay'>; input: PresumptionInput; more?: ReactNode; }
```

- **Zonder bedrag in de database is er geen melding.** `threshold` is dan leeg en de bouwsteen toont niets. Zo staat het tot het bedrag in de Staatscourant staat.
- **Bij een dagprijs rekent hij om** en toont hij de som. Bij een vaste prijs is er geen melding.
- **De melding beschrijft.** Op of onder de grens, wat dat betekent, en dat partijen zelf beslissen. Niet: te laag. Neutrale vorm, geen oranje en geen rood.
- **Hij zegt wat niet meetelt**: toeslagen, reisuren, reiskosten en verblijf.
- **Het bedrag is een prop met een bron**, nooit een vast getal in het bestand.
- **De link naar het artikel geeft de pagina mee** als `more`: een patroon kent de artikelen en de routes niet.

### 4.8 Een vraag met drie situaties

```ts
interface QuestionCardProps {
  number: number;
  total: number;
  viewpointName: string;
  question: string;
  options: Array<{ value: string; label: string }>;      // drie situaties, zonder richting
  value: string | null;
  onChange: (value: string) => void;
  note: string;
  onNoteChange: (note: string) => void;
  noteRequired?: boolean;           // bij afwijken van de rol
  hints?: string[];                 // de voorbeelden van de sector
  facts?: ReactNode;                // wat Kordis erbij toont, nooit een antwoord
  source: SourceRef;
  help?: LearnSlug;
  readOnly?: boolean;
}

interface AnswerOriginProps {
  source: 'role' | 'deviation' | 'chosen' | 'person';
  roleValues?: Array<{ roleName: string; label: string }>;
  note?: string;
}
```

Dezelfde bouwsteen op Rol op het project (E11), Afronden per persoon (E9), en als voorbeeld op de site.

- **De opties hebben geen richting.** De prop bestaat niet. Geen kleur en geen teken laat zien welk antwoord waarheen wijst.
- **Geen antwoord is vooraf gekozen op grond van een feit.** `facts` staat naast de vraag.
- **De hulptekst over hoe het feitelijk gaat** hoort bij de bouwsteen en staat bij elke vraag.
- **De Nederlandse tekst staat er altijd.** In een andere taal staat de vertaling ernaast.
- **`AnswerOrigin`** zegt in het dossier waar een antwoord vandaan komt. De herkomst komt uit de database, niet van de pagina.

De keuze Geldt ook voor deze persoon of Voor deze persoon is het anders hoort bij E9 en blijft daar.

### 4.9 Documenten

```ts
interface DocumentRowProps {
  title: string;
  kind: 'agreement' | 'standing_agreement' | 'safety' | 'nda' | 'other';
  status: Extract<ProcessState, { kind: 'document' } | { kind: 'agreement' }>;
  signers?: Array<{ party: PartyRef; signedAt: string | null }>;
  addedAt: string;
  sizeBytes?: number;
  href?: string;
  action?: ReactNode;
}

type UploadReason =
  | { kind: 'role'; roleNames: string[] }
  | { kind: 'country'; countryName: string; daysBefore?: number }
  | { kind: 'passport' };

interface UploadFieldProps { label: string; reason: UploadReason; uploading?: boolean; error?: string; onSelect: (file: File) => void; }
```

- **Een document heeft precies een status.**
- **`signers`** laat zien wie al tekende en op wie het wacht. Bij een vaste afspraak en een opdrachtbevestiging zijn dat er twee.
- **Een verzoek om te uploaden heeft altijd een reden.** Zonder reden compileert het niet.
- **De naam van het bestand van de gebruiker komt nergens voor.**

### 4.10 Bewaren en vastleggen

```ts
interface AutosaveStatusProps { state: 'idle' | 'saving' | 'saved' | 'failed'; onRetry?: () => void; }

// core/patterns/commit/commitActions.ts
export const commitActions = {
  'dossier.lock':             { verb: 'lock',     records: ['name', 'timestamp', 'hash', 'signature'], variant: 'default', reason: 'none' },
  'intake.submit':            { verb: 'lock',     records: ['name', 'timestamp'],                      variant: 'default', reason: 'none' },
  'document.sign':            { verb: 'sign',     records: ['name', 'email', 'timestamp', 'ip', 'hash'], variant: 'default', reason: 'none' },
  'dossier.withdraw':         { verb: 'withdraw', records: ['name', 'timestamp'],                      variant: 'danger',  reason: 'required' },
  'agreement.withdraw':       { verb: 'withdraw', records: ['name', 'timestamp'],                      variant: 'danger',  reason: 'none' },
  'booking.cancel':           { verb: 'cancel',   records: ['name', 'timestamp'],                      variant: 'danger',  reason: 'required' },
  'booking.decline':          { verb: 'decline',  records: ['timestamp'],                              variant: 'danger',  reason: 'optional' },
  'inquiry.cancel':           { verb: 'withdraw', records: ['name', 'timestamp'],                      variant: 'danger',  reason: 'none' },
  'standing_agreement.end':   { verb: 'end',      records: ['name', 'timestamp'],                      variant: 'danger',  reason: 'optional' },
  'connection.end':           { verb: 'end',      records: ['name', 'timestamp'],                      variant: 'danger',  reason: 'none' },
  'ownership.transfer':       { verb: 'transfer', records: ['name', 'timestamp'],                      variant: 'danger',  reason: 'none' },
  'draft.delete':             { verb: 'delete',   records: [],                                         variant: 'danger',  reason: 'none' },
} as const;

interface CommitDialogProps {
  action: keyof typeof commitActions;
  open: boolean;
  onClose: () => void;
  subject?: string;
  actor: PartyRef | null;           // leeg bij afwijzen zonder account
  consequences?: string[];          // wat er nog meer gebeurt, uit het register van de pagina
  onConfirm: (reason?: string) => Promise<void>;
}

interface CommitRecordsProps { action: keyof typeof commitActions; actor: PartyRef | null; }
```

- **Wat niet in het register staat, krijgt geen bevestiging.**
- **Een werkwoord door de hele flow**: de knop, de titel, de knop in de bevestiging en de melding achteraf.
- **Er staat wat er wordt vastgelegd, voor het gebeurt.** Bij vastleggen ook dat de planner zijn eigen handtekening zet en dat het verzoek naar de zzp'er gaat.
- **Mislukt het, dan blijft de bevestiging open.**
- **`AutosaveStatus` is stil.** Alleen mislukt krijgt nadruk, en houdt de volgende stap tegen.
- **Een account verwijderen** staat hier niet: dat is een eigen pagina met een bedenktijd en het wachtwoord (H7).

### 4.11 Beschikbaarheid

```ts
interface AvailabilityStripProps {
  days: Array<{ day: string; isAvailable: boolean }>;    // precies wat network_availability geeft
  highlight?: { from: string; to: string };
  name?: string;                                         // de naam in de regel eronder (E12)
}
```

- **Alleen beschikbaar of niet.** De bouwsteen heeft geen prop voor een reden, voor uren of voor bij wie. De functie geeft ze ook niet.
- **Onder de strook staat een vaste regel**: beschikbaar betekent dat iemand gevraagd kan worden, niet dat hij ja zegt.

Staat op E10, E12 en E14. De kalender waarin de zzp'er zelf blokkeert (F5) toont meer en blijft bij die pagina.

### 4.12 Zoeken, hulp en de grens van het recht

```ts
type FilterDef =
  | { key: string; kind: 'select'; label: string; options: Array<{ value: string; label: string }>; allLabel?: string }   // allLabel: de eerste keuze, standaard Alle
  | { key: string; kind: 'period'; label: string }
  | { key: string; kind: 'toggle'; label: string };

interface FilterBarProps { searchLabel?: string; search?: string; onSearch?: (v: string) => void; filters?: FilterDef[]; values: Record<string, string | null>; onChange: (key: string, value: string | null) => void; onReset: () => void; action?: ReactNode; }
interface FilteredEmptyProps { onReset: () => void; }   // een tekst voor elke lijst: de TEKSTEN hebben geen tekst per onderwerp

interface HelpLinkProps { article: LearnSlug; }

interface HireGateProps {
  state: { canHire: true; freeLeft?: number } | { canHire: false; reason: 'cancelled' | 'pilot_ended' | 'free_used' | 'no_role' };
  children: ReactNode;              // de knop die iets nieuws maakt
}
```

- **De balk bewaart niets.** De stand staat in het adres, via `useListParams`.
- **Sinds D.6 staan de filters achter een knop Filter** (DESIGN 11.3). Het zoekveld staat in de balk, de knop zegt hoeveel filters aan staan, en telt alleen een echte keuze. Het paneel ligt over de lijst en verschuift niets; Esc en een klik ernaast sluiten het. `action` zet de hoofdactie rechts.
- **Sinds O.40 (30-12, ARCHITECTUUR 3.177)** staat wat aan staat als label met een × op een eigen regel onder de balk, met Alles wissen erachter. De groep van Filter en Wis de filters hieronder bestaat niet meer.
- **Alles in de balk is 40 pixels hoog.** Filter is zo hoog als het zoekveld, en Wis de filters en de hoofdactie zijn `size="lg"`: een pagina geeft `action={<Button size="lg">…</Button>}` mee. In het paneel staat de periode op twee kolommen.
- **Filter en Wis de filters zijn een groep** (`data-filter-group`) die als geheel naar de volgende regel gaat. Het zoekveld is hooguit 260 pixels en wordt eerst smaller, tot 200, voor die groep zijn regel verlaat. Op een telefoon heeft het zoekveld de volle breedte. Het paneel van Filter blijft binnen de balk: het schuift naar links zover als nodig, nooit voorbij de linkerrand van de balk.
- **Filteren op uitkomst kan alleen in het overzicht van dossiers** (E7).
- **`toggle` is nieuw**, voor Alleen wat op mij wacht.
- **`HelpLink` toont niets** bij een artikel dat nog niet is gepubliceerd.
- **`HireGate` is nieuw.** Lezen kan altijd, maken vraagt een recht. Zonder recht staat de knop er, uitgeschakeld, met de reden in tekst eronder en de weg naar Modules en abonnement. Voor een zzp'er die zelf inhuurt staat erbij hoeveel gratis dossiers er nog over zijn. Elke knop die een project, rol, uitnodiging, uitvraag of vaste afspraak maakt, staat hierin.

---


### 4.12 Grafieken (stap B.3)

DESIGN zegt niets over grafieken. Besloten bij B.3 (ARCHITECTUUR 3.48):

| Patroon | Props | Wat het doet |
|---|---|---|
| `LineChart` | `data` (dag en aantal), `label` | een lijn over dagen in SVG, zonder pakket. De lijn in de kleur van de knoppen, lichte lijnen erachter, de dagen in de gedempte tekst. Elke dag ook als tekst voor een schermlezer. Licht en donker |
| `PairedBarChart` | `groups` (label, twee getallen, titel), `firstLabel`, `secondLabel`, `label` | twee staven per groep, zoals bezet tegenover nodig per week (E1, D.7c). Bij meer dan acht groepen om de andere een naam (O.43). De eerste in de kleur van de knoppen, de tweede in lila, met een legenda. Elke groep ook als tekst voor een schermlezer. Nooit groen of oranje |
| `FillTrack` | `firm`, `tentative`, `total`, `label` | hoeveel er gevuld is (O.41, in plaats van `ShareBar`): vast effen paars, voorlopig gestreept. Met `label` staat de telling ernaast en hoort een schermlezer hem in woorden |
| `ProjectStand` | `clientConfirmedAt`, `planningConfirmedAt`, `tip` | de stand van een project (O.42): Optie en Vast paars, Voorlopig grijs. `tip` zet de ? erbij, niet in een link of knop. `projectStand` geeft alleen de stand |

Nooit groen of oranje: die zijn voor de uitkomst van een dossier.


### 4.12b Overzicht, detailpagina, instellingen en kalender (stap D.6)

De patronen van DESIGN 11 die nog niet bestonden. Ze halen niets op en hebben geen eigen tekst, behalve Wijzigen.

| Patroon | Props | Wat het doet |
|---|---|---|
| `Band` | `title`, `as`, `from`, `body`, `facts`, `action` | het zachtpaarse vlak bovenaan het Startpunt, een dossier en een klus (O.41, in plaats van `InviteHead`). Hooguit een per scherm |
| `StatCard`, `StatRow` | `label`, `tip`, `value`, `note` (ook met een link of knop), `icon`, `href` | een getal op een overzicht (11.2). Vier naast elkaar vanaf 1100 pixels, daaronder twee. Met `tip` en `href` samen is de naam de link, over de hele kaart (O.43). De drie regels liggen op de rijen van `StatRow` (subgrid), dus een lang label verschuift geen cijfer. Een getal telt, het oordeelt niet: de kleur van het tegeltje zegt niets |
| `ChartCard` | `title`, `control` | een kaart met een kop en rechts een keuze, zoals de periode |
| `DetailHeader` | `name`, `mono`, `stand`, `actions`, `meta`, `as` | het tegeltje in het verloop met de letters, de naam, de stand en de knoppen (11.4) |
| `DetailLayout` | `aside`, `wide`, `asideFirstOnPhone` | het werk links, 260 pixels eigenschappen rechts (300 met `wide`, zoals Inplannen), vanaf 980 pixels; smaller staat de zijkolom onder het werk. Met `asideFirstOnPhone` staat hij dan erboven, voor een pagina waar de eigenschappen het eerste antwoord zijn, zoals E12; in de DOM blijft het werk eerst |
| `PropertiesPanel` | `blocks`, `labelWidth` | blokken die inklappen, met Wijzigen alleen waar de rol het mag. Een lange waarde breekt af binnen de kolom. De labels staan in een kolom van 96 pixels (`fixed`, standaard), of met `auto` zo smal als het langste label, tot 96: voor een blok met korte labels, zoals Ritme en Dagen |
| `SettingsBlock` | `title`, `description`, `control`, `inline` | titel en uitleg links, de knop rechts; op een telefoon eronder, of met `inline` ook daar ernaast, voor een schakelaar (11.9) |
| `MonthCalendar` | `month`, `today`, `events`, `blocked`, `legend`, `onEvent`, `onDay`, `onMore`, `header` | een maand in hele weken (11.10, O.56, ARCHITECTUUR 3.206): maandag eerst, het weekend iets donkerder, vandaag paars, de items als balken over hun dagen in hoogstens drie banen, daaronder +N meer in een eigen rij. Een `CalendarEvent` heeft `key`, `from`, `to`, `title`, `sub`, `kind` (`project`, `voorlopig`, `klus`, `ja`, `vraag`, `eigen`), `open` (het rondje) en `attrs` (`data-*` op de knop). Een balk is een knop; met `onDay` is elke dag een knop met pijltjes; +N meer gaat naar `onMore`, anders `onDay`, anders is het tekst. Geblokkeerde dagen gestreept. Onder 780 container-breedte staan naam en regel onder elkaar, onder 520 alleen de naam; op een telefoon weken van 72. `CalendarLegend` toont de legenda eronder. `calendarLanes.ts` (`calendarWeeks`, `weekLanes`, `eventsOnDay`, `byStart`, `MAX_LANES`) legt de banen. In plaats van `MonthGrid`. De eigen maand van Beschikbaarheid in `modules/agenda` blijft tot O.73 |
| `WeekCalendar` | `days`, `today`, `events`, `onEvent`, `legend` | zeven kolommen (O.56), per dag de items die die dag raken als blokken in de soorten van de maand, zonder tijden. Op een telefoon een regel per dag met de dag links in 70 |

- **`SettingsBlock`.** De titel staat op 14/20 semibold, de uitleg op 13/20 in `text-secondary`. Zonder uitleg staat de knop midden naast de titel, met een uitleg bovenaan. Een blok heeft een lijn eronder en 16 pixels boven en onder, behalve het eerste bovenaan en het laatste onderaan, zodat een kaart met blokken alleen zijn eigen padding houdt. Een `Switch` als `control` krijgt `hideLabel`: de titel noemt hem al.

`EmptyState` heeft sinds D.6 `points`, een lijst voor een module die uit staat, en `sketch`, met de tekst links en de schets rechts (11.8).

### 4.13 Berichten in het beheer (stap B.4)

In `modules/admin/components/posts/`: `PostFields` (de kop als velden, met de bronnen), `MarkdownEditor` (de tekst met het voorbeeld ernaast, gebouwd met `compileContent`) en `Notices` (wat het opslaan tegenhield, en de verboden woorden). `modules/admin/postSource.ts` zet de bron om in velden en terug, en maakt het adres uit de titel (ARCHITECTUUR 3.49).

### 4.14 De eisen van een rol (stap 2.3, vervangen in O.48)

Vervangen door `modules/projects/components/role/RoleCertificatesCard`: de certificaten als labels, zie ARCHITECTUUR 3.192. Wat hieronder staat, was de eerste vorm.


```ts
interface CertificatePickerProps {
  name: string;
  types: Array<{ key: string; name: string; group: CertificateGroup; legalNote: string | null; legalSourceUrl: string | null }>;
  value: Array<{ typeKey: string; customName: string | null }>;
  onChange: (value: Array<{ typeKey: string; customName: string | null }>) => void;
}
```

De soorten per groep als vinkjes, en Anders met een eigen naam. Een naam staat er een keer in, hoe hij ook geschreven is. Bij een soort met een aantekening over de wet staat die eronder, met de bron. Kordis zegt niet welk certificaat bij welk werk hoort: er is geen voorkeur en niets is vooraf gekozen. Gebruikt op E11 en H8. De bouwsteen haalt niets op; de soorten komen uit `core/data/certificateTypes` (ARCHITECTUUR 3.63).

### 4.15 Een shift in een regel (Planning, P.5)

`core/patterns/planning/`.

```ts
interface ShiftLineProps {
  day: string; startsAt: string; endsAt: string;   // een shift over middernacht hoort bij de dag waarop hij begint
  roleName?: string; name?: string;                // de rol en de vrije naam van de shift
  state?: ShiftState;                              // alleen voor wie erop staat
  removedOn?: string;                              // bij removed: de dag waarop hij verviel
  hideDay?: boolean;                               // zonder dag, onder een kopje dat de dag al noemt (E14 11, D4 10)
}
```

- **Geen prop voor een prijs, een aantal of andere namen.** Een shift heeft geen eigen tarief, en wie op een shift staat ziet niet wie er nog meer staat (G1, D2).
- Bij een eind na middernacht staat `shift.line.nextDay`.

Staat op D2, D4, E6, E12, F4, G1, J5 en J12. De regel in de agendafeed (H6) gebruikt dezelfde opbouw, als tekst.

### 4.16 Botsingen en beschikbaarheid per shift (Planning, P.5)

```ts
type ClashMarkProps =
  | { audience: 'self'; what: string }                                   // je eigen scherm: wat er botst
  | { audience: 'planner'; ownProject?: { id: string; name: string } };   // anders alleen Bezet op deze tijd

interface ShiftAvailabilityProps {
  shifts: Array<{ shiftId: string; state: 'can' | 'busy' | 'unknown'; clash?: ClashMarkProps }>;
}
```

- **Voor de planner nooit een reden.** Zonder eigen project staat er `status.slot.clash.busy`; met een eigen project `status.slot.clash.ownProject`. De variant `planner` heeft geen prop voor wat er botst of uit welke agenda het komt.
- **Bij crew van een leverancier geen teken voor een botsing** (J2 3).
- `ShiftAvailability` is `AvailabilityStrip` (4.11) per shift in plaats van per dag, met onbekend erbij: een medewerker zonder eigen agenda, of iemand die nog niet geaccepteerd heeft.

`ClashMark` staat op D2, D4, E6, E12, F4, F5, J2, J5 en J12. `ShiftAvailability` op E6, E12, J2, J12 en J15.

### 4.17 Antwoorden op shifts (Planning, P.5, gebouwd in P.10)

```ts
interface ShiftAnswerProps {
  shifts: Array<{ id: string; line: ShiftLineProps; checked: boolean; note?: string | null }>;   // alles aangevinkt bij openen
  onToggle: (shiftId: string, checked: boolean) => void;
  onAll: () => void;                                                                            // Alles aanvinken
}
interface TimesChangeProps {
  before: { startsAt: string; endsAt: string }; after: { startsAt: string; endsAt: string };
  beforeLabel: string; afterLabel: string;
  actions?: ReactNode;                                                     // Akkoord, Kan ik niet
}
interface SignOffDialogProps {
  open: boolean; onClose: () => void;
  shifts: Array<{ id: string; line: ShiftLineProps }>;   // alleen shifts die nog niet begonnen zijn
  body?: string;                                         // voor een crewlid: de leverancier kiest
  onConfirm: (ids: string[]) => Promise<boolean>;
}
```

- **De knop zegt hoeveel:** Accepteer 3 van de 5 shifts. Dat telt de pagina, niet `ShiftAnswer`: de knop staat bij Accepteren.
- **Een voorstel tegelijk.** Ligt er een voorstel over de afspraken, dan zegt de knop voor tijden dat dat eerst beantwoord moet worden, en andersom.
- **`TimesChange` is `TermsChanges` (4.6) voor tijden:** oud en nieuw naast elkaar, nooit alleen het nieuwe.
- **`SignOffDialog` heeft geen veld voor een reden.** Kordis legt geen gegeven over gezondheid vast (ARCHITECTUUR 3.90). Het woord is Afmelden. Met een shift bevestig je meteen; met meer kies je eerst.
- **`shiftMoment` en `shiftTimeOf`** in `ShiftLine` zetten een dag en een tijd om in een moment en terug, in de tijd van Nederland. Een eind voor het begin is de volgende dag.

`ShiftAnswer` staat op D2 en F4 (D4 met P.11), `TimesChange` op D2, F4 en in Inplannen (J12 met P.12), `SignOffDialog` op F4 en G1.

**SignOffDialog met Iemand voordragen (R.3, ARCHITECTUUR 3.139).** Met `canPropose` een tweede deel onder de shifts: Niemand of Iemand voordragen (`ChoiceGroup` als rij), en bij Iemand voordragen Naam en E-mailadres, met zod. `onConfirm(ids, proposal?)` kan `self` of `taken` teruggeven: de tekst staat in het venster en het blijft open. Het venster staat dan bovenaan (`Modal` met `anchor="top"`), zodat er niets verspringt als het tweede deel opengaat; op een telefoon blijft het onderaan.

### 4.18 Berichten (Planning, P.5)

`core/patterns/messages/`.

```ts
interface ThreadMessage { id: string; body: string; sentAt: string; own: boolean; name: string; role?: string; orgName?: string; }
interface MessageThreadProps {
  space: 'chat' | 'messages';             // welke teksten: de projectchat of Berichten
  messages: ThreadMessage[];
  lastReadAt: string | null;
  fieldLabel: string;                     // de naam van het veld, van de pagina
  empty?: string;                         // de zin als er nog niets is
  notice?: ReactNode;                     // ThreadNotice, bovenaan
  onSend?: (body: string) => Promise<true | string>;   // true als het verstuurd is, anders de tekst van de fout; ontbreekt als het gesprek dicht is
}
export const messageMaxLength = 4000;

interface ReaderCountProps { count: number; names?: Array<{ name: string; group: ReaderGroup; orgName?: string }> | null; projectName: string; }
// ReaderGroup: 'org' | 'employees' | 'workers' | 'suppliers'. names alleen voor eigenaar, planner en projectleider
interface ThreadNoticeProps { rules: string[]; closed?: string | null; }   // closed: de zin waarom het gesprek dicht is, uit conversation_closed
```

- **Een bericht is niet te bewerken of weg te halen.** Er is geen prop voor.
- **Per dag gegroepeerd, het nieuwste onderaan,** met een streep bij het eerste ongelezen bericht. Een nieuw bericht komt erbij zonder herladen, via Realtime, op nieuwe rijen in `conversation_messages` met een filter op `conversation_id` (ARCHITECTUUR 3.91), niet via `useSignal`. De teller bij Berichten ververst op het signaal van `message_new` en bij het openen.
- **Het veld houdt maximaal 4000 tekens.** Mislukt het versturen, dan blijft de tekst staan.
- **`ThreadNotice`** is de vaste regel: alleen praktische zaken, werkinstructies horen in de opdracht, niets gaat naar een dossier. Bij een gesloten gesprek zegt hij waarom. Hij staat bovenaan, boven de berichten, met de regels op 14/22.
- **De opbouw.** De berichten op 14/22, de regel met de naam op 12/18. Het veld staat 16 pixels onder het laatste bericht, met de hulp links en Versturen (primary) rechts. Op een telefoon blijft het veld onderaan in beeld; vanaf 560 pixels staat het gewoon onder de berichten.
- **Anderen zien alleen hoeveel er meelezen.** `ReaderCount` krijgt de namen alleen als de functie ze geeft. Het aantal is dan een tekstknop van 13 pixels in de kleur van een link, die een venster opent met de namen per groep.

Staat op J4, J8 en F4. Het blok van de chat op F4 laadt los: mislukt het, dan werkt de rest van de klus. Gebouwd in P.14 (ARCHITECTUUR 3.110).

### 4.19 Wat op je wacht, week en raster (Planning, P.5)

```ts
interface WaitingListProps { title: string; items: Array<{ key: string; text: string; action: ReactNode }> }   // niets in beeld als items leeg is
interface WeekNavProps { from: string; unit: 'week' | 'month'; onChange: (from: string) => void }
interface DayGridSection<Row> { key: string; label?: string; rows: Row[] }   // met label een band boven de rijen, zoals Eigen medewerkers
interface DayGridProps<Row> {
  days: string[]; sections: DayGridSection<Row>[]; rowKey: (row: Row) => string; rowLabel: (row: Row) => ReactNode;
  cell: (row: Row, day: string) => ReactNode;    // een DayGridEntry per shift, of niets
  corner: string;                                // de kop van de eerste kolom, zoals Wie
  label: string;                                 // de naam van de tabel voor een schermlezer
  footer?: ReactNode;                            // de legenda, binnen de kaart
}
interface DayGridEntryProps {
  name: ReactNode; time?: ReactNode; detail?: ReactNode; title: string;
  form?: 'firm' | 'provisional' | 'plain' | 'open';   // vast vol, voorlopig gestippeld, open met een donkere rand
  clash?: ReactNode; mark?: ReactNode;                 // een GridMark rechtsboven
}
```

- **`WaitingList` staat er alleen als er iets wacht,** met een knop per regel. Het is een kaart van het Startpunt: de titel in de kopband, als h2 en als naam van het gebied, en de regels van rand tot rand op 14/22. Hij staat op J2, E4.1, J5, J11, J12 en F4.
- **`WeekNav`** is een regel zoals de proef (O.58): Vorige, de periode als "11 tot 17 jan 2027" (`shortPeriod` zonder weekdag, `common.periodShort`), Volgende en Deze week. Geen datumveld meer. Deze week staat uit in de week van nu. Hij staat direct naast de titel, met `PageShell.beside`; op een telefoon op een eigen regel. In `core/patterns/planning/WeekNav.tsx`, met `weekStart`, `weekNumber` en `unitStart`.
- **`DayGrid` is een kaart** met de eerste kolom van 150 pixels vast links (ARCHITECTUUR 3.102), een band per groep en de legenda in `footer` onderin. `label` noemt het raster voor een schermlezer. Zolang er rechts meer is, vervaagt die rand, alleen over de dagen. Op een telefoon toont de pagina zelf een lijst per dag; het raster heeft geen eigen telefoonlijst meer (O.58).
- **`DayGridEntry`** zegt zijn stand met de vorm, nooit alleen met kleur: vast vol, voorlopig gestippeld. Een botsing is donker omrand met een `GridMark` (een klein donker rondje met !), nooit rood. `GridMark quiet` is een ring zonder vulling, voor iets dat alleen wacht, zoals een wijziging zonder antwoord (een klokje). De hele shift staat in `title` en een keer voor een schermlezer.
- **`DayGrid` rangschikt niet.** De rijen staan in de volgorde die de pagina geeft, op naam of op project, nooit op wie het meest of het minst staat. Hij staat op J5 en later op J2 en J15.
- **Gebouwd in P.9, omgebouwd in O.58.** `WaitingList` krijgt ook de kop (`title`), omdat een bouwsteen geen eigen tekst heeft. `ShiftAvailability` heeft per shift een `label`. `Modal` heeft `wide` voor een venster met een eigen formulier, zoals Persoon inhuren boven Inplannen (ARCHITECTUUR 3.100).

### 4.20 Rollen en certificaten bij een persoon (Planning, P.5)

```ts
interface RoleLabelsProps { roles: string[] }
interface RolePickerProps {
  roles: Array<{ id: string; name: string }>;                  // Onze rollen (H8)
  value: string[]; onChange: (ids: string[]) => void;
  onCreate?: (name: string) => Promise<{ id: string }>;        // een nieuwe rol met alleen een naam
  createLabel?: string; createHint?: string;                   // de teksten van het veld, van de pagina, zoals bij een Field
}
interface CertificateFlagProps { state: 'missing' | 'expiring' | 'expired' | 'not_shared'; children: ReactNode }
```

- **Nieuwe rol staat op de regel van het veld**, in `Field.action` met een knop `size="lg"`; de hulp staat onder de hele rij.

- **Een rolnaam krijgt geen meervoud.** Een aantal staat als 4 × stagehand.
- **Een naam die al een rol is,** vinkt die rol aan in plaats van een tweede te maken (P.7).
- **`CertificateFlag` is een teken met een woord**, uit `certificateStatus` (V.2). Het woord geeft de pagina mee als `children`, uit haar eigen teksten (P.8). Bij crew van een leverancier ziet het bedrijf alleen `missing` (J12). Vanaf 560 pixels staat hij op 13/20 met een teken van 16 pixels en breekt het woord niet; op een telefoon op 12/18 met een teken van 12, zodat hij in een gestapelde regel past.

`RoleLabels` en `CertificateFlag` staan op E4.1, J6, J12, J13 en J14. `RolePicker` staat op J1, J6, J13 en J14.

## 5. Schillen en opbouw

### 5.1 Vijf schillen

**Sinds O.39 (30-12, ARCHITECTUUR 3.176):** de bovenbalk is 56 hoog, met de knop voor het menu, de naam van de pagina zonder pad, de bel van 30 met het paneel van 360 en het accountmenu met Account. De balk zonder verbinding staat onder de bovenbalk. Waar de tekst hieronder iets anders zegt, geldt dit.

| Schil | Voor | Wat hij heeft |
|---|---|---|
| `SiteFrame` | groep A en B | de kop en de voettekst van de site, de telling van bezoek, en Terug naar boven (`BackToTop`, ARCHITECTUUR 3.156) |
| `AuthFrame` | groep C | een smalle kaart in het midden, met de kop en de voet van de site eromheen (ARCHITECTUUR 3.38) |
| `LinkPageFrame` | groep D | het woordmerk, de naam als hij is ingelogd, de vaste voettekst. Geen menu |
| `AppFrame` | groep E tot en met H | de rail met de wisselaar, en sinds D.5 de bovenbalk (`TopBar`): het pad, de knop + (`app/newActions.ts`), de bel en het menu van je account (`AccountMenu`). Onder 560 pixels schuift de rail als menu in van links (ARCHITECTUUR 3.114) |
| `AdminFrame` | groep T, ons eigen beheer | de schil van `AppFrame` met een eigen menu en een link naar je startpunt. Geen wisselaar, want het beheer hoort bij Kordis en niet bij een onderneming (ARCHITECTUUR 3.46). `app/AdminLayout.tsx` toont I1 aan iedereen behalve de beheerder, en vraagt eerst de code uit een app (`MfaEnroll`, `MfaVerify`, ARCHITECTUUR 3.47) |

De schillen in `core/layout/` krijgen alles als props. De versies die gegevens lezen staan in `app/`. `PageShell` geeft zijn titel door aan het pad in de bovenbalk met `usePageTitle` (`core/layout/shell.tsx`).

- **`TopBar`** (`section`, `newActions`, `bell`, `account`) is 44 pixels hoog. Het pad is het onderdeel en dan de pagina; op de pagina van het onderdeel zelf staat alleen het onderdeel, zonder het nog eens te herhalen. Op een telefoon hebben de knop van het menu en de knop + dezelfde vorm: 32 pixels, een dunne rand en de kleur van het vlak.
- **`AccountMenu`** (`name`, `settingsHref`, `onSignOut`) is een `Dropdown` met een `header`: Ingelogd als, op 12/18 gedempt, en de naam eronder op 14/20 semibold. Dan Instellingen, Licht of Donker, en Uitloggen als laatste met een lijn erboven.

### 5.2 De pagina

```ts
// core/layout/PageAction.ts
interface PageAction { label: string; onClick?: () => void; href?: string; loading?: boolean; disabled?: boolean; disabledReason?: string; }

interface PageShellProps {
  title: string | null;             // leeg terwijl de gegevens laden
  primaryAction: PageAction | null; // verplicht. Leeg is de vaststelling dat er geen is
  secondaryAction?: PageAction;
  bar?: { summary?; primary: PageAction; secondary?: PageAction; phoneOnly?: boolean };  // de vaste balk van een formulier (O.40); primaryAction is dan leeg
  back?: { label: string; href: string };   // een niveau diep: Netwerk met een pijl
  crumb?: Array<{ label: string; href?: string }>;   // dieper: Projecten / Festival Zuid, in plaats van back
  subtitle?: string;
  eyebrow?: string;                 // een kleine regel boven de titel, zoals de datum op het Startpunt (D.7c)
  pageName?: string;                // de naam in de bovenbalk en de tab als de titel een begroeting is (D.7c)
  mark?: ReactNode;                 // voor de titel, zoals het gekleurde tegeltje van een detailpagina (D.7)
  titleAside?: ReactNode;           // rechts in de rij van de titel, zoals het menu van een detailpagina
  tabs?: ReactNode;
  width?: 'content' | 'form' | 'wide';   // 720, 760 of het hele kader van 1240 pixels; de kolom staat links naast de zijbalk
  status?: ReactNode;               // AutosaveStatus
  notice?: ReactNode;               // een regel bovenaan: ingetrokken, opgezegd, verwijderen aangevraagd
  children: ReactNode;
}

interface PageTabsProps {
  tabs: Array<{ key: string; label: string; count?: number; countLabel?: string; separated?: boolean; href: string }>;
  label: string;                   // de naam van de navigatie
  current?: string | null;         // de key van de tab waar je bent
  end?: ReactNode;                 // rechts op de onderlijn, zoals bij Tabs
}
// count: een klein paars getal, niets bij nul; countLabel zegt een schermlezer wat het telt (O.46). separated: een dunne lijn voor deze tab, zoals voor Chat en Historie

interface StepTabsProps {          // de stappen van het project, sinds P.24 vier (E4, P.9a, gebouwd in P.9b)
  label: string;                   // de naam van de navigatie: Stappen van dit project
  steps: Array<{
    key: string;
    number: number;
    label: string;                 // Opzet, Uitvragen, Inplannen, Dossiers
    question: string;              // Wat heb je nodig?
    state: string;                 // de stand in woorden: 30 van de 42 plekken bezet
    waiting?: { count: number; label: string };  // wat op jou wacht: het getal, en 2 wachten op jou; weg als het 0 is
    href: string;
  }>;
  current: string | null;          // null op Historie of een oud adres
}
```

- **`primaryAction` is verplicht en mag leeg zijn.**
- **De handeling is gegevens, geen knop.** De schil bepaalt de plek. Met `header` staan beide handelingen vanaf 560 pixels rechtsboven, de tweede eerst. Met `form` staan ze onder de inhoud, links, de primaire eerst, zoals Opslaan onder de kaarten van een formulier. Op een telefoon staan ze in elke plaatsing in de balk onderaan, en `bar` zet ze alleen daar. In de balk staan de twee even breed naast elkaar, de tweede links en de primaire rechts; past dat niet, dan onder elkaar. Nooit op twee plekken tegelijk in beeld.
- **`secondaryAction`** gaat mee naar de balk; een pagina zet hem nooit zelf onder de inhoud. Een handeling die iets beëindigt, zoals Archiveren of Intrekken, is geen `secondaryAction` maar staat als laatste in Meer, naast de titel in `titleAside`.
- **De opbouw van de kop** is altijd dezelfde: terug, dan de kop (de `eyebrow`, de titel met `mark` en `titleAside` rechts, en de `subtitle`), dan `notice`, dan `tabs`, dan de inhoud. De titel staat op 24/32 semibold, de subtitel op 14/22 in `text-secondary`. Met een `mark` staan het tegeltje en de titel in een raster: de subtitel begint onder de titel, niet onder het tegeltje. Onder de kop staat 16 pixels als er een notice of tabs volgen, anders 24.
- **De breedte.** Het kader is hooguit 1180 pixels, met 16 pixels aan de zijkant en 24 vanaf 560. `content` is 720, `form` 560, en `wide` vult het kader. De kolom staat links, nooit gecentreerd in een breed scherm. Een tweede kolom, zoals de zijkolom van een detailpagina, komt met `DetailLayout`.
- **`disabledReason`** staat als tekst bij de knop, niet in een tooltip.
- **De schil bezit de `h1`**, en de titel in de tab van de browser.
- **`notice`** is een regel bovenaan die zegt in welke toestand het geheel is, zoals ingetrokken of opgezegd. Hij staat onder de kop en boven de tabs, zodat hij bij elke tab hoort.
- **Tabs die niet passen** schuiven opzij zonder balk; de rand waar er meer is vervaagt, en de tab waar je bent staat in beeld (D.7e, ARCHITECTUUR 3.119). `PageTabs` doet dat met `useTabOverflow` (2).
- **De gekozen tab van `PageTabs`** is een hoekig wit vlak met een rand van 1 en een paarse streep van 2 onderaan, gewicht 600, zodat hij aansluit op de kaart eronder (O.46).
- **Een tab is een route**, geen parameter. Het project heeft vier stappen (sinds P.24) en de tabs Chat en Historie, elk met een eigen adres (E4 6). `PageTabs` krijgt daarom adressen; de stappen gebruiken `StepTabs` (hieronder).

- **`StepTabs` is nieuw (P.9a, ARCHITECTUUR 3.101),** in `core/ui`. Drie grote tegels naast elkaar, op een telefoon onder elkaar zo klein dat ze samen een regel zijn: het nummer en de naam, met het getal. Elke tegel is een link met `aria-current` op de gekozen stap. De stand en het getal zijn tekst die de pagina meegeeft; de tegel kleurt niet groen of oranje, en een stap is nooit op slot. `PageTabs` staat er rustig naast voor Chat en Historie, en later de tabs van een module.

De balk onderaan (`StickyActionBar`, props `summary` en `children`) plaatst een pagina nooit zelf. Hij plakt in de kolom 16 boven de rand, in `--surface-tint-strong`, zonder rand en schaduw, met links de stand en rechts de knoppen, en zet zijn hoogte in `--sticky-bar-h`. Tot O.40 toont PageShell hem alleen op een telefoon (O.10).

### 5.3 De linkpagina

Gebouwd bij 0.7 (ARCHITECTUUR 3.41): `core/layout/LinkPageFrame`, en in `core/patterns/link` `LinkPage` met de standen als type `LinkPageState` en `InlineAccountStep`. De namen in het type hieronder zijn het ontwerp; de code gebruikt `open` voor `ok` en `otherAccount` voor `other_account`, en heeft ook `loading` en `failed`.

```ts
type LinkState =
  | { kind: 'ok' }
  | { kind: 'expired'; sender?: string }
  | { kind: 'used'; what: string; at: string; appHref?: string }
  | { kind: 'revoked'; sender?: string }
  | { kind: 'invalid' }
  | { kind: 'blocked' }
  | { kind: 'other_account'; intendedFor: string; signedInAs: string };

interface LinkPageProps {
  state: LinkState;
  sender: PartyRef | null;
  ask: string;                      // wat er van hem gevraagd wordt, in een zin
  validUntil?: string;
  onRequestNewLink?: () => Promise<void>;
  action?: ReactNode;               // de handeling, onderaan en op een telefoon vast in beeld
  children: ReactNode;              // de inhoud
}

interface InlineAccountStepProps {
  email: string;                    // dat van de link, niet te wijzigen
  hasAccount: boolean;
  onCreate: (input: { firstName: string; lastName: string; password: string }) => Promise<void>;
  onSignIn: () => void;
  reason: string;                   // waarom er nu een account nodig is
}
```

Een patroon voor D1 tot en met D5, en later voor de linkpagina's van de modules.

- **Eerst zien waar het over gaat, dan pas een drempel.** De inhoud staat er zonder account.
- **Zien kan zonder account. Accepteren, een ander voorstel doen en een uitvraag beantwoorden vragen een account.** Dan verschijnt `InlineAccountStep` op dezelfde pagina. Afwijzen en tekenen vragen het niet.
- **De zeven standen zijn een type.** Een pagina kan er geen vergeten.
- **Ongeldig en verlopen zeggen hetzelfde**, zonder naam van een afzender.
- **De pagina leest via de functie van het token**, nooit rechtstreeks uit een tabel of uit de opslag.
- **Het token staat alleen in het adres van deze pagina.** Het gaat niet naar een volgende pagina en niet naar de meetdienst. `LinkPageFrame` zet de regel dat de browser het adres niet doorgeeft.
- **Ingelogd met het juiste account stuurt door** naar dezelfde inhoud in de app.

De inhoud zelf is wat de app ook toont: de blokken van de klus worden een keer gebouwd, in `modules/jobs`, en staan op D2 en op F4. Hetzelfde geldt voor de uitvraag (D4 en F8) en voor tekenen (D3 en G2).

### 5.4 De navigatie

**Sinds O.38 (30-12, ARCHITECTUUR 3.175):** de zijbalk is 232 breed (240 hieronder klopt niet meer), ingeklapt 64, bewaard in `kordis-rail`; onder 960 een paneel van 280 of 86 procent. Bovenaan het blok van de onderneming (`PartySwitcher`: tegel van 26 met initialen, naam, en wat je er bent), onderaan Instellingen en voor de beheerder Beheer. Bedrijf: Startpunt; Plannen (Projecten, Planbord, Agenda); Mensen (Netwerk, Dossiers); Voor jou (Paspoort, Berichten, Te ondertekenen). Zzp'er: Paspoort (tot zijn Startpunt er is); Werk (Uitvragen, Klussen, Agenda, Opdrachtgevers); Inhuren als hij zelf inhuurt; Voor jou (Voorwaarden, Berichten, Te ondertekenen). Mijn mensen (Crew, Aanvragen) als Crew leveren aan stond. Uitvragen van het bedrijf en Meldingen staan niet in het menu; `/uitvragen` stuurt door naar Projecten. Er is geen knop + meer. Waar de tekst hieronder iets anders zegt, geldt dit.

De app volgt de onderneming waarvoor je op dat moment werkt, niet de gebruiker. Er is een navigatie, opgebouwd uit die onderneming.

```ts
// ActiveParty staat in core/auth/activeParty.ts (stap 0.2), entitlements als tekst; app/navigation.ts gebruikt het
interface ActiveParty {
  orgId: string;
  name: string;
  kind: 'company' | 'sole_trader';
  canHostProjects: boolean;
  role: OrgRole;
  entitlements: ModuleKey[];
}

interface NavItem {
  route: RouteKey;
  labelKey: string;
  icon: IconName;
  group: 'home' | 'plan' | 'people' | 'work' | 'hire' | 'crew' | 'modules' | 'everyone' | 'footer';
  counter?: 'signatures' | 'notifications' | 'dossiers_open' | 'inquiries_open' | 'messages';
  permission?: PermissionKey;
}

export function buildNavigation(party: ActiveParty): NavItem[];
```

**In groepen (27-12).** De rail heeft groepen met een kop, zodat je ziet waar je mee bezig bent. Een groep zonder onderdeel voor jouw rol staat er niet.

| Groep | Zzp'er | Zzp'er die zelf inhuurt | Bedrijf |
|---|---|---|---|
| Bovenaan, zonder kop | Paspoort | Paspoort | Startpunt |
| Plannen | | | Projecten, Planbord, Uitvragen, Agenda |
| Mensen | | | Netwerk, Dossiers |
| Werk | Klussen, Uitvragen, Opdrachtgevers, Agenda | hetzelfde | |
| Inhuren | | Projecten, Planbord, Netwerk, Dossiers | |
| Crew leveren | | als het aan stond: Aanvragen, Mijn crew | hetzelfde |
| Voor jou | Berichten, Te ondertekenen, Meldingen | hetzelfde | Paspoort, Berichten, Te ondertekenen, Meldingen |
| Onderaan | | | Beheer (alleen Kordis zelf), en op de laptop erboven Alle pagina's. Instellingen staat alleen in het menu onder je naam |

- **Een zzp'er die Zelf mensen inhuren aanzet, krijgt er onderdelen bij in dezelfde navigatie.** Hij wisselt niet. In 1.2 kreeg hij een tweede regel in de wisselaar: dat vervalt.
- **Wisselen is voor wie bij twee ondernemingen hoort**, bijvoorbeeld zzp'er met een eigen zaak en ook planner bij een bedrijf. Met een onderneming is de wisselaar geen knop.
- **Uitvragen staat bij een bedrijf in Plannen** (27-12, P.24, ARCHITECTUUR 3.134), na het Planbord: uitvragen is een stap van het plannen, net als in het project (E4). Tot dan stond het in Mensen.
- **Uitvragen heeft bij wie inhuurt en ook wordt gevraagd twee tabs** onder een kop.
- **Tijdens de pilot is er geen groep Modules** in de rail. Er is niets te koop.
- **De bel staat sinds D.5 in de bovenbalk**, niet meer in de rail. Een getal in de rail is een klein roze bolletje (`Badge`); rood alleen als een termijn verstreken is.
- **De knop + toont alleen wat de rol mag maken**: Project aanmaken voor wie projecten beheert, Uitvraag maken voor wie uitvragen beheert in een bedrijf. Een projectleider, een medewerker en crew krijgen geen knop.
- **Een onderdeel staat in de rail zodra zijn pagina bestaat.**
- **In de navigatie van een zzp'er komt het woord organisatie niet voor.**

**Met Planning (P.2, 24-12).** Planning hoort bij de kern, dus de plekken komen er voor iedereen bij, zodra hun pagina bestaat:

| Plek | Wie | Waar |
|---|---|---|
| Planbord (J5) | eigenaar en planner van een bedrijf, en een zzp'er die zelf inhuurt | na Projecten, in Plannen of Inhuren |
| Berichten (J8) | iedereen | Voor iedereen, voor Te ondertekenen. De teller `messages` zegt hoeveel gesprekken iets ongelezen hebben |
| Crew leveren: Aanvragen (J11) en Mijn crew (J13) | wie Crew leveren aanzette (H4), eigenaar en planner | een eigen groep, voor Voor jou |
| Eigen personeel (J6) en Afspraken met crew-leveranciers (J10) | eigenaar en planner | tabs van Netwerk, geen eigen plek |
| Dagen, Uitvragen, Inplannen en Chat (J1, J2, J4) | wie het project ziet | tabs van het project, geen eigen plek |
| Beoordelingen (J9) | eigenaar, planner, de projectleider bij zijn eigen projecten, en de zzp'er | geen eigen plek: via de melding, de persoon in het netwerk (E12), het paspoort (F1) en de opdrachtgever (F9) |

Een medewerker van een bedrijf heeft Agenda, Paspoort en Berichten, met Te ondertekenen en Meldingen. Uitvragen blijft een plek in het menu, als lijst die naar de stap Uitvragen van de projecten leidt (E13).

```ts
interface RailProps { switcher: ReactNode; groups: Array<{ key: string; label?: string; items: RailItemProps[] }>; footer: RailItemProps[]; collapsed: boolean; onToggle: () => void; }
interface RailItemProps { label: string; icon: ReactNode; href: string; active?: boolean; count?: number; overdue?: boolean; }
interface PartySwitcherProps { parties: ActiveParty[]; active: ActiveParty; onSwitch: (party: ActiveParty) => void; collapsed: boolean; }
```

De rail is 240 pixels uitgeklapt en 52 ingeklapt. Tellers zijn een getal, geen bol. Wisselen gooit alle opgehaalde gegevens weg en brengt de gebruiker naar het startpunt van de andere onderneming.

### 5.5 Signalen

Realtime komt in M3, op twee plekken: de stand van een handtekening en de teller van de meldingen. Een signaal bevat een gebeurtenis en nooit inhoud. De hook `useSignal(channel, onEvent)` in `core/data` doet een ding: de query ongeldig maken, zodat de pagina opnieuw ophaalt met zijn eigen rechten. Gebouwd in stap 3.5: een kanaal per onderwerp, hoeveel delen er ook luisteren, en `app/Signals` luistert voor de hele app, op het eigen kanaal en als eigenaar of planner op dat van de onderneming. Bij elk signaal haalt hij opnieuw op wat op het scherm staat. Lukt Realtime niet, dan werkt de pagina zoals daarvoor.

---

## 6. Standen en rechten

### 6.1 Wie welke stand levert

| Stand | Bouwsteen | Hoe verplicht |
|---|---|---|
| Laden | `Skeleton` in de vorm van wat komt | `Async.skeleton` |
| Leeg, nog niets | `EmptyState` | `Async.empty` |
| Leeg, na filteren | `FilteredEmpty` | bij elke `FilterBar` |
| Mislukt bij ophalen | `ErrorState` in `Async` | niet te vervangen |
| Mislukt bij een handeling | melding, veld of de open bevestiging | 6.2 |
| Vergrendeld | `Field.locked` met de reden | 6.4 |
| Geen recht om te maken | `HireGate` | 4.12 |
| Niet toegestaan | de bewaker of niets | 6.5 |

### 6.2 Waar een fout staat

| Wat mislukt | Waar | Vorm |
|---|---|---|
| Een pagina of lijst ophalen | op de plek van de inhoud | `ErrorState` |
| Een veld klopt niet | onder het veld | `Field.error` |
| Een handeling die terug te draaien is | als melding achteraf | `toast.problem` |
| Een handeling die niet terug te draaien is | in de bevestiging, die open blijft | `CommitDialog` |
| Automatisch bewaren | op de vaste plek | `AutosaveStatus` |
| Een formulier op de site | boven de knop. Wat is ingevuld blijft staan | `InlineNotice` |

De functies geven een foutcode terug, geen tekst. `core/data/functionError.ts` zet een code om naar een sleutel in de teksten. Een onbekende code krijgt de algemene tekst. Technische tekst van de server komt nooit op het scherm.

### 6.3 Bestaat niet en mag je niet zien

Dat is dezelfde melding. De database geeft een lege rij terug en geen weigering. Een detailpagina zonder gegevens toont een stand, met een weg terug. Anders verraadt de melding dat een dossier bestaat.

### 6.4 Vergrendeld

Een vergrendeld veld blijft staan, met de reden eronder. De redenen komen uit een register: vastgelegd, verstuurd, getekend, er zijn mensen uitgenodigd. Dat laatste is nieuw: de naam, de periode en de eisen van een rol liggen vast zodra er iemand is uitgenodigd, en alleen een eis toevoegen kan dan nog.

### 6.5 De bewakers

| Bewaker | Controleert | Bij afwijzing |
|---|---|---|
| `RequireSession` | er is een sessie | naar inloggen, en daarna terug |
| `RequireParty` | de onderneming waarvoor je werkt past bij de pagina | naar het eigen startpunt |
| `RequireRole` | de rol binnen het bedrijf | de pagina Geen toegang |

Het token van een linkpagina heeft geen bewaker: de functie controleert het en `LinkPage` toont de stand.

### 6.6 De rechten

De tabel uit `paginas/E00-bedrijf-rechten-en-patronen.md`, als sleutels:

```ts
// core/auth/permissions.ts
export const permissions = {
  'project.create':        { owner: true, planner: true, project_lead: true },
  'project.manage':        { owner: true, planner: true, project_lead: 'own' },
  'project.assign_lead':   { owner: true, planner: true },
  'project.history':       { owner: true, planner: true },
  'role.manage':           { owner: true, planner: true, project_lead: 'own' },
  'booking.create':        { owner: true, planner: true, project_lead: 'own' },
  'booking.cancel':        { owner: true, planner: true, project_lead: 'own' },
  'dossier.complete':      { owner: true, planner: true, project_lead: 'own' },
  'dossier.view':          { owner: true, planner: true, project_lead: 'own' },
  'dossier.lock':          { owner: true, planner: true },
  'dossier.decide':        { owner: true, planner: true },
  'dossier.export':        { owner: true, planner: true },
  'agreement.withdraw':    { owner: true, planner: true },
  'terms.view':            { owner: true, planner: true, project_lead: 'own' },
  'passport.view':         { owner: true, planner: true, project_lead: 'own' },
  'network.view':          { owner: true, planner: true, project_lead: 'own' },
  'network.manage':        { owner: true, planner: true },
  'standing_agreement.read': { owner: true, planner: true },
  'inquiry.manage':        { owner: true, planner: true },
  'document.request_all':  { owner: true, planner: true, project_lead: 'own' },
  'org.read':              { owner: true, planner: true },
  'org.edit':              { owner: true },
  'team.manage':           { owner: true },
  'billing.manage':        { owner: true },
} as const;

// HireGate staat in core/auth: een module mag niet uit app/ importeren (ARCHITECTUUR 3.40)
```

- **`own`** betekent: de persoon is leider van dit project.
- **De interface verbergt, de database bewaakt.** Elke sleutel heeft een regel in DATABASE hoofdstuk 10.
- **Nooit mogen en nu nog niet mogen zijn twee dingen.** Mag je rol het nooit, dan is de knop er niet. Mag het wel maar nu niet, dan staat de knop er, uitgeschakeld, met de reden in tekst.
- **Een zzp'er is eigenaar van zijn eigen onderneming** en heeft dus alle rechten van de eerste kolom.

---

## 7. De site

`site/`. De site is het eerste wat we bouwen, in week 1. Hij is modern, met beweging, voorbeelden uit de app en afwisseling in de opbouw. De uitleg blijft op volle lengte.

### 7.1 Het frame

```ts
interface SiteFrameProps { children: ReactNode; }       // kop, voettekst, telling van bezoek

// site/config.ts
export const siteMode: 'pilot' | 'open';                // een instelling op een plek

interface PrimaryCtaProps { size?: 'md' | 'lg'; placement: string; tone?: 'default' | 'on-brand'; }
```

- **Hoofdstukken op een modulepagina zijn `Chapters`** (`site/blocks`, O.20): `{ tocLabel: string; chapters: { key; title; lead; parts: { anchor; name; icon?; title; text; visual; after? }[] }[] }`. Een kop per hoofdstuk, de onderdelen als `FeaturePart` zonder nummer en met een h3, en op een breed scherm een inhoudsopgave die het onderdeel oplicht dat je leest. Mensen en dossiers en Planning gebruiken hem.
- **Zoals nu en met Kordis is `BeforeAfter`** (`site/blocks`, O.24): `{ label; nowLabel; nextLabel; sample?; now: ReactNode; next: ReactNode; nowText; nextText }`. Twee knoppen met `aria-pressed`; beide weergaven staan in dezelfde cel van het raster, de niet gekozen is onzichtbaar, zodat er niets verspringt (ARCHITECTUUR 3.158).
- **De afsluiting van een pagina is `PilotEnd`** (`site/blocks`, O.14): `{ placement: string; title?: string; body?: string; children?: ReactNode; id?: string; below?: ReactNode }`. Een `Section layout="end"` met een lijn, de titel Doe mee aan de pilot (na de pilot Begin met Kordis), de regel over de pilot alleen tijdens de pilot, `PrimaryCta` met de plek en Inloggen met een rand. Voor zzp'ers geeft zijn eigen titel en regel mee; Functies zet de link naar de nieuwsbrief onder de tijdlijn, niet in de afsluiting. Home geeft `id="pilot"` en onder een lijn Gebouwd vanuit de praktijk (`below`). Een `Section` van E in `two` of `board` krijgt met `caption` een eigen onderschrift, zoals Voorbeeld. De drie mogelijke uitkomsten.; zonder staat er Voorbeeld. Onder een uitleg in Backstage staat geen afsluiting, alleen de regel over advies.
- **De primaire actie is een bouwsteen zonder tekst en zonder adres als prop.** Tijdens de pilot gaat hij naar de aanmelding, daarna naar registreren. Door `siteMode` om te zetten gaan alle knoppen tegelijk om. Geen pagina kan een eigen versie maken.
- **De kop** (E, O.13): het woordmerk, Zo werkt het (`/#hoe`), Functies, Voor wie (een klein blad met drie links), Prijzen, Inloggen en de schakelaar voor licht en donker. Geen primaire actie. `siteNavigation()` geeft de links.
- **Het blad Menu** (`SiteMenuSheet`): de links van de kop, Backstage, Veelgestelde vragen, Contact en de schakelaar, met de Popover API. Esc sluit en zet de focus terug op de knop, een klik op een link, scrollen en focus erbuiten sluiten het. De kop vouwt op de breedte waarop de links niet passen, gemeten, niet op een vaste breedte. `sheetNavigation(postCount)`.
- **De voet** (E, O.13): vier kolommen, `footerNavigation(postCount, mode)`: het merk, Kordis met de ankers van Home, Voor wie, en Juridisch met de vijf juridische pagina's; onderaan wie erachter zit.
- **Backstage staat pas in het blad en de voet bij drie berichten.**

### 7.2 Blokken

```ts
interface SectionProps {
  // de opbouwen van E (O.12); de oude van DESIGN-SITE 4 gingen weg in O.28
  layout: 'intro' | 'intro-split' | 'head' | 'two' | 'roles' | 'board' | 'end';
  line?: boolean;                       // E: een lijn erboven
  flip?: boolean;                       // E, two: het vlak links
  tint?: 'lila' | 'warm' | false;       // E, two en board: het vlak bij het voorbeeld, met Voorbeeld eronder
  titleLines?: string[];                // E, opening: de titel in regels
  note?: ReactNode;                     // E: een regel klein onder de knoppen
  below?: ReactNode;                    // ook in end: het blok na een lijn (a-made)
  title: string;
  lead?: ReactNode;
  media?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
}

// sectionOrderErrors(blocks) neemt een opbouw of { layout, line, flip, tint }
// siteWrap: de breedte van E (1200); pageWrap blijft 1120 tot de kop en de voet in O.13 meegaan

type RoadmapStage = 'available' | 'building' | 'next' | 'later';

interface TimelineProps {
  variant: 'steps' | 'roadmap';
  items: Array<{
    key: string;
    title: string;
    body: ReactNode;
    stage?: RoadmapStage;           // alleen bij roadmap
    href?: string;                  // Lees meer
    children?: Array<{ title: string; body: string }>;   // de functies onder een module
    media?: ReactNode;
  }>;
}

interface RoadmapStageBadgeProps { stage: RoadmapStage; }
interface RevealProps { children: ReactNode; delay?: number; }         // verschijnen bij het scrollen
interface FaqListProps { name: string; items: FaqItem[]; values?: Record<string, string>; firstOpen?: boolean; openAll?: boolean; }  // accordeon met knoppen en aria-expanded (3.156)
```

- **`Section` heeft de opbouwen van DESIGN-SITE 4.** Twee blokken na elkaar met dezelfde opbouw of dezelfde gekleurde achtergrond is een fout in de pagina, geen keuze. `sectionOrderErrors()` vindt hem.
- **`Timeline` is een bouwsteen met twee gebruiken.** Op Home de vier stappen van een klus. Op Functies het product, met alle modules en hun functies.
- **De vier standen verschillen in woord en in vorm**, niet alleen in kleur. Wat later komt is rustiger getekend. `RoadmapStageBadge` gebruikt geen groen, geen oranje en geen rood.
- **Bij een stand staat nooit een datum.** `TimelineProps` heeft er geen veld voor.
- **Minder beweging.** Wie dat op zijn apparaat heeft ingesteld, ziet alles stilstaan en alle punten zichtbaar. `Reveal` regelt dat op een plek.
- **De beelden zijn getekend in code.** Geen video en geen zware afbeeldingen.

### 7.3 Lezen

`Prose` en `ProseParts` staan sinds B.4 in `core/content/Prose.tsx`, zodat het voorbeeld in T5 dezelfde opmaak gebruikt als de site (ARCHITECTUUR 3.49).

```ts
interface ProseProps { children: ReactNode; size?: 'site' | 'app'; }   // leesbare breedte, koppen, lijsten, tabellen
// app: een document in de app, zoals een opdrachtbevestiging. Tekst op 14/22, de h1 alleen voor een schermlezer (de pagina heeft de titel), h2 op 14/20 semibold, h3 op 13/20, code en tabellen op 13

// core/content/documentMarkdown.ts
function documentHtml(markdown: string): string;   // een document als HTML voor Prose, met een regeleinde als regeleinde; een datum als dd-mm-jjjj breekt niet

interface ArticleHeaderProps {
  kind: 'learn' | 'post' | 'legal';
  title: string;
  date?: string;
  author?: string;
  readingMinutes?: number;
  category?: string;
  source?: SourceRef;               // bij Leren: bron, versie en controledatum
  version?: string;                 // bij een juridische tekst
}

interface StaleNoticeProps { since: string; kind: 'learn' | 'post'; learnHref?: string; staleAtBuild?: boolean; }   // een artikel of een bericht over regels, ouder dan een half jaar
interface ArticleSourcesProps { sources: Array<{ name: string; url: string; consultedAt: string }>; }   // de bronnen onder een artikel in Leren (A17 3)
// ProseParts toont de tekst met de twee aparte blokken: ::: open (Wat niet vaststaat) en ::: kordis (Zo werkt dit in Kordis), ARCHITECTUUR 3.26
interface ArticleCardProps { title: string; summary: string; date: string; readingMinutes: number; href: string; featured?: boolean; }
interface CategoryNavProps { categories: Array<{ key: string; label: string; href: string }>; active?: string; }
```

`ArticleCard` krijgt het onderwerp met zijn icoon, een `seed` voor het beeld, `featured` en `media`. Sinds O.27 is alleen een uitgelicht artikel een kaart, met `media` (het venster van zijn voorbeeld) of anders `ArticleCover`; elk ander artikel is een rij onder een lijn, zonder beeld. `NewsletterBlock` met `row` is een Tint-vlak. `ArticleCover` tekent het beeld van een artikel. `ArticleToc` en `ArticleFacts` vormen de zijbalk van een artikel (ARCHITECTUUR 3.27).

Leren, het blog en de juridische pagina's zijn Markdown in `content/`, met een kop voor titel, datum, schrijver, categorie en omschrijving. Geen beheeromgeving en geen database. Een nieuw bericht is een nieuwe uitrol.

- **Een artikel in Leren toont altijd zijn bron, versie en controledatum.**
- **Een juridische tekst toont zijn versie.** Dat is de versie die bij een akkoord wordt vastgelegd.
- **Een document in de app staat in `<Prose size="app">`**, met de HTML uit `documentHtml`. Die zet een datum in een span die niet breekt, alleen in wat je ziet: de Markdown die is vastgelegd en zijn hash blijven gelijk.
- **Een categorie zonder berichten staat er niet.**
- **De publieke pagina's worden vooraf naar vaste HTML gebouwd**, voor de vindbaarheid. Daarbij horen een lijst van alle pagina's voor zoekmachines en een feed.

### 7.4 Voorbeelden uit de app

```ts
interface AppExampleProps {
  name: 'project-dossiers' | 'person-steps' | 'question' | 'outcomes' | 'passport' | 'inquiry' | 'terms' | 'foreign' | 'chain' | 'signing';
  // gebouwd bij V.3: project-dossiers (tot O.15 project-people), question, outcomes, passport, terms, foreign. De rest met zijn bouwsteen
  animate?: boolean;
  caption?: string;
}
```

- **Een voorbeeld toont de echte bouwstenen met vaste gegevens.** Het voorbeeld van een project met drie rollen is `PersonStepRow`, drie keer. De vraag is `QuestionCard`. De uitkomsten zijn `OutcomeSummary`. Zo kan de site niet iets laten zien wat de app niet doet, en verandert het voorbeeld mee als de bouwsteen verandert.
- **De gegevens staan in `site/examples/fixtures.ts`**, met verzonnen namen. Er wordt niets opgehaald.
- **Elk voorbeeld is zichtbaar een voorbeeld**: in de balk van het venster staat Voorbeeld.
- **Een venster van de app** (O.15, B.8) is `SiteWindow` uit `site/examples`: `{ title: string; label?: string; side?: MiniNav; children }`. Een balk met drie stippen, de naam en Voorbeeld, de zijbalk naar keuze en een werkvlak, op 13,5 pixels, met de enige schaduw van de site (`shadow-window`). Met `label` is het `role="img"`, zonder is het `aria-hidden`. De delen volgen de breedte van het venster, niet van het scherm (container queries): de zijbalk vanaf 720, Wie kan vanaf 860, vier plekken naast elkaar vanaf 480.
- **De delen van een venster** zijn eigen componenten van de site, getekend naar de app: `MiniSide`, `MiniProjectHead`, `MiniTabs`, `MiniShift`, `MiniSlot` (Vast, Voorlopig, Open plek), `MiniPerson` (Wie kan) en `MiniBoard` (het Planbord van een week, opzij te schuiven, met een legenda; `data-board-head`, `data-board-name` en `data-bar` laten `BoardDepth` op Home de delen bewegen). `TeamWindow` is Inplannen van Festival Zuid uit E. De gegevens van E staan in `fixtures.ts`.
- **`AppExample` staat in een `SiteWindow`** en is `inert`, want de tekst ernaast zegt wat het toont. `project-dossiers` en `person-steps` krijgen de kop van het project en de tab Dossiers.
- **Geen bedrag voor het rechtsvermoeden** in een voorbeeld zolang het niet officieel is.

Dit betekent dat een deel van de patronen al in week 1 wordt gebouwd, voor de site. Dat is met opzet: ze zijn dan getest voor de app ze nodig heeft.

### 7.5 Formulieren en de telling

```ts
interface ContactFormProps { mode: 'pilot' | 'contact'; }
interface NewsletterFormProps { source: 'blog' | 'post'; }

// site/analytics.ts (ARCHITECTUUR 3.31)
trackPage(path: string): void;
trackCta(placement: string): void;
```

- **Zelf tellen, zonder cookie en zonder toestemmingsmelding.** `site/analytics.ts` stuurt de pagina naar `track-visit` en bewaart niets in de browser. `ConsentBanner` en `ConsentSettings` zijn vervallen op 20-12.
- **De app achter het inloggen telt niet.** Alleen `SiteFrame` roept `analytics.ts` aan, en niet om de pagina's van groep C (`count={false}`); `AppFrame`, `AuthFrame`, `LinkPageFrame` en het beheer niet. Een linkpagina heeft een token in het adres, en dat mag nooit in een telling komen.
- **Het contactformulier heeft zo weinig mogelijk velden** en geen telefoonnummer. Bescherming tegen misbruik met een verborgen veld en een grens per afzender, zonder dienst van buiten.
- **Mislukt het versturen, dan blijft staan wat is ingevuld.**
- **De nieuwsbrief vraagt alleen een e-mailadres.** Na het versturen zegt het formulier dat er een mail met een link komt.

---

## 8. Wat geen gedeelde bouwsteen wordt

### 8.1 Blijft bij zijn pagina

| Wat | Bij | Gebruikt wel |
|---|---|---|
| De keuze geldt ook of is anders, en de voortgang van het afronden | E9 | `QuestionCard`, `Disclosure`, `AutosaveStatus` |
| `RoleAnswerRow` (P.11a): een vraag van de rol als regel om te lezen, met het antwoord van de rol, de toelichting, van welke rol, van wie en van wanneer, bij 7, 8 en 9 de feiten van de afspraak ernaast, en Wijzigen dat `QuestionStep` opent. Props: de vraag uit `dossier_completion`, de feiten, `onChange` | E9, in `modules/dossiers/components` | `Attribution`, `TermsSummary`, `Button` |
| `ConfirmOthersSheet` (P.11a): Ook voor de andere van een rol. Per persoon de naam, de feiten van zijn afspraak en een vinkje, gegroepeerd op dezelfde afspraak, een andere afspraak en wie niet mee kan met de reden. Een knop Bevestig voor {count} mensen, een aanroep `confirm_role_answers_for_role`. Props: de rol, de open mensen met hun vingerafdruk, de vingerafdruk van de persoon op het scherm, `onDone` | E9, in `modules/dossiers/components` | `Modal` met `wide`, `Checkbox`, `PartyLine` |
| De feiten bij vraag 7, 8, 9, 12 en 13 | E9 | `TermsSummary`, `PresumptionNotice`, `Attribution` |
| De vier blokken van Persoon inhuren en de samenvatting die meeloopt | E6 | `TermsForm`, `DeadlineRow`, `HireGate`, `PartyCard` |
| De kop van het dossier en de knoppen per stand | E8 | `OutcomeSummary`, `StatusChip`, `CommitDialog` |
| De uitwegen bij Twijfel en de clausules bij Aandachtspunten | E8 | `ChoiceGroup`, `Textarea`, `Attribution` |
| De negen gezichtspunten met hun antwoorden | E8 | `AnswerOrigin`, `SourceNote` |
| De kop van het project met de feiten, de vier stappen en de tabs ernaast | E4 | `StepTabs`, `PageTabs`, `Dropdown` |
| Wat op je wacht en de dossiers per rol | E4.1 | `WaitingList`, `ListGroup`, `StatusChip` |
| Het antwoord per shift: ja, nee of andere tijden, met de voorwaarden die meegaan en tot wanneer hij vasthoudt (sinds 27-12) | D4, F8 | `ChoiceGroup`, `TermsForm`, `TermsSummary`, `StatusChip`, `DeadlineRow` |
| Wat er binnenkwam: per uitvraag een accordeon met per ontvanger de stand, Herinneren en Plekken bijvragen (sinds 27-12, was E15) | J16 | `Accordion`, `PartyLine`, `StatusChip`, `DeadlineRow` |
| Mensen of plekken vragen (`AskCompose`): het netwerk in een lijst met zoeken en filter (`ComposeParty`), per leverancier de aantallen en namen (`ComposeCrew`), Nog open (`OpenPlacesCard`) en Je bericht (sinds O.49b, was een venster) | J16 | `Accordion` rows met `leadSize="both"`, `NumberInput` stepper, `MultiPicker`, `Select` |
| Akkoord in Inplannen: per plek wie voorlopig staat met zijn voorwaarden en de dagen die over zijn, wie nog meer ja zei, en de balk voor akkoord voor een keuze (`ApproveBar`, sinds 27-12) | J2 | `StatusChip`, `DeadlineRow`, `TermsSummary`, `PartyLine` |
| De uitvraag bij de zzp'er: per dag een accordeon, per regel ja, nee of andere tijden, Ja op alles, en de botsing per shift (sinds 27-12 zonder meer projecten en zonder kan deels) | D4, F8 | `Accordion`, `ShiftLine`, `ChoiceGroup`, `TermsSummary`, `StatusChip` |
| De kalender waarin de zzp'er blokkeert | F5 | `DateInput`, `NumberInput` |
| De agenda | G1 | `List`, `ListRow` |
| Wat er nog nodig is na het accepteren | D2, F4 | `DeadlineRow`, `UploadField`, `DocumentRow` |
| Het bewijsblad bij tekenen | D3, G2 | `CommitRecords`, `Attribution` |
| Het formulier van de intake, met het vorige antwoord erbij | F2 | `ChoiceGroup`, `Attribution`, `SourceNote` |
| Account verwijderen met de bedenktijd | H7 | `InlineNotice`, `Field` |
| De dagen met hun shifts, kopiëren en een shift voor elke dag | J1 | `ShiftLine`, `RolePicker`, `NumberInput` |
| De planning per dag en per persoon, het paneel Wie, overzicht en bevestigen | J2 | `DayGrid`, `ShiftAvailability`, `WaitingList`, `StatusChip` |
| Het paneel Inplannen in shiftstand | E6, geopend vanuit J2 en E12 | `TermsForm`, `HireGate`, `ShiftLine` |
| De lijst van wie meeleest, gegroepeerd als in Inplannen | J4 | `ReaderCount`, `PartyLine` |
| Het bord per project en de keuze bij een botsing tussen twee eigen plekken | J5 | `DayGrid`, `WeekNav`, `ClashMark` |
| Het paneel van een medewerker met het interne uurtarief, alleen voor de eigenaar | J6 | `AmountInput`, `RolePicker` |
| De lijst van gesprekken en een nieuw gesprek | J8 | `List`, `PartyLine` |
| Het formulier van de terugblik met vaste vragen | J9 | `ChoiceGroup`, `Textarea` |
| De afspraak met een leverancier, met een prijs per rol en de schakelaar Mijn crew zichtbaar | J10, en leesbaar op J12 | `AmountInput`, `TermsChanges`, `StatusChip`, `Switch` |
| Een aanvraag per dag, met de voorkeursnamen van het bedrijf, het paneel Wie van de leverancier met beschikbaarheid, en Niet te leveren | J12 | `ShiftAvailability`, `CertificateFlag`, `FilterBar` |
| Een crewlid toevoegen op drie manieren | J13 | `PartyCard`, `RolePicker` |
| De kop van een crewlid met de kleine kalender | J14 | `ShiftAvailability`, `RoleLabels` |
| De telling per dag en rol onder het raster | J15 | `DayGrid` |
| Een eigen notitie en de terugblik bij een persoon | E12 | `Textarea`, `Disclosure` |
| De agenda's die meetellen, met per dienst hoe je het adres vindt | H6 | `List`, `Switch` |
| Meekijken door Kordis | H7 | `List`, `Attribution` |

De bouwstenen van Planning die op pagina's van meer modules staan (4.15 tot en met 4.20), staan daarom in `core/patterns`. Het blok Je shifts staat op D2 en F4 en wordt, net als de andere blokken van de klus, een keer gebouwd in `jobs`.

Sinds 27-12 (ARCHITECTUUR 3.135) staan het paneel Uitvragen, Wat er binnenkwam, het antwoord van de zzp'er en `ApproveBar` in een nieuwe module `modules/asks`. Het project haalt ze via `index.ts` van die module. `modules/inquiries` en het paneel Crew aanvragen gaan weg in U.8. De namen kunnen bij de bouw nog veranderen; ze staan hier naar wat ze doen.

Sinds 31-12 (O.49a, ARCHITECTUUR 3.181) staat Lopend in `AskRunning`, met `AskTiles` (de vier tegels), `AskParty` (een zzp'er), `AskPartyCrew` (een leverancier), `AdjustAskDialog` en `RemoveRecipientDialog`. Het vragen (O.49b, 3.182) staat in `AskCompose`; wat naar wie gaat, wordt geteld in `compose.ts`. `ProjectPage` geeft een tab `setBar` via de outlet: daarmee zet hij de vaste balk onderaan. `MultiPicker` in `core/ui` is een `Field` waarin je zoekt en er meer kiest: chips in het veld, de lijst zweeft eronder, Enter kiest en Backspace haalt de laatste weg.

Sinds 31-12 (O.47a, ARCHITECTUUR 3.184) bestaat Opzet uit `ProjectRolesTab` en `ProjectDaysTab` links, en `ProjectFactsCard`, `ProjectLeadCard` en `ProjectDocumentsCard` rechts. Een dag is `DayRow`, een shift `ShiftRow`. De vensters zijn `ShiftForm` (toevoegen en wijzigen), `ShiftRoleDialog`, `CopyShiftsDialog`, en sinds O.47b (3.185) in `components/change/`: `ChangeWindow` (Wat verandert er voor wie), `MoveProjectDialog`, `MoveDayDialog` en `AddDayDialog`; `DayPicker` kiest dagen. De regels over de periode staan in `schedule.ts`. `ProjectHeader`, `ProjectProperties`, `DayCard` en `PickDaysDialog` bestaan niet meer. Een `Field` met `hideLabel` neemt geen ruimte in voor zijn label.

Sinds 31-12 (O.47c, ARCHITECTUUR 3.186) opent Rol toevoegen `AddRolesDialog`; `RolePickList` en `RoleTake` bestaan niet meer. `JobDocuments` staat op de klus (F4). `openDocument` staat in `core/data`.

De blokken van de klus, de uitvraag en het tekenen staan op twee pagina's: de linkpagina en de pagina in de app. Ze worden een keer gebouwd in hun module en door beide pagina's gebruikt. Ze staan niet in `core/patterns`, omdat ze bij een module horen.

### 8.2 Bestaat met opzet niet

| Wat | Waarom niet |
|---|---|
| Een status van een project in kleur | een project telt op, het oordeelt niet |
| Een score, percentage of balk bij een dossier | een getal suggereert een rangorde |
| Een uitkomst in een lijst van mensen, in het netwerk of in een keten | de uitkomst hoort bij een dossier |
| Een starttarief, een voorbeeldbedrag of een suggestie voor een prijs | Kordis stelt nooit een prijs voor |
| Een veld om een marge of vergoeding te verbergen | bestaat ook in de database niet |
| Een zoekveld over alle gebruikers | je vindt alleen wie in je netwerk zit |
| Een profielpagina van een ander | van een ander zie je een kaart |
| Een reden bij niet beschikbaar | de reden is van de zzp'er |
| Een gemiddelde, een totaal of een filter bij een terugblik | een terugblik is een gesprek achteraf, geen score (J9) |
| Een reden bij afmelden | Kordis legt geen gegeven over gezondheid vast (ARCHITECTUUR 3.90) |
| Een eigen notitie die de persoon zelf ziet | een notitie is van het bedrijf, alleen voor eigenaar en planner (E12) |
| Een knop op het planbord die iets verandert | het planbord kijkt, Inplannen plant (J5) |
| Een melding in groen | groen bestaat op een plek |
| Een los draaiend teken | alleen in een knop |
| Een banner of pop-up om iets te verkopen | de site en Modules en abonnement doen dat |
| Een datum op de tijdlijn | een datum die we niet halen kost meer dan geen datum |
| Reacties onder een bericht | vraagt toezicht en een extra dienst |

Wie een van deze dingen wil bouwen, verandert eerst een besluit en dan dit document.

---

## 9. Wanneer wat gebouwd wordt

Een bouwsteen wordt gebouwd in de week van de eerste pagina die hem gebruikt.

| Wanneer | Pagina's | Primitives | Patronen | Schil en site |
|---|---|---|---|---|
| Week 1: de site | groep A en B | `Button`, `Card`, `DefinitionRow`, `Field`, `TextInput`, `Textarea`, `Select`, `Checkbox`, `ChoiceGroup`, `List`, `ListRow`, `ListGroup`, `Disclosure`, `InlineNotice`, `Avatar`, `Skeleton` | voor de voorbeelden: `OutcomePill`, `StatusChip`, `PersonStepRow` met `personStep`, `OutcomeSummary`, `QuestionCard`, `TermsSummary`, `DeadlineRow`, `PartyLine`, `Attribution`, `SourceNote` | `SiteFrame`, `PrimaryCta`, `Section`, `Timeline`, `RoadmapStageBadge`, `Reveal`, `FeatureCard`, `FaqList`, `PriceLine`, `Prose`, `ArticleHeader`, `ArticleCard`, `CategoryNav`, `StaleNotice`, `AppExample`, `ContactForm`, `NewsletterForm` |
| Week 2: M0 | groep C, D1, H1 tot en met H4, groep I | `Async`, `EmptyState`, `ErrorState`, `Modal`, `ConfirmDialog`, `Dropdown`, `Switch`, `Tabs`, `useToast` | `PartyCard`, `CommitDialog` met `ownership.transfer`, `HireGate` | `AuthFrame`, `AppFrame`, `Rail`, `PartySwitcher`, `PageShell`, `PageTabs`, `StickyActionBar`, `LinkPage`, `InlineAccountStep`, de bewakers, `Can`, `buildNavigation` |
| Week 3: M1 | F1, F2, F6 | `DateInput`, `AmountInput`, `NumberInput`, `FileDropzone` | `TermsForm`, `PresumptionNotice`, `UploadField`, `DocumentRow`, `AutosaveStatus`, `HelpLink`, `intakeStatus` (`certificateStatus` is bij V.2 gebouwd) | |
| Week 4 tot en met 7: M2 | groep E, D2 tot en met D5, F3, F4, F7 tot en met F9, G2 | | `TermsChanges`, `AnswerOrigin`, `ChainLink`, `CommitRecords`, de rest van `commitActions`, `FilterBar`, `FilteredEmpty`, `inquiryAnswerState` | |
| Week 8: M3 | G1, G3, F5, H5, H6, E10 met beschikbaarheid | | `AvailabilityStrip` | `useSignal`, de tellers |
| MP: Planning (P.6) | J1 tot en met J15 en wat Planning verandert aan bestaande pagina's | | in de stap van de eerste pagina die hem gebruikt: `slotState`, `ShiftLine`, `RolePicker` bij J1; `StatusChip` slot, `ClashMark`, `ShiftAvailability`, `WaitingList`, `DayGrid` bij J2; `MessageThread`, `ReaderCount` bij J4; `WeekNav` bij J5; `RoleLabels`, `CertificateFlag` bij J6; `ShiftAnswer`, `TimesChange`, `SignOffDialog`, `StatusChip` shift bij D2 en F4 | de plekken in de rail (5.4) |

Week 1 bouwt meer patronen dan je bij een site verwacht. Dat komt door de voorbeelden uit de app (7.4). Het is geen dubbel werk: het is hetzelfde werk, eerder.

Binnen een week volgt de volgorde de lagen: eerst `core/ui`, dan `core/patterns`, dan de schil, dan de pagina's. De week begint met de tokens in `index.css`, de regels voor imports in `eslint.config.js` en de registers (`paths.ts`, `labels.ts`, `permissions.ts`).

### 9.1 Een bouwsteen is af als

1. De props zijn die uit dit document. Wijkt het af, dan is eerst het document aangepast.
2. Geen zichtbare tekst in het bestand.
3. Alleen de tokens uit DESIGN, geen losse kleur. Rood alleen volgens ARCHITECTUUR 3.147.
4. Bekeken in licht en donker.
5. Helemaal met het toetsenbord te bedienen, met zichtbare focus.
6. De standen die hij heeft zijn er allemaal.
7. De regel die hij bewaakt heeft een test.
8. Nagekeken met de skill design-taste-frontend (taste-skill), naast het voorbeeld in `docs/ontwerp/proef` op 375, 960 en 1440 breed, in licht en donker (ARCHITECTUUR 3.146). Bij twijfel over een keuze die de proef niet laat zien: Mobbin.
9. Op een publieke pagina ook nagekeken met de SEO-skill (marketing:seo-audit).

### 9.2 De regels die een test krijgen

| Regel | Soort test |
|---|---|
| `personStep` geeft voor elke combinatie een stand, en voor planner en zzp'er het spiegelbeeld | tabeltest |
| `PersonStepRow` toont nergens een uitkomst | weergave |
| `OutcomeSummary` toont nergens een cijfer over gezichtspunten | weergave |
| `QuestionCard` toont de drie opties zonder verschil in vorm of kleur | weergave |
| `TermsForm` begint leeg en heeft geen prop voor een bedrag | type en weergave |
| `termsSchema` weigert een dagprijs zonder uren, en een toeslag met percentage en bedrag | schema |
| `TermsSummary` toont hetzelfde, wie er ook is ingelogd | weergave |
| `PresumptionNotice` toont niets zonder bedrag, en niets bij een vaste prijs | weergave |
| `ChainLink` heeft geen prop voor een uitkomst of een lijst van certificaten | type |
| `AvailabilityStrip` heeft geen prop voor een reden of uren | type |
| `Attribution` zonder persoon en `SourceNote` zonder controledatum compileren niet | type |
| `UploadField` zonder reden compileert niet | type |
| `CommitDialog` gebruikt een werkwoord in knop, titel en melding | weergave |
| `certificateStatus` heeft dezelfde grenzen als de SQL | vergelijking |
| `LinkPage` toont voor ongeldig en verlopen dezelfde tekst | weergave |
| `PageShell` toont de primaire actie op precies een plek | weergave |
| `PrimaryCta` volgt `siteMode` | weergave |
| Het script van de meetdienst laadt niet zonder ja, en nooit buiten `SiteFrame` | weergave |
| `Timeline` heeft geen veld voor een datum | type |
| Elke sleutel in `permissions` heeft een regel in de database | controle bij nalezen |
| `slotState` geeft het bedrijf bij crew alleen `crew` of `crew_change`, en `PlanningSlot` van het bedrijf heeft geen veld voor de soort crewlid | tabeltest en type |
| `slotCount` telt Afgemeld als open en telt te veel apart | tabeltest |
| `ClashMark` voor de planner heeft geen prop voor wat er botst | type |
| `ShiftLine` heeft geen prop voor een prijs of andere namen | type |
| `SignOffDialog` heeft geen veld voor een reden | weergave |
| `MessageThread` toont nergens bewerken of weghalen, en zonder `onSend` geen veld | weergave |
| `ShiftAnswer` toont het aantal in de knop en weigert een tweede voorstel | weergave |

---

## 10. Grenzen

| Dit document zegt | Dit document doet nooit |
|---|---|
| welke gedeelde bouwstenen er zijn | een kleur of token verzinnen |
| waar elk woont en wat hij mag importeren | een statuswoord verzinnen |
| welke props hij heeft | bepalen welke pagina's er zijn |
| welke regel hij bewaakt | voorschrijven hoe iets eruitziet |

Bij tegenspraak:

| Onderwerp | Leidend |
|---|---|
| Hoe iets eruitziet en klinkt | KORDIS-DESIGN |
| Welke gegevens er zijn en wie ze ziet | KORDIS-DATABASE |
| Wat er op een pagina staat | het paginadocument, en `paginas/01-open-punten.md` |
| De vragen, de zinnen en de clausules | KORDIS-DOSSIER |
| Wat het product wel en niet beweert | KORDIS-MASTERPLAN |

Een nieuwe gedeelde bouwsteen staat eerst hier. Een prop toevoegen aan een bouwsteen die een regel bewaakt, is een wijziging van dit document. Dat geldt vooral voor `OutcomePill`, `OutcomeSummary`, `PersonStepRow`, `QuestionCard`, `TermsForm`, `TermsSummary`, `PresumptionNotice`, `ChainLink`, `AvailabilityStrip`, `Attribution`, `SourceNote` en `PrimaryCta`.

---

## 11. Open punten en keuzes

**Keuzes die wij hier hebben gemaakt.** Ze zijn terug te draaien, maar jullie moeten ze kennen.

1. **Formulieren met react-hook-form en zod.** Nieuw ten opzichte van het oude plan.
2. **Een navigatie in plaats van een schil per soort partij.** Dat volgt uit het besluit dat een zzp'er die inhuurt onderdelen erbij krijgt in dezelfde navigatie.
3. **De uitkomst staat niet meer op een regel van een klus.** Alleen op het dossier en in het overzicht van dossiers. Dat volgt uit E00 en is strenger dan DESIGN 7.1, dat de pil nog op een boekingsregel toestaat.
4. **De voorbeelden op de site gebruiken de echte bouwstenen.** Daardoor schuift een deel van de patronen naar week 1.
5. **Leren, het blog en de juridische teksten zijn Markdown in de code**, zoals A22 zegt, en worden vooraf naar vaste HTML gebouwd.
6. **Er is geen schreefletter meer**, ook niet in het woordmerk. DESIGN 3 zegt nog dat de schreef voor het woordmerk en de site is. De schreef voor koppen is afgewezen. Of het woordmerk hem houdt, hebben jullie niet gezegd. Zeg het als dat anders moet.

**Wat nog in DESIGN moet**, voor de bouw van week 1 begint:

7. De woorden bij de nieuwe statussen in 7.2: de relatie, de vaste afspraak, de uitvraag, het antwoord op een uitvraag, Zelf nagaan, de stand per persoon en de vier standen van de tijdlijn.
8. De vorm van de vier standen van de tijdlijn, en van `PersonStepRow`.
9. De kop van de site, de telling van bezoek en de opbouwen van `Section`.
10. De schil van de linkpagina en van de pagina's voor inloggen.
11. De crew-provider in hoofdstuk 5 en het tariefblok in 4.15 zijn achterhaald.

Wij maken de punten 7 tot en met 11 als voorstel in KORDIS-DESIGN bij het BOUWPLAN. De vorm beoordelen jullie op het scherm, niet vooraf op papier.

**Wat wij niet hebben nagelopen.** Dit document is afgeleid uit de leeswijzer, `D00`, `E00`, `01-open-punten` en de paginadocumenten A01, A02, A10, A22, B05, C03, D02, D04, E04-1, E04-5, E06, E08, E09, E11, E12, E14, F05, F06, F09, H02 en H07. De andere paginadocumenten zijn gedekt via de paginalijst en de patronen, niet regel voor regel gelezen. Bij het BOUWPLAN lopen we elke pagina langs om de bestanden te bepalen. Komt daar een bouwsteen uit die hier ontbreekt, dan komt hij eerst in dit document.

*Volgend document: KORDIS-BOUWPLAN.*
