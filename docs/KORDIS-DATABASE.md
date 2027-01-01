# KORDIS-DATABASE

**Versie:** 2.1 (concept) | **Datum:** 19-12-2026 | **Status:** ter beoordeling | **Nodig voor:** M0

*Wijzigingen t.o.v. 2.0: de veertien aanvullingen uit `paginas/01-open-punten.md` hoofdstuk 4, en drie dingen die we bij het verwerken vonden. Nieuw: instellingen (3.7), aanmeldingen van de site en de nieuwsbrief (3.8), meekijken door Kordis (3.9), het land van vestiging met het soort registratienummer (3.2), de uren en de termijn van de zzp'er (3.2 en 9.1), de bedenktijd bij het verwijderen van een account (3.2). Gewijzigd: een toeslag is een percentage of een vast bedrag (5.9), een antwoord op een uitvraag draagt de datum tot wanneer het geldt (5.10), `network_availability` geeft per dag ja of nee en telt vaste regels, uren en toegezegde dagen mee (9.1), `chain_for_booking` zegt of een schakel een vastgelegd dossier heeft (10.4), het telefoonnummer op de kaart (10.8), een eis toevoegen aan een rol na het uitnodigen (6.1), de termijn van de snelle route en de reactietermijn komen uit de instellingen (5.2 en 5.9), accepteren en antwoorden kan alleen met een sessie (12.2). Hernoemd: `kvk_number` en `kvk_verified_at` heten `registration_number` en `registration_verified_at`, en `verify-kvk` heet `verify-registration`. Gevonden bij het verwerken: een bedrijf heeft precies een eigenaar en dat was niet afgedwongen (3.2), de periode van een rol was na het uitnodigen nog te wijzigen (6.1), en een dagprijs zonder uren werd niet geweigerd (5.9).*

*Wijzigingen t.o.v. 1.5: het schema volgt KORDIS-FLOWS 0.11, KORDIS-MASTERPLAN 3.1 en KORDIS-DOSSIER 0.3. Nieuw: het netwerk als eigen tabel met delen van het paspoort per bedrijf (5.8), afspraken als eigen set los van de boeking, met de vaste afspraak en het spoor van wie wat voorstelde (5.9), de uitvraag (5.10), rollen van het bedrijf en rollen op een project in plaats van vakgebieden en functieprofielen (6.1), antwoorden per rol naast antwoorden per dossier (6.1 en 6.3), meer rollen per boeking (5.2), controlevragen en Zelf nagaan bij de landenregels (hoofdstuk 8), berichten en meldingen (9.2 en 9.3), akkoord op voorwaarden (3.6). Gewijzigd: de boeking heeft geen tarief en geen functieprofiel meer, een dossier kan na intrekken opnieuw worden gemaakt, de gratis teller geldt voor alle dossiers van een zzp'er die inhuurt, modules zijn pas openbaar als ze er zijn, registreren kan op uitnodiging voor de pilot. Vervallen: `disciplines`, `discipline_certificates`, `role_profiles`, `role_profile_certificates`, `role_profile_question_hints`, `profiles.shares_passport_with_network`, de tariefkolommen op `bookings`.*

*Eerdere wijzigingen staan in versie 1.5.*

Dit document is het databaseschema van de kern van Kordis: elke tabel, elk enum, elke RLS-policy, de storage-buckets, de edge functions en de volgorde waarin het gebouwd wordt. Het is bedoeld om regel voor regel over te nemen in migratiebestanden. De SQL hieronder is uitvoerbaar, niet illustratief.

Drie documenten zijn hierop leidend: **KORDIS-MASTERPLAN** (wat het product doet en welke principes bindend zijn), **KORDIS-FLOWS** (hoe gebruikers erdoorheen lopen) en **KORDIS-DOSSIER** (de inhoud van de vragen, de rollen en de documenten). De statuswoorden komen uit **KORDIS-DESIGN 7.2**.

**Wat hier wel en niet in staat.** Dit is de kern: Mensen en dossiers. De tabellen van de zeven modules staan er niet in. Die komen als aanvulling op dit document wanneer de paginadocumenten van een module er zijn. Wel is de kern zo opgezet dat de modules erop passen. Hoofdstuk 14 zegt wat daarvoor is voorbereid.

Verwijzingen naar PAGES en COMPONENTS wijzen naar de oude versies. Die documenten worden opnieuw gemaakt.

**Hoe dit document is gecontroleerd.** De SQL van versie 2.1 is op 19-12-2026 uitgevoerd op PostgreSQL 16, met eenvoudige vervangers voor de onderdelen van Supabase (`auth.uid()`, `auth.users`, `storage.objects` en de rollen `anon` en `authenticated`). Daarvoor is alle SQL uit dit document overgenomen in bestanden, in de volgorde van afhankelijkheid: eerst de tabellen, dan de functies, dan de policies, de triggers en storage. Alles draait, op de drie voorbeeldfragmenten in hoofdstuk 1 na, die geen losse opdrachten zijn. Daarna is een test gedraaid die als zeven personen inlogt (eigenaar, planner, projectleider, medewerker, twee zzp'ers en een buitenstaander) en 206 regels controleert: wie wat leest, wie wat mag maken, het netwerk en de kaarten, de afspraken, de keten, het dossier met twee rollen, de uitvraag, de beschikbaarheid per dag, de nieuwe tabellen, opzeggen en de audit. Alle 206 slagen. Als tegenproef zijn drie beschermingen bewust weggehaald, en de test meldde dat met negen fouten.

De test van 2.0, met 112 regels, was in dit gesprek niet meer beschikbaar en is opnieuw opgezet. De nieuwe test dekt dezelfde onderwerpen en de aanvullingen van 2.1. Hij staat in het project als `claude/KORDIS-DATABASE-TEST.sql`.

Wat daarmee niet is getest: de edge functions (die zijn nog niet geschreven), Supabase zelf, de volgorde per migratiebestand uit hoofdstuk 13, en de snelheid bij veel rijen.

---

## 1. Conventies

*Wat dit is: de regels die voor elke tabel in dit document gelden, zodat ze niet bij elke tabel herhaald hoeven te worden.*

### 1.1 Naamgeving en taal

Het schema is volledig **Engels**, tabellen, kolommen, enumwaarden, functies. De interface is Nederlands; de vertaling van enumwaarden naar de woorden uit DESIGN 7.2 gebeurt op één plek in de UI-laag (`src/core/i18n/status.ts`). Dat houdt de deur open voor een Engelse interface zonder datamigratie.

- Tabellen: meervoud, `snake_case`, `bookings`, `profile_certificates`
- Koppeltabellen: beide namen, enkelvoud eerst, `org_members`
- Foreign keys: `<enkelvoud>_id`, `booking_id`, `hiring_org_id`
- Booleans: `is_` of `can_`, `is_active`, `can_supply_crew`
- Tijdstempels: `_at`, `created_at`, `signed_at`, `last_checked_at`
- Enums: `<entiteit>_<soort>`, `booking_state`, `dossier_outcome`

### 1.2 Elke tabel krijgt

```sql
id          uuid primary key default gen_random_uuid()
created_at  timestamptz not null default now()
updated_at  timestamptz not null default now()
```

`timestamptz`, nooit `timestamp`, de sector werkt door heel Europa en een A1-termijn die op de verkeerde dag verstrijkt is een echte fout. Alles wordt in UTC opgeslagen en in de UI omgezet naar de tijdzone van de gebruiker.

### 1.3 Vertaalbare kolommen

De interface start in het Nederlands en groeit naar Engels, Duits en Spaans. Om te voorkomen dat dat later een gang langs elke tabel wordt, dragen **alle vertaalbare kolommen vanaf dag één een taalobject** in plaats van een taalsuffix:

```sql
name jsonb not null   -- {"nl": "Heftruck", "en": "Forklift", "de": "Gabelstapler"}
```

Dat past bij hoe deze data gebruikt wordt: kleine volumes, altijd in hun geheel opgehaald, nooit gefilterd op tekst.

```sql
create or replace function t(field jsonb, locale text default 'nl')
returns text language sql immutable as $$
  select coalesce(field ->> locale, field ->> 'nl')
$$;
```

Een ontbrekende vertaling valt terug op het Nederlands. Beter een Nederlandse term dan een lege cel.

**Wat wel een taalobject krijgt:** referentiedata die Kordis levert: sectoren, voorbeeldrollen, soorten certificaten, modules, checklistvragen met hun antwoordopties en voorbeelden, landenregels en controlevragen, namen van sjablonen.

**Wat `text` blijft:** alles wat een gebruiker zelf invoert: projectnamen, namen van rollen, toelichtingen, notities, adressen, bedrijfsnamen. Die worden nooit vertaald.

**De juridische grens.** De checklistvragen zijn een weergave van Nederlands belastingrecht. Een vertaling is een **hulpvertaling en geen juridisch equivalent**: het dossier wordt beoordeeld naar Nederlands recht en de Nederlandse formulering is bindend. In het vastgelegde dossier, de opdrachtbevestiging en de pdf-export staat daarom altijd de Nederlandse tekst; een vertaling mag ernaast staan, nooit in plaats van. `dossiers.snapshot` bevat om die reden uitsluitend de Nederlandse formulering.

### 1.4 Verwijderen

Er wordt niets hard verwijderd wat onderdeel van een dossier is of was. Drie niveaus:

| Niveau | Hoe | Waar |
|---|---|---|
| **Onwijzigbaar** | Geen `DELETE`, geen `UPDATE` na vastleggen | Dossiers, antwoorden, handtekeningen, audit |
| **Archiveren** | `archived_at timestamptz` | Projecten, boekingen, certificaten |
| **Echt weg** | `DELETE` | Concepten die nooit verstuurd zijn, uitnodigingen |

**Een vastgelegde uitzondering (2.18).** Na het verwijderen van een account (3.2) houdt `audit_log` de gebeurtenis bij zijn certificaten en zijn intake, maar `before` en `after` worden leeg. Alleen `delete_account_data` doet dat, via `claim_account_deletions`. Een latere bescherming op `audit_log` moet die functie doorlaten.

### 1.5 Triggers, bewust minimaal

Er zijn precies **drie** soorten trigger in dit schema, met twee uitzonderingen voor integriteit (5.3 en 6.4):

1. `set_updated_at()`, op elke tabel met `updated_at`
2. `write_audit()`, op de tabellen die in de dossier-export horen
3. een signaal zonder inhoud (10.5 en 12.3), sinds stap 3.5: bij een nieuwe melding, een nieuwe handtekening en een verzoek om te tekenen dat verandert. De trigger stuurt alleen dat er iets gebeurde en doet verder niets. Een melding wordt op tientallen plekken geschreven, in databasefuncties; een trigger is de enige plek die ze allemaal ziet

**Notificaties, e-mails en afgeleide statussen komen nooit uit een trigger.** Die horen in de applicatielaag of in een edge function. Triggerlogica is onzichtbaar tijdens debuggen, moeilijk te testen en zorgt ervoor dat één insert in de UI drie onverwachte dingen doet. Waar in oudere iteraties een trigger stond die via `auth.users` moest joinen, is dat nu een expliciete functieaanroep vanuit de applicatie.

```sql
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;
```

Elke migratie hangt deze trigger aan haar eigen tabellen met een `updated_at`: `create trigger set_updated_at before update on <tabel> for each row execute function set_updated_at()`.

### 1.6 Versie-vastheid

Principe 3 uit het masterplan: alles wat beoordeelt is versie-vast. Concreet betekent dat vier versietabellen, `checklist_versions`, `intake_versions`, `country_rules`, `legal_thresholds`, waarbij een record **nooit** wordt bijgewerkt. Een wetswijziging maakt een nieuwe versie; bestaande dossiers blijven wijzen naar de versie die gold op het moment van vastleggen.

Elke versietabel draagt dezelfde vier kolommen:

```sql
version        text not null,           -- '2027.1', '3.0'
source_url     text,                    -- officiële bron
source_note    text,                    -- welk document, welke paragraaf
last_checked_at date not null           -- wanneer wij het voor het laatst nakeken
```

Die vier kolommen zijn niet administratief maar de kern van de abonnementswaarde, ze verschijnen letterlijk in de UI als het bronvermeldingspatroon uit DESIGN 4.11.

---

## 2. Enums

*Wat dit is: het statusvocabulaire uit KORDIS-DESIGN 7.2, vertaald naar het schema. Deze woorden liggen vast. Een nieuwe status toevoegen is een documentwijziging, geen implementatiedetail.*

```sql
-- Identiteit
create type org_kind as enum ('company', 'sole_trader');
create type org_role as enum ('owner', 'planner', 'project_lead', 'employee', 'crew');

-- Uitkomst: de enige plek waar groen, oranje en rood vandaan komen
create type dossier_outcome as enum ('independent', 'attention', 'doubt');
-- UI: Zelfstandig, Aandachtspunten, Twijfel

-- Proces
create type dossier_state    as enum ('draft', 'locked', 'withdrawn');
create type booking_state    as enum ('draft', 'sent', 'accepted', 'declined', 'cancelled');
create type agreement_state  as enum ('draft', 'awaiting_signature', 'signed', 'withdrawn');
create type document_state   as enum ('added', 'awaiting_signature', 'signed');
create type crew_request_state as enum ('new', 'viewed', 'assigned', 'declined', 'expired', 'cancelled');

-- Netwerk, afspraken en uitvraag
create type connection_state         as enum ('invited', 'active', 'ended');
create type standing_agreement_state as enum ('draft', 'proposed', 'awaiting_signature', 'signed', 'ended');
create type inquiry_state            as enum ('draft', 'sent', 'closed', 'cancelled');

-- Termijn
create type foreign_item_state as enum ('not_required', 'to_submit', 'submitted', 'overdue', 'self_check');

-- Keten
create type chain_kind as enum ('direct', 'subcontract');
```

**Nieuw in 2.0:** `connection_state`, `standing_agreement_state`, `inquiry_state`, en de waarde `self_check` bij `foreign_item_state`. Die laatste is het Zelf nagaan uit KORDIS-DOSSIER 9.1, dat in 1.5 geen plek in het schema had. De woorden die de interface hierbij toont, moeten nog in KORDIS-DESIGN 7.2 worden opgenomen.

**Wat bewust geen enum is:** de status van een certificaat en van een intake. Die volgen uit een datum (`valid_until`, `filled_at`) en worden berekend, niet opgeslagen. Anders heb je een nachtelijke job nodig die statussen bijwerkt en een venster waarin de database liegt.

**Ook geen enum:** de modules. Die staan in een lookup-tabel (3.4), omdat een nieuwe module dan geen migratie op een enumtype vraagt. Hetzelfde geldt voor kleine keuzelijsten die alleen in een tabel voorkomen, zoals de eenheid van een prijs. Die zijn `text` met een check.

**`crew_request_state`** hoort bij `crew_requests` (15.10, migratie 0071). `cancelled` kwam erbij: het bedrijf trok de aanvraag in. De andere standen van Planning zijn tekst met een check, in hun eigen tabel (15.1 tot en met 15.10).

**Een boeking die vervalt heeft geen eigen status per kant.** Trekt de zzp'er zich terug of annuleert het bedrijf, dan is de boeking `cancelled`. Wie het deed en waarom staat in `cancelled_by_side` en `cancel_reason` (5.2).

---

---

## 3. Identiteit

*Wat dit is: wie er in het systeem zit en waar iemand bij hoort. Het fundament onder elke RLS-policy in hoofdstuk 10.*

### 3.1 Het uitgangspunt

Twee soorten record, met rollen ertussen:

- **`profiles`**, de persoon. Zijn werk-paspoort hangt hieraan en reist met hem mee naar elke opdrachtgever.
- **`organizations`**, de onderneming. KvK, btw, verzekeringen, Waadi-registratie, abonnement.

**Iedere zelfstandige partij krijgt bij registratie een organisatie**, een zzp'er met `kind = 'sole_trader'`, een bedrijf met `kind = 'company'`. Niet voorwaardelijk en niet later: een zzp'er heeft een KvK-nummer, een btw-nummer en een AVB vanaf het moment dat hij bestaat, lang voordat hij ooit zelf iemand inhuurt.

Wie er géén krijgt: personeel, crew en vrijwilligers. Zij hebben geen KvK, geen btw-nummer en geen eigen aansprakelijkheidsverzekering, dat is precies wat hen werknemer maakt. Een leeg organisatierecord voor hen zou ruis zijn.

**De grens ligt dus bij "is een onderneming", niet bij "huurt in".** Die grens loopt gelijk met de fiscale werkelijkheid en is daarmee de stabielste die er is. Elk profiel heeft óf één eigen onderneming, óf lidmaatschap bij die van een ander, nooit iets ertussenin.

Wordt een werknemer later zzp'er, dan is dat een insert, geen migratie: zijn profiel en werk-paspoort blijven staan waar ze staan.

In de interface van een zzp'er komt het woord "organisatie" nooit voor; zijn bedrijfsgegevens staan onder Instellingen, Mijn onderneming. Het record bestaat vanaf dag één, de gebruiker merkt het pas wanneer hij het nodig heeft.

Dit bespaart het alternatief, twee nullable kolommen voor de inhurende partij, en daarmee een tak in elke query en elke policy. Belangrijker nog: een zzp'er die zelf mensen gaat inhuren zet een vlag aan op een onderneming die er al staat (3.4). Dat is geen tweede account en geen datamigratie. Er zijn twee startpunten, zzp'er en bedrijf, en dit is de stap omhoog (MASTERPLAN 3.1).

### 3.2 Tabellen

```sql
create table sectors (
  key        text primary key,            -- 'events'
  name       jsonb not null,
  sort_order smallint not null default 0,
  is_active  boolean not null default true
);

create table organizations (
  id              uuid primary key default gen_random_uuid(),
  kind            org_kind not null default 'company',
  name            text not null,
  legal_name      text,
  registration_kind text not null default 'kvk'
                  check (registration_kind in ('kvk', 'kbo', 'ust_id', 'tax_number', 'other')),
  registration_number      text,
  registration_verified_at timestamptz,
  trade_register_number    text,                     -- Handelsregister, niet verplicht
  vat_number      text,
  sector_key      text not null default 'events' references sectors(key),
  lending_status  text not null default 'none'
                  check (lending_status in ('none', 'registered', 'applied', 'admitted', 'exempt')),
                                                     -- eigen opgave, zie KORDIS-DOSSIER 7.4
  address_line    text,
  postal_code     text,
  city            text,
  country_code    char(2) not null default 'NL',     -- het land van vestiging
  can_host_projects boolean not null default false,  -- huurt in: een bedrijf vanaf de start,
                                                     -- een zzp'er na Zelf mensen inhuren
  can_supply_crew   boolean not null default false,  -- voorbereiding op Planning (fase MP)
  free_dossiers_used smallint not null default 0,    -- eenmalige teller voor een zzp'er die inhuurt, max 10
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint organizations_registration_matches_country check (
    case country_code
      when 'NL' then registration_kind = 'kvk'
      when 'BE' then registration_kind = 'kbo'
      when 'DE' then registration_kind in ('ust_id', 'tax_number')
      else registration_kind = 'other'
    end
  )
);

create index on organizations (registration_kind, registration_number);

create table profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  first_name   text not null,
  last_name    text not null,
  email        text not null,
  phone        text,
  avatar_url   text,
  date_of_birth date,                                -- nodig voor A1-aanvragen
  nationality  char(2),
  locale       text not null default 'nl' check (locale in ('nl', 'en', 'de')),
  is_available_for_work boolean not null default true,
  busy_from_hours numeric(4,2) not null default 0    -- vanaf hoeveel bezette uren op een dag hij bezet is (9.1)
                  check (busy_from_hours >= 0 and busy_from_hours <= 24),
  hold_days    smallint not null default 14          -- hoe lang een ja op een uitvraag hooguit geldt (5.10)
               check (hold_days between 1 and 60),
  deletion_requested_at timestamptz,
  deletion_due_at       timestamptz,                 -- het einde van de bedenktijd
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  check ((deletion_requested_at is null) = (deletion_due_at is null))
);

create table org_members (
  id         uuid primary key default gen_random_uuid(),
  org_id     uuid not null references organizations(id) on delete cascade,
  profile_id uuid not null references profiles(id) on delete cascade,
  role       org_role not null,
  is_active  boolean not null default true,
  invited_at timestamptz,
  joined_at  timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (org_id, profile_id)
);

create index on org_members (profile_id) where is_active;
create unique index org_members_one_owner on org_members (org_id) where role = 'owner' and is_active;
```

`profiles.id` verwijst rechtstreeks naar `auth.users(id)`. Dat is bewust: het scheelt een join in elke policy. Een profiel bestaat pas na registratie. Er is geen los profiel zonder account.

**Wat anderen van een profiel of onderneming zien is een kaart, niet de rij.** In `profiles` staan geboortedatum en nationaliteit, in `organizations` adres en interne tellers. Die tabellen zijn alleen leesbaar voor de persoon zelf en voor de eigen leden. Wie een naam bij een boeking nodig heeft, leest de views `profile_cards` en `org_cards` (10.8).

Wat er in 2.0 is veranderd:

- **`sectors`** is nieuw. Een sector bepaalt welke voorbeeldrollen en welke voorbeelden bij de vragen een onderneming krijgt (6.1). Er is er nu een: evenementen.
- **`lending_status` kent ook `applied`.** In 2027 vraagt een uitlener zijn toelating aan, de plicht geldt vanaf 2028 (KORDIS-DOSSIER 7.4).
- **`free_dossiers_used`** heette `free_subdossiers_used`. De eerste tien dossiers van een zzp'er die inhuurt zijn gratis, niet alleen die in een keten.
- **`profiles.locale`** is de taal van de app en de mails voor deze persoon.
- **`shares_passport_with_network` is weg.** Delen gaat per bedrijf en staat op de relatie (5.8).

Wat er in 2.1 is veranderd:

**Het land van vestiging bepaalt welk registratienummer we vragen.** `country_code` is het land van vestiging. Een Belgische of Duitse onderneming kan meedoen.

| Land | `registration_kind` | Wat het is | Controle |
|---|---|---|---|
| Nederland | `kvk` | KvK-nummer | op de achtergrond, door `verify-registration` |
| Belgie | `kbo` | ondernemingsnummer | geen bij de start |
| Duitsland | `ust_id` of `tax_number` | btw-nummer (USt-IdNr), of het Steuernummer als dat er niet is | geen bij de start |
| Een ander land | `other` | het eigen registratienummer | geen |

- **De tabel weigert een nummer dat niet bij het land past.** De check `organizations_registration_matches_country` dwingt de tabel hierboven af.
- **`registration_verified_at` blijft leeg tot wij een nummer bij de bron hebben nagekeken.** Bij een Belgisch of Duits nummer dus voorlopig altijd.
- **`trade_register_number`** is het nummer in het Handelsregister. Een Duitse eenmanszaak staat daar vaak niet in, dus het is nooit verplicht.
- **De eigenaar wijzigt het land en het nummer niet rechtstreeks.** Dat loopt via `update-registration` (hoofdstuk 12), die het soort nummer bij het land zet en de controle opnieuw start.
- **Vanaf stap 0.9 (migratie 0017)** staan er ook `trade_name`, `business_email`, `business_phone`, `signer_name` en `signer_title`, die de eigenaar zelf wijzigt, en `registration_checked_at`, de laatste controle bij de bron, een keer per dag. De functies `registration_update`, `registration_check_start`, `registration_check_cancel` en `registration_verified` zijn alleen voor de service role (ARCHITECTUUR 3.43).
- **Het dossier zegt bij een buitenlandse partij dat het kader Nederlands is.** `lock-dossier` neemt het land van beide partijen op in de snapshot (6.3).

**Een bedrijf heeft een eigenaar.** In 2.0 stond dat nergens afgedwongen: een eigenaar kon een collega ook eigenaar maken. De index `org_members_one_owner` staat er nu een toe. Overdragen is een handeling, in een functie:

```sql
create or replace function transfer_ownership(target_org uuid, new_owner uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not has_org_role(target_org, array['owner']::org_role[]) or new_owner = auth.uid() then
    raise exception 'Not allowed to transfer this organisation';
  end if;
  if not exists (select 1 from org_members
                  where org_id = target_org and profile_id = new_owner and is_active) then
    raise exception 'The new owner must be an active member';
  end if;
  update org_members set role = 'planner'
   where org_id = target_org and profile_id = auth.uid();
  update org_members set role = 'owner'
   where org_id = target_org and profile_id = new_owner;
end $$;
```

De oude eigenaar wordt planner. Wil hij weg, dan haalt de nieuwe eigenaar hem daarna uit het team.

**Beheerders (stap B.9, migratie 0027).** `admin_admins`, `admin_add_admin` en `admin_remove_admin`, alleen voor de beheerder met de code. Jezelf weghalen kan niet, en er blijft altijd een beheerder. Elke wijziging staat in `audit_log` (ARCHITECTUUR 3.54).

**De nieuwsbrief in het beheer (stap B.8, migratie 0026).** `admin_newsletter` en `admin_newsletter_counts` lezen voor de beheerder met de code. `purge_expired()` haalt een afgemeld adres dertig dagen na het afmelden weg, en een nooit bevestigd adres dertig dagen na de aanvraag, met zijn tokens (ARCHITECTUUR 3.53).

**Fouten in de app lezen (stap B.7, migratie 0025).** `admin_errors(p_block, p_before, p_reference, p_days)` geeft de beheerder met de code de laatste fouten, een kenmerk of de fouten die het vaakst voorkomen. Alleen de kolommen van `client_errors`, nooit een persoon (ARCHITECTUUR 3.52).

**Het team beheren loopt via functies (stap 0.10, migratie 0018).** Het recht om `org_members` rechtstreeks te wijzigen is terug, en de policy `org_members_update` is weg. `team_members(org)` en `team_invites(org)` geven de eigenaar zijn team met naam, adres, laatst ingelogd en het aantal eigen projecten van een projectleider, en de open uitnodigingen. `set_member_role` wijzigt een rol (nooit naar of van eigenaar, niet de eigen rol) en zet een melding `member_role_changed`. `remove_member` zet een lid op niet actief; wat hij deed, blijft staan. `revoke_org_invite` trekt een open uitnodiging in. Alleen voor ingelogde gebruikers, en de functies kijken zelf na dat de aanroeper de eigenaar is (ARCHITECTUUR 3.44).

**De zzp'er stelt twee dingen in op zijn profiel.** `busy_from_hours` is het aantal bezette uren op een dag vanaf waar hij geen andere klus meer aanneemt. Nul betekent: elke klus maakt de dag bezet (9.1). `hold_days` is hoe lang een ja op een uitvraag hooguit geldt, standaard veertien dagen (5.10).

**Een account verwijderen heeft een bedenktijd.** `request-account-deletion` zet `deletion_requested_at` en `deletion_due_at`. De bedenktijd is veertien dagen en staat in de instellingen (3.7). Twee functies horen erbij: wat er eerst moet gebeuren, en Toch niet.

```sql
create or replace function deletion_blockers()
returns text[] language sql stable security definer set search_path = public as $$
  select array_remove(array[
    case when exists (
           select 1 from bookings b
            where b.worker_profile_id = auth.uid()
              and b.state in ('sent', 'accepted')
              and b.ends_on >= current_date)
         then 'running_job' end,
    case when exists (
           select 1 from bookings b
             join org_members m on m.org_id = b.hiring_org_id
            where m.profile_id = auth.uid() and m.is_active and m.role = 'owner'
              and b.state in ('sent', 'accepted')
              and b.ends_on >= current_date)
         then 'open_hiring' end,
    case when exists (
           select 1 from org_members m
             join organizations o on o.id = m.org_id
            where m.profile_id = auth.uid() and m.is_active and m.role = 'owner'
              and o.kind = 'company'
              and (has_entitlement(o.id, 'core')
                   or exists (select 1 from org_members other
                               where other.org_id = o.id and other.is_active
                                 and other.profile_id <> auth.uid())))
         then 'company_owner' end
  ], null)
$$;

create or replace function cancel_account_deletion()
returns void language plpgsql security definer set search_path = public as $$
begin
  update profiles
     set deletion_requested_at = null, deletion_due_at = null
   where id = auth.uid() and deletion_requested_at is not null;
  if not found then
    raise exception 'No deletion was requested';
  end if;
end $$;
```

- **Een lege lijst betekent dat verwijderen kan.** `running_job` is een klus die nog loopt of waarop hij nog moet reageren. `open_hiring` is hetzelfde van de kant van wie inhuurt. `company_owner` is een bedrijf waarvan hij eigenaar is en dat nog een recht of collega's heeft: eerst overdragen of opzeggen.
- **`request-account-deletion` weigert zolang de lijst niet leeg is.**
- **Wat er na de bedenktijd weg gaat en wat blijft**, staat in `paginas/H07-gegevens-en-privacy.md` en bij `process-account-deletions` (hoofdstuk 12). Wat er met de naam in een dossier gebeurt, is een vraag voor de jurist.
- **Sinds 2.18 (migratie 0059).** `deletion_blockers_for(persoon)` geeft per ding de code, het aantal en bij een bedrijf de naam; `deletion_blockers()` is daarop gebouwd. `request_account_deletion_as` zet `deletion_due_at` op 00:00 in Nederland, veertien dagen na de Nederlandse vandaag. `claim_account_deletions` neemt elke nacht wie aan de beurt is en niets meer eerst moet: `delete_account_data` haalt weg wat alleen van hem is, beëindigt zijn relaties, vaste afspraken en toestemmingen, maakt zijn lidmaatschappen inactief en houdt het profiel met de naam, met het e-mailadres `{id}@verwijderd.invalid`. Dan staat `deleted_at` (stap `close`): de functie haalt de bestanden weg, sluit het account bij GoTrue en zegt het met `account_login_closed` (`deletion_login_closed_at`). Een nacht later, als een toegangstoken zeker verlopen is, doet `delete_account_data` zijn werk opnieuw voor wat er nog bijkwam, en zegt `finish_account_deletion` dat het af is (stap `finish`, `deletion_finished_at`). Het oude adres blijft tot dan in `deletion_mail_to`, voor de laatste mail. Wat zijn eenmanszaak, of een bedrijf waarin niemand anders meer zit, met anderen had, eindigt ook. `cancel_account_deletion` kan tot `deleted_at`. `sync_profile_email` slaat een verwijderd profiel over. Een verwijderd profiel staat niet meer bij inhuren en krijgt geen verzoek om te tekenen meer (ARCHITECTUUR 3.80).

### 3.3 Registratie

Een edge function (`register-account`, hoofdstuk 12) doet dit in een transactie, met de databasefunctie `register_account` (migratie 0013), omdat de volgorde uitmaakt:

1. `profiles` aanmaken vanuit `auth.users`
2. `organizations` aanmaken, voor iedere zelfstandige partij (3.1), met het land van vestiging en het registratienummer dat daarbij hoort (3.2). Bij een bedrijf staat `can_host_projects` op true, bij een zzp'er op false
3. `org_members` met `role = 'owner'`
4. Bij een bedrijf: het recht op de kern in `org_entitlements`. Bij een zzp'er niets: wat gratis is, vraagt geen recht
5. Het akkoord op de voorwaarden en de privacyverklaring in `legal_acceptances` (3.6)

Bewust geen databasetrigger op `auth.users`. Die is onzichtbaar, moeilijk te testen en breekt zodra er een veld bij komt.

**Tijdens de besloten pilot is registreren alleen mogelijk met een uitnodiging** (MASTERPLAN 7.3). `register-account` leest de instelling `REGISTRATION_MODE` van de functie. Staat die op `invite_only`, dan vraagt hij een geldig token:

| Wie | Token |
|---|---|
| Een pilotbedrijf | `pilot_invite`, door ons verstuurd |
| Een collega van een bedrijf | `org_invite` |
| Een zzp'er die voor een klus wordt uitgenodigd | `booking_invite` |
| Een zzp'er of bedrijf bij het kennismaken | `intro_invite` |

`registration_invite_check` zegt bij een token voor welk adres en welke soort account hij is (Pascal 21-12, ARCHITECTUUR 3.65). Een uitnodiging voor de pilot neemt de soort van de aanmelding mee: zzp'er geeft een zzp-account, bedrijf of allebei een bedrijf. Een uitnodiging om kennis te maken van een bedrijf aan een persoon geeft een zzp-account, zolang de relatie nog wacht. Registreren met die uitnodiging neemt hem meteen aan (`accept_connection`); het token van de pilot wordt bij registreren gebruikt, dat van de kennismaking bij het aannemen. Ook de link van een klus die een bedrijf aan een adres stuurde geeft een zzp-account, zolang de klus op antwoord wacht (migratie 0061, ARCHITECTUUR 3.81); die link blijft, want hij neemt de klus daarna zelf aan op F4.

Een pilotbedrijf krijgt het recht op de kern met `source = 'pilot'` en `valid_until = '2027-09-30'`: op 1 oktober 2027 loopt het recht af, zonder stilzwijgende overgang naar betalen. Lezen en exporteren blijft (3.4). Na de pilot gaat de instelling op `open` en schrijft de webhook van Stripe de rechten.

### 3.4 Modules en abonnement

```sql
create table modules (
  key          text primary key,          -- 'core', 'hours', 'equipment', ...
  name           jsonb not null,        -- {"nl": "...", "en": "..."}
  description    jsonb,
  monthly_price_cents integer not null,
  is_available boolean not null default false,  -- te gebruiken
  is_public    boolean not null default false,  -- zichtbaar op de site en bij Modules en abonnement
  sort_order   smallint not null default 0
);

create table core_tiers (                -- sinds 30-12, migratie 0116
  key                 text primary key check (key in ('small', 'medium', 'large')),
  max_people          integer check (max_people is null or max_people > 0),  -- null: de bovenste trede
  monthly_price_cents integer not null check (monthly_price_cents > 0),
  sort_order          integer not null unique
);

create table org_entitlements (
  id           uuid primary key default gen_random_uuid(),
  org_id       uuid not null references organizations(id) on delete cascade,
  module_key   text not null references modules(key),
  is_active    boolean not null default true,
  source       text not null default 'subscription'
               check (source in ('subscription', 'pilot', 'free')),
  valid_until  date,                                  -- een pilot loopt af
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (org_id, module_key)
);

create table subscriptions (
  id                     uuid primary key default gen_random_uuid(),
  org_id                 uuid not null references organizations(id) on delete cascade,
  stripe_customer_id     text,
  stripe_subscription_id text,
  status                 text not null,   -- spiegelt Stripe, geen eigen enum
  current_period_end     timestamptz,
  cancel_at_period_end   boolean not null default false,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now(),
  unique (org_id)
);
```

De drie rijen in `core_tiers`: `small` tot 10 mensen voor 2900 cent, `medium` tot 50 voor 7900, `large` daarboven voor 14900 (MASTERPLAN besluit 38). Een trede telt iedereen die in een maand op een shift staat. Iedereen leest de tabel, ook zonder sessie; niemand schrijft erin vanuit de browser, een andere prijs is een migratie. De site leest de treden, niet meer de prijs van de kern in `modules`.

De zeven rijen in `modules`: `core`, `hours`, `equipment`, `event`, `accreditation`, `ticketing`, `rental`. De kern staat er nog op 4950 cent voor de app; de prijs op de site komt uit `core_tiers`. Elke module kost 2500. Er is geen plafond (MASTERPLAN hoofdstuk 6). Ze staan in migratie `0007_modules.sql`, met de prijs van de kern en zonder `planning` sinds `0067_core_price.sql`: Planning hoort bij de kern (ARCHITECTUUR 3.88). Alleen de kern is openbaar.

- **`is_public` bewaakt wat naar buiten gaat.** De site vertelt alleen over wat er is of waar we aan bouwen. Een module wordt pas zichtbaar als de bouw begint, en pas bruikbaar (`is_available`) als hij af is. Wie niet is ingelogd, leest alleen de openbare rijen (10.7).
- **`org_entitlements` is de enige waarheid over wat een onderneming mag.** De webhook van Stripe schrijft hierin, de applicatie leest alleen hier. Een pilot werkt precies hetzelfde als een betaald abonnement.
- **Zelf mensen inhuren is geen module.** Het is de vlag `can_host_projects` op de onderneming van een zzp'er. Crew leveren hoort bij Planning, sinds 24-12 in de kern (fase MP).
- **`subscriptions.status` is `text` en geen enum.** Stripe voegt statussen toe wanneer het uitkomt.
- **Betalen wordt pas aan het einde van de pilot gebouwd.** De tabellen staan er vanaf M0, de webhook komt later (hoofdstuk 13).

Drie functies bepalen wat een onderneming mag aanmaken:

```sql
create or replace function has_entitlement(target_org uuid, module text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from org_entitlements e
     where e.org_id = target_org
       and e.module_key = module
       and e.is_active
       and (e.valid_until is null or e.valid_until >= current_date)
  )
$$;

create or replace function can_hire(target_org uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from organizations o
     where o.id = target_org
       and o.can_host_projects
       and (has_entitlement(o.id, 'core')
            or (o.kind = 'sole_trader' and o.free_dossiers_used < 10))
  )
$$;

create or replace function enable_hiring(target_org uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not has_org_role(target_org, array['owner']::org_role[]) then
    raise exception 'Not allowed to change this organisation';
  end if;
  update organizations set can_host_projects = true where id = target_org;
end $$;

-- alleen voor edge functions: telt een gratis dossier af
create or replace function use_free_dossier(target_org uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if has_entitlement(target_org, 'core') then
    return;
  end if;
  update organizations
     set free_dossiers_used = free_dossiers_used + 1
   where id = target_org and kind = 'sole_trader' and free_dossiers_used < 10;
  if not found then
    raise exception 'No free dossiers left';
  end if;
end $$;

revoke execute on function use_free_dossier(uuid) from public, anon, authenticated;
```

- **Lezen hangt nooit aan een recht, aanmaken wel.** Zegt een klant op, dan blijven zijn projecten, boekingen en vastgelegde dossiers leesbaar en te exporteren. Geen enkele leespolicy in hoofdstuk 10 kijkt naar `org_entitlements`. Een project aanmaken, een boeking maken en een uitvraag versturen vragen `can_hire`.
- **De tien gratis dossiers zijn alleen voor een zzp'er.** Een bedrijf zonder recht op de kern kan niets nieuws maken. De teller gaat omhoog bij elke boeking die de zzp'er als inhurende partij verstuurt: in `send-booking-invite`, `create-sub-booking` en `assign-inquiry`.
- **Een zzp'er zet Zelf mensen inhuren zelf aan** met `enable_hiring`. Daarna komen Projecten, Dossiers en Netwerk in zijn navigatie.
- **Vanaf stap 0.11 (migratie 0019)** loopt aanzetten via de edge function `enable-hiring` en `hiring_enable`, alleen voor de service role: het akkoord met de verwerkersovereenkomst (`dpa`, de versie van de server) en `can_host_projects` in een keer. `enable_hiring` is niet meer aan te roepen vanuit de browser. Uitzetten met `disable_hiring`, alleen voor de eigenaar van een eenmanszaak, en niet zolang er een boeking verstuurd of geaccepteerd is waar hij opdrachtgever is en die nog niet voorbij is (ARCHITECTUUR 3.45).

### 3.5 Tokens

Zes dingen in het product werken met een link in plaats van een sessie: een uitnodiging voor een organisatie, een uitnodiging voor een klus, een ondertekenverzoek, de agenda-feed, een kennismaking en een uitvraag. Daarbij komt de uitnodiging voor een pilotbedrijf. Alle tokens staan in een tabel, en die tabel is voor geen enkele client leesbaar.

```sql
create table access_tokens (
  id              uuid primary key default gen_random_uuid(),
  purpose         text not null,
  token_hash      text not null unique,  -- sha256, nooit het token zelf
  subject_id      uuid,                  -- boeking, ondertekenverzoek, profiel, relatie of
                                         -- ontvanger van een uitvraag, afhankelijk van purpose
  org_id          uuid references organizations(id) on delete cascade,
  email           text,                  -- aan wie het token is verstuurd
  payload         jsonb,                 -- bv. de rol bij een uitnodiging voor een organisatie
  expires_at      timestamptz,           -- alleen leeg bij ical_feed en newsletter_unsubscribe
  used_at         timestamptz,
  revoked_at      timestamptz,
  failed_attempts smallint not null default 0,
  created_by      uuid references profiles(id),
  created_at      timestamptz not null default now(),
  check (purpose in ('org_invite', 'booking_invite', 'signature', 'ical_feed',
                     'intro_invite', 'inquiry', 'pilot_invite',
                     'newsletter_confirm', 'newsletter_unsubscribe')),
  check (expires_at is not null or purpose in ('ical_feed', 'newsletter_unsubscribe'))
);

create index on access_tokens (purpose, subject_id);

alter table access_tokens enable row level security;
-- bewust geen enkele policy: alleen edge functions (service role) lezen en schrijven hier
```

- **Alleen de hash wordt opgeslagen.** Lekt de database, dan kan niemand met de inhoud een klus accepteren of iets ondertekenen.
- **Geen client leest deze tabel**, ook niet de eigenaar van de organisatie die de uitnodiging stuurde. De status van een uitnodiging leest hij uit de boeking, de relatie, de uitvraag of het ondertekenverzoek.
- **Een token heeft een doel.** De edge function controleert `purpose` voordat hij iets doet (12.2).
- **Een uitnodiging voor een organisatie bestaat alleen hier** tot hij is geaccepteerd. Pas dan komt er een rij in `org_members`, want die vraagt een profiel.
- **De linkpagina's zijn een patroon** (FLOWS hoofdstuk 5). Elke module voegt later een doel toe aan dezelfde tabel, geen nieuwe tabel.
- **De nieuwsbrief gebruikt dezelfde tabel**, met twee doelen: bevestigen en afmelden (3.8). De link om af te melden verloopt niet.
- **De agenda-feed (migratie 0065, stap 3.4).** Doel `ical_feed`, zonder einddatum. `subject_id` is de persoon of het project, `payload.kind` zegt welke, `created_by` wie het maakte en `email` zijn adres, zodat het verwijderen van een account het dichtzet. Een per persoon en per project per persoon; een nieuw adres zet het oude dicht. De kolom `last_used_at` zegt wanneer een agenda het voor het laatst ophaalde, hooguit elke 15 minuten bijgewerkt. `calendar_feed(p_token_hash)` geeft de klussen zonder prijs, voorwaarden of stand van een dossier, alleen aan de service role (ARCHITECTUUR 3.85).
- **Hoe lang een link geldt, staat in de instellingen** (3.7). Een klus tot de startdatum en hooguit dertig dagen, tekenen en kennismaken dertig dagen, een uitvraag tot zijn einddatum, een collega of een pilotbedrijf veertien dagen. Een herinnering gaat na drie dagen en twee dagen voor het verlopen.

### 3.6 Akkoord op voorwaarden

Wie een account maakt, gaat akkoord met de voorwaarden en de privacyverklaring. Een bedrijf gaat daarnaast akkoord met de verwerkersovereenkomst, en een pilotbedrijf met de pilotafspraak (MASTERPLAN 7.3). Dat akkoord ligt vast per versie.

```sql
create table legal_acceptances (
  id           uuid primary key default gen_random_uuid(),
  profile_id   uuid not null references profiles(id) on delete cascade,
  org_id       uuid references organizations(id) on delete cascade,  -- gevuld als iemand namens de onderneming akkoord gaat
  document_key text not null check (document_key in ('terms', 'privacy', 'dpa', 'pilot')),
  version      text not null,
  accepted_at  timestamptz not null default now(),
  ip_address   inet,
  unique (profile_id, org_id, document_key, version)
);

create index on legal_acceptances (org_id, document_key);
```

- **Een rij wordt nooit gewijzigd of verwijderd.** Een nieuwe versie van de voorwaarden is een nieuwe rij.
- **Alleen functies schrijven hier**: `register-account` bij het aanmelden en `accept-legal` bij een nieuwe versie.
- **De teksten zelf staan niet in de database.** Ze staan op de site, met hun versie.

### 3.7 Instellingen

Een paar termijnen zijn een keuze van ons en geen wet. Ze staan in een tabel en niet in de code, zodat een wijziging een rij is en geen uitrol.

```sql
create table app_settings (
  key         text primary key,
  value       jsonb not null,
  description text not null,
  updated_at  timestamptz not null default now()
);

create or replace function setting_int(setting_key text)
returns integer language sql stable security definer set search_path = public as $$
  select (value #>> '{}')::integer from app_settings where key = setting_key
$$;

alter table app_settings enable row level security;
create policy app_settings_read on app_settings
  for select to authenticated using (true);
```

| Sleutel | Waarde | Waar het voor is |
|---|---|---|
| `fast_route_max_gap_months` | 6 | de snelle route vervalt na zoveel maanden zonder klus bij dat bedrijf (5.9) |
| `booking_response_days` | 5 | de reactietermijn op een uitnodiging (5.2) |
| `inquiry_feedback_days` | 5 | de termijn waarin een bedrijf terugkoppelt op een uitvraag (5.10) |
| `account_deletion_grace_days` | 14 | de bedenktijd bij het verwijderen van een account (3.2) |
| `link_days_booking` | 30 | een link naar een klus geldt tot de startdatum en hooguit zoveel dagen |
| `link_days_signature` | 30 | een link om te tekenen |
| `link_days_intro` | 30 | een link om kennis te maken |
| `link_days_invite` | 14 | een uitnodiging voor een collega of een pilotbedrijf |
| `reminder_after_days` | 3 | de eerste herinnering |
| `reminder_before_expiry_days` | 2 | de laatste herinnering, voor het verlopen |

- **Iedere ingelogde gebruiker leest de instellingen. Vanuit de browser wijzigt niemand de tabel rechtstreeks.** De interface toont ze als standaard, de functies rekenen ermee. Sinds stap B.10 (migratie 0028) wijzigt de beheerder van Kordis met de code een waarde binnen zijn grenzen (`min_value`, `max_value`, `editable`) via `admin_set_setting`, met de oude en de nieuwe waarde in `audit_log`. De zeven bewaartermijnen staan in de privacyverklaring en zijn niet te wijzigen: een nieuwe waarde komt in een migratie, met een nieuwe versie (ARCHITECTUUR 3.55).
- **Wettelijke bedragen horen hier niet.** Die staan versie-vast in `legal_thresholds` (5.7), met hun bron.
- **De termijn waarin een zzp'er dagen vasthoudt** staat hier niet: dat is zijn eigen instelling (`profiles.hold_days`).

**Het e-mailadres (stap 0.8, migratie 0016).** `profiles.email` volgt het adres bij Supabase: de trigger `sync_profile_email` op `auth.users` zet het nieuwe adres in kleine letters zodra een wijziging is bevestigd. `cancel_email_change()` wist een wijziging die nog loopt, alleen voor wie hem aanroept, en alleen voor een ingelogde gebruiker (ARCHITECTUUR 3.42).

### 3.8 Aanmeldingen van de site

Twee tabellen voor wat een bezoeker zonder account achterlaat: de aanmelding als pilot en de inschrijving voor de nieuwsbrief. Geen van beide is een account.

```sql
create table pilot_applications (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  email         text not null,
  company_name  text,
  party_kind    text not null check (party_kind in ('company', 'sole_trader', 'both')),
  hires_per_year text check (hires_per_year in ('1-5', '6-20', '20+')),
  message       text check (length(message) <= 4000),
  locale        text not null default 'nl',
  state         text not null default 'new'
                check (state in ('new', 'contacted', 'invited', 'declined')),
  handled_note  text,
  handled_at    timestamptz,
  invite_token_id uuid references access_tokens(id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  check (party_kind <> 'sole_trader' or hires_per_year is null)
);

create index on pilot_applications (state, created_at desc);

create table newsletter_subscriptions (
  id              uuid primary key default gen_random_uuid(),
  email           text not null,
  locale          text not null default 'nl',
  source          text not null default 'blog' check (source in ('blog', 'post', 'account')),
  requested_at    timestamptz not null default now(),
  confirmed_at    timestamptz,
  confirmed_ip    inet,
  unsubscribed_at timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  check (unsubscribed_at is null or confirmed_at is not null)
);

create unique index on newsletter_subscriptions (lower(email));

alter table pilot_applications       enable row level security;
alter table newsletter_subscriptions enable row level security;
-- bewust geen enkele policy: alleen edge functions (service role) lezen en schrijven hier
```

- **De velden van de aanmelding zijn die van het formulier** (`paginas/A10a-pilotaanmelding.md`). Geen telefoonnummer. `submit-contact` schrijft de rij en verstuurt de twee mails.
- **Een vraag via Contact staat in `contact_messages`** (`paginas/A10-contact.md`, migratie 0008): naam, e-mailadres, bedrijfsnaam als die is ingevuld, de vraag, en een stand `new` of `answered`. Ook hier beveiliging aan en geen enkele regel: alleen de functies komen erbij.
- **Een aanmelding is geen account.** Nodigen wij iemand uit, dan maakt `invite-pilot` een token `pilot_invite`, zet de aanmelding op `invited` en legt het token erbij vast. Het account ontstaat pas bij het registreren (3.3).
- **Vanaf oktober 2027 is dit een gewone contactpagina.** De tabel blijft, voor wat dan binnenkomt.
- **Op de lijst van de nieuwsbrief staat iemand pas na de klik in de mail.** De drie functies in de database (`newsletter_subscribe`, `newsletter_confirm`, `newsletter_unsubscribe`, migratie `0009`) doen elke wijziging; alleen de edge functions roepen ze aan. De link om te bevestigen geldt `link_days_newsletter` dagen, standaard 7 (ARCHITECTUUR 3.29). `subscribe-newsletter` maakt de rij en een token `newsletter_confirm`. `confirm-newsletter` zet `confirmed_at` en het adres van de afzender, zodat de toestemming aantoonbaar is. Elke mail draagt een link met een token `newsletter_unsubscribe`, die met een klik `unsubscribed_at` zet.
- **Los van het account.** Er is geen verwijzing naar een profiel. Wie een account heeft, staat niet vanzelf op de lijst.
- **Geen client leest of schrijft deze tabellen**, ook niet zonder sessie. Het formulier praat met de functie.
- **De telling van bezoek staat in `page_views`** (migratie `0011`, ARCHITECTUUR 3.31): het moment, het pad, het domein van herkomst, of het de eerste pagina van een bezoek is, telefoon of computer, en bij een klik de plek van de knop. Geen adres van de verbinding, geen browser, niets dat een bezoeker herkent. Beveiliging aan en geen enkele regel: alleen `track-visit` schrijft, met de service role. Een rij gaat na `retention_days_page_views` dagen weg, standaard 395, via `purge_expired()` (migratie `0010` en `0011`).
- **Fouten in de app staan in `client_errors`** (migratie `0012`, ARCHITECTUUR 3.37): het moment, het kenmerk, de foutmelding (ten hoogste 300 tekens), de stack zonder host en query, het patroon van de pagina, de versie, de browser en telefoon of computer. Geen adres van de verbinding, geen sessie, geen echt adres van een pagina. Beveiliging aan en geen enkele regel: alleen `report-error` schrijft, met de service role. Een rij gaat na `retention_days_client_errors` dagen weg, standaard 90, via `purge_expired()`.
- **De mails van de test staan in `test_mails`** (migratie `0060`, ARCHITECTUUR 3.81): een mail aan een adres op `@kordis-proef.invalid` gaat niet naar Brevo maar hierin, met de soort, het onderwerp en de tekst, zodat de test in Playwright de link kan lezen. Een check laat alleen dat domein toe. Beveiliging aan en geen enkele regel; alleen de service role leest en schrijft. Een rij gaat na een dag weg, via `purge_test_mails()` elke nacht.

### 3.9 Meekijken door Kordis

De site belooft dat wij de inhoud niet zien, tenzij iemand daar toestemming voor geeft. Deze twee tabellen maken die belofte controleerbaar: de toestemming, en wat wij in die tijd openden.

```sql
create table support_access_grants (
  id          uuid primary key default gen_random_uuid(),
  profile_id  uuid not null references profiles(id) on delete cascade,   -- wie de toestemming gaf
  org_id      uuid references organizations(id) on delete cascade,       -- gevuld als de eigenaar namens het bedrijf toestemming gaf
  reason      text,
  granted_at  timestamptz not null default now(),
  valid_until timestamptz not null,
  revoked_at  timestamptz,
  created_at  timestamptz not null default now(),
  check (valid_until > granted_at and valid_until <= granted_at + interval '7 days')
);

create index on support_access_grants (profile_id, granted_at desc);
create index on support_access_grants (org_id, granted_at desc) where org_id is not null;

create table support_access_log (
  id            bigserial primary key,
  grant_id      uuid not null references support_access_grants(id) on delete restrict,
  opened_by     text not null,           -- wie van ons
  subject_table text not null,
  subject_id    uuid,
  occurred_at   timestamptz not null default now()
);

create index on support_access_log (grant_id, occurred_at desc);

create or replace function grant_support_access(target_org uuid default null,
                                                days integer default 7,
                                                grant_reason text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  new_id uuid;
begin
  if auth.uid() is null or days < 1 or days > 7 then
    raise exception 'Not allowed to grant access';
  end if;
  if target_org is not null and not has_org_role(target_org, array['owner']::org_role[]) then
    raise exception 'Not allowed to grant access';
  end if;
  insert into support_access_grants (profile_id, org_id, reason, valid_until)
  values (auth.uid(), target_org, grant_reason, now() + make_interval(days => days))
  returning id into new_id;
  return new_id;
end $$;

create or replace function revoke_support_access(target_grant uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  update support_access_grants
     set revoked_at = now()
   where id = target_grant
     and revoked_at is null
     and (profile_id = auth.uid()
          or (org_id is not null and has_org_role(org_id, array['owner']::org_role[])));
  if not found then
    raise exception 'Not allowed to revoke this access';
  end if;
end $$;

alter table support_access_grants enable row level security;
alter table support_access_log    enable row level security;

create policy support_access_grants_select on support_access_grants
  for select using (
    profile_id = auth.uid()
    or (org_id is not null and has_org_role(org_id, array['owner']::org_role[]))
  );
create policy support_access_log_select on support_access_log
  for select using (exists (select 1 from support_access_grants g where g.id = grant_id));
```

- **Toestemming is per keer en voor hooguit een week.** De tabel weigert een langere periode. Zo staat het ook in de pilotafspraak.
- **Een persoon geeft toestemming voor zijn eigen gegevens, de eigenaar voor die van het bedrijf.** Een planner kan dat niet namens het bedrijf.
- **Intrekken kan elk moment**, door wie de toestemming gaf of door de eigenaar.
- **Alles wat wij openen, komt in `support_access_log`.** Alleen ons beheer schrijft daar, met de service role. Wie de toestemming gaf, leest wat er is geopend en door wie.
- **Wie het beheer in mag** (migratie 0020, stap B.1): de tabel `kordis_admins` met een `profile_id` per beheerder, met beveiliging per rij en zonder regels, dus niet te lezen of te wijzigen vanuit de browser. `is_kordis_admin()` zegt of de aanroeper beheerder is. Elke functie van het beheer kijkt daar eerst. Een rij weghalen geldt meteen. Een beheerder komt erin met `supabase/admin/beheerder.sql` (ARCHITECTUUR 3.46).
- **Vanaf B.2 (migratie 0021) vraagt `is_kordis_admin()` ook de code uit een app**: `aal2` in de sessie. `admin_step()` zegt de schil of er gekoppeld of een code getypt moet worden. De functies van T1: `admin_inbox`, `admin_set_application`, `admin_set_message`, `admin_customers` en `admin_customer` (voor wie is ingelogd, en ze vragen eerst `is_kordis_admin()`), en `admin_pilot_invite` (alleen de service role, voor `invite-pilot`). Elke wijziging en elk openen van een klant schrijft een rij in `audit_log` zonder `org_id` (ARCHITECTUUR 3.47).
- **Het bezoek (B.3, migratie 0022):** `admin_visits(blok, dagen)` geeft per blok alleen tellingen uit `page_views`, `pilot_applications` en `newsletter_subscriptions`, nooit een rij of een persoon. Alleen na `is_kordis_admin()` (ARCHITECTUUR 3.48).
- **Berichten (B.4, migratie 0023):** `kordis_admin_check(p_actor)` zegt of iemand de beheerder is, alleen voor de service role. `save-post` gebruikt het nadat de functie de sessie en de code heeft nagekeken. De artikelen zelf staan niet in de database maar in `content/` in de repo (ARCHITECTUUR 3.49).
- **Zonder geldige toestemming opent ons beheer niets.** Die controle zit in de functies van het beheer (pagina's T1 tot en met T3), die nog hun eigen aanvulling krijgen. Deze tabellen zijn daar de voorwaarde voor.

---

---

## 4. Het werk-paspoort

*Wat dit is: alles wat de zzp'er één keer bijhoudt en wat daarna bij elke opdrachtgever bruikbaar is. De gratis kant van het product, en op termijn het netwerkeffect.*

### 4.1 Certificaten

De soorten certificaten zijn de enige lijst die wij onderhouden (KORDIS-DOSSIER 6.2). Bedrijf en zzp'er kiezen uit dezelfde lijst, zodat de database zelf kan zien of iemand aan een eis voldoet.

```sql
create table certificate_types (
  key           text primary key,        -- 'vca_basic', 'bhv', 'forklift', ..., 'other'
  name           jsonb not null,
  description    jsonb,
  group_key     text not null default 'other'
                check (group_key in ('safety', 'height', 'equipment', 'transport',
                                     'power', 'show', 'public', 'hospitality', 'other')),
  typical_validity_months smallint,      -- voor de standaard-vervaldatum
  legal_note    jsonb,                   -- wat de wet over dit soort zegt, pas gevuld na controle bij de bron
  legal_source_url text,
  shows_hiring_notice boolean not null default false,  -- beveiligingspas en verkeersregelaar
  sort_order    smallint not null default 0,
  is_active     boolean not null default true
);

create table profile_certificates (
  id             uuid primary key default gen_random_uuid(),
  profile_id     uuid not null references profiles(id) on delete cascade,
  type_key       text not null references certificate_types(key),
  custom_name    text,                   -- de eigen naam bij Anders
  issuer_name    text,                   -- wie het certificaat uitgaf
  certificate_number text,
  issued_on      date,
  valid_until    date,
  file_path      text,                   -- storage: certificates/{profile_id}/{id}
  reminder_sent_at timestamptz,
  archived_at    timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  check ((type_key = 'other') = (custom_name is not null))
);

create index on profile_certificates (profile_id) where archived_at is null;
create index on profile_certificates (valid_until) where archived_at is null;
create index on profile_certificates (lower(custom_name)) where type_key = 'other';
```

- **Gelijkwaardige certificaten vallen onder een soort.** Wie het uitgaf staat in `issuer_name`, niet in een eigen soort.
- **Anders is een gewone rij in `certificate_types`** met de sleutel `other`. Wie hem kiest, vult `custom_name`. Ons beheer ziet welke eigen namen vaak voorkomen door op die kolom te tellen. Voegen wij het soort toe, dan zet een functie de rijen met die naam om naar het nieuwe soort. De upload blijft staan (FLOWS BH-4). Gebouwd in B.5 (migratie 0032): `admin_custom_certificate_names()` telt de namen in het paspoort en in de eisen van een rol en een rol op een project, op hoofdletters en spaties na samen. `admin_link_custom_name(naam, soort)` zet ze in alle drie de tabellen om; heeft een rol het soort al als eis, dan vervalt de dubbele. `admin_add_certificate_type(naam, groep, maanden, naam om te koppelen)` maakt de sleutel uit de naam en zet het soort achteraan zijn groep, zonder melding bij het inhuren. Alleen voor de beheerder, met een regel in het logboek. Getest in N77 tot en met N79.
- **Wat de wet zegt, staat bij het soort.** `legal_note` blijft leeg tot wij de regel bij de bron hebben gelezen. De database zet nooit zelf een soort op een rol.
- **`shows_hiring_notice`** staat aan bij de twee soorten waarvoor de inhuurstap een neutrale melding toont (KORDIS-DOSSIER 6.2).
- **De lijst staat in migratie 0029** (stap 1.1): de 22 soorten met groep en volgorde. `typical_validity_months` en `legal_note` zijn leeg (ARCHITECTUUR 3.56).

De status wordt berekend, niet opgeslagen:

```sql
create or replace function certificate_status(valid_until date)
returns text language sql stable as $$
  select case
    when valid_until is null then 'no_expiry'
    when valid_until < current_date then 'expired'
    when valid_until < current_date + interval '30 days' then 'expiring'
    else 'valid'
  end
$$;
```

Vier waarden, die in de UI de labels uit DESIGN 7.2 krijgen. `no_expiry` bestaat omdat niet elk certificaat verloopt. Een certificaat zonder vervaldatum is neutraal, geen fout.

### 4.2 Verzekeringen, bij de organisatie

```sql
create table org_insurances (
  id           uuid primary key default gen_random_uuid(),
  org_id       uuid not null references organizations(id) on delete cascade,
  kind         text not null,            -- 'avb', 'beroeps', 'rechtsbijstand'
  insurer      text,
  policy_number text,
  insured_amount_cents bigint,
  valid_until  date,
  file_path    text,
  archived_at  timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
```

Verzekeringen staan in het masterplan onder het werk-paspoort, maar horen inhoudelijk bij de onderneming: een AVB verzekert een bedrijf, niet een persoon. Omdat een zzp'er sinds 3.1 altijd een organisatie heeft, verandert er niets aan zijn ervaring, hij ziet ze gewoon in zijn paspoort. Het lost bovendien op waar de verzekering van een bedrijf dat crew levert moet staan.

### 4.3 De ondernemers-intake

De jaarlijkse vragenlijst die onder elke DBA-beoordeling ligt: aantal opdrachtgevers, omzetspreiding, acquisitie, inschrijving. Versie-vast, want deze vragen wijzigen mee met de wetgeving.

```sql
create table intake_versions (
  id              uuid primary key default gen_random_uuid(),
  version         text not null unique,
  questions       jsonb not null,        -- [{key, question, help, type, options}]
  is_current      boolean not null default false,
  source_url      text,
  source_note     text,
  last_checked_at date not null,
  published_at    timestamptz,
  created_at      timestamptz not null default now()
);

create unique index on intake_versions (is_current) where is_current;

create table profile_intakes (
  id                uuid primary key default gen_random_uuid(),
  profile_id        uuid not null references profiles(id) on delete cascade,
  intake_version_id uuid not null references intake_versions(id),
  answers           jsonb not null,
  filled_at         timestamptz not null default now(),
  valid_until       date not null,       -- filled_at + 1 jaar
  created_at        timestamptz not null default now()
);

create index on profile_intakes (profile_id, filled_at desc);
```

Versie 1.0 staat in migratie 0030 (stap 1.1): per vraag `key`, `question` en `help` als taalobject, `type` (`year`, `single` of `multiple`) en bij een keuze `options` met `value` en `label` (ARCHITECTUUR 3.56).

Een intake komt alleen binnen via `submit_intake(antwoorden)` (migratie 0033, stap 1.3). De functie controleert elk antwoord tegen de versie die geldt: geen vraag overgeslagen, geen onbekende vraag, een jaartal tussen 1900 en dit jaar, een keuze uit de opties. Zij zet zelf `valid_until` op een jaar na vandaag. De policy `intakes_own_insert` is weg: de browser zet geen rij meer zelf in de tabel. Getest in N80 tot en met N82.

Intakes worden nooit bijgewerkt, een vernieuwing is een nieuwe rij. De historie is bewijs: je kunt aantonen dat iemand in 2026 óók al vier opdrachtgevers had.

De vragen staan als `jsonb` in de versietabel en niet in losse rijen, omdat ze altijd als geheel gelezen en als geheel bevroren worden. Bij de checklist ligt dat anders (hoofdstuk 6), daar wordt per vraag gerapporteerd, dus daar zijn het wel rijen.

### 4.4 De eigen voorwaarden

De zzp'er legt in zijn paspoort zijn eigen prijs en voorwaarden vast, om aan opdrachtgevers aan te bieden (FLOWS KE-2 en KE-22). Die staan in `own_terms` en `terms_sets`. Omdat dezelfde set ook in de vaste afspraak en bij een klus wordt gebruikt, staan de tabellen in 5.9.

---

## 5. Project en boeking

*Wat dit is: de container en het atoom. Dit onderscheid loopt door het hele product en moet in het schema scherp blijven.*

### 5.1 Het principe

Principe 13 uit het masterplan: **het project is de container, de boeking is het atoom.** In de UI heet alles project, zo praat de sector. In de data hangt alles wat beoordeeld wordt aan de boeking: een persoon, een periode, een set afspraken, een werkland, en een of meer rollen.

Het projectrecord blijft daarom bewust dun. Projectdagen, shifts, budget en statusflow horen bij Planning (in de kern sinds 24-12, fase MP) en worden later aan hetzelfde record toegevoegd, zonder het record om te bouwen.

Losse inhuur is geen apart pad: "persoon inhuren" maakt achter de schermen een project met een standaardnaam. De gebruiker ervaart één handeling.

```sql
create table projects (
  id            uuid primary key default gen_random_uuid(),
  org_id        uuid not null references organizations(id) on delete cascade,
  name          text not null,
  reference     text,                    -- eigen projectnummer van de klant
  starts_on     date not null,
  ends_on       date not null,
  location_name text,
  city          text,
  country_code  char(2) not null default 'NL',
  client_name   text,                    -- eindklant, puur informatief
  is_auto_created boolean not null default false,
  archived_at   timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  check (ends_on >= starts_on)
);

create index on projects (org_id, starts_on desc) where archived_at is null;
```

De rollen die op een project nodig zijn, staan in `project_roles` (6.1). `country_code` is het land van de locatie. Het werkland staat per rol.

### 5.2 De boeking

Een boeking is een persoon op een project voor een periode, onder afspraken, in een of meer rollen. De rollen staan in een koppeltabel, de afspraken in een eigen set (5.9). De boeking zelf draagt geen tarief en geen functieprofiel meer.

```sql
create table bookings (
  id                uuid primary key default gen_random_uuid(),
  project_id        uuid not null references projects(id) on delete cascade,

  -- inhurende partij: altijd een organisatie (zie 3.1)
  hiring_org_id     uuid not null references organizations(id),

  -- werkende partij: de persoon die het werk doet en de onderneming die contracteert
  worker_profile_id uuid references profiles(id),
  worker_org_id     uuid references organizations(id),
  invite_email      text,                -- uitgenodigd op e-mailadres, nog zonder account
  invite_name       text,
  connection_id     uuid references connections(id),   -- de relatie in het netwerk (5.8)

  -- keten
  parent_booking_id uuid references bookings(id) on delete restrict,
  chain_kind        chain_kind not null default 'direct',

  starts_on         date not null,
  ends_on           date not null,
  work_country_code char(2) not null default 'NL',

  -- de afspraken van deze klus (5.9)
  terms_set_id          uuid references terms_sets(id),
  standing_agreement_id uuid references standing_agreements(id),
  terms_confirmed_at    timestamptz,     -- de werkende heeft deze afspraken bevestigd

  -- hoe de klus tot stand kwam
  origin            text not null default 'invite' check (origin in ('invite', 'inquiry')),
  inquiry_response_id uuid references inquiry_responses(id),
  route             text not null default 'regular' check (route in ('regular', 'fast')),
  intake_confirmed_id uuid references profile_intakes(id),   -- snelle route: de intake die de
  intake_confirmed_at timestamptz,                           -- werkende bij deze klus bevestigde


  state             booking_state not null default 'draft',
  invited_at        timestamptz,
  responded_at      timestamptz,
  response_deadline timestamptz,
  cancelled_at      timestamptz,
  cancelled_by_side text check (cancelled_by_side in ('hiring_org', 'worker')),
  cancel_reason     text,
  archived_at       timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),

  check (ends_on >= starts_on),
  check (worker_profile_id is not null or worker_org_id is not null or invite_email is not null),
  check (parent_booking_id is null or parent_booking_id <> id),


  -- zonder afspraken gaat er niets de deur uit
  check (state = 'draft' or terms_set_id is not null),
  check (standing_agreement_id is null or terms_set_id is not null),
  check ((origin = 'inquiry') = (inquiry_response_id is not null)),
  check ((state = 'cancelled') = (cancelled_at is not null))
);

create index on bookings (hiring_org_id, starts_on desc) where archived_at is null;
create index on bookings (worker_profile_id, starts_on desc) where archived_at is null;
create index on bookings (parent_booking_id) where parent_booking_id is not null;
create index on bookings (project_id);
create index on bookings (connection_id) where connection_id is not null;

create table booking_roles (
  booking_id      uuid not null references bookings(id) on delete cascade,
  project_role_id uuid not null references project_roles(id) on delete restrict,
  created_at      timestamptz not null default now(),
  primary key (booking_id, project_role_id)
);

create index on booking_roles (project_role_id);
```

**Wie de werkende is, staat in drie stappen vast.** Bij iemand uit het eigen netwerk vult de inhurende kant `worker_profile_id` en `connection_id`. Bij ieder ander alleen `invite_email` en `invite_name`: er is geen zoekfunctie over alle profielen (hoofdstuk 10). Accepteert de uitgenodigde de klus, dan zet `respond-to-booking` zijn profiel en zijn onderneming op de boeking, en maakt hij de relatie in het netwerk aan als die er nog niet was.

**Bij een zzp'er is `worker_org_id` zijn eigen eenmanszaak.** De onderneming is de contractpartij, de persoon doet het werk. Daarmee hangen verzekeringen, KvK en btw aan dezelfde boeking als de certificaten.

**De browser schrijft geen boeking zelf** (ARCHITECTUUR 3.67). Een concept gaat via `save_booking_draft`, versturen via `send-booking-invite`. Lezen voor E6 gaat via `hire_context` (wie je kunt kiezen, alleen uit het eigen netwerk) en `booking_draft`. Wie een boeking beheert, zegt `can_manage_bookings_as`: eigenaar, planner, of een projectleider van dit project. Een boeking heeft ook `invite_message` en `terms_note`.

**De klus aan de kant van de zzp'er** (ARCHITECTUUR 3.68). D2 leest via `get_job_by_token`, F3 via `my_jobs` en F4 via `job_detail`; de stand komt uit `job_stage`. Accepteren en afwijzen gaan via `respond_to_booking`, een ander voorstel bij een klus via `propose_job_terms` en het antwoord van het bedrijf via `respond_job_terms`. Een boeking heeft ook `decline_reason`, en `offered_terms_set_id` en `offered_agreement_id`: wat het bedrijf aanbood, zodat het na een afgewezen voorstel weer geldt. Een bericht gaat alleen via `post_booking_message`, zodat de andere kant een melding krijgt.

**De tab Mensen** (ARCHITECTUUR 3.69), sinds 25-12 Dossiers en, voor de klus, Inhuur (3.101). `booking_step_inputs` geeft de feiten van de stand, met `proposal_side` uit `booking_proposal_side`; `project_people`, `my_jobs` en `job_detail` geven ze als `step`, en `job_stage` is weg. Herinneren gaat via `remind_booking`, annuleren door beide kanten via `cancel_booking`, een bericht via `post_booking_message_as` (de oude `post_booking_message` roept die aan). Het bedrijf leest berichten met `booking_messages_for`, en `booking_copy` geeft een geannuleerde of afgewezen klus als begin van een nieuwe uitnodiging. Een boeking heeft `reminded_at` (hooguit een herinnering per dag) en `message_mailed_at` (hooguit een mail per uur over berichten). `bookings` staat in de publicatie van Realtime.

**Dossiers per partij** (O.53a, ARCHITECTUUR 3.201, migratie 0141). `project_parties(project)` geeft voor wie de klussen van het project beheert (`can_manage_bookings_as`) `{viewer, firstShiftOn, parties}`: per geaccepteerde klus van het bedrijf zelf (geen klus onder een klus, geen crewaanvraag) de naam, het aantal shifts en afmeldingen, de stand (`booking_step_inputs`), `signatureRequestId`, de vaste afspraak en of die afwijkt, wanneer vastgelegd en getekend (`lockedAt`, `signedAt`), wanneer het vorige dossier is vastgelegd (`previousAt`), de documenten en wie meekomt (`chain_for_booking`). Anders null. `firstShiftOn` is de eerste shift van het bedrijf zelf. `party_documents(project, profile)` telt de documenten van het bedrijf op het project die niet zijn ingetrokken en geen opdrachtbevestiging zijn, met de titels die nog open staan; alleen voor de database zelf. Geen uitkomst en geen prijs. Controles N918, N919 en N920.

**Klaarzetten en Herinner** (O.53b, ARCHITECTUUR 3.202, migratie 0142). `project_parties` geeft er `ready` bij: voor eigenaar en planner op een project dat niet gearchiveerd is een lijst `{recipientId, name, termsPending, mixed, openRole, preparedAt}` (een regel per persoon, via zijn verbinding) uit `ready_recipients(project)`, van wie een open ja heeft (`response_open`) en geen verstuurde, geaccepteerde of ingeplande klus op het project. `prepare_dossier(project, recipient)` maakt een klus in concept (origin `inquiry`) met de rollen en `start_dossier`; geeft `ok` met de klus, of `conflict` met `gone` of `role`. `booking_is_prepared` herkent zo'n klus: hij telt niet in `project_people` en `team_candidates`. `drop_unused_prepared` haalt hem weg als er geen open ja meer is, via triggers op `inquiry_responses`, `inquiries` en `inquiry_recipients`, en in `run_reminders`. `assign_inquiry_shifts_as` gebruikt hem bij inplannen; `clear_assignment` en `save_shift` laten een concept met een dossier staan. `remind_party_documents_as(actor, booking)` (service role) maakt een melding `dossier_documents_reminder` voor de partij met de namen uit `party_people_open`, een keer per dag (`reminder_day`). `queue_dossiers_open(today)` maakt twee dagen voor de eerste shift van het bedrijf `deadline_dossier_open` voor `org_managers` als `dossiers_open(project)`. Controles N921 tot en met N926.

**Kosten** (O.54, ARCHITECTUUR 3.203, migratie 0143). `public_holidays(day, country_code, name)` met de Nederlandse feestdagen van 2026 tot en met 2032, te lezen voor wie ingelogd is. `app_settings` krijgt `surcharge_evening_from` (18), `surcharge_night_from` (0) en `surcharge_night_until` (6). `terms_surcharges(terms_sets)` geeft de toeslagen van een afspraak als jsonb. `cost_days(project)` rekent per persoon per dag de shifts, minuten, het bedrag voor de uren en de toeslagen, met per stuk tijd de hoogste toeslag; voor klussen (met eigen tijden), crew (prijs per rol uit `crew_request_slots`) en eigen medewerkers (`member_rates`). `cost_places(project)` telt de plekken en de open plekken. `project_costs(project)` geeft voor eigenaar en planner `{budgetCents, times, places, averageCents, fullCents, days, people}`, anderen null; het tarief van een medewerker alleen voor de eigenaar. `project_cost_totals(org)` geeft per project de raming en alles gevuld, voor eigenaar en planner. De stukken tijd worden geknipt op de klok van Amsterdam, ook in de nacht waarin de klok verspringt. De prijs komt per plek: een dagprijs de hoogste van die dag, een vaste prijs verdeeld over de dagen met de rest van de centen op de laatste dag, een dag zonder tarief telt als nul. `cost_days` en `cost_places` zijn niet voor de browser. Controles N931 tot en met N938.

**Een boeking heeft een of meer rollen** (KORDIS-DOSSIER 3.6). Regels die `send-booking-invite` controleert voordat er iets verstuurd wordt:

- er is minstens een rol
- elke rol hoort bij hetzelfde project en bij dezelfde inhurende partij als de boeking (de policy op `booking_roles` dwingt dat ook af, 10.7)
- alle rollen hebben hetzelfde werkland, en dat is het werkland van de boeking
- de periode van de boeking valt binnen de periode van het project

**Een boeking heeft een set afspraken.** `terms_set_id` wijst naar wat voor deze klus geldt. Komt die set uit een vaste afspraak, dan staat `standing_agreement_id` erbij en verwijst de opdrachtbevestiging daarnaar. Is er voor deze klus iets anders afgesproken, dan wijst `terms_set_id` naar die andere set en blijft `standing_agreement_id` staan: zo is te zien dat er is afgeweken (5.9).

**Hoe de klus tot stand kwam, ligt vast.** `origin = 'inquiry'` betekent dat de werkende dit project zelf koos in een uitvraag (5.10). Dat feit komt in het dossier en in de opdrachtbevestiging.

**De snelle route is een eigenschap van de boeking** (KORDIS-DOSSIER 3.7). `route = 'fast'` zet alleen `send-booking-invite`, nadat `fast_route_blockers` een lege lijst gaf (5.9). Bij het accepteren legt `respond-to-booking` vast welke intake de werkende bevestigde en wanneer.

**De reactietermijn is standaard vijf dagen, en nooit later dan de dag voor de klus.** De planner kan hem aanpassen. Wat de standaard is, zegt een functie, zodat de interface en `send-booking-invite` hetzelfde rekenen:

```sql
create or replace function default_response_deadline(job_starts date)
returns timestamptz language sql stable security definer set search_path = public as $$
  select least(now() + make_interval(days => setting_int('booking_response_days')),
               job_starts::timestamptz)
$$;
```

**Na versturen ligt de boeking vast.** Wat daarna anders moet, is annuleren en opnieuw uitnodigen. De enige uitzondering is een tegenvoorstel van de werkende op de afspraken, voordat hij heeft geaccepteerd: gaat het bedrijf daarmee akkoord, dan is dat zijn acceptatie onder die afspraken (5.9).

### 5.3 De keten

De hoofdboeking (van het bedrijf naar A) is de ouder. De boekingen van A naar B en van A naar C zijn kinderen met `hiring_org_id` = de organisatie van A en `chain_kind = 'subcontract'`. Elke schakel heeft zijn eigen dossier, zijn eigen afspraken en zijn eigen handtekening. Dat is principe 5. A zet daarvoor zijn eigen rollen op het project (6.1): de rollen, de eisen en de antwoorden zijn van hem.

Twee dingen die hieruit volgen:

**Cyclusbewaking.** Een boeking mag nooit haar eigen voorouder zijn. De CHECK dekt alleen het directe geval; voor de rest is er een trigger die de keten omhoog loopt bij insert en update van `parent_booking_id`. Dit is de enige uitzondering op paragraaf 1.5, omdat integriteit hier niet in de applicatielaag hoort.

**Gratis dossiers.** De eerste tien dossiers van een zzp'er die inhuurt zijn gratis, in een keten en op een eigen project. De teller staat op de organisatie (`free_dossiers_used`) en gaat omhoog via `use_free_dossier` (3.4). Bij tien vraagt de app om het abonnement.

```sql
create or replace function assert_no_booking_cycle()
returns trigger language plpgsql as $$
declare
  cursor_id uuid := new.parent_booking_id;
  depth int := 0;
begin
  while cursor_id is not null loop
    if cursor_id = new.id then
      raise exception 'Booking chain would create a cycle';
    end if;
    depth := depth + 1;
    if depth > 10 then
      raise exception 'Booking chain deeper than 10 links';
    end if;
    select parent_booking_id into cursor_id from bookings where id = cursor_id;
  end loop;
  return new;
end $$;

create trigger bookings_no_cycle
  before insert or update of parent_booking_id on bookings
  for each row when (new.parent_booking_id is not null)
  execute function assert_no_booking_cycle();
```

### 5.4 Onderaanneming, geen bemiddeling

Iemand die een zzp'er meeneemt op een klus, neemt het werk aan en huurt die persoon zelf in: onderaanneming. In de data is dat `parent_booking_id` met `chain_kind = 'subcontract'`. Elke schakel heeft een eigen volledig dossier en een eigen set afspraken; de tussenpersoon is opdrachtgever en draagt het risico.

**Bemiddeling staat niet meer in het schema** (ARCHITECTUUR 3.161, migratie 0117). Tot 0117 kon een boeking een aanbrenger en een vergoeding dragen (`referred_by_org_id`, `referral_fee_*`). Geen scherm vulde die in, de aanbrenger kon de boeking niet lezen en Kordis houdt geen gewerkte uren bij, dus niets was na te gaan. Wie mensen regelt en daarvoor rekent, zet Crew leveren aan. Rechtstreeks contracteren blijft een uitweg in het dossier (`contract_directly`), zonder vergoeding.

**Wat het bedrijf erboven van een schakel ziet** staat in 10.4: geen prijs. Wat A aan B betaalt, is de afspraak tussen A en B.

**De Waadi-poort geldt ook hier.** Wijzen de antwoorden erop dat de zzp'er onder leiding en toezicht van de eindklant werkt, dan is het geen onderaanneming maar terbeschikkingstelling, en leest de tool `organizations.lending_status` van de tussenpersoon. Dat is MASTERPLAN 4.7, en het geldt onverkort voor de eigen organisatie van de eigenaar van dit product.

**Het antwoord op leiding en toezicht staat bij de sub-boeking** (migratie 0056, stap 2.15). `bookings.supervision` is `own`, `end_client` of `varies`; bij `varies` staan in `supervision_checks` de twee controlevragen van DOSSIER 7.3 (`morning` en `report`, elk `own` of `end_client`). Alleen een sub-boeking heeft het. `create-sub-booking` verstuurt niet zonder antwoord. `supervision_points_at_client` zegt of een antwoord naar het bedrijf erboven wijst; dan toont E6 de melding van DOSSIER 7.4, met `lending_status` van de hoofdopdrachtnemer. Kordis houdt niemand tegen. Het antwoord gaat in de momentopname van zijn dossier, onder `chain`.

**Een sub-boeking maakt de hoofdopdrachtnemer zelf**, met `save_booking_draft` en `p_parent`: de inhurende partij is dan zijn eigen onderneming, de dagen liggen binnen zijn eigen klus, en rollen en netwerk zijn van hem. `crew_hire_context` geeft hem wat E6 nodig heeft, `crew_for_job` zijn mensen op F4. `send_booking_invite` weigert een sub-boeking; die gaat alleen via `create_sub_booking`.

### 5.5 Wat hier bewust niet staat

`project_days`, `project_shifts`, koppelingen van beschikbaarheid aan shifts, budgetvelden en tegenvoorstellen op dagen en tijden. Dat is Planning. Die hoort sinds 24-12 bij de kern en komt voor de pilot, in de fase MP van het BOUWPLAN (MASTERPLAN besluit 33). De tabellen worden uitgewerkt in de voorbereiding van MP, met geteste SQL in `docs/sql`. Het projectrecord is zo ontworpen dat ze er naast komen te staan.

Een tegenvoorstel op de prijs of de voorwaarden hoort wel bij de kern en staat in 5.9.

### 5.6 Projectleiders

**Sinds stap 2.2 (migratie 0038, ARCHITECTUUR 3.62)** loopt alles rond een project via functies. `project_overview` en `project_detail` geven de projecten die je mag beheren, met de namen van de leiders en per klus de gegevens voor de stand uit `booking_step_inputs`. `project_lead_candidates` geeft eigenaar en planner wie projectleider kan worden. `create_project` neemt ook de leiders mee. `update_project` weigert een periode waar een klus buiten valt, met de namen, en een gearchiveerd project; hij schrijft een melding `project_changed` voor wie op het project staat. `set_project_archived` wacht op lopende klussen. Rechtstreeks wijzigen van `projects` en `project_leads` kan niet meer, en `projects` staat in het logboek.

**De stand van een project (O.42, migratie 0119, ARCHITECTUUR 3.179).** `projects.client_confirmed_at` en `client_confirmed_by`: leeg is een optie. `set_project_client_confirmed(project, bevestigd)` voor eigenaar en planner geeft `ok`, `not_found`, `not_allowed` (projectleider), `archived`, `invalid` of `planned` (terug naar optie na Planning bevestigen). `create_project` en `duplicate_project` hebben `p_confirmed`, standaard uit; bij een projectleider telt hij niet. `project_overview` en `project_detail` geven beide momenten, `project_places` geeft `firm`. Sinds 0128 (O.44) geeft `project_places` ook `shifts`, `days`, `to_choose` (namen om uit te kiezen, zoals `start_names` voor eigenaar en planner), `can_confirm` en `open_ahead` (open plekken vanaf vandaag) en `contact` (`project_contact`). De regel van Planning bevestigen staat in `planning_confirmable(project, nodig, gevuld)`, een hulpfunctie zonder rechten voor de browser die ook `start_tasks` gebruikt. `start_items` en `start_figures` zijn weg. Controles N899 tot en met N901. `project_history` kent `project.client_confirmed` en `project.client_option`. Geen melding. Controles N840 tot en met N849.

**Project aanmaken en bewerken (O.45, migratie 0129, ARCHITECTUUR 3.191).** `project_budgets` (project, `amount_cents`, wie en wanneer) is alleen te lezen voor Eigenaar en Planner van het bedrijf. `project_site_details` (project, `address`, `contact_name`, `contact_phone`, `contact_email`) is te lezen voor wie het project beheert en voor wie er een geaccepteerde klus op heeft. De kolommen `contact_*` van `projects` zijn weg; `project_contact` leest de nieuwe tabel. `create_project` en `update_project` hebben `p_address` en `p_budget`; `update_project` ook `p_budget_set`, alleen aan bij Eigenaar en Planner. `project_detail` geeft `address` en `budget_cents` (voor anderen `null`). `duplicate_project` heeft ook `p_documents` (de documenten, met hetzelfde bestand) en `p_people` (een concept van een uitvraag met wie eerder gevraagd is). `delete_project_as` haalt geen bestand weg dat een document van een ander project nog gebruikt. Controles N893 tot en met N896.

**Chat en historie van een project (O.55, migratie 0144, ARCHITECTUUR 3.204).** `project_site_details.parking` (hooguit 200 tekens) en `set_project_site` met `p_parking`; `create_project` en `update_project` lezen `parking` uit het contact, en `project_contact` geeft `parking` alleen als het is ingevuld. `project_chat_reader_groups(project)` geeft per lezer `profile_id`, de groep (`org`, `employees`, `workers`, `suppliers`), `org_id`, `role` (de rol in het bedrijf, of de rol op het project) en `lead`. Er lezen mee: het bedrijf, wie op een shift staat (ook voorlopig), de beheerders van een leverancier die namen gaf, en zijn crewleden op een plek. `conversation_messages_for` geeft per lezer ook `orgName`, `orgId`, `role` en `lead`, alleen voor wie de namen ziet. Het logboek houdt ook `shifts`, `shift_assignments`, `inquiries`, `inquiry_recipients`, `crew_requests` en `project_budgets` bij; `audit_org_id` kent ze. `project_history` is herschreven: groepen `project`, `asks`, `planning`, `dossier` en `cancelled`; soorten `shift.*`, `ask.*`, `crew.*` en `place.*` erbij; per regel `names`, `count`, `yes`, `items` en `way` (`opzet`, `uitvragen`, `inplannen`, `dossier`). Regels van een persoon en soort binnen tien minuten voegen samen, behalve het aanmaken, bevestigen en archiveren van het project. Geen tarief, voorwaarden of beschikbaarheid. Controles N939 tot en met N943. Na de review: `conversation_reader_org` geeft voor de chat van een project het bedrijf van de lezer uit `project_chat_reader_groups`, zodat crew en voorlopige mensen hem in Berichten zien; een voorlopige plek leest alleen mee zolang de klus concept, verstuurd of geaccepteerd is. De trigger `audit_shift_assignments_person` zet bij een plek van crew `crew_profile` in de regel van `audit_log`, zodat de historie de naam houdt en `place.removed` kent. Binnen tien minuten telt een shift een keer en van een antwoord het laatste; een wijziging van de projectleiders heeft als Was en Nu alle leiders voor en na.

**Uitvragen, Lopend (O.49a, migratie 0120, ARCHITECTUUR 3.181).** `inquiry_responses` heeft `terms_decision` (`pending`, `accepted`, `declined`), `terms_decided_by` en `terms_decided_at`. De trigger `inquiry_answer_terms` zet `pending` bij een ja met eigen voorwaarden terwijl er een getekende vaste afspraak voor de rol geldt. `decide_ask_terms_as(actor, ontvanger, akkoord)` is alleen voor de edge function `decide-ask-terms`, voor eigenaar en planner: `ok` met `count`, `not_found`, of `conflict` met `closed` of `decided`. Bij Niet akkoord vervalt de ja. `assign_inquiry_shifts_as` weigert een `pending` met de reden `terms`; `place_yes` telt hem niet; `project_provisional` geeft `asksTerms`. `remove_ask_recipient_as` en `withdraw_crew_request` (van een uitvraag) weigeren met `placed` zolang iemand op een plek staat. `project_asks` geeft per ontvanger `answers`, `agreement`, `placedShift` en `remindedAt`, en per leverancier `names` en `preferred`; voorwaarden alleen voor eigenaar en planner. Meldingen `inquiry_terms_accepted` en `inquiry_terms_declined`, zonder voorwaarden. Controles N850 tot en met N856.

**Uitvragen, Vragen (O.49b, migratie 0121, ARCHITECTUUR 3.182).** `ask_network` geeft per zzp'er ook `agreements` (per rol van het project de getekende vaste afspraak die geldt op de eerste gevraagde shift, met `rateCents` en `rateUnit` alleen voor eigenaar en planner) en `booked` (hij heeft een lopende boeking op dit project), en per leverancier `people` (hoeveel mensen in zijn crew, nooit wie). `ask_worker_agreements` is alleen intern. Controles N857 tot en met N859.

**Sneller lezen (migratie 0122, ARCHITECTUUR 3.183).** `person_assignments(profiel)` geeft de inzet van een persoon en `conversation_items(bedrijf, alleen ongelezen)` de gesprekken voor `my_conversations` en `my_conversations_unread`. Beide zijn niet van buiten aan te roepen. Nieuwe indexen op `shift_assignments (shift_id)`, `bookings (worker_profile_id)` en `org_members (profile_id)`. De hulpfuncties achter de zware leesfuncties staan in plpgsql, met dezelfde inhoud.

**Opzet (O.47a, migratie 0123, ARCHITECTUUR 3.184).** `save_shift` weigert een shift met dezelfde naam en tijden op dezelfde dag met de code `exists` en `shiftId`. `add_shifts` zet een shift op meer dagen, alles of niets. `copy_shifts` slaat over wat er al staat. `recent_shift_names(bedrijf)` geeft de namen van eerdere shifts met hun laatste tijden. `shift_like` is alleen intern. Controles N863 tot en met N869.

**Rollen en documenten per rol (O.47c, migratie 0125, ARCHITECTUUR 3.186).** `documents.project_role_id` maakt een projectdocument voor een rol; leeg is voor iedereen. `project_document_reaches_me` en de policy `documents_select_reached` geven het document aan wie de klus accepteerde en de rol heeft. `can_read_signature_requests` laat een ondertekenaar alleen zijn eigen verzoek zien.

**De projectleider op locatie (migratie 0074, ARCHITECTUUR 3.98).** `projects` heeft `contact_name`, `contact_phone` en `contact_email`, vrije tekst met een controle op het nummer en het adres. `create_project` neemt ze mee als `contact` (jsonb met name, phone en email), `update_project` als `p_contact`: leeg laat het contact zoals het is, een object zet alle drie. `project_detail` geeft ze als `contact`. `job_view` geeft ze als `contact` aan de persoon op een klus, alleen als de klus `accepted` is; de tekst van 0044 staat nu in `job_view_base`. Databasetests N521 tot en met N525.

Wat "eigen projecten" in de rechtenmatrix van PAGES hoofdstuk 9 betekent, staat in een koppeltabel tussen project en persoon. Daarmee is het afdwingbaar in RLS (10.1) en niet alleen in de interface.

```sql
create table project_leads (
  project_id uuid not null references projects(id) on delete cascade,
  profile_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (project_id, profile_id)
);

create index on project_leads (profile_id);
```

- **Meerdere leiders per project kan.** Een project zonder leider ook: dan beheren alleen eigenaar en planner het.
- **Wie als projectleider een project aanmaakt, wordt er leider van.** Dat gebeurt in dezelfde transactie, in `create_project` hieronder, anders maakt hij een project aan dat hij daarna niet meer kan openen.
- **Eigenaar en planner wijzen leiders toe.** Een projectleider kan zichzelf niet aan andermans project hangen.
- **De rol alleen is niet genoeg.** Wie de rol `project_lead` heeft maar voor een project niet in deze tabel staat, beheert dat project niet en leest de boekingen ervan niet.

Een project aanmaken loopt via een databasefunctie. Er is geen insert-policy op `projects`, dus dit is de enige weg, ook voor het project dat "persoon inhuren" achter de schermen maakt. De functie vraagt het recht om in te huren (`can_hire`, 3.4): een bedrijf dat heeft opgezegd leest zijn projecten nog wel, maar maakt geen nieuwe.

```sql
create or replace function create_project(
  target_org     uuid,
  project_name   text,
  starts         date,
  ends           date,
  location       text default null,
  project_city   text default null,
  country        char(2) default 'NL',
  reference_code text default null,
  client         text default null,
  auto_created   boolean default false
)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  new_id uuid;
begin
  if not has_org_role(target_org, array['owner','planner','project_lead']::org_role[]) then
    raise exception 'Not allowed to create a project for this organisation';
  end if;
  if not can_hire(target_org) then
    raise exception 'This organisation cannot create new projects';
  end if;

  insert into projects (org_id, name, starts_on, ends_on, location_name, city,
                        country_code, reference, client_name, is_auto_created)
  values (target_org, project_name, starts, ends, location, project_city,
          country, reference_code, client, auto_created)
  returning id into new_id;

  if has_org_role(target_org, array['project_lead']::org_role[]) then
    insert into project_leads (project_id, profile_id) values (new_id, auth.uid());
  end if;

  return new_id;
end $$;
```

### 5.7 Wettelijke grenzen, versie-vast

De grens van het rechtsvermoeden van werknemerschap is een bedrag per uur dat geïndexeerd wordt. Hij krijgt daarom dezelfde behandeling als checklists en landenregels (1.6): een eigen versietabel met bron, versie en controledatum, en geen constante in de code.

```sql
create table legal_thresholds (
  id              uuid primary key default gen_random_uuid(),
  key             text not null,           -- 'employment_presumption'
  amount_cents    integer not null,
  unit            text not null default 'hour',
  version         text not null,
  source_url      text,
  source_note     text not null,
  last_checked_at date not null,
  valid_from      date not null,
  valid_until     date,
  created_at      timestamptz not null default now(),
  unique (key, valid_from)
);

create or replace function legal_threshold_on(threshold_key text, day date)
returns legal_thresholds language sql stable as $$
  select * from legal_thresholds
   where key = threshold_key
     and valid_from <= day
     and (valid_until is null or valid_until >= day)
   order by valid_from desc
   limit 1
$$;

alter table legal_thresholds enable row level security;
create policy legal_thresholds_read on legal_thresholds
  for select to authenticated using (true);
```

- **Een rij wordt nooit bijgewerkt.** Een indexering is een nieuwe rij met een nieuwe `valid_from`, en `valid_until` op de oude (1.6).
- **Een klus toont de grens die gold op zijn startdatum.** `legal_threshold_on('employment_presumption', starts_on)`. Een klus uit 2027 blijft dus de grens van 2027 tonen, ook na de indexering van 2028.
- **De vier bronkolommen gaan één op één naar `SourceRef`** in `RateBlock` (COMPONENTS 4.4 en 4.11).
- **De tokenpagina leest de grens via de edge function** die de klus ophaalt, want daar is geen sessie.
- **Het bedrag zelf staat in de seed, niet in dit document** (hoofdstuk 13, migratie 027). In de wet staat 36 euro als bedrag voor 2025. Het bedrag bij de start komt uit een ministeriele regeling en was op 19-12-2026 nog niet officieel bevestigd (KORDIS-DOSSIER hoofdstuk 8). Tot het in de Staatscourant staat, blijft de tabel leeg en toont de app geen melding.

De sleutel is tekst en geen enum, zodat een tweede wettelijke grens later een rij is en geen migratie.

**Vergelijken met de afspraak.** De grens is een bedrag per uur, en een afspraak kan ook een dagprijs zijn. Twee functies rekenen dat om, zodat het op een plek gebeurt (KORDIS-DOSSIER hoofdstuk 8):

```sql
-- de prijs per uur waarmee de grens wordt vergeleken, in centen
create or replace function terms_hourly_equivalent(target_terms terms_sets)
returns numeric language sql immutable as $$
  select case
    when target_terms.rate_unit = 'hour' then target_terms.rate_cents::numeric
    when target_terms.rate_unit = 'day' and target_terms.hours_per_day is not null
      then round(target_terms.rate_cents / target_terms.hours_per_day, 2)
    else null
  end
$$;

-- ligt de prijs van deze set op of onder de grens die op die dag geldt
create or replace function presumption_applies(target_terms terms_sets, day date)
returns boolean language sql stable as $$
  select terms_hourly_equivalent(target_terms)
           <= (select lt.amount_cents
                 from legal_thresholds lt
                where lt.key = 'employment_presumption'
                  and lt.valid_from <= day
                  and (lt.valid_until is null or lt.valid_until >= day)
                order by lt.valid_from desc
                limit 1)
$$;
```

- **Een dagprijs wordt gedeeld door de uren die volgens de afspraak bij een dag horen.**
- **Bij een vaste prijs voor een resultaat is er geen omrekening.** De functie geeft dan niets terug en de app toont geen melding. Een dagprijs zonder uren bestaat sinds 2.1 niet meer: de tabel weigert hem (5.9).
- **Geen antwoord is ook het antwoord zolang er geen grens in de tabel staat.**
- **Toeslagen, reisuren en reiskosten tellen niet mee.** Of dat klopt met de wet, is een vraag voor de jurist.

### 5.8 Het netwerk

Tot 1.5 kwam iemand in het netwerk door een klus te accepteren. Nu kan dat ook door kennis te maken, nog zonder klus (FLOWS KE-22). Het netwerk is daarom een eigen tabel: een relatie tussen een onderneming die inhuurt en een zzp'er.

```sql
create table connections (
  id                uuid primary key default gen_random_uuid(),
  hiring_org_id     uuid references organizations(id) on delete cascade,
  worker_org_id     uuid references organizations(id) on delete cascade,
  worker_profile_id uuid references profiles(id) on delete cascade,
  invite_email      text,                -- de kant die nog geen account heeft
  invite_name       text,
  initiated_by_side text not null check (initiated_by_side in ('hiring_org', 'worker')),
  origin            text not null default 'introduction'
                    check (origin in ('introduction', 'booking')),
  state             connection_state not null default 'invited',

  -- de zzp'er deelt zijn paspoort met dit bedrijf: zijn keuze, standaard uit
  shares_passport   boolean not null default false,
  shares_passport_changed_at timestamptz,

  accepted_at       timestamptz,
  ended_at          timestamptz,
  ended_by_side     text check (ended_by_side in ('hiring_org', 'worker')),
  created_by        uuid references profiles(id),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),

  check (hiring_org_id is not null or worker_org_id is not null),
  check (state <> 'active' or (hiring_org_id is not null and worker_org_id is not null
                               and worker_profile_id is not null)),
  check (hiring_org_id is null or worker_org_id is null or hiring_org_id <> worker_org_id),
  check (state <> 'ended' or ended_at is not null),
  check (not shares_passport or state = 'active')
);

-- een lopende relatie per paar
create unique index on connections (hiring_org_id, worker_org_id)
  where hiring_org_id is not null and worker_org_id is not null and state <> 'ended';
create index on connections (worker_profile_id) where state = 'active';

-- een vaste groep om een uitvraag aan te sturen
create table connection_groups (
  id         uuid primary key default gen_random_uuid(),
  org_id     uuid not null references organizations(id) on delete cascade,
  name       text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (org_id, name)
);

create table connection_group_members (
  group_id      uuid not null references connection_groups(id) on delete cascade,
  connection_id uuid not null references connections(id) on delete cascade,
  primary key (group_id, connection_id)
);
```

- **Een van beiden legt het contact.** Het bedrijf nodigt de zzp'er uit op e-mailadres, of de zzp'er nodigt het bedrijf uit. De kant die nog onbekend is, staat als `invite_email` in de rij tot hij accepteert. Dat loopt via `invite-connection` en `accept-connection` (hoofdstuk 12), met een token `intro_invite`. Tijdens de pilot kan een zzp'er alleen een bedrijf uitnodigen dat al met Kordis werkt: `invite-connection` weigert een adres zonder account van een bedrijf, en de pagina zegt dat voor hij een adres invult. Gebouwd in 2.4, migratie 0040: `connections.accepted_by`, en de functies uit ARCHITECTUUR 3.64. Het overzicht en de persoon lezen via functies; het contact van de zzp'er bevat telefoon en e-mail, dat van het bedrijf alleen een naam en e-mail.
- **Een klus accepteren maakt ook een relatie**, met `origin = 'booking'`. Zo heeft elke zzp'er waar een bedrijf mee werkt een rij, en hebben het delen van het paspoort en de vaste afspraak altijd een plek.
- **Het paspoort blijft dicht tot de zzp'er het deelt of een klus accepteert.** `shares_passport` is zijn keuze per bedrijf, staat standaard uit, en alleen hij kan hem zetten. Dit vervangt de ene schakelaar voor alle eerdere opdrachtgevers uit 1.5.
- **Een relatie beeindigen kan van beide kanten.** Het paspoort gaat dan dicht. Wat er aan klussen, dossiers en getekende afspraken ligt, blijft staan.
- **De werkende kant is in de kern altijd een zzp'er**: een eenmanszaak met de persoon die het werk doet. Een bedrijf dat crew levert komt met Planning, in de fase MP.
- **Er is nog steeds geen zoekfunctie.** Je nodigt uit op e-mailadres en ziet een naam pas wanneer de ander reageert.

De twee handelingen van de gebruiker zelf zijn databasefuncties, omdat ze geen e-mail en geen token nodig hebben:

```sql
create or replace function set_passport_sharing(target_connection uuid, share boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  update connections
     set shares_passport = share,
         shares_passport_changed_at = now()
   where id = target_connection
     and state = 'active'
     and worker_profile_id = auth.uid();
  if not found then
    raise exception 'Not allowed to change sharing for this connection';
  end if;
end $$;

create or replace function end_connection(target_connection uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  c connections;
  side text;
begin
  select * into c from connections where id = target_connection and state <> 'ended';
  if c.id is null then
    raise exception 'Not allowed to end this connection';
  end if;
  if c.worker_profile_id = auth.uid() then
    side := 'worker';
  elsif c.hiring_org_id is not null
        and has_org_role(c.hiring_org_id, array['owner','planner']::org_role[]) then
    side := 'hiring_org';
  else
    raise exception 'Not allowed to end this connection';
  end if;
  update connections
     set state = 'ended', ended_at = now(), ended_by_side = side,
         shares_passport = false, shares_passport_changed_at = now()
   where id = c.id;
end $$;
```

### 5.9 Afspraken

De prijs en de voorwaarden horen bij de klus en niet bij de rol (FLOWS KE-3, KORDIS-DOSSIER 10.2). Een set afspraken is een eigen rij, en die rij verandert nooit. Dezelfde tabel wordt op drie plekken gebruikt: als de eigen voorwaarden van de zzp'er in zijn paspoort, in een vaste afspraak tussen een bedrijf en een zzp'er, en bij een klus.

```sql
create table terms_sets (
  id                  uuid primary key default gen_random_uuid(),
  authored_by_org_id  uuid not null references organizations(id),
  authored_by         uuid not null references profiles(id),
  rate_cents          integer not null check (rate_cents >= 0),   -- zonder btw
  rate_unit           text not null check (rate_unit in ('hour', 'day', 'fixed')),
  hours_per_day       numeric(4,2) check (hours_per_day > 0 and hours_per_day <= 24),
                                                  -- bij een dagprijs: de uren die bij een dag horen

  -- een toeslag is een percentage van de prijs, of een vast bedrag per uur of per dag
  surcharge_night_pct     smallint check (surcharge_night_pct >= 100),    -- 150 = anderhalf keer de prijs
  surcharge_night_cents   integer  check (surcharge_night_cents > 0),
  surcharge_night_unit    text     check (surcharge_night_unit in ('hour', 'day')),
  surcharge_weekend_pct   smallint check (surcharge_weekend_pct >= 100),
  surcharge_weekend_cents integer  check (surcharge_weekend_cents > 0),
  surcharge_weekend_unit  text     check (surcharge_weekend_unit in ('hour', 'day')),
  surcharge_holiday_pct   smallint check (surcharge_holiday_pct >= 100),
  surcharge_holiday_cents integer  check (surcharge_holiday_cents > 0),
  surcharge_holiday_unit  text     check (surcharge_holiday_unit in ('hour', 'day')),

  travel_time_own_minutes smallint check (travel_time_own_minutes >= 0),  -- reistijd voor eigen tijd, per dag
  travel_time_paid_pct    smallint check (travel_time_paid_pct between 0 and 100),
                                                  -- daarna betaald tegen dit deel van de prijs
  travel_cost_kind    text not null default 'none'
                      check (travel_cost_kind in ('none', 'per_km', 'actual')),
  travel_cost_cents_per_km integer,
  lodging             text not null default 'none'
                      check (lodging in ('none', 'hotel', 'holiday_home', 'other')),
  meal_breakfast      boolean not null default false,
  meal_lunch          boolean not null default false,
  meal_dinner         boolean not null default false,
  cancellation        text,                       -- leeg is "geen regeling"
  payment_term_days   smallint check (payment_term_days > 0),
  note                text,
  created_at          timestamptz not null default now(),
  check ((travel_cost_kind = 'per_km') = (travel_cost_cents_per_km is not null)),
  check (rate_unit <> 'day' or hours_per_day is not null),
  check (num_nonnulls(surcharge_night_pct, surcharge_night_cents) <= 1),
  check ((surcharge_night_cents is null) = (surcharge_night_unit is null)),
  check (num_nonnulls(surcharge_weekend_pct, surcharge_weekend_cents) <= 1),
  check ((surcharge_weekend_cents is null) = (surcharge_weekend_unit is null)),
  check (num_nonnulls(surcharge_holiday_pct, surcharge_holiday_cents) <= 1),
  check ((surcharge_holiday_cents is null) = (surcharge_holiday_unit is null))
);

create index on terms_sets (authored_by_org_id);

-- de eigen voorwaarden van de zzp'er, in zijn paspoort
create table own_terms (
  id           uuid primary key default gen_random_uuid(),
  org_id       uuid not null references organizations(id) on delete cascade,
  name         text not null,            -- 'als bouwer', 'met de leiding'
  terms_set_id uuid not null references terms_sets(id),
  archived_at  timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index on own_terms (org_id) where archived_at is null;

-- de vaste afspraak tussen een bedrijf en een zzp'er
create table standing_agreements (
  id             uuid primary key default gen_random_uuid(),
  connection_id  uuid not null references connections(id) on delete restrict,
  name           text not null,
  terms_set_id   uuid references terms_sets(id),   -- wat nu op tafel ligt, of wat is getekend
  state          standing_agreement_state not null default 'draft',
  effective_from date,
  supersedes_id  uuid references standing_agreements(id),
  signed_at      timestamptz,
  ended_at       timestamptz,
  ended_reason   text,
  created_by     uuid not null references profiles(id),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  check (state not in ('awaiting_signature', 'signed')
         or (terms_set_id is not null and effective_from is not null)),
  check (state <> 'signed' or signed_at is not null),
  check (state <> 'ended' or ended_at is not null)
);

create index on standing_agreements (connection_id) where state = 'signed';

-- elk voorstel en elk antwoord erop: het spoor van wie wat inbracht
create table terms_proposals (
  id                    uuid primary key default gen_random_uuid(),
  standing_agreement_id uuid references standing_agreements(id) on delete cascade,
  booking_id            uuid references bookings(id) on delete cascade,
  terms_set_id          uuid not null references terms_sets(id),
  side                  text not null check (side in ('hiring_org', 'worker')),
  proposed_by           uuid not null references profiles(id),
  note                  text,
  state                 text not null default 'open'
                        check (state in ('open', 'accepted', 'countered', 'declined', 'withdrawn')),
  responded_by          uuid references profiles(id),
  responded_at          timestamptz,
  created_at            timestamptz not null default now(),
  check ((standing_agreement_id is null) <> (booking_id is null)),
  check (state = 'open' or responded_at is not null)
);

create index on terms_proposals (standing_agreement_id) where standing_agreement_id is not null;
create index on terms_proposals (booking_id) where booking_id is not null;
```

**Een set verandert nooit.** Er is geen update en geen delete op `terms_sets`, voor niemand. Verandert er iets, dan komt er een nieuwe rij. Dat is wat "de oude blijft staan bij de klussen die eronder vielen" in de database betekent: een boeking uit maart wijst naar de set uit maart.

**Kordis stelt nooit een prijs of een voorwaarde voor.** Er is geen kolom met een standaard, geen voorbeeldbedrag en geen functie die een set vult. Een set komt altijd van een persoon, en `authored_by` zegt wie.

**Een toeslag is een percentage of een vast bedrag.** Per toeslag (nacht, weekend, feestdag, en met Planning ook avond: P.4, ARCHITECTUUR 3.89) vult de persoon een van de twee in, of niets. Bij een bedrag kiest hij of het per uur of per dag geldt. De tabel weigert een toeslag met allebei, en een bedrag zonder eenheid. Omdat elke set zijn eigen toeslagen heeft, kan het per soort werk en per opdrachtgever verschillen.

**Een dagprijs heeft altijd uren.** Zonder de uren die bij een dag horen valt een dagprijs niet te vergelijken met de wettelijke grens, en weet een opdrachtgever niet wat een dag is. De tabel weigert hem daarom. In 2.0 was dat alleen een regel van de pagina.

**De eigen voorwaarden van de zzp'er** staan in `own_terms`. Hij kan er meer hebben, elk met een eigen naam. Past hij ze aan, dan wijst de rij naar een nieuwe set. Niemand anders leest deze tabel: een bedrijf ziet de voorwaarden pas wanneer de zzp'er ze als voorstel aanbiedt.

**Opslaan en verwijderen** gaan via `save_own_terms(org, set, naam, waarden)` en `remove_own_terms(set)` (migratie 0034, ARCHITECTUUR 3.60). Elke versie in `terms_sets` weet via `own_terms_id` van welke eigen set hij is. Opslaan maakt een nieuwe versie en laat de vorige staan. Verwijderen haalt een set met al zijn versies weg als geen versie in een klus, vaste afspraak, voorstel of antwoord op een uitvraag staat; anders gaat hij naar het archief. `own_terms_offered(set)` zegt vooraf welke van de twee. De browser leest `own_terms`, maar schrijft hem niet.

**De vaste afspraak** doorloopt vijf standen:

| Stand | Betekenis |
|---|---|
| `draft` | een kant is aan het invullen |
| `proposed` | er ligt een voorstel bij de ander |
| `awaiting_signature` | beide kanten hebben hetzelfde staan, het document ligt ter ondertekening |
| `signed` | door beiden getekend, een keer |
| `ended` | vervangen door een nieuwe, of gestopt |

- **Een getekende afspraak wordt niet gewijzigd.** Een wijziging is een nieuwe rij met `supersedes_id` en een eigen ingangsdatum. De oude gaat op `ended` op de dag dat de nieuwe ingaat.
- **Er kunnen meer afspraken naast elkaar staan** bij een relatie, elk met een eigen naam.
- **Het getekende document** is een rij in `documents` met `kind = 'standing_agreement'` (7.1).
- **Alle overgangen lopen via edge functions** (hoofdstuk 12). Geen client schrijft in deze tabel.

**Het spoor van voorstellen** in `terms_proposals` doet twee dingen. Het laat beide kanten onderhandelen tot ze hetzelfde hebben staan. En het is het feit dat bij vraag 7 op het scherm staat: wie de voorwaarden inbracht en of de ander ze heeft aangepast (KORDIS-DOSSIER 3.5). Een voorstel hoort bij een vaste afspraak of bij een klus, nooit bij allebei.

- **Bij een klus zonder vaste afspraak** vult het bedrijf een set in. `send-booking-invite` legt die vast als voorstel van de inhurende kant. Accepteert de zzp'er, dan gaat het voorstel op `accepted`.
- **Andere afspraken voor een klus** (FLOWS KE-24) zijn een voorstel van de zzp'er bij die boeking. Gaat het bedrijf akkoord, dan zet `respond-to-terms` de nieuwe set op de boeking en is de boeking daarmee geaccepteerd: het voorstel van de zzp'er was zijn ja onder die voorwaarden. Wijst het bedrijf het af, dan blijft de oorspronkelijke uitnodiging staan.

De vaste afspraak op een boeking zetten loopt via een functie. Een projectleider mag een klus voorbereiden, maar leest de vaste afspraken van het bedrijf niet: daar staan de prijzen van het hele netwerk in. De functie zet de afspraak op de boeking zonder dat hij de tabel hoeft te lezen. Daarna leest hij de set via zijn eigen boeking.

```sql
create or replace function standing_agreement_names(target_connection uuid)
returns table (id uuid, name text, effective_from date)
language sql stable security definer set search_path = public as $$
  select s.id, s.name, s.effective_from
    from standing_agreements s
    join connections c on c.id = s.connection_id
   where s.connection_id = target_connection
     and s.state = 'signed'
     and has_org_role(c.hiring_org_id, array['owner','planner','project_lead']::org_role[])
   order by s.name
$$;

create or replace function apply_standing_agreement(target_booking uuid,
                                                    target_agreement uuid default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  b bookings;
  s standing_agreements;
  n integer;
begin
  select * into b from bookings where id = target_booking;
  if b.id is null or b.state <> 'draft' or b.connection_id is null
     or not manages_booking(b.id) then
    raise exception 'Not allowed to set terms on this booking';
  end if;

  select count(*) into n
    from standing_agreements
   where connection_id = b.connection_id and state = 'signed'
     and effective_from <= b.starts_on;

  if target_agreement is null and n <> 1 then
    return null;                 -- geen of meer dan een: de aanroeper kiest op naam
  end if;

  select * into s
    from standing_agreements
   where connection_id = b.connection_id and state = 'signed'
     and effective_from <= b.starts_on
     and (target_agreement is null or id = target_agreement);
  if s.id is null then
    raise exception 'Unknown agreement for this booking';
  end if;

  update bookings
     set standing_agreement_id = s.id, terms_set_id = s.terms_set_id
   where id = b.id;
  return s.id;
end $$;
```

**De feiten bij vraag 7 en 8** komen uit een functie, zodat de interface ze niet zelf hoeft af te leiden:

```sql
create or replace function booking_terms_facts(target_booking uuid)
returns table (
  first_side             text,      -- wie het eerste voorstel deed
  proposals              bigint,    -- hoeveel voorstellen er zijn gedaan
  both_sides_proposed    boolean,   -- de ander heeft aangepast
  deviates_from_standing boolean,   -- voor deze klus is iets anders afgesproken
  rate_unit              text
)
language sql stable security definer set search_path = public as $$
  with b as (
    select * from bookings where id = target_booking and can_read_booking(id)
  ),
  p as (
    select tp.side, tp.created_at, tp.booking_id
      from terms_proposals tp
      join b on tp.booking_id = b.id
             or (b.standing_agreement_id is not null
                 and tp.standing_agreement_id = b.standing_agreement_id)
  )
  select (select side from p order by created_at limit 1),
         (select count(*) from p),
         (select count(distinct side) > 1 from p),
         b.standing_agreement_id is not null
           and exists (select 1 from standing_agreements s
                        where s.id = b.standing_agreement_id
                          and s.terms_set_id is distinct from b.terms_set_id),
         (select ts.rate_unit from terms_sets ts where ts.id = b.terms_set_id)
    from b
$$;
```

De functie geeft feiten terug en kiest geen antwoord. Dat blijft van de planner.

**De snelle route** (KORDIS-DOSSIER 3.7) kan alleen als er niets in de weg staat. Wat er in de weg staat, zegt een functie:

```sql
create or replace function fast_route_blockers(target_booking uuid)
returns text[] language sql stable security definer set search_path = public as $$
  with gap as (
    select make_interval(months => setting_int('fast_route_max_gap_months')) as max_gap
  )
  select array_remove(array[
    case when not exists (
           select 1 from bookings b
             join standing_agreements s on s.id = b.standing_agreement_id
            where b.id = target_booking and s.state = 'signed')
         then 'no_standing_agreement' end,
    case when not exists (
           select 1 from bookings b
             join connections c on c.id = b.connection_id
            where b.id = target_booking and c.state = 'active' and c.shares_passport)
         then 'passport_not_shared' end,
    case when not exists (
           select 1 from bookings b
             join profile_intakes pi on pi.profile_id = b.worker_profile_id
            where b.id = target_booking and pi.valid_until >= current_date)
         then 'no_valid_intake' end,
    case when booking_missing_required(target_booking) > 0
         then 'certificate_missing' end,
    case when booking_has_custom_requirements(target_booking)
         then 'certificate_needs_manual_check' end,
    case when not exists (
           select 1 from bookings b
             join bookings prev on prev.hiring_org_id = b.hiring_org_id
                               and prev.worker_profile_id = b.worker_profile_id
            where b.id = target_booking and prev.id <> b.id
              and prev.state = 'accepted'
              and prev.ends_on >= (current_date - gap.max_gap)::date)
          and not exists (
           select 1 from bookings b
             join standing_agreements s on s.id = b.standing_agreement_id
            where b.id = target_booking
              and s.signed_at >= now() - gap.max_gap)
         then 'last_contact_too_long_ago' end
  ], null)
    from gap
   where manages_booking(target_booking)
$$;
```

Een lege lijst betekent dat de snelle route kan. Geen antwoord betekent dat de aanroeper deze boeking niet beheert. De termijn is zes maanden, besloten op 19-12, en staat in de instellingen (3.7). De functie leest hem daar. Wie net heeft kennisgemaakt en nog geen klus deed, telt vanaf de dag dat de vaste afspraak is getekend. De twee functies over certificaten staan in 6.1.


**De functies van de vaste afspraak (migratie 0042, ARCHITECTUUR 3.66).** Alles met de service role en `p_actor`, aangeroepen door de edge functions. `propose_standing_terms` maakt een nieuwe afspraak (ook bij de uitnodiging, een keer, en als vervanging met `supersedes_id`) of een tegenvoorstel op het open voorstel van de andere kant; elke keer een nieuwe rij in `terms_sets` via `insert_agreement_terms`, die een vaste prijs weigert. `respond_standing_terms` geeft akkoord (de afspraak naar `awaiting_signature`) of wijst af (de afspraak naar `ended`, `ended_reason = 'declined'`). `end_standing_agreement` beeindigt voor nieuwe klussen en trekt open voorstellen in. Lezen voor wie ingelogd is: `connection_agreements` (per afspraak wat op tafel ligt en het open voorstel met de set ervoor; een projectleider krijgt niets) en `connection_agreement_states` voor de lijsten. `intro_terms` geeft D5 het eerste voorstel bij een token. Meldingen: `terms_proposed`, `terms_agreed`, `terms_declined`, `standing_ended`.

### 5.10 De uitvraag

Het bedrijf stuurt mensen uit zijn netwerk een lijst met projecten, rollen en dagen. De zzp'er zegt per project of hij kan. Daarna wijst het bedrijf toe (FLOWS KE-23).

```sql
create table inquiries (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references organizations(id) on delete cascade,
  title       text,
  message     text,
  feedback_by date,                      -- tot en met deze dag geldt een ja
  state       inquiry_state not null default 'draft',
  sent_at     timestamptz,
  closed_at   timestamptz,
  created_by  uuid not null references profiles(id),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  check (state = 'draft' or (feedback_by is not null and sent_at is not null))
);

create index on inquiries (org_id, created_at desc);

-- waar het om gaat: een rol op een project, voor een periode
create table inquiry_items (
  id              uuid primary key default gen_random_uuid(),
  inquiry_id      uuid not null references inquiries(id) on delete cascade,
  project_id      uuid not null references projects(id),
  project_role_id uuid not null references project_roles(id),
  starts_on       date not null,
  ends_on         date not null,
  sort_order      smallint not null default 0,
  check (ends_on >= starts_on),
  unique (inquiry_id, project_role_id, starts_on, ends_on)
);

create index on inquiry_items (project_id);

-- aan wie
create table inquiry_recipients (
  id            uuid primary key default gen_random_uuid(),
  inquiry_id    uuid not null references inquiries(id) on delete cascade,
  connection_id uuid not null references connections(id),
  sent_at       timestamptz,
  viewed_at     timestamptz,
  responded_at  timestamptz,
  unique (inquiry_id, connection_id)
);

create index on inquiry_recipients (connection_id);

-- het antwoord van een persoon op een regel, en wat het bedrijf ermee deed
create table inquiry_responses (
  id              uuid primary key default gen_random_uuid(),
  inquiry_item_id uuid not null references inquiry_items(id) on delete cascade,
  recipient_id    uuid not null references inquiry_recipients(id) on delete cascade,
  answer          text not null check (answer in ('yes', 'no', 'partly')),
  available_days  date[],                -- bij deels: welke dagen
  note            text,
  standing_agreement_id uuid references standing_agreements(id),  -- onder welke vaste afspraak
  proposed_terms_set_id uuid references terms_sets(id),           -- andere voorwaarden voor dit project
  responded_at    timestamptz not null default now(),
  valid_until     date not null,         -- tot en met deze dag geldt een ja
  outcome         text check (outcome in ('assigned', 'not_this_time')),
  decided_by      uuid references profiles(id),
  decided_at      timestamptz,
  unique (inquiry_item_id, recipient_id),
  check (answer <> 'partly' or available_days is not null),
  check ((outcome is null) = (decided_at is null))
);

create index on inquiry_responses (recipient_id);
```

- **De standaardtermijn is vijf dagen.** `feedback_by` krijgt bij het maken de dag van versturen plus vijf, en de planner kan hem aanpassen. De vijf staat in de instellingen (3.7). Er is geen bovengrens voor het bedrijf.
- **De grens ligt bij de zzp'er.** Hij stelt zelf in hoe lang hij dagen hooguit vasthoudt (`profiles.hold_days`, standaard veertien). Een ja geldt tot de vroegste van de datum van het bedrijf en zijn eigen termijn. Die datum staat bij het antwoord, in `valid_until`, en het bedrijf ziet hem. Wijzigt de zzp'er zijn termijn, dan geldt dat voor antwoorden die hij daarna geeft.
- **Een uitvraag gaat alleen naar het eigen netwerk.** Een ontvanger is een relatie uit 5.8, of alle relaties in een groep. Wie niet in het netwerk zit, kan geen uitvraag krijgen.
- **De zzp'er antwoordt per regel**: ja, nee of deels, met de dagen erbij. Hij kan erbij zeggen onder welke van zijn vaste afspraken, of voor dit ene project andere voorwaarden voorstellen (FLOWS KE-24).
- **Een ja binnen de termijn is zijn akkoord.** Wijst het bedrijf toe op of voor `valid_until` van het antwoord, dan maakt `assign-inquiry` een boeking die meteen `accepted` is, met `origin = 'inquiry'`. Er komt geen tweede klik. Stelde de zzp'er andere voorwaarden voor, dan is toewijzen ook het akkoord op die voorwaarden.
- **Na de termijn is de zzp'er vrij.** Wijst het bedrijf dan nog toe, dan wordt het een gewone uitnodiging met `state = 'sent'`.
- **Wie deels kan, wordt toegewezen op de dagen uit zijn antwoord.** `assign-inquiry` maakt de boeking voor die dagen, niet voor de hele regel.
- **Aanpassen kan tot hij is toegewezen.** `respond-to-inquiry` werkt het antwoord bij zolang er geen uitkomst is, en zet `valid_until` opnieuw.
- **Een uitvraag naar iemand zonder vaste afspraak mag.** Hij kan bij zijn antwoord zijn voorwaarden meesturen. Deed hij dat, dan is toewijzen binnen de termijn het akkoord daarop, zoals hierboven. Stuurde hij niets mee, dan maakt toewijzen een concept bij het inhuren (E6), waar de planner de afspraken invult (E15 5). Er gaat dan nog niets weg en er telt nog geen gratis dossier af. Bijgewerkt bij stap 2.14.
- **Iedereen krijgt terugkoppeling.** `outcome` is toegewezen of dit keer niet. Sluiten zonder dat iedereen een uitkomst heeft kan niet: `close-inquiry` zet de rest op dit keer niet.
- **De uitvraag komt in het dossier.** Bij het vastleggen neemt `lock-dossier` de regel, het antwoord en de data op in de snapshot (6.3).
- **Wat migratie 0055 erbij zet** (stap 2.14). `inquiry_items.places`: hoeveel plekken een regel heeft. `inquiry_recipients.skipped_items`: de regels die niet naar deze persoon gaan, omdat hij al op dat project staat; wie geen regel overhoudt, krijgt de uitvraag niet. `inquiry_recipients.reminded_at`, `inquiry_responses.changed_at` en `terms_note`, en `inquiries.answers_mailed_at`, zodat de mail over nieuwe antwoorden hooguit een keer per dag gaat. Een concept bewaart de app met `save_inquiry_draft`, in een keer; versturen vraagt een titel. Elke ontvanger krijgt een token `inquiry`, dat een dag na de laatste dag van de uitvraag vervalt, of een dag na `feedback_by` als die later valt. Lezen gaat via `inquiry_overview`, `inquiry_detail`, `my_inquiries` en `my_inquiry`; die laatste geeft per regel wat er in zijn eigen agenda botst, en alleen hem (N171 tot en met N178).

Hoe vaak iemand bij dit bedrijf ja en nee zei, is het feit dat bij vraag 13 op het scherm staat (KORDIS-DOSSIER 3.5). Akkoord op 19-12, met DOSSIER 0.3. De optelling staat alleen bij vraag 13 van een dossier, niet bij de persoon in het netwerk.

```sql
create or replace function inquiry_history(target_connection uuid)
returns table (asked bigint, said_yes bigint, said_no bigint)
language sql stable security definer set search_path = public as $$
  select count(*),
         count(*) filter (where r.answer in ('yes', 'partly')),
         count(*) filter (where r.answer = 'no')
    from inquiry_recipients rc
    join inquiries i       on i.id = rc.inquiry_id
    join inquiry_items it  on it.inquiry_id = i.id
    left join inquiry_responses r
           on r.inquiry_item_id = it.id and r.recipient_id = rc.id
   where rc.connection_id = target_connection
     and i.state in ('sent', 'closed')
     and exists (select 1 from connections c
                  where c.id = target_connection
                    and has_org_role(c.hiring_org_id,
                                     array['owner','planner','project_lead']::org_role[]))
$$;
```

De functie telt alleen wat er tussen dit bedrijf en deze persoon is gebeurd. Wat hij bij andere bedrijven deed, is hier niet op te vragen.

Tot wanneer een ja geldt, rekent een functie uit, zodat het op een plek gebeurt. Alleen `respond-to-inquiry` roept hem aan:

```sql
create or replace function inquiry_hold_until(target_recipient uuid, answered_on date default current_date)
returns date language sql stable security definer set search_path = public as $$
  select least(i.feedback_by, answered_on + p.hold_days)
    from inquiry_recipients rc
    join inquiries i   on i.id = rc.inquiry_id
    join connections c on c.id = rc.connection_id
    join profiles p    on p.id = c.worker_profile_id
   where rc.id = target_recipient
$$;

revoke execute on function inquiry_hold_until(uuid, date) from public, anon, authenticated;
```

---

## 6. Het dossier

*Wat dit is: het hart van het product. Eerst de rollen, omdat de vragen over het werk een keer per rol worden beantwoord. Daarna wat er per boeking wordt vastgelegd: hoe er feitelijk gewerkt wordt, wat daar volgens het afwegingskader uit volgt, en wie dat wanneer heeft beoordeeld.*

### 6.1 Rollen

Een rol is van het bedrijf: een eigen naam en een eigen lijst vereiste certificaten (KORDIS-DOSSIER hoofdstuk 6). Er is geen gedeelde lijst en er zijn geen vakgebieden. De tabellen `disciplines`, `discipline_certificates`, `role_profiles`, `role_profile_certificates` en `role_profile_question_hints` uit 1.5 vervallen.

Er zijn drie lagen:

| Laag | Tabel | Wat het is |
|---|---|---|
| Voorbeeld | `example_roles` | een paar voorbeelden per sector, door ons geleverd |
| Rol van het bedrijf | `work_roles` | de eigen rollen, bewaard om opnieuw te gebruiken |
| Rol op een project | `project_roles` | de rol op dit ene project, met periode, werkland, eisen en de elf antwoorden |

De tabel heet `work_roles` en niet `roles`, om verwarring te voorkomen met `org_role`: dat is de rol van een collega binnen het bedrijf.

**Sinds stap 2.3 (migratie 0039, ARCHITECTUUR 3.63)** loopt alles rond rollen via functies. Een rol op een project hoort altijd bij een `work_roles`; een rol die niet bij Onze rollen staat heeft `is_listed = false`. Antwoorden die van een eerdere rol komen staan er als `is_proposal` en gaan niet naar een dossier. Een eis toevoegen na het uitnodigen doet de functie `add_role_requirement` in de database, niet de edge function hieronder.

```sql
-- voorbeelden, door Kordis geleverd
create table example_roles (
  key        text primary key,            -- 'rigger', 'stagehand', 'forklift_driver'
  sector_key text not null references sectors(key),
  name       jsonb not null,
  sort_order smallint not null default 0,
  is_active  boolean not null default true
);

create table example_role_certificates (
  example_key text not null references example_roles(key) on delete cascade,
  type_key    text not null references certificate_types(key),
  primary key (example_key, type_key)
);

-- de rollen van het bedrijf
create table work_roles (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references organizations(id) on delete cascade,
  name        text not null,
  description text,
  example_key text references example_roles(key),   -- waar hij van is overgenomen, puur informatief
  archived_at timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create unique index on work_roles (org_id, lower(name)) where archived_at is null;

create table work_role_certificates (
  id           uuid primary key default gen_random_uuid(),
  work_role_id uuid not null references work_roles(id) on delete cascade,
  type_key     text not null references certificate_types(key),
  custom_name  text,
  check ((type_key = 'other') = (custom_name is not null))
);

create unique index on work_role_certificates
  (work_role_id, type_key, coalesce(lower(custom_name), ''));

-- de rol op een project
create table project_roles (
  id                   uuid primary key default gen_random_uuid(),
  project_id           uuid not null references projects(id) on delete cascade,
  hiring_org_id        uuid not null references organizations(id),  -- wie op deze rol inhuurt
  work_role_id         uuid not null references work_roles(id),
  name                 text not null,          -- de naam op het moment van toevoegen
  headcount            smallint not null default 1 check (headcount > 0),
  starts_on            date not null,
  ends_on              date not null,
  work_country_code    char(2) not null default 'NL',
  checklist_version_id uuid not null references checklist_versions(id),
  archived_at          timestamptz,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  check (ends_on >= starts_on)
);

create index on project_roles (project_id) where archived_at is null;

create table project_role_certificates (
  id              uuid primary key default gen_random_uuid(),
  project_role_id uuid not null references project_roles(id) on delete cascade,
  type_key        text not null references certificate_types(key),
  custom_name     text,
  added_by        uuid references profiles(id),
  created_at      timestamptz not null default now(),    -- zo is te zien welke eis er later bij kwam
  check ((type_key = 'other') = (custom_name is not null))
);

create unique index on project_role_certificates
  (project_role_id, type_key, coalesce(lower(custom_name), ''));

-- de elf antwoorden over het werk, een keer per rol op een project
create table project_role_answers (
  id              uuid primary key default gen_random_uuid(),
  project_role_id uuid not null references project_roles(id) on delete cascade,
  question_id     uuid not null references checklist_questions(id),
  value           text not null,
  note            text,
  answered_by     uuid not null references profiles(id),
  answered_at     timestamptz not null default now(),
  unique (project_role_id, question_id)
);
```

- **Een rol op een project is een kopie, geen verwijzing.** De naam en de vereiste certificaten worden bij het toevoegen overgenomen van de rol van het bedrijf. Past het bedrijf die rol later aan, dan verandert er niets aan een project dat al loopt.
- **`hiring_org_id` zegt wie op deze rol inhuurt.** Meestal is dat het bedrijf van het project. In een keten is het de hoofdopdrachtnemer: hij zet zijn eigen rollen op het project van het eindbedrijf, voor de mensen die hij meebrengt. Zijn antwoorden zijn van hem, en het eindbedrijf leest ze niet (10.4).
- **De antwoorden van een rol horen bij een checklistversie.** `checklist_version_id` is de versie die gold toen de rol op het project kwam. Elk dossier op die rol krijgt dezelfde versie (6.3).
- **Een rol heeft geen prijs.** De kolommen `start_rate_cents` en `start_rate_source` uit 1.5 zijn weg.
- **Een eis met Anders** heeft een eigen naam. De database kan die niet zelf afvinken, dus hij telt niet mee als ontbrekend en staat apart als zelf te controleren.

Een voorbeeld overnemen en een rol op een project zetten zijn databasefuncties, omdat ze in een handeling meer dan een tabel vullen:

```sql
create or replace function adopt_example_role(target_org uuid, example text,
                                              role_name text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  new_id uuid;
begin
  if not has_org_role(target_org, array['owner','planner','project_lead']::org_role[]) then
    raise exception 'Not allowed to add a role for this organisation';
  end if;

  insert into work_roles (org_id, name, example_key)
  select target_org, coalesce(role_name, t(e.name)), e.key
    from example_roles e
   where e.key = example and e.is_active
  returning id into new_id;

  if new_id is null then
    raise exception 'Unknown example role';
  end if;

  insert into work_role_certificates (work_role_id, type_key)
  select new_id, c.type_key
    from example_role_certificates c
   where c.example_key = example;

  return new_id;
end $$;

create or replace function add_project_role(
  target_project uuid,
  target_org     uuid,
  target_role    uuid,
  role_headcount smallint default 1,
  starts         date default null,
  ends           date default null,
  country        char(2) default null
)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  p projects;
  r work_roles;
  v uuid;
  new_id uuid;
begin
  select * into p from projects where id = target_project;
  select * into r from work_roles where id = target_role;

  if p.id is null or r.id is null or r.archived_at is not null
     or r.org_id <> target_org
     or not can_manage_bookings(target_org, p.id)
     or not (p.org_id = target_org
             or exists (select 1 from bookings b          -- hoofdopdrachtnemer op dit project
                         where b.project_id = p.id
                           and b.worker_org_id = target_org
                           and b.state = 'accepted')) then
    raise exception 'Not allowed to add this role to this project';
  end if;

  select id into v from checklist_versions where is_current;
  if v is null then
    raise exception 'No current checklist version';
  end if;

  insert into project_roles (project_id, hiring_org_id, work_role_id, name, headcount,
                             starts_on, ends_on, work_country_code, checklist_version_id)
  values (p.id, target_org, r.id, r.name, role_headcount,
          coalesce(starts, p.starts_on), coalesce(ends, p.ends_on),
          coalesce(country, p.country_code), v)
  returning id into new_id;

  insert into project_role_certificates (project_role_id, type_key, custom_name, added_by)
  select new_id, c.type_key, c.custom_name, auth.uid()
    from work_role_certificates c
   where c.work_role_id = r.id;

  return new_id;
end $$;
```

**Na het uitnodigen ligt de rol vast, op een ding na.** De uitnodiging noemde de naam, de periode, het werkland en de eisen. Zodra er op een rol iemand is uitgenodigd, wijzigen die niet meer. Een vereist certificaat toevoegen kan wel:

```sql
-- is er op deze rol al iemand uitgenodigd
create or replace function project_role_has_invites(target_role uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from booking_roles br
      join bookings b on b.id = br.booking_id
     where br.project_role_id = target_role
       and b.state in ('sent', 'accepted')
  )
$$;

-- de periode en het werkland van een rol wijzigen kan tot er iemand is uitgenodigd
create or replace function reschedule_project_role(target_role uuid, starts date, ends date,
                                                   country char(2) default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not can_manage_project_role(target_role) or project_role_has_invites(target_role) then
    raise exception 'Not allowed to change the period of this role';
  end if;
  update project_roles
     set starts_on = starts, ends_on = ends,
         work_country_code = coalesce(country, work_country_code)
   where id = target_role;
end $$;
```

- **Voor het uitnodigen** voegt wie de rol beheert zelf eisen toe en haalt hij ze weg, en verschuift hij de periode met `reschedule_project_role`.
- **Na het uitnodigen** kan een eis er alleen bij, via `add-role-requirement` (hoofdstuk 12). Die functie schrijft de eis en stuurt iedereen in de rol een melding. De policy laat een client dan niet meer rechtstreeks toevoegen of verwijderen (10.7). Een eis wijzigen kan nooit: dat is een nieuwe rol.
- **De toegevoegde eis telt meteen als ontbrekend**, bij de klus, in de keten (10.4) en voor de snelle route (5.9), tot de persoon het certificaat heeft.
- **Een vastgelegd dossier houdt de eisen van toen.** Die staan in de snapshot (6.3). `created_at` laat zien welke eis er later bij kwam.
- **Het aantal mensen en archiveren blijven vrij.** Dat stond niet in de uitnodiging.
- **In 2.0 kon de periode van een rol na het uitnodigen nog via de client worden gewijzigd.** Dat is hiermee dicht.

Of iemand aan de eisen van zijn rollen voldoet, zeggen twee functies. Ze zijn er voor andere functies en niet voor een client: ze geven een telling terug over een boeking, en zo'n telling mag alleen naar wie die boeking of de keten erboven beheert.

```sql
-- hoeveel vereiste certificaten ontbreken of zijn verlopen op de eerste dag van de klus
create or replace function booking_missing_required(target_booking uuid)
returns bigint language sql stable security definer set search_path = public as $$
  select count(distinct prc.type_key)
    from bookings b
    join booking_roles br on br.booking_id = b.id
    join project_role_certificates prc on prc.project_role_id = br.project_role_id
   where b.id = target_booking
     and prc.type_key <> 'other'
     and not exists (
       select 1 from profile_certificates pc
        where pc.profile_id = b.worker_profile_id
          and pc.type_key = prc.type_key
          and pc.archived_at is null
          and (pc.valid_until is null or pc.valid_until >= b.starts_on)
     )
$$;

-- is er een eis met een eigen naam, die een mens moet controleren
create or replace function booking_has_custom_requirements(target_booking uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1
      from booking_roles br
      join project_role_certificates prc on prc.project_role_id = br.project_role_id
     where br.booking_id = target_booking
       and prc.type_key = 'other'
  )
$$;

revoke execute on function booking_missing_required(uuid) from public, anon, authenticated;
revoke execute on function booking_has_custom_requirements(uuid) from public, anon, authenticated;
```

De vereiste certificaten van een boeking zijn die van al haar rollen samen. Wie de boeking beheert, leest de eisen en het paspoort zelf en heeft deze functies niet nodig. De keten (10.4) en de snelle route (5.9) gebruiken ze wel.

**Er is geen checklistversie per rol.** De negen gezichtspunten zijn een wettelijk kader. Een nieuwe checklistversie bij een wetswijziging is er een, niet een per rol.

### 6.2 Checklist, versie-vast

```sql
create table checklist_versions (
  id              uuid primary key default gen_random_uuid(),
  version         text not null unique,      -- '2027.1'
  name            jsonb not null,
  is_current      boolean not null default false,
  source_url      text,
  source_note     text not null,             -- 'Afwegingskader Beoordeling arbeidsrelaties, 16-04-2026'
  last_checked_at date not null,
  published_at    timestamptz,
  created_at      timestamptz not null default now()
);

create unique index on checklist_versions (is_current) where is_current;

create table checklist_questions (
  id                   uuid primary key default gen_random_uuid(),
  checklist_version_id uuid not null references checklist_versions(id) on delete cascade,
  sort_order           smallint not null,
  viewpoint_key        text not null,        -- gezichtspunt uit Deliveroo
  viewpoint_name       jsonb not null,
  question             jsonb not null,       -- NL is bindend, zie 1.3
  help                 jsonb,
  options              jsonb not null,       -- [{value, label, direction}]
                                             -- direction: independent | employment | neutral
  scope                text not null check (scope in ('role', 'person')),
                                             -- role: een keer per rol op een project
                                             -- person: per persoon, bij het afronden
  review_at_completion boolean not null default false,
                                             -- staat bij het afronden altijd open (vraag 7, 8 en 9)
  shows_fact           text check (shows_fact in ('terms_origin', 'rate_unit', 'rate',
                                                  'intake', 'intake_and_inquiries')),
  allows_note          boolean not null default true,
  created_at           timestamptz not null default now(),
  unique (checklist_version_id, sort_order)
);

-- voorbeelden in de hulptekst, per sector
create table checklist_question_hints (
  id          uuid primary key default gen_random_uuid(),
  question_id uuid not null references checklist_questions(id) on delete cascade,
  sector_key  text not null references sectors(key),
  sort_order  smallint not null default 0,
  help        jsonb not null
);

create index on checklist_question_hints (question_id, sector_key);
```

Vragen zijn rijen en geen `jsonb`, anders dan bij de intake. Er wordt per gezichtspunt gerapporteerd en de onderbouwing wordt in de UI per vraag getoond.

Drie kolommen zijn nieuw en volgen KORDIS-DOSSIER 3.4 en 3.5:

- **`scope`** zegt in welke stap een vraag wordt beantwoord. In versie 2027.1 hebben vraag 1 tot en met 11 `role` en vraag 12 en 13 `person`.
- **`review_at_completion`** staat aan bij de vragen die over de afspraak gaan en niet over de rol: 7, 8 en 9. Die staan bij het afronden per persoon altijd open. Akkoord op 19-12, met DOSSIER 0.3.
- **`shows_fact`** zegt welk feit uit Kordis naast de vraag staat. De feiten komen uit `booking_terms_facts` (5.9), de afspraak zelf, de intake en `inquiry_history` (5.10).

**Voorbeelden hangen aan de sector**, niet meer aan een rol. Een vraag kan meer dan een voorbeeld hebben.

**Antwoorden dragen een richting, geen gewicht.** De Hoge Raad heeft bepaald dat er tussen de negen gezichtspunten geen rangorde bestaat en dat het aanbrengen daarvan aan de wetgever is. Een gewichtenmodel zou dus precies doen wat Kordis niet mag: rangschikken en daarmee oordelen. Elk antwoord wijst alleen ergens naartoe, en de uitkomst is een **telling van richtingen**. Nooit een score, cijfer of percentage. Zie KORDIS-DOSSIER hoofdstuk 4.

Een gepubliceerde versie wordt **nooit** gewijzigd. Wijzigt de wet, dan komt er een nieuwe versie en verandert `is_current`. Lopende dossiers en rollen op lopende projecten blijven wijzen naar hun eigen versie.

### 6.3 Het dossier zelf

Sinds 2.9 (migratie 0047, ARCHITECTUUR 3.70): `dossier_answers.confirmed_at` (een antwoord is bevestigd op E9) en `dossiers.role_answers_taken_at` (wanneer de antwoorden van de rollen zijn overgenomen). E9 leest via `dossier_completion`, opent via `open_dossier` en neemt een gewijzigde rol over via `adopt_role_answers`. `checklist_questions` is niet meer rechtstreeks te lezen.

Sinds P.11a (migratie 0081, ARCHITECTUUR 3.105): `dossier_answers.confirmed_how text not null default 'single'`, met een check op `single`, `all_person` en `all_role`, en `dossier_answers.facts_seen jsonb` (bij vraag 7, 8 en 9 de feiten uit `booking_terms_facts` die op het scherm stonden). `set_dossier_answer` schrijft `single`, en krijgt bij vraag 7, 8 en 9 de vingerafdruk van de afspraak op het scherm mee (`shown_facts`): is de afspraak intussen anders, dan weigert hij. Verandert alleen de toelichting van een rol, dan zet `reset_role_note` het antwoord met de oude toelichting weer open in een concept-dossier van een klus met alleen die rol. Twee functies, security definer, voor authenticated:

- `confirm_role_answers(p_dossier uuid) returns integer`: Ik heb alles gelezen. Bevestigt in een concept-dossier de onbevestigde antwoorden die gelijk zijn aan de rol, ook 7, 8 en 9 met `facts_seen`, met `all_person`. Controleert `manages_booking`.
- `confirm_role_answers_for_role(p_role uuid, p_bookings uuid[], p_role_answered_at timestamptz, p_facts text) returns table(booking_id uuid, result text)`: hetzelfde voor meer mensen van een rol, met `all_role`. Opent waar nodig het dossier. 7, 8 en 9 alleen als de vingerafdruk van `booking_terms_facts` gelijk is aan `p_facts`. Weigert per persoon met `multi_role`, `role_open`, `not_accepted`, `locked` of `stale`.

`answer_role_question` laat `answered_at` staan als het antwoord en de toelichting niet veranderen. `adopt_role_answers` zet alleen de rijen opnieuw klaar waarvan het antwoord van de rol veranderde. Verandert de afspraak na het bevestigen, dan staan 7, 8 en 9 in een concept weer open.

```sql
create table dossiers (
  id                   uuid primary key default gen_random_uuid(),
  booking_id           uuid not null references bookings(id) on delete cascade,
  checklist_version_id uuid not null references checklist_versions(id),

  state                dossier_state not null default 'draft',
  outcome              dossier_outcome,
  outcome_summary      jsonb,               -- per gezichtspunt: welke kant het op wijst
                                            -- [{viewpoint_key, direction, question_ids}]
                                            -- nooit een score of percentage

  -- afronden: wie de antwoorden voor deze persoon heeft bevestigd
  answers_confirmed_by uuid references profiles(id),
  answers_confirmed_at timestamptz,

  -- vastleggen: de verzegeling
  locked_at            timestamptz,
  locked_by            uuid references profiles(id),
  snapshot             jsonb,               -- bevroren kopie, zie hieronder
  snapshot_hash        text,                -- sha256 over snapshot

  withdrawn_at         timestamptz,
  withdrawn_reason     text,

  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),

  check (state <> 'locked' or (locked_at is not null and locked_by is not null
         and snapshot is not null and snapshot_hash is not null
         and answers_confirmed_by is not null)),
  check (state <> 'withdrawn' or (withdrawn_at is not null and withdrawn_reason is not null))
);

-- een lopend dossier per boeking; ingetrokken dossiers blijven ernaast bewaard
create unique index on dossiers (booking_id) where state <> 'withdrawn';
create index on dossiers (booking_id);

create table dossier_answers (
  id          uuid primary key default gen_random_uuid(),
  dossier_id  uuid not null references dossiers(id) on delete cascade,
  question_id uuid not null references checklist_questions(id),
  value       text not null,
  note        text,

  -- waar het antwoord vandaan komt
  source      text not null check (source in ('role', 'deviation', 'chosen', 'person')),
  project_role_id  uuid references project_roles(id),   -- de rol waarvan het is overgenomen
  role_answered_by uuid references profiles(id),        -- wie het bij de rol gaf
  role_answered_at timestamptz,
  role_values      jsonb,                               -- [{project_role_id, role_name, value}]

  answered_by uuid not null references profiles(id),    -- wie het voor deze persoon bevestigde of gaf
  answered_at timestamptz not null default now(),
  unique (dossier_id, question_id),
  check (source <> 'role' or project_role_id is not null),
  check (source not in ('deviation', 'chosen') or role_values is not null),
  check (source <> 'deviation' or note is not null)
);

create table dossier_decisions (
  id          uuid primary key default gen_random_uuid(),
  dossier_id  uuid not null references dossiers(id) on delete cascade,
  decision    text not null
              check (decision in ('proceed', 'adjust', 'switch_to_payroll', 'switch_to_agency',
                                  'employ', 'contract_directly', 'cancelled')),   -- DOSSIER 4.6
  rationale   text not null,
  decided_by  uuid not null references profiles(id),
  decided_at  timestamptz not null default now()
);
```

**Een dossier kan na intrekken opnieuw worden gemaakt.** In 1.5 stond er een harde `unique (booking_id)`, terwijl KORDIS-DOSSIER 4.6 zegt dat een ingetrokken dossier bewaard blijft en er een nieuw naast komt. Dat botste. De unieke index geldt nu alleen voor dossiers die niet zijn ingetrokken.

**Waar een antwoord vandaan komt, staat bij het antwoord** (KORDIS-DOSSIER 3.4 en 3.6):

| `source` | Betekenis | Wat erbij staat |
|---|---|---|
| `role` | overgenomen van de rol | de rol, en wie het daar wanneer gaf |
| `deviation` | afgeweken van de rol, voor deze persoon | het antwoord van de rol in `role_values`, en een verplichte toelichting |
| `chosen` | de rollen van deze persoon verschilden, de planner koos | de antwoorden van alle rollen in `role_values` |
| `person` | een vraag per persoon (12 en 13) | niets extra |

Zo is bij een controle te zien welk antwoord is overgenomen en welk bewust anders is gegeven. `answered_by` is altijd wie het antwoord voor deze persoon bevestigde of gaf. Wie het oorspronkelijk bij de rol gaf, staat ernaast.

Een dossier beginnen loopt via een functie. Die bepaalt de checklistversie en zet de antwoorden van de rollen klaar:

```sql
create or replace function prefill_dossier_answers(target_dossier uuid)
returns integer language plpgsql security definer set search_path = public as $$
declare
  d dossiers;
  role_count integer;
  inserted integer;
begin
  select * into d from dossiers where id = target_dossier;
  if d.id is null or d.state <> 'draft' or not manages_booking(d.booking_id) then
    raise exception 'Not allowed to prefill this dossier';
  end if;

  select count(*) into role_count from booking_roles where booking_id = d.booking_id;

  -- alleen vragen per rol, en alleen waar alle rollen van deze persoon hetzelfde zeggen
  insert into dossier_answers (dossier_id, question_id, value, note, source,
                               project_role_id, role_answered_by, role_answered_at, answered_by)
  select distinct on (ra.question_id)
         d.id, ra.question_id, ra.value,
         case when role_count = 1 then ra.note end,
         'role', ra.project_role_id, ra.answered_by, ra.answered_at, auth.uid()
    from (
      select pra.*,
             count(*)       over (partition by pra.question_id) as answered_roles,
             min(pra.value) over (partition by pra.question_id) as min_value,
             max(pra.value) over (partition by pra.question_id) as max_value
        from booking_roles br
        join project_role_answers pra on pra.project_role_id = br.project_role_id
        join checklist_questions q    on q.id = pra.question_id
       where br.booking_id = d.booking_id
         and q.checklist_version_id = d.checklist_version_id
         and q.scope = 'role'
    ) ra
   where ra.answered_roles = role_count
     and ra.min_value = ra.max_value
   order by ra.question_id, ra.answered_at
  on conflict (dossier_id, question_id) do nothing;

  get diagnostics inserted = row_count;
  return inserted;
end $$;

create or replace function start_dossier(target_booking uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  versions uuid[];
  new_id uuid;
begin
  if not manages_booking(target_booking) then
    raise exception 'Not allowed to start a dossier for this booking';
  end if;

  select id into new_id from dossiers
   where booking_id = target_booking and state <> 'withdrawn';
  if new_id is not null then
    return new_id;
  end if;

  select array_agg(distinct pr.checklist_version_id) into versions
    from booking_roles br
    join project_roles pr on pr.id = br.project_role_id
   where br.booking_id = target_booking;
  if versions is null or array_length(versions, 1) <> 1 then
    raise exception 'A booking needs roles that share one checklist version';
  end if;

  -- elke rol moet zijn elf antwoorden hebben
  if exists (
    select 1
      from booking_roles br
      join project_roles pr on pr.id = br.project_role_id
      join checklist_questions q on q.checklist_version_id = pr.checklist_version_id
                                and q.scope = 'role'
     where br.booking_id = target_booking
       and not exists (select 1 from project_role_answers a
                        where a.project_role_id = pr.id and a.question_id = q.id)
  ) then
    raise exception 'Every role needs its answers before a dossier can start';
  end if;

  insert into dossiers (booking_id, checklist_version_id)
  values (target_booking, versions[1])
  returning id into new_id;

  perform prefill_dossier_answers(new_id);
  return new_id;
end $$;

-- een antwoord geven of wijzigen: de functie bepaalt zelf de herkomst
create or replace function set_dossier_answer(target_dossier uuid, target_question uuid,
                                              new_value text, new_note text default null)
returns text language plpgsql security definer set search_path = public as $$
declare
  d dossiers;
  q checklist_questions;
  roles jsonb;
  n_values integer;
  role_value text;
  src text;
  from_role uuid;
  from_role_by uuid;
  from_role_at timestamptz;
begin
  select * into d from dossiers where id = target_dossier;
  if d.id is null or d.state <> 'draft' or not manages_booking(d.booking_id) then
    raise exception 'Not allowed to answer in this dossier';
  end if;

  select * into q from checklist_questions
   where id = target_question and checklist_version_id = d.checklist_version_id;
  if q.id is null then
    raise exception 'Question does not belong to this dossier';
  end if;
  if not exists (select 1 from jsonb_array_elements(q.options) o
                  where o ->> 'value' = new_value) then
    raise exception 'Unknown answer for this question';
  end if;

  if q.scope = 'person' then
    src := 'person';
  else
    select jsonb_agg(jsonb_build_object('project_role_id', pr.id, 'role_name', pr.name,
                                        'value', pra.value) order by pr.name),
           count(distinct pra.value),
           min(pra.value)
      into roles, n_values, role_value
      from booking_roles br
      join project_roles pr on pr.id = br.project_role_id
      join project_role_answers pra on pra.project_role_id = pr.id
                                   and pra.question_id = q.id
     where br.booking_id = d.booking_id;

    if n_values > 1 then
      src := 'chosen';                      -- de rollen van deze persoon verschillen
    elsif role_value = new_value then
      src := 'role';                        -- gelijk aan de rol
    else
      src := 'deviation';                   -- bewust anders dan de rol
    end if;
  end if;

  if src = 'deviation' and (new_note is null or length(trim(new_note)) = 0) then
    raise exception 'A deviation from the role needs a note';
  end if;

  if src = 'role' then
    select pra.project_role_id, pra.answered_by, pra.answered_at
      into from_role, from_role_by, from_role_at
      from booking_roles br
      join project_role_answers pra on pra.project_role_id = br.project_role_id
                                   and pra.question_id = q.id
     where br.booking_id = d.booking_id
     order by pra.answered_at
     limit 1;
  end if;

  insert into dossier_answers (dossier_id, question_id, value, note, source,
                               project_role_id, role_answered_by, role_answered_at,
                               role_values, answered_by, answered_at)
  values (d.id, q.id, new_value, new_note, src,
          from_role, from_role_by, from_role_at,
          case when src in ('deviation', 'chosen') then roles end,
          auth.uid(), now())
  on conflict (dossier_id, question_id) do update
     set value = excluded.value,
         note = excluded.note,
         source = excluded.source,
         project_role_id = excluded.project_role_id,
         role_answered_by = excluded.role_answered_by,
         role_answered_at = excluded.role_answered_at,
         role_values = excluded.role_values,
         answered_by = excluded.answered_by,
         answered_at = excluded.answered_at;

  return src;
end $$;
```

- **Een dossier begint pas als elke rol zijn elf antwoorden heeft.** Wie een persoon inhuurt, beantwoordt ze in dezelfde handeling. De interface schrijft ze dan eerst bij de rol.
- **`start_dossier` zet alleen klaar wat ondubbelzinnig is.** Heeft iemand twee rollen en zeggen die bij een vraag iets anders, dan komt er voor die vraag geen rij. De planner ziet precies die vragen en kiest zelf.
- **De herkomst van een antwoord bepaalt de database, niet de client.** Elk antwoord dat de planner geeft of wijzigt, loopt via `set_dossier_answer`. Die vergelijkt het met de antwoorden van de rollen en zet zelf `role`, `deviation`, `chosen` of `person`. Een afwijking zonder toelichting wordt geweigerd. Er is geen policy waarmee een client rechtstreeks in `dossier_answers` schrijft (10.7). Zo kan een antwoord dat anders is dan de rol nooit als overgenomen in een dossier staan.
- **Klaarzetten is nog niet bevestigen.** De planner loopt de antwoorden langs, wijkt waar nodig af en beantwoordt de vragen per persoon. Pas wanneer hij de uitkomst opvraagt, zet `evaluate-dossier` zijn naam en het tijdstip in `answers_confirmed_by` en `answers_confirmed_at`. Zonder die twee is vastleggen niet mogelijk.
- **Een concept is van het bedrijf** (ARCHITECTUUR 3.71). De zzp'er leest zijn dossier pas na het vastleggen: `dossiers_select` is `manages_booking` of vastgelegd en `can_read_booking`. E8 leest via `dossier_view`. Bij Aandachtspunten staan de toelichting en de afspraak per gezichtspunt in `dossier_viewpoint_notes` (via `set_viewpoint_note`, niet te wijzigen na het vastleggen); een besluit bij Twijfel gaat via `record_dossier_decision`.
- **Een rol aanpassen raakt geen dossier.** De antwoorden zijn gekopieerd. Wijzigt de planner de antwoorden van een rol, dan geldt dat voor dossiers die daarna beginnen.

**Wat er in de snapshot komt.** `lock-dossier` bevriest in een keer alles wat bij een controle wordt gevraagd:

- de vragen in de Nederlandse tekst en de antwoorden, met per antwoord de herkomst en de antwoorden van de rollen, hoe het bevestigd is (`confirmed_how`) en bij 7, 8 en 9 de feiten die op het scherm stonden (`facts_seen`)
- de rollen op deze klus met hun vereiste certificaten
- de stand van de certificaten en de intake op dat moment
- de afspraken van deze klus, de vaste afspraak waar ze uit komen, en het spoor van voorstellen
- als de klus uit een uitvraag komt: de regel, het antwoord en de data
- bij de snelle route: welke intake de werkende bevestigde en wanneer
- het land van vestiging van beide partijen. Is een van beide niet Nederlands, dan staat erbij dat het kader Nederlands is en dat de gebruiker zelf nagaat wat er voor zijn situatie geldt

De vorm (versie 1, migratie 0050): `content` (wat E8 toont: de persoon, de rollen, de uitkomst, de bron, de afspraken, de besluiten en de gezichtspunten met hun vragen en toelichtingen), `requirements`, `certificates`, `intake`, `fastRoute`, `terms` (met het spoor van voorstellen), `inquiry` (leeg tot 2.14), `parties`, `foreign`, `place` en `deviates`. De hash is sha256 over de tekst van de snapshot, in de database (`snapshot_hash_of`). Na het vastleggen leest `dossier_view` de snapshot; alleen de stand, het intrekken en de documenten zijn live.

**Waarom zowel losse antwoorden als een snapshot.** De losse rijen zijn de data waarop je filtert, rapporteert en de onderbouwing toont: principe 8, gegevens boven documenten. De snapshot plus hash is wat je bij een controle laat zien: het bewijs dat er na het vastleggen niets is bijgeschaafd. Zonder de hash is onwijzigbaar een belofte. Met de hash is het aantoonbaar.

`dossier_decisions` is het minst voor de hand liggende maar juridisch belangrijkste tabelletje in het schema. Een gedocumenteerde afweging, ook een besluit om toch door te gaan of juist om iemand niet in te huren, is bewijs van goede beheersing. Zonder deze tabel verdwijnt precies het bewijs dat de klant het hardst nodig heeft.

### 6.4 Onwijzigbaarheid afdwingen

```sql
create or replace function assert_dossier_unlocked()
returns trigger language plpgsql as $$
declare s dossier_state;
begin
  select state into s from dossiers
   where id = coalesce(new.dossier_id, old.dossier_id);
  if s <> 'draft' then
    raise exception 'Dossier is vastgelegd en kan niet meer worden gewijzigd';
  end if;
  return coalesce(new, old);
end $$;

create trigger dossier_answers_immutable
  before insert or update or delete on dossier_answers
  for each row execute function assert_dossier_unlocked();
```

Dit is de tweede en laatste uitzondering op paragraaf 1.5. Onwijzigbaarheid is een integriteitsgarantie en hoort in de database, niet in de applicatie, anders is één vergeten controle in de UI genoeg om de belofte te breken.

De uitkomst wordt berekend in een edge function (`evaluate-dossier`, hoofdstuk 12) en pas getoond ná de laatste vraag, DESIGN 4.6: nooit live meelopend, anders leert de gebruiker welke antwoorden groen opleveren.

---

## 7. Documenten, ondertekenen en audit

*Wat dit is: de machinerie die van vastgelegde antwoorden een ondertekend papier maakt, plus het spoor dat aantoont wie wat wanneer deed.*

### 7.1 De afspraak, de opdrachtbevestiging en andere documenten

Kordis maakt zelf twee documenten: de vaste afspraak en de opdrachtbevestiging (KORDIS-DOSSIER hoofdstuk 10). Daarnaast uploadt een bedrijf eigen documenten.

```sql
create table agreement_templates (
  id           uuid primary key default gen_random_uuid(),
  key          text not null,          -- 'standing_agreement' | 'assignment_confirmation'
  version      text not null,
  name         jsonb not null,
  body_md      text not null,          -- met placeholders
  clauses      jsonb not null,         -- voorwaardelijke clausules per gezichtspunt
  is_current   boolean not null default false,
  source_note  text,
  created_at   timestamptz not null default now(),
  unique (key, version)
);

create unique index on agreement_templates (key) where is_current;

create table documents (
  id          uuid primary key default gen_random_uuid(),
  booking_id  uuid references bookings(id) on delete cascade,
  project_id  uuid references projects(id) on delete cascade,
  standing_agreement_id uuid references standing_agreements(id) on delete restrict,
  org_id      uuid not null references organizations(id) on delete cascade,
  kind        text not null
              check (kind in ('agreement', 'standing_agreement', 'safety', 'nda', 'other')),
  title       text not null,
  file_path   text not null,           -- storage: documents/{org_id}/{id}
  file_hash   text not null,           -- sha256, basis onder de handtekening
  state           document_state,      -- elk geupload document
  agreement_state agreement_state,     -- de twee documenten die Kordis zelf maakt
  withdrawn_at    timestamptz,
  requires_all_signatures boolean not null default false,  -- iedereen op het project tekent
  template_id uuid references agreement_templates(id),
  generated_from_dossier_id uuid references dossiers(id),
  uploaded_by uuid not null references profiles(id),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint documents_one_state check (
    (kind in ('agreement', 'standing_agreement')
       and agreement_state is not null and state is null) or
    (kind not in ('agreement', 'standing_agreement')
       and agreement_state is null and state is not null)
  ),
  check (num_nonnulls(booking_id, project_id, standing_agreement_id) <= 1),
  check ((kind = 'standing_agreement') = (standing_agreement_id is not null)),
  check (kind <> 'agreement' or booking_id is not null),
  check (not requires_all_signatures or project_id is not null)
);

create index on documents (booking_id);
create index on documents (project_id) where project_id is not null;
create index on documents (standing_agreement_id) where standing_agreement_id is not null;
create index on documents (org_id, created_at desc);
```

**Een document hangt aan een ding.** Aan een boeking (de opdrachtbevestiging, een geheimhouding voor die ene persoon), aan een project (de veiligheidsinstructie die iedereen op de klus tekent), aan een vaste afspraak, of aan geen van drieen (een document van de organisatie zelf). Dat bepaalt wie het leest (10.7).

**De vaste afspraak** is een document met `kind = 'standing_agreement'`, gemaakt uit het sjabloon `standing_agreement` en de set afspraken. `org_id` is de onderneming die inhuurt. Beide kanten lezen het.

**De opdrachtbevestiging** is een document met `kind = 'agreement'`, gemaakt uit het sjabloon `assignment_confirmation` en de gegevens van het dossier. Is er een vaste afspraak, dan verwijst de bevestiging daarnaar en is het een kort document. De clausules die bij Aandachtspunten horen, worden meegenomen op basis van `dossiers.outcome_summary`.

**Een document draagt precies een status.** De twee documenten die Kordis maakt dragen `agreement_state` (Concept, Wacht op handtekening, Ondertekend, Ingetrokken). Elk geupload document draagt `document_state` (Toegevoegd, Wacht op handtekening, Ondertekend). Nooit allebei: de check `documents_one_state` dwingt het af.

**Vastleggen komt voor het tekenen** (KORDIS-DOSSIER 10.5). De bevestiging wordt gemaakt uit de antwoorden, en die mogen daarna niet meer veranderen. Daarom doet `lock-dossier` vier dingen:

1. de snapshot bouwen en het dossier vastleggen
2. de opdrachtbevestiging maken
3. de handtekening van wie vastlegt eronder zetten
4. het ondertekenverzoek voor de werkende aanmaken en versturen

Een pdf kan niet in een transactie van de database. Daarom in drie delen (ARCHITECTUUR 3.72): `lock_dossier_as` doet 1 in een transactie; de functie maakt de pdf uit de snapshot en zet hem in de bucket `documents`; `attach_confirmation_as` doet 3 en 4 in een transactie, met het document, de twee verzoeken en het token. Mislukt het tweede of derde deel, dan blijft het dossier vastgelegd en gaat een nieuwe aanroep verder bij de pdf. Twee keer vastleggen kan niet; een tweede bevestiging ook niet.

Wie de status zet:

| Moment | Functie | Zet |
|---|---|---|
| Vaste afspraak ter ondertekening (met 2.12) | `request-agreement-signature` | het document met `agreement_state = 'awaiting_signature'`, de afspraak op `awaiting_signature` |
| Dossier vastgelegd | `lock-dossier` | de bevestiging met `awaiting_signature`, en de eerste handtekening |
| Ander document ter ondertekening | `request-signature` | `awaiting_signature` op het document |
| Laatste handtekening gezet | `submit-signature` | `signed` op het document, en bij een vaste afspraak `signed` op de afspraak |
| Ingetrokken | `withdraw-agreement` | `withdrawn`, `withdrawn_at`, en `withdrawn_at` op de open verzoeken. De links vervallen. Een vaste afspraak blijft op `awaiting_signature` en kan opnieuw worden klaargezet |
| Dossier ingetrokken | `withdraw-dossier` | de opdrachtbevestiging die nog wacht gaat mee op `withdrawn`, met de verzoeken en de links (trigger in 0051) |
| Ik teken niet | `submit-signature` | `declined_at` en `decline_reason` op het verzoek. Het verzoek blijft open tot wie het vroeg het intrekt |
| Getekende kopie gemaakt | `submit-signature` | `signed_file_path`: het origineel met het bewijsblad erachter, naast het origineel als `...-getekend.pdf`. Het origineel blijft ongewijzigd |

**Een document is pas ondertekend als alle verzoeken getekend zijn.** Bij een vaste afspraak en bij een opdrachtbevestiging tekenen er twee.

**Iedereen op het project.** Staat `requires_all_signatures` aan bij een document van een project, dan maakt `request-signature` een verzoek voor iedereen met een geaccepteerde boeking op dat project. Wie later op het project komt, krijgt het verzoek van `respond-to-booking` (FLOWS KE-6).

**Wat 0051 toevoegt (2.12).** `signature_requests` krijgt `declined_at` en `decline_reason`; `documents` kreeg in 0050 `body_md` (de ingevulde tekst, die D3 toont) en `signed_file_path`. Een handtekening verandert en verdwijnt nooit, ook niet met de service role (trigger `signatures_sealed`). De functies, allemaal alleen voor de service role behalve de drie om te lezen: `get_signing_by_token`, `submit_signature_as`, `decline_signature_as`, `attach_signed_copy_as`, `prepare_agreement_signature_as`, `attach_agreement_document_as`, `withdraw_agreement_as`, `remind_signature_as`; om te lezen met de sessie `signing_document`, `my_signing` (G2) en `signing_waiting` (het getal in het menu). `connection_agreements` geeft per afspraak ook de kant en het document om te tekenen.

**Het e-mailadres als bewijs.** Via de link telt het openen van de link als bevestiging van het adres (`method = email_link`): de link ging alleen naar dat adres. In de app telt de bevestiging van het account (`method = session`). Het bewijsblad zegt welke.

### 7.2 Handtekening, eIDAS-conform, zelf gebouwd

```sql
create table signature_requests (
  id            uuid primary key default gen_random_uuid(),
  document_id   uuid not null references documents(id) on delete cascade,
  signer_profile_id uuid references profiles(id),
  signer_email  text not null,
  signer_name   text not null,
  expires_at    timestamptz not null,
  sent_at       timestamptz,
  viewed_at     timestamptz,
  withdrawn_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table signatures (
  id                   uuid primary key default gen_random_uuid(),
  signature_request_id uuid not null references signature_requests(id) on delete restrict,
  document_hash        text not null,   -- hash van het document op moment van tekenen
  signer_name          text not null,
  signer_email         text not null,
  email_verified_at    timestamptz not null,
  signed_at            timestamptz not null default now(),
  ip_address           inet not null,
  user_agent           text,
  evidence             jsonb not null,  -- volledig bewijsblad
  created_at           timestamptz not null default now()
);
```

Een verzoek aan één ondertekenaar heeft geen opgeslagen status. Het is geen opdrachtbevestiging en kan geen concept zijn, dus de stand wordt berekend, in lijn met hoofdstuk 2:

```sql
create or replace function signature_request_status(sr signature_requests)
returns text language sql stable as $$
  select case
    when exists (select 1 from signatures s where s.signature_request_id = sr.id) then 'signed'
    when sr.withdrawn_at is not null then 'withdrawn'
    when sr.expires_at < now() then 'expired'
    else 'awaiting_signature'
  end
$$;
```

`signatures` heeft geen `UPDATE`- en geen `DELETE`-policy, voor niemand, ook niet voor de eigenaar van de organisatie. Een handtekening die je kunt wijzigen is geen handtekening.

Het token staat niet in deze tabel maar in `access_tokens` (3.5), alleen als hash. Lekt de database, dan kan niemand met de inhoud iets ondertekenen, en geen client kan de hash lezen.

### 7.3 Audit

```sql
create table audit_log (
  id          bigserial primary key,
  table_name  text not null,
  record_id   uuid not null,
  action      text not null,           -- insert | update | delete
  actor_id    uuid references profiles(id),
  org_id      uuid,
  before      jsonb,
  after       jsonb,
  occurred_at timestamptz not null default now()
);

create index on audit_log (table_name, record_id, occurred_at desc);
create index on audit_log (org_id, occurred_at desc);
```

De trigger `write_audit()` staat op negentien tabellen: de zeventien hieronder, en sinds 2.2 en 2.3 ook `projects` (0038) en `project_roles` (0039). In 2.1 kwam `project_role_certificates` erbij, omdat een eis die na het uitnodigen wordt toegevoegd terug te vinden moet zijn. De negen uit 1.5: `dossiers`, `dossier_answers`, `dossier_decisions`, `documents`, `signature_requests`, `bookings`, `project_leads`, `profile_certificates`, `profile_intakes`. En zeven nieuwe, omdat ze bepalen wat er in een dossier komt of wie wat leest: `booking_roles`, `project_role_answers`, `connections`, `standing_agreements`, `terms_proposals`, `inquiry_responses` en `booking_country_answers`.

```sql
create or replace function audit_org_id(tbl text, rec jsonb)
returns uuid language sql stable security definer set search_path = public as $$
  select case
    when tbl in ('bookings', 'connections') then (rec ->> 'hiring_org_id')::uuid
    when tbl = 'documents' then (rec ->> 'org_id')::uuid
    when tbl in ('dossiers', 'booking_roles', 'booking_country_answers') then
      (select b.hiring_org_id from bookings b where b.id = (rec ->> 'booking_id')::uuid)
    when tbl in ('dossier_answers', 'dossier_decisions') then
      (select b.hiring_org_id from dossiers d join bookings b on b.id = d.booking_id
        where d.id = (rec ->> 'dossier_id')::uuid)
    when tbl = 'signature_requests' then
      (select d.org_id from documents d where d.id = (rec ->> 'document_id')::uuid)
    when tbl = 'project_leads' then
      (select p.org_id from projects p where p.id = (rec ->> 'project_id')::uuid)
    when tbl in ('project_role_answers', 'project_role_certificates') then
      (select pr.hiring_org_id from project_roles pr
        where pr.id = (rec ->> 'project_role_id')::uuid)
    when tbl = 'standing_agreements' then
      (select c.hiring_org_id from connections c
        where c.id = (rec ->> 'connection_id')::uuid)
    when tbl = 'terms_proposals' then
      coalesce(
        (select b.hiring_org_id from bookings b where b.id = (rec ->> 'booking_id')::uuid),
        (select c.hiring_org_id from standing_agreements s
           join connections c on c.id = s.connection_id
          where s.id = (rec ->> 'standing_agreement_id')::uuid))
    when tbl = 'inquiry_responses' then
      (select i.org_id from inquiry_items it join inquiries i on i.id = it.inquiry_id
        where it.id = (rec ->> 'inquiry_item_id')::uuid)
    else null                       -- eigen paspoort: hoort bij de persoon, niet bij een organisatie
  end
$$;

create or replace function write_audit()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  rec jsonb := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
begin
  insert into audit_log (table_name, record_id, action, actor_id, org_id, before, after)
  values (
    tg_table_name,
    coalesce((rec ->> 'id')::uuid, (rec ->> 'project_id')::uuid, (rec ->> 'booking_id')::uuid),
    lower(tg_op),
    coalesce(auth.uid(), nullif(current_setting('kordis.actor_id', true), '')::uuid),
    audit_org_id(tg_table_name, rec),
    case when tg_op = 'INSERT' then null else to_jsonb(old) end,
    case when tg_op = 'DELETE' then null else to_jsonb(new) end
  );
  return null;
end $$;

do $$
declare
  t text;
begin
  foreach t in array array['dossiers', 'dossier_answers', 'dossier_decisions', 'documents',
                           'signature_requests', 'bookings', 'project_leads',
                           'profile_certificates', 'profile_intakes',
                           'booking_roles', 'project_role_answers', 'connections',
                           'standing_agreements', 'terms_proposals', 'inquiry_responses',
                           'booking_country_answers', 'project_role_certificates']
  loop
    execute format(
      'create trigger %I after insert or update or delete on %I
         for each row execute function write_audit()', 'audit_' || t, t);
  end loop;
end $$;
```

Een edge function schrijft met de service role en heeft dus geen `auth.uid()`. Zij zet daarom `kordis.actor_id` op de persoon die handelt (12.1). Een rij zonder actor is een fout in de functie, geen systeemhandeling.

- **`booking_roles` en `booking_country_answers` hebben geen eigen `id`.** De audit legt daar de boeking vast als record.
- **Het delen van een paspoort staat in de audit**, omdat het een wijziging op `connections` is. Zo is later te zien wanneer een zzp'er zijn paspoort met een bedrijf deelde en wanneer hij daarmee stopte.
- **De audit hoort bij de onderneming die inhuurt.** Een wijziging door de zzp'er, zoals een voorstel of een antwoord op een uitvraag, staat dus in de audit van het bedrijf waar het over gaat.

Dit is de tabel waaruit de pdf-export haar tijdlijn haalt, opgebouwd zoals de Handleiding bedrijfsbezoeken van de Belastingdienst hem uitvraagt. `actor_id` is altijd een mens. Kordis staat nooit als beoordelaar in een dossier (principe 4).

---

---

## 8. Buitenland

*Wat dit is: de landenregels. Per land en per soort werkende: welk document nodig is, wie het regelt en hoeveel dagen vooraf. De regels zelf staan in KORDIS-DOSSIER hoofdstuk 9.*

```sql
-- een controlevraag bij een land: het antwoord bepaalt welke regels gelden
create table country_questions (
  key          text primary key,           -- 'be_builds_structure', 'be_short_assignment'
  country_code char(2) not null,
  question     jsonb not null,
  help         jsonb,
  sort_order   smallint not null default 0,
  is_active    boolean not null default true
);

create table country_rules (
  id                uuid primary key default gen_random_uuid(),
  country_code      char(2) not null,
  worker_kind       text not null check (worker_kind in ('self_employed', 'employee', 'posted')),
  activity          text,               -- 'performance' | 'build' | 'technical'
  version           text not null,
  requirement_key   text not null,      -- 'a1', 'limosa', 'sipsi', 'zko', 'easygov'
  name              jsonb not null,
  description       jsonb not null,
  certainty         text not null default 'confirmed'
                    check (certainty in ('confirmed', 'self_check')),
  is_required       boolean not null default true,
  question_key      text references country_questions(key),  -- geldt alleen bij dit antwoord
  applies_when      boolean,                                 -- op deze controlevraag
  responsible_party text not null check (responsible_party in ('worker', 'hiring_org')),
  days_before_start smallint,
  portal_url        text,
  source_url        text not null,
  source_note       text not null,
  last_checked_at   date not null,
  valid_from        date not null,
  valid_until       date,
  created_at        timestamptz not null default now(),
  check (is_required or certainty = 'confirmed'),
  check ((question_key is null) = (applies_when is null))
);

create index on country_rules (country_code, worker_kind) where valid_until is null;

create table booking_country_answers (
  booking_id   uuid not null references bookings(id) on delete cascade,
  question_key text not null references country_questions(key),
  value        boolean not null,
  answered_by  uuid not null references profiles(id),
  answered_at  timestamptz not null default now(),
  primary key (booking_id, question_key)
);

create table booking_country_items (
  id              uuid primary key default gen_random_uuid(),
  booking_id      uuid not null references bookings(id) on delete cascade,
  country_rule_id uuid not null references country_rules(id),
  state           foreign_item_state not null default 'to_submit',
  due_on          date,
  submitted_at    timestamptz,
  file_path       text,
  reference       text,                 -- meldnummer uit het portaal
  reminder_sent_at timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (booking_id, country_rule_id)
);

create index on booking_country_items (due_on) where state = 'to_submit';
```

Regels worden nooit bijgewerkt: een wijziging krijgt `valid_until` op de oude rij en een nieuwe rij met een nieuwe versie. Boekingen wijzen naar de regel die gold.

**Het werkland staat bij de rol op het project** en komt op de boeking terecht (5.2). Alle rollen van een boeking hebben hetzelfde werkland.

Twee dingen zijn nieuw in 2.0. Ze vullen een gat: KORDIS-DOSSIER beschreef ze al, maar het schema kende ze niet.

**Zelf nagaan.** Een regel die wij nog niet bij de officiele bron hebben bevestigd, staat in de tabel met `certainty = 'self_check'`. Het item bij de boeking krijgt dan de stand `self_check`: geen verplichting en geen vrijstelling, maar een link naar de instantie. De check `is_required or certainty = 'confirmed'` dwingt regel 2 uit KORDIS-DOSSIER 9.1 af: "niet nodig" komt alleen in de tabel met een bevestigde bron.

**Controlevragen.** Een rol is een eigen naam van het bedrijf. De database weet dus niet of een tentenbouwer in Belgie onder bouw valt. Waar een regel van het vak afhangt, stelt de app een vraag, bijvoorbeeld "Bouw je iets op, breek je iets af of werk je aan een constructie?". Het antwoord staat in `booking_country_answers`. Een regel met een `question_key` geldt alleen als het antwoord gelijk is aan `applies_when`. De werkende of wie de boeking beheert geeft het antwoord. Daarna bouwt `build_country_items` de items opnieuw op.

**De tool vertelt ook wat je niet hoeft.** `is_required = false` bestaat daarom expliciet. Start met zes landen: BE, DE, FR, AT, CH, UK.

---

---

**Wat 0054 toevoegt (B.6).** De tabel `content_reports`: een melding over een landenregel of een bron, met het e-mailadres van de melder, waarover het gaat, de versie, de bron, de pagina, het bericht, en ons antwoord met wanneer en door wie. Beveiliging aan en geen enkele regel. Melden via `report_content` (met de sessie, hooguit tien per dag); het beheer leest via `admin_reports` en `admin_check_dates` (de vlag en de code) en antwoordt via `admin_answer_report_as` (service role, vanuit `answer-report`). Een melding verandert niets aan `country_rules` of een andere versietabel. Weg na `retention_days_contact` dagen, via `purge_expired()` (ARCHITECTUUR 3.75).

**Wat 0052 en 0053 toevoegen (2.13).** `country_rules` krijgt `creates_item`: een regel om te weten, zoals de 90 dagen in Zwitserland, maakt geen item. De items maakt de trigger `bookings_abroad_and_documents` bij versturen en accepteren (`build_country_items`), met de termijn uit `days_before_start`; een ingediend item blijft staan. Verstreken leest `country_item_state`. De browser schrijft geen item en geen antwoord: `answer_country_question` en `submit_country_item` met de sessie, `remind_country_item_as` voor de service role. Om te lezen `project_abroad` (E4.3) en `job_abroad` (F4); `get_job_by_token` geeft `abroad` mee (D2). Dezelfde trigger geeft wie een klus accepteert de verzoeken van de documenten voor iedereen op het project, en trekt ze in bij annuleren. Daarvoor `project_documents`, `add_project_document_as`, `issue_signature_token_as` en `pending_signature_requests`. 0053 is versie 1 van de regels voor BE, DE, FR, AT, CH en GB (ARCHITECTUUR 3.74).

## 9. Beschikbaarheid, berichten en meldingen

*Wat dit is: het enige agenda-achtige dat een eigen tabel krijgt, en de tabellen voor berichten en meldingen.*

### 9.1 Beschikbaarheid

Ontwerpbesluit uit het masterplan, hier ongewijzigd: **er is geen agenda-tabel.** Beide agenda's zijn queries: die van de zzp'er op `bookings`, gegroepeerd per persoon, die van de opdrachtgever per project met aantallen uit de shifts en hun plekken (0146). Zo kunnen planning en agenda nooit uit sync lopen. Alleen wat níet uit een boeking volgt, krijgt records:

```sql
create table availability_rules (
  id          uuid primary key default gen_random_uuid(),
  profile_id  uuid not null references profiles(id) on delete cascade,
  weekday     smallint not null check (weekday between 0 and 6),   -- 0 is zondag
  is_available boolean not null default true,
  starts_at   time,
  ends_at     time,
  valid_from  date not null default current_date,
  valid_until date,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  check ((starts_at is null) = (ends_at is null)),
  check (starts_at is null or ends_at > starts_at)
);

create index on availability_rules (profile_id);

create table availability_blocks (
  id          uuid primary key default gen_random_uuid(),
  profile_id  uuid not null references profiles(id) on delete cascade,
  starts_on   date not null,
  ends_on     date not null,
  hours       numeric(4,2) check (hours > 0 and hours <= 24),   -- leeg is de hele dag
  reason      text,
  is_private  boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  check (ends_on >= starts_on)
);

create index on availability_blocks (profile_id, starts_on);
```

`is_private` betekent: opdrachtgevers zien dát iemand niet beschikbaar is, niet waaróm.

Omdat RLS per rij werkt en de reden in dezelfde rij staat, leest alleen de persoon zelf deze tabellen. Het netwerk vraagt beschikbaarheid op via een functie die per dag alleen ja of nee teruggeeft.

**Beschikbaarheid gaat op uren.** De zzp'er stelt in vanaf hoeveel bezette uren op een dag hij geen andere klus meer aanneemt (`profiles.busy_from_hours`, 3.2). De functie telt per dag de bezette uren op en vergelijkt ze met die grens:

| Wat | Hoeveel uur het telt |
|---|---|
| Een geaccepteerde klus met een dagprijs | de uren die volgens de afspraak bij een dag horen |
| Een geaccepteerde klus met een uurprijs of een vaste prijs | de hele dag, tot er uren bekend zijn |
| Een eigen blokkade | de hele dag, of de uren die hij erbij zette |
| Een vaste regel: een dag van de week waarop hij niet kan | de hele dag, of de tijden van de regel |
| Een dag die hij in een uitvraag heeft toegezegd | de hele dag, zolang de toezegging geldt |

Een dag is bezet zodra er iets op staat en de opgetelde uren de grens halen. Met de grens op nul, de standaard, maakt elke klus de dag bezet. Met de shifts van Planning komen er echte uren bij een klus en wordt de berekening precies.

```sql
create or replace function network_availability(target_profile uuid, from_day date, to_day date)
returns table (day date, is_available boolean)
language sql stable security definer set search_path = public as $$
  with days as (
    select d::date as day
      from generate_series(from_day::timestamp, to_day::timestamp, interval '1 day') d
     where to_day >= from_day
       and to_day - from_day <= 366
       and (target_profile = auth.uid() or in_network(target_profile))
  ),
  busy as (
    -- eigen blokkades: de hele dag, of de uren die hij erbij zette
    select d.day, coalesce(ab.hours, 24) as hours
      from days d
      join availability_blocks ab
        on ab.profile_id = target_profile
       and d.day between ab.starts_on and ab.ends_on
    union all
    -- vaste regels: een dag van de week waarop hij niet kan
    select d.day,
           case when ar.starts_at is null then 24
                else extract(epoch from (ar.ends_at - ar.starts_at)) / 3600 end
      from days d
      join availability_rules ar
        on ar.profile_id = target_profile
       and not ar.is_available
       and ar.weekday = extract(dow from d.day)
       and d.day >= ar.valid_from
       and (ar.valid_until is null or d.day <= ar.valid_until)
    union all
    -- geaccepteerde klussen: bij een dagprijs de uren van een dag, anders de hele dag
    select d.day,
           case when ts.rate_unit = 'day' then coalesce(ts.hours_per_day, 24) else 24 end
      from days d
      join bookings bk
        on bk.worker_profile_id = target_profile
       and bk.state = 'accepted'
       and d.day between bk.starts_on and bk.ends_on
      left join terms_sets ts on ts.id = bk.terms_set_id
    union all
    -- dagen die hij in een uitvraag heeft toegezegd, zolang die toezegging geldt.
    -- het bedrijf dat de uitvraag stuurde ziet hem daar zelf niet door bezet
    select d.day, 24
      from days d
      join connections c         on c.worker_profile_id = target_profile
      join inquiry_recipients rc on rc.connection_id = c.id
      join inquiries i           on i.id = rc.inquiry_id and i.state = 'sent'
      join inquiry_items it      on it.inquiry_id = i.id
      join inquiry_responses r   on r.inquiry_item_id = it.id and r.recipient_id = rc.id
     where r.outcome is null
       and r.valid_until >= current_date
       and ((r.answer = 'yes' and d.day between it.starts_on and it.ends_on)
         or (r.answer = 'partly' and d.day = any(r.available_days)))
       and (target_profile = auth.uid()
            or not has_org_role(i.org_id, array['owner','planner','project_lead']::org_role[]))
  )
  select d.day,
         coalesce(sum(b.hours), 0) = 0
           or coalesce(sum(b.hours), 0) < (select p.busy_from_hours from profiles p
                                            where p.id = target_profile)
    from days d
    left join busy b on b.day = d.day
   group by d.day
   order by d.day
$$;
```

- **De functie geeft een rij per dag terug: de dag, en ja of nee.** Verder niets: geen reden, geen uren, en bij een klus voor een ander niet voor wie of waar.
- **Alleen wie de persoon in zijn netwerk heeft (10.1) krijgt antwoord**, en de persoon zelf. Ieder ander krijgt een lege lijst. Hooguit een jaar per aanroep.
- **De vaste regels en de toegezegde dagen tellen nu mee.** In 2.0 gaf de functie alleen blokkades en klussen terug, en zag een planner iemand als vrij op een maandag waarop hij nooit werkt.
- **Een toegezegde dag is bezet voor ieder ander bedrijf, niet voor het bedrijf dat de uitvraag stuurde.** Dat bedrijf houdt hij de dag juist voor vast. Zelf ziet hij de dag als vastgehouden. Na `valid_until`, of zodra het bedrijf een uitkomst geeft, is de dag weer vrij of een klus.
- **Een vaste regel met `is_available = true` telt niet mee.** Alleen een dag waarop hij niet kan maakt bezet. Een periode waarin hij niet kan, zoals augustus, is een blokkade.
- **Twee functies om te lezen (migratie 0062, stap 3.1).** `my_availability(from_day, to_day)` geeft de zzp'er zijn eigen maand op F5: per dag zijn klussen met de naam van het bedrijf, of hij blokkeerde, voor wie en tot wanneer hij de dag vasthoudt, of een vaste regel geldt, en het ja of nee van `network_availability`. Alleen voor zichzelf. `connection_availability(p_connections, from_day, to_day)` geeft voor veel relaties tegelijk hetzelfde ja of nee, voor E10, E12 en E14. Hij leest de relaties onder hun beveiliging per rij: wat de aanroeper niet ziet, geeft niets. Hooguit 500 relaties en een jaar. Opslaan gaat rechtstreeks naar de eigen rijen (ARCHITECTUUR 3.82).
- **De agenda leest met een functie (migratie 0063, stap 3.2).** `agenda_items(p_org, from_day, to_day)` geeft voor de onderneming waarvoor je werkt: een zzp'er zijn klussen (geaccepteerd en wachtend), wat hij vasthoudt voor een uitvraag en zijn blokkades zonder notitie en uren; eigenaar en planner de projecten met wie erop staat, een projectleider alleen de zijne; een medewerker de dagen waarop hij zelf op een klus staat. Nooit een prijs of de stand van een dossier. Wie geen actief lid is krijgt niets, hooguit 400 dagen (ARCHITECTUUR 3.83).
- **De projecten in de agenda zoals de proef (migratie 0146, stap O.57).** `agenda_items` is helemaal opnieuw geschreven; `jobs`, `held` en `blocks` bleven zoals 0063 ze maakte. Per project staan er nu bij: `clientConfirmedAt` en `planningConfirmedAt` (Vast, of Optie of voorlopig), `needed`, `filled` en `open` over het hele project, en `canPlan` (Inplannen is open voor dit project: `planning_open`; wie mag plannen is al het filter van de lijst, `can_manage_project`, dezelfde regel als `can_plan_as`). De telling is die van `project_places`: per shift en rol hooguit wat nodig is, een voorlopige plek telt mee, crew alleen met een gekozen naam. De functie telt zelf, alleen voor de projecten in de periode, want `project_places` rekent bij elke oproep alle projecten van het bedrijf door; N954 houdt de twee gelijk voor elk project dat de test leest. `people` komt niet meer uit de geaccepteerde klussen maar uit de plekken, in dezelfde standen als `filled`: een eigen persoon en een zzp'er een regel (`key`, `kind`, `name`, `lead`; `lead` is de projectleider van dat project), crew een regel per leverancier met `supplierId`, `supplierName`, `supplierSelf` (de leverancier staat zelf op een plek) en `count` (de gekozen crewleden, de leverancier zelf meegeteld). Volgorde: projectleiders, de andere eigen mensen, zzp'ers, crew; binnen elke groep op naam. `peopleCount` is het aantal verschillende personen; crew telt op de persoon van de plek (`crew_slot_profile`), niet op de naam, dus twee mensen met dezelfde naam zijn er twee. Een project zonder plekken heeft een lege lijst. Nooit een prijs, een tarief, uren of iets uit een eigen agenda (G01 7); van crew niets meer dan de naam die het bedrijf al ziet (J12). Controles N953 tot en met N963.

### 9.2 Berichten bij een klus

Een draad per boeking, voor de twee partijen (FLOWS KE-20, MASTERPLAN 4.11). In 1.5 stond dit op de lijst van wat er niet in zat. Het ontwerp ligt nu vast. Wanneer het gebouwd wordt, bepaalt het BOUWPLAN.

```sql
create table booking_messages (
  id                uuid primary key default gen_random_uuid(),
  booking_id        uuid not null references bookings(id) on delete cascade,
  sender_profile_id uuid not null references profiles(id),
  body              text not null check (length(body) between 1 and 4000),
  created_at        timestamptz not null default now()
);

create index on booking_messages (booking_id, created_at);
```

- **Berichten komen nooit in een dossier.** Ze staan niet in de snapshot, niet in de export en niet in de audit. Een bericht waarin een opdrachtgever zegt wat iemand om negen uur moet doen, is het tegendeel van wat het dossier moet laten zien.
- **Een bericht is niet te wijzigen of te verwijderen.** Er is alleen een policy voor lezen en toevoegen.
- **Alleen bij een verstuurde of geaccepteerde boeking.** Bij een concept is er nog niemand om mee te praten.
- **Geen vrije berichten tussen willekeurige gebruikers.** De chat van een heel team komt met Planning, in de fase MP.

### 9.3 Meldingen

Wat aandacht vraagt, komt als melding in de app en als de persoon dat wil per mail (FLOWS KE-19).

```sql
create table notifications (
  id            uuid primary key default gen_random_uuid(),
  profile_id    uuid not null references profiles(id) on delete cascade,
  org_id        uuid references organizations(id) on delete cascade,  -- als welke onderneming
  kind          text not null,           -- 'booking_invite', 'signature_requested',
                                         -- 'certificate_expiring', 'foreign_deadline', ...
  subject_table text,
  subject_id    uuid,
  is_deadline   boolean not null default false,   -- een termijn: niet uit te zetten
  read_at       timestamptz,
  emailed_at    timestamptz,
  created_at    timestamptz not null default now()
);

create index on notifications (profile_id, created_at desc);
create index on notifications (profile_id) where read_at is null;

create table notification_preferences (
  profile_id uuid not null references profiles(id) on delete cascade,
  kind       text not null,
  by_email   boolean not null default true,
  primary key (profile_id, kind)
);
```

- **Een melding bevat een gebeurtenis en een verwijzing, geen inhoud.** De tekst maakt de interface uit `kind`, en wat erbij hoort haalt de client zelf op via zijn eigen rechten. Dat is dezelfde regel als bij realtime (10.5): een melding die verkeerd terechtkomt, is dan ruis en geen lek.
- **Alleen functies maken meldingen.** Dezelfde edge function die de e-mail verstuurt, schrijft de rij. Meldingen komen nooit uit een trigger (paragraaf 1.5).
- **`org_id` is er voor wie bij twee ondernemingen hoort.** Hij ziet de melding in de onderneming waar hij op dat moment als werkt (FLOWS KE-18).
- **Meldingen over termijnen kan niemand uitzetten.** `send-reminders` kijkt bij `is_deadline` niet naar de voorkeuren.
- **Geen rij in de voorkeuren betekent: per mail aan.**
- **Sinds 3.3 (migratie 0064).** De voorkeuren gaan per groep (`booking`, `dossier`, `network`, `inquiry`, `account`), niet per soort; `notification_group(kind)` zegt bij welke groep een soort hoort, met `deadline` en `signing` als groepen die altijd gaan. Er kwamen `detail_id` (een tweede verwijzing, zoals de klus bij een certificaat) en `reminder_day` bij, met een unieke index op persoon, soort, onderwerp en dag: hooguit een herinnering per dag. Lezen gaat via `notification_feed` en `notification_count`, gelezen zetten via `mark_notifications_read`; de update van `read_at` uit de browser is ingetrokken. De afzender vraagt `mail_wanted(adres, groep)`. `run_reminders()` maakt de herinneringen en `send-reminders` stuurt ze, elke ochtend via pg_cron. De keuzes in ARCHITECTUUR 3.84.

---

## 10. Row Level Security

*Wat dit is: het beveiligingsmodel. In Kordis is dit geen sluitstuk maar een productfeature. Principe 10 zegt dat uitkomsten alleen van de partijen in een keten zijn, en principe 15 dat niemand meer ziet dan zijn rol in die ene boeking vraagt. Dat wordt hier afgedwongen.*

Zeven regels waar elke policy hieronder aan voldoet:

1. **Elke tabel heeft RLS aan.** Een tabel zonder policy is alleen leesbaar en schrijfbaar voor de service role, en dat is dan een keuze die in 10.7 staat.
2. **Lid zijn van een organisatie geeft geen inzage.** Boekingen, afspraken, dossiers en paspoorten lees je als eigenaar, planner of projectleider van dat project, of als de werkende zelf. Niet als collega.
3. **Een paspoort blijft dicht tot de zzp'er het deelt of een klus accepteert.** Een uitnodiging of een kennismaking geeft de inhurende kant niets. Na een klus stopt de inzage dertig dagen na de einddatum, tenzij de zzp'er zijn paspoort met dit bedrijf deelt.
4. **Er is geen zoekfunctie over alle profielen of organisaties.** Je vindt alleen wie in je netwerk zit: via een kennismaking of een geaccepteerde klus. Ieder ander nodig je uit op e-mailadres.
5. **Wat per kolom moet verschillen loopt via een view of functie**, want RLS werkt per rij (10.4 en 10.8).
6. **Statusovergangen en alles met een token lopen via een edge function** (hoofdstuk 12). Clients hebben daar geen schrijfrecht op, en elke functie controleert zelf het recht van de aanroeper.
7. **Lezen hangt nooit aan een abonnement.** Wie opzegt, blijft lezen en exporteren wat er lag. Alleen iets nieuws maken vraagt een recht (3.4).

### 10.1 Helperfuncties

Policies mogen nooit rechtstreeks `org_members` bevragen vanuit een policy óp `org_members`, dat geeft oneindige recursie. Alles loopt daarom via `security definer`-functies:

```sql
create or replace function current_profile_id()
returns uuid language sql stable as $$
  select auth.uid()
$$;

create or replace function is_org_member(target_org uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from org_members
     where org_id = target_org
       and profile_id = auth.uid()
       and is_active
  )
$$;

create or replace function has_org_role(target_org uuid, roles org_role[])
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from org_members
     where org_id = target_org
       and profile_id = auth.uid()
       and is_active
       and role = any(roles)
  )
$$;
```

De helpers voor project en boeking:

```sql
create or replace function is_project_lead(target_project uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from project_leads
     where project_id = target_project and profile_id = auth.uid()
  )
$$;

create or replace function can_manage_bookings(target_org uuid, target_project uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select has_org_role(target_org, array['owner','planner']::org_role[])
      or (has_org_role(target_org, array['project_lead']::org_role[])
          and is_project_lead(target_project))
$$;

create or replace function manages_booking(target_booking uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from bookings b
     where b.id = target_booking
       and can_manage_bookings(b.hiring_org_id, b.project_id)
  )
$$;

create or replace function can_read_booking(target_booking uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from bookings b
     where b.id = target_booking
       and (
         can_manage_bookings(b.hiring_org_id, b.project_id)  -- eigenaar, planner of leider van dit project
         or (b.state <> 'draft' and (
               b.worker_profile_id = auth.uid()               -- de persoon zelf
               or (b.worker_org_id is not null                -- de leverende onderneming
                   and has_org_role(b.worker_org_id, array['owner','planner']::org_role[]))
             ))
       )
  )
$$;

create or replace function can_manage_project(target_project uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from projects p
     where p.id = target_project
       and can_manage_bookings(p.org_id, p.id)
  )
$$;

create or replace function is_project_admin(target_project uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from projects p
     where p.id = target_project
       and has_org_role(p.org_id, array['owner','planner']::org_role[])
  )
$$;

create or replace function can_read_project(target_project uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select can_manage_project(target_project)
      or exists (
        select 1 from bookings b
         where b.project_id = target_project
           and b.state <> 'draft'
           and (b.worker_profile_id = auth.uid()
                or (b.worker_org_id is not null
                    and has_org_role(b.worker_org_id, array['owner','planner']::org_role[])))
      )
      or exists (                                     -- wie het project in een uitvraag kreeg
        select 1 from inquiry_items it
          join inquiries i on i.id = it.inquiry_id
          join inquiry_recipients rc on rc.inquiry_id = i.id
          join connections c on c.id = rc.connection_id
         where it.project_id = target_project
           and i.state in ('sent', 'closed')
           and c.worker_profile_id = auth.uid()
      )
$$;
```

**De inhurende kant leest een boeking alleen als eigenaar, planner of projectleider van dat project.** Een boeking wijst naar de afspraken met de prijs, en alleen die drie mogen prijzen zien. Een medewerker of crewlid ziet dus alleen de boekingen waarin hij zelf de werkende is. Lid zijn van de organisatie is niet genoeg.

**De werkende ziet een boeking pas wanneer hij verstuurd is.** Een concept is van de inhurende kant.

`can_manage_bookings` werkt per organisatie en per project, zodat een hoofdopdrachtnemer in een keten zijn eigen sub-boekingen blijft beheren zonder lid te zijn van de organisatie van het project.

De helpers voor de relatie tussen twee partijen:

```sql
-- lopende inhuur: geaccepteerd, niet gearchiveerd, tot dertig dagen na de einddatum
create or replace function hires_profile(target_profile uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from bookings b
     where b.worker_profile_id = target_profile
       and b.state = 'accepted'
       and b.archived_at is null
       and b.ends_on >= current_date - 30
       and can_manage_bookings(b.hiring_org_id, b.project_id)
  )
$$;

create or replace function hires_org(target_org uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from bookings b
     where b.worker_org_id = target_org
       and b.state = 'accepted'
       and b.archived_at is null
       and b.ends_on >= current_date - 30
       and can_manage_bookings(b.hiring_org_id, b.project_id)
  )
$$;

-- netwerk: een lopende relatie, of iemand die een klus van jou accepteerde
create or replace function in_network(target_profile uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
           select 1 from connections c
            where c.worker_profile_id = target_profile
              and c.state = 'active'
              and has_org_role(c.hiring_org_id, array['owner','planner']::org_role[]))
      or exists (
           select 1 from bookings b
            where b.worker_profile_id = target_profile
              and b.state = 'accepted'
              and can_manage_bookings(b.hiring_org_id, b.project_id))
$$;

-- de omgekeerde richting: een organisatie die jou een klus heeft verstuurd,
-- of waarmee je kennismaakt of in een netwerk zit
create or replace function works_for_org(target_org uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
           select 1 from bookings b
            where b.hiring_org_id = target_org
              and b.state <> 'draft'
              and (b.worker_profile_id = auth.uid()
                   or (b.worker_org_id is not null
                       and has_org_role(b.worker_org_id, array['owner','planner']::org_role[]))))
      or exists (
           select 1 from connections c
            where c.hiring_org_id = target_org
              and c.state in ('invited', 'active')
              and (c.worker_profile_id = auth.uid()
                   or (c.worker_org_id is not null
                       and has_org_role(c.worker_org_id, array['owner']::org_role[]))))
$$;

-- relaties
create or replace function manages_connection(target_connection uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from connections c
     where c.id = target_connection
       and c.hiring_org_id is not null
       and has_org_role(c.hiring_org_id, array['owner','planner']::org_role[])
  )
$$;

create or replace function is_connection_worker(target_connection uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from connections c
     where c.id = target_connection
       and (c.worker_profile_id = auth.uid()
            or (c.worker_org_id is not null
                and has_org_role(c.worker_org_id, array['owner']::org_role[])))
  )
$$;

create or replace function can_read_connection(target_connection uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select manages_connection(target_connection) or is_connection_worker(target_connection)
$$;

-- de inhurende kant kent deze zzp'er of zijn onderneming via een relatie, ook als die nog loopt
create or replace function connected_worker(target_profile uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from connections c
     where c.worker_profile_id = target_profile
       and c.state in ('invited', 'active')
       and c.hiring_org_id is not null
       and has_org_role(c.hiring_org_id, array['owner','planner']::org_role[])
  )
$$;

create or replace function connected_worker_org(target_org uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from connections c
     where c.worker_org_id = target_org
       and c.state in ('invited', 'active')
       and c.hiring_org_id is not null
       and has_org_role(c.hiring_org_id, array['owner','planner']::org_role[])
  )
$$;

-- het paspoort: tijdens een lopende klus, of omdat de zzp'er het met dit bedrijf deelt
create or replace function passport_shared_with_me(target_profile uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from connections c
     where c.worker_profile_id = target_profile
       and c.state = 'active'
       and c.shares_passport
       and has_org_role(c.hiring_org_id, array['owner','planner']::org_role[])
  )
$$;

create or replace function org_passport_shared_with_me(target_org uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from connections c
     where c.worker_org_id = target_org
       and c.state = 'active'
       and c.shares_passport
       and has_org_role(c.hiring_org_id, array['owner','planner']::org_role[])
  )
$$;

create or replace function can_read_passport(target_profile uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select hires_profile(target_profile) or passport_shared_with_me(target_profile)
$$;
```

De helpers voor rollen, afspraken en uitvragen:

```sql
create or replace function can_manage_project_role(target_role uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from project_roles pr
     where pr.id = target_role
       and can_manage_bookings(pr.hiring_org_id, pr.project_id)
  )
$$;

create or replace function manages_inquiry(target_inquiry uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from inquiries i
     where i.id = target_inquiry
       and has_org_role(i.org_id, array['owner','planner']::org_role[])
  )
$$;

create or replace function is_inquiry_recipient(target_inquiry uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from inquiries i
      join inquiry_recipients rc on rc.inquiry_id = i.id
      join connections c on c.id = rc.connection_id
     where i.id = target_inquiry
       and i.state in ('sent', 'closed')
       and c.worker_profile_id = auth.uid()
  )
$$;

create or replace function can_read_project_role(target_role uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select can_manage_project_role(target_role)
      or exists (
           select 1 from booking_roles br
            where br.project_role_id = target_role
              and can_read_booking(br.booking_id))
      or exists (
           select 1 from inquiry_items it
            where it.project_role_id = target_role
              and is_inquiry_recipient(it.inquiry_id))
$$;

create or replace function can_read_agreement(target_agreement uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from standing_agreements s
     where s.id = target_agreement
       and can_read_connection(s.connection_id)
  )
$$;

-- een set afspraken lees je als je hem schreef, of als hij hoort bij iets wat je mag lezen
create or replace function can_read_terms(target_terms uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
           select 1 from terms_sets t
            where t.id = target_terms
              and (t.authored_by = auth.uid()
                   or has_org_role(t.authored_by_org_id, array['owner']::org_role[])))
      or exists (
           select 1 from bookings b
            where b.terms_set_id = target_terms and can_read_booking(b.id))
      or exists (
           select 1 from standing_agreements s
            where s.terms_set_id = target_terms and can_read_connection(s.connection_id))
      or exists (
           select 1 from terms_proposals p
            where p.terms_set_id = target_terms
              and ((p.booking_id is not null and can_read_booking(p.booking_id))
                or (p.standing_agreement_id is not null
                    and can_read_agreement(p.standing_agreement_id))))
      or exists (
           select 1 from inquiry_responses r
             join inquiry_recipients rc on rc.id = r.recipient_id
            where r.proposed_terms_set_id = target_terms
              and can_read_connection(rc.connection_id))
$$;
```

- **Het netwerk is een relatie of een geaccepteerde klus.** Eigenaar en planner zien iedereen waar het bedrijf een relatie mee heeft. Een projectleider ziet de mensen van zijn eigen projecten.
- **Een relatie lezen eigenaar en planner van het bedrijf, en de zzp'er zelf.** Een projectleider leest de relaties niet: daar hangen de vaste afspraken aan, met de prijzen van het hele netwerk (5.9).
- **Een set afspraken lees je als je hem zelf schreef.** Ieder ander leest hem alleen via de boeking, de vaste afspraak, het voorstel of het antwoord op een uitvraag waar hij bij hoort. Zo kan een projectleider de afspraken van zijn eigen klussen lezen en die van andere projecten niet.

### 10.2 Basispatroon

Elke tabel krijgt `enable row level security` en daarna expliciete policies. De boeking is het voorbeeld waar de rest op lijkt:

```sql
alter table bookings enable row level security;

create policy bookings_select on bookings
  for select using (
    can_manage_bookings(hiring_org_id, project_id)       -- eigenaar, planner of leider van dit project
    or (state <> 'draft' and (
          worker_profile_id = auth.uid()                  -- de persoon zelf
          or (worker_org_id is not null                   -- de leverende onderneming
              and has_org_role(worker_org_id, array['owner','planner']::org_role[]))
        ))
  );

create policy bookings_insert on bookings
  for insert with check (
    state = 'draft'
    and parent_booking_id is null
    and origin = 'invite'
    and route = 'regular'
    and standing_agreement_id is null
    and can_manage_bookings(hiring_org_id, project_id)
    and can_hire(hiring_org_id)
    and exists (select 1 from projects p
                 where p.id = project_id and p.org_id = hiring_org_id)
    and (worker_profile_id is null or in_network(worker_profile_id))
    and (connection_id is null
         or exists (select 1 from connections c
                     where c.id = connection_id
                       and c.hiring_org_id = bookings.hiring_org_id
                       and c.worker_profile_id = bookings.worker_profile_id
                       and c.state = 'active'))
    and (terms_set_id is null or can_read_terms(terms_set_id))
  );

create policy bookings_update on bookings
  for update using (state = 'draft' and can_manage_bookings(hiring_org_id, project_id))
  with check (state = 'draft' and can_manage_bookings(hiring_org_id, project_id)
              and (terms_set_id is null or can_read_terms(terms_set_id)));

create policy bookings_delete on bookings
  for delete using (state = 'draft' and can_manage_bookings(hiring_org_id, project_id));

revoke update on bookings from authenticated;
grant update (starts_on, ends_on, work_country_code, terms_set_id,
              response_deadline, invite_email, invite_name)
  on bookings to authenticated;

alter table booking_roles enable row level security;

create policy booking_roles_select on booking_roles
  for select using (can_read_booking(booking_id));

create policy booking_roles_insert on booking_roles
  for insert with check (
    exists (select 1 from bookings b
              join project_roles pr on pr.project_id = b.project_id
                                   and pr.hiring_org_id = b.hiring_org_id
             where b.id = booking_id
               and pr.id = project_role_id
               and pr.archived_at is null
               and b.state = 'draft'
               and can_manage_bookings(b.hiring_org_id, b.project_id))
  );

create policy booking_roles_delete on booking_roles
  for delete using (
    exists (select 1 from bookings b
             where b.id = booking_id
               and b.state = 'draft'
               and can_manage_bookings(b.hiring_org_id, b.project_id))
  );
```

**De leespolicy kijkt naar de kolommen van de rij zelf.** Hij zegt hetzelfde als `can_read_booking` (10.1), maar roept die functie niet aan. Een functie die de tabel opnieuw bevraagt, ziet een rij die net wordt toegevoegd nog niet. Een insert die de nieuwe rij teruggeeft, zou dan worden geweigerd. Dezelfde regel geldt voor `terms_sets` en `documents` (10.7). Andere tabellen gebruiken `can_read_booking` wel: zij vragen naar een boeking die er al staat.

Zes dingen die dit patroon bewaakt:

- **Een projectleider beheert alleen de boekingen van projecten waar hij leider van is** (5.6).
- **Een boeking maak je alleen in een project van je eigen organisatie**, en alleen met iemand uit je netwerk of op e-mailadres. Zo kan niemand een boeking verzinnen met een willekeurig profiel om bij diens paspoort te komen. Sub-boekingen in het project van een ander lopen via `create-sub-booking` (hoofdstuk 12).
- **Een boeking maken vraagt het recht om in te huren** (`can_hire`, 3.4). Lezen niet.
- **De status is niet te schrijven.** Versturen, accepteren, afwijzen en annuleren lopen via edge functions. De kolomrechten laten `state`, de werkende, de partijen, de route, de herkomst en de vaste afspraak buiten bereik. Een inhurende partij kan een boeking dus niet zelf op geaccepteerd zetten.
- **De vaste afspraak komt er alleen via `apply_standing_agreement` op** (5.9). Een eigen set afspraken mag de client zelf koppelen, maar alleen een set die hij mag lezen.
- **Rollen wijzigen kan alleen in concept**, en alleen met rollen van hetzelfde project en dezelfde inhurende partij.

**Na versturen ligt de boeking vast.** Wat daarna anders moet, is annuleren en opnieuw uitnodigen, zodat de werkende nooit een afspraak ziet veranderen waar hij al ja op zei.

Archiveren is de enige wijziging na versturen die geen edge function nodig heeft:

```sql
create function archive_booking(target_booking uuid)
returns text language plpgsql security definer set search_path = public as $$
declare
  b bookings;
begin
  select * into b from bookings where id = target_booking for update;
  if b.id is null then return 'not_found'; end if;
  if not manages_booking(b.id) then return 'not_allowed'; end if;
  if not (b.state in ('declined', 'cancelled') or b.ends_on < current_date) then return 'not_archivable'; end if;
  update bookings set archived_at = now() where id = b.id and archived_at is null;
  return 'ok';
end $$;
```

Sinds stap 2.17 (migratie 0058) geeft archiveren een antwoord in plaats van een fout. Er is geen knop voor een losse klus: een project archiveren (`set_project_archived`) archiveert zijn eigen klussen op hetzelfde moment, en terugzetten haalt precies die weer terug. Een klus van een hoofdopdrachtnemer in een keten blijft zoals hij is (ARCHITECTUUR 3.79).

### 10.3 Het werk-paspoort

Het paspoort is van de persoon. Een opdrachtgever ziet het alleen tijdens een lopende klus, of omdat de zzp'er het met hem deelt:

Een bestand staat altijd in de eigen map: `{profile_id}/...` voor een certificaat, `{org_id}/...` voor een verzekering. Twee checks op de tabellen dwingen dat af (`profile_certificates_file_in_own_folder`, `org_insurances_file_in_own_folder`, migratie 0031). Zonder die checks kon iemand een rij maken die naar het bestand van een ander wijst, en het via `certificates_read` openen. Toevoegen, vernieuwen en verwijderen lopen via `add_certificate`, `delete_certificate`, `add_insurance` en `delete_insurance` (security invoker, dus met de beveiliging per rij). Getest in N74 tot en met N76.

```sql
alter table profile_certificates enable row level security;

create policy certificates_own on profile_certificates
  for all using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

create policy certificates_via_booking on profile_certificates
  for select using (archived_at is null and can_read_passport(profile_id));

alter table profile_intakes enable row level security;

create policy intakes_own_select on profile_intakes
  for select using (profile_id = auth.uid());

create policy intakes_own_insert on profile_intakes
  for insert with check (profile_id = auth.uid());

create policy intakes_via_booking on profile_intakes
  for select using (can_read_passport(profile_id));

alter table org_insurances enable row level security;

create policy insurances_own on org_insurances
  for all using (has_org_role(org_id, array['owner']::org_role[]))
  with check (has_org_role(org_id, array['owner']::org_role[]));

create policy insurances_via_booking on org_insurances
  for select using (archived_at is null
                    and (hires_org(org_id) or org_passport_shared_with_me(org_id)));

alter table own_terms enable row level security;

create policy own_terms_own on own_terms
  for all using (has_org_role(org_id, array['owner']::org_role[]))
  with check (has_org_role(org_id, array['owner']::org_role[])
              and can_read_terms(terms_set_id));
```

Geen klus en niet gedeeld, dan geen inzage. Een opdrachtgever kan dus niet het paspoort van willekeurige zzp'ers doorbladeren, en een uitnodiging of een kennismaking is geen manier om het te openen.

- **Tijdens een klus lezen eigenaar, planner en de projectleider van dat project het paspoort**, net als bij de boeking zelf (10.1). Dat stopt dertig dagen na de einddatum, of eerder wanneer de boeking wordt gearchiveerd.
- **Deelt de zzp'er zijn paspoort met een bedrijf, dan lezen eigenaar en planner het ook zonder klus.** Dat is `connections.shares_passport` (5.8). Het staat standaard uit, hij zet het zelf aan, en hij kan het elk moment weer uitzetten. Dit is wat de snelle route en het overzicht bij een uitvraag nodig hebben.
- **Het dossier hangt niet van de inzage af.** Bij het vastleggen neemt `lock-dossier` de stand van de certificaten en de intake op in de snapshot (6.3). Het bewijs blijft dus staan nadat de inzage is gestopt.
- **Een intake is niet te wijzigen of te verwijderen**, ook niet door de persoon zelf. Er is alleen een policy voor lezen en toevoegen (4.3).
- **De eigen voorwaarden leest alleen de zzp'er zelf.** Een bedrijf ziet ze pas als voorstel (5.9).

### 10.4 De ketengrens: de scherpste regel in het schema

Principe 5 zegt: openheid in ketens, elke schakel zijn eigen dossier en zijn eigen bevestigde afspraak. Principe 10 zegt: uitkomsten zijn alleen van de partijen in die keten, met een bewuste uitzondering voor een ontbrekend vereist certificaat.

Die twee samen betekenen: de eindopdrachtgever mag van de sub-boekingen onder zijn eigen boeking **de naam, de rollen, de dagen en het aantal ontbrekende vereiste certificaten** zien, maar **niet de prijs, niet het dossier, niet de antwoorden, niet de overige afspraken en niet het paspoort.** De prijs viel weg in 0117 (ARCHITECTUUR 3.161): wat A aan B betaalt, is de afspraak tussen A en B, en A maakt dat dossier. Het codeblok hieronder is de vorm uit 0056; 0117 haalt `rate_cents`, `rate_unit` en `hours_per_day` eruit.

RLS werkt per rij, niet per kolom. De oplossing is dus geen policy op `bookings` maar een functie die alleen de toegestane kolommen teruggeeft, voor de hele keten onder een boeking:

```sql
create or replace function chain_for_booking(root_booking uuid)
returns table (
  booking_id uuid,
  parent_booking_id uuid,
  depth integer,
  starts_on date,
  ends_on date,
  rate_cents integer,
  rate_unit text,
  hours_per_day numeric,
  role_names text[],
  missing_required_certificates bigint,
  has_locked_dossier boolean
)
language sql stable security definer set search_path = public as $$
  with recursive chain as (
    select b.id, 1 as depth
      from bookings b
     where b.parent_booking_id = root_booking
       and b.chain_kind = 'subcontract'
       and b.state = 'accepted'
       and manages_booking(root_booking)
    union all
    select b.id, c.depth + 1
      from bookings b
      join chain c on b.parent_booking_id = c.id
     where b.chain_kind = 'subcontract'
       and b.state = 'accepted'
  )
  select child.id,
         child.parent_booking_id,
         c.depth,
         child.starts_on,
         child.ends_on,
         ts.rate_cents,
         ts.rate_unit,
         ts.hours_per_day,
         (select array_agg(pr.name order by pr.name)
            from booking_roles br
            join project_roles pr on pr.id = br.project_role_id
           where br.booking_id = child.id),
         booking_missing_required(child.id),
         exists (select 1 from dossiers d
                  where d.booking_id = child.id and d.state = 'locked')
    from chain c
    join bookings child on child.id = c.id
    left join terms_sets ts on ts.id = child.terms_set_id
$$;
```

De eindopdrachtgever krijgt dus een getal, "een vereist certificaat ontbreekt", en geen prijs van een schakel. Hij krijgt niet te zien welk certificaat, en niets uit het dossier van B. Sinds 2.1 ziet hij wel of B een vastgelegd dossier heeft: ja of nee, zonder uitkomst. Zo kan het bedrijf bovenaan zien of elke schakel zijn zaken regelt, zonder dat het een oordeel over een ander te zien krijgt.

- **Alleen wie de bovenliggende boeking beheert, mag de keten eronder opvragen.** Dat is eigenaar, planner of de projectleider van dat project. Een collega zonder die rol krijgt een lege lijst.
- **Elke schakel ziet omlaag, niemand ziet omhoog.** A vraagt de keten onder zijn eigen sub-boekingen op dezelfde manier op. B ziet niet wat A van het eindbedrijf krijgt, tenzij A dat zelf in de opdrachtbevestiging zet.
- **Van de afspraken van een schakel gaat niets mee** (sinds 0117). Tot 0117 ging de prijs mee: het bedrag, de eenheid en bij een dagprijs de uren. De eigen klus van het bedrijf houdt zijn prijs in `project_chain`.
- **De rollen in een keten zijn van de hoofdopdrachtnemer.** Hij zet ze zelf op het project (6.1). Het eindbedrijf ziet de namen in deze functie, en leest de rol, de eisen en de antwoorden niet.
- **De vereiste certificaten zijn die van alle rollen van de schakel samen** (6.1), en alleen geaccepteerde schakels tellen mee.
- **De tab Keten leest `project_chain`** (migratie 0056): per geaccepteerde boeking van het eigen bedrijf met mensen eronder de eigen klus, en daaronder `chain_for_booking`, dat sinds 0056 ook de naam en de onderneming van de schakel geeft. Sinds 0117 zonder prijs van een schakel en zonder bemiddelingen; alleen de eigen klus heeft zijn prijs (3.161). Zonder het recht om het project te beheren geeft de functie niets. Het antwoord op leiding en toezicht zit er niet in: dat is van de hoofdopdrachtnemer.

### 10.5 Realtime: gebeurtenissen, nooit inhoud

Realtime-berichten omzeilen de policies hierboven niet, maar ze kunnen ze wel ondermijnen als de payload de gewijzigde rij meestuurt. In een product waar risico-uitkomsten privé zijn tussen de partijen in één keten is dat de fout die je niet meer terugdraait.

Daarom één harde regel: **een broadcast bevat een gebeurtenis, nooit inhoud.**

```jsonc
// goed
{ "type": "signature.signed", "booking_id": "..." }

// fout, dossierinhoud in een broadcast
{ "type": "dossier.evaluated", "outcome": "doubt", "answers": [ ... ] }
```

De client haalt na het bericht opnieuw op via zijn eigen sessie, waar RLS gewoon geldt. Een verkeerd geadresseerde broadcast is dan hooguit ruis en nooit een lek.

Daaruit volgt ook de techniekkeuze: **Broadcast vanuit de applicatielaag, geen Postgres Changes op tabellen.** Postgres Changes draait de policies opnieuw voor elke abonnee bij elke wijziging, met `can_read_booking()`, dat de keten omhoog loopt, is dat onnodig zware belasting voor informatie die de client toch opnieuw ophaalt. Zie 12.3.

Kanalen zijn privé. Op `org:{org_id}` mogen alleen eigenaar en planner van die organisatie meeluisteren, op `profile:{profile_id}` alleen de persoon zelf. Gebouwd in stap 3.5 (migratie 0066): `signal_topic_allowed` beslist het, met een policy op `realtime.messages` voor lezen en geen policy voor schrijven. Een signaal is altijd leeg: `{}`, met als gebeurtenis `notification` of `signature`. Op Supabase zet `realtime.send` er het eigen id van het bericht bij; dat zegt niets over wat er gebeurde.

### 10.6 Onwijzigbare tabellen

```sql
alter table signatures enable row level security;

create policy signatures_select on signatures
  for select using (
    exists (select 1 from signature_requests sr
             where sr.id = signatures.signature_request_id)
  );
-- bewust geen insert/update/delete policy: alleen de edge function (service role) schrijft

alter table audit_log enable row level security;

create policy audit_select on audit_log
  for select using (has_org_role(org_id, array['owner','planner']::org_role[]));
```

Een handtekening lees je wanneer je het verzoek mag lezen, en het verzoek wanneer je het document mag lezen of zelf de ondertekenaar bent (10.7). Een collega zonder rol in dat project leest dus geen bewijsblad met naam, e-mailadres en IP-adres.

De audit leest alleen eigenaar en planner van de eigen organisatie. Rijen zonder organisatie, zoals wijzigingen in iemands eigen paspoort, leest geen enkele client; die gebruikt alleen `export-dossier`.

**De lijsten van stap 2.17 (migratie 0058).** `start_items(org, groep)` voor het Startpunt, `dossier_overview(org, filters)` voor Dossiers en `project_history(project, cursor, filters)` voor de historie. Alle drie `security definer` met eigen controles, en alleen voor klussen waar het bedrijf inhuurt. De historie leest het logboek voor eigenaar en planner, maar geeft alleen velden uit een vaste lijst: nooit `before` of `after` zoals ze bewaard zijn. `booking_opening_proposal` (0057) laat de afspraken weg die met de uitnodiging meegaan. `export_allowed_as` en `export_ready_as` zijn alleen voor `export-dossier` (ARCHITECTUUR 3.79).

**Het Startpunt (O.43, migratie 0126).** `start_tasks(org, groep)` geeft de regels van een groep: `plan`, `doc`, `sign`, `exp` of `other`, het dichtst bij de eerste shift bovenaan. `start_overview(org)` geeft in een aanroep de lopende projecten en hoeveel een optie zijn, de open plekken in de komende 30 dagen, de dossiers die niet zijn vastgelegd en hoeveel daarvan bij jou liggen, dertien weken met nodig, bezet en vast, de vijf komende projecten met hun plekken en dossiers, en het project voor de band met de namen die klaarstaan. Allebei `null` voor wie geen lid is en voor een onderneming van een zzp'er; een projectleider ziet zijn eigen projecten, een medewerker alleen `sign`. Ze lezen `start_places` en `start_names`, die niemand uit de browser mag aanroepen. Nergens een prijs of een uitkomst. Vervangt de versies uit 0058 en 0087.

**Het planbord (P.15, migratie 0088).** `planning_board(org, from, to)` geeft voor een periode van hooguit 31 dagen de projecten die erin vallen (zonder de gearchiveerde, met de rollen en of er al shifts zijn), de shifts van die dagen met wat ze nodig hebben en wie er op elke plek staat, en de eigen mensen van het bedrijf, ook wie nergens staat. Per plek dezelfde velden als `project_planning`: de soort, de rol, de stand (`assignment_state`) en de botsing (`assignment_clash`, van buiten alleen bezet). Daarbij `personKey` om de rij per persoon te maken: een eigen persoon op zijn lidmaatschap, een zzp'er op zijn account of zijn klus, crew op zijn naam. Crew krijgt geen botsing. Alleen lezen, `security definer`; eigenaar en planner, ieder ander `null`. Geen prijs, geen tarief en niets van een dossier. Controles N698 tot en met N701.

**De tijdlijn van een klus (stap 2.16, migratie 0057).** `booking_timeline(booking)` maakt uit `audit_log` en `signatures` de gebeurtenissen van een klus: versturen, accepteren, afslaan en annuleren, voorstellen en aannemen van afspraken, afronden, vastleggen, intrekken, een besluit, een gewijzigd antwoord, een document erbij of ingetrokken, en een handtekening. Met wie en wanneer, nooit de inhoud: geen antwoord, geen richting en geen uitkomst. Alleen de gebeurtenissen van een dossier. `booking_document_ids` zegt welke documenten bij een dossier van een klus horen: van de opdrachtbevestigingen alleen die van dit dossier, en van een document van het project alleen een van het bedrijf dat inhuurt. `booking_signer_counts` houdt op een document van het project alleen de handtekening van deze persoon. Beide alleen voor de functies van de database; `dossier_bundle_as` gebruikt ze (ARCHITECTUUR 3.78).

### 10.7 Alle tabellen

Wie wat leest en schrijft, per tabel. "Functie" betekent: alleen via een edge function of databasefunctie uit hoofdstuk 12, niet rechtstreeks door een client.

| Tabel | Lezen | Schrijven |
|---|---|---|
| `organizations` | leden van de organisatie | eigenaar, alleen de bedrijfsgegevens; land, registratienummer, verificatie, tellers en vlaggen via functie |
| `profiles` | alleen de persoon zelf | de persoon zelf, niet het e-mailadres |
| `org_members` | de eigen rij; eigenaar en planner alle leden | niemand rechtstreeks (vanaf 0.10, migratie 0018): de eigenaar wijzigt een rol met `set_member_role`, trekt toegang in met `remove_member` en draagt over met `transfer_ownership`; toevoegen via functie |
| `sectors` | iedere ingelogde gebruiker | niemand |
| `modules` | ingelogd alles; zonder sessie alleen wat openbaar is | niemand |
| `org_entitlements` | leden van de organisatie | functie |
| `subscriptions` | eigenaar | functie (Stripe) |
| `access_tokens` | niemand | functie |
| `legal_acceptances` | de persoon zelf; de eigenaar die van zijn onderneming | functie |
| `app_settings` | iedere ingelogde gebruiker | niemand |
| `pilot_applications`, `contact_messages`, `newsletter_subscriptions`, `page_views`, `client_errors`, `test_mails` | niemand | functie |
| `support_access_grants` | wie de toestemming gaf; de eigenaar die van zijn bedrijf | via `grant_support_access` en `revoke_support_access` |
| `support_access_log` | wie de toestemming mag lezen | functie (ons beheer) |
| `certificate_types`, `intake_versions` | iedere ingelogde gebruiker | niemand |
| `profile_certificates`, `profile_intakes`, `org_insurances`, `own_terms` | 10.3 | 10.3 |
| `connections` | eigenaar en planner van het bedrijf, en de zzp'er zelf | functie |
| `connection_groups` en de leden | eigenaar en planner | eigenaar en planner |
| `terms_sets` | wie hem schreef, en wie iets mag lezen waar hij bij hoort | toevoegen: eigenaar, planner, projectleider; nooit wijzigen of verwijderen |
| `standing_agreements`, `terms_proposals` | beide kanten van de relatie; een voorstel bij een klus wie de boeking mag lezen | functie |
| `example_roles` en hun certificaten | iedere ingelogde gebruiker | niemand |
| `work_roles` en hun certificaten | eigenaar, planner en projectleider van het bedrijf | dezelfde drie |
| `project_roles` en hun certificaten | wie de rol beheert, wie er een boeking op heeft, en wie hem in een uitvraag kreeg | toevoegen via `add_project_role`; het aantal en archiveren wie de rol beheert; de periode via `reschedule_project_role` en de eisen rechtstreeks, tot er iemand is uitgenodigd; daarna alleen een eis erbij, via functie (6.1) |
| `project_role_answers` | wie de rol beheert | wie de rol beheert |
| `checklist_versions`, `checklist_questions`, `checklist_question_hints`, `agreement_templates`, `country_rules`, `country_questions`, `legal_thresholds` | iedere ingelogde gebruiker | niemand |
| `projects` | wie het project beheert, wie er een verstuurde boeking in heeft, en wie het in een uitvraag kreeg | aanmaken via `create_project`; wijzigen alleen via `update_project`, `set_project_archived` (stap 2.2) en `set_project_client_confirmed` (0119) |
| `project_leads` | de eigen rij; eigenaar en planner | eigenaar en planner |
| `inquiries`, `inquiry_items` | eigenaar en planner; de ontvanger zodra hij verstuurd is | eigenaar en planner, zolang het een concept is; versturen en sluiten via functie |
| `inquiry_recipients` | eigenaar en planner; de ontvanger zijn eigen rij | eigenaar en planner, zolang het een concept is |
| `inquiry_responses` | eigenaar en planner; de ontvanger zijn eigen antwoorden | functie |
| `bookings`, `booking_roles` | 10.2 | 10.2 |
| `dossiers` | wie de boeking mag lezen | aanmaken via `start_dossier`; daarna functie |
| `dossier_answers` | wie het dossier mag lezen | wie de boeking beheert, tot het vastleggen, via `set_dossier_answer` |
| `dossier_decisions` | wie het dossier mag lezen | eigenaar en planner, alleen toevoegen |
| `documents` | bij een boeking wie de boeking mag lezen; bij een vaste afspraak beide kanten; bij een project wie het beheert; anders eigenaar en planner; altijd de ondertekenaar | toevoegen en verwijderen wie het beheert, zolang het niet ter ondertekening ligt; status via functie |
| `signature_requests` | de ondertekenaar en wie het document mag lezen | functie |
| `signatures`, `audit_log` | 10.6 | functie |
| `booking_country_items` | wie de boeking mag lezen | de werkende en wie de boeking beheert, alleen indienen |
| `booking_country_answers` | wie de boeking mag lezen | de werkende en wie de boeking beheert |
| `availability_rules`, `availability_blocks` | alleen de persoon zelf; het netwerk via `network_availability` (hoofdstuk 9) | de persoon zelf |
| `booking_messages` | wie de boeking mag lezen | dezelfden, alleen toevoegen |
| `notifications` | de persoon zelf | functie; de persoon zet zelf op gelezen |
| `notification_preferences` | de persoon zelf | de persoon zelf |
| `shifts`, `shift_needs` | wie het project plant; een shift ook wie erop staat | functie (15.1) |
| `shift_assignments` | wie het project plant; de eigen plek | functie (15.2) |
| `shift_proposals`, `shift_proposal_lines` | de twee kanten van de klus | functie (15.3) |
| `member_work_roles` | eigenaar, planner; de eigen rollen | eigenaar en planner (15.4) |
| `member_rates` | alleen de eigenaar | alleen de eigenaar (15.4) |
| `conversations`, `conversation_messages` | wie meeleest (15.5) | functie |
| `conversation_reads` | de persoon zelf | functie (15.5) |
| `reviews`, `review_answers` | wie de terugblik gaf; de ander als hij te lezen is (15.6) | functie |
| `connection_notes` | eigenaar en planner van het bedrijf | eigenaar en planner (15.7) |
| `calendar_sources`, `calendar_busy_times` | de persoon zelf | functie (15.8) |
| `calendar_source_addresses` | niemand | functie (15.8) |
| `supplier_connections`, `crew_agreements`, `crew_agreement_rates`, `crew_agreement_proposals` | eigenaar en planner van de twee bedrijven | functie (15.10) |
| `crew_requests`, `crew_request_slots` | eigenaar en planner van de leverancier; het bedrijf zijn aanvraag, zonder wie er op een plek staat (dat via `crew_request_names`) | functie (15.10) |
| `crew_members`, `crew_member_roles`, `crew_role_links` | eigenaar en planner van de leverancier; het eigen lid | functie (15.10) |

```sql
-- Identiteit
alter table organizations enable row level security;
alter table profiles      enable row level security;
alter table org_members   enable row level security;

create policy organizations_select on organizations
  for select using (is_org_member(id));
create policy organizations_update on organizations
  for update using (has_org_role(id, array['owner']::org_role[]))
  with check (has_org_role(id, array['owner']::org_role[]));
revoke update on organizations from authenticated;
grant update (name, legal_name, vat_number, trade_register_number, lending_status,
              address_line, postal_code, city)
  on organizations to authenticated;

create policy profiles_select on profiles
  for select using (id = auth.uid());
create policy profiles_update on profiles
  for update using (id = auth.uid()) with check (id = auth.uid());
revoke update on profiles from authenticated;
grant update (first_name, last_name, phone, avatar_url, date_of_birth, nationality,
              locale, is_available_for_work, busy_from_hours, hold_days)
  on profiles to authenticated;

create policy org_members_select on org_members
  for select using (
    profile_id = auth.uid()
    or has_org_role(org_id, array['owner','planner']::org_role[])
  );
create policy org_members_update on org_members
  for update using (has_org_role(org_id, array['owner']::org_role[]) and profile_id <> auth.uid())
  with check (has_org_role(org_id, array['owner']::org_role[]) and profile_id <> auth.uid()
              and role <> 'owner');
revoke update on org_members from authenticated;
grant update (role, is_active) on org_members to authenticated;

-- Modules, abonnement en akkoord
alter table modules           enable row level security;
alter table org_entitlements  enable row level security;
alter table subscriptions     enable row level security;
alter table legal_acceptances enable row level security;

create policy modules_select_public on modules
  for select to anon using (is_public);
create policy modules_select on modules
  for select to authenticated using (true);
create policy entitlements_select on org_entitlements
  for select using (is_org_member(org_id));
create policy subscriptions_select on subscriptions
  for select using (has_org_role(org_id, array['owner']::org_role[]));
create policy legal_acceptances_select on legal_acceptances
  for select using (
    profile_id = auth.uid()
    or (org_id is not null and has_org_role(org_id, array['owner']::org_role[]))
  );

-- Instellingen, aanmeldingen en meekijken: de policies staan bij de tabellen (3.7, 3.8 en 3.9)

-- Referentiedata: lezen voor iedere ingelogde gebruiker, schrijven voor niemand
alter table sectors                   enable row level security;
alter table certificate_types         enable row level security;
alter table intake_versions           enable row level security;
alter table example_roles             enable row level security;
alter table example_role_certificates enable row level security;
alter table checklist_versions        enable row level security;
alter table checklist_questions       enable row level security;
alter table checklist_question_hints  enable row level security;
alter table agreement_templates       enable row level security;
alter table country_rules             enable row level security;
alter table country_questions         enable row level security;

create policy sectors_read                   on sectors                   for select to authenticated using (true);
create policy certificate_types_read         on certificate_types         for select to authenticated using (true);
create policy intake_versions_read           on intake_versions           for select to authenticated using (true);
create policy example_roles_read             on example_roles             for select to authenticated using (true);
create policy example_role_certificates_read on example_role_certificates for select to authenticated using (true);
create policy checklist_versions_read        on checklist_versions        for select to authenticated using (true);
create policy checklist_questions_read       on checklist_questions       for select to authenticated using (true);
create policy checklist_question_hints_read  on checklist_question_hints  for select to authenticated using (true);
create policy agreement_templates_read       on agreement_templates       for select to authenticated using (true);
create policy country_rules_read             on country_rules             for select to authenticated using (true);
create policy country_questions_read         on country_questions         for select to authenticated using (true);

-- Netwerk
alter table connections              enable row level security;
alter table connection_groups        enable row level security;
alter table connection_group_members enable row level security;

create policy connections_select on connections
  for select using (can_read_connection(id));
-- bewust geen schrijfpolicy: uitnodigen, accepteren, delen en beeindigen lopen via functies (5.8)

create policy connection_groups_all on connection_groups
  for all using (has_org_role(org_id, array['owner','planner']::org_role[]))
  with check (has_org_role(org_id, array['owner','planner']::org_role[]));

create policy connection_group_members_all on connection_group_members
  for all using (
    exists (select 1 from connection_groups g
             where g.id = group_id
               and has_org_role(g.org_id, array['owner','planner']::org_role[]))
  )
  with check (
    exists (select 1 from connection_groups g
              join connections c on c.hiring_org_id = g.org_id
             where g.id = group_id
               and c.id = connection_id
               and c.state = 'active'
               and has_org_role(g.org_id, array['owner','planner']::org_role[]))
  );

-- Afspraken
alter table terms_sets          enable row level security;
alter table standing_agreements enable row level security;
alter table terms_proposals     enable row level security;

create policy terms_sets_select on terms_sets
  for select using (authored_by = auth.uid() or can_read_terms(id));
create policy terms_sets_insert on terms_sets
  for insert with check (
    authored_by = auth.uid()
    and has_org_role(authored_by_org_id, array['owner','planner','project_lead']::org_role[])
  );
revoke update, delete on terms_sets from authenticated;
-- een set verandert nooit: geen update- en geen delete-policy, voor niemand

create policy standing_agreements_select on standing_agreements
  for select using (can_read_connection(connection_id));

create policy terms_proposals_select on terms_proposals
  for select using (
    (booking_id is not null and can_read_booking(booking_id))
    or (standing_agreement_id is not null and can_read_agreement(standing_agreement_id))
  );
-- vaste afspraken en voorstellen: schrijven alleen via functies (5.9)

-- Rollen
alter table work_roles                enable row level security;
alter table work_role_certificates    enable row level security;
alter table project_roles             enable row level security;
alter table project_role_certificates enable row level security;
alter table project_role_answers      enable row level security;

create policy work_roles_select on work_roles
  for select using (has_org_role(org_id, array['owner','planner','project_lead']::org_role[]));
create policy work_roles_insert on work_roles
  for insert with check (has_org_role(org_id, array['owner','planner','project_lead']::org_role[]));
create policy work_roles_update on work_roles
  for update using (has_org_role(org_id, array['owner','planner','project_lead']::org_role[]))
  with check (has_org_role(org_id, array['owner','planner','project_lead']::org_role[]));
revoke update on work_roles from authenticated;
grant update (name, description, archived_at) on work_roles to authenticated;

create policy work_role_certificates_all on work_role_certificates
  for all using (
    exists (select 1 from work_roles r
             where r.id = work_role_id
               and has_org_role(r.org_id, array['owner','planner','project_lead']::org_role[]))
  )
  with check (
    exists (select 1 from work_roles r
             where r.id = work_role_id
               and has_org_role(r.org_id, array['owner','planner','project_lead']::org_role[]))
  );

create policy project_roles_select on project_roles
  for select using (can_read_project_role(id));
create policy project_roles_update on project_roles
  for update using (can_manage_bookings(hiring_org_id, project_id))
  with check (can_manage_bookings(hiring_org_id, project_id));
revoke update on project_roles from authenticated;
grant update (headcount, archived_at) on project_roles to authenticated;
-- de periode en het werkland: via reschedule_project_role (6.1)
-- bewust geen insert policy: toevoegen loopt via add_project_role (6.1)

create policy project_role_certificates_select on project_role_certificates
  for select using (can_read_project_role(project_role_id));
create policy project_role_certificates_insert on project_role_certificates
  for insert with check (
    added_by = auth.uid()
    and can_manage_project_role(project_role_id)
    and not project_role_has_invites(project_role_id)
  );
create policy project_role_certificates_delete on project_role_certificates
  for delete using (
    can_manage_project_role(project_role_id)
    and not project_role_has_invites(project_role_id)
  );
revoke update on project_role_certificates from authenticated;
-- na het uitnodigen: alleen toevoegen, via add-role-requirement (hoofdstuk 12)

create policy project_role_answers_select on project_role_answers
  for select using (can_manage_project_role(project_role_id));
create policy project_role_answers_insert on project_role_answers
  for insert with check (answered_by = auth.uid() and can_manage_project_role(project_role_id));
create policy project_role_answers_update on project_role_answers
  for update using (can_manage_project_role(project_role_id))
  with check (answered_by = auth.uid() and can_manage_project_role(project_role_id));
revoke update on project_role_answers from authenticated;
grant update (value, note, answered_by, answered_at) on project_role_answers to authenticated;

-- Projecten en projectleiders
alter table projects      enable row level security;
alter table project_leads enable row level security;

create policy projects_select on projects
  for select using (can_read_project(id));
create policy projects_update on projects
  for update using (can_manage_project(id))
  with check (can_manage_bookings(org_id, id));
revoke update on projects from authenticated;
grant update (name, reference, starts_on, ends_on, location_name, city,
              country_code, client_name, archived_at)
  on projects to authenticated;
-- bewust geen insert policy: aanmaken loopt via create_project (5.6)

create or replace function is_lead_candidate(target_project uuid, target_profile uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from projects p
      join org_members m on m.org_id = p.org_id
     where p.id = target_project
       and m.profile_id = target_profile
       and m.is_active
       and m.role = 'project_lead'
  )
$$;

create policy project_leads_select on project_leads
  for select using (profile_id = auth.uid() or is_project_admin(project_id));
create policy project_leads_insert on project_leads
  for insert with check (is_project_admin(project_id) and is_lead_candidate(project_id, profile_id));
create policy project_leads_delete on project_leads
  for delete using (is_project_admin(project_id));

-- Uitvraag
alter table inquiries          enable row level security;
alter table inquiry_items      enable row level security;
alter table inquiry_recipients enable row level security;
alter table inquiry_responses  enable row level security;

create policy inquiries_select on inquiries
  for select using (
    has_org_role(org_id, array['owner','planner']::org_role[])
    or is_inquiry_recipient(id)
  );
create policy inquiries_insert on inquiries
  for insert with check (
    state = 'draft'
    and created_by = auth.uid()
    and has_org_role(org_id, array['owner','planner']::org_role[])
    and can_hire(org_id)
  );
create policy inquiries_update on inquiries
  for update using (state = 'draft' and has_org_role(org_id, array['owner','planner']::org_role[]))
  with check (state = 'draft' and has_org_role(org_id, array['owner','planner']::org_role[]));
create policy inquiries_delete on inquiries
  for delete using (state = 'draft' and has_org_role(org_id, array['owner','planner']::org_role[]));
revoke update on inquiries from authenticated;
grant update (title, message, feedback_by) on inquiries to authenticated;

create policy inquiry_items_select on inquiry_items
  for select using (manages_inquiry(inquiry_id) or is_inquiry_recipient(inquiry_id));
create policy inquiry_items_write on inquiry_items
  for all using (
    exists (select 1 from inquiries i
             where i.id = inquiry_id and i.state = 'draft' and manages_inquiry(i.id))
  )
  with check (
    exists (select 1 from inquiries i
              join project_roles pr on pr.hiring_org_id = i.org_id
             where i.id = inquiry_id
               and i.state = 'draft'
               and pr.id = project_role_id
               and pr.project_id = inquiry_items.project_id
               and pr.archived_at is null
               and manages_inquiry(i.id))
  );

create policy inquiry_recipients_select on inquiry_recipients
  for select using (manages_inquiry(inquiry_id) or is_connection_worker(connection_id));
create policy inquiry_recipients_write on inquiry_recipients
  for all using (
    exists (select 1 from inquiries i
             where i.id = inquiry_id and i.state = 'draft' and manages_inquiry(i.id))
  )
  with check (
    exists (select 1 from inquiries i
              join connections c on c.hiring_org_id = i.org_id
             where i.id = inquiry_id
               and i.state = 'draft'
               and c.id = connection_id
               and c.state = 'active'
               and manages_inquiry(i.id))
  );

create policy inquiry_responses_select on inquiry_responses
  for select using (
    exists (select 1 from inquiry_recipients rc
             where rc.id = recipient_id
               and (manages_inquiry(rc.inquiry_id) or is_connection_worker(rc.connection_id)))
  );
-- antwoorden en toewijzen: alleen via respond-to-inquiry en assign-inquiry

-- Dossier
alter table dossiers          enable row level security;
alter table dossier_answers   enable row level security;
alter table dossier_decisions enable row level security;

create policy dossiers_select on dossiers
  for select using (can_read_booking(booking_id));
-- aanmaken via start_dossier; uitkomst, vastleggen en intrekken via
-- evaluate-dossier, lock-dossier en withdraw-dossier

create policy answers_select on dossier_answers
  for select using (exists (select 1 from dossiers d where d.id = dossier_id));
-- antwoorden schrijven: alleen via start_dossier en set_dossier_answer (6.3)

create policy decisions_select on dossier_decisions
  for select using (exists (select 1 from dossiers d where d.id = dossier_id));
create policy decisions_insert on dossier_decisions
  for insert with check (
    decided_by = auth.uid()
    and exists (select 1 from dossiers d
                  join bookings b on b.id = d.booking_id
                 where d.id = dossier_id
                   and has_org_role(b.hiring_org_id, array['owner','planner']::org_role[]))
  );

-- Documenten en ondertekenen
create or replace function can_manage_document(target_org uuid, target_project uuid, target_booking uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select case
    when target_booking is not null then
      exists (select 1 from bookings b
               where b.id = target_booking and b.hiring_org_id = target_org
                 and can_manage_bookings(b.hiring_org_id, b.project_id))
    when target_project is not null then
      exists (select 1 from projects p
               where p.id = target_project and p.org_id = target_org
                 and can_manage_bookings(p.org_id, p.id))
    else has_org_role(target_org, array['owner','planner']::org_role[])
  end
$$;

create or replace function can_read_document(target_document uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from documents d
     where d.id = target_document
       and (
         (d.booking_id is not null and can_read_booking(d.booking_id))
         or (d.standing_agreement_id is not null and can_read_agreement(d.standing_agreement_id))
         or (d.booking_id is null and d.standing_agreement_id is null
             and can_manage_document(d.org_id, d.project_id, null))
         or exists (select 1 from signature_requests sr
                     where sr.document_id = d.id and sr.signer_profile_id = auth.uid())
       )
  )
$$;

alter table documents          enable row level security;
alter table signature_requests enable row level security;

create policy documents_select on documents
  for select using (
    (booking_id is not null and can_read_booking(booking_id))
    or (standing_agreement_id is not null and can_read_agreement(standing_agreement_id))
    or (booking_id is null and standing_agreement_id is null
        and can_manage_document(org_id, project_id, null))
    or exists (select 1 from signature_requests sr
                where sr.document_id = documents.id and sr.signer_profile_id = auth.uid())
  );
create policy documents_insert on documents
  for insert with check (
    uploaded_by = auth.uid()
    and kind not in ('agreement', 'standing_agreement')
    and state = 'added'
    and can_manage_document(org_id, project_id, booking_id)
  );
create policy documents_delete on documents
  for delete using (state = 'added' and can_manage_document(org_id, project_id, booking_id));

create policy signature_requests_select on signature_requests
  for select using (signer_profile_id = auth.uid() or can_read_document(document_id));

-- Buitenland
alter table booking_country_items   enable row level security;
alter table booking_country_answers enable row level security;

create policy country_items_select on booking_country_items
  for select using (can_read_booking(booking_id));
create policy country_items_update on booking_country_items
  for update using (can_read_booking(booking_id))
  with check (can_read_booking(booking_id));
revoke update on booking_country_items from authenticated;
grant update (state, submitted_at, file_path, reference)
  on booking_country_items to authenticated;

create policy country_answers_select on booking_country_answers
  for select using (can_read_booking(booking_id));
create policy country_answers_insert on booking_country_answers
  for insert with check (answered_by = auth.uid() and can_read_booking(booking_id));
create policy country_answers_update on booking_country_answers
  for update using (can_read_booking(booking_id))
  with check (answered_by = auth.uid() and can_read_booking(booking_id));

-- Beschikbaarheid
alter table availability_rules  enable row level security;
alter table availability_blocks enable row level security;

create policy availability_rules_own on availability_rules
  for all using (profile_id = auth.uid()) with check (profile_id = auth.uid());
create policy availability_blocks_own on availability_blocks
  for all using (profile_id = auth.uid()) with check (profile_id = auth.uid());

-- Berichten en meldingen
alter table booking_messages         enable row level security;
alter table notifications            enable row level security;
alter table notification_preferences enable row level security;

create policy booking_messages_select on booking_messages
  for select using (can_read_booking(booking_id));
create policy booking_messages_insert on booking_messages
  for insert with check (
    sender_profile_id = auth.uid()
    and exists (select 1 from bookings b
                 where b.id = booking_id and b.state in ('sent', 'accepted'))
  );

create policy notifications_select on notifications
  for select using (profile_id = auth.uid());
create policy notifications_update on notifications
  for update using (profile_id = auth.uid()) with check (profile_id = auth.uid());
revoke update on notifications from authenticated;
grant update (read_at) on notifications to authenticated;  -- ingetrokken in 0064: gelezen via mark_notifications_read

create policy notification_preferences_own on notification_preferences
  for all using (profile_id = auth.uid()) with check (profile_id = auth.uid());
```

Wat hier opvalt, en zo bedoeld is:

- **`dossiers`, `dossier_answers` en `documents` hebben geen schrijfpolicy voor de client**, op het uploaden en verwijderen van een eigen document na. Het aanmaken van een dossier, elk antwoord, de uitkomst, het vastleggen, het intrekken en elke documentstatus worden door een functie gezet, die het recht van de aanroeper zelf controleert. Een client kan een uitkomst of de herkomst van een antwoord dus niet overschrijven.
- **Een antwoord draagt altijd de naam van wie het gaf.** `set_dossier_answer` zet de ingelogde persoon in `answered_by`, en `decided_by` moet de ingelogde persoon zijn.
- **Een besluit bij Twijfel is van eigenaar of planner.** Het zet iemands naam onder een afweging met fiscale gevolgen, net als vastleggen.
- **De eigenaar kan zijn eigen rol niet wijzigen, en maakt een ander niet zomaar eigenaar.** Zo is er altijd precies een eigenaar. Overdragen loopt via `transfer_ownership` (3.2).
- **Het land van vestiging, het registratienummer en de verwijdering van een account zijn niet rechtstreeks te schrijven.** De kolomrechten laten ze buiten bereik, de functies uit hoofdstuk 12 zetten ze.
- **Een uitvraag en haar regels liggen vast zodra hij verstuurd is.** Wijzigen kan alleen in concept.
- **Een bericht lees en schrijf je alleen als partij bij die boeking.** De policy op `booking_messages` leest `bookings`, en daar geldt 10.2.
- **In `connections`, `standing_agreements`, `terms_proposals` en `inquiry_responses` schrijft geen client.** Elke overgang daar heeft een wederpartij, en die krijgt een mail.

### 10.8 Kaarten: wat anderen van een persoon of onderneming zien

De tabellen `profiles` en `organizations` zijn alleen leesbaar voor de persoon zelf en voor de eigen leden. Daar staan geboortedatum, nationaliteit, adres en interne tellers in. Wat een ander nodig heeft, is een naam bij een boeking en soms een telefoonnummer. Dat loopt via twee views die alleen die kolommen teruggeven:

```sql
create or replace function can_see_profile(target_profile uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select target_profile = auth.uid()
      or exists (                                   -- collega's in dezelfde organisatie
           select 1 from org_members me
             join org_members them on them.org_id = me.org_id
            where me.profile_id = auth.uid() and me.is_active
              and them.profile_id = target_profile and them.is_active)
      or in_network(target_profile)                 -- wie in je netwerk zit
      or connected_worker(target_profile)           -- met wie je kennismaakt
      or exists (                                   -- wie jou inhuurt: alleen wie de inhuur doet
           select 1 from org_members them
            where them.profile_id = target_profile and them.is_active
              and them.role in ('owner','planner','project_lead')
              and works_for_org(them.org_id))
$$;

-- het e-mailadres: tijdens een klus, in het netwerk, en van wie jou inhuurt
create or replace function can_see_contact(target_profile uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select target_profile = auth.uid()
      or hires_profile(target_profile)
      or exists (
           select 1 from connections c
            where c.worker_profile_id = target_profile
              and c.state = 'active'
              and has_org_role(c.hiring_org_id, array['owner','planner']::org_role[]))
      or exists (
           select 1 from org_members them
            where them.profile_id = target_profile and them.is_active
              and (has_org_role(them.org_id, array['owner','planner']::org_role[])
                   or (them.role in ('owner','planner','project_lead')
                       and works_for_org(them.org_id))))
$$;

-- het telefoonnummer: van een zzp'er tijdens een klus of in het netwerk, en van een collega
-- voor eigenaar en planner. Nooit van de planner naar de zzp'er
create or replace function can_see_phone(target_profile uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select target_profile = auth.uid()
      or hires_profile(target_profile)
      or exists (
           select 1 from connections c
            where c.worker_profile_id = target_profile
              and c.state = 'active'
              and has_org_role(c.hiring_org_id, array['owner','planner']::org_role[]))
      or exists (
           select 1 from org_members them
            where them.profile_id = target_profile and them.is_active
              and has_org_role(them.org_id, array['owner','planner']::org_role[]))
$$;

create or replace view profile_cards
with (security_invoker = false) as
select p.id,
       p.first_name,
       p.last_name,
       p.avatar_url,
       case when can_see_contact(p.id) then p.email end as email,
       case when can_see_phone(p.id) then p.phone end as phone
  from profiles p
 where can_see_profile(p.id);

create or replace view org_cards
with (security_invoker = false) as
select o.id, o.kind, o.name, o.legal_name,
       o.country_code, o.registration_kind, o.registration_number, o.registration_verified_at,
       o.trade_register_number, o.vat_number, o.lending_status,
       o.address_line, o.postal_code, o.city
  from organizations o
 where is_org_member(o.id) or hires_org(o.id) or works_for_org(o.id)
    or connected_worker_org(o.id);

revoke all on profile_cards, org_cards from anon, authenticated;
grant select on profile_cards, org_cards to authenticated;
```

- **Een naam zie je van collega's, van mensen in je netwerk, van wie jou inhuurt en van wie je kennismaakt.** Van niemand anders. Er bestaat geen lijst van alle gebruikers.
- **Het telefoonnummer van een zzp'er ziet een bedrijf dat hem in zijn netwerk heeft**, of bij wie hij een klus heeft lopen. In 2.0 gaf de kaart het alleen tijdens een klus. Er is geen aparte instelling. Het e-mailadres volgt dezelfde regel.
- **De zzp'er ziet de naam en het e-mailadres van wie hem inhuurt, nooit het telefoonnummer.** De klus toont de contactpersoon zonder nummer. Daarom zijn het twee functies: `can_see_contact` voor het e-mailadres en `can_see_phone` voor het nummer.
- **Binnen de eigen organisatie zien alleen eigenaar en planner contactgegevens.** Een collega ziet een naam, geen telefoonnummer.
- **Geboortedatum en nationaliteit ziet niemand anders.** Ze zijn er voor de A1-aanvraag van de persoon zelf.
- **Een onderneming toont wat ook op een opdrachtbevestiging staat**, en alleen aan wie er een verstuurde of geaccepteerde boeking mee heeft, of een relatie in het netwerk.
- **De interface leest namen altijd uit `profile_cards`**, nooit uit `profiles`. De attributieregel uit DESIGN 4.11 krijgt zijn naam hier vandaan.

Deze views draaien met de rechten van hun eigenaar en filteren zelf. Dat is bewust: het is de enige manier om per kolom te verschillen. Het filter staat daarom in de view en niet in de applicatie.

---

## 11. Storage

*Wat dit is: waar bestanden staan en wie erbij mag.*

| Bucket | Publiek | Inhoud | Padconventie |
|---|---|---|---|
| `certificates` | nee | Certificaten | `{profile_id}/{certificate_id}.{ext}` |
| `insurances` | nee | Verzekeringspolissen | `{org_id}/{insurance_id}.{ext}` |
| `documents` | nee | Opdrachtbevestigingen, geüploade pdf's | `{org_id}/{document_id}.{ext}` |
| `foreign` | nee | Buitenlanddocumenten bij een boeking | `{booking_id}/{item_id}.{ext}` |
| `exports` | nee | Gegenereerde dossierbundels, en de kopie van iemands eigen gegevens | `{org_id}/{booking_id}/{timestamp}-{id}.pdf`, en voor alle dossiers van een project `{org_id}/{project_id}/{timestamp}-{id}.pdf`. Een eerdere export in dezelfde map gaat weg zodra zijn link verlopen is. Een selectie van E7 onder `{org_id}/selection/{profile_id}/` (2.17). De kopie van H7 onder `{profile_id}/copy/{timestamp}-{id}.pdf`, zeven dagen; de nacht ruimt oudere op (2.18) |
| `avatars` | nee | Profielfoto's | `{profile_id}/avatar.{ext}` |

Er is geen publieke bucket. Ook een profielfoto is alleen zichtbaar voor wie de kaart van die persoon mag zien.

Een bestand is hooguit tien megabyte. Dat is een instelling van de bucket, niet van de database. Een bedrijf dat het paspoort mag zien, ziet ook het bestand van een certificaat: de policy hieronder volgt de rij.

**Een bestand lees je wanneer je de rij mag lezen waar het bij hoort.** De storage-policies herhalen de regels uit hoofdstuk 10 daarom niet, ze verwijzen ernaar. Zo kan een bestand nooit ruimer leesbaar zijn dan zijn rij:

```sql
create policy certificates_read on storage.objects
  for select using (
    bucket_id = 'certificates'
    and exists (select 1 from profile_certificates c where c.file_path = objects.name)
  );

create policy insurances_read on storage.objects
  for select using (
    bucket_id = 'insurances'
    and exists (select 1 from org_insurances i where i.file_path = objects.name)
  );

create policy documents_read on storage.objects
  for select using (
    bucket_id = 'documents'
    and exists (select 1 from documents d where d.file_path = objects.name)
  );

create policy foreign_read on storage.objects
  for select using (
    bucket_id = 'foreign'
    and exists (select 1 from booking_country_items i where i.file_path = objects.name)
  );

create policy exports_read on storage.objects
  for select using (
    bucket_id = 'exports'
    and has_org_role(((storage.foldername(name))[1])::uuid, array['owner','planner']::org_role[])
  );

create policy avatars_read on storage.objects
  for select using (
    bucket_id = 'avatars'
    and can_see_profile(((storage.foldername(name))[1])::uuid)
  );
```

Schrijven volgt het eerste padsegment:

```sql
create policy own_folder_insert on storage.objects
  for insert with check (
    bucket_id in ('certificates', 'avatars')
    and (storage.foldername(name))[1] = auth.uid()::text
  );
create policy own_folder_delete on storage.objects
  for delete using (
    bucket_id in ('certificates', 'avatars')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy insurances_insert on storage.objects
  for insert with check (
    bucket_id = 'insurances'
    and has_org_role(((storage.foldername(name))[1])::uuid, array['owner']::org_role[])
  );
create policy insurances_delete on storage.objects
  for delete using (
    bucket_id = 'insurances'
    and has_org_role(((storage.foldername(name))[1])::uuid, array['owner']::org_role[])
  );

create policy documents_insert on storage.objects
  for insert with check (
    bucket_id = 'documents'
    and has_org_role(((storage.foldername(name))[1])::uuid,
                     array['owner','planner','project_lead']::org_role[])
  );

create policy foreign_insert on storage.objects
  for insert with check (
    bucket_id = 'foreign'
    and can_read_booking(((storage.foldername(name))[1])::uuid)
  );
create policy foreign_delete on storage.objects
  for delete using (
    bucket_id = 'foreign'
    and can_read_booking(((storage.foldername(name))[1])::uuid)
  );
```

In `exports` schrijven alleen `export-dossier` en, voor de kopie van iemands eigen gegevens, `export-my-data`; `process-account-deletions` ruimt kopieën op. Een document verwijderen uit `documents` gaat via de rij: de client verwijdert de rij, de functie ruimt het bestand op. De tokenpagina's lezen nooit rechtstreeks uit storage; de edge function geeft een ondertekende link af die kort geldig is.

Twee regels die uit ervaring komen: **bestanden krijgen nooit de originele bestandsnaam** (die lekt informatie en botst), en bij het vervangen van een bestand op een bestaand pad wordt eerst verwijderd en dan opnieuw aangemaakt, stil mislukkende overschrijvingen zijn een bekend patroon.

---

## 12. Edge functions

*Wat dit is: alles wat niet in een policy of een query past. Dit is ook de plek waar meldingen en e-mails leven, niet in triggers (paragraaf 1.5).*

**Site**

| Functie | Aanroep | Wie | Wat het doet |
|---|---|---|---|
| `submit-contact` | HTTP publiek | een bezoeker | Met `topic` `pilot` een rij in `pilot_applications`, met `topic` `question` een rij in `contact_messages` (migratie 0008), en dan een mail naar ons en een bevestiging naar de bezoeker. Begrensd per afzender, met een verborgen veld tegen misbruik (3.8) |
| `subscribe-newsletter` | HTTP publiek | een bezoeker | Een rij in `newsletter_subscriptions`, een token `newsletter_confirm` en de mail met de link |
| `confirm-newsletter` | HTTP publiek, token | houder van het token | Zet `confirmed_at` en het adres van de afzender. Pas dan staat iemand op de lijst |
| `unsubscribe-newsletter` | HTTP publiek, token | houder van het token | Zet `unsubscribed_at`, met een klik en zonder inloggen |
| `track-visit` | HTTP publiek | een bezoeker van de site | Een rij in `page_views`, alleen voor een pagina van de site. Slaat bots over en is begrensd per afzender (3.8) |
| `report-error` | HTTP publiek | de app, bij een onverwachte fout | Een rij in `client_errors`, opnieuw opgeschoond. Begrensd per afzender (3.8) |

**Account en onderneming**

| Functie | Aanroep | Wie | Wat het doet |
|---|---|---|---|
| `register-account` | HTTP publiek | wie registreert | Maakt de gebruiker in Supabase, dan met `register_account` (migratie 0013) profiel, organisatie, lidmaatschap, recht op de kern en akkoord in een transactie; mislukt dat, dan gaat de gebruiker weer weg. Met de actie `check` kijkt hij een uitnodiging na. Tijdens de pilot alleen met een geldig token (3.3, ARCHITECTUUR 3.39) |
| `invite-pilot` | HTTP | alleen wij | Token `pilot_invite` voor een bedrijf dat wij uitnodigen. Komt de uitnodiging uit een aanmelding, dan gaat die op `invited` (3.8) |
| `verify-registration` | HTTP, en op de achtergrond na het registreren | eigenaar | Een Nederlands KvK-nummer nakijken en `registration_verified_at` zetten. Lukt de controle even niet, dan blijft het account gewoon werken. Een Belgisch of Duits nummer controleren we bij de start niet |
| `update-registration` | HTTP | eigenaar | Het land van vestiging en het registratienummer wijzigen: zet `country_code`, `registration_kind` en `registration_number`, en maakt `registration_verified_at` leeg (3.2) |
| `invite-member` | HTTP | eigenaar | Token `org_invite` aanmaken met rol en e-mailadres, e-mail versturen. Met `create_org_invite` (migratie 0015), die zelf nakijkt dat de aanroeper actief eigenaar is |
| `accept-org-invite` | HTTP publiek, token | houder van het token | Bekijken, accepteren, afwijzen of een nieuwe link vragen. Accepteren: profiel en `org_members` aanmaken, token verbruiken; zonder account maakt hij eerst een bevestigde gebruiker. Met de databasefuncties van migratie 0015 (`invite_view`, `accept_org_invite`, `decline_org_invite`, `request_new_invite`), alleen voor de service role (ARCHITECTUUR 3.41)  Bekijken geeft bij een medewerker en een crewlid ook de namen van de rollen op het werk uit de uitnodiging (`invite_view`, 0118). |
| `accept-legal` | HTTP | de persoon zelf, of de eigenaar namens de onderneming | Een rij in `legal_acceptances` bij een nieuwe versie |
| `export-my-data` | HTTP | de persoon zelf | Een kopie van zijn eigen gegevens (FLOWS KE-14): een pdf met de gegevens ook als `gegevens.json` erin, uit `my_data_as`. In `exports` onder `{profile_id}/copy/`, zeven dagen. Daarna een melding (`copy_ready_as`) en een mail. Met `{latest:true}` een link van vijf minuten naar de nieuwste kopie |
| `request-account-deletion` | HTTP | de persoon zelf, met zijn wachtwoord | Weigert zolang `deletion_blockers` niet leeg is. Zet `deletion_requested_at` en `deletion_due_at`, veertien dagen later (3.2). Terugdraaien kan met `cancel_account_deletion` |

**Netwerk en afspraken**

| Functie | Aanroep | Wie | Wat het doet |
|---|---|---|---|
| `invite-connection` | HTTP | eigenaar of planner, of de zzp'er | Relatie met `state = 'invited'`, token `intro_invite`, e-mail |
| `get-intro-by-token` | HTTP publiek, token | houder van het token | Wie uitnodigt, en de voorwaarden als die zijn aangeboden. Met een sessie ook wat dit account kan (`intro_view`, 2.4) |
| `accept-connection` | HTTP, accepteren alleen met een sessie. Afwijzen kan met alleen het token | de uitgenodigde kant | Relatie op `active`, de ontbrekende kant invullen. Of afwijzen |
| `propose-terms` | HTTP, alleen met een sessie | een van beide kanten | Een set als voorstel bij een vaste afspraak of bij een klus, de ander informeren |
| `respond-to-terms` | HTTP | de andere kant | Akkoord, tegenvoorstel of afwijzen. Bij akkoord op een klus: de set op de boeking en de boeking geaccepteerd (5.9) |
| `request-agreement-signature` | HTTP | eigenaar of planner | De vaste afspraak als document maken, beide verzoeken aanmaken, afspraak op `awaiting_signature` |
| `end-standing-agreement` | HTTP | een van beide kanten | Afspraak op `ended` voor nieuwe klussen. Bij een nieuwe versie: de oude eindigt op de dag dat de nieuwe ingaat |

**Crew-leveranciers (J10, stap P.12)**

Alle zeven met een sessie, dus zonder `--no-verify-jwt`. Ze roepen de functie van 15.10 aan met `p_actor`, en mailen daarna de meldingen uit `notificationIds` via `crew_mail_rows` en `mail_wanted` (ARCHITECTUUR 3.107). Een mail noemt nooit een bedrag.

| Functie | Aanroep | Wie | Wat het doet |
|---|---|---|---|
| `invite-crew-supplier` | HTTP | eigenaar of planner van wie inhuurt | Leverancier toevoegen met `create_supplier_invite`. Tijdens de pilot zonder token: een bekende leverancier krijgt `mail.crew.supplierAdded`, een ander adres geeft `no_supplier`. Hooguit 30 per uur |
| `remind-crew-supplier` | HTTP | eigenaar of planner van wie inhuurt | Herinner bij een open uitnodiging met `remind_supplier_invite` (0083): `mail.crew.supplierAdded` opnieuw, hooguit een keer per dag (`rate_limited`) |
| `accept-crew-supplier` | HTTP | eigenaar of planner van de leverancier | Accepteren met `accept_supplier_connection`; wie inhuurt krijgt `mail.crew.supplierAccepted` |
| `end-crew-supplier` | HTTP | eigenaar of planner van een van beide kanten | Intrekken, Dit is niet voor ons en De relatie beeindigen, met `end_supplier_connection`. Geen mail |
| `propose-crew-agreement` | HTTP | eigenaar of planner, het eerste voorstel alleen wie inhuurt | Een voorstel, een tegenvoorstel of een vervangende afspraak met `propose_crew_agreement`; de ander krijgt `mail.crew.agreementProposed` of `mail.crew.agreementCounter` |
| `respond-to-crew-agreement` | HTTP | de kant die niet het laatste voorstel deed | Bevestigen of afwijzen met `respond_to_crew_agreement`. Bevestigen: beide kanten `mail.crew.agreementConfirmed`. Afwijzen: geen mail |
| `end-crew-agreement` | HTTP | eigenaar of planner van een van beide kanten | Beeindigen vanaf een datum met `end_crew_agreement`; de ander krijgt `mail.crew.agreementEnding` |

**Uitvraag**

| Functie | Aanroep | Wie | Wat het doet |
|---|---|---|---|
| `send-inquiry` | HTTP | eigenaar of planner | Uitvraag op `sent`, per ontvanger een token `inquiry` en een e-mail |
| `get-inquiry-by-token` | HTTP publiek, token | houder van het token | Deze ene uitvraag: per regel het project, de rol, de dagen en de afspraak |
| `respond-to-inquiry` | HTTP, alleen met een sessie | de ontvanger | Per regel ja, nee of deels, met dagen, opmerking en eventueel andere voorwaarden. Zet bij elk antwoord `valid_until` met `inquiry_hold_until` (5.10). Aanpassen kan tot er een uitkomst is |
| `assign-inquiry` | HTTP | eigenaar of planner | Per antwoord toegewezen of dit keer niet. Bij toewijzen zolang het antwoord geldt (`valid_until`) een boeking die meteen geaccepteerd is, daarna een gewone uitnodiging. Wie deels kan, krijgt de boeking op de dagen uit zijn antwoord. Telt een gratis dossier af |
| `close-inquiry` | HTTP | eigenaar of planner | Uitvraag op `closed`, wie nog geen uitkomst heeft krijgt dit keer niet, iedereen een melding. Met `cancel` op `cancelled`: de links vervallen, al toegewezen klussen blijven staan |
| `remind-inquiry` | HTTP | eigenaar of planner | Een herinnering aan wie nog niet antwoordde, of aan een persoon. Hooguit een keer per dag per persoon (`inquiry_recipients.reminded_at`) |

**Klus**

| Functie | Aanroep | Wie | Wat het doet |
|---|---|---|---|
| `send-booking-invite` | HTTP | wie de boeking beheert | Controleert rollen, werkland en afspraken (5.2). Legt de afspraken vast als voorstel. Boeking op `sent`, token `booking_invite`, e-mail, daarna `build-country-items`. Zet de snelle route als die kan. Telt een gratis dossier af |
| `get-job-by-token` | HTTP publiek, token | houder van het token | Deze ene klus: project, opdrachtgever, rollen, afspraken, werkland, vereiste certificaten en de wettelijke grens die geldt |
| `respond-to-booking` | HTTP, accepteren alleen met een sessie. Afwijzen kan met alleen het token | de uitgenodigde persoon | Accepteren of afwijzen: `state`, `responded_at`, `terms_confirmed_at`, de werkende en zijn onderneming, de relatie in het netwerk, bij de snelle route de bevestigde intake, en de verzoeken voor documenten die iedereen tekent |
| `create-sub-booking` | HTTP | eigenaar of planner van de hoofdopdrachtnemer | Sub-boeking onder een eigen geaccepteerde boeking, in hetzelfde project. Telt een gratis dossier af |
| `cancel-booking` | HTTP | wie de boeking beheert, of de werkende | Boeking op `cancelled` met kant en reden, open ondertekenverzoeken intrekken, een vastgelegd dossier intrekken, de ander informeren |
| `add-role-requirement` (sinds 2.3 de functie `add_role_requirement` in de database, ARCHITECTUUR 3.63) | HTTP | wie de rol beheert | Een vereist certificaat toevoegen aan een rol waarop al mensen zijn uitgenodigd. Schrijft de eis met `added_by` en stuurt iedereen in de rol een melding (6.1) |

**Dossier en documenten**

| Functie | Aanroep | Wie | Wat het doet |
|---|---|---|---|
| `evaluate-dossier` | HTTP na de laatste vraag | wie de boeking beheert | Via `evaluate_dossier_as` (alleen service role, ARCHITECTUUR 3.70). Controleert dat elke vraag bevestigd is (`dossier_answers.confirmed_at`), zet `answers_confirmed_by` en `answers_confirmed_at`, telt richtingen, schrijft `outcome` en `outcome_summary` |
| `lock-dossier` | HTTP | eigenaar of planner | Snapshot bouwen (6.3), sha256 zetten, `state = 'locked'`, de opdrachtbevestiging maken, de handtekening van wie vastlegt zetten, het verzoek voor de werkende versturen (7.1) |
| `withdraw-dossier` | HTTP | eigenaar of planner | Via `withdraw_dossier_as` (alleen service role, ARCHITECTUUR 3.71). `state = 'withdrawn'`, `withdrawn_at`, `withdrawn_by` en de verplichte reden. Was het vastgelegd, dan een melding `dossier_withdrawn` voor de zzp'er. Daarna kan `start_dossier` een nieuw dossier beginnen |
| `request-signature` | HTTP | wie het document beheert | Verzoek aanmaken, token `signature`, e-mail versturen, document op `awaiting_signature`. Bij een document voor iedereen of voor een rol: een verzoek per persoon voor wie het is. Leest de pdf zelf uit de opslag en berekent het kenmerk. Via `add_project_document_as` en `issue_signature_token_as` (2.13) |
| `get-signing-by-token` | HTTP publiek, token | houder van het token | Dit ene document, de ondertekenaar en de hash, met een kort geldige link naar het bestand |
| `submit-signature` | HTTP publiek met token, of sessie | de ondertekenaar | Token verifieren, bewijsblad schrijven, document op `signed` zodra alle verzoeken getekend zijn. Bij een vaste afspraak ook de afspraak op `signed` |
| `withdraw-agreement` | HTTP | eigenaar of planner | Document op `withdrawn`, `withdrawn_at` op het document en op de open verzoeken, de links ingetrokken, een mail aan wie nog niet tekende. Via `withdraw_agreement_as` |
| `remind-signature` | HTTP | wie om de handtekening vroeg | Hooguit een keer per dag per verzoek: een nieuwe link en de mail `sign.reminder`. De oude link blijft werken tot hij verloopt. Via `remind_signature_as` |
| `remind-country-item` | HTTP | wie de klus beheert | Een item dat de zzp'er regelt, na het accepteren, hooguit een keer per dag: de mail `deadline.abroad` met een knop naar F4. Via `remind_country_item_as` |
| `answer-report` | HTTP | de beheerder van Kordis, met de code | Ons antwoord op een melding over een regel of bron (T2): de melding op Beantwoord met het antwoord erbij, het logboek, en de mail `report.answered` aan de melder. Via `admin_answer_report_as` |
| `create-calendar-feed` | HTTP | iedereen met een account; voor een project wie de klussen beheert | Een nieuw adres voor de eigen agenda (H6) of voor een project (E4): een token, de afdruk in `access_tokens`, het oude dicht. Het adres komt een keer terug. Hooguit 10 per uur. Via `create_calendar_feed` (stap 3.4) |
| `export-dossier` | HTTP | eigenaar of planner | De bundel als pdf in de volgorde van de Handleiding bedrijfsbezoeken, van een vastgelegd dossier of van alle vastgelegde dossiers van een project, met de getekende stukken erachter. Werkt ook zonder recht op de kern. Via `dossier_bundle_as` en `project_bundle_dossiers_as` (stap 2.16, migratie 0057). Een link van vijf minuten, hooguit 30 per uur, niet groter dan 10 MB |

**Achtergrond**

| Functie | Aanroep | Wie | Wat het doet |
|---|---|---|---|
| `build-country-items` | intern | alleen andere functies | Landenregels en controlevragen toepassen, items en termijnen aanmaken. Gebouwd als de functie `build_country_items` in de database, aangeroepen door de trigger op `bookings` en door `answer_country_question` (2.13) |
| `send-reminders` | cron, dagelijks 07:00 | niemand | Certificaten, intakes, buitenlandtermijnen, reactiedeadlines, termijnen van uitvragen. Schrijft de melding en verstuurt de mail. Sinds P.12 ook 30 dagen voor het einde van een afspraak met een leverancier: `crew_agreements_ending`, `pending_crew_mails`, `crew_mail_rows`, de mail `mail.crew.agreementEnding` zonder Altijd per mail, en `reminder_emailed` (15.10) |
| `stripe-webhook` | Stripe | Stripe, met handtekening | `subscriptions` en `org_entitlements` bijwerken. Wordt gebouwd aan het einde van de pilot |
| `ical-feed` | HTTP publiek, token | houder van het token | Agenda-feed: per persoon of per project. GET op `/ical-feed/<token>.ics`, een bestand volgens RFC 5545 met de geaccepteerde klussen. Een fout, dichtgezet of onbekend adres geeft 404 en niets; alleen een fout adres telt voor de grens van 30 per uur per afzender. Via `calendar_feed` (stap 3.4, migratie 0065) |
| `process-account-deletions` | cron, dagelijks | niemand | Voert uit wat de bedenktijd voorbij is: het paspoort, de certificaten, de intake en de eigen voorwaarden weg, de toegang dicht. Het profiel met de naam blijft staan zolang een dossier of een getekend document ernaar verwijst. Wat er daarna met de naam gebeurt, bepaalt de jurist. Sinds 2.18: pg_cron om 03:30 UTC, met het geheim `CRON_SECRET` (in de Vault als `cron_secret`). De database met `claim_account_deletions`, dan per persoon de bestanden via de Storage API, het account zacht weg bij GoTrue, `finish_account_deletion` en de mail naar het oude adres. Lukt een stap niet, dan de volgende nacht opnieuw. Ten slotte de kopieën ouder dan zeven dagen (`expired_copies`) |

Daarnaast de databasefuncties die een client rechtstreeks aanroept, omdat ze geen e-mail en geen token nodig hebben:

| Functie | Staat in | Wie |
|---|---|---|
| `create_project` | 5.6 | eigenaar, planner, projectleider |
| `project_planning`, `my_shifts`, `shift_availability` | 15.4a | wie het project plant; iedereen zijn eigen shifts |
| `my_conversations`, `my_conversations_unread`, `conversation_messages_for`, `mark_conversation_read`, `set_conversation_muted` | 15.5a | wie meeleest |
| `conversation_contacts` | 15.5a | wie actief lid is (Nieuw bericht, stap P.14) |
| `reviews_for_profile` | 15.6 | een bedrijf dat het paspoort gedeeld kreeg, als de persoon het aanzette |
| `my_calendar_sources`, `set_calendar_source`, `remove_calendar_source` | 15.8 | de persoon zelf |
| `crew_agreement_price`, `supplier_overview`, `crew_agreement_detail`, `crew_request_names`, `crew_requests_for_supplier`, `crew_list`, `crew_availability` en de andere leesfuncties van crew | 15.10 | eigenaar en planner; een projectleider ziet namen maar geen prijs |
| `set_crew_supply` | 15.10 | de actieve eigenaar (H4, stap P.12) |
| `calendar_feed_status`, `disable_calendar_feed` | 3.5 | iedereen voor zijn eigen adres; voor een project wie de klussen beheert (stap 3.4) |
| `enable_hiring` | 3.4 | niemand meer vanuit de browser (0.11); `enable-hiring` met `hiring_enable` |
| `disable_hiring` | 3.4 | eigenaar van een eenmanszaak. Sinds 0083 eerst `crew_on` zolang Crew leveren aan staat |
| `adopt_example_role`, `add_project_role` | 6.1 | eigenaar, planner, projectleider |
| `apply_standing_agreement`, `standing_agreement_names` | 5.9 | wie de boeking beheert |
| `fast_route_blockers`, `booking_terms_facts` | 5.9 | wie de boeking beheert, of mag lezen |
| `start_dossier`, `set_dossier_answer` | 6.3 | wie de boeking beheert |
| `inquiry_history` | 5.10 | eigenaar, planner, projectleider |
| `set_passport_sharing`, `end_connection` | 5.8 | de zzp'er, of een van beide kanten |
| `chain_for_booking` | 10.4 | wie de bovenliggende boeking beheert |
| `network_availability` | hoofdstuk 9 | wie de persoon in zijn netwerk heeft, en de persoon zelf |
| `reschedule_project_role` | 6.1 | wie de rol beheert, tot er iemand is uitgenodigd |
| `default_response_deadline` | 5.2 | iedere ingelogde gebruiker |
| `transfer_ownership` | 3.2 | de eigenaar |
| `deletion_blockers`, `cancel_account_deletion` | 3.2 | de persoon zelf |
| `privacy_overview` | 3.2, 3.6, 3.9 | de persoon zelf: alleen zijn eigen delen, en meekijken voor het bedrijf als hij er eigenaar van is |
| `grant_support_access`, `revoke_support_access` | 3.9 | de persoon zelf, of de eigenaar namens het bedrijf |
| `archive_booking` | 10.2 | wie de boeking beheert |

De schrijfacties van Planning (hoofdstuk 15) zijn databasefuncties met een `p_actor`, alleen voor de service role. De edge functions van crew staan hierboven onder Crew-leveranciers. Die van de shifts en de rest van Planning staan nog niet hier, maar in de lijst om te deployen in `CLAUDE.md`.

### 12.1 De service role is geen vrijbrief

Een edge function schrijft met de service role en gaat daarmee langs RLS. Daarom gelden vijf regels voor elke functie in de tabellen:

- **De functie controleert zelf het recht van de aanroeper**, met dezelfde helpers als de policies (10.1). De kolom Wie is die controle. Een functie die alleen kijkt of er een sessie is, is een lek.
- **De functie geeft terug wat de aanroeper via RLS ook had mogen lezen**, en niet meer. Een tokenfunctie geeft alleen het ene record waar het token bij hoort.
- **De functie zet de actor voor de audit.** Zij zet `kordis.actor_id` op de persoon die handelt, zodat `write_audit` een mens vastlegt en geen systeem (7.3).
- **Foutmeldingen verraden niets.** "Bestaat niet" en "mag je niet" zijn hetzelfde antwoord, net als in de interface.
- **Wie iets nieuws maakt, heeft het recht om in te huren.** Elke functie die een boeking, een uitvraag of een vaste afspraak maakt, controleert `can_hire` (3.4). Functies die lezen of exporteren doen dat niet.

### 12.2 Functies zonder sessie

Elf functies werken met een token en zonder sessie: `accept-org-invite`, `get-intro-by-token`, `accept-connection`, `get-inquiry-by-token`, `get-job-by-token`, `respond-to-booking`, `get-signing-by-token`, `submit-signature`, `ical-feed`, `confirm-newsletter` en `unsubscribe-newsletter`. Elk valideert het token tegen `access_tokens` (3.5) en doet daarna alleen waar dat ene token voor is uitgegeven. `submit-contact` en `subscribe-newsletter` hebben geen sessie en geen token: zij nemen alleen een formulier aan en zijn begrensd per afzender.

- **Eerst een account, dan handelen.** Besloten op 19-12. Zien kan met alleen het token. Een klus of een kennismaking accepteren, een ander voorstel doen en een uitvraag beantwoorden vragen een sessie: `respond-to-inquiry` en `propose-terms` werken daarom niet meer met alleen een token, en `respond-to-booking` en `accept-connection` doen met alleen een token niets anders dan afwijzen. Tekenen kan wel zonder account.

- **Het doel moet kloppen.** Een token voor een klus opent geen ondertekenpagina.
- **Verlopen, verbruikt of ingetrokken is geweigerd**, met een antwoord voor alle drie.
- **Mislukte pogingen tellen.** De functie hoogt `failed_attempts` op en begrenst het aantal pogingen per afzender. Na vijf mislukte pogingen op een token is het token ingetrokken.
- **Tokens voor accepteren en ondertekenen zijn eenmalig.** Een token voor een uitvraag blijft geldig tot de uitvraag sluit, zodat de zzp'er zijn antwoord kan aanpassen. De feed trekt de gebruiker zelf in.
- **Eerst zien waar het over gaat, dan pas een drempel.** Elke linkpagina toont de klus, de uitvraag of het document voordat hij om een account vraagt (FLOWS hoofdstuk 5).

`stripe-webhook` heeft ook geen sessie, maar controleert de handtekening van Stripe.

### 12.3 Realtime, kanaalconventie

Realtime gaat pas aan in **M3**, en in de kern op drie plekken: de stand van een handtekening en de teller van de meldingen met een signaal (stap 3.5), en de tab Mensen, die sinds stap 2.8 de wijzigingen van `bookings` volgt (ARCHITECTUUR 3.69). De aanvragen van een bedrijf dat crew levert komen met Planning, in de fase MP. Overal elders geeft React Query met invalidatie bij vensterfocus hetzelfde gevoel voor nul verbindingen; een dossier invullen is een solo-handeling en daar is realtime pure overhead.

| Kanaal | Waarvoor | Wie stuurt |
|---|---|---|
| `org:{org_id}` | De stand van een handtekening op een document van de onderneming | de trigger op `signatures` en `signature_requests` |
| `profile:{profile_id}` | De teller van de meldingen, en de stand van een handtekening waar je om is gevraagd | de trigger op `notifications`, en die op `signatures` en `signature_requests` |

Het signaal komt uit een trigger die niets anders doet (1.5, gebouwd in stap 3.5). Elk antwoord op een uitvraag maakt al een melding voor eigenaar en planner, dus de uitvraag heeft geen eigen signaal. De app luistert op het eigen kanaal en, als eigenaar of planner, op dat van de onderneming. Bij elk signaal haalt hij opnieuw op wat op het scherm staat. De bel vraagt daarnaast elke vijf minuten opnieuw, voor het geval een signaal niet aankomt.

Kostenkant, ter afweging vastgelegd: het Pro-plan dekt 500 gelijktijdige piekverbindingen en 5 miljoen berichten per maand; daarboven geldt $10 per 1.000 verbindingen en $2,50 per miljoen berichten. Met ongeveer 2.000 tot 3.000 kopende bedrijven in de doelmarkt zit een reëel gebruikspatroon ver onder die grens. **De reden om realtime beperkt te houden is dus niet de factuur, maar de belasting op de policies en het lekrisico uit 10.5.**

---

## 13. Migratievolgorde

*Wat dit is: in welke volgorde de migraties draaien, gekoppeld aan de fasering uit het masterplan.*

Elke migratie brengt de policies van haar eigen tabellen mee. Een helper staat in de migratie van de laatste tabel waar hij naar verwijst. Zo staat er na elke migratie geen tabel zonder RLS, en verwijst geen functie naar een tabel die nog niet bestaat.

| # | Bestand | Inhoud | Fase |
|---|---|---|---|
| 001 | `extensions` | `pgcrypto`, `pg_cron` | M0 |
| 002 | `enums` | hoofdstuk 2 volledig | M0 |
| 003 | `helpers` | `set_updated_at`, `t`, app_settings met `setting_int` + policy (3.7) | M0 |
| 004 | `identity` | sectors, organizations, profiles, org_members met de index voor een eigenaar, `is_org_member`, `has_org_role`, `transfer_ownership`, `cancel_account_deletion`, policies en kolomrechten uit 10.7 | M0 |
| 005 | `billing` | modules, org_entitlements, subscriptions, `has_entitlement`, `can_hire`, `enable_hiring`, `use_free_dossier` + policies | M0 |
| 006 | `tokens` | access_tokens (3.5), RLS aan en zonder policies | M0 |
| 007 | `legal` | legal_acceptances + policy, pilot_applications en newsletter_subscriptions zonder policies (3.8), support_access_grants en support_access_log met hun functies en policies (3.9) | M0 |
| 008 | `seed_base` | de sector evenementen, de acht modules, de tien instellingen | M0 |
| 009 | `passport` | certificate_types, profile_certificates, org_insurances, `certificate_status` + eigen policies, buckets `certificates`, `insurances`, `avatars` | M1 |
| 010 | `intake` | intake_versions, profile_intakes + eigen policies | M1 |
| 011 | `own_terms` | terms_sets, own_terms + de policy voor de eigen voorwaarden | M1 |
| 012 | `seed_passport` | soorten certificaten, intakeversie | M1 |
| 013 | `network` | connections, connection_groups en de leden, de helpers voor relaties, `set_passport_sharing`, `end_connection` + policies | M2 |
| 014 | `agreements` | standing_agreements, terms_proposals (nog zonder de verwijzing naar een boeking), `can_read_agreement`, `standing_agreement_names` + policies | M2 |
| 015 | `checklist` | checklist_versions, checklist_questions, checklist_question_hints + policies | M2 |
| 016 | `roles` | example_roles en certificaten, work_roles en certificaten, `adopt_example_role` + policies | M2 |
| 017 | `projects` | projects, project_leads, project_roles met certificaten en antwoorden, de helpers voor een project, `create_project`, `add_project_role` + policies | M2 |
| 018 | `inquiries` | inquiries, items, recipients, responses, `manages_inquiry`, `is_inquiry_recipient`, `inquiry_hold_until` + policies | M2 |
| 019 | `bookings` | bookings, booking_roles, cyclustrigger, de verwijzing van terms_proposals naar een boeking, de helpers voor een boeking uit 10.1, `can_read_project`, `can_read_project_role`, `can_read_terms`, `apply_standing_agreement`, `booking_terms_facts`, `archive_booking`, `inquiry_history`, `default_response_deadline`, `project_role_has_invites`, `reschedule_project_role`, `deletion_blockers`, policies 10.2, de leespolicies die een boeking nodig hebben, en de policies voor toevoegen en verwijderen op project_role_certificates | M2 |
| 020 | `network_access` | `hires_profile`, `hires_org`, `in_network`, `works_for_org`, `can_read_passport`, de policies via een boeking uit 10.3, `profile_cards` en `org_cards` (10.8) | M2 |
| 021 | `dossiers` | dossiers, answers, decisions, immutabiliteit, `start_dossier`, `prefill_dossier_answers`, `set_dossier_answer` + policies | M2 |
| 022 | `documents_signatures` | templates, documents, requests, signatures, `signature_request_status`, `can_read_document` + policies, bucket `documents` | M2 |
| 023 | `legal_thresholds` | legal_thresholds, `legal_threshold_on`, `terms_hourly_equivalent`, `presumption_applies` + policy | M2 |
| 024 | `country_rules` | country_questions, country_rules, booking_country_answers, booking_country_items + policies, bucket `foreign` | M2 |
| 025 | `audit` | audit_log, `write_audit` op de zeventien tabellen + policy | M2 |
| 026 | `chain_fast_route` | `booking_missing_required`, `booking_has_custom_requirements`, `chain_for_booking` (10.4), `fast_route_blockers`, bucket `exports` | M2 |
| 027 | `seed_dossier` | checklist 2027.1 met de voorbeelden, de voorbeeldrollen, de twee sjablonen, zes landen met hun controlevragen, de wettelijke grens | M2 |
| 028 | `availability` | rules, blocks + policies, `network_availability` | M3 |
| 029 | `notifications` | notifications, notification_preferences + policies | M3 |
| 030 | `messages` | booking_messages + policies | M3 of later, het BOUWPLAN beslist |

- **De leespolicies op tabellen die naar een boeking kijken komen in 019.** `connections` en `terms_sets` bestaan eerder (011 en 013) en krijgen daar hun eigen policies. De helper `can_read_terms` verwijst naar boekingen en uitvragen en komt daarom pas in 019. Tot dan leest iemand een set alleen als hij hem zelf schreef: de policy uit 011 is een tijdelijke, en 019 vervangt hem.
- **Referentiedata staat in versiebeheerde seedbestanden**, niet handmatig ingevoerd: `sectors`, `modules`, `certificate_types`, `example_roles`, `checklist_versions`, `agreement_templates`, `country_rules`, `country_questions`, `legal_thresholds`. De seed is per fase gesplitst. Een nieuwe checklistversie is een pull request, met een leesbaar verschil van wat er in de wet veranderde.
- **Betalen is geen migratie.** De tabellen uit 005 staan er vanaf M0 en dragen tijdens de pilot de rechten met `source = 'pilot'`. Aan het einde van de pilot komt alleen de functie `stripe-webhook` erbij.
- **Tot migratie 020 leest de inhurende kant geen paspoort van een ander.** Dat klopt met de fasering: in M1 bestaat er nog geen relatie en geen boeking.
- **Tot migratie 019 kan een eis op een rol alleen via `add_project_role` ontstaan.** De policies voor toevoegen en verwijderen op `project_role_certificates` kijken of er al iemand is uitgenodigd, en dat kan pas als boekingen bestaan.
- **De volgorde van deze tabel is niet als zodanig getest.** De test van 2.1 draaide in de volgorde tabellen, functies, policies. Bij het schrijven van de migratiebestanden draait de test opnieuw, per migratie.

Planning staat in `0068` tot en met `0072` (hoofdstuk 15): shifts en plekken, de chat en Berichten, terugblik, notities, eigen agenda's en de uitvraag per shift, crew van een leverancier, en wat het aan de rest knoopt.

Elke migratie met policies krijgt een test die als zes personen inlogt: een eigenaar, een planner, een projectleider van een ander project, een medewerker zonder rol, de zzp'er zelf en een buitenstaander. De test controleert per tabel wat elk van de zes leest en schrijft, tegen de matrix in 10.7.

---

## 14. Wat hier bewust niet in zit

**De tabellen van de zes modules, en van Planning.** Uren en facturatie, Materiaal, Evenement, Accreditatie, Ticketing en Verhuur en offertes zijn uitgewerkt in KORDIS-FLOWS, maar hun tabellen staan hier nog niet. Die komen als aanvulling op dit document wanneer de paginadocumenten van een module er zijn. Principe 9 blijft voor hen gelden: het plan beschrijft de hele app, code van een volgende module schrijven we pas na het go-signaal van de huidige. Planning hoort sinds 24-12 bij de kern; de tabellen komen in de fase MP (BOUWPLAN P.4).

Wat de kern daarvoor wel al doet:

| Voorbereid | Waarvoor |
|---|---|
| het project is dun en heeft geen eigen status | dagen, shifts, zones en fases komen als eigen tabellen aan hetzelfde project |
| `modules` en `org_entitlements` | een module is een rij en een recht, geen migratie |
| `org_role` kent `employee` en `crew`, en `organizations.can_supply_crew` bestaat | eigen personeel en crew leveren in Planning |
| de enum `crew_request_state` | crew-aanvragen in Planning |
| `access_tokens.purpose` is tekst met een check | elke linkpagina van een module is een nieuw doel, geen nieuwe tabel |
| `notifications.kind` is tekst | elke module voegt meldingen toe |
| afspraken met toeslagen, reisuren en reiskosten staan in `terms_sets` | Uren en facturatie rekent de factuur uit de afspraak |
| `terms_sets.hours_per_day` | Uren kan de werkelijke uren naast de afgesproken uren leggen |
| een boeking heeft rollen, en een rol is van wie inhuurt | een shift kiest per dag een van de rollen van de boeking |
| een partij op een project hoeft geen boeking te hebben | een leverancier in Evenement is partij zonder dossier |
| `sectors` | een andere sector is een nieuwe set inhoud |
| `profiles.locale` en taalobjecten | Engels en Duits |

**Crew-aanvragen en de navigatie van een crew-leverancier.** Er is geen tabel `crew_requests`. Crew leveren hoort bij Planning, in de fase MP.

**Een zoekfunctie over alle profielen of organisaties.** Je vindt alleen wie in je netwerk zit. Ieder ander nodig je uit op e-mailadres, en je ziet zijn naam pas wanneer hij reageert (hoofdstuk 10).

**Favorieten en eigen notities bij iemand in het netwerk.** Die staan in flow PL-9 en komen met Planning, als kolommen op `connections`.

**Gasten, bezoekers en klanten van een verhuurder.** Zij krijgen geen profiel en komen nooit in het netwerk (MASTERPLAN, principe 18). Hun gegevens komen in de tabellen van Accreditatie, Ticketing en Verhuur.

**Een publieke bucket.** Ook profielfoto's zijn alleen zichtbaar voor wie de kaart van die persoon mag zien (hoofdstuk 11).

**Een agenda-tabel.** Zie hoofdstuk 9.

**Een standaardprijs of een voorbeeldbedrag.** Kordis stelt nooit een prijs of een voorwaarde voor (5.9, principe 6).

**Prijzen in een keten.** Elke schakel ziet de prijs van zijn eigen afspraak. Het bedrijf erboven ziet niet wat een schakel aan zijn mensen betaalt: dat is de afspraak tussen die twee, met een eigen dossier (5.4, 10.4, ARCHITECTUUR 3.161). Bemiddeling staat sinds 0117 niet meer in het schema.

**Publieke risicolabels.** Er bestaat geen kolom die een uitkomst op een profiel plakt, en die komt er ook niet. Principe 10: anders vult niemand nog eerlijk een checklist in.

**Een eigen beheerscherm.** Wat wij zelf nodig hebben (FLOWS 4.10) loopt in de kern via de service role en de seedbestanden. De pagina's T1 tot en met T3 krijgen hun eigen aanvulling.

---

## 15. Planning

Planning hoort bij de kern (ARCHITECTUUR 3.88). Dit hoofdstuk beschrijft de tabellen en functies van stap P.4, in de migraties `0068` tot en met `0072`. Zoals overal: elke tabel heeft beveiliging per rij, elke overgang van een stand loopt via een functie. Elke schrijfactie heeft een `p_actor` en is alleen voor de edge functions van P.6 (de service role); die functies schrijven de meldingen en geven hun ids terug, en de edge function mailt ze volgens de voorkeuren. Lezen gaat met de rechten van wie kijkt. Nergens staat een prijs, een uurtarief of een uitkomst waar een projectleider of de andere kant van een keten het ziet. De controles staan in `supabase/tests/test.sql`, N302 tot en met N516.

### 15.1 Dagen en shifts

De dagen van een project zijn zijn periode. Daar is geen tabel voor: een dag zonder shifts is een dag zonder werk (J1). Een shift hoort bij de dag waarop hij begint, ook als hij over middernacht loopt. Migratie `0068_planning_shifts`.

```sql
create table shifts (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  org_id     uuid not null references organizations(id) on delete cascade,
  day        date not null,
  name       text not null check (length(trim(name)) between 1 and 80),
  starts_at  timestamptz not null,
  ends_at    timestamptz not null,
  removed_at timestamptz,
  check (ends_at > starts_at),
  check (ends_at <= starts_at + interval '24 hours'),
  check ((starts_at at time zone 'Europe/Amsterdam')::date = day)
);

create table shift_needs (
  shift_id        uuid not null references shifts(id) on delete cascade,
  project_role_id uuid not null references project_roles(id) on delete cascade,
  headcount       smallint not null check (headcount between 1 and 500),
  primary key (shift_id, project_role_id)
);
```

- **Wat een shift nodig heeft** is per rol van het project een aantal. Een rol van een ander project kan niet.
- **Een kortere periode** (E5) neemt de shifts erbuiten mee weg. Staat er iemand op zo'n shift, dan kan de kortere periode niet (`shifts_outside_period`).
- **Een optie bevestig je niet** (0119): `confirm_planning` geeft `option` zolang `client_confirmed_at` leeg is.
- **Na het bevestigen** staan `planning_confirmed_at` en `planning_confirmed_by` op `projects`. Wat daarna verandert, ziet Inhuur aan `updated_at`.

| Functie | Wat |
|---|---|
| `save_shift` | een shift maken of wijzigen, met wat hij nodig heeft. Nieuwe tijden gaan naar wie erop staat: een medewerker krijgt een melding, een zzp'er die accepteerde een voorstel (zijn oude tijden gelden tot hij antwoordt), een plek van crew gaat naar de leverancier |
| `copy_shifts` | shifts met wat ze nodig hebben naar andere dagen van de periode. Wat er al stond, blijft staan, en komt sinds 0123 niet dubbel. Geen mensen |
| `remove_shift` | een shift weghalen. Hij blijft bewaard met `removed_at`: de klus van een zzp'er toont hem als Vervallen, en de melding noemt de dag en de tijden. Wie erop staat, krijgt een melding. Is het de laatste shift van een klus, dan is dat de klus annuleren (E4.1), en zegt de functie `last_shift`. Sinds 0124 intern: de app gaat langs `change_schedule` |
| `change_impact(p_project, p_shifts, p_drop)` | voor wie het project plant: wie een wijziging raakt, per groep (`worker`, `invited`, `staff`, `crew`, `yes`, `no`, `open`), met `last` (zijn laatste shift) en `signed` (een vastgelegd dossier). Geen adres, geen prijs (0124) |
| `change_schedule(p_actor, p_project, p_moves, p_drops, p_from, p_to, p_cancel, p_reason)` | alleen voor `change-schedule`: verplaatst en laat vervallen, en zet de periode, alles of niets. Zegt `started`, `exists`, `outside_period` of `last_shift` als het niet kan. Geeft per persoon wat het was en wordt, voor de mail. Controles N870 tot en met N881 |
| `project_role_choices(p_project, p_org)` | de rollen van het bedrijf die nog niet op het project staan, met certificaten, aantal antwoorden en het laatste project |
| `add_project_roles(p_project, p_org, p_own, p_examples)` | meer rollen tegelijk, alles of niets. Een naam die er al staat, wordt overgeslagen |
| `job_documents(p_booking)` | voor de zzp'er: de documenten van zijn klus, met `read` of de stand van zijn handtekening |
| `shift_day(p_at)` | de dag van een moment in Nederland. De klus, de agenda en de herinnering nemen hiermee de oude dag zolang de oude tijden gelden |

### 15.1a Een project hergebruiken (PL-12, migratie 0094)

| Functie | Wat |
|---|---|
| `project_duplicate_source(p_project)` | weg sinds 0129 (O.45): het venster Dupliceren kent de periode zelf |
| `duplicate_project(p_source, …de velden van create_project…, p_roles, p_days)` | maakt in een stap het nieuwe project met `create_project` (dezelfde rechten) en neemt mee wat is aangevinkt: de rollen van het eigen bedrijf met hun certificaten en hun antwoorden als voorstel, en de shifts met wat nodig is. Alles schuift evenveel dagen als het verschil tussen de oude en de nieuwe eerste dag, op dezelfde kloktijd in Amsterdam. Een dag buiten de nieuwe periode gaat niet mee; de periode van een rol wordt ingekort tot de nieuwe periode. Nooit mee: klussen, plekken, uitvragen, crew, dossiers, chat, documenten en de bevestiging van de planning. Controles N717 tot en met N720 |

### 15.2 Wie op een plek staat

Een plek is een van de aantallen in `shift_needs`. Wie erop staat, is een rij in `shift_assignments`: een medewerker van het bedrijf, een klus van een zzp'er, of een plek van een crewaanvraag (15.10).

```sql
create table shift_assignments (
  id                   uuid primary key default gen_random_uuid(),
  shift_id             uuid not null references shifts(id) on delete cascade,
  project_role_id      uuid not null references project_roles(id) on delete cascade,
  kind                 text not null check (kind in ('employee', 'booking', 'crew')),
  org_member_id        uuid references org_members(id) on delete cascade,
  booking_id           uuid references bookings(id) on delete cascade,
  crew_request_slot_id uuid references crew_request_slots(id) on delete cascade,
  state                text not null,
  starts_at            timestamptz,   -- eigen tijden van een klus, als ze afwijken van de shift
  ends_at              timestamptz,
  confirmed_at         timestamptz,
  signed_off_at        timestamptz
);
```

- **De stand per soort.** Een medewerker: `planned` of `signed_off`. Een klus: `pending`, `accepted`, `declined`, `awaiting_times`, `signed_off` of `removed` (de shift is vervallen; de klus toont hem als Vervallen). Crew: `requested`, `crew`, `crew_change` of `signed_off`.
- **Het woord van een plek wordt uitgerekend, nooit twee keer bewaard.** `assignment_state` geeft het woord van `status.slot` (Uitgenodigd, Geaccepteerd, Wacht op akkoord over tijden, Medewerker, Aangevraagd, Crew van een leverancier, Wijziging bij de leverancier, Afgemeld), of niets als de rij geen plek vasthoudt. Een concept houdt geen plek vast, een geannuleerde of afgewezen klus ook niet. Zo komt een plek vanzelf vrij zonder een tweede schrijfactie.
- **Afgemeld telt als open** (J2 3). De plek staat er met de naam, en de planner kiest een vervanger.
- **Een persoon staat een keer op een shift.** Een medewerker, een klus en een crewplek hebben elk een unieke index per shift.
- **Een uitvraag vraagt per shift.** `inquiry_items` krijgt `shift_id` en `slot_count`: voor hoeveel open plekken van die shift en rol de uitvraag is. Twee regels voor dezelfde rol en dag met een andere shift kunnen.

| Functie | Wat |
|---|---|
| `plan_member` | een eigen persoon op plekken: geen uitnodiging, geen dossier (PL-5). Iedereen die actief lid is van het bedrijf, behalve crew. Een botsing mag, de planner beslist |
| `set_booking_shifts` | de shifts van een klus. Een concept krijgt precies deze; een geaccepteerde klus krijgt ze erbij, en de zzp'er beantwoordt ze per shift. Alleen een rol van de klus |
| `answer_booking_shifts` | de zzp'er zegt per shift ja of nee. Het accepteren van de klus zelf blijft `respond_to_booking` |
| `clear_assignment` | een plek leegmaken, met een melding. De laatste shift van een klus is de klus annuleren. Een plek van crew trekt het bedrijf in bij de leverancier (15.10) |
| `set_assignment_role` | welke rol het is op deze shift, als iemand meer rollen heeft. De prijs blijft die van de klus |

**Een botsing** (`assignment_clash`): dezelfde persoon staat op dezelfde tijd ergens anders, heeft die dag geblokkeerd (F5), of zijn eigen agenda zegt bezet (H6). Binnen het eigen bedrijf noemt hij het project, van buiten alleen bezet, nooit waarom. Crew krijgt geen botsing (PL-2).

### 15.3 Voorstellen op dagen en tijden

Een voorstel (PL-4) is van de zzp'er (andere tijden, kan niet, of een shift erbij) of van het bedrijf (nieuwe tijden van een gewijzigde shift). Het wordt als geheel beantwoord. Per klus en per kant is er hooguit een open voorstel.

```sql
create table shift_proposals (
  id          uuid primary key default gen_random_uuid(),
  booking_id  uuid not null references bookings(id) on delete cascade,
  side        text not null check (side in ('hiring_org', 'worker')),
  proposed_by uuid references profiles(id) on delete set null,
  state       text not null default 'open' check (state in ('open', 'accepted', 'declined', 'withdrawn', 'countered')),
  answered_by uuid references profiles(id) on delete set null,
  answered_at timestamptz
);

create table shift_proposal_lines (
  id            uuid primary key default gen_random_uuid(),
  proposal_id   uuid not null references shift_proposals(id) on delete cascade,
  shift_id      uuid references shifts(id) on delete cascade,  -- leeg bij een dag erbij (P.21)
  assignment_id uuid references shift_assignments(id) on delete cascade,
  kind          text not null check (kind in ('times', 'cannot', 'extra', 'day')),
  day           date,                                          -- alleen bij een dag erbij
  starts_at     timestamptz,
  ends_at       timestamptz
);
```

| Functie | Wat |
|---|---|
| `propose_shift_times` | een voorstel van de zzp'er op zijn eigen shifts, of van het bedrijf op de tijden van zijn shifts |
| `respond_to_shift_proposal` | de andere kant antwoordt. Akkoord: de shifts van zijn klus worden wat er voorgesteld is. Afwijzen van een voorstel van de zzp'er laat alles zoals het was. Zegt de zzp'er nee op nieuwe tijden van het bedrijf, dan komen die plekken open (J1 5) |
| Een dag erbij (P.21) | een regel `day` van de zzp'er: een dag binnen zijn klus met begin en eind, zonder shift. Pas bij Akkoord van het bedrijf wordt het een shift, met de naam van zijn rol, een plek voor zijn rol en hem erop (`respond_to_shift_proposal`, 0096). Een tegenvoorstel laat hem weg |
| `counter_shift_proposal` | het bedrijf beantwoordt een open voorstel van de zzp'er met andere tijden per shift (Ander voorstel, P.20). In een stap: het voorstel van het bedrijf wordt gemaakt zoals bij `propose_shift_times`, met dezelfde melding en mail, en dat van de zzp'er krijgt de stand `countered`. Alleen tijden, alleen wie de klus mag beheren (0095) |

### 15.4 Afmelden, bevestigen en eigen personeel

| Functie | Wat |
|---|---|
| `sign_off` | zich afmelden voor eigen shifts die nog niet begonnen zijn, zonder reden (ARCHITECTUUR 3.90). De plek komt open en de planners horen het. Bij crew hoort de leverancier het, en het bedrijf zonder naam |
| `confirm_planning` | de planning bevestigen (J2 4). Wie op een shift staat, hoort dat zijn shifts vaststaan. Opnieuw kan na een wijziging |

Wordt iemands toegang ingetrokken (H3), dan komen zijn komende shifts open en horen de planners het (`staff_slots_opened`). Dat doet een trigger op `org_members`.

```sql
create table member_work_roles (
  org_id        uuid not null references organizations(id) on delete cascade,
  org_member_id uuid not null references org_members(id) on delete cascade,
  work_role_id  uuid not null references work_roles(id) on delete cascade,
  primary key (org_member_id, work_role_id)
);

create table member_rates (
  id            uuid primary key default gen_random_uuid(),
  org_id        uuid not null references organizations(id) on delete cascade,
  org_member_id uuid not null references org_members(id) on delete cascade,
  rate_cents    integer not null check (rate_cents between 0 and 1000000),
  valid_from    date not null,
  unique (org_member_id, valid_from)
);
```

- **Rollen en uurtarief hebben geen stand.** Eigenaar en planner schrijven de rollen rechtstreeks, onder de beveiliging per rij. Het uurtarief schrijft en leest alleen de eigenaar (E00 1). Daarom is het een eigen tabel en geen kolom op `org_members`, die iedereen leest die de leden ziet.
- **De medewerker leest zijn eigen rollen**, niet zijn tarief.

**Eigen personeel en het paspoort (migratie 0075, P.8).** `org_members` krijgt `shares_passport` (standaard uit) en `shares_passport_changed_at`. Die kolommen schrijft de browser niet: alleen de medewerker zelf, via `set_employer_passport_sharing`. Een trigger zet het delen uit zodra hij geen actieve medewerker of crew meer is. `passport_shared_with_me` geeft het paspoort ook aan de eigenaar en de planners van een bedrijf waar hij medewerker of crew is en deelt.

| Functie | Wie | Wat |
|---|---|---|
| `staff_overview(p_org)` | eigenaar en planner | de actieve medewerkers met rollen, een teken voor de certificaten (alleen als hij deelt), het aantal komende shifts en de eerstvolgende, en het uurtarief van nu (alleen voor de eigenaar, anders `null`). De open uitnodigingen als medewerker met de meegegeven rollen. Wie er eerder was |
| `staff_member(p_member)` | eigenaar en planner | een medewerker: rollen met hun certificaten, zijn certificaten of `null` als hij niet deelt, zijn shifts in de komende 28 dagen, en de uurtarieven voor de eigenaar |
| `my_employers()` | iedereen | de bedrijven waar hij actief medewerker of crew is, en of hij met elk deelt |
| `set_employer_passport_sharing(p_org, p_share)` | de medewerker | zijn eigen keuze; `not_found` als hij daar geen medewerker of crew is |

De rollen die een eigenaar bij het uitnodigen meegeeft (`invite-member`, `workRoles`), staan in de uitnodiging en gelden na het accepteren. Alleen bij de rol medewerker.

**Inhuur (migratie 0076, P.9).** Wat de tab Inhuur (J2) en zijn mails nodig hebben. Geen nieuwe tabel.

| Functie | Wie | Wat |
|---|---|---|
| `team_candidates(p_project, p_shifts, p_roles)` | wie het project plant, ook de projectleider | het paneel Wie: de medewerkers met hun rollen, of ze een gekozen rol hebben, de certificaten (`ok`, `missing`, of `not_shared` als het bedrijf het paspoort niet mag lezen) en of ze op alle gekozen shifts kunnen (`can`, `busy`, `unknown`); het netwerk met de certificaten, of ze kunnen en een klus op dit project. Op naam, nooit een uurtarief. Een projectleider ziet uit het netwerk alleen wie al voor zijn projecten werkte |
| `booking_shift_lines(p_booking)` | service role | de shifts van een klus, voor de regels onder de uitnodiging |
| `pending_planning_mails()` | service role | de meldingen `staff_slots_opened` van de laatste twee dagen die nog niet gemaild zijn, voor `send-reminders` |
| `planning_mail_rows(p_ids)` | service role | zoals 0073, en voor `shift_planned`, `shift_added`, `planning_confirmed` en `staff_slots_opened` een lijst shifts (`shifts`) en een naam (`person_name`) |

`network_availability(target, from, to, except_project)` (0077) laat de geaccepteerde klussen van een project weg; alleen voor de functies die hem lezen. `shift_availability` geeft het project van de shift mee, zodat een klus op dat project hem daar niet bezet maakt. De vorm met drie argumenten blijft zoals hij was.

`remind_booking` heeft de soort `times`: een geaccepteerde klus met een shift op nieuwe tijden die nog niet begon en waar hij niet op antwoordde. Hij geeft de shifts met de oude en de nieuwe tijden. De grens van een keer per dag blijft.

### 15.4a Lezen

| Functie | Wie | Wat |
|---|---|---|
| `project_planning(p_project)` | wie het project plant | de shifts met wat ze nodig hebben, wie op elke plek staat met het woord van de plek, of een vereist certificaat ontbreekt (alleen als het paspoort te lezen is; anders Niet gedeeld), een botsing, en hoeveel plekken een uitvraag vraagt. Nooit een prijs of een dossier |
| `my_shifts(p_from, p_to)` | iedereen | de eigen shifts, voor de agenda en F4: met de tijden, de stand, of hij bevestigd is, en bij nieuwe tijden die op akkoord wachten de nieuwe tijden ernaast |
| `shift_availability(p_shift, p_profiles)` | wie de shift plant | per persoon kan, bezet of onbekend. Met de rechten van `network_availability`: iemand uit het netwerk of van het eigen bedrijf. Alleen het antwoord, nooit de tijden uit een agenda |

### 15.4b De toeslag voor de avond

`terms_sets` krijgt `surcharge_evening_pct`, `surcharge_evening_cents` en `surcharge_evening_unit`, zoals de toeslagen voor nacht, weekend en feestdag: een percentage of een vast bedrag per uur of per dag, of niets (ARCHITECTUUR 3.89). `insert_terms_set` en `save_own_terms` nemen ze mee.

### 15.4c Beveiliging en wie wat aanroept

- **De browser schrijft geen van deze tabellen**, behalve `member_work_roles` en `member_rates`. Elke andere schrijfactie is een functie met een `p_actor`, voor de edge functions van P.6. Die functies schrijven de meldingen en geven hun ids terug; de edge function mailt ze volgens de voorkeuren (`mail_wanted`).
- **Lezen:** wie het project plant (`can_manage_project`), leest de shifts, wat ze nodig hebben en wie erop staat. Wie op een shift staat, leest die shift en zijn eigen plek. Een voorstel lezen de twee kanten van de klus.
- **Policies lezen elkaar niet in een kring.** `can_plan_shift` en `stands_on_shift` zijn functies met `security definer`, zodat de policies van `shifts` en `shift_assignments` niet op elkaar wachten.
- **Planning kan** op een project dat niet gearchiveerd is, van een bedrijf dat mag inhuren (`planning_open`). Na opzeggen kan niets meer, ook geen eigen mensen (J2 5).

### 15.5 De chat van een project en Berichten

Een chat per project voor iedereen die erop staat (J4), en gesprekken met iemand uit het netwerk, tussen collega's en tussen twee bedrijven (J8). Dezelfde drie tabellen dienen voor alle soorten. De berichten bij een klus blijven `booking_messages` (9.2), met `booking_messages_for` en `post-booking-message` zoals ze zijn (ARCHITECTUUR 3.69). Migratie `0069_planning_talk`; de soort tussen twee bedrijven, de mails en de lijst voor Nieuw bericht in `0086_chat_messages` (stap P.14, ARCHITECTUUR 3.110).

```sql
create table conversations (
  id                uuid primary key default gen_random_uuid(),
  kind              text not null check (kind in ('project', 'connection', 'colleague', 'supplier')),
  org_id            uuid not null references organizations(id) on delete cascade,
  project_id        uuid references projects(id) on delete cascade,        -- soort project
  worker_org_id     uuid references organizations(id) on delete cascade,   -- soort connection
  worker_profile_id uuid references profiles(id) on delete cascade,
  profile_a         uuid references profiles(id) on delete cascade,        -- soort colleague, laagste id eerst
  profile_b         uuid references profiles(id) on delete cascade,
  supplier_org_id   uuid references organizations(id) on delete cascade,   -- soort supplier (0086), alleen bij die soort, nooit gelijk aan org_id
  created_by        uuid references profiles(id) on delete set null,
  created_at        timestamptz not null default now(),
  last_message_at   timestamptz
);

create table conversation_messages (
  id                uuid primary key default gen_random_uuid(),
  conversation_id   uuid not null references conversations(id) on delete cascade,
  sender_profile_id uuid not null references profiles(id),
  body              text not null check (length(body) between 1 and 4000),
  created_at        timestamptz not null default clock_timestamp()
);

create table conversation_reads (
  id              uuid primary key default gen_random_uuid(),
  profile_id      uuid not null references profiles(id) on delete cascade,
  conversation_id uuid references conversations(id) on delete cascade,
  booking_id      uuid references bookings(id) on delete cascade,      -- de berichten bij een klus
  read_until      timestamptz,
  muted           boolean not null default false,
  check (num_nonnulls(conversation_id, booking_id) = 1)
);
```

- **Vier soorten.** `project`: de chat van een project. Elk project heeft er een vanaf het begin; een trigger op `projects` maakt hem, en de migratie maakte hem voor de projecten die er al waren. `connection`: het bedrijf en iemand uit zijn netwerk, een gesprek per bedrijf, onderneming en persoon, ook als de relatie later opnieuw begint. `colleague`: twee leden van hetzelfde bedrijf, een gesprek per paar. `supplier` (0086): een bedrijf en zijn crew-leverancier (J10, J12), een gesprek per paar (unieke index op `org_id`, `supplier_org_id`). `org_id` is het bedrijf dat inhuurt, `supplier_org_id` de leverancier; `start_conversation` vindt het gesprek ook in de andere richting.
- **Waar een gesprek aan hangt.** Een gesprek met iemand uit het netwerk hangt aan het bedrijf, de onderneming en de persoon, niet aan een rij in `connections`. Daarom blijft het hetzelfde gesprek als de relatie opnieuw begint.
- **Wie meeleest, staat niet in een eigen lijst.** `conversation_readers` rekent het elke keer uit. Wie eraf gaat, leest dus meteen niets meer, en de chat staat niet meer in zijn Berichten. Wat hij schreef, blijft staan met zijn naam.
- **De chat van een project** lezen de eigenaar en de planners, de leiders van het project (`planning_recipients`), de medewerkers met een plek op een shift (zolang ze actief lid zijn), de zzp'ers met een geaccepteerde shift (de stand Geaccepteerd of Wacht op akkoord over tijden; uitgenodigd is nog niet, afgemeld, afgewezen of geannuleerd is niet meer), en de leveranciers via `crew_project_readers`. Die geeft nu niemand; de migratie van crew vult hem met de eigenaar en de planners van een leverancier die namen gaf. Crewleden en de mensen die een zzp'er zelf meeneemt, lezen nooit mee (J4 7).
- **Een gesprek met iemand uit het netwerk** is van het bedrijf: aan die kant lezen en schrijven de eigenaar en de planners, aan de andere kant de persoon. Een projectleider en een medewerker lezen het niet. Na het beeindigen van de relatie blijft het leesbaar, schrijven kan niet meer.
- **Een gesprek tussen twee bedrijven** lezen en schrijven de eigenaar en de planners aan beide kanten, zolang ze actief lid zijn, ook na het einde van de relatie. Een projectleider, een medewerker en een crewlid lezen het niet. Beginnen en schrijven vraagt een actieve relatie in `supplier_connections`, in een van beide richtingen.
- **Een gesprek tussen collega's** is van die twee, zolang ze allebei actief lid zijn. De eigenaar leest het niet. Heeft een van hen geen toegang meer, dan leest hij niets meer en kan de ander alleen nog lezen.
- **Dicht** (`conversation_closed`): een gearchiveerd project (`archived`), een beeindigde relatie (`connection_ended`), een collega zonder toegang (`colleague_gone`), twee bedrijven zonder actieve relatie in `supplier_connections` in geen van beide richtingen (`supplier_ended`, 0086). Lezen kan, schrijven niet. Na opzeggen verandert er niets: een bericht maakt niets nieuws (E00 2), dus de chat en de gesprekken blijven open.
- **Een bericht is niet te wijzigen en niet te verwijderen.** Alleen tekst, tot 4000 tekens. Niets uit een gesprek komt in een dossier, een momentopname, een export of de audit.
- **Gelezen en stil.** `conversation_reads` houdt per persoon bij tot welk moment hij las en of hij stil zette, voor een gesprek of voor de berichten bij een klus. Stil zetten geeft geen meldingen meer van dat gesprek en het telt niet mee bij Berichten. Bij een klus blijven de meldingen van `post-booking-message`: daar telt stil alleen voor het getal.

| Functie | Wat |
|---|---|
| `start_conversation(p_actor, p_org, p_kind, p_with)` | een gesprek beginnen, of het gesprek openen dat er al is. Met iemand uit het netwerk: de eigenaar of een planner, met een actieve relatie in `connections`; of de persoon zelf vanuit zijn onderneming met het bedrijf dat hem inhuurt. Met een collega: beiden actief lid. Met een ander bedrijf (`supplier`, 0086): `p_with` is die onderneming, de eigenaar of een planner van `p_org`, met een actieve relatie in `supplier_connections` in een van beide richtingen. Een chat van een project of een klus begin je hier niet. Antwoord `{code: 'ok', conversationId, created}`, of `not_allowed` (geen actief lid, of geen eigenaar of planner, zoals een projectleider), `no_relation`, `invalid` (iets leeg, een onbekende soort of `project`, of met zichzelf) |
| `post_conversation_message(p_actor, p_conversation, p_body)` | een bericht. Een melding zonder tekst gaat naar wie hem moet krijgen en niet stil zette (zie Meldingen). Antwoord `{code: 'ok', conversationId, messageId, notificationIds, mailIds}`, of `not_found` (niet een van de lezers), `closed` (met de reden), `invalid` (leeg of langer dan 4000 tekens) |
| `mark_conversation_read(p_conversation, p_booking)` | gelezen tot het nieuwste bericht, voor een gesprek of voor de berichten bij een klus. Codes: `ok`, `not_found`, `invalid` |
| `set_conversation_muted(p_conversation, p_booking, p_muted)` | stil zetten of weer aanzetten, voor jezelf. Codes: `ok`, `not_found`, `invalid` |

**Meldingen.** Bij de chat van een project `chat_new` aan alle lezers behalve de schrijver, hooguit een per uur per chat per persoon (J4 8, op `created_at`). Bij de andere soorten `message_new`, bij elk bericht, alleen aan de andere kant (J8): bij een gesprek met iemand uit het netwerk en tussen twee bedrijven niet aan de collega's van de schrijver, bij collega's aan de ander (0086). Beide met `subject_table` `conversations` en het gesprek als onderwerp; bij de chat is `detail_id` het project, want de melding opent `/berichten/project/:id`. De melding komt in de onderneming waarvoor iemand meeleest: het bedrijf van het project voor zijn leden, de eigen onderneming van de zzp'er. De functie geeft `notificationIds` en `mailIds`: de meldingen die ook per mail mogen, hooguit een per uur per gesprek per persoon (J8 8). Sinds 0086 telt het uur vanaf de laatste mail die verstuurd is (`notifications.emailed_at` in het laatste uur, dezelfde soort en hetzelfde gesprek), niet vanaf de laatste melding. Daarom roept `post-conversation-message` na elke verstuurde mail `reminder_emailed` aan; anders gaat er bij elk bericht een mail. `notification_item` geeft als doel `{side: 'messages', conversationId, kind}`, met `kind` ook `supplier`, en `vars.name` de andere kant; bij `chat_new` sinds 0086 ook `projectId`, want G3 opent de chat op zijn project. De mail zegt dat er berichten zijn, nooit wat er staat.

### 15.5a Lezen

| Functie | Wie | Wat |
|---|---|---|
| `my_conversations(p_org)` | wie lid is van `p_org` | alle gesprekken van de lezer als die onderneming, het nieuwste bovenaan: de chats van zijn projecten, de berichten bij zijn klussen (zodra er een is), en zijn gesprekken met mensen, collega's en andere bedrijven. Een gesprek tussen twee bedrijven staat aan beide kanten, bij de onderneming waarvoor hij eigenaar of planner is (van allebei: bij `org_id`). Per gesprek de naam (voor het bedrijf de persoon, voor de persoon het bedrijf, bij collega's de collega, bij twee bedrijven het andere bedrijf, bij een chat het project), `otherOrgId` (bij de persoon het bedrijf, bij twee bedrijven het andere), de eerste regel van het laatste bericht, of het van hem is, wanneer, hoeveel ongelezen, of hij het stil zette en of het dicht is. Een chat van een gearchiveerd project zonder berichten staat er niet in. Nooit een prijs of een dossier |
| `my_conversations_unread()` | iedereen | per onderneming waarvan hij lid is, hoeveel gesprekken iets ongelezen hebben dat hij niet stil zette, ook die tussen twee bedrijven. Het getal bij Berichten, en `messages.otherOrg` |
| `conversation_messages_for(p_conversation)` | wie meeleest | het gesprek met de berichten, het oudste eerst, met de naam uit de kaart. In de chat staat bij een bericht van een eigenaar, planner of projectleider de rol (`senderRole`), maar sinds 0086 alleen als de lezer zelf eigenaar, planner of projectleider is (`can_manage_bookings_as`); een zzp'er en een medewerker zien geen rollen (J4). Bij een gesprek met iemand uit het netwerk ziet de persoon bij een bericht van het bedrijf de naam van het bedrijf; tussen twee bedrijven staat bij een bericht van het andere bedrijf diens naam (`senderOrgName`). `side` is `org` of `person` bij een gesprek met iemand uit het netwerk, `hiring` of `supplier` tussen twee bedrijven. Het aantal dat meeleest staat er voor iedereen; de namen, gegroepeerd als het bedrijf, medewerkers, zzp'ers en leveranciers, alleen voor wie het project beheert, en bij een leverancier met de naam van zijn bedrijf (`orgName`). Verder tot waar hij las, of hij stil zette, en of het dicht is (`archived`, `connection_ended`, `colleague_gone` of `supplier_ended`) |
| `conversation_contacts(p_org)` | wie actief lid is van `p_org` (0086) | de lijst voor Nieuw bericht, altijd vier lijsten, op naam: `people` (eigenaar en planner: de actieve relaties waar `p_org` inhuurt), `companies` (eigenaar en planner: de actieve relaties in `supplier_connections`, met `relation` `supplier` als `p_org` bij hen inhuurt en `client` als `p_org` aan hen levert), `clients` (wie als zijn eigen onderneming werkt: de bedrijven die hem inhuren) en `colleagues` (elke rol: de andere actieve leden; `role` alleen voor de eigenaar en de planners). Elk item heeft `kind`, `withId`, `name` en `conversationId` (leeg als er nog geen gesprek is); `kind` en `withId` gaan zo naar `start_conversation`. Leeg voor wie geen actief lid is |

De berichten bij een klus leest de app nog steeds met `booking_messages_for`.

### 15.5b Beveiliging en wie wat aanroept

- **De browser schrijft geen van deze tabellen.** Een gesprek beginnen en een bericht sturen gaan via de edge functions `start-conversation` en `post-conversation-message` (gebouwd in P.14), die `start_conversation` en `post_conversation_message` met de service role aanroepen en de meldingen mailen.
- **Gelezen zetten en stil zetten** zijn gewone functies met `auth.uid()` voor de browser. Ze veranderen geen stand van iets, alleen de eigen plek van de lezer in een gesprek, en ze controleren dat hij meeleest.
- **Lezen:** `conversations` en `conversation_messages` lezen alleen wie meeleest, via `conversation_readable`, een functie met `security definer`, zodat de policies elkaar niet lezen. `conversation_reads` leest ieder alleen van zichzelf.
- **Realtime.** `conversation_messages` staat in de publicatie van Realtime, zodat een nieuw bericht er meteen staat. De beveiliging per rij geldt daar ook.

#### Gebouwd in P.14 (migratie 0086)

De keuzes staan in ARCHITECTUUR 3.110. Elk antwoord in jsonb heeft een `code`.

- **De soort tussen twee bedrijven.** De kolom `conversations.supplier_org_id`, de checks en de unieke index hierboven. `conversation_readers`, `conversation_closed`, de onderneming van de lezer, de naam van de andere kant, `notification_item`, `conversation_messages_for`, `my_conversations` en `start_conversation` kennen de soort `supplier`.
- **Melding alleen aan de andere kant** en **een mail per uur vanaf de laatste mail**, zie Meldingen hierboven.
- **De mails.** `conversation_mail_rows(p_ids)`, alleen service role, geeft per melding `notification_id`, `profile_id`, `to_email`, `template` (`chat.new` bij een project; `message.toOrg` aan de kant van het bedrijf bij een gesprek met iemand uit het netwerk en aan beide kanten tussen twee bedrijven; `message.new` aan de persoon en tussen collega's), `name` (de andere kant zoals Berichten hem noemt, bij een chat het project), `org_name` (de onderneming waarvoor hij meeleest), `project_name` (alleen bij een chat), `soort` (`project`, `persoon` of `bedrijf`), `link_id` (bij een chat het project, anders het gesprek, voor `/berichten/:soort/:id`) en `mail_group` (altijd `messages`). Alleen `chat_new` en `message_new` met onderwerp `conversations`. Geen rij voor wie verwijderd is, niet meer meeleest, het gesprek stil zette of de groep Berichten uitzette (`mail_wanted`). Nooit de tekst van een bericht.
- **De eigen kopie** (H7). `my_data_as(p_actor)` geeft ook `messages`: de berichten die hij zelf schreef, in de chat, in gesprekken en bij klussen, het oudste eerst, met `at`, `body`, `kind` (`project`, `connection`, `colleague`, `supplier` of `job`), `projectName` en `orgName` (de onderneming van het gesprek, tussen twee bedrijven het andere bedrijf, bij een klus het bedrijf dat inhuurde). Nooit de naam van een andere persoon (N224).
- **Wie wat aanroept.** `start_conversation`, `post_conversation_message`, `conversation_mail_rows` en `my_data_as` alleen de service role; `conversation_contacts` de browser (`auth.uid()`). De edge functions `start-conversation` (60 per uur) en `post-conversation-message` (120 per uur) gebruiken `rate_limit_hit`. Geen nieuwe tabel en geen nieuw schrijfrecht voor de browser.
- **De kant van wie schrijft** tussen twee bedrijven (`conversation_sender_org`): eerst het bedrijf waar hij eigenaar of planner is, het bedrijf voor de leverancier, net als `conversation_reader_org`; zo staat een bericht van iemand die in beide bedrijven zit aan de kant waar hij leest. Daarna het bedrijf waar hij actief lid is, dan de leverancier, ook na zijn vertrek.
- **Alleen intern**: `conversation_sender_org`, en de oude versies `start_conversation_without_supplier` en `my_data_as_without_messages`.
- **Tests.** N677 tot en met N695, en N357, N360, N374, N375 en N378 aangepast aan de nieuwe regels. 938 controles in de database, 175 fouten in de tegenproef.

### 15.6 Terugblik (J9, migratie 0070)

*Wat dit is: na een klus zeggen beide kanten hoe het werk ging. In de app heet het Terugblik, in de database `reviews` (ARCHITECTUUR 3.90). Een terugblik raakt nooit een dossier, en een dossier leest nooit een terugblik.*

```sql
alter table profiles add column show_reviews boolean not null default false;

create table reviews (
  id           uuid primary key default gen_random_uuid(),
  booking_id   uuid not null references bookings(id) on delete cascade,
  side         text not null check (side in ('hiring_org', 'worker')),
  submitted_by uuid references profiles(id) on delete set null,
  note         text check (length(note) between 1 and 1000),
  submitted_at timestamptz not null default now(),
  unique (booking_id, side),
  unique (id, side)
);

create table review_answers (
  review_id uuid not null,
  side      text not null,
  part      text not null,
  choice    text not null check (choice in ('good', 'could_be_better', 'not_good', 'unknown')),
  primary key (review_id, part),
  foreign key (review_id, side) references reviews(id, side) on delete cascade,
  check ((side = 'hiring_org' and part in ('result', 'times', 'contact', 'preparation'))
      or (side = 'worker' and part in ('assignment', 'agreements', 'contact', 'site')))
);
```

`side` is wie hem gaf: `hiring_org` is het bedrijf over de zzp'er, `worker` de zzp'er over het bedrijf. Per klus is er een terugblik per kant, en hij is na het versturen niet meer te wijzigen. De onderdelen en de keuzes zijn die van J9 3; de kant staat ook in `review_answers`, zodat de check ziet welke onderdelen erbij horen. Geen cijfer, geen gemiddelde: de keuzes zijn woorden.

**Wanneer.** Een terugblik hoort alleen bij een geaccepteerde klus. De laatste dag is de laatste shift die hij deed (geaccepteerd, ook als er nieuwe tijden op zijn akkoord wachten). Een klus met shifts waarvan hij er geen deed, bijvoorbeeld na een afmelding voor alles, heeft geen terugblik. Een klus zonder shifts telt tot zijn laatste dag. Invullen kan vanaf de dag erna tot veertien dagen na de laatste dag; vanaf die dag is wat er is te lezen. De termijn staat in `review_term_days()`: veertien, tenzij er later een rij `review_term_days` in `app_settings` komt.

**Wie leest wat.** Zijn eigen kant leest hij altijd: de zzp'er zijn eigen terugblik, eigenaar, planner en de projectleiders van het project die van het bedrijf. De andere kant leest hij zodra beide kanten verstuurden, of vanaf het einde van de termijn. Dat rekent de beveiliging per rij uit, dus er is geen stand die vanzelf om moet gaan. Een medewerker leest niets. Een ander bedrijf leest de tabellen niet: alleen `reviews_for_profile`.

**Op het paspoort.** `profiles.show_reviews` is een instelling zonder status. De zzp'er schrijft hem rechtstreeks in zijn eigen rij, zoals `hold_days` (de kolom staat in de lijst die `authenticated` mag wijzigen).

| Functie | Wie | Wat |
|---|---|---|
| `submit_review(p_actor, p_booking, p_answers, p_note)` | de server (`submit-review`) | verstuurt de terugblik van de kant van de actor. `p_answers` is een object met de vier onderdelen van zijn kant en een keuze per onderdeel. Kijkt na dat de klus is afgelopen, dat de termijn loopt en dat zijn kant nog niets gaf. Gaf de ander al, dan krijgt die de melding dat hij te lezen is. Codes: `ok` (met `readable`), `not_allowed`, `no_review`, `not_yet`, `closed`, `already`, `invalid` |
| `queue_review_asks()` | de dagelijkse taak | de vraag Hoe ging het?: per klus waarvan de laatste dag voorbij is en de termijn loopt, een melding per kant die nog niets gaf en nog niet gevraagd werd |
| `reviews_for_profile(p_profile)` | eigenaar en planner van een bedrijf waarmee hij zijn paspoort deelt | wat hij kreeg, met per terugblik de onderdelen en de toelichting. Geen naam van een bedrijf, geen project en geen datum. Leeg (`null`) als hij het niet op zijn paspoort zet of zijn paspoort niet met dat bedrijf deelt. Een bedrijf dat zijn paspoort alleen tijdens een klus ziet, krijgt niets |
| `review_last_day`, `review_until`, `review_readable` | hulpfuncties | de laatste dag die telt, het einde van de termijn, en of de andere kant te lezen is |

De melding gaat aan de kant van het bedrijf naar wie de klus verstuurde (uit `audit_log`), als hij de klus nog mag beheren, en anders naar de eigenaar. Aan de kant van de zzp'er naar hemzelf. In een melding staat nooit wat iemand koos of schreef.

**Wat de app leest (P.16, migratie 0089).** Alleen lezen, zodat de app de termijn nooit zelf uitrekent. Wat de andere kant gaf, komt alleen mee als het te lezen is; daarvoor niet eens of hij gaf.

| Functie | Wie | Wat |
|---|---|---|
| `my_reviews(p_org)` | wie in die onderneming een kant heeft: de zzp'er, of eigenaar, planner en de projectleider van het project | per afgelopen klus met een terugblik het project, de ander, de dagen, tot wanneer, of hij gaf, of het te lezen is en of hij iets kreeg. Voor de drie tabs van J9 |
| `review_for_booking(p_booking)` | dezelfde | een klus met de rollen, de stand (`none`, `not_yet`, `open`, `closed`), zijn kant en de andere kant zodra die te lezen is |
| `person_reviews(p_connection)` | eigenaar en planner van het bedrijf van de relatie | voor E12: per afgelopen klus wat het bedrijf gaf en wat hij gaf zodra het te lezen is |
| `client_reviews(p_org)` | de zzp'er | voor F9: per afgelopen klus met die opdrachtgever wat hij gaf en wat het bedrijf gaf zodra het te lezen is |
| `review_side_out` | intern | de onderdelen en de toelichting van een kant, alleen als de lezer die kant mag lezen |

Nergens een dossier, een uitkomst, een prijs, een cijfer of een gemiddelde. Controles N702 tot en met N707.

**De mails (migratie 0090).** `review_mail_rows(p_ids)`, alleen voor de server: per melding het adres, de ander, het project, de dag tot wanneer (`review_until`) en de meldingen waar een mail voor staat (`bundle_ids`). Nooit wat iemand koos of schreef. Hoe ging het? gaat met `send-reminders`, per persoon in een mail per dag; Te lezen gaat met `submit-review`, hooguit een per uur per persoon, en een latere neemt mee wat wachtte (`readableMany`). Controles N708 tot en met N712.

### 15.7 Favorieten en notities (E10 10, E12 10)

```sql
create table connection_notes (
  connection_id uuid primary key references connections(id) on delete cascade,
  org_id        uuid not null references organizations(id) on delete cascade,
  is_favourite  boolean not null default false,
  note          text check (length(note) <= 2000),
  updated_by    uuid references profiles(id) on delete set null,
  updated_at    timestamptz not null default now()
);
```

Per relatie de favoriet en de notitie van het bedrijf. Niet als kolommen op `connections`: de zzp'er leest zijn eigen rij daar, en de beveiliging werkt per rij. Eigenaar en planner van het bedrijf van de relatie lezen en schrijven de rij rechtstreeks, onder de beveiliging per rij; een projectleider, een medewerker en de persoon zelf zien hem niet. Wie hem het laatst wijzigde en wanneer, zet een trigger, nooit de browser. Een relatie met een crew-leverancier krijgt zijn opmerking bij de afspraak (J10).

### 15.8 Eigen agenda's (H6 10, F5 10)

```sql
create table calendar_sources (
  id              uuid primary key default gen_random_uuid(),
  profile_id      uuid not null references profiles(id) on delete cascade,
  name            text not null check (length(trim(name)) between 1 and 80),
  provider        text not null default 'other' check (provider in ('icloud', 'google', 'outlook', 'other')),
  counts          boolean not null default true,
  last_fetched_at timestamptz,
  error_code      text check (error_code in ('invalid', 'not_found', 'address', 'too_large', 'timeout')),
  error_since     timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  check ((error_code is null) = (error_since is null))
);

create table calendar_source_addresses (
  source_id         uuid primary key references calendar_sources(id) on delete cascade,
  address_encrypted text not null check (length(address_encrypted) between 1 and 8192),
  updated_at        timestamptz not null default now()
);

create table calendar_busy_times (
  id        bigint generated always as identity primary key,
  source_id uuid not null references calendar_sources(id) on delete cascade,
  starts_at timestamptz not null,
  ends_at   timestamptz not null,
  all_day   boolean not null default false
);
```

**Het adres** staat apart, in een tabel met beveiliging per rij zonder een enkele policy en zonder rechten voor de browser. Niemand leest het uit de browser, ook niet voor zijn eigen agenda. Het komt versleuteld binnen: `save-calendar-source` versleutelt het met een eigen sleutel van de edge functions voor het naar de database gaat, en `fetch-calendars` ontsleutelt het. De database kent het adres zelf dus niet. Er is geen Vault op de laptop, en zo werkt het op de laptop en in Supabase hetzelfde.

**De bezette tijden** zijn per agenda begin, eind en of het een hele dag is. Niets anders: geen titel, plaats, deelnemers, omschrijving of kenmerk. Een hele dag loopt van middernacht tot middernacht in Amsterdam. Bij elk ophalen vervangt Kordis alle tijden van die agenda, en wat voorbij is gaat niet mee. Lukt het ophalen niet, dan blijven de laatste tijden tellen en staat in `error_code` en `error_since` wat er misging en sinds wanneer. Nooit het adres.

**Wie leest wat.** De persoon leest zijn eigen agenda's en zijn eigen tijden. Verder niemand. De rest van Kordis weet alleen of iemand bezet is, via `calendar_busy` en de functies van beschikbaarheid.

| Functie | Wie | Wat |
|---|---|---|
| `my_calendar_sources()` | de persoon | zijn agenda's met naam, dienst, of hij meetelt, wanneer hij voor het laatst is opgehaald en de fout. Zonder adres |
| `set_calendar_source(p_source, p_name, p_counts)` | de persoon | de naam wijzigen, of aan- en uitzetten. Uit haalt de bezette tijden in dezelfde stap weg; aan geeft `fetch`, zodat hij meteen wordt opgehaald. Codes: `ok`, `not_found`, `invalid` |
| `remove_calendar_source(p_source)` | de persoon | de agenda, het adres en de tijden meteen weg. Codes: `ok`, `not_found` |
| `save_calendar_source(p_actor, p_source, p_name, p_provider, p_address_encrypted, p_busy)` | de server (`save-calendar-source`) | toevoegen (zonder `p_source`) of het adres vervangen, nadat de edge function de agenda een keer ophaalde: de agenda, het adres en de tijden in een stap, en hij telt meteen mee. Hooguit twintig agenda's per persoon. Codes: `ok` (met `sourceId`), `not_found`, `invalid`, `too_many` |
| `replace_calendar_busy(p_source, p_busy)` | de server (`fetch-calendars`) | alle tijden van een agenda vervangen en de fout wissen. Een agenda die intussen uit staat, krijgt niets. Codes: `ok`, `not_found`, `off`, `invalid` |
| `record_calendar_error(p_source, p_error)` | de server | de fout bij het ophalen; `error_since` blijft de eerste keer. Codes: `ok`, `not_found`, `invalid` |
| `calendar_sources_to_fetch(p_source)` | de server | de agenda's die meetellen, met het versleutelde adres, van accounts die niet verwijderd zijn. Met `p_source` alleen die |
| `calendar_busy(p_profile, p_starts, p_ends)` | hulpfunctie | ja of nee: staat er in een agenda die meetelt iets op die tijd. Vervangt de stub van 0068, dus `assignment_clash` en `shift_availability` tellen de eigen agenda nu mee |

`p_busy` is een lijst van `{startsAt, endsAt, allDay}`, hooguit vijfduizend. Klopt er een niet, dan wordt er niets bewaard.

**Per dag.** `network_availability` (9.1) telt erbij: een afspraak van een hele dag in een agenda die meetelt, maakt die dag bezet, bij meer dagen elke dag. Een afspraak met tijden telt per dag niet mee: een uur maakt nog geen dag waarop hij niet kan. Per tijd telt hij wel, in `shift_availability` en de botsing in Inhuur. `connection_availability` en `my_availability` lezen `network_availability` en tellen het dus ook.

**Wat F5 leest en de ronde (P.17, migratie 0093).** `my_calendar_busy(from_day, to_day)` geeft hemzelf de bezette tijden van zijn agenda's die meetellen, met begin, eind, hele dag en de naam van de agenda; hooguit een jaar per keer, nooit aan een ander. Een planner krijgt alleen kan of bezet (`shift_availability`). Elk half uur roept pg_cron `fetch-calendars` aan, met het `cron_secret` uit de Vault, zoals `send-reminders`. Het adres versleutelt de edge function met `CALENDAR_SECRET` (in Supabase gezet op 26-12) voor het in `calendar_source_addresses` komt. Controles N713 tot en met N716.

### 15.9 De uitvraag per shift (D4 10)

Een regel van een uitvraag heeft een shift (`inquiry_items.shift_id`, 0068) of een periode. Twee triggers op `inquiry_responses`:

- **Deels alleen bij een periode.** Bij een regel met een shift, of met dezelfde begin- en einddag, is het antwoord `yes` of `no`.
- **Een project, een afspraak.** In een uitvraag uit Inhuur, een met een regel per shift, hebben de regels van een project waarop hij ja of deels zegt dezelfde vaste afspraak en hetzelfde voorstel voor andere afspraken (dezelfde waarden en dezelfde opmerking erbij). Een nee telt niet mee. Elke regel mag zijn eigen set hebben, zolang de waarden gelijk zijn. De controle draait aan het einde van de transactie, als alle regels geschreven zijn. Een uitvraag van perioden zonder shifts houdt zijn afspraken per regel, zoals voor Planning.

`respond_to_inquiry_as` bleef zoals hij was tot P.11; komt er toch een antwoord dat niet past, dan weigert de database het.

**Migratie 0080 (P.11, ARCHITECTUUR 3.104).** `inquiries.per_shift` zegt welke soort uitvraag het is. Een shiftregel heeft `places` gelijk aan `slot_count`; een dagregel heeft dezelfde begin- en einddag, geen shift, `slot_count` leeg en zijn aantal in `places`. Een uitvraag is per shift of per periode, nooit gemengd. Nieuw:

- `manages_inquiry_of_as(p_actor, p_inquiry)`: eigenaar of planner, of een projectleider als elke regel op een project van hem staat (een concept zonder regels alleen als hij het maakte). `manages_inquiry`, de policies op `inquiries`, de meldingen en `inquiry_managers_of` gebruiken hem.
- `inquiry_shift_context(p_project)`: wat het paneel Uitvraag nodig heeft, met de dagen, de shifts en per rol nodig, bezet, open en uitgevraagd, de andere projecten met shifts en de mensen.
- `save_shift_inquiry_draft(...)`: het concept per shift, met shiftregels en dagregels, hooguit vijfhonderd. Codes `ok`, `not_found`, `cannot_hire`, `invalid_input` met `title`, `message`, `deadline`, `items` of `who`.
- `assign_inquiry_shifts_as(p_actor, p_recipient, p_project, p_responses, p_action, p_token_hashes)`: toewijzen of Dit keer niet per persoon en project. Een klus met de gekozen shifts (`accepted`, `invited`, `draft` of `added`); zijn andere ja's op dat project krijgen Dit keer niet.
- `project_inquiries(p_project)`: de concepten en verstuurde uitvragen per shift van een project, voor Wat op je wacht.
- `project_inquiry_answers(p_inquiry, p_project)`: de regels en de antwoorden per persoon voor het paneel Bekijk antwoorden, met `alsoProject`.
- `inquiry_projects(p_inquiry)`: per project hoeveel plekken er zijn en hoeveel toegewezen, voor E13.
- Hulpfuncties: `inquiry_managers_of`, `inquiry_item_gone`, `shift_need_view`, `inquiry_shift_project`, `inquiry_item_span`, `inquiry_response_job`, `inquiry_line_agenda`, `inquiry_project_rows`, `inquiry_also_project`, `inquiry_team_project`.

Aangepast: `respond_to_inquiry_as` is een omhulsel (de oude heet `respond_to_inquiry_as_unchecked`) dat twee afspraken op een project weigert met `invalid_input` en `terms`, deels op een shift of een dag met `answers`, en bij een fout niets schrijft. `send_inquiry_as` geeft `perShift` en per ontvanger `projectNames` (de oude heet `send_inquiry_as_without_names`). `notification_item` stuurt een melding over een uitvraag per shift met een project naar Inhuur (de oude heet `notification_item_without_inquiry_team`). De weergave voor de ontvanger (`my_inquiry`, `get-inquiry-by-token`) laat `places`, `slot_count` en regels op een weggehaalde shift weg. `project_planning` telt uitgevraagd per plek: `slot_count` min wie op de regel is toegewezen. `save_inquiry_draft` en `inquiry_draft_context` gaan alleen over projecten zonder shifts en blijven van eigenaar en planner, net als `inquiry_overview`.

### 15.10 Crew van een leverancier (J10 tot en met J15, migratie 0071)

Een bedrijf werkt met een crew-leverancier via een eigen relatie, `supplier_connections`. Een relatie in `connections` heeft aan de werkende kant altijd een zzp'er; een leverancier is een onderneming met mensen. Per relatie is er een afspraak met per rol van het bedrijf een prijs. Vanuit Inhuur vraagt het bedrijf per shift en rol een aantal mensen aan. De leverancier zet er iemand van zijn crew op: iemand in dienst staat er meteen op, een zzp'er krijgt een eigen klus onder de aanvraag. Het bedrijf ziet per plek alleen de naam van de kaart en of een verplicht certificaat ontbreekt. Nooit of het een medewerker of een zzp'er is, nooit een prijs tussen leverancier en zzp'er, nooit een dossier of een paspoort (J12 7, ARCHITECTUUR 3.89).

Alles kan alleen met Planning open aan de kant van het bedrijf (`planning_open`, of voor de relatie `can_hire`) en met Crew leveren aan (H4) en een lopend abonnement aan de kant van de leverancier (`crew_supply_open`). Na het beeindigen van een relatie kan er niets nieuws meer; wat liep, blijft staan.

#### De relatie en de afspraak (J10)

```sql
create table supplier_connections (
  id              uuid primary key default gen_random_uuid(),
  hiring_org_id   uuid not null references organizations(id) on delete cascade,
  supplier_org_id uuid references organizations(id) on delete cascade,  -- leeg zolang een uitnodiging per mail loopt
  invite_email    text,
  invite_name     text,
  state           connection_state not null default 'invited',
  accepted_at timestamptz, accepted_by uuid,
  ended_at timestamptz, ended_by uuid, ended_by_side text,                -- hiring_org of supplier
  ...
);

create table crew_agreements (
  id                     uuid primary key default gen_random_uuid(),
  supplier_connection_id uuid not null references supplier_connections(id) on delete cascade,
  state                  text not null default 'proposed',  -- proposed, confirmed, declined, withdrawn
  valid_from             date not null,
  valid_until            date not null,
  supersedes_id          uuid references crew_agreements(id),
  note                   text,
  surcharge_evening_pct smallint, surcharge_evening_cents integer, surcharge_evening_unit text,
  surcharge_night_pct   smallint, surcharge_night_cents   integer, surcharge_night_unit   text,
  surcharge_weekend_pct smallint, surcharge_weekend_cents integer, surcharge_weekend_unit text,
  surcharge_holiday_pct smallint, surcharge_holiday_cents integer, surcharge_holiday_unit text,
  confirmed_at timestamptz, ended_from date, ...
);

create table crew_agreement_rates (
  agreement_id  uuid not null references crew_agreements(id) on delete cascade,
  work_role_id  uuid not null references work_roles(id) on delete cascade,  -- een rol van het bedrijf
  rate_cents    integer not null,
  rate_unit     text not null,         -- hour of day
  hours_per_day numeric(4,2),          -- alleen bij day
  primary key (agreement_id, work_role_id)
);

create table crew_agreement_proposals (
  id uuid primary key, agreement_id uuid not null, side text not null, proposed_by uuid,
  proposal jsonb not null, created_at timestamptz not null default now()
);
```

- **Een relatie** is er een per bedrijf en leverancier zolang hij niet beeindigd is. Een uitnodiging per mail heeft nog geen leverancier; wie accepteert, moet het adres hebben waar de mail heen ging.
- **De toeslagen** zijn dezelfde vier als in `terms_sets`: een percentage van 100 of meer, of een vast bedrag per uur of per dag. Nooit beide.
- **Een afspraak** begint met een voorstel van het bedrijf. Daarna doen beide kanten een tegenvoorstel tot een van de twee bevestigt. Wie het laatste voorstel deed, kan niet zelf bevestigen. Er is per relatie hooguit een open voorstel. Elk voorstel staat ongewijzigd in `crew_agreement_proposals`; een trigger weigert een wijziging.
- **Een bevestigde afspraak verandert niet.** Een wijziging is een nieuwe afspraak met `supersedes_id` en een dag waarop hij ingaat; bij bevestigen eindigt de oude de dag ervoor (`ended_from`). Twee afspraken gelden nooit op dezelfde dag (`overlap`).
- **Beeindigen vanaf een datum** zet `ended_from`. Aanvragen van daarvoor houden hun prijs.

| Functie | Wat |
|---|---|
| `create_supplier_invite` | Leverancier toevoegen. Een adres van een eigenaar of planner van een onderneming met Crew leveren aan: die krijgt `supplier_added` en accepteert. Een ander adres: een rij en een link (`supplier_invite`), alleen als de edge function `invite-crew-supplier` een token meegeeft; anders `no_supplier`. Ook `self`, `exists`, `invalid` |
| `accept_supplier_connection` | de leverancier accepteert, het bedrijf krijgt `supplier_accepted` |
| `end_supplier_connection` | beeindigen van beide kanten, ook een uitnodiging intrekken. Een open voorstel vervalt. Geen melding |
| `propose_crew_agreement` | een eerste voorstel (alleen het bedrijf) of een tegenvoorstel. De andere kant krijgt `supplier_proposed` of `supplier_countered`. Codes `not_active`, `closed`, `open_proposal`, `not_your_turn`, `overlap`, `invalid` |
| `respond_to_crew_agreement` | bevestigen (beide kanten krijgen `supplier_confirmed`) of afwijzen (geen melding, de relatie blijft) |
| `end_crew_agreement` | beeindigen vanaf een datum; de andere kant krijgt `supplier_ending` |

#### De crew (J13 tot en met J15)

```sql
create table crew_members (
  id            uuid primary key default gen_random_uuid(),
  org_id        uuid not null references organizations(id) on delete cascade,
  org_member_id uuid references org_members(id) on delete cascade,   -- iemand in dienst
  connection_id uuid references connections(id) on delete cascade,   -- een zzp'er uit het netwerk
  added_by uuid, added_at timestamptz, removed_at timestamptz, removed_by uuid,
  check (num_nonnulls(org_member_id, connection_id) = 1)
);

create table crew_member_roles (crew_member_id uuid, work_role_id uuid, primary key (crew_member_id, work_role_id));
create table crew_role_links (supplier_org_id uuid, client_work_role_id uuid, supplier_work_role_id uuid,
                              primary key (supplier_org_id, client_work_role_id));
```

- **Iemand in dienst** heeft zijn rollen in `member_work_roles` (15.4), dezelfde als in Eigen personeel. **Een zzp'er** heeft ze in `crew_member_roles`.
- **Wie de rol crew heeft**, staat vanzelf in de crew (een trigger op `org_members`). Zonder toegang gaat hij eruit en komen zijn plekken die nog komen open bij de leverancier. Een beeindigde relatie met een zzp'er haalt hem uit de crew; zijn klussen blijven.
- **Uitnodigen met de rol crew** mag ook een planner (`create_org_invite`); de andere rollen blijft de eigenaar. De rollen van de persoon gaan mee in het token en gelden na het accepteren (`accept_org_invite`).
- **Welke rol van de leverancier** bij een rol van een bedrijf hoort, blijft staan voor de volgende aanvraag (`crew_role_links`). Zonder keuze is het de rol met dezelfde naam.

| Functie | Wat |
|---|---|
| `add_crew_member` | Crewlid toevoegen uit Eigen personeel of het netwerk, met rollen. Geen melding |
| `set_crew_member_roles` | precies deze rollen, ook nieuwe met alleen een naam |
| `remove_crew_member` | uit de crew. Op een shift die nog komt blijft hij staan tot de leverancier hem vervangt; de functie noemt die plekken. De eigenaar kan bij iemand met de rol crew ook de toegang intrekken |
| `set_crew_role_link` | welke eigen rol bij een rol van een bedrijf hoort |

#### De aanvraag (J2, J11, J12)

```sql
create table crew_requests (
  id uuid primary key, supplier_connection_id uuid not null, hiring_org_id uuid not null,
  supplier_org_id uuid not null, project_id uuid not null,
  state crew_request_state not null default 'new',   -- new, viewed, assigned, declined, expired, cancelled
  message text, agreement_id uuid, surcharges jsonb,  -- de toeslagen zoals ze waren bij het versturen
  sent_by uuid, sent_at timestamptz, viewed_at timestamptz, names_given_at timestamptz,
  declined_at timestamptz, decline_message text, cancelled_at timestamptz, ...
);

create table crew_request_slots (
  id uuid primary key, crew_request_id uuid not null, shift_id uuid not null,
  project_role_id uuid not null,                     -- de rol van het bedrijf
  state text not null default 'open',                -- open, member, worker, unavailable, withdrawn
  crew_member_id uuid, org_member_id uuid,           -- iemand in dienst
  booking_id uuid, worker_state text,                -- een zzp'er: pending, awaiting_times, accepted
  rate_cents integer, rate_unit text, hours_per_day numeric(4,2),  -- de prijs bij het versturen
  message text, withdrawn_at timestamptz, last_booking_id uuid, ...
);

alter table bookings add column crew_request_id uuid references crew_requests(id);
```

- **Elke plek** heeft bij het bedrijf een rij in `shift_assignments` van soort crew (`crew_request_slot_id`, nu met een sleutel). Die staat op Aangevraagd, op Crew van een leverancier als er iemand op staat, en op Wijziging bij de leverancier na nieuwe tijden.
- **De prijs** van een plek is die van de afspraak die op de dag van de shift gold toen de aanvraag ging. Een latere afspraak verandert hem niet. Zonder afspraak is er geen prijs.
- **Iemand in dienst** staat er meteen op, met `shift_planned`. **Een zzp'er** krijgt een eigen klus onder de aanvraag: `save_booking_draft` met `p_crew_request`, versturen met `create_sub_booking`. De leverancier is de inhurende kant, de dagen liggen in die van de aanvraag, leiding en toezicht wordt gevraagd zoals in een keten, en zijn rol is de rol van de leverancier op het project, met de verplichte certificaten van het bedrijf. De zzp'er antwoordt per shift (`answer_crew_job_shifts`). Pas als hij de klus accepteerde en de shift nam, ziet het bedrijf zijn naam. Wat hij niet neemt, komt open bij de leverancier, niet bij het bedrijf. Zijn klus heeft geen eigen rij in `shift_assignments`; het bedrijf leest die klus nooit.
- **Een aanvraag** is beantwoord als elke plek iemand heeft of Niet te leveren is. Verlopen rekent de functie uit bij het lezen.

| Functie | Wat |
|---|---|
| `request_crew` | de aanvraag vanuit Inhuur, alleen eigenaar en planner. De leverancier krijgt `crew_request_received`. Codes `not_allowed`, `closed`, `not_active`, `supplier_closed`, `invalid` |
| `withdraw_crew_slot` | Plek intrekken. Iemand in dienst gaat er vanzelf af (`shift_removed`), een zzp'er houdt de shift op zijn klus tot de leverancier hem eraf haalt. De leverancier krijgt `crew_request_slot_cancelled` |
| `withdraw_crew_request` | Aanvraag intrekken, alle plekken. De leverancier krijgt `crew_request_cancelled` |
| `assign_crew_member` | iemand op een of meer plekken, of vervangen. Het bedrijf krijgt `crew_request_names`, daarna `crew_request_new_name`. Codes `not_crew`, `started`, `not_open`, `booking_mismatch`, `last_shift` |
| `unassign_crew_slot` | iemand eraf; de laatste shift van een klus is de klus annuleren (`last_shift`) |
| `decline_crew_slots` | Niet te leveren, ook De rest. Het bedrijf krijgt `crew_request_unfilled` |
| `decline_crew_request` | de aanvraag afwijzen, alleen als er niemand op staat (`not_empty`). Het bedrijf krijgt `crew_request_declined` |
| `respond_to_crew_shift_change` | akkoord op nieuwe tijden: iemand in dienst krijgt `shift_changed`, een zzp'er `shift_change_proposed` |
| `answer_crew_job_shifts` | de zzp'er neemt shifts of niet. Bij een nee krijgt de leverancier `shift_times_declined` |

**De koppeling met 0068.** `assignment_profile` geeft bij crew de persoon op de plek, zodat Mijn shifts, afmelden en de botsingen ook voor crew werken. `crew_assignment_changed` zet de plek op Wijziging bij de leverancier en meldt de leverancier een keer per shift (`crew_request_shift_changed`). `crew_assignment_removed` werkt bij een verwijderde shift als intrekken. `crew_assignment_signed_off` meldt de leverancier wie (`shift_signed_off`) en het bedrijf zonder naam (`shift_signed_off_crew`).

#### Lezen

| Functie | Wie | Wat |
|---|---|---|
| `crew_agreement_price(relatie, rol, dag)` | eigenaar en planner van het bedrijf | de prijs voor een plek in Inhuur. Een projectleider krijgt niets |
| `supplier_overview(org)` | eigenaar en planner | de relaties op beide tabbladen, met het woord van de afspraak |
| `crew_agreement_detail` | eigenaar en planner van beide kanten | de afspraak met rollen, toeslagen en het spoor van voorstellen |
| `crew_request_names(project)` | wie het project beheert | per plek alleen naam en of een certificaat ontbreekt; geen prijs, geen soort |
| `crew_requests_for_supplier(org)` | de leverancier | Aanvragen, zonder prijs |
| `crew_request_detail`, `view_crew_request` | de leverancier | een aanvraag; openen zet hem op Bekeken |
| `crew_candidates(aanvraag, plekken)` | de leverancier | per crewlid de rollen, de certificaten als hij deelt (anders Niet gedeeld) en per shift of hij kan |
| `crew_list`, `crew_member_detail` | de leverancier | Mijn crew en een crewlid, alleen waar hij bij deze leverancier stond |
| `crew_availability(org, van, tot)` | de leverancier | per crewlid per dag ingezet (alleen bij deze leverancier), bezet, kan of onbekend. Nooit een reden of uren. Hooguit 63 dagen |
| `crew_job_shifts(klus)` | de zzp'er en de leverancier | per shift van de klus zijn antwoord |

#### Beveiliging

- Alle negen tabellen hebben beveiliging per rij. De browser schrijft er niet in; alles gaat via de functies, die een `p_actor` krijgen en alleen door de service role worden aangeroepen.
- **Relatie, afspraak, prijzen en voorstellen** lezen eigenaar en planner van beide kanten (`manages_supplier_connection`). Nooit de afspraken van een leverancier met een ander bedrijf.
- **Een aanvraag** lezen eigenaar en planner van beide kanten. **De plekken**, met wie erop staat, alleen de leverancier (`supplies_crew_request`). Het bedrijf leest ze via `crew_request_names`.
- **De crew, de rollen en de koppelingen** leest alleen de leverancier.
- **Een prijs** staat nooit in een melding en bereikt alleen eigenaar en planner.

#### Crew leveren aan en de mails (migratie 0083, stap P.12)

De keuzes staan in ARCHITECTUUR 3.107. Elk antwoord in jsonb heeft een `code`.

- **Crew leveren aan en uit** (H4). `set_crew_supply(p_org, p_on)` geeft tekst, voor de browser, met `auth.uid()`: alleen de actieve eigenaar. `not_found` (geen eigenaar, of `p_on` leeg), `needs_hiring` (zonder `can_host_projects`), `closed` (aan zonder `can_hire`), `conflict` (uit terwijl een aanvraag openstaat, of iemand van zijn crew op een shift staat die nog komt) of `ok`. Dezelfde waarde nog eens is `ok` zonder audit. De functie schrijft zelf de rij in de audit, want `organizations` heeft geen trigger.
- **Zelf inhuren uitzetten.** `disable_hiring` geeft eerst `crew_on` zolang Crew leveren aan staat, daarna de codes van 0019.
- **Herinner.** De kolom `supplier_connections.reminded_at`. `remind_supplier_invite(p_actor, p_connection)`, alleen service role: `supplier_added` opnieuw aan de beheerders van de leverancier, hooguit een keer per Nederlandse dag. `ok` met `email` en `notificationIds`, `not_allowed`, `wrong_state` (niet uitgenodigd, of een uitnodiging per mail), `closed` of `rate_limited`.
- **Wat J10 leest.** `supplier_overview` geeft bij de kant van wie inhuurt ook `remindedToday`. `crew_agreement_detail` geeft ook `side` (de kant van wie leest), `connectionState` en `otherName`. Beide blijven leeg voor een projectleider.
- **De bel.** `notification_item` geeft bij `supplier_*` `{orgName}`, bij `supplier_ending` `{date}` = de laatste dag (`crew_agreement_last_day`), maar nooit voor `valid_from` of de dag van het beeindigen, en bij `supplier_confirmed` `{date}` = `valid_from`. Bij een afspraak staat `agreementId` in `target`. `crew_mail_rows` geeft dezelfde `{date}`.
- **De regel.** `crew_agreement_word` geeft bij `proposed` ook `roles` van de afspraak die vandaag geldt, en `ended` met `endedFrom` voor een afspraak die vroeg beeindigd is en niet meer geldt. `crew_agreement_detail` geeft bij `earlier` alleen de bevestigde afspraken die eerder begonnen.
- **Een maand voor het einde.** `crew_agreements_ending()` maakt `supplier_ending` voor beide kanten als de laatste dag 0 tot en met 30 dagen weg is (`current_date`), met `reminder_day`, een keer per persoon per afspraak. Een venster, zodat een gemiste ronde of een afspraak met minder dan een maand te gaan het de volgende ronde krijgt. Niet bij een afspraak die nooit gold, een relatie die niet actief is, of een bevestigde opvolger die de dag erna ingaat.
- **De mails.** `pending_crew_mails()` geeft de meldingen `supplier_ending` met `reminder_day` uit de laatste twee dagen die nog niet gemaild zijn. `crew_mail_rows(p_ids)` geeft per melding `notification_id`, `kind`, `to_email`, `audience` (`hiring` of `supplier`), `group` (`planning` of `crew`, voor `mail_wanted`), `org_name` (de andere onderneming), `actor_name`, `date`, `supplier_connection_id` en `agreement_id`. Nooit een bedrag. Een verwijderd profiel valt weg. Daarna `reminder_emailed` (0064). Alle drie alleen service role.
- **Audit.** Triggers `audit_supplier_connections` en `audit_crew_agreements`, in de audit van wie inhuurt (`audit_org_id`). `audit_org_id` is niet meer aan te roepen door public, anon en authenticated.
- **Alleen intern**: `crew_supply_busy`, `supplier_reminded_today`, en de oude versies `disable_hiring_without_crew`, `notification_item_without_crew_dates`, `audit_org_id_before_crew`, `supplier_overview_without_reminder` en `crew_agreement_detail_without_side`.
- **Tests.** N616 tot en met N638. 881 controles in de database, 119 fouten in de tegenproef.

#### Crew aanvragen en leveren (migratie 0084, stap P.13a)

De keuzes staan in ARCHITECTUUR 3.108. P.13a is crew met mensen in dienst van de leverancier; een zzp'er als crewlid is P.13b. Elk antwoord in jsonb heeft een `code`. Elke schrijfactie is alleen voor de service role, krijgt eerst `p_actor` en hoort bij een eigen edge function met een sessie.

- **Crew leveren sinds.** De kolom `organizations.crew_supply_since timestamptz`, leeg tot Crew leveren de eerste keer aangaat. `set_crew_supply` zet hem en laat hem staan na uitzetten, zodat de menugroep blijft. Leden lezen hem met de gewone select van `organizations`; de browser schrijft hem niet. De migratie geeft `now()` aan elke onderneming met Crew leveren aan, met een aanvraag als leverancier of met een rij in `crew_members`. Daar is geen test voor, want de testdatabase is leeg als de migraties draaien.
- **De oude tijden van een crewlid.** Een trigger na een wijziging van `starts_at` of `ends_at` op `shifts` schrijft de oude tijden op de plek van crew in de stand `crew` of `crew_change` die nog geen eigen tijden heeft, niet bij een aanvraag die is afgewezen of ingetrokken. `assignment_starts` en `assignment_ends` lezen ze, dus de agenda, de botsingen en `project_planning` tonen de oude tijden tot Akkoord. Ze gaan weg in `respond_to_crew_shift_change`, in `assign_crew_member` (wie op de plek komt, krijgt de tijden van nu) en in `crew_sync` als een plek terug gaat naar Aangevraagd.
- **Twee keer op een shift.** `assign_crew_member` geeft `invalid` als hetzelfde crewlid twee keer op een shift zou staan, in een aanroep of naast een plek die hij al heeft, van welke aanvraag ook.
- **De schrijfacties van 0071, nu met een edge function:**

| Functie | Edge function | Codes en meldingen |
|---|---|---|
| `request_crew(p_actor, p_connection, p_slots, p_message)` | `request-crew` | `p_slots` is `[{shiftId, roleId, count}]`. `ok` met `requestId`, `slots`, `notificationIds`; `not_allowed`, `closed`, `not_active`, `supplier_closed`, `invalid`. `crew_request_received` aan eigenaar en planners van de leverancier |
| `withdraw_crew_slot(p_actor, p_assignment)` | `withdraw-crew-slot` | `ok`, `not_allowed`, `closed`, `wrong_state`. `shift_removed` aan wie erop stond, `crew_request_slot_cancelled` aan de leverancier |
| `withdraw_crew_request(p_actor, p_request)` | `withdraw-crew-request` | `ok`, `not_allowed`, `closed`, `wrong_state`. `shift_removed` per crewlid, `crew_request_cancelled` aan de leverancier |
| `set_crew_role_link(p_actor, p_supplier_org, p_client_role, p_own_role)` | `set-crew-role-link` | `ok`, `not_allowed`, `invalid` |
| `assign_crew_member(p_actor, p_slots, p_crew_member, p_booking)` | `assign-crew-member` | `p_booking` leeg voor iemand in dienst. `ok` met `assigned`; `invalid`, `not_allowed`, `closed`, `wrong_state`, `started`, `not_open`, `not_crew`, `booking_mismatch`, `last_shift` met `bookingIds`. `shift_planned` aan het crewlid, `shift_removed` aan wie vervangen is, `crew_request_names` of daarna `crew_request_new_name` aan `planning_recipients` van het project |
| `unassign_crew_slot(p_actor, p_slots)` | `unassign-crew-slot` | `ok`, `invalid`, `not_allowed`, `not_open`, `last_shift`. `shift_removed` |
| `decline_crew_slots(p_actor, p_request, p_slots, p_message)` | `decline-crew-slots` | `p_slots` leeg is De rest. Een gekozen plek mag open zijn of iemand in dienst hebben; die gaat er eerst af, behalve op een shift die begonnen is (`started`). `ok` met `declined`; `not_allowed`, `wrong_state`, `invalid`, `not_open`, `started`. `shift_removed` aan wie erop stond, `crew_request_unfilled` |
| `decline_crew_request(p_actor, p_request, p_message)` | `decline-crew-request` | `ok`, `not_allowed`, `wrong_state`, `invalid`, `not_empty`. `crew_request_declined` |
| `respond_to_crew_shift_change(p_actor, p_request, p_shift)` | `respond-to-crew-shift-change` | `ok`, `not_allowed`, `closed`, `started`, `wrong_state`. `shift_changed` aan elk crewlid in dienst, met onderwerp `shift_assignments` |
| `add_crew_member(p_actor, p_org, p_member, p_connection, p_roles)` | `add-crew-member` | `ok` met `crewMemberId`; `not_allowed`, `closed`, `invalid`, `not_member`, `exists`. Geen melding |
| `set_crew_member_roles(p_actor, p_crew_member, p_roles, p_new_names)` | `set-crew-member-roles` | `ok` met `roleIds`; `not_allowed`, `closed`, `not_crew`, `invalid` |
| `remove_crew_member(p_actor, p_crew_member, p_revoke_access)` | `remove-crew-member` | `ok` met `upcoming` (`slotId`, `requestId`, `shiftId`, `day`, `startsAt`, `endsAt`); `not_allowed`, `wrong_state` |
| `create_org_invite(p_actor, p_org, p_email, p_role, p_token_hash, p_work_roles, p_name)` | `invite-member` | een planner mag de rol crew gebruiken. `p_name` (hoogstens 200 tekens) komt als `name` in de payload. Zonder rollen of naam neemt hij die van de open uitnodiging met dezelfde rol over. Een planner krijgt `conflict` als er een open uitnodiging met een andere rol voor het adres is |

- **Meldingen uit de shifts.** `save_shift`, `remove_shift` en `sign_off` geven ook de meldingen van crew terug: `crew_request_shift_changed`, `crew_request_slot_cancelled`, `shift_signed_off` (onderwerp `crew_requests`) en `shift_signed_off_crew` (onderwerp `projects`).
- **De mails.** `crew_request_mail_rows(p_ids)`, alleen service role, geeft per melding `notification_id`, `kind`, `to_email`, `audience` (`supplier`, `hiring` of `staff`), `group` (`crew` voor de leverancier, anders `planning`), `org_name`, `actor_name`, `person_name`, `project_id`, `project_name`, `crew_request_id`, `first_day`, `last_day` en `shifts` (`name`, `day`, `start`, `end`, `nextDay`, en bij `crew_request_shift_changed` met oude tijden `wasStart`, `wasEnd`, `wasNextDay`). Nooit een bedrag. Hij neemt elke soort `crew_request_*`, `shift_signed_off` met onderwerp `crew_requests`, `shift_signed_off_crew`, en `shift_planned`, `shift_changed` en `shift_removed` van een crewlid in dienst. Dat laatste test `crew_staff_project(n)`: de onderneming van de melding is niet die van het project en levert crew aan het project, de ontvanger is er lid van en is geen zzp'er die zij op het project zelf inhuurde. `planning_mail_rows` laat precies die rijen weg. Geen rij voor `crew_request_names` of `crew_request_new_name` als dezelfde persoon in het laatste uur al een mail met namen kreeg voor dezelfde aanvraag (`emailed_at`); daarom roept de edge function na elke mail `reminder_emailed` aan. Er is geen ronde voor ongemailde meldingen van crew.
- **Lezen.** `crew_request_names(p_project)` geeft per aanvraag ook `word` (`crew_request_word`, met `expired`) en `unavailable` (`shiftId`, `roleId`, `message`), ook voor de projectleider. Per plek blijven het `assignmentId`, `requestId`, `shiftId`, `roleId`, `state`, `name` en `missing`. `crew_request_detail` en `view_crew_request` geven per plek ook `wasStartsAt` en `wasEndsAt`, leeg zonder oude tijden. `revoke_org_invite(p_org, p_token)` laat een planner nu ook een uitnodiging met de rol crew intrekken. `crew_list` geeft per open uitnodiging ook `name`, en per crewlid dat deelt in `certificates` ook `types`: de soorten certificaat die nu gelden, zonder `other`. De andere leesfuncties van 0071 en 0083 blijven zoals ze waren.
- **Hoe de migratie bijwerkt.** `set_crew_supply`, `respond_to_crew_shift_change`, `assign_crew_member` en `crew_request_detail` met `pg_get_functiondef` en een vervanging. `planning_mail_rows` en `crew_request_names` zijn omhuld; de oude versies heten `planning_mail_rows_without_crew` en `crew_request_names_without_word` en zijn alleen intern. `crew_list` ook met een vervanging. `crew_sync`, `revoke_org_invite` en `decline_crew_slots` zijn helemaal opnieuw geschreven; `create_org_invite` is opnieuw gemaakt met de extra `p_name`, alleen voor de service role. Elke vervanging geeft een fout als de tekst waar ze op past er niet is.
- **In P.13b gebouwd (zie hieronder).** `job_shifts` en `booking_shift_lines` voor een crew-opdracht, de crew-tak van `answer-shifts` naar `answer_crew_job_shifts`, en `job_declined` van een crew-opdracht in de groep crew (`notification_group_of`).
- **Tests.** N639 tot en met N654. 897 controles in de database, 135 fouten in de tegenproef.

#### Een zzp'er als crewlid (P.13b, migratie 0085)

| Functie | Wie roept hem aan | Wat hij teruggeeft |
|---|---|---|
| `create_sub_booking(p_actor, p_booking, p_token_hash, p_slots, p_crew_member)` | `create-sub-booking` | voor een crewklus zijn plekken en crewlid verplicht; zet ze op de klus en verstuurt hem in een transactie. `ok`, `not_allowed`, `booking_mismatch`, `invalid`, `last_shift` met `booking_ids`, `invalid_input` (`shifts`, `supervision`), en de codes van voorheen |
| `respond_to_booking(...)` | `respond-to-booking` | ook `crew_request_id`, `client_name` (het bedrijf) en `notification_ids`, met de meldingen `crew_request_names` of `crew_request_new_name` aan het bedrijf na accepteren |
| `answer_booking_shifts(p_actor, p_booking, p_accept, p_decline)` | `answer-shifts` | voor een crewklus via `answer_crew_job_shifts`. Nee op alles terwijl de klus alleen verstuurd is: `{"code":"ok","declined":true}`. Bij een geaccepteerde klus: `last_shift`, en een nee geeft `shift_times_declined` (nieuwe tijden) of `crew_job_shifts_declined` (shifts die nog openstonden) |
| `answer_shift_change(p_actor, p_assignment, p_accept)` | `answer-shifts` | voor een plek van een zzp'er alleen zijn eigen plek in `awaiting_times` |
| `decline_crew_slots`, `assign_crew_member`, `unassign_crew_slot` | hun edge functions | ook op een plek van een zzp'er: eerst `shift_removed` aan hem, behalve als hij zich voor die shift afmeldde (`crew_slot_signed_off`); zijn laatste shift geeft `last_shift` met `bookingIds`. `assign_crew_member` met `p_booking` zet plekken op de klus die de zzp'er onder de aanvraag al heeft (`assign-crew-member` met `bookingId`); bij een geaccepteerde klus met `shift_added` aan hem |
| `cancel_booking(...)` | `cancel-booking` | ook `crew_request_id` en `client_name` (het bedrijf) bij een crewklus, voor `mail.crew.jobWithdrew`. De vorige versie heet `cancel_booking_without_crew` |
| `crew_request_hire_context(p_request, p_slots)` | de browser, eigenaar en planner van de leverancier | het project met de dagen van de aanvraag, de rollen van het bedrijf met certificaten en de rol van de leverancier, de plekken, de zzp'ers uit de crew, `lending_status`, `free_dossiers_left`. `on_project` van een zzp'er noemt alleen zijn klussen bij de leverancier, nooit waar hij verder op het project werkt |
| `crew_availability(p_org, p_from, p_to)` | de browser | een vraag voor de hele periode; `can`, `busy`, `unknown` of `deployed` per crewlid per dag, met `request_id` en `project_id` bij Ingezet. Nooit een reden of uren |

- **Shifts van een crewklus.** `job_shifts` en `booking_shift_lines` lezen ook de plekken van een crewklus; het `id` is de plek van het bedrijf, de rol die van de leverancier. D2, F4 en `mail.job.inviteShifts` tonen ze. Een plek die het bedrijf introk, staat er als `removed`: hij kan hem niet meer beantwoorden of zich ervoor afmelden. Nee op alles wat over is, telt die plek niet mee.
- **Waarom een plek weer open is.** `crew_request_slots.last_reason`: `declined` (klus of shifts afgewezen), `times` (nee op nieuwe tijden) of `withdrew` (Ik kan toch niet). `crew_request_detail` geeft het als `lastReason`, en per plek met een zzp'er `bookingStartsOn` en `bookingEndsOn`. `last_booking_id` en `last_reason` staan er alleen zolang de plek open is (trigger `crew_slot_forget_last`), en niet als de leverancier de klus zelf annuleerde (`crew_job_follow`).
- **Oude tijden.** Een plek van een zzp'er houdt zijn oude tijden tot hij ja zegt op het voorstel.
- **Een crewklus in `job_view`.** `job_view` geeft ook `crewRequestId`, leeg bij een gewone klus. F4 en `get_job_by_token` lezen het via `job_view`; de vorige versie heet `job_view_without_crew`.
- **Mails.** Aan de zzp'er via `planning_mail_rows` (`shift_added`, `shift_change_proposed` met Was, `shift_removed`), met de leverancier als `org_name`; aan de leverancier via `crew_request_mail_rows` (`job_declined`, `shift_times_declined`). Nooit uit beide.
- **De bel.** `job_accepted`, `job_declined` en `job_withdrew` van een crewklus in de groep crew, met J12 als doel. Nieuw: `crew_job_shifts_declined`, alleen in de bel.
- **Een nieuwe zzp'er.** `crew_member_follow_connection` zet een crewlid op de relatie die er al was, als accepteren daarop stuit.
- **Ingezet in J15.** Een zzp'er op een plek telt als Ingezet als zijn klus geaccepteerd is; zolang hij alleen verstuurd is niet.
- **Tests.** N655 tot en met N676. 919 controles in de database, 153 fouten in de tegenproef.

### 15.11 Wat Planning aan de rest knoopt

Migratie `0072_planning_links`.

- **Drie groepen voor de meldingen erbij** (H5 10, G3 10): Planning (`planning`), Berichten (`messages`) en Crew leveren (`crew`). `notification_group(kind)` geeft Planning of Berichten. Een leverancier krijgt dezelfde soorten als het bedrijf dat inhuurt, maar in zijn eigen groep. Daarom rekent `notification_group_of(n)` de groep uit de melding zelf: is hij voor de kant van de leverancier (de relatie, de afspraak, de aanvraag, of de klus van een zzp'er die de leverancier voor een aanvraag inhuurde), dan is het Crew leveren. De edge functions van P.6 vragen die groep voordat ze mailen (`mail_wanted`).
- **Meldingsvoorkeuren** kennen de drie groepen. Crew leveren staat er alleen bij iemand van een bedrijf dat crew levert (H4).
- **Wat G3 toont.** `notification_item` laat de soorten van voor Planning over aan de functie uit 0064 (nu `notification_item_before_planning`) en bouwt die van Planning zelf (`notification_item_planning`): de dag en de tijden van de shift, de naam van het project, wie de shift gaf, de ander, het aantal bij een afmelding, en waar de regel heen gaat (de klus, Inhuur, de agenda, Berichten, Mijn opdrachtgevers of de aanvraag). Zo'n melding is alleen van wie hij is, en wat hij zegt mocht hij weten toen hij kwam. Daarom blijft hij te lezen zolang zijn onderwerp bestaat, ook nadat de shift verviel of de relatie afliep. Een afmelding van crew noemt bij het bedrijf geen naam.
- **Een crew-leverancier in de chat.** `crew_project_readers` geeft eigenaar en planners van een leverancier die namen gaf voor het project, zolang er een naam staat. Hij leest de chat als zijn eigen bedrijf, en vindt hem bij Berichten van dat bedrijf. Zijn crew leest niet mee (J4 6).
- **Een account verwijderen** (H7) neemt de planning van die persoon mee: zijn agenda's met hun adressen en tijden, tot waar hij las, de notities van een bedrijf over hem, zijn uurtarief en zijn rollen, en hij deelt geen terugblik meer. Een trigger op `profiles.deleted_at` doet het bij elke nachtelijke ronde. Wat blijft, zoals bij de berichten van een klus: de berichten die hij stuurde en de terugblik van een klus.
- **Signalen** (12.3): een wijziging in de shifts of in wie erop staat, geeft een leeg signaal `planning` op het kanaal van het bedrijf; een crewaanvraag die verandert, een signaal `crew` op het kanaal van beide bedrijven. Een keer per bedrijf per transactie.
- **De keten van een leverancier.** De klus die een leverancier met een zzp'er maakt voor een aanvraag, staat op het project van het bedrijf. De functies van het bedrijf die naar alle klussen of rollen van een project kijken (`project_overview` en `project_detail`, `project_abroad`, `add_project_document_as`, `inquiry_draft_context`, `update_project`, `hire_candidates`) laten die klus en de rol van de leverancier weg. Het bedrijf ziet per plek alleen de naam en of een certificaat ontbreekt.
- **Een eigen plek** leest iemand via `is_my_assignment`: niet bij een klus die nog een concept is. `assignment_profile` is niet voor de browser.
- **De vraag van de terugblik** (`queue_review_asks`) zit nog niet in `run_reminders`: `send-reminders` heeft er tot P.6 geen mail voor.

## 16. Eén uitvraag (ontwerp Uitvragen, U.2, migratie 0102)

Besloten op 27-12 bij U.2 (ARCHITECTUUR 3.135): de uitvraag van P.11 groeit uit tot het nieuwe model, in plaats van nieuwe tabellen. De tabellen `inquiries`, `inquiry_items`, `inquiry_recipients` en `inquiry_responses` (5.1, 0055, 0068, 0080) blijven; de crewaanvraag (`crew_requests`, `crew_request_slots`, 15) blijft het deel van een uitvraag dat naar een leverancier gaat. Wat daar al op leunt (de klus, het dossier, de agenda, de beschikbaarheid, het Planbord, het Startpunt, de keten) blijft werken. Een uitvraag met een project (`inquiries.project_id`) is een uitvraag van het project; alleen daarvoor gelden de regels hieronder. De oude uitvraag zonder project werkt zoals hij werkte, tot U.8. De controles staan in `supabase/tests/test.sql`, N745 tot en met N759; de tegenproef heeft er tien bij.

### 16.1 Wat erbij kwam

| Waar | Wat |
|---|---|
| `inquiries.project_id` | De uitvraag hoort bij dit project. De titel is de naam van het project |
| `inquiry_responses.starts_at`, `ends_at` | Ja met andere tijden: een ja met zijn eigen begin en eind, ten hoogste 24 uur en ten hoogste 12 uur van de shift af. Zo telt alles wat een ja leest hem mee |
| `inquiry_responses.outcome` | Ook `lapsed`: vervallen door een gewijzigde shift |
| `inquiry_supplier_lines` | Het deel voor een leverancier in een concept: per leverancier en regel een aantal (1 tot en met 100, niet meer dan de plekken) en de voorkeursnamen. Alleen te lezen voor wie de uitvraag beheert |
| `crew_requests.inquiry_id` | De crewaanvraag hoort bij deze uitvraag |
| `crew_request_slots.preferred_crew_member_id` | De voorkeur van het bedrijf op deze plek |
| `crew_request_slots.return_note`, `last_reason = 'returned'` | Het bedrijf stuurde de naam terug, met zijn eigen woorden |
| `supplier_connections.crew_visible` | De leverancier maakt zijn crew zichtbaar voor dit bedrijf. Standaard uit |
| `crew_members.share_with_clients` | Een zzp'er in een crew stemt zelf in met delen. Standaard uit; uit de crew gaan zet het uit |

### 16.2 Functies

- **`save_project_inquiry(project, inquiry, message, feedback_by, items, people, suppliers)`**, voor de app (`authenticated`). De regels zoals `save_shift_inquiry_draft`, alle van dit project, samen ten hoogste 500 plekken. `people` zegt per zzp'er welke regels hij niet krijgt (`skip`). `suppliers` alleen voor eigenaar en planner: actief, levert crew, alleen shiftregels, een voorkeur alleen van wie zichtbaar is.
- **`send_project_inquiry_as(actor, inquiry, tokens)`**, voor `send-ask`. De zzp'ers krijgen de uitvraag zoals nu (`send_inquiry_as`, dat de overgeslagen regels nu laat staan), elke leverancier een crewaanvraag in deze uitvraag (`request_crew`) met de voorkeur op de eerste plekken. Alleen aan een leverancier kan ook.
- **Antwoorden** (`respond_to_inquiry_as`): per shift `yes`, `no` of `times` (opgeslagen als ja met tijden). Kan deels niet. Zonder getekende vaste afspraak moeten zijn voorwaarden mee (`terms`). Een ja geldt tot de dag van het antwoord plus zijn `hold_days` (`inquiry_hold_until`), niet tot de terugkoppeldag; een ja die een ja blijft, houdt zijn datum. Na vervallen kan hij opnieuw antwoorden. Antwoorden kan tot de laatste shift voorbij is.
- **Akkoord** (`assign_inquiry_shifts_as`): alleen eigenaar en planner. Een vervallen ja (`lapsed` of na `valid_until`) geeft `conflict`/`lapsed`. De klus is meteen geaccepteerd, met zijn tijden op zijn plek. Zijn andere ja's blijven open. Wie nog ja zei op een regel die nu vol is, krijgt dit keer niet en een melding (`othersNotThisTime`). Een tweede akkoord op een volle regel geeft `conflict`.
- **`crew_for_client(supplier_connection, project)`**, voor de app: per shift en rol hoeveel van de crew kan, en namen met hun antwoord per shift alleen van wie `crew_visible_to` is. Nooit contactgegevens of waar iemand anders staat. Alleen eigenaar en planner.
- **`set_crew_visible(actor, supplier_connection, on)`** voor de leverancier, **`set_crew_share(actor, crew_member, on)`** alleen voor de zzp'er zelf.
- **`return_crew_name_as(actor, slot, reason)`** voor eigenaar en planner van het bedrijf: de plek is weer open, de leverancier krijgt `crew_name_returned`. De laatste shift van een klus van een zzp'er blijft bij de leverancier (`last_shift`).
- **Een gewijzigde shift** (trigger op `shifts`): een ja zonder akkoord op die shift wordt `lapsed`, en de zzp'er krijgt `inquiry_shift_changed`.

### 16.3 Wat bewust zo is

- **Een hele dag** blijft een dagregel zonder shift, zoals in P.11. Er komt geen shift van 00:00 tot 23:59: de klus en het dossier kunnen al met een dag. Een leverancier krijgt alleen shiftregels.
- **Vervallen op datum**: een ja na `valid_until` telt als vervallen waar hij gelezen wordt, en akkoord weigert hem. Sinds U.3 zet de dagelijkse taak hem ook op `lapsed` (16.4).
- **Nieuwe meldingen**: `inquiry_shift_changed`, `crew_request_name_returned` (tot U.3 `crew_name_returned`), en `inquiry_not_this_time` ook bij een volle regel. Waar ze heen gaan: 16.4.


### 16.4 De mails en meldingen (U.3, migratie 0103)

De edge functions mailen de uitvraag van het project met de teksten van TEKSTEN-MAILS 8c. De controles staan in `supabase/tests/test.sql`, N760 tot en met N768; de tegenproef heeft er zes bij.

- **`ask_recipient_lines(inquiry)`**: per persoon de shifts waarvoor hij gevraagd is, de eerste en de laatste dag en het project, voor `mail.ask.new`. **`ask_line(answer)`** is een shift onder een mail, met zijn eigen tijden als hij ja zei op andere tijden; een dagregel is de rol met de dag.
- **`ask_mail_rows(ids)`**: per melding wat de mail nodig heeft. De zzp'er: een gewijzigde shift, dit keer niet, gesloten, vervallen. Het bedrijf: een ja die vervalt. De leverancier: een nieuwe aanvraag in een uitvraag (met of er een voorkeursnaam bij staat), een teruggestuurde naam, een gesloten aanvraag. Alleen voor een uitvraag van het project en een crewaanvraag erin; de andere meldingen gaan zoals ze gingen.
- **De dagelijkse taak**: `queue_ask_reminders()` maakt twee dagen voor de laatste dag van een ja zonder akkoord `inquiry_lapsing` voor het bedrijf (een keer per antwoord), en zet een ja na zijn laatste dag op `lapsed` met `inquiry_lapsed` voor de zzp'er. `ask_answer_mails()` geeft hooguit een keer per dag per uitvraag wie `mail.ask.answers` krijgt; een antwoord mailt het bedrijf niet meer zelf. Wie het bedrijf is: eigenaar en planner, en de projectleider die de uitvraag maakte (`ask_company_people`). De oude herinnering `deadline_inquiry` geldt alleen nog voor een uitvraag zonder project.
- **Herinneren** (`remind_inquiry_as`) kan tot de laatste shift voorbij is, en gaat voor eigenaar en planner ook naar elke leverancier met een open plek, ten hoogste een keer per dag (`crew_requests.reminded_at`).
- **Sluiten** (`close_inquiry_as`): elke ja blijft staan; wie niet antwoordde krijgt `inquiry_closed`; in elke crewaanvraag vervallen de plekken zonder naam, de namen blijven, en de leverancier krijgt `crew_request_closed`. Intrekken is er niet voor een uitvraag van het project.
- **Een gewijzigde shift**: de melding noemt de shift (`detail_id`), en `save_shift` geeft hem mee zodat `mail.ask.shiftChanged` met de andere mails van Planning gaat. Onder de mail staan de nieuwe tijden.
- **Akkoord** (`assign_inquiry_shifts_as`) zegt `ask: true`, met zijn eigen tijden in de shifts en de shifts bij dit keer niet.
- **De meldingen in de app**: `notification_item` geeft voor een uitvraag van het project de soort `ask_*` met het project, de dag en de naam. Het bedrijf komt in Uitvragen van het project uit, bij een ja die vervalt in Inplannen; de zzp'er in zijn uitvraag.

### 16.5 Het paneel Uitvragen (U.4, migratie 0104)

De functies die Uitvragen van het project (J16) leest. De controles staan in `supabase/tests/test.sql`, N769 tot en met N773; de tegenproef heeft er vijf bij.

- **`ask_network(project, shifts)`**: wie je kunt vragen, voor eigenaar, planner en projectleider. De zzp'ers met per gekozen shift `can`, `busy`, `held` of `unknown`, of hij al op het project staat, of hij een vaste afspraak met je heeft, en de rollen van dit project die hij eerder voor je deed. De leveranciers alleen voor eigenaar en planner, met of ze hun crew zichtbaar zetten en de rollen waarvoor ze crew hebben. Een projectleider ziet alleen zzp'ers die op een project van hem werkten. Op naam, zonder rangorde.
- **`ask_shift_answer(shift, profile, org)`**: bezet is de agenda of een andere klus op die tijd. Vastgehouden is een ja aan een ander bedrijf die nog geldt, op die tijden of die dag. Een ja aan jezelf telt niet. Nooit waarom of voor wie.
- **`project_asks(project)`**: per uitvraag van het project de stand, de regels, wie gevraagd is met zijn stand en hoeveel ja, en per leverancier zijn aanvraag met hoeveel gevuld en hoeveel niet te leveren. Een concept staat er met wat je koos. Nieuwste eerst. Een projectleider krijgt geen leveranciers, en `canAct` alleen bij een uitvraag die hij zelf maakte.
- **`acts_on_inquiry_as(actor, inquiry)`**: herinneren, sluiten en weggooien mag eigenaar en planner, en de projectleider bij een uitvraag die hij zelf maakte (J16 7). `remind_inquiry_as` en `close_inquiry_as` gebruiken hem.
- **`discard_project_inquiry(inquiry)`**: gooit een concept weg. Een verstuurde uitvraag niet.
- **`remind_inquiry_as`** krijgt `p_request`: dan alleen die leverancier, en geen mensen.
- **`inquiry_overview`** (E13) geeft `projectId`, en bij een uitvraag zonder titel de naam van het project. Zo leidt elke regel naar Uitvragen van dat project.

### 16.6 Het antwoord van de zzp'er (U.5, migratie 0105)

Wat de zzp'er leest van een uitvraag van een project (D4, F7, F8). Er komt niets bij om te schrijven: antwoorden blijft `respond_to_inquiry_as`, via `respond-to-inquiry`. De controles staan in `supabase/tests/test.sql`, N774 tot en met N776; de tegenproef heeft er drie bij.

- **`inquiry_response_view`** geeft ook `startsAt` en `endsAt`, zijn eigen tijden bij een ja op andere tijden, en `shiftChanged`: vervallen omdat het bedrijf de shift veranderde. Dat is een vervallen antwoord zonder `decided_by`, vervallen voor of op zijn eigen datum. Een ja die op zijn datum verviel, vervalt de dag erna en heet niet gewijzigd.
- **`inquiry_for_recipient`** geeft `projectId`. Zo weten D4 en F8 dat het een uitvraag van een project is.
- **`inquiry_agreements`** geeft per vaste afspraak ook `terms`, de voorwaarden ervan, voor de kaart Je voorwaarden (D4 4.3).
- **`my_inquiries`** (F7) geeft per uitvraag `projectId`, `projectName` en `place`, en hoeveel van zijn antwoorden een ja is die wacht (`yes`), een nee (`no`), vervallen (`lapsed`) en gewijzigd (`changed`).
- De oude tijden van een gewijzigde shift worden niet bewaard. De regel toont de nieuwe tijden en vraagt opnieuw te antwoorden, zonder Was.

### 16.7 De leverancier (U.6, migratie 0106)

Wat de leverancier en een zzp'er in zijn crew lezen van een uitvraag (J10 tot en met J13, F9). Schrijven blijft zoals sinds U.2: `assign-crew-member`, `set-crew-visible`, `set-crew-share` en `return-crew-name`. De controles staan in `supabase/tests/test.sql`, N777 tot en met N780; de tegenproef heeft er vier bij.

- **`crew_request_slots.returned_crew_member_id`**: wie het bedrijf terugstuurde van deze plek. `return_crew_name_as` zet hem; bij de volgende keer terugsturen wordt hij overschreven. Hij telt alleen zolang de plek open is met `last_reason = 'returned'`.
- **`crew_request_detail`** (J12) geeft bij de aanvraag `inquiryId`, `closed`, `closedAt` en `feedbackBy` van de uitvraag. Per shift `available`: per rol hoeveel crewleden met de rol van de leverancier die erbij hoort, en hoeveel daarvan op die shift kunnen (`crew_role_available`). Per open plek `preferred` (de voorkeur: naam, in dienst of zzp'er, nog in de crew, deelt nog, en kan op de shift) en bij een teruggestuurde naam `returnNote` en `returnedName`.
- **`crew_candidates`** (Wie) geeft per crewlid `preferred` en `returned`, voor de gekozen plekken.
- **`crew_requests_for_supplier`** (J11) geeft per aanvraag hoeveel open plekken een voorkeur hebben.
- **`supplier_overview`** (J10) geeft aan de kant van de leverancier per opdrachtgever `crewVisible`, en `crew`: hoeveel crewleden, hoeveel zzp'ers en hoeveel van hen instemden met delen.
- **`crew_list`** en **`crew_member_detail`** (J13) geven `shared`: of een zzp'er instemde. Bij iemand in dienst is het leeg; hij volgt `crew_visible` per opdrachtgever.
- **`client_detail`** (F9) geeft `crew` als de opdrachtgever de zzp'er in zijn crew heeft: het crewlid, of hij deelt, en of hij uit de crew ging.

### 16.8 Akkoord in Inplannen (U.7, migratie 0107)

Wat Inplannen leest van de ja's die op het akkoord wachten (J2 3 en 5). Schrijven blijft zoals sinds U.2: akkoord en Dit keer niet via `assign-inquiry` per zzp'er en project (`assign_inquiry_shifts_as`), Terugsturen via `return-crew-name`. De controles staan in `supabase/tests/test.sql`, N781 tot en met N784; de tegenproef heeft er vier bij.

- **`project_provisional(project)`**: voor wie het project mag plannen (`can_manage_project`). Per ja op een shift van een verstuurde uitvraag van het project, in de volgorde van binnenkomen: `responseId`, `recipientId`, `shiftId`, `roleId`, de naam, `validUntil` (akkoord kan tot en met die dag), de eigen tijden bij een ja op andere tijden, `lapsed` en `lapsedOn`. Een vervallen ja blijft een week leesbaar. `manager` zegt of de lezer eigenaar of planner is; alleen dan staan de voorwaarden erbij (`terms`: de vaste afspraak of zijn eigen voorwaarden). Een projectleider krijgt geen voorwaarden en geen prijs; een zzp'er leest niets.
- **`crew_request_names`** geeft per crew-plek ook `slotId`, het nummer van de plek zelf, voor Terugsturen. Het zegt niets over wie er staat.

### 16.9 Een uitvraag waar je aan blijft werken, en Inplannen als kiezen uit wie kan (U.9b, migratie 0108)

Het ontwerp staat in `superpowers/specs/2026-12-27-uitvragen-werkbaar-design.md`. Een plek is open tot er iemand op staat; gevraagd is informatie. Een verstuurde uitvraag blijft werkbaar. De controles staan in `supabase/tests/test.sql`, N785 tot en met N796; de tegenproef heeft er twaalf bij.

- **`shift_assignments.chosen_at`**: een crew-plek van een leverancier neemt de plek pas als de planner de naam koos. Wat al een naam had voor 0108, kreeg `created_at` en blijft staan. Krijgt de crew-plek een andere of geen naam, dan is de keuze weg (trigger `crew_slot_choice_reset`).
- **`assignment_occupies(a)`**: houdt een regel een plek: wat een plek houdt (`slot_holds`), en crew alleen als hij gekozen is. Dit telt bij het kiezen, bij akkoord, bij een nieuwe uitvraag en bij bevestigen. `project_planning`, het Planbord, het Startpunt en `project_places` tonen crew pas op de plek als hij gekozen is.
- **`place_asked(shift, rol)`** en **`place_yes(shift, rol)`**: aan hoeveel zzp'ers en leveranciers een plek in een lopende uitvraag gevraagd is zonder besluit, en hoeveel er kunnen (een open ja en een naam die nog niet gekozen is). `project_planning` en `planning_board` geven per shift en rol `asked` en `yes`; `inquired` is weg.
- **`project_provisional(project)`**: Kan in Inplannen. Naast de ja's (`kind` `yes`) nu ook de namen van een leverancier die niet gekozen zijn (`kind` `crew`, met `assignmentId`, `slotId`, `requestId`, `supplierName` en `missing`).
- **`choose_crew_name_as(actor, toewijzing)`**: Akkoord geven op een naam van een leverancier. Alleen eigenaar en planner, alleen op een open plek (`full`), een keer (`decided`). Wie op dezelfde shift en rol akkoord geeft, wacht op de ander (een slot op `shift_needs`).
- **`assign_inquiry_shifts_as`**: in een uitvraag van een project begrenst nu de plek van de shift, niet de regel van de uitvraag, met hetzelfde slot. Akkoord stuurt niet meer vanzelf Dit keer niet aan de rest van een volle regel; dat doet de planner met Laten weten. `othersNotThisTime` is altijd leeg.
- **`update_ask_recipient_as(actor, ontvanger, regels)`**: Aanpassen. Op een regel die eruit gaat, vervalt zijn antwoord; een regel die erbij komt, wordt gevraagd; zijn andere antwoorden blijven. Een regel waarop hij een klus heeft, kan er niet uit (`job`). Melding `inquiry_changed`. Sinds 0132 ook `(…, opnieuw, terugkoppeldag)`: Opnieuw vragen zet op regels met Kan niet, Vervallen of Verlopen het antwoord op `lapsed` met `asked_again_at` (`response_asked_again`), en een nieuwe terugkoppeldag geldt voor de hele uitvraag en verlengt de links. Herinneren en `remindable` gaan via `ask_recipient_waits`: nog een shift die komt zonder antwoord dat de planner ziet (`ask_answer_shows`).
- **`remove_ask_recipient_as(actor, ontvanger)`**: Verwijderen uit de uitvraag. Zijn open antwoorden vervallen, zijn link stopt, hij leest de uitvraag niet meer (`inquiry_recipients.removed_at`); een klus blijft. Melding `inquiry_removed`.
- **`add_ask_recipients_as(actor, uitvraag, mensen, links)`**: Mensen erbij vragen, met per persoon de regels en een link (de sleutel per relatie). Wie al gevraagd is: `already`. Wie op het project een klus heeft, staat in `passed`. Wie eerder verwijderd was, is weer gevraagd.
- **`add_ask_places_as(actor, uitvraag, regels, ontvangers)`**: Plekken erbij; alleen de gegeven ontvangers krijgen de nieuwe regels gevraagd. Bij een leverancier blijft het `add-crew-slots`.
- **`update_ask_message_as(actor, uitvraag, bericht, dag)`**: Bericht en terugkoppeldag. Wie nog niet antwoordde, krijgt een melding, geen mail.
- **De bel**: `inquiry_changed` en `inquiry_removed` heten in de app `ask_changed` en `ask_removed` (`ask_kind`). Wie uit de uitvraag is gehaald, leest de uitvraag niet meer, maar wel die ene regel, zonder link (`notification_item`).
- Een naam van een leverancier Dit keer niet geven is `withdraw-crew-slot`, zoals Plek intrekken: de leverancier hoort het. Bij een leverancier het aantal lager zetten is ook `withdraw-crew-slot`, per open plek; hoger is `add-crew-slots`. `project_asks` geeft per leverancier daarvoor `counts` (per shift en rol het aantal, gevuld en de open plekken), en per zzp'er `jobs` en `yesLines`.

- **Vragen om namen te delen (0133).** `inquiry_supplier_lines.ask_names` (boolean, standaard false) en `crew_requests.names_asked_at` (moment). `save_project_inquiry` bewaart `askNames` per partij. `send_project_inquiry_as` en `send_or_merge_inquiry_as` zetten `names_asked_at` als de crew niet zichtbaar is en een regel van die partij `ask_names` heeft, en geven `askNames` mee voor de mail. `project_asks` geeft `askNames` bij een concept en `namesAsked` bij een verstuurde aanvraag; `crew_request_detail` geeft `namesAsked`. Beide zijn waar zolang `names_asked_at` gezet is en `supplier_connections.crew_visible` niet. Controles N908 (een nieuwe uitvraag) en N909 (plekken erbij in de lopende uitvraag).
- **Plekken vast maken en een rol wijzigen (0134).** `confirm_planning(p_actor, p_project, p_assignments uuid[] default null)`: zonder lijst zoals het was; met een lijst (1 tot 500 plekken van dit project, anders `invalid`) worden alleen die plekken vast, blijft `projects.planning_confirmed_at` leeg, en geeft de functie `confirmed`, het aantal. `set_assignment_role` geeft `no_yes` als een zzp'er op die shift geen ja heeft voor de nieuwe rol; eigen mensen en namen van een leverancier vallen erbuiten. Controles N910 tot en met N912.

### 16.10 Bevestigd na tekenen, en zelf een vervanger voordragen (R.1, migratie 0109)

*Sinds 0140 (O.62, ARCHITECTUUR 3.200) zet `save_work_role` de antwoorden van een rol van het bedrijf ook als voorstel (`is_proposal`) bij elke rol op een project van die rol zonder antwoorden, en geeft `dossier_completion` bij een dossier in concept `startsOn` en `endsOn` van de klus.*

*Sinds 0139 (O.51, ARCHITECTUUR 3.199) zet een handtekening niemand meer vast: `booking_dossier_done`, `assignment_wait`, `assignment_waits_dossier` en `confirm_booking_places` zijn weg, `project_planning` geeft geen `waiting` en `waitingDossier` meer, en `submit_signature_as` en `attach_confirmation_as` geven geen `notificationIds`. Vast is wat `confirm_planning` vastlegt. De rest van 16.10 blijft.*

Het ontwerp staat in `superpowers/specs/2026-12-27-bevestigen-na-tekenen-design.md`, de keuzes in ARCHITECTUUR 3.139. Wie voor 0109 al bevestigd was, blijft bevestigd. De controles N797 tot en met N810 en N742.

- **`booking_dossier_done(klus)`**: waar als het dossier van de klus (bij een meegenomene dat van wie hem meenam, `chain_parent_of`) is vastgelegd en de opdrachtbevestiging uit dat dossier `signed` is en niet ingetrokken. Afgerond is niet meer genoeg.
- **`assignment_wait(plek)`**: waar een plek van een zzp'er nog op wacht: `dossier` (niet vastgelegd, of de bevestiging is er niet of is ingetrokken), `signature` (vastgelegd, nog niet door allebei getekend) of null. `assignment_waits_dossier(plek)` is `assignment_wait(plek) is not null`; `confirm_planning` leest het zoals in 15.y.
- **`project_planning`**: per persoon ook `waiting`, `dossier`, `signature` of null zolang hij niet bevestigd is. `waitingDossier` blijft.
- **`confirm_booking_places(klus, actor)`**: als de planning van het project is bevestigd en open, en de klus is klaar, krijgen zijn plekken die houden en nog niet bevestigd zijn `confirmed_at`, met die van wie hij meenam. Ieder van hen krijgt een keer `planning_confirmed`. Geeft de ids van de meldingen. Alleen voor `service_role`.
- **`submit_signature_as`**: als de laatste handtekening een bevestiging uit een dossier compleet maakt, roept het `confirm_booking_places` aan en geeft `notificationIds`. Bij een verwijderd account doet `attach_confirmation_as` hetzelfde.
- **`attach_confirmation_as` en `lock_dossier_as`**: een ingetrokken bevestiging houdt een nieuwe niet meer tegen. Vastleggen geeft dan `resume`, en daarna komt er een nieuwe bevestiging met een nieuwe link.
- **`remind_signature_as`**: ook bij een verlopen verzoek. Dat krijgt een nieuwe termijn (`link_days_signature`) en de nieuwe link ook.
- **`replacement_proposals`** en **`replacement_proposal_places`**: een voorstel bij het afmelden. Naam en e-mail (klein geschreven), geen vrij veld (3.90). `parent_booking_id` bij een meegenomene, en `connection_id` als dat adres al een actieve relatie is van wie hem inhuurt. De standen zijn `open`, `taken`, `declined` en `lapsed`. Lezen kan wie het project plant (`planning_recipients`), of in een keten de zzp'er boven hem (`reads_replacement`). Schrijven kan alleen via de functies.
- **`sign_off(actor, plekken, voorstel)`**: met `{name, email}` maakt het ook het voorstel. Het voorstel moet voor de shifts van een klus van een zzp'er zijn (`invalid`/`job`), niet zijn eigen adres (`self`) en niet het adres van wie al op die shifts staat (`taken`), met een naam (`field` `name`) en een adres (`field` `email`). De planners krijgen dan `replacement_proposed` (onderwerp het project, `detail_id` het voorstel) in plaats van `shift_signed_off`. In een keten krijgt de zzp'er boven hem een keer `replacement_proposed` (onderwerp de klus) en de planners `shift_signed_off`. Geeft `proposalId`.
- **`take_replacement(actor, voorstel)`**: Uitnodigen, door eigenaar of planner (in een keten de zzp'er boven hem), een keer (`decided`). Geeft `connectionId`, `email`, `name`, `projectId` en de shifts die nog niet begonnen zijn. Zijn ze allemaal begonnen, dan `lapsed`.
- **`decline_replacement(actor, voorstel)`**: Dit keer niet, door dezelfde mensen, een keer. Wie voorstelde krijgt `replacement_declined` (onderwerp zijn klus).
- **`lapse_replacements()`**: zet een open voorstel waarvan alle shifts begonnen zijn op `lapsed`. Voor `send-reminders`.
- **`booking_replacement_proposals(klus)`**: voor F4, de voorstellen van de ingelogde zzp'er op zijn klus, zonder `connection_id`.
- **De mails** (R.2): `planning_mail_rows` geeft ook `replacement_proposed` (aan de planners met `audience` `company`, aan de zzp'er boven hem met `worker` en zijn klus als `booking_id`) en `replacement_declined` (aan wie voorstelde, met zijn klus). Met wie afmeldt en de shifts, nooit de naam of het adres van wie hij voordraagt. De functie `decide-replacement` roept `take_replacement` en `decline_replacement` aan; `send-reminders` roept `lapse_replacements` aan; `submit-signature` mailt de `notificationIds` van de laatste handtekening. Controle N811.
- **De bel**: `replacement_proposed` en `replacement_declined` horen bij de groep Planning. Bij `replacement_proposed` staan `name` (wie afmeldt), `replacement` en `count` in `vars`. Ook bij de zzp'er boven hem in een keten (N814).
- **Lezen voor de planner** (R.4): `project_replacement_proposals(project)` geeft de open voorstellen buiten een keten, voor wie het project plant, met `connectionId` en de plekken. `booking_chain_replacement_proposals(klus)` geeft de open voorstellen van wie hij meenam, voor de zzp'er van die klus. `project_people` geeft per persoon `signatureRequestId`: het laatste verzoek aan de zzp'er om de opdrachtbevestiging te tekenen dat wacht of verlopen is, voor Herinneren. Controles N812 en N813.

## Openstaand voordat de eerste migratie draait

**Besloten op 19-12 en verwerkt**

De vier vragen die hier in 2.0 stonden, zijn beantwoord (`paginas/01-open-punten.md` hoofdstuk 5):

1. **De twee voorstellen uit DOSSIER 0.3** zijn akkoord: vraag 7, 8 en 9 staan bij het afronden altijd open, en bij vraag 13 staat de telling van de uitvragen.
2. **De termijn van de snelle route** is zes maanden, en staat in de instellingen (3.7).
3. **Een projectleider leest de vaste afspraken niet** en maakt geen uitvraag. Hij ziet wel de afspraken van een klus op zijn eigen project.
4. **Een zzp'er kan tijdens de pilot alleen een bedrijf uitnodigen dat al met Kordis werkt** (5.8).

**Van jullie, nieuw in 2.1**

Drie keuzes die wij bij het verwerken hebben gemaakt. Ze zijn klein en terug te draaien, maar jullie moeten ze kennen:

- **Een toegezegde dag in een uitvraag maakt iemand bezet voor andere bedrijven, niet voor het bedrijf dat de uitvraag stuurde** (9.1).
- **Het land van vestiging en het registratienummer wijzigt de eigenaar via een functie, niet rechtstreeks** (3.2). Daardoor past het soort nummer altijd bij het land.
- **Na het overdragen van een bedrijf wordt de oude eigenaar planner** (3.2).

**Inhoud die klaar moet zijn**

5. **`checklist_versions` 2027.1** met de dertien vragen, hun richtingen, `scope`, en de voorbeelden per sector. Geleverd door KORDIS-DOSSIER hoofdstuk 3 en 4.
6. **De soorten certificaten en de voorbeeldrollen.** KORDIS-DOSSIER 6.2 en 6.3, na jullie controle.
7. **De twee sjablonen**: de vaste afspraak en de opdrachtbevestiging. KORDIS-DOSSIER hoofdstuk 10.
8. **De landenregels voor de zes landen**, met hun controlevragen, voor M2. Alleen regels met een officiele bron gaan als bevestigd de seed in. De rest als Zelf nagaan.
9. **Het bedrag van de wettelijke grens** (5.7). Pas als het in de Staatscourant staat.
10. **De woorden bij de nieuwe statussen** in KORDIS-DESIGN 7.2: de relatie, de vaste afspraak, de uitvraag, Zelf nagaan, en de standen van een aanmelding als pilot.

**Voor de jurist**

11. **Wat er gebeurt als iemand zijn account verwijdert.** `profiles` hangt met een cascade aan het account, maar boekingen, dossiers en handtekeningen verwijzen naar het profiel en mogen niet weg: ze horen ook bij de andere partij. Verwijderen is nu dus niet mogelijk voor wie ooit een klus deed. `request-account-deletion` legt het verzoek en de bedenktijd van veertien dagen vast (3.2). Daarna haalt `process-account-deletions` weg wat alleen van de persoon is, en laat het profiel met de naam staan waar een dossier ernaar verwijst. Hoe we daarna anonimiseren en hoe lang de naam blijft staan, is een vraag voor het consult (MASTERPLAN 11.3). Gebouwd in 2.18 (migratie 0059): verwijderen kan nu ook voor wie ooit een klus deed, omdat het profiel blijft en alleen het account zacht weggaat.
12. **Hoe lang we bewaren na opzeggen.** Het schema bewaart alles en laat het leesbaar. Een bewaartermijn is er nog niet.

*Volgende documenten in de docset: KORDIS-COMPONENTS, daarna KORDIS-BOUWPLAN en KORDIS-TEKSTEN.*


### 16.11 De volgorde van het werk bij gesprekken (migratie 0110)

- **`conversation_reads_as` en `conversation_reader_org`** hebben de kosten 10000. Zonder die kosten las de database bij `my_conversations` (en dus bij het getal naast Berichten in het menu, `my_conversations_unread`, op elke pagina) elk gesprek in Kordis door de dure controle van wie het leest, voor het filter op het bedrijf: ongeveer 6 ms per gesprek, 300 ms bij 51 gesprekken, en meer met elke klant. Op de kleine server liet dat ook andere verzoeken wachten, zoals tekenen. De uitkomst is dezelfde, alleen de volgorde verandert. Controle N815.
### 16.12 Project verwijderen, voor de pilot (migratie 0111)

- **De instelling `project_delete_enabled`** (1 aan, 0 uit, te wijzigen in T9). Staat hij op 0, dan geeft `project_delete_preview` `{enabled: false}` en `delete_project_as` `disabled`. Pascal zet hem uit voor de eerste betaalde klant.
- **`project_delete_preview(project)`** voor de ingelogde eigenaar of planner (`can_delete_project_as`, anders `null`): per soort hoeveel er weggaat, met de vastgelegde dossiers en de handtekeningen apart.
- **`delete_project_as(actor, project, name)`**, alleen voor `service_role` (de functie `delete-project`). Vraagt de naam zoals hij er staat (anders `name_mismatch`). `collect_project_rows` zoekt via de vreemde sleutels alles wat aan het project hangt, ook de keten en de uitvragen van het project. Sinds 0112: in het project is `postgres` geen superuser en mag hij `session_replication_role` niet zetten. Daarom staan alleen de triggers uit van de tabellen die rijen verliezen (`alter table ... disable trigger user`, `postgres` is de eigenaar), zodat ook een vastgelegd dossier en een handtekening weggaan; de vreemde sleutels blijven aan. De rijen gaan in rondes, de bladeren eerst; een tabel die een sleutel nog vasthoudt komt de volgende ronde terug. Daarna staan de triggers weer aan. Daarna ook de meldingen en de links (`access_tokens`) die ernaar wijzen. Er blijft een regel in `audit_log` (`delete_project`, met de naam en de dagen), en het geeft de paden van de pdf's terug, die de functie uit de opslag haalt.
- **De controles** N816 tot en met N820, ook dat daarna geen enkele rij nog naar iets wijst dat weg is.

### 16.15 Een lege uitvraag (migratie 0115)

- **Leeg** is een verstuurde uitvraag zonder ontvanger die er nog in staat en zonder crewaanvraag die loopt (`new`, `viewed`, `assigned`).
- **`send_or_merge_inquiry_as`** vult alleen een open uitvraag aan die niet leeg is; anders begint hij een nieuwe.
- **`project_asks`** geeft per uitvraag `empty`, voor iedereen hetzelfde: een projectleider ziet de leveranciers niet.
- **De controle** N832.

### 16.14 Een vaste afspraak per rol (migratie 0114)

- **`standing_agreements.work_role_ids`** (`uuid[]`, standaard leeg): de werkrollen van het bedrijf waarvoor de afspraak geldt. Leeg is alle rollen, zoals tot nu toe.
- **`agreement_covers(afspraak, projectrollen)`**: waar als de afspraak geen rollen heeft, of de werkrol van elke gegeven projectrol erin staat. **`agreement_roles(afspraak)`**: de rollen met hun naam. Allebei alleen voor de database zelf.
- **`propose_standing_terms`** krijgt `p_work_roles`: alleen van de kant van het bedrijf, alleen eigen werkrollen die niet zijn gearchiveerd, ten hoogste 50. Een tegenvoorstel zonder rollen houdt ze; een nieuwe versie zonder rollen neemt die van de vorige over.
- **Waar een afspraak gekozen wordt**, alleen een die de rol dekt: `save_booking_draft`, `apply_standing_agreement`, `propose_job_terms`, de lijst op de klus (`job_view_base`), de uitvraag (`inquiry_agreements` met de rol, in `inquiry_for_recipient`) en het antwoord (`respond_to_inquiry_as_unchecked`). Persoon inhuren krijgt per afspraak `covers`: de projectrollen die hij dekt.
- **Eigen voorwaarden met een afspraak:** het antwoord mocht dat al; `project_provisional` zegt nu met `differs` dat er een afspraak voor de rol is.
- **`connection_agreements`** geeft per afspraak `work_roles`.
- **De controles** N827 tot en met N831.

### 16.13 Eén uitvraag per project (migratie 0113)

- **`send_or_merge_inquiry_as(actor, inquiry, tokens)`**, alleen voor `service_role` (de functie `send-ask`). Zonder open uitvraag (`state = 'sent'`) op het project roept hij `send_project_inquiry_as` aan, met `merged: false`. Met een open uitvraag gaat het concept erin: per regel dezelfde shift en rol, met het hoogste aantal, of een nieuwe regel (wie al gevraagd was, slaat die over); wie al in de open uitvraag staat krijgt in `skipped_items` alleen de shifts erbij (`changed`, met `addedLines`); wie nieuw is of eerder verwijderd een eigen link (`recipients`, met `linkKey` de ontvanger in het concept); een leverancier met een open aanvraag erin `add_crew_slots`, anders `request_crew` in de open uitvraag. Dezelfde controles als versturen. Het bericht en de terugkoppeldag blijven die van de open uitvraag. Het concept is daarna weg.
- **De controles** N821 tot en met N826.

### 15.x Iemand meenemen met shifts (P.23, 0097 tot en met 0099)

`set_booking_shifts` kent een ketentak: de eigenaar of planner van de onderneming van A zet de shifts van B, elk op een shift waar A met dezelfde rol op staat (anders `not_on_shift`), en zonder de controle op de rollen van de klus (0098). `crew_hire_context` geeft de toekomstige shifts van A. `project_planning` geeft `via`. `propose_shift_times` weigert voor een klus in een keten. `clear_assignment` mag de laatste shift van B leegmaken en meldt A (`shift_chain_removed`), `sign_off` meldt A (`shift_chain_signed_off`). `job_view` geeft `takenAlong`. `dossier_completion` en `dossier_view` geven `parentBookingId` aan wie aan de inhurende kant staat (`dossier_chain_parent`).

### 15.y Bevestigen na het dossier en plekken bijvragen (P.24, 0101)

`booking_dossier_done(booking)` is waar als de klus, of bij een meegenomene de klus van wie hem meenam (`chain_parent_of`), een dossier heeft dat niet is ingetrokken en een uitkomst heeft. *Sinds 0109 (R.1) geldt de regel van 16.10: vastgelegd en door allebei getekend. Sinds 0139 (O.51) is het wachten weg: zie 16.10.* `assignment_waits_dossier(assignment)` is waar voor een plek van een klus die een plek houdt, niet uitgenodigd of aangevraagd is, en waarvan dat dossier er nog niet is. Allebei zonder rechten voor de rollen van de app.

`confirm_planning` bevestigt alleen de plekken die niet wachten, telt de klussen die wachten (`waitingDossier`) en meldt alleen wie bevestigd is. Het geeft `{code, waitingDossier, notificationIds}`. `project_planning` geeft per persoon `waitingDossier`, waar als hij wacht en nog niet bevestigd is.

`add_crew_slots(actor, request, slots)` is voor de functie `add-crew-slots`, alleen voor `service_role`. Het vraagt een eigenaar of planner van het bedrijf, een aanvraag op nieuw, gezien of beantwoord (anders `closed`), shifts van hetzelfde project dat open is, een actieve relatie en een leverancier met Crew leveren aan. Tussen 1 en 100 per regel, geen shift die al begon, ten hoogste 500 plekken in de aanvraag. Het zet de plekken met de prijs van de afspraak en de plekken van crew op aangevraagd, zet beantwoord terug op gezien en meldt `crew_request_more` aan de leverancier, met wie vroeg als `detail_id`. `crew_request_mail_rows_without_jobs` geeft bij die soort de naam van wie vroeg. De controles N741 tot en met N744.
