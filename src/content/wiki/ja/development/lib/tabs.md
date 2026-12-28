---
title: タブ表示
description: タブ表示（Tabs/Tabコンポーネントと ::::tabs 記法）の開発メモです。
order: 23
aliases: [Tabs.astro, Tab.astro]
tags: [コンポーネント, 記法]
date: 2026-12-28
updated: 2026-12-28
stableId: 673719d5-1c23-4123-869a-e1a76c8bb2f7
---
`@components/Tabs.astro` / `@components/Tab.astro` はタブ表示のコンポーネントです。記事内記法は `@lib/directives/index.ts` の `remarkDirectives`、初期化は `@scripts/tabs.ts`、見た目は `@styles/tabs.css` が担当します。

## 使い方
```astro
<Tabs>
    <Tab label="概要">本文</Tab>
    <Tab label="詳細">本文</Tab>
</Tabs>
```
記事本文ではコンテナディレクティブの入れ子で書きます（トーク投稿でも同じ経路です）。

```md
::::tabs
:::tab[概要]
本文
:::
:::tab[詳細]
本文
:::
::::
```

::::tabs
:::tab[概要]
本文
:::
:::tab[詳細]
本文
:::
::::

## 仕様
- JS無効時は全パネルが縦に並んで読めます。初期化後にだけ非アクティブパネルを隠します。印刷時も全パネルが出ます。
- ナビゲーションボタンは初期化スクリプトがパネルの `data-label` から生成します。`role="tablist"` / `tab` / `tabpanel` と `aria-selected` を付け、矢印キー・Home・Endで移動できます。
- ネストしたタブは直接の子パネルだけを対象にするため独立に動きます。
- ラベルなし、パネルなし、タブ以外の子要素、`::::tabs` の外の `:::tab` はエラーになります。
- パネル内の見出しは目次に含まれ、本文は検索インデックスにも入ります。
