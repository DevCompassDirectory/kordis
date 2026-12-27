-- 0110: the list of conversations, and the count of unread messages in the menu on every page, read every
-- conversation in Kordis through conversation_reads_as (about 6 ms each), because the database took that check for
-- cheap (cost 100) and ran it before the filter on the company. With 51 conversations that was 300 ms per call, and
-- it grows with every conversation of every customer; on the small server it made a signature wait seconds.
-- A high cost makes the database filter on the company first. The result stays the same (checked for every account
-- in the local database: 0 differences), it is only the order of the work. Controle N815.
alter function conversation_reads_as(uuid, conversations) cost 10000;
alter function conversation_reader_org(conversations, uuid) cost 10000;
