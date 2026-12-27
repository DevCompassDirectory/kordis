-- R.1 Bevestigd na tekenen, en zelf een vervanger voordragen (ontwerp 2026-12-27-bevestigen-na-tekenen-design.md,
-- ARCHITECTUUR 3.139). A zzp'er is ready to confirm once his dossier is locked and the confirmation is signed by both;
-- the last signature confirms him when the planning already was. Signing off can carry a proposed replacement, which
-- the planners (or the zzp'er above him in a chain) take up or turn down. Places confirmed before this stay confirmed.
--
--   1. booking_dossier_done, assignment_wait and assignment_waits_dossier: the new rule of ready
--   2. project_planning: per place 'waiting' (dossier or signature)
--   3. confirm_booking_places, and the calls from submit_signature_as and attach_confirmation_as
--   4. attach_confirmation_as and lock_dossier_as: a withdrawn confirmation no longer blocks a new one
--   5. remind_signature_as: an expired link gets a new term
--   6. replacement_proposals and its places, with row security
--   7. sign_off with a proposal, take_replacement, decline_replacement, lapse_replacements, booking_replacement_proposals
--   8. notification_item_planning: the two new kinds

-- ------------------------------------------------------------------ 1. ready
-- The job is ready when the dossier of the job (the one above in a chain, KE-5) is locked and its confirmation is
-- signed by both and not withdrawn. Afgerond is no longer enough (3.134 is replaced by 3.139).
create or replace function booking_dossier_done(p_booking uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from dossiers d join documents x on x.generated_from_dossier_id = d.id and x.kind = 'agreement'
     where d.booking_id = coalesce((chain_parent_of(p_booking)).id, p_booking)
       and d.state = 'locked' and x.agreement_state = 'signed' and x.withdrawn_at is null)
$$;
revoke execute on function booking_dossier_done(uuid) from public, anon, authenticated;

-- What a place of a zzp'er still waits on before it can be confirmed: 'dossier' (not locked, or its confirmation was
-- withdrawn or is not there yet), 'signature' (locked, not yet signed by both), or null.
create or replace function assignment_wait(a shift_assignments)
returns text language sql stable security definer set search_path = public as $$
  select case
    when not (a.kind = 'booking' and slot_holds(assignment_state(a)) and assignment_state(a) not in ('invited', 'requested')) then null
    when booking_dossier_done(a.booking_id) then null
    when exists (select 1 from dossiers d join documents x on x.generated_from_dossier_id = d.id and x.kind = 'agreement'
                  where d.booking_id = coalesce((chain_parent_of(a.booking_id)).id, a.booking_id)
                    and d.state = 'locked' and x.agreement_state = 'awaiting_signature' and x.withdrawn_at is null)
      then 'signature'
    else 'dossier' end
$$;
revoke execute on function assignment_wait(shift_assignments) from public, anon, authenticated;

create or replace function assignment_waits_dossier(a shift_assignments)
returns boolean language sql stable security definer set search_path = public as $$
  select assignment_wait(a) is not null
$$;

