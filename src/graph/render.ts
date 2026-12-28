/**
 * @graph/render.ts
 * グラフ描画の共通部品（グラフページとミニグラフで共有）
 */
import * as d3 from 'd3';
import type { GraphData, GraphNode } from '@graph/types';

export type SimNode = GraphNode & d3.SimulationNodeDatum;
export type SimLink = d3.SimulationLinkDatum<SimNode>;

/** 現在のテーマがダークかどうか */
export function isDarkTheme(): boolean {
    return document.documentElement.dataset.theme === 'dark';
}

/** テーマ変更を監視してコールバックを呼ぶ */
export function observeTheme(callback: () => void): void {
    new MutationObserver(callback).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme'],
    });
}

/** グラフデータをAPIから取得する関数 */
export async function fetchGraphData(apiUrl: string): Promise<GraphData> {
    const response = await fetch(apiUrl);
    if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    return response.json();
}

/** ラベルを最大文字数で切り詰める関数 */
export function shortLabel(label: string, maxLength: number): string {
    return label.length > maxLength ? `${label.slice(0, maxLength - 2)}…` : label;
}

/** ホバー中のノードを最後（手前）に描くための並び順を返す関数 */
export function orderedNodes<T>(nodes: T[], hovered: T | undefined): T[] {
    return hovered ? [...nodes.filter((n) => n !== hovered), hovered] : nodes;
}

/**
 * 描画開始時の座標系セットアップ。
 * DPR補正とズーム変換を適用し、以降はワールド座標で描ける。
 */
export function beginDraw(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    transform: d3.ZoomTransform
): void {
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.translate(transform.x, transform.y);
    ctx.scale(transform.k, transform.k);
}

/** リンク線を描く関数。highlight が真のリンクは強調表示する */
export function drawLinks(
    ctx: CanvasRenderingContext2D,
    links: SimLink[],
    style: {
        color: string;
        highlightColor?: string;
        highlight?: (source: SimNode, target: SimNode) => boolean;
        alpha?: number;
        highlightAlpha?: number;
    }
): void {
    for (const link of links) {
        const source = link.source as SimNode;
        const target = link.target as SimNode;
        if (source.x == null || source.y == null || target.x == null || target.y == null) continue;
        const hi = style.highlight?.(source, target) ?? false;
        ctx.beginPath();
        ctx.moveTo(source.x, source.y);
        ctx.lineTo(target.x, target.y);
        ctx.strokeStyle = hi ? (style.highlightColor ?? style.color) : style.color;
        ctx.lineWidth = hi ? 2 : 1;
        if (style.alpha !== undefined) {
            ctx.globalAlpha = hi ? (style.highlightAlpha ?? style.alpha) : style.alpha;
        }
        ctx.stroke();
    }
    ctx.globalAlpha = 1;
}

/** canvasの実ピクセルサイズをコンテナに合わせ、CSSピクセル寸法を返す関数 */
export function resizeCanvas(
    canvas: HTMLCanvasElement,
    container: HTMLElement
): { width: number; height: number } {
    const width = container.clientWidth;
    const height = container.clientHeight;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    return { width, height };
}

/**
 * 画面座標に最も近いノードを返す関数（limit 内にある場合のみ）。
 * @param limit ノードごとの許容距離（ワールド座標）
 */
export function hitNode(
    nodes: SimNode[],
    transform: d3.ZoomTransform,
    screenX: number,
    screenY: number,
    limit: (node: SimNode) => number
): SimNode | undefined {
    const [x, y] = transform.invert([screenX, screenY]);
    const distance = (n: SimNode) => Math.hypot(x - (n.x ?? Infinity), y - (n.y ?? Infinity));
    const nearest = d3.least(nodes, distance);
    return nearest && distance(nearest) <= limit(nearest) ? nearest : undefined;
}

/** ノードへの遷移（修飾キーで新規タブ） */
export function navigateToNode(node: SimNode, event: MouseEvent): void {
    if (event.ctrlKey || event.metaKey) window.open(node.url, '_blank', 'noopener');
    else window.location.href = node.url;
}

/**
 * canvas内ノードはキーボードや読み上げで辿れないため、
 * 同じリンクをDOMにも置く関数
 */
export function appendNodeLinkList(
    container: HTMLElement,
    className: string,
    nodes: SimNode[],
    ariaLabel?: string
): void {
    const list = document.createElement('ul');
    list.className = className;
    if (ariaLabel !== undefined) list.setAttribute('aria-label', ariaLabel);
    for (const node of nodes) {
        const a = document.createElement('a');
        a.href = node.url;
        a.textContent = node.label;
        list.appendChild(document.createElement('li')).appendChild(a);
    }
    container.after(list);
}

/** d3 が書き換えるため、グラフデータのコピーを作る関数 */
export function copyGraphData(data: GraphData): { nodes: SimNode[]; links: SimLink[] } {
    return {
        nodes: data.nodes.map((n) => ({ ...n })),
        links: data.links.map((l) => ({ ...l })),
    };
}
