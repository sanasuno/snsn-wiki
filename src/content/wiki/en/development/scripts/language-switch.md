---
title: Language switch script
description: Development notes on the language switch script.
order: 4
aliases: [language-switch.ts]
tags: [Internationalization]
date: 2026-12-07
stableId: e47a5074-348a-49c5-81e5-c4084cdba55b
---
`@scripts/language-switch.ts` is a script that controls the language switch dropdown ([[Header]]). It is called from [[Main script]].

## setupLanguageSwitch()
```ts
import { setLocalStorage } from '@scripts/local-storage';

export function setupLanguageSwitch(): void {
    const menu = document.querySelector<HTMLDetailsElement>('.language-switcher');
    if (!menu || menu.dataset.initialized === 'true') return;
    menu.dataset.initialized = 'true';

    menu.querySelectorAll<HTMLAnchorElement>('a[hreflang]').forEach((a) => {
        a.addEventListener('click', () => setLocalStorage('locale', a.hreflang));
    });
    document.addEventListener('click', (e) => {
        if (menu.open && e.target instanceof Node && !menu.contains(e.target)) menu.open = false;
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && menu.open) {
            menu.open = false;
            menu.querySelector('summary')?.focus();
        }
    });
}
```
1. Get the dropdown (the `<details>` element `.language-switcher`). If it does not exist (only one locale) or is already initialized, do nothing.
2. Clicking a language link (with `hreflang`) saves the selected locale to the `locale` key in [[Local storage]]. Navigation itself is ordinary link navigation, and the saved value is used by the home page redirect ([[Redirect page]]).
3. Clicking outside the menu closes it.
4. The Escape key closes the menu and returns focus to `summary`.
