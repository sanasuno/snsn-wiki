---
title: フォールバックリンクスクリプト
description: フォールバックリンク操作スクリプトの開発メモです。
order: 8
aliases: [fallbackLinks.ts]
tags: [国際化]
date: 2026-12-07
updated: 2026-12-07
stableId: a7f99b89-3d5e-4caa-a5c0-24023b4021c2
---
`@scripts/fallbackLinks.ts` は、フォールバック表示時に本文中のウィキリンクを表示ロケール向けに書き換えるスクリプトです。[[メインスクリプト]] から呼ばれます。

## localizeFallbackLinks()
```ts
export function localizeFallbackLinks() {
    const article = document.querySelector<HTMLElement>('.article-content');
    const uiLocale = document.documentElement.dataset.lang;
    const srcLocale = article?.lang;
    if (!article || !uiLocale || !srcLocale || uiLocale === srcLocale) return;
    const from = `/${srcLocale}/wiki/`;
    const to = `/${uiLocale}/wiki/`;
    article.querySelectorAll<HTMLAnchorElement>('a.wikilink').forEach((a) => {
        const href = a.getAttribute('href') ?? '';
        const i = href.indexOf(from);
        if (i >= 0) a.setAttribute('href', href.slice(0, i) + to + href.slice(i + from.length));
    });
}
```
1. 本文要素（`.article-content`）の `lang` 属性（実際の記事のロケール、[[メインコンテンツ]] が設定）と、UI ロケール（`document.documentElement.dataset.lang`）を取得します。
2. 両者が同じ場合（フォールバック表示でない場合）は何もしません。
3. 本文中の `a.wikilink` の `href` に含まれる `/<記事ロケール>/wiki/` を `/<UIロケール>/wiki/` に置き換えます。

ウィキリンクの `href` は記事のロケールで生成されるため（[[wikilink.ts]]）、フォールバック表示ではこの書き換えで表示ロケールのページ（フォールバック表示）へ遷移できるようにします。
