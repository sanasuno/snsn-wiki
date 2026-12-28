---
title: Ŝlosilvorta kolorigado
description: Disvolvigaj notoj pri ŝlosilvorta kolorigado (la Color-komponanto kaj :color-sintakso).
order: 22
aliases: [keyword-color.ts, Color.astro]
tags: [komponanto, sintakso]
date: 2026-12-28
updated: 2026-12-28
stableId: 072b8c9a-8dc2-419d-aecf-f8869169dfd7
---
`@components/Color.astro` kolorigas tekston laŭ ŝlosilvorto. La logiko estas en `@lib/keyword-color.ts`, kaj la artikola sintakso estas pritraktata de `remarkDirectives` en `@lib/directives/index.ts`.

## Tabelo
La mapado de ŝlosilvortoj al kolorklasoj estas en `src/data/keyword-colors.json`.

```json
{
    "colors": { "fire": "kw-fire" },
    "aliases": { "炎": "fire" }
}
```

La kolorklasoj mem estas difinitaj en `@styles/keyword-color.css` (koloroj ne estas skribitaj rekte en la JSON, por ke malhela reĝimo estu alĝustigebla). Aldonu novajn ŝlosilvortojn al ambaŭ lokoj. La kunmetitaj tabelo kaj CSS estas specimenaj difinoj. Aliaso montranta al ŝlosilvorto mankanta en `colors` estas eraro.

## Uzado
```astro
<Color keyword="fire" text="炎属性" />
```
En artikolaj tekstoj skribu ĝin kiel enlinian direktivon (diskutaj afiŝoj iras laŭ la sama vojo).

```md
:color[炎属性]{keyword="fire"}
:color[氷属性]
:color[キー表示]{keyword="fire" link}
```

:color[炎属性]{keyword="fire"}
:color[氷属性]
:color[キー表示]{keyword="fire" link}

## Reguloj
- Sen `keyword`, la teksto estas serĉata aŭtomate. La plej longa kongruo venkas, kaj egalecoj iras al la plej frua pozicio. Neniu kongruo signifas neniun koloron (nur grasa).
- `keyword` en formo `#rgb` / `#rrggbb` / `#rrggbbaa` estas rekta koloro. Nevalidaj formoj estas eraroj.
- Eksplicite specifita nekonata ŝlosilvorto estas eraro (tajperara detekto).
- Kun `link`, la atributa valoro estas la celo (artikolonomo, slugo aŭ https-URL); sen valoro, la teksto mem estas la celo. Artikolaj ligoj iras tra la sama rezolvo kiel vikiligoj, kaj mankantaj artikoloj ricevas `wikilink-missing`. Skemoj krom http/https estas eraroj.
- `no-bold` malŝaltas la grason.
- La komponanto ankaŭ subtenas slotojn, sed tiam `keyword` estas deviga.
- Helaj koloroj konservas kontrastan rilaton de almenaŭ 4.5 kontraŭ la fono `#f0f0f0`, kaj malhelaj koloroj almenaŭ 4.5 kontraŭ `#1a1a1a` (fiksita de `tests/contrast.test.ts`). Elektu kolorojn laŭ ĉi tiu normo ankaŭ kiam vi aldonas ŝlosilvortojn.
