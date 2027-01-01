---
title: Datumtabelo
description: Disvolvigaj notoj pri la datumtabelo (la Datatable-komponanto kaj ::datatable-sintakso).
order: 30
aliases: [datatable.ts, Datatable.astro]
tags: [komponanto, sintakso]
date: 2027-01-01
updated: 2027-01-01
stableId: f8ba6c82-a03e-4f93-9ac7-e0dc5fd19a15
---
`@components/Datatable.astro` konstruas ordigeblan, filtreblan tabelon el JSON-datenoj. Rezolvo, validigo kaj bildigo estas en `@lib/datatable.ts`, la artikola sintakso en `@lib/directives/layout.ts`, stilado en `@styles/datatable.css`, kaj interago (generado de filtrilaj/ordigaj butonoj) en `@scripts/datatable.ts`.

## Datenoj
Vicoj estas en `src/data/<src>.json` (tabelo de objektoj) kaj agordoj en `src/data/<src>-table.json`. Kolumnoj prenas `key` / `label` / `align` (left, center, right) / `sortable`; filtriloj prenas kolumnan `key` / `label` / `split` (disigilo por plurvaloroj); transformoj por kolumno iras en `transform`.

```json
{
    "columns": [
        { "key": "name", "label": "名前" },
        { "key": "rarity", "label": "レアリティ", "align": "center" },
        { "key": "element", "label": "属性", "align": "center" },
        { "key": "tags", "label": "タグ", "sortable": false },
        { "key": "power", "label": "威力", "align": "right" }
    ],
    "filters": [
        { "key": "element", "label": "属性" },
        { "key": "tags", "label": "タグ", "split": "," }
    ],
    "defaultSort": "power",
    "defaultAsc": false,
    "transform": {
        "name": { "type": "link" },
        "rarity": { "type": "stars", "max": 5 },
        "element": { "type": "badge", "colors": { "炎": { "bg": "#fee2e2", "color": "#991b1b" } } },
        "tags": { "type": "tags", "split": "," }
    }
}
```

Transformaj tipoj estas `stars` (steloj, `max` 1-10), `badge` (koloroj nur deksesumaj: `#rgb` / `#rrggbb` / `#rrggbbaa`), `tags`, kaj `link` (artikolonomoj/slugoj rezolviĝas kiel vikiligoj, https-URL-oj estas eksteraj, `hrefField` elektas la celkampon, `basePath` donas radiko-relativan vojon).

## Uzado
```astro
<Datatable src="datatable-sample" />
```
En artikolaj korpoj skribu kiel folia direktivo (diskutaj afiŝoj iras laŭ la sama vojo). `id` estas nedeviga; sen ĝi pluraj tabeloj neniam kolizias.

```md
::datatable{src="datatable-sample"}
```

## Ekzemplo
::datatable{src="datatable-sample"}

## Reguloj
- Mankantaj datumaj/agordaj dosieroj, nekonataj ŝlosiloj, duobligitaj kolumnaj ŝlosiloj, filtriloj/transformoj/`defaultSort` kiuj ne estas kolumnoj, kaj nevalidaj koloroj, skemoj aŭ `basePath` estas konstruaj eraroj. Neniu erarteksto aperas sur publikaj paĝoj.
- Ĉelaj valoroj estas ĉenoj, nombroj, buleaj valoroj, null, aŭ tabeloj de tiuj. Ne ekzistas kruda HTML-opcio; valoroj ĉiam eskapiĝas.
- Ordigado komparas nombre kiam ambaŭ flankoj estas nombraj, alie kiel ĉenojn kun nombraj partoj konsiderataj; malplenaj valoroj restas lastaj en ambaŭ direktoj. Kapaj ordigaj butonoj estas klavar-operacieblaj kaj stato montriĝas per `aria-sort`.
- Sen JS, la defaŭlte ordigita tabelo legeblas tiel, kiel ĝi estas (filtrilaj/ordigaj butonoj generiĝas per JS).
- Ekzemplaj datenoj estas en `src/data/datatable-sample.json` kaj `src/data/datatable-sample-table.json`; anstataŭigu ilin per realaj datenoj.
