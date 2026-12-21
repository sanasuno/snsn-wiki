---
title: トップと404
description: トップページと404ページの開発メモです。
order: 8
tags: [ルーティング]
date: 2026-12-07
updated: 2026-12-17
stableId: 308c9008-f576-478f-b5f4-905c3d9c7d04
---
ルートのトップページと 404 ページは通常のレイアウトを使わずに生成されます。ロケール別トップは通常のレイアウトで最近更新一覧を表示します。

## トップページ
`./src/pages/index.astro` は [[リダイレクトページ]] を `usePreference` 付きで表示します。

```astro
<RedirectPage locale={defaultLocale} usePreference />
```
- 保存されたロケール（localStorage の `locale`）があればそのロケールのトップ（`/<locale>/`）へ、なければデフォルトロケールのトップへ転送します。

`./src/pages/[locale]/index.astro` はロケール別トップページです。転送はせず、[[メインレイアウト]]（`type="home"`）で最近更新されたページを最大10件、一覧項目（[[一覧項目]]）として表示します。

- 対象は公開ページをそのロケール優先で一意化したもの（[[pages.ts]] の `getUniquePagesByLocale()`）です。
- 更新日（無ければ作成日）があるページだけを新しい順に並べ、上位10件を表示します。日付のあるページが無い場合は一覧自体を表示しません。
- 代替リンクは全ロケールのトップ（`/<locale>/`）です。

## ルート404
`./src/pages/404.astro` は、URL のパスからロケールを判定し、ロケール別 404（`/<locale>/404/`）へ転送します。

```astro
<script is:inline define:vars={{ locales, defaultLocale, baseUrl }}>
    const baseSegments = baseUrl.split('/').filter(Boolean).length;
    const locale = window.location.pathname.split('/').filter(Boolean)[baseSegments];
    const targetLocale = locales.includes(locale) ? locale : defaultLocale;
    window.location.replace(`${baseUrl}/${targetLocale}/404/`);
</script>
```
1. ベースパスのセグメント数を数え、その次のパスセグメントをロケール候補として取り出します。
2. 候補がロケール一覧にあればそのロケール、なければデフォルトロケールの 404 へ `location.replace` で転送します。
- JavaScript が無効な場合は、デフォルトロケールの 404 へのリンクを表示します。`noindex` も付けます。

## ロケール別404
`./src/pages/[locale]/404.astro` は 404 ページ本体です。

```ts
export const getStaticPaths = () => {
    return locales.map((locale) => ({
        params: { locale },
        props: { locale },
    }));
};

const alternateLinks = locales.map((loc) => ({
    locale: loc,
    href: getRelativeLocaleUrl(loc, '404'),
}));
```
- [[メインレイアウト]] に `type="other"`、`showSubpanel={false}`、`noindex` を渡します。
- 本文は説明文と、ロケール別トップへのリンクです。

## robots.txt
`./src/pages/robots.txt.ts` は、全クローラーを許可し、サイトマップの URL を案内します。

```ts
export const GET: APIRoute = ({ site }) =>
    new Response(
        `User-agent: *\nAllow: /\n\nSitemap: ${new URL(`${getBaseUrl()}sitemap-index.xml`, site)}\n`,
        { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
    );
```
- サイトマップ URL は <code>[[path.ts#getBaseUrl|getBaseUrl()]]</code> と `site` から絶対 URL にします。
