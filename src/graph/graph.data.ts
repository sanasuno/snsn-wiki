/**
 * @graph/graph.data.ts
 * グラフデータ設定
 */
import type { Locale } from '@lib/i18n';
import { getPublishedWikiPages, getUniquePagesByLocale, getCategoryId } from '@lib/pages';
import { buildCache } from '@lib/slug';
import { getCategory } from '@lib/category';
import { getNormalizedSlug, getWikiUrl } from '@lib/path';
import { extractWikiLinks } from '@lib/wikilink';
import type { GraphData, GraphNode, GraphLink } from '@graph/graph.types';

const cache = new Map<Locale, { key: number; data: Promise<GraphData> }>();


async function buildGraphData(locale: Locale): Promise<GraphData> {
    const pages = await getPublishedWikiPages();
    const uniquePages = getUniquePagesByLocale(pages, locale);
    const { slugs, map } = buildCache();

    const nodeMap = new Map<string, GraphNode>();
    for (const page of uniquePages) {
        const slug = getNormalizedSlug(page.id);
        nodeMap.set(slug, {
            id: slug,
            url: getWikiUrl(page.id, locale),
            label: page.data.title,
            tags: page.data.tags,
            category: getCategory(getCategoryId(page, pages)),
            linkCount: 0,
        });
    }

    const links: GraphLink[] = [];
    for (const page of uniquePages) {
        const source = getNormalizedSlug(page.id);
        // extractWikiLinks は重複なしで返す
        const isMdx = page.filePath?.endsWith('.mdx') ?? false;
        for (const target of extractWikiLinks(page.body ?? '', isMdx, slugs, map)) {
            const targetNode = nodeMap.get(target);
            if (!targetNode || target === source) continue;
            links.push({ source, target });
            targetNode.linkCount++;
        }
    }

    return { nodes: [...nodeMap.values()], links };
}

export function getGraphData(locale: Locale): Promise<GraphData> {
    const { mtime } = buildCache();
    const hit = cache.get(locale);
    if (hit && hit.key === mtime) {
        return hit.data;
    }
    const data = buildGraphData(locale);
    data.catch(() => {
        if (cache.get(locale)?.data === data) {
            cache.delete(locale);
        }
    });
    cache.set(locale, { key: mtime, data });
    return data;
}