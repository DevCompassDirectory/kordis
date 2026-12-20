# content

De teksten van Backstage (de uitleg en de berichten) en de juridische pagina's, als Markdown (ARCHITECTUUR 3.26 en 3.28). Elk bestand wordt bij het bouwen omgezet naar vaste HTML. Klopt de kop niet, dan bouwt de site niet, met de naam van het bestand en het veld dat ontbreekt.

De map zegt de soort. De naam van het bestand is het adres: `content/uitleg/gezichtspunten.md` en `content/blog/gezichtspunten.md` worden allebei `/blog/gezichtspunten`. Een adres mag daarom maar in een van de twee mappen staan, anders bouwt de site niet.

## content/uitleg

Uitleg die we bijhouden, in Backstage de categorie Uitleg.

```yaml
---
title: De gezichtspunten
description: Een zin voor het overzicht en voor zoekmachines.
version: "2027.1"
lastCheckedAt: 2026-12-10
sources:                # minstens een
  - name: Hoge Raad 24 maart 2023
    url: https://...
    consultedAt: 2026-12-10
related: [rechtsvermoeden]   # hooguit drie
---
```

## content/blog

Berichten met een datum en een schrijver. `category` is tips, government, legislation, practice of new.

```yaml
---
title: ...
description: ...
date: 2026-12-01
author: Kordis          # mag weg: zonder staat er Kordis
category: tips
aboutRules: true        # na een half jaar een regel bovenaan
sources: [...]          # verplicht als aboutRules true is
learn: gezichtspunten   # de uitleg waar het naar verwijst, verplicht als aboutRules true is
---
```

## content/juridisch

```yaml
---
title: Voorwaarden
version: pilot 0.1
effectiveFrom: 2026-12-20
---
```

- De gegevens van het bedrijf staan op een plek, in `content/juridisch/gegevens.yaml`. In de tekst schrijf je `{{naam}}`, `{{adres}}`, `{{kvk}}` enzovoort; die worden bij het bouwen ingevuld. Een naam die niet in het bestand staat, laat het bouwen stoppen.
- Alles voor de eerste `##` is In het kort.
- **Een andere tekst is een nieuwe versie.** `supabase/functions/_shared/legal.ts` noemt per tekst de versie en een vingerafdruk van de tekst. Verander je een woord, of een gegeven in `gegevens.yaml`, dan stopt `npm run check` en zegt welke vingerafdruk erbij hoort. Geef het bestand dan een nieuwe `version` en `effectiveFrom`, en zet dezelfde versie en de nieuwe vingerafdruk in `legal.ts`.
- Geen tekst tussen vierkante haken. Wat nog niet vaststaat, staat er niet.

## In de tekst

- Begin bij `##`. De titel staat in de kop.
- `::: open` ... `:::` is het blok Wat niet vaststaat, `::: kordis` ... `:::` het blok Zo werkt dit in Kordis.
- HTML in de tekst wordt als tekst getoond, nooit uitgevoerd.
- Een tabel schuift op een telefoon opzij.


Het nieuwste artikel staat groot bovenaan Backstage. Een kop `##` in de tekst komt in Op deze pagina; geef elke kop een eigen naam.
