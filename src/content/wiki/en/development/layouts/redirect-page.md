---
title: Redirect page
description: Development notes on the redirect page.
order: 7
aliases: [RedirectPage.astro]
tags: [Layout]
date: 2026-12-02
updated: 2026-12-17
stableId: 5826db68-66f9-4e42-8e8a-f3f4e341ebb3
---
`@layouts/RedirectPage.astro` is the layout component for redirect pages with OGP information. It is used on the top page ([[Home and 404]]). Since crawlers may not follow a meta refresh, OGP information is also output on the redirect source page itself.

## Props
```ts
interface Props {
    locale: Locale;
    usePreference?: boolean;
}

const { locale, usePreference = false } = Astro.props;
const targets = Object.fromEntries(locales.map((l) => [l, getLocaleBaseUrl(l)]));

const targetPath = getLocaleBaseUrl(locale);
const targetUrl = new URL(targetPath, Astro.url).href;
const imageUrl = new URL(`${getLocaleBaseUrl(locale)}og/index.png`, Astro.url).href;
```
- `locale`: The redirect target locale
- `usePreference`: Whether to prefer the saved locale (`true` only on the root top page)
- `targets` is a mapping of the top URLs of all locales (`/<locale>/`), used to determine the saved locale.

## Redirect method
```astro
{usePreference && (
    <script is:inline define:vars={{ targets, fallback: targetPath }}>
        let saved = null;
        try { saved = localStorage.getItem('locale'); } catch (e) {}
        location.replace(Object.hasOwn(targets, saved) ? targets[saved] : fallback);
    </script>
)}
<meta http-equiv="refresh" content={`0;url=${targetPath}`}>
```
1. When `usePreference` is `true`, an inline script first determines the saved locale (`locale`) in localStorage and redirects with `location.replace()`. If the saved locale is invalid, the `locale` redirect target is used. Exceptions when reading localStorage are swallowed.
2. When JavaScript is disabled or `usePreference` is `false`, a meta refresh redirects to the top page of the target locale.

## Meta information
```astro
<meta name="robots" content="noindex">
<link rel="canonical" href={targetUrl}>
<meta name="description" content={siteDescription}>
<meta property="og:title" content={siteTitle}>
<meta property="og:description" content={siteDescription}>
<meta property="og:url" content={targetUrl}>
<meta property="og:type" content="website">
<meta property="og:site_name" content={siteTitle}>
<meta property="og:locale" content={t('og.locale', locale)}>
<meta property="og:image" content={imageUrl}>
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content={siteTitle}>
<meta property="og:image:type" content="image/png">
<meta name="twitter:card" content="summary_large_image">
```
- `robots` is `noindex`, and the canonical points to the redirect target URL.
- OGP (title, description, image, etc.) and the Twitter Card are output as those of the redirect target page. The OGP image uses `og/index.png` ([[OGP images]]).
- A link to the redirect target is placed in the body (for environments where meta refresh does not work).
