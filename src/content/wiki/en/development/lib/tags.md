---
title: Tags library
description: Development notes on the tag-related library.
order: 9
aliases: [tags.ts]
tags: [Tags]
date: 2026-12-07
updated: 2026-12-07
stableId: a7c5afe7-7065-42ab-9792-f481e7e1925e
---
`@lib/tags.ts` is a library that provides tag-related utility functions. Normalization and validation of the tags themselves are done on the schema side in [[content.config.ts]].

## Imports
```ts
import type { CollectionEntry } from 'astro:content';
import type { Locale } from '@lib/i18n';
import { getUniquePagesByLocale } from '@lib/pages';
```
- The `WikiPage` type is an alias for `CollectionEntry<'wiki'>`.

## getTagMap()
A function that creates a Map from tags to arrays of pages, from the pages made unique for a locale.

```ts
export function getTagMap(pages: WikiPage[], locale: Locale): Map<string, WikiPage[]> {
    const map = new Map<string, WikiPage[]>();
    for (const page of getUniquePagesByLocale(pages, locale)) {
        for (const tag of page.data.tags) {
            const list = map.get(tag) ?? [];
            list.push(page);
            map.set(tag, list);
        }
    }
    return map;
}
```
1. With <code>[[pages.ts#getUniquePagesByLocale|getUniquePagesByLocale()]]</code>, pages with the same slug are narrowed down to one, preferring the specified locale. This means pages that are shown as fallbacks are also included in the tag list of the target locale.
2. Scans each page's `tags` and aggregates the pages by tag.

It is used on the tag list page and the per-tag pages ([[Tag page]]). Ordering is applied by the caller (the list by tag name, the per-tag pages by title).
