---
title: Biblioteko de lastaj ĝisdatigoj
description: Disvolvigaj notoj pri la biblioteko por eltiri lastatempe ĝisdatigitajn paĝojn.
order: 11
aliases: [recent.ts]
tags: [Disvolvigo]
date: 2026-12-21
updated: 2026-12-21
stableId: 1a4c2f52-290f-471a-a601-622a8da52d30
---
`@lib/recent.ts` estas biblioteko, kiu provizas utilan funkcion por eltiri lastatempe ĝisdatigitajn paĝojn. Ĝi estas kundividita de la sekcio de lastaj ĝisdatigoj de la [[Flankbreto]] kaj la listo de lastaj ĝisdatigoj sur la hejmpaĝo.

## getRecentPages()
Ordigas paĝojn, kiuj havas daton, de la plej nova al la plej malnova, kaj redonas nur la specifitan nombron da ili.

- La uzata dato estas la frontmatter-a `updated ?? date`. Paĝoj kun neniu el la du estas ekskluditaj.
- Paĝoj kun la sama dato estas tenataj en stabila ordo laŭ titolo (uzante la ordigordon de la lokaĵo, se tia estas specifita).
- La redona valoro estas tabelo de `{ page, date }`, kie `date` estas la dato uzita por montro kaj ordigo.
- La enigo estas supozata esti tabelo de paĝoj jam unikigitaj laŭ lokaĵo (la unikigon faras `getUniquePagesByLocale()` en [[pages.ts]]).

```ts
export function getRecentPages<T extends DatedPage>(
    pages: readonly T[],
    limit: number,
    locale?: string,
): RecentPage<T>[]
```
