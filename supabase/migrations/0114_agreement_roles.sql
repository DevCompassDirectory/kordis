-- 0114 Een vaste afspraak per rol, en andere voorwaarden bij een antwoord (ARCHITECTUUR 3.143, DATABASE 16.14).
--
-- 1. A standing agreement holds for the work roles the company chose. None chosen is every role, as before.
-- 2. Where an agreement is picked (Persoon inhuren, an answer to an inquiry, the job), only one that covers the role.
-- 3. With an agreement that covers the role, a zzp'er may still answer with his own terms; Inplannen says they differ.

alter table standing_agreements add column work_role_ids uuid[] not null default '{}';

-- True when the agreement has no roles, or holds for the work role of every given project role.
create function agreement_covers(p_agreement uuid, p_project_roles uuid[])
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((
    select cardinality(s.work_role_ids) = 0
           or not exists (select 1 from project_roles pr
                           where pr.id = any (coalesce(p_project_roles, '{}')) and pr.work_role_id <> all (s.work_role_ids))
      from standing_agreements s where s.id = p_agreement), false)
$$;

-- The roles of an agreement, by name, to show with it. Empty is every role.
create function agreement_roles(p_agreement uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', w.id, 'name', w.name) order by w.name), '[]'::jsonb)
    from standing_agreements s join work_roles w on w.id = any (s.work_role_ids)
   where s.id = p_agreement
$$;

-- The agreements that hold on a line of an inquiry: on its first day and for its role.
create function inquiry_agreements(p_connection uuid, p_day date, p_role uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name, 'from', s.effective_from,
                                               'terms', terms_values(s.terms_set_id))
                            order by s.effective_from desc), '[]'::jsonb)
    from standing_agreements s
   where s.connection_id = p_connection and s.state = 'signed' and s.effective_from <= p_day
     and agreement_covers(s.id, array[p_role])
$$;

revoke execute on function agreement_covers(uuid, uuid[]), agreement_roles(uuid), inquiry_agreements(uuid, date, uuid)
  from public, anon, authenticated;

-- Proposing gets the roles: p_work_roles, only from the company side. A counter without roles keeps them; a new
-- version (p_supersedes) without roles takes those of the one it replaces.
drop function propose_standing_terms(uuid, uuid, uuid, text, date, jsonb, uuid, uuid, text);
create or replace function propose_standing_terms(
  p_actor uuid, p_connection uuid, p_agreement uuid, p_name text, p_effective_from date,
  p_terms jsonb, p_own_terms uuid default null, p_supersedes uuid default null, p_note text default null,
  p_work_roles uuid[] default null,
  out code text, out agreement_id uuid, out proposal_id uuid, out side text, out sender_name text,
  out sender_org text, out recipients jsonb, out connection_id uuid, out recipient_side text
)
language plpgsql security definer set search_path = public as $$
declare
  c connections;
  s standing_agreements;
  open_p terms_proposals;
  values_in jsonb := p_terms;
  set_name text := trim(coalesce(p_name, ''));
  author_org uuid;
  ts uuid;
  roles uuid[];
