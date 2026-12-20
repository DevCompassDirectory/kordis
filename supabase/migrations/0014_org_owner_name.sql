-- The name of the owner of a company, for the page Geen toegang (I2, step 0.6, ARCHITECTUUR 3.40):
-- "Dit is voor de eigenaar van {orgName}. Dat is {ownerName}." A member may not read the profiles of
-- others (DATABASE 10), so this function gives only that one name, and only to a member of that company.
create or replace function org_owner_name(target_org uuid)
returns text language sql stable security definer set search_path = public as $$
  select p.first_name || ' ' || p.last_name
    from org_members m
    join profiles p on p.id = m.profile_id
   where m.org_id = target_org and m.role = 'owner' and m.is_active
     and is_org_member(target_org)
   limit 1
$$;

revoke execute on function org_owner_name(uuid) from public, anon;
grant execute on function org_owner_name(uuid) to authenticated;
