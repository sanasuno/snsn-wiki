---
title: Wiki page
description: Development notes on wiki page routing.
order: 1
tags: [Wiki pages]
date: 2026-10-20
updated: 2026-12-25
stableId: ad3e3e46-107c-4407-a4c8-7825f984de96
---
`./src/pages/[locale]/wiki/[...slug].astro` is the file for displaying wiki pages through dynamic routing. It determines the page URL and layout.

## Imports

```ts
import { render, type CollectionEntry } from 'astro:content';
import { locales, type Locale } from '@lib/i18n';
import { resolveWikiPages } from '@lib/pages';
import { getWikiBaseUrl, getWikiUrl, ensureTrailingSlash } from '@lib/path';
import { optionalRouteSlug } from '@lib/slug-core';
import MainLayout from '@layouts/MainLayout.astro';
```

## Props
This is the interface that defines the properties this component receives.

```ts
interface Props {
    page: CollectionEntry<'wiki'>;
    locale: Locale;
    slug: string;
    isFallback: boolean;
    fallbackLocale: Locale;
    availableLocales: Locale[];
}
```

- `page`: the wiki page to display
- `locale`: the page's locale
- `slug`: the article path in the URL
- `isFallback`: whether it is an article in an alternate language
- `fallbackLocale`: the source language of the alternate article
- `availableLocales`: the list of languages in which the article is available

## getStaticPaths()
This function generates the URLs needed for dynamic routing and passes the corresponding page data to Astro.

```ts
export async function getStaticPaths() {
    const resolvedPages = await resolveWikiPages();
    return resolvedPages.map(({ locale, slug, page, isFallback, fallbackLocale, availableLocales }) => ({
        params: {
            locale,
            slug: optionalRouteSlug(slug),
        },
        props: { page, locale, slug, isFallback, fallbackLocale, availableLocales },
    }));
}
```

1. It resolves pages using <code>[[pages.ts#resolveWikiPages|resolveWikiPages]]</code>.
2. It converts each element of `resolvedPages` into `params` and `props` using `map()`.

### params
These are the parameters of the URL to generate. Here, two are needed: `locale` (the locale part) and `slug` (the slug part).
- If `slug` is the empty string, setting it to `undefind` represents the wiki top page.

### props
This is the information that determines the page content. It is passed to the layout component for use.

## Astro.props
It receives the `props` passed by `getStaticPaths()`.

```ts
const { page, locale, slug, isFallback, fallbackLocale, availableLocales } = Astro.props;
```

## Alternate links
This defines variables related to alternate links to pages in other locales.

### toLink
This function returns link information to the wiki page in the locale received as an argument. It returns the locale (`locale`) and URL (`href`).

```ts
const toLink = (loc: Locale) => ({
    locale: loc,
    href: ensureTrailingSlash(`${getWikiBaseUrl(loc)}${slug}`)
});
```

### alternateLinks
For the locales where an article corresponding to the current article exists (`availableLocales`), it generates links to those articles.

```ts
const alternateLinks = availableLocales.map(toLink);
```

### switchLinks
For all locales available on the site, it generates links corresponding to the current article. These are used as language-switching options.

```ts
const switchLinks = locales.map(toLink);
```

### canonicalHref
This is the canonical URL of the current article. When displaying in an alternate language, it sets the URL of the article in the source locale.

```ts
const canonicalHref = getWikiUrl(page.id, (isFallback ? fallbackLocale : locale));
```

## Rendering
It renders using the `render()` function. It obtains both `Content` (the body) and `headings` (heading information).

```ts
const { Content, headings } = await render(page);
```

## Passing to the layout
It passes the page information to the layout component [[MainLayout]].

```astro
<MainLayout
    title={page.data.title}
    description={page.data.description}
    locale={locale}
    alternateLinks={alternateLinks}
    type='wiki'
    isFallback={isFallback}
    fallbackLocale={fallbackLocale}
    switchLinks={switchLinks}
    canonicalHref={canonicalHref}
    tags={page.data.tags}
    date={page.data.date}
    updated={page.data.updated}
    id={page.id}
    isSubpage={page.data.isSubpage}
    showSubpanel={page.data.showSubpanel}
    stableId={page.data.stableId}
    headings={headings}
>
    <Content />
</MainLayout>
```