-- ------------------------------------------------------------------ 2. project_planning
do $patch$
declare
  src text;
  anchor text := '''waitingDossier'', assignment_waits_dossier(a) and a.confirmed_at is null,';
begin
  src := pg_get_functiondef('project_planning(uuid)'::regprocedure);
  if position(anchor in src) = 0 then
    raise exception '0109: project_planning does not contain the text to patch';
  end if;
  src := replace(src, anchor,
    anchor || chr(10) || '                          ''waiting'', case when a.confirmed_at is null then assignment_wait(a) end,');
  execute src;
end $patch$;

-- ------------------------------------------------------------------ 3. confirmed at the signature
-- When the planning of the project was confirmed and the job is ready, its places that still hold and were not
-- confirmed get confirmed_at, with those of whom he took along; each of them hears planning_confirmed once.
-- Returns the ids of the notifications. Nothing happens before Planning bevestigen: then he comes along with it.
create or replace function confirm_booking_places(p_booking uuid, p_actor uuid)
returns uuid[] language plpgsql security definer set search_path = public as $$
declare
  root uuid := coalesce((chain_parent_of(p_booking)).id, p_booking);
  p projects;
  done uuid[];
  ids uuid[] := '{}';
  b bookings;
begin
  select pr.* into p from projects pr join bookings x on x.project_id = pr.id where x.id = root;
  if p.id is null or p.planning_confirmed_at is null or not planning_open(p.id) then return ids; end if;
  if not booking_dossier_done(root) then return ids; end if;
  perform set_config('kordis.actor_id', coalesce(p_actor::text, ''), true);
  with up as (
    update shift_assignments sa set confirmed_at = now(), updated_at = now()
      from shifts s
     where s.id = sa.shift_id and s.project_id = p.id and s.removed_at is null
       and sa.kind = 'booking' and sa.confirmed_at is null
       and slot_holds(assignment_state(sa)) and assignment_state(sa) not in ('invited', 'requested')
       and (sa.booking_id = root or (chain_parent_of(sa.booking_id)).id = root)
    returning sa.booking_id)
  select array_agg(distinct booking_id) into done from up;
  for b in select * from bookings where id = any(coalesce(done, '{}')) loop
    ids := ids || notify_many(array[b.worker_profile_id], b.worker_org_id, 'planning_confirmed', 'projects', p.id, null);
  end loop;
  return ids;
end $$;
revoke execute on function confirm_booking_places(uuid, uuid) from public, anon, authenticated;
grant execute on function confirm_booking_places(uuid, uuid) to service_role;

do $patch$
declare
  src text;
  a1 text := '  sig_id uuid;' || chr(10) || 'begin';
  a2 text := '  return jsonb_build_object(' || chr(10) || '    ''code'', ''ok'', ''complete'', complete,';
begin
  src := pg_get_functiondef('submit_signature_as(uuid, text, uuid, text, text, inet, text)'::regprocedure);
  if position(a1 in src) = 0 or position(a2 in src) = 0 then
    raise exception '0109: submit_signature_as does not contain the text to patch';
  end if;
  src := replace(src, a1, '  sig_id uuid;' || chr(10) || '  confirmed uuid[] := ''{}'';' || chr(10) || 'begin');
  src := replace(src, a2,
    '  -- The last signature of a confirmation from a dossier confirms his places when the planning was (0109).' || chr(10) ||
    '  if complete and d.kind = ''agreement'' and d.generated_from_dossier_id is not null then' || chr(10) ||
    '    confirmed := confirm_booking_places((select booking_id from dossiers where id = d.generated_from_dossier_id), sr.signer_profile_id);' || chr(10) ||
    '  end if;' || chr(10) ||
    '  return jsonb_build_object(' || chr(10) || '    ''code'', ''ok'', ''complete'', complete, ''notificationIds'', to_jsonb(confirmed),');
  execute src;
end $patch$;

-- ------------------------------------------------------------------ 4. a withdrawn confirmation, and a deleted account
do $patch$
declare
  src text;
  a1 text := 'where x.generated_from_dossier_id = d.id and x.kind = ''agreement'') then';
  b1 text := 'where x.generated_from_dossier_id = d.id and x.kind = ''agreement''' || chr(10) ||
             '                and x.agreement_state <> ''withdrawn'' and x.withdrawn_at is null) then';
  a2 text := '    return jsonb_build_object(''code'', ''ok'', ''documentId'', doc_id, ''requestId'', null,';
begin
  src := pg_get_functiondef('attach_confirmation_as(uuid, uuid, text, text, text, inet, text, text)'::regprocedure);
  if position(a1 in src) = 0 or position(a2 in src) = 0 then
    raise exception '0109: attach_confirmation_as does not contain the text to patch';
  end if;
  src := replace(src, a1, b1);
  src := replace(src, a2, a2 || ' ''notificationIds'', to_jsonb(confirm_booking_places(b.id, p_actor)),');
  execute src;

  src := pg_get_functiondef('lock_dossier_as(uuid, uuid)'::regprocedure);
  if position(a1 in src) = 0 then raise exception '0109: lock_dossier_as does not contain the text to patch'; end if;
  src := replace(src, a1, b1);
  execute src;
end $patch$;

-- ------------------------------------------------------------------ 5. Herinneren gives an expired link a new term
do $patch$
declare
  src text;
  a1 text := 'if signing_status(sr, d) <> ''awaiting_signature'' then return jsonb_build_object(''code'', ''conflict''); end if;';
  a2 text := 'update signature_requests set sent_at = now(), updated_at = now() where id = sr.id;';
