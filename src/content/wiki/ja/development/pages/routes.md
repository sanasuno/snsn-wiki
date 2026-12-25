---
title: ルート一覧
description: サイト全体のルーティングの開発メモです。
order: 3
tags: [ルーティング]
date: 2026-12-07
updated: 2026-12-25
stableId: 75686708-9e40-401a-b520-78803cd26afa
---
サイトが生成するルートの一覧です。すべてのページはロケールプレフィックス付きで生成されます（デフォルトロケールも `/ja/` のように付きます）。

## ページルート

| ルート | ファイル | 説明 |
|---|---|---|
| `/` | `src/pages/index.astro` | [[リダイレクトページ]]（保存ロケール優先） |
| `/<locale>/` | `src/pages/[locale]/index.astro` | ロケール別トップ（最近更新されたページ10件の一覧。[[トップと404]]） |
| `/<locale>/wiki/<slug>/` | `src/pages/[locale]/wiki/[...slug].astro` | [[ウィキページ]] |
| `/<locale>/talk/<slug>/` | `src/pages/[locale]/talk/[...slug].astro` | [[トークページ]]（編集議論。`siteConfig.talkPage` が `false` の場合は生成しない） |
| `/<locale>/pages/` | `src/pages/[locale]/pages.astro` | [[ページ一覧]]（タグ絞り込み・並び替え付き） |
| `/<locale>/category/<category>/` | `src/pages/[locale]/category/[...category].astro` | [[カテゴリページ]] |
| `/<locale>/tag/` | `src/pages/[locale]/tag/index.astro` | [[タグページ]]（一覧） |
| `/<locale>/tag/<tag>/` | `src/pages/[locale]/tag/[tag].astro` | [[タグページ]]（タグ別） |
| `/<locale>/graph/` | `src/pages/[locale]/graph/index.astro` | [[グラフページ]] |
| `/<locale>/search/` | `src/pages/[locale]/search.astro` | [[検索ページ]]（`?q=` で初期クエリ、`?page=` でページ指定） |
| `/404/` | `src/pages/404.astro` | ロケール別 404 への振り分け |
| `/<locale>/404/` | `src/pages/[locale]/404.astro` | 404 ページ |

## エンドポイント

| ルート | ファイル | 説明 |
|---|---|---|
| `/<locale>/og/<slug>.png` | `src/pages/[locale]/og/[...slug].png.ts` | [[OGP画像]] |
| `/<locale>/api/graph.json` | `src/pages/[locale]/api/graph.json.ts` | [[グラフAPI]]（全体） |
| `/<locale>/api/search.json` | `src/pages/[locale]/api/search.json.ts` | 検索インデックス（[[検索ライブラリ]]） |
| `/<locale>/api/graph/<slug>.json` | `src/pages/[locale]/api/graph/[...slug].json.ts` | [[グラフAPI]]（近傍） |
| `/robots.txt` | `src/pages/robots.txt.ts` | robots.txt |
| `/sitemap-index.xml` | `@astrojs/sitemap` | サイトマップ |

## ルーティングの規則
- URL は末尾スラッシュ付きに統一されます（`trailingSlash: 'always'`）。`.json` / `.png` などのファイル形式ルートには付きません。
- ウィキページは全ロケール分が生成されます。対象ロケールに記事がない場合はフォールバック表示になります（[[ウィキページ]]）。
- カテゴリ・タグ・グラフの各ページは `getStaticPaths()` でロケールごとに生成します。カテゴリは途中階層も生成し、タグはそのロケールに存在するタグだけを生成します。
- サイトマップには、実在するウィキページと、カテゴリ・タグ・グラフ・ページ一覧等のページが含まれます。検索ページ・404・サイトのルート（`/`）・トークページ（`noindex`）と、フォールバック表示のウィキページは除外されます（[[astro.config.ts]]）。
- ページ同士の URL 生成は [[path.ts]] の関数を使います。手書きで URL を組み立てないでください。
