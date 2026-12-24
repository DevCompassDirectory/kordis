-- Ruimt op wat de test in Playwright (npm run e2e, stap 2.19) in het project achterliet: alles van elk
-- account met een adres van de vorm e2e-...@kordis-proef.invalid. Andere accounts, ook test-04, blijven.
-- De bestanden haalt de test zelf al weg na elke run (e2e/support/cleanup.ts).
--
-- Een vastgelegd dossier en een handtekening zijn verzegeld: de app kan ze niet weghalen. Dit script zet
-- daarom voor de duur van de transactie de triggers uit (session_replication_role = replica) en zoekt
-- zelf via de verwijzingen wat bij die accounts hoort. Zo'n bedrijf gaat alleen weg als er niemand anders
-- lid van is.
--
-- Plak dit in Supabase, SQL Editor, en klik op Run. Onderaan staat per tabel hoeveel er weg is.
-- Een tweede keer doet niets.

begin;
set local session_replication_role = replica;

create temp table e2e_gone (tbl regclass not null, id uuid not null, primary key (tbl, id)) on commit drop;

-- De accounts van de test, en hun bedrijven waar niemand anders lid van is.
insert into e2e_gone
select 'auth.users'::regclass, u.id from auth.users u where lower(u.email) like 'e2e-%@kordis-proef.invalid';
insert into e2e_gone
select 'public.profiles'::regclass, p.id from profiles p join e2e_gone g on g.tbl = 'auth.users'::regclass and g.id = p.id;
insert into e2e_gone
select distinct 'public.organizations'::regclass, m.org_id
  from org_members m join e2e_gone g on g.tbl = 'public.profiles'::regclass and g.id = m.profile_id
 where not exists (select 1 from org_members x
                    where x.org_id = m.org_id
                      and x.profile_id not in (select id from e2e_gone where tbl = 'public.profiles'::regclass));

-- Wat daarnaar verwijst, en wat daar weer naar verwijst, tot er niets meer bij komt.
do $$
declare
  r record;
  n bigint;
  added bigint;
begin
  loop
    added := 0;
    for r in
      select c.conrelid::regclass as child, a.attname as col, c.confrelid::regclass as parent
        from pg_constraint c
        join pg_class k on k.oid = c.conrelid
        join pg_namespace s on s.oid = k.relnamespace
        join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
       where c.contype = 'f' and cardinality(c.conkey) = 1 and s.nspname = 'public' and a.atttypid = 'uuid'::regtype
         and exists (select 1 from pg_attribute i
                      where i.attrelid = c.conrelid and i.attname = 'id' and not i.attisdropped
                        and i.atttypid = 'uuid'::regtype)
    loop
      execute format(
        'insert into e2e_gone select %L::regclass, t.id from %s t
           join e2e_gone g on g.tbl = %L::regclass and g.id = t.%I
         on conflict do nothing', r.child, r.child, r.parent, r.col);
      get diagnostics n = row_count;
      added := added + n;
    end loop;
    exit when added = 0;
  end loop;
end;
$$;

-- Tabellen zonder eigen id: de rijen die naar iets van de test verwijzen.
do $$
declare
  r record;
begin
  for r in
    select c.conrelid::regclass as child, a.attname as col, c.confrelid::regclass as parent
      from pg_constraint c
      join pg_class k on k.oid = c.conrelid
      join pg_namespace s on s.oid = k.relnamespace
      join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
     where c.contype = 'f' and cardinality(c.conkey) = 1 and s.nspname = 'public' and a.atttypid = 'uuid'::regtype
       and not exists (select 1 from pg_attribute i
                        where i.attrelid = c.conrelid and i.attname = 'id' and not i.attisdropped
                          and i.atttypid = 'uuid'::regtype)
  loop
    execute format('delete from %s where %I in (select id from e2e_gone where tbl = %L::regclass)', r.child, r.col, r.parent);
  end loop;
end;
$$;

-- De rijen zelf, het logboek ervan, en wat alleen het adres kent.
do $$
declare
  r record;
begin
  for r in select distinct tbl from e2e_gone where tbl <> 'auth.users'::regclass loop
    execute format('delete from %s where id in (select id from e2e_gone where tbl = %L::regclass)', r.tbl, r.tbl);
  end loop;
end;
$$;
delete from audit_log where record_id in (select id from e2e_gone);
delete from access_tokens where lower(email) like 'e2e-%@kordis-proef.invalid';
delete from mail_log where lower(to_email) like 'e2e-%@kordis-proef.invalid';
delete from test_mails where lower(to_email) like 'e2e-%@kordis-proef.invalid';

-- De accounts zelf, met de triggers weer aan, zodat Supabase zijn eigen tabellen van inloggen meeneemt.
set local session_replication_role = origin;
delete from auth.users where id in (select id from e2e_gone where tbl = 'auth.users'::regclass);

select tbl::text as tabel, count(*) as weg from e2e_gone group by tbl order by 1;
commit;
