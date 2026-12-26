---
title: Layout CSS
description: Development notes on the layout CSS using CSS Grid.
order: 4
tags: [CSS, Layout]
date: 2026-11-02
updated: 2026-12-20
stableId: e5bcb5ba-1ccd-479d-ab47-d04891b75b9f
---
`layout.css` is the file that describes the layout CSS using CSS Grid.
- Uses [[PostCSS]] to switch the column display according to the screen width.

## Basic layout structure
Defines the basic layout structure using `CSS Grid`.
- Defines the widths of the sidebar, main content, and subpanel with `grid-template-columns`.

```css
.layout {
    display: grid;
    grid-template-columns: var(--sidebar-width) minmax(0, 1fr) var(--subpanel-width);
    grid-template-areas: "sidebar main sub";
    min-height: calc(100dvh - var(--header-height));
}
```

- When there is no subpanel, switches to two columns: sidebar and main content.

```css
.layout:where(.no-subpanel) {
    grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
    grid-template-areas: "sidebar main";
    --content-padding: var(--content-padding-wide);
}
```

- At widths where the wide padding does not fit in the layout without a subpanel, switches the main content padding to medium.

```css
@media (--nosub-narrow) {
    .layout:where(.no-subpanel) {
        --content-padding: var(--content-padding-medium);
    }
}
```

- When the subpanel is collapsed, switches to two columns: sidebar and main content.

```css
@media (--subpanel-collapsed) {
    .layout {
        grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
        grid-template-areas: "sidebar main";
    }
}
```

- When the sidebar is collapsed, switches to a single column of main content only.

```css
@media (--sidebar-collapsed) {
    .layout {
        grid-template-columns: minmax(0, 1fr);
        grid-template-areas: "main";
    }
    .layout:where(.no-subpanel) {
        --content-padding: var(--content-padding-narrow);
    }
}
```

## Subpanel itself
```css
.subpanel {
    grid-area: sub;
    position: sticky;
    align-self: start;
    top: var(--header-height);
    height: calc(100dvh - var(--header-height));
    overflow-y: auto;
    padding: 10px 16px 24px;
    border-left: 1px solid var(--color-border);
    scrollbar-width: thin;
}

@media (--subpanel-collapsed) {
    .subpanel {
        position: fixed;
        inset: var(--header-height) 0 0 auto;
        width: min(var(--subpanel-width), 90vw);
        background-color: var(--color-bg);
        border-left: 1px solid var(--color-border);
        box-shadow: var(--shadow-lg);
        z-index: var(--z-drawer);
        padding: 20px 16px;
        overflow-y: auto;
        transform: translateX(100%);
        transition: transform 150ms ease, visibility 150ms ease;
        scrollbar-width: thin;
    }

    .subpanel.open {
        transform: translateX(0);
    }

    .subpanel:not(.open) {
        visibility: hidden;
    }
}
```
- Places it in the `sub` area of the grid, fixes it below the header, and lets it scroll independently.
- At `--subpanel-collapsed` ([[PostCSS]]) and below, places it off the right edge of the screen as a drawer and slides it in with the `open` class. While closed, removes it from focus targets with `visibility: hidden`. Opening and closing are controlled by the [[Subpanel script]].

## Drawer button
```css
.subpanel-drawer-button {
    display: none;
}

@media (--subpanel-collapsed) {
    .subpanel-drawer-button {
        display: flex;
        align-items: center;
        justify-content: center;
        position: fixed;
        bottom: calc(24px + env(safe-area-inset-bottom));
        right: calc(20px + env(safe-area-inset-right));
        width: 44px;
        height: 44px;
        border-radius: 50%;
        background-color: var(--color-bg-accent);
        color: var(--color-accent);
        border: none;
        cursor: pointer;
        box-shadow: var(--shadow-lg);
        z-index: var(--z-drawer-button);
        transition: background-color 150ms ease, transform 150ms ease;
    }
}
```
- Shows a circular button at the bottom right of the screen only when displayed as a drawer. The position takes the safe area into account. It enlarges slightly on hover.
