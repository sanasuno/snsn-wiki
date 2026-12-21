---
title: グラフ CSS
description: グラフページ用 CSS の開発メモです。
order: 10
tags: [CSS, グラフ]
date: 2026-12-07
updated: 2026-12-07
isSubpage: true
stableId: ad08dae6-9ea1-4423-9b1f-a013506f0cc4
---
`@styles/graph.css` は、[[グラフページ]] のスタイルを記述するファイルです。グラフページでのみ読み込まれます。

## コンテナと canvas
```css
.graph-container {
    position: relative;
    height: calc(100dvh - var(--header-height) - 200px);
    min-height: 360px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    overflow: hidden;
    background-color: var(--color-bg-secondary);
}

/* inline のままだと下端に隙間ができ、ResizeObserver が拡大し続ける */
.graph-container canvas {
    display: block;
    width: 100%;
    height: 100%;
    cursor: grab;
    touch-action: none;
}
```
- コンテナは画面高さからヘッダーと余白を引いた高さ（最小360px）です。ツールチップやコントロールの配置基準になります。
- canvas は `display: block` にします。inline のままだと下端に隙間ができ、`ResizeObserver` が拡大し続けるためです。`touch-action: none` でタッチ操作をズーム・パンに使えるようにします。

## ツールチップ
```css
.graph-tooltip {
    position: absolute;
    pointer-events: none;
    padding: 6px 10px;
    background-color: var(--color-bg);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    box-shadow: var(--shadow-md);
    font-size: 0.8rem;
    opacity: 0;
    transition: opacity 100ms ease;
}
.graph-tooltip.visible { opacity: 1; }
.graph-tooltip-title { font-weight: 600; }
.graph-tooltip-tags { color: var(--color-accent-text); font-size: 0.75rem; }
```
- ホバー時のツールチップです。`visible` クラスで透明度を切り替えるため、表示前でもサイズ計測ができます（[[グラフページスクリプト]] が位置決めに使います）。`pointer-events: none` で操作を妨げません。

## コントロール
```css
.graph-controls {
    position: absolute;
    top: 12px;
    right: 12px;
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.graph-button {
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: var(--color-bg);
    color: var(--color-text-muted);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    cursor: pointer;
    transition: var(--transition);
}
.graph-button[aria-pressed="true"] {
    background-color: var(--color-bg-accent);
    color: var(--color-accent-text);
}
```
- コントロールは右上に縦並びに配置します。カラーモード切り替えは `aria-pressed="true"` で押下状態を示します。

## その他
- `.graph-loading` : 読み込み中表示。全面に重ねて中央表示します。
- `.graph-legend` / `.graph-legend-dot` : 凡例とノードのサンプル色。左下に配置し、サンプル色はスクリプトがカラーモードに応じて変えます。
- `.graph-links` : キーボード・スクリーンリーダー向けのリンク一覧。フォーカスが入ったときだけ表示し、それ以外は視覚的に隠します（ミニグラフと同じ方式）。
