-- 0069 Planning: the chat of a project and Berichten (step P.4, J4, J8, E00 1, ARCHITECTUUR 3.89, DATABASE 9.2).
--
-- Three tables serve both pages: conversations (kind project, connection or colleague), conversation_messages and
-- conversation_reads. A later migration adds the kind supplier (two companies, J10); this one does not.
--
-- Who reads a conversation is never a list of its own. A function works it out each time: for a project chat from
-- the company (owner, planner, the leads of the project), the slots in Team that hold and the crew hook; for a
-- conversation with someone in the network from the owner and planners and that person; between colleagues the
-- two of them while both are active. Who goes off a project, a relation or a company reads nothing more at once.
--
-- The messages of a job stay booking_messages, with booking_messages_for and post-booking-message (9.2, 3.69).
-- conversation_reads also keeps up to where someone read those, and whether he muted them, so Berichten counts
-- them with the rest.
--
-- A message is never changed or removed, and nothing of it reaches a dossier, a snapshot, an export or the audit.
-- A message makes nothing new, so writing goes on after cancelling (E00 2, ARCHITECTUUR 3.89 Na opzeggen). An
-- archived project keeps its chat readable and closes it for writing (J4 5).
--
-- Writing goes through start_conversation and post_conversation_message with an actor, for the edge functions
-- start-conversation and post-conversation-message (P.6), which mail the notifications. Reading, marking as read
-- and muting are no transitions of a state: those are plain functions with auth.uid() for the browser.

-- ------------------------------------------------------------------ 1. the tables
create table conversations (
  id                uuid primary key default gen_random_uuid(),
  kind              text not null check (kind in ('project', 'connection', 'colleague')),
  -- The company: of the project, the hiring side of the relation, or the company of the two colleagues.
  org_id            uuid not null references organizations(id) on delete cascade,
  project_id        uuid references projects(id) on delete cascade,
  -- kind connection: the other side, as in connections (worker_org_id, worker_profile_id).
  worker_org_id     uuid references organizations(id) on delete cascade,
  worker_profile_id uuid references profiles(id) on delete cascade,
  -- kind colleague: the two members, the lower id first, so a pair has one conversation.
  profile_a         uuid references profiles(id) on delete cascade,
  profile_b         uuid references profiles(id) on delete cascade,
  created_by        uuid references profiles(id) on delete set null,
  created_at        timestamptz not null default now(),
  last_message_at   timestamptz,
  check ((kind = 'project') = (project_id is not null)),
  check ((kind = 'connection') = (worker_org_id is not null and worker_profile_id is not null)),
  check (kind = 'connection' or (worker_org_id is null and worker_profile_id is null)),
  check ((kind = 'colleague') = (profile_a is not null and profile_b is not null)),
  check (kind = 'colleague' or (profile_a is null and profile_b is null)),
  check (profile_a is null or profile_a < profile_b),
  check (worker_org_id is null or worker_org_id <> org_id)
);
create unique index conversations_one_project on conversations (project_id) where kind = 'project';
create unique index conversations_one_connection on conversations (org_id, worker_org_id, worker_profile_id) where kind = 'connection';
create unique index conversations_one_pair on conversations (org_id, profile_a, profile_b) where kind = 'colleague';
create index on conversations (org_id);
create index on conversations (worker_profile_id) where worker_profile_id is not null;
create index on conversations (profile_a) where profile_a is not null;
create index on conversations (profile_b) where profile_b is not null;

-- As booking_messages (9.2): only text, up to 4000 characters, never changed. A sender who leaves keeps his name
-- on what he wrote (J4 5).
create table conversation_messages (
  id                uuid primary key default gen_random_uuid(),
  conversation_id   uuid not null references conversations(id) on delete cascade,
  sender_profile_id uuid not null references profiles(id),
  body              text not null check (length(body) between 1 and 4000),
  created_at        timestamptz not null default clock_timestamp()
);
create index on conversation_messages (conversation_id, created_at);

