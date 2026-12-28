---
title: Tabs
description: Development notes on tabs (the Tabs/Tab components and ::::tabs syntax).
order: 23
aliases: [Tabs.astro, Tab.astro]
tags: [component, syntax]
date: 2026-12-28
updated: 2026-12-28
stableId: 673719d5-1c23-4123-869a-e1a76c8bb2f7
---
`@components/Tabs.astro` / `@components/Tab.astro` are the tab components. The article syntax is handled by `remarkDirectives` in `@lib/directives/index.ts`, initialization by `@scripts/tabs.ts`, and styling by `@styles/tabs.css`.

## Usage
```astro
<Tabs>
    <Tab label="概要">本文</Tab>
    <Tab label="詳細">本文</Tab>
</Tabs>
```
In article bodies, write it as nested container directives (talk posts go through the same path).

```md
::::tabs
:::tab[概要]
本文
:::
:::tab[詳細]
本文
:::
::::
```

::::tabs
:::tab[概要]
本文
:::
:::tab[詳細]
本文
:::
::::

## Rules
- Without JS, all panels stack vertically and stay readable. Inactive panels are hidden only after initialization. Printing also shows all panels.
- The initialization script generates navigation buttons from each panel's `data-label`. It sets `role="tablist"` / `tab` / `tabpanel` and `aria-selected`, and supports arrow keys, Home, and End.
- Nested tabs work independently because only direct child panels are targeted.
- A missing label, no panels, a non-tab child, or a `:::tab` outside `::::tabs` is an error.
- Headings inside panels appear in the table of contents, and the body is included in the search index.
