---
title: i18n.config.ts
description: i18n.config.ts の開発メモです。
order: 1
aliases: [i18n.config.ts]
tags: [国際化]
date: 2026-10-23
updated: 2026-12-07
stableId: af8e2311-ad3d-4c52-834e-c7c2983c479c
---
`@i18n/i18n.config.ts` は、ロケール登録とデフォルトロケールの設定を記述するファイルです。

## インポート
[[翻訳ファイル]]をインポートします。
```ts
import { ja } from './ja';
import { en } from './en';
import { eo } from './eo';
```

## translations
インポートした翻訳ファイルをすべてまとめたオブジェクトです。
```ts
export const translations = {
    ja,
    en,
    eo,
} as const;
```
- `as const` で読み取り専用にしています。

### defaultLocale
翻訳やページ遷移のフォールバックとして使われるロケールです。
```ts
export const defaultLocale = 'ja' satisfies keyof typeof translations;
```
- `satisfies keyof typeof` で `translations` に登録済みのロケールかどうかを検証します。