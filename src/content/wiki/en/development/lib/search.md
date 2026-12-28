---
title: Search library
description: Development notes on the search-related library.
order: 12
aliases: [search.ts, search/entry.ts, search/build.ts]
tags: [Development, Search]
date: 2026-12-16
updated: 2026-12-25
stableId: e5209cf2-e690-4a5a-bd1a-22546e155bfd
---
Search works by reading, on the client, a static index JSON generated at build time (`/<locale>/api/search.json`) and narrowing down by substring match. There is no server-side search engine.

## Structure
| File | Role |
|---|---|
| `@lib/search/entry.ts` | The DTO type `SearchEntry`, validation, normalization, query tokenization |
| `@lib/search/query.ts` | `searchEntries()` execution and scoring |
| `@lib/search/text.ts` | `mdToText()` and code-block extraction |
| `@lib/search/highlight.ts` | Highlighting and snippet extraction |
| `@lib/pagination.ts` | `paginate()`, `getPageNumbers()` (independent of search) |
| `@lib/search/build.ts` | Build-time only. `buildSearchIndex(locale)` builds the index |
| `@lib/search/entry-build.ts` | Pure function `toSearchEntry()` converting one article to a search entry |
| `src/pages/[locale]/api/search.json.ts` | The index JSON endpoint for each locale |
| `@scripts/header-search.ts` | The header search box. A dropdown while typing (top 8 results), Enter goes to the search page |
| `@scripts/search-page.ts` | The search page. Treats `?q=` / `?page=` as the initial state and updates the results and URL as the user types or moves between pages |
| `@scripts/search-render.ts` | Shared helpers for rendering results (built with `textContent` and `<mark>`, without using `innerHTML`) |
| `@scripts/search-loader.ts` | The shared index loader `loadSearchIndex(locale)` (cached per locale; on failure the cache is discarded and the next attempt retries) |

## Index (DTO)
`CollectionEntry` is not output as-is; it is turned into a DTO with only the necessary fields.

```ts
export interface SearchEntry {
    id: string;          // ページID（URL 生成に使う）
    locale: Locale;      // 記事本文のロケール（表示ロケールと異なる場合はフォールバック）
    isSubpage: boolean;  // サブページかどうか
    category?: string;   // 末端カテゴリのパス（サブページは親ページ基準。ビルド時に導出済み）
    title: string;
    aliases?: string[];  // 別名（スラッグや他の表記。無ければ省略）
    body: string;        // Markdown 除去済み本文プレーンテキスト全文（上限20000字）
    code?: string;       // コードブロックの中身（空白を畳んだテキスト、最大8000字）
    tags: string[];
    date?: string;       // 作成日 YYYY-MM-DD（無ければ省略）
    updated?: string;    // 更新日 YYYY-MM-DD（無ければ省略）
}
```

- Articles are selected with `getUniquePagesByLocale()` from [[pages.ts]], which prefers the display locale and consolidates to one entry per slug. In locales without a translated article, the fallback article is included, so at present the en/eo indexes are almost identical to ja. As translations increase, the contents will differ per locale.
- The search targets are `title` / `aliases` / `tags` / `body` / `code`. `aliases` are the frontmatter aliases, and they match with the same weight as the title (so that pages can be found by file name, etc.). Image alt text and the contents of autolinks (such as `<https://…>`) also remain in `body`. The contents of code blocks are not removed: `extractCodeText()` strips only the fence and the language name and keeps the rest in `code`, so searches hit on `const` and function names too. Inline code also keeps its contents in `body`. Markdown symbols themselves (fences, heading markers, link URLs, etc.) do not produce hits.
- For results that match only in code, the snippet is also taken from the code (`extractEntrySnippet()`).
- The full body text is searchable (the `body` limit is 20,000 characters and the `code` limit is 8,000 characters; as of 2026-12-16, all articles are within both limits). Because the index is loaded lazily, browsing without using search is unaffected. If the number of articles grows and the index becomes heavy, lowering the `body` limit is the adjustment point.

## Search specification
- The query is split on whitespace (including full-width spaces), and multiple words are combined with AND.
- Comparison is substring matching after NFKC normalization and lowercasing, so case and full-width/half-width differences are ignored. Japanese is matched as substrings without word segmentation.
- Results are ordered by score (title/alias match 3 > tag match 2 > body/code match 1; ties are ordered by title in the display locale).
- Both the header and the search page use `<form role="search">`, so even without JavaScript, pressing Enter navigates to the search page with `?q=` attached. The input field has a `<label>` (visually hidden), and the dropdown is marked up as an ordinary list with links, not a combobox/listbox. Up/down key selection and Enter navigation only handle the appearance (`is-active`) and navigation. The result count on the search page is `aria-live="polite"`.
- In the header, the index is loaded lazily on first focus (so that it is not fetched immediately on every page). If loading fails, it is retried on the next focus or input.
- The header dropdown shows the top 8 results. The search page shows 50 results per page; if there are more than 50, pagination is shown and the currently displayed range is included in the count display. Input is processed with a debounce of 150ms / 200ms respectively.
- Slicing out pages is handled by `paginate()` (out-of-range page numbers are corrected), and the pagination numbers by `getPageNumbers()` (showing the first, last, and the neighbors of the current page, omitting distant numbers).
- Loading the index is shared between the header and the search page via `loadSearchIndex()` in `@scripts/search-loader.ts` (fetched only once per locale; on failure the cache is discarded and the next attempt retries).
- Key operations during IME composition (`isComposing`) do not select or confirm dropdown candidates. On the search page, a request number guarantees ordering so that old search results do not overwrite newer input.

## Tests
`tests/search.test.ts` pins down the splitting, AND condition, weighting, normalization, preservation of code block contents (`extractCodeText()`), DTO validation, and pagination (`paginate()` / `getPageNumbers()`). If you change the search specification, update the tests as well.

Routes are in [[Route list]], and the endpoint is under `api/`, the same as [[Graph API]].

When converting body text (`mdToText()`), only the structural parts of the custom syntax (notation names and attributes such as `:::infobox{src="…"}`, closing lines such as `::::tabs`) are removed; labels, tab names, and body text remain. This prevents false hits on attribute values and notation leaking into snippets. Notation quoted inside code blocks and inline code remains as text, and unknown inline directives also remain as the original string, matching rendering.
