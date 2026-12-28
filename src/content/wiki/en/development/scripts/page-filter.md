---
title: Page filter script
description: Development notes on the tag filter script for the page list.
order: 11
aliases: [page-filter.ts]
tags: [Lists]
date: 2026-12-17
updated: 2026-12-17
stableId: aa75425e-8129-4cb9-89f4-ab3b8ae81d22
---
`@scripts/page-filter.ts` is the script responsible for tag filtering on the [[Page list]]. It is loaded from [[Page list]].

## setupPageFilter()
- Does nothing on pages without the filter UI (`#tag-filter`) and the count display (`#page-counter`).
- Reads `data-tags` (JSON) of each list item (`.list-page-item[data-tags]`) and builds a tag set per item ([[List item]]).
- Clicking a tag chip toggles its selection; the AND / OR buttons switch the filtering mode, and the clear button clears the selection. The selection state is reflected in `aria-pressed`.
- Items that do not match the conditions are hidden with `hidden`, and the count display is updated to "shown / total". With no selection, all items are shown and only the count is displayed.
- Since the filter UI itself is not shown when JavaScript is disabled, the UI's `hidden` is removed at the end of initialization.
