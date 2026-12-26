---
title: Home and 404
description: Development notes on the home page and the 404 page.
order: 8
tags: [Routing]
date: 2026-12-07
updated: 2026-12-17
stableId: 308c9008-f576-478f-b5f4-905c3d9c7d04
---
The root home page and the 404 page are generated without using the normal layout. The per-locale home page displays the list of recent updates using the normal layout.

## Home page
`./src/pages/index.astro` displays the [[Redirect page]] with `usePreference`.

```astro
<RedirectPage locale={defaultLocale} usePreference />
```
- If there is a saved locale (`locale` in localStorage), it redirects to that locale's home page (`/<locale>/`); otherwise it redirects to the default locale's home page.

`./src/pages/[locale]/index.astro` is the per-locale home page. It does not redirect; it displays up to 10 recently updated pages as list items ([[List item]]) in the [[Main layout]] (`type="home"`).

- The target pages are the published pages deduplicated with preference for that locale (`getUniquePagesByLocale()` from [[pages.ts]]).
- Only pages with an updated date (or a creation date if there is none) are sorted newest first, and the top 10 are shown. If there are no dated pages, the list itself is not shown.
- The alternate links are the home pages of all locales (`/<locale>/`).

## Root 404
`./src/pages/404.astro` determines the locale from the URL path and redirects to the per-locale 404 (`/<locale>/404/`).

```astro
<script is:inline define:vars={{ locales, defaultLocale, baseUrl }}>
    const baseSegments = baseUrl.split('/').filter(Boolean).length;
    const locale = window.location.pathname.split('/').filter(Boolean)[baseSegments];
    const targetLocale = locales.includes(locale) ? locale : defaultLocale;
    window.location.replace(`${baseUrl}/${targetLocale}/404/`);
</script>
```
1. It counts the number of segments in the base path and takes the next path segment as the locale candidate.
2. If the candidate is in the locale list, it redirects with `location.replace` to that locale's 404; otherwise to the default locale's 404.
- If JavaScript is disabled, it displays a link to the default locale's 404. It also sets `noindex`.

## Per-locale 404
`./src/pages/[locale]/404.astro` is the 404 page itself.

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
- It passes `type="other"`, `showSubpanel={false}`, and `noindex` to the [[Main layout]].
- The body is an explanatory text and a link to the per-locale home page.

## robots.txt
`./src/pages/robots.txt.ts` allows all crawlers and points to the sitemap URL.

```ts
export const GET: APIRoute = ({ site }) =>
    new Response(
        `User-agent: *\nAllow: /\n\nSitemap: ${new URL(`${getBaseUrl()}sitemap-index.xml`, site)}\n`,
        { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
    );
```
- The sitemap URL is made absolute from <code>[[path.ts#getBaseUrl|getBaseUrl()]]</code> and `site`.
