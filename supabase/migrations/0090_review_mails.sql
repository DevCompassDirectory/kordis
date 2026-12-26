-- P.16 Terugblik: what the mails of the terugblik need (TEKSTEN-MAILS De chat, berichten en de terugblik, J9 8).
-- submit_review and queue_review_asks (0070) give notification ids; this function gives per notification what the
-- mail says: to whom, the other side ({name}), the project and the day until which he can fill it in. Never what
-- anyone chose or wrote, never a dossier, an outcome or a price.
--
-- mail.review.readable is bundled like the chat (0086): no second one within the hour to the same person. A
-- notification that comes within that hour gets no row; the next one after the hour carries it along, and is then
-- mail.review.readableMany. bundle_ids are the notifications that mail stands for, so each is marked emailed.
-- mail.review.ask is bundled by the daily run itself (send-reminders): more asks for one person in a run are one mail.

create or replace function review_mail_rows(p_ids uuid[])
returns table (
  notification_id uuid, kind text, profile_id uuid, to_email text, booking_id uuid,
  name text, project_name text, until date, bundle_ids uuid[]
)
language sql stable security definer set search_path = public as $$
  select n.id, n.kind, n.profile_id, pr.email, b.id,
         case when n.profile_id = b.worker_profile_id then org_display_name(b.hiring_org_id)
              else coalesce(person_name(b.worker_profile_id), b.invite_name) end,
         (select p.name from projects p where p.id = b.project_id),
         review_until(b.id),
         case when n.kind = 'review_readable' then
           (select array_agg(o.id order by o.created_at) from notifications o
             where o.profile_id = n.profile_id and o.kind = 'review_readable' and o.emailed_at is null
               and o.read_at is null and o.created_at > now() - interval '1 day'
               and (o.id = n.id or o.created_at <= n.created_at))
           else array[n.id] end
    from notifications n
    join bookings b on n.subject_table = 'bookings' and b.id = n.subject_id
    join profiles pr on pr.id = n.profile_id and pr.deleted_at is null
   where n.id = any (coalesce(p_ids, '{}'))
     and n.kind in ('review_ask', 'review_readable')
     and n.emailed_at is null
     and (n.kind = 'review_ask'
          or not exists (select 1 from notifications o
                          where o.profile_id = n.profile_id and o.kind = 'review_readable' and o.id <> n.id
                            and o.emailed_at > now() - interval '1 hour'))
   order by pr.email, n.created_at
$$;

revoke execute on function review_mail_rows(uuid[]) from public, anon, authenticated;
grant execute on function review_mail_rows(uuid[]) to service_role;
