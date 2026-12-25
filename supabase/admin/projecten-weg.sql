-- Alle projecten weg, met alles wat eraan hangt (25-12). Voor een nieuw project vanaf nul.
--
-- Weg: projecten, hun dagen, shifts, rollen en plekken, klussen, voorstellen op een klus, dossiers met hun
-- documenten en handtekeningen, chats van projecten, crewaanvragen, uitvragen met hun antwoorden, alle
-- meldingen, en de links in mails van klussen en uitvragen. Blijft: de accounts en hun bedrijven, het netwerk,
-- de vaste afspraken met hun handtekeningen, de paspoorten, de eigen voorwaarden, Onze rollen, de
-- beschikbaarheid, de agenda's, de vaste gegevens van Kordis en de logboeken.
--
-- Een vastgelegd dossier en een handtekening zijn verzegeld. Daarom staan de triggers alleen tijdens deze
-- transactie uit (session_replication_role = replica), net als in schoon-begin.sql.
--
-- Plak dit in Supabase, SQL Editor, en klik op Run. Onderaan staat per tabel hoeveel er weg is.
-- Een tweede keer doet niets. De pdf's in de opslag (de bucket documents) haal je apart weg in Supabase,
-- Storage: wat bij een weggehaald document hoort, wordt nergens meer gelezen.

begin;
set local session_replication_role = replica;

create temp table gone (tbl regclass not null, id uuid not null, primary key (tbl, id)) on commit drop;

insert into gone select 'public.projects'::regclass, id from projects on conflict do nothing;
insert into gone select 'public.bookings'::regclass, id from bookings on conflict do nothing;
insert into gone select 'public.inquiries'::regclass, id from inquiries on conflict do nothing;
insert into gone select 'public.notifications'::regclass, id from notifications on conflict do nothing;

do $$
declare r record; n bigint; added bigint;
begin
  loop
    added := 0;
    for r in
      select c.conrelid::regclass as child, a.attname as col, c.confrelid::regclass as parent
        from pg_constraint c join pg_class k on k.oid = c.conrelid join pg_namespace s on s.oid = k.relnamespace
        join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
       where c.contype = 'f' and cardinality(c.conkey) = 1 and s.nspname = 'public' and a.atttypid = 'uuid'::regtype
         and exists (select 1 from pg_attribute i where i.attrelid = c.conrelid and i.attname = 'id' and not i.attisdropped and i.atttypid = 'uuid'::regtype)
    loop
      execute format('insert into gone select %L::regclass, t.id from %s t join gone g on g.tbl = %L::regclass and g.id = t.%I on conflict do nothing',
                     r.child, r.child, r.parent, r.col);
      get diagnostics n = row_count; added := added + n;
    end loop;
    exit when added = 0;
  end loop;
end $$;

-- Tabellen zonder eigen id: de rijen die naar iets verwijzen dat weggaat.
do $$
declare r record;
begin
  for r in
    select c.conrelid::regclass as child, a.attname as col, c.confrelid::regclass as parent
      from pg_constraint c join pg_class k on k.oid = c.conrelid join pg_namespace s on s.oid = k.relnamespace
      join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
     where c.contype = 'f' and cardinality(c.conkey) = 1 and s.nspname = 'public' and a.atttypid = 'uuid'::regtype
       and not exists (select 1 from pg_attribute i where i.attrelid = c.conrelid and i.attname = 'id' and not i.attisdropped and i.atttypid = 'uuid'::regtype)
  loop
    execute format('delete from %s where %I in (select id from gone where tbl = %L::regclass)', r.child, r.col, r.parent);
  end loop;
end $$;

-- De rijen zelf.
do $$
declare r record;
begin
  for r in select distinct tbl from gone where tbl <> 'auth.users'::regclass loop
    execute format('delete from %s where id in (select id from gone where tbl = %L::regclass)', r.tbl, r.tbl);
  end loop;
end $$;

delete from access_tokens where purpose in ('booking_invite', 'inquiry')
   or (purpose = 'signature' and not exists (select 1 from signature_requests s where s.id = access_tokens.subject_id));

select tbl::text as tabel, count(*) as weg from gone group by tbl order by 1;
commit;
