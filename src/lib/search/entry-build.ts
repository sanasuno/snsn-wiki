/**
 * @lib/search/entry-build
 * 記事1件を検索エントリ（DTO）に変換する純関数（テスト可能にするため
 * Astro コレクションに依存する build.ts から分離）
 */
import { getCategory } from '@lib/category';
import { getLocale } from '@lib/path';
import { extractCodeText, mdToText } from '@lib/search/text';
import type { SearchEntry } from '@lib/search/entry';

/** body に含める本文プレーンテキストの最大文字数（全文検索。極端に長い記事への歯止め） */
export const BODY_LENGTH = 20000;

/**
 * code に含めるコードブロック中身の最大文字数（1記事あたり）。
 * コード内の文字を取り除かないための上限で、現状の全記事はこの範囲に収まる。
 * インデックスサイズとのトレードオフで決めた値。
 */
export const CODE_LENGTH = 8000;

/** 検索エントリ化に必要な記事の最小形 */
export interface SearchEntrySource {
    id: string;
    body?: string;
    data: {
        title: string;
        aliases: string[];
        tags: string[];
        isSubpage: boolean;
        date?: Date;
        updated?: Date;
    };
}

/**
 * 記事1件を検索エントリ（DTO）に変換する純関数
 * 本文は記法の構造部分を除いたプレーンテキスト、コードブロックの中身は
 * code として分けて保持する（文字を取り除かない）。
 * @param page 記事
 * @param categoryPageId カテゴリ導出元のページID（サブページ解決済み）
 * @returns 検索エントリ
 */
export function toSearchEntry(page: SearchEntrySource, categoryPageId: string): SearchEntry {
    const code = extractCodeText(page.body).substring(0, CODE_LENGTH);
    return {
        id: page.id,
        locale: getLocale(page.id),
        isSubpage: page.data.isSubpage,
        title: page.data.title,
        category: getCategory(categoryPageId),
        ...(page.data.aliases.length ? { aliases: page.data.aliases } : {}),
        body: mdToText(page.body).substring(0, BODY_LENGTH),
        ...(code ? { code } : {}),
        tags: page.data.tags,
        date: page.data.date ? page.data.date.toISOString().slice(0, 10) : undefined,
        updated: page.data.updated ? page.data.updated.toISOString().slice(0, 10) : undefined,
    };
}
