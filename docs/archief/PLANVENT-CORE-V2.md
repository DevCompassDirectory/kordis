# PLANVENT CORE V2 — Definitief Bouwplan

**Versie:** 2.0
**Datum:** 12 augustus 2026
**Status:** SOURCE OF TRUTH — dit document is leidend. De rol-specificaties (V1-docs) blijven de feature-visie; het referentiedocument van 13 januari beschrijft het gearchiveerde v1-schema.

---

## 1. Uitgangspunten

1. **Eén core product:** de boekingsloop — project aanmaken → team uitnodigen → reageren → bevestigen → agenda. Alles daarbuiten is een module.
2. **Betaalmuur vanaf dag één**, met pilotcodes (bijv. 3 maanden gratis) via Stripe Promotion Codes.
3. **Pilot-definitie:** een opdrachtgever kan registreren en betalen (of pilotcode invoeren), projecten plannen met personeel/freelancers/crew-providers, ontvangers reageren, planning wordt bevestigd, en iedereen ziet zijn shifts in de eigen agenda én in zijn externe agenda (sync).
4. **Modulair:** feature-modules met een publieke API (`index.ts`). Een module raakt nooit de binnenkant van een andere module.
5. **Werkwijze:** per fase → bouwplan bespreken → akkoord → bouwen → testen → volgende fase. Git commit per afgeronde stap, remote push vanaf dag één.
6. **Taal:** code en database in het Engels, UI-teksten in het Nederlands (i18n-klaar voor later EN).

---

## 2. Accounttypes & wie betaalt

Twee partij-typen in plaats van vijf accounttypes:

| Partij | Wat | Betaalt? |
|---|---|---|
| **Organisatie** met `can_host_projects` | Opdrachtgever: maakt projecten, nodigt uit | ✅ €39,50/mnd |
| **Organisatie** met `can_supply_crew` | Crew-provider: levert crew op aanvragen | ✅ Basic €19,50 (max 25 crew) / Unlimited €39,50 |
| **Persoon** zonder organisatie | Freelancer/zzp'er | Gratis |
| **Persoon** met org-lidmaatschap | Personeel (bij opdrachtgever) of crew (bij provider) | Gratis (valt onder org) |

Eén organisatie kan beide vlaggen hebben (turnkey wordt daarmee later geen speciaal geval). Een freelancer kan daarnaast crew-lid zijn bij een provider (dubbele rol uit de specs — gratis meegenomen in dit model).

Rollen binnen een organisatie: `owner` | `planner` | `project_lead` | `employee` | `crew`. De permissiematrix uit het techstack-doc blijft, maar leeft op één plek (`core/auth/permissions.ts`).

---

## 3. Complete Featurelijst

Legenda: **fase** = wanneer gebouwd (zie §4) · **Pilot ✅** = moet werken bij pilotstart · ⬜ = backlog na pilot.

### 3.1 Marketing & Learn

| Feature | Fase | Pilot |
|---|---|---|
| Homepage (hero, features-overzicht, CTA naar registratie) | M1 | ✅ |
| Navbar met Login / Registreer-knop | M1 | ✅ |
| Prijzenpagina met plannen + directe registratielink per plan | M1 | ✅ |
| Functies-pagina | M1 | ✅ |
| Contactpagina | M1 | ✅ |
| Learn-pagina: handleidingen per onderwerp (aan de slag, project plannen, uitnodigingen, agenda koppelen) | M8 | ✅ basis |
| Learn: zoeken, video's, per-rol uitleg | later | ⬜ |
| SEO-optimalisatie / evt. aparte statische site | later | ⬜ |

### 3.2 Accounts & Onboarding

| Feature | Fase | Pilot |
|---|---|---|
| Registratie opdrachtgever (paar klikken, zie §8) | M1 | ✅ |
| Registratie crew-provider (incl. plankeuze Basic/Unlimited) | M1 | ✅ |
| Registratie freelancer (gratis) | M1 | ✅ |
| E-mailverificatie (24u geldige link) | M1 | ✅ |
| Wachtwoord reset | M1 | ✅ |
| Profiel-setup wizard na registratie | M2 | ✅ |
| Personeel/crew uitnodigen via e-maillink (accepteren → wachtwoord → klaar) | M2 | ✅ |
| KvK/BTW-validatie | M2 | ✅ basis |

### 3.3 Abonnementen & Betaling (Billing)

| Feature | Fase | Pilot |
|---|---|---|
| Stripe Checkout: iDEAL, SEPA-incasso, creditcard, Bancontact | M1 | ✅ |
| 14 dagen gratis trial (betaalgegevens vooraf) | M1 | ✅ |
| **Pilotcodes: promotion codes, bijv. 3 mnd 100% korting** | M1 | ✅ |
| Paywall: app-toegang alleen bij status trialing/active | M1 | ✅ |
| Stripe Customer Portal: facturen, betaalmethode, opzeggen | M1 | ✅ |
| Webhook-verwerking (subscription status → database) | M1 | ✅ |
| Crew-limiet afdwingen per plan (Basic max 25) | M2 | ✅ |
| Addons: turnkey, white-label, storage-pakketten | later | ⬜ |
| Plan up/downgrade in-app | later | ⬜ |

