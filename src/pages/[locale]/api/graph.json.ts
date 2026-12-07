/**
 * @pages/[locale]/api/graph.json.ts
 * グラフデータを返すAPI
 */
import type { APIRoute } from 'astro';
import { locales, isLocale } from '@lib/i18n';
import { getGraphData } from '@graph/graph.data';

export const getStaticPaths = () => locales.map((locale) => ({ params: { locale } }));

export const GET: APIRoute = async ({ params }) => {
    const { locale } = params;
    if (!locale || !isLocale(locale)) {
        return new Response('Invalid locale', { status: 400 });
    }
    return new Response(JSON.stringify(await getGraphData(locale)), {
        headers: { 'Content-Type': 'application/json' },
    });
};