---
title: Path library
description: Development notes on the path library.
order: 2
aliases: [path.ts]
tags: [Path, Routing]
date: 2026-10-23
updated: 2026-12-25
stableId: 607e6174-8546-460b-81de-d6443ba727bd
---
`@lib/path.ts` is a path-related library.

## Imports and re-exports
```ts
import { isLocale, type Locale } from '@lib/i18n';
import { normalizeSlugLike } from '@lib/slug-core';
export { normalizeSlugLike }
```
The <code>[[slug-core.ts#normalizeSlugLike|normalizeSlugLike()]]</code> function is also exposed from this file.

## removeTrailingSlash()
A function that removes one trailing slash from a path.
```ts
export function removeTrailingSlash(path: string): string {
    return path.replace(/\/$/, '');
}
```

## ensureTrailingSlash()
A function that adds a slash if the path has no trailing slash, and returns it. If there is already a trailing slash, returns the path as-is.
```ts
export function ensureTrailingSlash(path: string): string {
    return path.endsWith('/') ? path : `${path}/`;
}
```

## getLocale()
A function that gets the locale from a page ID. Returns the first element of the ID as the locale.
```ts
export function getLocale(pageId: string): Locale {
    const parts = pageId.split('/');
    if (isLocale(parts[0])) {
        return parts[0] as Locale;
    }
    throw new Error(`[Invalid id format] ${pageId}`);
}
```
- Checks validity with the <code>[[i18n.ts#isLocale|isLocale()]]</code> function, and throws an error if it is not valid.

## getRawSlug()
A function that gets the raw slug from a page ID. Returns the ID with the leading locale part removed.
```ts
export function getRawSlug(pageId: string): string {
    const parts = pageId.split('/');
    if (isLocale(parts[0])) {
        return parts.slice(1).join('/');
    }
    throw new Error(`[Invalid id format] ${pageId}`);
}
```

## getNormalizedSlug()
A function that gets the normalized slug from a page ID. Applies normalization with the <code>[[slug-core.ts#normalizeSlugLike|normalizeSlugLike()]]</code> function to the slug obtained with `getRawSlug()`.
```ts
export function getNormalizedSlug(pageId: string): string {
    const rawSlug = getRawSlug(pageId);
    return normalizeSlugLike(rawSlug);
}
```

## getParentSlug()
A function that gets the normalized slug of the parent page from a page ID. Used for subpage parent determination ([[pages.ts]]).

## getBaseUrl()
A function that gets the site's base URL.
- Gets `BASE_URL` from the environment variables and returns it with the trailing slash ensured by `ensureTrailingSlash()`.
```ts
export function getBaseUrl(): string {
    return ensureTrailingSlash(import.meta.env.BASE_URL);
}
```

## getLocaleBaseUrl()
A function that gets the locale base URL.
- Returns a URL with the locale appended after the base URL.
```ts
export function getLocaleBaseUrl(locale: Locale): string {
    return ensureTrailingSlash(`${getBaseUrl()}${locale}`);
}
```

## getLocalePathUrl()
A function that returns a URL with an arbitrary path appended to the locale base URL.
```ts
export function getLocalePathUrl(locale: Locale, path: string): string {
    return ensureTrailingSlash(`${getLocaleBaseUrl(locale)}${path.replace(/^\/+/, '')}`);
}
```

## getWikiBaseUrl()
A function that gets the wiki base URL.
- Returns a URL with `wiki` appended after the locale base URL.
```ts
export function getWikiBaseUrl(locale: Locale): string {
    return ensureTrailingSlash(`${getLocaleBaseUrl(locale)}wiki`);
}
```

## getWikiUrl()
A function that gets the URL of a wiki page from a page ID.
- If a locale is specified, returns a URL in which only the locale part of the URL is the specified locale.
```ts
export function getWikiUrl(pageId: string, locale: Locale = getLocale(pageId)): string {
    const slug = getNormalizedSlug(pageId);
    if (/[?#%\\]/.test(slug)) {
        throw new Error(`[wiki routing] Unsafe characters in slug: ${pageId}`);
    }
    const encoded = slug.split('/').filter(Boolean).map(encodeURIComponent).join('/');
    return ensureTrailingSlash(`${getWikiBaseUrl(locale)}${encoded}`);
}
```

## getTalkUrl()
A function that gets the URL of a talk page (editing discussion, [[Talk pages]]) from an article slug. The talk URL follows the article's current slug (the mapping itself is by `stableId`). A slug containing dangerous characters causes an exception, and encoding is done per segment.

```ts
export function getTalkUrl(locale: Locale, slug: string): string
```

## getTagUrl()
A function that gets the URL of a tag page. The tag name is encoded for the URL.
```ts
export function getTagUrl(locale: Locale, tag: string): string {
    return getLocalePathUrl(locale, `tag/${encodeURIComponent(tag)}`);
}
```

## getCategoryUrl()
A function that gets the URL of a category page.
- Since categories have a hierarchical structure, encoding is done per level so that the `/` separating levels is not caught up in the encoding.
```ts
export function getCategoryUrl(locale: Locale, category: string): string {
    const encoded = category.split('/').filter(Boolean).map(encodeURIComponent).join('/');
    return getLocalePathUrl(locale, `category/${encoded}`);
}
```

## getCurrentPath()
A function that gets the pathname of a URL object. It mainly assumes passing `Astro.url` to get the current path.
```ts
export function getCurrentPath(url: URL): string {
    return ensureTrailingSlash(url.pathname);
}
```

## decodePath()
A function that decodes an encoded URL path. Throws an error if decoding fails. A trailing `/` is also ensured.
```ts
export function decodePath(path: string): string {
    try {
        return ensureTrailingSlash(decodeURIComponent(path));
    } catch {
        throw new Error(`[path] Failed to decode path: ${path}`);
    }
}
```

## isPathActive()
A function that determines whether the current path is active for the specified slug. Mainly used to indicate the current position in navigation.
- With the `exact` parameter set to `true`, it checks for an exact match; with `false` or unspecified, it checks whether the current path starts with the target slug.
```ts
export function isPathActive(targetSlug: string, currentPath: string, exact = false): boolean {
    if (!targetSlug.startsWith('/')) {
        throw new Error(`[path] targetSlug must start with '/': ${targetSlug}`);
    }
    const base = getBaseUrl();
    const decodedCurrentPath = decodePath(currentPath);
    const relativePath = decodedCurrentPath.startsWith(base)
        ? decodedCurrentPath.slice(base.length)
        : decodedCurrentPath;
    const [maybeLocale, ...rest] = relativePath.split('/');
    const currentSlug = isLocale(maybeLocale)
        ? `/${normalizeSlugLike(removeTrailingSlash(rest.join('/')))}`
        : `/${normalizeSlugLike(removeTrailingSlash(relativePath))}`;
    if (exact || targetSlug === '/') {
        return currentSlug === targetSlug;
    }
    return currentSlug === targetSlug || currentSlug.startsWith(`${targetSlug}/`);
}
```
1. Checks whether `targetSlug` starts with `/`.
2. Gets the base URL.
3. Decodes the URL encoding of the current path and ensures a trailing `/`.
4. If the current path starts with the site's base URL, removes that part. Otherwise, uses it as-is.
5. Splits the path by `/`, storing the first element in `maybeLocale` and the rest in `rest`.
6. Checks `maybeLocale` with `isLocale()`; if it is a locale, removes it and normalizes. If it is not a locale, normalizes the whole thing as-is.
7. If `exact` is `true` or `targetSlug` is `/`, checks for an exact match.
8. Otherwise, checks whether it is underneath. To avoid unintended partial matches, it checks for an exact match or a match including the separator.
