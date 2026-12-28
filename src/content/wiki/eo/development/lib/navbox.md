---
title: Naviga skatolo
description: Disvolvigaj notoj pri la naviga skatolo (la Navbox-komponanto kaj ::navbox-sintakso).
order: 27
aliases: [navbox.ts, Navbox.astro]
tags: [komponanto, sintakso]
date: 2026-12-29
updated: 2026-12-29
stableId: e66ffbdb-c5b6-4060-8493-f48ced9af8cc
---
`@components/Navbox.astro` estas naviga skatolo grupiganta ligojn al rilataj artikoloj. Rezolvo kaj validigo estas en `@lib/navbox.ts`, la artikola sintakso en `@lib/directives/layout.ts`, kaj stilado en `@styles/navbox.css`.

## Datenoj
Difinoj estas en `src/data/navboxes.json`. Ligoj estas artikolonomoj aŭ slugoj (la sama rezolvo kiel vikiligoj) aŭ https-URL-oj; uzu `{ "text": "etikedo", "link": "artikolo" }` por ŝanĝi la montran tekston.

```json
{
    "sample": {
        "title": "独自記法",
        "titleLink": "directives",
        "rows": [
            { "label": "インライン", "links": ["キー表示", "ルビ表示"] }
        ]
    }
}
```

## Uzado
```astro
<Navbox id="sample" />
```
En artikolaj tekstoj skribu ĝin kiel folian direktivon (diskutaj afiŝoj iras laŭ la sama vojo).

```md
::navbox{id="sample"}
```

## Ekzemplo
::navbox{id="sample"}

## Reguloj
- Nekonataj id-oj, nekonataj ŝlosiloj, malplenaj titoloj/etikedoj/ligoj kaj nevalidaj skemoj estas eraroj. Ligoj al mankantaj artikoloj ricevas `wikilink-missing`.
- Eksteraj ligoj (https) aŭtomate ricevas `target="_blank" rel="noopener"`.
- `icon` estas Font Awesome-klasnomo. Ikonoj ne en la subaro ne montriĝas.
- Sur mallarĝaj ekranoj, etikedoj kaj ligoj stakiĝas vertikale.
