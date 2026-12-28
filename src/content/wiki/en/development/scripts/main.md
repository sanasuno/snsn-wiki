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
import { setupThemeToggle } from '@scripts/theme';
import { setupSidebarToggle, setupSidebarSections, setupRevealCurrentLink } from '@scripts/sidebar';
import { languageSwitch } from '@scripts/language-switch';
import { setupToc } from '@scripts/toc';
import { setupSubpanelDrawer } from '@scripts/subpanel';
import { setupFallbackLinks } from '@scripts/fallback-links';
import { setupHeaderSearch } from '@scripts/header-search';
import { setupCodeBlockCopy } from '@scripts/code-block';
import { setupLightbox } from '@scripts/lightbox';

setupThemeToggle();
setupSidebarToggle();
setupSidebarSections();
setupRevealCurrentLink();
setupLanguageSwitch();
setupToc();
setupSubpanelDrawer();
setupFallbackLinks();
setupHeaderSearch();
setupCodeBlockCopy();
setupLightbox();
```

- `setupThemeToggle()` : Theme switching ([[Theme script]])
- `setupSidebarToggle()` / `setupSidebarSections()` / `setupRevealCurrentLink()` : Sidebar operations ([[Sidebar script]])
- `setupLanguageSwitch()` : Language switching ([[Language switch script]])
- `setupToc()` : Table of contents current-position highlighting ([[Table of contents script]])
- `setupSubpanelDrawer()` : Subpanel drawer ([[Subpanel script]])
- `setupFallbackLinks()` : Link rewriting in fallback views ([[Fallback link script]])
- `setupHeaderSearch()` : Header search box dropdown ([[Search scripts]])
- `setupCodeBlockCopy()` : Enabling code block copy buttons ([[Code blocks]])
- `setupLightbox()` : Enlarging images in articles ([[Lightbox script]])

Each function does nothing on pages where its target elements do not exist, so they can all be called uniformly on every page. The scripts for the mini graph, graph page, search page, and page list (filtering and sorting) are loaded separately from their respective components and pages.
