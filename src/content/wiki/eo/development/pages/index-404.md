---
title: Hejmo kaj 404
description: Disvolvigaj notoj pri la hejmpaĝo kaj la 404-paĝo.
order: 8
tags: [Itineroj]
date: 2026-12-07
updated: 2026-12-17
stableId: 308c9008-f576-478f-b5f4-905c3d9c7d04
---
La radika hejmpaĝo kaj la 404-paĝo estas generataj sen uzi la normalan aranĝon. La laŭlokaĵa hejmpaĝo montras la liston de lastaj ĝisdatigoj per la normala aranĝo.

## Hejmpaĝo
`./src/pages/index.astro` montras la [[Alidirekta paĝo]] kun `usePreference`.

```astro
<RedirectPage locale={defaultLocale} usePreference />
```
- Se estas konservita lokaĵo (`locale` en localStorage), ĝi alidirektas al la hejmpaĝo de tiu lokaĵo (`/<locale>/`); alie ĝi alidirektas al la hejmpaĝo de la defaŭlta lokaĵo.

`./src/pages/[locale]/index.astro` estas la laŭlokaĵa hejmpaĝo. Ĝi ne alidirektas; ĝi montras maksimume 10 lastatempe ĝisdatigitajn paĝojn kiel listerojn ([[Listero]]) en la [[Ĉefa aranĝo]] (`type="home"`).

- La celaj paĝoj estas la publikigitaj paĝoj unikigitaj kun prefero por tiu lokaĵo (`getUniquePagesByLocale()` el [[pages.ts]]).
- Nur paĝoj kun ĝisdatiga dato (aŭ krea dato, se ĝisdatiga mankas) estas ordigitaj plej novaj unue, kaj la supraj 10 estas montrataj. Se ne estas datitaj paĝoj, la listo mem ne estas montrata.
- La alternativaj ligiloj estas la hejmpaĝoj de ĉiuj lokaĵoj (`/<locale>/`).

## Radika 404
`./src/pages/404.astro` determinas la lokaĵon el la URL-vojo kaj alidirektas al la laŭlokaĵa 404 (`/<locale>/404/`).

```astro
<script is:inline define:vars={{ locales, defaultLocale, baseUrl }}>
    const baseSegments = baseUrl.split('/').filter(Boolean).length;
    const locale = window.location.pathname.split('/').filter(Boolean)[baseSegments];
    const targetLocale = locales.includes(locale) ? locale : defaultLocale;
    window.location.replace(`${baseUrl}/${targetLocale}/404/`);
</script>
```
1. Ĝi kalkulas la nombron de segmentoj en la baza vojo kaj prenas la sekvan vojsegmenton kiel lokaĵan kandidaton.
2. Se la kandidato estas en la lokaĵa listo, ĝi alidirektas per `location.replace` al la 404 de tiu lokaĵo; alie al la 404 de la defaŭlta lokaĵo.
- Se JavaScript estas malŝaltita, ĝi montras ligilon al la 404 de la defaŭlta lokaĵo. Ĝi ankaŭ metas `noindex`.

## Laŭlokaĵa 404
`./src/pages/[locale]/404.astro` estas la 404-paĝo mem.

```ts
export const getStaticPaths = () => {
    return locales.map((locale) => ({
        params: { locale },
        props: { locale },
    }));
};

const alternateLinks = locales.map((loc) => ({
    locale: loc,
    href: getRelativeLocaleUrl(loc, '404'),
}));
```
- Ĝi transdonas `type="other"`, `showSubpanel={false}` kaj `noindex` al la [[Ĉefa aranĝo]].
- La korpo estas klariga teksto kaj ligilo al la laŭlokaĵa hejmpaĝo.

## robots.txt
`./src/pages/robots.txt.ts` permesas ĉiujn rampilojn kaj indikas la URL de la retejmapo.

```ts
export const GET: APIRoute = ({ site }) =>
    new Response(
        `User-agent: *\nAllow: /\n\nSitemap: ${new URL(`${getBaseUrl()}sitemap-index.xml`, site)}\n`,
        { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
    );
```
- La URL de la retejmapo estas farita absoluta el <code>[[path.ts#getBaseUrl|getBaseUrl()]]</code> kaj `site`.
