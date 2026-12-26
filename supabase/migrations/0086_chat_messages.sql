-- 0086 Chat en Berichten (BOUWPLAN P.14, J4, J8, ARCHITECTUUR 3.110, DATABASE 15.5).
--
-- 1. A conversation between two companies (J8, J10, J12): the kind supplier, between a company (org_id) and its crew
--    supplier (supplier_org_id), at an active relation in supplier_connections in either direction. On both sides
--    the owner and the planners read and write, never a project lead. After the relation ends it stays readable and
--    is closed (supplier_ended).
-- 2. The project chat: Wie leest mee gives the company of a supplier; the role next to a name only for who manages
--    the project (owner, planner, project lead: J04, a zzp'er sees no roles).
-- 3. A message in a conversation with a person or a company is heard by the other side only (J8 8), not by the
--    colleagues of the writer. A mail at most once an hour per conversation per person: the gate looks at the mails
--    that went (notifications.emailed_at), not at every notification.
-- 4. What a mail of a message needs (conversation_mail_rows), for the service role: never the text.
-- 5. Nieuw bericht (J8 4): with whom you may start a conversation (conversation_contacts).
-- 6. The own copy (H7, my_data_as): the messages he wrote himself, with when and where.

-- ------------------------------------------------------------------ 1. the kind supplier
alter table conversations add column supplier_org_id uuid references organizations(id) on delete cascade;
alter table conversations drop constraint conversations_kind_check;
alter table conversations add constraint conversations_kind_check
  check (kind in ('project', 'connection', 'colleague', 'supplier'));
alter table conversations add constraint conversations_supplier_check
  check ((kind = 'supplier') = (supplier_org_id is not null));
alter table conversations add constraint conversations_supplier_other_check
  check (supplier_org_id is null or supplier_org_id <> org_id);
create unique index conversations_one_supplier on conversations (org_id, supplier_org_id) where kind = 'supplier';
create index on conversations (supplier_org_id) where supplier_org_id is not null;

-- The side of a conversation between two companies a person writes from: first the company he is owner or planner
-- of, the company before the supplier, as conversation_reader_org has it (someone in both companies); else the
-- company while he is an active member there, else the supplier when he is or was a member there, else the company.
-- Also for a sender who left, so his messages keep their side.
create or replace function conversation_sender_org(c conversations, p_profile uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select case
    when is_org_manager_as(p_profile, c.org_id) then c.org_id
    when is_org_manager_as(p_profile, c.supplier_org_id) then c.supplier_org_id
    when exists (select 1 from org_members m where m.org_id = c.org_id and m.profile_id = p_profile and m.is_active) then c.org_id
    when exists (select 1 from org_members m where m.org_id = c.supplier_org_id and m.profile_id = p_profile) then c.supplier_org_id
    else c.org_id end
$$;

-- As 0069, with the supplier: the owner and planners on both sides, also after the relation ended.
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
  union
  select m.profile_id from org_members m
   where c.kind = 'supplier' and m.org_id in (c.org_id, c.supplier_org_id) and m.is_active and m.role in ('owner', 'planner')
$$;

-- As 0069, with supplier_ended: no active relation between the two companies, in either direction.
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
    when 'supplier' then
      case when not exists (select 1 from supplier_connections sc
                             where sc.state = 'active'
                               and ((sc.hiring_org_id = c.org_id and sc.supplier_org_id = c.supplier_org_id)
                                    or (sc.hiring_org_id = c.supplier_org_id and sc.supplier_org_id = c.org_id)))
           then 'supplier_ended' end
  end
$$;

-- As 0072, with the supplier: the company of whom he manages, the company first.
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
        limit 1),
      (select r.supplier_org_id from crew_requests r
        where r.project_id = c.project_id and r.names_given_at is not null
          and r.state::text not in ('cancelled', 'declined')
          and p_profile = any (org_managers(r.supplier_org_id))
        order by r.sent_at limit 1))
    when 'connection' then case when p_profile = c.worker_profile_id then c.worker_org_id else c.org_id end
    when 'colleague' then c.org_id
    when 'supplier' then case when is_org_manager_as(p_profile, c.org_id) then c.org_id
                              when is_org_manager_as(p_profile, c.supplier_org_id) then c.supplier_org_id
                              else conversation_sender_org(c, p_profile) end
  end
