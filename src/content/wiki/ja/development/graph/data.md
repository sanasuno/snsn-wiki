---
title: グラフデータ
description: グラフデータ生成の開発メモです。
order: 1
aliases: [graph.data.ts, graph.types.ts]
tags: [グラフ]
date: 2026-12-07
updated: 2026-12-25
stableId: 661b9eb3-eee6-4984-96e0-13cba18a0f17
---
`@graph/graph.data.ts` は、ウィキリンクからグラフデータ（ノードと辺）を生成するファイルです。型定義は `@graph/graph.types.ts` にあります。

## インポート
```ts
import type { Locale } from '@lib/i18n';
import { getPublishedWikiPages, getUniquePagesByLocale, getCategoryId } from '@lib/pages';
import { buildCache } from '@lib/slug';
import { getCategory } from '@lib/category';
import { getNormalizedSlug, getWikiUrl } from '@lib/path';
import { extractWikiLinks } from '@lib/wikilink';
import type { GraphData, GraphNode, GraphLink } from '@graph/graph.types';
```

## 型定義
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
- ノードの `id` はロケール無しの正規化スラッグです。ウィキトップページの id は空文字 `''` になります。
- `url` は対象ロケールのページ URL、`label` はページタイトルです。
- `linkCount` は被リンク数で、グラフ表示時のノード半径に使います（[[グラフページスクリプト]]）。

## buildGraphData()
グラフデータを構築する内部関数です。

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
1. 公開済みページを取得し、<code>[[pages.ts#getUniquePagesByLocale|getUniquePagesByLocale()]]</code> で対象ロケール向けに一意化します。
2. 各ページをノードに変換します。`category` は [[pages.ts]] の `getCategoryId()`（サブページは親ページ基準）から <code>[[category.ts#getCategory|getCategory()]]</code> で導出します。
3. 各ページ本文から <code>[[wikilink.ts#extractWikiLinks|extractWikiLinks()]]</code> でリンク先を抽出します。
4. ノードとして存在するページへのリンクだけを辺として登録します。自己リンクは除外し、リンク先の被リンク数を数えます。

## getGraphData()
ロケール別のグラフデータを取得する関数です。[[グラフAPI]] で使います。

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
1. [[slug.ts]] のキャッシュ mtime をキーに、ロケールごとにメモリキャッシュします。ウィキファイルが変更されると mtime が変わり、再構築されます。
2. 生成処理の Promise 自体をキャッシュするため、同時に呼ばれても構築は1回だけです。
3. 生成に失敗した場合はキャッシュから取り除き、次回呼び出しで再試行できるようにします。
