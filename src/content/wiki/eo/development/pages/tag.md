---
title: Etikeda paĝo
description: Disvolvigaj notoj pri la itineroj de la etikeda paĝo.
order: 5
tags: [Etikedoj, Itineroj]
date: 2026-12-07
updated: 2026-12-07
stableId: 01d7c367-8761-4372-9946-4c37a52eafad
---
La etikedaj paĝoj konsistas el du dosieroj: la listo kaj la laŭetikeda paĝo. Ambaŭ konstruas Map de etikedo al paĝa tabelo per <code>[[tags.ts#getTagMap|getTagMap()]]</code>.

## Etikeda listo
`./src/pages/[locale]/tag/index.astro` estas la dosiero, kiu montras la liston de ĉiuj etikedoj.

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
1. Unu paĝo estas generata por ĉiu lokaĵo.
2. Ĝi konstruas la etikedan Map per `getTagMap()` kaj ordigas ĝin laŭ etikeda nomo en lokaĵa ordo.

Por montro, ĝi kreas sekcion por ĉiu etikedo; la rubriko (`#etikeda nomo`) estas ligilo al la laŭetikeda paĝo, kaj la paĝoj sub ĝi estas montrataj per [[Listero]]. Etikedaj URL-oj estas generataj per <code>[[path.ts#getTagUrl|getTagUrl()]]</code>, kaj etikedaj nomoj estas URL-koditaj.

## Laŭetikeda paĝo
`./src/pages/[locale]/tag/[tag].astro` estas la dosiero, kiu montras la liston de paĝoj por la specifita etikedo.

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
- Por ĉiu lokaĵo ĝi listigas la ŝlosilojn de `getTagMap()` (etikedaj nomoj) kaj generas vojojn. Neniu paĝo estas generata por lokaĵo, kie la etikedo ne ekzistas.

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
1. Ĝi ordigas la paĝojn kun la cela etikedo laŭ titolo.
2. `alternateLinks` (por hreflang) estas generataj nur por lokaĵoj, kie la sama etikedo ekzistas.
3. `switchLinks` (por lingvoŝanĝado) estas generataj por ĉiuj lokaĵoj; por lokaĵoj, kie la etikedo ne ekzistas, ili ligas al la etikeda listpaĝo.

Ĝi transdonas `type="tag"`, `showSubpanel={false}` kaj `isSubpage={true}` al la [[Ĉefa aranĝo]]. Ĉar ĝi estas traktata kiel subpaĝo, la reen-ligilo el [[Ĉefa enhavo]] povas reveni al la etikeda listo.