begin
  src := pg_get_functiondef('remind_signature_as(uuid, uuid, text)'::regprocedure);
  if position(a1 in src) = 0 or position(a2 in src) = 0 then
    raise exception '0109: remind_signature_as does not contain the text to patch';
  end if;
  src := replace(src, a1,
    'if signing_status(sr, d) not in (''awaiting_signature'', ''expired'') then return jsonb_build_object(''code'', ''conflict''); end if;');
  src := replace(src, a2,
    'update signature_requests set sent_at = now(), updated_at = now(),' || chr(10) ||
    '         expires_at = case when expires_at < now() then now() + make_interval(days => setting_int(''link_days_signature''))' || chr(10) ||
    '                           else expires_at end' || chr(10) ||
    '   where id = sr.id returning * into sr;');
  execute src;
end $patch$;

-- ------------------------------------------------------------------ 6. the proposals
-- A replacement a zzp'er proposes when he signs off. No free text: signing off never stores a reason (3.90).
-- connection_id is set when that address already is an active relation of whoever hires him; he never reads it.
create table replacement_proposals (
  id                uuid primary key default gen_random_uuid(),
  project_id        uuid not null references projects(id) on delete cascade,
  booking_id        uuid not null references bookings(id) on delete cascade,
  parent_booking_id uuid references bookings(id) on delete cascade,
  proposed_by       uuid references profiles(id) on delete set null,
  name              text not null check (length(name) between 2 and 200),
  email             text not null check (email = lower(email) and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  connection_id     uuid references connections(id) on delete set null,
  state             text not null default 'open' check (state in ('open', 'taken', 'declined', 'lapsed')),
  created_at        timestamptz not null default now(),
  decided_at        timestamptz,
  decided_by        uuid references profiles(id) on delete set null,
  check ((state = 'open') = (decided_at is null))
);
create index on replacement_proposals (project_id) where state = 'open';
create index on replacement_proposals (booking_id);

create table replacement_proposal_places (
  proposal_id   uuid not null references replacement_proposals(id) on delete cascade,
  assignment_id uuid not null references shift_assignments(id) on delete cascade,
  primary key (proposal_id, assignment_id)
);

-- Who decides on a proposal: owner or planner of the company, or in a chain the zzp'er above him.
create or replace function decides_replacement(p_actor uuid, r replacement_proposals)
returns boolean language sql stable security definer set search_path = public as $$
  select case when r.parent_booking_id is not null
              then exists (select 1 from bookings pb where pb.id = r.parent_booking_id and pb.worker_profile_id = p_actor)
              else decides_booking_as(p_actor, r.booking_id) end
$$;
revoke execute on function decides_replacement(uuid, replacement_proposals) from public, anon, authenticated;

-- Who reads a proposal: who plans the project (with its lead), or in a chain the zzp'er above him. The one who
-- proposed reads his own through booking_replacement_proposals, without connection_id.
create or replace function reads_replacement(r replacement_proposals)
returns boolean language sql stable security definer set search_path = public as $$
  select case when r.parent_booking_id is not null
              then exists (select 1 from bookings pb where pb.id = r.parent_booking_id and pb.worker_profile_id = auth.uid())
              else auth.uid() in (select planning_recipients(r.project_id)) end
$$;
revoke execute on function reads_replacement(replacement_proposals) from public, anon;
grant execute on function reads_replacement(replacement_proposals) to authenticated;

alter table replacement_proposals enable row level security;
create policy replacement_proposals_read on replacement_proposals for select to authenticated
  using (reads_replacement(replacement_proposals));
grant select on replacement_proposals to authenticated;

alter table replacement_proposal_places enable row level security;
create policy replacement_proposal_places_read on replacement_proposal_places for select to authenticated
  using (exists (select 1 from replacement_proposals r where r.id = proposal_id));
grant select on replacement_proposal_places to authenticated;

-- ------------------------------------------------------------------ 7. signing off with a proposal, and deciding
drop function sign_off(uuid, uuid[]);
create function sign_off(p_actor uuid, p_assignments uuid[], p_proposal jsonb default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  a shift_assignments;
  s shifts;
  ids uuid[] := '{}';
  proj uuid;
  b bookings;
  parent bookings;
  pname text;
  pemail text;
  prop uuid;
  told boolean := false;
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  if p_assignments is null or cardinality(p_assignments) = 0 then return jsonb_build_object('code', 'invalid'); end if;
  if exists (select 1 from unnest(p_assignments) x
              where not exists (select 1 from shift_assignments sa join shifts sh on sh.id = sa.shift_id
                                 where sa.id = x and assignment_profile(sa) = p_actor
                                   and slot_holds(assignment_state(sa)) and assignment_state(sa) not in ('invited', 'requested')
                                   and sh.starts_at > now())) then
    return jsonb_build_object('code', 'not_allowed');
  end if;

  -- A proposal: for the shifts of one job of a zzp'er, someone else than himself who is not already on them.
  if p_proposal is not null then
    pname := trim(coalesce(p_proposal ->> 'name', ''));
    pemail := lower(trim(coalesce(p_proposal ->> 'email', '')));
    if length(pname) < 2 or length(pname) > 200 then return jsonb_build_object('code', 'invalid', 'field', 'name'); end if;
    if pemail !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(pemail) > 320 then
      return jsonb_build_object('code', 'invalid', 'field', 'email');
    end if;
    if (select count(distinct sa.booking_id) from shift_assignments sa where sa.id = any(p_assignments)) <> 1
       or exists (select 1 from shift_assignments sa where sa.id = any(p_assignments) and sa.kind <> 'booking') then
      return jsonb_build_object('code', 'invalid', 'reason', 'job');
    end if;
    select bk.* into b from bookings bk join shift_assignments sa on sa.booking_id = bk.id where sa.id = p_assignments[1];
    if pemail = lower((select email from profiles where id = p_actor)) then
      return jsonb_build_object('code', 'invalid', 'reason', 'self');
    end if;
    if exists (select 1 from shift_assignments o join bookings ob on ob.id = o.booking_id
                left join profiles op on op.id = ob.worker_profile_id
                where o.shift_id in (select sa.shift_id from shift_assignments sa where sa.id = any(p_assignments))
                  and o.booking_id <> b.id and slot_holds(assignment_state(o))
                  and lower(coalesce(op.email, ob.invite_email)) = pemail) then
      return jsonb_build_object('code', 'invalid', 'reason', 'taken');
    end if;
    parent := chain_parent_of(b.id);
    insert into replacement_proposals (project_id, booking_id, parent_booking_id, proposed_by, name, email, connection_id)
    values (b.project_id, b.id, parent.id, p_actor, pname, pemail,
            (select c.id from connections c left join profiles cp on cp.id = c.worker_profile_id
              where c.hiring_org_id = b.hiring_org_id and c.state = 'active'
                and lower(coalesce(cp.email, c.invite_email)) = pemail
              order by c.accepted_at desc nulls last limit 1))
    returning id into prop;
    insert into replacement_proposal_places (proposal_id, assignment_id) select prop, x from unnest(p_assignments) x;
  end if;

  for a in select * from shift_assignments where id = any(p_assignments) for update loop
    update shift_assignments set state = 'signed_off', signed_off_at = now(), updated_at = now() where id = a.id;
    if a.kind = 'crew' then
      ids := ids || crew_assignment_signed_off(a.id, p_actor);
    else
      select * into s from shifts where id = a.shift_id;
      -- In a chain the zzp'er above him hears it: per shift, or once with the proposal, which is his to decide.
      if a.kind = 'booking' and (chain_parent_of(a.booking_id)).id is not null then
        if prop is null then
          ids := ids || notify_many(array[(chain_parent_of(a.booking_id)).worker_profile_id],
                                    (select bk.hiring_org_id from bookings bk where bk.id = a.booking_id),
                                    'shift_chain_signed_off', 'bookings', a.booking_id, s.id);
        elsif not told then
          ids := ids || notify_many(array[(chain_parent_of(a.booking_id)).worker_profile_id],
                                    (select bk.hiring_org_id from bookings bk where bk.id = a.booking_id),
                                    'replacement_proposed', 'bookings', a.booking_id, prop);
          told := true;
        end if;
      end if;
      if proj is distinct from s.project_id then
        if prop is not null and parent.id is null then
          ids := ids || notify_many(array(select planning_recipients(s.project_id)), s.org_id, 'replacement_proposed',
                                    'projects', s.project_id, prop);
        else
          ids := ids || notify_many(array(select planning_recipients(s.project_id)), s.org_id, 'shift_signed_off',
                                    'projects', s.project_id, a.id);
        end if;
        proj := s.project_id;
      end if;
    end if;
  end loop;
  return jsonb_build_object('code', 'ok', 'proposalId', prop, 'notificationIds', to_jsonb(ids));
end $$;
revoke execute on function sign_off(uuid, uuid[], jsonb) from public, anon, authenticated;
grant execute on function sign_off(uuid, uuid[], jsonb) to service_role;

-- Uitnodigen: the proposal is taken up. Returns who it is and the shifts that have not begun, for the panel of hiring
-- or the invitation to the network. All shifts begun: the proposal lapses.
create or replace function take_replacement(p_actor uuid, p_proposal uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  r replacement_proposals;
  left_over jsonb;
begin
  select * into r from replacement_proposals where id = p_proposal for update;
  if r.id is null or not decides_replacement(p_actor, r) then return jsonb_build_object('code', 'not_found'); end if;
  if r.state <> 'open' then return jsonb_build_object('code', 'conflict', 'reason', 'decided'); end if;
  select coalesce(jsonb_agg(jsonb_build_object('shiftId', sa.shift_id, 'roleId', sa.project_role_id) order by s.starts_at), '[]')
    into left_over
    from replacement_proposal_places pp join shift_assignments sa on sa.id = pp.assignment_id
    join shifts s on s.id = sa.shift_id
   where pp.proposal_id = r.id and s.removed_at is null and s.starts_at > now();
  perform set_config('kordis.actor_id', p_actor::text, true);
  if jsonb_array_length(left_over) = 0 then
    update replacement_proposals set state = 'lapsed', decided_at = now() where id = r.id;
    return jsonb_build_object('code', 'conflict', 'reason', 'lapsed');
  end if;
  update replacement_proposals set state = 'taken', decided_at = now(), decided_by = p_actor,
         connection_id = coalesce((select c.id from connections c left join profiles cp on cp.id = c.worker_profile_id
                                    join bookings bk on bk.id = r.booking_id
                                   where c.hiring_org_id = bk.hiring_org_id and c.state = 'active'
                                     and lower(coalesce(cp.email, c.invite_email)) = r.email
                                   order by c.accepted_at desc nulls last limit 1), connection_id)
   where id = r.id returning * into r;
  return jsonb_build_object('code', 'ok', 'proposalId', r.id, 'connectionId', r.connection_id, 'email', r.email,
                            'name', r.name, 'projectId', r.project_id, 'shifts', left_over);
end $$;
revoke execute on function take_replacement(uuid, uuid) from public, anon, authenticated;
grant execute on function take_replacement(uuid, uuid) to service_role;

-- Dit keer niet: the replacement hears nothing; the one who proposed hears that a replacement is chosen without him.
create or replace function decline_replacement(p_actor uuid, p_proposal uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  r replacement_proposals;
  b bookings;
begin
  select * into r from replacement_proposals where id = p_proposal for update;
  if r.id is null or not decides_replacement(p_actor, r) then return jsonb_build_object('code', 'not_found'); end if;
  if r.state <> 'open' then return jsonb_build_object('code', 'conflict', 'reason', 'decided'); end if;
  perform set_config('kordis.actor_id', p_actor::text, true);
  update replacement_proposals set state = 'declined', decided_at = now(), decided_by = p_actor where id = r.id;
  select * into b from bookings where id = r.booking_id;
  return jsonb_build_object('code', 'ok', 'notificationIds',
    to_jsonb(notify_many(array[r.proposed_by], b.worker_org_id, 'replacement_declined', 'bookings', b.id, r.id)));
end $$;
revoke execute on function decline_replacement(uuid, uuid) from public, anon, authenticated;
grant execute on function decline_replacement(uuid, uuid) to service_role;

-- From send-reminders: an open proposal whose shifts have all begun lapses.
create or replace function lapse_replacements()
returns integer language plpgsql security definer set search_path = public as $$
declare
  n integer;
begin
  update replacement_proposals r set state = 'lapsed', decided_at = now()
   where r.state = 'open'
     and not exists (select 1 from replacement_proposal_places pp join shift_assignments sa on sa.id = pp.assignment_id
                       join shifts s on s.id = sa.shift_id
                      where pp.proposal_id = r.id and s.removed_at is null and s.starts_at > now());
  get diagnostics n = row_count;
  return n;
end $$;
revoke execute on function lapse_replacements() from public, anon, authenticated;
grant execute on function lapse_replacements() to service_role;

-- F4: the proposals of the signed-in zzp'er on his job, without whether the replacement is in the network.
create or replace function booking_replacement_proposals(p_booking uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'name', r.name, 'email', r.email, 'state', r.state,
                                               'createdAt', r.created_at,
                                               'shiftIds', (select coalesce(jsonb_agg(sa.shift_id), '[]')
                                                              from replacement_proposal_places pp
                                                              join shift_assignments sa on sa.id = pp.assignment_id
                                                             where pp.proposal_id = r.id))
                    order by r.created_at), '[]')
    from replacement_proposals r
   where r.booking_id = p_booking and r.proposed_by = auth.uid()
$$;
revoke execute on function booking_replacement_proposals(uuid) from public, anon;
grant execute on function booking_replacement_proposals(uuid) to authenticated;

-- ------------------------------------------------------------------ 8. the bell
do $patch$
declare
  src text;
  a1 text := '      elsif n.kind = ''shift_signed_off_crew'' then';
  a2 text := '      elsif n.kind like ''shift\_chain\_%'' then';
begin
  src := pg_get_functiondef('notification_item_planning(notifications)'::regprocedure);
  if position(a1 in src) = 0 or position(a2 in src) = 0 then
    raise exception '0109: notification_item_planning does not contain the text to patch';
  end if;
  src := replace(src, a1,
    '      elsif n.kind = ''replacement_proposed'' then' || chr(10) ||
    '        vars := vars || (select jsonb_build_object(''name'', person_name(r.proposed_by), ''replacement'', r.name,' || chr(10) ||
    '                                                   ''count'', (select count(*) from replacement_proposal_places pp where pp.proposal_id = r.id))' || chr(10) ||
    '                           from replacement_proposals r where r.id = n.detail_id);' || chr(10) || a1);
  src := replace(src, a2,
    '      elsif n.kind like ''shift\_chain\_%'' or (n.kind = ''replacement_proposed'' and b.parent_booking_id is not null) then');
  execute src;
end $patch$;

-- The two kinds belong to the group Planning, for the bell and the preferences (H5).
do $patch$
declare
  src text;
  a1 text := 'or p_kind in (''planning_confirmed'',';
begin
  src := pg_get_functiondef('notification_group(text)'::regprocedure);
  if position(a1 in src) = 0 then raise exception '0109: notification_group does not contain the text to patch'; end if;
  execute replace(src, a1, 'or p_kind like ''replacement\_%'' ' || a1);
end $patch$;

-- The mails of a proposal (R.2): to the planners and, in a chain, to the zzp'er above him, replacement_proposed;
-- to whoever proposed, replacement_declined. Who signs off and for which shifts; never the name or the address of the
-- one proposed, that is in the app only.
alter function planning_mail_rows(uuid[]) rename to planning_mail_rows_without_replacements;

create function planning_mail_rows(p_ids uuid[])
returns table (notification_id uuid, kind text, to_email text, audience text, project_id uuid, project_name text, org_name text,
               booking_id uuid, shift_name text, shift_day date, start_time text, end_time text, next_day boolean,
               was_start text, was_end text, was_next_day boolean, person_name text, shifts jsonb)
language sql stable security definer set search_path = public as $$
  select * from planning_mail_rows_without_replacements(p_ids)
  union all
  select n.id, n.kind, pr.email,
         case when n.subject_table = 'projects' then 'company' else 'worker' end,
         p.id, p.name, org_display_name(b.hiring_org_id),
         case when n.kind = 'replacement_proposed' and n.subject_table = 'bookings' then r.parent_booking_id else r.booking_id end,
         null, null, null, null, null, null, null, null,
         person_name(r.proposed_by),
         coalesce((select jsonb_agg(shift_mail_line(s) order by s.starts_at)
                     from replacement_proposal_places pp
                     join shift_assignments a on a.id = pp.assignment_id
                     join shifts s on s.id = a.shift_id
                    where pp.proposal_id = r.id), '[]'::jsonb)
    from notifications n
    join replacement_proposals r on r.id = n.detail_id
    join bookings b on b.id = r.booking_id
    join projects p on p.id = r.project_id
    join profiles pr on pr.id = n.profile_id and pr.deleted_at is null
   where n.id = any(p_ids) and n.kind in ('replacement_proposed', 'replacement_declined')
   order by 3
$$;

revoke execute on function planning_mail_rows(uuid[]), planning_mail_rows_without_replacements(uuid[]) from public, anon, authenticated;
grant execute on function planning_mail_rows(uuid[]) to service_role;

-- R.4: what the screens read. The open proposals of a project for whoever plans it, without the ones in a chain
-- (those are for the zzp'er above him); the same for that zzp'er on his own job; and in Rond maken the request a
-- planner can remind (Herinneren).
create function project_replacement_proposals(p_project uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', r.id, 'bookingId', r.booking_id, 'proposerName', person_name(r.proposed_by),
           'name', r.name, 'email', r.email, 'connectionId', r.connection_id, 'createdAt', r.created_at,
           'shifts', (select coalesce(jsonb_agg(jsonb_build_object('shiftId', sa.shift_id, 'roleId', sa.project_role_id,
                                                                   'assignmentId', sa.id) order by s.starts_at), '[]')
                        from replacement_proposal_places pp
                        join shift_assignments sa on sa.id = pp.assignment_id
                        join shifts s on s.id = sa.shift_id
                       where pp.proposal_id = r.id))
         order by r.created_at), '[]')
    from replacement_proposals r
   where r.project_id = p_project and r.state = 'open' and r.parent_booking_id is null
     and auth.uid() in (select planning_recipients(r.project_id))
$$;

create function booking_chain_replacement_proposals(p_booking uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', r.id, 'bookingId', r.booking_id, 'proposerName', person_name(r.proposed_by),
           'name', r.name, 'email', r.email, 'connectionId', r.connection_id, 'createdAt', r.created_at,
           'shiftIds', (select coalesce(jsonb_agg(sa.shift_id), '[]')
                          from replacement_proposal_places pp join shift_assignments sa on sa.id = pp.assignment_id
                         where pp.proposal_id = r.id))
         order by r.created_at), '[]')
    from replacement_proposals r
    join bookings parent on parent.id = r.parent_booking_id
   where r.parent_booking_id = p_booking and r.state = 'open' and parent.worker_profile_id = auth.uid()
