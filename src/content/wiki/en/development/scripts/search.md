---
title: Search scripts
description: Development notes on the header search and search page scripts.
order: 13
aliases: [header-search.ts, search-page.ts, search-render.ts, search-loader.ts]
tags: [Search]
date: 2026-12-17
updated: 2026-12-25
stableId: 28d2263e-617e-47ad-a3b7-33212d5ca550
---
There are four client scripts around search. For the search specification and index format, see [[Search library]].

## header-search.ts
`setupHeaderSearch()` handles the dropdown of the search box in the [[Header]]. It is called from the [[Main script]].

- The index is lazily loaded on first focus via the shared loader `loadSearchIndex()` (search-loader.ts, described below). If loading fails, it retries on the next focus or input.
- Input is processed with a 150ms debounce, and the top 8 results are shown with title and snippet. A "See all results" link (a link to the search page with `?q=`) is appended at the end. If there are no results, that is indicated.
- The up/down keys select a candidate (updating `aria-activedescendant` and `aria-selected`); Enter goes to the selected candidate, and Enter with no candidate selected submits the form and navigates to the [[Search page]]. The dropdown closes on Escape (even without focus in the input), on an outside click, or when focus moves outside the search box; pressing ArrowDown while closed reopens it if there is a query.
- Key operations during IME composition (`isComposing`) do not select or confirm candidates. If focus had moved outside the search box before loading or the debounce finished, the dropdown is not opened.

## search-page.ts
The script loaded from the [[Search page]].

- Searches with the URL's `?q=` / `?page=` as the initial state, and updates the results and URL (`history.replaceState`) as input changes (200ms debounce). Changing the query returns to the first page. The clear button clears the query and returns focus to the input.
- Results are 50 per page, showing title, category chip, snippet, creation/update date (with `<time datetime>`), and tag links. Results with no article in the display locale get the same fallback badge as the list page (indicating it is untranslated, with the language name). When there are more than 50 results, the count display also shows the range being displayed. The count, no-results, loading, and error states are shown in a status display (`aria-live="polite"`).
- Pagination links are ordinary `<a href>` elements. A normal click renders in place and leaves a history entry with `history.pushState`; a click with a modifier key is left to the browser's default behavior. After moving, focus moves to the count display and the page scrolls to the search box position.
- On browser back/forward (`popstate`), the query and page are restored from the URL. An out-of-range `page` is corrected to a valid value and the URL is rewritten as well.
- The index is loaded with the shared loader `loadSearchIndex()`. If loading fails, it retries on the next input or submission.
- A request number guarantees ordering so that input changing while the index is loading does not overwrite with stale results.

## search-loader.ts
The shared loader for the index (`/<locale>/api/search.json`).

- `loadSearchIndex(locale)` caches the fetch result (Promise) per locale and shares it between the header and the search page. The fetch result is validated with `parseSearchIndex()` from [[search.ts]].
- If loading fails, the cache is discarded, so the next call retries.

## search-render.ts
Rendering helpers shared by the header and the search page.

- `searchEntryUrl()` returns the wiki page URL of a search entry in the display locale.
- `appendHighlighted()` appends text with the query-matching parts wrapped in `<mark>` to a parent element. It is built with `textContent` and text nodes rather than `innerHTML`, so HTML in titles or body text is never executed as-is.
