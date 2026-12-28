---
title: コードブロック
description: コードブロックに言語名とコピーボタンのヘッダーを付ける hast プラグインの開発メモです。
order: 16
aliases: [code-block.ts]
tags: [開発]
date: 2026-12-25
updated: 2026-12-25
stableId: c20e0d33-d2a1-45de-be40-89cd2fb0249f
---
`@lib/code-block.ts` は、コードブロックに言語名とコピーボタンのヘッダーを付ける Sätteri hast プラグインです。

- [[astro.config.ts]] から読み込まれるため、エイリアス import は禁止です。
- トーク投稿本文（[[トークライブラリ]]）のコードブロックにも同じヘッダーが付きます。

## codeBlockHeader()
`pre` 要素を `div.code-block` で包み、ヘッダー（`div.code-block-header`）を付けます。ヘッダーの中身は言語名（`span.code-block-lang`）とコピーボタン（`button.code-block-copy`）です。

- [[サニタイザ]] は本文中の `button` を落とすため、必ず `sanitizeRawHtml()` の後段に置きます。本文に書かれた生HTMLのボタンは従来どおり除去され、コード側が付けたボタンだけが残ります。
- 言語は Shiki ハイライト済みの `pre` の `data-language` 属性から取り、無い場合は `code` の `language-*` クラス（ハイライトなしのトーク投稿など）から取ります。
- 言語指定なし（`plaintext` / `text` を含む）の場合は言語名を表示せず、コピーボタンだけのヘッダーになります。言語IDらしくない値（生HTMLの `data-language` に書かれた任意文字列など）も表示しません。
- `wrapNode` の都合でヘッダーは DOM 上 `pre` の後ろに入るため、表示位置は CSS（flex の `order`）で上へ回しています（[[メインコンテンツ CSS]]）。

## languageLabel()
言語IDから表示名を返す純関数です。`ts` → `TypeScript`、`sh` → `Shell` のような対応表を持ち、無いものは言語IDをそのまま返します。言語指定なし相当では `undefined` を返します。

## コピーボタンの有効化
ボタン自体はビルド時に出力されますが、ラベル文言とクリック処理は `@scripts/code-block.ts` の `setupCodeBlockCopy()`（[[メインスクリプト]]）が付けます。有効化されるまでボタンは CSS で隠れているため、JS 無効時に押せないボタンは表示されず、言語名とコード自体はそのまま読めます。言語名も無い場合はヘッダーごと隠れます。

- ラベル文言は [[メインレイアウト]] が `html` 要素の `data-copy-label` 等で渡します（翻訳キー `code.copy` / `code.copied` / `code.copyFailed`）。
- コピーは Clipboard API を使い、使えない環境では `execCommand('copy')` に落とします。成功・失敗はボタンの文言を2秒間差し替えて知らせます。

## テスト
`tests/code-block.test.ts` が言語名の変換、ヘッダー付与、サニタイザとの順序（本文の `button` が落ちること）を固定しています（[[テスト]]）。
