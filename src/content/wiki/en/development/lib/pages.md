---
title: Pages library
description: Development notes on the pages library.
order: 3
aliases: [pages.ts]
tags: [Routing]
date: 2026-10-23
updated: 2026-12-25
stableId: e65c1a5c-6604-4883-808b-fed3c8c08f60
---
`@lib/pages.ts` is a library related to page routing.

## Imports
```ts
import { getCollection, type CollectionEntry } from 'astro:content';
import { defaultLocale } from '@i18n/i18n.config';
import { locales, type Locale } from '@lib/i18n';
import { getLocale, getNormalizedSlug, getParentSlug, normalizeSlugLike } from '@lib/path';
```

## ResolvedWikiPage
The type of page information returned by `resolveWikiPages()`.

```ts
export interface ResolvedWikiPage {
    locale: Locale;
    slug: string;
    page: CollectionEntry<'wiki'>;
    isFallback: boolean;
    fallbackLocale: Locale;
    availableLocales: Locale[];
}
```
- `locale` : page locale
- `slug` : page slug
- `page` : page data
- `isFallback` : whether it is a fallback page
- `fallbackLocale` : locale of the fallback page
- `availableLocales` : list of locales in which the article actually exists

## Fetching and caching published articles
Fetches articles excluding drafts from the `wiki` collection, and caches the result in the production environment.

### published
A variable that stores the result of the article fetching process. It is `undefined` when nothing has been fetched yet.

```ts
let published: Promise<CollectionEntry<'wiki'>[]> | undefined;
```

### load()
A process that fetches only articles that are not drafts from the `wiki` collection.

```ts
const load = () => getCollection('wiki', ({ data }) => !data.draft);
```

### getPublishedWikiPages()
A function that starts the article fetching process. Uses the cache in the production environment.

```ts
export const getPublishedWikiPages = () => 
    import.meta.env.PROD ? (published ??= load()) : load();
```

1. Determines whether this is a production build environment.
2. In a production build environment, if `published` is unset, starts the article fetching process and stores its Promise. If `published` is already set, reuses it.
3. In the development environment, does not use the cache and calls `load()` every time. This is so that stale fetch results do not remain when files change.

## resolveWikiPages()
A function that resolves wiki pages. It collects wiki pages, extracts locales and slugs, detects collisions, and determines fallbacks.

### Organizing articles
#### wikiPages
Collects wiki pages with public settings using the `getCollection()` function.

```ts
const wikiPages = await getPublishedWikiPages();
```

#### pagesBySlugLocale
A Map that groups locale variants of the same article. It has a double key of slug → locale.

```ts
const pagesBySlugLocale = new Map<string, Partial<Record<Locale, CollectionEntry<'wiki'>>>>();
```

#### normalizedIdOwners
A Map for detecting articles whose IDs collide after normalization.
```ts
const normalizedIdOwners = new Map<string, Set<string>>();
```
Stores the normalized ID as the key and the pre-normalization IDs as the value.

### Registering articles
Processes the fetched articles in order and registers them in the two Maps.

1. Gets the locale and slug.
2. Registers the article with the slug as the key.
3. Associates the pre- and post-normalization IDs.

#### locale
The article's locale. Uses the <code>[[path.ts#getLocale|getLocale()]]</code> function.

```ts
const locale = getLocale(page.id);
```

#### normalizedSlug
```ts
const normalizedSlug = getNormalizedSlug(page.id);
if (/[?#%\\]/.test(normalizedSlug)) {
    throw new Error(`[wiki routing] Unsafe characters in slug: ${page.id}`);
}
```

