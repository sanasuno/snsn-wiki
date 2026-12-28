---
title: Serĉpaĝo
description: Disvolvigaj notoj pri la serĉpaĝo.
order: 10
tags: [Itineroj, Serĉo]
date: 2026-12-17
updated: 2026-12-21
stableId: 36340749-f60d-4c4a-9a33-770dedb12323
---
`./src/pages/[locale]/search.astro` estas la dosiero, kiu montras la serĉpaĝon (`/<locale>/search/`). Vidu la [[Serĉa biblioteko]] pri la serĉa specifo kaj indekso-formato, kaj la [[Itinera listo]] pri la itinero.

## Konsisto
- La serĉformularo (`role="search"`) sendas per GET al la sama serĉpaĝo, kaj `name="q"` de la eniga kampo fariĝas la komenca demando. Eĉ kun malŝaltita JavaScript, sendado de la formularo navigas al URL kun `?q=`, sed por bildigi la rezultojn necesas JavaScript.
- La eniga kampo havas vide kaŝitan `<label>`, kaj la puriga butono havas `aria-label`.
- La nombro, senrezulta, ŝarga kaj erara statoj estas montrataj en `#search-status` (`role="status"`, `aria-live="polite"`), kaj rezultoj estas bildigataj en la listo `#search-results`.
- Se estas 2 aŭ pli da paĝoj da rezultoj, paĝnumera navigado estas montrata en `#search-pagination` (`<nav>`). `#search-status` ricevas `tabindex="-1"`, por ke ĝi povu esti la fokusa celo post paĝa navigado.
- La lokaĵo kaj stataj tekstoj estas transdonataj al la skripto per la atributoj `data-locale` / `data-msg-*` de la ujo.
- La alternativaj ligiloj estas la serĉpaĝoj de ĉiuj lokaĵoj. La subpanelo ne estas montrata (`showSubpanel={false}`, `type="list"`). Ĉar la serĉrezulta paĝo mem ne devas esti indeksita de serĉiloj, `noindex={true}` estas metita kaj ĝi estas ankaŭ ekskludita el la retejmapo ([[astro.config.ts]]).

## Konduto
Konduton prizorgas `search-page.ts` el la [[Serĉaj skriptoj]]. Ĝi serĉas uzante `?q=` / `?page=` de la URL kiel komencan staton, kaj ĝisdatigas la rezultojn kaj URL (History API) responde al enigo kaj paĝa navigado. La indekso estas prenata el `/<locale>/api/search.json` sub la sama `api/` kiel la [[Grafika API]]. La aspekton prizorgas [[Serĉa CSS]].

## Tradukŝlosiloj
`search.resultsCountPaged` (la montra intervala gvidilo, kiam estas pluraj paĝoj) / `search.pagination` / `search.pagination.prev` / `search.pagination.next` / `search.pagination.page`