-- Per person: up to where he read (the moment of the last message he saw) and whether he muted it. For a
-- conversation, or for the messages of a job (booking_messages).
create table conversation_reads (
  id              uuid primary key default gen_random_uuid(),
  profile_id      uuid not null references profiles(id) on delete cascade,
  conversation_id uuid references conversations(id) on delete cascade,
  booking_id      uuid references bookings(id) on delete cascade,
  read_until      timestamptz,
  muted           boolean not null default false,
  updated_at      timestamptz not null default now(),
  check (num_nonnulls(conversation_id, booking_id) = 1)
);
create unique index conversation_reads_one_conversation on conversation_reads (profile_id, conversation_id) where conversation_id is not null;
create unique index conversation_reads_one_job on conversation_reads (profile_id, booking_id) where booking_id is not null;
create index on conversation_reads (conversation_id);
create index on conversation_reads (booking_id);

-- Every project has its chat, from the start (J4 5 Nog geen berichten).
create or replace function project_conversation_new()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into conversations (kind, org_id, project_id) values ('project', new.org_id, new.id)
  on conflict (project_id) where kind = 'project' do nothing;
  return new;
end $$;
create trigger project_conversation_new after insert on projects
  for each row execute function project_conversation_new();
insert into conversations (kind, org_id, project_id) select 'project', p.org_id, p.id from projects p
on conflict (project_id) where kind = 'project' do nothing;

-- ------------------------------------------------------------------ 2. who reads along
-- The hook for crew: the owner and planners of a supplier that gave names for the project (J4 7). A later
-- migration replaces this; until then nobody. The crewleden themselves never read along.
create or replace function crew_project_readers(p_project uuid)
returns setof uuid language sql stable security definer set search_path = public as $$
  select null::uuid where false
$$;

-- Who reads the chat of a project, with the group of Wie leest mee (J4 3): the company, employees with a shift,
-- zzp'ers with an accepted shift, and suppliers. A slot of a zzp'er counts from accepted (J4 7, chat.notYet):
-- invited is not yet, signed off, declined or a cancelled job is no more.
create or replace function project_chat_reader_groups(p_project uuid)
returns table (profile_id uuid, reader_group text)
language sql stable security definer set search_path = public as $$
  select distinct on (x.profile_id) x.profile_id, x.reader_group
    from (select r as profile_id, 'org' as reader_group, 1 as rank from planning_recipients(p_project) r
          union all
          select assignment_profile(a), case a.kind when 'employee' then 'employees' else 'workers' end,
                 case a.kind when 'employee' then 2 else 3 end
            from shift_assignments a join shifts s on s.id = a.shift_id
           where s.project_id = p_project
             and a.kind in ('employee', 'booking')
             and assignment_state(a) in ('employee', 'accepted', 'awaiting_times')
             and (a.kind <> 'employee'
                  or exists (select 1 from org_members m where m.id = a.org_member_id and m.is_active))
          union all
          select r, 'suppliers', 4 from crew_project_readers(p_project) r) x
   where x.profile_id is not null
   order by x.profile_id, x.rank
$$;

create or replace function project_chat_readers(p_project uuid)
returns setof uuid language sql stable security definer set search_path = public as $$
  select g.profile_id from project_chat_reader_groups(p_project) g
$$;

-- Who reads a conversation. With someone in the network: the owner and planners of the company and that person,
-- also after the relation ended, so it stays readable (J8 5). Between colleagues: the two, while each is active.
create or replace function conversation_readers(c conversations)
returns setof uuid language sql stable security definer set search_path = public as $$
  select r from project_chat_readers(c.project_id) r where c.kind = 'project'
  union
  select c.worker_profile_id where c.kind = 'connection'
  union
  select m.profile_id from org_members m
   where c.kind = 'connection' and m.org_id = c.org_id and m.is_active and m.role in ('owner', 'planner')
  union
  select m.profile_id from org_members m
   where c.kind = 'colleague' and m.org_id = c.org_id and m.is_active and m.profile_id in (c.profile_a, c.profile_b)
