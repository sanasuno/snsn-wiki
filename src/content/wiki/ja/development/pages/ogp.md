---
title: OGP画像
description: OGP エンドポイントの開発メモです。
order: 2
aliases: [...slug.png.ts]
tags: [OGP]
date: 2026-10-20
updated: 2026-12-25
stableId: 456bf1cf-a8a5-4cca-9fcf-7e051045948e
---
`./src/pages/[locale]/og/[...slug].png.ts` は、OGP 画像を配信するエンドポイントです。

## インポート
```ts
import type { APIRoute, GetStaticPaths } from 'astro';
import { resolveWikiPages } from '@lib/pages';
import { getTranslatedCategory } from '@lib/category';
import { renderOgImage } from '@lib/og-image';
import { t, locales } from '@lib/i18n';
```

## getStaticPaths()
OGP 画像用の URL を生成する関数です。`locale`（ロケール）と`slug`（スラッグ）の出力が必要です。

### ウィキページ用 OGP 画像
```ts
const resolvedPages = await resolveWikiPages();
const wikiPaths = resolvedPages.map(({ locale, slug, page }) => {
    const category = getTranslatedCategory(getCategoryId(page, pages), locale);
    return {
        params: {
            locale,
            slug: slug === '' ? 'wiki' : `wiki/${slug}`,
        },
        props: {
            title: page.data.title,
            description: page.data.description,
            category,
            siteName: t('site.title', locale),
        },
    };
});
```
1. <code>[[pages.ts#resolveWikiPages|resolveWikiPages()]]</code> でウィキページ一覧を取得します。
2. 各ページの `locale` `slug` `page` を取り出します。
3. <code>[[category.ts#getTranslatedCategory|getTranslatedCategory()]]</code> でカテゴリを取得します。
4. URL の動的パラメータを定義します。`slug` には `wiki` を先頭に付与します。
5. 画像生成に必要な情報を `props` として設定します。

### ウィキページ以外用 OGP 画像
ウィキページ以外のページでは、ロケールごとに共通の OGP 画像を使用します。ただしトークページ（[[トークページ]]）は対応するウィキページと同一の OGP 画像 URL を指します（[[メインレイアウト]] の `ogSlug` 判定）。トーク専用の画像は生成しません。
```ts
const indexPaths = locales.map((locale) => ({
    params: {
        locale,
        slug: 'index',
    },
    props: {
        title: t('site.title', locale),
        description: t('site.description', locale),
        category: undefined,
        siteName: t('site.title', locale),
    },
}));
```
1. 各ロケールに対し、`slug` を `index` にしたパスを OGP 画像として指定します。
2. サイト全体のサイト名や説明を `props` として設定します。

### ルートの結合と返却
```ts
return [...wikiPaths, ...indexPaths];
```
両方のルートを結合して返します。

## GET
実際に HTTP リクエストを受け取った際の処理です。
```ts
export const GET: APIRoute = async ({ props }) => {
    const { title, description, category, siteName } = props as { title: string; description?: string; category?: string; siteName: string; };
    const png = await renderOgImage({ title, description, category, siteName });
    return new Response(new Uint8Array(png), {
        headers: { 'Content-Type': 'image/png' },
    });
};
```
1. `props` を取り出します。型アサーションもつけておきます。
2. <code>[[og-image.ts#renderOgImage|renderOgImage()]]</code> で PNG 画像を生成します。
3. HTTP レスポンスのヘッダーに、PNG 画像形式であることを伝えます。