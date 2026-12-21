---
title: タグライブラリ
description: タグ関連のライブラリの開発メモです。
order: 9
aliases: [tags.ts]
tags: [タグ]
date: 2026-12-07
updated: 2026-12-07
stableId: a7c5afe7-7065-42ab-9792-f481e7e1925e
---
`@lib/tags.ts` は、タグ関連のユーティリティ関数を提供するライブラリです。タグ自体の正規化・検証は [[content.config.ts]] のスキーマ側で行います。

## インポート
```ts
import type { CollectionEntry } from 'astro:content';
import type { Locale } from '@lib/i18n';
import { getUniquePagesByLocale } from '@lib/pages';
```
- `WikiPage` 型は `CollectionEntry<'wiki'>` のエイリアスです。

## getTagMap()
ロケール向けに一意化したページから、タグ→ページ配列の Map を作る関数です。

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
1. <code>[[pages.ts#getUniquePagesByLocale|getUniquePagesByLocale()]]</code> で、指定ロケールを優先して同じスラッグのページを1つに絞ります。これにより、フォールバック表示になるページも対象ロケールのタグ一覧に含まれます。
2. 各ページの `tags` を走査し、タグごとにページを集約します。

タグ一覧ページとタグ別ページ（[[タグページ]]）で使います。並び順は呼び出し側で付けます（一覧はタグ名順、タグ別ページはタイトル順）。
