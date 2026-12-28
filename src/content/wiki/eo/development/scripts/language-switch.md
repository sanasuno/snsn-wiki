---
title: Lingvoŝanĝa skripto
description: Disvolvigaj notoj pri la lingvoŝanĝa skripto.
order: 4
aliases: [language-switch.ts]
tags: [Internaciigo]
date: 2026-12-07
stableId: e47a5074-348a-49c5-81e5-c4084cdba55b
---
`@scripts/language-switch.ts` estas skripto, kiu regas la lingvoŝanĝan falmenuon ([[Kaplinio]]). Ĝi estas vokata el [[Ĉefa skripto]].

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
1. Akiri la falmenuon (la elementon `<details>` `.language-switcher`). Se ĝi ne ekzistas (nur unu lokalo) aŭ jam estas preparita, fari nenion.
2. Klako sur lingva ligilo (kun `hreflang`) konservas la elektitan lokalon en la ŝlosilo `locale` de [[Loka konservado]]. La navigado mem estas ordinara ligila navigado, kaj la konservita valoro estas uzata de la alidirekto de la hejmpaĝo ([[Alidirekta paĝo]]).
3. Klako ekster la menuo fermas ĝin.
4. La klavo Escape fermas la menuon kaj redonas la fokuson al `summary`.
