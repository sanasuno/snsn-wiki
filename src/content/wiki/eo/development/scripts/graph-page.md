---
title: Grafika paĝa skripto
description: Disvolvigaj notoj pri la skripto por desegnado kaj operacio de la grafika paĝo.
order: 10
aliases: [graph-page.ts, graphpage]
tags: [Grafiko]
date: 2026-12-07
updated: 2026-12-25
stableId: 2f13a3c2-993f-4477-a0cb-922ba5062fb8
---
`@scripts/graph-page.ts` estas la skripto respondeca pri desegnado kaj operacio de la [[Grafika paĝo]]. Ĝi desegnas sur kanvaso per la forta simulado de D3. Ĝi estas ŝargata el [[Grafika paĝo]].

## Konstantoj kaj helpiloj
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
- La nodradiuso estas determinata de la nombro de envenantaj ligiloj (`7 + min(linkCount * 1.5, 14)`).
- En kategoria kolorreĝimo, nodoj estas grupigataj laŭ la tuta vojo de la fina kategorio (`category`) kaj ricevas `CATEGORY_COLORS` laŭvice.

## Datumhavigo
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
- Akiras la JSON de la tuta grafiko ([[Grafika API]]) el la `data-api-url` de la ujo. Je malsukcesa akiro ĝi montras la erartekston, kaj se estas 0 nodoj, la malplenan mesaĝon, en la ŝarga elemento. La tekstoj estas ricevitaj per la atributoj `data-*` de la ujo.

## Kolorreĝimo
```ts
const saved = getLocalStorage(STORAGE_KEY);
let colorMode: ColorMode = saved === 'category' || saved === 'tag' ? 'category' : 'simple';
```
- `simple` : Montras ĉiujn nodojn en ununura koloro (`node` el [[graph/color.ts]]).
- `category` : Kolorigas nodojn laŭ fina kategorio. La specimena koloro de la legendo fariĝas gradiento.
- La elekto estas konservata en localStorage (`snsn-graph-colormode`). La malnova valoro `tag` estas traktata kiel `category`. Ankaŭ la `aria-pressed` de la ŝaltbutono (`toggle-color`) estas sinkronigata.

## Desegnado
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
1. La koloroj estas akirataj el [[graph/color.ts]]. Temaj ŝanĝoj estas detektataj per `MutationObserver` (la atributo `data-theme`) kaj ekigas redesegnadon.
2. Eĝoj konektitaj al la ŝvebata nodo estas desegnataj en la elstariga koloro, pli dikaj kaj opakaj.
3. La ŝvebata nodo estas desegnata laste, en la fronto, kun radiuso pligrandigita je 3. Etikedoj estas montrataj, kiam la zomfaktoro estas pli granda ol 0.5 aŭ dum ŝvebado, kaj estas mallongigataj, se ili superas 18 signojn.

## Zomo kaj alĝustigo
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
- La zomintervalo estas 0.05-obla ĝis 5-obla. Treno komenciĝanta sur nodo ne estas traktata kiel panoramado, sed kiel trenado de la nodo.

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
- Alĝustigas la ĉirkaŭan rektangulon de ĉiuj nodoj kun 60px da rando, per 700ms-animacio (maksimume 2-oble). Kiam la simulado finiĝas, ĝi alĝustigas aŭtomate, se la uzanto ne operaciis.

## Simulado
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
- Uzas ligildistancon 90, forpuŝon, kiu fortiĝas laŭ la nombro de envenantaj ligiloj (`-180 - linkCount * 8`), altiron al la centro (0.04 en la x/y-direktoj) kaj kolizieviton (radiuso + 8).
- Kun `prefers-reduced-motion`, la simulado estas haltigata, 300 tikoj estas rulataj tuj por fiksi la aranĝon, kaj la vido estas alĝustigata.

## Trenado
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
1. La trena celo estas decidata per trafkontrolo. La montrilaj koordinatoj estas rekonvertataj al mondaj koordinatoj per la inversa zomtransformo, kaj la kontrolo ekzamenas, ĉu la plej proksima nodo estas ene de radiuso + 6px (kun zomkorekto).
2. Dum trenado, la simulado estas revarmigata (`alphaTarget(0.3)`) kaj la nodo estas fiksata al la montrila pozicio (`fx` / `fy`). Je la fino, la fiksado estas nuligata.

## Ŝvebo kaj klako
- Ŝvebado agordas la kursoron al `pointer` kaj elstarigas la nodon kaj ĝiajn apudajn eĝojn. Ŝpruchelpilo montras la titolon kaj etikedojn (en la formo `#etikednomo`), poziciigita tiel, ke ĝi ne elstaras el la ujo.
- Klako navigas al tiu paĝo; Ctrl/Meta-klako malfermas ĝin en nova langeto.

## Regiloj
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
- Enzomo estas 1.3-obla kaj elzomo 0.77-obla. La butono por tuta montro restarigas la operacian flagon kaj vokas `fitView()`.
- Grandecŝanĝo de la ujo estas detektata per `ResizeObserver`; la kanvasa grandeco estas realĝustigata kaj redesegnata.

## DOM-ligillisto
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
- Por klavaraj kaj ekranlegilaj uzantoj, listo de ligiloj al ĉiuj paĝoj estas ankaŭ eligata al la DOM en etikeda ordo. Ĝi estas montrata nur je fokuso ([[Grafika CSS]]).
