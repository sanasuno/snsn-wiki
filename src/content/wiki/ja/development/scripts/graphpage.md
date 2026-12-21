---
title: グラフページスクリプト
description: グラフページの描画・操作スクリプトの開発メモです。
order: 10
aliases: [graphpage.ts]
tags: [グラフ]
date: 2026-12-07
updated: 2026-12-07
stableId: 2f13a3c2-993f-4477-a0cb-922ba5062fb8
---
`@scripts/graphpage.ts` は、[[グラフページ]] の描画と操作を担当するスクリプトです。D3 の force simulation で canvas に描画します。[[グラフページ]] から読み込まれます。

## 定数とヘルパー
```ts
const STORAGE_KEY = 'snsn-graph-colormode';
const CATEGORY_COLORS = [
    '#6366f1', '#3b82f6', '#8b5cf6', '#06b6d4',
    '#10b981', '#f59e0b', '#ef4444', '#ec4899',
    '#84cc16', '#f97316', '#14b8a6', '#a855f7',
];

/** ノード半径（被リンク数に応じて大きくなる） */
const radius = (n: Node) => 7 + Math.min(n.linkCount * 1.5, 14);
/** 最上位カテゴリでグルーピングする */
const groupOf = (n: Node) => n.category.split('/')[0] ?? '';
const isDark = () => document.documentElement.dataset.theme === 'dark';
```
- ノード半径は被リンク数で決まります（`7 + min(linkCount * 1.5, 14)`）。
- カテゴリ別カラーモードでは、最上位カテゴリ（`category` の最初のセグメント）でグループ化し、`CATEGORY_COLORS` を順に割り当てます。

## データ取得
```ts
let data: GraphData;
try {
    const response = await fetch(apiUrl);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    data = await response.json();
} catch (error) {
    console.error('Failed to fetch graph data:', error);
    showStatus(errorText);
    return;
}
if (data.nodes.length === 0) {
    showStatus(emptyText);
    return;
}
if (loading) loading.hidden = true;
```
- コンテナの `data-api-url` から全体グラフ JSON（[[グラフAPI]]）を取得します。取得失敗時はエラー文言、ノードが0件の場合は空メッセージをローディング要素に表示します。文言はコンテナの `data-*` 属性で受け取ります。

## カラーモード
```ts
const saved = getLocalStorage(STORAGE_KEY);
let colorMode: ColorMode = saved === 'category' || saved === 'tag' ? 'category' : 'simple';
```
- `simple` : 全ノードを単色（[[graph.color.ts]] の `node`）で表示します。
- `category` : 最上位カテゴリごとに色分けします。凡例のサンプル色はグラデーションになります。
- 選択は localStorage（`snsn-graph-colormode`）に保存されます。旧値 `tag` は `category` として扱います。切り替えボタン（`toggle-color`）の `aria-pressed` も同期します。

## 描画
```ts
const draw = () => {
    const C = getGraphColor(isDark());
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.translate(transform.x, transform.y);
    ctx.scale(transform.k, transform.k);

    for (const link of links) {
        const s = link.source as Node;
        const t = link.target as Node;
        if (s.x == null || s.y == null || t.x == null || t.y == null) continue;
        const hi = hovered !== undefined && (s === hovered || t === hovered);
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(t.x, t.y);
        ctx.strokeStyle = hi ? C.linkHighlight : C.link;
        ctx.lineWidth = hi ? 2 : 1;
        ctx.globalAlpha = hi ? 0.9 : 0.45;
        ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // ノード描画（後述）
};
```
1. 配色は [[graph.color.ts]] から取得します。テーマ変更は `MutationObserver`（`data-theme` 属性）で検知して再描画します。
2. ホバー中のノードに接続する辺はハイライト色・太め・不透明にします。
3. ノードはホバー中のものを最後に描いて手前に出し、半径を3大きくします。ラベルはズーム倍率が 0.5 より大きいとき、またはホバー中に表示し、18文字を超える場合は省略します。

## ズームとフィット
```ts
const zoom = d3.zoom<HTMLCanvasElement, unknown>()
    .scaleExtent([0.05, 5])
    .clickDistance(4)
    .filter((e: MouseEvent | TouchEvent) => {
        // ノード上のドラッグはパンにしない
        if (e.type === 'mousedown' || e.type === 'touchstart' || e.type === 'dblclick') {
            if (hit(...local(e))) return false;
        }
        return (!e.ctrlKey || e.type === 'wheel') && !(e as MouseEvent).button;
    })
```
- ズーム範囲は 0.05〜5 倍です。ノード上から始まるドラッグはパンにせず、ノードのドラッグに回します。

