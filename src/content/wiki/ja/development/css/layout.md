---
title: レイアウト CSS
description: CSS Grid を用いたレイアウトの CSS の開発メモです。
order: 4
tags: [CSS, レイアウト]
date: 2026-11-02
updated: 2026-12-20
stableId: e5bcb5ba-1ccd-479d-ab47-d04891b75b9f
---
`layout.css` は、CSS Grid を用いたレイアウトの CSS を記述するファイルです。
- [[PostCSS]] を用いて、画面幅に応じたカラム表示の切り替えを行います。

## レイアウトの基本構造
`CSS Grid` を用いて、レイアウトの基本構造を定義します。
- `grid-template-columns` で、サイドバー、メインコンテンツ、サブパネルの幅を定義します。

```css
.layout {
    display: grid;
    grid-template-columns: var(--sidebar-width) minmax(0, 1fr) var(--subpanel-width);
    grid-template-areas: "sidebar main sub";
    min-height: calc(100dvh - var(--header-height));
}
```

- サブパネルがない場合は、サイドバーとメインコンテンツの2カラムに切り替えます。

```css
.layout:where(.no-subpanel) {
    grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
    grid-template-areas: "sidebar main";
    --content-padding: var(--content-padding-wide);
}
```

- サブパネルなしのレイアウトで wide パディングが収まらない幅では、メインコンテンツのパディングを medium に切り替えます。

```css
@media (--nosub-narrow) {
    .layout:where(.no-subpanel) {
        --content-padding: var(--content-padding-medium);
    }
}
```

- サブパネルが折り畳まれている場合は、サイドバーとメインコンテンツの2カラムに切り替えます。

```css
@media (--subpanel-collapsed) {
    .layout {
        grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
        grid-template-areas: "sidebar main";
    }
}
```

- サイドバーが折り畳まれている場合は、メインコンテンツのみの1カラムに切り替えます。

```css
@media (--sidebar-collapsed) {
    .layout {
        grid-template-columns: minmax(0, 1fr);
        grid-template-areas: "main";
    }
    .layout:where(.no-subpanel) {
        --content-padding: var(--content-padding-narrow);
    }
}
```

## サブパネル本体
```css
.subpanel {
    grid-area: sub;
    position: sticky;
    align-self: start;
    top: var(--header-height);
    height: calc(100dvh - var(--header-height));
    overflow-y: auto;
    padding: 10px 16px 24px;
    border-left: 1px solid var(--color-border);
    scrollbar-width: thin;
}

@media (--subpanel-collapsed) {
    .subpanel {
        position: fixed;
        inset: var(--header-height) 0 0 auto;
        width: min(var(--subpanel-width), 90vw);
        background-color: var(--color-bg);
        border-left: 1px solid var(--color-border);
        box-shadow: var(--shadow-lg);
        z-index: var(--z-drawer);
        padding: 20px 16px;
        overflow-y: auto;
        transform: translateX(100%);
        transition: transform 150ms ease, visibility 150ms ease;
        scrollbar-width: thin;
    }

    .subpanel.open {
        transform: translateX(0);
    }

    .subpanel:not(.open) {
        visibility: hidden;
    }
}
```
- グリッドの `sub` 領域に配置し、ヘッダーの下に固定して独立スクロールさせます。
- `--subpanel-collapsed`（[[PostCSS]]）以下ではドロワーとして画面右外に配置し、`open` クラスでスライドインさせます。閉じている間は `visibility: hidden` でフォーカス対象から外します。開閉は [[サブパネルスクリプト]] が制御します。

## ドロワーボタン
```css
.subpanel-drawer-button {
    display: none;
}

@media (--subpanel-collapsed) {
    .subpanel-drawer-button {
        display: flex;
        align-items: center;
        justify-content: center;
        position: fixed;
        bottom: calc(24px + env(safe-area-inset-bottom));
        right: calc(20px + env(safe-area-inset-right));
        width: 44px;
        height: 44px;
        border-radius: 50%;
        background-color: var(--color-bg-accent);
        color: var(--color-accent);
        border: none;
        cursor: pointer;
        box-shadow: var(--shadow-lg);
        z-index: var(--z-drawer-button);
        transition: background-color 150ms ease, transform 150ms ease;
    }
}
```
- ドロワー表示時のみ、画面右下に円形ボタンを表示します。位置はセーフエリアを考慮します。ホバーで少し拡大します。

