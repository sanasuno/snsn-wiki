---
title: Etikeda biblioteko
description: Disvolvigaj notoj pri la etiked-rilata biblioteko.
order: 9
aliases: [tags.ts]
tags: [Etikedoj]
date: 2026-12-07
updated: 2026-12-07
stableId: a7c5afe7-7065-42ab-9792-f481e7e1925e
---
`@lib/tags.ts` estas biblioteko, kiu provizas etiked-rilatajn utilajn funkciojn. La normaligo kaj validigo de la etikedoj mem estas farataj ĉe la skemo en [[content.config.ts]].

## Importoj
```ts
import type { CollectionEntry } from 'astro:content';
import type { Locale } from '@lib/i18n';
import { getUniquePagesByLocale } from '@lib/pages';
```
- La tipo `WikiPage` estas kromnomo por `CollectionEntry<'wiki'>`.

## getTagMap()
Funkcio, kiu kreas Map-on de etikedoj al tabeloj de paĝoj, el la paĝoj unikigitaj por lokaĵo.

```ts
export function getTagMap(pages: WikiPage[], locale: Locale): Map<string, WikiPage[]> {
    const map = new Map<string, WikiPage[]>();
    for (const page of getUniquePagesByLocale(pages, locale)) {
        for (const tag of page.data.tags) {
            const list = map.get(tag) ?? [];
            list.push(page);
            map.set(tag, list);
        }
    }
    return map;
}
```
1. Per <code>[[pages.ts#getUniquePagesByLocale|getUniquePagesByLocale()]]</code>, paĝoj kun la sama slug estas mallarĝigitaj al unu, preferante la specifitan lokaĵon. Tio signifas, ke ankaŭ paĝoj montrataj kiel rezervaj estas inkluditaj en la etikeda listo de la cela lokaĵo.
2. Skanas la `tags` de ĉiu paĝo kaj kunigas la paĝojn laŭ etikedo.

Ĝi estas uzata sur la paĝo de la etikeda listo kaj sur la paĝoj por ĉiu etikedo ([[Etikeda paĝo]]). La ordigon aplikas la vokanto (la listo laŭ etikednomo, la paĝoj por ĉiu etikedo laŭ titolo).
