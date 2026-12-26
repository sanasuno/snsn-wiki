---
title: site.config.ts
description: Disvolvigaj notoj pri site.config.ts.
order: 4
aliases: [site.config.ts]
tags: [Disvolvigo, Agordo]
date: 2026-11-17
updated: 2026-12-25
stableId: b3e40d0d-4c22-42d8-b4ad-a3f277372107
---
`site.config.ts` difinas la bazajn agordojn uzatajn en la tuta retejo. Ĝi estas ĉefe ŝargata de [[astro.config.ts]], kie ĝi estas validigata kaj prilaborata por esti uzebla kiel agordo.
- `as const` estas aldonita por malhelpi reskribon.

## url
Indikas la absolutan URL de la retejo.
```ts
url: 'https://example.com',
```
- Ĉe publikigo, ŝanĝu ĝin al la domajno de la produkta retejo.

## basePath
Indikas la vojon, el kiu la retejo estas servata. Agordu ĝin ĉe servado el subdosierujo.
```ts
basePath: '/',
```
- Lasu ĝin kiel `/`, se ne bezonata.

## startYear
Indikas la jaron, kiam la retejo komenciĝis. Uzata en la piedlinia montro.
```ts
startYear: 2026
```

## talkPage
Ĉu diskutpaĝoj (redakta diskuto, [[Diskutpaĝoj]]) estas montrataj.
```ts
talkPage: true,
```
- Agordi ĝin al `false` haltigas generon de diskutpaĝoj, kaj diskuto-ligiloj ne plu aperas en artikolaj paĝoj. La diskuto-dosieroj restas.

## comments
Agordoj por la laŭvola komentofunkcio ([[Komenta biblioteko]]). Ĝi estas defaŭlte malŝaltita, kaj neniu komentejo aŭ ekstera skripto estas eligata entute.
```ts
comments: { provider: 'none' } as CommentsConfig,
```
- Ĉe uzado de GitHub, indiku `provider: 'giscus'` kune kun `repo` / `repoId` / `category` / `categoryId`. Alie uzu `provider: 'custom'` (provizita de vi mem) aŭ lasu ĝin malŝaltita. Vidu `docs/comments.md` en la deponejo por la proceduro.
- La agordoj estas validigataj, kiam [[astro.config.ts]] estas ŝargata, kaj mankantaj devigaj valoroj kaŭzas konstrueraron.
