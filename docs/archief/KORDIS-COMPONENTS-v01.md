# KORDIS-COMPONENTS

**Versie:** 1.2 · **Status:** vastgelegd · **Nodig vóór:** M1

*Wijzigingen t.o.v. 0.3: §4 t/m §9 toegevoegd. §1.1 kent twee vindplaatsen voor de schil. §2.9 gaat niet meer over automatisch bewaren. §3.4 en §3.5 onderscheiden "geen certificaat" van "geen vervaldatum" en dragen `foreign_item_state`. De open punten in §9.4 worden gesloten in DATABASE 1.4.*
*Wijzigingen t.o.v. 1.0: de crew-provider verhuist naar de planningsmodule, dus twee shells in plaats van drie (§5.5) en geen `crew_request` in `StatusChip` (§3.3). `DocumentRow` draagt de status van een document of van een opdrachtbevestiging (§4.6). Buitenland wordt in M2 gebouwd (§8.1). §9.4 is gesloten.*
*Wijzigingen t.o.v. 1.1: de rechtensleutels volgen de uitgebreide matrix uit PAGES 1.1, achttien in plaats van negen (§6.5). Namen komen uit `profile_cards` (§4.3). Tokenpagina's lezen via een edge function (§5.8). De vijf eigen patronen staan als voorbeeld in DESIGN 1.2 (§4.1). Verwijzingen naar DATABASE 1.4 noemen nu de paragraaf.*

Dit document is de inventaris. Per component: waar hij woont, welke props hij accepteert, en welke regel hij bewaakt. Het is gedestilleerd uit KORDIS-PAGES §10 en KORDIS-DESIGN §4, niet andersom. Een component die hier staat maar op geen enkele pagina voorkomt, hoort hier niet.

Leidend: KORDIS-DESIGN (hoe het eruitziet), KORDIS-PAGES (waar het voorkomt), KORDIS-DATABASE §2 (welke statuswoorden bestaan).

---

## §1 · Conventies

*Wat dit is: de regels die voor elke component gelden, zodat ze niet vijftig keer herhaald hoeven te worden.*

### 1.1 De drie lagen

| Laag | Vindplaats | Weet van | Mag importeren uit |
|---|---|---|---|
| **Primitive** | `core/ui/` | tokens en props, verder niets | niets |
| **Patroon** | `core/patterns/` | het domeinvocabulaire, geen dataophaling | `core/ui`, `core/status` |
| **Module** | `modules/*/components/` | data, hooks, rechten | `core/*`, andermans `index.ts` |

Een primitive kent het woord "dossier" niet. Kan hij het wel, dan staat hij in de verkeerde map. Een patroon kent het vocabulaire maar roept nooit Supabase aan, want hij krijgt zijn data als props en is daarmee zonder database te renderen. Alleen modulecomponenten praten met hooks.

**De importrichting is eenrichtingsverkeer:** `ui` ← `patterns` ← `modules`. Nooit terug, nooit dwars. Een module die diep in een andere module grijpt is een bug, geen snelkoppeling.

Om die drie lagen heen staat de schil, met dezelfde scheiding tussen tonen en ophalen (§5.1):

| Vindplaats | Weet van | Mag importeren uit |
|---|---|---|
| `core/layout/` | routes en tokens, geen data | `core/ui`, `core/patterns`, `core/routing` |
| `app/shells/` | de actieve partij, entitlements, tellers | `core/*`, andermans `index.ts` |

Modules gebruiken `core/layout`. Alleen de router gebruikt `app/shells`.

### 1.2 Naamgeving

| Wat | Regel | Voorbeeld |
|---|---|---|
| Component | PascalCase, Engels, één per bestand, `.tsx` | `OutcomePill.tsx` |
| Props-interface | naam plus `Props`, geëxporteerd | `OutcomePillProps` |
| Hook | `use`-prefix, `.ts` | `usePermission.ts` |
| Pure helper | camelCase, `.ts` | `certificateStatus.ts` |
| Map | camelCase, barrel via `index.ts` | `core/patterns/index.ts` |
| Zichtbare tekst | nooit in het bestand | n.v.t. |

Bestandsnaam is altijd gelijk aan de componentnaam. Geen `index.tsx` met een component erin, want dat maakt zoeken op naam waardeloos.

### 1.3 Propsregels

Zes regels, waarvan de eerste twee het meeste werk doen:

1. **Geen kleur-props.** Er bestaat geen `color`, `tone` of `intent` die van buiten gezet wordt. Kleur volgt uit betekenis, en betekenis komt uit een enum. Dit is de regel die voorkomt dat er ooit een groene opslaan-knop bestaat (DESIGN §1, regel 3).
2. **Statusprops zijn de enums uit DATABASE §2, letterlijk.** `state: BookingState`, niet `status: string`. De typegeneratie van Supabase levert ze; wij herdefiniëren ze nergens.
3. **Geen labelprop waar het label uit de status volgt.** Een statuschip krijgt `state`, niet `label`. Anders staat er over een half jaar op de ene pagina "Ondertekend" en op de andere "Getekend".
4. **`className` alleen op primitives, en alleen voor plaatsing.** Marge, breedte, grid-positie. Nooit voor kleur, rand of typografie. Daarvoor bestaan varianten.
5. **Varianten zijn één prop met een unie, geen stapel booleans.** `variant="danger"`, niet `isDanger` naast `isPrimary`.
6. **Meer dan drie varianten is een signaal.** Dan splitsen we, of we hebben de component te vroeg gedeeld. Er is niets duurder dan één component met acht varianten (PAGES §10).

### 1.4 Teksten

Geen zichtbare string staat in een component (PAGES §1.3). Statuslabels lopen niet los via `t()` maar via één register, zodat de woorden uit DESIGN §7.2 op precies één plek aan de enums hangen:

```ts
// core/status/labels.ts
export const statusLabelKey = {
  dossier_outcome: {
    independent: 'status.outcome.independent', // Zelfstandig
    attention:   'status.outcome.attention',   // Aandachtspunten
    doubt:       'status.outcome.doubt',       // Twijfel
  },
  booking_state: {
    draft:     'status.booking.draft',
    sent:      'status.booking.sent',
    accepted:  'status.booking.accepted',
    declined:  'status.booking.declined',
    cancelled: 'status.booking.cancelled',
  },
  // ... dossier_state, agreement_state, document_state, foreign_item_state
} as const;
```

Een nieuwe status toevoegen raakt zo drie plekken en niet dertig: de enum, dit register, de vertaalbestanden.

### 1.5 De drie staten zijn niet optioneel

Elke component die data toont levert leeg, ladend en mislukt (DESIGN §4.8, PAGES §1.1). Om te voorkomen dat dat afwerking wordt, is er één omhulsel:

```ts
// core/ui/Async.tsx
interface AsyncProps<T> {
  query: UseQueryResult<T>;
  skeleton: ReactNode;              // verplicht, geen spinner-fallback
  empty: ReactNode;                 // verplicht wanneer T een lijst is
  isEmpty?: (data: T) => boolean;   // standaard: lege array
  children: (data: T) => ReactNode;
}
```

`skeleton` en `empty` zijn verplichte props. Dat is bewust: je kunt een pagina niet bouwen zonder erover na te denken, en de compiler herinnert je eraan in plaats van de reviewer.

De foutstaat zit erin en is niet overschrijfbaar, want die hoort overal hetzelfde te klinken (DESIGN §4.8: foutmeldingen verontschuldigen zich niet en zijn nooit vaag over wat er gebeurde).

### 1.6 Rechten in de interface

De matrix uit PAGES §9 leeft in `core/auth/permissions.ts` en wordt op precies twee manieren gebruikt:

```ts
// core/auth/Can.tsx
interface CanProps {
  do: PermissionKey;              // 'dossier.lock' | 'project.manage' | ...
  on?: { projectId?: string };    // voor project_lead: alleen eigen projecten
  children: ReactNode;
  otherwise?: ReactNode;          // standaard: niets tonen
}

// core/auth/usePermission.ts
const canLock = usePermission('dossier.lock');
```

De interface verbergt, RLS bewaakt (PAGES §9). Een knop die verborgen is maar wél werkt zodra je hem aanroept is geen beveiliging, dus elke handeling achter deze guard heeft een spiegelende policy in DATABASE §10.

### 1.7 Wanneer iets een component wordt

Drie voorwaarden, waarvan er één genoeg is:

- het patroon komt op **drie of meer pagina's** voor, of
- het draagt een **regel die niet mag afwijken** (uitkomst, attributie, bron, tarief), of
- het is een **staat** die anders vergeten wordt.

Alles wat op één pagina staat, blijft op die pagina. Dat is geen luiheid maar precies de reden dat de checklistwizard, de inhuurstappen en de dossierkop hier niet in staan (§7).

---

## §2 · Primitives

*Wat dit is: `core/ui/`. De inventaris uit DESIGN §4, zonder domeinkennis en los te testen. Alles hieronder bestaat al als gerenderd voorbeeld in het ontwerpdocument.*

### 2.1 Knoppen

```ts
interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';  // standaard: secondary
  size?: 'sm' | 'md' | 'lg';                               // standaard: md
  block?: boolean;
  loading?: boolean;         // spinner ín de knop, de enige plek waar een spinner mag
  icon?: ReactNode;
  as?: 'button' | 'link';
  href?: string;             // alleen bij as="link"
  disabled?: boolean;
  onClick?: () => void;
  children: ReactNode;
}
```

De component dwingt zelf af dat `danger` nooit gevuld rendert en dat `loading` ook `disabled` zet. Wat hij niet kan afdwingen is "één primaire knop per scherm". Dat blijft een reviewregel uit DESIGN §4.1.

Het werkwoord op de knop is hetzelfde werkwoord in de bevestiging erna. "Vastleggen" leidt tot "Vastgelegd", nooit tot "Verzonden".

### 2.2 Kaart

```ts
interface CardProps {
  title?: string;
  action?: ReactNode;        // rechtsboven, accepteert geen OutcomePill
  footer?: ReactNode;
  children: ReactNode;
}

interface DefinitionRowProps {
  label: string;
  children: ReactNode;
}
```

`DefinitionRow` is het label-waardepaar uit DESIGN §4.4: Persoon, Functie, Periode, Tarief, Werkland. Grid met twee vaste kolommen, geen flexbox (DESIGN §6.3).

**Het `action`-slot accepteert geen uitkomstpil.** Dat is geen conventie maar een typebeperking. Een projectkaart die oordeelt is precies wat principe 13 verbiedt, en dat laten we niet aan oplettendheid over.

### 2.3 Formuliervelden

