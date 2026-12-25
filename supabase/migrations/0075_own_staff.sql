-- P.8 Eigen personeel (J6, ARCHITECTUUR 3.99).
--
-- 1. Someone in service (a medewerker or a crewlid) shares his passport with his own company himself, with a
--    switch on F1. Off until he turns it on. Then owner and planner of that company read his certificates, as
--    with a connection that shares (passport_shared_with_me).
-- 2. staff_overview: the list of J6, with the invitations and Eerder.
-- 3. staff_member: the panel of a medewerker.
-- The roles (member_work_roles) and the internal hourly rate (member_rates) are written by the browser directly,
-- under the policies of 0068 (DATABASE 15.4). The rate stays for the owner alone.

-- ------------------------------------------------------------------ 1. sharing the passport with the company
alter table org_members
  add column shares_passport boolean not null default false,
  add column shares_passport_changed_at timestamptz;

-- Copied from 0002 and extended: also when he is in service of a company of the reader and shares with it.
create or replace function passport_shared_with_me(target_profile uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from connections c
     where c.worker_profile_id = target_profile
       and c.state = 'active'
       and c.shares_passport
       and has_org_role(c.hiring_org_id, array['owner','planner']::org_role[])
  ) or exists (
    select 1 from org_members m
     where m.profile_id = target_profile
       and m.is_active
       and m.shares_passport
       and m.role in ('employee', 'crew')
       and has_org_role(m.org_id, array['owner','planner']::org_role[])
  )
$$;

-- The companies the reader is in service of, for the switch on F1.
create or replace function my_employers()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('orgId', m.org_id, 'orgName', org_display_name(m.org_id),
                                               'shares', m.shares_passport, 'changedAt', m.shares_passport_changed_at)
                            order by org_display_name(m.org_id)), '[]')
    from org_members m
   where m.profile_id = auth.uid() and m.is_active and m.role in ('employee', 'crew')
$$;

-- He turns it on or off himself. Nobody else can.
create or replace function set_employer_passport_sharing(p_org uuid, p_share boolean)
returns text language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or p_share is null then return 'not_found'; end if;
  perform set_config('kordis.actor_id', auth.uid()::text, true);
  update org_members
     set shares_passport = p_share, shares_passport_changed_at = now(), updated_at = now()
   where org_id = p_org and profile_id = auth.uid() and is_active and role in ('employee', 'crew')
     and shares_passport is distinct from p_share;
  if not exists (select 1 from org_members where org_id = p_org and profile_id = auth.uid() and is_active
                   and role in ('employee', 'crew')) then
    return 'not_found';
  end if;
  return 'ok';
end $$;

-- Who stops being in service, stops sharing: a later invitation starts again from off.
create or replace function member_sharing_follows_role()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.shares_passport and (not new.is_active or new.role not in ('employee', 'crew')) then
    new.shares_passport := false;
    new.shares_passport_changed_at := now();
  end if;
  return new;
end $$;
create trigger member_sharing_follows_role before update of is_active, role on org_members
  for each row execute function member_sharing_follows_role();

-- ------------------------------------------------------------------ 2. the list (J6 3)
-- The certificate sign of a person for his roles of the company: only when his passport may be read.
create or replace function staff_certificates(p_member uuid, p_profile uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select case when not can_read_passport(p_profile) then jsonb_build_object('shared', false)
    else jsonb_build_object('shared', true,
      'expired', exists (select 1 from profile_certificates pc where pc.profile_id = p_profile
                           and pc.archived_at is null and pc.valid_until < current_date),
      'expiring', exists (select 1 from profile_certificates pc where pc.profile_id = p_profile
                            and pc.archived_at is null and pc.valid_until between current_date and current_date + 29),
      'missing', exists (select 1 from work_role_certificates wc
                          where wc.type_key <> 'other'
                            and wc.work_role_id in (select mw.work_role_id from member_work_roles mw where mw.org_member_id = p_member)
                            and not exists (select 1 from profile_certificates pc where pc.profile_id = p_profile
                                              and pc.type_key = wc.type_key and pc.archived_at is null
                                              and (pc.valid_until is null or pc.valid_until >= current_date)))) end
$$;

-- The rate that holds today, for the owner only; null for anyone else.
create or replace function staff_rate_now(p_member uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select case when not exists (select 1 from org_members m where m.id = p_member
                                 and has_org_role(m.org_id, array['owner']::org_role[])) then null else
    (select jsonb_build_object('rateCents', r.rate_cents, 'validFrom', r.valid_from)
       from member_rates r where r.org_member_id = p_member and r.valid_from <= current_date
      order by r.valid_from desc limit 1) end
$$;

create or replace function staff_overview(p_org uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not has_org_role(p_org, array['owner', 'planner']::org_role[]) then return null; end if;
  return jsonb_build_object(
    'open', can_hire(p_org),
    'isOwner', has_org_role(p_org, array['owner']::org_role[]),
    'members', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', m.id, 'profileId', m.profile_id, 'name', person_name(m.profile_id),
        'roles', (select coalesce(jsonb_agg(jsonb_build_object('id', w.id, 'name', w.name) order by w.name), '[]')
                    from member_work_roles mw join work_roles w on w.id = mw.work_role_id
                   where mw.org_member_id = m.id and w.archived_at is null),
        'certificates', staff_certificates(m.id, m.profile_id),
        'upcoming', (select count(*) from shift_assignments a join shifts sh on sh.id = a.shift_id
                      where a.kind = 'employee' and a.org_member_id = m.id and a.state = 'planned'
                        and sh.removed_at is null and sh.ends_at > now()),
        'next', (select jsonb_build_object('day', sh.day, 'shiftName', sh.name, 'projectId', p.id, 'projectName', p.name)
                   from shift_assignments a join shifts sh on sh.id = a.shift_id join projects p on p.id = sh.project_id
                  where a.kind = 'employee' and a.org_member_id = m.id and a.state = 'planned'
                    and sh.removed_at is null and sh.ends_at > now()
                  order by sh.starts_at limit 1),
        'rate', staff_rate_now(m.id))
        order by person_name(m.profile_id)), '[]')
       from org_members m where m.org_id = p_org and m.is_active and m.role = 'employee'),
    'invitations', (select coalesce(jsonb_agg(jsonb_build_object(
        'tokenId', t.id, 'email', t.email, 'sentAt', t.created_at,
        'roles', (select coalesce(jsonb_agg(jsonb_build_object('id', w.id, 'name', w.name) order by w.name), '[]')
                    from work_roles w where w.org_id = p_org
                     and w.id::text in (select jsonb_array_elements_text(coalesce(t.payload -> 'workRoles', '[]')))))
        order by t.created_at desc), '[]')
       from access_tokens t
      where t.purpose = 'org_invite' and t.org_id = p_org and t.payload ->> 'role' = 'employee'
        and t.used_at is null and t.revoked_at is null and t.expires_at > now()),
    'earlier', (select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'name', person_name(m.profile_id), 'since', m.updated_at)
                                          order by person_name(m.profile_id)), '[]')
       from org_members m where m.org_id = p_org and not m.is_active and m.role = 'employee'));
