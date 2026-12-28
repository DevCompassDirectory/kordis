-- Project verwijderen, voor de pilot (ARCHITECTUUR 3.141). Een project gaat helemaal weg, met alles wat eraan
-- hangt: klussen, ook die in de keten, dossiers (ook vastgelegde), documenten met hun handtekeningen, shifts,
-- uitvragen, crewaanvragen, chats en berichten, meldingen en de links in mails. Blijft: accounts, bedrijven, het
-- netwerk, vaste afspraken, paspoorten, de logboeken. Alleen de eigenaar en de planner, en alleen zolang de
-- instelling project_delete_enabled op 1 staat. Pascal zet hem op 0 voor de eerste betaalde klant
-- (ACTIES-PASCAL); dan weigert de database het, en de knop verdwijnt.

insert into app_settings (key, value, description, min_value, max_value, editable)
values ('project_delete_enabled', '1'::jsonb,
        'Een project met alles wat eraan hangt verwijderen (1 aan, 0 uit). Uit voor de eerste betaalde klant.', 0, 1, true)
on conflict (key) do nothing;

-- Whoever may delete: an active owner or planner of the company of the project.
create or replace function can_delete_project_as(p_actor uuid, p_project uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from projects p join org_members m on m.org_id = p.org_id
     where p.id = p_project and m.profile_id = p_actor and m.is_active and m.role in ('owner', 'planner'))
$$;

-- Everything that goes with a project: the project, then every row that points at a row that goes, through the
-- foreign keys, until nothing new comes. In a temp table delete_set (tbl, id).
create or replace function collect_project_rows(p_project uuid)
returns void language plpgsql security definer set search_path = public as $$
declare r record; n bigint; added bigint;
begin
  create temp table if not exists delete_set (tbl regclass not null, id uuid not null, primary key (tbl, id)) on commit drop;
  truncate delete_set;
  insert into delete_set values ('public.projects'::regclass, p_project);
  insert into delete_set select 'public.inquiries'::regclass, id from inquiries where project_id = p_project on conflict do nothing;
  loop
    added := 0;
    for r in
      select c.conrelid::regclass as child, a.attname as col, c.confrelid::regclass as parent
        from pg_constraint c join pg_class k on k.oid = c.conrelid join pg_namespace s on s.oid = k.relnamespace
        join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
       where c.contype = 'f' and cardinality(c.conkey) = 1 and s.nspname = 'public' and a.atttypid = 'uuid'::regtype
         and exists (select 1 from pg_attribute i where i.attrelid = c.conrelid and i.attname = 'id' and not i.attisdropped and i.atttypid = 'uuid'::regtype)
    loop
      execute format('insert into delete_set select %L::regclass, t.id from %s t join delete_set g on g.tbl = %L::regclass and g.id = t.%I on conflict do nothing',
                     r.child, r.child, r.parent, r.col);
      get diagnostics n = row_count; added := added + n;
    end loop;
    exit when added = 0;
  end loop;
end $$;