$$;

-- As 0069, with the supplier: the other company.
create or replace function conversation_other_name(c conversations, p_profile uuid)
returns text language sql stable security definer set search_path = public as $$
  select case c.kind
    when 'project' then (select p.name from projects p where p.id = c.project_id)
    when 'connection' then case when p_profile = c.worker_profile_id then org_display_name(c.org_id)
                                else person_name(c.worker_profile_id) end
    when 'colleague' then person_name(case when p_profile = c.profile_a then c.profile_b else c.profile_a end)
    when 'supplier' then org_display_name(case when conversation_reader_org(c, p_profile) = c.org_id
                                               then c.supplier_org_id else c.org_id end)
  end
$$;

-- As 0069, with otherOrgId for the other company.
create or replace function conversation_item(c conversations, p_profile uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'kind', c.kind, 'id', c.id, 'projectId', c.project_id,
    'projectName', (select p.name from projects p where p.id = c.project_id),
    'name', conversation_other_name(c, p_profile),
    'otherProfileId', case c.kind
       when 'connection' then case when p_profile = c.worker_profile_id then null else c.worker_profile_id end
       when 'colleague' then case when p_profile = c.profile_a then c.profile_b else c.profile_a end end,
    'otherOrgId', case when c.kind = 'connection' and p_profile = c.worker_profile_id then c.org_id
                       when c.kind = 'supplier' then case when conversation_reader_org(c, p_profile) = c.org_id
                                                          then c.supplier_org_id else c.org_id end end,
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

-- As 0072, with the conversations between two companies, on both sides.
create or replace function my_conversations(p_org uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  me uuid := auth.uid();
begin
  if me is null or p_org is null or not is_org_member(p_org) then return null; end if;
  return (select coalesce(jsonb_agg(x.item order by x.sort_at desc nulls last), '[]') from (
    select conversation_item(c, me) as item, coalesce(c.last_message_at, c.created_at) as sort_at
      from conversations c
     where (c.org_id = p_org or c.worker_org_id = p_org or c.supplier_org_id = p_org
            or (c.kind = 'project' and exists (select 1 from bookings b where b.project_id = c.project_id
                                                  and b.worker_org_id = p_org and b.worker_profile_id = me))
            or (c.kind = 'project' and exists (select 1 from crew_requests r where r.project_id = c.project_id
                                                  and r.supplier_org_id = p_org)))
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

-- ------------------------------------------------------------------ 2. one open conversation
-- As 0069. The role next to a name and the names of Wie leest mee only for who manages the project; a supplier in
-- the names has its company. Between two companies a message of the other side has the name of that company, as the
-- company has for the person in a conversation with someone in the network. side: org or person for a conversation
-- with someone in the network, hiring or supplier between two companies.
create or replace function conversation_messages_for(p_conversation uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  c conversations;
  cr conversation_reads;
  manager boolean := false;
  my_org uuid;
begin
  select * into c from conversations where id = p_conversation;
  if not found or not conversation_reads_as(me, c) then return null; end if;
  select * into cr from conversation_reads r where r.conversation_id = c.id and r.profile_id = me;
  if c.kind = 'project' then
    manager := can_manage_bookings_as(me, c.org_id, c.project_id);
  end if;
  my_org := conversation_reader_org(c, me);
  return jsonb_build_object(
    'id', c.id, 'kind', c.kind, 'projectId', c.project_id,
    'projectName', (select p.name from projects p where p.id = c.project_id),
    'name', conversation_other_name(c, me),
    'side', case c.kind
              when 'connection' then case when me = c.worker_profile_id then 'person' else 'org' end
              when 'supplier' then case when my_org = c.org_id then 'hiring' else 'supplier' end end,
    'orgName', org_display_name(c.org_id),
    'closed', conversation_closed(c),
    'canWrite', conversation_closed(c) is null,
    'muted', coalesce(cr.muted, false),
    'readUntil', cr.read_until,
    'readerCount', (select count(*) from conversation_readers(c)),
    'readers', case when manager then
      (select coalesce(jsonb_agg(jsonb_build_object('profileId', g.profile_id, 'name', person_name(g.profile_id),
                                                    'group', g.reader_group,
                                                    'orgName', case when g.reader_group = 'suppliers'
                                                                    then org_display_name(conversation_reader_org(c, g.profile_id)) end)
                                 order by g.reader_group, person_name(g.profile_id)), '[]')
         from project_chat_reader_groups(c.project_id) g) end,
    'messages', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', m.id, 'body', m.body, 'createdAt', m.created_at, 'mine', m.sender_profile_id = me,
        'senderName', person_name(m.sender_profile_id),
        'senderRole', case when c.kind = 'project' and manager then
           (select om.role::text from org_members om
             where om.org_id = c.org_id and om.profile_id = m.sender_profile_id and om.is_active
               and (om.role in ('owner', 'planner')
                    or (om.role = 'project_lead'
                        and exists (select 1 from project_leads pl where pl.project_id = c.project_id
                                      and pl.profile_id = m.sender_profile_id)))) end,
        'senderOrgName', case
           when c.kind = 'connection' and me = c.worker_profile_id and m.sender_profile_id <> c.worker_profile_id
             then org_display_name(c.org_id)
           when c.kind = 'supplier' and conversation_sender_org(c, m.sender_profile_id) <> my_org
             then org_display_name(conversation_sender_org(c, m.sender_profile_id)) end)
        order by m.created_at), '[]')
        from conversation_messages m where m.conversation_id = c.id));
end $$;

-- ------------------------------------------------------------------ 3. starting and writing
-- As 0069, with the kind supplier: the owner or a planner of p_org, p_with the other company, with an active relation
-- in supplier_connections in either direction. The conversation there is, in either direction, opens. A project
-- lead or an employee starts none (not_allowed). Codes: ok, not_allowed, no_relation, invalid.
alter function start_conversation(uuid, uuid, text, uuid) rename to start_conversation_without_supplier;
create function start_conversation(p_actor uuid, p_org uuid, p_kind text, p_with uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  sc supplier_connections;
  conv uuid;
  made boolean := false;
begin
  if p_kind is distinct from 'supplier' then
    return start_conversation_without_supplier(p_actor, p_org, p_kind, p_with);
  end if;
  perform set_config('kordis.actor_id', p_actor::text, true);
  if p_actor is null or p_org is null or p_with is null or p_with = p_org then
    return jsonb_build_object('code', 'invalid');
  end if;
  if not is_org_manager_as(p_actor, p_org) then
    return jsonb_build_object('code', 'not_allowed');
  end if;
  select * into sc from supplier_connections s
   where s.state = 'active'
     and ((s.hiring_org_id = p_org and s.supplier_org_id = p_with) or (s.hiring_org_id = p_with and s.supplier_org_id = p_org))
   order by (s.hiring_org_id = p_org) desc, s.accepted_at desc nulls last limit 1;
  if not found then
    return jsonb_build_object('code', 'no_relation');
  end if;
  select id into conv from conversations
   where kind = 'supplier'
     and ((org_id = p_org and supplier_org_id = p_with) or (org_id = p_with and supplier_org_id = p_org))
   order by created_at limit 1;
  if conv is null then
    insert into conversations (kind, org_id, supplier_org_id, created_by)
    values ('supplier', sc.hiring_org_id, sc.supplier_org_id, p_actor)
    on conflict (org_id, supplier_org_id) where kind = 'supplier' do nothing
    returning id into conv;
    made := conv is not null;
    if conv is null then
      select id into conv from conversations
       where kind = 'supplier' and org_id = sc.hiring_org_id and supplier_org_id = sc.supplier_org_id;
    end if;
  end if;
  return jsonb_build_object('code', 'ok', 'conversationId', conv, 'created', made);
end $$;

-- As 0069. Who hears it: in a project chat every reader but the sender, at most one chat_new an hour per chat per
-- person (J4 8); in a conversation with a person or a company only the other side (J8 8): the writer's colleagues
-- on his side hear nothing. Never who muted it. mailIds: the notifications that may go by mail, for whom no mail of
-- this conversation went in the last hour (notifications.emailed_at, set by reminder_emailed). Never the text.
-- Codes: ok, not_found, closed (with reason), invalid.
create or replace function post_conversation_message(p_actor uuid, p_conversation uuid, p_body text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  c conversations;
  body_in text := trim(coalesce(p_body, ''));
  msg uuid;
  v_at timestamptz;
  v_kind text;
  v_side uuid;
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
  v_side := conversation_reader_org(c, p_actor);

  recips := array(select r from conversation_readers(c) r
                   where r <> p_actor
                     and (c.kind in ('project', 'colleague') or conversation_reader_org(c, r) is distinct from v_side)
                     and not exists (select 1 from conversation_reads cr
                                      where cr.conversation_id = c.id and cr.profile_id = r and cr.muted));
  -- The chat bundles: who had a chat_new of this chat in the last hour gets none.
  if v_kind = 'chat_new' then
    recips := array(select r from unnest(recips) r
                     where not exists (select 1 from notifications n
                                        where n.profile_id = r and n.kind = v_kind and n.subject_table = 'conversations'
                                          and n.subject_id = c.id and n.created_at > now() - interval '1 hour'));
  end if;
  -- A mail at most once an hour: not for whom a mail of this conversation went in the last hour.
  mail_to := array(select r from unnest(recips) r
                    where not exists (select 1 from notifications n
                                       where n.profile_id = r and n.kind = v_kind and n.subject_table = 'conversations'
                                         and n.subject_id = c.id and n.emailed_at > now() - interval '1 hour'));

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

-- ------------------------------------------------------------------ 4. what a mail of a message needs
-- Per notification (chat_new or message_new) that may still go: the address, which mail (TEKSTEN-MAILS 8:
-- chat.new, message.toOrg to the owner and planners of a company the conversation is of, else message.new), the
-- other side as Berichten names it, the company of the reader, the project of a chat, and where the button goes
-- (/berichten/:soort/:id: project with the project, persoon and bedrijf with the conversation). Not for who muted
-- it since, left it, was deleted or turned the group Berichten off (mail_wanted). Never the text of a message.
create or replace function conversation_mail_rows(p_ids uuid[])
returns table (
  notification_id uuid, profile_id uuid, to_email text, template text, name text, org_name text,
  project_name text, soort text, link_id uuid, mail_group text
)
language sql stable security definer set search_path = public as $$
  select n.id, n.profile_id, pr.email,
         case when c.kind = 'project' then 'chat.new'
              when c.kind = 'supplier' then 'message.toOrg'
              when c.kind = 'connection' and n.profile_id is distinct from c.worker_profile_id then 'message.toOrg'
              else 'message.new' end,
         conversation_other_name(c, n.profile_id),
         org_display_name(conversation_reader_org(c, n.profile_id)),
         (select p.name from projects p where p.id = c.project_id),
         case c.kind when 'project' then 'project' when 'supplier' then 'bedrijf' else 'persoon' end,
         case when c.kind = 'project' then c.project_id else c.id end,
         'messages'
    from notifications n
    join conversations c on n.subject_table = 'conversations' and c.id = n.subject_id
    join profiles pr on pr.id = n.profile_id and pr.deleted_at is null
   where n.id = any (coalesce(p_ids, '{}'))
     and n.kind = case when c.kind = 'project' then 'chat_new' else 'message_new' end
     and conversation_reads_as(n.profile_id, c)
     and not exists (select 1 from conversation_reads cr
                      where cr.conversation_id = c.id and cr.profile_id = n.profile_id and cr.muted)
     and mail_wanted(pr.email, 'messages')
   order by pr.email, n.created_at
$$;

-- ------------------------------------------------------------------ 5. Nieuw bericht
-- With whom the reader may start a conversation as p_org (J8 4), per group, with what start_conversation takes
-- (kind and withId) and the conversation there is already:
--   people: owner and planner, the people with an active relation in the network (E10);
--   companies: owner and planner, the crew suppliers (relation supplier) and the companies he supplies crew to
--     (relation client), active in J10;
--   clients: who works as his own company, the companies that hire him with an active relation (F9);
--   colleagues: every role, the other active members of p_org (a crewlid: his colleagues at his supplier); their
--     role only for the owner and the planners.
-- Null when he is no active member of p_org.
create or replace function conversation_contacts(p_org uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  manager boolean;
begin
  if me is null or p_org is null
     or not exists (select 1 from org_members m where m.org_id = p_org and m.profile_id = me and m.is_active) then
    return null;
  end if;
  manager := is_org_manager_as(me, p_org);
  return jsonb_build_object(
    'people', case when not manager then '[]'::jsonb else (
      select coalesce(jsonb_agg(jsonb_build_object('kind', 'connection', 'withId', x.profile_id, 'name', x.name,
                                                   'conversationId', x.conv) order by x.name), '[]')
        from (select distinct on (k.worker_profile_id) k.worker_profile_id as profile_id,
                     person_name(k.worker_profile_id) as name,
                     (select c.id from conversations c where c.kind = 'connection' and c.org_id = p_org
                         and c.worker_profile_id = k.worker_profile_id order by c.last_message_at desc nulls last limit 1) as conv
                from connections k join profiles pr on pr.id = k.worker_profile_id and pr.deleted_at is null
               where k.hiring_org_id = p_org and k.state = 'active' and k.worker_profile_id <> me
               order by k.worker_profile_id, k.accepted_at desc nulls last) x) end,
    'companies', case when not manager then '[]'::jsonb else (
      select coalesce(jsonb_agg(jsonb_build_object('kind', 'supplier', 'withId', x.org, 'name', org_display_name(x.org),
                                                   'relation', x.relation, 'conversationId', x.conv)
                                order by org_display_name(x.org), x.relation desc), '[]')
        from (select distinct on (o.org, o.relation) o.org, o.relation,
                     (select c.id from conversations c where c.kind = 'supplier'
                         and ((c.org_id = p_org and c.supplier_org_id = o.org) or (c.org_id = o.org and c.supplier_org_id = p_org))
                       order by c.created_at limit 1) as conv
                from (select sc.supplier_org_id as org, 'supplier' as relation from supplier_connections sc
                       where sc.hiring_org_id = p_org and sc.state = 'active' and sc.supplier_org_id is not null
                      union all
                      select sc.hiring_org_id, 'client' from supplier_connections sc
                       where sc.supplier_org_id = p_org and sc.state = 'active') o) x) end,
    'clients', (
      select coalesce(jsonb_agg(jsonb_build_object('kind', 'connection', 'withId', x.org, 'name', org_display_name(x.org),
                                                   'conversationId', x.conv) order by org_display_name(x.org)), '[]')
        from (select distinct k.hiring_org_id as org,
                     (select c.id from conversations c where c.kind = 'connection' and c.org_id = k.hiring_org_id
                         and c.worker_org_id = p_org and c.worker_profile_id = me limit 1) as conv
                from connections k
               where k.worker_org_id = p_org and k.worker_profile_id = me and k.state = 'active'
                 and k.hiring_org_id is not null) x),
    'colleagues', (
      select coalesce(jsonb_agg(jsonb_build_object('kind', 'colleague', 'withId', m.profile_id,
                                                   'name', person_name(m.profile_id),
                                                   'conversationId',
                                                   (select c.id from conversations c where c.kind = 'colleague' and c.org_id = p_org
                                                       and c.profile_a = least(me, m.profile_id)
                                                       and c.profile_b = greatest(me, m.profile_id)))
                                || case when manager then jsonb_build_object('role', m.role) else '{}'::jsonb end
                                order by person_name(m.profile_id)), '[]')
        from org_members m join profiles pr on pr.id = m.profile_id and pr.deleted_at is null
       where m.org_id = p_org and m.is_active and m.profile_id <> me));
end $$;

-- ------------------------------------------------------------------ 5b. a chat_new in G3 to the chat by its project
-- As 0085, and a chat_new has the project in its target (notification_item_planning of 0072 gave only the
-- conversation): /berichten/project/:id takes the project, which every reader of the chat can open.
create or replace function notification_item(n notifications)
returns jsonb language sql stable security definer set search_path = public as $$
  select case when n.subject_table = 'bookings' and n.kind in ('job_accepted', 'job_declined', 'job_withdrew')
                   and notification_supplier_side(n) then (
    select jsonb_build_object(
             'id', n.id, 'kind', n.kind, 'group', 'crew', 'createdAt', n.created_at,
             'read', n.read_at is not null, 'deadline', n.is_deadline, 'ok', b.id is not null,
             'vars', case when b.id is null then '{}'::jsonb else jsonb_strip_nulls(jsonb_build_object(
                       'projectName', (select p.name from projects p where p.id = b.project_id),
                       'name', coalesce(person_name(b.worker_profile_id), b.invite_name))) end,
             'target', case when b.id is null then '{}'::jsonb
                            else jsonb_build_object('side', 'supplier', 'crewRequestId', b.crew_request_id) end)
      from (select 1) one left join bookings b on b.id = n.subject_id)
  when n.subject_table = 'conversations' and n.kind = 'chat_new' then (
    select case when (i.x ->> 'ok')::boolean and c.project_id is not null
                then jsonb_set(i.x, '{target,projectId}', to_jsonb(c.project_id)) else i.x end
      from (select notification_item_without_crew_jobs(n) as x) i
      left join conversations c on c.id = n.subject_id)
  else notification_item_without_crew_jobs(n) end
$$;

-- ------------------------------------------------------------------ 6. the own copy
-- As 0059, with the messages he wrote himself: in a chat, a conversation and at a job, with when and where. Of the
-- others, as before, only the name of a company: the project, or the company the conversation is with (between
-- two companies the other one), never the name of another person.
alter function my_data_as(uuid) rename to my_data_as_without_messages;
create function my_data_as(p_actor uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  d jsonb := my_data_as_without_messages(p_actor);
begin
  if d is null then return null; end if;
  return d || jsonb_build_object('messages', (select coalesce(jsonb_agg(jsonb_build_object(
      'at', x.at, 'body', x.body, 'kind', x.kind, 'projectName', x.project_name, 'orgName', x.org_name)
      order by x.at), '[]')
    from (select m.created_at as at, m.body, c.kind,
                 (select p.name from projects p where p.id = c.project_id) as project_name,
                 org_display_name(case when c.kind = 'supplier' then
                                         case when conversation_sender_org(c, p_actor) = c.org_id
                                              then c.supplier_org_id else c.org_id end
                                       else c.org_id end) as org_name
            from conversation_messages m join conversations c on c.id = m.conversation_id
           where m.sender_profile_id = p_actor
          union all
          select m.created_at, m.body, 'job', p.name, org_display_name(b.hiring_org_id)
            from booking_messages m join bookings b on b.id = m.booking_id join projects p on p.id = b.project_id
           where m.sender_profile_id = p_actor) x));
end $$;

-- ------------------------------------------------------------------ 7. who may call what
-- Nothing of this is written from the browser (0069 revoked the writes on the tables). The replaced functions keep
-- the rights 0069 and 0072 gave them, notification_item those of 0085; the new ones get theirs here.
revoke execute on function conversation_sender_org(conversations, uuid) from public, anon, authenticated;
revoke execute on function start_conversation_without_supplier(uuid, uuid, text, uuid) from public, anon, authenticated, service_role;
revoke execute on function start_conversation(uuid, uuid, text, uuid) from public, anon, authenticated;
revoke execute on function conversation_mail_rows(uuid[]) from public, anon, authenticated;
revoke execute on function conversation_contacts(uuid) from public, anon;
revoke execute on function my_data_as_without_messages(uuid) from public, anon, authenticated, service_role;
revoke execute on function my_data_as(uuid) from public, anon, authenticated;
grant execute on function start_conversation(uuid, uuid, text, uuid) to service_role;
grant execute on function conversation_mail_rows(uuid[]) to service_role;
grant execute on function conversation_contacts(uuid) to authenticated;
grant execute on function my_data_as(uuid) to service_role;
