---
title: Tradukŝlosiloj
description: Disvolvigaj notoj pri la tradukŝlosiloj.
order: 2
aliases: [keys.ts, keys.custom.ts]
tags: [Internaciigo, Tradukado]
date: 2026-10-22
updated: 2026-11-17
stableId: ded7f26f-8485-4e6e-8736-10c7ade1d069
---
`@i18n/keys.ts` kaj `@i18n/keys.custom.ts` estas la difinaj dosieroj de tradukŝlosiloj.
- Por ke ĝisdatigoj de `snsn-wiki` mem ne superskribu la proprajn tradukojn de la uzanto, la sistemnormaj tradukŝlosiloj estas apartigitaj en `keys.ts` kaj la uzante redakteblaj tradukŝlosiloj en `keys.custom.ts`.

## keys.ts
### structuralKeys
Tabelo de sistemnormaj tradukŝlosiloj. Konservata kiel tipa informo per `as const`.

### translationKeys
Tabelo de ĉiuj tradukŝlosiloj, kuniganta `structuralKeys` kaj `customKeys`.
```ts
export const translationKeys = [...structuralKeys, ...customKeys] as const;
```

### TranslationKey
La tipo de tradukŝlosiloj. Uzata por tipkontrolo de tradukdosieroj.
```ts
export type TranslationKey = typeof translationKeys[number];
```

## keys.custom.ts
### customKeys
Tabelo de tradukŝlosiloj difinitaj de la uzanto. Konservata kiel tipa informo per `as const`.
- `site.title` kaj `site.description` estas devigaj.

### CustomKey
La tipo de uzante redakteblaj tradukŝlosiloj. Uzata por tipkontrolo de uzante redakteblaj tradukdosieroj.
```ts
export type CustomKey = typeof customKeys[number];
```
