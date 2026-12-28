---
title: ナビゲーションボックス
description: ナビゲーションボックス（Navboxコンポーネントと ::navbox 記法）の開発メモです。
order: 27
aliases: [navbox.ts, Navbox.astro]
tags: [コンポーネント, 記法]
date: 2026-12-29
updated: 2026-12-29
stableId: e66ffbdb-c5b6-4060-8493-f48ced9af8cc
---
`@components/Navbox.astro` は関連記事へのリンクをまとめるナビゲーションボックスです。解決・検証は `@lib/navbox.ts`、記事内記法は `@lib/directives/layout.ts`、見た目は `@styles/navbox.css` が担当します。

## データ
定義は `src/data/navboxes.json` に置きます。リンクは記事名・スラッグ（ウィキリンクと同じ解決）か https URL で、表示名を変える場合は `{ "text": "表示", "link": "記事名" }` と書きます。

```json
{
    "sample": {
        "title": "独自記法",
        "titleLink": "directives",
        "rows": [
            { "label": "インライン", "links": ["キー表示", "ルビ表示"] }
        ]
    }
}
```

## 使い方
```astro
<Navbox id="sample" />
```
記事本文では葉ディレクティブで書きます（トーク投稿でも同じ経路です）。

```md
::navbox{id="sample"}
```

## 使用例
::navbox{id="sample"}

## 仕様
- 未知のid、未知のキー、空のタイトル・ラベル・リンク、不正なスキームはエラーになります。存在しない記事へのリンクは `wikilink-missing` 表示になります。
- 外部リンク（https）は自動で `target="_blank" rel="noopener"` になります。
- `icon` はFont Awesomeのクラス名です。サブセットに含まれていないアイコンは表示されません。
- 狭い画面ではラベルとリンクが縦に積まれます。
