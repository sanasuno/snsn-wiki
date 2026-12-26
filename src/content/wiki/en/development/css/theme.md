---
title: Theme CSS variables
description: Development notes on the theme CSS variables.
order: 2
aliases: [theme.css]
tags: [CSS, Layout]
date: 2026-11-02
updated: 2026-12-20
stableId: 9fdab049-0d2b-4a07-871c-fb561f985c64
---
`theme.css` is the file that defines CSS variables such as the theme colors.

## Layout dimensions
Defines the dimensions of each part of the layout as CSS variables in `:root`.
- Sets the width and padding of each part using the `layout.tokens.json` values defined in `postcss.config.cjs`.

```css
:root {
    --header-height: 56px;
    --content-padding: var(--content-padding-wide);

    --z-header: 100;
    --z-drawer: 999;
    --z-drawer-button: 1000;
}

@media(--subpanel-collapsed) {
    :root {
        --content-padding: var(--content-padding-medium);
    }
}

@media(--sidebar-collapsed) {
    :root {
        --content-padding: var(--content-padding-narrow);
    }
}
```

## Color variables
The light theme CSS variables are defined in `:root`, and the dark theme CSS variables in `:root[data-theme="dark"]`. Theme switching is done with the `data-theme` attribute ([[Header]]).

The main variables are as follows.
- `--color-bg` / `--color-bg-secondary` / `--color-bg-tertiary` : Background colors (each has a hover variable)
- `--color-bg-accent` / `--color-bg-code` : Accent background and code background
- `--color-bg-mark` / `--color-text-mark` : Background and text colors of search matches (`<mark>`)
- `--color-text` / `--color-text-muted` : Text colors
- `--color-border` / `--color-border-hover` / `--color-border-accent` : Border colors
- `--color-accent` / `--color-accent-hover` / `--color-accent-active` / `--color-accent-light` / `--color-accent-text` : Accent colors
- `--color-link` / `--color-link-hover` / `--color-link-visited` : Link colors
- `--color-wikilink` / `--color-wikilink-missing` : Colors of wikilinks and missing links ([[wikilink.ts]])

## Border radius variables
- `--radius-sm` : Small border radius
- `--radius-md` : Medium border radius
- `--radius-lg` : Large border radius

## Shadow variables
- `--shadow-sm` : Small shadow
- `--shadow-md` : Medium shadow
- `--shadow-lg` : Large shadow

## Transition variables
- `--transition` : Transition

## Font variables
- `--font-sans` : Body font
- `--font-mono` : Monospace font
- `--font-serif` : Serif font

The colors of code blocks (`pre[data-language]`; Sätteri output does not get the `.astro-code` class) are overridden in the dark theme with the `--shiki-dark*` variables.