```ts
interface FieldProps {
  label: string;
  hint?: string;             // onder het veld, nooit als placeholder
  error?: string;            // zegt wat er moet gebeuren, niet wat er mis is
  optional?: boolean;        // rendert het woord "optioneel", nooit een asterisk
  locked?: string;           // uitleg waarom, bv. "vastgelegd bij het ondertekenen"
  htmlFor: string;
  children: ReactNode;
}

interface TextInputProps   { id: string; value: string; onChange: (v: string) => void; }
interface TextareaProps    { id: string; value: string; onChange: (v: string) => void; rows?: number; }
interface AmountInputProps { id: string; value: number | null; onChange: (v: number | null) => void; }
interface DateInputProps   { id: string; value: string | null; onChange: (v: string | null) => void; min?: string; max?: string; }
interface SwitchProps      { id: string; checked: boolean; onChange: (v: boolean) => void; label: string; }

interface SelectProps<T> {
  id: string;
  value: T | null;
  onChange: (v: T) => void;
  options: Array<{ value: T; label: string }>;
}

interface ChoiceGroupProps<T> {
  name: string;
  value: T | null;
  onChange: (v: T) => void;
  options: Array<{ value: T; label: string; description?: string }>;
}
```

`ChoiceGroup` is de gestapelde radiokaart uit DESIGN §4.5 en §4.6: altijd één kolom, ook op desktop. Eén kolom, één taak.

Elk veld heeft een echt label via `htmlFor` (DESIGN §9.3). Een `Field` zonder `label` compileert niet.

### 2.4 Lijst

```ts
interface ListProps {
  columns: string[];               // grid-template-columns, expliciet en vast
  header?: string[];               // verdwijnt onder 640px
  children: ReactNode;
}

interface ListRowProps {
  primary: ReactNode;              // naam of titel, bovenaan bij stapeling
  secondary?: ReactNode[];         // wordt op mobiel één regel, gescheiden door ·
  trailing?: ReactNode;            // status of actie, rechts
  href?: string;                   // hele regel klikbaar
}
```

Twee harde regels uit DESIGN §6.3 en §4.7: **grid met vaste kolombreedtes, nooit flexbox**, want anders vallen kolommen per rij anders uit zodra een naam lang is. En **geen tabellen op mobiel**: dezelfde data wordt een gestapelde regel, secundaire waarden op één regel gescheiden door een punt.

Dit is de meest gebruikte component van het product: projecten, dossiers, klussen, netwerk, te ondertekenen.

### 2.5 Leeg, laden, fout, melding

```ts
interface EmptyStateProps  { icon?: ReactNode; title: string; body?: string; action?: ReactNode; }
interface ErrorStateProps  { title: string; body?: string; onRetry?: () => void; }
interface SkeletonProps    { shape: 'row' | 'card' | 'text' | 'pill'; count?: number; }
interface InlineNoticeProps { variant?: 'neutral' | 'alert'; title: string; body?: string; action?: ReactNode; }
```

Skeletten, geen spinners, voor alles wat een vorm heeft (DESIGN §4.8). Een spinner bestaat alleen in een knop, waar de vorm al vaststaat.

`InlineNotice` is de meldingsregel: hij draagt het bericht op het startpunt, in het paspoort en op het klusdetail. `alert` is de enige variant met nadruk, en gebruikt rand en tekst, geen gevuld vlak.

Skeletten krijgen `aria-busy`, nieuwe inhoud wordt aangekondigd via een live-regio (DESIGN §9.3).

### 2.6 Modal, bevestiging, tabs, dropdown

```ts
interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;                    // bevat het werkwoord: "Dossier vastleggen?"
  body: string;                     // wat er onomkeerbaar gebeurt
  confirmVerb: string;              // hetzelfde werkwoord als in de titel
  variant?: 'default' | 'danger';
  onConfirm: () => Promise<void>;
}

interface TabsProps {
  tabs: Array<{ key: string; label: string; count?: number }>;
  active: string;
  onChange: (key: string) => void;
}

interface DropdownProps { trigger: ReactNode; items: Array<{ label: string; onSelect: () => void; danger?: boolean }>; }
```

**Een modal onderbreekt alleen voor iets onomkeerbaars** (DESIGN §4.9). Alles wat je terug kunt draaien gebeurt zonder tussenscherm, met een melding achteraf. Daarom is `ConfirmDialog` een eigen component en geen modal met knoppen erin: hij is er voor dossier vastleggen, ondertekenen en verwijderen, en nergens anders.

Focus springt naar binnen, blijft binnen en keert bij sluiten terug naar de knop die hem opende. Escape sluit.

`Tabs` telt met een getal, nooit met een bol (DESIGN §5.4). Modules voegen tabs toe aan een bestaand record, nooit een eigen omgeving.

### 2.7 Bestanden

```ts
interface FileDropzoneProps {
  accept: Array<'pdf' | 'jpg' | 'png'>;
  maxSizeMb: number;                // standaard 10
  onSelect: (file: File) => void;
  reason?: string;                  // waaróm dit gevraagd wordt
  uploading?: boolean;
}
```

De `reason` is geen bijzin. "Vereist voor de rol rigger" of "verplicht voor werk in Zwitserland, uiterlijk acht dagen voor aanvang". Een uploadverzoek zonder reden is precies waarom mensen dit soort dingen laten liggen (PAGES §4).

De documentregel zelf staat in §4, want die draagt een status.

### 2.8 Avatar en identiteit

```ts
interface AvatarProps { name: string; src?: string | null; size?: 'sm' | 'md' | 'lg'; }
```

Zonder afbeelding: initialen op een neutraal vlak. Nooit een gekleurd vlak per persoon, want dat zou een tweede kleurentaal introduceren naast de statusfamilies.

Er is geen publieke bucket voor profielfoto's (DATABASE §11). `src` is daarom een kort geldige link die de module ophaalt, nooit een vast adres. Wie de kaart van een persoon niet mag zien, krijgt ook de foto niet en ziet initialen.

### 2.9 Melding achteraf

```ts
// core/ui/useToast.ts
const toast = useToast();
toast.confirm('Vastgelegd');       // stil, verdwijnt vanzelf
toast.problem('Niet opgeslagen', { onRetry });
```

De melding na een uitdrukkelijke handeling: vastgelegd, verstuurd, verwijderd. Automatisch bewaren meldt zich niet hier maar op een vaste plek in de pagina, via `AutosaveStatus` (§4.9). Twee soorten, geen succesgroen: `confirm` is neutraal, want groen bestaat op één plek in dit product en dat is de uitkomst *Zelfstandig*.

---

## §3 · Statuscomponenten

*Wat dit is: `core/patterns/status/`. De drie families uit DESIGN §7.1, gekoppeld aan de enums uit DATABASE §2. Dit is het scharnier tussen schema en interface: hier spreken ze dezelfde woorden of het gaat mis.*

### 3.1 De drie families

| Familie | Component | Vorm | Kleur | Bron |
|---|---|---|---|---|
| Uitkomst | `OutcomePill` | ronde pil met stip | groen · oranje · rood | `dossier_outcome` |
| Proces | `StatusChip` | rechthoekig chip | neutraal | vier proces-enums |
| Termijn | `DeadlineRow` | regel met een datum | neutraal, rood bij verstreken | berekend uit een datum |

**Per entiteit is hooguit één status van elke familie zichtbaar** (DESIGN §7.1). Een boekingsregel met een uitkomstpil én een proceschip én een termijnwaarschuwing is drie keer te veel, dus tonen we de meest handelingsgerichte en zetten de rest op de detailpagina. Dat is een pagina-beslissing, geen componentprop.

### 3.2 Uitkomst

```ts
interface OutcomePillProps {
  outcome: DossierOutcome;          // 'independent' | 'attention' | 'doubt'
  size?: 'md' | 'lg';               // lg alleen bovenaan een dossier
}
```

Drie regels die deze component draagt:

- **De enige plek in het product waar groen en oranje voorkomen.** Geen andere component mag deze tokens aanraken.
- **Een uitkomstpil staat nooit alleen.** Direct ernaast of eronder staat de onderbouwing, of die is één klik verderop. Een kleur zonder herleidbaarheid is een oordeel, en dat mag Kordis niet vellen. De samengestelde vorm met pil, onderbouwing, attributie en bron staat in §4 als `OutcomeSummary`.
- **De pil hoort alleen op een dossier of een boekingsregel.** Niet op een project, niet op een profiel, niet in het netwerkoverzicht (principe 10 en 13).

Er is geen `score`-prop, geen percentage en geen voortgangsvariant. De Hoge Raad heeft bepaald dat er tussen de gezichtspunten geen rangorde bestaat; een getal zou er een suggereren.

### 3.3 Proces

```ts
type ProcessState =
  | { kind: 'dossier';      state: DossierState }
  | { kind: 'booking';      state: BookingState }
  | { kind: 'agreement';    state: AgreementState }
  | { kind: 'document';     state: DocumentState };

interface StatusChipProps {
  status: ProcessState;
  emphasis?: 'default' | 'solid';   // solid alleen bij afgerond, in merkkleur
}
```

De unie is bewust: één chip voor vier enums, maar het type verhindert dat je een boekingsstatus op een document plakt. Het label komt uit `statusLabelKey` (§1.4), nooit uit een prop. `crew_request_state` bestaat in het schema maar heeft geen pagina tot de planningsmodule, en staat daarom niet in deze unie.

**Statuschips gebruiken nooit signaalkleuren**, met één uitzondering: een verstreken termijn, en die krijgt alleen rand en tekst.

### 3.4 Termijn

```ts
interface DeadlineRowBase {
  icon?: ReactNode;
  title: string;                    // "VCA Basis", "Limosa-melding", "Reageren"
  action?: ReactNode;               // Bekijken · Vernieuwen · Uploaden
}

type DeadlineRowProps = DeadlineRowBase & (
  | { kind: 'certificate' | 'insurance'; held: boolean; date: string | null }
  | { kind: 'foreign_item'; state: ForeignItemState; date: string | null }
  | { kind: 'response'; date: string }
);
```

Eén component voor vier gebruiken (DESIGN §7.1: certificaten, verzekeringen, buitenlandmeldingen, reactietermijnen). De certificaatregel uit DESIGN §4.3 is hiervan de invulling met `kind="certificate"`, geen aparte component, want vier gebruiken met dezelfde vorm rechtvaardigen geen tweeling.

De unie maakt per soort precies de gegevens verplicht die nodig zijn. `held` zegt of het certificaat er is. `date` zegt of het verloopt. Dat zijn twee verschillende vragen: een certificaat zonder vervaldatum bestaat en is in orde (DATABASE §4.1, `no_expiry`).

Wat de component bepaalt bij een certificaat of verzekering:

| Situatie | Weergave | Nadruk |
|---|---|---|
| Ruim geldig | Geldig tot 02-11-2028 | neutraal |
| Binnen 30 dagen | Verloopt over 23 dagen · 05-09-2026 | nadruk, geen kleur |
| Verstreken | Verlopen op 14-03-2026 | rood, rand en tekst |
| `held` en `date` is null | Geen vervaldatum | neutraal |
| niet `held` | Ontbreekt | neutraal, met uploadactie |

