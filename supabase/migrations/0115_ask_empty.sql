-- 0115 Een lege uitvraag telt niet (ARCHITECTUUR 3.144, DATABASE 16.15).
--
-- An open inquiry from which everyone was removed, without a crew request in it that still runs, is nothing: Wat er
-- binnenkwam leaves it out, and Versturen does not add to it but starts a new one.

do $$
declare
  src text;
  old text := '   where project_id = d.project_id and state = ''sent'' and per_shift and id <> d.id
   order by sent_at, id limit 1 for update;';
begin
  src := pg_get_functiondef('send_or_merge_inquiry_as(uuid,uuid,jsonb)'::regprocedure);
  if position(old in src) = 0 then raise exception '0115: send_or_merge_inquiry_as does not contain the pick'; end if;
  execute replace(src, old, '   where project_id = d.project_id and state = ''sent'' and per_shift and id <> d.id
     and (exists (select 1 from inquiry_recipients rc where rc.inquiry_id = inquiries.id and rc.removed_at is null)
          or exists (select 1 from crew_requests q where q.inquiry_id = inquiries.id and q.state in (''new'', ''viewed'', ''assigned'')))
   order by sent_at, id limit 1 for update;');
end $$;

-- The list says per inquiry whether it is empty, the same for everyone: a project lead does not see the suppliers.
do $$
declare
  src text;
  old text := '''people'', (select count(*) from inquiry_recipients rc where rc.inquiry_id = i.id and rc.removed_at is null),';
begin
  src := pg_get_functiondef('project_asks(uuid)'::regprocedure);
  if position(old in src) = 0 then raise exception '0115: project_asks does not contain people'; end if;
  execute replace(src, old, '''empty'', i.state <> ''draft''
        and not exists (select 1 from inquiry_recipients rc where rc.inquiry_id = i.id and rc.removed_at is null)
        and not exists (select 1 from crew_requests q where q.inquiry_id = i.id and q.state in (''new'', ''viewed'', ''assigned'')),
      ' || old);
end $$;
