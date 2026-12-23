-- De landenregels versie 1 (DOSSIER 9, stand van 9.9). ARCHITECTUUR 3.74.
--
-- Alleen wat wij bij de officiële bron van een land lazen, staat erin als regel. Wat wij nog niet bevestigden,
-- staat erin als Zelf nagaan, met de bron en het loket. "Niet nodig" staat er nergens in: geen van die
-- regels heeft nog een officiële bron (DOSSIER 9.1, regel 2). Gecontroleerd op 10-12-2026.
--
-- Een wijziging komt nooit in deze rijen: de oude rij krijgt valid_until en er komt een nieuwe versie.

insert into country_questions (key, country_code, question, help, sort_order) values
  ('be_builds_structure', 'BE',
   '{"nl": "Bouw je iets op, breek je iets af of werk je aan een constructie?"}',
   '{"nl": "België vraagt een melding bij Limosa bij werk in de bouw. Het antwoord bepaalt of we die melding tonen."}', 10);

with v(country_code, requirement_key, name, description, certainty, is_required, question_key, applies_when,
       responsible_party, days_before_start, creates_item, portal_url, source_url, source_note) as (values
  -- De A1-verklaring, voor de vijf Europese landen (DOSSIER 9.2).
  ('BE', 'a1', 'A1-verklaring',
   'Het bewijs dat je in Nederland sociaal verzekerd blijft. Je vraagt hem gratis aan bij de SVB, voordat je vertrekt. Voorwaarden zijn onder meer dat je minstens twee maanden als zelfstandige in Nederland werkt en in het buitenland hetzelfde werk doet. Hij geldt tot 24 maanden. Werk je regelmatig in meer landen, dan geldt een andere A1: meld dat bij de SVB.',
   'confirmed', true, null, null, 'worker', null, true,
   'https://www.svb.nl/nl/id/a1-certificate-of-coverage-aanvragen',
   'https://www.svb.nl/nl/bbz-bdz/u-bent-zelfstandige/u-werkt-tijdelijk-in-een-ander-land',
   'SVB, tijdelijk werken als zelfstandige; Ondernemersplein, sociale zekerheid bij werken in een ander EU-land'),
  ('DE', 'a1', 'A1-verklaring',
   'Het bewijs dat je in Nederland sociaal verzekerd blijft. Je vraagt hem gratis aan bij de SVB, voordat je vertrekt. Voorwaarden zijn onder meer dat je minstens twee maanden als zelfstandige in Nederland werkt en in het buitenland hetzelfde werk doet. Hij geldt tot 24 maanden. Werk je regelmatig in meer landen, dan geldt een andere A1: meld dat bij de SVB.',
   'confirmed', true, null, null, 'worker', null, true,
   'https://www.svb.nl/nl/id/a1-certificate-of-coverage-aanvragen',
   'https://www.svb.nl/nl/bbz-bdz/u-bent-zelfstandige/u-werkt-tijdelijk-in-een-ander-land',
   'SVB, tijdelijk werken als zelfstandige; Ondernemersplein, sociale zekerheid bij werken in een ander EU-land'),
  ('FR', 'a1', 'A1-verklaring',
   'Het bewijs dat je in Nederland sociaal verzekerd blijft. Je vraagt hem gratis aan bij de SVB, voordat je vertrekt. Voorwaarden zijn onder meer dat je minstens twee maanden als zelfstandige in Nederland werkt en in het buitenland hetzelfde werk doet. Hij geldt tot 24 maanden. Werk je regelmatig in meer landen, dan geldt een andere A1: meld dat bij de SVB.',
   'confirmed', true, null, null, 'worker', null, true,
   'https://www.svb.nl/nl/id/a1-certificate-of-coverage-aanvragen',
   'https://www.svb.nl/nl/bbz-bdz/u-bent-zelfstandige/u-werkt-tijdelijk-in-een-ander-land',
   'SVB, tijdelijk werken als zelfstandige; Ondernemersplein, sociale zekerheid bij werken in een ander EU-land'),
  ('AT', 'a1', 'A1-verklaring',
   'Het bewijs dat je in Nederland sociaal verzekerd blijft. Je vraagt hem gratis aan bij de SVB, voordat je vertrekt. Voorwaarden zijn onder meer dat je minstens twee maanden als zelfstandige in Nederland werkt en in het buitenland hetzelfde werk doet. Hij geldt tot 24 maanden. Werk je regelmatig in meer landen, dan geldt een andere A1: meld dat bij de SVB.',
   'confirmed', true, null, null, 'worker', null, true,
   'https://www.svb.nl/nl/id/a1-certificate-of-coverage-aanvragen',
   'https://www.svb.nl/nl/bbz-bdz/u-bent-zelfstandige/u-werkt-tijdelijk-in-een-ander-land',
   'SVB, tijdelijk werken als zelfstandige; Ondernemersplein, sociale zekerheid bij werken in een ander EU-land'),
  ('CH', 'a1', 'A1-verklaring',
   'Het bewijs dat je in Nederland sociaal verzekerd blijft. Je vraagt hem gratis aan bij de SVB, voordat je vertrekt. Voorwaarden zijn onder meer dat je minstens twee maanden als zelfstandige in Nederland werkt en in het buitenland hetzelfde werk doet. Hij geldt tot 24 maanden. Werk je regelmatig in meer landen, dan geldt een andere A1: meld dat bij de SVB.',
   'confirmed', true, null, null, 'worker', null, true,
   'https://www.svb.nl/nl/id/a1-certificate-of-coverage-aanvragen',
   'https://www.svb.nl/nl/bbz-bdz/u-bent-zelfstandige/u-werkt-tijdelijk-in-een-ander-land',
   'SVB, tijdelijk werken als zelfstandige; Ondernemersplein, sociale zekerheid bij werken in een ander EU-land'),

  -- België (DOSSIER 9.3).
  ('BE', 'limosa', 'Limosa-melding',
   'Een melding bij Limosa voordat het werk begint. Je krijgt dan het bewijs L1, en je Belgische opdrachtgever vraagt erom. Nodig bij werk in een risicosector, zoals de bouw. Of het opbouwen van een tent, podium of tribune daaronder valt, hebben we nog niet bij de Belgische bron bevestigd.',
   'self_check', true, 'be_builds_structure', true, 'worker', null, true,
   'https://www.socialsecurity.be/foreign/working_in_belgium/nl/limosa.html',
   'https://www.socialsecurity.be/site_nl/agents/Applics/meldingsplicht/wie_melden.htm',
   'Sociale zekerheid België, Limosa: wie melden'),

  -- Duitsland (DOSSIER 9.4).
  ('DE', 'zoll', 'Melding in het Meldeportal Mindestlohn',
   'De melding is geschreven voor werkgevers die werknemers naar Duitsland sturen. Of je als zzp''er zonder personeel iets moet melden, hebben we nog niet bij de Duitse bron bevestigd.',
   'self_check', true, null, null, 'worker', null, true,
   'https://www.zoll.de/DE/Fachthemen/Arbeit/Anmeldungen-bei-Entsendung/Anmeldung/anmeldung_node.html',
   'https://www.zoll.de/DE/Fachthemen/Arbeit/Anmeldungen-bei-Entsendung/anmeldungen-bei-entsendung_node.html',
   'Zoll, Anmeldungen bei Entsendung'),
  ('DE', 'handwerk', 'Dienstleistungsanzeige bij de Handwerkskammer',
   'Een melding voor je eerste klus, bij de Handwerkskammer van de plaats waar je werkt. Nodig bij een vak dat in Duitsland een zulassungspflichtiges Handwerk is, zoals elektrotechniek, steigerbouw of metaalbouw. Welke vakken dat zijn, staat in Anlage A van de Handwerksordnung. Die lijst hebben we nog niet naast de rollen gelegd.',
   'self_check', true, null, null, 'worker', null, true,
   'https://www.gesetze-im-internet.de/hwo/anlage_a.html',
   'https://www.gesetze-im-internet.de/eu_ewrhwv_2016/BJNR050900016.html',
   'EU/EWR-Handwerk-Verordnung en Anlage A van de Handwerksordnung'),

  -- Frankrijk (DOSSIER 9.5).
  ('FR', 'sipsi', 'SIPSI-melding van detachering',
   'De melding geldt voor werkgevers met werknemers. Of je als zelfstandige iets moet melden, hebben we nog niet bij de Franse bron bevestigd.',
   'self_check', true, null, null, 'worker', null, true,
   'https://travail-emploi.gouv.fr/sipsi-detachement-de-travailleurs-declaration-prealable-de-detachement',
   'https://travail-emploi.gouv.fr/sipsi-detachement-de-travailleurs-declaration-prealable-de-detachement',
   'Ministère du Travail, SIPSI'),
  ('FR', 'proof_fr', 'Bewijs van zelfstandigheid op de locatie',
   'Neem je A1-verklaring, een uittreksel van de KvK en de opdrachtbevestiging mee. Wat een Franse opdrachtgever van een zelfstandige mag vragen, hebben we nog niet bevestigd.',
   'self_check', true, null, null, 'worker', null, true,
   null,
   'https://travail-emploi.gouv.fr/sipsi-detachement-de-travailleurs-declaration-prealable-de-detachement',
   'Ministère du Travail, SIPSI'),

  -- Oostenrijk (DOSSIER 9.6).
  ('AT', 'dienstleistungsanzeige', 'Dienstleistungsanzeige',
   'Een melding van grensoverschrijdende dienstverlening bij het ministerie, voor je eerste klus, en elk jaar opnieuw. Nodig bij een vak dat in Oostenrijk een gereglementeerd bedrijf is. Welke vakken dat zijn, staat in paragraaf 94 van de Gewerbeordnung. Die lijst hebben we nog niet naast de rollen gelegd.',
   'self_check', true, null, null, 'worker', null, true,
   'https://startup.usp.gv.at/gruendung/gruendungsfahrplan/weitere-informationen/gewerbe/dienstleistungsanzeige',
   'https://www.bmwet.gv.at/Themen/Unternehmen/Grenzueberschreitende-Dienstleistung.html',
   'Bundesministerium, Grenzüberschreitende Dienstleistung'),
  ('AT', 'zko', 'ZKO-melding',
   'De melding gaat over werknemers die naar Oostenrijk worden gestuurd. Of je als zzp''er zonder personeel iets moet melden, hebben we nog niet bevestigd.',
   'self_check', true, null, null, 'worker', null, true,
   'https://www.bmf.gv.at/themen/betrugsbekaempfung/zentrale-koordinationsstelle.html',
   'https://www.bmf.gv.at/themen/betrugsbekaempfung/zentrale-koordinationsstelle.html',
   'Bundesministerium für Finanzen, Zentrale Koordinationsstelle'),

  -- Zwitserland (DOSSIER 9.7).
  ('CH', 'meldeverfahren', 'Online melding van de klus',
   'Een melding van elke klus in Zwitserland, uiterlijk 8 dagen voor de start. Je doet hem zelf, met een eigen account. We vragen hem voor elke klus, ook een korte: in een aantal branches, waaronder bouw en beveiliging, gelden de 8 vrije dagen per jaar niet, en welke rollen daaronder vallen hebben we nog niet bevestigd.',
   'confirmed', true, null, null, 'worker', 8, true,
   'https://www.sem.admin.ch/sem/de/home/themen/fza_schweiz-eu-efta/meldeverfahren.html',
   'https://www.sem.admin.ch/sem/de/home/themen/fza_schweiz-eu-efta/meldeverfahren.html',
   'Staatssekretariat für Migration, Meldeverfahren'),
  ('CH', 'ch_90_days', 'Grens van 90 werkdagen',
   'Met een melding werk je in Zwitserland hooguit 90 werkdagen per kalenderjaar. Daarboven is een vergunning nodig. Kordis telt die dagen niet.',
   'confirmed', true, null, null, 'worker', null, false,
   null,
   'https://www.sem.admin.ch/sem/de/home/themen/fza_schweiz-eu-efta/meldeverfahren.html',
   'Staatssekretariat für Migration, Meldeverfahren'),

  -- Verenigd Koninkrijk (DOSSIER 9.8). Geen A1: het is geen land van de EU.
  ('GB', 'uk_route', 'De route om in het Verenigd Koninkrijk te werken',
   'Welke route geldt, hangt af van wie betaalt en wat iemand komt doen. Gov.uk noemt er drie voor de creatieve sector, zonder visum vooraf: bezoeker als ondersteunend personeel van een artiest, betaald van buiten het VK; bezoeker met een betaalde opdracht van een Britse partij, tot 30 dagen; en Creative Worker met een sponsorbewijs, tot 3 maanden. Voor werk buiten deze routes is vooraf toestemming nodig. Ga dit na voordat je de klus bevestigt.',
   'confirmed', true, null, null, 'hiring_org', null, true,
   null,
   'https://www.gov.uk/guidance/visiting-the-uk-as-a-creative-professional-from-a-non-visa-national-country',
   'Gov.uk, Visiting the UK as a creative professional'),
  ('GB', 'uk_eta', 'Elektronische reistoestemming (ETA)',
   'Een reistoestemming voor wie zonder visum naar het Verenigd Koninkrijk reist. Of je hem voor deze klus nodig hebt, hebben we nog niet bij gov.uk bevestigd.',
   'self_check', true, null, null, 'worker', null, true,
   'https://www.gov.uk/eta/apply',
   'https://www.gov.uk/eta',
   'Gov.uk, electronic travel authorisation'),
  ('GB', 'uk_coc', 'Bewijs van sociale verzekering voor het VK',
   'Een bewijs dat je in Nederland sociaal verzekerd blijft als je in het Verenigd Koninkrijk werkt. Hoe dat voor een zelfstandige gaat, hebben we nog niet bij de SVB bevestigd.',
   'self_check', true, null, null, 'worker', null, true,
   null,
   'https://www.svb.nl/nl/id/u-werkt-buiten-nederland/bekijk-of-u-verzekerd-blijft-in-nederland',
   'SVB, bekijk of u verzekerd blijft in Nederland'),
  ('GB', 'uk_carnet', 'ATA-carnet voor gereedschap en apparatuur',
   'Een document voor materiaal dat je tijdelijk meeneemt en weer terugbrengt. Je vraagt het aan bij de KVK. Of je het voor deze klus nodig hebt, hangt af van wat je meeneemt. Dat hebben we nog niet bevestigd.',
   'self_check', true, null, null, 'worker', null, true,
   'https://www.kvk.nl/internationaal/zo-gebruik-je-een-ata-carnet-bij-tijdelijke-in-en-uitvoer/',
   'https://www.kvk.nl/internationaal/zo-gebruik-je-een-ata-carnet-bij-tijdelijke-in-en-uitvoer/',
   'KVK, ATA-carnet bij tijdelijke in- en uitvoer')
)
insert into country_rules (country_code, worker_kind, version, requirement_key, name, description, certainty, is_required,
                           question_key, applies_when, responsible_party, days_before_start, creates_item,
                           portal_url, source_url, source_note, last_checked_at, valid_from)
select v.country_code, 'self_employed', '1', v.requirement_key, jsonb_build_object('nl', v.name),
       jsonb_build_object('nl', v.description), v.certainty, v.is_required, v.question_key, v.applies_when,
       v.responsible_party, v.days_before_start::smallint, v.creates_item, v.portal_url, v.source_url, v.source_note,
       date '2026-12-10', date '2026-12-10'
  from v;
