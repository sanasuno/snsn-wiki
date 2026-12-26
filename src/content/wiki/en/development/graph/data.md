---
title: Graph data
description: Development notes on graph data generation.
order: 1
aliases: [graph.data.ts, graph.types.ts]
tags: [Graph]
date: 2026-12-07
updated: 2026-12-25
stableId: 661b9eb3-eee6-4984-96e0-13cba18a0f17
---
`@graph/graph.data.ts` is the file that generates graph data (nodes and edges) from wikilinks. The type definitions are in `@graph/graph.types.ts`.

## Imports
```ts
import type { Locale } from '@lib/i18n';
import { getPublishedWikiPages, getUniquePagesByLocale, getCategoryId } from '@lib/pages';
import { buildCache } from '@lib/slug';
import { getCategory } from '@lib/category';
import { getNormalizedSlug, getWikiUrl } from '@lib/path';
import { extractWikiLinks } from '@lib/wikilink';
import type { GraphData, GraphNode, GraphLink } from '@graph/graph.types';
```

## Type definitions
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
- A node's `id` is the normalized slug without a locale. The id of the wiki top page is the empty string `''`.
- `url` is the page URL for the target locale, and `label` is the page title.
- `linkCount` is the number of incoming links, used for the node radius when displaying the graph ([[Graph page script]]).

## buildGraphData()
An internal function that builds the graph data.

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
1. Gets the published pages and makes them unique for the target locale with <code>[[pages.ts#getUniquePagesByLocale|getUniquePagesByLocale()]]</code>.
2. Converts each page into a node. `category` is derived with <code>[[category.ts#getCategory|getCategory()]]</code> from `getCategoryId()` in [[pages.ts]] (subpages are based on the parent page).
3. Extracts link targets from each page body with <code>[[wikilink.ts#extractWikiLinks|extractWikiLinks()]]</code>.
4. Registers only links to pages that exist as nodes as edges. Excludes self-links and counts the number of incoming links to the link target.

## getGraphData()
A function that gets the graph data per locale. Used in the [[Graph API]].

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
1. Caches in memory per locale, using the cache mtime of [[slug.ts]] as the key. When a wiki file changes, the mtime changes and it is rebuilt.
2. Since the Promise of the generation process itself is cached, building happens only once even if called simultaneously.
3. If generation fails, removes it from the cache so that the next call can retry.
