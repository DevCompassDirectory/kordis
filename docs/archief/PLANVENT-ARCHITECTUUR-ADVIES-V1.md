# Planvent — Architectuur Advies: Core Product & Modulaire Opbouw

**Datum:** 12 augustus 2026
**Status:** Advies ter bespreking
**Basis:** PLANNING-FEATURE-REFERENCE.md, project-planning-v1.1.md, PLANVENT-TECHSTACK-V1.md en de rol-specificaties. De broncode zelf was niet beschikbaar voor review; waar ik over code spreek baseer ik me op de structuur zoals vastgelegd in het referentiedocument van 13 januari 2026.

---

## 0. Eerst dit: je code is misschien niet weg

Je gaf aan dat de code niet meer op je machine staat. Check deze drie plekken voordat je iets opnieuw bouwt:

1. **Supabase** — je database draait in de cloud en bestaat vrijwel zeker nog, inclusief alle tabellen, enums, RLS policies en edge functions. Met `supabase db pull` (of via het dashboard) haal je het complete schema terug. Dit is je waardevolste asset.
2. **Git remote** — als je ooit naar GitHub/GitLab hebt gepusht staat de code daar nog. Check github.com onder je account.
3. **Vercel** — als de app deployed was, staat de gebouwde versie daar nog (niet de bronbestanden, wel bruikbaar als referentie voor hoe het werkte).

Zelfs als de frontend-code echt weg is: dat is minder erg dan het klinkt. Het referentiedocument beschrijft de structuur nauwkeurig, de database bestaat nog, en — eerlijk gezegd — een verse start is precies wat "cleaner en leaner, modulair, met 1 core product" nodig heeft. Je sleept dan geen legacy mee.

---

## 1. Diagnose: wat er mis is met de huidige opzet

### 1.1 De scope is een v3-product, jouw doel is een v1

Je eigen woorden: *"snel een planning app maken waar bedrijven projecten aanmaken en dan zzp'ers/crew providers een uitnodiging sturen."*

Wat de specs beschrijven: 5 accounttypes, 18+ project-tabellen, chat + DM's, documenten met 7 zichtbaarheidsniveaus, ziekmeldingen met vervangingssuggesties, urenregistratie met toeslagen, hotel-boekingen, materiaalbeheer met keuringen, reviews met 4 sub-ratings per richting, rapportages met winstgevendheidsanalyse, Stripe met tiers/addons/trials/white-label, externe agenda-sync met 3 providers, notificatie-preference-matrix met digest-opties, i18n, offline mobile.

Dat is geen kritiek op de visie — de specs zijn goed doordacht en blijven waardevol als roadmap. Maar als bouwplan voor nu is het de reden dat het project traag en onoverzichtelijk voelt. Elke feature raakt 5 accounttypes × meerdere tabellen × parallelle component/hook/schema-bomen.

### 1.2 De database heeft drie keer hetzelfde patroon, net anders

Dit is het grootste structurele probleem. "Iemand op een project zetten" bestaat nu 4-5 keer:

| Tabel | Voor wie | Shifts-opslag | Uren-opslag |
|---|---|---|---|
| `project_personnel_assignments` | personeel | JSONB `assigned_days_times` | — |
| `project_freelancer_invitations` | freelancers | JSONB `assigned_days_times` + `counter_days_times` | — |
| `project_crew_provider_invitations` | providers (bedrijf) | aparte tabel `project_invitation_shifts` | — |
| `project_crew_assignments` | crew members | JSONB `assigned_days_times` | — |
| `project_shift_assignments` | crew per shift | relationeel | `actual_start_time`, `hours_status` etc. |

Gevolgen:

