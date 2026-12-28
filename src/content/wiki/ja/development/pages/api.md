---
title: グラフAPI
description: グラフデータAPIの開発メモです。
order: 7
tags: [グラフ]
date: 2026-12-07
updated: 2026-12-17
stableId: 8fbd3dde-f09f-4a51-921a-ea715fd2344a
---
グラフデータと検索インデックスは、ビルド時に生成される静的 JSON として配信されます。データの生成は [[graph/data.ts]] が担当し、レスポンス形式は [[graph/types.ts]] の `GraphData`（`nodes` と `links`）です。

## 全体グラフ
`./src/pages/[locale]/api/graph.json.ts` は、ロケール全体のグラフデータを返します。[[グラフページ]] が使用します。

```ts
export const getStaticPaths = () => locales.map((locale) => ({ params: { locale } }));

export const GET: APIRoute = async ({ params }) => {
    const { locale } = params;
    if (!locale || !isLocale(locale)) {
        return new Response('Invalid locale', { status: 400 });
    }
    return new Response(JSON.stringify(await getGraphData(locale)), {
        headers: { 'Content-Type': 'application/json' },
    });
};
```
1. ロケールごとに1ファイルを生成します。
2. `GET` はロケールを検証し、<code>[[graph/data.ts#getGraphData|getGraphData()]]</code> の結果を JSON で返します。

## 近傍グラフ
`./src/pages/[locale]/api/graph/[...slug].json.ts` は、指定ページとその隣接ページ（リンク先・被リンク元）だけのグラフデータを返します。[[ミニグラフ]] が使用します。

```ts
export async function getStaticPaths() {
    const paths = [];
    for (const locale of locales) {
        const data = await getGraphData(locale);
        for (const n of data.nodes) {
            const ids = new Set([n.id]);
            for (const { source, target } of data.links) {
                if (source === n.id) ids.add(target);
                if (target === n.id) ids.add(source);
            }
            paths.push({
                params: { locale, slug: n.id || 'index' },
                props: {
                    data: {
                        nodes: data.nodes.filter((x) => ids.has(x.id)),
                        links: data.links.filter((l) => ids.has(l.source) && ids.has(l.target)),
                    },
                },
            });
        }
    }
    return paths;
}

export const GET: APIRoute = ({ props }) =>
    new Response(
        JSON.stringify(props.data),
        { headers: { 'Content-Type': 'application/json' } }
    );
```
1. ノードごとに、そのノードと辺でつながるノード集合（自分自身＋リンク先＋被リンク元）を集めます。
2. 集合内のノードと、両端が集合内にある辺だけを切り出して `props.data` に渡します。
3. ウィキトップページの id は空文字のため、スラッグには `index` を使います。`.json` サフィックス付きルートでは `undefined` を使うとパス生成が壊れるためです。
4. `GET` は `props.data` をそのまま JSON で返します。

## 検索インデックス
`./src/pages/[locale]/api/search.json.ts` は、ロケールごとの検索インデックスを返します。[[検索ページ]] とヘッダー検索（[[検索スクリプト]]）が使用します。

```ts
export const getStaticPaths = () => {
    return locales.map((locale) => ({
        params: { locale },
    }));
};

export const GET: APIRoute = async ({ params }) => {
    const { locale } = params as { locale: Locale };
    const index = await buildSearchIndex(locale);
    return new Response(JSON.stringify(index, null, 0), { headers: { 'Content-Type': 'application/json' } });
}
```
1. ロケールごとに1ファイルを生成します。パラメータは `getStaticPaths()` が生成するため、ロケールの検証は行いません。
2. 中身は [[search.ts]] の DTO（`SearchEntry`）の配列で、構築は [[検索ライブラリ]] の `buildSearchIndex()` が担当します。本文全文とコードブロックの中身を含みます。
