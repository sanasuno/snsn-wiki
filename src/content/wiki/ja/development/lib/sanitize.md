---
title: サニタイザ
description: 本文中の生HTMLを許可リストで濾す hast プラグインの開発メモです。
order: 14
aliases: [sanitize.ts]
tags: [開発, セキュリティ]
date: 2026-12-25
updated: 2026-12-25
stableId: 41b202e8-24c8-4be6-be46-cc7e6d4df512
---
`@lib/sanitize.ts` は、本文中の生HTMLを許可リストで濾す Sätteri hast プラグインです。コンテンツは `.md`（通常Markdown）のみで MDX のようなコード実行はできませんが、生HTMLはそのまま出力されるため、MediaWiki の Sanitizer 相当として許可タグ・許可属性・安全なURLだけを通します。

- CI 検査（`scripts/check-content.mjs`）が危険構文を弾く第一層で、これは第二層です。
- [[astro.config.ts]] から読み込まれるため、エイリアス import は禁止です。
- トーク投稿本文（[[トークライブラリ]]）も同じサニタイザを通ります。

## 許可リスト
- `ALLOWED_TAGS`: そのまま残すタグ（Markdown生成分＋安全な生HTML）。
- `DROP_TAGS`: 子要素ごと取り除くタグ（`script` / `iframe` / `form` / `svg` 等）。
- どちらにも無い未知タグは、タグだけ外して子要素を残します（展開）。
- 属性は全タグ共通（`className` / `id` / `title` / `lang` / `dir`）とタグ別許可リストで濾します。イベント属性は通りません。`data-*` はウィキリンクの `data-page` 等、コード側が付けたものを通します。
- `input` はタスクリストのチェックボックス（`type="checkbox"`）以外残しません。`target="_blank"` のリンクには `rel="noopener noreferrer"` を補います。

## isSafeUrl()
URL属性（`href` / `src` / `cite`）の安全性を判定します。相対パス・フラグメント・http(s)・mailto・tel を許可し、`img` の `src` に限り `data:image/*`（SVG除く）も許可します。制御文字や空白を挟んだ `java\tscript:` のような偽装は、除去してから判定します。

## sanitizeStyle()
`style` 属性を検証します。Shiki のシンタックスハイライト（色指定と `--shiki-*` 変数）だけを通し、`position` や `url()` 等のレイアウト・読み込み系は落とします。対象は `pre` / `code` / `span` のみです。

## sanitizeProperties()
要素のプロパティを許可リストで濾す純関数です（テスト用に公開）。

## sanitizeRawHtml()
生HTMLサニタイズ用 hast プラグイン（3パス構成）です。`features.rawHtml: true` と組み合わせて使います（[[astro.config.ts]]）。

Sätteri では祖先要素への構造変更が子孫要素へのパッチを落とすため、除去・展開・属性整理を別パスに分けています。順序は「危険タグ除去 → 未知タグ展開 → 属性の許可リスト化」です。HTMLコメントも除去します。

## テスト
`tests/sanitize.test.ts` が生HTMLサニタイズと `scripts/check-content.mjs` の危険構文検出（XSS回帰）を固定しています（[[テスト]]）。

`aria-*` 属性は説明・状態系（`aria-label` / `aria-labelledby` / `aria-describedby` / `aria-hidden` / `aria-current` / `aria-live` など）だけを通し、列挙値（`aria-hidden="true|false"` 等）は検証します。`aria-owns` / `aria-flowto` / `aria-activedescendant` のように読み上げ順を乗っ取れるものは落とします。
