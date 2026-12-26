---
title: i18n.config.ts
description: Disvolvigaj notoj pri i18n.config.ts.
order: 1
aliases: [i18n.config.ts]
tags: [Internaciigo]
date: 2026-10-23
updated: 2026-12-07
stableId: af8e2311-ad3d-4c52-834e-c7c2983c479c
---
`@i18n/i18n.config.ts` estas la dosiero, kiu priskribas la registradon de lokaĵoj kaj la agordon de la defaŭlta lokaĵo.

## Importoj
Importas la [[Tradukdosieroj]].
```ts
import { ja } from './ja';
import { en } from './en';
import { eo } from './eo';
```

## translations
Objekto, kiu kunigas ĉiujn importitajn tradukdosierojn.
```ts
export const translations = {
    ja,
    en,
    eo,
} as const;
```
- Farita nurlegebla per `as const`.

### defaultLocale
La lokaĵo uzata kiel rezervaĵo por tradukoj kaj paĝaj transiroj.
```ts
export const defaultLocale = 'ja' satisfies keyof typeof translations;
```
- Kontrolas per `satisfies keyof typeof`, ĉu ĝi estas lokaĵo registrita en `translations`.
