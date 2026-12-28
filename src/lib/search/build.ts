/**
 * @lib/search/build
 * ビルド時の検索インデックス構築（サーバー専用）
 */
import { getPublishedWikiPages, getUniquePagesByLocale, getCategoryId } from '@lib/pages';
import { getCategory } from '@lib/category';
import type { Locale } from '@lib/i18n';
import { getLocale } from '@lib/path';
import { extractCodeText, mdToText } from '@lib/search/text';
import type { SearchEntry } from '@lib/search/entry';

/** body に含める本文プレーンテキストの最大文字数（全文検索。極端に長い記事への歯止め） */
const BODY_LENGTH = 20000;

/**
 * code に含めるコードブロック中身の最大文字数（1記事あたり）。
 * コード内の文字を取り除かないための上限で、現状の全記事はこの範囲に収まる。
 * インデックスサイズとのトレードオフで決めた値。
 */
const CODE_LENGTH = 8000;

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
    return uniquePages.map((page) => {
        const code = extractCodeText(page.body).substring(0, CODE_LENGTH);
        return {
            id: page.id,
            locale: getLocale(page.id),
            isSubpage: page.data.isSubpage,
            title: page.data.title,
            category: getCategory(getCategoryId(page, wikiPages)),
            ...(page.data.aliases.length ? { aliases: page.data.aliases } : {}),
            body: mdToText(page.body).substring(0, BODY_LENGTH),
            ...(code ? { code } : {}),
            tags: page.data.tags,
            date: page.data.date ? page.data.date.toISOString().slice(0, 10) : undefined,
            updated: page.data.updated ? page.data.updated.toISOString().slice(0, 10) : undefined,
        };
    });
}
