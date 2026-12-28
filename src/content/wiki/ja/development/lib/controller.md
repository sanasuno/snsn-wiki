---
title: コントローラーボタン
description: コントローラーボタン表示（ControllerButtonコンポーネントと :ps 記法）の開発メモです。
order: 20
aliases: [controller.ts, ControllerButton.astro]
tags: [コンポーネント, 記法]
date: 2026-12-28
updated: 2026-12-28
stableId: 24cdbfe7-70d2-4bdb-b977-314d53db1ccf
---
`@components/ControllerButton.astro` はコントローラーボタンを表示するコンポーネントです。定義と入力正規化は `@lib/controller.ts`、記事内記法は `@lib/directives/index.ts` の `remarkDirectives` が担当します。見た目は `@styles/controller.css` です。

## 使い方
```astro
<ControllerButton platform="PS" button="×" />
```
記事本文ではインラインディレクティブで書きます（トーク投稿でも同じ経路です）。

```md
決定は :ps[×] / :xb[A] / :ns[A] です
```

決定は :ps[×] / :xb[A] / :ns[A] です

## 仕様
- プラットフォームは `PS` / `XB` / `NS`（記法では小文字の `:ps` `:xb` `:ns`）。
- ボタン名は大小文字・全角半角を吸収し、別名も使えます（PSの `X`・`バツ` → ×、`O`・`マル` → ○、十字キーの `上`・`up` → ↑ など）。
- 色はクラス（`ctrl-btn--blue` 等）で持ちます。記事描画のサニタイザがstyle属性を濾すため、CSS変数渡しは使えません。
- NSのABXY色は実機（グレー地に白文字）ではなく、位置対応の色分けです。
- 記事内記法で未知のボタンを書くとエラーになります。コンポーネント側は `PS FOO` のような素の表示にフォールバックします。
- 読み上げ用に `role="img"` と `aria-label`（例:「PlayStation バツボタン」）を付けます。サニタイザの許可属性に `role` / `ariaLabel` を追加しています。
- 読み上げラベルはロケール別です（ja / en / eo。記事内記法では記事のロケール、コンポーネントでは `locale` prop。未知ロケールは日本語に落とします）。例: en では「PlayStation Cross button」。
- ボタン背景色は白文字に対してコントラスト比4.5以上を保ちます（`tests/contrast.test.ts` が固定）。
