-- 0073: what a mail of Planning needs (BOUWPLAN P.7, ARCHITECTUUR 3.94).
-- The write functions of Planning (0068) make the notifications and give their ids back. The edge function
-- reads here, with the service role, per id what the mail says: the address, the kind, the project and the
-- company, and the shift with its times in Dutch time. Never a price, a surcharge, an outcome or a reason
-- (TEKSTEN-MAILS 8b). Crew kinds come with P.13; this function gives them nothing yet.

create or replace function planning_mail_rows(p_ids uuid[])
returns table (
  notification_id uuid, kind text, to_email text, audience text,
  project_id uuid, project_name text, org_name text, booking_id uuid,
  shift_name text, shift_day date, start_time text, end_time text, next_day boolean,
  was_start text, was_end text, was_next_day boolean
)
language sql stable security definer set search_path = public as $$
  with n as (
    select n.*,
           case when n.subject_table = 'shift_assignments' then n.subject_id end as assignment_id,
           case when n.subject_table = 'shifts' then n.subject_id else n.detail_id end as shift_id
      from notifications n
     where n.id = any(p_ids)
       and n.kind in ('shift_changed', 'shift_change_proposed', 'shift_removed')
  ), x as (
    select n.id as nid, n.kind as nkind, n.profile_id as pid, s.id as sid, s.project_id, s.name, s.day,
           s.starts_at, s.ends_at,
           coalesce(a.id, (select a2.id from shift_assignments a2
                            where a2.shift_id = s.id and assignment_profile(a2) = n.profile_id
                            order by a2.updated_at desc limit 1)) as a_id
      from n join shifts s on s.id = n.shift_id
      left join shift_assignments a on a.id = n.assignment_id
  )
  select x.nid, x.nkind, pr.email,
         case when a.kind = 'booking' then 'worker' else 'staff' end,
         p.id, p.name, org_display_name(p.org_id), a.booking_id,
         x.name, x.day,
         to_char(x.starts_at at time zone 'Europe/Amsterdam', 'HH24:MI'),
         to_char(x.ends_at at time zone 'Europe/Amsterdam', 'HH24:MI'),
         (x.ends_at at time zone 'Europe/Amsterdam')::date > x.day,
         case when x.nkind = 'shift_change_proposed' then to_char(a.starts_at at time zone 'Europe/Amsterdam', 'HH24:MI') end,
         case when x.nkind = 'shift_change_proposed' then to_char(a.ends_at at time zone 'Europe/Amsterdam', 'HH24:MI') end,
         case when x.nkind = 'shift_change_proposed' then (a.ends_at at time zone 'Europe/Amsterdam')::date > x.day end
    from x
    join profiles pr on pr.id = x.pid and pr.deleted_at is null
    join projects p on p.id = x.project_id
    left join shift_assignments a on a.id = x.a_id
   order by pr.email, x.starts_at
$$;

revoke execute on function planning_mail_rows(uuid[]) from public, anon, authenticated;
grant execute on function planning_mail_rows(uuid[]) to service_role;
