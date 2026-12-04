/**
 * @pages/[locale]/api/graph.json.ts
 * グラフデータを返すAPI
 */
import type { APIRoute } from 'astro';
import { locales, isLocale, type Locale } from '@lib/i18n';
import { getPublishedWikiPages, getUniquePagesByLocale } from '@lib/pages';
import { buildCache } from '@lib/slug';
import { getCategory } from '@lib/category';
import { getNormalizedSlug } from '@lib/path';
import { extractWikiLinks } from '@lib/wikilink';

export async function getStaticPaths() {
    return locales.map((locale) => ({
        params: { locale },
    }));
}

interface GraphNode {
    id: string;
    label: string;
    tags: string[];
    category: string;
    linkCount: number;
    exists: boolean;
    x?: number;
    y?: number;
    vx?: number;
    vy?: number;
    fx?: number;
    fy?: number;
    index?: number;
}

interface GraphLink {
    source: string;
    target: string;
}

export interface GraphData {
    nodes: GraphNode[];
    links: GraphLink[];
}

async function buildGraphData(locale: Locale) {
    const pages = await getPublishedWikiPages();
    const uniquePages = getUniquePagesByLocale(pages, locale);
    const slugs = buildCache().slugs;
    const slugMap = buildCache().map;
    const nodeMap = new Map<string, GraphNode>();

    for (const page of uniquePages) {
        if (!nodeMap.has(page.id)) {
            nodeMap.set(page.id, {
                id: page.id,
                label: page.data.title,
                tags: page.data.tags || [],
                category: getCategory(page.id, page.data.isSubpage),
                linkCount: 0,
                exists: true,
            });
        }
    }

    const links: GraphLink[] = [];
    const linkSet = new Set<string>();
    for (const page of uniquePages) {
        const currentSlug = getNormalizedSlug(page.id);
        const wikiLinks = extractWikiLinks(page.body || '', slugs, slugMap);
        for (const targetSlug of wikiLinks) {
            if (targetSlug === currentSlug) continue;
            
            const key = `${currentSlug}-${targetSlug}`;
            if (!linkSet.has(key)) {
                linkSet.add(key);
                links.push({
                    source: currentSlug,
                    target: targetSlug,
                });
            }

            if (!nodeMap.has(targetSlug)) {
                nodeMap.set(targetSlug, {
                    id: targetSlug,
                    label: targetSlug,
                    tags: [],
                    category: '',
                    linkCount: 0,
                    exists: false,
                });
            }
            const targetNode = nodeMap.get(targetSlug);
            if (targetNode) {
                targetNode.linkCount++;
            }
        }
    }
    
    return {
        nodes: Array.from(nodeMap.values()),
        links,
    };
}

export const GET: APIRoute = async ({ params }) => {
    const { locale } = params;
    if (!locale || !isLocale(locale)) {
        return new Response('Invalid locale', { status: 400 });
    }
    
    const graphData = await buildGraphData(locale);
    return new Response(JSON.stringify(graphData), { headers: { 'Content-Type': 'application/json' }, status: 200 });
}