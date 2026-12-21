---
title: ヘッダー CSS
description: ヘッダー用 CSS の開発メモです。
order: 5
tags: [レイアウト, CSS]
date: 2026-12-07
updated: 2026-12-07
isSubpage: true
stableId: 8c8bc32b-017d-4516-9ee1-691d54158f60
---
`@styles/header.css` は、[[ヘッダー]] のスタイルを記述するファイルです。

## ヘッダー本体
```css
.site-header {
    /* sticky でスクロールに追従する */
}
```
- `.site-header` : ヘッダー本体。`position: sticky` でスクロールに追従します。
- `.site-header :is(a, button):focus-visible` : フォーカス表示を統一します。
- `.site-header > :not(.header-site-title)` : サイトタイトル以外の要素が縮小しないようにします。

## サイドバー切り替えボタン
```css
.sidebar-toggle {
    display: none;
}

@media (--sidebar-collapsed) {
    .sidebar-toggle {
        display: flex;
    }
}
```
- `--sidebar-collapsed`（[[PostCSS]]）でのみ表示します。アイコンの切り替え（`fa-bars` / `fa-xmark`）は [[サイドバースクリプト]] が行います。

## サイトタイトルとナビゲーション
- `.header-site-title` : サイトタイトル。長い場合は省略表示します。
- `.header-nav` / `.header-nav a` : ヘッダーナビゲーション。現在ページのリンクは `active` クラスで強調します。
- `.header-nav-link.has-icon .header-nav-label` : アイコン付きリンクのラベル表示を制御します。
- `--sidebar-collapsed` ではナビゲーション自体を隠し、`--header-compact` ではラベルを隠してアイコンのみ表示します。

## テーマ切り替えボタン
- `.theme-toggle` : テーマ切り替えボタン。
- `.theme-toggle .theme-icon-light` / `.theme-icon-dark` : `data-theme` に応じて太陽/月のアイコンを出し分けます。テーマの切り替え自体は [[テーマスクリプト]] が行います。

## 言語切り替え
言語切り替えは `<details>` 要素のドロップダウンです（[[ヘッダー]]）。

- `.language-switcher` : ドロップダウン本体。メニューの位置決めの基準になります。
- `.language-switcher > summary` : 開閉ボタン。デフォルトのマーカー（`::-webkit-details-marker`）は消します。
- `.language-switcher:has(> summary:focus-visible)` : フォーカス時の表示を `summary` 側に付けます。
- `.language-switcher-menu` : 言語一覧のメニュー。`summary` の下に絶対配置します。
- `.language-switcher-menu a` / `a[aria-current]` : 言語リンク。現在のロケールは強調表示します。
- `.language-switcher-arrow` : 矢印アイコン。開いているときは回転します。
