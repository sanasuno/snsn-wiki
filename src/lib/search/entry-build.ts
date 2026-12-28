/**
 * @lib/search/entry-build
 * 記事1件を検索エントリ（DTO）に変換する純関数（テスト可能にするため
 * Astro コレクションに依存する build.ts から分離）
 */
import { getCategory } from '@lib/category';
import { getLocale } from '@lib/path';
import { extractCodeText, mdToText } from '@lib/search/text';
import type { SearchEntry } from '@lib/search/entry';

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
    const code = extractCodeText(page.body);
    return {
        id: page.id,
        locale: getLocale(page.id),
        isSubpage: page.data.isSubpage,
        title: page.data.title,
        category: getCategory(categoryPageId),
        ...(page.data.aliases.length ? { aliases: page.data.aliases } : {}),
        body: mdToText(page.body),
        ...(code ? { code } : {}),
        tags: page.data.tags,
        date: page.data.date ? page.data.date.toISOString().slice(0, 10) : undefined,
        updated: page.data.updated ? page.data.updated.toISOString().slice(0, 10) : undefined,
    };
}
