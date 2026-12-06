/**
 * @graph/graph.data.ts
 * グラフデータ設定
 */
import type { APIRoute } from 'astro';
import { locales, isLocale, type Locale } from '@lib/i18n';
import { getPublishedWikiPages, getUniquePagesByLocale } from '@lib/pages';
import { buildCache } from '@lib/slug';
import { getCategory } from '@lib/category';
import { getNormalizedSlug, getWikiUrl } from '@lib/path';
import { extractWikiLinks } from '@lib/wikilink';
import type { GraphData, GraphNode, GraphLink } from '@graph/graph.types';

export async function getStaticPaths() {
    return locales.map((locale) => ({
        params: { locale },
    }));
}

const cache = new Map<Locale, Promise<GraphData>>();
export const getGraphData = (locale: Locale) =>
    import.meta.env.PROD
        ? cache.get(locale) ?? (cache.set(locale, buildGraphData(locale)), cache.get(locale)!)
        : buildGraphData(locale);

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
            category: getCategory(page.id, page.data.isSubpage),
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