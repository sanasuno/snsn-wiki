/**
 * @lib/search-index
 * ビルド時の検索インデックス構築（サーバー専用）
 */
import { getPublishedWikiPages, getUniquePagesByLocale } from '@lib/pages';
import type { Locale } from '@lib/i18n';
import { getLocale, getNormalizedSlug } from '@lib/path';
import { mdToText, type SearchEntry } from '@lib/search';

/** excerpt に含めるプレーンテキストの最大文字数 */
const EXCERPT_LENGTH = 300;

/**
 * 指定されたロケールの検索インデックスを構築する関数
 * ロケールごとに、そのロケールを優先して一意化した記事の DTO を返す。
 * 翻訳記事が増えればロケールごとに中身が変わる（現状 en/eo は ja への
 * フォールバックが大半のため ja とほぼ同一になるが、URL 体系は維持する）。
 * @param locale ロケール
 * @returns 検索エントリ（DTO）の配列
 */
export async function buildIndex(locale: Locale): Promise<SearchEntry[]> {
    const wikiPages = await getPublishedWikiPages();
    const uniquePages = getUniquePagesByLocale(wikiPages, locale);
    return uniquePages.map((page) => {
        const shown = page.data.updated ?? page.data.date;
        return {
            slug: getNormalizedSlug(page.id),
            locale: getLocale(page.id),
            title: page.data.title,
            excerpt: mdToText(page.body).substring(0, EXCERPT_LENGTH),
            tags: page.data.tags,
            ...(shown ? { date: shown.toISOString().slice(0, 10) } : {}),
        };
    });
}
