---
title: 検索ページ
description: 検索ページの開発メモです。
order: 10
tags: [ルーティング, 検索]
date: 2026-12-17
updated: 2026-12-21
stableId: 36340749-f60d-4c4a-9a33-770dedb12323
---
`./src/pages/[locale]/search.astro` は、検索ページ（`/<locale>/search/`）を表示するファイルです。検索の仕様とインデックスの形式は [[検索ライブラリ]]、ルートは [[ルート一覧]] を参照してください。

## 構成
- 検索フォーム（`role="search"`）は同じ検索ページへ GET 送信し、入力欄の `name="q"` が初期クエリになります。JavaScript が無効でもフォーム送信で `?q=` 付き URL へ遷移しますが、結果の描画には JavaScript が必要です。
- 入力欄には視覚的には隠した `<label>` を付け、クリアボタンには `aria-label` を付けます。
- 件数・無結果・読み込み中・エラーは `#search-status`（`role="status"`、`aria-live="polite"`）に表示し、結果は `#search-results` のリストに描画します。
- 結果が2ページ以上ある場合は、`#search-pagination`（`<nav>`）にページ送りを表示します。`#search-status` はページ移動後のフォーカス先にするため、`tabindex="-1"` を付けます。
- ロケールと状態文言は、コンテナの `data-locale` / `data-msg-*` 属性でスクリプトへ渡します。
- 代替リンクは全ロケールの検索ページです。サブパネルは表示しません（`showSubpanel={false}`、`type="list"`）。検索結果ページ自体は検索エンジンに載せないため `noindex={true}` を付け、サイトマップからも除外します（[[astro.config.ts]]）。

## 動作
動作は [[検索スクリプト]] の `search-page.ts` が担当します。URL の `?q=` / `?page=` を初期状態として検索し、入力やページ移動に合わせて結果と URL（History API）を更新します。インデックスは [[グラフAPI]] と同じ `api/` 配下の `/<locale>/api/search.json` から取得します。見た目は [[検索 CSS]] が担当します。

## 翻訳キー
`search.resultsCountPaged`（複数ページのときの表示範囲の案内）/ `search.pagination` / `search.pagination.prev` / `search.pagination.next` / `search.pagination.page`