Bij een buitenlandmelding volgt de weergave uit `state`, want "Ingediend" en "Nog niet nodig" staan in geen enkele datum:

| `state` | Weergave | Nadruk |
|---|---|---|
| `not_required` | Nog niet nodig | neutraal |
| `to_submit` | Indienen voor 08-08-2026 | nadruk binnen 14 dagen, geen kleur |
| `submitted` | Ingediend | neutraal |
| `overdue` | Termijn verstreken · 08-08-2026 | rood, rand en tekst |

Staat er `to_submit` met een datum in het verleden, dan toont de regel de termijn als verstreken. De opgeslagen status mag een dag achterlopen, het scherm niet.

Een reactietermijn leest "Reageren voor 14-08 17:00", krijgt nadruk binnen twee dagen en wordt rood na het tijdstip.

**Geldig is neutraal, zonder groen vinkje.** De afwezigheid van signaal ís het signaal. En **"Ontbreekt" is geen fout**: rood is voor iets dat ooit goed was en nu niet meer.

Elke regel met een termijn toont een datum, ook de geldige. Dat is de vorm die deze familie onderscheidt van een uitkomst.

De ondernemers-intake hoort in DESIGN §7.2 bij deze familie maar is geen vijfde soort. Er is er per persoon één, en die meldt zich op het paspoort als `InlineNotice` (DESIGN §5.2).

### 3.5 Berekende statussen

Certificaat- en intakestatus zijn bewust geen enum (DATABASE §2): ze volgen uit een datum en worden berekend, niet opgeslagen, anders heb je een nachtelijke job nodig en een venster waarin de database liegt.

```ts
// core/status/certificateStatus.ts
type CertificateStatus =
  | { state: 'valid';     validUntil: string }
  | { state: 'expiring';  validUntil: string; daysLeft: number }
  | { state: 'expired';   validUntil: string }
  | { state: 'no_expiry' }
  | { state: 'missing' };

export function certificateStatus(
  certificate: { validUntil: string | null } | null,   // null: er is geen certificaat
  now?: Date,
): CertificateStatus;

// core/status/intakeStatus.ts
type IntakeStatus =
  | { state: 'filled'; filledAt: string }
  | { state: 'renew';  filledAt: string }   // ouder dan een jaar
  | { state: 'missing' };

export function intakeStatus(filledAt: string | null, now?: Date): IntakeStatus;
```

Pure functies, geen componenten. `certificateStatus` gebruikt dezelfde vier woorden als de SQL-helper `certificate_status` uit DATABASE §4.1 en dezelfde grenzen: dertig dagen is dertig dagen, aan beide kanten. `missing` bestaat alleen aan deze kant, want een record dat er niet is heeft in SQL geen status. Beide helpers krijgen een test die de grenzen vergelijkt.

### 3.6 De ketenuitzondering

```ts
interface MissingRequirementsProps {
  count: number;                    // alleen het aantal, nooit welke
}
```

Wanneer iemand via een keten wordt geleverd, ziet de eindopdrachtgever **alleen het aantal ontbrekende vereiste certificaten**, niet welke, en niet de rest van het paspoort (DATABASE §10.4, principe 10).

Deze component accepteert daarom geen lijst en geen namen. Dat is geen voorzichtigheid in de interface maar een tweede slot op iets wat de RLS-policy al bewaakt: wie hier ooit een detailprop aan toevoegt, moet eerst langs dit document.

---

## §4 · Patronen

*Wat dit is: `core/patterns/`. Componenten die het domeinvocabulaire kennen maar nooit data ophalen. Elk patroon hieronder komt op drie of meer pagina's voor, of draagt een regel die niet mag afwijken (§1.7).*

### 4.1 Waar de patronen uit PAGES §10 landen

| Patroon uit PAGES §10 | Component | Laag | Staat in |
|---|---|---|---|
| Pagina-omhulsel met titel, primaire actie en de drie staten | `PageShell` met `Async` | layout | §5.2 en §1.5 |
| Lijst met gestapelde regels op mobiel | `List`, `ListRow` | primitive | §2.4 |
| Uitkomstpil met onderbouwing | `OutcomeSummary` | patroon | 4.2 |
| Certificaatregel met datum | `DeadlineRow` met `kind="certificate"` | patroon | §3.4 en 4.5 |
| Documentregel met ondertekenstatus | `DocumentRow` | patroon | 4.6 |
| Attributieregel | `Attribution` | patroon | 4.3 |
| Bronvermelding | `SourceNote` | patroon | 4.4 |
| Meldingsregel | `InlineNotice` | primitive | §2.5 |
| Uploadveld met reden | `UploadField` | patroon | 4.7 |
| Termijnregel met aftellende datum | `DeadlineRow` | patroon | §3.4 en 4.5 |

Tien patronen, negen componenten: de certificaatregel en de termijnregel zijn dezelfde. Drie daarvan staan al in §2 en §3, één staat in §5, en vijf zijn nieuw in deze sectie.

Daarnaast vijf patronen die wij hier hebben toegevoegd: `FilterBar` (4.8), `AutosaveStatus` (4.9), `CommitDialog` (4.10), `RateBlock` (4.11) en `HelpLink` (4.12). Ze staan sinds DESIGN 1.2 als gerenderd voorbeeld in DESIGN §4.12 tot en met §4.16.

De mapindeling:

```
core/patterns/
  status/       OutcomePill, StatusChip, DeadlineRow, MissingRequirements   (§3)
  evidence/     OutcomeSummary, Attribution, SourceNote
  documents/    DocumentRow, UploadField
  commit/       AutosaveStatus, CommitDialog, CommitRecords, commitActions.ts
  rate/         RateBlock
  FilterBar.tsx
  FilteredEmpty.tsx
  HelpLink.tsx
  index.ts
```

### 4.2 Uitkomst met onderbouwing

```ts
interface Person {
  name: string;
  avatarUrl?: string | null;
}

interface ViewpointDirection {
  key: string;                       // viewpoint_key
  name: string;                      // viewpoint_name, door de module al in de juiste taal
  direction: 'independent' | 'employment' | 'neutral';
}

type Assessment =
  | { state: 'draft' }                              // uitkomst berekend, nog niet vastgelegd
  | { state: 'locked'; by: Person; at: string };

interface OutcomeSummaryProps {
  outcome: DossierOutcome;           // niet nullable: zonder uitkomst geen samenvatting
  viewpoints: ViewpointDirection[];  // uit dossiers.outcome_summary
  roleName: string;                  // functieprofiel
  source: SourceRef;                 // de checklistversie, zie 4.4
  assessment: Assessment;
  detailHref?: string;               // ontbreekt alleen op de pagina die zelf de onderbouwing is
  size?: 'md' | 'lg';                // lg alleen bovenaan een dossier
}
```

De samengestelde vorm uit DESIGN §4.2. Van boven naar beneden: `OutcomePill`, één zin, de gezichtspunten die de andere kant op wijzen bij naam, de link naar de volledige onderbouwing, `SourceNote`, `Attribution`.

Wat deze component bewaakt:

- **De pil staat nooit alleen.** `viewpoints`, `source` en `assessment` zijn verplichte props. Wie een uitkomst met onderbouwing wil tonen, kan dat niet zonder herkomst en beoordelaar doen (MASTERPLAN §4.4.1, regel 1 en 2).
- **Namen, geen getallen.** De zin telt alleen de gezichtspunten die richting dienstbetrekking wijzen, in woorden: "Twee gezichtspunten wijzen richting dienstbetrekking". Er is geen `score`, geen `total` en geen voortgangsvariant. "7 van de 9" kan deze component niet zeggen.
- **De zin komt uit het register, niet uit een prop.** Bij `independent`: "Alle gezichtspunten wijzen naar zelfstandigheid". De verboden woorden uit DESIGN §8.1 kunnen er dus niet per pagina insluipen.
- **Een concept heeft geen beoordelaar.** Bij `assessment.state = 'draft'` staat er "Nog niet vastgelegd" op de plek van de attributie. Er verschijnt nooit een attributie zonder mens.
- **Geen tussenstand.** `outcome` is niet nullable. Tijdens het invullen van de checklist bestaat deze component niet (PAGES §5).

Waar hij staat: dossierdetail (`lg`), klusdetail en de klus-tokenpagina. Niet op een project, een profiel of in het netwerk, om dezelfde reden als in §3.2. Het dossieroverzicht gebruikt de kale `OutcomePill` in een lijstregel, met de onderbouwing één klik verderop.

Na vastleggen levert de module de namen uit `dossiers.snapshot`, en die zijn Nederlands (DATABASE §1.3). Het patroon toont wat het krijgt en vertaalt zelf niets.

### 4.3 Attributie

```ts
type AttributionVerb =
  | 'assessed' | 'locked' | 'signed' | 'answered'
  | 'decided'  | 'uploaded' | 'withdrawn';

interface AttributionProps {
  verb: AttributionVerb;
  by: Person;                        // altijd een mens
  at: string;                        // ISO-tijdstip
  ip?: string;                       // alleen bij 'signed'
}
```

Eén regel: avatar, werkwoord, naam, datum en tijd. "Beoordeeld door Pascal Vermeer · 11-08-2026 14:22".

- **`by` is een persoon en niets anders.** Er bestaat geen systeemvariant en geen terugval op "Kordis" of "Systeem". Kordis staat nooit als beoordelaar in een dossier (principe 4). Is de persoon onbekend, dan is dat een fout in de data en geen weergavekeuze.
- **De persoon komt uit de view `profile_cards`** (DATABASE §10.8), nooit uit de tabel `profiles`. Die view geeft een naam en een foto, en contactgegevens alleen aan wie ze mag zien. Geen enkele component vraagt om een geboortedatum of nationaliteit.
- **Het werkwoord komt uit het register** (`attribution.assessed`, `attribution.signed`), zodat "Ondertekend door" overal hetzelfde klinkt.
- **Datum en tijd staan er altijd allebei**, in de tijdzone van de gebruiker, met tabular nums. De opslag is UTC (DATABASE §1.2).

Staat overal waar iets is vastgelegd: uitkomst, antwoord, handtekening, besluit, upload.

### 4.4 Bronvermelding

```ts
interface SourceRef {
  note: string;                      // source_note
  version: string;                   // version
  lastCheckedAt: string;             // last_checked_at
  url: string | null;                // source_url
}

interface SourceNoteProps {
  source: SourceRef;
  context?: string;                  // bv. "functieprofiel Lichttechnicus"
}
```

De vier kolommen uit DATABASE §1.6, één op één. Weergave: "Afwegingskader Beoordeling arbeidsrelaties · versie 2026.1 · gecontroleerd op 01-08-2026 · bron".

**Bron, versie en controledatum zijn verplicht, geen uitzonderingen** (DESIGN §4.11). Alleen de link mag ontbreken, en dan blijft de rest staan. Een `SourceNote` zonder controledatum compileert niet. Dat is bewust: de controledatum is de abonnementswaarde, en die laten wij niet aan oplettendheid over.

