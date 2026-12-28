---
title: カラムレイアウト
description: カラムレイアウト（Columns/Colコンポーネントと ::::columns 記法）の開発メモです。
order: 24
aliases: [Columns.astro, Col.astro]
tags: [コンポーネント, 記法]
date: 2026-12-28
updated: 2026-12-28
stableId: 7dec33e7-f2b9-4e63-bbaf-210ee3468b25
---
`@components/Columns.astro` / `@components/Col.astro` はカラムレイアウトのコンポーネントです。記事内記法は `@lib/directives/index.ts` の `remarkDirectives`、見た目は `@styles/columns.css` が担当します。

## 使い方
```astro
<Columns cols={2}>
    <Col>左カラム</Col>
    <Col>右カラム</Col>
</Columns>
```
記事本文ではコンテナディレクティブの入れ子で書きます（トーク投稿でも同じ経路です）。

```md
::::columns{cols=2}
:::col
左カラム
:::
:::col
右カラム
:::
::::
```

## 使用例
::::columns{cols=2}
:::col
左カラムです。:kbd[Ctrl] のような独自記法もカラム内で使えます。
:::
:::col
右カラムです。カラム数が合わない場合は折り返して複数行になります。
:::
::::

## 仕様
- `cols` は2〜4の整数です。省略時は幅に応じて自動で並びます（最小200px）。範囲外・小数はエラーになります。
- `cols` はインラインstyleではなく `data-cols` 属性で持ちます。記事描画のサニタイザが `grid-template-columns` を落とすためです。
- 640px以下の画面では1カラムに畳みます。
- カラムなし、カラム以外の子要素、`::::columns` の外の `:::col` はエラーになります。
