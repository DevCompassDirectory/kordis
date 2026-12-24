-- 0066 Signalen (stap 3.5, DATABASE 10.5 en 12.3, ARCHITECTUUR 3.87).
--
-- A signal says that something happened, never what: the payload is always empty, without a name or an id.
-- The page that is open reads again with the rights of whoever looks, so a signal in the wrong place is at
-- most one needless refresh. Two kinds of channel, both private:
--   profile:<id>  only that person: a new notification, or a change in a signature he was asked for
--   org:<id>      only the owner and the planner: a change in a signature of a document of the company
-- Nobody sends on a channel himself: there is no policy for insert. The signals come from three triggers
-- that do nothing but signal (DATABASE 1.5): a new notification, a new signature, a request that changes.

-- Who may listen on the channel he joins. Realtime asks it when someone joins a private channel.
create or replace function signal_topic_allowed(p_topic text)
returns boolean language plpgsql stable security definer set search_path = public as $$
declare
  uuid_pattern constant text := '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';
begin
  if auth.uid() is null or p_topic is null then return false; end if;
  if p_topic ~ ('^profile:' || uuid_pattern || '$') then
    return substring(p_topic from 9)::uuid = auth.uid();
  end if;
  if p_topic ~ ('^org:' || uuid_pattern || '$') then
    return has_org_role(substring(p_topic from 5)::uuid, array['owner', 'planner']::org_role[]);
  end if;
  return false;
end $$;

revoke execute on function signal_topic_allowed(text) from public, anon;
grant execute on function signal_topic_allowed(text) to authenticated;

-- Listening: only on the channel you joined, and only if it is yours. No policy for insert, update or
-- delete: a browser never sends a signal.
create policy signals_listen on realtime.messages for select to authenticated
  using (
    realtime.messages.extension = 'broadcast'
    and realtime.messages.topic = (select realtime.topic())
    and signal_topic_allowed((select realtime.topic()))
  );

-- One empty signal. A signal never stops what caused it: if sending fails, the change goes on.
create or replace function send_signal(p_topic text, p_event text)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform realtime.send('{}'::jsonb, p_event, p_topic, true);
exception when others then
  null;
end $$;

revoke execute on function send_signal(text, text) from public, anon, authenticated;

-- A change in the signatures of these documents: the company of the document, and everyone asked to sign.
create or replace function signal_documents(p_documents uuid[])
returns void language plpgsql security definer set search_path = public as $$
declare
  t text;
begin
  for t in
    select 'org:' || d.org_id from documents d where d.id = any(p_documents)
    union
    select 'profile:' || sr.signer_profile_id from signature_requests sr
     where sr.document_id = any(p_documents) and sr.signer_profile_id is not null
  loop
    perform send_signal(t, 'signature');
  end loop;
end $$;

revoke execute on function signal_documents(uuid[]) from public, anon, authenticated;

-- The three triggers. Per statement, so one signal per person or company, however many rows.
create or replace function signal_new_notifications()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  r record;
begin
  for r in select distinct profile_id from new_rows loop
    perform send_signal('profile:' || r.profile_id, 'notification');
  end loop;
  return null;
end $$;

create or replace function signal_new_signatures()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform signal_documents(array(
    select distinct sr.document_id from new_rows n join signature_requests sr on sr.id = n.signature_request_id));
  return null;
end $$;

create or replace function signal_changed_requests()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform signal_documents(array(select distinct document_id from new_rows));
  return null;
end $$;

revoke execute on function signal_new_notifications() from public, anon, authenticated;
revoke execute on function signal_new_signatures() from public, anon, authenticated;
revoke execute on function signal_changed_requests() from public, anon, authenticated;

create trigger signal_new_notifications after insert on notifications
  referencing new table as new_rows for each statement execute function signal_new_notifications();
create trigger signal_new_signatures after insert on signatures
  referencing new table as new_rows for each statement execute function signal_new_signatures();
create trigger signal_changed_requests after update on signature_requests
  referencing new table as new_rows for each statement execute function signal_changed_requests();
