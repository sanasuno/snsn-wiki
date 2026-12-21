---
title: ミニグラフスクリプト
description: ミニグラフ描画スクリプトの開発メモです。
order: 9
aliases: [minigraph.ts]
tags: [グラフ]
date: 2026-12-07
updated: 2026-12-20
stableId: ab7689b8-6481-46e4-87ea-41e10ff11bb8
---
`@scripts/minigraph.ts` は、[[ミニグラフ]] の描画と操作を担当するスクリプトです。D3 の force simulation で canvas に描画します。[[ミニグラフ]] コンポーネントから読み込まれます。

## 定数
```ts
const radius = (isCurrent: boolean) => (isCurrent ? 10 : 7);

const shortLabel = (s: string) => (s.length > 16 ? `${s.slice(0, 14)}…` : s);

const LABEL_FONT = '12px sans-serif';
/** これを超えるノード数では、現在ページとホバー中のノードだけラベルを出す */
const LABEL_LIMIT = 12;
/** ヒット判定の最小半径（画面上の px） */
const MIN_HIT = 12;
```
- ノード半径は現在のページが 10、それ以外が 7 です。
- ラベルは16文字を超えると省略します。ノード数が12を超える場合は、現在のページとホバー中のノードだけラベルを表示します。

## getNeighborhood()
現在のページと隣接ページだけの部分グラフを作る関数です。

```ts
function getNeighborhood(data: GraphData, slug: string) {
    const ids = new Set([slug]);
    for (const { source, target } of data.links) {
        if (source === slug) ids.add(target);
        if (target === slug) ids.add(source);
    }
    // d3 が書き換えるのでコピーを渡す
    const nodes: Node[] = data.nodes.filter((n) => ids.has(n.id)).map((n) => ({ ...n }));
    const links: Link[] = data.links
        .filter((l) => ids.has(l.source) && ids.has(l.target))
        .map((l) => ({ ...l }));
    return { nodes, links };
}
```
1. 現在のスラッグと、辺でつながるノード（リンク先・被リンク元）の ID 集合を作ります。
2. 集合内のノードと、両端が集合内にある辺だけを残します。D3 がオブジェクトを書き換えるため、コピーを渡します。
- 近傍 JSON（[[グラフAPI]]）はサーバー側でも同じ切り出しをしていますが、クライアント側でも同じ処理を通します。

## renderMinigraph()
描画の本体です。モジュール読み込み時に実行されます。

```ts
async function renderMinigraph() {
    const container = document.getElementById('minigraph-container');
    const canvas = document.getElementById('minigraph-canvas');
    const status = document.getElementById('minigraph-status');
    if (!container || !(canvas instanceof HTMLCanvasElement) || !status) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // slug はトップページで '' になるので、真偽値で判定しない
    const { apiUrl, slug, emptyText = '', errorText = '' } = container.dataset;
    if (apiUrl === undefined || slug === undefined) return;
```
1. コンテナ・canvas・ステータス要素を取得します。現在のスラッグはトップページで空文字になるため、`undefined` かどうかで判定します。
2. `data-api-url` から近傍グラフ JSON を取得します。取得失敗時はステータスにエラー文言を表示します。
3. `getNeighborhood()` で部分グラフを作ります。ノードが1つ以下（隣接ページなし）の場合は空メッセージを表示します。

```ts
// canvas 内のノードはキーボードや読み上げで辿れないので、同じリンクを DOM にも置く
const list = document.createElement('ul');
list.className = 'minigraph-links';
for (const node of nodes) {
    if (node.id === slug) continue;
    const a = document.createElement('a');
    a.href = node.url;
    a.textContent = node.label;
    list.appendChild(document.createElement('li')).appendChild(a);
}
container.after(list);

list.setAttribute('aria-label', container.dataset.linksLabel ?? '');
```
- キーボード・スクリーンリーダー向けに、隣接ページへのリンク一覧を DOM にも出力します。表示はフォーカス時のみです（[[ミニグラフ CSS]]）。