### 3.4 Organisatie & Teambeheer

| Feature | Fase | Pilot |
|---|---|---|
| Bedrijfsprofiel (naam, logo, KvK, BTW, beschrijving) | M2 | ✅ |
| Teamleden beheren + rollen toewijzen | M2 | ✅ |
| Intern uurtarief per personeelslid (alleen owner ziet dit) | M2 | ✅ |
| Crew members beheren (provider) incl. skills | M2 | ✅ |
| Onboarding-status personeel volgen | later | ⬜ |

### 3.5 Profiel & Skills (freelancer/crew)

| Feature | Fase | Pilot |
|---|---|---|
| Profiel: foto, bio, contactgegevens, KvK/BTW | M2 | ✅ |
| Skills kiezen uit skill-lijst + tarief per skill | M2 | ✅ |
| Standaard uur/dagtarief | M2 | ✅ |
| Zoekbaarheid aan/uit (privacy) | M2 | ✅ |
| Community skills voorstellen + goedkeuring | later | ⬜ |
| Certificaten uploaden + verloop-reminders | later | ⬜ |
| Toeslagen (nacht/weekend) op tarieven | later | ⬜ |

### 3.6 Beschikbaarheid, Agenda & Sync

| Feature | Fase | Pilot |
|---|---|---|
| Beschikbaarheidsregels (terugkerend, per weekdag) | M7 | ✅ |
| Blokkades / uitzonderingen (specifieke datums) | M7 | ✅ |
| Eigen agenda: lijst- en maandweergave met bevestigde shifts | M7 | ✅ |
| **Sync stap 1 — iCal feed:** persoonlijke URL, shifts verschijnen in Google/Outlook/Apple | M7 | ✅ |
| **Sync stap 2 — busy-import:** Google/Microsoft OAuth, externe drukte zichtbaar als conflict bij plannen | M7 | ✅ |
| **Sync stap 3 — volledige 2-weg sync** (realtime, webhooks) | M9 | ⬜ |
| Crew-beschikbaarheidsdashboard (provider: alle crew in één kalender) | later | ⬜ |
| Standaard werktijden, weekstart, tijdzone-instellingen | later | ⬜ |

### 3.7 Projecten

| Feature | Fase | Pilot |
|---|---|---|
| Project CRUD: naam, type (loadin/loadout of doorlopend), locatie, omschrijving | M3 | ✅ |
| Projectdagen met tijden en budget (mensen × uren × tarief) | M3 | ✅ |
| Statusflow: draft → planning → confirmed → in_progress → completed / cancelled | M3 | ✅ |
| Projectleider toewijzen | M3 | ✅ |
| Maaltijden-info (ontbijt/lunch/diner) | M3 | ✅ |
| Projectoverzicht met filters + statusbadges | M3 | ✅ |
| Feestdag-detectie op projectdagen | later | ⬜ |
| Project dupliceren als template | later | ⬜ |

### 3.8 Team Samenstellen & Uitnodigen

| Feature | Fase | Pilot |
|---|---|---|
| Unified TeamBuildPage: personeel / freelancers / providers in één flow | M4 | ✅ |
| Personeel direct inplannen (geen response nodig) | M4 | ✅ |
| Freelancers zoeken + filteren (skill, plaats, zoekbaarheid) | M4 | ✅ |
| Crew-providers zoeken + aanvragen (aantal × skill per shift) | M4 | ✅ |
| Shifts per persoon per dag configureren | M4 | ✅ |
| Tarieflogica: skill-tarief → profieltarief; tarief niet in uitnodiging tenzij afwijkend | M4 | ✅ |
| Budget begroot vs. gepland live in beeld | M4 | ✅ |
| Overplannen (meer uitnodigen dan nodig) | M4 | ✅ |
| Uitnodigingsmail met response-link | M4 | ✅ |
| Agenda-conflictwaarschuwing bij selecteren | M7 | ✅ |
| Partnership-tarieven (vaste prijsafspraken) als hoogste prioriteit | later | ⬜ |
| Favorieten & tags/notities bij contacten | later | ⬜ |

### 3.9 Responses & Onderhandeling

| Feature | Fase | Pilot |
|---|---|---|
| ResponsePage: project-info + gevraagde dagen/shifts | M5 | ✅ |
| Accepteren / afwijzen + optioneel bericht | M5 | ✅ |
| Gedeeltelijk accepteren (dagen uitvinken) | M5 | ✅ |
| Provider: crew members toewijzen aan shifts bij accepteren | M5 | ✅ |
| Response-deadline + verlopen-status | M5 | ✅ |
| Tegenvoorstel (andere tijden/tarief) + heen-en-weer onderhandeling | later | ⬜ |
| Dubbele bevestiging (definitief pas na akkoord planner) | M6 | ✅ |

### 3.10 Planning Finaliseren

