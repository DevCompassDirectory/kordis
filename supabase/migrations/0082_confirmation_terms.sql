-- Version 2027.1.1 of the opdrachtbevestiging (ARCHITECTUUR 3.106). Made by scripts/seed-dossier.mjs from
-- docs/sjablonen/opdrachtbevestiging.md: change that and run `node scripts/seed-dossier.mjs write`, never this file.
-- Version 2027.1 stays as it is: a document made with it keeps its own text.

update agreement_templates set is_current = false where key = 'assignment_confirmation' and is_current;

insert into agreement_templates (key, version, name, body_md, clauses, is_current, source_note)
values ('assignment_confirmation', '2027.1.1', '{"nl":"Opdrachtbevestiging"}', '# Opdrachtbevestiging {{project.naam}}

## 1. Partijen

{{opdrachtgever.kaart}}

hierna: de opdrachtgever,

en

{{opdrachtnemer.kaart}}

hierna: de opdrachtnemer.

## 2. De opdracht

Project: {{project.naam}}

Rollen: {{klus.rollen}}

Resultaat: {{klus.resultaat}}

## 3. Periode en plaats

Van {{klus.van}} tot en met {{klus.tot}}, in {{klus.plaats}}.

## 4. De afspraken

{{#als vaste_afspraak}}
Voor deze klus geldt de vaste afspraak {{afspraak.naam}}, met ingang van {{afspraak.ingangsdatum}}, getekend op {{afspraak.getekend}}.
{{/als}}
{{#als volgens_afspraak}}
Daarin is afgesproken:

{{klus.voorwaarden}}

Alle bedragen zijn zonder btw.
{{/als}}
{{#als geen_vaste_afspraak}}
{{klus.voorwaarden}}

Alle bedragen zijn zonder btw.
{{/als}}
{{#als afwijkingen}}
Voor deze klus is anders afgesproken:

{{klus.afwijkingen}}

Alle bedragen zijn zonder btw.
{{/als}}

## 5. Hoe deze klus tot stand kwam

{{#als uitvraag}}
Uit een uitvraag van {{uitvraag.datum}}, waarin de opdrachtnemer dit project koos.
{{/als}}
{{#als uitnodiging}}
Uit een rechtstreekse uitnodiging van de opdrachtgever.
{{/als}}

## 6. Uitvoering

De opdrachtnemer bepaalt zelf hoe hij het werk uitvoert, binnen de afspraken over veiligheid, planning en het resultaat.

## 7. Vervanging

{{dossier.vervanging}}

## 8. Materiaal en gereedschap

{{dossier.materiaal}}

{{#als buitenland}}
## 9. Werken in {{klus.werkland}}

{{buitenland.items}}
{{/als}}

{{#als bemiddeling}}
## 10. Bemiddeling

{{bemiddeling.partij}} ontvangt een vergoeding van {{bemiddeling.vergoeding}}, betaald door {{bemiddeling.betaler}}.
{{/als}}

{{#als keten}}
## 11. Keten

{{keten.wie}}
{{/als}}

{{clausules}}

## 12. Wat er is vastgelegd

Bij deze klus is een dossier vastgelegd met de checklist {{dossier.checklistversie}}.

{{dossier.uitkomst}}

Vastgelegd door {{dossier.vastgelegd_door}} op {{dossier.vastgelegd_op}}.

{{#als ander_land_van_vestiging}}
Het kader van dit dossier is Nederlands. Partijen gaan zelf na wat er voor hun situatie geldt.
{{/als}}

## 13. Ondertekening

{{bewijsblad}}
',
        '[{"key":"result","viewpoint_key":"nature_duration","text":{"nl":"De opdracht eindigt met de oplevering van [resultaat], uiterlijk op [einddatum]. Verlenging is een nieuwe opdracht."}},{"key":"instructions","viewpoint_key":"work_and_hours","text":{"nl":"Aanwijzingen van de opdrachtgever gaan over veiligheid, planning en het resultaat. De opdrachtnemer bepaalt zelf hoe hij het werk uitvoert."}},{"key":"distinct_work","viewpoint_key":"embedding","text":{"nl":"De opdrachtnemer werkt onder eigen naam. Zijn werk op deze klus is [omschrijving] en is afgebakend van het werk van medewerkers van de opdrachtgever."}},{"key":"replacement","viewpoint_key":"personal_performance","text":{"nl":"De opdrachtnemer mag zich laten vervangen door iemand die voldoet aan: [de vereiste certificaten van de rollen]. Hij meldt de vervanging vooraf."}},{"key":"negotiated","viewpoint_key":"agreement_formation","text":{"nl":"Deze afspraken zijn in overleg gemaakt. De opdrachtnemer heeft ingebracht: [inbreng]."}},{"key":"own_invoice","viewpoint_key":"pay_method","text":{"nl":"De opdrachtnemer heeft het tarief bevestigd en bevestigt elke factuur voordat die wordt verstuurd."}},{"key":"rate_build_up","viewpoint_key":"pay_level","text":{"nl":"Het tarief is opgebouwd uit: [opbouw]. Het dekt ook verzekeringen, niet-gewerkte dagen en eigen kosten van de opdrachtnemer."}},{"key":"risk","viewpoint_key":"commercial_risk","text":{"nl":"Gebreken herstelt de opdrachtnemer voor eigen rekening. Niet gewerkte tijd wordt niet betaald, behalve volgens de annuleringsregeling in de afspraak."}},{"key":"entrepreneur","viewpoint_key":"entrepreneurship","text":{"nl":"De opdrachtnemer werkt ook voor andere opdrachtgevers en is vrij om opdrachten van de opdrachtgever te weigeren."}}]', true, 'Concept, KORDIS-DOSSIER 10');