-- What the window shows before deleting (E4, ARCHITECTUUR 3.141): whether it can, and how many of each go.
create or replace function project_delete_preview(p_project uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  cnt jsonb;
begin
  if me is null or not can_delete_project_as(me, p_project) then return null; end if;
  if (select (value #>> '{}')::integer from app_settings where key = 'project_delete_enabled') is distinct from 1 then
    return jsonb_build_object('enabled', false);
  end if;
  perform collect_project_rows(p_project);
  select jsonb_build_object(
    'bookings', (select count(*) from delete_set where tbl = 'public.bookings'::regclass),
    'dossiers', (select count(*) from delete_set where tbl = 'public.dossiers'::regclass),
    'lockedDossiers', (select count(*) from dossiers d join delete_set g on g.tbl = 'public.dossiers'::regclass and g.id = d.id where d.state <> 'draft'),
    'documents', (select count(*) from delete_set where tbl = 'public.documents'::regclass),
    'signatures', (select count(*) from signatures s join delete_set g on g.tbl = 'public.signature_requests'::regclass and g.id = s.signature_request_id),
    'shifts', (select count(*) from delete_set where tbl = 'public.shifts'::regclass),
    'inquiries', (select count(*) from delete_set where tbl = 'public.inquiries'::regclass),
    'crewRequests', (select count(*) from delete_set where tbl = 'public.crew_requests'::regclass),
    'messages', (select count(*) from delete_set where tbl in ('public.booking_messages'::regclass, 'public.conversation_messages'::regclass)))
  into cnt;
  return jsonb_build_object('enabled', true, 'counts', cnt);
end $$;

-- Deleting, for delete-project (the service role): with the name of the project typed as it stands. Gives the
-- paths of the files of the documents that went, so the function removes them from the storage too.
create or replace function delete_project_as(p_actor uuid, p_project uuid, p_name text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  p projects;
  paths text[];
  gone_count bigint;
  r record;
begin
  select * into p from projects where id = p_project;
  if p.id is null or not can_delete_project_as(p_actor, p_project) then return jsonb_build_object('code', 'not_found'); end if;
  if (select (value #>> '{}')::integer from app_settings where key = 'project_delete_enabled') is distinct from 1 then
    return jsonb_build_object('code', 'disabled');
  end if;
  if p_name is null or btrim(p_name) <> btrim(p.name) then return jsonb_build_object('code', 'name_mismatch'); end if;

  perform collect_project_rows(p_project);
  select coalesce(array_agg(x), '{}') into paths from (
    select d.file_path as x from documents d join delete_set g on g.tbl = 'public.documents'::regclass and g.id = d.id where d.file_path is not null
    union select d.signed_file_path from documents d join delete_set g on g.tbl = 'public.documents'::regclass and g.id = d.id where d.signed_file_path is not null) f;
  select count(*) into gone_count from delete_set;

  -- A locked dossier and a signature are sealed by their triggers; only here, in this transaction, they are off
  -- (as in supabase/admin/projecten-weg.sql). The foreign keys are off then too: the set above holds every row
  -- that points at one that goes, so nothing is left pointing at nothing.
  perform set_config('session_replication_role', 'replica', true);

  -- Tables without an id of their own: the rows that point at something that goes.
  for r in
    select c.conrelid::regclass as child, a.attname as col, c.confrelid::regclass as parent
      from pg_constraint c join pg_class k on k.oid = c.conrelid join pg_namespace s on s.oid = k.relnamespace
      join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
     where c.contype = 'f' and cardinality(c.conkey) = 1 and s.nspname = 'public' and a.atttypid = 'uuid'::regtype
       and not exists (select 1 from pg_attribute i where i.attrelid = c.conrelid and i.attname = 'id' and not i.attisdropped and i.atttypid = 'uuid'::regtype)
  loop
    execute format('delete from %s where %I in (select id from delete_set where tbl = %L::regclass)', r.child, r.col, r.parent);
  end loop;
  for r in select distinct tbl from delete_set loop
    execute format('delete from %s where id in (select id from delete_set where tbl = %L::regclass)', r.tbl, r.tbl);
  end loop;
  -- What points at them without a foreign key: the bell, and the links in mails and the agenda link of the project.
  delete from notifications where subject_id in (select id from delete_set) or detail_id in (select id from delete_set);
  delete from access_tokens where subject_id in (select id from delete_set);

  perform set_config('session_replication_role', 'origin', true);

  -- One line in the log: who deleted which project, and how many rows went.
  insert into audit_log (table_name, record_id, action, actor_id, org_id, before, after)
  values ('projects', p.id, 'delete_project', p_actor, p.org_id,
          jsonb_build_object('name', p.name, 'starts_on', p.starts_on, 'ends_on', p.ends_on),
          jsonb_build_object('rows', gone_count, 'files', coalesce(array_length(paths, 1), 0)));
  return jsonb_build_object('code', 'ok', 'paths', to_jsonb(paths));
end $$;

revoke execute on function can_delete_project_as(uuid, uuid) from public, anon, authenticated;
revoke execute on function collect_project_rows(uuid) from public, anon, authenticated;
revoke execute on function project_delete_preview(uuid) from public, anon;
grant execute on function project_delete_preview(uuid) to authenticated;
revoke execute on function delete_project_as(uuid, uuid, text) from public, anon, authenticated;
grant execute on function delete_project_as(uuid, uuid, text) to service_role;