Staat bij: elke checklistvraag, elke landenregel, de uitkomst, het tariefblok en de artikelen onder /leren.

### 4.5 Termijnregel

De component is `DeadlineRow` uit §3.4. Hier staat alleen hoe de vier invullingen hun gegevens krijgen. De module haalt op en geeft door, de regel zelf weet niet waar een datum vandaan komt.

| `kind` | Titel uit | Datum uit | Verder nodig | Acties |
|---|---|---|---|---|
| `certificate` | `certificate_types.name` | `profile_certificates.valid_until` | `held`: is er een record | Bekijken · Vernieuwen · Uploaden |
| `insurance` | `org_insurances.kind` | `org_insurances.valid_until` | `held`: is er een record | Bekijken · Vernieuwen · Uploaden |
| `foreign_item` | `country_rules.name` | `booking_country_items.due_on` | `state` uit hetzelfde record | Indienen · Bekijken |
| `response` | vast label uit het register | `bookings.response_deadline` | niets | Bekijken |

De vensters voor nadruk hangen aan `kind` en zijn geen prop: dertig dagen voor certificaten en verzekeringen (DATABASE §4.1), veertien dagen voor buitenlandmeldingen, twee dagen voor reactietermijnen.

Twee regels die bij het gebruik horen:

- **Zonder termijn is het geen termijnregel.** Wat alleen een plek in een proces heeft, krijgt een `StatusChip`.
- **Sortering is aan de pagina, maar volgt één regel:** verstreken eerst, dan wat het eerst afloopt. Een lijst termijnen is een actielijst.

### 4.6 Documentregel

```ts
interface DocumentRowProps {
  title: string;
  kind: 'agreement' | 'safety' | 'nda' | 'other';   // documents.kind
  status: Extract<ProcessState, { kind: 'document' } | { kind: 'agreement' }>;
  fileType: 'pdf' | 'jpg' | 'png';
  sizeBytes: number;
  addedAt: string;
  signedAt?: string | null;
  visibility?: 'own' | 'booking_parties' | 'hiring_orgs';
  href?: string;                                    // openen of downloaden
  action?: ReactNode;                               // bv. Ondertekenen
}
```

De regel uit DESIGN §4.10: bestandsicoon, titel, één metaregel, en rechts de status.

- **Een document draagt precies één status, en die wordt getoond met `StatusChip`.** Een opdrachtbevestiging draagt `agreement_state`, elk ander document `document_state` (DATABASE §7.1). De module geeft door welke van de twee, het type laat geen derde toe. De documentregel heeft geen eigen statusweergave en geen eigen woorden. `signed` krijgt `emphasis="solid"`, de rest is neutraal.
- **De metaregel volgt de status.** "Toegevoegd 09-08-2026 · 2,1 MB" of "Ondertekend 11-08-2026 · 148 kB". Nooit allebei.
- **Wie het kan zien staat erbij wanneer het document van een persoon is.** `visibility` rendert één vaste zin uit het register, bijvoorbeeld "zichtbaar voor opdrachtgevers waar je een klus voor hebt" (PAGES §6). Geen vrije tekst, want dit is een belofte over wat RLS doet.
- **De bestandsnaam van de gebruiker komt nergens voor.** De titel is `documents.title`. Bestanden dragen in de opslag nooit hun originele naam (DATABASE §11).

Staat op: projectdetail, dossierdetail, te ondertekenen, paspoort.

### 4.7 Uploadveld met reden

```ts
type UploadReason =
  | { kind: 'role';     roleName: string }                          // vereist voor de rol rigger
  | { kind: 'country';  countryName: string; daysBefore?: number }  // verplicht voor werk in Zwitserland
  | { kind: 'passport' };                                           // eigen paspoort, geen eis van een klus

interface UploadFieldProps {
  label: string;                     // wat er gevraagd wordt: "VCA Basis"
  reason: UploadReason;              // verplicht
  visibility?: 'own' | 'booking_parties' | 'hiring_orgs';
  accept?: Array<'pdf' | 'jpg' | 'png'>;
  maxSizeMb?: number;                // standaard 10
  uploading?: boolean;
  error?: string;
  onSelect: (file: File) => void;
}
```

Een `Field` met een `FileDropzone` erin (§2.3 en §2.7). Wat het patroon toevoegt is één ding: **de reden is hier verplicht.** In de primitive is `reason` optioneel, omdat een primitive het woord rol niet kent. In het patroon compileert een uploadverzoek zonder reden niet.

De reden is een unie en geen string. Zo staat er op het paspoort, de klus-tokenpagina en bij buitenland altijd dezelfde zin voor dezelfde situatie: "Vereist voor de rol rigger" en "Verplicht voor werk in Zwitserland, uiterlijk acht dagen voor aanvang". Een uploadverzoek zonder reden is precies waarom mensen dit soort dingen laten liggen (PAGES §4).

Het patroon uploadt zelf niets. Het geeft het bestand door en toont `uploading` en `error`. De module doet de opslag en volgt daarbij de volgorde uit DATABASE §11: eerst verwijderen, dan opnieuw aanmaken.

Staat op: paspoort, klus-token, buitenland.

### 4.8 Zoek- en filterbalk

```ts
type FilterDef =
  | { key: string; kind: 'select'; label: string; options: Array<{ value: string; label: string }> }
  | { key: string; kind: 'period'; label: string };

interface FilterBarProps {
  searchLabel: string;               // echt label, ook als het visueel verborgen is
  search: string;
  onSearch: (value: string) => void;
  filters?: FilterDef[];
  values: Record<string, string | null>;
  onChange: (key: string, value: string | null) => void;
  onReset: () => void;
}
```

Eén balk boven een `List`: links het zoekveld, rechts de filters. Onder 640px krijgt het zoekveld de volle breedte en zitten de filters achter één knop met een teller van het aantal actieve filters. Een getal, geen bol.

| Pagina | Zoekt op | Filters | Herkomst |
|---|---|---|---|
| Projecten | naam, referentie, eindklant | periode | PAGES §5 |
| Dossiers | persoon, project | uitkomst, status | PAGES §5 |
| Klussen | opdrachtgever, project | periode, status | dit document |
| Netwerk | naam, bedrijfsnaam | vakgebied | dit document |

- **De balk bewaart niets.** Hij is volledig gestuurd. De staat leeft in de URL, zodat terug-navigeren en een gedeelde link dezelfde lijst geven. De hook daarvoor staat in `core/routing/useListParams.ts` en wordt door de module aangeroepen, niet door het patroon.
- **Filteren op uitkomst bestaat alleen op het dossieroverzicht.** Dat is geen prop maar een reviewregel: een uitkomstfilter in het netwerk of op projecten is een label op een persoon of een project, en dat verbieden principe 10 en 13.
- **Een filter dat niets oplevert is een andere lege staat dan een lege lijst.** "Nog geen projecten" legt uit hoe je begint. "Geen projecten in deze periode" biedt één actie: filters wissen. Beide zijn verplicht op elke pagina met een `FilterBar` (§6.2).
- **Zoeken wacht op de gebruiker.** Het veld vuurt na een korte pauze en niet per toetsaanslag, en de lijst toont tijdens het zoeken zijn skelet in plaats van te verspringen.

### 4.9 Stille bevestiging bij automatisch bewaren

```ts
interface AutosaveStatusProps {
  state: 'idle' | 'saving' | 'saved' | 'failed';
  onRetry?: () => void;              // verplicht in de praktijk bij 'failed'
}
```

Eén regel tekst op een vaste plek, naast de primaire knop of in de mobiele actiebalk (DESIGN §4.6).

| `state` | Weergave | Nadruk |
|---|---|---|
| `idle` | niets | geen |
| `saving` | Bezig met bewaren | geen |
| `saved` | Automatisch bewaard | geen |
| `failed` | Niet bewaard · Opnieuw proberen | rood, rand en tekst |

- **Stil betekent: geen toast, geen vinkje, geen groen.** Dertien vragen met dertien meldingen is geen bevestiging maar ruis. De tekst staat er, op steeds dezelfde plek, en vraagt geen aandacht.
- **Mislukt is nooit stil.** Het is de enige staat met nadruk, hij verdwijnt niet vanzelf en hij biedt de handeling aan. Zolang de staat `failed` is, blokkeert de pagina de primaire actie: een volgende vraag openen terwijl het vorige antwoord niet bewaard is, maakt een dossier met een gat.
- **Wijzigingen worden aangekondigd** via een live-regio met `polite`, zodat een schermlezer het hoort zonder onderbroken te worden (DESIGN §9.3).

Het werkwoord is bewaren en blijft bewaren. Vastleggen is gereserveerd voor wat onomkeerbaar is (4.10).

### 4.10 Bevestiging bij onomkeerbare handelingen

```ts
// core/patterns/commit/commitActions.ts
export const commitActions = {
  'dossier.lock':     { verb: 'lock',     records: ['name', 'timestamp', 'hash'],                variant: 'default', reason: false },
  'intake.submit':    { verb: 'lock',     records: ['name', 'timestamp'],                        variant: 'default', reason: false },
  'document.sign':    { verb: 'sign',     records: ['name', 'email', 'timestamp', 'ip', 'hash'], variant: 'default', reason: false },
  'dossier.withdraw': { verb: 'withdraw', records: ['name', 'timestamp'],                        variant: 'danger',  reason: true  },
  'agreement.withdraw': { verb: 'withdraw', records: ['name', 'timestamp'],                      variant: 'danger',  reason: false },
  'booking.cancel':   { verb: 'cancel',   records: ['name', 'timestamp'],                        variant: 'danger',  reason: false },
  'draft.delete':     { verb: 'delete',   records: [],                                           variant: 'danger',  reason: false },
} as const;

type CommitAction = keyof typeof commitActions;

interface CommitDialogProps {
  action: CommitAction;
  open: boolean;
  onClose: () => void;
  subject?: string;                  // "Dossier Mark de Wit"
  actor: Person;                     // wiens naam eraan komt te hangen
  onConfirm: (reason?: string) => Promise<void>;
}

interface CommitRecordsProps {
  action: CommitAction;              // dezelfde opsomming, los te plaatsen
}
```

De primitive `ConfirmDialog` (§2.6) accepteert vrije tekst. Dit patroon niet: titel, uitleg en werkwoord komen uit het register hierboven, op basis van `action`.

