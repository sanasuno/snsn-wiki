---
title: テーマ CSS 変数
description: テーマ CSS 変数の開発メモです。
order: 2
aliases: [theme.css]
tags: [CSS, レイアウト]
date: 2026-11-02
updated: 2026-12-20
stableId: 9fdab049-0d2b-4a07-871c-fb561f985c64
---
`theme.css` は、テーマカラーなどの CSS 変数を定義するファイルです。

## レイアウト寸法
レイアウトの各部位の寸法を CSS 変数として `:root` に定義します。
- `postcss.config.cjs` で定義した `layout.tokens.json` の値を用いて、各部位の幅やパディングを設定します。

```css
:root {
    --header-height: 56px;
    --content-padding: var(--content-padding-wide);

    --z-header: 100;
    --z-drawer: 999;
    --z-drawer-button: 1000;
}

@media(--subpanel-collapsed) {
    :root {
        --content-padding: var(--content-padding-medium);
    }
}

@media(--sidebar-collapsed) {
    :root {
        --content-padding: var(--content-padding-narrow);
    }
}
```

## カラー変数
ライトテーマの CSS 変数は `:root` に、ダークテーマの CSS 変数は `:root[data-theme="dark"]` に定義します。テーマ切り替えは `data-theme` 属性で行います（[[ヘッダー]]）。

主な変数は次の通りです。
- `--color-bg` / `--color-bg-secondary` / `--color-bg-tertiary` : 背景色（各 hover 変数あり）
- `--color-bg-accent` / `--color-bg-code` : 強調背景・コード背景
- `--color-bg-mark` / `--color-text-mark` : 検索一致部分（`<mark>`）の背景色・文字色
- `--color-text` / `--color-text-muted` : 文字色
- `--color-border` / `--color-border-hover` / `--color-border-accent` : 罫線色
- `--color-accent` / `--color-accent-hover` / `--color-accent-active` / `--color-accent-light` / `--color-accent-text` : アクセント色
- `--color-link` / `--color-link-hover` / `--color-link-visited` : リンク色
- `--color-wikilink` / `--color-wikilink-missing` : ウィキリンクと欠落リンクの色（[[wikilink.ts]]）

## 角丸変数
- `--radius-sm` : 小さい角丸
- `--radius-md` : 中くらいの角丸
- `--radius-lg` : 大きい角丸

## 影変数
- `--shadow-sm` : 小さい影
- `--shadow-md` : 中くらいの影
- `--shadow-lg` : 大きい影

## トランジション変数
- `--transition` : トランジション

## フォント変数
- `--font-sans` : 本文フォント
- `--font-mono` : 等幅フォント
- `--font-serif` : セリフフォント

コードブロック（`pre[data-language]`。Sätteri 出力には `.astro-code` クラスが付かない）の配色は、ダークテーマ時に `--shiki-dark*` 変数で上書きします。