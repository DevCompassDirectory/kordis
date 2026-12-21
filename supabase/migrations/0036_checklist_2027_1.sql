-- 2.1 Checklist 2027.1 (DOSSIER 3, ARCHITECTUUR 3.61). Made by scripts/seed-dossier.mjs from KORDIS-DOSSIER:
-- change the document and run `node scripts/seed-dossier.mjs write`, never this file. A version is never changed
-- afterwards: a new version is a new row (DOSSIER 11.2). It holds, but is not published yet: the questions still go
-- beside the pdf of the Belastingdienst (DOSSIER 11.4).

insert into checklist_versions (version, name, is_current, source_url, source_note, last_checked_at)
values ('2027.1', '{"nl":"Checklist arbeidsrelatie 2027.1"}', true, 'https://download.belastingdienst.nl/belastingdienst/docs/afwegingskader_dienstbetrekking_lh6301z2pl.pdf', 'Belastingdienst, Toelichting Beoordeling arbeidsrelaties, beslis- en afwegingskader, uitgave april 2026', '2026-12-10');

insert into checklist_questions (checklist_version_id, sort_order, viewpoint_key, viewpoint_name, question, help, options, scope,
                                 review_at_completion, shows_fact, allows_note)
select v.id, q.sort_order, q.viewpoint_key, q.viewpoint_name::jsonb, q.question::jsonb, q.help::jsonb, q.options::jsonb, q.scope,
       q.review_at_completion, q.shows_fact, true
  from checklist_versions v, (values
    (1, 'nature_duration', '{"nl":"Aard en duur van de werkzaamheden"}', '{"nl":"Waarvoor is deze persoon ingehuurd?"}', null,
     '[{"value":"a","label":{"nl":"Voor een afgebakend resultaat of een afgebakende klus met een begin en een eind"},"direction":"independent"},{"value":"b","label":{"nl":"Voor een afgebakende periode, zonder dat er een resultaat is afgesproken"},"direction":"neutral"},{"value":"c","label":{"nl":"Voor doorlopend werk zonder vast eindpunt, of steeds opnieuw aansluitend verlengd"},"direction":"employment"}]',
     'role', false, null),
    (2, 'work_and_hours', '{"nl":"Manier waarop de werkzaamheden en werktijden zijn bepaald"}', '{"nl":"Wie bepaalt hoe het werk wordt uitgevoerd?"}', null,
     '[{"value":"a","label":{"nl":"De opdrachtnemer bepaalt zelf de aanpak; wij spreken alleen af wat er klaar moet zijn"},"direction":"independent"},{"value":"b","label":{"nl":"De aanpak volgt grotendeels uit het vak, de veiligheidsregels of het ontwerp"},"direction":"neutral"},{"value":"c","label":{"nl":"Wij geven tijdens het werk aanwijzingen over hoe het moet en sturen bij op de uitvoering"},"direction":"employment"}]',
     'role', false, null),
    (3, 'work_and_hours', '{"nl":"Manier waarop de werkzaamheden en werktijden zijn bepaald"}', '{"nl":"Wie bepaalt wanneer er wordt gewerkt?"}', null,
     '[{"value":"a","label":{"nl":"De opdrachtnemer deelt zijn tijd zelf in binnen de afgesproken oplevering"},"direction":"independent"},{"value":"b","label":{"nl":"De tijden volgen uit het evenement of het draaiboek en gelden voor iedereen op de klus"},"direction":"neutral"},{"value":"c","label":{"nl":"Wij roosteren de opdrachtnemer in zoals eigen personeel, met diensten en pauzes"},"direction":"employment"}]',
     'role', false, null),
    (4, 'embedding', '{"nl":"Mate waarin het werk en de opdrachtnemer onderdeel zijn van de organisatie"}', '{"nl":"Hoe verhoudt dit werk zich tot wat eigen medewerkers doen?"}', null,
     '[{"value":"a","label":{"nl":"Dit werk doen wij niet met eigen medewerkers; wij huren er specialisten voor in"},"direction":"independent"},{"value":"b","label":{"nl":"Eigen medewerkers doen deels vergelijkbaar werk, maar deze klus is een afgebakend onderdeel"},"direction":"neutral"},{"value":"c","label":{"nl":"Dit is hetzelfde werk als dat van eigen medewerkers, en hoort bij onze vaste bedrijfsvoering"},"direction":"employment"}]',
     'role', false, null),
    (5, 'embedding', '{"nl":"Mate waarin het werk en de opdrachtnemer onderdeel zijn van de organisatie"}', '{"nl":"Hoe is de opdrachtnemer zichtbaar naar buiten en binnen het team?"}', null,
     '[{"value":"a","label":{"nl":"Onder eigen naam of eigen bedrijfsnaam, met eigen kleding en eigen contactgegevens"},"direction":"independent"},{"value":"b","label":{"nl":"Herkenbaar als extern, maar met onze toegangspas of veiligheidskleding omdat het terrein dat vraagt"},"direction":"neutral"},{"value":"c","label":{"nl":"Als een van ons: onze bedrijfskleding, ons e-mailadres, onze teamoverleggen en personeelsactiviteiten"},"direction":"employment"}]',
     'role', false, null),
    (6, 'personal_performance', '{"nl":"Wel of geen verplichting om het werk persoonlijk uit te voeren"}', '{"nl":"Wat gebeurt er als de opdrachtnemer het werk niet zelf kan of wil doen?"}', '{"nl":"Een vervanger mogen sturen sluit een dienstbetrekking niet uit. Het is één van de negen gezichtspunten."}',
     '[{"value":"a","label":{"nl":"Hij mag een ander sturen die aan de eisen voldoet, zonder dat wij vooraf toestemming geven"},"direction":"independent"},{"value":"b","label":{"nl":"Hij mag een ander voorstellen; wij beslissen of die persoon het werk overneemt"},"direction":"neutral"},{"value":"c","label":{"nl":"Hij moet het werk zelf doen; een vervanger is niet aan de orde"},"direction":"employment"}]',
     'role', false, null),
    (7, 'agreement_formation', '{"nl":"Manier waarop de afspraken tot stand zijn gekomen"}', '{"nl":"Hoe zijn de afspraken voor deze klus tot stand gekomen?"}', null,
     '[{"value":"a","label":{"nl":"Wij hebben onderhandeld; de opdrachtnemer bracht eigen voorwaarden of een eigen offerte in"},"direction":"independent"},{"value":"b","label":{"nl":"Wij deden een voorstel en de opdrachtnemer heeft onderdelen aangepast"},"direction":"neutral"},{"value":"c","label":{"nl":"Wij hebben de voorwaarden vastgesteld; de opdrachtnemer kon alleen ja of nee zeggen"},"direction":"employment"}]',
     'role', true, 'terms_origin'),
    (8, 'pay_method', '{"nl":"Manier waarop de beloning is bepaald en wordt uitbetaald"}', '{"nl":"Hoe wordt het bedrag bepaald en betaald?"}', null,
     '[{"value":"a","label":{"nl":"De opdrachtnemer noemt zijn tarief of prijs, stuurt zelf een factuur en bewaakt de betaling"},"direction":"independent"},{"value":"b","label":{"nl":"Wij spreken samen een tarief af; de factuur wordt voor hem klaargezet en hij bevestigt hem"},"direction":"neutral"},{"value":"c","label":{"nl":"Het bedrag volgt uit onze salarisschaal of cao, en wij betalen zonder dat hij iets hoeft te doen"},"direction":"employment"}]',
     'role', true, 'rate_unit'),
    (9, 'pay_level', '{"nl":"Hoogte van de beloning"}', '{"nl":"Hoe verhoudt het tarief zich tot wat iemand in loondienst voor dit werk kost?"}', null,
     '[{"value":"a","label":{"nl":"Duidelijk hoger: er zit ruimte in voor verzekeringen, pensioen, niet-gewerkte dagen en eigen kosten"},"direction":"independent"},{"value":"b","label":{"nl":"Iets hoger, of wij kunnen het niet goed vergelijken"},"direction":"neutral"},{"value":"c","label":{"nl":"Vergelijkbaar met of lager dan de loonkosten van iemand in loondienst"},"direction":"employment"}]',
     'role', true, 'rate'),
    (10, 'commercial_risk', '{"nl":"Mate waarin de opdrachtnemer commercieel risico loopt"}', '{"nl":"Wie draagt de gevolgen als het werk niet goed is of als er schade ontstaat?"}', null,
     '[{"value":"a","label":{"nl":"De opdrachtnemer herstelt voor eigen rekening en in eigen tijd, en is zelf verzekerd voor aansprakelijkheid"},"direction":"independent"},{"value":"b","label":{"nl":"Dat verschilt per geval; wij hebben er afspraken over gemaakt die het risico verdelen"},"direction":"neutral"},{"value":"c","label":{"nl":"Wij dragen de gevolgen, net als bij eigen personeel"},"direction":"employment"}]',
     'role', false, null),
    (11, 'commercial_risk', '{"nl":"Mate waarin de opdrachtnemer commercieel risico loopt"}', '{"nl":"Wat gebeurt er als de klus wordt ingekort, of als de opdrachtnemer ziek wordt?"}', null,
     '[{"value":"a","label":{"nl":"Niet gewerkt is niet betaald, tenzij wij een annuleringsregeling hebben afgesproken; hij brengt eigen gereedschap of materiaal mee"},"direction":"independent"},{"value":"b","label":{"nl":"Wij hebben een annuleringsregeling; gereedschap is deels van hem en deels van ons"},"direction":"neutral"},{"value":"c","label":{"nl":"Wij betalen door bij uitval of ziekte, en al het materiaal en gereedschap is van ons"},"direction":"employment"}]',
     'role', false, null),
    (12, 'entrepreneurship', '{"nl":"Mate waarin de opdrachtnemer zich als ondernemer gedraagt of kan gedragen"}', '{"nl":"Voor hoeveel opdrachtgevers werkt deze persoon, afgaand op zijn ondernemers-intake?"}', null,
     '[{"value":"a","label":{"nl":"Voor meerdere opdrachtgevers; wij zijn er één van en niet veruit de grootste"},"direction":"independent"},{"value":"b","label":{"nl":"Voor enkele opdrachtgevers, waarvan wij de grootste zijn"},"direction":"neutral"},{"value":"c","label":{"nl":"Vrijwel alleen voor ons, of afspraken met ons beperken hem sterk in werken voor anderen"},"direction":"employment"}]',
     'person', false, 'intake'),
    (13, 'entrepreneurship', '{"nl":"Mate waarin de opdrachtnemer zich als ondernemer gedraagt of kan gedragen"}', '{"nl":"Hoe presenteert deze persoon zich als ondernemer, afgaand op zijn ondernemers-intake?"}', null,
     '[{"value":"a","label":{"nl":"Hij werft zelf opdrachten, heeft een eigen naam in de markt en kan een klus van ons weigeren"},"direction":"independent"},{"value":"b","label":{"nl":"Hij krijgt zijn werk vooral via zijn netwerk en doet weinig aan werving"},"direction":"neutral"},{"value":"c","label":{"nl":"Hij werft geen opdrachten en is voor zijn werk van ons afhankelijk"},"direction":"employment"}]',
     'person', false, 'intake_and_inquiries')
  ) as q (sort_order, viewpoint_key, viewpoint_name, question, help, options, scope, review_at_completion, shows_fact)
 where v.version = '2027.1';

