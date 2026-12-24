-- Een schone start in het project (24-12): weg zijn alle projecten en alles wat een opdrachtgever en een
-- zzp'er afspraken, en de accounts van de test in Playwright (e2e-...@kordis-proef.invalid).
--
-- Weg: projecten, rollen, klussen, voorstellen voor afspraken, vaste afspraken, dossiers, documenten,
-- handtekeningen, chats van projecten, uitvragen, meldingen, de links in mails van klussen en handtekeningen,
-- en de testmails. Blijft: de accounts en hun bedrijven, de paspoorten, de eigen voorwaarden, Onze rollen,
-- de beschikbaarheid, het netwerk tussen de accounts die blijven, de vaste gegevens van Kordis en de
-- logboeken. Het auditlogboek blijft heel.
--
-- Een vastgelegd dossier en een handtekening zijn verzegeld. Daarom staan de triggers alleen tijdens deze
-- transactie uit (session_replication_role = replica), net als in e2e-opruimen.sql.
--
-- Plak dit in Supabase, SQL Editor, en klik op Run. Onderaan staat per tabel hoeveel er weg is.
-- Een tweede keer doet niets. De pdf's in de opslag (de buckets documents en exports) haal je apart weg
-- in Supabase, Storage: wat bij een weggehaald document of een export hoort, wordt nergens meer gelezen.

begin;
set local session_replication_role = replica;

create temp table gone (tbl regclass not null, id uuid not null, primary key (tbl, id)) on commit drop;

insert into gone select 'auth.users'::regclass, u.id from auth.users u where lower(u.email) like 'e2e-%@kordis-proef.invalid';
insert into gone select 'public.profiles'::regclass, p.id from profiles p join gone g on g.tbl = 'auth.users'::regclass and g.id = p.id;
insert into gone select distinct 'public.organizations'::regclass, m.org_id
  from org_members m join gone g on g.tbl = 'public.profiles'::regclass and g.id = m.profile_id
 where not exists (select 1 from org_members x where x.org_id = m.org_id
                    and x.profile_id not in (select id from gone where tbl = 'public.profiles'::regclass));

insert into gone select 'public.projects'::regclass, id from projects on conflict do nothing;
insert into gone select 'public.bookings'::regclass, id from bookings on conflict do nothing;
insert into gone select 'public.dossiers'::regclass, id from dossiers on conflict do nothing;
insert into gone select 'public.documents'::regclass, id from documents on conflict do nothing;
insert into gone select 'public.standing_agreements'::regclass, id from standing_agreements on conflict do nothing;
insert into gone select 'public.signature_requests'::regclass, id from signature_requests on conflict do nothing;
insert into gone select 'public.signatures'::regclass, id from signatures on conflict do nothing;
insert into gone select 'public.terms_proposals'::regclass, id from terms_proposals on conflict do nothing;
insert into gone select 'public.conversations'::regclass, id from conversations on conflict do nothing;
insert into gone select 'public.notifications'::regclass, id from notifications on conflict do nothing;
insert into gone select 'public.inquiries'::regclass, id from inquiries on conflict do nothing;
insert into gone select 'public.terms_sets'::regclass, t.id from terms_sets t
 where not exists (select 1 from own_terms o where o.terms_set_id = t.id) on conflict do nothing;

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

delete from access_tokens where lower(email) like 'e2e-%@kordis-proef.invalid' or purpose in ('booking_invite', 'signature');
delete from mail_log where lower(to_email) like 'e2e-%@kordis-proef.invalid';
delete from test_mails;

-- De accounts van de test, met de triggers weer aan, zodat Supabase zijn eigen tabellen van inloggen meeneemt.
set local session_replication_role = origin;
delete from auth.users where id in (select id from gone where tbl = 'auth.users'::regclass);

select tbl::text as tabel, count(*) as weg from gone group by tbl order by 1;
commit;
