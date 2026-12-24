-- Agenda (step 3.2, G1). There is no table for the agenda (DATABASE 9.1): it is read from the jobs, the
-- projects, the own blocks and what someone holds for an inquiry, so it can never get out of step.
--
-- agenda_items(p_org, from_day, to_day) gives, for the company the caller works for now:
--   jobs      a sole trader his jobs, accepted or waiting for his answer; someone in a company the days he
--             stands on a project of that company (an employee or crew; owner, planner and project lead see the
--             project instead). With the project and the company, never a price.
--   held      a sole trader the days he holds for an inquiry, with the company and until when.
--   blocks    a sole trader his own blocks: only the days, not the note and not the hours.
--   projects  owner and planner every project of the company, a project lead only his own: the days, and
--             who stands on it (an accepted job). Never a price, never the stand of a dossier.
-- Someone who is not an active member gets nothing. At most 400 days at once.

create or replace function agenda_items(p_org uuid, from_day date, to_day date)
returns jsonb language plpgsql stable security definer set search_path = public, auth as $$
declare
  me uuid := auth.uid();
  member org_members;
  org organizations;
  worker boolean;
  manages boolean;
begin
  if me is null or from_day is null or to_day is null or to_day < from_day or to_day - from_day > 400 then
    return null;
  end if;
  select * into member from org_members where org_id = p_org and profile_id = me and is_active;
  if member.profile_id is null then return null; end if;
  select * into org from organizations where id = p_org;
  worker := org.kind = 'sole_trader' and member.role = 'owner';
  manages := member.role in ('owner', 'planner', 'project_lead');

  return jsonb_build_object(
    'viewer', case when worker then 'worker' when member.role in ('owner', 'planner') then 'manager'
                   when member.role = 'project_lead' then 'project_lead' else 'member' end,
    'jobs', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', b.id, 'projectName', p.name, 'orgName', org_display_name(b.hiring_org_id),
               'startsOn', b.starts_on, 'endsOn', b.ends_on, 'pending', b.state = 'sent')
             order by b.starts_on, p.name)
        from bookings b join projects p on p.id = b.project_id
       where b.starts_on <= to_day and b.ends_on >= from_day
         and case
               when worker then b.state in ('accepted', 'sent')
                 and (b.worker_org_id = p_org
                      or (b.worker_org_id is null and (b.worker_profile_id = me
                          or (b.worker_profile_id is null
                              and lower(b.invite_email) = (select lower(u.email) from auth.users u where u.id = me)))))
               else not manages and b.state = 'accepted' and b.worker_profile_id = me and b.hiring_org_id = p_org
             end), '[]'::jsonb),
    'held', case when not worker then '[]'::jsonb else coalesce((
      select jsonb_agg(jsonb_build_object('orgName', h.org_name, 'until', h.valid_until, 'days', h.days)
             order by h.days[1])
        from (
          select org_display_name(i.org_id) as org_name, r.valid_until,
                 array(select d::date
                         from generate_series(greatest(it.starts_on, from_day)::timestamp,
                                              least(it.ends_on, to_day)::timestamp, interval '1 day') d
                        where r.answer = 'yes' or d::date = any (r.available_days)
                        order by 1) as days
            from connections c
            join inquiry_recipients rc on rc.connection_id = c.id
            join inquiries i           on i.id = rc.inquiry_id and i.state = 'sent'
            join inquiry_items it      on it.inquiry_id = i.id
            join inquiry_responses r   on r.inquiry_item_id = it.id and r.recipient_id = rc.id
           where c.worker_profile_id = me
             and r.outcome is null
             and r.valid_until >= current_date
             and r.answer in ('yes', 'partly')
             and it.starts_on <= to_day and it.ends_on >= from_day) h
       where cardinality(h.days) > 0), '[]'::jsonb) end,
    'blocks', case when not worker then '[]'::jsonb else coalesce((
      select jsonb_agg(jsonb_build_object('startsOn', ab.starts_on, 'endsOn', ab.ends_on) order by ab.starts_on)
        from availability_blocks ab
       where ab.profile_id = me and ab.starts_on <= to_day and ab.ends_on >= from_day), '[]'::jsonb) end,
    'projects', case when not manages then '[]'::jsonb else coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', p.id, 'name', p.name, 'startsOn', p.starts_on, 'endsOn', p.ends_on,
               'people', coalesce((
                 select jsonb_agg(coalesce(person_name(b.worker_profile_id), b.invite_name, org_display_name(b.worker_org_id))
                                  order by b.starts_on, b.created_at)
                   from bookings b
                  where b.project_id = p.id and b.hiring_org_id = p_org and b.state = 'accepted'), '[]'::jsonb))
             order by p.starts_on, p.name)
        from projects p
       where p.org_id = p_org and p.archived_at is null
         and p.starts_on <= to_day and p.ends_on >= from_day
         and can_manage_project(p.id)), '[]'::jsonb) end
  );
end $$;

revoke execute on function agenda_items(uuid, date, date) from public, anon;
grant execute on function agenda_items(uuid, date, date) to authenticated;