- **Twee concurrerende shift-patronen**: freelancers/personeel gebruiken JSONB, crew-providers een relationele tabel. JSONB kun je niet joinen, geen FK-integriteit, geen efficiënte agenda-conflict-queries, geen koppeling met uren. De relationele variant kan dat allemaal wel.
- **Twee bronnen van waarheid voor uren**: `hour_entries` én de hours-velden in `project_shift_assignments`. Vroeg of laat lopen die uit elkaar.
- **Overlap `project_crew_assignments` vs `project_shift_assignments`**: beide koppelen crew aan projectwerk.
- Elke status-, tarief- en response-kolom is 3-4× gedupliceerd met kleine variaties. De `project_team_members` UNION-view uit plan v1.1 bestrijdt het symptoom, niet de oorzaak — en elke nieuwe feature (uren, ziekmelding, vervanging) moet daarna alsnog 3-4 paden afhandelen.

### 1.3 Plan v1.1 botst met de bestaande database

Waarschuwing als je het v1.1-plan zou uitvoeren tegen de bestaande Supabase: sectie 9 (SQL Migrations) creëert dingen die al bestaan met een andere vorm:

- `notifications` bestaat al met `is_read`/`notification_type`/`data`; het plan maakt hem met `read_at`/`type`/losse FK-kolommen.
- `document_visibility` enum bestaat al met waardes `owner_only | owner_and_planner | projectleider | all_project_members | specific_users`; het plan definieert `owner_only | planner | projectleider | all_team | freelancers_only | crew_only | custom`.
- `hour_entries` bestaat al (met `work_date`); het plan maakt hem met `shift_date` en een andere unique key.
- Ziekmeldingen heten in de DB `project_sick_reports`, in het plan `sick_reports`.
- `project_freelancer_invitations` bestaat al zonder `shifts`-kolom; het plan doet `CREATE TABLE IF NOT EXISTS` met een `shifts`-kolom — die silently niets doet, waarna de code tegen een kolom praat die niet bestaat.

Conclusie: de documenten zijn onderling uit sync. Wat je ook besluit, er moet één source-of-truth komen (zie §6).

### 1.4 Vijf accounttypes vermenigvuldigen alles

`freelancer | personeel | crew | opdrachtgever | crew_provider` — elk met eigen profieltabel, eigen profielcomponent, eigen projectkaart (`FreelancerProjectCard`, `CrewProviderProjectCard`, `ProjectCard`), eigen permissieblok. Terwijl de specs zelf al hinten dat het onderscheid kunstmatig is: een freelancer kan een "dubbele rol" bij een crew-provider hebben, personeel en crew hebben vrijwel identieke rechten, en een crew-provider is gewoon een organisatie — net als een opdrachtgever (turnkey bewijst dat één bedrijf beide kan zijn).

### 1.5 Frontend: drie parallelle bomen + dubbele state

- Components, hooks en schemas leven in drie gescheiden bomen (`components/projects/...`, `hooks/projects/...`, `schemas/...`) die per feature synchroon gehouden moeten worden. Eén feature aanpassen = drie plekken + drie barrel-exports bijwerken.
- De Zustand auth-store persist `user`/`session` naar localStorage — maar Supabase persist de sessie zélf ook al (storageKey `planvent-auth`). Twee kopieën van dezelfde sessie = sync-bugs (verlopen token in de ene, verse in de andere).
- Drie state-lagen (Zustand persist + TanStack Query cache + react-hook-form state) plus een eigen auto-save-draft-systeem. Veel machinerie voor een probleem (tab-switch reset) dat `refetchOnWindowFocus: false` + uncontrolled inputs grotendeels al oplossen.

---

## 2. Het advies in één zin

**Bouw één core product — de boekingsloop — op één datamodel (`project_members` + relationele `shifts`), met twee partij-typen (organisatie en persoon), in een feature-module folderstructuur; alles daarbuiten wordt een module die je pas bouwt als de loop draait.**

---

## 3. Het core product: de boekingsloop

Dit is het product. Als dit werkt, heb je iets dat een bedrijf kan gebruiken:

```
Project aanmaken (dagen + tijden + benodigde mensen)
        ↓
Team uitnodigen (personeel direct / freelancer / crew-provider)
        ↓
Ontvanger reageert (accepteren / afwijzen / tegenvoorstel)
        ↓
Planner bevestigt planning
        ↓
Iedereen ziet het in zijn agenda
```

