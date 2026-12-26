---
title: Translation keys
description: Development notes on the translation keys.
order: 2
aliases: [keys.ts, keys.custom.ts]
tags: [Internationalization, Translation]
date: 2026-10-22
updated: 2026-11-17
stableId: ded7f26f-8485-4e6e-8736-10c7ade1d069
---
`@i18n/keys.ts` and `@i18n/keys.custom.ts` are the translation key definition files.
- So that updates to `snsn-wiki` itself do not overwrite the user's own translations, the system-standard translation keys are separated into `keys.ts` and the user-editable translation keys into `keys.custom.ts`.

## keys.ts
### structuralKeys
An array of system-standard translation keys. Kept as type information with `as const`.

### translationKeys
An array of all translation keys, combining `structuralKeys` and `customKeys`.
```ts
export const translationKeys = [...structuralKeys, ...customKeys] as const;
```

### TranslationKey
The type of translation keys. Used for type checking translation files.
```ts
export type TranslationKey = typeof translationKeys[number];
```

## keys.custom.ts
### customKeys
An array of translation keys defined by the user. Kept as type information with `as const`.
- `site.title` and `site.description` are required.

### CustomKey
The type of user-editable translation keys. Used for type checking user-editable translation files.
```ts
export type CustomKey = typeof customKeys[number];
```
