/**
 * @scripts/headerSearch.ts
 * ヘッダー検索機能
 */
import { defaultLocale } from '@i18n/i18n.config';
import { type Locale } from '@lib/i18n';
import { getLocaleBaseUrl } from '@lib/path';
import { highlightMatches, extractSnippet, searchIndex, type SearchEntry } from '@lib/search';
const root = document.getElementById('header-search');
const input = root?.querySelector('.header-search-input') as HTMLInputElement;
const dropdown = root?.querySelector('.header-search-dropdown') as HTMLUListElement;
const locale = (root?.getAttribute('data-locale') || defaultLocale) as Locale;
const indexUrl = `${getLocaleBaseUrl(locale)}/api/search/search.json`;
let index: SearchEntry[] = [];

async function loadIndex() {
    if (index.length > 0) return;
    try {
        const response = await fetch(indexUrl);
        if (!response.ok) {
            throw new Error(`Failed to fetch search index: ${response.status}`);
        }
        index = await response.json();
    } catch (error) {
        console.error('[HeaderSearch] Failed to load search index:', error);
    }
}

function openDropdown() {
    dropdown.hidden = false;
    input.setAttribute('aria-expanded', 'true');
}

function closeDropdown() {
    dropdown.hidden = true;
    input.setAttribute('aria-expanded', 'false');
}

loadIndex();