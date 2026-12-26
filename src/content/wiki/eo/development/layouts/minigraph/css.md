---
title: Mini-grafika CSS
description: Disvolvigaj notoj pri la mini-grafika CSS.
order: 8
tags: [CSS, Aranĝo]
date: 2026-12-18
updated: 2026-12-18
isSubpage: true
stableId: f3cf0f95-c0b8-4fe8-9eb2-7956aeec0bc2
---
`@styles/minigraph.css` estas la CSS por la mini-grafiko.

## Mini-grafiko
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
- La desegna areo estas 220px alta, kaj la stato (ŝargado, malplena, eraro) estas supermetata sur la tutan areon kaj centrita.
- La ligillisto por klavara kaj ekranlegila uzo (`.minigraph-links`) estas montrata nur kiam ĝi havas fokuson, kaj alie estas vide kaŝata.
