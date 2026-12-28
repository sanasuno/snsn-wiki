---
title: グラフページ
description: グラフページの開発メモです。
order: 6
tags: [グラフ]
date: 2026-12-07
updated: 2026-12-07
stableId: 543151a0-b103-435e-8a89-fe08bf47d1ba
---
`./src/pages/[locale]/graph/index.astro` は、ウィキ全体のリンク関係をグラフ表示するページです。描画と操作は [[グラフページスクリプト]] が担当し、データは [[グラフAPI]] から取得します。

## インポート
```ts
import { t, locales, type Locale } from '@lib/i18n';
import { getLocaleBaseUrl, getLocalePathUrl } from '@lib/path';
import MainLayout from '@layouts/MainLayout.astro';
import '@styles/graph.css';
```
- グラフページ専用の CSS（[[グラフ CSS]]）をこのページで読み込みます。

## getStaticPaths()
```ts
export const getStaticPaths = () =>
    locales.map((locale) => ({ params: { locale }, props: { locale } }));
```
- ロケールごとに1ページを生成します。

## コントロール定義
```ts
const controls = [
    { id: 'zoom-in', icon: 'fa-plus', key: 'graph.control.zoomIn' },
    { id: 'zoom-out', icon: 'fa-minus', key: 'graph.control.zoomOut' },
    { id: 'zoom-fit', icon: 'fa-expand', key: 'graph.control.fit' },
] as const;
```
- ズームイン、ズームアウト、全体表示の3ボタンです。`id` は [[グラフページスクリプト]] がイベントを登録する対象、`key` は `aria-label` と `title` の翻訳キーです。
- カラーモード切り替えボタン（`toggle-color`、`fa-palette`）は `aria-pressed` を持つため、配列とは別に書かれています。

## 画面構成
[[メインレイアウト]] に `type="other"`、`showSubpanel={false}` を渡します。

```astro
<div
    class="graph-container"
    id="graph-container"
    data-api-url={apiUrl}
    data-empty-text={t('graph.empty', locale)}
    data-error-text={t('graph.error', locale)}
>
```
- コンテナ要素の `data-*` 属性でスクリプトに情報を渡します。`data-api-url` は全体グラフ JSON の URL（`/<locale>/api/graph.json`）です。
- `canvas`（`graph-canvas`）: グラフ描画領域。`role="img"` と `aria-label` を付けます。
- ツールチップ（`graph-tooltip`）: ホバー中のノードのタイトルとタグを表示します。`aria-hidden="true"` で読み上げ対象から外します。
- ローディング表示（`graph-loading`）: データ取得中にスピナーを表示します。`role="status"` で状態変化を伝えます。
- 凡例: ノードのサンプル色（`legend-node-sample`）を表示します。カラーモードに応じて色が変わります。

スクリプトはページ末尾で読み込みます。
```astro
<script>
    import '@scripts/graph-page';
</script>
```
