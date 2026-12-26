---
title: tsconfig.json
description: Disvolvigaj notoj pri tsconfig.json.
order: 2
tags: [Disvolvigo, Agordo, TypeScript]
date: 2026-11-16
stableId: 1b2bcb74-ebf8-4876-bb72-d617a506001e
---
`tsconfig.json` estas la agorda dosiero de TypeScript.

## extends
Indikas la agordon, el kiu heredi.
```json
"extends": "astro/tsconfigs/strict",
```
- `astro/tsconfigs/strict` ŝaltas striktan tipkontrolon de TypeScript.

## include
Indikas la dosierojn submetitajn al tipkontrolo de TypeScript.
```json
"include": [".astro/types.d.ts", "**/*"],
```
- `.astro/types.d.ts` estas la tipdifina dosiero generita de Astro.
- `**/*` kovras ĉiujn dosierojn en la projekto.

## exclude
Indikas la dosierojn ekskludendajn el tipkontrolo.
```json
"exclude": ["dist"],
```
- `dist` estas la dosierujo, kien la konstruaj produktoj de Astro estas eligitaj.

## compilerOptions
Agordoj de la TypeScript-kompililo.

### paths
Indikas la vojo-kromnomojn uzatajn por importoj.
```json
"paths": {
    "@/*": ["./src/*"],
    "@assets/*": ["./src/assets/*"],
    "@components/*": ["./src/components/*"],
    "@content/*": ["./src/content/*"],
    "@data/*": ["./src/data/*"],
    "@graph/*": ["./src/graph/*"],
    "@i18n/*": ["./src/i18n/*"],
    "@layouts/*": ["./src/layouts/*"],
    "@lib/*": ["./src/lib/*"],
    "@pages/*": ["./src/pages/*"],
    "@scripts/*": ["./src/scripts/*"],
    "@styles/*": ["./src/styles/*"],
    "@typeDefs/*": ["./src/types/*"]
}
```
- Kromnomoj ne povas esti uzataj en [[astro.config.ts]] aŭ en la dosieroj, kiujn ĝi importas. Tie oni devas uzi relativajn vojojn.
