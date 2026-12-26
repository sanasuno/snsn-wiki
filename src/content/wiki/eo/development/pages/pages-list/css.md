---
title: Paĝlista CSS
description: Disvolvigaj notoj pri la CSS por la paĝlista paĝo.
order: 11
tags: [CSS, Listoj]
date: 2026-12-17
updated: 2026-12-17
isSubpage: true
stableId: 0d504dec-bc95-47cd-9e52-51f9017f96c5
---
`@styles/pages.css` estas la dosiero, kiu priskribas la stilojn por la filtra kaj ordiga UI de la [[Paĝlisto]]. Ĝi estas ŝargata nur en la paĝlisto. La stilojn por la listeroj mem prizorgas [[CSS de ĉefa enhavo]].

## Filtrado
- `.tag-filter-section` estas panelo kun kadro; `.tag-filter-controls` enhavas la AND- / OR-ŝaltilon kaj la purigan butonon, kaj `.tag-filter-chips` enhavas la etikedajn ĉipojn.
- Butonoj prenas la akcentan koloron kiam `aria-pressed="true"`, kaj fariĝas duontravideblaj kiam malŝaltitaj (la puriga butono). Ĉipoj estas rondigitaj (pilolformaj).
- Ĉe klavara fokuso, konturo estas montrata per `:focus-visible`.

## Ordigado
- `.page-toolbar` estas vico, kiu metas la nombron-montron kaj la ordigan UI ĉe kontraŭaj finoj.
- `.page-sort` estas vico el etikedo, elektilo kaj kreskanta/malkreskanta butono, kaj ne estas montrata dum `hidden` (la skripto montras ĝin nur kiam JavaScript estas ŝaltita).