-- The examples in the help text for the events sector (DOSSIER 3.8).
insert into checklist_question_hints (question_id, sector_key, sort_order, help)
select q.id, 'events', h.sort_order, h.help::jsonb
  from checklist_questions q join checklist_versions v on v.id = q.checklist_version_id, (values
    (2, 1, '{"nl":"Een rigplan, een bouwtekening, een rider of een veiligheidsnorm volgt uit het vak. Dat is geen aansturing door jullie. De vraag is wie op het terrein de aanpak en de volgorde bepaalt."}'),
    (2, 2, '{"nl":"Bij iemand die zelf leiding geeft, zoals een ploegleider of projectleider, is de vraag wie hem aanstuurt: krijgt hij een opdracht en een budget, of dagelijkse instructies van jullie?"}'),
    (3, 1, '{"nl":"Opbouw-, afbouw- en showtijden gelden voor iedereen op het terrein. Dat volgt uit het evenement."}'),
    (4, 1, '{"nl":"Staat hij tussen jullie eigen mensen met hetzelfde werk, of stuurt hij jullie eigen personeel aan, dan weegt dat bij dit gezichtspunt."}'),
    (5, 1, '{"nl":"Treedt hij op onder jullie naam, met jullie kleding of e-mailadres, of onder zijn eigen naam?"}'),
    (10, 1, '{"nl":"Wie is aansprakelijk als wat hij bouwt of aansluit niet volgens de norm is opgeleverd?"}'),
    (11, 1, '{"nl":"Brengt hij eigen gereedschap, eigen beschermingsmiddelen of eigen of zelf gehuurd materieel mee, of werkt hij met dat van jullie?"}')
  ) as h (question, sort_order, help)
 where v.version = '2027.1' and q.sort_order = h.question;
