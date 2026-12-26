---
title: Mini-grafiko
description: Disvolvigaj notoj pri la mini-grafika komponanto.
order: 6
aliases: [Minigraph.astro]
tags: [Aranĝo, Grafiko]
date: 2026-12-07
updated: 2026-12-07
stableId: 1a2fb5ae-66c4-48e9-a3a6-ab471c621af0
---
`@layouts/Minigraph.astro` estas la komponanto, kiu montras najbaran grafikon de la nuna paĝo en la subpanelo. Desegnadon prizorgas la [[Mini-grafika skripto]].

## Props
```ts
interface Props {
    locale: Locale;
    pageId: string;
}
```
- `locale`: La paĝa lokaĵo
- `pageId`: La nuna paĝa ID

## Datumtransdono
```ts
const slug = getNormalizedSlug(pageId);
const apiUrl = `${getLocaleBaseUrl(locale)}api/graph/${slug || 'index'}.json`;
```
- La normaligita slug estas akirata el la paĝa ID kaj la URL de la najbara grafika JSON estas konstruata. La slug de la vikia ĉefpaĝo estas malplena ĉeno, do `index` estas uzata ([[Grafika API]]).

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
- La API-URL, nuna slug, etikedo de ligillisto kaj montraj tekstoj por malplena/erara statoj estas transdonataj al la skripto per la atributoj `data-*` de la uja elemento.
- La `canvas` ricevas `role="img"` kaj `aria-label`. Dum ŝargado, turniĝilo estas montrata en la stata elemento, kaj post desegnado la skripto kaŝas ĝin.
- La ligillisto por klavara kaj ekranlegila uzo estas aldonata al la DOM de la skripto ([[Mini-grafika skripto]]).

## Montraj kondiĉoj
[[MainLayout.astro]] montras la mini-grafikon, kiam la subpanelo estas montrata ĉe vikipaĝo (kiam enhavtabelo ekzistas aŭ temas pri grafika celpaĝo). La skripto estas ŝargata fine de la komponanto.

```astro
<script>
    import '@scripts/minigraph';
</script>
```