end $$;

-- ------------------------------------------------------------------ 3. the panel (J6 3)
create or replace function staff_member(p_member uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  m org_members;
  owner boolean;
begin
  select * into m from org_members where id = p_member;
  if not found or m.role <> 'employee' or not has_org_role(m.org_id, array['owner', 'planner']::org_role[]) then
    return null;
  end if;
  owner := has_org_role(m.org_id, array['owner']::org_role[]);
  return jsonb_build_object(
    'id', m.id, 'orgId', m.org_id, 'profileId', m.profile_id, 'name', person_name(m.profile_id),
    'active', m.is_active, 'since', m.updated_at, 'isOwner', owner, 'open', can_hire(m.org_id),
    'roles', (select coalesce(jsonb_agg(jsonb_build_object('id', w.id, 'name', w.name,
                'certificates', (select coalesce(jsonb_agg(jsonb_build_object('typeKey', wc.type_key, 'customName', wc.custom_name,
                                     'name', coalesce(wc.custom_name, t(ct.name)))), '[]')
                                   from work_role_certificates wc join certificate_types ct on ct.key = wc.type_key
                                  where wc.work_role_id = w.id)) order by w.name), '[]')
                from member_work_roles mw join work_roles w on w.id = mw.work_role_id
               where mw.org_member_id = m.id and w.archived_at is null),
    'certificates', case when not can_read_passport(m.profile_id) then null else
      (select coalesce(jsonb_agg(jsonb_build_object('typeKey', pc.type_key, 'customName', pc.custom_name,
                 'name', coalesce(pc.custom_name, t(ct.name)), 'validUntil', pc.valid_until,
                 'status', certificate_status(pc.valid_until)) order by ct.sort_order, pc.custom_name), '[]')
         from profile_certificates pc join certificate_types ct on ct.key = pc.type_key
        where pc.profile_id = m.profile_id and pc.archived_at is null) end,
    'shifts', (select coalesce(jsonb_agg(jsonb_build_object(
        'shiftId', sh.id, 'day', sh.day, 'name', sh.name, 'startsAt', sh.starts_at, 'endsAt', sh.ends_at,
        'projectId', p.id, 'projectName', p.name, 'roleName', pr.name) order by sh.starts_at), '[]')
       from shift_assignments a join shifts sh on sh.id = a.shift_id join projects p on p.id = sh.project_id
       left join project_roles pr on pr.id = a.project_role_id
      where a.kind = 'employee' and a.org_member_id = m.id and a.state = 'planned' and sh.removed_at is null
        and sh.ends_at > now() and sh.day < current_date + 28),
    'rates', case when not owner then null else
      (select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'rateCents', r.rate_cents, 'validFrom', r.valid_from)
                                 order by r.valid_from desc), '[]')
         from member_rates r where r.org_member_id = m.id) end);
end $$;

-- ------------------------------------------------------------------ 4. who may call what
revoke execute on function staff_certificates(uuid, uuid), staff_rate_now(uuid), member_sharing_follows_role()
  from public, anon, authenticated;
revoke execute on function my_employers(), set_employer_passport_sharing(uuid, boolean), staff_overview(uuid), staff_member(uuid)
  from public, anon;
grant execute on function my_employers(), set_employer_passport_sharing(uuid, boolean), staff_overview(uuid), staff_member(uuid)
  to authenticated;
