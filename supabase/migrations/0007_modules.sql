-- The eight rows of modules (DATABASE 3.4, ARCHITECTUUR 3.22). The core costs 3950 cents a month,
-- every module 2500. Only the core is public and available: a module becomes public when its
-- building starts, and available when it is done. The site reads the public rows without a session.
insert into modules (key, name, monthly_price_cents, is_available, is_public, sort_order) values
  ('core',          '{"nl":"Mensen en dossiers"}', 3950, true,  true,  1),
  ('planning',      '{"nl":"Planning"}',           2500, false, false, 2),
  ('hours',         '{"nl":"Uren en facturatie"}', 2500, false, false, 3),
  ('equipment',     '{"nl":"Materiaal"}',          2500, false, false, 4),
  ('event',         '{"nl":"Evenement"}',          2500, false, false, 5),
  ('accreditation', '{"nl":"Accreditatie"}',       2500, false, false, 6),
  ('ticketing',     '{"nl":"Ticketing"}',          2500, false, false, 7),
  ('rental',        '{"nl":"Verhuur en offertes"}', 2500, false, false, 8);
