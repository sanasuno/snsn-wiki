---
title: カテゴリページ
description: カテゴリページのルーティングの開発メモです。
order: 4
tags: [カテゴリ, ルーティング]
date: 2026-12-07
updated: 2026-12-25
stableId: bde392e2-44dd-437a-b728-3558cb24d357
---
`./src/pages/[locale]/category/[...category].astro` は、カテゴリ別の一覧ページを表示するファイルです。カテゴリはページの配置パスから導出されます（[[カテゴリ]]）。

## インポート
```ts
import { getCategoryArray, getCategory, translateCategory, matchCategory, getChildCategory } from '@lib/category';
import { getCategoryUrl } from '@lib/path';
import { getPublishedWikiPages, getUniquePagesByLocale, getCategoryId } from '@lib/pages';
import MainLayout from '@layouts/MainLayout.astro';
import ListPageItem from '@layouts/ListPageItem.astro';
import { t, locales, type Locale } from '@lib/i18n';
```

## getStaticPaths()
公開済みページからカテゴリ一覧を集め、ロケール×カテゴリ（ルートカテゴリ含む）のパスを生成します。

```ts
export async function getStaticPaths() {
    const pages = await getPublishedWikiPages();
    const categorySet = new Set<string>(['']);
    for (const page of pages) {
        const categoryArray = getCategoryArray(getCategoryId(page, pages));
        for (const category of categoryArray) {
            categorySet.add(category);
        }
    }
    const paths: { params: { locale: Locale; category: string | undefined }; props: { locale: Locale; category: string } }[] = [];
    for (const locale of locales) {
        for (const category of categorySet) {
            paths.push({
                params: {
                    locale,
                    category: category === '' ? undefined : category,
                },
                props: {
                    locale,
                    category: category,
                },
            });
        }
    }
    return paths;
}
```
1. カテゴリ集合は空文字列（ルートカテゴリ）から始めます。
2. 各ページの <code>[[category.ts#getCategoryArray|getCategoryArray()]]</code> で階層を展開し、途中の階層カテゴリにもページを生成します。例えば `development/lib` のページがあれば `development` と `development/lib` の両方が生成されます。
3. カテゴリが空文字列の場合は `category: undefined` とし、カテゴリトップ（`/<locale>/category/`）を表現します。

## ページの振り分け
```ts
const wikiPages = await getPublishedWikiPages();
const inCategory = getUniquePagesByLocale(wikiPages, locale).filter((page) => {
    const pageCategory = getCategory(getCategoryId(page, wikiPages));
    return matchCategory(pageCategory, category);
})
const sortedPages = [...inCategory].sort((a, b) =>
    (a.data.order - b.data.order) || a.data.title.localeCompare(b.data.title, locale)
);
const directPages = sortedPages.filter((page) => getCategory(getCategoryId(page, wikiPages)) === category);
```
1. <code>[[pages.ts#getUniquePagesByLocale|getUniquePagesByLocale()]]</code> で対象ロケールを優先して一意化し、<code>[[category.ts#matchCategory|matchCategory()]]</code> で対象カテゴリ配下のページだけに絞ります。
2. 並び順は `order` の昇順、同順位はタイトルのロケール順です。
3. カテゴリが完全に一致するページを「直下のページ」として分離します。

```ts
const pagesByChild = new Map<string, typeof sortedPages>();
for (const page of sortedPages) {
    const child = getChildCategory(getCategory(getCategoryId(page, wikiPages)), category);
    if (!child) continue;
    const list = pagesByChild.get(child) ?? [];
    list.push(page);
    pagesByChild.set(child, list);
}
const childCategoryPages = [...pagesByChild].map(([path, pages]) => ({
    path,
    pages,
    href: getCategoryUrl(locale, path),
    label: translateCategory(path, locale),
})).sort((a, b) => a.label.localeCompare(b.label, locale))
```
- <code>[[category.ts#getChildCategory|getChildCategory()]]</code> で直下の子カテゴリを求め、子カテゴリごとにページをまとめます。子カテゴリの並び順は翻訳後のラベル順です。

## 表示
[[メインレイアウト]] に `type="category"`、`id={category}`、`isSubpage={categoryArray.length > 0}`、`showSubpanel={false}` を渡します。ルートカテゴリ以外ではサブページ扱いになり、[[メインコンテンツ]] の「親ページへ戻る」リンクが表示されます。

- 子カテゴリごとにセクションを作り、見出しは子カテゴリページへのリンク、配下ページは [[一覧項目]] で表示します。
- 直下のページは「このカテゴリのページ」セクションにまとめます。
- 他言語版リンク（`alternateLinks`）は全ロケール分を生成します。カテゴリ自体は全ロケールで共通のためです。