- **Wat niet in het register staat, krijgt geen bevestiging.** Een modal onderbreekt alleen voor iets onomkeerbaars (DESIGN §4.9). Wie een nieuwe bevestiging wil, voegt eerst hier een regel toe, en dat is een documentwijziging.
- **Eén werkwoord door de hele flow.** De knop op de pagina, de titel, de bevestigknop en de melding achteraf lezen alle vier uit `commit.verb.<verb>`: Vastleggen, "Dossier vastleggen?", Vastleggen, Vastgelegd. De dialoog roept na succes zelf `toast.confirm` aan, zodat de pagina dat woord niet kan kiezen.
- **Er staat wat er wordt vastgelegd, voordat het gebeurt.** `records` rendert een korte opsomming met de naam van `actor` erin: "Jouw naam, Pascal Vermeer, en het tijdstip van nu". Een handtekening waarvan de ondertekenaar niet wist wat eraan hangt, is een zwakke handtekening (PAGES §4). De tokenpagina voor ondertekenen toont dezelfde opsomming los in de pagina via `CommitRecords`.
- **`danger` is nooit gevuld.** Intrekken, annuleren en verwijderen krijgen rand en tekst (§2.1).
- **Een reden is verplicht waar de database hem verwacht.** Bij `reason: true` bevat de dialoog een tekstveld en blijft de bevestigknop uit tot het gevuld is (`dossiers.withdrawn_reason`).
- **Mislukt het, dan blijft de dialoog open** met de melding erin. Er is geen tussenstaat waarin de gebruiker denkt dat iets is vastgelegd.
- **Elke regel heeft een functie die het recht zelf controleert** (DATABASE §12): `dossier.lock` roept `lock-dossier` aan, `dossier.withdraw` `withdraw-dossier`, `agreement.withdraw` `withdraw-agreement`, `booking.cancel` `cancel-booking` en `document.sign` `submit-signature`. De client kan deze statussen niet zelf schrijven.

De dialoog controleert geen rechten. De knop die hem opent staat achter `Can` (§1.6), en de handeling zelf achter de policy.

### 4.11 Tariefblok

```ts
interface RateBlockProps {
  rate: { cents: number | null; stage: 'offered' | 'confirmed' };
  unit: 'hour' | 'day' | 'fixed';                      // bookings.rate_unit
  startRate: { cents: number; source: string } | null; // role_profiles.start_rate_cents en start_rate_source
  presumption: { thresholdCents: number; source: SourceRef };
  referral?: {
    orgName: string;
    feeCents: number;
    unit: 'hour' | 'day' | 'fixed' | 'percent';
    payer: 'hiring_org' | 'worker';
  };
  editor?: ReactNode;                                  // alleen in de inhuurstappen
}
```

Drie regels onder elkaar als `DefinitionRow`: het tarief, het starttarief van de sector, en waar van toepassing de bemiddelingsvergoeding. Daaronder, alleen wanneer het tarief onder de grens ligt, de melding over het rechtsvermoeden met zijn `SourceNote`.

- **Er is geen `viewer`, `side` of `audience` prop.** De component kan niet weten wie er kijkt en kan dus niet verschillen tussen opdrachtgever en zzp'er. Dat is de regel uit PAGES §6 als typebeperking: het platform beschermt ook de zwakke partij door beide kanten hetzelfde te tonen.
- **De melding beschrijft en adviseert niet.** "Dit tarief ligt onder € 38,00 per uur, de grens van het rechtsvermoeden van werknemerschap." Geen "te laag", geen "verhoog het tarief". De vorm is `InlineNotice` in de neutrale variant: geen oranje, want oranje is van de uitkomst, en geen `alert`, want er is niets verlopen.
- **De melding bestaat alleen bij een uurtarief.** De grens is een bedrag per uur. Bij een dagprijs of een vaste prijs valt er niets te vergelijken, en dan rekent de component niets om en meldt hij niets.
- **Het starttarief is een referentie, geen voorstel.** Het staat ernaast met zijn bron. Het wordt nooit vooringevuld en er is geen knop om het over te nemen. Kordis zet geen tarieven (principe 6).
- **Bestaat er geen starttarief, dan ontbreekt die regel.** Geen "onbekend" en geen streepje.
- **De bemiddelingsvergoeding is niet te verbergen.** Is `referral` aanwezig, dan staat hij er, met wie hem ontvangt en wie hem betaalt. Er bestaat geen prop om hem weg te laten (DATABASE §5.4, principe 5).
- **De grens komt van buiten.** `presumption` is een prop met een bron en geen constante in het bestand, want het bedrag wordt geïndexeerd. De module leest hem uit `legal_thresholds`, en wel de rij die gold op de startdatum van de boeking (DATABASE §5.7).

In de inhuurstappen vervangt `editor` het bedrag door het invoerveld. Het starttarief en de melding reageren dan direct op wat er wordt getypt. Overal elders is het blok alleen-lezen.

Staat op: persoon inhuren, klusdetail, klus-token, dossierdetail. Wie volgens de matrix geen tarieven mag zien, ziet het hele blok niet en krijgt de boeking ook niet uit de database (DATABASE §10.1). Een gemaskeerd bedrag bestaat niet.

### 4.12 Helpverwijzing

```ts
// core/routing/learnArticles.ts
export const learnArticles = {
  'wat-is-een-dossier':            { published: false },
  'de-negen-gezichtspunten':       { published: false },
  'werken-in-het-buitenland':      { published: false },
  'ketens-en-onderaanneming':      { published: false },
  'aan-de-slag-als-opdrachtgever': { published: false },
  'aan-de-slag-als-zzper':         { published: false },
} as const;

type LearnSlug = keyof typeof learnArticles;

interface HelpLinkProps {
  article: LearnSlug;
}
```

Een vraagteken met een tekstalternatief, dat naar `/leren/:slug` leidt via de routesleutel en nooit via een letterlijk pad (PAGES §1.2).

- **Alleen naar /leren.** Er is geen `href` en geen `label`. Het tekstalternatief is "Uitleg: " plus de titel van het artikel, uit het register.
- **Een artikel dat nog niet bestaat, levert geen vraagteken op.** Bij `published: false` rendert de component niets. De pagina's uit M1 en M2 kunnen hun helpverwijzingen dus nu al plaatsen, en ze lichten op wanneer /leren in M4 live gaat. Geen dode links in de tussentijd.
- **Hij opent in een nieuw tabblad, en zegt dat.** Wie halverwege een checklist uitleg zoekt, mag zijn plek niet kwijtraken.
- **Hij vervangt geen hulptekst.** Wat iemand nodig heeft om het veld in te vullen staat onder het veld (§2.3). De helpverwijzing is voor wie meer wil weten, en voor bron, versie en controledatum in uitgebreide vorm.

De slugs hierboven volgen de startset uit PAGES §3. De definitieve namen liggen vast zodra de artikelen er zijn.

---

## §5 · Layout en shell

*Wat dit is: alles wat om een pagina heen staat. De botten uit DESIGN §6 en de shells uit DESIGN §5, als componenten. Wie dit kent, hoeft nooit meer te bedenken waar de primaire knop staat.*

### 5.1 Waar dit woont

| Vindplaats | Wat | Weet van | Mag importeren uit |
|---|---|---|---|
| `core/layout/` | `PageShell`, `StickyActionBar`, `PageTabs`, `Rail`, `RailItem`, `PartySwitcher` | routes en tokens, geen data | `core/ui`, `core/patterns`, `core/routing` |
| `app/shells/` | `CompanyShell`, `FreelancerShell`, `PublicShell`, `navigation.ts` | de actieve partij, entitlements, tellers | `core/*`, andermans `index.ts` |

Dezelfde scheiding als tussen patroon en module. Alles in `core/layout/` krijgt zijn gegevens als props en is zonder database te renderen. De shells lezen de hooks en vullen de rail. Alleen de router importeert uit `app/shells/`.

### 5.2 PageShell

```ts
interface PageAction {
  label: string;                     // werkwoord plus object
  onClick?: () => void;
  href?: string;
  loading?: boolean;
  disabled?: boolean;
}

interface PageShellProps {
  title: string | null;              // null: titel hangt aan data die nog laadt
  primaryAction: PageAction | null;  // verplicht, null is de expliciete vaststelling
  secondaryAction?: PageAction;
  actionPlacement?: 'header' | 'form';   // standaard: header
  back?: { label: string; href: string };
  subtitle?: string;                 // één zin
  tabs?: ReactNode;                  // PageTabs
  width?: 'content' | 'form' | 'wide';   // standaard: content
  help?: LearnSlug;
  status?: ReactNode;                // AutosaveStatus
  children: ReactNode;
}
```

De anatomie uit DESIGN §6.1, zone voor zone:

| Zone | Prop | Verplicht |
|---|---|---|
| Terug | `back` | nee, alleen op detailpagina's |
| Titel en primaire actie | `title`, `primaryAction` | ja |
| Ondertitel | `subtitle` | nee |
| Tabs | `tabs` | nee |
| Inhoud, één kolom | `children` | ja |
| Afsluitende acties | `actionPlacement="form"` | alleen bij formulieren |

- **`primaryAction` is verplicht en mag `null` zijn.** Een pagina heeft één primaire actie, of de expliciete vaststelling dat er geen is (PAGES §1.1). `null` is die vaststelling. Weglaten kan niet, en dat is dezelfde keuze als bij `skeleton` en `empty` in `Async`: de compiler stelt de vraag in plaats van de reviewer.
- **De actie is data, geen knop.** `PageShell` krijgt een `PageAction` en bepaalt zelf waar hij komt: rechtsboven op desktop, in de vastgeplakte balk op mobiel, of links onder het formulier bij `actionPlacement="form"`. Nooit op twee plekken tegelijk (DESIGN §6.1). Er is geen `variant`: deze knop is altijd de primaire, en daarmee de enige gevulde op het scherm.
- **`PageShell` bezit de `h1`.** Eén per pagina, en geen enkele andere component rendert er een (DESIGN §9.3). De titel gaat ook naar de browsertab, en bij het wisselen van route gaat de focus naar de kop.
- **Het frame staat stil terwijl de inhoud laadt.** Bij `title={null}` staat er een skelet op de plek van de titel. De drie staten van de inhoud komen van `Async` binnen `children` (§1.5). Zo verspringt er niets wanneer de data binnenkomt.
- **De breedte is een keuze uit drie**, uit DESIGN §6.2: `content` is 896px, `form` is 576px, `wide` is 1152px en alleen voor lijsten waar de data het echt vraagt. Paginapadding schaalt 16, 24, 32.

De rechtencheck zit niet in `PageShell` maar in de guard op de route (PAGES §1.4, uitgewerkt in §6.5).

### 5.3 Vastgeplakte mobiele actiebalk

```ts
interface StickyActionBarProps {
  primary: PageAction;
  secondary?: PageAction;            // hooguit één, bv. Vorige
  status?: ReactNode;                // AutosaveStatus
}
```

Onder 640px verhuist de primaire actie naar een balk onderaan het scherm: duimbereik, en hij blijft zichtbaar tijdens het scrollen door een lange checklist (DESIGN §6.1).

