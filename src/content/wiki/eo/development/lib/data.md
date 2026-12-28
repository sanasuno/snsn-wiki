---
title: Datum-JSON-ŝargado
description: Disvolvigaj notoj pri la biblioteko, kiu ŝargas JSON-dosierojn sub src/data.
order: 16
aliases: [data.ts]
tags: [datumoj]
date: 2026-12-28
updated: 2026-12-28
stableId: e83f95df-039f-483e-b1e7-a85d065c9605
---
`@lib/data.ts` estas biblioteko, kiu ŝargas `src/data/<name>.json` dum la konstruo. Por fiksa dosiernomo, rekta importo de `@data/x.json` estas pli simpla; ĉi tiu biblioteko estas por kiam la dosiernomo estas dinamika aŭ la dosiero eble ne ekzistas. Ne importu ĝin el klientflankaj skriptoj.

## loadDataJson
```ts
export function loadDataJson<T = unknown>(name: string): T | null
```
- Redonas `null`, kiam la dosiero ne ekzistas. Mankon oni ne kaŝmemorigas, do krei la dosieron dum disvolvado igas ĝin tuj legebla.
- Rezultojn oni kaŝmemorigas kune kun la modiftempo de la dosiero kaj reŝargas, kiam la dosiero ŝanĝiĝas.
- La redonvaloro estas profunde frostigita kaj ne modifebla, ĉar la kaŝmemorigita referenco estas redonata senŝanĝe.
- `name`, kiu montras ekster `src/data` (kiel `../`), estas eraro. Subdosierujoj estas permesataj.
- Legerarojn kaj analiz-erarojn oni distingas, kaj ambaŭ estas ĵetataj kun `cause`.
- La validecon de la tipo `T` oni ne kontrolas. Kontrolu ĉe la vokanto, se necese.

## resetDataCache
Forĵetas la kaŝmemoron. La kontrolo de modiftempo kutime sufiĉas, do ĉi tio estas por testoj kaj eksplicitaj reŝargoj.
