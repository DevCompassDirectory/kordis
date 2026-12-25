<!--
Concept, versie 2027.1.1 (DOSSIER 10.4). Versie 2027.1 staat in docs/sjablonen/2027.1: bij 4 nu ook wat er in de vaste afspraak is afgesproken. Eerst leest Pascal dit, daarna de jurist. Wat tussen {{ }} staat, vult
generate-agreement in uit de klus, de afspraak en het vastgelegde dossier (stap 2.12). Een blok tussen
{{#als ...}} en {{/als}} staat er alleen als het geldt. Kopjes met een nummer volgen de tabel in DOSSIER 10.4.
De clausules bij Aandachtspunten (DOSSIER 10.7) komen bij {{clausules}}, alleen de opgenomen.
-->

# Opdrachtbevestiging {{project.naam}}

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
