---
title: Mini-grafika skripto
description: Disvolvigaj notoj pri la desegna skripto de la mini-grafiko.
order: 9
aliases: [minigraph.ts]
tags: [Grafiko]
date: 2026-12-07
updated: 2026-12-20
stableId: ab7689b8-6481-46e4-87ea-41e10ff11bb8
---
`@scripts/minigraph.ts` estas la skripto respondeca pri desegnado kaj operacio de la [[Mini-grafiko]]. Ĝi desegnas sur kanvaso per la forta simulado de D3. Ĝi estas ŝargata el la komponanto [[Mini-grafiko]].

## Konstantoj
```ts
const radius = (isCurrent: boolean) => (isCurrent ? 10 : 7);

const shortLabel = (s: string) => (s.length > 16 ? `${s.slice(0, 14)}…` : s);

const LABEL_FONT = '12px sans-serif';
/** これを超えるノード数では、現在ページとホバー中のノードだけラベルを出す */
const LABEL_LIMIT = 12;
/** ヒット判定の最小半径（画面上の px） */
const MIN_HIT = 12;
```
- La nodradiuso estas 10 por la nuna paĝo kaj 7 alie.
- Etikedoj pli longaj ol 16 signoj estas mallongigataj. Se estas pli ol 12 nodoj, etikedoj estas montrataj nur por la nuna paĝo kaj la ŝvebata nodo.

## getNeighborhood()
Funkcio, kiu konstruas subgrafikon el nur la nuna paĝo kaj ĝiaj apudaj paĝoj.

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
1. Konstrui aron de ID-oj el la nuna slug kaj la nodoj konektitaj per eĝoj (ligilceloj kaj ligilfontoj).
2. Konservi nur la nodojn en la aro kaj la eĝojn, kies ambaŭ finoj estas en la aro. Ĉar D3 reverkigas la objektojn, kopioj estas transdonataj.
- La najbara JSON ([[Grafika API]]) estas eltranĉata same servilflanke, sed la sama prilaboro estas aplikata ankaŭ klientflanke.

## renderMinigraph()
La ĉefa desegna rutino. Ĝi ruliĝas, kiam la modulo estas ŝargata.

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
1. Akiri la ujajn, kanvasajn kaj statusajn elementojn. Ĉar la nuna slug estas malplena ĉeno sur la hejmpaĝo, ĝi estas kontrolata kontraŭ `undefined`.
2. Akiri la najbaran grafikan JSON el `data-api-url`. Je malsukcesa akiro, montri la erartekston en la statuso.
3. Konstrui la subgrafikon per `getNeighborhood()`. Se estas maksimume unu nodo (neniuj apudaj paĝoj), montri la malplenan mesaĝon.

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
- Por klavaraj kaj ekranlegilaj uzantoj, listo de ligiloj al apudaj paĝoj estas ankaŭ eligata al la DOM. Ĝi estas montrata nur je fokuso ([[Mini-grafika CSS]]).

## Desegnado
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
1. La koloroj estas akirataj el [[graph.color.ts]]. La nuna paĝo uzas la koloron `nodeCurrent`, kaj la aliaj uzas `node`.
2. Post transformado laŭ la aparata piksela proporcio kaj aplikado de la zomtransformo, eĝoj kaj nodoj estas desegnataj. La ŝvebata nodo estas desegnata laste, en la fronto, kun iom pli granda radiuso.
3. Temaj ŝanĝoj estas detektataj per `MutationObserver` (la atributo `data-theme`) kaj ekigas redesegnadon.

## Zomo kaj alĝustigo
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
- La zomintervalo estas 0.1-obla ĝis 4-obla. Radila rulumo sen modifa klavo estas lasata al la rulumo de la subpanelo; zomado funkcias nur per Ctrl (pinĉo) / Meta-radilo kaj dufingra tuŝo. Panoramado per trenado funkcias per ordinara treno.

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
- Kalkulas la ĉirkaŭan rektangulon inkluzive de la etikedaj larĝoj kaj alĝustigas ĝin tiel, ke ĉiuj nodoj estu videblaj (maksimume 1.5-oble). Post kiam la uzanto operacias, la aŭtomata alĝustigo haltas.

## Simulado
```ts
d3.forceSimulation<Node>(nodes)
    .force('link', d3.forceLink<Node, Link>(links).id((d) => d.id).distance(60).strength(0.6))
    .force('charge', d3.forceManyBody().strength(-120))
    .force('center', d3.forceCenter(0, 0))
    .force('collision', d3.forceCollide<Node>((d) => radius(d.id === slug) + 6))
    .on('tick', fitView);
```
- Uzas ligildistancon 60, forpuŝon -120, altiron al la centro kaj kolizieviton (radiuso + 6). `fitView()` estas vokata je ĉiu tiko.
- Grandecŝanĝo de la ujo estas detektata per `ResizeObserver`; la kanvasa grandeco estas realĝustigata kaj la vido realĝustigata.

## Ŝvebo kaj klako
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
1. Rekonverti la montrilajn koordinatojn al mondaj koordinatoj per la inversa zomtransformo kaj trovi la plej proksiman nodon.
2. La trafradiuso estas la pli granda el la nodradiuso kaj 12px sur la ekrano (`MIN_HIT`).
- Ŝvebado agordas la kursoron al `pointer` kaj elstarigas la nodon. Klako navigas al tiu paĝo; Ctrl/Meta-klako malfermas ĝin en nova langeto.
