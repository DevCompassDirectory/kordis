-- Beschikbaarheid (step 3.1, F5, E10, E12, E14). The tables and network_availability are in 0001 to 0003
-- (DATABASE 9.1). Two functions to read them:
--
-- my_availability: the zzp'er's own month on F5. Per day his accepted jobs with the name of the company,
-- whether he blocked the day, the days he holds for an inquiry with the company and the date, and whether a
-- fixed rule applies. Only for himself: it reads auth.uid(), never another person.
--
-- connection_availability: the same answer as network_availability for a list of connections at once, for
-- the list of the network (E10), a person in it (E12) and the people of an inquiry (E14). The pages of a
-- company know a person by his connection, so the function takes those. It reads connections under their
-- row security: a connection the caller cannot see gives no rows, and so does a person not in his network,
-- as in network_availability. Per connection per day only yes or no.
--
-- Saving blocks, rules and the two settings (busy_from_hours, hold_days) is not a status: it goes straight
-- to his own rows, guarded by the policies of 0003 (ARCHITECTUUR 3.82).

create or replace function my_availability(from_day date, to_day date)
returns table (day date, jobs text[], blocked boolean, held jsonb, rule boolean, is_available boolean)
language sql stable security definer set search_path = public as $$
  with me as (select auth.uid() as id),
  days as (
    select d::date as day
      from me, generate_series(from_day::timestamp, to_day::timestamp, interval '1 day') d
     where me.id is not null
       and to_day >= from_day
       and to_day - from_day <= 366
  )
  select d.day,
         coalesce((select array_agg(distinct org_display_name(b.hiring_org_id))
                     from bookings b, me
                    where b.worker_profile_id = me.id and b.state = 'accepted'
                      and d.day between b.starts_on and b.ends_on), '{}'),
         exists (select 1 from availability_blocks ab, me
                  where ab.profile_id = me.id and d.day between ab.starts_on and ab.ends_on),
         coalesce((select jsonb_agg(distinct jsonb_build_object('orgName', org_display_name(i.org_id), 'until', r.valid_until))
                     from me
                     join connections c         on c.worker_profile_id = me.id
                     join inquiry_recipients rc on rc.connection_id = c.id
                     join inquiries i           on i.id = rc.inquiry_id and i.state = 'sent'
                     join inquiry_items it      on it.inquiry_id = i.id
                     join inquiry_responses r   on r.inquiry_item_id = it.id and r.recipient_id = rc.id
                    where r.outcome is null
                      and r.valid_until >= current_date
                      and ((r.answer = 'yes' and d.day between it.starts_on and it.ends_on)
                        or (r.answer = 'partly' and d.day = any(r.available_days)))), '[]'),
         exists (select 1 from availability_rules ar, me
                  where ar.profile_id = me.id and not ar.is_available
                    and ar.weekday = extract(dow from d.day)
                    and d.day >= ar.valid_from
                    and (ar.valid_until is null or d.day <= ar.valid_until)),
         na.is_available
    from days d
    join me on true
    join network_availability(me.id, from_day, to_day) na on na.day = d.day
   order by d.day
$$;

revoke execute on function my_availability(date, date) from public, anon;
grant execute on function my_availability(date, date) to authenticated;

create or replace function connection_availability(p_connections uuid[], from_day date, to_day date)
returns table (connection_id uuid, day date, is_available boolean)
language sql stable set search_path = public as $$
  select c.id, na.day, na.is_available
    from unnest(p_connections) with ordinality t(id, n)
    join connections c on c.id = t.id and c.worker_profile_id is not null
    cross join lateral network_availability(c.worker_profile_id, from_day, to_day) na
   where cardinality(p_connections) <= 500
   order by t.n, na.day
$$;

revoke execute on function connection_availability(uuid[], date, date) from public, anon;
grant execute on function connection_availability(uuid[], date, date) to authenticated;
