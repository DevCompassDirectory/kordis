# CORE V3 — Werk-paspoort als fundament, planning als module

**Datum:** 12 augustus 2026
**Status:** SOURCE OF TRUTH voor strategie & bouwvolgorde — vervangt §1 (uitgangspunten) en §4 (bouwvolgorde) van PLANVENT-CORE-V2. Het datamodel (§5) en de filestructuur (§6) van V2 blijven gelden met de delta's in dit document.

---

## 1. De omslag in één beeld

**Was (V2):**
```
CORE = boekingsloop (project → uitnodigen → reageren → bevestigen → agenda)
MODULE = compliance/inhuurdossier (later)
```

**Wordt (V3):**
```
CORE = identiteit + werk-paspoort + boeking + dossier + agenda
MODULES = planning (het Planvent-idee) · buitenland · uren · crew-providers · …
```

De **boeking** is het gedeelde atoom: "organisatie X huurt persoon Y in voor periode Z tegen tarief T". Het dossier maakt die boeking *compliant*, de agenda maakt hem *zichtbaar*, en de planningsmodule maakt er later *projecten met dagen, shifts en teams* van. Voca bewijst het patroon (opdracht + compliance + agenda in één); wij doen het voor de eventsector en bouwen er de planning bovenop die Voca niet heeft.

## 2. Waarom dit de juiste volgorde is

1. **Geld en urgentie eerst.** Het dossier-product heeft een wettelijke deadline (1-1-2027) en is in weken te bouwen; de planningsmodule heeft geen deadline en kost maanden. Omzet in Q4 2026 financiert de rest.
2. **Het netwerk wordt gezaaid vóór de planning er is.** Elke zzp'er die via een dossier binnenkomt heeft straks al een profiel, certificaten, beschikbaarheid en een agenda — precies wat Planvent's boekingsloop nodig heeft om niet koud te starten. Het cold-start-probleem van V2 lost zichzelf op.
3. **Zelfde klant, zelfde verkoop.** De bedrijven die Inhuurdossier kopen zijn exact de bedrijven die later teamplanning willen. De planningsmodule wordt een upsell in een bestaande relatie in plaats van een nieuwe verkoop.
4. **Het datamodel was er al klaar voor.** De V2-kern (organizations, profiles, org_members, project_members) is óók de kern van het dossier-product. We bouwen niets weg.
5. **Anti-disintermediatie zit nu in de kern.** Ook de tiende boeking van dezelfde zzp'er heeft een dossier nodig — de reden om in de tool te blijven zit in het fundament, niet in een module.

## 3. Wat de CORE precies is

