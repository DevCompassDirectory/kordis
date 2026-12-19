-- KORDIS-DATABASE 2.1, 3.7: de tien instellingen. Uit docs/sql/03_policies.sql, onderaan.

insert into app_settings (key, value, description) values
  ('fast_route_max_gap_months',   '6',  'De snelle route vervalt na zoveel maanden zonder klus bij dat bedrijf'),
  ('booking_response_days',       '5',  'Standaard reactietermijn op een uitnodiging, in dagen'),
  ('inquiry_feedback_days',       '5',  'Standaard termijn waarin een bedrijf terugkoppelt op een uitvraag, in dagen'),
  ('account_deletion_grace_days', '14', 'Bedenktijd bij het verwijderen van een account, in dagen'),
  ('link_days_booking',           '30', 'Een link naar een klus geldt tot de startdatum en hooguit zoveel dagen'),
  ('link_days_signature',         '30', 'Een link om te tekenen geldt zoveel dagen'),
  ('link_days_intro',             '30', 'Een link om kennis te maken geldt zoveel dagen'),
  ('link_days_invite',            '14', 'Een uitnodiging voor een collega of een pilotbedrijf geldt zoveel dagen'),
  ('reminder_after_days',         '3',  'Eerste herinnering na zoveel dagen'),
  ('reminder_before_expiry_days', '2',  'Laatste herinnering zoveel dagen voor het verlopen');