## 描画
```ts
function draw() {
    const color = getGraphColor(document.documentElement.dataset.theme === 'dark');
    const dpr = window.devicePixelRatio || 1;
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx!.clearRect(0, 0, width, height);
    ctx!.translate(transform.x, transform.y);
    ctx!.scale(transform.k, transform.k);
    // 辺 → ノードの順に描画する
}
```
1. 配色は [[graph.color.ts]] から取得します。現在のページは `nodeCurrent`、それ以外は `node` の色です。
2. デバイスピクセル比に合わせて変換し、ズーム変換を適用してから辺とノードを描画します。ホバー中のノードは最後に描いて手前に出し、半径を少し大きくします。
3. テーマ変更は `MutationObserver`（`data-theme` 属性）で検知して再描画します。

## ズームとフィット
```ts
const zoom = d3.zoom<HTMLCanvasElement, unknown>()
    .scaleExtent([0.1, 4])
    .clickDistance(4)
    // 修飾キーなしのホイールはサブパネルのスクロールに渡す（ピンチは ctrlKey 付きで届く）
    .filter((e: MouseEvent | TouchEvent) => {
        if (e.type === 'wheel') {
            return (e as MouseEvent).ctrlKey || (e as WheelEvent).metaKey;
        }
        if ('touches' in e) {
            return e.touches.length >= 2;
        }
        return !e.ctrlKey && !e.button;
    })
```
- ズーム範囲は 0.1〜4 倍です。修飾キーなしのホイールはサブパネルのスクロールに譲り、Ctrl（ピンチ）/Meta 付きホイールと2本指タッチでのみズームします。ドラッグによるパンは通常のドラッグで行えます。

```ts
/** ユーザーが操作するまで、全ノードが収まるように合わせる */
function fitView() {
    if (userMoved || width === 0 || height === 0) return draw();
    // ラベルも含めた外接矩形を求める
    ctx!.font = LABEL_FONT;
    const half = (n: Node) => Math.max(ctx!.measureText(shortLabel(n.label)).width / 2, radius(n.id === slug));
    const xMin = d3.min(nodes, (n) => n.x! - half(n))!;
    const xMax = d3.max(nodes, (n) => n.x! + half(n))!;
    const yMin = d3.min(nodes, (n) => n.y! - radius(n.id === slug))!;
    const yMax = d3.max(nodes, (n) => n.y! + radius(n.id === slug) + 18)!;
    const padding = 24;
    const scale = Math.min(width / (xMax - xMin + padding), height / (yMax - yMin + padding), 1.5);
    selection.call(
        zoom.transform,
        d3.zoomIdentity
            .translate(width / 2, height / 2)
            .scale(scale)
            .translate(-(xMin + xMax) / 2, -(yMin + yMax) / 2),
    );
}
```
- ラベルの幅も含めた外接矩形を求め、全ノードが収まるよう合わせます（最大1.5倍）。ユーザーが一度操作したら自動フィットを止めます。

## シミュレーション
```ts
d3.forceSimulation<Node>(nodes)
    .force('link', d3.forceLink<Node, Link>(links).id((d) => d.id).distance(60).strength(0.6))
    .force('charge', d3.forceManyBody().strength(-120))
    .force('center', d3.forceCenter(0, 0))
    .force('collision', d3.forceCollide<Node>((d) => radius(d.id === slug) + 6))
    .on('tick', fitView);
```
- リンク距離60、反発力 -120、中心への引力、衝突回避（半径+6）を使います。各 tick で `fitView()` を呼びます。
- コンテナのリサイズは `ResizeObserver` で検知し、canvas サイズを合わせ直して再フィットします。

## ホバーとクリック
```ts
const hit = (e: MouseEvent) => {
    const [x, y] = transform.invert(d3.pointer(e, canvas));
    const distance = (n: Node) => Math.hypot(x - n.x!, y - n.y!);
    const nearest = d3.least(nodes, distance);
    if (!nearest) return undefined;
    const limit = Math.max(radius(nearest.id === slug), MIN_HIT / transform.k);
    return distance(nearest) <= limit ? nearest : undefined;
};
```
1. ポインタ座標をズーム変換の逆変換でワールド座標に戻し、最も近いノードを探します。
2. 判定半径はノード半径と画面上12px（`MIN_HIT`）の大きい方です。
- ホバーでカーソルを `pointer` にし、ノードをハイライトします。クリックでそのページへ遷移し、Ctrl/Meta クリックでは新しいタブで開きます。
