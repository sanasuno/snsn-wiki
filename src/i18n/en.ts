/**
 * @i18n/en.ts
 * English translation file
 */
import { enCustom } from './en.custom';
import type { TranslationKey } from './keys';

export const en = {
    'lang.name': 'English',
    'lang.locale': 'en-US',
    'og.locale': 'en_US',
    
    'header.skip': 'Skip to main content',
    'header.sidebar.toggle': 'Toggle sidebar',
    'header.menu.toggle': 'Toggle search and menu',
    'header.theme.toggle': 'Toggle theme',
    'header.language.select': 'Select language',
    'header.nav.title': 'Navigation',
    'header.nav.home': 'Home',
    'header.nav.category': 'Category',
    'header.nav.tag': 'Tags',
    'header.nav.graph': 'Graph',
    
    'search.title': 'Search',
    'search.description': 'Search page',
    'search.placeholder': 'Search',
    'search.clear': 'Clear',
    'search.label': 'Search the wiki',
    'search.loading': 'Searching…',
    'search.error': 'Could not load the search index.',
    'search.noResults': 'No matching pages.',
    'search.resultsCount': '{count} pages found.',
    'search.resultsCountOne': '{count} page found.',
    'search.resultsCountPaged': '{count} pages found. Showing pages {start} to {end}.',
    'search.pagination': 'Search results page',
    'search.pagination.prev': 'Previous',
    'search.pagination.next': 'Next',
    'search.pagination.page': 'Page {page}',
    'search.viewAll': 'See all results',
    
    'sidebar.nav.title': 'Sidebar',
    'sidebar.quickLinks': 'Quick Links',
    'sidebar.home': 'Home',
    'sidebar.category': 'Category',
    'sidebar.tag': 'Tags',
    'sidebar.graph': 'Graph',
    'sidebar.pages': 'Pages',
    'sidebar.recent': 'Recent Updates',
    
    'fallback.notice': 'This page does not have an English translation yet.',
    'fallback.badge': 'Untranslated',
    
    'breadcrumb.label': 'Breadcrumb',
    
    'meta.nocategory': 'No category',
    
    'meta.created': 'Created',
    'meta.updated': 'Updated',

    'comments.title': 'Comments',
    'comments.giscus.notice': 'A GitHub account is required to post. Comments are published to GitHub Discussions.',

    'talk.title': 'Editorial discussion',
    'talk.notice': 'This page is where editors discuss how to improve the article. It is not a reader comment section. Posts go through the same route as article edits (CMS / pull request).',
    'talk.backToArticle': 'Back to article',
    'talk.link': 'Editorial discussion',
    'talk.link.unresolved': 'Editorial discussion ({count} unresolved)',
    'talk.link.none': 'Editorial discussion (no topics yet)',
    'talk.empty': 'No topics yet.',
    'talk.create': 'To start a discussion, create the following file. You can also create it from the editorial discussion collection in the CMS.',
    'talk.resolved': 'Resolved',
    'talk.posts': '{count} posts',

    'code.copy': 'Copy',
    'code.copied': 'Copied',
    'code.copyFailed': 'Copy failed',

    'lightbox.open': 'Enlarge image',
    'lightbox.close': 'Close',
    'lightbox.prev': 'Previous image',
    'lightbox.next': 'Next image',
    
    'subpanel.open': 'Open table of contents',
    'subpanel.close': 'Close table of contents',

    'graph.title': 'Graph',
    'graph.description': 'Graph page',
    'graph.loading': 'loading',
    'graph.empty': 'No data to display',
    'graph.error': 'Failed to load graph',
    'graph.control.zoomIn': 'Zoom in',
    'graph.control.zoomOut': 'Zoom out',
    'graph.control.fit': 'Fit',
    'graph.control.color': 'Color mode',
    'graph.mini.title': 'Graph',
    'graph.mini.empty': 'No data to display',
    'graph.mini.error': 'Failed to load graph',
    'graph.legend.page': 'Page',
    'graph.legend.current': 'Current',
    'graph.legend.missing': 'Missing',

    'toc.title': 'Table of Contents',
    
    'homepage.title': 'Home',
    'homepage.description': 'Home page',
    'homepage.recent': 'Recent updates',

    'count.pages': 'page(s)',
    'count.categories': 'category(ies)',
    'count.tags': 'tag(s)',
    
    'category-page.title': 'Category',
    'category-page.description': 'Category page',
    'category-page.direct-pages': 'Direct pages',

    'tagpage.title': 'Tag',
    'tagpage.description': 'Tag page',

    'pages.title': 'Pages',
    'pages.description': 'Page list',
    'pages.filterByTag': 'Filter by tag',
    'pages.clearFilters': 'Clear filters',
    'pages.sort': 'Sort',
    'pages.sort.title': 'Title',
    'pages.sort.created': 'Created',
    'pages.sort.updated': 'Updated',
    'pages.sort.asc': 'Ascending',
    'pages.sort.desc': 'Descending',

    '404.title': '404',
    '404.description': 'Page not found',
    
    ...enCustom
} satisfies Record<TranslationKey, string>;