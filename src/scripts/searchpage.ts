/**
 * @scripts/searchpage
 * 検索ページのスクリプト
 */
import type { SearchEntry } from '@lib/search';
import { getLocaleBaseUrl } from '@/lib/path';
import { defaultLocale } from '@i18n/i18n.config';
import type { Locale } from '@lib/i18n';
import { searchIndex, extractSnippet } from '@lib/search';
import ListPageItem from '@layouts/ListPageItem.astro';

const root = document.getElementById('search-page');
const locale = (root?.getAttribute('data-locale') || defaultLocale) as Locale;
const indexUrl = `${getLocaleBaseUrl(locale)}/api/search.json`;
const contextLength = 100;
const maxResults = 50;

let index: SearchEntry[] = [];

/**
 * 現在のURLのクエリパラメータから検索キーワードを取得する関数
 * @returns 検索キーワード
 */
function getQueryParams(): string {
    return new URLSearchParams(window.location.search).get('q') || '';
}

/**
 * 検索キーワードをクエリパラメータに設定する関数
 * @param keyword 検索キーワード
 */
function setQueryParam(keyword: string): void {
    const params = new URLSearchParams(window.location.search);
    params.set('q', keyword);
    window.location.search = params.toString();
}

/**
 * 検索インデックスを読み込む関数
 */
async function loadSearchIndex() {
    if (index.length > 0) return;
    try {
        const response = await fetch(indexUrl);
        if (!response.ok) {
            throw new Error(`Failed to fetch search index: ${response.status}`);
        }
        index = await response.json();
    } catch (error) {
        console.error('[SearchPage] Failed to load search index:', error);
    }
}

function renderResults(results: SearchEntry[], keyword: string): SearchEntry[] {
    // TODO: 検索結果をレンダリングする
    return results;
}

/**
 * 検索を実行する関数
 * @param query 検索キーワード
 * @returns 検索結果
 */
async function search(query: string): Promise<SearchEntry[]> {
    await loadSearchIndex();
    if(!index || index.length === 0) return [];
    return renderResults(searchIndex(index, query, maxResults), query);
}