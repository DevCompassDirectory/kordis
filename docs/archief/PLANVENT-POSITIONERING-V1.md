# Planvent — Positionering & Concurrentie-analyse

**Datum:** 12 augustus 2026
**Status:** Strategienotitie, aanvulling op PLANVENT-CORE-V2.md
**Bron:** webonderzoek augustus 2026 (Rentman, CrewPlanner, LASSO, Beeple, L1NDA, Nostradamus, Shiftbase, Yesplan, Odoo, Voyage Control, Festivalpoort, FestivalPro, Lennd, OnePlan)

---

## 1. Werkt dit zoals Odoo?

**Ja in filosofie, nee in uitvoering — en dat is precies goed.**

Wat Planvent van Odoo overneemt (en al in CORE-V2 zit):

- Eén gedeeld kern-datamodel (organisatie, persoon, project, tijdlijn) waar elke module op leest en schrijft. Bij Odoo is dát de reden dat je klein kunt starten en kunt uitbreiden zonder migratie.
- Modules als uitbreidingen op die kern, niet als losse systemen.

Wat Planvent bewust NIET van Odoo overneemt:

- **Geen plugin-framework.** Odoo's grootste pijn (upgrade-breuk, "onzichtbare lagen magie", debugging-hel) komt uit hun module-overerving-systeem. Voor Planvent geldt: modulair = modulaire UX + modulaire billing (entitlement-vlaggen per abonnement), maar één codebase en één schema. Zo hebben wij het gedefinieerd in CORE-V2 §1.
- **Geen per-app pricing.** Odoo zelf is daar in ~2023 vanaf gestapt (nu: 1 app gratis als lokkertje, daarna één prijs voor álles). Les: houd de prijzen simpel (huidige 3 plannen), en gebruik eventueel later één gratis module als acquisitie-wig (bijv. de freelancer-agenda — die is al gratis).
- **Geen generiek platform.** Odoo's zwakte is dat het alles half doet en implementatiepartners nodig heeft. Planvent blijft een opinionated verticaal product: evenementen-crew, Nederlandse markt, werkt out-of-the-box.

## 2. Concurrentieveld — waar de gaten zitten

| | Cross-company freelancer-profiel | Crew-provider keten (onderaanneming) | Tarief-onderhandeling op uitnodiging |
|---|---|---|---|
| Rentman (NL) | ❌ profiel per workspace | ❌ (subhire = alleen materiaal) | ❌ |
| CrewPlanner (BE) | ❌ | 🟡 leveranciers-netwerk voor tekorten | ❌ |
| LASSO (US) | ✅ marketplace (US-only, payroll-model) | 🟡 | ❌ |
| Beeple / Shiftbase / Nostradamus | ❌ | ❌ | ❌ |
| L1NDA Connect (NL, horeca) | ✅ (alleen horeca-shifts) | ❌ | ❌ |
| **Planvent** | **✅** | **✅** | **✅** |

**Niemand in NL/BE combineert de drie.** Onderhandeling op uitnodigingen doet zelfs wereldwijd niemand van deze partijen. Dit is de verdedigbare kern.

### Per concurrent, wat Planvent beter doet

**Rentman** (de incumbent in NL eventproductie): materiaal-first, crew is bijzaak. Een freelancer die voor 5 Rentman-klanten werkt heeft 5 losse accounts en 5 agenda's. Gebruikersklachten: steile leercurve, per-planner-licenties worden duur, prijzen alleen op aanvraag. → Planvent wint op: **één profiel + één agenda voor de freelancer over alle opdrachtgevers heen**, eenvoud, transparante prijzen. Niet met Rentman concurreren op verhuur-voorraadbeheer — dat is hun thuisbasis.

**CrewPlanner**: sterk in compliance-zware flexpools (contracten, payroll) voor uitzenders/agencies. → Planvent is voor **projectmatig boeken van zelfstandige zzp'ers en providers**, niet payroll. Wel serieus nemen: hun leveranciers-netwerk is het dichtst bij ons provider-model; zij kunnen deze kant op bewegen.

**LASSO**: bewijst dat het marketplace-model werkt, maar is enterprise-geprijsd, US-only, en gebruikers klagen over "te veel klikken" en trage onboarding. → Onze "paar klikken"-onboarding en mobile-first zijn geen nice-to-have maar het wapen.

### Drie strategische lessen