| Feature | Fase | Pilot |
|---|---|---|
| Planningsoverzicht (lijst): per dag begroot vs. gepland, status per persoon | M6 | ✅ |
| Status-cards: bevestigd / wachtend / afgewezen | M6 | ✅ |
| Overboeking oplossen (selecteren wie wel/niet → not_selected) | M6 | ✅ |
| Project activeren: check compleet → shifts bevestigd → agenda's gevuld → mails | M6 | ✅ |
| Week/maand/gantt-weergave | later | ⬜ |

### 3.11 Notificaties

| Feature | Fase | Pilot |
|---|---|---|
| E-mail bij: uitnodiging, response ontvangen, bevestiging, annulering | M4–M6 | ✅ |
| In-app notificatiecentrum + ongelezen-badge | M6 | ✅ |
| Realtime updates (Supabase realtime) | M6 | ✅ |
| Voorkeuren per categorie, digest-opties, push | later | ⬜ |

### 3.12 Backlog-modules (na pilot, in deze volgorde)

| Module | Kern |
|---|---|
| **Uren** | Registreren per shift (incl. overnight), indienen, accorderen, correcties, toeslagen |
| **Documenten** | Upload per project, categorieën, zichtbaarheid per rol/persoon, storage-limieten |
| **Onderhandeling+** | Tegenvoorstellen, counter-shifts, negotiation-thread |
| **Ziekmeldingen** | Melden, vervangingssuggesties (skill + beschikbaar), agenda's bijwerken |
| **Berichten** | Projectchat + DM's, realtime |
| **Reviews** | Wederzijdse ratings met sub-scores, reacties, profielweergave |
| **Netwerk** | Favorieten, tags/notities, partnerships met vaste tarieven |
| **Rapportages** | Uren/kosten per project & periode, budget vs. werkelijk, export |
| **Agenda sync 2-weg** | Realtime push naar/van Google & Microsoft |
| **Materialen** | Beheer, toewijzing, keuringen, schade (provider) |
| **Hotel** | Boekingen per teamlid per project |
| **Turnkey & White-label** | Addons bij Unlimited |
| **i18n & PWA/offline** | EN-interface, offline agenda + uren invoeren |

---

## 4. Bouwvolgorde

Elke fase eindigt in iets dat jij in de browser kunt testen. Pas na jouw akkoord door naar de volgende.

| Fase | Naam | Inhoud | Klaar wanneer |
|---|---|---|---|
| **M0** | Fundament | Repo (Vite + React + TS + Tailwind), Supabase-project, schema-basis (identity), `core/` (ui-kit, auth, layouts), CI-check (lint + typecheck), git remote | Registreren/inloggen werkt, dashboard-shell zichtbaar |
| **M1** | Marketing + Billing | Marketingpagina's (home, functies, prijzen, contact) met navbar login/registreer; registratieflows; e-mailverificatie; Stripe Checkout + webhook + Customer Portal; trial + pilotcodes; paywall-guard | Iemand kan van prijzenpagina → betaald account in ±4 klikken; pilotcode geeft 3 mnd gratis |
| **M2** | Organisatie & profielen | Bedrijfsprofiel, teamleden + rollen + uitnodigingslinks, intern tarief, crew-beheer (incl. planlimiet), freelancersprofiel + skills + tarieven, setup-wizard | Org heeft team, freelancer heeft compleet profiel |
| **M3** | Projecten | Project CRUD + dagen + budget + statusflow + overzicht | Project aanmaken en beheren werkt |
| **M4** | Team & uitnodigen | `project_members` + `project_shifts`, TeamBuildPage, zoeken/filteren, budgetvergelijking, uitnodigingsmails | Uitnodiging verstuurd; personeel direct ingepland |
| **M5** | Responses | ResponsePage (accept/decline/gedeeltelijk + bericht), crew-toewijzing door provider, deadlines | Ontvanger reageert; planner ziet status live |
| **M6** | Planning & activeren | Planningsoverzicht, overboeking oplossen, activeren → shifts confirmed → notificaties (mail + in-app centrum) | **De boekingsloop is rond** |
| **M7** | Agenda & sync | Beschikbaarheid (regels + blokkades), agenda-weergave, conflictwaarschuwingen in TeamBuild, iCal feed (7a), busy-import Google/Microsoft (7b) | Shifts staan in externe agenda's; planner ziet conflicten |
| **M8** | Learn + pilotpolish | Learn-basisartikelen, empty states, foutafhandeling, mobile check, seed-data, pilotcodes aangemaakt | **🚀 PILOT LIVE** |
| **M9+** | Backlog | Volgorde van §3.12, te beginnen met 2-weg sync en uren | — |

**Parallel-tip:** M1-marketingcontent (teksten, screenshots) kan doorlopend bijgewerkt worden; de pagina's zelf staan er vanaf M1 zodat de registratieflow er doorheen loopt.

---

## 5. Database Structuur

Alles snake_case, Engels, tabellen in meervoud. RLS op elke tabel. `created_at`/`updated_at` overal (trigger voor updated_at).

### 5.1 Enums

