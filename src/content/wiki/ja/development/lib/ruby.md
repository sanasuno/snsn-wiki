---
title: ルビ表示
description: ルビ表示（Rubyコンポーネントと :ruby 記法）の開発メモです。
order: 26
aliases: [Ruby.astro]
tags: [コンポーネント, 記法]
date: 2026-12-29
updated: 2026-12-29
stableId: e3d30027-ac97-4353-bbcf-e2b964b39ca5
---
`@components/Ruby.astro` はルビ表示のコンポーネントです。記事内記法は `@lib/directives/inline.ts` の `buildRuby`、見た目は `@styles/ruby.css` が担当します。

## 使い方
```astro
<Ruby rt="かんじ" text="漢字" />
```
記事本文ではインラインディレクティブで書きます（トーク投稿でも同じ経路です）。

```md
:ruby[漢字]{rt="かんじ"}
```

## 使用例
これは:ruby[漢字]{rt="かんじ"}です。:ruby[振り仮名]{rt="ふりがな"}のように熟語全体にも付けられます。

## 仕様
- `rt`（読み）は必須です。親文字が空、未知の属性もエラーになります。
- ルビ非対応環境向けに `rp` の括弧を付けます。
- 生HTMLの `<ruby>漢字<rt>かんじ</rt></ruby>` もサニタイザの許可タグに含まれるため、そのまま書けます。
- 検索インデックスには親文字と読みの両方が入ります。
