---
title: Table of contents CSS
description: Development notes on the table of contents CSS.
order: 8
tags: [CSS, Layout]
date: 2026-12-18
updated: 2026-12-18
isSubpage: true
stableId: 1ba461a4-62ce-42e1-a74d-55de0450f31d
---
`@styles/toc.css` is the CSS for the table of contents.

## Table of contents
```css
.toc-nav a {
    display: block;
    font-size: 0.8rem;
    color: var(--color-text-muted);
    text-decoration: none;
    padding: 3px 8px;
    border-radius: var(--radius-sm);
    border-left: 2px solid transparent;
    transition: var(--transition);
    line-height: 1.4;
}

.toc-nav a.active {
    border-left-color: var(--color-accent);
    color: var(--color-accent-text);
    font-weight: 500;
}

.toc-nav li.depth-3 a {
    padding-left: 20px;
    font-size: 0.75rem;
}

.toc-nav li.depth-4 a {
    padding-left: 32px;
    font-size: 0.75rem;
}
```
- The link for the current position is emphasized with a left line and color via the `active` class ([[Table of contents script]]). Depths 3 and 4 are indented more deeply and use smaller text.
- `.toc-title` is a heading display in uppercase with wide letter spacing. A divider line is placed below the table of contents list.
