---
title: データテーブル
description: データテーブル（Datatableコンポーネントと ::datatable 記法）の開発メモです。
order: 30
aliases: [datatable.ts, Datatable.astro]
tags: [コンポーネント, 記法]
date: 2027-01-01
updated: 2027-01-01
stableId: f8ba6c82-a03e-4f93-9ac7-e0dc5fd19a15
---
`@components/Datatable.astro` はJSONデータからソート・フィルタ可能な表を作るコンポーネントです。解決・検証・描画は `@lib/datatable.ts`、記事内記法は `@lib/directives/layout.ts`、見た目は `@styles/datatable.css`、操作（フィルタ・ソートボタン生成）は `@scripts/datatable.ts` が担当します。

## データ
行データは `src/data/<src>.json`（オブジェクトの配列）、設定は `src/data/<src>-table.json` に置きます。列は `key` / `label` / `align`（left・center・right）/ `sortable`、フィルタは列キーに対する `key` / `label` / `split`（複数値の区切り）、変換は列ごとの `transform` で指定します。

```json
{
    "columns": [
        { "key": "name", "label": "名前" },
        { "key": "rarity", "label": "レアリティ", "align": "center" },
        { "key": "element", "label": "属性", "align": "center" },
        { "key": "tags", "label": "タグ", "sortable": false },
        { "key": "power", "label": "威力", "align": "right" }
    ],
    "filters": [
        { "key": "element", "label": "属性" },
        { "key": "tags", "label": "タグ", "split": "," }
    ],
    "defaultSort": "power",
    "defaultAsc": false,
    "transform": {
        "name": { "type": "link" },
        "rarity": { "type": "stars", "max": 5 },
        "element": { "type": "badge", "colors": { "炎": { "bg": "#fee2e2", "color": "#991b1b" } } },
        "tags": { "type": "tags", "split": "," }
    }
}
```

変換の種類は `stars`（星表示、`max` は1〜10）、`badge`（色は `#rgb` / `#rrggbb` / `#rrggbbaa` の16進のみ）、`tags`（タグ表示）、`link`（記事名・スラッグはウィキリンクと同じ解決、https URLは外部リンク、`hrefField` でリンク先フィールド、`basePath` でルート相対パス指定）です。

## 使い方
```astro
<Datatable src="datatable-sample" />
```
記事本文では葉ディレクティブで書きます（トーク投稿でも同じ経路です）。`id` は省略でき、省略時は複数置いても衝突しません。

```md
::datatable{src="datatable-sample"}
```

## 使用例
::datatable{src="datatable-sample"}

## 仕様
- データ・設定ファイルが無い、未知キー、重複する列キー、列でないフィルタ・変換・`defaultSort`、不正な色・スキーム・`basePath` はビルドエラーになります。公開ページにエラー文言は出しません。
- セル値は文字列・数値・真偽値・null・その配列のみです。生HTMLをそのまま出す設定はありません（常にエスケープします）。
- ソートは数値同士なら数値比較、それ以外は数値部分を考慮した文字列比較で、空値は方向によらず末尾に置きます。見出しのソートボタンはキーボードで操作でき、`aria-sort` で状態を示します。
- JS無効時は既定ソート済みの表がそのまま読めます（フィルタ・ソートボタンはJSが生成します）。
- サンプルデータは `src/data/datatable-sample.json` と `src/data/datatable-sample-table.json` です。実データに置き換えて使ってください。
