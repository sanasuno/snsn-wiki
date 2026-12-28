/**
 * @scripts/search-page
 * 検索ページのスクリプト
 * URL の ?q= を初期クエリとして検索し、入力に合わせて結果と URL を更新する。
 */
import { defaultLocale } from '@i18n/i18n.config';
import { t, type Locale } from '@lib/i18n';
import { getTagUrl, getCategoryUrl } from '@lib/path';
import { translateCategory } from '@lib/category';
import { formatDate } from '@lib/date';
import { extractEntrySnippet } from '@lib/search/highlight';
import { getPageNumbers, paginate } from '@lib/pagination';
import { searchEntries } from '@lib/search/query';
import type { SearchEntry } from '@lib/search/entry';
import { loadSearchIndex } from '@scripts/search-loader';
import { appendHighlighted, searchEntryUrl } from '@scripts/search-render';

const PAGE_SIZE = 50;
const CONTEXT_LENGTH = 100;

const root = document.getElementById('search-container');
const input = root?.querySelector<HTMLInputElement>('.search-input');
const clearButton = root?.querySelector<HTMLButtonElement>('.search-clear');
const form = root?.querySelector<HTMLFormElement>('.search-bar');
const status = document.getElementById('search-status');
const resultsList = document.getElementById('search-results');
const pager = document.getElementById('search-pagination');

