/**
 * @lib/search
 * 検索関連のユーティリティ関数
 */
import type { CollectionEntry } from 'astro:content';

export interface SearchEntry {
    page: CollectionEntry<'wiki'>;
    excerpt: string;
}

/**
 * 検索インデックスからクエリにマッチするエントリを検索する関数
 * @param index 検索インデックス
 * @param query 検索クエリ
 * @param maxResults 最大結果数
 * @returns 検索結果の配列
 */
export function searchIndex(index: SearchEntry[], query: string, maxResults: number = 20): SearchEntry[] {
    if (!index || index.length === 0) return [];
    const processedQuery = query.trim().toLowerCase();
    if (!processedQuery) return [];
    const scoredEntries = index.map((entry) => {
        const titleScore = entry.page.data.title.toLowerCase().includes(processedQuery) ? 2 : 0;
        const bodyScore = entry.page.body?.toLowerCase().includes(processedQuery) ? 1 : 0;
        return {
            ...entry,
            score: titleScore + bodyScore
        };
    });
    return scoredEntries
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, maxResults);
}

/**
 * HTMLエスケープを行う関数
 * @param html HTML文字列
 * @returns エスケープされたHTML文字列
 */
export function escapeHtml(html: string): string {
    return html
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/**
 * 正規表現のメタ文字をエスケープする関数
 * @param string エスケープする文字列
 * @returns エスケープされた文字列
 */
export function escapeRegex(string: string): string {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * 検索結果をハイライトする関数
 * @param text テキスト
 * @param query 検索クエリ
 * @returns ハイライトされたテキスト
 */
export function highlightMatches(text: string, query: string): string {
    const q = query.trim();
    if (!q) return escapeHtml(text);
    const escapedQuery = escapeRegex(q);
    return text
        .split(new RegExp(`(${escapedQuery})`, 'gi'))
        .map((part, i) => (i % 2 ? `<mark>${escapeHtml(part)}</mark>` : escapeHtml(part)))
        .join('');
}

/**
 * 検索結果のスニペットを抽出する関数
 * @param text テキスト
 * @param query 検索クエリ
 * @param contextLength コンテキストの長さ
 * @returns スニペット
 */
export function extractSnippet(text: string, query: string, contextLength: number = 100): string {
    const q = query.trim();
    const match = q ? new RegExp(escapeRegex(q), 'i').exec(text) : null;
    if (!match) return text.slice(0, contextLength * 2);
    const start = Math.max(0, match.index - contextLength);
    const end = Math.min(text.length, match.index + match[0].length + contextLength);
    return text.slice(start, end);
}