1. Uses the <code>[[path.ts#getNormalizedSlug|getNormalizedSlug()]]</code> function to remove the locale part from the page ID and get the normalized slug.
2. If the slug contains dangerous characters (`?` `#` `%` `\`), throws an error.


#### Registering in pagesBySlugLocale
```ts
if (!pagesBySlugLocale.has(normalizedSlug)) {
    pagesBySlugLocale.set(normalizedSlug, {});
}
pagesBySlugLocale.get(normalizedSlug)![locale] = page;
```
1. If the slug does not exist as a key in `pagesBySlugLocale`, registers an empty object with the slug as the key.
2. Registers the current article in `pagsBySlugLocale` with the slug and locale as keys.

#### Registering in normalizedIdOwners
```ts
const normalizedId = normalizeSlugLike(page.id);
if (!normalizedIdOwners.has(normalizedId)) {
    normalizedIdOwners.set(normalizedId, new Set());
}
normalizedIdOwners.get(normalizedId)!.add(page.id);
```
1. Normalizes the article ID.
2. If the normalized ID does not exist in `normalizedIdOwners`, registers an empty Set with the normalized ID as the key.
3. Adds the pre-normalization ID to the Set.

### Validating subpage parents
```ts
for (const page of wikiPages) {
    if (!page.data.isSubpage) continue;
    // 親はどれかのロケールにあればよい（他ロケールは fallback ページになる）
    if (!pagesBySlugLocale.has(getParentSlug(page.id))) {
        throw new Error(`[wiki routing] Parent page not found for subpage: ${page.id}`);
    }
}
```
1. Checks whether the subpage flag is set. If it is not a subpage, ends this loop iteration and moves to the next.
2. Removes the last level of the ID and normalizes it to get the parent page's slug.
3. If the parent page does not exist in any locale, throws an error (it does not need to be in the same locale, because other locales show a fallback).

### Collision detection
For every normalized ID registered in `normalizedIdOwners`, checks the number of registered pre-normalization IDs. If the count is greater than 1, it is regarded as a collision and an error is thrown.
```ts
for (const [normalizedId, owners] of normalizedIdOwners) {
    if (owners.size > 1) {
        throw new Error(`[wiki routing] Multiple owners for normalized ID "${normalizedId}": ${Array.from(owners).join(', ')}`);
    }
}
```

### Page generation
Combines all slugs and locales registered in `pagesBySlugLocale`, determines fallbacks, and then generates the wiki pages.

#### Fallback handling
Checks whether the page exists, and if it does not, uses the page content of the same slug in another locale as a fallback.

##### isFallback
Checks whether the page actually exists. `true` means it does not exist, `false` means it exists.

```ts
const isFallback = !availablePages[locale];
```
##### Fallback handling
```ts
let page: CollectionEntry<'wiki'>;
let fallbackLocale: Locale;
const ownPage = availablePages[locale];
const defaultPage = availablePages[defaultLocale];
if (ownPage) {
    page = ownPage;
    fallbackLocale = locale;
} else if (defaultPage) {
    page = defaultPage;
    fallbackLocale = defaultLocale;
} else {
    const firstPage = locales.map((loc) => availablePages[loc]).find(
        (p): p is CollectionEntry<'wiki'> => p !== undefined
    );
    if (!firstPage) {
        throw new Error(`[wiki routing] No page found for slug "${slug}"`);
    }
    page = firstPage;
    fallbackLocale = getLocale(page.id);
}
```
Determined with the following priority.
1. The original locale
2. The default locale (`defaultLocale`)
3. The first locale in `locales` array order in which the article exists

- If the page does not exist, the `isFallback` flag becomes `true`.
- `fallbackLocale` is the locale of the article actually displayed.
- If the page does not exist in any locale, an error is thrown.

#### Page generation
If the page cannot be obtained in any locale, an error is thrown inside the fallback handling above.


```ts
resolved.push({
    locale,
    slug,
    page,
    isFallback,
    fallbackLocale,
    availableLocales: locales.filter((l) => availablePages[l])
});
```
Outputs the final page information.

### Output
```ts
return resolved;
```
Returns the `resolved` array.

## getUniquePagesByLocale()
A function that consolidates articles with the same slug into one, preferring the specified language.
- Compares pages with the same slug in the order of the specified locale, the default locale, and the other locales (in `locales` array order), and stores and returns the one with the highest priority.

### proority
A variable representing the priority of locales. Assigns 0 to the locale specified by the argument, 1 to the default locale, and numbers from 2 onward in `locales` registration order to the other locales.
```ts
const priority = (l: Locale) =>
    l === locale
        ? 0
        : l === defaultLocale
            ? 1
            : 2 + locales.indexOf(l);
```

### best
A variable that stores, for each slug, the article in the locale with the highest priority.

```ts
const best = new Map<string, CollectionEntry<'wiki'>>();
```

### Processing articles
Processes all target pages.
```ts
for (const page of pages) {
    const key = getNormalizedSlug(page.id);
    const current = best.get(key);
    if (!current || priority(getLocale(page.id)) < priority(getLocale(current.id))) {
        best.set(key, page);
    }
}
```
1. Gets the normalized slug and checks whether a key for the same slug is registered.
2. If no other article with the same slug is registered, or the registered article's priority is lower than the current article's priority, updates `best` to the current article.

### Returning the result
Gets the values registered in the `best` Map, converts them to an array, and returns it.
```ts
return [...best.values()];
```

## findPageBySlug()
A function that searches for the wiki article corresponding to the specified slug and locale.

```ts
export async function findPageBySlug(slug: string, locale: Locale) {
    const pages = await getPublishedWikiPages();
    return getUniquePagesByLocale(pages, locale).find((p) => getNormalizedSlug(p.id) === slug);
}
```
1. Gets the published articles.
2. Prefers the specified locale and narrows the slug down to one locale.
3. Searches for and returns the article whose slug matches. If it does not exist, the result is `undefined`.
## getCategoryId()
A function that returns the page ID used for category derivation. Subpages use the parent page's ID (recursing if the parent is also a subpage). The categories in the category display, the search index, and the graph data are derived from the result of this function, not from the page ID itself.

```ts
export function getCategoryId(page: CollectionEntry<'wiki'>, pages: CollectionEntry<'wiki'>[]): string
```

## getSubpages()
A function that returns the immediate subpages in `order` → title order. Used in the subpage list in [[Main content]].

```ts
export function getSubpages(parentId: string, pages: CollectionEntry<'wiki'>[], locale: Locale): CollectionEntry<'wiki'>[]
```