```sql
CREATE TYPE org_role AS ENUM ('owner','planner','project_lead','employee','crew');
CREATE TYPE project_type AS ENUM ('loadin_loadout','continuous');
CREATE TYPE project_status AS ENUM ('draft','planning','confirmed','in_progress','completed','cancelled');
CREATE TYPE member_kind AS ENUM ('personnel','freelancer','crew_provider','crew');
CREATE TYPE member_status AS ENUM ('invited','viewed','accepted','partially_accepted','declined','confirmed','not_selected','expired');
-- personeel wordt direct met status 'confirmed' aangemaakt
CREATE TYPE shift_status AS ENUM ('proposed','accepted','declined','confirmed','cancelled');
CREATE TYPE subscription_plan AS ENUM ('client','provider_basic','provider_unlimited');
CREATE TYPE subscription_status AS ENUM ('trialing','active','past_due','canceled','incomplete');
CREATE TYPE notification_type AS ENUM ('invitation_received','invitation_response','project_confirmed','project_changed','project_cancelled','system');
-- notification_type breidt per module uit (hours_submitted, new_message, …)
CREATE TYPE calendar_provider AS ENUM ('google','microsoft');
```

### 5.2 Identity

```sql
organizations (
  id uuid PK DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE,
  kvk_number text,
  vat_id text,
  description text,
  logo_url text,
  city text,
  country text DEFAULT 'NL',
  can_host_projects boolean DEFAULT false,   -- opdrachtgever
  can_supply_crew boolean DEFAULT false,     -- crew-provider
  is_searchable boolean DEFAULT true,
  created_by uuid REFERENCES auth.users,
  created_at, updated_at
)

profiles (
  id uuid PK REFERENCES auth.users,          -- 1-op-1 met auth user
  first_name text NOT NULL,
  last_name text NOT NULL,
  avatar_url text,
  phone text,
  city text,
  bio text,
  is_freelancer boolean DEFAULT false,       -- biedt zichzelf aan als zzp'er
  kvk_number text,                           -- alleen relevant voor freelancers
  vat_id text,
  default_hourly_rate numeric(10,2),
  default_day_rate numeric(10,2),
  is_searchable boolean DEFAULT true,
  onboarding_completed_at timestamptz,
  created_at, updated_at
)

org_members (
  id uuid PK,
  org_id uuid NOT NULL REFERENCES organizations ON DELETE CASCADE,
  profile_id uuid NOT NULL REFERENCES profiles ON DELETE CASCADE,
  role org_role NOT NULL,
  internal_hourly_rate numeric(10,2),        -- alleen zichtbaar voor owner
  is_active boolean DEFAULT true,
  invited_by uuid REFERENCES auth.users,
  joined_at timestamptz,
  created_at, updated_at,
  UNIQUE (org_id, profile_id)
)

org_invites (
  id uuid PK,
  org_id uuid NOT NULL REFERENCES organizations ON DELETE CASCADE,
  email text NOT NULL,
  role org_role NOT NULL,
  token text UNIQUE NOT NULL,
  expires_at timestamptz NOT NULL,
  accepted_at timestamptz,
  created_by uuid, created_at
)
```

### 5.3 Skills

```sql
skills (
  id uuid PK,
  name text UNIQUE NOT NULL,
  category text,
  is_active boolean DEFAULT true             -- community-goedkeuring komt later
)

profile_skills (
  id uuid PK,
  profile_id uuid NOT NULL REFERENCES profiles ON DELETE CASCADE,
  skill_id uuid NOT NULL REFERENCES skills,
  hourly_rate numeric(10,2),                 -- tarief per skill (optioneel)
  years_experience int,
  UNIQUE (profile_id, skill_id)
)
```

### 5.4 Billing

```sql
subscriptions (
  id uuid PK,
  org_id uuid UNIQUE NOT NULL REFERENCES organizations ON DELETE CASCADE,
  stripe_customer_id text UNIQUE NOT NULL,
  stripe_subscription_id text UNIQUE,
  plan subscription_plan NOT NULL,
  status subscription_status NOT NULL DEFAULT 'incomplete',
  trial_ends_at timestamptz,
  current_period_end timestamptz,
  cancel_at timestamptz,
  created_at, updated_at
)
```

**Pilotcodes: géén eigen tabel.** Maak in Stripe één coupon "Pilot — 3 maanden 100%" en daaronder promotion codes (PILOT-XXXX, per klant of gedeeld, met max-gebruik en vervaldatum). Checkout krijgt `allow_promotion_codes: true`; de klant plakt de code in het Stripe-scherm. De webhook schrijft gewoon `trialing`/`active` terug — de app hoeft niets van codes te weten. Beheer en statistieken zitten in het Stripe-dashboard.

Edge functions: `stripe-checkout` (sessie aanmaken), `stripe-webhook` (subscription-status → `subscriptions`), `stripe-portal` (portal-sessie).

### 5.5 Projecten

