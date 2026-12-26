---
title: Kolekta ŝargilo
description: Disvolvigaj notoj pri la kolekta ŝargilo.
order: 5
aliases: [content.config.ts]
tags: [Vikipaĝoj]
date: 2026-10-23
updated: 2026-12-25
stableId: 061b57b3-119b-42e2-85d5-1da4d813a0cd
---
`./src/content.config.ts` estas la difina dosiero de enhavkolektoj de Astro. Ĝi difinas, kiel vikipaĝoj estas ŝargataj, kiel ID-oj estas generataj, kaj la frontmatter-skemon.

## Importoj
```ts
import { defineCollection } from 'astro:content';
import { glob, type Loader } from 'astro/loaders';
import { z } from 'astro/zod';
import { buildCache, resetCache } from './lib/slug';
```
- `defineCollection`: la funkcio, kiu deklaras enhavkolekton. Ĝi priskribas la regulojn por trakti enhavon.
- `glob`: ŝargilo, kiu serĉas celajn dosierojn en la dosiersistemo.
- `z`: la skemvalidiga biblioteko `Zod`. Ĝi validigas ŝargitajn datumojn.

## tag
Prilaboro, kiu normaligas kaj validigas etikedajn ĉenojn.
```ts
const tag = z.string()
    .transform((s) => s.normalize('NFKC').toLowerCase().trim())
    .refine(
        (s) => s.length > 0 && s !== '.' && s !== '..' && !/[\/\\?#%:*"<>|\u0000-\u001f]/.test(s),
        'Tag must be non-empty and must not contain / \\ ? # % : * " < > | control chars, or be "." / ".."'
    );
```
1. Postulas, ke la etikedo estu ĉeno.
2. Aplikas NFKC-normaligon, konvertas literojn al minusklaj, kaj forigas komencajn kaj finajn blankspacojn.
3. Malpermesas malplenajn ĉenojn, `.` kaj `..`, kaj etikedojn enhavantajn specialajn signojn (`/ \ ? # % : * " < > |` kaj regsignojn).

## optionalDate
Prilaboro, kiu konvertas kaj validigas datojn.
```ts
const optionalDate = z.preprocess((v) => v ?? undefined, z.coerce.date().optional());
```
1. Konvertas `null` al `undefined`.
2. Konvertas valorojn interpreteblajn kiel datojn al `Date`-objektoj.
3. Valoroj neinterpreteblaj kiel datoj kaŭzas validigan eraron (la celo estas unue forigi nur la `null` de malplena `date:`, ĉar `z.coerce.date()` igus `null` 1970-01-01).

## withLinkIndex
Ĉar la bildigita teksto dependas ankaŭ de aliaj dosieroj (ĉu ligilaj celoj ekzistas, iliaj titoloj kaj kromnomoj), ĉi tiu envolvaĵo envolvas la ŝargilon kaj miksas la ligilan indekson (`buildCache()` en [[slug.ts]]) en la digest, por ke la teksto estu rebildigita, kiam la indekso ŝanĝiĝas. Ĝi estas aplikata al ambaŭ kolektoj `wiki` kaj `talk`.

## wiki
La difino de la vikipaĝa kolekto.

### loader
Difinas la ŝargendajn dosierojn kaj kiel ID-oj estas generataj.
```ts
loader: withLinkIndex(glob({
    base: './src/content/wiki',
    pattern: '**/*.md',
    generateId: ({ entry }) => entry.replace(/\.md$/, '')
}),
```
#### base
La dosierujo enhavanta la ŝargendajn dosierojn.
```ts
base: './src/content/wiki',
```
Ĝi celas dosierojn sub la dosierujo `./src/content/wiki`.

#### pattern
La kondiĉo por ŝargendaj dosieroj.
```ts
pattern: '**/*.md',
```
Ĝi celas ĉiujn .md-dosierojn sub `wiki`. MDX (`.mdx`) estas ekskludita, ĉar ĝi signifus konstru-tempan kodplenumon, kaj la CI-kontrolo (`scripts/check-content.mjs`) ankaŭ malakceptas ĝin.

#### generateId
Funkcio, kiu generas unikan ID por ĉiu artikolo. `entry` reprezentas la vojon de la cela dosiero.
```ts
generateId: ({ entry }) => entry.replace(/\.md$/, '')
```
La ID estas la dosiervojo sen ĝia finaĵo (`.md`). Ĉar la dosieruja strukturo kongruas kun la ID, artikoloj povas esti identigitaj per dosiervojo.

### schema
Difinas la specifon de la metadatumoj skribitaj en la frontmatter de vikipaĝoj.
```ts
schema: z.strictObject({
    title: z.string(),
    description: z.string().optional(),
    order: z.number().default(99999999),
    aliases: z.array(z.string()).default([]),
    tags: z.array(tag).default([]).transform((tags) => [...new Set(tags)]),
    date: optionalDate,
    updated: optionalDate,
    draft: z.boolean().default(false),
    showSubpanel: z.boolean().default(true),
    isSubpage: z.boolean().default(false),
    stableId: z.uuid().optional(),
}),
```
`strictObject()` malpermesas nedifinitajn ecojn, kio ebligas kapti tajperarojn.
- `title`: paĝa titolo (ĉeno, deviga)
- `description`: paĝa priskribo (ĉeno, laŭvola)
- `order`: paĝa montroordo (pli malgrandaj nombroj aperas pli alte) (entjero, laŭvola, defaŭlto 99999999)
- `aliases`: paĝaj kromnomoj (tabelo de ĉenoj, laŭvola)
- `tags`: paĝaj etikedoj (senduobligitaj) (tabelo de etikedoj, laŭvola)
- `date`: paĝa kreodato (formato YYYY-MM-DD, laŭvola)
- `updated`: paĝa ĝisdatiga dato (formato YYYY-MM-DD, laŭvola)
- `draft`: malneta flago (true/false, laŭvola, defaŭlto false)
- `showSubpanel`: subpanela montroflago (true/false, laŭvola, defaŭlto true)
- `isSubpage`: subpaĝa flago (true/false, laŭvola, defaŭlto false)
- `stableId`: neŝanĝebla paĝa ID (UUID, laŭvola). Uzata por kunligi komentojn kaj diskuton. Post atribuo ĝi neniam estas ŝanĝata aŭ forigata. Generon faras `npm run assign-stable-ids` / la UUID-kampo de Sveltia, neniam mane (vidu `docs/comments.md` en la deponejo).

## talk
La kolekta difino por diskutpaĝoj (redakta diskuto, [[Diskutpaĝoj]]). Ĝi estas aparta kolekto de artikoloj kaj ne estas inkluzivita en artikol-orientita navigado kiel serĉo, lastaj ĝisdatigoj aŭ la flankbreto.

- La ŝargilo estas `withLinkIndex(glob({ base: './src/content/talk', pattern: '**/*.md', ... }))`, kaj la ID estas la relativa vojo sen la finaĵo. La lingvo estas determinata de la lokiga dosierujo.
- La skemo estas `articleStableId` (la `stableId` de la cela artikolo, UUID, deviga), `draft` (defaŭlto false) kaj `topics` (tabelo de `title` / `resolved` / `posts`). Afiŝoj havas `author` / `date` / `body` (Markdown).
- Neekzistanta `articleStableId` (orfa diskuto) kaj duobliĝoj ene de la sama lingvo estas malakceptataj de `check:content` kaj konstru-tempa validigo ([[Diskuta biblioteko]]).

## collections
Publikigas la difinitan kolekton `wiki` al Astro.
```ts
export const collections = { wiki, talk };
```
