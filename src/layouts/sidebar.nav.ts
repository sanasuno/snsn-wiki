/**
 * @layouts/sidebar.nav.ts
 * サイドバーナビゲーションの設定ファイル
 */
import type { TranslationKey } from '@i18n/keys';

export type SidebarNavItem = {
    path: string;
    external?: boolean;
    i18nKey?: TranslationKey;
    icon?: string;
    exact?: boolean;
}

export type SortMode = 'title' | 'order' | 'date' | 'updated';

export type SidebarNavSection = {
    titleKey: TranslationKey;
    category?: string;
    items?: SidebarNavItem[];
    /** 最近更新されたページを指定件数だけ自動表示する（updated ?? date の新しい順） */
    recent?: number;
    sort?: SortMode;
    icon?: string;
    collapsed?: boolean;
}

export const autoAddUnknownCategories = true;

export const sidebarNavItems: SidebarNavSection[] = [
    {
        titleKey: 'sidebar.quickLinks',
        items: [
            { path: '/', i18nKey: 'sidebar.home', icon: 'fas fa-house', exact: true },
            { path: '/search', i18nKey: 'search.title', icon: 'fas fa-magnifying-glass' },
            { path: '/category', i18nKey: 'sidebar.category', icon: 'fas fa-folder' },
            { path: '/tag', i18nKey: 'sidebar.tag', icon: 'fas fa-tags' },
            { path: '/pages', i18nKey: 'pages.title', icon: 'fas fa-list' },
            { path: '/graph', i18nKey: 'sidebar.graph', icon: 'fas fa-diagram-project' }
        ]
    },
    {
        titleKey: 'sidebar.recent',
        recent: 5,
        icon: 'fas fa-clock-rotate-left',
        collapsed: false
    },
    {
        titleKey: 'category.guide',
        category: 'guide',
        sort: 'order',
        icon: 'fas fa-book-open',
        collapsed: false
    },
    {
        titleKey: 'category.development',
        category: 'development',
        sort: 'order',
        icon: 'fas fa-code',
        collapsed: false
    }
];