---
title: Header CSS
description: Development notes on the header CSS.
order: 5
tags: [Layout, CSS]
date: 2026-12-07
updated: 2026-12-07
isSubpage: true
stableId: 8c8bc32b-017d-4516-9ee1-691d54158f60
---
`@styles/header.css` is the file that describes the styles for the [[Header]].

## Header itself
```css
.site-header {
    /* sticky でスクロールに追従する */
}
```
- `.site-header`: The header itself. It follows scrolling with `position: sticky`.
- `.site-header :is(a, button):focus-visible`: Unifies the focus display.
- `.site-header > :not(.header-site-title)`: Prevents elements other than the site title from shrinking.

## Sidebar toggle button
```css
.sidebar-toggle {
    display: none;
}

@media (--sidebar-collapsed) {
    .sidebar-toggle {
        display: flex;
    }
}
```
- Shown only under `--sidebar-collapsed` ([[PostCSS]]). Switching the icon (`fa-bars` / `fa-xmark`) is done by the [[Sidebar script]].

## Site title and navigation
- `.header-site-title`: The site title. Truncated with an ellipsis when long.
- `.header-nav` / `.header-nav a`: The header navigation. The link for the current page is emphasized with the `active` class.
- `.header-nav-link.has-icon .header-nav-label`: Controls the label display of links with icons.
- Under `--sidebar-collapsed` the navigation itself is hidden, and under `--header-compact` the labels are hidden so only icons are shown.

## Theme toggle button
- `.theme-toggle`: The theme toggle button.
- `.theme-toggle .theme-icon-light` / `.theme-icon-dark`: Shows the sun/moon icon depending on `data-theme`. Switching the theme itself is done by the [[Theme script]].

## Language switcher
The language switcher is a `<details>` element dropdown ([[Header]]).

- `.language-switcher`: The dropdown itself. It is the reference for positioning the menu.
- `.language-switcher > summary`: The open/close button. The default marker (`::-webkit-details-marker`) is removed.
- `.language-switcher:has(> summary:focus-visible)`: Applies the focus display to the `summary` side.
- `.language-switcher-menu`: The language list menu. Absolutely positioned below the `summary`.
- `.language-switcher-menu a` / `a[aria-current]`: Language links. The current locale is emphasized.
- `.language-switcher-arrow`: The arrow icon. It rotates while open.
