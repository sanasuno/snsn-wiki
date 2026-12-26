---
title: Category page
description: Development notes on category page routing.
order: 4
tags: [Categories, Routing]
date: 2026-12-07
updated: 2026-12-25
stableId: bde392e2-44dd-437a-b728-3558cb24d357
---
`./src/pages/[locale]/category/[...category].astro` is the file that displays the listing page for each category. Categories are derived from the path where a page is placed ([[Category]]).

## Imports
```ts
import { getCategoryArray, getCategory, translateCategory, matchCategory, getChildCategory } from '@lib/category';
import { getCategoryUrl } from '@lib/path';
import { getPublishedWikiPages, getUniquePagesByLocale, getCategoryId } from '@lib/pages';
import MainLayout from '@layouts/MainLayout.astro';
import ListPageItem from '@layouts/ListPageItem.astro';
import { t, locales, type Locale } from '@lib/i18n';
```

## getStaticPaths()
It collects the list of categories from the published pages and generates paths for locale × category (including the root category).

```ts
export async function getStaticPaths() {
    const pages = await getPublishedWikiPages();
    const categorySet = new Set<string>(['']);
    for (const page of pages) {
        const categoryArray = getCategoryArray(getCategoryId(page, pages));
        for (const category of categoryArray) {
            categorySet.add(category);
        }
    }
    const paths: { params: { locale: Locale; category: string | undefined }; props: { locale: Locale; category: string } }[] = [];
    for (const locale of locales) {
        for (const category of categorySet) {
            paths.push({
                params: {
                    locale,
                    category: category === '' ? undefined : category,
                },
                props: {
                    locale,
                    category: category,
                },
            });
        }
    }
    return paths;
}
```
1. The category set starts with the empty string (the root category).
2. It expands the hierarchy with each page's <code>[[category.ts#getCategoryArray|getCategoryArray()]]</code> and also generates pages for intermediate categories. For example, if there is a page in `development/lib`, both `development` and `development/lib` are generated.
3. When the category is the empty string, it sets `category: undefined` to represent the category top (`/<locale>/category/`).

## Sorting pages into place
```ts
const wikiPages = await getPublishedWikiPages();
const inCategory = getUniquePagesByLocale(wikiPages, locale).filter((page) => {
    const pageCategory = getCategory(getCategoryId(page, wikiPages));
    return matchCategory(pageCategory, category);
})
const sortedPages = [...inCategory].sort((a, b) =>
    (a.data.order - b.data.order) || a.data.title.localeCompare(b.data.title, locale)
);
const directPages = sortedPages.filter((page) => getCategory(getCategoryId(page, wikiPages)) === category);
```
1. It deduplicates with preference for the target locale using <code>[[pages.ts#getUniquePagesByLocale|getUniquePagesByLocale()]]</code>, and narrows down to only pages under the target category with <code>[[category.ts#matchCategory|matchCategory()]]</code>.
2. The order is ascending `order`, with ties broken by title in locale order.
3. Pages whose category matches exactly are separated out as "direct pages".

```ts
const pagesByChild = new Map<string, typeof sortedPages>();
for (const page of sortedPages) {
    const child = getChildCategory(getCategory(getCategoryId(page, wikiPages)), category);
    if (!child) continue;
    const list = pagesByChild.get(child) ?? [];
    list.push(page);
    pagesByChild.set(child, list);
}
const childCategoryPages = [...pagesByChild].map(([path, pages]) => ({
    path,
    pages,
    href: getCategoryUrl(locale, path),
    label: translateCategory(path, locale),
})).sort((a, b) => a.label.localeCompare(b.label, locale))
```
- It finds the direct child category with <code>[[category.ts#getChildCategory|getChildCategory()]]</code> and groups pages by child category. Child categories are ordered by their translated label.

## Display
It passes `type="category"`, `id={category}`, `isSubpage={categoryArray.length > 0}`, and `showSubpanel={false}` to the [[Main layout]]. Except for the root category, the page is treated as a subpage, and the "back to parent page" link from [[Main content]] is shown.

- It creates a section for each child category; the heading is a link to the child category page, and the pages under it are shown with [[List item]].
- Direct pages are grouped into a "Pages in this category" section.
- Alternate-language links (`alternateLinks`) are generated for all locales, because the category itself is common to all locales.
