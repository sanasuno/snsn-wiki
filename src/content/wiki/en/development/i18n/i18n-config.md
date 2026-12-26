---
title: i18n.config.ts
description: Development notes on i18n.config.ts.
order: 1
aliases: [i18n.config.ts]
tags: [Internationalization]
date: 2026-10-23
updated: 2026-12-07
stableId: af8e2311-ad3d-4c52-834e-c7c2983c479c
---
`@i18n/i18n.config.ts` is the file that describes locale registration and the default locale setting.

## Imports
Imports the [[Translation files]].
```ts
import { ja } from './ja';
import { en } from './en';
import { eo } from './eo';
```

## translations
An object that gathers all the imported translation files.
```ts
export const translations = {
    ja,
    en,
    eo,
} as const;
```
- Made read-only with `as const`.

### defaultLocale
The locale used as the fallback for translations and page transitions.
```ts
export const defaultLocale = 'ja' satisfies keyof typeof translations;
```
- Verifies with `satisfies keyof typeof` whether it is a locale registered in `translations`.