```sql
projects (
  id uuid PK,
  org_id uuid NOT NULL REFERENCES organizations,
  created_by uuid NOT NULL REFERENCES auth.users,
  name text NOT NULL,
  description text,
  project_type project_type NOT NULL DEFAULT 'loadin_loadout',
  status project_status NOT NULL DEFAULT 'draft',
  location_street text, location_number text,
  location_postal_code text, location_city text,
  location_country text DEFAULT 'NL',
  starts_on date, ends_on date,              -- afgeleid van project_days, cache
  project_lead_member_id uuid,               -- REFERENCES project_members (FK na aanmaak)
  provides_breakfast boolean DEFAULT false,
  provides_lunch boolean DEFAULT false,
  provides_dinner boolean DEFAULT false,
  notes text,
  created_at, updated_at
)

project_days (
  id uuid PK,
  project_id uuid NOT NULL REFERENCES projects ON DELETE CASCADE,
  date date NOT NULL,
  start_time time, end_time time,
  description text,
  budget_people int,
  budget_rate numeric(10,2),
  budget_total numeric(12,2),
  created_at, updated_at,
  UNIQUE (project_id, date)
)
```

### 5.6 Team & Shifts — het hart van het systeem

Eén members-tabel voor alle vier de soorten, één relationele shifts-tabel. Geen JSONB-dagen, geen UNION-views, geen parallelle invitation-tabellen.

```sql
project_members (
  id uuid PK,
  project_id uuid NOT NULL REFERENCES projects ON DELETE CASCADE,
  member_kind member_kind NOT NULL,
  profile_id uuid REFERENCES profiles,       -- persoon (personnel/freelancer/crew)
  org_id uuid REFERENCES organizations,      -- provider (crew_provider)
  parent_member_id uuid REFERENCES project_members, -- crew → hun provider-rij
  status member_status NOT NULL DEFAULT 'invited',
  offered_rate numeric(10,2),
  confirmed_rate numeric(10,2),
  message text,                              -- bericht van planner
  response_message text,                     -- bericht van ontvanger
  response_deadline timestamptz,
  invited_by uuid REFERENCES auth.users,
  viewed_at timestamptz,
  responded_at timestamptz,
  confirmed_at timestamptz,
  created_at, updated_at,
  CHECK (
    (member_kind = 'crew_provider' AND org_id IS NOT NULL AND profile_id IS NULL) OR
    (member_kind <> 'crew_provider' AND profile_id IS NOT NULL)
  ),
  UNIQUE (project_id, profile_id),
  UNIQUE (project_id, org_id)
)

project_shifts (
  id uuid PK,
  project_id uuid NOT NULL REFERENCES projects ON DELETE CASCADE,
  project_day_id uuid REFERENCES project_days ON DELETE CASCADE,
  member_id uuid NOT NULL REFERENCES project_members ON DELETE CASCADE,
  date date NOT NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,                    -- eind < start = overnight (+1)
  skill_id uuid REFERENCES skills,
  people_requested int DEFAULT 1,            -- >1 alleen op provider-niveau
  hourly_rate numeric(10,2),
  status shift_status NOT NULL DEFAULT 'proposed',
  notes text,
  -- urenregistratie (Uren-module gebruikt dezelfde rij; geen tweede tabel):
  actual_start_time time,
  actual_end_time time,
  break_minutes int DEFAULT 0,
  hours_status text,                         -- null | draft | submitted | approved | rejected
  hours_submitted_at timestamptz,
  hours_approved_by uuid, hours_approved_at timestamptz,
  created_at, updated_at
)
CREATE INDEX ON project_shifts (member_id, date);
CREATE INDEX ON project_shifts (project_id, date);
CREATE INDEX ON project_shifts (date, status);
```

Hoe de flows hierop landen:

- **Personeel toevoegen** → member (`personnel`, status `confirmed`) + shifts (`confirmed`). Klaar, geen response.
- **Freelancer uitnodigen** → member (`freelancer`, `invited`) + shifts (`proposed`). Reactie: shifts individueel `accepted`/`declined` (gedeeltelijk accepteren = per shift), member-status volgt.
- **Provider aanvragen** → member (`crew_provider`) + shifts met `people_requested`. Provider accepteert → maakt per crew-lid een member (`crew`, `parent_member_id` = provider-rij) met eigen shifts.
- **Activeren** → alle geaccepteerde shifts → `confirmed`; agenda en iCal-feed lezen rechtstreeks uit deze tabel.
- **Overboeking** → member-status `not_selected`, shifts `cancelled`.
- **Conflictcheck** = query op `project_shifts` (confirmed) + `availability_exceptions` + `external_busy_events` voor dezelfde persoon/datum. Gewone SQL, geen JSONB-parsing.

### 5.7 Beschikbaarheid, Agenda & Sync