$$;

create or replace function conversation_reads_as(p_profile uuid, c conversations)
returns boolean language sql stable security definer set search_path = public as $$
  select p_profile is not null and exists (select 1 from conversation_readers(c) r where r = p_profile)
$$;

-- Why no one can write any more, or null: the project is archived, the relation ended, a colleague lost access.
create or replace function conversation_closed(c conversations)
returns text language sql stable security definer set search_path = public as $$
  select case c.kind
    when 'project' then
      case when exists (select 1 from projects p where p.id = c.project_id and p.archived_at is not null) then 'archived' end
    when 'connection' then
      case when not exists (select 1 from connections k
                             where k.hiring_org_id = c.org_id and k.worker_org_id = c.worker_org_id
                               and k.worker_profile_id = c.worker_profile_id and k.state = 'active')
           then 'connection_ended' end
    when 'colleague' then
      case when (select count(*) from org_members m
                  where m.org_id = c.org_id and m.is_active and m.profile_id in (c.profile_a, c.profile_b)) < 2
           then 'colleague_gone' end
  end
$$;

-- As which company someone reads a conversation, for the list per company (J8 5 Werken voor twee ondernemingen)
-- and for the org of his notification. In a project chat: the company of the project for its members, the own
-- company of a zzp'er from his job. The crew hook gives no company yet: the later migration replaces this too.
create or replace function conversation_reader_org(c conversations, p_profile uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select case c.kind
    when 'project' then coalesce(
      (select c.org_id where exists (select 1 from org_members m
                                      where m.org_id = c.org_id and m.profile_id = p_profile and m.is_active)),
      (select b.worker_org_id from shift_assignments a join shifts s on s.id = a.shift_id
         join bookings b on b.id = a.booking_id
        where s.project_id = c.project_id and b.worker_profile_id = p_profile
          and assignment_state(a) in ('accepted', 'awaiting_times')
        limit 1))
    when 'connection' then case when p_profile = c.worker_profile_id then c.worker_org_id else c.org_id end
    when 'colleague' then c.org_id
  end
$$;

-- The policy helper: may the reader read this conversation.
create or replace function conversation_readable(p_conversation uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from conversations c where c.id = p_conversation and conversation_reads_as(auth.uid(), c))
$$;

-- The messages of a job, for either side of it, as booking_messages_for (0046).
create or replace function job_messages_reads_as(p_profile uuid, b bookings)
returns boolean language sql stable security definer set search_path = public as $$
  select p_profile is not null and b.state <> 'draft'
     and (is_job_worker(p_profile, b) or can_manage_bookings_as(p_profile, b.hiring_org_id, b.project_id))
$$;

-- ------------------------------------------------------------------ 3. starting and writing
-- Start a conversation, or find the one there is (J8 4 Nieuw bericht). p_org: the company the actor works as.
--   connection, from the company: the owner or a planner of p_org; p_with is a person with an active relation.
--   connection, from the person: p_org is his own company, p_with the company he has an active relation with.
--   colleague: both active members of p_org; p_with is the other person.
-- A project chat or a job is never started here: those exist already.
-- Codes: ok, not_allowed (not a member, or not owner or planner), no_relation (messages.new.error), invalid.
create or replace function start_conversation(p_actor uuid, p_org uuid, p_kind text, p_with uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  k connections;
  conv uuid;
  made boolean := false;
  lo uuid;
  hi uuid;
begin
  perform set_config('kordis.actor_id', p_actor::text, true);
  if p_actor is null or p_org is null or p_with is null or p_kind is null
     or p_kind not in ('connection', 'colleague') or p_with = p_actor then
    return jsonb_build_object('code', 'invalid');
  end if;
  if not exists (select 1 from org_members m where m.org_id = p_org and m.profile_id = p_actor and m.is_active) then
    return jsonb_build_object('code', 'not_allowed');
  end if;

  if p_kind = 'colleague' then
    if not exists (select 1 from org_members m where m.org_id = p_org and m.profile_id = p_with and m.is_active) then
      return jsonb_build_object('code', 'no_relation');
    end if;
    lo := least(p_actor, p_with);
    hi := greatest(p_actor, p_with);
    select id into conv from conversations where kind = 'colleague' and org_id = p_org and profile_a = lo and profile_b = hi;
    if conv is null then
      insert into conversations (kind, org_id, profile_a, profile_b, created_by)
      values ('colleague', p_org, lo, hi, p_actor)
      on conflict (org_id, profile_a, profile_b) where kind = 'colleague' do nothing
      returning id into conv;
      made := conv is not null;
      if conv is null then
        select id into conv from conversations where kind = 'colleague' and org_id = p_org and profile_a = lo and profile_b = hi;
      end if;
    end if;
    return jsonb_build_object('code', 'ok', 'conversationId', conv, 'created', made);
  end if;

  -- From the company: the person in its network.
  select * into k from connections c
   where c.hiring_org_id = p_org and c.worker_profile_id = p_with and c.state = 'active'
   order by c.accepted_at desc nulls last limit 1;
  if found then
    if not exists (select 1 from org_members m where m.org_id = p_org and m.profile_id = p_actor and m.is_active
                     and m.role in ('owner', 'planner')) then
      return jsonb_build_object('code', 'not_allowed');
    end if;
  else
    -- From the person: the company that hires him.
    select * into k from connections c
     where c.worker_org_id = p_org and c.worker_profile_id = p_actor and c.hiring_org_id = p_with and c.state = 'active'
     order by c.accepted_at desc nulls last limit 1;
    if not found then
      return jsonb_build_object('code', 'no_relation');
    end if;
  end if;
  select id into conv from conversations
   where kind = 'connection' and org_id = k.hiring_org_id and worker_org_id = k.worker_org_id
     and worker_profile_id = k.worker_profile_id;
  if conv is null then
    insert into conversations (kind, org_id, worker_org_id, worker_profile_id, created_by)
    values ('connection', k.hiring_org_id, k.worker_org_id, k.worker_profile_id, p_actor)
    on conflict (org_id, worker_org_id, worker_profile_id) where kind = 'connection' do nothing
    returning id into conv;
    made := conv is not null;
    if conv is null then
      select id into conv from conversations
       where kind = 'connection' and org_id = k.hiring_org_id and worker_org_id = k.worker_org_id
         and worker_profile_id = k.worker_profile_id;
    end if;
  end if;
  return jsonb_build_object('code', 'ok', 'conversationId', conv, 'created', made);
end $$;

-- A message. The other readers who did not mute hear it: chat_new for a project chat, at most one per hour per
-- chat (J4 8); message_new for the others, each message (G3). Never the text in a notification.
-- mailIds: the notifications that may also go by mail, at most one an hour per conversation per person (J8 8).
-- Codes: ok, not_found (not a reader: common.error.notFound), closed (archived, relation ended, colleague gone),
-- invalid (empty or over 4000 characters).
create or replace function post_conversation_message(p_actor uuid, p_conversation uuid, p_body text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  c conversations;
  body_in text := trim(coalesce(p_body, ''));
  msg uuid;
  v_at timestamptz;
  v_kind text;
  recips uuid[];
  mail_to uuid[];
  grp record;
  ids uuid[] := '{}';
  mail_ids uuid[] := '{}';
begin
  select * into c from conversations where id = p_conversation for update;
  if not found or not conversation_reads_as(p_actor, c) then
    return jsonb_build_object('code', 'not_found');
  end if;
  if conversation_closed(c) is not null then
    return jsonb_build_object('code', 'closed', 'reason', conversation_closed(c));
  end if;
  if body_in = '' or length(body_in) > 4000 then
    return jsonb_build_object('code', 'invalid');
  end if;
  perform set_config('kordis.actor_id', p_actor::text, true);
  v_kind := case c.kind when 'project' then 'chat_new' else 'message_new' end;

  -- Who hears it: the readers, without the sender and without who muted it.
  recips := array(select r from conversation_readers(c) r
                   where r <> p_actor
                     and not exists (select 1 from conversation_reads cr
                                      where cr.conversation_id = c.id and cr.profile_id = r and cr.muted));
  -- Who heard it in the last hour: for the chat no new notification, for the others no new mail.
  mail_to := array(select r from unnest(recips) r
                    where not exists (select 1 from notifications n
                                       where n.profile_id = r and n.kind = v_kind and n.subject_table = 'conversations'
                                         and n.subject_id = c.id and n.created_at > now() - interval '1 hour'));
  if v_kind = 'chat_new' then recips := mail_to; end if;

  insert into conversation_messages (conversation_id, sender_profile_id, body)
  values (c.id, p_actor, body_in) returning id, created_at into msg, v_at;
  update conversations set last_message_at = v_at where id = c.id;
  insert into conversation_reads (profile_id, conversation_id, read_until)
  values (p_actor, c.id, v_at)
  on conflict (profile_id, conversation_id) where conversation_id is not null
  do update set read_until = greatest(conversation_reads.read_until, excluded.read_until), updated_at = now();

  for grp in select conversation_reader_org(c, r) as org, array_agg(r) as who
               from unnest(recips) r group by 1 loop
    ids := ids || notify_many(grp.who, grp.org, v_kind, 'conversations', c.id, c.project_id);
  end loop;
  mail_ids := array(select n.id from notifications n where n.id = any(ids) and n.profile_id = any(mail_to));
  return jsonb_build_object('code', 'ok', 'conversationId', c.id, 'messageId', msg,
                            'notificationIds', to_jsonb(ids), 'mailIds', to_jsonb(mail_ids));
end $$;

-- ------------------------------------------------------------------ 4. read, mute (the browser, no transitions)
-- Up to the newest message, for a conversation or for the messages of a job (exactly one of the two).
-- Codes: ok, not_found, invalid.
create or replace function mark_conversation_read(p_conversation uuid, p_booking uuid)
returns text language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  c conversations;
  b bookings;
  upto timestamptz;
begin
  if me is null then return 'not_found'; end if;
  if num_nonnulls(p_conversation, p_booking) <> 1 then return 'invalid'; end if;
  if p_conversation is not null then
    select * into c from conversations where id = p_conversation;
    if not found or not conversation_reads_as(me, c) then return 'not_found'; end if;
    select max(m.created_at) into upto from conversation_messages m where m.conversation_id = c.id;
    insert into conversation_reads (profile_id, conversation_id, read_until) values (me, c.id, upto)
    on conflict (profile_id, conversation_id) where conversation_id is not null
    do update set read_until = greatest(conversation_reads.read_until, excluded.read_until), updated_at = now();
  else
    select * into b from bookings where id = p_booking;
    if not found or not job_messages_reads_as(me, b) then return 'not_found'; end if;
    select max(m.created_at) into upto from booking_messages m where m.booking_id = b.id;
    insert into conversation_reads (profile_id, booking_id, read_until) values (me, b.id, upto)
    on conflict (profile_id, booking_id) where booking_id is not null
    do update set read_until = greatest(conversation_reads.read_until, excluded.read_until), updated_at = now();
  end if;
  return 'ok';
end $$;

-- Mute or unmute, for oneself (J4 4, J8 4). A muted conversation gives no notification and is not counted.
-- A job keeps its notifications from post-booking-message (TEKSTEN-APP-MPB 2): muting it only leaves the count.
create or replace function set_conversation_muted(p_conversation uuid, p_booking uuid, p_muted boolean)
returns text language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  c conversations;
  b bookings;
begin
  if me is null then return 'not_found'; end if;
  if num_nonnulls(p_conversation, p_booking) <> 1 or p_muted is null then return 'invalid'; end if;
  if p_conversation is not null then
    select * into c from conversations where id = p_conversation;
    if not found or not conversation_reads_as(me, c) then return 'not_found'; end if;
    insert into conversation_reads (profile_id, conversation_id, muted) values (me, c.id, p_muted)
    on conflict (profile_id, conversation_id) where conversation_id is not null
    do update set muted = excluded.muted, updated_at = now();
  else
    select * into b from bookings where id = p_booking;
    if not found or not job_messages_reads_as(me, b) then return 'not_found'; end if;
    insert into conversation_reads (profile_id, booking_id, muted) values (me, b.id, p_muted)
    on conflict (profile_id, booking_id) where booking_id is not null
    do update set muted = excluded.muted, updated_at = now();
  end if;
  return 'ok';
end $$;

-- ------------------------------------------------------------------ 5. reading
-- The name of the other, as Berichten calls him (TEKSTEN-APP-MPB 2): for the company the person, for the person
-- the company, between colleagues the colleague; a project chat is its project.
create or replace function conversation_other_name(c conversations, p_profile uuid)
returns text language sql stable security definer set search_path = public as $$
  select case c.kind
    when 'project' then (select p.name from projects p where p.id = c.project_id)
    when 'connection' then case when p_profile = c.worker_profile_id then org_display_name(c.org_id)
                                else person_name(c.worker_profile_id) end
    when 'colleague' then person_name(case when p_profile = c.profile_a then c.profile_b else c.profile_a end)
  end
$$;

-- One line of the list: never a price, a role of the job or a dossier.
create or replace function conversation_item(c conversations, p_profile uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'kind', c.kind, 'id', c.id, 'projectId', c.project_id,
    'projectName', (select p.name from projects p where p.id = c.project_id),
    'name', conversation_other_name(c, p_profile),
    'otherProfileId', case c.kind
       when 'connection' then case when p_profile = c.worker_profile_id then null else c.worker_profile_id end
       when 'colleague' then case when p_profile = c.profile_a then c.profile_b else c.profile_a end end,
    'otherOrgId', case when c.kind = 'connection' and p_profile = c.worker_profile_id then c.org_id end,
    'lastBody', left(split_part(last.body, E'\n', 1), 200), 'lastMine', last.sender_profile_id = p_profile,
    'lastAt', last.created_at,
    'unread', (select count(*) from conversation_messages m
                where m.conversation_id = c.id and m.sender_profile_id <> p_profile
                  and m.created_at > coalesce(cr.read_until, '-infinity')),
    'muted', coalesce(cr.muted, false),
    'closed', conversation_closed(c))
    from (select 1) one
    left join lateral (select m.body, m.sender_profile_id, m.created_at from conversation_messages m
                        where m.conversation_id = c.id order by m.created_at desc limit 1) last on true
    left join conversation_reads cr on cr.conversation_id = c.id and cr.profile_id = p_profile
$$;

create or replace function job_messages_item(b bookings, p_profile uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'kind', 'job', 'id', b.id, 'projectId', b.project_id,
    'projectName', (select p.name from projects p where p.id = b.project_id),
    'name', case when is_job_worker(p_profile, b) then org_display_name(b.hiring_org_id)
                 else coalesce(nullif(person_name(b.worker_profile_id), ''), b.invite_name) end,
    'jobState', b.state,
    'lastBody', left(split_part(last.body, E'\n', 1), 200), 'lastMine', last.sender_profile_id = p_profile,
    'lastAt', last.created_at,
    'unread', (select count(*) from booking_messages m
                where m.booking_id = b.id and m.sender_profile_id <> p_profile
                  and m.created_at > coalesce(cr.read_until, '-infinity')),
    'muted', coalesce(cr.muted, false),
    'closed', null)
    from (select 1) one
    left join lateral (select m.body, m.sender_profile_id, m.created_at from booking_messages m
                        where m.booking_id = b.id order by m.created_at desc limit 1) last on true
    left join conversation_reads cr on cr.booking_id = b.id and cr.profile_id = p_profile
$$;

-- Berichten (J8): every conversation of the reader as this company, the newest first. A project chat of an
-- archived project without messages is left out; the messages of a job are there once there is one.
create or replace function my_conversations(p_org uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  me uuid := auth.uid();
begin
  if me is null or p_org is null or not is_org_member(p_org) then return null; end if;
  return (select coalesce(jsonb_agg(x.item order by x.sort_at desc nulls last), '[]') from (
    select conversation_item(c, me) as item, coalesce(c.last_message_at, c.created_at) as sort_at
      from conversations c
     where (c.org_id = p_org or c.worker_org_id = p_org
            or (c.kind = 'project' and exists (select 1 from bookings b where b.project_id = c.project_id
                                                  and b.worker_org_id = p_org and b.worker_profile_id = me)))
       and conversation_reads_as(me, c)
       and conversation_reader_org(c, me) = p_org
       and (c.kind <> 'project' or c.last_message_at is not null
            or exists (select 1 from projects p where p.id = c.project_id and p.archived_at is null))
    union all
    select job_messages_item(b, me),
           (select max(m.created_at) from booking_messages m where m.booking_id = b.id)
      from bookings b
     where b.state <> 'draft'
       and (b.hiring_org_id = p_org or b.worker_org_id = p_org)
       and exists (select 1 from booking_messages m where m.booking_id = b.id)
       and ((b.hiring_org_id = p_org and can_manage_bookings_as(me, b.hiring_org_id, b.project_id))
            or (b.worker_org_id = p_org and is_job_worker(me, b)))) x);
end $$;

-- The number by Berichten in the menu, per company of the reader: conversations with something unread that he
-- did not mute (J8 2, messages.otherOrg).
create or replace function my_conversations_unread()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('orgId', m.org_id, 'orgName', org_display_name(m.org_id),
           'count', (select count(*) from jsonb_array_elements(my_conversations(m.org_id)) i
                      where (i ->> 'unread')::int > 0 and not (i ->> 'muted')::boolean))
           order by m.created_at), '[]')
    from org_members m where m.profile_id = auth.uid() and m.is_active
$$;

-- One open conversation (J4, J8): the messages, the oldest first, with the name from the card and for a project
-- chat the role of owner, planner and project lead. Wie leest mee: the number for everyone, the names grouped
-- for who manages the project. Null when the reader may not read it.
create or replace function conversation_messages_for(p_conversation uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  c conversations;
  cr conversation_reads;
  manager boolean := false;
begin
  select * into c from conversations where id = p_conversation;
  if not found or not conversation_reads_as(me, c) then return null; end if;
  select * into cr from conversation_reads r where r.conversation_id = c.id and r.profile_id = me;
  if c.kind = 'project' then
    manager := can_manage_bookings_as(me, c.org_id, c.project_id);
  end if;
  return jsonb_build_object(
    'id', c.id, 'kind', c.kind, 'projectId', c.project_id,
    'projectName', (select p.name from projects p where p.id = c.project_id),
    'name', conversation_other_name(c, me),
    'side', case when c.kind = 'connection' then case when me = c.worker_profile_id then 'person' else 'org' end end,
    'orgName', org_display_name(c.org_id),
    'closed', conversation_closed(c),
    'canWrite', conversation_closed(c) is null,
    'muted', coalesce(cr.muted, false),
    'readUntil', cr.read_until,
    'readerCount', (select count(*) from conversation_readers(c)),
    'readers', case when manager then
      (select coalesce(jsonb_agg(jsonb_build_object('profileId', g.profile_id, 'name', person_name(g.profile_id),
                                                    'group', g.reader_group)
                                 order by g.reader_group, person_name(g.profile_id)), '[]')
         from project_chat_reader_groups(c.project_id) g) end,
    'messages', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', m.id, 'body', m.body, 'createdAt', m.created_at, 'mine', m.sender_profile_id = me,
        'senderName', person_name(m.sender_profile_id),
        'senderRole', case when c.kind = 'project' then
           (select om.role::text from org_members om
             where om.org_id = c.org_id and om.profile_id = m.sender_profile_id and om.is_active
               and (om.role in ('owner', 'planner')
                    or (om.role = 'project_lead'
                        and exists (select 1 from project_leads pl where pl.project_id = c.project_id
                                      and pl.profile_id = m.sender_profile_id)))) end,
        'senderOrgName', case when c.kind = 'connection' and me = c.worker_profile_id
                                   and m.sender_profile_id <> c.worker_profile_id then org_display_name(c.org_id) end)
        order by m.created_at), '[]')
        from conversation_messages m where m.conversation_id = c.id));
