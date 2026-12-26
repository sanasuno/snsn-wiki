---
title: Slug-kerna biblioteko
description: Disvolvigaj notoj pri la slug-biblioteko.
order: 4
aliases: [slug-core.ts]
tags: [Slug]
date: 2026-11-27
updated: 2026-12-07
stableId: 4de91f74-877b-41ff-8647-4d83d050e14f
---
`@lib/slug-core.ts` estas la kerna biblioteko rilata al slug-oj.

## slugify()
Funkcio, kiu transformas tekston en slug-on.
```ts
export function slugify(text: string): string {
    return text
        .normalize('NFKC')
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '-');
}
```
1. Normaligas per NFKC.
2. Forigas komencajn kaj finajn blankspacojn.
3. Transformas literojn al minusklaj.
4. Transformas blankspacojn al `-`.

## normalizeSlugLike()
Funkcio, kiu normaligas slug-on.
```ts
export function normalizeSlugLike(rawSlug: string): string {
    const normalized = slugify(rawSlug);
    return normalized === 'index'
        ? ''
        : normalized.replace(/\/index$/, '');
}
```
1. Rulas `slugify()` por akiri la slug-on.
2. Se la tuta rezulto estas `index`, redonas la malplenan ĉenon.
3. Se estas fina `/index`, forigas ĝin kaj redonas la reston. Alie redonas ĝin tian, kia ĝi estas.

## routeSlug()
Slug-transformo por itineraj parametroj. Uzata por itineroj kun sufikso.
```ts
export function routeSlug(slug: string, emptyAs: string): string {
    return slug === '' ? emptyAs : slug;
}
```
1. Por malplena slug (la hejmpaĝo), redonas la anstataŭan nomon `emptyAs`.
2. Alie redonas la slug-on tian, kia ĝi estas.

En sufikshavaj itineroj kiel `[...slug].json`, la vojgenerado rompiĝas, se la parametro estas `undefined` aŭ la malplena ĉeno. La grafika API ([[api]]) vokas `routeSlug(n.id, 'index')` kaj eldonas la nodon de la hejmpaĝo kiel `index`. Kiam vi aldonas novan sufikshavan itineron, anstataŭigu la malplenan slug-on per anstataŭa nomo uzante ĉi tiun funkcion.

## optionalRouteSlug()
Slug-transformo por itineraj parametroj. Uzata por itineroj, kie la parametro povas esti preterlasita.
```ts
export function optionalRouteSlug(slug: string): string | undefined {
    return slug === '' ? undefined : slug;
}
```
1. Por malplena slug, redonas `undefined` (parametro preterlasita).
2. Alie redonas la slug-on tian, kia ĝi estas.

Por itineroj `[...slug]` sen sufikso (vikipaĝoj), trakti la malplenan slug-on kiel preterlasitan estas la ĝusta formo.

## prefixedRouteSlug()
Slug-transformo por itineraj parametroj kun prefikso.
```ts
export function prefixedRouteSlug(prefix: string, slug: string): string {
    return slug === '' ? prefix : `${prefix}/${slug}`;
}
```
1. Por malplena slug, redonas nur la prefikson.
2. Alie redonas `prefikso/slug`.

La itinero de OG-bildoj vokas `prefixedRouteSlug('wiki', slug)` kaj eldonas la hejmpaĝon kiel `wiki`.

Kiel la malplena slug estas traktata, estas determinita de la formo de la itinero. Uzu [[slug-core.ts#routeSlug|routeSlug()]] por sufikshavaj itineroj, [[slug-core.ts#optionalRouteSlug|optionalRouteSlug()]] por preterlaseblaj, kaj [[slug-core.ts#prefixedRouteSlug|prefixedRouteSlug()]] por prefikshavaj. Ĉi tiu regulo estas fiksita en [[Testoj]].
