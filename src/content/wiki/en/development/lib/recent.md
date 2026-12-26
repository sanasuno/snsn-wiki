---
title: Recent updates library
description: Development notes on the library for extracting recently updated pages.
order: 11
aliases: [recent.ts]
tags: [Development]
date: 2026-12-21
updated: 2026-12-21
stableId: 1a4c2f52-290f-471a-a601-622a8da52d30
---
`@lib/recent.ts` is a library that provides a utility function for extracting recently updated pages. It is shared by the recent updates section of the [[Sidebar]] and the recent updates list on the home page.

## getRecentPages()
Sorts pages that have a date in newest-first order and returns only the specified number of them.

- The date used is the frontmatter `updated ?? date`. Pages with neither are excluded.
- Pages with the same date are kept in a stable order by title (using the collation order of the locale, if one is specified).
- The return value is an array of `{ page, date }`, where `date` is the date used for display and sorting.
- The input is assumed to be an array of pages already made unique by locale (the deduplication is done by `getUniquePagesByLocale()` in [[pages.ts]]).

```ts
export function getRecentPages<T extends DatedPage>(
    pages: readonly T[],
    limit: number,
    locale?: string,
): RecentPage<T>[]
```