end $$;

-- ------------------------------------------------------------------ 6. security per row
alter table conversations enable row level security;
alter table conversation_messages enable row level security;
alter table conversation_reads enable row level security;

-- Nobody writes these from the browser: only the functions above.
revoke insert, update, delete on conversations, conversation_messages, conversation_reads from authenticated;
revoke all on conversations, conversation_messages, conversation_reads from anon;

create policy conversations_select on conversations for select using (conversation_readable(id));
create policy conversation_messages_select on conversation_messages for select using (conversation_readable(conversation_id));
create policy conversation_reads_select on conversation_reads for select using (profile_id = auth.uid());

-- A new message while you look stands there at once (J4 5). Row level security holds for Realtime too.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime'
                       and tablename = 'conversation_messages') then
    execute 'alter publication supabase_realtime add table conversation_messages';
  end if;
end $$;

-- ------------------------------------------------------------------ 7. who may call what
do $$
declare
  f text;
begin
  foreach f in array array[
    'project_conversation_new()', 'crew_project_readers(uuid)', 'project_chat_reader_groups(uuid)',
    'project_chat_readers(uuid)', 'conversation_readers(conversations)', 'conversation_reads_as(uuid, conversations)',
    'conversation_closed(conversations)', 'conversation_reader_org(conversations, uuid)',
    'conversation_readable(uuid)', 'job_messages_reads_as(uuid, bookings)',
    'start_conversation(uuid, uuid, text, uuid)', 'post_conversation_message(uuid, uuid, text)',
    'mark_conversation_read(uuid, uuid)', 'set_conversation_muted(uuid, uuid, boolean)',
    'conversation_other_name(conversations, uuid)', 'conversation_item(conversations, uuid)',
    'job_messages_item(bookings, uuid)', 'my_conversations(uuid)', 'my_conversations_unread()',
    'conversation_messages_for(uuid)'] loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
  end loop;
  -- The writes are for the edge functions, which pass the actor.
  foreach f in array array[
    'start_conversation(uuid, uuid, text, uuid)', 'post_conversation_message(uuid, uuid, text)'] loop
    execute format('grant execute on function %s to service_role', f);
  end loop;
  -- The policies call conversation_readable as the reader. Reading, marking as read and muting are for the
  -- browser: they change no state of anything, only the reader's own place in a conversation.
  foreach f in array array[
    'conversation_readable(uuid)', 'my_conversations(uuid)', 'my_conversations_unread()',
    'conversation_messages_for(uuid)', 'mark_conversation_read(uuid, uuid)',
    'set_conversation_muted(uuid, uuid, boolean)'] loop
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;
