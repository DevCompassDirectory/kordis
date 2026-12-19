-- De controle na elke migratie (BOUWPLAN 4.3): hoeveel tabellen er zijn, en hoeveel zonder beveiliging per rij.
-- De uitkomst is 64 en 0, tot er een tabel bijkomt. Een tabel zonder beveiliging is een fout.
select count(*) as tables,
       count(*) filter (where not c.relrowsecurity) as without_rls
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r';
