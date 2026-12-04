/**
 * @scripts/minigraph.ts
 * ミニグラフ表示スクリプト
 */
import * as d3 from 'd3';
import { t, type Locale } from '@lib/i18n';
import { getLocaleBaseUrl, getNormalizedSlug } from '@lib/path';
import { getGraphColor } from '@graph/graph.color';

interface Node {
    id: string;
    x?: number;
    y?: number;
    label: string;
    exists?: boolean;
}

const container = document.getElementById('minigraph-container');
const locale = container?.dataset.locale as Locale;
const currentPath = container?.dataset.currentPath;
const isDark = container?.dataset.isDark === 'true';

const canvas = document.getElementById('minigraph-canvas') as HTMLCanvasElement;
const loading = document.getElementById('minigraph-loading');

const localeBaseUrl = getLocaleBaseUrl(locale);
const graphApiUrl = `${localeBaseUrl}api/graph`;

// グラフデータのキャッシュ
const graphDataCache = new Map<string, any>();

/**
 * グラフデータを取得する関数
 * @param path グラフデータのパス
 * @returns グラフデータ
 */
function fetchGraphData(path: string): any {
    if (graphDataCache.has(path)) {
        return graphDataCache.get(path);
    }
    const promise = fetch(path).then(response => {
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        return response.json();
    }).catch(error => {
        graphDataCache.delete(path);
        console.error('Failed to fetch graph data:', error);
        return null;
    });
    graphDataCache.set(path, promise);
    return promise;
}