- **Pagina's plaatsen deze balk nooit zelf.** `PageShell` rendert hem uit `primaryAction`. Daardoor kan een pagina niet per ongeluk de knop bovenaan en onderaan tonen.
- **Eén gevulde knop, volle breedte.** Een tweede actie is `ghost` en staat links. Meer dan twee past niet en hoort er ook niet.
- **Bij `primaryAction={null}` is er geen balk.** Geen lege strook.
- **De inhoud krijgt ruimte onderaan ter hoogte van de balk**, plus de veilige zone van het toestel. Het laatste veld van een formulier mag nooit achter de knop verdwijnen.
- **De balk wijkt voor het schermtoetsenbord.** Zolang een tekstveld focus heeft, staat hij niet over het veld heen.
- **Meldingen van `useToast` verschijnen boven de balk**, niet eroverheen.

De balk beslaat de inhoudskolom en laat de ingeklapte rail van 52px vrij.

### 5.4 Tabs op paginaniveau

```ts
interface PageTabsProps {
  tabs: Array<{ key: string; label: string; count?: number }>;
  param?: string;                    // standaard: 'tab'
}
```

De primitive `Tabs` (§2.6) met de staat in de URL. Een tab is daarmee een adres: te delen, te verversen, en terug-navigeren doet wat je verwacht.

- **Modules voegen tabs toe aan een bestaand record, nooit een eigen omgeving** (principe 13). Projectdetail heeft Mensen, Documenten, Buitenland en Historie. De planningsmodule voegt daar later een tab aan toe door een regel in deze lijst, zonder dat de pagina verandert.
- **Een onbekende of ontbrekende sleutel valt terug op de eerste tab.** Geen foutpagina voor een verouderde link.
- **Tellers zijn een getal, nooit een bol** (DESIGN §5.4).
- **Elke tab levert zijn eigen drie staten.** De lege staat van Mensen is een andere dan die van Documenten (PAGES §5). Het paneel van elke tab heeft dus zijn eigen `Async`.
- **Op mobiel schuiven tabs horizontaal.** Ze breken niet af naar een tweede regel en worden geen keuzelijst.
- **Een tab van een module zonder entitlement wordt niet getoond.** De passieve upsell woont in de rail en onder Instellingen, en nergens anders (PAGES §8).

### 5.5 De shells

De partij bepaalt de navigatie, niet de rol (DESIGN §5). De rol binnen een organisatie bepaalt alleen wat er binnen de shell zichtbaar is.

DESIGN §5 kent drie shells. De kern bouwt er twee: bedrijf en zzp'er. De derde, de crew-provider, komt met de planningsmodule (MASTERPLAN §5, principe 9) en staat tot dan niet in de code.

```ts
// app/shells/navigation.ts
type PartyKind = 'company' | 'freelancer';

interface NavItem {
  route: RouteKey;                   // sleutel uit core/routing/routes.ts, nooit een pad
  labelKey: string;
  icon: IconName;
  group: 'work' | 'modules' | 'footer';
  module?: ModuleKey;                // gezet: vergrendeld zonder entitlement
  counter?: CounterKey;              // 'dossiers.open' | 'signatures.pending'
  permission?: PermissionKey;        // de rol bepaalt wat binnen de shell zichtbaar is
}

export const navigation: Record<PartyKind, NavItem[]>;
```

Eén bestand met twee lijsten. De shellcomponenten zijn dun: ze lezen de actieve partij, de entitlements en de tellers, en geven het resultaat aan `Rail`.

| Shell | Startpunt | Werk | Onderaan |
|---|---|---|---|
| `CompanyShell` | /start | Start · Projecten · Dossiers (teller) · Netwerk · Agenda · Te ondertekenen (teller) | Instellingen |
| `FreelancerShell` | /paspoort | Werk-paspoort · Klussen · Beschikbaarheid · Agenda · Te ondertekenen (teller) | Instellingen |

De bedrijfsshell heeft daarnaast de groep Modules, gevuld uit de tabel `modules` en niet uit een vaste lijst. Deze indeling volgt PAGES §2. Berichten staat er niet in, want daar bestaat geen pagina voor.

- **Agenda en Te ondertekenen staan in elke shell**, op dezelfde plek en met hetzelfde gedrag. Dat zijn de gedeelde ankers: wie van partij wisselt, herkent deze twee altijd (DESIGN §5.4).
- **Een item verschijnt wanneer zijn pagina bestaat.** Netwerk en Beschikbaarheid komen in M3 in de rail en staan er daarvoor niet. Gedimd betekent in dit product: een module die je nog niet hebt. Die betekenis lenen wij niet uit aan iets wat nog niet gebouwd is.
- **De zzp-shell bevat het woord organisatie niet.** Onder Instellingen heet het Mijn onderneming (PAGES §8).
- **Een derde shell is een derde lijst.** `PartyKind` krijgt er een waarde bij, `navigation` een lijst, en er komt één dun shellcomponent. Aan `Rail`, `PartySwitcher` en `PageShell` verandert dan niets.

### 5.6 De rail

```ts
interface RailItemProps {
  label: string;
  icon: ReactNode;
  href: string;
  active?: boolean;
  locked?: boolean;                  // module zonder entitlement
  count?: number;                    // 0 of undefined: niets tonen
  overdue?: boolean;                 // er is een termijn verstreken
}

interface RailProps {
  switcher: ReactNode;               // PartySwitcher, altijd bovenaan
  groups: Array<{ key: string; label?: string; items: RailItemProps[] }>;
  footer: RailItemProps[];
  collapsed: boolean;
  onToggle: () => void;
}
```

- **240px uitgeklapt, 52px ingeklapt.** Ingeklapt toont hij alleen iconen, met het label als tooltip en als toegankelijke naam. Onder 640px is hij altijd ingeklapt en is er geen knop om hem uit te klappen (DESIGN §5.4).
- **Tellers zijn feitelijk, niet alarmerend.** Een getal, geen rode bol. Alleen bij `overdue` krijgt het getal rood, en dan als rand en tekst. Nul toont niets.
- **Vergrendelde modules blijven staan.** Zichtbaar, gedimd, met een slotje. Klikken leidt naar Instellingen, Modules. Geen pop-up, geen banner (DESIGN §5.1). De toegankelijke naam zegt het erbij: "Planning, niet actief".
- **De rail kent geen uitkomstkleuren.** Geen groen, geen oranje, ook niet in een teller.
- **De rail haalt niets op.** Tellers komen als getal binnen. Tot M3 verversen ze bij vensterfocus, daarna via de broadcast uit DATABASE §12.3. Voor de rail maakt dat geen verschil.
- **Het actieve item wordt bepaald door de route**, niet door een klik, zodat een directe link de juiste plek markeert.

De voorkeur voor in- of uitgeklapt wordt per apparaat onthouden. Het is een weergavekeuze en geen instelling van het account.

### 5.7 De partijwisselaar

```ts
interface ActiveParty {
  kind: PartyKind;
  orgId: string;
  name: string;                      // bedrijfsnaam, of de eigen naam bij een zzp'er
  role: OrgRole;
}

interface PartySwitcherProps {
  parties: ActiveParty[];
  active: ActiveParty;
  onSwitch: (party: ActiveParty) => void;
  collapsed: boolean;
}
```

