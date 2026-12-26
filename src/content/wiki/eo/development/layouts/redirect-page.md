---
title: Alidirekta paĝo
description: Disvolvigaj notoj pri la alidirekta paĝo.
order: 7
aliases: [RedirectPage.astro]
tags: [Aranĝo]
date: 2026-12-02
updated: 2026-12-17
stableId: 5826db68-66f9-4e42-8e8a-f3f4e341ebb3
---
`@layouts/RedirectPage.astro` estas la aranĝa komponanto por alidirektaj paĝoj kun OGP-informoj. Ĝi estas uzata ĉe la ĉefpaĝo ([[Hejmo kaj 404]]). Ĉar rampiloj eble ne sekvas meta refresh, OGP-informoj estas ankaŭ eligataj ĉe la alidirekta fontpaĝo mem.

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
- `locale`: La alidirekta cela lokaĵo
- `usePreference`: Ĉu preferi la konservitan lokaĵon (`true` nur ĉe la radika ĉefpaĝo)
- `targets` estas mapado de la ĉefaj URL-oj de ĉiuj lokaĵoj (`/<locale>/`), uzata por determini la konservitan lokaĵon.

## Alidirekta metodo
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
1. Kiam `usePreference` estas `true`, enlinia skripto unue determinas la konservitan lokaĵon (`locale`) en localStorage kaj alidirektas per `location.replace()`. Se la konservita lokaĵo estas nevalida, la alidirekta celo de `locale` estas uzata. Esceptoj dum legado de localStorage estas englutataj.
2. Kiam JavaScript estas malŝaltita aŭ `usePreference` estas `false`, meta refresh alidirektas al la ĉefpaĝo de la cela lokaĵo.

## Metainformoj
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
- `robots` estas `noindex`, kaj la kanona ligilo montras al la alidirekta cela URL.
- OGP (titolo, priskribo, bildo, ktp.) kaj la Twitter Card estas eligataj kiel tiuj de la alidirekta celpaĝo. La OGP-bildo uzas `og/index.png` ([[OGP-bildoj]]).
- Ligilo al la alidirekta celo estas metata en la ĉefa teksto (por medioj, kie meta refresh ne funkcias).
