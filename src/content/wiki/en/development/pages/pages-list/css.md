---
title: Page list CSS
description: Development notes on the CSS for the page list page.
order: 11
tags: [CSS, Lists]
date: 2026-12-17
updated: 2026-12-17
isSubpage: true
stableId: 0d504dec-bc95-47cd-9e52-51f9017f96c5
---
`@styles/pages.css` is the file that describes the styles for the filtering and sorting UI of the [[Page list]]. It is loaded only on the page list. The styles for the list items themselves are handled by [[Main content CSS]].

## Filtering
- `.tag-filter-section` is a bordered panel; `.tag-filter-controls` holds the AND / OR toggle and the clear button, and `.tag-filter-chips` holds the tag chips.
- Buttons take the accent color when `aria-pressed="true"`, and become translucent when disabled (the clear button). Chips are rounded (pill-shaped).
- On keyboard focus, an outline is shown with `:focus-visible`.

## Sorting
- `.page-toolbar` is a row that places the count display and the sorting UI at opposite ends.
- `.page-sort` is a row of a label, a select, and an ascending/descending button, and is not shown while `hidden` (the script shows it only when JavaScript is enabled).