```sql
availability_rules (                          -- terugkerend patroon
  id uuid PK,
  profile_id uuid NOT NULL REFERENCES profiles ON DELETE CASCADE,
  weekday int NOT NULL CHECK (weekday BETWEEN 0 AND 6),
  is_available boolean NOT NULL DEFAULT true,
  start_time time, end_time time,
  UNIQUE (profile_id, weekday)
)

availability_exceptions (                     -- specifieke blokkades/uitzonderingen
  id uuid PK,
  profile_id uuid NOT NULL REFERENCES profiles ON DELETE CASCADE,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  is_available boolean NOT NULL DEFAULT false,
  reason text,
  created_at
)

calendar_feeds (                              -- sync stap 1: uitgaande iCal
  id uuid PK,
  profile_id uuid UNIQUE NOT NULL REFERENCES profiles ON DELETE CASCADE,
  token text UNIQUE NOT NULL,                 -- lange random string in de feed-URL
  created_at, revoked_at timestamptz
)

calendar_connections (                        -- sync stap 2: OAuth-koppelingen
  id uuid PK,
  profile_id uuid NOT NULL REFERENCES profiles ON DELETE CASCADE,
  provider calendar_provider NOT NULL,
  access_token text, refresh_token text,      -- encrypted (Vault)
  external_calendar_id text,
  status text DEFAULT 'active',
  last_synced_at timestamptz,
  created_at, updated_at,
  UNIQUE (profile_id, provider)
)

external_busy_events (                        -- geïmporteerde drukte
  id uuid PK,
  connection_id uuid NOT NULL REFERENCES calendar_connections ON DELETE CASCADE,
  external_event_id text,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  UNIQUE (connection_id, external_event_id)
)
```

**Belangrijk ontwerpbesluit: er is géén aparte `agenda_entries`-tabel.** De agenda is een view/query over `project_shifts` (status confirmed) + `availability_exceptions`. Daarmee kan de agenda nooit uit sync lopen met de planning — het klassieke probleem van "entries aanmaken bij activeren".

Edge functions: `ical-feed` (publiek, token-based, serveert VCALENDAR uit confirmed shifts), `calendar-sync` (cron: busy-events verversen per connection; stap 3 breidt dit uit met push).

### 5.8 Notificaties

```sql
notifications (
  id uuid PK,
  user_id uuid NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  type notification_type NOT NULL,
  title text NOT NULL,
  body text,
  data jsonb DEFAULT '{}',                    -- {project_id, member_id, …}
  action_url text,
  read_at timestamptz,
  created_at
)
CREATE INDEX ON notifications (user_id, created_at DESC) WHERE read_at IS NULL;
```

Aanmaken via DB-triggers op `project_members` (insert → invitation_received; statuswijziging → invitation_response) + mail via `send-email` edge function (Resend). Realtime enabled op deze tabel.

### 5.9 Module-tabellen (na pilot, ter referentie)

`project_documents` + `document_access` · `conversations` + `conversation_participants` + `messages` · `sick_reports` · `reviews` · `favorites` + `contact_notes` · `partnerships` + `partnership_rates` · `profile_certificates` · `materials`-set · `hotel_bookings`. Elk wordt pas definitief ontworpen bij de start van die module — nooit vooraf aanmaken (dat was precies hoe v1 uit sync raakte).

---

## 6. File Structuur & Naamconventies

### 6.1 Conventies

| Wat | Regel | Voorbeeld |
|---|---|---|
| Componenten | PascalCase, één per bestand, `.tsx` | `TeamBuildPage.tsx`, `ShiftEditor.tsx` |
| Pages | eindigen op `Page` | `PricingPage.tsx` |
| Hooks | `use`-prefix, camelCase, `.ts` | `useProjectMembers.ts` |
| Overige bestanden | camelCase `.ts` | `schemas.ts`, `dates.ts` |
| Database | snake_case, Engels, tabellen meervoud | `project_shifts` |
| Routes (gebruiker) | Nederlands, kebab-case | `/projecten/:id/team`, `/prijzen` |
| UI-teksten | Nederlands, gecentraliseerd per module waar handig | — |
| Module-import | alléén via `core/` of andermans `index.ts` | `import { useSubscription } from '@/modules/billing'` |
| Commits | conventional commits | `feat(team): shift editor` |

### 6.2 Structuur

