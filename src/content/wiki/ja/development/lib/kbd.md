---
title: キー表示
description: キーの組み合わせ表示（Kbdコンポーネントと :kbd 記法）の開発メモです。
order: 18
aliases: [kbd.ts, Kbd.astro]
tags: [コンポーネント, 記法]
date: 2026-12-28
updated: 2026-12-28
stableId: 0752b768-98b2-49d9-aee5-2734d5575ae4
---
`@components/Kbd.astro` はキーの組み合わせを表示するコンポーネントです。パースは `@lib/kbd.ts` の `parseKeys`、記事内記法は `@lib/directives/index.ts` の `remarkDirectives` が担当します。見た目は `@styles/kbd.css` で、生HTMLの `<kbd>` にも効きます。

## 使い方
```astro
<Kbd keys="Ctrl+Shift+P" />
```
記事本文ではインラインディレクティブで書きます（トーク投稿でも同じ経路です）。

```md
保存は :kbd[Ctrl+Shift+P] です
```
保存は :kbd[Ctrl+Shift+P] です

## パース仕様
- キーは `+` 区切りで、前後の空白は無視します。
- `++` はキー名中のリテラルな `+` です（`Ctrl++` は「Ctrl+」という1キー）。
- `+` キー自体は単独で `+`、組み合わせでは `Ctrl+ ++` と書きます。
- 空の `:kbd[]` はエラーです。未知のインラインディレクティブは通常の文章でも起こるため、元の文字列として残します。
- 描画は `<kbd class="kbd-combo"><kbd>Ctrl</kbd>…</kbd>` と、組み合わせ全体を外側の `kbd` で包みます。
