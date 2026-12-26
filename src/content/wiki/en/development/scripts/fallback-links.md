---
title: Fallback link script
description: Development notes on the fallback link handling script.
order: 8
aliases: [fallbackLinks.ts]
tags: [Internationalization]
date: 2026-12-07
updated: 2026-12-07
stableId: a7f99b89-3d5e-4caa-a5c0-24023b4021c2
---
`@scripts/fallbackLinks.ts` is a script that rewrites wikilinks in the body for the display locale when a fallback is shown. It is called from [[Main script]].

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
1. Get the `lang` attribute of the body element (`.article-content`) (the article's actual locale, set by [[Main content]]) and the UI locale (`document.documentElement.dataset.lang`).
2. If the two are the same (no fallback is being shown), do nothing.
3. Replace `/<article locale>/wiki/` in the `href` of each `a.wikilink` in the body with `/<UI locale>/wiki/`.

Wikilink `href`s are generated in the article's locale ([[wikilink.ts]]), so this rewrite makes links in a fallback view navigate to the page in the display locale (which itself is shown as a fallback).
