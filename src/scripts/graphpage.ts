/**
 * @scripts/graphpage.ts
 * グラフページ用スクリプト
 */
import * as d3 from 'd3';
import { getGraphColor } from '@graph/graph.color';
import { getLocalStorage, setLocalStorage } from '@scripts/localStorage';
import type { GraphData, GraphNode } from '@graph/graph.types';

type Node = GraphNode & d3.SimulationNodeDatum;
type Link = d3.SimulationLinkDatum<Node>;
type ColorMode = 'simple' | 'category';
type DragSubject = { x: number; y: number; node: Node };

const STORAGE_KEY = 'snsn-graph-colormode';
const CATEGORY_COLORS = [
    '#6366f1', '#3b82f6', '#8b5cf6', '#06b6d4',
    '#10b981', '#f59e0b', '#ef4444', '#ec4899',
    '#84cc16', '#f97316', '#14b8a6', '#a855f7',
];

/** ノード半径（被リンク数に応じて大きくなる） */
const radius = (n: Node) => 7 + Math.min(n.linkCount * 1.5, 14);
/** カテゴリでグルーピングする */
const groupOf = (n: Node) => n.category.split('/').at(-1) ?? '';
const isDark = () => document.documentElement.dataset.theme === 'dark';

async function main() {
    const containerEl = document.getElementById('graph-container');
    const canvasEl = document.getElementById('graph-canvas');
    if (!containerEl || !(canvasEl instanceof HTMLCanvasElement)) return;
    const container: HTMLElement = containerEl;
    const canvas: HTMLCanvasElement = canvasEl;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { apiUrl, emptyText = '', errorText = '' } = container.dataset;
    if (!apiUrl) return;

    const loading = document.getElementById('graph-loading');
    const tooltip = document.getElementById('graph-tooltip');
    const ttTitle = document.getElementById('graph-tooltip-title');
    const ttTags = document.getElementById('graph-tooltip-tags');
    const legend = document.getElementById('legend-node-sample');
    const colorBtn = document.getElementById('toggle-color');

    const showStatus = (text: string) => {
        if (loading) loading.textContent = text;
    };

    // ---- データ取得 ----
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

    const nodes: Node[] = data.nodes.map((n) => ({ ...n }));
    const links: Link[] = data.links.map((l) => ({ ...l }));

    // ---- 状態 ----
    const saved = getLocalStorage(STORAGE_KEY);
    let colorMode: ColorMode = saved === 'category' || saved === 'tag' ? 'category' : 'simple';
    let transform = d3.zoomIdentity;
    let hovered: Node | undefined;
    let userMoved = false;
    let width = 0;
    let height = 0;

    const groups = [...new Set(nodes.map(groupOf))].sort();
    const groupColor = new Map(groups.map((g, i) => [g, CATEGORY_COLORS[i % CATEGORY_COLORS.length]]));

    // ---- 描画 ----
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

        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        // ホバー中のノードを最後に描いて手前に出す
        const ordered = hovered ? [...nodes.filter((n) => n !== hovered), hovered] : nodes;
        for (const n of ordered) {
            if (n.x == null || n.y == null) continue;
            const hi = n === hovered;
            const r = radius(n);
            ctx.beginPath();
            ctx.arc(n.x, n.y, r + (hi ? 3 : 0), 0, Math.PI * 2);
            ctx.fillStyle = colorMode === 'category' ? (groupColor.get(groupOf(n)) ?? C.node) : C.node;
            ctx.fill();
            ctx.strokeStyle = C.nodeStroke;
            ctx.lineWidth = 1.5;
            ctx.stroke();
            if (transform.k > 0.5 || hi) {
                const label = n.label.length > 18 ? `${n.label.slice(0, 16)}…` : n.label;
                ctx.fillStyle = C.text;
                ctx.fillText(label, n.x, n.y + r + 4);
            }
        }
    };

    const syncLegend = () => {
        if (legend) {
            legend.style.background = colorMode === 'category'
                ? 'linear-gradient(135deg,#6366f1,#ec4899)'
                : getGraphColor(isDark()).node;
        }
        colorBtn?.setAttribute('aria-pressed', String(colorMode === 'category'));
    };

    // ---- 座標・ヒット判定 ----
    const local = (e: MouseEvent | TouchEvent): [number, number] => {
        const p = 'touches' in e ? e.touches[0] : e;
        const rect = canvas.getBoundingClientRect();
        return [p.clientX - rect.left, p.clientY - rect.top];
    };
    const hit = (px: number, py: number): Node | undefined => {
        const [x, y] = transform.invert([px, py]);
        const dist = (n: Node) => Math.hypot(x - (n.x ?? Infinity), y - (n.y ?? Infinity));
        const nearest = d3.least(nodes, dist);
        return nearest && dist(nearest) <= radius(nearest) + 6 / transform.k ? nearest : undefined;
    };

    // ---- ズーム ----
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
        .on('zoom', (e: d3.D3ZoomEvent<HTMLCanvasElement, unknown>) => {
            if (e.sourceEvent) userMoved = true;
            transform = e.transform;
            draw();
        });
    const selection = d3.select(canvas).call(zoom);
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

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

    // ---- サイズ確定 ----
    const resize = () => {
        const dpr = window.devicePixelRatio || 1;
        width = container.clientWidth;
        height = container.clientHeight;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
    };
    resize();

    // ---- シミュレーション ----
    const sim = d3.forceSimulation<Node>(nodes)
        .force('link', d3.forceLink<Node, Link>(links).id((d) => d.id).distance(90).strength(0.4))
        .force('charge', d3.forceManyBody<Node>().strength((d) => -180 - d.linkCount * 8))
        .force('x', d3.forceX<Node>(0).strength(0.04))
        .force('y', d3.forceY<Node>(0).strength(0.04))
        .force('collision', d3.forceCollide<Node>((d) => radius(d) + 8))
        .on('tick', draw)
        .on('end', () => { if (!userMoved) fitView(); });
    selection.call(zoom.transform, d3.zoomIdentity.translate(width / 2, height / 2));

    // ---- リサイズ ----
    new ResizeObserver(() => { resize(); draw(); }).observe(container);

    if (reduceMotion) {
        sim.stop();
        sim.tick(300);
        fitView();
    }

    // ---- ドラッグ（container を canvas にして画面座標で扱う）----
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

    // ---- ホバー・クリック ----
    canvas.addEventListener('mousemove', (e) => {
        const [x, y] = local(e);
        const node = hit(x, y);
        if (node === hovered) return;
        hovered = node;
        canvas.style.cursor = node ? 'pointer' : 'grab';
        if (node && tooltip && ttTitle && ttTags) {
            ttTitle.textContent = node.label;
            ttTags.textContent = node.tags.map((tag) => `#${tag}`).join(' ');
            tooltip.style.left = `${Math.min(x + 14, width - tooltip.offsetWidth - 8)}px`;
            tooltip.style.top = `${Math.min(y - 10, height - tooltip.offsetHeight - 8)}px`;
            tooltip.classList.add('visible');
        } else {
            tooltip?.classList.remove('visible');
        }
        draw();
    });
    canvas.addEventListener('mouseleave', () => {
        hovered = undefined;
        tooltip?.classList.remove('visible');
        draw();
    });
    canvas.addEventListener('click', (e) => {
        const node = hit(...local(e));
        if (!node) return;
        if (e.ctrlKey || e.metaKey) window.open(node.url, '_blank', 'noopener');
        else window.location.href = node.url;
    });

    // ---- コントロール ----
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
    colorBtn?.addEventListener('click', () => {
        colorMode = colorMode === 'simple' ? 'category' : 'simple';
        setLocalStorage(STORAGE_KEY, colorMode);
        syncLegend();
        draw();
    });
    new MutationObserver(() => { syncLegend(); draw(); }).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme'],
    });
    syncLegend();

    // ---- キーボード・読み上げ向けに同じリンクを DOM にも置く（minigraph と同方針）----
    const list = document.createElement('ul');
    list.className = 'graph-links';
    for (const n of [...nodes].sort((a, b) => a.label.localeCompare(b.label))) {
        const a = document.createElement('a');
        a.href = n.url;
        a.textContent = n.label;
        list.appendChild(document.createElement('li')).appendChild(a);
    }
    container.after(list);
}

main().catch(console.error);