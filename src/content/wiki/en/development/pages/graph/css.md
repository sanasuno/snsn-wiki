---
title: Graph CSS
description: Development notes on the CSS for the graph page.
order: 10
tags: [CSS, Graph]
date: 2026-12-07
updated: 2026-12-07
isSubpage: true
stableId: ad08dae6-9ea1-4423-9b1f-a013506f0cc4
---
`@styles/graph.css` is the file that describes the styles for the [[Graph page]]. It is loaded only on the graph page.

## Container and canvas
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
- The container's height is the screen height minus the header and margins (minimum 360px). It serves as the positioning reference for the tooltip and controls.
- The canvas is made `display: block`. If left inline, a gap appears at the bottom edge and `ResizeObserver` keeps expanding it. `touch-action: none` lets touch gestures be used for zooming and panning.

## Tooltip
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
- This is the tooltip shown on hover. Because opacity is switched with the `visible` class, its size can be measured even before it is shown (the [[Graph page script]] uses this for positioning). `pointer-events: none` keeps it from interfering with interaction.

## Controls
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
- The controls are arranged vertically at the top right. The color mode toggle indicates its pressed state with `aria-pressed="true"`.

## Other
- `.graph-loading`: the loading indicator. It overlays the whole area and is centered.
- `.graph-legend` / `.graph-legend-dot`: the legend and the sample node color. Placed at the bottom left; the script changes the sample color according to the color mode.
- `.graph-links`: a list of links for keyboard and screen-reader users. It is shown only when it receives focus and is visually hidden otherwise (the same approach as the mini graph).
