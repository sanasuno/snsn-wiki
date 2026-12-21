/**
 * @scripts/searchpage
 * 検索ページのスクリプト
 * URL の ?q= を初期クエリとして検索し、入力に合わせて結果と URL を更新する。
 */
import { defaultLocale } from '@i18n/i18n.config';
import { t, type Locale } from '@lib/i18n';
import { getTagUrl, getCategoryUrl } from '@lib/path';
import { getCategory, translateCategory } from '@lib/category';
import { formatDate } from '@lib/date';
import { extractEntrySnippet, searchIndex, type SearchEntry } from '@lib/search';
import { loadSearchIndex } from '@scripts/searchIndex';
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
    const messages = {
        loading: root.getAttribute('data-msg-loading') || '',
        error: root.getAttribute('data-msg-error') || '',
        noResults: root.getAttribute('data-msg-no-results') || '',
        resultsCount: root.getAttribute('data-msg-results-count') || '{count}',
        resultsCountOne: root.getAttribute('data-msg-results-count-one') || '',
        resultsCountCapped: root.getAttribute('data-msg-results-count-capped') || '',
    };

    let requestId = 0;

    function setStatus(text: string): void {
        status!.textContent = text;
        status!.hidden = text === '';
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
            // カテゴリ名は表示ロケールの文言なので lang は付けない
            categoryLink.textContent = translateCategory(category, locale);
            if (category) {
                li.appendChild(categoryLink);
            }

            if (entry.locale !== locale) {
                // 一覧ページ（ListPageItem）と同じフォールバック表示
                const badge = document.createElement('span');
                badge.className = 'search-result-fallback';
                badge.title = t('fallback.notice', locale);
                const fasLanguage = document.createElement('i');
                fasLanguage.className = 'fas fa-language';
                fasLanguage.setAttribute('aria-hidden', 'true');
                const langName = document.createElement('span');
                langName.lang = entry.locale;
                langName.textContent = t('lang.name', entry.locale);
                badge.append(fasLanguage, ` ${t('fallback.badge', locale)}: `, langName);
                li.appendChild(badge);
            }

            const snippet = document.createElement('p');
            snippet.className = 'search-result-snippet';
            if (entry.locale !== locale) snippet.lang = entry.locale;
            appendHighlighted(snippet, extractEntrySnippet(entry, query, CONTEXT_LENGTH), query);
            li.appendChild(snippet);

            const meta = document.createElement('p');
            meta.className = 'search-result-meta';
            const appendDate = (className: string, iconClass: string, isoDate: string) => {
                const wrap = document.createElement('span');
                wrap.className = className;
                const icon = document.createElement('i');
                icon.className = iconClass;
                icon.setAttribute('aria-hidden', 'true');
                const time = document.createElement('time');
                time.dateTime = isoDate;
                time.textContent = formatDate(new Date(isoDate), locale);
                wrap.append(icon, ' ', time);
                meta.appendChild(wrap);
            };
            if (entry.date) appendDate('search-result-date', 'fas fa-calendar-plus', entry.date);
            if (entry.updated) appendDate('search-result-updated', 'fas fa-clock-rotate-left', entry.updated);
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
            // 共有ローダー（searchIndex.ts）を使う。失敗時はキャッシュが
            // 破棄されるので、次の入力・送信で再試行する
            const entries = await loadSearchIndex(locale);
            if (id !== requestId) return;
            const all = searchIndex(entries, query, Infinity, locale);
            renderResults(all.slice(0, MAX_RESULTS), query);
            if (all.length === 0) {
                setStatus(messages.noResults);
            } else if (all.length > MAX_RESULTS && messages.resultsCountCapped) {
                setStatus(
                    messages.resultsCountCapped
                        .replace('{count}', String(all.length))
                        .replace('{shown}', String(MAX_RESULTS)),
                );
            } else if (all.length === 1 && messages.resultsCountOne) {
                setStatus(messages.resultsCountOne.replace('{count}', String(all.length)));
            } else {
                setStatus(messages.resultsCount.replace('{count}', String(all.length)));
            }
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
