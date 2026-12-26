---
title: Graph colors
description: Development notes on the graph color settings.
order: 2
aliases: [graph.color.ts]
tags: [Graph]
date: 2026-12-07
updated: 2026-12-07
stableId: 8fb75814-6f13-4ffb-8273-c31a8f456690
---
`@graph/graph.color.ts` is the file that defines the colors used for graph drawing.

## getGraphColor()
A function that returns a color object according to the theme (light/dark).

```ts
export function getGraphColor(isDark: boolean) {
    return {
        node: isDark ? '#818cf8' : '#6366f1',
        nodeCurrent: isDark ? '#f59e0b' : '#ea580c',
        nodeNeighbor: isDark ? '#10b981' : '#059669',
        nodeMissing: isDark ? '#ef4444' : '#dc2626',
        nodeStroke: isDark ? '#0f0f1a' : '#ffffff',
        nodeStrokeMissing: isDark ? '#4b5563' : '#d1d5db',
        link: '#6b7280',
        linkHighlight: isDark ? '#f59e0b' : '#f97316',
        text: isDark ? '#ffffff' : '#000000',
        textMuted: isDark ? '#9ca3af' : '#6b7280',
    }
}
```
- `node` : Normal node
- `nodeCurrent` : Node of the current page (mini graph)
- `nodeNeighbor` : Neighboring node (mini graph)
- `nodeMissing` : Node of a page that does not exist
- `nodeStroke` / `nodeStrokeMissing` : Node outlines
- `link` / `linkHighlight` : Edges, and edges when highlighted
- `text` / `textMuted` : Label text

## How it is used
The [[Mini graph script]] and the [[Graph page script]] call it on every drawing. Dark detection is done with `document.documentElement.dataset.theme === 'dark'`, and when the theme switches, it is redrawn via `MutationObserver`.

In the per-category color mode ([[Graph page script]]), the node colors are overridden with per-category colors, and this color scheme is used for edges, outlines, and text.
