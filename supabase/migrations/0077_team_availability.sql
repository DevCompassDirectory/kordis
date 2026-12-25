-- 0077 Inhuur: a job on the project itself does not make someone busy for that project (P.9, ARCHITECTUUR 3.100).
-- network_availability counts an accepted job as busy on all its days. For a shift of the same project that is
-- wrong: the shifts are the job. The four-argument form leaves the jobs of one project out; the three-argument
-- form is unchanged and calls it with null. Other jobs, blocks, rules and calendars still count.

create or replace function network_availability(target_profile uuid, from_day date, to_day date, except_project uuid)
returns table (day date, is_available boolean)
language sql stable security definer set search_path = public as $$
  with days as (
    select d::date as day
      from generate_series(from_day::timestamp, to_day::timestamp, interval '1 day') d
     where to_day >= from_day
       and to_day - from_day <= 366
       and (target_profile = auth.uid() or in_network(target_profile))
  ),
  busy as (
    -- eigen blokkades: de hele dag, of de uren die hij erbij zette
    select d.day, coalesce(ab.hours, 24) as hours
      from days d
      join availability_blocks ab
        on ab.profile_id = target_profile
       and d.day between ab.starts_on and ab.ends_on
    union all
    -- vaste regels: een dag van de week waarop hij niet kan
    select d.day,
           case when ar.starts_at is null then 24
                else extract(epoch from (ar.ends_at - ar.starts_at)) / 3600 end
      from days d
      join availability_rules ar
        on ar.profile_id = target_profile
       and not ar.is_available
       and ar.weekday = extract(dow from d.day)
       and d.day >= ar.valid_from
       and (ar.valid_until is null or d.day <= ar.valid_until)
    union all
    -- geaccepteerde klussen: bij een dagprijs de uren van een dag, anders de hele dag
    select d.day,
           case when ts.rate_unit = 'day' then coalesce(ts.hours_per_day, 24) else 24 end
      from days d
      join bookings bk
        on bk.worker_profile_id = target_profile
       and bk.state = 'accepted'
       and d.day between bk.starts_on and bk.ends_on
       and (except_project is null or bk.project_id <> except_project)
      left join terms_sets ts on ts.id = bk.terms_set_id
    union all
    -- dagen die hij in een uitvraag heeft toegezegd, zolang die toezegging geldt.
    -- het bedrijf dat de uitvraag stuurde ziet hem daar zelf niet door bezet
    select d.day, 24
      from days d
      join connections c         on c.worker_profile_id = target_profile
      join inquiry_recipients rc on rc.connection_id = c.id
      join inquiries i           on i.id = rc.inquiry_id and i.state = 'sent'
      join inquiry_items it      on it.inquiry_id = i.id
      join inquiry_responses r   on r.inquiry_item_id = it.id and r.recipient_id = rc.id
     where r.outcome is null
       and r.valid_until >= current_date
       and ((r.answer = 'yes' and d.day between it.starts_on and it.ends_on)
         or (r.answer = 'partly' and d.day = any(r.available_days)))
       and (target_profile = auth.uid()
            or not has_org_role(i.org_id, array['owner','planner','project_lead']::org_role[]))
    union all
    -- een afspraak van een hele dag in een eigen agenda die meetelt (H6, F5 10)
    select d.day, 24
      from days d
     where exists (select 1 from calendar_busy_times t join calendar_sources s on s.id = t.source_id
                    where s.profile_id = target_profile and s.counts and t.all_day
                      and t.starts_at < ((d.day + 1)::timestamp at time zone 'Europe/Amsterdam')
                      and t.ends_at > (d.day::timestamp at time zone 'Europe/Amsterdam'))
  )
  select d.day,
         coalesce(sum(b.hours), 0) = 0
           or coalesce(sum(b.hours), 0) < (select p.busy_from_hours from profiles p
                                            where p.id = target_profile)
    from days d
    left join busy b on b.day = d.day
   group by d.day
   order by d.day
$$;

create or replace function network_availability(target_profile uuid, from_day date, to_day date)
returns table (day date, is_available boolean)
language sql stable security definer set search_path = public as $$
  select * from network_availability(target_profile, from_day, to_day, null::uuid)
$$;

-- Only through the functions that read it: the planner never asks it for someone else's project.
revoke execute on function network_availability(uuid, date, date, uuid) from public, anon, authenticated;

create or replace function shift_availability(p_shift uuid, p_profiles uuid[])
returns table (profile_id uuid, answer text)
language plpgsql stable security definer set search_path = public as $$
declare
  s shifts;
  who uuid;
  day_free boolean;
begin
  select * into s from shifts where id = p_shift and removed_at is null;
  if not found or not can_manage_project(s.project_id) or cardinality(p_profiles) > 500 then return; end if;
  foreach who in array p_profiles loop
    if not (in_network(who) or exists (select 1 from org_members m where m.org_id = s.org_id and m.profile_id = who
                                          and m.is_active and m.role <> 'crew')) then
      profile_id := who; answer := 'unknown'; return next; continue;
    end if;
    if calendar_busy(who, s.starts_at, s.ends_at)
       or exists (select 1 from shift_assignments o join shifts os on os.id = o.shift_id
                   where o.shift_id <> s.id and assignment_profile(o) = who and slot_holds(assignment_state(o))
                     and assignment_starts(o) < s.ends_at and assignment_ends(o) > s.starts_at) then
      profile_id := who; answer := 'busy'; return next; continue;
    end if;
    select na.is_available into day_free from network_availability(who, s.day, s.day, s.project_id) na;
    profile_id := who;
    answer := case when day_free is false then 'busy' when day_free then 'can' else 'unknown' end;
    return next;
    day_free := null;
  end loop;
end $$;
