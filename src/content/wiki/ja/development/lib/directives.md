---
title: 記事内記法（directives総覧）
description: 独自記法プラグイン全体の構成と共通方針の開発メモです。
order: 25
aliases: [directives.ts, remarkDirectives]
tags: [記法, ライブラリ]
date: 2026-12-28
updated: 2026-12-28
stableId: 1d8f3786-2a5f-49aa-962e-1d24f0d5f4ae
---
`@lib/directives/` は、記事本文とトーク投稿で使える独自記法（ディレクティブ）を描画する Sätteri mdast プラグイン `remarkDirectives` です。利用者向けの書き方は [[独自記法]]、各記法の詳細は下表の個別ページにあります。

## 記法一覧
| 記法 | 形式 | 実装 | 詳細 |
|---|---|---|---|
| `:::infobox[題]{src="…"}` / `::infobox{…}` | コンテナ／葉 | `directives/infobox.ts` | [[Infobox]] |
| `::include{slug="…"}` | 葉 | `directives/include.ts` | [[記事の取り込み]] |
| `::::tabs` / `:::tab[ラベル]` | コンテナ | `directives/layout.ts` | [[タブ表示]] |
| `::::columns{cols=2}` / `:::col` | コンテナ | `directives/layout.ts` | [[カラムレイアウト]] |
| `:kbd[Ctrl+Shift+P]` | インライン | `directives/inline.ts` | [[キー表示]] |
| `:ps[×]` `:xb[A]` `:ns[A]` | インライン | `directives/inline.ts` | [[コントローラーボタン]] |
| `:color[テキスト]{keyword="fire"}` | インライン | `directives/inline.ts` | [[キーワード色付け]] |
| `:ruby[漢字]{rt="かんじ"}` | インライン | `directives/inline.ts` | [[ルビ表示]] |
| `::navbox{id="sample"}` | 葉 | `directives/layout.ts` | [[ナビゲーションボックス]] |
| `::datatable{src="datatable-sample"}` | 葉 | `directives/layout.ts` | [[データテーブル]] |

共通部品（mdastノード生成・属性検証・ラベル判定）は `directives/mdast.ts`、振り分けは `directives/index.ts` です。include の再帰描画に必要な `remarkDirectives` 本体は、循環importを避けるため index から注入します。描画パイプライン全体（[[ウィキリンク]]・サニタイズ・コードブロックヘッダーとの順序）は `@lib/markdown-pipeline.ts` が定義します。

## 共通方針
- 未知のブロックディレクティブ・未知の属性はタイプミスとして例外でビルドを落とします。公開ページにエラー文言は出しません。
- 未知のインラインディレクティブは通常の文章でも起こる（例: `node:test`）ため、原文の書式のまま元の文字列に戻します。`:foo{bar=1}` は :foo{bar=1} と表示されます。
- 属性は記法ごとに許可リストで検証します。値なし属性・フラグ属性の扱いも記法ごとに明示します（例: `:color` の `no-bold`）。
- 検索インデックスでは記法の構造部分（記法名・属性）だけを除去し、ラベルと本文は残します（[[検索ライブラリ]]）。コードブロック内の記法引用は文字として残ります。

## 使用例
キー表示 :kbd[Ctrl+Shift+P]、コントローラーボタン :ps[×] :xb[A] :ns[A]、色付け :color[炎属性]{keyword="fire"}、ルビ :ruby[漢字]{rt="かんじ"} のようにインラインで使えます。

:::infobox[使用例]
- 種別: infobox
- srcなしでも描画できます
:::

::::tabs
:::tab[概要]
タブの本文です。
:::
:::tab[詳細]
もう一方のパネルです。
:::
::::

::::columns{cols=2}
:::col
左カラムです。
:::
:::col
右カラムです。
:::
::::

記事の取り込みは次のように書きます（ここではコードとして示します）。

```md
::include{slug="guide/writing"}
```

## テスト
`tests/directives.test.ts` が各記法の描画・エラー・未知インラインディレクティブの復元を固定しています（[[テスト]]）。
