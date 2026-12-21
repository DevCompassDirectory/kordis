-- The kinds of certificate (step 1.1, KORDIS-DOSSIER 6.2, ARCHITECTUUR 3.56): the only list Kordis keeps.
-- Company and freelancer choose from the same list. typical_validity_months and legal_note stay empty:
-- no document names a term per kind, and what the law says is filled only after reading the source
-- (DATABASE 4.1, DOSSIER 11.4). The neutral notice when hiring is on for the security pass and the
-- traffic marshal.

insert into certificate_types (key, name, group_key, shows_hiring_notice, sort_order) values
  ('vca_basic',       '{"nl": "VCA Basis"}',                              'safety',      false,  10),
  ('vca_vol',         '{"nl": "VCA VOL"}',                                'safety',      false,  20),
  ('bhv',             '{"nl": "BHV"}',                                    'safety',      false,  30),
  ('first_aid',       '{"nl": "EHBO"}',                                   'safety',      false,  40),
  ('fire_watch',      '{"nl": "Brandwacht"}',                             'safety',      false,  50),
  ('work_at_height',  '{"nl": "Valbeveiliging en werken op hoogte"}',     'height',      false,  60),
  ('rope_access',     '{"nl": "Rope access (IRATA of gelijkwaardig)"}',   'height',      false,  70),
  ('rigging',         '{"nl": "Riggingcertificaat"}',                     'height',      false,  80),
  ('scaffolding',     '{"nl": "Steigerbouw"}',                            'height',      false,  90),
  ('forklift',        '{"nl": "Heftruck"}',                               'equipment',   false, 100),
  ('telehandler',     '{"nl": "Verreiker"}',                              'equipment',   false, 110),
  ('aerial_platform', '{"nl": "Hoogwerker (IPAF of gelijkwaardig)"}',     'equipment',   false, 120),
  ('crane_operator',  '{"nl": "Hijskraanmachinist (TCVT)"}',              'equipment',   false, 130),
  ('licence_b',       '{"nl": "Rijbewijs B"}',                            'transport',   false, 140),
  ('licence_be',      '{"nl": "Rijbewijs BE"}',                           'transport',   false, 150),
  ('licence_c',       '{"nl": "Rijbewijs C of CE met code 95"}',          'transport',   false, 160),
  ('nen_3140',        '{"nl": "NEN 3140"}',                               'power',       false, 170),
  ('pyrotechnics',    '{"nl": "Vakbekwaamheid pyrotechniek"}',            'show',        false, 180),
  ('security_pass',   '{"nl": "Beveiligingspas"}',                        'public',      true,  190),
  ('traffic_marshal', '{"nl": "Aanstelling verkeersregelaar"}',           'public',      true,  200),
  ('social_hygiene',  '{"nl": "Sociale hygiene"}',                        'hospitality', false, 210),
  ('other',           '{"nl": "Anders, met een eigen naam"}',             'other',       false, 999)
on conflict (key) do update
  set name = excluded.name, group_key = excluded.group_key,
      shows_hiring_notice = excluded.shows_hiring_notice, sort_order = excluded.sort_order;
