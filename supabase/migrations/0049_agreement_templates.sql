-- 2.10 The two templates of version 2027.1 (DOSSIER 10, ARCHITECTUUR 3.71). Made by scripts/seed-dossier.mjs
-- from docs/sjablonen and the clauses of KORDIS-DOSSIER 10.7: change those and run
-- `node scripts/seed-dossier.mjs write`, never this file. The texts are a concept: the jurist reads them first.
-- A version is never changed afterwards: a new version is a new row.

insert into agreement_templates (key, version, name, body_md, clauses, is_current, source_note)
values ('standing_agreement', '2027.1', '{"nl":"Vaste afspraak"}', '# Vaste afspraak {{afspraak.naam}}

## 1. Partijen

{{opdrachtgever.kaart}}

hierna: de opdrachtgever,

en

{{opdrachtnemer.kaart}}

hierna: de opdrachtnemer.

## 2. Waar deze afspraak voor is

Deze afspraak legt de prijs en de voorwaarden vast waaronder partijen werken als er een klus komt. Het is geen opdracht. De opdrachtgever hoeft geen werk aan te bieden en de opdrachtnemer hoeft geen werk aan te nemen. Er hoort geen aantal uren of dagen bij.

Elke klus is een eigen opdracht, met een eigen opdrachtbevestiging die beide partijen tekenen.

## 3. Prijs en voorwaarden

{{afspraak.voorwaarden}}

Alle bedragen zijn zonder btw.

## 4. Facturering en betaling

De opdrachtnemer factureert per klus, na afloop of zoals in de opdrachtbevestiging staat. De opdrachtgever betaalt binnen {{afspraak.betaaltermijn}} dagen na de factuurdatum.

## 5. Aansprakelijkheid en verzekering

Ieder is aansprakelijk voor schade die hij zelf veroorzaakt. De opdrachtnemer heeft een eigen verzekering voor aansprakelijkheid: {{opdrachtnemer.polis}}.

## 6. Annulering

{{afspraak.annulering}}

## 7. Afwijken per klus

Partijen kunnen voor een klus iets anders afspreken. Dat staat dan in de opdrachtbevestiging van die klus en geldt alleen voor die klus.

## 8. Ingangsdatum, wijzigen en stoppen

Deze afspraak geldt vanaf {{afspraak.ingangsdatum}}.

Een afspraak verandert niet. Willen partijen iets anders, dan maken ze een nieuwe afspraak met een eigen ingangsdatum. Klussen die al onder deze afspraak vielen, houden deze afspraak.

Ieder kan deze afspraak op elk moment laten vervallen voor nieuwe klussen. Klussen die al zijn bevestigd, lopen gewoon af.

## 9. Ondertekening

{{bewijsblad}}
',
        '[]', true, 'Concept, KORDIS-DOSSIER 10');

insert into agreement_templates (key, version, name, body_md, clauses, is_current, source_note)
values ('assignment_confirmation', '2027.1', '{"nl":"Opdrachtbevestiging"}', '# Opdrachtbevestiging {{project.naam}}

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
{{#als geen_vaste_afspraak}}
{{klus.voorwaarden}}

Alle bedragen zijn zonder btw.
{{/als}}
{{#als afwijkingen}}
Voor deze klus is anders afgesproken:

{{klus.afwijkingen}}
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
