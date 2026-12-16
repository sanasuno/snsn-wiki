/**
 * @pages/[locale]/api/search.json.ts
 * 検索インデックス生成エンドポイント
 */
import { locales, type Locale } from '@lib/i18n';
import type { APIRoute } from 'astro';
import { buildIndex } from '@lib/search-index';

export const getStaticPaths = () => {
    return locales.map((locale) => ({
        params: { locale },
    }));
};


export const GET: APIRoute = async ({ params }) => {
    const { locale } = params as { locale: Locale };
    const index = await buildIndex(locale);
    return new Response(JSON.stringify(index, null, 0), { headers: { 'Content-Type': 'application/json' } });
}