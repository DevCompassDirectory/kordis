-- 0125 Several roles at once, and a document for one role (OMBOUWPLAN O.47c; E4.2, E4.6, F4; ARCHITECTUUR 3.186).

-- ------------------------------------------------------------------ 1. a document for one role
-- Empty means everyone on the project. A role only goes when nobody was ever on it (remove_project_role): then nobody was
-- asked to sign its documents either, and they go with it, never to everyone.
alter table documents add column project_role_id uuid references project_roles(id) on delete cascade,
  add constraint documents_role_of_project check (project_role_id is null or project_id is not null);
create index on documents (project_role_id) where project_role_id is not null;

-- Who a document of a project is for: whoever accepted a job on it, in its role when it has one.
create or replace function project_document_reaches(d documents, p_profile uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select d.project_id is not null and d.withdrawn_at is null and d.kind not in ('agreement', 'standing_agreement')
     and exists (select 1 from bookings b
                  where b.project_id = d.project_id and b.worker_profile_id = p_profile and b.state = 'accepted'
                    and (d.project_role_id is null
                         or exists (select 1 from booking_roles br where br.booking_id = b.id and br.project_role_id = d.project_role_id)))
$$;
revoke execute on function project_document_reaches(documents, uuid) from public, anon, authenticated;

-- The same for the one who asks, for the rule below: nobody asks it about someone else.
create or replace function project_document_reaches_me(p_document uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from documents d where d.id = p_document and project_document_reaches(d, auth.uid()))
$$;
revoke execute on function project_document_reaches_me(uuid) from public, anon;
grant execute on function project_document_reaches_me(uuid) to authenticated;

-- Until now a document to read was for nobody but the company: only a request to sign opened one.
create policy documents_select_reached on documents for select to authenticated using (project_document_reaches_me(id));

-- Who else on a project was asked to sign is for whoever manages the project, not for the others who sign (F4 7).
create or replace function can_read_signature_requests(p_document uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select case when d.project_id is null then can_read_document(d.id) else can_manage_document(d.org_id, d.project_id, null) end
    from documents d where d.id = p_document
$$;
revoke execute on function can_read_signature_requests(uuid) from public, anon;
grant execute on function can_read_signature_requests(uuid) to authenticated;
drop policy signature_requests_select on signature_requests;
create policy signature_requests_select on signature_requests
  for select using (signer_profile_id = auth.uid() or can_read_signature_requests(document_id));

do $$
declare
  fixes text[][] := array[
    -- The documents of another role ask nothing of him.
    ['join_project_documents(bookings)',
     'where d.project_id = b.project_id and d.requires_all_signatures and d.withdrawn_at is null
       and not exists',
     'where d.project_id = b.project_id and d.requires_all_signatures and project_document_reaches(d, b.worker_profile_id)
       and not exists'],
    -- Whoever no longer is on the project, or not in the role, no longer counts: per document.
    ['leave_project_documents(bookings)',
     'b.worker_profile_id is null or exists (
       select 1 from bookings x where x.project_id = b.project_id and x.worker_profile_id = b.worker_profile_id
                                   and x.state = ''accepted'' and x.id <> b.id)',
     'b.worker_profile_id is null'],
    ['leave_project_documents(bookings)',
     'where d.project_id = b.project_id and sr.signer_profile_id = b.worker_profile_id',
     'where d.project_id = b.project_id and not project_document_reaches(d, b.worker_profile_id) and sr.signer_profile_id = b.worker_profile_id'],
    ['leave_project_documents(bookings)',
     'documents d where d.project_id = b.project_id)',
     'documents d where d.project_id = b.project_id and not project_document_reaches(d, b.worker_profile_id))'],
    ['project_documents(uuid)',
     '''requiresAll'', d.requires_all_signatures,',
     '''requiresAll'', d.requires_all_signatures, ''roleName'', (select pr.name from project_roles pr where pr.id = d.project_role_id),'],
    -- A role used before does not have to stand in Onze rollen (see add_project_roles).
    ['create_project_role(uuid, uuid, text, text, text, smallint, date, date, text, jsonb)',
     'org_id = p_org and is_listed and archived_at is null',
     'org_id = p_org and archived_at is null']];
  add_doc text[][] := array[
    ['p_sign boolean)', 'p_sign boolean, p_role uuid DEFAULT NULL::uuid)'],
    ['perform set_config(',
     'if p_role is not null and not exists (select 1 from project_roles r where r.id = p_role and r.project_id = p.id
                                            and r.hiring_org_id = p.org_id and r.archived_at is null) then
    return jsonb_build_object(''code'', ''invalid_input'', ''field'', ''role'');
  end if;
  perform set_config('],
    ['requires_all_signatures, uploaded_by)', 'requires_all_signatures, uploaded_by, project_role_id)'],
    ['coalesce(p_sign, false), p_actor)', 'coalesce(p_sign, false), p_actor, p_role)'],
    ['and b.worker_profile_id <> p_actor',
     'and b.worker_profile_id <> p_actor
         and (p_role is null or exists (select 1 from booking_roles br where br.booking_id = b.id and br.project_role_id = p_role))']];
  src text;
  i integer;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then raise exception '0125: % does not contain %', fixes[i][1], fixes[i][2]; end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
  src := pg_get_functiondef('add_project_document_as(uuid, uuid, text, text, text, boolean)'::regprocedure);
  for i in 1 .. array_length(add_doc, 1) loop
    if position(add_doc[i][1] in src) = 0 then raise exception '0125: add_project_document_as does not contain %', add_doc[i][1]; end if;
    src := replace(src, add_doc[i][1], add_doc[i][2]);
  end loop;
  drop function add_project_document_as(uuid, uuid, text, text, text, boolean);
  execute src;
end $$;
revoke execute on function add_project_document_as(uuid, uuid, text, text, text, boolean, uuid) from public, anon, authenticated;
grant execute on function add_project_document_as(uuid, uuid, text, text, text, boolean, uuid) to service_role;

-- A role that comes to a job later, or leaves it. A job is often made first and its roles after it, so this also covers a
-- job that is born accepted.
create or replace function booking_roles_documents()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  b bookings;
begin
  select * into b from bookings where id = coalesce(new.booking_id, old.booking_id);
  if b.state = 'accepted' and b.worker_profile_id is not null then
    if tg_op = 'INSERT' then perform join_project_documents(b); else perform leave_project_documents(b); end if;
  end if;
  return null;
end $$;
create trigger booking_roles_documents after insert or delete on booking_roles
  for each row execute function booking_roles_documents();

-- Documenten on the job (F4 3): what he reads and what he signs. What he signed stays, also when it was withdrawn later.
-- Always the document itself: the signed copy names everyone who signed.
create or replace function job_documents(p_booking uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', d.id, 'title', d.title, 'filePath', d.file_path,
           'requestId', case when signing_status(sr, d) = 'awaiting_signature' then sr.id end,
           'state', case when sr.id is null then 'read' else signing_status(sr, d) end) order by d.created_at, d.id), '[]'::jsonb)
    from bookings b
    join documents d on d.project_id = b.project_id and d.kind not in ('agreement', 'standing_agreement')
    left join lateral (select x.* from signature_requests x
                        where x.document_id = d.id and x.signer_profile_id = b.worker_profile_id
                          and signing_status(x, d) <> 'withdrawn'
                        order by x.created_at desc limit 1) sr on true
   where b.id = p_booking and b.worker_profile_id = auth.uid() and b.state = 'accepted'
     and (sr.id is not null or project_document_reaches(d, b.worker_profile_id))
$$;
revoke execute on function job_documents(uuid) from public, anon;
grant execute on function job_documents(uuid) to authenticated;

-- ------------------------------------------------------------------ 2. several roles at once
-- The roles Rol toevoegen shows: those in Onze rollen and those used on a project before, one per name, without the ones
-- that stand on this project. A role outside Onze rollen is as it was on its last project.
create or replace function project_role_choices(p_project uuid, p_org uuid)
returns table (id uuid, name text, certificates jsonb, answered integer, last_project text)
language sql stable security definer set search_path = public as $$
  select c.id, c.name, c.certificates, c.answered, c.last_project from (
    select distinct on (lower(x.shown)) w.id, x.shown as name,
           case when w.is_listed or l.id is null then work_role_certificates_json(w.id)
                else (select coalesce(jsonb_agg(jsonb_build_object('type_key', rc.type_key, 'custom_name', rc.custom_name) order by rc.type_key, rc.custom_name), '[]')
                        from project_role_certificates rc where rc.project_role_id = l.id) end as certificates,
           (select count(*)::int from project_role_answers a where not a.is_proposal and a.project_role_id = (
              select pr.id from project_roles pr
               where pr.work_role_id = w.id and pr.checklist_version_id = (select v.id from checklist_versions v where v.is_current)
                 and exists (select 1 from project_role_answers y where y.project_role_id = pr.id and not y.is_proposal)
               order by pr.created_at desc limit 1)) as answered,
           case when can_manage_bookings(p_org, l.project_id) then (select p.name from projects p where p.id = l.project_id) end as last_project
      from work_roles w
      left join lateral (select pr.* from project_roles pr where pr.work_role_id = w.id order by pr.created_at desc limit 1) l on true
      cross join lateral (select case when w.is_listed or l.id is null then w.name else l.name end as shown) x
     where w.org_id = p_org and w.archived_at is null and (w.is_listed or l.id is not null)
       and can_manage_bookings(p_org, p_project)
       and not exists (select 1 from project_roles pr where pr.project_id = p_project and pr.hiring_org_id = p_org
                                                        and pr.archived_at is null and lower(pr.name) = lower(x.shown))
     order by lower(x.shown), w.is_listed desc, l.created_at desc nulls last) c
   order by lower(c.name)
$$;
revoke execute on function project_role_choices(uuid, uuid) from public, anon;
grant execute on function project_role_choices(uuid, uuid) to authenticated;

-- All or nothing: create_project_role per role, with the number of the last time. The period and the country come from the
-- project. A role that stands on the project already is skipped, so adding twice adds once.
create or replace function add_project_roles(p_project uuid, p_org uuid, p_own uuid[], p_examples text[])
returns integer language plpgsql security definer set search_path = public as $$
declare
  pick record;
  last project_roles;
  new_id uuid;
  added integer := 0;
begin
  if not can_manage_bookings(p_org, p_project) then raise exception 'not allowed' using errcode = '42501'; end if;
  perform 1 from projects where id = p_project for update;
  for pick in
    select 'own' as source, o.ref::text as ref, w.name, w.is_listed
      from unnest(p_own) with ordinality o(ref, nr) left join work_roles w on w.id = o.ref and w.org_id = p_org
    union all
    select 'example', e.ref, t(x.name), true
      from unnest(p_examples) with ordinality e(ref, nr) left join example_roles x on x.key = e.ref
  loop
    last := null;
    if pick.source = 'own' then
      select * into last from project_roles where work_role_id = pick.ref::uuid order by created_at desc limit 1;
    end if;
    continue when exists (select 1 from project_roles pr
                           where pr.project_id = p_project and pr.hiring_org_id = p_org and pr.archived_at is null
                             and lower(pr.name) = lower(case when pick.is_listed or last.id is null then pick.name else last.name end));
    new_id := create_project_role(p_project, p_org, pick.source, pick.ref, null, coalesce(last.headcount, 1::smallint));
    if not pick.is_listed and last.id is not null then
      update project_roles set name = last.name where id = new_id;
      delete from project_role_certificates where project_role_id = new_id;
      insert into project_role_certificates (project_role_id, type_key, custom_name, added_by)
      select new_id, c.type_key, c.custom_name, auth.uid() from project_role_certificates c where c.project_role_id = last.id;
    end if;
    added := added + 1;
  end loop;
  return added;
end $$;
revoke execute on function add_project_roles(uuid, uuid, uuid[], text[]) from public, anon;
grant execute on function add_project_roles(uuid, uuid, uuid[], text[]) to authenticated;
