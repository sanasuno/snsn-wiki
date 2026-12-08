/**
 * ./src/pages/[locale]/og/[...slug].png.ts
 * OGP 画像配信エンドポイント
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { resolveWikiPages, getPublishedWikiPages, getCategoryId } from '@lib/pages';
import { getTranslatedCategory } from '@lib/category';
import { prefixedRouteSlug } from '@lib/slug-core';
import { renderOgImage } from '@lib/og-image';
import { t, locales } from '@lib/i18n';

export const getStaticPaths = (async () => {
    const resolvedPages = await resolveWikiPages();
    const pages = await getPublishedWikiPages();
    const wikiPaths = resolvedPages.map(({ locale, slug, page }) => {
        const category = getTranslatedCategory(getCategoryId(page, pages), locale);
        return {
            params: {
                locale,
                slug: prefixedRouteSlug('wiki', slug),
            },
            props: {
                title: page.data.title,
                description: page.data.description,
                category,
                siteName: t('site.title', locale),
            },
        };
    });

    const indexPaths = locales.map((locale) => ({
        params: {
            locale,
            slug: 'index',
        },
        props: {
            title: t('site.title', locale),
            description: t('site.description', locale),
            category: undefined,
            siteName: t('site.title', locale),
        },
    }));
    return [...wikiPaths, ...indexPaths];
}) satisfies GetStaticPaths;

/**
 * OGP 画像をレンダリングして返す API ルート
 * @param param0 Astro のコンテキスト
 * @returns OGP 画像のレスポンス
 */
export const GET: APIRoute = async ({ props }) => {
    const { title, description, category, siteName } = props as { title: string; description?: string; category?: string; siteName: string; };
    const png = await renderOgImage({ title, description, category, siteName });
    return new Response(new Uint8Array(png), {
        headers: { 'Content-Type': 'image/png' },
    });
};