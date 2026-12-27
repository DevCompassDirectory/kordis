-- 0106 De leverancier in de uitvraag (BOUWPLAN U.6, J10 tot en met J13, F9, DATABASE 16.7).
--
-- What the supplier and a zzp'er in his crew read of the inquiry. Writing stays as it is since U.2: assign-crew-member,
-- set-crew-visible, set-crew-share and return-crew-name.
-- 1. a place remembers who the company sent back, so the panel Wie can mark him; it is overwritten on the next return.
-- 2. J12 per role on a shift how many of the crew can; per place the preference of the company (whether he can, still in the crew, still shares) and the words of a
--    returned name, and whether the inquiry is closed. Wie per crew member whether he is the preference or was sent back.
-- 3. J11 how many preferences wait; J10 per client whether the crew is visible, with how many zzp'ers consented;
--    J13 whether a crew member consented; F9 his place in the crew of a client that supplies crew.

alter table crew_request_slots add column returned_crew_member_id uuid references crew_members(id) on delete set null;
comment on column crew_request_slots.returned_crew_member_id is
  'Who the company sent back from this place (J12, U.6). Read only while the place is open with last_reason returned.';

-- J12 5: per role on a shift how many of the crew of the supplier with his role that goes with it can: Van je crew kan
-- {free} van {total}. His role is the link, or his listed role with the same name (as crew_request_detail 'yourRoleId').
-- Only for the supplier, through crew_request_detail.
create or replace function crew_role_available(p_request uuid, p_shift uuid, p_project_role uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  r crew_requests;
  pr project_roles;
  own uuid;
  free integer := 0;
  total integer := 0;
  m record;
begin
  select * into r from crew_requests where id = p_request;
  select * into pr from project_roles where id = p_project_role;
  if r.id is null or pr.id is null then return null; end if;
  own := coalesce((select l.supplier_work_role_id from crew_role_links l
                    where l.supplier_org_id = r.supplier_org_id and l.client_work_role_id = pr.work_role_id),
                  (select w.id from work_roles w where w.org_id = r.supplier_org_id and w.is_listed
                     and w.archived_at is null and lower(w.name) = lower(pr.name) limit 1));
  if own is null then return jsonb_build_object('roleId', pr.id, 'free', 0, 'total', 0); end if;
  for m in select cm.id, cm.org_member_id from crew_members cm
            where cm.org_id = r.supplier_org_id and cm.removed_at is null
              and (exists (select 1 from crew_member_roles cr where cr.crew_member_id = cm.id and cr.work_role_id = own)
                   or exists (select 1 from member_work_roles mw where mw.org_member_id = cm.org_member_id and mw.work_role_id = own)) loop
    total := total + 1;
    if crew_shift_answer(crew_member_profile(m.id), m.org_member_id is null, p_shift, r.supplier_org_id) ->> 'answer' = 'can' then
      free := free + 1;
    end if;
  end loop;
  return jsonb_build_object('roleId', pr.id, 'free', free, 'total', total);
end $$;
revoke execute on function crew_role_available(uuid, uuid, uuid) from public, anon, authenticated;

do $$
declare
  fixes text[][] := array[
    -- 1. returning a name remembers whom.
    ['return_crew_name_as(uuid, uuid, text)',
     'update crew_request_slots set state = ''open'', org_member_id = null, crew_member_id = null, booking_id = null,',
     'update crew_request_slots set state = ''open'', org_member_id = null, returned_crew_member_id = s.crew_member_id, crew_member_id = null, booking_id = null,'],
    -- 2. J12: the inquiry, and per place the preference and a returned name.
    ['crew_request_detail(uuid)',
     '''message'', r.message, ''open'', crew_supply_open(r.supplier_org_id),',
     '''message'', r.message, ''open'', crew_supply_open(r.supplier_org_id),
    ''inquiryId'', r.inquiry_id,
    ''closed'', coalesce((select i.state in (''closed'', ''cancelled'') from inquiries i where i.id = r.inquiry_id), false),
    ''closedAt'', (select i.closed_at from inquiries i where i.id = r.inquiry_id),
    ''feedbackBy'', (select i.feedback_by from inquiries i where i.id = r.inquiry_id),'],
    ['crew_request_detail(uuid)',
     '''started'', sh.starts_at <= now(), ''removed'', sh.removed_at is not null,',
     '''started'', sh.starts_at <= now(), ''removed'', sh.removed_at is not null,
        ''available'', (select coalesce(jsonb_agg(crew_role_available(r.id, sh.id, x.project_role_id)), ''[]'')
                          from (select distinct s.project_role_id from crew_request_slots s
                                 where s.crew_request_id = r.id and s.shift_id = sh.id and s.state <> ''withdrawn'') x),'],
    ['crew_request_detail(uuid)',
     '''rateCents'', s.rate_cents,',
     '''preferred'', case when s.state = ''open'' and s.preferred_crew_member_id is not null then
               (select jsonb_build_object(''crewMemberId'', pm.id, ''name'', person_name(crew_member_profile(pm.id)),
                  ''kind'', case when pm.org_member_id is not null then ''employee'' else ''worker'' end,
                  ''inCrew'', pm.removed_at is null, ''shared'', pm.org_member_id is not null or pm.share_with_clients,
                  ''answer'', crew_shift_answer(crew_member_profile(pm.id), pm.org_member_id is null, sh.id, r.supplier_org_id) ->> ''answer'')
                  from crew_members pm where pm.id = s.preferred_crew_member_id) end,
            ''returnNote'', case when s.state = ''open'' and s.last_reason = ''returned'' then s.return_note end,
            ''returnedName'', case when s.state = ''open'' and s.last_reason = ''returned''
                                 then person_name(crew_member_profile(s.returned_crew_member_id)) end,
            ''rateCents'', s.rate_cents,'],
    ['crew_candidates(uuid, uuid[])',
     '''connectionId'', cm.connection_id,',
     '''connectionId'', cm.connection_id,
      ''preferred'', exists (select 1 from crew_request_slots s where s.id = any(p_slots) and s.preferred_crew_member_id = cm.id),
      ''returned'', exists (select 1 from crew_request_slots s where s.id = any(p_slots) and s.state = ''open''
                              and s.last_reason = ''returned'' and s.returned_crew_member_id = cm.id),'],
    -- 3. J11, J10, J13 and F9.
    ['crew_requests_for_supplier(uuid)',
     '''hasAgreement'', r.agreement_id is not null,',
     '''preferred'', (select count(*) from crew_request_slots s where s.crew_request_id = r.id and s.state = ''open''
                        and s.preferred_crew_member_id is not null),
      ''hasAgreement'', r.agreement_id is not null,'],
    ['supplier_overview_without_reminder(uuid)',
     '''lastRequestAt'', (select max(r.sent_at) from crew_requests r where r.supplier_connection_id = sc.id))',
     '''lastRequestAt'', (select max(r.sent_at) from crew_requests r where r.supplier_connection_id = sc.id),
      ''crewVisible'', case when x.side = ''supplier'' then sc.crew_visible end,
      ''crew'', case when x.side = ''supplier'' then jsonb_build_object(
         ''size'', (select count(*) from crew_members cm where cm.org_id = p_org and cm.removed_at is null),
         ''workers'', (select count(*) from crew_members cm where cm.org_id = p_org and cm.removed_at is null and cm.org_member_id is null),
         ''shared'', (select count(*) from crew_members cm where cm.org_id = p_org and cm.removed_at is null
                        and cm.org_member_id is null and cm.share_with_clients)) end)'],
    ['crew_list(uuid)',
     '''addedAt'', cm.added_at)',
     '''addedAt'', cm.added_at, ''shared'', case when cm.org_member_id is null then cm.share_with_clients end)'],
    ['crew_member_detail(uuid)',
     '''connectionId'', cm.connection_id);',
     '''connectionId'', cm.connection_id, ''shared'', case when cm.org_member_id is null then cm.share_with_clients end);'],
    ['client_detail(uuid)',
     '''shares_passport'', c.shares_passport,',
     '''shares_passport'', c.shares_passport,
    ''crew'', (select jsonb_build_object(''memberId'', cm.id, ''shared'', cm.share_with_clients, ''ended'', cm.removed_at is not null)
               from crew_members cm where cm.connection_id = c.id
              order by cm.removed_at is not null, cm.added_at desc limit 1),']];
  i integer;
  src text;
begin
  for i in 1 .. array_length(fixes, 1) loop
    src := pg_get_functiondef(fixes[i][1]::regprocedure);
    if position(fixes[i][2] in src) = 0 then
      raise exception '0106: % does not contain the text to patch', fixes[i][1];
    end if;
    execute replace(src, fixes[i][2], fixes[i][3]);
  end loop;
end $$;
