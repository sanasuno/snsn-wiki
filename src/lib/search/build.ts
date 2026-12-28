/**
 * @lib/search/build
 * ビルド時の検索インデックス構築（サーバー専用）
 */
import { getPublishedWikiPages, getUniquePagesByLocale, getCategoryId } from '@lib/pages';
import type { Locale } from '@lib/i18n';
import { toSearchEntry } from '@lib/search/entry-build';
import type { SearchEntry } from '@lib/search/entry';

/**
 * 指定されたロケールの検索インデックスを構築する関数
 * ロケールごとに、そのロケールを優先して一意化した記事の DTO を返す。
 * 翻訳記事が増えればロケールごとに中身が変わる（現状 en/eo は ja への
 * フォールバックが大半のため ja とほぼ同一になるが、URL 体系は維持する）。
 * @param locale ロケール
 * @returns 検索エントリ（DTO）の配列
 */
export async function buildSearchIndex(locale: Locale): Promise<SearchEntry[]> {
    const wikiPages = await getPublishedWikiPages();
    const uniquePages = getUniquePagesByLocale(wikiPages, locale);
    return uniquePages.map((page) => toSearchEntry(page, getCategoryId(page, wikiPages)));
}
