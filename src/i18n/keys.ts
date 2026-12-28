/**
 * @i18n/keys.ts
 * 翻訳キー定義ファイル
 */
export const structuralKeys = [
    'lang.name',
    'lang.locale',

    'og.locale',

    'header.skip',
    'header.sidebar.toggle',
    'header.menu.toggle',
    'header.theme.toggle',
    'header.language.select',
    'header.nav.title',
    'header.nav.home',
    'header.nav.category',
    'header.nav.tag',
    'header.nav.graph',

    'search.title',
    'search.description',
    'search.placeholder',
    'search.clear',
    'search.label',
    'search.loading',
    'search.error',
    'search.noResults',
    'search.resultsCount',
    'search.resultsCountOne',
    'search.resultsCountPaged',
    'search.pagination',
    'search.pagination.prev',
    'search.pagination.next',
    'search.pagination.page',
    'search.viewAll',

    'sidebar.nav.title',
    'sidebar.quickLinks',
    'sidebar.home',
    'sidebar.category',
    'sidebar.tag',
    'sidebar.graph',
    'sidebar.pages',
    'sidebar.recent',

    'fallback.notice',
    'fallback.badge',

    'breadcrumb.label',

    'meta.nocategory',

    'meta.created',
    'meta.updated',

    'comments.title',
    'comments.giscus.notice',

    'talk.title',
    'talk.notice',
    'talk.backToArticle',
    'talk.link',
    'talk.link.unresolved',
    'talk.link.none',
    'talk.empty',
    'talk.create',
    'talk.resolved',
    'talk.posts',

    'code.copy',
    'code.copied',
    'code.copyFailed',

    'lightbox.open',
    'lightbox.close',
    'lightbox.prev',
    'lightbox.next',
    
    'subpanel.open',
    'subpanel.close',

    'graph.title',
    'graph.description',
    'graph.loading',
    'graph.empty',
    'graph.error',
    'graph.control.zoomIn',
    'graph.control.zoomOut',
    'graph.control.fit',
    'graph.control.color',
    'graph.mini.title',
    'graph.mini.empty',
    'graph.mini.error',
    'graph.legend.page',
    'graph.legend.current',
    'graph.legend.missing',

    'toc.title',
    
    'homepage.title',
    'homepage.description',
    'homepage.recent',

    'count.pages',
    'count.categories',
    'count.tags',

    'category-page.title',
    'category-page.description',
    'category-page.direct-pages',

    'tagpage.title',
    'tagpage.description',

    'pages.title',
    'pages.description',
    'pages.filterByTag',
    'pages.clearFilters',
    'pages.sort',
    'pages.sort.title',
    'pages.sort.created',
    'pages.sort.updated',
    'pages.sort.asc',
    'pages.sort.desc',

    '404.title',
    '404.description',
] as const;

import { customKeys } from './keys.custom';
export const translationKeys = [...structuralKeys, ...customKeys] as const;
export type TranslationKey = typeof translationKeys[number];