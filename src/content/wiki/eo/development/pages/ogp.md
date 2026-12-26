---
title: OGP-bildoj
description: Disvolvigaj notoj pri la OGP-finpunkto.
order: 2
aliases: [...slug.png.ts]
tags: [OGP]
date: 2026-10-20
updated: 2026-12-25
stableId: 456bf1cf-a8a5-4cca-9fcf-7e051045948e
---
`./src/pages/[locale]/og/[...slug].png.ts` estas la finpunkto, kiu liveras OGP-bildojn.

## Importoj
```ts
import type { APIRoute, GetStaticPaths } from 'astro';
import { resolveWikiPages } from '@lib/pages';
import { getTranslatedCategory } from '@lib/category';
import { renderOgImage } from '@lib/og-image';
import { t, locales } from '@lib/i18n';
```

## getStaticPaths()
Ĉi tiu funkcio generas la URL-ojn por OGP-bildoj. Ĝi devas eligi `locale` kaj `slug`.

### OGP-bildoj por vikipaĝoj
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
1. Ĝi prenas la liston de vikipaĝoj per <code>[[pages.ts#resolveWikiPages|resolveWikiPages()]]</code>.
2. Ĝi elprenas `locale`, `slug` kaj `page` por ĉiu paĝo.
3. Ĝi prenas la kategorion per <code>[[category.ts#getTranslatedCategory|getTranslatedCategory()]]</code>.
4. Ĝi difinas la dinamikajn URL-parametrojn. `wiki` estas antaŭmetita al `slug`.
5. Ĝi metas la informojn necesajn por bildgenerado kiel `props`.

### OGP-bildoj por ne-vikipaĝoj
Por paĝoj aliaj ol vikipaĝoj estas uzata komuna OGP-bildo por ĉiu lokaĵo. Diskutpaĝoj ([[Diskutpaĝoj]]) tamen indikas la saman OGP-bildan URL kiel la responda vikipaĝo (la decido pri `ogSlug` en la [[Ĉefa aranĝo]]). Neniu diskuto-specifa bildo estas generata.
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
1. Por ĉiu lokaĵo ĝi specifas vojon kun `slug` metita al `index` kiel la OGP-bildon.
2. Ĝi metas la tutretejajn retejnomon kaj priskribon kiel `props`.

### Kunigo kaj redono de la itineroj
```ts
return [...wikiPaths, ...indexPaths];
```
Ĝi kunigas ambaŭ itinerojn kaj redonas ilin.

## GET
Ĉi tio estas la prilaboro, kiam vera HTTP-peto estas ricevata.
```ts
export const GET: APIRoute = async ({ props }) => {
    const { title, description, category, siteName } = props as { title: string; description?: string; category?: string; siteName: string; };
    const png = await renderOgImage({ title, description, category, siteName });
    return new Response(new Uint8Array(png), {
        headers: { 'Content-Type': 'image/png' },
    });
};
```
1. Ĝi elprenas `props`, ankaŭ kun tipa aserto.
2. Ĝi generas PNG-bildon per <code>[[og-image.ts#renderOgImage|renderOgImage()]]</code>.
3. Ĝi diras al la HTTP-respondkaplinio, ke la enhavo estas PNG-bildo.
