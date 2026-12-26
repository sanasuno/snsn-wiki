---
title: Base CSS
description: Development notes on the base CSS.
order: 3
tags: [Development notes]
date: 2026-10-20
stableId: 11bf1e70-2deb-4c84-a209-cc088ff49b0f
---
`@styles/base.css` is the file that describes the overall styles.

## Universal selector reset
```css
*,
*::before,
*::after {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}
```
- Sets the spacing, such as `margin` and `padding`, of all elements (including pseudo-elements) to zero.
- `box-sizing: border-box` : Includes `padding` and `border` in `width` / `height`. This prevents misalignment caused by padding overflowing.

## Basic settings
Applies the basic settings to the `html` element.

```css
html {
    font-size: 100%;
    scroll-padding-top: calc(var(--header-height) + 8px);
    scroll-behavior: smooth;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
}
```

- `font-size` : Sets the font size that serves as the reference value for the `rem` unit.
- `scroll-padding-top` : Reserves space so that, when jumping via an anchor link, the heading does not touch the fixed header.
- `scroll-behavior` : Makes scrolling within the page smooth.
- `-webkit-font-smoothing` : Smooths font rendering.
- `-moz-osx-font-smoothing` : Smooths font rendering.

## Reduced motion support
For users with `prefers-reduced-motion: reduce`, disables smooth scrolling and transitions/animations.
```css
@media (prefers-reduced-motion: reduce) {
    html {
        scroll-behavior: auto;
    }
    *,
    *::before,
    *::after {
        transition-duration: 0.01ms !important;
        animation-duration: 0.01ms !important;
    }
}
```

## Base styles
Sets the base styles for the `body` element.
```css
body {
    margin: 0;
    padding: 0;
    font-family: var(--font-sans);
    background-color: var(--color-bg);
    color: var(--color-text);
    line-height: 1.6;
}
```
- `margin: 0;` and `padding: 0;` are also set by the universal selector, but are guaranteed here as a defensive declaration.

## Hidden elements
Hides elements with the `[hidden]` attribute.
```css
[hidden] {
    display: none !important;
}
```
- `!important` ensures they are hidden.

## Skip link
Sets the styles for the [[Header#Skip link|skip link]].
```css
.skip-link {
    position: absolute;
    left: 8px;
    top: -100px;
    z-index: calc(var(--z-header) + 1);
    padding: 8px 12px;
    background-color: var(--color-bg);
    color: var(--color-accent-text);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
}

.skip-link:focus {
    top: 8px;
}
```
- Places it off-screen with `position: absolute` and shows it on screen when focused.
