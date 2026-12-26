---
title: Table of contents script
description: Development notes on the table of contents operation script.
order: 6
aliases: [toc.ts]
tags: [Layout]
date: 2026-12-07
updated: 2026-12-20
stableId: bb14e6a6-d459-4eb8-83da-89c88ee5379e
---
`@scripts/toc.ts` is the script that sets up current-position highlighting for the table of contents. It is called from the [[Main script]]. Displaying the table of contents itself is handled by the [[Table of contents]] component.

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
1. Looks up the target heading from the hash of each table of contents link (`.toc-nav a`) and excludes links whose heading is not found. Does nothing on pages with no targets.
2. The current position is the last heading that has passed a baseline at the heading position after anchor navigation (`scroll-padding-top` + 8px).
3. At the very bottom of the page, some headings never reach the baseline, so the heading specified by the hash (if it is on screen) or the last heading is taken as the current position.
4. Adds the `active` class to the current table of contents link and removes it from the others. Updates happen on scroll, resize, and hash change, and on initial display.

The appearance of the `active` class is defined in [[Table of contents CSS]].
