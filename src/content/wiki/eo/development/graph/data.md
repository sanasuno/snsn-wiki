---
title: Grafikaj datumoj
description: Disvolvigaj notoj pri generado de grafikaj datumoj.
order: 1
aliases: [graph.data.ts, graph.types.ts]
tags: [Grafiko]
date: 2026-12-07
updated: 2026-12-25
stableId: 661b9eb3-eee6-4984-96e0-13cba18a0f17
---
`@graph/graph.data.ts` estas la dosiero, kiu generas grafikajn datumojn (nodojn kaj eĝojn) el vikiligiloj. La tipdifinoj estas en `@graph/graph.types.ts`.

## Importoj
```ts
import type { Locale } from '@lib/i18n';
import { getPublishedWikiPages, getUniquePagesByLocale, getCategoryId } from '@lib/pages';
import { buildCache } from '@lib/slug';
import { getCategory } from '@lib/category';
import { getNormalizedSlug, getWikiUrl } from '@lib/path';
import { extractWikiLinks } from '@lib/wikilink';
import type { GraphData, GraphNode, GraphLink } from '@graph/graph.types';
```

## Tipdifinoj
```ts
export interface GraphNode {
    id: string; // ロケール無しの正規化スラッグ（トップは ''）
    url: string;
    label: string;
    tags: string[];
    category: string;
    linkCount: number; // 被リンク数
}

export interface GraphLink {
    source: string;
    target: string;
}

export interface GraphData {
    nodes: GraphNode[];
    links: GraphLink[];
}
```
- La `id` de nodo estas la normaligita slug sen lokaĵo. La id de la vikia ĉefpaĝo estas la malplena ĉeno `''`.
- `url` estas la paĝa URL por la cela lokaĵo, kaj `label` estas la paĝa titolo.
- `linkCount` estas la nombro de envenantaj ligiloj, uzata por la noda radiuso kiam la grafiko estas montrata ([[Grafika paĝa skripto]]).

## buildGraphData()
Interna funkcio, kiu konstruas la grafikajn datumojn.

```ts
async function buildGraphData(locale: Locale): Promise<GraphData> {
    const pages = await getPublishedWikiPages();
    const uniquePages = getUniquePagesByLocale(pages, locale);
    const { slugs, map } = buildCache();

    const nodeMap = new Map<string, GraphNode>();
    for (const page of uniquePages) {
        const slug = getNormalizedSlug(page.id);
        nodeMap.set(slug, {
            id: slug,
            url: getWikiUrl(page.id, locale),
            label: page.data.title,
            tags: page.data.tags,
            category: getCategory(getCategoryId(page, pages)),
            linkCount: 0,
        });
    }

    const links: GraphLink[] = [];
    for (const page of uniquePages) {
        const source = getNormalizedSlug(page.id);
        // extractWikiLinks は重複なしで返す
        for (const target of extractWikiLinks(page.body ?? '', slugs, map)) {
            const targetNode = nodeMap.get(target);
            if (!targetNode || target === source) continue;
            links.push({ source, target });
            targetNode.linkCount++;
        }
    }

    return { nodes: [...nodeMap.values()], links };
}
```
1. Prenas la publikigitajn paĝojn kaj unikigas ilin por la cela lokaĵo per <code>[[pages.ts#getUniquePagesByLocale|getUniquePagesByLocale()]]</code>.
2. Konvertas ĉiun paĝon al nodo. `category` estas derivata per <code>[[category.ts#getCategory|getCategory()]]</code> el `getCategoryId()` en [[pages.ts]] (subpaĝoj baziĝas sur la patra paĝo).
3. Eltiras ligilcelojn el la teksto de ĉiu paĝo per <code>[[wikilink.ts#extractWikiLinks|extractWikiLinks()]]</code>.
4. Registras nur ligilojn al paĝoj ekzistantaj kiel nodoj kiel eĝojn. Ekskludas memligilojn kaj nombras la nombron de envenantaj ligiloj al la ligilcelo.

## getGraphData()
Funkcio, kiu prenas la grafikajn datumojn laŭ lokaĵoj. Uzata en la [[Grafika API]].

```ts
const cache = new Map<Locale, { key: number; data: Promise<GraphData> }>();

export function getGraphData(locale: Locale): Promise<GraphData> {
    const { mtime } = buildCache();
    const hit = cache.get(locale);
    if (hit && hit.key === mtime) {
        return hit.data;
    }
    const data = buildGraphData(locale);
    data.catch(() => {
        if (cache.get(locale)?.data === data) {
            cache.delete(locale);
        }
    });
    cache.set(locale, { key: mtime, data });
    return data;
}
```
1. Kaŝmemoras laŭ lokaĵoj, uzante la kaŝmemoran mtime de [[slug.ts]] kiel ŝlosilon. Kiam vikia dosiero ŝanĝiĝas, la mtime ŝanĝiĝas kaj ĝi estas rekonstruata.
2. Ĉar la Promise de la genera procezo mem estas kaŝmemorata, konstruado okazas nur unufoje eĉ se vokata samtempe.
3. Se generado malsukcesas, forigas ĝin el la kaŝmemoro tiel, ke la sekva voko povas reprovi.
