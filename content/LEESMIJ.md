# content

De teksten van Leren, het blog en de juridische pagina's, als Markdown (ARCHITECTUUR 3.26). Elk bestand wordt bij het bouwen omgezet naar vaste HTML. Klopt de kop niet, dan bouwt de site niet, met de naam van het bestand en het veld dat ontbreekt.

De map zegt de soort. De naam van het bestand is het adres: `content/leren/gezichtspunten.md` wordt `/leren/gezichtspunten`.

## content/leren

```yaml
---
title: De gezichtspunten
description: Een zin voor het overzicht en voor zoekmachines.
group: rules            # rules, dossier, terms, foreign, chains of certificates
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

```yaml
---
title: ...
description: ...
date: 2026-12-01
author: Pascal Meers
category: ...
aboutRules: true        # na een half jaar een regel bovenaan
learn: gezichtspunten   # het artikel in Leren waar het naar verwijst
---
```

## content/juridisch

```yaml
---
title: Algemene voorwaarden
version: "2026-12"
effectiveFrom: 2026-12-31
---
```

## In de tekst

- Begin bij `##`. De titel staat in de kop.
- `::: open` ... `:::` is het blok Wat niet vaststaat, `::: kordis` ... `:::` het blok Zo werkt dit in Kordis.
- HTML in de tekst wordt als tekst getoond, nooit uitgevoerd.
- Een tabel schuift op een telefoon opzij.


Bij Leren mag `featured: true`: dat artikel staat groot bovenaan het overzicht. Geef het aan een artikel tegelijk. Een kop `##` in de tekst komt in Op deze pagina; geef elke kop een eigen naam.