Alles wat niet nodig is om deze loop rond te maken is per definitie een module. Concreet betekent dat voor v1:

**In de core:** auth + accounts, projecten (CRUD + dagen), team samenstellen (de unified TeamBuildPage uit plan v1.1 — dat is een goed idee, behouden), response-pagina's, planning bevestigen, agenda-weergave, kale e-mailnotificatie bij uitnodiging/reactie.

**Modules (in volgorde van waarde):** uren → notificatiecentrum in-app → documenten → onderhandeling (tegenvoorstel heen-en-weer; v1 kan met alleen accepteren/afwijzen + berichtveld) → ziekmeldingen → chat → reviews → rapportages → betalingen/abonnementen → materialen → hotel → agenda-sync → white-label.

**Bewust geparkeerd in v1:** Stripe. Onboard je eerste pilots handmatig (gratis, of factuur). Betaalmuur bouwen vóór er iets te betalen valt is de klassieke tijdvreter. De specs (tiers, addons, trials, SEPA) blijven liggen tot de core bewezen is.

---

## 4. Datamodel: van 5 paden naar 1

### 4.1 Partijen: organisaties en personen

```
organizations            profiles                    org_members
─────────────            ────────                    ───────────
id                       id (= auth.users.id)        org_id
name                     first_name / last_name      profile_id
kvk, btw                 avatar_url                  role: eigenaar | planner |
can_host_projects  ←opdrachtgever                          projectleider | medewerker
can_supply_crew    ←crew-provider
```

- Een **opdrachtgever** = organisatie met `can_host_projects`. Een **crew-provider** = organisatie met `can_supply_crew`. Eén organisatie kan beide (turnkey is dan geen speciaal geval meer).
- **Personeel** en **crew** = een profile met een `org_members`-rij. **Freelancer** = een profile zonder (of mét — de "dubbele rol" uit de specs is dan gratis).
- De 5 accounttypes worden 2 tabellen + vlaggen. De permissiematrix blijft (die was goed), maar hoeft nog maar op één plek te leven.

### 4.2 Eén members-tabel, één shifts-tabel

```
project_members                          project_shifts
───────────────                          ──────────────
id                                       id
project_id                               project_id
member_kind: personnel | freelancer      project_day_id
           | crew_provider | crew        member_id → project_members
profile_id (persoon, nullable)           date, start_time, end_time
org_id (provider, nullable)              skill_id
parent_member_id (crew → provider)       people_requested / confirmed   ← alleen provider-niveau
status: confirmed | invited | viewed     hourly_rate
      | accepted | counter | declined    status
      | not_selected | expired           -- uren (module, zelfde rij):
offered_rate / counter_rate              actual_start, actual_end,
      / confirmed_rate                   break_minutes, hours_status,
message / response_message               approved_by, approved_at
responded_at / confirmed_at
```

- Personeel = rij met `status='confirmed'` vanaf insert (geen aparte flow nodig).
- Crew members die een provider levert = rijen met `parent_member_id` naar de provider-rij.
- **Geen JSONB days_times meer.** Shifts zijn rijen. Daarmee worden agenda-conflicten, capaciteit, "wie werkt wanneer", overboeking-detectie en uren-koppeling gewone queries in plaats van client-side JSONB-parsing.
- **Uren zijn velden op de shift** (of een 1-op-1 tabel ernaast als je audit-historie wilt). Nooit twee tabellen. `hour_entries` én de hours-velden in `project_shift_assignments` vervallen als apart concept.
- De `project_team_members` UNION-view is niet meer nodig: de tabel ís al unified. Eén hook (`useProjectMembers`), één set componenten, één response-flow met een klein verschil voor providers (crew toewijzen).

Tegenvoorstellen (`counter_days_times`) worden shift-rijen met `status='counter'` naast de originele — geen apart JSONB-formaat.

### 4.3 Wat te doen met de bestaande Supabase