```ts
const fitView = () => {
    if (width === 0 || height === 0) return;
    const [x0, x1] = d3.extent(nodes, (n) => n.x) as [number, number];
    const [y0, y1] = d3.extent(nodes, (n) => n.y) as [number, number];
    const pad = 60;
    const fit = Math.min(
        (width - pad * 2) / (x1 - x0 || 1),
        (height - pad * 2) / (y1 - y0 || 1)
    );
    const k = Math.min(Math.max(fit, 0.05), 2);
    selection.transition().duration(reduceMotion ? 0 : 700).call(
        zoom.transform,
        d3.zoomIdentity
            .translate(width / 2, height / 2)
            .scale(k)
            .translate(-(x0 + x1) / 2, -(y0 + y1) / 2),
    );
};
```
- 全ノードの外接矩形に余白60pxを付けて収まるよう、700msのアニメーションで合わせます（最大2倍）。シミュレーション終了時にユーザーが未操作なら自動でフィットします。

## シミュレーション
```ts
const sim = d3.forceSimulation<Node>(nodes)
    .force('link', d3.forceLink<Node, Link>(links).id((d) => d.id).distance(90).strength(0.4))
    .force('charge', d3.forceManyBody<Node>().strength((d) => -180 - d.linkCount * 8))
    .force('x', d3.forceX<Node>(0).strength(0.04))
    .force('y', d3.forceY<Node>(0).strength(0.04))
    .force('collision', d3.forceCollide<Node>((d) => radius(d) + 8))
    .on('tick', draw)
    .on('end', () => { if (!userMoved) fitView(); });
```
- リンク距離90、反発力は被リンク数に応じて強く（`-180 - linkCount * 8`）、中心への引力（x/y 方向に 0.04）、衝突回避（半径+8）を使います。
- `prefers-reduced-motion` の場合はシミュレーションを止め、300 tick を即時実行してレイアウトを確定し、フィットします。

## ドラッグ
```ts
d3.select(canvas).call(
    d3.drag<HTMLCanvasElement, unknown, DragSubject | undefined>()
        .container(canvas)
        .clickDistance(4)
        .subject((e) => {
            const node = hit(e.x, e.y);
            return node && { x: transform.applyX(node.x!), y: transform.applyY(node.y!), node };
        })
        .on('start', (e) => {
            if (!e.subject) return;
            userMoved = true;
            if (!e.active) sim.alphaTarget(0.3).restart();
            e.subject.node.fx = e.subject.node.x;
            e.subject.node.fy = e.subject.node.y;
        })
        .on('drag', (e) => {
            if (!e.subject) return;
            const [wx, wy] = transform.invert([e.x, e.y]);
            e.subject.node.fx = wx;
            e.subject.node.fy = wy;
        })
        .on('end', (e) => {
            if (!e.subject) return;
            if (!e.active) sim.alphaTarget(0);
            e.subject.node.fx = null;
            e.subject.node.fy = null;
        }),
);
```
1. ドラッグ対象はヒット判定で決めます。判定はポインタ座標をズーム変換の逆変換でワールド座標に戻し、最も近いノードが半径+6px（ズーム補正あり）以内にあるかで行います。
2. ドラッグ中はシミュレーションを再加熱（`alphaTarget(0.3)`）し、ノードをポインタ位置に固定（`fx` / `fy`）します。終了時に固定を解除します。

## ホバーとクリック
- ホバーでカーソルを `pointer` にし、ノードと隣接する辺をハイライトします。ツールチップにタイトルとタグ（`#タグ名` 形式）を表示し、コンテナからはみ出さない位置に置きます。
- クリックでそのページへ遷移し、Ctrl/Meta クリックでは新しいタブで開きます。

## コントロール
```ts
const zoomBy = (k: number) => {
    userMoved = true;
    selection.transition().call(zoom.scaleBy, k);
};
document.getElementById('zoom-in')?.addEventListener('click', () => zoomBy(1.3));
document.getElementById('zoom-out')?.addEventListener('click', () => zoomBy(0.77));
document.getElementById('zoom-fit')?.addEventListener('click', () => {
    userMoved = false;
    fitView();
});
```
- ズームインは1.3倍、ズームアウトは0.77倍です。全体表示ボタンは操作フラグを戻して `fitView()` を呼びます。
- コンテナのリサイズは `ResizeObserver` で検知し、canvas サイズを合わせ直して再描画します。

## DOM リンク一覧
```ts
const list = document.createElement('ul');
list.className = 'graph-links';
for (const n of [...nodes].sort((a, b) => a.label.localeCompare(b.label))) {
    const a = document.createElement('a');
    a.href = n.url;
    a.textContent = n.label;
    list.appendChild(document.createElement('li')).appendChild(a);
}
container.after(list);
```
- キーボード・スクリーンリーダー向けに、全ページへのリンク一覧をラベル順で DOM にも出力します。表示はフォーカス時のみです（[[グラフ CSS]]）。
