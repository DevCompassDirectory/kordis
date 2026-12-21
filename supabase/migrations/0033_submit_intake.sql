-- 1.3 De ondernemers-intake (F2, DOSSIER 5, ARCHITECTUUR 3.59). An intake goes in through one function:
-- every answer is checked against the version that holds, and the database sets the date it holds
-- until. The browser no longer inserts a row itself. An intake is never changed or deleted; a new one is
-- a new row and the old one stays, as evidence under every dossier of its year.

drop policy if exists intakes_own_insert on profile_intakes;

create or replace function submit_intake(p_answers jsonb)
returns table (outcome text, intake_id uuid, valid_until date)
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  v intake_versions;
  q jsonb;
  a jsonb;
  allowed text[];
  this_year int := extract(year from (now() at time zone 'Europe/Amsterdam'))::int;
  new_id uuid;
  until date := ((now() at time zone 'Europe/Amsterdam')::date + interval '1 year')::date;
begin
  if me is null or not exists (select 1 from profiles where id = me) then
    return query select 'not_allowed'::text, null::uuid, null::date; return;
  end if;
  select * into v from intake_versions where is_current;
  if not found then return query select 'no_version'::text, null::uuid, null::date; return; end if;
  if p_answers is null or jsonb_typeof(p_answers) <> 'object' then
    return query select 'invalid'::text, null::uuid, null::date; return;
  end if;
  -- No answer to a question that is not asked.
  if exists (select 1 from jsonb_object_keys(p_answers) k
              where not exists (select 1 from jsonb_array_elements(v.questions) x where x ->> 'key' = k)) then
    return query select 'invalid'::text, null::uuid, null::date; return;
  end if;
  for q in select * from jsonb_array_elements(v.questions) loop
    a := p_answers -> (q ->> 'key');
    if a is null or a = 'null'::jsonb then
      return query select 'missing'::text, null::uuid, null::date; return;
    end if;
    select coalesce(array_agg(o ->> 'value'), '{}') into allowed from jsonb_array_elements(coalesce(q -> 'options', '[]')) o;
    if q ->> 'type' = 'year' then
      if jsonb_typeof(a) <> 'number' or (a #>> '{}')::numeric <> trunc((a #>> '{}')::numeric)
         or (a #>> '{}')::int < 1900 or (a #>> '{}')::int > this_year then
        return query select 'invalid'::text, null::uuid, null::date; return;
      end if;
    elsif q ->> 'type' = 'single' then
      if jsonb_typeof(a) <> 'string' or not (a #>> '{}') = any (allowed) then
        return query select 'invalid'::text, null::uuid, null::date; return;
      end if;
    elsif q ->> 'type' = 'multiple' then
      if jsonb_typeof(a) <> 'array' or jsonb_array_length(a) = 0
         or exists (select 1 from jsonb_array_elements(a) e where jsonb_typeof(e) <> 'string' or not (e #>> '{}') = any (allowed))
         or (select count(*) <> count(distinct e) from jsonb_array_elements_text(a) e) then
        return query select 'invalid'::text, null::uuid, null::date; return;
      end if;
    else
      return query select 'invalid'::text, null::uuid, null::date; return;
    end if;
  end loop;
  insert into profile_intakes (profile_id, intake_version_id, answers, valid_until)
  values (me, v.id, p_answers, until)
  returning id into new_id;
  return query select 'ok'::text, new_id, until;
end;
$$;

revoke execute on function submit_intake(jsonb) from public, anon;
grant execute on function submit_intake(jsonb) to authenticated;
