---
title: 日付ライブラリ
description: 日付関連のライブラリの開発メモです。
order: 10
aliases: [date.ts]
tags: [開発]
date: 2026-12-07
updated: 2026-12-07
stableId: ec574cbc-8332-44fe-848b-2ffb597e1ab2
---
`@lib/date.ts` は、日付関連のユーティリティ関数を提供するライブラリです。

## インポート
```ts
import { defaultLocale } from '@i18n/i18n.config';
import { t, type Locale } from '@lib/i18n';
```

## formatDate()
日付をロケールに応じた文字列に変換する関数です。

```ts
export function formatDate(date: Date, locale: Locale = defaultLocale): string {
    return date.toLocaleDateString(t('lang.locale', locale), {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC',
    });
}
```
- 表示ロケールは翻訳キー `lang.locale`（例: `ja-JP`）で決まります。ロケールを省略した場合はデフォルトロケールを使います。
- フロントマターの日付は UTC の日付として扱うため、`timeZone: 'UTC'` を指定してタイムゾーンによる日付のずれを防ぎます。

[[メインコンテンツ]] の作成日・更新日表示と、[[一覧項目]] の日付表示で使います。
