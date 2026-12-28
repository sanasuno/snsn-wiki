---
title: Tema skripto
description: Disvolvigaj notoj pri la tema ŝanĝa skripto.
order: 3
aliases: [theme.ts]
tags: [Aranĝo]
date: 2026-12-07
stableId: f98d4fca-039e-49b6-9f41-f0b3f1195c52
---
`@scripts/theme.ts` estas la skripto, kiu regas la konduton de la tema baskula butono. Ĝi estas vokata el la [[Ĉefa skripto]].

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
1. Akiras la teman baskulan butonon ([[Kaplinio]]). Se ĝi ne ekzistas, faras nenion.
2. Ĉe klako, determinas la nunan temon. Se `data-theme` estas neagordita, uzas la retumilan agordon (`prefers-color-scheme`).
3. Agordas la kontraŭan temon en `data-theme` kaj konservas ĝin sub la ŝlosilo `theme` per `setLocalStorage()` el [[Loka konservado]].

La komenca tema valoro estas agordita antaŭ bildigo de enlinia skripto en [[MainLayout.astro]] (la konservita valoro havas prioritaton; alie la retumila agordo). Ŝanĝi la butonan piktogramon estas farata de CSS ([[Kaplinia CSS]]) laŭ `data-theme`.
