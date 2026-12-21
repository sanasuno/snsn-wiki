---
title: タグページ
description: タグページのルーティングの開発メモです。
order: 5
tags: [タグ, ルーティング]
date: 2026-12-07
updated: 2026-12-07
stableId: 01d7c367-8761-4372-9946-4c37a52eafad
---
タグページは、一覧とタグ別の2ファイルで構成されます。どちらも <code>[[tags.ts#getTagMap|getTagMap()]]</code> でタグ→ページ配列の Map を作ります。

## タグ一覧
`./src/pages/[locale]/tag/index.astro` は、全タグの一覧を表示するファイルです。

```ts
export const getStaticPaths = () => {
    return locales.map((locale) => ({
        params: { locale },
        props: { locale },
    }));
};

const { locale } = Astro.props as { locale: Locale };

const wikiPages = await getPublishedWikiPages();
const tagMap = getTagMap(wikiPages, locale);
const sortedTags = [...tagMap].sort(([a], [b]) => a.localeCompare(b, locale));
```
1. ロケールごとに1ページを生成します。
2. `getTagMap()` でタグ Map を作り、タグ名のロケール順に並べ替えます。

表示はタグごとにセクションを作り、見出し（`#タグ名`）はタグ別ページへのリンク、配下ページは [[一覧項目]] で表示します。タグ URL は <code>[[path.ts#getTagUrl|getTagUrl()]]</code> で生成し、タグ名は URL エンコードされます。

## タグ別ページ
`./src/pages/[locale]/tag/[tag].astro` は、指定タグのページ一覧を表示するファイルです。

```ts
export async function getStaticPaths() {
    const wikiPages = await getPublishedWikiPages();
    return locales.flatMap((locale) =>
        [...getTagMap(wikiPages, locale).keys()].map((tag) => ({
            params: { locale, tag },
            props: { locale, tag },
        }))
    );
}
```
- ロケールごとに `getTagMap()` のキー（タグ名）を列挙してパスを生成します。タグが存在しないロケールにはページを生成しません。

```ts
const wikiPages = await getPublishedWikiPages();
const sortedPages = [...(getTagMap(wikiPages, locale).get(tag) ?? [])]
    .sort((a, b) => a.data.title.localeCompare(b.data.title, locale));

const alternateLinks = locales
    .filter((loc) => getTagMap(wikiPages, loc).has(tag))
    .map((loc) => ({ locale: loc, href: getTagUrl(loc, tag) }));

const switchLinks = locales.map((loc) => ({
    locale: loc,
    href: getTagMap(wikiPages, loc).has(tag)
        ? getTagUrl(loc, tag)
        : getLocalePathUrl(loc, 'tag')
}));
```
1. 対象タグのページをタイトル順に並べ替えます。
2. `alternateLinks`（hreflang 用）は、同じタグが存在するロケールについてのみ生成します。
3. `switchLinks`（言語切り替え用）は全ロケール分を生成し、タグが存在しないロケールではタグ一覧ページへリンクします。

[[メインレイアウト]] には `type="tag"`、`showSubpanel={false}`、`isSubpage={true}` を渡します。サブページ扱いのため、[[メインコンテンツ]] の戻るリンクでタグ一覧へ戻れます。
