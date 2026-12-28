---
title: ページ絞り込みスクリプト
description: ページ一覧のタグ絞り込みスクリプトの開発メモです。
order: 11
aliases: [page-filter.ts]
tags: [一覧]
date: 2026-12-17
updated: 2026-12-17
stableId: aa75425e-8129-4cb9-89f4-ab3b8ae81d22
---
`@scripts/page-filter.ts` は、[[ページ一覧]] のタグ絞り込みを担当するスクリプトです。[[ページ一覧]] から読み込まれます。

## setupPageFilter()
- 絞り込みUI（`#tag-filter`）と件数表示（`#page-counter`）が無いページでは何もしません。
- 一覧項目（`.list-page-item[data-tags]`）の `data-tags`（JSON）を読み、項目ごとのタグ集合を作ります（[[一覧項目]]）。
- タグチップのクリックで選択を切り替え、AND / OR ボタンで絞り込み方式を、クリアボタンで選択解除を行います。選択状態は `aria-pressed` に反映します。
- 条件に合わない項目は `hidden` で隠し、件数表示を「表示件数 / 全件数」に更新します。選択が無い場合は全件表示で件数のみ表示します。
- JavaScript が無効な場合は絞り込みUI自体を表示しないため、初期化の最後にUIの `hidden` を外します。
