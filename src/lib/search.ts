/**
 * @lib/search
 * 検索関連のユーティリティ関数（純関数のみ。ビルド時・クライアント共通）
 */
<<<<<<< HEAD
import type { Locale } from '@lib/i18n';
=======
import { getPublishedWikiPages, getUniquePagesByLocale } from '@lib/pages';
import { type Locale } from '@lib/i18n';
import type { CollectionEntry } from 'astro:content';
>>>>>>> parent of 4f4d176 (検索)

/**
 * 検索インデックスの1件（DTO）。
 * CollectionEntry をそのまま出さず、検索と結果表示に必要な項目だけを持つ。
 * excerpt は Markdown を除去したプレーンテキスト（先頭300字）で、
 * 検索対象もこのプレーンテキストに限るため、Markdown記号や
 * コードブロック内の文字列ではヒットしない。
 */
export interface SearchEntry {
    /** 正規化済みスラッグ（トップページは ''） */
    slug: string;
    /** 記事本文のロケール（表示ロケールと異なる場合はフォールバック） */
    locale: Locale;
    title: string;
    excerpt: string;
    tags: string[];
    /** 更新日（無ければ作成日）の YYYY-MM-DD。どちらも無ければ省略 */
    date?: string;
}

/**
 * 値が SearchEntry の形をしているか判定する関数
 * @param value 判定する値
 * @returns SearchEntry であれば true
 */
export function isSearchEntry(value: unknown): value is SearchEntry {
    if (typeof value !== 'object' || value === null) return false;
    const e = value as Record<string, unknown>;
    return (
        typeof e.slug === 'string' &&
        typeof e.locale === 'string' &&
        typeof e.title === 'string' &&
        typeof e.excerpt === 'string' &&
        Array.isArray(e.tags) &&
        e.tags.every((tag) => typeof tag === 'string') &&
        (e.date === undefined || typeof e.date === 'string')
    );
}

/**
 * 取得した検索インデックス JSON を検証して SearchEntry 配列にする関数
 * @param value JSON.parse 済みの値
 * @returns 妥当なエントリだけの配列（配列でなければ空配列）
 */
export function parseSearchIndex(value: unknown): SearchEntry[] {
    if (!Array.isArray(value)) return [];
    return value.filter(isSearchEntry);
}

/**
 * 検索用に文字列を正規化する関数（NFKC + 小文字化）
 * @param text 正規化する文字列
 * @returns 正規化された文字列
 */
export function normalizeForSearch(text: string): string {
    return text.normalize('NFKC').toLowerCase();
}

/**
 * クエリを検索語に分割する関数（空白区切り、全角空白も可）
 * @param query 検索クエリ
 * @returns 正規化済みの検索語の配列
 */
export function tokenizeQuery(query: string): string[] {
    return normalizeForSearch(query).split(/\s+/).filter(Boolean);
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
        const text = mdToText(page.body);
        const excerpt = text.substring(0, 300);
        entries.push({
            page: page,
            excerpt: excerpt
        });
    }
    return entries;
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
        const text = mdToText(page.body);
        const excerpt = text.substring(0, 300);
        entries.push({
            page: page,
            excerpt: excerpt
        });
    }
    return entries;
}

/**
 * 検索インデックスからクエリにマッチするエントリを検索する関数
 * 複数語は AND 条件。タイトル一致を最優先し、次にタグ、本文の順で重み付けする。
 * @param index 検索インデックス
 * @param query 検索クエリ
 * @param maxResults 最大結果数
 * @returns 検索結果の配列（スコア順、同点はタイトル順）
 */
export function searchIndex(index: SearchEntry[], query: string, maxResults: number = 20): SearchEntry[] {
    const terms = tokenizeQuery(query);
    if (!index || index.length === 0 || terms.length === 0) return [];
    const scored: { entry: SearchEntry; score: number }[] = [];
    for (const entry of index) {
        const title = normalizeForSearch(entry.title);
        const tags = entry.tags.map(normalizeForSearch);
        const excerpt = normalizeForSearch(entry.excerpt);
        let score = 0;
        let matched = true;
        for (const term of terms) {
            if (title.includes(term)) score += 3;
            else if (tags.some((tag) => tag.includes(term))) score += 2;
            else if (excerpt.includes(term)) score += 1;
            else {
                matched = false;
                break;
            }
        }
        if (matched) scored.push({ entry, score });
    }
    return scored
        .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title))
        .slice(0, maxResults)
        .map(({ entry }) => entry);
}

/**
 * マークダウンテキストをプレーンテキストに変換する関数
 * コードブロック・インラインコード・画像・HTMLタグは除去し、
 * リンクと wikilink は表示ラベルだけを残す。
 * @param md マークダウンテキスト
 * @returns テキスト
 */
export function mdToText(md: string | undefined): string {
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
<<<<<<< HEAD
 * テキストを「一致部分」と「それ以外」に分割する関数
 * DOM 描画側が textContent / <mark> で安全に組み立てるための土台。
 * @param text テキスト
 * @param query 検索クエリ（複数語可）
 * @returns { text, match } の配列
 */
export function splitMatches(text: string, query: string): { text: string; match: boolean }[] {
    const terms = tokenizeQuery(query);
    if (terms.length === 0 || !text) return [{ text, match: false }];
    const pattern = new RegExp(`(${terms.map(escapeRegex).join('|')})`, 'gi');
    return text
        .split(pattern)
        .filter((part) => part !== '')
        .map((part) => ({ text: part, match: terms.includes(normalizeForSearch(part)) }));
}

/**
 * 検索結果をハイライトした HTML 文字列にする関数
 * @param text テキスト
 * @param query 検索クエリ（複数語可）
 * @returns ハイライトされたテキスト
 */
export function highlightMatches(text: string, query: string): string {
    return splitMatches(text, query)
        .map((part) => (part.match ? `<mark>${escapeHtml(part.text)}</mark>` : escapeHtml(part.text)))
        .join('');
=======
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
>>>>>>> parent of 4f4d176 (検索)
}

/**
 * 検索結果のスニペットを抽出する関数
<<<<<<< HEAD
 * @param text テキスト
 * @param query 検索クエリ（複数語可。最初に見つかった語の周辺を取る）
 * @param contextLength コンテキストの長さ
 * @returns スニペット
 */
export function extractSnippet(text: string, query: string, contextLength: number = 100): string {
    const terms = tokenizeQuery(query);
    let best: RegExpExecArray | null = null;
    for (const term of terms) {
        const match = new RegExp(escapeRegex(term), 'i').exec(text);
        if (match && (!best || match.index < best.index)) best = match;
    }
    if (!best) return text.slice(0, contextLength * 2);
    const start = Math.max(0, best.index - contextLength);
    const end = Math.min(text.length, best.index + best[0].length + contextLength);
    return `${start > 0 ? '…' : ''}${text.slice(start, end)}${end < text.length ? '…' : ''}`;
}
=======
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
>>>>>>> parent of 4f4d176 (検索)
