---
title: ミニグラフ CSS
description: ミニグラフ用 CSS の開発メモです。
order: 8
tags: [CSS, レイアウト]
date: 2026-12-18
updated: 2026-12-18
isSubpage: true
stableId: f3cf0f95-c0b8-4fe8-9eb2-7956aeec0bc2
---
`@styles/minigraph.css` は、ミニグラフ用 CSS です。

## ミニグラフ
```css
.minigraph-container {
    position: relative;
    height: 220px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    overflow: hidden;
}

.minigraph-status {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    font-size: 0.8rem;
    color: var(--color-text-muted);
}

.minigraph-status[hidden] {
    display: none;
}

/* キーボードフォーカスが入ったときだけ表示する */
.minigraph-links:not(:focus-within) {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
}
```
- 描画領域は高さ220pxで、ステータス（読み込み中・空・エラー）は全面に重ねて中央表示します。
- キーボード・スクリーンリーダー向けのリンク一覧（`.minigraph-links`）は、フォーカスが入ったときだけ表示し、それ以外は視覚的に隠します。
