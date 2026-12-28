---
title: Sidebar
description: Development notes on the sidebar.
order: 3
tags: [Development notes]
date: 2026-10-20
updated: 2026-12-25
stableId: 8af47035-e03c-4ba4-8002-29520983b215
---
`@layouts/Sidebar.astro` is the sidebar layout component.

## Sidebar navigation configuration
The items described in `@layouts/sidebar.nav.ts` are placed as navigation.

### Navigation type definition
The type of a navigation item is defined.
The navigation target path, whether it is an external link, the translation key for display, the icon (a Font Awesome class), and the matching specification (exact match when true) are specified.

```ts
export type SidebarNavItem = {
    path: string;
    external?: boolean;
    i18nKey?: TranslationKey;
    icon?: string;
    exact?: boolean;
}
```

### SortMode
The type definition of the sort mode used in navigation.

```ts
export type SortMode = 'title' | 'order' | 'date' | 'updated';
```

### Sidebar navigation section definition
A sidebar navigation section is defined.
The section name, category, navigation items, number of recent updates, sort mode, icon, and collapsed state are specified.
A section with `recent` specified automatically displays the specified number of recently updated pages (`getRecentPages()` in [[recent.ts]], in order of newest frontmatter `updated ?? date`). The top page is excluded, and subpages are included. Each link also shows the date (`YYYY-MM-DD`).

```ts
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
```

### autoAddUnknownCategories
Specifies whether to automatically add unknown categories.

```ts
export const autoAddUnknownCategories = true;
```

### Navigation item configuration
The navigation items are described.

```ts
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
        titleKey: 'category.development',
        category: 'development',
        sort: 'order',
        icon: 'fas fa-code',
        collapsed: false
    }
];
```

## Sidebar navigation display
### Page collection
Pages other than drafts are collected with `getPublishedWikiPages()` in [[pages.ts]] and narrowed down to unique pages with `getUniquePagesByLocale()`.

```ts
const wikiPages = await getPublishedWikiPages();
const uniquePages = getUniquePagesByLocale(wikiPages, locale);
```

Each page is classified by the category obtained with the `getCategory()` function and stored in `pagesByCategory`.

```ts
const slugMap = new Map<string, WikiPage>();
const pagesByCategory = new Map<string, WikiPage[]>();
for (const page of uniquePages) {
    slugMap.set(getNormalizedSlug(page.id), page);
    const category = getCategory(page.id, page.data.isSubpage);
    if (!category) continue;
    const list = pagesByCategory.get(category) ?? [];
    list.push(page);
    pagesByCategory.set(category, list);
}
```

### Sort functions
Sorts by the specified sort method.
- `title`: Sort by title
- `order`: Sort by the `order` field
- `date`: Sort by the `date` field
- `updated`: Sort by the `updated` field

```ts
const sorters: Record<SortMode, (a: WikiPage, b: WikiPage) => number> = {
    title: (a, b) => a.data.title.localeCompare(b.data.title, locale),
    order: (a, b) => a.data.order - b.data.order,
    date: (a, b) => (b.data.date?.getTime() ?? 0) - (a.data.date?.getTime() ?? 0),
    updated: (a, b) => (b.data.updated?.getTime() ?? 0) - (a.data.updated?.getTime() ?? 0),
};
const sortPages = (pages: WikiPage[], mode: SortMode) => 
    [...pages].sort((a, b) => sorters[mode](a, b) || sorters['title'](a, b));
```

### Link generation
A link to a page is obtained and converted to a `SidebarLink`.

```ts
const toPageLink = (page: WikiPage): SidebarLink => {
    const href = getWikiUrl(page.id, locale);
    const pageLocale = getLocale(page.id);
    return {
        href,
        label: page.data.title,
        icon: 'far fa-file-lines',
        current: href === currentPath,
        external: false,
        lang: pageLocale !== locale ? pageLocale : undefined,
    };
}
```

### Section construction

```ts
const configuredCategories = new Set(
    sidebarNavItems.flatMap((s) => s.category ? [s.category] : [])
);
const sections: SidebarSectionView[] = [];

for (const section of sidebarNavItems) {
    const title = t(section.titleKey, locale);
    const collapsed = section.collapsed ?? false;

    if (section.recent) {
        // 最近の更新（getRecentPages()。トップページは除く）
    } else if (section.category) {
        const pages = pagesByCategory.get(section.category);
        if (!pages?.length) continue;
        const links = sortPages(pages, section.sort ?? 'title').map(toPageLink);
        sections.push({
            title,
            icon: section.icon,
            collapsed: collapsed && !links.some((link) => link.current),
            links,
        });
    } else if (section.items) {
        const links = section.items.flatMap((item): SidebarLink[] => {
            const wikiSlug = item.external ? undefined: item.path.match(/^\/wiki\/(.+?)\/?$/)?.[1];
            const page = wikiSlug ? slugMap.get(normalizeSlugLike(wikiSlug)) : undefined;
            const href = item.external
                ? item.path
                : page
                    ? getWikiUrl(page.id, locale)
                    : getLocalePathUrl(locale, item.path);
            const label = item.i18nKey ? t(item.i18nKey, locale) : page?.data.title;
            if (!href || !label) return [];
            return [{
                href,
                label,
                icon: item.icon ?? 'far fa-file-lines',
                current: !item.external && isPathActive(item.path, currentPath, item.exact),
                external: !!item.external,
            }];
        });
        if (links.length > 0) {
            sections.push({
                title,
                icon: section.icon,
                collapsed: collapsed && !links.some((link) => link.current),
                links,
            });
        }
    }
}

if (autoAddUnknownCategories) {
    const unknownCategories = [...pagesByCategory].sort(([a], [b]) => a.localeCompare(b, locale));
    for (const [category, pages] of unknownCategories) {
        if (configuredCategories.has(category)) continue;
        const title = translateCategoryPath(category, locale);
        sections.push({
            title,
            icon: 'fas fa-folder',
            collapsed: false,
            links: sortPages(pages, 'order').map(toPageLink),
        });
    }
}
```

## Sidebar operation script
Opening/closing, collapsing, and scrolling to the current page are handled by the [[Sidebar script]] (`@scripts/sidebar.ts`) (called from the [[Main script]]).
- `setupSidebarToggle()`: Opens and closes the mobile drawer. Performs mutual exclusion with the subpanel via the `drawer:open` event ([[Header]]).
- `setupSidebarSections()`: Toggles collapsing with the section heading buttons and synchronizes `aria-expanded`.
- `setupRevealCurrentLink()`: When the link for the current page is outside the visible area, scrolls the sidebar to display it in the center.

The section `icon` from the configuration is rendered in the heading (such as `fas fa-book-open` for the guide section). With JavaScript disabled, the mobile drawer can be opened and closed with a checkbox-based label, and collapsed sections are shown expanded so they remain readable (CSS that only applies when `html.js` is absent; behavior with JS enabled is unchanged).
