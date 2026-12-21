---
title: ページ一覧 CSS
description: ページ一覧ページ用 CSS の開発メモです。
order: 11
tags: [CSS, 一覧]
date: 2026-12-17
updated: 2026-12-17
isSubpage: true
stableId: 0d504dec-bc95-47cd-9e52-51f9017f96c5
---
`@styles/pages.css` は、[[ページ一覧]] の絞り込み・並び替えUIのスタイルを記述するファイルです。ページ一覧でのみ読み込まれます。一覧項目自体のスタイルは [[メインコンテンツ CSS]] が担当します。

## 絞り込み
- `.tag-filter-section` は枠付きのパネルで、`.tag-filter-controls` に AND / OR 切り替えとクリアボタン、`.tag-filter-chips` にタグチップを並べます。
- ボタンは `aria-pressed="true"` のときにアクセント色になり、無効時（クリアボタン）は半透明になります。チップは角丸（ピル形）です。
- キーボードフォーカス時は `:focus-visible` でアウトラインを表示します。

## 並び替え
- `.page-toolbar` は件数表示と並び替えUIを両端に配置する行です。
- `.page-sort` はラベル・セレクト・昇順降順ボタンの並びで、`hidden` の間は表示しません（JavaScript が有効な場合のみスクリプトが表示します）。
