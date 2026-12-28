---
title: Rubia teksto
description: Disvolvigaj notoj pri rubia teksto (la Ruby-komponanto kaj :ruby-sintakso).
order: 26
aliases: [Ruby.astro]
tags: [komponanto, sintakso]
date: 2026-12-29
updated: 2026-12-29
stableId: e3d30027-ac97-4353-bbcf-e2b964b39ca5
---
`@components/Ruby.astro` estas la rubiteksta komponanto. La artikola sintakso estas pritraktata de `buildRuby` en `@lib/directives/inline.ts`, kaj stilado de `@styles/ruby.css`.

## Uzado
```astro
<Ruby rt="かんじ" text="漢字" />
```
En artikolaj tekstoj skribu ĝin kiel enlinian direktivon (diskutaj afiŝoj iras laŭ la sama vojo).

```md
:ruby[漢字]{rt="かんじ"}
```

## Ekzemplo
これは:ruby[漢字]{rt="かんじ"}です。:ruby[振り仮名]{rt="ふりがな"}のように熟語全体にも付けられます。

## Reguloj
- `rt` (la legado) estas deviga. Malplena baza teksto aŭ nekonataj atributoj estas eraroj.
- Krampoj en `rp` estas inkluzivitaj por medioj sen rubia subteno.
- Kruda HTML `<ruby>漢字<rt>かんじ</rt></ruby>` ankaŭ funkcias, ĉar tiuj etikedoj estas en la permeslisto de la sanigilo.
- Kaj la baza teksto kaj la legado estas en la serĉindekso.