if (root && input && status && resultsList) {
    const locale = (root.getAttribute('data-locale') || defaultLocale) as Locale;
    const messages = {
        loading: root.getAttribute('data-msg-loading') || '',
        error: root.getAttribute('data-msg-error') || '',
        noResults: root.getAttribute('data-msg-no-results') || '',
        resultsCount: root.getAttribute('data-msg-results-count') || '{count}',
        resultsCountOne: root.getAttribute('data-msg-results-count-one') || '',
        resultsCountPaged: root.getAttribute('data-msg-results-count-paged') || '',
        prevPage: root.getAttribute('data-msg-prev-page') || '',
        nextPage: root.getAttribute('data-msg-next-page') || '',
        page: root.getAttribute('data-msg-page') || '{page}',
    };

    let requestId = 0;

    function setStatus(text: string): void {
        status!.textContent = text;
        status!.hidden = text === '';
    }

    function renderResults(results: SearchEntry[], query: string): void {
        // 一覧ページ（ListPageItem）と同じ構造・クラスで描画し、
        // 見た目は @styles/list-page-item.css に一本化する
        resultsList!.replaceChildren();
        for (const entry of results) {
            const li = document.createElement('li');
            li.className = 'list-page-item';

            const content = document.createElement('div');
            content.className = 'list-page-item-content';

            const titleLink = document.createElement('a');
            titleLink.href = searchEntryUrl(entry, locale);
            titleLink.className = 'list-page-item-title';
            if (entry.locale !== locale) titleLink.lang = entry.locale;
            const fileIcon = document.createElement('i');
            fileIcon.className = 'far fa-file-lines';
            fileIcon.setAttribute('aria-hidden', 'true');
            titleLink.appendChild(fileIcon);
            titleLink.append(' ');
            appendHighlighted(titleLink, entry.title, query);
            content.appendChild(titleLink);

            const category = entry.category ?? '';
            if (category) {
                const categoryLink = document.createElement('a');
                categoryLink.href = getCategoryUrl(locale, category);
                categoryLink.className = 'list-page-item-category';
                // カテゴリ名は表示ロケールの文言なので lang は付けない
                categoryLink.textContent = translateCategory(category, locale);
                content.appendChild(categoryLink);
            }

            if (entry.locale !== locale) {
                const badge = document.createElement('span');
                badge.className = 'list-page-item-fallback';
                badge.title = t('fallback.notice', locale);
                const fasLanguage = document.createElement('i');
                fasLanguage.className = 'fas fa-language';
                fasLanguage.setAttribute('aria-hidden', 'true');
                const langName = document.createElement('span');
                langName.lang = entry.locale;
                langName.textContent = t('lang.name', entry.locale);
                badge.append(fasLanguage, ` ${t('fallback.badge', locale)}: `, langName);
                content.appendChild(badge);
            }
            li.appendChild(content);

            const snippet = document.createElement('p');
            snippet.className = 'list-page-item-description';
            if (entry.locale !== locale) snippet.lang = entry.locale;
            appendHighlighted(snippet, extractEntrySnippet(entry, query, CONTEXT_LENGTH), query);
            li.appendChild(snippet);

            const meta = document.createElement('div');
            meta.className = 'list-page-item-meta';
            const appendDate = (iconClass: string, isoDate: string) => {
                const wrap = document.createElement('p');
                wrap.className = 'list-page-item-date';
                const icon = document.createElement('i');
                icon.className = iconClass;
                icon.setAttribute('aria-hidden', 'true');
                const time = document.createElement('time');
                time.dateTime = isoDate;
                time.textContent = formatDate(new Date(isoDate), locale);
                wrap.append(icon, ' ', time);
                meta.appendChild(wrap);
            };
            if (entry.date) appendDate('far fa-calendar-plus', entry.date);
            if (entry.updated && entry.updated !== entry.date) {
                appendDate('fas fa-clock-rotate-left', entry.updated);
            }
            if (entry.tags.length > 0) {
                const tags = document.createElement('div');
                tags.className = 'list-page-item-tags';
                for (const tag of entry.tags) {
                    const a = document.createElement('a');
                    a.href = getTagUrl(locale, tag);
                    a.className = 'list-page-item-tag';
                    a.textContent = `#${tag}`;
                    tags.appendChild(a);
                }
                meta.appendChild(tags);
            }
            if (meta.childNodes.length > 0) li.appendChild(meta);

            resultsList!.appendChild(li);
        }
    }

    function buildUrl(query: string, page: number): URL {
        const url = new URL(window.location.href);
        if (query.trim()) url.searchParams.set('q', query);
        else url.searchParams.delete('q');
        if (query.trim() && page > 1) url.searchParams.set('page', String(page));
        else url.searchParams.delete('page');
        return url;
    }

    function syncUrl(query: string, page = 1, mode: 'push' | 'replace' = 'replace'): void {
        const url = buildUrl(query, page);
        if (mode === 'push') window.history.pushState(null, '', url);
        else window.history.replaceState(null, '', url);
    }

    function readUrl(): { query: string; page: number } {
        const params = new URLSearchParams(window.location.search);
        const page = Number(params.get('page'));
        return {
            query: params.get('q') || '',
            page: Number.isInteger(page) && page > 0 ? page : 1,
        };
    }

    async function goToPage(query: string, page: number): Promise<void> {
        syncUrl(query, page, 'push');
        if (await runSearch(query, page)) {
            // ページ送りは作り直されるので、フォーカスを件数表示へ移す
            status!.focus({ preventScroll: true });
            root!.scrollIntoView({ block: 'start' });
        }
    }

    function createPageLink(query: string, page: number): HTMLAnchorElement {
        const a = document.createElement('a');
        a.className = 'search-page-link';
        a.href = buildUrl(query, page).href;
        a.addEventListener('click', (event) => {
            // 修飾キー付きクリックは、ブラウザ標準の動作（新しいタブなど）に任せる
            if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            void goToPage(query, page);
        });
        return a;
    }

    function createArrow(iconName: string): HTMLElement {
        const icon = document.createElement('i');
        icon.className = iconName;
        icon.setAttribute('aria-hidden', 'true');
        return icon;
    }

    function renderPager(query: string, current: number, total: number): void {
        if (!pager) return;
        pager.replaceChildren();
        pager.hidden = total <= 1;
        if (total <= 1) return;

        const list = document.createElement('ul');
        const addItem = (child: HTMLElement) => {
            const li = document.createElement('li');
            li.appendChild(child);
            list.appendChild(li);
        };

        if (current > 1) {
            const prev = createPageLink(query, current - 1);
            prev.append(createArrow('fas fa-arrow-left'), ` ${messages.prevPage}`);
            addItem(prev);
        }
        for (const page of getPageNumbers(current, total)) {
            if (page === null) {
                const gap = document.createElement('span');
                gap.textContent = '…';
                gap.setAttribute('aria-hidden', 'true');
                addItem(gap);
                continue;
            }
            const link = createPageLink(query, page);
            link.textContent = String(page);
            link.setAttribute('aria-label', messages.page.replace('{page}', String(page)));
            if (page === current) link.setAttribute('aria-current', 'page');
            addItem(link);
        }
        if (current < total) {
            const next = createPageLink(query, current + 1);
            next.append(`${messages.nextPage} `, createArrow('fas fa-arrow-right'));
            addItem(next);
        }
        pager.appendChild(list);
    }

    function clearResults(): void {
        resultsList!.replaceChildren();
        renderPager('', 1, 1);
    }

    /** 検索して指定ページを描画する。結果を描画できたら true */
    async function runSearch(query: string, page = 1): Promise<boolean> {
        const id = ++requestId;
        if (!query.trim()) {
            clearResults();
            setStatus('');
            return false;
        }
        setStatus(messages.loading);
        try {
            // 共有ローダー（searchIndex.ts）を使う。失敗時はキャッシュが
            // 破棄されるので、次の入力・送信で再試行する
            const entries = await loadSearchIndex(locale);
            if (id !== requestId) return false;
            const all = searchEntries(entries, query, Infinity, locale);
            const result = paginate(all, page, PAGE_SIZE);
            renderResults(result.items, query);
            renderPager(query, result.page, result.totalPages);
            syncUrl(query, result.page); // 範囲外の page を補正する
            if (all.length === 0) {
                setStatus(messages.noResults);
            } else if (result.totalPages > 1) {
                setStatus(
                    messages.resultsCountPaged
                        .replace('{count}', String(all.length))
                        .replace('{start}', String(result.start))
                        .replace('{end}', String(result.end)),
                );
            } else if (all.length === 1 && messages.resultsCountOne) {
                setStatus(messages.resultsCountOne.replace('{count}', String(all.length)));
            } else {
                setStatus(messages.resultsCount.replace('{count}', String(all.length)));
            }
            return all.length > 0;
        } catch (error) {
            console.error('[SearchPage] Failed to load search index:', error);
            if (id !== requestId) return false;
            clearResults();
            setStatus(messages.error);
            return false;
        }
    }
    
    const initial = readUrl();
    input.value = initial.query;
    void runSearch(initial.query, initial.page);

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

    window.addEventListener('popstate', () => {
        clearTimeout(timer);
        const { query, page } = readUrl();
        input.value = query;
        void runSearch(query, page);
    });
}
