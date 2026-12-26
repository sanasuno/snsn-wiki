---
title: Grafikaj koloroj
description: Disvolvigaj notoj pri la agordo de grafikaj koloroj.
order: 2
aliases: [graph.color.ts]
tags: [Grafiko]
date: 2026-12-07
updated: 2026-12-07
stableId: 8fb75814-6f13-4ffb-8273-c31a8f456690
---
`@graph/graph.color.ts` estas la dosiero, kiu difinas la kolorojn uzatajn por desegni la grafikon.

## getGraphColor()
Funkcio, kiu redonas koloran objekton laŭ la temo (hela/malhela).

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
- `node` : Ordinara nodo
- `nodeCurrent` : Nodo de la nuna paĝo (mini-grafiko)
- `nodeNeighbor` : Najbara nodo (mini-grafiko)
- `nodeMissing` : Nodo de neekzistanta paĝo
- `nodeStroke` / `nodeStrokeMissing` : Konturoj de nodoj
- `link` / `linkHighlight` : Eĝoj, kaj eĝoj kiam emfazitaj
- `text` / `textMuted` : Etikeda teksto

## Kiel ĝi estas uzata
La [[Mini-grafika skripto]] kaj la [[Grafika paĝa skripto]] vokas ĝin ĉe ĉiu desegnado. Malhelo estas detektata per `document.documentElement.dataset.theme === 'dark'`, kaj kiam la temo ŝanĝiĝas, ĝi estas redesegnata per `MutationObserver`.

En la kolora reĝimo laŭ kategorioj ([[Grafika paĝa skripto]]), la nodaj koloroj estas superregataj per koloroj laŭ kategorioj, kaj ĉi tiu kolorskemo estas uzata por eĝoj, konturoj kaj teksto.
