---
title: Voja biblioteko
description: Disvolvigaj notoj pri la voja biblioteko.
order: 2
aliases: [path.ts]
tags: [Vojo, Itineroj]
date: 2026-10-23
updated: 2026-12-25
stableId: 607e6174-8546-460b-81de-d6443ba727bd
---
`@lib/path.ts` estas voj-rilata biblioteko.

## Importoj kaj reeksportoj
```ts
import { isLocale, type Locale } from '@lib/i18n';
import { normalizeSlugLike } from '@lib/slug-core';
export { normalizeSlugLike }
```
La funkcio <code>[[slug-core.ts#normalizeSlugLike|normalizeSlugLike()]]</code> ankaŭ estas elmontrita el ĉi tiu dosiero.

## removeTrailingSlash()
Funkcio, kiu forigas unu finan oblikvon el vojo.
```ts
export function removeTrailingSlash(path: string): string {
    return path.replace(/\/$/, '');
}
```

## ensureTrailingSlash()
Funkcio, kiu aldonas oblikvon, se la vojo ne havas finan oblikvon, kaj redonas ĝin. Se fina oblikvo jam ekzistas, redonas la vojon senŝanĝe.
```ts
export function ensureTrailingSlash(path: string): string {
    return path.endsWith('/') ? path : `${path}/`;
}
```

## getLocale()
Funkcio, kiu akiras la lokaĵon el paĝa ID. Redonas la unuan elementon de la ID kiel lokaĵon.
```ts
export function getLocale(pageId: string): Locale {
    const parts = pageId.split('/');
    if (isLocale(parts[0])) {
        return parts[0] as Locale;
    }
    throw new Error(`[Invalid id format] ${pageId}`);
}
```
- Kontrolas validecon per la funkcio <code>[[i18n.ts#isLocale|isLocale()]]</code>, kaj ĵetas eraron, se ĝi ne estas valida.

## getRawSlug()
Funkcio, kiu akiras la krudan slug el paĝa ID. Redonas la ID sen la komenca lokaĵa parto.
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
Funkcio, kiu akiras la normigitan slug el paĝa ID. Aplikas normigon per la funkcio <code>[[slug-core.ts#normalizeSlugLike|normalizeSlugLike()]]</code> al la slug akirita per `getRawSlug()`.
```ts
export function getNormalizedSlug(pageId: string): string {
    const rawSlug = getRawSlug(pageId);
    return normalizeSlugLike(rawSlug);
}
```

## getParentSlug()
Funkcio, kiu akiras la normigitan slug de la gepatra paĝo el paĝa ID. Uzata por determino de gepatro de subpaĝo ([[pages.ts]]).

## getBaseUrl()
Funkcio, kiu akiras la bazan URL de la retejo.
- Akiras `BASE_URL` el la mediovariabloj kaj redonas ĝin kun la fina oblikvo certigita per `ensureTrailingSlash()`.
```ts
export function getBaseUrl(): string {
    return ensureTrailingSlash(import.meta.env.BASE_URL);
}
```

## getLocaleBaseUrl()
Funkcio, kiu akiras la lokaĵan bazan URL.
- Redonas URL kun la lokaĵo aldonita post la baza URL.
```ts
export function getLocaleBaseUrl(locale: Locale): string {
    return ensureTrailingSlash(`${getBaseUrl()}${locale}`);
}
```

## getLocalePathUrl()
Funkcio, kiu redonas URL kun arbitra vojo aldonita al la lokaĵa baza URL.
```ts
export function getLocalePathUrl(locale: Locale, path: string): string {
    return ensureTrailingSlash(`${getLocaleBaseUrl(locale)}${path.replace(/^\/+/, '')}`);
}
```

## getWikiBaseUrl()
Funkcio, kiu akiras la vikian bazan URL.
- Redonas URL kun `wiki` aldonita post la lokaĵa baza URL.
```ts
export function getWikiBaseUrl(locale: Locale): string {
    return ensureTrailingSlash(`${getLocaleBaseUrl(locale)}wiki`);
}
```

## getWikiUrl()
Funkcio, kiu akiras la URL de vikipaĝo el paĝa ID.
- Se lokaĵo estas specifita, redonas URL, en kiu nur la lokaĵa parto de la URL estas la specifita lokaĵo.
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
Funkcio, kiu akiras la URL de diskutpaĝo (redakta diskuto, [[Diskutpaĝoj]]) el artikola slug. La diskuta URL sekvas la nunan slug de la artikolo (la mapigado mem estas per `stableId`). Slug enhavanta danĝerajn signojn kaŭzas escepton, kaj kodigado estas farita laŭ segmento.

```ts
export function getTalkUrl(locale: Locale, slug: string): string
```

## getTagUrl()
Funkcio, kiu akiras la URL de etikeda paĝo. La etikeda nomo estas kodigita por la URL.
```ts
export function getTagUrl(locale: Locale, tag: string): string {
    return getLocalePathUrl(locale, `tag/${encodeURIComponent(tag)}`);
}
```

## getCategoryUrl()
Funkcio, kiu akiras la URL de kategoria paĝo.
- Ĉar kategorioj havas hierarkian strukturon, kodigado estas farita laŭ nivelo, por ke la `/` apartiganta nivelojn ne estu kaptita en la kodigado.
```ts
export function getCategoryUrl(locale: Locale, category: string): string {
    const encoded = category.split('/').filter(Boolean).map(encodeURIComponent).join('/');
    return getLocalePathUrl(locale, `category/${encoded}`);
}
```

## getCurrentPath()
Funkcio, kiu akiras la vojnomon de URL-objekto. Ĝi ĉefe supozas transdonon de `Astro.url` por akiri la nunan vojon.
```ts
export function getCurrentPath(url: URL): string {
    return ensureTrailingSlash(url.pathname);
}
```

## decodePath()
Funkcio, kiu malkodigas kodigitan URL-vojon. Ĵetas eraron, se malkodigado malsukcesas. Fina `/` ankaŭ estas certigita.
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
Funkcio, kiu determinas, ĉu la nuna vojo estas aktiva por la specifita slug. Ĉefe uzata por indiki la nunan pozicion en navigado.
- Kun la parametro `exact` agordita al `true`, ĝi kontrolas ekzaktan kongruon; kun `false` aŭ nespecifita, ĝi kontrolas, ĉu la nuna vojo komenciĝas per la cela slug.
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
1. Kontrolas, ĉu `targetSlug` komenciĝas per `/`.
2. Akiras la bazan URL.
3. Malkodigas la URL-kodigadon de la nuna vojo kaj certigas finan `/`.
4. Se la nuna vojo komenciĝas per la baza URL de la retejo, forigas tiun parton. Alie, uzas ĝin senŝanĝe.
5. Dividas la vojon per `/`, konservante la unuan elementon en `maybeLocale` kaj la reston en `rest`.
6. Kontrolas `maybeLocale` per `isLocale()`; se ĝi estas lokaĵo, forigas ĝin kaj normigas. Se ĝi ne estas lokaĵo, normigas la tuton senŝanĝe.
7. Se `exact` estas `true` aŭ `targetSlug` estas `/`, kontrolas ekzaktan kongruon.
8. Alie, kontrolas, ĉu ĝi estas sube. Por eviti neintencitajn partajn kongruojn, ĝi kontrolas ekzaktan kongruon aŭ kongruon inkluzivantan la apartigilon.
