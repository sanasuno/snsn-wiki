/**
 * @pages/[locale]/api/graph/[...slug].json.ts
 * グラフデータを返すAPI
 */
import type { APIRoute } from 'astro';
import { locales } from '@lib/i18n';
import { routeSlug } from '@lib/slug-core';
import { getGraphData } from '@graph/graph.data';

export async function getStaticPaths() {
    const paths = [];
    for (const locale of locales) {
        const data = await getGraphData(locale);
        for (const n of data.nodes) {
            const ids = new Set([n.id]);
            for (const { source, target } of data.links) {
                if (source === n.id) ids.add(target);
                if (target === n.id) ids.add(source);
            }
            paths.push({
                params: { locale, slug: routeSlug(n.id, 'index') },
                props: {
                    data: {
                        nodes: data.nodes.filter((x) => ids.has(x.id)),
                        links: data.links.filter((l) => ids.has(l.source) && ids.has(l.target)),
                    },
                },
            });
        }
    }
    return paths;
}

export const GET: APIRoute = ({ props }) =>
    new Response(
        JSON.stringify(props.data), 
        { headers: { 'Content-Type': 'application/json' } }
    );