$$;

revoke execute on function project_replacement_proposals(uuid), booking_chain_replacement_proposals(uuid) from public, anon;
grant execute on function project_replacement_proposals(uuid), booking_chain_replacement_proposals(uuid) to authenticated;

do $patch$
declare
  src text;
  a1 text := '''step'', booking_step_inputs(b.id),';
begin
  src := pg_get_functiondef('project_people(uuid)'::regprocedure);
  if position(a1 in src) = 0 then raise exception '0109: project_people does not contain the text to patch'; end if;
  execute replace(src, a1, a1 || '
                 ''signatureRequestId'', (select sr.id from signature_requests sr
                                          join documents d on d.id = sr.document_id
                                          join dossiers x on x.id = d.generated_from_dossier_id
                                         where x.booking_id = b.id and d.kind = ''agreement'' and d.withdrawn_at is null
                                           and sr.signer_profile_id = b.worker_profile_id
                                           and signing_status(sr, d) in (''awaiting_signature'', ''expired'')
                                         order by sr.created_at desc limit 1),');
end $patch$;

-- R.4: in a chain the zzp'er above him reads whom he proposes, as the planner does.
do $patch$
declare
  src text;
  a1 text := '      if n.kind like ''review\_%'' then
        target := jsonb_build_object(''side'', case when b.worker_profile_id = me then ''worker'' else ''hiring'' end,';
begin
  src := pg_get_functiondef('notification_item_planning(notifications)'::regprocedure);
  if position(a1 in src) = 0 then raise exception '0109: notification_item_planning does not contain the bookings branch'; end if;
  execute replace(src, a1,
    '      if n.kind = ''replacement_proposed'' then' || chr(10) ||
    '        vars := vars || (select jsonb_build_object(''name'', person_name(r.proposed_by), ''replacement'', r.name,' || chr(10) ||
    '                                                   ''count'', (select count(*) from replacement_proposal_places pp where pp.proposal_id = r.id))' || chr(10) ||
    '                           from replacement_proposals r where r.id = n.detail_id);' || chr(10) ||
    '      end if;' || chr(10) || a1);
end $patch$;
