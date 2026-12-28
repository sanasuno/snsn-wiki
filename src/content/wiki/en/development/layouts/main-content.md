---
title: Main content
description: Development notes on the main content.
order: 4
aliases: [MainContent.astro]
tags: [Layout]
date: 2026-12-07
updated: 2026-12-25
stableId: d9a6a7ea-fb32-48fb-a3e5-0834ebddd996
---
`@layouts/MainContent.astro` is the layout component that displays the body area (title, meta information, and body). It is used from [[MainLayout.astro]].

## Imports
```ts
import { siteConfig } from '../../src/site.config';
import { t, type Locale } from '@lib/i18n';
import { ensureTrailingSlash, removeTrailingSlash, getLocaleBaseUrl, getWikiUrl, getTalkUrl, getLocale, getNormalizedSlug, getParentSlug, getCategoryUrl, getTagUrl, getCurrentPath } from '@lib/path';
import { findPageBySlug, getPublishedWikiPages, getCategoryId, getSubpages } from '@lib/pages';
import { getCategory, getCategoryArray, getTranslatedCategory, translateCategory } from '@lib/category';
import { formatDate } from '@lib/date';
import Comments from '@components/comments/Comments.astro';
import { getTalkSummary } from '@lib/talk-collection';
```

## Props
```ts
interface Props {
    title: string;
    locale: Locale;
    type: 'home' | 'wiki' | 'talk' | 'category' | 'tag' | 'list' | 'other';
    tags?: string[];
    date?: Date;
    updated?: Date;
    id?: string;
    isSubpage?: boolean;
    isFallback?: boolean;
    fallbackLocale?: Locale;
    stableId?: string;
}
```
- `type`: The page type. Used for the display conditions of breadcrumbs and meta information.
- `id`: The page ID (wiki page) or category path (category page).
- `isFallback` / `fallbackLocale`: Whether this is a fallback display, and the locale of the article actually shown.
- `stableId`: The immutable page ID from the frontmatter. Used to associate the talk link and the comments section ([[Comments library]]).

## Breadcrumbs
```ts
const wikiPages = await getPublishedWikiPages();
const self = type === 'wiki' ? wikiPages.find((p) => p.id === id) : undefined;
const categoryId = self ? getCategoryId(self, wikiPages) : undefined;

const categoryCrumbs: Crumb[] = categoryId
    ? getCategoryArray(categoryId).map((path) => ({
        kind: 'category',
        label: translateCategory(path, locale),
        href: getCategoryUrl(locale, path),
    }))
    : [];

const crumbs: Crumb[] = [
    {
        kind: 'home',
        label: t('homepage.title', locale),
        href: getLocaleBaseUrl(locale)
    },
    ...categoryCrumbs,
    ...(isSubpage ? [{ kind: 'page', label: parentPage?.data.title ?? '', href: parentHref } as Crumb] : []),
    { kind: 'page', label: title, href: '' },
];
const crumbIcons = {
    home: 'fas fa-house',
    category: 'fas fa-folder',
    page: 'far fa-file',
}
```
1. The category is derived, for subpages, from the parent page's category (`getCategoryId()` in [[pages.ts]]), and each level is made into a link to its category page.
2. Home (the per-locale top page) is placed first and the current page (without a link) last. For subpages, the parent page item is also placed before the current page.
3. An icon is added per type (home: `fa-house`, category: `fa-folder`, page: `fa-file`).
- The breadcrumbs themselves are shown only when `type === 'wiki'`. The last item gets `aria-current="page"`, and a `fa-chevron-right` separator is placed between items.

## Parent page link
```ts
const parentPage = (type === 'wiki' && isSubpage && id)
    ? await findPageBySlug(getParentSlug(id), locale)
    : undefined;
const parts = removeTrailingSlash(currentPath).split('/');
const parentHref = type === 'wiki'
    ? (parentPage ? getWikiUrl(parentPage.id, locale) : '')
    : ensureTrailingSlash(parts.slice(0, -1).join('/'));
const parentLabel = type === 'wiki'
    ? parentPage?.data.title
    : type === 'category'
        ? translateCategory(id?.split('/').slice(0, -1).join('/') ?? '', locale) || t('category-page.title', locale)
        : type === 'tag'
            ? t('tagpage.title', locale)
            : '';
```
1. For a subpage of a wiki page, the parent page is looked up from the parent slug with <code>[[pages.ts#findPageBySlug|findPageBySlug()]]</code> and its title is used as the label. The existence of the parent page is guaranteed by the validation in [[pages.ts]].
2. For a category page, the parent category name (the category list title for a root category) is the label; for a tag page, the tag list title is the label; and the link target is one level above the current path.
- Shown with `fa-arrow-left` only when `isSubpage` and there is a link target.

## Meta information and body
```astro
<main class="main-content" id="main-content" tabindex="-1">
    {isFallback && (
        <div class="fallback-notice" role="note">
            <i class="fas fa-triangle-exclamation" aria-hidden="true"></i>
            <span>{t('fallback.notice', locale)}</span>
        </div>
    )}
```
- In a fallback display, a notice is shown before the body. Wikilinks in the body are rewritten for the display locale by the [[Fallback link script]].

- The title is shown as an `h1`. In a fallback display, the actual article locale (`fallbackLocale`) is set in the `lang` attribute.
- The meta information shows, for wiki pages, the category (a link to the category page, or an "uncategorized" display when uncategorized), the creation date (`fa-calendar-plus`), and the updated date (`fa-clock-rotate-left`). Dates are formatted with <code>[[date.ts#formatDate|formatDate()]]</code>.
- When there are direct subpages, a list of links to the subpages is shown below the title (`getSubpages()` in [[pages.ts]], in order → title order).
- The body is received with `<slot />`. The home, category, tag, and page list pages get the `list-page-body` class, and others get `article-content`. Tags (links in the `#tag name` form) are shown at the end of the body.
- For wiki pages, a link to the talk page (editing discussion, [[Talk pages]]) is shown in the meta information. It is not shown when `siteConfig.talkPage` is `false` or for articles without a `stableId`. The label varies with the number of unresolved items from `getTalkSummary()` in the [[Talk library]].
- A comments section (the `Comments` component) is placed at the end of the body of wiki pages. When the provider is `none` (the default), nothing is rendered.