begin
  if p_agreement is not null then
    select * into s from standing_agreements where id = p_agreement for update;
    if s.id is null then code := 'not_found'; return; end if;
    select * into c from connections where id = s.connection_id;
  else
    select * into c from connections where id = p_connection;
  end if;
  if c.id is null then code := 'not_found'; return; end if;
  side := connection_side_of(p_actor, c);
  if side is null then code := 'not_found'; return; end if;

  if c.state = 'invited' then
    if side <> c.initiated_by_side or p_agreement is not null or p_supersedes is not null
       or exists (select 1 from standing_agreements x where x.connection_id = c.id) then
      code := 'not_allowed'; return;
    end if;
  elsif c.state <> 'active' then
    code := 'not_allowed'; return;
  end if;

  if p_own_terms is not null then
    if side <> 'worker' or p_terms is not null then code := 'invalid'; return; end if;
    select terms_values(o.terms_set_id) into values_in from own_terms o
     where o.id = p_own_terms and o.org_id = c.worker_org_id and o.archived_at is null;
    if values_in is null then code := 'not_found'; return; end if;
  end if;

  if p_agreement is not null then
    -- A counter: only to an open proposal of the other side. Name and date may change with it.
    select * into open_p from terms_proposals
     where standing_agreement_id = s.id and state = 'open' order by created_at desc limit 1 for update;
    if s.state <> 'proposed' or open_p.id is null or open_p.side = side or p_supersedes is not null then
      code := 'conflict'; return;
    end if;
  else
    if p_supersedes is not null and not exists (
         select 1 from standing_agreements x where x.id = p_supersedes and x.connection_id = c.id and x.state = 'signed') then
      code := 'not_found'; return;
    end if;
  end if;

  if p_agreement is null and (set_name = '' or length(set_name) > 80) then code := 'invalid'; return; end if;
  if set_name <> '' and length(set_name) > 80 then code := 'invalid'; return; end if;
  if p_effective_from is null and p_agreement is null then code := 'invalid'; return; end if;
  if p_effective_from is not null and p_effective_from < current_date
     and (p_agreement is null or p_effective_from is distinct from s.effective_from) then
    code := 'invalid'; return;
  end if;
  if length(coalesce(p_note, '')) > 2000 then code := 'invalid'; return; end if;

  -- The roles it holds for (ARCHITECTUUR 3.143): work roles of the company, chosen by the company side. None is all.
  if p_work_roles is not null then
    if side <> 'hiring_org' or cardinality(p_work_roles) > 50 then code := 'invalid'; return; end if;
    roles := array(select distinct x from unnest(p_work_roles) x where x is not null order by 1);
    if exists (select 1 from unnest(roles) x
                where not exists (select 1 from work_roles w where w.id = x and w.org_id = c.hiring_org_id and w.archived_at is null)) then
      code := 'invalid'; return;
    end if;
  end if;

  author_org := case when side = 'hiring_org' then c.hiring_org_id else c.worker_org_id end;
  ts := insert_agreement_terms(author_org, p_actor, values_in);
  if ts is null then code := 'invalid'; return; end if;

  perform set_config('kordis.actor_id', p_actor::text, true);
  if p_agreement is null then
    insert into standing_agreements (connection_id, name, terms_set_id, state, effective_from, supersedes_id, created_by,
                                     work_role_ids)
    values (c.id, set_name, ts, 'proposed', p_effective_from, p_supersedes, p_actor,
            coalesce(roles, (select x.work_role_ids from standing_agreements x where x.id = p_supersedes), '{}'))
    returning * into s;
  else
    update terms_proposals set state = 'countered', responded_by = p_actor, responded_at = now() where id = open_p.id;
    update standing_agreements
       set terms_set_id = ts,
           name = case when set_name = '' then name else set_name end,
           effective_from = coalesce(p_effective_from, effective_from),
           work_role_ids = coalesce(roles, work_role_ids),
           updated_at = now()
     where id = s.id
    returning * into s;
  end if;
  insert into terms_proposals (standing_agreement_id, terms_set_id, side, proposed_by, note)
  values (s.id, ts, side, p_actor, nullif(trim(coalesce(p_note, '')), ''))
  returning id into proposal_id;

  insert into notifications (profile_id, org_id, kind, subject_table, subject_id)
  select r.profile_id, r.org_id, 'terms_proposed', 'standing_agreements', s.id
    from connection_side_people(c, case when side = 'hiring_org' then 'worker' else 'hiring_org' end) r;
  select coalesce(jsonb_agg(r.email), '[]') into recipients
    from connection_side_people(c, case when side = 'hiring_org' then 'worker' else 'hiring_org' end) r;

  code := 'ok';
  agreement_id := s.id;
  connection_id := c.id;
  recipient_side := case when side = 'hiring_org' then 'worker' else 'hiring_org' end;
  sender_name := person_name(p_actor);
  sender_org := org_display_name(author_org);
end $$;
revoke execute on function propose_standing_terms(uuid, uuid, uuid, text, date, jsonb, uuid, uuid, text, uuid[]) from public, anon, authenticated;
grant execute on function propose_standing_terms(uuid, uuid, uuid, text, date, jsonb, uuid, uuid, text, uuid[]) to service_role;

