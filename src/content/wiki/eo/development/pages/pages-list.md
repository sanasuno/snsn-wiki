---
title: Paĝlisto
description: Disvolvigaj notoj pri la paĝlista paĝo.
order: 9
tags: [Itineroj, Listoj]
date: 2026-12-17
updated: 2026-12-17
stableId: c5ef139f-7e2a-4252-a8e8-09d450112a7b
---
`./src/pages/[locale]/pages.astro` estas la dosiero, kiu montras la listpaĝon de ĉiuj vikipaĝoj (`/<locale>/pages/`). Ĝi subtenas filtradon laŭ etikedo kaj ordigadon. Vidu la [[Itinera listo]] pri la itinero.

## Datumoj
- Publikigitaj paĝoj estas unikigitaj kun prefero por tiu lokaĵo (`getUniquePagesByLocale()` el [[pages.ts]]), kaj la komenca montro estas en titola ordo.
- La etikeda listo estas konstruita el `getTagMap()` en [[tags.ts]] kaj ordigita laŭ etikeda nomo. Nombro estas montrata por ĉiu etikedo.
- Listeroj estas [[Listero]]. La klientaj skriptoj legas `data-tags` / `data-title` / `data-date` / `data-updated` de ĉiu ero.
- La alternativaj ligiloj estas la paĝlistoj de ĉiuj lokaĵoj. La subpanelo ne estas montrata (`showSubpanel={false}`, `type="list"`).

## Filtrado kaj ordigado
La filtra UI (`#tag-filter`) kaj ordiga UI (`#page-sort`) ne estas montrataj en medioj, kie JavaScript estas malŝaltita (ili komenciĝas `hidden`, kaj la skriptoj montras ilin). Eĉ tiam la listo mem montras ĉiujn erojn.

- Filtradon prizorgas la [[Paĝfiltra skripto]]. Elektado de etikedaj ĉipoj plenumas AND- / OR-filtradon kaj ĝisdatigas la nombron-montron (`#page-counter`, `role="status"`).
- Ordigadon prizorgas la [[Paĝordiga skripto]]. Titolo, krea dato kaj ĝisdatiga dato, kaj kreskanta/malkreskanta ordo, povas esti ŝanĝataj.
- La aspekton prizorgas [[Paĝlista CSS]].

## Tradukŝlosiloj
Ĝi uzas `pages.title` / `pages.description` / `pages.filterByTag` / `pages.clearFilters` / `pages.sort` kaj aliajn ordigad-rilatajn ŝlosilojn ([[Tradukŝlosiloj]]).
