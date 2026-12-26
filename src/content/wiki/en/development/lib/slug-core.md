---
title: Slug core library
description: Development notes on the slug library.
order: 4
aliases: [slug-core.ts]
tags: [Slug]
date: 2026-11-27
updated: 2026-12-07
stableId: 4de91f74-877b-41ff-8647-4d83d050e14f
---
`@lib/slug-core.ts` is the core library related to slugs.

## slugify()
A function that converts text into a slug.
```ts
export function slugify(text: string): string {
    return text
        .normalize('NFKC')
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '-');
}
```
1. Normalizes with NFKC.
2. Removes leading and trailing whitespace.
3. Converts letters to lowercase.
4. Converts whitespace to `-`.

## normalizeSlugLike()
A function that normalizes a slug.
```ts
export function normalizeSlugLike(rawSlug: string): string {
    const normalized = slugify(rawSlug);
    return normalized === 'index'
        ? ''
        : normalized.replace(/\/index$/, '');
}
```
1. Runs `slugify()` to obtain the slug.
2. If the whole result is `index`, returns the empty string.
3. If there is a trailing `/index`, removes it and returns the rest. Otherwise returns it as-is.

## routeSlug()
Slug conversion for route parameters. Used for routes with a suffix.
```ts
export function routeSlug(slug: string, emptyAs: string): string {
    return slug === '' ? emptyAs : slug;
}
```
1. For an empty slug (the home page), returns the substitute name `emptyAs`.
2. Otherwise returns the slug as-is.

In suffixed routes such as `[...slug].json`, path generation breaks if the parameter is `undefined` or the empty string. The graph API ([[api]]) calls `routeSlug(n.id, 'index')` and outputs the home page node as `index`. When adding a new suffixed route, replace the empty slug with a substitute name using this function.

## optionalRouteSlug()
Slug conversion for route parameters. Used for routes where the parameter can be omitted.
```ts
export function optionalRouteSlug(slug: string): string | undefined {
    return slug === '' ? undefined : slug;
}
```
1. For an empty slug, returns `undefined` (parameter omitted).
2. Otherwise returns the slug as-is.

For `[...slug]` routes without a suffix (wiki pages), treating the empty slug as omitted is the correct form.

## prefixedRouteSlug()
Slug conversion for route parameters with a prefix.
```ts
export function prefixedRouteSlug(prefix: string, slug: string): string {
    return slug === '' ? prefix : `${prefix}/${slug}`;
}
```
1. For an empty slug, returns only the prefix.
2. Otherwise returns `prefix/slug`.

The OG image route calls `prefixedRouteSlug('wiki', slug)` and outputs the home page as `wiki`.

How the empty slug is handled is determined by the shape of the route. Use [[slug-core.ts#routeSlug|routeSlug()]] for suffixed routes, [[slug-core.ts#optionalRouteSlug|optionalRouteSlug()]] for omittable ones, and [[slug-core.ts#prefixedRouteSlug|prefixedRouteSlug()]] for prefixed ones. This rule is pinned down in [[Tests]].
