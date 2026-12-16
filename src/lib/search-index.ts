/**
 * @lib/search-index
 * ビルド時の検索インデックス構築（サーバー専用）
 */
import { getPublishedWikiPages, getUniquePagesByLocale } from '@lib/pages';
import type { Locale } from '@lib/i18n';
import type { SearchEntry } from '@lib/search';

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