| Kernonderdeel | Inhoud |
|---|---|
| **Identiteit** | organizations, profiles, org_members — ongewijzigd uit V2 §5.2 |
| **Werk-paspoort** (zzp'er, gratis) | ondernemers-intake (jaarlijks), certificaten met vervaldatum + reminders, verzekeringen, A1's/buitenlanddocumenten, KvK/btw-verificatie. Eén keer bijhouden, zichtbaar voor elke opdrachtgever (met toestemming per document) |
| **Boeking** | wie × functieprofiel × periode × tarief × werklocatie(land). Technisch: `project_members` + een lichtgewicht auto-aangemaakt `projects`-record (naam + periode) zodat de planningsmodule er later naadloos op aansluit |
| **Dossier** | rol-checklist (versie-vast) → risico-indicatie → opdrachtbevestiging genereren → digitaal ondertekenen (eigen SES: hash + e-mailverificatie + tijdstempel + IP) → audit trail → PDF-export conform Handleiding bedrijfsbezoeken |
| **Agenda** | bevestigde boekingen verschijnen in de agenda van zzp'er én opdrachtgever; beschikbaarheid (regels + blokkades); iCal-feed. Query op boekingen — geen aparte agenda-tabel (V2-besluit blijft) |
| **Documenten & ondertekenen** | eigen PDF's uploaden, koppelen aan dossier, laten ondertekenen |
| **Notificaties + billing** | zoals V2 (§5.4, §5.8); Stripe met pilotcodes |

### Datamodel-delta t.o.v. V2 (nieuwe tabellen)

```sql
role_profiles            -- functieprofielen: naam, sector, vereiste certificaat-types,
                         --   gekoppelde checklist-versie (basis: fairPACCT Opdracht Kompas + sectorakkoord)
checklist_versions       -- vragenlijsten, versie-vast (vraag, toelichting, goed-antwoord, weging)
booking_checklists       -- ingevulde checklist per boeking: antwoorden, uitkomst, beoordelaar, tijdstempel
certificate_types        -- heftruck, VCA, NEN-rigging, BHV, IPAF, …
profile_certificates     -- upload + geldig_tot + status, reminders
signature_requests       -- document, ondertekenaar, token, status
signatures               -- hash, e-mail-verificatie, tijdstempel, IP (bewijsblad)
country_rules            -- land × soort werkende × activiteit → vereist item, wie regelt,
                         --   dagen vooraf, portaal-URL, bron-URL, versie, laatst_gecontroleerd
booking_country_items    -- afgeleide checklist per boeking + upload-slots + status
intake_versions / profile_intakes  -- jaarlijkse ondernemers-intake, versie-vast
```

`project_shifts`, `project_days`, planning-views, response-flows: **ongewijzigd gepland, maar verschoven naar de planningsmodule.**

## 4. De modules (in volgorde)

| # | Module | Wat | Wanneer |
|---|---|---|---|
| 1 | **Buitenland** | landenregels-engine (BE/DE/FR/AT/CH/VK), checklists per boeking, termijn-reminders | Bij launch of vlak erna — differentiator |
| 2 | **Planning** (= het Planvent-idee) | projecten met dagen & shifts, TeamBuildPage, uitnodigen/reageren/bevestigen, planningsoverzicht, conflicten | Na dossier-tractie (2027), verkocht als upsell aan bestaande klanten |
| 3 | **Crew-providers** | provider-organisaties, crew toewijzen, keten-dossiers | In de planningsmodule-fase |
| 4 | **Uren** | registratie op shifts, accorderen | Na planning |
| 5+ | Rapportages, chat, reviews, materialen, logistiek/tijdslots | Backlog V2 §3.12 blijft de volgorde | — |

## 5. Nieuwe bouwvolgorde

| Fase | Inhoud | Klaar wanneer |
|---|---|---|
| **M0** | Repo + Supabase + core (identity, auth, ui, layouts) + Stripe/pilotcodes — identiek aan V2-M0/M1, zelfde filestructuur | Registreren → betalen → in de app |
| **M1** | Werk-paspoort: zzp-onboarding (gratis), intake, certificaten + reminders, KvK-verificatie | Zzp'er heeft compleet paspoort |
| **M2** | Boeking + dossier: functieprofielen, checklist-engine (versie-vast), risico-indicatie, opdrachtbevestiging-generator, eigen ondertekening, audit trail, PDF-export | De demo-flow werkt echt |
| **M3** | Agenda: boekingen in beide agenda's, beschikbaarheid, iCal-feed. Documenten-upload + ondertekenen van eigen PDF's | Boeking → agenda → externe agenda |
| **M4** | Buitenland-module (6 landen) + marketing/learn + polish | **🚀 LAUNCH Inhuurdossier — ruim vóór 1-1-2027** |
| **M5** | Verkopen, brancheorganisatie-deal, itereren op feedback. Parallel: planningsmodule ontwerpen met klantinput | €5k+ MRR of 50+ klanten als go-signaal |
| **M6+** | Planningsmodule bouwen op de bestaande kern (V2 M3–M7 grotendeels herbruikbaar als spec) | Planvent bestaat — als module |

## 6. Branding & pricing

- **Nu:** lanceren onder één naam (werktitel Inhuurdossier; definitieve naam kiezen die later ook planning dekt — het merk moet niet "dossier" schreeuwen als er straks planning bij zit).
- **Zzp'ers: altijd gratis** (werk-paspoort + agenda + ondertekenen). Zij zijn het netwerk.
- **Opdrachtgevers: €50/mnd ex btw** (jaarplan €500) voor de dossier-kern; strippenkaart (10 dossiers/€75) als instap voor incidentele inhuurders.
- **Planningsmodule later: +€40–50/mnd** als add-on — daarmee groeit ARPA richting €90–100 zonder nieuwe klanten te hoeven winnen (dit verdubbelt grofweg het omzetplafond uit de potentie-analyse).

## 7. Bewaking (aangevuld op V2 §9)

1. Eén codebase, één schema, één deploy — "planning als module" betekent entitlement-vlaggen, geen tweede app.
2. Niets van de planningsmodule bouwen vóór het go-signaal in M5 — hoe verleidelijk ook.
3. Elke boeking krijgt een dossier — features die dossiers optioneel maken zijn verboden terrein.
4. Checklists, intakes en landenregels zijn altijd versie-vast; dossiers verwijzen naar de versie.
5. V2 blijft het technische naslagwerk (datamodel, filestructuur, conventies); dít document bepaalt wat wanneer gebouwd wordt.
