---
title: Flankbreta CSS
description: Disvolvigaj notoj pri la flankbreta CSS.
order: 6
tags: [CSS, Aranĝo]
date: 2026-12-07
updated: 2026-12-07
isSubpage: true
stableId: 2566f21d-a26b-440d-958b-193048d163c5
---
`@styles/sidebar.css` estas la dosiero, kiu priskribas la stilojn de la [[Flankbreto]].

## Flankbreto mem
```css
.sidebar {
    grid-area: sidebar;
    background-color: var(--color-bg);
    scrollbar-width: thin;
    position: sticky;
    top: var(--header-height);
    align-self: start;
    height: calc(100dvh - var(--header-height));
    overflow-y: auto;
    border-right: 1px solid var(--color-border);
    overscroll-behavior: contain;
}
```
- Lokita en la krada areo `sidebar`, fiksita (sticky) sub la kaplinio, kaj rulumata sendepende. `overscroll-behavior: contain` malhelpas rulumĉenadon.

```css
@media (--sidebar-collapsed) {
    .sidebar {
        position: fixed;
        top: var(--header-height);
        left: 0;
        width: var(--sidebar-width);
        height: calc(100dvh - var(--header-height));
        transform: translateX(-100%);
        transition: transform 150ms ease, visibility 150ms ease;
        visibility: hidden;
        z-index: var(--z-drawer);
    }
    .sidebar.open {
        transform: translateX(0);
        visibility: visible;
        box-shadow: 2px 0 8px rgb(0 0 0 / 0.15);
    }
}
```
- Sub `--sidebar-collapsed` (propra medio de [[PostCSS]]), ĝi estas lokita ekster la maldekstro de la ekrano kiel tirkesto kaj englitas per la klaso `open`. Malfermadon kaj fermadon regas la [[Flankbreta skripto]].
- `.sidebar :is(a, button):focus-visible`: Montras la fokusmontro interne (`outline-offset: -2px`).

## Sekcioj
```css
.sidebar-section-title {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    padding: 8px 12px;
    background: none;
    border: none;
    border-radius: var(--radius-sm);
    font: inherit;
    font-size: 0.875rem;
    font-weight: 700;
    color: var(--color-text);
    text-align: left;
    cursor: pointer;
    transition: var(--transition);
}

.sidebar-chevron {
    margin-left: auto;
    font-size: 0.7rem;
    transition: var(--transition);
}

.sidebar-section-title[aria-expanded="false"] .sidebar-chevron {
    transform: rotate(-90deg);
}

.sidebar-nav.collapsed {
    display: none;
}
```
- Sekciaj rubrikoj estas montrataj kiel butonoj; en la faldita stato la ĉevrono estas rotaciata -90 gradojn kaj la ligillisto estas kaŝata. Sinkronigadon de `aria-expanded` faras la [[Flankbreta skripto]].

## Ligiloj
```css
.sidebar-nav a {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 10px;
    border-radius: var(--radius-sm);
    font-size: 0.875rem;
    color: var(--color-text);
    text-decoration: none;
    transition: var(--transition);
    overflow-wrap: anywhere;
}

.sidebar-nav a[aria-current="page"] {
    background-color: var(--color-bg-accent);
    color: var(--color-accent-text);
    font-weight: 700;
}
```
- La ligilo de la nuna paĝo estas emfazata per `aria-current="page"`. Piktogramoj ne ŝrumpas, per `flex-shrink: 0`.
