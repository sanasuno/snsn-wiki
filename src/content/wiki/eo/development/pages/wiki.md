---
title: Vikipaĝo
description: Disvolvigaj notoj pri la itineroj de la vikipaĝo.
order: 1
tags: [Vikipaĝoj]
date: 2026-10-20
updated: 2026-12-25
stableId: ad3e3e46-107c-4407-a4c8-7825f984de96
---
`./src/pages/[locale]/wiki/[...slug].astro` estas la dosiero por montri vikipaĝojn per dinamika itinerado. Ĝi determinas la paĝan URL kaj aranĝon.

## Importoj

```ts
import { render, type CollectionEntry } from 'astro:content';
import { locales, type Locale } from '@lib/i18n';
import { resolveWikiPages } from '@lib/pages';
import { getWikiBaseUrl, getWikiUrl, ensureTrailingSlash } from '@lib/path';
import { optionalRouteSlug } from '@lib/slug-core';
import MainLayout from '@layouts/MainLayout.astro';
```

## Props
Ĉi tio estas la interfaco, kiu difinas la ecojn, kiujn ĉi tiu komponanto ricevas.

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

- `page`: la vikipaĝo montrenda
- `locale`: la lokaĵo de la paĝo
- `slug`: la artikola vojo en la URL
- `isFallback`: ĉu ĝi estas artikolo en alternativa lingvo
- `fallbackLocale`: la fonta lingvo de la alternativa artikolo
- `availableLocales`: la listo de lingvoj, en kiuj la artikolo estas havebla

## getStaticPaths()
Ĉi tiu funkcio generas la URL-ojn necesajn por dinamika itinerado kaj transdonas la respondajn paĝajn datumojn al Astro.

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

1. Ĝi solvas paĝojn per <code>[[pages.ts#resolveWikiPages|resolveWikiPages]]</code>.
2. Ĝi konvertas ĉiun elementon de `resolvedPages` al `params` kaj `props` per `map()`.

### params
Ĉi tiuj estas la parametroj de la URL generenda. Ĉi tie du necesas: `locale` (la lokaĵa parto) kaj `slug` (la slug-parto).
- Se `slug` estas la malplena ĉeno, meti ĝin al `undefind` reprezentas la vikian ĉefpaĝon.

### props
Ĉi tio estas la informo, kiu determinas la paĝan enhavon. Ĝi estas transdonata al la aranĝa komponanto por uzo.

## Astro.props
Ĝi ricevas la `props` transdonitajn de `getStaticPaths()`.

```ts
const { page, locale, slug, isFallback, fallbackLocale, availableLocales } = Astro.props;
```

## Alternativaj ligiloj
Ĉi tio difinas variablojn rilatajn al alternativaj ligiloj al paĝoj en aliaj lokaĵoj.

### toLink
Ĉi tiu funkcio redonas ligilan informon al la vikipaĝo en la lokaĵo ricevita kiel argumento. Ĝi redonas la lokaĵon (`locale`) kaj URL (`href`).

```ts
const toLink = (loc: Locale) => ({
    locale: loc,
    href: ensureTrailingSlash(`${getWikiBaseUrl(loc)}${slug}`)
});
```

### alternateLinks
Por la lokaĵoj, kie artikolo responda al la nuna artikolo ekzistas (`availableLocales`), ĝi generas ligilojn al tiuj artikoloj.

```ts
const alternateLinks = availableLocales.map(toLink);
```

### switchLinks
Por ĉiuj lokaĵoj haveblaj en la retejo, ĝi generas ligilojn respondajn al la nuna artikolo. Ili estas uzataj kiel lingvoŝanĝaj opcioj.

```ts
const switchLinks = locales.map(toLink);
```

### canonicalHref
Ĉi tio estas la kanona URL de la nuna artikolo. Kiam montrata en alternativa lingvo, ĝi metas la URL de la artikolo en la fonta lokaĵo.

```ts
const canonicalHref = getWikiUrl(page.id, (isFallback ? fallbackLocale : locale));
```

## Bildigo
Ĝi bildigas per la funkcio `render()`. Ĝi akiras kaj `Content` (la korpo) kaj `headings` (rubrika informo).

```ts
const { Content, headings } = await render(page);
```

## Transdono al la aranĝo
Ĝi transdonas la paĝan informon al la aranĝa komponanto [[MainLayout]].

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