Pull eerst het schema (`supabase db pull`) zodat niets verloren gaat. Daarna heb je twee opties:

- **A. Verse database naast de oude** (mijn advies, zeker nu de frontend toch opnieuw moet): nieuw schema zoals hierboven, oude project als referentie/archief. Geen migratie-acrobatiek, geen legacy-kolommen.
- **B. Migreren in plaats**: kan, maar je betaalt de UNION-view + 4 parallelle paden zolang de migratie loopt. Alleen doen als er productiedata in staat die je moet behouden.

---

## 5. Frontend: feature-modules in plaats van drie bomen

### 5.1 Folderstructuur

```
src/
├── core/                        # Alles wat elk module nodig heeft
│   ├── api/                     #   supabase client, queryClient
│   ├── auth/                    #   AuthProvider, useAuth, usePermissions, guards
│   ├── ui/                      #   Button, Card, Modal, FormField, Badge, EmptyState…
│   ├── layout/                  #   DashboardLayout, Sidebar, PageHeader
│   └── lib/                     #   dateUtils, formatCurrency, calculateShiftHours
│
├── modules/
│   ├── projects/                # CORE — project CRUD + dagen
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── schemas.ts
│   │   ├── routes.tsx           #   module levert eigen routes
│   │   └── index.ts             #   publieke API van de module
│   ├── team/                    # CORE — TeamBuildPage, members, response-pagina's
│   ├── planning/                # CORE — overzicht, bevestigen, agenda-entries
│   ├── agenda/                  # CORE — eigen agenda + beschikbaarheid
│   ├── hours/                   # MODULE
│   ├── notifications/           # MODULE
│   ├── documents/               # MODULE
│   └── …
│
└── App.tsx                      # stitcht core + module-routes (lazy per module)
```

Drie regels die dit lean houden:

1. **Een module importeert alleen uit `core/` en uit de `index.ts` van andere modules.** Nooit diep in elkaars mappen graaien. Zo kun je een module herschrijven zonder de rest te raken — en zo dwing je af dat "modulair" echt iets betekent.
2. **Alles van één feature staat bij elkaar.** Component, hook en schema van uren wijzig je in één map, niet in drie bomen.
3. **Routes per module, lazy geladen.** `App.tsx` blijft een lijstje imports; een module uitzetten = één regel.

### 5.2 State: schrap een laag

- **Weg met de persisted Zustand auth-store.** Eén `AuthProvider` (context) die op Supabase's eigen sessie leunt + één React Query voor het profiel. Supabase persist de sessie al; dupliceer dat niet.
- **React Query is de enige server-state.** Instellingen uit het techstack-doc (staleTime 5 min, `refetchOnWindowFocus: false`) zijn prima — behouden.
- **Zustand alleen voor puur UI-state** (sidebar open, toasts) — en zelfs dat kan met context. Het auto-save-draft-systeem: niet in de core. Als drafts later echt nodig blijken, is het één hook in één module.
- **react-hook-form + zod behouden** — goede keuzes.

### 5.3 TypeScript vanaf dag één

De huidige opzet is .jsx terwijl het techstack-doc al `supabase gen types typescript` in de scripts heeft staan. Nu er toch opnieuw gestart wordt: doe het in TypeScript. Gegenereerde DB-types + zod-schemas + TS betekent dat de helft van de bugs die je anders in de browser vindt, al in je editor sneuvelt. Dit is de goedkoopste "cleaner en leaner"-winst die er bestaat.

### 5.4 Klein houden wat klein kan

- Skip de vier planning-views in v1. Lijst-view eerst (staat ook als default in je eigen plan). Week/maand/gantt zijn drie extra componenten-families die de loop niet ronder maken — inclusief een gantt-library-keuze die je nu niet hoeft te maken.
- Eén `ProjectCard` met props in plaats van drie per accounttype.
- Response-pagina's zijn bijna identiek voor freelancer en provider — één `ResponsePage` met een `CrewAssignmentPanel` dat alleen voor providers rendert (plan v1.1 zag dit al goed, doorzetten).

