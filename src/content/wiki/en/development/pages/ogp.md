---
title: OGP images
description: Development notes on the OGP endpoint.
order: 2
aliases: [...slug.png.ts]
tags: [OGP]
date: 2026-10-20
updated: 2026-12-25
stableId: 456bf1cf-a8a5-4cca-9fcf-7e051045948e
---
`./src/pages/[locale]/og/[...slug].png.ts` is the endpoint that serves OGP images.

## Imports
```ts
import type { APIRoute, GetStaticPaths } from 'astro';
import { resolveWikiPages } from '@lib/pages';
import { getTranslatedCategory } from '@lib/category';
import { renderOgImage } from '@lib/og-image';
import { t, locales } from '@lib/i18n';
```

## getStaticPaths()
This function generates the URLs for OGP images. It must output `locale` and `slug`.

### OGP images for wiki pages
```ts
const resolvedPages = await resolveWikiPages();
const wikiPaths = resolvedPages.map(({ locale, slug, page }) => {
    const category = getTranslatedCategory(getCategoryId(page, pages), locale);
    return {
        params: {
            locale,
            slug: slug === '' ? 'wiki' : `wiki/${slug}`,
        },
        props: {
            title: page.data.title,
            description: page.data.description,
            category,
            siteName: t('site.title', locale),
        },
    };
});
```
1. It gets the list of wiki pages with <code>[[pages.ts#resolveWikiPages|resolveWikiPages()]]</code>.
2. It extracts `locale`, `slug`, and `page` for each page.
3. It gets the category with <code>[[category.ts#getTranslatedCategory|getTranslatedCategory()]]</code>.
4. It defines the dynamic URL parameters. `wiki` is prepended to `slug`.
5. It sets the information needed for image generation as `props`.

### OGP images for non-wiki pages
For pages other than wiki pages, a common OGP image per locale is used. Talk pages ([[Talk pages]]), however, point to the same OGP image URL as the corresponding wiki page (the `ogSlug` decision in the [[Main layout]]). No talk-specific image is generated.
```ts
const indexPaths = locales.map((locale) => ({
    params: {
        locale,
        slug: 'index',
    },
    props: {
        title: t('site.title', locale),
        description: t('site.description', locale),
        category: undefined,
        siteName: t('site.title', locale),
    },
}));
```
1. For each locale, it specifies a path with `slug` set to `index` as the OGP image.
2. It sets the site-wide site name and description as `props`.

### Combining and returning the routes
```ts
return [...wikiPaths, ...indexPaths];
```
It combines both routes and returns them.

## GET
This is the processing when an actual HTTP request is received.
```ts
export const GET: APIRoute = async ({ props }) => {
    const { title, description, category, siteName } = props as { title: string; description?: string; category?: string; siteName: string; };
    const png = await renderOgImage({ title, description, category, siteName });
    return new Response(new Uint8Array(png), {
        headers: { 'Content-Type': 'image/png' },
    });
};
```
1. It extracts `props`, with a type assertion as well.
2. It generates a PNG image with <code>[[og-image.ts#renderOgImage|renderOgImage()]]</code>.
3. It tells the HTTP response header that the content is a PNG image.
