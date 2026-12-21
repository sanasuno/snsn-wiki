---
title: グラフカラー
description: グラフの配色設定の開発メモです。
order: 2
aliases: [graph.color.ts]
tags: [グラフ]
date: 2026-12-07
updated: 2026-12-07
stableId: 8fb75814-6f13-4ffb-8273-c31a8f456690
---
`@graph/graph.color.ts` は、グラフ描画に使う配色を定義するファイルです。

## getGraphColor()
テーマ（ライト/ダーク）に応じた配色オブジェクトを返す関数です。

```ts
export function getGraphColor(isDark: boolean) {
    return {
        node: isDark ? '#818cf8' : '#6366f1',
        nodeCurrent: isDark ? '#f59e0b' : '#ea580c',
        nodeNeighbor: isDark ? '#10b981' : '#059669',
        nodeMissing: isDark ? '#ef4444' : '#dc2626',
        nodeStroke: isDark ? '#0f0f1a' : '#ffffff',
        nodeStrokeMissing: isDark ? '#4b5563' : '#d1d5db',
        link: '#6b7280',
        linkHighlight: isDark ? '#f59e0b' : '#f97316',
        text: isDark ? '#ffffff' : '#000000',
        textMuted: isDark ? '#9ca3af' : '#6b7280',
    }
}
```
- `node` : 通常ノード
- `nodeCurrent` : 現在のページのノード（ミニグラフ）
- `nodeNeighbor` : 隣接ノード（ミニグラフ）
- `nodeMissing` : 存在しないページのノード
- `nodeStroke` / `nodeStrokeMissing` : ノードの縁取り
- `link` / `linkHighlight` : 辺と、ハイライト時の辺
- `text` / `textMuted` : ラベル文字

## 使われ方
[[ミニグラフスクリプト]] と [[グラフページスクリプト]] が描画のたびに呼び出します。ダーク判定は `document.documentElement.dataset.theme === 'dark'` で行い、テーマが切り替わると `MutationObserver` で再描画されます。

カテゴリ別カラーモード（[[グラフページスクリプト]]）では、ノード色はカテゴリごとの色で上書きされ、この配色は辺・縁取り・文字に使われます。