async function renderMinigraph() {
    if (!container || !canvas || !loading) return;
    if (!(canvas instanceof HTMLCanvasElement)) return;
    const ctx = canvas.getContext('2d')!;
    if (!ctx) return;

    let graphData;
    try {
        graphData = await fetchGraphData(graphApiUrl);
    } catch (error) {
        console.error('Failed to fetch graph data:', error);
        return;
    }

    const { nodes, links } = graphData;
    const currentSlug = getNormalizedSlug(currentPath || '');

    const neighborSlugs = new Set([currentSlug]);
    for (const link of links) {
        if (link.source === currentSlug) {
            neighborSlugs.add(link.target);
        }
        if (link.target === currentSlug) {
            neighborSlugs.add(link.source);
        }
    }

    const neighborNodes = nodes
        .filter((node: Node) => neighborSlugs.has(node.id))
        .map((node: Node) => ({
            ...node,
            exists: neighborSlugs.has(node.id)
        }));
    const neighborNodeSet = new Set(neighborNodes.map((node: Node) => node.id));
    const neighborLinks = links
        .filter((link: any) => {
            return neighborNodeSet.has(link.source) && neighborNodeSet.has(link.target);
        })
        .map((link: any) => ({
            ...link,
            exists: neighborNodeSet.has(link.source) && neighborNodeSet.has(link.target)
        }));
    if (loading) loading.style.display = 'none';

    if (neighborNodes.length === 0) {
        container.innerHTML = `
            <div class="minigraph-empty">
                <i class="fas fa-link-slash"></i>
                ${t('graph.mini.empty', locale)}
            </div>`;
        return;
    }
    
    const rect = container.getBoundingClientRect();
    const setSize = () => {
        canvas.width = Math.round(rect.width);
        canvas.height = Math.round(rect.height);
    };
    setSize();

    const resizeObserver = new ResizeObserver(() => {
        setSize();
    });
    resizeObserver.observe(container);

    const themeObserver = new MutationObserver(() => {
        drawGraph();
    });
    themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class']
    });

    document.addEventListener('astro:before-swap', () => {
        resizeObserver.disconnect();
        themeObserver.disconnect();
    }, { once: true });

    const R = (n: any) => n.id === currentSlug ? 10 : 7;

    let sim = d3.forceSimulation<Node>(nodes)
        .force('link', d3.forceLink<Node, d3.SimulationLinkDatum<Node>>(links).id((d: any) => d.id).distance(60).strength(0.6))
        .force('charge', d3.forceManyBody().strength(-120))
        .force('center', d3.forceCenter(canvas.width / 2, canvas.height / 2))
        .force('collision', d3.forceCollide(d => R(d) + 6))
        .on('tick', drawGraph);

    let tf = d3.zoomIdentity;
    const zoom = d3.zoom<HTMLCanvasElement, unknown>()
        .scaleExtent([0.1, 4])
        .on('zoom', (e) => {
            tf = e.transform;
            drawGraph();
        });
    d3.select(canvas).call(zoom);

    const fitView = () => {
        const xs = neighborNodes.map((n: any) => n.x).filter((x: any) => !isNaN(x));
        const ys = neighborNodes.map((n: any) => n.y).filter((y: any) => !isNaN(y));
        if (xs.length === 0 || ys.length === 0) return;
        
        const xMin = Math.min(...xs), xMax = Math.max(...xs);
        const yMin = Math.min(...ys), yMax = Math.max(...ys);
        const cx = (xMin + xMax) / 2, cy = (yMin + yMax) / 2;
        const w = xMax - xMin, h = yMax - yMin;
        const padding = 32;
        const scale = Math.min(canvas.width / (w + padding), canvas.height / (h + padding), 2);
        d3.select(canvas).call(
            zoom.transform,
            d3.zoomIdentity
                .translate(canvas.width / 2, canvas.height / 2)
                .scale(scale)
                .translate(-cx, -cy)
        );
    };
    sim.on('end', fitView);
    
    let hoveredNode: Node | null = null;


    function drawGraph() {
        const color = getGraphColor(isDark);
        const width = canvas.width;
        const height = canvas.height;
        ctx?.clearRect(0, 0, width, height);
        ctx?.save();
        ctx?.translate(tf.x, tf.y);
        ctx?.scale(tf.k, tf.k);
        
        links.forEach((link: any) => {
            const source = link.source;
            const target = link.target;
            ctx.beginPath();
            ctx.moveTo(source.x, source.y);
            ctx.lineTo(target.x, target.y);
            ctx.strokeStyle = color.link;
            ctx.stroke();
        });
        ctx.globalAlpha = 1;

        nodes.forEach((node: any) => {
            if (!node || !node.x || !node.y) return;
            const r = R(node);
            const hi = hoveredNode?.id === node.id;
            const cur = node.id === currentSlug;
            const missing = node.exists === false;
            const col = cur
                ? color.nodeCurrent
                : (missing ? color.nodeMissing : color.node);
            
            ctx.beginPath();
            ctx.arc(node.x, node.y, r + (hi ? 2 : 0), 0, 2 * Math.PI);
            ctx.fillStyle = col;
            ctx.fill();
            ctx.strokeStyle = cur ? color.nodeCurrent : missing ? color.nodeMissing : color.node;
            ctx.lineWidth = cur ? 2 : 1.5;
            if (missing) ctx.setLineDash([5, 5]);
            ctx.stroke();
            ctx.setLineDash([]);

            const fs = Math.max(10, Math.min(16, r * 1.8));
            ctx.font = `${fs}px sans-serif`;
            ctx.fillStyle = color.text;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(node.label, node.x, node.y + r + 6);
        });

        ctx.restore();
    }

    const hit = ((px: number, py: number) => {
        const [wx, wy] = tf.invert([px, py]);
        return nodes.find((n: any) => {
            if (!n || !n.x || !n.y) return false;
            const r = R(n);
            const dx = wx - n.x;
            const dy = wy - n.y;
            return dx * dx + dy * dy <= r * r;
        });
    });

    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        const node = hit(px, py);
        if (node) {
            canvas.style.cursor = 'pointer';
        } else {
            canvas.style.cursor = 'default';
        }
    });
    canvas.addEventListener('mouseleave', () => {
        hoveredNode = null;
        canvas.style.cursor = 'default';
    });
    canvas.addEventListener('click', (e) => {
        const rect = canvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        const node = hit(px, py);
        if (node && node.exists !== false) {
            window.location.href = node.url;
        }
    });

}

renderMinigraph().catch(console.error);
