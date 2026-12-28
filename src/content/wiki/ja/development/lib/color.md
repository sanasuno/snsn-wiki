---
title: キーワード色付け
description: キーワード色付け（Colorコンポーネントと :color 記法）の開発メモです。
order: 22
aliases: [keyword-color.ts, Color.astro]
tags: [コンポーネント, 記法]
date: 2026-12-28
updated: 2026-12-28
stableId: 072b8c9a-8dc2-419d-aecf-f8869169dfd7
---
`@components/Color.astro` はキーワードに応じてテキストを色付けするコンポーネントです。判定は `@lib/keyword-color.ts`、記事内記法は `@lib/directives/index.ts` の `remarkDirectives` が担当します。

## テーブル
キーワードと色クラスの対応は `src/data/keyword-colors.json` に置きます。

```json
{
    "colors": { "fire": "kw-fire" },
    "aliases": { "炎": "fire" }
}
```

色クラス自体は `@styles/keyword-color.css` に定義します（ダークモード調整のため、色をJSONに直接書く方式にはしていません）。キーワードを増やす場合は両方に追加してください。同梱のテーブルとCSSはサンプル定義です。aliasの指す先が `colors` に無い場合はエラーになります。

## 使い方
```astro
<Color keyword="fire" text="炎属性" />
```
記事本文ではインラインディレクティブで書きます（トーク投稿でも同じ経路です）。

```md
:color[炎属性]{keyword="fire"}
:color[氷属性]
:color[キー表示]{keyword="fire" link}
```

:color[炎属性]{keyword="fire"}
:color[氷属性]
:color[キー表示]{keyword="fire" link}

## 仕様
- `keyword` 省略時はテキストから自動検索します。最長一致を優先し、同じ長さなら出現位置が早いものを選びます。該当がなければ色なし（太字のみ）です。
- `keyword` が `#rgb` / `#rrggbb` / `#rrggbbaa` 形式なら直接カラー指定になります。不正な形式はエラーです。
- 明示指定で未知のキーワードはエラーになります（タイプミス検出）。
- `link` は属性値がリンク先（記事名・スラッグ・https URL）、値なしならテキスト自体がリンク先です。記事リンクはウィキリンクと同じ解決を通り、存在しない記事は `wikilink-missing` になります。http/https以外のスキームはエラーです。
- `no-bold` を付けると太字にしません。
- コンポーネントはスロットにも対応しますが、その場合は `keyword` が必須です。
- ライトの色は背景 `#f0f0f0` に対してコントラスト比4.5以上、ダークの色は背景 `#1a1a1a` に対して4.5以上を保ちます（`tests/contrast.test.ts` が固定）。キーワードを増やす場合もこの基準で色を選んでください。
