/**
 * @lib/search/entry.ts
 * 検索インデックスのDTOと検証・正規化（純関数のみ。ビルド時・クライアント共通）
 */
import { isLocale, type Locale } from '@lib/i18n';


/**
 * 検索インデックスの1件（DTO）。
 * CollectionEntry をそのまま出さず、検索と結果表示に必要な項目だけを持つ。
 * body は Markdown を除去した本文プレーンテキスト全文（上限は search/build.ts の BODY_LENGTH）。
 * コードブロックの中身は取り除かず、code に分けて保持して検索対象にする
 * （フェンスや言語名などの Markdown 記号自体ではヒットしない）。
 */
export interface SearchEntry {
    /** ページID */
    id: string;
    /** 記事本文のロケール（表示ロケールと異なる場合はフォールバック） */
    locale: Locale;
    /** サブページかどうか */
    isSubpage: boolean;
    /** 末端カテゴリのパス（サブページは親ページ基準） */
    category?: string;
    /** ページタイトル */
    title: string;
    /** 別名（スラッグや他の表記） */
    aliases?: string[];
    /** 記事本文のプレーンテキスト（Markdown を除去した全文） */
    body: string;
    /** コードブロックの中身（空白を畳んだテキスト）。コードが無ければ省略 */
    code?: string;
    /** タグ */
    tags: string[];
    /** 作成日（YYYY-MM-DD） */
    date?: string;
    /** 更新日（YYYY-MM-DD） */
    updated?: string;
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
        typeof e.id === 'string' &&
        typeof e.locale === 'string' && isLocale(e.locale) &&
        typeof e.isSubpage === 'boolean' &&
        typeof e.title === 'string' &&
        (e.category === undefined || typeof e.category === 'string') &&
        (e.aliases === undefined || Array.isArray(e.aliases) && e.aliases.every((alias) => typeof alias === 'string')) &&
        typeof e.body === 'string' &&
        (e.code === undefined || typeof e.code === 'string') &&
        Array.isArray(e.tags) &&
        e.tags.every((tag) => typeof tag === 'string') &&
        (e.date === undefined || typeof e.date === 'string') &&
        (e.updated === undefined || typeof e.updated === 'string')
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
