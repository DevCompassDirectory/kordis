# SQL uit de voorbereiding

**Archief sinds stap F.3 (19-12-2026).** De bron is nu `supabase/migrations/`, de test staat in `supabase/tests/` en draait met `npm run db:test` (ARCHITECTUUR 3.13). Wijzig hier niets meer: een wijziging is een nieuwe migratie.

Dit is het schema van KORDIS-DATABASE 2.1 met de aanvulling uit KORDIS-ARCHITECTUUR hoofdstuk 4, zoals het is getest op PostgreSQL 16: 206 controles, 206 goed, 64 tabellen, geen zonder beveiliging.

Bij stap F.3 worden dit de migraties in `supabase/migrations/`:

| Bestand hier | Wordt |
|---|---|
| `01_tables.sql` | `0001_tables` |
| `02_functions.sql` | `0002_functions` |
| `03_policies.sql` | `0003_policies` en `0004_settings`. De instellingen staan onderaan dit bestand en gaan naar een eigen migratie |
| `05_additions.sql` | `0005_additions` |

Niet voor Supabase:

| Bestand | Waarvoor |
|---|---|
| `00_shims.sql` | bootst na wat Supabase zelf al heeft (de rollen, `auth.uid()` en dergelijke), zodat de test op een kale PostgreSQL draait. Nooit naar Supabase sturen |
| `04_test.sql` | de test van 206 controles, als zeven personen |
| `99_mutatie.sql` | maakt met opzet een fout, om te bewijzen dat de test hem vangt |
| `run.sh` | bouwt een lege database op en draait de bestanden in volgorde. De paden erin zijn die van de werkruimte waar het is gemaakt en moeten worden aangepast |

De volgorde van de test: `00_shims`, `01_tables`, `02_functions`, `03_policies`, `05_additions`, `04_test`.

Lees een bestand voor je het splitst of naar Supabase stuurt. Wat hier staat is getest op PostgreSQL 16 met nagebootste rollen, niet op Supabase zelf.
