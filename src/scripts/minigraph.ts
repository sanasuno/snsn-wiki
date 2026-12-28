/**
 * @scripts/minigraph.ts
 * ミニグラフ表示スクリプト
 */
import * as d3 from 'd3';
import { getGraphColor } from '@graph/color';
import {
    appendNodeLinkList,
    beginDraw,
    copyGraphData,
    drawLinks,
    fetchGraphData,
    hitNode,
    isDarkTheme,
    navigateToNode,
    observeTheme,
    orderedNodes,
    resizeCanvas,
    shortLabel,
    type SimLink as Link,
    type SimNode as Node,
} from '@graph/render';
import type { GraphData } from '@graph/types';

const radius = (isCurrent: boolean) => (isCurrent ? 10 : 7);

const LABEL_FONT = '12px sans-serif';
/** これを超えるノード数では、現在ページとホバー中のノードだけラベルを出す */
const LABEL_LIMIT = 12;
/** ヒット判定の最小半径（画面上の px） */
const MIN_HIT = 12;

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
        data = await fetchGraphData(apiUrl);
    } catch (error) {
        console.error('Failed to fetch graph data:', error);
        showStatus(errorText);
        return;
    }

    // APIが近傍だけを返すので、ここではコピーだけする
    const { nodes, links } = copyGraphData(data);
    if (nodes.length <= 1) {
        showStatus(emptyText);
        return;
    }
    status.hidden = true;

    appendNodeLinkList(
        container,
        'minigraph-links',
        nodes.filter((node) => node.id !== slug),
        container.dataset.linksLabel ?? ''
    );

    let width = 0;
    let height = 0;
    let transform = d3.zoomIdentity;
    let hovered: Node | undefined;
    let userMoved = false;

    function draw() {
        const color = getGraphColor(isDarkTheme());
        beginDraw(ctx!, width, height, transform);
        drawLinks(ctx!, links, { color: color.link });

        ctx!.font = LABEL_FONT;
        ctx!.textAlign = 'center';
        ctx!.textBaseline = 'top';
        // ホバー中のノードは最後に描いて手前に出す
        const ordered = orderedNodes(nodes, hovered);
        for (const node of ordered) {
            const isCurrent = node.id === slug;
            const r = radius(isCurrent);
            ctx!.beginPath();
            ctx!.arc(node.x!, node.y!, r + (node === hovered ? 2 : 0), 0, 2 * Math.PI);
            ctx!.fillStyle = isCurrent ? color.nodeCurrent : color.node;
            ctx!.fill();
            if (nodes.length > LABEL_LIMIT && !isCurrent && node !== hovered) continue;
            ctx!.fillStyle = color.text;
            ctx!.fillText(shortLabel(node.label, 16), node.x!, node.y! + r + 4);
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
        const half = (n: Node) => Math.max(ctx!.measureText(shortLabel(n.label, 16)).width / 2, radius(n.id === slug));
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
        ({ width, height } = resizeCanvas(canvas, container));
        fitView();
    }).observe(container);

    observeTheme(draw);

    const hit = (e: MouseEvent) => {
        const [x, y] = d3.pointer(e, canvas);
        return hitNode(nodes, transform, x, y, (n) =>
            Math.max(radius(n.id === slug), MIN_HIT / transform.k)
        );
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
        if (node) navigateToNode(node, e);
    });
}

renderMinigraph().catch(console.error);
