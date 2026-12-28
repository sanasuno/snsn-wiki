---
title: Graph page
description: Development notes on the graph page.
order: 6
tags: [Graph]
date: 2026-12-07
updated: 2026-12-07
stableId: 543151a0-b103-435e-8a89-fe08bf47d1ba
---
`./src/pages/[locale]/graph/index.astro` is the page that displays the link relationships of the whole wiki as a graph. Rendering and interaction are handled by the [[Graph page script]], and the data is fetched from the [[Graph API]].

## Imports
```ts
import { t, locales, type Locale } from '@lib/i18n';
import { getLocaleBaseUrl, getLocalePathUrl } from '@lib/path';
import MainLayout from '@layouts/MainLayout.astro';
import '@styles/graph.css';
```
- The CSS dedicated to the graph page ([[Graph CSS]]) is loaded on this page.

## getStaticPaths()
```ts
export const getStaticPaths = () =>
    locales.map((locale) => ({ params: { locale }, props: { locale } }));
```
- One page is generated per locale.

## Control definitions
```ts
const controls = [
    { id: 'zoom-in', icon: 'fa-plus', key: 'graph.control.zoomIn' },
    { id: 'zoom-out', icon: 'fa-minus', key: 'graph.control.zoomOut' },
    { id: 'zoom-fit', icon: 'fa-expand', key: 'graph.control.fit' },
] as const;
```
- Three buttons: zoom in, zoom out, and fit to view. `id` is the target on which the [[Graph page script]] registers events, and `key` is the translation key for `aria-label` and `title`.
- The color mode toggle button (`toggle-color`, `fa-palette`) has `aria-pressed`, so it is written separately from the array.

## Screen layout
It passes `type="other"` and `showSubpanel={false}` to the [[Main layout]].

```astro
<div
    class="graph-container"
    id="graph-container"
    data-api-url={apiUrl}
    data-empty-text={t('graph.empty', locale)}
    data-error-text={t('graph.error', locale)}
>
```
- Information is passed to the script via the container element's `data-*` attributes. `data-api-url` is the URL of the full graph JSON (`/<locale>/api/graph.json`).
- `canvas` (`graph-canvas`): the graph drawing area. It has `role="img"` and an `aria-label`.
- Tooltip (`graph-tooltip`): displays the title and tags of the hovered node. It is excluded from screen-reader output with `aria-hidden="true"`.
- Loading indicator (`graph-loading`): displays a spinner while data is being fetched. State changes are announced with `role="status"`.
- Legend: displays a sample node color (`legend-node-sample`). The color changes with the color mode.

The script is loaded at the end of the page.
```astro
<script>
    import '@scripts/graph-page';
</script>
```