---

## 6. Documenten opruimen

De docs spreken elkaar tegen (§1.3) en dat gaat elke AI-sessie en elk toekomstig bouwmoment geld kosten. Voorstel:

- **Eén doc "PLANVENT-CORE-V2.md"** wordt de source of truth: datamodel (§4), modulegrenzen (§5), bouwvolgorde (§7). Bij elke wijziging wordt díé bijgewerkt.
- De rol-specs en het v1.1-plan blijven bestaan als **roadmap/backlog**, gemarkeerd met een kop "STATUS: visie, niet actueel bouwplan".
- Het referentiedocument markeren als "legacy schema (v1, gearchiveerd)".

---

## 7. Bouwvolgorde — stap voor stap, elke stap testbaar

Dit volgt jouw eigen werkwijze uit de projectinstructies: informatie verzamelen → bouwplan → akkoord → klein bouwen → testen → volgende stap.

| Stap | Wat | Klaar wanneer |
|---|---|---|
| **M0** | Recovery-check (Supabase pull, git, Vercel). Repo opzetten: Vite + TS + Tailwind, `core/` met auth, layout, ui-basis. Nieuw DB-schema: organizations, profiles, org_members. | Inloggen, uitloggen, profiel zien. **Git push naar remote vanaf dag 1.** |
| **M1** | Module `projects`: CRUD + project_days + statusflow (draft → planning → confirmed → in_progress → completed). | Project aanmaken, bewerken, dagen met budget zien. |
| **M2** | Module `team`: `project_members` + `project_shifts`, TeamBuildPage (personeel direct, freelancer/provider uitnodigen), e-mail via één edge function. | Uitnodiging verstuurd, personeel direct confirmed. |
| **M3** | Response-flow: ResponsePage (accepteren/afwijzen + bericht; provider wijst crew toe). | Ontvanger reageert, planner ziet status wijzigen. |
| **M4** | Module `planning`: lijst-overzicht begroot vs gepland, overboeking oplossen, project activeren → agenda-entries + notificatie-mails. | **De loop is rond. Dit is je MVP — laat hem aan echte gebruikers zien.** |
| **M5** | Module `agenda` + beschikbaarheid, conflict-warnings in TeamBuild. | Dubbele boekingen zichtbaar. |
| **M6** | Module `hours`: registreren op shifts, indienen, accorderen. | Uren-loop rond. |
| **M7+** | Eén module per keer uit de backlog (§3), telkens: bespreken → bouwen → testen → volgende. | — |

Vuistregel bij elke stap: **als een taak niet bijdraagt aan de eerstvolgende testbare demo, gaat hij naar de backlog.**

---

## 8. Samengevat — de tien beslissingen

1. Check Supabase/git/Vercel voordat je iets opnieuw bouwt; pull sowieso het DB-schema. En: **git remote vanaf dag één.**
2. Core product = de boekingsloop (project → uitnodigen → reageren → bevestigen → agenda). Al het andere is een module.
3. Eén `project_members`-tabel in plaats van 4-5 assignment/invitation-tabellen.
4. Shifts relationeel (`project_shifts`), geen JSONB days_times meer.
5. Uren op één plek (bij de shift), niet in twee tabellen.
6. Organisaties + personen met vlaggen/rollen in plaats van 5 accounttypes.
7. Feature-module folderstructuur; modules praten alleen via hun index. Geen drie parallelle bomen meer.
8. State vereenvoudigen: Supabase-sessie + React Query; persisted auth-store en draft-systeem eruit.
9. TypeScript vanaf de start, met gegenereerde Supabase-types.
10. Stripe, chat, documenten, reviews, materialen, hotel, rapportages, agenda-sync: backlog. Bouwen zodra de loop draait en gebruikt wordt.

---

*Volgende stap: bespreken welke punten je overneemt. Daarna kan ik PLANVENT-CORE-V2.md opzetten (datamodel + SQL + modulegrenzen als definitief bouwplan) en beginnen met M0.*
