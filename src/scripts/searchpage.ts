/**
 * @scripts/searchpage
 * 検索ページのスクリプト
 * URL の ?q= を初期クエリとして検索し、入力に合わせて結果と URL を更新する。
 */
import { defaultLocale } from '@i18n/i18n.config';
import type { Locale } from '@lib/i18n';
<<<<<<< HEAD
import { getLocaleBaseUrl, getTagUrl } from '@lib/path';
import { extractEntrySnippet, parseSearchIndex, searchIndex, type SearchEntry } from '@lib/search';
=======
<<<<<<< HEAD
import { getLocaleBaseUrl, getTagUrl } from '@lib/path';
import { extractSnippet, parseSearchIndex, searchIndex, type SearchEntry } from '@lib/search';
>>>>>>> ab532cf6ed06e49fa894116876586b0995e27b7f
import { appendHighlighted, searchEntryUrl } from '@scripts/searchRender';

const MAX_RESULTS = 50;
const CONTEXT_LENGTH = 100;

const root = document.getElementById('search-container');
const input = root?.querySelector<HTMLInputElement>('.search-input');
const clearButton = root?.querySelector<HTMLButtonElement>('.search-clear');
const status = document.getElementById('search-status');
const resultsList = document.getElementById('search-results');
<<<<<<< HEAD
=======
=======
import { searchIndex, extractSnippet } from '@lib/search';
import ListPageItem from '@layouts/ListPageItem.astro';

const root = document.getElementById('search-page');
const locale = (root?.getAttribute('data-locale') || defaultLocale) as Locale;
const indexUrl = `${getLocaleBaseUrl(locale)}/api/search.json`;
const contextLength = 100;
const maxResults = 50;
>>>>>>> parent of 4f4d176 (検索)
>>>>>>> ab532cf6ed06e49fa894116876586b0995e27b7f

if (root && input && status && resultsList) {
    const locale = (root.getAttribute('data-locale') || defaultLocale) as Locale;
    const indexUrl = `${getLocaleBaseUrl(locale)}api/search.json`;
    const messages = {
        loading: root.getAttribute('data-msg-loading') || '',
        error: root.getAttribute('data-msg-error') || '',
        noResults: root.getAttribute('data-msg-no-results') || '',
        resultsCount: root.getAttribute('data-msg-results-count') || '{count}',
    };

    let index: SearchEntry[] | null = null;

    function setStatus(text: string): void {
        status!.textContent = text;
        status!.hidden = text === '';
    }

    async function loadIndex(): Promise<SearchEntry[]> {
        if (index) return index;
        const response = await fetch(indexUrl);
        if (!response.ok) throw new Error(`Failed to fetch search index: ${response.status}`);
        index = parseSearchIndex(await response.json());
        return index;
    }

    function renderResults(results: SearchEntry[], query: string): void {
        resultsList!.replaceChildren();
        for (const entry of results) {
            const li = document.createElement('li');
            li.className = 'search-result';

            const titleLink = document.createElement('a');
            titleLink.href = searchEntryUrl(entry, locale);
            titleLink.className = 'search-result-title';
            if (entry.locale !== locale) titleLink.lang = entry.locale;
            appendHighlighted(titleLink, entry.title, query);
            li.appendChild(titleLink);

            const snippet = document.createElement('p');
            snippet.className = 'search-result-snippet';
            if (entry.locale !== locale) snippet.lang = entry.locale;
<<<<<<< HEAD
            appendHighlighted(snippet, extractEntrySnippet(entry, query, CONTEXT_LENGTH), query);
=======
            appendHighlighted(snippet, extractSnippet(entry.excerpt, query, CONTEXT_LENGTH), query);
>>>>>>> ab532cf6ed06e49fa894116876586b0995e27b7f
            li.appendChild(snippet);

            const meta = document.createElement('p');
            meta.className = 'search-result-meta';
            if (entry.date) {
                const time = document.createElement('time');
                time.dateTime = entry.date;
                time.textContent = entry.date;
                meta.appendChild(time);
            }
            for (const tag of entry.tags) {
                const a = document.createElement('a');
                a.href = getTagUrl(locale, tag);
                a.className = 'search-result-tag';
                a.textContent = `#${tag}`;
                meta.appendChild(a);
            }
            if (meta.childNodes.length > 0) li.appendChild(meta);

            resultsList!.appendChild(li);
        }
    }

    async function runSearch(query: string): Promise<void> {
        if (!query.trim()) {
            resultsList!.replaceChildren();
            setStatus('');
            return;
        }
        setStatus(messages.loading);
        try {
            const entries = await loadIndex();
            const results = searchIndex(entries, query, MAX_RESULTS);
            renderResults(results, query);
            setStatus(
                results.length === 0
                    ? messages.noResults
                    : messages.resultsCount.replace('{count}', String(results.length)),
            );
        } catch (error) {
            console.error('[SearchPage] Failed to load search index:', error);
            resultsList!.replaceChildren();
            setStatus(messages.error);
        }
    }

    function syncUrl(query: string): void {
        const url = new URL(window.location.href);
        if (query.trim()) url.searchParams.set('q', query);
        else url.searchParams.delete('q');
        window.history.replaceState(null, '', url);
    }

    const initialQuery = new URLSearchParams(window.location.search).get('q') || '';
    input.value = initialQuery;
    void runSearch(initialQuery);

    let timer: ReturnType<typeof setTimeout> | undefined;
    input.addEventListener('input', () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
            syncUrl(input.value);
            void runSearch(input.value);
        }, 200);
    });
    clearButton?.addEventListener('click', () => {
        input.value = '';
        syncUrl('');
        void runSearch('');
        input.focus();
    });
}
