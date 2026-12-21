-- B.5 Soorten certificaten in ons beheer (T3, FLOWS BH-4, ARCHITECTUUR 3.58). The list everyone picks
-- from, the own names typed with Anders and how often, adding a kind, and linking an own name to a kind.
-- An own name stands in three tables: the passport, the demands of a role and of a role on a project.
-- Linking turns them all into the kind; a file stays where it is. Only for the admin of Kordis.

create or replace function admin_certificate_types()
returns table (key text, name text, group_key text, typical_validity_months smallint, sort_order smallint, in_use bigint)
language sql stable security definer set search_path = public as $$
  select t.key, t.name ->> 'nl', t.group_key, t.typical_validity_months, t.sort_order,
         (select count(*) from profile_certificates c where c.type_key = t.key and c.archived_at is null)
    from certificate_types t
   where is_kordis_admin() and t.is_active
   order by t.sort_order, t.key
$$;

-- Names equal but for capitals and spaces count as one; the spelling shown is the one chosen most.
create or replace function admin_custom_certificate_names()
returns table (name text, chosen bigint, people bigint)
language sql stable security definer set search_path = public as $$
  with names as (
    select lower(btrim(custom_name)) n, btrim(custom_name) shown, profile_id who from profile_certificates
     where type_key = 'other' and archived_at is null
    union all
    select lower(btrim(custom_name)), btrim(custom_name), null from work_role_certificates where type_key = 'other'
    union all
    select lower(btrim(custom_name)), btrim(custom_name), null from project_role_certificates where type_key = 'other'
  )
  select (select shown from names m where m.n = g.n group by shown order by count(*) desc, shown limit 1),
         count(*), count(distinct who)
    from names g
   where is_kordis_admin()
   group by g.n
   order by count(*) desc, 1
$$;

create or replace function admin_link_custom_name(p_name text, p_type text)
returns text
language plpgsql security definer set search_path = public as $$
declare
  wanted text := lower(btrim(p_name));
  certificates int;
  demands int;
begin
  if not is_kordis_admin() then return 'not_found'; end if;
  if wanted is null or wanted = '' or p_type = 'other'
     or not exists (select 1 from certificate_types where key = p_type and is_active) then
    return 'not_found';
  end if;
  update profile_certificates set type_key = p_type, custom_name = null, updated_at = now()
   where type_key = 'other' and lower(btrim(custom_name)) = wanted;
  get diagnostics certificates = row_count;
  -- A role that already demands the kind keeps one demand.
  delete from work_role_certificates o
   where o.type_key = 'other' and lower(btrim(o.custom_name)) = wanted
     and exists (select 1 from work_role_certificates k where k.work_role_id = o.work_role_id and k.type_key = p_type);
  update work_role_certificates set type_key = p_type, custom_name = null
   where type_key = 'other' and lower(btrim(custom_name)) = wanted;
  delete from project_role_certificates o
   where o.type_key = 'other' and lower(btrim(o.custom_name)) = wanted
     and exists (select 1 from project_role_certificates k where k.project_role_id = o.project_role_id and k.type_key = p_type);
  update project_role_certificates set type_key = p_type, custom_name = null
   where type_key = 'other' and lower(btrim(custom_name)) = wanted;
  get diagnostics demands = row_count;
  perform admin_log('certificate_types', md5(p_type)::uuid, 'admin_link_custom_name',
                    jsonb_build_object('name', btrim(p_name)),
                    jsonb_build_object('type', p_type, 'certificates', certificates));
  return 'ok';
end;
$$;

-- The key follows from the name; a kind comes last in its group, without the notice at hiring.
create or replace function admin_add_certificate_type(p_name text, p_group text, p_months smallint, p_link_name text default null)
returns text
language plpgsql security definer set search_path = public as $$
declare
  clean text := btrim(p_name);
  base text;
  new_key text;
  n int := 1;
begin
  if not is_kordis_admin() then return 'not_found'; end if;
  if clean is null or clean = '' or length(clean) > 80
     or p_group not in ('safety', 'height', 'equipment', 'transport', 'power', 'show', 'public', 'hospitality', 'other')
     or (p_months is not null and (p_months < 1 or p_months > 240)) then
    return 'invalid';
  end if;
  if exists (select 1 from certificate_types where lower(name ->> 'nl') = lower(clean)) then return 'exists'; end if;
  base := btrim(regexp_replace(lower(translate(clean, 'áàäâéèëêíìïîóòöôúùüûç', 'aaaaeeeeiiiioooouuuuc')), '[^a-z0-9]+', '_', 'g'), '_');
  if base = '' then base := 'type'; end if;
  new_key := base;
  while exists (select 1 from certificate_types where key = new_key) loop
    n := n + 1;
    new_key := base || '_' || n;
  end loop;
  insert into certificate_types (key, name, group_key, typical_validity_months, sort_order)
  values (new_key, jsonb_build_object('nl', clean), p_group, p_months,
          coalesce((select max(sort_order) from certificate_types where group_key = p_group and key <> 'other'), 0) + 1);
  perform admin_log('certificate_types', md5(new_key)::uuid, 'admin_add_certificate_type', null,
                    jsonb_build_object('key', new_key, 'name', clean, 'group', p_group, 'months', p_months));
  if p_link_name is not null then perform admin_link_custom_name(p_link_name, new_key); end if;
  return new_key;
end;
$$;

revoke execute on function admin_certificate_types() from public, anon;
grant execute on function admin_certificate_types() to authenticated;
revoke execute on function admin_custom_certificate_names() from public, anon;
grant execute on function admin_custom_certificate_names() to authenticated;
revoke execute on function admin_link_custom_name(text, text) from public, anon;
grant execute on function admin_link_custom_name(text, text) to authenticated;
revoke execute on function admin_add_certificate_type(text, text, smallint, text) from public, anon;
grant execute on function admin_add_certificate_type(text, text, smallint, text) to authenticated;
