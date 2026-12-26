---
title: Enhavtabela skripto
description: Disvolvigaj notoj pri la enhavtabela operacia skripto.
order: 6
aliases: [toc.ts]
tags: [Aranĝo]
date: 2026-12-07
updated: 2026-12-20
stableId: bb14e6a6-d459-4eb8-83da-89c88ee5379e
---
`@scripts/toc.ts` estas la skripto, kiu starigas nunpozician reliefigon por la enhavtabelo. Ĝi estas vokata el la [[Ĉefa skripto]]. Montri la enhavtabelon mem estas prizorgata de la komponanto [[Enhavtabelo]].

## setUpToc()
```ts
export function setUpToc() {
    const targets = [...document.querySelectorAll<HTMLAnchorElement>('.toc-nav a')].flatMap((link) => {
        const heading = document.getElementById(decodeURIComponent(link.hash.slice(1)));
        return heading ? [{ link, heading }] : [];
    });
    if (targets.length === 0) return;

    const update = () => {
        const root = document.documentElement;
        const line = parseFloat(getComputedStyle(root).scrollPaddingTop) + 8;
        let current = targets.findLast(({ heading }) => heading.getBoundingClientRect().top <= line);
        if (window.scrollY > 0 && window.innerHeight + window.scrollY >= root.scrollHeight - 2) {
            const hash = decodeURIComponent(location.hash.slice(1));
            current = targets.find(({ heading }) => heading.id === hash && heading.getBoundingClientRect().top >= 0)
                ?? targets.at(-1);
        }
        for (const { link } of targets) link.classList.toggle('active', link === current?.link);
    };

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('hashchange', update);
    update();
}
```
1. Serĉas la celan rubrikon el la kradsigno de ĉiu enhavtabela ligilo (`.toc-nav a`) kaj ekskludas ligilojn, kies rubriko ne estas trovita. Faras nenion sur paĝoj sen celoj.
2. La nuna pozicio estas la lasta rubriko, kiu pasis bazlinion ĉe la rubrika pozicio post ankra navigado (`scroll-padding-top` + 8px).
3. Ĉe la plej malsupro de la paĝo, iuj rubrikoj neniam atingas la bazlinion, do la rubriko specifita de la kradsigno (se ĝi estas sur la ekrano) aŭ la lasta rubriko estas prenita kiel la nuna pozicio.
4. Aldonas la klason `active` al la nuna enhavtabela ligilo kaj forigas ĝin de la aliaj. Ĝisdatigoj okazas ĉe rulumado, grandecŝanĝo kaj kradsignoŝanĝo, kaj ĉe komenca montro.

La aspekto de la klaso `active` estas difinita en [[Enhavtabela CSS]].
