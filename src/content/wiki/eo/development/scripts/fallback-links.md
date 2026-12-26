---
title: Rezerva ligila skripto
description: Disvolvigaj notoj pri la rezerva ligila skripto.
order: 8
aliases: [fallbackLinks.ts]
tags: [Internaciigo]
date: 2026-12-07
updated: 2026-12-07
stableId: a7f99b89-3d5e-4caa-a5c0-24023b4021c2
---
`@scripts/fallbackLinks.ts` estas skripto, kiu reverkigas vikiligilojn en la enhavo por la montra lokalo, kiam rezerva versio estas montrata. Ĝi estas vokata el [[Ĉefa skripto]].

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
1. Akiri la atributon `lang` de la enhava elemento (`.article-content`) (la reala lokalo de la artikolo, agordita de [[Ĉefa enhavo]]) kaj la lokalo de la uzantinterfaco (`document.documentElement.dataset.lang`).
2. Se la du estas samaj (rezerva versio ne estas montrata), fari nenion.
3. Anstataŭigi `/<artikola lokalo>/wiki/` en la `href` de ĉiu `a.wikilink` en la enhavo per `/<UI-lokalo>/wiki/`.

La `href` de vikiligiloj estas generataj en la lokalo de la artikolo ([[wikilink.ts]]), do ĉi tiu reverko ebligas, ke ligiloj en rezerva vido iru al la paĝo en la montra lokalo (kiu mem estas montrata kiel rezerva versio).
