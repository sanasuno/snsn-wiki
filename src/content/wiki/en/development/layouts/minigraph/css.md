---
title: Mini graph CSS
description: Development notes on the mini graph CSS.
order: 8
tags: [CSS, Layout]
date: 2026-12-18
updated: 2026-12-18
isSubpage: true
stableId: f3cf0f95-c0b8-4fe8-9eb2-7956aeec0bc2
---
`@styles/minigraph.css` is the CSS for the mini graph.

## Mini graph
```css
.minigraph-container {
    position: relative;
    height: 220px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    overflow: hidden;
}

.minigraph-status {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    font-size: 0.8rem;
    color: var(--color-text-muted);
}

.minigraph-status[hidden] {
    display: none;
}

/* キーボードフォーカスが入ったときだけ表示する */
.minigraph-links:not(:focus-within) {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
}
```
- The drawing area is 220px high, and the status (loading, empty, error) is overlaid over the whole area and centered.
- The link list for keyboard and screen-reader use (`.minigraph-links`) is shown only when it has focus, and is visually hidden otherwise.
