---
title: Verkado de artikoloj
description: Frontmatter, vikiligoj, kategorioj kaj etikedoj.
order: 2
tags: [gvido, artikoloj]
date: 2026-12-28
updated: 2026-12-28
stableId: 136ba317-273b-4b2b-a1e1-171f9d19a303
---
Artikoloj estas Markdown-dosieroj (`.md`) sub `src/content/wiki/<lokaĵaro>/`. MDX ne disponeblas (por eviti kodplenumon ĉe konstruo). Kruda HTML en la teksto filtriĝas tra permeslisto.

## Frontmatter
Artikolaj atributoj iras en la YAML-frontmatter. Nur `title` estas deviga.

```yaml
---
title: Artikola titolo
description: Priskribo (uzata en meta description kaj listoj)
order: 1
aliases: [aliaso1, aliaso2]
tags: [etikedo1, etikedo2]
date: 2026-12-28
updated: 2026-12-28
draft: false
stableId: 00000000-0000-4000-8000-000000000000
---
```

| Kampo | Priskribo |
| :--- | :--- |
| `title` | Artikola titolo (deviga) |
| `description` | Priskriba teksto |
| `order` | Ordiga ordo en flankbreto ktp. (pli malgranda unue) |
| `aliases` | Alternativaj nomoj rezolveblaj per vikiligoj |
| `tags` | Etikedoj (montrataj sur etikedlistaj paĝoj) |
| `date` / `updated` | Kreo- / ĝisdatigodatoj (lastaj ĝisdatigoj, ordigo) |
| `draft` | `true` faras ĝin malneto (ne publikigita) |
| `showSubpanel` | Ĉu montri la subpanelon (enhavtabelo, minigrafo) |
| `isSubpage` | Trakti kiel subpaĝon (kategoria derivado iras unu nivelon pli profunde) |
| `stableId` | Neŝanĝebla paĝa ID (UUID). Ne skribu ĝin mane; asignu per `npm run assign-stable-ids` kaj neniam ŝanĝu aŭ forigu ĝin |

Nekonataj kampoj faligas la konstruon (tajperara detekto).

## Vikiligoj
Ligu artikolojn per `[[Paĝonomo]]`. Dosiernomoj, titoloj kaj aliasoj ĉiuj rezolviĝas. Ligoj al neekzistantaj paĝoj havas alian koloron, do vi povas ligi al artikoloj verkitaj poste.

```md
[[Verkado de artikoloj]]
[[Verkado de artikoloj|Ŝanĝi la montratan tekston]]
[[Verkado de artikoloj#Frontmatter]]
```

## Kategorioj kaj etikedoj
Kategorioj deriviĝas de la dosiervojo. Ekzemple, `eo/guide/writing.md` estas en kategorio "guide". Kategorilistaj paĝoj kaj flankbretaj sekcioj generiĝas aŭtomate. Tradukoj de kategorinomoj iras en la ŝlosilojn `category.<nomo>` de `src/i18n/*.custom.ts`.

Etikedoj venas de la frontmatter-kampo `tags` kaj uzatas sur etikedlistaj paĝoj kaj por filtrado de la paĝlisto.

## Pluraj lingvoj
Apartigu lokaĵarojn en `src/content/wiki/ja/`, `en/`, `eo/` ktp. La sama artikolo iras al la sama relativa vojo kaj kunhavas sian `stableId`. Lokaĵaroj sen la artikolo montras defaŭlton de la defaŭlta lokaĵaro (canonical kaj hreflang restas ĝustaj).

## Bildoj
Metu bildojn en `public/` kaj referencu ilin per radik-relativaj vojoj kiel `/images/xxx.png`, aŭ metu ilin apud la artikolo kaj uzu relativajn vojojn. Bildoj en artikoloj pligrandiĝas per klako (bildoj envolvitaj en ligoj estas ekskluditaj).
