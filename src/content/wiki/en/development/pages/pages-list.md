---
title: Page list
description: Development notes on the page list page.
order: 9
tags: [Routing, Lists]
date: 2026-12-17
updated: 2026-12-17
stableId: c5ef139f-7e2a-4252-a8e8-09d450112a7b
---
`./src/pages/[locale]/pages.astro` is the file that displays the list page of all wiki pages (`/<locale>/pages/`). It supports filtering by tag and sorting. See the [[Route list]] for the route.

## Data
- Published pages are deduplicated with preference for that locale (`getUniquePagesByLocale()` from [[pages.ts]]), and the initial display is in title order.
- The tag list is built from `getTagMap()` in [[tags.ts]] and sorted by tag name. A count is shown for each tag.
- List items are [[List item]]. The client scripts read each item's `data-tags` / `data-title` / `data-date` / `data-updated`.
- The alternate links are the page lists of all locales. The subpanel is not shown (`showSubpanel={false}`, `type="list"`).

## Filtering and sorting
The filtering UI (`#tag-filter`) and sorting UI (`#page-sort`) are not shown in environments where JavaScript is disabled (they start out `hidden`, and the scripts show them). Even then, the list itself shows all items.

- Filtering is handled by the [[Page filter script]]. Selecting tag chips performs AND / OR filtering and updates the count display (`#page-counter`, `role="status"`).
- Sorting is handled by the [[Page sort script]]. Title, creation date, and updated date, and ascending/descending order, can be switched.
- The appearance is handled by [[Page list CSS]].

## Translation keys
It uses `pages.title` / `pages.description` / `pages.filterByTag` / `pages.clearFilters` / `pages.sort` and other sorting-related keys ([[Translation keys]]).
