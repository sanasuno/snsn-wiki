/**
 * @scripts/search-loader.ts
 * 検索インデックスをロードするためのスクリプト
 */
import type { Locale } from '@lib/i18n';
import { getLocaleBaseUrl } from '@lib/path';
import { parseSearchIndex, type SearchEntry } from '@lib/search/entry';

const cache = new Map<Locale, Promise<SearchEntry[]>>();

/**
 * 指定されたロケールの検索インデックスをロードする関数
 * @param locale ロケール
 * @returns 検索インデックス
 */
export function loadSearchIndex(locale: Locale): Promise<SearchEntry[]> {
    let p = cache.get(locale);
    if (!p) {
        p = fetch(`${getLocaleBaseUrl(locale)}api/search.json`)
            .then((r) => {
                if (!r.ok) throw new Error(`Failed to fetch search index: ${r.status}`);
                return r.json();
            })
            .then(parseSearchIndex);
        p.catch(() => cache.delete(locale)); // 失敗は次回再試行
        cache.set(locale, p);
    }
    return p;
}