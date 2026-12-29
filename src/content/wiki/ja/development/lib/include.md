---
title: 記事の取り込み
description: 記事の取り込み（transclusion、Includeコンポーネントと ::include 記法）の開発メモです。
order: 21
aliases: [include.ts, Include.astro]
tags: [コンポーネント, 記法]
date: 2026-12-28
updated: 2026-12-28
stableId: 1afd0fee-e557-4769-a7aa-a8fcb3444feb
---
`@components/Include.astro` は他の記事の本文を取り込むコンポーネントです。対象の解決は `@lib/include.ts`、記事内記法と描画は `@lib/directives/index.ts` の `remarkDirectives` が担当します。見た目は `@styles/include.css` です。

## 使い方
```astro
<Include slug="development/lib/kbd" />
```
記事本文では葉ディレクティブで書きます（トーク投稿でも同じ経路です）。

```md
::include{slug="development/lib/kbd"}
```

## 仕様
- スラッグはウィキリンクと同じ解決（ファイル名・タイトル・alias）を通ります。指定ロケールに無ければデフォルトロケール、次いで他ロケールへフォールバックし、`locale` 属性で明示もできます。
- 取り込み先の本文は、ウィキリンク・独自記法・サニタイザ・コードブロックヘッダーを通して描画されます。シンタックスハイライトは付きません（トーク投稿と同じ）。
- 循環参照（自己参照含む）、深さ5超過、存在しない記事は、公開ページに文言を出さず例外でビルドが落ちます。循環検出は取り込み連鎖を再帰に明示的に引き回して行います。Astroの `render(entry)` はコンポーネントを返すだけで本文描画は後になるため、AsyncLocalStorageのような描画コンテキスト依存の検出は効きません。
- ヘッダーは取り込み先の記事タイトルへのリンクです。本文中の生HTMLのIDには接頭辞を付けてホスト記事との衝突を避け、内部アンカーも追随させます。
- 取り込んだ本文はホスト記事の検索インデックス・グラフ・目次には数えられません。
