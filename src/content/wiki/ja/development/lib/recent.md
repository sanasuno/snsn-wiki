---
title: 最近の更新ライブラリ
description: 最近更新されたページの抽出ライブラリの開発メモです。
order: 11
aliases: [recent.ts]
tags: [開発]
date: 2026-12-21
updated: 2026-12-21
stableId: 1a4c2f52-290f-471a-a601-622a8da52d30
---
`@lib/recent.ts` は、最近更新されたページを抽出するユーティリティ関数を提供するライブラリです。[[サイドバー]] の最近の更新セクションとトップページの最近の更新一覧で共用します。

## getRecentPages()
日付を持つページを新しい順に並べ、指定件数だけ返します。

- 日付はフロントマターの `updated ?? date` を使います。どちらも無いページは除外します。
- 同日のページはタイトル順（ロケール指定時はそのロケールの照合順）で安定させます。
- 戻り値は `{ page, date }` の配列で、`date` は表示・ソートに使った日付です。
- 入力はロケールで一意化済みのページ配列を想定します（一意化は [[pages.ts]] の `getUniquePagesByLocale()`）。

```ts
export function getRecentPages<T extends DatedPage>(
    pages: readonly T[],
    limit: number,
    locale?: string,
): RecentPage<T>[]
```
