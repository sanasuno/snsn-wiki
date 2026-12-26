---
title: Main script
description: Development notes on the main script.
order: 1
tags: [Layout]
date: 2026-10-26
updated: 2026-12-26
stableId: d6adba26-798f-4602-83dc-0092b4cee195
---
`@scripts/main.ts` is a file that bundles the scripts loaded by the main layout.

```ts
import { themeToggle } from '@scripts/theme';
import { sidebarToggle, sidebarSections, revealCurrentLink } from '@scripts/sidebar';
import { languageSwitch } from '@scripts/languageSwitch';
import { setUpToc } from '@scripts/toc';
import { setupSubpanelDrawer } from '@scripts/subpanel';
import { localizeFallbackLinks } from '@scripts/fallbackLinks';
import { setupHeaderSearch } from '@scripts/headerSearch';
import { setupCodeBlockCopy } from '@scripts/codeBlock';
import { setupLightbox } from '@scripts/lightbox';

themeToggle();
sidebarToggle();
sidebarSections();
revealCurrentLink();
languageSwitch();
setUpToc();
setupSubpanelDrawer();
localizeFallbackLinks();
setupHeaderSearch();
setupCodeBlockCopy();
setupLightbox();
```

- `themeToggle()` : Theme switching ([[Theme script]])
- `sidebarToggle()` / `sidebarSections()` / `revealCurrentLink()` : Sidebar operations ([[Sidebar script]])
- `languageSwitch()` : Language switching ([[Language switch script]])
- `setUpToc()` : Table of contents current-position highlighting ([[Table of contents script]])
- `setupSubpanelDrawer()` : Subpanel drawer ([[Subpanel script]])
- `localizeFallbackLinks()` : Link rewriting in fallback views ([[Fallback link script]])
- `setupHeaderSearch()` : Header search box dropdown ([[Search scripts]])
- `setupCodeBlockCopy()` : Enabling code block copy buttons ([[Code blocks]])
- `setupLightbox()` : Enlarging images in articles ([[Lightbox script]])

Each function does nothing on pages where its target elements do not exist, so they can all be called uniformly on every page. The scripts for the mini graph, graph page, search page, and page list (filtering and sorting) are loaded separately from their respective components and pages.
