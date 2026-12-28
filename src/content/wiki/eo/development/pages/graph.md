---
title: Grafika paĝo
description: Disvolvigaj notoj pri la grafika paĝo.
order: 6
tags: [Grafiko]
date: 2026-12-07
updated: 2026-12-07
stableId: 543151a0-b103-435e-8a89-fe08bf47d1ba
---
`./src/pages/[locale]/graph/index.astro` estas la paĝo, kiu montras la ligilajn rilatojn de la tuta vikio kiel grafikon. Desegnadon kaj interagadon prizorgas la [[Grafika paĝa skripto]], kaj la datumoj estas prenataj el la [[Grafika API]].

## Importoj
```ts
import { t, locales, type Locale } from '@lib/i18n';
import { getLocaleBaseUrl, getLocalePathUrl } from '@lib/path';
import MainLayout from '@layouts/MainLayout.astro';
import '@styles/graph.css';
```
- La CSS dediĉita al la grafika paĝo ([[Grafika CSS]]) estas ŝargata en ĉi tiu paĝo.

## getStaticPaths()
```ts
export const getStaticPaths = () =>
    locales.map((locale) => ({ params: { locale }, props: { locale } }));
```
- Unu paĝo estas generata por ĉiu lokaĵo.

## Difinoj de regiloj
```ts
const controls = [
    { id: 'zoom-in', icon: 'fa-plus', key: 'graph.control.zoomIn' },
    { id: 'zoom-out', icon: 'fa-minus', key: 'graph.control.zoomOut' },
    { id: 'zoom-fit', icon: 'fa-expand', key: 'graph.control.fit' },
] as const;
```
- Tri butonoj: zomi enen, zomi eksteren kaj adapti al la vido. `id` estas la celo, sur kiu la [[Grafika paĝa skripto]] registras eventojn, kaj `key` estas la tradukŝlosilo por `aria-label` kaj `title`.
- La butono por ŝanĝi kolorreĝimon (`toggle-color`, `fa-palette`) havas `aria-pressed`, do ĝi estas skribita aparte de la tabelo.

## Ekrana konsisto
Ĝi transdonas `type="other"` kaj `showSubpanel={false}` al la [[Ĉefa aranĝo]].

```astro
<div
    class="graph-container"
    id="graph-container"
    data-api-url={apiUrl}
    data-empty-text={t('graph.empty', locale)}
    data-error-text={t('graph.error', locale)}
>
```
- Informoj estas transdonataj al la skripto per la `data-*`-atributoj de la uja elemento. `data-api-url` estas la URL de la tuta grafika JSON (`/<locale>/api/graph.json`).
- `canvas` (`graph-canvas`): la grafika desegna areo. Ĝi havas `role="img"` kaj `aria-label`.
- Ŝpruchelpilo (`graph-tooltip`): montras la titolon kaj etikedojn de la nodo sub la musmontrilo. Ĝi estas ekskludita el ekransanĉila eligo per `aria-hidden="true"`.
- Ŝarga indikilo (`graph-loading`): montras turniĝilon dum datumoj estas prenataj. Statoŝanĝoj estas anoncataj per `role="status"`.
- Legendo: montras specimenan nodkoloron (`legend-node-sample`). La koloro ŝanĝiĝas laŭ la kolorreĝimo.

La skripto estas ŝargata ĉe la fino de la paĝo.
```astro
<script>
    import '@scripts/graph-page';
</script>
```
