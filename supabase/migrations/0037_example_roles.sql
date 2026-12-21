-- 2.1 The example roles for the events sector (DOSSIER 6.3, ARCHITECTUUR 3.61). Made by scripts/seed-dossier.mjs
-- from KORDIS-DOSSIER: change the document and run `node scripts/seed-dossier.mjs write`, never this file. They are
-- examples, not rules: a company takes one over and makes it its own role.

insert into example_roles (key, sector_key, name, sort_order) values
  ('site_crew', 'events', '{"nl":"Site crew"}', 10),
  ('stagehand', 'events', '{"nl":"Stagehand"}', 20),
  ('tent_builder', 'events', '{"nl":"Tentenbouwer"}', 30),
  ('stage_builder', 'events', '{"nl":"Podiumbouwer"}', 40),
  ('rigger', 'events', '{"nl":"Rigger"}', 50),
  ('forklift_driver', 'events', '{"nl":"Heftruckchauffeur"}', 60),
  ('telehandler_driver', 'events', '{"nl":"Verreikerchauffeur"}', 70),
  ('aerial_platform_operator', 'events', '{"nl":"Hoogwerkerbediener"}', 80),
  ('lighting_technician', 'events', '{"nl":"Lichttechnicus"}', 90),
  ('sound_technician', 'events', '{"nl":"Geluidstechnicus"}', 100),
  ('power_technician', 'events', '{"nl":"Stroomtechnicus"}', 110),
  ('crew_lead', 'events', '{"nl":"Ploegleider"}', 120);

insert into example_role_certificates (example_key, type_key) values
  ('tent_builder', 'vca_basic'),
  ('stage_builder', 'vca_basic'),
  ('rigger', 'vca_basic'),
  ('rigger', 'work_at_height'),
  ('forklift_driver', 'forklift'),
  ('telehandler_driver', 'telehandler'),
  ('aerial_platform_operator', 'aerial_platform'),
  ('power_technician', 'vca_basic'),
  ('power_technician', 'nen_3140'),
  ('crew_lead', 'vca_vol');
