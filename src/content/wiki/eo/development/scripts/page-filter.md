---
title: Paĝfiltra skripto
description: Disvolvigaj notoj pri la etikeda filtra skripto por la paĝlisto.
order: 11
aliases: [page-filter.ts]
tags: [Listoj]
date: 2026-12-17
updated: 2026-12-17
stableId: aa75425e-8129-4cb9-89f4-ab3b8ae81d22
---
`@scripts/page-filter.ts` estas la skripto respondeca pri etikeda filtrado en la [[Paĝlisto]]. Ĝi estas ŝargata el [[Paĝlisto]].

## setupPageFilter()
- Faras nenion sur paĝoj sen la filtra interfaco (`#tag-filter`) kaj la nombromontro (`#page-counter`).
- Legas `data-tags` (JSON) de ĉiu listero (`.list-page-item[data-tags]`) kaj konstruas etikedaron por ĉiu ero ([[Listero]]).
- Klako sur etikeda ĉipo ŝaltas ĝian elekton; la butonoj AND / OR ŝanĝas la filtran reĝimon, kaj la malpleniga butono nuligas la elekton. La elekta stato estas spegulata en `aria-pressed`.
- Eroj, kiuj ne kongruas kun la kondiĉoj, estas kaŝataj per `hidden`, kaj la nombromontro estas ĝisdatigata al "montritaj / totalo". Sen elekto, ĉiuj eroj estas montrataj kaj nur la nombro estas montrata.
- Ĉar la filtra interfaco mem ne estas montrata, kiam JavaScript estas malŝaltita, la `hidden` de la interfaco estas forigata je la fino de la preparado.
