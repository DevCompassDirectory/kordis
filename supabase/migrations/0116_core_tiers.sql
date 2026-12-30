-- The core priced in tiers (MASTERPLAN 37, ARCHITECTUUR 3.155, A08). A company pays by how many people stand
-- on a shift in a month: up to 10, up to 50, or more. max_people null is the top tier. The yearly plan is ten
-- months of the chosen tier and has no column (site/pricing.ts). The price of the core in modules stays for
-- the app, but the site reads these rows. Everyone may read them, also without a session; no one writes them
-- from the browser: a change is a migration.
create table core_tiers (
  key                 text primary key check (key in ('small', 'medium', 'large')),
  max_people          integer check (max_people is null or max_people > 0),
  monthly_price_cents integer not null check (monthly_price_cents > 0),
  sort_order          integer not null unique
);

alter table core_tiers enable row level security;
create policy core_tiers_select on core_tiers for select to anon, authenticated using (true);
grant select on core_tiers to anon, authenticated;

insert into core_tiers (key, max_people, monthly_price_cents, sort_order) values
  ('small',  10,   2900,  1),
  ('medium', 50,   7900,  2),
  ('large',  null, 14900, 3);
