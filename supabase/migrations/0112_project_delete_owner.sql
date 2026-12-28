-- Project verwijderen without session_replication_role (ARCHITECTUUR 3.141). In the project postgres is no
-- superuser and may not set it, so 0111 would have refused every delete. postgres owns the tables, so here only
-- the triggers of the tables that lose rows are off during the delete (the seals of a locked dossier and a
-- signature among them); the foreign keys stay on. The rows go leaves first, and a step that a key still blocks
-- comes again in the next round, until everything of the project is gone.

create or replace function delete_project_as(p_actor uuid, p_project uuid, p_name text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  p projects;
  paths text[];
  gone_count bigint;
  tables regclass[];
  t regclass;
  r record;
  left_count bigint;
  before_count bigint;
  rounds int := 0;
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
  -- The ids, kept for what points at them without a foreign key (the bell and the links).
  create temp table if not exists deleted_ids (id uuid primary key) on commit drop;
  truncate deleted_ids;
  insert into deleted_ids select distinct id from delete_set on conflict do nothing;

  -- The tables that lose rows: those in the set, and those without an id that point at a row in it.
  select array_agg(distinct x) into tables from (
    select tbl as x from delete_set
    union
    select c.conrelid::regclass
      from pg_constraint c join pg_class k on k.oid = c.conrelid join pg_namespace s on s.oid = k.relnamespace
     where c.contype = 'f' and s.nspname = 'public'
       and c.confrelid in (select distinct tbl from delete_set)
       and not exists (select 1 from pg_attribute i where i.attrelid = c.conrelid and i.attname = 'id' and not i.attisdropped)) q;
  foreach t in array tables loop
    execute format('alter table %s disable trigger user', t);
  end loop;

  -- Tables without an id of their own: the rows that point at something that goes.
  for r in
    select c.conrelid::regclass as child, a.attname as col, c.confrelid::regclass as parent
      from pg_constraint c join pg_class k on k.oid = c.conrelid join pg_namespace s on s.oid = k.relnamespace
      join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
     where c.contype = 'f' and cardinality(c.conkey) = 1 and s.nspname = 'public' and a.atttypid = 'uuid'::regtype
       and not exists (select 1 from pg_attribute i where i.attrelid = c.conrelid and i.attname = 'id' and not i.attisdropped and i.atttypid = 'uuid'::regtype)
       and c.confrelid in (select distinct tbl from delete_set)
  loop
    execute format('delete from %s where %I in (select id from delete_set where tbl = %L::regclass)', r.child, r.col, r.parent);
  end loop;

  -- The rows themselves, in rounds: a table a key still holds waits for the next round. A job in a chain goes
  -- after the jobs under it.
  loop
    rounds := rounds + 1;
    select count(*) into before_count from delete_set;
    begin
      delete from bookings b using delete_set g
       where g.tbl = 'public.bookings'::regclass and g.id = b.id
         and not exists (select 1 from bookings c where c.parent_booking_id = b.id);
    exception when foreign_key_violation or restrict_violation then
      null;
    end;
    for t in select distinct tbl from delete_set loop
      begin
        execute format('delete from %s where id in (select id from delete_set where tbl = %L::regclass)', t, t);
      exception when foreign_key_violation or restrict_violation then
        null;
      end;
    end loop;
    -- What is gone leaves the set; a cascade may have taken rows along.
    for t in select distinct tbl from delete_set loop
      execute format('delete from delete_set g where g.tbl = %L::regclass and not exists (select 1 from %s x where x.id = g.id)', t, t);
    end loop;
    select count(*) into left_count from delete_set;
    exit when left_count = 0;
    if left_count = before_count or rounds > 50 then
      raise exception 'delete_project_as: % rows of the project are still held', left_count;
    end if;
  end loop;

  foreach t in array tables loop
    execute format('alter table %s enable trigger user', t);
  end loop;

  -- What points at them without a foreign key: the bell, and the links in mails and the agenda link of the project.
  delete from notifications where subject_id in (select id from deleted_ids) or detail_id in (select id from deleted_ids);
  delete from access_tokens where subject_id in (select id from deleted_ids);

  insert into audit_log (table_name, record_id, action, actor_id, org_id, before, after)
  values ('projects', p.id, 'delete_project', p_actor, p.org_id,
          jsonb_build_object('name', p.name, 'starts_on', p.starts_on, 'ends_on', p.ends_on),
          jsonb_build_object('rows', gone_count, 'files', coalesce(array_length(paths, 1), 0)));
  return jsonb_build_object('code', 'ok', 'paths', to_jsonb(paths));
end $$;

revoke execute on function delete_project_as(uuid, uuid, text) from public, anon, authenticated;
grant execute on function delete_project_as(uuid, uuid, text) to service_role;
