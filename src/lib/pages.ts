/**
 * @lib/pages.ts
 * ページ関連のユーティリティ関数
 */

import { existsSync } from 'node:fs';
import { getCollection, type CollectionEntry } from 'astro:content';
import { defaultLocale } from '@i18n/i18n.config';
import { locales, type Locale } from '@lib/i18n';
import { getLocale, getNormalizedSlug, getParentSlug, normalizeSlugLike } from '@lib/path';

/**
 * ウィキページの情報
 * @param locale ページのロケール
 * @param slug ページのスラッグ
 * @param page ページデータ
 * @param isFallback フォールバックページかどうか
 * @param fallbackLocale フォールバックページのロケール
 */
export interface ResolvedWikiPage {
    locale: Locale;
    slug: string;
    page: CollectionEntry<'wiki'>;
    isFallback: boolean;
    fallbackLocale: Locale;
    availableLocales: Locale[];
}

// wikiコレクションから公開済みのページを取得する
let published: Promise<CollectionEntry<'wiki'>[]> | undefined;
const load = () => getCollection('wiki', ({ data }) => !data.draft);
export const getPublishedWikiPages = () => 
    import.meta.env.PROD ? (published ??= load()) : load();

/**
 * ウィキページを解決する関数
 * wikiコレクションからページを収集し、ロケールとベーススラッグごとにグループ化する
 * URL衝突を検証し、各ページのパスを生成する
 * @returns 解決されたウィキページ情報の配列
 */
export async function resolveWikiPages(): Promise<ResolvedWikiPage[]> {
    const wikiPages = await getPublishedWikiPages();

    const pagesBySlugLocale = new Map<string, Partial<Record<Locale, CollectionEntry<'wiki'>>>>();
    const normalizedIdOwners = new Map<string, Set<string>>();

    for (const { filePath } of wikiPages) {
        if (!filePath) continue;
        const sibling = filePath.endsWith('.mdx') ? filePath.slice(0, -1) : `${filePath}x`;
        if (existsSync(sibling)) {
            throw new Error(`[wiki routing] Both .md and .mdx exist: ${filePath}, ${sibling}`);
        }
    }

    for (const page of wikiPages) {
        const locale = getLocale(page.id);
        const normalizedSlug = getNormalizedSlug(page.id);
        if (/[?#%\\]/.test(normalizedSlug)) {
            throw new Error(`[wiki routing] Unsafe characters in slug: ${page.id}`);
        }
        if (!pagesBySlugLocale.has(normalizedSlug)) {
            pagesBySlugLocale.set(normalizedSlug, {});
        }
        pagesBySlugLocale.get(normalizedSlug)![locale] = page;

        const normalizedId = normalizeSlugLike(page.id);
        if (!normalizedIdOwners.has(normalizedId)) {
            normalizedIdOwners.set(normalizedId, new Set());
        }
        normalizedIdOwners.get(normalizedId)!.add(page.id);
    }

    for (const page of wikiPages) {
        if (!page.data.isSubpage) continue;
        // 親はどれかのロケールにあればよい（他ロケールは fallback ページになる）
        if (!pagesBySlugLocale.has(getParentSlug(page.id))) {
            throw new Error(`[wiki routing] Parent page not found for subpage: ${page.id}`);
        }
    }

    for (const [normalizedId, owners] of normalizedIdOwners) {
        if (owners.size > 1) {
            throw new Error(`[wiki routing] Multiple owners for normalized ID "${normalizedId}": ${Array.from(owners).join(', ')}`);
        }
    }

    const resolved: ResolvedWikiPage[] = [];
    for (const [slug, availablePages] of pagesBySlugLocale) {
        for (const locale of locales) {
            const isFallback = !availablePages[locale];
            let page: CollectionEntry<'wiki'>;
            let fallbackLocale: Locale;
            const ownPage = availablePages[locale];
            const defaultPage = availablePages[defaultLocale];
            if (ownPage) {
                // ページが存在する場合、そのロケールをフォールバックロケールとする
                page = ownPage;
                fallbackLocale = locale;
            } else if (defaultPage) {
                // デフォルトロケールのページがある場合、それを使用
                page = defaultPage;
                fallbackLocale = defaultLocale;
            } else {
                // それ以外は最初に見つかったページを使用
                const firstPage = locales.map((loc) => availablePages[loc]).find(
                    (p): p is CollectionEntry<'wiki'> => p !== undefined
                );
                if (!firstPage) {
                    throw new Error(`[wiki routing] No page found for slug "${slug}"`);
                }
                page = firstPage;
                fallbackLocale = getLocale(page.id);
            }
            resolved.push({
                locale,
                slug,
                page,
                isFallback,
                fallbackLocale,
                availableLocales: locales.filter((l) => availablePages[l])
            });
        }
    }
    return resolved;
}

/**
 * 指定した言語を優先して、同じスラッグの記事を1つにまとめる関数
 * @param pages ページ配列
 * @param locale ロケール
 * @returns ページリスト
 */
export function getUniquePagesByLocale( pages: CollectionEntry<'wiki'>[], locale: Locale ): CollectionEntry<'wiki'>[] {
    const priority = (l: Locale) =>
        l === locale
            ? 0
            : l === defaultLocale
                ? 1
                : 2 + locales.indexOf(l);
    const best = new Map<string, CollectionEntry<'wiki'>>();
    for (const page of pages) {
        const key = getNormalizedSlug(page.id);
        const current = best.get(key);
        if (!current || priority(getLocale(page.id)) < priority(getLocale(current.id))) {
            best.set(key, page);
        }
    }
    return [...best.values()];
}

/**
 * カテゴリ導出に使うページIDを返す関数。サブページは親ページのIDを使う
 * @param page ページ
 * @param pages 公開ページ全体
 * @returns ページID
 */
export function getCategoryId(page: CollectionEntry<'wiki'>, pages: CollectionEntry<'wiki'>[]): string {
    if (!page.data.isSubpage) return page.id;
    const slug = getParentSlug(page.id);
    const parent = getUniquePagesByLocale(pages, getLocale(page.id)).find((p) => getNormalizedSlug(p.id) === slug);
    return parent && parent.id !== page.id ? getCategoryId(parent, pages) : page.id;
}

/**
 * 直下のサブページを返す関数
 * @param parentId 親ページのID
 * @param pages 公開ページ全体
 * @param locale 表示ロケール
 * @returns order → タイトル順のサブページ配列
 */
export function getSubpages(parentId: string, pages: CollectionEntry<'wiki'>[], locale: Locale): CollectionEntry<'wiki'>[] {
    const parentSlug = getNormalizedSlug(parentId);
    return getUniquePagesByLocale(pages, locale)
        .filter((p) => p.data.isSubpage
            && getNormalizedSlug(p.id) !== parentSlug
            && getParentSlug(p.id) === parentSlug)
        .sort((a, b) => (a.data.order - b.data.order) || a.data.title.localeCompare(b.data.title, locale));
}

/**
 * 指定されたスラッグとロケールに対応するページを検索する関数
 * @param slug スラッグ
 * @param locale ロケール
 * @returns ページまたはundefined
 */
export async function findPageBySlug(slug: string, locale: Locale) {
    const pages = await getPublishedWikiPages();
    return getUniquePagesByLocale(pages, locale).find((p) => getNormalizedSlug(p.id) === slug);
}