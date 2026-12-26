---
title: Tag page
description: Development notes on tag page routing.
order: 5
tags: [Tags, Routing]
date: 2026-12-07
updated: 2026-12-07
stableId: 01d7c367-8761-4372-9946-4c37a52eafad
---
The tag pages consist of two files: the list and the per-tag page. Both build a Map from tag to page array with <code>[[tags.ts#getTagMap|getTagMap()]]</code>.

## Tag list
`./src/pages/[locale]/tag/index.astro` is the file that displays the list of all tags.

```ts
export const getStaticPaths = () => {
    return locales.map((locale) => ({
        params: { locale },
        props: { locale },
    }));
};

const { locale } = Astro.props as { locale: Locale };

const wikiPages = await getPublishedWikiPages();
const tagMap = getTagMap(wikiPages, locale);
const sortedTags = [...tagMap].sort(([a], [b]) => a.localeCompare(b, locale));
```
1. One page is generated per locale.
2. It builds the tag Map with `getTagMap()` and sorts it by tag name in locale order.

For display, it creates a section for each tag; the heading (`#tag name`) is a link to the per-tag page, and the pages under it are shown with [[List item]]. Tag URLs are generated with <code>[[path.ts#getTagUrl|getTagUrl()]]</code>, and tag names are URL-encoded.

## Per-tag page
`./src/pages/[locale]/tag/[tag].astro` is the file that displays the list of pages for the specified tag.

```ts
export async function getStaticPaths() {
    const wikiPages = await getPublishedWikiPages();
    return locales.flatMap((locale) =>
        [...getTagMap(wikiPages, locale).keys()].map((tag) => ({
            params: { locale, tag },
            props: { locale, tag },
        }))
    );
}
```
- For each locale, it enumerates the keys of `getTagMap()` (tag names) and generates paths. No page is generated for a locale where the tag does not exist.

```ts
const wikiPages = await getPublishedWikiPages();
const sortedPages = [...(getTagMap(wikiPages, locale).get(tag) ?? [])]
    .sort((a, b) => a.data.title.localeCompare(b.data.title, locale));

const alternateLinks = locales
    .filter((loc) => getTagMap(wikiPages, loc).has(tag))
    .map((loc) => ({ locale: loc, href: getTagUrl(loc, tag) }));

const switchLinks = locales.map((loc) => ({
    locale: loc,
    href: getTagMap(wikiPages, loc).has(tag)
        ? getTagUrl(loc, tag)
        : getLocalePathUrl(loc, 'tag')
}));
```
1. It sorts the pages with the target tag by title.
2. `alternateLinks` (for hreflang) are generated only for locales where the same tag exists.
3. `switchLinks` (for language switching) are generated for all locales; for locales where the tag does not exist, they link to the tag list page.

It passes `type="tag"`, `showSubpanel={false}`, and `isSubpage={true}` to the [[Main layout]]. Because it is treated as a subpage, the back link from [[Main content]] can return to the tag list.
