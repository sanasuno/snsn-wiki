/**
 * @pages/[locale]/api/graph/[...slug].json.ts
 * グラフデータを返すAPI
 */
import type { APIRoute } from 'astro';
import { locales } from '@lib/i18n';
import { routeSlug } from '@lib/slug-core';
import { getGraphData } from '@graph/data';
import { getNeighborhood } from '@graph/neighborhood';

export async function getStaticPaths() {
    const paths = [];
    for (const locale of locales) {
        const data = await getGraphData(locale);
        for (const n of data.nodes) {
            paths.push({
                params: { locale, slug: routeSlug(n.id, 'index') },
                props: { data: getNeighborhood(data, n.id) },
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