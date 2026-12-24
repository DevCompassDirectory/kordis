-- Planning belongs to the core since 24-12 (MASTERPLAN decision 33, ARCHITECTUUR 3.88). The core
-- costs 4950 cents a month; the yearly plan is ten times that and has no column. Planning is no
-- longer a module of its own: its row goes. Nothing referred to it (no org_entitlements on it).
-- The six other modules keep 2500 and stay not public.
update modules set monthly_price_cents = 4950 where key = 'core';
delete from modules where key = 'planning';
