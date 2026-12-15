/**
 * @pages/[locale]/api/search/search.json.ts
 * 検索インデックス生成エンドポイント
 */
import { locales, type Locale } from '@lib/i18n';
import type { APIRoute } from 'astro';
import { buildIndex } from '@lib/search';

export const getStaticPaths = () => {
    return locales.map((locale) => ({
        params: { locale },
    }));
};


export const GET: APIRoute = ({ params }) => {
    const { locale } = params as { locale: Locale };
    const index = buildIndex(locale);
    return new Response(JSON.stringify(index, null, 0), { headers: { 'Content-Type': 'application/json' } });
}