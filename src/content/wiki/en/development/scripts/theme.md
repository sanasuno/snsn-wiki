---
title: Theme script
description: Development notes on the theme switching script.
order: 3
aliases: [theme.ts]
tags: [Layout]
date: 2026-12-07
stableId: f98d4fca-039e-49b6-9f41-f0b3f1195c52
---
`@scripts/theme.ts` is the script that controls the behavior of the theme toggle button. It is called from the [[Main script]].

## setupThemeToggle()
```ts
import { setLocalStorage } from "@scripts/local-storage";

export function setupThemeToggle() {
    const btn = document.getElementById('theme-toggle')
    if (!btn) return;

    btn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const isDark = currentTheme === 'dark' || (!currentTheme && prefersDark);
        const nextTheme = isDark ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', nextTheme);
        setLocalStorage('theme', nextTheme);
    })
}
```
1. Gets the theme toggle button ([[Header]]). If it does not exist, does nothing.
2. On click, determines the current theme. If `data-theme` is unset, uses the browser setting (`prefers-color-scheme`).
3. Sets the opposite theme in `data-theme` and saves it under the `theme` key with `setLocalStorage()` from [[Local storage]].

The initial theme value is set before rendering by an inline script in [[MainLayout.astro]] (the saved value takes priority; otherwise the browser setting). Switching the button icon is done by CSS ([[Header CSS]]) according to `data-theme`.
