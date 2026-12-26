---
title: Grafika CSS
description: Disvolvigaj notoj pri la CSS por la grafika paĝo.
order: 10
tags: [CSS, Grafiko]
date: 2026-12-07
updated: 2026-12-07
isSubpage: true
stableId: ad08dae6-9ea1-4423-9b1f-a013506f0cc4
---
`@styles/graph.css` estas la dosiero, kiu priskribas la stilojn por la [[Grafika paĝo]]. Ĝi estas ŝargata nur en la grafika paĝo.

## Ujo kaj canvas
```css
.graph-container {
    position: relative;
    height: calc(100dvh - var(--header-height) - 200px);
    min-height: 360px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    overflow: hidden;
    background-color: var(--color-bg-secondary);
}

/* inline のままだと下端に隙間ができ、ResizeObserver が拡大し続ける */
.graph-container canvas {
    display: block;
    width: 100%;
    height: 100%;
    cursor: grab;
    touch-action: none;
}
```
- La alto de la ujo estas la ekrana alto minus la kaplinio kaj marĝenoj (minimume 360px). Ĝi servas kiel pozicia referenco por la ŝpruchelpilo kaj regiloj.
- La canvas estas farita `display: block`. Se lasita inline, breĉo aperas ĉe la malsupra rando kaj `ResizeObserver` daŭre pligrandigas ĝin. `touch-action: none` ebligas uzi tuŝgestojn por zomado kaj panoramado.

## Ŝpruchelpilo
```css
.graph-tooltip {
    position: absolute;
    pointer-events: none;
    padding: 6px 10px;
    background-color: var(--color-bg);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    box-shadow: var(--shadow-md);
    font-size: 0.8rem;
    opacity: 0;
    transition: opacity 100ms ease;
}
.graph-tooltip.visible { opacity: 1; }
.graph-tooltip-title { font-weight: 600; }
.graph-tooltip-tags { color: var(--color-accent-text); font-size: 0.75rem; }
```
- Ĉi tio estas la ŝpruchelpilo montrata ĉe musumado. Ĉar maldiafaneco estas ŝanĝata per la `visible`-klaso, ĝia grandeco povas esti mezurata eĉ antaŭ ol ĝi estas montrata (la [[Grafika paĝa skripto]] uzas tion por poziciigo). `pointer-events: none` malhelpas ĝin ĝeni interagadon.

## Regiloj
```css
.graph-controls {
    position: absolute;
    top: 12px;
    right: 12px;
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.graph-button {
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: var(--color-bg);
    color: var(--color-text-muted);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    cursor: pointer;
    transition: var(--transition);
}
.graph-button[aria-pressed="true"] {
    background-color: var(--color-bg-accent);
    color: var(--color-accent-text);
}
```
- La regiloj estas aranĝitaj vertikale ĉe la supra dekstra angulo. La kolorreĝima ŝaltilo indikas sian premitan staton per `aria-pressed="true"`.

## Aliaj
- `.graph-loading`: la ŝarga indikilo. Ĝi kovras la tutan areon kaj estas centrita.
- `.graph-legend` / `.graph-legend-dot`: la legendo kaj la specimena nodkoloro. Metitaj ĉe la malsupra maldekstra angulo; la skripto ŝanĝas la specimenan koloron laŭ la kolorreĝimo.
- `.graph-links`: listo de ligiloj por klavaro- kaj ekransanĉilo-uzantoj. Ĝi estas montrata nur kiam ĝi ricevas fokuson kaj estas vide kaŝita alie (la sama aliro kiel ĉe la mini-grafiko).
