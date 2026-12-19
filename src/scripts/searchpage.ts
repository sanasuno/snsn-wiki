/**
 * @scripts/searchpage
 * 検索ページのスクリプト
 * URL の ?q= を初期クエリとして検索し、入力に合わせて結果と URL を更新する。
 */
import { defaultLocale } from '@i18n/i18n.config';
import type { Locale } from '@lib/i18n';
import { getLocaleBaseUrl, getTagUrl, getCategoryUrl } from '@lib/path';
import { getCategory, translateCategory } from '@lib/category';
import { extractEntrySnippet, parseSearchIndex, searchIndex, type SearchEntry } from '@lib/search';
import { appendHighlighted, searchEntryUrl } from '@scripts/searchRender';

const MAX_RESULTS = 50;
const CONTEXT_LENGTH = 100;

const root = document.getElementById('search-container');
const input = root?.querySelector<HTMLInputElement>('.search-input');
const clearButton = root?.querySelector<HTMLButtonElement>('.search-clear');
const form = root?.querySelector<HTMLFormElement>('.search-bar');
const status = document.getElementById('search-status');
const resultsList = document.getElementById('search-results');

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
    let requestId = 0;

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

            const categoryLink = document.createElement('a');
            const category = getCategory(entry.id, entry.isSubpage);
            categoryLink.href = getCategoryUrl(locale, category);
            categoryLink.className = 'search-result-category';
            if (entry.locale !== locale) categoryLink.lang = entry.locale;
            categoryLink.textContent = translateCategory(category, locale);
            if (category) {
                li.appendChild(categoryLink);
            }

            const snippet = document.createElement('p');
            snippet.className = 'search-result-snippet';
            if (entry.locale !== locale) snippet.lang = entry.locale;
            appendHighlighted(snippet, extractEntrySnippet(entry, query, CONTEXT_LENGTH), query);
            li.appendChild(snippet);

            const meta = document.createElement('p');
            meta.className = 'search-result-meta';
            if (entry.date) {
                const date = document.createElement('span');
                date.className = 'search-result-date';
                const fasCalendar = document.createElement('i');
                fasCalendar.className = 'fas fa-calendar-plus';
                date.appendChild(fasCalendar);
                date.append(' ' + entry.date);
                meta.appendChild(date);
            }
            if (entry.updated) {
                const updated = document.createElement('span');
                updated.className = 'search-result-updated';
                const fasClock = document.createElement('i');
                fasClock.className = 'fas fa-clock-rotate-left';
                updated.appendChild(fasClock);
                updated.append(' ' + entry.updated);
                meta.appendChild(updated);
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
        const id = ++requestId;
        if (!query.trim()) {
            resultsList!.replaceChildren();
            setStatus('');
            return;
        }
        setStatus(messages.loading);
        try {
            const entries = await loadIndex();
            if (id !== requestId) return;
            const all = searchIndex(entries, query);
            renderResults(all.slice(0, MAX_RESULTS), query);
            setStatus(
                all.length === 0
                    ? messages.noResults
                    : messages.resultsCount.replace('{count}', String(all.length)),
            );
        } catch (error) {
            console.error('[SearchPage] Failed to load search index:', error);
            if (id !== requestId) return;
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
    // Enter 送信では再読み込みせず、その場で検索する（JS 無効時は GET 送信で動く）
    form?.addEventListener('submit', (event) => {
        event.preventDefault();
        clearTimeout(timer);
        syncUrl(input.value);
        void runSearch(input.value);
    });
    clearButton?.addEventListener('click', () => {
        input.value = '';
        syncUrl('');
        void runSearch('');
        input.focus();
    });
}
