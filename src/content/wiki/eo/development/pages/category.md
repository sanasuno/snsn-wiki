---
title: Kategoria paĝo
description: Disvolvigaj notoj pri la itineroj de la kategoria paĝo.
order: 4
tags: [Kategorioj, Itineroj]
date: 2026-12-07
updated: 2026-12-25
stableId: bde392e2-44dd-437a-b728-3558cb24d357
---
`./src/pages/[locale]/category/[...category].astro` estas la dosiero, kiu montras la listpaĝon por ĉiu kategorio. Kategorioj estas derivataj el la vojo, kie paĝo estas metita ([[Kategorio]]).

## Importoj
```ts
import { getCategoryArray, getCategory, translateCategory, matchCategory, getChildCategory } from '@lib/category';
import { getCategoryUrl } from '@lib/path';
import { getPublishedWikiPages, getUniquePagesByLocale, getCategoryId } from '@lib/pages';
import MainLayout from '@layouts/MainLayout.astro';
import ListPageItem from '@layouts/ListPageItem.astro';
import { t, locales, type Locale } from '@lib/i18n';
```

## getStaticPaths()
Ĝi kolektas la liston de kategorioj el la publikigitaj paĝoj kaj generas vojojn por lokaĵo × kategorio (inkluzive de la radika kategorio).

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
1. La kategoria aro komenciĝas per la malplena ĉeno (la radika kategorio).
2. Ĝi disvolvas la hierarkion per <code>[[category.ts#getCategoryArray|getCategoryArray()]]</code> de ĉiu paĝo kaj generas paĝojn ankaŭ por interaj kategorioj. Ekzemple, se estas paĝo en `development/lib`, kaj `development` kaj `development/lib` estas generataj.
3. Kiam la kategorio estas la malplena ĉeno, ĝi metas `category: undefined` por reprezenti la kategorian supron (`/<locale>/category/`).

## Distribuo de paĝoj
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
1. Ĝi unikigas kun prefero por la cela lokaĵo per <code>[[pages.ts#getUniquePagesByLocale|getUniquePagesByLocale()]]</code>, kaj mallarĝigas al nur paĝoj sub la cela kategorio per <code>[[category.ts#matchCategory|matchCategory()]]</code>.
2. La ordo estas kreskanta `order`, kaj egalaj rangoj estas ordigitaj laŭ titolo en lokaĵa ordo.
3. Paĝoj, kies kategorio tute kongruas, estas apartigitaj kiel "rektaj paĝoj".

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
- Ĝi trovas la rektan idan kategorion per <code>[[category.ts#getChildCategory|getChildCategory()]]</code> kaj grupigas paĝojn laŭ ida kategorio. Idaj kategorioj estas ordigitaj laŭ sia tradukita etikedo.

## Montro
Ĝi transdonas `type="category"`, `id={category}`, `isSubpage={categoryArray.length > 0}` kaj `showSubpanel={false}` al la [[Ĉefa aranĝo]]. Krom la radika kategorio, la paĝo estas traktata kiel subpaĝo, kaj la ligilo "reen al gepatra paĝo" el [[Ĉefa enhavo]] estas montrata.

- Ĝi kreas sekcion por ĉiu ida kategorio; la rubriko estas ligilo al la ida kategoria paĝo, kaj la paĝoj sub ĝi estas montrataj per [[Listero]].
- Rektaj paĝoj estas grupigitaj en sekcion "Paĝoj en ĉi tiu kategorio".
- Alilingvaj ligiloj (`alternateLinks`) estas generataj por ĉiuj lokaĵoj, ĉar la kategorio mem estas komuna al ĉiuj lokaĵoj.
