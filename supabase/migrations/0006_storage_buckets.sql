-- De buckets voor bestanden (KORDIS-DATABASE 11, ARCHITECTUUR 3.13).
-- Geen enkele bucket is publiek. Een bestand is hooguit tien megabyte.
-- Wie een bestand leest of schrijft, staat in de policies op storage.objects in 0003_policies.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('certificates', 'certificates', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png']),
  ('insurances',   'insurances',   false, 10485760, array['application/pdf', 'image/jpeg', 'image/png']),
  ('foreign',      'foreign',      false, 10485760, array['application/pdf', 'image/jpeg', 'image/png']),
  ('documents',    'documents',    false, 10485760, array['application/pdf']),
  ('exports',      'exports',      false, 10485760, array['application/pdf']),
  ('avatars',      'avatars',      false, 10485760, array['image/jpeg', 'image/png']);
