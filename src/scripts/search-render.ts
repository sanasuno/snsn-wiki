/**
 * @scripts/search-render.ts
 * 検索結果の DOM 描画ヘルパー（ヘッダーと検索ページで共通）
 * innerHTML は使わず textContent と <mark> で組み立てる。
 */
import type { Locale } from '@lib/i18n';
import { getWikiUrl } from '@lib/path';
import { splitMatches } from '@lib/search/highlight';
import type { SearchEntry } from '@lib/search/entry';

/**
 * 検索エントリの表示ロケールでの URL を返す関数
 * @param entry 検索エントリ
 * @param locale 表示ロケール
 * @returns ウィキページの URL
 */
export function searchEntryUrl(entry: SearchEntry, locale: Locale): string {
    return getWikiUrl(entry.id, locale);
}

/**
 * 親要素に、クエリ一致部分を <mark> で囲んだテキストを追加する関数
 * @param parent 追加先の要素
 * @param text テキスト
 * @param query 検索クエリ
 */
export function appendHighlighted(parent: HTMLElement, text: string, query: string): void {
    for (const part of splitMatches(text, query)) {
        if (part.match) {
            const mark = document.createElement('mark');
            mark.textContent = part.text;
            parent.appendChild(mark);
        } else {
            parent.appendChild(document.createTextNode(part.text));
        }
    }
}
