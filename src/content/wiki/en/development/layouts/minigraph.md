---
title: Mini graph
description: Development notes on the mini graph component.
order: 6
aliases: [Minigraph.astro]
tags: [Layout, Graph]
date: 2026-12-07
updated: 2026-12-07
stableId: 1a2fb5ae-66c4-48e9-a3a6-ab471c621af0
---
`@layouts/Minigraph.astro` is the component that displays a neighborhood graph of the current page in the subpanel. Drawing is handled by the [[Mini graph script]].

## Props
```ts
interface Props {
    locale: Locale;
    pageId: string;
}
```
- `locale`: The page locale
- `pageId`: The current page ID

## Passing data
```ts
const slug = getNormalizedSlug(pageId);
const apiUrl = `${getLocaleBaseUrl(locale)}api/graph/${slug || 'index'}.json`;
```
- The normalized slug is obtained from the page ID and the URL of the neighborhood graph JSON is built. The slug of the wiki top page is an empty string, so `index` is used ([[Graph API]]).

```astro
<div class="minigraph-container" id="minigraph-container"
    data-api-url={apiUrl}
    data-slug={slug}
    data-links-label={t('graph.mini.title', locale)}
    data-empty-text={t('graph.mini.empty', locale)}
    data-error-text={t('graph.mini.error', locale)}>
    <canvas id="minigraph-canvas" role="img" aria-label={t('graph.mini.title', locale)}></canvas>
    <div class="minigraph-status" id="minigraph-status">
        <i class="fas fa-spinner fa-spin" aria-hidden="true"></i>
        {t('graph.loading', locale)}
    </div>
</div>
```
- The API URL, current slug, link list label, and empty/error display texts are passed to the script via the container element's `data-*` attributes.
- The `canvas` gets `role="img"` and an `aria-label`. While loading, a spinner is shown in the status element, and after drawing the script hides it.
- The link list for keyboard and screen-reader use is added to the DOM by the script ([[Mini graph script]]).

## Display conditions
[[MainLayout.astro]] displays the mini graph when showing the subpanel on a wiki page (when there is a table of contents or it is a graph target page). The script is loaded at the end of the component.

```astro
<script>
    import '@scripts/minigraph';
</script>
```