```
planvent/
├── supabase/
│   ├── migrations/                  # genummerd, één wijziging per migratie
│   ├── functions/
│   │   ├── stripe-checkout/
│   │   ├── stripe-webhook/
│   │   ├── stripe-portal/
│   │   ├── send-email/              # Resend + templates
│   │   ├── ical-feed/               # publieke agenda-feed (token)
│   │   └── calendar-sync/           # busy-import (cron)
│   └── config.toml
│
├── src/
│   ├── core/                        # gedeeld fundament — geen business-features
│   │   ├── api/
│   │   │   ├── supabaseClient.ts
│   │   │   └── queryClient.ts       # staleTime 5m, refetchOnWindowFocus: false
│   │   ├── auth/
│   │   │   ├── AuthProvider.tsx     # Supabase-sessie + profiel (géén eigen persist)
│   │   │   ├── useAuth.ts
│   │   │   ├── usePermissions.ts
│   │   │   ├── permissions.ts       # de rolmatrix, één plek
│   │   │   ├── RequireAuth.tsx
│   │   │   └── RequireSubscription.tsx  # de paywall-guard
│   │   ├── ui/                      # Button, Card, Modal, Drawer, FormField,
│   │   │   └── …                    # Select, DatePicker, TimeInput, Badge,
│   │   │                            # Avatar, EmptyState, Spinner, Toast, Tabs
│   │   ├── layout/
│   │   │   ├── AppLayout.tsx        # sidebar + topbar (ingelogd)
│   │   │   ├── Sidebar.tsx
│   │   │   ├── MarketingLayout.tsx  # navbar (Login/Registreer) + footer
│   │   │   └── PageHeader.tsx
│   │   ├── lib/
│   │   │   ├── dates.ts             # nl-locale, Europe/Amsterdam
│   │   │   ├── currency.ts
│   │   │   ├── shifts.ts            # calculateShiftHours (incl. overnight)
│   │   │   └── validation.ts        # kvk, btw, iban helpers
│   │   └── types/
│   │       ├── database.ts          # supabase gen types (gegenereerd)
│   │       └── enums.ts             # labels + kleuren per status
│   │
│   ├── modules/
│   │   ├── marketing/
│   │   │   ├── pages/               # HomePage, FeaturesPage, PricingPage, ContactPage
│   │   │   ├── components/          # Hero, FeatureGrid, PricingTable, CtaBanner
│   │   │   └── index.ts             # exporteert marketingRoutes
│   │   ├── learn/
│   │   │   ├── pages/               # LearnPage, LearnArticlePage
│   │   │   ├── content/             # artikelen als .mdx
│   │   │   └── index.ts
│   │   ├── onboarding/
│   │   │   ├── pages/               # RegisterClientPage, RegisterProviderPage,
│   │   │   │                        # RegisterFreelancerPage, VerifyEmailPage,
│   │   │   │                        # CheckoutSuccessPage, AcceptInvitePage
│   │   │   ├── components/          # SetupWizard (stappen per accounttype)
│   │   │   ├── hooks/
│   │   │   ├── schemas.ts
│   │   │   └── index.ts
│   │   ├── billing/
│   │   │   ├── pages/               # BillingSettingsPage
│   │   │   ├── components/          # PlanCard, PaywallNotice, TrialBanner
│   │   │   ├── hooks/               # useSubscription, useStartCheckout, useOpenPortal
│   │   │   └── index.ts
│   │   ├── organization/
│   │   │   ├── pages/               # OrgSettingsPage, OrgTeamPage (personeel/crew)
│   │   │   ├── components/          # MemberRow, InviteMemberDialog, RoleSelect
│   │   │   ├── hooks/
│   │   │   └── index.ts
│   │   ├── account/
│   │   │   ├── pages/               # ProfilePage, AccountSettingsPage
│   │   │   ├── components/          # SkillsEditor, RatesForm
│   │   │   └── index.ts
│   │   ├── availability/
│   │   │   ├── pages/               # AvailabilityPage
│   │   │   ├── components/          # WeekdayRulesEditor, BlockDateDialog
│   │   │   └── index.ts
│   │   ├── agenda/
│   │   │   ├── pages/               # AgendaPage
│   │   │   ├── components/          # MonthGrid, AgendaListItem, SyncSettings
│   │   │   ├── hooks/               # useMyShifts, useCalendarFeed, useCalendarConnections
│   │   │   └── index.ts
│   │   ├── projects/
│   │   │   ├── pages/               # ProjectsPage, ProjectCreatePage,
│   │   │   │                        # ProjectEditPage, ProjectDetailPage
│   │   │   ├── components/          # ProjectCard, ProjectForm, DaysEditor,
│   │   │   │                        # StatusBadge, ProjectTabs
│   │   │   ├── hooks/               # useProjects, useProject, useCreateProject, …
│   │   │   ├── schemas.ts
│   │   │   └── index.ts
│   │   ├── team/
│   │   │   ├── pages/               # TeamBuildPage, ResponsePage
│   │   │   ├── components/          # MemberSearch, MemberCard, SelectedPanel,
│   │   │   │                        # ShiftEditor, BudgetSummary, ConflictWarning,
│   │   │   │                        # ResponseActions, CrewAssignmentPanel
│   │   │   ├── hooks/               # useProjectMembers, useInviteMember,
│   │   │   │                        # useRespondToInvite, useSearchTalent
│   │   │   ├── schemas.ts
│   │   │   └── index.ts
│   │   ├── planning/
│   │   │   ├── pages/               # PlanningPage
│   │   │   ├── components/          # DayCoverageRow, StatusCards,
│   │   │   │                        # OverbookingResolver, ActivateDialog
│   │   │   ├── hooks/               # usePlanningOverview, useActivateProject
│   │   │   └── index.ts
│   │   └── notifications/
│   │       ├── pages/               # NotificationsPage
│   │       ├── components/          # NotificationBell, NotificationItem
│   │       ├── hooks/               # useNotifications, useUnreadCount
│   │       └── index.ts
│   │
│   ├── App.tsx                      # providers (Query, Auth, Toast)
│   ├── routes.tsx                   # stitcht module-routes, lazy per module
│   └── main.tsx
│
├── .env.example
├── package.json
└── README.md                        # setup in 5 stappen
```

### 6.3 Routekaart

