---
title: 検索 CSS
description: 検索ページ用 CSS の開発メモです。
order: 12
tags: [CSS, 検索]
date: 2026-12-17
updated: 2026-12-21
isSubpage: true
stableId: ea1bd484-e5d8-417e-b3d4-4e2afe8a8753
---
`@styles/search.css` は、[[検索ページ]] のスタイルを記述するファイルです。検索ページでのみ読み込まれます。ヘッダー検索欄とドロップダウンのスタイルは [[ヘッダー CSS]] が担当します。

## 検索バーと結果
- `.search-bar` はアイコン・入力欄・クリアボタンを横に並べる枠付きの行で、`.search-input` は枠なしで残り幅を使います。
- `.search-status` は件数・無結果などの状態表示です。
- `.search-results` はリストの装飾を消し、`.search-result` ごとに枠線で囲みます。タイトル（`.search-result-title`）、スニペット（`.search-result-snippet`）、日付とタグのメタ情報（`.search-result-meta` / `.search-result-tag`）で構成します。
- 一致部分は `<mark>` 要素で囲みます。色は [[テーマ CSS 変数]] の `--color-bg-mark` / `--color-text-mark` トークンで、ライト/ダークテーマごとに切り替わります（定義は `@styles/base.css`）。
- カテゴリチップは `.search-result-category`、フォールバックバッジは `.search-result-fallback` です。
- ページ送り（`.search-pagination`）は中央揃えで折り返します。リンクは `.search-page-link` で、現在のページは `aria-current="page"` をアクセント色で強調します。