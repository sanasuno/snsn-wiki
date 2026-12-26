---
title: Search CSS
description: Development notes on the CSS for the search page.
order: 12
tags: [CSS, Search]
date: 2026-12-17
updated: 2026-12-21
isSubpage: true
stableId: ea1bd484-e5d8-417e-b3d4-4e2afe8a8753
---
`@styles/search.css` is the file that describes the styles for the [[Search page]]. It is loaded only on the search page. The styles for the header search field and dropdown are handled by [[Header CSS]].

## Search bar and results
- `.search-bar` is a bordered row that arranges an icon, the input field, and the clear button horizontally; `.search-input` has no border and uses the remaining width.
- `.search-status` is the status display for the count, no results, and so on.
- `.search-results` removes the list styling, and each `.search-result` is enclosed in a border. It consists of a title (`.search-result-title`), a snippet (`.search-result-snippet`), and date and tag meta information (`.search-result-meta` / `.search-result-tag`).
- Matched parts are wrapped in a `<mark>` element. The colors use the `--color-bg-mark` / `--color-text-mark` tokens from [[Theme CSS variables]], switching between the light and dark themes (defined in `@styles/base.css`).
- The category chip is `.search-result-category`, and the fallback badge is `.search-result-fallback`.
- Pagination (`.search-pagination`) is centered and wraps. Links are `.search-page-link`, and the current page is emphasized in the accent color with `aria-current="page"`.
