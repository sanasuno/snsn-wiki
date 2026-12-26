---
title: Enhavtabela CSS
description: Disvolvigaj notoj pri la enhavtabela CSS.
order: 8
tags: [CSS, Aranĝo]
date: 2026-12-18
updated: 2026-12-18
isSubpage: true
stableId: 1ba461a4-62ce-42e1-a74d-55de0450f31d
---
`@styles/toc.css` estas la CSS por la enhavtabelo.

## Enhavtabelo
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
- La ligilo de la nuna pozicio estas emfazata per maldekstra linio kaj koloro per la klaso `active` ([[Enhavtabela skripto]]). Profundoj 3 kaj 4 estas pli profunde krommarĝenataj kaj uzas pli malgrandan tekston.
- `.toc-title` estas rubrika montro majuskle kun larĝa literinterspaco. Disiga linio estas metata sub la enhavtabelan liston.