1. **De freelancer-ervaring ís het netwerkeffect.** Elke freelancer met één goed gevuld profiel + agenda maakt Planvent waardevoller voor elke volgende opdrachtgever. De gratis freelancer-kant maximaal frictieloos houden (de tokenlink-flow uit CORE-V2 §8 is hiervoor cruciaal).
2. **Simpel blijven is positionering, geen smaak.** De nummer-één klacht bij álle concurrenten is complexiteit. Elke module die we toevoegen moet de kern-flow simpel laten.
3. **NL zzp-compliance als moat.** Handhaving schijnzelfstandigheid (wet DBA) loopt sinds 2025; geen enkele internationale speler ondersteunt dit. Toekomstige module: modelovereenkomsten/opdrachtbevestiging per boeking + audit trail. Op de backlog gezet.

## 3. "Evenement vanaf nul" — leveranciers-tijdslots & materieel

### Is er markt?

Ja, en hij is opvallend leeg. Tijdslots voor leveranciers bij op-/afbouw worden vandaag gedaan door: **Voyage Control** ("OpenTable voor vrachtwagens" — enterprise, beurzen, o.a. Jaarbeurs), **Festivalpoort** (Rotterdams *dienstverleningsbedrijf* met verkeersregelaars + registratie-app, o.a. Lowlands en Dutch GP), en verder... Excel. Er is geen betaalbare self-service SaaS die leveranciers-slots koppelt aan de productieplanning én de crewplanning van het event. Zelfde geldt voor materieel-per-tijdslot vanuit de **organisator** gezien ("2 heftrucks + 1 hoogwerker dinsdag 08:00–14:00, gedeeld over leveranciers"): Rentman/Current RMS plannen materiaal dat je *bezit* (verhuurderskant), niemand plant materieel dat je *nodig hebt*.

### Past het als module?

Ja — en het is geen toeval maar een gevolg van de CORE-V2-keuzes:

- **Project is de aggregate root** met een tijdlijn (project_days). De op-/afbouwtijdlijn bestaat al.
- **Leverancier = organisatie** — past in `organizations` + het bestaande uitnodig/bevestig-patroon (uitnodiging → leverancier kiest/bevestigt slot → notificatie → in ieders agenda). Dezelfde loop, andere inhoud.
- **Nieuwe concepten worden eigen tabellen, géén verbouwing van bestaande:**

```
project_slots            -- tijdslot op de projecttijdlijn (gate/dock/zone)
  id, project_id, project_day_id, zone, starts_at, ends_at,
  supplier_org_id / supplier_contact, status, vehicle_info, notes

project_resources        -- benodigd materieel met capaciteit
  id, project_id, resource_type (heftruck, hoogwerker, …),
  quantity, date, start_time, end_time, supplier/eigen

slot_resource_claims     -- slot claimt capaciteit (leverancier X krijgt 1 heftruck bij lossen)
  slot_id, resource_id, quantity
```

- `member_kind` kan later een `supplier`-waarde krijgen als leveranciers ook in de teamweergave moeten verschijnen; enum-uitbreiding is triviaal.

**Maakt het de app omslachtig?** Nee, mits twee regels gelden: (1) het wordt een aparte module (`modules/logistics/`) achter een entitlement — een opdrachtgever die alleen crew plant ziet er niets van; (2) we bouwen het pas na de pilot en ontwerpen de tabellen pas dan definitief (CORE-V2 regel §9.1). Er hoeft nu **niets** voor gebouwd of aangepast te worden — het huidige schema is er al geschikt voor. Dat is de test die bewijst dat het datamodel klopt.

### Roadmap-plaatsing

Backlog §3.12 aangevuld: **"Logistiek: leveranciers-tijdslots + materieelcapaciteit bij op-/afbouw"** — positie direct na Uren en Documenten te overwegen zodra pilotfeedback er is, want het opent een tweede doelgroep (organisatoren/festivals) op dezelfde kern.

---

## Bronnen (selectie)

- Rentman: rentman.io/pricing · support.rentman.io (crew availability) · capterra.com/p/144616/Rentman
- CrewPlanner: crewplanner.com/en/features · crewplanner.com/en/pricing
- LASSO: lasso.io/crew-marketplace · capterra.com/p/229153/LASSO/reviews
- L1NDA Connect: l1nda.com · emerce.nl (marktplaats flexwerkers)
- Odoo: thecfoclub.com/tools/odoo-pricing · dev.to "Odoo Core and the Cost of Reinventing Everything" · rootstack.com (modular architecture)
- Tijdslots: voyagecontrol.com · jaarbeurs.nl/bereikbaarheid/logistiek · festivalpoort.nl · goramp.com/time-slot-management
- Venue/event tools: yesplan.be · festivalpro.com · lenndapp.com · oneplan.io
