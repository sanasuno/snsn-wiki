---
title: Flankbreto
description: Disvolvigaj notoj pri la flankbreto.
order: 3
tags: [Disvolvigaj notoj]
date: 2026-10-20
updated: 2026-12-25
stableId: 8af47035-e03c-4ba4-8002-29520983b215
---
`@layouts/Sidebar.astro` estas la flankbreta aranĝa komponanto.

## Agordo de flankbreta navigado
La eroj priskribitaj en `@layouts/sidebar.nav.ts` estas metitaj kiel navigado.

### Difino de navigada tipo
La tipo de navigada ero estas difinata.
La navigada cela vojo, ĉu temas pri ekstera ligilo, la tradukŝlosilo por montro, la piktogramo (klaso de Font Awesome) kaj la kongrua specifo (ekzakta kongruo, kiam true) estas specifataj.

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
La tipdifino de la ordiga reĝimo uzata en navigado.

```ts
export type SortMode = 'title' | 'order' | 'date' | 'updated';
```

### Difino de sekcio de flankbreta navigado
Sekcio de flankbreta navigado estas difinata.
La sekcia nomo, kategorio, navigadaj eroj, nombro de lastaj ĝisdatigoj, ordiga reĝimo, piktogramo kaj faldita stato estas specifataj.
Sekcio kun `recent` specifita aŭtomate montras la specifitan nombron de laste ĝisdatigitaj paĝoj (`getRecentPages()` en [[recent.ts]], en ordo de plej nova frontmatter `updated ?? date`). La ĉefpaĝo estas ekskludata, kaj subpaĝoj estas inkluzivataj. Ĉiu ligilo ankaŭ montras la daton (`YYYY-MM-DD`).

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
Specifas, ĉu aŭtomate aldoni nekonatajn kategoriojn.

```ts
export const autoAddUnknownCategories = true;
```

### Agordo de navigadaj eroj
La navigadaj eroj estas priskribitaj.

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

## Montro de flankbreta navigado
### Paĝkolektado
Paĝoj krom malnetoj estas kolektataj per `getPublishedWikiPages()` en [[pages.ts]] kaj mallarĝigataj al unikaj paĝoj per `getUniquePagesByLocale()`.

```ts
const wikiPages = await getPublishedWikiPages();
const uniquePages = getUniquePagesByLocale(wikiPages, locale);
```

Ĉiu paĝo estas klasifikata laŭ la kategorio akirita per la funkcio `getCategory()` kaj konservata en `pagesByCategory`.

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

### Ordiga funkcio
Ordiga laŭ la specifita ordiga metodo.
- `title`: Ordiga laŭ titolo
- `order`: Ordiga laŭ la kampo `order`
- `date`: Ordiga laŭ la kampo `date`
- `updated`: Ordiga laŭ la kampo `updated`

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

### Ligilgenerado
Ligilo al paĝo estas akirata kaj konvertata al `SidebarLink`.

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

### Sekcia konstruado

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

## Skripto por flankbreta funkciigo
Malfermadon/fermadon, faldadon kaj rulumadon al la nuna paĝo prizorgas la [[Flankbreta skripto]] (`@scripts/sidebar.ts`) (vokata el la [[Ĉefa skripto]]).
- `setupSidebarToggle()`: Malfermas kaj fermas la poŝtelefonan tirkeston. Faras reciprokan ekskludadon kun la subpanelo per la evento `drawer:open` ([[Kaplinio]]).
- `setupSidebarSections()`: Ŝaltas faldadon per la sekciaj rubrikbutonoj kaj sinkronigas `aria-expanded`.
- `setupRevealCurrentLink()`: Kiam la ligilo de la nuna paĝo estas ekster la videbla areo, rulumas la flankbreton por montri ĝin centre.

La sekcia `icon` el la agordo estas bildigita en la rubriko (kiel `fas fa-book-open` por la gvidila sekcio). Kun JavaScript malŝaltita, la poŝtelefona tirkesto povas esti malfermata kaj fermata per markobutona etikedo, kaj falditaj sekcioj estas montrataj malfalditaj por resti legeblaj (CSS, kiu validas nur kiam `html.js` mankas; la konduto kun JS ŝaltita ne ŝanĝiĝas).
