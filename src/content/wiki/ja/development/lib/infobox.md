---
title: Infobox
description: Infoboxコンポーネントとデータ解決ライブラリの開発メモです。
order: 18
aliases: [infobox.ts, Infobox.astro]
tags: [コンポーネント, データ]
date: 2026-12-28
updated: 2026-12-28
stableId: f01b0792-abb8-420d-b290-5ff064396d88
---
`@components/Infobox.astro` は右寄せの情報ボックスです。データの解決・検証は `@lib/infobox.ts` が担当し、読み込みは [[data.ts]] の `loadDataJson` を使います。記事本文では後述の `:::infobox` 記法を使います。

## 使い方
```astro
<Infobox src="characters" id="1" />
<Infobox title="題" fields={[{ label: 'HP', value: '10' }]} />
```
- `src` は `src/data/<src>.json` を読みます。直接指定したpropsがJSONより優先されます。
- オブジェクト形式は `{ title, image, body, fields }` です。`fields` は `{ label, value }` の配列です。
- 配列形式は `id` で要素を選びます。`name` がタイトル、`image` / `body` はそのまま、それ以外のキーがフィールド行になります。`id` は文字列化して比較するため、JSON側が数値でも構いません。
- フィールド値は文字列・数値・真偽値・その配列（カンマ区切り）が使えます。`null` のキーは行になりません。ネストしたオブジェクトはエラーです。
- `image` がルート相対パス（`/images/...`）の場合はベースパスを補います。
- JSONが無い、形が違う、idが見つからない場合は、公開ページに文言を出さず例外でビルドが落ちます。
- 狭い画面（`--sidebar-collapsed`）では回り込みをやめ、本文幅いっぱいに置きます。

## 記事内記法
`@lib/directives/index.ts` の `remarkDirectives` が、記事本文のディレクティブ記法を描画します（トーク投稿でも同じ経路です）。

:::infobox[タイトル]
本文（Markdown可）

- ラベル: 値
- ラベル2：値2
:::

```md
:::infobox[タイトル]{src="characters" id="1" image="/images/a.png"}
本文（Markdown可）

- ラベル: 値
- ラベル2：値2
:::

::infobox{src="characters" id="1"}
```
- 属性は `src` / `id` / `title` / `image` のみで、未知の属性はエラーです。`[タイトル]` は `title` 属性とJSONのタイトルより優先されます。
- 「ラベル: 値」形式の箇条書きはフィールド行になり、JSONの `fields` より優先されます。形式に合わない箇条書きは通常の本文として描画されます。
- 葉形式 `::infobox{...}` は本文なしで、ラベルはタイトルになります。インライン形式 `:infobox[...]` は使えません。
- 未知のディレクティブ（`:::note` 等）は、既定では無言で消えてしまうためエラーにします。
- 見た目は `@styles/infobox.css` で、コンポーネントと共通です。`aside` はサニタイザの許可タグに追加しています。
- JSON側の検証も厳格です。オブジェクト形式の未知キー、`fields` 要素の未知キー、配列形式の重複 `id`（数値と文字列の混在含む）・`id` の無い要素は、タイプミスとしてビルドエラーになります。
