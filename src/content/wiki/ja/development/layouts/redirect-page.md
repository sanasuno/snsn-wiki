---
title: リダイレクトページ
description: リダイレクトページの開発メモです。
order: 7
aliases: [RedirectPage.astro]
tags: [レイアウト]
date: 2026-12-02
updated: 2026-12-17
stableId: 5826db68-66f9-4e42-8e8a-f3f4e341ebb3
---
`@layouts/RedirectPage.astro` は、OGP 情報を持つリダイレクトページのレイアウトコンポーネントです。トップページ（[[トップと404]]）で使います。クローラーは meta refresh を辿らないことがあるため、転送元ページ自体にも OGP 情報を出力します。

## Props
```ts
interface Props {
    locale: Locale;
    usePreference?: boolean;
}

const { locale, usePreference = false } = Astro.props;
const targets = Object.fromEntries(locales.map((l) => [l, getLocaleBaseUrl(l)]));

const targetPath = getLocaleBaseUrl(locale);
const targetUrl = new URL(targetPath, Astro.url).href;
const imageUrl = new URL(`${getLocaleBaseUrl(locale)}og/index.png`, Astro.url).href;
```
- `locale` : 転送先ロケール
- `usePreference` : 保存されたロケールを優先するかどうか（ルートのトップページでのみ `true`）
- `targets` は全ロケールのトップ URL（`/<locale>/`）の対応表で、保存ロケール判定に使います。

## 転送方法
```astro
{usePreference && (
    <script is:inline define:vars={{ targets, fallback: targetPath }}>
        let saved = null;
        try { saved = localStorage.getItem('locale'); } catch (e) {}
        location.replace(Object.hasOwn(targets, saved) ? targets[saved] : fallback);
    </script>
)}
<meta http-equiv="refresh" content={`0;url=${targetPath}`}>
```
1. `usePreference` が `true` の場合は、インラインスクリプトで localStorage の保存ロケール（`locale`）を先に判定し、`location.replace()` で転送します。保存ロケールが不正な場合は `locale` の転送先を使います。localStorage の読み取りは例外を握りつぶします。
2. JavaScript が無効な場合や `usePreference` が `false` の場合は、meta refresh で対象ロケールのトップへ転送します。

## メタ情報
```astro
<meta name="robots" content="noindex">
<link rel="canonical" href={targetUrl}>
<meta name="description" content={siteDescription}>
<meta property="og:title" content={siteTitle}>
<meta property="og:description" content={siteDescription}>
<meta property="og:url" content={targetUrl}>
<meta property="og:type" content="website">
<meta property="og:site_name" content={siteTitle}>
<meta property="og:locale" content={t('og.locale', locale)}>
<meta property="og:image" content={imageUrl}>
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content={siteTitle}>
<meta property="og:image:type" content="image/png">
<meta name="twitter:card" content="summary_large_image">
```
- `robots` は `noindex` とし、canonical は転送先 URL を指します。
- OGP（タイトル・説明・画像など）と Twitter Card を転送先ページのものとして出力します。OGP 画像は `og/index.png`（[[OGP画像]]）を使います。
- 本文には転送先へのリンクを置きます（meta refresh が効かない環境向け）。
