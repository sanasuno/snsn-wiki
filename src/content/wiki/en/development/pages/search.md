---
title: Search page
description: Development notes on the search page.
order: 10
tags: [Routing, Search]
date: 2026-12-17
updated: 2026-12-21
stableId: 36340749-f60d-4c4a-9a33-770dedb12323
---
`./src/pages/[locale]/search.astro` is the file that displays the search page (`/<locale>/search/`). See the [[Search library]] for the search specification and index format, and the [[Route list]] for the route.

## Structure
- The search form (`role="search"`) submits via GET to the same search page, and the input field's `name="q"` becomes the initial query. Even with JavaScript disabled, submitting the form navigates to a URL with `?q=`, but rendering the results requires JavaScript.
- The input field has a visually hidden `<label>`, and the clear button has an `aria-label`.
- The count, no-results, loading, and error states are shown in `#search-status` (`role="status"`, `aria-live="polite"`), and results are rendered in the `#search-results` list.
- If there are 2 or more pages of results, pagination is shown in `#search-pagination` (`<nav>`). `#search-status` gets `tabindex="-1"` so it can be the focus target after page navigation.
- The locale and status texts are passed to the script via the container's `data-locale` / `data-msg-*` attributes.
- The alternate links are the search pages of all locales. The subpanel is not shown (`showSubpanel={false}`, `type="list"`). Because the search results page itself should not be indexed by search engines, `noindex={true}` is set and it is also excluded from the sitemap ([[astro.config.ts]]).

## Behavior
Behavior is handled by `search-page.ts` from the [[Search scripts]]. It searches using the URL's `?q=` / `?page=` as the initial state, and updates the results and URL (History API) in response to input and page navigation. The index is fetched from `/<locale>/api/search.json` under the same `api/` as the [[Graph API]]. The appearance is handled by [[Search CSS]].

## Translation keys
`search.resultsCountPaged` (the display range guide when there are multiple pages) / `search.pagination` / `search.pagination.prev` / `search.pagination.next` / `search.pagination.page`
