---
title: Custom CSS
description: Development notes on the custom CSS.
order: 11
tags: [CSS]
date: 2026-12-07
updated: 2026-12-07
stableId: dae87f42-c901-425f-9190-82ec878eb906
---
`@styles/custom.css` is the file for users to add their own styles.

```css
/* ====================================
   カスタムCSSファイル
   このファイルに独自のCSSを記述します
   ==================================== */
```
- It is loaded last in [[MainLayout.astro]], so it can override the standard styles.
- Write your own adjustments in this file so they are not overwritten by updates to snsn-wiki itself.
- For changes to colors and dimensions, replacing the CSS variables ([[Theme CSS variables]], the [[PostCSS]] tokens) is easier to maintain than overriding them directly.
