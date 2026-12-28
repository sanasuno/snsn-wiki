---
title: Page sort script
description: Development notes on the page list sorting script.
order: 12
aliases: [page-sort.ts]
tags: [Lists]
date: 2026-12-17
updated: 2026-12-17
stableId: 02cf2f1f-4ea7-4959-a878-d548eb76b1d6
---
`@scripts/page-sort.ts` is the script responsible for sorting the [[Page list]]. It is loaded from the [[Page list]].

## setupPageSort()
- Does nothing on pages without the sort UI (`#page-sort`, `#page-sort-key`, `#sort-order`) and the list (`#page-list`).
- Reads each list item's `data-title` / `data-date` / `data-updated` ([[List item]]) and sorts by title, creation date, or update date. Title comparison uses an `Intl.Collator` for the display language.
- When the sort key is switched, the default direction is ascending for title and descending (newest first) for dates. The ascending/descending button reverses it.
- Items without a date are placed at the end in both ascending and descending order, and ties are stabilized by ascending title. The `hidden` set by filtering is carried over after sorting.
- When sorting by creation date, each item's date display is switched to the creation date (items without a creation date show no date).
- When JavaScript is disabled, the sort UI itself is not shown, so initialization removes the UI's `hidden`. To account for the browser restoring the select value, the order is matched on initial display.