do $$
declare
  fixes text[][] := array[
    -- Persoon inhuren: the roles of the project it covers go along, so the form offers it only for those.
    ['hire_candidates(uuid,uuid,boolean)',
     'jsonb_build_object(''id'', s.id, ''name'', s.name, ''effective_from'', s.effective_from,',
     'jsonb_build_object(''id'', s.id, ''name'', s.name, ''effective_from'', s.effective_from,
                                     ''covers'', (select coalesce(jsonb_agg(pr.id), ''[]'') from project_roles pr
                                                   where pr.project_id = p_project and agreement_covers(s.id, array[pr.id])),'],
    -- Saving the booking: the agreement covers its roles.
    ['save_booking_draft(uuid,uuid,uuid,text,text,uuid[],date,date,timestamp with time zone,text,uuid,jsonb,text,uuid,text,jsonb,uuid)',
     'where id = p_agreement and connection_id = conn and state = ''signed'' and effective_from <= p_starts;',
     'where id = p_agreement and connection_id = conn and state = ''signed'' and effective_from <= p_starts
       and agreement_covers(id, coalesce(p_roles, ''{}''));'],
    -- The job: the zzp'er picks only an agreement that covers its roles.
    ['job_view_base(bookings,uuid)',
     'and s.effective_from <= b.starts_on and s.id is distinct from b.standing_agreement_id) end',
     'and s.effective_from <= b.starts_on and s.id is distinct from b.standing_agreement_id
                       and agreement_covers(s.id, array(select br.project_role_id from booking_roles br where br.booking_id = b.id))) end'],
    ['propose_job_terms(uuid,uuid,jsonb,uuid,text)',
     'and x.state = ''signed'' and x.effective_from <= b.starts_on;',
     'and x.state = ''signed'' and x.effective_from <= b.starts_on
         and agreement_covers(x.id, array(select br.project_role_id from booking_roles br where br.booking_id = b.id));'],
    -- An inquiry: per line the agreements for its role.
    ['inquiry_for_recipient(inquiry_recipients)',
     'inquiry_agreements(c.id, it.starts_on)',
     'inquiry_agreements(c.id, it.starts_on, it.project_role_id)'],
    -- Answering: an agreement only for a role it covers. Own terms may go along with an agreement that holds.
    ['respond_to_inquiry_as_unchecked(uuid,uuid,jsonb)',
     'and s.effective_from <= it.starts_on) then',
     'and s.effective_from <= it.starts_on
                                                  and agreement_covers(s.id, array[it.project_role_id])) then'],
    ['respond_to_inquiry_as_unchecked(uuid,uuid,jsonb)',
     'where s.connection_id = c.id and s.state = ''signed'' and s.effective_from <= it.starts_on;',
     'where s.connection_id = c.id and s.state = ''signed'' and s.effective_from <= it.starts_on
           and agreement_covers(s.id, array[it.project_role_id]);'],
    -- Inplannen: own terms while an agreement holds for the role say so (Andere voorwaarden dan de vaste afspraak).
    ['project_provisional(uuid)',
     '''values'', terms_values(r.proposed_terms_set_id), ''note'', r.terms_note) end',
     '''values'', terms_values(r.proposed_terms_set_id), ''note'', r.terms_note,
                      ''differs'', exists (select 1 from standing_agreements s2
                                          where s2.connection_id = c.id and s2.state = ''signed''
                                            and s2.effective_from <= (sh.starts_at at time zone ''Europe/Amsterdam'')::date
                                            and agreement_covers(s2.id, array[it.project_role_id]))) end'],
    -- A booking takes the one agreement on its own only when it covers its roles.
    ['apply_standing_agreement(uuid,uuid)',
     'and effective_from <= b.starts_on;',
     'and effective_from <= b.starts_on
     and agreement_covers(id, array(select br.project_role_id from booking_roles br where br.booking_id = b.id));'],
    ['apply_standing_agreement(uuid,uuid)',
     'and (target_agreement is null or id = target_agreement);',
     'and (target_agreement is null or id = target_agreement)
     and agreement_covers(id, array(select br.project_role_id from booking_roles br where br.booking_id = b.id));'],
    -- The agreements of a connection show their roles.
    ['connection_agreements(uuid)',
     '''supersedes_name'',',
     '''work_roles'', agreement_roles(s.id), ''supersedes_name'',']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then raise exception '0114: % does not contain %', fixes[i][1], fixes[i][2]; end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;
