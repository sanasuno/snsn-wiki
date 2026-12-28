---
title: Graph page script
description: Development notes on the graph page drawing and interaction script.
order: 10
aliases: [graph-page.ts, graphpage]
tags: [Graph]
date: 2026-12-07
updated: 2026-12-25
stableId: 2f13a3c2-993f-4477-a0cb-922ba5062fb8
---
`@scripts/graph-page.ts` is the script responsible for drawing and interaction on the [[Graph page]]. It draws on a canvas with D3's force simulation. It is loaded from [[Graph page]].

## Constants and helpers
```ts
const STORAGE_KEY = 'snsn-graph-colormode';
const CATEGORY_COLORS = [
    '#6366f1', '#3b82f6', '#8b5cf6', '#06b6d4',
    '#10b981', '#f59e0b', '#ef4444', '#ec4899',
    '#84cc16', '#f97316', '#14b8a6', '#a855f7',
];

/** ノード半径（被リンク数に応じて大きくなる） */
const radius = (n: Node) => 7 + Math.min(n.linkCount * 1.5, 14);
/** カテゴリでグルーピングする */
const groupOf = (n: Node) => n.category;
const isDark = () => document.documentElement.dataset.theme === 'dark';
```
- The node radius is determined by the number of incoming links (`7 + min(linkCount * 1.5, 14)`).
- In category color mode, nodes are grouped by the full leaf-category path (`category`) and assigned `CATEGORY_COLORS` in order.

## Data fetching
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
- Fetches the whole-graph JSON ([[Graph API]]) from the container's `data-api-url`. On fetch failure it shows the error text, and if there are 0 nodes it shows the empty message, in the loading element. The texts are received via the container's `data-*` attributes.

## Color mode
```ts
const saved = getLocalStorage(STORAGE_KEY);
let colorMode: ColorMode = saved === 'category' || saved === 'tag' ? 'category' : 'simple';
```
- `simple` : Shows all nodes in a single color (`node` from [[graph/color.ts]]).
- `category` : Colors nodes by leaf category. The legend's sample color becomes a gradient.
- The selection is saved in localStorage (`snsn-graph-colormode`). The old value `tag` is treated as `category`. The toggle button's (`toggle-color`) `aria-pressed` is also synchronized.

## Drawing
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
1. Colors are obtained from [[graph/color.ts]]. Theme changes are detected with a `MutationObserver` (the `data-theme` attribute) and trigger a redraw.
2. Edges connected to the hovered node are drawn in the highlight color, thicker, and opaque.
3. The hovered node is drawn last, in front, with its radius increased by 3. Labels are shown when the zoom factor is greater than 0.5 or while hovering, and are truncated if they exceed 18 characters.

## Zoom and fit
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
- The zoom range is 0.05× to 5×. A drag starting on a node is not treated as panning, but as dragging the node.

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
- Fits the bounding box of all nodes with 60px of padding, with a 700ms animation (at most 2×). When the simulation ends, it fits automatically if the user has not interacted.

## Simulation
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
- Uses a link distance of 90, repulsion that strengthens with the number of incoming links (`-180 - linkCount * 8`), attraction toward the center (0.04 in the x/y directions), and collision avoidance (radius + 8).
- With `prefers-reduced-motion`, the simulation is stopped, 300 ticks are run immediately to settle the layout, and the view is fitted.

## Dragging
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
1. The drag target is decided by hit testing. The pointer coordinates are converted back to world coordinates with the inverse zoom transform, and the test checks whether the nearest node is within radius + 6px (with zoom correction).
2. While dragging, the simulation is reheated (`alphaTarget(0.3)`) and the node is fixed to the pointer position (`fx` / `fy`). The fix is released at the end.

## Hover and click
- Hovering sets the cursor to `pointer` and highlights the node and its adjacent edges. A tooltip shows the title and tags (in `#tag-name` form), positioned so it does not overflow the container.
- Clicking navigates to that page; Ctrl/Meta-click opens it in a new tab.

## Controls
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
- Zoom in is 1.3× and zoom out is 0.77×. The fit-all button resets the interaction flag and calls `fitView()`.
- Container resizing is detected with a `ResizeObserver`; the canvas size is adjusted and redrawn.

## DOM link list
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
- For keyboard and screen reader users, a list of links to all pages is also output to the DOM in label order. It is shown only on focus ([[Graph CSS]]).
