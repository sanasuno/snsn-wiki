/**
 * @lib/search
 * 検索関連のユーティリティ関数
 */
import { getPublishedWikiPages, getUniquePagesByLocale } from '@lib/pages';
import { getWikiUrl } from '@lib/path';
import { type Locale } from '@lib/i18n';

export interface SearchEntry {
    url: string;
    title: string;
    body: string;
    excerpt: string;
}

/**
 * マークダウンテキストをテキストに変換する関数
 * @param md マークダウンテキスト
 * @returns テキスト
 */
function mdToText(md: string | undefined): string {
    if (!md) {
        return '';
    }
    return md
        .replace(/```[\s\S]*?```/g, '') // コードブロックを除去
        .replace(/`[^`]+`/g, '') // インラインコードを除去
        .replace(/\[\[([^\]|#]+)#[^\]|]*\|([^\]]+)\]\]/g, '$2') // アンカー付き表示ラベルを残す
        .replace(/\[\[([^\]|#]+)#[^\]|]*\]\]/g, '$1') // アンカー付きページ名を残す
        .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2') // 表示ラベルを残す
        .replace(/\[\[([^\]]+)\]\]/g, '$1') // ページ名を残す
        .replace(/!\[.*?\]\(.*?\)/g, '') // マークダウンの画像埋め込み (![alt](url)) を除去
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') // マークダウンの通常のハイパーリンク ([label](url)) を label ($1) に変換してURLテキストを除去
        .replace(/<[^>]+>/g, '') // HTMLタグ (<script>や<div>など) を丸ごと除去
        .replace(/^#{1,6}\s+/gm, '') // 行頭の見出し記号 (#) とそれに続く空白を除去
        .replace(/[*_]{1,2}([^*_]+)[*_]{1,2}/g, '$1') // 太字・斜体などの強調記号 (* や _) を除去して中身のテキスト ($1) を残す
        .replace(/^[-*_]{3,}\s*$/gm, '') // 3つ以上のハイフン・アスタリスクによる水平線を除去
        .replace(/^[\s]*[-*+]\s+/gm, '') // リスト（箇条書き）の行頭記号 (- または * または +) を除去
        .replace(/^[\s]*\d+\.\s+/gm, '') // 連番リストの行頭番号 (1. など) を除去
        .replace(/\n{3,}/g, '\n\n') // 3つ以上の連続する改行を2つの改行に圧縮して余分な空白行を削除
        .trim();
}

/**
 * 指定されたロケールの検索インデックスを構築する関数
 * @param locale ロケール
 * @returns 検索エントリの配列
 */
export async function buildIndex(locale: Locale): Promise<SearchEntry[]> {
    const entries: SearchEntry[] = [];

    const wikiPages = await getPublishedWikiPages();
    const uniquePages = getUniquePagesByLocale(wikiPages, locale);
    for (const page of uniquePages) {
        const url = getWikiUrl(page.id);
        // TODO: frontmatterとbodyをパースしてインデックスを構築
        const text = mdToText(page.body);
        const excerpt = text.substring(0, 300);
        entries.push({
            url: url,
            title: page.data.title,
            body: text,
            excerpt: excerpt
        });
    }
    return entries;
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
        const titleScore = entry.title.toLowerCase().includes(processedQuery) ? 2 : 0;
        const bodyScore = entry.body.toLowerCase().includes(processedQuery) ? 1 : 0;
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
 * @param html HTML文字列
 * @param query 検索クエリ
 * @returns ハイライトされたHTML文字列
 */
export function highlightMatches(html: string, query: string): string {
    const escapedHtml = escapeHtml(html);
    if (!query) return escapedHtml;
    const escapedQuery = escapeRegex(query);
    const regex = new RegExp(`(${escapedQuery})`, 'gi');
    return escapedHtml.replace(regex, '<mark>$1</mark>');
}

/**
 * 検索結果のスニペットを抽出する関数
 * @param html HTML文字列
 * @param query 検索クエリ
 * @param contextLength コンテキストの長さ
 * @returns スニペット
 */
export function extractSnippet(html: string, query: string, contextLength: number = 100): string {
    const escapedHtml = escapeHtml(html);
    if (!query) return escapedHtml;
    const escapedQuery = escapeRegex(query);
    const regex = new RegExp(`(${escapedQuery})`, 'gi');
    const match = escapedHtml.match(regex);
    if (!match) return escapedHtml;
    const index = escapedHtml.indexOf(match[0]);
    const start = Math.max(0, index - contextLength);
    const end = Math.min(escapedHtml.length, index + match[0].length + contextLength);
    return escapedHtml.substring(start, end);
}