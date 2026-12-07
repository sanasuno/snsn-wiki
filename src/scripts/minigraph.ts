/**
 * @scripts/minigraph.ts
 * ミニグラフ表示スクリプト
 */
import * as d3 from 'd3';
import { getGraphColor } from '@graph/graph.color';
import type { GraphData, GraphNode } from '@graph/graph.types';

type Node = GraphNode & d3.SimulationNodeDatum;
type Link = d3.SimulationLinkDatum<Node>;

const radius = (isCurrent: boolean) => (isCurrent ? 10 : 7);

const shortLabel = (s: string) => (s.length > 16 ? `${s.slice(0, 14)}…` : s);

const LABEL_FONT = '12px sans-serif';
/** これを超えるノード数では、現在ページとホバー中のノードだけラベルを出す */
const LABEL_LIMIT = 12;
/** ヒット判定の最小半径（画面上の px） */
const MIN_HIT = 12;

/** 現在のページと隣接ページだけの部分グラフを作る */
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

    const showStatus = (text: string) => {
        canvas.hidden = true;
        status.textContent = text;
    };

    let data: GraphData;
    try {
        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        data = await response.json();
    } catch (error) {
        console.error('Failed to fetch graph data:', error);
        showStatus(errorText);
        return;
    }

    const { nodes, links } = getNeighborhood(data, slug);
    if (nodes.length <= 1) {
        showStatus(emptyText);
        return;
    }
    status.hidden = true;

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

    let width = 0;
    let height = 0;
    let transform = d3.zoomIdentity;
    let hovered: Node | undefined;
    let userMoved = false;

    function draw() {
        const color = getGraphColor(document.documentElement.dataset.theme === 'dark');
        const dpr = window.devicePixelRatio || 1;
        ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx!.clearRect(0, 0, width, height);
        ctx!.translate(transform.x, transform.y);
        ctx!.scale(transform.k, transform.k);

        ctx!.strokeStyle = color.link;
        ctx!.lineWidth = 1;
        for (const link of links) {
            const source = link.source as Node;
            const target = link.target as Node;
            ctx!.beginPath();
            ctx!.moveTo(source.x!, source.y!);
            ctx!.lineTo(target.x!, target.y!);
            ctx!.stroke();
        }

        ctx!.font = LABEL_FONT;
        ctx!.textAlign = 'center';
        ctx!.textBaseline = 'top';
        // ホバー中のノードは最後に描いて手前に出す
        const ordered = hovered ? [...nodes.filter((n) => n !== hovered), hovered] : nodes;
        for (const node of ordered) {
            const isCurrent = node.id === slug;
            const r = radius(isCurrent);
            ctx!.beginPath();
            ctx!.arc(node.x!, node.y!, r + (node === hovered ? 2 : 0), 0, 2 * Math.PI);
            ctx!.fillStyle = isCurrent ? color.nodeCurrent : color.node;
            ctx!.fill();
            if (nodes.length > LABEL_LIMIT && !isCurrent && node !== hovered) continue;
            ctx!.fillStyle = color.text;
            ctx!.fillText(shortLabel(node.label), node.x!, node.y! + r + 4);
        }
    }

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
        .on('zoom', (e: d3.D3ZoomEvent<HTMLCanvasElement, unknown>) => {
            if (e.sourceEvent) userMoved = true;
            transform = e.transform;
            draw();
        });
    const selection = d3.select(canvas).call(zoom);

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

    d3.forceSimulation<Node>(nodes)
        .force('link', d3.forceLink<Node, Link>(links).id((d) => d.id).distance(60).strength(0.6))
        .force('charge', d3.forceManyBody().strength(-120))
        .force('center', d3.forceCenter(0, 0))
        .force('collision', d3.forceCollide<Node>((d) => radius(d.id === slug) + 6))
        .on('tick', fitView);

    new ResizeObserver(() => {
        ({ clientWidth: width, clientHeight: height } = container);
        const dpr = window.devicePixelRatio || 1;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        fitView();
    }).observe(container);

    new MutationObserver(draw).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme'],
    });

    const hit = (e: MouseEvent) => {
        const [x, y] = transform.invert(d3.pointer(e, canvas));
        const distance = (n: Node) => Math.hypot(x - n.x!, y - n.y!);
        const nearest = d3.least(nodes, distance);
        if (!nearest) return undefined;
        const limit = Math.max(radius(nearest.id === slug), MIN_HIT / transform.k);
        return distance(nearest) <= limit ? nearest : undefined;
    };
    const setHovered = (node: Node | undefined) => {
        canvas.style.cursor = node ? 'pointer' : 'default';
        if (node === hovered) return;
        hovered = node;
        draw();
    };

    canvas.addEventListener('mousemove', (e) => setHovered(hit(e)));
    canvas.addEventListener('mouseleave', () => setHovered(undefined));
    canvas.addEventListener('click', (e) => {
        const node = hit(e);
        if (!node) return;
        if (e.ctrlKey || e.metaKey) window.open(node.url, '_blank', 'noopener');
        else window.location.href = node.url;
    });
}

renderMinigraph().catch(console.error);
