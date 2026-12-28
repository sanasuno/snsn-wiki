/**
 * @lib/search/query.ts
 * 検索クエリの実行と採点（純関数のみ。クライアント共通）
 */
import type { Locale } from '@lib/i18n';
import { normalizeForSearch, tokenizeQuery, type SearchEntry } from './entry';

interface NormalizedEntry {
    title: string;
    aliases: string[];
    tags: string[];
    body: string;
    code: string;
}

const normalizedCache = new WeakMap<SearchEntry, NormalizedEntry>();

export function getNormalizedEntry(entry: SearchEntry): NormalizedEntry {
    let n = normalizedCache.get(entry);
    if (!n) {
        n = {
            title: normalizeForSearch(entry.title),
            aliases: (entry.aliases ?? []).map(normalizeForSearch),
            tags: (entry.tags ?? []).map(normalizeForSearch),
            body: normalizeForSearch(entry.body),
            code: entry.code ? normalizeForSearch(entry.code) : ''
        };
        normalizedCache.set(entry, n);
    }
    return n;
}

/**
 * 検索インデックスからクエリにマッチするエントリを検索する関数
 * 複数語は AND 条件。タイトル一致を最優先し、次にタグ、本文・コードの順で重み付けする。
 * @param index 検索インデックス
 * @param query 検索クエリ
 * @param maxResults 最大件数
 * @param locale 同点時のタイトル比較に使う表示ロケール
 * @returns 検索結果の配列（スコア順、同点はタイトル順）
 */
export function searchEntries(index: SearchEntry[], query: string, maxResults: number = Infinity, locale?: Locale): SearchEntry[] {
    const terms = tokenizeQuery(query);
    if (!index || index.length === 0 || terms.length === 0) return [];
    const scored: { entry: SearchEntry; score: number }[] = [];
    for (const entry of index) {
        const { title, aliases, tags, body, code } = getNormalizedEntry(entry);
        let score = 0;
        let matched = true;
        for (const term of terms) {
            if (title.includes(term) || aliases.some((alias) => alias.includes(term))) score += 3;
            else if (tags.some((tag) => tag.includes(term))) score += 2;
            else if (body.includes(term) || code.includes(term)) score += 1;
            else {
                matched = false;
                break;
            }
        }
        if (matched) scored.push({ entry, score });
    }
    return scored
        .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title, locale))
        .slice(0, maxResults)
        .map(({ entry }) => entry);
}
