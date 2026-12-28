/**
 * @scripts/header-search.ts
 * ヘッダー検索機能
 * フォーム送信（Enter）で検索ページへ遷移し、入力中はドロップダウンに
 * 上位結果を表示する。インデックスは初回フォーカス時に遅延読み込みする。
 */
import { defaultLocale } from '@i18n/i18n.config';
import type { Locale } from '@lib/i18n';
import { getLocalePathUrl } from '@lib/path';
import { extractEntrySnippet } from '@lib/search/highlight';
import { searchEntries } from '@lib/search/query';
import type { SearchEntry } from '@lib/search/entry';
import { loadSearchIndex } from '@scripts/search-loader';
import { appendHighlighted, searchEntryUrl } from '@scripts/search-render';

const MAX_DROPDOWN_RESULTS = 8;

export function setupHeaderSearch(): void {
    const root = document.getElementById('header-search');
    const input = root?.querySelector<HTMLInputElement>('.header-search-input');
    const dropdown = root?.querySelector<HTMLUListElement>('.header-search-dropdown');
    if (!root || !input || !dropdown) return;

    const locale = (root.getAttribute('data-locale') || defaultLocale) as Locale;
    const noResultsText = root.getAttribute('data-no-results') || '';
    const viewAllText = root.getAttribute('data-view-all') || '';

    let index: SearchEntry[] | null = null;
    let loading: Promise<void> | null = null;
    let activeIndex = -1;

    function loadIndex(): Promise<void> {
        if (index) return Promise.resolve();
        // 共有ローダー（searchIndex.ts）を使う。失敗時はキャッシュが破棄され、
        // ここでも loading を戻すので、次回のフォーカス・入力で再試行する
        loading ??= loadSearchIndex(locale)
            .then((entries) => {
                index = entries;
            })
            .catch((error) => {
                console.error('[HeaderSearch] Failed to load search index:', error);
                loading = null;
            });
        return loading;
    }

    function closeDropdown(): void {
        dropdown!.hidden = true;
        input!.setAttribute('aria-expanded', 'false');
        input!.removeAttribute('aria-activedescendant');
        activeIndex = -1;
    }

    function setActive(next: number): void {
        const options = dropdown!.querySelectorAll<HTMLElement>('[role="option"]');
        if (options.length === 0) return;
        activeIndex = (next + options.length) % options.length;
        options.forEach((option, i) => {
            option.setAttribute('aria-selected', i === activeIndex ? 'true' : 'false');
            option.classList.toggle('is-active', i === activeIndex);
        });
        input!.setAttribute('aria-activedescendant', options[activeIndex].id);
    }

    function render(query: string): void {
        dropdown!.replaceChildren();
        activeIndex = -1;
        input!.removeAttribute('aria-activedescendant');
        // 読み込みや debounce の完了前にフォーカスが離れた場合は開かない
        if (!query.trim() || !index || !root!.contains(document.activeElement)) {
            closeDropdown();
            return;
        }
        const results = searchEntries(index, query, MAX_DROPDOWN_RESULTS, locale);
        if (results.length === 0) {
            const li = document.createElement('li');
            li.className = 'header-search-empty';
            li.setAttribute('role', 'presentation');
            li.textContent = noResultsText;
            dropdown!.appendChild(li);
        } else {
            results.forEach((entry, i) => {
                const li = document.createElement('li');
                li.id = `header-search-option-${i}`;
                li.setAttribute('role', 'option');
                li.setAttribute('aria-selected', 'false');
                const a = document.createElement('a');
                a.href = searchEntryUrl(entry, locale);
                a.className = 'header-search-result';
                if (entry.locale !== locale) a.lang = entry.locale;
                const title = document.createElement('span');
                title.className = 'header-search-result-title';
                appendHighlighted(title, entry.title, query);
                const snippet = document.createElement('span');
                snippet.className = 'header-search-result-snippet';
                appendHighlighted(snippet, extractEntrySnippet(entry, query, 20), query);
                a.append(title, snippet);
                li.appendChild(a);
                dropdown!.appendChild(li);
            });
            const li = document.createElement('li');
            li.id = `header-search-option-${results.length}`;
            li.setAttribute('role', 'option');
            li.setAttribute('aria-selected', 'false');
            const a = document.createElement('a');
            a.href = `${getLocalePathUrl(locale, 'search')}?q=${encodeURIComponent(query)}`;
            a.className = 'header-search-view-all';
            a.textContent = viewAllText;
            li.appendChild(a);
            dropdown!.appendChild(li);
        }
        dropdown!.hidden = false;
        input!.setAttribute('aria-expanded', 'true');
    }

    let timer: ReturnType<typeof setTimeout> | undefined;
    input.addEventListener('focus', () => {
        void loadIndex().then(() => render(input.value));
    });
    input.addEventListener('input', () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
            void loadIndex().then(() => render(input.value));
        }, 150);
    });
    input.addEventListener('keydown', (event) => {
        if (event.isComposing || event.key === 'Process') return;
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            if (dropdown.hidden) {
                // 閉じている状態で ArrowDown を押したら、クエリがあれば再び開く
                if (event.key === 'ArrowDown' && input.value.trim()) {
                    event.preventDefault();
                    void loadIndex().then(() => {
                        render(input.value);
                        if (!dropdown.hidden) setActive(0);
                    });
                }
                return;
            }
            event.preventDefault();
            const delta = event.key === 'ArrowDown' ? 1 : -1;
            setActive(activeIndex < 0 ? (delta > 0 ? 0 : -1) : activeIndex + delta);
        } else if (event.key === 'Enter' && activeIndex >= 0) {
            const link = dropdown.querySelectorAll<HTMLAnchorElement>('[role="option"] a')[activeIndex];
            if (link) {
                event.preventDefault();
                window.location.href = link.href;
            }
        } else if (event.key === 'Escape') {
            closeDropdown();
        }
    });
    document.addEventListener('click', (event) => {
        if (!root.contains(event.target as Node)) closeDropdown();
    });
    // フォーカスが検索欄の外へ移ったら閉じる。relatedTarget が無い場合
    // （リンクをクリックしてもフォーカスしないブラウザ等）は閉じず、
    // 外側クリック側の判定に任せる（クリック前に候補が消えるのを防ぐ）
    root.addEventListener('focusout', (event) => {
        const next = event.relatedTarget as Node | null;
        if (next && !root.contains(next)) closeDropdown();
    });
    // フォーカスが入力欄に無くても、開いているドロップダウンは Escape で閉じる
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !dropdown.hidden) closeDropdown();
    });
}
