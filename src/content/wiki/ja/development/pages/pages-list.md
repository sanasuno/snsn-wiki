---
title: ページ一覧
description: ページ一覧ページの開発メモです。
order: 9
tags: [ルーティング, 一覧]
date: 2026-12-17
updated: 2026-12-17
stableId: c5ef139f-7e2a-4252-a8e8-09d450112a7b
---
`./src/pages/[locale]/pages.astro` は、全ウィキページの一覧ページ（`/<locale>/pages/`）を表示するファイルです。タグによる絞り込みと並び替えができます。ルートは [[ルート一覧]] を参照してください。

## データ
- 公開ページをそのロケール優先で一意化し（[[pages.ts]] の `getUniquePagesByLocale()`）、初期表示はタイトル順です。
- タグ一覧は [[tags.ts]] の `getTagMap()` から作り、タグ名順に並べます。各タグには件数を表示します。
- 一覧項目は [[一覧項目]] です。項目の `data-tags` / `data-title` / `data-date` / `data-updated` をクライアントスクリプトが読みます。
- 代替リンクは全ロケールのページ一覧です。サブパネルは表示しません（`showSubpanel={false}`、`type="list"`）。

## 絞り込みと並び替え
絞り込みUI（`#tag-filter`）と並び替えUI（`#page-sort`）は、JavaScript が無効な環境では表示されません（初期状態は `hidden` で、スクリプトが表示します）。その場合も一覧自体は全件表示されます。

- 絞り込みは [[ページ絞り込みスクリプト]] が担当します。タグチップの選択で AND / OR 絞り込みを行い、件数表示（`#page-counter`、`role="status"`）を更新します。
- 並び替えは [[ページ並び替えスクリプト]] が担当します。タイトル・作成日・更新日と昇順・降順を切り替えられます。
- 見た目は [[ページ一覧 CSS]] が担当します。

## 翻訳キー
`pages.title` / `pages.description` / `pages.filterByTag` / `pages.clearFilters` / `pages.sort` ほか並び替え関連キーを使います（[[翻訳キー]]）。