```
Publiek (MarketingLayout)
/                       Home
/functies               Features
/prijzen                Pricing → registratielinks per plan
/contact                Contact
/leren                  Learn-overzicht
/leren/:slug            Learn-artikel
/registreren            Keuze: bedrijf | crew-provider | freelancer
/registreren/:type      Registratieform
/verifieer-email        Verificatie-status
/uitnodiging/:token     Personeel/crew accepteert org-invite
/reactie/:token         ResponsePage (uitnodiging — werkt ook vóór login, zie §8)
/wachtwoord-vergeten    Reset

App (AppLayout + RequireAuth; org-routes ook RequireSubscription)
/dashboard                          Dashboard
/projecten                          Overzicht
/projecten/nieuw                    Aanmaken
/projecten/:id                      Detail (tabs)
/projecten/:id/bewerken             Bewerken
/projecten/:id/team                 TeamBuildPage
/projecten/:id/planning             PlanningPage
/agenda                             Eigen agenda
/beschikbaarheid                    Beschikbaarheid
/notificaties                       Notificatiecentrum
/team                               Org-teambeheer (personeel/crew)
/profiel                            Eigen profiel
/instellingen                       Account
/instellingen/abonnement            Billing (portal-link)
/instellingen/agenda-koppeling      iCal-URL + OAuth-koppelingen
```

---

## 7. Marketing & Learn

- **Navbar (MarketingLayout):** logo · Functies · Prijzen · Leren · Contact · **Inloggen** · **Gratis proberen** (primary button → /registreren).
- **Prijzenpagina:** drie kaarten (Opdrachtgever €39,50 · Provider Basic €19,50 · Provider Unlimited €39,50 · "Freelancer? Altijd gratis" eronder), elke kaart een directe knop naar `/registreren/:type` met het plan voorgeselecteerd. Vermeld "14 dagen gratis proberen" en "Pilotcode? Voer hem in bij het afrekenen."
- **Learn:** artikelen als `.mdx` in de repo (geen CMS voor de pilot — een artikel toevoegen = bestand toevoegen). Startset: *Aan de slag als opdrachtgever*, *Je eerste project plannen*, *Uitnodigingen & reacties*, *Je agenda koppelen (Google/Outlook/Apple)*, *Aan de slag als freelancer*. Elke app-pagina kan met een ?-icoon naar het relevante artikel linken.
- SEO: nette titles/meta per pagina + `vite-plugin-sitemap`. Een aparte statische marketing-site is een latere optimalisatie; de router is er klaar voor omdat marketing al een losse module is.

---

## 8. Onboarding — in een paar klikken

**Opdrachtgever (doel: < 3 minuten tot in de app):**

1. Prijzenpagina → *Gratis proberen* (1 klik)
2. Eén formulier: bedrijfsnaam, voor-/achternaam, e-mail, wachtwoord (1 scherm — KvK/BTW komen pas in de wizard, niet hier: minder frictie)
3. E-mail bevestigen (1 klik in mail)
4. Stripe Checkout: plan staat klaar, iDEAL/SEPA/kaart, **promotiecode-veld voor pilotcodes** (1 scherm)
5. Setup-wizard in de app: KvK/BTW + logo (kan overslaan) → "Maak je eerste project" CTA

**Freelancer:** naam/e-mail/wachtwoord → bevestigen → wizard (skills, tarief, beschikbaarheid, foto) → klaar. Geen betaalstap.

**Personeel/crew:** ontvangt mail-link → naam + wachtwoord instellen → staat direct in het team. Twee klikken.

**Uitgenodigde freelancer zonder account:** de uitnodigingsmail linkt naar `/reactie/:token`; de pagina toont het project en de gevraagde dagen *vóór* registratie, met "reageer" → mini-registratie (naam/wachtwoord) → response direct gekoppeld. Dit is cruciaal voor de pilot: de eerste freelancers komen bínnen via een uitnodiging, niet via de homepage.

---

## 9. Beslissingen & bewaking

1. Geen tabel aanmaken vóór de module die hem gebruikt gebouwd wordt.
2. Geen JSONB voor dingen die je wilt queryen (shifts, agenda, beschikbaarheid).
3. Eén bron van waarheid: agenda = view op shifts; uren = velden op de shift; pilotcodes = Stripe.
4. Elke fase eindigt met een werkende demo en een git-tag (`m1-billing`, `m4-team`, …).
5. Bij elke afgeronde fase wordt dít document bijgewerkt (fase afvinken, afwijkingen noteren).
6. Nieuwe feature-ideeën tijdens het bouwen → §3.12 backlog, niet de huidige fase in.

### Progress

| Fase | Status |
|---|---|
| M0 Fundament | ⬜ |
| M1 Marketing + Billing | ⬜ |
| M2 Organisatie & profielen | ⬜ |
| M3 Projecten | ⬜ |
| M4 Team & uitnodigen | ⬜ |
| M5 Responses | ⬜ |
| M6 Planning & activeren | ⬜ |
| M7 Agenda & sync (feed + busy-import) | ⬜ |
| M8 Learn + pilotpolish → **PILOT** | ⬜ |

---

*Volgende stap na akkoord: M0 — repo + Supabase-schema (identity) + core/ui + auth.*
