---
title: Sidebar CSS
description: Development notes on the sidebar CSS.
order: 6
tags: [CSS, Layout]
date: 2026-12-07
updated: 2026-12-07
isSubpage: true
stableId: 2566f21d-a26b-440d-958b-193048d163c5
---
`@styles/sidebar.css` is the file that describes the styles for the [[Sidebar]].

## Sidebar itself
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
- Placed in the grid's `sidebar` area, fixed (sticky) below the header, and scrolled independently. `overscroll-behavior: contain` prevents scroll chaining.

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
- Under `--sidebar-collapsed` (a [[PostCSS]] custom media), it is placed outside the left of the screen as a drawer and slides in with the `open` class. Opening and closing are controlled by the [[Sidebar script]].
- `.sidebar :is(a, button):focus-visible`: Shows the focus display on the inside (`outline-offset: -2px`).

## Sections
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
- Section headings are shown as buttons; in the collapsed state the chevron is rotated -90 degrees and the link list is hidden. Synchronizing `aria-expanded` is done by the [[Sidebar script]].

## Links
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
- The link for the current page is emphasized with `aria-current="page"`. Icons do not shrink, with `flex-shrink: 0`.