De knop bovenaan de rail: avatar, naam, en eronder het soort partij (Opdrachtgever of Zzp'er).

- **Bovenaan de rail, nooit in een avatarmenu.** Wie twee partijen heeft, wisselt vaak (DESIGN §5.4).
- **Met één partij is het geen knop.** Dezelfde plek, dezelfde vorm, zonder pijl en zonder menu. De plek verschuift dus niet wanneer iemand er later een partij bij krijgt.
- **Wisselen verandert de shell, de navigatie en de zichtbare data** (PAGES §1.5). De volgorde ligt vast: de actieve partij wordt gezet, alle opgehaalde data wordt weggegooid, en de gebruiker komt op het startpunt van de nieuwe shell. Er blijft nooit een lijst van de vorige partij in beeld staan.
- **De keuze wordt per sessie bewaard.** Een nieuwe sessie begint bij de laatst gebruikte partij.
- **De wisselaar is geen beveiliging.** RLS bewaakt de grens. De interface volgt alleen.
- **Het soort partij komt uit het register**, niet uit een prop, en bij een zzp'er staat er zijn eigen naam en nooit het woord organisatie.

De lijst `parties` wordt afgeleid uit `org_members` en de vlaggen op `organizations`:

| Situatie | Regel in de wisselaar |
|---|---|
| Eenmanszaak (`kind = 'sole_trader'`) | `freelancer` |
| Organisatie met `can_host_projects` | `company` |
| Zzp'er met onderaannemers | twee regels: `freelancer` en `company`, op dezelfde eenmanszaak |

Wie zelf inhuurt, krijgt de bedrijfsshell erbij en geen eigen variant. De vlag `can_supply_crew` levert tot de planningsmodule geen regel op.

### 5.8 Zonder rail: publiek en token

De publieke pagina's en de drie tokenpagina's hebben geen rail en geen partijwisselaar. Ze gebruiken wel `PageShell`, met dezelfde anatomie en dezelfde mobiele actiebalk.

- **`PublicShell`** levert de navigatiebalk van de marketingsite. Wie is ingelogd ziet daar zijn eigen account in plaats van Inloggen (PAGES §3).
- **De tokenpagina's hebben alleen het woordmerk boven de pagina.** Geen navigatie, geen registratieknop. Eerst waar het over gaat, daarna pas een drempel (PAGES §4).
- **Tokenpagina's lezen via een edge function**, nooit rechtstreeks uit een tabel of uit storage. De functie geeft alleen het ene record terug waar het token bij hoort (DATABASE §12.2). Een hook op een tokenpagina roept dus een functie aan en geen query.
- **De serif komt alleen hier voor**, in het woordmerk en op de marketingsite. In de app niet (DESIGN §3).

---

## §6 · Staten en rechten

*Wat dit is: de twee dingen die een pagina af maken en die het eerst vergeten worden. Wat er staat als de data er niet is, en wat er staat als de gebruiker het niet mag.*

### 6.1 Wie welke staat levert

| Staat | Geleverd door | Verplicht via |
|---|---|---|
| Laden | `Skeleton`, in de vorm van wat er komt | `Async.skeleton` |
| Leeg, eerste keer | `EmptyState` | `Async.empty` |
| Leeg, na filteren | `FilteredEmpty` | reviewregel bij elke `FilterBar` |
| Mislukt bij ophalen | `ErrorState`, binnen `Async` | niet overschrijfbaar |
| Mislukt bij een handeling | `toast.problem`, `Field.error` of de open dialoog | zie 6.3 |
| Alleen-lezen | `Field.locked` met de reden | zie 6.4 |
| Niet toegestaan | niets, of de melding van de guard | zie 6.5 |

De eerste vier dwingt de compiler of het omhulsel af. De laatste drie niet, en die staan daarom hier.

### 6.2 Leeg is niet één staat

```ts
// core/patterns/FilteredEmpty.tsx
interface FilteredEmptyProps {
  subject: 'projects' | 'dossiers' | 'jobs' | 'network';
  onReset: () => void;
}
```

Drie soorten leeg, die elk iets anders zeggen:

| Soort | Zegt | Actie | Voorbeeld |
|---|---|---|---|
| Nog niets | wat er komt en hoe je begint | de primaire actie van de pagina | "Nog geen projecten. Een project is de plek waar je de mensen voor een klus bij elkaar zet." |
| Niets gevonden | dat het filter niets oplevert | filters wissen | "Geen projecten in deze periode." |
| Niets te doen | dat het bij is | geen, of de volgende stap | "Alles is bij. Maak een project aan om te beginnen." |

- **De tekst van "nog niets" komt uit PAGES**, per pagina. Die staat daar bij elke pagina onder Lege staat en wordt niet per component verzonnen.
- **"Niets gevonden" is één component met vaste woorden.** `FilteredEmpty` krijgt het onderwerp en de handeling om te wissen, meer niet. Zo zegt geen enkele pagina "Er zijn geen resultaten gevonden" (DESIGN §8.2).
- **Leeg constateert nooit alleen.** Elke lege staat biedt een handeling, behalve waar de pagina zelf geen primaire actie heeft.
- **Een lege staat is geen foutstaat en krijgt geen nadruk.** Geen rood, geen waarschuwingsicoon.

### 6.3 Mislukt: vier plekken, elk met zijn eigen vorm

| Wat mislukt | Waar het verschijnt | Vorm |
|---|---|---|
| Een pagina of lijst ophalen | op de plek van de inhoud | `ErrorState` met Opnieuw proberen |
| Een veld is niet goed ingevuld | onder het veld | `Field.error`, gekoppeld via `aria-describedby` |
| Een omkeerbare handeling | als melding achteraf | `toast.problem` met Opnieuw proberen |
| Een onomkeerbare handeling | in de dialoog, die open blijft | melding in `CommitDialog` (§4.10) |
| Automatisch bewaren | op de vaste plek | `AutosaveStatus` in de staat `failed` (§4.9) |

- **Een fout staat waar de gebruiker keek.** Een veldfout nooit als toast, een laadfout nooit als modal.
- **Elke foutmelding zegt wat er gebeurde en wat je nu doet** (DESIGN §8.3). Geen excuses, geen codes, geen technische tekst van de server.
- **"Bestaat niet" en "mag je niet zien" zijn dezelfde melding.** RLS geeft een lege rij terug en geen weigering. Een detailpagina zonder record toont daarom één staat: "Deze pagina bestaat niet of je hebt er geen toegang toe", met een weg terug. Anders verraadt de foutmelding dat een dossier bestaat.
- **Een verlopen token is geen fout maar een eigen pagina.** Hij toont wie de uitnodiging stuurde en een knop om een nieuwe te vragen (PAGES §4).
- **Niets wordt vooruit getoond wat nog niet vastligt.** Bij vastleggen, ondertekenen en intrekken wacht de interface op het antwoord van de server. Alleen omkeerbare schakelaars mogen direct omspringen en terugvallen als het mislukt.

### 6.4 Alleen-lezen is een staat

Na vastleggen is een dossier alleen-lezen. Na ondertekenen liggen periode, tarief en werkland vast (PAGES §5, DESIGN §4.5).

- **Vergrendelde velden blijven staan.** Ze verdwijnen niet en worden geen kale tekst. `Field.locked` toont de waarde met de reden eronder: "Vastgelegd bij het ondertekenen en niet meer te wijzigen".
- **De reden komt uit het register**, op basis van waarom het vastligt (`locked.dossier`, `locked.signed`). Twee redenen, twee zinnen.
- **De primaire actie verandert mee.** Een vastgelegd dossier heeft geen Vastleggen meer. De pagina geeft `PageShell` de volgende zinvolle actie of `null`.
- **Wat na vastleggen nog wel kan, blijft gewoon werken.** Documenten toevoegen bijvoorbeeld. Alleen-lezen geldt per veld en niet voor de hele pagina.
- **De interface is hier de tweede bewaker.** De eerste is de trigger uit DATABASE §6.4. Een vergeten `locked` levert een foutmelding op en geen gewijzigd dossier.

### 6.5 Drie lagen rechten

| Laag | Bewaakt | Middel | Bij afwijzing |
|---|---|---|---|
| Route | of je op deze pagina mag komen | de guards uit PAGES §1.4 | doorsturen of een melding, per guard |
| Handeling | of je deze knop ziet | `Can` en `usePermission` (§1.6) | de knop is er niet |
| Data | of de rij bestaat voor jou | RLS, DATABASE §10 | de rij is er niet |

De interface verbergt, de database bewaakt. Elke laag gaat ervan uit dat de laag erboven kan falen.

De matrix uit PAGES §9, als sleutels:

```ts
// core/auth/permissions.ts
export const permissions = {
  'project.create':      { owner: true, planner: true, project_lead: true },
  'project.manage':      { owner: true, planner: true, project_lead: 'own' },
  'project.assign_lead': { owner: true, planner: true },
  'booking.create':      { owner: true, planner: true, project_lead: 'own' },
  'booking.cancel':      { owner: true, planner: true, project_lead: 'own' },
  'checklist.answer':    { owner: true, planner: true, project_lead: 'own' },
  'dossier.view':        { owner: true, planner: true, project_lead: 'own' },
  'dossier.lock':        { owner: true, planner: true },   // vastleggen en intrekken
  'dossier.decide':      { owner: true, planner: true },
  'rate.view':           { owner: true, planner: true, project_lead: 'own' },
  'passport.view':       { owner: true, planner: true, project_lead: 'own' },
  'agreement.withdraw':  { owner: true, planner: true },
  'dossier.export':      { owner: true, planner: true },
  'network.view':        { owner: true, planner: true, project_lead: 'own' },
  'audit.view':          { owner: true, planner: true },
  'team.manage':         { owner: true },
  'billing.manage':      { owner: true },
  'org.edit':            { owner: true },
} as const;

type PermissionKey = keyof typeof permissions;
```

Achttien sleutels voor achttien rijen. De waarde `'own'` betekent: de persoon staat voor dit project in `project_leads` (DATABASE §5.6). Wie als projectleider een project aanmaakt, wordt er leider van; daarom is `project.create` voor hem `true` en `project.manage` `'own'`. De negentiende rij uit de matrix, eigen agenda en paspoort, heeft geen sleutel: dat is eigen data, en daar beslist RLS op `profile_id` en niet de rol.

Een rol die niet in een regel staat, heeft het recht niet. Medewerker en crew staan in geen enkele regel: zij zien hun eigen klussen, agenda en paspoort, en verder niets van de organisatie.

### 6.6 Verbergen of uitschakelen

Twee situaties die er hetzelfde uitzien en iets anders betekenen:

| Situatie | Wat de interface doet | Waarom |
|---|---|---|
| Je rol mag dit nooit | de knop bestaat niet | er valt niets aan te doen, dus er valt niets te tonen |
| Je mag het, maar nu nog niet | de knop staat er, uitgeschakeld, met de reden erbij | er valt wel iets aan te doen |

Een projectleider ziet geen Vastleggen. Een planner met een onvolledige checklist ziet Vastleggen uitgeschakeld, met eronder wat er nog ontbreekt. De reden staat als tekst in de pagina en niet in een tooltip, want een tooltip bestaat niet op een telefoon.

- **`Can` is alleen voor rollen binnen de eigen organisatie.** Wat een andere partij mag zien, bepaalt geen component maar de data die binnenkomt. De zzp'er ziet zijn eigen tarief omdat de boeking van hem is, niet omdat een sleutel het toestaat.
- **Ontbrekende data is een ontbrekend blok.** Geen grijs vlak, geen "geen toegang", geen gemaskeerde waarde. De eindopdrachtgever in een keten ziet het aantal ontbrekende vereiste certificaten en verder niets, en de pagina doet niet alsof daar meer had kunnen staan (§3.6).
- **Tokenpagina's kennen geen `Can`.** Er is geen sessie en geen rol. Het token bepaalt wat er kan, en de edge function controleert het.
- **Een module zonder entitlement is geen rechtenkwestie.** `RequireModule` stuurt naar Instellingen, Modules. Geen foutmelding, geen verborgen item (PAGES §1.4).
- **Elke sleutel heeft een spiegelende policy.** Een nieuwe regel in `permissions` zonder policy in DATABASE §10 is een verborgen knop en geen recht.

---

## §7 · Wat geen component wordt

*Wat dit is: de lijst die dit document klein houdt. Wat op één pagina voorkomt, blijft op die pagina, in `modules/*/components/`. Er is niets duurder dan een gedeelde component met acht varianten (PAGES §10).*

### 7.1 Blijft bij zijn pagina

| Wat | Woont bij | Gebruikt wel | Waarom niet gedeeld |
|---|---|---|---|
| Checklistwizard | checklist invullen | `ChoiceGroup`, `Field`, `SourceNote`, `AutosaveStatus`, `HelpLink` | één pagina, en de belangrijkste van het product: die moet vrij kunnen veranderen |
| Inhuurstappen | persoon inhuren | `Field`, `Select`, `DeadlineRow`, `RateBlock` | één flow met vijf stappen die nergens anders terugkomen |
| Dossierkop | dossierdetail | `OutcomeSummary`, `StatusChip`, `Attribution` | de primaire actie hangt af van de stand van dit ene record |
| De vier uitwegen bij Twijfel | dossierdetail | `ChoiceGroup`, `Textarea`, `Attribution` | bestaat alleen bij deze uitkomst op deze pagina |
| Mini-registratie | klus-token | `Field`, `TextInput` | één keer, midden in één flow |
| Bewijsblad bij ondertekenen | ondertekenen-token | `CommitRecords`, `Attribution` | één pagina |
| Intakeformulier en historie | ondernemers-intake | `Field`, `ChoiceGroup`, `Attribution`, `SourceNote` | de vragen komen uit de versie, de vorm is van deze pagina |
| Projectkop met optelling | projectdetail | `Card`, `PageTabs` | "12 van de 14 dossiers compleet" staat op één plek |
| Agendaweergaven | agenda | `List`, `ListRow` | twee weergaven voor twee vragen, beide alleen hier |
| Plankaart en moduleoverzicht | prijzen | `Card`, `Button` | marketing, één pagina |

Elk van deze onderdelen bestaat uit kleine componenten in de map van zijn module. Klein houden geldt ook daar. Alleen delen doen wij niet.

### 7.2 Bestaat bewust niet

Componenten die een ander product wel zou hebben en dit product niet:

| Wat | Waarom niet |
|---|---|
| Projectstatus in kleur | een project telt op, het oordeelt niet (principe 13) |
| Score, percentage of voortgangsbalk bij een dossier | een getal suggereert een rangorde tussen gezichtspunten (§3.2) |
| Risicolabel op een profiel of in het netwerk | uitkomsten horen bij één boeking, niet bij een persoon (principe 10) |
| `Badge` met een kleurprop | kleur volgt uit een enum, nooit uit een prop (§1.3) |
| Succesmelding in groen | groen bestaat op één plek (DESIGN §1) |
| Losse spinner | alleen in een knop (§2.5) |
| Datatabel met sorteerbare kolommen | `List` met vaste kolommen, en op mobiel een gestapelde regel (§2.4) |
| Grafieken en totalen op het startpunt | dat is een actielijst, geen dashboard (PAGES §5) |
| `CertificateRow` | is `DeadlineRow` met `kind="certificate"` (§3.4) |
| Berichtendraad | geen pagina en geen tabel, staat op de backlog (DATABASE §14) |
| Upsell-banner of pop-up | de upsell is passief en woont in de rail en onder Instellingen (DESIGN §5.1) |
| Schakelaar om een marge of vergoeding te verbergen | die bestaat ook in het schema niet (DATABASE §14) |
| Zoekveld over alle gebruikers | zoeken kan alleen in het eigen netwerk; ieder ander nodig je uit op e-mailadres (DATABASE §14) |
| Profielpagina van een ander | van een ander zie je een kaart met naam en foto, geen profiel (DATABASE §10.8) |

Deze lijst is geen backlog. Wie een van deze dingen wil bouwen, verandert eerst een principe en dan pas dit document.

### 7.3 Wanneer iets alsnog verhuist

Een onderdeel dat bij zijn pagina woont, wordt gedeeld zodra het aan §1.7 voldoet: het duikt op een derde pagina op, of het blijkt een regel te dragen die niet mag afwijken.

- **Tweemaal is toeval.** Bij de tweede pagina kopiëren wij en noteren wij het. Bij de derde verhuist het naar `core/patterns/`.
- **Verhuizen is een documentwijziging.** Eerst komt de signature hier te staan, met de regel die hij bewaakt. Daarna pas de code.
- **Een component verhuist zonder zijn data.** Wat naar `core/patterns/` gaat, levert zijn hooks in en krijgt props.

---

## §8 · Bouwvolgorde

*Wat dit is: wanneer welke component gebouwd wordt. De regel is kort: een component wordt gebouwd in de fase van de eerste pagina die hem gebruikt, en niet eerder.*

### 8.1 Per fase

| Fase | Pagina's (PAGES §11) | Primitives | Patronen | Layout en shell |
|---|---|---|---|---|
| **M0** | prijzen, inloggen, registratie, verificatie, wachtwoord, uitnodiging-token, instellingen | `Button`, `Card`, `DefinitionRow`, `Field`, `TextInput`, `Select`, `Switch`, `ChoiceGroup`, `List`, `ListRow`, `EmptyState`, `ErrorState`, `Skeleton`, `InlineNotice`, `Async`, `Modal`, `ConfirmDialog`, `Dropdown`, `Avatar`, `useToast` | geen | `PageShell`, `StickyActionBar`, `Rail`, `RailItem`, `PartySwitcher`, de twee shells, `PublicShell`, `navigation.ts`, `Can`, `usePermission` |
| **M1** | werk-paspoort, intake | `Textarea`, `DateInput`, `FileDropzone` | `DeadlineRow` voor certificaat en verzekering, `certificateStatus`, `intakeStatus`, `UploadField`, `DocumentRow`, `Attribution`, `SourceNote`, `AutosaveStatus`, `CommitDialog` met `intake.submit`, `HelpLink` | geen |
| **M2** | projecten, inhuren, dossiers, checklist, klussen, klus-token, ondertekenen, startpunt, buitenland | `AmountInput`, `Tabs` | `OutcomePill`, `StatusChip`, `OutcomeSummary`, `RateBlock`, `FilterBar`, `FilteredEmpty`, `CommitRecords`, `MissingRequirements`, `DeadlineRow` voor reactietermijnen en buitenlandmeldingen, de rest van `commitActions` | `PageTabs` |
| **M3** | agenda, beschikbaarheid, netwerk, meldingen | geen | geen | Netwerk en Beschikbaarheid in `navigation.ts`, tellers via broadcast |
| **M4** | home, functies, vragen, contact, leren | geen | `learnArticles` op `published: true` | `PublicShell` volledig |

Wat opvalt: M0 bouwt bijna alle primitives en de hele schil, M1 en M2 bouwen bijna alle patronen, en M3 en M4 bouwen vrijwel niets nieuws. Zo hoort het. Een fase die laat in het traject nog gedeelde componenten nodig heeft, wijst op een patroon dat wij te laat hebben gezien.

### 8.2 Binnen een fase

De volgorde volgt de importrichting: eerst `core/ui`, dan `core/patterns`, dan `core/layout`, dan de modules. Een pagina wordt pas gebouwd als alles waar hij uit bestaat er staat en getest is.

M0 begint met twee dingen die geen component zijn maar waar alles op rust: de semantische tokens uit DESIGN §2 in `index.css`, en de registers (`routes.ts`, `labels.ts`, `permissions.ts`).

### 8.3 Klaar wanneer

Een component is af als alle acht kloppen:

1. De signature is die uit dit document. Wijkt hij af, dan is eerst het document aangepast.
2. Geen zichtbare tekst in het bestand, alles via i18next of een register.
3. Alleen semantische tokens, geen ruwe kleurwaarde.
4. Getoetst in licht en donker (DESIGN §9.1).
5. Volledig met het toetsenbord te bedienen, met zichtbare focus.
6. De staten die hij heeft zijn er allemaal: leeg, laden, mislukt, alleen-lezen.
7. De regel die hij bewaakt heeft een test.
8. Hij staat als gerenderd voorbeeld in KORDIS-DESIGN (DESIGN §10.2).

### 8.4 De regels die een test krijgen

Niet elke component heeft een test nodig, wel elke regel die dit document aan de compiler of aan een helper toevertrouwt:

| Regel | Soort test | Staat in |
|---|---|---|
| `Card.action` accepteert geen `OutcomePill` | typetest | §2.2 |
| `StatusChip` weigert een status van de verkeerde entiteit | typetest | §3.3 |
| `certificateStatus` en de SQL-helper hanteren dezelfde grenzen | vergelijkende test | §3.5 |
| `DeadlineRow` toont een verstreken `to_submit` als verstreken | weergavetest | §3.4 |
| `OutcomeSummary` rendert nergens een cijfer over gezichtspunten | weergavetest | §4.2 |
| `Attribution` zonder persoon compileert niet | typetest | §4.3 |
| `SourceNote` zonder controledatum compileert niet | typetest | §4.4 |
| `UploadField` zonder reden compileert niet | typetest | §4.7 |
| `CommitDialog` gebruikt hetzelfde werkwoord in knop, titel en melding | weergavetest | §4.10 |
| `RateBlock` rendert identiek ongeacht wie er is ingelogd | weergavetest | §4.11 |
| `HelpLink` rendert niets bij een ongepubliceerd artikel | weergavetest | §4.12 |
| `PageShell` rendert de primaire actie op precies één plek | weergavetest | §5.2 |
| Elke `PermissionKey` heeft een policy | controle bij review | §6.6 |

---

## §9 · Grenzen

### 9.1 Wat hier thuishoort

| Dit document beantwoordt | Dit document doet nooit |
|---|---|
| Welke componenten er zijn | een nieuwe kleur of een nieuw token introduceren |
| Waar elk woont en wat hij mag importeren | een statuswoord verzinnen dat niet in DESIGN §7.2 staat |
| Welke props hij accepteert | bepalen welke pagina's er bestaan |
| Welke regel hij bewaakt | voorschrijven hoe iets eruitziet |

Mist iemand tijdens het bouwen een kleur, dan gaat hij naar DESIGN. Mist hij een status, dan naar DESIGN §7.2 en DATABASE §2. Mist hij een pagina, dan naar PAGES. Hij lost het niet op in het componentbestand.

### 9.2 Bij tegenspraak

| Onderwerp | Leidend |
|---|---|
| Hoe iets eruitziet en klinkt | KORDIS-DESIGN |
| Welke statuswoorden bestaan | KORDIS-DESIGN §7.2, overgenomen in DATABASE §2 |
| Welke data er is en wie hem mag zien | KORDIS-DATABASE |
| Waar iets voorkomt en in welke fase | KORDIS-PAGES |
| Wat het product wel en niet beweert | KORDIS-MASTERPLAN |

Dit document staat onderaan die rij. Spreekt het een van de andere tegen, dan passen wij dit document aan.

### 9.3 Wanneer dit document wijzigt

- **Een nieuwe gedeelde component staat eerst hier.** Signature, vindplaats, en de regel die hij bewaakt. Daarna de code.
- **Een prop toevoegen aan een component die een regel bewaakt, is een documentwijziging.** Vooral bij `OutcomePill`, `OutcomeSummary`, `MissingRequirements`, `RateBlock`, `Attribution` en `SourceNote`. Dat zijn de zes waar een extra prop een principe kan openbreken.
- **Een regel in een register is ook een wijziging**: `commitActions`, `permissions`, `statusLabelKey`, `navigation`.
- **Wat hier staat wordt niet stilzwijgend herzien tijdens het bouwen.** Een afwijking is een gesprek en daarna een nieuwe versie.
- **Elke afgeronde fase werkt dit document bij**, samen met de voorbeelden in DESIGN.

### 9.4 Gesloten punten

Versie 1.0 liet zes punten open die niet in dit document opgelost konden worden. Ze zijn besloten en verwerkt in DATABASE 1.4:

| Punt | Besluit | Staat nu in |
|---|---|---|
| Status van de opdrachtbevestiging | een document draagt `agreement_state` of `document_state`, nooit allebei | §4.6, DATABASE §7.1 |
| Grens van het rechtsvermoeden | versietabel `legal_thresholds` | §4.11, DATABASE §5.7 |
| Eigen projecten van een projectleider | koppeltabel `project_leads` | §6.5, DATABASE §5.6 |
| Tabel voor crew-aanvragen | komt met de planningsmodule, net als de providershell | §3.3, §5.5 |
| Buitenland in M2 of M4 | volledig in M2 | §8.1, DATABASE §13 |
| Voorbeelden in DESIGN | bijgewerkt in DESIGN 1.2 | DESIGN §4.12 tot en met §4.16, §5 en §7.2 |

Er staat niets meer open.

### 9.5 Status

| Sectie | Staat |
|---|---|
| 1 · Conventies | Vastgelegd |
| 2 · Primitives | Vastgelegd, uitbreidbaar tijdens de bouw |
| 3 · Statuscomponenten | Vastgelegd, `crew_request` volgt met de planningsmodule |
| 4 · Patronen | Vastgelegd |
| 5 · Layout en shell | Vastgelegd, derde shell volgt met de planningsmodule |
| 6 · Staten en rechten | Vastgelegd |
| 7 · Wat geen component wordt | Vastgelegd |
| 8 · Bouwvolgorde | Vastgelegd |
| 9 · Grenzen | Vastgelegd |

*Volgend document in de docset: KORDIS-DOSSIER.*
